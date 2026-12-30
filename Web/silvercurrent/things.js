// What there is in Silvercurrent: three chains, a cracked wall, a water wheel, a furnace, the king's door, a tower full of machines, five lonely jobs, and a sea that can be let in and out.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),HY=G.HY,TY=G.TY,TOP=G.TOP,F=G.flood,sea=G.sea;
let scene;G.glows=[];G.finished=false;G.woken=false;G.did=k=>G.story?.did(k);
const say=k=>G.say(k),place=id=>G.placeOf(id),done=k=>G.story?.did(k),was=G.was={};                 // was: what was already done when she rested
const ring=(x,y,c,n=26,v=1)=>{const q=new T.Color(c);for(let k=0;k<n;k++){const a=k/n*6.28,s=rnd(1.5,3.4)*v;G.spark(x,y,.2,Math.cos(a)*s,Math.sin(a)*s,[q.r*1.8,q.g*1.8,q.b*1.8],rnd(.5,1),0,2);}};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4)*(o.v||1),rnd(.3,1.2)*(o.v||1),.25,.9,rnd(.9,1.8),o.a||.45,o.warm||0,.2);};
const shards=(x,y,n)=>{for(let i=0;i<n;i++)G.drop(x+rnd(-.8,.8),y+rnd(-.7,.7),rnd(-2.4,2.4),rnd(0,3),rnd(.6,1.5));};
// A picture standing on the ground: x, foot, width.
const prop=(n,pl,x,y,w,order,extra)=>{const t=tx[n],h=w*t.h/t.w,m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y+h/2,0);m.userData={w,h,x,y};return m;};
const op=(m,v)=>{m.material.uniforms.op.value=v;m.visible=v>.01;};
const placeIn=G.placeIn=id=>!!G.placeOf(id)&&(!G.story?.have||G.story.have.has(id)),team=id=>G.team.find(p=>p.id===id),PIPS=()=>!team('pip').post;

// ---- A chain that holds the king's door ----------------------------------------------------------------------------------------------
// Heat makes it glow; cold on hot metal breaks it. How it gets hot is different every time.
const CUT=.70,ASP=300/623,HOT=6.5;
const chains=G.chains=[];const chainFor=s=>{const pl=G.placeOf(s.place),h=s.h/.965,w=h*ASP*(s.thick?1.10:1),c={...s,H:h,W:w,k:0,hot:0,done:false,t:0,sh:0,shW:0,wet:!!s.wet};chains.push(c);const o={map2:tx['chain-hot']};
  c.lo=cut(tx.chain,[0,CUT,1,1],w,h*(1-CUT),pl,s.wet?2.62:2.35,o);c.up=cut(tx.chain,[0,0,1,CUT],w,h*CUT,pl,s.wet?2.63:2.36,o);c.lo.position.set(s.x,s.y-.09*h*.5+h*(1-CUT)/2,0);c.uy=s.y-.045*h+h*(1-CUT)+h*CUT/2;c.up.position.set(s.x,c.uy,0);c.g=spr(0xff8a30,2.6,0,2.3);c.g.scale.set(2.0,s.h*1.25,1);c.g.position.set(s.x,s.y+s.h*.58,0);
  if(s.wet)G.shells.push(c.sl={x:s.x,y:s.y,cy:s.y+1.12,sx:1.02,sy:1.42,fire:true,get done(){return c.done;},shOn:false,sh:0,shW:0,shT:0,get glow(){return c.k;}});if(was[s.id]){c.done=true;c.t=9;c.gone=true;c.up.visible=false;if(c.sl)c.sl.shOn=false;}return c;};
const chainN=G.doneN=()=>['one','two','three'].filter(k=>was[k]).length,bigVent=()=>{if(!G.vents.some(v=>v.big))G.vents.push({x:2.9,y0:G.coals.y,y1:G.HY+4.6,w:6.6,v:3.1,big:1},{x:G.wayUp,y0:G.HY-2.7,y1:G.HY+12,w:1.3,v:3.6,way:1});};
const chainOf=G.chainOf=id=>chains.find(c=>c.id===id);
const pouring=()=>spout.m!==undefined&&!(spout.ice>0)&&!(spout.off>0);
const breakChain=c=>{c.done=true;c.t=0;c.vy=1.5;c.hot=0;tone('snap',.85,c.thick?.86:1);G.shake=.45;G.buzz?.(420,.8,.6);const y=c.y+c.H*(1-CUT);for(let i=0;i<46;i++){const a=rnd(0,6.28),v=rnd(1,5.5);G.spark(c.x+rnd(-.1,.1),y+rnd(-.2,.5),.1,Math.cos(a)*v,Math.sin(a)*v+1,i%3?[2.2,1.2,.4]:[.6,.95,1.5],rnd(.4,1.1),-4,1.2);}puffs(c.x,y,8);for(const p of G.team)if(!(p.away>0))p.trick=1.15;
  if(c.sl){c.sl.shOn=false;}was[c.id]=1;const n=chainN();done('chain-'+n);for(const q of G.lamps)if(q.pl?.def.id===c.place&&Math.abs(q.x-c.x)<9)G.after(.35+Math.abs(q.x-c.x)*.11,()=>G.light(q));if(c.id==='three')bigVent();G.hud();};
const stepChain=(c,dt,time,g)=>{c.t+=dt;if(c.gone||Math.abs(g.y-c.y)>24)return;const near=Math.hypot(g.x-c.x,(g.y-c.y)*.8);
  if(c.done){c.vy+=9*dt;const y=c.uy+(c.off=(c.off||0)+c.vy*dt);c.up.position.y=y;c.up.position.x=c.x+Math.sin(c.t*17)*.06*Math.exp(-c.t*2);c.up.material.uniforms.op.value=1-sstep(.35,.85,c.t);c.up.visible=c.t<.9;c.k=damp(c.k,0,1.4,dt);}
  else{
    // Water running over it: no fire can warm it.
    c.wet=c.id==='two'&&pouring()&&!c.sl.shOn;if(c.sl?.shOn){c.sl.shT+=dt;c.sl.shW=Math.max(c.sl.shW,pouring()?.45:0);if(c.sl.shT>16){c.sl.shOn=false;tone('pop',.45,.8);for(let i=0;i<18;i++){const a=i/18*6.28;G.drop(c.x+Math.cos(a)*.95,c.sl.cy+Math.sin(a)*1.3,Math.cos(a)*1.4,Math.sin(a)*1.4+.6,rnd(.4,.9));}}}
    if(c.thick){const K=G.kiln;if(K?.on&&K.roar>.35&&K.smo<.7){c.warm=Math.min(1,(c.warm||0)+dt/2.3);if(c.warm>=1){if(c.hot<=0){done('red');tone('fire',.35,.8);}c.hot=HOT*G.D.hot;}}else c.warm=Math.max(0,(c.warm||0)-dt/(c.hot>0?HOT:G.D.soft?24:2.2));}
    if(c.wet&&c.hot>0){c.hot=0;tone('steam',.5,1.1);puffs(c.x,c.y+1.1,9);}
    c.hot=Math.max(0,c.hot-dt);c.k=damp(c.k,c.hot>0?.35+.65*sstep(0,1.6,c.hot):c.thick?.55*(c.warm||0):0,c.hot>0?5:3,dt);
    if(near<5.4&&!c.seen&&G.live){c.seen=true;done('see-'+c.id);}}
  const f=c.k*(1+.05*Math.sin(time*9+c.x)+.03*Math.sin(time*21));for(const m of [c.lo,c.up]){m.material.uniforms.mixk.value=c.k;m.material.uniforms.glow.value=.12*f;}c.g.material.opacity=.34*f;c.g.visible=c.k>.02;if(c.k>.04){G.glows.push({x:c.x,y:c.y+c.h*.55,k:f*.9,c:0xff8a3a,m:3.6,pr:3});if(rnd()<dt*8*c.k)G.spark(c.x+rnd(-.2,.2),c.y+rnd(.5,c.h),.1,rnd(-.2,.2),rnd(.3,1),[2.,.9,.25],rnd(.4,.9),.3,.8);}};
// No breath goes through stone: she has to stand in front of the chain.
const reach=(c,g)=>c.id==='one'?g.y<2.6&&(!wall.w?.on||g.x>G.crackWall.x+.3):c.id==='two'?g.y<3.3&&g.x>G.grateAt.x:true;G.chainReach=reach;
const chainAim=(id,g,C)=>{for(const c of chains){if(c.done||!reach(c,g))continue;const y=c.y+c.h*.52;
  if(id==='blaze')C.push([c.x,y,c.tried?2.2:-1.7,()=>{if(c.wet){done('wetchain');tone('steam',.45,1.15);puffs(c.x,y,7);}else if(c.thick){c.warm=Math.max(c.warm||0,.4);c.tried=true;done('thick');}else{c.hot=HOT*G.D.hot;done('glows');tone('fire',.3,1.3);}}]);
  if(id==='frost')C.push([c.x,y,c.hot>0?-3.4:-.6,()=>{if(c.hot>0)breakChain(c);else{done(c.wet&&pouring()?'wetchain':'cold');tone('icefree',.22,1.5);for(let i=0;i<8;i++)G.spark(c.x+rnd(-.3,.3),y+rnd(-.6,.6),.1,rnd(-.4,.4),rnd(-.6,.2),[.5,.8,1.2],rnd(.4,.9),-.4,1);}}]);
  if(id==='splash'&&c.hot>0)C.push([c.x,y,.6,()=>{c.hot=0;c.warm=0;tone('steam',.5,1);puffs(c.x,y,9);}]);}};

