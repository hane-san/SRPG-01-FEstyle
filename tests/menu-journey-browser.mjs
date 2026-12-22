// The real campaign entry must be tappable before scrolling through optional trials.
// Resuming or cancelling a new start never creates an order or changes the camera/save.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createGame} from '../engine.js';
import {launch,setup} from './browser-helpers.mjs';
const browser=await launch(),rows=[];
try{
 for(const [width,height] of [[360,740],[390,844],[430,932],[390,568]]){
  const t=await setup(browser,width,height),{page}=t;
  const campaign=page.getByRole('button',{name:'第1〜3章を連戦（離脱を引き継ぐ）',exact:true});
  async function reachable(control){
   return control.evaluate(e=>{const r=e.getBoundingClientRect(),m=document.querySelector('#modal').getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {inside:r.y>=m.y&&r.bottom<=m.bottom&&r.x>=0&&r.right<=innerWidth,tappable:hit===e||e.contains(hit),height:r.height,y:r.y};});
  }
  const entry=await reachable(campaign);assert(entry.inside&&entry.tappable&&entry.height>=44,JSON.stringify({width,height,entry}));
  assert.equal(await page.locator('#continueBattle').count(),0,'fresh launch does not imply an existing saved journey');
  assert.equal(await page.locator('#maps .map-card').count(),6,'standalone battle choices remain available');
  assert.equal(await page.getByRole('button',{name:'01 外縁工業地帯を試す',exact:true}).count(),1,'art trial remains available');
  await page.screenshot({path:`test-results/menu-journey-${width}-${height}.png`});
  assert.equal(await page.locator('#maps canvas.map-thumbnail').count(),6);
  await page.locator('#menuLinks [aria-controls="audioDetails"]').tap();
  assert.equal(await page.locator('#audioDetails').evaluate(e=>e.open),true);
  await campaign.tap();await t.settled();assert.equal(await page.locator('#modal').evaluate(e=>e.open),false);
  assert.equal((await t.state()).map.id,0);assert.equal((await t.state()).units.filter(u=>u.team==='ally'&&u.deployed).length,0);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('field-command-save-v1')).campaign),true,'primary entry really starts the campaign');
  // Specialists intentionally have no Attack button. Enter must focus Wait,
  // rather than crash or submit an action when moving keyboard focus to the dock.
  await page.locator('#orders button').tap();
  const choices=await page.locator('#deploymentList button').all();
  assert.equal(choices.length,9);
  for(const choice of choices){
   const area=await reachable(choice);
   assert(area.inside&&area.tappable&&area.height>=44,JSON.stringify({width,height,area}));
  }
  await page.screenshot({path:`test-results/reserve-grid-${width}-${height}.png`});
  await page.locator('#deploymentList button').filter({hasText:'魔術師'}).first().tap();
  await page.locator('#mapViewport').focus();await page.keyboard.press('Enter');
  const specialistState=await t.state(),specialistDraft=await t.draft(),specialistCamera=await t.camera(),specialistSave=await page.evaluate(()=>localStorage.getItem('field-command-save-v1'));
  assert.equal(await page.locator('#attackOrder').count(),0);assert.equal(await page.locator('#waitOrder').count(),1);
  await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'waitOrder','specialist Enter focuses existing Wait');
  assert.deepEqual(await t.state(),specialistState);assert.deepEqual(await t.draft(),specialistDraft);assert.deepEqual(await t.camera(),specialistCamera);assert.equal(await page.evaluate(()=>localStorage.getItem('field-command-save-v1')),specialistSave);
  // A chapter transition has earned progress even with no order on turn one.
  await t.reset(createGame(1),undefined,true);
  const arrived=await page.evaluate(()=>localStorage.getItem('field-command-save-v1'));
  await page.locator('#menuBtn').tap();await campaign.tap();
  assert(await page.locator('#newBattleConfirm').isVisible());
  await page.locator('#closeModal').tap();
  assert.equal((await t.state()).map.id,1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('field-command-save-v1')),arrived);
  // A supported save in chapter2: opening/closing the menu must never reset it.
  const continued=createGame(1);continued.turn=3;await t.reset(continued,undefined,true);
  await page.waitForFunction(()=>{const p=document.querySelector('#mapViewport'),v=srpgDebug.draft();return Math.abs(v.polygonVisible.y-p.scrollTop/v.tile)<.001;});
  const before=await t.state(),camera=await t.camera(),save=await page.evaluate(()=>localStorage.getItem('field-command-save-v1'));
  await page.locator('#menuBtn').tap();const resume=page.locator('#continueBattle'),resumeArea=await reachable(resume);
  assert((await resume.innerText()).includes('第2章')&&(await resume.innerText()).includes('T3'));
  assert(resumeArea.inside&&resumeArea.tappable&&resumeArea.height>=44,JSON.stringify({width,height,resumeArea}));
  await resume.tap();assert.equal(await page.locator('#modal').evaluate(e=>e.open),false);
  assert.deepEqual(await t.state(),before);assert.deepEqual(await t.camera(),camera);assert.equal(await page.evaluate(()=>localStorage.getItem('field-command-save-v1')),save);
  await page.locator('#menuBtn').tap();await campaign.tap();assert(await page.locator('#newBattleConfirm').isVisible(),'starting over still asks before replacing progress');await page.locator('#closeModal').tap();
  assert.deepEqual(await t.state(),before);assert.deepEqual(await t.camera(),camera);assert.equal(await page.evaluate(()=>localStorage.getItem('field-command-save-v1')),save);
  assert.deepEqual(t.errors,[]);rows.push({width,height,entry,resumeArea,campaignStarted:true,specialistKeyboardFocus:true,continuedSaveAndCamera:true,restartCancelled:true});await t.context.close();
 }
 writeFileSync('test-results/menu-journey-results.json',JSON.stringify(rows,null,2));console.log('menu journey: campaign visible and tappable without scrolling; specialist Enter focuses Wait; chapter2 resume/cancel preserves save/state/camera',JSON.stringify(rows));
}finally{await browser.close();}
