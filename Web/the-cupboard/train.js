// The toy train in the hall and what it needs; and what else can be woken in the house: the great furnace, the ship basin, the music box,
// the carousel, doors that open from one side, the ropes and chains that hold things up.
(function(G){
'use strict';
const {U,clamp,sstep,damp}=G,PI=Math.PI,spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l);
const {prop,op,puffs,drops,ring,rope,near,placeIn,team,done,say,hands,was,pic,on,need,arm,bar,line,ride,deck,aim,claw,go}=G.tk,[S,F1,F2,F3]=G.FL;
const close=(g,x,y,rx,ry=7)=>Math.abs(g.x-x)<rx&&Math.abs(g.y-y)<ry,fade=(m,v,dt)=>op(m,damp(m.material.uniforms.op.value,v,7,dt));
// A chain between two points, as thick as the painted ones.
const chain=(pl,x0,y0,x1,y1,th=.24,order=2.3,n0='chain5')=>{const t=G.tx[n0],L=Math.hypot(x1-x0,y1-y0),w1=th*t.w/t.h,n=Math.max(1,Math.ceil(L/w1));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,l=L/n,m=G.cut(t,[0,0,Math.min(1,l/w1),1],l,th,pl,order);m.position.set(x0+(x1-x0)*(a+b)/2,y0+(y1-y0)*(a+b)/2,0);m.rotation.z=Math.atan2(y1-y0,x1-x0);}};
// ---- What holds things up --------------------------------------------------------------------------------------------------------------------
// The bridges hang on stakes in the ground; on the right bank two stakes are painted.
const STK=[[-98.95,-2.82,'stake-l'],[-90.28,-1.36,'stake-l'],[-86.02,-1.36,'stake-r']],SH=.66;
on('bridge',async pl=>{await need('stake-l','stake-r');const t=G.tx['stake-l'],H1=1.02;for(const [x,y,n] of STK)prop(n,pl,x,y,H1*G.tx[n].w/G.tx[n].h,2.32);
 const [A,B,C]=STK;for(const [a,b,c,d,s] of [[A[0]+.1,A[1]+SH,-97.66,-1.93,.05],[A[0]+.1,A[1]+.18,-97.62,-2.98,.05],[-92.56,-1.93,B[0]-.1,B[1]+SH,.16],[-92.58,-2.98,B[0]-.1,B[1]+.18,.14],[-84.10,-1.42,C[0]+.1,C[1]+SH,.10],[-84.08,-2.44,C[0]+.1,C[1]+.18,.12],[-79.02,-1.38,-77.42,-.92,.12],[-79.0,-2.42,-77.36,-1.28,.14]]){const r=rope(14,.12,2.3,[.60,.45,.30]);line(r,a,b,c,d,s);}});
