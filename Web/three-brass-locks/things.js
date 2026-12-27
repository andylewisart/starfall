// What there is to do: three chains, a cracked wall, a water wheel, a furnace over a bed of coals, and the king's door.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low);
let scene;const stars=G.stars=[],chains=G.chains=[];G.glows=[];G.finished=false;
const inPlace=(x,y,id)=>{const p=G.places.find(p=>p.id===id);return Math.abs(y-(p.y1-7))<9&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+36,p.own[1]);};
const starPic=G.paint(q=>{q.shadowColor='#ffb030';q.shadowBlur=26;q.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?44:92;q.lineTo(128+Math.cos(a)*r,132+Math.sin(a)*r);}q.closePath();const g=q.createRadialGradient(112,104,8,128,132,96);g.addColorStop(0,'#fff6c8');g.addColorStop(.45,'#ffd05a');g.addColorStop(1,'#f08a1c');q.fillStyle=g;q.strokeStyle=g;q.lineWidth=20;q.stroke();q.fill();});
const starsFor=id=>{for(const [x,y] of G.starSpots)if(inPlace(x,y,id)){const m=G.charm(starPic,.80,2.9),h=spr(0xffc860,.95,.26,2.85);stars.push({x,y,m,h,ph:x*3.1,got:0});}G.starTotal=G.starSpots.length;};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4),rnd(.6,1.4),.3,.95,rnd(.9,1.8),o.a||.5,.12,.2);};

// ---- A chain that holds the king's door ----------------------------------------------------------------------------------------------
// Heat makes it glow; cold on hot metal breaks it. How it gets hot is different every time.
const CUT=.70,ASP=300/623,HOT=6.5;
const chainFor=s=>{const pl=G.placeOf(s.place),h=s.h/.965,w=h*ASP*(s.thick?1.10:1),c={...s,H:h,W:w,k:0,hot:0,done:false,t:0,sh:0,shW:0,wet:!!s.wet};chains.push(c);const o={map2:tx['chain-hot']};
  c.lo=cut(tx.chain,[0,CUT,1,1],w,h*(1-CUT),pl,2.35,o);c.up=cut(tx.chain,[0,0,1,CUT],w,h*CUT,pl,2.36,o);c.lo.position.set(s.x,s.y-.09*h*.5+h*(1-CUT)/2,0);c.uy=s.y-.045*h+h*(1-CUT)+h*CUT/2;c.up.position.set(s.x,c.uy,0);c.g=spr(0xff8a30,2.6,0,2.3);c.g.scale.set(2.0,s.h*1.25,1);c.g.position.set(s.x,s.y+s.h*.58,0);
  if(s.wet)G.shells.push(c.sl={x:s.x,y:s.y,cy:s.y+1.12,sx:1.02,sy:1.42,fire:true,get done(){return c.done;},shOn:false,sh:0,shW:0,shT:0,get glow(){return c.k;}});return c;};
const chainOf=id=>chains.find(c=>c.id===id);
const pouring=()=>spout.m!==undefined&&!(spout.ice>0)&&!(spout.off>0);
const breakChain=c=>{c.done=true;c.t=0;c.vy=1.5;c.hot=0;tone('snap',.85,c.thick?.86:1);G.shake=.45;G.buzz?.(420,.8,.6);const y=c.y+c.H*(1-CUT);for(let i=0;i<46;i++){const a=rnd(0,6.28),v=rnd(1,5.5);G.spark(c.x+rnd(-.1,.1),y+rnd(-.2,.5),.1,Math.cos(a)*v,Math.sin(a)*v+1,i%3?[2.2,1.2,.4]:[.6,.95,1.5],rnd(.4,1.1),-4,1.2);}puffs(c.x,y,8);for(const p of G.team)if(!(p.away>0))p.trick=1.15;
  if(c.sl){c.sl.shOn=false;}const n=chains.filter(q=>q.done).length;say(n===3?'all':'done-'+n);for(const q of G.lamps)if(inPlace(q.x,q.y,c.place)&&Math.abs(q.x-c.x)<9)G.after(.35+Math.abs(q.x-c.x)*.11,()=>G.light(q));if(c.id==='three')G.vents.push({x:2.9,y0:G.coals.y,y1:G.HY+4.6,w:6.6,v:3.1});G.hud();};
const stepChain=(c,dt,time,g)=>{c.t+=dt;const near=Math.hypot(g.x-c.x,(g.y-c.y)*.8);
  if(c.done){c.vy+=9*dt;const y=c.uy+(c.off=(c.off||0)+c.vy*dt);c.up.position.y=y;c.up.position.x=c.x+Math.sin(c.t*17)*.06*Math.exp(-c.t*2);c.up.material.uniforms.op.value=1-sstep(.35,.85,c.t);c.up.visible=c.t<.9;c.k=damp(c.k,0,1.4,dt);}
  else{
    // Water running over it: no fire can warm it.
    c.wet=c.id==='two'&&pouring()&&!c.sl.shOn;if(c.sl?.shOn){c.sl.shT+=dt;c.sl.shW=Math.max(c.sl.shW,pouring()?.45:0);if(c.sl.shT>16){c.sl.shOn=false;tone('pop',.45,.8);for(let i=0;i<18;i++){const a=i/18*6.28;G.drop(c.x+Math.cos(a)*.95,c.sl.cy+Math.sin(a)*1.3,Math.cos(a)*1.4,Math.sin(a)*1.4+.6,rnd(.4,.9));}}}
    if(c.thick){const K=G.kiln;if(K?.on&&K.roar>.35&&K.smo<.7){c.warm=Math.min(1,(c.warm||0)+dt/2.3);if(c.warm>=1){if(c.hot<=0){say('red');tone('fire',.35,.8);}c.hot=HOT;}}else c.warm=Math.max(0,(c.warm||0)-dt/(c.hot>0?HOT:2.2));}
    if(c.wet&&c.hot>0){c.hot=0;tone('steam',.5,1.1);puffs(c.x,c.y+1.1,9);}
    c.hot=Math.max(0,c.hot-dt);c.k=damp(c.k,c.hot>0?.35+.65*sstep(0,1.6,c.hot):c.thick?.55*(c.warm||0):0,c.hot>0?5:3,dt);
    if(near<5.4&&!c.seen&&G.live){c.seen=true;say(c.id==='two'?'chain-wet':c.thick?'chain-thick':'chain');}}
  const f=c.k*(1+.05*Math.sin(time*9+c.x)+.03*Math.sin(time*21));for(const m of [c.lo,c.up]){m.material.uniforms.mixk.value=c.k;m.material.uniforms.glow.value=.12*f;}c.g.material.opacity=.34*f;c.g.visible=c.k>.02;if(c.k>.04){G.glows.push({x:c.x,y:c.y+c.h*.55,k:f*.9,c:0xff8a3a,m:3.6,pr:3});if(rnd()<dt*8*c.k)G.spark(c.x+rnd(-.2,.2),c.y+rnd(.5,c.h),.1,rnd(-.2,.2),rnd(.3,1),[2.,.9,.25],rnd(.4,.9),.3,.8);}};
