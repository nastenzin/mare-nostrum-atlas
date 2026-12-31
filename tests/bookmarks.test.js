import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {snapshot,starts} from '../src/realms.js';
import {bookmarkReview} from '../src/bookmarks.js';

function fixture(){
  const live=(holder,liege)=>({holder,liege,liegeDate:10500101,status:'alive'});
  const rows={
    c_home:live('a','d_gap'),d_gap:{holder:'',holderDate:10600101,status:'empty'},
    c_other:live('a','k_top'),k_top:live('b'),c_third:live('a','d_top'),d_top:live('c','k_gap'),
    k_gap:{holder:'',holderDate:10610101,status:'empty'},c_fourth:live('d','k_top')
  };
  const path=(...keys)=>({k:keys[0],r:rows[keys[0]],path:keys,...(rows[keys.at(-1)].status==='empty'?
    {issue:'broken'}:{root:keys.at(-1)})});
  const home=path('c_home','d_gap'),other=path('c_other','k_top'),third=path('c_third','d_top','k_gap');
  const state={rows,counties:[home,other],date:starts[1]};
  return {state,home,other,third,path,rows};
}

test('only exact bookmarks, original roots and paths are immutable',()=>{
  const {state,home,other}=fixture();
  assert.equal(bookmarkReview({...state,date:state.date-1}),null);
  const original=structuredClone(state);
  const review=bookmarkReview(state);
  assert.equal(review(home).kind,'parallel');
  assert.equal(review(home).key,'k_top');
  assert.deepEqual(review(other),{kind:'traced',key:'k_top'});
  assert.deepEqual(state,original);
});

test('an unlinked peer, a self-held crown or a different holder cannot support a proposal',()=>{
  const {state,home,other,rows}=fixture();
  rows.c_other.liege=null;
  assert.equal(bookmarkReview(state)(home).kind,'unknown');
  rows.c_other.liege='k_top';
  rows.k_top.holder='a';
  assert.equal(bookmarkReview(state)(home).kind,'unknown');
  rows.k_top.holder='b';
  other.r.holder='d';
  assert.equal(bookmarkReview(state)(home).kind,'unknown');
});

test('both a competing root and an incomplete path to another ruler veto a proposal',()=>{
  const {state,home,third,path}=fixture();
  state.counties.push(third);
  for(const peer of [third,path('c_third','d_top')]){
    state.counties[2]=peer;
    const r=bookmarkReview(state)(home);
    assert.equal(r.kind,'unknown');
    assert.equal(r.conflict,true);
    assert.equal(r.key,undefined);
    assert.equal(r.links.length,2);
  }
});

test('vacancy after a dated liege link stops at the last live duchy',()=>{
  const {state,third,rows,home}=fixture();
  state.counties=[third];
  const check=()=>bookmarkReview(state)(third);
  assert.equal(check().key,'d_top');
  assert.equal(check().kind,'partial');
  assert.equal(bookmarkReview(state)(home).kind,'unknown');
  rows.k_gap.holderDate=10500101;
  assert.equal(check().kind,'unknown');
  assert.equal(check().cause,'referenced');
  rows.k_gap={holder:null,status:'empty'};
  assert.equal(check().cause,'unrecorded');
  assert.equal(check().kind,'unknown');
  rows.k_gap.status='dead';
  assert.equal(check().cause,'unsupported');
});

test('cycles, dead last holders and missing dates remain unresolved',()=>{
  const {state,rows,home}=fixture();
  const decide=bookmarkReview(state);
  assert.equal(decide({...home,issue:'cycle'}).kind,'unknown');
  rows.c_home.liegeDate=0;
  assert.equal(decide(home).kind,'unknown');
  rows.c_home.liegeDate=9000101;
  rows.c_home.status='dead';
  assert.equal(decide(home).kind,'unknown');
});

const cache='.local-ck3/atlas.json.gz';
test('all three local bookmarks partition cleanly without changing confirmed coverage',{skip:!existsSync(cache)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  const expected=[[1478,0,0,18],[1466,2,6,22],[1388,18,59,31]];
  for(const [i,date] of starts.entries()){
    const state=snapshot(db,date),decide=bookmarkReview(state);
    const results=state.counties.map(decide);
    const counts=['traced','parallel','partial','unknown'].map(k=>results.filter(r=>r.kind===k).length);
    assert.equal(counts[0],state.counts.resolved);
    assert.equal(counts.reduce((a,b)=>a+b),state.counties.length);
    for(const [i,r] of results.entries()){
      const c=state.counties[i];
      if(r.kind!=='traced')assert.ok(!c.root&&!c.review.root);
      if(r.kind==='parallel')assert.ok(r.links.every(x=>x.root===r.key));
      if(r.kind==='partial')assert.equal(c.path.at(-2),r.key);
    }
    if(db.meta.version!=='1.21.2')continue;
    assert.deepEqual(counts,expected[i]);
    const get=k=>decide(state.counties.find(c=>c.k===k));
    if(i===1)assert.equal(get('c_sarysyn').conflict,true);
    if(i===2){
      assert.equal(get('c_dinawar').conflict,true);
      assert.equal(get('c_ceuta').conflict,true);
      assert.equal(get('c_abbadan').key,'k_persia');
      assert.equal(get('c_annaba').key,'k_maghreb');
    }
  }
});
