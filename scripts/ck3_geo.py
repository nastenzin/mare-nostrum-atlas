"""Approximate geography from settlement samples, not a copy of province outlines."""
import numpy as np
import re
import shapely as sh
from shapely.geometry import shape, mapping
from spatial import REGION, area, parts, surface
from inputs import DATA, read


def sample(game, bars):
    from PIL import Image
    # Reduce the raster to a single estimated site per barony. Discard pixels.
    colours = {}
    for row in (game / 'map_data/definition.csv').read_text(encoding='utf-8-sig').splitlines():
        values = row.split(';')
        if len(values) > 3 and values[0].isdigit():
            r, g, b = map(int, values[1:4])
            colours[int(values[0])] = (r << 16) + (g << 8) + b
    with Image.open(game / 'map_data/provinces.png') as im:
        rgb = np.asarray(im.convert('RGB'))[::2, ::2].astype(np.uint32)
    colours_at = (rgb[:,:,0] << 16) + (rgb[:,:,1] << 8) + rgb[:,:,2]
    unique, inv = np.unique(colours_at, return_inverse=True)
    idx = inv.ravel()
    counts = np.bincount(idx)
    cols = np.arange(idx.size) % colours_at.shape[1]
    rows = np.arange(idx.size) // colours_at.shape[1]
    x = np.bincount(idx, weights=cols) * 2 / counts
    y = np.bincount(idx, weights=rows) * 2 / counts
    centres = {c: [round(a, 2), round(b, 2)] for c, a, b in zip(unique, x, y)}
    sites = {bar[2:]: [county, *centres[colours[pid]]] for bar, (pid, county) in bars.items()
             if colours.get(pid) in centres}
    # Coarse unassigned sites prevent nearby counties from filling the Sahara.
    terrain = (game / 'map_data/default.map').read_text(encoding='utf-8-sig')
    void = []
    # Sample desert barriers as well as explicit wasteland. Mountain gaps in
    # other regions can be assigned by the game; do not infer that ownership.
    desert = terrain.split('# WASTELAND', 1)[1] + '\n' + terrain.split('# IMPASSABLE TERRAIN',1)[1].split('#Anatolia',1)[0]
    for kind, body in re.findall(r'impassable_mountains\s*=\s*(LIST|RANGE)\s*\{([^}]*)\}', desert):
        ids = list(map(int, body.split()))
        if kind == 'RANGE':
            ids = range(ids[0], ids[1]+1)
        void.extend(colours[pid] for pid in ids if pid in colours)
    gap = np.isin(colours_at[::4, ::4], void)
    for i in range(0, len(gap), 6):
        for j in range(0, gap.shape[1], 6):
            sy, sx = np.nonzero(gap[i:i+6, j:j+6])
            if len(sx) >= 10:
                sites[f'gap_{i}_{j}'] = [None, (j+sx.mean())*8, (i+sy.mean())*8]
    return sites


def calibrate(controls, lonlat, xy):
    # Regularized thin plate spline. Local artwork coordinates have no CRS.
    def matrix(points):
        d = ((points[:, None, :] - controls)**2).sum(axis=2)
        return np.c_[d * np.log(d + 1e-15), np.ones(len(points)), points]
    m = matrix(controls)
    system = np.block([[m], [m[:, -3:].T, np.zeros((3, 3))]])
    system += np.diag([.008]*len(m) + [0]*3)
    weights = np.linalg.solve(system, np.vstack([lonlat, np.zeros((3, 2))]))
    return np.vstack([matrix(chunk) @ weights for chunk in np.array_split(xy, 12)])


def locate(sites):
    import csv
    from pathlib import Path
    with Path(__file__).with_name('ck3_control.csv').open(encoding='utf-8') as f:
        controls = {r['site']: [float(r['longitude']), float(r['latitude'])] for r in csv.DictReader(f)}
    def points(keys):
        return np.array([sites[key][1:] for key in keys]) / 1000
    loc = points(controls)
    known = np.array(list(controls.values()))
    # Deterministic out-of-fold check, in km. This measures the chosen points,
    # not coastlines, county accuracy or the reliability of the matches.
    errors = []
    for fold in range(5):
        test = np.arange(len(loc)) % 5 == fold
        diff = calibrate(loc[~test], known[~test], loc[test]) - known[test]
        errors.extend(111.2 * np.hypot(diff[:, 0] * np.cos(np.radians(known[test, 1])), diff[:, 1]))
    stats = dict(controls=len(loc), cv50=round(float(np.median(errors)), 1),
                 cv90=round(float(np.percentile(errors, 90)), 1))
    keys = [key for key, (_, x, y) in sites.items() if x < 4500 and y < 3800]
    coords = calibrate(loc, known, points(keys))
    return [(sites[k][0], x, y) for k, (x, y) in zip(keys, coords)
            if -16 < x < 59 and 11 < y < 76], stats


def geography(sites):
    # A new schematic subdivision based on nearest settlements. Keep the
    # same Natural Earth coastline and study mask as the historical atlas.
    from collections import defaultdict
    samples, stats = locate(sites)
    scale = .72
    points = sh.points([(x*scale, y) for _, x, y in samples])
    cells = sh.get_parts(sh.voronoi_polygons(sh.MultiPoint(points), ordered=True))
    assert len(cells) == len(samples)
    pieces = defaultdict(list)
    for (county, x, y), pt, cell in zip(samples, points, cells):
        if not county or not REGION.intersects(sh.Point(x, y).buffer(1.7)):
            continue
        pieces[county].append(cell.intersection(pt.buffer(1.12, quad_segs=8)))
    base = read(DATA / 'base.geojson')['features']
    def union(kind):
        return sh.union_all([surface(shape(f['geometry'])) for f in base if f['properties']['layer'] == kind])
    land = surface(union('land').intersection(REGION).difference(union('lakes')))
    tiles = sh.get_parts(land)
    index = sh.STRtree(tiles)
    features = []
    for key, group in sorted(pieces.items()):
        cell = sh.transform(sh.union_all(group), lambda a: a / [scale, 1])
        cut = surface(sh.union_all([cell.intersection(t) for t in tiles[index.query(cell)]]))
        # Preserve shared vertices through coastal clipping. Independent
        # quantization here would create tiny overlaps at truncated edges.
        if cut.is_empty or area(cut) < 1:
            continue
        assert cut.is_valid and REGION.buffer(1e-8).covers(cut), key
        area_km2 = round(area(cut), 2)
        anchor = max(parts(cut), key=lambda p:p.area).representative_point()
        features.append(dict(id=key, geometry=mapping(sh.orient_polygons(cut)), properties=dict(
            polity_id=key, area_km2=area_km2, anchor=list(anchor.coords[0]))))
    polygons = [shape(f['geometry']) for f in features]
    tree = sh.STRtree(polygons)
    for i, g in enumerate(polygons):
        for j in tree.query(g):
            if i > j and area(g.intersection(polygons[j])) > 1e-6:
                raise ValueError(f"Estimated cells overlap: {features[i]['id']} and {features[j]['id']}")
    stats.update(sites=sum(bool(v[0]) for v in sites.values()), counties=len(features))
    return features, stats

