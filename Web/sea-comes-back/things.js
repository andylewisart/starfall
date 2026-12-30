// What there is in the tower: five lonely jobs, a valve, old pipes, a boiler, a horn, a bathtub and the great lamp. And how it all ends.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),F=G.flood;
let scene;const stars=G.stars=[];G.glows=[];G.finished=false;const WHO={pip:0,frost:1,blaze:2,splash:3,lucky:4};
const inPlace=(y,id)=>{const p=G.places.find(p=>p.id===id);return y>=p.yo[0]&&y<p.yo[1];};
const starPic=G.paint(q=>{q.shadowColor='#ffb030';q.shadowBlur=26;q.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?44:92;q.lineTo(128+Math.cos(a)*r,132+Math.sin(a)*r);}q.closePath();const g=q.createRadialGradient(112,104,8,128,132,96);g.addColorStop(0,'#fff6c8');g.addColorStop(.45,'#ffd05a');g.addColorStop(1,'#f08a1c');q.fillStyle=g;q.strokeStyle=g;q.lineWidth=20;q.stroke();q.fill();});
const starsFor=id=>{for(const [x,y] of G.starSpots)if(inPlace(y,id)){const m=G.charm(starPic,.80,2.9),h=spr(0xffc860,.95,.26,2.85);stars.push({x,y,m,h,ph:x*3.1,got:0});}};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4)*(o.v||1),rnd(.6,1.4)*(o.v||1),.3,.95,rnd(.9,1.8),o.a||.5,o.warm||0,.2);};
const team=id=>G.team[WHO[id]];

// ---- The dragons leave their posts ------------------------------------------------------------------------------------------------------------
for(const k in G.posts)team(k).post=G.posts[k];for(const p of G.team){[p.x,p.y]=p.post;}G.who=3;let found=0;
const join=(p,far)=>{p.post=null;p.call=1;found++;G.found=found;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.122,1.26,1.498,1.682][found-1]||1);tone('bubble',.25,1.4);say('join-'+p.id);G.hud();G.pickHud();
  const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
const postStep=g=>{if(!G.live||G.trip)return;for(const p of G.team)if(p.post&&(valve.n||p.id==='splash')){const d=Math.hypot(g.x-p.x,(g.y+1-p.y)*.9);if(d<(p.id==='splash'?2.3:3.3))join(p);else if(F.ph==='climb'&&F.L>p.post[1]-1.8||g.y>p.post[1]+7)join(p,true);}};

// ---- The king's gate over the cave, and the wheel that moves both the gate and the sluice ------------------------------------------------------------------------------------------------------------
const valve=G.valve={a:0,v:0,n:0};let door,jet,gate=[],gk=0,shutT=0;
const caveBuild=pl=>{const V=G.valveAt,S=G.sluiceAt;door=cut(tx.sluice,[0,0,1,1],S.r*2,S.r*2,pl,2.3);door.position.set(S.x,S.y,0);valve.m=cut(tx.valve,[0,0,1,1],V.r*2,V.r*2,pl,2.45);valve.m.position.set(V.x,V.y,0);
  const A=G.gateAt,w=(A.x1-A.x0)/2;gate=[0,1].map(i=>{const m=cut(tx.gate,[i/2,0,(i+1)/2,1],w+.03,A.h,pl,2.35,{win:[A.x0,A.x1,-999,999]});m.position.set(A.x0+w*(i+.5),A.y,0);return m;});};
const openIt=()=>{if(valve.n)return;valve.n=1;valve.t=0;tone('wheel',.6,.9);tone('gears',.5,.9);say('valve');};
// It slides into the walls to both sides, slowly at first, and stays there.
const T1=.7,T2=2.3,TB=3.0;const gateStep=(dt,g)=>{if(!gate.length)return;const A=G.gateAt,w=(A.x1-A.x0)/2;if(valve.n){const t=valve.t;gk=sstep(T1,T2,t);if(t>T1&&t<T2){G.shake=Math.max(G.shake||0,.12);if(rnd()<dt*22)G.soft(rnd(A.x0,A.x1),A.y-.3,rnd(-.3,.3),rnd(-.8,-.2),.10,.4,rnd(.5,1),.4);}if(G.gateShut&&gk>.45)G.gateShut=false;}
  gate.forEach((m,i)=>{m.visible=gk<.995;m.position.x=A.x0+w*(i+.5)+(i?1:-1)*gk*(w+.05);});
  if(!valve.n&&G.live&&g.y>9.6&&!valve.up){valve.up=true;say('shut');}if(!valve.n&&g.y+1.62>G.roof(g.x,g.y)-.05&&g.vy>=0&&!g.ground&&(shutT-=dt)<=0){shutT=.6;tone('ram',.22,1.5);G.shake=Math.max(G.shake||0,.12);for(let i=0;i<5;i++)G.soft(g.x+rnd(-.4,.4),g.y+1.7,rnd(-.4,.4),rnd(-.6,0),.08,.3,rnd(.4,.8),.4);}else if(shutT>0)shutT-=dt;};
