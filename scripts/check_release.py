"""Run the public test matrix on a verified ZIP in a temporary directory."""
from io import BytesIO
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import urlopen
from zipfile import ZipFile

from release import build, inventory, package, require

BROWSERS = ('browser', 'render-browser', 'reading-browser', 'guide-browser', 'openings-browser',
            'event-browser', 'location-browser', 'wiki-browser')


def check(root, work, original):
    # Resolve commands once, then use only the extracted app and its installed dependencies.
    npm = shutil.which('npm.cmd' if os.name == 'nt' else 'npm')
    node = shutil.which('node')
    require(npm and node, 'Install Node and npm first')
    env = dict(os.environ, PYTHONUTF8='1', PYTHONNOUSERSITE='1', SKIP_CK3='1')
    for key in ('PYTHONPATH', 'PYTHONHOME', 'NODE_PATH', 'CAPTURE', 'ATLAS_URL', 'VIRTUAL_ENV'):
        env.pop(key, None)

    def run(*cmd):
        print('+', ' '.join(map(str, cmd)), flush=True)
        subprocess.run(cmd, cwd=root, env=env, check=True)

    require(not (root / '.local-ck3').exists(), 'Unexpected local data')
    run(sys.executable, '-m', 'venv', work / 'env')
    bin_dir = work / 'env' / ('Scripts' if os.name == 'nt' else 'bin')
    python = bin_dir / ('python.exe' if os.name == 'nt' else 'python')
    env['PATH'] = str(bin_dir) + os.pathsep + env['PATH']
    env['VIRTUAL_ENV'] = str(work / 'env')
    run(python, '-m', 'pip', 'install', '--disable-pip-version-check', '--only-binary=:all:',
        '-r', 'requirements.txt')
    run(npm, 'ci', '--include=dev', '--no-fund', '--no-audit')
    run(node, '-e', "require('sharp'); require('playwright')")
    run(node, 'scripts/guide-index.mjs', '--check')
    run(npm, 'test')

    # Run the included launcher without any of the developer's project files or game cache.
    with subprocess.Popen([python, '-B', 'serve.py', '--port', '0'], cwd=root, env=env,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True) as server:
        try:
            url = server.stdout.readline().strip()
            require(url.startswith('http://127.0.0.1:'), 'Local server failed to start')
            env['ATLAS_URL'] = url
            try:
                with urlopen(url + 'local/atlas.json.gz', timeout=10):
                    raise ValueError('Unexpected game response in public package')
            except HTTPError as exc:
                if exc.code != 404:
                    raise
                exc.close()
            for test in BROWSERS:
                run(node, 'tests/' + test + '.cjs')
        finally:
            if server.poll() is None:
                server.terminate()
            server.wait(timeout=10)
    require(build(*inventory(root)) == original, 'Clean rebuild differs from the ZIP')
    print(f'Clean installation passed. {len(BROWSERS)} browser suites, identical rebuilt ZIP.')


def main():
    # package(check=True) compares all archive bytes with an independently built allowlist
    # before the in-memory archive is extracted or any of its scripts are run.
    name, raw = package(check=True)
    with TemporaryDirectory(prefix='atlas clean ') as tmp:
        work = Path(tmp).resolve()
        with ZipFile(BytesIO(raw)) as archive:
            archive.extractall(work)
        check(work / name, work, raw)


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
        sys.exit(f'Clean installation failed: {error}')
