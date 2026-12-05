// Default2D ambience stays decorative: no command, save/camera drift or field rebuilds.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {launch,setup} from './browser-helpers.mjs';
import {createGame} from '../engine.js';
const browser=await launch(),rows=[];
try{
 for(const [width,height] of [[360,740],[390,844],[430,932],[390,568]]){
  const t=await setup(browser,width,height,{reducedMotion:'no-preference'}),{page}=t;
  await page.evaluate(()=>localStorage.setItem('field-command-fast','false'));await t.reset(createGame());
  await page.evaluate(async()=>{
   const source=await (await fetch('./app.js')).text(),url=source.match(/from '(\.\/render\.js\?[^']+)'/)[1];
   window._polishStats=(await import(url)).renderStats;
   const context=document.querySelector('#battlefield').getContext('2d'),draw=context.drawImage.bind(context);window._polishDraws=0;context.drawImage=(...args)=>{window._polishDraws++;return draw(...args);};
   const mini=document.querySelector('#minimap').getContext('2d'),clear=mini.clearRect.bind(mini);window._miniClears=0;mini.clearRect=(...args)=>{window._miniClears++;return clear(...args);};
  });
  const probe=()=>page.evaluate(()=>({state:srpgDebug.snapshot(),draft:srpgDebug.draft(),save:localStorage.getItem('field-command-save-v1'),camera:[document.querySelector('#mapViewport').scrollLeft,document.querySelector('#mapViewport').scrollTop],stats:_polishStats(document.querySelector('#battlefield')),draws:_polishDraws,minis:_miniClears,pixels:document.querySelector('#battlefield').toDataURL()}));
  // home() scroll settles before measuring idle frames; culling must follow explicit navigation.
  await page.waitForFunction(()=>{const v=srpgDebug.draft(),p=document.querySelector('#mapViewport');return Math.abs(v.polygonVisible.y-p.scrollTop/v.tile)<.001;});
  const before=await probe(),images=new Set([before.pixels]);for(let i=0;i<5;i++){await page.waitForTimeout(250);images.add((await probe()).pixels);}const after=await probe();
  assert(images.size>1,'visible default2D water/flag actually animates');
  for(const key of ['state','draft','save','camera','stats'])assert.deepEqual(after[key],before[key],`idle animation preserves ${key}`);
  assert(after.draws>before.draws&&after.draws-before.draws<=14,'idle animation stays near8fps');assert.equal(after.minis,before.minis,'no minimap repaint on ambient ticks');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(180);let stopped=await probe();await page.waitForTimeout(450);assert.equal((await probe()).draws,stopped.draws,'reduced motion stops ambient redraw');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#menuBtn').click();stopped=await probe();await page.waitForTimeout(450);assert.equal((await probe()).draws,stopped.draws,'modal pauses ambient redraw');await page.locator('#closeModal').click();
  await page.evaluate(()=>Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}));await page.waitForTimeout(180);stopped=await probe();await page.waitForTimeout(450);assert.equal((await probe()).draws,stopped.draws,'background guard stops ambient redraw');await page.evaluate(()=>delete document.hidden);
  await page.locator('#orders button').click();await page.locator('#deploymentList button').first().click();const selected=await probe();await page.waitForTimeout(400);const selectedAfter=await probe();for(const key of ['state','draft','save','camera','stats'])assert.deepEqual(selectedAfter[key],selected[key],`selection pulse preserves ${key}`);
  if(width===390&&height===844)await page.screenshot({path:'test-results/default2d-selected.png'});
  await page.evaluate(()=>localStorage.setItem('field-command-fast','true'));await page.reload();await page.waitForFunction(()=>!!window.srpgDebug);
  const fastPixels=await page.locator('#battlefield').evaluate(e=>e.toDataURL());await page.waitForTimeout(450);assert.equal(await page.locator('#battlefield').evaluate(e=>e.toDataURL()),fastPixels,'fast mode stays static');
  assert.deepEqual(t.errors,[]);rows.push({width,height,frames:after.draws-before.draws,uniqueFrames:images.size,cacheStable:true,saveCameraStateStable:true,motionGuards:true});await t.context.close();
 }
 const t=await setup(browser,390,844),{page}=t;
 const direct=await page.evaluate(async()=>{
  const [{render,renderStats},{createGame},{hasBoardMotion}]=await Promise.all([import('./render.js'),import('./engine.js'),import('./board-polish.js')]);
  const rows=[];
  for(let map=0;map<6;map++){
   const s=createGame(map),canvas=document.createElement('canvas'),v={tile:32,polygonVisible:{x:0,y:0,w:s.map.w,h:s.map.h},sortieAvailable:true};const initial=JSON.stringify(s);
   render(canvas,s,v,100);const stats=renderStats(canvas);for(let i=0;i<40;i++)render(canvas,s,v,i*125);
   if(JSON.stringify(renderStats(canvas))!==JSON.stringify(stats))throw Error('ambient time rebuilt cached fields');if(JSON.stringify(s)!==initial)throw Error('ambient mutated rules');rows.push({map,stats});
  }
  const state=createGame(),view={sampleTheme:'industrial',sortieAvailable:true};if(hasBoardMotion(state,view))throw Error('3D theme schedules default ambience');view.sampleTheme='fantasy';if(hasBoardMotion(state,view))throw Error('fantasy theme schedules default ambience');
  return rows;
 });
 assert.deepEqual(t.errors,[]);await t.context.close();writeFileSync('test-results/board-polish-results.json',JSON.stringify({rows,direct},null,2));console.log('default2D polish: state/save/camera/cache stable; visible8fps; reduced/fast/modal/hidden guards; six maps',JSON.stringify(rows));
}finally{await browser.close();}
