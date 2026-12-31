import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {snapshot,starts} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';
import {transitionContext} from '../src/transitions.js';

const person=(fields={})=>({birth:8700101,death:9820101,...fields});
const title=(...events)=>({events});
function atlas(early=false){
  const old=early?'k_magyar':'e_arabia',next=early?'k_hungary':'e_byzantium';
  const titles={
    c_site:title([8900101,'holder','count'],[8900101,'liege','d_local'],[9740101,'holder','heir']),
    d_local:title([8900101,'holder','duke'],[8900101,'liege',old],[9510630,'liege',next]),
    [old]:title([8900101,'holder','first']),
    [next]:title([early?9580101:8900101,'holder','last'])
  };
  if(early)titles[old].events.push([9510630,'holder','0']);
  const people={count:person({death:9010101}),heir:person(),duke:person({father:'ancestor'}),
    ancestor:person(),first:person({father:'ancestor',house:early?'708':'house_abbasid'}),last:person()};
  const turn=early?951:953;
  const entries={
    origin:{start:890,end:turn-1,label:['old',early?'Principality of Hungary':'Abbasid Caliphate'],polity:'old'},
    destination:{start:turn,end:980,label:['new',early?'Kingdom of Hungary':'Byzantine Empire'],polity:'new'}
  };
  const matches={c_site:[['origin',.92],['destination',.9]]};
  return {titles,people,features:[{id:'c_site'}],context:{minShare:.8,maxOther:.1,entries,matches}};
}
function inspect(db,day){
  const state=snapshot(db,day),c=state.counties.find(e=>e.k==='c_site');
  return continuityCheck(db,state)(c);
}

test('later crown waits for both sources plus three stable years and preserves different original roots',()=>{
  const db=atlas(),r=inspect(db,9540101);
  assert.equal(r.root,'e_byzantium');
  assert.equal(r.recovery.kind,'transition');
  assert.equal(r.recovery.side,'after');
  assert.equal(r.recovery.day,9510630);
  assert.equal(r.recovery.turn,953);
  assert.equal(r.recovery.from,9530101);
  assert.equal(r.boundary.confirmed,false);
  assert.equal(r.boundary.before.root,'e_arabia');
  assert.equal(r.boundary.after.root,'e_byzantium');
  assert.equal(inspect(db,9530101).reason,'annual');
  assert.equal(inspect(db,9520101).kind,'unknown');
  const s=snapshot(db,9510630);
  assert.equal(transitionContext(db,s.counties[0],s.date).turn,953);
  assert.equal(inspect(db,9740101).kind,'traced');
});

test('an earlier annual reading cannot move a dated switch back to January',()=>{
  const db=atlas(),e=db.context.entries;
  e.origin.end=948;e.destination.start=949;
  assert.equal(inspect(db,9510629).kind,'unknown');
  assert.equal(inspect(db,9510630).reason,'change');
  assert.equal(inspect(db,9520101).reason,'change');
  const r=inspect(db,9530101);
  assert.equal(r.recovery.turn,949);
  assert.equal(r.recovery.from,9510630);
});

test('a vacancy, reversal, competing extent, wrong house or interrupted crown rules out a transfer',()=>{
  const reject=edit=>{
    const db=atlas();
    edit(db);
    assert.equal(inspect(db,9570101).kind,'unknown');
  };
  reject(d=>{d.people.first.house='other';});
  reject(d=>{d.people.first.death=9521231;});
  reject(d=>{d.titles.e_byzantium.events[0][0]=9510701;});
  reject(d=>{d.titles.e_byzantium.events.push([9630801,'liege','h_x'],[9630802,'liege','0']);});
  reject(d=>{d.titles.e_extra=title([9560101,'holder','last']);});
  reject(d=>{d.titles.d_local.events.push([9700201,'liege','e_arabia'],[9700202,'liege','e_byzantium']);});
  reject(d=>{d.titles.c_site.events.splice(2,0,[9330101,'holder','0'],[9330102,'holder','count']);});
  reject(d=>{d.context.entries.return={...d.context.entries.origin,start:968,end:968};
    d.context.matches.c_site.push(['return',.2]);});
  reject(d=>{d.titles.c_site.events.pop();});
});

test('earlier side needs the dated release, related rulers, same-year map change and a later active monarch',()=>{
  const db=atlas(true),r=inspect(db,9491231);
  assert.equal(r.root,'k_magyar');
  assert.equal(r.recovery.side,'before');
  assert.equal(r.recovery.next,9580101);
  assert.equal(r.recovery.terms[0].relation.kind,'siblings');
  assert.equal(inspect(db,9500101).reason,'annual');
  assert.equal(inspect(db,9510630).kind,'unknown');
  const reject=edit=>{
    const other=atlas(true);
    edit(other);
    assert.equal(inspect(other,9490101).kind,'unknown');
  };
  reject(d=>{d.titles.k_magyar.events[1][0]=9510701;});
  reject(d=>{delete d.people.duke.father;});
  reject(d=>{d.titles.d_local.events[0][2]='first';});
  reject(d=>{d.context.entries.origin.end=951;d.context.entries.destination.start=952;});
  reject(d=>{d.people.duke.death=9510629;});
  reject(d=>{d.people.first.house='unrelated';});
  reject(d=>{d.context.entries.origin.start=901;});
  reject(d=>{d.titles.k_hungary.events[0][0]=9750101;});
});

const cache='.local-ck3/atlas.json.gz';
test('local anchors, rejected counties and all bookmarks retain their own dates',{skip:!existsSync(cache)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  if(db.meta.version!=='1.21.2')return;
  for(const day of [...starts,9620101,9700101,9710101,9800101,9981231,9990101,10001225,10550101]){
    const s=snapshot(db,day),q=continuityCheck(db,s);
    const row=k=>q(s.counties.find(c=>c.k===k));
    if(starts.includes(day)){
      assert.ok(s.counties.every(c=>q(c).root===c.root&&!q(c).recovery));
      continue;
    }
    if(day===9800101){
      const changed=s.counties.map(q).filter(r=>r.recovery?.kind==='transition');
      assert.equal(changed.filter(r=>r.recovery.side==='before').length,4);
      assert.equal(changed.filter(r=>r.recovery.side==='after').length,5);
      assert.equal(row('c_samosata').recovery.turn,960);
      assert.equal(row('c_aintab').recovery.turn,970);
      for(const k of ['c_bakriya','c_cilicia','c_bars'])assert.equal(row(k).kind,'unknown');
    }
    if([9620101,9700101].includes(day))assert.equal(row('c_aintab').kind,'unknown');
    if(day===9710101)assert.equal(row('c_aintab').root,'e_byzantium');
    if(day===9981231)assert.equal(row('c_abauj').root,'k_magyar');
    if([9990101,10001225].includes(day))assert.equal(row('c_abauj').kind,'unknown');
    if(day===10550101)assert.equal(row('c_abauj').recovery.kind,'kin');
  }
});
