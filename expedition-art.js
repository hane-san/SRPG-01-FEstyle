// Painted once on the normal terrain surface. A road, a bridge or a structure
// occupies exactly the same cell as its counterpart on the campaign map.
export const fieldColors={
 harbour:{'.':'#aab976','=':'#e3c595',f:'#62966a','~':'#319da7','+':'#ae7352',v:'#cdb377',c:'#b9b386'},
 dunes:{'.':'#dbac71','=':'#f6d99d',f:'#7a9b70','~':'#37959b','#':'#904d3d',v:'#d59455',c:'#d9985d'},
 frost:{'.':'#c8dee5','=':'#9ab3c9',f:'#668699','#':'#415971',v:'#a8becf',c:'#98aabb'},
 lanterns:{'.':'#638086','=':'#998796',f:'#395a60','~':'#26416b','+':'#a14d46',v:'#4e5064',c:'#74829a'}
};
function pixels(c,x,y){
 return (color,l,t,w,h)=>{c.fillStyle=color;c.fillRect(x+l,y+t,w,h);};
}
function orchard(r,palm,snow){
 for(const [x,y] of [[8,16],[22,14],[14,28],[25,28]]){
  r('#1b415d66',x-5,y-1,12,3);
  r('#624638',x-1,y-9,3,10);r('#cf8f50',x-1,y-8,1,8);
  if(palm){
   for(const d of [-1,1])for(let i=0;i<3;i++){
    const l=x+d*(2*i+1)-1;
    r('#194d49',l,y-10+i,3,3);r('#3c7960',l,y-11+i,3,2);
    r('#cad373',l,y-12+i,3,1);
    r('#275851',l,y-9+2*i,2,2);
   }
   r('#b7c95b',x,y-14,2,4);r('#f1a457',x+1,y-8,2,2);
  }else{
   for(let i=0;i<3;i++){
    const a=6-2*i,b=y-6-4*i;
    r('#1b384b',x-a,b+1,a*2,4);r(snow?'#497086':'#27555d',x-a,b,a*2-2,3);
    r(snow?'#e8ffff':'#57977d',x-a,b,2*a-2,1);r(snow?'#c6e9f6':'#458174',x-a+2,b-1,2*a-3,1);
   }
  }
 }
}
function crag(r,snow,n){
 // Two faces of a stepped sandstone or ice escarpment.
 const light=snow?'#f5ffff':'#fbc784',mid=snow?'#95b3c8':'#d37b49',dark=snow?'#556f89':'#883d33';
 r('#22233970',3,22,28,8);
 for(const [x,y,w,h] of [[2,6+n%4,18,17],[14,2,15,19],[9,16,17,12]]){
  r(dark,x,y+3,w,h-3);r(mid,x,y+3,w-6,h-4);
  r(light,x+2,y,w-5,2);r(light,x,y+2,w-2,2);
  r(mid,x+w-5,y+4,2,3);r(dark,x,y+8,w-9,2);
  r(light,x+2,y+4,2,3);r('#371e3650',x+w-3,y+6,2,h-7);
 }
}
function hamlet(r,theme){
 const winter=theme==='frost',night=theme==='lanterns';
 r('#21243870',3,24,27,5);
 if(theme==='dunes'){
  for(const [x,y] of [[4,11],[16,16]]){
   r('#934937',x,y,13,12);r('#ffe3ad',x,y,9,11);
   r('#ac5336',x,y-1,13,2);r('#f4d591',x+2,y-4,9,3);r('#ffe8b2',x+4,y-6,5,2);
   r('#443548',x+3,y+4,3,7);r('#d78147',x+3,y+5,1,6);
  }
  return;
 }
 if(theme==='harbour'){
  r('#444953',5,24,21,3);r('#fff2c9',9,11,13,13);r('#e76548',9,16,13,4);
  r('#243f50',10,6,11,5);r('#ffe7a0',12,7,6,3);r('#e25443',8,4,15,2);
  r('#b93835',12,2,7,2);r('#505462',14,21,4,5);r('#34495356',19,11,3,13);
  return;
 }
 r('#563c42',6,13,20,14);r(winter?'#b57750':'#b4644f',7,15,17,10);
 for(const x of [8,19]){r('#512f42',x,16,5,7);r('#ffe598',x+1,17,3,5);}
 r('#573442',14,19,4,8);r('#74444a',20,4,4,8);
 for(let i=0;i<6;i++){
  const width=3+2*i;
  r('#3a384f',16-width,5+2*i,width*2,3);r(winter?'#f1fdff':'#59567b',16-width,4+2*i,width*2,2);
 }
 if(night)for(const x of [2,26]){
  r('#422c49',x,12,5,9);r('#ee6240',x,14,5,6);r('#ffe486',x+1,15,3,4);
 }
}
export function paintLocalTile(c,map,t,x,y,n){
 const r=pixels(c,x*32,y*32),theme=map.theme,snow=theme==='frost',night=theme==='lanterns';
 if(t==='f')orchard(r,!snow&&!night,snow);
 if(t==='#')crag(r,snow,n);
 if(t==='v')hamlet(r,theme);
 if(t==='.'){
  if(snow){
   r('#8eaccc66',2,14+n%8,11,2);r('#efffff',3,13+n%8,10,1);r('#f6ffff',19,5+n,6,2);
  }else if(theme==='dunes'){
   for(let i=0;i<4;i++){r('#b7744247',2+i*6,8+n%10+i,6,2);r('#f7c782',2+i*6,7+n%10+i,6,1);}
   if(n%6===1){r('#954c34',19,21,7,3);r('#fce4ad',20,20,4,2);}
  }else if(night&&(x+2*y)%5===0){
   r('#33455c',5,5,3,12);r('#433048',3,4,7,3);r('#f08445',4,7,5,6);r('#ffe3a0',5,7,3,5);
  }
 }
 if(t==='~'&&theme==='harbour'&&((y===0&&x===1)||(y===6&&x===6)||(y===12&&x===10)||(y===14&&x===2))){
  r('#165476',7,24,20,2);r('#6e3535',7,20,18,3);r('#ffd691',5,19,22,2);
  r('#62453e',15,5,2,14);
  for(let i=0;i<6;i++)r('#fff8d8',14-i,6+2*i,1+i,2);
  r('#fa6844',17,6,6,2);
 }
 if(t==='~'&&night&&n%2===0)for(let j=0;j<4;j++)r(j%2?'#f6986d9a':'#ffdd9a82',6+n%6+j,6+j*4,8-j,1);
 if(t==='+'&&night){
  // This chart includes horizontal footbridges. Keep both approaches open.
  const eastWest=map.tiles[y-1]?.[x]==='~'&&map.tiles[y+1]?.[x]==='~';
  if(!eastWest)return;
  r('#b36658',0,0,32,32);
  for(let i=0;i<32;i+=8){r('#6d404a',i,0,1,32);r('#fbac71',i+1,0,1,32);}
  for(const b of [0,27]){r('#422f46',0,b,32,5);r('#f89c60',0,b+1,32,2);r('#fadd97',13,b,5,5);}
 }
}
