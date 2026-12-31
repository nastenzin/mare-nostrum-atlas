import {rank,validDate,yearOf,previousDay,nextDay} from './realms.js';

const caches={rulers:new WeakMap(),dukes:new WeakMap()};
export const titleGroup=key=>rank(key)===2?'dukes':[3,4].includes(rank(key))?'rulers':null;

// Give ecclesiastical keys readable labels and distinguish city communes
// from homonymous territorial titles without changing the local data.
const sees={
  alexandria:'亚历山大',aquileia:'阿奎莱亚',arles:'阿尔勒',canterbury:'坎特伯雷',cologne:'科隆',
  esztergom:'埃斯泰尔戈姆',gniezno:'格涅兹诺',hamburg:'汉堡',lund:'隆德',magdeburg:'马格德堡',
  mainz:'美因茨',milano:'米兰',nidaros:'尼达罗斯',ravenna:'拉韦纳',reims:'兰斯',roma:'罗马',
  salerno:'萨莱诺',salzburg:'萨尔茨堡',santiago:'圣地亚哥',sens:'桑斯',tarragona:'塔拉戈纳',
  toledo:'托莱多',trier:'特里尔',york:'约克'
};
const cardinalTitles={sabina:'萨比娜',santa_cecilia:'圣塞西莉亚',santa_maria:'圣玛利亚',
  santi_cosma_e_damiano:'圣科斯马与达米安'};
export function rulerNames(db,key){
  const names=db.names[key]||[key,key];
  if(typeof key!=='string'||!key.startsWith('d_'))return names;
  const short=key.slice(5);
  if(key.startsWith('d_et_')&&sees[short])
    return [sees[short]+'教座','See of '+names[1].replace(/^Et /,'')];
  if(key.startsWith('d_cd_')&&cardinalTitles[short])
    return [cardinalTitles[short]+'枢机衔','Cardinal · '+names[1].replace(/^Cd /,'')];
  if(['d_commune_ancona','d_commune_verona'].includes(key))
    return [names[0]+'公社','Commune of '+names[1]];
  return names;
}

// Preserve every recorded assignment, including superseded rows. Never
// extend a tenure across a vacancy, death or the atlas cut-off.
export function titleTerms(db,key){
  const title=db.titles[key],terms=[];
  const changes=title.events.filter(([,field])=>field==='holder');
  changes.forEach(([date,,id],i)=>{
    const p=db.people[id];
    if(!id||id==='0'||!p||date>11781231)return;
    const next=changes[i+1]?.[0]??Infinity;
    if(next<8670101)return;
    const from=Math.max(date,8670101,p.birth||0);
    const until=Math.min(next,p.death||Infinity,11790101);
    const status=next===date?'superseded':from>=until||!validDate(from)?'outside':
      !p.birth||!p.death?'undated':'active';
    const span={key,date,status};
    if(status==='active'){
      span.from=from;
      span.to=previousDay(until);
    }
    terms.push({id,...span});
  });
  return terms;
}

// Both limits are inclusive. At the edge of the atlas, an absence of
// earlier or later records does not establish the historical extent.
export function holderWindow(db,key,day){
  if(!validDate(day))throw new RangeError('Invalid atlas date');
  const terms=titleTerms(db,key).filter(s=>s.status==='active');
  const current=terms.find(s=>s.from<=day&&day<=s.to);
  const before=terms.findLast(s=>s.to<day),after=terms.find(s=>s.from>day);
  const from=current?.from??(before?nextDay(before.to):8670101);
  const to=current?.to??(after?previousDay(after.from):11781231);
  return {current,before,after,from,to};
}

export function rulerIndex(db,group='rulers'){
  const cache=caches[group];
  if(!cache)throw new RangeError('Unknown title level');
  if(cache.has(db))return cache.get(db);
  const byPerson=new Map(),crowns=new Set();
  for(const key of Object.keys(db.titles)){
    if(titleGroup(key)!==group)continue;
    for(const {id,...span} of titleTerms(db,key)){
      if(!byPerson.has(id))byPerson.set(id,[]);
      byPerson.get(id).push(span);
      crowns.add(key);
    }
  }
  for(const list of byPerson.values())list.sort((a,b)=>a.date-b.date);
  const index={byPerson,crowns};
  cache.set(db,index);
  return index;
}

export function inYear(span,year){
  return span.status==='active'&&yearOf(span.from)<=year&&year<=yearOf(span.to);
}

// The destination is an example county, never a claim about the capital.
// Shared crowns can pull in a large set of counties outside this title.
export function tracedCounty(state,key){
  const row=state.rows[key];
  if(row?.status!=='alive')return;
  let best,score=-1;
  for(const c of state.counties){
    if(!c.root||!c.path.includes(key))continue;
    const weight=(c.legal.includes(key)?2:0)+(c.r.holder===row.holder?1:0);
    if(weight>score){best=c.k;score=weight;}
    if(score===3)break;
  }
  return best;
}