const chainAim=(id,g,C)=>{for(const c of chains){if(c.done)continue;const y=c.y+c.h*.52;
  if(id==='blaze')C.push([c.x,y,-1.7,()=>{if(c.wet){say('wetchain');tone('steam',.45,1.15);puffs(c.x,y,7);}else if(c.thick){c.warm=Math.max(c.warm||0,.4);say(G.kiln?.on?'thick2':'thick');}else{c.hot=HOT;say('glows');tone('fire',.3,1.3);}}]);
  if(id==='frost')C.push([c.x,y,c.hot>0?-3.4:-.6,()=>{if(c.hot>0)breakChain(c);else{say(c.wet&&pouring()?'wetchain':'cold');tone('icefree',.22,1.5);for(let i=0;i<8;i++)G.spark(c.x+rnd(-.3,.3),y+rnd(-.6,.6),.1,rnd(-.4,.4),rnd(-.6,.2),[.5,.8,1.2],rnd(.4,.9),-.4,1);}}]);
  if(id==='splash'&&c.hot>0)C.push([c.x,y,.6,()=>{c.hot=0;c.warm=0;tone('steam',.5,1);puffs(c.x,y,9);say('cooled');}]);}};

// ---- Lock one: old bricks, and something heavy enough to bring them down ------------------------------------------------------------------
const wall=G.walls1={bricks:[]};
const wallBuild=pl=>{const W=G.crackWall,h=W.h+.12,w=h*420/1041*.94;wall.m=cut(tx.wall,[0,0,1,1],w,h,pl,2.6);wall.m.position.set(W.x,W.y+h/2-.08,0);wall.r=cut(tx.rubble,[0,0,1,1],2.3,2.3*143/620,pl,3.3);wall.r.position.set(W.x+.1,W.y+.17,0);wall.r.visible=false;
  const q=wall.w={a:W.x-W.w/2,b:W.x+W.w/2,lo:()=>W.y-.3,hi:()=>W.y+W.h,on:true,hit(f){if(!q.on)return;q.on=false;wall.t=0;G.shake=.9;tone('ram',.8,.8);G.buzz?.(500,1,.8);G.hud();say('open1');wall.m.visible=false;wall.r.visible=true;const d=f.face||1;
    for(let i=0;i<26;i++){const u=rnd(.04,.72),v=rnd(.03,.92),m=cut(tx.wall,[u,v,u+.24,v+.07],.27*w/1.1,.075*h,pl,3.35);m.position.set(W.x+(u-.4)*w,W.y+(1-v)*h,0);wall.bricks.push({m,x:m.position.x,y:m.position.y,vx:d*rnd(.4,5.5)+rnd(-1,1),vy:rnd(-.5,4.5),r:rnd(-9,9),a:0,t:rnd(1.6,2.8),n:0});}
    for(let i=0;i<22;i++)G.soft(W.x+rnd(-.5,.5),W.y+rnd(0,2.4),d*rnd(-.4,2),rnd(-.2,1.2),.3,1.1,rnd(.9,2),.5);}};G.walls.push(q);};
const wallStep=dt=>{for(const b of wall.bricks){if(b.t<=0)continue;b.t-=dt;b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.r*dt;const f=G.crackWall.y+.05;if(b.y<f&&b.vy<0){b.y=f;b.vy*=-.32;b.vx*=.5;b.r*=.4;}b.m.position.set(b.x,b.y,0);b.m.rotation.z=b.a;b.m.material.uniforms.op.value=Math.min(1,b.t*2);if(b.t<=0)b.m.visible=false;}
  if(wall.m&&wall.w.on){const g=G.girl;if(!wall.said&&G.live&&Math.abs(g.x-G.crackWall.x)<2.3&&g.y<1){wall.said=true;say('wall');}}};

// ---- Lock two: the wheel lifts the grate, as long as something turns it or holds it -------------------------------------------------------------
const wheel=G.wheel={lift:0,push:0,ang:0,v:0,ice:0},grate=G.grate={open:false},spout=G.spoutS={ice:0,off:0,k:1};
const wheelTop=X=>{const W=G.wheelAt,d=X-W.x;return Math.abs(d)<2.15?W.y+Math.sqrt(W.r*W.r-d*d)-.05:null;};
const millBuild=pl=>{const W=G.wheelAt,R=G.grateAt;wheel.m=cut(tx.wheel,[0,0,1,1],W.r*2,W.r*2,pl,2.4);wheel.m.position.set(W.x,W.y,0);wheel.fl={kind:'ice',at:X=>wheel.ice>0?wheelTop(X):null,span:()=>[W.x-2.1,W.x+2.1]};G.floaters.push(wheel.fl);
  const h=R.h+.1,w=h*420/919*.92;grate.m=cut(tx.grate,[0,0,1,1],w,h,pl,2.6,{win:[-999,999,-99,R.top+.12]});grate.H=h;grate.w={a:R.x-R.w/2,b:R.x+R.w/2,lo:()=>R.y+wheel.lift*(R.h-.12),hi:()=>R.top+.2,on:true};G.walls.push(grate.w);
  // The pour: the filmed fountain, turned over.
  const S=G.spout;spout.m=G.fxPlay('jet',{order:2.55,loop:G.FX?.jet?.loop,rate:1.5,place:q=>{const L=(S.y0-S.y1)*1.12,M=G.FX.jet;q.m.scale.set(L*M.w/M.h*1.15,-L*Math.max(.05,spout.k),1);q.m.position.set(S.x+(spout.bend||0)*.35,S.y0-L*Math.max(.05,spout.k)/2+.05,0);q.m.rotation.z=(spout.bend||0)*.5;q.op=.95*Math.min(1,spout.k*1.4);}});
  spout.im=cut(tx.pillar,[0,0,1,1],.95,2.15,pl,2.56,{cold:1});spout.im.rotation.z=PI;spout.im.position.set(S.x,(S.y0+S.y1)/2+.16,0);spout.im.visible=false;};
