"""Independent spatial comparison with the unmodified annual Cliopatria layer."""
import gzip
import json
from hashlib import sha256

import numpy as np
import shapely as sh
from shapely.geometry import shape

from inputs import DATA, read


def areas(items):
    # Same spherical equal-area approximation as spatial.area, in a vectorized pass.
    return sh.area(sh.transform(items,lambda x,y:(np.radians(x),np.sin(np.radians(y))),
                                interleaved=False))*6371.0088**2


def spatial_index(features):
    source = DATA/'history.geojson.gz'
    names = read(DATA/'polities.json')
    zh = {**read(DATA.parent/'src/zh.json'),**read(DATA.parent/'src/aliases.json')}
    with gzip.open(source) as f:
        records = json.load(f)['features']
    units = np.array([shape(f['geometry']) for f in features],dtype=object)
    full = areas(units)
    index = sh.STRtree(units)
    matches = {f['id']:[] for f in features}
    entries = {}
    for record in records:
        p = record['properties']
        polity = p['polity_id']
        name = names[polity]
        start,end = p['valid_from'],p['valid_to']
        if end < 867 or start > 1178 or name.startswith('('):
            continue
        g = shape(record['geometry'])
        sh.prepare(g)
        ids = index.query(g, predicate='intersects')
        if not len(ids):
            continue
        # Whole county included if the source covers every part. Otherwise
        # calculate the area of the actual intersection, never an anchor match.
        partial = ~sh.covers(g,units[ids])
        fractions = np.ones(len(ids))
        ix = ids[partial]
        if len(ix):
            fractions[partial] = areas(sh.intersection(units[ix],g))/full[ix]
        ref = record['id']
        for i,frac in zip(ids,fractions):
            if frac<=0:
                continue
            if frac>1.001 or not np.isfinite(frac):
                raise ValueError(f'Bad intersection {ref} / {features[i]["id"]}: {frac}')
            entries[ref] = dict(start=start,end=end,polity=polity,label=[zh.get(name,name),name])
            # Store enough precision to avoid rounding small competitors to zero.
            matches[features[i]['id']].append([ref,round(min(float(frac),1),8)])
    for values in matches.values():
        values.sort(key=lambda pair:(-pair[1],pair[0]))
    return dict(entries=entries,matches=matches,version=read(DATA/'sources.json')['clio']['version'],
                sha256=sha256(source.read_bytes()).hexdigest(),minShare=.80,maxOther=.10)
