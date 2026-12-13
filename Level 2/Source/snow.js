// Snowbell Peak. Gate destinations are paired by room name and entry label.
function snowMap(){
 const rooms=[];let r;
 function area(name,sky,width,floor){
   r={name,sky,width,floor,id:rooms.length,platforms:[],targets:[],secrets:[],stars:[],gates:[],lessons:[],seen:false,required:[]};
   rooms.push(r);
 }
 function land(x,y,w,kind='snow',lock=null,drop=0){
   const p={x,y,w,kind,lock,drop,i:r.platforms.length};r.platforms.push(p);
   if(kind==='snow'&&p.i&&w<650)r.stars.push({x:x+w/2,y:y-64});
   return p;
 }
 function gem(x,y,w=222){land(x,y,w,'cache');r.secrets.push({x:x+w/2,y:y-63})}
 function gate(x,y,to,name,key,lock){r.gates.push({x,y,to,name,key,lock})}
 function spell(x,y,kind,key){
   const o={x,y:y-114,home:y-114,key,kind,left:1};
   r.targets.push(o);r.required.push(key);return o;
 }
 function falls(x,y,key){
   spell(x-85,y,'falls',key);
   for(let j=1;j<=3;j++)land(x+(j-1)*228,y-125*j,205,'ice',key);
 }
 function lesson(move,x,y,to,top){
   const l={move,x,y,to,top,key:r.id+'-'+x};
   r.lessons.push(l);
   return l;
 }
 // The crest is above jump height. The rest of the crossing is a normal hop.
 function climb(x,y){
   lesson('bounce',x-84,y,x+209,y-240);
   land(x+38,y-240,401);land(x+532,y-375,164);
 }
 function glide(x,y){
   const l=lesson('float',x-95,y,x+855,y+232);
   // A return step appears after the first landing, so the climb back is safe.
   land(x+230,y+119,302,'return',l.key);
 }
 function high(x,y){
   lesson('high',x-103,y,x+314,y-375);
   land(x+172,y-375,425);
 }
 function chime(x,y,key){
   const l=lesson('ring',x-152,y,x-152,y-343);
   l.key=key;r.required.push(key);
   land(x+66,y-34,290,'bridge',key);
 }
 function beacon(x,y,key){
   spell(x,y,'beacon',key);r.required.pop();
 }
 area('Foothills','foothills',5570,1490);
 land(0,1150,1070);climb(1070,1150);land(1780,775,1020);
 glide(2800,775);land(3520,1007,1010);land(4640,875,930);
 gate(3920,1007,2,'Lantern Wood','wood');gate(4310,1007,1,'Fir Ridge','ridge');
 gate(5270,875,6,'Snowpass','summit','both');
 gem(260,900);gem(520,659);gem(2260,519);gem(3630,730,173);gem(4710,633);
 land(4300,1160,340);gem(4580,1288);
 area('Fir Ridge','ridge',6160,2390);
 land(0,2040,720);land(820,1910,490);climb(1310,1910);land(2020,1535,780);
 chime(2800,1535,'ridgegem');land(3250,1470,635);land(3990,1340,405);land(4500,1220,420);
 high(4920,1220);land(5620,845,540);
 gate(148,2040,0,'Foothills','ridge');gate(3510,1470,2,'Lantern Wood','shortcut');gate(5990,845,3,'North Tower','tower','route');
 gem(460,1780);gem(785,1530);gem(2170,1282);gem(3140,1705);
 land(3370,1830,255);gem(3620,1955);gem(4100,1094);gem(5690,590);
 area('Lantern Wood','canopy',6570,2110);
 land(0,740,865);glide(865,740);land(1585,972,600);land(2290,1085,536);
 chime(2826,1085,'echo');land(3276,1020,884);glide(4160,1020);
 land(4880,1252,485);land(5470,1375,390);land(5960,1502,610);
 gate(150,740,0,'Foothills','wood');gate(3600,1020,1,'Fir Ridge','shortcut');gate(6360,1502,4,'Mirror Lake','mirror','route');
 gem(472,490);gem(1895,718);gem(2500,845);gem(3670,770);gem(3870,528);
 land(5650,1630,373);gem(5370,1760);gem(5100,1885);
 area('North Tower','summit',5840,2170);
 land(0,1830,770);chime(770,1830,'brass');land(1220,1765,570);land(1870,1640,580);
 high(2450,1640);land(3150,1265,520);land(3770,1140,510);
 chime(4280,1140,'pendulum');land(4730,1075,342);land(5170,944,670);
 gate(150,1830,1,'Fir Ridge','tower');beacon(5400,944,'sky');gate(5690,944,0,'Foothills','ridge','sky');
 gem(405,1584);gem(1290,1510);gem(1570,1260);gem(3420,1014);gem(4760,825);
 area('Mirror Lake','lakeshore',5990,1770);
 land(0,1280,820);climb(820,1280);land(1520,905,630);glide(2150,905);
 land(2870,1137,600);chime(3470,1137,'mirrorstone');land(3920,1072,382);land(4410,952,590);
 land(5100,830,890);gate(150,1280,2,'Lantern Wood','mirror');
 beacon(5490,830,'lake');gate(5820,830,0,'Foothills','wood','lake');
 gem(400,1028);gem(1610,655);gem(3110,890,149);gem(4460,703);gem(4750,455);gem(5290,595);
 area('Frost’s Hollow','glacier',8060,1870);
 land(0,1510,760);glide(760,1510);land(1480,1742,620);
 high(2100,1742);land(2800,1367,668);chime(3468,1367,'lastice');
 land(3918,1302,440);land(4460,1170,410);land(4960,1060,1570);
 land(5410,923,238,'perch');land(6090,923,238,'perch');
 gate(150,1510,6,'Snowpass','hollow');
 // The ice stair and the skating lane form together when Frost lends his magic.
 falls(6530,1060,'gift');r.required.pop();
 land(7240,685,820,'ice','gift');gate(7720,685,0,'Foothills','summit','gift');
 gem(445,1255);gem(1695,1490,138);gem(3010,1115);gem(4490,915);
 for(const [x,y] of [[5190,1060],[5530,923],[6210,923]]){
   const o=spell(x,y,'lock','chain'+x);r.required.pop();
   o.anchor=x;o.perch=y;
 }
 // Both beacon routes converge at the same warm shelter above the treeline.
 area('Snowpass','snowbell',3160,1660);
 land(0,1290,1070);climb(1070,1290);land(1780,915,480);
 land(2350,780,810);
 gate(152,1290,0,'Foothills','summit');
 gate(2875,780,5,'Frost’s Hollow','hollow');
 return rooms;
}