const pushWheel=(dir,s)=>{if(wheel.ice>0){tone('clank',.25,1.6);say('frozenwheel');return;}if(dir<0){wheel.v+=1.6;wheel.rat=.5;tone('clank',.40,1.2);say('wrongway');return;}if(wheel.push<=0||s>0)tone('wheel',.42,1);wheel.push=Math.max(wheel.push,s||.95);};
const millStep=(dt,time,g)=>{if(!wheel.m)return;const W=G.wheelAt,R=G.grateAt;
  for(const c of G.cols)if(!c.gone&&c.top>c.y0+1.6&&c.x>W.x-W.r-1.3&&c.x<W.x-.5&&!(wheel.ice>0))wheel.push=Math.max(wheel.push,.2),wheel.col=true;
  const was=wheel.lift,inside=g.x>R.x&&g.x<R.x+1.9&&g.y>0&&g.y<3.6&&!G.trip;if(chainOf('two')?.done&&!grate.open&&wheel.m){grate.open=true;}
  wheel.push=Math.max(0,wheel.push-dt);wheel.ice=Math.max(0,wheel.ice-dt);wheel.rat=Math.max(0,(wheel.rat||0)-dt);
  if(wheel.ice>0){if(wheel.ice<.05){wheel.ice=0;thaw();}}
  else if(wheel.push>0)wheel.lift=Math.min(1,wheel.lift+dt/.85);else wheel.lift=Math.max(0,wheel.lift-dt/1.9);
  // From inside there is a plate in the floor that lets her out.
  if(inside){grate.hold=Math.min(1,(grate.hold||0)+dt/.6);if(!grate.said){grate.said=true;say('inside');}}else grate.hold=Math.max(0,(grate.hold||0)-dt/1.2);
  if(grate.open)grate.o=Math.min(1,(grate.o||0)+dt/1.4);const L=Math.max(wheel.lift,grate.hold||0,grate.o||0);grate.L=L;grate.w.lo=()=>R.y+L*(R.h-.12);
  const vis=G.here?.def.id==='mill';if(vis&&was>.05&&L<=.02&&!grate.shut){grate.shut=true;tone('clank',.5,.8);}if(L>.2)grate.shut=false;
  const spin=wheel.ice>0?0:(wheel.lift-was)/Math.max(dt,1e-3)*(1.35)+(wheel.lift>=1&&wheel.push>0?.35:0);wheel.v=damp(wheel.v,-spin,wheel.rat>0?3:9,dt);wheel.ang+=wheel.v*dt+(wheel.rat>0?Math.sin(time*60)*.006:0);wheel.m.rotation.z=wheel.ang;
  wheel.fk=damp(wheel.fk||0,wheel.ice>0?1:0,wheel.ice>0?6:9,dt);const u=wheel.m.material.uniforms,warn=wheel.ice>0&&wheel.ice<3;u.frz.value=wheel.fk*(warn?.7+.3*Math.sin(time*30):1);u.glow.value=.10*wheel.fk;wheel.m.position.x=W.x+(warn?Math.sin(time*48)*.015:0);
  if(wheel.ice>0){if(rnd()<dt*8)G.spark(W.x+rnd(-2.2,2.2),W.y+rnd(-1.8,2.2),.1,rnd(-.1,.1),rnd(-.3,.1),[.6,.85,1.2],rnd(.5,1.2),-.1,1);if(warn&&rnd()<dt*16)G.drop(W.x+rnd(-2.3,2.3),W.y+rnd(-1,2),0,-.2,.9);}
  if(Math.abs(wheel.v)>.3&&rnd()<dt*40){const a=rnd(0,6.28);G.drop(W.x+Math.cos(a)*2.4,W.y+Math.sin(a)*2.4,rnd(-.6,.6),rnd(-.4,1),rnd(.5,1.1));}
  grate.m.position.set(R.x,R.y-.03+grate.H/2+L*(R.h-.12)+(L>0&&L<1&&Math.abs(wheel.lift-was)>0?Math.sin(time*50)*.008:0),0);
  // The pour.
  const S=G.spout,c=chainOf('two');spout.ice=Math.max(0,spout.ice-dt);if(spout.off>0)spout.off=Math.max(0,spout.off-dt);const flow=!(spout.ice>0),blown=spout.off>0;spout.bend=damp(spout.bend||0,blown?spout.dir*1.5:0,blown?14:6,dt);const dome=c?.sl?.shOn;spout.k=damp(spout.k,flow&&!dome?1:.02,flow&&!dome?5:14,dt);
  spout.fi=damp(spout.fi||0,flow?0:1,flow?14:9,dt);spout.im.visible=spout.fi>.03;if(spout.im.visible){const w=spout.ice<2.4&&!flow;spout.im.position.x=S.x+(w?Math.sin(time*46)*.015:0);const v=spout.im.material.uniforms;v.op.value=Math.min(1,spout.fi*1.3);v.glow.value=.05+.4*Math.max(0,spout.ice-8.4);if(w&&rnd()<dt*14)G.drop(S.x+rnd(-.3,.3),S.y1+rnd(.2,1.6),0,-.2,.9);}
  if(spout.wasIce&&flow){tone('icefree',.4,1);for(let i=0;i<16;i++)G.drop(S.x+rnd(-.3,.3),S.y0-rnd(0,1.8),rnd(-1.4,1.4),rnd(-.4,1.6),rnd(.5,1.2));}spout.wasIce=!flow;
  if(vis&&flow){const sh=c?.sl?.shOn;if(rnd()<dt*34){if(sh){const s=rnd()<.5?-1:1;G.drop(S.x+s*rnd(.3,.8),c.sl.cy+rnd(.8,1.25),s*rnd(.8,2.4),rnd(.2,1.4),rnd(.5,1.1));}else G.drop(S.x+(spout.bend||0)*1.1+rnd(-.3,.3),S.y1+.1,rnd(-1.6,1.6),rnd(.6,2.2),rnd(.4,1));}if(!sh&&rnd()<dt*7)G.soft(S.x+(spout.bend||0)+rnd(-.5,.5),S.y1+.15,rnd(-.6,.6),rnd(.1,.6),.15,.55,.8,.26);}};
