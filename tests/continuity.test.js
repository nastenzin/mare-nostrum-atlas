import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {snapshot,starts} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';
import {compareRoutes,jointTerms} from '../src/crown-paths.js';
import {kinship,relatedTerms} from '../src/lineage.js';

const title=(holder,liege)=>({events:[[8900101,'holder',holder],...(liege?[[8900101,'liege',liege]]:[])]});
const person=death=>({birth:8800101,death});
function fixture(shared=false){
  const upper=shared?'e_hre':'e_byzantium',name=shared?'Holy Roman Empire':'Byzantine Empire';
  const titles={c_x:title('a','d_y'),d_y:title('b',shared?'k_east_francia':upper),[upper]:title('p')};
  titles.c_x.events.push([10040101,'holder','q']);
  titles.d_y.events.push([10050101,'holder','q']);
  if(shared){
    titles.k_east_francia=title('p');
    titles.k_east_francia.events.push([9100101,'name','GERMANY']);
  }
  const entries={},matches={c_x:[]};
  for(const year of [999,1000,1001]){
    entries[year]={start:year,end:year,label:[name,name],polity:'polity-1'};
    matches.c_x.push([String(year),.9]);
  }
  return {titles,people:{a:person(9900101),b:person(9950101),p:person(10300101),q:person(10200101)},
    features:[{id:'c_x'}],context:{minShare:.8,maxOther:.1,matches,entries}};
}
function check(db,day=10000101,adjust=()=>{}){
  const state=snapshot(db,day),c=state.counties[0];
  adjust(c);
  return continuityCheck(db,state)(c);
}

test('only explicit stable links can support an additional top-level estimate',()=>{
  const db=fixture(),s=snapshot(db,10000101),c=s.counties[0],before=structuredClone(c);
  const r=continuityCheck(db,s)(c);
  assert.deepEqual(c,before);
  assert.deepEqual(r.path,['c_x','d_y','e_byzantium']);
  assert.equal(r.root,'e_byzantium');
  assert.equal(r.kind,'continued');
  assert.equal(c.review.status,'limited');
  assert.equal(c.root,undefined);
  assert.equal(c.r.status,'dead');
  assert.equal(c.bridge.gap,'d_y');
  assert.deepEqual([r.boundary.before.date,r.boundary.after.date],[9891231,10050101]);
  assert.deepEqual(r.rows.map(e=>e.year),[999,1000,1001]);
  db.titles.c_x.parent='d_y';
  db.titles.c_x.events.splice(1,1);
  assert.equal(check(db).reason,'path');
});

test('annual polygons may change ID but must retain the same mapped polity and pass all three overlap tests',()=>{
  const db=fixture();
  db.context.entries[999].polity='other';
  assert.equal(check(db).reason,'annual');
  db.context.entries[999].polity='polity-1';
  db.context.matches.c_x[2][1]=.79;
  assert.equal(check(db).reason,'annual');
  db.context.matches.c_x[2][1]=.8;
  db.context.entries.other={start:1001,end:1001,label:['Other','Other'],polity:'other'};
  db.context.matches.c_x.push(['other',.1]);
  assert.equal(check(db).kind,'continued');
  db.context.matches.c_x.at(-1)[1]=.101;
  assert.equal(check(db).reason,'annual');
  db.context.matches.c_x[1][1]=.2;
  assert.equal(check(db).reason,'overlap');
  db.context.matches.c_x[1][1]=.9;
  db.context.entries[1000].label=['x','Holy Roman Empire'];
  assert.equal(check(db).reason,'identity');
  db.context.entries[1000].label=['x','Unmapped'];
  assert.equal(check(db).reason,'scope');
});

