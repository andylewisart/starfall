// Where everything is: places, ground, walls, water, lanterns, kettles and snow stars. The pictures were painted to match.
(function(G){
'use strict';
const TOP=-.30,HY=-40;Object.assign(G,{TOP,HY});
// Places. Each has its own painting, 36 units wide; `own` is the part of the world it draws. Neighbours share a strip that is the same in both.
G.places=[
 {id:'village',art:'village',x0:-13,y1:9,own:[-13,20.3],water:'water-v',fall:[4.0,3.0,7.4,-.2]},
 {id:'falls',art:'falls',x0:17.6,y1:9,own:[20.3,99],water:'water-i',fall:[9,1.24,.22,-3.1]},
 {id:'ember',art:'ember',x0:-13,y1:9+HY,own:[-99,99],water:'water-c',under:true}];
G.hubAlone=23.05;                                                    // the village draws this far until its neighbour has loaded
G.bounds={far:{x0:-13,x1:53.6,y0:-5.4,y1:9},top:{x0:-13,x1:23,y0:-5.4,y1:9,min:-12.55,max:22.5},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.4}};
G.full={max:52.6};
// Water: where it can be stood in, its surface, and how it takes to cold. hot: it steams, and ice does not last on it.
G.pools=[{place:'village',a:7.45,b:12.15,A:7.3,B:12.3,top:TOP,deep:1.0,level:-.86,back:-.55,front:-1.85,wz:.30,hot:1},
 {place:'falls',a:28.95,b:40.98,A:27.2,B:46.8,top:-2.4,deep:1.76,cliff:1,level:-3.64,back:-3.45,front:-5.1,wz:.26},
 {place:'ember',a:-3.05,b:8.9,A:-3.15,B:8.98,top:-2.80+HY,deep:1.35,level:-3.42+HY,back:-3.10+HY,front:-5.35+HY,wz:.12,hot:1}];
const pond=(q,x)=>q.cliff?q.top-q.deep:q.top-q.deep*G.sstep(q.a-.24,q.a+.43,x)*(1-G.sstep(q.b-.4,q.b+.26,x));
// [from, to, height, kind of ground]. You can jump up through every one and stand on its top.
const H=(a,b,y,k)=>[a,b,y+HY,k];
G.ground=[
 // the village
 [-13,7.45,TOP,'snow'],[12.15,27.15,TOP,'snow'],[-12.95,-7.55,4.45,'snow'],[-7.62,-4.02,2.25,'snow'],[4.0,6.75,1.88,'snow'],[5.02,9.62,4.83,'snow'],[14.32,17.08,1.18,'snow'],[17.25,20.70,3.83,'snow'],[20.36,25.75,5.52,'snow'],
 // the falls
 [26.7,28.9,-1.80,'snow'],[29.4,31.85,.66,'snow'],[36.2,38.72,2.48,'snow'],[40.88,43.1,1.30,'snow'],[40.85,53.6,4.78,'snow'],
 // the ember cave
 H(-13,-3.15,-2.80,'dirt'),H(8.98,14.1,-2.80,'dirt'),H(13.85,23,2.82),H(-13,-6.28,2.50),H(-1.75,1.2,2.94),H(3.3,7.5,4.60),H(-5.5,-3.4,-.06)];
// Solid rock: [from, to, bottom, top].
G.rock=[[-20,7.45,-20,-.66],[12.15,27.1,-20,-.66],[27.1,28.9,-20,-2.2],[41.05,70,-20,.6],[43.15,70,.6,4.4],[-20,-3.12,-20+HY,-3.2+HY],[8.95,30,-20+HY,-3.2+HY],[13.95,40,-2.9+HY,2.4+HY]];
G.roofs=[];G.caves=[[-7.4,-4.1,2.0]];                               // dark even without him: under the porch [from, to, below]
// Where he cannot see her: from, to, lowest and highest ground, and where the sign for it hangs.
G.hides=[{id:'porch',a:-7.4,b:-4.1,y0:-.7,y1:1.6,x:-5.6,y:1.0},{id:'arch',a:6.95,b:9.75,y0:-1.7,y1:2.6,x:7.95,y:1.1},{id:'pine',a:19.0,b:23.7,y0:-.7,y1:1.2,x:21.3,y:.95},
 {id:'falls',a:32.6,b:35.9,y0:-5,y1:-2.2,x:34.2,y:-2.5},{id:'nook',a:40.8,b:43.2,y0:.9,y1:3.2,x:42.0,y:2.55},{id:'cabin',a:50.3,b:52.8,y0:4.4,y1:6.6,x:51.5,y:6.1}];
// The one she can reach soonest from where she is.
G.hideFor=(x,y)=>{const iced=G.falls?.on,id=x>39.4&&y>3.4?'cabin':y<-2.6&&x>29?'falls':x>33||(x>31.9&&iced)?'nook':x>29.2&&!iced?'falls':x>13.4?'pine':x>1.4?'arch':'porch';return G.hides.find(h=>h.id===id);};
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.waterIn=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&(y<-20)===(q.level<-20))||null;
G.floaters=[];                                                       // things that move or melt, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(t<=was+.06&&t>best)best=t;}
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world: with nothing below her, the lowest ground here carries her.
  if(best<-900||(y>-20&&best<-20)){let low=999;const top=y>-20;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t>-20===top&&t<low)low=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26&&q.level>-20===top)low=Math.min(low,pond(q,x));return low<900?low:best<-900?was-50:best;}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='grass',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.12&&x<c+.12&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const L=G.zone(y);x=G.clamp(x,L.min,L.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;return x;};
