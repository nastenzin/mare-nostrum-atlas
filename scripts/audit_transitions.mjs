// Summarise the two interval runs together. Duplicate county-days across
// mask lengths and title levels must not inflate the size of the test.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const out=new URL('../.local-ck3/reports/',import.meta.url);
const read=name=>readFileSync(new URL(name,out),'utf8').trim();
const config=JSON.parse(read('continuity-summary.json'));
const ids=new Map(),results={version:config.version,runs:[],observations:0};
for(const name of ['interval-counties','interval-check']){
  const summary=JSON.parse(read(name+'.json'));
  assert.equal(summary.version,results.version);
  assert.equal(summary.countyOnly,name==='interval-counties');
  const [header,...data]=read(name+'.csv').split(/\r?\n/);
  assert.equal(header,'length,date,county,original,proposal,decision,match,previous,next,recovery');
  const totals=new Map(summary.tests.map(t=>[t.length,{mask:name,length:t.length,proposed:0,wrong:0}]));
  for(const row of data){
    const [length,date,county,original,proposal,decision,match,previous,next,method]=row.split(',');
    if(!['transitionBefore','transitionAfter'].includes(method))continue;
    const total=totals.get(+length);
    const test=name+'/'+length;
    assert.equal(decision,'continued');
    assert.ok(previous&&next&&next!==previous);
    assert.equal(proposal,method==='transitionBefore'?previous:next);
    assert.equal(match==='1',original===proposal);
    total.proposed++;
    total.wrong+=Number(proposal!==original);
    const key=county+'/'+date;
    if(!ids.has(key))ids.set(key,{date,county,original,proposals:new Set(),tests:[]});
    const item=ids.get(key);
    assert.equal(item.original,original);
    assert.ok(!item.tests.includes(test));
    item.proposals.add(proposal);
    item.tests.push(test);
  }
  for(const t of summary.tests){
    const total=totals.get(t.length);
    for(const field of ['proposed','wrong']){
      assert.equal(total[field],t.transitionBefore[field]+t.transitionAfter[field]);
      assert.equal(t.after[field],t.fixedPath[field]+t.kin[field]+t.internal[field]+total[field]);
    }
    results.observations+=total.proposed;
    results.runs.push(total);
  }
}
const unique=[...ids.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.county.localeCompare(b.county));
results.counties=new Set(unique.map(x=>x.county)).size;
results.distinct=unique.length;
results.duplicates=results.observations-unique.length;
results.disagreements=unique.filter(x=>x.proposals.size!==1||!x.proposals.has(x.original)).length;
const rows=['date,county,original,proposals,tests',...unique.map(x=>
  [x.date,x.county,x.original,[...x.proposals].join('|'),x.tests.join('|')].join(','))];
writeFileSync(new URL('transition-check.csv',out),'\uFEFF'+rows.join('\r\n')+'\r\n');
writeFileSync(new URL('transition-check.json',out),JSON.stringify(results,null,2)+'\n');
console.log(results);
