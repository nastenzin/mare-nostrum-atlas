import {nextDay,previousDay,rank,stateAt} from './realms.js';

// Parent IDs are evidence. Similar names, house tags and dynasty membership
// alone are not. Keep the shortest witnessed path, including its common node.
function ancestors(people,id){
  const paths=new Map([[id,[id]]]);
  for(const [key,path] of paths){
    if(path.length>=3)continue;
    const p=people[key];
    for(const parent of [p.father,p.mother]){
      if(parent&&parent!=='0'&&people[parent]&&!paths.has(parent))
        paths.set(parent,[...path,parent]);
    }
  }
  return paths;
}

export function kinship(people,a,b){
  if(!people[a]||!people[b]||a==='0'||b==='0')return;
  if(a===b)return {kind:'same',ids:[a],pivot:0};
  const left=ancestors(people,a),right=ancestors(people,b);
  let best;
  for(const [key,path] of left){
    const other=right.get(key);
    if(!other)continue;
    const pivot=path.length-1,depth=other.length-1;
    const ids=path.concat(other.slice(0,-1).reverse());
    if(best&&best.ids.length<=ids.length)continue;
    const kind=!pivot||!depth?(ids.length===2?'parent':'grandparent'):
      pivot===depth?(pivot===1?'siblings':'cousins'):'avuncular';
    best={kind,ids,pivot};
  }
  return best;
}

// The two streams must each cover the entire interval with dated, living
// holders. Check every handover AND each overlapping duke/king pair.
export function relatedTerms(people,dukes,kings,from,to){
  const rows=[];
  let prior;
  for(let day=from;day<=to;){
    const at=s=>s.from<=day&&day<=s.to;
    const d=dukes.find(at),k=kings.find(at);
    if(!d||!k)return;
    const relation=kinship(people,d.id,k.id);
    if(!relation)return;
    const end=Math.min(d.to,k.to,to);
    const row={from:day,to:end,duke:d.id,king:k.id,relation,transfers:[]};
    if(prior){
      for(const role of ['duke','king']){
        if(prior[role]===row[role])continue;
        const link=kinship(people,prior[role],row[role]);
        if(!link)return;
        row.transfers.push({role,link});
      }
    }
    if(!prior||row.transfers.length)rows.push(row);
    else prior.to=end;
    prior=rows.at(-1);
    day=nextDay(end);
  }
  return rows;
}

// Follow recorded, strictly rising lieges, re-reading the final state on
// each event day. A dead nominal holder may leave the route documented,
// but an explicit vacancy or missing link cannot support it.
export function recordedSegments(db,key,boundary){
  const {before,after,target}=boundary;
  if(!before?.root||after?.root!==target)return;
  const segments=[];
  for(let day=before.date;day<=after.date;){
    const path=[key];
    let next=nextDay(after.date);
    for(let k=key;k!==target&&k!==before.root;){
      const title=db.titles[k];
      if(!title)return;
      const {holder,liege}=stateAt(title,day);
      if(!holder||!db.people[holder]||rank(liege)<=rank(k))return;
      for(const [date,field] of title.events){
        if(date>=next)break;
        if(date>day&&(field==='liege'||field==='holder')){next=date;break;}
      }
      k=liege;
      path.push(k);
    }
    const last=segments.at(-1);
    if(last&&last.path.join('>')===path.join('>'))last.to=previousDay(next);
    else segments.push({from:day,to:previousDay(next),path});
    day=next;
  }
  if(segments[0]?.path.at(-1)!==before.root||segments.at(-1)?.path.at(-1)!==target)return;
  return segments;
}
