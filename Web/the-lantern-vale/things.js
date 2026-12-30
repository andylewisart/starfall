// What there is in the Lantern Vale: the great lantern and its three lights, two wells, the mill, the moonflowers, a shy glowcap, ember stones, a water basin and a moon door, a way into the tree, and the king's feathers.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),F=G.flood,HY=G.HY,TY=G.TY;
let scene;G.glows=[];G.finished=false;G.woken=false;
const say=k=>G.say(k),place=id=>G.placeOf(id),done=k=>G.story?.did(k);
const ring=(x,y,c,n=26,v=1)=>{const q=new T.Color(c);for(let k=0;k<n;k++){const a=k/n*6.28,s=rnd(1.5,3.4)*v;G.spark(x,y,.2,Math.cos(a)*s,Math.sin(a)*s,[q.r*1.8,q.g*1.8,q.b*1.8],rnd(.5,1),0,2);}};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4)*(o.v||1),rnd(.3,1.2)*(o.v||1),.25,.9,rnd(.9,1.8),o.a||.45,o.warm||0,.2);};
// A picture standing on the ground: x, foot, width.
const prop=(n,pl,x,y,w,order,extra)=>{const t=tx[n],h=w*t.h/t.w,m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y+h/2,0);m.userData={w,h,x,y};return m;};

// ---- The great lantern and its three lights -------------------------------------------------------------------------------
const lights=G.lights=[],great=G.greatNow={lit:1,on:true,a:0,v:0,t:-1};
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const greatBuild=p=>{const g=G.great,o=new T.Group();o.position.set(g.x,g.top,0);scene.add(o);const m=cut(tx.great,[0,0,1,1],g.h*tx.great.w/tx.great.h,g.h,p,1.6,{map2:tx['great-lit']});m.position.y=-g.h/2;o.add(m);great.o=o;great.m=m;great.h=[spr(0xffc879,3.4,0,1.7),spr(0xff9a3c,11,0,1.65),spr(0xffb45a,26,0,1.62)];
  for(const s of G.lightSpots){const n=['green','gold','silver'].indexOf(s.id);lights.push({...s,n,bx:s.x,by:s.y,state:'home',m:gem(n,1.05),h:spr(s.c,3.0,.34,4.55),h2:spr(s.c,7.5,.10,4.5),t:0,hid:false,k:1});}};
const socket=l=>{const g=G.great,w=g.h*tx.great.w/tx.great.h,lx=(l.home-.5)*w,ly=-g.h*.56,c=Math.cos(great.a),s=Math.sin(great.a);return [g.x+lx*c-ly*s,g.top+lx*s+ly*c];};
const homeN=()=>lights.filter(l=>l.state==='home').length;G.homeN=homeN;
// One beat of his wings: the lantern goes out and its lights fly off, each to another corner of the vale.
G.blowOut=()=>{if(!great.on)return;great.on=false;great.v+=1.6;tone('swoop',.7,.9);tone('float',.5,.6);G.shake=.7;for(const l of lights){const s=socket(l);l.state='lost';l.t=0;l.s0=s;ring(s[0],s[1],l.c,18,1.3);}puffs(G.great.x,G.great.y,14,{w:2,v:1.4});G.hud();};
G.setLight=(id,state,free)=>{const l=lights.find(l=>l.id===id);if(!l)return;l.state=state;l.t=0;l.hid=state==='away'&&!free;l.bx=free&&l.to?l.to[0]:l.x;l.by=free&&l.to?l.to[1]:l.y;l.go=free&&l.to?1:undefined;};
G.freeLight=id=>{const l=lights.find(l=>l.id===id);if(!l||l.state!=='away'||!l.hid)return;l.hid=false;l.t=0;l.pop=1;if(l.to)l.go=0;ring(l.x,l.y,l.c,30);tone('star',.6,.8);tone('wand',.4,.8);done('free-'+id);};
const col=c=>{const q=new T.Color(c);return [q.r,q.g,q.b];};
const stepLights=(dt,time,g)=>{const line=[];
  for(const l of lights){l.t+=dt;let x=l.bx,y=l.by+Math.sin(time*1.4+l.n*2)*.13,s=1,vis=!l.hid;const c=col(l.c);
    if(l.state==='lost'){const k=Math.min(1,l.t/2.4),e=sstep(0,1,k),[X,Y]=l.lost;x=l.s0[0]+(X-l.s0[0])*e;y=l.s0[1]+(Y-l.s0[1])*e+Math.sin(k*PI)*2.4;s=.45+.55*sstep(0,.3,k)-.6*sstep(.85,1,k);for(let i=0;i<2;i++)G.spark(x,y,.1,rnd(-.5,.5),rnd(-.5,.5),c.map(v=>v*1.6),rnd(.4,.9),-.6,1);if(k>=1){l.state='away';l.hid=true;l.bx=l.x;l.by=l.y;vis=false;}}
    if(l.go!==undefined&&l.go<1&&l.to&&l.state==='away'){l.go=Math.min(1,l.go+dt/1.9);const k=sstep(0,1,l.go);x=l.x+(l.to[0]-l.x)*k;y=l.y+(l.to[1]-l.y)*k+Math.sin(k*PI)*1.1;l.bx=x;l.by=y;if(rnd()<dt*30)G.spark(x,y,.1,rnd(-.4,.4),rnd(-.6,.2),c.map(v=>v*1.4),rnd(.4,.8),-1,1);if(l.go>=1){l.bx=l.to[0];l.by=l.to[1];}}
    if(l.state==='away'&&vis&&G.live&&!G.trip&&(l.go===undefined||l.go>=1)&&l.t>.6&&Math.hypot(g.x-l.bx,g.y+.95-l.by)<1.35){l.state='carried';l.t=0;l.x0=x;l.y0=y;l.px=x;l.py=y;tone('star',.6,.75);G.after(.17,()=>tone('star',.5,1.0));G.after(.34,()=>tone('star',.5,1.26));G.burst({x,y,z:.1},36);say('got-'+l.id);if(l.place!=='mill'&&!G.caveAt){G.caveAt=[x,y];G.caveWake=0;}G.hud();done('got-'+l.id);}
    if(l.state==='carried'){line.push(l);const i=line.length,a=time*.9+i*2.1;l.px=damp(l.px??g.x,g.x-g.face*(.15+i*.95)+Math.sin(a)*.12,5.5-i*.8,dt);l.py=damp(l.py??g.y+2,g.y+2.75-i*i*.13+Math.sin(a*1.3)*.12,5.5-i*.8,dt);if(Math.abs(l.px-g.x)+Math.abs(l.py-g.y)>24){l.px=g.x;l.py=g.y+2;}x=l.px;y=l.py;if(rnd()<dt*7)G.spark(x,y,.1,rnd(-.2,.2),rnd(-.5,.1),c.map(v=>v*1.2),rnd(.4,.8),-.4,1);
      const q=G.great;if(g.y>-20&&g.y<30&&Math.hypot(g.x-q.x,(g.y-3.2)*.7)<5.8&&!G.trip){l.state='homing';l.h0=[x,y];l.go2=0;tone('float',.35,1.2);G.focus={x:clamp((g.x+q.x)/2,-7,0),y:3.0,vh:11.4,t:2.4};}}
    if(l.state==='homing'){l.go2=Math.min(1,l.go2+dt/1.5);const k=sstep(0,1,l.go2),q=socket(l);x=l.h0[0]+(q[0]-l.h0[0])*k;y=l.h0[1]+(q[1]-l.h0[1])*k+Math.sin(k*PI)*1.3;s=1-.55*k;for(let i=0;i<2;i++)G.spark(x+rnd(-.1,.1),y+rnd(-.1,.1),.1,rnd(-.3,.3),rnd(-.5,.2),c.map(v=>v*1.5),rnd(.4,.9),-.6,1);if(l.go2>=1){l.state='home';great.v+=.5;tone('star',.6,1.12);tone('wand',.4,.7);G.burst({x,y,z:.1},30);G.hud();for(const p of G.team)if(!p.post)p.trick=1.15;done('home');}}
    if(l.state==='home'){const q=socket(l);x=q[0];y=q[1];s=.45;}
    const pulse=1+.05*Math.sin(time*3.1+l.n);l.m.visible=l.h.visible=l.h2.visible=vis&&!(l.state==='home'&&great.lit>.9);l.m.position.set(x,y,.1);l.m.scale.setScalar(s*pulse);l.h.position.set(x,y,.1);l.h.scale.setScalar(2.5*s*pulse);{const d=.35+.65*Math.max(U.uDread.value,U.uIn.value);l.h.material.opacity=.42*d;l.h2.material.opacity=.13*d;}l.h2.position.set(x,y,.1);l.h2.scale.setScalar(7.5*s);l.m.renderOrder=l.state==='home'?1.9:4.6;l.h.renderOrder=l.state==='home'?1.85:l.state==='away'?2.7:4.55;l.h2.renderOrder=l.state==='home'?1.8:2.6;
    if(vis&&l.state!=='home')G.glows.push({x,y,k:1,c:l.c,m:2.2,pr:l.state==='carried'?2:1});}};