const floodJet=(x,y,d,L,w,o={})=>G.fxPlay('jet',{order:o.order||2.75,loop:G.FX?.jet?.loop,rate:1.7,base:o.base||.14,sea:1,place:q=>{const k=o.k?o.k():1;q.m.scale.set(w,L*k,1);q.m.rotation.z=-d*PI/2;q.m.position.set(x+d*L*k/2,y,0);q.op=Math.min(1,k*1.5)*(o.op??1);}});
const valveStep=(dt,time,g)=>{if(!valve.m)return;const S=G.sluiceAt;gateStep(dt,g);valve.v=damp(valve.v,valve.n&&valve.t<TB?-9:0,valve.n?3:4,dt);valve.a+=valve.v*dt;valve.m.rotation.z=valve.a;
  if(!valve.n){if(!valve.said&&G.live&&!team('splash').post&&Math.abs(g.x-G.valveAt.x)<3.6&&g.y<4){valve.said=true;say('sluice');}if(!valve.alone&&G.live&&team('splash').post&&Math.abs(g.x-G.valveAt.x)<2.2&&g.y<4){valve.alone=true;say('alone');}return;}
  const t0=valve.t;valve.t+=dt;const t=valve.t,at=s=>t0<=s&&t>s;if(t<TB+.5){const a=G.cam.aspect;G.focus={x:a<1?4.6:a<1.5?3:2.2,y:6.4,vh:Math.min(15.4,23.4/a),t:.3};}
  if(t>1.5&&t<TB){G.shake=Math.max(G.shake||0,.10+.16*t/TB);door.position.x=S.x+Math.sin(time*60)*.02*t;if(rnd()<dt*30*t)G.drop(S.x-rnd(.9,1.4),S.y+rnd(-1.3,1.3),rnd(-5,-2),rnd(-.5,1.5),rnd(.5,1.3));}if(at(T1)){tone('ram',.35,1.2);tone('gears',.45,.7);}if(at(T2)){tone('ram',.5,.9);}if(at(2.2)){tone('ram',.6,.7);say('hear');}
  if(at(TB)){tone('gateburst',.95,1);tone('waterrise',.5,.7);G.shake=1.1;G.buzz?.(900,1,.9);door.u=1;door.vx=-9;door.vy=5;jet=floodJet(S.x+1.7,S.y,-1,11,3.9,{base:.2,k:()=>jet?Math.min(1,(valve.t-TB)/.22)*(F.L>S.y+1?Math.max(0,1-(F.L-S.y-1)*.8):1):.1,order:3.25});for(let i=0;i<60;i++)G.drop(S.x-1,S.y+rnd(-1.4,1.4),rnd(-13,-3),rnd(-1,6),rnd(.8,2));puffs(S.x-1.4,S.y,14,{w:2,h:4,v:2});if(g.x>1&&g.y<3.4){g.vx=-7;g.vy=7.5;g.ground=false;g.air=.2;g.stun=.3;g.bounced=.4;G.FM.next='hop';G.FM.s='idle';}G.floodStart();F.k=0;say('climb');G.did?.('sea');}
  if(t>TB){if(F.ph==='climb')F.k=damp(F.k,1,3,dt);if(door.u){door.vy-=20*dt;door.position.x+=door.vx*dt;door.position.y+=door.vy*dt;door.rotation.z-=door.vx/S.r*dt;if(door.position.y<S.r-.05&&door.vy<0){door.position.y=S.r-.05;door.vy=door.hop?0:4.2;if(!door.hop)tone('ram',.5,.8);door.hop=1;}door.vx*=Math.exp(-.7*dt);if(door.position.x<-.2){door.position.x=-.2;door.vx=Math.abs(door.vx)*.3;}if(F.L>S.r*2+.4){door.visible=false;door.u=0;}}if(t<TB+4.5&&rnd()<dt*70)G.drop(S.x-rnd(1,7),S.y+rnd(-.8,.6),rnd(-8,-2),rnd(-1,3),rnd(.6,1.6));if(jet&&F.L>S.y+2.4&&!jet.dead)jet.dead=true;}};

// ---- Water bursts in through old pipes and round windows, just ahead of the flood ----------------------------------------------------------------------------------
const bursts=(G.burstsAt||[]).map(b=>({...b,on:false,t:0}));
const burstStep=dt=>{for(const b of bursts){if(!b.on){if(F.ph==='climb'&&F.L>b.y-(b.lead||5)){b.on=true;b.t=0;tone('snap',.35,rnd(.9,1.2));tone('jet',.5,.8);tone('spray',.4,.9);G.shake=Math.max(G.shake||0,.5);b.q=floodJet(b.x-b.d*.3,b.y,b.d,b.L||4.6,b.w||1.7,{k:()=>Math.min(1,b.t/.25)*clamp((b.y+.9-F.L)/.9,0,1)});for(let i=0;i<22;i++)G.drop(b.x,b.y+rnd(-.4,.4),b.d*rnd(2,9),rnd(-1,3),rnd(.6,1.6));}continue;}
  if(b.q){b.t+=dt;if(rnd()<dt*16)G.drop(b.x+b.d*rnd(.5,3.4),b.y+rnd(-.3,.2),b.d*rnd(1,5),rnd(-.6,1.4),rnd(.5,1.3));if(F.L>b.y+1){b.q.dead=true;b.q=null;}}}};

