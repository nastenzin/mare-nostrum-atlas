import {life,deathTransfers,candidate} from './succession.js';
import {reviewAll} from './allegiance.js';

// The browser and the coverage audit must use exactly the same date rules.
export const starts = [8670101,10660915,11781001];
export const yearOf = date => Math.floor(date/10000);
export const defaultDate = y => starts.find(d=>yearOf(d)===y) ?? y*10000+101;
export const iso = n => String(n).padStart(8,'0').replace(/(\d{4})(\d\d)(\d\d)/,'$1-$2-$3');
export function validDate(n) {
  if(!Number.isInteger(n)||n<8670101||n>11781231)return false;
  const y=yearOf(n),m=Math.floor(n/100)%100,d=n%100;
  return d>=1 && d<=[0,31,y%4===0?29:28,31,30,31,30,31,31,30,31,30,31][m];
}
export const rank = k => ({c:1,d:2,k:3,e:4,h:5})[k?.[0]]||0;

// Month ends follow the atlas calendar, including the 1179 sentinel
// used for an inclusive end date on the final day of 1178.
export function previousDay(day){
  if(day%100>1)return day-1;
  if(day%10000===101)return (yearOf(day)-1)*10000+1231;
  const month=day-101;
  for(let d=month+31;d>=month+28;d--)if(validDate(d))return d;
  throw new RangeError('Invalid title change date');
}
export function nextDay(day){
  if(validDate(day+1))return day+1;
  return day%10000===1231?(yearOf(day)+1)*10000+101:day-day%100+101;
}

export function stateAt(title,date){
  const row={parent:title.parent,holder:null,liege:null,name:null};
  for(const [when,field,v,source] of title.events){
    if(when>date)break;
    const prop=field==='de_jure_liege'?'parent':field;
    row[prop]=v==='0'?'':v;
    row[prop+'Date']=when;
    row[prop+'Source']=source;
  }
  return row;
}

// Shared crowns need one colour. Ties are a display convention only.
const priority=['e_hre','e_byzantium','k_france','k_east_francia','k_england','k_italy'];
const preferred=k=>priority.includes(k)?priority.length-priority.indexOf(k):0;
// Annual spatial correspondence is separate from CK3 title succession.
// The spatial index is sorted by decreasing intersection fraction.
export function historicalMatch(context,k,year){
  if(!context)return null;
  const hits=[];
  for(const [id,share] of context.matches[k]||[]){
    const rec=context.entries[id];
    if(rec.start<=year&&rec.end>=year)hits.push({id,share,...rec});
  }
  if(!hits.length)return null;
  const rest=hits.slice(1).reduce((n,h)=>n+h.share,0);
  return {best:hits[0],hits,strong:hits[0].share>=context.minShare&&rest<=context.maxOther};
}

// Both the full map and event comparisons use these exact holder and
// crown rules. No family or spatial guesses enter this stage.
export function titleState(db,date){
  if(!validDate(date))throw new RangeError('Invalid atlas date');
  const rows=Object.create(null),held=new Map(),refs=new Map();
  for(const [k,title] of Object.entries(db.titles)){
    const r=rows[k]=stateAt(title,date);
    r.status=!r.holder?'empty':life(db.people[r.holder],date);
    if(r.status==='alive'){
      if(!held.has(r.holder))held.set(r.holder,[]);
      held.get(r.holder).push(k);
      if(r.liege)refs.set(r.liege,(refs.get(r.liege)||0)+1);
    }
  }
  for(const keys of held.values())keys.sort((a,b)=>rank(b)-rank(a)||
    preferred(b)-preferred(a)||(refs.get(b)||0)-(refs.get(a)||0)||a.localeCompare(b,'en'));
  function chain(origin){
    const path=[];
    let k=origin;
    while(k){
      if(path.includes(k))return {path,issue:'cycle'};
      path.push(k);
      const r=rows[k];
      if(r?.status!=='alive')return {path,issue:'broken'};
      const crown=held.get(r.holder)[0];
      // A common holder can have an uncreated or vacant overlord on a lesser
      // title. Follow their highest active territorial title first.
      if(crown!==k && (rank(crown)>rank(k)||rank(k)>1||r.liege===rows[crown].liege)){
        k=crown;continue;
      }
      if(!r.liege||rows[r.liege]?.holder===r.holder)return {path,root:k};
      k=r.liege;
    }
    return {path,issue:'broken'};
  }
  return {rows,held,chain};
}

