import {MercatorProjector} from './projector.js';
import {countyAt} from './event-comparison.js';

const contains=(shape,p)=>MercatorProjector.pointInShape(...p,shape);
export const polygons=g=>g?.type==='MultiPolygon'?g.coordinates:g?.type==='Polygon'?[g.coordinates]:[];

// Small-distance approximation in kilometres at the latitude of the site.
// No coordinate in the gazetteer or the imported geometry is changed.
export function localGrid([lon,lat]){
  const north=6371.0088*Math.PI/180,east=north*Math.cos(lat*Math.PI/180);
  return {
    project:([x,y])=>[(x-lon)*east,(y-lat)*north],
    unproject:([x,y])=>[lon+x/east,lat+y/north]
  };
}

function closest(grid,geometry){
  let best=null;
  for(const polygon of polygons(geometry))for(const ring of polygon){
    let [x,y]=grid.project(ring.at(-1));
    for(const value of ring){
      const [u,v]=grid.project(value);
      const dx=u-x,dy=v-y,len=dx*dx+dy*dy;
      if(len>0){
        const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/len));
        const a=x+t*dx,b=y+t*dy,d=Math.hypot(a,b);
        if(!best||d<best.distance)best={distance:d,edge:[a,b]};
      }
      x=u;y=v;
    }
  }
  return best;
}

// Find a demonstrably interior reading close to the nearest edge. Search
// both sides of every kind of ring, including holes. A narrow sliver may
// have no suitable reading; in that case keep only the measured offset.
export function interiorSample(xy,geometry,limit=15){
  const grid=localGrid(xy);
  const edge=closest(grid,geometry);
  if(!edge)return null;
  const {distance,edge:[a,b]}=edge;
  const result={distance,boundary:grid.unproject([a,b]),sample:null};
  if(distance>=limit||contains(geometry,xy))return result;
  // A sharp peninsula can be too narrow at the closest vertex. Try a
  // wider arc only if the local search failed, with 200 m of clearance.
  for(const radius of [.5,.25,.1,1,2]){
    let best=0;
    for(let i=0;i<32;i++){
      const angle=Math.atan2(b,a)+i*Math.PI/16;
      const offset=[a+radius*Math.cos(angle),b+radius*Math.sin(angle)];
      if(Math.hypot(...offset)>limit)continue;
      const sample=grid.unproject(offset);
      if(!contains(geometry,sample))continue;
      const clearance=closest(localGrid(sample),geometry).distance;
      if(clearance<Math.min(.2,radius*.4)||clearance<=best)continue;
      best=clearance;
      result.sample=sample;
      result.sampleDistance=Math.hypot(...offset);
    }
    if(result.sample)break;
  }
  return result;
}

const cache=new WeakMap();
export function registration(db,place,base){
  if(!cache.has(db))cache.set(db,new WeakMap());
  const sites=cache.get(db);
  if(sites.has(place)&&sites.get(place).base===base)return sites.get(place).result;
  const point=countyAt(db,place);
  const county=db.features.find(f=>f.id===point.linked);
  const result={...point};
  if(county&&['gap','adjacent'].includes(point.status)){
    const {xy}=place;
    const mask=kind=>base?.features.some(f=>f.properties.layer===kind&&contains(f.geometry,xy));
    const land=base?mask('land')&&!mask('lakes'):null;
    const nearby=interiorSample(xy,county.geometry);
    if(nearby?.sample){
      const at=db.features.filter(f=>contains(f.geometry,nearby.sample));
      if(at.length!==1||at[0].id!==county.id)nearby.sample=null;
    }
    Object.assign(result,nearby,{
      reason:point.status==='adjacent'?'adjacent':land===false?'water':
        contains(county.coast,xy)?'fringe':'gap',
      geometry:county.geometry,
      other:db.features.find(f=>f.id===point.hits[0])?.geometry
    });
  }
  sites.set(place,{base,result});
  return result;
}
