import { MIN,MAX,active,fromEra,civil,format,nodes,eras,clampYear,u,inv,nextYear } from './time.js';
import { initMap,colour } from './map.js';
import {defaultDate,iso,validDate,yearOf,starts} from './realms.js';
import {createView} from './ck-view.js';
import {createGuide,compact,reveal} from './guide.js';
import {records} from './chronicle.js';
import {entry,polityEntry,wikiLinks} from './wiki.js';
import {initIndex} from './wiki-dialog.js';
import {polityIndex} from './connections.js';
import {initReading,leaveFocus,resizePane} from './reading.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const requestedDate=query.get('mode')==='ck3'?Number(query.get('date')?.replaceAll('-','')):null;
let lang=query.get('lang')==='en'?'en':'zh';
// Keep the requested year on the public map if the local file is unavailable.
let year=validDate(requestedDate)?yearOf(requestedDate):
  query.has('y') && Number.isInteger(+query.get('y')) ? clampYear(+query.get('y')) : 395;
let selected=null, current=[], timer=null;
let ck=null,feudal=false,date=null,request=0;
const inRange=y=>y>=867&&y<=1178;
const ckSlider=y=>(y-867)/311;
const t=(zh,en)=>lang==='zh'?zh:en;
const fmt=y=>format(y,lang);
const make=(tag,text,cls)=>{
  const el=document.createElement(tag);el.textContent=text;
  if(cls) el.className=cls;
  return el;
};

async function load(file){
  const response=await fetch(file);
  if(!response.ok)throw new Error(file+' '+response.status);
  if(!file.endsWith('.gz'))return response.json();
  const data=new Uint8Array(await response.arrayBuffer());
  if(data[0]!==31)return JSON.parse(new TextDecoder().decode(data));
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}

function staticText(){
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  for(const [selector,prop,key] of [['en','textContent','zh'],['tip','title','zhTip'],['label','ariaLabel','zhLabel']]){
    for(const el of document.querySelectorAll('[data-'+selector+']')){
      el.dataset[key]??=el[prop];
      el[prop]=t(el.dataset[key],el.dataset[selector]);
    }
  }
  $('language').textContent=t('EN','中文');
  $('language').title=t('English','简体中文');
  $('search').placeholder=t('筛选当年条目','Filter this year');
  document.body.classList.toggle('ck',feudal);
  $('traditional').setAttribute('aria-pressed',!feudal);
  $('feudal').setAttribute('aria-pressed',feudal);
  for(const k of ['month','day','ckControls','ckSources','coastOption'])$(k).hidden=!feudal;
  for(const k of ['bc','yearUnit','groupOption'])$(k).hidden=feudal;
  $('year').min=feudal?867:1;
  if(feudal){
    $('landmark').replaceChildren(new Option(t('开局日期','Bookmarks'),''),
      ...starts.map(d=>new Option(iso(d),d)),new Option(t('征服后 · 1066','After conquest'),'10661014'));
    $('shortcuts').replaceChildren(...starts.map(d=>{
      const btn=make('button',iso(d).replace(/^0/,'').replaceAll('-',' · '));
      btn.dataset.date=d;btn.onclick=()=>goDate(d);
      return btn;
    }));
    ticks();return;
  }
  $('landmark').replaceChildren(new Option(t('历史节点','Key dates'),''),
    ...nodes.map(y=>new Option(y===MAX?t('1913 · 一战前夕','1913 · Before WWI'):fmt(y),String(y))));
  const keys=[-2999,-1199,-499,-26,117,395,800,1000,1453,1700,1789,1815,1871,MAX];
  $('shortcuts').replaceChildren(...keys.map(y=>{
    const btn=make('button',y<=0?t('前'+(1-y),(1-y)+' BC'):String(y));
    btn.dataset.year=y;btn.title=fmt(y);
    btn.onclick=()=>go(y);
    return btn;
  }));
  ticks();
}

