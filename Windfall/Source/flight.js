// Rookery duel. The owl's actual crossing of Lorelei's position determines
// the dodge. Only the spell earned by that dodge can reach his crown.
window.makeNightfeather=(s,level,sound,flash,wandTip)=>{
  const {abs,cos,hypot,min,max,sin,PI}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const ease=x=>x*x*(3-2*x);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const roof=level.platforms[21],floor=roof.y,mid=roof.x+roof.w/2;
  const sideX=side=>mid+side*254;
  const sweepWidth=roof.w+86;
  const profiles=[
    {watch:1.32,sweep:1.72,clear:34,wait:.60,flight:1.12,window:1.80,reach:360,rest:1.12},
    {watch:1.03,sweep:1.42,clear:65,wait:.53,flight:.89,window:1.08,reach:268,rest:.91},
    {watch:.82,sweep:1.17,clear:92,wait:.46,flight:.69,window:.63,reach:209,rest:.78}
  ];
  let k;
  function reset(){
    k=s.king={x:4960,y:310,side:1,face:-1,phase:'idle',age:0,active:false,pass:0,
      charge:0,open:0,hit:0,dive:0,bank:0,warn:0,trail:[],orb:null,inReach:false};
  }
  function phase(name,duration){
    k.phase=name;k.age=0;k.length=duration;k.fromX=k.x;k.fromY=k.y;
    k.progress=0;k.inReach=false;k.jumpNow=false;
  }
  function prepare(second=false){
    // Changing difficulty never shortens an attack that is already in flight.
    k.rules=profiles[s.difficulty]||profiles[0];
    const n=3-s.crown;
    k.pass=second?2:1;
    if(!second)k.side=s.x<mid?1:-1;
    k.face=-k.side;k.dodged=false;k.crossed=false;
    k.sweepTime=k.rules.sweep*(1-.055*n);
    phase('watch',k.rules.watch+(second?.18:n===1?.48:0));
  }
  function glide(x,y,lift=0){
    const p=k.progress;
    k.x=lerp(k.fromX,x,ease(p));k.y=lerp(k.fromY,y,ease(p))-lift*sin(PI*p);
  }
  function miss(){
    k.orb=null;k.side=s.x<mid?1:-1;
    phase('retry',k.rules.rest);
  }
  function cross(repel){
    k.crossed=true;
    if(!s.ground&&s.y<=floor-k.rules.clear){
      k.dodged=true;s.joy=.7;
      flash(s.x,s.y,'star');
    }else{
      // Send the player back toward the roof, never off its edge.
      repel(s.x+(s.x<mid?-1:1));flash(s.x,s.y-53,'bubble');
    }
  }
  function shoot(){
    const a=k.orb;
    if(k.phase!=='open'||!k.inReach||!a)return false;
    s.wand=1;s.casts++;s.moving=true;
    s.face=a.x<s.x?-1:1;
    s.aim=clamp(Math.atan2(a.y-s.y+69,abs(a.x-s.x)),-1.14,.83);
    k.tip=wandTip(s);
    a.sx=a.x;a.sy=a.y;
    s.returns++;s.joy=1;flash(a.x,a.y,'star');sound('deflect');
    phase('return',.54);
    return true;
  }
  function strike(){
    const a=k.orb;
    flash(a.x,a.y,'star');flash(k.x,k.y,'bubble');sound(s.crown===1?'banish':'crownHit');
    k.orb=null;k.hit=1;s.joy=1;
    s.crown--;
    if(s.crown===0){
      s.gates[2].active=s.gates[3].active=true;s.shots=[];s.banish=.001;
      phase('gone',1);k.active=false;
    }else phase('hit',1.08);
  }
  function step(dt,repel){
    const t=s.t,previousX=k.x;
    k.age+=dt;
    k.hit=max(0,k.hit-dt*1.32);
    k.trail=k.trail.filter(p=>t-p.t<.32);
    if(!s.crown)return;
    if(k.active&&(s.x<roof.x-65||s.y>floor+92||s.fall)){
      reset();
    }
    if(!k.active){
      k.x=4900+112*cos(t*1.18);k.y=303+46*sin(t*2.36);
      if(!(s.friend&&s.moving&&s.ground===roof&&s.x>=roof.x+8))return;
      k.active=true;
      prepare();
    }
    const p=k.progress=clamp(k.age/k.length),end=p>=1;
    const r=k.rules,stage=3-s.crown,orb=k.orb;
    const hover=sideX(k.side)+k.side*29*sin(t*2.45);
    const height=297+18*cos(t*3.2);
    let dive=0,charge=0,open=0,warn=0;
    switch(k.phase){
      case 'watch': {
        // On the second seal he circles higher before committing.
        const feint=stage===1?sin(PI*p)**2:0;
        glide(sideX(k.side)+k.side*32,266,34);
        k.x-=k.side*feint*220;k.y+=feint*52;
        warn=clamp(.2+p*1.35);charge=p*.87;
        if(end)phase('sweep',k.sweepTime);
        break;
      }
      case 'sweep': {
        // Accelerate into the lane before sweeping its full width.
        const u=clamp((p-.14)/.86);
        const launch=ease(clamp(p/.14));
        k.x=lerp(k.fromX,mid+k.side*sweepWidth*(.5-u),launch);
        k.y=lerp(k.fromY,floor-62,launch)-8*sin(u*PI);
        dive=1;warn=.85;
        if(!k.crossed&&p>=.14&&(k.x-s.x)*k.side<=0)cross(repel);
        if(end){
          if(!k.dodged)miss();
          else if(s.crown===1&&k.pass===1){k.side*=-1;prepare(true)}
          else{
            k.side=s.x<mid?1:-1;
            phase('gather',.98-stage*.07);
          }
        }
        break;
      }
      case 'gather':
        glide(hover,height,107);charge=p;
        if(end){
          k.orb={x:k.x,y:k.y,sx:k.x,sy:k.y};
          phase('approach',r.flight);
        }
        break;
      case 'approach': {
        k.x=hover;k.y=height;charge=.93;
        // Slow down near the wand. The final destination stays put.
        if(p<.68){
          orb.tx=clamp(s.x+(k.x>s.x?111:-111),roof.x+40,roof.x+roof.w-40);
          orb.ty=floor-92;
        }
        const arc=stage===1?96:stage===2?130:45;
        orb.x=lerp(orb.sx,orb.tx,1-(1-p)**2);
        orb.y=lerp(orb.sy,orb.ty,ease(p))-arc*sin(PI*p);
        if(end){
          phase('open',r.window);
          k.inReach=hypot(s.x-orb.x,s.y-65-orb.y)<r.reach;
          sound('crownOpen');
        }
        break;
      }
      case 'open':
        k.x=hover;k.y=height;open=1;
        orb.y=orb.ty-9*sin(k.age*6);
        k.inReach=hypot(s.x-orb.x,s.y-65-orb.y)<r.reach;
        if(end){
          flash(orb.x,orb.y,'bubble');
          if(hypot(s.x-orb.x,s.y-65-orb.y)<144)repel(s.x+(s.x<mid?-1:1));
          miss();
        }
        break;
      case 'return':
        k.x=hover;k.y=height;open=1;
        orb.x=lerp(orb.sx,k.x+k.face*21,p);
        orb.y=lerp(orb.sy,k.y-67,p)-60*sin(PI*p);
        if(end)strike();
        break;
      case 'hit':
        k.x=k.fromX+k.side*71*sin(PI*p);k.y=k.fromY-49*sin(PI*p)+21*sin(PI*3*p);
        if(end)prepare();
        break;
      case 'retry':
        glide(hover,height,106);
        if(end)prepare();
        break;
    }
    if(k.phase==='watch'||k.phase==='sweep'){
      const eta=k.sweepTime*(.14+.86*(.5-k.side*(s.x-mid)/sweepWidth));
      k.until=eta+(k.phase==='watch'?k.length-k.age:-k.age);
      const now=!k.crossed&&k.until<=r.wait;
      if(now&&!k.jumpNow)sound('swoop');
      k.jumpNow=now;
    }
    if(k.phase!=='watch'&&k.phase!=='sweep')k.face=k.x>s.x?-1:1;
    k.bank=lerp(k.bank,clamp((k.x-previousX)/(dt*600),-1,1),dt*9);
    for(const [key,value] of Object.entries({dive,charge,open,warn})){
      k[key]=lerp(k[key],value,dt*(key==='open'?24:13));
    }
    if(!k.trail.length||t-k.trail.at(-1).t>.024)k.trail.push({x:k.x,y:k.y,t});
  }
  return {reset,step,shoot};
};