// ---- Lock one: old bricks, and something heavy enough to bring them down ------------------------------------------------------------------
const wall=G.walls1={bricks:[]};
const wallBuild=pl=>{const W=G.crackWall,h=W.h+.12,w=h*420/1041*.94;wall.m=cut(tx.wall,[0,0,1,1],w,h,pl,2.6);wall.m.position.set(W.x,W.y+h/2-.08,0);wall.r=cut(tx.rubble,[0,0,1,1],2.3,2.3*143/620,pl,3.3);wall.r.position.set(W.x+.1,W.y+.17,0);wall.r.visible=false;
  const q=wall.w={a:W.x-W.w/2,b:W.x+W.w/2,lo:()=>W.y-.3,hi:()=>W.y+W.h,on:true,hit(f){if(!q.on)return;q.on=false;wall.t=0;G.shake=.9;tone('ram',.8,.8);G.buzz?.(500,1,.8);G.hud();was.wall=1;done('wall');wall.m.visible=false;wall.r.visible=true;const d=f.face||1;
    for(let i=0;i<26;i++){const u=rnd(.04,.72),v=rnd(.03,.92),m=cut(tx.wall,[u,v,u+.24,v+.07],.27*w/1.1,.075*h,pl,3.35);m.position.set(W.x+(u-.4)*w,W.y+(1-v)*h,0);wall.bricks.push({m,x:m.position.x,y:m.position.y,vx:d*rnd(.4,5.5)+rnd(-1,1),vy:rnd(-.5,4.5),r:rnd(-9,9),a:0,t:rnd(1.6,2.8),n:0});}
    for(let i=0;i<22;i++)G.soft(W.x+rnd(-.5,.5),W.y+rnd(0,2.4),d*rnd(-.4,2),rnd(-.2,1.2),.3,1.1,rnd(.9,2),.5);}};G.walls.push(q);if(was.wall){q.on=false;wall.m.visible=false;wall.r.visible=true;}};
const wallStep=dt=>{for(const b of wall.bricks){if(b.t<=0)continue;b.t-=dt;b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.r*dt;const f=G.crackWall.y+.05;if(b.y<f&&b.vy<0){b.y=f;b.vy*=-.32;b.vx*=.5;b.r*=.4;}b.m.position.set(b.x,b.y,0);b.m.rotation.z=b.a;b.m.material.uniforms.op.value=Math.min(1,b.t*2);if(b.t<=0)b.m.visible=false;}
  if(wall.m&&wall.w.on){const g=G.girl;if(!wall.said&&G.live&&Math.abs(g.x-G.crackWall.x)<2.3&&g.y<1&&g.y>-20){wall.said=true;done('see-wall');}}};

// ---- Lock two: the wheel lifts the grate, as long as something turns it or holds it -------------------------------------------------------------
const wheel=G.wheel={lift:0,push:0,ang:0,v:0,ice:0},grate=G.grate={open:false},spout=G.spoutS={ice:0,off:0,k:1};
const wheelTop=X=>{const W=G.wheelAt,d=X-W.x;return Math.abs(d)<2.15?W.y+Math.sqrt(W.r*W.r-d*d)-.05:null;};
const millBuild=pl=>{const W=G.wheelAt,R=G.grateAt;wheel.m=cut(tx.wheel,[0,0,1,1],W.r*2,W.r*2,pl,2.4);wheel.m.position.set(W.x,W.y,0);wheel.fl={kind:'ice',at:X=>wheel.ice>0?wheelTop(X):null,span:()=>[W.x-2.1,W.x+2.1]};G.floaters.push(wheel.fl);
  const h=R.h+.1,w=h*420/919*.92;grate.m=cut(tx.grate,[0,0,1,1],w,h,pl,2.6,{win:[-999,999,-99,R.top+.12]});grate.H=h;grate.w={a:R.x-R.w/2,b:R.x+R.w/2,lo:()=>R.y+wheel.lift*(R.h-.12),hi:()=>R.top+.2,on:true};G.walls.push(grate.w);
  // The pour: the filmed fountain, turned over.
  const S=G.spout;spout.m=G.fxPlay('jet',{order:2.55,loop:G.FX?.jet?.loop,rate:1.5,place:q=>{const L=(S.y0-S.y1)*1.12,M=G.FX.jet;q.m.scale.set(L*M.w/M.h*1.15,-L*Math.max(.05,spout.k),1);q.m.position.set(S.x+(spout.bend||0)*.35,S.y0-L*Math.max(.05,spout.k)/2+.05,0);q.m.rotation.z=(spout.bend||0)*.5;q.op=.95*Math.min(1,spout.k*1.4);}});
  spout.im=cut(tx.pillar,[0,0,1,1],.95,2.15,pl,2.56,{cold:1});spout.im.rotation.z=PI;spout.im.position.set(S.x,(S.y0+S.y1)/2+.16,0);spout.im.visible=false;};
