import {records,places} from './chronicle.js';
import {fold} from './atlas-index.js';
import {format} from './time.js';
import {starts,stateAt,iso,yearOf} from './realms.js';
import {rulerIndex,inYear,titleGroup,rulerNames} from './rulers.js';
import {connections,subjects,byActor,byRealm} from './connections.js';
import {people,articles,sites,polityArticles} from './wiki-index.js';
import {entry,personEntry,eventEntry,placeEntry,polityEntry,siteEntries,wikiLinks} from './wiki.js';

const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  el.textContent=text;
  if(cls)el.className=cls;
  return el;
};

export function bookmarkPeople(db,date){
  const ids=new Set();
  for(const r of db.roster){
    if(r.date!==date||!r.id||!db.titles[r.title])continue;
    const p=db.people[r.id];
    if(p?.birth<=date&&p.death>date&&stateAt(db.titles[r.title],date).holder===r.id)ids.add(r.id);
  }
  return [...ids];
}

export function initIndex(context,visit,stop,visitDay,polities,visitPolity){
  const modal=$('wikiIndex'),scope=$('wikiScope'),query=$('wikiQuery'),rows=$('wikiRows');
  const crown=$('wikiCrown'),status=$('wikiStatus'),controls=$('wikiCrowns');
  let section,lang,db,items=[],matches=[],rendered=0,resume,route={},stack=[];
  const t=(zh,en)=>lang==='en'?en:zh;
  const tr=a=>a?.[lang==='en'?1:0]||a?.[1]||a?.[0];
  const titleName=key=>tr(rulerNames(db,key));
  const realmName=key=>{
    const f=polities.byKey.get(key)?.[0];
    return (lang==='zh'&&f?.zh)||subjects[key][0];
  };
  const bio=id=>tr(articles[people[id]?.[1]]);
  const isLinked=id=>people[id]&&(!db||db.people[id]&&personEntry(db,id).q===people[id][1]);
  const mentioned=key=>[...new Set(byRealm.get(key).flatMap(e=>connections.get(e.id).actors))].filter(isLinked);
  const groupIndex=()=>rulerIndex(db,scope.value);
  const current=()=>({...route,section,group:scope.value,term:query.value,key:crown.value,
    state:status.value,scroll:rows.scrollTop,limit:rendered,focus:[...rows.querySelectorAll('button')].indexOf(document.activeElement)});
  function jump(target){
    stack.push(current());
    if(stack.length>20)stack.shift();
    restore(target);
  }
  function action(label,fn,cls='wikiJump'){
    const btn=node('button',label,cls);
    btn.onclick=fn;
    return btn;
  }
  function item(ref,title,detail,words,locate){
    const tokens=[title,detail,ref.q,...ref.names,...(ref.titles||[]),...words];
    return {ref,title,detail,words:fold(tokens.filter(Boolean).join(' ')),locate};
  }
  function peopleList(){
    const holders=!controls.hidden?groupIndex().byPerson:null;
    const ids=route.member?[route.member]:route.actors?mentioned(route.actors):!db||scope.value==='featured'?Object.keys(people):
      holders?[...holders.keys()]:scope.value==='all'?Object.keys(db.people):bookmarkPeople(db,+scope.value);
    return ids.flatMap(id=>{
      const p=db?.people[id];
      if(db&&!p)return [];
      const q=people[id]?.[1];
      const ref=p?personEntry(db,id):entry(articles[q],q);
      const title=tr(ref.titles)||tr(p.label);
      const house=db?.names[p?.house];
      const life=p?[p.birth?yearOf(p.birth):'?',p.death?yearOf(p.death):'?'].join('–'):'';
      const detail=p?[tr(p.label)!==title&&tr(p.label),tr(house),life].filter(Boolean).join(' · '):'';
      const row=item(ref,title,detail,[id,...(house||[]),...(p?.label||[])]);
      row.id=id;
      if(holders)row.spans=holders.get(id);
      return [row];
    });
  }
  function rebuild(){
    scope.hidden=section!=='people'||!db;
    controls.hidden=scope.hidden||!['rulers','dukes'].includes(scope.value);
    $('wikiPeriods').hidden=controls.hidden;
    $('wikiHint').hidden=!controls.hidden;
    query.placeholder=controls.hidden?t('名称、别名或 Wikidata 编号','Name, alias or Wikidata ID'):
      t('姓名、头衔、在位年份或 Q 编号','Name, title, year or Q ID');
    if(!controls.hidden){
      crown.replaceChildren();
      const source=route.member?new Set(groupIndex().byPerson.get(route.member).map(s=>s.key)):groupIndex().crowns;
      const keys=[...source].sort((a,b)=>titleName(a).localeCompare(titleName(b),lang));
      crown.add(new Option(t('全部头衔','All titles')+' ('+keys.length+')',''));
      for(const k of keys)crown.add(new Option(titleName(k),k));
    }
    const selected=$('wikiTabs').querySelector('[data-section="'+section+'"]');
    for(const btn of $('wikiTabs').children)btn.setAttribute('aria-pressed',btn===selected);
    if(section==='people')items=peopleList();
    if(section==='places')items=Object.entries(places).filter(([key])=>!route.place||route.place===key).map(([key,p])=>{
      const related=siteEntries(key);
      const row=item(placeEntry(key,p),tr(p.name),p.name[lang==='zh'?1:0],
        [...p.aliases,...related.flatMap(h=>[h.q,...h.titles])],()=>visit(key));
      row.related=related;
      row.place=key;
      return row;
    });
    if(section==='events'){
      const events=route.person?byActor.get(route.person):route.realm?byRealm.get(route.realm):
        route.site?records.filter(e=>e.place===route.site):
        route.event?records.filter(e=>e.id===route.event):records;
      items=events.map(e=>{
        const date=(e.approx?t('约 ','c. '):'')+format(e.year,lang)+(e.until?' – '+format(e.until,lang):'')+
          (e.md?' · '+String(e.md).padStart(4,'0').replace(/(..)(..)/,'$1/$2'):'');
        const refs=connections.get(e.id);
        const linked=[sites[e.place],...(refs?.actors||[]).filter(isLinked).map(id=>people[id][1]),
          ...(refs?.realms||[]).map(key=>polityArticles[key])];
        const tags=linked.flatMap(q=>articles[q]);
        for(const key of refs?.realms||[])tags.push(realmName(key),subjects[key][0]);
        const row=item(eventEntry(e),tr(e.title),date+' · '+tr(places[e.place].name),
          [...places[e.place].name,...(e.aliases??[]),...tags],()=>visit(e.place,e));
        row.event=e;
        row.linked=linked;
        return row;
      });
    }
    if(section==='polities')items=[...byRealm].filter(([key])=>!route.subject||key===route.subject).map(([key,events])=>{
      const name=realmName(key),en=subjects[key][0];
      const year=events.find(e=>e.year===route.year)?.year||events[0].year;
      const f=polities.at(key,year);
      const row=item(polityEntry(key,[polities.byKey.get(key)?.[0]?.zh||en,en]),name,
        [name!==en&&en,events.length+t(' 条纪事',' events')].filter(Boolean).join(' · '),[key],
        f?()=>visitPolity(f,year):null);
      row.realm=key;
      row.mapLabel=year+t(' 年传统地图 ›',' atlas ›');
      return row;
    });
    if(section!=='events'&&items.length<1000){
      const collate=new Intl.Collator(lang);
      items.sort((a,b)=>collate.compare(a.title,b.title));
    }
    const path=$('wikiPath');
    path.replaceChildren();
    if(stack.length)path.append(action(t('‹ 返回','‹ Back'),()=>restore(stack.pop()),'wikiBack'));
    const subject=route.person?bio(route.person):route.realm?realmName(route.realm):route.site?tr(places[route.site].name):'';
    if(subject)path.append(node('strong',subject+t(' · 相关事件',' · related events')));
    else if(route.actors)path.append(node('strong',realmName(route.actors)+t(' · 纪事人物',' · people in events')));
    else if(route.member)path.append(node('strong',items[0]?.title));
    else if(route.event)path.append(node('strong',t('纪事详情','Event details')));
    else if(section==='polities')path.append(node('span',t('纪事涉及的传统地图政权，头衔仅作对照。','Polities in the chronicle. Titles are for comparison.')));
    if(subject||route.member||route.actors||route.event||route.subject||route.place){
      path.append(action(t('查看全部','Show all'),()=>jump({section,group:scope.value}),'wikiClear'));
    }
    path.hidden=!path.childElementCount;
    filter();
  }
  function filter(){
    const raw=controls.hidden?query.value:query.value.replace(/(\d{3,4})年/g,' $1 ');
    const terms=raw.trim().split(/\s+/).map(fold).filter(Boolean);
    const qid=query.value.trim().toUpperCase();
    const isId=/^Q[1-9]\d*$/.test(qid);
    if(!controls.hidden){
      const year=terms.find(q=>/^\d{3,4}$/.test(q)&&+q>=867&&+q<=1178);
      matches=[];
      for(const row of items){
        if(status.value&&!!row.ref.q!==(status.value==='linked'))continue;
        if(isId&&row.ref.q!==qid)continue;
        const words=terms.filter(q=>q!==year&&!row.words.includes(q));
        const spans=row.spans.filter(s=>{
          if(crown.value&&s.key!==crown.value)return false;
          if(year&&!inYear(s,+year))return false;
          if(!words.length)return true;
          const names=fold([s.key,...rulerNames(db,s.key)].join(' '));
          return words.every(q=>names.includes(q));
        });
        if(spans.length)matches.push({...row,spans,year:year&&+year});
      }
      matches.sort((a,b)=>a.spans[0].date-b.spans[0].date);
    }else if(isId)matches=items.filter(row=>row.ref.q===qid||row.related?.some(x=>x.q===qid)||row.linked?.includes(qid));
    else matches=terms.length?items.filter(row=>terms.every(q=>row.words.includes(q))):items;
    const count=matches.length+' / '+items.length;
    const linked=controls.hidden?0:matches.filter(r=>r.ref.q).length;
    $('wikiCount').textContent=!controls.hidden?
      count+t(' 人 · 直链 ',' people · articles ')+linked+t(' · 仅搜索 ',' · search only ')+(matches.length-linked):
      count+t(' 条',' entries')+
      (section==='people'&&!db?t(' · 进入 CK3 可浏览本机家谱',' · Open CK3 for the local family index'):'');
    rows.replaceChildren();rows.scrollTop=0;rendered=0;
    if(!matches.length)rows.append(node('p',t('未找到匹配项，请换用其他名称。','No match. Try a different name.')));
    appendRows();
  }
  function tenure(s,year){
    const line=node('div','','wikiTenure');
    if(crown.value===s.key)line.append(node('span',titleName(s.key)));
    else line.append(action(titleName(s.key)+' ›',()=>jump({section:'people',group:titleGroup(s.key),key:s.key}),'wikiTitleLink'));
    if(s.status!=='active'){
      const note=s.status==='superseded'?t('同日被覆盖','Superseded that day'):
        s.status==='undated'?t('生卒不全','Incomplete lifespan'):t('无相符日期','No matching dates');
      line.append(node('span',iso(s.date)+' · '+note));
      return line;
    }
    const day=year?Math.max(year*10000+101,s.from):s.from;
    const btn=node('button',t('看地图 ›','Map ›'),'wikiLocate');
    btn.title=t('查看当日地图 ','View map for ')+iso(day);
    btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>{
      resume={view:current(),stack};
      modal.close();
      visitDay(day,s.key);
    };
    line.append(node('span',iso(s.from)+' – '+iso(s.to)),btn);
    return line;
  }
  function linksFor(r){
    const line=node('div','','wikiRoutes');
    const link=(label,target)=>{
      const btn=action(label+' ›',()=>jump(target));
      btn.dataset.to=target.section;
      line.append(btn);
    };
    if(r.id){
      const events=byActor.get(r.id);
      if(events&&r.ref.q)link(t('相关事件','Events')+' '+events.length,{section:'events',person:r.id});
      if(db)for(const group of ['dukes','rulers']){
        if(group===scope.value||!rulerIndex(db,group).byPerson.has(r.id))continue;
        link(group==='dukes'?t('公爵级任期','Ducal terms'):t('王国与帝国级任期','Royal & imperial terms'),
          {section:'people',group,member:r.id});
      }
    }else if(r.place){
      const n=records.filter(e=>e.place===r.place).length;
      link(t('本地纪事 ','Local entries ')+n,{section:'events',site:r.place});
    }else if(r.event){
      link(tr(places[r.event.place].name),{section:'places',place:r.event.place});
      const related=connections.get(r.event.id);
      if(related){
        for(const id of related.actors)if(isLinked(id))link(bio(id),{section:'people',member:id});
        for(const key of related.realms)link(realmName(key),{section:'polities',subject:key,year:r.event.year});
      }
    }else if(r.realm){
      link(t('相关事件','Events'),{section:'events',realm:r.realm});
      const actors=mentioned(r.realm);
      if(actors.length)link(t('纪事人物 ','People in events ')+actors.length,{section:'people',actors:r.realm});
      if(db)for(const key of subjects[r.realm].slice(1)){
        const group=titleGroup(key);
        if(rulerIndex(db,group).crowns.has(key))link(t('对照 · ','Compare · ')+titleName(key),{section:'people',group,key});
      }
    }
    return line;
  }
  function appendRows(){
    const frag=document.createDocumentFragment();
    for(const r of matches.slice(rendered,rendered+30)){
      const row=node('article','','wikiResult');
      if(r.locate){
        const btn=node('button',r.mapLabel||t('定位 ›','Locate ›'),'wikiLocate');
        btn.onclick=()=>{modal.close();r.locate();};
        row.append(btn);
      }
      row.append(node('strong',r.title));
      if(r.detail)row.append(node('small',r.detail));
      if(route.event&&r.event)row.append(node('p',tr(r.event.text),'wikiAbstract'));
      for(const span of r.spans||[])row.append(tenure(span,r.year));
      row.append(wikiLinks(r.ref,lang));
      for(const h of r.related||[])row.append(wikiLinks(h,lang));
      const links=linksFor(r);
      if(links.childElementCount)row.append(links);
      frag.append(row);
      rendered++;
    }
    if(rendered<matches.length){
      const next=node('button',t('显示更多','Show more'),'wikiMore');
      next.onclick=()=>{next.remove();appendRows();};
      frag.append(next);
    }
    rows.append(frag);
  }
  query.oninput=filter;
  scope.onchange=()=>{route={};status.value='';rebuild();};
  crown.onchange=status.onchange=filter;
  for(const btn of $('wikiTabs').children)btn.onclick=()=>{
    section=btn.dataset.section;route={};stack=[];query.value='';rebuild();
  };
  function restore(view){
    route=view;
    section=view.section;
    scope.value=view.group||'featured';
    query.value=view.term||'';
    status.value=view.state||'';
    rebuild();
    if(!controls.hidden&&view.key&&groupIndex().crowns.has(view.key)){
      crown.value=view.key;
      filter();
    }
    while(rendered<matches.length&&rendered<view.limit){
      rows.querySelector('.wikiMore')?.remove();
      appendRows();
    }
    rows.scrollTop=view.scroll||0;
    const focus=rows.querySelectorAll('button')[view.focus];
    (focus||$('wikiPath').querySelector('button')||query).focus({preventScroll:true});
  }
  function show(view={},history=[]){
    stop();
    resume=null;
    ({lang,db}=context());
    stack=history;
    scope.replaceChildren(new Option(t('重点人物','Featured'),'featured'));
    if(db){
      for(const d of starts)scope.add(new Option(iso(d)+t(' 开局',' start'),String(d)));
      scope.add(new Option(t('王国与帝国级头衔','Kingdom & empire titles'),'rulers'));
      scope.add(new Option(t('公爵级头衔','Duchy titles'),'dukes'));
      scope.add(new Option(t('全部本机家谱','All local people'),'all'));
    }
    const group=[...scope.options].some(option=>option.value===view.group)?view.group:'featured';
    modal.showModal();
    restore({...view,group,section:view.section||(db?'people':'places')});
  }
  $('openWiki').onclick=()=>{
    if(resume&&context().db)show(resume.view,resume.stack);
    else show();
    resume=null;
  };
  modal.onclose=()=>{rows.replaceChildren();items=[];matches=[];db=null;};
  return {show,open(params){
    const tab=params.get('wiki');
    if(['people','places','events','polities'].includes(tab))show({section:tab,group:params.get('roster'),
      term:params.get('term'),key:params.get('crown')});
  }};
}