on('gallery',async pl=>{await need('chain5','bracket');for(const x of [2.12,8.12])chain(pl,x,19.55,x,21.5,.25,2.02);claw(pl,-1.60,9.75,1.15);});
on('furnace',async pl=>{await need('hangboard','door5-shut','door5');for(const x of [58.4,68.0]){const h=(14.2-4.9)/.865;const m=pic('hangboard',pl,x,-4.9-h/2,2.5,2.36,undefined,h);m.position.y=-4.9-h/2;}D.a=prop('door5-shut',pl,51.15,-11.62,2.5,2.24);D.a2=prop('door5',pl,51.15,-11.62,2.5,2.23);D.set();});
G.ground.push([57.3,59.5,-14.2,'wood'],[66.9,69.1,-14.2,'wood']);
// ---- A door that opens from the cellar ---------------------------------------------------------------------------------------------------------------
const D={set(){const o=!!was['door-s-furnace'];for(const m of [D.a,D.b])if(m)op(m,o?0:1);for(const m of [D.a2,D.b2])if(m)op(m,o?.01:0);}};G.setters.push(D.set);
hands.push({x:51.1,y:-11.62,r:1.1,word:'Unlock',on:()=>!!D.a&&!was['door-s-furnace'],go(){was['door-s-furnace']=1;tone('cagelock',.7,.8);tone('cagedoor',.5,.7);D.set();done('door');}});
// Above it is a trapdoor beside the kitchen table. As long as it is bolted from below, it only rattles.
on('kitchen',async pl=>{await need('trap5');pic('trap5',pl,52.85,S-.54,1.79,2.24);});
hands.push({x:52.85,y:S,r:.8,word:'Open',on:()=>!was['door-s-furnace'],go(){tone('cagelock',.5,1.25);puffs(52.85,S+.1,4);}});
// The planks in the cellars hang from the ceiling.
on('pipes',async pl=>{await need('chain5');for(const x of [30.67,35.3])chain(pl,x,-11.3,x,-7.45,.22,2.2);});
on('puddles',async pl=>{await need('chain5');for(const [x,y] of [[3.27,-9.3],[6.93,-9.3],[-4.3,-10.86],[-.45,-10.86]])chain(pl,x,y,x,-5.34,.22,2.2);});
// What the terrace, the yard and the near bank stand on.
for(const [p,n,x,y,w,h] of [['porch','under-l',-60.50,-11.64,36.27,12.73],['yard','under-r',98.58,-10.36,31.33,10.16],['bridge','under-b',-102.85,-6.44,3.90,2.32]])on(p,async pl=>{await need(n);const m=pic(n,pl,x,0,w,2.06,undefined,h);m.position.y=y;});
// ---- The trapdoor in the hall, and the little door of the doll's house that leads back to the bridge -----------------------------------------------------------------------
const TR=[{place:'hall',x:11.9,y:S},{place:'puddles',x:14.3,y:-8.76}],DH=[{place:'hall',x:8.0,y:S},{place:'porch',x:-43.3,y:4.56}],ICE=[{place:'winter',x:50.8,y:F2},{place:'roofr',x:54.0,y:21.72}];
const thawed=()=>!!was.icedoor,pair=(P,w1,w2,on1=()=>true,need)=>{hands.push({x:P[0].x,y:P[0].y,r:.95,word:w1,on:()=>placeIn(P[0].place)&&on1(),go(){go({...P[1],face:1});}},{x:P[1].x,y:P[1].y,r:.95,word:w2,on:()=>placeIn(P[1].place)&&on1(),go(){go({...P[0],face:-1});}});G.links.push({a:P[0],b:P[1],need});};
pair(TR,'Down','Up',()=>!!was.inside,'inside');pair(DH,'Outside','Climb in',()=>!!was.inside&&G.story.ph!=='start','inside');pair(ICE,'Out','In',thawed,'icedoor');
on('puddles',async pl=>{await need('chain5','hook');chain(pl,14.3,-5.2,14.3,-7.2,.22,2.5);const m=pic('hook',pl,14.3,-7.55,.9,2.51);m.rotation.z=-PI/2;});
// ---- The train ---------------------------------------------------------------------------------------------------------------------------------------------
const TY=S+.02,N=G.train={x:{wagon:10.35,coal:13.05,loco:15.95},shelf:[14.5,4.66],gap:[18.15,19.75],tank:[17.0,-.24],cy:0};
on('hall',async pl=>{await need('loco','coal-0','coal-1','wagon','tank','trackrail','puddle5','puddle5-ice','pipe5','pipe-open','waiter','waiter-open');
  const tr=(a,b)=>{const t=G.tx.trackrail,w=2.6,h=w*t.h/t.w;for(let x=a;x<b-.05;x+=w){const l=Math.min(w,b-x),m=G.cut(t,[0,0,l/w,1],l,h*1.25,pl,2.55);m.position.set(x+l/2,TY+.03,0);}};tr(8.3,N.gap[0]);tr(N.gap[1],22.6);
  N.w=prop('wagon',pl,N.x.wagon,TY+.06,3.5,2.58);N.c=prop('coal-1',pl,N.shelf[0],N.shelf[1],1.75,2.59);N.l=prop('loco',pl,N.x.loco,TY+.05,3.15,2.60);N.t=prop('tank',pl,...N.tank,1.5,2.5);N.fire=spr(0xff8a30,1.7,0,2.61);N.fire.position.set(N.x.loco-.28,TY+1.05,0);
  const m=(N.gap[0]+N.gap[1])/2;N.p=pic('puddle5',pl,m,S-.10,2.1,2.54);N.i=pic('puddle5-ice',pl,m,S+.03,2.1,2.56);const top=8.1,end=.15;N.pipe=pic('pipe5',pl,m,(top+end)/2,.46,2.57,undefined,top-end);const o=pic('pipe-open',pl,m,end-.28,.74,2.58);N.m=m;N.pe=end-.55;
  N.g=spr(0x9cd8ff,2.2,0,2.53);N.b=spr(0xffd070,3.0,0,2.53);N.ok=true;N.set();});
