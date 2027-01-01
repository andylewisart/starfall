// Chapter Five, The Cupboard: where everything is in the king's house. The pictures were painted to match; every ledge was measured on them.
(function(G){
'use strict';
const S=-2.6,F1=9.6,F2=21.8,F3=34.8,HY=-90,TY=200;Object.assign(G,{LOW:S,TOP:S,HY,TY,FL:[S,F1,F2,F3]});G.XW=36;G.YH=14.4;
// ---- Gentle or brave ----------------------------------------------------------------------------------------------------
// away: how long a frightened dragon stays away. see: how quick an owl is. moth, hot, ice: how long things last. ram: how fast the servant trots. slide: how fast the train goes. ear: how well he hears. hide: seconds to hide.
G.MODES={gentle:{away:8,count:.95,luck:5,pace:.62,near:.22,far:.55,coyote:.17,buf:.22,float:5.2,see:1.35,dive:7.6,rest:5,hint:.45,swing:.7,ice:1.7,ram:.62,moth:4,hot:2.3,slide:.86,look:1.45,ear:.55,hide:8,melt:2.2,soft:true},brave:{away:14,count:.5,luck:3,pace:1.0,near:.48,far:.85,coyote:.10,buf:.13,float:3.6,see:.62,dive:10.5,rest:2.6,hint:1,swing:.4,ice:1,ram:1,moth:1,hot:1,slide:1.05,look:1,ear:1,hide:5,melt:1}};
G.mode='gentle';Object.defineProperty(G,'D',{get:()=>G.MODES[G.mode]});
// ---- Places. Each has its own painting; `own` and `yo` say which part of the world it draws. Neighbours share a strip that is the same in both. ----
// Five storeys: cellars, ground floor, first and second floor with the roofs beside them, and the head of the owl. Seven wide.
const X0=k=>-104.8+30.6*k,Y1={'-1':-3.6,0:9,1:21.6,2:34.2,3:46.8},YO={'-1':[-99,-4.5],0:[-4.5,8.1],1:[8.1,20.7],2:[20.7,33.3],3:[33.3,99]};
const AT=G.AT5={bridge:[0,0],isles:[0,1],porch:[1,0],ball:[1,1],roofl:[1,2],cistern:[2,-1],lobby:[2,0],music:[2,1],loft:[2,2],study:[2,3],puddles:[3,-1],hall:[3,0],gallery:[3,1],dome:[3,2],nursery:[3,3],pipes:[4,-1],ships:[4,0],wardrobe:[4,1],winter:[4,2],observ:[4,3],furnace:[5,-1],kitchen:[5,0],carousel:[5,1],roofr:[5,2],yard:[6,0],tower:[6,1]};
// Where filmed ripples start in each picture, from above.
const WT={cistern:-14.9,puddles:-14.9,pipes:-15.5,furnace:-16.0};
const has=(c,r)=>Object.values(AT).some(([a,b])=>a===c&&b===r);
const place=id=>{const [c,r]=AT[id],yo=[...YO[r]];if(!has(c,r+1))yo[1]=99;if(!has(c,r-1))yo[0]=-99;return {id,art:id,x0:X0(c),y1:Y1[r],row:r,own:[has(c-1,r)?X0(c)+2.7:-999,has(c+1,r)?X0(c)+33.3:999],yo,light:'plain',dim:0,wt:WT[id],low:r<0};};
// In the order in which they arrive: the first two before play begins.
G.places=['bridge','isles','porch','ball','hall','lobby','gallery','roofl','ships','music','dome','kitchen','loft','puddles','cistern','wardrobe','winter','pipes','carousel','furnace','yard','tower','roofr','study','nursery','observ'].map(place);
const F={x0:-104.8,x1:114.4,y0:-4.5,y1:34.2};
// hollow is the head of the owl.
G.bounds={far:F,top:{...F,min:-104.0,max:113.6},low:{x0:-43.5,x1:82.6,y0:-17.95,y1:-3.75,min:-42.8,max:80.9},hollow:F,tower:{x0:-42.2,x1:51.0,y0:32.7,y1:46.7,min:-41.0,max:49.2}};
G.sea={a:999,b:1000,y:-50,k:0,in:false,parts:[[999,1000]],show:[],at:()=>null};
G.well={a:998,b:999,x:998.5,top:0};
// 1 the house and round it, 2 the head of the owl, 3 the cellars
G.part=(y,x)=>y>33.3&&x>-43.5&&x<52.5?2:y<-4.2&&x>-43.5&&x<82.5?3:1;
G.zone=(y,x)=>[G.bounds.hollow,G.bounds.top,G.bounds.tower,G.bounds.low][G.part(y,x??G.girl?.x??0)];
G.placeAt=(x,y)=>G.tiles.find(q=>y>=q.def.yo[0]&&y<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
// Which room, painted or not yet: the one whose picture really shows this spot, if there is a choice.
G.roomAt=(x,y)=>{let r='';for(const p of G.places)if(y>=p.yo[0]&&y<p.yo[1]&&x>=p.own[0]&&x<p.own[1]){if(x>=p.x0&&x<p.x0+36&&y<p.y1+.2&&y>p.y1-14.6)return p.id;r=r||p.id;}return r;};
G.inside=(x,y)=>y<-4.2?x>-43:y>33.3?true:y<8.4?x>-38.4&&x<83.9:y<20.9?x>-69.1&&x<82.5:x>-42&&x<52;
// Water to swim in. L: its level, lo: its bed. The level in the puddle cellar and in the ship hall changes.
const wat=(id,a,b,L,lo,...pl)=>pl.map(([place,p,q])=>({id,place,a:p??a,b:q??b,A:a,B:b,L,lo}));
G.waters=[...wat('cis',-32.35,-24.25,-15.2,-17.7,['cistern']),...wat('pud',-6.65,12.45,-15.2,-17.45,['puddles']),...wat('deep',17.7,81.2,-15.7,-17.7,['pipes',17.7,50.9],['furnace',50.9,81.2]),...wat('ship',26.95,44.05,-9,-3.3,['ships'])];
G.pools=[];G.vents=[];G.jetSpots=[];G.shells=[];G.kettles=[];G.cushions=[];G.lightSpots=[];G.embers=[];G.buds=[];G.wells=[];G.fires=[];G.coals={a:999,b:1000,y:-999};G.coalAt=()=>false;
// ---- [from, to, height, kind of ground]. You can jump up through every one and stand on its top. ----
G.ground=[
 // the bridge: near bank, rope bridge in pieces, islets on chains
 [-104.8,-98.6,S,'grass'],[-97.6,-92.7,-2.72,'wood'],[-90.4,-85.7,-1.2,'grass'],[-83.9,-79.0,-2.28,'wood'],[-95.6,-91.4,1.2,'grass'],[-87.2,-82.6,3.2,'grass'],[-100.7,-96.4,5.0,'grass'],[-92.9,-88.5,7.0,'grass'],
 [-102.1,-96.5,11.0,'grass'],[-93.7,-88.3,13.0,'grass'],[-84.8,-79.4,11.4,'grass'],[-99.2,-94.3,16.4,'grass'],[-88.2,-82.4,17.6,'grass'],
 // the forecourt: steps, crates, feather cornices, the sill under the flap
 [-77.6,-38.6,S],[-64.4,-50.0,-1.68],[-62.9,-51.6,-.77],[-72.0,-67.4,-.26,'wood'],[-46.9,-41.3,4.56],[-74.7,-69.1,2.55,'tile'],[-70.4,-66.7,5.48,'tile'],
 // the ballroom
 [-68.9,-41.4,F1,'wood'],[-66.4,-55.1,10.85,'balls'],[-68.9,-67.5,13.22,'wood'],[-51.5,-46.2,12.72,'wood'],[-46.7,-43.5,15.96,'wood'],[-65.85,-57.95,16.74,'wood'],
 // the roof on the left
 [-73.9,-65.5,21.43,'tile'],[-64.5,-55.8,24.48,'tile'],[-54.3,-42.8,22.25,'tile'],[-61.0,-52.9,28.87,'tile'],[-48.7,-42.4,26.69,'tile'],
 // the cistern
 [-40.5,-33.6,-9.17],[-31.1,-25.9,-11.32],[-23.15,-17.5,-9.15],[-16.4,-12.7,-9.15],[-12.8,-6.7,-8.95],[-43.5,-36.6,-14.3],[-36.8,-32.35,-14.1],[-24.25,-20.7,-14.3],[-20.8,-16.3,-14.1],
 // the entrance hall with the winding stair
 [-38.2,-10.2,S,'wood'],[-38.2,-36.6,-.35,'wood'],[-37.3,-32.1,2.2,'wood'],[-38.2,-36.9,4.56,'wood'],[-36.35,-30.65,7.1,'wood'],[-27.15,-21.0,-.36,'wood'],[-19.25,-13.1,2.2,'wood'],[-26.6,-21.9,4.38,'wood'],
 // the music room
 [-41.4,-34.05,F1,'wood'],[-30.7,-10.2,F1,'wood'],[-40.7,-35.1,13.74,'wood'],[-29.1,-24.9,12.1,'drum'],[-22.5,-15.6,12.36,'wood'],[-33.75,-27.2,16.44,'wood'],[-17.8,-11.55,16.15,'wood'],
 // the kite loft
 [-42.0,-10.2,F2,'wood'],[-38.2,-33.5,25.68,'wood'],[-30.9,-23.7,28.25,'wood'],[-20.45,-12.95,25.8,'wood'],
 // his study
 [-42.2,-10.2,F3,'wood'],[-29.7,-21.8,37.24,'wood'],[-36.35,-31.7,39.5,'wood'],[-16.2,-10.8,38.8,'wood'],
 // the puddle cellar
 [-4.65,-.1,-10.63,'wood'],[2.96,7.3,-9.07,'wood'],[12.4,17.7,-8.76],[-3.1,.9,-14.16],[8.0,11.85,-12.67],
 // the hall of toys
 [-10.4,20.4,S,'wood'],[-10.5,-5.55,-.24,'wood'],[-10.65,-6.9,2.2,'wood'],[-10.0,-5.1,4.66,'wood'],[-.8,3.9,-.29,'drum'],[5.2,11.3,2.04,'wood'],[-1.9,2.9,4.44,'wood'],[3.9,8.7,6.96,'wood'],[12.9,17.75,-.24,'wood'],[16.1,20.7,2.2,'wood'],[12.6,16.9,4.66,'wood'],
 // the gallery
 [-10.4,-1.95,F1,'wood'],[11.95,20.4,F1,'wood'],[1.55,8.6,11.93,'wood'],[-7.7,-3.9,14.0,'wood'],[13.8,18.2,14.15,'wood'],[1.45,8.7,16.6,'wood'],[-7.7,-5.6,18.0,'wood'],
 // the dome
 [-10.4,20.4,21.78,'wood'],[.6,9.3,23.76,'wood'],[1.1,8.8,28.4,'wood'],[-9.55,-3.25,25.9,'wood'],[13.25,19.5,25.9,'wood'],
 // the little room
 [-10.4,20.4,F3,'wood'],[-8.7,-1.9,36.7,'cloth'],[13.4,18.45,37.3,'wood'],
 // the pipe cellar
 [19.2,27.7,-8.92],[30.25,35.7,-11.1,'wood'],[38.3,45.1,-9.17],[26.8,30.85,-14.04],[36.3,40.4,-14.04],[47.3,53.6,-11.62],
 // the ship hall: a raised basin, the lookout on the mast
 [20.2,23.2,S,'wood'],[22.9,25.0,-.42],[24.5,26.9,1.62],[26.9,44.1,-3.3],[44.1,46.5,1.62],[46.0,48.2,-.43],[48.0,51.2,S,'wood'],[41.5,44.0,.14,'wood'],[33.4,37.6,4.4,'wood'],
 // the wardrobe
 [20.2,51.2,F1,'wood'],[24.2,28.8,12.36,'wood'],[30.9,39.3,15.12,'wood'],[41.9,47.6,12.55,'wood'],[23.6,29.9,16.97,'wood'],[41.4,48.2,17.18,'wood'],
 // the winter room
 [20.2,52.2,F2,'snow'],[22.9,27.9,27.0,'snow'],[32.55,39.1,26.16,'snow'],[43.8,48.25,27.3,'snow'],
 // the observatory
 [20.2,51.0,F3,'wood'],[27.8,35.55,37.02,'wood'],[38.1,43.95,36.68,'wood'],
 // the furnace
 [53.5,57.55,-9.3],[59.8,66.8,-12.48],[69.15,75.0,-9.48],[76.2,81.2,-12.24],
 // the kitchen
 [51.0,84.0,S],[53.7,60.7,-.24,'wood'],[61.8,67.4,2.66,'wood'],[54.85,59.6,4.58,'wood'],[73.1,80.55,.53],
 // the carousel
 [51.0,82.3,F1,'wood'],[59.1,74.1,10.06,'wood'],[53.5,57.75,12.36,'wood'],[59.4,74.2,17.42,'cloth'],[75.5,78.85,13.15,'wood'],
 // the roof on the right
 [51.9,60.7,21.72,'tile'],[62.9,70.25,24.37,'tile'],[72.4,81.0,21.55,'tile'],[55.85,62.2,28.36,'tile'],
 // the yard with the chain wheels, and the towers over it
 [84.0,92.4,S],[95.1,103.9,-1.03],[106.4,114.2,S],[84.2,88.3,-.23,'wood'],[96.6,102.2,6.68],[82.2,89.6,9.58],[91.6,98.1,12.54],[100.3,108.8,14.9],[85.7,90.7,15.3,'tile']].map(([a,b,y,k])=>[a,b,y,k||'stone']);
// The floors she can't drop through: what the house stands on.
const FLOORS=[S,F1,F2,F3];
G.canDrop=(x,y)=>{if(FLOORS.some(f=>Math.abs(f-y)<.03)&&!CEIL.some(([p,q,h,o])=>h<y&&h>y-1.4&&o.some(([c,d])=>x>c+.4&&x<d-.4))||y<-14)return false;for(const [a,b,t,k] of G.ground)if(x>a-.1&&x<b+.1&&Math.abs(t-y)<.05&&(k==='grass'||k==='tile'||k==='stone'&&y<-4))return false;let t=-99;for(const [a,b,q] of G.ground)if(x>a&&x<b&&q<y-.3&&q>t)t=q;return t>-90&&G.roof(x,t+.1)>y-.2&&!G.solidAt(x,y-.5);};
G.solidAt=(x,y)=>G.rock.some(([a,b,lo,hi])=>x>a&&x<b&&y>lo&&y<hi);
// Solid: [from, to, bottom, top].
G.rock=[[-39.1,-38.1,-4,8.4],[-69.9,-68.9,8.4,20.6],[24.9,26.9,-4,1.4],[44.1,46.2,-4,1.4],
 [-50,-32.45,-18,-14.35],[-24.15,-6.75,-18,-14.35],[-16.3,-6.75,-18,-9.3],[12.5,17.6,-18,-8.9],[27.0,30.65,-18,-14.2],[36.5,40.2,-18,-14.2],[47.5,53.5,-18,-11.8],[60.0,66.6,-18,-12.65],[76.4,81.0,-18,-12.4],[-3.0,.8,-18,-14.3],[8.1,11.75,-16.1,-12.85]];
G.walls=[];
// The ceilings. [from, to, height], and where they are open.
const CEIL=[[-43.5,82.5,-4.0,[]],[-72.6,82.4,8.5,[[-34.05,-30.7],[-1.95,11.95]]],[-69,82.4,20.7,[[-1.95,11.95]]],[-42.2,52,33.4,[]]];
G.roof=(x,y)=>{for(const [a,b,h,open] of CEIL)if(x>a&&x<b&&y<h&&y>h-12.6&&!open.some(([p,q])=>x>p&&x<q))return h;return 999;};
G.caves=[];G.poolAt=()=>null;
G.floaters=[];                                                       // things that move or open, and hold her: {at(x) -> height or null, kind}
// While she drops through a ledge, that one doesn't hold her.
G.skip={y:-999,t:0};
G.floor=(x,y,was)=>{let best=-999;const sk=G.skip.t>0?G.skip.y:-999;for(const [a,b,t] of G.ground)if(x>a-.13&&x<b+.13&&t<=was+.06&&t>best&&Math.abs(t-sk)>.06)best=t;
  for(const f of G.floaters){const h=f.at(x);if(h!==null&&h<=was+.24&&h>best&&Math.abs(h-sk)>.06)best=h;}
  if(best<-900){for(const w of G.waters)if(w.L>w.lo&&x>=w.a-.2&&x<=w.b+.2&&was>w.lo-1&&was<w.lo+40&&(w.id==='ship'||G.part(was,x)===3))return w.lo;if(G.part(was,x)===3)return -17.7;}return best;};
// Outside there is nothing under the islands but clouds.
G.abyss=(x,y)=>y<-6.2&&G.part(y,x)===1;
G.kind=(x,y)=>{for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)return f.kind;}let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k==='tile'||k==='cloth'||k==='balls'?'stone':k==='drum'?'wood':k||'stone';};
G.kindRaw=(x,y)=>{let k='',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.13&&x<c+.13&&Math.abs(t-y)<.2&&t>b){b=t;k=n;}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];for(const f of G.floaters){const h=f.at(x);if(h!==null&&Math.abs(h-y)<.25)r=f.span();}return r||[0,0];};
G.block=(x,y,from)=>{const Z=G.zone(y,from);x=G.clamp(x,Z.min,Z.max);if(G.placeOf&&Math.abs(x-from)<2){const r=G.roomAt(x,y+.5);if(r&&!G.placeOf(r)&&r!==G.roomAt(from,y+.5)){G.waitAt=.5;x=from;}}for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||(from<(a+b)/2&&a>-900)?a:b;for(const w of G.walls)if(w.on&&y<w.hi()&&y+1.4>w.lo()&&x>w.a&&x<w.b)x=from<(w.a+w.b)/2?w.a:w.b;return x;};
// The first solid face something of this size runs into between two points, or null: {x, wall}.
G.faceAt=(x0,x1,y,half,h=1.2)=>{const d=Math.sign(x1-x0)||1,f0=x0+d*half,f1=x1+d*half;let best=null;const t=(a,b,lo,hi,w)=>{if(y+.1>=hi||y+h<=lo)return;const e=d>0?a:b;if((e-f0)*d>=-.12&&(f1-e)*d>=0&&(!best||(best.x-e)*d>0))best={x:e,wall:w};};for(const [a,b,lo,hi] of G.rock)t(a,b,lo,hi,null);for(const w of G.walls)if(w.on)t(w.a,w.b,w.lo(),w.hi(),w);return best;};
G.shaftAt={x0:999,x1:1000,y:-999,h:1};G.gateShut=false;
// ---- Where he can't see her: behind, under or inside something. [x, half width, floor, what] ----
G.hides=[[-24.1,3.0,S,'chest'],[-16.2,3.0,S,'boots'],[1.5,2.3,S,'drum'],[8.2,2.9,S,'dollhouse'],[-8.0,2.4,S,'trunks'],[15.3,2.4,S,'chest'],[57.2,3.3,S,'table'],[64.6,2.8,S,'jars'],[77,3.2,S,'oven'],
 [-60.6,5.6,F1,'balls'],[-26.9,2.1,F1,'drum'],[-19,3.3,F1,'piano'],[-37.8,2.7,F1,'organ'],[-5.6,2.4,F1,'shelf'],[15.8,2.6,F1,'shelf'],[26.4,2.4,F1,'hats'],[35.1,4.1,F1,'coats'],[44.8,2.8,F1,'trunks'],[55.6,2.1,F1,'chest'],[66.6,7.2,F1,'carousel'],[77.2,1.7,F1,'pinwheels'],
 [-35.6,2.3,F2,'ribbons'],[-16.4,3.4,F2,'ribbons'],[-6.4,3.1,F2,'globes'],[4.9,4.3,21.78,'goldtable'],[16.4,3.1,F2,'globes'],[25.3,2.5,F2,'snow'],[35.8,2.0,F2,'snow'],[46,2.2,F2,'snow']].map(([x,w,y,k])=>({x,w,y,k}));
