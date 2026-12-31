import {iso,previousDay,yearOf} from './realms.js';
import {transitionContext} from './transitions.js';

// Hold the county fixed when navigating. A new date recomputes the normal
// verdict and can still show the comparison without implying an estimate.
export function transitionCard(c,result,ui){
  const {db,day,make,t,translate,jump,titleAt}=ui;
  const active=result.recovery?.kind==='transition';
  const proof=active?result.recovery:transitionContext(db,c,day);
  if(!proof)return;
  const {segments,turn,preceding,later,next,side}=proof;
  const early=side==='before',change=proof.day,year=yearOf(change);
  const box=make('section','','transitionCard');
  box.dataset.side=active?side:'context';
  const heading=active?(early?t('政权更替 · 转隶前推测','Realm change · before'):
    t('政权更替 · 转隶后推测','Realm change · after')):t('政权更替 · 对照','Realm change · comparison');
  const route=segments.map(s=>titleAt(s.path.at(-1),s.from));
  box.append(make('strong',heading),make('p',route.join(' → '),'transitionRoute'));
  function row(kind,label,stamp,detail,date){
    const btn=make('button','','transitionDate');
    btn.dataset.reading=kind;
    btn.onclick=()=>jump(date);
    btn.append(make('span',label),make('b',stamp+' ›'),make('span',detail));
    if(kind==='extent'?yearOf(day)===turn:day===date)btn.setAttribute('aria-current','date');
    return btn;
  }
  const paths=segments.map(s=>s.path.slice(1).map(k=>titleAt(k,s.from)).join(' → '));
  const titleChange=row('title',t('上级记录','Liege record'),iso(change),paths[1],change);
  const extent=row('extent',t('年度图首次达标','First map match'),String(turn),
    translate(preceding.hit.label)+' ('+preceding.year+') → '+translate(later.label),turn*10000+101);
  box.append(...(year<=turn?[titleChange,extent]:[extent,titleChange]));
  const lag=Math.abs(year-turn);
  box.append(make('small',lag===0?t('两项记录落在同一年。年度图无法确认具体日期。',
      'Both readings fall in one year. The map gives no exact date.'):
    year<turn?t('上级记录早 '+lag+' 年。','Liege records change '+lag+' years earlier.'):
      t('年度地图早 '+lag+' 年。','The annual map changes '+lag+' years earlier.')));
  if(!active){
    box.append(make('small',t('本日仅作对照，不据此补色。','For comparison only on this date.')));
    const probe=early?turn-2:Math.max(turn,year)+1;
    if(probe!==yearOf(day)&&probe>=868&&probe<=1177)
      box.append(row('window',t('查看三年核对','Three-year check'),String(probe),
        String(probe-1)+' – '+(probe+1),probe*10000+101));
  }
  else if(early)box.append(make('small',t('仅推测转隶前的邦联归属。下方可核对公爵和邦联领袖的亲缘与任期。',
    'Only the earlier confederation is estimated. See the leaders and dukes below.')));
  else box.append(make('small',t('两份记录吻合后，仍须通过三年核对。伯爵未知。',
    'After both agree, the three-year check still applies. The count is unknown.')));
  const prev=row('eve',t('转隶前一日','Day before'),iso(previousDay(change)),paths[0],previousDay(change));
  box.append(prev);
  if(next>change){
    box.append(row('next',t('首个有效任期','First dated term'),iso(next),
      t('本机有效任期始于此日，更早的空档保留。','First dated term in this dataset. Earlier gaps remain open.'),next));
  }
  return box;
}
