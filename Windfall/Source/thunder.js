// The Thunderplume run belongs to the lower tunnel, before Pip's prison.
// Gameplay and rendering share one clock, including pauses and restarts.
window.makeThunder=(s,level,sound,images={})=>{
  const {PI,sin,cos,abs,min,max,hypot,ceil}=Math,turn=2*PI;
  const ledge=level.platforms[5],x=1035,y=ledge.y-211,duration=13;
  const colors=['#68fffc','#73a8ff','#eb79ff','#ffd655','#fffdd2'];
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const jewels=['#00f2ff','#6686ff','#e847ff','#ff5d92','#ffcb32','#58ffbf'];
  const rects=[[48,0,555,620],[605,104,649,378],[18,644,589,575],[638,640,586,553]];
  let targets,shots,trail,bursts;
  const plumeY=()=>y+8*sin(s.t*3);
  function reset(){
    s.thunder=0;s.thunderHits=0;s.thunderReady=true;
    s.thunderCooldown=0;targets=[];shots=[];trail=[];bursts=[];
  }
  function burst(x,y,kind){
    bursts.push({x,y,kind,t:0});
  }
  function smash(x,y,kind=3){
    if(!s.thunder)return;
    s.thunderHits++;s.joy=1;burst(x,y,kind);
    sound(kind===2?'bump':kind===1?'owlHit':'deflect');
  }
  function collect(){
    s.thunder=duration;s.thunderHits=0;s.thunderReady=false;s.joy=1;
    s.moving=true;
    s.thunderCooldown=0;burst(x,plumeY(),0);sound('gem');
    // Lift the masks above the rolling stones, keeping both on the running line.
    const route=[[1141,5],[1337,6],[1487,6],[1766,6],[1942,7],[2090,7],[2266,7],[2485,8],[2590,8]];
    targets=route.map(([px,i],j)=>{
      const kind=j%3===1?1:2;
      const py=level.platforms[i].y-(kind===1?98:45);
      return {x:px,y:py,base:py,kind,clock:.32,age:0};
    });
  }
  function available(){
    return s.thunderReady&&!s.warp&&!s.fall&&!s.iceRealm&&!s.sun&&!s.complete;
  }
  function nearby(){
    return s.ground===ledge||(abs(s.x-x)<278&&abs(s.y-ledge.y)<365);
  }
  function tap(px,py){
    if(available()&&nearby()&&abs(px-x)<=108&&abs(py-plumeY())<=102)collect();
  }
  function touchesFeather(){
    const dx=abs(s.x-x),py=plumeY();
    // A stationary practice start or a feather that recharges underfoot
    // should wait for an action. A single step, jump or tap counts.
    if(s.ground&&abs(s.vx)<.1)return false;
    if(dx<=160&&s.y+32>=py-70&&s.y-145<=py+81)return true;
    if(s.ground!==ledge)return false;
    return dx<=160||s.friend&&abs(s.dx-x)<117&&abs(s.dy-py)<123;
  }
  function hint(){
    if(!nearby()||s.thunder||s.sun||s.iceRealm)return;
    if(s.thunderCooldown>0)return ['', 'Plume returns in '+ceil(s.thunderCooldown)+'…'];
    if(s.thunderReady)return [s.x<=x?'→':'←','Walk to it or tap it!'];
  }
  function step(dt){
    for(const b of bursts)b.t+=dt;
    bursts=bursts.filter(b=>b.t<.56);
    if(!s.thunder||s.warp||s.iceRealm||s.sun){
      s.thunder=0;
      if(targets.length||shots.length||trail.length){targets=[];shots=[];trail=[]}
      if(!s.thunderReady){
        s.thunderCooldown=abs(s.x-x)>750?0:max(0,s.thunderCooldown-dt);
        s.thunderReady=!s.thunderCooldown;
      }
      if(available()&&touchesFeather())collect();
      return;
    }
    s.thunder=s.thunder<=dt+1e-8?0:s.thunder-dt;
    if(!s.thunder){
      s.thunderCooldown=abs(s.x-x)>750?0:4;
      s.thunderReady=!s.thunderCooldown;
      burst(s.x,s.y-54,0);return;
    }
    if(!trail.length||s.t-trail.at(-1).t>.017){
      trail.push({x:s.x,y:s.y-50,t:s.t});
      if(trail.length>17)trail.shift();
    }
    const contact=a=>abs(s.x-a.x)<69&&abs(s.y-62-a.y)<94;
    for(const a of targets){
      a.age+=dt;
      if(a.kind===1){
        a.y=a.base+14*sin(5*a.age+a.x);
        a.clock-=dt;
        if(a.clock<=0&&abs(a.x-s.x)<485&&abs(a.y-s.y)<315){
          const dx=s.x-a.x,dy=s.y-64-a.y,d=max(1,hypot(dx,dy));
          shots.push({x:a.x,y:a.y,vx:dx*245/d,vy:dy*245/d,age:0,kind:3});
          a.clock=1.9;
        }
      }
      if(contact(a)){smash(a.x,a.y,a.kind);a.gone=true}
    }
    targets=targets.filter(a=>!a.gone);
    for(const a of shots){
      a.age+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
      if(contact(a)){smash(a.x,a.y);a.age=2}
    }
    shots=shots.filter(a=>a.age<1.95&&a.x<2660);
  }
  function sprite(c,kind,x,y,w,angle=0){
    const sheet=images['thunderplume.png'];
    if(!sheet)return;
    const [u,v,b,h]=rects[kind];
    c.save();c.translate(x,y);c.rotate(angle);
    if(kind===1){
      // Fold each wing at its root without moving the eyes or beak.
      const flap=motion?.matches?0:sin(s.t*11+x),hinge=192;
      c.scale(w/b,w/b);
      for(const side of [-1,1]){
        const left=side<0?0:b-hinge;
        c.save();c.translate((b/2-hinge)*side,0);
        c.transform(.96+.04*cos(s.t*11+x),side*(.22+.43*flap),0,1,0,0);
        c.drawImage(sheet,u+left,v,hinge,h,side<0?-hinge:0,-h/2,hinge,h);c.restore();
      }
      c.drawImage(sheet,u+hinge-1,v,b-2*hinge+2,h,hinge-b/2-1,-h/2,b-2*hinge+2,h);
    }else c.drawImage(sheet,u,v,b,h,-w/2,-w*h/(2*b),w,w*h/b);
    c.restore();
  }
  function glow(c,x,y,r,tint){
    const q=c.createRadialGradient(x,y,0,x,y,r);
    q.addColorStop(0,tint+'bf');q.addColorStop(.48,tint+'52');q.addColorStop(1,tint+'00');
    c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function spark(c,x,y,r,hue,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.fillStyle=hue;c.beginPath();c.moveTo(0,-1);c.lineTo(.54,0);c.lineTo(0,1);c.lineTo(-.54,0);
    c.closePath();c.fill();c.restore();
  }
  // A pin of warm light nested inside a coloured, four-pointed star.
  function glint(c,x,y,r,hue,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r*.8,r);
    c.fillStyle=hue;c.beginPath();c.moveTo(0,-1);
    for(let i=0;i<4;i++){c.quadraticCurveTo(.1,-.1,1,0);c.rotate(PI/2)}
    c.fill();spark(c,0,0,.51,'#fffddc',0);c.restore();
  }
  function feather(c){
    const t=motion?.matches?0:s.t;
    if(!s.thunder&&abs(s.camX+640-x)<750&&abs(s.camY+360-y)<500){
      const py=plumeY(),ready=s.thunderReady;
      c.save();
      if(ready){
        glow(c,x,py,89+10*sin(t*4),'#ffd56b');
        for(let i=0;i<10;i++){
          const a=t*1.45+i*.628;
          spark(c,x+60*cos(a),py+55*sin(a),4+2*sin(2*a),colors[i%5],a);
        }
        sprite(c,0,x,py,91,.11*sin(3*t));
      }else{
        c.globalAlpha=.32;sprite(c,0,x,py,74);c.globalAlpha=1;
        c.strokeStyle='#b6dcff';c.lineWidth=4;
        c.beginPath();c.arc(x,py,49,-PI/2,turn*(1-s.thunderCooldown/4)-PI/2);c.stroke();
      }
      if(py-s.camY>119&&py-s.camY<510&&nearby()){
        const label=ready?'Thunderplume':'Back in '+ceil(s.thunderCooldown);
        const w=ready?168:121;
        c.translate(x,py+70);
        c.fillStyle='#19133bea';c.strokeStyle=ready?'#ffda67':'#b6dcff';c.lineWidth=2;
        c.beginPath();c.roundRect(-w/2,-17,w,34,15);c.fill();c.stroke();
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=ready?'#fff6ad':'#d5eaff';
        c.font='bold 21px "Segoe UI", sans-serif';c.fillText(label,0,0);
      }
      c.restore();
    }
  }
  function back(c){
    const quiet=motion?.matches,t=quiet?0:s.t;
    debris(c);
    if(!s.thunder)return;
    c.save();
    for(const a of targets.concat(shots)){
      if(abs(a.x-s.camX-640)>715)continue;
      const owl=a.kind===1,orb=a.kind===3;
      const w=(owl?120:orb?48:82)*min(1,a.age*6+.09);
      glow(c,a.x,a.y,w*.86,'#bd54ff');
      sprite(c,a.kind,a.x,a.y,w,orb?t*3:.09*sin(a.x+t*6));
    }
    // Let the wings carry the silhouette. Older sparks drift off her path.
    const fade=min(1,s.thunder/.72);
    if(!quiet)for(const a of trail){
      const u=(s.t-a.t)/.4,seed=Math.round(a.t*120);
      if(seed%2||u<=0||u>=1)continue;
      const distance=hypot(s.x-a.x,s.y-50-a.y);
      if(distance<38)continue;
      c.globalAlpha=.72*fade*sin(PI*u)*min(1,(distance-38)/42);
      glint(c,a.x+13*u*cos(seed),a.y+31*sin(seed)*u+23*u*u,4+4*(1-u),
        jewels[Math.floor(seed/7)%6],.45*sin(seed)+u);
    }
    c.globalAlpha=.38*fade;glow(c,s.x,s.y-54,92,'#ffce44');
    c.restore();
  }
  function front(c){
    feather(c);
  }
  // Fragments pass behind Lorelei to leave her face and landing readable.
  function debris(c){
    for(const b of bursts){
      const u=b.t/.56,fade=(1-u)*(1-u)*(1+2*u),quiet=motion?.matches;
      const release=!b.kind&&!s.thunder,seed=Math.floor(abs(b.x+b.y))%6;
      const tint=jewels[seed],ease=1-(1-u)**3;
      c.save();c.globalAlpha=fade*(quiet?.42:.72);
      glow(c,b.x,b.y,b.kind?68:99,tint);
      if(quiet){
        for(const side of [-1,1])glint(c,b.x+side*41,b.y-14,13,tint,.2);
        c.restore();continue;
      }
      c.globalAlpha=fade;
      if(b.kind===2&&images['thunderplume.png']){
        for(let i=0;i<7;i++){
          const a=i*turn/7;
          c.save();
          c.translate(b.x+(21+134*u)*cos(a),b.y+(21+112*u)*sin(a)-112*u+191*u*u);
          c.rotate(a+(i%2?-1:1)*u*5);
          c.scale(1-u*.69,1-u*.69);
          c.beginPath();c.moveTo(-22,0);c.lineTo(10,-15);c.lineTo(18,4);
          c.lineTo(11,16);c.closePath();c.clip();
          c.drawImage(images['thunderplume.png'],191+122*cos(a),843+108*sin(a),227,177,-22,-17,44,34);
          c.restore();
        }
      }
      // The last few feathers settle gently, unlike the outward pickup fan.
      const count=release?6:!b.kind?7:b.kind===1?4:2;
      for(let i=0;i<count;i++){
        const a=turn*i/count+seed*.7;
        const dx=release?cos(a)*(69+39*u)+17*sin(a+u*4):cos(a)*(18+82*ease);
        const dy=release?-31+sin(a)*48+73*u*u:sin(a)*(19+63*ease)-66*u+89*u*u;
        sprite(c,0,b.x+dx,b.y+dy,(i%2?18:27)*(1-.42*u),a+.7+sin(a+u*5)*.62);
      }
      const stars=release?9:b.kind?13:18;
      for(let i=0;i<stars;i++){
        const a=i*2.4+seed,r=release?60+27*u:13+(48+i*41%60)*ease;
        const dx=cos(a)*r,dy=sin(a)*r*.87+(release?53*u*u:-49*u+74*u*u);
        glint(c,b.x+dx,b.y+dy,(1-u*.6)*(i%3?8:15),jewels[(seed+i)%6],a+u);
      }
      c.restore();
    }
  }
  function hud(c){
    if(!s.thunder)return;
    c.save();c.translate(640,590);
    c.fillStyle='#171331ee';c.strokeStyle='#ffd990';c.lineWidth=1.6;
    c.beginPath();c.roundRect(-187,-24,374,48,16);c.fill();c.stroke();
    sprite(c,0,-160,-1,34);
    c.fillStyle='#f7f3ff';c.font='bold 19px "Segoe UI", sans-serif';c.textBaseline='middle';
    c.textAlign='left';c.fillText('Thunder!',-132,0);
    c.translate(44,0);c.fillText(max(1,ceil(s.thunder-1e-6))+'s',-92,0);
    c.fillStyle='#5a4778';c.beginPath();c.roundRect(-48,-6,116,12,6);c.fill();
    c.fillStyle=s.thunder<3?'#ffb861':'#68fffc';
    c.beginPath();c.roundRect(-48,-6,116*s.thunder/duration,12,6);c.fill();
    c.fillStyle='#ffdf91';c.fillText('× '+s.thunderHits,80,0);
    c.restore();
  }
  return {reset,step,back,front,hud,smash,tap,hint};
};
