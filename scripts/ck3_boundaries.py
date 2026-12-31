"""Local-only county registration and QA against the installed province labels."""
from collections import defaultdict
import csv
from pathlib import Path
import re

import numpy as np
import shapely as sh
from shapely.geometry import shape, mapping

from inputs import DATA, read
from spatial import REGION, area, parts, surface

# 1.21.2 drawing coordinates. This crop includes the entire study mask except
# for the unrepresented far north. Never extrapolate beyond the game canvas.
WIDTH, HEIGHT, STEP = 4500, 3800, 20
TOLERANCE = 0.95
COAST_WIDTH = 10


def pixels(game, bars):
    from PIL import Image
    colours = {}
    for row in (game / 'map_data/definition.csv').read_text(encoding='utf-8-sig').splitlines():
        v = row.split(';')
        if len(v) > 3 and v[0].isdigit():
            r, g, b = map(int, v[1:4])
            colours[int(v[0])] = (r << 16) + (g << 8) + b
    names = [''] + sorted({county for pid, county in bars.values()})
    index = {key:i for i,key in enumerate(names)}
    lookup = np.zeros(1 << 24, dtype=np.uint16)
    for pid, county in bars.values():
        code = colours[pid]
        if lookup[code]:
            raise ValueError(f'Duplicate province colour for {pid}')
        lookup[code] = index[county]
    with Image.open(game / 'map_data/provinces.png') as im:
        if im.size != (9216,4608):
            raise ValueError('Province canvas changed. Recheck registration anchors.')
        rgb = np.asarray(im.crop((0,0,WIDTH,HEIGHT)).convert('RGB'))
    codes = (rgb[:,:,0].astype(np.uint32)<<16) | (rgb[:,:,1].astype(np.uint32)<<8) | rgb[:,:,2]
    # Keep the original control-site definition unchanged for paired QA.
    with Path(__file__).with_name('ck3_control.csv').open(encoding='utf-8') as f:
        controls = list(csv.DictReader(f))
    control_lut = np.zeros(1 << 24, dtype=np.uint16)
    for i, r in enumerate(controls, 1):
        control_lut[colours[bars['b_'+r['site']][0]]] = i
    control_grid = control_lut[codes[::2,::2]]
    y, x = np.nonzero(control_grid)
    match = control_grid[y, x]
    count = np.bincount(match, minlength=len(controls)+1)[1:]
    if count.min() == 0:
        raise ValueError('Missing calibration site')
    centres = np.column_stack([np.bincount(match,weights=a)[1:]*2/count for a in (x,y)])
    lonlat = np.array([(float(r['longitude']),float(r['latitude'])) for r in controls])
    seas = np.zeros(len(lookup), dtype=bool)
    rules = (game/'map_data/default.map').read_text(encoding='utf-8-sig')
    for kind, body in re.findall(r'^\s*sea_zones\s*=\s*(LIST|RANGE)\s*\{([^}]*)\}', rules, re.M):
        ids = list(map(int,body.split()))
        for pid in (range(ids[0],ids[1]+1) if kind == 'RANGE' else ids):
            seas[colours[pid]] = True
    # Pixel cells use integer corners, with their samples at (x+.5,y+.5).
    return lookup[codes], names, np.round(centres,2)+.5, lonlat, seas[codes]


def coastal_band(labels, sea, offset, width=COAST_WIDTH):
    # Only propose fills in *game sea pixels*. Leave any equidistant
    # disagreement unassigned. Lake, river, desert and mountain codes are
    # excluded, as are areas that are water on the atlas (clipped below).
    grid=np.pad(labels,1)
    pending=np.pad(sea & (labels==0),1)
    offsets=np.array([-1,1,-grid.shape[1],grid.shape[1]])
    for _ in range(width):
        active=(grid!=0)
        edge=(active[1:-1,:-2]|active[1:-1,2:]|active[:-2,1:-1]|active[2:,1:-1])
        y,x=np.nonzero(edge & pending[1:-1,1:-1])
        targets=(y+1)*grid.shape[1]+x+1
        adj=grid.ravel()[targets[:,None]+offsets]
        choice=adj.max(axis=1)
        agree=np.all((adj==0)|(adj==choice[:,None]),axis=1)
        grid.ravel()[targets[agree]]=choice[agree]
        pending.ravel()[targets]=False
    return np.where(labels!=0, labels, np.where(grid[1:-1,1:-1],grid[1:-1,1:-1]+offset,0))