// ---- Water out of old pipes: frozen, it makes stairs -----------------------------------------------------------------------------------------------------------
const pours=G.poursS=[];const pumpBuild=pl=>{for(const p of G.pours){const q={...p,k:1,ice:0,fi:0};q.fx=G.fxPlay('jet',{order:2.55,loop:G.FX?.jet?.loop,rate:1.6,from:pours.length*4,place:f=>{const lo=Math.max(q.y0,F.L,gk<.4?G.gateAt.y+.42:-9),L=Math.max(.3,(q.y1-lo)*1.06);f.m.rotation.z=0;f.m.scale.set(1.75,-L*Math.max(.05,q.k),1);f.m.position.set(q.x,q.y1-L*Math.max(.05,q.k)/2+.05,0);f.op=.9*Math.min(1,q.k*1.4);}});q.im=cut(tx.pillar,[0,0,1,1],1.15,(q.y1-q.s)*1.0,pl,2.56,{cold:1});q.im.rotation.z=PI;q.im.position.set(q.x,(q.y1+q.s)/2+.1,0);q.im.visible=false;pours.push(q);}
  G.kettle=boiler.m=cut(tx.boiler,[0,0,1,1],3.4,3.4*tx.boiler.h/tx.boiler.w,pl,2.42);boiler.m.position.set(G.boilerAt.x,G.boilerAt.y-boiler.m.geometry.parameters.height/2+.10,0);boiler.g=spr(0xff8a30,2.4,0,2.44);boiler.g.position.set(G.boilerAt.x,G.boilerAt.y-.9,0);};
const freezePours=()=>{pours.forEach((q,i)=>G.after(.02+i*.10,()=>{q.ice=10;G.addIce('step',q.x,q.s,{w:2.5,h:1.05,half:1.14,life:10});for(let k=0;k<12;k++)G.spark(q.x+rnd(-.4,.4),rnd(q.s,q.y1),.2,rnd(-.8,.8),rnd(-.4,1.2),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);tone('icefree',.34,1.1+i*.14);}));tone('icebridge',.5,1.1);say('stairs');};
const pourStep=(dt,time)=>{for(const q of pours){const was=q.ice;q.ice=Math.max(0,q.ice-dt);const fl=!(q.ice>0);if(was>0&&fl){tone('icefree',.3,.9);for(let i=0;i<14;i++)G.drop(q.x+rnd(-.4,.4),rnd(q.s,q.y1),rnd(-1.2,1.2),rnd(-.4,1.4),rnd(.5,1.2));}q.k=damp(q.k,fl?1:.02,fl?5:14,dt);q.fi=damp(q.fi,fl?0:1,fl?14:9,dt);q.im.visible=q.fi>.03;if(q.im.visible){q.im.material.uniforms.op.value=Math.min(1,q.fi*1.3);q.im.position.x=q.x+(q.ice<2.2?Math.sin(time*46)*.015:0);}
  if(q.fx&&q.y1<F.L-.4){q.fx.dead=true;q.fx=null;}if(fl&&q.fx&&G.here?.def.id==='pump'&&rnd()<dt*14)G.drop(q.x+rnd(-.3,.3),Math.max(q.y0,F.L,gk<.4?G.gateAt.y+.25:-9)+.1,rnd(-1.4,1.4),rnd(.6,2.2),rnd(.4,1));}};

// ---- The boiler under a brass plate: one breath of fire, and it blows ---------------------------------------------------------------------------------------------
const boiler=G.boiler={hot:0,t:0,n:0};
const heat=()=>{boiler.hot=9;boiler.t=.34;tone('fire',.5,.8);tone('boil',.2,1);say('boiler');};
const boilStep=(dt,time,g)=>{if(!boiler.m)return;const B=G.boilerAt;boiler.hot=Math.max(0,boiler.hot-dt);boiler.t-=dt;boiler.k=damp(boiler.k||0,boiler.hot>0?1:0,4,dt);boiler.g.material.opacity=.5*boiler.k*(1+.1*Math.sin(time*13));boiler.g.visible=boiler.k>.02;if(boiler.k>.05)G.glows.push({x:B.x,y:B.y-.6,k:boiler.k,c:0xff8c34,m:3.4,pr:4});boiler.m.position.x=B.x+(boiler.hot>0&&boiler.t<.3?Math.sin(time*70)*.02:0);
  const on=g.ground&&Math.abs(g.x-B.x)<1.55&&Math.abs(g.y-B.y)<.3&&!G.trip;if(boiler.hot>0&&boiler.t<=0&&(on||!boiler.n)){boiler.t=1.0;boiler.n++;tone('steam',.8,.9);tone('jet',.5,.7);G.shake=.5;G.buzz?.(260,.7,.5);G.fxPlay('steam',{order:4.5,rate:2.4,op:.9,place:q=>{q.m.rotation.z=0;q.m.scale.set(4.4,8.2,1);q.m.position.set(B.x,B.y+3.9,0);}});for(let i=0;i<20;i++)G.soft(B.x+rnd(-.9,.9),B.y+rnd(0,.8),rnd(-.8,.8),rnd(5,13),.35,1.3,rnd(.6,1.3),.5,.1);
    if(on){g.vy=18.9;g.ground=false;g.held=false;g.air=.2;g.bounced=.9;g.vx*=.4;g.spent=false;g.y+=.03;G.FM.next='hop';G.FM.s='idle';tone('leap',.4,.9);}}};

