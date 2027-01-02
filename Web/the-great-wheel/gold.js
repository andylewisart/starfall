// Gold's light, and holding on together.
// Hold the dragon's button while Gold leads: wherever she steps there is light to walk on. Up and down steer it. It runs out, and comes back on the ground.
// When the king beats his wings the same button means: hold together. Nobody who is held is blown away.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l),{aim,ring}=G.tk;
const gold=()=>G.team[5],leads=()=>{const p=gold();return G.who===5&&!p.post&&!(p.away>0);};
// ---- The ribbon ------------------------------------------------------------------------------------------------------------------------------------
const NP=150,ribs=G.ribs=[],pool=[];
const FS=`uniform float uT,uDread;uniform vec3 st;varying vec3 v;void main(){float y=v.y*2.-1.,a=st.x*smoothstep(0.,.25,v.z);
  float up=exp(-pow((y-.25)*5.5,2.)),body=smoothstep(1.,.2,abs(y)),fl=.5+.5*sin(v.x*2.4-uT*7.+y*2.),fl2=.5+.5*sin(v.x*5.3-uT*11.+y*3.);
  vec3 g=mix(vec3(1.35,.66,.16),vec3(1.75,1.30,.62),up);vec3 rb=.5+.5*cos(6.2832*((y*.5+.5)*.82+vec3(.02,.36,.66)));rb=rb*rb*1.35+.06;vec3 c=mix(g,rb,st.y);
  float o=body*(.34+.30*fl*fl2)+up*.85;o*=mix(1.,.9+.2*fl,st.y);float fu=exp(-pow((v.x-st.z)*.9,2.))*step(-50.,st.z);c=mix(c,vec3(2.4,1.1,.3),fu);o+=fu*1.6*body;gl_FragColor=vec4(c*o*a,o*a*mix(.25,.62,st.y));}`;
