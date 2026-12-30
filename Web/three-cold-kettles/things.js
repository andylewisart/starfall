// What there is to do: three cold kettles, hidden snow stars, the wide chimney, and the mountain waking up.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low);
let scene;const stars=G.stars=[],kettles=G.kettles=[],great=G.greatNow={t:-1,lit:0,x:0,y:0},wins=[];G.glows=[];
const inPlace=(x,y,id)=>{const p=G.places.find(p=>p.id===id);return Math.abs(y-(p.y1-7))<9&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+36,p.own[1]);};
const starsFor=id=>{for(const [x,y] of G.starSpots)if(inPlace(x,y,id)){const m=G.charm(0,.84,2.9);m.material.uniforms.tn.value.setRGB(1.75,1.18,.42);const h=spr(0xffd890,.95,.26,2.85);stars.push({x,y,m,h,ph:x*3.1,got:0});}G.starTotal=G.starSpots.length;};

// ---- A kettle: melt it, fill it, light it, and it sings ------------------------------------------------------------------------
const S=3.2,OX=.0;                                                   // size of its picture; its stones stand on the snow
const kettleFor=s=>{const pl=G.placeOf(s.place),k={...s,water:0,want:0,ice:s.ice?1:0,fire:false,heat:0,done:false,lit:0,t:0,dry:0,seen:false,ring:0};kettles.push(k);
  const at=(m)=>{m.position.set(s.x+OX,s.y+S/2-.075*1,0);return m;};k.m=at(cut(tx.kettle,[0,0,1,1],S,S,pl,1.6,{map2:tx['kettle-hot']}));if(k.ice){k.im=at(cut(tx['kettle-ice'],[0,0,1,1],S,S,pl,1.62,{cold:1}));}
  // The water in its open top.
  k.wm=new T.Mesh(new T.PlaneGeometry(1.42,.10),new T.ShaderMaterial({uniforms:{...U,...pl.m,a:{value:0}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv*2.-1.;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',fragmentShader:G.LOOK+'uniform float a;varying vec2 v;void main(){float r=dot(v,v);if(r>1.)discard;float k=gone(vWp.xy),w=noise(vec2(v.x*7.+uT*.7,v.y*3.-uT*.4));vec3 c=mix(vec3(.16,.62,.70),vec3(.05,.16,.34),k)+mix(vec3(1.,.9,.75),vec3(.3,.45,.9),k)*smoothstep(.62,.8,w)*.8;gl_FragColor=vec4(c,a*smoothstep(1.,.8,r)*.95);}'}));k.wm.frustumCulled=false;k.wm.renderOrder=1.61;k.wm.position.set(s.x-.05,s.y+2.13,0);scene.add(k.wm);
  k.g1=spr(0xff8a30,3.0,0,1.63);k.g1.position.set(s.x,s.y+.45,0);k.g2=spr(0xff9a40,9,0,1.58);k.g2.position.set(s.x,s.y+1.2,0);
  // What it still needs floats above it: water, then fire.
  k.need=[1,2,G.bubblePic()].map(n=>{const c=G.charm(n,1.05,4.4);c.visible=false;return c;});k.nh=spr(0xbfe8ff,1.5,0,4.35);
  k.fill=()=>{if(k.ice>0){say('iced');tone('frost',.3,1.3);for(let i=0;i<10;i++)G.drop(k.x+rnd(-.8,.8),k.y+2.6,rnd(-1.5,1.5),rnd(.5,2),rnd(.5,1));return;}k.want=1;tone('waterrise',.5,1.1);tone('splash',.3,.8);for(let i=0;i<26;i++)G.drop(k.x+rnd(-.5,.5),k.y+2.25,rnd(-1.4,1.4),rnd(.8,3.2),rnd(.5,1.2));say(k.fire?'heat':'water');};
  k.burn=()=>{if(k.ice>0){k.melt=true;tone('steam',.5,.9);return;}k.fire=true;k.dry=0;tone('fire',.4,.8);G.burst({x:k.x,y:k.y+.4,z:.1},24);if(k.water<1&&k.want<1)say('dry');else say('heat');};
  k.out=why=>{if(!k.fire||k.done)return;k.fire=false;k.heat=0;k.slow=false;k.shOn=false;tone('steam',.4,1.2);for(let i=0;i<10;i++)G.soft(k.x+rnd(-.8,.8),k.y+.4,rnd(-.4,.4),rnd(.6,1.4),.3,.9,rnd(1,1.8),.5);if(why==='king')say('out');};return k;};
const spout=k=>[k.x+(.914-.5)*S,k.y+S/2-.075+(.5-.235)*S];
const stepKettle=(k,dt,time,g)=>{if(!k.m)return;k.t+=dt;const u=k.m.material.uniforms,near=Math.hypot(g.x-k.x,(g.y-k.y)*.8);
  if(k.melt&&k.ice>0){k.ice=Math.max(0,k.ice-dt/1.5);if(rnd()<dt*30)G.drop(k.x+rnd(-1.1,1.1),k.y+rnd(.4,2.6),rnd(-.4,.4),0,rnd(.6,1.3));if(rnd()<dt*16)G.soft(k.x+rnd(-1,1),k.y+rnd(.5,2.6),rnd(-.4,.4),rnd(.5,1.2),.3,.9,rnd(1,1.7),.42);if(k.ice<=0){tone('icefree',.5,.8);for(let i=0;i<24;i++)G.drop(k.x+rnd(-1.1,1.1),k.y+rnd(.4,2.8),rnd(-2,2),rnd(0,2.4),rnd(.6,1.4));say('melted');hud();}}
  if(k.im){k.im.visible=k.ice>.01;k.im.material.uniforms.op.value=sstep(0,.5,k.ice);k.im.scale.set(1,.90+.10*k.ice,1);k.im.position.y=k.y+S/2-.075-S*.05*(1-k.ice);}
  if(k.want>k.water){k.water=Math.min(1,k.water+dt/.7);if(k.water>=1)hud();}
  if(k.fire&&!k.done){if(!G.woken&&!k.shOn&&G.shade(k.x,k.y+1)>.45)k.out('king');else if(k.water>=1){
      // This one he can see from the sky: he comes for it, and it takes longer to boil. After that it is quick.
      if(k.guard&&!k.called&&!G.woken&&!G.K.off){k.called=k.slow=true;G.after(.9,()=>{if(!k.fire||k.done)return;if(!G.callKing(G.camNow(),'smoke'))say('smoke');});}
      k.heat=Math.min(1,k.heat+dt/(k.slow?15.6:5.2));}else if((k.dry+=dt)>7){k.fire=false;k.dry=0;}hudFire(k);
    if(k.heat>=1){k.done=true;k.t=0;if(k.shOn){k.shOn=false;tone('pop',.4,.8);for(let i=0;i<22;i++){const a=i/22*6.28;G.spark(k.x+Math.cos(a)*1.9,k.y+1.55+Math.sin(a)*1.75,.1,Math.cos(a)*1.4,Math.sin(a)*1.4,[1.7,.9,1.4],rnd(.4,.8),-.4,1.2);}}if(k.y>-20&&!G.K.n)G.K.next=Math.min(G.K.next,9);const n=kettles.filter(q=>q.done).length;sing(k,1);say(n<3?'done-'+n:'all');G.burst({x:k.x,y:k.y+1.4,z:.1},60);G.buzz?.(500,.3,.5);if(k.place==='ember')G.caveCalm=true;for(const q of G.lamps)if(inPlace(q.x,q.y,k.place)&&Math.abs(q.x-k.x)<k.wake+4)G.after(.35+Math.abs(q.x-k.x)*.11,()=>G.light(q));hud();}}
  k.lit=damp(k.lit,k.fire||k.done?1:0,k.fire||k.done?2.6:4,dt);const fl=1+.05*Math.sin(time*11+k.x)+.04*Math.sin(time*19.7);u.mixk.value=k.lit;u.glow.value=k.lit*(.05*fl);
  k.wm.material.uniforms.a.value=k.water*(1-.8*k.lit);k.wm.visible=k.water>.02;k.wm.position.y=k.y+2.06+.09*k.water;
  k.g1.material.opacity=k.lit*.5*fl;k.g2.material.opacity=k.lit*(.10+.10*Math.max(U.uDread.value,U.uIn.value))*fl;k.g1.visible=k.g2.visible=k.lit>.02;if(k.lit>.03)G.glows.push({x:k.x,y:k.y+.7,k:k.lit*fl,c:0xff9a45,m:4.2,pr:3});
  if(k.fire||k.done){if(rnd()<dt*9)G.spark(k.x+rnd(-.7,.7),k.y+.4,.1,rnd(-.3,.3),rnd(.8,2),[2.,.9,.25],rnd(.4,1),.4,.8);}
  // Steam: first a little over the rim, then a strong jet out of the whistle.
  const h=k.done?1:k.heat;if(h>.1&&rnd()<dt*(3+7*h))G.soft(k.x+rnd(-.5,.5),k.y+2.2,rnd(-.15,.15),rnd(.5,1.0),.25,.85,rnd(1.2,2),.22+.2*h,.2,.15);
  if(k.done){const [x,y]=spout(k),p=k.t<4||great.t>=0&&great.t<6?1:.35+.25*Math.sin(time*.9+k.x);if(rnd()<dt*(10+26*p))G.soft(x+rnd(-.04,.04),y+.05,(1.0+rnd(-.2,.2))*(1+p),(1.6+rnd(0,.6))*(1+p),.10,.62+.4*p,rnd(.8,1.6),.5,.25,.3);k.ring=Math.min(1,k.ring+dt/.8);}
  // Its wish.
  const n=k.done?-1:k.ice>0?1:k.water<1&&k.want<1?0:!k.fire?1:G.K.t>=0&&!G.woken&&!k.shOn?2:-1;if(n===2)G.wantPip=.3;k.need.forEach((c,i)=>{const o=c.userData.o=damp(c.userData.o||0,i===n&&near<8.5&&!G.trip?1:0,5,dt);c.visible=o>.02;c.position.set(k.x,k.y+3.62+Math.sin(time*1.8)*.07,.1);c.material.uniforms.op.value=o;c.scale.setScalar(.7+.3*o+.04*Math.sin(time*3.6));});k.nh.material.color.setHex(n===0?0x7fd8ff:n===2?0xff9ad8:0xffa050);k.nh.position.set(k.x,k.y+3.62,.1);k.nh.material.opacity=.20*Math.max(...k.need.map(c=>c.userData.o));k.nh.visible=k.nh.material.opacity>.01;
  if(near<4.2&&!k.seen&&G.live){k.seen=true;if(k.ice>0)say('iced');else if(k.water<1)say(kettles.some(q=>q.done)?'':'empty');}};
const sing=(k,v)=>{G.sfx('whistle',.42*v,k.note);};
const hud=G.hud=()=>{const e=$('hud');if(!e)return;for(const s of G.kettleSpots){const k=kettles.find(q=>q.id===s.id);e.querySelector('[data-k='+s.id+']').className=!k?(s.ice?'iced':''):k.done?'done':[k.ice>0?'iced':'',k.water>=1||k.want?'full':'',k.fire?'fire':'',k.shOn&&k.fire?'shut':''].join(' ').trim();}e.querySelector('b').textContent=starN+' / '+G.starSpots.length;};
const hudFire=k=>{const e=$('hud')?.querySelector('[data-k='+k.id+']');if(e){e.style.setProperty('--h',k.heat.toFixed(2));if(k.hf!==k.fire){k.hf=k.fire;hud();}}};

// ---- Snow stars --------------------------------------------------------------------------------------------------------------------
let starN=0,chain=0,chainT=0;
const stepStars=(dt,time,g)=>{chainT-=dt;for(const s of stars){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.5);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=time*.35+s.ph;s.h.position.set(x,y,.05);s.h.material.opacity=.24+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<.95||G.team.some(p=>Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;starN++;chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[.8,1.0,1.3],rnd(.3,.8),-.5,1.5);hud();if(starN===G.starTotal)say('stars');}}};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
const B0=G.bounds.far;
G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);if(id==='village'){await G.loadTx(['kettle','kettle-hot','kettle-ice','chimney']);const p=G.placeOf(id),w=G.well,wh=w.w*tx.chimney.h/tx.chimney.w;w.h=wh;const back=cut(tx.chimney,[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx.chimney,[0,0,1,1],w.w,wh,p,4.4,{clip:.955});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.90-.10;w.glow=spr(0xff9a48,2.2,.16,2.35);w.glow.position.set(w.x,w.top+.10,0);}
  for(const s of G.kettleSpots)if(s.place===id)kettleFor(s);for(const [x,y,pl] of G.windows)if(pl===id){const a=spr(0xffb44e,1.5,0,1.1),b=spr(0xff9a3c,4.2,0,1.05);a.scale.set(1.25,1.9,1);a.position.set(x,y,0);b.position.set(x,y,0);wins.push({a,b,x,y,pl,k:0});}
  if(id==='ember'){const c=G.crack;c.g=spr(0xff6a20,1.7,.5,2.2);c.g.scale.set(2.3,1.0,1);c.g.position.set(c.x-.35,c.y-.55,0);c.g2=spr(0xffa050,.9,.5,2.25);c.g2.position.set(c.x,c.y-.10,0);c.heat=1;}
  starsFor(id);const B=G.bounds.top;if(id==='falls'){B.max=G.full.max;B.x1=B0.x1;const q=G.placeOf('village');q.def.own[1]=20.3;q.m.own.value.set(...q.def.own);}if(id==='ember')G.wellOpen=true;};

// ---- The mountain wakes ---------------------------------------------------------------------------------------------------------------------
const stepGreat=(dt,time,g)=>{const all=kettles.length===3&&kettles.every(k=>k.done);if(great.t<0){if(all&&g.y>-20&&!G.trip&&G.K.t<0&&kettles.every(k=>k.t>3)){great.t=0;const k=kettles.filter(k=>k.y>-20).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0];great.x=k.x;great.y=k.y+1.5;}}
  else{const t0=great.t;G.homeT=great.t>.9&&great.t<150?1:0;great.t+=dt;const t=great.t,at=s=>t0<=s&&t>s;if(at(.2)){sing(kettles[0],.9);}if(at(.75))sing(kettles[1],.9);if(at(1.3)){G.camUp=5.2;sing(kettles[2],.9);G.woken=true;say('sing');G.K.t=-1;G.K.H=null;for(const q of G.lamps)if(q.y>-20)G.after(.2+Math.abs(q.x-great.x)*.07,()=>G.light(q));for(let i=0;i<70;i++){const a=rnd(0,6.28),v=rnd(1,5);G.spark(great.x,great.y,.1,Math.cos(a)*v,Math.sin(a)*v,[2.2,1.5,.6],rnd(.8,2),-.5,1.4);}for(const p of G.team)p.trick=1.15;}
    if(at(3.4))kettles.forEach(k=>sing(k,.55));if(at(7)){say('king');G.callKing(G.camNow?.()??g.x,'last',2.6);}if(at(18.5)){say('end');kettles.forEach(k=>sing(k,.4));for(const p of G.team)p.trick=1.15;}if(t>1.3)great.lit=damp(great.lit,1,1.1,dt);}
  for(const w of wins){const k=kettles.find(q=>q.place===w.pl);w.k=damp(w.k,k?.done||G.woken?1:0,1.4,dt);const f=w.k*(1+.05*Math.sin(time*7+w.x)+.04*Math.sin(time*13));w.a.material.opacity=.75*f;w.b.material.opacity=(.12+.14*U.uDread.value)*f;w.a.visible=w.b.visible=f>.01;}};

