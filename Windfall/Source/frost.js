// Three shadow feathers anchor Frost's crystal shell.
// The chapter owns all targets, wand collisions and the flight to Lorelei.
window.makeFrost=(c,images,actors,night,{glow,star})=>{
  const {sin,cos,PI,min,max}=Math,tau=2*PI;
  const unit=v=>max(0,min(1,v));
  function ease(v){const n=unit(v);return n*n*(3-2*n)}
  const glint=new Path2D('M0 -1 Q.06 -.12 .72 0 Q.06 .1 0 1 Q-.06 .12 -.72 0 Q-.06 -.1 0 -1');
  const heart=new Path2D('M0 9 C-2 6 -13 0 -9 -6 Q-5 -12 0 -6 Q5 -12 9 -6 C13 0 2 6 0 9Z');
  const spoke=new Path2D('M0 0V-1 M-.25 -.87L0 -.64 .25 -.87 M-.18 -.55L0 -.39 .18 -.55');
  function sparkle(x,y,r,a=0,col='#f5fcff'){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.fillStyle=col;c.fill(glint);c.restore();
  }
  function snow(x,y,r,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.lineWidth=.105;c.strokeStyle='#e7ffff';c.lineCap='round';
    for(let i=0;i<6;i++){c.rotate(PI/3);c.stroke(spoke)}
    c.restore();
  }
  const facet=new Path2D('M-28 -101 L0 -125 28 -101 23 -85 0 -98 -23 -85Z');
  const edge=new Path2D('M-28 -101L0 -125 28 -101');
  const core=new Path2D('M-28 -101L0 -125 0 -98Z');
  const tip=new Path2D('M0 -125 L28 -101 11 -106Z');
  const centers=[-1.36,0,1.36];
  let origin,lastCount=3,changedAt=-1,shard,phaseOffset=0;
  function crystal(count,t,age){
    const open=ease(age/.9),pulse=.5+.5*sin(3.9*t);
    const strength=count/3;
    c.save();c.globalAlpha*=1-ease(age/.64);
    glow(0,0,192,'#9547ef',.54*strength);
    glow(0,0,165,'#67e4ff',.31+(1-strength)*.25);
    const glass=c.createRadialGradient(-9,-15,22,0,0,110);
    glass.addColorStop(0,'#131d59d9');glass.addColorStop(.7,'#392681dd');
    glass.addColorStop(.94,'#7153c49f');glass.addColorStop(1,'#a8dcff33');
    c.beginPath();c.arc(0,0,104,0,tau);c.fillStyle=glass;c.fill();
    c.lineWidth=2;c.strokeStyle='#a3bef1';c.stroke();
    c.restore();
    // Twelve bevelled ice panes open outward, catching the light in sequence.
    for(let i=0;i<12;i++){
      const a=i*PI/6,v=.5+.5*sin(4.7*t+2.4*i);
      const delay=age>0?(i%3)*.04:0,progress=ease((age-delay)/.83);
      c.save();c.globalAlpha*=1-ease((age-.16)/.68);
      c.rotate(a);c.translate(0,-progress*(91+37*v));
      c.translate(0,-106);c.rotate(progress*(i%2?1:-1)*1.7);
      c.scale(1-.7*progress,1-.65*progress);c.translate(0,106);
      const g=c.createLinearGradient(-25,-105,25,-93);
      g.addColorStop(0,'#8056d8');g.addColorStop(.54,'#bfebff');g.addColorStop(1,'#5953b2');
      c.fillStyle=g;c.fill(facet);c.strokeStyle='#abdeff';c.lineWidth=1.15;c.stroke(facet);
      c.fillStyle='#2a4187b3';c.fill(core);c.fillStyle='#f6fdff';c.fill(tip);
      c.lineWidth=1.9;c.strokeStyle='#dcfaff';c.stroke(edge);
      sparkle(0,-124,1+v*v*7,a*.23);
      if(i%2===0)snow(0,-108,8.5,t*.23);
      c.restore();
    }
    c.save();c.globalAlpha*=1-open;
    c.rotate(t*.27);c.strokeStyle='#cdfaffc4';c.lineWidth=1.25;
    c.setLineDash([2,7,37,11]);c.beginPath();c.arc(0,0,111+pulse*2+open*53,0,tau);c.stroke();
    c.restore();
  }
  function feather(f,i,t){
    const a=centers[i],x=origin.x+95*sin(a),y=origin.y-95*cos(a);
    const bend=8*sin(5*t+i);
    const path=new Path2D();path.moveTo(x,y);
    path.quadraticCurveTo((x+f.x)/2+bend,(y+f.y)/2-bend,f.x,f.y);
    c.strokeStyle='#391263';c.lineWidth=11;c.stroke(path);
    c.strokeStyle='#cf79ff';c.lineWidth=5;c.stroke(path);
    c.strokeStyle='#fff2fb';c.lineWidth=2;c.stroke(path);
    glow(f.x,f.y,51,'#c042fd',.54);
    night.feather(f.x,f.y,82,t,i===1?0:(i-1)*.58);
  }
  function captive(s){
    if(s.frostFriend||!s.frostPet)return;
    const {t,frostPet:pet,frostCount:count,flap=t*12}=s,age=count?0:s.thaw||0;
    if(changedAt>t){lastCount=3;changedAt=-1;shard=null}
    if(count||!origin)origin={x:pet.x,y:pet.y-13};
    if(count!==lastCount){
      // Keep the last position of a released feather as Frost begins to fly.
      shard=count<lastCount?s.frostFeathers[count]:null;
      if(shard)shard={x:shard.x,y:shard.y};
      if(!count){
        // Match the companion's wingbeat by the end of the flight.
        const delta=t*5.3-flap;
        phaseOffset=Math.atan2(sin(delta),cos(delta));
      }
      lastCount=count;changedAt=t;
    }
    const free=ease(age/.43),flight=ease(age/1.45),perk=1-ease((t-changedAt)/.48);
    c.save();c.translate(origin.x,origin.y);
    if(age<.91)crystal(count,t,age);
    c.restore();
    for(let i=0;i<count;i++)feather(s.frostFeathers[i],i,t);
    const warmth=count?0:sin(PI*unit(age/1.45));
    const size=1+.65*(1-flight);
    const tremble=sin(t*31)*(.68*count+.97*perk);
    c.save();c.translate(pet.x+tremble,pet.y-9*perk+3*sin(t*4.2)*(1-free));
    glow(0,-16,110*size,'#79deff',.13+.2*warmth);
    c.scale(size,size);
    actors.dragon({type:'ice',dx:0,dy:0,t,dface:-1,
      huddle:(1-free)*(.28+.2*count)*(1-.5*perk),
      flap:count?t*5.3:flap+phaseOffset*(1-flight),joy:.82*warmth+.17*perk,
      chat:.6*warmth,mouth:1,puff:.07*(1-free)*(.5+.5*sin(t*6))});
    c.restore();
  }
  function front(s){
    if(s.frostFriend||!origin||!s.frostPet)return;
    const {t,frostPet:pet}=s,age=s.frostCount?0:s.thaw||0;
    if(shard&&t>=changedAt&&t-changedAt<.55){
      const u=(t-changedAt)/.55;
      c.save();c.globalAlpha*=1-u*u;
      for(let i=0;i<9;i++){
        const a=i*tau/9,r=7+u*(34+18*cos(13*i));
        sparkle(shard.x+r*cos(a),shard.y+r*sin(a)+12*u*u,8*(1-u)+1,a+t);
      }
      c.restore();
    }
    if(!age)return;
    const u=unit(age/1.45),arc=sin(u*PI);
    c.save();
    // The curse thaws to snow rather than covering Frost's face with a flash.
    c.globalAlpha*=1-ease((u-.51)/.47);
    for(let i=0;i<26;i++){
      const a=tau*i/26+u*.82,r=82+u*(80+56*sin(31*i));
      const x=origin.x+cos(a)*r,y=origin.y+sin(a)*r+u*u*87;
      const k=.54+.46*cos(9*t+2*i);
      if(i%3)sparkle(x,y,2+7*k,a);else snow(x,y,6+6*k,a);
    }
    c.restore();
    // A single heart floats up when Frost opens his wings.
    if(arc>.03){
      c.save();c.translate(pet.x+61,max((s.camY??-Infinity)+104,pet.y-84-27*u));
      c.rotate(.09*sin(t*6));c.scale(1.68*arc,1.68*arc);
      glow(0,0,28,'#ff8bda',.69);
      c.lineWidth=2.4;c.strokeStyle='#71316b';c.stroke(heart);
      c.fillStyle='#ff85bd';c.fill(heart);c.strokeStyle='#ffebda';c.lineWidth=1.15;c.stroke(heart);
      sparkle(-5,-4,2.9);c.restore();
    }
    if(u>.18&&u<.92){
      const scale=sin(PI*(u-.18)/.74);
      star(pet.x-52,pet.y-54,.49*scale,t*.47);
      star(pet.x+64,pet.y-15,.34*scale,-t*.52);
    }
  }
  return {captive,front};
};
