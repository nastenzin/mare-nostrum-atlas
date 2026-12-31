import {rank,starts} from './realms.js';

// Explicit geographic crosswalk for duchies only. A match against a
// kingdom or empire cannot identify an intermediate duchy.
const duchies=new Map([
  ['d_normandy','Duchy of Normandy'],
  ['d_brittany','Duchy of Brittany'],
  ['d_bohemia','Duchy of Bohemia'],
  ['d_burgundy','Duchy of Burgundy'],
  ['d_gascogne','Duchy of Gascony'],
  ['d_aquitaine','Duchy of Aquitaine']
]);

// This layer describes the *recorded title*, even if a common holder
// would lead the realm layer to follow another crown. Never write a
// guessed holder, a new edge or a top-level realm into the snapshot.
export function regionalLink(state,c){
  const {r,history}=c,key=r.liege;
  const unknown={kind:'unknown',key:'none'};
  if(rank(key)<=1||state.rows[key]?.status!=='alive'||c.issue==='cycle')return unknown;
  if(r.status==='alive')return {kind:'recorded',key};
  if(starts.includes(state.date)||r.status!=='dead'||!c.indirect||c.conflict||
     c.review.status==='disputed'||r.parent!==key||!history?.strong||
     !duchies.has(key)||duchies.get(key)!==history.best.label[1])return unknown;
  return {kind:'supported',key};
}
