// Chapter Six, The Great Wheel: where everything is. Four islands on chains, and the wheel between them. Every ledge was measured on the paintings (geo.py).
(function(G){
'use strict';
const S=-2.6,F1=9.6,F2=21.8,F3=34.8,HY=-90,TY=200;Object.assign(G,{LOW:S,TOP:S,HY,TY,FL:[S,F1,F2,F3]});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick an owl is. moth, hot, ice: how long things last. ram: how fast the beetle charges. slide: how fast the rim runs. beat: how long his wings warn. light: how long Gold's ribbon lasts.
G.MODES={gentle:{away:8,count:.95,luck:5,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:.74,dive:8.6,rest:3.2,hint:.45,swing:.7,ice:1.7,ram:.62,moth:4,hot:2.3,slide:.86,look:1.45,ear:.55,hide:8,melt:2.2,beat:3.4,light:2.9,soft:true},brave:{away:14,count:.5,luck:3,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.34,dive:12,rest:1.5,hint:1,swing:.4,ice:1,ram:1,moth:1,hot:1,slide:1.05,look:1,ear:1,hide:5,melt:1,beat:2.3,light:2.1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// The great wheel: middle and radius. The wheel in the pit that turns it.
G.WH={x:-1.1,y:14.4,R:16.4};G.DR={x:0,y:-10.6,R:5.6};
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
// Five storeys, eight wide: the pit and the sea at the bottom, the crown and the snow village on top.
const X0=k=>-125.1+30.6*k,Y1={'-1':-3.6,0:9,1:21.6,2:34.2,3:46.8},YO={'-1':[-99,-4.5],0:[-4.5,8.1],1:[8.1,20.7],2:[20.7,33.3],3:[33.3,99]};
const AT=G.AT6={landing:[0,0],drift:[0,1],roots:[1,0],tree:[1,1],kettles:[1,2],peak:[1,3],mill:[2,0],lane:[2,1],slope:[2,2],snowtown:[2,3],pitl:[3,-1],footl:[3,0],hubl:[3,1],riml:[3,2],crownl:[3,3],pitr:[4,-1],footr:[4,0],hubr:[4,1],rimr:[4,2],crownr:[4,3],reef:[5,-1],quay:[5,0],market:[5,1],gate:[5,2],grotto:[6,-1],seatower:[6,0],theatre:[6,1],roofs:[6,2],light:[7,0],lamp:[7,1]};
// Where filmed ripples start in each picture, from above.
const WT={pitl:-15.6,pitr:-15.6,quay:-4.1,seatower:-4.1};
const has=(c,r)=>Object.values(AT).some(([a,b])=>a===c&&b===r);
const place=id=>{const [c,r]=AT[id],yo=[...YO[r]];if(!has(c,r+1))yo[1]=99;if(!has(c,r-1))yo[0]=-99;return {id,art:id,x0:X0(c),y1:Y1[r],row:r,own:[has(c-1,r)?X0(c)+2.7:-999,has(c+1,r)?X0(c)+33.3:999],yo,light:'plain',dim:0,wt:WT[id],low:r<0};};
// In the order in which they arrive: the first two before play begins.
G.places=['landing','roots','drift','mill','tree','footl','lane','pitl','hubl','pitr','hubr','footr','slope','kettles','quay','market','riml','rimr','seatower','reef','theatre','gate','grotto','snowtown','peak','light','lamp','roofs','crownl','crownr'].map(place);
const F={x0:-125.1,x1:125.1,y0:-4.5,y1:46.7,min:-124.3,max:124.3};
G.bounds={far:{...F,y1:34.2},top:F,pit:{x0:-33.3,x1:28.2,y0:-17.95,y1:46.7,min:-30.2,max:28.2},sea:{x0:28.2,x1:94.4,y0:-17.95,y1:46.7,min:33.5,max:92.0},hollow:F,low:{x0:-33.3,x1:28.2,y0:-17.95,y1:46.7,min:-30.2,max:28.2}};
G.sea={a:999,b:1000,y:-50,k:0,in:false,parts:[[999,1000]],show:[],at:()=>null};
G.well={a:998,b:999,x:998.5,top:0};
// 1 under the open sky, 3 the pit under the wheel, 5 the sea
G.part=(y,x)=>y<-4.2?x>-31&&x<29?3:x>33&&x<92.5?5:1:1;
// Near the edge of the pit the picture may look down into it.
const crane={...F,y1:49.4},edge={...F,y0:-9.5},zs={1:F,3:G.bounds.pit,5:G.bounds.sea};
G.zone=(y,x)=>{x=x??G.girl?.x??0;const p=G.part(y,x);return p===1&&x>-21&&x<20&&y<8?edge:p===1&&x<-82&&y>42.5?crane:zs[p];};
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// Which place, painted or not yet: the one whose picture really shows this spot, if there is a choice.
G.roomAt=(x,y)=>{let r='';for(const p of G.places)if(y>=p.yo[0]&&y<p.yo[1]&&x>=p.own[0]&&x<p.own[1]){if(x>=p.x0&&x<p.x0+36&&y<p.y1+.2&&y>p.y1-14.6)return p.id;r=r||p.id;}return r;};
// Under a roof: the pit, the sea, the hall of roots, the kettle house.
G.inside=(x,y)=>y<-4.2?x>-33&&x<94:y<8.3?x>-92&&x<-60.6:y>20.7&&y<33.6?x>-92&&x<-60.6:false;
// Water to swim in. L: its level, lo: its bed.
const wat=(id,a,b,L,lo,...pl)=>pl.map(([place,p,q])=>({id,place,a:p??a,b:q??b,A:a,B:b,L,lo}));
G.waters=[...wat('sump',-6.4,6.0,-15.6,-17.6,['pitl',-6.4,0],['pitr',0,6.0]),...wat('sea',33.5,92.0,-4.1,-16.8,['quay',33.5,60.7],['seatower',60.7,92.0])];
G.pools=[];G.vents=[];G.jetSpots=[];G.shells=[];G.kettles=[];G.cushions=[];G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];G.fires=[];G.coals={a:999,b:1000,y:-999};G.coalAt=()=>false;
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
/*GROUND*/G.ground=[
 // landing
 [-124.9,-113.2,-2.56,'grass'],[-106.9,-101.1,-1.42,'grass'],[-97,-91.6,-2.52,'grass'],[-121.2,-115.7,4.72,'grass'],[-110.3,-104,3.35,'grass'],[-100.8,-95,4.78,'grass'],[-115.6,-111.8,0.75,'grass'],
 // drift
 [-117.9,-111.6,10.28,'grass'],[-107.9,-101.5,12.1,'grass'],[-99,-94.7,10.5,'grass'],[-122.1,-115.7,14.98,'grass'],[-111,-104.2,17,'grass'],[-101.3,-95,15.28,'grass'],
 // roots
 [-91.8,-60.6,-2.6,'stone'],[-88.7,-83.5,-0.1,'stone'],[-73.5,-68.3,0.05,'stone'],[-87.2,-81.8,4.65,'stone'],[-70.9,-64.9,4.9,'stone'],[-81,-74.6,-1.58,'stone'],
 // tree
 [-91.8,-81.6,9.62,'grass'],[-73.4,-60.6,9.62,'grass'],[-90.5,-84.7,12,'wood'],[-88.6,-82.6,16.6,'wood'],[-71.5,-65.5,12,'wood'],[-72.6,-66.6,16.6,'wood'],[-80.9,-74.4,18.2,'wood'],
 // kettles
 [-91.9,-60.6,21.78,'wood'],[-91.3,-85.3,24.25,'wood'],[-90.8,-84.4,28.62,'wood'],[-81.3,-73.4,27.3,'stone'],[-71.2,-65.6,24.25,'wood'],[-70.5,-64.4,28.62,'wood'],
 // peak
 [-92,-82.3,34.9,'snow'],[-80.3,-74.9,36.3,'ice'],[-71,-60.6,34.9,'snow'],[-89.3,-83.2,39,'snow'],[-72,-65.6,39.25,'snow'],[-82.3,-75.4,41.65,'snow'],
 // mill
 [-61.2,-35.7,-2.58,'stone'],[-59.6,-55.3,-0.82,'wood'],[-54.9,-49.2,2.12,'tile'],[-60.1,-54.5,4.84,'tile'],[-44.1,-38.9,-1.13,'wood'],[-42,-36.3,2.36,'tile'],[-47.3,-41.7,5.04,'tile'],
 // lane
 [-61.2,-35.7,9.45,'stone'],[-59.3,-53.7,12.15,'tile'],[-56.9,-51.2,14.62,'tile'],[-43.7,-37.7,12.3,'tile'],[-58.8,-55,17.25,'tile'],[-41.5,-35.7,16.5,'tile'],
 // slope
 [-61.2,-52.2,21.9,'snow'],[-50.2,-44,23.72,'snow'],[-42.7,-34.8,21.75,'snow'],[-58.9,-52.7,26.3,'snow'],[-48.9,-42.2,28.6,'snow'],[-40.4,-34.3,26.1,'snow'],[-60,-54.2,31.2,'snow'],
 // snowtown
 [-61.2,-47.2,34.88,'snow'],[-44.8,-37.1,34.55,'snow'],[-58.5,-52.8,37.6,'snow'],[-52.5,-45.3,40,'snow'],[-43.4,-36.9,38.7,'snow'],
 // pitl
 [-30.2,-6.4,-14.62,'stone'],[-29.2,-23.4,-9.62,'stone'],[-21.4,-15.8,-12.2,'wood'],[-14,-8.1,-9.6,'wood'],[-21.25,-19.65,-10.89,'wood'],[-15.35,-13.75,-13.34,'wood'],
 // footl
 [-28.2,-13.2,-2.56,'stone'],[-27.7,-22.2,-0.15,'wood'],[-25.1,-19.2,2.28,'stone'],[-28.2,-23.2,4.7,'stone'],
 // hubl
 [-28.5,28.3,9.62,'stone'],[-5,2.8,11.64,'stone'],[-28,-22.3,11.87,'stone'],[-25,-18.7,14.2,'wood'],[-28.3,-22.2,16.5,'stone'],
 // riml
 [-28.5,-19.8,21.9,'stone'],[-27.6,-21.4,24.5,'wood'],[-23.4,-17.1,26.88,'stone'],[-28.2,-22.8,29.38,'stone'],
 // crownl
 [-30.2,29.4,35.02,'stone'],[-26.6,-20.3,37.43,'stone'],[-16.1,-10.2,37.68,'stone'],
 // pitr
 [6,28.2,-14.24,'stone'],[23,27.9,-9.38,'stone'],[15.5,21.1,-11.65,'wood'],[7.6,13.4,-9.05,'wood'],[19.35,20.95,-10.34,'wood'],[13.3,14.9,-12.96,'wood'],
 // footr
 [12.2,28.9,-2.58,'stone'],[21.6,27.9,-0.2,'wood'],[18.3,24.7,2.22,'stone'],[22,28.8,4.64,'stone'],
 // hubr
 [22.1,28.1,12.12,'stone'],[18.4,25,14.72,'wood'],[21.9,28.2,17.08,'stone'],
 // rimr
 [19.7,29.2,21.82,'stone'],[21.1,27.4,24.38,'wood'],[17,23.8,26.82,'stone'],[22.8,28.9,29.3,'stone'],
 // crownr
 [19.8,26,37.35,'stone'],[9.9,15.8,37.52,'stone'],
 // quay
 [34.1,45.7,-2.62,'stone'],[51.3,58.7,-2.62,'stone'],[36.2,41.9,-0.58,'wood'],[39.6,45,2.5,'tile'],[35.9,41,4.85,'tile'],[46.3,51.1,1.52,'wood'],[52,55.8,2.45,'tile'],[55.2,58.3,4.85,'tile'],
 // market
 [34.6,60.7,9.7,'stone'],[37.2,43,12.5,'tile'],[39.9,45.9,14.78,'tile'],[47.5,53.2,12.55,'tile'],[50.2,56.4,15.15,'tile'],[36.1,41.9,17.55,'tile'],[55.2,61.1,17.78,'tile'],
 // gate
 [34.8,60.8,21.74,'stone'],[36.3,42,24.78,'tile'],[38.5,44,29.2,'tile'],[44.4,52.4,31.05,'tile'],[54.3,58.5,24.78,'tile'],[52.6,58.4,28.9,'tile'],
 // seatower
 [58.6,73,-2.9,'stone'],[79.1,92,-2.9,'stone'],[62.5,68.5,-0.25,'wood'],[65.3,71.6,2.15,'stone'],[80.1,84.1,0.1,'wood'],[84.2,91.2,2.27,'stone'],[73.4,79.4,4.33,'wood'],
 // theatre
 [60.6,89,9.48,'wood'],[70,82.6,10.93,'wood'],[63.9,69.1,12.55,'wood'],[84,89.2,12.75,'wood'],[64.9,71.1,16.74,'wood'],[81.6,87.8,16.88,'wood'],
 // roofs
 [60.5,70.6,22.05,'tile'],[71.8,79.6,24.6,'tile'],[81.6,91.2,22.05,'tile'],[63.4,69.6,26.88,'tile'],[74.4,81.4,29.57,'tile'],[84.4,90.2,26.88,'tile'],
 // light
 [91.8,99,-2.87,'stone'],[102,107.4,-0.75,'grass'],[108.9,124.2,-0.98,'stone'],[118.2,123.6,2,'stone'],[94.4,100.5,2.05,'grass'],[102.2,108,4.42,'grass'],
 // lamp
 [109.9,121.5,12.47,'stone'],[94.2,101,9.95,'grass'],[102.7,108.4,11.96,'grass'],[96.4,102.2,15.38,'grass'],[112,119.6,17.15,'tile']];/*END*/
// The floors she can't drop through: whole storeys of stone.
const thick=G.ground.filter(([a,b,y])=>b-a>11&&y>-4);
G.canDrop=(x,y)=>{if(y<-13)return false;if(thick.some(([a,b,t])=>x>a-.1&&x<b+.1&&Math.abs(t-y)<.05))return false;for(const [a,b,t,k] of G.ground)if(x>a-.1&&x<b+.1&&Math.abs(t-y)<.05&&(k==='grass'||k==='tile'||k==='snow'||k==='stone'&&y<-4))return false;let t=-99;for(const [a,b,q] of G.ground)if(x>a&&x<b&&q<y-.3&&q>t)t=q;return t>-90&&G.roof(x,t+.1)>y-.2&&!G.solidAt(x,y-.5);};
G.solidAt=(x,y)=>G.rock.some(([a,b,lo,hi])=>x>a&&x<b&&y>lo&&y<hi);
// Solid: [from, to, bottom, top].
G.rock=[[-34,-30.2,-18,-4.3],[28.2,33.5,-18,-4.3],[92.0,96,-18,-4.3],[-34,-6.5,-18,-14.8],[6.1,31,-18,-14.45],[34.1,45.6,-5.35,-2.8],[51.4,73.0,-5.35,-2.95],[79.2,92,-5.35,-3.05],[-30.2,-13.3,-4.2,-2.75],[12.3,28.2,-4.2,-2.75]];
G.walls=[];
// What is overhead. [from, to, height], and where it is open.
const CEIL=[[-31,-13.2,-3.9,[]],[12.2,29,-3.9,[]],[33.5,45.45,-5.35,[]],[51.55,72.85,-5.35,[]],[79.35,92,-5.35,[]],[-92,-60.6,8.4,[[-81.3,-73.6]]],[-61.2,-35.7,8.2,[]],[-92,-60.6,20.6,[]],[-92,-60.6,33.7,[[-80.1,-75.1]]],[34.6,60.7,8.5,[]],[60.6,89,8.4,[]],[34.8,60.8,20.5,[]],[60.5,91.2,20.2,[]],[-30.2,29.4,33.8,[]]];G.CEIL=CEIL;
G.roof=(x,y)=>{for(const [a,b,h,open] of CEIL)if(x>a&&x<b&&y<h&&y>h-12.6&&!open.some(([p,q])=>x>p&&x<q))return h;return 999;};
G.caves=[];G.poolAt=()=>null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
// While she drops through a ledge, that one doesn't hold her.
G.skip={y:-999,t:0};
G.floor=(x,y,was)=>{let best=-999;const sk=G.skip.t>0?G.skip.y:-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best&&Math.abs(t-sk)>.06)best=t;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best&&Math.abs(h-sk)>.06)best=h;}
  if(best<-900){for(const w of G.waters)if(w.L>w.lo&&x>=w.a-.2&&x<=w.b+.2&&was>w.lo-1&&was<w.lo+40)return w.lo;if(G.part(was,x)===3)return -17.7;}return best;};