N.hide=h=>{if(!N.ok)return;for(const m of [N.w,N.c,N.l,N.fire,N.g,N.b])m.visible=!h;};
N.set=()=>{if(!N.ok)return;const c=was.coal?[N.x.coal,TY+.06]:N.shelf;N.c.position.set(c[0],c[1]+N.c.userData.h/2,0);N.fl=0;op(N.p,was.ice?0:1);op(N.i,was.ice?1:0);N.fill=was.tank?1:0;};G.setters.push(N.set);
const fix=k=>{if(was[k])return;was[k]=1;tone('star',.5,1);tone('trainstart',.25,1.2);ring(k==='coal'?N.x.coal:k==='tank'?N.tank[0]:k==='ice'?N.m:N.x.loco,S+1,0xffd890,34);G.waveAll();done(k);};
aim((id,g,C)=>{if(!N.ok||!close(g,14.5,1,12,8)||!was.train)return;
  if(id==='splash'&&!was.tank)C.push([N.tank[0],N.tank[1]+1.0,-1.6,()=>{N.fl=1;N.ft=0;tone('basinfill',.5,1.2);}]);
  if(id==='blaze'&&!was.fire)C.push([N.x.loco-.3,S+1.1,-1.6,()=>{tone('furnaceon',.5,1.3);fix('fire');for(let i=0;i<16;i++)G.spark(N.x.loco-.3,S+1.1,.1,rnd(-1,1),rnd(.2,2),[2,.9,.3],rnd(.4,.9),-.5,1);}]);
  if(id==='frost'&&!was.ice)C.push([N.m,S+.3,-1.6,()=>{op(N.i,1);op(N.p,0);tone('frost',.5,1);tone('icebridge',.4,1.2);puffs(N.m,S+.2,8);fix('ice');}]);});
// Pip's bubble picks the coal wagon up and sets it down on the rails.
G.steppers.push((dt,time,g)=>{if(!N.ok||!close(g,10,3,28,14))return;const wx=N.shelf[0],wy=N.shelf[1]+.6,h=N.c.userData.h;
  if(!was.coal&&!N.carry)for(const q of G.bubbles)if(!q.held&&!q.dead&&!q.foe&&q.t>.25&&Math.hypot(q.x-wx,q.y-wy)<2.6){N.carry={q,t:0,x:wx,y:N.shelf[1]};q.cargo=true;q.life=q.t+20;q.R=1.25;q.up=0;q.stuck=true;tone('float',.5,.8);break;}
  if(N.carry){const c=N.carry,q=c.q;c.t+=dt;const k=clamp((c.t-.5)/4.2,0,1),e=k*k*(3-2*k),x=wx+(N.x.coal-wx)*sstep(0,.45,k)-1.9*Math.sin(Math.min(1,k*1.15)*PI),y=N.shelf[1]+.7*Math.sin(Math.min(1,c.t/.5)*PI/2)*(1-e)+(TY+.06-N.shelf[1])*e;q.x=x;q.y=y+h*.5+.1;q.vx=q.vy=0;N.c.position.set(x,y+h/2,0);N.c.rotation.z=.10*Math.sin(c.t*2.2)*(1-e);if(G.D.soft)G.focus={x:(x+g.x)/2,y:2.2,t:.2};if(k>=1){N.carry=null;N.c.rotation.z=0;G.popBubble(q);tone('clank',.5,.8);fix('coal');N.set();}}
  if(N.fl>0){N.ft+=dt;N.fill=Math.min(1,N.ft/1.3);if(rnd()<dt*50)G.drop(N.tank[0]+rnd(-.5,.5),N.tank[1]+1.5,rnd(-1.4,1.4),rnd(1,3),rnd(.5,1.1));if(N.ft>1.4&&!was.tank){N.fl=0;fix('tank');}}
  // The tap runs into the engine once the tank is full, for a moment.
  if(was.tank&&(N.ft||0)>0&&N.ft<5){N.ft+=dt;for(let i=0;i<dt*60;i++)G.drop(N.tank[0]+.66,N.tank[1]+.55,rnd(-.1,.1),rnd(-1.5,-.6),rnd(.5,.9));}
  if(!was.ice&&rnd()<dt*2.2){G.drop(N.m,N.pe,0,-.3,1.1);if(rnd()<.3)tone('drip',.25,rnd(.9,1.1));}
  const f=was.fire?1:0,n=G.doneN();N.fire.visible=!!f;N.fire.material.opacity=.55+.15*Math.sin(time*13);if(f){G.glows.push({x:N.x.loco-.3,y:S+1.2,k:.6,c:0xff8434,m:2.6,pr:1});if(rnd()<dt*(3+n*1.5))G.soft(N.x.loco+1.02,S+1.75,rnd(-.2,.2),rnd(.6,1.3),.12,.55,rnd(1.2,2.2),.34,.15,.1);N.l.position.y=TY+.05+N.l.userData.h/2+.012*Math.sin(time*19);}
  // What is still missing gives a small gleam, only while the dragon for it is there.
  const q=[['coal','pip',wx,wy],['tank','splash',N.tank[0],N.tank[1]+.8],['fire','blaze',N.x.loco-.3,S+1.1],['ice','frost',N.m,S+.2]].find(([k,d])=>!was[k]&&was['g-'+d]);N.g.visible=!!q&&!!was.train;if(N.g.visible){N.g.position.set(q[2],q[3],0);N.g.material.opacity=.12+.08*Math.sin(time*2.5);}
  const all=n===5&&G.team.every(p=>!p.post);N.b.visible=all&&G.story.ph==='quest';if(N.b.visible){N.b.position.set(N.x.wagon,S+1,0);N.b.material.opacity=.24+.12*Math.sin(time*3);}G.loopVol.toytrain=f?.16*Math.exp(-Math.abs(g.x-N.x.loco)/9)*(Math.abs(g.y-S)<7?1:.2):0;});
