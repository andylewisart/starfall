// The two gates in each pair share an unlock. Only a deliberate press moves the player.
window.makeStory=(s,level,sound,say,wandTip,winter,thunder,tide)=>{
  const {sin,abs,cos,hypot,atan2,min,max,PI}=Math;
  const clamp=(v,a=0,b=1)=>max(a,min(v,b));
  let delay,queue;
  const sentry=(x,y)=>({x,y,charge:0,stun:0,face:-1,clock:0});
  const duel=makeNightfeather(s,level,sound,flash,wandTip);
  function reset(){
    delay=queue=0;
    const gates=[[0,1540,1,'Old Windmill'],[8,3320,0,'Flooded Ruins'],
      [0,835,3,'Old Windmill'],[21,4640,2,'The Rookery'],
      [8,2940,5,'Flooded Ruins'],[22,6220,4,'Sunspire'],
      [24,7300,7,'Sunspire'],[17,2180,6,'Skybridge'],
      [9,3865,9,'Flooded Ruins'],[25,10200,8,'Ice Kingdom'],
      [28,14820,11,'Ice Kingdom'],[10,4330,10,'East Spire'],
      [28,14565,13,'Ice Kingdom'],[34,16120,12,'Tideheart'],[38,19950,1,'Tideheart']].map(([p,x,to,name],i)=>({
        p,x,y:level.platforms[p].y,to,name,hue:i<2?'blue':i<4?'amber':i<8?'sun':i<10?'falls':i<12?'blue':i===14?'amber':'sun',active:false
      }));
    Object.assign(s,{gates,visited:new Set([0]),trips:0,friend:false,meeting:false,finished:false,victory:false,
      doubles:0,wand:0,aim:0,blasts:[],bolts:[],shots:[],rescue:0,returns:0,casts:0,
      kingVisible:false,banish:0,crown:3,curse:3,pip:{x:2780,y:2390},feathers:[{},{},{}],
      owls:[sentry(1660,2520),sentry(3100,2600),sentry(2885,585)]});
    duel.reset();
    winter.reset();thunder.reset();tide.reset();
  }
  function gate(){return s.gates.find(g=>g.active&&s.ground?.i===g.p&&
    (g.p===9||g.p===38||g.p===28&&g.to===13&&s.x<14685||abs(g.x-s.x)<100))}
  function canDrop(){
    return !s.sun&&!s.iceRealm&&!s.waterRealm&&s.ground&&!level.walls.some(w=>w.y===s.y&&s.x>w.x-20&&s.x<w.x+w.w+20)&&
      level.platforms.some(p=>(p.i<29||s.fallsFrozen)&&p.y>s.y+6&&p.y<s.y+925&&s.x>p.x+14&&s.x<p.x+p.w-14);
  }
  function flash(x,y,type='star'){s.blasts.push({x,y,type,q:0})}
  function shoot(){
    if(s.complete||s.fall||s.warp)return;
    // Only a new press can turn the gold spell. Old bolts can't trigger it.
    if(duel.shoot()){queue=0;delay=.24;return}
    // A ready press can sound immediately. Several presses before a tick
    // still reserve only one bolt. A buffered press waits for the cooldown.
    if(!delay&&!queue)sound('wand');
    queue=.18;
  }
  function cancel(){queue=0}
  const near=(b,r)=>hypot(b.x-s.x,b.y-s.y+65)<r;
  function cast(dir){
    const incoming=s.shots.find(b=>!b.returned&&near(b,790));
    const feather=s.curse>0&&near(s.pip,660)?s.feathers[s.curse-1]:null;
    const statue=s.owls.find(o=>!o.stun&&near(o,500));
    const mark=incoming||winter.target()||tide.target()||feather||(statue?{x:statue.x,y:statue.y-96,statue}:null);
    if(mark&&!dir&&abs(mark.x-s.x)>32)s.face=mark.x<s.x?-1:1;
    s.aim=mark?clamp(atan2(mark.y-s.y+69,max(20,(mark.x-s.x)*s.face)),-1.14,.83):-.08;
    s.wand=1;
    const start=wandTip(s),angle=mark?atan2(mark.y-start.y,mark.x-start.x):s.face>0?-.08:PI+.08;
    s.bolts.push({...start,mark,type:s.friend?s.type:'star',angle,life:.88});
    s.moving=true;queue=0;delay=.24;s.casts++;
  }
  function breakCurse(){
    const f=s.feathers[--s.curse];
    flash(f.x,f.y);sound('gem');
    if(!s.curse){s.rescue=.001;s.shots=[];s.owls[1].stun=9;flash(s.pip.x,s.pip.y,'bubble');sound('rescue')}
  }
  function reflect(a){
    if(a.returned)return;
    a.returned=true;a.life=2.45;s.returns++;s.joy=1;
    flash(a.x,a.y);sound('deflect');
  }
  function hit(b,mark){
    if(mark.source){reflect(mark);return}
    if(mark.statue){
      mark.statue.stun=3.35;mark.statue.clock=0;flash(mark.x,mark.y,b.type);sound('owlHit');return;
    }
    if(s.curse&&mark===s.feathers[s.curse-1])breakCurse();
    else if(s.waterRealm)tide.hit(mark);
    else winter.hit(mark);
  }
  function fire(dt,dir){
    const cooling=delay>0;
    s.wand=max(0,s.wand-dt*2.86);delay=max(0,delay-dt);
    if(queue>0&&!delay){
      if(cooling)sound('wand');
      cast(dir);
    }
    queue=max(0,queue-dt);
    for(const b of s.bolts){
      b.life-=dt;const m=b.mark,dist=dt*1160;
      if(m){
        if(m.returned||m.source&&m.life<=0){b.life=0;continue}
        b.angle=atan2(m.y-b.y,m.x-b.x);
        if(hypot(m.x-b.x,m.y-b.y)<dist+26){hit(b,m);b.life=0;continue}
      }
      b.x+=cos(b.angle)*dist;b.y+=sin(b.angle)*dist;
      const nearShot=s.shots.find(a=>!a.returned&&hypot(a.x-b.x,a.y-b.y)<68);
      if(nearShot){reflect(nearShot);b.life=0}
    }
    s.bolts=s.bolts.filter(b=>b.life>0);
    for(const f of s.blasts)f.q+=dt*1.84;
    s.blasts=s.blasts.filter(f=>f.q<1);
  }
  function sentries(dt,repel){
    // Give the player time to read the feather hint at the practice start.
    // An owl shot must not knock an idle Lorelei into the pickup.
    if(!s.moving&&s.ground?.i===5)return;
    for(const o of s.owls){
      o.stun=max(0,o.stun-dt);o.face=o.x>s.x?-1:1;
      if(s.thunder>0&&o===s.owls[0]&&o.stun<1&&abs(o.x-s.x)<88&&abs(o.y-s.y)<165){
        o.stun=10;thunder.smash(o.x,o.y-90);
      }
      const inRange=abs(s.x-o.x)<695&&abs(s.y-o.y)<255&&!(o===s.owls[1]&&!s.curse);
      if(!inRange||o.stun||s.shots.some(a=>a.source===o)){o.clock=o.charge=0;continue}
      const early=o.clock<.35;
      o.clock+=dt;o.charge=clamp((o.clock-.29)/.95);
      if(early&&o.clock>=.35)sound('owlCharge');
      if(o.clock>=1.24){
        const x=o.x,y=o.y-98,angle=atan2(s.y-65-y,s.x-x);
        s.shots.push({x,y,vx:cos(angle)*260,vy:sin(angle)*260,life:3.5,
          source:o,returned:false,age:0});o.clock=o.charge=0;sound('owlShot');
      }
    }
    for(const a of s.shots){
      a.age+=dt;a.life-=dt;const o=a.source;
      if(s.thunder>0&&near(a,119)){a.life=0;thunder.smash(a.x,a.y);continue}
      if(a.returned){
        const tx=o.x,ty=o.y-95;
        const angle=atan2(ty-a.y,tx-a.x);
        a.vx=cos(angle)*855;a.vy=sin(angle)*855;
        if(hypot(tx-a.x,ty-a.y)<42){
          a.life=0;flash(tx,ty);sound('owlHit');
          o.stun=6;
          if(o===s.owls[1]&&s.curse)breakCurse();
          continue;
        }
      }else if(a.age>.24&&abs(a.x-s.x)<40&&abs(a.y-s.y+58)<69&&
        !s.bolts.some(b=>b.mark===a)){
        flash(a.x,a.y,'bubble');a.life=0;repel(a.x);continue;
      }
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      if(!a.returned&&a.life<=0&&near(a,680)){
        flash(a.x,a.y,'bubble');sound('miss');
      }
    }
    s.shots=s.shots.filter(a=>a.life>0);
  }
  function step(dt,dir,repel){
    winter.step(dt);
    tide.step(dt);
    thunder.step(dt);
    if(!s.friend){
      const p=s.pip;
      if(s.curse){
        p.y=2390+10*sin(s.t*3);
        s.feathers.forEach((f,i)=>{
          f.x=p.x+104*(i-1)+7*sin(i+s.t*2);
          f.y=p.y-(i===1?127:48)+5*cos(i+s.t*3);
        });
      }else{
        s.rescue+=dt;
        const f=clamp(s.rescue/1.48),q=f*f*(3-2*f);
        p.x=2780+(s.x+120-2780)*q;p.y=2390+(s.y-2550)*q-115*sin(PI*f);
        if(f===1&&s.ground){
          s.friend=s.meeting=s.wing=true;s.joy=1;s.dx=p.x;s.dy=p.y;
          for(const i of [0,1,4,5,8,9])s.gates[i].active=true;
          sound('unlock');
          say('Double jump unlocked!   Jump twice',3.25);
        }
      }
    }
    fire(dt,dir);sentries(dt,repel);duel.step(dt,repel);
    if(!s.crown&&!s.finished){
      s.banish+=dt;
      if(s.banish>1.1&&s.ground)s.victory=true;
    }
  }
  return {reset,step,shoot,cancel,canDrop,gate};
};