const pushWheel=(dir,s)=>{if(wheel.ice>0){tone('clank',.25,1.6);return;}if(dir<0){wheel.v+=1.6;wheel.rat=.5;tone('clank',.40,1.2);return;}if(wheel.push<=0||s>0)tone('wheel',.42,1);wheel.push=Math.max(wheel.push,s||.95);};
const millStep=(dt,time,g)=>{if(!wheel.m||wheel.gone)return;const W=G.wheelAt,R=G.grateAt;
  for(const c of G.cols)if(!c.gone&&c.top>c.y0+1.6&&c.x>W.x-W.r-1.3&&c.x<W.x-.5&&!(wheel.ice>0))wheel.push=Math.max(wheel.push,.2),wheel.col=true;
  const was=wheel.lift,inside=g.x>R.x&&g.x<R.x+1.9&&g.y>0&&g.y<3.6&&!G.trip;if(was.two&&!grate.open&&wheel.m){grate.open=true;}
  wheel.push=Math.max(0,wheel.push-dt);wheel.ice=Math.max(0,wheel.ice-dt);wheel.rat=Math.max(0,(wheel.rat||0)-dt);
  if(wheel.ice>0){if(wheel.lift>.2)wheel.lift=Math.min(1,wheel.lift+dt/.7);if(wheel.ice<.05){wheel.ice=0;thaw();}}
  else if(wheel.push>0)wheel.lift=Math.min(1,wheel.lift+dt/.85);else wheel.lift=Math.max(0,wheel.lift-dt/(G.D.soft?5.5:2.3));
  // From inside there is a plate in the floor that lets her out.
  if(inside){grate.hold=Math.min(1,(grate.hold||0)+dt/.6);}else grate.hold=Math.max(0,(grate.hold||0)-dt/1.2);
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
const millAim=(id,g,C)=>{if(!wheel.m||wheel.gone||g.y<-20||g.y>30)return;const W=G.wheelAt,S=G.spout,left=g.x<W.x-.3,on=wheel.ice>0&&g.ground&&Math.abs(g.x-W.x)<2.2&&g.y>-1;
  const wx=clamp(g.x+g.face*2.4,W.x-1.7,W.x+1.7),wy=clamp(g.y+.6,W.y-.4,W.y+1.3);
  if(id==='splash'&&!on)C.push([left?Math.min(wx,W.x-1.2):Math.max(wx,W.x+1.2),wy,-1.7,f=>pushWheel(left&&f>0?1:-1)]);
  if(id==='frost'&&!on)C.push([wx,wy,wheel.lift>.12&&!(wheel.ice>0)?-3.6:-1.0,()=>{wheel.ice=wheel.lift<.2?3.2:26*(G.D.soft?1.6:1);wheel.fk=Math.max(wheel.fk||0,.2);wheel.push=0;tone('icebridge',.55,1);tone('frost',.45,1);for(let i=0;i<34;i++){const a=rnd(0,6.28);G.spark(W.x+Math.cos(a)*rnd(1,2.5),W.y+Math.sin(a)*rnd(1,2.5),.2,rnd(-.8,.8),rnd(-.4,1.4),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);}if(wheel.lift>=.2)done('held');}]);
  if(id==='blaze'&&wheel.ice>0&&!on)C.push([wx,wy,.9,()=>{wheel.ice=0;thaw();tone('steam',.5,.9);puffs(W.x,W.y+1.4,10,{w:2.4});}]);
  if(id==='lucky'&&!on&&!(wheel.ice>0))C.push([wx,wy,.8,()=>{wheel.v+=left?-1.2:1.2;wheel.rat=.3;tone('clank',.2,1.5);}]);
  const c=chainOf('two');if(c&&!c.done&&reach(c,g)){const y=S.y0-.55;if(id==='frost'&&!(spout.ice>0)&&!(c.hot>0))C.push([S.x,y,-1.9,()=>{spout.ice=9*G.D.ice;spout.off=0;tone('frost',.45,1.1);tone('icefree',.35,1.1);for(let i=0;i<18;i++)G.spark(S.x+rnd(-.3,.3),S.y0-rnd(0,1.8),.2,rnd(-.8,.8),rnd(-.4,1.2),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);}]);
    if(id==='lucky'&&!(spout.ice>0))C.push([S.x,y,-1.3,d=>{spout.off=2.3*(G.D.soft?2:1.45);spout.dir=d;}]);
    if(id==='blaze'&&c.wet)C.push([S.x,y,1.5,()=>{say('wetchain');tone('steam',.45,1.15);puffs(S.x,y,7);}]);}};

// ---- Lock three: a furnace that must roar ----------------------------------------------------------------------------------------------------
const furnaceBuild=pl=>{const K=G.kilnAt,h=K.s,w=h*820/899,k=G.kiln={x:K.mx,y:K.my,on:false,done:false,roar:0,lit:0,smo:0};k.m=cut(tx.furnace,[0,0,1,1],w,h,pl,2.2,{map2:tx['furnace-hot']});k.m.position.set(K.x,K.y+h/2-.06,0);k.g=spr(0xff8a30,2.6,0,2.25);k.g.position.set(K.mx,K.my+.3,0);k.g2=spr(0xff9a40,9,0,2.1);k.g2.position.set(K.mx,K.my+.8,0);k.top=[K.x+.02,K.y+h-.15];};
const furnaceStep=(dt,time,g)=>{const k=G.kiln,SMO=4.2*G.D.moth;if(!k||!placeIn('kiln'))return;const c=chainOf('three');k.done=!!c?.done;if(k.done&&was.three&&!k.on&&!k.warm){k.warm=true;k.on=true;}const n=G.foes.filter(f=>f.on===k).length;k.roar=Math.max(0,k.roar-dt*(n&&!k.done?1.1:G.D.soft?.13:.30));
  if(k.on&&!k.done){k.smo=n>=2?k.smo+dt:Math.max(0,k.smo-dt*2);if(k.smo>.7&&!k.told){k.told=true;done('moths');}if(k.smo>.3&&rnd()<dt*7)G.soft(k.x+rnd(-.6,.6),k.y+rnd(0,.7),rnd(-.3,.3),rnd(.5,1.2),.2,.75,rnd(.8,1.4),.35);if(G.D.soft)k.smo=Math.min(k.smo,2.6);else if(k.smo>SMO){k.on=false;k.smo=0;k.roar=0;tone('steam',.4,.8);puffs(k.x,k.y+.6,10,{a:.4});done('smother');}}
  const to=k.on?.72+.28*Math.min(1,k.roar)-.50*Math.min(1,k.smo/SMO):0;k.lit=damp(k.lit,to,k.on?3:5,dt);const R=Math.min(1,k.roar)*(k.on?1:0),fl=1+(.05+.07*R)*Math.sin(time*(11+9*R))+.04*Math.sin(time*19.7);k.m.material.uniforms.mixk.value=k.lit;k.m.material.uniforms.glow.value=(.04+.16*R)*k.lit*fl;k.m.position.x=G.kilnAt.x+R*Math.sin(time*61)*.010;
  k.g.material.opacity=k.lit*(.40+.45*R)*fl;k.g.scale.setScalar(2.6+2.2*R);k.g2.material.opacity=k.lit*(.12+.20*R)*fl;k.g.visible=k.g2.visible=k.lit>.02;if(k.lit>.03){G.glows.push({x:k.x,y:k.y+.4,k:k.lit*(.8+.8*R)*fl,c:0xff8f3c,m:4.6,pr:4});if(rnd()<dt*(6+40*R))G.spark(k.x+rnd(-.6,.6),k.y+rnd(-.2,.5),.1,rnd(-.6,.6)-R,rnd(.6,2.2),[2.1,.9,.25],rnd(.4,1),.3,.8);if(rnd()<dt*(3+16*R))G.soft(k.top[0]+rnd(-.3,.3),k.top[1],rnd(-.2,.2),rnd(.8,1.8+R),.25,1.0,rnd(1.2,2.2),.30,.35*R,.3);if(R>.1&&rnd()<dt*30*R)G.spark(k.top[0]+rnd(-.3,.3),k.top[1],.1,rnd(-.4,.4),rnd(1.4,3.6),[2.2,.9,.25],rnd(.5,1.2),.2,.6);}
  if(!w.way)w.way=[[2.6,11,.30],[1.2,9,.34]].map(([a,b,o],i)=>{const q=spr(i?0xffd9a0:0xff9a48,1,0,2.22);q.scale.set(a,b,1);q.position.set(G.wayUp,HY+1.6,0);q.o=o;return q;});for(const q of w.way){q.material.opacity=damp(q.material.opacity,was.three?q.o*(1+.08*Math.sin(time*2.1)):0,2,dt);q.visible=q.material.opacity>.01;}if(was.three&&G.live&&g.y<-20&&Math.abs(g.x-G.wayUp)<4.5&&!(k.toldUp>time)){k.toldUp=time+40;if(k.wayT===undefined)k.wayT=0;}if(k.wayT>=0&&(k.wayT+=dt)>5){k.wayT=-1;say('warmup');}
  if(!k.seen&&G.live&&Math.hypot(g.x-G.kilnAt.x,g.y-G.kilnAt.y)<5.5){k.seen=true;done('see-furnace');}};
const furnaceAim=(id,g,C)=>{const k=G.kiln;if(!k||k.done||g.y>-20)return;const K=G.kilnAt;
  if(id==='blaze')C.push([k.x,k.y+.2,k.on?1.2:-1.3,()=>{if(!k.on){k.on=true;k.smo=0;tone('fire',.5,.75);G.burst({x:k.x,y:k.y,z:.1},26);done('lit');}else k.roar=Math.min(1.5,k.roar+.12);}]);
  if(id==='splash'&&k.on)C.push([k.x,k.y+.2,.8,()=>{k.on=false;k.roar=0;tone('steam',.6,.8);puffs(k.x,k.y+.6,12);}]);
  if(id==='lucky')C.push([K.hx,K.hy,-1.8,d=>{if(g.x>K.hx+.3){tone('clank',.15,1.8);return;}if(!k.on){for(let i=0;i<10;i++)G.soft(k.x+rnd(-.5,.5),k.y+rnd(-.1,.4),rnd(-.6,.6),rnd(.3,1),.2,.7,1,.35);return;}k.roar=G.foes.some(f=>f.on===k)?Math.min(.3,k.roar+.3):Math.min(1.5,k.roar+.62*(G.D.soft?1.25:1));tone('roar',.55,rnd(.95,1.05));G.shake=.18;G.burst({x:k.x,y:k.y+.2,z:.1},20);done('roar');}]);};

// ---- The king's door in the sea tower: three round windows, one for each chain -------------------------------------------------------------
const gate=G.gate={up:0,t:-1,win:[0,0,0],in:0};const GH=5.0;
const gateBuild=pl=>{const D=G.gateAt;gate.m=cut(tx.gate,[0,0,1,1],D.w,GH,pl,2.28,{win:[D.x0,D.x1,D.y0,D.top],arc:2.03});gate.y=D.y0-.06+GH/2;gate.m.position.set(D.x,gate.y,0);
  gate.lights=[.222,.512,.782].map(f=>{const x=D.x+(f-.5)*D.w,y=gate.y+(.5-.505)*GH;return [spr(0xffc45a,.98,0,2.32),spr(0xff9a3c,2.8,0,2.31)].map((s,i)=>{s.position.set(x,y,0);s.userData={x,y,i};return s;});});if(was.door){gate.t=99;gate.up=GH+.2;gate.m.visible=false;}};
G.towerIn=()=>['cave','pump','stair','top'].every(placeIn);
const gateStep=(dt,time,g)=>{if(!gate.m||g.y>30)return;const D=G.gateAt;['one','two','three'].forEach((id,i)=>{const c=chainOf(id),on=was[id]&&(g.y>-20)&&(!c||c.t>1.6||Math.abs(g.x-D.x)<8);gate.win[i]=damp(gate.win[i],on?1:0,1.8,dt);const f=gate.win[i]*(1+.05*Math.sin(time*7+i));gate.lights[i].forEach((s,j)=>{const y=s.userData.y+gate.up;s.position.y=y;s.material.opacity=(j?.30:.95)*f*(1-sstep(D.top-.9,D.top-.3,y));s.visible=s.material.opacity>.01;});if(f>.1&&gate.up<2)G.glows.push({x:gate.lights[i][0].userData.x,y:gate.lights[i][0].userData.y,k:.5*f,c:0xffb050,m:1.6,pr:1});});
  if(!gate.said&&G.live&&Math.abs(g.x-D.x)<2.4&&g.y>-20&&g.y<3&&chainN()<3&&!sea.in){gate.said=true;done('see-door');}
  if(gate.t<0){if(chainN()===3&&g.y>-20&&!G.trip&&G.live&&(chainOf('one')?.t??9)>2.6&&Math.abs(g.x-D.x)<17&&g.ground){if(!G.towerIn()){if(!gate.wait){gate.wait=true;G.after(6,()=>say('wait'));}}gate.t=0;G.foesHome();}return;}
  const t0=gate.t;gate.t+=dt;const t=gate.t,at=s=>t0<=s&&t>s;if(at(.05)){done('opens');G.focus={x:clamp((g.x+D.x)/2,D.x-7,D.x+7),y:2.8,vh:11.6,t:6.2};}
  if(at(.9)){tone('gate',.75,1);G.buzz?.(1500,.4,.7);}if(t>.9&&t<5.4){G.shake=Math.max(G.shake||0,.16);if(rnd()<dt*26)G.soft(D.x+rnd(-1.9,1.9),rnd()<.4?D.top-.1:D.y0+.1,rnd(-.4,.4),rnd(-.5,.3),.2,.7,rnd(.6,1.2),.35);}
  if(t<9){gate.up=(GH+.2)*sstep(1.0,5.2,t);gate.m.position.set(D.x+(t<5.2&&t>.9?Math.sin(time*57)*.012:0),gate.y+gate.up,0);gate.m.visible=t<5.4;}if(at(5.3)){was.door=1;for(const p of G.team)p.trick=1.15;done('door-open');for(const q of G.lamps)if(q.y>-20&&q.y<30&&Math.abs(q.x-D.x)<9)G.after(Math.abs(q.x-D.x)*.10,()=>G.light(q));}
  // She only has to stop in the doorway.
  if(t>5.4&&!sea.in&&G.live&&!G.trip&&!G.story.free&&g.ground&&g.y<.4&&Math.abs(g.x-D.x)<1.25){gate.in+=Math.abs(g.vx)<2.4?dt:-dt;gate.in=Math.max(0,gate.in);if(gate.in>.30){gate.in=0;done('enter');}}else gate.in=0;};

// ---- The king's gate over the cave, and the wheel that moves both the gate and the sluice ------------------------------------------------------------------------------------------------------------
const valve=G.valve={a:0,v:0,n:0};let plug,jet,leaf=[],gk=0,shutT=0;
const caveBuild=pl=>{const V=G.valveAt,S=G.sluiceAt;plug=cut(tx.plug,[0,0,1,1],S.r*2,S.r*2*tx.plug.h/tx.plug.w,pl,2.3);plug.position.set(S.x,S.y,0);valve.m=cut(tx.valve,[0,0,1,1],V.r*2,V.r*2,pl,2.45);valve.m.position.set(V.x,V.y,0);
  const A=G.shaftAt,w=(A.x1-A.x0)/2;leaf=[0,1].map(i=>{const m=cut(tx.hatch,[i/2,0,(i+1)/2,1],w+.03,A.h,pl,2.35,{win:[A.x0,A.x1,-999,999]});m.position.set(A.x0+w*(i+.5),A.y,0);return m;});};
const openIt=()=>{if(valve.n)return;valve.n=1;valve.t=0;tone('wheel',.6,.9);tone('gears',.5,.9);done('valve');};
// It slides into the walls to both sides, slowly at first, and stays there.
const T1=.7,T2=2.3,TB=3.0;const leafStep=(dt,g)=>{if(!leaf.length)return;const A=G.shaftAt,w=(A.x1-A.x0)/2;if(valve.n){const t=valve.t;gk=sstep(T1,T2,t);if(t>T1&&t<T2){G.shake=Math.max(G.shake||0,.12);if(rnd()<dt*22)G.soft(rnd(A.x0,A.x1),A.y-.3,rnd(-.3,.3),rnd(-.8,-.2),.10,.4,rnd(.5,1),.4);}if(G.gateShut&&gk>.45)G.gateShut=false;}
  leaf.forEach((m,i)=>{m.visible=gk<.995;m.position.x=A.x0+w*(i+.5)+(i?1:-1)*gk*(w+.05);});
  if(!valve.n&&G.live&&g.y>TY+9.6&&!valve.up){valve.up=true;done('shut');}if(!valve.n&&g.y+1.62>G.roof(g.x,g.y)-.05&&g.vy>=0&&!g.ground&&(shutT-=dt)<=0){shutT=.6;tone('ram',.22,1.5);G.shake=Math.max(G.shake||0,.12);for(let i=0;i<5;i++)G.soft(g.x+rnd(-.4,.4),g.y+1.7,rnd(-.4,.4),rnd(-.6,0),.08,.3,rnd(.4,.8),.4);}else if(shutT>0)shutT-=dt;};
const floodJet=(x,y,d,L,w,o={})=>G.fxPlay('jet',{order:o.order||2.75,loop:G.FX?.jet?.loop,rate:1.7,base:o.base||.14,sea:1,place:q=>{const k=o.k?o.k():1;q.m.scale.set(w,L*k,1);q.m.rotation.z=-d*PI/2;q.m.position.set(x+d*L*k/2,y,0);q.op=Math.min(1,k*1.5)*(o.op??1);}});
const valveStep=(dt,time,g)=>{if(!valve.m)return;const S=G.sluiceAt;leafStep(dt,g);valve.v=damp(valve.v,valve.n&&valve.t<TB?-9:0,valve.n?3:4,dt);valve.a+=valve.v*dt;valve.m.rotation.z=valve.a;
  if(!valve.n)return;
  const t0=valve.t;valve.t+=dt;const t=valve.t,at=s=>t0<=s&&t>s;if(t<TB+.5){const a=G.cam.aspect;G.focus={x:a<1?4.6:a<1.5?3:2.2,y:TY+6.4,vh:Math.min(15.4,23.4/a),t:.3};}
  if(t>1.5&&t<TB){G.shake=Math.max(G.shake||0,.10+.16*t/TB);plug.position.x=S.x+Math.sin(time*60)*.02*t;if(rnd()<dt*30*t)G.drop(S.x-rnd(.9,1.4),S.y+rnd(-1.3,1.3),rnd(-5,-2),rnd(-.5,1.5),rnd(.5,1.3));}if(at(T1)){tone('ram',.35,1.2);tone('gears',.45,.7);}if(at(T2)){tone('ram',.5,.9);}if(at(2.2)){tone('ram',.6,.7);done('hear');}
  if(at(TB)){tone('gateburst',.95,1);tone('waterrise',.5,.7);G.shake=.9;G.buzz?.(900,1,.9);plug.u=1;plug.vx=-9;plug.vy=5;jet=floodJet(S.x+1.7,S.y,-1,11,3.9,{base:.2,k:()=>jet?Math.min(1,(valve.t-TB)/.22)*(F.L>S.y+1?Math.max(0,1-(F.L-S.y-1)*.8):1):.1,order:3.25});for(let i=0;i<60;i++)G.drop(S.x-1,S.y+rnd(-1.4,1.4),rnd(-13,-3),rnd(-1,6),rnd(.8,2));puffs(S.x-1.4,S.y,14,{w:2,h:4,v:2});if(g.x>1&&g.y<TY+3.4){g.vx=-7;g.vy=7.5;g.ground=false;g.air=.2;g.stun=.3;g.bounced=.4;G.FM.next='hop';G.FM.s='idle';}G.floodStart();F.k=0;done('climb');}
  if(t>TB){if(F.ph==='climb')F.k=damp(F.k,1,3,dt);if(plug.u){plug.vy-=20*dt;plug.position.x+=plug.vx*dt;plug.position.y+=plug.vy*dt;plug.rotation.z-=plug.vx/S.r*dt;if(plug.position.y<TY+S.r-.05&&plug.vy<0){plug.position.y=TY+S.r-.05;plug.vy=plug.hop?0:4.2;if(!plug.hop)tone('ram',.5,.8);plug.hop=1;}plug.vx*=Math.exp(-.7*dt);if(plug.position.x<-.2){plug.position.x=-.2;plug.vx=Math.abs(plug.vx)*.3;}if(F.L>TY+S.r*2+.4){plug.visible=false;plug.u=0;}}if(t<TB+4.5&&rnd()<dt*70)G.drop(S.x-rnd(1,7),S.y+rnd(-.8,.6),rnd(-8,-2),rnd(-1,3),rnd(.6,1.6));if(jet&&F.L>S.y+2.4&&!jet.dead)jet.dead=true;}};

// ---- Water bursts in through old pipes and round windows, just ahead of the flood ----------------------------------------------------------------------------------
const bursts=(G.burstsAt||[]).map(b=>({...b,on:false,t:0}));
const burstStep=dt=>{for(const b of bursts){if(!b.on){if(F.ph==='climb'&&F.L>b.y-(b.lead||5)){b.on=true;b.t=0;tone('snap',.35,rnd(.9,1.2));tone('jet',.5,.8);tone('spray',.4,.9);G.shake=Math.max(G.shake||0,.5);b.q=floodJet(b.x-b.d*.3,b.y,b.d,b.L||4.6,b.w||1.7,{k:()=>Math.min(1,b.t/.25)*clamp((b.y+.9-F.L)/.9,0,1)});for(let i=0;i<22;i++)G.drop(b.x,b.y+rnd(-.4,.4),b.d*rnd(2,9),rnd(-1,3),rnd(.6,1.6));}continue;}
  if(b.q){b.t+=dt;if(rnd()<dt*16)G.drop(b.x+b.d*rnd(.5,3.4),b.y+rnd(-.3,.2),b.d*rnd(1,5),rnd(-.6,1.4),rnd(.5,1.3));if(F.L>b.y+1){b.q.dead=true;b.q=null;}}}};

// ---- Water out of old pipes: frozen, it makes stairs -----------------------------------------------------------------------------------------------------------
const pours=G.poursS=[];const pumpBuild=pl=>{for(const p of G.pours){const q={...p,k:1,ice:0,fi:0};q.fx=G.fxPlay('jet',{order:2.55,loop:G.FX?.jet?.loop,rate:1.6,from:pours.length*4,place:f=>{const lo=Math.max(q.y0,F.L,gk<.4?G.shaftAt.y+.42:-9),L=Math.max(.3,(q.y1-lo)*1.06);f.m.rotation.z=0;f.m.scale.set(1.75,-L*Math.max(.05,q.k),1);f.m.position.set(q.x,q.y1-L*Math.max(.05,q.k)/2+.05,0);f.op=.9*Math.min(1,q.k*1.4);}});q.im=cut(tx.pillar,[0,0,1,1],1.15,(q.y1-q.s)*1.0,pl,2.56,{cold:1});q.im.rotation.z=PI;q.im.position.set(q.x,(q.y1+q.s)/2+.1,0);q.im.visible=false;pours.push(q);}
  boiler.m=cut(tx.boiler,[0,0,1,1],3.4,3.4*tx.boiler.h/tx.boiler.w,pl,2.42);boiler.m.position.set(G.boilerAt.x,G.boilerAt.y-boiler.m.geometry.parameters.height/2+.10,0);boiler.g=spr(0xff8a30,2.4,0,2.44);boiler.g.position.set(G.boilerAt.x,G.boilerAt.y-.9,0);};
const freezePours=()=>{pours.forEach((q,i)=>G.after(.02+i*.10,()=>{q.ice=10;G.addIce('step',q.x,q.s,{w:2.5,h:1.05,half:1.14,life:10});for(let k=0;k<12;k++)G.spark(q.x+rnd(-.4,.4),rnd(q.s,q.y1),.2,rnd(-.8,.8),rnd(-.4,1.2),[.55,.85,1.25],rnd(.4,1),-1.2,1.5);tone('icefree',.34,1.1+i*.14);}));tone('icebridge',.5,1.1);done('stairs');};
const pourStep=(dt,time)=>{for(const q of pours){const was=q.ice;q.ice=Math.max(0,q.ice-dt);const fl=!(q.ice>0);if(was>0&&fl){tone('icefree',.3,.9);for(let i=0;i<14;i++)G.drop(q.x+rnd(-.4,.4),rnd(q.s,q.y1),rnd(-1.2,1.2),rnd(-.4,1.4),rnd(.5,1.2));}q.k=damp(q.k,fl?1:.02,fl?5:14,dt);q.fi=damp(q.fi,fl?0:1,fl?14:9,dt);q.im.visible=q.fi>.03;if(q.im.visible){q.im.material.uniforms.op.value=Math.min(1,q.fi*1.3);q.im.position.x=q.x+(q.ice<2.2?Math.sin(time*46)*.015:0);}
  if(q.fx&&q.y1<F.L-.4){q.fx.dead=true;q.fx=null;}if(fl&&q.fx&&G.here?.def.id==='pump'&&rnd()<dt*14)G.drop(q.x+rnd(-.3,.3),Math.max(q.y0,F.L,gk<.4?G.shaftAt.y+.25:-9)+.1,rnd(-1.4,1.4),rnd(.6,2.2),rnd(.4,1));}};

// ---- The boiler under a brass plate: one breath of fire, and it blows ---------------------------------------------------------------------------------------------
const boiler=G.boiler={hot:0,t:0,n:0};
const heat=()=>{boiler.hot=9;boiler.t=.34;tone('fire',.5,.8);tone('boil',.2,1);done('boiler');};
const boilStep=(dt,time,g)=>{if(!boiler.m)return;const B=G.boilerAt;boiler.hot=Math.max(0,boiler.hot-dt);boiler.t-=dt;boiler.k=damp(boiler.k||0,boiler.hot>0?1:0,4,dt);boiler.g.material.opacity=.5*boiler.k*(1+.1*Math.sin(time*13));boiler.g.visible=boiler.k>.02;if(boiler.k>.05)G.glows.push({x:B.x,y:B.y-.6,k:boiler.k,c:0xff8c34,m:3.4,pr:4});boiler.m.position.x=B.x+(boiler.hot>0&&boiler.t<.3?Math.sin(time*70)*.02:0);
  const on=g.ground&&Math.abs(g.x-B.x)<1.55&&Math.abs(g.y-B.y)<.3&&!G.trip;if(boiler.hot>0&&boiler.t<=0&&(on||!boiler.n)){boiler.t=1.0;boiler.n++;tone('steam',.8,.9);tone('jet',.5,.7);G.shake=.5;G.buzz?.(260,.7,.5);G.fxPlay('steam',{order:4.5,rate:2.4,op:.9,place:q=>{q.m.rotation.z=0;q.m.scale.set(4.4,8.2,1);q.m.position.set(B.x,B.y+3.9,0);}});for(let i=0;i<20;i++)G.soft(B.x+rnd(-.9,.9),B.y+rnd(0,.8),rnd(-.8,.8),rnd(5,13),.35,1.3,rnd(.6,1.3),.5,.1);
    if(on){g.vy=18.9;g.ground=false;g.held=false;g.air=.2;g.bounced=.9;g.vx*=.4;g.spent=false;g.y+=.03;G.FM.next='hop';G.FM.s='idle';tone('leap',.4,.9);}}};

// ---- The horn: Pip fills the shaft with bubbles -----------------------------------------------------------------------------------------------------------------------
const horn=G.horn={on:0,t:0,n:0};
const stairBuild=pl=>{horn.m=cut(tx.horn,[0,0,1,1],2.3,2.3*tx.horn.h/tx.horn.w,pl,2.6);const h=horn.m.geometry.parameters.height;horn.m.position.set(G.hornAt.x,G.hornAt.y-h/2+.1,0);};
const hornStep=(dt,time)=>{if(!horn.m)return;horn.t-=dt;horn.k=damp(horn.k||0,horn.on>0?1:0,8,dt);horn.m.scale.set(1+.03*horn.k*Math.sin(time*22),1+.05*horn.k*Math.sin(time*22+1),1);if(horn.on>0&&horn.t<=0){horn.t=.62;horn.on--;const q=G.hornBubble(G.hornAt.x+rnd(-.25,.25),G.hornAt.y+.1,2.5);if(q)tone('bubble',.5,rnd(.85,1.2));}};
// Holding back a whole sea is hard work: Frost, Blaze and Splash can each do it once, then need a breath. Three dragons in turn hold it longer than one.
F.rest={frost:0,blaze:0,splash:0};const held=(C,id,q)=>{const f=q[3];if(F.rest[id]>0){q[2]+=.4;q[3]=()=>{tone('leap',.12,.8,1800);done('rest');};}else q[3]=()=>{F.rest[id]=8;f();};C.push(q);};
G.thingPress=(p,g)=>{if(p.id==='pip'&&horn.m&&!horn.on&&Math.abs(g.y-TY-34.4)<3.4&&Math.abs(g.x-G.hornAt.x)<7){horn.on=5;horn.t=.12;const f=Math.sign(G.hornAt.x-g.x)||1;p.act={t:0,f,done:true,x:G.hornAt.x-f*.9,y:G.hornAt.y-1.1};p.trick=0;tone('float',.4,.9);done('horn');return true;}return false;};

const towerAim=(id,g,C)=>{if(g.y<30)return;const V=G.valveAt,B=G.boilerAt;
  if(id==='splash'&&!valve.n&&valve.m)C.push([V.x,V.y,-1.6,()=>{if(!G.towerIn()){say('wait');return;}openIt();}]);
  if(id==='frost'){if(pours.length&&pours.some(q=>!(q.ice>1.5))&&g.y>TY+9.5&&g.y<TY+17.8&&g.y>=F.L-.5){const q=pours[0];C.push([clamp(g.x+g.face*1.6,1.1,6.1),clamp(g.y+1.6,TY+13.2,TY+18.5),-3.4,freezePours]);}
    if(F.ph==='climb'&&F.ice<=0&&g.y-F.L<7)held(C,'frost',[g.x+g.face*1.4,Math.max(F.L,g.y-3),.5,()=>G.freezeFlood()]);}
  if(id==='blaze'){if(boiler.m&&!(boiler.hot>1)&&Math.abs(g.y-B.y)<2.6)C.push([B.x,B.y-.5,-3.2,heat]);
    if(F.ph==='climb'&&g.y-F.L<6&&F.ice<=0)held(C,'blaze',[g.x+g.face*1.4,Math.max(F.L,g.y-3),.6,()=>{F.push=1.4;F.L-=1.3;tone('steam',.7,.85);for(let i=0;i<18;i++)G.soft(g.x+rnd(-3.4,3.4),F.L+rnd(.2,1.4),rnd(-.6,.6),rnd(1,3),.4,1.4,rnd(1,1.8),.5,.1);done('boilsea');}]);}
  // A rescue, not a lift: only with the sea close behind her, always to the same height above it, and Splash needs a breath before the next.
  if(id==='splash'&&F.ph==='climb'&&g.y-F.L<3.6&&F.ice<=0)held(C,'splash',[g.x+g.face*.2,Math.max(F.L+.2,g.y-3),-.5,()=>{const x=clamp(g.x+g.vx*.12,-9.4,9.4);G.addCol(x,{level:F.L,flood:true,a:-12,b:12},3.4,2.0);done('spout');}]);};

// ---- Five lonely jobs ----------------------------------------------------------------------------------------------------------------------------
// Each one is two pictures: with its dragon, and without.
const finds=G.finds={};const pairBuild=(k,pl,a,b,at,o={})=>{const y=at.y-(o.sink??.08);finds[k]={k,at,a:prop(a,pl,at.x,y,at.w,o.order||2.34),b:prop(b,pl,at.x+(o.dx||0),y+(o.dy||0),at.w*(o.bw||1),o.order||2.34),v:0,s:0};};
const findStep=(dt,time,g)=>{for(const k in finds){const q=finds[k],p=team(k);p.gone=!!p.post;op(q.a,p.post?1:0);op(q.b,p.post?0:1);if(!p.post)continue;
    // It wobbles a little while somebody in there giggles.
    q.s=damp(q.s,p.gig<.45?1:0,9,dt);const a=Math.sin(time*31)*.012*q.s,h=q.a.userData.h;q.a.rotation.z=k==='lucky'?Math.sin(time*1.1)*.012+a*.5:a;q.a.scale.set(1+q.s*.012*Math.sin(time*37),1-q.s*.012*Math.sin(time*37),1);
    const c=q.at;if(k==='pip'&&rnd()<dt*3)G.spark(c.x+rnd(-.8,.8),c.y+rnd(1,2),.1,rnd(-.2,.2),rnd(.2,.7),[1.0,.9,1.1],rnd(.8,1.6),.1,.8);if(k==='blaze')G.glows.push({x:c.x,y:c.y+.9,k:.75+.15*Math.sin(time*9),c:0xff9a3c,m:3.2,pr:2});if(k==='frost'&&rnd()<dt*7)G.soft(c.x+rnd(-.9,.9),c.y+rnd(.9,1.4),rnd(-.2,.2),rnd(-.35,.05),.15,.6,rnd(1,1.8),.28);if(k==='splash'&&rnd()<dt*5)G.drop(c.x+rnd(-.8,.8),c.y+1.4,rnd(-1.2,1.2),rnd(1,2.8),rnd(.4,.9));}};
const wet=(x,y,w,h)=>{for(let i=0;i<34;i++)G.drop(x+rnd(-w,w),y+rnd(-h,h),rnd(-2.2,2.2),rnd(.2,3.4),rnd(.5,1.3));tone('splash',.42,1.05);tone('spray',.3,1);};
const findAim=(id,g,C)=>{if(g.y<-20||g.y>30||sea.in)return;const L=G.lineAt,O=G.foamAt;
  if(id==='splash'&&finds.lucky&&team('lucky').post&&g.y>1.6)C.push([L.x,L.y+1.3,-2.4,()=>{wet(L.x,L.y+1.2,1.2,.9);done('rinse-lucky');}]);
  if((id==='splash'||id==='lucky')&&finds.pip&&team('pip').post&&g.y<1.6)C.push([O.x,O.y+1.1,-2.4,()=>{if(id==='splash')wet(O.x,O.y+1.1,1,.9);for(let i=0;i<22;i++)G.soft(O.x+rnd(-1,1),O.y+rnd(.4,2),g.face*rnd(.4,3),rnd(.2,1.8),.2,.8,rnd(.7,1.5),.5,0,.2);done('rinse-pip');}]);};

// ---- The king's overflow pipe: a quick way home, and a fountain ever after ------------------------------------------------------------------------
let fnt=null;const fountStep=(dt,g)=>{if(!was.two||!placeIn('pier'))return;const J=G.jetAt;if(sea.k>.02||sea.to){if(fnt){fnt.keep=false;fnt.life=0;fnt=null;}return;}if(!fnt){fnt=G.addCol(J.x,{level:TOP+.02,a:J.x-3,b:J.x+3,place:'pier'},J.H,1e9);fnt.keep=true;}
  // Whoever steps into it is carried up to the roof.
  const d=Math.abs(g.x-J.x);if(d<.80&&!G.trip&&!g.inSea&&!g.rib&&g.y>-20&&g.y<fnt.top-.30&&g.y>TOP-.1){if(!fnt.said&&G.live){fnt.said=true;done('fountain');}if(g.ground)tone('jet',.3,1);g.ground=false;g.air=Math.max(.2,g.air);g.held=false;g.floating=false;g.vy=damp(g.vy,9.4,8,dt);g.vx*=Math.exp(-1.5*dt);if(rnd()<dt*50)G.drop(g.x+rnd(-.4,.4),g.y,rnd(-2,2),rnd(0,3),rnd(.5,1.1));}};
const pipeS=G.pipeS={};const pipeStep=(dt,g)=>{if(!pipeS.m)return;const P=G.pipeAt;if(!was.two||G.trip||!G.live||Math.abs(g.y-P.y)>1.2||g.x<P.x-1.0||!(g.vx>.3||g.x>P.x-.2)){return;}
  tone('waterrise',.5,1.2);tone('jet',.5,.8);done('pipe');G.trip={k:'go',t:0,to:{x:G.jetAt.x,y:TOP+1.3,face:1},then(){g.vy=13.6;g.ground=false;g.air=.2;g.vx=0;tone('splash',.5,1);tone('spray',.45,1);for(let i=0;i<40;i++)G.drop(g.x+rnd(-.5,.5),g.y+rnd(-.6,1),rnd(-3,3),rnd(1,7),rnd(.6,1.5));}};};

// ---- Things that lie on the sand and float when the sea is in ----------------------------------------------------------------------------------------------
const boats=G.boatsS=[];const boatBuild=(pl,ns)=>{for(const b of G.boats.filter(b=>ns.includes(b.n))){const q={...b,cx:b.x,y:TOP,r:0,dip:0,ph:b.x};q.m=prop(b.n,pl,b.x,TOP-.10,b.w,2.36);q.fl={kind:'wood',at:X=>Math.abs(X-q.cx)<q.w*.40?q.y+.52:null,span:()=>[q.cx-q.w*.4,q.cx+q.w*.4]};G.floaters.push(q.fl);boats.push(q);}};
const buoys=[];const buoyBuild=(pl,f)=>{for(const b of G.buoys.filter(f))buoys.push({...b,m:prop('buoy',pl,b.x,TOP-.12,b.w,2.37),ph:b.x});};
// The great yellow duck. In the tower it rides on the flood; afterwards it lives in the harbour. Nobody can sit still on it.
const duck=G.duck={x:G.duckAt.x,y:G.duckAt.y,vx:0,r:0,sq:0},duckB={x:G.duckSea.x,y:TOP,r:0,sq:0};
const boing=(q,g,top,v)=>{g.y=q.y+top;g.vy=v;g.bounced=.6;g.held=false;g.go=false;g.spent=false;g.ground=false;g.inv=Math.max(g.inv||0,.5);q.sq=1;if(G.FM){G.FM.next='hop';G.FM.s='idle';}tone('bubble',.6,.7);tone('leap',.3,1.3);G.buzz?.(120,.25,.4);if(!q.said){q.said=true;done('duck');}};
const drawDuck=(q,dt,lift)=>{q.sq=damp(q.sq,0,7,dt);const s=q.sq*Math.cos(q.sq*9);q.m.scale.set(1+.10*s,1-.16*s,1);q.m.position.set(q.x,q.y+q.m.userData.h/2*(1-.16*s)+lift,0);q.m.rotation.z=q.r;};
const seaThings=(dt,time,g)=>{const lv=sea.k>.01?sea.L:-99;for(const b of boats){const fl=clamp((lv-.42-TOP)/1.2,0,1),on=g.ground&&!g.inSea&&Math.abs(g.x-b.cx)<b.w*.4&&Math.abs(g.y-b.y-.52)<.2;b.dip=damp(b.dip,on?.13*fl:0,5,dt);b.cx=b.x+(b.X-b.x)*sstep(.0,1,fl)+(fl>.9?.35*Math.sin(time*.35+b.ph):0);b.y=Math.max(TOP,lv-.40+G.swell(b.cx,time))-b.dip;b.r=fl>.05?Math.sin(time*.9+b.ph)*.035*fl:b.ph%2>0?.03:-.04;b.m.position.set(b.cx,b.y-.10+b.m.userData.h/2,0);b.m.rotation.z=b.r;if(on&&fl>.5)g.y=b.y+.52;}
  for(const b of buoys){const fl=clamp((lv-.55-TOP)/1,0,1),x=b.x+(b.X-b.x)*fl,y=Math.max(TOP-.12,lv-.55+G.swell(x,time));b.m.position.set(x,y+b.m.userData.h/2,0);b.m.rotation.z=(1-fl)*1.12+fl*Math.sin(time*1.2+b.ph)*.10;}
  if(duckB.m){const q=duckB,on=!!(G.story?.after?.());q.m.visible=on;if(on){const fl=clamp((lv-.5-TOP)/1.2,0,1);q.x=G.duckSea.x+(fl>.9?1.1*Math.sin(time*.23):0);q.y=Math.max(TOP-.05,lv-.55+G.swell(q.x,time));q.r=fl*Math.sin(time*1.1)*.06;if(!G.trip&&!g.ground&&!g.inSea&&g.vy<0&&!g.rib&&Math.abs(g.x-q.x)<1.0&&g.y<q.y+1.72&&g.y>q.y+.9)boing(q,g,1.72,13.8);drawDuck(q,dt,0);}}
  if(lever.m){lever.k=damp(lever.k,sea.to?1:0,5,dt);lever.m.rotation.z=(lever.k-.5)*-.05+(sea.moving?Math.sin(time*40)*.006:0);}};
const duckStep=(dt,time,g)=>{const q=duck;if(!q.m||g.y<30)return;if(!q.af&&F.L>q.y+.3)q.af=true;if(q.af){const to=clamp(g.x+Math.sin(time*.5)*4,-8.6,8.6);q.vx=damp(q.vx,clamp((to-q.x)*.5,-1.6,1.6),.8,dt);q.x+=q.vx*dt;q.y=damp(q.y,F.L-.62+Math.sin(time*2.3)*.12,F.ice>0?20:7,dt);q.r=Math.sin(time*1.7)*.10-q.vx*.05;}else q.r=0;
  // It throws her up, once for every ledge.
  if(!G.trip&&!g.ground&&g.vy<0&&!g.rib&&!g.floating&&Math.abs(g.x-q.x)<1.05&&g.y<q.y+1.72&&g.y>q.y+.8){if(!q.af)boing(q,g,1.72,12.2);else if(!F.tub){boing(q,g,1.72,10.6);F.tub=1;}}drawDuck(q,dt,0);};

// ---- The tide lever on the quay ------------------------------------------------------------------------------------------------------------------------------
const lever={m:null,k:0};const quayWall={a:G.sea.a-.15,b:G.sea.a+.5,lo:()=>-1,hi:()=>8,on:false};G.walls.push(quayWall);
G.leverNear=g=>lever.m&&G.live&&!G.trip&&g.ground&&!g.inSea&&Math.abs(g.x-G.leverAt.x)<1.15&&Math.abs(g.y-G.leverAt.y)<.5;
G.thingCast=g=>{if(!G.leverNear(g))return false;if(!G.story.free){tone('clank',.3,1.4);say('lever');return true;}if(sea.moving)return true;const to=sea.to?0:1;tone('gears',.5,.9);tone('clank',.5,.8);G.tide(to);G.focus={x:-34.6,y:2.6,vh:11.4,t:5.6};done(to?'tide-in':'tide-out');return true;};

// ---- The people of Silvercurrent, on their bench ----------------------------------------------------------------------------------------------------------------------
const folk={};const folkStep=(dt,time,g)=>{if(!folk.a)return;const q=G.folkAt,n=chainN();if(n>(folk.n||0)&&Math.abs(g.x-q.x)<9&&g.y>-20&&g.y<30&&!G.trip){folk.n=n;G.cheer=Math.max(G.cheer||0,4.5);tone('cheer',.5,1);}const up=sea.in||G.story?.after?.()||G.cheer>0;if(up&&!folk.up&&sea.in&&Math.abs(g.x-q.x)<12)tone('cheer',.6,1);folk.up=up;folk.a.go(up?'cheer':'glum');folk.a.pose(q.x,q.y,1,0,dt,1);folk.a.shade(q.x,q.y,q.y,3.2);};
const lairStep=()=>{for(const p of G.team)if(p.lair&&p.gig<.05&&!p.gigS){p.gigS=true;const d=Math.hypot(p.x-G.girl.x,p.y-G.girl.y);if(d<13)G.giggle?.(p,clamp(1-d/14,.1,1));}else if(p.gig>.5)p.gigS=false;};

// ---- Wish seeds ----------------------------------------------------------------------------------------------------------
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const seeds=G.seeds=[];let seedN=0,chain=0,chainT=0;
const inPlace=(x,y,p)=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+(p.w||36),p.own[1]);
const seedsFor=id=>{const p=G.places.find(p=>p.id===id);G.seedSpots.forEach(([x,y,wet],n)=>{if(!inPlace(x,y,p)||seeds.some(s=>s.n===n))return;const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);if(wet)m.visible=h.visible=false;m.position.set(x,y,.05);h.position.set(x,y,.05);const got=G.story?.seeds.has(n)?1:0;if(got)m.visible=h.visible=false;seeds.push({n,wet:!!wet,x,y,m,h,ph:x*3.1,got});});};
const stepSeeds=(dt,time,g)=>{chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.45);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    if(Math.abs(s.y-g.y)>15)continue;if(s.wet){const on=sea.in&&sea.k>.9;s.m.visible=s.h.visible=on;if(!on)continue;}const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!p.post&&!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;G.story.seeds.add(s.n);chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[1.2,1.0,.7],rnd(.3,.8),-.5,1.5);G.hud();if(seedN===G.seedSpots.length)say('seeds');}}};

