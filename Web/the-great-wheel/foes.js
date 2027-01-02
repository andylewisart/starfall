// The king's creatures, and what a hit costs. None of them can be killed: each one is a little machine with rules of its own,
// and every dragon does something else to it.
(function(G){
'use strict';
/*FOE*/
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),tx=G.tx;
const foes=G.foes=[];let scene;G.foeScene=s=>scene=s;
const over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide};
// ---- Filmed creatures, kept as sheets of cut-out frames ---------------------------------------------------------------------
const actor=G.actor=(name,pl,order,o={})=>{const M=G.FOE[name],u={...U,...pl.m,map:{value:tx['foe-'+name]},mot:{value:tx['foe-'+name+'-m']||null},ka:{value:new T.Vector3()},grid:{value:new T.Vector2(M.c,M.r)},cwh:{value:new T.Vector2(M.w,M.h)},fx:{value:new T.Vector4(0,0,0,1)},emi:{value:M.emi||0},bh:{value:new T.Vector2(-999,0)},fr:{value:null},fq:{value:null},fw:{value:new T.Vector4()}};
  const m=new T.Mesh(new T.PlaneGeometry(M.w*M.u,M.h*M.u),new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec2 vUv;varying vec3 vWp;void main(){vUv=uv;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
    // fx: hot, icy, dark, how solid
    fragmentShader:G.LOOK+`uniform sampler2D map,mot,fr,fq;uniform vec4 fw;uniform vec3 ka;uniform vec2 grid,cwh;uniform vec4 fx;uniform vec2 bh;uniform float emi;varying vec2 vUv;
    vec4 cell(float i,vec2 u){float in1=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);u=clamp(u,.004,.996);vec4 c=texture2D(map,vec2((mod(i,grid.x)+u.x)/grid.x,1.-(floor(i/grid.x+.001)+1.-u.y)/grid.y),-.4);return vec4(c.rgb*c.a,c.a)*in1;}
    // Between two frames every point is on its way: both frames are moved along the motion between them and meet in the middle.
    vec2 way(){vec2 u=clamp(vUv,.02,.98);vec2 m=texture2D(mot,vec2((mod(ka.x,grid.x)+u.x)/grid.x,1.-(floor(ka.x/grid.x+.001)+1.-u.y)/grid.y)).xy;m=(m*255.-128.)/127.;m=sign(m)*m*m*60.;return abs(m.x)+abs(m.y)<.05?vec2(0.):vec2(m.x,-m.y)/cwh;}
    void main(){vec2 mv=ka.z>0.?way():vec2(0.);vec4 c=mix(cell(ka.x,vUv-mv*ka.z),cell(ka.y,vUv+mv*(1.-ka.z)),ka.z);if(bh.y>.5){bool L=vWp.x<fw.w;vec2 w=vec2((vWp.x-(L?fw.x:fw.y))/36.,1.-(fw.z-vWp.y)/14.4);float f=w.x<0.||w.x>1.||w.y<0.||w.y>1.?0.:L?textureLod(fr,w,0.).r:textureLod(fq,w,0.).r;c*=1.-smoothstep(.25,.75,f);}if(c.a<.012)discard;vec3 a=c.rgb/c.a;float l=dot(a,vec3(.3,.6,.1)),k=gone(vWp.xy);
      vec3 o=a*mix(vec3(1.10,1.0,.93),vec3(.24,.29,.52),k);o+=a*vec3(1.5,.74,.26)*lamps(vWp.xy).r*.8;
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 d=Fl[i].xy-vWp.xy;float d2=dot(d,d);o+=a*Fc[i]*Fl[i].w*1.25/(1.+d2*2.2)*smoothstep(16.,4.,d2);}
      float fire=smoothstep(.12,.55,a.r-a.b*1.2)*emi;o=mix(o,a*vec3(1.9,1.55,1.3),fire);
      o=mix(o,l*vec3(1.5,.55,.16)+vec3(.9,.22,.04)*(.25+l),fx.x*.8);o=mix(o,(l*vec3(.72,.95,1.2)+vec3(.04,.09,.14))*mix(1.,.45,k),fx.y*.72);o*=1.-fx.z*.55;gl_FragColor=vec4(o,1.)*c.a*fx.w;}`}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);
  const s=new T.Sprite(new T.SpriteMaterial({map:G.glowTex,color:0x05060a,transparent:true,depthTest:false,depthWrite:false,opacity:0}));s.renderOrder=order-.3;scene.add(s);
  return {m,u,M,s,clip:'',t:0,go(c,t=0){if(this.clip!==c){this.clip=c;this.t=t;}},
    // Time runs in frames of the film; the moment between two frames is a blend.
    pose(x,y,face,rot,dt,rate=1){const q=M.clips[this.clip];this.t+=dt*q.fps*rate;let f=this.t;if(q.pp){const p=2*(q.n-1);f=((f%p)+p)%p;if(f>q.n-1)f=p-f;}else if(q.loop)f=((f%q.n)+q.n)%q.n;else f=clamp(f,0,q.n-1);this.end=!q.loop&&!q.pp&&this.t>=q.n-1;const i=Math.floor(f)%q.n,j=q.loop?(i+1)%q.n:Math.min(q.n-1,i+1);u.ka.value.set(q.a+i,q.a+j,u.mot.value?f-Math.floor(f):sstep(.15,.85,f-Math.floor(f)));
      const ox=(M.w/2-q.ax)*M.u*face,oy=(q.ay-M.h/2)*M.u,c=Math.cos(rot),n=Math.sin(rot);m.position.set(x+ox*c-oy*n,y+ox*n+oy*c,.02);m.rotation.z=rot;m.scale.set(face,this.flip?-1:1,1);m.visible=u.fx.value.w>.01;},
    shade(x,y,g,w){const hi=Math.max(0,y-g);s.position.set(x,g+.02,0);s.scale.set(w*(1+hi*.3),w*.20,1);s.material.opacity=.62*Math.exp(-hi*.6)*u.fx.value.w;s.visible=s.material.opacity>.02;}};};
