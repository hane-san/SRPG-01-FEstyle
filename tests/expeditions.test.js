import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
import {MAPS,positions} from '../data.js';
import {distinction} from '../expeditions.js';
import {readSave,writeSave,STORAGE} from '../save.js';
import {RELEASE} from '../config.js';
import {play} from './simulate.mjs';

const expeditions=MAPS.filter(m=>m.expedition);
test('each expedition is connected and its objectives, reserves and arrivals are legal',()=>{
 assert.deepEqual(expeditions.map(m=>m.id),[6,7,8,9]);
 for(const m of expeditions){
  assert.equal(MAPS[m.id],m);
  assert.equal(m.tiles.length,m.h);
  const s=E.createGame(m.id);
  const open=p=>Number.isFinite(E.terrain(s,p)?.cost);
  const cells=new Set(),seen=new Set(),stack=[m.camp];
  m.tiles.forEach((row,y)=>{
   assert.equal(row.length,m.w);
   for(let x=0;x<m.w;x++){
    assert(E.terrain(s,{x,y}));
    if(open({x,y}))cells.add(E.key({x,y}));
   }
  });
  while(stack.length){
   const p=stack.pop();
   if(!open(p)||seen.has(E.key(p)))continue;
   seen.add(E.key(p));
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])stack.push({x:p.x+dx,y:p.y+dy});
  }
  assert.deepEqual(seen,cells,m.title);
  const pieces=[...positions(m.id).map(([x,y])=>({x,y})),...m.enemies,...m.spawns];
  assert.equal(new Set(pieces.map(E.key)).size,pieces.length);
  for(const p of pieces)assert(seen.has(E.key(p)));
  assert.equal(E.at(s,m.goal)?.id,'boss');
  assert.equal(E.reserves(s).length,9);
  for(const u of E.reserves(s))assert(E.reachable(s,E.sortieUnit(s,u.id)).length>1);
 }
});

test('both flanks win, the fort can be held or relieved, and distinctions are optional',()=>{
 for(const [map,policy,distinguished] of [
  [6,'east',true],[6,'west',false],[7,'east',true],[7,'west',false],
  [8,'south',true],[8,'base',false],[9,'rain',true],[9,'fast',false]
 ]){
  const {s}=play(map,policy);
  assert.equal(s.status,'victory',s.map.title+policy);
  assert.equal(distinction(s),distinguished,s.map.title+policy);
  if(map===8)assert.equal(s.southTaken,policy==='south');
 }
 const risk=play(8,'advance').s;
 assert.equal(risk.status,'defeat');
 assert.equal(E.at(risk,risk.map.base).team,'enemy');
});

test('a saved campaign and all expeditions coexist, and reject foreign slots or partial turns',()=>{
 const memory=new Map(),storage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)};
 const journey=E.createGame(1,{},['a2']);journey.turn=5;
 assert(writeSave(storage,RELEASE,journey,true));
 const initial=memory.get(STORAGE);
 for(const m of expeditions){
  const s=E.createGame(m.id);
  assert(E.deployAndAct(s,'a1',{x:m.camp.x+1,y:m.camp.y},'wait').ok);
  assert(writeSave(storage,RELEASE,s,false,m.id));
  s.phase=2;assert(!writeSave(storage,RELEASE,s,false,m.id));
 }
 assert.equal(memory.size,5);
 for(const m of expeditions){
  const loaded=readSave(storage,RELEASE,MAPS,m.id);
  assert.equal(loaded.state.map.id,m.id);
  assert.equal(loaded.state.deployedThisTurn,1);
  assert.equal(loaded.state.phase,1);
  assert(!loaded.campaign);
  assert(!writeSave(storage,RELEASE,journey,true,m.id));
 }
 const key='field-command-expedition-07-v1';
 memory.set(key,memory.get('field-command-expedition-08-v1'));
 assert.equal(readSave(storage,RELEASE,MAPS,6),null);
 assert.equal(memory.get(STORAGE),initial);
 assert.deepEqual(readSave(storage,RELEASE,MAPS),{state:journey,campaign:true});
});
