// What there is on Snowbell Peak: three great kettles, a lost lid, a snow globe, a snowman's scarf, a ball of ice, a wide chimney, a cable cabin, a wind wheel and its lift, and three children who wait for snow.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),HY=G.HY,TY=G.TY,TOP=G.TOP;
let scene;G.glows=[];G.finished=false;G.woken=false;G.did=k=>G.story?.did(k);
const say=k=>G.say(k),place=id=>G.placeOf(id),done=k=>G.story?.did(k),was=G.was={};                 // was: what was already done when she rested
const ring=(x,y,c,n=26,v=1)=>{const q=new T.Color(c);for(let k=0;k<n;k++){const a=k/n*6.28,s=rnd(1.5,3.4)*v;G.spark(x,y,.2,Math.cos(a)*s,Math.sin(a)*s,[q.r*1.8,q.g*1.8,q.b*1.8],rnd(.5,1),0,2);}};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4)*(o.v||1),rnd(.3,1.2)*(o.v||1),.25,.9,rnd(.9,1.8),o.a||.45,o.warm||0,.2);};
const shards=(x,y,n)=>{for(let i=0;i<n;i++)G.drop(x+rnd(-.8,.8),y+rnd(-.7,.7),rnd(-2.4,2.4),rnd(0,3),rnd(.6,1.5));};
// A picture standing on the ground: x, foot, width.
const prop=(n,pl,x,y,w,order,extra)=>{const t=tx[n],h=w*t.h/t.w,m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y+h/2,0);m.userData={w,h,x,y};return m;};
const op=(m,v)=>{m.material.uniforms.op.value=v;m.visible=v>.01;};
// A rope or a cable between two points.
const rope=(pl,order,w=.05,c=0x2a201c)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);m.lay=(x0,y0,x1,y1)=>{const dx=x1-x0,dy=y1-y0;m.position.set((x0+x1)/2,(y0+y1)/2,0);m.scale.set(Math.hypot(dx,dy),w,1);m.rotation.z=Math.atan2(dy,dx);};return m;};

