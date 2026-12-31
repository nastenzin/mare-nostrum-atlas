import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {records,places} from '../src/chronicle.js';
import {articles,sites,historicSites,exactEvents,relatedEvents,people,uncertain,polityArticles} from '../src/wiki-index.js';
import {entry,validQid,eventEntry,placeEntry,siteEntries,personEntry} from '../src/wiki.js';
import {bookmarkPeople} from '../src/wiki-dialog.js';
import {starts} from '../src/realms.js';

function checkLinks(ref){
  assert.equal(ref.targets.length,2);
  for(const [i,link] of ref.targets.entries()){
    const url=new URL(link.href);
    assert.equal(url.origin,i?'https://en.wikipedia.org':'https://zh.wikipedia.org');
    assert.ok(link.term?.trim());
    assert.equal(url.hash,'');
    if(link.search){
      assert.equal(url.pathname,'/w/index.php');
      assert.equal(url.searchParams.get('title'),'Special:Search');
      assert.equal(url.searchParams.get('fulltext'),'1');
      assert.equal(url.searchParams.get('search'),link.term);
    }else{
      assert.equal(url.search,'');
      assert.equal(decodeURIComponent(url.pathname.slice(6)).replaceAll('_',' '),articles[ref.q][i]);
    }
  }
}

test('the catalogue has only used, well-formed items and one encoding per link',()=>{
  const keys=new Set([...Object.values(sites),...Object.values(historicSites).flat(),...Object.values(polityArticles),
    ...Object.values(exactEvents),...Object.values(relatedEvents),...Object.values(people).map(p=>p[1])]);
  assert.deepEqual(keys,new Set(Object.keys(articles)));
  const seen=[new Set(),new Set()];
  for(const [q,names] of Object.entries(articles)){
    assert.ok(validQid(q));
    assert.ok(names[1]);
    for(const [i,name] of names.entries())if(name){
      assert.doesNotMatch(name,/[#\n\[\]{}|<>†]|^(?:Special|File|Category|Talk):|\(disambiguation\)$/i);
      assert.equal(name,name.trim());
      assert.ok(!seen[i].has(name),name);
      seen[i].add(name);
    }
    checkLinks(entry(names,q));
  }
});
test('modern sites use verified editions and related sites retain their own identity',()=>{
  assert.deepEqual(Object.keys(sites).sort(),Object.keys(places).sort());
  for(const [id,p] of Object.entries(places)){
    const ref=placeEntry(id,p);
    assert.equal(ref.targets[1].search,false);
    assert.equal(ref.targets[0].search,['edington','stamford'].includes(id));
    checkLinks(ref);
    for(const related of siteEntries(id)){
      assert.notEqual(related.q,ref.q);
      assert.equal(related.state,'related');
      checkLinks(related);
    }
  }
  assert.equal(places.istanbul.name[1],'Istanbul');
  assert.deepEqual(siteEntries('istanbul').map(x=>x.titles[1]),['Byzantium','Constantinople']);
  assert.equal(placeEntry('antioch',places.antioch).titles[1],'Antakya');
  assert.equal(siteEntries('antioch')[0].titles[1],'Antioch');
});
test('an event has at most one target, with context distinctly labelled',()=>{
  assert.deepEqual([...Object.keys(exactEvents),...Object.keys(relatedEvents)].sort(),records.map(r=>r.id).sort());
  for(const e of records){
    const ref=eventEntry(e);
    assert.ok(ref.targets[1].search===false,e.id);
    assert.equal(ref.state,exactEvents[e.id]?'exact':'related');
    checkLinks(ref);
  }
  assert.equal(exactEvents.hastings,'Q83224');
  assert.equal(exactEvents['orleans-relief'],'Q392213');
  assert.equal(relatedEvents['cordoba-caliph'],'Q171740');
  assert.equal(relatedEvents.arles,'Q79789');
  assert.equal(eventEntry({id:'future',title:['待查','Unmapped']}).state,'search');
});
test('homonyms, stale IDs and unknown language editions fall back to full-text search',()=>{
  const p={label:['威廉','William'],birth:10270101,house:'a'};
  const db={people:{140:p,other:p},names:{a:['诺曼底','Normandy']}};
  assert.equal(personEntry(db,'140').q,'Q37594');
  const other=personEntry(db,'other');
  assert.equal(other.state,'search');
  assert.equal(other.targets[1].term,'William Normandy');
  assert.equal(other.q,null);
  p.birth=11300101;
  assert.equal(personEntry(db,'140').state,'ambiguous');
  const e=eventEntry(records.find(x=>x.id==='antioch-969'));
  assert.equal(e.targets[0].search,true);
  assert.equal(e.targets[1].search,false);
  for(const q of ['Q0','Q01','q1','Q1?x','Q2#','https://example.com','__proto__',null]){
    const ref=entry(['故地 & #','A/B ? ü + & #'],q);
    assert.equal(ref.q,null);checkLinks(ref);
  }
});
test('An untitled event participant must match birth, death and house',()=>{
  const person={label:['阿德尔海德','Adelheid'],birth:9270101,death:9991216,house:'650'};
  const db={people:{1159:person},names:{}};
  assert.equal(personEntry(db,'1159').q,'Q76802');
  for(const change of [{birth:9280101},{death:9981216},{house:'651'}]){
    db.people[1159]={...person,...change};
    assert.equal(personEntry(db,'1159').state,'ambiguous');
  }
});
const path=new URL('../.local-ck3/atlas.json.gz',import.meta.url);
test('local catalogue covers the three rosters and every user-visible name safely',{skip:!existsSync(path)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(path)));
  const rosters=starts.map(date=>bookmarkPeople(db,date));
  assert.deepEqual(rosters.map(r=>r.length),[28,17,13]);
  assert.deepEqual(rosters.map(r=>r.filter(id=>personEntry(db,id).state==='exact').length),[24,14,12]);
  const actors=rosters.flat();
  assert.ok(actors.every(id=>people[id]||uncertain[id]));
  for(const id of Object.keys(people))assert.equal(personEntry(db,id).state,'exact',id);
  for(const id of Object.keys(uncertain))assert.equal(personEntry(db,id).state,'ambiguous',id);
  for(const id of Object.keys(db.people))checkLinks(personEntry(db,id));
  for(const f of db.features)checkLinks(entry(db.names[f.id]));
  const williams=Object.keys(db.people).filter(id=>db.people[id].label[0]==='威廉');
  assert.deepEqual(williams.filter(id=>personEntry(db,id).q==='Q37594'),['140']);
});
