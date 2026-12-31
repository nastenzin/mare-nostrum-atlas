import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {snapshot,validDate,defaultDate,iso,relatives,stateAt,starts,historicalMatch} from '../src/realms.js';
import {contextNotes} from '../src/history-notes.js';
import {reviewCounty,reviewAll} from '../src/allegiance.js';
import {deathTransfers,candidate} from '../src/succession.js';

const title=(events,parent='')=>({events,parent});
const hold=(date,id)=>[date,'holder',id,'mock'];
const liege=(date,id)=>[date,'liege',id,'mock'];
const p=(birth,death,children=[])=>({birth,death,children});
const fixture=()=>({
  titles:{
    c_unit:title([hold(8670101,'I'),liege(8670101,'d_actual')],'d_legal'),
    d_actual:title([hold(8670101,'D')]),
    d_legal:title([hold(8670101,'L')]),
    c_other:title([hold(8670101,'I'),hold(8800101,'II')])
  },
  features:[{id:'c_unit'},{id:'c_other'}],
  people:{I:p(8300101,8800101,['II']),II:p(8640101,9000101),D:p(8500101,9210101),L:p(8480101,9200101)}
});

test('bookmarks are exact, years do not extend past the atlas window',()=>{
  assert.deepEqual([867,1066,1178].map(defaultDate),starts);
  assert.equal(iso(defaultDate(867)),'0867-01-01');
  assert.equal(defaultDate(1010),10100101);
  for(const d of [8661231,11790101,10660229,10660631,9000000,10661301,NaN])assert.equal(validDate(d),false);
  for(const d of [8670101,11781231,11000229])assert.ok(validDate(d));
});
test('second same-day assignment wins, explicit zero clears, future changes ignored',()=>{
  const t=title([hold(8670101,'I'),hold(8670101,'II'),hold(8670102,'0')]);
  assert.equal(stateAt(t,8670101).holder,'II');
  assert.equal(stateAt(t,8670102).holder,'');
});
test('de jure and reported chains remain separate, cycles cannot create a realm',()=>{
  const db=fixture();
  const c=snapshot(db,8700101).counties[0];
  assert.deepEqual(c.legal,['d_legal']);
  assert.equal(c.root,'d_actual');
  db.titles.d_actual.events.push(liege(8700101,'c_unit'));
  assert.equal(snapshot(db,8700101).counties[0].issue,'cycle');
});
test('a dead holder is never restored by the family heuristic',()=>{
  const db=fixture();
  const sample=()=>snapshot(db,8800101).counties[0];
  assert.equal(sample().r.status,'dead');
  assert.equal(sample().root,undefined);
  assert.equal(sample().indirect,'d_actual');
  assert.ok(sample().conflict);
  assert.equal(sample().guess,null);
  assert.deepEqual(sample().possible,{id:'II',grade:'B',other:'c_other'});
  db.titles.c_other.events.pop();
  assert.equal(sample().possible.grade,'C');
  assert.equal(sample().guess,'d_actual');
  db.people.I.children.push('L');
  assert.equal(sample().possible,null);
  assert.equal(snapshot(db,9000101).counts.alive,0);
});
test('family view filters unborn children and ended marriages',()=>{
  const p=fixture().people;
  p.I.marriages=[[8620101,'L',true],[8650101,'L',false]];
  assert.deepEqual(relatives(p.I,p,8630101),{parents:[],spouses:['L'],children:[]});
  assert.deepEqual(relatives(p.I,p,8660101),{parents:[],spouses:[],children:['II']});
});
test('one recipient among siblings, split inheritances and subsequent deaths',()=>{
  const db=fixture(),day=8800101;
  db.people.I.children.push('III');
  db.people.III=p(8650101,8810101);
  const county=at=>snapshot(db,at).counties[0];
  assert.equal(county(8791231).possible,null);
  assert.deepEqual(county(day).possible,{id:'II',other:'c_other',grade:'B',childCount:2});
  assert.equal(county(day).r.holder,'I');
  db.titles.d_grant=title([hold(8670101,'I'),hold(day,'III')]);
  assert.equal(county(day).possible,null);
  assert.equal(county(8820101).possible,null);
  db.titles.d_grant.events.push(hold(day,'0'));
  assert.equal(county(day).possible.id,'II');
  db.titles.c_other.events.push(hold(day,'0'),hold(day+1,'II'));
  assert.equal(county(day+1).possible,null);
});
test('the target and interim assignments never corroborate their own successor',()=>{
  const db=fixture(),day=8800101,row={holder:'I',status:'dead'};
  const get=(k,at)=>candidate(k,row,db.people,at,deathTransfers(db.titles,db.people,at));
  assert.equal(get('c_other',day).grade,'C');
  assert.equal(get('c_unit',day).grade,'B');
  db.titles.c_other.events.push(hold(day,'L'));
  assert.equal(get('c_unit',day).grade,'C');
  db.titles.c_other.events.push(hold(day,'II'));
  assert.equal(get('c_unit',day).grade,'B');
  assert.equal(get('c_unit',8791231),null);
  assert.equal(get('c_unit',9000101),null);
});
test('a single explicit upward gap can be compared but cannot alter the trace',()=>{
  const db=fixture(),day=8800101;
  db.titles.k_top=title([hold(8670101,'L')]);
  db.titles.d_actual.events.push(liege(8670101,'k_top'));
  db.people.D.death=8790101;
  const c=()=>snapshot(db,8790101).counties[0];
  assert.deepEqual(c().bridge.path,['c_unit','d_actual','k_top']);
  assert.equal(c().review.status,'limited');
  assert.equal(c().root,undefined);
  db.titles.d_actual.events.push(hold(8790101,'0'));
  assert.equal(c().bridge,null);
  db.titles.d_actual.events.push(liege(8790101,'k_top'));
  assert.equal(c().bridge.root,'k_top');
  db.titles.k_top.events.push(liege(8790101,'d_actual'));
  assert.equal(c().bridge,null);
  db.titles.k_top.events.pop();
  db.titles.d_actual.events.push(liege(8790101,'0'));
  assert.equal(c().bridge,null);
  assert.equal(snapshot(db,day).counties[0].bridge,null);
});
test('review requires two matching clues, never resolves a conflict, bookmark or a weak lead alone',()=>{
  const sample={root:'k_a'},c={familyRealm:'k_a',possible:{grade:'C'}};
  assert.equal(reviewCounty(c,sample).status,'limited');
  assert.equal(reviewCounty(c,{root:'k_b'}).status,'disputed');
  c.possible.grade='B';
  assert.equal(reviewCounty(c,sample).root,'k_a');
  assert.equal(reviewCounty(c,sample,true).status,'unknown');
  c.indirect='k_b';
  assert.equal(reviewCounty(c,sample).status,'disputed');
  assert.equal(reviewCounty(c,sample).root,undefined);
  c.root='k_z';
  assert.deepEqual(reviewCounty(c,sample),{status:'traced',root:'k_z'});
});
test('spatial evidence requires distinct owners, strong matches and one source row, never a chain of guesses',()=>{
  const area=(id='one',strong=true)=>({strong,best:{id}});
  const known=(id,root='k_a')=>({root,r:{holder:id},history:area()});
  const pending=()=>({r:{status:'dead'},history:area(),bridge:{root:'k_a'}});
  const group=['A','A','B','B','C'].map(id=>known(id));
  const one=pending(),two=pending();
  const run=()=>reviewAll([...group,one,two],false);
  run();
  assert.equal(one.review.status,'aligned');
  assert.equal(two.review.sample.total,5);
  one.possible={id:'C',grade:'C'};
  run();
  assert.equal(one.review.sample.total,4);
  assert.equal(one.review.status,'limited');
  assert.equal(two.review.status,'aligned');
  group[4].history=area('two');run();
  assert.equal(two.review.status,'limited');
  group[4].history=area('one',false);run();
  assert.equal(two.review.status,'limited');
  group[4]=known('A');run();
  assert.equal(two.review.status,'limited');
  group.push(known('C'),known('C'),known('B'),known('A'),known('Z','k_b'));run();
  assert.equal(two.review.sample.votes,9);
  assert.equal(two.review.sample.supporting,3);
  assert.equal(two.review.status,'limited');
  group.splice(0,9,...'ABCDEFGHI'.split('').map(id=>known(id)));run();
  assert.equal(two.review.status,'aligned');
  group[9]=known('A','k_b');run();
  assert.equal(two.review.status,'limited');
});

