import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {validDate,previousDay,nextDay,snapshot} from '../src/realms.js';
import {countyAt,annualEvidence,eventTimeline,comparisonDates,comparisonYears,
  mapChanges,includeCursor} from '../src/event-comparison.js';
import {places,records} from '../src/chronicle.js';
import {historyAt,inCK} from '../src/atlas-index.js';

const event=id=>records.find(e=>e.id===id);
const load=path=>JSON.parse(gunzipSync(readFileSync(path)));
const cache='.local-ck3/atlas.json.gz',local={skip:!existsSync(cache)};
const holder=(date,id)=>[date,'holder',id];
const person=(death=11790101)=>({birth:8000101,death});
const title=(...events)=>({events});
const db={
  titles:{
    c_a:title(holder(8670101,'a'),[8670101,'liege','d_a']),
    d_a:title(holder(8670101,'b'),holder(9450312,'c'),holder(9450312,'d')),
    k_b:title(holder(9450501,'a'),holder(9450601,'0')),
    c_b:title(holder(8670101,'f'),holder(9450601,'a')),
    c_c:title(holder(8670101,'missing'))
  },
  people:{a:person(),b:person(),c:person(),d:person(9450608),f:person()},
  features:[{id:'c_a'},{id:'c_b'},{id:'c_c'}]
};

test('comparison dates respect the four-year leap rule, ranges and atlas edges',()=>{
  for(const [a,b] of [[9000228,9000229],[9000229,9000301],[9010228,9010301],
    [10660930,10661001],[10661231,10670101],[11781231,11790101]]){
    assert.equal(previousDay(b),a);assert.equal(nextDay(a),b);
  }
  assert.deepEqual(comparisonDates(event('hastings')),{from:10661013,to:10661014});
  assert.deepEqual(comparisonDates(event('marrakesh-founded')),{from:10691231,to:10721231});
  assert.deepEqual(comparisonYears(event('basil')),[867,868]);
  assert.deepEqual(comparisonYears(event('arles')),[1177,1178]);
  for(const e of records.filter(e=>inCK(e.year))){
    const {from,to}=comparisonDates(e);
    assert.ok(validDate(from)&&validDate(to)&&from<to,e.id);
  }
});

test('remote title changes, final daily assignment and death affect the event county',()=>{
  const timeline=eventTimeline(db,{year:945},'c_a');
  const at=d=>timeline.find(r=>r.date===d);
  assert.deepEqual(timeline.filter(r=>r.changes.length).map(r=>r.date),[9450312,9450501,9450601,9450608]);
  assert.equal(at(9450312).ruler,'d');
  assert.deepEqual(at(9450312).changes,['ruler']);
  assert.equal(at(9450501).root,'k_b');
  assert.equal(at(9450601).root,'d_a');
  assert.deepEqual(at(9450608).changes,['trace']);
  assert.equal(at(9450608).root,null);
  assert.equal(at(9450608).holder,'a');
  assert.deepEqual(eventTimeline(db,{year:945},'missing'),[]);
  const extra=includeCursor(timeline,snapshot(db,9450512),'c_a');
  assert.equal(extra.find(r=>r.cursor).root,'k_b');
  assert.equal(extra.length,timeline.length+1);
  assert.equal(includeCursor(extra,snapshot(db,9450512),'c_a'),extra);
});

test('two-date overlay keeps vacancies out of transfers and counts each county once',()=>{
  const change=mapChanges(db,{year:945,md:312});
  assert.deepEqual(change.changes.get('c_a'),{type:'ruler',a:'b',b:'d'});
  assert.deepEqual(change.counts,{realm:0,ruler:1,holder:0,unchanged:1,unknown:1});
  const after=mapChanges(db,{year:945,md:608});
  assert.equal(after.counts.unknown,2);
  assert.equal(after.changes.has('c_a'),false);
});

test('annual readings preserve multiple political outlines and empty years',()=>{
  const shape={type:'Polygon',coordinates:[[[0,0],[3,0],[3,3],[0,3],[0,0]]]};
  const row=(id,start,end)=>({id,geometry:shape,properties:{polity_id:id,valid_from:start,valid_to:end}});
  const data=[row('a',1050,1066),row('b',1066,1066),{...row('c',1050,1080),aggregate:true}];
  const years=annualEvidence(event('hastings'),historyAt(data,[1,1]));
  assert.deepEqual(years.map(r=>r.ids),[['a'],['a','b'],[]]);
  assert.equal(countyAt({features:data,titles:{a:{}}},{xy:[1,1],county:'a'}).status,'multiple');
});

test('registered geometry is independent of the linked county and coastal estimates',local,()=>{
  const db=load(cache);
  assert.deepEqual(countyAt(db,places.stamford),{linked:'c_east_riding',hits:['c_north_riding'],status:'adjacent'});
  assert.deepEqual(countyAt(db,places.noyon),{linked:'c_clermont',hits:['c_valois'],status:'adjacent'});
  assert.equal(countyAt(db,places.istanbul).status,'gap');
  assert.equal(countyAt(db,places.malazgirt).status,'inside');
});

test('local date comparisons agree with full map snapshots and preserve three starts',local,()=>{
  const db=load(cache);
  for(const id of ['basil','hastings','manzikert','arles']){
    const e=event(id),key=places[e.place].county;
    for(const row of eventTimeline(db,e,key)){
      const state=snapshot(db,row.date),c=state.counties.find(c=>c.k===key);
      assert.equal(row.root,c.root??null);
      assert.equal(row.holder,c.r.status==='alive'?c.r.holder:null);
      assert.equal(row.ruler,c.root?state.rows[c.root].holder:null);
    }
  }
  const england=mapChanges(db,event('hastings'));
  assert.deepEqual(england.changes.get('c_sussex'),{type:'ruler',a:'122',b:'140'});
  assert.equal(england.changes.get('c_rouen').type,'realm');
  const anatolia=mapChanges(db,event('manzikert'));
  assert.deepEqual(anatolia.changes.get('c_apahunik'),{type:'realm',a:'e_byzantium',b:'e_persia'});
  assert.equal(Object.values(anatolia.counts).reduce((a,b)=>a+b),db.features.length);
});
