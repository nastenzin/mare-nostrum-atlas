import {iso,nextDay,previousDay,validDate} from './realms.js';
import {titleGroup} from './rulers.js';
import {jointTerms} from './crown-paths.js';
import {personEntry,wikiName} from './wiki.js';

export function routeCard(db,state,c,route,{make,t,title,person,jump,roster,locale}){
  const joint=route.kind==='joint';
  const box=make('section','','crownCard '+route.kind);
  const [a,b]=joint?[route.recorded,c.root]:[route.via,route.extra];
  const identity=id=>{
    const ref=personEntry(db,id);
    const name=ref.state==='exact'&&ref.titles?.[locale==='zh'?0:1];
    return {ref,name:name||person(id)};
  };
  const btn=(text,fn,cls)=>{
    const el=make('button',text,cls);
    el.onclick=fn;
    return el;
  };
  box.append(make('strong',joint?t('同人持有 · 头衔不同','One holder, distinct titles'):
    t('兼领分歧 · 两端持有人不同','Different holders at the two endpoints')));
  function line(path,label,cls){
    const names=path.map((key,i)=>{
      if(i===0)return title(key);
      const prior=state.rows[path[i-1]];
      return (cls==='heldPath'&&prior.liege!==key?' ≡ ':' → ')+title(key);
    });
    const {name}=identity(state.rows[path.at(-1)].holder);
    box.append(make('small',label),make('p',names.join('')+' · '+name,cls));
  }
  line(c.path,t('按持有人追溯 · 地图用色','Holder path · map colour'),'heldPath');
  line(route.direct,t('只按上级记录','Liege records only'),'recordedPath');
  box.append(make('small',t('≡ 表示兼领。上级记录的终点不能证明独立。','≡ means common holder. The end of a liege record does not prove independence.')));
  const holder=state.rows[a].holder;
  box.append(make('p',title(a)+' ≡ '+title(b),'crownPair'));
  const other=(state.held.get(holder)||[]).filter(k=>k!==a&&k!==b&&titleGroup(k)==='rulers');
  if(other.length)box.append(make('small',t('同日还持有 ','Other crowns on this date · ')+other.map(k=>title(k)).join(' / ')));
  const terms=jointTerms(db,a,b);
  box.append(make('small',t('共同任期 · 点人名查百科，点日期看地图','Shared terms · names open Wikipedia, dates open the map')));
  let current;
  for(const term of terms){
    const row=make('div','','crownTerm'),{ref,name}=identity(term.id);
    const jumpTo=btn(iso(term.from)+' – '+iso(term.to)+' ›',()=>jump(term.from));
    jumpTo.dataset.termStart=term.from;
    row.append(wikiName(ref,locale,name),jumpTo);
    if(term.from<=state.date&&state.date<=term.to){
      row.setAttribute('aria-current','date');current=term;
    }
    box.append(row);
  }
  if(current){
    const changes=make('div','','crownChanges');
    for(const [date,caption] of [[previousDay(current.from),t('开始前一日','Day before')],[nextDay(current.to),t('结束后一日','Day after')]]){
      if(!validDate(date))continue;
      const jumpTo=btn(caption,()=>jump(date));
      jumpTo.dataset.day=date;
      jumpTo.append(make('span',iso(date)+' ›'));
      changes.append(jumpTo);
    }
    box.append(changes);
  }
  const links=make('div','','crownLinks');
  for(const key of new Set([a,b,route.recorded,c.root])){
    if(titleGroup(key))links.append(btn(title(key)+t('历任 ›',' holders ›'),()=>roster(key)));
  }
  box.append(links);
  return box;
}

export function boundaryCard(boundary,{make,t,title,titleAt,jump,sample}){
  const {before,after,target,peers}=boundary;
  const box=make('div','','boundaryCard');
  box.append(make('strong',t('断档两端 · ','Gap endpoints · ')+title(target)));
  box.append(make('small',peers.length?
    t('同级兼领 · ','Other crowns of equal rank · ')+peers.map(k=>title(k)).join(' / '):
    sample?t('除同区样本外，还须核对断档两端。','Check both endpoints in addition to the regional sample.'):
    t('同区无完整路径，核对断档外的原记录。','No traced reference nearby. Check both sides of the gap.')));
  for(const [key,row,caption] of [['before',before,t('断档前','Before')],['after',after,t('断档后','After')]]){
    if(!row){
      box.append(make('small',caption+t(' · 无可查任期',' · No dated term')));
      continue;
    }
    const el=make('button','','boundaryRow');
    el.dataset.boundary=key;
    el.onclick=()=>jump(row.date);
    el.append(make('span',caption+' · '+iso(row.date)),
      make('span',(row.root?titleAt(row.root,row.date):t('未能追溯','Unresolved'))+' ›'));
    if(row.root!==target)el.classList.add('different');
    box.append(el);
  }
  box.append(make('small',t('日期只标出两次查询，不能证明期间一直由同一政权控制。','These two readings do not prove uninterrupted control.')));
  return box;
}