const thaw=()=>{tone('icefree',.5,.75);const W=G.wheelAt;for(let i=0;i<34;i++){const a=rnd(0,6.28);G.drop(W.x+Math.cos(a)*rnd(1,2.5),W.y+Math.sin(a)*rnd(1,2.5),rnd(-1.4,1.4),rnd(-.5,1.6),rnd(.6,1.4));}};
const millAim=(id,g,C)=>{if(!wheel.m||g.y<-20)return;const W=G.wheelAt,S=G.spout,left=g.x<W.x-.3,on=wheel.ice>0&&g.ground&&Math.abs(g.x-W.x)<2.2&&g.y>-1;
  const wx=clamp(g.x+g.face*2.4,W.x-1.7,W.x+1.7),wy=clamp(g.y+.6,W.y-.4,W.y+1.3);
  if(id==='splash'&&!on)C.push([left?Math.min(wx,W.x-1.2):Math.max(wx,W.x+1.2),wy,-1.7,f=>pushWheel(left&&f>0?1:-1)]);
  if(id==='frost'&&!on)C.push([wx,wy,wheel.lift>.12&&!(wheel.ice>0)?-3.6:-1.0,()=>{wheel.ice=26;wheel.fk=Math.max(wheel.fk||0,.2);wheel.push=0;tone('icebridge',.55,1);tone('frost',.45,1);for(let i=0;i<34;i++){const a=rnd(0,6.28);G.spark(W.x+Math.cos(a)*rnd(1,2.5),W.y+Math.sin(a)*rnd(1,2.5),.2,rnd(-.8,.8),rnd(-.4,1.4),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);}say(wheel.lift>.55?'held':'heldlow');}]);
  if(id==='blaze'&&wheel.ice>0&&!on)C.push([wx,wy,.9,()=>{wheel.ice=0;thaw();tone('steam',.5,.9);puffs(W.x,W.y+1.4,10,{w:2.4});}]);
  if(id==='lucky'&&!on&&!(wheel.ice>0))C.push([wx,wy,.8,()=>{wheel.v+=left?-1.2:1.2;wheel.rat=.3;tone('clank',.2,1.5);say('windwheel');}]);
  const c=chainOf('two');if(c&&!c.done){const y=S.y0-.55;if(id==='frost'&&!(spout.ice>0)&&!(c.hot>0))C.push([S.x,y,-1.9,()=>{spout.ice=9;spout.off=0;tone('frost',.45,1.1);tone('icefree',.35,1.1);for(let i=0;i<18;i++)G.spark(S.x+rnd(-.3,.3),S.y0-rnd(0,1.8),.2,rnd(-.8,.8),rnd(-.4,1.2),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);say('icepour');}]);
    if(id==='lucky'&&!(spout.ice>0))C.push([S.x,y,-1.3,d=>{spout.off=2.3;spout.dir=d;say('blowpour');}]);
    if(id==='blaze'&&c.wet)C.push([S.x,y,1.5,()=>{say('wetchain');tone('steam',.45,1.15);puffs(S.x,y,7);}]);}};

