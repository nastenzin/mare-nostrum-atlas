import {historicalMatch,nextDay,previousDay,rank,starts,stateAt,yearOf} from './realms.js';
import {titleTerms} from './rulers.js';
import {checkBoundaries} from './crown-paths.js';
import {recordedSegments,relatedTerms} from './lineage.js';
import {earlyPair,transitionEstimate} from './transitions.js';
import {periods,periodBlock,sparseReference} from './realm-periods.js';

// Only these explicit pairs are comparable here. The optional name key
// distinguishes changes of title within a single local ID.
const pairs=new Map([
  ['Byzantine Empire',['e_byzantium']],
  ['Holy Roman Empire',['e_hre']],
  ['East Franks',['k_east_francia','EAST_FRANCIA']],
  ['Kingdom of Germany',['k_east_francia','GERMANY']],
  ['West Franks',['k_france','WEST_FRANCIA']],
  ['Kingdom of France',['k_france','k_france']],
  ['Kingdom of Hungary',['k_hungary','k_hungary']],
  ['Kingdom of Croatia',['k_croatia']],
  ['Kingdom of Poland',['k_poland']],
  ['Kingdom of Sicily',['k_sicily']],
  ['Kingdom of Denmark',['k_denmark']],
  ['Kingdom of England',['k_england']]
]);

// Read the final value on every change date, including a change followed
// by a reversal between the January samples. An explicit vacancy blocks
// the inference, even if an old upper title is still present in the file.
function stable(title,from,to,liege,name,top){
  const initial=stateAt(title,from);
  let parent=initial.liege,holder=initial.holder,phase=initial.name;
  const valid=()=>!!holder&&(top?!parent&&phase===name:parent===liege);
  let last=from;
  for(const [day,field,value] of title.events){
    if(day<=from)continue;
    if(day>to)break;
    if(day!==last&&!valid())return false;
    last=day;
    const v=value==='0'?'':value;
    if(field==='liege')parent=v;
    if(field==='holder')holder=v;
    if(field==='name')phase=v;
  }
  return valid();
}

function tenures(db,key,from,to){
  return titleTerms(db,key).filter(s=>s.status==='active'&&s.to>=from&&s.from<=to)
    .map(s=>({id:s.id,from:Math.max(s.from,from),to:Math.min(s.to,to)}));
}

// Check both sets of term boundaries. A one-day gap or different
// holder may be invisible between two matching January samples.
function interruption(from,to,first,second){
  const cuts=new Set([from,nextDay(to)]);
  for(const s of [...first,...(second||[])]){cuts.add(s.from);cuts.add(nextDay(s.to));}
  const days=[...cuts].sort((a,b)=>a-b);
  for(let i=0;i<days.length-1;i++){
    const at=s=>s.from<=days[i]&&days[i]<=s.to;
    const a=first.find(at)?.id,b=second?.find(at)?.id;
    if(!a||second&&a!==b)return {from:days[i],to:previousDay(days[i+1])};
  }
}

// Only explicit rising links. The one permitted shared-crown transition
// is checked against both complete tenure series below, never as a liege.
function directPath(s,c,target){
  const path=[c.k];
  let breaks=0;
  for(let key=c.k;key!==target;){
    const row=s.rows[key];
    if(!row||!['alive','dead'].includes(row.status))return;
    if(key==='k_east_francia'&&target==='e_hre'&&row.name==='GERMANY'&&!row.liege&&
       row.status==='alive'&&row.holder===s.rows[target].holder)return path;
    if(rank(row.liege)<=rank(key))return;
    if(key!==c.k&&row.status==='dead'&&++breaks>1)return;
    key=row.liege;
    path.push(key);
  }
  return path;
}

function matches(match,hit){
  return !!match?.strong&&match.best.polity===hit.polity&&match.best.label[1]===hit.label[1];
}