// ---- A kettle: melt it, fill it, light it, and it sings ------------------------------------------------------------------------
const S=3.2,kettles=G.kettles,LW=1.86;                                                   // S: size of its picture; its stones stand on the snow
const kettleFor=s=>{const pl=place(s.place),k={...s,water:0,want:0,ice:s.ice?1:0,lid:!!s.lid,windy:!!s.wind,fire:false,heat:0,done:false,lit:0,t:0,dry:0,blow:0,ring:0,shOn:false,shW:0,glow:0,cy:s.y+1.55,sx:1.95,sy:1.80};kettles.push(k);G.shells.push(k);
  const at=m=>{m.position.set(s.x,s.y+S/2-.075,0);return m;};k.m=at(cut(tx.kettle,[0,0,1,1],S,S,pl,1.6,{map2:tx['kettle-hot']}));if(k.ice)k.im=at(cut(tx['kettle-ice'],[0,0,1,1],S,S,pl,1.62,{cold:1}));
  k.wm=new T.Mesh(new T.PlaneGeometry(1.42,.10),new T.ShaderMaterial({uniforms:{...U,...pl.m,a:{value:0}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv*2.-1.;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',fragmentShader:G.LOOK+'uniform float a;varying vec2 v;void main(){float r=dot(v,v);if(r>1.)discard;float k=gone(vWp.xy),w=noise(vec2(v.x*7.+uT*.7,v.y*3.-uT*.4));vec3 c=mix(vec3(.16,.62,.70),vec3(.05,.16,.34),k)+mix(vec3(1.,.9,.75),vec3(.3,.45,.9),k)*smoothstep(.62,.8,w)*.8;gl_FragColor=vec4(c,a*smoothstep(1.,.8,r)*.95);}'}));k.wm.frustumCulled=false;k.wm.renderOrder=1.61;k.wm.position.set(s.x-.05,s.y+2.13,0);scene.add(k.wm);
  // Its lid leans open until there is water in it. One of the three has lost its lid.
  k.lm=cut(tx.lid,[0,0,1,1],LW,LW*tx.lid.h/tx.lid.w,pl,1.615);k.shut=0;if(k.lid)k.lm.visible=false;
  k.g1=spr(0xff8a30,3.0,0,1.63);k.g1.position.set(s.x,s.y+.45,0);k.g2=spr(0xff9a40,9,0,1.58);k.g2.position.set(s.x,s.y+1.2,0);
  // What it still needs floats above it: water, fire, a bubble, or a lid.
  k.need=[1,2,G.bubblePic(),tx['wish-lid']].map(n=>{const c=G.charm(n,1.05,4.4);c.visible=false;return c;});k.nh=spr(0xbfe8ff,1.5,0,4.35);
  k.fill=()=>{if(k.ice>0){say('iced');tone('frost',.3,1.3);for(let i=0;i<10;i++)G.drop(k.x+rnd(-.8,.8),k.y+2.6,rnd(-1.5,1.5),rnd(.5,2),rnd(.5,1));return;}k.want=1;tone('waterrise',.5,1.1);tone('splash',.3,.8);for(let i=0;i<26;i++)G.drop(k.x+rnd(-.5,.5),k.y+2.25,rnd(-1.4,1.4),rnd(.8,3.2),rnd(.5,1.2));if(!k.fire)G.after(1.1,()=>say('h_fire'));done('fill');};
  k.burn=()=>{if(k.ice>0){k.melt=true;tone('steam',.5,.9);return;}k.fire=true;k.dry=0;k.blow=0;tone('fire',.4,.8);G.burst({x:k.x,y:k.y+.4,z:.1},24);if(k.water<1&&k.want<1)say('h_water');done('light');};
  k.out=why=>{if(!k.fire||k.done)return;k.fire=false;k.heat*=.4;tone('steam',.4,1.2);for(let i=0;i<10;i++)G.soft(k.x+rnd(-.8,.8),k.y+.4,rnd(-.4,.4)+(why==='wind'?2:0),rnd(.6,1.4),.3,.9,rnd(1,1.8),.5);if(why==='wind')say('h_shield');};
  if(was[s.id]){k.ice=0;k.water=k.want=1;k.lid=false;k.fire=k.done=true;k.lit=k.shut=1;k.t=30;k.r=k.wake;}return k;};
const spout=k=>[k.x+(.914-.5)*S,k.y+S/2-.075+(.5-.235)*S],doneN=()=>G.kettleSpots.filter(s=>was[s.id]||kettles.some(k=>k.id===s.id&&k.done)).length;G.doneN=doneN;
const whole=k=>!k.lid&&!(k.ice>0);
const finishKettle=k=>{k.done=true;k.t=0;was[k.id]=1;if(k.shOn){k.shOn=false;tone('pop',.4,.8);for(let i=0;i<22;i++){const a=i/22*6.28;G.spark(k.x+Math.cos(a)*1.9,k.y+1.55+Math.sin(a)*1.75,.1,Math.cos(a)*1.4,Math.sin(a)*1.4,[1.7,.9,1.4],rnd(.4,.8),-.4,1.2);}}
  const n=doneN();sing(k,1);G.burst({x:k.x,y:k.y+1.4,z:.1},60);G.buzz?.(500,.3,.5);G.shake=.25;for(const p of G.team)if(!p.post)p.trick=1.15;for(const q of G.lamps)if(q.pl?.def.id===k.place&&Math.abs(q.x-k.x)<k.wake+4)G.after(.35+Math.abs(q.x-k.x)*.11,()=>G.light(q));G.hud();done('sing-'+n);};
const stepKettle=(k,dt,time,g)=>{if(!k.m)return;const far=Math.abs(g.y-k.y)>24;k.t+=dt;const u=k.m.material.uniforms,near=Math.hypot(g.x-k.x,(g.y-k.y)*.8);
  if(k.melt&&k.ice>0){k.ice=Math.max(0,k.ice-dt/1.5);if(rnd()<dt*30)G.drop(k.x+rnd(-1.1,1.1),k.y+rnd(.4,2.6),rnd(-.4,.4),0,rnd(.6,1.3));if(rnd()<dt*16)G.soft(k.x+rnd(-1,1),k.y+rnd(.5,2.6),rnd(-.4,.4),rnd(.5,1.2),.3,.9,rnd(1,1.7),.42);if(k.ice<=0){tone('icefree',.5,.8);shards(k.x,k.y+1.5,24);G.after(.8,()=>say('h_water'));G.hud();}}
  if(k.im){k.im.visible=k.ice>.01;k.im.material.uniforms.op.value=sstep(0,.5,k.ice);k.im.scale.set(1,.90+.10*k.ice,1);k.im.position.y=k.y+S/2-.075-S*.05*(1-k.ice);}
  if(k.want>k.water){k.water=Math.min(1,k.water+dt/.7);if(k.water>=1)G.hud();}
  if(k.fire&&!k.done){
    // On the summit the wind blows every fire out, unless something keeps it off.
    if(k.windy&&!k.shOn){k.blow+=dt;if(rnd()<dt*22)G.spark(k.x+rnd(-.7,.7),k.y+.4,.1,rnd(2,5),rnd(.2,1),[2.,.9,.25],rnd(.3,.6),.2,.8);if(k.blow>G.D.gust)k.out('wind');}else k.blow=Math.max(0,k.blow-dt);
    if(k.water>=1&&k.fire)k.heat=Math.min(k.lid?.86:1,k.heat+dt/(k.windy&&!k.shOn?40:5.2));else if(k.fire&&(k.dry+=dt)>9){k.fire=false;k.dry=0;}
    if(k.lid&&k.heat>.8){k.sad=(k.sad||0)-dt;if(k.sad<=0){k.sad=26;tone('steam',.4,.7);say('h_lid');}}
    if(k.heat>=1)finishKettle(k);}
  k.shW=damp(k.shW,k.shOn?1:0,k.shOn?5:12,dt);k.glow=k.lit;
  k.lit=damp(k.lit,k.fire||k.done?1:0,k.fire||k.done?2.6:4,dt);const wob=k.windy&&!k.shOn&&!k.done?.22:.05,fl=(1+wob*Math.sin(time*11+k.x)+.04*Math.sin(time*19.7))*(1-.55*clamp(k.blow/G.D.gust,0,1));u.mixk.value=k.lit*(.7+.3*Math.min(1,fl));u.glow.value=k.lit*(.05*fl);
  k.wm.material.uniforms.a.value=k.water*(1-.8*k.lit);k.wm.visible=k.water>.02;k.wm.position.y=k.y+2.06+.09*k.water;
  // The lid: leaning, then shut, then dancing on the steam.
  if(!k.lid){const l=k.lm;l.visible=k.ice<.6;l.material.uniforms.op.value=k.im?1-sstep(.1,.6,k.ice):1;const s0=k.shut;k.shut=damp(k.shut,k.water>=1?1:0,7,dt);if(s0<.9&&k.shut>=.9)tone('clank',.3,1.4);const s=k.shut,dance=k.done?1:Math.max(0,k.heat-.5)*1.4,hop=dance*Math.abs(Math.sin(time*13+k.x))*.09;l.position.set(k.x+(1-s)*1.28,k.y+2.42-(1-s)*.42+hop,0);l.rotation.z=-(1-s)*1.02+dance*.05*Math.sin(time*17);l.material.uniforms.glow.value=.05*k.lit;}
  k.g1.material.opacity=k.lit*.5*fl;k.g2.material.opacity=k.lit*(.10+.10*Math.max(U.uDread.value,U.uIn.value))*fl;k.g1.visible=k.g2.visible=k.lit>.02;if(k.lit>.03&&!far)G.glows.push({x:k.x,y:k.y+.7,k:k.lit*fl,c:0xff9a45,m:4.2,pr:3});if(far)return;
  if(k.fire||k.done){if(rnd()<dt*9)G.spark(k.x+rnd(-.7,.7),k.y+.4,.1,rnd(-.3,.3),rnd(.8,2),[2.,.9,.25],rnd(.4,1),.4,.8);}
  // Steam: first a little over the rim, then a strong jet out of the whistle. Without a lid it all goes the wrong way.
  const h=k.done?1:k.heat;if(h>.1&&rnd()<dt*(3+(k.lid?22:7)*h))G.soft(k.x+rnd(-.5,.5),k.y+2.2,rnd(-.15,.15),rnd(.5,1.0)*(k.lid?2.2:1),.25,k.lid?1.2:.85,rnd(1.2,2),.22+.2*h,.2,.15);
  if(k.done){const [x,y]=spout(k),p=k.t<4||G.story?.ph==='all'?1:.35+.25*Math.sin(time*.9+k.x);if(rnd()<dt*(10+26*p))G.soft(x+rnd(-.04,.04),y+.05,(1.0+rnd(-.2,.2))*(1+p),(1.6+rnd(0,.6))*(1+p),.10,.62+.4*p,rnd(.8,1.6),.5,.25,.3);if((k.hoot=(k.hoot??9)-dt)<=0&&near<18){k.hoot=rnd(9,15);G.sfx('whistle',.12,k.note);}}
  if(k.windy&&!k.done&&near<13&&(k.wt=(k.wt??1)-dt)<=0){k.wt=rnd(2.2,3.6);G.gustAt(k.x-rnd(4,6),k.y+rnd(.6,2.6),1);if(k.shOn)k.shW=1.12;}
  // Its wish.
  const n=k.done?-1:k.ice>0?1:k.water<1&&k.want<1?0:!k.fire&&!(k.lid&&k.heat>.3)?1:k.lid?3:k.windy&&!k.shOn?2:-1;k.wish=n;k.need.forEach((c,i)=>{const o=c.userData.o=damp(c.userData.o||0,i===n&&near<8.5&&!G.trip?1:0,5,dt);c.visible=o>.02;c.position.set(k.x,k.y+3.72+Math.sin(time*1.8)*.07,.1);c.material.uniforms.op.value=o;c.scale.setScalar(.7+.3*o+.04*Math.sin(time*3.6));});k.nh.material.color.setHex([0x7fd8ff,0xffa050,0xff9ad8,0xffc890][n]||0xffffff);k.nh.position.set(k.x,k.y+3.72,.1);k.nh.material.opacity=.20*Math.max(...k.need.map(c=>c.userData.o));k.nh.visible=k.nh.material.opacity>.01;};
const sing=G.sing=(k,v)=>{G.sfx('whistle',.42*v,k.note);};

G.hud=()=>{const e=$('hud');if(!e)return;for(const s of G.kettleSpots){const k=kettles.find(q=>q.id===s.id),b=e.querySelector('[data-k='+s.id+']');if(!b)continue;b.className=was[s.id]||k?.done?'done':!k?(s.ice?'iced':s.lid?'bare':''):[k.ice>0?'iced':'',k.water>=1||k.want?'full':'',k.fire?'fire':'',k.lid?'bare':'',k.shOn?'shut':''].join(' ').trim();b.style.setProperty('--h',(k?.heat||0).toFixed(2));}seedN=G.story?.seeds.size||0;e.querySelector('b').textContent=seedN+' / '+G.seedSpots.length;};
let hudK='';const hudStep=()=>{let s='';for(const k of kettles)s+=k.id+(k.fire?1:0)+(k.shOn?1:0)+(k.lid?1:0)+Math.round(k.heat*12);if(s!==hudK){hudK=s;G.hud();}};

// ---- Wish seeds ----------------------------------------------------------------------------------------------------------
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const seeds=G.seeds=[];let seedN=0,chain=0,chainT=0;
const inPlace=(x,y,p)=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+(p.w||36),p.own[1]);
const seedsFor=id=>{const p=G.places.find(p=>p.id===id);G.seedSpots.forEach(([x,y],n)=>{if(!inPlace(x,y,p)||seeds.some(s=>s.n===n))return;const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);m.position.set(x,y,.05);h.position.set(x,y,.05);const got=G.story?.seeds.has(n)?1:0;if(got)m.visible=h.visible=false;seeds.push({n,x,y,m,h,ph:x*3.1,got});});};
const stepSeeds=(dt,time,g)=>{chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.45);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    if(Math.abs(s.y-g.y)>15)continue;const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!p.post&&!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;G.story.seeds.add(s.n);chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[1.2,1.0,.7],rnd(.3,.8),-.5,1.5);G.hud();if(seedN===G.seedSpots.length)say('seeds');}}};

