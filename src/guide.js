import {places,placeNotes,records,references,coversYear} from './chronicle.js';
import {buildIndex,historyAt,nearby,inCK,eventDate,periods,regions,catalogue,adjacent} from './atlas-index.js';
import {format} from './time.js';
import {placeEntry,siteEntries,eventEntry,wikiLinks} from './wiki.js';
import {connections} from './connections.js';
import {topics} from './topics.js';
import {seriesByYear} from './openings.js';
import {leaveFocus,resizePane} from './reading.js';
import {comparisonDates,comparisonYears} from './event-comparison.js';
import {registration,localGrid} from './registration.js';
import {siteCard,km} from './registration-card.js';
import {renderComparison} from './event-panel.js';
import {yearOf,validDate,starts,iso} from './realms.js';

const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el;
};
function button(text,cls,action){
  const b=node('button',text,cls);b.onclick=action;return b;
}
function link(label,url){
  const a=node('a',label+' ↗');
  a.target='_blank';a.rel='noopener noreferrer';a.href=url;
  return a;
}
export const compact=matchMedia('(max-width:1040px), (max-height:580px)');
export function reveal(on){
  if(on)leaveFocus();
  resizePane(false);
  $('guideBody').hidden=!on;
  $('guideToggle').setAttribute('aria-expanded',on);
  if(on&&compact.matches){
    $('panel').hidden=true;
    $('toggle').setAttribute('aria-expanded','false');
    $('options').hidden=true;
    $('layers').setAttribute('aria-expanded','false');
  }
}

