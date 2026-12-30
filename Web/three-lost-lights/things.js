// What there is to do: three lost lights, the mill wheel, the moonflowers, warm air in the cave, and the great lantern.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI;
let scene,tx={};const over={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
// ---- A cut-out picture that takes the light of the place it stands in ---------------------------------------------------
// box: the part of the picture, 0..1 from its top left. The picture is centred on the mesh.
const cut=(map,box,w,h,place,order,extra={})=>{const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,box[0]+(box[2]-box[0])*uv.getX(i),1-(box[3]+(box[1]-box[3])*uv.getY(i)));
  const u={...U,...place.m,map:{value:map},map2:{value:extra.map2||map},mixk:{value:0},op:{value:1},glow:{value:0},clip:{value:extra.clip||0}};
  const m=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec2 vUv,vL;varying vec3 vWp;void main(){vUv=uv;vL=position.xy;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
    fragmentShader:G.LOOK+`uniform sampler2D map,map2;uniform float mixk,op,glow,clip;varying vec2 vUv,vL;void main(){vec4 c=texture2D(map,vUv);float lit=0.;if(mixk>.002){vec4 b=texture2D(map2,vUv);lit=mixk*smoothstep(.06,.5,dot(b.rgb-c.rgb,vec3(.5,.45,.05)));c=vec4(mix(c.rgb,b.rgb,mixk),mix(c.a,b.a,mixk));}
      if(clip>0.){float e=(vUv.x-.5)*2.;if(vUv.y>clip-.085*sqrt(max(0.,1.-e*e)))discard;}
      if(c.a<.01)discard;float k=gone(vWp.xy);vec3 a=c.rgb,o=a*mix(vec3(1.04,.98,.92),vec3(.17,.21,.42),k);o+=a*vec3(1.5,.74,.26)*lamps(vWp.xy).r*.8;
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 d=Fl[i].xy-vWp.xy;float d2=dot(d,d);o+=a*Fc[i]*Fl[i].w*1.25/(1.+d2*2.2)*smoothstep(16.,4.,d2);}
      o=mix(o,a*1.55,lit);o+=a*glow;gl_FragColor=vec4(o,c.a*op);}`}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const spr=(c,s,o,order=2.8)=>{const q=new T.Sprite(new T.SpriteMaterial({map:G.glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:o}));q.scale.setScalar(s);q.renderOrder=order;scene.add(q);return q;};
// A little light from the picture of four: 0 green, 1 gold, 2 silver, 3 seed.
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const tone=(n,v,r,low)=>G.sfx(n,v,r,low);

// ---- Building: each place brings its own things ----------------------------------------------------------------------------
const lights=G.lights=[],seeds=G.seeds=[],wheel=G.wheelNow={a:PI/4,w:0,turn:0,done:false,decks:[],lit:[0,0,0]},buds=G.budsNow=[],great=G.greatNow={lit:0,t:-1,a:0,v:0},vents=[];G.glows=[];
const place=id=>G.tiles.find(q=>q.def.id===id);
const load=async names=>{await Promise.all(names.map(async n=>{if(!tx[n])tx[n]=await G.tex(n);}));};
const inPlace=(x,y,id)=>{const p=G.places.find(p=>p.id===id);return Math.abs(y-(p.y1-7))<9&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+36,p.own[1]);};
const seedsFor=id=>{for(const [x,y] of G.seedSpots)if(inPlace(x,y,id)){const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);seeds.push({x,y,m,h,ph:x*3.1,got:0});}G.seedTotal=G.seedSpots.length;};
const lightFor=id=>{for(const s of G.lightSpots)if(s.place===id){const n=['green','gold','silver'].indexOf(s.id);lights.push({...s,n,bx:s.x,by:s.y,state:'away',m:gem(n,1.05),h:spr(s.c,3.0,.34,4.55),h2:spr(s.c,7.5,.10,4.5),t:0,hid:s.id==='gold',k:1});}};
G.thingsBuild=async(sc,id)=>{scene=sc;
  if(id==='hub'){await load(['great','great-lit','well','gems']);const p=place('hub'),g=G.great;
    const o=new T.Group();o.position.set(g.x,g.top,0);scene.add(o);const m=cut(tx.great,[0,0,1,1],g.h*tx.great.w/tx.great.h,g.h,p,1.6,{map2:tx['great-lit']});m.position.y=-g.h/2;o.add(m);great.o=o;great.m=m;
    great.h=[spr(0xffc879,3.4,0,1.7),spr(0xff9a3c,11,0,1.65),spr(0xffb45a,26,0,1.62)];
    const w=G.well,wh=w.w*tx.well.h/tx.well.w;w.h=wh;const back=cut(tx.well,[0,0,1,1],w.w,wh,p,2.3);back.position.set(w.x,w.y+wh/2-.10,0);const front=cut(tx.well,[0,0,1,1],w.w,wh,p,4.4,{clip:.985});front.position.copy(back.position);front.visible=false;w.front=front;w.top=w.y+wh*.93-.10;w.glow=spr(0xa8ff7a,2.4,.16,2.35);w.glow.position.set(w.x,w.top+.15,0);}
  if(id==='mill'){await load(['millsails','swing']);const p=place('mill'),k=G.wheel;const s=wheel.s=cut(tx.millsails,[0,0,1,1],k.R*2*1.07,k.R*2*1.07,p,1.2);s.position.set(k.x,k.y,0);
    for(let i=0;i<4;i++){const w=2.28,h=w*tx.swing.h/tx.swing.w,m=cut(tx.swing,[0,0,1,1],w,h,p,2.1);const d={m,h,x:0,y:0,px:0,py:0,sw:0,sv:0,half:1.10,drop:h*(.797-.143),kind:'wood'};d.at=x=>Math.abs(x-d.x)<d.half?d.y:null;d.span=()=>[d.x-d.half,d.x+d.half];wheel.decks.push(d);G.floaters.push(d);}
    wheel.wl=k.windows.map(([x,y])=>{const q=spr(0xffc25a,2.6,0,1.1);q.position.set(x,y,0);const d=q.dark=new T.Mesh(new T.PlaneGeometry(.80,1.12),new T.ShaderMaterial({...over,uniforms:{o:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;varying vec2 v;void main(){vec2 p=(v-.5)*vec2(.80,1.12);float r=.26,d=p.y>.14?length(p-vec2(0.,.14))-r:max(abs(p.x)-r,-p.y-.40);gl_FragColor=vec4(vec3(.012,.016,.04),smoothstep(.05,-.03,d)*o*.86);}'}));d.position.set(x,y,0);d.renderOrder=1.05;d.frustumCulled=false;scene.add(d);return q;});setWheel(0);for(const d of wheel.decks){d.px=d.x;d.py=d.y;}}
  if(id==='court'){await load(['buds']);const p=place('court');for(const [x,y,wall] of G.buds){const S=2.95,ms=[0,1,2].map(i=>{const m=cut(tx.buds,[i/3+(wall<0?1/3:0),0,i/3+(wall<0?0:1/3),1],S,S*tx.buds.h/(tx.buds.w/3),p,2.2);return m;});
      const b={x,y,wall,ms,open:0,hold:0,near:0,half:1.2,kind:'grass',S};b.gl=spr(0xd6e4ff,2.6,0,2.25);b.gl.position.set(x,y-.1,0);b.at=q=>b.open>.72&&Math.abs(q-b.x)<b.half?b.y:null;b.span=()=>[b.x-b.half,b.x+b.half];buds.push(b);G.floaters.push(b);}}
  if(id==='hollow'){const p=place('hollow');for(const v of G.vents){const m=new T.Mesh(new T.PlaneGeometry(v.w*2.6,v.y1-v.y0,1,1),new T.ShaderMaterial({uniforms:{...U,...p.m,s:{value:v.v}},transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
      fragmentShader:G.LOOK+`uniform float s;varying vec2 v;void main(){float x=(v.x-.5)*2.;x+=.12*sin(v.y*7.-uT*1.6);float e=exp(-x*x*3.)*smoothstep(1.,.55,abs(v.x-.5)*2.)*smoothstep(0.,.12,v.y)*smoothstep(1.,.55,v.y);float a=noise(vec2(x*2.6,v.y*3.2-uT*.95))*.6+noise(vec2(x*6.,v.y*7.-uT*1.7))*.4;a=smoothstep(.38,.82,a);gl_FragColor=vec4(vec3(.36,.95,.72)*e*(.05+a*.24),1.);}`}));m.position.set(v.x,(v.y0+v.y1)/2,0);m.renderOrder=2.05;m.frustumCulled=false;if(v.x!==G.shaft.x)scene.add(m);vents.push({...v,m});}}
  seedsFor(id);lightFor(id);
  const B=G.bounds.top;if(id==='court'){B.min=G.full.min;B.x0=B0.x0;hubOwn(-10.3);}if(id==='mill'){B.max=G.full.max;B.x1=B0.x1;hubOwn(undefined,20.3);}if(id==='hollow')G.wellOpen=true;};

const B0=G.bounds.far,hubOwn=(a,b)=>{const q=place('hub'),o=q.def.own;if(a!==undefined)o[0]=a;if(b!==undefined)o[1]=b;q.m.own.value.set(...o);};
// ---- Warm air ----------------------------------------------------------------------------------------------------------------
G.draft=(x,y)=>{if(y>-20)return null;for(const v of G.vents){const d=(x-v.x)/v.w;if(Math.abs(d)<1.15&&y>v.y0&&y<v.y1){const top=1-sstep(v.y1-1.6,v.y1,y);return [-d*.55,v.v*(1-.45*d*d)*top+.02];}}return null;};

// ---- The mill wheel: weight pulls a deck down, a lit bubble under it pushes it up, wind turns it all --------------------------
const setWheel=dt=>{const k=G.wheel;wheel.s.rotation.z=wheel.a;wheel.decks.forEach((d,i)=>{const a=wheel.a+i*PI/2,rx=k.x+Math.cos(a)*k.R,ry=k.y+Math.sin(a)*k.R;d.px=d.x;d.py=d.y;d.rx=rx;d.ry=ry;d.x=rx+Math.sin(d.sw)*d.drop;d.y=ry-d.drop;const c=(.5-.143)*d.h;d.m.position.set(rx+Math.sin(d.sw)*c,ry-Math.cos(d.sw)*c,0);d.m.rotation.z=d.sw;});};
const stepWheel=(dt,time,g)=>{const k=G.wheel,W=wheel;if(!W.s)return;let tq=0;
  W.decks.forEach((d,i)=>{const a=W.a+i*PI/2,c=Math.cos(a);d.ride=g.ground&&!G.trip&&Math.abs(g.y-d.y)<.30&&Math.abs(g.x-d.x)<d.half+.1;if(d.ride)tq-=c*1.0;
    for(const q of G.bubbles){if(q.dead||q.held)continue;
      if(!q.stuck&&q.on&&Math.abs(q.x-d.x)<d.half+.35&&q.y<d.y+.1&&q.y>d.y-1.25&&!(d.y-.1-q.r<-.6)){q.stuck=d;q.off=clamp(q.x-d.x,-.5,.5);q.life=Math.max(q.life,q.t+13);tone('bubble',.3,1.5);}
      if(q.stuck===d){tq+=c*2.1*q.lit;q.x=damp(q.x,d.x+q.off,12,dt);q.y=damp(q.y,d.y-.13-q.r*.92,14,dt);q.vx=q.vy=0;if(!q.on)q.stuck=null;}}});
  tq-=U.uGust.value*2.6;tq-=.24*Math.sin(4*(W.a-PI/4));
  W.w+=tq*.62*dt;W.w*=Math.exp(-.62*dt);W.w=clamp(W.w,-.85,.85);W.a+=W.w*dt;const was=W.turn;if(!W.done)W.turn+=Math.abs(W.w)*dt*(Math.abs(W.w)>.06?1:0);
  setWheel(dt);W.decks.forEach(d=>{const ax=(d.x-d.px)/Math.max(dt,.001);d.sv+=(-9*Math.sin(d.sw)-(ax-(d.ax||0))*1.4+U.uGust.value*Math.sin(time*2.3+d.x)*.9+(d.ride?(g.x-d.x)*.0:0))*dt;d.ax=ax;d.sv*=Math.exp(-1.6*dt);d.sw=clamp(d.sw+d.sv*dt,-.10,.10);
    // She goes where it goes.
    if(d.ride){g.x+=d.x-d.px;g.y=d.y;}});
  if(Math.abs(W.w)>.12){W.ck=(W.ck||0)+Math.abs(W.w)*dt;if(W.ck>.30){W.ck=0;G.foot('stone',.16,.55);}}
  // Every third of a turn wakes a window; a whole turn sets the gold light free.
  for(let i=0;i<3;i++){const need=k.need*(i+1)/3;if(was<need&&W.turn>=need){tone('star',.45,.8+i*.18);G.burst({x:k.windows[i][0],y:k.windows[i][1],z:.1},22);}W.lit[i]=damp(W.lit[i],W.turn>=need?1:.0,3,dt);W.wl[i].dark.material.uniforms.o.value=1-W.lit[i];W.wl[i].material.opacity=W.lit[i]*(.6+.08*Math.sin(time*7+i));}
  if(!W.done&&W.turn>=k.need){W.done=true;const l=lights.find(l=>l.id==='gold');if(l){l.hid=false;l.go=0;}say('gold-out');}};

// ---- Moonflowers: closed until a light is near ----------------------------------------------------------------------------------
const stepBuds=(dt,time,W)=>{for(const b of buds){let n=0;for(const q of G.bubbles)if(q.lit>.4&&!q.dead)n=Math.max(n,1-sstep(2.6,3.7,Math.hypot(q.x-b.x,(q.y-b.y)*.9)));for(const l of lights)if(l.state==='carried')n=Math.max(n,1-sstep(2.6,3.7,Math.hypot(l.m.position.x-b.x,l.m.position.y-b.y)));
    const peek=W.on>.4?1-sstep(.8,2.6,Math.hypot(W.x-b.x,W.y-b.y)):0;b.near=damp(b.near,Math.max(n,peek*.5),4,dt);
    if(n>.35){if(b.hold<=0)tone('float',.22,1.5);b.hold=7.5;}else b.hold-=dt;const to=b.hold>0?1:peek*.16;b.open=damp(b.open,to,b.hold>0?3.2:2.2,dt);if(G.woken)b.open=damp(b.open,1,2,dt);
    const o=b.open,late=b.hold>0&&b.hold<1.6?Math.sin(time*38)*.02:0,br=1+.012*Math.sin(time*1.7+b.x);b.ms[0].material.uniforms.op.value=1-sstep(.12,.34,o);b.ms[1].material.uniforms.op.value=sstep(.08,.30,o)*(1-sstep(.62,.84,o));b.ms[2].material.uniforms.op.value=sstep(.55,.80,o);
    b.ms.forEach((m,i)=>{const s=(i===2?.90+.10*sstep(.6,1,o):1)*br;m.scale.set(s,s*(i===2?.80+.20*sstep(.6,1,o):1),1);m.position.set(b.x,b.y+(.356-.5)*b.S,0);m.rotation.z=late+.015*Math.sin(time*1.1+b.y);m.material.uniforms.glow.value=b.near*.22+(i===2?.05:0);m.visible=m.material.uniforms.op.value>.01;});
    b.gl.material.opacity=.06*sstep(.5,1,o)+.10*b.near;}};

// ---- The lights and the seeds ------------------------------------------------------------------------------------------------------
let found=0,seedN=0,chain=0,chainT=0;const hud=()=>{const e=$('hud');if(!e)return;for(const l of G.lightSpots)e.querySelector('[data-l='+l.id+']').className=(lights.find(q=>q.id===l.id)?.state||'away');e.querySelector('b').textContent=seedN+' / '+G.seedTotal;};G.hud=hud;
const stepLights=(dt,time,g,p)=>{G.glows.length=0;const line=[];
  for(const l of lights){l.t+=dt;let x=l.bx,y=l.by+Math.sin(time*1.4+l.n*2)*.13,s=1;
    if(l.go!==undefined&&l.go<1&&l.to){l.go=Math.min(1,l.go+dt/1.9);const k=sstep(0,1,l.go);x=l.x+(l.to[0]-l.x)*k;y=l.y+(l.to[1]-l.y)*k+Math.sin(k*PI)*1.1;l.bx=x;l.by=y;if(G.rnd()<dt*30)G.spark(x,y,.1,G.rnd(-.4,.4),G.rnd(-.6,.2),[1.6,1.1,.4],G.rnd(.4,.8),-1,1);if(l.go>=1){l.bx=l.to[0];l.by=l.to[1];}}
    if(l.state==='away'){if(!l.hid&&l.id==='gold'&&l.go<1){}else if(!l.hid&&Math.hypot(g.x-l.bx,g.y+.95-l.by)<1.25&&!G.trip){l.state='carried';found++;l.x=x;l.y=y;tone('star',.6,.75);setTimeout(()=>tone('star',.5,1.0),170);setTimeout(()=>tone('star',.5,1.26),340);G.burst({x:l.bx,y:l.by,z:.1},36);say('got-'+l.id);if(l.place==='hollow'){G.caveWake=0;}hud();}}
    if(l.state==='carried'){line.push(l);const i=line.length,a=time*.9+i*2.1,tx_=g.x-g.face*(.15+i*.95)+Math.sin(a)*.12,ty=g.y+2.75-i*i*.13+Math.sin(a*1.3)*.12;l.x=damp(l.x,tx_,5.5-i*.8,dt);l.y=damp(l.y,ty,5.5-i*.8,dt);x=l.x;y=l.y;if(G.rnd()<dt*7)G.spark(x,y,.1,G.rnd(-.2,.2),G.rnd(-.5,.1),new T.Color(l.c).toArray().map(v=>v*1.2),G.rnd(.4,.8),-.4,1);
      const c=G.great;if(g.y>-20&&Math.hypot(g.x-c.x,(g.y-3.2)*.7)<5.6&&!G.trip){l.state='homing';G.camUp=4;l.h0=[x,y];l.go2=0;tone('float',.35,1.2);}}
    if(l.state==='homing'){l.go2=Math.min(1,l.go2+dt/1.5);const k=sstep(0,1,l.go2),c=socket(l);x=l.h0[0]+(c[0]-l.h0[0])*k;y=l.h0[1]+(c[1]-l.h0[1])*k+Math.sin(k*PI)*1.3;s=1-.55*k;for(let i=0;i<2;i++)G.spark(x+G.rnd(-.1,.1),y+G.rnd(-.1,.1),.1,G.rnd(-.3,.3),G.rnd(-.5,.2),new T.Color(l.c).toArray().map(v=>v*1.5),G.rnd(.4,.9),-.6,1);if(l.go2>=1){l.state='home';great.v+=.5;tone('star',.6,1.12);tone('wand',.4,.7);G.burst({x,y,z:.1},30);hud();const n=lights.filter(q=>q.state==='home').length;say(n<3?'home-'+n:'all');G.camUp=3.2;if(n===3){great.t=0;G.camUp=9;}}}
    if(l.state==='home'){const c=socket(l);x=c[0];y=c[1];s=.45;}
    const vis=!l.hid,pulse=1+.05*Math.sin(time*3.1+l.n);l.m.visible=l.h.visible=l.h2.visible=vis&&!(l.state==='home'&&great.lit>.9);l.m.position.set(x,y,.1);l.m.scale.setScalar(s*pulse);l.h.position.set(x,y,.1);l.h.scale.setScalar(2.5*s*pulse);{const d=.35+.65*Math.max(U.uDread.value,U.uIn.value);l.h.material.opacity=.42*d;l.h2.material.opacity=.13*d;}l.h2.position.set(x,y,.1);l.h2.scale.setScalar(7.5*s);l.m.renderOrder=l.state==='home'?1.9:4.6;l.h.renderOrder=l.state==='home'?1.85:l.state==='away'?2.7:4.55;l.h2.renderOrder=l.state==='home'?1.8:2.6;
    if(vis&&l.state!=='home')G.glows.push({x,y,k:1,c:l.c,m:2.2,pr:l.state==='carried'?2:1});}
  chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.5);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<.95||Math.hypot(p.x-x,p.y-y)<.45)){s.got=.001;seedN++;chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,G.rnd(-1,1),G.rnd(-.4,1.2),[1.2,1.0,.7],G.rnd(.3,.8),-.5,1.5);hud();if(seedN===G.seedTotal)say('seeds');}}};
const socket=l=>{const g=G.great,w=g.h*tx.great.w/tx.great.h,lx=(l.home-.5)*w,ly=-g.h*.56,c=Math.cos(great.a),s=Math.sin(great.a);return [g.x+lx*c-ly*s,g.top+lx*s+ly*c];};

// ---- The great lantern -----------------------------------------------------------------------------------------------------------------
const stepGreat=(dt,time,g)=>{const G_=great,o=G_.o;if(!o)return;const wind=(Math.sin(time*.6)*.3+Math.sin(time*1.37)*.2)*(.05+U.uGust.value*1.2);G_.v+=(-4.2*Math.sin(G_.a)+wind)*dt;G_.v*=Math.exp(-.5*dt);G_.a=clamp(G_.a+G_.v*dt,-.14,.14);o.rotation.z=G_.a;
  if(G_.t>=0){const t0=G_.t;G.homeT=G_.t>.9&&G_.t<150?1:0;G_.t+=dt;const t=G_.t;if(t>1.0){G_.lit=damp(G_.lit,1,1.1,dt);}if(t0<=1.0&&t>1.0){tone('star',.8,.5);tone('float',.7,.6);tone('wand',.6,.5);G.woken=true;for(let i=0;i<70;i++){const a=G.rnd(0,6.28),v=G.rnd(1,5);G.spark(G.great.x,G.great.y,.1,Math.cos(a)*v,Math.sin(a)*v,[2.2,1.5,.6],G.rnd(.8,2),-.5,1.4);}for(const q of G.lamps)if(q.y>-20)setTimeout(()=>G.light(q),300+Math.abs(q.x-G.great.x)*70);}
    if(t0<=5.5&&t>5.5){say('king');G.callKing(G.camNow?.()??g.x);}if(t0<=17&&t>17){say('end');}}
  const m=G_.m.material.uniforms;m.mixk.value=G_.lit*(1+.03*Math.sin(time*9));const f=G_.lit*(1+.05*Math.sin(time*7.3)+.04*Math.sin(time*13.1)),cx=G.great.x+Math.sin(G_.a)*G.great.h*.56,cy=G.great.top-Math.cos(G_.a)*G.great.h*.56;G_.h.forEach((s,i)=>{s.position.set(cx,cy,0);s.material.opacity=f*[.85,.42,.20][i];s.visible=f>.01;});
  if(f>.02)G.glows.push({x:cx,y:cy,k:f,c:0xffb45a,m:5,pr:3});};

// ---- Through the well ----------------------------------------------------------------------------------------------------------------------
G.veil=0;const trip=(dt,g,p)=>{const w=G.well;let t=G.trip;
  if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);if(w.front)w.front.visible=false;
    if(g.y>-20&&G.wellOpen&&!g.ground&&g.vy<-.5&&Math.abs(g.x-w.x)<.72&&g.y<w.top+.10&&g.y>w.top-.6&&G.tripWait<=0){G.trip=t={k:'down',t:0,vy:g.vy};g.floating=false;tone('leap',.3,.7);tone('spray',.2,.7);}
    else if(g.y<-20&&g.floating&&!(g.auto>0)&&G.tripWait<=0&&Math.abs(g.x-G.shaft.x)<1.5&&g.y>G.shaft.y-.2){G.trip=t={k:'up',t:0};}
    else return;}
  t.t+=dt;g.vx=0;
  if(t.k==='down'){w.front.visible=g.y>-20;if(!t.swap){g.x=damp(g.x,w.x,14,dt);t.vy-=24*dt;g.y+=t.vy*dt;G.veil=sstep(.10,.42,t.t);if(t.t>.52){t.swap=true;G.at(G.shaft.x,G.shaft.y+.6);g.ground=false;g.air=1;g.vy=-3;t.t=0;if(!G.seenCave){G.seenCave=true;say('cave');}}}
    else{G.veil=1-sstep(.15,.75,t.t);if(t.t>.12){G.trip=null;g.auto=5;g.floatT=6;G.tripWait=1.2;G.unveil=.8;}}}
  else{if(!t.swap){g.y+=2.6*dt;g.x=damp(g.x,G.shaft.x,4,dt);G.veil=sstep(.05,.5,t.t);if(t.t>.58){t.swap=true;g.floating=false;G.at(w.x,w.y-.9);g.ground=false;g.air=.4;t.vy=11.6;t.t=0;t.x0=w.x;t.dir=1;g.face=1;tone('leap',.35,1.1);tone('spray',.22,1);}}
    else{w.front.visible=g.y<w.top+.2&&t.vy>0;G.veil=1-sstep(.0,.35,t.t);t.vy-=24*dt;g.y+=t.vy*dt;g.vy=t.vy;if(g.y>w.top)g.x+=t.dir*3.4*dt;if(g.y<w.y&&t.vy<0){g.y=w.y+.01;g.x=w.x+t.dir*1.3;}if(t.vy<0&&g.y<w.top+.5&&Math.abs(g.x-w.x)>.95){G.trip=null;g.vx=t.dir*3.4;g.ground=false;G.tripWait=.8;G.veil=0;}}}};

