// Stress-test the one-gap rule against paths recoverable in the original
// snapshot. Mask entire duchies together so their vassals cannot serve as
// unmodified reference counties for one another. No input files are edited.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {dirname,join} from 'node:path';
import {iso,rank,snapshot,starts} from '../src/realms.js';

const input=process.argv[2]||'.local-ck3/atlas.json.gz';
const db=JSON.parse(gunzipSync(readFileSync(input)));
const out=join(dirname(input),'reports');
mkdirSync(out,{recursive:true});
const withheld='__withheld_duke__';
assert.ok(!db.people[withheld]);
const log=['date,county,duchy,original,bridge,status,proposal,match'];
const totals={dates:0,folds:5,eligible:0,interrupted:0,bridged:0,bridgeMatches:0,aligned:0,matches:0,disputed:0};
for(let y=867;y<=1178;y++){
  const date=y*10000+101;
  if(starts.includes(date))continue;
  const original=snapshot(db,date);
  totals.dates++;
  const eligible=original.counties.filter(c=>{
    const duke=original.rows[c.r.liege];
    return c.root&&rank(c.r.liege)===2&&duke?.status==='alive'&&rank(duke.liege)>2;
  });
  totals.eligible+=eligible.length;
  const duchies=[...new Set(eligible.map(c=>c.r.liege))].sort();
  const people={...db.people,[withheld]:{birth:(y-40)*10000+101,death:date}};
  for(let fold=0;fold<totals.folds;fold++){
    const group=new Set(duchies.filter((_,i)=>i%totals.folds===fold));
    if(!group.size)continue;
    const titles={...db.titles};
    for(const key of group){
      const title=db.titles[key];
      titles[key]={...title,events:[[0,'holder',withheld,'mask'],...title.events.filter(e=>e[1]!=='holder')]};
    }
    const masked=snapshot({...db,titles,people},date);
    const byKey=new Map(masked.counties.map(c=>[c.k,c]));
    for(const ref of eligible){
      if(!group.has(ref.r.liege))continue;
      const c=byKey.get(ref.k);
      if(c.root)continue;
      totals.interrupted++;
      if(c.bridge?.gap!==ref.r.liege)continue;
      totals.bridged++;
      if(c.bridge.root===ref.root)totals.bridgeMatches++;
      const {status,root}=c.review;
      if(status==='aligned'){
        totals.aligned++;
        assert.equal(root,c.bridge.root);
        if(root===ref.root)totals.matches++;
      }
      if(status==='disputed')totals.disputed++;
      log.push([iso(date),ref.k,c.bridge.gap,ref.root,c.bridge.root,status,root,root?Number(root===ref.root):''].join(','));
    }
  }
}
assert.equal(totals.bridged,log.length-1);
writeFileSync(join(out,'gap-check.csv'),'\uFEFF'+log.join('\r\n')+'\r\n');
writeFileSync(join(out,'gap-summary.json'),JSON.stringify(totals,null,2)+'\n');
console.log(totals);