// Sparse comparisons already verified both endpoints. Extend the window
// to one of them. For a Seljuk reading always connect to the earlier
// record, including the entire subordinate route, even in a dense area.
function periodAnchor(db,c,rule,boundary,from,to,path){
  const {before,after}=boundary;
  if(rule.prior&&after?.date<=to&&after.root!==rule.title)return;
  for(const [side,end] of [['before',before],['after',after]]){
    if(end?.root!==rule.title||(rule.prior&&side==='after'))continue;
    const a=Math.min(end.date,from),b=Math.max(end.date,to);
    if(rule.prior&&path.slice(0,-1).some((k,i)=>!stable(db.titles[k],a,b,path[i+1],null,false)))continue;
    if(!stable(db.titles[rule.title],a,b,null,null,true))continue;
    const terms=tenures(db,rule.title,a,b);
    if(interruption(a,b,terms)||periodBlock(db,rule,terms))continue;
    const extents=new Set();
    let minShare=1;
    for(let y=yearOf(a);y<=yearOf(b);y++){
      const match=historicalMatch(db.context,c.k,y);
      if(!matches(match,c.history.best))break;
      extents.add(match.best.id);
      minShare=Math.min(minShare,match.best.share);
      if(y===yearOf(b))return {side,date:end.date,from:a,to:b,extents:extents.size,minShare};
    }
  }
}

// Only reconsider previously rejected gaps. Keep the actual endpoint roots
// intact, including a different earlier crown in the documented switch case.
function reviewGap(db,state,c,boundary,path,from,to){
  const {before,after,target,confirmed,peers}=boundary;
  if(peers.length||path.at(-1)!==target||!before?.root||after?.root!==target)return;
  const segments=recordedSegments(db,c.k,boundary);
  if(!segments||segments.length<2)return;
  const left=Math.min(from,before.date),right=Math.max(to,after.date);
  const king=db.titles[target],name=state.rows[target].name;
  function covered(a,b){
    return stable(king,a,b,null,name,true)&&!interruption(a,b,tenures(db,target,a,b));
  }
  function annual(a,b){
    for(let y=yearOf(a);y<=yearOf(b);y++)
      if(!matches(historicalMatch(db.context,c.k,y),c.history.best))return false;
    return true;
  }
  if(confirmed){
    // All subordinate changes must lead to the same crown on both
    // sides. Its dated reigns must reach at least one known endpoint.
    if(!annual(left,right))return;
    if(covered(from,right))return {kind:'internal',segments,from,to:right};
    if(covered(left,to))return {kind:'internal',segments,from:left,to};
    return;
  }
  // A single dated switch of this same duchy from the old crown to
  // the new one. Never carry the new crown backwards across that day.
  const duke=path[1];
  if(path.length!==3||rank(duke)!==2||rank(target)!==3||rank(before.root)!==3||
     segments.length!==2||segments[1].from>from||
     segments.some(s=>s.path.length!==3||s.path[1]!==duke))return;
  if(!annual(from,right)||!stable(king,from,right,null,name,true))return;
  const terms=relatedTerms(db.people,tenures(db,duke,from,right),tenures(db,target,from,right),from,right);
  // Holding both titles throughout is not by itself genealogical evidence.
  if(terms?.some(t=>t.relation.kind!=='same'||t.transfers.length))
    return {kind:'kin',segments,from,to:right,terms};
}

