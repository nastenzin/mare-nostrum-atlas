import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {gunzipSync,gzipSync} from 'node:zlib';
import {starts,iso,snapshot} from '../src/realms.js';
import {candidate,deathTransfers,life} from '../src/succession.js';

const refresh=process.argv.includes('--refresh');
const input=process.argv.slice(2).find(arg=>arg!=='--refresh')||'.local-ck3/atlas.json.gz';
const db=JSON.parse(gunzipSync(readFileSync(input)));
const out=join(dirname(input),'reports');
mkdirSync(out,{recursive:true});
assert.deepEqual(db.meta.starts,starts);
assert.equal(db.features.length,new Set(db.features.map(f=>f.id)).size);
assert.ok(db.features.length>0);
const code=v=>String(v??'').replace(/"/g,'""');
function csv(file,rows){
  const key=Object.keys(rows[0]);
  const lines=rows.map(r=>key.map(k=>'"'+code(r[k])+'"').join(','));
  writeFileSync(join(out,file),'\uFEFF'+[key.join(','),...lines].join('\r\n')+'\r\n');
}
const totals=[],realms=[],bookmarks=[],yearly=[],rollup=new Map();
const checks=[], supplements=[],reviews=[];
for(const f of db.features)rollup.set(f.id,{county:f.id,zh:db.names[f.id][0],en:db.names[f.id][1],
  alive:0,resolved:0,B:0,C:0,unknown:0,historical:0,aligned:0,disputed:0,longest_gap:0,from:null,to:null,run:0});
const samples=Array.from({length:312},(_,i)=>(867+i)*10000+101);
for(const date of [...new Set([...samples,...starts])].sort((a,b)=>a-b)){
  const s=snapshot(db,date),a=s.counts;
  assert.equal(a.total,a.alive+a.dead+a.unborn+a.empty+a.missing+a.undated);
  assert.equal(a.total,a.alive+a.B+a.C+a.unknown);
  assert.equal(a.alive,a.resolved+a.broken+a.cycle);
  assert.equal(a.record,a.total-a.empty);
  assert.equal(a.total,a.resolved+a.aligned+a.disputed+a.limited+a.reviewUnknown);
  if(starts.includes(date))assert.equal(a.historical+a.aligned+a.disputed+a.limited,0);
  else assert.equal(a.total,a.resolved+a.conflict+a.historical+a.weak+a.unmatched);
  const annual=date%10000===101;
  const row={date:iso(date),annual:+annual,bookmark:+starts.includes(date),...a};
  totals.push(row);
  if(annual)yearly.push(row);
  if(row.bookmark)for(const role of db.roster.filter(v=>v.date===date)){
    const title=s.rows[role.title];
    const result=!role.title||!role.id?'no_pair':!title?'outside_subset':
      title.holder!==role.id?'mismatch':title.status!=='alive'?'life_conflict':'match';
    checks.push({...role,date:row.date,holder:title?.holder,result});
  }
  const groups=new Map();
  for(const c of s.counties){
    const {k,r,root,possible,legal}=c;
    const a=r.status==='alive';
    if(root)assert.equal(s.rows[root].status,'alive');
    const kingdom=legal.find(key=>key.startsWith('k_'))||'none';
    if(!groups.has(kingdom))groups.set(kingdom,{date:row.date,kingdom,
      zh:db.names[kingdom]?.[0],en:db.names[kingdom]?.[1],total:0,alive:0,resolved:0,B:0,C:0,unknown:0,historical:0,aligned:0,disputed:0});
    const group=groups.get(kingdom),county=rollup.get(k);
    group.total++;
    for(const unit of (annual?[group,county]:[group])){
      unit[a?'alive':possible?.grade||'unknown']++;
      if(root)unit.resolved++;
      if(c.supplement)unit.historical++;
      if(['aligned','disputed'].includes(c.review.status))unit[c.review.status]++;
    }
    if(annual){
      const {status,sample,root:proposal}=c.review;
      if(status==='aligned'||status==='disputed'){
        assert.ok(!root&&!row.bookmark);
        if(status==='aligned'){
          assert.equal(s.rows[proposal].status,'alive');
          const votes=[c.indirect||c.bridge?.root,possible?.grade==='B'?c.familyRealm:null,sample?.root].filter(Boolean);
          assert.ok(votes.length>=2&&votes.every(k=>k===proposal)&&!c.conflict);
        }else assert.equal(proposal,undefined);
        reviews.push({date:row.date,county:k,zh:db.names[k][0],status,proposal,
          holder_status:r.status,recorded_liege:r.liege,liege_root:c.indirect,gap:c.bridge?.gap,
          bridge:c.bridge?.path.join(' / '),bridge_root:c.bridge?.root,
          lead:possible?.id,grade:possible?.grade,transfer:possible?.other,family:c.familyRoots.join(' / '),
          record:c.history?.best.id,share:c.history?.best.share,strong:+!!c.history?.strong,
          spatial:sample?.root,votes:sample?.votes,total:sample?.total,supporting:sample?.supporting,holders:sample?.holders});
      }
      if(c.supplement){
        const h=c.supplement;
        assert.ok(!root&&!c.conflict&&h.start<=date/10000&&h.end>=Math.floor(date/10000));
        supplements.push({date:row.date,county:k,zh:db.names[k][0],record:h.id,
          polity:h.label[0],name:h.label[1],start:h.start,end:h.end,share:h.share});
      }
      county.run=a?0:county.run+1;
      if(county.run>county.longest_gap){
        county.longest_gap=county.run;
        county.from=Math.floor(date/10000)-county.run+1;
        county.to=Math.floor(date/10000);
      }
    }
    if(row.bookmark)bookmarks.push({date:row.date,county:k,zh:db.names[k][0],en:db.names[k][1],
      holder:a?r.holder:'',person:a?db.people[r.holder].label[0]:'',status:r.status,
      since:r.holderDate?iso(r.holderDate):'',liege:r.liege,root,issue:c.issue,trace:c.path.join(' / '),
      legal:legal.join(' / '),source:r.holderSource});
  }
  realms.push(...groups.values());
}
assert.equal(yearly.length,312);
assert.equal(bookmarks.length,db.features.length*3);
csv('coverage.csv',totals);
csv('kingdoms.csv',realms);
csv('counties.csv',[...rollup.values()].map(({run,...r})=>r));
csv('starts.csv',bookmarks);
csv('roster.csv',checks);
if(supplements.length)csv('historical.csv',supplements);
if(reviews.length)csv('review.csv',reviews);
function summary(rows){
  const sum=key=>rows.reduce((a,b)=>a+b[key],0);
  return Object.fromEntries(['total','alive','resolved','B','C','unknown','indirect','familyRealm','liegeOnly','conflict','historical','weak','unmatched',
    'Bmulti','aligned','disputed','limited','reviewUnknown','bridged','alignedFamily','spatialConflict'].map(key=>[key,sum(key)]));
}
const result={...db.meta,annual:summary(yearly),early:summary(yearly.slice(0,199)),
  late:summary(yearly.slice(199)),worst:yearly.reduce((a,b)=>a.alive<b.alive?a:b),
  best:yearly.filter(r=>r.alive===r.total).map(r=>r.date),
  starts:totals.filter(r=>r.bookmark),continuous:[...rollup.values()].filter(r=>r.alive===312).length};
result.roster=Object.fromEntries(['match','mismatch','life_conflict','no_pair','outside_subset'].map(k=>
  [k,checks.filter(c=>c.result===k).length]));
assert.equal(result.annual.historical,supplements.length);
assert.equal(result.annual.aligned+result.annual.disputed,reviews.length);
// Leave the target title out. Score against its dated successor only after
// prediction. This tests the family lead, not the truth of a territorial claim.
const holdouts=[],countyIds=new Set(db.features.map(f=>f.id));
const transferIndex=deathTransfers(db.titles,db.people,11781231);
result.holdout={};
for(const [parent,changes] of transferIndex){
  for(const {title,id,day} of changes){
    if(!countyIds.has(title)||day<starts[0]||life(db.people[id],day)!=='alive')continue;
    const lead=candidate(title,{holder:parent,status:'dead'},db.people,day,transferIndex);
    const kind=lead?.childCount?'Bmulti':lead?.grade||'abstain';
    const stat=result.holdout[kind]??={count:0,matched:0};
    stat.count++;
    if(lead?.id===id)stat.matched++;
    assert.notEqual(lead?.other,title);
    holdouts.push({date:iso(day),county:title,parent,kind,predicted:lead?.id,other:lead?.other,
      recorded:id,match:lead?Number(lead.id===id):''});
  }
}
if(holdouts.length)csv('succession-check.csv',holdouts);
result.context={records:Object.keys(db.context.entries).length,version:db.context.version,
  minShare:db.context.minShare,maxOther:db.context.maxOther};
writeFileSync(join(out,'summary.json'),JSON.stringify(result,null,2)+'\n');
if(refresh){
  db.annual=yearly.map(r=>[r.alive,r.resolved,r.B,r.C,r.historical]);
  const tmp=input+'.refresh.tmp';
  writeFileSync(tmp,gzipSync(JSON.stringify(db)),{flag:'wx'});
  renameSync(tmp,input);
}
console.log(JSON.stringify(result));
