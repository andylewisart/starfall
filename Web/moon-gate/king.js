// King Nightfeather's visits. First his call and a rising wind, then his shape far off in the sky. Then he passes over, low, looking
// for fires and for her. Under a roof, a tree or a rock he does not see her. In the open he does, and his wings blow everything out.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),CROSS=8.2;
// next: seconds until he comes by himself. every: rest between visits. off: never by himself (for tests).
const K=G.K={t:-1,warn:6.5,every:80,next:150,n:0,why:'',flap:0,beat:0,x:0,y:0,dive:0,seen:0,hid:0,got:false,H:null,off:true,stall:null,end:null};
const calm=()=>G.woken||K.why==='last'||K.why==='first';
G.shade=(x,y)=>{const k=U.uK.value;if(k.w<.05||y<-4.5)return 0;if(G.woken){const w=G.mural.wk.value;if(Math.hypot(x-w.x,y-w.y)<w.z-1)return 0;}const a=(x-k.x)/k.z,b=(y-k.y)/k.z;return Math.abs(a)<.40&&Math.abs(b)<.30?k.w*(1-sstep(.22,.40,Math.abs(a))):0;};
// why: 'time', 'heard' (a kettle sang), 'smoke' (he saw a fire), 'last' (the ending: nothing can happen to her any more).
G.callKing=(x,why='time',warn=6.5)=>{if(K.t>=0)return false;Object.assign(K,{t:0,warn,why,cry:0,dive:0,seen:0,hid:0,got:false,H:null});K.n++;if(why!=='last'&&why!=='first'&&!G.woken)G.say('coming');return true;};

// ---- Signs for what helps: a roof to hide under, a bubble for the fire, an arrow when the roof is out of sight ------------------------
const paint=f=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,256,256);q.lineJoin=q.lineCap='round';f(q);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
const grad=(q,x0,y0,x1,y1,...s)=>{const g=q.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>g.addColorStop(i/(s.length-1),c));return g;};
const roofPic=()=>paint(q=>{const r=q.createRadialGradient(128,168,4,128,168,78);r.addColorStop(0,'#ffd27a');r.addColorStop(.45,'#c8701c');r.addColorStop(1,'#000');q.fillStyle=r;q.beginPath();q.moveTo(66,132);q.lineTo(128,84);q.lineTo(190,132);q.lineTo(190,206);q.lineTo(66,206);q.fill();
  q.strokeStyle=grad(q,0,120,0,210,'#d9863a','#7a3d14');q.lineWidth=13;q.beginPath();q.moveTo(66,136);q.lineTo(66,204);q.moveTo(190,136);q.lineTo(190,204);q.stroke();
  q.strokeStyle=grad(q,40,50,210,150,'#ffffff','#bcd8ff','#7fa8ea');q.lineWidth=25;q.beginPath();q.moveTo(42,134);q.lineTo(128,64);q.lineTo(214,134);q.stroke();q.strokeStyle='#ffffff';q.lineWidth=6;q.beginPath();q.moveTo(48,122);q.lineTo(124,60);q.stroke();});
