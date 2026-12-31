import test from 'node:test';
import assert from 'node:assert/strict';
import {buildBorderIndex,realmBorders} from '../src/realm-borders.js';

const identity=point=>point;
const square=x=>[[x,0],[x+1,0],[x+1,1],[x,1],[x,0]];
const county=(x,root)=>({id:'c'+x,c:{root},geometry:{type:'Polygon',coordinates:[square(x)]}});
const pair=()=>[county(0,'kingdom'),county(1,'empire')];

test('realm borders contain a shared edge once, without coastline or nearby islands',()=>{
  const items=[...pair(),county(2.00001,'island')];
  const before=structuredClone(items);
  const index=buildBorderIndex(items,identity);
  assert.equal(index.length,1);
  assert.equal(realmBorders(index,items),'M1.0,1.0L1.0,0.0');
  assert.deepEqual(items,before);
});

test('the same index supports different dates and preserves selection and uncertainty',()=>{
  const items=pair();
  const index=buildBorderIndex(items,identity);
  assert.ok(realmBorders(index,items));
  for(const root of [null,'','kingdom']){
    items[1].c.root=root;
    assert.equal(realmBorders(index,items),'');
  }
  items[1].c.root='new realm';
  assert.ok(realmBorders(index,items));
  for(const id of ['c0','c1'])assert.equal(realmBorders(index,items,id),'');
  for(const style of ['disputed','estimated','historical','unresolved','continued']){
    items[1].style=style;
    assert.equal(realmBorders(index,items),'');
  }
});

test('enclaves and multipolygons use every ring and join contiguous shared edges',()=>{
  const items=pair();
  items[0].geometry.coordinates=[[[0,-1],[3,-1],[3,2],[0,2],[0,-1]],square(1)];
  items[1].geometry={type:'MultiPolygon',coordinates:[[square(1).reverse()],[square(4)]]};
  const index=buildBorderIndex(items,([x,y])=>[10*x,10*y]);
  assert.equal(realmBorders(index,items),'M10.0,0.0L10.0,10.0L20.0,10.0L20.0,0.0L10.0,0.0');
});
