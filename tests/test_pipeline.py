import gzip
import json
from pathlib import Path
import sys
import unittest
import shapely as sh
from shapely.geometry import GeometryCollection, LineString, MultiPolygon, Point, Polygon, box, shape

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from inputs import DATA, read
from spatial import clip, REGION, area
from build import astronomical
from audit import compare

YEARS = [-2999,-1999,-1199,-499,-26,395,800,1000,1453,1700,1789,1815,1848,1871,1908,1912,1913]


class Pipeline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with gzip.open(DATA/'history.geojson.gz') as src:
            cls.history=json.load(src)
        cls.names=read(DATA/'polities.json')
        cls.sources=read(DATA/'sources.json')
        cls.features=cls.history['features']

    def at(self, y):
        return [f for f in self.features if f['properties']['valid_from']<=y<=f['properties']['valid_to']]

    def test_input_years(self):
        self.assertEqual([astronomical(n) for n in [-3000,-27,-1,0,1]],[-2999,-26,0,0,1])
        for f in self.history['features']:
            p=f['properties']
            a,b=p['original_years']
            self.assertEqual((p['valid_from'],p['valid_to']),(max(-2999,astronomical(a)),min(1913,astronomical(b))))

    def test_all_geometries_and_duplicates(self):
        keys, ids = set(), set()
        mask=REGION.buffer(1e-8)
        sh.prepare(mask)
        self.assertTrue(REGION.is_valid)
        for data in [self.history,read(DATA/'base.geojson')]:
            self.assertEqual(data['type'],'FeatureCollection')
            for f in data['features']:
                self.assertEqual(f['type'],'Feature')
                self.assertNotIn(f['id'],ids)
                ids.add(f['id'])
                p=f['properties']
                self.assertIn(p['source_id'],self.sources)
                g=shape(f['geometry'])
                self.assertTrue(g.is_valid and not g.is_empty and mask.covers(g), f['id'])
                if 'layer' in p:
                    continue
                self.assertIn(g.geom_type,['Polygon','MultiPolygon'])
                self.assertGreater(g.area,0)
                self.assertAlmostEqual(area(g),p['area_km2'],delta=.0001)
                self.assertTrue(g.covers(Point(p['anchor'])),f['id'])
                self.assertTrue(all(sh.is_ccw(poly.exterior) for poly in sh.get_parts(g)))
                self.assertTrue({'control_status','boundary_type','confidence'} <= p.keys())
                self.assertLessEqual(-2999,p['valid_from'])
                self.assertLessEqual(p['valid_from'],p['valid_to'])
                self.assertLessEqual(p['valid_to'],1913)
                key=(p['polity_id'],p['valid_from'],p['valid_to'],p['source_id'],g.normalize().wkb)
                self.assertNotIn(key,keys)
                keys.add(key)

    def test_repair_clip_holes_and_components(self):
        broken=Polygon([(10,32),(11,33),(11,32),(10,33),(10,32)])
        self.assertFalse(broken.is_valid)
        self.assertTrue(clip(broken).is_valid)
        self.assertIsNone(clip(box(64,21,89,49)))
        self.assertIsNone(clip(box(12,5,15,18)))
        self.assertIsNone(clip(box(55,30,57,35)))
        island=box(10,39,16,43).difference(box(11,40,12,41))
        # The main component (and a hypothetical capital) can lie outside the mask.
        far=box(51,30,90,32)
        g=GeometryCollection([LineString([[0,30],[1,31]]),GeometryCollection([MultiPolygon([island,far])])])
        out=clip(g)
        self.assertEqual(out.geom_type,'MultiPolygon')
        self.assertEqual(len(out.geoms),2)
        self.assertTrue(out.equals(sh.union_all([island,box(51,30,55,32)])))
        self.assertFalse(out.contains(Point(11.5,40.5)))
        self.assertIsNone(clip(LineString([[0,30],[1,31]])))

    def test_coverage_and_change(self):
        for y in YEARS:
            with self.subTest(year=y):
                records=self.at(y)
                self.assertGreater(len({f['properties']['polity_id'] for f in records}),1)
        def roman(y):
            return [f for f in self.at(y) if self.names.get(f['properties']['polity_id'])=='Roman Empire']
        self.assertEqual([len(roman(y)) for y in [-1,0,1,117,395]],[1,1,1,1,0])
        self.assertNotEqual(roman(0)[0]['id'],roman(1)[0]['id'])
        self.assertNotEqual(roman(-26)[0]['geometry'],roman(117)[0]['geometry'])
        self.assertEqual(set(y for f in self.features for y in
                         range(f['properties']['valid_from'],f['properties']['valid_to']+1)),set(range(-2999,1914)))

    def test_shared_edges_and_known_overlaps(self):
        for y,expected in [(-26,0),(117,0),(395,0),(800,1),(1700,3),(1815,2),(1913,0)]:
            objects=[]
            for f in self.at(y):
                p=f['properties']
                name=p.get('name') or self.names[p['polity_id']]
                if not name.startswith('('):
                    objects.append((name,shape(f['geometry'])))
            self.assertEqual(compare(objects)['overlaps_ge_1km2'],expected,y)

    def test_sources_and_prewar_cutoff(self):
        for src in self.sources.values():
            self.assertTrue(all(src[k] for k in ('title','credit','license','url')))
        for f in self.history['features']:
            self.assertIn(f['properties']['polity_id'],self.names)
            self.assertLessEqual(f['properties']['valid_to'],1913)
            self.assertEqual(f['properties']['control_status'],'unknown')
        relations=read(DATA/'relations.json')
        self.assertGreater(len(relations),0)
        self.assertTrue(all(r['source_id'] in self.sources and 'components' in r for r in relations))
        self.assertTrue({r['id'] for r in relations}.isdisjoint({f['id'] for f in self.features}))
        self.assertTrue(all(r['valid_from'] <= r['valid_to'] <= 1913 for r in relations))
        self.assertEqual(self.at(1914),[])
        self.assertEqual(len(self.at(1913)),42)
        self.assertEqual(set(self.sources),{'clio','ne','mna'})
        self.assertEqual({f['properties']['polity_id'] for f in self.features},set(self.names))
        self.assertTrue(any(f['properties']['original_years'][1]>1913 for f in self.at(1913)))
