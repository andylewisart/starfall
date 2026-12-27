// Where everything is: places, ground, walls, water, lanterns, lights and seeds. The pictures were painted to match.
(function(G){
'use strict';
const LOW=-3.02,TOP=-.25,HY=-40;Object.assign(G,{LOW,TOP,HY});
// Places. Each has its own painting, 36 units wide; `own` is the part of the world it draws. Neighbours share a strip that is the same in both.
G.places=[
 {id:'hub',art:'hub',x0:-13,y1:9,own:[-13,23.05],water:'water',fall:[3.05,1.1,1.8,-99]},
 {id:'court',art:'court',x0:-43.6,y1:9,own:[-99,-10.3],water:'water-w'},
 {id:'mill',art:'mill',x0:17.6,y1:9,own:[20.3,99],water:'water-e',fall:[-.68,.8,3.3,-2.45]},
 {id:'hollow',art:'hollow',x0:-13,y1:9+HY,own:[-99,99],water:'water-h',under:true}];
G.bounds={far:{x0:-43.6,x1:53.6,y0:-5.4,y1:9},top:{x0:-13,x1:23,y0:-5.4,y1:9,min:-12.55,max:22.5},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.2}};
G.full={min:-42.7,max:52.3};                                          // once the neighbours have loaded
G.pools=[{place:'hub',a:9.42,b:13.42,A:9.23,B:13.55,top:TOP,deep:.90,level:-.80,back:-.44,front:-1.62,wz:.36},
 {place:'hollow',a:-1.12,b:11.72,A:-1.3,B:11.95,top:-2.85+HY,deep:.95,level:-3.34+HY,back:-2.95+HY,front:-5.35+HY,wz:.18}];
const pond=(q,x)=>q.top-q.deep*G.sstep(q.a-.24,q.a+.53,x)*(1-G.sstep(q.b-.5,q.b+.26,x));
// [from, to, height, kind of ground]. You can jump up through every one and stand on its top.
const H=(a,b,y,k)=>[a,b,y+HY,k];
G.ground=[
 // the glade
 [-43.6,2.75,LOW,'dirt'],[-3.72,9.3,TOP],[13.55,29.45,TOP],
 [-2.36,2.75,3.20],[3.47,8.22,3.95],[3.25,7.22,1.77],[8.95,10.92,3.05],[12.03,14.13,2.48],[16.15,19.1,1.81],[18.52,20.98,3.78],[20.68,26.2,5.32],[-15.85,-10.85,2.36],[-11.45,-8.88,.77],[-9.55,-7.08,-1.0],[-6.28,-4.60,-1.49],
 // the mill
 [29.45,36.1,-3.42,'stone'],[33.70,36.05,-1.84],[34.5,53.6,TOP],[29.66,31.68,1.23],[32.42,34.72,2.68],[27.55,29.8,6.26],[31.07,33.62,5.36],[35.03,37.32,6.26],[36.82,39.92,1.25],[46.62,51.0,5.23,'wood'],[48.6,52.5,2.74],
 // the castle garden
 [-27.3,-14.9,4.5],[-34.56,-28.4,4.5],[-27.5,-20.6,.80],[-29.6,-27.4,-1.13],[-42.0,-37.72,6.05],[-37.5,-35.25,7.92,'stone'],
 // under the tree
 H(-13,-1.25,-2.85),H(11.85,23,-2.85),H(14.25,21.8,2.77),H(1.55,7.66,3.92),H(-2.12,.94,2.24),H(-5.68,-2.56,.61),H(-13,-9.38,1.52)];
// Solid rock: [from, to, bottom, top].
G.rock=[[2.35,9.2,-20,-.62],[13.7,29.5,-20,-.62],[36.0,70,-20,-.62],[-36.45,-35.3,4.3,7.82]];
G.roofs=[[-3.62,2.85,-1.2,-.98]];                                 // [from, to, only below, height]
G.caves=[[-3.1,2.85,-1.3]];                                         // safe from him: [from, to, below]
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(t<=was+.06&&t>best)best=t;}
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}return best<-900?was-50:best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='grass',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.12&&x<c+.12&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const L=G.zone(y);x=G.clamp(x,L.min,L.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||from<(a+b)/2?a:b;return x;};
G.roof=(x,y)=>{let r=99;for(const [a,b,u,h] of G.roofs)if(x>a&&x<b&&y<u+.58&&y>u-6)r=Math.min(r,h);return r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5);
G.zone=y=>y<-20?G.bounds.hollow:G.bounds.top;
// Lanterns: x, y, length of rope, standing?, reach of the painted light, place.
G.lampSpots=[
 ...[[-1.02,2.86,.24,false,2.3],[7.38,3.62,.42,false,2.2],[-.15,-.93,.10,false,2.7],[8.30,TOP+.02,0,true,2.2],[13.86,TOP+.02,0,true,2.4],[20.1,3.80,0,true,2.8],[-10.05,.79,0,true,2.8]].map(a=>[...a,'hub']),
 ...[[24.6,5.34,0,true,2.8],[28.6,TOP+.02,0,true,2.6],[38.6,1.27,0,true,2.4],[40.45,TOP+.02,0,true,2.4],[48.55,5.0,.25,false,2.8],[50.35,2.76,0,true,2.4]].map(a=>[...a,'mill']),
 ...[[-20.1,LOW+.03,0,true,2.8],[-31.3,3.55,.35,false,2.8],[-23.4,3.55,.35,false,2.6],[-17.4,1.95,.25,false,2.4],[-34.9,LOW+.03,0,true,2.8],[-41.05,6.07,0,true,2.8]].map(a=>[...a,'court']),
 ...[[2.75,3.94+HY,0,true,2.6],[-4.1,.63+HY,0,true,2.6],[-11.9,1.54+HY,0,true,2.6],[13.3,-2.83+HY,0,true,2.6],[21.1,2.79+HY,0,true,2.6],[-8.2,-2.83+HY,0,true,2.6]].map(a=>[...a,'hollow'])];
