// Chapter Two, Snowbell Peak: where everything is. The pictures were painted to match.
(function(G){
'use strict';
const TOP=-.30,HY=-40,TY=60,RY=160;Object.assign(G,{LOW:TOP,TOP,HY,TY,RY});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick the owl is. gust: how long a fire lasts in the wind. slide: how fast the avalanche is. hold: how much longer ice lasts.
G.MODES={gentle:{away:8,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.25,dive:7.6,rest:5,hint:.45,swing:.7,gust:7,slide:.80,ice:1.5,soft:true},brave:{away:14,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4,gust:3.8,slide:1,ice:1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
const land=[
 {id:'square',art:'square',x0:-43.6,y1:9,own:[-99,-7.6],water:'water-q',light:'plain',dim:0},
 {id:'village',art:'village',x0:-13,y1:9,own:[-10.3,23],water:'water-v',fall:[4.0,3.0,7.4,-.2],light:'painted'},
 {id:'falls',art:'falls',x0:17.6,y1:9,own:[20.3,99],water:'water-i',fall:[9,1.24,.22,-3.1],light:'painted'},
 {id:'ember',art:'ember',x0:-13,y1:9+HY,own:[-99,99],water:'water-c',light:'painted',dim:.84,under:true}];
const cold=[
 {id:'clow',art:'coldlow',y1:TY+13,yo:[-99,TY+12],water:'water-hot'},
 {id:'cmid',art:'coldmid',y1:TY+27,yo:[TY+12,TY+26]},
 {id:'ctop',art:'coldtop',y1:TY+41,yo:[TY+26,TY+60]}].map(p=>({x0:-12,w:24,h:16,own:[-99,99],light:'plain',cold:true,...p}));
G.places=[...land,...cold].map(p=>({dim:0,yo:[-99,999],...p}));for(const p of G.places)if(!p.cold)p.yo=p.under?[-99,-20]:[-20,30];
const F={x0:-43.6,x1:53.6,y0:-5.4,y1:9};
G.bounds={far:F,top:{x0:-43.6,x1:-7.6,y0:-5.4,y1:9,min:-43.2,max:-8.4},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.4},
 cold:{x0:-11.65,x1:11.65,y0:TY-3,y1:TY+41,min:-11.3,max:11.3},ride:{x0:-40,x1:9999,y0:RY-9999,y1:RY+60,min:-40,max:9999}};
G.zone=y=>G.ride?.on?G.bounds.ride:y<-20?G.bounds.hollow:y<30?G.bounds.top:G.bounds.cold;
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// H: how high Splash's fountain lifts her there.
G.pools=[{place:'square',a:-28.72,b:-26.48,A:-28.85,B:-26.3,top:TOP,deep:1.32,level:-1.18,back:-1.02,front:-2.3,wz:.30,H:4.4},
 {place:'village',a:7.45,b:12.15,A:7.3,B:12.3,top:TOP,deep:1.0,level:-.86,back:-.55,front:-1.85,wz:.30,H:4.6,hot:true},
 {place:'falls',a:28.95,b:40.98,A:27.2,B:46.8,top:-2.4,deep:1.76,cliff:true,level:-3.64,back:-3.45,front:-5.1,wz:.26,H:5.6},
 {place:'ember',a:-3.05,b:8.9,A:-3.15,B:8.98,top:-2.80+HY,deep:1.35,level:-3.42+HY,back:-3.10+HY,front:-5.35+HY,wz:.12,H:5.4,hot:true},
 {place:'clow',a:3.80,b:9.72,A:3.68,B:9.80,top:TY+.80,deep:1.12,level:TY+.22,back:TY+.70,front:TY-1.45,wz:.20,H:5.6,hot:true}];
const pond=(q,x)=>q.cliff?q.top-q.deep:q.top-q.deep*G.sstep(q.a-.24,q.a+.45,x)*(1-G.sstep(q.b-.42,q.b+.26,x));
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
const L=(d,...a)=>a.map(([p,q,y,k])=>[p,q,y+d,k]),S=a=>a.map(([p,q,y,k])=>[p,q,y,k||'snow']);
G.ground=[
 // the square: the station's deck, the street, the bakery's roof, the great hall
 [-43.6,-38.4,1.55,'snow'],[-43.6,-28.85,TOP,'stone'],[-26.35,-13,TOP,'stone'],[-37.7,-31.0,4.5,'snow'],[-24.55,-22.4,1.6,'wood'],[-21.15,-17.17,3.42,'wood'],[-25.0,-21.5,5.86,'wood'],[-14.2,-7.55,4.44,'snow'],
 // the village and the great waterfall
 ...S([[-13,7.45,TOP],[12.15,27.15,TOP],[-7.62,-4.02,2.25],[4.0,6.75,1.88],[5.02,9.62,4.83],[14.32,17.08,1.18],[17.25,20.70,3.83],[20.36,25.75,5.52],
  [26.7,28.9,-1.80],[29.4,31.85,.66],[36.2,38.72,2.48],[40.88,43.1,1.30],[40.85,53.6,4.78]]),
 // the ember cave
 ...L(HY,[-13,-3.15,-2.80,'dirt'],[8.98,14.1,-2.80,'dirt'],[13.85,23,2.82],[-13,-6.28,2.50],[-1.75,1.2,2.94],[3.3,7.5,4.60],[-5.5,-3.4,-.06]),
 // the cold side, from the foot to the summit
 ...L(TY,[-12,3.62,.76,'snow'],[9.98,12,.88,'snow'],[-12,-9.3,5.05,'snow'],[-8.3,-4.95,3.2,'snow'],[-7.48,-2.0,5.40,'snow'],[.4,4.2,5.10],[-12,-7.95,12.71,'snow'],[-5.93,-1.9,12.74,'snow'],[-1.9,11.2,12.74],[8.62,11.45,16.95],[-6.17,-1.9,20.52,'snow'],[-1.9,4.43,20.52],[-12,-9.98,34.5,'snow'],[-7.95,12,34.24,'snow'])];
// Solid rock: [from, to, bottom, top].
G.rock=[[-60,-28.95,-20,-.66],[-26.25,7.45,-20,-.66],[12.15,27.1,-20,-.66],[27.1,28.9,-20,-2.2],[41.05,70,-20,.6],[43.15,70,.6,4.4],
 [-20,-3.12,-20+HY,-3.2+HY],[8.95,30,-20+HY,-3.2+HY],[13.95,40,-2.9+HY,2.4+HY],
 [-20,3.66,TY-20,TY+.36],[9.94,20,TY-20,TY+.46],[-1.95,.45,TY+3.95,TY+8.4],[-2.75,.45,TY+8.4,TY+12.55],[-1.95,.45,TY+15.75,TY+20.35],[-2.6,.45,TY+23.3,TY+31.2],[-7.95,20,TY+31.3,TY+34.1],[-20,-9.98,TY+30.8,TY+34.3]];
G.roofs=[[-2.1,.6,TY+3.9,TY+3.92],[-2.1,.6,TY+15.7,TY+15.77],[-2.1,.6,TY+23.2,TY+23.27],[.5,12,TY+11.6,TY+11.52]];   // [from, to, only below, how high her head gets]
G.caves=[];G.hides=[];G.hideFor=()=>null;
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{if(G.ride?.on)return G.rideFloor(x);let best=-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(was-t<6&&t-was<(q.cliff?.06:1.7)){const h=Math.min(t,was+.32);if(h>best)best=h;}}
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world.
  if(best<-900||(y>-20&&best<-20)||(y>30&&best<30)){let low=999;const part=y<-20?0:y<30?1:2,of=t=>t<-20?0:t<30?1:2;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&of(t)===part&&t<low)low=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26&&of(q.level)===part)low=Math.min(low,pond(q,x));return low<900?low:was-50;}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='grass',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{if(G.ride?.on)return x;const Z=G.zone(y);x=G.clamp(x,Z.min,Z.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;return x;};
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;for(const [a,b,lo,hi] of G.rock){if(y+.1>=hi||y+h<=lo)continue;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:null};}return best;};
G.roof=(x,y)=>{if(G.ride?.on)return 1e6;let r=99;for(const [a,b,u,h] of G.roofs)if(x>a&&x<b&&y<u+.58&&y>u-6)r=Math.min(r,h);return y>30?(r<99?r:999):y<-20?9+HY+4:r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5);
// ---- Lanterns: x, y, length of rope, standing?, reach of the painted light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from. Its y is the hook.
const P=(id,d,...a)=>a.map(([x,y,...r])=>[x,y+d,...r,id]);
G.lampSpots=[
 ...P('square',0,[-39.1,1.57,0,true,2.6],[-31.6,TOP+.02,0,true,2.4],[-25.5,TOP+.02,0,true,2.4],[-19.4,7.35,1.15,false,2.6]),
 ...P('village',0,[-8.3,4.46,0,true,2.6],[-3.3,TOP+.02,0,true,2.6],[9.05,4.85,0,true,2.6],[13.1,TOP+.02,0,true,2.6],[20.2,3.85,0,true,2.4]),
 ...P('falls',0,[24.0,5.54,0,true,2.8],[26.3,TOP+.02,0,true,2.4],[30.55,.68,0,true,2.4],[37.5,2.50,0,true,2.4],[42.4,4.80,0,true,2.6],[50.0,4.80,0,true,2.8]),
 ...P('ember',HY,[-12.0,2.52,0,true,2.6],[-4.1,7.75,1.7,false,2.6],[-.25,2.96,0,true,2.4],[6.95,4.62,0,true,2.4],[10.75,8.0,1.35,false,2.8],[9.7,-2.78,0,true,2.6],[15.0,2.84,0,true,2.6]),
 ...P('clow',TY,[-8.9,.78,0,true,2.4],[-6.9,5.42,0,true,2.4],[1.9,.78,0,true,2.4],[3.7,5.12,0,true,2.2]),
 ...P('cmid',TY,[-11.2,12.73,0,true,2.4],[-5.2,12.76,0,true,2.4],[1.0,12.76,0,true,2.2],[11.0,16.97,0,true,2.4],[1.3,20.54,0,true,2.2],[-5.7,20.54,0,true,2.2]),
 ...P('ctop',TY,[-3.4,34.26,0,true,2.6],[4.55,34.26,0,true,2.8])];