// ---- The wide chimney: down it, and up again with the warm air --------------------------------------------------------------------------
G.veil=0;const w=G.well;
const wellBuild=p=>{const wh=w.w*tx['chimney-dry'].h/tx['chimney-dry'].w;w.h=wh;const back=cut(tx['chimney-dry'],[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx['chimney-dry'],[0,0,1,1],w.w,wh,p,4.4,{clip:.955});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.90-.10;w.glow=spr(0xff9a48,2.2,.16,2.35);w.glow.position.set(w.x,w.top+.10,0);};
const trip=(dt,g)=>{let t=G.trip;const s=G.shaft;
  // The warm air lifts her if she jumps into it, even when no dragon can carry her.
  if(!t&&g.y<-20){const W2=G.vents.find(v=>v.way),v=W2&&g.x>5?W2:G.vents[0],d=Math.abs(g.x-v.x);if(g.ground)w.rise=d<1.25&&(v.way||g.y>2.2+HY);else if(v.way&&d<1.1&&g.vy<0&&!g.floating)w.rise=true;if(v.way&&Math.abs(g.x-v.x)<5&&rnd()<dt*22)G.soft(v.x+rnd(-.8,.8),v.y0+rnd(0,7),rnd(-.1,.1),rnd(1.6,3.2),.14,.5,rnd(.7,1.3),.30,.30,.1);else if(w.rise&&d<1.5&&!(g.auto>0)&&g.y>v.y0-.2){g.vy=damp(g.vy,6.2,g.vy<6.2?9:1,dt);g.vx*=Math.exp(-2*dt);if(rnd()<dt*30)G.soft(g.x+rnd(-.5,.5),g.y-.2,rnd(-.2,.2),rnd(2,4),.12,.4,.7,.35,.3);}else if(d>=1.5)w.rise=false;}
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);if(w.front)w.front.visible=false;if(!G.live||g.rib||!w.top)return;
    if(g.y>-20&&g.y<30&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.74&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){if(!placeIn('kiln')){g.vy=9;g.bounced=.4;say('wait');G.story.toWarm();return;}G.trip=t={k:'down',t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
    else if(g.y<-20&&!(g.auto>0)&&G.tripWait<=0&&(Math.abs(g.x-s.x)<1.55||w.rise&&g.x>5)&&g.y>s.y-.2&&(g.floating||g.vy>0)){G.trip=t={k:'up',t:0,x:g.x>5?G.wayUp:s.x};tone('float',.4,1.2);}
    if(!t)return;}
  t.t+=dt;g.vx=0;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(s.x,s.y+.6);g.ground=false;g.air=1;g.vy=-3;t.t=0;done('down');}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=PIPS()?5:0;g.floatT=6;w.rise=false;G.tripWait=1.2;G.unveil=.8;}}}
  else if(t.k==='up'){if(!t.swap){g.y+=3.2*dt;g.x=damp(g.x,t.x??s.x,4,dt);G.veil=sstep(.05,.45,t.t);if(t.t>.52){t.swap=true;g.floating=false;w.rise=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.dir=1;g.face=1;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.5;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}
  // Through a door or a pipe, or back to the last lantern.
  else if(t.k==='go'||t.k==='lost'||t.k==='back'){if(!t.swap){g.rib=null;if(t.k!=='go'){g.vy-=24*dt;g.y+=g.vy*dt*.4;}G.veil=sstep(.0,.42,t.t);if(t.t>.48){t.swap=true;t.t=0;const s=t.to||G.check||G.start;G.at(s.x,s.y+.02);if(s.face)g.face=s.face;g.stun=0;g.inv=2;g.floating=false;for(const p of G.team)p.away=0;t.then?.();if(t.k==='lost')G.onLost?.(s);}}
    else{G.veil=1-sstep(.05,.45,t.t);if(t.t>.12){G.trip=null;G.unveil=.4;}}}};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
G.hud=()=>{const e=$('hud');if(!e)return;for(const s of G.chainSpots){const b=e.querySelector('[data-k='+s.id+']');if(!b)continue;const c=chainOf(s.id);b.className=was[s.id]?'done':c&&c.k>.3?'hot':'';}seedN=G.story?.seeds.size||0;e.querySelector('b').textContent=seedN+' / '+G.seedSpots.length;};
let hudK='';const hudStep=()=>{let s='';for(const c of chains)s+=c.id+(c.done?1:0)+(c.k>.3?1:0);if(s!==hudK){hudK=s;G.hud();}};
const own=(id,a,b)=>{const q=place(id);if(!q)return;const o=q.def.own;if(a!==undefined)o[0]=a;if(b!==undefined)o[1]=b;q.m.own.value.set(...o);};
G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);const p=place(id);
  if(id==='pier'){await G.loadTx(['tub-splash','tub','wash-lucky','wash','foam-pip','dishes','lamp-blaze','lampcase','lever','nosplash','plug-sand','crane-dry','buoy','boat-3','boat-4','gems','foe-folk']);pairBuild('splash',p,'tub-splash','tub',G.tubAt);pairBuild('lucky',p,'wash-lucky','wash',G.lineAt);pairBuild('pip',p,'foam-pip','dishes',G.foamAt);pairBuild('blaze',p,'lamp-blaze','lampcase',G.lampAt,G.lampOpen||{});
    prop('nosplash',p,G.signAt.x,G.signAt.y-.06,G.signAt.w,2.31);prop('plug-sand',p,G.plugSand.x,G.plugSand.y-.10,G.plugSand.w,2.3);lever.m=prop('lever',p,G.leverAt.x,G.leverAt.y-.05,G.leverAt.w,2.33);prop('crane-dry',p,G.craneAt.x,G.craneAt.y,G.craneAt.w,2.29).scale.x=-1;boatBuild(p,['boat-3','boat-4']);buoyBuild(p,b=>b.x<-10);folk.a=G.actor('folk',p,2.4);folk.n=chainN();}
  if(id==='bed'){await G.loadTx(['chimney-dry','gate','wall','rubble','chain','chain-hot','crate-frost','crate','duck','buoy','boat-1','boat-2']);wellBuild(p);if(was.three)chimneyWarm();gateBuild(p);wallBuild(p);pairBuild('frost',p,'crate-frost','crate',G.crateAt,{order:2.44});boatBuild(p,['boat-1','boat-2']);buoyBuild(p,b=>b.x>-10);duckB.m=prop('duck',p,G.duckSea.x,TOP,2.6,2.38);duckB.m.visible=false;}
  if(id==='mill'){await G.loadTx(['wheel','grate','chain','chain-hot','pipe']);wheel.gone=false;grate.open=!!was.two;millBuild(p);const P=G.pipeAt;pipeS.m=prop('pipe',p,P.x+.35,P.y-.06,P.w,2.33);}
  if(id==='kiln'){await G.loadTx(['furnace','furnace-hot','chain','chain-hot','shelf']);for(const [x,y] of G.shelvesAt)prop('shelf',p,x,y-1.43,2.24,2.22);furnaceBuild(p);if(was.three)bigVent();}
  if(id==='cave'){await G.loadTx(['valve','plug','hatch','duck']);caveBuild(p);const D=G.duckAt;duck.m=prop('duck',p,D.x,D.y,2.6,4.8);}
  if(id==='pump'){await G.loadTx(['boiler']);pumpBuild(p);}
  if(id==='stair'){await G.loadTx(['horn']);stairBuild(p);}
  for(const s of G.chainSpots)if(s.place===id)chainFor(s);await G.foesBuild(sc,id);if(was.wall)napBeetle();seedsFor(id);G.story?.built(id);
  const B=G.bounds.top;if(id==='bed'){own('pier',undefined,-10.3);B.max=22.4;B.x1=23;}if(id==='mill'){own('bed',undefined,20.3);B.max=52.9;B.x1=53.6;}G.hud();};
