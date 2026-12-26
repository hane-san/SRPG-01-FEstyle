import {landscape} from './expedition-scenes.js';
import {distinction} from './expeditions.js';
import {hasBoardMotion} from './board-polish.js?v=default2d117-exp127';
import {openTacticalLab} from './tactical-lab.js?v=trial90-mixed107-polygon109-figure111-half113-default2d117-exp127';
import {polygonTheme,polygonStats,polygonContext,releasePolygon,pickPolygon} from './polygon-renderer.js?v=polygon109-figure111-half113';
import {screenToCell} from './polygon-space.js?v=polygon109-figure111';
import {AI_PROFILES,HIT_PROFILES,DEFAULT_HIT,lowHpPulse,mixedRole,roleNote} from './trial-profiles.js?v=mixed107-figure111-half113';
import {riskCue,hasAnnouncedCannon,combatCue,thumbSide,buildThreatIndex,indexedThreat,warningFocus} from './tactical-ui.js?v=0.8.0-ui55-warnjump-mixed107';
import {hudSignals,routeIntent} from './ui-hud.js?v=0.8.0-hud50';
import {openGemDemo} from './gem-demo.js?v=0.8.0-gems28-figure111-half113';
import {appendChapter,chronicleLines} from './chronicle.js?v=0.8.0-war43';
import {RELEASE,SKILLS,PROMOTIONS,RULES,CLASS_ROLES} from './config.js?v=0.8.0-p3-26-sortie29-classes68';
import {MAPS} from './data.js?v=0.8.0-issue17-p3-26-sortie29-map38-m02-war43-m02gate57-m04bridge58-m03guard59-m06phase63-m04cross66-m05rain61-garrison23-classes68-balance72-exp127';
import * as E from './engine.js?v=0.8.0-issue17-p3-26-sortie29-map38-m02-war43-m02gate57-m04bridge58-m03guard59-m06phase63-m04cross66-m05rain61-garrison23-classes68-balance72-trial92-mixed107-figure111-half113-exp127';
import {frontier,mapThumbnail,addMenuLinks} from './field-ui.js?v=field125';
import {render,mini,unitPortrait,reconnaissance} from './render.js?v=trial90-0.8.0-position22-p3-26-sortie29-issue24-gems28-flick35-fx39-weapon48-map38-m02-war43-m02gate57-m04bridge58-m03guard59-m06phase63-m04cross66-m05rain61-garrison23-classes68-balance72-p3mark79-sample76-conserve79-ui96-trial92-art97-crystal101-mixed107-polygon109-figure111-half113-mobileaudit116-default2d117-field125-exp127';
import {bindMapInput,createHoldLock,bindReserveInput} from './ui-input.js?v=trial90-hold115-flick125-exp127';
import {readSave,writeSave} from './save.js?v=0.8.0-p3-26-save37-war43-classes68-exp127';
import {attackTargets,battleForecast,nextReady,slideDraft,routeSummary} from './ui-model.js?v=0.8.0-position22-p3-26-map38-m02-war43-m02gate57-m04bridge58-m03guard59-m06phase63-m04cross66-m05rain61-garrison23-classes68-balance72-mixed107-figure111-half113-exp127';
import {createAudio} from './audio.js?v=0.8.0-issue17-sortie29-issue24-gems28-flick35-weapon48-figure111-half113-field125';
import {createMusic,buildTrack,SCORES,BONUS_SCORES,MUSIC_LIBRARY,trackNumber,assignedTrackNumber,trackByNumber,THEME_SCORE_START} from './music.js?v=0.8.0-library42-theme104-exp127';
import {STYLE_THEME} from './music-theme.js?v=theme104';
import {createPlayback} from './playback.js?v=0.8.0-issue17-sortie29-gems28-flick35-fx39-weapon48-ui96-trial92-crystal101-mixed107-figure111-half113-mobileaudit116-field125';
import {DISPLAY_NAME} from './display-name.js?v=0.8.0-display-2fb0ebb2368b';
const $=id=>document.getElementById(id),canvas=$('battlefield'),vp=$('mapViewport');
// The preview is a separate, nonpersistent URL session. Normal saves are never read/written here.
const SAMPLE_SCENES={
 '01':{id:0,title:'01 外縁工業地帯',briefing:'世界観見た目サンプル。既存01と地形・部隊・数値・ルールは同一。配管と運河の工業幻想の見た目を試せます。'},
 '04':{id:3,title:'04 三橋水路戦',briefing:'世界観見た目サンプル。既存04と地形・部隊・数値・ルールは同一。三つの橋と要塞運河の見た目を試せます。'}
};
const sampleCode=new URLSearchParams(location.search).get('sample');
const sampleScene=Object.hasOwn(SAMPLE_SCENES,sampleCode)?SAMPLE_SCENES[sampleCode]:null;
const sampleMode=!!sampleScene;
const STYLES={original:'現行2D',industrial:'工業幻想・3D',fantasy:'古典ファンタジー・3D'};
// Issues #92-#94: the trial screen compares enemy AI and hit feel from one checkpoint.
// Profiles live in the URL and on s.trial only here; the campaign never sees them.
const trialParams=new URLSearchParams(location.search);
let trialAI=sampleMode&&Object.hasOwn(AI_PROFILES,trialParams.get('ai'))?trialParams.get('ai'):'current';
let trialHit=sampleMode&&Object.hasOwn(HIT_PROFILES,trialParams.get('hit'))?trialParams.get('hit'):DEFAULT_HIT;
let turnCheckpoint=null;
const requestedStyle=new URLSearchParams(location.search).get('style');
let previewStyle=Object.hasOwn(STYLES,requestedStyle)?requestedStyle:'industrial';
function decoratePreview(state){
 if(sampleScene)state.trial={ai:trialAI};
 if(sampleScene&&state.map.id===sampleScene.id)state.map={...state.map,
  title:sampleScene.title,subtitle:'工業幻想／世界観見た目試遊・本編未反映',
  briefing:sampleScene.briefing+' '+state.map.briefing};
 return state;
}
if(sampleMode){document.title=sampleScene.title+' — 世界観試遊';$('menuBtn').textContent='試遊';}