G.start={x:-41.6,y:1.55};G.climb=[];
// ---- What there is to find and to work ----------------------------------------------------------------------------
// Three great kettles: when they whistle, it snows. ice: frozen over. lid: its lid is missing. wind: the wind blows its fire out.
G.kettleSpots=[{id:'one',place:'village',x:.35,y:TOP,note:1,wake:19},{id:'two',place:'ember',x:18.9,y:2.82+HY,note:1.2599,wake:16,lid:true},{id:'three',place:'ctop',x:.6,y:34.24+TY,note:1.4983,wake:18,ice:true,wind:true}];
G.windows=[[-12.12,1.50,'village'],[-9.55,1.50,'village'],[52.25,6.45,'falls']];
// Steam that comes out of the mountain by itself. puffs: [x, y, size]; Frost turns them into steps.
G.jetSpots=[{id:'horn',place:'square',x:-29.85,y:1.18,every:6.4,off:1.2,puffs:[[-29.86,1.42,1],[-30.5,3.02,1.05]]},
 {id:'pipe',place:'village',x:17.55,y:.55,every:6.8,off:3.0,puffs:[[16.75,2.42,1]]},
 {id:'c1',place:'ember',x:-.45,y:-2.70+HY,every:7.2,off:0},{id:'c2',place:'ember',x:3.05,y:-2.70+HY,every:7.2,off:2.4},{id:'c3',place:'ember',x:6.45,y:-2.70+HY,every:7.2,off:4.8},
 {id:'hole',place:'clow',x:-1.9,y:7.35+TY,every:6.2,off:0,shut:true,puffs:[[-3.35,7.45+TY,1.05],[-4.95,9.25+TY,1.05],[-6.55,10.95+TY,1.1]]}];
