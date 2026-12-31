import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MercatorProjector} from '../src/projector.js';
import {interiorSample,registration} from '../src/registration.js';
import {regionalLink} from '../src/regional.js';
import {holderWindow,titleTerms} from '../src/rulers.js';
import {snapshot,starts} from '../src/realms.js';
import {places} from '../src/chronicle.js';
import {countyAt} from '../src/event-comparison.js';

const square=(a,b)=>[[a,a],[b,a],[b,b],[a,b],[a,a]];
const shape=(...coordinates)=>({type:'Polygon',coordinates});
const inside=(xy,g)=>MercatorProjector.pointInShape(...xy,g);

test('a point in a hole gets a nearby interior sample without moving the gazetteer point',()=>{
  const xy=Object.freeze([0,0]);
  const g=shape(square(-.08,.08),square(-.01,.01));
  const r=interiorSample(xy,g);
  assert.ok(r.distance>1.11&&r.distance<1.12);
  assert.ok(!inside(xy,g)&&inside(r.sample,g));
  assert.ok(r.sampleDistance>r.distance&&r.sampleDistance<2);
  assert.equal(interiorSample(xy,g,1).sample,null);
  assert.equal(interiorSample(xy,shape(square(-.01,.01))).sample,null);
  assert.equal(interiorSample(xy,shape(square(.02,.02001))).sample,null);
  assert.equal(interiorSample(xy,shape(square(.3,.4))).sample,null);
});

test('a pointed shoreline can provide a safely inset reference beyond the first half kilometre',()=>{
  const g=shape([[.02,0],[.08,-.012],[.08,.012],[.02,0]]);
  const r=interiorSample([0,0],g);
  assert.ok(inside(r.sample,g));
  assert.ok(r.sampleDistance-r.distance>.5);
  assert.equal(interiorSample([0,0],g,2.9).sample,null);
});
test('uncertain samples in overlapping counties are withheld and coasts never establish basic coverage',()=>{
  const g=shape(square(.01,.03)),p={xy:[0,0],county:'c_a'};
  const a={id:'c_a',geometry:g,coast:shape(square(-.05,.05))};
  const db={features:[a,{id:'c_b',geometry:g}],titles:{c_a:{},c_b:{}}};
  const r=registration(db,p);
  assert.equal(r.status,'gap');
  assert.equal(r.reason,'fringe');
  assert.equal(r.sample,null);
  assert.equal(registration(db,p,{features:[]}).reason,'water');
  assert.equal(registration(db,{...p,county:'c_absent'}).status,'missing');
});

test('county terms honour birth, death, same-day overrides, vacancies and the atlas edges',()=>{
  const h=(date,id)=>[date,'holder',id];
  const db={titles:{c_a:{events:[h(8500101,'a'),h(9000302,'b'),h(9000302,'c'),h(9000310,'0'),
    h(9010101,'unknown'),h(9020101,'b'),h(9030101,'d')]}},people:{
    a:{birth:8300101,death:9000229},b:{birth:9020401,death:9031201},
    c:{birth:8790101,death:9100904},d:{birth:9020101}}};
  const w=d=>holderWindow(db,'c_a',d);
  assert.equal(w(8670101).from,8670101);
  assert.equal(w(9000228).current.id,'a');
  const gap=w(9000229);
  assert.deepEqual([gap.from,gap.to,gap.before.id,gap.after.id],[9000229,9000301,'a','c']);
  assert.equal(titleTerms(db,'c_a')[1].status,'superseded');
  assert.equal(w(9000302).current.id,'c');
  assert.equal(w(9020301).from,9000310);
  assert.equal(w(9020301).to,9020331);
  assert.equal(w(9020401).current.id,'b');
  assert.equal(w(9030101).to,11781231);
  assert.equal(w(11781231).after,undefined);
  assert.throws(()=>w(11790101),RangeError);
});

test('regional comparison requires independent local agreement for gaps and never changes the realm',()=>{
  const state={date:9450101,rows:{d_normandy:{status:'alive'}}};
  const row={liege:'d_normandy',parent:'d_normandy',status:'dead'};
  const c={r:row,history:{strong:true,best:{label:['','Duchy of Normandy']}},
    review:{status:'limited'},indirect:'k_france'};
  const original=structuredClone(c);
  assert.deepEqual(regionalLink(state,c),{key:'d_normandy',kind:'supported'});
  assert.deepEqual(c,original);
  for(const date of starts)assert.equal(regionalLink({...state,date},c).kind,'unknown');
  for(const change of [{history:null},{history:{...c.history,strong:false}},
    {history:{strong:true,best:{label:['','Kingdom of France']}}},
    {conflict:true},{indirect:null},{review:{status:'disputed'}},
    ...[{parent:'d_other'},{liege:''},{status:'empty'},{status:'unborn'}].map(v=>({r:{...row,...v}}))]){
    assert.equal(regionalLink(state,{...c,...change}).kind,'unknown');
  }
  const live={...c,r:{...row,status:'alive'}};
  assert.equal(regionalLink(state,live).kind,'recorded');
  assert.equal(regionalLink(state,{...live,issue:'cycle'}).kind,'unknown');
  assert.equal(regionalLink({...state,rows:{}},live).kind,'unknown');
});

const cache='.local-ck3/atlas.json.gz',local={skip:!existsSync(cache)};
test('local sites retain the original coordinates and every offered sample selects exactly the linked county',local,()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache))),base=JSON.parse(readFileSync('data/base.geojson'));
  const checks={},original=structuredClone(places);
  for(const [id,p] of Object.entries(places)){
    const r=registration(db,p,base);
    if(r.status==='inside')continue;
    checks[id]=r.reason;
    assert.ok(r.sampleDistance<=15&&r.distance<=r.sampleDistance,id);
    assert.equal(countyAt(db,{...p,xy:r.sample}).status,'inside',id);
  }
  assert.deepEqual(places,original);
  if(db.meta.version==='1.21.2')assert.deepEqual(checks,{valencia:'fringe',rouen:'gap',
    beirut:'water',mahdia:'water',istanbul:'water',lisbon:'water',stamford:'adjacent',noyon:'adjacent',
    verdun:'adjacent',venice:'water'});
});

test('local reconstruction distinguishes the Rouen gap from the living holder of Normandy',local,()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  if(db.meta.version!=='1.21.2')return;
  const day=9450101,state=snapshot(db,day),c=state.counties.find(c=>c.k==='c_rouen');
  const w=holderWindow(db,c.k,day);
  assert.deepEqual([w.before.to,w.from,w.to,w.after.from],[8841231,8850101,9881231,9890101]);
  assert.equal(w.current,undefined);
  assert.equal(holderWindow(db,'d_normandy',day).current.id,state.rows.d_normandy.holder);
  assert.deepEqual(regionalLink(state,c),{key:'d_normandy',kind:'supported'});
  assert.equal(c.root,undefined);
  for(const date of starts){
    const s=snapshot(db,date);
    assert.ok(!s.counties.some(c=>regionalLink(s,c).kind==='supported'));
  }
});