let s,campaign=false,settings={mode:'classic',healing:'H1',enemyAttack:0},zoom=0,locked=false;
let lastSize={w:0,h:0};
let view={selected:null,dest:null,target:null,action:null,danger:false,tile:32,cursor:null,sampleTheme:sampleMode?previewStyle:null};
let fast=false;try{fast=localStorage.getItem('field-command-fast')==='true';}catch{}
const sound=createAudio(),music=createMusic();
// Issue #104: on the trial screen the industrial and fantasy styles bring their own world
// theme (No.43–46) unless the player fixes the map's usual music. Never turns BGM on.
let themeMusic=sampleMode&&new URLSearchParams(location.search).get('music')!=='fixed';
function applyThemeMusic(){music.setThemeOverride(themeMusic&&Object.hasOwn(STYLE_THEME,previewStyle)?THEME_SCORE_START+STYLE_THEME[previewStyle]:null);}
applyThemeMusic();
document.documentElement.dataset.fast=String(fast);
let battleCard=null,lastNotice=null,pendingUndo=null;
let thumb='right';try{thumb=thumbSide(localStorage.getItem('field-command-thumb-side'));}catch{}
function applyThumb(){
 $('app').dataset.thumb=thumb;
 $('mapViewport').setAttribute('aria-label',`戦場。部隊を選び、空きマスをタップすると移動して待機。敵へ滑らせて離すと予測、攻撃ボタンで実行。直前の移動は${thumb==='left'?'左下':'右下'}から取り消せます`);
}
applyThumb();
let riskCacheState=null,riskCacheTurn=-1,riskCache=new Map(),riskIndex=[];
function focusedRisk(unit,dest){
 if(riskCacheState!==s||riskCacheTurn!==s.turn){
  riskCacheState=s;riskCacheTurn=s.turn;riskCache.clear();
  riskIndex=buildThreatIndex(s,E);
 }
 const key=`${unit.id}:${unit.hp}:${unit.command||''}:${dest.x},${dest.y}`;
 if(!riskCache.has(key)){
  if(riskCache.size>128)riskCache.clear();
  riskCache.set(key,indexedThreat(s,riskIndex,unit,dest,E));
 }
 return riskCache.get(key);
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const playback=createPlayback({hitProfile:()=>trialHit,getState:()=>s,setState:state=>{s=state;},view,draw,sound,isFast:()=>fast,isReduced:reduced,onCombat:presentCombat,onMessage:message=>{$('phaseFlash').textContent=message;$('phaseFlash').classList.add('visible');}});
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>{sound.unlock();music.unlock();},{capture:true,passive:true});
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const expeditions=MAPS.filter(m=>m.expedition);
const destination=expeditions.find(m=>String(m.id+1).padStart(2,'0')===new URLSearchParams(location.search).get('expedition'));
let activeSlot=sampleMode?null:destination?.id??null;
const temporarySaves=new Map();
function loadSlot(slot){
 if(temporarySaves.has(slot))return structuredClone(temporarySaves.get(slot));
 try{return readSave(localStorage,RELEASE,MAPS,slot);}catch{return null;}
}
function switchSlot(slot){
 if(sampleMode)return;
 activeSlot=slot;
 const url=new URL(location.href);
 if(slot===null)url.searchParams.delete('expedition');
 else url.searchParams.set('expedition',String(slot+1).padStart(2,'0'));
 try{history.replaceState(history.state,'',url);}catch{/* embedded browser with no History API */}
}
let stored=null;
try{if(!sampleMode)stored=readSave(localStorage,RELEASE,MAPS,activeSlot);}catch{/* storage may be disabled */}
const previewDestination=activeSlot!==null&&!stored;
if(previewDestination){switchSlot(null);stored=loadSlot(null);}
if(stored){s=stored.state;campaign=stored.campaign;settings=s.settings;}else s=decoratePreview(E.createGame(sampleScene?.id??0,settings));
function save(state=s){if(sampleMode)return;
 let ok=false;
 try{ok=writeSave(localStorage,RELEASE,state,campaign,activeSlot);}catch{/* private browsing */}
 if(ok)temporarySaves.delete(activeSlot);
 else if(state.phase===1||state.status!=='playing')temporarySaves.set(activeSlot,structuredClone({state,campaign}));
}
function modal(html,canClose=true){music.stopPreview();const lab=$('tacticalLabCanvas');if(lab)releasePolygon(lab);$('modalBody').innerHTML=html;$('closeModal').hidden=!canClose;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;}
function close(){music.stopPreview();$('modal').close();}
$('modal').addEventListener('cancel',()=>music.stopPreview());
$('modal').addEventListener('close',()=>music.stopPreview());
$('closeModal').onclick=close;
function button(text,fn,cls=''){const b=document.createElement('button');b.textContent=text;if(cls)b.className=cls;b.onclick=ev=>{sound.unlock();fn(ev);};return b;}
function selected(){const u=s.units.find(a=>a.id===view.selected);return view.sortie&&u?view.sortieUnit:u;}
function resetSelection(){Object.assign(view,{selected:null,dest:null,target:null,action:null,menu:false,route:[],invalid:false,attackError:null,dragging:false,destinationPress:false,moveArmed:false,sortie:false,sortieUnit:null});}
function center(){return {x:(vp.scrollLeft+vp.clientWidth/2)/view.tile,y:(vp.scrollTop+vp.clientHeight/2)/view.tile};}
function recenter(p,warningVisit=false){if(!warningVisit)warningReturn=null;vp.scrollLeft=p.x*view.tile-vp.clientWidth/2;vp.scrollTop=p.y*view.tile-vp.clientHeight/2;updateWarningJump();}
// Reserve the same header on every turn. On compact charts a floating
// forecast would sit directly over the north castle and absorb the final tap.
function expeditionHeader(warning){
 const bar=$('scoutBar'),wrap=vp.parentElement;
 wrap.classList.toggle('on-expedition',!!s.map.expedition);
 bar.hidden=!s.map.expedition||!!warning;
 if(bar.hidden)return;
 bar.disabled=locked||!!view.dragging;
 const progress=s.map.south&&s.southTaken?'南城制圧 · 増援停止':s.map.challenge;
 bar.innerHTML=`<strong>${s.map.title}　作戦図 ›</strong><small>☆ ${progress}</small>`;
}
$('scoutBar').onclick=()=>{if(!locked&&!view.dragging)briefExpedition(s.map);};
function fit(){lastSize={w:vp.clientWidth,h:vp.clientHeight};view.tile=Math.max(20,Math.floor(vp.clientWidth/s.map.w))*[1,1.4,1.9][zoom];$('zoomLabel').textContent=['全幅','×1.4','×1.9'][zoom];
 const space=vp.clientHeight-s.map.h*view.tile;
 let art=$('fieldHorizon');
 if(!s.map.expedition||space<46){art?.remove();return;}
 if(art?.dataset.theme!==s.map.theme){
  art?.remove();art=landscape(s.map.theme);art.id='fieldHorizon';art.dataset.theme=s.map.theme;
  vp.parentElement.append(art);
 }
 art.style.height=Math.floor(space)+'px';
}
function drawMini(){mini($('minimap'),s,vp,view.tile,view.sampleTheme);}
let polygonFallbackQueued=false;
function polygonFallback(){
 if(polygonFallbackQueued||!polygonTheme(view.sampleTheme))return;
 polygonFallbackQueued=true;queueMicrotask(()=>{
  polygonFallbackQueued=false;releasePolygon(canvas);previewStyle='original';view.sampleTheme='original';
  canvas.setAttribute('aria-label','戦場。3Dを利用できないため2D表示に復帰しました');document.title=sampleScene.title+' — 現行2D（3D中断）';
  const url=new URL(location.href);url.searchParams.set('style','original');history.replaceState(null,'',url);applyThemeMusic();
  lastNotice={title:'3Dを利用できないため2Dへ復帰',text:view.polygonError||'描画が中断されました。戦況と命令は保持しています',tail:'試遊メニューから3Dを再選択できます'};
  refresh();
 });
}
canvas.addEventListener('polygonfailure',polygonFallback);
function draw(ambientOnly=false){view.polygonVisible={x:vp.scrollLeft/view.tile,y:vp.scrollTop/view.tile,w:vp.clientWidth/view.tile,h:vp.clientHeight/view.tile};const cover=s.map.expedition||$('forecast').hidden?0:$('forecast').getBoundingClientRect().height;view.combatVisible={...view.polygonVisible,y:(vp.scrollTop+cover)/view.tile,h:Math.max(0,(vp.clientHeight-cover)/view.tile)};vp.parentElement.dataset.combatHp=view.combatHp?'true':'false';view.polygonReduced=reduced()||fast;const ambient=!reduced()&&!fast&&!locked&&!view.dragging&&!document.hidden&&!$('modal').open?performance.now():undefined;render(canvas,s,view,ambient);if(!ambientOnly)drawMini();if(view.polygonError&&polygonTheme(view.sampleTheme))polygonFallback();}
// Issue #101-C: redraw slowly only while an HP1 unit is on the board and the page is visible.
setInterval(()=>{
 if(document.hidden||$('modal').open)return;
 const low=E.alive(s).some(u=>u.hp===1);
 if(!low){if(view.lowHp){view.lowHp=null;draw();}else if(!reduced()&&!fast&&!locked&&!view.dragging&&(polygonTheme(view.sampleTheme)||hasBoardMotion(s,view)))draw(true);return;}
 view.lowHp=lowHpPulse(performance.now(),reduced());draw(true);
},125);
// Announced cells can sit outside a phone viewport: the banner says so and a tap pans there (explicit navigation, no rule effect).
function visibleTiles(){const f=$('forecast'),top=!s.map.expedition&&f&&!f.hidden?f.offsetHeight:0;return {x0:vp.scrollLeft/view.tile,x1:(vp.scrollLeft+vp.clientWidth)/view.tile,y0:(vp.scrollTop+top)/view.tile,y1:(vp.scrollTop+vp.clientHeight)/view.tile};}
let warningReturn=null;
const warningKey=()=>JSON.stringify([s.map.id,s.turn,s.warnings,zoom,vp.clientWidth,vp.clientHeight]);
function updateWarningJump(){
 const f=$('forecast');if(!f)return;
 if(warningReturn?.key!==warningKey())warningReturn=null;
 const focus=f.hidden?null:warningFocus(s.warnings,visibleTiles());
 const active=!f.hidden&&!locked&&!view.dragging&&(!!warningReturn||!!focus?.offscreen);
 f.dataset.jump=active?'1':'';f.tabIndex=active?0:-1;
 if(active){f.setAttribute('role','button');f.setAttribute('aria-label',warningReturn?'予告確認前の位置へ戻る':focus.kind==='cannon'?'画面外の砲撃地点を表示':'画面外の予告地点を表示');}
 else{f.setAttribute('role','status');f.removeAttribute('aria-label');}
 f.querySelector('.forecast-jump,.forecast-return')?.remove();
 if(warningReturn||focus?.offscreen){const hint=document.createElement('span');hint.className=warningReturn?'forecast-return':'forecast-jump';hint.textContent=warningReturn?'元の位置へ戻る':focus.kind==='cannon'?'照準は画面外 · タップで表示':'予告マスは画面外 · タップで表示';f.append(hint);}
}
function jumpToWarning(){
 if(locked||view.dragging)return;
 updateWarningJump();
 if(warningReturn){const back=warningReturn;warningReturn=null;vp.scrollLeft=back.left;vp.scrollTop=back.top;}
 else{const focus=warningFocus(s.warnings,visibleTiles());if(!focus?.offscreen)return;warningReturn={key:warningKey(),left:vp.scrollLeft,top:vp.scrollTop};recenter(focus,true);}
 draw();updateWarningJump();
}
function nextAction(){
 if(E.alive(s,'ally').some(u=>!u.acted))return '未行動の部隊を選択';
 return view.sortieAvailable?'本城から追加出撃できます':'行動完了 · 敵フェーズへ';
}
function sortieButton(extra=''){
 const remaining=view.sortieAvailable?Math.min(E.deploymentLimit(s)-s.deployedThisTurn,RULES.maxDeployed-E.alive(s,'ally').length,E.reserves(s).length):0;
 const b=button(`出撃可 ${remaining}隊 / 予備${E.reserves(s).length}隊`,openDeployment,'sortie-button subtle '+extra);
 b.disabled=!view.sortieAvailable;
 return b;
}
function refresh(){
 view.sortieAvailable=E.canDeploy(s);
 // The comparison checkpoint is the untouched start of each ally phase (#92).
 if(sampleMode&&s.phase===1&&s.status==='playing'&&(!turnCheckpoint||turnCheckpoint.turn!==s.turn||turnCheckpoint.map.id!==s.map.id))turnCheckpoint=structuredClone(s);
 music.setScene(s.map.id,s.phase,s.status);
 $('turn').textContent=`T${s.turn}`;$('phaseName').textContent=s.status==='victory'?'勝利':s.status==='defeat'?'敗北':['','味方','敵軍','支援','戦場'][s.phase];
 $('objective').textContent=s.map.base?'北城制圧 / 本陣死守':'北城制圧';
 const weather=s.map.weatherCycle?`T${s.turn} ${E.WEATHER[E.weatherAt(s)].label} → T${s.turn+1} ${E.WEATHER[E.weatherAt(s,s.turn+1)].label} · 歩兵−${E.WEATHER[E.weatherAt(s)].foot}/騎兵−${E.WEATHER[E.weatherAt(s)].horse}（最低1）`:'';
 const warning=[weather,s.warnings.map(w=>`T${w.turn} ${w.kind==='cannon'?`終了時：赤枠に砲撃 −${RULES.barrageDamage}`:'終了時：紫枠に増援'}`).join(' ／ ')].filter(Boolean).join(' ／ ');
 expeditionHeader(warning);
 $('forecast').hidden=!warning;$('forecast').textContent=warning;updateWarningJump();
 const signals=hudSignals(s),rail=$('phaseRail');
 rail.dataset.phase=String(signals.active);
 for(const [index,tile] of [...rail.children].entries()){
  const current=signals.active===index+1;
  tile.classList.toggle('current',current);
  tile.classList.toggle('past',signals.active>index+1);
  tile.setAttribute('aria-current',current?'step':'false');
 }
 $('forecast').dataset.level=signals.level;
 const ready=E.alive(s,'ally').filter(u=>!u.acted).length;
 $('app').dataset.next=locked||s.status!=='playing'?'busy':selected()?'draft':ready?'unit':view.sortieAvailable?'deploy':'end';
 $('moveUndo').hidden=locked||!!view.dragging||!pendingUndo||s.phase!==1||s.status!=='playing';
 $('endTurn').disabled=locked||view.dragging||s.status!=='playing';$('endTurn').textContent=locked?'進行中…':ready?`敵フェーズへ（未行動${ready}）`:'敵フェーズへ →';
 $('nextUnit').disabled=locked||view.dragging||s.status!=='playing'||!ready;
 $('soundBtn').textContent=sound.enabled?'SE ON':'SE OFF';$('soundBtn').setAttribute('aria-pressed',String(sound.enabled));
 $('menuBtn').disabled=locked||!!view.dragging;$('dangerBtn').setAttribute('aria-pressed',String(view.danger));
 for(const id of ['rosterBtn','logBtn'])$(id).disabled=locked||!!view.dragging;
 for(const id of ['zoomIn','zoomOut','homeBtn','dangerBtn','toolsToggle'])$(id).disabled=!!view.dragging;
 vp.classList.toggle('routing',!locked&&s.status==='playing'&&selected()?.team==='ally'&&!selected().acted);
 panel();fit();placeOrders();draw();
}
function placeOrders(){
 const root=$('orders'),u=selected();for(const k of ['top','bottom','left','right'])root.style.removeProperty(k);delete root.dataset.pointer;
 root.dataset.location='outside-map';if(u)root.dataset.destination=`${(view.dest||u).x},${(view.dest||u).y}`;
 const editing=s.status==='playing'&&u?.team==='ally'&&!u.acted&&(view.dragging||!view.menu);
 root.hidden=!!editing;$('commandHint').hidden=!editing;
 if(editing){
  const dest=view.dest||u,summary=routeSummary(s,u,dest,view.route?.length?view.route:[u]),target=s.units.find(t=>t.id===view.target);
  const hint=$('commandHint');hint.dataset.intent=routeIntent(view);hint.replaceChildren();
  const route=document.createElement('strong');route.className='route-readout';route.textContent=`${u.name}${view.sortie?` · 出撃準備（あと${Math.max(0,E.deploymentLimit(s)-s.deployedThisTurn)}隊／戦場${E.alive(s,'ally').length}/${RULES.maxDeployed}）`:''}\n移動先 (${dest.x+1}, ${dest.y+1}) · コスト ${summary.cost??'—'}/${summary.budget} · ${summary.weather}`;
  const detail=document.createElement('span');detail.className='route-intent';
  detail.textContent=view.attackError||(target?(()=>{const f=battleForecast(s,u,target,dest);return `${target.name} · 自HP ${u.hp}→${f.allyAfter} ／ 敵HP ${target.hp}→${f.enemyAfter} · 反撃${f.counter} · 離して予測を確認`;})():view.moveArmed?'固定しました · 空きマスで止め直して修正できます':`通常攻撃 ${summary.targets}隊 · 金の目印が対象`);
  const help=document.createElement('span');help.className='route-help';help.textContent=view.target&&view.dragging?'指を離して予測 → 攻撃ボタンで実行':view.moveArmed?'カチャッ · 固定中／敵へ滑らせると予測':view.destinationPress&&!view.target?'敵へスライド。選ばず離すと取消':view.dragging?'敵へ滑らせて離すと予測／移動だけは0.2秒保持':view.sortie?'選んだ部隊で城から出撃先へスライド':'空きマスをタップで移動・待機／部隊からスライドで命令';
  const alert=document.createElement('span');alert.className='route-risk';
  const risk=riskCue(focusedRisk(u,dest),u.hp,{cannon:hasAnnouncedCannon(s.warnings,dest)});
  alert.dataset.level=risk.level;alert.textContent=risk.text;
  hint.append(route,detail,help,alert);
 }
}
function cancelDraft(){const u=selected();if(u)view.cursor={x:u.x,y:u.y};sound.play('cancel');resetSelection();refresh();}
function unitDetails(u){const ai={hold:'このマスを守り動かない',defend:'初期位置の周囲3マスまで守備',advance:'接近し射程内へ攻撃',skirmish:'西側の部隊を追う。東道は追わない',raid:'空いた本陣へ突入。回復・弓も狙う'},risk=view.dest&&u.team==='ally'?E.threatAt(s,view.dest,u):null;
 modal(`<h2>${escapeHTML(u.name)} · ${escapeHTML(u.label)}</h2><p>HP ${u.hp}/${u.maxHp}　攻撃 ${u.atk}　軽減 ${u.def}${u.specialty?`　固有：${PROMOTIONS[u.specialty].label}`:''}<br>移動 ${E.movement(s,u)}（基礎${u.move}）　射程 ${u.team==='ally'&&u.skill==='heal'?'P3回復：隣接1':u.range.join('–')}${u.team==='ally'&&u.skill==='support'?` / P3砲撃 ${E.supportRange(u).join('–')}`:''}</p>${u.team==='ally'?`<p>${escapeHTML(CLASS_ROLES[u.type]||'')}<br>${SKILLS[u.skill].label}${u.skill==='none'?'':`：待機弾薬 ${u.charges}/${u.maxCharges}`}<br>${SKILLS[u.skill].text}</p><p>${u.type==='bow'?'弓の射程は2で隣接不可。<br>':u.type==='spear'?'対騎兵にダメージ+1（予測・反撃も同じ）。<br>':''}仮の移動先のP2被害上限：${risk}。各敵の単独到達を合算した安全側の値で、敵同士の進路競合やP3の効果を省いています。</p>`:`<p>敵方針：${ai[u.ai]||'方針なし'}。</p>`}<div id="unitDetailControls"></div>`);
 if(u.team==='ally'&&!view.sortie&&['heal','support'].includes(u.skill))supportControls($('unitDetailControls'),u);
}
function panel(){
 const root=$('orders'),u=selected();root.innerHTML='';root.className=s.status!=='playing'?'result':u?'selected'+(u.team==='enemy'||u.acted?' readonly':!view.menu?' choosing':''):'idle';
 if(s.status!=='playing'){
  root.innerHTML=`<div class="result-title">${s.status==='victory'?'北城制圧':'敗北'} <small>T${s.turn} · 味方離脱 ${s.metrics.deaths.filter(d=>s.units.find(u=>u.id===d.id)?.team==='ally').length}</small></div>`;
  const row=document.createElement('div');row.className='action-row';row.append(button('再試行',()=>confirmRestart(s.map.id)));if(!sampleMode&&s.status==='victory'&&s.map.id<2){if(campaign&&s.map.id===1)row.append(button('上級職の技能を選ぶ',promotionMenu));row.append(button(campaign?'次章へ（補充と昇格）':'次のマップ',()=>start(s.map.id+1,campaign,campaign?s.lost:[],campaign?s.specialties:{},campaign?appendChapter(s.chronicle,s):[]),'primary'));}if(s.map.expedition){
   if(distinction(s))root.querySelector('.result-title').append(' ★ 功績達成');
   row.append(button('遠征一覧',showExpeditions));
   const next=MAPS[s.map.id+1];
   if(next?.expedition&&s.status==='victory')row.append(button('次の遠征',()=>briefExpedition(next),'primary'));
  }
  if(campaign&&(s.chronicle?.length||s.status==='victory'))row.append(button('戦果記録',warRecord));root.append(row);return;
 }
 if(!u){if(battleCard||lastNotice){renderReport(root);return;}if(locked){root.textContent='部隊が行動中…';return;}
   const hint=document.createElement('span'),count=document.createElement('strong');
   const field=E.alive(s,'ally');
   count.textContent=`戦場 ${field.length}/${RULES.maxDeployed}隊　未行動 ${field.filter(a=>!a.acted).length}隊`;
   hint.append(count,openingHint());root.append(hint);
   root.append(sortieButton());return;}
 const dest=view.dest||u,targets=u.team==='ally'&&!u.acted?attackTargets(s,u,dest):[],target=targets.find(t=>t.id===view.target);
 const head=document.createElement('div');head.className='unit-head';head.innerHTML=`<strong>${escapeHTML(u.name)}${view.sortie?' · 出撃準備':''}</strong><span><b class='hp-value ${u.hp<=2?'hp-critical':''}'>HP ${u.hp}/${u.maxHp}</b> · ${escapeHTML(u.label)}${target?` → ${escapeHTML(target.name)}`:''}</span>`;root.append(head);
 const pre=document.createElement('div');pre.id='actionPreview';pre.className='preview';pre.setAttribute('aria-live','polite');
 if(u.team==='enemy')pre.textContent='敵部隊：詳細で能力と方針を確認';
 else if(u.acted)pre.textContent=u.command?(u.spend?`P3${u.command==='heal'?'回復':'攻撃'}を準備中`:'行動済み · 弾薬温存・P3なし'):'行動済み';
 else if(view.attackError)pre.textContent=view.attackError;
 else if(target){
  const p=battleForecast(s,u,target,dest);pre.classList.add('combat-forecast');
  const bar=(hp,max,kind,current)=>`<div class="hp-track ${kind}" style="--current-hp:${100*current/max}%" aria-hidden="true"><i style="width:${Math.max(0,hp/max*100)}%"></i></div>`;
  pre.innerHTML=`<div class="forecast-side ally" aria-label="味方 ${escapeHTML(u.name)}、現在HP${u.hp}、行動後${p.allyAfter}"><strong class="forecast-name">味方 · ${escapeHTML(u.name)}</strong><span>HP ${u.hp} → 残${p.allyAfter}</span>${bar(p.allyAfter,u.maxHp,'ally',u.hp)}<small class="${p.allyAfter===0?'fatal':''}">被反撃 −${p.counter}${p.allyAfter===0?' · ⚠ 離脱':''}</small></div><div class="forecast-side enemy" aria-label="敵 ${escapeHTML(target.name)}、現在HP${target.hp}、攻撃後${p.enemyAfter}"><strong class="forecast-name">敵 · ${escapeHTML(target.name)}</strong><span>HP ${target.hp} → 残${p.enemyAfter}</span>${bar(p.enemyAfter,target.maxHp,'enemy',target.hp)}<small>被攻撃 −${p.damage}${p.enemyAfter===0?' · 撃破':u.type==='bow'?' · 隣接不可':u.type==='shooter'?' · 距離3は1':''}</small></div>`;
 }
 else{const command=E.waitCommand(u,dest);pre.textContent=(s.map.base&&E.dist(u,s.map.base)===0&&E.dist(dest,u)>0?'本陣から離れます ／ ':'')+(u.type==='bow'?'弓2マス・隣接不可 ／ ':u.type==='shooter'?'砲兵は移動せずP3砲撃 ／ ':u.skill==='heal'?'魔術師系は移動せずP3治療 ／ ':'')+(!E.canNormalAttack(u)&&E.dist(dest,u)>0?'移動待機：このターンP3なし':command&&!u.spend?'待機：弾薬温存・P3なし':command==='heal'?'待機：P3回復・P2反撃なし':command==='support'?'待機：P3攻撃・P2反撃なし':u.maxCharges&&u.charges<=0&&E.dist(dest,u)===0?'待機：弾薬0・P3なし':'待機：P3なし');}
 root.append(pre);
 const row=document.createElement('div');row.className='command-row';
 if(u.team==='ally'&&!u.acted){
  // Issue #96: specialists (healing mages, artillery) never show an Attack they cannot use.
  const attack=E.canNormalAttack(u)?button('攻撃',()=>commit('attack'),'attack primary'):null;if(attack){attack.id='attackOrder';attack.disabled=!target||!!view.dragging;attack.setAttribute('aria-label','攻撃');}
  const preparing=E.waitCommand(u,dest);
  const wait=button(preparing?'待機\n無反撃':'待機',()=>commit('wait'),target?'subtle':'primary');wait.title=preparing?'その場で待機：P3準備・P2反撃なし':'通常待機：P3なし';wait.setAttribute('aria-label',wait.title);wait.id='waitOrder';wait.disabled=!!view.dragging;if(attack)row.append(attack);row.append(wait);if(s.map.camp&&E.dist(u,s.map.camp)<=1)row.append(button('帰還',()=>{const result=E.returnToReserve(s,u.id);if(result.ok){pendingUndo=null;lastNotice={title:'帰還',text:`${u.name}は予備隊に戻りました`};resetSelection();save();refresh();}},'subtle'));row.append(button('戻る',cancelDraft,'subtle'));
  if(targets.length>1){const cycle=button('対象 ↻',()=>{const i=targets.findIndex(t=>t.id===view.target);view.target=targets[(i+1)%targets.length].id;view.attackError=null;sound.play('target');refresh();},'subtle');cycle.id='targetCycle';cycle.setAttribute('aria-label','次の攻撃対象');row.append(cycle);}
 }else row.append(button('解除',()=>{resetSelection();refresh();},'subtle'));
 row.append(button('詳細',()=>unitDetails(u),'subtle'));row.style.setProperty('--choices',row.childElementCount);root.append(row);
}
function renderReport(root=$('orders')){
 root.className='battle-report';root.hidden=false;$('commandHint').hidden=true;
 const title=lastNotice?.title&&battleCard?lastNotice.title+' · 直前の戦闘':lastNotice?.title||battleCard?.title||'行動中';
 let body=lastNotice?.text?`<div class="report-note">${escapeHTML(lastNotice.text)}</div>`:'';
 if(battleCard)body=`<div class="combatants">${battleCard.units.map(u=>`<div class="combatant ${u.team}${locked&&u.id===battleCard.receiver?' receiving '+battleCard.effect:''}"><strong>${u.team==='ally'?'味方':'敵'} · ${escapeHTML(u.name)}</strong><div class="hp-track ${u.team}" aria-hidden="true"><i style="width:${Math.max(0,u.hp/u.maxHp*100)}%"></i></div><span>HP ${u.startHp} → <b>${u.hp}</b>${u.hp===0?` · ${u.team==='enemy'?'撃破':'離脱'}`:''}</span></div>`).join('')}</div>`;
  const tail=lastNotice?.tail||battleCard?.cue||(locked?'戦闘を表示中':nextAction());
  root.innerHTML=`<div class="report-title" role="status">${escapeHTML(title)}</div>${body}<div class="report-tail"><span class="report-tail-text" role="status">${escapeHTML(tail)}</span></div>`;
 if(!locked&&s.status==='playing'&&s.phase===1){root.querySelector('.report-tail').append(sortieButton('report-sortie'));}
}
function presentCombat(before,after,event,stage){
 const actor=before.units.find(u=>u.id===event.actor),target=before.units.find(u=>u.id===event.target);
 const participants=[actor,target].filter((u,i,a)=>u&&a.findIndex(v=>v?.id===u.id)===i).sort((a,b)=>Number(a.team==='enemy')-Number(b.team==='enemy'));
 if(stage==='windup'&&(!event.counter||!battleCard||!participants.every(u=>battleCard.units.some(a=>a.id===u.id))))battleCard={units:participants.map(u=>({id:u.id,name:u.name,team:u.team,maxHp:u.maxHp,startHp:u.hp,hp:u.hp}))};
 if(!battleCard)return;
 const label=event.kind==='heal'?'回復':event.counter?'反撃':!actor?'砲撃':s.phase===3?'待機攻撃':actor.team==='enemy'?'敵の攻撃':'攻撃';
 battleCard.receiver=event.target;
 battleCard.effect=stage==='windup'?'aim':event.kind==='heal'?'recover':'hit';
 battleCard.title=`${label}${stage==='impact'?` ${event.kind==='heal'?'+':'−'}${event.amount}`:''} · ${actor?.name||'城砲'} → ${target?.name||''}`;
 for(const u of battleCard.units)u.hp=after.units.find(a=>a.id===u.id)?.hp??u.hp;
 // The "impact" callback may already reflect the last shard's HP.
 // The final acknowledgement must not replace "2 shattered" with "0".
 if(stage==='windup'){
  battleCard.cue='';
  // Lock the start of this strike. Later shard frames may each carry only
  // one incremental HP step, never enough to describe the whole hit.
  battleCard.hitStartHp=target?.hp??0;
 }
 if(stage==='shard'||(stage==='impact'&&!battleCard.cue)){
  const current=after.units.find(u=>u.id===event.target);
  battleCard.cue=combatCue(event,battleCard.hitStartHp,current?.hp,target);
 }
 lastNotice=null;renderReport();
}
function openDraft(){
 const u=selected();if(!u||u.acted||u.team!=='ally')return;
 const targets=attackTargets(s,u,view.dest||u);if(view.attackError)view.target=null;else if(!targets.some(t=>t.id===view.target))view.target=targets[0]?.id||null;
 view.menu=true;view.invalid=false;view.action=null;refresh();
}
// Issue #81-J: map 01 teaches by one situational line in the idle dock, never a modal.
// It only appears in the first three turns and only names the next useful gesture.
function openingHint(){
 const allies=E.alive(s,'ally');
 if(!view.sortieAvailable&&!allies.some(u=>!u.acted))return nextAction();
 if(!allies.length&&s.map.expedition)return '城から出撃。'+s.map.hint;
 if(!allies.length)return '全員本城で待機中。城または「出撃可」をタップして部隊を選択。';
 if(s.map.id===0&&s.turn<=3){
  const ready=allies.filter(u=>!u.acted),specialist=u=>u.type==='shooter'||u.skill==='heal';
  if(ready.some(u=>!specialist(u)))return '部隊から敵へスライド → 予測を確認して「攻撃」。';
  if(ready.some(specialist))return '砲兵・魔術師は動かずに待機すると、P3で支援。';
 }
 return nextAction();
}
function supportControls(root,u){const targets=E.supportTargets(s,u);const p=document.createElement('p');p.className='hint';p.textContent=`P3の現時点候補：${targets.length?targets.map(t=>u.skill==='heal'?`${t.name}＋${E.healAmount(s,u,t)}`:t.name).join('、'):'なし'}。敵移動・被害後に再判定。${u.type==='shooter'?'射程内の敵1隊。距離3は威力1':u.skill==='support'?'指定→撃破可能→攻撃力順':'隣接味方1隊を2回復'}。対象なしは消費0。`;root.append(p);
 root.append(button(u.spend?'消費許可：ON':'消費許可：温存',()=>{if(locked)return;pendingUndo=null;u.spend=!u.spend;save();refresh();unitDetails(u);}));
 if(u.skill==='heal')return;
 const select=document.createElement('select');select.className='focus-select';select.setAttribute('aria-label','待機支援の優先対象');select.add(new Option('対象は自動選択',''));
 for(const a of E.alive(s,'enemy'))select.add(new Option(`${a.name}を優先（射程外なら自動）`,a.id));select.value=u.focus||'';select.onchange=()=>{if(locked)return;pendingUndo=null;u.focus=select.value||null;save();refresh();unitDetails(u);};root.append(select);
}
async function commit(action){
 if(locked||view.dragging||s.phase!==1||s.status!=='playing')return;const u=selected();if(!u||!['attack','wait'].includes(action))return;
 const eligibleUndo=action==='wait'&&!view.sortie&&E.dist(u,view.dest||u)>0;
 const undoCandidate=eligibleUndo?{state:structuredClone(s),id:u.id}:null;
 const resolved=structuredClone(s),frames=[],record=(state,actor,event)=>{if(event&&event.kind!=='settled')frames.push({state:structuredClone(state),event});};
 const r=view.sortie?E.deployAndAct(resolved,u.id,view.dest||u,action,view.target,record):E.act(resolved,u.id,view.dest||u,action,view.target,record);if(!r.ok){sound.play('cancel');lastNotice={title:'出撃不可',text:r.error};refresh();return;}
 pendingUndo=null;battleCard=null;lastNotice={title:`${u.name} · ${action==='attack'?'攻撃':'待機'}`,text:'移動を表示中',tail:'確定済み'};
 locked=true;resetSelection();refresh();sound.play('confirm');save(resolved);
 try{await playback.play(frames);}catch(error){console.error('Presentation skipped',error);}
 finally{s=resolved;playback.clear();locked=false;pendingUndo=undoCandidate;if(!battleCard){const moved=E.dist(u,resolved.units.find(a=>a.id===u.id))>0,command=resolved.units.find(a=>a.id===u.id)?.command;lastNotice={title:`${u.name} · ${moved?'移動待機':'待機'}`,text:command?`P3${command==='heal'?'隣接回復':'攻撃'}を準備 · P2反撃なし`:'通常待機 · P3なし',tail:''};}$('phaseFlash').classList.remove('visible');save();refresh();vp.focus({preventScroll:true});}
}
function undoMove(){
 if(locked||view.dragging||!pendingUndo||s.status!=='playing'||s.phase!==1)return;
 const {state,id}=pendingUndo;pendingUndo=null;s=state;resetSelection();battleCard=null;lastNotice=null;
 const u=s.units.find(a=>a.id===id);if(u)selectUnit(u);else refresh();
 sound.play('cancel');save();
}
$('moveUndo').onclick=undoMove;
function selectUnit(u,open=false){battleCard=null;lastNotice=null;view.sortie=false;view.sortieUnit=null;view.selected=u.id;view.dest={x:u.x,y:u.y};view.cursor={x:u.x,y:u.y};view.keyboard=false;view.action=null;view.target=null;view.menu=false;view.route=[];
 sound.play('select');view.attackError=null;if(open&&u.team==='ally'&&!u.acted)openDraft();else refresh();}
