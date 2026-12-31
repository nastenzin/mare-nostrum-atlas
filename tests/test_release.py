from contextlib import redirect_stdout
from io import BytesIO, StringIO
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
sys.path.insert(0, str(ROOT))
import release
import serve
import snapshot


class Distribution(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.title, cls.files = release.inventory()
        cls.zip_bytes = release.build(cls.title, cls.files)

    def copy(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name).resolve() / self.title
        with ZipFile(BytesIO(self.zip_bytes)) as archive:
            archive.extractall(root.parent)
        return root

    def test_exact_contents_and_notices(self):
        with ZipFile(BytesIO(self.zip_bytes)) as archive:
            self.assertIsNone(archive.testzip())
            names = [s.removeprefix(self.title + '/') for s in archive.namelist()]
        self.assertEqual(names, sorted(self.files))
        self.assertTrue(release.NOTICES.issubset(names))
        self.assertIn('src/reading.js', names)
        self.assertIn('启动地图.cmd', names)
        self.assertEqual([n for n in names if n.endswith('.gz')], ['data/history.geojson.gz'])
        self.assertFalse(any(part in n.split('/') for n in names for part in
                             ('.git', '.audit', '.local-ck3', 'node_modules', 'dist')))

    def test_round_trip_normalizes_checkout_and_ignores_unlisted_files(self):
        root = self.copy()
        for name in ('README.md', 'src/projector.js', 'data/base.geojson'):
            (root / name).write_bytes(self.files[name].replace(b'\n', b'\r\n'))
        for name in ('.local-ck3/atlas.json.gz', 'data/save.ck3', 'src/draft.js', '.env'):
            (root / name).parent.mkdir(exist_ok=True)
            (root / name).write_bytes(b'private fixture')
        self.assertEqual(release.build(*release.inventory(root)), self.zip_bytes)

    def test_archive_and_checksum_are_checked_separately(self):
        root = self.copy()
        with redirect_stdout(StringIO()):
            release.package(root)
            release.package(root, check=True)
            path = release.output(root, self.title)
            path.with_suffix('.zip.sha256').write_bytes(b'wrong digest')
            with self.assertRaisesRegex(ValueError, 'checksum'):
                release.package(root, check=True)
            path.write_bytes(self.zip_bytes[:-1])
            with self.assertRaisesRegex(ValueError, 'Archive differs'):
                release.package(root, check=True)

    def test_changed_assets_and_missing_notices_fail(self):
        root = self.copy()
        target = root / 'data/relief.webp'
        target.write_bytes(b'changed')
        with self.assertRaisesRegex(ValueError, 'changed asset'):
            release.inventory(root)
        target.write_bytes(self.files['data/relief.webp'])
        (root / 'ATTRIBUTION.md').unlink()
        with self.assertRaisesRegex(ValueError, 'Missing or linked'):
            release.inventory(root)

    def test_mistyped_link_and_lock_mismatch_fail(self):
        root = self.copy()
        (root / 'README.md').write_text('[missing](docs/absent.md)', encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'Broken local link'):
            release.inventory(root)
        (root / 'README.md').write_bytes(self.files['README.md'])
        lock = json.loads(self.files['package-lock.json'])
        lock['packages']['']['version'] = '9.9.9'
        (root / 'package-lock.json').write_text(json.dumps(lock), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'Lock mismatch'):
            release.inventory(root)

    def test_outside_private_and_linked_paths_fail(self):
        root = self.copy()
        for name in ('../x', '/x', 'C:/x', r'src\..\x', '.local-ck3/atlas.json.gz',
                     'src/backup.ck3', 'scripts/.env', 'data/other.gz', 'node_modules/index.js'):
            with self.subTest(name=name), self.assertRaises(ValueError):
                release.checked_path(root, name)
        with patch.object(Path, 'resolve', return_value=root / 'private.md'):
            with self.assertRaisesRegex(ValueError, 'linked'):
                release.checked_path(root, 'README.md')

    def test_launch_target_follows_cache_availability(self):
        root = self.copy()
        with patch.object(serve, 'ROOT', root):
            self.assertEqual(serve.start_page(), '')
            self.assertIn('date=1066-09-15', serve.start_page(True))
            (root / '.local-ck3').mkdir()
            (root / '.local-ck3/atlas.json.gz').touch()
            self.assertEqual(serve.start_page(), serve.start_page(True))

    def test_public_overview_uses_relative_links_and_credited_previews(self):
        self.assertNotIn(b'127.0.0.1', self.files['README.md'])
        for name in release.PREVIEWS:
            self.assertIn(name.encode(), self.files['ATTRIBUTION.md'])
        for link, message in (('[a](docs/EXAMPLES.md#missing)', 'Broken heading'),
                              ('<img src="docs/images/absent.png">', 'Broken local link')):
            with self.subTest(link=link), self.assertRaisesRegex(ValueError, message):
                release.check_docs({**self.files, 'README.md': link.encode()})

    def test_unreviewed_or_resized_screenshot_cannot_ship(self):
        root = self.copy()
        name = next(iter(release.PREVIEWS))
        (root / name).write_bytes(b'other image')
        with self.assertRaisesRegex(ValueError, 'preview type or size'):
            release.inventory(root)
        (root / name).write_bytes(self.files[name] + b'extra content')
        with self.assertRaisesRegex(ValueError, 'changed asset'):
            release.inventory(root)

    @unittest.skipUnless(shutil.which('git'), 'Git not installed')
    def test_git_snapshot_is_independent_and_rebuilds_the_archive(self):
        with tempfile.TemporaryDirectory() as temp:
            work = Path(temp).resolve()
            bundle = snapshot.make_bundle(work, self.title, self.zip_bytes)
            commit = snapshot.verify_bundle(work, bundle, self.zip_bytes)
            clone = work / 'clone'
            self.assertEqual(snapshot.git(clone, 'rev-parse', 'HEAD').decode().strip(), commit)
            self.assertEqual(snapshot.git(clone, 'log', '-1', '--format=%ae').strip(),
                             b'snapshot@example.invalid')
            with redirect_stdout(StringIO()):
                snapshot.review_tree(clone, set(self.files))
            (clone / 'private-draft.md').write_text('fixture', encoding='utf-8')
            with self.assertRaisesRegex(ValueError, '1 extra Git paths'):
                snapshot.review_tree(clone, set(self.files))

    @unittest.skipUnless(shutil.which('git'), 'Git not installed')
    def test_tracked_mode_detects_missing_inputs(self):
        root = self.copy()
        subprocess.run(['git', 'init', '-q'], cwd=root, check=True)
        with self.assertRaisesRegex(ValueError, 'untracked inputs'):
            release.check_tracked(root, self.files)