// Under the islands there is nothing but clouds.
G.abyss=(x,y)=>y<-6.2&&G.part(y,x)===1;
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k==='tile'?'stone':k||'stone';};
G.kindRaw=(x,y)=>{let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y,from);x=G.clamp(x,Z.min,Z.max);if(G.placeOf&&Math.abs(x-from)<2){const r=G.roomAt(x,y+.5);if(r&&!G.placeOf(r)&&r!==G.roomAt(from,y+.5)){G.waitAt=.5;x=from;}}for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-900)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
// The first solid face something of this size runs into between two points, or null: {x, wall}.
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;const t=(a,b,lo,hi,w)=>{if(y+.1>=hi||y+h<=lo)return;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:w};};for(const [a,b,lo,hi] of G.rock)t(a,b,lo,hi,null);for(const w of G.walls)if(w.on)t(w.a,w.b,w.lo(),w.hi(),w);return best;};
G.shaftAt={x0:999,x1:1000,y:-999,h:1};G.gateShut=false;
// This time nobody hides.
G.hides=[];G.hideAt=()=>null;G.hideFor=()=>null;
// ---- Lanterns: x, y, length of rope, standing?, reach of the light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from.
const st=(x,y,r=2.6)=>[x,y+.02,0,true,r],mo=(x,y,l=.5,r=3.0)=>[x,y+l+.85,l,false,r];
G.lampSpots=[st(-123.6,-2.56),st(-104.6,-1.42),mo(-110.2,1.2),mo(-99.0,1.8),
 mo(-112.4,7.4),mo(-103.0,7.8),mo(-110.2,13.6),mo(-101.0,14.0),st(-106.0,12.1),mo(-92.8,13.4),
 st(-90.2,S),st(-66.4,S),mo(-77.6,3.4),mo(-62.8,2.2),
 st(-84.0,9.62),st(-62.4,9.62),mo(-77.6,8.6),mo(-77.2,14.6),mo(-63.2,14.6),
 st(-52.4,S),st(-37.0,S),mo(-50.6,5.4),mo(-32.2,-.6),mo(-31.8,7.0),
 st(-60.4,9.45),st(-36.8,9.45),mo(-32.2,12.0),mo(-51.4,18.6),
 st(-60.3,21.9),st(-36.0,21.75),mo(-51.6,26.6),mo(-32.2,25.0),mo(-46.0,33.4),
 st(-62.2,21.78),st(-82.6,21.78),mo(-61.4,30.6),mo(-82.6,31.2),
 st(-60.0,34.88),st(-40.8,34.55),mo(-32.6,33.2),mo(-46.4,43.0),
 st(-84.2,34.9),st(-62.0,34.9),mo(-73.6,42.4),mo(-87.0,42.8),
 st(-26.4,-2.56),st(-15.2,-2.56),mo(-16.4,5.4),st(-28.8,-14.62,2.8),st(-8.4,-14.62,2.8),mo(-3.0,-5.4),mo(3.0,-5.4),st(26.6,-14.24,2.8),st(26.6,-2.58),
 st(-20.0,F1),st(18.6,F1),mo(-15.8,12.8),mo(15.8,12.8),mo(16.4,5.4),
 st(-20.6,21.9),mo(-16.4,24.4),mo(-32.0,32.0),st(20.8,21.82),mo(16.4,24.4),mo(31.8,32.0),
 st(-28.4,35.02),st(27.6,35.02),mo(-18.0,38.6),mo(18.0,38.6),
 st(35.2,-2.62),st(53.0,-2.62),mo(31.8,-.6),mo(31.8,4.2),mo(49.0,5.4),
 st(60.2,-2.9),st(80.4,-2.9),mo(62.4,2.4),mo(76.4,1.0),
 st(95.0,-2.87),st(110.4,-.98),mo(101.0,1.4),mo(108.2,1.6),mo(92.6,6.6),mo(91.6,12.4),
 st(34.9+.6,9.7),st(59.0,9.7),mo(31.8,12.2),mo(46.8,17.6),st(61.6,9.48),st(88.0,9.48),mo(62.4,15.0),mo(77.0,15.0),
 mo(108.8,8.4),mo(103.2,8.0),mo(109.0,15.0),mo(106.6,18.2),st(111.0,12.47),
 st(35.6,21.74),st(59.6,21.74),mo(31.8,24.4),mo(47.2,27.0),mo(92.8,19.6),
 mo(62.0,26.0),mo(71.2,27.4),mo(82.8,26.0),st(72.6,24.6)].map(q=>[...q,G.roomAt(q[0],q[1]+.6)]);