G.hideAt=(x,y)=>G.hides.find(h=>Math.abs(x-h.x)<h.w&&Math.abs(y-h.y)<.35);
G.hideFor=(x,y)=>{let b=null,d=99;for(const h of G.hides){if(Math.abs(h.y-y)>7.5)continue;const e=Math.max(0,Math.abs(h.x-x)-h.w)+Math.abs(h.y-y)*.6;if(e<d){d=e;b=h;}}return b&&d<22?{x:G.clamp(x,b.x-b.w*.5,b.x+b.w*.5),y:b.y+2.2,h:b}:null;};
// ---- Lanterns: x, y, length of rope, standing?, reach of the light, place. ----
// A standing one is warm and lights as she passes: she comes back to the last one. A hanging one is a blue moon: something to swing from.
const P=(id,...a)=>a.map(([x,y,...r])=>[x,y,...r,id]);const st=(x,y,r=2.6)=>[x,y+.02,0,true,r],mo=(x,y,l=.5,r=3.0)=>[x,y+l+.85,l,false,r];
G.lampSpots=[
 ...P('bridge',st(-102.6,S),st(-86.6,-1.2),mo(-95.0,-.5),mo(-88.9,2.6),mo(-79.8,6.2)),...P('isles',st(-89.4,13.0),st(-97.6,16.4),mo(-95.2,9.6),mo(-95.0,14.9),mo(-86.6,15.6),mo(-76.4,8.4),mo(-77.4,18.8)),
 ...P('bridge',st(-75.4,S)),...P('porch',st(-48.6,S)),...P('ball',st(-43.0,F1),st(-50.6,F1),mo(-50.4,17.0)),...P('roofl',st(-72.6,21.43),st(-44.2,22.25),mo(-65.4,27.0),mo(-50.7,25.6)),
 ...P('cistern',st(-39.2,-9.17,2.8),st(-15.4,-9.15,2.8),mo(-32.4,-7.4),mo(-24.5,-10.2)),...P('lobby',st(-29.6,S),st(-11.6,S),mo(-28.9,2.6)),
 ...P('music',st(-30.0,F1),st(-12.6,F1),mo(-34.9,12.6),mo(-23.4,15.0)),...P('loft',st(-31.8,F2),st(-21.6,F2)),...P('study',st(-38.4,F3)),
 ...P('puddles',st(-8.6,-8.95,2.8),st(13.4,-8.76,2.8)),...P('hall',st(-3.6,S),st(18.8,S),mo(-4.0,7.4),mo(9.2,8.5)),
 ...P('gallery',st(-2.9,F1),st(13.0,F1),mo(10.6,13.2),mo(-1.0,16.0),mo(10.6,18.2),mo(-2.9,20.6,.3)),...P('dome',st(-2.2,21.78),st(12.0,21.78),mo(-1.2,26.4),mo(11.0,26.6)),...P('nursery',st(4.0,F3)),
 ...P('pipes',st(20.9,-8.92,2.8),st(44.0,-9.17,2.8),mo(29.0,-7.7),mo(37.0,-9.9),mo(46.6,-8.3)),...P('ships',st(21.4,S),st(49.4,S),mo(30.0,5.0),mo(41.0,5.2)),
 ...P('wardrobe',st(22.6,F1),st(48.9,F1),mo(30.2,14.0),mo(40.4,15.2)),...P('winter',st(22.2,F2),st(39.9,F2)),...P('observ',st(22.4,F3),st(45.0,F3)),
 ...P('furnace',st(54.4,-9.3,2.8),st(77.0,-12.24,2.8),mo(58.5,-7.7),mo(68.2,-7.9)),...P('kitchen',st(52.6,S),st(82.9,S),mo(60.0,7.0)),
 ...P('carousel',st(52.6,F1),st(75.0,F1),mo(58.8,14.8),mo(75.4,16.2)),...P('roofr',st(53.0,21.72),st(79.6,21.55),mo(61.6,25.4),mo(71.4,25.6)),...P('yard',st(90.6,S),st(109.4,S),mo(93.8,1.8),mo(105.2,2.0)) ,...P('tower',mo(104.4,8.6),st(84.0,9.58),st(101.4,14.9),mo(90.8,13.2),mo(99.4,16.4))];