// ---- The horn: Pip fills the shaft with bubbles -----------------------------------------------------------------------------------------------------------------------
const horn=G.horn={on:0,t:0,n:0};
const stairBuild=pl=>{horn.m=cut(tx.horn,[0,0,1,1],2.3,2.3*tx.horn.h/tx.horn.w,pl,2.6);const h=horn.m.geometry.parameters.height;horn.m.position.set(G.hornAt.x,G.hornAt.y-h/2+.1,0);};
const hornStep=(dt,time)=>{if(!horn.m)return;horn.t-=dt;horn.k=damp(horn.k||0,horn.on>0?1:0,8,dt);horn.m.scale.set(1+.03*horn.k*Math.sin(time*22),1+.05*horn.k*Math.sin(time*22+1),1);if(horn.on>0&&horn.t<=0){horn.t=.62;horn.on--;const q=G.hornBubble(G.hornAt.x+rnd(-.25,.25),G.hornAt.y+.1,2.5);if(q)tone('bubble',.5,rnd(.85,1.2));}};
// Holding back a whole sea is hard work: Frost, Blaze and Splash can each do it once, then need a breath. Three dragons in turn hold it longer than one.
F.rest={frost:0,blaze:0,splash:0};const held=(C,id,q)=>{const f=q[3];if(F.rest[id]>0){q[2]+=.4;q[3]=()=>{tone('leap',.12,.8,1800);say('rest');};}else q[3]=()=>{F.rest[id]=8;f();};C.push(q);};
G.thingPress=(p,g)=>{if(p.id==='pip'&&horn.m&&!horn.on&&Math.abs(g.y-34.4)<3.4&&Math.abs(g.x-G.hornAt.x)<7){horn.on=5;horn.t=.12;const f=Math.sign(G.hornAt.x-g.x)||1;p.act={t:0,f,done:true,x:G.hornAt.x-f*.9,y:G.hornAt.y-1.1};p.trick=0;tone('float',.4,.9);say('horn');return true;}return false;};
G.did=k=>{if(k==='ribbon'&&!G.swung){G.swung=true;}};

// ---- What each breath does in here -------------------------------------------------------------------------------------------------------------------------------------
G.thingAim=(id,g,C)=>{const V=G.valveAt,B=G.boilerAt;
  if(id==='splash'&&!valve.n)C.push([V.x,V.y,-1.6,()=>{if(!G.ready){say('wait');return;}openIt();}]);
  if(id==='frost'){if(pours.length&&pours.some(q=>!(q.ice>1.5))&&g.y>9.5&&g.y<17.8&&g.y>=F.L-.5){const q=pours[0];C.push([clamp(g.x+g.face*1.6,1.1,6.1),clamp(g.y+1.6,13.2,18.5),-3.4,freezePours]);}
    if(F.ph==='climb'&&F.ice<=0&&g.y-F.L<7)held(C,'frost',[g.x+g.face*1.4,Math.max(F.L,g.y-3),.5,()=>G.freezeFlood()]);}
  if(id==='blaze'){if(boiler.m&&!(boiler.hot>1)&&Math.abs(g.y-B.y)<2.6)C.push([B.x,B.y-.5,-3.2,heat]);
    if(F.ph==='climb'&&g.y-F.L<6&&F.ice<=0)held(C,'blaze',[g.x+g.face*1.4,Math.max(F.L,g.y-3),.6,()=>{F.push=1.4;F.L-=1.3;tone('steam',.7,.85);for(let i=0;i<18;i++)G.soft(g.x+rnd(-3.4,3.4),F.L+rnd(.2,1.4),rnd(-.6,.6),rnd(1,3),.4,1.4,rnd(1,1.8),.5,.1);say('boilsea');}]);}
  // A rescue, not a lift: only with the sea close behind her, always to the same height above it, and Splash needs a breath before the next.
  if(id==='splash'&&F.ph==='climb'&&g.y-F.L<3.6&&F.ice<=0)held(C,'splash',[g.x+g.face*.2,Math.max(F.L+.2,g.y-3),-.5,()=>{const x=clamp(g.x+g.vx*.12,-9.4,9.4);G.addCol(x,{level:F.L,flood:true,a:-12,b:12},3.4,2.0);say('spout');}]);};