const chimneyWarm=()=>{if(!w.top||G.vents.some(v=>v.top))return;G.vents.push({x:w.x,y0:w.top-.3,y1:12.5,w:1.35,v:3.9,top:1});};
// Its wall is gone, and with it everything it wanted to run at. It has a rest.
const napBeetle=()=>{for(const f of G.foes)if(f.kind==='beetle'&&f.place==='bed')f.nap=true;};G.napBeetle=napBeetle;G.chimneyWarm=chimneyWarm;
// A phone gives a place back. Whatever stood in it goes too.
G.thingsDrop=id=>{const out=(L,q)=>{const i=L.indexOf(q);if(i>=0)L.splice(i,1);};for(let i=chains.length-1;i>=0;i--)if(chains[i].place===id){out(G.shells,chains[i].sl);out(scene.children,null);scene.remove(chains[i].g);chains.splice(i,1);}for(let i=seeds.length-1;i>=0;i--)if(inPlace(seeds[i].x,seeds[i].y,G.places.find(p=>p.id===id))){scene.remove(seeds[i].m,seeds[i].h);seeds.splice(i,1);}
  if(id==='mill'){wheel.gone=true;wheel.m=null;out(G.floaters,wheel.fl);out(G.walls,grate.w);if(spout.m)spout.m.dead=true;spout.m=undefined;pipeS.m=null;}if(id==='kiln')G.kiln=null;};