function ticks(){
  const width=$('ticks').clientWidth;
  const marks=feudal?(width<470?[867,1000,1178]:[867,900,950,1000,1050,1100,1150,1178]):
    width<470?[MIN,0,MAX]:width<850?[MIN,-999,0,1000,MAX]:[MIN,-1999,-999,-499,0,500,1000,1500,1800,MAX];
  $('ticks').replaceChildren(...marks.map(y=>{
    const el=make('span',y<=0?t('前'+(1-y),(1-y)+' BC'):String(y));
    el.style.left=((feudal?ckSlider(y):u(y))*100)+'%';
    return el;
  }));
}
function link(s){
  const el=make('a',s.title);
  el.href=s.url;el.target='_blank';el.rel='noopener';
  return el;
}
function expand(on){
  resizePane(false);
  if(on&&compact.matches){
    reveal(false);
    $('options').hidden=true;
    $('layers').setAttribute('aria-expanded','false');
  }
  $('panel').hidden=!on;
  $('toggle').setAttribute('aria-expanded',on);
}

let paint, all, names, zh, sources, changes, guide, wiki, realmIndex;
function select(id,focus=false,xy=null){
  leaveFocus();
  const f=current.find(item=>item.id===id);
  guide.setPoint(f,xy);
  if(xy&&!id){stop();reveal(true);}
  if(feudal){
    selected=id;
    if(id){stop();expand(true);}
    draw(focus);return;
  }
  selected=f?.properties.polity_id || null;
  if(selected){expand(true);stop();}
  draw();
}
function visit({year:y=year,day,county,focus,atlas,polity,detail}){
  leaveFocus();
  stop();request++;
  $('message').hidden=true;
  $('ckError').hidden=true;
  $('search').value='';$('items').scrollTop=0;
  const switchMode=feudal&&(atlas||!inRange(y));
  if(switchMode)feudal=false;
  year=clampYear(y);
  if(feudal){
    if(day||yearOf(date)!==year)date=day||year*10000+101;
    selected=ck.hasCounty(county)?county:null;
  }else selected=polity||null;
  if(switchMode)staticText();
  if(detail||selected&&!compact.matches)expand(true);
  draw(focus);
}
function panel(f){
  const detail=$('detail');
  detail.hidden=!f;$('list').hidden=!!f;
  if(!f)return;
  const p=f.properties,s=sources[p.source_id];
  const back=make('button',t('‹ 返回图例','‹ Back to legend'));
  back.onclick=()=>select(null);
  const alt=lang==='zh'?f.name:f.zh;
  detail.replaceChildren(back,make('h2',f.label));
  if(alt&&alt!==f.label)detail.append(make('small',alt));
  const realm=realmIndex.byId.get(p.polity_id);
  const labels=[f.zh||f.name,f.name];
  detail.append(wikiLinks(realm?polityEntry(realm,labels):entry(labels,p.wikidata,'search'),lang));
  if(realm){
    const events=make('button',t('相关历史事件 ›','Related events ›'),'wikiJump');
    events.onclick=()=>wiki.show({section:'events',realm});
    detail.append(events);
  }
  detail.append(make('p',fmt(p.valid_from)+(p.valid_from===p.valid_to?'':' – '+fmt(p.valid_to))),
    make('p',t('区域内示意面积约 ','Approx. area in view region · ')+Math.round(p.area_km2).toLocaleString('en-US')+' km²'));
  if(p.original_years[1]>MAX)detail.append(make('p',t('原始记录延续至图集范围以外。','The source record continues beyond this atlas.')));
  if(p.member_of)detail.append(make('p',t('来源所列关联 · ','Source affiliations · ')+p.member_of));
  if(p.components)detail.append(make('p',t('组成 · ','Components · ')+p.components));
  detail.append(make('p',t('控制性质未核实，置信度未评定。','Control unknown. Confidence unassessed.')));
  detail.append(link(s),make('p',s.license+' · '+f.id));
  if(p.wikidata)detail.append(make('small','Wikidata · '+p.wikidata));
  detail.scrollTop=0;
}
function list(){
  if(feudal){ck.list();return;}
  const q=$('search').value.trim().toLowerCase();
  const rows=current.filter(f=>(f.name+' '+f.zh).toLowerCase().includes(q));
  $('count').textContent=q?rows.length+' / '+current.length:current.length;
  $('items').replaceChildren(...rows.map(f=>{
    const button=make('button','','row');
    const chip=make('span','','swatch');
    chip.style.background=colour(f.name);
    button.append(chip,document.createTextNode(f.label));
    button.onclick=()=>select(f.id);
    return button;
  }));
  if(!rows.length)$('items').append(make('p',t('无匹配条目','No matches')));
}
function draw(focus=false){
  $('upperOption').hidden=!feudal||$('lens').value!=='realm';
  const [n,era]=civil(year);
  $('bc').value=era;$('year').value=n;
  $('year').max=era==='BCE'?3000:MAX;
  $('year').setCustomValidity('');
  if(feudal){
    $('year').max=1178;
    $('era').textContent=starts.includes(date)?t('开局日','Bookmark'):t('日期重建','Reconstruction');
    $('prev').disabled=year===867;$('next').disabled=year===1178;
    $('month').value=Math.floor(date/100)%100;
    const maxDay=validDate(date-date%100+31)?31:validDate(date-date%100+30)?30:validDate(date-date%100+29)?29:28;
    for(const option of $('day').options)option.disabled=+option.value>maxDay;
    $('day').value=date%100;
    $('slider').value=Math.round(ckSlider(year)*100000);
    $('slider').style.setProperty('--pct',100*ckSlider(year)+'%');
    $('slider').setAttribute('aria-valuetext',iso(date));
    for(const b of $('shortcuts').children)b.classList.toggle('current',+b.dataset.date===date);
    const frame=ck.frame(date,lang,selected);
    current=frame.features;
    const {marker,url,delta}=guide.update({year,date,lang,ck,source:sources.clio.url});
    if(delta){
      frame.delta=delta.changes;
      frame.describeChange=diff=>{
        const names=diff.type==='realm'?[ck.titleAt(diff.a,delta.from),ck.titleAt(diff.b,delta.to)]:
          [ck.person(diff.a),ck.person(diff.b)];
        return names.join(' → ');
      };
    }
    paint(current,lang,selected,frame,focus,marker);
    history.replaceState(null,'','?mode=ck3&y='+year+'&date='+iso(date)+'&layer='+$('lens').value+'&lang='+lang+
      ($('upperRealm').checked?'':'&upper=0')+($('coastFit').checked?'&coast=1':'')+(selected?'&county='+encodeURIComponent(selected):'')+url);
    return;
  }
  $('era').textContent=eras.findLast(r=>r[0]<=year)[lang==='zh'?1:2];
  $('prev').disabled=year===MIN;$('next').disabled=year===MAX;
  $('slider').value=Math.round(u(year)*100000);
  $('slider').style.setProperty('--pct',(100*u(year))+'%');
  $('slider').setAttribute('aria-valuetext',fmt(year));
  for(const b of $('shortcuts').children)b.classList.toggle('current',+b.dataset.year===year);
  current=active(all,year).filter(f=>!f.aggregate||$('groups').checked).sort((a,b)=>b.properties.area_km2-a.properties.area_km2);
  for(const f of current)f.label=t(f.zh||f.name,f.name);
  const f=current.find(f=>f.properties.polity_id===selected);
  if(!f)selected=null;
  $('legendTitle').textContent=t('政权图例','Polities');
  $('count').textContent=current.length;
  $('note').textContent=year===MAX
    ? t('1913 年 · 一战前最后一个完整年份。记录截至本图集终点，不能据此推断政权灭亡。','1913 · Last full year before WWI. The atlas cutoff does not indicate the end of a polity.')
    : t('近似疆域 · 不表示实际控制。空白处可能缺少记录。','Approximate extent. Control unknown. Blank areas may lack data.');
  $('credit').textContent='Cliopatria · CC BY 4.0  /  Natural Earth';
  panel(f);list();
  const {marker,url}=guide.update({year,lang,ck:null,source:sources.clio.url});
  paint(current,lang,selected,null,focus,marker);
  history.replaceState(null,'','?y='+year+'&lang='+lang+url);
}
function stop(){
  clearInterval(timer);timer=null;
  $('play').textContent='▶';$('play').title=t('播放','Play');
}
function go(y,auto=false){
  if(feudal){
    y=Math.min(1178,Math.max(867,Math.round(y)));
    let d=y*10000+date%10000;
    if(!validDate(d))d-=1;
    goDate(d,auto);return;
  }
  if(!auto)stop();
  year=clampYear(y);
  $('search').value='';
  $('items').scrollTop=0;
  draw();
}
function goDate(d,auto=false){
  if(!validDate(d))return;
  if(!auto)stop();
  date=d;year=yearOf(d);
  $('search').value='';$('items').scrollTop=0;
  draw();
}
async function mode(on,initial=false,preload=null){
  const token=++request;
  stop();
  $('ckError').hidden=true;$('message').hidden=true;
  if(on===feudal)return;
  if(on&&!ck){
    $('message').textContent=t('正在读取本机头衔与家谱…','Loading local titles and families…');
    $('message').hidden=false;
    try{
      const {db,error}=await (preload??loadLocal());
      if(error)throw error;
      if(request!==token)return;
      ck=createView(db,select,goDate,all,wiki.show);
    }catch(err){
      if(request!==token)return;
      $('ckError').textContent=t('本地 CK3 数据未就绪。请查看 README 中的生成步骤。','CK3 data unavailable. See the local setup in README.');
      $('ckError').hidden=false;
      console.warn(err);return;
    }finally{if(request===token)$('message').hidden=true;}
  }
  feudal=on;selected=null;
  $('search').value='';$('options').hidden=true;$('layers').setAttribute('aria-expanded','false');
  if(on){
    const eventDay=guide.preferredDay();
    date=initial&&validDate(requestedDate)?requestedDate:eventDay??(inRange(year)?(yearOf(date)===year?date:defaultDate(year)):(date||starts[1]));
    year=yearOf(date);
    if(initial&&[...$('lens').options].some(o=>o.value===query.get('layer')))$('lens').value=query.get('layer');
    if(initial){
      $('coastFit').checked=query.get('coast')==='1';
      $('upperRealm').checked=query.get('upper')!=='0';
      if(ck.hasCounty(query.get('county'))){
        selected=query.get('county');expand(true);
      }
    }else if(ck.hasCounty(guide.county())){
      selected=guide.county();
    }
  }
    staticText();draw(initial&&Boolean(selected));
}
// An optional local request can finish (or fail) before the public layers.
// Let mode() decide whether its result still belongs to the current request.
function loadLocal(){
  return load('local/atlas.json.gz').then(db=>({db}),error=>({error}));
}
async function start(){
  const preload=query.get('mode')==='ck3'?loadLocal():null;
  const [base,region,history,polities,dict,refs,aliases]=await Promise.all([
    'data/base.geojson','data/boundaries/mediterranean_region.geojson','data/history.geojson.gz',
    'data/polities.json','src/zh.json','data/sources.json','src/aliases.json'
  ].map(load));
  names=polities;zh={...dict,...aliases};sources=refs;
  all=history.features;
  for(const f of all){
    const p=f.properties;
    f.name=p.name||names[p.polity_id];
    f.zh=zh[f.name];
    f.aggregate=f.name.startsWith('(');
  }
  changes=[...new Set([...nodes,...records.flatMap(e=>e.until?[e.year,e.until+1]:[e.year]),
    ...all.filter(f=>!f.aggregate).flatMap(({properties:p})=>[p.valid_from,p.valid_to+1])])]
    .filter(y=>y<=MAX).sort((a,b)=>a-b);
  paint=initMap(base,region,select);
  realmIndex=polityIndex(all);
  guide=createGuide(all,{base,visit,stop,county:id=>select(id,true),layout:expand,redraw:()=>draw(),mode,
    related:event=>wiki.show({section:'events',event}),
    detail:id=>{stop();selected=id;expand(true);draw(true);}});
  wiki=initIndex(()=>({lang,db:feudal?ck.database:null}),guide.visit,stop,(day,key)=>{
    const county=ck.titleCounty(day,lang,key);
    guide.setPoint(null);
    if(compact.matches)reveal(false);
    visit({year:yearOf(day),day,county,focus:!!county});
  },realmIndex,(f,year)=>{
    guide.setPoint(null);
    visit({atlas:true,polity:f.properties.polity_id,year,focus:f.properties.anchor,detail:true});
  });
  $('bibliography').replaceChildren(...Object.values(refs).map(s=>{
    const p=make('p','');p.append(link(s),' · '+s.license,make('br',''),s.credit+(s.updated_at?' · '+s.updated_at.slice(0,10):''));return p;
  }));
  $('language').onclick=()=>{lang=t('en','zh');staticText();stop();draw();};
  $('about').onclick=$('credit').onclick=()=>$('sources').showModal();
  document.querySelector('#sources .close').onclick=()=>$('sources').close();
  $('layers').onclick=()=>{
    if(compact.matches&&$('options').hidden&&!document.querySelector('main.mapOnly')){
      reveal(false);expand(false);
    }
    $('options').hidden=!$('options').hidden;
    $('layers').setAttribute('aria-expanded',!$('options').hidden);
  };
  $('toggle').onclick=()=>expand($('panel').hidden);
  initReading();
  $('traditional').onclick=()=>mode(false);
  $('feudal').onclick=()=>mode(true);
  $('lens').onchange=()=>{stop();$('search').value='';draw();};
  $('coverage').onclick=()=>{selected=null;$('lens').value=$('lens').value==='evidence'?'realm':'evidence';$('lens').onchange();};
  for(const [id,count] of [['month',12],['day',31]]){
    for(let i=1;i<=count;i++)$(id).add(new Option(String(i).padStart(2,'0'),i));
    $(id).onchange=()=>{$('jump').requestSubmit();};
  }
  $('groups').onchange=()=>draw();
  $('upperRealm').onchange=$('coastFit').onchange=()=>{stop();draw();};
  $('search').oninput=list;
  $('slider').oninput=e=>go(feudal?867+311*e.target.value/100000:inv(+e.target.value/100000));
  $('prev').onclick=()=>go(year-1);
  $('next').onclick=()=>go(year+1);
  $('landmark').onchange=e=>{if(e.target.value!=='')(feudal?goDate:go)(+e.target.value);e.target.value='';};
  $('year').oninput=()=>$('year').setCustomValidity('');
  $('year').onfocus=()=>{stop();$('year').select();};
  $('bc').onchange=()=>{$('year').max=$('bc').value==='BCE'?3000:MAX;$('year').setCustomValidity('');};
  $('jump').onsubmit=e=>{
    e.preventDefault();
    if(!feudal){go(fromEra(Number($('year').value),$('bc').value));return;}
    let d=Number($('year').value)*10000+Number($('month').value)*100+Number($('day').value);
    while(!validDate(d)&&d%100>28)d--;
    goDate(d);
  };
  $('play').onclick=()=>{
    if(timer){stop();return;}
    if(year===(feudal?1178:MAX))go(feudal?867:MIN);
    $('play').textContent='Ⅱ';$('play').title=t('暂停','Pause');
    const advance=()=>{go(feudal?year+1:nextYear(year,changes),true);if(year===(feudal?1178:MAX))stop();};
    timer=setInterval(advance,1050);
    advance();
  };
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||document.querySelector('dialog[open]')||e.target.matches('input,select,button'))return;
    if(e.key==='ArrowLeft')go(year-1);
    if(e.key==='ArrowRight')go(year+1);
    if(e.key==='Escape')select(null);
  });
  new ResizeObserver(ticks).observe($('ticks'));
  staticText();draw();
  $('message').hidden=true;$('play').disabled=false;
  if(preload)await mode(true,true,preload);
  const missing=!$('ckError').hidden;
  guide.restore(query);
  if(missing)$('ckError').hidden=false;
  wiki.open(query);
}
start().catch(err=>{
  console.error(err);
  $('message').textContent='地图载入失败 · Map load failed · '+err.message;
});
