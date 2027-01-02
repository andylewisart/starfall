// Chapter Four, Moon Gate: where everything is. The pictures were painted to match.
(function(G){
'use strict';
const TOP=1.15,HY=-90,TY=200;Object.assign(G,{LOW:TOP,TOP,HY,TY});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick an owl is. moth, hot, ice: how long things last. ram: how fast the heron strides. slide: how fast the flight goes.
G.MODES={gentle:{away:8,count:.95,luck:5,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.35,dive:7.6,rest:5,hint:.45,swing:.7,ice:1.7,ram:.62,moth:4,hot:2.3,slide:.86,look:1.45,soft:true},brave:{away:14,count:.5,luck:3,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4,ice:1,ram:1,moth:1,hot:1,slide:1.05,look:1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
// Four storeys: the boat tunnels, the streets on the water, the houses and roofs, and what stands above the roofs. Six wide.
const X0=k=>-104.8+30.6*k,Y1={'-1':-3.6,0:9,1:21.6,2:34.2},YO={'-1':[-99,-4.5],0:[-4.5,8.1],1:[8.1,20.7],2:[20.7,99]};
const AT={gate:[0,0],loft:[0,1],clouds:[0,2],market:[1,0],roofs:[1,1],pagoda:[1,2],bridge:[2,0],attic:[2,1],garden2:[2,2],tea:[3,0],tearoof:[3,1],moon:[3,2],garden:[4,0],terrace:[4,1],icehall:[4,2],dock:[5,0],quay:[5,1],tun1:[1,-1],tun2:[2,-1],tun3:[3,-1],tun4:[4,-1]};
// Where filmed ripples start in each picture, from above.
const WT={market:.5,gate:-1.0,bridge:.5,tea:.5,garden:.62,dock:.55,tun1:-11.9,tun2:-11.9,tun3:-11.9,tun4:-11.9};
const has=(c,r)=>Object.values(AT).some(([a,b])=>a===c&&b===r);
const place=id=>{const [c,r]=AT[id];return {id,art:id,x0:X0(c),y1:Y1[r],row:r,own:[has(c-1,r)?X0(c)+2.7:-999,has(c+1,r)?X0(c)+33.3:999],yo:YO[r],light:'plain',dim:0,wt:WT[id],low:r<0};};
// In the order in which they arrive: the first two before play begins.
G.places=['gate','loft','market','roofs','clouds','pagoda','bridge','attic','tun1','tun2','garden2','tea','tearoof','tun3','moon','garden','terrace','tun4','icehall','dock','quay'].map(place);
const F={x0:-104.8,x1:84.2,y0:-4.5,y1:34.2};
G.bounds={far:F,top:{...F,min:-104.0,max:83.6},low:{x0:-74.2,x1:53.6,y0:-18,y1:-3.75,min:-72.8,max:50.6},hollow:F,tower:F};
G.sea={a:999,b:1000,y:-50,k:0,in:false,parts:[[999,1000]],show:[],at:()=>null};
// The well in the tea garden goes right through, down into the boat tunnels.
G.well={a:11.3,b:13.62,x:12.45,top:4.44};const inWell=(x,y)=>x>G.well.a-.1&&x<G.well.b+.1;
// 1 the town, 3 the tunnels under it
G.part=(y,x)=>y<-4.5?3:1;
G.zone=(y,x)=>[G.bounds.hollow,G.bounds.top,G.bounds.tower,G.bounds.low][G.part(y,x??G.girl?.x)];
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// Water to swim in. L: its level, lo: its bed.
const wat=(id,a,b,L,lo,...pl)=>pl.map(([place,p,q])=>({id,place,a:p??a,b:q??b,A:a,B:b,L,lo}));
G.waters=[...wat('canal',-42.35,-13.05,-2.2,-4.25,['bridge',-42.35,-13.05]),...wat('pond',25.74,44.6,-2.2,-4.25,['garden',25.74,44.6]),...wat('bay',53.7,84.2,-1.9,-4.25,['dock',53.7,84.2]),
 ...wat('tun',-74.2,53.6,-15.25,-17.7,['tun1',-74.2,-40.9],['tun2',-40.9,-10.3],['tun3',-10.3,20.3],['tun4',20.3,50.9])];
G.pools=[];G.vents=[];G.jetSpots=[];G.shells=[];G.kettles=[];G.cushions=[];G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];G.fires=[];G.coals={a:999,b:1000,y:-999};G.coalAt=()=>false;
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
const S=TOP;
G.ground=[
 // the quay, the moon bridge over the moat, the square, the stall, the top of the town gate
 [-104.8,-96.6,S],[-96.8,-94.2,1.75],[-94.5,-92.2,2.55],[-92.7,-87.8,3.0],[-88.2,-85.8,2.55],[-86.3,-83.7,1.75],[-84.2,-44.6,S],[-77.4,-72.9,4.46,'cloth'],[-83.4,-78.3,7.05,'tile'],
 // the lantern maker's workshop, cut open, its roof, the turret beside it and a crag
 [-83.2,-72.4,10.38,'wood'],[-77.1,-71.3,12.52,'wood'],[-83.4,-77.2,14.62,'wood'],[-84.9,-70.6,18.72,'tile'],[-91.2,-86.6,12.86,'tile'],[-99.5,-93.2,15.45,'grass'],
 // the crags in the wind, and the workshop's tower
 [-103.4,-98.5,22.62,'grass'],[-95.2,-90.6,24.88,'grass'],[-86.8,-79.6,27.0,'grass'],[-78.3,-74.6,23.9,'tile'],
 // the market: two stalls, the bun kitchen with its counter and its roof, and the landing down at the canal
 [-68.4,-63.6,3.9,'cloth'],[-62.7,-57.6,5.9,'cloth'],[-52.2,-47.0,2.76,'wood'],[-56.6,-45.4,7.22,'tile'],[-44.9,-42.4,-.14],
 // the roofs, and the first wind gate
 [-69.4,-63.9,9.84,'tile'],[-65.8,-60.1,12.25,'tile'],[-59.7,-49.6,15.52,'tile'],[-47.9,-41.4,11.72,'tile'],[-67.9,-62.9,17.2,'tile'],
 // the pagoda
 [-66.0,-46.9,21.28,'tile'],[-63.1,-50.3,24.95,'tile'],[-60.0,-53.3,28.7,'tile'],
 // the great canal: posts, the high bridge
 [-39.9,-37.5,-.34],[-35.7,-32.2,1.5],[-32.8,-29.9,2.96],[-30.4,-23.8,3.9],[-24.1,-21.4,2.96],[-21.9,-18.6,1.5],[-16.4,-14.0,-.34],[-13.05,11.3,S],
 // the silk house: floor, table, the two shelves, the roof
 [-41.4,-13.2,9.28,'wood'],[-30.9,-17.0,12.06,'wood'],[-39.3,-29.1,15.04,'wood'],[-25.4,-15.2,16.44,'wood'],[-41.0,-13.9,19.78,'tile'],
 // the hanging gardens
 [-37.2,-29.8,22.76,'grass'],[-28.1,-21.9,24.95,'grass'],[-20.6,-13.7,22.95,'tile'],
 // the tea house: ledges of the white wall, chest, stove, upper floor, its two roofs; the well with its frame; the tree
 [-10.5,-7.5,3.06],[-7.4,-5.0,2.86,'wood'],[-2.5,.5,4.92],[-10.5,-7.4,5.38],[-7.7,6.7,5.84,'wood'],[13.62,17.4,S],[9.8,15.1,4.44,'wood'],[17.0,26.0,2.35],
 [-12.0,8.3,9.95,'tile'],[-7.4,4.2,13.55,'tile'],[9.6,13.7,11.44,'wood'],[14.5,20.3,14.08,'wood'],[7.5,11.2,16.68,'wood'],
 // the great stair and the Moon Gate
 [-12.3,-7.1,21.2,'tile'],[-7.8,-2.5,23.36],[-3.6,13.4,25.24],[12.4,17.7,23.34],[16.7,22.8,21.2,'tile'],
 // the garden: rock, stepping stones, the lotus in the pond, pavilion
 [26.7,30.7,4.55,'grass'],[28.1,29.8,.55],[31.7,33.4,-.5],[35.1,39.6,.55],[41.3,43.0,-.5],[44.6,52.9,1.36],[45.1,51.7,5.5,'tile'],
 // the terraces
 [29.2,36.9,11.28,'grass'],[37.2,45.3,13.7,'grass'],[45.2,50.8,10.6,'tile'],[26.4,32.8,16.32,'grass'],
 // the hall of ice, its roofs, the head of the waterfall
 [23.6,31.5,20.82,'grass'],[31.4,46.9,22.48],[47.7,53.4,24.85],[32.3,46.2,26.25,'snow'],[35.2,41.3,27.12,'snow'],
 // the dock, its shed, the beam of its crane; the tea house on its own island
 [52.4,74.8,.6,'wood'],[57.4,61.7,3.86,'wood'],[54.5,58.3,8.05,'wood'],[63.7,82.5,13.6],[68.2,79.4,17.42,'tile'],[71.2,76.6,20.55,'tile'],
 // the boat tunnels: piers, ledges just above the water, covered boats
 [-70.5,-60.7,-8.5],[-58.3,-53.8,-9.85],[-51.6,-43.3,-7.62],[-66.0,-61.9,-13.65],[-48.9,-44.6,-12.2],
 [-41.1,-35.0,-9.45],[-32.8,-29.4,-11.05,'wood'],[-27.0,-20.6,-8.62],[-18.0,-14.6,-11.05],[-24.6,-21.4,-14.05],[-40.4,-37.3,-14.5,'wood'],[-26.4,-22.6,-14.5,'wood'],
 [-11.1,-3.6,-9.05],[-1.4,2.3,-11.55],[5.1,13.6,-8.1],[6.6,10.5,-13.45],[15.9,19.7,-10.58],
 [22.4,28.1,-8.95],[30.5,34.3,-11.46,'wood'],[37.0,50.7,-9.22]].map(([a,b,y,k])=>[a,b,y,k||'stone']);
// Solid: [from, to, bottom, top].
G.rock=[[-999,-44.75,-4.6,.95],[-44.95,-42.5,-4.6,-.4],[-12.95,11.3,-4.6,.95],[13.62,25.7,-4.6,.95],[17.1,25.7,.9,2.15],[44.75,53.6,-4.6,.35]];
G.walls=[];
G.roofs=[];
G.caves=[];G.hides=[];G.hideFor=()=>null;G.poolAt=()=>null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
// Down: she lets herself drop through a wooden shelf, when there is a floor below and nothing in between.
G.skip={y:-999,t:0};G.canDrop=(x,y)=>{if(G.ride?.on||!G.ground.some(([a,b,t,k])=>k==='wood'&&b-a<6.5&&x>a-.1&&x<b+.1&&Math.abs(t-y)<.05))return false;let t=-99;for(const [a,b,q,k] of G.ground){if(x>a-.1&&x<b+.1&&Math.abs(q-y)<.05&&k!=='wood')return false;if(x>a&&x<b&&q<y-.3&&q>t)t=q;}return t>-90&&y-t<9&&G.roof(x,t+.1)>y-.2;};
G.floor=(x,y,was)=>{let best=-999;const sk=G.skip.t>0?G.skip.y:-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best&&Math.abs(t-sk)>.06)best=t;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best)best=h;}
  // Never out of the bottom of the world.
  if(best<-900||y>-4.5&&best<-4.5&&!inWell(x,0)){const p=G.part(y,x);for(const w of G.waters)if(p===(w.id==='tun'?3:1)&&x>=w.a-.2&&x<=w.b+.2)return Math.max(best,w.lo);if(p===3)return Math.max(best,-17.7);if(best<-900){let low=999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t>-4.5&&t<low&&t<=was+3)low=t;return low<900?low:was-50;}}return best;};
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k==='tile'||k==='cloth'?'stone':k||'stone';};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y,x);x=G.clamp(x,Z.min,Z.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-900)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
// The first solid face something of this size runs into between two points, or null: {x, wall}.
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;const t=(a,b,lo,hi,w)=>{if(y+.1>=hi||y+h<=lo)return;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:w};};for(const [a,b,lo,hi] of G.rock)t(a,b,lo,hi,null);for(const w of G.walls)if(w.on)t(w.a,w.b,w.lo(),w.hi(),w);return best;};
// Nobody jumps out of the tunnels through the pavement: only up the well.
G.roof=(x,y)=>y<-4.5&&!inWell(x,y)?-4.9:999;
G.caved=()=>false;G.shaftAt={x0:999,x1:1000,y:-999,h:1};G.gateShut=false;
// ---- Lanterns: x, y, length of rope, standing?, reach of the light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from. Its y is the hook.
const P=(id,...a)=>a.map(([x,y,...r])=>[x,y,...r,id]);const st=(x,y,r=2.6)=>[x,y+.02,0,true,r],mo=(x,y,l=.5,r=3.0)=>[x,y+l+.85,l,false,r];
G.lampSpots=[
 ...P('gate',st(-98.6,S),st(-79.6,S,2.4)),...P('loft',st(-82.4,10.38),st(-83.6,18.72),mo(-88.9,19.6)),...P('clouds',st(-101.2,22.62),st(-86.0,27.0),mo(-97.2,20.9)),
 ...P('market',st(-69.4,S),st(-57.2,S)),...P('roofs',st(-65.0,12.25),st(-59.2,15.52),st(-46.9,11.72),mo(-69.6,20.3)),...P('pagoda',st(-65.2,21.28),st(-48.0,21.28),mo(-44.4,24.2)),
 ...P('bridge',st(-33.4,1.5),st(-20.6,1.5)),...P('attic',st(-40.0,9.28),st(-15.0,9.28),st(-28.2,19.78)),...P('garden2',st(-36.6,22.76),st(-14.6,22.95),mo(-39.6,23.4)),
 ...P('tea',st(-11.6,S),st(8.2,S),st(21.2,2.35),mo(12.45,1.9,1.55),mo(12.45,-3.5,1.6)),...P('tearoof',st(-11.4,9.95),st(3.6,13.55),mo(-10.8,17.4),mo(19.9,18.2,.4)),...P('moon',st(-11.6,21.2),st(-2.8,25.24),st(12.6,25.24)),
 ...P('garden',st(35.6,.55,2.4),st(45.4,1.36),mo(24.6,12.4),mo(20.6,7.4)),...P('terrace',st(36.0,11.28),st(31.9,16.32),mo(46.4,18.0)),...P('icehall',st(24.4,20.82),st(32.0,22.48)),
 ...P('dock',st(56.4,.6),st(68.4,.6)),...P('quay',st(66.0,13.6),mo(61.2,11.6)),
 ...P('tun1',st(-69.6,-8.5,2.8),st(-50.8,-7.62,2.8),mo(-56.0,-6.1,.5),mo(-60.2,-9.9,.6)),...P('tun2',st(-36.0,-9.45,2.8),st(-21.6,-8.62,2.8),mo(-16.4,-7.3),mo(-33.8,-10.2,.7)),
 ...P('tun3',st(-10.2,-9.05,2.8),st(6.2,-8.1,2.8),mo(3.6,-6.9),mo(-2.6,-10.2,.6)),...P('tun4',st(23.2,-8.95,2.8),st(49.6,-9.22,2.8),mo(29.4,-9.4,.6))];