// Which dragon this spot asks for. It is the player who calls it forward: when nothing happens for a while, its face beats and it loops once. That is all.
const want=G.wantNow=()=>{const g=G.girl,y=g.y,ok=i=>!G.team[i].post;if(F.ph==='calm')return ok(3)&&!valve.n?3:-1;if(F.ph!=='climb')return -1;
  if(boiler.m&&ok(2)&&Math.abs(y-21.3)<1.6&&g.x<-3.4)return 2;if(pours.length&&ok(1)&&y>9.8&&y<17.6&&(g.x>-3||y>14)&&pours.some(q=>!(q.ice>1.5)))return 1;
  if(horn.m&&ok(0)&&y>33.2&&y<36.6&&!horn.on&&!G.bubbles.some(b=>b.up&&b.y>y-1))return 0;return ok(4)&&y>26.3&&y<33.2?4:-1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=want(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.chose?3.2:.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
const tipE=$('tip'),V3=new T.Vector3();let tipK='';const tipStep=()=>{if(!tipE)return;const g=G.girl,B=G.boilerAt;let k='',x=0,y=0,word='';const w=want(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act;
  if(G.live&&!G.trip&&!G.finished){const q=F.rib;
    if(!G.chose&&F.ph==='climb'&&w>=0&&!front&&G.who!==w&&!q){k='q';x=g.x;y=g.y+2.9;word=document.body.classList.contains('touch')?'Tap a dragon':'Choose a dragon';}else
    if(front&&w===3&&F.ph==='calm'&&Math.abs(g.x-G.valveAt.x)<4.6&&g.y<4.4&&G.ready){k='e';x=G.valveAt.x;y=G.valveAt.y+1.7;word='Water';}
    else if(front&&w===1){k='e';x=3.9;y=Math.max(15.2,g.y+2.7);word='Ice';}else if(front&&w===2&&!(boiler.hot>1)){k='e';x=B.x;y=B.y+2.9;word='Fire';}else if(front&&w===0){k='e';x=G.hornAt.x;y=G.hornAt.y+1.2;word='Bubbles';}
    else if(q){k='x';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}
    else if(front&&w===4&&!g.ground&&!g.spent&&g.vy<4&&g.y<34){k='e';x=g.x;y=g.y+2.9;word='Leap';}
    else if(front&&w===3&&F.ph==='climb'){k='e';x=g.x;y=g.y+2.9;word='Water';}}
  if(k){V3.set(x,y,0).project(G.cam);const X=clamp((V3.x+1)/2,.08,.92)*innerWidth,Yk=(1-V3.y)/2;let Y=clamp(Yk,.10,.84)*innerHeight;if(k==='x'&&Yk<.13){V3.set(x,y-2.1,0).project(G.cam);Y=clamp((1-V3.y)/2,.2,.84)*innerHeight;}tipE.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  document.body.classList.toggle('swing',k==='x');document.body.classList.toggle('press',k==='e');};

// ---- The bathtub rides on the flood ------------------------------------------------------------------------------------------------------------------------------------
const tub=G.tub={x:G.tubAt.x,y:G.tubAt.y,vx:0,r:0,af:false,ride:false};const tubFl={kind:'wood',at:x=>tub.ride&&Math.abs(x-tub.x)<1.0?tub.y+.34:null,span:()=>[tub.x-1,tub.x+1]};
const tubBuild=pl=>{const w=2.7;tub.h=w*tx.tub.h/tx.tub.w;tub.m=cut(tx.tub,[0,0,1,1],w,tub.h,pl,4.8);G.floaters.push(tubFl);};
const tubStep=(dt,time,g)=>{if(!tub.m)return;if(!tub.ride){if(!tub.af&&F.L>tub.y+.35)tub.af=true;if(tub.af){const to=clamp(g.x+Math.sin(time*.5)*4,-8.6,8.6);tub.vx=damp(tub.vx,clamp((to-tub.x)*.5,-1.6,1.6),.8,dt);tub.x+=tub.vx*dt;tub.y=damp(tub.y,F.L-.42+Math.sin(time*2.3)*.12,F.ice>0?20:7,dt);tub.r=Math.sin(time*1.7)*.13-tub.vx*.05;
    // Whoever lands in it is thrown out again: it only holds one dragon.
    if(!G.trip&&!g.ground&&g.vy<0&&!g.rib&&!F.tub&&Math.abs(g.x-tub.x)<1.15&&g.y<tub.y+.9&&g.y>tub.y-.2){g.y=tub.y+.9;g.vy=9.0;F.tub=1;g.bounced=.6;g.held=false;g.spent=false;g.inv=Math.max(g.inv||0,.6);G.FM.next='hop';G.FM.s='idle';tone('splash',.5,1);tone('bubble',.5,.9);say('tub');for(let i=0;i<20;i++){const a=rnd(-1,1);G.drop(tub.x+a*.8,tub.y+.8,a*3,rnd(1,5),rnd(.5,1.3));}}}}
  tub.m.position.set(tub.x,tub.y+tub.h/2-.04,0);tub.m.rotation.z=tub.r;};

// ---- The end: the flood lifts the tub through the roof, the sea lies all round, and the great lamp burns again ----------------------------------------------------------------------
const lamp=G.bigLamp={k:0,on:false};const topBuild=()=>{const L=G.lampAt;lamp.s=[spr(0xfff0c0,2.4,0,2.9),spr(0xffb45a,8,0,2.88),spr(0xff9a48,22,0,2.86)];lamp.s.forEach(s=>s.position.set(L.x,L.y,0));};
const lampStep=(dt,time)=>{if(!lamp.s)return;lamp.k=damp(lamp.k,lamp.on?1:0,1.3,dt);const f=lamp.k*(1+.04*Math.sin(time*7)),o=[1,.5,.20];lamp.s.forEach((s,i)=>{s.material.opacity=o[i]*f;s.visible=f>.01;});if(f>.02)G.glows.push({x:G.lampAt.x,y:G.lampAt.y,k:1.6*f,c:0xffb85a,m:5,pr:6});};
const inView=(x,gx)=>{const h=Math.max(.5,VH()/2*G.cam.aspect-1.9);return clamp(x,gx-h,gx+h);};
const rideStart=()=>{F.ph='ride';F.t=0;F.ride=0;G.finished=true;G.homeT=0;tub.af=true;for(const p of G.team)p.away=Math.min(p.away||0,.1);for(const b of G.bubbles)b.life=Math.min(b.life,b.t+.8);say('last-room');};
const VH=()=>Math.min(13.2,22.4/G.cam.aspect),SEA=G.seaY;let geyser=null;
const rideStep=(dt,time,g)=>{const t=(F.t+=0),H=G.placeOf('top');if(F.ph==='done'){G.focus={x:inView(clamp(g.x*.6,-4,4),g.x),y:47.4,vh:VH(),t:.3};tub.y=SEA-.36+Math.sin(time*1.1)*.05;tub.r=Math.sin(time*.9)*.05;
    // Out of the tub she can hop about on the roof; the sea only throws her back up.
    if(g.y<SEA-.45&&g.vy<=0&&!g.ground){g.y=SEA-.45;g.vy=11.4;g.held=false;g.spent=false;g.bounced=.4;g.air=.2;G.FM.next='hop';G.FM.s='idle';tone('splash',.55,1);for(let i=0;i<22;i++){const a=rnd(-1,1);G.drop(g.x+a*.5,SEA+.05,a*3,rnd(1,5),rnd(.5,1.3));}}return;}
  if(F.ph!=='ride')return;const W=H?.m.wet.value;
  G.focus={x:inView(clamp(g.x*.6+1,-2,3),g.x),y:F.ride?47.6:44.6,vh:F.ride?VH():Math.min(11,VH()),t:.5};
  if(!F.ride){F.L=Math.max(F.L,g.y-7.5);F.v=damp(F.v,2.6,2,dt);F.L+=F.v*dt;G.shake=Math.max(G.shake||0,.22);tub.x=damp(tub.x,clamp(g.x,-4.6,4.6),3,dt);tub.y=F.L-.42;tub.vx=0;if(F.L>42.15){F.ride=.001;G.trip={k:'ride',t:0};G.rideGo=true;tone('waterrise',.9,.8);tone('spray',.6,.8);say('hold');g.rib=null;g.floating=false;}return;}
  const a=F.ride;F.ride+=dt;const s=F.ride,at=q=>a<=q&&s>q,HX=G.hatch.x;const X0=tub.x;
  if(s<1.0){tub.x=damp(tub.x,HX,4.5,dt);F.L=Math.min(43.4,F.L+1.0*dt);tub.y=F.L-.35+Math.sin(time*9)*.06;tub.r=Math.sin(time*7)*.08;}
  else if(s<2.35){if(at(1.0)){tone('geyser',1,1);tone('ram',.5,.7);G.shake=1;G.buzz?.(1200,1,.8);geyser=G.fxPlay('jet',{order:2.72,loop:G.FX?.jet?.loop,rate:1.8,base:.1,sea:1,place:q=>{const h=Math.max(.5,(tub.y+.5-F.L+.6)/.80);q.m.scale.set(4.6,h,1);q.m.rotation.z=0;q.m.position.set(HX,F.L-.6+h/2,0);q.op=geyser?.fade??1;}});}const k=(s-1.0)/1.35;tub.y=43.1+(52.3-43.1)*(1-Math.pow(1-k,2.2));tub.x=damp(tub.x,HX,8,dt);tub.r=Math.sin(time*11)*.06;G.shake=Math.max(G.shake,.5*(1-k));F.L=Math.min(SEA,F.L+1.6*dt);if(rnd()<dt*120)G.drop(HX+rnd(-.9,.9),tub.y+rnd(-2,.2),rnd(-4,4),rnd(0,6),rnd(.7,1.8));if(rnd()<dt*30)G.soft(HX+rnd(-1,1),tub.y-rnd(0,3),rnd(-1.5,1.5),rnd(0,2),.4,1.4,1.1,.4);F.vy=0;}
  else if(!F.down){if(at(2.35)){F.vy=1.2;if(geyser)geyser.fade=1;}F.vy-=8.5*dt;tub.y+=F.vy*dt;tub.x+=4.1*dt;tub.r=damp(tub.r,-.10,3,dt);F.L=Math.min(SEA,F.L+1.8*dt);if(geyser){geyser.fade=Math.max(0,geyser.fade-dt*1.3);}if(tub.y<SEA-.35){F.down=s;tub.y=SEA-.35;tone('splash',.9,.7);tone('spray',.6,.8);G.shake=.5;for(let i=0;i<54;i++){const a=rnd(-1,1);G.drop(tub.x+a,SEA+.1,a*rnd(1,5),rnd(2,7)*(1-.4*Math.abs(a)),rnd(.6,1.7));}if(geyser){geyser.dead=true;geyser=null;}F.dip=-2.4;F.off=0;G.sunk=true;}}
  else{F.dip+=(-F.off*22-F.dip*2.4)*dt;F.off+=F.dip*dt;tub.y=SEA-.36+F.off*.35+Math.sin(time*1.1)*.05;tub.r=Math.sin(time*.9)*.05;tub.x=damp(tub.x,8.5,.4,dt);}
  if(s>.6&&W&&H.m.Dk.value)W.z=Math.min(60,(W.z<-5?-.4:W.z)+dt*(s<1.2?5:3.5+(s-1)*5));if(W)W.x=HX,W.y=45.6;
  if(at(1.9)){G.homeT=1;for(const q of G.lamps)if(q.y>38)G.light(q);}
  F.k=1-sstep(2.6,4.4,s);
  if(F.down){const d=s-F.down;if(d>1.1&&!lamp.on){lamp.on=true;tone('star',.6,.75);tone('float',.5,.7);say('end');for(const p of G.team)p.trick=1.15;for(let i=0;i<60;i++){const a=rnd(0,6.28),v=rnd(1,5);G.spark(G.lampAt.x,G.lampAt.y,.1,Math.cos(a)*v,Math.sin(a)*v+.6,[2.2,1.5,.6],rnd(.8,2),-.6,1.2);}}
    if(d>3&&rnd()<dt*.8)G.team[Math.floor(rnd(0,4.99))].trick=1.15;if(d>7.2&&!F.done){F.done=true;F.ph='done';G.trip=null;tub.ride=true;for(let i=G.rock.length;i--;)if(G.rock[i][3]>40.5)G.rock.splice(i,1);for(let i=G.ground.length;i--;)if(G.ground[i][2]<46)G.ground.splice(i,1);G.focus=null;G.after(1.2,()=>card(true));}}
  if(!F.done){g.x=damp(g.x,tub.x,F.ride<.3?14:40,dt);g.y=tub.y+.34;g.vx=0;g.vy=0;g.ground=true;g.air=0;g.py=g.y;if(F.down)g.face=-1;}
  F.vis=X0;};

// ---- The end card: how it went ------------------------------------------------------------------------------------------------------------------------
let open=false;
const card=on=>{open=on;const e=$('tally');if(!e)return;if(on){const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>e.querySelector('[data-n='+n+']').textContent=v;set('time',m+':'+s);set('climb',(q.c||0).toFixed(1)+' s');set('hits',q.hits);set('lost',q.lost);set('stars',starN+' / '+G.starSpots.length);const b=e.querySelectorAll('button');b[0].onclick=again;b[1].onclick=()=>card(false);setTimeout(()=>b[0].focus({preventScroll:true}),50);}document.body.classList.toggle('tally',on);G.cardOpen=on;};G.card=card;
const again=()=>{const u=new URL(location.href);u.searchParams.set('again','1');location.replace(u);};
G.cardKeys=(hit,pad)=>{if(!open)return;const b=[...document.querySelectorAll('#tally button')],i=Math.max(0,b.indexOf(document.activeElement)),px=Math.sign(pad.x||0);let d=(hit.right?1:0)-(hit.left?1:0);if(px&&px!==G.cardX)d=px;G.cardX=px;if(d)b[(i+d+b.length)%b.length].focus();if(hit.jump||hit.cast)b[i].click();for(const k of ['jump','cast','pip','left','right','next','prev'])hit[k]=false;};

// ---- Stars ------------------------------------------------------------------------------------------------------------------------------------------
let starN=0,chain=0,chainT=0;
G.hud=()=>{const e=$('hud');if(e)e.querySelector('b').textContent=starN+' / '+G.starSpots.length;};
const stepStars=(dt,time,g)=>{chainT-=dt;for(const s of stars){if(G.sunk&&s.y<G.seaY+.5){s.m.visible=s.h.visible=false;continue;}if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.4);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.22;s.h.position.set(x,y,.05);s.h.material.opacity=.24+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!(p.away>0)&&!p.post&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;starN++;chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[2.,1.4,.5],rnd(.3,.8),-.5,1.5);G.hud();}}};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);const p=G.placeOf(id);
  if(id==='cave'){await G.loadTx(['tub','valve','sluice','gate']);caveBuild(p);tubBuild(p);}
  if(id==='pump'){await G.loadTx(['pillar','boiler']);pumpBuild(p);}
  if(id==='stair'){await G.loadTx(['horn']);stairBuild(p);}
  if(id==='top'){topBuild(p);await G.lifeBuild();await G.seaBuild();}starsFor(id);};