G.start={x:-121.4,y:-2.56};G.climb=[];G.portraits=[];
// Gold, chained in the middle of the wheel.
G.lair={gold:[-1.1,13.5]};G.cages={};
// Where a wave of light starts when a chain breaks.
G.corner={vale:[-77.5,12],snow:[-77.6,36],silver:[62,1],moon:[48.4,24],hub:[-1.1,14],pit:[0,-10]};
// Arches in the towers with a winding stair behind them, and the door of the lighthouse. In the left half of an arch it goes down, in the right half up.
const ar=(x,y)=>[{place:G.roomAt(x-.55,y+.5),x:x-.55,y},{place:G.roomAt(x+.55,y+.5),x:x+.55,y}],[p0,p1]=ar(-28.6,-9.62),[l0,l1]=ar(-25.9,4.7),[m0,m1]=ar(-25.2,16.5),[n0]=ar(-26.0,29.38),[q0,q1]=ar(25.9,4.64),[r0,r1]=ar(24.7,17.08),[s0]=ar(26.0,29.3);
G.stairs=[{id:'s-pit',up:l0,down:p1},{id:'s-hubl',up:m0,down:l1},{id:'s-riml',up:n0,down:m1},{id:'s-hubr',up:r0,down:q1},{id:'s-rimr',up:s0,down:r1},{id:'s-light',up:{place:'lamp',x:112.5,y:12.47},down:{place:'light',x:115.8,y:-.98}}];
G.lifts=[];G.boats=[];G.folk=[];G.windGates=[];G.decor={snowtown:[['rocks6',-54.66,31.96,11.44,-.4]],theatre:[['buds6',62.54,18.84,4.31,1.6]]};
// Moths come in twos.
const twice=L=>L.flatMap(f=>f.kind==='moth'?[{...f,n:0},{...f,x:f.x+1.1,y:f.y+.5,n:1}]:[f]);
G.foeSpots=twice([{kind:'owl',x:-104,y:6.4,a:-116,b:-97},{kind:'owl',x:-48,y:6.8,a:-58,b:-38},{kind:'owl',x:-46,y:31.4,a:-57,b:-37},{kind:'owl',x:20,y:18.8,a:8,b:26},{kind:'owl',x:56,y:6.6,a:38,b:60},{kind:'owl',x:104,y:6.8,a:95,b:112},{kind:'owl',x:74,y:31.6,a:62,b:88},
 {kind:'beetle',x:-69,y:S,a:-74,b:-62.5},{kind:'beetle',x:-44,y:9.45,a:-51,b:-37.5},{kind:'beetle',x:14,y:F1,a:6,b:26},{kind:'beetle',x:20,y:-14.24,a:9,b:26},{kind:'beetle',x:54,y:21.74,a:53,b:59.4},{kind:'beetle',x:-56,y:34.88,a:-59.4,b:-48.4},
 {kind:'cinder',x:-66,y:21.78,a:-71,b:-63.4},{kind:'cinder',x:-20,y:-14.62,a:-26,b:-10},{kind:'cinder',x:55,y:9.7,a:47,b:58},{kind:'cinder',x:68,y:-2.9,a:62.6,b:72},
 {kind:'moth',x:-86,y:3.4},{kind:'moth',x:-56,y:13.4},{kind:'moth',x:41,y:15.8},{kind:'moth',x:86,y:14.6},{kind:'moth',x:65,y:25.2},{kind:'moth',x:-22,y:-6.6}]).map(f=>({...f,place:G.roomAt(f.x,f.y+.6)}));
