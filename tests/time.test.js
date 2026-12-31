import test from 'node:test';
import assert from 'node:assert/strict';
import {active,fromEra,civil,format,MIN,MAX,clampYear,u,inv,nextYear} from '../src/time.js';
import {MercatorProjector} from '../src/projector.js';
import {hash} from '../src/hash.js';
import {readFileSync} from 'node:fs';

test('all released units have a Chinese label',()=>{
  const read=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url)));
  const labels={...read('src/zh.json'),...read('src/aliases.json')};
  for(const name of Object.values(read('data/polities.json')))assert.ok(labels[name],name);
});

test('BCE, CE and the year zero round-trip',()=>{
  assert.equal(fromEra(3000,'BCE'),-2999);
  assert.equal(fromEra(27,'BCE'),-26);
  assert.equal(fromEra(1,'BCE'),0);
  assert.equal(fromEra(1,'CE'),1);
  assert.equal(format(0,'en'),'1 BCE');
  assert.equal(format(1),'公元 1 年');
  assert.equal(clampYear(0),0);
  assert.equal(MAX,1913);
  assert.equal(clampYear(1914),1913);
  for(const args of [[0,'CE'],[0,'BCE'],[3001,'BCE'],[1914,'CE'],[-1,'CE'],[1.2,'BCE'],[2,'BC']])
    assert.throws(()=>fromEra(...args));
});
test('all 4,913 years survive the actual slider resolution',()=>{
  for(let y=MIN;y<=MAX;y++){
    assert.equal(fromEra(...civil(y)),y);
    assert.equal(clampYear(inv(Math.round(u(y)*100000)/100000)),y);
    if(y<MAX)assert.ok(u(y)<u(y+1));
  }
});
test('disjoint tenures, same-year coexistence and change playback',()=>{
  const data=[[0,1],[1,3],[5,6]].map(([valid_from,valid_to])=>({properties:{valid_from,valid_to}}));
  assert.equal(active(data,1).length,2);
  assert.equal(active(data,4).length,0);
  assert.equal(nextYear(0,[-2,0,1,3]),1);
  assert.equal(nextYear(MAX,[MAX]),MAX);
});
test('original MercatorProjector projects and respects holes',()=>{
  const p=new MercatorProjector(6700,11000,{west:-12,east:55,north:72,south:15});
  for(const pair of [[-12,15],[55,72],[12.49,41.89]]){
    const back=p.toGeo(...p.toScreen(...pair));
    back.forEach((n,i)=>assert.ok(Math.abs(n-pair[i])<1e-9));
  }
  const g={type:'MultiPolygon',coordinates:[[[[0,20],[5,20],[5,25],[0,25],[0,20]],[[1,21],[1,22],[2,22],[2,21],[1,21]]]]};
  assert.ok(MercatorProjector.pointInShape(3,23,g));
  assert.ok(!MercatorProjector.pointInShape(1.5,21.5,g));
  assert.equal(p.shapeToSvgPath(g,false).split('Z').length,3);
  assert.equal(hash('Rome'),hash('Rome'));
});
