// King Nightfeather on his rounds. He takes off from the crown of the wheel, flies past, brakes over her and beats his wings.
// He does not look for her any more: he blows away whatever holds together. Whoever is held stays.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),CROSS=8.6,AT=.44;
G.H={s:'off',fl:-99,x:0,n:0};G.houseStop=G.noise=()=>{};G.caved=()=>false;
const K=G.K={t:-1,warn:6.5,every:85,next:60,n:0,why:'',beat:0,x:0,y:0,off:true,o:null,held:0,lost:0};
// The dark under his wings, over the place where he is.
G.shade=(x,y)=>{const k=U.uK.value;if(k.w<.05||y<-4.5)return 0;const a=(x-k.x)/k.z,b=(y-k.y)/k.z;return Math.abs(a)<.40&&Math.abs(b)<.30?k.w*(1-sstep(.22,.40,Math.abs(a))):0;};
// why: 'time', 'answer' (an island has just come free), 'first' (on the first islets). o.then(held).
G.callKing=(x,why='time',warn=6.5,o={})=>{if(K.t>=0||G.beat.t>=0)return false;Object.assign(K,{t:0,warn,why,o,done:false,hover:0});K.n++;if(why!=='first')G.say('coming');return true;};
G.kingAway=()=>{K.t=-1;U.uK.value.w=0;G.beatOff();if(K.a){K.a.m.visible=false;}};
G.kingNear=()=>K.t>=0&&K.t>K.warn-1.6&&K.t<K.warn+6.4;
// Under a roof, in the water and in the pit he cannot get at her.
const safe=g=>G.inside(g.x,g.y)||g.inSea||g.y<-4.3;
const busy=g=>!!G.focus||!!G.trip||G.ride?.on||G.scene6?.on||G.beat.t>=0||G.woken||g.cast>0||safe(g);
const over=()=>{K.t=-1;K.next=K.every*(G.D.soft?1.15:.85);U.uK.value.w=0;};
const load=()=>{G.loadBrace?.();if(K.a||K.busy||!G.FOE.kbeat)return;K.busy=true;G.loadTx(['foe-kbeat','foe-kbeat-m']).then(()=>{K.a=G.actor('kbeat',G.here,-4.9);K.a.go('beat');K.a.m.visible=K.a.s.visible=false;}).catch(()=>{K.busy=false;});};G.loadBeat=load;
G.kingStep=(dt,camX,camY)=>{const k=U.uK.value,g=G.girl,m=G.king,mu=m.material.uniforms,time=G.time?.()??0,sx=21*G.FK.sx;
  if(K.t<0){if(!K.off&&G.live&&G.story.ph==='quest'&&!busy(g)&&(K.next-=dt)<=0)G.callKing(camX,'time');if(K.a)K.a.m.visible=false;k.w=0;const nk=G.nightK||0;U.uDread.value=damp(U.uDread.value,nk,.55,dt);{const w=Math.max(.20*Math.max(0,Math.sin(time*.23)*Math.sin(time*.071+1.3)),G.blowK||0);if(G.beat.t<0||!G.beatK)U.uGust.value=damp(U.uGust.value,w,U.uGust.value>w?.8:.9,dt);}m.position.x=-999;return;}
  const t0=K.t,W=K.warn,TB=W+CROSS*AT+.3;
  // She went under a roof before he was there: he flies on.
  if(!K.done&&K.t<W&&K.t>1&&safe(g)){over();m.position.x=-999;return;}
  const wait=G.beat.t>=0&&G.beat.o.first&&G.beat.wait>0&&!G.beat.hit&&K.t>TB-.4;K.t+=wait?0:dt;const t=K.t,at=s=>t0<=s&&t>s,f=clamp((t-W)/CROSS,0,1),long=W>5;
  if(long){if(at(.02))G.sfx('kingcall',.62,1);if(at(1.7))G.sfx('wings',.16,.5,420);if(at(3.3))G.sfx('wings',.26,.5,560);if(at(4.9))G.sfx('wings',.42,.5,720);}
  if(at(W-.4)){G.sfx('wings',.75,.52,900);G.buzz?.(900,.5,.15);}if(at(W+5.6))G.sfx('wings',.5,.5,700);
  const Wb=K.o.first?Math.min(TB-.2,3.6):G.D.beat;if(!K.done&&t>TB-Wb){K.done=true;G.wingbeat(TB-t,{first:!!K.o.first,from:camX-.5,then:ok=>{ok?K.held++:K.lost++;K.o.then?.(ok);}});}
  const b=sstep(AT-.16,AT,f)*(1-sstep(AT+.16,AT+.32,f));K.hover=b;
  U.uDread.value=damp(U.uDread.value,t<W?.25+.35*sstep(0,W,t):f<.86?.9:.2,t<W?.9:1.5,dt);if(!G.beatK)U.uGust.value=damp(U.uGust.value,f>.02&&f<.88?.7:t<W?.10+.35*sstep(.8,W,t)*(.7+.3*Math.sin(t*2.1)):.15,1.6,dt);
  // Slowest in the middle, where he brakes and beats.
  const e=f+.085*Math.sin(2*PI*f);K.x=camX-19+38*e;K.y=damp(K.y||camY,camY+.2,2,dt);k.set(K.x,K.y+.3,17,t>W-.4&&f<1?.85:0);
  const a=K.flap=((K.flap||0)+dt*5.4)%6,i=Math.floor(a)%6;U.uKF.value.set(i,(i+1)%6,sstep(.25,.75,a%1));
  const far=long&&t<W-.7,vh=(G.viewH||11)/11;
  if(far){const u=(t-.9)/4.9;m.position.set(camX+15-30*u,camY+3.5*vh+Math.sin(u*PI)*.5,-6);m.scale.set(-sx*.20,sx*.20,1);m.rotation.z=.04;mu.op.value=.82*sstep(-.02,.06,u);}
  else{m.position.set(camX-21+42*e,camY+(2.9+.5*b)*vh+Math.sin(t*1.3)*.25,-6);m.scale.setScalar(sx*(1+.12*b));m.rotation.z=-.05+.20*b+Math.sin(t*.9)*.03;mu.op.value=1;}
  // Over her he is a shape of his own: claws forward, both wings up, then down.
  const A=K.a;if(A){const on=!far&&b>.02;A.m.visible=on;if(on){const M=A.M,c=M.clips.beat,hit=c.hit??9,tb=t-TB,ff=tb<0?Math.max(0,hit+tb*c.fps*(tb>-.35?1:.55)):hit+tb*c.fps;A.t=ff<=13?ff:Math.min(42,26+(ff-13));const s=1.0+.12*b;A.pose(camX-21+42*e,camY+(.1+.3*b)*vh,1,0,0,0);A.m.scale.set(s,s,1);A.u.fx.value.set(0,0,.9,sstep(.02,.10,b));mu.op.value=1-sstep(.10,.20,b);A.s.visible=false;}}
  {const n=G.FK.n;K.beat=(K.beat+dt*(far?15:19))%n;const q=Math.floor(K.beat);mu.ka.value.set(q,(q+1)%n,K.beat-q);}
  if(f>=1)over();};
})(window.W);