test('one-day changes and explicit vacancies block continuity, but reversed same-day assignments expire',()=>{
  const db=fixture(),events=db.titles.d_y.events;
  events.splice(-1,0,[10000229,'liege','k_other'],[10000301,'liege','e_byzantium']);
  assert.equal(check(db).reason,'change');
  events.at(-2)[0]=10000229;
  assert.equal(check(db).kind,'continued');
  events.splice(-1,0,[10010102,'holder','0'],[10010103,'holder','b']);
  assert.equal(check(db).reason,'change');
  events.splice(-3,2);
  db.titles.e_byzantium.events.push([10000301,'holder','q']);
  db.people.p.death=10000229;
  const gap=check(db);
  assert.equal(gap.reason,'crown');
  assert.deepEqual(gap.stop,{from:10000229,to:10000229});
  db.people.p.death=10000301;
  assert.equal(check(db).crown.length,2);
});

test('the German and imperial titles may change hands together but not on different days',()=>{
  const db=fixture(true);
  assert.ok(check(db).shared);
  db.titles.k_east_francia.events.push([9990601,'holder','p'],[10000602,'holder','q']);
  db.titles.e_hre.events.push([10000601,'holder','q']);
  const r=check(db);
  assert.equal(r.reason,'union');
  assert.deepEqual(r.stop,{from:10000601,to:10000601});
  db.titles.k_east_francia.events.at(-1)[0]=10000601;
  assert.equal(check(db).kind,'continued');
  db.titles.k_east_francia.events.push([10010101,'name','EAST_FRANCIA']);
  assert.equal(check(db).reason,'union');
});

test('divided reference counties or owners veto, existing review and bookmarks take precedence',()=>{
  const db=fixture();
  const blocked=sample=>check(db,10000101,c=>{c.review.sample=sample;});
  const base={leader:'e_byzantium',votes:6,total:9,supporting:4,holders:6};
  assert.equal(blocked(base).kind,'continued');
  for(const update of [{votes:5},{supporting:3},{leader:'k_other'}]){
    assert.equal(blocked({...base,...update}).reason,'split');
  }
  assert.equal(check(db,10000101,c=>{c.review={status:'disputed'};}).kind,'disputed');
  assert.equal(check(db,10000101,c=>{c.review={status:'aligned',root:'k_previous'};}).root,'k_previous');
  for(const day of starts)assert.equal(check(db,day).reason,'bookmark');
  for(const day of [8670102,11781231])assert.equal(check(db,day).reason,'edge');
});

test('missing endpoints, undocumented detours and unexplained crown changes stay unresolved',()=>{
  const db=fixture();
  db.titles.c_x.events.pop();
  assert.equal(check(db).reason,'boundary');
  assert.equal(check(db).boundary.after,null);
  const changed=fixture();
  changed.titles.c_x.events.splice(-1,0,[9960101,'liege','d_other'],[9960102,'liege','d_y']);
  assert.equal(check(changed).reason,'rerouted');
  const other=fixture();
  other.titles.e_else=title('q');
  const r=check(other);
  assert.equal(r.reason,'boundary');
  assert.equal(r.boundary.after.root,'e_else');
  assert.equal(r.boundary.before.root,'e_byzantium');
});

test('kinship uses actual parent IDs, both sides of a family and at most two generations',()=>{
  const people={a:{father:'f',mother:'m'},b:{mother:'m'},m:{mother:'g'},f:{},g:{},
    c:{father:'b'},d:{father:'a'},x:{mother:'missing'},y:{father:'missing'}};
  for(const p of Object.values(people))Object.assign(p,{label:['name','name'],house:'h',dynasty:'d'});
  const rel=(a,b)=>kinship(people,a,b);
  assert.deepEqual(rel('a','b'),{kind:'siblings',ids:['a','m','b'],pivot:1});
  assert.equal(rel('a','d').kind,'parent');
  assert.equal(rel('d','m').kind,'grandparent');
  assert.equal(rel('d','b').kind,'avuncular');
  assert.deepEqual(rel('c','d'),{kind:'cousins',ids:['c','b','m','a','d'],pivot:2});
  assert.equal(rel('g','d'),undefined);
  assert.equal(rel('x','y'),undefined);
  assert.equal(rel('a','missing'),undefined);
  assert.equal(rel('a','a').kind,'same');
});

