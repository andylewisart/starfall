// Chapter One, the Lantern Vale: where everything is. The pictures were painted to match.
(function(G){
'use strict';
const LOW=-3.02,TOP=-.25,HY=-40,TY=60;Object.assign(G,{LOW,TOP,HY,TY});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. pace: how fast the night climbs. near: how much it holds back at her heels. see: how quick the owl is.
G.MODES={gentle:{away:8,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.25,dive:7.6,rest:5,hint:.45,swing:.7,soft:true},brave:{away:14,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
const land=[
 {id:'hub',art:'hub',x0:-13,y1:9,own:[-13,23.05],water:'water',fall:[3.05,1.1,1.8,-99],light:'painted'},
 {id:'mill',art:'mill',x0:17.6,y1:9,own:[20.3,99],water:'water-e',fall:[-.68,.8,3.3,-2.45],light:'painted'},
 {id:'hollow',art:'hollow',x0:-13,y1:9+HY,own:[-99,22.85],water:'water-h',light:'plain',dim:.55,under:true},
 {id:'pool',art:'pool',x0:17.6,y1:9+HY,own:[22.85,99],water:'water-p',fall:[7.0+HY,1.0,2.4,-3.3+HY],light:'plain',dim:.40,under:true},
 {id:'court',art:'court',x0:-43.6,y1:9,own:[-99,-10.3],water:'water-w',light:'painted'}];
const tree=[
 {id:'troot',art:'troot',y1:TY+13,yo:[-99,TY+12],water:'water-s',dim:.16},
 {id:'theart',art:'theart',y1:TY+27,yo:[TY+12,TY+26],dim:.12},
 {id:'thigh',art:'thigh',y1:TY+41,yo:[TY+26,TY+40],dim:.06},
 {id:'tcrown',art:'tcrown',y1:TY+55,yo:[TY+40,999],dim:0}].map(p=>({x0:-12,w:24,h:16,own:[-99,99],light:'plain',tree:true,...p}));
G.places=[...land,...tree].map(p=>({dim:0,yo:[-99,999],...p}));for(const p of G.places)if(p.id!=='troot'&&!p.tree)p.yo=p.under?[-99,-20]:[-20,30];
const F={x0:-43.6,x1:53.6,y0:-5.4,y1:9};
G.bounds={far:F,top:{x0:-13,x1:23,y0:-5.4,y1:9,min:-12.55,max:22.5},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.2},
 tree:{x0:-11.65,x1:11.65,y0:TY-3,y1:TY+55,min:-10.6,max:10.4},crown:{x0:-11.65,x1:11.65,y0:TY-3,y1:TY+55,min:-11.7,max:11.7}};
G.zone=y=>y<-20?G.bounds.hollow:y<30?G.bounds.top:y<TY+43.6?G.bounds.tree:G.bounds.crown;
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// H: how high Splash's fountain lifts her there.
G.pools=[{place:'hub',a:9.42,b:13.42,A:9.23,B:13.55,top:TOP,deep:.90,level:-.80,back:-.44,front:-1.62,wz:.36,H:4.05},
 {place:'hollow',a:-1.12,b:11.72,A:-1.3,B:11.95,top:-2.85+HY,deep:.95,level:-3.34+HY,back:-2.95+HY,front:-5.35+HY,wz:.18,H:4.6},
 {place:'pool',a:26.95,b:44.6,A:26.7,B:43.3,top:-2.85+HY,deep:1.42,level:-3.75+HY,back:-3.33+HY,front:-5.38+HY,wz:.205,H:5.3},
 {place:'troot',a:-4.75,b:4.7,A:-4.95,B:4.45,top:TY,deep:.98,level:TY-.55,back:TY+.38,front:TY-2.15,wz:.37,H:8.4}];
const pond=(q,x)=>q.top-q.deep*G.sstep(q.a-.24,q.a+.53,x)*(1-G.sstep(q.b-.5,q.b+.26,x));
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
const L=(d,...a)=>a.map(([p,q,y,k])=>[p,q,y+d,k]);
G.ground=[
 // the glade. First of all her window, high in the castle wall
 [-11.15,-8.75,5.10],[-43.6,2.75,LOW,'dirt'],[-3.72,9.3,TOP],[13.55,29.45,TOP],
 [-2.36,2.75,3.20],[3.47,8.22,3.95],[3.25,7.22,1.77],[8.95,10.92,3.05],[12.03,14.13,2.48],[16.15,19.1,1.81],[18.52,20.98,3.78],[20.68,26.2,5.32],[-15.85,-10.85,2.36],[-11.45,-8.88,.77],[-9.55,-7.08,-1.0],[-6.28,-4.60,-1.49],
 // the mill
 [29.45,36.1,-3.42,'stone'],[33.70,36.05,-1.84],[34.5,53.6,TOP],[29.66,31.68,1.23],[32.42,34.72,2.68],[27.55,29.8,6.26],[31.07,33.62,5.36],[35.03,37.32,6.26],[36.82,39.92,1.25],[46.62,51.0,5.23,'wood'],[48.6,52.5,2.74],
 // the castle garden
 [-27.3,-14.9,4.5],[-34.56,-28.4,4.5],[-27.5,-20.6,.80],[-29.6,-27.4,-1.13],[-42.0,-37.72,6.05],[-37.5,-35.25,7.92,'stone'],
 // the hollow and the mirror pool
 ...L(HY,[-13,-1.25,-2.85],[11.85,27.05,-2.85],[14.25,21.8,2.77],[1.55,7.66,3.92],[-2.12,.94,2.24],[-5.68,-2.56,.61],[-13,-9.38,1.52],[28.45,31.2,-1.42,'wood'],[43.0,52.2,2.64]),
 // inside the great tree
 ...L(TY,[-12,-4.75,0,'dirt'],[4.7,12,0,'dirt'],[2.8,8.5,9.62],[-2.5,2.5,11.48],[-8.9,-2.9,13.4],[.3,6.55,21.8],[-9.95,-3.95,24.6],[1.15,7.4,33.7],[-7.45,-1.45,37.3],[.6,5.4,39.85],[-12,1.7,44.42],[4.8,12,44.42],[-10.3,-6.3,46.72],[6.0,10,47.92],[-3.7,1.75,49.4])];
// Solid rock: [from, to, bottom, top].
G.rock=[[2.35,9.25,-20,-.62],[13.6,29.5,-20,-.62],[36.0,70,-20,-.62],[-36.45,-35.3,4.3,7.82],[43.1,70,-60,2.42+HY],[-14,-1.29,-60,-3.22+HY],[11.90,26.79,-60,-3.22+HY],[-13,-4.92,TY-20,TY-.37],[4.89,13,TY-20,TY-.37]];
G.roofs=[[-3.62,2.85,-1.2,-.98]];                                 // [from, to, only below, height]
G.caves=[[-3.1,2.85,-1.3]];                                         // safe from him: [from, to, below]
G.hides=[{x:-.2,y:-1.9}];G.hideFor=(x,y)=>y>-20&&y<30?G.hides.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]:null;
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(was-t<6&&t-was<1.7){const h=Math.min(t,was+.32);if(h>best)best=h;}}
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}return best<-900?was-50:best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='grass',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y);x=G.clamp(x,Z.min,Z.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||from<(a+b)/2?a:b;return x;};
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;for(const [a,b,lo,hi] of G.rock){if(y+.1>=hi||y+h<=lo)continue;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:null};}return best;};
G.roof=(x,y)=>{let r=99;for(const [a,b,u,h] of G.roofs)if(x>a&&x<b&&y<u+.58&&y>u-6)r=Math.min(r,h);return y>30?999:y<-20?9+HY+4:r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5);
// ---- Lanterns: x, y, length of rope, standing?, reach of the painted light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from. Its y is the hook.
const P=(id,d,...a)=>a.map(([x,y,...r])=>[x,y+d,...r,id]);
G.lampSpots=[
 ...P('hub',0,[-7.35,7.75,.45,false,2.6],[7.38,3.62,.35,false,2.2],[8.30,TOP+.02,0,true,2.2],[13.86,TOP+.02,0,true,2.4],[20.1,3.80,0,true,2.8],[-10.05,.79,0,true,2.8]),
 ...P('mill',0,[24.6,5.34,0,true,2.8],[28.8,TOP+.02,0,true,2.6],[38.6,1.27,0,true,2.4],[40.45,TOP+.02,0,true,2.4],[48.55,5.0,.25,false,2.8],[52.0,2.76,0,true,2.4]),
 ...P('court',0,[-20.1,LOW+.03,0,true,2.8],[-31.3,3.55,.35,false,2.8],[-23.4,3.55,.35,false,2.6],[-17.4,1.95,.25,false,2.4],[-34.9,LOW+.03,0,true,2.8],[-41.05,6.07,0,true,2.8]),
 ...P('hollow',HY,[2.75,3.94,0,true,2.6],[-11.9,1.54,0,true,2.6],[13.3,-2.83,0,true,2.6],[21.1,2.79,0,true,2.6],[-5.0,-2.83,0,true,2.6]),
 ...P('pool',HY,[24.2,-2.83,0,true,2.6],[37.2,7.9,1.6,false,2.8],[44.3,2.66,0,true,2.6]),
 ...P('troot',TY,[-6.6,.02,0,true,2.6],[7.9,9.64,0,true,2.6],[-2.0,11.5,0,true,2.4]),
 ...P('theart',TY,[-8.2,13.42,0,true,2.6],[6.0,21.82,0,true,2.6],[-9.3,24.62,0,true,2.6]),
 ...P('thigh',TY,[-4.6,35.5,5.5,false,2.8],[.35,39.2,4.9,false,2.8],[6.8,33.72,0,true,2.6],[-6.9,37.32,0,true,2.6]),
 ...P('tcrown',TY,[3.25,52.2,7.35,false,2.8],[-6.4,44.44,0,true,2.8],[8.6,44.44,0,true,2.6])];
