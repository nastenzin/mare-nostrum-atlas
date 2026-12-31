import sqlite3
import unittest
from pathlib import Path


class Schema(unittest.TestCase):
    def test_schema_requires_source_and_preserves_gaps(self):
        db=sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript((Path(__file__).resolve().parents[1]/'data/schema.sql').read_text())
        self.assertEqual(db.execute("SELECT count(*) FROM sqlite_master WHERE type='table'").fetchone()[0],8)
        with self.assertRaises(sqlite3.IntegrityError):
            db.execute("INSERT INTO polity VALUES ('p','Test',NULL,'missing')")
        db.execute("INSERT INTO source VALUES ('s','Test','local','Test','test',NULL,NULL,NULL)")
        db.execute("INSERT INTO polity VALUES ('p','Test',NULL,'s')")
        g='{"type":"Polygon","coordinates":[[[0,30],[1,30],[0,31],[0,30]]]}'
        sql="INSERT INTO territory VALUES (?,'p',?,?,?,'s',?,'unknown','approximate','unassessed')"
        db.executemany(sql,[('a',-1,0,g,'a'),('b',2,5,g,'b')])
        self.assertFalse(db.execute('SELECT * FROM territory WHERE 1 BETWEEN valid_from AND valid_to').fetchall())
        for args in [('c',7,6,g,'c'),('d',2,5,'{}','d'),('e',2,5,g,'b'),('f',1913,1914,g,'f')]:
            with self.assertRaises(sqlite3.IntegrityError):
                db.execute(sql,args)
