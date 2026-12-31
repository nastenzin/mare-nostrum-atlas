import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {realmReading} from '../src/upper-realm.js';
import {rank,snapshot,starts} from '../src/realms.js';

function fixture(){
  const rows={
    c_port:{holder:'old',status:'dead',liege:'d_coast',liegeDate:9010101,parent:'d_other'},
    d_coast:{holder:'duke',status:'alive',liege:'k_isles',liegeDate:9200101},
    k_isles:{holder:'king',status:'alive',liege:'e_sea',liegeDate:9300101},
    e_sea:{holder:'emperor',status:'alive',liege:null}
  };
  const state={rows,date:9450101};
  const c={k:'c_port',r:rows.c_port,path:['c_port'],legal:['d_other','k_elsewhere'],review:{status:'limited'}};
  return {rows,c,state,read:()=>realmReading(state,c)};
}

test('dated rising links show the highest living crown, never a new holder or traced root',()=>{
  const {rows,c,state,read}=fixture();
  const before=structuredClone({c,state});
  assert.deepEqual(read(),{kind:'upper',key:'e_sea',path:['c_port','d_coast','k_isles','e_sea'],gaps:['c_port'],blocked:undefined});
  assert.deepEqual({c,state},before);
  rows.d_coast.status='dead';
  assert.deepEqual(read().gaps,['c_port','d_coast']);
  rows.k_isles.liege='';
  assert.equal(read().key,'k_isles');
  c.root='d_coast';
  assert.deepEqual(read(),{kind:'traced',key:'d_coast'});
});

test('a living kingdom below a vacant empire is not promoted to independence',()=>{
  const {rows,c,read}=fixture();
  rows.c_port.status='alive';
  rows.e_sea={holder:'',status:'empty'};
  c.path=['c_port','d_second','k_isles','e_sea'];
  c.issue='broken';
  const r=read();
  assert.equal(r.kind,'upper');
  assert.equal(r.key,'k_isles');
  assert.equal(r.blocked,'e_sea');
  assert.deepEqual(r.gaps,[]);
  assert.equal(c.root,undefined);
  c.path=['c_port','d_second','k_rival'];
  assert.equal(read().kind,'unknown');
});

test('legal parents, family leads, spatial agreement and a duchy alone cannot supply a crown',()=>{
  const {rows,c,read}=fixture();
  c.familyRealm='k_isles';
  c.review={status:'aligned',root:'k_isles',sample:{root:'k_isles'}};
  c.legal=['d_coast','k_isles'];
  for(const liege of [null,'','d_coast']){
    rows.c_port.liege=liege;
    rows.d_coast.liege=null;
    assert.equal(read().kind,'unknown');
  }
});

test('vacancies, missing records, cycles, future and undated links stop the reading',()=>{
  for(const patch of [{status:'empty'},{status:'unborn'},{status:'missing'},{status:'undated'},
    {liege:'c_port'},{liege:'d_coast'},{liege:'k_missing'},{liege:'h_land'},
    {liegeDate:9450102},{liegeDate:undefined}]){
    const {rows,read}=fixture();
    Object.assign(rows.d_coast,patch);
    assert.equal(read().kind,'unknown',JSON.stringify(patch));
  }
  const {rows,c,read}=fixture();
  rows.k_isles.status='empty';
  assert.equal(read().kind,'unknown');
  rows.k_isles.status='alive';
  c.issue='cycle';
  assert.equal(read().kind,'unknown');
});

test('conflicts stay separate and a competing route cannot supply colour',()=>{
  const {c,read}=fixture();
  c.indirect='e_elsewhere';
  assert.equal(read().kind,'unknown');
  c.indirect='e_sea';
  c.review.sample={root:'k_elsewhere'};
  assert.equal(read().kind,'unknown');
  c.review.status='disputed';
  assert.deepEqual(read(),{kind:'disputed',key:'none'});
  c.review={status:'limited'};
  c.conflict=true;
  assert.equal(read().kind,'disputed');
});

const file=new URL('../.local-ck3/atlas.json.gz',import.meta.url);
test('local realm tint audit across January samples and exact bookmarks',{skip:!existsSync(file)},t=>{
  const db=JSON.parse(gunzipSync(readFileSync(file)));
  const years=Array.from({length:312},(_,i)=>(867+i)*10000+101);
  const totals={traced:0,upper:0,disputed:0,unknown:0};
  for(const date of new Set([...starts,...years])){
    const state=snapshot(db,date);
    const counts={traced:0,upper:0,disputed:0,unknown:0};
    for(const c of state.counties){
      const r=realmReading(state,c);
      counts[r.kind]++;
      if(c.root){
        assert.equal(r.kind,'traced');
        assert.equal(r.key,c.root);
      }else if(r.kind==='upper'){
        assert.ok([3,4].includes(rank(r.key)));
        assert.equal(state.rows[r.key].status,'alive');
        assert.ok(!c.conflict&&c.review.status!=='disputed');
        assert.equal(r.path[0],c.k);
        assert.equal(r.path.at(-1),r.key);
        assert.ok(r.gaps.length||r.blocked);
        for(const [i,key] of r.path.entries()){
          const row=state.rows[key];
          assert.ok(['alive','dead'].includes(row.status));
          if(i===0)continue;
          const prev=state.rows[r.path[i-1]];
          assert.equal(prev.liege,key);
          assert.ok(prev.liegeDate<=date);
          assert.ok(rank(key)>rank(r.path[i-1]));
        }
      }else assert.equal(r.key,'none');
    }
    assert.equal(counts.traced,state.counts.resolved);
    assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),state.counts.total);
    if(starts.includes(date)||[9450101,10000101,10940101].includes(date))t.diagnostic(date+' '+JSON.stringify(counts));
    if(date%10000===101)for(const key in totals)totals[key]+=counts[key];
  }
  t.diagnostic('312 January samples '+JSON.stringify(totals));
});