// ---- Down the chimney, and up again with the warm air ------------------------------------------------------------------------------------------
G.veil=0;const trip=(dt,g)=>{const w=G.well;let t=G.trip;
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);if(w.front)w.front.visible=false;
    if(g.y>-20&&G.wellOpen&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.72&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){G.trip=t={k:'down',t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
    else if(g.y<-20&&g.floating&&!(g.auto>0)&&G.tripWait<=0&&Math.abs(g.x-G.shaft.x)<1.5&&g.y>G.shaft.y-.2){G.trip=t={k:'up',t:0};}
    else return;}
  t.t+=dt;g.vx=0;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(G.shaft.x,G.shaft.y+.6);g.ground=false;g.air=1;g.vy=-3;t.t=0;if(!G.seenCave){G.seenCave=true;say('cave');}}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=5;g.floatT=6;G.tripWait=1.2;G.unveil=.8;}}}
  else{if(!t.swap){g.y+=2.6*dt;g.x=damp(g.x,G.shaft.x,4,dt);G.veil=sstep(.05,.5,t.t);if(t.t>.58){t.swap=true;g.floating=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.dir=1;g.face=1;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.5;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}};

// ---- Hints: a line at a time, only when it helps ---------------------------------------------------------------------------------------------------
const SAY={wait:'The way ahead is still loading. One moment.',start:'The king has put every fire out. Three great kettles stand cold.',empty:'An empty kettle. Which dragon carries water?',water:'Full to the brim. Now it needs a fire.',dry:'There is nothing in it to heat. Fill the kettle first.',heat:'It is warming up.',iced:'Frozen solid. Something hot could free it.',melted:'Free! Now it needs water, and then a fire.',out:'His shadow put the fire out. Light it again!',heard:'The king heard it sing. Get under cover!',coming:'The king is coming. Get under cover!',cover:'Under a roof, a tree or a rock he cannot see her.',smoke:'He has seen the fire! Shield it with Pip’s bubble, then hide.',shield:'The bubble keeps the wind off the fire.',
 safe:'He flew over and never saw her.',held:'The bubble held. The fire still burns!',caught:'He saw her! The dragons scattered. They will be back.',blown:'He saw her, and blew the fire out. Light it again!',
 'done-1':'It sings! Two kettles are still cold.','done-2':'Two kettles are singing. One is still cold.',all:'All three are singing!',sing:'The whole mountain can hear them.',king:'He is coming. Let him look.',end:'The fires hold. The mountain is warm again.',stars:'You found every snow star.',
 falls:'The falling water is too heavy to jump through. Frost can freeze water.',falls2:'Stand on the first pillar and let Frost breathe on the waterfall.',icefall:'The waterfall is a wall of ice, with a ledge to stand on.',cave:'Old pipes, a warm lake, and hot rock.',cave2:'Water on the hot crack makes steam. Frost can turn steam into steps.',cave3:'Lucky can make a cloud out of steam. Blaze can make it rise.',up:'All three are singing. Let Pip carry you up the warm air under the chimney.',roof:'There is a wide chimney on the roof of the house.',go:'More kettles stand to the east, past the great waterfall.',one2:'Splash fills the kettle. Then Blaze lights the fire.',two2:'Blaze melts the ice. Then Splash, then Blaze again.'};
let sayT=0,said={},stuck={};const ONCE=/^(cave|falls|start|empty|iced|roof|go|icefall|up|heat)$/;const say=G.say=k=>{const e=$('say');if(!e||!SAY[k])return;if(ONCE.test(k)){if(said[k])return;said[k]=1;}e.textContent=SAY[k];e.classList.add('on');document.body.classList.add('saying');sayT=k==='end'?7:k==='heat'?2.6:5.2;G.saidNow=k;};
const wait=(k,on,dt,max)=>{stuck[k]=on?(stuck[k]||0)+dt:Math.max(0,(stuck[k]||0)-dt*.5);if(stuck[k]>max&&sayT<=0){stuck[k]=-26;return true;}return false;};
G.levelStep=(dt,time,g,p,W)=>{trip(dt,g);{const t=G.trip,q=t&&(t.k==='down'?!t.swap:t.k==='up'&&t.swap)?t.w||G.well:null;G.filmLight.cut.value.set(q?q.y+.06:-999,q?q.x:0,1.6);}   // inside a chimney or a well nothing of her shows below its foot
  if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);
  {let b=0;for(const k of kettles)if(k.fire||k.done)b=Math.max(b,(.10+.26*(k.done?.7:k.heat))*Math.exp(-Math.hypot(g.x-k.x,g.y-k.y)/7));G.loopVol.boil=b;const F=G.fallsAt,q=G.pools[0];G.loopVol.fall=g.y<-20?0:Math.max(G.falls.on?0:.42*Math.exp(-Math.abs(g.x-F.x)/9),.10*Math.exp(-Math.abs(g.x-(q.a+q.b)/2)/5));}
  G.elemsStep(dt,time,g);for(const k of kettles)stepKettle(k,dt,time,g);stepStars(dt,time,g);stepGreat(dt,time,g);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');document.body.classList.remove('saying');}
  const id=G.here?.def.id,K=n=>kettles.find(k=>k.id===n),cave=id==='ember';
  G.wantPip=Math.max(0,(G.wantPip||0)-dt);{const w=G.wantPip>0&&G.who!==0;if(w!==G.wasWant){G.wasWant=w;document.querySelector('#who [data-k=d0]')?.classList.toggle('want',w);}}U.uOpen.value=damp(U.uOpen.value,G.woken?0:1,2,dt);
  if(G.live&&!G.trip&&G.K.t<0){if(!G.ready&&g.y>-20&&g.x>G.bounds.top.max-.3&&sayT<=0)say('wait');if(id==='falls'&&g.x>28&&g.x<33&&g.y>-3&&!G.falls.on&&sayT<=0)say('falls');
    const one=K('one'),two=K('two'),three=K('three');if(one?.done&&one.t>9.5&&sayT<=0&&G.ready&&!two?.done&&!three?.done)say('go');if(two?.done&&two.t>7&&!three?.done&&sayT<=0&&!cave&&g.x<23)say('roof');if(kettles.length===3&&kettles.every(k=>k.done)&&cave&&three.t>6&&sayT<=0)say('up');
    if(wait('one',one&&!one.done&&!one.fire&&Math.abs(g.x-one.x)<7&&g.y>-20,dt,26))say('one2');if(wait('falls',id==='falls'&&g.x<36&&!G.falls.on&&!two?.done,dt,34))say('falls2');if(wait('two',two&&!two.done&&!two.fire&&Math.abs(g.x-two.x)<6&&g.y>3,dt,24))say('two2');if(wait('ember',cave&&!three?.done&&g.y<-38.4,dt,40)){G.hintN=(G.hintN||0)+1;say(G.hintN%2?'cave2':'cave3');}}
  // Warmth spreads from the kettle that sings here; at the end, over the whole mountain.
  const wk=G.mural.wk.value,here=kettles.find(k=>k.place===id);if(great.lit>.01)G.topWake=Math.min(95,(G.topWake??0)+dt*(3+(G.topWake??0)*.6));for(const k of kettles)if(k.done)k.r=Math.min(k.wake,(k.r||0)+dt*(2.4+(k.r||0)*.55));
  if(G.topWake!==undefined&&!cave)wk.set(great.x,great.y,Math.max(G.topWake+1,here?.r||0),0);else if(here?.done)wk.set(here.x,here.y+1,here.r+.5,0);else wk.set(0,-99,-9,0);
  U.uIn.value=cave?1-G.wokeAt(g.x,g.y):0;
  if(cave){for(const v of G.vents)if(rnd()<dt*6)G.spark(v.x+rnd(-v.w,v.w)*.8,v.y0+rnd(0,(v.y1-v.y0)*.7),.1,rnd(-.1,.1),v.v*rnd(.5,.8),[.9,.8,.6],rnd(.7,1.5),0,.2);const c=G.crack;if(c.g){c.heat=damp(c.heat,1,.35,dt);const f=c.heat*(1+.12*Math.sin(time*2.3)+.06*Math.sin(time*7));c.g.material.opacity=.55*f;c.g2.material.opacity=.7*f;if(rnd()<dt*7*c.heat)G.spark(c.x+rnd(-.4,.3),c.y,.1,rnd(-.2,.2),rnd(.5,1.3),[2.,.7,.2],rnd(.5,1.1),.3,.6);G.glows.push({x:c.x-.2,y:c.y+.1,k:.55*f,c:0xff7a30,m:2.6,pr:1});}}
  if(G.well.glow)G.well.glow.material.opacity=.14+.05*Math.sin(time*1.7);};
})(window.W);