test('one uncovered day or an unrelated handover breaks otherwise related overlapping terms',()=>{
  const people={p:{},a:{mother:'p'},b:{mother:'p'},c:{mother:'a'},x:{},y:{father:'x'}};
  const first=id=>({id,from:9990101,to:10000228});
  const last=id=>({id,from:10000229,to:10010101});
  const check=(dukes,kings)=>relatedTerms(people,dukes,kings,9990101,10010101);
  const d=[first('a'),last('c')],k=[first('b'),last('a')];
  const result=check(d,k);
  assert.equal(result.length,2);
  assert.deepEqual(result[1].transfers.map(t=>t.link.kind),['parent','siblings']);
  assert.equal(check([first('a'),{...last('c'),from:10000301}],k),undefined);
  assert.equal(check([first('a'),last('x')],[first('b'),last('y')]),undefined);
  assert.equal(check([first('x'),last('y')],k),undefined);
});

test('a documented internal reroute needs a full annual match, valid links and reigns reaching an endpoint',()=>{
  const db=fixture();
  db.titles.d_new=title('p','e_byzantium');
  db.titles.c_x.events.splice(-1,0,[9960101,'liege','d_new'],[9960102,'liege','d_y']);
  const ent=db.context.entries;
  ent[999].start=989;
  ent[1001].end=1005;
  const r=check(db);
  assert.equal(r.recovery.kind,'internal');
  assert.deepEqual(r.recovery.segments.map(s=>s.from),[9891231,9960101,9960102]);
  const reject=change=>{
    const other=structuredClone(db);
    change(other);
    assert.equal(check(other).reason,'rerouted');
  };
  reject(d=>{d.context.entries[999].start=990;});
  reject(d=>d.titles.d_new.events.push([9960101,'holder','0']));
  reject(d=>d.titles.d_new.events.push([9960101,'liege','d_y']));
  reject(d=>d.titles.d_new.events.push([9960101,'liege','e_else']));
  reject(d=>d.titles.e_byzantium.events.push([9960101,'holder','0'],[9960102,'holder','p'],
    [10020101,'holder','0'],[10020102,'holder','p']));
});

test('a switch between crowns requires the same duchy, a dated change, and related terms through the later anchor',()=>{
  const db=fixture();
  delete db.titles.e_byzantium;
  db.titles.k_old=title('old');
  db.titles.k_hungary=title('p');
  db.titles.k_hungary.events.push([9000101,'name','k_hungary']);
  db.titles.d_y=title('b','k_old');
  db.titles.d_y.events.push([9960101,'liege','k_hungary']);
  db.people.old=person(10300101);
  db.people.b={...person(10200101),father:'old'};
  db.people.p.father='old';
  for(const e of Object.values(db.context.entries))e.label=['Hungary','Kingdom of Hungary'];
  db.context.entries[1001].end=1004;
  const r=check(db);
  assert.equal(r.recovery.kind,'kin');
  assert.equal(r.boundary.confirmed,false);
  assert.equal(r.recovery.terms[0].relation.kind,'siblings');
  assert.equal(r.recovery.to,10040101);
  const reject=change=>{
    const other=structuredClone(db);
    change(other);
    assert.equal(check(other).reason,'boundary');
  };
  reject(d=>{delete d.people.b.father;});
  reject(d=>d.titles.d_y.events.push([9960101,'holder','p']));
  reject(d=>{d.context.entries[1001].end=1003;});
  reject(d=>{d.people.b.death=10021231;});
  reject(d=>d.titles.d_y.events.push([10020101,'liege','k_old'],[10020102,'liege','k_hungary']));
  reject(d=>d.titles.c_x.events.splice(-1,0,[9930101,'holder','0'],[9930102,'holder','a']));
  reject(d=>{d.titles.k_other=title('p');});
});

test('multiple equal crowns trigger the boundary check even when a sample exists',()=>{
  const db=fixture();
  db.titles.c_x.events.pop();
  const sample=c=>{c.review.sample={leader:'e_byzantium',votes:4,total:4,supporting:2,holders:2};};
  assert.equal(check(db,10000101,sample).kind,'continued');
  db.titles.e_other=title('p');
  const r=check(db,10000101,sample);
  assert.deepEqual(r.boundary.peers,['e_other']);
  assert.equal(r.reason,'boundary');
});

