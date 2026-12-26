import assert from 'node:assert/strict';
import {createGame} from '../engine.js';
import {launch,setup} from './browser-helpers.mjs';

const browser=await launch();
try{
 const t=await setup(browser),{page:p}=t;
 p.setDefaultTimeout(7000);
 const tap=selector=>p.locator(selector).tap();
 const menu=()=>tap('#menuBtn');
 const main=()=>p.evaluate(()=>localStorage.getItem('field-command-save-v1'));
 const journey=createGame(1,{},['a2']);journey.turn=4;
 await p.evaluate(()=>localStorage.setItem('field-command-fast','true'));
 await t.reset(journey,undefined,true);
 const original=await main();
 const saved=[];
 for(const [id,width,height] of [[7,390,844],[8,360,740],[9,430,932],[10,390,568]]){
  await p.setViewportSize({width,height});await menu();
  assert.equal(await p.locator('#expeditionGrid button').count(),4);
  await tap('[data-battle="'+id+'"]');
  assert(await p.locator('#fieldChart canvas').isVisible());
  assert(await p.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const start=await p.locator('#startExpedition').boundingBox();assert(start.height>=44);
  await tap('#startExpedition');await t.settled();
  const state=await t.state();assert.equal(state.map.id,id-1);
  assert.equal(new URL(p.url()).searchParams.get('expedition'),String(id).padStart(2,'0'));
  assert.equal(await main(),original);
  // The forecast and minimap must never steal the final castle tap, even at full width.
  await p.locator('#mapViewport').evaluate(el=>{el.scrollTop=0;});
  const point=await t.point(state.map.goal);
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,point),'battlefield');
  await tap('#toolsToggle');await tap('#homeBtn');await tap('#toolsToggle');
  await t.tap(state.map.camp);await p.locator('#deploymentList button').first().tap();
  await t.slide(state.map.camp,{...state.map.camp,x:state.map.camp.x+1});await t.settled();
  const after=await t.state();assert.equal(after.deployedThisTurn,1);
  saved.push(after);
  await p.reload();await p.waitForFunction(()=>!!window.srpgDebug);
  assert.deepEqual(await t.state(),after);
  assert.equal(await main(),original);
  await p.screenshot({path:'test-results/expedition-'+id+'.png'});
 }
 await menu();await tap('[data-battle="7"]');await tap('#startExpedition');
 await p.locator('#expeditionReset button').last().tap();await tap('#resumeExpedition');
 assert.deepEqual(await t.state(),saved[0],'cancel retry and resume the other slot');
 await menu();await tap('#returnJourney');assert.deepEqual(await t.state(),journey);
 assert.equal(await main(),original);assert(!new URL(p.url()).searchParams.has('expedition'));
 await p.reload();await p.waitForFunction(()=>!!window.srpgDebug);
 assert.deepEqual(await t.state(),journey);assert.deepEqual(t.errors,[]);
 console.log('Four independent expeditions, deployments, castle hit testing, retry cancellation and campaign return passed');
}finally{await browser.close();}
