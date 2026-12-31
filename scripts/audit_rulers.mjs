// Offline. Keep names, local IDs and per-date matches under the local cache.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {rulerIndex,tracedCounty,rulerNames} from '../src/rulers.js';
import {stateAt,snapshot,iso,validDate,yearOf} from '../src/realms.js';
import {life} from '../src/succession.js';
import {people,articles} from '../src/wiki-index.js';
import {rulerPeople} from '../src/ruler-links.js';
import {dukePeople} from '../src/duke-links.js';
import {personEntry} from '../src/wiki.js';

const dukes=process.argv.includes('--dukes');
const group=dukes?'dukes':'rulers';
const prefix=dukes?'duke':'ruler';
const file=process.argv.slice(2).find(arg=>arg!=='--dukes')||'.local-ck3/atlas.json.gz';
const db=JSON.parse(gunzipSync(readFileSync(file)));
const out=join(dirname(file),'reports');
mkdirSync(out,{recursive:true});
const {byPerson,crowns}=rulerIndex(db,group);
const peopleRows=[],periods=[],byTitle=new Map(),dates=new Map();
function csv(name,rows){
  const quote=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const header=Object.keys(rows[0]);
  const body=rows.map(row=>header.map(k=>quote(row[k])).join(','));
  writeFileSync(join(out,name),'\uFEFF'+[header.join(','),...body].join('\r\n')+'\r\n');
}
for(const [id,spans] of byPerson){
  const p=db.people[id],ref=personEntry(db,id);
  const [zh,en]=ref.titles||[];
  const person={id,local_zh:p.label[0],local_en:p.label[1],house:db.names[p.house]?.[1],
    birth:p.birth&&yearOf(p.birth),death:p.death&&yearOf(p.death),
    qid:ref.q,article_zh:zh,article_en:en,state:ref.state};
  const titles=new Set(spans.map(s=>s.key));
  peopleRows.push({...person,titles:[...titles].join(' '),assignments:spans.length});
  for(const key of titles){
    if(!byTitle.has(key))byTitle.set(key,[]);
    byTitle.get(key).push(person);
  }
  for(const s of spans){
    const row={title:s.key,title_zh:rulerNames(db,s.key)[0],record:iso(s.date),id,
      period:s.status,from:'',to:'',county_at_start:'',qid:ref.q};
    if(s.status==='active'){
      assert.ok(s.to>=s.from);
      for(const day of [s.from,s.to]){
        assert.ok(validDate(day));
        assert.equal(stateAt(db.titles[s.key],day).holder,id);
        assert.equal(life(p,day),'alive');
      }
      row.from=iso(s.from);
      row.to=iso(s.to);
      if(!dates.has(s.from))dates.set(s.from,[]);
      dates.get(s.from).push(row);
    }
    periods.push(row);
  }
}
for(const [day,rows] of dates){
  const state=snapshot(db,day);
  for(const row of rows){
    const county=tracedCounty(state,row.title);
    if(!county)continue;
    const c=state.counties.find(c=>c.k===county);
    assert.ok(c.root&&c.path.includes(row.title));
    assert.equal(state.rows[row.title].holder,row.id);
    row.county_at_start=county;
  }
}
const totals=rows=>({people:rows.length,linked:rows.filter(p=>p.qid).length,
  bilingual:rows.filter(p=>p.article_zh).length,pending:rows.filter(p=>!p.qid).length});
const perTitle=[...byTitle].map(([key,rows])=>({key,zh:rulerNames(db,key)[0],en:rulerNames(db,key)[1],...totals(rows)}));
const stale=Object.keys(dukes?dukePeople:rulerPeople).filter(id=>!byPerson.has(id)||!personEntry(db,id).q);
csv(prefix+'-people.csv',peopleRows);
csv(prefix+'-titles.csv',perTitle);
csv(prefix+'-periods.csv',periods);
console.log(JSON.stringify({version:db.meta.version,group,titles:crowns.size,...totals(peopleRows),
  assignments:periods.length,active:periods.filter(p=>p.from).length,
  mapDates:dates.size,withCounty:periods.filter(p=>p.county_at_start).length,
  totalArticles:Object.keys(articles).length,allBiographies:Object.keys(people).length,
  allBilingual:Object.values(people).filter(([,q])=>articles[q][0]).length,stale},null,2));
if(stale.length)process.exitCode=1;
