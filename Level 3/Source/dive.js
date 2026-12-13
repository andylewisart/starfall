// The pier and the belfry share their horizontal coordinates. Y is depth.
function makeDive(s,sound,burst,say){
 const {room}=s;
 const locks=s.locks=[19940,21150,22360].map((x,i)=>({
   x,y:0,base:[1490,1270,1540][i],phase:i*1.7,rate:1.35+i*.34,
   reach:116-i*14,span:120+24*i,window:1.65-.21*i,hold:5-i,
   open:false,ice:0,retry:0,broken:false
 }));
 const next=()=>locks.find(o=>!o.broken);
 const aligned=o=>Math.abs(s.y-70-o.y)<o.reach;
 function down(){
   if(s.deep||s.finish||s.fall||s.x<18500||!s.ground||s.bells!==2)return;
   s.deep=true;s.scene=4;room.sky='belfry';room.name='Sunken Bells';
   Object.assign(s,{x:18880,y:1220,vx:0,vy:0,ground:null,float:0,air:1,skating:false,
     slip:0,run:0,spent:false,face:1,until:0,thunder:0,jet:0,boost:0,airborne:0});
   sound('splash');
 }
 function freeze(){
   const o=next();
   if(!o||o.ice)return;
   if(o.retry>s.t){o.retry=s.t+.5;return}
   if(o.x-s.x>445){say('Swim closer to the current',.7);return}
   if(!aligned(o)){say('Line up with the center',.6);return}
   s.wand=1;s.aim=0;sound('wand');
   s.bolts.push({x:s.x+24,y:s.y-70,x1:o.x,y1:o.y,t:s.t,d:.17,type:'ice'});
   if(!o.open){o.retry=s.t+.62;say('Wait for gold',.48);sound('pop');return}
   o.ice=o.hold;o.open=false;s.until=0;sound('icebridge');burst(o.x,o.y,'ice');
 }
 function surge(){
   if(s.jet>0||s.boost>0)return;
   s.jet=.49;s.boost=.79;
   s.jetDir=s.type==='bubble'?1:s.face;
   sound(s.type==='water'?'surf':'bounce');
 }
 function swim(dt,dir,vertical){
   const o=next();
   if(o){
     if(o.ice>0){
       o.ice=Math.max(0,o.ice-dt);
       if(!o.ice){say('Try again with Frost',.75);sound('pop')}
     }else{
       o.phase=(o.phase+dt*o.rate)%(2*Math.PI);
       o.y=o.base+o.span*Math.sin(o.phase);
       const open=o.phase>Math.PI/2-o.window/2&&o.phase<Math.PI/2+o.window/2;
       if(open&&!o.open&&o.x-s.x<500)sound('checkpoint');
       o.open=open;
     }
   }
   s.jet=Math.max(0,s.jet-dt);s.boost=Math.max(0,s.boost-dt);
   if(dir)s.face=dir;
   const speed=s.type==='water'?530:340;
   const gain=1-Math.exp(-dt*12);
   s.vx+=((s.jet?s.jetDir*1100:dir*speed)-s.vx)*gain;
   s.vy+=(vertical*speed-s.vy)*gain;
   s.x=Math.max(18640,Math.min(23180,s.x+s.vx*dt));
   s.y=Math.max(1080,Math.min(1870,s.y+s.vy*dt));
   if(s.x<19050&&s.y<=1080&&vertical<0)return true;
   if(o&&s.x>=o.x-118){
     if(o.ice&&aligned(o)&&s.jet&&s.type==='bubble'){
       o.broken=true;s.shattered++;s.until=0;burst(o.x,o.y,'bubble');sound('deflect');
     }else{
       s.x=o.x-118;s.vx=0;
       if(!o.ice&&o.retry<s.t&&s.jet){s.x-=112;s.jet=0;sound('bump')}
     }
   }
   s.trailing=s.vx*s.face/550;s.lift=-s.vy/520;s.gaze=1;s.lean=.2;
   s.stride+=dt*(3+Math.abs(s.vx)*.008);
   s.air=.54+.18*Math.sin(s.stride);s.run=.55;s.gaze=.36;
   s.pipX+=(s.x-s.face*130-s.pipX)*gain;s.pipY+=(s.y-81-s.pipY)*gain;
   s.camX+=(Math.min(21960,Math.max(18200,s.x-456))-s.camX)*(1-Math.exp(-dt*6));
   let viewY=s.x>22400?Math.max(845,Math.min(1090,s.y-380)):s.y-381;
   if(o&&o.x-s.x<690)viewY+=.35*(o.y-315-viewY);
   s.camY+=(viewY-s.camY)*(1-Math.exp(-dt*6));
   if(!o&&!s.cleared&&Math.hypot(s.x-22930,s.y-1430)<178){
     s.finish=s.t;s.vx=s.vy=s.jet=0;sound('waterfree');
   }
 }
 s.shattered=0;s.deep=false;
 return {down,swim,freeze,surge,next,aligned};
}
if(typeof module!=='undefined'&&module.exports)module.exports={makeDive};