// All three are home: it wakes, brighter than before.
G.wake3=()=>{great.t=0;};
const stepGreat=(dt,time)=>{const o=great.o;if(!o)return;const wind=(Math.sin(time*.6)*.3+Math.sin(time*1.37)*.2)*(.05+U.uGust.value*1.2);great.v+=(-4.2*Math.sin(great.a)+wind)*dt;great.v*=Math.exp(-.5*dt);great.a=clamp(great.a+great.v*dt,-.14,.14);o.rotation.z=great.a;
  if(great.t>=0){const t0=great.t;great.t+=dt;if(t0<=.8&&great.t>.8){great.on=true;tone('star',.8,.5);tone('float',.7,.6);tone('wand',.6,.5);G.woken=true;for(let i=0;i<70;i++){const a=rnd(0,6.28),v=rnd(1,5);G.spark(G.great.x,G.great.y,.1,Math.cos(a)*v,Math.sin(a)*v,[2.2,1.5,.6],rnd(.8,2),-.5,1.4);}for(const q of G.lamps)if(q.post&&q.y>-20&&q.y<30)G.after(.3+Math.abs(q.x-G.great.x)*.07,()=>G.light(q));}}
  great.lit=damp(great.lit,great.on?1:0,great.on?1.1:5,dt);
  const m=great.m.material.uniforms;m.mixk.value=great.lit*(1+.03*Math.sin(time*9));const f=great.lit*(1+.05*Math.sin(time*7.3)+.04*Math.sin(time*13.1))*(G.woken?1:.55),cx=G.great.x+Math.sin(great.a)*G.great.h*.56,cy=G.great.top-Math.cos(great.a)*G.great.h*.56;great.h.forEach((s,i)=>{s.position.set(cx,cy,0);s.material.opacity=f*[.85,.42,.20][i];s.visible=f>.01;});
  if(f>.02&&G.girl.y<30)G.glows.push({x:cx,y:cy,k:f,c:0xffb45a,m:5,pr:3});};

