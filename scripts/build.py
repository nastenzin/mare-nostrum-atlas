"""Build local public layers. Never read aligned, Pleiades or AWMC for this job."""
from collections import Counter
from hashlib import sha256
import gzip
import json
import shapely as sh
from shapely.geometry import mapping, shape
from shapely.ops import polylabel
from inputs import ROOT, CACHE, DATA, CLIO, META, FILES, ensure, read, rows
from spatial import REGION, area, clip, parts

MIN, MAX = -2999, 1913


def astronomical(year):
    # Cliopatria end=0 is handled as the end of 1 BCE. No starts at zero.
    return year + 1 if year < 0 else year


def save(path, obj):
    payload = json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode()
    if path.suffix == '.gz':
        payload = gzip.compress(payload, compresslevel=6, mtime=0)
    path.write_bytes(payload)
    print(path.name, len(payload), flush=True)


def collection(features):
    return {'type':'FeatureCollection', 'features':features}


def feature(uid, g, **properties):
    return dict(type='Feature', id=uid, geometry=mapping(g), properties=properties)


def territory(uid, g, polity, start, end, source, **extra):
    largest = max(parts(g), key=lambda p:p.area)
    pt = polylabel(largest, tolerance=max(.001, largest.area ** .5 / 70))
    if not largest.contains(pt):
        pt = largest.representative_point()
    return feature(uid, g, polity_id=polity, valid_from=start, valid_to=end,
                   source_id=source, control_status='unknown',
                   boundary_type='approximate',
                   confidence='unassessed', anchor=[pt.x, pt.y], area_km2=round(area(g), 4), **extra)


def build_history():
    features, relations, names, seen = [], [], {}, set()
    counts = Counter()
    for i, f in enumerate(rows(CLIO), 1):
        p = f['properties']
        if astronomical(p['ToYear']) < MIN or astronomical(p['FromYear']) > MAX:
            continue
        start = max(MIN, astronomical(p['FromYear']))
        end = min(MAX, astronomical(p['ToYear']))
        assert p['FromYear'] and start <= end <= MAX
        g = clip(shape(f['geometry']), tolerance=0)
        if g is None:
            continue
        name = p['Name']
        uid = f'clio-{i}'
        extra = dict(original_years=[p['FromYear'], p['ToYear']], wikidata=p['Wikidata'],
                     seshat=p['SeshatID'], member_of=p['MemberOf'], components=p['Components'])
        if p['Type'] == 'RELATION':
            relations.append(dict(id=uid, name=name, valid_from=start, valid_to=end,
                                  source_id='clio', **extra))
            continue
        assert p['Type'] == 'POLITY'
        polity = 'clio-' + sha256(name.encode()).hexdigest()[:16]
        assert names.setdefault(polity, name) == name
        key = (polity, start, end, g.normalize().wkb, tuple(p.items()))
        if key in seen:
            counts['exact_repeats'] += 1
            continue
        seen.add(key)
        features.append(territory(uid, g, polity, start, end, 'clio', **extra))
    print('history',len(features),len(relations),len(names),counts,flush=True)
    save(DATA/'history.geojson.gz', collection(features))
    save(DATA/'relations.json', relations)
    save(DATA/'polities.json', names)
    # Independent GPL application label dictionary. Original data identifiers stay untouched.
    regional = set(names.values())
    zh = {e['n']:e['z'] for e in read(CACHE/META)['e'] if e['z'] and e['n'] in regional}
    save(ROOT/'src/zh.json', zh)


def build_base():
    features = []
    for layer in ['land','lakes','rivers']:
        for i, f in enumerate(read(CACHE/(layer+'.json'))['features']):
            g = shape(f['geometry'])
            if not REGION.intersects(g):
                continue
            if layer == 'rivers':
                if f['properties']['scalerank'] > 5:
                    continue
                g = g.intersection(REGION).simplify(.022)
                if g.is_empty or g.geom_type not in ('LineString','MultiLineString'):
                    continue
            else:
                g = clip(g, tolerance=.012)
                if g is None:
                    continue
            features.append(feature(f'{layer}-{i}', g, layer=layer, source_id='ne'))
    save(DATA/'base.geojson', collection(features))


if __name__ == '__main__':
    ensure(FILES)
    build_base()
    build_history()
