import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {records} from '../src/chronicle.js';
import {connections,byActor,byRealm,polityIndex,subjects} from '../src/connections.js';
import {rulerIndex,rulerNames,titleGroup,inYear} from '../src/rulers.js';
import {people,articles,polityArticles} from '../src/wiki-index.js';
import {dukePeople} from '../src/duke-links.js';
import {personEntry,polityEntry} from '../src/wiki.js';
import {yearOf,stateAt} from '../src/realms.js';

const file=path=>new URL('../'+path,import.meta.url);
const load=path=>JSON.parse(gunzipSync(readFileSync(file(path))));
test('each medieval event has reciprocal links to distinct subjects, never guessed from year alone',()=>{
  const medieval=records.filter(e=>e.year>=867&&e.year<=1178);
  assert.deepEqual([...connections.keys()],records.filter(e=>medieval.includes(e)||
    ['verdun-843','prum-855','constance-1183','venice-council'].includes(e.id)).map(e=>e.id));
  assert.equal(byActor.size,95);
  for(const e of records.filter(e=>connections.has(e.id))){
    const {actors,realms}=connections.get(e.id);
    assert.ok(actors.length+realms.length>0);
    assert.equal(new Set(actors).size,actors.length);
    assert.equal(new Set(realms).size,realms.length);
    for(const id of actors){
      assert.ok(articles[people[id][1]]);
      assert.ok(byActor.get(id).includes(e));
    }
    for(const key of realms)assert.ok(byRealm.get(key).includes(e));
  }
  assert.deepEqual(connections.get('hastings'),{actors:['140','122'],realms:['normandy','england']});
  assert.deepEqual(byActor.get('140').map(e=>e.id),['caen','pevensey-landing','hastings','coronation','london-charter']);
  assert.deepEqual(byActor.get('122').map(e=>e.id),['harold-crowned','stamford','hastings']);
  assert.deepEqual(connections.get('manzikert'),{actors:['3040','1734'],realms:['byzantium','seljuk']});
  assert.deepEqual(connections.get('el-cid').actors,['107590']);
});

test('traditional map links select actual in-year geometries, and label broader articles',()=>{
  const labels=JSON.parse(readFileSync(file('data/polities.json')));
  const {features}=load('data/history.geojson.gz');
  for(const f of features)f.name=labels[f.properties.polity_id];
  const lookup=polityIndex(features);
  assert.equal(lookup.byKey.size,41);
  assert.deepEqual(new Set(byRealm.keys()),new Set(Object.keys(subjects)));
  assert.deepEqual(new Set(byRealm.keys()),new Set(Object.keys(polityArticles)));
  for(const [key,events] of byRealm){
    for(const e of events){
      const shape=lookup.at(key,e.year);
      assert.ok(shape,key+' '+e.year);
      assert.equal(shape.name,subjects[key][0]);
      assert.equal(lookup.byId.get(shape.properties.polity_id),key);
    }
    assert.equal(polityEntry(key,[key,key]).targets[1].search,false);
  }
  assert.equal(lookup.at('normandy',867),undefined);
  assert.equal(polityEntry('italy',['意大利','Italy']).state,'related');
  assert.equal(polityEntry('england',['英格兰','England']).state,'exact');
});

const cache='.local-ck3/atlas.json.gz';
test('ducal records remain separate from the higher roster and the local identities match',{skip:!existsSync(file(cache))},()=>{
  const db=load(cache);
  const dukes=rulerIndex(db,'dukes'),rulers=rulerIndex(db);
  assert.deepEqual([dukes.crowns.size,dukes.byPerson.size,rulers.byPerson.size],[357,2565,594]);
  assert.equal([...dukes.crowns].some(key=>rulers.crowns.has(key)),false);
  const all=[...dukes.byPerson.values()].flat();
  assert.deepEqual([all.length,all.filter(s=>s.status==='active').length],[3427,3418]);
  const linked=[...dukes.byPerson.keys()].map(id=>personEntry(db,id)).filter(e=>e.q);
  assert.equal(linked.length,654);
  assert.equal(new Set(linked.map(e=>e.q)).size,linked.length);
  assert.equal(linked.filter(e=>e.titles[0]).length,500);
  for(const [id,[,q]] of Object.entries(dukePeople)){
    assert.equal(personEntry(db,id).q,q);
    assert.ok(dukes.byPerson.has(id));
  }
  for(const [id,events] of byActor){
    assert.ok(personEntry(db,id).q,id);
    for(const e of events)assert.ok(yearOf(db.people[id].birth)<=e.year&&yearOf(db.people[id].death)>=e.year);
  }
  for(const [, ...keys] of Object.values(subjects))for(const key of keys){
    assert.ok(rulerIndex(db,titleGroup(key)).crowns.has(key),key);
  }
  assert.ok(dukes.byPerson.get('140').some(s=>s.key==='d_normandy'&&inYear(s,1066)));
  assert.equal(stateAt(db.titles.d_normandy,10660915).holder,'140');
  assert.equal(stateAt(db.titles.k_england,10660915).holder,'122');
  assert.equal(personEntry(db,'107590').q,'Q43958');
  assert.equal(personEntry(db,'93117').q,null);
  assert.equal(personEntry(db,'163094').q,null);
  assert.equal(personEntry(db,'144031').q,'Q312973');
  assert.equal(rulerNames(db,'d_et_canterbury')[0],'坎特伯雷教座');
  assert.notEqual(rulerNames(db,'d_commune_verona')[0],rulerNames(db,'d_verona')[0]);
});
