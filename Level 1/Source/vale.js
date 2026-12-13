// Each room owns its platforms, switches and pickups. Returning through a
// gate keeps the room intact. All distances are in the 1280 × 720 stage.
function makeVale(){
 const rooms=[];
 let room;
 function area(name,sky,width,floor,rows){
   room={id:rooms.length,name,sky,width,floor,platforms:[],targets:[],gates:[],stars:[],secrets:[],seen:false};
   rooms.push(room);
   for(const row of rows)land(...row);
 }
 function land(x,y,w,kind='isle',lock){
   const p={x,y,w,kind,lock,i:room.platforms.length};
   room.platforms.push(p);
   if(p.i>0&&kind!=='bridge'&&kind!=='shelf')room.stars.push({x:x+w*.5,y:y-72});
   return p;
 }
 function shelf(x,y,w=220){return land(x,y,w,'shelf')}
 function cache(x,y){room.secrets.push({x,y:y-68})}
 function gate(x,y,to,at,name,lock){room.gates.push({x,y,to,at,name,lock})}
 function link(x,y,w,key){land(x,y,w,'bridge',key)}
 function target(x,y,key,kind='lamp',count=1){room.targets.push({x,y:y-118,key,kind,left:count,initial:count})}
 area('Clover Hill','downs',5120,930,[
  [0,600,980],[1080,548,510],[1700,610,740],[3120,610,540],[3780,498,400],[4280,416,840]
 ]);
 // The first step is safe to miss. The lower garden is also a way back.
 land(795,710,545,'wood');shelf(463,461);shelf(190,327);cache(280,327);
 shelf(1310,408);shelf(1570,274);cache(1680,274);
 target(2300,610,'first');link(2438,610,685,'first');
 shelf(3420,747);shelf(3675,811);cache(3785,811);
 gate(4870,416,1,0,'The mill');
 area('Hollow Mill','spire',2620,930,[
   [0,610,2620],[340,480,270,'wood'],[695,367,400,'wood'],
   [1440,475,280,'wood'],[1805,355,355,'wood']
 ]);
 gate(145,610,0,0,'Clover Hill');
 gate(902,367,2,0,'Bell Gardens');
 gate(1270,610,3,0,'Moonwell');
 gate(1990,355,4,0,'Sunwheel');
 gate(2410,610,5,0,'The rookery','trio');
 shelf(1110,234,225);cache(1225,234);
 shelf(1510,210,215);cache(1620,210);
 area('Bell Gardens','tidepalace',6080,1100,[
  [0,730,730],[835,635,365],[1290,515,900],[2930,515,480],[3520,635,460],
  [4090,740,590],[4780,618,349],[5230,511,850]
 ]);
 gate(145,730,1,1,'The mill');
 // Two bells feed the same bridge. Climb the flower terraces to ring the high one.
 target(2030,515,'bells','bell');target(1450,224,'bells','bell');
 shelf(1635,370,255);shelf(1325,224,255);
 link(2188,515,744,'bells');
 shelf(565,582);shelf(286,445);cache(395,445);
 shelf(3260,380);shelf(3555,260);cache(3665,260);
 land(3860,872,420,'wood');shelf(4365,977);cache(4470,977);
 shelf(4820,470);shelf(5100,340);shelf(5345,210);cache(5450,210);
 target(5650,511,'garden','beacon');gate(5910,511,1,1,'The mill','garden');
 area('Moonwell','undercroft',6150,1540,[
   [0,485,750],[875,595,345],[1320,730,405],[1835,835,460],[2400,955,1140],
   [4230,955,435],[4760,820,367],[5240,690,350],[5680,562,470]
 ]);
 gate(140,485,1,2,'The mill');
 shelf(900,455);shelf(1180,325);cache(1290,325);
 shelf(1700,997);shelf(1420,1120);shelf(1150,1250);cache(1260,1250);
 // A trail of fireflies visits the next lantern. Wrong guesses keep earlier lights lit.
 target(2570,955,'song','note',2);target(2960,955,'song','note',1);target(3350,955,'song','note',3);
 link(3538,955,695,'song');
 shelf(4220,1090);shelf(4460,1220);shelf(4760,1350);cache(4870,1350);
 shelf(5380,550);shelf(5100,425);cache(5210,425);
 target(5795,562,'moon','beacon');gate(6010,562,1,2,'The mill','moon');
 area('Sunwheel','sunspire',5180,1670,[
   [0,1340,785],[880,1210,370],[1330,1085,540],[2530,1085,555],[3180,954,407],
   [3680,830,482],[4235,706,355],[4670,580,510]
 ]);
 gate(145,1340,1,3,'The mill');
 target(1690,1085,'gear','wheel',3);link(1868,1085,667,'gear');
 shelf(265,1190);shelf(520,1055);shelf(780,920);cache(890,920);
 shelf(1570,950);shelf(1270,810);cache(1380,810);
 shelf(2640,950);shelf(2400,820);shelf(2130,690);cache(2240,690);
 // Raise the hanging staircase to the last lantern.
 target(4830,580,'lift','wheel',2);
 land(4360,450,285,'wood','lift');land(3980,315,310,'wood','lift');
 land(3220,185,670,'stone','lift');
 target(3650,185,'sun','beacon');gate(3380,185,1,3,'The mill','sun');
 shelf(4550,832,212);shelf(4740,960);shelf(4990,1090,185);cache(5082,1090);
 area('The Rookery','grotto',5840,1130,[
   [0,770,725],[818,644,462],[1390,510,540],[2620,510,482],[3190,626,410],
   [3690,728,530],[4320,628,1520]
 ]);
 gate(145,770,1,4,'The mill');
 target(1750,510,'last','wheel',2);link(1928,510,696,'last');
 shelf(530,631);shelf(245,493);cache(355,493);
 shelf(2780,376);shelf(3070,250);cache(3180,250);
 shelf(3770,876);shelf(4040,1010,307);cache(4150,1010);
 shelf(4700,484,260);shelf(5390,484,260);
 target(4550,628,'curse','feather');target(5520,484,'curse','feather');target(4830,484,'curse','feather');
 gate(5650,628,1,4,'The mill','curse');
 return rooms;
}
function makeRun(sound,practice=false){
 const rooms=makeVale(),lit=new Set(),lights=['garden','moon','sun'];
 const count=key=>rooms.flatMap(r=>r.targets).filter(o=>o.key===key&&o.left===0).length;
 const s={rooms,lit,lights,t:0,stars:0,secrets:0,total:rooms.reduce((a,r)=>a+r.secrets.length,0),
  collected:0,misses:0,bolts:[],effects:[],king:{x:5100},help:true,notice:'',until:0,finish:0,cleared:false};
 const foes=(typeof makePatrols==='function'?makePatrols:require('../../Starfall/Source/patrols.js').makePatrols)(1,s,sound);
 const approach=(a,b,max)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),max);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const visible=p=>!p.lock||lit.has(p.lock);
 const near=(o,w,h)=>Math.abs(s.x-o.x)<w&&Math.abs(s.y-o.y)<h;
 let safe,grace,queued,cut,cooldown;
 function message(text,seconds=2){s.notice=text;s.until=s.t+seconds}
 function burst(x,y,type='star'){s.effects.push({x,y,type,t:s.t})}
 function stand(p,x){
   Object.assign(s,{x,y:p.y,ground:p,vx:0,vy:0,face:1,aim:0,wand:0,air:0,skid:0,land:0,
     run:0,lift:0,stride:0,turn:0,gaze:1,lean:0,trailing:0,crouch:0,fall:0});
   safe={p,x};grace=.17;queued=cooldown=0;cut=false;
 }
 function travel(id,at=0){
   const firstVisit=!rooms[id].seen;
   s.room=rooms[id];s.room.seen=true;
   foes.arrive();
   const gate=s.room.gates[at];
   const p=gate?s.room.platforms.find(p=>p.y===gate.y&&gate.x>=p.x&&gate.x<=p.x+p.w):s.room.platforms[0];
   const x=gate?clamp(gate.x+(gate.x>p.x+p.w/2?-145:145),p.x+58,p.x+p.w-58):200;
   stand(p,x);s.face=(id===0&&gate)||(id===1&&at===4)?-1:1;
   s.effects=[];s.bolts=[];s.beat=null;s.until=0;s.entered=s.t;s.arriving=!!gate;
   if(id===1&&firstVisit)message('Pip is trapped! Light three lanterns to help.',4);
   if(id===5&&firstVisit)message('Nightfeather has Pip. Break his spell!',4);
   if(s.cleared){s.pipX=s.x-s.face*100;s.pipY=s.y-112}
   camera(1);
 }
 function camera(f){
   const x=clamp(s.x-610+Math.sign(s.vx)*Math.min(120,Math.abs(s.vx)*.28),practice?4140:0,s.room.width-1280);
   let y=(s.ground?s.y:Math.min(safe.p.y,s.y+140))-474;
   if(s.room.id===5&&s.x>4100)y=Math.min(y,55+Math.max(0,4420-s.x));
   s.camX=f===1?x:s.camX+(x-s.camX)*f;
   s.camY=f===1?y:s.camY+(y-s.camY)*f;
 }
 function gate(){return s.ground&&s.room.gates.find(g=>near(g,116,30)&&(visible(g)||g.lock==='trio'))}
 function enter(g=gate()){
   if(!g||s.fall||s.finish)return;
   if(!visible(g)){message(g.lock==='trio'?'Light all three lanterns first':'Use the wand to open this gate');return}
   sound('portalEnter');travel(g.to,g.at);
 }
 function target(){
   const options=s.room.targets.filter(o=>o.left&&near(o,260,205)&&(o.key!=='sun'||lit.has('lift')));
   const correct=options.find(o=>o.kind==='note'&&o.initial===count('song')+1);
   return correct||options.sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y+118)-Math.hypot(b.x-s.x,b.y-s.y+118))[0]||foes.target();
 }
 // The shield clock only runs for the feather Lorelei can currently reach.
 // All controls judge the instant of casting, even on the last gold frame.
 function tickShield(dt){
   const o=target();
   if(o?.kind!=='feather'){s.beat=null;return}
   if(s.beat?.target!==o){
     const stage=count('curse');
     s.beat={target:o,charge:[1.35,1.65,1.2][stage],window:[1.6,1.25,.95][stage],
       elapsed:0,open:false,early:false,progress:0,pending:false};
   }
   const b=s.beat;
   if(b.pending)return;
   b.elapsed+=dt;
   if(!b.open&&b.elapsed>=b.charge){
     b.open=true;b.early=false;b.elapsed=0;sound('checkpoint');
   }else if(b.open&&b.elapsed>=b.window){
     b.open=false;b.elapsed=0;
     // Give a little more reaction time after a missed opening.
     b.window=Math.min(2,b.window+.25);
   }
   b.progress=b.open?1-b.elapsed/b.window:b.elapsed/b.charge;
 }
 function hit(o){
   if(o.kind==='scout')return foes.strike(o);
   o.hitAt=s.t;
   burst(o.x,o.y);
   if(o.kind==='note'&&o.initial!==count('song')+1){
     message('Follow the dancing star');sound('pop');return;
   }
   if(o.kind==='wheel'){
     o.left--;o.turned=s.t;sound('kick');
     if(o.left)return;
   }else o.left=0;
   sound(o.kind==='feather'?'deflect':o.kind==='bell'?'waterfinish':'unlock');
   if(s.room.targets.some(a=>a.key===o.key&&a.left)){
     if(o.kind==='bell')message('One more bell!');
     if(o.kind==='feather')message('Find the next feather!');
     return;
   }
   lit.add(o.key);
   if(lights.includes(o.key)){
     s.collected++;if(s.collected===3)lit.add('trio');
     message(s.collected===3?'The rookery is open!':'Lantern lit! Back to the mill');
   }else if(o.key==='curse'){
     s.finish=s.t;sound('rescue');s.until=0;
   }else message(o.key==='lift'?'Climb the steps to the left':'The bridge is ready!');
 }
 function wand(){
   if(s.fall||s.finish||cooldown>0)return;
   const o=target();cooldown=.25;
   if(o?.kind==='scout')o.pending=true;
   const blocked=o?.kind==='feather'&&!(s.beat?.target===o&&s.beat.open);
   if(o?.kind==='feather'&&s.beat?.target===o){
     if(blocked){
       s.beat.elapsed=0;s.beat.progress=0;s.beat.early=true;
     }else s.beat.pending=true;
   }
   if(o&&Math.abs(o.x-s.x)>20)s.face=Math.sign(o.x-s.x);
   s.aim=o?clamp(Math.atan2(o.y-s.y+65,Math.max(25,Math.abs(o.x-s.x))),-1.04,.96):-.13;
   s.wand=1;sound('wand');
   const tip=s.tip?.(s)||{x:s.x,y:s.y-70};
   s.bolts.push({...tip,x1:o?.x??s.x+s.face*540,y1:o?.y??s.y-144,t:s.t,d:o ? .19 : .53,o,blocked});
 }
 function jump(){if(!s.fall&&!s.finish)queued=.22}
 function step(dt,dir,held=true){
   s.t+=dt;
   if(s.finish){
     s.cheer=clamp((s.t-s.finish-.42)*2,0,1);
     camera(1-Math.exp(-dt*5));
     if(s.t-s.finish>3.1){
       s.finish=0;s.cleared=true;s.cheer=0;sound('win');s.won=true;
       s.pipX=s.x+s.face*103;s.pipY=s.y-102;
     }
     return;
   }
   if(s.fall){
     if(s.t-s.fall>.55){stand(safe.p,safe.x);camera(1);burst(s.x,s.y-55);s.arriving=false}
     return;
   }
   cooldown=Math.max(0,cooldown-dt);
   foes.tick(dt);
   s.bolts=s.bolts.filter(b=>{
     if(b.o?.kind==='scout'){b.x1=b.o.x;b.y1=b.o.y}
     if(s.t-b.t<b.d)return true;
     if(b.blocked){sound('pop');b.o.blockedAt=s.t}
     else if(b.o?.left)hit(b.o);
     return false;
   });
   if(s.finish){
     queued=0;s.vx=s.vy=0;s.run=s.air=0;s.wand=0;
     s.face=s.x<5160?1:-1;
     s.ground=s.room.platforms.filter(p=>p.x<=s.x&&p.x+p.w>=s.x&&p.y>=s.y-1).sort((a,b)=>a.y-b.y)[0]||safe.p;
     s.y=s.ground.y;s.bolts=[];return
   }
   s.effects=s.effects.filter(e=>s.t-e.t<.58);
   for(const key of ['land','skid','turn','wand'])s[key]=Math.max(0,s[key]-dt*(key==='wand'?3.7:5));
   grace=s.ground ? .16 : Math.max(0,grace-dt);
   if(queued&&grace){
     s.vy=-869;s.ground=null;grace=queued=0;cut=true;sound('jump');burst(s.x,s.y);
   }
   queued=Math.max(0,queued-dt);
   if(!held&&cut&&!s.help&&s.vy<0){s.vy=Math.max(s.vy,-535);cut=false}
   if(dir&&s.face!==dir){s.face=dir;s.turn=1;if(s.ground&&Math.abs(s.vx)>150){s.skid=1;sound('skid')}}
   const oldX=s.x,oldY=s.y,was=s.ground,v=s.vx;
   s.vx=approach(v,dir*454,(was?(v*dir<0?3700:dir?2550:3650):dir?1980:1450)*dt);
   s.lean=approach(s.lean,clamp((s.vx-v)*s.face/dt/2300,-1,1),dt*13);
   s.trailing=approach(s.trailing,clamp(s.vx*s.face/310,-1,1),dt*9);
   s.x=clamp(s.x+s.vx*dt,practice?4350:30,s.room.width-30);
   if(was&&s.skid<.1)s.stride+=Math.abs(s.x-oldX)*Math.PI*2/(260*.783);
   s.vy=Math.min(s.vy+dt*1900,1050);s.y+=s.vy*dt;
   const pads=s.room.platforms.filter(visible);
   const pad=p=>s.x>=p.x-12&&s.x<=p.x+p.w+12;
   s.ground=s.vy>=0?pads.filter(p=>pad(p)&&oldY<=p.y+.1&&s.y>=p.y).sort((a,b)=>a.y-b.y)[0]:null;
   if(s.ground){
     s.y=s.ground.y;
     if(!was&&s.vy>200){s.land=.84;sound('land')}
     s.vy=0;cut=false;
     if(s.x>s.ground.x+20&&s.x<s.ground.x+s.ground.w-20&&safe.p!==s.ground){
       safe={p:s.ground,x:clamp(s.x,s.ground.x+70,s.ground.x+s.ground.w-70)};
       s.misses=0;
     }
   }
   if(s.y>s.room.floor+45){s.fall=s.t;s.misses++;queued=0;sound('miss');return}
   s.air=approach(s.air,s.ground?0:1,dt*11);s.lift=clamp(-s.vy/780,-1,1);
   s.run=approach(s.run,s.ground?Math.min(1,Math.abs(s.vx)/380):0,dt*10);
   s.gaze=1-s.run;s.crouch=Math.max(s.land*.72,s.skid*.4);
   for(const [key,list] of [['stars',s.room.stars],['secrets',s.room.secrets]]){
     for(const o of list)if(!o.got&&near(o,58,105)&&s.y>=o.y-32){
       o.got=true;s[key]++;sound(key==='stars'?'star':'gem');burst(o.x,o.y);
       if(key==='secrets')message('Hidden jewel!  '+s.secrets+' / '+s.total,1.4);
     }
   }
   if(!gate())s.arriving=false;
   if(s.room.id===5)tickShield(dt);
   if(s.cleared){
     if(dir)s.pipX+=(s.x-dir*102-s.pipX)*(1-Math.exp(-dt*7));
     else if(Math.abs(s.x-s.pipX)>136||Math.abs(s.x-s.pipX)<88){
       s.pipX+=(s.x+Math.sign(s.pipX-s.x||1)*105-s.pipX)*(1-Math.exp(-dt*6));
     }
     s.pipY+=(s.y-109-s.pipY)*(1-Math.exp(-dt*5));
   }
   camera(1-Math.exp(-dt*6));
 }
 if(practice){
   travel(5,-1);
   const arena=s.room.platforms.find(p=>p.x===4320);
   s.room.gates=[];s.room.stars=[];s.room.platforms=s.room.platforms.filter(p=>p.x>=arena.x);
   stand(arena,4400);camera(1);tickShield(0);
 }else travel(0,-1);
 return {s,visible,enter,gate,target,wand,jump,step,travel,count,message};
}

// Run the same movement and puzzle logic in the offline page and Node tests.
if(typeof module!=='undefined'&&module.exports)module.exports={makeRun};
