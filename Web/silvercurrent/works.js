// The big machines of Silvercurrent: the town fountain, the washing line, the crane over the plughole, the lock, the draught in the drain,
// the lighthouse lift and the basket on the long rope. And the light of the crystals under the sand.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,tx=G.tx,{prop,op,puffs,ring,placeIn,done,say,pairBuild,finds,was,lift:carry}=G.tk,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l),TOP=G.TOP,sea=G.sea;
let scene;const X=G.works={};
// A rope between two points, hanging in a bow. It is drawn anew when it moves.
const rope=(N,w,order,col=[.80,.66,.45])=>{const n=(N+1)*2,p=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];for(let i=0;i<=N;i++){uv.set([i/N,0,i/N,1],i*4);if(i<N)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
  const u={...U,len:{value:1},col:{value:new T.Vector3(...col)}},m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,uniforms:u,vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv;vWp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float len,uDread,uEve;uniform vec3 col;varying vec2 v;varying vec3 vWp;void main(){float y=v.y*2.-1.,s=.80+.20*sin((v.x*len*11.+y*1.3)*3.1416);vec3 c=col*s*(.62+.50*y);c*=mix(vec3(1.),vec3(1.05,.72,.62),uEve)*mix(vec3(1.),vec3(.22,.26,.48),uDread);gl_FragColor=vec4(c,smoothstep(1.,.72,abs(y)));}'}));
  m.frustumCulled=false;m.renderOrder=order;scene.add(m);return {m,put(f,L){let a=f(0);for(let i=0;i<=N;i++){const q=f(i/N),b=f(Math.min(1,(i+1)/N)),c=f(Math.max(0,(i-1)/N)),dx=b[0]-c[0],dy=b[1]-c[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*w/2,ny=dx/d*w/2;p.set([q[0]-nx,q[1]-ny,.01,q[0]+nx,q[1]+ny,.01],i*6);}g.attributes.position.needsUpdate=true;u.len.value=L||1;}};};
const plank=(at,w,top,kind='wood')=>{const f={kind,at:x=>Math.abs(x-at.x)<w/2?top():null,span:()=>[at.x-w/2,at.x+w/2]};G.floaters.push(f);return f;};
const drops=(x,y,n,w=.6,v=1)=>{for(let i=0;i<n;i++)G.drop(x+rnd(-w,w),y+rnd(-.2,.3),rnd(-2.2,2.2)*v,rnd(.6,3.6)*v,rnd(.5,1.4));};
const near=(g,x,y,r,h=2.2)=>Math.abs(g.x-x)<r&&Math.abs(g.y-y)<h;
// Something she does with her own hands: the action button, when she stands in front of it.
const hands=[];G.handAt=g=>G.live&&!G.trip&&g.ground&&!g.inSea?hands.find(h=>h.on()&&near(g,h.x,h.y,h.r||1.1,.7)):null;
{const was0=G.thingCast;G.thingCast=g=>{const h=G.handAt(g);if(h){h.go(g);return true;}return was0(g);};}

// ---- The town fountain: Splash wakes it, and it carries her to the roofs -----------------------------------------------------------
const fnt=X.fount={col:null};const fountBuild=p=>{const F=G.founts[0];fnt.F=F;prop('fountain',p,F.x,F.y-.05,F.w,2.36);plank(F,F.w*.80,()=>F.rim,'stone');};
const fountStep=(dt,g)=>{const F=fnt.F;if(!F||!was.fount)return;if(!fnt.col){fnt.col=G.addCol(F.x,{level:F.mouth-.55,a:F.x-3,b:F.x+3,place:F.place},F.top-F.mouth+.40,1e9);fnt.col.keep=true;}
  if(Math.abs(g.x-F.x)>16)return;if(rnd()<dt*34){const a=rnd(-1,1);G.drop(F.x+a*.25,F.mouth-.1,a*rnd(.6,2.0),rnd(2.2,5.5),rnd(.5,1.2));}if(rnd()<dt*30)G.soft(F.x+rnd(-.22,.22),F.mouth-rnd(.05,.35),rnd(-.7,.7),rnd(.3,1.6),.22,.62,rnd(.3,.6),.55);if(rnd()<dt*20)G.drop(F.x+rnd(-1.3,1.3),F.rim+.1,rnd(-.8,.8),rnd(.6,1.8),rnd(.4,.9));if(!g.ground||g.y>F.rim-.1)carry(fnt.col,g,dt,F.y-.1);};

// ---- The washing line --------------------------------------------------------------------------------------------------------------------
const L=G.lineAt,ln=X.line={k:L.k,v:0,push:0,sag:L.sag,ang:0,sway:0};
const LUCKYP=()=>G.team.find(p=>p.id==='lucky');const lineP=t=>[L.x0+(L.x1-L.x0)*t,L.y0+(L.y1-L.y0)*t-ln.sag*4*t*(1-t)*(1+.03*Math.sin((G.time?.()||0)*1.3))];
const lineBuild=p=>{const W=G.winchAt,B=G.brakeAt;ln.rope=rope(44,.075,2.42,[.95,.92,.86]);prop('linepost',p,L.x0,L.b0-.05,Math.max(.36,(L.y0-L.b0+.1)/6.70),2.33);prop('linepost',p,L.x1,L.b1-.05,(L.y1-L.b1+.1)/6.70,2.33);ln.r3=rope(3,.06,2.325,[.95,.92,.86]);ln.frame=prop('winch-frame',p,W.x,W.y-.05,W.w,2.31);ln.wheel=cut(tx['winch-wheel'],[0,0,1,1],W.d,W.d,p,2.32);ln.wheel.position.set(W.x+W.ox,W.y+W.oy,0);
  ln.on=prop('brake',p,B.x,B.y-.05,B.w,2.34);ln.off=prop('brake-off',p,B.x+(B.dx||0),B.y-.05,B.w*(B.k||1),2.34);ln.r2=rope(4,.06,2.30,[.95,.92,.86]);
  const w=L.w,t=tx['dry-lucky'],h=w*t.h/t.w;ln.a=cut(t,[0,0,1,1],w,h,p,2.43);ln.ah=h;const t2=tx['dry-empty'],h2=L.w2*t2.h/t2.w;ln.b=cut(t2,[0,0,1,1],L.w2,h2,p,2.43);ln.bh=h2;finds.lucky={k:'lucky',at:{x:-54,y:16,w:3},a:ln.a,b:ln.b,v:0,s:0,own:true};
  hands.push({x:B.x,y:B.y,r:1.5,on:()=>!was.brake,word:'Pull',go(g){was.brake=1;g.face=Math.sign(B.x-g.x)||1;tone('clank',.7,.8);tone('gears',.4,1.2);G.shake=.2;ln.sway=1;puffs(B.x,B.y+1,5,{a:.3});G.focus={x:-54.4,y:14.6,vh:12.2,t:2.6};done('brake');}});};
const lineStep=(dt,time,g)=>{if(!ln.rope)return;const far=Math.abs(g.x+54)>32||g.y<-3;ln.push=Math.max(0,ln.push-dt);const go=ln.push>0&&was.brake&&ln.k>L.k1;ln.v=damp(ln.v,go?.17:0,go?5:7,dt);const k0=ln.k;ln.k=Math.max(L.k1,ln.k-ln.v*dt);ln.rat=Math.max(0,(ln.rat||0)-dt);
  if(ln.home)ln.homeT=(ln.homeT||0)+dt;else if(LUCKYP().post&&Math.hypot(g.x-ln.lx,(g.y+1-ln.ly)*.9)<1.7){if(!ln.bump){ln.sway=2.6;tone('clank',.18,1.6);say('h_line');}ln.bump=1;}else ln.bump=0;if(k0>L.k1&&ln.k<=L.k1&&!ln.home){ln.home=true;tone('clank',.5,1.2);}ln.sag=damp(ln.sag,was.brake&&!ln.home?L.sag*1.5:L.sag,2.2,dt);ln.sway=damp(ln.sway,Math.abs(ln.v)>.02?.5:.12,1.2,dt);ln.ang+=ln.v*dt*26;if(far&&!ln.first)return;ln.first=false;
  ln.wheel.rotation.z=ln.ang+(ln.rat>0?Math.sin(time*58)*.02:0);const W=G.winchAt,B=G.brakeAt;ln.rope.put(lineP,16);ln.r2.put(t=>[L.x1+(B.x-.12-L.x1)*t,L.y1+(B.y+(was.brake?.3:.95)-L.y1)*t-(was.brake?.5:0)*4*t*(1-t)],5);ln.r3.put(t=>[W.x+.45+(L.x0-W.x-.45)*t,W.y+W.oy+.35+(L.y0-W.y-W.oy-.35)*t],3);op(ln.on,was.brake?0:1);op(ln.off,was.brake?1:0);
  const [x,y]=lineP(ln.k),[x2,y2]=lineP(ln.k+.03),a=Math.atan2(y2-y,x2-x)*.8,sw=Math.sin(time*1.7)*.05*(.4+ln.sway)+(finds.lucky.s||0)*Math.sin(time*31)*.012;
  // The rope of the picture (a little below its upper edge) lies on the rope of the line.
  const hang=(m,h,f)=>{const dy=-(.5-f)*h;m.rotation.z=a+sw;m.position.set(x-Math.sin(a+sw)*dy,y+Math.cos(a+sw)*dy,0);};hang(ln.a,ln.ah,.145);hang(ln.b,ln.bh,L.f2);const D=G.lair.lucky;D[0]=ln.lx=x-.7;D[1]=ln.ly=y-.62;finds.lucky.at.x=x;finds.lucky.at.y=y-1.2;};

// ---- The crane that pulls the king's plug ----------------------------------------------------------------------------------------------
const cr=X.crane={lift:0,push:0,ang:0,v:0},P=G.plugAt,H=G.hole;
const craneBuild=p=>{const C=G.craneAt,W=G.wheelC;prop('crane-dry',p,C.x,C.y,C.w,2.29).scale.x=-1;cr.w=cut(tx.paddle,[0,0,1,1],W.r*2,W.r*2,p,2.31);cr.w.position.set(W.x,W.y,0);cr.p=prop('plug-top',p,P.x,TOP,P.w,2.30);cr.h=cr.p.userData.h;cr.r1=rope(2,.09,2.295);cr.r2=rope(8,.07,2.28);plank(P,P.w-.1,()=>cr.top??TOP,'stone');if(was.plug)cr.lift=1;cr.first=true;};
const craneStep=(dt,time,g)=>{if(!cr.p)return;const C=G.craneAt,W=G.wheelC;cr.push=Math.max(0,cr.push-dt);const l0=cr.lift,can=placeIn('reef')&&placeIn('deep');if(was.plug)cr.lift=Math.min(1,cr.lift+dt/1.6);else if(cr.push>0)cr.lift=Math.min(can?1:.3,cr.lift+dt/2.5);else cr.lift=Math.max(0,cr.lift-dt/(G.D.soft?26:7));
  if(cr.push>0&&!can&&cr.lift>=.3&&!cr.told){cr.told=true;say('wait');}
  if(!was.plug&&cr.lift>=1){was.plug=1;tone('clank',.7,.8);tone('pop',.6,.5);G.shake=.35;puffs(P.x,TOP+.4,12,{w:1.6,a:.4});done('plug');}
  if(l0<.02&&cr.lift>=.02&&cr.push>0){tone('pop',.8,.42);for(let i=0;i<14;i++)G.soft(P.x+rnd(-1.4,1.4),TOP+.2,rnd(-.8,.8),rnd(.4,1.6),.2,.8,rnd(.8,1.5),.4);}
  H.open=cr.lift>.55;cr.v=damp(cr.v,(cr.lift-l0)/Math.max(dt,1e-3),8,dt);cr.ang-=cr.v*dt*9;if(Math.abs(g.x-P.x)>30&&!cr.first)return;cr.first=false;cr.w.rotation.z=cr.ang;const e=cr.lift*cr.lift*(3-2*cr.lift),y=TOP-1.38+e*P.up+(cr.lift>.98?.03*Math.sin(time*.9):0);cr.top=y+cr.h*.58;cr.p.position.y=y+cr.h/2;cr.p.rotation.z=e*.02*Math.sin(time*1.1);
  const ry=y+cr.h-.08;cr.r1.put(t=>[P.x+.02,ry+(C.py-ry)*t],C.py-ry);cr.r2.put(t=>[P.x-.2+(W.x-P.x+.2)*t,C.py+.18+(W.y+.4-C.py-.18)*t-.25*4*t*(1-t)],4);if(cr.push>0&&rnd()<dt*30)G.drop(W.x+rnd(-1,1),W.y+rnd(-1,1),rnd(-1.5,1.5),rnd(0,2.4),rnd(.5,1.1));
  if(cr.lift>.02&&cr.lift<1&&g.ground&&Math.abs(g.x-P.x)<P.w/2&&Math.abs(g.y-cr.top)<.4)g.y=cr.top;};

// ---- The lock: fill it, and the boat brings her up to the scullery ----------------------------------------------------------------------
const lk=X.lock={w:G.waters[0]};
const lockBuild=p=>{const B=G.lockAt;lk.m=prop('boat-1',p,B.x,lk.w.L-.5,B.boat,2.45);plank({get x(){return lk.x??B.x;}},B.boat*.8,()=>lk.y+.52);if(was.lock)lk.w.L=lk.w.to=lk.w.high;lk.y=lk.w.L-.27;};
const lockStep=(dt,time,g)=>{const w=lk.w,B=G.lockAt;if(!lk.m)return;if(was.lock)w.to=w.high;const up=w.to>w.L+.01;w.L=up?Math.min(w.to,w.L+1.15*dt):w.L;if(!was.lock&&w.L>=w.high-.02){was.lock=1;tone('star',.4,.9);done('lock');}
  if(Math.abs(g.x-B.x)>22)return;lk.fl=damp(lk.fl||0,up?1:0,4,dt);if(up){if(rnd()<dt*30)drops(rnd(w.a+.3,w.b-.3),w.L,1);G.loopVol.fall=Math.max(G.loopVol.fall||0,.18);}
  const x=lk.x=B.x+.5*Math.sin(time*.37),on=g.ground&&!g.inSea&&Math.abs(g.x-x)<B.boat*.4&&Math.abs(g.y-lk.y-.52)<.25,l0=lk.y;lk.dip=damp(lk.dip||0,on?.10:0,5,dt);lk.y=w.L-.27+.02*Math.sin(time*1.4)-lk.dip;if(on)g.y+=lk.y-l0;lk.m.position.set(x,lk.y-.03+lk.m.userData.h/2,0);lk.m.rotation.z=Math.sin(time*.9)*.03;};

// ---- The draught in the drain: out of the caves, up to the fish stall ------------------------------------------------------------------
const D=G.drain,dr=X.drain={};G.vents.push({x:D.x,y0:-14.4,y1:TOP+.2,w:.8,v:6.2});
const drainStep=(dt,time,g)=>{if(G.part(g.y,g.x)!==3||g.x<-8)return;if(rnd()<dt*22)G.spark(D.x+rnd(-.65,.65),rnd(-14.4,-4.6),.1,rnd(-.06,.06),rnd(1.6,3),[1.1,1.0,.75],rnd(.7,1.4),0,.1);if(rnd()<dt*8)G.soft(D.x+rnd(-.5,.5),rnd(-14.4,-6),0,rnd(1.6,2.6),.12,.42,rnd(.8,1.3),.20);
  const d=Math.abs(g.x-D.x);if(G.trip||g.inSea||g.rib||g.y>TOP+.35){dr.t=0;return;}if(g.ground)dr.t=d<.62&&Math.abs(g.vx)<1.2?(dr.t||0)+dt:0;if(d<.82&&(!g.ground||dr.t>.22)){if(g.ground){tone('float',.4,.9);tone('wind',.25,1.2);if(!dr.said&&G.live){dr.said=true;done('draught');}}g.ground=false;g.air=Math.max(.2,g.air);g.held=false;g.vy=damp(g.vy,6.6,7,dt);if(!(G.keys.left||G.keys.right||G.pad.x))g.x=damp(g.x,D.x,2.2,dt);}};

// ---- The lift in the lighthouse: water in the bucket, and up it goes ------------------------------------------------------------------
const A=G.liftAt,lf=X.lift={k:0,full:0,t:0};
const liftBuild=p=>{lf.p=prop('lift',p,A.x,A.y0,A.w,2.36);lf.a=prop('bucket',p,A.bx,A.b1,A.bw,2.37);lf.b=prop('bucket-full',p,A.bx,A.b1,A.bw,2.37);lf.r1=rope(1,.07,2.345);lf.r2=rope(1,.07,2.345);lf.y=A.y0+.2;plank(A,A.w-.1,()=>lf.y);pairBuild('blaze',p,'lens-blaze','lens',G.lensAt,{order:2.34});lf.g=[spr(0xffc878,3.4,0,2.35),spr(0xff9a48,9,0,2.2)];for(const s of lf.g)s.position.set(G.lensAt.x,G.lensAt.y+1.2,0);lf.first=true;};
const liftStep=(dt,time,g)=>{if(!lf.p||Math.abs(g.x-A.x)>30&&!lf.first)return;lf.first=false;const on=g.ground&&!G.trip&&Math.abs(g.x-A.x)<A.w/2&&Math.abs(g.y-lf.y)<.35;
  if(lf.full>0){lf.k=Math.min(1,lf.k+dt/4.2);if(lf.k>=1){lf.t=on?0:lf.t+dt;if(!lf.rang){lf.rang=true;tone('clank',.5,1.1);}if(lf.t>4){lf.full=0;tone('fall',.3,1.2);}}}else{lf.k=Math.max(0,lf.k-dt/3.4);lf.rang=false;}
  const e=sstep(0,1,lf.k),y0=lf.y;lf.y=A.y0+.2+(A.y1-A.y0-.2)*e;if(on)g.y=lf.y;if(lf.full>0&&lf.k>.02&&lf.k<1&&!G.trip&&!g.rib&&Math.abs(g.x-A.x)<A.w/2+.25&&g.y>lf.y-.5&&g.y<lf.y+3.4){const m=A.w/2-.3;if(Math.abs(g.x-A.x)>m){g.x=A.x+Math.sign(g.x-A.x)*m;g.vx=0;}}lf.p.position.y=lf.y-.24+lf.p.userData.h/2;const by=A.b1+(A.b0-A.b1)*e,sw=Math.sin(time*1.2)*.02;for(const m of [lf.a,lf.b]){m.position.set(A.bx,by+m.userData.h/2,0);m.rotation.z=sw;}op(lf.a,lf.full>0?0:1);op(lf.b,lf.full>0?1:0);
  lf.r1.put(t=>[A.x,lf.y+1.08+(A.y1+.2-lf.y-1.08)*t],A.y1-lf.y);lf.r2.put(t=>[A.bx,by+lf.a.userData.h-.05+(A.y1-.35-by-lf.a.userData.h+.05)*t],8);if(lf.k>0&&lf.k<1&&rnd()<dt*14)G.drop(A.bx+rnd(-.4,.4),by+1.0,rnd(-.4,.4),rnd(-.2,.6),rnd(.4,.9));if(lf.k>0&&lf.k<1&&lf.full>0&&(lf.c=(lf.c||0)-dt)<=0){lf.c=.42;tone('clank',.12,1.7);}
  const lit=G.team.find(p=>p.id==='blaze').post?1:.25,f=lit*(1+.08*Math.sin(time*2.1));lf.g[0].material.opacity=.42*f;lf.g[1].material.opacity=.16*f;};

// ---- The basket on the long rope: from the lighthouse over the whole harbour to the sea tower -------------------------------------
const C=G.cable,bk=X.basket={u:0,t:0,v:0},CL=Math.hypot(C.x1-C.x0,C.y1-C.y0),cabP=t=>[C.x0+(C.x1-C.x0)*t,C.y0+(C.y1-C.y0)*t-C.sag*4*t*(1-t)];
const cableBuild=p=>{const t=tx.basket,w=C.w,h=w*t.h/t.w;bk.h=h;bk.a=cut(t,[0,0,1,1],w,h,p,2.45);bk.f=cut(t,[0,C.cut,1,1],w,h*(1-C.cut),p,4.45);bk.rope=rope(40,.10,2.40,[.42,.36,.30]);bk.rope.put(cabP,CL);const T0=G.cableEnd;if(T0){rope(6,.10,2.40,[.42,.36,.30]).put(t=>[C.x1+(T0[0]-C.x1)*t,C.y1+(T0[1]-C.y1)*t-.03*4*t*(1-t)],1.8);for(let i=0;i<4;i++)rope(3,.10,2.41,[.46,.39,.32]).put(t=>[T0[0]+.05+(t-.5)*T0[2],T0[1]+.14-i*.09+(t-.5)*.05-.05*4*t*(1-t)],.5);}prop('linepost',p,C.x0+.1,A.y1-.05,(C.y0-A.y1+.1)/6.70,2.33);bk.first=true;
  bk.fl={kind:'wood',at:x=>!G.trip&&bk.v===0&&Math.abs(x-bk.x)<w*.36?bk.y:null,span:()=>[bk.x-w*.36,bk.x+w*.36]};G.floaters.push(bk.fl);hands.push({get x(){return bk.x;},get y(){return bk.y;},r:.95,on:()=>bk.u===0&&bk.v===0,word:'Ride',go:board});};
const board=g=>{if(G.trip||bk.u>0||!placeIn('bed')||!placeIn('bedup')||!placeIn('mill'))return;G.trip={k:'cable',t:0};g.x=bk.x;g.y=bk.y;g.vx=g.vy=0;g.face=-1;g.ground=true;g.rib=null;bk.v=.6;tone('gears',.5,1.1);tone('wind',.4,.9);done('zip');};
const cableStep=(dt,time,g)=>{if(!bk.a)return;const t=G.trip,ride=t?.k==='cable';
  if(ride){const u=bk.u,want=u>.90?Math.max(1.6,C.v*(1-u)/.10):C.v;bk.v=damp(bk.v,want,u>.9?6:.9,dt);bk.u=Math.min(1,u+bk.v/CL*dt);G.frame={y:0,vh:Math.max(11.2,18/G.cam.aspect)};if(rnd()<dt*3)G.gustAt?.(g.x-3,g.y+rnd(-1,3),-1);U.uGust.value=Math.max(U.uGust.value,.12);if((bk.c=(bk.c||0)-dt)<=0){bk.c=.55;tone('wheel',.10,1.8);}
    if(bk.u>=1){bk.v=0;G.trip=null;g.vx=-3.4;g.vy=4.2;g.ground=false;g.air=.2;g.x-=.3;tone('clank',.5,.9);bk.t=0;done('zipped');}}
  else if(bk.u>0){bk.t+=dt;if(bk.t>2.4){bk.v=.001;bk.u=Math.max(0,bk.u-dt*.22);if(bk.u===0){bk.v=0;bk.t=0;}}}
  const [x,y]=cabP(bk.u),sw=Math.sin(time*(ride?2.1:1.2))*(ride?.05:.02)+(ride?-.05*Math.min(1,bk.v/6):0);bk.x=x+Math.sin(sw)*C.drop;bk.y=y-C.drop;if(ride){g.x=bk.x;g.y=bk.y;g.vx=0;g.ground=true;g.air=0;}
  if(Math.abs(g.x-bk.x)>26&&!bk.first)return;bk.first=false;const cy=y-Math.cos(sw)*bk.h/2+.10,cx=x+Math.sin(sw)*bk.h/2;bk.a.position.set(cx,cy,0);bk.a.rotation.z=sw;const o=bk.h*C.cut/2;bk.f.position.set(cx+Math.sin(sw)*o,cy-Math.cos(sw)*o,0);bk.f.rotation.z=sw;
  // Whoever steps in and stands still is taken along.
  if(!t&&bk.u===0&&g.ground&&Math.abs(g.x-bk.x)<.6&&Math.abs(g.y-bk.y)<.2&&Math.abs(g.vx)<.4){if((bk.s=(bk.s||0)+dt)>1.1)board(g);}else bk.s=0;};

// ---- What Splash can do to them ------------------------------------------------------------------------------------------------------------
const aim=(id,g,Q)=>{if(id!=='splash')return;const p=G.part(g.y,g.x);
  if(p===1){const F=fnt.F;if(F&&!was.fount&&g.y<F.y+4)Q.push([F.x,F.mouth-.4,-2.2,()=>{was.fount=1;tone('waterrise',.6,1);tone('jet',.5,.9);G.shake=.2;drops(F.x,F.mouth,40,.4,1.5);done('fountain');}]);
    const W=G.winchAt;if(ln.wheel&&ln.k>L.k1)Q.push([W.x+W.ox,W.y+1.0,-2.2,()=>{drops(W.x,W.y+1.2,16);if(!was.brake){ln.rat=.5;tone('clank',.45,1.3);done('brakeon');return;}ln.push=Math.max(ln.push,1.15);tone('wheel',.45,1.1);done('hauling');}]);
    const c=G.wheelC;if(cr.p&&!was.plug)Q.push([c.x,c.y,-2,()=>{cr.push=Math.max(cr.push,1.0);tone('wheel',.45,.9);drops(c.x,c.y+.6,16);}]);
    if(lf.p&&!(lf.full>0)&&Math.abs(g.x-A.bx)<6&&g.y<A.y1-2)Q.push([A.bx,A.b1+(A.b0-A.b1)*sstep(0,1,lf.k)+.9,-2.6,()=>{lf.full=1;lf.t=0;tone('splash',.5,1);tone('wheel',.4,.8);drops(A.bx,A.b1+1.4,22);done('lift');}]);}
  if(p===3){const w=lk.w;if(lk.m&&g.x<w.b+7&&w.to<w.high)Q.push([clamp(g.x+g.face*2,w.a+.8,w.b-.8),clamp(g.y+.4,w.L+.3,w.high+2.6),-2.4,()=>{w.to=Math.min(w.high,Math.max(w.to,w.L)+1.95);tone('waterrise',.55,1);tone('spray',.3,.9);drops(clamp(g.x+g.face*2,w.a+.8,w.b-.8),w.L+.3,26,.8,1.2);done('filling');}]);}};
// Still water under the sand answers to Splash and Frost as the sea does.
const waterAim=(id,g,Q)=>{const w=G.part(g.y,g.x)===3&&G.waters[1];if(!w||g.x<w.a-3||g.x>w.b+3)return;const x=clamp(g.x+g.face*(g.inSea?.3:1.9),w.a+1.1,w.b-1.1);if(id==='splash')Q.push([x,w.L+.3,.4,()=>{G.addCol(x,{level:w.L,a:w.a,b:w.b},4.6,G.D.soft?7:5);done('column');}]);if(id==='frost')Q.push([x,w.L+.1,.5,()=>{G.addIce('step',x,w.L+.30,{w:2.9,h:1.05,half:1.3,life:12*G.D.ice});tone('frost',.45,1);}]);};
{const a0=G.thingAim;G.thingAim=(id,g,Q)=>{a0(id,g,Q);aim(id,g,Q);waterAim(id,g,Q);};}

// ---- The crystals light her as she passes --------------------------------------------------------------------------------------------------
const glow=(time,g)=>{if(G.part(g.y,g.x)!==3)return;for(const [x,y,rose] of G.crystals){const d=Math.hypot(x-g.x,y-g.y-1);if(d>11)continue;G.glows.push({x,y:y+.3,k:(.62+.14*Math.sin(time*1.25+x*.9))*(1-sstep(7,11,d)),c:rose?0xff62d8:0x3fe0ff,m:2.4,pr:0});if(rnd()<.012)G.spark(x+rnd(-.6,.6),y+rnd(-.3,.9),.1,rnd(-.08,.08),rnd(.1,.4),rose?[1.3,.5,1.1]:[.4,1.1,1.3],rnd(.8,1.8),0,.2);}};

// ---- The sluice gates: oak and brass, they come up out of the sand together with the sea and hold it at its two open ends ----------------------------
const gates=[];const gateBuild=(x,p)=>{const m=prop('sluice',p,x,0,.44,5.05);m.position.z=0;m.visible=false;const f=m.material.fragmentShader,v=m.material.vertexShader;m.onBeforeRender=()=>{};gates.push(m);};
const gateStep=()=>{const s=G.sea,e=s.k*s.k*(3-2*s.k);for(const m of gates){const {w,h}=m.userData,up=Math.max(.001,Math.min(h,(s.y+.42-G.TOP)*e)),on=s.k>.01;m.visible=on;if(!on)continue;const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,m.geometry.attributes.position.getY(i)>0?1:1-up/h);uv.needsUpdate=true;m.scale.y=up/h;m.position.y=G.TOP+up/2;}};

