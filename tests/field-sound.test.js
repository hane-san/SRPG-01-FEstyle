import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudio} from '../audio.js';

// Inspect the scheduled notes. No AudioContext or unmuting before user input.
test('contact differs from confirmation, phases have distinct calls, mute suppresses them all',()=>{
 const previous=globalThis.AudioContext,notes=[];
 class Context {
  currentTime=0;
  state='running';
  createOscillator(){
   return {frequency:{setValueAtTime(hz,time){notes.push([hz,time]);},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}};
  }
  createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  async suspend(){this.state='suspended';}
 }
 try{
  globalThis.AudioContext=Context;
  const audio=createAudio(null);
  const play=(...args)=>{audio.play(...args);return notes.splice(0);};
  assert.deepEqual(play('target'),[]);
  audio.unlock();
  const [approach,contact]=play('target'),[start,finish]=play('confirm');
  assert(approach[0]>contact[0]&&approach[1]<contact[1]);
  assert(start[0]<finish[0]&&start[1]<finish[1]);
  const calls=[1,2,3,4].map(phase=>play('phase',phase));
  assert(calls.every(c=>c.length>=2));
  assert.equal(new Set(calls.map(c=>c.map(n=>n[0]).join(','))).size,4);
  audio.toggle();
  assert.deepEqual(play('target'),[]);
  assert.deepEqual(play('phase',1),[]);
 }finally{
  if(previous===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=previous;
 }
});
