// Chapter Three, Silvercurrent: where everything is. The pictures were painted to match.
(function(G){
'use strict';
const TOP=-.42,HY=-40,TY=60;Object.assign(G,{LOW:TOP,TOP,HY,TY});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick the owl is. pace, near, far: how fast the sea climbs. ram: how fast the beetle runs. moth: how long the furnace stands the moths. hot: how long a chain glows. hold: how much longer ice lasts.
G.MODES={gentle:{away:8,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.25,dive:7.6,rest:5,hint:.45,swing:.7,ice:1.6,ram:.68,moth:4,hot:2.3,soft:true},brave:{away:14,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4,ice:1,ram:1,moth:1,hot:1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
// Three storeys: roofs and towers above, the harbour, and the caves under the sand.
const UPR=7.65,LOWR=-4.5,row=(yo,a)=>a.map(p=>({yo,...p}));
const land=[
 ...row([LOWR,UPR],[{id:'town',art:'town',x0:-74.2,own:[-99,-40.9]},{id:'pier',art:'pier',x0:-43.6,own:[-40.9,-10.3],yo:[LOWR,30]},{id:'bed',art:'bed',x0:-13,own:[-10.3,20.3],yo:[LOWR,UPR]},{id:'mill',art:'mill',x0:17.6,own:[20.3,50.9],water:'water-m'},{id:'rock',art:'rock',x0:48.2,own:[50.9,99]}]).map(p=>({y1:9,row:0,...p})),
 ...row([UPR,30],[{id:'hill',art:'hill',x0:-74.2,own:[-99,-38.25]},{id:'bedup',art:'bedup',x0:-13,own:[-10.3,20.3]},{id:'millup',art:'millup',x0:17.6,own:[20.3,50.9]},{id:'light',art:'light',x0:48.2,own:[50.9,99]}]).map(p=>({y1:21.6,row:1,...p})),
 ...row([-20,LOWR],[{id:'reef',art:'reef',x0:-43.6,own:[-99,-10.3]},{id:'deep',art:'deep',x0:-13,own:[-10.3,99]}]).map(p=>({y1:-3.6,row:-1,light:'painted',dim:.80,low:true,...p})),
 {id:'kiln',art:'kiln',x0:-13,y1:9+HY,own:[-99,99],yo:[-99,-20],water:'water-k',light:'painted',dim:.80,under:true}].map(p=>({light:'plain',...p}));
const tower=[
 {id:'cave',art:'cave',y1:TY+13,yo:[-99,TY+12],dim:.30},
 {id:'pump',art:'pump',y1:TY+27,yo:[TY+12,TY+26],dim:.20},
 {id:'stair',art:'stair',y1:TY+41,yo:[TY+26,TY+40],dim:.08},
 {id:'top',art:'top',y1:TY+55,yo:[TY+40,TY+99],dim:0}].map(p=>({x0:-12,w:24,h:16,own:[-99,99],light:'plain',cold:true,tower:true,...p}));
const by=id=>land.find(p=>p.id===id);
// In the order in which they arrive: the first two before play begins.
G.places=[...['town','hill','pier','bed','bedup','reef','deep','mill','millup','rock','light','kiln'].map(by),...tower].map(p=>({dim:0,yo:[-99,999],...p}));
const F={x0:-74.2,x1:84.2,y0:-4.45,y1:21.6};
G.bounds={far:F,top:{...F,x1:-40.9,min:-73.6,max:-41.5},low:{x0:-43.6,x1:23,y0:-18,y1:-1.0,min:-43.0,max:22.5},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.4},
 tower:{x0:-12,x1:12,y0:TY-3,y1:TY+55,min:-11.9,max:11.9}};
// ---- The sea of the harbour. k: how far it is in. It lies on both sides of the king's reservoir. ----
const sea=G.sea={a:-36.6,b:19.35,y:2.55,k:0,in:false,parts:[[-36.6,19.35],[57.02,84.3]],show:[[-42.98,19.35],[57.02,84.3]]};
sea.at=x=>sea.parts.find(([a,b])=>x>a&&x<b);
// The two ways through the sand: the great plughole under the crane, and the drain by the fish stall.
G.hole={a:-25.05,b:-22.2,open:false};G.drain={x:9.45,a:8.75,b:10.15,y0:-15,y1:1.9};
const inHole=(x,y)=>y<-.6&&(x>G.hole.a-.2&&x<G.hole.b+.2||x>G.drain.a-.2&&x<G.drain.b+.2);
// 0 the furnace hall, 1 the harbour, 2 the sea tower, 3 the caves
G.part=(y,x)=>y<-20?0:y>=30?2:y<-4.2||x!==undefined&&inHole(x,y)?3:1;
G.zone=(y,x)=>[G.bounds.hollow,G.bounds.top,G.bounds.tower,G.bounds.low][G.part(y,x??G.girl?.x)];
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// Water in the caves: swimmable, and the first one can be filled. L: its level now.
G.waters=[{id:'lock',place:'reef',a:-34.97,b:-27.93,lo:-18,L:-15.74,low:-15.74,high:-10.12,to:-15.74},{id:'pool',place:'deep',a:-6.07,b:1.02,lo:-18.2,L:-16.52}];
// Water that can be stood in. H: how high Splash's fountain lifts her there.
G.pools=[{place:'mill',a:28.95,b:40.98,A:26.8,B:42,top:-2.4,deep:1.76,cliff:true,level:-3.64,back:-3.45,front:-5.1,wz:.26,H:4.05}];
const pond=(q,x)=>q.cliff?q.top-q.deep:q.top-q.deep*G.sstep(q.a-.24,q.a+.45,x)*(1-G.sstep(q.b-.42,q.b+.26,x));
// The bed of coals: nothing stands on it but what the dragons put there.
G.coals={a:-3.05,b:8.86,y:-3.18+HY};G.coalAt=(x,y,m=0)=>y<-20&&x>G.coals.a-m&&x<G.coals.b+m;
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
const L=(d,...a)=>a.map(([p,q,y,k])=>[p,q,y+d,k||'stone']);
G.ground=[
 // the town: gate, steps, street, awning, flower balcony, crates, bathhouse
 [-74.2,-69.62,4.38],[-69.85,-68.05,3.58],[-68.1,-36.5,2.72],[-67.5,-62.1,5.62,'cloth'],[-67.0,-62.7,7.42],[-55.9,-54.1,4.70,'wood'],[-54.5,-43.5,6.88],
 // the roofs
 [-68.5,-61.05,10.82],[-70.6,-68.3,12.42],[-74.2,-69.15,14.65],[-69.45,-66.7,16.62],[-67.4,-61.15,18.55],[-54.65,-49.05,10.98],[-49.45,-46.8,12.82],[-47.4,-42.45,14.68],
 // the quay's landing, the sand, the pier in two parts with its pavilion, and the harbour master's house
 [-36.95,-34.68,1.22],[-34.8,-25.05,TOP,'sand'],[-22.2,8.75,TOP,'sand'],[8.75,10.15,TOP,'stone'],[10.15,19.35,TOP,'sand'],[-34.72,-25.25,2.78,'wood'],[-22.62,-14.4,2.78,'wood'],[-32.8,-28.12,5.22,'wood'],[-21.1,-19.3,.86,'wood'],[-19.66,-14.42,6.33],
 // the pump house, the wreck, the ledge round the sea tower, the stall and the cellar; the tower's own balcony far above
 [-14.28,-7.52,4.42],[-7.25,-2.72,2.28,'wood'],[-2.92,1.36,3.87,'wood'],[-3.22,-.4,6.52,'wood'],[.78,9.4,5.88],[9.8,13.2,2.46,'cloth'],[10.2,12.85,.56,'wood'],[14.3,19.4,3.68],[19.25,25.66,5.62,'grass'],[25.3,26.74,2.93,'wood'],[1.0,9.7,15.2],
 // the king's reservoir, its tower, and the harbour wall
 [25.4,27.4,1.93],[25.8,28.5,-.55],[26.8,28.86,-1.78],[29.25,31.52,.72],[36.75,39.05,2.35],[39.25,40.85,-1.88],[40.8,52.4,1.30],[40.6,57.0,4.78],[31.0,38.4,13.3],
 // the lighthouse rock, the needles and the lighthouse
 [57.0,84.2,TOP,'sand'],[58.6,62.2,2.20,'wood'],[63.3,66.9,1.42],[65.8,69.5,3.56],[69.0,80.9,5.94],[61.0,64.0,10.4,'grass'],[65.6,68.4,12.8,'grass'],[72.0,73.9,9.6],[76.1,78.0,12.2],[70.2,79.8,15.95],
 // the caves
 [-43.6,-34.95,-9.72],[-27.95,-27.15,-9.98],[-27.2,-23.5,-11.66],[-27.3,-20.4,-7.2],[-20.1,-14.0,-9.18],[-16.75,-8.0,-12.30],[-23.6,-6.05,-16.34],[-7.1,-3.35,-10.88],[1.25,5.05,-11.36],[5.4,8.3,-8.77],[9.6,13.35,-10.40],[10.4,13.05,-6.30],[1.0,12.8,-14.5],[12.65,23.0,-12.7],
 // the furnace hall under the sand
 ...L(HY,[-13,-3.12,-2.72],[8.86,14.2,-2.72],[14.02,23,2.83],[-13,-6.42,2.52],[.62,4.45,1.65],[-5.75,-3.55,.08],[9.72,11.88,-.80],[11.72,13.88,1.02],[-8.08,-5.92,-1.25],[-3.48,-1.32,1.30]),
 // the sea tower, from the dry cave to the lamp room
 ...L(TY,[-12,12,0],[-10.3,-8.5,1.95],[-6.3,-2.1,3.86],[1.0,4.0,2.01,'wood'],[6.4,9.7,4.32,'wood'],[.5,4.2,6.28],[-9.8,-5.4,8.31],[5.9,9.9,8.31],[-2.4,3.3,10.38,'wood'],
  [3.8,10.3,12.44],[-10.3,-3.6,12.44],[-10.3,-5.4,21.22],[7.3,10.3,23.07],
  [-10.3,-4.4,26.73],[-2.4,1.0,27.12,'wood'],[7.2,10.3,26.94],[-8.6,-4.6,30.21],[7.2,10.3,31.42],[1.6,5.6,33.61],[-5.7,5.7,41.76])];
// Solid rock: [from, to, bottom, top].
G.rock=[[-99,-69.7,-3,4.3],[-69.7,-68.2,-3,3.36],[-99,-34.8,-4.2,.88],[-99,-36.6,.88,2.36],[-34.8,-25.05,-4.4,-.9],[-22.2,8.75,-4.4,-.9],[10.15,27.1,-4.4,-.9],[19.3,25.7,-.9,5.3],[25.7,27.3,-.8,1.6],[27.1,28.9,-19,-2.2],[40.95,57.0,-19,.9],[52.3,57.0,.9,4.4],
 [57.0,99,-19,-.9],[63.5,83,-.9,1.1],[66.0,82.6,1.1,3.2],[69.2,81.8,3.2,5.6],
 [-99,-34.95,-19.5,-10.1],[-23.7,-6.05,-19.5,-16.7],[-27.95,-27.15,-19.5,-10.35],[-27.2,-23.55,-19.5,-12.05],[1.0,12.75,-19.5,-14.9],[12.7,40,-19.5,-13.1],
 [-20,-3.12,-20+HY,-3.2+HY],[8.86,30,-20+HY,-3.2+HY],[14.2,40,-2.9+HY,2.4+HY],
 [-40,-10.25,TY-20,TY+40.4],[10.25,40,TY-20,TY+40.4],[-6.2,-2.2,TY-20,TY+3.5],[-40,-5.75,TY+40.4,TY+46.4],[5.75,40,TY+40.4,TY+46.4]];
// Walls that can go: filled in by the things that own them. {a, b, lo, hi, on}
G.walls=[];
G.roofs=[[14.4,19.35,1.5,2.41],[41.2,52.5,2.62,3.60]];                                             // [from, to, only below, how high her head gets]
G.caves=[[15.9,19.9,2.6],[41.6,52.4,3.7]];G.hides=[];G.hideFor=()=>null;
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
// Down: she lets herself drop through a wooden shelf, when there is a floor below and nothing in between.
G.skip={y:-999,t:0};G.canDrop=(x,y)=>{if(G.ride?.on||!G.ground.some(([a,b,t,k])=>k==='wood'&&b-a<6.5&&x>a-.1&&x<b+.1&&Math.abs(t-y)<.05))return false;let t=-99;for(const [a,b,q,k] of G.ground){if(x>a-.1&&x<b+.1&&Math.abs(q-y)<.05&&k!=='wood')return false;if(x>a&&x<b&&q<y-.3&&q>t)t=q;}return t>-90&&y-t<9&&G.roof(x,t+.1)>y-.2;};
G.floor=(x,y,was)=>{let best=-999;const sk=G.skip.t>0?G.skip.y:-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best&&Math.abs(t-sk)>.06)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(was-t<6&&t-was<(q.cliff?.06:1.7)){const h=Math.min(t,was+.32);if(h>best)best=h;}}
  if(G.coalAt(x,y)&&G.coals.y<=was+.06&&G.coals.y>best)best=G.coals.y;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world.
  if(best<-900||y>-20&&best<-20||y>30&&best<30){let low=999;const part=y<-20?0:y<30?1:2,of=t=>t<-20?0:t<30?1:2;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&of(t)===part&&t<low&&t<=was+3)low=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26&&of(q.level)===part)low=Math.min(low,pond(q,x));if(part===0&&G.coalAt(x,y))low=Math.min(low,G.coals.y);for(const w of G.waters)if(part===1&&y<-4.2&&x>=w.a-.2&&x<=w.b+.2)return w.lo;return low<900?low:was-50;}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k||(G.coalAt(x,y)&&Math.abs(y-G.coals.y)<.3?'coal':'stone');};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y,x);x=G.clamp(x,Z.min,Z.max);if(y<-9&&y>-20)for(const w of G.waters)if(y<w.L-.45&&from>w.a&&from<w.b)x=G.clamp(x,w.a+.15,w.b-.15);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
