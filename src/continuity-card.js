import {iso} from './realms.js';
import {boundaryCard} from './crown-card.js';
import {lineageCard,royalLink,currentLink} from './lineage-card.js';
import {transitionCard} from './transition-card.js';
import {wikiName,personEntry} from './wiki.js';

export function continuityCard(c,result,ui){
  const {make,t,title,titleAt,person,translate,day,jump,layer,roster}=ui;
  const {reason,path,rows,root,shared,failed,stop,crown}=result;
  const box=make('section','','continuityCard '+result.kind);
  const button=(text,action,cls)=>{
    const btn=make('button',text,cls);
    btn.onclick=action;
    return btn;
  };
  const dates=span=>iso(span.from)+(span.from===span.to?'':' – '+iso(span.to));
  if(root){
    box.append(make('strong',t('跨年推测 · ','Three-year estimate · ')+title(root)));
    const route=path.map(k=>k===c.bridge?.gap?'['+title(k)+']':title(k));
    box.append(make('p',route.join(' → ')+(shared?' ≡ '+title(root):''),'continuityPath'));
    if(c.bridge)box.append(make('small',t('方括号内的上级持有人断档。','The bracketed title lacks a living holder.')));
    if(shared)box.append(make('small',t('≡ 表示两顶头衔连续三年共主。','≡ marks three full years with the same holders.')));
    if(result.period){
      const {anchor,houses,prior}=result.period;
      const card=make('section','','periodCard');
      card.dataset.period=root;
      card.append(make('strong',translate(c.history.best.label)),
        make('small',t('本期对应头衔 · ','Title for this period · ')+title(root)));
      const id=ui.state.rows[root].holder;
      const ruler=make('p',t('在任 · ','Holder · '));
      ruler.append(wikiName(personEntry(ui.db,id),ui.locale,person(id)));
      card.append(ruler);
      if(houses.length)card.append(make('small',t('三年内在位家族 · ','Ruling houses in these years · ')+
        houses.map(h=>title(h)).join(' / ')));
      if(anchor){
        card.append(make('small',prior?
          t('从断档前的本地记录起，上级路径、塞尔柱家族任期与年度地图持续相符。',
            'The local liege path, Seljuk reigns and annual extents agree from the earlier record.'):
          t('同区样本有限。两端均相符，另核对以下时段的王位与年度地图。',
            'Sparse regional sample. Both endpoints match. Reigns and annual extents also agree over this span.')),
          make('p',dates(anchor),'periodDates'),
          make('small',t(anchor.extents+' 条轮廓，最低覆盖 ','Distinct extents '+anchor.extents+' · Minimum overlap ')+
            (100*anchor.minShare).toFixed(1)+'%'));
        const caption=anchor.side==='before'?t('断档前记录','Earlier record'):t('断档后记录','Later record');
        card.append(button(caption+' · '+iso(anchor.date)+' ›',()=>jump(anchor.date),'periodAnchor'));
      }
      card.append(button(t('查阅该头衔历任 ›','Browse title holders ›'),()=>roster(root),'periodRoster'));
      box.append(card);
    }
  }else{
    const message={
      bookmark:t('开局日沿用原记录。','Original records only on bookmarks.'),
      edge:t('图集范围内缺前一年或后一年。','An adjacent year is outside the atlas.'),
      path:t('原上级记录无法逐级连到同一在任政权。','Recorded lieges do not form a supported path to an active realm.'),
      overlap:t('本年轮廓覆盖不足，或有竞争记录。','Coverage is weak or disputed this year.'),
      scope:t('本年度政权尚无对应头衔。','No title mapping for this historical polity.'),
      identity:t('年度政权与上级路径的头衔或时期不符。','The title or its period does not match the annual polity.'),
      annual:t('相邻年份的轮廓不满足同一政权的覆盖要求。','The same polity does not meet the overlap test in both adjacent years.'),
      crown:t('三年内顶层头衔有变更或任期缺口。','The crown changed status or has an unfilled term.'),
      periodHouse:t('三年内的在位家族与年度政权不符。','A ruling house does not match this annual polity.'),
      periodPeer:t('三年内曾兼领同级或更高头衔，无法单独确认归属。','A ruler also held a crown of equal or higher rank in this window.'),
      periodAnchor:t('同区样本有限，王位与年度地图无法连续核对至断档任一端。','Sparse sample. Neither endpoint is connected by continuous reigns and matching annual extents.'),
      periodPrior:t('塞尔柱家族持有帝位，但断档前的本地记录、上级路径或年度地图未通过连续核对。',
        'A Seljuk emperor is recorded, but the earlier local record, liege path or annual extents fail the continuity check.'),
      change:t('三年内上级关系变动或头衔曾明确空缺。','A liege changed or a title was explicitly vacant.'),
      union:t('王位与帝位未能连续三年确认共主。','A shared monarch cannot be established for all three years.'),
      boundary:t('断档两端未能同时追溯到候选政权。','The two endpoints do not both trace to the proposed realm.'),
      transition:t('转隶两侧的记录、亲缘或任期不足以确认旧政权。','The change of realm lacks sufficient dated, family or tenure evidence for the earlier title.'),
      rerouted:t('两端政权相同，但中间曾转隶或明确空缺。','The same realm appears on both sides, but a liege changed or a title was vacant.'),
      split:t('同区已有记录分歧较大，未通过领地与持有人两项检查。','Known county or holder shares fall short of the two-thirds check.')
    };
    box.dataset.reason=reason;
    box.append(make('strong',t('跨年推演 · 保留未知','Three-year check · Unresolved')),
      make('p',(failed?title(failed)+' · ':'')+message[reason]));
    if(stop){
      const btn=button(dates(stop)+' ›',()=>jump(stop.from),'continuityStop');
      box.append(make('small',t('未通过的任期区间','Failed interval')),btn);
    }
  }
  if(reason!=='bookmark'&&(!result.recovery||result.recovery.kind==='transition')){
    const change=transitionCard(c,result,ui);
    if(change)box.append(change);
  }
  if(result.recovery&&(result.recovery.kind!=='transition'||result.recovery.terms))box.append(lineageCard(result,ui));
  if(root&&!result.recovery?.terms){
    const family=currentLink(result,ui);
    if(family)box.append(family);
  }
  if(result.boundary)box.append(boundaryCard(result.boundary,{make,t,title,titleAt,jump,sample:c.review.sample}));
  if(rows){
    const head=make('div','','continuityYears');
    for(const row of rows){
      const {year,hit,accepted}=row;
      const btn=button('',()=>jump(year*10000+101),accepted?'agrees':'fails');
      btn.dataset.year=year;
      const pct=hit?(100*hit.share).toFixed(1)+'%':'—';
      btn.append(make('span',String(year)+(accepted?'':' ×')),make('b',pct));
      if(row===rows[1])btn.setAttribute('aria-current','date');
      btn.title=(hit?translate(hit.label)+' · '+hit.id+' · ':'')+iso(year*10000+101);
      btn.setAttribute('aria-label',btn.title+' · '+pct+' · '+(accepted?t('通过','Pass'):t('不通过','Fail')));
      head.append(btn);
    }
    box.append(make('small',t('年度轮廓覆盖 · 点选跳至元旦','Overlap · go to 1 January')),head);
    const ids=new Set(rows.map(r=>r.hit?.id).filter(Boolean));
    box.append(make('small',translate(rows[1].hit.label)+' · '+[...ids].join(' / ')));
    if(ids.size===1&&rows.every(r=>r.hit))box.append(make('small',t('三年共用一条史料轮廓。','One extent record spans all three years.')));
    for(const r of rows.filter(r=>!r.accepted)){
      box.append(make('small',r.year+' · '+(r.hit?translate(r.hit.label)+
        t('，其他轮廓合计 ',' · Other extents ')+(100*r.other).toFixed(1)+'%':t('没有相交轮廓','No overlapping extent'))));
    }
    if((root||reason==='split')&&(!result.boundary||c.review.sample)){
      const s=c.review.sample;
      box.append(make('small',s?
        t('同区最多 · ','Area leader · ')+title(s.leader)+' · '+s.votes+'/'+s.total+t(' 领地，',' counties, ')+
          s.supporting+'/'+s.holders+t(' 人',' holders'):
        t('同区无可用的完整路径样本。','No traced comparison counties in this extent.'),'continuitySample'));
    }
  }
  if(crown){
    box.append(make('small',shared?t('三年内共同持有人','Joint holders in this window'):t('三年内顶层持有人','Crown holders in this window')));
    const list=make('div','','continuityTerms');
    for(const [i,span] of crown.entries()){
      if(i&&!result.recovery?.terms){
        const link=royalLink(crown[i-1].id,span.id,ui);
        if(link)list.append(link);
      }
      const btn=button('',()=>jump(span.from),'continuityTerm');
      btn.dataset.date=span.from;
      btn.append(make('span',person(span.id)),make('span',dates(span)+' ›'));
      if(day>=span.from&&day<=span.to)btn.setAttribute('aria-current','date');
      list.append(btn);
    }
    box.append(list,button(t('查看历任与百科 ›','Holders and articles ›'),()=>roster(root),'continuityRoster'),
      make('small',t('只推测顶层归属。当地持有人仍按原记录显示。','Top realm estimate only. Local holder records are unchanged.')));
  }
  const links=make('div','','continuityLinks');
  for(const [key,text] of [['review',t('归属复核','Review clues')],['history',t('史料补图','Historical fill')]])
    links.append(button(text+' ›',()=>layer(key)));
  box.append(links);
  return box;
}