// A block of ice round a creature: something to stand on for a while.
const block=(f,w,h)=>{f.im=G.cut(tx.iceblock,[0,0,1,1],w,h,G.placeOf(f.place),2.95,{cold:1});f.im.visible=false;f.iw=w;f.ih=h;const o={kind:'ice',at:X=>f.s==='ice'&&f.t>.06&&Math.abs(X-f.x)<w*.44?f.y+f.top:null,span:()=>[f.x-w*.44,f.x+w*.44]};G.floaters.push(o);};
const iceIn=(f,life)=>{if(f.q){f.q.foe=null;G.popBubble(f.q,true);f.q=null;}f.s='ice';f.t=0;f.life=life;f.v=f.vx=0;f.hot=0;sfx('frost',.45,1.1);sfx('icefree',.3,.9);for(let i=0;i<16;i++)G.spark(f.x+rnd(-f.iw,f.iw)*.5,f.y+rnd(0,f.top),.2,rnd(-1,1),rnd(-.4,1.6),[.55,.85,1.25],rnd(.4,1),-1.5,1.5);
  const g=G.girl;if(Math.abs(g.x-f.x)<f.iw*.44&&g.y<f.y+f.top&&g.y>f.y+f.top-.9&&!g.ground){g.y=f.y+f.top;g.vy=0;}};
const iceOut=f=>{sfx('icefree',.36,rnd(.95,1.1));for(let i=0;i<18;i++)G.drop(f.x+rnd(-f.iw,f.iw)*.45,f.y+rnd(0,f.top),rnd(-1.6,1.6),rnd(-.3,2.2),rnd(.5,1.3));};
const drawIce=(f,dt)=>{if(!f.im)return;const on=f.s==='ice',left=on?f.life-f.t:0;f.ice=damp(f.ice||0,on?1:0,on?10:16,dt);f.im.visible=f.ice>.03;if(!f.im.visible)return;const warn=on&&left<2,sh=warn?Math.sin(f.t*46)*.02*(1-left/2):0;f.im.position.set(f.x+sh,f.y+f.top-f.ih/2+.03,0);f.im.scale.set(.6+.4*f.ice,.75+.25*f.ice,1);const u=f.im.material.uniforms;u.op.value=Math.min(1,f.ice*1.4);u.glow.value=.10+.6*Math.exp(-f.t*3);if(warn&&rnd()<dt*10)G.drop(f.x+rnd(-.6,.6),f.y+f.top-.2,0,-.2,.8);};

// ---- What touches her ----------------------------------------------------------------------------------------------------------
const meet=(f,hw,h,lo=0)=>{const g=G.girl;return !G.trip&&Math.abs(g.x-f.x)<hw+.24&&g.y<f.y+h&&g.y+1.45>f.y+lo;};
const onTop=(f,hw,top)=>{const g=G.girl;return !G.trip&&!g.ground&&!g.floating&&g.vy<.5&&Math.abs(g.x-f.x)<hw+.14&&g.y<=f.y+top+.05&&g.y>f.y+top-.6&&(g.py??g.y)>=f.y+top-.32;};
const spring=(f,top,v)=>{const g=G.girl;g.y=f.y+top;g.vy=v;g.bounced=.45;g.held=false;g.go=false;g.floating=false;if(G.FM){G.FM.next='hop';G.FM.s='idle';}G.buzz?.(100,.2,.4);};
// The way between two points is free of walls.
const clear=(f,g)=>!G.faceAt(f.x,g.x,f.y+.2,0,.9);
const lake=f=>{let b=null,d=14;for(const w of G.waters){if(Math.abs(w.L-f.y)>16||(w.L<-10)!==(f.y<-4.5))continue;const x=clamp(f.x,w.a+1.2,w.b-1.2),e=Math.abs(x-f.x);if(e<d){d=e;b={x,level:w.L};}}return b;};

const K={};
// ---- The brass owl: it watches with a beam of light, and dives at what it finds --------------------------------------------------
const beamMat=G.beamMat=pl=>new T.ShaderMaterial({...over,blendDst:T.OneFactor,uniforms:{...U,...pl.m,c:{value:new T.Color(1,.8,.4)},a:{value:0},bh:{value:new T.Vector2()},fr:{value:null},fq:{value:null},fw:{value:new T.Vector4()}},vertexShader:'attribute float e;varying vec2 v;varying vec3 vWp;void main(){v=vec2(uv.x,e);vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
  fragmentShader:G.LOOK+'uniform sampler2D fr,fq;uniform vec4 fw;uniform vec2 bh;uniform vec3 c;uniform float a;varying vec2 v;void main(){float s=1.-abs(v.y),d=v.x,n=.75+.35*noise(vWp.xy*1.3-vec2(uT*.3,uT*.12));float o=a*smoothstep(0.,.35,s)*(.40+.60*s)*(1.-smoothstep(.55,1.,d))*(.55+.45*exp(-d*3.))*n;if(bh.y>.5){bool L=vWp.x<fw.w;vec2 w=vec2((vWp.x-(L?fw.x:fw.y))/36.,1.-(fw.z-vWp.y)/14.4);float f=w.x<0.||w.x>1.||w.y<0.||w.y>1.?0.:L?textureLod(fr,w,0.).r:textureLod(fq,w,0.).r;o*=1.-smoothstep(.25,.75,f);}gl_FragColor=vec4(c*o,0.);}'});
// The glow of an eye, hidden by the same furniture as the beam it belongs to.
G.eyeGlow=(bm,col,s,order)=>{const b=bm.material.uniforms,m=new T.Mesh(new T.PlaneGeometry(s,s),new T.ShaderMaterial({...over,blendDst:T.OneFactor,uniforms:{fr:b.fr,fq:b.fq,fw:b.fw,bh:b.bh,c:{value:new T.Color(col)},a:{value:1}},vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv*2.-1.;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
  fragmentShader:'uniform sampler2D fr,fq;uniform vec4 fw;uniform vec2 bh;uniform vec3 c;uniform float a;varying vec2 v;varying vec3 vWp;void main(){float r=dot(v,v);if(r>1.)discard;float o=a*exp(-r*5.)*(1.-r);if(bh.y>.5){bool L=vWp.x<fw.w;vec2 w=vec2((vWp.x-(L?fw.x:fw.y))/36.,1.-(fw.z-vWp.y)/14.4);float f=w.x<0.||w.x>1.||w.y<0.||w.y>1.?0.:L?textureLod(fr,w,0.).r:textureLod(fq,w,0.).r;o*=1.-smoothstep(.25,.75,f);}gl_FragColor=vec4(c*o,0.);}'}));m.frustumCulled=false;m.renderOrder=order;m.visible=false;G.scene.add(m);return m;};
