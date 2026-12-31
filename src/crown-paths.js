import {nextDay,rank,titleState} from './realms.js';
import {titleTerms,holderWindow} from './rulers.js';

// Compare two readings of a known county. The second follows only the
// explicit liege field, without re-routing a person to a senior title.
// A null liege is an end of documentation, not proof of independence.
export function compareRoutes(s,c){
  if(!c.root||!c.r.liege)return;
  const direct=[];
  for(let key=c.k;key;key=s.rows[key].liege){
    if(direct.includes(key)||s.rows[key]?.status!=='alive')return;
    direct.push(key);
  }
  const recorded=direct.at(-1);
  if(recorded===c.root)return;
  const index=c.path.findIndex((k,i)=>k!==direct[i]);
  // The actual path can also end where the recorded path continues.
  const pivot=index<0?c.path.length-1:index-1;
  if(pivot<0)return;
  const via=c.path[pivot],extra=c.path[pivot+1]||direct[pivot+1];
  if(!extra||s.rows[via].holder!==s.rows[extra].holder)return;
  const same=s.rows[recorded].holder===s.rows[c.root].holder;
  return {kind:same?'joint':'detour',direct,recorded,via,extra};
}

// Maximal intervals with an identical, dated holder on BOTH titles.
// Disjoint reigns are not merged, even if a person returns to power.
export function jointTerms(db,a,b){
  const out=[],left=titleTerms(db,a).filter(r=>r.status==='active');
  const right=titleTerms(db,b).filter(r=>r.status==='active');
  let i=0,j=0;
  while(i<left.length&&j<right.length){
    const x=left[i],y=right[j],from=Math.max(x.from,y.from),to=Math.min(x.to,y.to);
    if(x.id===y.id&&from<=to){
      const prev=out.at(-1);
      if(prev?.id===x.id&&nextDay(prev.to)===from)prev.to=to;
      else out.push({id:x.id,from,to});
    }
    if(x.to<=y.to)i++;
    if(x.to>=y.to)j++;
  }
  return out;
}

// Store only canonical roots from the same input object, never a review
// or an inferred result. Masked test datasets must have their own cache.
const histories=new WeakMap();
export function endpoint(db,key,date){
  if(!date)return null;
  if(!histories.has(db))histories.set(db,new Map());
  const cache=histories.get(db);
  if(!cache.has(date)){
    const {chain}=titleState(db,date);
    if(cache.size>=96)cache.delete(cache.keys().next().value);
    cache.set(date,new Map(db.features.map(f=>[f.id,chain(f.id).root])));
  }
  return {date,root:cache.get(date).get(key)??null};
}

// If the local holder and the duke are both missing, step outside BOTH
// gaps. Never use one title's known side while another is still missing.
export function checkBoundaries(db,s,c,target,path,required=false){
  const peers=s.held.get(s.rows[target].holder).filter(k=>k!==target&&
    rank(k)===rank(target)&&!s.rows[k].liege);
  if(!required&&c.review.sample&&!peers.length)return;
  const gaps=path.filter(key=>s.rows[key].status!=='alive').map(key=>holderWindow(db,key,s.date));
  const left=gaps.length&&gaps.every(g=>g.before)?Math.min(...gaps.map(g=>g.before.to)):null;
  const right=gaps.length&&gaps.every(g=>g.after)?Math.max(...gaps.map(g=>g.after.from)):null;
  const before=endpoint(db,c.k,left),after=endpoint(db,c.k,right);
  return {peers,before,after,target,confirmed:before?.root===target&&after?.root===target};
}