def fit(source, target):
    def basis(points):
        d = ((points[:, None, :] - source)**2).sum(axis=2)
        return np.c_[d * np.log(d + 1e-15), np.ones(len(points)), points]
    m = basis(source)
    system = np.block([[m], [m[:, -3:].T, np.zeros((3, 3))]])
    system += np.diag([.008]*len(m) + [0]*3)
    weights = np.linalg.solve(system, np.vstack([target, np.zeros((3, 2))]))
    return lambda points: np.vstack([basis(points[i:i+1024]) @ weights
                                      for i in range(0,len(points),1024)])


def registration(centres, known):
    xy = centres/1000
    errors = []
    for fold in range(5):
        test = np.arange(len(xy))%5 == fold
        diff = fit(xy[~test], known[~test])(xy[test]) - known[test]
        errors.extend(111.2 * np.hypot(diff[:, 0] * np.cos(np.radians(known[test, 1])), diff[:, 1]))
    grid = np.stack(np.meshgrid(np.arange(0,WIDTH+1,STEP),np.arange(0,HEIGHT+1,STEP)),axis=-1)
    transform = fit(xy,known)
    lattice = transform(grid.reshape(-1,2)/1000).reshape(grid.shape)
    # Determinant of a bilinear map is affine. Test every cell corner, not
    # just a finite difference at the centre. Raster y runs southward.
    dx = np.diff(lattice,axis=1)
    dy = np.diff(lattice,axis=0)
    for x in (dx[:-1],dx[1:]):
        for y in (dy[:,:-1],dy[:,1:]):
            if np.any(x[...,0]*y[...,1]-x[...,1]*y[...,0]>=0):
                raise ValueError('Folded registration cell')
    if (lattice[:,0,0].max()>=-12 or lattice[:,-1,0].min()<=55 or lattice[-1,:,1].max()>=15):
        raise ValueError('Crop no longer covers the study area')

    def project(points):
        uv=points/STEP
        ix,iy=np.minimum(uv.astype(int), [WIDTH//STEP-1, HEIGHT//STEP-1]).T
        x=(uv[:,0]-ix)[:,None]
        y=(uv[:,1]-iy)[:,None]
        return ((1-y)*((1-x)*lattice[iy,ix]+x*lattice[iy,ix+1])+
                y*((1-x)*lattice[iy+1,ix]+x*lattice[iy+1,ix+1]))

    residual = project(centres)-transform(xy)
    approx = 111.2*np.hypot(residual[:,0]*np.cos(np.radians(known[:,1])), residual[:,1])
    return project, dict(controls=len(centres),cv50=round(float(np.median(errors)),1),
                         cv90=round(float(np.percentile(errors,90)),1),
                         maxInterpolationKm=round(float(approx.max()),2))


def linework(labels):
    # Each edge separating *county* codes occurs once. Join consecutive
    # collinear edges only while both adjacent codes remain identical.
    def edges(a):
        p=np.pad(a,((1,1),(0,0)))
        pairs=np.where(p[1:]!=p[:-1],(p[:-1].astype(np.uint32)<<16)|p[1:],0)
        y,x=np.nonzero(pairs)
        v=pairs[y,x]
        cut=(y[1:]!=y[:-1]) | (x[1:]!=x[:-1]+1) | (v[1:]!=v[:-1])
        first=np.r_[True,cut]
        last=np.r_[cut,True]
        return np.stack([np.c_[x[first],y[first]],np.c_[x[last]+1,y[last]]],axis=1)
    return np.vstack([edges(labels),edges(labels.T)[:,:,::-1]])


def faces(labels,tolerance=TOLERANCE):
    lines=sh.linestrings(linework(labels))
    geom=sh.get_parts(sh.polygonize(lines))
    x,y=sh.get_coordinates(sh.point_on_surface(geom)).astype(int).T
    ids=labels[y,x]
    geom,ids=geom[ids!=0],ids[ids!=0]
    # Every native county cell is represented exactly once before simplification.
    if not np.array_equal(np.bincount(ids,weights=sh.area(geom))[1:],
                          np.bincount(labels.ravel())[1:]):
        raise ValueError('Lost native cells during polygonization')
    if not sh.coverage_is_valid(geom):
        raise ValueError('Invalid native geometry')
    smooth=sh.coverage_simplify(geom,tolerance)
    if not sh.coverage_is_valid(smooth) or not sh.is_valid(smooth).all():
        raise ValueError('Invalid generalized coverage')
    return smooth,ids


def landmask():
    base=read(DATA/'base.geojson')['features']
    def union(kind):
        return sh.union_all([surface(shape(f['geometry'])) for f in base if f['properties']['layer']==kind])
    return surface(union('land').intersection(REGION).difference(union('lakes')))


def mapped(labels,names,project,land,sea):
    geom,ids=faces(coastal_band(labels,sea,len(names)))
    # Round identical shared vertices together before clipping, never after.
    warped=sh.transform(sh.segmentize(geom,8),lambda a: np.round(project(a),6))
    tiles=sh.get_parts(land)
    index=sh.STRtree(tiles)
    by_county=defaultdict(list)
    for code,g in zip(ids,warped):
        if not g.is_valid:
            raise ValueError(f'Warp failed for {names[code]}')
        if not REGION.intersects(g):
            continue
        by_county[int(code)].extend(g.intersection(t) for t in tiles[index.query(g)])
    features=[]
    mask=REGION.buffer(1e-8)
    sh.prepare(mask)
    for code,pieces in sorted(by_county.items()):
        if code>=len(names):
            continue
        key=names[code]
        g=surface(sh.union_all(pieces))
        if g.is_empty or area(g)<1:
            continue
        if not g.is_valid or not mask.covers(g):
            raise ValueError(f'Invalid county: {key}')
        anchor=max(parts(g),key=lambda p:p.area).representative_point()
        features.append(dict(id=key, geometry=mapping(sh.orient_polygons(g)), properties=dict(
            polity_id=key, area_km2=round(area(g),2), anchor=list(anchor.coords[0]))))
        if code+len(names) in by_county:
            coast=surface(sh.union_all(by_county[code+len(names)]))
            if not coast.is_empty and area(coast)>=1:
                features[-1]['coast']=mapping(sh.orient_polygons(coast))
                features[-1]['properties']['coast_km2']=round(area(coast),2)
    polygons=[shape(f[attr]) for f in features for attr in ('geometry','coast') if attr in f]
    tree=sh.STRtree(polygons)
    for i,g in enumerate(polygons):
        for j in tree.query(g):
            if i>j and area(g.intersection(polygons[j]))>1e-6:
                raise ValueError(f'Overlap in registered geometry {i}, {j}')
    return features


def agreement(labels, names, land, centres, known, current, previous):
    """Score native cell centres with the exact spline, not the display lattice.

    This checks internal registration and generalization loss. No geographic
    truth or historical inference is established by agreement with the input.
    """
    step=9
    y,x=np.nonzero(labels[4::step,4::step])
    x,y=4+x*step,4+y*step
    actual=labels[y,x]
    xy=fit(centres/1000,known)((np.c_[x,y]+.5)/1000)
    sh.prepare(land)
    include=sh.contains_xy(land,xy[:,0],xy[:,1])
    x,y,actual,xy=(v[include] for v in (x,y,actual,xy))
    near=np.zeros(len(x),dtype=bool)
    for i in [-2,-1,1,2]:
        for dx,dy in ((i,0),(0,i)):
            adj=labels[np.clip(y+dy,0,labels.shape[0]-1),np.clip(x+dx,0,labels.shape[1]-1)]
            near |= (adj!=0)&(adj!=actual)
    result={'step':step,'samples':len(x),'borderSamples':int(near.sum())}
    order=np.argsort(actual)
    batches=np.split(order,np.flatnonzero(np.diff(actual[order]))+1)
    for key,features in [('current',current),('previous',previous)]:
        if not features:
            continue
        polys={f['id']:shape(f['geometry']) for f in features}
        correct=np.zeros(len(x),dtype=bool)
        for group in batches:
            g=polys.get(names[actual[group[0]]])
            if g is not None:
                correct[group]=sh.contains_xy(g,xy[group,0],xy[group,1])
        result[key]=dict(correct=int(correct.sum()),borderCorrect=int(correct[near].sum()))
    return result


def boundaries(game,bars,compare=False):
    labels,names,centres,known,sea=pixels(game,bars)
    project,stats=registration(centres,known)
    land=landmask()
    features=mapped(labels,names,project,land,sea)
    previous=None
    if compare:
        from ck3_geo import sample,geography
        previous=geography(sample(game,bars))[0]
    scores=agreement(labels,names,land,centres,known,features,previous)
    stats.update(method='county-labels-v2',counties=len(features),sites=len(bars),
                 comparison=scores,coastalCount=sum('coast' in f for f in features),
                 coastalKm2=round(sum(f['properties'].get('coast_km2',0) for f in features),2),
                 coastWidth=COAST_WIDTH,tolerance=TOLERANCE)
    return features,stats

