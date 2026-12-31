"""Measure actual source files without combining their features."""
from collections import Counter, defaultdict
from hashlib import sha256
import json
import shapely as sh
from shapely.geometry import shape, Point
from inputs import ROOT, CACHE, CLIO, FILES, ONLY_AUDIT, AWMC, read, rows, ensure
from spatial import REGION, surface, area

YEARS = (-3000, -2000, -1200, -500, -27, 117, 395, 800, 1000, 1453, 1700, 1789, 1815, 1848, 1871, 1908, 1912, 1913)


def compare(objects):
    groups = defaultdict(list)
    for name, g in objects:
        if REGION.intersects(g):
            geom = surface(surface(g).intersection(REGION))
            if geom.area:
                groups[name].append(geom)
    geoms = [sh.union_all(gs) for gs in groups.values()]
    tree = sh.STRtree(geoms)
    overlaps = [area(g.intersection(geoms[j])) for i, g in enumerate(geoms)
                for j in tree.query(g) if i < j]
    return dict(names=len(groups), overlaps_ge_1km2=sum(a >= 1 for a in overlaps),
                largest_overlap_km2=round(max(overlaps, default=0), 2))


def inspect(features, kind='base'):
    types, roles, years, keys, shapes, panel_names = [Counter() for _ in range(6)]
    panels = defaultdict(list)
    invalid = empty = backwards = 0
    bounds = [180, 90, -180, -90]
    for f in features:
        p = f['properties']
        g = shape(f['geometry'])
        types[g.geom_type] += 1
        invalid += int(not g.is_valid)
        empty += int(g.is_empty)
        for i, x in enumerate(g.bounds):
            bounds[i] = (min if i < 2 else max)(bounds[i], x)
        name = p.get('Name')
        role = p.get('Type')
        a, b = p.get('FromYear', p.get('Year', 0)), p.get('ToYear', p.get('Year', 0))
        backwards += a > b
        if kind != 'base':
            roles[role] += 1
            years[a] += 1
            years[b] += 1
            panel_names[name, a, b, role] += 1
            if role == 'POLITY' and name:
                for year in YEARS:
                    if a <= year <= b:
                        panels[year].append((name, g))
        gh = sha256(g.normalize().wkb).digest()
        shapes[gh] += 1
        keys[name, a, b, role, gh] += 1
    result = dict(count=sum(types.values()), geometries=types, invalid=invalid, empty=empty,
                  bounds=bounds, repeated_geometry=sum(shapes.values())-len(shapes),
                  repeated_key_geometry=sum(keys.values())-len(keys))
    if years:
        result.update(types=roles, year_range=[min(years),max(years)], distinct_endpoints=len(years),
                      zero_endpoints=years[0], reversed=backwards,
                      repeated_name_time_type=sum(panel_names.values())-len(panel_names),
                      regional_panels={year:compare(panels[year]) if year in panels else None for year in YEARS})
    return result


def main():
    ensure({**FILES, **ONLY_AUDIT})
    report = {}
    for path in [CLIO, 'aligned.zip']:
        print(path, flush=True)
        report[path] = inspect(rows(path), path)
    for path in ['land.json', 'lakes.json', 'rivers.json', *['W/'+n for n in AWMC]]:
        report[path] = inspect(read(CACHE / path)['features'])
    for path in ['place.json', 'athens.json']:
        f = read(CACHE/path)
        report[path] = dict(id=f['id'], title=f['title'], point=f['reprPoint'],
                            features=len(f['features']), locations=len(f['locations']),
                            attestations=len(f['names'][0]['attestations']),
                            valid_in_region=REGION.covers(Point(f['reprPoint'])),
                            sha256=sha256((CACHE/path).read_bytes()).hexdigest())
    (ROOT/'docs/measurements.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print('Audit complete')


if __name__ == '__main__':
    main()