G.start={x:-100.6,y:S};G.climb=[];
// ---- What there is to find and to work ----------------------------------------------------------------------------
// The five, each where nobody would look twice: a paper dragon on a stall, the seventh bun, a stove, an ice carving, a fountain.
G.lair={lucky:[-75.1,2.5],pip:[-48.9,3.15],blaze:[-1.0,2.2],splash:[37.35,1.75],frost:[39.45,23.6]};
G.paper=[-76.72,-75.92,-75.12,-74.32,-73.52].map((x,i)=>({x,y:3.50,w:.62,real:i===2}));
G.shutAt={x:-51.2,y:1.18,w:9.86,h:4.70};G.trayAt={x:-49.6,y:2.76,w:3.0};G.wheelW={x:-82.94,y:28.83,w:3.16};
G.stoveAt={x:-1.11,y:1.46,w:2.12};G.flueAt={x:-1.0,y:13.5,w:1.34};G.statueAt={x:37.35,y:.55,w:1.10};G.valveAt={x:39.6,y:-9.22,w:1.45};G.iceAt={x:39.45,y:22.48,w:1.0};
// The three wind gates: middle and size of the ring, and what holds each one shut.
G.windGates=[{id:'roofs',place:'roofs',x:-54.71,y:17.37,r:1.57,R:2.2},{id:'attic',place:'attic',x:-34.62,y:16.94,r:1.50,R:2.0},{id:'tunnels',place:'tun4',x:43.61,y:-7.61,r:1.455,R:2.0}];
G.oilAt=[{x:-58.0,y:15.52},{x:-50.9,y:15.52}];G.bowlAt={x:-19.9,y:12.06,w:1.05};G.screenAt={x0:-24.0,x1:-16.45,y0:12.35,y1:15.65};G.carpAt={x:35.62,y0:-14.9,y1:-10.3,w:1.9,hook:-5.5};
G.moonAt={x:5.0,y:28.86,r:2.95,R:4.25};
// Doorways with steps between the street and the tunnels.
G.stairs=[{id:'market',up:{place:'market',x:-43.68,y:-.14},down:{place:'tun1',x:-46.72,y:-7.62}},{id:'garden',up:{place:'tea',x:22.9,y:2.35},down:{place:'tun4',x:25.26,y:-8.95}}];
// The great paper lanterns that carry her up. y0, y1: where they rest and how high they go. x may drift between a and b.
G.lifts=[{id:'tea',place:'tea',x:15.4,y0:1.15,y1:20.4,a:12.6,b:17.0,w:2.5},{id:'loft',place:'loft',x:-88.9,y0:3.0,y1:13.6,soft1:24.9,a:-91.4,b:-86.6,w:2.5},{id:'garden',place:'garden',x:43.7,y0:.1,y1:9.6,a:41.6,b:46.4,w:2.5}];
// Folded boats. They lie on the water; wind pushes them along.
G.boats=[{id:'canal',place:'bridge',x:-41.0,a:-41.6,b:-14.6,w:2.6},{id:'pond',place:'garden',x:27.4,a:26.9,b:43.4,w:2.6},{id:'tun',place:'tun3',x:-12.8,a:-13.6,b:21.6,w:2.6}];
G.isle={x:72.93,y:13.6,w:20.3,knot:[78.6,11.42],post:[70.42,1.50]};
// The festival drum on the market square: everybody listens to it, the brass heron too.
G.drumAt={x:-59.4,y:S,w:2.0};G.silkAt={x:-37.3,y:19.78};
G.folk=[{place:'market',x:-66.2,y:S},{place:'bridge',x:-27.1,y:3.9,g:2},{place:'garden',x:47.7,y:1.36,g:3}];
// Things that only stand about: picture, x, foot, width, order, mirrored, [left, right, bottom, top] of what is seen of it.
G.decor={gate:[['gatewall4',-88.89,3.34,4.394,1.6]],pagoda:[['hill-b',-57,8.2,30,-.4,1]],moon:[['hill-b',4.5,6.6,38,-.4,1]],icehall:[['hill-b',54.2,6.2,32.4,-.4]],loft:[['tower',-76.46,16.35,4.5,1.6,0,[-999,999,18.62,999]]],
 // the heads of the stairs, and what the people keep on their roofs and have hidden under the town
 tun2:[['bench4',-39.1,-9.45,1.9]],tun3:[['crate4',9.0,-8.1,1.75]],
 terrace:[['doves4',49.5,10.6,1.55]],roofs:[['pots4',-45.1,11.72,2.0]]};