// The first solid face something of this size runs into between two points, or null: {x, wall}.
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;const t=(a,b,lo,hi,w)=>{if(y+.1>=hi||y+h<=lo)return;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:w};};for(const [a,b,lo,hi] of G.rock)t(a,b,lo,hi,null);for(const w of G.walls)if(w.on)t(w.a,w.b,w.lo(),w.hi(),w);return best;};
// The king's two-leaved gate shuts the shaft above the sea cave until the wheel is turned.
G.shaftAt={x0:-3.7,x1:3.9,y:TY+12.34,h:.72};G.gateShut=true;
G.roof=(x,y)=>{if(y>30)return G.gateShut&&y<TY+12.2?(x>-3.7&&x<3.9?TY+12.14:TY+11.72):999;let r=99;for(const [a,b,u,h] of G.roofs)if(x>a&&x<b&&y<u+.58&&y>u-6)r=Math.min(r,h);return y<-20?9+HY+4:r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5);
// ---- Lanterns: x, y, length of rope, standing?, reach of the painted light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from. Its y is the hook.
const P=(id,d,...a)=>a.map(([x,y,...r])=>[x,y+d,...r,id]);
G.lampSpots=[
 ...P('town',0,[-72.4,4.62,0,true,2.6],[-61.5,2.74,0,true,2.6],[-52.6,2.74,0,true,2.4],[-44.3,6.90,0,true,2.6]),
 ...P('hill',0,[-66.15,10.84,0,true,2.6],[-73.0,14.67,0,true,2.6],[-62.0,18.57,0,true,2.6],[-53.7,11.0,0,true,2.6],[-43.2,14.7,0,true,2.6]),
 ...P('pier',0,[-41.7,2.74,0,true,2.4],[-33.2,2.80,0,true,2.4],[-27.6,TOP+.02,0,true,2.4],[-21.4,2.80,0,true,2.2],[-18.1,6.35,0,true,2.2],[-19.42,5.95,.30,false,2.6]),
 ...P('reef',0,[-26.4,-7.18,0,true,3.0],[-24.2,-11.64,0,true,2.6],[-36.1,-9.70,0,true,2.8],[-22.2,-16.32,0,true,2.8],[-13.9,-16.32,0,true,2.6],[-18.0,-9.75,.75,false,3.0]),
 ...P('deep',0,[2.4,-14.48,0,true,2.8],[13.7,-12.68,0,true,2.8],[-7.9,-4.9,3.0,false,3.0],[-.9,-4.9,2.4,false,3.0]),
 ...P('bed',0,[-13.5,4.44,0,true,2.4],[1.15,3.89,0,true,2.4],[2.6,TOP+.02,0,true,2.6],[14.35,TOP+.02,0,true,2.4],[18.6,3.70,0,true,2.4]),...P('bedup',0,[1.9,15.22,0,true,2.6]),
 ...P('mill',0,[24.4,5.64,0,true,2.6],[29.75,.74,0,true,2.4],[38.5,2.37,0,true,2.4],[43.4,4.80,0,true,2.6],[44.0,1.32,0,true,2.4],[49.3,4.80,0,true,2.6]),...P('millup',0,[31.7,13.32,0,true,2.6],[38.6,12.9,.35,false,2.8]),
 ...P('rock',0,[55.9,4.80,0,true,2.6],[58.2,TOP+.02,0,true,2.4],[69.0,3.62,0,true,2.4],[80.0,6.22,0,true,2.6]),...P('light',0,[79.0,16.22,0,true,2.8]),
 ...P('kiln',HY,[-12.0,2.54,0,true,2.8],[-4.3,-2.70,0,true,2.6],[1.15,1.67,0,true,2.4],[9.6,-2.70,0,true,2.6],[14.75,2.85,0,true,2.8]),
 ...P('cave',TY,[-9.4,.02,0,true,3.0],[-3.0,3.88,0,true,2.8],[8.9,4.34,0,true,2.6],[-7.45,7.75,.55,false,2.6],[2.95,10.1,.45,false,2.6]),
 ...P('pump',TY,[9.4,12.46,0,true,2.8],[-9.4,12.46,0,true,2.6],[-9.6,21.24,0,true,2.6],[-2.1,26.95,1.85,false,2.8],[4.7,25.45,.35,false,2.8]),
 ...P('stair',TY,[-9.6,26.75,0,true,2.8],[9.6,26.96,0,true,2.6],[4.9,33.63,0,true,2.8],[-1.7,41.3,3.4,false,3.0])];
