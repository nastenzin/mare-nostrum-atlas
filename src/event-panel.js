import {places,coversYear} from './chronicle.js';
import {eventDate} from './atlas-index.js';
import {iso,previousDay,nextDay,validDate,yearOf} from './realms.js';
import {annualEvidence,eventTimeline,includeCursor,mapChanges} from './event-comparison.js';
import {localGrid} from './registration.js';
import {siteReason,km} from './registration-card.js';

// Keep just the active event's samples. Dates and language changes should
// not rebuild the year of CK3 history or alter its raw evidence.
export function renderComparison(view,state,ui){
  const {event:e}=view;
  const {out,t,tr,node,button,small,heading,place,history,label,select,back,mode,caption}=ui;
  const {year,ck,date}=state,day=eventDate(e);
  const original=places[e.place];
  const top=node('div','','compareTop');
  top.append(button(t('‹ 返回纪事','‹ Back to event'),'inline',back),
    button(ck?t('切到传统地图','Historical map'):t('切到 CK3','CK3 map'),'inline',()=>mode(!ck)));
  out.append(top,node('strong',tr(e.title),'compareTitle'),
    node('small',caption+' · '+tr(place.name),'compareCaption'));
  if(!day)out.append(small(t('纪事只记年份。下列日期用于查图。','Year-level entry. Dates below are map readings.')));
  if(ck){
    const key=place.county;
    const point=view.point??=ui.checkSite(original);
    const name=k=>ck.titleAt(k,date);
    const hd=heading(t('CK3 · ','CK3 · ')+(ck.hasCounty(key)?name(key):key));
    out.append(hd);
    if(point.status==='adjacent'){
      const other=key===point.linked?point.hits[0]:point.linked;
      const box=node('div','','pointNotice');
      box.append(node('span',t('地名关联','Linked')+' · '+name(point.linked)+' / '+
        t('坐标落点','Point')+' · '+name(point.hits[0])),
        button(t('查看','Inspect ')+name(other)+' ›','inline',()=>select(date,other)));
      out.append(box);
    }else if(point.status!=='inside'){
      out.append(node('p',point.status==='gap'?
        siteReason(point,t):
        point.status==='missing'?t('本机没有关联头衔。','No linked title in this installation.'):
        t('今地落在多个图形内，沿用地名关联。','Multiple outlines overlap. Using the linked county.'),'pointNotice'));
    }
    if(point.sample)out.append(button(t('位置核对 · 距边界约 ','Check location · distance to edge ')+km(point.distance)+' ›','inline siteLink',ui.inspectSite));
    if(ck.hasCounty(key)){
      const cache=view.traces??=new Map();
      if(!cache.has(key))cache.set(key,eventTimeline(ck.database,e,key));
      const rows=includeCursor(cache.get(key),ck.current(),key);
      const fields={
        holder:t('持有人','Holder'),liege:t('上级','Liege'),ruler:t('顶层领主','Ruler'),
        realm:t('顶层政权','Realm'),trace:t('追溯状态','Trace status'),life:t('在位证据','Holder status')
      };
      const changes=row=>row.changes.map(k=>fields[k]).join(' / ');
      if(day){
        const at=rows.find(r=>r.date===day);
        const diff=at&&changes(at);
        const summary=!validDate(previousDay(day))?t('前一日超出范围','Previous day out of range'):
          diff?t('事件日变化 · ','Event-day changes · ')+diff:
          !at?.root?t('事件日顶层归属未定','Unresolved realm on event date'):
          t('事件日与前一日相比未见变化','No change on the event date');
        out.append(node('div',summary,'compareSummary'));
        const controls=node('div','','compareSteps');
        const labels=[t('前一日','Day before'),t('事件日','Event day'),t('后一日','Day after')];
        [previousDay(day),day,nextDay(day)].forEach((d,i)=>{
          const btn=button(labels[i],'',()=>select(d,key));
          btn.disabled=!validDate(d);
          btn.title=iso(d);btn.dataset.step=String(i-1);
          btn.setAttribute('aria-pressed',String(d===date));
          controls.append(btn);
        });
        out.append(controls);
      }
      const current=rows.find(r=>r.date===date);
      if(current){
        const card=node('div','','compareCurrent');
        const line=(term,value)=>{
          const field=node('div');
          field.append(node('small',term),node('span',value));card.append(field);
        };
        card.append(node('strong',iso(date)));
        line(t('持有人','Holder'),current.holder?ck.person(current.holder):t('未核定','Unknown'));
        line(t('原始上级','Liege'),current.liege?name(current.liege):current.liege===''?
          t('明确无上级','None recorded explicitly'):t('未记录','Unrecorded'));
        line(t('顶层政权','Realm'),current.root?name(current.root)+' · '+ck.person(current.ruler):t('未能追溯','Unresolved'));
        out.append(card);
      }
      const delta=view.delta??=mapChanges(ck.database,e);
      const {from,to,changes:areas,counts}=delta;
      if(!areas.size)view.highlight=false;
      const box=node('div','','deltaBox');
      const toggle=button(t('标出全图变化','Highlight changes')+' · '+areas.size,'deltaToggle',()=>{
        view.highlight=!view.highlight;
        select(view.highlight&&date!==from?to:date,key);
      });
      toggle.disabled=!areas.size;
      toggle.setAttribute('aria-pressed',String(Boolean(view.highlight)));
      if(view.highlight)toggle.textContent=t('隐藏变化标记','Hide highlights')+' · '+areas.size;
      box.append(toggle);
      const pair=node('div','','deltaDates');
      for(const d of [from,to]){
        const btn=button(iso(d),'',()=>select(d,key));
        btn.dataset.endpoint=d;
        if(d===date)btn.setAttribute('aria-current','date');
        if(d===to)pair.append(node('span','→'));
        pair.append(btn);
      }
      box.append(pair);
      const legend={realm:t('顶层头衔变化','Different realm title'),ruler:t('同一顶层头衔换人','New ruler, same title'),
        holder:t('顶层不变，当地换人','New local holder only')};
      for(const k of ['realm','ruler','holder']){
        const item=node('div','','deltaKey '+k);
        item.append(node('span',legend[k]),node('b',String(counts[k])));
        box.append(item);
      }
      box.append(small(t('缺少完整路径 '+counts.unknown+' 处，未比较。按最高变化层级计数，共主也可能改变顶层头衔。变化未必由该事件引起。',
        counts.unknown+' incomplete traces excluded. Highest change per county. Shared crowns can affect titles. Changes need not be caused by the event.')));
      out.append(box);
      const inside=rows.filter(r=>coversYear(e,yearOf(r.date))&&r.changes.length);
      out.append(heading(t('本地变动日期','Local changes')+' · '+inside.length));
      for(const row of rows){
        const d=row.date;
        if(!row.changes.length&&d%10000!==101&&d!==day&&d!==date&&d%10000!==1231)continue;
        const btn=button('','compareRow',()=>select(d,key));
        btn.dataset.trace=d;
        if(d===date)btn.setAttribute('aria-current','date');
        const role=d===day?t('事件日','Event date'):!coversYear(e,yearOf(d))?t('邻年','Adjacent year'):
          d===date?t('当前','Selected'):t('年初','Start');
        btn.append(node('small',iso(d)),node('span',changes(row)||role));
        out.append(btn);
      }
      out.append(small(t('只比较生卒相符的持有人、原始上级和顶层归属。缺记录不等于易主。','Compares living holders, recorded lieges and traced realms. A gap does not imply a transfer.')));
    }
  }
  const annual=view.annual??=annualEvidence(e,history);
  out.append(heading(t('传统地图 · 今地落点','Historical map · point')));
  for(const row of annual){
    const btn=button('','compareRow annualRow',()=>select(row.year===e.year&&day?day:row.year*10000+101,place.county));
    btn.dataset.annual=row.year;
    if(row.year===year)btn.setAttribute('aria-current','date');
    btn.append(node('small',String(row.year)),node('span',row.ids.length?row.ids.map(label).join(' / '):t('无覆盖记录','No coverage')));
    out.append(btn);
  }
  out.append(small(t('年度轮廓只说明该点的图上覆盖，无法确定交接日或实际控制。','Annual coverage at this point cannot establish a transfer date or effective control.')));
  if(original.compare&&annual.some(r=>!r.ids.length)){
    const alternate=view.alternate??=annualEvidence(e,ui.nearbyHistory(original.compare));
    const distance=km(Math.hypot(...localGrid(original.xy).project(original.compare)));
    out.append(heading(t('西北对照点 · ','NW comparison · ')+distance));
    for(const r of alternate){
      out.append(node('div',r.year+' · '+(r.ids.map(label).join(' / ')||t('无覆盖记录','No coverage')),'sampleReading'));
    }
    out.append(small(t('邻近读数只适用于对照点。','These readings apply only to the comparison point.')));
  }
  if(!ck)out.append(button(t('在 CK3 逐日对照 ›','Compare by day in CK3 ›'),'guideMore',()=>mode(true)));
}