G.start={x:-9.9,y:5.10};
// The way up inside the tree, foothold by foothold.
G.climb=[[5.4,9.62],[0,11.48],[-6.2,13.4],[-6.6,24.6],[4.2,33.7],[-4.4,37.3],[3,39.85],[6.6,44.42]].map(([x,y])=>[x,y+TY]);
// ---- What there is to find and to work ----------------------------------------------------------------------------
G.great={x:-5.05,top:7.75,y:5.4,h:4.2};                                       // the great lantern, hanging from the tree's long branch
// Two wells lead down. Under each the shaft ends in the ceiling: x, height of its mouth.
G.wells=[{x:15.28,y:TOP,w:2.35,place:'hub',sx:4.45,sy:7.2+HY,up:7.4+HY},{x:26.9,y:TOP,w:2.35,place:'mill',sx:26.55,sy:5.9+HY,up:4.2+HY}];
G.wheel={x:44.24,y:3.245,R:2.62,need:3.4,windows:[[42.28,3.70],[46.16,2.32],[45.30,6.12]]};
G.buds=[[-37.55,-.75,-1],[-39.35,1.48,1],[-37.55,3.72,-1]];                         // x, height of the open flower, which wall it grows from
// Cold ember stones. Blaze heats them, and the warm air carries Pip's float: x, foot, top, width, speed.
G.embers=[{id:'e1',place:'hollow',x:.55,y:-3.42+HY,y1:5.6+HY,w:1.15,v:4.3},{id:'e2',place:'hollow',x:10.55,y:-3.42+HY,y1:5.6+HY,w:1.15,v:4.3},{id:'e3',place:'hollow',x:4.45,y:3.92+HY,y1:12+HY,w:1.35,v:3.8},{id:'e4',place:'theart',x:-3.95,y:TY+13.4,y1:TY+26.5,w:1.35,v:4.6}];
G.capAt={x:16.35,y:2.77+HY};                                          // the shy glowcap that keeps the green light
G.gateAt={x:49.0,y:4.4+HY,r:1.62};G.basinAt={x:46.05,y:2.64+HY};G.spoutAt={x:27.35,H:9.9};
G.vaneAt={x:50.35,y:5.23};G.toadAt={x:-8.6,y:-2.85+HY};G.padAt={x:36.1,y:-3.66+HY};
G.doorAt={x:1.75,y:TOP,w:2.75};
G.lightSpots=[{id:'green',place:'hollow',x:16.35,y:4.15+HY,home:.367,c:0x54f08a,lost:[15.28,1.4]},{id:'gold',place:'mill',x:45.30,y:6.12,to:[49.0,6.55],home:.495,c:0xffc04a,lost:[23.5,6.4]},{id:'silver',place:'pool',x:49.0,y:4.25+HY,home:.628,c:0xcfe0ff,lost:[22.5,4.4]}];
// Where the friends play at first, and where they hide later.
G.play={lucky:[-.4,4.75],blaze:[6.4,5.45],splash:[11.45,.05]};G.run={lucky:[1.9,1.0],blaze:[4.6,.75],splash:[17.6,3.1]};
G.lair={blaze:[G.toadAt.x+.15,-2.05+HY],lucky:[50.2,7.72],splash:[36.1,-3.32+HY]};
G.seedSpots=[[-8.0,4.4],[-5.9,1.2],[-1.2,4.4],[5.9,5.2],[9.95,4.3],[13.1,3.75],[11.4,.55],[-.2,-1.9],[20.6,5.0],[23.5,6.6],
 [28.7,7.55],[32.35,6.6],[36.2,7.5],[33.6,3.9],[30.7,2.5],[32.6,-2.3],[38.4,2.6],[48.7,4.1],[51.6,4.0],
 [-13.4,3.6],[-18.2,5.7],[-23.4,5.7],[-24,2.0],[-28.5,.1],[-31.5,5.7],[-38.5,-1.9],[-40.6,7.2],[-39.4,7.35],[-36.3,8.8],
 ...[[-11.2,2.75],[-4.1,1.9],[-.6,3.5],[.55,4.6],[10.55,4.6],[4.4,-2.3],[20.4,4.1],[21.0,-1.7],[29.8,-.2],[34.9,-2.7],[39.4,-2.7],[37.2,3.6],[45.0,4.0],[51.0,4.0]].map(([x,y])=>[x,y+HY]),
 ...[[-9.0,1.4],[0,.9],[5.6,11.0],[0,12.9],[-6.4,14.9],[-3.95,17.6],[-3.95,20.4],[3.4,23.3],[-1.7,25.6],[-7.2,26.1],[-3.2,31.2],[-.8,33.2],[4.3,35.2],[-.4,37.6],[-4.6,38.8],[3.0,41.3],[-8.3,48.2],[8.0,49.4],[-1.0,51.0]].map(([x,y])=>[x,y+TY])];
// Cushions of blossom: [x, height]. The first ones only for a gentle game, the last one always.
G.cushions=[[30.85,-1.95,''],[9.35,TY+33.0,'gentle'],[-1.35,TY+27.7,'gentle'],[-.25,TY+35.55,'gentle'],[3.3,TY+42.15,'gentle'],[-5.0,TY+48.1,'']];
G.foeSpots=[{kind:'owl',place:'mill',x:35.4,y:4.9,a:31.2,b:39.4}];
G.shells=[];G.vents=[];G.kettles=[];
})(window.W);
