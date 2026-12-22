// Presentation only. The skyline is drawn on a 200 × 58 pixel grid.
export const frontier = `<svg aria-hidden="true" viewBox="0 0 200 58" preserveAspectRatio="xMaxYMid slice" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="dawn" x2="0" y2="1">
   <stop stop-color="#56486e"/><stop offset=".27" stop-color="#cb7681"/><stop offset=".55" stop-color="#ffca83"/><stop offset=".77" stop-color="#97819b"/><stop offset="1" stop-color="#544771"/>
  </linearGradient>
  <g id="fir"><path fill="#252638" d="M0 0h1v2h1v2h1v1H2v1h2v2H2v1h2v1h1v2H1v2H0v-2h-4v-2h1V9h2V8h-2V6h2V5h-1V4h1V2h1Z"/></g>
  <g id="watch">
   <path fill="#3a334d" d="M0 0h2v2h2V0h2v2h2V0h2v5H9v14H1V5H0Z"/>
   <path fill="#bc7b70" d="M0 0h1v4h3v14H1V5H0Z"/>
   <path fill="#614862" d="M1 5h8v1H1zm1 3h1v3H2z"/>
   <path fill="#ffd78d" d="M0 0h1v4H0zm1 6h1v2H1zm5 1h1v3H6zm0 6h1v2H6z"/>
  </g>
 </defs>
 <path fill="url(#dawn)" d="M0 0h200v58H0z"/>
 <path fill="#ffe4a2" d="M124 12h7v1h2v2h2v2h1v7h-1v2h-2v2h-2v1h-7v-1h-2v-2h-2v-2h-1v-7h1v-2h2v-2h2z"/>
 <g class="sky-ribbon" fill="#ffce9b"><path d="M82 14h12v-2h8v1h8v1h5v1H82zm22 3h20v1h-20zm34-9h9V6h6V5h10v2h5v1h8v1h-38zm-5 3h15v1h-15zM187 16h8v-2h10v4h-18z"/></g>
 <path fill="#a6697e" d="M0 23h87l9-6 11 7 5-2 8 5 4-2 6 2 13-7 7 4 14-7 13 6 20-10 3 2v20H0Z"/>
 <path fill="#695676" d="M0 32l42-19 38 9 9-4 10 6 6-1 12 7 9-2 10 3 14-5 9 3 23-9 6 3 12-4v16H0Z"/>
 <path fill="#f6b67f" d="M86 34h85v1H86zm21 3h29v1h-29zm10 3h14v1h-14zm-8 3h16v1h-16zm12 4h7v1h-7z"/>
 <path fill="#4a425e" d="M0 25h82v2h9v2h8v3h12v2h6v1H93v2h10v1h9v2H90v2h5v1h10v2h6v1H0zm200 6h-46v2h-15v2h-7v1h17v2h-9v2h-7v2h67z"/>
 <path fill="#332e46" d="M145 28h19v-8h10v5h14v-1h12v20h-55Z"/>
 <use href="#watch" x="162" y="15"/><use href="#watch" x="171" y="20"/>
 <path fill="#976176" d="M151 30h36v2h-36zm2 4h7v2h-7zm18-1h8v2h-8z"/>
 <path fill="#ffce83" d="M158 26h1v2h-1zm4 1h1v2h-1zm19 0h1v2h-1z"/>
 <use href="#watch" x="149" y="23"/><use href="#watch" x="183" y="22"/>
 <path fill="#392e49" d="M167 5h1v13h-1zm-14 10h1v10h-1z"/>
 <path class="pennant" fill="#fc8655" d="M167 6v5h-6V9h-6l4-2h4V6zm-14 10v3h-8l4-3z"/>
 <path fill="#322f46" d="M136 15h2v1h2v-1h2v1h-2v1h-2v-1h-2zm-6-5h2v1h2v-1h2v1h-2v1h-2v-1h-2z"/>
 <path fill="#2f3046" d="M200 35h-35v2h-18v3h-9v3h-6v2h-6v1h11v2h-5v2h-7v2h-3v6h78Z"/>
 <path fill="#282737" fill-rule="evenodd" d="M79 43h47v2h-2v8H81zM95 52v-4h2v-2h5v2h2v4zm12 0v-4h2v-2h5v2h2v4z"/>
 <path fill="#bf876d" d="M90 42h36v1H90zm50 0h9v1h-9zm-9 3h8v1h-8z"/>
 <g><use href="#fir" transform="translate(62 9) scale(2)"/><use href="#fir" transform="translate(48 3) scale(2)"/><use href="#fir" x="72" y="19"/><use href="#fir" x="89" y="28"/><use href="#fir" x="94" y="32"/><use href="#fir" x="148" y="35"/><use href="#fir" x="156" y="33"/><use href="#fir" x="178" y="35"/><use href="#fir" transform="translate(195 20) scale(2)"/><use href="#fir" transform="translate(82 18) scale(2)"/></g>
 <path fill="#242335" d="M0 13l16 6 8-4 12 4 17 2 9 7 8-2 11 14 7 2 10 6 17 7h12v-2h6v-2h10v-3h8v-2h13v-3h11v-2h25v17H0Z"/>
</svg>`;

const ground={'.':'#8b9964',f:'#35554b','~':'#5087a8','#':'#524859','+':'#f3ce8c','=':'#ccb383',v:'#feb181',c:'#dad4b1'};
export function mapThumbnail(map){
 const canvas=document.createElement('canvas');
 canvas.className='map-thumbnail';
 canvas.setAttribute('aria-hidden','true');
 canvas.width=map.w*3;canvas.height=map.h*3;
 const c=canvas.getContext('2d');
 for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){
  c.fillStyle=ground[map.tiles[y][x]]||ground['.'];
  c.fillRect(x*3,y*3,3,3);
 }
 for(const [point,color] of [[map.goal,'#ff8462'],[map.camp,'#89dfff']]){
  if(!point)continue;
  c.fillStyle='#292537';c.fillRect(point.x*3-2,point.y*3-2,7,7);
  c.fillStyle=color;c.fillRect(point.x*3-1,point.y*3-1,5,5);
 }
 return canvas;
}

export function addMenuLinks(nav,button){
 for(const [title,id] of [['遊び方','helpDetails'],['操作','inputDetails'],['音楽','audioDetails'],['難易度','settingsDetails']]){
  const link=button(title,()=>{
   const details=document.getElementById(id);
   details.open=true;
   const summary=details.querySelector('summary');
   summary.focus({preventScroll:true});
   summary.scrollIntoView({block:'start'});
  },'subtle');
  link.setAttribute('aria-controls',id);
  nav.append(link);
 }
}