test('co-held titles retain separate terms across vacancies, death and same-day reassignments',()=>{
  const db=fixture();
  db.titles.k_one=title('p');
  db.titles.k_two=title('p');
  db.titles.k_two.events.push([9900101,'holder','p'],[9990101,'holder','0'],
    [10000101,'holder','q'],[10000101,'holder','p']);
  assert.deepEqual(jointTerms(db,'k_one','k_two'),[
    {from:8900101,to:9981231,id:'p'},{from:10000101,to:10291231,id:'p'}]);
});

test('route comparison distinguishes endpoints and cannot turn an incomplete path into a tie',()=>{
  const db=fixture(),date=9500101;
  db.titles.k_east_francia=title('a');
  const inspect=()=>{
    const s=snapshot(db,date);
    return compareRoutes(s,s.counties[0]);
  };
  assert.equal(inspect().kind,'detour');
  db.titles.e_byzantium.events.push([9350101,'holder','a']);
  db.titles.e_second=title('a');
  db.titles.d_y.events.splice(-1,0,[9370101,'liege','e_second']);
  assert.equal(inspect().kind,'joint');
  db.titles.e_second.events.push([9410101,'liege','d_y']);
  assert.equal(inspect(),undefined);
  db.titles.e_second.events.push([9420101,'holder','0']);
  assert.equal(inspect(),undefined);
});

const cache='.local-ck3/atlas.json.gz';
test('local frames retain every original or reviewed realm, including all three unextended starts',{skip:!existsSync(cache)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  for(const day of [...starts,9450101,10000101,10010101,10400101,10460101,10470101,10550101,10631130,10631201]){
    const s=snapshot(db,day),decide=continuityCheck(db,s);
    let n=0;
    for(const c of s.counties){
      const r=decide(c);
      if(c.review.root||starts.includes(day))assert.equal(r.root,c.review.root);
      if(c.review.status==='disputed')assert.equal(r.kind,'disputed');
      if(r.kind==='continued'){
        n++;
        assert.equal(c.review.status,'limited');
        assert.equal(r.root,c.indirect||c.bridge?.root);
        assert.equal(s.rows[r.root].status,'alive');
      }
    }
    if(starts.includes(day))assert.equal(n,0);
    if(db.meta.version!=='1.21.2')continue;
    const row=k=>decide(s.counties.find(c=>c.k===k));
    if(day===9450101){
      assert.equal(n,60);
      assert.deepEqual(row('c_seleucia').recovery.segments.map(s=>s.from),[8841231,9650101]);
      assert.equal(row('c_mosynopolis').recovery.kind,'internal');
      assert.equal(row('c_lecce').reason,'boundary');
      assert.equal(row('c_adrianopolis').reason,'rerouted');
      assert.equal(row('c_abydos').root,'e_byzantium');
      assert.equal(row('c_juterbog').kind,'disputed');
    }
    if(day===10000101)assert.equal(row('c_ansbach').shared,true);
    if(day===10010101)assert.deepEqual(row('c_ansbach').stop,{from:10020102,to:10020111});
    if([10400101,10460101].includes(day))assert.equal(row('c_abauj').reason,'boundary');
    if([10470101,10550101,10631130].includes(day)){
      const r=row('c_abauj');
      assert.equal(r.boundary.before.root,'k_magyar');
      assert.equal(r.root,'k_hungary');
      assert.equal(r.recovery.kind,'kin');
      assert.equal(r.recovery.segments[1].from,10001225);
      assert.equal(r.recovery.terms.at(-1).relation.kind,'cousins');
    }
    if(day===10631201){
      const c=s.counties.find(c=>c.k==='c_abauj');
      assert.equal(c.review.sample.votes,7);
      assert.equal(decide(c).root,'k_hungary');
      assert.equal(decide(c).recovery,undefined);
    }
  }
});
