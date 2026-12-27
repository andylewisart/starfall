// Where everything is: places, ground, walls, water, coals, lanterns, locks, creatures and stars. The pictures were painted to match.
(function(G){
'use strict';
const TOP=-.22,HY=-40;Object.assign(G,{TOP,HY});
// Places. Each has its own painting, 36 units wide; `own` is the part of the world it draws. Neighbours share a strip that is the same in both.
// light: how the picture gets dark. 'painted' has its own dark picture, 'plain' is worked out, 'wet' has a second picture for the day the water comes back.
G.places=[
 {id:'yard',art:'yard',x0:-13,y1:9,own:[-13,20.3],alone:23.05,light:'wet',water:'water-y'},
 {id:'mill',art:'mill',x0:17.6,y1:9,own:[20.3,99],light:'plain',water:'water-m'},
 {id:'kiln',art:'kiln',x0:-13,y1:9+HY,own:[-99,99],light:'painted',water:'water-k',under:true}];
G.bounds={far:{x0:-13,x1:53.6,y0:-5.4,y1:9},top:{x0:-13,x1:23,y0:-5.4,y1:9,min:-12.55,max:22.5},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.4}};
G.full={max:52.9};
// Water: where it can be stood in, its surface, and how it takes to cold.
G.pools=[{place:'mill',a:28.95,b:40.98,A:26.8,B:42,top:-2.4,deep:1.76,cliff:1,level:-3.64,back:-3.45,front:-5.1,wz:.26}];
const pond=(q,x)=>q.cliff?q.top-q.deep:q.top-q.deep*G.sstep(q.a-.24,q.a+.43,x)*(1-G.sstep(q.b-.4,q.b+.26,x));
// The bed of coals: nothing stands on it but what the dragons put there.
G.coals={a:-3.05,b:8.86,y:-3.18+HY};
// [from, to, height, kind of ground]. You can jump up through every one and stand on its top.
const H=(a,b,y,k)=>[a,b,y+HY,k];
G.ground=[
 // the yard
 [-13,19.95,TOP,'stone'],[-13,-7.65,4.50,'stone'],[-7.62,-4.05,2.30,'wood'],[2.55,9.75,5.62,'stone'],[10.8,13.45,2.28,'wood'],[15.2,19.9,3.74,'stone'],[19.8,25.6,5.62,'grass'],
 // the mill
 [25.4,27.4,1.93,'stone'],[25.8,28.5,-.55,'stone'],[26.8,28.86,-1.78,'stone'],[29.25,31.52,.72,'stone'],[36.75,39.05,2.35,'stone'],[39.25,40.85,-1.88,'stone'],[40.8,52.4,1.30,'stone'],[40.6,53.6,4.78,'stone'],
 // the kiln hall
 H(-13,-3.12,-2.72,'stone'),H(8.86,14.2,-2.72,'stone'),H(14.02,23,2.83,'stone'),H(-13,-6.42,2.52,'stone'),H(.62,4.45,1.65,'stone'),H(-5.75,-3.55,.08,'stone')];
// Solid rock: [from, to, bottom, top].
G.rock=[[-20,27.1,-20,-.66],[19.9,25.7,-.66,5.3],[25.7,27.3,-.8,1.6],[27.1,28.9,-20,-2.2],[40.95,70,-20,.9],[52.3,70,.9,4.4],[-20,-3.12,-20+HY,-3.2+HY],[8.86,30,-20+HY,-3.2+HY],[14.2,40,-2.9+HY,2.4+HY]];
// Walls that can go: filled in by the things that own them. {a, b, lo, hi, on}
G.walls=[];
// Undersides: [from, to, height]. Nobody jumps up through these.
G.roofs=[[15.1,19.95,2.62],[41.2,52.5,3.60]];G.caves=[[15.9,19.9,2.7],[41.6,52.4,3.7]];
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.coalAt=(x,y,m=0)=>y<-20&&x>G.coals.a-m&&x<G.coals.b+m;
G.floaters=[];                                                       // things that move or melt, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(t<=was+.06&&t>best)best=t;}
  if(G.coalAt(x,y)&&G.coals.y<=was+.06&&G.coals.y>best)best=G.coals.y;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world: with nothing below her, the lowest ground here carries her.
  if(best<-900||(y>-20&&best<-20)){let low=999;const top=y>-20;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t>-20===top&&t<low)low=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26&&q.level>-20===top)low=Math.min(low,pond(q,x));if(!top&&G.coalAt(x,y))low=Math.min(low,G.coals.y);return low<900?low:best<-900?was-50:best;}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.12&&x<c+.12&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k||(G.coalAt(x,y)&&Math.abs(y-G.coals.y)<.3?'coal':'stone');};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const L=G.zone(y);x=G.clamp(x,L.min,L.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
// The first solid face something of this size runs into between two points, or null: {x, wall}.
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;const t=(a,b,lo,hi,w)=>{if(y+.1>=hi||y+h<=lo)return;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:w};};for(const [a,b,lo,hi] of G.rock)t(a,b,lo,hi,null);for(const w of G.walls)if(w.on)t(w.a,w.b,w.lo(),w.hi(),w);return best;};
G.roof=(x,y)=>{let r=99;for(const [a,b,h] of G.roofs)if(x>a-.1&&x<b+.1&&y+.4<h&&h<r)r=h;return y<-20?Math.min(r,99):r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-4);
G.zone=y=>y<-20?G.bounds.hollow:G.bounds.top;
// Lanterns: x, y, length of rope, standing?, reach of the painted light, place. A standing one lights as she walks past: she comes back to the last one.
G.lampSpots=[
 ...[[-1.6,TOP+.02,0,true,2.6],[-10.6+.0,4.52,0,true,2.4],[9.9,TOP+.02,0,true,2.6],[18.3,3.76,0,true,2.4]].map(a=>[...a,'yard']),
 ...[[24.4,5.64,0,true,2.6],[29.75,.74,0,true,2.4],[38.5,2.37,0,true,2.4],[43.4,4.80,0,true,2.6],[49.3,4.80,0,true,2.6]].map(a=>[...a,'mill']),
 ...[[-12.0,2.54+HY,0,true,2.8],[-4.3,-2.70+HY,0,true,2.6],[1.15,1.67+HY,0,true,2.4],[9.6,-2.70+HY,0,true,2.6],[14.75,2.85+HY,0,true,2.8]].map(a=>[...a,'kiln'])];
