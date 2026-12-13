// Rescue rules. Only the owl's enchantments are targets in Pip's clearing.
window.makeStory=(s,level,sound,say,wandTip)=>{
  const {max,min,abs,sin,cos,hypot,atan2,PI}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(x,b));
  const lerp=(a,b,p)=>a+(b-a)*p;
  const bat=(x,y,range,warden=false)=>({x,y:y-74,home:x,base:y,range,warden,face:-1,
    speed:0,stun:0,float:0,frost:0,squash:0,floor:{kind:'spell',x:x-64,y:y-115,w:128}});
  let shotDelay=0,queue=0;
  function reset(){
    shotDelay=queue=0;
    Object.assign(s,{phase:'seal',unlocked:false,friend:false,crossed:false,practice:false,meeting:false,
      wand:0,aim:0,blasts:[],bolts:[],extraFloors:[],rescue:0,trialTime:0,
      curse:3,orb:null,nextOrb:0,echo:0,pip:{x:2880,y:319},seal:{x:762,y:382},
      bats:[bat(4570,294,145,true),bat(5770,462,132),bat(6710,472,110)],
      stats:{casts:0,returns:0,misses:0,bubbled:0,frozen:0,pushed:0,combo:0}});
  }
  function flash(x,y,type='star'){
    s.blasts.push({x,y,type,q:0});
  }
  function shoot(){
    if(s.complete||s.fall)return;
    queue=.17;
  }
  function cancel(){queue=0}
  function target(){
    if(s.phase==='seal')return s.seal;
    if(s.phase==='duel')return s.orb&&!s.orb.returning?s.orb:null;
    let best=null,d=760;
    if(s.friend)for(const b of s.bats){
      if(!s.practice&&!b.warden||b.warden&&s.unlocked)continue;
      const score=hypot(b.x-s.x,b.y-s.y+68)+((b.x-s.x)*s.face<0?110:0);
      if(score<d){best=b;d=score}
    }
    return best;
  }
  function cast(dir){
    const mark=target();
    if(mark&&!dir&&abs(mark.x-s.x)>32)s.face=mark.x<s.x?-1:1;
    const dx=mark?(mark.x-s.x)*s.face:360,dy=mark?mark.y-s.y+69:-15;
    const type=s.friend?s.type:'star';
    s.aim=clamp(atan2(dy,max(20,dx)),-1.14,.83);
    s.wand=1;
    const start=wandTip?wandTip(s):{x:s.x+s.face*54,y:s.y-70};
    const angle=mark?atan2(mark.y-start.y,mark.x-start.x):s.face>0?-.05:PI+.05;
    s.bolts.push({...start,mark,type,angle,life:.96});
    s.moving=true;s.stats.casts++;queue=0;shotDelay=.26;
    sound('wand');
  }
  function hitBat(b,bolt){
    const {type}=bolt;
    const side=cos(bolt.angle)>=0?1:-1;
    b.squash=1;
    if(type==='bubble'){
      if(!b.float)s.stats.bubbled++;
      b.float=6;b.frost=0;b.speed=0;sound('bounce');
      if(b.warden&&!s.unlocked){
        s.unlocked=true;s.joy=1;
        say('A bubble lift!  Keep going →',2.1);
      }
    }else if(type==='ice'){
      if(!b.frost)s.stats.frozen++;
      b.frost=9;b.float=0;b.speed=0;sound('ice');
      say('Hop on the ice!',1.75);
    }else if(type==='water'){
      s.stats.pushed++;b.stun=1.6;b.float=0;
      b.speed=side*(b.frost?680:540);sound('surf');
      if(b.frost){s.stats.combo++;say('Ice slide!',1.9)}
    }
  }
  function hit(shot,b){
    flash(b.x,b.y,shot.type);
    if(b===s.seal){
      if(s.phase!=='seal')return;
      s.phase='trail';s.echo=1;s.joy=1;sound('gem');
    }else if(b===s.orb){
      if(b.returning)return;
      b.returning=true;b.homeX=b.x;b.homeY=b.y;b.age=0;
      s.joy=1;sound('bounce');
    }else if(b.warden!==undefined)hitBat(b,shot);
  }
  function projectiles(dt,dir){
    s.wand=max(0,s.wand-dt*2.86);shotDelay=max(0,shotDelay-dt);
    if(queue>0&&!shotDelay)cast(dir);
    queue=max(0,queue-dt);
    for(const b of s.bolts){
      b.life-=dt;
      const m=b.mark,dist=dt*1110;
      if(m&&((m===s.seal&&s.phase!=='seal')||m.returning)){b.mark=null;b.life=.035;continue}
      if(m){
        b.angle=atan2(m.y-b.y,m.x-b.x);
        if(hypot(m.x-b.x,m.y-b.y)<dist+22){hit(b,m);b.life=0;continue}
      }
      b.x+=cos(b.angle)*dist;b.y+=sin(b.angle)*dist;
      if(!m&&s.orb&&!s.orb.returning&&hypot(b.x-s.orb.x,b.y-s.orb.y)<66){
        hit(b,s.orb);b.life=0;
      }
    }
    s.bolts=s.bolts.filter(b=>b.life>0);
    for(const f of s.blasts)f.q+=dt*1.78;
    s.blasts=s.blasts.filter(f=>f.q<1);
  }
  function duel(dt,repel){
    s.trialTime+=dt;s.nextOrb-=dt;
    if(!s.orb&&s.nextOrb<=0){
      s.orb={x:s.pip.x-73,y:s.pip.y-13,age:0,returning:false};
      sound('warning');
    }
    const a=s.orb;
    if(!a)return;
    a.age+=dt;
    if(!a.returning){
      const t=clamp(a.age/2.7);
      a.x=lerp(2807,1930,t);a.y=lerp(305,433,clamp(t*2))+53*sin(t*PI*2.6+s.curse);
      if(a.age>.45&&abs(a.x-s.x)<46&&abs(a.y-(s.y-60))<75&&!s.bolts.some(b=>b.mark===a)){
        flash(a.x,a.y,'bubble');repel(s.x+10);s.stats.misses++;s.orb=null;s.nextOrb=.6;
      }else if(t>=1){s.orb=null;s.nextOrb=.4}
      return;
    }
    const t=clamp(a.age/.57),dest=s.feathers[s.curse-1];
    a.x=lerp(a.homeX,dest.x,t);a.y=lerp(a.homeY,dest.y,t)-sin(t*PI)*107;
    if(t>=1){
      flash(dest.x,dest.y);s.curse--;s.stats.returns++;s.orb=null;s.nextOrb=.51;
      s.echo=1;sound('gem');
      if(!s.curse){
        s.phase='free';s.bolts=[];s.joy=1;sound('win');
        s.fx.push({kind:'win',x:s.pip.x,y:s.pip.y,age:0,life:1.6});
      }
    }
  }
  function rescue(dt){
    s.rescue+=dt;
    // Pip flies free, turns back and comes to Lorelei by choice.
    const t=clamp(s.rescue/2.18),f=clamp((t-.30)/.7),g=f*f*(3-2*f);
    s.pip.x=lerp(2880,s.x+145,g)+95*sin(PI*t);
    s.pip.y=lerp(319,s.y-158,g)-153*sin(t*PI);
    if(t>=1&&s.ground){
      s.friend=true;s.type='bubble';s.phase='pip';s.meeting=true;s.joy=1;
      s.dx=s.pip.x;s.dy=s.pip.y;s.dface=-1;s.swap=0;
      flash(s.dx,s.dy,'bubble');say('Pip joined you!',2.2);
    }
  }
  function enemies(dt,repel,launch){
    s.extraFloors=[];
    for(const b of s.bats){
      if(b.warden&&s.unlocked&&!b.float)continue;
      const oldX=b.x,oldY=b.floor.y;
      for(const k of ['float','frost','stun','squash'])b[k]=max(0,b[k]-dt*(k==='squash'?4:1));
      if(b.speed){
        b.x+=b.speed*dt;b.speed*=Math.exp(-(b.frost?1.15:1.88)*dt);
        if(abs(b.speed)<20)b.speed=0;
        const p=b.warden?level.platforms[3]:level.platforms[b.home<6200?4:5];
        const stop=clamp(b.x,p.x+69,p.x+p.w-69);
        if(stop!==b.x){b.x=stop;b.speed=0}
      }else if(!b.stun&&!b.frost&&!b.float){
        if(b.x>b.home+b.range)b.face=-1;if(b.x<b.home-b.range)b.face=1;
        b.x+=b.face*92*dt;
      }
      const rise=b.float?min(1,(6-b.float)*2.3):0;
      b.y=b.base-74+(b.frost?0:sin(3.8*s.t+b.home)*9)-rise*82;
      if(b.frost||b.float){
        b.floor.x=b.x-64;b.floor.y=b.y-(b.float?55:44);
        if(s.ground===b.floor){
          s.x+=b.x-oldX;s.y+=b.floor.y-oldY;
        }
        s.extraFloors.push(b.floor);continue;
      }
      if(b.stun||abs(s.x-b.x)>55||s.y<b.y-34||s.y-111>b.y+33)continue;
      if(s.vy>0&&s.y<b.y-3||s.dash>.08){
        b.stun=2;b.squash=1;s.joy=1;if(s.dash<.08)launch(715);
        sound('bounce');
      }else if(!s.invuln){b.stun=.5;repel(b.x)}
    }
  }
  function step(dt,dir,repel,launch){
    s.echo=max(0,s.echo-dt*1.6);
    if(s.phase==='trail'&&s.x>=2070){
      s.phase='duel';s.nextOrb=.83;s.hintTime=0;
    }
    if(!s.friend&&s.phase!=='free'){
      s.pip.y=316+sin(s.t*3.4)*13;
      s.feathers=[[-93,-44],[0,-113],[93,-44]].map(([x,y],i)=>({
        x:s.pip.x+x+7*sin(s.t*2+i),y:s.pip.y+y+5*cos(s.t*3+i)}));
    }
    if(s.phase==='duel')duel(dt,repel);
    if(s.phase==='free')rescue(dt);
    if(s.friend){
      if(s.x>3290&&s.x<3682&&s.ground===level.platforms[2])s.safe={p:s.ground,x:3420,y:508};
      if(s.x>3840&&!s.crossed&&s.ground===level.platforms[3]){
        s.crossed=true;s.hintTime=0;
      }
      if(s.x>5070&&s.unlocked&&!s.practice){
        s.practice=true;s.phase='field';sound('save');say('Dragon playground!  Try all three',3);
      }
    }
    projectiles(dt,dir);
    if(s.friend)enemies(dt,repel,launch);
  }
  return {reset,step,shoot,cancel};
};