// ---- Lock three: a furnace that must roar ----------------------------------------------------------------------------------------------------
const furnaceBuild=pl=>{const K=G.kilnAt,h=K.s,w=h*820/899,k=G.kiln={x:K.mx,y:K.my,on:false,done:false,roar:0,lit:0,smo:0};k.m=cut(tx.furnace,[0,0,1,1],w,h,pl,2.2,{map2:tx['furnace-hot']});k.m.position.set(K.x,K.y+h/2-.06,0);k.g=spr(0xff8a30,2.6,0,2.25);k.g.position.set(K.mx,K.my+.3,0);k.g2=spr(0xff9a40,9,0,2.1);k.g2.position.set(K.mx,K.my+.8,0);k.top=[K.x+.02,K.y+h-.15];};
const SMO=4.2,furnaceStep=(dt,time,g)=>{const k=G.kiln;if(!k)return;const c=chainOf('three');k.done=!!c?.done;const n=G.foes.filter(f=>f.on===k).length;k.roar=Math.max(0,k.roar-dt*.30);
  if(k.on&&!k.done){k.smo=n>=2?k.smo+dt:Math.max(0,k.smo-dt*2);if(k.smo>.7&&!k.told){k.told=true;say('moths');}if(k.smo>.3&&rnd()<dt*7)G.soft(k.x+rnd(-.6,.6),k.y+rnd(0,.7),rnd(-.3,.3),rnd(.5,1.2),.2,.75,rnd(.8,1.4),.35);if(k.smo>SMO){k.on=false;k.smo=0;k.roar=0;tone('steam',.4,.8);puffs(k.x,k.y+.6,10,{a:.4});say('smother');}}
  const to=k.on?.72+.28*Math.min(1,k.roar)-.50*Math.min(1,k.smo/SMO):0;k.lit=damp(k.lit,to,k.on?3:5,dt);const R=Math.min(1,k.roar)*(k.on?1:0),fl=1+(.05+.07*R)*Math.sin(time*(11+9*R))+.04*Math.sin(time*19.7);k.m.material.uniforms.mixk.value=k.lit;k.m.material.uniforms.glow.value=(.04+.16*R)*k.lit*fl;k.m.position.x=G.kilnAt.x+R*Math.sin(time*61)*.010;
  k.g.material.opacity=k.lit*(.40+.45*R)*fl;k.g.scale.setScalar(2.6+2.2*R);k.g2.material.opacity=k.lit*(.12+.20*R)*fl;k.g.visible=k.g2.visible=k.lit>.02;if(k.lit>.03){G.glows.push({x:k.x,y:k.y+.4,k:k.lit*(.8+.8*R)*fl,c:0xff8f3c,m:4.6,pr:4});if(rnd()<dt*(6+40*R))G.spark(k.x+rnd(-.6,.6),k.y+rnd(-.2,.5),.1,rnd(-.6,.6)-R,rnd(.6,2.2),[2.1,.9,.25],rnd(.4,1),.3,.8);if(rnd()<dt*(3+16*R))G.soft(k.top[0]+rnd(-.3,.3),k.top[1],rnd(-.2,.2),rnd(.8,1.8+R),.25,1.0,rnd(1.2,2.2),.30,.35*R,.3);if(R>.1&&rnd()<dt*30*R)G.spark(k.top[0]+rnd(-.3,.3),k.top[1],.1,rnd(-.4,.4),rnd(1.4,3.6),[2.2,.9,.25],rnd(.5,1.2),.2,.6);}
  if(!k.seen&&G.live&&Math.hypot(g.x-G.kilnAt.x,g.y-G.kilnAt.y)<5.5){k.seen=true;say('furnace');}};
const furnaceAim=(id,g,C)=>{const k=G.kiln;if(!k||k.done||g.y>-20)return;const K=G.kilnAt;
  if(id==='blaze')C.push([k.x,k.y+.2,k.on?1.2:-1.3,()=>{if(!k.on){k.on=true;k.smo=0;tone('fire',.5,.75);G.burst({x:k.x,y:k.y,z:.1},26);say('lit');}else k.roar=Math.min(1.5,k.roar+.12);}]);
  if(id==='splash'&&k.on)C.push([k.x,k.y+.2,.8,()=>{k.on=false;k.roar=0;tone('steam',.6,.8);puffs(k.x,k.y+.6,12);say('putout');}]);
  if(id==='lucky')C.push([K.hx,K.hy,-1.8,d=>{if(g.x>K.hx+.3){tone('clank',.15,1.8);return;}if(!k.on){for(let i=0;i<10;i++)G.soft(k.x+rnd(-.5,.5),k.y+rnd(-.1,.4),rnd(-.6,.6),rnd(.3,1),.2,.7,1,.35);say('nofire');return;}k.roar=Math.min(1.5,k.roar+.62);tone('roar',.55,rnd(.95,1.05));G.shake=.18;G.burst({x:k.x,y:k.y+.2,z:.1},20);say('roar');}]);};

// ---- The king's door -----------------------------------------------------------------------------------------------------------------------------
const gate=G.gate={up:0,t:-1,win:[0,0,0]};const GH=4.98;
const gateBuild=pl=>{const D=G.gateAt;gate.m=cut(tx.gate,[0,0,1,1],D.w,GH,pl,1.2,{win:[D.x0,D.x1,D.y0,D.top],arc:2.155});gate.y=D.y0-.06+GH/2;gate.m.position.set(D.x,gate.y,0);
  gate.lights=[.222,.512,.782].map(f=>{const x=D.x+(f-.5)*D.w,y=gate.y+(.5-.505)*GH;return [spr(0xffc45a,.98,0,1.3),spr(0xff9a3c,2.8,0,1.28)].map((s,i)=>{s.position.set(x,y,0);s.userData={x,y,i};return s;});});};
const gateStep=(dt,time,g)=>{if(!gate.m)return;const D=G.gateAt;['one','two','three'].forEach((id,i)=>{const c=chainOf(id),on=c?.done&&(g.y>-20||c.t>2);gate.win[i]=damp(gate.win[i],on?1:0,1.8,dt);const f=gate.win[i]*(1+.05*Math.sin(time*7+i));gate.lights[i].forEach((s,j)=>{const y=s.userData.y+gate.up;s.position.y=y;s.material.opacity=(j?.30:.95)*f*(1-sstep(D.top-.9,D.top-.3,y));s.visible=s.material.opacity>.01;});if(f>.1&&gate.up<2)G.glows.push({x:gate.lights[i][0].userData.x,y:gate.lights[i][0].userData.y,k:.5*f,c:0xffb050,m:1.6,pr:1});});
  if(!gate.said&&G.live&&Math.abs(g.x-D.x)<2.4&&g.y>-20&&sayT<=0&&G.ready){gate.said=true;say('gate');}
  const all=chains.length===3&&chains.every(c=>c.done);if(gate.t<0){if(all&&g.y>-20&&!G.trip&&chains.every(c=>c.t>2.6)&&g.x<21.5&&G.placeOf('yard').m.Dk.value){gate.t=0;G.finished=true;G.foesHome();G.homeT=0;}return;}
  const t0=gate.t;gate.t+=dt;const t=gate.t,at=s=>t0<=s&&t>s,m=G.placeOf('yard').m;if(at(.1)){say('opens');G.focus={x:clamp((g.x+D.x)/2,D.x-6,D.x+6),y:2.6,vh:11.2,t:12};}
  if(at(.9)){tone('gate',.75,1);G.buzz?.(1500,.4,.7);}if(t>.9&&t<5.4){G.shake=Math.max(G.shake||0,.16);if(rnd()<dt*26)G.soft(D.x+rnd(-2.1,2.1),rnd()<.4?D.top-.1:D.y0+.1,rnd(-.4,.4),rnd(-.5,.3),.2,.7,rnd(.6,1.2),.35);}gate.up=(GH+.2)*sstep(1.0,5.2,t);gate.m.position.set(D.x+(t<5.2&&t>.9?Math.sin(time*57)*.012:0),gate.y+gate.up,0);gate.m.visible=t<5.4;
  if(at(1.9)){G.homeT=1;tone('spray',.5,.7);tone('waterrise',.6,.7);G.ground[0][3]='water';}if(t>1.8)m.wet.value.z=Math.min(60,-1.4+(t-1.8)*(1.5+(t-1.8)*.55));
  if(t>1.7&&t<9){const k=sstep(1.7,3,t)*(1-sstep(6,9,t));if(rnd()<dt*170*k)G.drop(D.x+rnd(-2,2),D.y0+rnd(.05,.4+gate.up*.12),rnd(-4.6,4.6),rnd(.4,3.4),rnd(.6,1.5));if(rnd()<dt*34*k)G.soft(D.x+rnd(-2.2,2.2),D.y0+.25,rnd(-2.6,2.6),rnd(.3,1.4),.3,1.1,rnd(.8,1.6),.42);}
  if(at(4.2)){for(const q of G.lamps)if(q.y>-20)G.after(Math.abs(q.x-D.x)*.12,()=>G.light(q));}if(at(6.2)){for(const p of G.team)p.trick=1.15;say('end');for(let i=0;i<60;i++){const a=rnd(0,6.28),v=rnd(1,5);G.spark(D.x,D.y0+2.4,.1,Math.cos(a)*v,Math.sin(a)*v+1,[2.2,1.5,.6],rnd(.8,2),-.8,1.2);}}
  if(at(14))card(true);};