// ---- Wish seeds: small stars over the ledges ----
G.seedSpots=/*SEEDS*/[[-119.7,-1.3],[-104.1,0.2],[-93.9,-1.2],[-107.2,4.8],[-97.4,6.5],[-114.1,2.2],[-114.6,11.5],[-104.1,13.7],[-97.1,11.8],[-108.2,18.4],[-98.3,17.0],[-82.4,-1.1],[-69.3,-1.1],[-86.6,1.1],[-70.9,1.6],[-84.0,6.0],[-77.7,-0.2],[-86.1,11.3],[-67.0,11.1],[-87.4,13.2],[-86.2,18.2],[-68.6,13.3],[-78.1,19.6],[-48.5,-1.1],[-57.0,0.7],[-52.4,3.4],[-57.2,6.4],[-40.9,0.2],[-44.3,6.5],[-48.5,10.9],[-56.6,13.6],[-53.7,15.9],[-41.2,13.9],[-56.9,18.6],[-82.5,23.3],[-69.4,23.3],[-88.2,26.0],[-87.0,30.1],[-77.6,28.6],[-68.2,25.8],[-68.0,29.9],[-46.7,25.1],[-39.2,23.5],[-55.8,27.8],[-45.1,29.9],[-37.7,27.7],[-57.0,32.5],[-77.8,37.7],[-65.6,36.6],[-86.8,40.5],[-68.9,40.5],[-78.5,43.2],[-54.2,36.4],[-55.2,39.0],[-49.3,41.7],[-40.0,40.2],[-26.5,-8.0],[-18.4,-10.9],[25.8,-7.7],[17.8,-10.2],[10.5,-7.8],[-20.7,-1.1],[-25.3,1.2],[-25.1,6.1],[20.5,-1.1],[25.0,1.3],[20.9,3.5],[25.3,6.2],[-11.5,11.1],[12.4,11.1],[-25.1,13.3],[-21.4,15.9],[-25.6,18.0],[25.2,13.4],[22.3,16.3],[24.8,18.4],[-25.1,25.9],[-20.4,28.6],[-25.1,30.9],[24.0,23.1],[24.2,25.9],[20.9,28.1],[-12.3,36.5],[12.7,36.5],[-22.9,39.2],[-13.4,39.2],[23.1,38.6],[12.3,39.1],[39.8,-1.3],[38.6,0.8],[42.3,4.2],[38.9,6.3],[48.3,2.8],[54.0,4.0],[57.4,6.2],[65.8,-1.4],[85.5,-1.4],[64.9,1.5],[68.3,3.6],[82.5,1.4],[87.2,3.8],[76.4,5.7],[104.3,0.7],[116.6,0.5],[121.5,3.5],[97.2,3.3],[105.3,6.0],[115.1,13.8],[105.9,13.4],[98.8,17.1],[115.8,18.6],[47.7,11.2],[39.7,14.1],[43.0,16.1],[53.1,16.6],[39.2,19.3],[57.6,19.3],[74.8,11.0],[76.3,12.4],[66.0,13.9],[68.5,18.1],[84.3,18.6],[47.8,23.2],[39.8,26.0],[41.0,30.8],[48.6,32.4],[55.4,30.3],[65.9,23.8],[75.2,26.1],[86.4,23.3],[67.0,28.4],[77.5,30.9],[40.0,-9.6],[56.5,-8.2],[66.4,-9.4],[77.6,-12.4],[86.4,-7.8],[50.2,-14.6],[-2.6,-14.9]];
G.visit=[[-122,0],[-110,2],[-98,0],[-88,0],[-78,2],[-66,2]];
})(window.W);
