"""Summarize overlaps after clipping, separately from the raw-source study."""
from collections import Counter
import gzip
import json
from shapely.geometry import shape
from audit import compare, YEARS
from build import astronomical
from inputs import DATA, ROOT, read


def main():
    with gzip.open(DATA/'history.geojson.gz') as fh:
        items=json.load(fh)['features']
    names=read(DATA/'polities.json')
    result={}
    for y in [astronomical(n) for n in YEARS]+[0,1]:
        objects=[]
        sources=Counter()
        for f in items:
            p=f['properties']
            if p['valid_from']<=y<=p['valid_to']:
                name=p.get('name') or names[p['polity_id']]
                if not name.startswith('('):
                    objects.append((name,shape(f['geometry'])))
                    sources[p['source_id']]+=1
        result[y]=dict(sources=sources,**compare(objects))
    (ROOT/'docs/release-check.json').write_text(json.dumps(result,indent=2,sort_keys=True),encoding='utf-8')


if __name__=='__main__':
    main()