const LOAD={town:['fountain','pool-splash','pool-empty'],hill:['linepost','winch-frame','winch-wheel','brake','brake-off','dry-lucky','dry-empty'],pier:['crane-dry','paddle','plug-top','sluice'],reef:['boat-1','sink-pip','sink'],light:['sluice','lift','bucket','bucket-full','lens-blaze','lens','basket','linepost']};
const DO={town:p=>{fountBuild(p);pairBuild('splash',p,'pool-splash','pool-empty',G.tubAt);},hill:lineBuild,pier:p=>{craneBuild(p);gateBuild(19.35,p);},reef:p=>{lockBuild(p);pairBuild('pip',p,'sink-pip','sink',G.sinkAt);},light:p=>{gateBuild(57.02,p);liftBuild(p);cableBuild(p);}};
const b0=G.thingsBuild;G.thingsBuild=async(sc,id)=>{scene=sc;await b0(sc,id);const p=G.placeOf(id),more=[...(LOAD[id]||[]),...new Set((G.decor[id]||[]).map(d=>d[0]))];if(more.length)await G.loadTx(more);DO[id]?.(p);for(const [n,x,y,w,o,f] of G.decor[id]||[]){const m=prop(n,p,x,y-.05,w,o||2.27);if(f)m.scale.x=-1;}};
const s0=G.thingStep;G.thingStep=(dt,time,g)=>{s0(dt,time,g);if(g.y>30||g.y<-20)return;fountStep(dt,g);lineStep(dt,time,g);craneStep(dt,time,g);lockStep(dt,time,g);drainStep(dt,time,g);liftStep(dt,time,g);cableStep(dt,time,g);gateStep();glow(time,g);};
const set0=G.thingsSet;G.thingsSet=s=>{set0(s);if(was.brake&&!G.team.find(p=>p.id==='lucky').post){ln.k=L.k1;ln.home=true;}if(was.plug)cr.lift=1;if(was.lock){lk.w.L=lk.w.to=lk.w.high;}ln.first=cr.first=lf.first=bk.first=true;};
})(window.W);
