import {weaponProfile,isBossUnit} from './weapon-fx.js?v=0.8.0-weapon48';
import {feedbackStyle} from './combat-fx.js?v=0.8.0-fx39';
import {gemPlan,gemHP,gemSchedule} from './gem-effects.js?v=0.8.0-gems28';
import {weightySchedule,crystalSchedule,impactSchedule,halfSchedule,enemyBeat} from './trial-profiles.js?v=half113';
// Only presentation lives here; all rules have already resolved synchronously.
export function tween(duration,update){
 if(!duration||document.hidden){update(1);return Promise.resolve();}
 return new Promise((resolve,reject)=>{
  const start=performance.now();let frame,timer;
  const cleanup=()=>{cancelAnimationFrame(frame);clearTimeout(timer);};
  const step=()=>{
   cleanup();
   try{const p=document.hidden?1:Math.min(1,(performance.now()-start)/duration);update(p);
    if(p===1){resolve();return;}frame=requestAnimationFrame(step);timer=setTimeout(step,90);
   }catch(error){cleanup();reject(error);}
  };step();
 });
}
export function createPlayback({hitProfile=()=>'current',getState,setState,view,draw,sound,isFast,isReduced,onMessage=()=>{},onCombat=()=>{}}){
 const duration=(normal,quick=0,still=0)=>document.hidden||isFast()?quick:isReduced()?still:normal;
 const clear=()=>{for(const k of ['motion','projectile','effect','flash','ghost','active','animation','jewel','impact','stepLanding','strike','bossBreak','combatHp'])view[k]=null;};
 async function play(frames){
  try{
  let lastActor=null;
  for(const [frameIndex,{state,event}] of frames.entries()){
   const before=getState(),actor=before.units.find(u=>u.id===event.actor),target=before.units.find(u=>u.id===event.target);
   view.active=event.actor;view.animation={...event,stage:'start',progress:0};
   if(event.actor!==lastActor&&!event.counter){
    const who=event.kind==='deploy'&&actor?{...actor,...event.origin}:actor||target;onMessage(`${who.team==='enemy'?'敵軍':'味方'} ${who.label}・${who.name} (${who.x+1},${who.y+1})`);
    view.animation={...event,stage:'ready',progress:0};draw();await tween(duration(60,0,30),()=>{});lastActor=event.actor;
   }
   if(event.kind==='deploy'){
    // Issue #96: a sortie moves like any other order. No subtitle and no extra wait;
    // the short gate clank overlaps the first step. Engine still settled everything.
    const entrant=state.units.find(u=>u.id===event.actor);
    setState(state);sound.play('deploy');onMessage(`${entrant.name}が本城から出撃`);
   }else if(event.kind==='move'){
    setState(state);onMessage(`${actor.name}が移動`);
    for(let i=1;i<event.path.length;i++){
     const a=event.path[i-1],b=event.path[i];if(!isFast())sound.play('step',2,false,{type:actor.type,tile:state.map?.tiles?.[b.y]?.[b.x],index:i});
     await tween(duration(65),p=>{view.animation={...event,stage:'move',segment:i,progress:p};view.motion={id:event.actor,x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,bob:Math.sin(p*Math.PI)*.06};
      // A landing mark lives *inside* the existing 65ms step, never adds delay.
      view.stepLanding=!isFast()&&!isReduced()&&p>=.68?{x:b.x,y:b.y,progress:(p-.68)/.32}:null;draw();
     });
    }
    view.motion=null;view.stepLanding=null;
   }else if(event.kind==='hit'||event.kind==='heal'){
    const heal=event.kind==='heal',ranged=heal||!actor||Math.abs(actor.x-target.x)+Math.abs(actor.y-target.y)>1||['bow','mage','shooter'].includes(actor.type);
    const dx=actor?target.x-actor.x:0,dy=actor?target.y-actor.y:0,length=Math.max(1,Math.abs(dx)+Math.abs(dy));
    onCombat(before,before,event,'windup');
    onMessage(`${actor?.name||'砲撃'}${event.counter?'の反撃':''} → ${target.name} ${heal?'+':'−'}${event.amount}`);
    const weapon=weaponProfile(actor?.type||'shooter',{fast:isFast(),reduced:isReduced()});
    const hitMode=hitProfile(),striking=['impact','halves'].includes(hitMode);
    if(hitMode==='halves'&&!heal&&!isFast()&&!isReduced()&&!document.hidden){
     const participants=[actor,target].filter(Boolean),pair=view.combatHp;
     // Attack and counter are one confrontation. Keep each HP plate attached to
     // the same participant, rather than reversing the plates with the actors.
     const samePair=pair&&pair.units.length===participants.length&&pair.units.every(u=>participants.some(p=>p.id===u.id));
     const ordered=samePair?pair.units.map(u=>participants.find(p=>p.id===u.id)):participants.sort((a,b)=>Number(a.team==='enemy')-Number(b.team==='enemy'));
     view.combatHp={units:ordered.map(u=>({...u})),target:target.id,pendingEnd:null};
    }
    if(!heal)sound.play(striking?'combat-windup':['bow','shooter'].includes(actor?.type)?'bow':actor?.type==='mage'?'magic':ranged?'range':'swing',event.amount,false,{type:actor?.type});

    await tween(duration(['bow','shooter'].includes(actor?.type)?320:200),p=>{
     view.animation={...event,stage:'windup',progress:p};
     if(actor&&!ranged){
      // One decisive final lunge, not a series of small taps; same 200ms budget.
      const q=striking?Math.max(0,(p-.62)/.38):p,surge=q*q*(3-2*q);
      view.motion={id:actor.id,x:actor.x+dx/length*.32*surge,y:actor.y+dy/length*.32*surge};
     }else if(actor)view.projectile={from:actor,to:target,progress:striking?Math.max(0,(p-.58)/.42):p,heal,type:actor.type};
     view.strike=!heal&&actor?{from:actor,to:target,progress:striking?Math.max(0,(p-.62)/.38):p,weapon}:null;
     draw();
    });
    view.strike=null;view.projectile=null;view.motion=null;
    const afterTarget=state.units.find(u=>u.id===target.id);
    const armoured=!heal&&!!(target.def||target.guard||target.specialty==='guard'&&target.command);
    const plan=gemPlan(target.hp,afterTarget?.hp??target.hp,event.amount,{heal,armoured,ally:target.team==='ally'});
    const bossLethal=isBossUnit(target)&&plan.lethal;
    const base=gemSchedule(plan,isFast(),isReduced());
    // Trial hit feel B (#94): a short hold and linger on ordinary hits, never in Fast/Reduced.
    const profile=hitMode;
    const options={fast:isFast()||document.hidden,reduced:isReduced(),heal};
    const speed=profile==='halves'?halfSchedule(plan,base,options):profile==='impact'?impactSchedule(plan,base,options):profile==='weighty'?weightySchedule(plan,base,options):profile==='crystal'?crystalSchedule(plan,base,options):base;
    const number={x:target.x,y:target.y,text:`${heal?'+':'−'}${event.amount}`,heal};
    const style=feedbackStyle({...plan,fast:isFast(),reduced:isReduced()});
    const impactPosition={id:target.id,x:target.x,y:target.y,dx:actor?Math.sign(target.x-actor.x):0,dy:actor?Math.sign(target.y-actor.y):0,style};
    const showImpact=(kind,progress)=>{view.impact={...impactPosition,kind,progress};draw();};
    const animate=ms=>tween(document.hidden?0:ms,()=>{});
    // Hit-stop interrupts the first impact, not the per-jewel rhythm.
    let contactAt=0;
    if(!heal){
     contactAt=performance.now();
     sound.play(striking?'combat-impact':'gem-impact',event.amount,plan.lethal,{type:actor?.type,heavy:plan.heavy,armoured:plan.armoured,ally:plan.ally});
     if(speed.halves){
      if(view.combatHp)view.combatHp.pendingEnd=plan.end;
      view.effect={...number,progress:0,pop:1,crystal:true};
      view.jewel={id:target.id,hp:plan.start,index:-1,progress:0,pendingEnd:plan.end,zoom:true};
      view.animation={...event,stage:'damage',progress:0};showImpact('hit',0);
     }
     if(speed.impact){
      // Contact, number, first crack and the chain share the very same beat.
      view.effect={...number,progress:0,pop:1,crystal:true};
      view.jewel={id:target.id,hp:gemHP(plan,1),index:plan.start-1,progress:0,heal:false,heavy:plan.heavy,armoured,ally:plan.ally,count:plan.count,zoom:true};
      view.animation={...event,stage:'shatter',index:1,progress:0};
      sound.play('gem-chain',plan.count,plan.lethal,{...plan,intervalMs:speed.intervalMs,impact:true});showImpact('hit',0);
     }
     if(speed.hitStopMs&&(!speed.impact||performance.now()<contactAt+speed.hitStopMs)){
      await tween(document.hidden?0:speed.impact?Math.max(0,contactAt+speed.hitStopMs-performance.now()):speed.hitStopMs,p=>{
       view.animation={...event,stage:'hitstop',progress:p};
       if(!speed.impact)view.jewel={id:target.id,hp:plan.start,index:-1,progress:p,hitStop:true,heavy:true,armoured};
       view.flash={id:target.id,amount:Math.max(0,.6-p*.3),heal:false};showImpact('hit',p);
      });
     }
    }
    if(plan.count){
     // The first impact gets an actual visual reaction before gems start to fall.
     // Crystal (#101): the number appears alone above the unit before any gem breaks.
     if(!speed.impact){
      await tween(document.hidden?0:speed.halves?Math.max(0,contactAt+speed.firstDelayMs-performance.now()):speed.firstDelayMs,p=>{
       if(speed.crystal)view.effect={...number,progress:0,pop:speed.halves?1:p,crystal:true};
       if(speed.halves)view.animation={...event,stage:'damage',progress:p};showImpact(heal?'heal':'hit',p);
      });
      sound.play('gem-chain',plan.count,plan.lethal,{...plan,intervalMs:speed.intervalMs,impact:!!speed.halves});
     }
     const shardAt=speed.halves?performance.now():contactAt;
     for(let i=1;i<=plan.count;i++){
      const hp=gemHP(plan,i),visual={...before,units:before.units.map(u=>u.id===target.id?{...u,hp}:u)};
      onCombat(before,visual,event,'shard');
      // Deadlines share the audio contact clock. Mesh generation or a slow frame
      // must not accumulate another delay before every following crack.
      const remaining=speed.impact||speed.halves?Math.max(0,shardAt+i*speed.intervalMs-performance.now()):speed.intervalMs;
      await tween(document.hidden?0:remaining,p=>{
       if(speed.impact||speed.halves)p=Math.max(0,Math.min(1,(performance.now()-shardAt-(i-1)*speed.intervalMs)/speed.intervalMs));
       view.animation={...event,stage:heal?'reform':'shatter',index:i,progress:p};
       view.jewel={id:target.id,hp,index:heal?plan.start+i-1:plan.start-i,progress:p,heal,heavy:plan.heavy,armoured,ally:plan.ally,count:plan.count,zoom:!!speed.crystal,pendingEnd:speed.halves?plan.end:hp};
       view.flash={id:target.id,amount:isReduced()?0:Math.max(0,(1-p)*(plan.heavy?.42:plan.count===2?.37:.25)),heal};
       view.effect=speed.crystal?{...number,progress:.15+.35*((i-1+p)/plan.count),pop:1,crystal:true}:{...number,progress:(i-1+p)/plan.count};
       if(bossLethal)view.bossBreak={x:target.x,y:target.y,progress:(i-1+p)/plan.count,stage:'crack'};
       showImpact(heal?'heal':'shard',p);
      });
     }
    }
    setState(state);onCombat(before,state,event,'impact');
    if(view.combatHp){view.combatHp.pendingEnd=null;view.combatHp.units=view.combatHp.units.map(u=>u.id===target.id?{...u,hp:plan.end}:u);}
    view.jewel=null;
    view.flash=null;view.effect=null;view.impact=null;
    if(plan.lethal){
     if(speed.halves){
      view.ghost={unit:{...target,hp:0},alpha:1,shatter:false,progress:0,boss:bossLethal,stage:'charge'};
      sound.play('gem-charge',plan.count,true,{ally:plan.ally,boss:bossLethal});
      await tween(document.hidden?0:speed.defeatHoldMs,p=>{
       view.animation={...event,stage:'defeat-hold',progress:p};view.ghost.progress=p;draw();
      });
     }
     sound.play('gem-finish',plan.count,true,{ally:plan.ally,heavy:plan.heavy,boss:bossLethal});
     view.ghost={unit:{...target,hp:0},alpha:1,shatter:!isFast()&&!isReduced(),progress:0,boss:bossLethal,stage:'burst',burstOnly:!!speed.halves};
     await tween(document.hidden?0:speed.halves?speed.defeatBurstMs:speed.finishMs+48,p=>{
      view.animation={...event,stage:'collapse',progress:p};
      view.ghost.progress=p;view.ghost.alpha=1-p;
      view.bossBreak=bossLethal?{x:target.x,y:target.y,progress:p,stage:'burst'}:null;
      draw();
     });
    }else if(plan.count){
     await animate(speed.finishMs);
    }
    // Issue #101-B: in the enemy phase, one short beat to read the result before the next enemy.
    const beat=enemyBeat({fast:isFast(),reduced:isReduced(),enemyPhase:['crystal','impact'].includes(profile)&&before.phase===2&&!heal});
    if(beat)await animate(beat);

   }
   // A legal counter is the same confrontation: keep its paired HP enlarged
   // through the handoff, instead of flashing the tiny bars for one frame.
   const pair=view.combatHp,next=frames[frameIndex+1]?.event;
   const continuing=pair&&next?.kind==='hit'&&[next.actor,next.target].every(id=>pair.units.some(u=>u.id===id));
   clear();if(continuing)view.combatHp=pair;draw();await tween(duration(25,0,20),()=>{});
  }
  clear();draw();
  }finally{clear();}
 }
 return {play,clear};
}

