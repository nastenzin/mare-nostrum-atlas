import gzip
from pathlib import Path
import json
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
sys.path.insert(0, str(ROOT))
from ck3_data import parse, date_number
from serve import AtlasHandler

CACHE = ROOT / '.local-ck3' / 'atlas.json.gz'


class LocalAtlas(unittest.TestCase):
    def test_native_cells_keep_holes_exclaves_and_shared_edges(self):
        import numpy as np
        from ck3_boundaries import faces, coastal_band
        pixels = np.array([[1,1,1,2,2],[1,0,1,2,1],[1,1,1,2,2]],dtype=np.uint16)
        geom, ids = faces(pixels,0)
        self.assertEqual(sorted((int(k),g.area) for k,g in zip(ids,geom)),[(1,1),(1,8),(2,5)])
        water = np.array([[1,0,0,0,2,0,0]],dtype=np.uint16)
        sea = np.array([[0,1,1,1,0,0,1]],dtype=bool)
        # Leave ties, inland gaps and isolated water unassigned.
        np.testing.assert_array_equal(coastal_band(water,sea,3,2),[[1,4,0,5,2,0,0]])

    def test_repeated_date_and_nested_effect(self):
        self.assertEqual(parse('''k_test = {
            867.1.1 = { holder = 1 } # holder = 10
            867.1.1 = { liege = "e_test" effect = { holder = { x = 1 } } }
        }'''), [('k_test', [('867.1.1', [('holder', '1')]),
            ('867.1.1', [('liege', 'e_test'), ('effect', [('holder', [('x', '1')])])])])])
        self.assertEqual(date_number('867.1.1'), 8670101)
        self.assertIsNone(date_number('effect'))

    def test_private_route(self):
        req = object.__new__(AtlasHandler)
        req.headers = {'Host': '127.0.0.1:8080', 'Sec-Fetch-Site':'same-origin'}
        req.client_address = ('127.0.0.1', 45678)
        for name in ('.local-ck3/atlas.json.gz', '.local-ck3/reports/coverage.csv', 'local/../serve.py',
                     'data/../.local-ck3/atlas.json.gz', '.git/config', 'local/reports/starts.csv'):
            self.assertEqual(Path(req.translate_path('/'+name)).name, '__missing__')
        if CACHE.is_file():
            self.assertEqual(Path(req.translate_path('/local/atlas.json.gz')), CACHE)
        req.headers['Sec-Fetch-Site']='cross-site'
        self.assertEqual(Path(req.translate_path('/local/atlas.json.gz')).name, '__missing__')
        req.headers={'Host': 'example.invalid'}
        self.assertEqual(Path(req.translate_path('/local/atlas.json.gz')).name, '__missing__')

    @unittest.skipUnless(CACHE.is_file(), 'No local CK3 import')
    def test_local_coverage(self):
        import shapely as sh
        from spatial import REGION, area
        db=json.loads(gzip.decompress(CACHE.read_bytes()))
        self.assertEqual(db['schema'],2)
        scores=db['meta']['geo']['comparison']
        self.assertGreater(scores['current']['correct']/scores['samples'],.98)
        self.assertGreater(scores['current']['borderCorrect']/scores['borderSamples'],.95)
        if 'previous' in scores:
            self.assertGreater(scores['current']['borderCorrect'], scores['previous']['borderCorrect'])
        cells=[]
        mask=REGION.buffer(1e-8)
        sh.prepare(mask)
        for f in db['features']:
            g=sh.geometry.shape(f['geometry'])
            self.assertTrue(g.is_valid and mask.covers(g) and area(g)>=1, f['id'])
            self.assertTrue(g.covers(sh.Point(f['properties']['anchor'])), f['id'])
            self.assertIn(f['id'],db['titles'])
            cells.append(g)
            if 'coast' in f:
                coast=sh.geometry.shape(f['coast'])
                self.assertTrue(coast.is_valid and mask.covers(coast))
                cells.append(coast)
        tree=sh.STRtree(cells)
        for i,g in enumerate(cells):
            for j in tree.query(g):
                if j<i:
                    self.assertLessEqual(area(g.intersection(cells[j])),1e-6)

    @unittest.skipUnless(CACHE.is_file(), 'No local CK3 import')
    def test_intersections_are_traceable_and_exclude_fringe(self):
        from hashlib import sha256
        import shapely as sh
        from spatial import area
        db=json.loads(gzip.decompress(CACHE.read_bytes()))
        context=db['context']
        source=ROOT/'data/history.geojson.gz'
        self.assertEqual(context['sha256'],sha256(source.read_bytes()).hexdigest())
        refs={r['id']:r for r in json.loads(gzip.decompress(source.read_bytes()))['features']}
        names=json.loads((ROOT/'data/polities.json').read_text(encoding='utf-8'))
        for key,row in context['entries'].items():
            p=refs[key]['properties']
            self.assertFalse(names[p['polity_id']].startswith('('))
            self.assertEqual((p['valid_from'],p['valid_to']),(row['start'],row['end']))
        for f in db['features']:
            hits=context['matches'][f['id']]
            self.assertTrue(all(0<=s<=1 and k in refs for k,s in hits))
            self.assertEqual(hits,sorted(hits,key=lambda v:(-v[1],v[0])))
            if f['id'] in ('c_essex','c_rouen','c_malta','c_cairo'):
                county=sh.geometry.shape(f['geometry'])
                for ref,share in hits:
                    extent=sh.geometry.shape(refs[ref]['geometry'])
                    self.assertAlmostEqual(area(county.intersection(extent))/area(county),share,places=5)