function mapPoint(clientX,clientY){const r=canvas.getBoundingClientRect(),point={x:clientX-r.left,y:clientY-r.top};return (polygonTheme(view.sampleTheme)?pickPolygon(canvas,point,view.tile,view.dragging?view.selected:null):null)||screenToCell(point,view.tile);}
function draftMove(u,p,anchor=null,paint=true){
 const draft=slideDraft(s,u,p,anchor?.dest||view.dest||u,{preserve:!!anchor,route:anchor?.route});view.invalid=!draft;if(!draft)return false;
 const changed=E.key(draft.dest)!==E.key(view.dest||u)||draft.target!==view.target;
 Object.assign(view,draft,{cursor:{...p},action:null});if(changed)sound.play(draft.target&&!draft.attackError?'target':'cursor');if(paint)placeOrders();return true;
}
function mapTap(clientX,clientY){
 if(locked||s.status!=='playing'||$('modal').open)return;
 const p=mapPoint(clientX,clientY);if(!E.terrain(s,p))return;if(s.map.camp&&E.dist(p,s.map.camp)===0&&(!E.at(s,p)||view.selected===E.at(s,p)?.id)){openDeployment();return;}view.cursor={...p};view.keyboard=false;vp.focus({preventScroll:true});
 const u=E.at(s,p),a=selected();
 if(a?.team==='ally'&&!a.acted&&(!u||u.team==='enemy'||u.id===a.id)){if(draftMove(a,p))openDraft();return;}
 if(u)selectUnit(u,true);else{resetSelection();refresh();}
}
function beginMapGesture(clientX,clientY){
 if(locked||s.status!=='playing'||$('modal').open)return {pan:true};
 const p=mapPoint(clientX,clientY),sortieOrigin=!!view.sortie&&!!s.map.camp&&E.dist(p,s.map.camp)===0,pressed=sortieOrigin?null:E.at(s,p);if(!sortieOrigin&&s.map.camp&&E.dist(p,s.map.camp)===0&&(!pressed||view.selected===pressed.id))return {pan:true,tap:openDeployment};
 const before=structuredClone(view);let u=selected();
 const ready=u?.team==='ally'&&!u.acted,same=ready&&pressed?.id===u.id;
 const destinationPress=!!(ready&&!sortieOrigin&&!pressed&&E.routeTo(s,u,p).length);
 // A previously chosen approach is reused only from the unit or the exact
 // endpoint. A random empty map cell must never inherit a distant attack route.
 const fromChosenEndpoint=before.route?.length>1&&before.dest&&E.key(p)===E.key(before.dest);
 let anchor=before.route?.length>1&&(same||fromChosenEndpoint)?{dest:before.dest,route:before.route}:null;
 const existingArrow=!!anchor;
 const unitOrigin=directMove&&pressed?.team==='ally'&&!pressed.acted;
 if(pressed?.team==='ally'&&!pressed.acted){u=pressed;if(!anchor)selectUnit(u);}
 else if(!ready||(!destinationPress&&pressed?.team!=='enemy'&&!sortieOrigin&&!anchor))return {pan:true,tap:()=>{if(ready)cancelDraft();else mapTap(clientX,clientY);}};
 if(destinationPress&&!anchor){draftMove(u,p);anchor={dest:{...view.dest},route:[...view.route]};}
 view.dragging=true;view.destinationPress=destinationPress;view.menu=false;view.moveArmed=false;refresh();vp.focus({preventScroll:true});
 let lastCell=null,lockAnchor=false,stayArmed=false,routeFrame=null,correctionPoint=null;
 const stopPaint=()=>{if(routeFrame!==null)cancelAnimationFrame(routeFrame);routeFrame=null;};
 const paintRoute=()=>{if(routeFrame===null)routeFrame=requestAnimationFrame(()=>{routeFrame=null;placeOrders();draw();});};
 const stayTimer=unitOrigin?setTimeout(()=>{
  if(!view.dragging||view.invalid||(lastCell&&lastCell!==E.key(u)))return;
  stayArmed=true;view.moveArmed=true;sound.play('lock');paintRoute();
 },200):null;
 const dropStay=()=>{clearTimeout(stayTimer);if(stayArmed){stayArmed=false;view.moveArmed=false;}};
 const hold=createHoldLock(200,()=>{
  if(!view.dragging||view.invalid||view.target||view.attackError||!view.dest||E.dist(u,view.dest)===0)return;
  if(!anchor){anchor={dest:{...view.dest},route:[...view.route]};lockAnchor=true;}
  view.moveArmed=true;sound.play('lock');paintRoute();
 });
 // A second deliberate stop can correct this gesture's provisional lock.
 // Merely crossing empty cells on the way to an enemy keeps the firing point.
 const correction=createHoldLock(200,cell=>{
  if(!view.dragging||!lockAnchor||existingArrow||!correctionPoint||cell!==E.key(view.cursor)||E.at(s,correctionPoint))return;
  if(!draftMove(u,correctionPoint,null,false)||view.attackError||E.dist(u,view.dest)===0)return;
  anchor={dest:{...view.dest},route:[...view.route]};view.menu=false;view.moveArmed=true;
  correction.reset();sound.play('lock');paintRoute();
 });
 const update=(x,y,release=false)=>{
  const point=mapPoint(x,y),cell=E.key(point),enemy=E.at(s,point)?.team==='enemy';
  hold.move(x,y);correction.move(x,y);
  if(!release&&cell===lastCell)return;lastCell=cell;
  if(enemy)correction.reset();
  if(cell!==E.key(u))dropStay();
  // Once locked, preserve the exact endpoint through intervening empty cells
  // on the way to a ranged target; release away from endpoint/enemy cancels.
  if(anchor&&!enemy){
   if(!hold.armed)hold.reset();
   if(!release&&lockAnchor&&!existingArrow&&cell!==E.key(anchor.dest)&&!E.at(s,point)&&E.dist(u,point)>0&&E.routeTo(s,u,point).length){
    correctionPoint={...point};correction.enter(cell,{x,y});
   }else correction.reset();
   // Leaving a target clears the intent. The drawn endpoint stays fixed.
   view.target=null;view.attackError=null;view.menu=false;view.invalid=false;
   view.cursor={...point};paintRoute();return;
  }
  // Preserve the last *explicitly visited* legal destination when crossing onto
  // an enemy; slideDraft without an anchor could silently pick a new approach.
  if(enemy&&!anchor){
   const dest=view.dest||u,route=E.routeTo(s,u,dest);
   if(route.length)anchor={dest:{x:dest.x,y:dest.y},route:[...route]};
  }
  const legal=draftMove(u,point,enemy?anchor:null,false);
  // Keep the static command dock hidden throughout the gesture; the live HP
  // and counter preview is already shown by placeOrders().
  view.menu=false;
  if(!release){
   if(!enemy&&legal&&!view.attackError&&E.dist(u,view.dest)>0&&!anchor)hold.enter(cell,{x,y});
   else if(!hold.armed)hold.reset();
  }
  paintRoute();
 };
 const restore=()=>{stopPaint();correction.reset();hold.reset();dropStay();for(const k of Object.keys(view))if(!(k in before))delete view[k];Object.assign(view,before);refresh();};
 const end=(x,y)=>{
  stopPaint();correction.reset();
  const point=mapPoint(x,y),enemy=E.at(s,point)?.team==='enemy';
  // Classify release while the lock is still armed; no command can fire on cancel.
  const quick=hold.armed,stay=stayArmed;clearTimeout(stayTimer);update(x,y,true);stopPaint();
  view.dragging=false;view.destinationPress=false;view.moveArmed=false;hold.reset();
  // Release chooses the target only. Read the forecast, then Attack commits exactly once.
  if(enemy&&view.target&&!view.invalid&&!view.attackError){openDraft();return;}
  if(unitOrigin&&!view.invalid&&!view.attackError&&!view.target){
   if(stay&&E.dist(view.dest,u)===0){commit('wait');return;}
   if(!enemy&&E.dist(view.dest,u)>0&&E.key(view.dest)===E.key(point)){commit('wait');return;}
  }
  if(quick&&!view.invalid&&!view.attackError&&!view.sortie){
   if(!enemy&&!view.target&&E.key(view.dest)===E.key(point)&&E.dist(u,view.dest)>0){commit('wait');return;}
   sound.play('cancel');restore();return;
  }
  if(view.invalid||(destinationPress&&!existingArrow&&!view.target&&!view.attackError)){sound.play('cancel');restore();return;}
  // A clean drag starting at the castle confirms move+wait directly.
  // Enemy release opens a forecast above, including a legal sortie attack.
  if(sortieOrigin&&view.sortie&&!view.target&&!view.attackError&&E.dist(view.dest,u)>0){
   if(E.key(point)!==E.key(view.dest)){restore();return;}
   commit('wait');return;
  }
  openDraft();
 };
 const tap=(x,y)=>{
  stopPaint();correction.reset();hold.reset();const stay=stayArmed;clearTimeout(stayTimer);
  // Trial A: a still 0.2s hold on the unit is an explicit wait in place.
  if(unitOrigin&&stay&&!view.invalid){view.dragging=false;view.moveArmed=false;view.dest={x:u.x,y:u.y};view.target=null;commit('wait');return;}
  if(same){view.dragging=false;cancelDraft();return;}
  // Tapping an enemy is a deliberate *preview*, not a release-confirmed
  // attack. Keep the old "no reachable approach" explanation on taps.
  if(E.at(s,mapPoint(x,y))?.team==='enemy'){
   restore();mapTap(x,y);return;
  }
  if(destinationPress){
   view.dragging=false;view.destinationPress=false;
   if(existingArrow){update(x,y,true);openDraft();return;}
   if(attackTargets(s,u,p).length){sound.play('cancel');restore();return;}
   draftMove(u,p);commit('wait');return;
  }
  end(x,y);
 };
 return {move:update,end,tap,cancel:restore};
}
bindMapInput(vp,mapTap,beginMapGesture);
$('toolsToggle').onclick=()=>{const open=$('mapToolChoices').hidden;$('mapToolChoices').hidden=!open;$('toolsToggle').setAttribute('aria-expanded',String(open));};
$('soundBtn').onclick=()=>{sound.toggle();refresh();};
$('dangerBtn').onclick=()=>{view.danger=!view.danger;refresh();};
function setZoom(z){const p=center();zoom=Math.max(0,Math.min(2,z));fit();draw();recenter(p);}
$('zoomIn').onclick=()=>setZoom(zoom+1);$('zoomOut').onclick=()=>setZoom(zoom-1);
function home(){const friends=E.alive(s,'ally'),a=selected()?.team==='ally'?selected():friends.find(u=>!u.acted)||friends[0],p=a||s.map.camp;if(p){recenter({x:p.x+.5,y:p.y+.5});drawMini();}}
$('homeBtn').onclick=home;$('forecast').onclick=jumpToWarning;let miniFrame=null;vp.addEventListener('scroll',()=>{if(miniFrame===null)miniFrame=requestAnimationFrame(()=>{miniFrame=null;draw();placeOrders();updateWarningJump();});},{passive:true});
$('forecast').onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();jumpToWarning();}};
function nextUnit(){const u=nextReady(s,view.selected);if(!u)return;selectUnit(u,true);recenter({x:u.x+.5,y:u.y+.5});draw();vp.focus({preventScroll:true});}
$('nextUnit').onclick=nextUnit;
// Keyboard navigation is explicit camera navigation, like the minimap or roster.
vp.addEventListener('keydown',ev=>{
 if(locked||view.dragging||s.status!=='playing'||$('modal').open||ev.altKey||ev.ctrlKey||ev.metaKey||(ev.repeat&&!ev.key.startsWith('Arrow')))return;
 const k=ev.key.toLowerCase(),u=selected();
 if(k==='n'){ev.preventDefault();nextUnit();return;}
 if(k==='escape'){ev.preventDefault();if(view.menu){cancelDraft();}else if(u&&view.dest&&E.dist(u,view.dest)){cancelDraft();}else{resetSelection();refresh();}return;}
 if(['a','w'].includes(k)&&u?.team==='ally'&&!u.acted){ev.preventDefault();openDraft();commit(k==='a'?'attack':'wait');return;}
 const delta={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
 if(delta){ev.preventDefault();view.keyboard=true;const origin=view.cursor||view.dest||E.alive(s,'ally')[0]||s.map.camp,p={x:Math.max(0,Math.min(s.map.w-1,origin.x+delta[0])),y:Math.max(0,Math.min(s.map.h-1,origin.y+delta[1]))};view.cursor=p;
  if(u?.team==='ally'&&!u.acted){draftMove(u,p);view.menu=false;}refresh();recenter({x:p.x+.5,y:p.y+.5});draw();return;
 }
 if(k==='enter'||k===' '){ev.preventDefault();if(u&&view.menu){const attack=$('attackOrder');(attack&&!attack.disabled?attack:$('waitOrder'))?.focus();return;}
  const p=view.cursor||view.dest||E.alive(s,'ally')[0]||s.map.camp;if(!p)return;const target=E.at(s,p);
  if(u?.team==='ally'&&!u.acted&&(!target||target.id===u.id)){openDraft();}
  else{const r=canvas.getBoundingClientRect();mapTap(r.left+(p.x+.5)*view.tile,r.top+(p.y+.5)*view.tile);}
 }
});
$('minimap').onclick=ev=>{const r=ev.target.getBoundingClientRect();recenter({x:(ev.clientX-r.left)/r.width*s.map.w,y:(ev.clientY-r.top)/r.height*s.map.h});};
$('objective').onclick=()=>locked||view.dragging?undefined:s.map.expedition?briefExpedition(s.map):modal(`<h2>${s.map.title}</h2><p>${s.map.briefing}</p><p>勝利：味方が北城へ移動して制圧。${s.map.base?'敗北：敵が本陣に侵入。':''}</p><p>${campaign?'連戦':'単体マップ'} / ${s.settings.mode==='classic'?'クラシック':'カジュアル'}。砲撃・増援の確報は戦場の上端とマップ上に表示します。</p>`);
// Issue #96: the confirmation counts board units only (reserves are not "unacted"), says
// exactly which specialists will prepare P3, and offers a way back to the next unit.
function askEnd(){if(locked||s.status!=='playing'||view.dragging)return;const unacted=E.alive(s,'ally').filter(a=>!a.acted);
 if(!unacted.length){runTurn();return;}
 const arming=unacted.filter(a=>E.waitCommand(a,a)&&a.spend),idle=unacted.filter(a=>!E.canNormalAttack(a)&&!arming.includes(a));
 const p3=arming.length?`P3準備：${arming.map(a=>escapeHTML(a.name)).join('、')}。`:'';
 const none=idle.length?`P3なし（弾薬0・温存）：${idle.map(a=>escapeHTML(a.name)).join('、')}。`:'';
 const sortie=E.canDeploy(s)?`<p class="hint">出撃はあと${E.deploymentLimit(s)-s.deployedThisTurn}隊できます（出さなくても進めます）。</p>`:'';
 modal(`<h2>敵フェーズへ進みますか？</h2><p>盤上の未行動 ${unacted.length}部隊は、その場で待機します。${p3}${none}</p>${sortie}<p>Ⅱ 敵行動 → Ⅲ 待機支援 → Ⅳ 戦場イベント。</p><div id="endConfirm"></div>`);
 $('endConfirm').append(button('敵フェーズへ進む',()=>{close();runTurn();},'primary wide'),button('未行動の部隊へ戻る',()=>{close();nextUnit();},'subtle wide'));
}
$('endTurn').onclick=askEnd;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function runTurn(){if(locked||s.phase!==1||s.status!=='playing')return;
 pendingUndo=null;const recovery=structuredClone(s);battleCard=null;lastNotice={title:`T${s.turn} · 敵軍行動`,text:'一隊ずつ戦闘を表示します',tail:''};locked=true;resetSelection();
 try{
  if(!E.prepareEnemy(s))return;refresh();
  for(const [phase,fn,label]of [[2,E.enemyPhase,'敵軍行動'],[3,E.supportPhase,'待機支援'],[4,E.eventPhase,'戦場更新']]){
   if(s.status!=='playing')break;s.phase=phase;$('phaseFlash').textContent=label;$('phaseFlash').classList.add('visible');refresh();
   const frames=[],resolved=structuredClone(s);
   fn(resolved,(state,actor,event)=>{if(event&&event.kind!=='settled')frames.push({state:structuredClone(state),event});});
   if(frames.length){if(!fast)sound.play('phase',phase);await pause(fast?0:reduced()?60:140);}
   await playback.play(frames);s=resolved;playback.clear();draw();$('phaseFlash').classList.remove('visible');
  }
  const kills=s.metrics.deaths.filter(d=>d.turn===recovery.turn&&s.units.find(u=>u.id===d.id)?.team==='enemy').length,losses=s.metrics.deaths.filter(d=>d.turn===recovery.turn&&s.units.find(u=>u.id===d.id)?.team==='ally').length;
  E.nextTurn(s);view.sortieAvailable=E.canDeploy(s);
  if(!fast&&s.status==='playing')sound.play('phase',1);
  lastNotice={title:`T${recovery.turn}の結果`,text:'戦場の更新が完了しました',tail:`敵撃破 ${kills} · 味方離脱 ${losses} ／ ${nextAction()}`};save();
 }catch(error){console.error('Turn failed',error);s=recovery;modal('<h2>進行を中断しました</h2><p>問題が起きたため、敵フェーズ開始前の状態に戻しました。記録を確認してから再試行してください。</p>');}
 finally{playback.clear();locked=false;$('phaseFlash').classList.remove('visible');$('phaseFlash').textContent='';refresh();}
}
function requestStart(id,chain=false){
 const previous=activeSlot===null?{state:s,campaign}:loadSlot(null);
 const old=previous?.state;
 if(!old||(old.metrics.commands===0&&old.turn===1&&old.status==='playing'&&!(previous.campaign&&old.map.id>0))){start(id,chain);return;}
 if(activeSlot!==null){
  modal(`<h2>本編・単体の記録を置き換えますか？</h2><p>${old.map.title}（T${old.turn}）の記録を消して開始します。遠征は残ります。</p><div id="newBattleConfirm"></div>`);
  $('newBattleConfirm').append(button('新しく開始',()=>start(id,chain),'danger wide'),button('記録に戻る',()=>resumeSlot(null),'wide'));return;
 }
 modal('<h2>新しい戦闘を開始しますか？</h2><p>現在の戦闘と連戦の進行は、新しい戦闘に置き換わります。</p><div id="newBattleConfirm"></div>');$('newBattleConfirm').append(button('新しい戦闘を開始',()=>start(id,chain),'primary wide'));
}
// Issue #43: the campaign's war record, finished chapters plus the one just won.
function warRecord(){
 const list=s.status==='victory'?appendChapter(s.chronicle,s):s.chronicle||[];
 const rows=chronicleLines(list).map(r=>`<li><strong>${escapeHTML(r.title)}</strong><br>${escapeHTML(r.summary)}<br><small>${escapeHTML(r.memory)}</small></li>`).join('');
 modal(`<h2>戦果記録</h2>${rows?`<ol class="war-record">${rows}</ol>`:'<p>まだ記録はありません。</p>'}<p class="war-record-note">勝ち方の記録です。結末や難易度は変わりません。</p>`);
}
function enterBattle(fresh){
 pendingUndo=null;battleCard=null;lastNotice=null;
 resetSelection();view.cursor=null;zoom=0;close();
 if(fresh)save();
 refresh();home();
}
function start(id,chain=false,lost=[],specialties={},chronicle=[]){
 s=decoratePreview(E.createGame(id,settings,lost,{specialties,chronicle}));
 campaign=chain;switchSlot(s.map.expedition?id:null);enterBattle(true);
}
function confirmRestart(id){modal('<h2>再試行</h2><p>このマップ開始時の部隊構成に戻ります。現在の戦闘記録は消えます。</p><div id="restartConfirm"></div>');const startLost=campaign?s.lost.filter(id=>!s.metrics.deaths.some(d=>d.id===id)):[];$('restartConfirm').append(button('再試行する',()=>{settings={...s.settings};start(id,campaign,startLost,s.specialties,s.chronicle||[]);},'danger wide'));}
function selectSortie(u,centerOnCastle=true){
 const virtual=E.sortieUnit(s,u.id);
 if(!virtual||!E.canDeploy(s))return;
 // Returning reserves carry acted=true; the committed sortie resets it too.
 virtual.acted=false;
 close();resetSelection();battleCard=null;lastNotice=null;
 Object.assign(view,{selected:u.id,sortie:true,sortieUnit:virtual,dest:{...s.map.camp},cursor:{...s.map.camp},route:[],keyboard:false,menu:false});
 sound.play('select');refresh();if(centerOnCastle)recenter({x:s.map.camp.x+.5,y:s.map.camp.y+.5});draw();vp.focus({preventScroll:true});
}
let directSortie=true,releaseReserveInput=null;
// Issue #96 trial A: a unit slide released on a legal empty tile moves and waits at once
// (like a castle sortie); a 0.2s still hold on the unit waits in place. Opt-in for comparison.
let directMove=false;try{directMove=localStorage.getItem('field-command-direct-move')==='true';}catch{}
try{directSortie=localStorage.getItem('field-command-direct-sortie')!=='false';}catch{}
function beginReserveGesture(id){
 if(locked||!E.canDeploy(s))return null;
 const u=E.reserves(s).find(u=>u.id===id);if(!u)return null;
 const before=structuredClone(view),card=battleCard,notice=lastNotice;
 selectSortie(u,false);
 const r=canvas.getBoundingClientRect(),p=s.map.camp;
 const interaction=beginMapGesture(r.left+(p.x+.5)*view.tile,r.top+(p.y+.5)*view.tile);
 const cancel=()=>{interaction.cancel?.();Object.assign(view,before);battleCard=card;lastNotice=notice;refresh();};
 return {move:interaction.move,cancel,end:(x,y)=>{
  interaction.move?.(x,y);const point=mapPoint(x,y),target=E.at(s,point);
  if(view.invalid||view.attackError||!view.dest||E.dist(view.dest,s.map.camp)===0||
    (E.key(point)!==E.key(view.dest)&&target?.id!==view.target)){cancel();return;}
  interaction.end(x,y);
 }};
}
function openDeployment(){
 if(locked||s.status!=='playing'||s.phase!==1)return;
 resetSelection();refresh();
 releaseReserveInput?.();releaseReserveInput=null;
 const r=E.reserves(s),allowed=E.canDeploy(s);
 const field=E.alive(s,'ally').length;
 const slots=Math.max(0,E.deploymentLimit(s)-s.deployedThisTurn);
 const instruction=directSortie?'部隊を戦場へスライド、またはタップして城から移動。':'部隊を選び、本城から出撃先へスライド。';
 modal(`<h2>本城から出撃</h2><div class="sortie-quota"><b>今ターン 残り${slots}隊</b><span>戦場 ${field}/${RULES.maxDeployed}隊</span><span>予備 ${r.length}隊</span></div><p>${allowed?instruction:''}初ターン2隊、以後1隊。命令確定で枠を消費。</p><div id="deploymentList"></div>`);
 const root=$('deploymentList');
 if(directSortie&&allowed)releaseReserveInput=bindReserveInput(root,vp,beginReserveGesture);
 if(!r.length){root.textContent='予備部隊はいません。';return;}
 if(!allowed){root.textContent='出撃上限、または本城周辺の空きがありません。';return;}
 for(const u of r){
  const row=button('',()=>selectSortie(u),'wide sortie-choice');
  if(directSortie){row.dataset.reserveId=u.id;row.classList.add('direct-sortie');}
  const name=document.createElement('strong'),role=document.createElement('span'),stats=document.createElement('span');
  name.textContent=u.name;role.textContent=u.label;
  stats.className='sortie-stats';stats.textContent=`HP${u.hp}${u.maxCharges?' · 弾薬'+u.charges:''}`;
  row.append(unitPortrait(u,view.sampleTheme),name,role,stats);root.append(row);
 }
}
function promotionMenu(){
 if(!campaign||s.status!=='victory'||s.map.id<1)return;
 modal('<h2>昇格技能の選択</h2><p>次章から全員の基本性能が上級職に上昇します。生存ネームドだけが固有技能を選択できます。一般兵にも共通性能はあります。</p><div id="promotionList"></div>');
 const root=$('promotionList');
 for(const u of s.units.filter(u=>u.team==='ally'&&u.named&&u.alive)){
  const section=document.createElement('div');section.className='map-card';
  const label=document.createElement('strong');label.textContent=u.name+'：'+(PROMOTIONS[s.specialties[u.id]]?.label||'未選択');section.append(label);
  const row=document.createElement('div');row.className='action-row';
  for(const [id,skill] of Object.entries(PROMOTIONS))row.append(button(skill.label,()=>{
   if(E.assignPromotion(s,u.id,id)){save();promotionMenu();}
  },'subtle'));
  section.append(row);root.append(section);
 }
}
function addTrialControls(root,compare=false){
 const section=document.createElement('section');section.className='trial-controls';
 if(compare){
  const label=document.createElement('p');label.className='hint';label.textContent='同じ戦況・同じ位置で画風だけを切り替えます。';section.append(label);
  const row=document.createElement('div');row.className='trial-grid';row.id='styleChoices';
  for(const [id,label] of Object.entries(STYLES)){
   const b=button(label,()=>{if(locked||view.dragging)return;previewStyle=id;view.sampleTheme=id;view.polygonError=null;canvas.setAttribute('aria-label',id==='original'?'2Dの戦場':'固定カメラの3D戦場');applyThemeMusic();const url=new URL(location.href);url.searchParams.set('style',id);history.replaceState(null,'',url);document.title=`${sampleScene.title} — ${label}試遊`;close();draw();},'subtle');
   b.dataset.style=id;b.setAttribute('aria-pressed',String(previewStyle===id));row.append(b);
  }
  section.append(row);
  if(view.polygonError){const status=document.createElement('p');status.className='hint';status.setAttribute('role','status');status.textContent='3Dを利用できないため2D表示中です。戦況は維持しています。3Dの再選択で再試行できます。';section.append(status);}
 }
 function updateDirectMove(){moveMode.textContent=directMove?'移動操作：離すと移動・長押しで待機（試作A）':'移動操作：従来（0.2秒保持で移動）';moveMode.setAttribute('aria-pressed',String(directMove));}
 const moveMode=button('',()=>{
  directMove=!directMove;try{localStorage.setItem('field-command-direct-move',String(directMove));}catch{}
  updateDirectMove();
 },'wide subtle');moveMode.id='directMoveToggle';updateDirectMove();section.append(moveMode);
 function updateDirectSortie(){mode.textContent=directSortie?'出撃操作：アイコンから直接スライド':'出撃操作：従来のタップ→城からスライド';mode.setAttribute('aria-pressed',String(directSortie));}
 const mode=button('',()=>{
  directSortie=!directSortie;try{localStorage.setItem('field-command-direct-sortie',String(directSortie));}catch{}
  updateDirectSortie();
 },'wide subtle');mode.id='directSortieToggle';updateDirectSortie();section.append(mode);
 const lab=button('戦術実験室：攻撃・重装・P3を比べる',()=>openTacticalLab({modal,button,sound,isFast:()=>fast,isReduced:reduced,theme:view.sampleTheme,hitProfile:()=>trialHit}),'wide');lab.id='openTacticalLab';section.append(lab);
 root.append(section);
}
function setTrialParam(key,value){const url=new URL(location.href);if(value===(key==='hit'?DEFAULT_HIT:'current'))url.searchParams.delete(key);else url.searchParams.set(key,value);history.replaceState(null,'',url);}
// AI changes always restart from the checkpoint; hit feel only changes presentation.
function restartFromCheckpoint(ai=trialAI){
 if(!turnCheckpoint)return;trialAI=ai;setTrialParam('ai',ai);
 s=structuredClone(turnCheckpoint);
 if(s.trial?.ai!==ai)for(const e of s.units)delete e.trialAwake;
 s.trial={ai};turnCheckpoint=structuredClone(s);
 pendingUndo=null;battleCard=null;lastNotice={title:`敵AI：${AI_PROFILES[ai].label}`,text:`T${s.turn}の開始時から再開しました`,tail:AI_PROFILES[ai].note};
 resetSelection();close();refresh();
}
function addComparisonControls(root){
 const section=document.createElement('section');section.className='trial-controls';section.id='comparisonControls';
 const head=document.createElement('p');head.className='hint';head.textContent=`敵AIを変えると、T${turnCheckpoint?.turn??s.turn}の開始時から同じ盤面でやり直します。打撃感は戦況を変えずにすぐ切り替わります。`;section.append(head);
 const ai=document.createElement('div');ai.className='trial-grid';ai.id='aiChoices';
 for(const [id,p] of Object.entries(AI_PROFILES)){const b=button('敵AI：'+p.label,()=>restartFromCheckpoint(id),'subtle');b.dataset.ai=id;b.setAttribute('aria-pressed',String(trialAI===id));b.title=p.note;ai.append(b);}
 const hit=document.createElement('div');hit.className='trial-grid';hit.id='hitChoices';
 for(const [id,p] of Object.entries(HIT_PROFILES)){const b=button('打撃感：'+p.label,()=>{trialHit=id;setTrialParam('hit',id);showMenu();},'subtle');b.dataset.hit=id;b.setAttribute('aria-pressed',String(trialHit===id));hit.append(b);}
 const note=document.createElement('p');note.className='hint';note.textContent=AI_PROFILES[trialAI].note;
 const theme=button(themeMusic?'テーマ曲：画風に連動（工業幻想・古典ファンタジー）':'テーマ曲：固定（マップの曲）',()=>{
  themeMusic=!themeMusic;const url=new URL(location.href);if(themeMusic)url.searchParams.delete('music');else url.searchParams.set('music','fixed');history.replaceState(null,'',url);applyThemeMusic();showMenu();
 },'wide subtle');theme.id='themeMusicToggle';theme.setAttribute('aria-pressed',String(themeMusic));
 section.append(ai,note,hit,theme,button(`同じ状態からやり直す（T${turnCheckpoint?.turn??s.turn}開始時）`,()=>restartFromCheckpoint(trialAI),'wide subtle'));
 if(trialAI==='mixed'){
  const roles=document.createElement('details');roles.id='enemyRoles';
  const summary=document.createElement('summary');summary.textContent='敵の役割・持ち場・発動条件（混成 v1）';roles.append(summary);
  const hint=document.createElement('p');hint.className='hint';hint.textContent='座標は左上から数えます。縄張り迎撃の敵を選ぶと感知境界を点線表示。赤い危険域は役割によらない最大移動・射程の目安です。';roles.append(hint);
  for(const e of E.alive(s,'enemy')){
   const role=mixedRole(s,e),home=s.map.enemies.find(a=>a.id===e.id)||e;
   const p=document.createElement('p');p.dataset.enemyId=e.id;
   p.textContent=`${e.name}（${e.id}）｜${role?.label??'現行'}｜持ち場 ${home.x+1},${home.y+1}｜${roleNote(role)}`;roles.append(p);
  }
  section.append(roles);
 }
 root.append(section);
}
function resumeSlot(slot){
 if(slot===activeSlot){close();return;}
 const saved=loadSlot(slot);
 if(!saved){showMenu();return;}
 switchSlot(slot);stored=saved;
 s=saved.state;campaign=saved.campaign;settings=s.settings;
 enterBattle(false);
}
function expeditionStatus(state){
 if(!state)return '作戦を見る';
 if(state.status==='victory')return (distinction(state)?'★ 功績達成':'制圧済み')+' · T'+state.turn;
 return (state.status==='defeat'?'敗北':'中断中')+' · T'+state.turn;
}
function expeditionCards(getSettings){
 const grid=$('expeditionGrid');
 for(const m of expeditions){
  const current=activeSlot===m.id;
  const state=current?s:loadSlot(m.id)?.state;
  const card=button('',()=>{getSettings();briefExpedition(m);},'expedition-card');
  card.dataset.battle=m.id+1;
  card.innerHTML=`<strong>${m.title}</strong><span>${m.kind} · ${m.level}</span><small>${current?'現在地 · T'+s.turn:expeditionStatus(state)}</small>`;
  card.prepend(landscape(m.theme));grid.append(card);
 }
 if(temporarySaves.size){
  const note=document.createElement('p');note.className='save-alert';note.textContent='端末に保存できません。このページを閉じると進行が消えます。';
  $('campaignStart').prepend(note);
 }
}
function briefExpedition(m){
 const current=activeSlot===m.id;
 const checkpoint=current?s:loadSlot(m.id)?.state;
 const side=checkpoint?.settings.enemyAttack??settings.enemyAttack;
 const success=checkpoint&&distinction(checkpoint);
 const number=assignedTrackNumber(m.id,1);
 modal(`<section class="scouting">
  <h2>${m.title}</h2>
  <div class="scouting-body">
   <div id="fieldChart"></div>
   <div><strong>${m.kind} · ${m.level}</strong>
    <p>${m.hint}</p>
    <div class="chart-key"><i style="background:#99edff"></i>出撃城<br><i style="background:#ff8169"></i>北城を制圧${m.south?'<br><i style="background:#ffde84"></i>南城で増援停止':''}<br><i style="background:#ff7464;border-radius:50%"></i>敵部隊</div>
   </div>
  </div>
  <p class="distinction">${success?'★ 達成':'☆ 任意'}　${m.challenge}</p>
  <div id="expeditionAction"></div>
  <p class="hint">遠征ごとに自動保存。本編や他の遠征の進行は残ります。</p>
  <p>${m.briefing}</p>
  <p class="hint">${m.subtitle}<br>♪ ${trackByNumber(number).title} ／ ${trackByNumber(assignedTrackNumber(m.id,2)).title}</p>
  <div id="chartBack"></div></section>`);
 $('fieldChart').append(reconnaissance(m,checkpoint));
 const actions=$('expeditionAction');
 if(checkpoint){
  const resume=button(current?'戦場に戻る':(checkpoint.status==='playing'?'続きから':'戦果を見る')+' · T'+checkpoint.turn,()=>resumeSlot(m.id),'primary wide');
  resume.id='resumeExpedition';actions.append(resume);
 }
 const fresh=button(checkpoint?'最初から再挑戦':'この戦場に出撃',()=>{
  const enemyAttack=Number(level.value);
  const launch=()=>{settings={...settings,enemyAttack};start(m.id);};
  if(!checkpoint){launch();return;}
  modal(`<h2>${m.title}を再挑戦</h2><p>この遠征の記録（${expeditionStatus(checkpoint)}）だけを置き換えます。本編の記録は残ります。</p><div id="expeditionReset"></div>`);
  $('expeditionReset').append(button('記録を置き換えて出撃',launch,'danger wide'),button('戻る',()=>briefExpedition(m),'wide'));
 },checkpoint?'subtle':'primary');
 fresh.id='startExpedition';
 const row=document.createElement('div');row.className='expedition-level';
 row.innerHTML='<label>敵の攻撃<select id="expeditionLevel"><option value="-1">練習 −1</option><option value="0">標準 ±0</option><option value="1">挑戦 ＋1</option></select></label>';
 const level=row.querySelector('select');level.value=String(side);
 row.append(fresh);actions.append(row);
 $('chartBack').append(button('遠征一覧へ',showExpeditions,'wide'));
}
function showExpeditions(){
 showMenu();$('expeditionHeading').scrollIntoView({block:'start'});
}
function showMenu(){if(locked)return;
 if(sampleMode){
  modal('<h2>世界観の見た目試遊</h2><p>既存の戦闘システム・地形・配置を使った独立サンプルです。試遊中の戦果・離脱・操作は本編セーブに一切保存されません。ページを更新するとサンプルは最初からになります。</p><div id="previewChoices" class="sample-options"></div>');
  const controls=$('previewChoices');
  addTrialControls(controls,true);
  addComparisonControls(controls);
  controls.append(button('↻ このサンプルを再試行',()=>start(sampleScene.id),'wide'));
  controls.append(button('01 外縁工業地帯',()=>{location.assign('./?sample=01&style='+previewStyle);},'wide'));
  controls.append(button('04 三橋水路戦',()=>{location.assign('./?sample=04&style='+previewStyle);},'wide'));
  controls.append(button('本編へ戻る（保存済みの続き）',()=>{location.assign('./');},'primary wide'));
  return;
 }
 modal(`<div class="frontier">${frontier}<h2>${escapeHTML(DISPLAY_NAME.shortName)}<small>${escapeHTML(DISPLAY_NAME.title.split(' — ')[1]||'')}</small></h2></div><section aria-labelledby="campaignHeading"><h3 id="campaignHeading">本編：3章の連戦</h3><div id="campaignStart"></div><p class="hint">部隊と戦果を次章へ引き継ぎます。進行はこの端末に自動保存されます。</p></section><nav id="menuLinks" aria-label="設定と遊び方"></nav><section aria-labelledby="expeditionHeading"><h3 id="expeditionHeading">遠征　<span>戦場ごとに続きから</span></h3><div id="expeditionGrid"></div></section><h3>単体の戦場を試す</h3><div id="maps"></div><details id="soundRoomDetails"><summary>♪ サウンドルーム（全${MUSIC_LIBRARY.length*2}曲）</summary><p class="hint">BGMがOFFでも試聴できます。曲を切り替えると短く音が切れ、選んだ曲が頭から流れます。戦場へ戻ると試聴を終了し、元のBGM設定へ戻ります。</p><p class="hint">曲ごとの固定番号です。例：『マップ03・味方 No.37／敵 No.42』と指定できます。番号は今後追加しても変更しません。</p><div id="soundRoomMapAssignments" class="sound-room-map-assignments"></div><div id="soundRoomList"></div><p id="soundRoomNow" role="status" aria-live="polite">曲を選んでください。</p><div class="action-row"><button id="soundRoomStop">試聴を停止</button></div></details><details id="settingsDetails"><summary>難易度・補給の設定</summary><div class="settings"><label>離脱の扱い<select id="mode"><option value="classic">クラシック（永久離脱）</option><option value="casual">カジュアル（次章復帰）</option></select></label><label>敵の攻撃<select id="difficulty"><option value="-1">練習 −1</option><option value="0">標準 ±0</option><option value="1">挑戦 ＋1</option></select></label></div><p class="hint">次に開始する戦闘へ適用。現在の戦闘には影響しません。</p></details><details id="helpDetails"><summary>遊び方・勝敗と4フェーズ</summary><p>部隊を選んで、攻撃できない空きマスをタップすると移動して待機します。攻撃できる移動先は押したまま敵へスライドして対象を選びます。敵を選ばず離すと元に戻り、部隊自身や移動できないマスのタップでも選択を取り消せます。青い部隊を押したままスライドすると、指に合わせて経路の矢印が伸びます。離すと「攻撃・待機・戻る」。そのまま敵マスまで滑らせれば移動先を保って対象選択。攻撃／待機を一度押すと実行し、戻るは消費せず取消。射程内に複数の敵がいる場合は↻で切替。その場なら部隊をタップするだけ。何もない場所や青範囲外からのドラッグは地図移動、指を地図端へ寄せると追ってスクロールします。地図内の長押しではブラウザのメニューを開きません。</p><p>Ⅰ 味方行動 → Ⅱ 敵軍 → Ⅲ 味方の待機支援 → Ⅳ 予告イベント。通常兵種は射程が合えば反撃できます。砲兵・魔術師系はP1攻撃とP2反撃はできず、動かず待機した時だけⅢで砲撃・治療します。</p><p>HPは全員6。下級職は基本威力2、上級近接職は3、上級重装の軽減2（最低ダメージ1）。通常兵種の待機はP3効果なし。砲兵は静止待機でP3に敵1隊を砲撃、魔術師系は隣接味方1隊を2回復。P3専門兵の弾薬は最大2、効果があったときだけ1消費。本城から1マス以内でターンごとに1補給。弾薬0では通常待機。弓は射程2、シューターは射程3で威力1。</p><p>北城に入れば勝利。本陣があるマップは敵に入られると敗北。砲撃は予告の赤枠に固定${RULES.barrageDamage}、次のⅠで退避できます。増援は到着した次ターンから行動。出現地点の占有で到着を止められます。</p><p>森は移動コスト2。地形によるダメージ軽減はなし。重装兵の固有軽減のみ適用（最低1）。</p></details><details><summary>このゲーム・検証記録</summary><p>${escapeHTML(DISPLAY_NAME.about)} v${RELEASE}。オリジナルの戦術試作。命中100%、必殺なし。データは data.js、数値は config.js、戦闘は engine.js。戦闘記録から検証JSONを持ち出せます。</p><p>保存はこの端末内のみ。v0.8のHP6化はルール変更のため、旧戦闘データからの自動復元をしません。新規開始が必要です。</p><p><a href="https://github.com/hane-san/SRPG-01-FEstyle" target="_blank" rel="noopener">GitHubでソースを開く</a> · <a href="docs/balance.md" target="_blank">仕様とバランス検討</a></p></details><details id="inputDetails"><summary>操作と表示速度</summary><p>戦場をクリックしてキー操作：矢印でカーソル・移動先、Enterでメニュー、Aで攻撃を実行、Wで待機を実行、Escで取消、Nで次の未行動部隊。Tabでボタンを選んでEnterでも操作できます。効果音は上の「SE」で切替。最初のタップ後に鳴り、設定はこの端末に保存します。</p><div id="speedControl"></div><div id="thumbControl" class="thumb-control"></div><p class="hint">親指配置は「表示」ボタン群と移動の取り消しを左右入れ替えます。マップや命令欄は動かしません。</p></details><details id="audioDetails"><summary>音楽・効果音</summary><p>味方と敵のフェーズで曲が変わります。BGMと効果音は個別に切り替えられます。</p><div id="musicControl"></div><label>BGM音量<input id="musicVolume" aria-label="BGM音量" type="range" min="0" max="100" step="1"></label><p id="musicTrack"></p></details><div id="utility" class="action-row"></div>`);
 addMenuLinks($('menuLinks'),button);
 const preview=document.createElement('section');
 preview.className='map-card sample-preview';
 preview.innerHTML='<strong>🛠 世界観の見た目試遊（本編に未反映）</strong><p>既存の戦術のまま01・04を工業幻想の画風で遊べます。別ページで起動し、本編セーブには触れません。</p>';
 preview.append(button('01 外縁工業地帯を試す',()=>{location.assign('./?sample=01');},'wide'),
  button('04 三橋水路戦を試す',()=>{location.assign('./?sample=04&style='+previewStyle);},'wide'));
 const styles=document.createElement('p');styles.className='hint';styles.textContent='試遊中のメニューで、現行／工業幻想／古典ファンタジーを即時比較できます。';preview.append(styles);
 $('maps').after(preview);
 addTrialControls(preview);
 const speedButton=button('',()=>{fast=!fast;try{localStorage.setItem('field-command-fast',String(fast));}catch{}updateSpeed();});function updateSpeed(){document.documentElement.dataset.fast=String(fast);speedButton.textContent=fast?'進行速度：高速':'進行速度：通常（行動をゆっくり表示）';speedButton.setAttribute('aria-pressed',String(fast));}updateSpeed();$('speedControl').append(speedButton);
 const thumbButton=button('',()=>{thumb=thumb==='right'?'left':'right';try{localStorage.setItem('field-command-thumb-side',thumb);}catch{}applyThumb();updateThumb();},'subtle');
 thumbButton.id='thumbSideToggle';
 function updateThumb(){thumbButton.textContent=thumb==='left'?'親指配置：左（取り消し左下）':'親指配置：右（取り消し右下）';thumbButton.setAttribute('aria-pressed',String(thumb==='left')); }
 updateThumb();$('thumbControl').append(thumbButton);
 const effects=button('',()=>{sound.toggle();syncEffects();refresh();});
 effects.id='effectsToggle';
 function syncEffects(){
  effects.textContent=sound.enabled?'効果音：ON':'効果音：OFF';
  effects.setAttribute('aria-pressed',String(sound.enabled));
 }
 syncEffects();$('musicControl').append(effects);
 const musicToggle=button('',()=>{music.setEnabled(!music.enabled);updateMusic();});musicToggle.id='musicToggle';$('musicControl').append(musicToggle);function updateMusic(){musicToggle.textContent=music.enabled?'BGM：ON':'BGM：OFF';musicToggle.setAttribute('aria-pressed',String(music.enabled));$('musicTrack').textContent=`現在の曲：No.${String(assignedTrackNumber(s.map.id,s.phase)).padStart(2,'0')} ${trackByNumber(assignedTrackNumber(s.map.id,s.phase)).title}`;}updateMusic();$('musicVolume').value=Math.round(music.volume*100);$('musicVolume').oninput=ev=>music.setVolume(Number(ev.target.value)/100);
 const assigned=$('soundRoomMapAssignments');
 for(const map of MAPS){
  const line=document.createElement('div');line.className='sound-room-map-line';
  line.textContent=`${String(map.id+1).padStart(2,'0')} ${map.title}：味方 No.${String(assignedTrackNumber(map.id,1)).padStart(2,'0')} ／ 敵 No.${String(assignedTrackNumber(map.id,2)).padStart(2,'0')}`;
  assigned.append(line);
 }
 const roomButtons=[];
 function updateRoom(){
  const active=music.snapshot().preview;
  for(const {control,key,title,number} of roomButtons){const selected=active===key;control.setAttribute('aria-pressed',String(selected));control.textContent=`${selected?'■ 再生中':'▶'} No.${String(number).padStart(2,'0')} ${title}`;}
  $('soundRoomNow').textContent=active?`試聴中：No.${String(roomButtons.find(b=>b.key===active)?.number).padStart(2,'0')} ${music.snapshot().title}（BGM設定には影響しません）`:'曲を選んでください。';
  $('soundRoomStop').disabled=!active;
 }
 for(const [mapId,score] of MUSIC_LIBRARY.entries()){
  if(mapId===0||mapId===SCORES.length||mapId===SCORES.length+BONUS_SCORES.length||mapId===THEME_SCORE_START){
   const section=document.createElement('h3');section.className='sound-room-section';
   section.textContent=mapId===0?'現行マップ曲｜No.01–12':mapId===SCORES.length?'既存の追加候補｜No.13–26':mapId===THEME_SCORE_START?'世界観テーマ（試遊の画風と連動）｜No.43–46':'新曲・哀愁と勇壮｜No.27–42';
   $('soundRoomList').append(section);
  }
  const card=document.createElement('div');card.className='sound-room-card';
  const heading=document.createElement('strong');heading.textContent=score.name;card.append(heading);
  if(score.mood){const mood=document.createElement('p');mood.className='sound-room-mood';mood.textContent=score.mood;card.append(mood);}
  const row=document.createElement('div');row.className='sound-room-actions';
  for(const phase of [1,2]){
   const title=buildTrack(mapId,phase).title,key=`${mapId}:${phase===1?'ally':'hostile'}`,number=trackNumber(mapId,phase);
   const control=button('',()=>{if(music.snapshot().preview===key)music.stopPreview();else music.playPreview(mapId,phase);updateRoom();});
   control.setAttribute('aria-label',`No.${String(number).padStart(2,'0')} ${score.name}・${phase===1?'味方':'敵'}：${title}`);row.append(control);roomButtons.push({control,key,title,number});
  }
  card.append(row);$('soundRoomList').append(card);
 }
 $('soundRoomStop').onclick=()=>{music.stopPreview();updateRoom();};updateRoom();
 $('mode').value=settings.mode;$('difficulty').value=String(settings.enemyAttack);
 function getSettings(){settings={mode:$('mode').value,enemyAttack:Number($('difficulty').value)};}
 expeditionCards(getSettings);
 for(const m of MAPS){if(m.expedition)continue;const card=document.createElement('div');card.className='map-card'+(s.map.id===m.id?' active':'');card.innerHTML=`<div><strong>${m.title}</strong><small>${m.subtitle}</small></div>`;card.prepend(mapThumbnail(m));card.append(button('開始',()=>{getSettings();requestStart(m.id);}));$('maps').append(card);}
 const hasProgress=!!stored||campaign||s.turn>1||s.metrics.commands>0||s.deployedThisTurn>0||s.status!=='playing';
 if(activeSlot!==null){
  const journey=loadSlot(null);
  if(journey){
   const label=journey.campaign?'本編 第'+(journey.state.map.id+1)+'章':journey.state.map.title;
   const back=button(label+'に戻る · T'+journey.state.turn,()=>resumeSlot(null),'primary wide');
   back.id='returnJourney';$('campaignStart').append(back);
  }
  const here=button(s.map.title+'に戻る · T'+s.turn,close,'wide');here.id='continueBattle';
  $('expeditionHeading').after(here);
 }else if(hasProgress){
  const resume=button(`続きから：${campaign?`第${s.map.id+1}章`:s.map.title} · T${s.turn}`,close,'primary wide');resume.id='continueBattle';$('campaignStart').append(resume);
 }
 $('campaignStart').append(button('第1〜3章を連戦（離脱を引き継ぐ）',()=>{getSettings();requestStart(0,true);},hasProgress?'wide':'primary wide'));
 $('utility').append(button('💎 宝石の破砕音を試す',()=>openGemDemo({modal,sound,button}),'subtle'));
 $('utility').append(button('この戦闘を再試行',()=>confirmRestart(s.map.id)),button('最新版を確認',async()=>{try{const r=await fetch(`./version.json?t=${Date.now()}`,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const v=await r.json();if(v.version===RELEASE)modal(`<h2>最新版です</h2><p>現在 v${RELEASE}。</p>`);else{modal(`<h2>新しい版があります</h2><p>互換性のある保存は引き継ぎます。ルールが変わる更新では新規開始になる場合があります。</p><div id="update"></div>`);$('update').append(button('更新して再起動',()=>{location.href=`./?v=${Date.now()}`;},'primary wide'));}}catch{modal('<p>更新確認ができませんでした。接続を確かめてください。</p>');}}));
}
$('menuBtn').onclick=showMenu;
function roster(){if(locked)return;modal('<h2>部隊表</h2><div id="rosterList"></div>');const list=$('rosterList');for(const u of s.units.filter(a=>a.team==='ally')){const p=document.createElement('p');const rosterButton=button(`${u.name} ${u.label}${u.alive?(u.deployed===false?' [予備]':u.acted?' [行動済]':' [未行動]'):''} · ${u.alive?`HP ${u.hp}/${u.maxHp} 残${u.charges}`:s.settings.mode==='classic'?'永久離脱':'撤退'}`,()=>{close();if(u.deployed===false){openDeployment();return;}warningReturn=null;selectUnit(u,true);vp.scrollTop=u.y*view.tile-vp.clientHeight/2;vp.scrollLeft=u.x*view.tile-vp.clientWidth/2;});rosterButton.disabled=!u.alive;p.append(rosterButton);list.append(p);}if(s.lost.length){const p=document.createElement('p');p.textContent=`連戦の離脱記録：${s.lost.join(', ')}`;list.append(p);}}
$('rosterBtn').onclick=roster;
$('logBtn').onclick=()=>{if(locked)return;modal(`<h2>戦闘記録</h2><p>T${s.turn} / 再命令 ${s.metrics.commands} / 支援発動 ${s.metrics.supports} / 支援不発 ${s.metrics.misfires} / 消費 ${s.metrics.charges}</p><div id="export"></div><div id="logs"></div>`);$('export').append(button('検証記録をコピー',async()=>{const report=JSON.stringify({release:RELEASE,map:s.map.id,settings:s.settings,campaign,metrics:s.metrics,units:s.units,log:s.log},null,2);try{await navigator.clipboard.writeText(report);$('export').textContent='コピーしました';}catch{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'application/json'}));a.download='srpg-playtest.json';a.textContent='検証記録JSONを保存';$('export').append(a);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}));for(const line of [...s.log].reverse()){const p=document.createElement('div');p.className='log-line';p.textContent=line;$('logs').append(p);}};
window.addEventListener('resize',()=>{const p={x:(vp.scrollLeft+lastSize.w/2)/view.tile,y:(vp.scrollTop+lastSize.h/2)/view.tile};refresh();recenter(p);});
window.addEventListener('pagehide',()=>releasePolygon(canvas));
window.addEventListener('pageshow',()=>draw());
// Explicit test controls are available only with ?debug=1; normal play has none.
if(new URLSearchParams(location.search).has('debug'))window.srpgDebug={snapshot:()=>structuredClone(s),draft:()=>structuredClone(view),audio:()=>sound.snapshot(),music:()=>music.snapshot(),polygon:()=>polygonStats(canvas),losePolygon:()=>polygonContext(canvas)?.getExtension('WEBGL_lose_context')?.loseContext(),busy:()=>locked,select:id=>{const u=s.units.find(u=>u.id===id);if(u)selectUnit(u);},start:(id,opts={})=>{settings={...settings,...opts};start(id);}};
// Layout is already measured by refresh; finish initial centering before accepting input.
refresh();home();
if(previewDestination)briefExpedition(destination);
else if(!stored&&!sampleMode)showMenu();

