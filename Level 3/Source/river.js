// Silvercurrent Run is one continuous river. Coordinates increase downstream.
function makeRiver(sound=()=>{},start=''){
 const room={id:0,name:'Twin Springs',sky:'springs',width:19500,platforms:[],targets:[],gates:[],secrets:[],stars:[]};
 const lit=new Set(),s={room,rooms:[room],lit,scene:0,t:0,type:'ice',friend:true,
   effects:[],bolts:[],stars:0,secrets:0,thunder:0,won:false,cleared:false,finish:0,
   plume:{x:7570,y:369},obstacles:[],bells:0,until:0};
 function land(x,y,w,kind='grass',lock=null){
   room.platforms.push({x,y,w,kind,lock,i:room.platforms.length});
 }
 function gem(x,y,w=245,kind='stone'){
   land(x,y,w,kind);room.secrets.push({x:x+w/2,y:y-64});
 }
 function ford(x,y,w){
   const key='ice'+x;
   land(x,y,w,'ice',key);
   room.targets.push({x:x-56,y:y-40,kind:'ford',left:1,key,w});
 }
 function bell(x,y){
   room.targets.push({x,anchor:x,y:y-344,kind:'bell',left:1,key:'bell'+x});
 }
 // The start extends upstream so the village, pier, and dive keep their coordinates.
 room.left=-1600;
 const ramp=s.ramp={start:-590,lip:310,bank:2550,charge:0,flying:false};
 land(room.left,820,1010,'snow');ford(ramp.start,820,900);land(ramp.bank,820,1040);
 gem(-1200,575,255,'snow');gem(-918,345,195);gem(2860,580);gem(3140,346);
 // The ice grows back from the far side for treasure hunting.
 for(let x=660;x<2300;x+=730)land(x,820,340,'stone','crossed');
 land(3710,590,800,'stone');land(4510,590,650,'timber');
 gem(4030,354);ford(5160,590,830);
 land(6810,770,1260);gem(6900,535);land(7390,495,350,'stone');gem(7770,273);
 // The causeway is intentionally flat. A child with the feather only needs Right.
 for(let x=8070;x<14070;x+=1000)land(x,770,1000,'stone');
 for(let j=0;j<11;j++)s.obstacles.push({x:8700+490*j,y:770,gone:false});
 land(14070,770,930,'timber');gem(14250,534,230,'timber');
 land(15110,660,740,'grass');gem(15360,420);
 ford(15850,660,880);bell(16290,660);land(16730,660,790,'timber');
 gem(16910,418,245,'timber');gem(17200,195);
 ford(17520,660,870);bell(17955,660);land(18390,660,1110,'stone');
 gem(19080,435);
 for(const p of room.platforms){
   if(p.w<500)continue;
   for(let x=p.x+150;x<p.x+p.w-55;x+=195)room.stars.push({x,y:p.y-66,lock:p.lock});
 }
 s.total=room.secrets.length;
 const spawn=typeof makePatrols==='function'?makePatrols:require('../../Starfall/Source/patrols.js').makePatrols;
 const foes=spawn(3,s,sound,[[[3300,820],[4800,590,1],[8530,770,1],[9420,770],
   [10580,770,1],[11900,770],[12810,770,1],[14730,770],[15510,660,1],[17380,660]]]);
 foes.arrive();
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const approach=(a,b,d)=>a+clamp(b-a,-d,d);
 const visible=o=>!o.lock||lit.has(o.lock);
 let safe,grace,queue,cool;
 function burst(x,y,type='ice'){s.effects.push({x,y,type,t:s.t})}
 function say(text,d=2){s.notice=text;s.until=s.t+d}
 const dive=(typeof makeDive==='function'?makeDive:require('./dive.js').makeDive)(s,sound,burst,say);
 const choices=['bubble','ice','water'];
 function swap(type){
   if(s.finish||s.fall)return;
   const available=s.cleared?3:2;
   type=type||choices[(choices.indexOf(s.type)+1)%available];
   if(!choices.slice(0,available).includes(type)||s.type===type)return;
   s.type=type;s.until=0;s.jet=0;s.surf=0;s.float=0;
   sound(type==='ice'?'frostcall':type==='water'?'watercall':'pop');burst(s.pipX,s.pipY,type);
 }
 function power(){
   if(s.finish||s.fall)return;
   if(s.type==='ice')return wand();
   if(s.deep)return dive.surge();
   if(s.type==='bubble')return pip();
   if(s.surf>0||s.spent)return;
   s.spent=true;s.surf=.48;
   if(Math.abs(s.vx)<20){s.vy=-1270;sound('jet')}
   else{s.vy=-475;sound('surf')}
   s.ground=null;grace=queue=0;burst(s.x,s.y,'water');
 }
 function stand(p,x){
   ramp.charge=0;ramp.flying=false;
   Object.assign(s,{x,y:p.y,ground:p,vx:0,vy:0,face:1,aim:0,wand:0,air:0,skid:0,land:0,run:0,
    lift:0,stride:0,turn:0,gaze:1,lean:0,trailing:0,crouch:0,fall:0,spent:false,float:0,slip:0,
    skating:false,bubble:null,surf:0,jet:0,pipX:x-106,pipY:p.y-113,cheer:0,thunder:0});
   safe={p,x};grace=.16;queue=cool=0;camera(1);
 }
 function camera(f){
   const x=clamp(s.x-558+clamp(s.vx*.30,-145,188),room.left,room.width-1280);
   const y=Math.min(s.y+116,Math.max(safe.p.y,s.y))-469;
   s.camX=f===1?x:s.camX+(x-s.camX)*f;
   s.camY=f===1?y:s.camY+(y-s.camY)*f;
 }
 function target(){
   if(s.deep)return null;
   const owl=foes.target();
   if(owl&&(s.type!=='ice'||(owl.x-s.x)*s.face>=0))return owl;
   return room.targets.find(o=>o.left&&o.kind==='ford'&&Math.abs(s.x-o.x)<450&&Math.abs(s.y-o.y)<215)||owl;
 }
 function wand(){
   if(s.fall||s.finish||cool>0)return;
   if(s.deep){
     if(s.type==='ice')dive.freeze();
     else if(s.type==='bubble'&&dive.next()?.ice)say('Use Pip’s burst to go through!',.65);
     else if(!s.cleared)say('Switch to Frost for ice magic',.65);
     cool=.24;return;
   }
   const o=target();cool=.24;
   if(o?.kind==='ford'&&s.type!=='ice'){say('Switch to Frost to freeze water',1);return}
   if(o?.pending)return;
   if(o){o.pending=true;if(Math.abs(o.x-s.x)>20)s.face=Math.sign(o.x-s.x)}
   s.aim=o?clamp(Math.atan2(o.y-s.y+65,Math.max(25,Math.abs(o.x-s.x))),-1.04,.96):-.13;
   s.wand=1;sound('wand');
   s.bolts.push({...(s.tip?.(s)||{x:s.x,y:s.y-70}),x1:o?.x??s.x+s.face*550,y1:o?.y??s.y-132,t:s.t,d:o?.18:.46,o,type:s.type});
 }
 function jump(){if(!s.deep&&!s.fall&&!s.finish)queue=.19}
 function pip(){
   if(s.type!=='bubble'||s.deep||s.spent||s.fall||s.finish)return;
   s.spent=true;s.vy=-1050;s.ground=null;queue=grace=0;
   s.bubble={x:s.x,y:s.y-12,t:s.t};s.y-=14;sound('bounce');burst(s.x,s.y,'bubble');
 }
 function miss(hazard=false){
   s.fall=s.t;s.thunder=0;queue=0;sound('miss');
   if(safe.p===room.platforms[1]&&!lit.has('crossed')){
     safe.x=ramp.start+65;
     say('Skate with Frost all the way to the edge',2.3);
   }
   if(hazard){safe={p:room.platforms.find(p=>p.x===6810),x:7230};say('Bounce up to the rainbow feather!',3)}
 }
 function step(dt,dir,held=true,magic=false,vertical=0){
   // A short slow-motion beat lets small hands switch dragons after takeoff.
   if(ramp.flying&&!s.spent&&s.vy<110)dt*=.47;
   s.t+=dt;
   if(s.finish){
     s.cheer=Math.min(1,(s.t-s.finish)*1.5);
     if(s.t-s.finish>2.4){s.finish=0;s.won=s.cleared=true;s.type='water';s.cheer=0;sound('win')}
     return;
   }
   if(s.fall){
     if(s.t>s.fall+.48){stand(safe.p,safe.x);burst(s.x,s.y-80)}
     return;
   }
   cool=Math.max(0,cool-dt);
   s.thunder=Math.max(0,s.thunder-dt);
   if(!s.thunder&&Math.abs(s.x-s.plume.x)<85&&Math.abs(s.y-64-s.plume.y)<125){
     s.thunder=13;sound('gem');burst(s.x,s.y-65,'star');
   }
   if(!s.deep)foes.tick(dt);
   s.bolts=s.bolts.filter(b=>{
     if(b.o){b.x1=b.o.x;b.y1=b.o.y}
     if(s.t-b.t<b.d)return true;
     if(b.o?.kind==='scout')foes.strike(b.o);
     if(b.o?.kind==='ford'){
       b.o.left=0;b.o.frozeAt=s.t;lit.add(b.o.key);sound('icebridge');burst(b.o.x,b.o.y);
     }
     return false;
   });
   s.effects=s.effects.filter(e=>s.t-e.t<.57);
   for(const key of ['land','skid','turn','wand'])s[key]=Math.max(0,s[key]-dt*(key==='wand'?3.7:5));
   if(s.deep){
     if(dive.swim(dt,dir,vertical)){
       s.deep=false;s.scene=3;room.sky='pacific';room.name='Tidebell Bay';s.until=0;
       stand(room.platforms.find(p=>p.x===18390),18780);sound('splash');
     }
     return;
   }
   for(const o of room.targets)if(o.left&&o.kind==='bell'){
     const second=o.anchor>17000;
     o.x=o.anchor+(second?240:173)*Math.sin(s.t*(second?1.9:1.4));
   }
   s.surf=Math.max(0,s.surf-dt);
   grace=s.ground?.16:Math.max(0,grace-dt);
   if(queue&&grace){s.vy=-869;s.ground=null;grace=queue=0;sound('jump')}
   queue=Math.max(0,queue-dt);
   if(dir&&dir!==s.face){s.face=dir;s.turn=1;if(s.ground&&Math.abs(s.vx)>160){s.skid=1;sound('skid')}}
   const last=s.ground,x0=s.x,y0=s.y,v=s.vx;
   const ice=last?.kind==='ice';
   s.skating=ice&&s.type==='ice';s.slip=approach(s.slip,s.skating?1:0,dt*8);
   const speed=s.thunder?1050:s.surf?1000:ramp.flying&&s.x<ramp.bank?1160:s.skating?585:ice?504:454;
   const accel=s.thunder?5400:last?ice?2150:dir?2950:3700:dir?2020:1650;
   s.vx=approach(v,dir*speed,dt*accel);
   s.lean=approach(s.lean,clamp((s.vx-v)*s.face/dt/2600,-1,1),dt*12);
   s.trailing=approach(s.trailing,clamp(s.vx*s.face/320,-1,1),dt*9);
   s.x=clamp(s.x+s.vx*dt,room.left+28,room.width-28);
   if(last===room.platforms[1]&&!lit.has('crossed')){
     const ready=ramp.charge>=1;
     if(s.skating&&dir>0&&v>390)ramp.charge=Math.min(1,ramp.charge+(s.x-x0)/310);
     else if(v<300||dir<=0||!ready)ramp.charge=0;
     if(!ready&&ramp.charge===1)sound('checkpoint');
     if(ramp.charge===1&&s.x>=ramp.lip-12){
       ramp.flying=true;ramp.charge=0;queue=grace=0;
       s.vx=1160;s.vy=-970;s.ground=null;
       burst(s.x,s.y);sound('icejump');
     }
   }else ramp.charge=0;
   if(last)s.stride+=Math.abs(s.x-x0)*Math.PI*2/(260*.783);
   const floating=s.type==='bubble'&&magic&&!last&&s.vy>=0;
   s.float=approach(s.float,floating?1:0,dt*7);
   s.vy=Math.min(floating?188:1050,s.vy+1900*dt);s.y+=s.vy*dt;
   s.ground=s.vy>=0&&room.platforms.find(p=>visible(p)&&s.x>=p.x-12&&s.x<=p.x+p.w+12&&y0<=p.y+.1&&s.y>=p.y)||null;
   if(s.ground){
     const p=s.ground;
     ramp.flying=false;
     if(p.x>=ramp.bank&&!lit.has('crossed')){
       lit.add('crossed');burst(ramp.bank,p.y);sound('unlock');
     }
     s.y=p.y;s.spent=false;
     if(!last&&s.vy>210){s.land=.86;sound('land')}
     s.vy=0;
     if(s.x>p.x+20&&s.x<p.x+p.w-20&&(s.x<8070||s.x>=14100)){
       safe={p,x:clamp(s.x,p.x+68,p.x+p.w-68)};
     }
   }
   if(s.y>1110){miss();return}
   for(const b of s.obstacles){
     if(b.gone||Math.abs(s.x-b.x)>77||s.y<b.y-115)continue;
     if(!s.thunder){miss(true);return}
     b.gone=true;sound('deflect');burst(b.x,b.y-54,'star');s.stars++;
   }
   s.air=approach(s.air,s.ground?0:1,dt*11);s.lift=clamp(-s.vy/780,-1,1);
   s.run=approach(s.run,s.ground?Math.min(1,Math.abs(s.vx)/380):0,dt*10);
   s.gaze=1-s.run;s.crouch=Math.max(s.land*.72,s.skid*.4);
   for(const k of ['stars','secrets'])for(const o of room[k]){
     if(o.got||!visible(o)||Math.abs(o.x-s.x)>55||Math.abs(o.y-s.y+53)>75)continue;
     o.got=true;s[k]++;burst(o.x,o.y,'star');sound(k==='stars'?'star':'gem');
   }
   for(const o of room.targets){
     if(o.kind!=='bell'||!o.left||s.type!=='bubble'||!s.spent||Math.abs(o.x-s.x)>94||Math.abs(o.y-s.y+70)>100)continue;
     if(!lit.has('ice'+(o.anchor===16290?15850:17520)))continue;
     o.left=0;o.rung=s.t;s.bells++;burst(o.x,o.y,'water');sound('unlock');
     say(s.bells===1?'One bell! One more!':'Dive from the pier!',1.5);
   }
   const x=s.x;
   room.sky=x<4300?'springs':x<14000?'rapids':'pacific';
   room.name=x<4300?'Twin Springs':x<6800?'Rainbow Gorge':x<14000?'Thunder Run':'Tidebell Bay';
   if(s.ground&&(!s.thunder||x>=14070))s.scene=x<4300?0:x<6800?1:x<14070?2:3;
   const lag=1-Math.exp(-dt*7);
   s.pipX+=(s.x-s.face*103-s.pipX)*lag;s.pipY+=(s.y-111-s.pipY)*lag;
   camera(1-Math.exp(-dt*7));
 }
 stand(room.platforms[0],room.left+285);
 if(start==='bay'||start==='dive'){
   const deep=start==='dive';
   stand(room.platforms.find(p=>p.x===(deep?18390:15110)),deep?18780:15260);
   for(const o of room.targets)if(deep||o.x<14000){
     o.left=0;o.frozeAt=o.rung=-1;lit.add(o.key);
   }
   s.obstacles.forEach(b=>b.gone=true);step(.01,0);
   if(deep){s.bells=2;dive.down();s.camY=s.y-421}
 }
 return {s,step,jump,pip,wand,target,visible,power,swap,dive};
}
if(typeof module!=='undefined'&&module.exports)module.exports={makeRiver};