G.bubblePic=()=>paint(q=>{const r=q.createRadialGradient(128,128,40,128,128,86);r.addColorStop(0,'#1a0c14');r.addColorStop(.7,'#4c2440');r.addColorStop(.92,'#f6a6dc');r.addColorStop(1,'#000');q.fillStyle=r;q.beginPath();q.arc(128,128,86,0,7);q.fill();q.strokeStyle=grad(q,50,50,200,200,'#ffd9f2','#9fe6ff','#ff9ed6');q.lineWidth=9;q.beginPath();q.arc(128,128,80,0,7);q.stroke();q.strokeStyle='#fff';q.lineWidth=13;q.beginPath();q.arc(128,128,57,3.5,4.4);q.stroke();q.fillStyle='#ffb04a';q.beginPath();q.moveTo(128,84);q.bezierCurveTo(168,128,160,170,128,172);q.bezierCurveTo(96,170,92,132,128,84);q.fill();});
G.ringPic=()=>paint(q=>{const r=q.createRadialGradient(128,128,40,128,128,86);r.addColorStop(0,'#1a0c14');r.addColorStop(.7,'#4c2440');r.addColorStop(.92,'#f6a6dc');r.addColorStop(1,'#000');q.fillStyle=r;q.beginPath();q.arc(128,128,86,0,7);q.fill();q.strokeStyle=grad(q,50,50,200,200,'#ffd9f2','#9fe6ff','#ff9ed6');q.lineWidth=9;q.beginPath();q.arc(128,128,80,0,7);q.stroke();q.strokeStyle='#fff';q.lineWidth=13;q.beginPath();q.arc(128,128,57,3.5,4.4);q.stroke();});
const arrowPic=()=>paint(q=>{q.strokeStyle=grad(q,90,60,170,200,'#ffffff','#ffd48a');q.lineWidth=30;q.beginPath();q.moveTo(96,60);q.lineTo(166,128);q.lineTo(96,196);q.stroke();});
let sign=null;const signs=()=>{if(sign||!G.tx.charms)return sign;sign={m:G.charm(roofPic(),1.45,4.65),a:G.charm(arrowPic(),.62,4.66),h:G.spr(0xffc070,3.0,0,4.6),o:0};return sign;};
const stepSign=(dt,time,g)=>{const s=signs();if(!s)return;const H=K.H,on=!!H&&!g.hid&&!K.got&&!G.trip;s.o=damp(s.o,on?1:0,on?4:7,dt);s.m.visible=s.h.visible=s.o>.02;s.a.visible=false;if(!s.m.visible||!H)return;
  const c=G.cam,hh=c.position.z*Math.tan(c.fov*PI/360),hw=hh*c.aspect,lx=hw-1.35,x=clamp(H.x,c.position.x-lx,c.position.x+lx),y=clamp(H.y,c.position.y-hh+2.0,c.position.y+hh-2.0)+Math.sin(time*2.6)*.08,d=Math.sign(H.x-x),p=1+.07*Math.sin(time*5.2);
  s.m.position.set(x,y,.12);s.m.scale.setScalar(p*(.7+.3*s.o));s.m.material.uniforms.op.value=s.o;s.h.position.set(x,y-.1,.11);s.h.material.opacity=s.o*(.26+.10*Math.sin(time*5.2));
  if(Math.abs(H.x-x)>.6){s.a.visible=true;s.a.position.set(x+d*(.88+.08*Math.sin(time*7)),y,.12);s.a.scale.set(d,1,1);s.a.material.uniforms.op.value=s.o;}};

// ---- He sees her ------------------------------------------------------------------------------------------------------------------------
const caught=g=>{K.got=true;g.fear=1;g.vx=3.4;g.cast=0;U.uGust.value=1.35;G.sfx('swoop',.85,1);G.buzz?.(800,1,.7);let lost=false;for(const k of G.kettles){}for(const q of G.bubbles)q.on=false;G.scatter(g);G.say('caught');
  for(let i=0;i<26;i++)G.soft(g.x+rnd(-4,4),g.y+rnd(.1,1.6),rnd(3,7),rnd(-.2,.9),.25,.9,rnd(.6,1.3),.4);};
const over=g=>{const top=g.y>-4.5,held=G.kettles.some(k=>k.fire&&k.shOn&&!k.done);for(const k of G.kettles)k.slow=false;K.t=-1;K.H=null;K.next=K.every;U.uK.value.w=0;const e=K.end;K.end=null;e?.();if(K.why==='first'||calm()||K.got||!top||K.hid<.4)return;G.say(held?'held':'safe');G.sfx('star',.3,1.12);for(const p of G.team)p.trick=1.15;};