hands.push({x:10.0,y:S,r:1.0,word:'All aboard',on:()=>N.ok&&G.doneN()===5&&G.story.ph==='quest',go(){done('board');}});
G.aims.board=()=>[N.x.wagon,S];G.aims.coal=()=>[14.2,4.66];G.aims.tank=()=>[16.2,S];G.aims.fire=()=>[14.6,S];G.aims.ice=()=>[17.6,S];G.aims.signal=()=>[4.4,28.4];
for(const [k,d,x,y,rx] of [['coal','pip',14.5,4.66,3.4],['tank','splash',17,S,2.6],['fire','blaze',15.6,S,2.4],['ice','frost',19,S,2.2]]){const word={coal:'h_wagon',tank:'h_tank',fire:'h_fire',ice:'h_gap'}[k];G.hints.push({k:word,gentle:1.2,brave:4,on:g=>N.ok&&!!was.train&&!was[k]&&!N.carry&&close(g,x,y,rx,k==='coal'?3.2:2)});G.wants.push(g=>N.ok&&was.train&&!was[k]&&!N.carry&&close(g,x,y,rx,k==='coal'?3.2:2)?G.team.findIndex(p=>p.id===d):-1);}
// ---- The signal on the golden table, high under the roof -------------------------------------------------------------------------------------------------------
// A wire leads from it down through the house to the little signal in front of the engine.
const LOW=[21.75,S+.02],WIRE=[[LOW[0],S+2.72],[LOW[0],7.72],[12.72,7.72],[9.0,20.9]],WIR2=[[9.0,21.8],[9.0,28.12],[7.3,28.62]],wl=P=>P.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-P[i][0],p[1]-P[i][1]),0),WL=wl(WIRE)+wl(WIR2)+.9;
const wat=s=>{for(const P of [WIRE,WIR2]){for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s<=d)return [P[i-1][0]+(P[i][0]-P[i-1][0])*s/d,P[i-1][1]+(P[i][1]-P[i-1][1])*s/d];s-=d;}s=Math.max(0,s-.9);}return WIR2[2];};
const wire=(a,b,o=2.49)=>line(rope(1,.075,o,[1.05,.80,.36]),a[0],a[1],b[0],b[1]);
const Z={};on('hall',async pl=>{await need('signalbox','signalarm','scalepost','bracket');Z.p=pic('scalepost',pl,LOW[0],LOW[1]+1.3,.34,2.50,undefined,2.6);Z.b=prop('signalbox',pl,LOW[0],LOW[1],.78,2.52);Z.a=arm('signalarm',pl,LOW[0],LOW[1]+2.35,1.7,2.53,.09);Z.r=spr(0xff3020,1.0,0,2.54);Z.g=spr(0x40ff80,1.15,0,2.54);const h=Z.b.userData.h;Z.r.position.set(LOW[0],LOW[1]+h*.69,0);Z.g.position.set(LOW[0],LOW[1]+h*.33,0);wire(WIRE[0],WIRE[1]);wire(WIRE[1],WIRE[2]);claw(pl,LOW[0],8.02,.62);claw(pl,12.72,8.02,.62,true);Z.k=was.signal?1:0;Z.q=9;Z.ok=true;});
on('gallery',async pl=>{wire(WIRE[2],WIRE[3],2.02);});
const Y={};on('dome',async pl=>{await need('signalbox','signalarm','scalepost');Y.post=pic('scalepost',pl,6.9,28.4+1.75,.46,2.50,undefined,3.5);Y.b=prop('signalbox',pl,6.9,28.4,1.05,2.52);Y.a=arm('signalarm',pl,6.9,31.35,2.3,2.53,.09);Y.r=spr(0xff3020,1.3,0,2.54);Y.g=spr(0x40ff80,1.5,0,2.54);const h=Y.b.userData.h;Y.r.position.set(6.9,28.4+h*.69,0);Y.g.position.set(6.9,28.4+h*.33,0);Y.k=was.signal?1:0;Y.v=0;wire(WIR2[0],WIR2[1]);wire(WIR2[1],WIR2[2]);Y.ok=true;});
G.setters.push(()=>{Y.k=Z.k=was.signal?1:0;Z.q=9;});
aim((id,g,C)=>{if(id==='lucky'&&Y.ok&&!was.signal&&was.train)C.push([6.9,30.6,-1.6,()=>{Y.v=1;tone('wind',.8,.8);tone('signal',.7,1);for(let i=0;i<4;i++)G.after(i*.16,()=>G.gustAt(5.4,29.4+i*.7,1));G.after(.7,()=>{if(!was.signal){was.signal=1;Z.q=0;ring(6.9,30.9,0x70ffa0,36);G.waveAll();done('signal');}});}]);});
G.steppers.push((dt,time,g)=>{if(!Y.ok||!close(g,5,28,24,13))return;const on=was.signal||Y.v;Y.k=damp(Y.k,on?1:0,5,dt);Y.a.set(.9*Y.k+.03*Math.sin(time*2));Y.r.visible=!on;Y.r.material.opacity=.55+.25*Math.sin(time*3);Y.g.visible=Y.k>.3;Y.g.material.opacity=.7*Y.k;});
// Gold runs up the wire as long as the train waits for it, and green runs down when it is free.
G.steppers.push((dt,time,g)=>{if(!was.train||G.ride?.on)return;const glint=(s,c,n=2)=>{const [x,y]=wat(s);if(Math.abs(x-g.x)<18&&Math.abs(y-g.y)<12)for(let i=0;i<n;i++)G.spark(x+rnd(-.05,.05),y+rnd(-.05,.05),.1,rnd(-.25,.25),rnd(-.25,.25),c,rnd(.3,.6),0,1);};
  if(!was.signal)glint((time*9)%(WL+14),[1.9,1.3,.4]);else if(Z.q<2){Z.q+=dt;glint(WL*(1-Z.q/2),[.5,2.1,.9],6);}
  if(Z.ok&&close(g,LOW[0],S,26,14)){Z.k=damp(Z.k,was.signal&&Z.q>=1.9?1:0,5,dt);Z.a.set(.9*Z.k+.03*Math.sin(time*2+1));Z.r.visible=Z.k<.5;Z.r.material.opacity=.55+.25*Math.sin(time*3);Z.g.visible=Z.k>.3;Z.g.material.opacity=.7*Z.k;}});
