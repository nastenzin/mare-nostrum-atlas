import {iso,previousDay,validDate} from './realms.js';
import {wikiName,personEntry} from './wiki.js';

export function bookmarkCard(c,review,{db,state,make,t,title,person,locale,choose,jump}){
  const {kind,last,gap,links,cause,conflict,key}=review;
  const card=make('section','','continuityCard bookmarkCard '+kind);
  const text=value=>card.append(make('p',value));
  const path=keys=>keys.map(k=>title(k)).join(' → ');
  const heading=kind==='parallel'?t('同人兼领推测','Shared-holder estimate')+' · '+title(key):
    kind==='partial'?t('可追至','Traced as far as')+' · '+title(last):
    conflict?t('兼领记录有分歧','Conflicting paths'):t('顶层归属未定','Realm unresolved');
  card.append(make('strong',heading));
  if(!last){
    text(t('现有记录不足以核对上级。','Insufficient records to check the liege.'));
    return card;
  }
  const a=state.rows[last],b=state.rows[gap];
  text(path(c.path.slice(0,-1))+' ⇢ '+title(gap));
  const p=make('p',t('末级在任者','Last known holder')+' · ');
  p.append(wikiName(personEntry(db,a.holder),locale,person(a.holder)));
  card.append(p,make('small',last+' → '+gap));
  text(iso(a.liegeDate)+t(' 记载上级为 ',' names the liege ')+title(gap)+t('。','. ')+
    (cause==='unrecorded'?t('截至开局日未见该上级的持有人记录。','No holder is recorded for that liege by the start date.'):
      iso(b.holderDate)+t(' 该头衔持有人清空。',' clears its holder.')));
  if(kind==='parallel')text(t('此人在区内可追溯的其他伯爵领指向同一政权。兼领可能跨越政权，虚线仅表示推测。',
    'Other traced counties of this holder in the study area point to one realm. A ruler can hold land across realms. Dashes mark an estimate.'));
  else if(conflict)text(t('兼领路径存在分歧或只能追至另一位在任者，保留空白。','Other counties have conflicting paths or stop at another ruler. Left unassigned.'));
  else if(kind==='partial')text(t('点线只标示仍有在任者的地方头衔。上级空缺不能证明该领独立。',
    'Dots mark the last occupied local title. A vacant liege does not establish independence.'));
  else text(t('缺少足够的兼领依据，保留空白。','Insufficient evidence from other titles. Left unassigned.'));
  for(const link of links){
    const label=link.root?path(link.path):t('仅到','Only to')+' · '+path(link.path.slice(0,-1));
    const btn=make('button',label+' ›','peerPath');
    btn.title=link.k;
    btn.onclick=()=>choose(link.k,true);
    card.append(btn);
  }
  if(cause==='cleared'&&validDate(b.holderDate)&&validDate(previousDay(b.holderDate))){
    const day=previousDay(b.holderDate);
    const btn=make('button',t('查看空缺前一天','Day before vacancy')+' · '+iso(day)+' ›','beforeVacancy');
    btn.onclick=()=>jump(day);
    card.append(btn);
  }
  return card;
}