G.thingAim=(id,g,C)=>{findAim(id,g,C);chainAim(id,g,C);millAim(id,g,C);furnaceAim(id,g,C);towerAim(id,g,C);
  // On the sea itself: a fountain, or a floe to stand on.
  if(sea.in&&g.y>-20&&g.y<30&&g.x>sea.a-2&&g.x<sea.b){const x=clamp(g.x+g.face*(g.inSea||g.ground&&g.y<sea.y+.6?.3:1.8),sea.a+1.2,sea.b-1.2);if(id==='splash')C.push([x,sea.L+.2,.4,()=>{G.addCol(x,{level:sea.L,a:sea.a,b:sea.b},4.3,G.D.soft?7:5);done('column');}]);const X=clamp(g.x+g.face*2.1,sea.a+1.4,sea.b-1.4);if(id==='frost')C.push([X,sea.L+.1,.4,()=>{G.addIce('step',X,sea.L+.30,{w:2.9,h:1.05,half:1.3,life:12*G.D.ice});tone('frost',.45,1);tone('icebreath',.3,1.1);}]);}};
// Under water only Splash is at home: one push, and she shoots ahead.
const pressTower=G.thingPress;G.thingPress=(p,g)=>{if(g.inSea&&g.dive){if(p.id==='splash'){g.vx+=g.face*7.5;g.vy*=.4;tone('jet',.4,1.1);tone('bubble',.35,.9);for(let i=0;i<20;i++)G.spark(g.x-g.face*rnd(.2,1.2),g.y+rnd(.3,1.3),.1,-g.face*rnd(1,4),rnd(-.4,1),[.75,1.05,1.05],rnd(.4,1),.8,1);}else{tone('bubble',.25,.7);for(let i=0;i<6;i++)G.spark(g.x,g.y+1.2,.1,rnd(-.3,.3),rnd(.8,1.6),[.75,1.05,1.05],rnd(.5,1),1,.6);}return true;}return pressTower(p,g);};
// Put things as they were (after a rest, or for a test).
G.thingsSet=s=>{Object.assign(was,s);if(was.one)was.wall=1;for(const c of chains)if(was[c.id]&&!c.done){c.done=true;c.t=9;c.gone=true;c.up.visible=false;c.g.visible=false;if(c.sl)c.sl.shOn=false;}
  if(was.wall&&wall.w?.on){wall.w.on=false;wall.m.visible=false;wall.r.visible=true;napBeetle();}if(was.two)grate.open=true;if(was.three){bigVent();chimneyWarm();}if(was.door&&gate.m){gate.t=99;gate.up=GH+.2;gate.m.visible=false;}folk.n=chainN();G.hud();};