// Moths come in twos.
const twice=L=>L.flatMap(f=>f.kind==='moth'?[{...f,n:0},{...f,x:f.x+1.1,y:f.y+.5,n:1}]:[f]);
G.foeSpots=twice([{kind:'heron',place:'market',x:-61,y:S,a:-68.5,b:-57.4},{kind:'heron',place:'tea',x:4,y:S,a:-4.0,b:7.4},{kind:'heron',place:'dock',x:64,y:.6,a:57.6,b:73.4},{kind:'heron',place:'terrace',x:41,y:13.7,a:37.8,b:44.7},
 {kind:'moth',place:'roofs',x:-62.6,y:14.4},{kind:'moth',place:'attic',x:-24.6,y:11.0},{kind:'moth',place:'tearoof',x:1.2,y:12.0},{kind:'moth',place:'tun2',x:-24,y:-6.6},{kind:'moth',place:'tun3',x:9.4,y:-6.4},{kind:'moth',place:'pagoda',x:-52.4,y:26.6},
 // The ones that count: they sit on a stool and look one way. Two dragons in their light are one too many.
 {kind:'cowl',place:'gate',x:-81.4,y:S,face:-1},{kind:'cowl',place:'attic',x:-37.9,y:15.04,face:1,post:'attic'},{kind:'cowl',place:'attic',x:-31.2,y:15.04,face:1,post:'attic'},{kind:'cowl',place:'icehall',x:34.4,y:22.48,face:1,post:'ice'},{kind:'cowl',place:'garden',x:50.2,y:1.36,face:-1},{kind:'cowl',place:'tun2',x:-22.0,y:-8.62,face:-1},{kind:'cowl',place:'roofs',x:-43.0,y:11.72,face:-1},
 {kind:'owl',place:'loft',x:-80,y:21.6,a:-90,b:-72},{kind:'owl',place:'garden2',x:-25,y:21.8,a:-36,b:-15},{kind:'owl',place:'garden',x:36,y:4.6,a:28,b:43}]);
