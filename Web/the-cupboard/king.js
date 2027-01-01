// King Nightfeather's visits. First his call and a rising wind, then his shape far off in the sky. Then he passes over, low, looking
// for fires and for her. Under a roof, a tree or a rock he does not see her. In the open he does, and his wings blow everything out.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),CROSS=8.2;
// next: seconds until he comes by himself. every: rest between visits. off: never by himself (for tests).
// Hidden: behind, under or inside something, while he is looking for her.
G.caved=(x,y)=>G.K.t>=0&&!!G.hideAt(x,y);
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
G.kingStep=(dt,camX,camY)=>{if(G.houseStep(dt,camX,camY))return;const k=U.uK.value,g=G.girl,m=G.king,mu=m.material.uniforms,time=G.time?.()??0,sx=21*G.FK.sx;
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

// ---- At home ----------------------------------------------------------------------------------------------------------------------------
// He walks through his rooms behind the furniture. Loud things bring him. First steps and dust, then he comes, stops, bends down and looks.
// H.n: how much he has heard (0 to 1, the eyes in the portraits show it). s: off, warn, walk, look, take, come, listen.
const H=G.H={s:'off',n:0,t:0,x:0,y:0,dir:1,fl:0,next:999,see:0,looks:0,act:null,box:0,count:0,off:false},SP=3.3,S0=G.TOP;
const edge=(fl,x)=>fl!==G.FL[1]?[-60,92]:x<5?[-78,-4.2]:[14.0,92];
const quiet=()=>H.off||K.why==='last'||G.finished||!G.live||G.ride?.on||G.story?.ph!=='quest'&&G.story?.ph!=='free';
// Something was loud. how much, and where.
G.noise=(k,x,y,word)=>{if(k>=.25&&!quiet()&&G.hark(x,y))return;if(quiet()||!G.inside(x,y)||H.s!=='off'||H.rest>0||G.part(y,x)!==1)return;H.n=Math.min(1,H.n+k*G.D.ear);H.hold=2.2;if(word)G.say(word);else if(H.n>.5)G.say('eyes');if(H.n>=.999)G.callHouse();};
// He is already there and hears something loud: he opens his eyes, turns round and looks.
G.hark=(x,y)=>{if(!/^(listen|walk|come)$/.test(H.s)||Math.abs(y-H.fl-3)>6||Math.abs(x-H.x)>24||G.trip)return false;const d=Math.sign(x-H.x)||H.dir;if(H.s==='walk'){H.dir=d;H.stops=[Math.abs(x-H.x)<6.5?H.x:x-d*4.6];H.x1=x+d*20;H.turn=null;}else{H.ears=H.s==='listen';H.back=true;H.s='hark';H.t=0;H.hd=d;H.see=0;H.got=false;H.hid=0;H.stops=[];H.warn=H.warn||G.D.hide;K.warn=H.warn;H.gentle=!!G.D.soft;}G.sfx('kingfeathers',.8,1.05);foot(.55,true);G.say('hark');return true;};
// A drum is so loud that he comes at once.
G.drumCall=(x,y)=>{if(quiet()||!G.inside(x,y)||G.part(y,x)!==1||G.hark(x,y)||H.s!=='off')return;G.say('noise');H.hold=3;if((H.rest||0)<(G.D.soft?58:36)&&!H.called){H.called=true;H.n=1;G.after(1.5,()=>{H.called=false;G.callHouse();});}};
G.callHouse=(o={})=>{if(H.s!=='off'||quiet())return false;const g=G.girl,fl=G.FL.slice(0,3).filter(f=>f<=g.y+.6).pop();if(fl===undefined||!G.inside(g.x,g.y)||G.part(g.y,g.x)!==1)return false;Object.assign(H,{s:'warn',t:0,fl,see:0,lit:false,lock:0,got:false,looks:0,step:0,warn:o.warn||G.D.hide,dir:o.dir||(g.x>(G.camNow?.()??g.x)?1:-1),gentle:!!o.gentle,stop:0,hid:0});H.count++;K.why='house';K.warn=H.warn;K.t=0;K.H=null;G.say('coming');return true;};
// The music box plays: he comes, stands still and listens. As long as it plays nobody is looked for.
G.boxOn=T0=>{if(H.s==='take'||H.s==='listen'||H.s==='come')return;const fl=G.FL[1],here=/^(walk|look)$/.test(H.s)&&H.fl===fl,x=here?H.x:-3.2;Object.assign(H,{s:'come',t:0,fl,x,dir:x>-18.9?-1:1,box:T0,step:0,n:0,got:false,see:0,lit:false});K.why='box';K.H=null;};
G.houseStop=()=>{H.s='off';H.back=false;H.n=0;K.t=-1;K.H=null;H.next=G.D.soft?170:140;H.rest=G.D.soft?80:45;for(const a of Object.values(H.act||{}))a.m.visible=a.s.visible=false;if(H.bm)H.bm.visible=false;for(const e of H.ey||[])e.visible=false;};
const FRM=[[,,'lobby','hall','ships','kitchen'],[,'ball','music','gallery','wardrobe','carousel'],[,,'loft','dome','winter']];
const FR=['none','lobby','hall','ships','kitchen','ball','music','gallery','wardrobe','carousel','loft','dome','winter'].map(k=>'front-'+k);
const load=()=>{if(H.act||H.busy)return;H.busy=true;G.loadTx([...FR,'foe-kwalk','foe-kwalk-m','foe-kpeer','foe-kpeer-m','foe-khear','foe-khear-m']).then(()=>{const pl=G.here,A={};for(const [k,n] of [['walk','kwalk'],['peer','kpeer'],['hear','khear']]){const a=A[k]=G.actor(n,pl,2.32,{behind:true});a.go(k);a.m.visible=a.s.visible=false;}H.act=A;
   const g=new T.BufferGeometry(),n=12,p=[],uv=[],e=[],ix=[];for(let i=0;i<=n;i++){const k=i/n*2-1;p.push(0,0,0,0,0,0);uv.push(0,0,1,0);e.push(k,k);if(i<n)ix.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('e',new T.Float32BufferAttribute(e,1));g.setIndex(ix);
   H.bm=new T.Mesh(g,G.beamMat(pl));H.bm.frustumCulled=false;H.bm.renderOrder=4.2;H.bm.visible=false;H.bm.material.uniforms.c.value.setRGB(.62,.22,1.15);G.scene.add(H.bm);H.ey=[G.eyeGlow(H.bm,0xb050ff,2.2,2.33),G.eyeGlow(H.bm,0xe0b0ff,.8,2.34)];}).catch(e=>{H.busy=false;console.error(e);});};G.loadHouse=load;
const dust=(x,y,n)=>{for(let i=0;i<n;i++){const X=x+rnd(-9,9),c=Math.min(G.roof(X,y+1),y+11.4);G.soft(X,c-rnd(.1,.6),rnd(-.2,.2),rnd(-1.5,-.5),.10,.5,rnd(1,1.9),.20);if(i%2)G.spark(X,c-.2,.1,rnd(-.2,.2),rnd(-1.6,-.6),[.5,.42,.4],rnd(.7,1.4),-1.5,.6);}};
const place=x=>G.tiles?.find(q=>H.fl+1>=q.def.yo[0]&&H.fl+1<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
const foot=(vol,near)=>{G.sfx(near?'stepking':'stepfar',vol,rnd(.94,1.05));G.shake=Math.max(G.shake||0,near?.30*vol+.05:.12*vol);if(near)G.buzz?.(120,.5*vol,.2);};
// He has her. Alone she is tidied away into a cupboard; if somebody is with her, he takes one of them back.
const take=g=>{H.got=true;H.s='take';H.t=0;G.tally.hits++;G.sfx('kingfeathers',.9,1);G.sfx('swoop',.5,.6);G.buzz?.(700,1,.7);const free=G.team.filter(p=>!p.post&&!(p.away>0));g.vx=0;g.stun=.9;
  G.after(.35,()=>{G.trip={k:'go',t:0,to:null,then:null};const c=G.cupboardFor(g.x,H.fl);G.trip.to={x:c.x,y:c.y,face:1};G.trip.then=()=>{G.houseStop();H.cupT=3.2;G.sfx('cagelock',.7,.8);if(free.length){G.cageDragon(free.includes(G.team[G.who])?G.team[G.who]:free[0],g);G.after(.7,()=>G.say('caged'));}else{H.cup=(H.cup||0)+1;G.after(.6,()=>G.say(H.cup%2?'cupboard':'cupboard2'));}};});};
G.cupboardFor=(x,fl)=>{const on=f=>G.hides.filter(h=>Math.abs(h.y-f)<.3&&!/^(drum|snow|ribbons|goldtable|globes|balls|carousel|pinwheels)$/.test(h.k)&&G.tk.placeIn(G.roomAt(h.x,h.y+1))),L=on(fl),D=L.length?L:on(G.FL[1]),far=L.length?7:0;D.sort((a,b)=>Math.abs(Math.abs(a.x-x)-far)-Math.abs(Math.abs(b.x-x)-far));return D[0]||G.check||G.start;};
// While she hides she stands behind the furniture, not in front of it: only a shimmer of her shows through.
const veil=(dt,g)=>{H.cupT=H.s==='off'&&!G.trip&&Math.abs(g.vx)<.5&&g.ground?Math.max(0,(H.cupT||0)-dt):0;const h=H.cupT>0?G.hideAt(g.x,g.y):H.s!=='off'&&H.s!=='come'&&H.s!=='listen'&&H.s!=='go'&&!G.trip?G.hideAt(g.x,g.y):null,L=G.filmLight;if(h){const id=G.roomAt(g.x,g.y+1),p=G.places.find(p=>p.id===id),t=G.tx['front-'+id];if(t&&p){L.hT.value=t;L.hW.value.set(p.x0,p.y1);H.veil=1;}else H.veil=0;}else H.veil=0;L.hd.value=damp(L.hd.value,H.veil?.80:0,H.veil?9:7,dt);if(L.hd.value<.012)L.hd.value=0;if(H.veil&&!H.veiled){G.sfx('cloth',.5,1.1);}H.veiled=!!H.veil;};G.veilStep=veil;
G.houseStep=(dt,camX,camY)=>{veil(dt,G.girl);const g=G.girl,u=U.uDread,inn=G.inside(g.x,g.y)&&G.part(g.y,g.x)===1;
  if(G.story?.ph==='quest')load();H.hold=Math.max(0,(H.hold||0)-dt);if(H.hold<=0&&H.s==='off')H.n=Math.max(0,H.n-dt*(G.D.soft?.055:.030));
  const A=H.act;if(H.s==='off'){if(H.say>0&&(H.say-=dt)<=0)G.say('safe');
    H.rest=Math.max(0,(H.rest||0)-dt);if(inn&&!quiet()&&!G.trip&&!G.focus&&A&&(H.next-=dt)<=0&&g.ground)G.callHouse();return false;}
  U.uK.value.w=0;H.t+=dt;const t=H.t;if(!A){if(H.s==='warn'&&t>H.warn-.1)H.t=H.warn-.1;}
  // She has left his storey, or the house: he goes on without her.
  const same=Math.abs(g.y-H.fl-4.4)<6.6&&G.inside(g.x,g.y)&&G.part(g.y,g.x)===1;let clip='walk',rate=1,want=0,dread=0;
  if(H.s==='warn'){K.t=t;const k=t/H.warn;dread=.30+.45*k;const beat=1.15-.35*k;if((H.step-=dt)<=0){H.step=beat;foot(.25+.6*k,k>.8);dust(g.x,H.fl,3+Math.round(6*k));}
    K.H=same?G.hideFor(g.x,g.y):null;if(K.H&&G.hideAt(g.x,g.y))K.H=null;if(!same&&t>1.5){G.houseStop();u.value=Math.min(u.value,.6);return true;}
    if(t>=H.warn){const hw=G.cam.position.z*Math.tan(G.cam.fov*PI/360)*G.cam.aspect;H.s='walk';H.t=0;const E=edge(H.fl,g.x),ok=d=>(camX-d*(hw+5.5)-E[d>0?0:1])*d>0;if(!ok(H.dir)&&ok(-H.dir))H.dir*=-1;H.x=clamp(camX-H.dir*(hw+5.5),E[0],E[1]);H.x1=camX+H.dir*(hw+6.5);H.x0=H.x;H.turn=(H.x1-E[H.dir>0?1:0])*H.dir>0?E[H.dir>0?1:0]:null;H.stops=[g.x-H.dir*5.4];if(!G.D.soft&&!H.gentle)H.stops.push(g.x+H.dir*3.4);H.step=0;}}
  else if(H.s==='walk'||H.s==='look'){K.t=H.warn+Math.min(6,t);dread=.78;
    if(H.s==='walk'){H.x+=H.dir*SP*dt;rate=1.55;if((H.step-=dt)<=0){H.step=.80;foot(.9*Math.exp(-Math.abs(H.x-g.x)/16)+.1,true);dust(H.x,H.fl,4);}if(H.stops.length&&(H.x-H.stops[0])*H.dir>0){H.stops.shift();H.s='look';H.t=0;G.sfx('kingfeathers',.45,.9);}if(H.turn!==null&&(H.x-H.turn)*H.dir>0){H.dir*=-1;H.x1=H.x0+H.dir*3;H.turn=null;H.stops.length=0;}if((H.x-H.x1)*H.dir>0){const ok=!H.got&&H.hid>.5;G.houseStop();if(ok){H.say=.9;G.sfx('star',.3,1.12);for(const p of G.team)p.trick=1.15;}return true;}}
    else{clip='peer';want=1;if(t>(G.D.soft?2.5:3.1)){H.t=0;H.step=.3;H.s='walk';if(H.back){H.back=false;K.t=-1;if(G.boxT>5){H.s='come';H.dir=H.x>-18.9?-1:1;H.box=G.boxT-4;}else{H.s='go';H.dir=1;}}}}
    K.H=null;const dx=(g.x-H.x)*H.dir,hid=!!G.hideAt(g.x,g.y);if(hid)H.hid+=dt;
    const [ex,ey]=H.eye||[H.x+H.dir,H.fl+5.5],gu=(g.x-ex)*H.dir,ga=Math.atan2(g.y+.9-ey,Math.max(.01,gu)),dist=Math.hypot(g.x-ex,g.y+.9-ey),bump=Math.abs(g.x-H.x)<2.4&&dx>-1.2;H.lit=same&&!G.trip&&!hid&&!H.got&&(bump||gu>0&&dist<12.5&&Math.abs(ga-(H.sw??-.7))<.25&&G.reach(ex,ey,H.dir>0?ga:PI-ga,dist)>dist-1.1);H.aim=ga;if(H.lit){H.see+=dt*(Math.abs(g.vx)>1?1.5:1);if(H.see>(H.gentle?1.5:G.D.soft?.85:.45))take(g);}else H.see=Math.max(0,H.see-dt*.5);}
  else if(H.s==='take'){H.lit=true;dread=.95;clip='peer';want=1;K.t=H.warn+1;if(t>3)G.houseStop();}
  else if(H.s==='come'){dread=.2;H.x+=H.dir*SP*.8*dt;rate=1.25;if((H.step-=dt)<=0){H.step=1;foot(.5,Math.abs(H.x-g.x)<15);}if((H.x+18.9)*H.dir>0){H.s='listen';H.t=0;H.dir=-1;G.sfx('kingfeathers',.35,.8);}}
  else if(H.s==='hark'){K.t=H.warn+.1;clip=t<.45&&H.ears?'hear':'walk';rate=0;dread=.55;want=t>.45?.5:0;if(t>.45)H.dir=H.hd;K.H=same?G.hideFor(g.x,g.y):null;if(K.H&&G.hideAt(g.x,g.y))K.H=null;if(t>(G.D.soft?2.1:1.35)){H.s='look';H.t=0;G.sfx('kingfeathers',.45,.9);}}
  else if(H.s==='listen'){clip='hear';H.box-=dt;if(H.box<=0){H.s='go';H.t=0;H.dir=1;H.step=0;}}
  else if(H.s==='go'){H.x+=SP*dt;rate=1.55;if((H.step-=dt)<=0){H.step=.8;foot(.4,Math.abs(H.x-g.x)<15);}if(H.x>6)G.houseStop();}
  u.value=damp(u.value,same?dread:0,same?1.4:2,dt);U.uGust.value=damp(U.uGust.value,.04,1,dt);G.king.position.x=-99;stepSign(dt,G.time?.()??0,g);
  if(!A||H.s==='off'||H.s==='warn')return true;
  const pl=place(H.x),y=H.fl+.12,far=Math.abs(H.fl-camY)>18;for(const k in A){const a=A[k],on=k===clip&&!far;if(!on){a.m.visible=a.s.visible=false;continue;}if(a.pl!==pl){a.pl=pl;for(const n in pl.m)a.u[n]=pl.m[n];}{const c=Math.round((H.x+89.5)/30.6),r=Math.round((H.fl+2.6)/12.2),x0=-104.8+30.6*c,F=FRM[r]||[],n=i=>G.tx['front-'+F[i]]||G.tx['front-none'],right=H.x>x0+18;const l=right?c:c-1;a.u.fr.value=n(l);a.u.fq.value=n(l+1);a.u.fw.value.set(-104.8+30.6*l,-104.8+30.6*(l+1),[9,21.6,34.2][r],-104.8+30.6*l+33.3);a.u.bh.value.set(0,1);}if(H.bm){const b=H.bm.material.uniforms;b.fr.value=a.u.fr.value;b.fq.value=a.u.fq.value;b.fw.value.copy(a.u.fw.value);b.bh.value.set(0,1);}a.pose(H.x,y,H.dir,0,dt,rate);a.u.fx.value.set(0,0,0,1);a.shade(H.x,y,y,7.5);
    const q=a.M,c=q.clips[k],ka=a.u.ka.value,e0=q.eyes[ka.x-c.a]||q.eyes[0],e1=q.eyes[ka.y-c.a]||e0,mx=i=>e0[i]+(e1[i]-e0[i])*ka.z,X=H.x+(mx(0)-c.ax)*q.u*H.dir,Y=y+(c.ay-mx(1))*q.u;H.eye=[X,Y];H.lid=mx(2);}
  // Two beams of violet light from his eyes feel their way through the room.
  want=H.s==='walk'?.62:want;H.lock=damp(H.lock||0,H.lit&&/^(walk|look|take)$/.test(H.s)?1:0,H.lit?7:3,dt);{const s0=H.s==='walk'?-.84+.26*Math.sin(t*1.7):-.60+.42*Math.sin(t*1.9-.6);H.sw0=damp(H.sw0??s0,s0,6,dt);H.sw=H.sw0+((H.aim??H.sw0)-H.sw0)*H.lock;}H.bk=damp(H.bk||0,want,want?3.4:7,dt);const bm=H.bm,[ex,ey]=H.eye||[H.x,y+6],shut=H.s==='listen';bm.visible=H.bk>.02&&!far;H.ey.forEach((e,i)=>{e.visible=!far&&!shut;e.position.set(ex,ey,.02);e.material.uniforms.a.value=(H.lid??1)*(i?.75:.42)*(.8+.2*Math.sin((G.time?.()??0)*3));});
  if(bm.visible){const at=bm.geometry.attributes.position,uv=bm.geometry.attributes.uv,n=at.count/2,sw=H.sw,a0=H.dir>0?sw:PI-sw;for(let i=0;i<n;i++){const a=a0+(i/(n-1)*2-1)*.20,L=G.reach(ex,ey,a,13);at.setXYZ(i*2,ex,ey,0);at.setXYZ(i*2+1,ex+Math.cos(a)*L,ey+Math.sin(a)*L,0);uv.setX(i*2+1,L/13);}at.needsUpdate=uv.needsUpdate=true;bm.material.uniforms.a.value=H.bk*(.58+.30*H.lock)*(H.lit?1:.3+.7*(H.lid??1));G.glows.push({x:ex+Math.cos(a0)*5,y:ey+Math.sin(a0)*5,k:.5*H.bk,c:0x9040ff,m:2.2,pr:3});}
  return true;};
})(window.W);