G.start={x:1.2,y:TOP};
// ---- What there is to find and to work ----------------------------------------------------------------------------
G.great={x:-5.05,top:7.75,y:5.4,h:4.2};                                       // the great lantern, hanging from the tree's long branch
G.well={x:15.28,y:TOP,w:2.35};G.shaft={x:4.45,y:-31.5};
G.wheel={x:44.24,y:3.245,R:2.62,need:4.2,windows:[[42.28,3.70],[46.16,2.32],[45.30,6.12]]};
G.buds=[[-37.55,-.75,-1],[-39.35,1.48,1],[-37.55,3.72,-1]];                         // x, height of the open flower, which wall it grows from
G.vents=[{x:.55,y0:-3.4+HY,y1:5.6+HY,w:1.05,v:4.3},{x:10.55,y0:-3.4+HY,y1:5.4+HY,w:1.05,v:4.3},{x:4.45,y0:3.9+HY,y1:12+HY,w:1.35,v:3.4}];
G.lightSpots=[{id:'green',place:'hollow',x:18.85,y:3.95+HY,home:.367,c:0x54f08a},{id:'gold',place:'mill',x:45.30,y:6.12,to:[49.2,6.45],home:.495,c:0xffc04a},{id:'silver',place:'court',x:-40.0,y:7.15,home:.628,c:0xcfe0ff}];
G.seedSpots=[[-1.2,4.4],[5.9,5.2],[9.95,4.3],[13.1,3.75],[11.4,.55],[-.2,-1.9],[-5.4,-.4],[23.5,6.6],
 [28.7,7.55],[32.35,6.6],[36.2,7.5],[33.6,3.9],[30.7,2.5],[32.6,-2.3],[38.4,2.6],[50.6,3.95],[44.2,7.35],
 [-13.4,3.6],[-18.2,5.7],[-23.4,5.7],[-24,2.0],[-23.6,-.15],[-28.5,.1],[-31.5,5.7],[-38.5,-1.9],[-36.3,9.15-.35],
 [-11.2,2.75+HY],[-4.1,1.9+HY],[-.6,3.5+HY],[.55,5.0+HY],[10.55,4.9+HY],[5.4,-2.3+HY],[21.0,-1.6+HY],[-11.4,-1.7+HY]];
})(window.W);
