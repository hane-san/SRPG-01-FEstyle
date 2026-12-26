// A small, still landscape for each destination. No network or animation loop.
export function landscape(theme){
 const canvas=document.createElement('canvas');
 canvas.width=160;canvas.height=56;canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d');
 function r(color,x,y,w,h){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
 const colors={
  harbour:['#4a9eb9','#a3dbca','#ffefb2','#74a499','#32777c','#245161','#fffcda'],
  dunes:['#ae5357','#fb9352','#ffda7c','#de764d','#a24a46','#612d3c','#fff4b3'],
  frost:['#495387','#929bc8','#ffd1b0','#8e94bb','#516888','#283654','#f4fcff'],
  lanterns:['#322e63','#6d5890','#fa9783','#774b74','#454169','#262645','#fff0bd']
 };
 const [sky,light,gold,far,mid,ink,paper]=colors[theme];
 for(const [a,b,y] of [[sky,light,0],[light,gold,20]]){
  const grad=c.createLinearGradient(0,y,0,y+20);grad.addColorStop(0,a);grad.addColorStop(1,b);r(grad,0,y,160,21);
 }
 const sun=theme==='harbour'?112:theme==='lanterns'?117:45;
 for(let i=-10;i<=10;i++){const w=Math.round(Math.sqrt(105-i*i));r(paper,sun-w,20+i,w*2,1);}
 for(let i=0;i<14;i++)r('#fff7cd71',(i*61)%151,(i*13)%26+4,6+(i%5)*5,1);
 function ridge(color,line){
  for(let i=1;i<line.length;i++){
   const [l,u]=line[i-1],[h,v]=line[i];
   for(let x=l;x<h;x++){const y=Math.round(u+(v-u)*(x-l)/(h-l));r(color,x,y,1,56-y);}
  }
 }
 function pine(x,y,n){
  r(ink,x,y-n,2,n);
  for(let i=0;i<3;i++){
   const d=2+i*2,t=y-n+i*4;r(ink,x-d,t+1,2*d,4);r(paper,x-d,t,2*d-1,1);
  }
 }
 function tower(x,y,w,h){
  r(ink,x,y,w,h);r(mid,x+2,y,w-5,h);
  for(let i=0;i<w;i+=4)r(ink,x+i,y-2,2,3);
  for(let i=3;i<h-2;i+=6)r('#ffdb8c',x+3,y+i,2,3);
 }
 ridge(far,[[0,18],[23,27],[34,24],[59,31],[89,19],[98,22],[108,18],[132,28],[160,17]]);
 if(theme==='dunes'){
  for(const [x,y,w] of [[-3,15,20],[19,21,9],[95,17,15],[117,6,23],[145,12,19]]){
   r(mid,x,y,w,34);r('#ca6544',x,y,5,26);r('#f89752',x+1,y,w-1,2);r(ink,x+w-4,y+3,4,28);
   for(let i=0;i<6;i++)r(mid,x-2*i,y+14+2*i,w+4*i,2);
  }
  ridge('#f8b15e',[[0,30],[38,39],[90,32],[160,47]]);
  ridge(ink,[[0,47],[34,49],[91,38],[160,44]]);
  for(const x of [49,62,75]){
   const y=44-Math.round((x-49)/5);
   r(ink,x,y-3,7,4);r(ink,x+6,y-7,2,6);r(ink,x+7,y-7,3,2);r(ink,x+2,y-5,3,3);
   for(const d of [0,4])r(ink,x+d,y,1,4);
  }
 }else if(theme==='frost'){
  ridge(paper,[[0,24],[13,15],[28,25],[37,20],[51,29],[77,9],[87,17],[103,4],[122,22],[147,14],[160,24]]);
  ridge(mid,[[0,28],[13,18],[30,31],[39,23],[51,32],[80,11],[84,22],[103,7],[109,16],[108+15,26],[160,20]]);
  for(const [x,y,w] of [[90,24,9],[102,18,12],[119,22,9]])tower(x,y,w,20);
  r(ink,86,31,48,8);r(paper,86,30,48,2);
  ridge(ink,[[0,39],[45,48],[89,36],[135,32],[160,25]]);
  ridge('#b3d3e7',[[0,40],[33,45],[67,44],[116,37],[140,42],[160,34]]);
  for(const x of [2,13,23,34,142,153,159])pine(x,52-(x%9),15+x%13);
  for(let i=0;i<50;i++)r(paper,i*71%160,i*37%55,1,1);
 }else{
  const night=theme==='lanterns';
  ridge(mid,[[0,27],[22,31],[54,27],[82,37],[137,32],[160,25]]);
  r(night?'#384977':'#278d99',0,36,160,20);
  for(let i=0;i<60;i++){
   const x=i*63%160,y=37+i*17%18;
   r(Math.abs(x-sun)<15?gold:'#ffffff44',x,y,2+i%9,1);
  }
  if(night){
   for(let i=0;i<16;i++){
    const x=i*11,y=35-i*17%17;
    if(x>91&&x<138)continue;
    r(ink,x,y,11,41-y);r(ink,x-2,y,14,2);r(ink,x+2,y-2,6,2);
    for(const k of [1,5])r('#ffb46c',x+k,y+4,2,3);
    r('#ff915baa',x+2,42,2,6);
   }
   tower(31,10,10,28);r(ink,28,9,16,2);r(ink,31,6,10,4);r(ink,35,2,2,7);
   for(let x=58;x<150;x++){
    const y=33+Math.round((x-104)**2/250);r(ink,x,y,1,4);r('#ed8657',x,y,1,1);
    if(x%12===0){r(ink,x,y-7,2,7);r(paper,x-1,y-7,4,3);}
   }
  }else{
   ridge(ink,[[0,32],[32,30],[57,39],[65,44],[92,56],[155,55],[160,52]]);
   r(paper,25,12,12,21);r('#dc513b',25,17,12,5);r('#8c3936',33,17,4,5);
   r(ink,24,8,14,6);r(paper,27,9,7,4);r('#a5393a',22,6,18,2);r('#bc4238',26,4,10,2);
   for(const x of [8,42]){r('#ffcf8d',x,24,12,10);r('#ad4431',x-2,23,16,3);r('#bd4d30',x,21,12,2);r(ink,x+5,28,3,6);}
   for(const x of [90,130]){r(ink,x,42,16,2);r(ink,x+8,25,1,17);for(let i=0;i<7;i++)r(paper,x+7-i,27+2*i,i+1,2);}
  }
 }
 return canvas;
}
