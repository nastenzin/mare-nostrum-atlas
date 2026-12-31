// Offline event audit. The rows include local title IDs, so write only to
// the ignored working directory, never to data/ or the public guide.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {records,places} from '../src/chronicle.js';
import {eventDate,historyAt,inCK} from '../src/atlas-index.js';
import {annualEvidence,countyAt,eventTimeline,mapChanges} from '../src/event-comparison.js';
import {iso,yearOf,snapshot} from '../src/realms.js';
import assert from 'node:assert/strict';

const file=path=>new URL('../'+path,import.meta.url);
const read=path=>JSON.parse(path.endsWith('.gz')?gunzipSync(readFileSync(file(path))):readFileSync(file(path)));
const db=read('.local-ck3/atlas.json.gz');
const {features}=read('data/history.geojson.gz'),labels=read('data/polities.json');
for(const f of features)f.aggregate=labels[f.properties.polity_id].startsWith('(');
const root=file('.local-ck3/reports/');
mkdirSync(root,{recursive:true});
const dates=[],annual=[],events=[],locations=new Map(),regions=[];
const verify=process.argv.includes('--verify');
const distinct=rows=>new Set(rows.map(r=>r.ids.join('|'))).size;
for(const e of records.filter(r=>inCK(r.year))){
  const place=places[e.place],county=place.county;
  if(!locations.has(e.place)){
    locations.set(e.place,{point:countyAt(db,place),history:historyAt(features,place.xy)});
  }
  const {point,history}=locations.get(e.place);
  const years=annualEvidence(e,history),day=eventDate(e);
  const timeline=eventTimeline(db,e,county);
  const {from,to,changes:area,counts}=mapChanges(db,e);
  if(verify){
    // Recheck every event row and every two-date overlay against full frames.
    for(const r of timeline){
      const frame=snapshot(db,r.date),c=frame.counties.find(c=>c.k===county);
      assert.deepEqual([r.holder,r.status,r.liege,r.root,r.ruler],
        [c.r.status==='alive'?c.r.holder:null,c.r.status,c.r.liege,c.root??null,
          c.root?frame.rows[c.root].holder:null],e.id+' '+iso(r.date));
    }
    const a=snapshot(db,from),b=snapshot(db,to);
    const checks={realm:0,ruler:0,holder:0,unchanged:0,unknown:0};
    for(const [i,before] of a.counties.entries()){
      const after=b.counties[i];
      const change=!before.root||!after.root?'unknown':
        before.root!==after.root?'realm':a.rows[before.root].holder!==b.rows[after.root].holder?'ruler':
          before.r.holder!==after.r.holder?'holder':'unchanged';
      checks[change]++;
      assert.equal(area.get(before.k)?.type,['unchanged','unknown'].includes(change)?undefined:change,e.id+' '+before.k);
    }
    assert.deepEqual(checks,counts);
  }
  const inside=y=>y>=e.year&&y<=(e.until??e.year);
  const eventYears=years.filter(r=>inside(r.year));
  const changes=timeline.filter(r=>inside(yearOf(r.date))&&r.changes.length);
  const common={event:e.id,zh:e.title[0],place:e.place,county};
  for(const [id,{type,a,b}] of area)regions.push({event:e.id,from:iso(from),to:iso(to),county:id,type,before:a,after:b});
  const exact=timeline.find(r=>r.date===day);
  events.push({...common,first:e.year,last:e.until??e.year,date:day?iso(day):'',
    point:point.status,atPoint:point.hits.join('|'),annualGap:eventYears.some(r=>!r.ids.length),
    annualOverlap:eventYears.some(r=>r.ids.length>1),
    annualChange:distinct(years.filter(r=>r.ids.length))>1,
    changeDates:changes.map(r=>iso(r.date)).join('|'),onDate:exact?.changes.join('|')||'',
    exactRealm:exact?.root||'',exactHolder:exact?.holder||'',mapFrom:iso(from),mapTo:iso(to),...counts});
  for(const row of years)annual.push({...common,year:row.year,inRange:inside(row.year),
    names:row.ids.map(id=>labels[id]).join('|'),polities:row.ids.join('|'),shapes:row.shapes.join('|')});
  for(const r of timeline)dates.push({...common,day:iso(r.date),inRange:inside(yearOf(r.date)),eventDay:day===r.date,
    changes:r.changes.join('|'),state:r.status,record:r.record,holder:r.holder,holderSince:r.holderDate?iso(r.holderDate):'',
    liege:r.liege===null?'':r.liege||'0',liegeSince:r.liegeDate?iso(r.liegeDate):'',
    root:r.root,ruler:r.ruler,path:r.path.join('|')});
}
function csv(name,rows){
  const keys=Object.keys(rows[0]);
  const escape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  writeFileSync(new URL(name+'.csv',root),'\uFEFF'+keys.join(',')+'\r\n'+
    rows.map(r=>keys.map(k=>escape(r[k])).join(',')).join('\r\n')+'\r\n');
}
csv('events',events);
csv('event-days',dates);
csv('event-years',annual);
csv('event-changes',regions);
const count=field=>events.filter(r=>r[field]).length;
const summary={version:db.meta.version,events:events.length,locations:locations.size,
  days:dates.length,years:annual.length,points:{},compared:events.length*db.features.length,verified:verify,
  annualGap:count('annualGap'),annualOverlap:count('annualOverlap'),annualChange:count('annualChange'),
  yearWithTitleChange:count('changeDates'),dated:count('date'),datedHolder:count('exactHolder'),
  datedRealm:count('exactRealm'),sameDay:count('onDate'),
  sameDayEvents:events.filter(e=>e.onDate).map(e=>e.event)};
for(const [key,{point}] of locations)(summary.points[point.status]??=[]).push(key);
writeFileSync(new URL('event-summary.json',root),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
