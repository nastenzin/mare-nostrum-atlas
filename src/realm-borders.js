// County geometry and feature order stay fixed across snapshots. Index only
// exact shared segments, without joining nearby coasts or modifying the data.
export function buildBorderIndex(features,project){
  const owners=new Map(),pairs=new Map();
  const point=p=>project(p).map(n=>n.toFixed(1)).join(',');
  features.forEach(({geometry},right)=>{
    const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
    for(const polygon of polygons)for(const ring of polygon){
      for(let i=1;i<ring.length;i++){
        const a=ring[i-1].join(','),b=ring[i].join(',');
        if(a===b)continue;
        const edge=a<b?a+':'+b:b+':'+a;
        const left=owners.get(edge);
        if(left===undefined){owners.set(edge,right);continue;}
        if(left===right)continue;
        const id=left*features.length+right;
        if(!pairs.has(id))pairs.set(id,{left,right,d:''});
        const pair=pairs.get(id);
        if(pair.end!==a)pair.d+='M'+point(ring[i-1]);
        pair.d+='L'+point(ring[i]);
        pair.end=b;
      }
    }
  });
  return [...pairs.values()];
}

export function realmBorders(pairs,features,selection){
  // Inferred or disputed areas retain their own styling. The selected
  // county keeps its outline even when a frontier follows the same edge.
  const roots=features.map(f=>!f.style&&f.id!==selection&&f.c.root);
  let d='';
  for(const pair of pairs){
    const a=roots[pair.left],b=roots[pair.right];
    if(a&&b&&a!==b)d+=pair.d;
  }
  return d;
}
