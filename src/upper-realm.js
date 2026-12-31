import {rank} from './realms.js';

// A display-only reading of explicit liege records. Never follow de jure
// parents, fill a vacancy, or borrow another county's inferred allegiance.
export function realmReading({rows,date},c){
  if(c.root)return {kind:'traced',key:c.root};
  const unknown={kind:'unknown',key:'none'};
  if(c.issue==='cycle')return unknown;
  if(c.conflict||c.review.status==='disputed')return {kind:'disputed',key:'none'};

  const path=[],gaps=[];
  let key=c.k,blocked;
  for(;;){
    const row=rows[key];
    if(!row||!['alive','dead'].includes(row.status))return unknown;
    path.push(key);
    if(row.status==='dead')gaps.push(key);
    const next=row.liege;
    if(!next)break;
    if(!Number.isInteger(row.liegeDate)||row.liegeDate>date||
        rank(next)<=rank(key)||rank(next)>4)return unknown;
    // A known kingdom can still be shown when the empire above it lacks
    // an active holder. Never cross an explicitly cleared duchy or kingdom.
    if(rank(key)===3&&row.status==='alive'&&rows[next]?.status!=='alive'){
      blocked=next;
      break;
    }
    key=next;
  }
  if(![3,4].includes(rank(key))||rows[key].status!=='alive'||!rows[key].holder||
     (!gaps.length&&!blocked))return unknown;
  // Different lower routes are acceptable when both reach this crown.
  if(!c.path.includes(key)&&c.path.some((k,i)=>path[i]!==k))return unknown;
  if(c.path.some(k=>rank(k)>=rank(key)&&rows[k]?.status==='alive'&&k!==key))return unknown;
  // Other readings may veto a tint but are never enough to create one.
  if([c.indirect,c.bridge?.root,c.familyRealm,c.review.sample?.root].some(k=>k&&k!==key))return unknown;
  return {kind:'upper',key,path,gaps,blocked};
}