G.towerReset=()=>{valve.n=0;valve.t=0;gk=0;G.gateShut=true;for(const m of leaf){m.visible=true;}if(plug){plug.visible=true;plug.u=0;plug.rotation.z=0;plug.position.set(G.sluiceAt.x,G.sluiceAt.y,0);}G.floodOff();F.kids=0;duck.af=false;duck.x=G.duckAt.x;duck.y=G.duckAt.y;duck.vx=0;for(const b of bursts){b.on=false;if(b.q)b.q.dead=true;b.q=null;}boiler.hot=0;boiler.n=0;horn.on=0;F.fly=null;for(const k in F.rest)F.rest[k]=0;};
G.thingStep=(dt,time,g)=>{trip(dt,g);{const t=G.trip,q=t&&(t.k==='down'?!t.swap:t.k==='up'&&t.swap)?t.w||G.well:null;G.filmLight.cut.value.set(q?q.y+.06:-999,q?q.x:0,1.6);}   // inside a chimney or a well nothing of her shows below its foot
  if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);const id=G.here?.def.id,hall=id==='kiln',up=g.y>30,low=g.y<-20,mid=!up&&!low;
  {const K=G.kiln,S=G.spout;G.loopVol.boil=hall?Math.max(.07*Math.exp(-Math.max(0,Math.abs(g.x-3)-6)/4),K?K.lit*(.10+.34*Math.min(1,K.roar))*Math.exp(-Math.hypot(g.x-K.x,g.y-K.y)/7):0):up&&boiler.k>.05?.2*boiler.k:0;G.loopVol.fall=up?(pours.length&&G.here?.def.id==='pump'&&F.L<TY+18?.22:0):mid?Math.max(spout.m&&!(spout.ice>0)?.22*Math.exp(-Math.hypot(g.x-S.x,(g.y-S.y1)*1.5)/4):0,fnt?.12*Math.exp(-Math.abs(g.x-G.jetAt.x)/4):0):0;}
  G.elemsStep(dt,time,g);for(const c of chains)stepChain(c,dt,time,g);stepSeeds(dt,time,g);
  if(mid){wallStep(dt);millStep(dt,time,g);gateStep(dt,time,g);findStep(dt,time,g);fountStep(dt,g);pipeStep(dt,g);seaThings(dt,time,g);folkStep(dt,time,g);lairStep();if(wheel.m&&!grate.open&&wheel.lift>.04&&g.x>26.5&&g.x<41.5)G.focus={x:clamp((g.x+44)/2,34,38),vh:10.4,t:.5};}
  if(low)furnaceStep(dt,time,g);
  if(up){valveStep(dt,time,g);burstStep(dt);pourStep(dt,time);boilStep(dt,time,g);hornStep(dt,time);duckStep(dt,time,g);for(const k in F.rest)F.rest[k]=Math.max(0,F.rest[k]-dt);}
  quayWall.on=sea.moving&&g.x<sea.a;hudStep();G.foeStep(dt,time,g);G.floodStep(dt,time,g);G.ribbonDraw(dt,time,g);
  // The hall lights up when its chain breaks. The evening comes with the sea.
  const wk=G.mural.wk.value;if(was.three)G.hallR=Math.min(40,(G.hallR||0)+dt*(2.4+(G.hallR||0)*.55));if(was.three&&hall)wk.set(16.75,3.8+HY,G.hallR+.5,0);else wk.set(0,-99,-9,0);
  const D=G.here?.def.dim||0;U.uIn.value=damp(U.uIn.value,Math.min(1,D*1.25)*(hall?1-G.wokeAt(g.x,g.y):1),2,dt);U.uEve.value=damp(U.uEve.value,mid&&sea.k>.02?sea.k:0,sea.moving||sea.k<.01?1.2:9,dt);
  if(hall){for(const v of G.vents)if(v.y0<-20&&rnd()<dt*(v.w>3?16:6))G.spark(v.x+rnd(-v.w,v.w)*.8,v.y0+rnd(0,(v.y1-v.y0)*.7),.1,rnd(-.1,.1),v.v*rnd(.5,.8),[.9,.6,.3],rnd(.7,1.5),0,.2);const C=G.coals;if(rnd()<dt*16)G.spark(rnd(C.a,C.b),C.y+rnd(-.2,.2),.1,rnd(-.3,.3),rnd(.6,2.2),[2.,.75,.2],rnd(.6,1.5),.3,.6);for(const [x,k] of [[C.a+2.2,.8],[C.b-2.2,.8]])G.glows.push({x:clamp(x,C.a,C.b),y:C.y+.4,k:.55*(1+.12*Math.sin(time*2.3+x)),c:0xff6a28,m:3,pr:0});}
  if(mid&&was.three&&w.top&&rnd()<dt*9)G.soft(w.x+rnd(-.5,.5),w.top+rnd(0,2),rnd(-.15,.15),rnd(1.6,3),.15,.7,rnd(1.2,2),.22,.35,.2);
  if(w.glow)w.glow.material.opacity=(was.three?.30:.14)+.05*Math.sin(time*1.7);};
})(window.W);
