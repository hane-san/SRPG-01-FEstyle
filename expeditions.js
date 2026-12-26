// One tile per character. A = sortie castle, N = north castle, S = south castle,
// * = announced arrival. Lowercase terrain and movement are shared with the campaign.
const charts=[
 {
  id:6,title:'07 潮風の港',theme:'harbour',kind:'渡海戦',level:'入門',
  hint:'西の細橋は弓の射程内。東の砂州から騎兵で回り込めます。',
  briefing:'朝市の鐘が鳴る前に、二つの海峡を抜けて北東の灯台へ。西の小島では岸越しに弓を撃てます。東は橋の幅が広く、二隊が並んで進めます。砲撃・増援なし。',
  challenge:'6ターン以内に制圧',captain:'bow',
  rows:[
   '~~~~~~..f..~~',
   '~~.fv.===N=.~',
   '~..====...=.~',
   '~~~+~~~~~.v.~',
   '~.v=.~~~~++~~',
   '~f.=.~~~..=.~',
   '~..=.~~~f.=..',
   '~~.+~~~~~++~~',
   '~..=..~~.==.~',
   '~f.======.f.~',
   '...=..v~~..~~',
   '.v.A...~~~~~~',
   '~.....~~~~~~~',
   '~~...~~~~~~~~',
   '~~~~~~~~~~~~~'
  ],
  forces:[['bow',3,6,'hold'],['sword',2,4,'hold'],['sword',10,5,'advance'],['shield',6,2,'hold'],['mage',10,3,'hold']]
 },{
  id:7,title:'08 陽炎の峡谷',theme:'dunes',kind:'突破戦',level:'中級',
  hint:'後方の一隊を狙う砲撃。赤い予告から離れ、縦列を崩そう。',
  briefing:'枯れた川床を北へ。中央の岩門には重装兵、東の泉には弓隊が待ち構えます。西の街道は遠回りでも広く進めます。T2に最後尾を中心に十字の予告、T3の終わりに着弾。以後3ターンごと。',
  challenge:'味方の離脱なしで制圧',captain:'shield',cannon:true,
  rows:[
   '##..f...v...###',
   '#..===N=====..#',
   '..==..=....=..#',
   '..=.#.=.##.=.f.',
   '#.=.#.=.##.=..v',
   '#.=.##=###.==..',
   '..=..#=##...=..',
   '..=..c==..f.=.f',
   '.v=..#.=.#f.=~~',
   '..=.##.=.##.=~~',
   '..=.##.=.#..=f.',
   '..=.##.=....=..',
   '.==..#.=.##.=..',
   '..====.=..===.#',
   '##...===..v..##',
   '##.f...=..f.###',
   '#.....vA....###',
   '##...........##',
   '###.........###'
  ],
  forces:[['sword',5,13,'advance'],['shield',7,10,'hold'],['bow',12,8,'hold'],['horse',2,5,'defend'],['bow',6,6,'hold'],['mage',4,1,'hold']]
 },{
  id:8,title:'09 雪灯りの砦',theme:'frost',kind:'二正面戦',level:'上級',
  hint:'南城は本陣の南西。旗を先に取るか、守備隊を残して北へ。',
  briefing:'北城を攻める間に本陣を奪われると敗北。南城の隣にT4・T8の終わりに騎兵と軽装兵が来ます。前ターンに予告、行動は到着の翌ターンから。南城に味方が入れば以後の増援を止められます。',
  challenge:'南城と北城を両方制圧',captain:'sword',defend:true,
  rows:[
   '##f..f.....f.##',
   '#..v.====N=.f.#',
   '#....=.f..=...#',
   'f..##=###.=.f..',
   '...##=###.=.v..',
   '.f..==.f..=.f.#',
   '....=.....==..#',
   '#.f.=.###..=..#',
   '##..=.###f.=.ff',
   'ff..===..===..f',
   '.v..f.===.v...#',
   '.....f..=....##',
   '###....=A=...##',
   '###...==.=..f.#',
   'ff...==..=....#',
   '...f.=.##=##..f',
   '.f.===.##=###..',
   '..*=..ff.=..f..',
   '.v.S*=====..v.#',
   'f.....f......##',
   '##..fff...#####'
  ],
  forces:[['sword',4,8,'advance'],['horse',11,6,'defend'],['bow',5,5,'hold'],['shield',10,4,'hold'],['sword',8,2,'defend'],['mage',6,1,'hold'],['bow',5,16,'hold']]
 },{
  id:9,title:'10 宵の水都',theme:'lanterns',kind:'雨中戦',level:'上級',
  hint:'晴れの2手で運河へ。雨の間は砲兵と魔術師を動かさず支援。',
  briefing:'運河沿いの灯が水ににじむ。西は森を抜ける近道、東は雨でも進める石畳。晴・晴・小雨・大雨・小雨の周期。小雨は歩兵−2、騎兵−3。大雨は歩兵−3、騎兵−4。敵味方とも最低1。森へ入るには移動力2が必要です。',
  challenge:'P3の支援を2回以上成功させて制圧',captain:'mage',rain:true,
  rows:[
   '~~.v..f.~~.v.',
   '~..=N===+==..',
   '.f.=..f.~.=.f',
   '~~~+~~~~~~+~~',
   '.v.=.~~..==.v',
   '..f=.~~f.=.f.',
   '.ff=.~~..=.~~',
   'f.===++===.~~',
   '..=f.~~..=.v.',
   '~~+~~~~~~+~~~',
   '.f=.v...f=..f',
   '..f===c===..v',
   '.ff..=..~~.==',
   'f.=..=..~~.=.',
   '~~+~~+~~~~~+~',
   '.v=..==..v.=.',
   '..====.=====.',
   '.f...==A=..f.',
   '...f......v..',
   '~~..v....ff.~'
  ],
  forces:[['sword',5,13,'advance'],['bow',3,11,'hold'],['shield',9,11,'hold'],['horse',11,10,'defend'],['bow',5,7,'hold'],['mage',9,6,'hold'],['shield',3,4,'defend'],['sword',7,2,'hold'],['bow',10,1,'hold']]
 }
];

export function buildExpeditions(enemy){
 return charts.map(({rows,forces,captain,defend,rain,cannon=false,...chart})=>{
  const w=rows[0].length,h=rows.length,spawns=[];
  let camp,goal,south=null;
  const tiles=rows.map((row,y)=>row.replace(/[ANS*]/g,(ch,x)=>{
   if(ch==='*'){spawns.push({x,y});return '=';}
   if(ch==='A')camp={x,y};
   if(ch==='N')goal={x,y};
   if(ch==='S')south={x,y};
   return 'c';
  }));
  const enemies=forces.map((spec,i)=>enemy('watch-'+chart.id+'-'+i,...spec));
  enemies.push(enemy('boss',captain,goal.x,goal.y,'hold'));
  return {...chart,expedition:true,w,h,tiles,camp,goal,base:defend?camp:null,south,spawns,cannon,
   maxWaves:south?2:null,enemies,weatherCycle:rain?['clear','clear','light','heavy','light']:null,
   subtitle:`${chart.kind} / ${w} × ${h} / 味方9・敵${enemies.length}`};
 });
}

// Optional distinctions are derived from the resolved state, never part of the victory check.
export function distinction(s){
 if(s.status!=='victory')return false;
 switch(s.map.theme){
  case 'harbour':return s.turn<=6;
  case 'dunes':return !s.units.some(u=>u.team==='ally'&&!u.alive);
  case 'frost':return s.southTaken;
  case 'lanterns':return s.metrics.supports>=2;
  default:return false;
 }
}
