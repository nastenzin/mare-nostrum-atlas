import {articles,sites,historicSites,exactEvents,relatedEvents,people,uncertain,polityArticles} from './wiki-index.js';
import {rulerIndex,titleGroup} from './rulers.js';

// All navigation is opt-in. Only create links to known Wikimedia hosts.
// An item may have a sitelink in just one language.
const languages=['zh','en'];
const pair=(names,i)=>names[i]||names[1-i];
export const validQid=q=>typeof q==='string'&&/^Q[1-9]\d*$/.test(q);
export function entry(names,qid=null,relation='exact'){
  const q=validQid(qid)?qid:null;
  const titles=q&&relation!=='search'?articles[q]:null;
  const state=titles?relation:relation==='ambiguous'?'ambiguous':'search';
  const targets=languages.map((lang,i)=>{
    const title=titles?.[i];
    const term=title||pair(names,i);
    const base='https://'+lang+'.wikipedia.org';
    const href=title?base+'/wiki/'+encodeURIComponent(title.replaceAll(' ','_')):
      base+'/w/index.php?'+new URLSearchParams({title:'Special:Search',search:term,fulltext:'1'});
    return {lang,term,href,search:!title};
  });
  return {state,q,names,titles,targets};
}
export function placeEntry(id,p){
  return entry(p.name,sites[id]);
}
export function polityEntry(key,names){
  const context=['suzdal','italy','sicily','vikings','emirate','normanEngland'].includes(key);
  return entry(names,polityArticles[key],context?'related':'exact');
}
export function siteEntries(id){
  return (historicSites[id]||[]).map(q=>entry(articles[q],q,'related'));
}
export function eventEntry(e){
  const q=exactEvents[e.id]||relatedEvents[e.id];
  return entry(e.title,q,exactEvents[e.id]?'exact':'related');
}
export function personQid(id,p,db){
  const ref=people[id];
  // A new install may reuse a key for a different individual.
  if(!ref||Math.floor(p?.birth/10000)!==ref[0])return null;
  if(ref.length===4){
    // Participants without a usable reign must also match the death year and house.
    if(Math.floor(p.death/10000)!==ref[2]||p.house!==ref[3])return null;
  }else if(ref.length>2){
    if(!db?.titles||Math.floor(p.death/10000)!==ref[2])return null;
    const group=titleGroup(ref[3]);
    if(group){
      const spans=rulerIndex(db,group).byPerson.get(String(id));
      if(!spans?.some(s=>s.key===ref[3]&&s.date===ref[4]&&s.status==='active'))return null;
    }else if(!db.titles[ref[3]]?.events.some(([d,f,v])=>f==='holder'&&v===String(id)&&d===ref[4]))return null;
  }
  return ref[1];
}
export function personEntry(db,id){
  const p=db.people[id],q=personQid(id,p,db);
  const hint=uncertain[id];
  const search=languages.map((_,i)=>{
    const name=pair(p.label,i);
    const house=db.names[p.house]?.[i];
    return [name,house&&house!==name?house:''].filter(Boolean).join(' ');
  });
  if(hint&&Math.floor(p.birth/10000)===hint[0])return entry(hint.slice(1),null,'ambiguous');
  return entry(search,q,people[id]&&!q?'ambiguous':'exact');
}

function anchor(url,label,title){
  const a=document.createElement('a');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';
  a.textContent=label;
  a.title=title;a.setAttribute('aria-label',title);
  return a;
}
function destination(ref,i,locale,label){
  const {href,term,search,lang}=ref.targets[i];
  const site=i?'English Wikipedia':'中文维基百科';
  const prefix=search?(locale==='en'?'Search ':'搜索'):'';
  const a=anchor(href,label,prefix+site+' · '+term);
  a.hreflang=lang;
  a.dataset.link=search?'search':'article';
  return a;
}

// Names in family lists open a local-language article or a labelled search.
export function wikiName(ref,locale,name){
  const i=Number(locale==='en');
  const suffix=ref.targets[i].search?(i?' (search)':'（搜）'):' ↗';
  return destination(ref,i,locale,name+suffix);
}

export function wikiLinks(ref,locale,{caption='',subject=false}={}){
  const i=Number(locale==='en');
  const t=(zh,en)=>i?en:zh;
  const row=document.createElement('div');
  row.className='wikiLinks';
  row.dataset.state=ref.state;
  if(ref.q)row.dataset.qid=ref.q;
  const captionText=caption||({
    exact:t('维基百科','Wikipedia'),related:t('相关词条','Related article'),
    search:t('维基搜索','Wiki search'),ambiguous:t('身份待核 · 搜索','Identity uncertain · search')
  })[ref.state];
  const title=ref.titles&&pair(ref.titles,i);
  const label=document.createElement('span');
  label.textContent=captionText+((subject||ref.state==='related')&&title?' · '+title:'');
  row.append(label);
  const nav=document.createElement('span');
  for(const j of [i,1-i]){
    const name=j?'EN':'中文';
    const text=ref.targets[j].search&&ref.titles?name+t('搜索',' search'):name;
    nav.append(destination(ref,j,locale,text+' ↗'));
  }
  if(ref.q){
    const a=anchor('https://www.wikidata.org/wiki/'+ref.q,'Wikidata ↗','Wikidata · '+ref.q);
    a.dataset.link='wikidata';
    nav.append(a);
  }
  row.append(nav);
  return row;
}