// A single instance is scoped to one unmodified snapshot. The cache only
// saves repeated checks on shared titles, never results for other counties.
export function continuityCheck(db,state){
  const y=yearOf(state.date),from=(y-1)*10000+101,to=(y+1)*10000+1231;
  const checked=new Map(),crowns=new Map();
  function stableTitle(key,top){
    const cache=top?crowns:checked;
    if(cache.has(key))return cache.get(key);
    const row=state.rows[key];
    const ok=stable(db.titles[key],from,to,row.liege,row.name,top)&&
      (top?tenures(db,key,from,to):true);
    cache.set(key,ok);
    return ok;
  }
  return c=>{
    if(c.root)return {kind:'traced',root:c.root};
    const unknown=reason=>({kind:'unknown',reason});
    if(starts.includes(state.date))return unknown('bookmark');
    if(c.conflict||c.review.status==='disputed')return {kind:'disputed'};
    if(c.review.status==='aligned')return {kind:'aligned',root:c.review.root};
    if(y<=867||y>=1178)return unknown('edge');
    const target=c.indirect||c.bridge?.root;
    if(!target||state.rows[target]?.status!=='alive')return unknown('path');
    if(!c.history?.strong)return unknown('overlap');
    const hit=c.history.best,label=hit.label[1],rule=periods.get(label);
    const pair=pairs.get(label),early=earlyPair(target,label);
    if((!rule&&!pair&&!early)||!hit.polity)return unknown('scope');
    if((rule&&(rule.title!==target||rule.polity!==hit.polity))||
       (pair&&pair[0]!==target)||(pair?.[1]??null)!==state.rows[target].name)return unknown('identity');
    const path=directPath(state,c,target);
    if(!path)return unknown('path');
    const rows=[y-1,y,y+1].map(year=>{
      const match=year===y?c.history:historicalMatch(db.context,c.k,year);
      const accepted=matches(match,hit);
      const other=match?.hits.slice(1).reduce((sum,h)=>sum+h.share,0)??0;
      return {year,hit:match?.best,other,accepted};
    });
    if(rows.some(r=>!r.accepted))return {...unknown('annual'),rows};
    for(const key of path.slice(0,-1)){
      if(!stableTitle(key,false))return {...unknown('change'),rows,failed:key};
    }
    const crown=stableTitle(target,true);
    if(!crown)return {...unknown('crown'),rows,failed:target};
    const stop=interruption(from,to,crown);
    if(stop)return {...unknown('crown'),rows,failed:target,stop};
    const last=path.at(-1),shared=last!==target;
    if(shared){
      const other=stableTitle(last,true);
      if(!other)return {...unknown('union'),rows,failed:last};
      const stop=interruption(from,to,crown,other);
      if(stop)return {...unknown('union'),rows,failed:last,stop};
    }
    // Sparse samples never add a vote. Where traced neighbours exist,
    // do not extend into an area divided by title or by holder.
    const sample=c.review.sample;
    if(sample&&(sample.leader!==target||3*sample.votes<2*sample.total||3*sample.supporting<2*sample.holders))
      return {...unknown('split'),rows};
    const sparse=rule&&sparseReference(sample);
    if(rule){
      const block=periodBlock(db,rule,crown);
      if(block)return {kind:'unknown',rows,...block};
    }
    const boundary=checkBoundaries(db,state,c,target,path,early||sparse);
    let recovery;
    if(early){
      recovery=transitionEstimate(db,c,boundary,path,from,to);
      if(!recovery)return {...unknown('transition'),rows,boundary};
    }else if(boundary){
      const {before,after,confirmed}=boundary;
      const changed=confirmed&&path.slice(0,-1).find(k=>
        !stable(db.titles[k],before.date,after.date,state.rows[k].liege,null,false));
      if(!confirmed||changed){
        if(!rule?.prior)recovery=reviewGap(db,state,c,boundary,path,from,to)||
          transitionEstimate(db,c,boundary,path,from,to);
        if(!recovery)return changed?{...unknown('rerouted'),rows,boundary,failed:changed}:
          {...unknown('boundary'),rows,boundary};
      }
    }
    let period;
    if(rule){
      const local=boundary||(rule.prior&&checkBoundaries(db,state,c,target,path,true));
      const anchor=local?periodAnchor(db,c,rule,local,from,to,path):undefined;
      if(local&&!anchor)return {...unknown(rule.prior?'periodPrior':'periodAnchor'),rows,boundary};
      period={anchor,prior:!!rule.prior,houses:rule.houses?[...new Set(crown.map(s=>db.people[s.id].house))]:[]};
    }
    return {kind:'continued',root:target,path,rows,shared,crown,boundary,recovery,period};
  };
}