G.start={x:-2.9,y:TOP};
// ---- What there is to do -------------------------------------------------------------------------------------------
// The three chains. A chain that glows hot breaks when Frost breathes on it.
G.chainSpots=[{id:'one',place:'yard',x:18.75,y:TOP,h:2.62},{id:'two',place:'mill',x:50.72,y:1.30,h:2.27,wet:1},{id:'three',place:'kiln',x:16.75,y:2.83+HY,h:3.5,thick:1}];
G.gateAt={x:6.155,w:4.36,top:4.44,x0:4.0,x1:8.31,y0:-.26};                              // the king's door
G.crackWall={x:16.05,w:.95,y:TOP,h:2.78};                             // the bricks the beetle can bring down
G.wheelAt={x:34.13,y:-1.29,r:2.5};G.grateAt={x:42.62,w:.56,y:1.27,h:2.5,top:3.62};
G.spout={x:50.75,y0:3.16,y1:1.30};                                      // water that runs over the second chain
G.kilnAt={x:19.55,y:2.80+HY,s:4.9,mx:19.72,my:3.88+HY,hx:17.45,hy:4.12+HY};
G.well={x:-10.45,y:4.46,w:2.5};G.shaft={x:-8.9,y:-32.6};               // the wide chimney on the roof, and where it comes out below
G.vents=[{x:-8.9,y0:2.6+HY,y1:12+HY,w:1.45,v:3.6}];                    // warm air up the chimney
// The king's creatures. a, b: how far each one goes.
G.foeSpots=[{kind:'beetle',place:'yard',x:11.4,y:TOP,a:10.2,b:13.2},{kind:'owl',place:'mill',x:33.5,y:4.9,a:29.6,b:39.2},{kind:'beetle',place:'mill',x:47.5,y:1.30,a:44.4,b:49.0},{kind:'owl',place:'mill',x:47.6,y:7.7,a:44.0,b:51.2},
 ...[0,1].map(i=>({kind:'cinder',place:'kiln',x:3+i,y:-3.2+HY,n:i})),...[[19.0,7.2],[20.6,6.5],[18.0,6.3]].map(([x,y],i)=>({kind:'moth',place:'kiln',x,y:y+HY,n:i}))];
G.starSpots=[[-10.45,7.3],[-11.9,.9],[-5.8,3.8],[.4,3.6],[6.15,7.2],[12.1,4.2],[15.3,1.1],[17.6,5.6],[22.9,7.4],
 [26.4,3.3],[28.0,-.4],[30.4,2.5],[34.13,3.2],[36.0,-2.4],[38.3,4.2],[42.4,6.5],[46.0,2.9],[49.4,8.0],
 [-11.6,-1.5+HY],[-4.6,1.6+HY],[2.5,3.6+HY],[2.5,-.6+HY],[7.0,.9+HY],[11.4,-1.4+HY],[11.0,3.4+HY],[21.9,4.6+HY]];
G.shells=[];
})(window.W);
