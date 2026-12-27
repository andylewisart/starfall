// Where everything is, from the dry sea cave at the bottom to the open sky at the top. The pictures were painted to match.
(function(G){
'use strict';
const X=G.XW=24,H=G.YH=16;
// Four paintings, one above the other. Neighbours share two units that are the same in both; yo is the part each one draws.
// dim: how dark it is in there.
G.places=[
 {id:'cave',art:'cave',y1:13,yo:[-99,12],dim:.42},
 {id:'pump',art:'pump',y1:27,yo:[12,26],dim:.26},
 {id:'stair',art:'stair',y1:41,yo:[26,40],dim:.08},
 {id:'top',art:'top',y1:55,yo:[40,99],dim:0,wet:true}].map(p=>({x0:-X/2,own:[-99,99],light:p.wet?'wet':'plain',...p}));
const Z={x0:-12,x1:12,y0:-3,y1:55,min:-11.9,max:11.9};G.bounds={far:Z,top:Z};
G.zone=()=>Z;
G.pools=[];G.coals=null;G.coalAt=()=>false;G.poolAt=()=>null;
// [from, to, height, kind of ground]. You can jump up through every one and stand on its top.
G.ground=[
 // the dry sea cave
 [-12,12,0,'stone'],[-10.3,-8.5,1.95,'stone'],[-6.3,-2.1,3.86,'stone'],[1.0,4.0,2.01,'wood'],[6.4,9.7,4.32,'wood'],[.5,4.2,6.28,'stone'],[-9.8,-5.4,8.31,'stone'],[5.9,9.9,8.31,'stone'],[-2.4,3.3,10.38,'wood'],
 // the pump works
 [3.8,10.3,12.44,'stone'],[-10.3,-3.6,12.44,'stone'],[-10.0,-7.5,14.74,'wood'],[-6.6,-3.9,16.72,'wood'],[-10.0,-7.3,18.43,'wood'],[-4.2,0,19.78,'wood'],[2.95,7.0,20.26,'wood'],[-10.3,-5.4,21.22,'stone'],[7.3,10.3,23.07,'stone'],[3.0,6.4,25.21,'wood'],
 // the stair tower
 [-10.3,-4.4,26.73,'stone'],[-2.4,1.0,27.12,'wood'],[7.2,10.3,26.94,'stone'],[3.6,6.4,29.03,'stone'],[-8.6,-4.6,30.21,'stone'],[7.2,10.3,31.42,'stone'],[1.6,5.6,33.61,'stone'],[7.0,10.3,35.57,'stone'],[-6.6,-2.8,37.34,'stone'],[4.8,8.4,37.72,'stone'],[-5.6,-1.8,39.64,'stone'],[1.4,4.4,39.63,'stone'],
 // the lighthouse
 [-5.7,5.7,41.76,'stone'],[-7.2,7.2,46.9,'stone']];
// Solid rock: [from, to, bottom, top].
G.rock=[[-40,-10.25,-20,40.4],[10.25,40,-20,40.4],[-6.2,-2.2,-20,3.5],[-40,-5.75,40.4,46.4],[5.75,40,40.4,46.4]];
G.walls=[];G.roofs=[];G.caves=[];G.caved=()=>false;
G.floaters=[];                                                       // things that move or melt, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.14&&x<b+.14&&t<=was+.06&&t>best)best=t;for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}return best<-900?(G.flood?.ph==='done'?-50:0):best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.14&&x<c+.14&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k||'stone';};
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{x=G.clamp(x,Z.min,Z.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;return x;};
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;for(const [a,b,lo,hi] of G.rock){if(y+.1>=hi||y+h<=lo)continue;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:null};}return best;};
G.roof=()=>99;
// Lanterns: x, y, length of rope, standing?, reach of the painted light, place. A standing one lights as she passes: she comes back to the last one.
// A hanging one is something to swing from: its y is the hook in the ceiling.
const P=(id,...L)=>L.map(a=>[...a,id]);
G.lampSpots=[
 ...P('cave',[-9.4,.02,0,true,3.0],[-3.0,3.88,0,true,2.8],[8.9,4.32,0,true,2.6],[-7.45,7.9,.9,false,2.6],[-1.7,11.4,1.1,false,2.8]),
 ...P('pump',[9.4,12.44,0,true,2.8],[-9.4,12.44,0,true,2.6],[8.5,20.6,1.2,false,2.8],[5.0,24.75,1.1,false,2.6],[-3.4,19.78,0,true,2.6],[-9.6,21.22,0,true,2.6]),
 ...P('stair',[-9.6,26.73,0,true,2.8],[-1.6,37.0,1.3,false,2.8],[4.9,33.61,0,true,2.8],[.8,41.0,1.3,false,2.8]),
 ...P('top',[-4.6,41.76,0,true,2.8])];
G.start={x:-9.0,y:0};
// ---- What there is to do -------------------------------------------------------------------------------------------
G.tubAt={x:-4.4,y:3.86};G.valveAt={x:7.6,y:1.75,r:1.15};G.sluiceAt={x:9.55,y:1.9,r:1.75};
// Each dragon has a lonely job in here. It leaves it as soon as it sees her.
G.posts={splash:[-4.4,5.0],frost:[7.6,14.0],blaze:[-6.5,23.0],lucky:[-3.4,28.9],pip:[3.3,35.2]};
// Water out of old pipes: x, mouth, foot. Frost turns each into a step.
G.pours=[{x:6.12,y1:20.66,y0:12.4,s:14.5},{x:3.42,y1:20.66,y0:8.2,s:16.3},{x:.80,y1:20.66,y0:10.4,s:18.0}];
G.boilerAt={x:-7.9,y:21.22};                                           // Blaze makes it blow her up through the ceiling
G.hornAt={x:-.7,y:34.6};                                              // Pip fills the shaft with bubbles
// Where the water breaks in: x, height, which way, length.
G.burstsAt=[{x:-10.1,y:6.6,d:1,L:4.2},{x:10.1,y:10.9,d:-1,L:4.0},{x:-10.1,y:15.8,d:1,L:4.6},{x:10.1,y:18.4,d:-1,L:4.4},{x:-10.1,y:24.6,d:1,L:4},{x:10.1,y:29.6,d:-1,L:5},{x:-10.1,y:33.4,d:1,L:5},{x:10.1,y:33.5,d:-1,L:4}];
G.lampAt={x:-2.4,y:49.4};G.seaY=45.2;G.hatch={x:3.0};
G.foeSpots=[];G.shells=[];G.vents=[];
G.starSpots=[[-9.4,3.6],[-7.45,5.4],[-1.4,1.2],[2.5,3.4],[8.0,5.6],[2.3,7.6],[-1.7,8.6],[-7.6,9.7],[8.2,9.7],[.1,11.8],
 [6.1,15.6],[3.6,17.4],[-5.2,18.1],[8.5,17.9],[-2.0,21.1],[5.2,22.5],[-7.9,25.0],[4.7,26.5],
 [-.7,28.6],[8.8,28.6],[-6.6,31.7],[-1.6,33.9],[3.6,31.9],[8.8,37.2],[-.7,37.0],[.8,37.9],[-4.7,38.9],[2.9,41.2]];
})(window.W);
