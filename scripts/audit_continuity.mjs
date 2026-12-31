// Audit the optional overlay without modifying or refreshing the local input.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {iso,starts,snapshot,rank,nextDay,previousDay,stateAt,yearOf,historicalMatch} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';
import {compareRoutes,endpoint} from '../src/crown-paths.js';
import {titleTerms,rulerIndex} from '../src/rulers.js';
import {periods,sparseReference} from '../src/realm-periods.js';
const local=new URL('../.local-ck3/',import.meta.url),out=new URL('reports/',local);
mkdirSync(out,{recursive:true});
const db=JSON.parse(gunzipSync(readFileSync(new URL('atlas.json.gz',local))));
const summary={version:db.meta.version,dates:0,years:0,traced:0,aligned:0,continued:0,
  disputed:0,unknown:0,shared:0,bridged:0,countyGaps:0,noAnchors:0,oneExtent:0,byRealm:{},bookmarks:[],blocked:{}};
const years=['date,traced,aligned,continued,shared,bridged,disputed,unknown,total'];
const results=['date,county,holderStatus,route,break,shared,root,sourceBefore,sourceNow,sourceAfter,shareBefore,shareNow,shareAfter,anchors,supportingCounties,holders,supportingHolders'];
const touched=new Set();
const routes=['date,county,kind,actualPath,recordedPath,root,recordedEnd,rootHolder,endHolder'];
const bounds=['date,county,candidate,otherCrowns,before,beforeRoot,after,afterRoot,decision,changedTitle'];
const ledger=['date,county,method,root,previousRoot,segments,tenureFrom,tenureTo,duke,king,relationship,ancestry,transfers'];
const switches=['date,county,side,estimate,oldCrown,newCrown,before,after,day,annualYear,priorExtent,lastOtherYear,lastOtherExtent,newExtent,checkedFrom,checkedTo,firstNewTerm'];
const checks=['date,county,root,polity,houseIds,refCounties,refHolders,anchor,anchorDate,from,to,extentCount,minShare,internal'];
summary.periods={total:0,sparse:0,prior:0,byTitle:{}};
function verifyPeriod(date,c,r){
  const {best}=c.history,{anchor,houses,prior}=r.period;
  const rule=periods.get(best.label[1]),sample=c.review.sample;
  assert.ok(rule&&rule.title===r.root&&rule.polity===best.polity&&!r.shared);
  const sparse=sparseReference(sample);
  if(sparse)assert.ok(r.boundary.confirmed&&anchor);
  if(prior)assert.equal(anchor.side,'before');
  const from=anchor?.from??r.crown[0].from,to=anchor?.to??r.crown.at(-1).to;
  verifyTerms(r.root,from,to);
  for(const term of titleTerms(db,r.root)){
    if(term.status!=='active'||term.to<from||term.from>to)continue;
    if(rule.houses)assert.ok(rule.houses.includes(db.people[term.id].house));
    const other=rulerIndex(db).byPerson.get(term.id).filter(t=>t.status==='active'&&
      t.key!==r.root&&rank(t.key)>=rank(r.root)&&t.from<=Math.min(term.to,to)&&t.to>=Math.max(term.from,from));
    assert.equal(other.length,0);
  }
  if(anchor){
    assert.equal(endpoint(db,c.k,anchor.date).root,r.root);
    assert.ok(anchor.side==='before'?anchor.date<date:anchor.date>date);
    let min=1;
    const ids=new Set();
    for(let y=yearOf(from);y<=yearOf(to);y++){
      const m=historicalMatch(db.context,c.k,y);
      assert.ok(m?.strong&&m.best.polity===best.polity&&m.best.label[1]===best.label[1]);
      min=Math.min(min,m.best.share);ids.add(m.best.id);
    }
    assert.equal(anchor.extents,ids.size);assert.equal(anchor.minShare,min);
  }
  if(prior)for(const [i,k] of r.path.slice(0,-1).entries()){
    const title=db.titles[k];
    const days=title.events.map(e=>e[0]).filter(d=>from<d&&d<=to);
    for(const d of new Set([from,...days])){
      const row=stateAt(title,d);
      assert.ok(row.holder&&row.liege===r.path[i+1]);
    }
  }
  const totals=summary.periods;
  totals.total++;totals.sparse+=Number(sparse);totals.prior+=Number(prior);
  totals.byTitle[r.root]=(totals.byTitle[r.root]||0)+1;
  checks.push([iso(date),c.k,r.root,best.polity,houses.join('|'),sample?.total??0,sample?.holders??0,
    anchor?.side,anchor&&iso(anchor.date),iso(from),iso(to),anchor?.extents,anchor?.minShare,
    Number(r.recovery?.kind==='internal')].join(','));
}
summary.recovery={internal:0,kin:0,transition:0};
summary.transitions={before:0,after:0};
const ancestry=({ids,pivot})=>ids.map((id,i)=>(i===0?'':i<=pivot?'>':'<')+id).join('');
function verifyTerms(key,from,to){
  let day=from;
  for(const term of titleTerms(db,key)){
    if(term.status!=='active'||term.to<day)continue;
    assert.ok(term.from<=day&&term.to>=day);
    if(term.to>=to)return;
    day=nextDay(term.to);
  }
  assert.fail('Uncovered term in '+key+' on '+iso(day));
}
function verifyGap(date,c,r){
  const {kind,segments,from,to,terms}=r.recovery;
  const {before,after,target,peers,confirmed}=r.boundary;
  const early=kind==='transition'&&r.recovery.side==='before';
  assert.ok(!r.shared&&!peers.length&&before.root&&after.root);
  assert.equal(early?before.root:after.root,target);
  assert.equal(confirmed,kind==='internal');
  assert.ok(segments.length>1&&segments[0].from===before.date&&segments.at(-1).to===after.date);
  assert.ok(from<=date&&to>=date&&(from<=before.date||to>=after.date));
  verifyTerms(target,from,to);
  const a=kind==='internal'?Math.min(from,before.date):from;
  const b=early?(r.recovery.turn-1)*10000+1231:Math.max(to,after.date);
  for(let y=yearOf(a);y<=yearOf(b);y++){
    const match=historicalMatch(db.context,c.k,y);
    assert.ok(match.strong&&match.best.polity===c.history.best.polity);
  }
  for(const [i,s] of segments.entries()){
    if(i)assert.equal(nextDay(segments[i-1].to),s.from);
    assert.equal(s.path.at(-1),i?after.root:before.root);
    assert.equal(s.path[0],c.k);
    for(const [j,key] of s.path.slice(0,-1).entries()){
      const title=db.titles[key];
      for(const day of new Set([s.from,...title.events.map(e=>e[0]).filter(d=>d>s.from&&d<=s.to)])){
        const row=stateAt(title,day);
        assert.ok(row.holder&&row.liege===s.path[j+1]&&rank(row.liege)>rank(key));
      }
    }
  }
  if(kind==='transition'){
    const {side,day,turn,prior,later,preceding,next}=r.recovery;
    assert.equal(c.r.status,'dead');
    assert.ok(before.root!==after.root&&segments.length===2&&day===segments[1].from);
    assert.equal(prior.id,historicalMatch(db.context,c.k,yearOf(before.date)).best.id);
    assert.equal(later.id,historicalMatch(db.context,c.k,yearOf(after.date)).best.id);
    assert.notEqual(prior.polity,later.polity);
    const first=historicalMatch(db.context,c.k,turn);
    assert.ok(first.strong&&first.best.polity===later.polity);
    for(let y=yearOf(before.date);y<turn;y++){
      const hit=historicalMatch(db.context,c.k,y);
      assert.ok(!hit?.strong||hit.best.polity!==later.polity);
    }
    if(early){
      assert.equal(turn,yearOf(day));
      assert.ok(yearOf(date)+1<turn&&from===before.date&&nextDay(to)===day);
      assert.equal(stateAt(db.titles[target],day).holder,'');
      assert.ok(next>=day&&next<=after.date);
    }else{
      assert.ok(from===Math.max(day,turn*10000+101)&&to===after.date);
      assert.ok((yearOf(date)-1)*10000+101>=from&&(yearOf(date)+1)*10000+1231<=to);
      verifyTerms(before.root,before.date,previousDay(from));
      verifyTerms(after.root,Math.min(day,turn*10000+101),after.date);
    }
    summary.transitions[side]++;
    switches.push([iso(date),c.k,side,target,before.root,after.root,iso(before.date),iso(after.date),
      iso(day),turn,prior.id,preceding.year,preceding.hit.id,first.best.id,iso(from),iso(to),next&&iso(next)].join(','));
  }
  if(kind==='kin'||early){
    verifyTerms(r.path[1],from,to);
    if(!early)assert.ok(segments.length===2&&segments[1].from<=from&&to>=after.date);
    assert.ok(terms[0].from===from&&terms.at(-1).to===to);
    assert.ok(terms.some(t=>t.duke!==t.king||t.transfers.length));
    for(const [i,t] of terms.entries()){
      if(i)assert.equal(nextDay(terms[i-1].to),t.from);
      assert.equal(t.relation.ids[0],t.duke);
      assert.equal(t.relation.ids.at(-1),t.king);
      for(const role of ['duke','king']){
        const handover=t.transfers.find(e=>e.role===role);
        if(!i||terms[i-1][role]===t[role])assert.ok(!handover);
        else{
          assert.equal(handover.link.ids[0],terms[i-1][role]);
          assert.equal(handover.link.ids.at(-1),t[role]);
        }
      }
      for(const [title,id] of [[r.path[1],t.duke],[target,t.king]]){
        assert.equal(stateAt(db.titles[title],t.from).holder,id);
        assert.ok(db.people[id].birth<=t.from&&db.people[id].death>t.to);
      }
      for(const {ids,pivot} of [t.relation,...t.transfers.map(e=>e.link)]){
        assert.ok(pivot<=2&&ids.length-pivot<=3);
        for(let j=1;j<ids.length;j++){
          const [kid,parent]=j<=pivot?[ids[j-1],ids[j]]:[ids[j],ids[j-1]];
          assert.ok([db.people[kid].father,db.people[kid].mother].includes(parent));
        }
      }
    }
  }
  summary.recovery[kind]++;
  const paths=segments.map(s=>iso(s.from)+'/'+s.path.join('>')).join('|');
  for(const t of terms||[{from,to}]){
    ledger.push([iso(date),c.k,kind,target,before.root,paths,iso(t.from),iso(t.to),t.duke,t.king,
      t.relation?.kind,t.relation&&ancestry(t.relation),t.transfers?.map(e=>e.role+'/'+ancestry(e.link)).join('|')].join(','));
  }
}
summary.routes={joint:0,detour:0};
summary.boundaries={continued:0,boundary:0,rerouted:0,transition:0,periodAnchor:0,periodPrior:0};
const dates=new Set([...Array.from({length:312},(_,i)=>(867+i)*10000+101),...starts]);
for(const date of [...dates].sort((a,b)=>a-b)){
  const state=snapshot(db,date),check=continuityCheck(db,state);
  const stat={date:iso(date),traced:0,aligned:0,continued:0,shared:0,bridged:0,disputed:0,unknown:0};
  const annual=date%10000===101;
  summary.dates++;
  for(const c of state.counties){
    const r=check(c);
    const pair=c.root&&compareRoutes(state,c);
    if(pair&&annual){
      assert.equal(state.rows[pair.via].holder,state.rows[pair.extra].holder);
      assert.notEqual(pair.recorded,c.root);
      const holder=state.rows[c.root].holder,other=state.rows[pair.recorded].holder;
      assert.equal(pair.kind==='joint',holder===other);
      summary.routes[pair.kind]++;
      routes.push([iso(date),c.k,pair.kind,c.path.join('>'),pair.direct.join('>'),c.root,pair.recorded,holder,other].join(','));
    }
    if(r.boundary){
      const {target,peers,before,after}=r.boundary;
      const result=r.reason||r.kind;
      if(before)assert.ok(before.date<date);
      if(after)assert.ok(after.date>date);
      if(r.recovery)verifyGap(date,c,r);
      else if(result==='continued')assert.ok(before?.root===target&&after?.root===target);
      summary.boundaries[result]++;
      bounds.push([iso(date),c.k,target,peers.join('|'),before&&iso(before.date),before?.root,
        after&&iso(after.date),after?.root,result,r.failed].join(','));
    }
    stat[r.kind]++;
    if(c.root||c.review.root)assert.equal(r.root,c.root||c.review.root);
    if(c.review.status==='disputed')assert.equal(r.kind,'disputed');
    if(annual&&r.reason)summary.blocked[r.reason]=(summary.blocked[r.reason]||0)+1;
    if(r.kind!=='continued')continue;
    assert.ok(!c.root&&!c.review.root&&!c.conflict&&!starts.includes(date));
    assert.ok(annual&&state.rows[r.root].status==='alive'&&r.rows.length===3);
    for(const [i,key] of r.path.entries()){
      if(i)assert.equal(state.rows[r.path[i-1]].liege,key);
      if(i)assert.ok(rank(key)>rank(r.path[i-1]));
    }
    for(const {hit,accepted} of r.rows){
      assert.ok(accepted&&hit.polity===c.history.best.polity&&hit.share>=db.context.minShare);
    }
    assert.equal(r.root,c.indirect||c.bridge?.root);
    if(r.period)verifyPeriod(date,c,r);
    if(r.shared){
      stat.shared++;
      assert.equal(state.rows[r.path.at(-1)].holder,state.rows[r.root].holder);
    }else assert.equal(r.path.at(-1),r.root);
    if(c.bridge)stat.bridged++;
    if(c.r.status!=='alive')summary.countyGaps++;
    const sample=c.review.sample;
    if(!sample){assert.ok(r.boundary?.confirmed||['kin','transition'].includes(r.recovery?.kind));summary.noAnchors++;}
    if(new Set(r.rows.map(x=>x.hit.id)).size===1)summary.oneExtent++;
    summary.byRealm[r.root]=(summary.byRealm[r.root]||0)+1;
    touched.add(c.k);
    results.push([iso(date),c.k,c.r.status,r.path.join('>'),c.bridge?.gap||'',Number(r.shared),r.root,
      ...r.rows.map(r=>r.hit.id),...r.rows.map(r=>r.hit.share),sample?.total??0,sample?.votes??0,
      sample?.holders??0,sample?.supporting??0].join(','));
  }
  assert.equal(stat.traced,state.counts.resolved);
  assert.equal(stat.aligned,state.counts.aligned);
  assert.equal(stat.disputed,state.counts.disputed);
  assert.equal(stat.traced+stat.aligned+stat.continued+stat.unknown+stat.disputed,db.features.length);
  if(starts.includes(date)){
    assert.equal(stat.continued+stat.aligned+stat.disputed,0);
    summary.bookmarks.push(stat);
  }
  if(annual){
    years.push([...Object.values(stat),db.features.length].join(','));
    summary.years++;
    for(const [k,n] of Object.entries(stat))if(k!=='date')summary[k]+=n;
  }
}
summary.distinctCounties=touched.size;
assert.equal(summary.continued,results.length-1);
assert.equal(summary.recovery.transition,switches.length-1);
for(const [name,rows] of [['continuity-years',years],['continuity',results],['crown-paths',routes],
  ['boundaries',bounds],['lineage',ledger],['transitions',switches],['periods',checks]]){
  writeFileSync(new URL(name+'.csv',out),'\uFEFF'+rows.join('\r\n')+'\r\n');
}
writeFileSync(new URL('continuity-summary.json',out),JSON.stringify(summary,null,2)+'\n');
console.log(summary);