G.hints.push({k:'h_red',gentle:.8,brave:2.5,on:g=>!!Z.ok&&!!was.train&&!was.signal&&close(g,LOW[0]-.6,S,2.2,2)});
G.hints.push({k:'h_signal',gentle:1,brave:4,on:g=>!!Y.ok&&!!was.train&&!was.signal&&close(g,5,28.4,5,3)});G.wants.push(g=>Y.ok&&was.train&&!was.signal&&close(g,5,28.4,5,3)?4:-1);
// ---- The great furnace: warm air goes up through the whole house ---------------------------------------------------------------------------------------------------------
const E={};on('furnace',async()=>{E.g=spr(0xff7a20,6.5,0,2.12);E.g2=spr(0xffc060,3.2,0,2.13);E.g.position.set(63.7,-9.4,0);E.g2.position.set(63.7,-10.6,0);E.k=was.furnace?1:0;E.ok=true;});
const VENT={place:'hall',x:10.1,y0:2.0,y1:20.2,w:1.15,v:3.1,on:false};const vent=()=>{const i=G.vents.indexOf(VENT);if(was.furnace&&i<0)G.vents.push(VENT);if(!was.furnace&&i>=0)G.vents.splice(i,1);};G.setters.push(vent);
on('hall',async pl=>{await need('chimney5');prop('chimney5',pl,10.1,2.0,.78,2.3);});
aim((id,g,C)=>{if(id==='blaze'&&E.ok&&!was.furnace)C.push([63.7,-10.2,-2.0,()=>{was.furnace=1;vent();tone('furnaceon',.9,.9);tone('fire',.6,.7);for(let i=0;i<30;i++)G.spark(63.7+rnd(-2,2),-10.8+rnd(0,2),.1,rnd(-.6,.6),rnd(.6,2.4),[2,.9,.3],rnd(.6,1.3),-.4,1);G.after(1.2,()=>done('furnace'));if(!was.icedoor)G.after(3,()=>{was.icedoor=1;Ic.t=0;});}]);});
G.hints.push({k:'h_furnace',gentle:1,brave:4,on:g=>!!E.ok&&!was.furnace&&close(g,63.5,-12,6,4)});G.wants.push(g=>E.ok&&!was.furnace&&close(g,63.5,-12,5,4)?2:-1);
G.steppers.push((dt,time,g)=>{if(E.ok){E.k=damp(E.k,was.furnace?1:0,1.6,dt);const f=.85+.1*Math.sin(time*9)+.05*Math.sin(time*23);E.g.visible=E.g2.visible=E.k>.02;E.g.material.opacity=.62*E.k*f;E.g2.material.opacity=.6*E.k*f;if(close(g,63.7,-9,20,9)){if(E.k>.1)G.glows.push({x:63.7,y:-9.8,k:1.2*E.k*f,c:0xff8434,m:5,pr:3});if(rnd()<dt*12*E.k)G.spark(63.7+rnd(-2.2,2.2),-11+rnd(0,1),.1,rnd(-.3,.3),rnd(.8,2),[2,.9,.3],rnd(.6,1.3),-.4,1);}}
  if(was.furnace&&close(g,10,10,20,16)){if(rnd()<dt*22)G.spark(10.1+rnd(-.7,.7),rnd(2.2,15),.1,rnd(-.2,.2),rnd(1.5,3),[1.5,.9,.4],rnd(.6,1.2),-.5,1);}});