export function snapshot(db,date){
  const {rows,held,chain}=titleState(db,date);
  const transfers=deathTransfers(db.titles,db.people,date);
  // One interrupted intermediate title, two explicit upward edges. A
  // recorded dissolution cancels an older allegiance for this inference.
  function bridgeGap(trace){
    if(trace.issue!=='broken'||trace.path.length<2)return null;
    const gap=trace.path.at(-1),lower=trace.path.at(-2),r=rows[gap];
    if(!r?.liege||rows[lower]?.liege!==gap||rank(lower)>=rank(gap)||rank(gap)>=rank(r.liege))return null;
    if(r.status!=='dead'&&!(r.status==='empty'&&r.liegeDate>=r.holderDate))return null;
    const above=chain(r.liege);
    if(!above.root||above.path.some(k=>trace.path.includes(k)))return null;
    return {gap,root:above.root,path:[...trace.path,...above.path]};
  }
  const bookmark=starts.includes(date);
  const counts={total:0,record:0,alive:0,dead:0,unborn:0,empty:0,missing:0,undated:0,
    resolved:0,broken:0,cycle:0,B:0,C:0,indirect:0,unknown:0,familyRealm:0,liegeOnly:0,conflict:0,
    historical:0,weak:0,unmatched:0,Bmulti:0,aligned:0,disputed:0,limited:0,reviewUnknown:0,
    bridged:0,alignedFamily:0,spatialConflict:0};
  const counties=db.features.map(f=>{
    const k=f.id,r=rows[k];
    counts.total++;
    if(r.holder)counts.record++;
    counts[r.status]++;
    const possible=candidate(k,r,db.people,date,transfers);
    if(possible)counts[possible.grade]++;
    if(possible?.childCount)counts.Bmulti++;
    const direct=r.status==='alive';
    const trace=direct?chain(k):{path:[k]};
    const upstream=!direct&&r.liege?chain(r.liege):null;
    const indirect=upstream?.root||null;
    const bridge=bookmark||trace.root||indirect?null:bridgeGap(upstream?
      {...upstream,path:[k,...upstream.path]}:trace);
    // Optional hypothesis lens. Do not alter title rows, held titles or the
    // confirmed count. A conflicting parent chain rules out either guess.
    const other=possible&&held.get(possible.id);
    const familyRoots=[...new Set((other||[]).filter(key=>rank(key)===rank(other[0]))
      .map(key=>chain(key).root).filter(Boolean))];
    const familyRealm=familyRoots.length===1?familyRoots[0]:null;
    const conflict=familyRoots.length>1||Boolean(familyRealm&&indirect&&familyRealm!==indirect);
    const guess=conflict?null:familyRealm||indirect;
    if(conflict)counts.conflict++;
    else if(familyRealm)counts.familyRealm++;
    else if(indirect)counts.liegeOnly++;
    if(trace.root)counts.resolved++;
    else if(trace.issue)counts[trace.issue]++;
    if(indirect)counts.indirect++;
    if(!direct&&!possible)counts.unknown++;
    const legal=[];
    for(let parent=r.parent;parent&&rows[parent]&&!legal.includes(parent);parent=rows[parent].parent)
      legal.push(parent);
    const history=historicalMatch(db.context,k,yearOf(date));
    const eligible=!trace.root&&!conflict&&!bookmark;
    const supplement=eligible&&history?.strong?history.best:null;
    if(eligible)counts[supplement?'historical':history?'weak':'unmatched']++;
    return {k,r,possible,indirect,legal,guess,conflict,familyRealm,familyRoots,bridge,history,supplement,...trace};
  });
  reviewAll(counties,bookmark);
  for(const c of counties){
    const {status,sample}=c.review;
    if(status==='traced')continue;
    counts[status==='unknown'?'reviewUnknown':status]++;
    if(status==='aligned'&&c.bridge)counts.bridged++;
    if(status==='aligned'&&c.familyRealm&&c.possible.grade==='B')counts.alignedFamily++;
    if(status==='disputed'&&sample?.root&&
      [...c.familyRoots,c.indirect,c.bridge?.root].some(k=>k&&k!==sample.root))counts.spatialConflict++;
  }
  return {date,rows,held,counties,counts};
}

export function relatives(p,people,date){
  const spouses=new Set();
  for(const [d,id,on] of p.marriages||[]){
    if(d>date)break;
    if(on&&life(people[id],date)==='alive')spouses.add(id);
    else spouses.delete(id);
  }
  return {parents:[p.father,p.mother].filter(id=>id&&people[id]),
    spouses:[...spouses],children:(p.children||[]).filter(id=>people[id]?.birth<=date)};
}