// ---- The wide chimney: down it, and up again with the warm air --------------------------------------------------------------------------
G.veil=0;const w=G.well;
const wellBuild=p=>{const wh=w.w*tx.chimney.h/tx.chimney.w;w.h=wh;const back=cut(tx.chimney,[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx.chimney,[0,0,1,1],w.w,wh,p,4.4,{clip:.955});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.90-.10;w.glow=spr(0xff9a48,2.2,.16,2.35);w.glow.position.set(w.x,w.top+.10,0);};
const trip=(dt,g)=>{let t=G.trip;const s=G.shaft;
  // The warm air lifts her if she jumps into it, even when no dragon can carry her.
  if(!t&&g.y<-20){const v=G.vents[0],d=Math.abs(g.x-v.x);if(g.ground)w.rise=d<1.25&&g.y>2.2+HY;else if(w.rise&&d<1.5&&!(g.auto>0)&&g.y>v.y0-.2){g.vy=damp(g.vy,6.2,g.vy<6.2?9:1,dt);g.vx*=Math.exp(-2*dt);if(rnd()<dt*30)G.soft(g.x+rnd(-.5,.5),g.y-.2,rnd(-.2,.2),rnd(2,4),.12,.4,.7,.35,.3);}else if(d>=1.5)w.rise=false;}
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);if(w.front)w.front.visible=false;if(!G.live||g.rib||!w.top)return;
    if(g.y>-20&&g.y<30&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.74&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){if(!place('ember')){g.vy=9;g.bounced=.4;say('wait');G.story.toWarm();return;}G.trip=t={k:'down',t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
    else if(g.y<-20&&!(g.auto>0)&&G.tripWait<=0&&Math.abs(g.x-s.x)<1.55&&g.y>s.y-.2&&(g.floating||g.vy>0)){G.trip=t={k:'up',t:0};tone('float',.4,1.2);}
    if(!t)return;}
  t.t+=dt;g.vx=0;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(s.x,s.y+.6);g.ground=false;g.air=1;g.vy=-3;t.t=0;done('down');}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=5;g.floatT=6;w.rise=false;G.tripWait=1.2;G.unveil=.8;}}}
  else if(t.k==='up'){if(!t.swap){g.y+=3.2*dt;g.x=damp(g.x,s.x,4,dt);G.veil=sstep(.05,.45,t.t);if(t.t>.52){t.swap=true;g.floating=false;w.rise=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.dir=1;g.face=1;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.5;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}
  // In the cabin, or back to the last lantern.
  else if(t.k==='go'||t.k==='lost'||t.k==='back'){if(!t.swap){g.rib=null;if(t.k!=='go'){g.vy-=24*dt;g.y+=g.vy*dt*.4;}G.veil=sstep(.0,.42,t.t);if(t.t>.48){t.swap=true;t.t=0;const s=t.to||G.check||G.start;G.at(s.x,s.y+.02);if(s.face)g.face=s.face;g.stun=0;g.inv=2;g.floating=false;for(const p of G.team)p.away=0;t.then?.();}}
    else{G.veil=1-sstep(.05,.45,t.t);if(t.t>.12){G.trip=null;G.unveil=.4;}}}};

// ---- Where the friends are: a snow globe, a snowman's scarf, under a lid, in a ball of ice, behind the falls -----------------------------------------
const [FROST,LUCKY,BLAZE,PIP,SPLASH]=['frost','lucky','blaze','pip','splash'].map(id=>G.team.find(p=>p.id===id));
const globe={},man={},lid=G.lidNow={s:'blaze',k:0},ball=G.ballNow={s:'sit',x:G.ballAt.x,y:G.ballAt.y,vx:0,vy:0,a:0,sink:0};
const globeStep=(dt,time)=>{if(!globe.a)return;globe.k=damp(globe.k??(FROST.post?0:1),FROST.post?0:1,12,dt);op(globe.a,1-globe.k);op(globe.b,globe.k);const j=FROST.post&&(time%5)<.7?Math.sin(time*38)*.018:0;globe.a.rotation.z=j;
  // It snows in there, and only in there.
  if(FROST.post&&rnd()<dt*5){const a=rnd(0,6.28),r=rnd(0,.5);G.spark(globe.x+Math.cos(a)*r,globe.y+1.05+Math.sin(a)*r,.15,rnd(-.3,.3),rnd(-.3,.1),[.9,1.1,1.5],rnd(.6,1.2),0,.4);}};
const manStep=(dt,time)=>{if(!man.a)return;man.k=damp(man.k??(LUCKY.post?0:1),LUCKY.post?0:1,12,dt);op(man.a,1-man.k);op(man.b,man.k);const c=LUCKY.post&&(time%3.4)<1.1;man.a.position.x=G.snowmanAt.x+(c?Math.sin(time*52)*.016:0);if(c&&rnd()<dt*7)G.drop(G.snowmanAt.x+rnd(-.5,.5),G.snowmanAt.y+1.5,rnd(-.4,.4),.2,.4);};
// The lid Blaze sits under: later a bubble carries it to its kettle.
const L0=G.lidAt,K2=G.kettleSpots[1];lid.x=L0.x;lid.y=L0.y;lid.hy=K2.y+3.45;lid.rot=0;
const lidHome=()=>{puffs(lid.x,lid.y+.3,8);lid.s='free';lid.x=L0.x;lid.y=L0.y;lid.vy=lid.vx=0;lid.k=0;ring(lid.x,lid.y+.5,0xffc890,16,.7);tone('clank',.3,.9);};
lid.drop=q=>{q.lid=null;if(lid.s==='bub'){lid.q=null;lid.s='fall';lid.vx=clamp(q.vx,-2,2);lid.vy=0;lid.y=q.y-.45;}};
const lidStep=(dt,time,g)=>{if(!lid.b)return;const h=lid.b.userData.h;if(lid.s==='blaze'&&!BLAZE.post)lid.s='free';if(was.lid){lid.s='on';}
  const shy=lid.s==='blaze';op(lid.a,shy?1:0);if(shy){lid.a.rotation.z=(time%4)<.6?Math.sin(time*34)*.03:0;if(rnd()<dt*2.4)G.soft(L0.x+.7,L0.y+.5,rnd(.1,.4),rnd(.3,.7),.08,.35,.9,.35,.2);}
  if(lid.s==='on'){op(lid.b,0);return;}op(lid.b,shy?0:1);lid.k=Math.min(1,lid.k+dt*3);
  if(lid.s==='free')for(const q of G.bubbles)if(!q.dead&&!q.held&&!q.foe&&!q.lid&&!q.to&&Math.hypot(q.x-lid.x,(q.y-lid.y-.5)*.9)<q.r+1.0){q.lid=lid;lid.q=q;lid.s='bub';q.R=1.22;q.life=q.t+(G.D.soft?70:40);q.wob=1;q.on=false;q.vx*=.3;tone('bubble',.45,.7);tone('clank',.2,1.5);say('h_blow');done('lid-up');break;}
  if(lid.s==='bub'){const q=lid.q;if(!q||q.dead){lid.s='fall';lid.vy=0;}else{lid.x=q.x;lid.y=q.y-.42;lid.rot=Math.sin(time*1.4)*.10+clamp(q.vx*-.05,-.25,.25);
      // Near its kettle it settles by itself.
      if(Math.abs(q.x-K2.x)<(G.D.soft?2.1:1.5)&&q.y>K2.y+2.3){lid.s='set';lid.t=0;lid.px=lid.x;lid.py=lid.y;q.lid=null;G.popBubble(q,true);lid.q=null;}else if(q.x>K2.x-3.2&&q.x<K2.x+3.2)q.vx+=(K2.x-q.x)*.7*dt;if(q.x>K2.x+2.6)q.vx-=3*dt;}}
  else if(lid.s==='set'){lid.t+=dt;const k=sstep(0,.55,lid.t);lid.x=lid.px+(K2.x-lid.px)*k;lid.y=lid.py+(K2.y+2.42-h/2-lid.py)*k*k;lid.rot*=1-k;if(lid.t>.56){lid.s='on';was.lid=1;const k=kettles.find(k=>k.id==='two');if(k){k.lid=false;k.shut=1;k.lm.visible=true;}op(lid.b,0);tone('clank',.7,.8);tone('gate',.25,1.6);ring(K2.x,K2.y+2.5,0xffc890,24);G.shake=.2;G.buzz?.(160,.3,.5);say('lid-on');G.hud();done('lid');}}
  else if(lid.s==='fall'){lid.vy-=20*dt;lid.x+=lid.vx*dt;lid.y+=lid.vy*dt;lid.rot+=lid.vx*.5*dt;const f=G.floor(lid.x,lid.y,lid.y-lid.vy*dt+.02);if(lid.y<=f){lid.y=f;tone('clank',.5,.9);if(f>L0.y-.2&&Math.abs(lid.x-L0.x)<2.6){lid.s='free';lid.rot=0;}else{lid.s='gone';lid.t=0;}}if(G.poolAt(lid.x,lid.y,0)&&lid.y<-3.2+HY){tone('splash',.4,.9);lid.s='gone';lid.t=.3;}}
  else if(lid.s==='gone'){lid.t+=dt;lid.b.visible=Math.sin(lid.t*30)>-.4;if(lid.t>.8)lidHome();}
  lid.b.position.set(lid.x,lid.y+h/2,0);lid.b.rotation.z=lid.rot;lid.b.material.uniforms.op.value=lid.k;};
// Pip in her ball. Pushed off the ledge it bowls down the lane, all by itself, into the warm spring.
const roll=(v,why)=>{if(ball.s!=='sit'&&ball.s!=='push')return;ball.vx=Math.min(ball.vx,v);if(ball.s==='sit'){ball.s='push';done('ballpush');}};
const melt=()=>{if(ball.s==='melt'||ball.s==='gone')return;ball.s='melt';ball.t=0;tone('steam',.6,.9);puffs(ball.x,ball.y+.6,14,{w:1.2,warm:.2});};
const ballStep=(dt,time,g)=>{if(!ball.m)return;const r=G.ballAt.r;if(!PIP.post){ball.k=damp(ball.k??0,0,6,dt);op(ball.m,ball.k);return;}ball.k=1;const s=ball.s;
  if(s==='sit'||s==='push'){ball.vx*=Math.exp(-(s==='sit'?6:1.2)*dt);
    // She leans against it. On the right there is no way out: the snow is too high there.
    if(!G.trip&&g.y<ball.y+1.3&&g.y>ball.y-.5&&Math.abs(g.x-ball.x)<r+.34){const d=Math.sign(g.x-ball.x)||1;if(d>0&&g.vx<-.4)roll(Math.max(-3.2,g.vx*.85));else if(d<0&&g.vx>.4&&ball.x<18.75)ball.x=Math.min(18.8,ball.x+dt*1.2);g.x=ball.x+d*(r+.34);if(d<0&&ball.x>=18.7&&g.vx>.4&&!ball.nudge){ball.nudge=1;tone('clank',.12,2);}if(g.vx*d<0)g.vx*=.55;}else ball.nudge=0;
    if(s==='push'){ball.x+=ball.vx*dt;if(ball.x<16.95){ball.s='fall';ball.vx=Math.min(ball.vx,-2.6);ball.vy=0;G.focus={x:12.6,y:2.6,vh:12.4,t:3.4};}else if(Math.abs(ball.vx)<.12)ball.s='sit';}}
  else if(s==='fall'||s==='roll'){ball.vy-=22*dt;ball.x+=ball.vx*dt;const y0=ball.y;ball.y+=ball.vy*dt;const f=G.floor(ball.x,ball.y,y0+.02),p=G.poolAt(ball.x,ball.y,-.2);if(p&&ball.y<p.level-.15&&p.place==='village'){ball.s='sink';ball.t=0;ball.sy=p.level;tone('splash',.7,.8);tone('steam',.5,1);G.ripple(ball.x,0,-6,.6);for(let i=0;i<30;i++){const a=rnd(-1,1);G.drop(ball.x+a*.6,p.level,a*3,rnd(2,5.4),rnd(.6,1.5));}}
    else if(ball.y<=f&&!p){if(ball.vy<-3){tone('clank',.28,1.7);for(let i=0;i<7;i++)G.soft(ball.x+rnd(-.5,.5),f+.1,rnd(-1,1),rnd(.2,.8),.15,.6,.8,.5);ball.vy*=-.34;}else ball.vy=0;ball.y=f;ball.s='roll';}ball.vx=damp(ball.vx,-3.4,1.2,dt);if(ball.x<8)ball.vx=1;}
  else if(s==='sink'){ball.t+=dt;ball.vx*=Math.exp(-3*dt);ball.x+=ball.vx*dt;ball.y=damp(ball.y,ball.sy-.75+.08*Math.sin(time*4),4,dt);ball.k=1-.55*sstep(.2,1.5,ball.t);if(rnd()<dt*26)G.soft(ball.x+rnd(-.7,.7),ball.sy+.1,rnd(-.4,.4),rnd(.6,1.6),.25,.9,rnd(1,1.7),.5,.1,.2);if(ball.t>1.3)melt();}
  else if(s==='melt'){ball.t+=dt;ball.k=clamp(.6-ball.t,0,1);if(ball.t>.35&&!ball.told){ball.told=true;tone('icefree',.6,1);shards(ball.x,ball.y+.7,30);done('pipball');}if(ball.t>.6)ball.s='gone';}
  const n=ball.x-(ball.px??ball.x);ball.px=ball.x;ball.a-=n/r;if(s==='sit'){ball.a+=Math.sin(time*1.7)*.10*dt;}
  ball.m.position.set(ball.x,ball.y+r-.04,0);ball.m.rotation.z=ball.a;ball.m.scale.setScalar(1);op(ball.m,s==='gone'?0:ball.k);if(s!=='gone'){PIP.x=ball.x;PIP.y=ball.y+r-.05;PIP.post=G.lair.pip=[PIP.x,PIP.y];}};
// Those who hide make a small sound now and then.
const lairStep=()=>{for(const p of G.team)if(p.lair&&p.gig<.05&&!p.gigS){p.gigS=true;const d=Math.hypot(p.x-G.girl.x,p.y-G.girl.y);if(d<13)G.giggle?.(p,clamp(1-d/14,.1,1));}else if(p.gig>.5)p.gigS=false;};

// ---- The cable cabin: it runs on steam, so it only comes when two kettles sing ---------------------------------------------------------------------------
const cab=G.cabNow={on:false,k:0,v:0,arm:false,t:0,side:'a'};const cabBuild=(p,id)=>{const q=G.cabinAt[id],m=cab[id]=prop('cabin',p,q.x,q.y,1.95,id==='a'?2.42:2.42);m.visible=false;cab['r'+id]=rope(p,1.18,.055);cab['r'+id].visible=false;cab['h'+id]=rope(p,2.41,.10,0x4a2c1c);cab['h'+id].visible=false;
  if(id==='a'){const w=cab.wh=cut(tx.cablewheel,[0,0,1,1],2.46,2.46,p,1.19);w.position.set(-41.26,5.72,0);const s=cab.st=cut(tx.strap,[0,0,1,1],.633,1.547,p,1.21);s.position.set(-41.26,6.953-.7735,0);}};
const cabStep=(dt,time,g)=>{const S=cab;if(!S.wh)return;if(S.on&&S.k<1){const v0=S.k;S.k=Math.min(1,S.k+dt/6.5);if(v0<=0)tone('wheel',.5,.8);if(S.k>=1){tone('clank',.5,.8);done('cabin');}}
  const run=S.on&&S.k<1?1:0;S.v=damp(S.v,run?2.2:S.on?.35:0,1.6,dt);S.wh.rotation.z-=S.v*dt;if(run&&Math.abs(g.x+41)<16&&g.y<20&&g.y>-20&&rnd()<dt*6)G.soft(-41.2+rnd(-.8,.8),6.2,rnd(-.2,.2),rnd(.3,.8),.15,.6,1.2,.35);
  G.loopVol.cable=run&&g.y>-20&&g.y<30?.3*Math.exp(-Math.abs(g.x+41)/12):0;
  for(const id of ['a','b']){const m=S[id];if(!m)continue;const q=G.cabinAt[id],on=S.on;m.visible=S['r'+id].visible=on;if(!on)continue;const d=id==='a'?1:-1,e=1-S.k,x=q.x+d*e*22,y=q.y+e*9+.03*Math.sin(time*1.3),h=m.userData.h;m.position.set(x,y+h/2,0);m.rotation.z=.02*Math.sin(time*1.1)+d*e*.05;{const y0=id==='a'?4.72+(q.x+40.85)*.409:q.y+h+.45;S['r'+id].lay(id==='a'?-40.85:q.x+1.2,id==='a'?4.72:y0-1.2*.409,q.x+d*26,y0+26*.409);const hy=y0+d*(x-q.x)*.409;S['h'+id].visible=true;S['h'+id].lay(x,y+h-.16,x,hy+.05);}
    // She steps in, and off it goes.
    if(S.k>=1&&!G.trip&&G.live&&(id==='a'?g.y>-20&&g.y<30:g.y>30)){const near=g.ground&&Math.abs(g.x-q.x)<(id==='a'?.95:.55)&&Math.abs(g.y-q.y)<.7;if(Math.abs(g.x-q.x)>1.35)S.arm=true;S.t=near&&S.arm?S.t+dt:0;if(S.t>(id==='a'?.22:1.5)){S.t=0;const other=G.cabinAt[id==='a'?'b':'a'];if(id==='a'&&!G.coldIn()){S.t=-.6;say('wait');G.story.toCold();return;}S.arm=false;tone('gate',.4,1.3);tone('wheel',.4,1.1);G.trip={k:'go',t:0,to:{x:other.x+(id==='a'?.9:1.0),y:other.y,face:1},then:()=>{G.check={x:other.x+1,y:other.y};done(id==='a'?'cold':'home');}};}}}};
G.coldIn=()=>['clow','cmid','ctop'].every(id=>place(id));

// ---- The plug of ice in the round hole, the hot stones, the wind wheel and its lift --------------------------------------------------------------------------
const plug=G.plugNow={k:1,open:false},stone={},lift=G.liftNow={y:G.liftAt.y1,turns:0,ready:false,a:0,w:0,on:false};
const unplug=()=>{if(plug.open)return;plug.open=true;was.plug=1;tone('steam',.6,.8);tone('icefree',.5,.8);puffs(G.plugAt.x,G.plugAt.y+1,12,{w:1.3,warm:.2});G.after(1.0,()=>{G.jets.find(j=>j.id==='hole').shut=false;say('plug');done('plug');});};
const plugStep=(dt)=>{const p=plug;if(!p.m)return;if(p.open&&p.k>0){p.k=Math.max(0,p.k-dt/1.2);if(rnd()<dt*40)G.drop(G.plugAt.x+rnd(-1.1,1.1),G.plugAt.y+rnd(-.3,1.6),rnd(-.4,.4),0,rnd(.6,1.4));if(rnd()<dt*20)G.soft(G.plugAt.x+rnd(-1,1),G.plugAt.y+rnd(0,1.6),rnd(-1.2,-.2),rnd(.4,1),.3,1,rnd(1,1.7),.5,.2);}op(p.m,sstep(0,.6,p.k));p.m.scale.setScalar(.9+.1*p.k);};
const stoneStep=(dt,time)=>{const q=G.stones;if(!stone.g)return;q.wet=Math.max(0,(q.wet||0)-dt/5);const f=(1-.8*q.wet)*(1+.10*Math.sin(time*2.1)+.05*Math.sin(time*7.3));stone.g.material.opacity=.50*f;stone.h.material.opacity=.30*f;if(rnd()<dt*10*f)G.spark(q.x+rnd(-1.7,1.7),q.y+.1,.1,rnd(-.2,.2),rnd(.5,1.5),[2.,.7,.2],rnd(.5,1.1),.3,.6);if(rnd()<dt*2.4*f)G.soft(q.x+rnd(-1.6,1.6),q.y+.2,rnd(-.1,.1),rnd(.4,.8),.10,.4,1.1,.16,.4,.2);if(Math.abs(G.girl.y-q.y)<14)G.glows.push({x:q.x,y:q.y+.3,k:.75*f,c:0xff7a30,m:3.4,pr:2});};
const LA=G.liftAt,WA=G.wheelAt;const spin=d=>{if(lift.ready)return;lift.turns++;lift.w=7.5;tone('wheel',.6,1);tone('gears',.4,1);G.buzz?.(200,.2,.4);G.focus={x:-6.2,y:26.4+TY,vh:15.6,t:2.6};if(lift.turns>=3){lift.ready=true;was.lift=1;G.after(1.6,()=>done('basket'));}};
const liftBuild=p=>{lift.wh=prop('windwheel',p,WA.x,WA.y-WA.w/2,WA.w,2.32);lift.cr=prop('crane',p,G.craneAt.x,G.craneAt.y,G.craneAt.w,2.30);lift.bk=prop('basket',p,LA.x,LA.y1,1.98,2.36);lift.fr=cut(tx.basket,[0,.80,1,1],1.98,1.98*tx.basket.h/tx.basket.w*.20,p,4.4);lift.r=[0,1,2].map(()=>rope(p,2.31,.045));G.floaters.push({kind:'wood',at:x=>lift.bk&&Math.abs(x-LA.x)<LA.half?lift.y+.10:null,span:()=>[LA.x-LA.half,LA.x+LA.half]});};
const liftStep=(dt,time,g)=>{const l=lift;if(!l.bk)return;l.w=damp(l.w,0,1.1,dt);l.a-=l.w*dt;const y0=l.y,rideOn=g.ground&&!G.trip&&Math.abs(g.x-LA.x)<LA.half+.1&&Math.abs(g.y-l.y-.10)<.3,H=LA.y1-LA.y0;
  if(!l.ready)l.y=Math.max(LA.y1-H*l.turns/3,l.y-(l.w>.4?4.4:1.2)*dt);else if(rideOn){l.wait=(l.wait||0)+dt;if(l.wait>.35)l.y=Math.min(LA.y1,l.y+2.9*dt);l.on=true;}else{l.wait=0;if(g.y<LA.y0+4.5&&g.y>30&&!(Math.abs(g.x-LA.x)<1.2&&!g.ground))l.y=Math.max(LA.y0,l.y-5.2*dt);}
  // The rim of the basket keeps her in on the way up. In the gentle adventure a jump doesn't take her out either.
  if(l.ready&&!G.trip&&!g.rib&&l.y>LA.y0+.25&&l.y<LA.y1-.15&&Math.abs(g.x-LA.x)<LA.half+.12&&g.y>l.y-.1&&g.y<l.y+(G.D.soft?3.4:.5)){const h=LA.half-.12,nx=clamp(g.x,LA.x-h,LA.x+h);if(nx!==g.x){g.x=nx;g.vx=0;}}
  const v=l.y-y0;if(rideOn&&v)g.y=l.y+.10;if(l.ready&&v)l.a+=v*1.5;G.loopVol.cable=Math.max(G.loopVol.cable||0,Math.abs(v)>1e-4&&g.y>30?.22:0);
  const h=l.bk.userData.h;l.bk.position.y=l.y+h/2;l.fr.position.set(LA.x,l.y+h*.10,0);l.fr.visible=rideOn;l.wh.rotation.z=l.a+.04*Math.sin(time*.8);const c=G.craneAt;l.r[0].lay(LA.x,l.y+h-.05,LA.x,c.py);l.r[1].lay(c.bx,c.py,c.fx,c.fy);l.r[2].lay(c.fx,c.fy,WA.x-1.05,WA.y+.45);};
G.liftReset=()=>{lift.y=lift.ready?LA.y0:LA.y1;};

// ---- Three children who wait for snow --------------------------------------------------------------------------------------------------------------------------
const kids={};const kidStep=(dt,time,g)=>{if(!kids.a)return;const q=G.kidsAt;const n=(was.one?1:0)+(was.two?1:0)+(was.three?1:0);if(n>(kids.n||0)&&Math.abs(g.x-q.x)<8&&Math.abs(g.y-q.y)<8&&!G.trip){kids.n=n;G.cheer=Math.max(G.cheer||0,4.5);tone(n%2?'kids-laugh':'kids-squeal',.5,1);}kids.a.go(G.snowK>.12||G.cheer>0?'cheer':'glum');kids.a.pose(q.x,q.y,1,0,dt,1);kids.a.shade(q.x,q.y,q.y,2.6);};

// ---- What each breath does to the things here -------------------------------------------------------------------------------------------------
G.thingAim=(id,g,C)=>{const near=(x,y,r=5)=>Math.hypot(x-g.x,y-g.y-1)<r;
  for(const k of kettles){if(k.done||Math.abs(k.y-g.y)>9)continue;
    if(id==='frost'&&k.fire)C.push([k.x,k.y+1.4,.6,()=>k.out('cold')]);
    if(id==='blaze'&&!(k.fire&&k.ice<=0)&&!(k.melt&&k.ice>0))C.push([k.x,k.y+(k.ice>0?1.5:.45),-2.2,()=>k.burn()]);
    if(id==='splash'&&k.water<1)C.push([k.x+.1,k.y+2.35,-2.2,()=>k.fill()]);}
  if(id==='blaze'){if(plug.m&&!plug.open)C.push([G.plugAt.x-.6,G.plugAt.y+.6,-3,unplug]);if(PIP.post&&/sit|push/.test(ball.s))C.push([ball.x,ball.y+.8,-1.6,melt]);}
  if(id==='lucky'){if(lift.wh&&!lift.ready&&near(WA.x,WA.y,6.4))C.push([clamp(WA.x,g.x-4.8,g.x+4.8),clamp(WA.y,g.y-2,g.y+5),-2.6,spin]);if(PIP.post&&/sit|push/.test(ball.s))C.push([ball.x,ball.y+.8,-1,f=>{if(f<0)roll(-3);}]);}};

// ---- Building: each place brings its own things ---------------------------------------------------------------------------------------------------------------
const own=(id,a,b)=>{const q=place(id);if(!q)return;const o=q.def.own;if(a!==undefined)o[0]=a;if(b!==undefined)o[1]=b;q.m.own.value.set(...o);};
G.craneAt={x:-6.46,y:34.16+TY,w:5.2,py:36.96+TY,bx:-8.04,fx:-8.02,fy:33.8+TY};
G.thingsBuild=async(sc,id)=>{scene=sc;await G.elemsBuild(sc,id);const p=place(id);
  if(id==='square'){await G.loadTx(['globe','globe-open','snowman','snowman-lucky','cabin','cablewheel','strap','sacks','gems','foe-kids']);const g=G.globeAt,m=G.snowmanAt;globe.x=g.x;globe.y=g.y;globe.a=prop('globe',p,g.x,g.y-.10,g.w,2.30);globe.b=prop('globe-open',p,g.x,g.y-.10,g.w,2.31);man.a=prop('snowman-lucky',p,m.x,m.y-.10,m.w,2.30);man.b=prop('snowman',p,m.x,m.y-.10,m.w*.97,2.31);prop('sacks',p,-14.1,TOP-.10,1.9,2.2);cabBuild(p,'a');kids.a=G.actor('kids',p,2.4);}
  if(id==='village'){await G.loadTx(['kettle','kettle-hot','kettle-ice','chimney','lid','wish-lid','iceball']);wellBuild(p);ball.m=prop('iceball',p,ball.x,ball.y,G.ballAt.r*2.06,3.42);}
  if(id==='ember'){await G.loadTx(['lid','lid-blaze']);lid.a=prop('lid-blaze',p,L0.x,L0.y-.06,L0.w,2.45);lid.b=prop('lid',p,L0.x,L0.y,LW,2.46);op(lid.b,0);const c=G.crack;c.g=spr(0xff6a20,1.7,.5,2.2);c.g.scale.set(2.3,1.0,1);c.g.position.set(c.x-.35,c.y-.55,0);c.g2=spr(0xffa050,.9,.5,2.25);c.g2.position.set(c.x,c.y-.10,0);c.heat=1;}
  if(id==='clow'){await G.loadTx(['cabin','iceplug']);cabBuild(p,'b');plug.m=prop('iceplug',p,G.plugAt.x,G.plugAt.y-.85,G.plugAt.w,2.3);if(was.plug){plug.open=true;plug.k=0;G.jets.find(j=>j.id==='hole').shut=false;}}
  if(id==='cmid'){stone.g=spr(0xff6a24,3.4,.5,2.2);stone.g.scale.set(4.9,1.5,1);stone.g.position.set(G.stones.x,G.stones.y-.1,0);stone.h=spr(0xffa860,2.2,.3,2.25);stone.h.scale.set(3.4,.8,1);stone.h.position.set(G.stones.x,G.stones.y,0);}
  if(id==='ctop'){await G.loadTx(['kettle','kettle-hot','kettle-ice','lid','wish-lid','windwheel','basket','crane']);liftBuild(p);if(was.lift){lift.ready=true;lift.turns=3;lift.y=LA.y0;}}
  for(const s of G.kettleSpots)if(s.place===id)kettleFor(s);
  for(const [x,y,pl] of G.windows)if(pl===id){const a=spr(0xffb44e,1.5,0,1.1),b=spr(0xff9a3c,4.2,0,1.05);a.scale.set(1.25,1.9,1);a.position.set(x,y,0);b.position.set(x,y,0);wins.push({a,b,x,y,pl,k:0});}
  await G.foesBuild(sc,id);seedsFor(id);G.story?.built(id);
  const B=G.bounds.top,far=G.bounds.far;if(id==='village'){own('square',undefined,-10.3);B.max=22.5;B.x1=23;}if(id==='falls'){own('village',undefined,20.3);B.max=52.6;B.x1=far.x1;}G.hud();};
const wins=[];const winStep=(dt,time)=>{const n=doneN();for(const w of wins){w.k=damp(w.k,n>0?1:0,1.4,dt);const f=w.k*(1+.05*Math.sin(time*7+w.x)+.04*Math.sin(time*13));w.a.material.opacity=.75*f;w.b.material.opacity=(.12+.14*U.uDread.value)*f;w.a.visible=w.b.visible=f>.01;}};
// Put things as they were (after a rest, or for a test).
G.thingsSet=s=>{Object.assign(was,s);for(const k of kettles)if(was[k.id]&&!k.done){k.ice=0;k.water=k.want=1;k.lid=false;k.fire=k.done=true;k.lit=k.shut=1;k.t=30;k.r=k.wake;if(k.im)k.im.visible=false;}
  if(was.lid){const k=kettles.find(k=>k.id==='two');if(k){k.lid=false;k.lm.visible=true;}}if(was.plug){plug.open=true;plug.k=0;const j=G.jets.find(j=>j.id==='hole');j.shut=false;}if(was.lift){lift.ready=true;lift.turns=3;lift.y=LA.y0;}if(was.cabin){cab.on=true;cab.k=1;}G.hud();};
G.thingStep=(dt,time,g)=>{trip(dt,g);{const t=G.trip,q=t&&(t.k==='down'?!t.swap:t.k==='up'&&t.swap)?t.w||G.well:null;G.filmLight.cut.value.set(q?q.y+.06:-999,q?q.x:0,1.6);}   // inside a chimney or a well nothing of her shows below its foot
  if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);
  {let b=0;for(const k of kettles)if(k.fire||k.done)b=Math.max(b,(.10+.26*(k.done?.7:k.heat))*Math.exp(-Math.hypot(g.x-k.x,g.y-k.y)/7));G.loopVol.boil=b;const F=G.fallsAt;G.loopVol.fall=g.y<-20||g.y>30?0:Math.max(G.falls.on?0:.42*Math.exp(-Math.abs(g.x-F.x)/9),.10*Math.exp(-Math.abs(g.x-9.8)/5),.10*Math.exp(-Math.abs(g.x+27.6)/4));}
  // The stairs of ice on the cold side: once she has been up them, they stay.
  if(g.y>30&&!G.ride?.on&&!G.trip){const y=g.y-60;if(g.ground)G.stoodY=y;
    // Gentle: whoever misses the basket is carried back to the lantern beside it, and needn't climb again.
    if(G.D.soft&&G.story.ph==='quest'&&!g.ground&&!g.rib&&g.x<-6.3&&y<17.6&&y>13.6&&G.stoodY>20.2&&g.vy<0){G.stoodY=0;G.trip={k:'back',t:0};}
    // The same from the ledge above the hot stones, once its lantern is lit. Falling again straight away lets her go down, if that is what she wants.
    else if(G.D.soft&&G.story.ph==='quest'&&!g.ground&&!g.rib&&y<14&&y>12.6&&G.stoodY>16.5&&g.vy<0&&G.check?.y>76&&time-(G.carried??-99)>5){G.stoodY=0;G.carried=time;G.trip={k:'back',t:0};}
    // Gentle: every single step that she has stood on stays.
    if(G.D.soft){const L=G.stepSpots||=[...G.jetSpots.find(j=>j.id==='hole').puffs.map(p=>['clow',p]),['clow',[-6.94,12.72+60]],...[...G.stones.puffs,...G.stones.more].map(p=>['cmid',p])];L.forEach(([pl,p],i)=>{if(g.ground&&Math.abs(g.x-p[0])<.75&&g.y>p[1]-.2&&g.y<p[1]+.55)was['k'+i]=1;if(was['k'+i]&&place(pl))G.keepSteps('k'+i,[p]);});}
    if(g.ground&&y>12.6&&y<30)was.s1=1;if(g.ground&&y>20.4&&y<30)was.s2=1;if(was.s1&&place('clow'))G.keepSteps('s1',[...G.jetSpots.find(j=>j.id==='hole').puffs,[-6.94,12.72+60]]);if(was.s2&&place('cmid'))G.keepSteps('s2',[...G.stones.puffs,...G.stones.more]);}
  G.elemsStep(dt,time,g);for(const k of kettles)stepKettle(k,dt,time,g);stepSeeds(dt,time,g);globeStep(dt,time);manStep(dt,time);lidStep(dt,time,g);ballStep(dt,time,g);lairStep();cabStep(dt,time,g);plugStep(dt);stoneStep(dt,time);liftStep(dt,time,g);kidStep(dt,time,g);winStep(dt,time);hudStep();
  G.foeStep(dt,time,g);G.floodStep(dt,time,g);G.ribbonDraw(dt,time,g);
  // How much snow falls: none until a kettle sings.
  const n=doneN();G.snowK=damp(G.snowK||0,G.ride?.on?1:G.story?.free?.8:[0,.34,.62,1][n],.5,dt);
  // Warmth spreads from the kettle that sings here.
  const id=G.here?.def.id,cave=g.y<-20,wk=G.mural.wk.value,here=kettles.find(k=>k.place===id&&k.done);for(const k of kettles)if(k.done)k.r=Math.min(k.wake,(k.r||0)+dt*(2.4+(k.r||0)*.55));
  if(here)wk.set(here.x,here.y+1,here.r+.5,0);else wk.set(0,-99,-9,0);
  const D=G.here?.def.dim||0;U.uIn.value=damp(U.uIn.value,Math.min(1,D*1.25)*(cave?1-.85*G.wokeAt(g.x,g.y):1),2,dt);
  if(cave){for(const v of G.vents)if(rnd()<dt*9)G.soft(v.x+rnd(-v.w,v.w)*.6,v.y0+rnd(0,3),rnd(-.1,.1),v.v*rnd(.5,.8),.12,.5,rnd(1,1.8),.20,.4,.3);const c=G.crack;if(c.g){c.heat=damp(c.heat,1,.35,dt);const f=c.heat*(1+.12*Math.sin(time*2.3)+.06*Math.sin(time*7));c.g.material.opacity=.55*f;c.g2.material.opacity=.7*f;if(rnd()<dt*7*c.heat)G.spark(c.x+rnd(-.4,.3),c.y,.1,rnd(-.2,.2),rnd(.5,1.3),[2.,.7,.2],rnd(.5,1.1),.3,.6);G.glows.push({x:c.x-.2,y:c.y+.1,k:.55*f,c:0xff7a30,m:2.6,pr:1});}}
  if(w.glow)w.glow.material.opacity=.14+.05*Math.sin(time*1.7);};
})(window.W);
