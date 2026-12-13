// The Sky Crown. Pip's large, pushable pearl lives independently of the
// short-lived bounce spells, so a detour through a gate never erases it.
window.makePearl=(s,level,sound,images)=>{
  'use strict';
  const {sin,cos,PI,min,max,abs}=Math,tau=2*PI;
  const hall=level.platforms[25],perch=level.platforms[33];
  const floor=hall.y,mark=10840,socket=hall.x+hall.w-80,top=floor-106;
  // A full Pip run still carries over 600 through a held jump. Running
  // without ice reaches only 505, so the long bounce still requires speed.
  const launchSpeed=590;
  const clamp=q=>max(0,min(1,q));
  let launch,award,trail,lastGlint;
  function reset(){
    s.pearlBubble=null;s.pearlPlaced=s.pearlPrize=false;
    launch=award=null;trail=[];lastGlint=-1;
  }
  function canPlace(){
    return s.iceRealm&&s.frostFriend&&!s.pearlPrize&&!s.pearlBubble&&
      !s.warp&&!s.fall&&s.type==='bubble'&&s.ground===hall&&abs(s.x-mark)<=148;
  }
  function place(){
    if(!canPlace())return false;
    const x=max(mark,s.x+86);
    s.pearlBubble={x,y:floor-53,born:s.t,roll:0};
    s.pearlPlaced=true;s.cast=1;s.joy=.8;s.moving=true;
    sound('pop');
    return true;
  }
  function step(dt){
    const b=s.pearlBubble;
    if(b&&s.iceRealm&&s.ground===hall&&s.vx>0&&s.x<b.x&&s.x+86>b.x){
      // Roll up to the socket. A player can always walk past or return
      // through the pearl without nudging it back out of position.
      const next=min(socket,s.x+86);
      if(next===socket&&b.x<socket){b.seated=s.t;sound('gem')}
      b.roll+=(next-b.x)/59;b.x=next;
    }
    if(launch&&s.t-launch.time>2.2)launch=null;
    if(award&&s.t-award>3)award=null;
    while(trail.length&&s.t-trail[0].t>.48)trail.shift();
    if((s.pearlPrize||launch?.fast)&&!s.warp&&!s.fall&&abs(s.vx)+abs(s.vy)>105&&s.t-lastGlint>.029){
      lastGlint=s.t;
      trail.push({x:s.x-18*s.face,y:s.y-66+14*sin(s.t*28),t:s.t});
    }
  }
  function bounce(oldX,oldY){
    const b=s.pearlBubble;
    if(!b||!s.iceRealm||s.vy<=0||s.y<top)return 0;
    // A short tap can catch the rounded near edge. Keep the bottom half
    // passable so ordinary steps, side pushes and landing beside it are safe.
    const span=clamp((top-oldY)/max(.001,s.y-oldY));
    const x=oldX+(s.x-oldX)*span;
    const lip=oldY>top&&oldY<=b.y&&oldX<b.x-86&&s.x>=b.x-86;
    if(!lip&&(oldY>top||abs(x-b.x)>96))return 0;
    // The slide animation fades on takeoff, but the real horizontal
    // momentum lasts through the jump. Ordinary running tops out at 505.
    const fast=s.vx>=launchSpeed;
    if(fast)s.vx=min(1010,max(946,s.vx+240));
    launch={x:b.x,y:b.y,time:s.t,fast};
    s.pearlBubble=null;s.y=max(oldY,top);s.joy=1;s.burst=1;
    sound('bounce');
    return fast?1930:948;
  }
  function land(){
    if(s.ground!==perch||!s.pearlPlaced||s.pearlPrize)return;
    s.pearlPrize=true;award=s.t;s.joy=1;
    sound('unlock');
  }
  function hint(touch){
    if(!s.iceRealm||!s.frostFriend||s.warp||s.fall)return;
    if(award)return ['','You won the Sky Crown!'];
    if(s.pearlPrize)return s.ground===perch?['←','Drop onto the frozen lake']:undefined;
    const swap=touch?'Swap':'Q',b=s.pearlBubble;
    if(!b){
      if(launch?.fast&&!s.ground)return ['→','Hold right for the crown!'];
      if(canPlace())return [touch?'Place':'B','Place a big bubble'];
      if(s.ground===hall&&abs(s.x-mark)<=148&&s.type==='ice'&&s.lakeFrozen&&abs(s.vx)<85)
        return [swap,'Pip’s secret bubble'];
      return;
    }
    if(!s.ground&&s.vx>=launchSpeed&&s.x>10650&&s.x<b.x+95)return ['→','Hold right for the crown!'];
    if(s.ground!==hall)return;
    if(b.x<socket)return s.x>b.x?['←','Get behind the bubble']:['→','Push it to the gold ring'];
    const slick=s.frostPatches.some(p=>p.i===hall.i&&p.x<10730&&p.x+p.w>=10825);
    if(!slick&&s.type!=='ice')return [swap,'Call Frost to make ice'];
    if(s.vx>=launchSpeed&&s.x>=10630&&s.x<11020)return [touch?'Jump':'W / ↑','Jump at the pink stars!'];
    if(s.x>11020&&s.vx>300)return;
    if(s.x>10660&&(!slick||s.vx<310))return ['←','Back up to the snowflake'];
    if(!slick)return [touch?'Freeze':'E','Freeze the run-up'];
    return ['→','Skate to the pink stars'];
  }

  function gradient(c,x,y,u,v,...stops){
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  function halo(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function ellipse(c,x,y,w,h,fill,line,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  function glint(c,x,y,r,color){
    c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x+r*.11,y-r*.1,x+r*.73,y);
    c.quadraticCurveTo(x+r*.11,y+r*.1,x,y+r);
    c.quadraticCurveTo(x-r*.11,y+r*.1,x-r*.73,y);
    c.quadraticCurveTo(x-r*.11,y-r*.1,x,y-r);
    c.fillStyle=color;c.fill();
  }
  function crown(c,x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';
    const gold=gradient(c,-22,-20,12,20,'#ffeca0','#fffddd','#ffc93b','#c46024','#fff993');
    const gem=gradient(c,-3,-7,4,8,'#ffffff','#7ffaff','#3ba0ef','#813cba');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let k=0;k<3;k++){
        c.beginPath();c.moveTo(16,10);c.quadraticCurveTo(32,10,43-k*4,-15+k*10);
        c.quadraticCurveTo(29,-6+k*8,16,-3+k*4);c.closePath();
        c.fillStyle=gradient(c,24,-11+k*8,37,4+k*5,'#fffedc','#f6fbff','#74dcff','#8987e7');c.fill();
        c.strokeStyle='#76539a';c.lineWidth=.9;c.stroke();
      }
      c.restore();
    }
    c.beginPath();c.moveTo(-21,13);c.lineTo(-27,-16);
    c.quadraticCurveTo(-9,7,0,-24);c.quadraticCurveTo(9,7,27,-16);
    c.lineTo(21,13);c.quadraticCurveTo(0,20,-21,13);c.closePath();
    c.strokeStyle='#6b364f';c.lineWidth=3;c.stroke();c.fillStyle=gold;c.fill();
    c.beginPath();c.moveTo(-21,8);c.quadraticCurveTo(0,14,21,8);
    c.strokeStyle='#aa4b27';c.lineWidth=3;c.stroke();c.strokeStyle='#fffba2';c.lineWidth=1.2;c.stroke();
    for(const n of [-1,0,1])ellipse(c,n*26,n?-15:-23,3.5,3.5,'#fffabb','#c57726',1.4);
    c.rotate(PI/4);c.fillStyle=gem;c.fillRect(-7,-7,14,14);c.strokeStyle='#fffacd';c.lineWidth=2;c.strokeRect(-7,-7,14,14);
    c.restore();
  }
  function ring(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(1,.22);
    halo(c,0,0,r*1.4,color+'ae');
    ellipse(c,0,0,r,r,null,color,6);ellipse(c,0,0,r-8,r-8,null,'#ffffedf0',2);
    c.restore();
  }
  function soap(c,b){
    const t=s.t,q=clamp((t-b.born)*4),pop=1-(1-q)**3+.15*sin(q*PI);
    const squish=.032*sin(4*t+b.roll)+.1*max(0,1-(t-(b.seated??-1))*4);
    ring(c,b.x,floor,48,'#ef9bfd');
    c.save();c.translate(b.x,floor-(floor-b.y)*pop);
    c.scale(max(.01,pop)*(1+squish),max(.01,pop)*(1-squish));
    halo(c,0,0,98,'#ff88ffad');
    const g=c.createRadialGradient(0,-2,12,0,0,60);
    g.addColorStop(0,'#8659d958');g.addColorStop(.56,'#ab65e37d');
    g.addColorStop(.8,'#ffb2de8b');g.addColorStop(.94,'#6ceaffd1');g.addColorStop(1,'#fff8edad');
    const rim=gradient(c,-44,-39,33,53,'#fffbe6','#ffb6e6','#f375ed','#f6fcff','#6cffff','#ffbfd8');
    ellipse(c,0,0,61,53,g,rim,4.5);ellipse(c,0,0,58,50,null,'#ffffffad',1.3);
    c.beginPath();c.ellipse(-1,-1,51,44,-.15,3.77,4.68);
    c.strokeStyle='#fffdf4';c.lineWidth=6;c.lineCap='round';c.stroke();
    c.beginPath();c.ellipse(0,0,53,45,0,.54,1.74);
    c.strokeStyle='#fff2bdcd';c.lineWidth=3;c.stroke();
    crown(c,0,3+sin(3*t)*3,.71);
    for(let i=0;i<5;i++){
      const a=b.roll+t*.68+tau*i/5;
      ellipse(c,49*cos(a),43*sin(a),2+i%3,2+i%3,'#fff9ff96','#ffffff',1);
    }
    glint(c,40,-36,10+3*sin(5*t),'#fff');
    c.restore();
  }
  function signs(c,b){
    const t=s.t;
    if(!b){
      ring(c,mark,floor,47,'#ff9aec');
      const y=floor-45+4*sin(3*t);
      halo(c,mark,y,53,'#b132dfa6');
      ellipse(c,mark,y,23,22,'#cd7fd985','#fff3fe',2);
      crown(c,mark,y+2,.43);
      glint(c,mark-16,y-17,8,'#fff');
      return;
    }
    ring(c,socket,floor,69,'#ffce57');
    if(b.x<socket){
      for(let i=0;i<3;i++){
        const x=socket-95-i*42+sin(6*t)*5;
        if(x<b.x+85)continue;
        c.beginPath();c.moveTo(x-10,floor-44);c.lineTo(x+1,floor-34);c.lineTo(x-10,floor-24);
        c.strokeStyle='#ffe192';c.lineWidth=5;c.lineJoin=c.lineCap='round';c.stroke();
      }
    }else{
      const x=10540,y=floor-42+sin(t*3)*3;
      halo(c,x,y,60,'#48dfffa6');
      c.save();c.translate(x,y);c.strokeStyle='#edffff';c.lineWidth=3;c.lineCap='round';
      for(let i=0;i<6;i++){
        c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-24);
        c.moveTo(-7,-17);c.lineTo(0,-11);c.lineTo(7,-17);c.stroke();
      }
      c.restore();
      ring(c,x,floor,46,'#97efff');
      for(let i=-1;i<=1;i++){
        const xx=mark+30+i*43,yy=floor-39+9*abs(i)+3*sin(4*t+i);
        halo(c,xx,yy,39,'#ff36a7ca');glint(c,xx,yy,i?14:24,'#ffa1e1');
        glint(c,xx,yy,i?9:16,'#fffce7');
      }
    }
    soap(c,b);
  }
  function shelf(c){
    const {x,y,w}=perch,k=w/742,center=x+w/2,t=s.t,sheet=images['ice-terrain.png'];
    c.save();c.translate(x,y);c.scale(k,k);
    c.drawImage(sheet,14,344,361,190,0,-13,361,190);
    c.drawImage(sheet,1142,344,381,190,361,-13,381,190);
    c.fillStyle=gradient(c,0,0,742,0,'#ffd28300','#fff3b3','#ffdc77','#fff3b3','#ffd28300');
    c.fillRect(0,-1,742,4);
    c.restore();
    ring(c,center,y,85,'#ffc64a');
    if(!s.pearlPrize){
      const h=y-86+sin(3*t)*8;
      halo(c,center,h,128,'#fb9c1bcf');halo(c,center,h,70,'#fff8a3');
      crown(c,center,h,1.4);
      for(let i=0;i<12;i++){
        const a=i*tau/12+t*.54;
        glint(c,center+84*cos(a),h+56*sin(a),6+3*cos(t*4+i*14),'#fff9aa');
      }
    }
  }
  function back(c){
    if(!s.iceRealm||!s.frostFriend)return;
    c.save();
    if(s.pearlPlaced&&s.camX+1280>=perch.x&&s.camY<perch.y+142)shelf(c);
    if(!s.pearlPrize&&s.camX<socket+116&&s.camY+720>floor-190)signs(c,s.pearlBubble);
    c.restore();
  }
  function front(c){
    if(!s.pearlPrize&&!launch&&!trail.length)return;
    c.save();
    for(const p of trail){
      const q=clamp((s.t-p.t)/.48),y=p.y-q*22;
      halo(c,p.x,y,15*(1-q),'#ffc44792');
      glint(c,p.x,y,7*(1-q),sin(p.t*67)>0?'#fff5ae':'#fff');
    }
    if(launch&&s.iceRealm){
      const q=clamp((s.t-launch.time)/.66);
      if(q<1){
        c.save();c.globalAlpha*=1-q*q;
        for(let i=0;i<24;i++){
          const a=tau*i/24,r=45+q*(88+51*sin(i*27));
          const x=launch.x+cos(a)*r,y=launch.y+sin(a)*r-q*(114-67*q);
          if(i%3)glint(c,x,y,6+4*sin(i*8),i%2?'#fffac1':'#ffaee6');
          else ellipse(c,x,y,7,7,'#fb8ce67a','#fffdeb',1.8);
        }
        c.restore();
      }
    }
    if(award){
      const q=clamp((s.t-award)/.55),u=1-(1-q)**3;
      const x=(perch.x+perch.w/2)*(1-u)+(s.x+4*s.face)*u;
      const y=(perch.y-86)*(1-u)+(s.y-148)*u-85*sin(u*PI);
      const fade=clamp(3-(s.t-award)*1.5);
      if(fade>0){
        c.globalAlpha*=fade;halo(c,x,y,76,'#ffd74fbb');crown(c,x,y,1.4-.77*u);
      }
    }
    c.restore();
  }
  reset();
  return {reset,step,back,front,hint,place,canPlace,bounce,land};
};