// ---- Set back after the sea has won: to the last lantern, with everyone, and the water further down -----------------------------------------------------------------
G.veil=0;const trip=(dt,g)=>{const t=G.trip;if(!t||t.k==='ride')return;t.t+=dt;if(!t.swap){g.rib=null;g.vy-=24*dt;g.vx*=Math.exp(-1.5*dt);g.x=G.block(g.x+g.vx*dt,g.y,g.x);g.y+=g.vy*dt*.4;G.veil=sstep(.10,.42,t.t);if(t.t>.48){t.swap=true;t.t=0;const s=G.check||G.start;G.at(s.x,s.y+.02);g.stun=0;g.inv=2;F.L=Math.min(F.L,s.y-5.6);F.v=0;F.back=0;F.step=s.y;F.push=1.6;F.ice=0;F.kids++;for(const p of G.team)p.away=0;}}
  else{G.veil=1-sstep(.05,.40,t.t);if(t.t>.10){G.trip=null;G.unveil=.4;}}};
const lampsStep=g=>{if(!G.live||G.trip||!g.ground)return;const r=F.ph==='climb'?2.6:.9;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}if(!G.check||q.y>G.check.y-.1)G.check={x:q.x,y:g.y,q};}};

// ---- Lines ---------------------------------------------------------------------------------------
const SAY={wait:'The way up is still loading. One moment.',start:'A dry sea cave, deep under the old lighthouse.',swing:'A moon lantern! Her star can catch it and swing her up.','join-splash':'Splash! All alone, in a bathtub.','join-frost':'Frost was cooling the king’s pipes. Not any more!','join-blaze':'Blaze was heating the king’s boiler. Come on!','join-lucky':'Lucky was turning the king’s fan. Jump again in the air!','join-pip':'Pip! She was blowing bubbles, all by herself.',
 shut:'The king’s gate is shut. The big wheel by the sluice moves it.',alone:'Too heavy for her alone. Is someone splashing about, up on that rock?',sluice:'The king’s wheel. It moves the gate up there, and it holds back the whole sea. Splash could turn it.',valve:'It turns! The gate is opening!',hear:'Do you hear that?',climb:'The sea is coming back! Climb!',spout:'Splash lifts her out of the water’s reach!',holdsea:'Frost holds the sea back! Quick!',boilsea:'Blaze boils some of it away!',rest:'That dragon needs a breath before holding the sea again. Try another!',stairs:'Stairs of ice!',boiler:'Stand on the plate!',horn:'Bubbles! Up they go!',tub:'Boing! Splash’s bathtub came along.',
 wash:'The sea caught her, and one dragon took fright. It will be back!',last:'Every dragon has fled. Hurry!','lost-dragons':'Back to the last lantern. The dragons are all here again.','last-room':'The way ends here. But the bathtub is coming!',hold:'Hold on tight!',end:'The sea is home again, and the old lamp burns.','hit-dragons':''};
