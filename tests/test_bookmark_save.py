import csv
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_bookmark_save import audit, at_start, first_change, current_path, metadata

SAVE = b"""meta_data={
\tversion="1.0"
}
date=1100.1.1
bookmark_date=1066.9.15
landed_titles={
\tlanded_titles={
0={
\ttype=default\tkey=c_one
\tde_facto_liege=1
\tholder=20
\thistory={ 1030.1.1=11 1066.9.15={
\t\t\tholder=12
\t\t}
 1067.1.1=20 }
\tcapital=3
}
1={
\tkey=d_new
\tholder=21
\thistory={ 1000.1.1=12 1050.1.1={
\t\t\ttype=destroyed
\t\t}
 1068.1.1={
\t\t\ttype=created
\t\t\tholder=21
\t\t}
 }
}
\t}
}
character_lookup={
\truler=12
}
"""


class BookmarkSave(unittest.TestCase):
    def test_later_liege_is_separate_from_starting_holder_and_vacancy(self):
        with TemporaryDirectory() as folder:
            out = Path(folder)
            ledger = out / 'bookmark-review.csv'
            ledger.write_text('version,date,county,holder,kind,last,last_holder,gap,vacated,original,candidate,local\n'
                              '1.0,1066-09-15,c_one,ruler,parallel,c_one,ruler,d_new,1050-01-01,,d_old,\n',
                              encoding='utf-8')
            for sep in (b'\n', b'\r\n'):
                result = audit(SAVE.replace(b'\n', sep), out)
                self.assertEqual(result['lieges'], 'later_only')
                self.assertEqual(result['opening_holder'], {'match': 1})
                self.assertEqual(result['opening_gap'], {'vacancy_match': 1})
                self.assertEqual(result['later_gap_records'], {'d_new': ['1068-01-01', 'created']})
                self.assertEqual(result['candidate_differences'], ['c_one'])
                with next(out.glob('bookmark-save-*.csv')).open() as f:
                    self.assertEqual(list(csv.DictReader(f))[0]['save_root'], 'd_new')
            same_day = audit(SAVE.replace(b'1100.1.1', b'1066.9.15'), out)
            self.assertEqual(same_day['lieges'], 'same_day')
            self.assertEqual(same_day['later_gap_records'], {})
            with self.assertRaises(ValueError):
                audit(SAVE.replace(b'1.0"', b'1.1"'), out)
            with self.assertRaises(ValueError):
                audit(SAVE.replace(b'1066.9.15', b'1066.9.16'), out)

    def test_unknown_event_blocks_previous_holder_and_later_assignment(self):
        history = [('900.1.1', '9'), ('920.1.1', [('type', 'other')]), ('930.1.1', '30')]
        self.assertEqual(at_start(history, 9250101), (None, 9200101))
        self.assertEqual(first_change(history, 9250101, 9290101), ('', ''))
        self.assertEqual(at_start([('900.1.1', '9'), ('900.1.1', '7')], 9000101), ('7', 9000101))

    def test_binary_invalid_dates_and_cycles(self):
        with self.assertRaises(ValueError):
            metadata(b'\x00\x04\x01')
        with self.assertRaises(ValueError):
            metadata(SAVE.replace(b'1100.1.1', b'1000.1.1'))
        self.assertEqual(current_path('a', {0: ('a', 1, 1), 1: ('b', 2, 0)}, {'a': 0}), [])
        self.assertEqual(current_path('a', {0: ('a', 1, 4)}, {'a': 0}), [])
        self.assertEqual(current_path('a', {0: ('a', 1, 1), 1: ('b', None, None)}, {'a': 0}), [])