G.start={x:-103.4,y:S};G.climb=[];
// ---- Where the five are, each in a golden cage with a cushion and a full bowl ------------------------------------------------
G.lair={pip:[-66.9,14.2],lucky:[-27.3,29.2],splash:[5.1,-8.1],blaze:[77.1,5.2],frost:[35.8,27.1]};
G.cages={pip:{place:'ball',x:-66.9,y:13.22,w:2.2},lucky:{place:'loft',x:-27.3,y:28.25,w:2.2},splash:{place:'puddles',x:5.1,y:-9.07,w:2.2},blaze:{place:'kitchen',x:77.1,y:4.35,w:2.2},frost:{place:'winter',x:35.8,y:26.16,w:2.2}};
G.corner={pip:[-57,13],lucky:[-27,26],splash:[3,-11],blaze:[66,2],frost:[36,26]};
// The painted portraits whose eyes open when it gets loud.
G.portraits=[[18.7,5.75,'hall'],[-25.4,1.9,'lobby'],[-22.5,1.9,'lobby'],[46.7,5.4,'ships'],[61.1,5.3,'kitchen'],[-3.6,11.9,'gallery'],[17.4,29.45,'dome'],[-53.3,16.15,'ball'],[-20.6,15.25,'music'],[35.2,18.05,'wardrobe']];
// Arches in the pillars with a winding stair behind them, and dumb waiters.
G.stairs=[{id:'s-music',up:{place:'loft',x:-40.7,y:F2},down:{place:'music',x:-41.4,y:F1}},{id:'s-winter',up:{place:'winter',x:20.6,y:F2},down:{place:'wardrobe',x:20.15,y:F1}},{id:'s-kitchen',up:{place:'carousel',x:51.0,y:F1},down:{place:'kitchen',x:50.85,y:S}},{id:'s-pipes',up:{place:'kitchen',x:81.6,y:S},down:{place:'furnace',x:78.6,y:-12.24}},{id:'s-furnace',up:{place:'kitchen',x:52.85,y:S},down:{place:'furnace',x:51.1,y:-11.62},hide:true}];
G.lifts=[];G.boats=[];G.folk=[];G.windGates=[];G.decor={};
// Moths come in twos.
const twice=L=>L.flatMap(f=>f.kind==='moth'?[{...f,n:0},{...f,x:f.x+1.1,y:f.y+.5,n:1}]:[f]);
G.foeSpots=twice([{kind:'tidy',place:'lobby',x:-26,y:S,a:-31,b:-12},{kind:'tidy',place:'wardrobe',x:34,y:F1,a:23,b:48},{kind:'tidy',place:'music',x:-20,y:F1,a:-29,b:-12},{kind:'tidy',place:'carousel',x:64,y:F1,a:54,b:78},{kind:'tidy',place:'kitchen',x:60,y:S,a:55.5,b:67},{kind:'tidy',place:'winter',x:30,y:F2,a:23,b:49},
 {kind:'moth',place:'wardrobe',x:26.6,y:14.2},{kind:'moth',place:'roofl',x:-57,y:26.4},{kind:'moth',place:'furnace',x:71.4,y:-6.6},{kind:'moth',place:'roofr',x:66,y:27},{kind:'moth',place:'cistern',x:-20,y:-6.8},
 {kind:'cowl',place:'gallery',x:16.0,y:14.15,face:-1},{kind:'cowl',place:'dome',x:-7.6,y:25.9,face:1},{kind:'cowl',place:'carousel',x:66.6,y:17.42,face:-1},{kind:'cowl',place:'ships',x:35.6,y:4.4,face:-1},
 {kind:'owl',place:'isles',x:-90,y:15.4,a:-99,b:-80},{kind:'owl',place:'yard',x:98,y:3.0,a:90,b:110},{kind:'owl',place:'roofr',x:68,y:28,a:54,b:80},{kind:'owl',place:'pipes',x:33,y:-7.6,a:24,b:45},
 {kind:'cinder',place:'furnace',x:63.3,y:-12.48,a:60.4,b:66.2},{kind:'cinder',place:'kitchen',x:79,y:S,a:76.4,b:80.6}]);
