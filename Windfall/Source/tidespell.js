// Tideheart. The chapter owns the feather targets and the path to Lorelei.
// The shell, the companions and their celebration follow the simulation clock.
window.makeTideSpell=(c,images,actors,night,{glow,star})=>{
  const {sin,cos,PI,min,max,atan2}=Math,tau=PI*2;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const unit=u=>min(1,max(0,u)),ease=u=>unit(u)**2*(3-2*unit(u));
  const mix=(a,b,u)=>a+(b-a)*u;
  const flash=new Path2D('M0 -1 Q.08 -.1 .77 0 Q.08 .1 0 1 Q-.08 .1 -.77 0 Q-.08 -.1 0 -1');
  const drop=new Path2D('M0 -1.28 C.09 -.77 .81 -.18 .72 .36 C.56 1.24 -.56 1.24 -.72 .36 C-.81 -.18 -.09 -.77 0 -1.28');
  const heart=new Path2D('M0 11 C-24 -5 -7 -18 0 -8 C7 -18 24 -5 0 11Z');
  const shell=new Path2D('M0 -124 C-27 -99 -105 -67 -105 6 C-105 128 105 128 105 6 C105 -67 27 -99 0 -124Z');
  const shine=new Path2D('M-91 20 C-105 -24 -72 -72 -35 -86 Q-88 -44 -91 20 M34 81 Q76 62 90 21 Q87 70 34 81');
  const jewel=new Path2D('M0 -19 C-3 -26 -18 -36 0 -47 C18 -36 3 -26 0 -19Z');
  const scroll=new Path2D('M0 -48 C37 -46 35 -12 14 -17 C7 -19 12 -30 18 -25 C25 -21 20 -40 0 -43Z');
  const hues=['#ff8bc7','#54ffdc','#abc6ff'];
  function gradient(y1,y2,...colors){
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((h,i)=>g.addColorStop(i/(colors.length-1),h));
    return g;
  }
  function glint(x,y,r,angle=0,hue='#fffbe4'){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    c.fillStyle=hue;c.fill(flash);c.restore();
  }
  function bead(x,y,r,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.fillStyle=gradient(-1,1,'#d4fff9','#0997cb','#52fbea');c.fill(drop);
    c.strokeStyle='#d5fff8';c.lineWidth=.12;c.stroke(drop);
    glint(-.27,-.16,.32);c.restore();
  }
  function prison(t,age,count,still){
    const drain=ease(age/.81),pulse=still?0:sin(3.4*t);
    c.save();c.globalAlpha*=1-drain;
    glow(0,0,202,'#8435ed',.2+.11*count);
    glow(0,0,166,'#11ffe2',.42-.08*count);
    c.scale(1+.015*pulse+drain*.33,1-.018*pulse+drain*.23);
    const water=c.createRadialGradient(-9,-7,34,0,0,113);
    water.addColorStop(0,'#17467bd6');water.addColorStop(.6,'#372279ef');
    water.addColorStop(.88,'#2068a8de');water.addColorStop(1,'#7efde8ae');
    c.fillStyle=water;c.fill(shell);
    c.lineWidth=4;c.strokeStyle=gradient(-123,101,'#eb82ff','#9b78ff','#77ffef','#f3edff');c.stroke(shell);
    c.fillStyle='#e6fffcde';c.fill(shine);
    c.save();c.clip(shell);
    for(let i=0;i<14;i++){
      const q=(i*.37+t*(still?0:.14+.03*(i%3)))%1;
      const x=sin(i*17)*96+6*cos(q*tau),y=100-q*212,r=2+i%4;
      c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle='#c4f9ffb8';c.lineWidth=.8;c.stroke();
      glint(x-r*.4,y-r*.64,r*.63);
    }
    c.restore();
    // Rolling sea foam follows the lower curve of the droplet.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(0,pulse*3);
      c.beginPath();c.moveTo(-5,96);
      c.bezierCurveTo(75,104,79,41,111,47);
      c.bezierCurveTo(128,51,121,71,109,65);
      c.bezierCurveTo(96,59,100,83,73,96);
      c.quadraticCurveTo(40,112,-5,96);
      c.fillStyle=gradient(46,105,'#c1fefb','#1ac6dc','#4846b5');c.fill();
      c.strokeStyle='#bafffe';c.lineWidth=1.6;c.stroke();
      for(let i=0;i<4;i++)bead(75+10*i,39-i*5+5*sin(t*3+i),2+i*.79,.72);
      glint(83,80+pulse*4,6+pulse*3);
      c.restore();
    }
    c.restore();
  }
  let origin,broken,lastCount=3,changedAt=-1,wingOffset=0;
  function anchor(f,i,t){
    const a=atan2(f.y-origin.y,f.x-origin.x);
    const x=origin.x+76*cos(a),y=origin.y+76*sin(a);
    c.save();c.lineCap='round';c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+f.x)/2-9*sin(a+t*4),(y+f.y)/2+10*cos(a+t*4),f.x,f.y);
    for(const [color,width] of [['#341060',12],['#ae47eb',7],['#ffe2ff',1.7]]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    glow(f.x,f.y,59,'#9c28fb',.81);night.feather(f.x,f.y,84,t,(i-1)*.56);
    c.restore();
  }
  function captive(s){
    if(!s.waterRealm||s.waterFriend||!s.waterPet)return;
    const {t,waterPet:pet,waterCount:count,flap=t*12}=s,age=count?0:s.waterThaw||0;
    const still=motion.matches;
    if(t<changedAt||count>lastCount){lastCount=3;changedAt=-1;broken=null}
    if(count||!origin)origin={x:pet.x,y:pet.y-12};
    if(count<lastCount){
      broken={...s.waterFeathers[count]};changedAt=t;lastCount=count;
      if(!count)wingOffset=atan2(sin(5*t-flap),cos(5*t-flap));
    }
    c.save();c.translate(origin.x,origin.y);
    if(age<.82)prison(t,age,count,still);
    c.restore();
    for(let i=0;i<count;i++)anchor(s.waterFeathers[i],i,t);
    const relief=ease(age/.41),join=ease(age/1.45),hope=1-ease((t-changedAt)/.52);
    const arc=sin(PI*unit(age/1.45)),size=1+.63*(1-join);
    const roll=still?0:.065*sin(t*4)*(1-relief)+.13*sin(2*PI*join);
    c.save();c.translate(pet.x,pet.y+(!still?4*sin(t*3.1)*(1-relief)-8*hope:0));
    c.scale(size,size);c.rotate(roll);
    glow(0,-13,93,'#50ffe4',.2+.2*arc);
    actors.dragon({type:'water',dx:0,dy:0,t,dface:-1,
      huddle:(1-relief)*(.25+count*.2)*(1-.68*hope),
      flap:count?5*t:flap+wingOffset*(1-join),
      joy:.86*arc+.33*hope,chat:.52*arc,puff:.054*(1-relief)*(1+sin(t*5))});
    c.restore();
  }
  function front(s){
    if(!s.waterRealm||s.waterFriend||!origin||!s.waterPet)return;
    const {t,waterPet:pet,waterThaw:age}=s;
    if(broken&&t-changedAt<.54){
      const q=unit((t-changedAt)/.54);
      for(let i=0;i<9;i++){
        const a=tau*i/9,r=6+q*(30+15*sin(i*47));
        glint(broken.x+cos(a)*r,broken.y+sin(a)*r-20*q,9*(1-q),q+i);
      }
    }
    if(!age)return;
    const u=unit(age/1.45),arc=sin(PI*u),q=unit(age/.96);
    if(q<1){
      c.save();c.globalAlpha*=1-ease((q-.4)/.6);
      for(let i=0;i<26;i++){
        const a=tau*i/26,r=88+q*(75+36*cos(i*73));
        const x=origin.x+r*cos(a),y=origin.y+r*sin(a)-130*q+204*q*q;
        if(i%2)glint(x,y,4+4*cos(i+t*7),a);
        else bead(x,y,4+i%5,a+PI*.5+q);
      }
      c.restore();
    }
    if(arc>.03){
      c.save();c.translate(pet.x+70,max(s.camY+108,pet.y-92-31*u));c.scale(1.48*arc,1.48*arc);
      glow(0,0,33,'#ff8ec8',.65);c.fillStyle=gradient(-12,11,'#ffd9d6','#ff658f','#ab267c');
      c.fill(heart);c.lineWidth=1.4;c.strokeStyle='#fffbd2';c.stroke(heart);
      glint(-5,-6,3);c.restore();
    }
  }
  function crest(x,y,k,t){
    c.save();c.translate(x,y);c.scale(k,k);
    glow(0,0,85,'#ffbe35',.47);
    for(let i=0;i<3;i++){
      c.save();c.rotate((i-1)*tau/3);
      const gold=gradient(-47,-13,'#fffddd','#f2a022','#fff1a4','#b25629');
      c.fillStyle=gold;c.strokeStyle='#774260';c.lineWidth=1;
      for(const d of [1,-1]){
        c.save();c.scale(d,1);c.stroke(scroll);c.fill(scroll);c.restore();
      }
      c.fillStyle=gradient(-45,-20,'#ffffdf',hues[i],'#7265cc');c.fill(jewel);
      c.lineWidth=2.4;c.strokeStyle=gold;c.stroke(jewel);
      glint(0,-37,4+2*sin(t*4+i));c.restore();
    }
    star(0,0,1.14,.11*sin(4*t));c.restore();
  }
  const friends=['bubble','water','ice'];
  function celebrate(s){
    if(!s.trio)return;
    const age=s.trio,t=s.t,still=motion.matches;
    const cx=min(s.camX+1000,max(s.camX+280,s.x)),cy=max(s.camY+398,s.y);
    const arrive=ease(age/.81),leave=ease((age-3.55)/.75),show=arrive*(1-leave);
    const beat=still?0:sin(4*t),centerY=cy-178+4*beat;
    const shine=ease((age-.7)/.48)*(1-ease((age-3.22)/.46));
    if(shine>0){
      // Three drops of light meet beneath Splash and blossom into a star.
      for(let i=0;i<3;i++){
        const a=(i-1)*tau/3;
        for(let j=0;j<6;j++){
          const q=(age*.7+j/6)%1,r=44+q*93;
          const d=a+.19*sin(q*tau+i);
          glint(cx+r*sin(d),centerY-r*cos(d),shine*(1-q)*8,d,hues[i]);
        }
      }
      crest(cx,centerY,.87*shine*(1+.04*beat),t);
    }
    for(let i=0;i<friends.length;i++){
      // Pip usually finishes on Lorelei's right. The visiting dragons
      // sweep in from outside the formation, clear of her active friend.
      const type=friends[i],active=type===s.type,side=1-i;
      const appear=active?show:ease((age-.19-.075*i)/.64)*(1-ease((age-3.3)/.61));
      if(!active&&!appear)continue;
      const hop=still?0:sin((age-.1*i)*5.2)*9;
      const dx=cx+side*(185+7*beat),dy=cy-(side?169:270)+hop;
      const x=mix(active?s.dx:cx+side*250,dx,appear);
      const y=mix(active?s.dy:cy-(side?131:231),dy,appear)-(still?0:sin(appear*PI)*26);
      const size=(active?1+.38*appear:.55+.83*appear)*(side?1:1-.08*appear);
      c.save();c.globalAlpha*=active?1:appear;
      c.translate(x,y);c.scale(size,size);
      glow(0,-9,92,hues[i],.29*show);
      if(!still)c.rotate(.095*show*sin(age*4.8+i*2));
      actors.dragon({dx:0,dy:0,dface:active&&show<.24?s.dface:side?-side:-1,
        type,t:t+.67*i*appear,flap:s.flap+appear*(1.9*i+.49*beat),
        chat:.42*show,joy:mix(active?s.joy:0,.92,show),mouth:1,
        puff:mix(active?s.puff:0,.04+.04*beat,show),blow:active?s.blow*(1-show):0});
      c.restore();
    }
  }
  return {captive,front,celebrate};
};
