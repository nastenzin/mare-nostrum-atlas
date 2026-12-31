import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {iso,rank,snapshot,starts} from '../src/realms.js';
import {bookmarkReview} from '../src/bookmarks.js';

const input=process.argv[2]||'.local-ck3/atlas.json.gz';
const db=JSON.parse(gunzipSync(readFileSync(input)));
const dir=join(dirname(input),'reports');
assert.deepEqual(db.meta.starts,starts);
const ledger=[],summary=[],trials=[];
const day=n=>n?iso(n):'';

// Withhold one external liege from every path that traverses it, including
// the paths of peers. Keep the original county assignments and order of
// co-held titles fixed. This tests path recovery, not historical accuracy.
function stressTest(s){
  const targets=new Map();
  for(const c of s.counties){
    if(!c.root)continue;
    const i=c.path.findIndex(k=>s.rows[k].holder!==c.r.holder);
    if(i<1||rank(c.path[i-1])!==1||rank(c.path[i])<=1)continue;
    const gap=c.path[i];
    if(!targets.has(gap))targets.set(gap,[]);
    targets.get(gap).push(c);
  }
  const counts={titles:targets.size,eligible:0,proposed:0,matched:0};
  for(const [gap,group] of targets){
    const rows=Object.create(s.rows);
    rows[gap]={holder:'',holderDate:s.date,status:'empty'};
    const masked=new Map();
    const counties=s.counties.map(c=>{
      const i=c.path.indexOf(gap);
      if(i<0)return c;
      const cut={k:c.k,r:c.r,path:c.path.slice(0,i+1),issue:'broken'};
      masked.set(c.k,cut);
      return cut;
    });
    const decide=bookmarkReview({date:s.date,rows,counties});
    for(const c of group){
      const r=decide(masked.get(c.k));
      const proposed=r.kind==='parallel';
      const match=proposed&&r.key===c.root;
      assert.ok(!r.links.some(x=>x.root&&x.path.includes(gap)));
      counts.eligible++;
      if(proposed)counts.proposed++;
      if(match)counts.matched++;
      trials.push({date:iso(s.date),county:c.k,hidden:gap,original:c.root,
        candidate:proposed?r.key:'',outcome:!proposed?'abstain':match?'match':'different'});
    }
  }
  return counts;
}

for(const date of starts){
  const s=snapshot(db,date);
  const roots=s.counties.map(c=>[c.root,c.path.slice()]);
  const review=bookmarkReview(s);
  const counts={traced:0,parallel:0,partial:0,unknown:0};
  const gaps={},causes={},conflicts=[];
  for(const c of s.counties){
    const r=review(c);
    counts[r.kind]++;
    assert.equal(r.kind==='traced',!!c.root);
    if(!c.root){
      const name=r.gap||'unsupported';
      gaps[name]=(gaps[name]||0)+1;
      causes[r.cause]=(causes[r.cause]||0)+1;
      if(r.conflict)conflicts.push(c.k);
      if(r.kind==='parallel')assert.ok(r.links.length&&r.links.every(x=>x.root===r.key));
      if(r.kind==='partial')assert.equal(r.key,r.last);
      if(r.kind==='unknown')assert.ok(!r.key);
    }
    const last=s.rows[r.last],gap=s.rows[r.gap];
    ledger.push({
      version:db.meta.version,date:iso(date),county:c.k,holder:c.r.holder,original:c.root,
      path:c.path.join('>'),kind:r.kind,cause:r.cause,last:r.last,last_holder:last?.holder,
      linked:day(last?.liegeDate),gap:r.gap,vacated:day(gap?.holderDate),
      candidate:r.kind==='parallel'?r.key:'',local:r.kind==='partial'?r.key:'',
      conflict:r.conflict?1:0,via:r.links?.map(x=>x.path.join('>')).join('|')
    });
  }
  const stress=stressTest(s);
  assert.deepEqual(s.counties.map(c=>[c.root,c.path]),roots);
  assert.equal(counts.traced,s.counts.resolved);
  assert.equal(Object.values(counts).reduce((a,b)=>a+b),s.counties.length);
  summary.push({date:iso(date),counts,gaps,causes,conflicts,stress});
  console.log(iso(date),counts,'conflicts',conflicts.length,'masked paths',stress);
}
function csv(file,rows){
  const keys=Object.keys(rows[0]);
  const escape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const lines=rows.map(row=>keys.map(k=>escape(row[k])).join(','));
  writeFileSync(join(dir,file),[keys.join(','),...lines].join('\r\n')+'\r\n');
}
mkdirSync(dir,{recursive:true});
csv('bookmark-review.csv',ledger);
if(trials.length)csv('bookmark-masked.csv',trials);
writeFileSync(join(dir,'bookmark-summary.json'),JSON.stringify({version:db.meta.version,summary},null,2)+'\n');