// ---- The end card: how it went, and which way of being hit to try next ------------------------------------------------------------------------------
const NAMES={dragons:'Dragons',hearts:'Hearts',endless:'Endless'};let open=false;
const card=on=>{open=on;const e=$('tally');if(!e)return;if(on){const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0');e.querySelector('[data-n=time]').textContent=m+':'+s;e.querySelector('[data-n=hits]').textContent=q.hits;e.querySelector('[data-n=falls]').textContent=q.falls;e.querySelector('[data-n=lost]').textContent=q.lost;e.querySelector('[data-n=stars]').textContent=starN+' / '+G.starSpots.length;e.querySelector('[data-n=rule]').textContent=q.mixed?'Mixed':NAMES[G.rule];const L=Object.keys(NAMES).filter(k=>k!==G.rule),b=[...e.querySelectorAll('button')];L.forEach((k,i)=>{b[i].textContent='Play again with '+NAMES[k];b[i].onclick=()=>again(k);});b[2].onclick=()=>card(false);setTimeout(()=>b[0].focus({preventScroll:true}),50);}document.body.classList.toggle('tally',on);G.cardOpen=on;};G.card=card;
const again=k=>{try{localStorage.setItem('locks-rule',k);}catch{}const u=new URL(location.href);u.searchParams.delete('rule');u.searchParams.set('again','1');location.replace(u);};
G.cardKeys=(hit,pad)=>{if(!open)return;const b=[...document.querySelectorAll('#tally button')],i=Math.max(0,b.indexOf(document.activeElement)),px=Math.sign(pad.x||0);let d=(hit.right?1:0)-(hit.left?1:0);if(px&&px!==G.cardX)d=px;G.cardX=px;if(d)b[(i+d+b.length)%b.length].focus();if(hit.jump||hit.cast)b[i].click();for(const k of ['jump','cast','pip','left','right','next','prev'])hit[k]=false;};

// ---- Stars ------------------------------------------------------------------------------------------------------------------------------------------
let starN=0,chain=0,chainT=0;
const hud=G.hud=()=>{const e=$('hud');if(!e)return;for(const s of G.chainSpots){const c=chainOf(s.id);e.querySelector('[data-k='+s.id+']').className=c?.done?'done':'';}e.querySelector('b').textContent=starN+' / '+G.starSpots.length;};
const stepStars=(dt,time,g)=>{chainT-=dt;for(const s of stars){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.5);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.22;s.h.position.set(x,y,.05);s.h.material.opacity=.24+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<.95||G.team.some(p=>!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;starN++;chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[2.,1.4,.5],rnd(.3,.8),-.5,1.5);hud();if(starN===G.starTotal)say('stars');}}};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);const p=G.placeOf(id);
  if(id==='yard'){await G.loadTx(['chimney','gate','wall','rubble','chain','chain-hot']);const w=G.well,wh=w.w*tx.chimney.h/tx.chimney.w;w.h=wh;const back=cut(tx.chimney,[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx.chimney,[0,0,1,1],w.w,wh,p,4.4,{clip:.955});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.90-.10;w.glow=spr(0xff9a48,2.2,.16,2.35);w.glow.position.set(w.x,w.top+.10,0);gateBuild(p);wallBuild(p);}
  if(id==='mill'){await G.loadTx(['wheel','grate','pillar']);millBuild(p);const B=G.bounds.top;B.max=G.full.max;B.x1=G.bounds.far.x1;G.placeOf('yard').m.own.value.y=20.3;}
  if(id==='kiln'){await G.loadTx(['furnace','furnace-hot']);furnaceBuild(p);G.wellOpen=true;}
  for(const s of G.chainSpots)if(s.place===id)chainFor(s);starsFor(id);await G.foesBuild(sc,id);};
G.thingAim=(id,g,C)=>{chainAim(id,g,C);millAim(id,g,C);furnaceAim(id,g,C);};