G.start={x:-66.6,y:2.72};
// Where Pip carries a tired climber in the gentle adventure: from one to the next.
G.climb=[[-9.2,1.95],[-4.2,3.86],[2.4,6.28],[-7.4,8.31],[.6,10.38],[7,12.44],[-7.6,21.22],[-7.2,26.73],[-.7,27.12],[-6.4,30.21],[3.6,33.61],[0,41.76]].map(([x,y])=>[x,y+TY]);
// ---- What there is to find and to work ----------------------------------------------------------------------------
// The three chains. A chain that glows hot breaks when Frost breathes on it.
G.chainSpots=[{id:'one',place:'bed',x:18.72,y:TOP,h:3.02},{id:'two',place:'mill',x:50.72,y:1.30,h:2.27,wet:1},{id:'three',place:'kiln',x:16.75,y:2.83+HY,h:3.5,thick:1}];
G.gateAt={x:5.41,w:4.72,top:4.49,x0:3.02,x1:7.80,y0:-.44};           // the door of the sea tower
G.crackWall={x:16.05,w:.95,y:TOP,h:2.80};                             // the bricks the beetle can bring down
G.wheelAt={x:34.13,y:-1.29,r:2.5};G.grateAt={x:42.62,w:.56,y:1.27,h:2.5,top:3.62};
G.spout={x:50.75,y0:3.58,y1:1.30};                                      // water that runs over the second chain
G.pipeAt={x:51.55,y:1.27,w:2.3};G.jetAt={x:-12.35,H:4.95};            // behind the second chain: the king's overflow pipe. It ends by the pump house.
G.kilnAt={x:19.55,y:2.80+HY,s:4.9,mx:19.72,my:3.88+HY,hx:17.45,hy:4.12+HY};
G.shelvesAt=[[10.8,-.80+HY],[12.8,1.02+HY],[-7,-1.25+HY],[-2.4,1.30+HY]];                       // up to the furnace, and back to the warm air
G.well={x:-10.45,y:4.42,w:2.5};G.shaft={x:-8.9,y:-32.6};               // the wide chimney on the pump house, and where it comes out below
G.wayUp=12.75;G.vents=[{x:-8.9,y0:2.6+HY,y1:12+HY,w:1.45,v:3.6}];                    // warm air up the chimney
// The sea tower's machines.
G.duckAt={x:-4.5,y:3.86+TY};G.valveAt={x:7.6,y:1.75+TY,r:1.15};G.sluiceAt={x:9.55,y:1.9+TY,r:1.75};
G.pours=[{x:6.12,y1:20.66,y0:12.4,s:14.5},{x:3.42,y1:20.66,y0:8.2,s:16.3},{x:.80,y1:20.66,y0:10.4,s:18.0}].map(p=>({x:p.x,y1:p.y1+TY,y0:p.y0+TY,s:p.s+TY}));
G.boilerAt={x:-7.9,y:21.22+TY};G.hornAt={x:-.7,y:34.6+TY};
G.burstsAt=[{x:-10.1,y:6.6,d:1,L:4.2},{x:10.1,y:10.9,d:-1,L:4.0},{x:-10.1,y:15.8,d:1,L:4.6},{x:10.1,y:18.4,d:-1,L:4.4},{x:-10.1,y:24.6,d:1,L:4},{x:10.1,y:29.6,d:-1,L:5},{x:-10.1,y:33.4,d:1,L:5},{x:10.1,y:33.5,d:-1,L:4}].map(b=>({...b,y:b.y+TY}));
// Where the five are: in the roof-top bath, on the washing line, in the king's scullery under the sand, in the fish, and in the lighthouse.
G.tubAt={x:-49.0,y:6.88,w:7.6};G.sinkAt={x:-41.1,y:-9.72,w:3.1};G.crateAt={x:11.5,y:.60,w:2.05};G.lensAt={x:75.0,y:15.95,w:1.82};
// The washing line. It runs from the winch on the first roof up to a post on the ochre roof; Lucky hangs in the middle of it.
G.lineAt={x0:-61.5,y0:14.75,b0:10.82,x1:-46.25,y1:20.1,b1:14.68,k:.56,k1:.115,w:2.24,sag:.75,w2:2.2,f2:.194};G.winchAt={x:-63.75,y:10.82,w:1.6,d:1.85,ox:0,oy:1.16};G.brakeAt={x:-47.9,y:12.82,w:1.05,dx:-.33,k:1.21};
// The fountain of the town, the crane with the plug, the lock, the lift in the lighthouse, and the cable from there to the sea tower.
G.founts=[{id:'town',place:'town',x:-58.0,y:2.72,w:3.3,mouth:4.80,top:13.0,rim:3.92}];
G.craneAt={x:-25.65,y:2.78,w:5.0,py:5.40};G.plugAt={x:-23.62,y:TOP,w:3.0,up:4.0};G.wheelC={x:-26.0,y:3.92,r:1.06};
G.lockAt={x:-31.4,boat:2.6};
G.liftAt={x:75.0,y0:5.94,y1:15.95,w:2.05,bx:76.85,bw:.98,b0:6.0,b1:9.5};
G.cable={x0:71.6,y0:18.72,x1:9.35,y1:18.7,sag:1.5,drop:2.62,v:9.5,w:2.9,cut:.905};G.cableEnd=[7.62,18.70,.44];
// The crystals that shine under the sand: x, y, and whether they are the rose ones.
G.crystals=[[-33.6,-6.6],[-29.4,-7.6],[-20.2,-13.6],[-11,-7.0],[-9.6,-15.2],[-25.2,-15.2],[-17.6,-15.6],[-1.8,-7.2],[-2.6,-14.6],[4.2,-8.0],[7.2,-13.4],[15.2,-9.2,1],[18.6,-11.6,1],[21.2,-8.6,1]];
// Things that only stand about: picture, x, y, width, order, mirrored.
G.decor={town:[['streetlamp',-56.7,2.72,1.05],['lemon',-63.6,2.72,1.25],['lemon',-68.6,3.58,1.15],['streetlamp',-43.6,2.72,1.05],['bench',-47.2,2.72,1.7],['towels',-44.9,6.88,.62]],pier:[['streetlamp',-37.6,2.72,1.05],['parasol',-20.1,TOP,2.3]],rock:[['parasol',60.2,TOP,2.3]],mill:[['crate-top',26.02,1.98,1.52]]};
G.folkAt={x:-39.45,y:2.72};
G.lair={splash:[-50.9,8.55],lucky:[-54,16],pip:[-41.2,-7.9],frost:[11.5,1.45],blaze:[75.0,16.85]};
// Things that lie on the sand and float when the sea is in: x low, X high.
G.boats=[{n:'boat-1',x:-5.35,X:-5.9,w:2.7},{n:'boat-2',x:-9.4,X:-9.0,w:2.7},{n:'boat-3',x:-29.6,X:-29.0,w:2.6},{n:'boat-4',x:-17.2,X:-12.0,w:2.7}];
G.buoys=[{x:-33.2,X:-33.0,w:.95},{x:3.0,X:1.0,w:.95}];G.duckSea={x:6.0};
G.leverAt={x:-42.6,y:2.72,w:1.05};G.signAt={x:-35.05,y:1.22,w:1.0};
const all=(d,a)=>a.map(([x,y,t])=>[x,y+d,t]);
// Wish seeds: x, y. 1: only while the sea is in.
G.seedSpots=[[-72.6,7.4],[-68.9,5.6],[-64.8,7.4],[-64.8,9.9],[-59.6,4.7],[-54.4,6.6],[-46.2,9.4],[-42.8,5.2],
 [-58.0,8.2],[-66.8,13.0],[-69.4,14.6],[-72.4,16.8],[-68.1,18.7],[-64.6,20.4],[-52.0,12.9],[-48.1,14.7],[-43.6,17.0],[-58.0,13.6],
 [-36.9,5.0],[-32.5,1.0],[-30.1,6.7],[-26.6,4.6],[-20.9,3.9],[-18.4,1.4],[-15.2,4.4],[-15.3,8.0],[-12.9,6.5],
 [-23.6,-2.6],[-23.6,-5.0],[-21.4,-5.6],[-31.4,-8.2],[-31.4,-11.8],[-36.6,-7.8],[-17.0,-7.6],[-15.4,-14.9],[-12.0,-11.2],[-10.0,-11.9],[-5.2,-9.4],[-.9,-9.9],[3.8,-9.9],[7.0,-7.4],[9.45,-9.6],[9.45,-5.2],[11.6,-5.0],[16.4,-11.4],[19.0,-9.6],[21.8,-11.2],
 [-10.45,7.6],[-10.45,9.4],[-9.6,1.0],[-5.0,4.1],[-1.0,1.2],[-1.05,5.2],[-2.1,8.0],[4.1,7.3],[8.9,7.3],[5.8,1.2],[12.0,4.2],[17.5,.9],[17.2,5.4],[22.9,7.4],[2.6,17.0],[7.4,17.0],
 [26.4,3.3],[28.0,-.4],[30.4,2.5],[34.13,3.2],[36.0,-2.4],[38.3,4.2],[42.4,6.5],[46.0,2.9],[49.4,8.0],[33.0,15.0],[36.4,15.0],
 [54.6,6.6],[57.9,2.6],[60.8,4.4],[65.0,3.1],[67.9,5.5],[72.6,8.0],[78.4,8.0],[62.5,12.2],[67.0,14.6],[72.9,11.4],[77.1,14.0],[71.6,17.9],[78.2,17.9],
 [-33.4,.4,1],[-25.6,.6,1],[-14.0,1.0,1],[-4.9,.6,1],[-.6,1.4,1],[8.9,.4,1],[-12.9,4.0,1],[14.4,1.2,1],[59.0,1.0,1],
 ...all(HY,[[-11.6,-1.5],[-4.6,1.6],[2.5,3.6],[2.5,-.6],[7.0,.9],[11.4,-1.4],[11.0,3.4],[21.9,4.6]]),
 ...all(TY,[[-9.4,3.6],[2.5,3.4],[-1.7,8.6],[8.2,9.7],[3.6,17.4],[4.7,21.9],[-7.9,25.0],[-6.6,31.9],[-.7,36.6]])];
// The king's creatures. a, b: how far each one goes.
G.foeSpots=[{kind:'beetle',place:'bed',x:11.4,y:TOP,a:10.4,b:13.2},{kind:'owl',place:'hill',x:-50,y:16.4,a:-54.0,b:-43.6},{kind:'owl',place:'mill',x:33.5,y:4.9,a:29.6,b:39.2},{kind:'beetle',place:'mill',x:47.5,y:1.30,a:45.4,b:48.6},{kind:'owl',place:'mill',x:47.6,y:7.7,a:44.0,b:51.2},
 ...[0,1].map(i=>({kind:'cinder',place:'kiln',x:3+i,y:-3.2+HY,n:i})),...[[19.0,7.2],[20.6,6.5],[18.0,6.3]].map(([x,y],i)=>({kind:'moth',place:'kiln',x,y:y+HY,n:i}))];
G.shells=[];G.cushions=[];
// Every corner is drawn once behind the curtain, so that nothing stops when she gets there.
G.visit=[[-66,3],[-56,3],[-48,7],[-64,11],[-64,18],[-50,12]];
// Names other parts of the engine ask for.
G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];G.kettles=[];G.jetSpots=[];
})(window.W);