// ---- Wish seeds: [x, y, only when something is open] ----
G.seedSpots=[[-103.6,2.6],[-94.0,4.4],[-90.2,5.0],[-81.0,2.7],[-80.8,8.8],[-74.8,6.2],[-70.6,3.0],[-88.9,14.6],[-81.8,12.2],[-73.2,14.2],[-82.4,16.4],[-79.0,20.4],[-96.4,17.2],[-99.0,17.6],[-101.8,24.4],[-93.0,26.8],[-83.0,31.6],[-76.4,25.6],
 [-66.0,5.6],[-60.2,7.6],[-55.0,8.9],[-47.0,8.9],[-43.6,1.6],[-66.6,11.5],[-62.8,14.0],[-65.4,18.9],[-52.0,17.2],[-44.6,13.4],[-64.6,23.0],[-49.0,23.0],[-61.8,26.6],[-51.6,26.6],[-57.6,30.4],[-55.0,30.4],
 [-38.7,1.4],[-36.2,-2.2],[-27.1,5.7],[-27.2,-2.0],[-15.2,1.3],[-38.4,11.0],[-29.4,13.8],[-32.0,16.9],[-16.4,18.1],[-22.0,21.4],[-33.4,24.6],[-25.0,26.7],[-17.2,24.7],
 [-9.0,7.2],[-6.2,4.5],[2.6,7.6],[-9.6,11.6],[6.6,11.6],[-5.6,15.2],[11.6,13.2],[17.8,15.8],[9.2,18.4],[14.8,2.9],[12.45,-1.2],[23.6,4.2],[-9.6,23.0],[-5.0,25.2],[0.2,27.2],[9.8,27.2],[15.0,25.2],[19.8,23.0],
 [28.9,6.3],[32.5,1.4],[42.1,1.4],[37.4,-3.0],[48.4,7.2],[32.8,13.1],[41.2,15.5],[48.0,12.3],[29.4,18.2],[27.0,22.6],[34.4,24.4],[44.6,24.4],[50.4,26.6],[38.2,28.8],
 [55.4,2.4],[59.6,5.6],[56.4,9.8],[66.4,2.4],[73.6,2.4],[80.0,-1.0],[64.8,15.4],[81.4,15.4],[70.2,19.2],[78.0,19.2],[73.9,22.4],
 [-67.8,-6.7],[-63.9,-11.8],[-56.0,-8.1],[-53.0,-14.2],[-46.8,-10.4],[-38.9,-12.6],[-31.1,-9.2],[-23.0,-12.2],[-23.6,-6.8],[-16.3,-9.2],[-7.4,-7.2],[.4,-9.8],[3.9,-14.2],[8.5,-11.6],[17.8,-8.8],[21.0,-14.2],[32.4,-9.6],[47.4,-7.4],[35.6,-13.6]];
// Corners to draw once behind the curtain.
G.visit=[[-100,3],[-90,4],[-80,3],[-72,6],[-90,14],[-78,12],[-76,20],[-88,18]];
})(window.W);
