"""Build a reproducible source distribution from reviewed files, without a Git dependency."""
import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
from tempfile import NamedTemporaryFile
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = 'scripts/release-files.json'
NOTICES = {'LICENSE', 'ATTRIBUTION.md', 'data/CLIOPATRIA_LICENSE.md', 'docs/LICENSE_AUDIT.md'}
PREVIEWS = {
    'docs/images/atlas-395.png': (1280, 720),
    'docs/images/hastings-1066.png': (390, 844),
    'docs/images/atlas-1913.png': (1280, 720),
}
BINARY = {'data/history.geojson.gz', 'data/relief.webp', *PREVIEWS}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checked_path(root, name):
    path = PurePosixPath(name)
    require(path.parts and path.as_posix() == name and not path.is_absolute()
            and not set(name) & set('\\:\r\n\0') and '..' not in path.parts, f'Invalid path: {name}')
    special = {'.gitignore', '.gitattributes', '.github/workflows/verify.yml'}
    if name not in special:
        require(not any(s.startswith('.') or s in {'node_modules', 'dist', '__pycache__'}
                        for s in path.parts), f'Private path: {name}')
        require(len(path.parts) == 1 or path.parts[0] in {'data', 'src', 'docs', 'scripts', 'tests'},
                f'Unknown directory: {name}')
        require(name in BINARY or name == 'LICENSE' or path.suffix in {
            '.json', '.geojson', '.js', '.mjs', '.cjs', '.py', '.md', '.html', '.css',
            '.svg', '.cmd', '.sql', '.csv', '.txt'}, f'Unexpected file type: {name}')
    source = root / name
    require(source.is_file() and source.resolve() == source, f'Missing or linked file: {name}')
    return source


def read(root, name):
    raw = checked_path(root, name).read_bytes()
    if name in PREVIEWS:
        size = tuple(int.from_bytes(raw[i:i+4], 'big') for i in (16, 20))
        require(raw.startswith(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR') and size == PREVIEWS[name],
                f'Unexpected preview type or size: {name}')
    if name in BINARY:
        return raw
    text = raw.decode('utf-8').replace('\r\n', '\n')
    require('\0' not in text, f'Unexpected binary content: {name}')
    if name.endswith('.cmd'):
        text = text.replace('\n', '\r\n')
    return text.encode('utf-8')


def check_docs(files):
    # The manuals use ATX headings and simple inline links. Resolve against
    # archive names, including case, even on case-insensitive filesystems.
    docs = {name: data.decode('utf-8') for name, data in files.items() if name.endswith('.md')}
    headings = {}
    for name, text in docs.items():
        titles = re.findall(r'^#{1,6} +(.+)$', text, re.MULTILINE)
        headings[name] = {re.sub(r'[^\w -]', '', t.strip().lower()).replace(' ', '-') for t in titles}
    for name, text in docs.items():
        links = re.findall(r'\]\(([^ )\n]+)\)', text)
        links += re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', text, re.IGNORECASE)
        for target in links:
            url = urlsplit(target)
            if url.scheme or url.netloc:
                continue
            link = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(url.path))) if url.path else name
            require(link in files, f'Broken local link: {name} -> {target}')
            if url.fragment and link in headings:
                require(unquote(url.fragment) in headings[link], f'Broken heading: {name} -> {target}')
    for preview in PREVIEWS:
        require(preview in docs['ATTRIBUTION.md'], f'Missing preview credit: {preview}')


def inventory(root=ROOT):
    manifest = json.loads(read(root, MANIFEST))
    pins = manifest['pinned']
    names = [*pins, *manifest['files']]
    require(len({s.casefold() for s in names}) == len(names), 'Duplicate release path')
    require(NOTICES | {MANIFEST, 'index.html', 'serve.py', 'package.json', 'package-lock.json',
                       'README.md', 'docs/RELEASE.md'} <= set(names), 'Missing notice or entry point')
    require(BINARY | {'LICENSE', 'data/CLIOPATRIA_LICENSE.md', 'data/sources.json',
                      'data/base.geojson', 'data/boundaries/mediterranean_region.geojson',
                      'data/polities.json', 'data/relations.json', 'src/axis.js', 'src/projector.js',
                      'src/hash.js', 'src/zh.json', 'scripts/ck3_control.csv'} <= pins.keys(),
            'Missing pinned input or licence')
    files = {name: read(root, name) for name in sorted(names)}
    for name, expected in pins.items():
        require(digest(files[name]) == expected, f'Review changed asset or notice: {name}')
    sources = json.loads(files['data/sources.json'])
    credits = files['ATTRIBUTION.md'].decode('utf-8')
    for source in sources.values():
        require(source['license'] in credits and source['url'] in credits,
                'Missing attribution for ' + source['title'])
    check_docs(files)
    pkg = json.loads(files['package.json'])
    lock = json.loads(files['package-lock.json'])
    require(pkg['license'] == 'GPL-3.0-only', 'Review application licence')
    for key in ('name', 'version', 'license', 'devDependencies'):
        require(pkg[key] == lock['packages'][''][key], 'Lock mismatch: ' + key)
    require(pkg['name'] == 'mare-nostrum-atlas' and re.fullmatch(r'\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?', pkg['version']),
            'Invalid distribution name or version')
    return pkg['name'] + '-' + pkg['version'], files


def check_tracked(root, files):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=root)
    tracked = set(git('ls-files', '-z', '--cached').decode('utf-8').split('\0')) - {''}
    expected = set(files)
    missing, extra = expected - tracked, tracked - expected
    require(not missing and not extra, f'Git differs from manifest: {len(missing)} untracked inputs, '
            f'{len(extra)} unexpected tracked files. Check git status and review the manifest.')
    require(not git('status', '--porcelain', '--untracked-files=no'),
            'Tracked changes are not committed. Build a working copy without --tracked.')


def build(name, files):
    # Stored entries avoid zlib differences. Most of the bytes are already gzip or WebP.
    out = BytesIO()
    with ZipFile(out, 'w') as archive:
        for path, data in sorted(files.items()):
            entry = ZipInfo(name + '/' + path, date_time=(1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)
    return out.getvalue()


def output(root, name):
    folder = root / 'dist'
    require(folder.resolve() == folder, 'Linked output directory')
    return folder / (name + '.zip')


def atomic_write(path, data):
    path.parent.mkdir(exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
    Path(tmp.name).replace(path)


def package(root=ROOT, *, check=False, tracked=False):
    name, files = inventory(root)
    if tracked:
        check_tracked(root, files)
    path = output(root, name)
    raw = build(name, files)
    checksum = (digest(raw) + '  ' + path.name + '\n').encode('ascii')
    sidecar = path.with_suffix('.zip.sha256')
    if check:
        require(path.read_bytes() == raw, 'Archive differs from current reviewed sources')
        require(sidecar.read_bytes() == checksum, 'Incorrect archive checksum file')
    else:
        atomic_write(path, raw)
        atomic_write(sidecar, checksum)
    print('Verified' if check else 'Built', path.name, f'({len(files)} files, {len(raw):,} bytes)')
    print(checksum.decode().strip())
    return name, raw


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare the existing ZIP and SHA-256 with the source')
    parser.add_argument('--tracked', action='store_true', help='Require a matching, clean Git checkout')
    args = parser.parse_args()
    try:
        package(check=args.check, tracked=args.tracked)
    except (ValueError, OSError, KeyError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'Release check failed: {error}\n')
