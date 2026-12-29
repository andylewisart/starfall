// Chapter Three, Silvercurrent: where everything is. The pictures were painted to match.
(function(G){
'use strict';
const TOP=-.42,HY=-40,TY=60;Object.assign(G,{LOW:TOP,TOP,HY,TY});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick the owl is. pace, near, far: how fast the sea climbs. ram: how fast the beetle runs. moth: how long the furnace stands the moths. hot: how long a chain glows. hold: how much longer ice lasts.
G.MODES={gentle:{away:4,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.25,dive:7.6,rest:5,hint:.45,swing:.7,ice:1.6,ram:.68,moth:4,hot:2.3,soft:true},brave:{away:9,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4,ice:1,ram:1,moth:1,hot:1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
const land=[
 {id:'pier',art:'pier',x0:-43.6,y1:9,own:[-99,-7.6],light:'plain',dim:0},
 {id:'bed',art:'bed',x0:-13,y1:9,own:[-10.3,23],light:'plain'},
 {id:'mill',art:'mill',x0:17.6,y1:9,own:[20.3,99],water:'water-m',light:'plain'},
 {id:'kiln',art:'kiln',x0:-13,y1:9+HY,own:[-99,99],water:'water-k',light:'painted',dim:.80,under:true}];
const tower=[
 {id:'cave',art:'cave',y1:TY+13,yo:[-99,TY+12],dim:.42},
 {id:'pump',art:'pump',y1:TY+27,yo:[TY+12,TY+26],dim:.26},
 {id:'stair',art:'stair',y1:TY+41,yo:[TY+26,TY+40],dim:.08},
 {id:'top',art:'top',y1:TY+55,yo:[TY+40,TY+99],dim:0}].map(p=>({x0:-12,w:24,h:16,own:[-99,99],light:'plain',cold:true,tower:true,...p}));
G.places=[...land,...tower].map(p=>({dim:0,yo:[-99,999],...p}));for(const p of G.places)if(!p.tower)p.yo=p.under?[-99,-20]:[-20,30];
const F={x0:-43.6,x1:53.6,y0:-5.4,y1:9};
G.bounds={far:F,top:{x0:-43.6,x1:-7.6,y0:-5.4,y1:9,min:-43.2,max:-8.4},hollow:{x0:-13,x1:23,y0:-5.4+HY,y1:9+HY,min:-12.5,max:22.4},
 tower:{x0:-12,x1:12,y0:TY-3,y1:TY+55,min:-11.9,max:11.9},harbour:{x0:-43.6,x1:20.2,y0:-5.4,y1:9,min:-43.2,max:19.7}};
// ---- The sea of the harbour. k: how far it is in. While it is in, the harbour is a world of its own. ----
const sea=G.sea={a:-35.86,b:19.88,y:2.55,k:0,in:false};
G.zone=y=>y<-20?G.bounds.hollow:y<30?(sea.in?G.bounds.harbour:G.bounds.top):G.bounds.tower;
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// Water that can be stood in. H: how high Splash's fountain lifts her there.
G.pools=[{place:'mill',a:28.95,b:40.98,A:26.8,B:42,top:-2.4,deep:1.76,cliff:true,level:-3.64,back:-3.45,front:-5.1,wz:.26,H:4.05}];
const pond=(q,x)=>q.cliff?q.top-q.deep:q.top-q.deep*G.sstep(q.a-.24,q.a+.45,x)*(1-G.sstep(q.b-.42,q.b+.26,x));
// The bed of coals: nothing stands on it but what the dragons put there.
G.coals={a:-3.05,b:8.86,y:-3.18+HY};G.coalAt=(x,y,m=0)=>y<-20&&x>G.coals.a-m&&x<G.coals.b+m;
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
const L=(d,...a)=>a.map(([p,q,y,k])=>[p,q,y+d,k||'stone']);
G.ground=[
 // the quay, the pier in two parts with its drying frame, and the harbour light
 [-43.6,-35.85,2.72,'stone'],[-36.2,-34.12,1.22,'stone'],[-34.2,19.95,TOP,'sand'],[-42.33,-38.17,5.26,'stone'],[-37.55,-36.17,3.80,'wood'],[-33.74,-24.95,2.78,'wood'],[-22.18,-14.62,2.78,'wood'],[-32.05,-28.2,5.22,'wood'],[-21.0,-19.3,1.02,'wood'],[-18.82,-14.71,6.33,'stone'],
 // the pump house, the wreck, the ledge round the sea tower, the stall and the cellar
 [-14.28,-7.52,4.42,'stone'],[-7.25,-2.72,2.28,'wood'],[-2.92,1.76,3.87,'wood'],[-2.5,.38,6.52,'wood'],[1.74,9.86,5.88,'stone'],[10.28,13.67,2.34,'wood'],[15.0,19.9,3.68,'stone'],[19.8,25.6,5.62,'grass'],
 // the king's reservoir
 [25.4,27.4,1.93,'stone'],[25.8,28.5,-.55,'stone'],[26.8,28.86,-1.78,'stone'],[29.25,31.52,.72,'stone'],[36.75,39.05,2.35,'stone'],[39.25,40.85,-1.88,'stone'],[40.8,52.4,1.30,'stone'],[40.6,53.6,4.78,'stone'],
 // the furnace hall under the sand
 ...L(HY,[-13,-3.12,-2.72],[8.86,14.2,-2.72],[14.02,23,2.83],[-13,-6.42,2.52],[.62,4.45,1.65],[-5.75,-3.55,.08],[9.72,11.88,-.80],[11.72,13.88,1.02],[-8.08,-5.92,-1.25],[-3.48,-1.32,1.30]),
 // the sea tower, from the dry cave to the lamp room
 ...L(TY,[-12,12,0],[-10.3,-8.5,1.95],[-6.3,-2.1,3.86],[1.0,4.0,2.01,'wood'],[6.4,9.7,4.32,'wood'],[.5,4.2,6.28],[-9.8,-5.4,8.31],[5.9,9.9,8.31],[-2.4,3.3,10.38,'wood'],
  [3.8,10.3,12.44],[-10.3,-3.6,12.44],[-10.3,-5.4,21.22],[7.3,10.3,23.07],
  [-10.3,-4.4,26.73],[-2.4,1.0,27.12,'wood'],[7.2,10.3,26.94],[-8.6,-4.6,30.21],[7.2,10.3,31.42],[1.6,5.6,33.61],[-5.7,5.7,41.76])];
// Solid rock: [from, to, bottom, top].
G.rock=[[-60,-34.2,-20,.88],[-60,-35.9,.88,2.36],[-34.2,27.1,-20,-.9],[19.9,25.7,-.9,5.3],[25.7,27.3,-.8,1.6],[27.1,28.9,-20,-2.2],[40.95,70,-20,.9],[52.3,70,.9,4.4],
 [-20,-3.12,-20+HY,-3.2+HY],[8.86,30,-20+HY,-3.2+HY],[14.2,40,-2.9+HY,2.4+HY],
 [-40,-10.25,TY-20,TY+40.4],[10.25,40,TY-20,TY+40.4],[-6.2,-2.2,TY-20,TY+3.5],[-40,-5.75,TY+40.4,TY+46.4],[5.75,40,TY+40.4,TY+46.4]];
// Walls that can go: filled in by the things that own them. {a, b, lo, hi, on}
G.walls=[];
G.roofs=[[15.1,19.95,1.5,2.41],[41.2,52.5,2.62,3.60]];                                             // [from, to, only below, how high her head gets]
G.caves=[[15.9,19.9,2.6],[41.6,52.4,3.7]];G.hides=[];G.hideFor=()=>null;
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(was-t<6&&t-was<(q.cliff?.06:1.7)){const h=Math.min(t,was+.32);if(h>best)best=h;}}
  if(G.coalAt(x,y)&&G.coals.y<=was+.06&&G.coals.y>best)best=G.coals.y;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world.
  if(best<-900||(y>-20&&best<-20)||(y>30&&best<30)){let low=999;const part=y<-20?0:y<30?1:2,of=t=>t<-20?0:t<30?1:2;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&of(t)===part&&t<low)low=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26&&of(q.level)===part)low=Math.min(low,pond(q,x));if(part===0&&G.coalAt(x,y))low=Math.min(low,G.coals.y);return low<900?low:was-50;}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k||(G.coalAt(x,y)&&Math.abs(y-G.coals.y)<.3?'coal':'stone');};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y);x=G.clamp(x,Z.min,Z.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-19)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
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
 ...P('pier',0,[-41.7,2.74,0,true,2.4],[-27.3,2.80,0,true,2.4],[-23.7,TOP+.02,0,true,2.4],[-21.4,2.80,0,true,2.2],[-18.1,6.35,0,true,2.2],[-20.92,6.02,.12,false,2.6]),
 ...P('bed',0,[-13.5,4.44,0,true,2.4],[1.15,3.89,0,true,2.4],[2.6,TOP+.02,0,true,2.6],[14.35,TOP+.02,0,true,2.4],[18.6,3.70,0,true,2.4]),
 ...P('mill',0,[24.4,5.64,0,true,2.6],[29.75,.74,0,true,2.4],[38.5,2.37,0,true,2.4],[43.4,4.80,0,true,2.6],[44.0,1.32,0,true,2.4],[49.3,4.80,0,true,2.6]),
 ...P('kiln',HY,[-12.0,2.54,0,true,2.8],[-4.3,-2.70,0,true,2.6],[1.15,1.67,0,true,2.4],[9.6,-2.70,0,true,2.6],[14.75,2.85,0,true,2.8]),
 ...P('cave',TY,[-9.4,.02,0,true,3.0],[-3.0,3.88,0,true,2.8],[8.9,4.34,0,true,2.6],[-7.45,7.75,.55,false,2.6],[2.95,10.1,.45,false,2.6]),
 ...P('pump',TY,[9.4,12.46,0,true,2.8],[-9.4,12.46,0,true,2.6],[-9.6,21.24,0,true,2.6],[-2.1,26.95,1.85,false,2.8],[4.7,25.45,.35,false,2.8]),
 ...P('stair',TY,[-9.6,26.75,0,true,2.8],[9.6,26.96,0,true,2.6],[4.9,33.63,0,true,2.8],[-1.7,41.3,3.4,false,3.0])];
