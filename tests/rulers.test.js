import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {inYear,rulerIndex,tracedCounty} from '../src/rulers.js';
import {personEntry,personQid} from '../src/wiki.js';
import {rulerPeople} from '../src/ruler-links.js';
import {snapshot} from '../src/realms.js';

const title=rows=>({events:rows.map(([date,id])=>[date,'holder',id])});
test('title assignments clip to the atlas, death and vacancies and retain distinct reigns',()=>{
  const db={people:{a:{birth:8500101,death:9210101},b:{birth:8800101,death:12160101},u:{death:9120101}},
    titles:{k_a:title([[8650101,'a'],[9000301,'0'],[9010101,'a'],[9010101,'b'],
      [9020101,'u'],[9030101,'a'],[9220101,'b']]),e_a:title([[9090101,'a']]),
      d_a:title([[8700101,'b']]),c_a:title([[8700101,'b']]),k_b:title([[11800101,'b']])}};
  const idx=rulerIndex(db);
  assert.equal(rulerIndex(db),idx);
  assert.deepEqual([...idx.crowns],['k_a','e_a']);
  const [first,overwritten,second,empire]=idx.byPerson.get('a');
  assert.deepEqual([first.from,first.to],[8670101,9000229]);
  assert.equal(overwritten.status,'superseded');
  assert.ok(!inYear(overwritten,901));
  assert.deepEqual([second.from,second.to],[9030101,9201231]);
  assert.ok(inYear(second,920)&&!inYear(second,921));
  assert.equal(empire.key,'e_a');
  assert.equal(idx.byPerson.get('b').at(-1).to,11781231);
  assert.equal(idx.byPerson.get('u')[0].status,'undated');
  assert.ok(!idx.byPerson.has('0'));
});

test('a biography requires the local ID, birth, death, title and assignment date',()=>{
  const [birth,q,death,key,date]=rulerPeople['1716'];
  const p={birth:birth*10000+101,death:death*10000+101,label:['人物','Person']};
  function check(id,changes={},k=key,d=date){
    const db={people:{[id]:{...p,...changes}},names:{},titles:{[k]:title([[d,id]])}};
    return personEntry(db,id);
  }
  assert.equal(q,'Q41833');
  assert.equal(check('1716').q,q);
  assert.equal(personQid('1716',p),null);
  for(const r of [check('1716',{birth:p.birth+10000}),check('1716',{death:p.death-10000}),
    check('1716',{},'k_other'),check('1716',{},key,date+1),check('other')]){
    assert.equal(r.q,null);
    assert.ok(r.targets.every(t=>t.search));
  }
});

test('map destination follows recorded paths only and favours a direct, local county',()=>{
  const state={rows:{k_a:{status:'alive',holder:'a'}},counties:[]};
  const county=(k,holder,path,legal,root)=>({k,r:{holder},path,legal,root});
  state.counties.push(county('c_law','a',[],['k_a'],'k_b'),county('c_gap','a',['k_a'],['k_a'],null));
  assert.equal(tracedCounty(state,'k_a'),undefined);
  state.counties.push(county('c_other','a',['k_a'],[],'k_a'),county('c_sub','b',['k_a'],['k_a'],'k_a'));
  assert.equal(tracedCounty(state,'k_a'),'c_sub');
  state.counties.push(county('c_direct','a',['k_a'],['k_a'],'k_a'));
  assert.equal(tracedCounty(state,'k_a'),'c_direct');
  state.rows.k_a.status='dead';
  assert.equal(tracedCounty(state,'k_a'),undefined);
});

const path=new URL('../.local-ck3/atlas.json.gz',import.meta.url);
test('local title catalogue distinguishes single holders, overlapping crowns and reappointments',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  const {byPerson,crowns}=rulerIndex(db);
  assert.deepEqual([byPerson.size,crowns.size],[594,63]);
  const spans=[...byPerson.values()].flat();
  assert.deepEqual([spans.length,spans.filter(s=>s.status==='active').length],[756,754]);
  const linked=[...byPerson.keys()].map(id=>personEntry(db,id)).filter(r=>r.q);
  assert.equal(linked.length,552);
  assert.equal(new Set(linked.map(r=>r.q)).size,linked.length);
  assert.equal(personEntry(db,'91416').titles[1],'Simone Doria (admiral)');
  assert.equal(personEntry(db,'100525').q,null);
  assert.equal(byPerson.get('7937').filter(s=>s.key==='k_papal_state').length,3);
  assert.equal(byPerson.get('976')[0].status,'superseded');
  const england=[...byPerson].filter(([,list])=>list.some(s=>s.key==='k_england'&&inYear(s,1066)));
  assert.deepEqual(england.map(([id])=>id),['114','122','140']);
  const state=snapshot(db,10661014);
  const k=tracedCounty(state,'k_england');
  assert.equal(state.rows[k].holder,'140');
});