export function createGuide(all,actions){
  const lookup=$('lookup'),out=$('guideContent'),index=buildIndex(all);
  const titles=new Map(all.map(f=>[f.properties.polity_id,f]));
  let state={},place=null,tab='events',chosen=null,expanded=false,fullHistory=false,limit=18;
  const samples=new WeakMap();
  let period='',region='',topic='',placeRegion='';
  let comparison=null;
  let series='';
  const seriesFor=e=>e&&Object.keys(seriesByYear).find(key=>seriesByYear[key].ids.includes(e.id));
  const openingDay=key=>starts.find(d=>yearOf(d)===Number(key));
  const t=(zh,en)=>state.lang==='en'?en:zh;
  const tr=pair=>t(...pair);
  const fmt=y=>format(y,state.lang);
  const short=y=>y<=0?t('前 '+(1-y),(1-y)+' BCE'):String(y);
  const label=f=>t(f.zh||f.name,f.name);
  const dateText=e=>(e.approx?t('约 ','c. '):'')+short(e.year)+(e.until?' – '+short(e.until):'')+
    (e.md?' · '+String(e.md).padStart(4,'0').replace(/(..)(..)/,'$1/$2'):'');
  const external=y=>state.ck&&!inCK(y)?t(' · 转传统地图',' · History map'):'';
  const small=s=>node('p',s,'guideNote');
  const heading=s=>node('h3',s);
  const title=(p=place)=>p.name?tr(p.name):t('地图选点','Map point');
  function reset(){
    comparison=null;series='';
    lookup.value='';limit=18;expanded=false;fullHistory=false;out.scrollTop=0;
  }
  function setPoint(f,xy){
    reset();chosen=null;
    const named=f&&!xy&&Object.entries(places).find(([,p])=>p.county===f.id);
    place=xy?{xy}:named?{...named[1],id:named[0]}:f?{xy:f.properties.anchor,anchor:true}:null;
    if(place)tab='places';
  }
  function checkSite(original){
    return state.ck&&registration(state.ck.database,original,actions.base);
  }
  function referenceName(){
    return place.nearby==='county'?t('领地内参照','County sample'):t('西北对照点','NW comparison');
  }
  function visit(id,e=null,compare=null){
    const key=series&&series===seriesFor(e)?series:'';
    reset();
    series=key;
    place={...places[id],id};
    if(compare==='nw'&&place.compare){
      place.xy=place.compare;
      place.nearby='nw';
    }else if(compare==='county'){
      const point=checkSite(places[id]);
      if(point?.sample){place.xy=point.sample;place.nearby='county';}
    }
    chosen=e;
    tab=e?'events':'places';
    reveal(true);
    const year=e&&coversYear(e,state.year)?state.year:e?.year;
    actions.visit({year,day:e?.md?eventDate(e):null,focus:place.xy,county:place.county});
    revealSelection();
  }
  function revealSelection(){
    // Keep the chosen story in view after a language or map change, even
    // when several dates share a year.
    const story=chosen&&out.querySelector('.story.focused');
    if(!story)return;
    const panel=out.getBoundingClientRect(),card=story.getBoundingClientRect();
    if(card.top<panel.top||card.bottom>panel.bottom)story.scrollIntoView({block:'start'});
  }
  function switchTab(next){
    if(comparison&&place&&place.county!==places[comparison.event.place].county){
      if(next==='places')return visit(comparison.event.place);
      return visit(comparison.event.place,comparison.event);
    }
    reset();tab=next;chosen=null;
    if(next==='places')placeRegion='';
    actions.redraw();
  }
  function preferredDay(){
    if(chosen)return eventDate(chosen);
    if(series&&!comparison)return openingDay(series);
    if(!comparison)return null;
    const {event,day}=comparison;
    if(yearOf(day)===state.year)return day;
    return (event.year===state.year&&eventDate(event))||state.year*10000+101;
  }
  function compareAt(day,county,focus=false){
    comparison.day=day;
    place.county=county;
    actions.visit({year:yearOf(day),day,county,focus:focus&&place.xy});
  }
  function compareEvent(e,query){
    const key=series;
    reset();chosen=null;tab='events';
    if(key===seriesFor(e))series=key;
    const original=places[e.place];
    place={...original,id:e.place};
    comparison={event:e};
    const years=comparisonYears(e);
    const incoming=Number(query?.get('date')?.replaceAll('-',''));
    const requested=Number(query?.get('y'));
    let day=eventDate(e)||(coversYear(e,state.year)?state.date||state.year*10000+101:e.year*10000+101);
    if(query&&state.ck&&validDate(incoming)&&years.includes(yearOf(incoming)))day=incoming;
    else if(query&&years.includes(requested)&&requested!==yearOf(day))day=requested*10000+101;
    if(query&&state.ck){
      const point=comparison.point=checkSite(original);
      if(point.status==='adjacent'&&query.get('county')===point.hits[0])place.county=point.hits[0];
      if(query.get('changes')==='1'){
        const {from,to}=comparisonDates(e);
        comparison.highlight=true;
        if(day!==from)day=to;
      }
    }
    reveal(true);
    compareAt(day,place.county,true);
  }
  function selectResult(hit){
    if(hit.type==='year'){
      reset();tab='events';chosen=null;
      actions.visit({year:hit.year,county:place?.county});return;
    }
    if(hit.type==='place')return visit(hit.id);
    if(hit.type==='event')return visit(hit.e.place,hit.e);
    if(hit.type==='county'){
      if(compact.matches)reveal(false);
      actions.county(hit.id);return;
    }
    setPoint(hit.f);
    if(compact.matches)reveal(false);
    actions.visit({year:hit.year,atlas:true,polity:hit.f.properties.polity_id,focus:place.xy,detail:true});
  }
  function search(){
    const hits=index(lookup.value,state.year);
    if(state.ck)hits.push(...state.ck.find(lookup.value));
    hits.sort((a,b)=>b.rank-a.rank);
    out.append(heading(t('搜索结果','Matches')+' · '+hits.length));
    if(!hits.length)out.append(small(t('未找到匹配项。试试“巴黎”“1066”或英文旧名。','No matches. Try Paris, 1066 or another name.')));
    for(const hit of hits.slice(0,limit)){
      let name,info;
      if(hit.type==='year'){
        name=fmt(hit.year);info=t('跳转年份','Go to year')+external(hit.year);
      }else if(hit.type==='place'){
        name=title(hit.p);
        info=t('今地','Place')+' · '+[...new Set([hit.p.name[t(1,0)],...hit.p.aliases])].join(' · ');
      }else if(hit.type==='event'){
        name=tr(hit.e.title);
        info=(hit.e.civic?t('建制','Civic'):t('事件','Event'))+' · '+dateText(hit.e)+' · '+title(places[hit.e.place])+external(hit.e.year);
      }else if(hit.type==='polity'){
        name=label(hit.f);
        info=(state.ck?t('转传统地图','History map'):t('政权','Polity'))+' · '+fmt(hit.year)+' · '+t(hit.f.name,hit.f.zh||hit.f.name);
      }else{
        name=hit.label;info='CK3 · '+hit.hint;
      }
      const b=button(name,'result',()=>selectResult(hit));
      b.dataset.kind=hit.type;b.append(node('small',info));out.append(b);
    }
    if(hits.length>limit)out.append(button(t('显示更多','Show more'),'guideMore',()=>{limit+=30;render();}));
    out.append(small(state.ck?t('CK3 仅查当前日期的领地、人物与家族。','CK3 names and families use the displayed date.'):
      t('跨年检索。政权优先定位当年，其次选最近有记录的年份。CK3 人物与家族请切换地图后检索。','Polities open at the closest recorded year. Switch to CK3 for local rulers and families.')));
  }
  function eventRow(e,detail=false,withinYear=false){
    const b=button('','eventRow',()=>visit(e.place,e));
    b.dataset.event=e.id;
    const meta=node('small',dateText(e)+'  ·  '+t('今','Today · ')+title(places[e.place])+external(e.year));
    if(e.civic)meta.append(node('span',t('建制','Civic'),'kind'));
    if((detail||withinYear)&&state.ck&&e.md){
      const d=eventDate(e);
      meta.append(node('span',d>state.date?t('年内稍后','Later'):d<state.date?t('此前','Earlier'):t('当日','Today'),'kind'));
    }
    b.append(meta,node('strong',tr(e.title)));
    if(!detail)return b;
    const article=node('article','','story');
    if(e.id===chosen?.id)article.classList.add('focused');
    const ref=references[e.ref];
    article.append(b,node('p',tr(e.text)));
    if(e.note){
      const ref=references[e.note[0]];
      const note=small(tr(e.note.slice(1))+' ');
      note.append(link(tr(ref),ref[2]));
      article.append(note);
    }
    if(state.ck&&!e.md)article.append(small(t('此条只标年份，地图日期不代表事件发生日。','Year only. The map date does not date the event.')));
    const foot=node('div','','storyFoot');
    foot.append(link(tr(ref),ref[2]),button(t('地点沿革 ›','Place history ›'),'inline',()=>visit(e.place)));
    article.append(foot,wikiLinks(eventEntry(e),state.lang));
    if(connections.has(e.id)){
      article.append(button(t('查看关联 ›','Explore links ›'),'wikiJump',()=>actions.related(e.id)));
      if(inCK(e.year))article.append(button(t('前后对照 ›','Compare dates ›'),'compareJump',()=>compareEvent(e)));
    }
    const key=seriesFor(e);
    if(!series&&key&&key!==String(state.year))article.append(seriesLink(key,e));
    return article;
  }
  function picker(id,caption,items,value,choose){
    const select=node('select');select.id=id;
    select.setAttribute('aria-label',caption);
    select.add(new Option(caption,''));
    for(const [key,desc] of items)select.add(new Option(desc,key));
    select.value=value;
    select.onchange=()=>{
      choose(select.value);render();out.scrollTop=0;
      $(id).focus({preventScroll:true});
    };
    return select;
  }
  function regionPicker(value,choose){
    return picker('regionFilter',t('全部地区','All regions'),
      Object.entries(regions).map(([k,v])=>[k,tr(v)]),value,choose);
  }
  function openSeries(key,e,day=openingDay(key)){
    reset();series=key;tab='events';chosen=null;
    if(e)return visit(e.place,e);
    const id=seriesByYear[key].place;
    place={...places[id],id};
    reveal(true);
    actions.visit({year:Number(key),day,county:place.county,focus:place.xy});
  }
  function seriesLink(key,e){
    const btn=button(key+' · '+tr(seriesByYear[key].title)+' ›','seriesLink',()=>openSeries(key,e));
    btn.dataset.series=key;
    return btn;
  }
  function seriesView(){
    const section=seriesByYear[series];
    const head=heading(t('开局专题','Opening stories'));
    head.append(button(t('‹ 返回本年','‹ This year'),'inline',()=>{
      series='';actions.redraw();out.scrollTop=0;revealSelection();
    }));
    const tabs=node('div','','seriesTabs');
    for(const key of Object.keys(seriesByYear)){
      const btn=button(key,'',()=>openSeries(key));
      btn.setAttribute('aria-pressed',String(key===series));
      btn.dataset.series=key;
      btn.title=tr(seriesByYear[key].title);
      tabs.append(btn);
    }
    const intro=node('div','','seriesIntro');
    const day=openingDay(series);
    const start=button(t('开局日','Start')+' · '+iso(day)+' ›','inline',()=>openSeries(series));
    start.dataset.origin=series;
    intro.append(node('strong',tr(section.title)),node('p',tr(section.text)),start);
    out.append(head,tabs,intro);
    for(const e of records.filter(e=>section.ids.includes(e.id))){
      const row=eventRow(e,e===chosen);
      if(e===chosen)row.setAttribute('aria-current','step');
      out.append(row);
    }
  }
  function events(){
    if(series)return seriesView();
    const now=records.filter(e=>coversYear(e,state.year));
    const title=heading(expanded?t('纪事年表','Chronology'):fmt(state.year));
    const toggle=button(expanded?t('‹ 返回本年','‹ This year'):t('年表','Browse')+' · '+records.length,'inline',()=>{
      expanded=!expanded;render();out.scrollTop=0;
    });
    toggle.id='browseEvents';toggle.setAttribute('aria-expanded',expanded);
    title.append(toggle);out.append(title);
    if(expanded){
      const lists=node('details','','seriesList');
      lists.append(node('summary',t('开局专题','Opening stories')+' · 867 / 1066 / 1178'));
      for(const key of Object.keys(seriesByYear))lists.append(seriesLink(key));
      out.append(lists);
      const pickers=node('div','','guidePickers');
      pickers.append(picker('periodFilter',t('全部时期','All dates'),
        periods.map(([a,b],i)=>[i,short(a)+' – '+short(b)]),period,v=>period=v),
        regionPicker(region,v=>region=v),
        picker('topicFilter',t('全部主题','All topics'),Object.entries(topics).map(([key,item])=>
          [key,tr(item.name)+' · '+catalogue(periods[period],region,key).length]),topic,v=>topic=v));
      const entries=catalogue(periods[period],region,topic);
      const hd=heading(t('条目','Entries')+' · '+entries.length);
      if(region||period||topic)hd.append(button(t('清除筛选','Reset filters'),'inline',()=>{
        region=period=topic='';render();out.scrollTop=0;
      }));
      out.append(pickers,hd);
      if(!entries.length)out.append(small(t('没有符合这些条件的纪事。试试其他主题或清除筛选。','No matching entries. Try another topic or reset the filters.')));
      for(const e of entries){
        const row=eventRow(e);
        if(coversYear(e,state.year))row.classList.add('current');
        out.append(row);
      }
      return;
    }
    const nav=node('div','','guideYears');
    adjacent(state.year,state.ck).forEach((y,i)=>{
      const entry=records.find(e=>e.year===y);
      const btn=button(!entry?'—':i?short(y)+' ›':'‹ '+short(y),'',()=>visit(entry.place,entry));
      btn.disabled=!entry;
      btn.title=(i?t('下个收录年份','Next listed year'):t('上个收录年份','Previous listed year'))+
        (entry?' · '+tr(entry.title):'');
      btn.setAttribute('aria-label',btn.title);
      nav.append(btn);
      if(!i)nav.append(node('span',t('本年纪事','This year')));
    });
    out.append(nav);
    if(Object.hasOwn(seriesByYear,state.year))out.append(seriesLink(String(state.year)));
    if(!now.length)out.append(small(t('本年暂无收录。下方列出相邻年份的条目。','No entry for this year. Nearby entries follow.')));
    for(const e of now){
      const full=now.length===1||e===chosen||(!chosen&&state.ck&&eventDate(e)===state.date);
      const row=eventRow(e,full,true);
      if(now.length>1){
        row.classList.add('yearEntry');
        if(full)row.setAttribute('aria-current','true');
      }
      out.append(row);
    }
    out.append(heading(t('相邻纪事','Nearby entries')));
    for(const e of nearby(state.year))out.append(eventRow(e));
    out.append(small(t('仅收录部分事件。地名以今地定位，点选条目跳转。','Selected events only. Choose an entry to visit its modern reference point.')));
  }
  function locationList(){
    out.append(heading(t('古今地名对照','Place index')),
      small(t('选择今地，或直接点击地图。可查看地方建制记录及历年覆盖这个点的政权轮廓。','Choose a place or click the map to see local changes and historical outlines at that point.')));
    const pickerBox=node('div','','guidePickers');
    pickerBox.append(regionPicker(placeRegion,v=>placeRegion=v));
    out.append(pickerBox);
    for(const [k,area] of Object.entries(regions)){
      if(placeRegion&&k!==placeRegion)continue;
      out.append(heading(tr(area)+' · '+area[2].length));
      for(const id of area[2]){
        const p=places[id];
        const b=button(title(p),'result',()=>visit(id));
        b.dataset.place=id;
        b.append(node('small',[...new Set([p.name[t(1,0)],...p.aliases])].join(' · ')));
        out.append(b);
      }
    }
  }
  function getSample(xy=place.xy){
    if(!samples.has(xy))samples.set(xy,historyAt(all,xy));
    return samples.get(xy);
  }
  function timeline(){
    const {spans,rows}=getSample();
    const now=spans.findIndex(r=>r.from<=state.year&&state.year<=r.to);
    const hd=heading(t('历年地图推算','Mapped extents'));
    hd.append(link('Cliopatria',state.source));
    if(place.nearby)hd.firstChild.nodeValue=referenceName();
    out.append(hd,small(t('按点查询。重叠并列，空白保留，无法据此确定行政隶属或实控。','Point overlays preserve gaps and overlaps. They do not establish jurisdiction or control.')));
    const start=Math.max(0,Math.min(now-2,spans.length-5));
    for(const r of fullHistory?spans:spans.slice(start,start+5)){
      const active=r===spans[now];
      const y=active?state.year:r.from;
      const b=button('','period'+(active?' current':''),()=>actions.visit({
        year:y,focus:place.xy,county:place.county,polity:r.ids.length===1?r.ids[0]:null
      }));
      b.append(node('small',short(r.from)+(r.to===r.from?'':' – '+short(r.to))+external(y)),
        node('span',r.ids.length?r.ids.map(id=>label(titles.get(id))).join(' / '):t('无覆盖记录','No record')));
      if(active){
        b.setAttribute('aria-current','true');
        const sources=rows.filter(({properties:p})=>p.valid_from<=y&&p.valid_to>=y);
        if(sources.length)b.append(node('small',sources.map(f=>f.id).join(' · ')));
      }
      out.append(b);
    }
    if(spans.length>5)out.append(button(fullHistory?t('仅看相邻时期','Fewer periods'):t('查看全部时期','Show all periods')+' · '+spans.length,'guideMore',()=>{
      fullHistory=!fullHistory;render();
      out.querySelector('.period.current')?.scrollIntoView({block:'nearest'});
    }));
    out.append(small(t('1913 年为图集终点。','The atlas ends in 1913.')));
  }
  function placesView(){
    if(!place)return locationList();
    const back=button(t('‹ 地名索引','‹ Place index'),'inline',()=>{
      place=null;switchTab('places');
    });
    const titlebar=heading(title());
    titlebar.append(button(t('定位','Locate'),'inline',()=>actions.visit({focus:place.xy,county:place.county})));
    out.append(back,titlebar);
    const yearly=xy=>getSample(xy).spans.find(r=>r.from<=state.year&&state.year<=r.to);
    const reading=r=>r.ids.map(id=>label(titles.get(id))).join(' / ')||t('无覆盖记录','No record');
    const current=yearly(place.xy);
    const summary=button('','nowAt',()=>out.querySelector('.period.current').scrollIntoView({block:'center'}));
    summary.append(node('small',fmt(state.year)+(place.nearby?' · '+referenceName():t(' · 史料轮廓',' · Atlas outlines'))+' ↓'),
      node('span',reading(current)));
    out.append(summary);
    const original=places[place.id];
    const point=original&&checkSite(original);
    if(point?.sample&&place.nearby!=='nw'){
      const a=yearly(original.xy),b=yearly(point.sample);
      const readings=a.ids.join('|')===b.ids.join('|')?null:[reading(a),reading(b)];
      out.append(siteCard(original,point,place.nearby==='county',{node,button,t,readings,year:state.year,
        select:use=>visit(place.id,null,use?'county':null),countyName:k=>state.ck.titleAt(k,state.date)}));
    }
    if(place.id){
      out.append(wikiLinks(placeEntry(place.id,place),state.lang));
      for(const h of siteEntries(place.id))out.append(wikiLinks(h,state.lang));
    }
    if(place.name)out.append(small(t('今地与检索词 · ','Modern site & keywords · ')+[place.name[t(1,0)],...place.aliases].join(' · ')));
    const [lon,lat]=place.xy;
    const pointLabel=place.nearby?referenceName()+' · ':place.anchor?t('图上标注点 · ','Label point · '):'';
    out.append(small(pointLabel+Math.abs(lon).toFixed(3)+'°'+(lon<0?'W':'E')+'  '+lat.toFixed(3)+'°N'));
    if(place.compare&&(place.nearby==='nw'||!yearly(original.xy).ids.length)){
      const distance=km(Math.hypot(...localGrid(original.xy).project(place.compare)));
      const nw=place.nearby==='nw';
      out.append(small(nw?t('当前为人工对照点，结果仅适用于该处。','This reading applies only to the comparison point.'):
        t('今地坐标未落入历史轮廓，海岸简化可能造成留白。','No outline covers this point. Generalized coastlines can leave gaps.')));
      out.append(button(nw?t('返回今地坐标','Back to city point'):t('查看西北约 '+distance+' 处','Compare '+distance+' NW'),'guideMore',
        ()=>visit(place.id,null,nw?null:'nw')));
    }
    const note=placeNotes[place.id];
    if(note){
      const ref=references[note[0]],info=small(tr(note.slice(1))+' ');
      info.append(link(tr(ref),ref[2]));out.append(info);
    }
    if(place.county&&state.ck?.hasCounty(place.county)){
      const b=button(t('查看关联伯爵领与家谱','View county and kin')+' ›','guideMore',()=>actions.detail(place.county));
      out.append(b,small(t('按地名关联，游戏边界存在配准误差。','Linked by name. Game boundaries may be offset.')));
    }
    const local=records.filter(e=>e.place===place.id);
    const changes=local.filter(e=>e.civic);
    if(place.id){
      const hd=heading(t('地方建制','Local government')+' · '+changes.length);
      out.append(hd);
      if(!changes.length)out.append(small(t('此地暂无单独核实的建制条目。','No separate civic records here yet.')));
      for(const e of changes)out.append(eventRow(e));
    }
    timeline();
    if(local.some(e=>!e.civic)){
      out.append(heading(t('本地纪事','Local events')));
      for(const e of local.filter(e=>!e.civic))out.append(eventRow(e));
    }
  }
  function render(){
    const searching=Boolean(lookup.value.trim());
    for(const [id,key] of [['openEvents','events'],['openPlaces','places']]){
      $(id).setAttribute('aria-pressed',!searching&&tab===key);
    }
    lookup.placeholder=state.ck?t('地名、人物、家族、事件','Places, people, families, events'):t('地名、政权、事件或年份','Place, polity, event or year');
    out.replaceChildren();
    if(searching)search();
    else if(comparison){
      const e=comparison.event;
      renderComparison(comparison,state,{out,t,tr,node,button,small,heading,place,history:getSample(),checkSite,
        inspectSite:()=>visit(e.place),nearbyHistory:getSample,
        label:id=>label(titles.get(id)),select:compareAt,back:()=>visit(e.place,e),mode:actions.mode,caption:dateText(e)});
    }else if(tab==='events')events();
    else placesView();
  }
  function update(next){
    const changed=state.year!==next.year||state.lang!==next.lang||state.ck!==next.ck;
    state=next;
    if(!state.ck&&place?.nearby==='county'){
      place={...places[place.id],id:place.id};
    }
    if(comparison){
      if(!comparisonYears(comparison.event).includes(state.year))comparison=null;
      else if(state.ck){
        comparison.day=state.date;
        const {from,to}=comparisonDates(comparison.event);
        if(state.date!==from&&state.date!==to)comparison.highlight=false;
      }
    }
    if(chosen&&(!coversYear(chosen,state.year)||state.ck&&chosen.md&&eventDate(chosen)!==state.date))chosen=null;
    if(series&&!comparison&&!chosen&&Number(series)!==state.year)series='';
    if(changed)out.scrollTop=0;
    render();
    if(changed)revealSelection();
    const marker=place?{xy:place.xy,label:place.nearby?referenceName():place.id?t('今 · ','Today · ')+title():''}:null;
    const delta=state.ck&&comparison?.highlight&&comparison.delta?.changes.size?comparison.delta:null;
    const url=comparison?'&event='+comparison.event.id+'&compare=event'+(delta?'&changes=1':''):
      chosen?'&event='+chosen.id:place?.id?'&place='+place.id+(place.nearby?'&compare='+place.nearby:'')+(tab==='events'?'&tab=events':''):'';
    return {url:(series&&!comparison&&!chosen?'':url)+(series?'&series='+series:''),marker,delta};
  }
  function restore(q){
    const e=records.find(r=>r.id===q.get('event'));
    const key=q.get('series');
    if(Object.hasOwn(seriesByYear,key)){
      if(!e){
        const d=Number(q.get('date')?.replaceAll('-',''));
        return openSeries(key,null,state.ck&&validDate(d)&&yearOf(d)===Number(key)?d:openingDay(key));
      }
      if(seriesFor(e)===key)series=key;
    }
    if(e&&inCK(e.year)&&q.get('compare')==='event')return compareEvent(e,q);
    if(e)return visit(e.place,e);
    const id=q.get('place');
    if(id&&Object.hasOwn(places,id)){
      visit(id,null,q.get('compare'));
      if(q.get('tab')==='events')switchTab('events');
    }
  }
  $('openEvents').onclick=()=>switchTab('events');
  $('openPlaces').onclick=()=>switchTab('places');
  $('guideToggle').onclick=()=>reveal($('guideBody').hidden);
  const layout=()=>{reveal(!compact.matches);actions.layout(!compact.matches);};
  compact.addEventListener('change',layout);
  layout();
  lookup.onfocus=actions.stop;
  lookup.oninput=()=>{limit=18;out.scrollTop=0;render();};
  lookup.onkeydown=e=>{
    if(e.key==='Enter'||e.key==='ArrowDown'){
      const first=out.querySelector('.result');
      if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus();}
    }
    if(e.key==='Escape'){
      e.preventDefault();lookup.value='';lookup.oninput();lookup.blur();
    }
  };
  out.addEventListener('keydown',e=>{
    if(!lookup.value||!e.target.matches('.result'))return;
    if(e.key==='Escape'){lookup.focus();lookup.select();return;}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
    if(next?.matches('button'))next.focus();
    else if(e.key==='ArrowUp')lookup.focus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return;
    e.preventDefault();reveal(true);lookup.focus();lookup.select();
  });
  return {update,restore,visit,setPoint,preferredDay,county:()=>place?.county};
}
