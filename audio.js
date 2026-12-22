// Small original synthesized cues. No files, network requests or autoplay.
export function createAudio(storage){
 if(arguments.length===0)try{storage=globalThis.localStorage;}catch{}
 let enabled=true,context=null,played=0,lastStep=0,noiseBuffer=null;
 try{enabled=storage?.getItem('field-command-sound')!=='false';}catch{}
 function unlock(){
  if(!enabled)return;
  try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;if(!context||context.state==='closed')context=new Audio();if(context.state!=='running')context.resume().catch(()=>{});}catch{}
 }
 function note(frequency,duration,delay=0,type='triangle',end=frequency,volume=.055){
  if(!context||context.state==='closed')return;
  const t=context.currentTime+delay,o=context.createOscillator(),gain=context.createGain();
  o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.004);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(gain);gain.connect(context.destination);o.start(t);o.stop(t+duration+.01);o.onended=()=>{o.disconnect();gain.disconnect();};
 }
 // Short filtered noise provides a crisp transient without a long loud tail.
 function burst(duration=.07,volume=.12,frequency=1600,delay=0){
  if(!context)return;
  if(!noiseBuffer){noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.16),context.sampleRate);const data=noiseBuffer.getChannelData(0);let seed=17;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}}
  const t=context.currentTime+delay,source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();source.buffer=noiseBuffer;filter.type='highpass';filter.frequency.value=frequency;
  gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);source.connect(filter);filter.connect(gain);gain.connect(context.destination);source.start(t);source.stop(t+duration);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 }
 function play(kind,amount=2,lethal=false,options={}){
  if(!enabled||!context||globalThis.document?.hidden)return;
  if(kind==='step'){const now=performance.now();if(now-lastStep<55)return;lastStep=now;}
  try{
   if(kind==='select'){
    note(392,.052,0,'triangle',392,.035);note(587,.074,.023,'sine',587,.037);
   }
   else if(kind==='target'){
    // A short falling fifth for contact, distinct from the rising confirm.
    note(880,.05,0,'triangle',880,.035);note(587,.066,.03,'triangle',587,.038);
   }
   else if(kind==='cursor')note(700,.025,0,'sine');
   else if(kind==='confirm'){note(520,.055);note(780,.08,.045);}
   else if(kind==='lock'){burst(.022,.035,2400);note(820,.04,0,'triangle',610,.025);}
   else if(kind==='cancel')note(360,.07,0,'triangle',220);
   else if(kind==='step'){
    const bridge=options.tile==='+',horse=options.type==='horse',forest=options.tile==='f';
    const foot=(options.index%2?1:.92)*(horse?104:132);
    note(foot,.038,0,'triangle',foot*.54,horse?.057:.046);
    if(bridge)note(365,.047,.006,'triangle',270,.027);
    else if(forest)burst(.048,.025,2800);
    if(horse)note(168,.028,.029,'triangle',90,.03);
   }
   else if(kind==='combat-windup'){
    // A restrained draw/swish; the weight belongs at contact, after anticipation.
    const bow=options.type==='bow',gun=options.type==='shooter';
    burst(bow?.06:gun?.055:.075,bow?.025:gun?.028:.032,bow?2200:gun?800:1700);
    note(bow?680:gun?180:390,.08,0,'triangle',bow?320:gun?110:160,.022);
   }
   else if(kind==='combat-impact'){
    const type=options.type||'sword',armoured=!!options.armoured,heavy=!!options.heavy;
    const gun=type==='shooter',bow=type==='bow',mage=type==='mage';
    // Low body + short woody/metal contact. Keep headroom for the glass chain.
    burst(gun?.10:armoured?.075:.06,gun?.11:armoured?.085:.078,gun?380:armoured?760:bow?1250:950);
    note(gun?88:armoured?135:bow?210:160,heavy?.16:.12,0,'triangle',gun?35:55,gun?.09:.07);
    if(armoured){note(1720,.09,.005,'sine',690,.025);note(2610,.065,.009,'sine',1180,.014);}
    else if(mage){note(340,.13,0,'sine',130,.04);note(1280,.095,.01,'triangle',550,.02);}
    else if(!bow){note(type==='spear'||type==='horse'?730:960,.055,.004,'sawtooth',210,.024);}
   }
   else if(kind==='swing'){
    // Same movement rhythm, different physical weight; damage crystals remain separate.
    const type=options.type||'sword';
    if(type==='horse'){
     burst(.09,.096,1450);note(980,.115,0,'sawtooth',175,.057);
     note(210,.105,.012,'triangle',70,.066);
    }else if(type==='shield'){
     burst(.075,.105,1050);note(385,.11,0,'sawtooth',85,.059);
     note(125,.115,.018,'triangle',55,.083);
    }else{
     burst(.075,.09,1900);note(760,.075,0,'sawtooth',130,.065);
     note(150,.09,.02,'triangle',65,.065);
    }
   }
   else if(kind==='bow'){note(420,.07,0,'triangle',100,.09);note(1300,.22,.035,'sine',380,.055);}
   else if(kind==='magic'){note(240,.25,0,'sine',1100,.07);note(480,.22,.04,'triangle',1500,.035);}
   else if(kind==='range')note(850,.11,0,'sine',330);
   else if(kind==='gem-impact'){
    // Initial force is distinct from the independently countable gem cracks.
    const heavy=!!options.heavy,armoured=!!options.armoured;
    if(heavy){
     burst(.09,.16,armoured?390:650);
     note(armoured?110:145,.16,0,'sawtooth',38,.08);
     note(270,.12,.016,'triangle',85,.045);
    }else if(armoured){
     // Armour keeps its dull identity; a two-point wound still has body.
     const double=Math.round(Number(amount))===2;
     burst(double?.06:.04,double?.09:.065,570);
     note(double?165:180,double?.105:.085,0,'triangle',70,double?.067:.05);
    }else if(Math.round(Number(amount))===2){
     // HP6's bread-and-butter strike should feel like *two* real gems breaking,
     // not a featherweight cue. Reserved heavy hitstop remains 4+ only.
     burst(.065,.13,1150);
     note(275,.105,0,'triangle',82,.078);
     note(950,.048,.012,'sawtooth',340,.031);
    }else{
     burst(.045,.075,1500);note(450,.065,0,'triangle',190,.035);
    }
   }
   else if(kind==='gem-chain'){
    const chips=Math.max(0,Math.min(6,Math.floor(Number(amount)||0)));
    const interval=Math.max(20,Math.min(140,Number(options.intervalMs)||74))/1000;
    const heal=!!options.heal,armoured=!!options.armoured,double=chips===2&&!heal;
    for(let i=0;i<chips;i++){
     const delay=i*interval,variation=[0,65,-25,95,25,125][i],base=heal?630:armoured?650:850;
     if(heal){
      note(base+variation,.085,delay,'sine',base+variation+320,.052);
      note(base+variation+350,.065,delay+.014,'triangle',base+variation+600,.027);
     }else{
      // Each jewel has one well-defined transient. Two-point hits get wider,
      // bright glass and a final resonance without suggesting a third crack.
      burst(double?.045:.029,(armoured?(double?.06:.041):(double?.083:.052))*(options.impact?.85:1),armoured?1300:double?2550:2700,delay);
      note(base+variation,double?.077:.055,delay,'sine',armoured?base*.54:base*.67,double?.064:.044);
      note(base*1.8+variation,double?.041:.033,delay+.004,'triangle',base,double?.028:.016);
      if(double&&i===1)note(1660,.08,delay+.005,'sine',720,armoured?.014:.022);
     }
    }
   }
   else if(kind==='gem-charge'){
    // A short gathering resonance, distinct from both counted cracks and burst.
    note(options.ally?180:220,.14,0,'sine',options.ally?320:510,.025);
   }
   else if(kind==='gem-finish'){
    if(options.ally){
     // An ally's final crystal trails down and falls quiet.
     note(380,.12,0,'sine',160,.035);note(200,.12,.035,'triangle',65,.027);
    }else if(options.boss){
     // The last boss crystal has a weighty, descending resonance, not a new
     // crack. The existing gem-chain already counted every lost HP point.
     burst(.095,.082,1200);note(980,.18,0,'sine',170,.065);
     note(185,.20,.027,'triangle',65,.052);
    }else{
     burst(.068,.075,1750);note(1120,.11,0,'sine',370,.048);
     note(520,.1,.025,'triangle',250,.032);
    }
   }
   else if(kind==='hit'){
    // Weight is pitch, low-frequency body and decay, not just loudness.
    const tier=Math.max(1,Math.min(5,Math.round(Number(amount)||1))),heavy=tier>=3;
    burst(.04+tier*.009,.12+tier*.02,heavy?520:1300);
    note(heavy?140-tier*9:175,.08+tier*.023,0,'triangle',heavy?38:80,.09+tier*.017);
    note(1200-tier*105,.045+tier*.012,.006,'sawtooth',heavy?180:620,.035+tier*.006);
    if(heavy)note(68,.12+(tier-3)*.055,.015,'sine',32,.055+(tier-3)*.012);
    if(lethal){burst(.045,.10,2300);note(100,.15,.03,'triangle',37,.07);}
   }
   else if(kind==='deploy'){burst(.055,.08,1100);note(220,.11,0,'sawtooth',110,.085);note(1380,.09,.01,'triangle',510,.047);note(190,.12,.15,'sawtooth',95,.085);note(1100,.1,.16,'triangle',450,.052);}
   else if(kind==='defend'){burst(.035,.055,2600);note(1500,.07,0,'sine',900,.06);note(750,.06,.018,'triangle',580,.03);}
   else if(kind==='defeat'){burst(.09,.07,750);note(180,.24,0,'sawtooth',35,.045);note(75,.28,.02,'sine',25,.065);}
   else if(kind==='heal'){note(520,.12);note(650,.13,.06);note(780,.15,.12);}
   else if(kind==='phase'){
    // Enemy advance, support and events each resolve in a different register.
    const pitches={1:[392,494,587],2:[330,220],3:[659,784],4:[494,440]}[amount];
    pitches?.forEach((hz,i)=>note(hz,.095,.052*i,amount===3?'sine':'triangle',hz,.04));
   }
   else return;
   played++;
  }catch{/* Audio failure must never interrupt a command. */}
 }
 return {unlock,play,get enabled(){return enabled;},toggle(){enabled=!enabled;try{storage?.setItem('field-command-sound',String(enabled));}catch{}if(enabled){unlock();play('select');}else if(context?.state==='running')context.suspend().catch(()=>{});return enabled;},snapshot:()=>({enabled,played,state:context?.state||'locked'})};
}