function makeRun(sound){
 const rooms=snowMap(),lit=new Set();
 const s={rooms,lit,t:0,stars:0,secrets:0,total:rooms.reduce((a,r)=>a+r.secrets.length,0),
   collected:0,saved:0,friend:true,type:'star',help:true,notice:'',until:0,bolts:[],effects:[],finish:0,cleared:false};
 const foes=(typeof makePatrols==='function'?makePatrols:require('../../Starfall/Source/patrols.js').makePatrols)(2,s,sound);
 const routeReady=r=>r.required.every(k=>lit.has(k));
 const airSpeed=454,floatSpeed=188;
 function visible(p){
   if(p.lock==='gift'&&!s.cleared)return false;
   if(p.lock==='both')return s.collected===2;
   if(p.lock==='route')return routeReady(s.room);
   return !p.lock||lit.has(p.lock);
 }
 function height(p,x){return p.y+p.drop*clamp((x-p.x)/p.w,0,1)}
 const approach=(a,b,max)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),max);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const near=(o,w,h)=>Math.abs(s.x-o.x)<w&&Math.abs(s.y-o.y)<h;
 let safe,grace,queued,cut,cooldown;
 function message(text,seconds=2){s.notice=text;s.until=s.t+seconds}
 function burst(x,y,type=s.type){s.effects.push({x,y,type,t:s.t})}
 function stand(p,x){
   Object.assign(s,{x,y:p.y,ground:p,vx:0,vy:0,face:1,aim:0,wand:0,air:0,skid:0,land:0,
     run:0,lift:0,stride:0,turn:0,gaze:1,lean:0,trailing:0,crouch:0,fall:0});
   s.spent=false;s.float=0;s.slip=0;s.slope=0;s.bubble=null;s.misses=0;safe={p,x};grace=.17;queued=cooldown=0;cut=false;
 }

 function travel(id,key){
   for(const bolt of s.bolts)if(bolt.o)bolt.o.pending=false;
   const r=s.room=rooms[id],g=r.gates.find(g=>g.key===key);
   foes.arrive();
   r.seen=true;
   const p=g?r.platforms.find(p=>p.y===g.y&&p.x<=g.x&&g.x<=p.x+p.w):r.platforms[0];
   stand(p,g?clamp(g.x+(g.x>p.x+p.w/2?-150:150),p.x+47,p.x+p.w-47):id===0?365:235);
   s.face=g&&g.x>r.width-600?-1:1;
   s.effects=[];s.bolts=[];s.until=0;s.entered=s.t;s.arriving=!!g;
   s.pipX=s.x-s.face*106;s.pipY=s.y-118;s.beat=null;
   camera(1);
 }
 function camera(f){
   const x=clamp(s.x-614+clamp(s.vx*.27,-130,130),0,s.room.width-1280);
   // Soften the first part of a jump, then follow Lorelei below takeoff.
   const drop=Math.max(0,s.y-safe.p.y);
   const follow=Math.min(safe.p.y,s.y+126)+drop;
   let y=(s.ground?s.y:follow+Math.min(110,drop*.55)*s.float)-480;
   if(s.room.id===5&&s.x>4800&&s.x<6300&&s.y<=1060)y=Math.min(y,530);
   if(f===1){s.camX=x;s.camY=y}
   else{s.camX+=(x-s.camX)*f;s.camY+=(y-s.camY)*f}
 }
 function gate(){return s.ground&&s.room.gates.find(g=>near(g,124,30))}
 function enter(){
   const g=gate();if(!g||s.fall||s.finish)return;
   if(!visible(g)){message(g.lock==='both'?'Light both beacons first':'Find the pink rings first');return}
   sound('portalEnter');travel(g.to,g.key);
 }
 function target(){
   return s.room.targets.filter(o=>o.left&&(o.kind==='lock'?
     Math.abs(s.x-o.anchor)<=158&&Math.abs(s.y-o.perch)<55:
     (o.kind!=='falls'||s.cleared)&&near(o,263,212)))
     .sort((a,b)=>Math.hypot(a.x-s.x,a.home-s.y+100)-Math.hypot(b.x-s.x,b.home-s.y+100))[0]||foes.target();
 }
 function ready(o){
   if(!o||!o.left||o.pending)return false;
   if(o.kind==='falls')return s.cleared&&s.type==='ice';
   if(o.kind==='beacon')return routeReady(s.room);
   if(o.kind==='lock'&&!routeReady(s.room))return false;
   if(o.kind==='lock')return s.beat?.o===o&&s.beat.open;
   return true;
 }
 function patrol(dt){
   for(const o of s.room.targets){
     if(o.kind!=='lock'||!o.left)continue;
     // Continuous flight. The lower arc passes through wand range.
     o.angle=(o.angle??o.anchor*.024)+dt*(1.43+.19*s.saved);
     o.x=o.anchor+Math.sin(o.angle)*(120+14*s.saved);
     o.y=o.perch-241+91*Math.cos(o.angle);
   }
 }
 function motion(){
   const o=target();
   if(!o||o.kind!=='lock'||o.pending||!routeReady(s.room)){s.beat=null;return}
   const open=near(o,220,210)&&s.t>=(o.retryAt||0);
   if(open&&!(s.beat?.o===o&&s.beat.open))sound('checkpoint');
   s.beat={o,open,early:s.t<o.retryAt};
 }
 function hit(o){
   if(o.kind==='scout')return foes.strike(o);
   if(o.kind==='falls')o.frozeAt=s.t;
   o.left=0;o.hitAt=s.t;lit.add(o.key);burst(o.x,o.y);
   if(o.kind==='beacon'){
     s.collected++;sound('unlock');
     if(s.collected===2){
       for(const id of [3,4]){
         const exit=rooms[id].gates.find(g=>g.lock);
         Object.assign(exit,{to:6,key:'summit',name:'Snowpass'});
       }
     }
     message(s.collected===2?'Both lights! Climb to Snowpass':'Beacon lit! Go back to the foothills');
   }else if(o.kind==='lock'){
     sound('deflect');s.saved++;
     if(s.saved===3){lit.add('free');s.finish=s.t;sound('icefree');s.until=0}
     else message('Chain broken!  '+s.saved+' / 3',1.4);
   }else{
     sound('icebridge');
     message('Jump up the ice steps!',2);
   }
 }
 function wand(){
   if(s.fall||s.finish||cooldown>0)return;
   const o=target(),ok=ready(o);cooldown=.26;
   if(o){
     if(o.pending)return;
     if(!ok&&o.kind==='lock')o.retryAt=s.t+.54;
     if(ok)o.pending=true;
     if(Math.abs(o.x-s.x)>17)s.face=Math.sign(o.x-s.x);
   }
   s.aim=o?clamp(Math.atan2(o.y-s.y+65,Math.max(25,Math.abs(o.x-s.x))),-1.04,.96):-.13;
   s.wand=1;sound('wand');
   const tip=s.tip?.(s)||{x:s.x,y:s.y-70};
   s.bolts.push({...tip,x1:o?.x??s.x+s.face*545,y1:o?.y??s.y-135,t:s.t,d:o ? .19 : .5,o,ok});
 }
 function lesson(){
   const list=s.room.lessons.filter(l=>!lit.has(l.key));
   // Leave the landing cue up while Pip is over the far side of the flag.
   return list.find(l=>s.x>=l.x-410&&s.x<=Math.max(l.to+(!s.ground&&s.spent?220:0),l.x+300)&&s.y>l.y-600&&s.y<l.y+350);
 }
 function checkLessons(){
   for(const l of s.room.lessons){
     if(lit.has(l.key))continue;
     if(l.move==='ring'){
       if(!s.spent||Math.abs(s.x-l.x)>105||Math.abs(s.y-62-l.top)>69)continue;
       burst(l.x,l.top,'bubble');sound('unlock');message('Ring lit! Cross the new bridge');
     }else{
       if(!s.ground||s.x<l.to-142||s.x>l.to+610||s.y>l.top+5)continue;
       if(l.move==='float')message('Nice float! A step leads back',1.6);
       else message(l.move==='high'?'Super bounce!':'Great bounce!',1.1);
     }
     lit.add(l.key);
   }
 }
 function swap(type){
   if(!s.cleared||s.finish||s.fall)return;
   const next=type||(s.type==='ice'?'bubble':'ice');
   if(!['bubble','ice'].includes(next)||next===s.type)return;
   s.type=next;s.float=0;s.until=0;
   sound(next==='ice'?'frost':'pop');burst(s.pipX,s.pipY);
 }
 function pip(){
   if(s.type==='ice')return;
   if(s.spent||s.fall||s.finish)return;
   s.spent=true;s.vy=-1050;s.ground=null;queued=grace=0;cut=false;
   s.bubble={x:s.x,y:s.y-12,t:s.t};s.y-=14;sound('bounce');burst(s.x,s.y,'bubble');
 }
 function jump(){if(!s.fall&&!s.finish)queued=.22}
 function step(dt,dir,held=true,magic=false){
   s.t+=dt;
   if(s.finish){
     s.cheer=Math.min(1,(s.t-s.finish)*2);camera(1-Math.exp(-dt*6));
     if(s.t-s.finish>3.6){s.cleared=true;s.type='ice';s.finish=0;s.cheer=0;sound('save')}
     return;
   }
   if(s.fall){
     if(s.t-s.fall>.55){
       const misses=s.misses;
       const retry=s.room.lessons.find(l=>!lit.has(l.key)&&l.y===safe.p.y&&l.x>=safe.p.x&&l.x<safe.p.x+safe.p.w);
       stand(safe.p,retry?retry.x:safe.x);s.misses=misses;s.pipX=s.x-112;s.pipY=s.y-124;camera(1);burst(s.x,s.y-55);s.arriving=false}
     return;
   }
   cooldown=Math.max(0,cooldown-dt);
   patrol(dt);
   foes.tick(dt);
   s.bolts=s.bolts.filter(b=>{
     if(b.ok&&['lock','scout'].includes(b.o.kind)){b.x1=b.o.x;b.y1=b.o.y}
     if(s.t-b.t<b.d)return true;
     if(b.ok)hit(b.o);else if(b.o)sound('pop');
     return false;
   });
   if(s.finish){
     queued=0;s.vx=s.vy=s.air=s.run=s.wand=0;
     s.ground=s.room.platforms.find(p=>p.kind==='perch'&&Math.abs(s.x-p.x-p.w/2)<p.w/2&&p.y>=s.y)||s.room.platforms.find(p=>p.x===4960);
     s.y=s.ground.y;s.face=s.x<5830?1:-1;s.bolts=[];return;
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
   const sliding=was?.kind==='slide',skate=s.type==='ice'&&(sliding||was?.kind==='ice');
   s.slip=approach(s.slip,skate?1:0,dt*8);s.skating=!!skate;
   s.slope=sliding?Math.atan2(was.drop,was.w):0;
   const speed=sliding?747:skate?501:airSpeed;
   s.vx=approach(v,dir*speed,(was?(skate?dir?1990:1950:v*dir<0?3700:dir?2550:3650):dir?1980:1450)*dt);
   s.lean=approach(s.lean,clamp((s.vx-v)*s.face/dt/2300,-1,1),dt*13);
   s.trailing=approach(s.trailing,clamp(s.vx*s.face/310,-1,1),dt*9);
   s.x=clamp(s.x+s.vx*dt,30,s.room.width-30);
   if(was&&s.skid<.1)s.stride+=Math.abs(s.x-oldX)*Math.PI*2/(260*.783);
   const floating=s.type!=='ice'&&magic&&!s.ground&&s.vy>=0;
   s.float=approach(s.float,floating?1:0,dt*7);
   s.vy=floating?Math.min(floatSpeed,s.vy+dt*1900):Math.min(s.vy+dt*1900,1050);s.y+=s.vy*dt;
   const pads=s.room.platforms.filter(visible);
   const pad=p=>s.x>=p.x-12&&s.x<=p.x+p.w+12;
   // Follow the actual slope through both seams, including uphill returns.
   const joined=was&&pads.find(p=>s.x>=p.x&&s.x<p.x+p.w&&
     (p.kind==='slide'||was.kind==='slide')&&Math.abs(oldY-height(p,s.x))<7);
   s.ground=joined||(s.vy>=0?pads.filter(p=>pad(p)&&oldY<=height(p,oldX)+.1&&s.y>=height(p,s.x))
     .sort((a,b)=>height(a,s.x)-height(b,s.x))[0]:null);
   if(s.ground){
     s.y=height(s.ground,s.x);s.spent=false;
     if(!was&&s.vy>200){s.land=.84;sound('land')}
     s.vy=0;cut=false;
     if(s.x>s.ground.x+20&&s.x<s.ground.x+s.ground.w-20&&safe.p!==s.ground&&s.ground.kind!=='slide'){
       safe={p:s.ground,x:clamp(s.x,s.ground.x+70,s.ground.x+s.ground.w-70)};
       s.misses=0;
     }
   }
   // Keep the short retry for empty pits, but allow a late bounce or
   // a full glide to any lower ledge, even one that's still offscreen.
   const missed=s.spent&&s.vy>=floatSpeed&&s.y>safe.p.y+595&&!pads.some(p=>{
     const below=p.y+Math.max(0,p.drop)-s.y;
     const gap=Math.max(p.x-s.x,s.x-p.x-p.w);
     return below>=0&&gap<=12+Math.max(airSpeed,Math.abs(s.vx))*(below/floatSpeed+dt);
   });
   if(missed||s.y>s.room.floor+45){s.fall=s.t;s.misses++;queued=0;sound('miss');return}
   s.air=approach(s.air,s.ground?0:1,dt*11);s.lift=clamp(-s.vy/780,-1,1);
   s.run=approach(s.run,s.ground?Math.min(1,Math.abs(s.vx)/380):0,dt*10);
   s.gaze=1-s.run;s.crouch=Math.max(s.land*.72,s.skid*.4);
   for(const [key,list] of [['stars',s.room.stars],['secrets',s.room.secrets]]){
     for(const o of list)if(!o.got&&near(o,58,105)&&s.y>=o.y-32){
       o.got=true;s[key]++;sound(key==='stars'?'star':'gem');burst(o.x,o.y);
       if(key==='secrets')message('Hidden jewel!  '+s.secrets+' / '+s.total,1.4);
     }
   }
   checkLessons();
   if(!gate())s.arriving=false;
   motion();
   if(s.room.id===5&&s.cleared&&lit.has('gift')&&!lit.has('home')&&s.ground?.x===7240&&s.x>=7550){
     lit.add('home');s.won=true;sound('win');s.vx=0;
   }
     if(dir)s.pipX+=(s.x-dir*102-s.pipX)*(1-Math.exp(-dt*7));
     else if(Math.abs(s.x-s.pipX)>136||Math.abs(s.x-s.pipX)<88){
       s.pipX+=(s.x+Math.sign(s.pipX-s.x||1)*105-s.pipX)*(1-Math.exp(-dt*6));
     }
     s.pipY+=(s.y-109-s.pipY)*(1-Math.exp(-dt*5));

   camera(1-Math.exp(-dt*6));
 }
 travel(0);
 function practiceRescue(){
   for(const id of [3,4])hit(rooms[id].targets.find(o=>o.kind==='beacon'));
   travel(5);
   for(const key of s.room.required)lit.add(key);
   stand(s.room.platforms.find(p=>p.x===4960),5060);
   s.pipX=s.x-110;s.pipY=s.y-115;camera(1);patrol(0);
 }
 return {s,lesson,visible,gate,enter,target,ready,wand,jump,pip,swap,step,travel,message,height,practiceRescue};
}
if(typeof module!=='undefined'&&module.exports)module.exports={makeRun};