// ---- The frozen door in the winter room -----------------------------------------------------------------------------------------------------------------------------------------------
const Ic={};on('winter',async pl=>{await need('icedoor','pillar');Ic.m=prop('icedoor',pl,50.75,F2-.03,3.0,2.3);Ic.i=pic('pillar',pl,50.72,F2+1.55,2.9,2.31,{cold:1,win:[49.78,51.66,F2+.02,F2+3.12],arc:.94},4.3);op(Ic.i,was.icedoor?0:.85);Ic.t=9;Ic.ok=true;});
const melt=()=>{if(was.icedoor)return;was.icedoor=1;Ic.t=0;tone('steam',.6,.9);tone('icefree',.6,.8);done('icedoor');};
aim((id,g,C)=>{if(id==='blaze'&&Ic.ok&&!was.icedoor)C.push([50.5,F2+1.6,-1.6,melt]);});
G.hints.push({k:'h_ice',gentle:1,brave:4,on:g=>!!Ic.ok&&!was.icedoor&&close(g,49.8,F2,2.4,2)});G.wants.push(g=>Ic.ok&&!was.icedoor&&close(g,49.8,F2,2.4,2)?2:-1);
G.steppers.push((dt,time,g)=>{if(!Ic.ok)return;Ic.t+=dt;fade(Ic.i,was.icedoor?0:.85,dt);if(was.icedoor&&Ic.t<2&&close(g,50,23,16,8)){if(rnd()<dt*30)G.soft(50.7+rnd(-1,1),F2+rnd(0,3),rnd(-.4,.4),rnd(.4,1.2),.2,.8,rnd(.8,1.5),.4,.2,.2);}});
// ---- The valve in the pipe cellar fills the ship basin upstairs -------------------------------------------------------------------------------------------------------------------------
const V={},LVL=1.08;on('pipes',async()=>{V.g=spr(0x80d8ff,2.4,0,2.3);V.g.position.set(37.15,-11.0,0);V.ok=true;});
aim((id,g,C)=>{if(id==='splash'&&V.ok&&!was.ships)C.push([37.15,-11.0,-1.8,()=>{was.ships=1;tone('winch',.7,1);tone('basinfill',.6,.9);for(let i=0;i<30;i++)G.drop(37.15+rnd(-.5,.5),-11+rnd(-.5,.5),rnd(-3,3),rnd(-1,4),rnd(.5,1.3));G.after(.9,()=>{if(placeIn('ships')){G.focus={x:35.5,y:2.0,vh:11.6,t:4.6};G.setWater('ship',LVL);G.after(2.2,()=>done('ships'));}else{G.setWater('ship',LVL,true);done('ships');}});}]);});
G.wants.push(g=>V.ok&&!was.ships&&close(g,37,-12,4.5,3.6)?3:-1);
G.setters.push(()=>G.setWater('ship',was.ships?LVL:-9,true));
const TB=[{n:'tub-blue',x:39.35,w:3.3,a:36.9,b:41.0},{n:'tub-red',x:30.6,w:3.6,a:28.8,b:34.6}];
on('ships',async pl=>{await need('tub-blue','tub-red');for(const q of TB){q.m=pic(q.n,pl,q.x,0,q.w,2.66);q.h=q.m.userData.h;q.f=deck(q.w*.44);q.f.y=-999;}V.s=true;G.setWater('ship',was.ships?LVL:-9,true);});
G.steppers.push((dt,time,g)=>{if(V.ok){V.g.visible=!was.ships;V.g.material.opacity=was['g-splash']?.18+.1*Math.sin(time*2.5):.05;}if(!V.s||!close(g,36,0,26,16))return;const w=G.waters.find(w=>w.id==='ship');for(const q of TB){const px=q.f.x,py=q.f.y<-900?-50:q.f.y,fl=-3.3,y=Math.max(fl,w.L-.62+.06*Math.sin(time*1.2+q.x)),wet=w.L>fl+.5;q.ph=(q.ph||0)+(wet?dt:0);const c=.5-.5*Math.cos(q.ph*.32);q.f.x=q.x+(wet?((q.n==='tub-red'?q.a+(q.b-q.a)*c:q.b-(q.b-q.a)*c)-q.x)*sstep(0,5,q.ph):0);q.f.y=y+q.h*.93;q.dip=damp(q.dip||0,q.f.on?-.07:0,6,dt);q.f.y+=wet?q.dip:0;ride(q.f,g,px,py);q.m.position.set(q.f.x,q.f.y-q.h*.43,0);q.m.rotation.z=wet?.03*Math.sin(time*1.1+q.x):0;}
  if(w.L>w.lo&&w.L<LVL-.05){for(let i=0;i<dt*120;i++)G.drop(28.75+rnd(-.3,.3),.05+rnd(-.3,.3),rnd(.6,2.6),rnd(-1,.6),rnd(.8,1.7));}});