// ---- Down the chimney and up again; and being set back after a fall ------------------------------------------------------------------------------------
G.veil=0;const back=(t,dt,g)=>{const at=t.k==='back'?.42:.75;if(!t.swap){g.vy-=24*dt;g.vx*=Math.exp(-1.5*dt);g.x=G.block(g.x+g.vx*dt,g.y,g.x);const f=G.floor(g.x,g.y,g.y);g.y=Math.max(g.y+g.vy*dt,Math.max(f,-60));G.veil=sstep(at*.35,at,t.t);if(t.t>at+.06){t.swap=true;t.t=0;const s=t.k==='back'?(G.safe||G.start):(G.check||G.start);G.at(s.x,s.y+.02);g.stun=0;g.floating=false;g.inv=2;if(t.k==='lost'){G.foesHome();G.hearts=4;for(const p of G.team)p.away=0;G.ruleHud();}}}
  else{G.veil=1-sstep(.10,.55,t.t);if(t.t>.18){G.trip=null;G.unveil=.5;}}};
const trip=(dt,g)=>{const w=G.well;let t=G.trip;
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);if(w.front)w.front.visible=false;
    if(g.y>-20&&G.wellOpen&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.72&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){G.trip=t={k:'down',t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
    else if(g.y<-20&&g.floating&&!(g.auto>0)&&G.tripWait<=0&&Math.abs(g.x-G.shaft.x)<1.5&&g.y>G.shaft.y-.2){G.trip=t={k:'up',t:0};}
    else return;}
  t.t+=dt;if(t.k==='back'||t.k==='lost')return back(t,dt,g);g.vx=0;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(G.shaft.x,G.shaft.y+.6);g.ground=false;g.air=1;g.vy=-3;t.t=0;if(!G.seenCave){G.seenCave=true;say('hall');}}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=5;g.floatT=6;G.tripWait=1.2;G.unveil=.8;}}}
  else{if(!t.swap){g.y+=2.6*dt;g.x=damp(g.x,G.shaft.x,4,dt);G.veil=sstep(.05,.5,t.t);if(t.t>.58){t.swap=true;g.floating=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.dir=1;g.face=1;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.5;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}};
// The last lantern she walked past: she comes back to it. Four hearts again, too.
const lampsStep=g=>{if(!G.live||G.trip||!g.ground)return;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<.85&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}if(G.check?.q!==q)G.check={x:q.x,y:g.y,q};if(G.rule==='hearts'&&G.hearts<4&&G.restore()){tone('star',.4,1.3);say('heal');}}};

// ---- Lines: what she notices. They say what is wrong, seldom what to do ---------------------------------------------------------------------------------------
const SAY={wait:'The way ahead is still loading. One moment.',start:'The king has locked the spring away. Three chains hold his door shut.',gate:'Three round windows, all dark. One for each chain.',
 chain:'One of the king’s chains. Too strong to pull apart.',glows:'It glows! That will not last long.',cold:'Cold iron only gets colder. Nothing happens.',cooled:'Water cools it slowly. It is only wet now.','chain-wet':'The second chain, and water pours all over it.',wetchain:'Fire cannot warm it while the water runs over it.','chain-thick':'The third chain is as thick as her arm.',thick:'One breath of fire is not nearly enough for this one.',thick2:'The furnace is burning. It needs to burn much hotter.',red:'Red hot! Quick, before it cools!',
 wall:'Old, cracked bricks. Something heavy could bring them down.',open1:'The wall is down. There is a chain behind it!',ram:'A ram beetle! It runs at whatever it sees, and never looks where it is going.',flip:'On its back. It will need a moment.',heavy:'Far too heavy for a bubble.',iceram:'Frozen stiff. Good to stand on, for a while.',hotram:'Now it is furious!',wetram:'Wet gears. It runs at half its speed.',
 wrongway:'The wheel is locked that way round. It only turns to the right.',windwheel:'Wind is too light to turn it.',frozenwheel:'It is frozen fast.',held:'Frozen, with the grate still up!',heldlow:'Frozen fast. But the grate is down.',grate:'The wheel lifts this grate. Let go, and it comes down again.',inside:'A plate in the floor lifts the grate from in here.',icepour:'The water has frozen in the air. It will not hold for long.',blowpour:'The wind bends the water away, but only for a moment.',
 furnace:'A cold furnace, with a brass horn on its side.',lit:'It burns. But the chain is only getting warm.',nofire:'Dust. There is nothing burning in there.',roar:'It roars!',putout:'Out it goes.',moths:'Moths are crowding into the light. The fire is sinking!',smother:'The moths smothered the fire! They love light more than anything.',hall:'The king’s old furnace hall. Those coals have never gone out.',coal:'Too hot to stand on!',
 owl:'A brass owl. If its light finds her, it dives.',bubfoe:'Caught! It will ride in there for a while.',iceowl:'Down it goes, frozen solid.',hotowl:'Too hot! It is looking for water.',wetowl:'It cannot see a thing with water in its eyes.',cinder:'The coals are alive! Watch where they swell.',balloon:'A cinder in a bubble. It floats up like a lantern!',steamcin:'It went out, with a great cloud of steam.',icemoth:'The moths are frozen.',blowmoth:'Blown away. They will be back.',
 'hit-dragons':'That scared one of the dragons away! It comes back when it has calmed down.','lost-dragons':'All five dragons took fright. Back to the last lantern.','lost-hearts':'No hearts left. Back to the last lantern.',heal:'The lantern warms her. Four hearts again.','rule-dragons':'Hits: each one scares a dragon away for a while.','rule-hearts':'Hits: four hearts. Lanterns give them back.','rule-endless':'Hits: she is only knocked back.',
 'done-1':'The first chain is broken! Two more.','done-2':'Two chains are broken. One more!',all:'That was the last one! Back up to the king’s door.',opens:'The king’s door is opening!',end:'The spring runs again.',stars:'You found every star.',roof:'Warm air rises from the wide chimney on the roof.',east:'The old mill stands to the east.',
 h1:'The beetle only runs straight ahead. What if the wall were behind her?',h2:'Splash can turn the wheel. What could stop it from turning back?',h2b:'Keep the water off the chain first. Then hot, then cold.',h3:'Water on the coals makes a crust to stand on, and steam. What does Frost do with steam?',h3b:'Light the furnace, then blow into the horn.',h3c:'Give the moths a light they like better, and send it away.',h4:'That is too high for one jump. A gust from Lucky in the air would carry her up.',hc:'Hot first. Then very cold.'};