// ---- Wish seeds: small stars over the ledges ----
G.seedSpots=/*SEEDS*/[[-101.5,-1.1],[-92.9,2.8],[-81.4,-0.6],[-88.0,0.6],[-84.9,4.7],[-98.5,6.5],[-90.7,8.5],[-99.3,12.6],[-91,14.6],[-82.1,13.0],[-96.7,18.0],[-85.3,19.2],[-71.9,4.1],[-68.5,7.1],[-44.0,6.1],[-69.7,1.2],[-68.2,14.8],[-62,18.3],[-45,17.5],[-48.8,14.3],[-60.5,12.6],[-69.7,23],[-60.2,26.0],[-57,30.4],[-45.5,28.2],[-48.6,23.8],[-37.1,-7.7],[-28.5,-9.8],[-40,-12.8],[-18.5,-12.6],[-9.7,-7.4],[-33.5,8.6],[-34.7,3.7],[-24.2,5.9],[-16.2,3.7],[-37.9,15.3],[-30.5,17.9],[-14.7,17.7],[-19,13.9],[-36,27.2],[-27.3,29.8],[-16.6,27.3],[-34,41],[-25.7,38.8],[-13.5,40.3],[-2.4,-9.1],[15,-7.2],[-1.1,-12.7],[-8.8,3.7],[-7.5,6.2],[0.5,6.0],[6.3,8.5],[18.4,3.7],[5.1,13.5],[-5.8,15.5],[16,15.7],[-6.7,19.5],[5,25.3],[5,30.0],[-6.5,27.4],[16.4,27.4],[-5.3,38.2],[15.9,38.8],[23.4,-7.4],[33,-9.6],[41.7,-7.7],[50.4,-10.1],[28.8,-12.5],[35.5,5.9],[25.7,3.2],[45.3,3.2],[42.7,1.7],[35.1,16.6],[26.7,18.5],[44.8,18.7],[44.7,14.1],[25.4,28.5],[46,28.8],[41,38.2],[31.6,38.6],[55.5,-7.8],[63.3,-11],[72,-8],[78.7,-10.8],[57.2,6.1],[77,5.9],[66.6,18.9],[77.1,14.7],[55.6,13.9],[56.3,23.2],[66.6,25.9],[59,29.9],[76.7,23.1],[86.2,1.3],[99.4,0.5],[99.4,8.2],[110.3,-1.1],[85.9,11.1],[94.8,14],[104.5,16.4],[88.2,16.8]];
G.visit=[[-100,0],[-90,2],[-82,4],[-76,2],[-92,12],[-84,16],[-100,10],[-78,14]];
})(window.W);