// ---- Wish seeds ----------------------------------------------------------------------------------------------------------
const seeds=G.seeds=[];let seedN=0,chain=0,chainT=0;
const inPlace=(x,y,p)=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+(p.w||36),p.own[1]);
const seedsFor=id=>{const p=G.places.find(p=>p.id===id);G.seedSpots.forEach(([x,y],n)=>{if(!inPlace(x,y,p)||seeds.some(s=>s.n===n))return;const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);const got=G.story?.seeds.has(n)?1:0;if(got)m.visible=h.visible=false;seeds.push({n,x,y,m,h,ph:x*3.1,got});});};
G.hud=()=>{const e=$('hud');if(!e)return;for(const l of lights)e.querySelector('[data-l='+l.id+']').className=l.state==='homing'?'carried':l.state==='lost'?'away':l.state;seedN=G.story?.seeds.size||0;e.querySelector('b').textContent=seedN+' / '+G.seedSpots.length;};
const stepSeeds=(dt,time,g)=>{chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.45);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    if(Math.abs(s.y-g.y)>15)continue;const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!p.post&&!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;G.story.seeds.add(s.n);chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[1.2,1.0,.7],rnd(.3,.8),-.5,1.5);G.hud();if(seedN===G.seedSpots.length)say('seeds');}}};