G.crack={place:'ember',x:12.55,y:-2.8+HY,puffs:[[10.7,-1.2],[12.0,.35],[12.95,1.75]].map(([x,y])=>[x,y+HY])};
G.stones={place:'cmid',x:8.2,y:13.25+TY,a:6.2,b:10.26,puffs:[[6.2,14.55],[7.55,16.0]].map(([x,y])=>[x,y+TY]),more:[[7.0,18.75+TY]]};
G.fallsAt={x:34.27,half:1.75,ledge:1.14,a:32.85,b:35.55,x0:31.2,x1:37.4,y0:9,y1:-4.6};
// The chimney leads down to the warm cave, and its warm air up again.
G.well={x:-10.45,y:4.42,w:2.5};G.shaft={x:-8.9,y:7.4+HY};G.vents=[{x:-8.9,y0:2.5+HY,y1:12+HY,w:1.45,v:3.8}];
// Where the five are.
G.globeAt={x:-23.75,y:5.84,w:1.40};G.snowmanAt={x:-34.4,y:4.46,w:1.85};G.lidAt={x:4.75,y:4.58+HY,w:2.15};G.ballAt={x:18.55,y:3.83,r:.80};G.kidsAt={x:-35.2,y:TOP};
G.lair={frost:[-23.75,6.72],lucky:[-34.4,6.3],blaze:[4.75,5.1+HY],pip:[18.55,4.6],splash:[34.27,2.0]};
// The cable cabin: it runs on steam. Where it waits at each end.
G.cabinAt={a:{x:-40.9,y:1.62},b:{x:-10.75,y:TY+.80}};
G.plugAt={x:-.69,y:7.24+TY,w:2.72};G.wheelAt={x:-3.15,y:24.35+TY,w:2.5};G.liftAt={x:-8.96,y0:20.62+TY,y1:34.32+TY,half:.95};
const all=(d,a)=>a.map(([x,y])=>[x,y+d]);
G.seedSpots=[[-37.0,.9],[-33.0,5.6],[-36.6,5.6],[-30.2,4.6],[-27.6,1.6],[-23.5,2.9],[-19.2,1.0],[-18.2,4.6],[-15.6,3.2],[-13.2,5.6],
 [-10.45,7.3],[-5.8,3.7],[-5.8,.6],[2.2,3.4],[5.4,3.2],[7.3,6.3],[9.9,2.5],[10.9,5.4],[15.7,2.5],[14.2,4.5],[18.9,5.6],[23.1,7.1],[27.8,-.5],[30.6,2.2],[31.0,-2.5],[34.27,2.7],[34.3,5.6],[37.4,4.0],[39.9,5.4],[42.0,2.5],[39.6,-2.4],[44.0,6.6],[49.4,6.7],[52.6,5.9],
 ...all(HY,[[-11.6,-1.5],[-4.45,1.4],[-.3,4.4],[1.3,-1.3],[5.4,6.6],[4.8,-.9],[10.9,1.6],[11.4,5.4],[16.4,5.1],[21.6,4.4]]),
 ...all(TY,[[-6.6,4.4],[-10.7,6.2],[-3.2,6.6],[-1.0,1.9],[2.2,6.3],[6.7,1.9],[-5.0,10.6],[-9.6,14.0],[-.8,13.9],[4.6,14.2],[10.2,18.3],[2.6,21.8],[-.9,21.7],[-10.9,35.8],[-8.96,29.0],[-3.6,35.6],[9.0,35.6]])];
G.cushions=[];
G.foeSpots=[{kind:'sweep',place:'square',x:-18,y:TOP,a:-20.6,b:-14.9},{kind:'owl',place:'falls',x:46,y:7.0,a:43.4,b:49.2},{kind:'cinder',place:'cmid',x:3.9,y:12.74+TY,a:2.2,b:5.7}];
G.shells=[];G.kettles=[];
// Every corner is drawn once behind the curtain, so that nothing stops when she gets there.
G.visit=[[-40,3],[-30,3],[-20,3],[-12,3]];
// Names other parts of the engine ask for.
G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];
})(window.W);