G.roof=(x,y)=>99;
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5)||(G.K.t>=0&&!G.woken&&G.hides.some(h=>x>h.a&&x<h.b&&y>h.y0&&y<h.y1));
G.zone=y=>y<-20?G.bounds.hollow:G.bounds.top;
// Lanterns: x, y, length of rope, standing?, reach of the painted light, place.
G.lampSpots=[
 ...[[-5.8,1.98,.20,false,2.5],[-8.15,4.47,0,true,2.6],[3.15,TOP+.02,0,true,2.6],[9.05,4.85,0,true,2.4],[13.1,TOP+.02,0,true,2.6],[19.9,3.85,0,true,2.6]].map(a=>[...a,'village']),
 ...[[24.0,5.54,0,true,2.6],[26.3,TOP+.02,0,true,2.6],[30.55,.68,0,true,2.4],[37.5,2.50,0,true,2.4],[42.4,4.80,0,true,2.8],[50.0,4.80,0,true,2.8]].map(a=>[...a,'falls']),
 ...[[-12.0,2.52+HY,0,true,2.8],[-4.45,-.04+HY,0,true,2.4],[-.25,2.96+HY,0,true,2.4],[5.4,4.62+HY,0,true,2.6],[9.9,-2.78+HY,0,true,2.6],[15.2,2.84+HY,0,true,2.8]].map(a=>[...a,'ember'])];
G.start={x:-2.9,y:TOP};
// ---- What there is to do -------------------------------------------------------------------------------------------
// The three big kettles. note: how high each one whistles; together they make a chord. wake: how far its warmth reaches. guard: he comes for its fire.
G.kettleSpots=[{id:'one',place:'village',x:.35,y:TOP,note:1,wake:15},{id:'two',place:'falls',x:46.6,y:4.78,note:1.2599,wake:15,ice:1,guard:1},{id:'three',place:'ember',x:18.9,y:2.82+HY,note:1.4983,wake:60}];
G.windows=[[-12.12,1.50,'village'],[-9.55,1.50,'village'],[52.25,6.45,'falls']];
G.well={x:-10.45,y:4.42,w:2.5};G.shaft={x:-8.9,y:-32.6};             // the wide chimney on the roof, and where it comes out below
G.fallsAt={x:34.27,half:1.75,ledge:1.14,a:32.85,b:35.55,x0:31.2,x1:37.4,y0:9,y1:-4.6};    // the big waterfall
G.vents=[{x:-8.9,y0:2.5+HY,y1:12+HY,w:1.45,v:3.6}];                  // warm air up the chimney
G.jetSpots=[[-.45,0],[3.05,2.4],[6.45,4.8]].map(([x,o])=>({x,y:-2.70+HY,every:7.2,off:o}));     // stone cones that puff steam
G.crack={x:12.55,y:-2.8+HY,puffs:[[10.7,-1.2+HY],[12.0,.35+HY],[12.95,1.75+HY]]};      // hot rock: water on it turns to steam
G.starSpots=[[-10.45,7.3],[-5.8,3.7],[-5.8,.6],[2.2,3.4],[5.4,3.2],[7.3,6.3],[9.9,2.5],[10.9,5.4],[15.7,2.5],[14.2,4.5],[18.9,5.2],[23.1,7.1],
 [27.8,-.5],[30.6,2.2],[31.0,-2.5],[34.27,2.7],[34.3,5.6],[37.4,4.0],[39.9,5.4],[42.0,2.5],[39.6,-2.4],[44.0,6.6],[49.4,6.7],
 [-11.6,-1.5+HY],[-4.45,1.4+HY],[-.3,4.4+HY],[1.3,-1.3+HY],[5.4,6.2+HY],[4.8,-.9+HY],[10.9,1.6+HY],[11.4,5.4+HY],[16.4,5.1+HY],[21.6,4.4+HY]];
})(window.W);