// ---- Two wells down, two shafts up, and the door in the tree ---------------------------------------------------------------------
G.veil=0;const wells=G.wells;
const wellBuild=(w,p)=>{const wh=w.w*tx.well.h/tx.well.w;w.h=wh;const back=cut(tx.well,[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx.well,[0,0,1,1],w.w,wh,p,4.4,{clip:.985});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.93-.10;w.glow=spr(0xa8ff7a,2.4,.16,2.35);w.glow.position.set(w.x,w.top+.15,0);};
const trip=(dt,g)=>{let t=G.trip;
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);for(const w of wells)if(w.front)w.front.visible=false;if(!G.live||g.rib)return;
    for(const w of wells){if(!w.top)continue;
      if(g.y>-20&&g.y<30&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.74&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){const lit=G.lights.some(l=>l.state==='carried');if(lit||!G.story.wellOpen()){g.vy=9;g.bounced=.4;tone('bubble',.4,.8);say(lit?'wellfull':'wellshut');return;}G.trip=t={k:'down',w,t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
      else if(g.y<-20&&!(g.auto>0)&&G.tripWait<=0&&Math.abs(g.x-w.sx)<1.55&&g.y>w.up&&(g.floating||g.ground||g.vy>0)){G.trip=t={k:'up',w,t:0};tone('float',.4,1.2);}}
    if(!t)return;}
  t.t+=dt;g.vx=0;const w=t.w;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(w.sx,w.sy);g.ground=false;g.air=1;g.vy=-3;t.t=0;done('down');}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=5;g.floatT=6;G.tripWait=1.2;G.unveil=.8;}}}
  else if(t.k==='up'){if(!t.swap){g.y+=3.2*dt;g.x=damp(g.x,w.sx,4,dt);G.veil=sstep(.05,.45,t.t);if(t.t>.52){t.swap=true;g.floating=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.dir=w.x>20?-1:-1;g.face=t.dir;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.3;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}
  // Through a door, or back to the last lantern.
  else if(t.k==='go'||t.k==='lost'||t.k==='back'){if(!t.swap){g.rib=null;if(t.k!=='go'){g.vy-=24*dt;g.y+=g.vy*dt*.4;}G.veil=sstep(.0,.42,t.t);if(t.t>.48){t.swap=true;t.t=0;const s=t.to||G.check||G.start;G.at(s.x,s.y+.02);if(s.face)g.face=s.face;g.stun=0;g.inv=2;g.floating=false;if(F.ph==='climb'){F.L=Math.min(F.L,s.y-5.6);F.v=0;F.back=0;F.step=s.y;F.push=1.6;F.kids++;}for(const p of G.team)p.away=0;t.then?.();}}
    else{G.veil=1-sstep(.05,.45,t.t);if(t.t>.12){G.trip=null;G.unveil=.4;}}}};

// ---- The mill wheel: she can ride it, a lit bubble lifts a deck, and only Lucky's wind makes it really turn --------------------------
const wheel=G.wheelNow={a:PI/4,w:0,turn:0,done:false,decks:[],lit:[0,0,0],blown:0};
const wheelBuild=p=>{const k=G.wheel;const s=wheel.s=cut(tx.millsails,[0,0,1,1],k.R*2*1.07,k.R*2*1.07,p,1.2);s.position.set(k.x,k.y,0);
  for(let i=0;i<4;i++){const w=2.28,h=w*tx.swing.h/tx.swing.w,m=cut(tx.swing,[0,0,1,1],w,h,p,2.1);const d={m,h,x:0,y:0,px:0,py:0,sw:0,sv:0,half:1.10,drop:h*(.797-.143),kind:'wood'};d.at=x=>Math.abs(x-d.x)<d.half?d.y:null;d.span=()=>[d.x-d.half,d.x+d.half];wheel.decks.push(d);G.floaters.push(d);}
  wheel.wl=k.windows.map(([x,y])=>{const q=spr(0xffc25a,2.6,0,1.1);q.position.set(x,y,0);const d=q.dark=new T.Mesh(new T.PlaneGeometry(.80,1.12),new T.ShaderMaterial({blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false,uniforms:{o:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;varying vec2 v;void main(){vec2 p=(v-.5)*vec2(.80,1.12);float r=.26,d=p.y>.14?length(p-vec2(0.,.14))-r:max(abs(p.x)-r,-p.y-.40);gl_FragColor=vec4(vec3(.012,.016,.04),smoothstep(.05,-.03,d)*o*.86);}'}));d.position.set(x,y,0);d.renderOrder=1.05;d.frustumCulled=false;scene.add(d);return q;});setWheel();for(const d of wheel.decks){d.px=d.x;d.py=d.y;}};
const setWheel=()=>{const k=G.wheel;wheel.s.rotation.z=wheel.a;wheel.decks.forEach((d,i)=>{const a=wheel.a+i*PI/2,rx=k.x+Math.cos(a)*k.R,ry=k.y+Math.sin(a)*k.R;d.px=d.x;d.py=d.y;d.x=rx+Math.sin(d.sw)*d.drop;d.y=ry-d.drop;const c=(.5-.143)*d.h;d.m.position.set(rx+Math.sin(d.sw)*c,ry-Math.cos(d.sw)*c,0);d.m.rotation.z=d.sw;});};
const blowWheel=()=>{const W=wheel;W.blown=2.6;W.w=Math.min(W.w,-.35);tone('wheel',.45,.9);if(!W.said){W.said=true;}};
const stepWheel=(dt,time,g)=>{const k=G.wheel,W=wheel;if(!W.s||W.a===undefined)return;let tq=0;
  W.decks.forEach((d,i)=>{const c=Math.cos(W.a+i*PI/2);d.ride=g.ground&&!G.trip&&Math.abs(g.y-d.y)<.30&&Math.abs(g.x-d.x)<d.half+.1;if(d.ride)tq-=c*.7;
    for(const q of G.bubbles){if(q.dead||q.held)continue;if(!q.stuck&&q.on&&Math.abs(q.x-d.x)<d.half+.35&&q.y<d.y+.1&&q.y>d.y-1.25){q.stuck=d;q.off=clamp(q.x-d.x,-.5,.5);q.life=Math.max(q.life,q.t+13);tone('bubble',.3,1.5);}
      if(q.stuck===d){tq+=c*1.4*q.lit;q.x=damp(q.x,d.x+q.off,12,dt);q.y=damp(q.y,d.y-.13-q.r*.92,14,dt);q.vx=q.vy=0;if(!q.on)q.stuck=null;}}});
  if(!W.done&&W.blown<=0&&g.y>-20&&g.y<30&&Math.abs(g.x-k.x)<9&&(W.strain=(W.strain??1.2)-dt)<=0){W.strain=3.6;W.w-=.20;tone('wheel',.16,1.35);}
  W.blown=Math.max(0,W.blown-dt);if(W.blown>0)tq-=1.5;if(W.done)tq-=.22;tq-=.42*Math.sin(4*(W.a-PI/4))*(W.blown>0||W.done?0:1);
  W.w+=tq*.62*dt;W.w*=Math.exp(-.62*dt);W.w=clamp(W.w,-.95,.95);W.a+=W.w*dt;const was=W.turn;if(!W.done&&W.blown>0)W.turn+=Math.abs(W.w)*dt;
  setWheel();W.decks.forEach(d=>{const ax=(d.x-d.px)/Math.max(dt,.001);d.sv+=(-9*Math.sin(d.sw)-(ax-(d.ax||0))*1.4+U.uGust.value*Math.sin(time*2.3+d.x)*.9)*dt;d.ax=ax;d.sv*=Math.exp(-1.6*dt);d.sw=clamp(d.sw+d.sv*dt,-.10,.10);if(d.ride){g.x+=d.x-d.px;g.y=d.y;}});
  if(Math.abs(W.w)>.12&&Math.abs(g.x-k.x)<14&&g.y>-20&&g.y<30){W.ck=(W.ck||0)+Math.abs(W.w)*dt;if(W.ck>.30){W.ck=0;G.foot('wood',.14,.55);}}
  const nd=k.need;for(let i=0;i<3;i++){const need=nd*(i+1)/3;if(was<need&&W.turn>=need){tone('star',.45,.8+i*.18);G.burst({x:k.windows[i][0],y:k.windows[i][1],z:.1},22);}W.lit[i]=damp(W.lit[i],W.done||W.turn>=need?1:0,3,dt);W.wl[i].dark.material.uniforms.o.value=1-W.lit[i];W.wl[i].material.opacity=W.lit[i]*(.6+.08*Math.sin(time*7+i));}
  if(!W.done&&W.turn>=nd){W.done=true;G.freeLight('gold');G.focus={x:47.2,y:5.2,vh:12,t:3.2};say('gold-out');}else if(!W.done&&was===0&&W.turn>0)say('turning');};

// ---- Moonflowers: closed until a light is near ------------------------------------------------------------------------------
const buds=[];const budBuild=p=>{for(const [x,y,wall] of G.buds){const S=2.95,ms=[0,1,2].map(i=>cut(tx.buds,[i/3+(wall<0?1/3:0),0,i/3+(wall<0?0:1/3),1],S,S*tx.buds.h/(tx.buds.w/3),p,2.2));const b={x,y,wall,ms,open:0,hold:0,near:0,half:1.2,kind:'grass',S};b.gl=spr(0xd6e4ff,2.6,0,2.25);b.gl.position.set(x,y-.1,0);b.at=q=>b.open>.72&&Math.abs(q-b.x)<b.half?b.y:null;b.span=()=>[b.x-b.half,b.x+b.half];buds.push(b);G.floaters.push(b);}};
const stepBuds=(dt,time)=>{for(const b of buds){let n=0;const nr=(x,y)=>n=Math.max(n,1-sstep(2.6,3.7,Math.hypot(x-b.x,(y-b.y)*.9)));for(const q of G.bubbles)if(q.lit>.4&&!q.dead)nr(q.x,q.y);for(const l of lights)if(l.state==='carried')nr(l.px,l.py);
    b.near=damp(b.near,n,4,dt);if(n>.35){if(b.hold<=0)tone('float',.22,1.5);b.hold=9;}else b.hold-=dt;b.open=damp(b.open,b.hold>0||G.woken?1:0,b.hold>0?3.2:2.2,dt);
    const o=b.open,late=b.hold>0&&b.hold<1.6?Math.sin(time*38)*.02:0,br=1+.012*Math.sin(time*1.7+b.x);b.ms[0].material.uniforms.op.value=1-sstep(.12,.34,o);b.ms[1].material.uniforms.op.value=sstep(.08,.30,o)*(1-sstep(.62,.84,o));b.ms[2].material.uniforms.op.value=sstep(.55,.80,o);
    b.ms.forEach((m,i)=>{const s=(i===2?.90+.10*sstep(.6,1,o):1)*br;m.scale.set(s,s*(i===2?.80+.20*sstep(.6,1,o):1),1);m.position.set(b.x,b.y+(.356-.5)*b.S,0);m.rotation.z=late+.015*Math.sin(time*1.1+b.y);m.material.uniforms.glow.value=b.near*.22+(i===2?.05:0);m.visible=m.material.uniforms.op.value>.01;});b.gl.material.opacity=.06*sstep(.5,1,o)+.10*b.near;}};

// ---- Ember stones: Blaze makes them glow, and warm air rises from them for a while ---------------------------------------------
const embers=G.emberNow=[];
const emberBuild=(e,p)=>{const w=e.w*1.65,cold=prop('q-b0',p,e.x,e.y-.06,w,e.id==='e1'||e.id==='e2'?2.36:2.32),hot=prop('q-b2',p,e.x,e.y-.06,w,2.37);hot.material.uniforms.op.value=0;
  // The warm air was filmed: a few strands of the same film, each at another moment, mirrored and sized differently. haze.k: how warm it is.
  const haze={k:0,on:[]};
  const q={...e,cold,hot,haze,k:0,t:0,gl:spr(0xff8a3c,3.6,0,2.4),vent:{x:e.x,w:e.w,y0:e.y-.4,y1:e.y1,v:0}};q.gl.position.set(e.x,e.y+.4,0);embers.push(q);};
const heat=q=>{const first=!(q.t>0);q.t=G.D.soft?26:18;if(first){tone('fire',.4,.8);tone('float',.35,.8);for(let i=0;i<20;i++)G.spark(q.x+rnd(-.8,.8),q.y+.3,.1,rnd(-.6,.6),rnd(1,3.4),[2.1,.9,.25],rnd(.5,1.2),.4,.8);if(q.place!=='theart')puffs(q.x,q.y+.3,6,{a:.4,warm:.4});}say('warm');done('ember');};
const STR=[[0,1,1,0,.85],[-.42,.86,-1,15,.6],[.46,.93,1,29,.6]];
const hazeStep=q=>{const z=q.haze;z.k=q.k;const near=Math.abs(q.y-G.girl.y)<18&&Math.abs(q.x-G.girl.x)<26;if(q.k>.02&&near&&!z.on.length&&G.FX?.warm){const H=q.y1-q.y+1.2;z.on=STR.map(([dx,s,f,from,op])=>G.fxPlay('warm',{order:2.05,loop:G.FX.warm.loop,rate:1.05,from,place:p=>{const h=H*s;p.m.scale.set(q.w*2.5*f*(.8+.2*s),h,1);p.m.position.set(q.x+dx*q.w,q.y+.05+h/2,0);p.op=op*z.k;}}));}
  else if((q.k<=.02||!near)&&z.on.length){for(const p of z.on)if(p)p.dead=true;z.on=[];}};
const stepEmbers=(dt,time)=>{for(const q of embers){q.t=Math.max(0,q.t-dt);const on=q.t>0;q.k=damp(q.k,on?Math.min(1,.35+q.t/4):0,on?2.4:1.2,dt);q.hot.material.uniforms.op.value=sstep(0,.5,q.k)*(q.t>0&&q.t<4?.75+.25*Math.sin(time*9):1);q.hot.material.uniforms.glow.value=.25*q.k;q.gl.material.opacity=.5*q.k;hazeStep(q);q.vent.v=q.v*sstep(.1,.6,q.k);const i=G.vents.indexOf(q.vent);if(q.k>.08&&i<0)G.vents.push(q.vent);if(q.k<=.08&&i>=0)G.vents.splice(i,1);
    if(q.k>.1&&Math.abs(q.y-G.girl.y)<16){if(rnd()<dt*12*q.k)G.spark(q.x+rnd(-q.w,q.w)*.8,q.y+rnd(0,(q.y1-q.y)*.7),.1,rnd(-.1,.1),q.v*rnd(.5,.8),[1.1,.6,.22],rnd(.7,1.5),0,.2);G.glows.push({x:q.x,y:q.y+.5,k:q.k,c:0xff8c3c,m:3,pr:2});}}};

// ---- The shy glowcap: it opens only when it is warm --------------------------------------------------------------------------------
const cap=G.capNow={k:0,open:false};const capBuild=p=>{const c=G.capAt;cap.a=prop('q-a0',p,c.x,c.y-.08,1.32,2.34);cap.b=prop('q-a1',p,c.x,c.y-.08,2.7,2.35);cap.b.material.uniforms.op.value=0;cap.g=spr(0x7dffb0,3.4,.14,2.33);cap.g.position.set(c.x,c.y+1.3,0);};
const openCap=()=>{if(cap.open)return;cap.open=true;tone('float',.6,.9);tone('star',.4,.7);G.after(.9,()=>{G.freeLight('green');say('green-out');});done('cap');};
const stepCap=(dt,time)=>{if(!cap.a)return;cap.k=damp(cap.k,cap.open?1:0,2.6,dt);const o=cap.k,b=1+.02*Math.sin(time*1.6);cap.a.material.uniforms.op.value=1-sstep(.25,.6,o);cap.b.material.uniforms.op.value=sstep(.2,.55,o);cap.a.scale.set(b*(1+o*.5),b,1);const s=.62+.38*sstep(.2,1,o);cap.b.scale.set(s*b,s*b,1);cap.b.position.y=G.capAt.y-.08+cap.b.userData.h*s*b/2;cap.a.material.uniforms.glow.value=.10+.08*Math.sin(time*2.1);cap.b.material.uniforms.glow.value=.12;cap.g.material.opacity=.14+.05*Math.sin(time*2.1)+.12*o;if(rnd()<dt*3&&Math.abs(G.girl.y-G.capAt.y)<12)G.spark(G.capAt.x+rnd(-.5,.5),G.capAt.y+rnd(.6,1.8),.1,rnd(-.15,.15),rnd(.1,.5),[.4,1.2,.7],rnd(.8,1.6),0,.4);};

// ---- The stone basin and the moon door: water makes it roll aside -----------------------------------------------------------------------
const gate=G.gateNow={k:0,fill:0,open:false};const gateBuild=p=>{const b=G.basinAt,d=G.gateAt;gate.b0=prop('q-b1',p,b.x,b.y-.10,1.75,2.34);gate.b1=prop('q-b3',p,b.x,b.y-.10,1.75,2.35);gate.b1.material.uniforms.op.value=0;const h=d.r*2.12;gate.d=cut(tx['q-c0'],[0,0,1,1],h*tx['q-c0'].w/tx['q-c0'].h,h,p,2.31);gate.d.position.set(d.x,d.y,0);gate.g=spr(0xcfe0ff,4.6,.16,2.30);gate.g.position.set(d.x,d.y,0);};
const fillBasin=()=>{if(gate.fill)return;gate.fill=1;tone('watercall',.5,1);tone('splash',.4,1.1);for(let i=0;i<20;i++)G.drop(G.basinAt.x+rnd(-.5,.5),G.basinAt.y+.8,rnd(-1.4,1.4),rnd(1,3),rnd(.5,1.1));G.after(.9,()=>{gate.open=true;tone('wheel',.6,.7);tone('ram',.25,1.2);say('silver-out');});G.after(2.1,()=>G.freeLight('silver'));done('gate');};
const stepGate=(dt,time)=>{if(!gate.d)return;gate.f=damp(gate.f||0,gate.fill?1:0,3,dt);gate.b1.material.uniforms.op.value=gate.f;gate.k=damp(gate.k,gate.open?1:0,1.3,dt);const x=gate.k*3.05;gate.d.position.x=G.gateAt.x+x;gate.d.rotation.z=-x/G.gateAt.r;gate.d.material.uniforms.glow.value=.06+.10*gate.f;gate.g.material.opacity=(.14+.04*Math.sin(time*2))*(1-.7*gate.k);if(gate.open&&gate.k>.02&&gate.k<.94){G.shake=Math.max(G.shake||0,.10);if(rnd()<dt*18)G.soft(gate.d.position.x+rnd(-.8,.8),G.gateAt.y-G.gateAt.r+.1,rnd(-.4,.4),rnd(.1,.5),.12,.4,rnd(.5,1),.4);}};

// ---- Where the friends hide ------------------------------------------------------------------------------------------------------------------
let pad=null,toad=null,vane=null;const lairStep=(dt,time)=>{const s=G.team[2],b=G.team[1];if(pad){const on=!!s.lair;pad.position.set(on?s.x+.02:damp(pad.position.x,G.padAt.x,1,dt),on?s.y+.40:damp(pad.position.y,-3.70+HY,3,dt),0);pad.rotation.z=(on?Math.sin(time*42)*(s.gig<.45?.05:0):0)+Math.sin(time*1.1)*.03;if(on&&s.gig<.45&&rnd()<dt*26)G.drop(s.x+rnd(-.4,.4),-3.7+HY,rnd(-.5,.5),rnd(.6,1.8),rnd(.4,.9));}
  if(toad)toad.rotation.z=b.lair&&b.gig<.45?Math.sin(time*42)*.012:0;
  for(const p of G.team)if(p.lair&&p.gig<.05&&!p.gigS){p.gigS=true;const d=Math.hypot(p.x-G.girl.x,p.y-G.girl.y);if(d<13)G.giggle?.(p,clamp(1-d/14,.1,1));}else if(p.gig>.5)p.gigS=false;};

// ---- The door in the trunk ---------------------------------------------------------------------------------------------------------------------
const door=G.doorNow={k:0,on:false};const doorBuild=p=>{const d=G.doorAt;door.m=prop('q-e0',p,d.x,d.y-.12,d.w,1.72);door.m.material.uniforms.op.value=0;door.g=[spr(0xffc070,3.6,0,1.73),spr(0xff9a48,9,0,1.71)];door.g.forEach(s=>s.position.set(d.x,d.y+1.2,0));};
const stepDoor=(dt,time,g)=>{if(!door.m)return;door.k=damp(door.k,door.on?1:0,1.4,dt);door.m.material.uniforms.op.value=door.k;door.m.visible=door.k>.01;door.m.material.uniforms.glow.value=.18+.05*Math.sin(time*2.4);door.g.forEach((s,i)=>{s.material.opacity=door.k*[.42,.20][i]*(1+.08*Math.sin(time*3+i));});if(door.k>.2&&rnd()<dt*10&&g.y<30&&g.y>-20)G.spark(G.doorAt.x+rnd(-.8,.8),G.doorAt.y+rnd(.1,2),.1,rnd(-.2,.2),rnd(.2,.9),[1.8,1.2,.5],rnd(.6,1.4),0,.4);
  if(door.on&&door.k>.6&&G.live&&!G.trip&&g.ground&&Math.abs(g.x-G.doorAt.x)<.55&&Math.abs(g.y-G.doorAt.y)<.3)G.story.enterTree();};

// ---- The king's feathers have settled on the moons in the tree. Only wind takes them off. ---------------------------------------------------------------
const plumes=G.plumes=[];
const plumeBuild=(p)=>{for(const q of G.lamps)if(!q.post&&q.pl===p&&p.def.id==='thigh'){const w=2.25,t=tx['q-g0'],m=cut(t,[0,0,1,1],w,w*t.h/t.w,p,2.42);q.shut=true;plumes.push({q,m,k:1,off:false});}};
const blowPlumes=d=>{for(const s of plumes)if(!s.off){s.off=true;s.q.shut=false;s.q.flash=1;s.q.v+=d*.2;const {x,y}=s.q.pos;ring(x,y,0x7fb4ff,26);for(let i=0;i<34;i++)G.plume(x+rnd(-.6,.6),y+rnd(-.6,.6),d*rnd(2,8)+rnd(-1,1),rnd(-1,3.4));}tone('wings',.35,1.4);tone('star',.45,1.1);say('moons');done('plumes');};
G.plumesBack=()=>{for(const s of plumes){s.off=false;s.k=1;s.q.shut=true;}};
const stepPlumes=(dt,time)=>{for(const s of plumes){s.k=damp(s.k,s.off?0:1,7,dt);const q=s.q;s.m.visible=s.k>.02;s.m.material.uniforms.op.value=s.k;s.m.scale.setScalar((1.35-.35*s.k)*(1+.015*Math.sin(time*2+q.x)));s.m.position.set(q.pos.x,q.pos.y+.05,0);s.m.rotation.z=q.a+.03*Math.sin(time*1.3+q.x);if(!s.off){q.lit=Math.min(q.lit,.32);if(rnd()<dt*1.4&&Math.abs(q.y-G.girl.y)<14)G.plume(q.pos.x+rnd(-.8,.8),q.pos.y-.6,rnd(-.3,.3),-.3);}}};
// Loose feathers that tumble and sink.
const PN=54,PL=[];let pi=0,pg,pm;const plumeInit=()=>{const c=document.createElement('canvas');c.width=128;c.height=48;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,128,0);gr.addColorStop(0,'#5a6aa8');gr.addColorStop(.5,'#2c3058');gr.addColorStop(1,'#141428');x.fillStyle=gr;x.beginPath();x.moveTo(4,25);x.bezierCurveTo(30,2,86,0,124,20);x.bezierCurveTo(92,44,34,46,4,25);x.fill();x.strokeStyle='#a9b6ea';x.lineWidth=1.6;x.beginPath();x.moveTo(2,25);x.quadraticCurveTo(60,28,120,20);x.stroke();x.globalCompositeOperation='destination-out';x.lineWidth=1.4;for(let i=0;i<9;i++){x.beginPath();const a=24+i*10;x.moveTo(a,i%2?3:46);x.lineTo(a-9,i%2?16:32);x.stroke();}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  for(let i=0;i<PN;i++){const m=new T.Mesh(new T.PlaneGeometry(.62,.23),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.renderOrder=4.5;m.frustumCulled=false;scene.add(m);PL.push({m,t:0});}};
G.plume=(x,y,vx,vy)=>{const p=PL[pi=(pi+1)%Math.max(1,PL.length)];if(!p)return;Object.assign(p,{x,y,vx,vy,t:rnd(1.8,3.2),r:rnd(0,6.28),w:rnd(-4,4),ph:rnd(0,6),s:rnd(.6,1.25)});};
const stepPlume=(dt,time)=>{for(const p of PL){if(p.t<=0){p.m.visible=false;continue;}p.t-=dt;p.vx=damp(p.vx,Math.sin(time*2.3+p.ph)*.9+U.uGust.value,1.4,dt);p.vy=damp(p.vy,-.75,1.6,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.w*=Math.exp(-.9*dt);p.r+=(p.w+Math.sin(time*3+p.ph)*.9)*dt;p.m.visible=true;p.m.position.set(p.x,p.y,.1);p.m.rotation.set(Math.sin(time*2.7+p.ph)*1.0,0,p.r);p.m.scale.setScalar(p.s);p.m.material.opacity=Math.min(1,p.t*1.6);}};
// ---- Cushions of blossom to rest a foot on -----------------------------------------------------------------------------------------------------------
const cushions=[];const cushionBuild=p=>{for(const [x,y,only] of G.cushions)if(y>=p.def.yo[0]&&y<p.def.yo[1]&&x>=p.def.own[0]&&x<p.def.own[1]){const m=prop('q-d2',p,x,y-.50,1.95,2.3);const c={x,y,only,m,half:.92,kind:'grass',d:0,v:0,on:()=>!only||G.D.soft};c.at=q=>c.on()&&Math.abs(q-x)<c.half?y+c.d:null;c.span=()=>[x-c.half,x+c.half];cushions.push(c);G.floaters.push(c);}};
const stepCushions=(dt,time,g)=>{for(const c of cushions){const on=c.on()&&g.ground&&Math.abs(g.y-c.y-c.d)<.25&&Math.abs(g.x-c.x)<c.half+.1;if(on&&!c.was)c.v-=1.4;c.was=on;c.v+=(-(c.d+(on?.07:0))*70-c.v*7)*dt;c.d+=c.v*dt;c.m.visible=c.on();c.m.position.y=c.y-.50+c.m.userData.h/2+c.d+.02*Math.sin(time*1.2+c.x);}};

// ---- What each breath does to the things here -----------------------------------------------------------------------------------------------------------
G.thingAim=(id,g,C)=>{const near=(x,y,r=5)=>Math.hypot(x-g.x,y-g.y-1)<r;
  if(id==='blaze'){for(const q of embers)if(near(q.x,q.y,5.2))C.push([q.x,q.y+.3,-2.2,()=>heat(q)]);if(!cap.open&&cap.a&&near(G.capAt.x,G.capAt.y+1,5))C.push([G.capAt.x,G.capAt.y+1.1,-2.8,openCap]);}
  if(id==='splash'){if(!gate.fill&&gate.b0&&near(G.basinAt.x,G.basinAt.y+.4,5))C.push([G.basinAt.x,G.basinAt.y+.7,-3,fillBasin]);
    if(g.y<-20&&g.x>23.4&&g.x<30.6&&g.y<-1.2+HY){const p=G.pools.find(p=>p.place==='pool'),s=G.spoutAt;C.push([s.x,p.level+.2,-2.4,()=>{G.addCol(s.x,p,s.H,G.D.soft?8:6);say('spout');done('spout');}]);}}
  if(id==='lucky'){if(wheel.s&&!wheel.done&&near(clamp(g.x,41.6,46.8),clamp(g.y+1,.6,6),6.4))C.push([clamp(clamp(g.x+g.face*2.6,41.8,46.7),g.x-3.8,g.x+3.8),clamp(g.y+1.6,1,5.6),-1.7,blowWheel]);
    for(const s of plumes)if(!s.off&&Math.abs(s.q.pos.y-g.y)<8)C.push([clamp(s.q.pos.x,g.x-4.8,g.x+4.8),clamp(s.q.pos.y,g.y-2,g.y+5),-2,blowPlumes]);}};

// ---- Building: each place brings its own things ---------------------------------------------------------------------------------------------------------------

G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);const p=place(id);
  if(id==='hub'){await G.loadTx(['great','great-lit','well','gems','q-e0']);greatBuild(p);wellBuild(wells[0],p);doorBuild(p);plumeInit();}
  if(id==='mill'){await G.loadTx(['millsails','swing','q-d0','well']);wheelBuild(p);wellBuild(wells[1],p);const v=G.vaneAt;vane=prop('q-d0',p,v.x,v.y-.05,.86,2.2);}
  if(id==='court'){await G.loadTx(['buds']);budBuild(p);}
  if(id==='hollow'){await G.loadTx(['q-a0','q-a1','q-b0','q-b2','q-f0']);capBuild(p);for(const e of G.embers)if(e.place===id)emberBuild(e,p);toad=prop('q-f0',p,G.toadAt.x,G.toadAt.y-.12,2.75,2.33);}
  if(id==='pool'){await G.loadTx(['q-b1','q-b3','q-c0','q-d1']);gateBuild(p);pad=prop('q-d1',p,G.padAt.x,G.padAt.y,1.95,2.62);}
  if(id==='theart'){await G.loadTx(['q-b0','q-b2']);for(const e of G.embers)if(e.place===id)emberBuild(e,p);}
  if(id==='thigh'){await G.loadTx(['q-g0']);plumeBuild(p);}
  if(p.def.tree||id==='mill'){await G.loadTx(['q-d2']);cushionBuild(p);}
  await G.foesBuild(sc,id);seedsFor(id);G.story?.built(id);
  const B=G.bounds.top,far=G.bounds.far;if(id==='court'){B.min=-42.7;B.x0=far.x0;own(-10.3);}if(id==='mill'){B.max=52.3;B.x1=far.x1;own(undefined,20.3);}
  if(id==='pool'){const h=G.bounds.hollow;h.max=52.2;h.x1=53.6;}};
const own=(a,b)=>{const q=place('hub'),o=q.def.own;if(a!==undefined)o[0]=a;if(b!==undefined)o[1]=b;q.m.own.value.set(...o);};
own.hub=()=>{};G.ownHub=own;
// Put things as they were (after a rest, or for a test).
G.thingsSet=s=>{if(s.cap){cap.open=true;cap.k=1;}if(s.gate){gate.fill=gate.f=1;gate.open=true;gate.k=1;}if(s.wheel){wheel.done=true;wheel.turn=9;}if(s.door)door.on=true;if(s.dark){great.on=false;great.lit=0;}if(s.woken){great.on=true;great.lit=1;G.woken=true;G.topWake=60;for(const q of G.lamps)if(q.post&&q.y>-20&&q.y<30)q.on=true;}};
G.thingStep=(dt,time,g)=>{trip(dt,g);{const t=G.trip,q=t&&(t.k==='down'?!t.swap:t.k==='up'&&t.swap)?t.w||G.well:null;G.filmLight.cut.value.set(q?q.y+.06:-999,q?q.x:0,1.6);}   // inside a chimney or a well nothing of her shows below its foot
  if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);
  G.elemsStep(dt,time,g);stepWheel(dt,time,g);stepBuds(dt,time);stepLights(dt,time,g);stepGreat(dt,time);stepSeeds(dt,time,g);stepEmbers(dt,time);stepCap(dt,time);stepGate(dt,time);lairStep(dt,time);stepDoor(dt,time,g);stepPlumes(dt,time);stepPlume(dt,time);stepCushions(dt,time,g);
  G.foeStep(dt,time,g);G.floodStep(dt,time,g);G.ribbonDraw(dt,time,g);
  // Light that has been woken spreads from where it was found; above, from the great lantern.
  const wk=G.mural.wk.value,u=g.y<-20;if(G.caveWake!==undefined)G.caveWake=Math.min(70,G.caveWake+dt*(3+G.caveWake*.55));if(G.woken)G.topWake=Math.min(90,(G.topWake??0)+dt*(3+(G.topWake??0)*.6));
  if(u)G.caveAt?wk.set(...G.caveAt,G.caveWake+3.5,0):wk.set(0,-99,-9,0);else if(g.y<30&&G.topWake!==undefined)wk.set(G.great.x,G.great.y,G.topWake+1,0);else wk.set(0,-99,-9,0);
  const D=G.here?.def.dim||0;U.uIn.value=damp(U.uIn.value,Math.min(1,D*1.25)*(u?1-.85*G.wokeAt(g.x,g.y):1),2,dt);
  for(const w of wells)if(w.glow)w.glow.material.opacity=.13+.05*Math.sin(time*1.7);};
})(window.W);
