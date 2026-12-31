"""Polygon-only regional processing. CRS84 longitude, latitude throughout."""
import math
import numpy as np
import shapely as sh
from shapely.geometry import shape
from inputs import DATA, read

REGION = shape(read(DATA / 'boundaries/mediterranean_region.geojson')['geometry'])
sh.prepare(REGION)


def parts(g):
    if g.is_empty:
        return
    if g.geom_type == 'Polygon':
        yield g
    elif g.geom_type in ('MultiPolygon', 'GeometryCollection'):
        for child in g.geoms:
            yield from parts(child)


def surface(g):
    if not g.is_valid:
        g = sh.make_valid(g)
    if g.geom_type in ('Polygon', 'MultiPolygon'):
        return g
    return sh.union_all(list(parts(g)))


def area(g):
    """Approximate km² on a spherical cylindrical equal-area projection, for QA."""
    return sh.transform(g, lambda x, y: (np.deg2rad(x), np.sin(np.deg2rad(y))),
                        interleaved=False).area * 6371.0088**2


def clip(g, region=REGION, tolerance=.025):
    if g.is_empty or not region.intersects(g):
        return None
    valid = surface(g)
    if valid.is_empty:
        return None
    cut = surface(valid.intersection(region))
    if cut.is_empty or not cut.area:
        return None
    original = area(cut)
    if not math.isfinite(original) or original <= 0:
        raise ValueError('Invalid area')
    topology = signature(cut)
    # Historical neighbours change independently. Only collapse collinear
    # vertices on this path, so a shared border never acquires a new bend.
    for tol in ((tolerance, tolerance/4, 0) if tolerance else (0,)):
        candidate = cut.simplify(tol, preserve_topology=True)
        # Quantize before final validation, then intersect to keep slanted edges inside.
        rounded = sh.set_precision(sh.set_precision(candidate, .00001 if tolerance else .000001), 0)
        if not region.covers(rounded):
            rounded = surface(rounded.intersection(region))
        if (not rounded.is_empty and rounded.is_valid and signature(rounded) == topology
                and abs(area(rounded)/original - 1) <= .02):
            cut = rounded
            break
    if not cut.is_valid or not region.buffer(1e-8).covers(cut):
        raise ValueError(f'Invalid or out-of-region output {cut.bounds}, {sh.is_valid_reason(cut)}')
    return sh.orient_polygons(cut)


def signature(g):
    return sorted(len(p.interiors) for p in parts(g))