let sayT=0,said={},stuck={};const ONCE=/^(hall|start|gate|roof|east|glows|flip|heavy|iceram|hotram|wetram|bubfoe|iceowl|hotowl|wetowl|balloon|steamcin|icemoth|blowmoth|icepour|blowpour|roar|lit|grate|inside|windwheel|coal|cooled|heldlow)$/;const say=G.say=k=>{const e=$('say');if(!e||!SAY[k])return;if(ONCE.test(k)){if(said[k])return;said[k]=1;}e.textContent=SAY[k];e.classList.add('on');document.body.classList.add('saying');sayT=k==='end'?7:5.2;G.saidNow=k;};
const wait=(k,on,dt,max)=>{stuck[k]=on?(stuck[k]||0)+dt:Math.max(0,(stuck[k]||0)-dt*.5);if(stuck[k]>max&&sayT<=0){stuck[k]=-30;return true;}return false;};
G.levelStep=(dt,time,g,p,W)=>{trip(dt,g);if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}
  if(G.live&&!G.finished)G.tally.t+=dt;if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  const id=G.here?.def.id,hall=id==='kiln',one=chainOf('one'),two=chainOf('two'),three=chainOf('three');
  {const K=G.kiln,C=G.coals;G.loopVol.boil=hall?Math.max(.07*Math.exp(-Math.max(0,Math.abs(g.x-3)-6)/4),K?K.lit*(.10+.34*Math.min(1,K.roar))*Math.exp(-Math.hypot(g.x-K.x,g.y-K.y)/7):0):0;const S=G.spout;G.loopVol.fall=g.y<-20?0:Math.max(spout.m&&!(spout.ice>0)?.22*Math.exp(-Math.hypot(g.x-S.x,(g.y-S.y1)*1.5)/4):0,gate.t>2?.40*Math.exp(-Math.abs(g.x-6)/14)*sstep(2,4,gate.t):0);}
  G.elemsStep(dt,time,g);for(const c of chains)stepChain(c,dt,time,g);wallStep(dt);millStep(dt,time,g);furnaceStep(dt,time,g);gateStep(dt,time,g);stepStars(dt,time,g);lampsStep(g);G.foeStep(dt,time,g);G.awayHud?.();
  // While the wheel turns, the picture shows the wheel and what it lifts.
  if(wheel.m&&!grate.open&&wheel.lift>.04&&g.y>-20&&g.x>26.5&&g.x<41.5)G.focus={x:clamp((g.x+44)/2,34,38),vh:10.4,t:.5};
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');document.body.classList.remove('saying');}
  if(G.live&&!G.trip&&!G.finished){if(!G.ready&&g.y>-20&&g.x>G.bounds.top.max-.3&&sayT<=0)say('wait');
    if(!grate.seen&&id==='mill'&&g.x>39.6&&g.x<42.6&&g.y>1&&g.y<3&&!grate.open&&sayT<=0){grate.seen=true;say('grate');}
    if(one?.done&&one.t>9&&!two?.done&&!three?.done&&sayT<=0&&G.ready&&id==='yard')say('east');if((one?.done&&two?.done||two?.done&&two.t>8)&&!three?.done&&sayT<=0&&id==='yard'&&!said.hall)say('roof');
    // Help only after a good while.
    if(wait('h1',id==='yard'&&wall.w?.on&&g.x>8.5&&g.x<19&&g.y<3,dt,42))say('h1');if(wait('hc',id==='yard'&&one&&!one.done&&!wall.w?.on&&g.x>15,dt,34))say('hc');
    if(wait('h2',id==='mill'&&!grate.open&&g.x>27&&g.x<42.4&&g.y<3.4,dt,55))say('h2');if(wait('h2b',id==='mill'&&two&&!two.done&&g.x>45&&g.y<3.4,dt,45))say('h2b');
    if(wait('h4',g.x>25.3&&g.x<29&&g.y>-4&&g.y<3.4&&!!two?.done,dt,22))say('h4');if(wait('h3',hall&&g.x<13.5&&!three?.done&&g.y<G.HY+2.4,dt,60))say('h3');if(wait('h3b',hall&&g.x>13.8&&g.y>G.HY+1.5&&!three?.done,dt,46)){G.hintN=(G.hintN||0)+1;say(G.hintN%2?'h3b':'h3c');}}
  // The hall lights up when its chain breaks.
  const wk=G.mural.wk.value;if(three?.done)G.hallR=Math.min(40,(G.hallR||0)+dt*(2.4+(G.hallR||0)*.55));if(three?.done&&hall)wk.set(three.x,three.y+1,G.hallR+.5,0);else wk.set(0,-99,-9,0);
  U.uIn.value=hall?1-G.wokeAt(g.x,g.y):0;
  if(hall){for(const v of G.vents)if(rnd()<dt*(v.w>3?16:6))G.spark(v.x+rnd(-v.w,v.w)*.8,v.y0+rnd(0,(v.y1-v.y0)*.7),.1,rnd(-.1,.1),v.v*rnd(.5,.8),[.9,.6,.3],rnd(.7,1.5),0,.2);const C=G.coals;if(rnd()<dt*16)G.spark(rnd(C.a,C.b),C.y+rnd(-.2,.2),.1,rnd(-.3,.3),rnd(.6,2.2),[2.,.75,.2],rnd(.6,1.5),.3,.6);for(const [x,k] of [[C.a+2.2,.8],[C.b-2.2,.8]])G.glows.push({x:clamp(g.x<3?x:x,C.a,C.b),y:C.y+.4,k:.55*(1+.12*Math.sin(time*2.3+x)),c:0xff6a28,m:3,pr:0});}
  if(G.well.glow)G.well.glow.material.opacity=.14+.05*Math.sin(time*1.7);};
})(window.W);
