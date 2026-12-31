// Local-only outputs. Keep title IDs and derived geometry readings outside data/.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {places} from '../src/chronicle.js';
import {countyAt} from '../src/event-comparison.js';
import {registration} from '../src/registration.js';
import {snapshot,stateAt,starts,iso,previousDay,validDate} from '../src/realms.js';
import {holderWindow} from '../src/rulers.js';
import {life} from '../src/succession.js';
import {regionalLink} from '../src/regional.js';

const file=path=>new URL('../'+path,import.meta.url);
const db=JSON.parse(gunzipSync(readFileSync(file('.local-ck3/atlas.json.gz'))));
const base=JSON.parse(readFileSync(file('data/base.geojson')));
const root=file('.local-ck3/reports/');
mkdirSync(root,{recursive:true});
function csv(name,rows,keys=Object.keys(rows[0])){
  const escape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  writeFileSync(new URL(name+'.csv',root),'\uFEFF'+keys.join(',')+'\r\n'+
    rows.map(r=>keys.map(k=>escape(r[k])).join(',')).join('\r\n')+'\r\n');
}

const summary={version:db.meta.version,locations:{},referencePoints:0,counties:db.features.length,
  termChecks:0,annual:0,supported:0,byTitle:{},bookmarks:[]};
const locations=Object.entries(places).map(([id,p])=>{
  const a=registration(db,p,base),reason=a.reason||a.status;
  summary.locations[reason]=(summary.locations[reason]||0)+1;
  if(a.sample){
    assert.equal(countyAt(db,{...p,xy:a.sample}).status,'inside',id);
    assert.ok(a.sampleDistance>=a.distance&&a.sampleDistance<=15,id);
    summary.referencePoints++;
  }
  return {id,name:p.name[0],lon:p.xy[0],lat:p.xy[1],linked:a.linked,hits:a.hits.join('|'),reason,
    distanceKm:a.distance?.toFixed(3),sampleLon:a.sample?.[0].toFixed(6),sampleLat:a.sample?.[1].toFixed(6),
    sampleKm:a.sampleDistance?.toFixed(3)};
});
// Check the day before and the day of every possible change in holder
// validity, including births, deaths and explicit zero assignments.
for(const {id} of db.features){
  const title=db.titles[id],dates=new Set([...starts,11781231]);
  for(const [date,field,who] of title.events){
    if(field!=='holder')continue;
    const p=db.people[who];
    for(const d of [date,p?.birth,p?.death]){
      if(!validDate(d))continue;
      dates.add(d);
      if(d>8670101)dates.add(previousDay(d));
    }
  }
  for(const day of dates){
    const w=holderWindow(db,id,day),r=stateAt(title,day);
    const active=r.holder&&life(db.people[r.holder],day)==='alive';
    assert.equal(w.current?.id,active?r.holder:undefined,id+' '+iso(day));
    assert.ok(w.from<=day&&day<=w.to&&validDate(w.from)&&validDate(w.to));
    summary.termChecks++;
  }
}

const years=[],support=[],touched=new Set();
const dates=new Set([...Array.from({length:312},(_,i)=>(867+i)*10000+101),...starts]);
for(const day of [...dates].sort((a,b)=>a-b)){
  const s=snapshot(db,day),totals={date:iso(day),recorded:0,supported:0,unknown:0};
  for(const c of s.counties){
    const {kind,key}=regionalLink(s,c);
    totals[kind]++;
    if(kind==='unknown')continue;
    assert.equal(key,c.r.liege);
    assert.equal(s.rows[key].status,'alive');
    if(kind==='recorded'){assert.equal(c.r.status,'alive');continue;}
    assert.ok(!starts.includes(day)&&!c.root&&c.r.status==='dead'&&key===c.r.parent&&
      c.indirect&&!c.conflict&&c.review.status!=='disputed'&&c.history.strong);
    const hit=c.history.best,w=holderWindow(db,c.k,day);
    assert.ok(!w.current);
    support.push({date:iso(day),county:c.k,from:iso(w.from),to:iso(w.to),liege:key,
      liegeHolder:s.rows[key].holder,shape:hit.id,label:hit.label[0],share:hit.share});
    summary.byTitle[key]=(summary.byTitle[key]||0)+1;
    touched.add(c.k);
  }
  assert.equal(totals.recorded+totals.supported+totals.unknown,db.features.length);
  if(starts.includes(day)){
    assert.equal(totals.supported,0);
    summary.bookmarks.push(totals);
  }
  if(day%10000===101)years.push(totals);
}
summary.annual=years.length;
summary.supported=support.length;
summary.uniqueCounties=touched.size;
csv('locations',locations);
csv('regional-years',years);
csv('regional-support',support,['date','county','from','to','liege','liegeHolder','shape','label','share']);
writeFileSync(new URL('location-summary.json',root),JSON.stringify(summary,null,2)+'\n');
console.log(summary);
