// Moon Gate climbs from the estuary to the rain pavilion. The dragon that
// launched a move owns it. Swapping never refreshes a spent airborne power.
const moonGate=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const toward=(v,b,d)=>v+clamp(b-v,-d,d);
 const labels={bubble:'Pip',ice:'Frost',water:'Splash',luck:'Lucky'};
 const curtains=[{x:1750,y:1810,key:'tide'},{x:3680,y:1460,key:'ice'},{x:6840,y:1220,key:'silk'}];
 const smooth=v=>{const u=clamp(v,0,1);return u*u*(3-2*u)};
 const tideAge=s=>s.tideAt==null?-1:s.t-s.tideAt;
 const dockRise=s=>smooth((tideAge(s)-.23)/.82);
 const voyage=typeof coastRoute==='undefined'?require('./voyage.js'):coastRoute;
 function start(sound=()=>{},entry=''){
   const room={id:0,left:voyage.west,width:11950,name:'Moon Gate',sky:'harbor',platforms:[],targets:[],gates:[],stars:[],secrets:[]};
   const lit=new Set(),s={room,rooms:[room],lit,t:0,scene:0,type:'water',friend:true,stars:0,secrets:0,
     steps:0,round:0,bolts:[],effects:[],obstacles:[],until:0,finish:0,cleared:false,lucky:false,won:false};
   function land(x,y,w,kind='grass',lock=null){
     room.platforms.push({x,y,w,kind,lock,i:room.platforms.length});
     if(w>=420)for(let k=150;k<w-70;k+=190)if(x+k>225&&Math.abs(x+k-1120)>70&&Math.abs(x+k-9780)>90)room.stars.push({x:x+k,y:y-68,lock});
   }
   function jewel(x,y,w=212){
     land(x,y,w,'stone');room.secrets.push({x:x+w/2,y:y-63});
   }
   land(0,1810,1440,'timber');jewel(245,1575);jewel(470,1350);
   // The old ferry roof is an unmarked side climb. No lock checks a dragon name.
   jewel(35,1000);jewel(886,1010);jewel(1190,660);
   land(1440,1810,600,'timber','tide');land(2040,1810,640,'stone');
   land(2630,1460,770);jewel(2920,1235);
   land(3400,1460,1020,'ice','ice');land(4420,1460,590,'stone');
   jewel(3950,1240);jewel(4260,1010);
   land(5680,1450,920,'timber');jewel(5470,1210);
   land(6550,1220,520,'grass','silk');land(7200,1060,530);
   jewel(7030,838);jewel(6750,630);
   land(7670,715,630,'stone');land(8410,580,490,'timber');
   land(8900,580,1700,'stone');jewel(8640,355);
   // The garden is one big leap from the court. No platform awards a jump.
   land(11020,-45,930);jewel(11250,-276);
   const heights=[205,285,385,510,795],early=.22,late=.44;
   const spring=2450;
   function clearChain(){
     s.cloud=s.streak=s.beatUntil=s.bufferUntil=s.drift=0;s.gold=false;
   }
   function cloudJump(){
     if(!s.ground){
       if(s.vy>=0)s.bufferUntil=s.t+early;
       return;
     }
     s.streak=s.t<s.beatUntil?s.streak+1:1;
     s.beatUntil=s.bufferUntil=0;s.gold=false;
     // Carry a running landing into the next leap. A standing takeoff
     // remains vertical, and steering back cancels the extra reach.
     s.drift=clamp(s.vx,-454,454)*.09*(s.streak-1);
     s.vx+=s.drift;
     s.vy=-Math.sqrt(2*spring*heights[s.streak-1]);
     s.cloud=-s.vy/spring+.08;
     s.ground=null;s.spent=true;queue=grace=0;
     sound('cloud');burst(s.x,s.y,'luck');
   }
   const pier=room.platforms[0];
   const departure=voyage.layout(room,land);
   // A negative inset counts from the right edge. Always plant the foot on stone or timber.
   const posts=new Map([[-2600,[60,-120]],[0,[60,-56]],[2040,[52]],[2630,[-58]],[4420,[45]],[5680,[48]],[7200,[86]],[7670,[-64]],[8900,[160,-52]],[11020,[-146]]]);
   s.posts=room.platforms.flatMap(base=>(posts.get(base.x)||[]).map(dx=>({
     x:base.x+(dx<0?base.w:0)+dx,y:base.y,base
   })));
   s.total=room.secrets.length;
   const bridge={x:3344,y:1420,kind:'ford',key:'ice',left:1,w:1020};
   const pads=[9420,9800,10090];
   const shrine={x:pads[0],pad:pads[0],y:300,kind:'seal',left:1,open:false,phase:0};
   room.targets.push(bridge,shrine);
   const spawn=typeof makePatrols==='function'?makePatrols:require('../../Starfall/Source/patrols.js').makePatrols;
   const foes=spawn(4,s,sound,[[[1800,1810,'bat'],[2810,1460],[3830,1460,1],[5810,1450],[6910,1220,1],[8000,715,'bat'],[8860,580,1]]]);
   foes.arrive();
   const visible=p=>!p.lock||lit.has(p.lock)&&(p.lock!=='tide'||dockRise(s)===1);
   const solid=p=>p.kind!=='wave'||s.riding;
   function drawDock(c,draw){
     const p=room.platforms.find(p=>p.lock==='tide');
     if(visible(p)||s.camX>p.x+p.w+120||s.camX+1400<p.x)return;
     const rise=dockRise(s);
     c.save();c.globalAlpha=.42+.58*rise;
     draw('timber',p.x,p.y+171*(1-rise),p.w);
     c.restore();
   }
   let safe,queue,grace,cool;
   function reset(p,x){
     Object.assign(s,{x,y:p.y,ground:p,vx:0,vy:0,face:1,aim:0,wand:0,air:0,skid:0,land:0,run:0,
       lift:0,stride:0,turn:0,gaze:1,lean:0,trailing:0,crouch:0,fall:0,spent:false,float:0,slip:0,
       riding:false,wake:null,skating:false,bubble:null,surf:0,jet:0,cloud:0,pipX:x-106,pipY:p.y-113,cheer:0,thunder:0});
     clearChain();s.onBeat=null;
     safe={p,x};queue=cool=0;grace=.16;locate();camera(1);
   }
   function locate(){
     const zone=voyage.zone(s.x);
     room.sky=zone?.sky??(s.x<3400?'harbor':s.x<8200?'gorge':'peak');
     room.name=zone?.name??(s.x<3400?'Moon Gate':s.x<8200?'Bamboo Falls':'Rain Pavilion');
   }
   function camera(f){
     const tx=clamp(s.x-510+clamp(s.vx*.27,-160,155),room.left,room.width-1280);
     const ty=s.streak?s.y-451+Math.min(0,s.vy)*.104:Math.min(s.y+112,Math.max(safe.p.y,s.y))-481;
     s.camX=f===1?tx:s.camX+(tx-s.camX)*f;s.camY=f===1?ty:s.camY+(ty-s.camY)*f;
   }
   function say(msg){s.notice=msg;s.until=s.t+1.2}
   function burst(x,y,type='star'){s.effects.push({x,y,type,t:s.t})}
   function light(key,x,y){
     if(lit.has(key))return;
     if(key==='tide')s.tideAt=s.t;
     lit.add(key);s.steps++;sound('unlock');burst(x,y);s.until=0;
   }
   function swap(type){
     const available=Object.keys(labels).filter(k=>k!=='luck'||s.lucky);
     type=type||available[(available.indexOf(s.type)+1)%available.length];
     if(!available.includes(type)||s.type===type||s.finish||s.fall)return;
     s.type=type;s.riding=false;s.surf=s.jet=s.cloud=s.float=s.until=0;s.onBeat=null;clearChain();
     sound(type==='water'?'watercall':type==='ice'?'frostcall':'pop');burst(s.pipX,s.pipY);
   }
   function target(){
     const owl=foes.target();
     if(owl&&(s.type!=='ice'||(owl.x-s.x)*s.face>=0))return owl;
     if(bridge.left&&s.type==='ice'&&Math.abs(s.x-bridge.x)<407&&Math.abs(s.y-1460)<152)return bridge;
     if(shrine.left&&s.round===1&&Math.abs(s.x-shrine.pad)<83)return shrine;
     return owl;
   }
   function breakSeal(){
     burst(shrine.x,shrine.y);sound('unlock');s.round++;s.until=0;
     shrine.open=false;shrine.phase=-1.4;
     if(s.round===3){
       shrine.left=0;lit.add('luck');s.lucky=true;s.scene=4;swap('luck');sound('waterfree');
     }else shrine.pad=pads[s.round];
   }
   function wand(){
     if(s.fall||s.finish||cool>0)return;
     const o=target();cool=.28;
     if((o===bridge||o===shrine)&&s.type!=='ice'){say('Pick Frost for ice magic');return}
     if(o?.pending)return;
     if(o===shrine&&!o.open){cool=.86;say('Wait for gold');return}
     if(o){o.pending=true;if(Math.abs(s.x-o.x)>16)s.face=Math.sign(o.x-s.x)}
     s.aim=o?clamp(Math.atan2(o.y-s.y+65,Math.max(25,Math.abs(o.x-s.x))),-1.04,.96):-.13;
     s.wand=1;sound('wand');
     s.bolts.push({...s.tip?.(s),x1:o?.x??s.x+s.face*550,y1:o?.y??s.y-142,t:s.t,d:o?.18:.46,o,type:s.type});
   }
   function jump(){
     if(s.fall||s.finish)return;
     if(s.type==='luck'&&(s.ground||s.streak))return cloudJump();
     queue=.18;
   }
   function power(){
     if(s.fall||s.finish)return;
     if(s.type==='ice')return wand();
     if(s.type==='luck')return cloudJump();
     if(s.spent||s.riding)return;
     const atSeal=!s.lucky&&Math.abs(s.x-shrine.pad)<83&&s.ground;
     if(atSeal&&s.type==='water'&&s.round===0&&Math.abs(s.vx)>=42){say('Stop on the circle to rise');return}
     s.onBeat=atSeal&&shrine.open?s.round:null;
     if(atSeal&&s.onBeat===null)say('Wait for gold');
     s.ground=null;s.spent=true;grace=queue=0;
     if(s.type==='water'){
       if(Math.abs(s.vx)<42){s.vy=-1270;s.jet=.62;sound('jet')}
       else{s.riding=s.x<0||s.x<420&&s.vx<0;s.launch=safe.p;s.wake={start:s.t,dir:s.face,trail:[]};s.surf=.5;s.vy=-475;sound('surf')}
     }else if(s.type==='bubble'){
       s.bubble={x:s.x,y:s.y-10,t:s.t};s.vy=-1050;s.y-=14;sound('bounce');
     }
     burst(s.x,s.y,s.type);
   }
   function step(dt,dir,held=true,magic=false){
     s.t+=dt;
     if(s.finish){
       s.cheer=Math.min(1,(s.t-s.finish)*1.6);
       if(s.t-s.finish>1.8){s.won=s.cleared=true;s.finish=s.cheer=0;sound('win')}
       return;
     }
     if(s.fall){if(s.t-s.fall>.45)reset(safe.p,safe.x);return}
     const t=s.t;
     cool=Math.max(0,cool-dt);
     for(const k of ['land','skid','turn','wand','surf','jet','cloud'])s[k]=Math.max(0,s[k]-dt*(k==='wand'?3.7:['surf','jet','cloud'].includes(k)?1:5));
     s.effects=s.effects.filter(e=>t-e.t<.57);
     if(shrine.left&&!shrine.pending){
       // Slow the lantern during a correct launch, but require real contact.
       const caught=s.onBeat===s.round&&s.spent;
       shrine.phase+=dt*[1.48,1.93,2.36][s.round]*(caught?.08:1);
       shrine.x=shrine.pad+Math.sin(shrine.phase)*175;
       shrine.y=299+Math.cos(shrine.phase*2)*18;
       shrine.open=Math.abs(shrine.x-shrine.pad)<[95,77,65][s.round];
     }
     foes.tick(dt);
     s.bolts=s.bolts.filter(b=>{
       if(b.o){b.x1=b.o.x;b.y1=b.o.y}
       if(t-b.t<b.d)return true;
       if(b.o===bridge){bridge.left=0;bridge.frozeAt=t;light('ice',3400,1450);sound('icebridge')}
       else if(b.o===shrine){shrine.pending=false;breakSeal()}
       else if(b.o)foes.strike(b.o,b.type);
       return false;
     });
     const last=s.ground,x0=s.x,y0=s.y,v=s.vx,ice=last?.kind==='ice';
     grace=last?.16:Math.max(0,grace-dt);
     if(queue&&grace){s.vy=-869;s.ground=null;grace=queue=0;sound('jump')}
     queue=Math.max(0,queue-dt);
     if(dir&&dir!==s.face){s.face=dir;s.turn=1;if(last&&Math.abs(v)>160){s.skid=1;sound('skid')}}
     s.skating=ice&&s.type==='ice';s.slip=toward(s.slip,s.skating?1:0,dt*8);
     if(s.riding)s.surf=.5;
     if(last||dir*s.drift<=0)s.drift=0;
     const speed=s.riding?795:s.streak&&!last?554+Math.abs(s.drift):s.surf?1000:s.skating?585:ice?504:454;
     s.vx=toward(v,dir*speed,dt*(last?ice?2150:dir?2950:3700:dir?2020:1650));
     s.lean=toward(s.lean,clamp((s.vx-v)*s.face/dt/2600,-1,1),dt*12);
     s.trailing=toward(s.trailing,clamp(s.vx*s.face/320,-1,1),dt*9);
     s.x=clamp(s.x+s.vx*dt,room.left+28,room.width-28);
     const veil=curtains.find(g=>!lit.has(g.key)||g.key==='tide'&&tideAge(s)<1.24);
     if(s.tideAt!=null&&dockRise(s)<1&&s.x>1418){s.x=1418;s.vx=0}
     if(veil&&s.x>veil.x-48){s.x=veil.x-48;s.vx=0}
     if(last)s.stride+=Math.abs(s.x-x0)*Math.PI*2/(260*.783);
     const floating=s.type==='bubble'&&magic&&!last&&s.vy>=0;
     s.float=toward(s.float,floating?1:0,dt*7);
     // A brisk push, a soft hang near the apex, then a decisive fall.
     const hang=s.streak&&!last?smooth(1-Math.abs(s.vy)/285):0;
     const gravity=s.streak&&!last?spring*(1-(.46+.052*s.streak)*hang):1900;
     s.vy=Math.min(floating?188:1050,s.vy+gravity*dt);s.y+=s.vy*dt;
     if(s.surf&&Math.abs(s.x-1120)<95&&Math.abs(s.y-1770)<120)light('tide',1120,1710);
     if(s.type==='bubble'&&s.spent&&Math.abs(s.x-6250)<116&&Math.abs(s.y-1220)<88)light('silk',6250,1140);
     if(!s.lucky&&s.onBeat===s.round&&Math.abs(s.x-shrine.x)<103&&Math.abs(s.y-65-shrine.y)<80){
       if(s.round===0&&s.jet&&s.type==='water'||s.round===2&&s.type==='bubble'&&s.spent)breakSeal();
     }
     s.ground=s.vy>=0&&room.platforms.find(p=>visible(p)&&solid(p)&&s.x>=p.x-12&&s.x<=p.x+p.w+12&&y0<=p.y+.1&&s.y>=p.y)||null;
     if(s.ground){
       const p=s.ground;s.y=p.y;s.spent=false;s.jet=0;
       if(!last&&s.streak){
         s.cloud=0;
         if(s.streak===heights.length)clearChain();
         else {s.beatUntil=t+late;burst(s.x,p.y,'star')}
       }
       if(p.kind!=='wave'&&p!==s.launch&&s.x>p.x+16&&s.x<p.x+p.w-16)s.riding=false;
       s.surf=s.riding ? .5 : 0;
       if(!last&&s.vy>210){s.land=.86;sound('land')}
       s.vy=0;
       if(p.kind!=='wave'&&s.x>p.x+16&&s.x<p.x+p.w-16)safe={p,x:clamp(s.x,p.x+77,p.x+p.w-77)};
       if(s.x>=5680&&s.x<6600&&!lit.has('float')){lit.add('float');land(5180,1500,255,'stone')}

       if(s.lucky&&s.x>=11020&&!s.cleared){clearChain();s.finish=t;sound('waterfinish')}
       if(!s.lucky&&p.kind!=='wave')s.scene=s.x<0?'bay':s.x>=9110?3:s.x>=5680?2:s.x>=2630&&p.y<=1460?1:0;
       s.onBeat=null;
     }
     if(s.wake)voyage.advanceWave(s);
     if(s.streak&&s.beatUntil&&(!s.ground||t>=s.beatUntil))clearChain();
     if(s.ground&&s.bufferUntil>t&&!s.finish)cloudJump();
     // Predict a landing under the player so the cue also covers a slightly early tap.
     const rampTime=clamp((1050-s.vy)/gravity,0,early);
     const reach=s.vy*rampTime+.5*gravity*rampTime*rampTime+1050*(early-rampTime);
     s.gold=!!(s.streak&&s.streak<heights.length&&(s.beatUntil||s.vy>=0&&
       room.platforms.some(p=>visible(p)&&solid(p)&&p.y>=s.y&&p.y-s.y<=reach&&s.x>=p.x-12&&s.x<=p.x+p.w+12)));
     if(s.y>2140||s.y>safe.p.y+480&&!room.platforms.some(p=>visible(p)&&p.y>=s.y&&p.x<s.x+620&&p.x+p.w>s.x-620)){
       clearChain();s.fall=t;sound('miss');return;
     }
     s.air=toward(s.air,s.ground?0:1,dt*11);s.lift=clamp(-s.vy/780,-1,1);
     s.run=toward(s.run,s.ground&&!s.riding?Math.min(1,Math.abs(s.vx)/380):0,dt*10);
     s.gaze=1-s.run;s.crouch=Math.max(s.land*.72,s.skid*.4);
     for(const k of ['stars','secrets'])for(const o of room[k]){
       if(!o.got&&visible(o)&&Math.abs(o.x-s.x)<55&&Math.abs(o.y-s.y+53)<75){
         o.got=true;s[k]++;burst(o.x,o.y);sound(k==='stars'?'star':'gem');
       }
     }
     locate();
     const f=1-Math.exp(-dt*7);
     s.pipX+=(s.x-s.face*103-s.pipX)*f;s.pipY+=(s.y-111-s.pipY)*f;camera(f);
   }
   if(entry==='harbor')reset(pier,180);
   else if(entry==='lucky'||entry==='clouds'){
     for(const id of ['tide','ice','silk','float'])lit.add(id);
     s.tideAt=-2;bridge.left=0;bridge.frozeAt=-2;s.steps=3;s.scene=3;
     land(5180,1500,255,'stone');
     if(entry==='clouds'){
       lit.add('luck');s.lucky=true;s.type='luck';s.scene='practice';s.round=3;shrine.left=0;
     }
     reset(room.platforms.find(p=>p.x===8900),s.lucky?10490:9140);
   }
   else{s.scene='bay';reset(departure,departure.x+390)}
   return {s,step,jump,power,wand,target,swap,visible,shrine,background,decorate,drawDock,sequence:(mode,key)=>guide(s,mode,key)};
 }

 const dialogue={
   bay:[['Splash','Last one past the lighthouse is a sea cucumber!'],
        ['Lorelei','Did you see that purple sail go by? It had Nightfeather’s eyes on it!'],
        ['Splash','Then let’s catch it! Run and surf with me. We can rest on the islands.']],
   0:[['Lorelei','We lost them behind the rocks. Look, a bridge!'],
      ['Pip','Why are all the other boats stuck?'],
      ['Splash','No rain. No river. I had to WALK the last bit.'],
      ['Lucky','Psst! Surf through the blue lantern. I’ll raise the dock!'],
      ['Lorelei','Who said that?']],
   1:[['Lucky','Up here! I’m Lucky. Look for the tail with the red tip.'],
      ['Lorelei','There are three hills between your nose and your tail!'],
      ['Lucky','Four if I stretch. Nightfeather tied my rain pearl to the tower.'],
      ['Frost','I can freeze the stream. Pip, can you carry us across the gap?']],
   2:[['Pip','Lucky, was that thunder?'],
      ['Lucky','A sneeze. I’ve got a whole rainstorm stuck in my nose.'],
      ['Pip','Give me a bounce under that pink lantern. I’ll raise the steps!']],
   3:[['King Nightfeather','One little knot, and the rain falls only where I say.'],
      ['Lucky','Three knots. I counted.'],
      ['Lorelei','The lantern follows the knots. Let’s follow it!'],
      ['Splash','Stand in each circle. On gold, I rise, Frost freezes, then Pip bounces!']],
   4:[['Lucky','My pearl! Oh no. I feel a sneeze coming…'],
      ['Lorelei','Then let’s get that rain over the gardens!'],
      ['Lucky','Jump with me! Tap again when your boots glow gold. On five, aim for the garden!']],
   end:[['Lucky','AAAAA-CHOO!'],
        ['Lorelei','It’s raining! Look, the boats are moving again!'],
        ['Splash','Best sneeze I ever surfed.'],
        ['Lucky','Mind if I come along? I can curl up very small.'],
        ['Pip','Your tail’s still down at the dock.']]
 };
 const colors={water:'#51e9ff',ice:'#a6f7ff',bubble:'#ff93d9',luck:'#ffdf63'};
 function task(s){
   if(s.x<0)return 'voyage';
   if(s.x<1430&&s.y<1390)return 'detour';
   if(s.tideAt!=null&&tideAge(s)<1.35)return 'raising';
   if(!s.lit.has('tide'))return 'surf';
   if(!s.lit.has('ice'))return s.x<2630||s.y>1470?'jet':'ice';
   if(!s.lit.has('float'))return s.x<4300?'skate':'float';
   if(!s.lit.has('silk'))return 'lift';
   if(s.lucky)return 'cloud';
   return s.x<7270?'steps':s.x<7670||s.y>790?'jet':s.x<9070?'walk':'shrine';
 }
 function guide(s,mode,key){
   const id=task(s),pick=t=>[labels[t],mode==='touch'?'Tap':({ice:'2',water:'3',bubble:'1',luck:'4'})[t]];
   const action=(word,hold=false)=>[word,mode==='touch'?({Bounce:'Pip',Float:'Pip',Rise:'Rise',Surf:'Surf',Cloud:'Cloud'})[word]:'E',hold];
   const right=key('right'),move=['Run',right,true],cast=['Freeze',key('cast')];
   const chain=(type,steps,at,carry=-1)=>({steps:[pick(type),...steps],at:s.type===type?at+1:0,carry:s.type===type?carry:-1});
   const x=s.x;
   if(s.cleared||s.finish||id==='detour')return {};
   const bat=s.owls.find(o=>o.bat&&o.left&&Math.abs(o.x-s.x)<338&&Math.abs(o.y-s.y+75)<160);
   if(bat){
     const type=s.type==='bubble'?'water':s.type;
     const shot=type==='water'?'Soak':type==='ice'?'Freeze':'Cast';
     const moves=[[shot,key('cast')]];
     if(type!=='water')moves.push(['Again',key('cast')]);
     return {...chain(type,moves,bat.wounded&&moves.length>1?1:0),bat};
   }
   if(id==='voyage')return chain('water',[move,action('Surf'),['Ride',right,true]],s.riding?2:s.vx<42?0:1,1);
   if(id==='surf')return chain('water',[move,action('Surf')],Math.abs(s.vx)<80||x<700?0:1,1);
   if(id==='jet'){
     const pad=!s.lit.has('ice')?2490:7530;
     return chain('water',[['Stop','Circle'],action('Rise'),['Steer',key('right')]],s.jet||s.spent?2:Math.abs(x-pad)>98||Math.abs(s.vx)>=42?0:1);
   }
   if(id==='ice')return chain('ice',[['Walk',key('right')],cast,['Skate',key('right'),true]],x<2940?0:1);
   if(id==='skate')return chain('ice',[['Skate',right,true],['Pip',mode==='touch'?'Tap':'1'],action('Float',true)],0);
   if(id==='float')return chain('bubble',[move,action('Float',true),['Land','Let go']],x<4850?0:x<5720?1:2,x>=4850&&x<5720?1:-1);
   if(id==='steps')return chain('bubble',[['Move',right],action('Bounce'),['Steer',right,true]],s.spent?2:1);
   if(id==='lift')return chain('bubble',[['Line up','Circle'],action('Bounce')],Math.abs(x-6250)>105?0:1);
   if(id==='shrine'){
     const type=['water','ice','bubble'][s.round];
     const o=s.room.targets[1];
     const far=Math.abs(x-o.pad)>79;
     return chain(type,[[far?'Walk':'Stop',far?key(x<o.pad?'right':'left'):'Circle'],['Wait','Gold'],[action('Rise'),cast,action('Bounce')][s.round]],far||!s.ground||!s.round&&Math.abs(s.vx)>=42?0:o.open?2:1);
   }
   if(id==='cloud'){
     const tap=key('jump');
     return chain('luck',[['Jump',tap],['Land','Gold'],['Tap',tap],['Steer',right]],s.streak===5?3:s.gold?2:s.streak?1:0);
   }
   return {};
 }
 function hud(s,mode,key,run){
   showTally(s,s.lucky?'☁ Lucky':s.scene===3?'Knots '+s.round+'/3':'✧ '+s.steps+'/3');
   const x=s.x,btn=k=>'<kbd>'+key(k)+'</kbd>',right=btn('right'),left=btn('left'),power=btn('pip');
   const lead=pos=>x<pos?right:left;
   const taskId=task(s),shrine=run.shrine;
   if(s.type==='water'){
     const button=document.getElementById('pip').childNodes[1],word=Math.abs(s.vx)<42?'Rise':'Surf';
     if(button.textContent!==word)button.textContent=word;
   }
   const pad=!s.lit.has('ice')?2490:7530;
   const hints={
     detour:'',raising:'The blue light is raising the dock!',
     voyage:s.riding?'Ride '+right+' · '+btn('jump')+' for high stars':s.vx<42?'Run '+right+' with Splash':'Tap '+power+' to ride the waves',
     surf:x<700?'Run '+right+' toward the blue lantern':x>1190?left+' for a fresh run-up':Math.abs(s.vx)<42?'Run '+right+' before you surf':'Keep running and tap '+power+' to surf!',
     jet:s.jet||s.spent?'Steer '+right+' to the high ledge':Math.abs(x-pad)>98?lead(pad)+' to the blue circle':'Stop moving, then '+power+' to rise',
     ice:x<2940?right+' to the stream':btn('cast')+' to freeze the stream',
     skate:'Hold '+right+' and skate to the pink circle',
     float:x<4850?right+' to the pink circle':x<5720?'Hold '+right+' and '+power+' to float':'Let go to land',
     steps:'Bounce '+power+' and steer '+right+' up the steps',
     lift:Math.abs(x-6250)>105?lead(6250)+' to the pink circle':power+' to bounce into the lantern',
     walk:btn('jump')+' and '+right+' up to the red pavilion',
     shrine:Math.abs(x-shrine.pad)>79?lead(shrine.pad)+' to the next circle':!s.ground?'Aim for the lantern':!s.round&&Math.abs(s.vx)>=42?'Stop on the circle':!shrine.open?'Wait for the gold ring…':'Now! '+[power+' to rise',btn('cast')+' to freeze',power+' to bounce'][s.round],
     cloud:s.streak===5?'Steer '+right+' to the garden!':s.gold?'Tap '+btn('jump')+' now!':s.streak?'Watch for gold at your feet':x<10360?'Move '+right+' near the edge to start':btn('jump')+' then tap again on gold'
   };
   const seq=guide(s,mode,key);
   s.objective={voyage:'Surf from island to island. Follow the purple sail to Moon Gate.',surf:'Surf through the blue lantern with Splash.',jet:'Stand still on the blue circle and use Splash to rise.',ice:'Use Frost to freeze Bamboo Falls.',skate:'Skate right and call Pip at the pink circle.',float:'Hold Pip’s bounce to float across the gorge.',lift:'Bounce into the pink lantern with Pip.',steps:'Bounce up the steps to reach the blue circle.',walk:'Follow the path to Lucky.',shrine:'Stand in the circle. Use '+(seq.steps?.[0][0]||'magic')+' when the moving lantern turns gold.',cloud:'Jump near the edge. Tap again on each gold landing. Steer right on jump five.'}[taskId];
   if(taskId==='detour')s.objective='Explore the high ledges.';
   if(taskId==='raising')s.objective=hints.raising;
   if(s.cleared)s.objective='The rain is back! Explore with Lucky.';
   const first=seq.steps?.[0],enemy=seq.bat||run.target();
   s.hint=s.cleared&&s.type==='luck'?(s.gold?'Tap '+btn('jump')+' now!':s.streak?'Cloud jump '+s.streak+' of 5':'Jump again on gold to climb higher'):s.cleared||s.finish?'Lucky is free!':s.fall?'Try again from the ledge':s.t<s.until?s.notice:
     enemy?.bat?(s.type==='bubble'?'Bubbles bounce off! Try Splash':s.type==='water'?btn('cast')+' to soak the bat':enemy.wounded?btn('cast')+' once more':btn('cast')+' twice or soak with Splash'):
     first&&seq.at===0?(mode==='touch'?'Tap ':'Pick <kbd>'+first[1]+'</kbd> ')+first[0]:
     enemy?.kind==='scout'?btn('cast')+' to shoo the owl':hints[taskId];
 }
 function music(s){return s.x<=-2080?'undertow':s.lucky?'title':s.x>=9000?'broken-crown':s.x>3400?'lantern-wood':'rain-pearl'}

 function dragon(...args){return drawLucky(...args)}
 // Distant flights drift in lanes behind the buildings. Nearer lamps rise
 // faster, rock on their cords and move farther when the camera pans.
 function festival(c,art,s){
   const density=smooth((s.x+1820)/1540);
   if(!density)return;
   const cell=art.width/4,wrap=(x,n)=>((x%n)+n)%n;
   c.save();
   for(let i=0;i<108;i++){
     const depth=(i+.5)/108,phase=i*2.39996,t=s.t;
     const span=8+depth**3*29;
     const x=wrap(1303*i*.618+55*Math.sin(phase+t*.43)+t*(6+depth*10)-s.camX*(.05+depth*.26),1420)-70;
     const y=wrap(i*397.43-t*(10+depth*30)-s.camY*(.035+depth*.15)+7*Math.sin(t+phase),830)-58;
     const alpha=density*smooth((695-y)/322)*(.38+.47*depth)*(.89+.11*Math.sin(phase+t*2.6));
     if(x<-span||x>1280+span||!alpha)continue;
     c.save();c.translate(x,y);c.rotate(.14*Math.sin(phase+t*.79)-.09);
     c.globalAlpha=alpha;
     const col=i%5<3?0:3;
     c.drawImage(art,col*cell,cell*.31,cell,cell*1.48,-span/2,-span*.71,span,span*1.48);
     c.restore();
   }
   c.restore();
 }
 function background(c,images,s,twinkle){
   const {camX,t}=s;
   const phase=clamp((s.x-2850)/1350,0,1)+clamp((s.x-7450)/1250,0,1);
   if(camX<voyage.harborEnd)voyage.panorama(c,images,s);
   else for(const [i,name] of ['harbor','gorge','peak'].entries()){
     if(i>phase+1||i+1<=phase)continue;
     const img=images[name+'.png'],w=1570,h=w*img.height/img.width;
     const f=clamp((camX-[0,2800,7100][i])/[voyage.harborEnd,4470,3530][i],0,1);
     c.globalAlpha=clamp(phase-i+1,0,1);
     c.drawImage(img,-(w-1280)*f,i===0?-106:-(h-720)*clamp(.48+s.y/4900,0,1),w,h);
   }
   c.globalAlpha=1;
   const g=c.createLinearGradient(0,0,0,720);
   g.addColorStop(0,'#2013344d');g.addColorStop(.35,'#26184509');g.addColorStop(1,'#090f3a94');
   c.fillStyle=g;c.fillRect(0,0,1280,720);
   festival(c,images['lanterns.png'],s);
   for(let j=0;j<57;j++){
     const x=((j*337+t*26-camX*.37)%1340+1340)%1340-30;
     const y=(j*83+t*25+Math.sin(j+t)*13)%740;
     c.globalAlpha=.54+.26*Math.sin(t*3+j);twinkle(x,y,2+j%5,j%2?'#ffdae6':'#fff7b5');
   }
   c.globalAlpha=1;
   if(s.finish||s.cleared){
     c.strokeStyle='#ebfffc9c';c.lineWidth=1.7;c.beginPath();
     for(let j=0;j<117;j++){
       const x=(j*317+t*104)%1290,y=(j*93+t*590)%735;
       c.moveTo(x,y);c.lineTo(x+2,y+13);
     }
     c.stroke();
   }
 }
 function decorate(c,images,s,fx){
   const {see,glow,tag,bubble,ring,ripples,twinkle,sprite}=fx;
   function knot(x,y,r){
     sprite('pavilion',[917,6,535,664],x,y,r*2.45,0,.41);
   }
   const {t,lit}=s,[ford,seal]=s.room.targets;
   const tau=Math.PI*2;
   if(s.camX<0||s.wake)voyage.waves(c,images,s,fx);
   function lamp(x,y,scale,tint,gold=false){
     const drop=78*scale;
     c.save();c.translate(x,y-drop);c.rotate(.055*Math.sin(t*2+x));c.translate(0,drop);c.scale(scale,scale);
     glow(0,0,112,tint,.94);
     if(gold){c.strokeStyle='#fff097';c.lineWidth=6;c.beginPath();c.arc(0,0,69+3*Math.sin(t*7),0,tau);c.stroke()}
     const art=images['lanterns.png'],cell=art.width/4;
     const variant=gold?3:tint===colors.bubble?2:tint==='#ff521b'?0:1;
     const width=112,height=width*art.height/cell;
     c.drawImage(art,variant*cell,0,cell,art.height,-width/2,-height*.48,width,height);
     twinkle(-3,-3,7+4*Math.sin(t*3+x),'#ffffda');
     c.restore();
   }
   function post(x,ground,k,center,scale,color,gold=false){
     const hook=x+460*k,top=ground+4-1530*k;
     c.save();c.fillStyle='#20112b70';c.beginPath();c.ellipse(x,ground+4,k*216,k*37,0,0,tau);c.fill();
     c.drawImage(images['post.png'],x-235*k,ground+4-1874*k,827*k,1902*k);
     c.strokeStyle='#73371e';c.lineWidth=3;c.beginPath();c.moveTo(hook,top-2);c.lineTo(hook,center-scale*72);c.stroke();
     c.restore();
     lamp(hook,center,scale,color,gold);
   }
   for(const {x,y} of s.posts)if(see(x))post(x,y,.14,y-157,.69,'#ff521b');
   const age=tideAge(s);
   for(const gate of curtains)if((!lit.has(gate.key)||gate.key==='tide'&&age<1.45)&&see(gate.x)){
     const {x,y}=gate,opening=gate.key==='tide'?smooth((age-.48)/.97):0;
     c.save();c.globalAlpha=1-opening;
     glow(x,y-170,140,'#62218a');
     for(let j=0;j<21;j++){
       const a=y+220-((j*77+127*t)%1310)-opening*210;
       const v=x+16*Math.cos(j+t*3)+(j%2?1:-1)*opening*(72+j*9);
       glow(v,a,69,'#541078',.86);
       sprite('thunderplume',[605,104,649,378],v,a,66,.48*Math.sin(j+t)+opening*j,.5);
     }
     c.restore();
   }
   if(see(1120)){
     const litUp=smooth(age/.65);
     post(1120-460*.16,1810,.16,1708-74*litUp,1-.22*litUp,colors.water,age>=0);
     if(age<0){
       tag(1120,1580,'Splash',colors.water);
       for(let j=0;j<7;j++)bubble(804+j*42,1750-46*Math.sin(j*.31),7+j,.8);
     }
   }
   if(age>=0&&age<1.65&&see(1120,940)){
     const progress=smooth(age/.68);
     c.save();c.globalAlpha=1-smooth((age-.68)/.42);
     for(let j=0;j<18;j++){
       const f=Math.max(0,progress-j*.016);
       const x=1120+630*f,y=1708-126*Math.sin(Math.PI*f)-19*f;
       glow(x,y,41-j*1.6,'#3bdaff',.55);
       twinkle(x,y+Math.sin(j*4+t*21)*9,15-j*.65,'#fff6bf');
     }
     c.restore();
     for(let j=0;j<42;j++){
       const f=clamp((age-.23-j*.011)/.92,0,1);
       if(!f||f===1)continue;
       const x=1440+(j*157)%600,y=1810+171*(1-dockRise(s))-Math.sin(f*Math.PI)*(35+j%8*11);
       bubble(x,y,4+j%9,Math.sin(Math.PI*f));
     }
   }
   if(ford.left&&see(ford.x,ford.w))ripples(ford,t);
   for(const [x,y] of [[2490,1810],[7530,1060]]){
     if(!see(x))continue;
     glow(x,y-51,86,'#4ee4ff');ring(x,y,t,colors.water);
     for(let j=0;j<10;j++)bubble(x+37*Math.sin(j*124+t),y-(j*63+t*119)%283,4+j*.75,.7);
     tag(x,y-183,'Rise','#75faff');
   }
   if(see(4880,830)){
     ring(4880,1460,t);
     for(let j=1;j<=12;j++)bubble(4880+63*j,1392-Math.sin(Math.PI*j/13)*243,10+3*Math.sin(t*5+j),.86);
   }
   if(see(6250)){
     if(!lit.has('silk'))ring(6250,1450,t);
     post(6250-460*.26,1450,.26,1140,1,colors.bubble,lit.has('silk'));
   }
   if(see(8975,1510)){
     // A taller central bay shares its columns with two lower wings.
     // Keep a uniform scale within each bay. The atlas cloud starts beside
     // the right pillar, so only the eaves use the full width.
     const arch=images['pavilion.png'];
     function bay(x,k){
       c.save();c.translate(x,585);c.scale(k,k);
       c.drawImage(arch,0,0,850,355,-422,-1005,850,355);
       c.drawImage(arch,0,355,783,655,-422,-650,783,655);
       c.restore();
     }
     const centre=9780,tall=.69,side=.54,span=(tall+side)*288;
     bay(centre-span,side);bay(centre+span,side);bay(centre,tall);
   }
   if(see(9090,1500)&&!s.lucky){
     const x=10338,y=325+Math.sin(t*2.7)*21;
     const pad=seal.pad;
     glow(x,y,264,'#5922a8');
     dragon(c,images['lucky-rig.png'],x,y,452,-1,t);
     for(let j=s.round;j<3;j++){
       const endX=x-154+144*j;
       const endY=580;
       const px=x-165,py=y+35;
       c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(endX,y+140,endX,endY);
       for(const [width,tint] of [[9,'#280c47'],[5,'#9a3ec6'],[1.6,'#ffacfc']]){
         c.lineWidth=width;c.strokeStyle=tint;c.stroke();
       }
       glow(endX,endY-30,50,'#8228c7');knot(endX,endY-30,27);
       glow(px,py,36,'#ffe877');twinkle(px,py,14);
     }
     const color=colors[['water','ice','bubble'][s.round]];
     ring(pad,580,t,color);
     c.save();c.lineCap='round';c.beginPath();c.moveTo(pad,161);c.lineTo(seal.x,seal.y-81);
     for(const [w,col] of [[7,'#63223d'],[3,'#f7ae4c']]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
     c.restore();
     lamp(seal.x,seal.y,1.1,color,seal.open);
     if(seal.open)tag(seal.x+92,seal.y+2,'Now!','#fff38c');
     tag(x,y+112,'Lucky  ·  '+(3-s.round)+(s.round===2?' knot':' knots'));
   }
   if(s.lucky&&!s.cleared&&see(11030,430)){
     glow(11090,-95,68,'#ffd14a');twinkle(11090,-95,21+3*Math.sin(t*4),'#fffbe2');
   }
   if(s.cloud)sprite('pavilion',[785,710,750,290],s.x,s.y-8,139,0,0);
   if(s.streak){
     if(s.gold){glow(s.x,s.y-6,92,'#ffb726');ring(s.x,s.y,t,colors.luck)}
     const star=images['charms.png'],u=star.width/4;
     c.save();
     for(let i=0;i<5;i++){
       const x=s.x+(i-2)*23,y=s.y-157+Math.abs(i-2)*3;
       c.globalAlpha=i<s.streak?1:.31;
       if(i<s.streak)glow(x,y,19,'#ffb331',.8);
       c.drawImage(star,3*u,3*u,u,u,x-12,y-12,24,24);
     }
     c.restore();
   }
   if(s.jet){
     for(let j=0;j<38;j++){
       const f=j/38,x=s.x+28*Math.sin(t*5+j*7),y=s.y+f*320;
       glow(x,y,34,'#5bdcff',.66);
       c.fillStyle='#acffffbf';c.beginPath();c.arc(x,y,9+6*Math.sin(j+t),0,tau);c.fill();
     }
   }
 }
 return {title:'The Pearl of Moon Gate',start,hud,music,dialogue,dragon};
})();
if(typeof window!=='undefined')window.moonGate=moonGate;
if(typeof module!=='undefined')module.exports=moonGate;
