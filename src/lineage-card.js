import {iso,rank} from './realms.js';
import {personEntry,wikiName} from './wiki.js';
import {kinship} from './lineage.js';

export const gapNames={transition:['政权更替','Realm change'],kin:['家谱佐证','Kinship evidence'],internal:['境内转隶','Internal transfer']};

function relationLabel(link,t){
  return ({
    same:t('同一人','Same holder'),parent:t('亲子','Parent and child'),
    siblings:t('兄弟姐妹','Siblings'),grandparent:t('祖孙','Grandparent and grandchild'),
    avuncular:t('叔侄、舅甥等','Aunt or uncle and niece or nephew'),
    cousins:t('堂表亲','First cousins')
  })[link.kind];
}

function pedigree(link,caption,{db,make,t,person,locale}){
  const box=make('details','','pedigree');
  const names=make('p');
  link.ids.forEach((id,i)=>{
    if(i)names.append(i<=link.pivot?' → ':' ← ');
    // Keep the same name as the term above, including when the article
    // title uses a different transliteration or adds a regnal number.
    names.append(wikiName(personEntry(db,id),locale,person(id)));
  });
  box.append(make('summary',caption+' · '+relationLabel(link,t)),names);
  if(link.kind==='avuncular'){
    const [elder,,parent,child]=link.pivot===1?link.ids:[...link.ids].reverse();
    const role=db.people[child].father===parent?t('父亲','father'):t('母亲','mother');
    box.append(make('small',t(person(parent)+'是'+person(child)+'的'+role+'，与'+person(elder)+'是手足。',
      person(parent)+' is the '+role+' of '+person(child)+' and a sibling of '+person(elder)+'.')));
  }
  box.append(make('small',t('箭头指向父母，点人名查百科。','Arrows point to parents. Names open Wikipedia.')));
  return box;
}

export function royalLink(first,second,ui){
  const link=kinship(ui.db.people,first,second);
  if(link&&link.kind!=='same')return pedigree(link,ui.t('前后两任','Successive holders'),ui);
}

// A dated relationship can remain useful when another test supplies
// the estimate. It never changes the classification or the gap filter.
export function currentLink(result,ui){
  const {db,state,t,title,person,make}=ui;
  const {path,root}=result;
  if(path.length!==3||rank(path[1])!==2||path[2]!==root)return;
  const duke=state.rows[path[1]];
  if(duke.status!=='alive')return;
  const king=state.rows[root].holder;
  const link=kinship(db.people,duke.holder,king);
  if(!link||link.kind==='same')return;
  const box=pedigree(link,t('当日亲缘参考','Family context'),ui);
  box.querySelector('summary').after(make('p',title(path[1])+' · '+person(duke.holder)+' / '+title(root)+' · '+person(king)));
  box.append(make('small',t('这条亲缘关系不参与当日推测。','This family link did not determine the estimate.')));
  return box;
}

export function lineageCard(result,ui){
  const {make,t,title,titleAt,jump,day,person,roster}=ui;
  const {kind,segments,from,to,terms}=result.recovery;
  const box=make('div','','lineageCard');
  box.dataset.method=kind;
  const early=kind==='transition';
  if(early)box.append(make('strong',t('转隶前的家谱与任期','Families before the switch')));
  else box.append(make('strong',t(...gapNames[kind])),make('p',terms?
    t('仅核对转隶后的下列时段。国王和公爵由同一人或近亲担任，任期衔接无缺口。伯爵仍未知。',
      'Only the interval below was checked after the switch. Both titles were held continuously by the same person or close relatives. The count remains unknown.'):
    t('逐段核对上级记录，转隶前后均通向同一政权，断档内每年的轮廓也相符。当地持有人仍按原记录显示。',
      'Every recorded route ends at the same crown. Annual extents agree throughout the gap. Local holder records are unchanged.')));
  for(const [i,segment] of segments.entries()){
    if(early||!i)continue;
    const prev=segments[i-1],d=segment.from;
    const changed=segment.path.findIndex((k,j)=>k!==prev.path[j]);
    const btn=make('button','','lineageSwitch');
    btn.dataset.switch=d;
    btn.append(make('span',iso(d)+' · '+titleAt(segment.path[changed-1],d)),
      make('span',titleAt(prev.path[changed],prev.to)+' → '+titleAt(segment.path[changed],d)+' ›'));
    btn.onclick=()=>jump(d);
    box.append(btn);
  }
  box.append(make('small',early?t('邦联领袖与公爵任期核对','Leaders and dukes checked'):terms?t('王位与公爵任期核对','Royal and ducal terms checked'):
    t('帝王任期核对','Reigns checked')),make('small',iso(from)+' – '+iso(to)));
  for(const span of terms||[]){
    const row=make('div','','lineageTerm');
    const btn=make('button',iso(span.from)+' – '+iso(span.to)+' ›');
    btn.onclick=()=>jump(span.from);
    btn.dataset.since=span.from;
    if(span.from<=day&&day<=span.to)row.setAttribute('aria-current','date');
    const same=span.king===span.duke;
    row.append(btn,make('p',same?t('兼领 · ','Both titles · ')+person(span.king):
      t('公爵 · ','Duke · ')+person(span.duke)+(early?t('　领袖 · ',' / Leader · '):t('　王位 · ',' / Crown · '))+person(span.king)));
    if(!same)row.append(pedigree(span.relation,t('两人关系','Relationship'),ui));
    for(const {role,link} of span.transfers)
      row.append(pedigree(link,role==='duke'?t('公爵交接','Ducal succession'):
        early?t('领袖更替','Change of leader'):t('王位交接','Royal succession'),ui));
    box.append(row);
  }
  if(terms){
    const duke=result.path[1];
    const btn=make('button',title(duke)+t('公爵历任 ›',' ducal terms ›'),'continuityRoster');
    btn.onclick=()=>roster(duke);
    box.append(btn);
  }
  return box;
}