// ---- Hints: a line at a time, only when it helps ---------------------------------------------------------------------------------------------
const SAY={wait:'The way ahead is still loading. One moment.',start:'The great lantern has gone dark. Its three lights are lost.',cave:'Something green is asleep down here. Warm air rises from the lake.',mill:'The mill has stopped. What could lift its arms?',court:'Moonflowers open when a light comes near.','gold-out':'The mill is turning. A gold light has slipped out!','got-green':'The green light follows you. The well leads home.','got-gold':'The gold light follows you. Take it to the great lantern.','got-silver':'The silver light follows you. Take it to the great lantern.',mill2:'Blow a bubble by the mill, then light it. A lit bubble rises.',court2:'Light a bubble at the foot of the tower and climb the flowers.',cave2:'Hold Pip’s button over the lake. Warm air will carry you.','home-1':'One light is home.','home-2':'Two lights are home.',all:'All three are home.',king:'He is coming. Let him look.',end:'The light holds. The glade is yours.',seeds:'You found every wish seed.'};
let sayT=0,said={},stuck={};const say=G.say=k=>{const e=$('say');if(!e||!SAY[k])return;if(/^(cave|mill|court|start)$/.test(k)){if(said[k])return;said[k]=1;}e.textContent=SAY[k];e.classList.add('on');document.body.classList.add('saying');sayT=k==='end'?7:5.2;G.saidNow=k;};
G.levelStep=(dt,time,g,p,W)=>{trip(dt,g,p);{const t=G.trip,q=t&&(t.k==='down'?!t.swap:t.k==='up'&&t.swap)?t.w||G.well:null;G.filmLight.cut.value.set(q?q.y+.06:-999,q?q.x:0,1.6);}   // inside a chimney or a well nothing of her shows below its foot
  if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);
  stepWheel(dt,time,g);stepBuds(dt,time,W);stepLights(dt,time,g,p);stepGreat(dt,time,g);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');document.body.classList.remove('saying');}
  if(!G.ready&&G.live&&g.y>-20&&(g.x<G.bounds.top.min+.3||g.x>G.bounds.top.max-.3)&&sayT<=0)say('wait');const id=G.here?.def.id;if(id==='mill'&&g.x>33)say('mill');if(id==='court'&&g.x<-30&&g.y<0)say('court');
  // Still puzzling after a while? A second, plainer hint.
  for(const [p,l,busy] of [['mill','gold',wheel.w*wheel.w>.01],['court','silver',buds.some(b=>b.open>.5)],['hollow','green',g.floating]]){const at=id===p&&lights.find(q=>q.id===l)?.state==='away'&&!(p==='mill'&&wheel.done);stuck[p]=at?(busy?Math.max(0,(stuck[p]||0)-dt):(stuck[p]||0)+dt):0;if(stuck[p]>38&&sayT<=0){stuck[p]=-30;say(p==='hollow'?'cave2':p+'2');}}
  // Light that has been woken. In the cave it spreads from the green light's bed; above, from the great lantern.
  const wk=G.mural.wk.value,cave=id==='hollow';if(G.caveWake!==undefined)G.caveWake=Math.min(60,G.caveWake+dt*(3+G.caveWake*.55));if(great.lit>.02)G.topWake=Math.min(90,(G.topWake??0)+dt*(3+(G.topWake??0)*.6));
  if(cave)wk.set(18.85,-36.2,G.caveWake!==undefined?G.caveWake+3.5:-9,0);else wk.set(G.great.x,G.great.y,G.topWake!==undefined?G.topWake+1:-9,0);
  U.uIn.value=cave?1-G.wokeAt(g.x,g.y):0;
  // Warm air carries specks of light.
  if(cave)for(const v of G.vents)if(G.rnd()<dt*(v.x===G.shaft.x?5:9))G.spark(v.x+G.rnd(-v.w,v.w)*.8,v.y0+G.rnd(0,(v.y1-v.y0)*.7),.1,G.rnd(-.1,.1),v.v*G.rnd(.5,.8),[.35,.95,.7],G.rnd(.7,1.5),0,.2);
  if(G.well.glow)G.well.glow.material.opacity=.13+.05*Math.sin(time*1.7);
};
})(window.W);
