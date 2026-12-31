// Withhold nonzero title assignments in memory. Keep all liege, name
// and explicit vacancy events. Compare only *additional* proposals with
// the original traced root. These are reconstruction tests, not accuracy
// against a historical ground truth.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {rank,iso,snapshot} from '../src/realms.js';
import {continuityCheck} from '../src/continuity.js';

const local=new URL('../.local-ck3/',import.meta.url);
const out=new URL('reports/',local);
mkdirSync(out,{recursive:true});
const db=JSON.parse(gunzipSync(readFileSync(new URL('atlas.json.gz',local))));
const sentinel='__continuity_withheld__';
assert.ok(!db.people[sentinel]);
const people={...db.people,[sentinel]:{birth:7400101,death:8000101}};
const folds=4;
const totals={version:db.meta.version,folds,years:0};
const rows=['date,mask,county,liege,original,proposed,shared,match'];
const withheld=new Map();
function hide(key){
  if(!withheld.has(key)){
    const t=db.titles[key];
    withheld.set(key,{...t,events:t.events.map(e=>e[1]==='holder'&&e[2]!=='0'?
      [e[0],'holder',sentinel,'withheld']:e)});
  }
  return withheld.get(key);
}
const tally=()=>({proposed:0,matched:0});
for(const mode of ['county','paired','blackout']){
  totals[mode]={eligible:0,...tally(),shared:tally(),byRealm:{},withheld:tally()};
}
// A stress case for regions with no county anchors. Clear every local
// county and duchy assignment at once, including titles outside the map.
const erased={...db.titles};
for(const key of Object.keys(erased))if([1,2].includes(rank(key)))erased[key]=hide(key);
for(let y=868;y<=1177;y++){
  const date=y*10000+101,original=snapshot(db,date);
  totals.years++;
  // Assign counties with the same direct superior to the same fold.
  const eligible=original.counties.filter(c=>c.root&&rank(c.r.liege)>=2);
  const keys=[...new Set(eligible.map(c=>c.r.liege))].sort();
  for(let i=0;i<folds;i++){
    const group=new Set(keys.filter((_,j)=>j%folds===i));
    for(const mode of i===0?['county','paired','blackout']:['county','paired']){
      const blackout=mode==='blackout';
      const stats=totals[mode],titles=blackout?erased:{...db.titles};
      const refs=blackout?eligible:eligible.filter(c=>group.has(c.r.liege)&&(mode==='county'||
        rank(c.r.liege)===2&&original.rows[c.r.liege]?.status==='alive'));
      stats.eligible+=refs.length;
      if(!refs.length)continue;
      if(!blackout)for(const c of refs){
        titles[c.k]=hide(c.k);
        if(mode==='paired')titles[c.r.liege]=hide(c.r.liege);
      }
      const masked={...db,people,titles};
      const s=snapshot(masked,date),check=continuityCheck(masked,s);
      if(blackout)assert.equal(s.counts.resolved,0);
      const counties=new Map(s.counties.map(c=>[c.k,c]));
      for(const ref of refs){
        const c=counties.get(ref.k);
        assert.equal(c.r.status,'dead');
        const r=check(c);
        if(r.reason==='boundary'||r.reason==='rerouted'){
          stats.withheld.proposed++;
          stats.withheld.matched+=Number(r.boundary.target===ref.root);
        }
        if(r.kind!=='continued')continue;
        if(blackout)assert.ok(!c.review.sample);
        assert.ok(!c.review.root&&!c.root);
        if(mode==='paired')assert.equal(c.bridge?.gap,c.r.liege);
        const match=Number(r.root===ref.root);
        const realm=stats.byRealm[r.root]??=tally();
        for(const a of [stats,realm,...(r.shared?[stats.shared]:[])]){
          a.proposed++;
          a.matched+=match;
        }
        rows.push([iso(date),mode,c.k,c.r.liege,ref.root,r.root,Number(r.shared),match].join(','));
      }
    }
  }
}
assert.equal(rows.length-1,totals.county.proposed+totals.paired.proposed+totals.blackout.proposed);
writeFileSync(new URL('continuity-check.csv',out),'\uFEFF'+rows.join('\r\n')+'\r\n');
writeFileSync(new URL('continuity-check.json',out),JSON.stringify(totals,null,2)+'\n');
for(const [key,stats] of Object.entries(totals))if(stats.byRealm){
  const {eligible,proposed,matched,withheld}=stats;
  console.log(key,{eligible,proposed,matched,withheld});
}
