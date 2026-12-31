import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import test from 'node:test';
import {gunzipSync} from 'node:zlib';
import {records,places} from '../src/chronicle.js';
import {seriesByYear} from '../src/openings.js';
import {iso,starts,validDate} from '../src/realms.js';
import {MIN,MAX} from '../src/time.js';

const read=name=>readFileSync(name,'utf8');
const {files}=JSON.parse(read('scripts/release-files.json'));
const events=new Map(records.map(e=>[e.id,e]));
const lens=read('index.html').match(/<select id="lens"[^>]*>([\s\S]*?)<\/select>/)[1];
const layers=new Set([...lens.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]));
const links=files.filter(f=>f.endsWith('.md')).flatMap(file=>
  [...read(file).matchAll(/\]\((http:\/\/127\.0\.0\.1:8080\/[^)\s]*)\)/g)].map(([,href])=>({
    where:file+' '+href, params:Object.fromEntries(new URL(href).searchParams)
  }))
);

test('documented local links resolve to known records, dates, layers and index sections',t=>{
  t.diagnostic(links.length+' local links in '+new Set(links.map(l=>l.where.split(' ')[0])).size+' documents');
  const seen=new Set(),sites=new Set(),stories=new Set();
  for(const {params:p,where} of links){
    if(p.mode)assert.equal(p.mode,'ck3',where);
    if(p.lang)assert.ok(['en','zh'].includes(p.lang),where);
    if(p.y)assert.ok(Number.isInteger(+p.y)&&+p.y>=MIN&&+p.y<=MAX,where);
    if(p.date){
      const d=Number(p.date.replaceAll('-',''));
      assert.ok(validDate(d)&&iso(d)===p.date,where);
    }
    if(p.layer)assert.ok(layers.has(p.layer),where);
    if(Object.hasOwn(p,'upper'))assert.ok(p.mode==='ck3'&&p.upper==='0',where);
    if(p.event){
      assert.ok(events.has(p.event),where);
      seen.add(p.event);
    }
    if(p.place){
      assert.ok(Object.hasOwn(places,p.place),where);
      sites.add(p.place);
    }
    if(p.series){
      assert.ok(Object.hasOwn(seriesByYear,p.series),where);
      if(p.event)assert.ok(seriesByYear[p.series].ids.includes(p.event),where);
      stories.add(p.series);
    }
    if(p.compare==='event')assert.ok(events.has(p.event),where);
    if(p.compare==='nw')assert.ok(places[p.place]?.compare,where);
    if(p.wiki)assert.ok(['places','polities','events','people'].includes(p.wiki),where);
    if(p.roster)assert.ok(['rulers','dukes','all',...starts.map(String)].includes(p.roster),where);
  }
  assert.deepEqual(seen,new Set(events.keys()));
  assert.deepEqual(sites,new Set(Object.keys(places)));
  assert.deepEqual(stories,new Set(Object.keys(seriesByYear)));
});

const cache='.local-ck3/atlas.json.gz';
test('documented local county and title examples exist in the installed data',{skip:!existsSync(cache)},()=>{
  const db=JSON.parse(gunzipSync(readFileSync(cache)));
  const counties=new Set(db.features.map(f=>f.id));
  for(const {params:p,where} of links){
    if(p.county)assert.ok(counties.has(p.county),where);
    if(p.crown)assert.ok(Object.hasOwn(db.titles,p.crown),where);
  }
});
