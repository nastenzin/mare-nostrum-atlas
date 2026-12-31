"""Prepare a local, single-commit Git bundle from the verified public ZIP."""
import argparse
from io import BytesIO
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import release


def git(folder, *args):
    # Do not inherit a worktree, index, hooks, signing keys or personal author details.
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1',
               GIT_TERMINAL_PROMPT='0', GIT_ALLOW_PROTOCOL='file')
    cmd = ['git', '-c', 'user.name=Mare Nostrum Atlas snapshot',
           '-c', 'user.email=snapshot@example.invalid', '-c', 'core.autocrlf=false',
           '-c', 'core.hooksPath=' + os.devnull, *args]
    return subprocess.check_output(cmd, cwd=folder, env=env)


def review_tree(root, names):
    def paths(*args):
        return set(git(root, *args).decode('utf-8').split('\0')) - {''}
    tracked = paths('ls-files', '--cached', '-z')
    untracked = paths('ls-files', '--others', '--exclude-standard', '-z')
    missing = names - tracked - untracked
    unexpected = (tracked | untracked) - names
    release.require(not missing and not unexpected,
                    f'Review inventory: {len(missing)} missing and {len(unexpected)} extra Git paths')
    history = paths('log', '--all', '--no-renames', '--name-only', '--format=', '-z')
    print(f'Reviewed {len(names)} paths ({len(untracked)} untracked). '
          f'{len(history - names)} historical paths outside this set. No prior commits will be imported.')


def make_bundle(work, name, raw):
    # raw has already been checked against the current, path-validated inventory.
    with ZipFile(BytesIO(raw)) as archive:
        archive.extractall(work)
    source = work / name
    git(source, 'init', '--quiet', '--initial-branch=main')
    git(source, 'add', '--all')
    git(source, 'commit', '--quiet', '-m', 'Source snapshot for ' + name)
    bundle = work / (name + '.bundle')
    git(source, 'bundle', 'create', str(bundle), 'refs/heads/main', 'HEAD')
    return bundle


def verify_bundle(work, bundle, raw):
    # Ignore accidental extra branches or tags in the development repository.
    refs = git(work, 'bundle', 'list-heads', str(bundle)).decode('ascii').splitlines()
    heads = dict(line.split(' ', 1)[::-1] for line in refs)
    release.require(set(heads) == {'refs/heads/main', 'HEAD'} and len(set(heads.values())) == 1,
                    'Unexpected bundle refs')
    clone = work / 'clone'
    git(work, 'clone', '--quiet', '--branch', 'main', str(bundle), str(clone))
    release.require(git(clone, 'rev-list', '--count', '--all').strip() == b'1',
                    'Snapshot must have exactly one commit')
    git(clone, 'fsck', '--strict', '--full')
    name, files = release.inventory(clone)
    release.check_tracked(clone, files)
    release.require(release.build(name, files) == raw, 'Cloned snapshot differs from the ZIP')
    return heads['HEAD']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Test an existing bundle without replacing it')
    args = parser.parse_args()
    name, raw = release.package(check=True)
    with ZipFile(BytesIO(raw)) as archive:
        review_tree(release.ROOT, {p.split('/', 1)[1] for p in archive.namelist()})
    dest = release.output(release.ROOT, name).with_suffix('.bundle')
    sidecar = dest.with_suffix('.bundle.sha256')
    with TemporaryDirectory(prefix='atlas snapshot ') as tmp:
        work = Path(tmp).resolve()
        bundle = dest if args.check else make_bundle(work, name, raw)
        commit = verify_bundle(work, bundle, raw)
        data = bundle.read_bytes()
        checksum = (release.digest(data) + '  ' + dest.name + '\n').encode('ascii')
        if args.check:
            release.require(sidecar.read_bytes() == checksum, 'Bundle checksum differs')
        else:
            release.atomic_write(dest, data)
            release.atomic_write(sidecar, checksum)
        print(f'Verified {dest.name} at {commit[:12]}. Single root, identical rebuilt ZIP.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(f'Snapshot check failed: {error}')
