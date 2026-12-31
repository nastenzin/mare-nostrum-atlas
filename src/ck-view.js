import {snapshot,iso,relatives,rank,yearOf,starts,stateAt,previousDay,nextDay} from './realms.js';
import {realmReading} from './upper-realm.js';
import {regionalLink} from './regional.js';
import {continuityCheck} from './continuity.js';
import {continuityCard} from './continuity-card.js';
import {bookmarkReview} from './bookmarks.js';
import {bookmarkCard} from './bookmark-card.js';
import {gapNames} from './lineage-card.js';
import {compareRoutes} from './crown-paths.js';
import {routeCard} from './crown-card.js';
import {criteria} from './allegiance.js';
import {contextNotes} from './history-notes.js';
import {hash} from './hash.js';
import {fold,score} from './atlas-index.js';
import {entry,wikiLinks,wikiName,personEntry,personQid} from './wiki.js';
import {articles} from './wiki-index.js';
import {tracedCounty,titleGroup,rulerIndex,rulerNames,holderWindow} from './rulers.js';
import {byActor} from './connections.js';

const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{
  const el=document.createElement(tag);
  el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
const known={
  '122':['哈罗德·戈德温森','Harold Godwinson'],
  '140':['威廉·诺曼底','William of Normandy'],
  '226000':['萨拉丁（优素福）','Saladin (Yusuf)'],
  '223523':['鲍德温四世（博杜安）','Baldwin IV (Baudouin)'],
  '215530':['曼努埃尔一世','Manuel I'],
  '225000':['基利杰·阿尔斯兰二世','Kilij Arslan II']
};
const palette={
  k_england:'#b54b44',e_byzantium:'#93518c',k_france:'#4c77b1',k_east_francia:'#477e84',
  k_lotharingia:'#b87b42',k_italy:'#5e8e69',e_hre:'#afa487',k_egypt:'#4d927d',
  k_jerusalem:'#dbc28e',k_rum:'#3c989f',e_arabia:'#54834b',d_normandy:'#d48263',
  A:'#4d8d77',B:'#6492c1',C:'#d4a24f',D:'#a19a89',none:'#a19a89'
};
function tint(key){
  const n=hash(key)>>>0;
  return palette[key]||'hsl('+(n%360)+' '+(32+(n>>9&15))+'% '+(47+(n>>15&15))+'%)';
}
function groupOf(c,s,lens,db){
  const active=c.r.status==='alive';
  if(lens==='evidence')return active?'A':c.possible?.grade||'D';
  if(lens==='county')return c.k;
  if(lens==='culture')return c.r.culture||'none';
  if(lens==='faith')return c.r.rite||c.r.faith||'none';
  if(lens==='house')return active&&db.people[c.r.holder].dynasty||'none';
  if(lens==='realm'||lens==='bookmark')return c.root||'none';
  if(lens==='review')return c.review.root||'none';
  if(lens==='history')return c.root||c.supplement?.id||'none';
  if(lens==='estimate')return c.root||c.guess||'none';
  if(lens==='vassal'){
    if(!c.root)return 'none';
    const holder=s.rows[c.root].holder;
    return c.path.findLast(k=>s.rows[k].holder!==holder)||c.root;
  }
  return c.legal.find(k=>rank(k)===({duchy:2,kingdom:3,empire:4})[lens])||'none';
}

export function createView(db,choose,jump,atlas,showIndex){
  if(db.schema!==2)throw new Error('Rebuild local CK3 data for county registration');
  const sourcePolygons=new Map(atlas.map(f=>[f.id,f.geometry]));
  const countyIds=new Set(db.features.map(f=>f.id));
  $('ckVersion').textContent=db.meta.version;
  let state,lens,locale,groups,features,byId,labels;
  let reviewFilter='',gapFilter='';
  let regionalCounts,continuityCounts,bookmarkCounts,filterNames,realmCounts;
  const t=(zh,en)=>locale==='zh'?zh:en;
  const regionalLabel=kind=>({
    recorded:t('有记录','Recorded'),supported:t('上级推测','Estimates'),unknown:t('未着色','Uncoloured')
  })[kind];
  const verdict=status=>({
    continued:t('跨年推测','Three-year'),
    joint:t('同人异衔','Shared titles'),detour:t('兼领分歧','Divergence'),
    traced:t('已追溯','Traced'),aligned:t('推测相符','Aligned'),disputed:t('线索冲突','Conflict'),
    limited:t('依据不足','Limited'),unknown:t('未能推断','Unknown')
  })[status];
  const filterLabel=kind=>realmCounts?({
    traced:t('已追溯','Traced'),upper:t('仅上级','Upper only'),
    disputed:t('冲突','Conflict'),unknown:t('未定','Unknown')
  })[kind]:lens==='bookmark'?({
    traced:t('原路径完整','Traced'),parallel:t('兼领推测','Same holder'),
    partial:t('仅到地方','Partial'),unknown:t('仍待核对','Unresolved')
  })[kind]:lens==='regional'?regionalLabel(kind):
    lens==='continuity'&&kind==='aligned'?t('复核相符','Reviewed'):verdict(kind);
  const setLayer=key=>{$('lens').value=key;$('lens').onchange();};
  function trend(){
    const compare=lens==='history';
    const show=(lens==='evidence'||compare)&&db.annual?.length===312;
    $('trend').hidden=!show;
    if(!show)return;
    const plot=$('plot'),ctx=plot.getContext('2d'),count=db.features.length;
    const year=Math.floor(state.date/10000);
    ctx.clearRect(0,0,624,128);
    db.annual.forEach(([a,r,,,hist=0],i)=>{
      for(const [value,fill] of [[compare?r+hist:a,compare?'#c99049':'#7ab4a2'],[r,'#285b52']]){
        ctx.fillStyle=fill;ctx.fillRect(i*2,128,2,-value/count*128);
      }
    });
    ctx.fillStyle='#d17737';ctx.fillRect((year-867)*2,0,4,128);
    const describe=y=>{
      const [a,r,,,hist=0]=db.annual[y-867];
      $('sampleReadout').textContent=y+t(' · 追溯 ',' · Traced ')+Math.round(100*r/count)+'%'+
        (compare?t(' · 含补图 ',' · With fill ')+Math.round(100*(r+hist)/count)+'%':t(' · 在世 ',' · Alive ')+Math.round(100*a/count)+'%');
    };
    const toYear=e=>867+Math.max(0,Math.min(311,Math.floor(e.offsetX/plot.clientWidth*312)));
    plot.onpointermove=e=>describe(toYear(e));
    plot.onpointerleave=()=>describe(year);
    plot.onclick=e=>jump(toYear(e)*10000+101);
    $('sampleYear').value=year;
    $('sampleYear').oninput=e=>describe(+e.target.value);
    $('sampleYear').onchange=e=>jump(+e.target.value*10000+101);
    describe(year);
  }
  const translate=(pair,i=locale==='zh'?0:1)=>pair?.[i]||pair?.[1]||'';
  const evidence=()=>({
    A:t('A · 生卒相符','A · Lifespan matches'),B:t('B · 另有继承佐证','B · Corroborated lead'),
    C:t('C · 单一家谱线索','C · Family lead'),D:t('D · 持有人未知','D · Unknown holder'),
    none:t('归属未定','Unresolved')
  });
  function title(k,index){
    if(!k)return t('未记录','Unrecorded');
    if(db.context.entries[k])return translate(db.context.entries[k].label,index);
    if(!db.names[k])return evidence()[k]||k;
    return translate(db.names[state.rows[k]?.name]||rulerNames(db,k),index);
  }
  const person=(id,index)=>translate(known[id]||db.people[id]?.label,index)||id||'—';
  const alive=k=>state.rows[k]?.status==='alive';
  const holder=k=>alive(k)?state.rows[k].holder:null;
  const keywords=k=>[k,...(rank(k)===2?rulerNames(db,k):db.names[k]||[]),...(db.context.entries[k]?.label||[]),...(db.names[state.rows[k]?.name]||[])];
  const personWords=id=>[id,...(known[id]||[]),...(db.people[id]?.label||[]),...(db.names[db.people[id]?.house]||[]),
    ...(articles[personQid(id,db.people[id],db)]||[])];
  const official=k=>title(k)+(alive(k)?' · '+person(holder(k)):'');
  // Each snapshot/lens gets fresh items. A date change invalidates holder,
  // liege and evidence terms even if the county geometry is unchanged.
  function searchText(f){
    const {id:k,c,key,signals,gap}=f;
    return f.search??=[...(gapNames[gap]||[]),...keywords(k),...keywords(key),...personWords(holder(k)),
      ...personWords(c.possible?.id),...c.path.flatMap(a=>[...keywords(a),...personWords(holder(a))]),
      ...keywords(c.r.liege),...signals.flatMap(a=>keywords(a))].join(' ').toLowerCase();
  }
  function compute(date,language,layer){
    const shade=layer==='realm'&&$('upperRealm').checked;
    const changed=lens!==layer||state?.date!==date||shade!==Boolean(realmCounts);
    if(!changed&&language===locale)return;
    if(changed)reviewFilter=gapFilter='';
    realmCounts=shade?{traced:0,upper:0,disputed:0,unknown:0}:null;
    if(state?.date!==date)state=snapshot(db,date);
    lens=layer;locale=language;
    groups=new Map();
    regionalCounts={recorded:0,supported:0,unknown:0};
    const check=lens==='continuity'?continuityCheck(db,state):null;
    const audit=lens==='bookmark'?bookmarkReview(state):null;
    bookmarkCounts=audit?{traced:0,parallel:0,partial:0,unknown:0}:null;
    const reviewing=lens==='review'||!!check;
    continuityCounts={continued:0,aligned:0,disputed:0,unknown:0,joint:0,detour:0};
    filterNames=new Map(audit?[]:Object.entries(gapNames));
    features=db.features.map((f,i)=>{
      const c=state.counties[i],k=f.id;
      const regional=lens==='regional'?regionalLink(state,c):null;
      if(regional)regionalCounts[regional.kind]++;
      const continuity=check?.(c);
      const route=continuity&&compareRoutes(state,c);
      if(route)continuityCounts[route.kind]++;
      if(continuity&&continuity.kind!=='traced')continuityCounts[continuity.kind]++;
      const bookmark=audit?.(c);
      if(bookmark)bookmarkCounts[bookmark.kind]++;
      const reading=shade?realmReading(state,c):null;
      if(reading)realmCounts[reading.kind]++;
      const kind=reading?.kind??bookmark?.kind??route?.kind??regional?.kind??continuity?.kind??(lens==='review'?c.review.status:'');
      const key=reading?reading.key:bookmark?(bookmark.key||'none'):continuity?(continuity.root||'none'):regional?.key??groupOf(c,state,lens,db);
      const extra=lens==='history'&&c.supplement;
      if(!groups.has(key))groups.set(key,{key,name:title(key),items:[],area:0,color:tint(extra?.polity||key),extra});
      const g=groups.get(key);
      if(kind==='partial')g.name=t('可追至','Up to')+' · '+title(key);
      const style=kind==='upper'?'upper':kind==='parallel'?'estimated':kind==='partial'||kind==='continued'?'continued':kind==='disputed'?'disputed':
        key==='none'?'unresolved':extra?'historical':
        regional?.kind==='supported'||(lens==='estimate'&&c.guess)||(reviewing&&!c.root)?'estimated':'';
      const label=title(k);
      const signals=reading?.path??(bookmark?bookmark.links?.flatMap(x=>x.path)||[]:reviewing?[c.indirect,c.bridge?.root,...c.familyRoots,c.history?.best.id,c.review.sample?.root,
        ...(continuity?.path||[]),...(route?.direct||[]),...(continuity?.boundary?.peers||[])].filter(Boolean):[]);
      const gap=continuity?.recovery?.kind;
      if(bookmark?.gap)filterNames.set(bookmark.gap,[title(bookmark.gap,0),title(bookmark.gap,1)]);
      if(bookmark?.conflict)filterNames.set('conflict',['兼领分歧','Conflicts']);
      const period=continuity?.period?key:null;
      if(period)filterNames.set(period,c.history.best.label);
      const item={...f,c,key,label,color:g.color,style,signals,regional,continuity,bookmark,reading,kind,route,gap,period,sourceShape:extra?sourcePolygons.get(key):null,
        tip:(kind==='upper'?t('仅上级 · ','Upper only · '):kind==='disputed'?t('线索冲突 · ','Conflict · '):reviewing||bookmark?filterLabel(kind)+' · ':extra?t('史料交叠 · ','Historic overlap · '):style==='estimated'?t('推测 · ','Estimate · '):'')+
          (period?translate(c.history.best.label)+' · ':gap?translate(gapNames[gap])+' · ':'')+label+(key!==k?'  ·  '+g.name:'')+'  /  '+
          (holder(k)?person(holder(k)):possibleName(c))};
      g.items.push(item);g.area+=f.properties.area_km2;
      return item;
    });
    byId=new Map(features.map(f=>[f.id,f]));
    groups=[...groups.values()].sort((a,b)=>lens==='evidence'?a.key.localeCompare(b.key):
      (a.key==='none')-(b.key==='none')||b.area-a.area);
    labels=[];
    for(const g of groups){
      let x=0,y=0;
      for(const {properties:p} of g.items){x+=p.anchor[0]*p.area_km2;y+=p.anchor[1]*p.area_km2;}
      x/=g.area;y/=g.area;
      const cost=({properties:p})=>((p.anchor[0]-x)**2*.55+(p.anchor[1]-y)**2);
      // Put the group label on an actual county, even for disconnected realms.
      const traced=reviewing||audit||shade?g.items.filter(item=>item.c.root):[];
      if(shade){
        g.upper=g.items.filter(item=>item.kind==='upper').length;
        if(g.upper&&!traced.length)g.name=title(g.key)+' ?';
      }
      const middle=(traced.length?traced:g.items).reduce((a,b)=>cost(a)<cost(b)?a:b);
      const leads=shade&&traced.length?traced:g.items;
      g.lead=leads.find(f=>holder(f.id)&&holder(f.id)===holder(g.key))||middle;
      if(lens!=='evidence'&&g.key!=='none'){
        labels.push({name:g.name,label:g.name,properties:{polity_id:g.key,area_km2:g.area,anchor:middle.properties.anchor}});
      }
    }
  }
  function possibleName(c){
    return c.possible?t('候选 ','Lead ')+person(c.possible.id):t('持有人不明','Unknown holder');
  }
  function filters(){
    const bar=$('reviewFilters');
    const counts=lens==='regional'?regionalCounts:lens==='continuity'?continuityCounts:bookmarkCounts||realmCounts;
    bar.classList.toggle('realmKey',!!realmCounts);
    bar.hidden=lens!=='review'&&!counts;
    if(bar.hidden)return;
    bar.replaceChildren();
    for(const kind of counts?Object.keys(counts):['aligned','disputed','limited','unknown']){
      const n=counts?counts[kind]:state.counts[kind==='unknown'?'reviewUnknown':kind];
      const btn=make('button',filterLabel(kind));
      btn.dataset.review=kind;
      btn.append(make('b',n));
      btn.title=t('点选筛选列表，再点取消','Filter list. Select again to clear.');
      btn.disabled=!n;
      btn.setAttribute('aria-pressed',kind===reviewFilter);
      btn.onclick=()=>{
        gapFilter='';
        reviewFilter=reviewFilter===kind?'':kind;
        $('items').scrollTop=0;
        for(const b of bar.children)b.setAttribute('aria-pressed',b.dataset.review===reviewFilter);
        list();
      };
      bar.append(btn);
    }
  }
  function realmLens(){
    return ['realm','history','estimate','review','continuity','bookmark'].includes(lens);
  }
  function groupHeading(detail=false){
    const heading=detail?t('伯爵领详情','County details'):
      realmLens()?t('政权图例','Realm legend'):t('分组图例','Map legend');
    $('legendTitle').replaceChildren(make('span',heading,'openTitle'),
      make('span',$('lens').selectedOptions[0].textContent,'closedTitle'));
    $('count').textContent=groups.filter(g=>g.key!=='none').length;
  }
  function list(){
    const q=$('search').value.trim().toLowerCase();
    const items=$('items');
    const row=(text,detail,colour,item,kind='')=>{
      const btn=make('button','','row');
      const chip=make('span','','swatch '+kind);
      if(kind!=='disputed')chip.style.backgroundColor=realmCounts&&kind==='unknown'?'#d5c8ae':colour;
      const box=make('span',text,'ckName');
      if(detail)box.append(make('small',detail));
      btn.append(chip,box);
      btn.onclick=()=>choose(item.id,true);
      return btn;
    };
    const inGroup=(f,filter)=>!filter||filter===f.gap||filter===f.period||filter===f.bookmark?.gap||
      (filter==='conflict'&&f.bookmark?.conflict);
    if(q||reviewFilter||gapFilter){
      const filtered=features.filter(f=>(!reviewFilter||f.kind===reviewFilter)&&inGroup(f,gapFilter)&&(!q||searchText(f).includes(q))).sort((a,b)=>
        Number(keywords(b.id).join(' ').toLowerCase().includes(q))-Number(keywords(a.id).join(' ').toLowerCase().includes(q)));
      $('legendTitle').textContent=t('匹配领地','Matches');
      $('count').textContent=filtered.length+' / '+features.length;
      items.replaceChildren(...filtered.map(f=>{
        const kind=f.kind;
        const detail=[f.period?translate(f.c.history.best.label):f.gap?translate(gapNames[f.gap]):kind&&filterLabel(kind),f.key!=='none'&&title(f.key),
          f.route?title(f.route.recorded):holder(f.id)&&person(holder(f.id))].filter(Boolean);
        return row(f.label,detail.join(' · '),f.color,f,kind);
      }));
    }else{
      groupHeading();
      items.replaceChildren(...groups.flatMap(g=>{
        if(realmCounts&&g.key==='none'){
          return ['disputed','unknown'].filter(kind=>realmCounts[kind]).map(kind=>
            row(filterLabel(kind),realmCounts[kind]+t(' 个伯爵领',' counties'),g.color,g.items.find(i=>i.kind===kind),kind));
        }
        const head=holder(g.key);
        if(realmCounts&&g.upper){
          const n=g.items.length-g.upper;
          const detail=[head&&person(head),n&&filterLabel('traced')+' '+n,filterLabel('upper')+' '+g.upper].filter(Boolean).join(' · ');
          return row(g.name,detail,g.color,g.lead,n?'mixed':'upper');
        }
        const aligned=g.items.filter(f=>['aligned','continued','supported','parallel'].includes(f.kind)).length;
        const detail=[g.extra?'Cliopatria':head?person(head):'',lens!=='county'?g.items.length+t(' 个伯爵领',' counties'):'',
          aligned?t('含推测 ','incl. estimates ')+aligned:''].filter(Boolean).join(' · ');
        return row(g.name,detail,g.color,g.lead,g.lead.kind==='partial'?'partial':'');
      }));
    }
    if(!items.childElementCount)items.append(make('p',t('无匹配条目','No matches')));
    if(lens==='bookmark'&&!bookmarkCounts)items.prepend(dateButtons());
    const byGap=bookmarkCounts&&reviewFilter&&reviewFilter!=='traced';
    if(byGap||lens==='continuity'&&(!reviewFilter||reviewFilter==='continued')){
      const bar=make('div','','gapFilters');
      for(const [kind,names] of filterNames){
        const n=features.filter(f=>(!byGap||f.kind===reviewFilter)&&inGroup(f,kind)&&(!q||searchText(f).includes(q))).length;
        if(!n&&gapFilter!==kind)continue;
        const btn=make('button',translate(names)+' · '+n+(gapFilter===kind?' ×':' ›'));
        btn.dataset.gap=kind;
        if(kind==='conflict')btn.title=t('仅看兼领分歧','Conflicting paths only');
        else if(byGap)btn.title=t('按中断的上级筛选','Filter by vacant liege')+' · '+kind;
        else if(!gapNames[kind])btn.title=t('按年度政权筛选跨年推测','Filter estimates by annual polity');
        btn.setAttribute('aria-pressed',gapFilter===kind);
        btn.onclick=()=>{
          gapFilter=gapFilter===kind?'':kind;
          items.scrollTop=0;
          list();
        };
        bar.append(btn);
      }
      if(bar.childElementCount)items.prepend(bar);
    }
  }
  function dateButtons(){
    const bar=make('div','','gapFilters');
    for(const day of starts){
      const btn=make('button',iso(day));
      btn.dataset.start=day;
      btn.onclick=()=>jump(day);
      bar.append(btn);
    }
    return bar;
  }
  function explanation(c){
    const {status,root,sample}=c.review;
    const card=make('div','','verdict '+status);
    const add=(label,text)=>{
      const p=make('p',text);
      p.prepend(make('small',label));
      card.append(p);
    };
    const prefix=lens==='review'?'':t('归属复核 · ','Review · ');
    card.append(make('strong',prefix+verdict(status)+(root?' · '+title(root):'')));
    if(status==='traced'){
      card.append(make('p',t('沿用原持有关系路径，不以推测改写。','Recorded path retained.')));
      return card;
    }
    if(starts.includes(state.date)){
      card.append(make('p',t('开局日保留缺口。','Gaps stay open on bookmark dates.')));
      return card;
    }
    const descriptions={
      aligned:t('至少两类线索相符。虚线仅示可能归属。','At least two clues agree. Dashed boundaries mark estimates.'),
      disputed:t('线索指向不同政权，保留未知。','Clues point to different realms. Left unresolved.'),
      limited:t('缺少相互支持的线索，暂不补色。','Insufficient corroboration. Left unresolved.'),
      unknown:t('没有足够的政权线索。','No usable realm clues.')
    };
    if(lens==='review')card.append(make('p',descriptions[status]));
    else if(status==='disputed')card.append(make('p',t('复核图保留未知，可对照各条线索。','Unresolved in the review layer. Compare the clues.')));
    if(lens==='review'){
      const {r,bridge,possible}=c;
      if(c.indirect)add(t('原上级路径','Recorded liege path'),title(r.liege)+(r.liege===c.indirect?'':' → '+title(c.indirect)));
      if(bridge){
        const gap=state.rows[bridge.gap];
        add(t('跨过一处断点','One break in the path'),bridge.path.map(k=>k===bridge.gap?'['+title(k)+']':title(k)).join(' → '));
        card.append(make('small',title(bridge.gap)+(gap.status==='dead'?t(' · 原持有人已故',' · Holder died'):t(' · 空缺',' · Vacant'))+
          t('。沿用上级记录 ',' · Liege record ')+(gap.liegeDate?iso(gap.liegeDate):'—')));
      }
      if(possible){
        add(possible.grade==='B'?t('同日承接者的在手头衔','Other holdings of the recipient'):
          t('家谱弱线索 · 仅提示分歧','Family lead · warnings only'),
          person(possible.id)+' → '+(c.familyRoots.map(k=>title(k)).join(' / ')||t('未追溯到政权','No traced realm')));
      }
      if(c.history){
        const hit=c.history.best;
        add(t('年度范围交叠','Annual extent'),translate(hit.label)+' · '+(100*hit.share).toFixed(1)+'%');
        card.append(make('small',hit.id+' · '+hit.start+'–'+hit.end));
        if(sample){
          add(t('同一轮廓内已追溯样本','Traced within this outline'),
            (sample.root?title(sample.root):t('未达门槛','Below threshold'))+' · '+
            sample.votes+'/'+sample.total+t(' 领地，',' counties, ')+sample.supporting+'/'+sample.holders+t(' 人',' holders'));
        }else card.append(make('small',c.history.strong?t('没有可用的同区样本。','No usable reference counties.'):
          t('交叠不足或存在竞争记录。','Low or competing overlap.')));
        card.append(make('small',t('需至少 '+criteria.counties+' 个领地、'+criteria.holders+' 名持有人支持同一政权，两项均占 '+criteria.share*100+'% 以上。',
          'Requires '+criteria.counties+' counties and '+criteria.holders+' holders supporting one realm, with at least '+criteria.share*100+'% on both measures.')));
      }
    }
    const target=lens==='review'?'history':'review';
    const jump=make('button',target==='review'?t('查看归属复核 ›','Review clues ›'):t('查看史料交叠 ›','View historical overlap ›'));
    jump.onclick=()=>setLayer(target);
    card.append(jump);
    if(lens==='review'&&status==='limited'&&(c.indirect||c.bridge)){
      const extend=make('button',t('查看跨年推演 ›','Check three years ›'),'tryContinuity');
      extend.onclick=()=>setLayer('continuity');
      card.append(extend);
    }
    return card;
  }
  function upperCard({key,path,gaps,blocked}){
    const box=make('section','','upperCard');
    const level=rank(key)===4?t('帝国','Empire'):t('王国','Kingdom');
    const head=make('strong',t('可追至','Upper only · ')+level+' · '+title(key));
    head.style.setProperty('--realm',tint(key));
    box.append(head,make('p',t('在任者 · ','Holder · ')+person(holder(key))+' · '+iso(state.date)));
    if(gaps.length)box.append(make('p',gaps.map(k=>title(k)).join(t('、',', '))+
      t('的原持有人已故，继任者未确认。',' — recorded holders have died. Successors are unconfirmed.')));
    if(blocked)box.append(make('p',title(blocked)+
      t('缺少在任记录，不能据此认定王国独立。',' has no verified holder. Independence is not established.')));
    const trail=make('details');
    trail.append(make('summary',t('上级记录与起日','Liege records and dates')));
    for(const k of path.slice(0,-1)){
      const r=state.rows[k];
      trail.append(make('p',title(k)+' → '+title(r.liege)),make('small',iso(r.liegeDate)+' · '+k+' → '+r.liege));
    }
    box.append(trail,make('small',t('浅色斜纹仅示可能归属，不计入已追溯。','Stripes indicate possible allegiance, excluded from traced totals.')));
    return box;
  }
  function tenureCard(c){
    const {current,before,after,from,to}=holderWindow(db,c.k,state.date);
    const box=make('details','','countyTerms');
    box.open=!current;
    const dates=(a,b)=>iso(a)+' – '+iso(b);
    box.append(make('summary',current?t('本任与前后记录','County tenures'):t('伯爵领持有人记录断档','Gap in county holders')),
      make('strong',dates(from,to)));
    if(current)box.append(make('span',person(current.id)));
    const step=(text,day)=>{
      const btn=make('button','','termJump');
      btn.append(make('span',text),make('span',iso(day)+' ›'));
      btn.dataset.term=day;
      btn.onclick=()=>jump(day);
      box.append(btn);
    };
    if(before)step(t('前次末日','Previous end')+' · '+person(before.id),before.to);
    if(current&&from>8670101&&before?.to!==previousDay(from))step(t('查看此前断档','Earlier gap'),previousDay(from));
    if(current&&to<11781231&&after?.from!==nextDay(to))step(t('查看随后断档','Later gap'),nextDay(to));
    if(after)step(t('下次起日','Next start')+' · '+person(after.id),after.from);
    box.append(make('small',t('限图集时段。任期按任命和生卒截断。记录空白不能证明空位。','Atlas range only. Terms respect appointments and lifespans. Missing data does not prove vacancy.')));
    return box;
  }
  function liegeCard(c,link){
    const {key,kind}=link,box=make('section','','liegeCard '+kind);
    if(kind==='unknown'){
      box.append(make('strong',t('上级未着色','No liege colour')),make('p',
        c.r.liege===''?t('原记录明确无上级。','Explicitly no liege.'):
        !c.r.liege?t('未载上级头衔。','No recorded liege title.'):
        !holder(c.r.liege)?t('上级持有人记录不完整。','No active holder on the liege title.'):
        starts.includes(state.date)?t('开局日不补推测。','No estimates on bookmarks.'):
        t('缺少一致的地方上级证据。','Insufficient consistent evidence for this liege.')));
      return box;
    }
    const term=holderWindow(db,key,state.date).current;
    box.append(make('strong',(kind==='supported'?t('上级推测','Likely liege'):t('记录上级','Recorded liege'))+' · '+title(key)),
      make('p',person(holder(key))+(term?' · '+iso(term.from)+' – '+iso(term.to):'')));
    if(kind==='supported'){
      const hit=c.history.best;
      box.append(make('p',t('原上级与法理上级一致。年度轮廓覆盖 ','Recorded and legal liege agree. Annual overlap ')+
        (100*hit.share).toFixed(1)+'% · '+translate(hit.label)+' · '+hit.id),
        make('small',t('只推测上级，伯爵领持有人仍未知。','Liege estimate only. County holder remains unknown.')));
    }
    if(lens!=='regional'){
      const btn=make('button',t('查看地方上级对照 ›','Compare liege titles ›'));
      btn.onclick=()=>{$('lens').value='regional';$('lens').onchange();};
      box.append(btn);
    }else{
      const group=titleGroup(key);
      if(group&&rulerIndex(db,group).crowns.has(key)){
        const btn=make('button',title(key)+t(' · 历任与百科 ›',' · Holders and articles ›'));
        btn.onclick=()=>showIndex({section:'people',group,key});
        box.append(btn);
      }
    }
    return box;
  }
  function panel(f){
    const pane=$('detail');
    pane.hidden=!f;$('list').hidden=!!f;
    if(!f){filters();list();return;}
    const {c,id:k}=f,{r,root,possible,legal}=c;
    const back=make('button',t('‹ 返回图例','‹ Legend'));
    back.onclick=()=>choose(null);
    const h=text=>pane.append(make('h3',text));
    const line=(label,value,id)=>{
      const p=make('p','');
      p.append(make('small',label),value);
      if(id)p.append(wikiName(personEntry(db,id),locale,person(id)));
      pane.append(p);
    };
    const grade=holder(k)?'A':possible?.grade||'D';
    const badge=make('span',evidence()[grade],'proof');
    badge.style.borderColor=tint(grade);
    pane.replaceChildren(back,make('h2',title(k)),make('small',title(k,locale==='zh'?1:0)+' · '+k),
      wikiLinks(entry([title(k,0),title(k,1)]),locale,{caption:t('地名维基搜索','Place search')}),badge);
    if(f.kind==='upper')pane.append(upperCard(f.reading));
    if(f.bookmark&&!root)pane.append(bookmarkCard(c,f.bookmark,{db,state,make,t,title,person,locale,choose,jump}));
    if(lens==='bookmark'&&!bookmarkCounts)pane.append(dateButtons());
    if(lens==='realm'&&!root&&starts.includes(state.date)){
      const btn=make('button',t('查看开局归属核对 ›','Check bookmark evidence ›'),'auditJump');
      btn.onclick=()=>setLayer('bookmark');
      pane.append(btn);
    }
    if(f.continuity){
      const ui={db,state,make,t,title,titleAt,person,translate,locale,day:state.date,jump,layer:setLayer,
        roster:key=>showIndex({section:'people',group:titleGroup(key),key})};
      if(f.route)pane.append(routeCard(db,state,c,f.route,ui));
      else if(['unknown','continued'].includes(f.kind))pane.append(continuityCard(c,f.continuity,ui));
      else pane.append(explanation(c));
    }
    pane.append(tenureCard(c));
    const link=f.regional??regionalLink(state,c);
    if(f.regional||link.kind==='supported')pane.append(liegeCard(c,link));
    if(!['realm','history','review','regional','continuity','bookmark'].includes(lens))line($('lens').selectedOptions[0].textContent,title(f.key));
    if(lens==='review'||(!root&&!starts.includes(state.date)&&['realm','estimate','history'].includes(lens)&&
      ['aligned','disputed'].includes(c.review.status)))pane.append(explanation(c));
    if(lens==='history'){
      const year=yearOf(state.date);
      h(year+t(' 年 · 史料对照',' · Historical evidence'));
      const reason=starts.includes(state.date)?t('开局日不补色','No fill on bookmarks'):
        root?t('已有政权路径','Realm already traced'):c.conflict?t('推测冲突，保留未知','Conflicting clues'):
        c.supplement?t('仅补相交部分','Intersection only'):c.history?t('重叠不足或有竞争记录','Low or competing overlap'):t('没有相交记录','No intersecting record');
      line(t('判定','Decision'),reason);
      for(const hit of c.history?.hits||[]){
        line(hit.id+' · '+hit.start+'–'+hit.end,translate(hit.label)+' · '+(100*hit.share).toFixed(1)+'%');
      }
      for(const note of contextNotes(k,year)){
        const box=make('div','','sourceNote');
        box.append(make('p',translate(note.text)));
        for(const [label,url] of note.refs){
          const link=make('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';
          box.append(link);
        }
        pane.append(box);
      }
      pane.append(make('small',t('年度相交比例不证明实际控制。','Annual overlap does not establish control.')));
    }
    if(holder(k)){
      line(t('伯爵领持有人','County holder'),'',holder(k));
      line(t('头衔记录起日','Held since'),r.holderDate?iso(r.holderDate):'—');
    }else{
      const prior=db.people[r.holder];
      const issue={dead:t('已故','died'),unborn:t('尚未出生','not born'),empty:t('空缺','vacant'),
        missing:t('无人物记录','missing person'),undated:t('生卒不全','incomplete dates')}[r.status];
      line(t('持有人未定','Holder unknown'),[r.holder&&person(r.holder),issue,
        r.status==='dead'?iso(prior.death):''].filter(Boolean).join(' · '));
      if(possible){
        line(t('家谱候选 · 未证实','Family lead · unconfirmed'),'',possible.id);
        if(possible.other){
          const n=possible.childCount||1;
          pane.append(make('p',t('已知在世子女 '+n+' 人，仅此人于 '+iso(prior.death)+' 承接其他头衔 · ',
            'Only one of '+n+' known living children received another title on '+iso(prior.death)+' · ')+title(possible.other)));
        }else pane.append(make('p',t('仅发现一名当时在世且存活至查询日的子女，继承权未证实。','One recorded child alive at death and on this date. Succession unverified.')));
      }
      if(c.indirect)line(t('仅按上级记录推测','From liege only'),title(c.indirect));
      if(c.familyRealm)line(t('按候选人其他头衔推测','From candidate’s other titles'),title(c.familyRealm));
      if(c.familyRoots.length>1)line(t('候选人头衔归属不一','Different realms for the candidate'),c.familyRoots.map(k=>title(k)).join(' / '));
      if(c.conflict)pane.append(make('p',t('线索冲突，保留未知。','Conflicting leads. Left unresolved.')));
    }
    h(t('领地关系','Allegiance'));
    line(t('上级头衔原始记录','Recorded liege title'),r.liege?title(r.liege)+(holder(r.liege)?' · ':''):
      r.liege===''?t('明确无上级','Explicitly none'):t('未载','Not recorded'),holder(r.liege));
    if(r.liegeDate)line(t('上级记录起日','Liege recorded since'),iso(r.liegeDate));
    line(t('原路径顶层政权','Realm on original path'),root?title(root)+' · ':t('未能追溯','Unresolved'),holder(root));
    if(c.path.length>1)line(t('按持有关系追溯','Holder path'),c.path.map(key=>title(key)).join(' → '));
    const routes=make('div','','wikiRoutes');
    for(const key of new Set([...c.path,...(f.reading?.path||[])])){
      const group=titleGroup(key);
      if(!group||!holder(key)||!rulerIndex(db,group).crowns.has(key))continue;
      const btn=make('button',title(key)+t(' · 历任 ›',' · Holders ›'),'wikiJump');
      btn.onclick=()=>showIndex({section:'people',group,key});
      routes.append(btn);
    }
    if(routes.childElementCount)pane.append(routes);
    if(legal.length)line(t('法理归属','De jure'),legal.map(key=>title(key)).join(' → '));
    line(t('首府文化 · 礼仪或信仰','Seat culture · rite or faith'),title(r.culture)+' · '+title(r.rite||r.faith));
    line(t('配准后区域面积','Registered area'),f.properties.area_km2.toLocaleString(locale)+' km²');
    if(f.coast)line(t('可选海岸补边 · 未计入','Optional coast · excluded'),f.properties.coast_km2.toLocaleString(locale)+' km²');
    const ids=new Set([holder(k),holder(r.liege),holder(root),possible?.id,r.holder,...c.path.map(holder)]);
    for(const id of ids){
      const p=db.people[id];
      if(!id||!p)continue;
      const family=relatives(p,db.people,state.date);
      const box=make('details','','kin');
      box.open=id===holder(k);
      const kin=(key,names)=>{
        if(!names.length)return;
        const list=make('p',key+' · ');
        for(const [j,a] of names.entries()){
          if(j)list.append(t('、',', '));
          list.append(wikiName(personEntry(db,a),locale,person(a)));
        }
        box.append(list);
      };
      const suffix=id===possible?.id?t('（候选）',' (lead)'):
        id===r.holder&&!holder(k)?t('（原记录）',' (recorded)'):'';
      box.append(make('summary',person(id)+suffix),wikiLinks(personEntry(db,id),locale,{subject:true}));
      if(byActor.has(id)&&personEntry(db,id).q){
        const btn=make('button',t('相关历史事件 ›','Related events ›'),'wikiJump');
        btn.onclick=()=>showIndex({section:'events',person:id});
        box.append(btn);
      }
      box.append(make('p',[p.house&&title(p.house),p.birth&&iso(p.birth),p.death&&iso(p.death)].filter(Boolean).join(' · ')));
      kin(t('父母','Parents'),family.parents);kin(t('配偶','Spouses'),family.spouses);kin(t('子女','Children'),family.children);
      const held=state.held.get(id)||[];
      if(held.length)box.append(make('p',t('相关头衔','Titles in scope')+' · '+held.map(a=>title(a)).join(t('、',', '))));
      box.append(make('small',p.source+'.txt · '+id));
      pane.append(box);
    }
    const g=groups.find(g=>g.key===f.key);
    if(g.key!=='none'&&g.items.length>1){
      const others=make('details','','kin');
      others.append(make('summary',g.name+' · '+g.items.length+t(' 个伯爵领',' counties')));
      others.ontoggle=()=>{
        if(others.open&&others.childElementCount===1)for(const entry of g.items){
          const btn=make('button',entry.label,'row');btn.onclick=()=>choose(entry.id,true);others.append(btn);
        }
      };
      pane.append(others);
    }
    pane.append(make('small','CK3 '+db.meta.version+' · '+(r.holderSource||r.liegeSource||'—')+'.txt'));
    pane.scrollTop=0;
  }
  function frame(date,language,selected){
    compute(date,language,$('lens').value);
    const f=byId.get(selected),a=state.counts;
    if(f)groupHeading(true);
    $('search').placeholder=t('查领地、人物、家族或 ID','Find county, ruler, dynasty or ID');
    $('coverage').textContent=t('持有人 ','Holders ')+a.alive+'/'+a.total+' · '+t('家谱候选 ','Leads ')+(a.B+a.C);
    trend();
    $('trend').hidden||=Boolean(f);
    const supported=regionalCounts.supported;
    $('note').textContent=realmCounts
      ?t('浅色斜纹仅示王国或帝国，红色交叉纹为冲突。点选分类筛选领地。','Pale stripes show a kingdom or empire only. Red crosshatching marks conflicts. Select a category to filter.')
      :lens==='bookmark'
      ?bookmarkCounts?t('虚线为兼领推测，点线只追至地方，斜纹未定。点选分类可按缺失上级筛选。','Dashes mark estimates, dots local titles, hatching unresolved. Select a category to filter by liege.'):
        t('当前为原图。选择一个开局日查看核对结果。','Original map. Select a bookmark to audit.')
      :lens==='continuity'
      ?starts.includes(date)?t('开局日保留原图，不补色。','Bookmarks retain the original map.'):
        t('已追溯 '+a.resolved+'，含两类兼领。点线为跨年推测，虚线为复核相符，红纹为冲突。',
          'Traced '+a.resolved+' including both title comparisons. Dots mark three-year estimates, dashes reviewed estimates, red conflicts.')
      :lens==='regional'
      ?t('实色表示两级均有在任记录。浅色虚线仅推测上级，共 '+supported+' 处。斜线表示未着色。',
        'Solid where both titles have holders. Dashed liege estimates '+supported+'. Hatching marks uncoloured areas.')
      :lens==='review'
      ?starts.includes(date)?t('开局日沿用原图，不补色。','Bookmark date. Original colours only.'):
        t('已追溯 '+a.resolved+'。浅色虚线为相符推测，红色交叉纹为冲突。点选数字筛选列表。',
          'Traced '+a.resolved+'. Dashed estimates. Red crosshatch marks conflicts. Select a count to filter.')
      :lens==='history'
      ?starts.includes(date)?t('开局日仅作对照，不补色。','Comparison only on bookmark dates.')
        :t('已追溯 '+a.resolved+'，史料补图 '+a.historical+'。浅条纹仅示年度相交范围。','Traced '+a.resolved+', added '+a.historical+'. Light stripes show annual overlap only.')
      :lens==='estimate'
      ?t('浅色虚线为额外推测。家谱 '+a.familyRealm+'，仅按上级 '+a.liegeOnly+'，冲突 '+a.conflict+' 处留空。',
        'Pale, dashed estimates. Family '+a.familyRealm+', liege only '+a.liegeOnly+', conflicting '+a.conflict+' (unresolved).')
      :['culture','faith'].includes(lens)
      ?t('依据首府省份记录。仅标明首府属性，缺项不补。','Capital province records only. Unrecorded values are left blank.')
      :lens==='evidence'?t('B、C 是家谱候选。点击下方来源查看等级说明。','B and C are leads. See sources for definitions.')
      :t('推定政权归属 '+a.resolved+'/'+a.total+'。伯爵领按省份配准，位置有误差。','Realm traced for '+a.resolved+'/'+a.total+'. Registered county outlines are approximate.');
    $('credit').textContent='CK3 '+db.meta.version+'  /  Natural Earth · '+(realmCounts||['history','review','regional','continuity'].includes(lens)?'Cliopatria · CC BY 4.0':t('本地推定','Local estimate'));
    panel(f);
    return {features,labels,realms:realmLens(),group:f?.key,coast:$('coastFit').checked,showCounties:!['county','evidence'].includes(lens)};
  }
  // Return actual matching names in the atlas index, including the evidence
  // distinction between recorded holders and hypothetical heirs.
  function find(input){
    const q=fold(input),hits=[];
    if(!q)return hits;
    for(const f of features){
      if(!(f.folded??=fold(searchText(f))).includes(q))continue;
      let rank=score(keywords(f.id),q), hint=official(f.id);
      const inspect=(words,label,boost=0)=>{
        const n=score(words,q);
        if(n&&n+boost>rank){rank=n+boost;hint=label;}
      };
      for(const k of new Set([f.id,...f.c.path,f.c.r.liege,f.key])){
        if(!k)continue;
        const id=holder(k),house=db.people[id]?.house;
        inspect(keywords(k),official(k));
        if(id)inspect(personWords(id),[person(id),house&&title(house),title(k)].filter(Boolean).join(' · '),k===f.id ? .5 : 0);
      }
      if(f.c.possible)inspect(personWords(f.c.possible.id),possibleName(f.c));
      if(f.gap)inspect(gapNames[f.gap],translate(gapNames[f.gap])+' · '+title(f.key));
      for(const k of f.signals)inspect(keywords(k),t('复核线索 · ','Review clue · ')+title(k));
      if(f.kind==='upper')hint=t('仅上级 · ','Upper only · ')+hint;
      if(rank)hits.push({type:'county',rank,id:f.id,label:f.label,hint});
    }
    return hits;
  }
  function titleCounty(date,language,key){
    compute(date,language,$('lens').value);
    return tracedCounty(state,key);
  }
  function titleAt(key,day){
    const record=db.titles[key];
    const name=record&&stateAt(record,day).name;
    return translate(db.names[name]||rulerNames(db,key));
  }
  return {frame,list,find,titleCounty,hasCounty:k=>countyIds.has(k),database:db,
    current:()=>state,titleAt,person};
}
