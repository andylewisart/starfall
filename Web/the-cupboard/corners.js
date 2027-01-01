// The five corners of the house, and the basket at the flap. In each a dragon sits in a golden cage, and a machine of toys opens the door.
(function(G){
'use strict';
const {U,clamp,sstep,damp}=G,PI=Math.PI,spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l);
const {prop,op,puffs,drops,ring,rope,near,placeIn,team,done,say,hands,was,pic,on,need}=G.tk,[S,F1,F2,F3]=G.FL;
// ---- Small helpers -----------------------------------------------------------------------------------------------------------------------
// A picture that turns about one of its points: k says how far along its width that point lies.
const arm=G.tk.arm=(n,pl,hx,hy,w,order,k=.5,h)=>{const m=pic(n,pl,hx,hy,w,order,undefined,h);return {m,hx,hy,w,a:0,set(a,x=this.hx,y=this.hy){this.a=a;const o=(.5-k)*w;m.position.set(x+Math.cos(a)*o,y+Math.sin(a)*o,0);m.rotation.z=a;}};};
// A picture laid between two points.
const bar=G.tk.bar=(n,pl,x0,y0,x1,y1,order,h,dy=0)=>{const m=pic(n,pl,(x0+x1)/2,(y0+y1)/2+dy,Math.hypot(x1-x0,y1-y0),order,undefined,h);m.rotation.z=Math.atan2(y1-y0,x1-x0);return m;};
const line=G.tk.line=(r,x0,y0,x1,y1,sag=0)=>r.put(k=>[x0+(x1-x0)*k,y0+(y1-y0)*k-sag*4*k*(1-k)],Math.hypot(x1-x0,y1-y0));
// Something that moves and carries her along.
const ride=G.tk.ride=(f,g,px,py)=>{if(g.ground&&!G.trip&&!g.rib&&!g.inSea&&Math.abs(g.x-px)<f.half+.12&&Math.abs(g.y-py)<.30&&!(G.skip.t>0)){g.x=G.block(g.x+f.x-px,f.y,g.x);g.y=f.y;g.vy=0;f.on=true;}else f.on=false;};
const deck=G.tk.deck=(half,kind='wood')=>{const f={kind,half,x:0,y:-999,off:false,at:X=>!f.off&&f.y>-900&&Math.abs(X-f.x)<half?f.y:null,span:()=>[f.x-half,f.x+half]};G.floaters.push(f);return f;};
const close=(g,x,y,rx,ry=7)=>Math.abs(g.x-x)<rx&&Math.abs(g.y-y)<ry;
const aim=G.tk.aim=f=>{const old=G.thingAim;G.thingAim=(id,g,C)=>{old(id,g,C);f(id,g,C);};};
const freed=k=>!!was['g-'+k]||!!was['o-'+k],soft=()=>G.D.soft;
// A bell pull that gives when she takes it.
const bell=(pl,x,floor,o={})=>{const h=o.h||1.9,b={x,floor,top:floor+1.15+h,t:0,m:pic('bellrope',pl,x,floor+1.15+h/2,.30*h/1.9*1.15,2.56,undefined,h)};b.step=dt=>{b.t=Math.max(0,b.t-dt*1.7);const d=.42*Math.sin(Math.min(1,b.t)*PI);b.m.position.y=floor+1.15+h/2-d;b.dy=d;};b.pull=()=>{b.t=1;};return b;};
// An owl's claw under the ceiling that holds a wheel.
const CORN=9.02;const claw=(pl,x,y,w=1.25,flip)=>{const m=pic('bracket',pl,x,y-w*.5,w,2.5);m.rotation.z=-PI/2;if(flip)m.scale.y=-1;return m;};
G.tk.bell=bell;G.tk.claw=claw;

// ---- Outside: the basket that goes up to the flap -------------------------------------------------------------------------------------------------------------
const H={x:-40.05,y0:S+.16,y1:4.62,y:4.62,ph:'up',t:0,f:deck(.72)};
on('porch',async pl=>{await need('basket','sandbag','lever5','bracket','door5','door5-shut','bellrope','pier');const sc=G.scene;pic('pier',pl,-38.75,3.35,1.95,2.42,undefined,11.9);
  H.b=pic('basket',pl,H.x,0,1.95,3.3);H.back=pic('basket',pl,H.x,0,1.95,2.55);H.h=H.b.userData.h;H.s=pic('sandbag',pl,H.x+1.02,0,.86,2.53);H.sh=H.s.userData.h;H.l=arm('lever5',pl,-43.2,-1.15,1.5,2.54,.56);claw(pl,H.x+.1,7.55,1.6);
  H.r=rope(1,.09,2.52);H.r2=rope(1,.09,2.52);H.r3=rope(10,.08,2.5);H.ok=true;H.g=spr(0xffd070,2.6,0,2.53);});
hands.push({x:-43.2,y:S,r:1.1,word:'Turn',on:()=>H.ok&&H.ph==='up'&&H.y>4&&!H.f.on,go(){H.ph='down';H.t=0;tone('winch',.6,1);tone('gears',.3,1.2);}});
G.aims.hoist=()=>H.ph==='up'&&!H.f.on&&G.girl.y<2?[-43.2,S]:G.girl.y>3.5&&G.girl.x>-48?[-43.3,4.56]:[H.x,S];
G.hints.push({k:'h_basket',gentle:1,brave:5,on:g=>H.ok&&H.ph==='up'&&G.story.ph==='start'&&close(g,-43.5,S,4.5,2)});
hands.push({x:-43.3,y:4.56,r:1.9,word:'Climb in',on:()=>G.story.ph==='start'||G.story.ph==='quest',go(){if(!was.inside)done('flap');else G.goTo({place:'lobby',x:-34,y:S,face:1},()=>tone('flapdoor',.6,1),'In');}});
G.steppers.push((dt,time,g)=>{if(!H.ok)return;const px=H.f.x,py=H.f.y;H.t+=dt;if(H.ph==='down'){H.y=Math.max(H.y0,H.y-2.2*dt);if(H.y<=H.y0){H.ph='wait';H.t=0;tone('clank',.3,.8);puffs(H.x,S+.1,4);}}
  else if(H.ph==='wait'){if(!H.f.on&&g.ground&&g.y<S+.3&&Math.abs(g.x-H.x)<.42){g.y=H.f.y;g.vy=0;}if(H.f.on&&Math.abs(g.x-H.x)<.5){if(H.t>.16){H.ph='rise';H.t=0;H.in=true;tone('hoist',.6,1);say('basket');}}else H.t=0;}
  else if(H.ph==='rise'){H.v=Math.min(3.4,(H.v||0)+4.5*dt);H.y=Math.min(H.y1,H.y+H.v*dt);if(H.y>=H.y1){H.ph='up';H.v=0;H.in=false;tone('clank',.35,1);was.hoist=1;}}
  const sway=.03*Math.sin(time*1.7)*(H.ph==='wait'?0:1);H.f.x=H.x+sway;H.f.y=H.y+.18;ride(H.f,g,px,py);if(H.in&&!G.trip){g.x=clamp(g.x,H.f.x-.34,H.f.x+.34);g.y=H.f.y;g.vy=0;g.vx*=.5;g.ground=true;}const y=H.y+H.h*.5-.06;for(const m of [H.b,H.back])m.position.set(H.x+sway,y,0);H.b.visible=H.f.on||Math.abs(g.x-H.x)<1&&Math.abs(g.y-H.y)<1.6;
  const k=(H.y-H.y0)/(H.y1-H.y0),sy=4.2-k*5.2;H.s.position.set(H.x+1.02,sy,0);line(H.r,H.x-.55,6.6,H.x+sway,y+H.h*.47);line(H.r2,H.x+.85,6.6,H.x+1.02,sy+H.sh*.45);line(H.r3,H.x-.5,6.7,-43.2,-.9,.10);
  if(H.ph==='down'||H.ph==='rise')H.la=(H.la||0)+(H.ph==='down'?1:-1)*dt*5;H.l.set(H.la||0);H.g.position.set(-43.2,-1.0,0);H.g.material.opacity=G.story.ph==='start'&&H.ph==='up'&&H.y>4?.20+.12*Math.sin(time*3):0;H.g.visible=H.g.material.opacity>.01;});

// ---- The ballroom: a marble run along the wall. Three flaps, three bell pulls. Pip ----------------------------------------------------------------------------------------
const R=.42,RUN=[[-45.6,15.96],[-46.75,15.96],[-51.8,15.15],[-53.8,14.95],[-57.4,14.55],[-59.4,14.35],[-62.2,14.05],[-64.25,13.85]],LEN=RUN.slice(1).map((p,i)=>Math.hypot(p[0]-RUN[i][0],p[1]-RUN[i][1])),GAP=[2,4,6],B=G.ballRun={ph:'rest',x:RUN[0][0],y:RUN[0][1]+R,rot:0,t:0,f:[0,0,0],a:[-PI/2,-PI/2,-PI/2]};
const LINKS=()=>soft()?[[0],[1],[2]]:[[0,1],[1,2],[2]],FX0=[9.6,10.85,10.85];
on('ball',async pl=>{await need('marble','rail','flap','bellrope','pusher','hangboard','lever5');B.ropes=[];
  for(const [i,j] of [[1,2],[3,4],[5,6]]){const [a,b]=RUN[i],[c,d]=RUN[j];bar('rail',pl,c,d,a,b,2.50,.62,-.24);for(const x of [c+.25,a-.25]){const r=rope(1,.05,2.44,[.86,.66,.30]);line(r,x,b+(d-b)*(x-a)/(c-a)-.1,x,19.75);}}
  B.flap=GAP.map(i=>arm('flap',pl,RUN[i+1][0]+.05,RUN[i+1][1]-.16,2.12,2.52,.085));B.bell=B.flap.map((f,i)=>{const b=bell(pl,f.hx,FX0[i],{h:i===2?1.45:1.9}),r=rope(1,.05,2.5,[.85,.16,.20]);b.r=r;return b;});
  // In the brave adventure red threads show which pull moves which flap.
  B.th=[0,1].map(i=>rope(12,.05,2.49,[.85,.14,.18]));B.m=pic('marble',pl,B.x,B.y,R*2.08,2.6);B.p=arm('pusher',pl,-65.35,13.22+.42,1.25,2.55);const hb=pic('hangboard',pl,-66.05,0,3.35,2.38,undefined,7.6);hb.position.y=13.22+7.6*(.865-.5);B.r3=rope(8,.05,2.43,[.85,.16,.20]);line(B.r3,-65.5,14.0,-66.6,15.75,-.10);B.g=spr(0xffd070,2.4,0,2.54);B.ok=true;});
G.ground.push([-67.7,-64.45,13.22,'wood']);
const toggle=i=>{B.bell[i].pull();tone('winch',.18,1.8);for(const j of LINKS()[i])B.f[j]^=1;tone('flapdoor',.55,rnd(.95,1.1));G.story.quiet=0;};
for(let i=0;i<3;i++)hands.push({x:RUN[GAP[i]+1][0],y:FX0[i],r:.95,word:'Pull',on:()=>B.ok&&!freed('pip')&&!/^(roll|drop)$/.test(B.ph),go(){toggle(i);}});
const roll=()=>{if(B.ph!=='rest')return;B.ph='roll';B.s=0;B.v=.8;tone('leap',.2,1.2);};
hands.push({x:-44.95,y:15.96,r:1.1,word:'Push',on:()=>B.ok&&B.ph==='rest'&&!freed('pip'),go:roll});
aim((id,g,C)=>{if(!B.ok||freed('pip')||Math.abs(g.y-13)>7)return;if(id==='frost'||id==='lucky')B.f.forEach((v,i)=>{if(!v){const f=B.flap[i];C.push([f.hx+.5,f.hy-1,-1,()=>{B.f[i]=1;tone(id==='frost'?'icefree':'flapdoor',.5,1);if(id==='frost')puffs(f.hx+1,f.hy,7);}]);}});if(id==='lucky'&&B.ph==='rest')C.push([B.x,B.y,-1.4,f=>f<0&&roll()]);});
G.steppers.push((dt,time,g)=>{if(!B.ok||!close(g,-56,14,26,16))return;B.t+=dt;let loud=0;
  if(B.ph==='roll'){B.v=Math.min(4.4,B.v+(B.s<LEN[0]?2.4:1.25)*dt);B.s+=B.v*dt;let s=B.s,i=0;while(i<LEN.length&&s>LEN[i]){s-=LEN[i];i++;}if(i>=LEN.length){B.ph='hit';B.t=0;B.x=RUN[7][0];tone('ballhit',.6,1.1);}
    else{const a=RUN[i],b=RUN[i+1],k=s/LEN[i],ox=B.x;B.x=a[0]+(b[0]-a[0])*k;B.y=a[1]+(b[1]-a[1])*k+R;B.rot-=(B.x-ox)/R;loud=.6;const n=GAP.indexOf(i);if(n>=0&&!B.f[n]&&k>.12){B.ph='drop';B.vx=-B.v*.75;B.vy=0;B.hits=0;B.t=0;}}if(soft()||g.y>9){const d=Math.abs(B.x-g.x);if(d<20)G.focus={x:(B.x*.72+g.x*.28),y:13.2,vh:11.4,t:.3};}}
  else if(B.ph==='drop'){const py=B.y;B.vy-=22*dt;B.x=clamp(B.x+B.vx*dt,-68.2,-43.6);B.y+=B.vy*dt;B.rot-=B.vx*dt/R;const f=G.floor(B.x,B.y-R,py-R+.02)+R;if(B.y<f&&B.vy<0){B.y=f;if(!B.hits++){tone('ballhit',.8,.8);G.noise(soft()?.3:.45,B.x,B.y);puffs(B.x,f-R,6);say('ballwrong');}else tone('ballhit',Math.min(.4,-B.vy*.05),1.2);B.vy*=-.38;B.vx*=.7;}if(B.t>2.4){B.ph='none';B.t=0;}}
  else if(B.ph==='hit'){const k=Math.min(1,B.t/.35);B.p.set(.10+.5*Math.sin(k*PI*.5));B.x=RUN[7][0]-.1+.25*sstep(.2,1,B.t);if(B.t>.45&&!freed('pip')){say('ballright');G.openLair('pip');G.story.save();}}
  else if(B.ph==='none'&&B.t>.9&&!freed('pip')){B.ph='come';B.t=0;B.y=RUN[0][1]+R;B.rot=0;tone('marble',.2,1);}
  else if(B.ph==='come'){const k=sstep(0,1,B.t/1.1);B.x=-43.9+(RUN[0][0]+43.9)*k;B.rot=(1-k)*-4;if(k>=1){B.ph='rest';}}
  if(B.ph==='rest'&&freed('pip')){B.x=RUN[7][0];B.y=RUN[7][1]+R;B.f=[1,1,1];B.ph='hit';B.t=9;}
  G.loopVol.marble=loud*Math.exp(-Math.abs(B.x-g.x)/14);B.m.position.set(B.x,B.y,0);B.m.rotation.z=B.rot;op(B.m,B.ph==='none'?0:B.ph==='drop'?1-sstep(1.7,2.3,B.t):B.ph==='come'?sstep(0,.3,B.t):1);B.g.position.set(B.x,B.y,0);B.g.material.opacity=B.ph==='rest'&&!freed('pip')?.22+.1*Math.sin(time*3):0;B.g.visible=B.g.material.opacity>.01;if(B.ph!=='hit')B.p.set(.10);
  B.flap.forEach((f,i)=>{const to=B.f[i]?.10:-PI/2+.06;B.a[i]=damp(B.a[i],to,B.f[i]?13:9,dt);f.set(B.a[i]);const b=B.bell[i];b.step(dt);line(b.r,f.hx,f.hy,b.x,b.top-b.dy);});
  B.th.forEach((r,i)=>{r.m.visible=!soft()&&!freed('pip');if(r.m.visible){const a=B.flap[i],c=B.flap[i+1];line(r,a.hx,a.hy-.2,c.hx,c.hy-.2,.45);}});});
G.hints.push({k:'h_ball',gentle:1.2,brave:3,on:g=>B.ok&&!freed('pip')&&close(g,-54,12,11,6)});
G.aims.pip=()=>{const g=G.girl;if(was['o-pip'])return [-66.9,13.22];if(G.roomAt(g.x,g.y+.5)!=='ball'||!soft())return [-54,F1];const i=B.f.findIndex(v=>!v);return i>=0?[RUN[GAP[i]+1][0],FX0[i]]:[-45,15.96];};
G.setters.push(()=>{if(was['o-pip']||was['g-pip'])B.f=[1,1,1];if(was['o-blaze']||was['g-blaze'])for(const l of LO){l.on=2;l.back=0;l.vy=0;}});

// ---- The kite loft: three shutters, and three winds. Lucky --------------------------------------------------------------------------------------------------------------
const SH=[{x:-36.4,y:29.85,w:2.45,X:-32.7,fy:F2,hx:-35.3,hy:29.6},{x:-21.8,y:30.7,w:2.6,X:-17.4,fy:25.8,hx:-20.7,hy:30.2},{x:-13.0,y:29.4,w:2.7,X:-35.9,fy:25.68,hx:-14.1,hy:30.2}],KITE={red:{n:0,T:9,from:[-27.4,22.3],to:[-21.5,25.92],dip:0,rest:[-28.4,22.1],spool:[-36.2,24.2]},blue:{n:1,T:11,from:[-21.4,25.95],to:[-32.45,25.85],dip:1.9,rest:[-22.6,24.6],spool:[-14.6,24.3]},owl:{n:2,T:7.5,from:[-34.0,26.3],to:[-31.55,28.35],dip:0,rest:[-34.8,26.2],spool:[-36.6,24.9]}},open3=i=>!!((was.shutters||0)>>i&1);
const L=G.loft={KITE};on('loft',async pl=>{await need('shutter5-open','kite-red','kite-blue','kite-owl','bellrope','bracket');
  SH.forEach((s,i)=>{s.m=pic('shutter5-open',pl,s.x,s.y,s.w,2.1,{win:[-99,i===2?-12.95:99,-99,99]},s.w*.97);op(s.m,open3(i)?1:0);s.k=open3(i)?1:0;s.b=bell(pl,s.X,s.fy);s.r=rope(1,.055,2.42);s.r2=rope(14,.055,2.42);s.g=spr(0x86b4ff,6,0,2.12);s.g.position.set(s.x,s.y,0);claw(pl,s.X+.1,33.0,1.0);});
  for(const k in KITE){const q=KITE[k],w=k==='owl'?3.1:2.05,t=G.tx['kite-'+k],h=w*t.h/t.w;q.h=h;q.fb=k==='owl'?.635:.575;q.m=pic('kite-'+k,pl,0,0,w,2.62,{win:[-99,99,F2+.05,99]});q.f=deck(k==='owl'?1.05:.95);q.r=rope(16,.035,2.43,[.72,.66,.60]);if(q.n===1)q.hook=rope(2,.04,2.42,[.72,.66,.60]);q.u=0;q.ph=0;}L.ok=true;});
const pullS=i=>{const s=SH[i];if(open3(i))return;s.b.pull();was.shutters=(was.shutters||0)|1<<i;s.t=0;G.after(.25,()=>{tone('shutter',.7,1);tone('wind',.6,.85);tone('kitesail',.5,1);for(let n=0;n<4;n++)G.after(n*.22,()=>G.gustAt(s.x+(i?-1:1)*2,s.y-1-n*.9,i?-1:1));});G.focus={x:(s.x+s.X)/2,y:27.2,vh:12.2,t:1.9};say('loft');G.story.quiet=0;done('shutter'+i);if(i===2)G.after(2.0,()=>{G.openLair('lucky');G.story.save();});};
SH.forEach((s,i)=>hands.push({x:s.X,y:s.fy,r:.95,word:'Pull',on:()=>!!L.ok&&!open3(i),go(){pullS(i);}}));
aim((id,g,C)=>{if(id==='lucky'&&L.ok)for(const s of SH){const i=SH.indexOf(s);if(!open3(i))C.push([s.x,s.y,-1,()=>pullS(i)]);}});
G.steppers.push((dt,time,g)=>{if(!L.ok||!close(g,-27,27,26,15))return;SH.forEach((s,i)=>{s.k=damp(s.k,open3(i)?1:0,7,dt);op(s.m,s.k);s.b.step(dt);line(s.r,s.X,32.3,s.X,s.b.top-s.b.dy);line(s.r2,s.hx,s.hy,s.X+(s.hx>s.X?.3:-.3),32.25,open3(i)?.5:-.02);s.g.material.opacity=.30*s.k;s.g.visible=s.k>.02;if(s.k>.5&&rnd()<dt*7)G.soft(s.x,s.y+rnd(-.8,.8),(i?-1:1)*rnd(2,4),rnd(-1.2,.2),.1,.6,rnd(.8,1.5),.13);});
  for(const k in KITE){const q=KITE[k],o=open3(q.n);q.u=damp(q.u,o?1:0,o?1.1:4,dt);const px=q.f.x,py=q.f.y;if(o)q.ph+=dt*(soft()?.8:1);const c=.5-.5*Math.cos(clamp((Math.sin(q.ph/q.T*2*PI-PI/2)*1.35+1)/2,0,1)*PI),fx=q.from[0]+(q.to[0]-q.from[0])*c,fy=q.from[1]+(q.to[1]-q.from[1])*c-q.dip*4*c*(1-c)+.07*Math.sin(time*1.9+q.n);
    q.f.x=q.rest[0]+(fx-q.rest[0])*q.u;q.f.y=q.rest[1]+(fy-q.rest[1])*q.u;q.f.off=q.u<.5;ride(q.f,g,px,py);const v=(q.f.x-px)/Math.max(dt,.001),r=clamp(-v*.05,-.16,.16)*q.u+(1-q.u)*(q.n===1?.05*Math.sin(time*.9):-.9)+.04*Math.sin(time*2.3+q.n*2)*q.u;q.m.position.set(q.f.x,q.f.y+q.h*(q.fb-.5)+(q.f.on?-.03:0),0);q.m.rotation.z=r*(q.f.on?.3:1);
    line(q.r,q.spool[0],q.spool[1],q.f.x,q.f.y+q.h*.26,.5+.8*(1-q.u));if(q.hook){q.hook.visible=q.u<.5;if(q.u<.5)line(q.hook,q.f.x,33.4,q.f.x-Math.sin(q.m.rotation.z)*q.h*.5,q.f.y+q.h*(q.fb-.5)+q.h*.49*Math.cos(q.m.rotation.z),.0);}}});
G.hints.push({k:'h_loft',gentle:1.2,brave:3,on:g=>L.ok&&!was.shutters&&close(g,-27,F2+1,14,3)});
G.aims.lucky=()=>{const g=G.girl;if(was['o-lucky'])return [-27.3,28.25];if(G.roomAt(g.x,g.y+.5)!=='loft'||!soft())return [-28,F2];const s=SH.find((s,i)=>!open3(i));return s?[s.X,s.fy]:[-27.3,28.25];};

// ---- The puddle cellar: three corks. The water carries her up. Splash ---------------------------------------------------------------------------------------------------------
const CK=[{x:.22,foot:-14.16,y:-11.55},{x:11.05,foot:-12.67,y:-10.1},{x:-4.32,foot:-10.63,y:-8.05}],LV=[-15.2,-13.0,-10.9,-9.22],out=i=>!!((was.corks||0)>>i&1),corks=()=>CK.filter((c,i)=>out(i)).length,Q={};
on('puddles',async pl=>{await need('pipe5','pipe-cork','pipe-open','duck','chain5','hangboard');
  for(const c of CK){const top=-5.25,ph=top-c.y;c.p=pic('pipe5',pl,c.x,c.y+ph/2,.62,2.50,undefined,ph);const w=1.0,t=G.tx['pipe-cork'],h=w*t.h/t.w;c.m=pic('pipe-cork',pl,c.x,c.y-h/2+.12,w,2.52);c.w=w;const t2=G.tx['pipe-open'],h2=w*t2.h/t2.w;c.o=pic('pipe-open',pl,c.x,c.y-h2/2+.12,w,2.52);c.end=c.y-h2+.2;c.t=9;}
  Q.d=pic('duck',pl,7.75,0,1.7,2.66);Q.dh=Q.d.userData.h;Q.ok=true;G.setWater('pud',LV[corks()],true);setCk();});
const setCk=()=>{if(Q.ok)CK.forEach((c,i)=>{op(c.m,out(i)?0:1);op(c.o,out(i)?1:0);});};G.setters.push(()=>{setCk();G.setWater('pud',LV[corks()],true);});
const pullC=i=>{if(out(i))return;const c=CK[i];was.corks=(was.corks||0)|1<<i;setCk();c.t=0;tone('cork',.8,1);G.after(.2,()=>{tone('jet',.5,.8);G.setWater('pud',LV[corks()]);});for(let n=0;n<14;n++)G.drop(c.x+rnd(-.3,.3),c.end,rnd(-2,2),rnd(-2,1),rnd(.6,1.4));if(corks()<3)say('corks');G.story.quiet=0;done('cork'+i);};
CK.forEach((c,i)=>hands.push({x:c.x,y:c.foot,r:.95,word:'Pull',on:()=>!!Q.ok&&!out(i),go(){pullC(i);}}));
// A pull from the water works as well: she reaches up while she swims.
G.swimHand=g=>Q.ok&&g.inSea?CK.findIndex((c,i)=>!out(i)&&Math.abs(c.x-g.x)<1.1&&c.y-g.y>.4&&c.y-g.y<3.2):-1;
aim((id,g,C)=>{if(Q.ok&&(id==='blaze'||id==='frost'||id==='lucky')&&g.y<-4.5)CK.forEach((c,i)=>{if(!out(i)&&id==='blaze')C.push([c.x,c.y-.7,.2,()=>pullC(i)]);});});
G.steppers.push((dt,time,g)=>{if(!Q.ok||!close(g,3,-11,24,11))return;{const i=G.swimHand(g);if(i>=0&&(G.hit_?.cast||G.keys?.cast)&&!Q.pc)pullC(i);Q.pc=!!G.keys?.cast;}
  const w=G.waters.find(w=>w.id==='pud');CK.forEach((c,i)=>{c.t+=dt;if(!out(i))return;const run=c.t<9&&w.L<c.end;if(run||c.t<5){for(let n=0;n<dt*150;n++)G.drop(c.x+rnd(-.26,.26),c.end-rnd(0,.4),rnd(-.35,.35),rnd(-3.5,-1.5),rnd(.8,1.7));if(rnd()<dt*34)G.soft(c.x+rnd(-.7,.7),w.L+rnd(0,.35),rnd(-.9,.9),rnd(.1,.8),.2,.7,rnd(.5,1),.34);if(rnd()<dt*30)G.drop(c.x+rnd(-.6,.6),w.L+.05,rnd(-2.2,2.2),rnd(1,3.4),rnd(.5,1.2));}else if(rnd()<dt*.8){G.drop(c.x,c.end,0,-.4,1);if(g.y<-4.6&&rnd()<.4)tone('drip',.20*Math.exp(-Math.hypot(g.x-c.x,g.y-c.end)/9),rnd(.9,1.1));}});
  const y=Math.max(w.L,-15.2)+.10+.07*Math.sin(time*1.4);Q.d.position.set(7.75+.12*Math.sin(time*.6),y+Q.dh*.5-.42,0);Q.d.rotation.z=.05*Math.sin(time*1.1);if(rnd()<dt*.08&&close(g,7.7,w.L,6,5))tone('squeak',.25,1);
  if(!freed('splash')&&(w.L>-9.6||was.corks&&g.ground&&Math.hypot(g.x-5.1,g.y+9.07)<2.1)){tone('squeak',.5,1.1);G.openLair('splash');G.story.save();}});
{const f=deck(.72);G.steppers.push((dt,time,g)=>{if(!Q.ok){f.y=-999;return;}const px=f.x,py=f.y;f.x=Q.d.position.x-.12;f.y=Q.d.position.y+.02;ride(f,g,px,py);});}
G.hints.push({k:'h_puddles',gentle:1.2,brave:3,on:g=>Q.ok&&!was.corks&&g.y<-5&&close(g,3,-11,11,7)});
G.aims.splash=()=>{const g=G.girl;if(was['o-splash'])return [5.1,-9.07];if(g.y>-4.4)return [11.9,S];if(!soft())return [0,-14.16];const c=CK.find((c,i)=>!out(i));return c?[c.x,c.foot]:[5.1,-9.07];};

// ---- The kitchen: scales, and three loaves of sugar. Blaze ---------------------------------------------------------------------------------------------------------------------------
const Z=G.scales={x:71.3,y:3.9,r:2.6,a:0,v:0,hang:2.6,hook:true,free:0,L:deck(.95),Rr:deck(.95)},LO=[{n:1,w:1.0,x:65.9},{n:2,w:1.25,x:64.3},{n:3,w:1.5,x:62.75}];for(const l of LO){l.x0=l.x;l.y=2.66;l.on=0;l.vy=0;}
on('porch',async pl=>{await need('cornice5');const t=G.tx.cornice5,h=1.25,w=h*t.w/t.h,a=-73.2,b=-38.4;for(let x=a;x<b-.02;x+=w){const l=Math.min(w,b-x),m=G.cut(t,[0,0,l/w,1],l,h,pl,2.43);m.position.set(x+l/2,CORN-h/2,0);}});
on('yard',async pl=>{await need('pier');pic('pier',pl,84.55,2.75,1.95,2.42,undefined,10.7);});
on('kitchen',async pl=>{await need('scalepost','beam','pan','loaf-1','loaf-2','loaf-3','hangboard','chain5','stool5');prop('stool5',pl,72.3,S,1.56,2.47);const h=Z.y+.35-S;Z.post=pic('scalepost',pl,Z.x,S+h/2,.95,2.50,undefined,h);Z.b=arm('beam',pl,Z.x,Z.y,Z.r*2+.3,2.53);Z.p=[0,1].map(()=>pic('pan',pl,0,0,2.05,2.52));Z.ph=Z.p[0].userData.h;Z.ch=pic('chain5',pl,0,0,.9,2.525,undefined,.10);Z.up=[0,1].map(()=>{const m=G.cut(G.tx.chain5,[0,0,.5,1],1,.09,pl,2.515);m.position.y=-900;m.rotation.z=PI/2;return m;});for(const l of LO){l.m=pic('loaf-'+l.n,pl,l.x,l.y,l.w,2.60);l.h=l.m.userData.h;}
  const H1=8.0-4.35;const hb=pic('hangboard',pl,77.1,0,3.3,2.38,undefined,H1/.865);hb.position.y=4.35+(H1/.865)*(.865-.5);Z.g=spr(0xffb060,2.4,0,2.54);Z.ok=true;});
G.ground.push([75.55,78.65,4.35,'wood'],[71.55,73.05,-1.57,'wood']);
// A jelly on the kitchen table: it throws her up to the sugar, and it makes no noise at all.
const JE={x:58.9,y:-.24,w:2.45,top:.99,k:0,v:0};G.ground.push([JE.x-1.0,JE.x+1.0,JE.y+JE.top,'jelly']);
on('kitchen',async pl=>{await need('jelly');JE.m=prop('jelly',pl,JE.x,JE.y-.04,JE.w,2.56);JE.h=JE.m.userData.h;JE.o=JE.m.position.y-JE.y;});
G.wobble=(v,x)=>{JE.v-=v;for(let i=0;i<7;i++)G.soft(x+rnd(-.8,.8),JE.y+JE.top+.1,rnd(-.8,.8),rnd(.3,1),.1,.28,.5,.25);};
G.steppers.push(dt=>{if(!JE.m||Math.abs(JE.v)+Math.abs(JE.k)<.002)return;JE.v+=(-JE.k*210-JE.v*5.2)*dt;JE.k+=JE.v*dt;JE.k=clamp(JE.k,-.34,.34);JE.m.scale.set(1-JE.k*.55,1+JE.k,1);JE.m.position.y=JE.y+JE.o*(1+JE.k);});

const sugar=G.sugarN=()=>LO.reduce((a,l)=>a+(l.on===2?l.n:0),0),reset=()=>{for(const l of LO){l.on=0;l.x=l.x0;l.y=2.66;l.vy=0;l.back=.5;}tone('sugar',.4,1.2);};
hands.push({x:68.9,y:S,r:1.1,word:'Empty',on:()=>Z.ok&&sugar()>0&&!Z.Rr.on,go(){tone('scalesdown',.4,1.2);reset();}});
// A little chain holds the far pan down. Sugar on one side, she on the other, and off comes the hook.
hands.push({x:73.9,get y(){return Z.Rr.y;},r:1.0,word:'Unhook',on:()=>Z.ok&&Z.hook&&Z.Rr.on,go(){Z.hook=false;Z.free=0;tone('clink',.6,.8);tone('chainstight',.10,2);}});
G.steppers.push((dt,time,g)=>{if(!Z.ok||!close(g,69,2,26,13))return;const wl=sugar(),on=Z.Rr.on?2.5:0;
  if(!Z.hook&&!on&&(Z.free+=dt)>(Math.abs(g.y-4.35)<.6?9:2.2)&&!(g.x>72.6&&g.x<75.2&&g.y>Z.Rr.y)){Z.hook=true;tone('clink',.4,1.1);}if(on)Z.free=0;
  const to=Z.hook?0:clamp((wl-on)*1.6,-.27,.765);
  // Positive: the sugar side is down, and she goes up.
  const fast=!Z.hook&&wl-on>=2.4&&on>0,rate=fast?60:!Z.hook&&wl-on>0&&on>0?2.2:9;Z.v+=((to-Z.a)*rate-Z.v*(fast?5:3.4))*dt;Z.v=clamp(Z.v,fast?-6:-1.5,fast?6:on?.42:1.5);Z.a+=Z.v*dt;if(Z.a>.765||Z.a<-.275){Z.a=clamp(Z.a,-.275,.765);if(Math.abs(Z.v)>2){tone('scalesbang',.9,1);G.noise(soft()?.5:1,Z.x,2);say('heavy');puffs(68.9,1,7);G.shake=.4;if(Z.Rr.on){g.vy=11.5;g.ground=false;g.air=.15;g.y+=.1;g.held=false;g.bounced=.4;}}else if(Math.abs(Z.v)>.6)tone('scalesdown',.35,1);Z.v=0;}
  Z.b.set(Z.a);{const y=Z.Rr.y,lo=.53,h=Z.hook?Math.max(.2,y-lo+.06):.62;Z.ch.scale.x=h/.9;Z.ch.position.set(Z.hook?74.62:Z.Rr.x+.72,Z.hook?lo+h/2-.03:y-h/2+.04,0);Z.ch.rotation.z=PI/2+(Z.hook?0:.25)*Math.sin(time*3)*Math.exp(-Z.free);}const f=[Z.L,Z.Rr],pos=s=>[Z.x+s*Z.r*Math.cos(Z.a),Z.y+s*Z.r*Math.sin(Z.a)-Z.hang];[-1,1].forEach((s,i)=>{const d=f[i],px=d.x,py=d.y,[x,y]=pos(s);d.x=x;d.y=y;const m=Z.p[i];m.position.set(x,y+Z.ph*.5-.20,0);{const t=y+Z.ph-.27,e=Z.y+s*Z.r*Math.sin(Z.a)-.05;Z.up[i].scale.x=Math.max(.1,e-t);Z.up[i].position.set(x,(e+t)/2,0);}ride(d,g,px,py);d.dx=d.x-px;d.dy=d.y-py;});
  for(const l of LO){l.back=Math.max(0,(l.back||0)-dt);if(l.on===0){
      // Pushed along by her, and pushing the next one.
      const half=l.w/2+.26;if(g.y<l.y+l.h-.5&&g.y>l.y-.3&&Math.abs(g.x-l.x)<half&&!(g.y>l.y+l.h-.6)){const d=Math.sign(l.x-g.x)||1,want=g.vx*d>.2;if(want){const cap=soft()?1.25:1.5;if(Math.abs(g.vx)>cap){g.x-=(g.vx-Math.sign(g.vx)*cap)*dt;g.vx=Math.sign(g.vx)*cap;}const nx=g.x+d*half;l.x=nx;if(rnd()<dt*9)G.soft(l.x-d*l.w*.5,l.y+.1,rnd(-.3,.3),.3,.1,.35,.6,.3);l.sl=.15;}else g.x=l.x-d*half;}
      l.sl=Math.max(0,(l.sl||0)-dt);for(const q of LO)if(q!==l&&q.on===0&&Math.abs(q.x-l.x)<(q.w+l.w)/2){const d=Math.sign(q.x-l.x)||1;if(l.sl>0)q.x=l.x+d*(q.w+l.w)/2;}
      if(l.x<62.4)l.x=62.4;if(l.x>67.45){l.on=1;l.vy=0;l.vx=2.0;tone('leap',.2,.7);}}
    else if(l.on===1){l.vy-=20*dt;l.x=Math.min(68.9+(l.n-2)*.42,l.x+l.vx*dt);l.y+=l.vy*dt;if(l.y<=Z.L.y+.02&&l.x>67.7){l.on=2;l.y=Z.L.y;tone('sugar',.6,1.15-l.n*.1);tone('clink',.3,.7);Z.v+=.3;for(let i=0;i<8;i++)G.soft(l.x+rnd(-.5,.5),l.y+.1,rnd(-.8,.8),rnd(.3,1),.1,.5,rnd(.5,.9),.35);}else if(l.y<S){l.on=0;l.x=l.x0;l.y=2.66;l.back=.5;}}
    else{l.x=Z.L.x+(l.n-2)*.44;l.y=Z.L.y;}
    l.m.position.set(l.x,l.y+l.h/2-.02,0);op(l.m,1-l.back*2);}
  if(Z.Rr.on){Z.w=(Z.w||0)+dt;if(Z.w>1.1&&!Z.hook&&wl<2.5&&Z.a<-.2)say('light');}else Z.w=0;
  // Whoever stands on the sugar's board high over the stove has done it.
  if(!freed('blaze')&&g.ground&&Math.abs(g.y-4.35)<.2&&g.x>75.4&&g.x<78.8){G.openLair('blaze');G.story.save();}
  Z.g.visible=!freed('blaze');const l=LO.find(l=>l.on===0);if(l){Z.g.position.set(l.x,l.y+.9,0);Z.g.material.opacity=.14+.08*Math.sin(time*3);}else Z.g.visible=false;});
G.hints.push({k:'h_scale',gentle:1.2,brave:3,on:g=>Z.ok&&!freed('blaze')&&!sugar()&&close(g,67,0,8,4)});
G.aims.blaze=()=>{const g=G.girl;if(was['o-blaze'])return [77.1,4.35];if(G.roomAt(g.x,g.y+.5)!=='kitchen'||!soft())return [64,S];return sugar()===3?(g.x>71&&g.y<.4?[72.3,-1.57]:[73.9,Z.Rr.y]):[62.6,2.66];};

// ---- The winter room: snow globes that snow. Frost -------------------------------------------------------------------------------------------------------------------------------------
const GL=[{x:24.6,p:29.5,top:1.45},{x:27.0,p:31.15,top:2.9}],W=G.winter={};
on('winter',async pl=>{await need('globe','globe-on','drift','icedoor');for(const q of GL){q.a=prop('globe',pl,q.x,F2,1.5,2.50);q.b=prop('globe-on',pl,q.x,F2,1.5,2.51);op(q.b,0);q.k=0;q.h=0;q.turn=0;q.L=[];for(let i=0,n=Math.ceil(q.top/.62);i<n;i++)q.L.push(pic('drift',pl,q.p+(i%2?.10:-.08),F2,3.0-i*.24,2.44+.002*(n-i)+(q.top>2?0:.02),undefined,1.0));q.f=deck(.86,'snow');q.g=spr(0x9cd0ff,3,0,2.53);}W.ok=true;});
for(const q of GL)hands.push({x:q.x+.1,y:F2,r:.8,word:'Turn',on:()=>!!W.ok&&q.turn<=0,go(){q.turn=1.1;tone('winch',.35,1.7);tone('snowglobe',.6,1);q.k=Math.min(1,q.k+(soft()?1:.52));q.life=(soft()?20:8.5);say('snow');G.story.quiet=0;}});
// Frost makes the snow stay.
aim((id,g,C)=>{if(!W.ok)return;if(id==='frost')for(const q of GL)C.push([q.p,F2+1,-.8,()=>{q.k=1;q.life=40;tone('snowfall',.6,1);}]);if(id==='blaze')for(const q of GL)if(q.h>.3)C.push([q.p,F2+q.h*.6,1,()=>{q.k=0;q.life=0;tone('steam',.4,1.1);}]);});
G.steppers.push((dt,time,g)=>{if(!W.ok||!close(g,34,26,26,13))return;for(const q of GL){q.turn=Math.max(0,q.turn-dt);op(q.b,Math.min(1,Math.max(q.turn,q.k>.02&&q.h<q.k*q.top-.05?1:0)));q.life=(q.life||0)-dt;if(q.life<0)q.k=Math.max(0,q.k-dt*(soft()?.05:.11));
    const px=q.f.x,py=q.f.y,to=q.k*q.top,w0=q.h;q.h=q.h<to?Math.min(to,q.h+dt*1.5):Math.max(to,q.h-dt*.9);q.f.x=q.p;q.f.y=q.h>.12?F2+q.h:-999;if(w0>.12)ride(q.f,g,px,py);
    // She is lifted by the snow that grows under her.
    if(q.h>w0&&Math.abs(g.x-q.p)<.86&&g.y<q.f.y&&g.y>q.f.y-.6&&g.ground)g.y=q.f.y;
    q.L.forEach((m,i)=>{const t0=i*.62,k=sstep(0,.5,q.h-t0+.06);m.visible=k>.02;m.scale.set(.55+.45*k,.25+.75*k,1);m.position.y=F2+Math.min(q.h,t0+.62)-.5*(.25+.75*k)+.06;});
    if(q.h<to-.02){for(let i=0;i<dt*70;i++)G.spark(q.p+rnd(-.9,.9),F2+rnd(q.h+.5,5.4),.1,rnd(-.3,.3)+U.uGust.value*2,rnd(-3,-1.4),[.72,.86,1.15],rnd(.5,1.2),-.4,1);G.softN=1;if(rnd()<dt*14)G.soft(q.p+rnd(-.8,.8),F2+q.h+.1,rnd(-.5,.5),rnd(0,.4),.15,.5,rnd(.5,.9),.34);}else if(q.h>.2&&q.life<2&&rnd()<dt*9)G.drop(q.p+rnd(-.8,.8),F2+rnd(.1,q.h),0,-.3,.7);
    q.g.position.set(q.x,F2+1.1,0);q.g.material.opacity=freed('frost')?0:.16+.09*Math.sin(time*2.6+q.x);q.g.visible=q.g.material.opacity>.01;}
  if(!freed('frost')&&g.ground&&Math.abs(g.y-26.16)<.2&&g.x>32.4&&g.x<39.2){G.openLair('frost');G.story.save();}});
// The servant dusts the snow away, if it comes past.
G.steppers.push(dt=>{if(!W.ok||soft())return;for(const f of G.foes)if(f.kind==='tidy'&&f.place==='winter'&&/^(trot|dust)$/.test(f.s))for(const q of GL)if(Math.abs(f.x-q.p)<1.2&&q.h<1.5){q.k=Math.max(0,q.k-dt*.8);if(rnd()<dt*20)G.soft(q.p+rnd(-1,1),F2+.3,rnd(-1,1),rnd(.3,1),.2,.6,.8,.4);}});
G.hints.push({k:'h_winter',gentle:1.2,brave:3,on:g=>W.ok&&!freed('frost')&&GL.every(q=>q.k<.02)&&close(g,28,F2+1,9,4)});
G.aims.frost=()=>{const g=G.girl;if(was['o-frost'])return [35.8,26.16];if(G.roomAt(g.x,g.y+.5)!=='winter'||!soft())return [27,F2];const q=GL.find(q=>q.k<.5);return q?[q.x,F2]:[35.8,26.16];};
})(window.W);