let sayT=0;const said={},ONCE=/^(start|swing|shut|alone|sluice|spout|holdsea|boilsea|stairs|boiler|horn|tub|wash|rest)$/;const say=G.say=k=>{const e=$('say');if(!e||!SAY[k])return;if(ONCE.test(k)){if(said[k])return;said[k]=1;}e.textContent=SAY[k];e.classList.add('on');document.body.classList.add('saying');sayT=k==='end'?7:G.rush?2.6:5;G.saidNow=k;};
G.levelStep=(dt,time,g,p,W)=>{trip(dt,g);if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.4*.5-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);
  if(G.live&&!G.finished){G.tally.t+=dt;if(F.ph==='climb')G.tally.c=(G.tally.c||0)+dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;g.inv=G.live?Math.max(0,(g.inv||0)-dt):1;
  G.elemsStep(dt,time,g);postStep(g);valveStep(dt,time,g);pourStep(dt,time);boilStep(dt,time,g);hornStep(dt,time);burstStep(dt);G.floodStep(dt,time,g);tubStep(dt,time,g);if(F.ph==='climb'&&g.y>41.6&&g.ground&&!G.trip&&G.placeOf('top'))rideStart();rideStep(dt,time,g);lampStep(dt,time);G.ribbonDraw(dt,time,g);stepStars(dt,time,g);lampsStep(g);G.awayHud?.();hintStep(dt);tipStep();G.lifeStep?.(dt,time,g);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');document.body.classList.remove('saying');}
  if(G.live&&!G.swung&&F.ph==='calm'&&g.x<-6&&g.y<3&&G.tally.t>4&&sayT<=0)say('swing');
  const D=G.here?.def.dim||0;U.uIn.value=damp(U.uIn.value,Math.min(1,D*1.05),2,dt);};
})(window.W);
