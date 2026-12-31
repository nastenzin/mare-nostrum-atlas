// Rebuild only the final, generated catalogue in the browsing guide.
import {readFileSync,writeFileSync} from 'node:fs';
import {places,placeNotes,records,references} from '../src/chronicle.js';
import {catalogue,periods,regions,inCK} from '../src/atlas-index.js';

const file=new URL('../docs/GUIDE.md',import.meta.url);
const text=readFileSync(file,'utf8').replaceAll('\r\n','\n');
const marker='## 条目与来源\n';
const at=text.indexOf(marker);
if(at<0||text.lastIndexOf(marker)!==at)throw new Error('Missing or ambiguous guide index heading');
const out=[text.slice(0,at)+marker,
  '<!-- Generated with node scripts/guide-index.mjs -->',
  '标题链接进入传统地图。CK3 与逐日对照需要本机缓存。缺少缓存时仍可查看年度轮廓。日期中的月日按 MM/DD 标出。', ''];
const url='http://127.0.0.1:8080/?';
const year=y=>y<=0?'前 '+(1-y):String(y);
const date=e=>(e.approx?'约 ':'')+year(e.year)+(e.until?' 至 '+year(e.until):'')+
  (e.md?' · '+String(e.md).padStart(4,'0').replace(/(..)(..)/,'$1/$2'):'');
function source(id){
  const [title,,href]=references[id];
  return '['+title+']('+href+')';
}
const shown=new Set();
for(const period of periods){
  out.push('### '+period.map(year).join(' 至 ')+' 年','',
    '|年份及月日|今地参照|类型|条目|本机对照|来源|','|---|---|---|---|---|---|');
  for(const e of catalogue(period)){
    if(shown.has(e.id))continue;
    shown.add(e.id);
    const q='event='+e.id;
    const title='['+e.title[0]+']('+url+q+')';
    const ck=inCK(e.year)?'[CK3]('+url+'mode=ck3&'+q+') · [对照]('+url+'mode=ck3&'+q+'&compare=event)':'';
    const refs=[e.ref,e.note?.[0]].filter(Boolean).map(source).join(' · ');
    out.push('|'+[date(e),places[e.place].name[0],e.civic?'建制':'事件',title,ck,refs].join('|')+'|');
  }
  out.push('');
}
if(shown.size!==records.length)throw new Error('Unindexed records');
out.push('### 古今地名对照','',
  '历史名称、相关地标和译名都可以检索。它们各自的使用范围与行政界线可能不同。','',
  '|地区|今地|英文|其他检索词|说明与资料|','|---|---|---|---|---|');
for(const [region,,ids] of Object.values(regions)){
  for(const id of ids){
    const p=places[id],note=placeNotes[id];
    const title='['+p.name[0]+']('+url+'place='+id+')';
    const detail=[note&&note[1]+' '+source(note[0]),p.coordSource&&'[定位坐标]('+p.coordSource+')'].filter(Boolean).join(' ');
    out.push('|'+[region,title,p.name[1],p.aliases.join(' · '),detail].join('|')+'|');
  }
}
const next=out.join('\n')+'\n';
if(process.argv.includes('--check')){
  if(text!==next)throw new Error('Refresh the guide with node scripts/guide-index.mjs');
}else if(next!==text)writeFileSync(file,next,'utf8');
console.log('Guide index: '+records.length+' records, '+Object.keys(places).length+' places.');