const mk=()=>{const p=new Float32Array(NP*6),q=new Float32Array(NP*6),ix=[];for(let i=0;i<NP-1;i++)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('q',new T.BufferAttribute(q,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  const u={...U,st:{value:new T.Vector3(1,0,-99)}},m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:'attribute vec3 q;varying vec3 v;void main(){v=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:FS}));m.frustumCulled=false;m.renderOrder=2.72;G.scene.add(m);return {m,g,p,q,u,free:true};};
// d: the way it runs. P: its points from left to right. life: how long it stays.
const begin=(x,y,d)=>{const s=pool.find(s=>s.free)||(pool.length<6?(pool.push(mk()),pool[pool.length-1]):null);if(!s)return null;s.free=false;const r={s,d,P:[[x,y]],t:0,life:3.2,rain:0,k:0,len:0,fuse:null,grow:0};
  r.kind='cloud';r.light=true;r.at=X=>{const P=r.P,n=P.length;if(r.off||n<2||X<P[0][0]-.15||X>P[n-1][0]+.15)return null;let i=1;while(i<n-1&&P[i][0]<X)i++;const a=P[i-1],b=P[i],k=clamp((X-a[0])/Math.max(.001,b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*k;};r.span=()=>[r.P[0][0],r.P[r.P.length-1][0]];ribs.push(r);G.floaters.push(r);return r;};
const end=r=>r.d>0?r.P[r.P.length-1]:r.P[0];
const put=(r,x,y)=>{const e=end(r);if((x-e[0])*r.d<.001)return;r.len+=Math.hypot(x-e[0],y-e[1]);const P=r.P,n=P.length,b=n>1?(r.d>0?P[n-2]:P[1]):null;if(b&&Math.hypot(e[0]-b[0],e[1]-b[1])<.22){e[0]=x;e[1]=y;}else if(n<NP)r.d>0?P.push([x,y]):P.unshift([x,y]);};
const drop=r=>{r.off=true;const i=ribs.indexOf(r);if(i>=0)ribs.splice(i,1);const j=G.floaters.indexOf(r);if(j>=0)G.floaters.splice(j,1);r.s.free=true;r.s.m.visible=false;};
G.ribsClear=()=>{for(const r of [...ribs])drop(r);};
let cur=null,chime=0;G.lightOn=false;G.lightDir=1;G.lightSlope=0;
const full=()=>G.D.light;G.lightLeft=()=>clamp((G.girl.lightT??full())/full(),0,1);
const stop=g=>{G.lightOn=false;if(cur){cur.life=Math.max(cur.life,cur.t+3.0);cur=null;}};
// Called while she moves: true when the light carries her in this step.
G.lightStep=(g,want,dt,o)=>{if(g.lightT===undefined)g.lightT=full();const real=g.ground&&!ribs.some(r=>{const h=r.at(g.x);return h!==null&&Math.abs(h-g.y)<.12;});
  if(real&&!G.lightOn)g.lightT=Math.min(full(),g.lightT+dt*5);if(!o.held){g.lightLock=false;g.lightH=0;}else g.lightH=(g.lightH||0)+dt;
  const ok=o.held&&leads()&&!g.lightLock&&!G.kingWarn&&!G.trip&&!g.inSea&&!g.rib&&!(g.stun>0)&&!(g.swim>0)&&!G.ride?.on&&g.lightT>.02&&G.live;
  if(!ok){if(G.lightOn){if(g.lightT<=.02){g.lightLock=true;tone('goldray',.12,.6);}stop(g);}return false;}
  if(g.lightH<.14&&!G.lightOn)return false;
  if(!G.lightOn){G.lightOn=true;G.lightDir=g.face;G.lightSlope=0;tone('goldrise',.42,1);G.did?.('light');G.chose=true;G.story&&(G.story.quiet=Math.min(G.story.quiet??0,2));if(g.vy>0)g.vy=0;g.floating=false;g.held=false;}
  // Off the light again with a leap.
  if(o.jump&&!o.up){stop(g);g.lightLock=true;g.vy=11.1;g.ground=false;g.y+=.02;g.held=true;g.coyote=0;g.buf=0;g.air=0;if(G.FM){G.FM.next=Math.abs(g.vx)>1.6?'leap':'hop';}return false;}
  const d=want?Math.sign(want):0;if(d)G.lightDir=d;const sl=d?(o.up?.62:o.down?-.78:0):0;G.lightSlope=damp(G.lightSlope,sl,7,dt);
  const c=1/Math.hypot(1,G.lightSlope),ox=g.x,oy=g.y,nx=G.block(g.x+g.vx*c*1.06*dt,g.y,g.x),dx=Math.abs(nx-ox);if(nx===ox&&want)g.vx*=.5;let ny=g.y+dx*G.lightSlope;
  const fl=G.floor(nx,ny,Math.max(ny,g.y)+.10),on=ny<=fl+.03&&!(G.lightSlope>.12);if(on)ny=fl;const rf=G.roof(nx,g.y);if(ny+1.62>rf)ny=rf-1.62;
  g.x=nx;g.y=ny;g.vy=0;g.ground=true;g.air=0;g.land=0;g.coyote=G.D.coyote;g.wasW=false;
  if(on&&!ribs.some(r=>r!==cur&&r.at(nx)!==null&&Math.abs(r.at(nx)-ny)<.1)){if(cur){put(cur,nx,ny);stop(g);G.lightOn=true;}}
  else{if(!cur||cur.off||cur.d!==G.lightDir){if(cur)cur.life=Math.max(cur.life,cur.t+3);cur=begin(ox-G.lightDir*.35,oy,G.lightDir);}if(cur){cur.life=cur.t+3.2;if(dx>0)put(cur,nx+G.lightDir*.02,ny);}
    g.lightT-=dt*(1+1.35*Math.max(0,G.lightSlope)/.62)*(Math.abs(g.vx)>1?1:.55);chime+=dx;if(chime>.95){chime=0;tone('star',.09,[1,1.122,1.26,1.498,1.682,2][Math.floor(rnd(0,5.99))]);}}
  for(let i=0;i<dt*50;i++)G.spark(g.x+rnd(-.5,.5)*1.2,g.y+rnd(-.12,.06),.1,rnd(-.4,.4),rnd(-.9,.3),[2.0,1.35,.45],rnd(.4,1),-.5,1);
  // What is dark wakes as the light goes by.
  for(const q of G.lamps)if(q.post&&!q.on&&!q.coming&&Math.hypot(q.pos.x-g.x,q.pos.y-g.y-.6)<3)G.light(q);
  return true;};
// ---- The ray: light thrown at something ------------------------------------------------------------------------------------------------------------------
let rayM=null,ray=null;const rayMesh=()=>{if(rayM)return rayM;rayM=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{uT:U.uT,a:{value:1},k:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT,a,k;varying vec2 v;void main(){float w=mix(.10,.5,v.x),y=(v.y-.5)/w,r=exp(-y*y*3.2)+.9*exp(-y*y*26.),h=smoothstep(k+.05,k-.1,v.x)*smoothstep(0.,.05,v.x);float n=.82+.18*sin(v.x*17.-uT*24.+y*2.);gl_FragColor=vec4(vec3(1.7,1.12,.42)*r*h*a*n,0.);}'}));rayM.frustumCulled=false;rayM.renderOrder=4.4;rayM.visible=false;G.scene.add(rayM);return rayM;};
G.ray=(from,to,life=.5)=>{rayMesh();ray={from,to,t:0,life};};
const rayStep=dt=>{if(!ray){if(rayM)rayM.visible=false;return;}ray.t+=dt;if(ray.t>ray.life){ray=null;rayM.visible=false;return;}const [x,y]=ray.from(),dx=ray.to.x-x,dy=ray.to.y-y,L=Math.hypot(dx,dy)+.5;rayM.visible=true;rayM.position.set(x+dx/2,y+dy/2,.1);rayM.rotation.z=Math.atan2(dy,dx);rayM.scale.set(L,1.5,1);rayM.material.uniforms.a.value=1-sstep(ray.life*.55,ray.life,ray.t);rayM.material.uniforms.k.value=ray.t/.12;};
G.goldAim=(g,C)=>{for(const q of G.lamps)if(!q.on&&!q.coming&&q.post&&Math.abs(q.pos.y-g.y)<8)C.push([q.pos.x,q.pos.y,-.9,()=>{G.light(q);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);tone('star',.36,.9);}]);
  for(const q of G.bubbles)if(!q.gold&&!q.held&&!q.dead&&!q.lid&&!q.foe)C.push([q.x,q.y,-1.5,()=>{q.on=true;q.gold=true;q.life=Math.max(q.life,q.t+14);q.wob=.8;G.burst({x:q.x,y:q.y,z:.1},20);tone('goldrise',.3,1.25);G.did?.('goldbubble');}]);
  for(const c of G.cols)if(!c.gone&&!c.keep&&!c.gold)C.push([c.x,c.y0+Math.min(2,c.H*.6),-1.2,()=>{c.gold=true;c.life+=6;c.H+=1.7;tone('goldrise',.3,1.1);ring(c.x,c.top,0xffd870,20,.7);G.did?.('goldcolumn');}]);};
// What the others do with her ribbon: Frost makes it a rainbow bridge that stays, Lucky blows it on, Blaze sends fire along it.
aim((id,g,C)=>{if(!/^(frost|lucky|blaze)$/.test(id))return;for(const r of ribs){if(r===cur||r.P.length<4||r.life-r.t<.25)continue;let b=null,bd=99;for(const q of r.P){const d=Math.hypot(q[0]-g.x,q[1]-g.y-1);if(d<bd){bd=d;b=q;}}if(bd>4.6)continue;
  if(id==='frost'&&!r.rain)C.push([b[0],b[1],-1.3,()=>{r.rain=1;r.life=r.t+(G.D.soft?24:15);tone('icebridge',.5,1.25);tone('goldrise',.35,1.3);for(const q of r.P)if(rnd()<.5)G.spark(q[0],q[1],.1,rnd(-.4,.4),rnd(.2,1.2),[rnd(.5,1.8),rnd(.5,1.8),rnd(.5,1.8)],rnd(.5,1.1),-.5,1.4);G.did?.('rainbow');G.say('rainbow');}]);
  if(id==='lucky'&&!(r.grow>0))C.push([end(r)[0],end(r)[1],-.9,f=>{if(f!==r.d)return;r.grow=7;r.life=Math.max(r.life,r.t+4.5);}]);
  if(id==='blaze'&&!r.fuse)C.push([b[0],b[1],-.6,()=>{const i=r.P.indexOf(b);r.fuse={i:Math.max(0,i),d:Math.abs(r.P[0][0]-b[0])>Math.abs(r.P[r.P.length-1][0]-b[0])?-1:1,s:0};r.life=Math.max(r.life,r.t+3);tone('fire',.5,1.15);}]);}});
// Fire that has run along the ribbon does at its end what Blaze would do there.
G.fireAt=(x,y,f)=>{const C=[];G.thingAim('blaze',{x:x-f*.6,y:y-1.1,face:f,ground:true,vx:0},C);G.foeAim?.('blaze',{x,y,face:f},C);let b=null,bd=3.4;for(const c of C){const d=Math.hypot(c[0]-x,c[1]-y);if(d<bd){bd=d;b=c;}}G.burst({x,y,z:.1},26);tone('fire',.55,.9);if(b)b[3](f);return !!b;};
const S=(r,i)=>{let s=0;for(let k=1;k<=i;k++)s+=Math.hypot(r.P[k][0]-r.P[k-1][0],r.P[k][1]-r.P[k-1][1]);return s;};
const ribStep=(dt,time)=>{for(const r of [...ribs]){r.t+=dt;if(r===cur)r.t=Math.min(r.t,r.life-.5);r.k=damp(r.k,1,8,dt);const left=r.life-r.t;
   if(r.grow>0){const e=end(r),d=Math.min(r.grow,8*dt);r.grow-=d;put(r,e[0]+r.d*d,e[1]+.05*Math.sin(r.len)*d);if(rnd()<dt*40)G.soft(e[0],e[1],r.d*3,rnd(-.4,.4),.1,.5,.6,.25);}
   if(r.fuse){const u=r.fuse;u.a=(u.a||0)+dt*26;while(u.a>1){u.a--;u.i+=u.d;const q=r.P[u.i];if(!q){const e=u.d>0?r.P[r.P.length-1]:r.P[0];G.fireAt(e[0],e[1],u.d);r.fuse=null;r.life=Math.min(r.life,r.t+.6);break;}for(let k=0;k<3;k++)G.spark(q[0],q[1],.1,rnd(-.6,.6),rnd(.2,1.8),[2.2,1,.25],rnd(.25,.6),1,1.5);}if(r.fuse)G.glows.push({x:r.P[u.i][0],y:r.P[u.i][1],k:1,c:0xff8c34,m:4,pr:4});}
   r.off=left<.12;if(left<=-.5){drop(r);continue;}
   const warn=left<1?.72+.28*Math.sin(time*24):1;r.s.m.visible=true;r.s.u.st.value.set(r.k*clamp((left+.5)/.7,0,1)*warn,r.rain,r.fuse?S(r,r.fuse.i):-99);
   const P=r.P,n=Math.min(P.length,NP);let s=0;for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,w=r.rain?.40:.27,wob=.05*Math.sin(s*1.9-time*4);if(i)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const x=P[i][0],y=P[i][1]-w*.62+wob*.4,tp=Math.min(1,Math.min(i,n-1-i)/3+.15)*(r.rain?1:.85);r.s.p.set([x-nx*w*tp,y-ny*w*tp,.02,x+nx*w*tp,y+ny*w*tp,.02],i*6);const e=Math.min(1,Math.min(i,n-1-i)/2+.3);r.s.q.set([s,0,e,s,1,e],i*6);}
   r.s.g.attributes.position.needsUpdate=r.s.g.attributes.q.needsUpdate=true;r.s.g.setDrawRange(0,Math.max(0,n-1)*6);
   if(n>1){const q=P[Math.floor(n/2)];G.glows.push({x:q[0],y:q[1]+.3,k:.5*r.k*clamp(left,0,1),c:0xffc860,m:2.4,pr:1});}}};
// ---- Holding together --------------------------------------------------------------------------------------------------------------------------------------
// W: how long his wings rise before they come down. o.then(held): what follows. o.first: the first time he waits until she has understood.
const B=G.beat={t:-1,W:3,o:{}};G.holdK=0;G.beatK=0;G.holding=false;G.kingWarn=false;
G.wingbeat=(W,o={})=>{if(B.t>=0)return false;Object.assign(B,{t:0,W,o,hit:false,ok:false,wait:0});G.say(o.word||(o.first?'hold-first':'hold'));tone('wingrise',.6,2.6/Math.max(1.6,W));return true;};
G.beatOff=()=>{B.t=-1;B.o={};G.kingWarn=false;G.holding=false;};
let shield=null,clock=null;const meshes=()=>{if(shield)return;const q=(fs,o)=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{uT:U.uT,k:{value:0},b:{value:0},p:{value:0},n:{value:6}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:fs}));m.frustumCulled=false;m.renderOrder=o;m.visible=false;G.scene.add(m);return m;};
  // A round shell of golden light, thickest on the side the wind comes from.
  shield=q('uniform float uT,k,b;varying vec2 v;void main(){float r=length(v);if(r>1.)discard;float a=atan(v.y,v.x),f=pow(r,5.)*smoothstep(1.,.93,r),sh=.72+.28*sin(a*6.-uT*2.2)*sin(a*11.+uT*3.1);vec3 c=mix(vec3(1.5,.92,.30),vec3(1.9,1.6,1.1),f);float o=f*(.55+1.3*b)*sh+.06+.10*b*smoothstep(.2,1.,r);gl_FragColor=vec4(c*o*k,o*k*.25);}',4.5);
  // The time that is left: a ring that closes round her.
  clock=q('uniform float uT,k,p,b;varying vec2 v;void main(){float r=length(v),R=mix(.44,.97,p),w=.016+.016*(1.-p);float o=smoothstep(w,0.,abs(r-R))+.35*smoothstep(.012,0.,abs(r-.44));o*=step(r,1.);vec3 c=mix(vec3(.80,.55,1.35),vec3(1.5,1.05,.4),b);gl_FragColor=vec4(c*o*k,0.);}',4.61);};
const blown=g=>{G.scatter(g);g.stun=.5;const s=B.o.from?Math.sign(g.x-B.o.from)||1:-g.face;g.vx=s*7.5;g.vy=Math.max(g.vy,3.2);g.ground=false;g.y+=.03;g.air=.2;g.red=.6;G.tally.blown=(G.tally.blown||0)+1;G.say(B.o.lost||'blown');};
const beatStep=(dt,g,time)=>{meshes();const held=!!(G.keys.pip||G.pad.pip)&&!G.trip&&G.live&&!g.inSea;
  if(B.t<0){G.kingWarn=false;G.holding=false;G.holdK=damp(G.holdK,0,6,dt);G.beatK=damp(G.beatK,0,4,dt);}
  else{if(G.trip){G.beatOff();return;}
    // The first time the wings wait for her.
    if(B.o.first&&B.t>B.W-.5&&B.t<B.W-.3&&!held&&B.wait<9)B.wait+=dt;else B.t+=dt;
    const t=B.t,W=B.W;G.kingWarn=t<W+1.0;G.holding=G.kingWarn&&held;if(G.holding&&!B.on){tone('holdon',.5,1);}B.on=G.holding;G.holdK=damp(G.holdK,G.holding?1:0,G.holding?7:10,dt);
    // While he draws breath, everything drifts towards him.
    const k=clamp(t/W,0,1);if(t<W&&rnd()<dt*26*k){const d=B.o.from!==undefined?Math.sign(B.o.from-g.x)||1:g.face;G.soft(g.x+rnd(-7,7),g.y+rnd(-.2,4),d*rnd(1,3)*k,rnd(.4,1.6),.08,.4,rnd(.7,1.2),.14*k);}
    if(t>=W&&!B.hit){B.hit=true;B.ok=G.holdK>.35&&G.holding;tone('wingbeat',1,1);tone('wind',.8,.7);G.buzz?.(700,1,.7);G.shake=Math.max(G.shake||0,B.ok?.5:.8);const d=B.o.from!==undefined?Math.sign(g.x-B.o.from)||1:-1;
      for(let n=0;n<5;n++)G.after(n*.13,()=>{G.gustAt(g.x-d*rnd(2,6),g.y+rnd(.2,3.6),d);for(let i=0;i<9;i++)G.soft(g.x-d*rnd(-6,8),g.y+rnd(-.2,4.4),d*rnd(6,13),rnd(-.8,.8),.2,.9,rnd(.5,1),.3);});
      for(const q of G.bubbles)if(!q.cargo)G.popBubble(q,true);for(const r of ribs)if(!r.rain)r.life=Math.min(r.life,r.t+.3);
      if(B.ok){tone('held',.7,1);ring(g.x,g.y+1,0xffd070,36,1.3);G.tally.held=(G.tally.held||0)+1;G.did?.('held');for(const p of G.team)p.trick=0;}else blown(g);}
    G.beatK=t<W?0:Math.sin(clamp((t-W)/1.0,0,1)*PI);if(B.hit)U.uGust.value=Math.max(U.uGust.value,1.35*G.beatK);
    if(t>=W+1.05){const o=B.o,ok=B.ok;B.t=-1;G.kingWarn=G.holding=false;if(ok){for(const p of G.team)p.trick=1.15;if(!o.then&&!o.quiet)G.say('held');}o.then?.(ok);}}
  const S=shield.material.uniforms,C=clock.material.uniforms;shield.visible=G.holdK>.02;if(shield.visible){const R=1.95*(.75+.25*G.holdK)*(1-.06*G.beatK);shield.position.set(g.x,g.y+.95,.1);shield.scale.set(R,R,1);S.k.value=G.holdK;S.b.value=G.beatK;G.glows.push({x:g.x,y:g.y+1,k:.8*G.holdK,c:0xffc860,m:3,pr:5});}
  const on=B.t>=0&&!B.hit&&G.live&&!G.trip;clock.visible=on;if(on){clock.position.set(g.x,g.y+.95,.12);clock.scale.set(4.4,4.4,1);C.k.value=Math.min(1,B.t*3);C.p.value=clamp(1-B.t/B.W,0,1);C.b.value=G.holdK;}
  document.body.classList.toggle('hold',G.kingWarn&&!B.hit);};
// Gold's own glow tells how much light she has left.
let halo=null;G.steppers.push((dt,time,g)=>{beatStep(dt,g,time);ribStep(dt,time);rayStep(dt);const p=gold();if(!p)return;if(!halo)halo=G.spr(0xffc24a,1,0,2.66);const post=!!p.post,left=G.lightLeft(),a=p.away>0?0:post?.0:G.who===5?.16+.34*left:.10;halo.visible=a>.01;halo.position.set(p.x,p.y,0);halo.scale.setScalar((G.who===5?1.5+1.6*left:1.5)*(G.lightOn?1.25:1)*(1+.04*Math.sin(time*5)));halo.material.opacity=a*(G.lightOn?1.3:1);
  if(!post&&!(p.away>0))G.glows.push({x:p.x,y:p.y,k:G.lightOn?1:G.who===5?.45:.22,c:0xffcf70,m:G.lightOn?4.4:2,pr:G.lightOn?4:1});});
})(window.W);
