// Original pixel accents below units; no rules, DOM, timers or cached surfaces.
const isDefault=view=>!view.sampleTheme||view.sampleTheme==='original';
function bounds(s,view){
 const v=view.polygonVisible||{x:0,y:0,w:s.map.w,h:s.map.h};
 return {x0:Math.max(0,Math.floor(v.x)),y0:Math.max(0,Math.floor(v.y)),x1:Math.min(s.map.w,Math.ceil(v.x+v.w)),y1:Math.min(s.map.h,Math.ceil(v.y+v.h))};
}
function chosen(s,view){return view.sortieUnit||s.units.find(u=>u.id===view.selected&&u.alive&&u.deployed!==false&&u.team==='ally'&&!u.acted);}
// Supplied from the engine at refresh time; never duplicate deployment rules here.
function campReady(view){return view.sortieAvailable===true;}
export function hasBoardMotion(s,view){
 if(!isDefault(view)||s.status!=='playing')return false;
 const b=bounds(s,view),inside=p=>p&&p.x>=b.x0&&p.x<b.x1&&p.y>=b.y0&&p.y<b.y1;
 if(s.map.theme==='frost')return true;
 if(inside(chosen(s,view))||(campReady(view)&&inside(s.map.camp)))return true;
 for(let y=b.y0;y<b.y1;y++)for(let x=b.x0;x<b.x1;x++)if(s.map.tiles[y][x]==='~'&&(x*7+y*11)%5===0)return true;
 return false;
}
export function paintBoardMotion(c,s,view,time){
 if(!isDefault(view)||!Number.isFinite(time)||s.status!=='playing')return;
 const b=bounds(s,view),phase=time/1000;
 c.save();
 // Snow travels within the same bounded, reduced-motion-aware ambient pass.
 if(s.map.theme==='frost'){
  c.fillStyle='#fff';c.globalAlpha=.74;
  for(let i=0;i<42;i++){
   const x=(i*53+phase*9)% (s.map.w*32),y=(i*29+phase*23)%(s.map.h*32);
   c.fillRect(Math.floor(x),Math.floor(y),2,2);
  }
 }
 // At most one short glint in every fifth visible water cell, without a random stream.
 for(let y=b.y0;y<b.y1;y++)for(let x=b.x0;x<b.x1;x++){
  if(s.map.tiles[y][x]!=='~'||(x*7+y*11)%5)continue;
  const wave=(Math.sin(phase*1.35+x*.7+y*.9)+1)/2;
  c.globalAlpha=.10+.14*wave;c.fillStyle='#e3eee3';
  const left=x*32+6+(x*3+y*5)%10,top=y*32+9+(x+y*3)%13;
  c.fillRect(left,top,4+Math.floor(wave*3),1);c.fillRect(left+3,top+2,3,1);
 }
 const unit=chosen(s,view);
 if(unit){
  // Emphasis only: the grid anchor and silhouette never move.
  c.globalAlpha=.23+.18*(Math.sin(phase*3)+1)/2;c.strokeStyle='#fff2c0';c.lineWidth=1;
  c.strokeRect(unit.x*32+1.5,unit.y*32+1.5,29,29);
 }
 const camp=s.map.camp;
 if(camp&&campReady(view)&&camp.x>=b.x0&&camp.x<b.x1&&camp.y>=b.y0&&camp.y<b.y1){
  c.globalAlpha=1;c.fillStyle='#52645f';c.fillRect(camp.x*32+27,camp.y*32+2,2,15);
  c.fillStyle='#b0e1df';const sway=Math.sin(phase*2)>.15?1:0;
  c.fillRect(camp.x*32+20,camp.y*32+3+sway,7,3);c.fillRect(camp.x*32+22,camp.y*32+6+sway,5,2);
 }
 c.restore();
}