G.kingNear=()=>K.t>=0&&K.t>K.warn-1.6&&K.t<K.warn+6.4;
// ---- His flight -------------------------------------------------------------------------------------------------------------------------
G.kingStep=(dt,camX,camY)=>{const k=U.uK.value,g=G.girl,m=G.king,mu=m.material.uniforms,time=G.time?.()??0,sx=21*G.FK.sx;
  if(camY<-4.5){if(K.t>=0)over(g);K.next=Math.max(K.next,14);}
  if(K.t<0){if(!K.off&&!G.woken&&G.live&&(K.next-=dt)<=0)G.callKing(camX,G.kettles.some(q=>q.done&&q.t<20)&&K.n===0?'heard':'time');k.w=0;U.uDread.value=damp(U.uDread.value,G.nightK||0,.55,dt);{const w=Math.max(.16*Math.max(0,Math.sin(time*.23)*Math.sin(time*.071+1.3)),G.blowK||0);U.uGust.value=damp(U.uGust.value,w,U.uGust.value>w?.8:.9,dt);}m.position.x=-99;stepSign(dt,time,g);return;}
  const t0=K.t,W=K.warn;K.t+=dt;if(K.stall&&K.t>W-.9){if(K.stall())K.t=W-.9;else K.stall=null;}const t=K.t,at=s=>t0<=s&&t>s,f=clamp((t-W)/CROSS,0,1),long=W>5;
  // What can be heard: his call from far off, wings coming closer, then right overhead.
  if(long){if(at(.02))G.sfx('kingcall',.62,1);if(at(1.7))G.sfx('wings',.16,.5,420);if(at(3.3))G.sfx('wings',.26,.5,560);if(at(4.9))G.sfx('wings',.42,.5,720);}
  if(at(W-.4)){G.sfx('wings',.75,.52,900);G.buzz?.(900,.5,.15);}if(at(W+.65)){G.sfx('wings',.8,.46,800);G.buzz?.(700,.7,.2);}if(K.why==='first')for(const s of [W+.25,W+1.15,W+2.0])if(at(s)){G.shake=Math.max(G.shake||0,.34);for(let i=0;i<14;i++)G.soft(g.x+rnd(-7,7),g.y+rnd(.1,2.4),rnd(3,7),rnd(-1.6,.2),.15,.7,rnd(.6,1.3),.3);}if(at(W+4.6))G.sfx('wings',.5,.5,700);
  if(at(3.4)&&!g.hid&&!calm())G.say('cover');
  U.uDread.value=damp(U.uDread.value,(t<W?.35+.35*sstep(0,W,t):f<.92?1:.2)*(K.why==='first'?.85:1),t<W?.9:1.5,dt);U.uGust.value=damp(U.uGust.value,f>.02&&f<.88?1:t<W?.10+.45*sstep(.8,W,t)*(.7+.3*Math.sin(t*2.1)):.15,1.6,dt);
  // Slower in the middle: he is looking.
  const e=f+.055*Math.sin(2*PI*f);K.x=camX-19+38*e;K.y=damp(K.y||camY,camY+.2,2,dt);k.set(K.x,K.y+.3,17,t>W-.4&&f<1?1:0);
  // Two hard wingbeats, then he holds them still and glides over.
  K.flap+=dt*(f>.26&&f<.66?0:5.4);let a=K.flap%6;if(f>.26&&f<.66)a=damp(a,a<1?0:a>4?6:2,3,dt),K.flap=a;const i=Math.floor(a)%6;U.uKF.value.set(i,(i+1)%6,sstep(.25,.75,a%1));
  K.dive=damp(K.dive,K.got&&f<.8?1:0,2.4,dt);const far=long&&t<W-.7;
  if(far){const u=(t-.9)/4.9;m.position.set(camX+15-30*u,camY+3.5+Math.sin(u*PI)*.5,-6);m.scale.set(-sx*.20,sx*.20,1);m.rotation.z=.04;mu.op.value=.82*sstep(-.02,.06,u);}
  else{const under=g.x>-43&&g.x<-12&&g.y<8.6&&g.y>-4.5;m.position.set(camX-21+42*e,camY+(under?.7:2.9)-1.5*K.dive+Math.sin(t*1.3)*.25,-6);m.scale.setScalar(sx*(1+.30*K.dive));m.rotation.z=-.05+Math.sin(t*.9)*.03;mu.op.value=1;}
  {const n=G.FK.n;K.beat=(K.beat+dt*(far?15:f>.30&&f<.64&&!K.got?9:21))%n;const b=Math.floor(K.beat);mu.ka.value.set(b,(b+1)%n,K.beat-b);}
  // Where she could go, until he has passed; and whether he sees her.
  const sh=G.shade(g.x,g.y+1),live=!calm()&&g.y>-4.5&&!G.trip;K.H=live&&f<.60?G.hideFor(g.x,g.y):null;if(live&&sh>.45){if(g.hid)K.hid+=dt;else if(K.why!=='first'&&(K.seen+=dt)>.18&&!K.got)caught(g);/*'first'?*/}
  stepSign(dt,time,g);if(f>=1)over(g);};
})(window.W);