// ---- The music box: he stops and listens --------------------------------------------------------------------------------------------------------------------------------------------------
const M={x:-32.35,y:F1};M.x=-23.9;on('music',async pl=>{await need('musicbox','musicbox-open');M.a=prop('musicbox',pl,M.x,F1,1.9,2.52);M.b=prop('musicbox-open',pl,M.x,F1,1.7,2.53);M.g=spr(0xffc870,3.4,0,2.51);M.g.position.set(M.x,F1+1.5,0);op(M.b,0);M.t=0;M.ok=true;});
hands.push({x:M.x,y:F1,r:1.0,word:'Wind it up',on:()=>!!M.ok&&!(G.boxT>0),go(){G.boxT=G.D.soft?64:46;tone('winch',.5,1.5);G.after(.7,()=>{const H=G.H;if(H.s!=='take'&&!H.off&&G.story.ph==='quest'){G.boxOn(G.boxT-9);G.after(4.5,()=>say('music'));G.after(12,()=>say('music2'));}});}});
G.hints.push({k:'h_music',gentle:1,brave:2,on:g=>!!M.ok&&!(G.boxT>0)&&close(g,M.x,F1,2.6,2)});
G.steppers.push((dt,time,g)=>{if(!M.ok)return;if(G.boxT>0)G.boxT-=dt;const o=G.boxT>0;fade(M.b,o?1:0,dt);op(M.a,1-M.b.material.uniforms.op.value);M.g.visible=o;M.g.material.opacity=.4+.1*Math.sin(time*4);G.loopVol.musicbox=o?.55*Math.exp(-Math.hypot(g.x-M.x,(g.y-F1)*1.4)/16)*Math.min(1,G.boxT/2):0;if(o&&rnd()<dt*5&&close(g,M.x,F1,18,8))G.spark(M.x+rnd(-.5,.5),F1+1.8,.1,rnd(-.5,.5),rnd(.5,1.2),[1.6,1.1,.5],rnd(1,2),-.2,1);});
// ---- Things that play. In the music room he hears them; up in the nursery nobody has touched them for a long time. ----------------
const SONG=[61,61,61,63,65,65,68,70,73,75,73,70,68,65,68,70,70,68,65,61,63],still=()=>G.H.s==='off',IN={n:0,org:0,cr:0,toy:0,box:0};
const puffs2=(x,y,n)=>{for(let i=0;i<n;i++)G.spark(x+rnd(-.7,.7),y+rnd(0,.5),.1,rnd(-.4,.4),rnd(.6,1.5),[1.5,1.05,.5],rnd(.8,1.6),-.2,1);};
hands.push({x:-37.8,y:F1,r:1.5,word:'Play',on:()=>still()&&IN.org<=0,go(){IN.org=3.4;tone('organ',.75,1);G.shake=Math.max(G.shake||0,.28);puffs2(-37.8,F1+5.2,14);for(let i=0;i<10;i++)G.soft(-37.8+rnd(-2.4,2.4),F1+rnd(5,7.5),rnd(-.3,.3),rnd(-.8,-.2),.12,.5,rnd(1,2),.2);G.noise(.55,-37.8,F1,'');}});
hands.push({x:-19,y:F1,r:1.7,word:'Play',on:still,go(){const k=SONG[IN.n++%SONG.length];tone('pianonote',.55,Math.pow(2,(k-72)/12));if(IN.n%4===1)tone('pianonote',.26,Math.pow(2,(k-84)/12));puffs2(G.girl.x,F1+3.1,3);G.noise(.10,-19,F1,'');}});
const up=()=>G.story.ph==='head'||G.story.ph==='free';
hands.push({x:8.7,y:F3,r:1.0,word:'Rock it',on:()=>up()&&IN.cr<=0,go(){IN.cr=2.6;tone('cradle',.6,1);tone('oldtoy',.28,1.05);}},{x:11.4,y:F3,r:.9,word:'Wind it up',on:()=>up()&&IN.box<=0,go(){IN.box=30;tone('winch',.4,1.6);}},{x:15.8,y:F3,r:1.3,word:'Look',on:()=>up()&&IN.toy<=0&&!G.story.looking,go(){IN.toy=2;IN.open=1;tone('cagedoor',.35,.7);puffs2(15.8,F3+2.9,8);G.after(.9,()=>G.story.look('nightbook','book'));}},{x:29.3,y:F3,r:1.4,word:'Look',on:()=>up()&&!G.story.looking,go(){tone('cloth',.3,1.1);G.girl.face=1;G.say('scope');}});
on('nursery',async pl=>{await need('chest5');IN.lid=pic('chest5',pl,16.0,36.7,7.2,2.03,undefined,5.4);op(IN.lid,0);});
G.steppers.push((dt,time,g)=>{for(const k of ['org','cr','toy','box'])IN[k]=Math.max(0,IN[k]-dt);if(IN.lid&&IN.open)fade(IN.lid,1,dt);if(IN.box>0){G.loopVol.musicbox=Math.max(G.loopVol.musicbox,.5*Math.exp(-Math.hypot(g.x-11.4,(g.y-F3)*1.4)/16)*Math.min(1,IN.box/2));if(rnd()<dt*5&&close(g,11.4,F3,18,8))G.spark(11.4+rnd(-.5,.5),F3+1.5,.1,rnd(-.5,.5),rnd(.5,1.2),[1.6,1.1,.5],rnd(1,2),-.2,1);}});
// ---- The carousel -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const CA={k:0,a:0};on('carousel',async pl=>{const n=['white','stag','swan','black'];await need(...n.map(k=>'horse-'+k));CA.h=[0,1,2,3,4,5].map(i=>{const k='horse-'+n[i%4],t=G.tx[k],h=5.9,w=h*t.w/t.h;return {i,w,h,b:pic(k,pl,0,0,w,2.28,undefined,h),f:pic(k,pl,0,0,w,2.62,undefined,h),d:deck(.62)};});CA.ok=true;});
const spin=()=>{CA.k=G.D.soft?26:18;tone('trainstart',.3,1.4);tone('wind',.3,1.1);G.story.quiet=0;};
hands.push({x:60.4,y:10.06,r:1.0,word:'Push',on:()=>!!CA.ok&&CA.k<4,go(){spin();CA.k*=.55;}});
aim((id,g,C)=>{if(id==='lucky'&&CA.ok&&CA.k<8)C.push([66.5,11.6,-.9,spin]);});
G.steppers.push((dt,time,g)=>{if(!CA.ok||!close(g,66.5,13,26,14))return;CA.k=Math.max(0,CA.k-dt);const v=Math.min(1,CA.k/5)*.62;CA.v=damp(CA.v||0,v,1.2,dt);CA.a+=CA.v*dt;if(CA.v>.03)G.loopVol.musicbox=Math.max(G.loopVol.musicbox,.22*CA.v*Math.exp(-Math.abs(g.x-66.5)/18));
  for(const q of CA.h){const a=CA.a+q.i/6*2*PI,z=Math.cos(a),x=66.55+6.0*Math.sin(a),s=.86+.14*(z*.5+.5),y=10.15+.32*(1-(z*.5+.5)),front=z>0,bob=.42*Math.sin(CA.a*3+q.i*2.1)*Math.min(1,CA.v*3),hh=q.h*s;op(q.f,front?1:0);op(q.b,front?0:.86);for(const m of [q.f,q.b]){m.scale.set(s*(z*1>=0?1:-1),s,1);m.position.set(x,y+hh/2+bob*.5,0);}const px=q.d.x,py=q.d.y;q.d.off=!front||Math.abs(x-66.55)<1.1&&false;q.d.x=x+.05;q.d.y=y+hh*.50+bob*.5;if(front)ride(q.d,g,px,py);}
  if(CA.v>.1&&rnd()<dt*8)G.spark(66.5+rnd(-7,7),16+rnd(-1,.5),.1,0,rnd(-.3,.1),[1.6,1.1,.5],rnd(.6,1.4),0,1);});
// ---- The head of the owl ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
on('study',async pl=>{await need('toystand',...['pip','frost','blaze','splash','lucky'].map(k=>'toy-'+k));const y=37.24,w=5.6,x0=-26.4;const st=prop('toystand',pl,x0,y,w,2.4);const h=st.userData.h;['blaze','frost','lucky','pip','splash'].forEach((k,i)=>{const t=G.tx['toy-'+k],H1=1.0;prop('toy-'+k,pl,x0-w*.5+w*(.10+i*.161),y+h*.74,H1*t.w/t.h,2.41);});});
const H2=(k,f)=>G.hints.push({k,gentle:.8,brave:.8,on:f});H2('h_sixth',g=>G.story.ph==='head'&&close(g,-19,F3,2.6,2));H2('h_map',g=>G.story.ph==='head'&&g.x>-16&&close(g,-14.5,F3,2.4,5));H2('quietroom',g=>G.story.ph==='head'&&close(g,-7.5,F3,2.5,3));H2('h_lamp',g=>G.story.ph==='head'&&close(g,24,F3,2.6,2));H2('h_winch',g=>close(g,99.4,-1,4,4));
})(window.W);
