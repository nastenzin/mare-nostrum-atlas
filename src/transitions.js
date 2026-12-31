import {historicalMatch,nextDay,previousDay,rank,stateAt,yearOf} from './realms.js';
import {holderWindow,titleTerms} from './rulers.js';
import {endpoint} from './crown-paths.js';
import {recordedSegments,relatedTerms} from './lineage.js';

// These are directional comparisons, not global equivalences. In particular
// the Arabian title alone cannot identify an Abbasid territory or holder.
const corridors=[
  {old:'e_arabia',prior:'Abbasid Caliphate',house:'house_abbasid',
    next:'e_byzantium',later:'Byzantine Empire',side:'after'},
  {old:'k_magyar',prior:'Principality of Hungary',house:'708',
    next:'k_hungary',later:'Kingdom of Hungary',side:'before'}
];
export const earlyPair=(target,label)=>corridors.some(x=>
  x.side==='before'&&x.old===target&&x.prior===label);

// Read all change days, including a short subordination or a return to
// a different title name between January samples.
function reigns(db,key,from,to,house){
  const title=db.titles[key];
  const active=day=>{
    const row=stateAt(title,day);
    return !row.liege&&!row.name;
  };
  if(!active(from))return;
  for(const [day,field] of title.events){
    if(day>to)break;
    if(day>from&&(field==='liege'||field==='name')&&!active(day))return;
  }
  const terms=titleTerms(db,key).filter(s=>s.status==='active'&&s.to>=from&&s.from<=to);
  let cursor=from;
  for(const term of terms){
    if(term.from>cursor||house&&db.people[term.id].house!==house)return;
    cursor=nextDay(term.to);
  }
  if(cursor>to)return terms;
}

function reading(db,key,year){
  const m=historicalMatch(db.context,key,year);
  if(m?.strong&&m.best.polity)return m.best;
}
const same=(a,b)=>a?.polity===b.polity&&a.label[1]===b.label[1];

// The map is annual. Its first matching year is never a dated title event.
// The previous strong reading can be an intervening polity. Keep it visible.
export function transition(db,key,boundary){
  const {before,after}=boundary;
  const pair=corridors.find(p=>p.old===before?.root&&p.next===after?.root);
  if(!pair||before.date>=after.date)return;
  const segments=recordedSegments(db,key,{before,after,target:after.root});
  if(segments?.length!==2)return;
  const day=segments[1].from,year=yearOf(day);
  const first=yearOf(before.date),last=yearOf(after.date);
  const prior=reading(db,key,first),later=reading(db,key,last);
  if(prior?.label[1]!==pair.prior||later?.label[1]!==pair.later||prior.polity===later.polity)return;
  let turn,preceding;
  for(let y=first;y<=last;y++){
    const hit=reading(db,key,y);
    if(same(hit,later))turn??=y;
    else if(hit&&!turn)preceding={year:y,hit};
    if(pair.side==='after'&&turn&&!same(hit,later))return;
    if(pair.side==='before'&&y<year&&!same(hit,prior))return;
  }
  const info={kind:'transition',side:pair.side,segments,day,turn,preceding,prior,later};
  if(pair.side==='after'){
    // Require both crowns to have dated reigns across the time difference.
    // The gap before agreement is never attributed to either side here.
    const from=Math.max(day,turn*10000+101);
    if(!reigns(db,pair.old,before.date,previousDay(from),pair.house)||
       !reigns(db,pair.next,Math.min(day,turn*10000+101),after.date))return;
    return {...info,from,to:after.date};
  }
  const duke=segments[0].path[1];
  if(turn!==year||rank(duke)!==2||segments.some(s=>s.path.length!==3||s.path[1]!==duke))return;
  const old=stateAt(db.titles[pair.old],day);
  if(old.holder!==''||old.holderDate!==day)return;
  const end=previousDay(day);
  const crowns=reigns(db,pair.old,before.date,end,pair.house);
  if(!crowns)return;
  const dukes=titleTerms(db,duke).filter(s=>s.status==='active');
  const terms=relatedTerms(db.people,dukes,crowns,before.date,end);
  if(!terms?.some(t=>t.duke!==t.king||t.transfers.length))return;
  const next=titleTerms(db,pair.next).find(t=>t.status==='active'&&t.to>=day);
  if(!next||next.from>after.date)return;
  return {...info,from:before.date,to:end,terms,next:Math.max(day,next.from)};
}

export function transitionEstimate(db,c,boundary,path,from,to){
  const {before,after,target,peers}=boundary;
  if(peers.length||path.at(-1)!==target||c.r.status!=='dead')return;
  const proof=transition(db,c.k,boundary);
  if(!proof)return;
  const early=proof.side==='before';
  const anchor=early?before:after;
  if(target!==anchor.root||!same(c.history.best,early?proof.prior:proof.later))return;
  if(early){
    if(from<proof.from||to>=proof.turn*10000+101)return;
  }else if(from<proof.from||to>proof.to)return;
  return proof;
}

// A selected county can still show the two readings when the user jumps
// into an unresolved year. No overlay result is read by the estimator.
export function transitionContext(db,c,day){
  if(c.r.status!=='dead')return;
  const gap=holderWindow(db,c.k,day);
  if(!gap.before||!gap.after)return;
  return transition(db,c.k,{before:endpoint(db,c.k,gap.before.to),after:endpoint(db,c.k,gap.after.from)});
}