// How far light gets before it meets the ground.
const reach=G.reach=(x,y,a,L)=>{const c=Math.cos(a),s=Math.sin(a);if(s<-.02)for(const [p,q,t] of G.ground){if(t>=y||Math.abs(t-y)>12)continue;const d=(y-t)/-s,X=x+c*d;if(d<L&&X>p&&X<q)L=d;}return L;};
K.owl={make(f){const pl=G.placeOf(f.place);f.act=actor('owl',pl,3.4);f.s='fly';f.face=1;f.home=f.y;f.vx=0;f.vy=0;f.wait=1.5;f.see=0;f.rot=0;f.top=.95;f.ph=f.x;
   const g=new T.BufferGeometry(),n=10,p=[],uv=[],e=[],ix=[];for(let i=0;i<=n;i++){const k=i/n*2-1;p.push(0,0,0,0,0,0);uv.push(0,0,1,0);e.push(k,k);if(i<n)ix.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('e',new T.Float32BufferAttribute(e,1));g.setIndex(ix);
   f.beam=new T.Mesh(g,beamMat(pl));f.beam.frustumCulled=false;f.beam.renderOrder=4.2;scene.add(f.beam);f.eye=G.spr(0xffc860,1.1,0,3.45);},
 sent(f,g){f.s='dive';f.t=0;const dx=g.x+g.vx*.25-f.x,dy=g.y+.75-f.y,L=Math.hypot(dx,dy)||1;f.face=Math.sign(dx)||f.face;f.vx=dx/L*G.D.dive;f.vy=dy/L*G.D.dive;f.far=L+1.6;f.gone=0;sfx('swoop',.35,1.5);},
 step(f,dt,g,time){f.t+=dt;f.wait=Math.max(0,f.wait-dt);f.blind=Math.max(0,(f.blind||0)-dt);const S=f.s;let rate=1,want=0,rot=0;const hr=()=>{f.x+=f.vx*dt;f.y+=f.vy*dt;};
  const mid=(f.a+f.b)/2;
  if(S==='fly'){const w=.42+(f.ph%.1),tx=mid+(f.b-f.a)/2*Math.sin(time*w+f.ph)*(f.blind>0?.35:1),ty=f.home+.28*Math.sin(time*1.7+f.ph)+(f.blind>0?.5*Math.sin(time*5):0);f.vx=damp(f.vx,clamp((tx-f.x)*1.6,-2.3,2.3),3,dt);f.vy=damp(f.vy,clamp((ty-f.y)*2.2,-2.6,2.6),4,dt);hr();if(Math.abs(f.vx)>.35)f.face=Math.sign(f.vx);
    want=f.blind>0?0:1;f.ang=-PI/2+f.face*(.42+.40*Math.sin(time*.9+f.ph*2));{const hx=g.x-f.x,hy=g.y+.8-f.y,hd=Math.hypot(hx,hy),sw=Math.atan2(hx,-hy),q=want&&f.wait<=0&&!G.trip&&!(g.inv>0)&&hd<(G.D.soft?9:9.5)&&hy<-.6&&Math.abs(sw)<1.2&&!G.caved(g.x,g.y)&&!G.hideAt?.(g.x,g.y)&&reach(f.x,f.y,Math.atan2(hy,hx),hd)>=hd-.9;f.cur=damp(f.cur||0,q?(G.D.soft?.72:.92):0,q?(G.D.soft?1.0:2.0):1.6,dt);if(q)f.sw=sw;f.ang+=(-PI/2+(f.sw||0)-f.ang)*f.cur;}
    const dx=g.x-f.x,dy=g.y+.8-f.y,d=Math.hypot(dx,dy);let da=Math.atan2(dy,dx)-f.ang;da=Math.atan2(Math.sin(da),Math.cos(da));const ok=!G.trip&&want&&f.wait<=0&&!(g.inv>0)&&!G.finished&&d<9&&Math.abs(da)<.27&&!G.caved(g.x,g.y)&&reach(f.x,f.y,Math.atan2(dy,dx),d)>=d-.9;
    f.see=clamp(f.see+(ok?dt/G.D.see:-dt/1.9),0,1);if(ok&&!G.seenOwl){G.seenOwl=true;G.say('owl');}if(f.see>=1){f.s='spot';f.t=0;f.see=1;f.vx=f.vy=0;sfx('owl',.55,rnd(.95,1.05));}}
  else if(S==='spot'){want=1;const dx=g.x-f.x;f.face=Math.sign(dx)||f.face;f.ang=Math.atan2(g.y+.8-f.y,dx);f.vy=damp(f.vy,1.2,6,dt);f.vx=damp(f.vx,-f.face*.8,6,dt);hr();rate=2;if(f.t>.55)K.owl.sent(f,g);}
  else if(S==='dive'){hr();f.gone+=G.D.dive*dt;rot=clamp(f.vy*.07,-.75,.75)*f.face;rate=.35;const fl=G.floor(f.x,f.y,f.y+.3),pw=G.waters.find(w=>f.x>w.a&&f.x<w.b&&f.y>w.L-1&&f.y<w.L+9),lo=pw?Math.max(fl,pw.L):fl;if(f.gone>f.far||f.y<lo+.65||G.faceAt(f.x,f.x+f.vx*dt,f.y-.3,.5,.7)){f.s='climb';f.t=0;}}
  else if(S==='climb'){f.vx=damp(f.vx,clamp(mid-f.x,-2.5,2.5),2,dt);f.vy=damp(f.vy,3.2,3,dt);hr();rate=1.7;rot=.25*f.face;if(f.y>=f.home-.15||f.t>5){f.s='fly';f.wait=G.D.rest;f.see=0;}}
  else if(S==='bub'){const q=f.q;if(!q||q.dead){f.q=null;f.s='climb';f.t=0;f.vy=-2;}else{f.x=q.x;f.y=q.y-.05;rate=.5;rot=Math.sin(time*1.7)*.35;}}
  else if(S==='blow'){f.vx*=Math.exp(-1.3*dt);f.vy=damp(f.vy,.4,2,dt);const nx=f.x+f.vx*dt;f.x=clamp(nx,f.a-4,f.b+4);f.y+=f.vy*dt;rot=f.t*9*-Math.sign(f.vx||1)*Math.exp(-f.t*.8);rate=.3;if(f.t>1.9){f.s='climb';f.t=0;}}
  else if(S==='hot'){                                                       // too hot to think: straight for the water
    const p=f.lake,tx=p?p.x:f.x;const dx=clamp(tx-f.x,-3,3)*4,dy=Math.abs(tx-f.x)>3?2.5-Math.max(0,f.y-f.home)*3:-9;f.vx=damp(f.vx,dx,4,dt);f.vy=damp(f.vy,dy,4,dt);hr();f.face=Math.sign(f.vx)||f.face;rate=3.2;rot=Math.sin(time*30)*.12;if(rnd()<dt*30)G.soft(f.x,f.y+.4,rnd(-.4,.4),rnd(.5,1.2),.15,.6,rnd(.7,1.2),.4,.6,.2);if(rnd()<dt*30)G.spark(f.x+rnd(-.3,.3),f.y,.1,rnd(-.6,.6),rnd(.3,1.4),[2.1,.8,.2],rnd(.3,.7),-.5,1);
    if(p&&f.y<p.level-.2){f.s='sunk';f.t=0;sfx('splash',.5,.8);sfx('steam',.5,1);for(let i=0;i<26;i++){const a=rnd(-1,1);G.drop(f.x+a*.4,p.level,a*2.4,rnd(1.5,4.4),rnd(.6,1.4));}for(let i=0;i<8;i++)G.soft(f.x+rnd(-.6,.6),p.level+.2,rnd(-.4,.4),rnd(.6,1.6),.3,1,rnd(1,2),.5,.1,.3);}if(f.t>6){f.s='climb';f.t=0;}}
  else if(S==='sunk'){f.vx=f.vy=0;if(f.t>8.5){f.s='climb';f.t=0;f.blind=2;sfx('splash',.3,1.1);for(let i=0;i<14;i++)G.drop(f.x+rnd(-.5,.5),f.y+.4,rnd(-1.4,1.4),rnd(1,3),rnd(.5,1.1));}}
  else if(S==='ice'){f.vy-=18*dt;let fl=G.floor(f.x,f.y-.7,f.y-.6);const p=G.waters.find(w=>f.x>w.a&&f.x<w.b&&f.y>w.L-1.5&&f.y<w.L+9);if(p)fl=Math.max(fl,p.L-.55);const b=fl+f.ih-f.top-.03;f.y+=f.vy*dt;if(f.y<=b){if(f.vy<-3)sfx(p&&fl<p.L?'splash':'clank',.4,1);f.y=b;f.vy=0;}if(f.t>f.life){iceOut(f);f.s='climb';f.t=0;}}
  f.hot=damp(f.hot||0,S==='hot'?1:0,5,dt);
  const hid=S==='sunk';if(f.s==='fly'||f.s==='climb'||f.s==='dive'||f.s==='spot'){if(onTop(f,.5,.55)){spring(f,.55,12.4);sfx('clank',.3,1.9);f.s='climb';f.t=0;f.vy=-3.5;f.wait=4;}else if(f.s==='dive'&&meet({x:f.x,y:f.y-.45},.42,.9)){if(G.hurt(Math.sign(f.vx)||1,'owl')){f.s='climb';f.t=0;}}
    for(const q of G.bubbles)if(!q.held&&!q.dead&&!q.foe&&Math.hypot(q.x-f.x,q.y-f.y)<q.r+.6){q.foe=f;f.q=q;f.s='bub';f.t=0;q.R=1.0;q.life=q.t+8;q.up=.55;q.wob=1;q.to=null;sfx('bubble',.4,.8);G.say('bubfoe');break;}}
  f.o=damp(f.o??1,hid?0:1,8,dt);const fx=f.act.u.fx.value;fx.set(f.hot,f.ice||0,f.blind>0?.5:0,f.o);f.rot=damp(f.rot,rot,S==='blow'?40:10,dt);f.act.go('fly');f.act.pose(f.x,f.y,f.face,f.rot,f.s==='ice'?0:dt,rate);f.act.s.visible=false;drawIce(f,dt);
  // The beam.
  f.bk=damp(f.bk||0,want*(1-f.hot),want?5:12,dt);const bm=f.beam,ey=[f.x+f.face*.34,f.y+.16];bm.visible=f.bk>.02&&f.o>.5;f.eye.visible=f.blind<=0&&f.o>.5&&f.s!=='ice';f.eye.position.set(...ey,.05);f.eye.material.opacity=.5+.4*f.see;f.eye.material.color.setRGB(1,.78-.5*f.see,.38-.3*f.see);
  if(bm.visible){f.ba=f.ba===undefined?f.ang:f.ba+Math.atan2(Math.sin(f.ang-f.ba),Math.cos(f.ang-f.ba))*(1-Math.exp(-7*dt));const at=bm.geometry.attributes.position,uv=bm.geometry.attributes.uv,n=at.count/2;for(let i=0;i<n;i++){const a=f.ba+(i/(n-1)*2-1)*.25,L=reach(ey[0],ey[1],a,9);at.setXYZ(i*2,ey[0],ey[1],0);at.setXYZ(i*2+1,ey[0]+Math.cos(a)*L,ey[1]+Math.sin(a)*L,0);uv.setX(i*2+1,L/9);}at.needsUpdate=uv.needsUpdate=true;bm.material.uniforms.a.value=f.bk*(.52+.35*f.see);bm.material.uniforms.c.value.setRGB(1,.62-.44*f.see,.20-.14*f.see);
    G.glows.push({x:ey[0]+Math.cos(f.ba)*3.2,y:ey[1]+Math.sin(f.ba)*3.2,k:.35*f.bk,c:f.see>.5?0xff6030:0xffc870,m:1.6,pr:1});}},
 can:f=>['fly','spot','dive','climb','bub','blow'].includes(f.s),
 aim:{frost:f=>K.owl.can(f)&&[f.x,f.y,-1.7,()=>{f.vy=0;iceIn(f,9);G.say('iceowl');}],blaze:f=>f.s==='ice'?[f.x,f.y,.2,()=>{f.life=f.t+.1;}]:K.owl.can(f)&&[f.x,f.y,-1.5,()=>{if(f.q){f.q.foe=null;G.popBubble(f.q);f.q=null;}f.s='hot';f.t=0;f.lake=lake(f);sfx('owl',.45,1.4);G.say('hotowl');}],
  splash:f=>K.owl.can(f)&&f.s!=='bub'&&[f.x,f.y,-1.5,()=>{f.blind=11;f.see=0;if(f.s!=='fly'){f.s='climb';f.t=0;}for(let i=0;i<12;i++)G.drop(f.x+rnd(-.5,.5),f.y+.3,rnd(-1.4,1.4),rnd(.4,2),rnd(.5,1.1));sfx('steam',.25,1.4);G.say('wetowl');}],
  gold:f=>K.owl.can(f)&&f.s!=='bub'&&[f.x,f.y,-1.5,d=>{f.blind=11;f.see=0;f.wait=4;if(f.s!=='fly'){f.s='climb';f.t=0;}f.vx+=d*5;sfx('owl',.35,1.5);G.say('goldowl');}],
  lucky:f=>K.owl.can(f)&&f.s!=='bub'&&[f.x,f.y,-1.4,d=>{f.s='blow';f.t=0;f.vx=d*9;f.vy=1.5;f.see=0;}]}};

// ---- Dusk moths: they love light so much that they smother it ----------------------------------------------------------------------------
const nearFire=o=>G.fires.some(k=>k.on&&Math.hypot(o.x-k.x,o.y-k.y)<3);
K.moth={make(f){f.act=actor('moth',G.placeOf(f.place),3.5);f.s='fly';f.face=-1;f.hx=f.x;f.hy=f.y;f.vx=f.vy=0;f.ph=f.n*2.1;f.scare=0;f.top=.5;f.act.t=f.n*7;block(f,1.35,1.35);},
 step(f,dt,g,time){f.t+=dt;f.scare=Math.max(0,f.scare-dt);
  if(f.s==='ice'){f.vy-=16*dt;const fl=G.floor(f.x,f.y-.5,f.y-.4)+f.ih-f.top-.03;f.y+=f.vy*dt;if(f.y<fl){f.y=fl;f.vy=0;}if(f.t>f.life){iceOut(f);f.s='fly';f.vy=2;}}
  else{// The brightest and nearest light wins.
    let bx=f.hx,by=f.hy,bv=.12,r=1.1,who=null;const see=(x,y,w,rr,o)=>{const d=Math.hypot(x-f.x,y-f.y);if(d>17)return;const v=w/(1+d*.10);if(v>bv){bv=v;bx=x;by=y;r=rr;who=o;}};
    if(f.scare<=0){if(G.lightOn&&G.team[5])see(G.team[5].x,G.team[5].y,4.2,.9,G.team[5]);for(const q of G.bubbles)if(q.lit>.4&&!q.dead)see(q.x,q.y,3.2,q.r+.15,q);for(const k of G.fires)if(k.on&&Math.hypot(k.x-f.hx,k.y-f.hy)<11)see(k.x,k.y,2.3,.45,k);for(const l of G.lamps)if(l.post&&l.lit>.5&&Math.hypot(l.x-f.hx,l.y-f.hy)<9)see(l.pos.x,l.pos.y,.34,.8,null);}
    const a=time*(1.7+.3*f.n)+f.ph*3,tx=bx+Math.cos(a)*r,ty=by+Math.sin(a*1.31)*r*.75,far=Math.hypot(bx-f.x,by-f.y)>2.4,sp=who?(far?5.2:3.8):2.2;let ax=(tx-f.x),ay=(ty-f.y);const L=Math.hypot(ax,ay)||1;ax=ax/L*Math.min(L*2.6,sp);ay=ay/L*Math.min(L*2.6,sp);if(f.scare>0){ax=f.sx*4*Math.min(1,f.scare);ay=1.2;}
    f.vx=damp(f.vx,ax,3.2,dt);f.vy=damp(f.vy,ay+Math.sin(time*9+f.ph)*.7,3.2,dt);const d=G.draft?.(f.x,f.y);if(d){f.vx+=d[0]*dt*2;f.vy+=d[1]*dt;}f.x=G.block(f.x+f.vx*dt,f.y-.4,f.x);f.y=clamp(f.y+f.vy*dt,G.floor(f.x,f.y,f.y)+.5,f.hy+7);if(Math.abs(f.vx)>.5)f.face=Math.sign(f.vx);f.on=who&&Math.hypot(bx-f.x,by-f.y)<1.35?who:null;f.lured=!!who&&!who.fire;}
  const fx=f.act.u.fx.value;fx.y=f.ice||0;fx.x=0;f.act.go('fly');f.act.pose(f.x,f.y,f.face,clamp(f.vy*.06,-.3,.3)*f.face,f.s==='ice'?0:dt,1.1+Math.abs(f.vy)*.08);f.act.s.visible=false;drawIce(f,dt);if(rnd()<dt*2)G.spark(f.x+rnd(-.3,.3),f.y+rnd(-.3,.2),.1,rnd(-.2,.2),rnd(-.5,-.1),[.35,.4,.8],rnd(.5,1.1),-.2,1);},
 aim:{frost:f=>f.s!=='ice'&&[f.x,f.y,-.9,()=>{for(const o of foes)if(o.kind==='moth'&&o.s!=='ice'&&Math.hypot(o.x-f.x,o.y-f.y)<1.7){o.vy=0;iceIn(o,nearFire(o)?.7:5.5);}G.say('icemoth');}],
  blaze:f=>f.s!=='ice'&&[f.x,f.y,1.4,()=>{for(const o of foes)if(o.kind==='moth'&&Math.hypot(o.x-f.x,o.y-f.y)<2)o.scare=nearFire(o)?.3:1.4,o.sx=Math.sign(o.x-G.girl.x)||1;}],
  lucky:f=>f.s!=='ice'&&[f.x,f.y,-.7,d=>{for(const o of foes)if(o.kind==='moth'&&o.s!=='ice'&&Math.hypot(o.x-f.x,o.y-f.y)<3){o.scare=nearFire(o)?.5:2.6;o.sx=d;o.vx+=d*8;o.vy+=1.5;}G.say('blowmoth');}],
  splash:f=>f.s!=='ice'&&[f.x,f.y,1.2,()=>{f.scare=1.6;f.sx=Math.sign(f.x-G.girl.x)||1;f.vy=-3;}]}};

G.stepFoe=(f,dt)=>K[f.kind].step(f,dt,G.girl,G.time?.()??0);G.smallCages=[];

// ---- The ram beetle: it runs straight at whatever it sees, and cannot stop ----------------------------------------------
// Is there ground under its feet there? Nobody made of brass walks on air.
const firm=(f,x)=>G.floor(x,f.y+.1,f.y+.2)>f.y-.35;
K.beetle={make(f){f.act=actor('beetle',G.placeOf(f.place),2.9);f.s='walk';f.face=1;f.top=1.62;f.v=0;f.rest=1;f.rot=0;block(f,2.75,2.0);},
 sent(f,dir){f.face=dir||f.face;f.s='run';f.t=0;f.run=0;f.v=f.face*2;},
 step(f,dt,g,time){f.t+=dt;f.slow=Math.max(0,(f.slow||0)-dt);f.mad=Math.max(0,(f.mad||0)-dt);f.rest=Math.max(0,f.rest-dt);f.hot=damp(f.hot||0,f.mad>0?1:0,4,dt);const sl=f.slow>0?.42:1,dx=g.x-f.x;let rate=0,bob=0;
  const move=v=>{const nx=f.x+v*dt,w=G.faceAt(f.x,nx,f.y,1.02);if(w){f.x=w.x-Math.sign(v)*1.02;return w;}if(f.s!=='up'&&!firm(f,nx+Math.sign(v)*.45)){if(f.s==='run'){f.s='skid';f.t=0;}if(f.s==='walk')f.face=-Math.sign(v);f.v=0;return null;}f.x=nx;return null;};
  if(f.s==='walk'&&f.nap){f.v=0;rate=0;}else if(f.s==='walk'){const out=f.x<f.a-.1?1:f.x>f.b+.1?-1:0;if(out)f.face=out;f.v=damp(f.v,.95*f.face*sl,5,dt);if(move(f.v)||!out&&(f.face>0?f.x>=f.b:f.x<=f.a)){f.face=-f.face;f.v=0;}rate=.95*sl;
    if(f.rest<=0&&!G.trip&&!(g.inv>0)&&g.x>f.a-2&&g.x<f.b+2&&Math.abs(g.y-f.y)<1.5&&Math.abs(dx)<6.8&&!f.nap&&(dx*f.face>-.3||Math.abs(dx)<2.4)&&clear(f,g)&&!G.finished){f.face=Math.sign(dx)||f.face;f.s='wind';f.t=0;f.v=0;sfx('gears',.5,1);if(!G.seenRam){G.seenRam=true;G.say('ram');}}}
  else if(f.s==='wind'){rate=2.6;bob=Math.sin(f.t*52)*.022;f.x-=f.face*dt*.35;if(rnd()<dt*20)G.soft(f.x-f.face*.9,f.y+.1,-f.face*rnd(.5,1.6),rnd(.2,.7),.10,.42,rnd(.4,.7),.34);if(f.t>.82/sl/G.D.ram)K.beetle.sent(f);}
  else if(f.s==='run'){const top=(f.mad>0?10.5:8.6*G.D.ram)*sl;f.v=damp(f.v,f.face*top,6,dt);f.run+=Math.abs(f.v)*dt;rate=3.1*sl;if(rnd()<dt*30)G.soft(f.x-f.face*1.0,f.y+.08,-f.face*rnd(.4,1.4),rnd(.2,.9),.12,.5,rnd(.5,.9),.36);const w=move(f.v);
    if(w){const hard=Math.abs(f.v)>4;if(w.wall?.hit&&hard)w.wall.hit(f);if(hard){f.s='flip';f.t=0;f.long=f.place==='mill'?(G.D.soft?1e9:13):0;f.v=-f.face*2.6;f.mad=0;sfx(w.wall?'ram':'clank',w.wall?.8:.6,1);G.shake=.5;G.buzz?.(300,.7,.4);for(let i=0;i<14;i++)G.soft(w.x,f.y+rnd(.1,1.6),-f.face*rnd(.4,2.4),rnd(.1,1.2),.15,.7,rnd(.6,1.2),.4);if(!G.seenFlip){G.seenFlip=true;if(!w.wall)G.say('flip');}}else{f.s='walk';f.rest=1.4;f.face=-f.face;}}
    else if(f.run>(f.mad>0?13:8.5)||!(f.mad>0)&&(f.face>0?f.x>f.b+1.6:f.x<f.a-1.6)){f.s='skid';f.t=0;}}/* it guards its own patch and leaves the puzzles next door alone */
  else if(f.s==='skid'){f.v=damp(f.v,0,3.6,dt);rate=.6;move(f.v);if(rnd()<dt*26)G.soft(f.x+f.face*.8,f.y+.08,f.face*rnd(.3,1.4),rnd(.2,.7),.12,.45,.6,.34);if(Math.abs(f.v)<.35){f.s='walk';f.rest=Math.max(f.rest,1.7);}}
  else if(f.s==='flip'){f.v=damp(f.v,0,f.push>0?1.1:4,dt);f.push=Math.max(0,(f.push||0)-dt);const w=move(f.v);if(w)f.v*=-.5;rate=f.t>(f.long||5.8)-1.2?2:1;bob=0;if(f.t>(f.long||5.8)){f.s='up';f.t=0;f.vy=4.2;sfx('clank',.3,1.3);}}
  else if(f.s==='up'){f.vy-=20*dt;f.y+=f.vy*dt;if(f.y<=f.y0){f.y=f.y0;f.s='walk';f.rest=1.5;G.foot?.('stone',.5,.6);}}
  else if(f.s==='ice'){f.v=0;if(f.t>f.life){iceOut(f);f.s='walk';f.rest=1.1;}}
  const back=f.s==='flip'||f.s==='up'&&f.vy>.5;f.act.go(back?'flip':'walk');
  // Its shell is hard: jumping on it throws her up. Its horns hurt.
  if(f.s!=='ice'){if(onTop(f,1.0,back?1.05:1.45)){spring(f,back?1.05:1.45,back?10.5:12.4);sfx('clank',.34,1.5);if(back&&!f.long)f.t=Math.max(f.t,5.2);}
    else if(!back&&meet(f,.92,1.3)&&(f.s==='run'||f.s==='wind'||(g.x-f.x)*f.face>.2)&&f.s!=='skid'){if(G.hurt(Math.sign(f.s==='run'?f.v:g.x-f.x)||1,'beetle')){f.rest=G.D.soft?5:2.6;f.mad=0;if(f.s==='run'){f.s='skid';f.t=0;}else if(f.s==='wind')f.s='walk';}}}
  for(const q of G.bubbles)if(!q.held&&!q.dead&&!q.foe&&Math.abs(q.x-f.x)<1.0+q.r&&q.y-q.r<f.y+1.45&&q.y>f.y){G.popBubble(q);if(!G.seenHeavy){G.seenHeavy=true;G.say('heavy');}}
  const fx=f.act.u.fx.value;fx.x=f.hot;fx.y=f.ice||0;f.dazed=Math.max(0,(f.dazed||0)-dt);fx.z=f.slow>0||f.dazed>0?.35:0;if(f.dazed>0&&rnd()<dt*7)G.spark(f.x+f.face*rnd(.5,1.3),f.y+rnd(1.2,1.9),.2,rnd(-.3,.3),rnd(.1,.5),[1.9,1.4,.5],rnd(.4,.9),-.1,1.4);const seen=f.act;seen.pose(f.x,f.y+bob,f.face,back?Math.sin(f.t*5.2)*.10*Math.exp(-f.t*.25):0,f.s==='ice'?0:dt,rate);seen.shade(f.x,f.y,G.floor(f.x,f.y+.1,f.y+.2),2.9);drawIce(f,dt);
  if(f.s==='wind'||f.s==='run')G.glows.push({x:f.x+f.face*.95,y:f.y+.75,k:.6,c:0xffa030,m:2,pr:2});},
 aim:{frost:f=>f.s!=='ice'&&[f.x,f.y+.8,-1.7,()=>{iceIn(f,8.5);G.say('iceram');}],blaze:f=>f.s==='ice'?[f.x,f.y+.8,.2,()=>{f.life=f.t+.1;}]:[f.x,f.y+.8,-1.5,()=>{f.mad=2.6;sfx('gears',.5,1.35);if(f.s==='flip'){f.t=f.long>99?f.t:99;}else K.beetle.sent(f,f.face);G.say('hotram');}],
  splash:f=>f.s!=='ice'&&[f.x,f.y+.9,-1.3,()=>{f.slow=9;f.mad=0;if(f.s==='run'){f.s='skid';f.t=0;}for(let i=0;i<12;i++)G.drop(f.x+rnd(-1,1),f.y+1.4,rnd(-1.5,1.5),rnd(.5,2.4),rnd(.5,1.1));G.say('wetram');}],
  gold:f=>f.s!=='ice'&&f.s!=='flip'&&[f.x,f.y+.8,-1.3,()=>{f.rest=8;f.dazed=8;f.mad=0;if(f.s==='run'){f.s='skid';f.t=0;}else if(f.s==='wind')f.s='walk';sfx('gears',.35,.7);G.say('goldram');}],
  lucky:f=>f.s!=='ice'&&[f.x,f.y+.7,-1.2,d=>{if(f.s==='flip'){f.v=d*7;f.push=1.4;f.t=Math.min(f.t,3.5);}else{f.v+=d*3;if(!G.faceAt(f.x,f.x+d*.4,f.y,1.02)&&firm(f,f.x+d*.85))f.x+=d*.4;if(f.s==='run'&&Math.sign(f.v)===d)f.mad=Math.max(f.mad,.8);}}]}};
// ---- Cinders: living coals on the hearth. They hop about beside their fire. ------------------------------------------------------------------------------------
K.cinder={make(f){f.act=actor('cinder',G.placeOf(f.place),2.95);f.s='sit';f.t=-rnd(0,1);f.face=1;f.top=.74;f.vx=f.vy=0;block(f,1.35,1.35);f.g=G.spr(0xff7a28,1.8,0,2.94);G.floaters.push({kind:'stone',at:X=>f.s==='lump'&&f.t>.25&&Math.abs(X-f.x)<.5?f.y+.74:null,span:()=>[f.x-.5,f.x+.5]});},
 leap(f,tx0,T0=.62){const x=clamp(tx0,f.a,f.b);f.vx=(x-f.x)/T0;f.vy=.5*22*T0;f.face=Math.sign(f.vx)||f.face;f.s='air';f.t=0;},
 out(f,steam){f.s='lump';f.t=0;f.act.go('out',0);f.act.t=0;f.vx=0;if(steam){sfx('steam',.4,1.1);const d=G.girl.face;G.addSteam([[f.x,f.y+2.0],[f.x+d*1.25,f.y+3.5],[f.x+d*2.4,f.y+4.9]],f.y+.3,8.5,'pool');}},
 step(f,dt,g,time){const S=f.s;f.t+=dt;f.mad=Math.max(0,(f.mad||0)-dt);let hot=1,rate=1;
  if(S==='sit'){rate=f.mad>0?2:1.2;f.face=Math.sign(g.x-f.x)||f.face;const near=Math.abs(g.x-f.x)<4.5&&Math.abs(g.y-f.y)<2.5;if(f.t>(f.mad>0?.35:near?(G.D.soft?1.5:.85):2.2)&&!G.trip){const d=near?clamp(g.x+g.vx*.2-f.x,-2.2,2.2):rnd(-1.6,1.6);if(near&&!G.seenCin){G.seenCin=true;G.say('cinder');}K.cinder.leap(f,f.x+d);}}
  else if(S==='air'||S==='blow'){f.vy-=22*dt;const py=f.y;f.x=S==='air'?clamp(f.x+f.vx*dt,f.a,f.b):clamp(f.x+f.vx*dt,f.a-2,f.b+2);f.y+=f.vy*dt;const fl=Math.max(f.y0-1,G.floor(f.x,f.y,py));if(rnd()<dt*40)G.spark(f.x,f.y+.4,.1,rnd(-.3,.3),rnd(-.2,.6),[2.,.8,.2],rnd(.3,.6),.4,1);if(f.y<=fl&&f.vy<0){f.y=fl;f.s='sit';f.t=0;f.vx=0;sfx('clank',.08,2.4);}}
  else if(S==='bub'){const q=f.q;if(!q||q.dead){f.q=null;f.vx=0;f.vy=0;f.s='air';}else{f.x=q.x;f.y=q.y-.42;q.on=true;q.life=Math.max(q.life,q.t+.5);if(f.t>11)G.popBubble(q);}}
  else if(S==='lump'){hot=0;f.act.go('out');if(f.t>13){f.s='sit';f.t=0;}}
  else if(S==='ice'){hot=.25;if(f.t>f.life){iceOut(f);K.cinder.out(f);}}
  if(f.s!=='lump')f.act.go('hot');f.lit=damp(f.lit||0,hot,7,dt);const fx=f.act.u.fx.value;fx.w=1;fx.x=f.mad>0?.5:0;fx.y=f.ice||0;f.act.pose(f.x,f.y,f.face,f.s==='air'?-f.vx*.03:0,f.s==='ice'?0:dt,f.s==='lump'?1.4:rate);f.act.shade(f.x,f.y,G.floor(f.x,f.y+.1,f.y+.1),1.15);drawIce(f,dt);
  f.g.visible=f.lit>.03;f.g.position.set(f.x,f.y+.55,0);f.g.material.opacity=.42*f.lit;if(f.lit>.05)G.glows.push({x:f.x,y:f.y+.6,k:f.lit*(.85+.15*Math.sin(time*17)),c:0xff8434,m:3.4,pr:2});
  if((f.s==='air'||f.s==='sit')&&meet(f,.34,.86)){if(G.hurt(Math.sign(g.x-f.x)||1,'cinder')&&f.s==='sit')f.t=-.6;}
  if(f.s==='air'||f.s==='sit')for(const q of G.bubbles)if(!q.held&&!q.dead&&!q.foe&&!q.cargo&&Math.hypot(q.x-f.x,q.y-f.y-.4)<q.r+.5){q.foe=f;f.q=q;f.s='bub';f.t=0;q.R=.82;q.up=.35;q.on=true;q.wob=1;q.to=null;sfx('bubble',.4,1);break;}},
 can:f=>['air','sit','bub','blow'].includes(f.s),
 aim:{frost:f=>K.cinder.can(f)&&[f.x,f.y+.4,-1.5,()=>iceIn(f,6)],splash:f=>K.cinder.can(f)&&f.s!=='bub'&&[f.x,f.y+.4,-2.0,()=>{K.cinder.out(f,true);G.say('steamcin');}],blaze:f=>f.s==='lump'?[f.x,f.y+.4,-.6,()=>{f.s='sit';f.t=0;}]:K.cinder.can(f)&&f.s!=='bub'&&[f.x,f.y+.4,.6,()=>{f.mad=4;}],lucky:f=>(K.cinder.can(f)&&f.s!=='bub')&&[f.x,f.y+.4,-1.3,d=>{f.s='blow';f.t=0;f.vx=d*6;f.vy=5;}]}};

// ---- All of them ------------------------------------------------------------------------------------------------------------------------------
G.foesBuild=async(sc,id)=>{scene=sc;const L=G.foeSpots.filter(s=>s.place===id);if(!L.length)return;await G.loadTx(['iceblock',...new Set(L.flatMap(s=>['foe-'+s.kind,'foe-'+s.kind+'-m']))]);for(const s of L){const f={n:foes.length%3,...s,y0:s.y,t:0,ice:0,v:0};K[s.kind].make(f);foes.push(f);if(G.girl)K[s.kind].step(f,1/60,G.girl,0);}};
G.foeStep=(dt,time,g)=>{g.inv=G.live?Math.max(0,(g.inv||0)-dt):1;const here=G.here?.def.id,none=G.foesOff||G.ride?.on;for(const f of foes){const on=!none&&(f.place===here||Math.abs(f.y-g.y)<14&&Math.abs(f.x-g.x)<13);if(on!==f.seen){f.seen=on;for(const m of [f.act.m,f.act.s,f.im,f.beam,f.eye,f.g,f.stool,f.bird?.m])if(m&&!on)m.visible=false;}if(on)K[f.kind].step(f,dt,g,time);}};
G.foeAim=(id,g,C)=>{for(const f of foes){if(!f.seen)continue;const a=K[f.kind].aim[id]?.(f);if(a)C.push(a);}};
G.foesHome=()=>{for(const f of foes){if(f.q){f.q.foe=null;f.q=null;}if(f.kind==='beetle'){f.s='walk';f.x=clamp(f.x,f.a,f.b);f.y=f.y0;f.v=0;f.rest=2;}else if(f.kind==='owl'){f.s='fly';f.wait=3;f.see=0;f.y=f.home;}}};

// ---- What a hit costs -----------------------------------------------------------------------------------------------------------------------------
// The dragon in front takes fright and is gone for a while. No hearts, no game over: with all five gone she is back at the last lantern.
const tally=G.tally={hits:0,falls:0,lost:0,t:0};
const lose=G.lose=()=>{tally.lost++;G.trip={k:'lost',t:0};sfx('lostall',.5,1);G.say('lost-dragons');};
G.singe=(dir,x)=>{const g=G.girl;if(g.inv>0||G.trip||!G.live)return;g.inv=.9;g.stun=.22;g.vx=dir*5.2;g.vy=5.4;g.y+=.03;g.ground=false;g.air=.2;g.floating=false;g.floatT=0;g.held=false;g.cast=0;g.bounced=.3;g.red=1;if(G.FM){G.FM.next='hop';G.FM.s='idle';}sfx('steam',.4,1.7);sfx('leap',.3,.8);G.buzz?.(160,.5,.4);G.shake=.25;for(let i=0;i<12;i++)G.spark(x+rnd(-.3,.3),g.y+rnd(.2,1),.2,dir*rnd(0,2.4),rnd(.6,3),[2.,.9,.3],rnd(.3,.7),0,2.5);G.say('hotbowl');};
G.hurt=(dir,why)=>{const g=G.girl;if(G.story.ph==='free'&&why!=='coal')return G.tagHit(dir,why);const free=g.inv>0;if((free&&why!=='coal')||G.trip||G.finished)return false;g.inv=1.8;g.stun=.36;why==='coal'?tally.falls++:tally.hits++;g.vx=dir*6;g.vy=6.6;g.y+=.03;g.ground=false;g.air=.2;g.floating=false;g.floatT=0;g.auto=0;g.held=false;g.go=false;g.cast=0;g.bounced=.3;g.red=1;if(G.FM){G.FM.next='hop';G.FM.s='idle';}
  sfx('swoop',.30,1.7);sfx('leap',.35,.62);G.buzz?.(260,.7,.6);G.shake=.6;for(let i=0;i<14;i++){const a=i/14*6.28;G.spark(g.x,g.y+.9,.2,Math.cos(a)*2.6,Math.sin(a)*2.6,[2.,.9,.5],rnd(.3,.6),0,2.5);}
  let out=false;if(!free&&why!=='tidy'&&why!=='poke'){const here=[0,1,2,3,4,5].map(k=>G.team[(G.who+k)%6]).filter(p=>!(p.away>0)&&!p.post);if(here[0])G.scare(here[0],g,dir,G.D.away);if(here.length<2)out=true;else if(!G.seenHit){G.seenHit=true;G.say('hit-dragons');}}
  if(out)lose();else if(why==='coal')G.trip={k:'back',t:0,to:G.safe};return true;};
})(window.W);
