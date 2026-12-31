// Count a county-day only once even when multiple masks or lengths
// restore it. Read only the local CSVs produced by the coverage scripts.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {periods} from '../src/realm-periods.js';

const out=new URL('../.local-ck3/reports/',import.meta.url);
const read=name=>readFileSync(new URL(name,out),'utf8').trim();
const meta=JSON.parse(read('continuity-summary.json'));
const tally=()=>({proposed:0,wrong:0});
const titles=[...periods.values()].map(p=>p.title);
const unique=new Map(),runs={};
for(const file of ['continuity-check','interval-check','interval-counties']){
  const info=JSON.parse(read(file+'.json'));
  assert.equal(info.version,meta.version);
  const full=file==='continuity-check';
  const [header,...lines]=read(file+'.csv').split(/\r?\n/);
  assert.equal(header,full?'date,mask,county,liege,original,proposed,shared,match':
    'length,date,county,original,proposal,decision,match,previous,next,recovery');
  for(const line of lines){
    const cols=line.split(',');
    if(!full&&cols[5]!=='continued')continue;
    const [date,mask,county,,original,proposed]=full?cols:
      [cols[1],file+'/'+cols[0],cols[2],null,cols[3],cols[4]];
    if(!titles.includes(proposed))continue;
    const stat=(runs[mask]??={})[proposed]??=tally();
    stat.proposed++;stat.wrong+=Number(proposed!==original);
    const key=county+'/'+date;
    if(!unique.has(key))unique.set(key,{county,date,original,proposals:new Set(),masks:[]});
    const item=unique.get(key);
    assert.equal(item.original,original);
    assert.ok(!item.masks.includes(mask));
    item.masks.push(mask);
    item.proposals.add(proposed);
  }
  for(const test of full?['county','paired','blackout']:info.tests){
    const mask=full?test:file+'/'+test.length;
    const entries=runs[mask]??={};
    for(const title of titles){
      const result=full?info[test].byRealm[title]:test.realms[title]?.after;
      const count=entries[title]??=tally();
      assert.equal(count.proposed,result?.proposed??0);
      assert.equal(count.wrong,result?(full?result.proposed-result.matched:result.wrong):0);
    }
  }
}

const summary={version:meta.version,runs,observations:0,distinct:unique.size,
  counties:new Set([...unique.values()].map(x=>x.county)).size,wrong:0,byTitle:{}};
const rows=['date,county,original,proposals,masks'];
for(const item of unique.values()){
  const {date,county,original,proposals,masks}=item;
  const wrong=Number(proposals.size!==1||!proposals.has(original));
  summary.observations+=masks.length;summary.wrong+=wrong;
  for(const key of proposals){
    const stat=summary.byTitle[key]??=tally();
    stat.proposed++;stat.wrong+=Number(key!==original);
  }
  rows.push([date,county,original,[...proposals].join('|'),masks.join('|')].join(','));
}
writeFileSync(new URL('period-check.csv',out),'\uFEFF'+rows.join('\r\n')+'\r\n');
writeFileSync(new URL('period-check.json',out),JSON.stringify(summary,null,2)+'\n');
const {runs:_,...result}=summary;
console.log(result);
