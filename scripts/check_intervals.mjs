// Mask a finite interval of county and duchy history. Only the data
// outside the gap may inform its two boundary readings. Real changes
// of liege and explicit vacancies remain available in both runs.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {iso,rank,snapshot,stateAt} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';
import {periods} from '../src/realm-periods.js';

const local=new URL('../.local-ck3/',import.meta.url);
const out=new URL('reports/',local);
mkdirSync(out,{recursive:true});
const db=JSON.parse(gunzipSync(readFileSync(new URL('atlas.json.gz',local))));
const sentinel='__interval_withheld__';
assert.ok(!db.people[sentinel]);
const people={...db.people,[sentinel]:{birth:7400101,death:8000101}};
// Repeat with the duchies left visible so that a kinship test has
// recorded overlapping tenures to work with.
const countyOnly=process.argv.includes('--counties');
const low=Object.keys(db.titles).filter(k=>rank(k)===1||!countyOnly&&rank(k)===2);

function redact(t,from,until){
  const events=[];
  let h='',entered=false,restored=false;
  function enter(){
    if(h)events.push([from,'holder',sentinel,'test']);
    entered=true;
  }
  function restore(){
    if(h)events.push([until,'holder',h,'test']);
    restored=true;
  }
  for(const e of t.events){
    const [day,field,id]=e;
    if(day>=from&&!entered)enter();
    if(day>=until&&!restored)restore();
    if(field==='holder')h=id==='0'?'':id;
    events.push(entered&&!restored&&field==='holder'&&h?[day,field,sentinel,'test']:e);
  }
  if(!restored&&h){
    if(!entered)enter();
    restore();
  }
  return {...t,events};
}

const tally=()=>({proposed:0,wrong:0});
const stats=()=>({before:tally(),fixedPath:tally(),internal:tally(),kin:tally(),
  transitionBefore:tally(),transitionAfter:tally(),after:tally()});
const results={version:db.meta.version,countyOnly,tests:[]};
const addedTitles=new Set([...periods.values()].map(p=>p.title));
// A separate trial keeps regional witnesses and finite gaps together.
// Rotate one of four groups of direct lieges each April, masking only
// their counties. Use a different interval length from the July tests.
function checkRegional(){
  const summary={version:db.meta.version,dates:0,eligible:0,...tally(),byTitle:{}};
  const rows=['date,county,liege,original,proposal,matched,anchor'];
  for(let year=872;year<=1173;year++){
    const date=year*10000+401,from=(year-4)*10000+101,until=(year+5)*10000+101;
    const ref=snapshot(db,date),titles={...db.titles};
    const groups=[...new Set(ref.counties.map(c=>c.r.liege).filter(k=>rank(k)>=2))].sort();
    const selected=new Set(groups.filter((_,i)=>i%4===year%4));
    for(const c of ref.counties){
      if(!selected.has(c.r.liege))continue;
      titles[c.k]=redact(db.titles[c.k],from,until);
      assert.equal(stateAt(titles[c.k],until).holder,stateAt(db.titles[c.k],until).holder);
    }
    const masked={...db,titles,people},s=snapshot(masked,date),check=continuityCheck(masked,s);
    summary.dates++;
    for(const [i,c] of s.counties.entries()){
      const truth=ref.counties[i].root;
      if(!truth||!selected.has(c.r.liege))continue;
      assert.equal(c.r.holder,sentinel);
      summary.eligible++;
      const r=check(c);
      if(!r.period)continue;
      const anchor=r.period.anchor;
      if(anchor)assert.ok(anchor.date<from||anchor.date>=until);
      for(const stats of [summary,summary.byTitle[r.root]??=tally()]){
        stats.proposed++;stats.wrong+=Number(truth!==r.root);
      }
      rows.push([iso(date),c.k,c.r.liege,truth,r.root,Number(truth===r.root),anchor&&iso(anchor.date)].join(','));
    }
  }
  writeFileSync(new URL('period-regional.csv',out),'\uFEFF'+rows.join('\r\n')+'\r\n');
  writeFileSync(new URL('period-regional.json',out),JSON.stringify(summary,null,2)+'\n');
  console.log(summary);
}
function checkFullIntervals(){
  const data=['length,date,county,original,proposal,decision,match,previous,next,recovery'];
  // July dates were not used to select the January review thresholds.
  for(const radius of [1,15]){
    const t={length:radius*2+1,dates:0,eligible:0,...stats(),realms:{}};
    for(let year=868+radius;year<=1177-radius;year++){
      const date=year*10000+701,from=(year-radius)*10000+101,until=(year+radius+1)*10000+101;
      const ref=snapshot(db,date),titles={...db.titles};
      for(const key of low){
        titles[key]=redact(db.titles[key],from,until);
        const restored=stateAt(titles[key],until);
        assert.equal(restored.holder,stateAt(db.titles[key],until).holder);
      }
      const masked={...db,titles,people},s=snapshot(masked,date),check=continuityCheck(masked,s);
      assert.equal(s.counts.alive,0);
      t.dates++;
      for(const [i,c] of s.counties.entries()){
        const truth=ref.counties[i].root;
        if(!truth||rank(c.r.liege)<2)continue;
        t.eligible++;
        const r=check(c);
        if(!r.boundary)continue;
        const key=r.boundary.target,wrong=Number(key!==truth);
        assert.ok(!c.review.sample);
        const area=t.realms[key]??=stats();
        const method=r.recovery?.kind==='transition'?
          (r.recovery.side==='before'?'transitionBefore':'transitionAfter'):r.recovery?.kind;
        for(const v of [t,area]){
          // Keep the original pre-boundary comparison on its original titles.
          if(key!=='k_magyar'&&!addedTitles.has(key)){v.before.proposed++;v.before.wrong+=wrong;}
          if(r.kind==='continued'){
            assert.equal(r.root,key);
            assert.ok(r.boundary.before.date<from&&r.boundary.after.date>=until);
            const branch=v[method||'fixedPath'];
            branch.proposed++;branch.wrong+=wrong;
            v.after.proposed++;v.after.wrong+=wrong;
          }
        }
        data.push([t.length,iso(date),c.k,truth,key,r.reason||r.kind,1-wrong,
          r.boundary.before?.root,r.boundary.after?.root,method].join(','));
      }
    }
    results.tests.push(t);
    const {realms,...totals}=t;
    console.log(totals);
  }
  const base=countyOnly?'interval-counties':'interval-check';
  writeFileSync(new URL(base+'.csv',out),'\uFEFF'+data.join('\r\n')+'\r\n');
  writeFileSync(new URL(base+'.json',out),JSON.stringify(results,null,2)+'\n');
}

if(process.argv.includes('--regional'))checkRegional();
else checkFullIntervals();
