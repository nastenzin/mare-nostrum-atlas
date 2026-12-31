import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {places,events,civic,placeNotes,records,references,coversYear} from '../src/chronicle.js';
import {historyAt,buildIndex,nearby,eventDate,civilQuery,regions,periods,catalogue,adjacent} from '../src/atlas-index.js';
import {MIN,MAX,active} from '../src/time.js';
import {topics} from '../src/topics.js';
import {seriesByYear} from '../src/openings.js';
import {connections} from '../src/connections.js';
import {validDate} from '../src/realms.js';
import {MercatorProjector} from '../src/projector.js';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const atlas=JSON.parse(gunzipSync(readFileSync('data/history.geojson.gz'))).features;
const titles=read('data/polities.json'),dict={...read('src/zh.json'),...read('src/aliases.json')};
for(const f of atlas){
  f.name=titles[f.properties.polity_id]; f.zh=dict[f.name];
  f.aggregate=f.name.startsWith('(');
}
const find=buildIndex(atlas);
test('All editorial entries have distinct keys, valid years, place references and bilingual citations',()=>{
  assert.equal(new Set(records.map(e=>e.id)).size,events.length+civic.length);
  assert.equal(records.length,events.length+civic.length);
  const region=read('data/boundaries/mediterranean_region.geojson');
  for(const [key,p] of Object.entries(places)){
    assert.ok(MercatorProjector.pointInShape(...p.xy,region.geometry),key);
    assert.match(p.county,/^c_/);
    assert.ok(records.some(e=>e.place===key));
  }
  const refs=new Set();
  for(const [key,[ref,zh,en]] of Object.entries(placeNotes)){
    assert.ok(places[key]&&references[ref]&&zh&&en);refs.add(ref);
  }
  for(const e of records){
    assert.ok(e.year>=MIN&&e.year<=MAX&&places[e.place]&&references[e.ref],e.id);
    if(e.until)assert.ok(e.year<e.until&&e.until<=MAX&&!e.md,e.id);
    assert.match(e.id,/^[a-z0-9-]+$/);
    assert.ok(e.title[0]&&e.title[1]&&e.text[0]&&e.text[1]);
    if(e.md)assert.equal(new Date(Date.UTC(2000,Math.floor(e.md/100)-1,e.md%100)).getUTCDate(),e.md%100);
    if(eventDate(e))assert.ok(validDate(eventDate(e)));
    refs.add(e.ref);
    if(e.note){
      assert.ok(references[e.note[0]]&&e.note[1]&&e.note[2]);
      refs.add(e.note[0]);
    }
  }
  for(const [id,[zh,en,url]] of Object.entries(references)){
    assert.ok(refs.has(id)&&zh&&en);assert.equal(new URL(url).protocol,'https:');
  }
  for(const y of [867,1066,1178,MAX])assert.ok(records.some(e=>e.year===y));
});
test('Each place belongs to one navigation region and all periods cover the time axis',()=>{
  const keys=Object.values(regions).flatMap(a=>a[2]);
  assert.deepEqual(keys.sort(),Object.keys(places).sort());
  assert.equal(periods[0][0],MIN);assert.equal(periods.at(-1)[1],MAX);
  for(let i=1;i<periods.length;i++)assert.equal(periods[i-1][1]+1,periods[i][0]);
  assert.deepEqual(catalogue(null,''),records);
  assert.ok(catalogue([867,1065],'asia').some(e=>e.id==='buyid-baghdad'));
  assert.ok(catalogue([1066,1178],'iberia').every(e=>e.year>=1066&&e.year<=1178&&regions.iberia[2].includes(e.place)));
  assert.equal(adjacent(867,true)[0],undefined);
  assert.equal(adjacent(1178,true)[1],undefined);
  assert.deepEqual(adjacent(945,true),[941,951]);
});
test('Chronology topics cover the catalogue and intersect with dates and regions',()=>{
  const ids=Object.values(topics).flatMap(t=>[...t.ids]);
  assert.deepEqual(new Set(ids),new Set(records.map(e=>e.id)));
  assert.deepEqual(catalogue(null,'','civic'),civic);
  assert.deepEqual(catalogue([1066,1066],'atlantic','war').map(e=>e.id),['fulford','stamford','pevensey-landing','hastings']);
  assert.deepEqual(catalogue([1066,1066],'atlantic','rule').map(e=>e.id),['harold-crowned','hastings','coronation']);
  assert.deepEqual(catalogue([886,886],'france','war').map(e=>e.id),['paris']);
  assert.equal(catalogue([1071,1071],'asia','land').length,0);
});
test('opening stories follow catalogue order, cross map limits and never repeat entries',()=>{
  const seen=new Set();
  assert.deepEqual(Object.keys(seriesByYear),['867','1066','1178']);
  for(const [year,section] of Object.entries(seriesByYear)){
    const rows=records.filter(e=>section.ids.includes(e.id));
    assert.deepEqual(rows.map(e=>e.id),section.ids);
    assert.ok(places[section.place]&&section.title.every(Boolean)&&section.text.every(Boolean));
    assert.ok(rows[0].year<Number(year)&&rows.at(-1).year>Number(year));
    for(const e of rows){
      assert.ok(connections.has(e.id)&&!seen.has(e.id),e.id);
      seen.add(e.id);
    }
  }
  assert.equal(seen.size,22);
  assert.equal(eventDate(records.find(e=>e.id==='constance-1183')),null);
});
test('Full event names and alternative battle names select the intended event',()=>{
  const lookup=buildIndex([]);
  for(const e of records){
    for(const name of [...e.title,...(e.aliases??[])]){
      const matches=lookup(name,1066).filter(hit=>hit.rank===4&&hit.type==='event');
      assert.deepEqual(matches.map(hit=>hit.e.id),[e.id],name);
    }
  }
  const top=find('曼齐刻尔特战役',1066).sort((a,b)=>b.rank-a.rank)[0];
  assert.equal(top.e.id,'manzikert');
  assert.equal(eventDate(top.e),10710826);
  assert.equal(places[top.e.place].county,'c_apahunik');
});
test('Source ranges keep their precision in search, lists, filtering and nearby results',()=>{
  for(const [y,key,q] of [[-506,'cleisthenes','507 BCE'],[808,'idrisid-fez','808'],[989,'kyiv-baptism','989'],[1071,'marrakesh-founded','1071']]){
    const row=records.find(e=>e.id===key);
    assert.ok(coversYear(row,y)&&!coversYear(row,row.until+1));
    assert.ok(find(q,1066).some(h=>h.e===row));
    assert.ok(catalogue([y,y]).includes(row));
    assert.ok(!nearby(y).includes(row));
    assert.equal(eventDate(row),null);
  }
});
test('Medieval and ancient place names lead to the chosen modern point',()=>{
  for(const [q,id] of [['Eboracum','york'],['Jórvík','york'],['Balarm','palermo'],['安条克','antioch'],
    ['Dyflin','dublin'],['Kiev','kyiv'],['Ishbiliya','seville'],['Madinat al-Salam','baghdad']]){
    assert.ok(find(q,945).some(h=>h.type==='place'&&h.id===id));
  }
  assert.equal(eventDate(records.find(e=>e.id==='antioch-969')),9691028);
});
test('All Natural Earth city coordinates match the public control table',()=>{
  const controls=new Set(readFileSync('scripts/ck3_control.csv','utf8').trim().split(/\r?\n/).slice(1)
    .map(row=>row.split(',').slice(1).map(Number).join(',')));
  for(const [k,p] of Object.entries(places)){
    if(p.coordSource){
      const url=new URL(p.coordSource);
      assert.equal(url.origin,'https://en.wikipedia.org');
      assert.match(url.pathname,/^\/wiki\/.+/);
    }else if(!['arles','battle'].includes(k))assert.ok(controls.has(p.xy.join(',')),k);
  }
});
test('Year-level intervals merge only equal sets and preserve coverage gaps, holes and overlaps',()=>{
  const f=(id,from,to,aggregate=false,hole=false)=>({properties:{polity_id:id,valid_from:from,valid_to:to},
    aggregate,geometry:{type:'Polygon',coordinates:[[[0,0],[6,0],[6,6],[0,6],[0,0]],
      ...(hole?[[[2,2],[2,4],[4,4],[4,2],[2,2]]]:[])]}});
  const features=[f('a',-2,0),f('a',1,2),f('b',2,4),f('a',4,4),f('outline',MIN,MAX,true),f('lake',MIN,MAX,false,true)];
  const {spans,rows}=historyAt(features,[3,3]);
  assert.equal(rows.length,4);
  assert.deepEqual(spans.map(r=>[r.from,r.to,r.ids.join(',')]),[
    [MIN,-3,''],[-2,1,'a'],[2,2,'a,b'],[3,3,'b'],[4,4,'a,b'],[5,MAX,'']
  ]);
});
test('Every city interval agrees with a direct point query for each year of the atlas',()=>{
  for(const p of Object.values(places)){
    for(const point of [p.xy,p.compare].filter(Boolean)){
      const {spans}=historyAt(atlas,point);
      const rows=atlas.filter(f=>!f.aggregate&&MercatorProjector.pointInShape(...point,f.geometry));
      let y=MIN;
      for(const r of spans){
        assert.equal(r.from,y);
        for(;y<=r.to;y++){
          const ids=[...new Set(active(rows,y).map(f=>f.properties.polity_id))].sort();
          assert.deepEqual(r.ids,ids);
        }
      }
      assert.equal(y,MAX+1);
    }
  }
  assert.equal(historyAt(atlas,places.istanbul.xy).rows.length,0);
  assert.ok(historyAt(atlas,places.istanbul.compare).rows.length>0);
});
test('Search supports names, accents, earlier polities, civil years and year zero',()=>{
  for(const [q,id] of [['君士坦丁堡','istanbul'],['İstanbul','istanbul'],['Londinium','london'],['卢泰西亚','paris'],['al qahira','cairo']]){
    assert.ok(find(q,867).some(h=>h.type==='place'&&h.id===id));
  }
  assert.ok(!find('Paris',395).some(h=>h.e?.id==='westminster-1900'));
  for(const [q,y] of [['公元前 27 年',-26],['1 BCE',0],['前3000',MIN],['1913',MAX],['AD 395',395],['1914',null],['0',null]])assert.equal(civilQuery(q),y);
  assert.ok(find('27 BC',1178).some(h=>h.e?.id==='augustus'));
  assert.equal(find('Roman Empire',395).find(h=>h.f?.name==='Roman Empire').year,394);
  assert.equal(find('罗马帝国',117).find(h=>h.f?.name==='Roman Empire').year,117);
  assert.equal(find('  ',117).length,0);
});
test('Adjacent entries exclude the active year, exact days respect bookmarks and scope',()=>{
  for(const y of [MIN,0,395,1066,1178,MAX]){
    const a=nearby(y);
    assert.equal(a.length,5);assert.ok(a.every(e=>e.year!==y));
    assert.deepEqual(a.map(e=>e.year),a.map(e=>e.year).sort((a,b)=>a-b));
  }
  assert.deepEqual(events.filter(e=>e.year===1066).map(eventDate),[10660106,10660920,10660925,10660928,10661014,10661225]);
  assert.equal(eventDate(events.find(e=>e.id==='arles')),null);
  assert.equal(eventDate(events.find(e=>e.id==='saladin')),null);
});
