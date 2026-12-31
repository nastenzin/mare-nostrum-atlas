import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {snapshot,starts} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';
import {periods,sparseReference} from '../src/realm-periods.js';

const sweden='Kingdom of Sweden',seljuk='Great Seljuk Empire',norway='Old Kingdom of Norway';
const reference={leader:'k_sweden',votes:4,total:5,supporting:3,holders:3};
function fixture(label=sweden){
  const rule=periods.get(label);
  const person=(house='house',death=11300101)=>({birth:10600101,death,house});
  const people={count:person('h',10800101),next:person(),duke:person(),ruler:person(rule.houses?.[0]),other:person()};
  const titles={
    c_x:{events:[[10700101,'holder','count'],[10700101,'liege','d_home'],[11100101,'holder','next']]},
    d_home:{events:[[10700101,'holder','duke'],[10700101,'liege',rule.title]]},
    [rule.title]:{events:[[10700101,'holder','ruler']]}
  };
  const entries={a:{start:1070,end:1110,label:['test',label],polity:rule.polity}};
  return {people,titles,features:[{id:'c_x'}],context:{entries,matches:{c_x:[['a',.92]]},minShare:.8,maxOther:.1}};
}
function check(db,sample){
  const state=snapshot(db,10940101),c=state.counties[0];
  if(sample)c.review.sample=sample;
  return continuityCheck(db,state)(c);
}

test('the source polity, exact title and every ruling house must agree across intervening assignments',()=>{
  const db=fixture(seljuk);
  assert.equal(check(db).period.anchor.date,10791231);
  const wrong=structuredClone(db);
  wrong.context.entries.a.polity='other';
  assert.equal(check(wrong).reason,'identity');
  const rum=structuredClone(db);
  rum.titles.k_rum=rum.titles.e_persia;
  delete rum.titles.e_persia;
  rum.titles.d_home.events[1][2]='k_rum';
  assert.equal(check(rum).reason,'identity');
  const changed=structuredClone(db);
  changed.titles.e_persia.events.push([10940701,'holder','other'],[10940702,'holder','ruler']);
  assert.equal(check(changed).reason,'periodHouse');
  const sameDay=structuredClone(changed);
  sameDay.titles.e_persia.events.at(-1)[0]=10940701;
  assert.equal(check(sameDay).kind,'continued');
});

test('a competing crown for even one intervening day blocks estimates, but not a superseded entry',()=>{
  const db=fixture(norway);
  db.titles.k_denmark={events:[[10940501,'holder','ruler'],[10940502,'holder','0']]};
  const result=check(db);
  assert.equal(result.reason,'periodPeer');
  assert.equal(result.failed,'k_denmark');
  assert.deepEqual(result.stop,{from:10940501,to:10940501});
  const sameDay=structuredClone(db);
  sameDay.titles.k_denmark.events[1][0]=10940501;
  assert.equal(check(sameDay).kind,'continued');
});

test('small sample counts force both endpoints, even when all observed counties agree',()=>{
  assert.equal(sparseReference(null),true);
  assert.equal(sparseReference(reference),false);
  const db=fixture();
  db.titles.c_x.events.pop();
  assert.equal(check(db,reference).kind,'continued');
  assert.equal(check(db,{...reference,total:4}).reason,'boundary');
  assert.equal(check(db,{...reference,holders:2,supporting:2}).reason,'boundary');
  assert.equal(check(db,{...reference,leader:'k_else'}).reason,'split');
});

test('a regional anchor cannot cross an annual gap or a short reign by a joint holder',()=>{
  const db=fixture();
  db.context.entries.a.start=1081;
  const result=check(db);
  assert.equal(result.period.anchor.side,'after');
  assert.equal(result.period.anchor.date,11100101);
  const neither=structuredClone(db);
  neither.titles.k_other={events:[[11001001,'holder','ruler'],[11001002,'holder','0']]};
  assert.equal(check(neither).reason,'periodAnchor');
  const short=structuredClone(db);
  short.context.entries.a.end=1109;
  assert.equal(check(short).reason,'periodAnchor');
});

test('the Persian crown also needs a stable earlier county path, even with a sufficient regional sample',()=>{
  const dense={...reference,leader:'e_persia'};
  const db=fixture(seljuk);
  db.titles.c_x.events.pop();
  assert.equal(check(db,dense).period.prior,true);
  const noEarlier=structuredClone(db);
  noEarlier.people.count.death=10690101;
  assert.equal(check(noEarlier,dense).reason,'periodPrior');
  const reverted=structuredClone(db);
  reverted.titles.d_home.events.push([10870701,'liege','k_other'],[10870702,'liege','e_persia']);
  assert.equal(check(reverted,dense).reason,'periodPrior');
  const changed=fixture(seljuk);
  changed.titles.c_x.events.splice(-1,0,[11000101,'liege','e_persia']);
  assert.equal(check(changed).reason,'rerouted');
});

const cache='.local-ck3/atlas.json.gz';
test('local period samples preserve bookmarks and respect exclusions for mixed realms',{skip:!existsSync(cache)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  if(db.meta.version!=='1.21.2')return;
  for(const day of [...starts,8800101,9450101,9690101,10160101,10940101]){
    const s=snapshot(db,day),decide=continuityCheck(db,s);
    const row=k=>decide(s.counties.find(c=>c.k===k));
    if(starts.includes(day))assert.ok(s.counties.every(c=>!decide(c).period&&decide(c).root===c.root));
    if(day===8800101)assert.deepEqual(row('c_branicevo').period.houses,['8636']);
    if(day===9450101)assert.equal(row('c_gudbrandsdalir').period.anchor.date,8941231);
    if(day===9690101)assert.equal(row('c_gudbrandsdalir').reason,'periodPeer');
    if(day===10160101)assert.equal(row('c_vestfold').reason,'periodAnchor');
    if(day===10940101){
      assert.equal(row('c_irbid').reason,'periodPrior');
      assert.equal(row('c_takrit').reason,'periodPrior');
      assert.equal(row('c_njudung').period.anchor.date,10891231);
      assert.deepEqual(row('c_ahvaz').period.houses,['house_seljuk']);
      assert.equal(row('c_ahvaz').period.anchor.date,10791231);
    }
  }
});