G.start={x:-37.4,y:2.72};
// Where Pip carries a tired climber in the gentle adventure: from one to the next.
G.climb=[[-9.2,1.95],[-4.2,3.86],[2.4,6.28],[-7.4,8.31],[.6,10.38],[7,12.44],[-7.6,21.22],[-7.2,26.73],[-.7,27.12],[-6.4,30.21],[3.6,33.61],[0,41.76]].map(([x,y])=>[x,y+TY]);
// ---- What there is to find and to work ----------------------------------------------------------------------------
// The three chains. A chain that glows hot breaks when Frost breathes on it.
G.chainSpots=[{id:'one',place:'bed',x:18.72,y:TOP,h:2.62},{id:'two',place:'mill',x:50.72,y:1.30,h:2.27,wet:1},{id:'three',place:'kiln',x:16.75,y:2.83+HY,h:3.5,thick:1}];
G.gateAt={x:5.765,w:4.14,top:4.42,x0:3.74,x1:7.79,y0:-.44};           // the door of the sea tower
G.crackWall={x:16.05,w:.95,y:TOP,h:2.80};                             // the bricks the beetle can bring down
G.wheelAt={x:34.13,y:-1.29,r:2.5};G.grateAt={x:42.62,w:.56,y:1.27,h:2.5,top:3.62};
G.spout={x:50.75,y0:3.16,y1:1.30};                                      // water that runs over the second chain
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
// Where the five are: one in a bathtub, one in the fish, one on the washing line, one under the washing-up, one in the harbour light.
G.tubAt={x:-40.3,y:5.26,w:2.35};G.crateAt={x:11.95,y:.60,w:2.05};G.lineAt={x:-30.12,y:2.78,w:2.95};G.foamAt={x:-29.4,y:TOP,w:2.35};G.lampAt={x:-16.78,y:6.33,w:1.22};G.lampOpen={bw:1.45,dx:.283};G.craneAt={x:-23.64,y:2.72,w:7.0};G.folkAt={x:-39.45,y:2.72};
G.lair={splash:[-40.3,6.18],frost:[11.95,1.45],lucky:[-30.5,4.0],pip:[-29.4,.95],blaze:[-16.78,7.15]};
// Things that lie on the sand and float when the sea is in: x low, X high.
G.boats=[{n:'boat-1',x:-5.35,X:-5.9,w:2.7},{n:'boat-2',x:9.15,X:12.7,w:2.7},{n:'boat-3',x:-23.55,X:-23.5,w:2.6},{n:'boat-4',x:-17.2,X:-12.0,w:2.7}];
G.buoys=[{x:-33.2,X:-33.0,w:.95},{x:3.0,X:1.0,w:.95}];G.duckSea={x:6.0};
G.leverAt={x:-43.0,y:2.72,w:1.05};G.signAt={x:-35.05,y:1.22,w:1.0};G.plugSand={x:-20.2,y:TOP,w:2.3};
const all=(d,a)=>a.map(([x,y,t])=>[x,y+d,t]);
// Wish seeds: x, y. 1: only while the sea is in.
G.seedSpots=[[-42.6,6.7],[-36.9,5.4],[-34.9,3.9],[-32.5,1.0],[-30.1,6.7],[-27.2,1.3],[-26.6,4.6],[-23.5,4.9],[-22.9,1.5],[-20.9,3.9],[-18.4,1.4],[-15.2,4.4],[-15.3,8.0],[-12.9,6.5],
 [-10.45,7.6],[-10.45,9.4],[-9.6,1.0],[-5.0,4.1],[-1.0,1.2],[-1.05,5.2],[-2.1,8.0],[4.1,7.3],[8.9,7.3],[5.8,1.2],[12.0,4.2],[17.5,.9],[17.2,5.4],[22.9,7.4],
 [26.4,3.3],[28.0,-.4],[30.4,2.5],[34.13,3.2],[36.0,-2.4],[38.3,4.2],[42.4,6.5],[46.0,2.9],[49.4,8.0],
 [-34.6,-.0,1],[-25.6,.6,1],[-14.0,1.0,1],[-4.9,.6,1],[-.6,1.4,1],[8.9,.4,1],[-12.9,4.0,1],[14.4,1.2,1],
 ...all(HY,[[-11.6,-1.5],[-4.6,1.6],[2.5,3.6],[2.5,-.6],[7.0,.9],[11.4,-1.4],[11.0,3.4],[21.9,4.6]]),
 ...all(TY,[[-9.4,3.6],[2.5,3.4],[-1.7,8.6],[8.2,9.7],[3.6,17.4],[4.7,21.9],[-7.9,25.0],[-6.6,31.9],[-.7,36.6]])];
// The king's creatures. a, b: how far each one goes.
G.foeSpots=[{kind:'beetle',place:'bed',x:11.4,y:TOP,a:10.4,b:13.2},{kind:'owl',place:'mill',x:33.5,y:4.9,a:29.6,b:39.2},{kind:'beetle',place:'mill',x:47.5,y:1.30,a:45.4,b:48.6},{kind:'owl',place:'mill',x:47.6,y:7.7,a:44.0,b:51.2},
 ...[0,1].map(i=>({kind:'cinder',place:'kiln',x:3+i,y:-3.2+HY,n:i})),...[[19.0,7.2],[20.6,6.5],[18.0,6.3]].map(([x,y],i)=>({kind:'moth',place:'kiln',x,y:y+HY,n:i}))];
G.shells=[];G.cushions=[];
// Every corner is drawn once behind the curtain, so that nothing stops when she gets there.
G.visit=[[-40,3],[-30,3],[-20,3],[-12,3]];
// Names other parts of the engine ask for.
G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];G.kettles=[];G.jetSpots=[];
})(window.W);