const path=new URL('../.local-ck3/atlas.json.gz',import.meta.url);
test('historical comparison uses inclusive dates and rejects contested or weak matches',()=>{
  const source={minShare:.8,maxOther:.1,entries:{one:{start:880,end:900},two:{start:890,end:905}},
    matches:{c_unit:[['one',.8],['two',.11]]}};
  assert.equal(historicalMatch(source,'c_unit',879),null);
  assert.ok(historicalMatch(source,'c_unit',880).strong);
  assert.equal(historicalMatch(source,'c_unit',900).strong,false);
  assert.equal(historicalMatch(source,'c_unit',901).strong,false);
  assert.equal(historicalMatch(source,'c_unit',906),null);
  const db={...fixture(),context:source};
  const c=snapshot(db,8800101).counties[0];
  assert.ok(c.conflict&&!c.supplement);
  db.titles.c_other.events.pop();
  const y=snapshot(db,8800101).counties[0];
  assert.equal(y.supplement.id,'one');
  assert.equal(y.r.status,'dead');
  assert.equal(y.root,undefined);
});
test('historical gap fill does not change game records, dates or bookmark colours',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  for(const day of starts)assert.equal(snapshot(db,day).counts.historical,0);
  const s=snapshot(db,9450101);
  const essex=s.counties.find(c=>c.k==='c_essex');
  assert.equal(essex.supplement.id,'clio-3608');
  assert.ok(essex.supplement.share>.9&&essex.supplement.share<1);
  assert.equal(essex.r.status,'dead');
  assert.equal(essex.root,undefined);
  const gameOnly=snapshot({...db,context:null},9450101);
  assert.deepEqual(s.counties.map(c=>c.root),gameOnly.counties.map(c=>c.root));
  assert.ok(s.counties.every(c=>!c.supplement||(!c.root&&!c.conflict)));
  assert.ok(contextNotes('c_cairo',945).length>=2);
  assert.equal(contextNotes('c_cairo',969).length,0);
  assert.equal(db.context.entries['clio-3631'].label[0],'布韦希王朝');
  assert.notEqual(db.context.entries['clio-3631'].label[0],db.context.entries['clio-3623'].label[0]);
});
test('local date samples agree with the last applicable record for each field',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  const titles=Object.entries(db.titles);
  for(const [id,t] of titles){
    for(let i=1;i<t.events.length;i++)assert.ok(t.events[i-1][0]<=t.events[i][0],id);
  }
  // Look up each field independently from the end, including same-day changes
  // and explicit vacancies. Check the source as well as the current value.
  for(const date of [...starts,9450101,10000101,10661013,10661014,10710826,10940101,11781231]){
    const {rows}=snapshot(db,date);
    for(const [id,t] of titles){
      const row=rows[id];
      for(const field of ['holder','liege','de_jure_liege','name']){
        const event=t.events.findLast(([when,key])=>key===field&&when<=date);
        const prop=field==='de_jure_liege'?'parent':field;
        const expected=event?(event[2]==='0'?'':event[2]):(prop==='parent'?t.parent:null);
        const label=id+' '+date+' '+field;
        assert.equal(row[prop],expected,label);
        assert.equal(row[prop+'Date'],event?.[0],label);
        assert.equal(row[prop+'Source'],event?.[3],label);
      }
    }
  }
});
test('local integration: starts, conquest, missing life and 312 annual counts',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  const at=d=>snapshot(db,d);
  const [a,b,c]=starts.map(at);
  for(const s of [a,b,c]){
    assert.equal(s.counts.alive,s.counts.total);
    assert.ok(s.counties.every(c=>c.root===c.review.root&&!c.bridge));
    for(const ref of db.roster.filter(r=>r.date===s.date&&r.id&&s.rows[r.title]))
      assert.equal(s.rows[ref.title].holder,ref.id);
  }
  assert.equal(new Set(['k_italy','k_lotharingia','k_france','k_east_francia'].map(k=>a.rows[k].holder)).size,4);
  assert.equal(b.rows.k_england.holder,'122');
  assert.equal(b.rows.d_normandy.holder,'140');
  const realm=(s,id)=>s.counties.find(c=>c.k===id).root;
  assert.equal(realm(b,'c_rouen'),'k_france');
  assert.equal(at(10661013).rows.k_england.holder,'122');
  const after=at(10661014);
  assert.equal(after.rows.k_england.holder,'140');
  assert.equal(realm(after,'c_rouen'),'k_england');
  assert.equal(at(10990714).rows.k_jerusalem.status,'empty');
  assert.equal(at(10990715).rows.k_jerusalem.holder,'10072');
  assert.equal(c.rows.k_jerusalem.holder,'223523');
  assert.equal(c.rows.k_egypt.holder,'226000');
  assert.equal(c.rows.e_byzantium.holder,'215530');
  assert.equal(c.rows.k_rum.holder,'225000');
  assert.equal(at(9500101).rows.c_essex.status,'dead');
  assert.equal(at(11001110).rows.c_middlesex.culture,'anglo_saxon');
  assert.equal(at(11001111).rows.c_middlesex.culture,'english');
  assert.equal(db.annual.length,312);
  for(const [i,row] of db.annual.entries()){
    const [alive,resolved,B,C,historical]=row;
    assert.ok(alive>=resolved && alive+B+C<=db.features.length);
    assert.ok(resolved+historical<=db.features.length);
    if([0,78,199,311].includes(i)){
      const a=at((867+i)*10000+101).counts;
      assert.deepEqual(row,[a.alive,a.resolved,a.B,a.C,a.historical]);
    }
  }
});
test('local review separates bridge, disagreement, sibling lead and a weak spatial sample',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  const s=snapshot(db,9450101),county=k=>s.counties.find(c=>c.k===k);
  assert.equal(county('c_essex').review.status,'unknown');
  const bridge=county('c_besinada');
  assert.equal(bridge.bridge.gap,'d_alania');
  assert.equal(bridge.review.status,'aligned');
  assert.equal(bridge.review.root,bridge.bridge.root);
  assert.equal(bridge.root,undefined);
  const conflict=county('c_juterbog');
  assert.equal(conflict.review.status,'disputed');
  assert.notEqual(conflict.indirect,conflict.review.sample.root);
  assert.equal(conflict.review.root,undefined);
  assert.ok(conflict.supplement);
  assert.equal(county('c_ajaccio').conflict,true);
  const multi=snapshot(db,11000101).counties.find(c=>c.k==='c_agadir');
  assert.equal(multi.possible.childCount,3);
  assert.equal(multi.review.root,'k_maghreb');
  assert.equal(multi.r.status,'dead');
  const raw=snapshot({...db,context:null},9450101);
  assert.equal(raw.counties.find(c=>c.k===bridge.k).review.status,'limited');
  assert.deepEqual(raw.counties.map(c=>c.root),s.counties.map(c=>c.root));
});
