// The glade: one big mural with real depth, its own light by day and dusk, lantern light, wind, filmed water and his shadow.
(function(G){
'use strict';
const T=THREE,u=1/138,{U,clamp,sstep,damp}=G;
const X0=-13,XW=36,YT=9,YH=36*1672/4181,LOW=-3.02,TOP=-.25,WATER=-.80;Object.assign(G,{LOW,TOP,WATER,X0,XW,YT,YH});
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};G.rnd=rnd;

// ---- Where you can stand, traced from the picture ------------------------------------
G.POND=[9.42,13.42];
const pond=x=>TOP-.90*sstep(9.18,9.95,x)*(1-sstep(12.92,13.68,x));G.pond=pond;
const ledges=[[-2.36,2.75,3.20],[3.47,8.22,3.95],[3.25,7.22,1.77],[8.95,10.92,3.05],[12.03,14.13,2.48],[16.15,19.1,1.81],[18.52,20.98,3.78],[20.68,23,5.32],[-13,-10.9,2.35],[-11.45,-8.88,.77],[-9.55,-7.08,-1.0],[-6.28,-4.60,-1.49]];G.ledges=ledges;
const MAIN=-3.72,CAVE=2.35;
G.floor=(x,y,was)=>{let best=x>MAIN&&(y>-.62||x>CAVE+.4)?pond(x):LOW;for(const [a,b,t] of ledges)if(x>a-.12&&x<b+.12&&t<=was+.06&&t>best)best=t;return best;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{if(y<-1.6&&y>LOW-.3&&x<CAVE+.4)return [-14,CAVE+.5];for(const [a,b,t] of ledges)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)return [a,b];return x<G.POND[0]+.3?[MAIN,9.35]:x>G.POND[1]-.3?[13.5,24]:[0,0];};
G.block=(x,y)=>{x=clamp(x,-12.55,22.5);if(y<-.62&&x<5&&x>CAVE)x=CAVE;return x;};
G.roof=(x,y)=>x>MAIN+.1&&x<CAVE+.5&&y<-.62?-.98:99;

G.scr={value:new T.Vector2(1600,900)};
// The mural's picture, as every part of the glade sees it.
const M=G.mural={A:{value:null},Dk:{value:null},Gl:{value:null},Mk:{value:null},V0:{value:null},V1:{value:null},vk:{value:new T.Vector3(1,0,0)},wr:{value:new T.Vector4(0,0,1,1)},uH:{value:null},pool:{value:new T.Vector4(9.23,13.55,-.44,-1.62)},Lp:{value:Array.from({length:8},()=>new T.Vector4(0,-99,1,0))},Fl:{value:Array.from({length:3},()=>new T.Vector4(0,-99,.4,0))},Fc:{value:Array.from({length:3},()=>new T.Color(0))}};
const LOOK=G.LOOK=G.COMMON+G.NOISE+`
#ifdef VTX
#define TX(s,u,b) textureLod(s,u,max(b,0.))
#else
#define TX(s,u,b) texture2D(s,u,b)
#endif
uniform sampler2D A,Dk,Gl,Mk,V0,V1,uH;uniform vec3 vk;uniform vec4 wr,pool,Lp[8],Fl[3];uniform vec3 Fc[3];
  const vec4 MB=vec4(${X0.toFixed(1)},${YT.toFixed(1)},${XW.toFixed(1)},${YH.toFixed(5)});
  vec2 muv(vec2 P){return vec2((P.x-MB.x)/MB.z,1.-(MB.y-P.y)/MB.w);}
  vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
  float soft(vec2 p){return noise(p)*.62+noise(p*2.17+4.3)*.38;}
  // How much of the day is gone at a place: his shadow, the dread he brings, and slow clouds.
  float gone(vec2 P){float cl=smoothstep(.50,.80,soft(P*vec2(.085,.11)+vec2(uT*.035,uT*.008)))*.42;return 1.-(1.-clamp(uDread*.90,0.,1.))*(1.-.92*kingAt(vec3(P,0.)))*(1.-cl);}
  vec3 lamps(vec2 P){float g=0.;for(int i=0;i<7;i++){vec2 d=(P-Lp[i].xy)*vec2(1.,1.12);g+=Lp[i].w*exp(-dot(d,d)/(Lp[i].z*Lp[i].z));}return vec3(g);}
  // The picture at P in the light of this moment. sharp: 1 for the mural itself.
  vec4 look(vec2 P,vec2 uv,vec4 m,float bias){
    vec4 a=TX(A,uv,bias);vec3 lo=TX(A,uv,bias+1.7).rgb,day=a.rgb,dk=TX(Dk,uv,bias).rgb;dk*=clamp((day+.012)/(lo+.012),.55,1.7);
    if(m.r>.004){vec2 q=(uv-wr.xy)/wr.zw;
      vec2 tk=vec2((P.x-pool.x)/(pool.y-pool.x),clamp((pool.z-P.y)/(pool.z-pool.w),0.,1.));float inP=step(0.,tk.x)*step(tk.x,1.)*smoothstep(.0,.08,tk.y)*smoothstep(1.,.86,tk.y)*step(pool.w,P.y);vec4 H=texture2D(uH,tk)*inP;
      q+=vec2(H.g*.16,H.b*.22)*(.35+tk.y);vec3 v=mix(TX(V0,q,bias).rgb,TX(V1,q,bias).rgb,vk.y);v=lin(v);float gl=dot(v,vec3(.3,.6,.1));
      vec3 dv=v*clamp((TX(Dk,uv,3.).rgb+.004)/(TX(A,uv,4.).rgb+.004),0.,1.4);float hi=max(0.,H.g*2.6-H.b*1.8);v+=vec3(1.,.93,.80)*hi*.55;dv+=vec3(.35,.45,.75)*hi*.30;
      day=mix(day,v,m.r*vk.x);dk=mix(dk,dv,m.r*vk.x);}
    float k=gone(P);vec3 c=mix(day,dk,k);
    // Lantern light, as it was painted on every leaf and stone.
    vec3 gw=TX(Gl,uv,bias).rgb;c+=gw*lamps(P)*(1.05+.5*k);
    // Her star and the sparks: small lights that move. The painted depth tells which way each part faces.
    vec3 al=day/(dot(day,vec3(.3,.6,.1))+.30);vec2 e=vec2(.0022,.0052);float dx=texture2D(Mk,uv+vec2(e.x,0.)).b-texture2D(Mk,uv-vec2(e.x,0.)).b,dy=texture2D(Mk,uv+vec2(0.,e.y)).b-texture2D(Mk,uv-vec2(0.,e.y)).b;vec3 n=normalize(vec3(-dx*7.,-dy*7.,1.));
    for(int i=0;i<3;i++){if(Fl[i].w<.004)continue;vec3 l=vec3(Fl[i].xy-P,Fl[i].z);float d2=dot(l,l);c+=al*Fc[i]*Fl[i].w*max(dot(n,normalize(l)),0.)/(.30+d2*1.5)*smoothstep(16.,4.,d2);}
    return vec4(c,a.a);}`;
const LOOKV=G.LOOKV='#define VTX\n'+LOOK;
const uni=()=>({...U,...M});

G.build=async(scene,quality)=>{
  const t={};await Promise.all([['A','near'],['Dk','near-d'],['Gl','near-g'],['far','far'],['farD','far-d'],['front','front'],['sails','sails'],['lamps','lamps']].map(async([k,n])=>t[k]=await G.tex(n)));
  [t.Mk,U.uKT.value]=await Promise.all([G.tex('near-m',{linear:true}),G.tex('king',{linear:true})]);for(const k of ['A','Dk','Gl','Mk'])M[k].value=t[k];
  const wm=G.WM=JSON.parse(document.getElementById('water').textContent);M.wr.value.set(...wm.rect);
  // The water was filmed. Two copies half a loop apart take turns, so the loop never shows.
  G.vids=[];{const b=G.raw('water.mp4'),url=URL.createObjectURL(new Blob([await b],{type:'video/mp4'}));for(let i=0;i<2;i++){const v=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);
      const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;x.minFilter=x.magFilter=T.LinearFilter;x.generateMipmaps=false;M['V'+i].value=x;G.vids.push(v);}
    await Promise.all(G.vids.map(v=>new Promise(r=>{const z=setTimeout(r,6000);v.onloadeddata=()=>{clearTimeout(z);r();};v.onerror=()=>{clearTimeout(z);r();};})));}
  const DUR=()=>G.vids[0].duration||wm.dur;G.vidPlay=()=>G.vids.forEach((v,i)=>{if(v.paused){v.currentTime=i*DUR()/2;v.play().catch(()=>{});}});
  // Hidden, because Chrome slows the whole page to the pace of any film it can see.
  for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{if(!G.hold)G.vidPlay();});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!G.hold)G.vidPlay();});
  G.vidStep=()=>{const v=G.vids[0],ok=v.readyState>=2,D=DUR(),s=v.currentTime,e=Math.min(s,D-s);M.vk.value.set(ok?1:0,1-sstep(.12,.55,e),0);};
  // For recordings: put the water at an exact moment.
  G.sync=async time=>{const D=DUR();await Promise.all(G.vids.map((v,i)=>new Promise(r=>{v.pause();const at=(time+i*D/2)%D;const z=setTimeout(r,900);v.onseeked=()=>{clearTimeout(z);r();};v.currentTime=at;})));G.vids.forEach((v,i)=>{M['V'+i].value.needsUpdate=true;});G.vidStep();};

  const over={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
  const add=(m,order)=>{m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};

  // ---- The distance ------------------------------------------------------------------------
  const skyline=[[0,185],[60,195],[130,200],[230,195],[300,203],[400,205],[470,178],[540,204],[620,205],[700,190],[760,205],[850,200],[920,185],[980,185],[1040,180],[1130,152],[1180,168],[1270,128],[1350,152],[1400,120],[1450,150],[1470,150],[1480,110],[1520,95],[1560,105],[1600,66]];
  const sk=(()=>{const c=document.createElement('canvas');c.width=512;c.height=205;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,205);x.filter='blur(2.5px)';x.fillStyle='#fff';x.beginPath();x.moveTo(-9,-9);for(const [a,b] of skyline)x.lineTo(a*.32,b*.32-1);x.lineTo(530,20);x.lineTo(530,-9);x.fill();const k=new T.CanvasTexture(c);k.colorSpace=T.NoColorSpace;return k;})();
  const farU={F:{value:t.far},Fd:{value:t.farD},Sk:{value:sk},cn:{value:new T.Vector2()},...U};
  const far=add(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:farU,depthWrite:false,depthTest:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:G.NOISE+`uniform sampler2D F,Fd,Sk;uniform vec2 cn;uniform float uT,uDread,uGust;varying vec2 vUv;
    void main(){vec2 v=vUv;float s=texture2D(Sk,v).r,land=smoothstep(.72,.0,v.y);v.x+=cn.x*.030*land*land;
      vec3 d=texture2D(F,v,.35).rgb,k=texture2D(Fd,v,.2).rgb;
      // Clouds that travel and change shape: the painted sky carried along twice, each hiding the other's restart.
      if(s>.01){vec2 w=vec2(-.016,.0)*(1.+.5*noise(v*vec2(5.,9.)))+vec2(noise(v*7.+3.)-.5,(noise(v*8.+9.)-.5)*.5)*.010;w*=1.-smoothstep(.09,.0,distance(v*vec2(2.5,1.),vec2(.1925*2.5,.7375)));float a=fract(uT/46.),b=fract(uT/46.+.5),m=abs(a*2.-1.);vec2 p=v-w*(a-.5),q=v-w*(b-.5);
        p.y=min(p.y,.999);q.y=min(q.y,.999);d=mix(d,mix(texture2D(F,p,.35).rgb,texture2D(F,q,.35).rgb,m),s);k=mix(k,mix(texture2D(Fd,p,.2).rgb,texture2D(Fd,q,.2).rgb,m),s);}
      // The sun itself burns brighter than paint can.
      vec2 g=(v-vec2(.1925,.7375))*vec2(2.5,1.);float r=length(g);d+=vec3(2.4,1.55,.75)*smoothstep(.026,.014,r)+vec3(1.,.50,.18)*exp(-r*r*70.)*.55;
      // Mist that wanders through the valley.
      float mi=noise(v*vec2(9.,26.)+vec2(uT*.035,0.))*.6+noise(v*vec2(21.,48.)-vec2(uT*.05,2.))*.4;float band=smoothstep(.10,.34,v.y)*smoothstep(.72,.52,v.y);mi=smoothstep(.42,.85,mi)*band;d=mix(d,vec3(.80,.62,.62),mi*.34);k=mix(k,vec3(.16,.17,.34),mi*.30);
      vec3 c=mix(d,k,clamp(uDread,0.,1.));gl_FragColor=vec4(c,1.-s*(1.-uDread));}`})),-10);
  // The windmill's sails turn.
  const MILL=[3675/4181,1-386/1672,380/4181,380/1672];
  const sails=add(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:{map:{value:t.sails},uDread:U.uDread},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float uDread;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb*mix(vec3(.50,.46,.52),vec3(.10,.11,.24),uDread),c.a);}'})),-9);let sailA=.2;
  const DEPTH=30;
  G.lens=(cam,vh)=>{const D=cam.position.z,vw=vh*cam.aspect,R0=Math.max(.01,XW-vw),nx=clamp((cam.position.x-(X0+vw/2))/R0*2-1,-1,1),Ry=Math.max(.01,YH-vh),ny=clamp((cam.position.y-(YT-YH+vh/2))/Ry*2-1,-1,1),k=(D+DEPTH)/D;
    const W=Math.max(vw+R0*.46,(vh+.9)*2.5),H=W/2.5;farU.cn.value.set(nx,ny);const fx=cam.position.x-nx*(W-vw)/2*k,fy=cam.position.y-ny*(H-vh)/2*k;far.scale.set(W*k,H*k,1);far.position.set(fx,fy,-DEPTH);
    const shear=nx*.030*Math.pow(G.sstep(.72,0,MILL[1]),2);sails.scale.set(MILL[2]*W*k*.62,MILL[3]*H*k*.62,1);sails.position.set(fx+(MILL[0]-shear-.5)*W*k,fy+(MILL[1]-.5)*H*k,-DEPTH);sails.rotation.z=sailA;
    G.sunXY=[.5+((.1925-.5)*W-nx*(W-vw)/2)/vw,.5+((.7375-.5)*H-ny*(H-vh)/2)/vh];
    // Plants right by the lens.
    const z=4.6,q=(D-z)/D;fore.forEach(m=>{const f=m.userData;m.position.set(cam.position.x+(f.x-cam.position.x)*1,cam.position.y+f.s*(vh*q/2)+(f.s<0?f.off:-f.off)*q,z);});};
  G.sailStep=dt=>{sailA-=dt*(.30+U.uGust.value*2.6);};

  // ---- The mural, standing in relief ------------------------------------------------------------
  const RELIEF='float dep=texture2D(Mk,uv).b;';
  const near=add(new T.Mesh(new T.PlaneGeometry(XW,YH,quality<1?180:360,quality<1?72:144),new T.ShaderMaterial({...over,uniforms:uni(),
    vertexShader:LOOKV+`varying vec2 vUv,vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xy;vWp=w.xyz;float dep=texture2D(Mk,uv).b;{vec2 e=min(uv,1.-uv)*vec2(36.,14.4);w.z=clamp((dep-.80)*2.5,-1.7,.45)*smoothstep(0.,3.2,e.x)*smoothstep(0.,1.6,e.y);}gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:LOOK+`varying vec2 vUv,vP;void main(){vec2 P=vP;float s=texture2D(Mk,vUv).g;
      // The wind goes through leaves and blossom in waves; twigs hold, leaf tips dance.
      if(s>.01){float g=uGust,wv=soft(P*vec2(.42,.30)-vec2(uT*(.42+g*.9),uT*.07));vec2 o=vec2(wv-.45,(soft(P*vec2(.5,.7)+vec2(-uT*.38,7.))-.5)*.55)*(.13+g*.42);
        o+=vec2(noise(P*3.1+vec2(uT*1.5,0.))-.5,noise(P*3.4+vec2(5.,-uT*1.7))-.5)*(.030+g*.055);
        vec2 d=P-uGirl.xy-vec2(0.,.35);o.x+=sign(d.x+.001)*.10*exp(-dot(d,d)*3.)*min(1.,abs(uGirl.z)*.5);vec2 e=P-uPip.xy;o+=e*exp(-dot(e,e)*3.5)*.18;P+=o*s;}
      vec2 uv=muv(P);vec4 m=texture2D(Mk,vUv);vec4 c=look(P,uv,m,-.35);if(c.a<.004)discard;gl_FragColor=c;}`})),0);near.position.set(X0+XW/2,YT-YH/2,0);

  // ---- Lanterns ------------------------------------------------------------------------------------
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const r=i/16;q.addColorStop(r,`rgba(255,255,255,${Math.pow(1-r,2.6).toFixed(4)})`);}x.fillStyle=q;x.fillRect(0,0,128,128);return new T.CanvasTexture(c);})();G.glowTex=glowTex;
  const lamps=G.lamps=[];
  const lamp=(x,y,z,len,post,reach)=>{
    const box=post?[454,193,651,743]:[101,238,320,684],k=u*(post?.36:.36),W=(box[2]-box[0])*k,H=(box[3]-box[1])*k,o=new T.Group();o.position.set(x,y,z);scene.add(o);
    const g=new T.PlaneGeometry(W,H),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(box[0]+(box[2]-box[0])*uv.getX(i))/t.lamps.w,1-(box[3]+(box[1]-box[3])*uv.getY(i))/t.lamps.h);
    const lu={map:{value:t.lamps},lit:{value:0},...uni()},m=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:lu,vertexShader:'varying vec2 vUv,vL;varying vec3 vWp;void main(){vUv=uv;vL=position.xy;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
      fragmentShader:LOOK+`uniform sampler2D map;uniform float lit;varying vec2 vUv,vL;void main(){vec4 c=texture2D(map,vUv);if(c.a<.01)discard;float k=gone(vWp.xy),cv=inCave(vWp);k=max(k,cv*.85);float side=.75+.5*smoothstep(.15,-.2,vL.x);vec3 a=c.rgb;float gls=smoothstep(.0,.05,a.g-a.r)*smoothstep(-.02,.05,a.b-a.r+.04);vec3 o=a*mix(vec3(1.15,.98,.80)*side,vec3(.20,.22,.42),k);
        o=mix(o,vec3(1.7,.86,.26)*(.65+.9*dot(a,vec3(.33))),gls*lit);o+=a*vec3(1.1,.55,.18)*lit*.35*(1.-gls);gl_FragColor=vec4(o,c.a);}`})),cy=post?H/2:-len-H/2;m.position.y=cy;m.renderOrder=2;m.frustumCulled=false;o.add(m);
    if(!post){const r=new T.Mesh(new T.PlaneGeometry(.018,len+.05),new T.MeshBasicMaterial({color:0x2c1c10,transparent:true,depthTest:false,depthWrite:false}));r.position.y=-len/2;r.renderOrder=1;o.add(r);}
    const fy=cy+(post?H*.24:-H*.10),fw=post?.28:.34,sp=(s,c,op)=>{const q=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:0}));q.scale.set(s,s*1.1,1);q.position.set(0,fy,0);q.userData.o=op;q.renderOrder=2;o.add(q);return q;};
    const halo=[sp(fw*1.5,0xffa94e,1.0),sp(fw*.6,0xffe2a0,1.7),sp(2.6,0xff8a2e,.30),sp(6.5,0xff7a30,.10)];
    const q={o,halo,lu,L:{intensity:0},lit:0,on:false,a:rnd(-.03,.03),v:0,x,y,z,post,reach,len:len+H*.5,fy,seed:rnd(0,99),pos:new T.Vector3(x,y+fy,z),flash:0,wait:0};lamps.push(q);return q;};
  lamp(-1.02,2.86,.0,.24,false,2.3);lamp(7.38,3.62,.0,.42,false,2.2);lamp(-.15,-.93,.0,.10,false,2.7);lamp(8.30,TOP+.02,0,0,true,2.2);lamp(14.45,TOP+.02,0,0,true,2.4);lamp(20.1,3.80,0,0,true,2.8);lamp(-10.05,.79,0,0,true,2.8);
  lamps[0].on=lamps[1].on=true;lamps[0].lit=lamps[1].lit=1;
  G.light=q=>{if(q.on)return false;q.on=true;q.flash=1;q.v+=rnd(-.5,.5);return true;};
  G.lampStep=(dt,time,girl,pip)=>{lamps.forEach((q,n)=>{
      const dark=n===2?0:G.shade(q.pos.x,q.pos.y);if(q.on&&dark>.45){q.on=false;q.v+=1.1;G.puff?.(q.pos);}
      q.lit=damp(q.lit,q.on?1:0,q.on?6:9,dt);q.flash=damp(q.flash,0,2.6,dt);
      if(!q.post){const wind=(Math.sin(time*.9+q.seed)*.35+Math.sin(time*2.1+q.seed*3)*.2)*(.16+U.uGust.value*4.4);let push=0;for(const [c,r] of [[girl,.55],[pip,.6]]){const dx=q.pos.x-c.x,dy=q.pos.y-(c.y+(c===girl?1:0));if(Math.hypot(dx,dy*.7)<r)push+=(c===girl?1:.35)*(c.vx*1.5+Math.sign(dx)*1.2);}
        q.v+=(-9.8/Math.max(.45,q.len)*Math.sin(q.a)*.55+wind+push)*dt;q.v*=Math.exp(-.75*dt);q.a=clamp(q.a+q.v*dt,-1.1,1.1);q.o.rotation.z=q.a;}
      const f=q.lit*(1+.07*Math.sin(time*11+q.seed)+.05*Math.sin(time*23.7+q.seed*2)+.10*(Math.sin(time*2.3+q.seed)>.9?-1:0))*(1+q.flash*1.2),night=.45+.55*Math.max(U.uDread.value,n===2?1:0);
      q.L.intensity=17.5*f;q.lu.lit.value=f;for(const s of q.halo){const o=s.userData.o*f*(s===q.halo[2]||s===q.halo[3]?night:1);s.material.opacity=Math.min(1,o);s.material.color.setHex(s===q.halo[1]?0xfff0c0:s===q.halo[0]?0xffb35a:0xff8a2e).multiplyScalar(Math.max(1,o));}
      q.pos.set(q.x-Math.sin(q.a)*-q.fy*(q.post?0:1),q.post?q.y+q.fy:q.y+q.fy*Math.cos(q.a),q.z);M.Lp.value[n].set(q.pos.x+Math.sin(q.a)*.4,q.pos.y,q.reach,f);});};

  // ---- The pool: a small ripple tank that bends the filmed water ---------------------------------------
  const NX=128,NZ=40,h=new Float32Array(NX*NZ),hv=new Float32Array(NX*NZ),tank=new Float32Array(NX*NZ*4),[A,B]=[9.23,13.55],WZ=.36;                       // WZ: where in the pool she walks, far to near
  const ht=new T.DataTexture(tank,NX,NZ,T.RGBAFormat,T.FloatType);ht.minFilter=ht.magFilter=T.NearestFilter;const linOK=G.floatLinear!==false;if(linOK)ht.minFilter=ht.magFilter=T.LinearFilter;M.uH.value=ht;
  G.ripple=(x,z,amt,r=.16)=>{if(x<A||x>B)return;const cx=(x-A)/(B-A)*NX,cz=clamp(WZ+z*.22,.05,.95)*NZ,R=r/(B-A)*NX,Rz=R*.62;for(let j=Math.max(1,Math.floor(cz-Rz));j<Math.min(NZ-1,cz+Rz);j++)for(let i=Math.max(1,Math.floor(cx-R));i<Math.min(NX-1,cx+R);i++){const d=Math.hypot((i-cx)/R,(j-cz)/Rz);if(d<1)hv[j*NX+i]+=amt*.34*(1-d*d);}};
  let acc=0;const tick=(dt,time)=>{const c=21,g=U.uGust.value;if(rnd()<g*.5)G.ripple(rnd(A,B),rnd(-1.5,2.4),rnd(-.35,.35)*(.35+g*1.4),.14);
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=i?h[k-1]:h[k],r=i<NX-1?h[k+1]:h[k],a=j?h[k-NX]:h[k],b=j<NZ-1?h[k+NX]:h[k];hv[k]+=((l+r-2*h[k])+(a+b-2*h[k])*.8)*c*c*dt;}
    const da=Math.exp(-1.5*dt);for(let k=0;k<h.length;k++){hv[k]*=da;h[k]=(h[k]+hv[k]*dt)*.9993;}};
  G.waterStep=(dt,time)=>{acc=Math.min(acc+dt,.05);while(acc>1/120){tick(1/120,time);acc-=1/120;}
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;tank[k*4]=h[k];tank[k*4+1]=(h[i<NX-1?k+1:k]-h[i?k-1:k]);tank[k*4+2]=(h[j<NZ-1?k+NX:k]-h[j?k-NX:k]);}ht.needsUpdate=true;};
  G.waterAt=x=>{if(x<A||x>B)return WATER;const i=clamp(Math.round((x-A)/(B-A)*NX),0,NX-1);return WATER+h[Math.floor(NZ*WZ)*NX+i]*.8;};
  // The water in front of her legs: the same picture again, half clear, closing round her where she stands.
  const wet={feet:{value:new T.Vector4(0,-99,.2,0)}};G.wetU=wet;
  const front=add(new T.Mesh(new T.PlaneGeometry(B-A,1.02,64,1),new T.ShaderMaterial({...over,uniforms:{...uni(),...wet},
    vertexShader:LOOKV+`varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);float up=step(.0,position.y);w.y+=up*texture2D(uH,vec2(uv.x,${WZ.toFixed(2)})).r*.8;vP=w.xy;vWp=w.xyz;vec4 q=w;q.z=clamp((texture2D(Mk,muv(w.xy)).b-.80)*2.5,-1.7,.45);gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:LOOK+`uniform vec4 feet;varying vec2 vP;void main(){vec2 uv=muv(vP);vec4 m=texture2D(Mk,uv);vec2 tk=vec2((vP.x-pool.x)/(pool.y-pool.x),${WZ.toFixed(2)});float hh=texture2D(uH,tk).r*.8,d=${WATER.toFixed(3)}+hh-vP.y;
      vec4 c=look(vP,uv,m,-.2);float a=m.r*smoothstep(.0,.012,d)*mix(.62,.93,smoothstep(.0,.55,d));
      // A bright line and a little foam where the water meets her.
      float x=(vP.x-feet.x)/feet.z,ring=exp(-pow((length(vec2(x,(vP.y-(${WATER.toFixed(3)}+hh-.035))/.055))-1.)*2.6,2.));float fo=ring*(.45+.55*noise(vec2(vP.x*22.-uT*2.,vP.y*40.+uT*3.)))*feet.w;
      c.rgb+=mix(vec3(.85,.92,.95),vec3(.16,.22,.40),gone(vP))*fo*.75;a=max(a,fo*.8*m.r);gl_FragColor=vec4(c.rgb,a*step(.02,feet.w));}`})),5);front.position.set((A+B)/2,WATER-.50,0);G.waterFront=front;

  // ---- Grass at her feet: every blade takes its colour from the picture behind it ----------------------------
  {const spots=[],strip=(x0,x1,y,per,h=1)=>{const n=Math.round((x1-x0)*per*quality);for(let i=0;i<n;i++){const x=rnd(x0,x1);spots.push([x,typeof y==='function'?y(x):y,h]);}};
   strip(MAIN+.05,9.1,TOP,150);strip(13.66,23,TOP,150);for(const [a,b,y] of ledges)strip(a+.05,b-.05,y,130,.85);
   const N=spots.length,g=new T.InstancedBufferGeometry(),S=3,p=[],ix=[];for(let i=0;i<=S;i++){const f=i/S,w=(1-f*f)*.5;p.push(-w,f,0,w,f,0);if(i<S)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const at=new Float32Array(N*4),bt=new Float32Array(N*4);
   spots.forEach(([x,y,h],i)=>{at.set([x,y-rnd(.05,.12),0,rnd(.10,.21)*h*(rnd()<.06?1.35:1)],i*4);bt.set([rnd(.011,.024),rnd(-1.1,1.1),rnd(),rnd()],i*4);});
   g.setAttribute('at',new T.InstancedBufferAttribute(at,4));g.setAttribute('bt',new T.InstancedBufferAttribute(bt,4));g.instanceCount=N;
   const m=new T.ShaderMaterial({...over,side:T.DoubleSide,uniforms:uni(),vertexShader:LOOKV+`attribute vec4 at,bt;varying vec3 vC;varying float vA;void main(){float f=position.y,h=at.w;vec2 b=at.xy;
      float w=(noise(vec2(b.x*.55-uT*1.1,uT*.2))-.45)*(.5+uGust*2.6)+bt.y*.55;float on=smoothstep(.6,.0,abs(b.y+.08-uGirl.y)),r=abs(b.x-uGirl.x),pr=smoothstep(.42,.06,r)*on;w=mix(w,sign(b.x-uGirl.x+.0001)*1.5,pr*.8);
      {float dz=r,rg=dz-uHit.z*3.4;w+=sign(b.x-uHit.x+.0001)*uHit.w*2.1*exp(-rg*rg*9.)*exp(-uHit.z*3.2)*smoothstep(.6,.0,abs(b.y+.08-uHit.y))*exp(-dz*.5);}
      {vec2 e=b-uPip.xy;w+=smoothstep(.9,.1,abs(e.x))*smoothstep(1.2,.1,-e.y)*sign(e.x+.0001)*.8;}
      vec2 rest=vec2(b.x,b.y+f*h);vec2 q=vec2(b.x+position.x*bt.x*2.+w*f*f*h*.75,b.y+f*h*(1.-pr*.45)/(1.+abs(w)*.25*f));vWp=vec3(q,0.);
      vec2 uv=muv(rest);vec4 mm=vec4(0.);vec4 lk=look(rest,uv,mm,.5);vC=lk.rgb*(.96+.12*bt.w)*(1.+.05*f);vA=smoothstep(.0,.65,f)*smoothstep(.55,.95,textureLod(A,muv(at.xy),0.).a)*smoothstep(.3,.9,lk.a);gl_Position=projectionMatrix*viewMatrix*vec4(q,.0,1.);}`,
      fragmentShader:'varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}'});
   add(new T.Mesh(g,m),4);G.blades=N;}

  // ---- The king, seen behind the trees -------------------------------------------
  const FK=JSON.parse(document.getElementById('fking').textContent),fkT=await G.tex('fking',{aniso:4});fkT.generateMipmaps=false;fkT.minFilter=T.LinearFilter;G.FK=FK;
  const kingM=new T.ShaderMaterial({...over,uniforms:{...U,op:{value:0},fk:{value:fkT},ka:{value:new T.Vector3(0,0,0)},grid:{value:new T.Vector2(FK.c,FK.r)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D fk;uniform vec3 ka;uniform vec2 grid;uniform float op,uDread;varying vec2 vUv;
    vec4 cell(float i){vec2 u=clamp(vUv,.004,.996);return texture2D(fk,vec2((mod(i,grid.x)+u.x)/grid.x,1.-(floor(i/grid.x+.001)+1.-u.y)/grid.y));}
    void main(){vec4 a=cell(ka.x),b=cell(ka.y);float al=mix(a.a,b.a,ka.z);if(al<.01)discard;vec3 c=mix(a.rgb*a.a,b.rgb*b.a,ka.z)/al;
      float l=max(c.r,max(c.g,c.b));float vio=smoothstep(.02,.25,c.b-max(c.g,c.r*.8));vec3 o=mix(c*mix(vec3(1.2,.62,.45),vec3(.62,.44,.62),uDread)*mix(.04,.8,pow(smoothstep(.10,.95,l),1.7)),c*1.5,vio)+vec3(.006,.004,.014);gl_FragColor=vec4(o,al*op);}`});
  const king=G.king=add(new T.Mesh(new T.PlaneGeometry(1,FK.h/FK.w),kingM),-5);king.position.set(-99,8,-6);king.scale.setScalar(21*FK.sx);

  // ---- Falling leaves, fireflies, crumbs, drops -------------------------------------------
  const bits=(geo,n,frag='')=>{const m=new T.InstancedMesh(geo,new T.ShaderMaterial({...over,side:T.DoubleSide,uniforms:uni(),vertexShader:LOOKV+'varying vec3 vC;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vWp=w.xyz;vec3 n=normalize(mat3(instanceMatrix)*vec3(0.,0.,1.));float k=gone(w.xy);vec3 l=mix(vec3(1.25,1.02,.72)*(.55+.6*abs(n.y)),vec3(.18,.21,.40),k)+vec3(1.,.55,.2)*lamps(w.xy)*.7;for(int i=0;i<3;i++){vec3 d=vec3(Fl[i].xy-w.xy,Fl[i].z);l+=Fc[i]*Fl[i].w/(.4+dot(d,d)*1.5);}vC=instanceColor*l*(1.-.7*inCave(vWp));gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'}),n);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);return add(m,6);};
  const LV=52,leafG=new T.PlaneGeometry(.12,.065,2,1);{const p=leafG.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.abs(p.getX(i))*.35);}
  const leaf=bits(leafG,LV),L=[],lc=new T.Color(),d=new T.Object3D();
  for(let i=0;i<LV;i++){L.push({x:rnd(-9,18),y:rnd(0,8),z:rnd(-.4,.4),a:rnd(0,6),b:rnd(0,6),s:rnd(.7,1.35),r:rnd(1,3),rest:0});leaf.setColorAt(i,rnd()<.72?lc.setHSL(rnd(.16,.25),rnd(.6,.85),rnd(.28,.44)):lc.setHSL(rnd(.90,.96),rnd(.5,.75),rnd(.62,.74)));}
  G.leafStep=(dt,time,girl)=>{const g=U.uGust.value;L.forEach((l,i)=>{
      const inP=l.x>A&&l.x<B,y0=inP?WATER-l.z*.55:l.x<MAIN?LOW:pond(l.x);
      if(l.rest>0){l.rest-=dt;const dx=l.x-girl.x;if(Math.abs(dx)<.6&&Math.abs(girl.y-l.y)<.6&&Math.abs(girl.vx)>2||g>.5&&rnd()<g*.05){l.rest=0;l.y+=.06;l.up=rnd(1,2.2);l.vx=(girl.vx||0)*.25+rnd(-.4,.4);}else if(l.rest<=0){l.x=rnd(-8,17);l.y=rnd(6.5,9.5);l.up=0;}}
      else{l.a+=l.r*dt*(1+g*2);l.b+=l.r*.7*dt;l.up=(l.up||0)-3*dt;if(l.up<-.55)l.up=-.55;l.vx=damp(l.vx||0,Math.sin(time*.6+i)*.4+.25+g*6,1.2,dt);l.x+=l.vx*dt+Math.sin(l.a)*.35*dt;l.y+=(l.up+Math.cos(l.a*2)*.15)*dt;if(l.y<=y0+.02&&l.up<0){l.y=y0+.02;l.rest=rnd(5,18);if(inP)G.ripple(l.x,l.z*2,-.5,.12);}if(l.x>24)l.x=-12;}
      d.position.set(l.x,l.y,l.z);d.rotation.set(l.rest>0?-1.25:Math.sin(l.a)*1.2,l.b,l.rest>0?.1:Math.cos(l.a)*1.1);d.scale.setScalar(l.s*(l.rest>0?Math.min(1,l.rest):1));d.updateMatrix();leaf.setMatrixAt(i,d.matrix);});leaf.instanceMatrix.needsUpdate=true;};
  const FF=84,fp=new Float32Array(FF*3),fc=new Float32Array(FF*3),fg=new T.BufferGeometry(),fl=[];fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3));
  for(let i=0;i<FF;i++)fl.push({x:rnd(-12,22),y:rnd(.3,4),z:rnd(-2.2,2.6),vx:0,vy:0,s:rnd(0,99),mote:i%3!==0});
  const pm=new T.PointsMaterial({size:.15,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,sizeAttenuation:true}),pts=add(new T.Points(fg,pm),7);
  G.flyStep=(dt,time,cx,wand)=>{fl.forEach((f,i)=>{
      const base=f.x<MAIN?LOW:TOP;if(Math.abs(f.x-cx)>14){f.x=cx+(rnd()<.5?-1:1)*rnd(8,13);f.y=(f.x<MAIN?LOW:TOP)+rnd(.3,f.mote?6:3.6);}
      let ax=Math.sin(time*.7+f.s)*.6+Math.sin(time*1.9+f.s*2)*.4,ay=Math.cos(time*.9+f.s*1.3)*.5+(base+(f.mote?2.8:1.5)+Math.sin(f.s)*(f.mote?2.4:1.1)-f.y)*.25,k=G.shade(f.x,f.y);
      if(!f.mote){for(const q of lamps)if(q.lit>.4){const dx=q.pos.x-f.x,dy=q.pos.y-f.y,r=Math.hypot(dx,dy);if(r<3.6){const p=r>.55?1.5:-2.2;ax+=dx/r*p-dy/r*.9;ay+=dy/r*p+dx/r*.9;}}
        if(wand.on>.3){const dx=wand.x-f.x,dy=wand.y-f.y,r=Math.hypot(dx,dy);if(r<2.4&&r>.4){ax+=dx/r*1.3;ay+=dy/r*1.3;}}}
      ax+=U.uGust.value*(f.mote?7:3);f.dim=damp(f.dim??1,k>.3||U.uDread.value>.75?0:1,k>.3?8:1.2,dt);
      f.vx=damp(f.vx,ax*(f.mote?.6:1),1.6,dt);f.vy=damp(f.vy,ay*(f.mote?.6:1),1.6,dt);f.x+=f.vx*dt;f.y=Math.max(base+.12,f.y+f.vy*dt);
      fp.set([f.x,f.y,f.z],i*3);const tw=.5+.5*Math.sin(time*(1.3+f.s%1)+f.s*7),b=f.mote?(.10+.32*tw*tw)*(1-.8*U.uDread.value):(.30+.70*tw*tw)*1.7*f.dim;f.mote?fc.set([b*1.0,b*.80,b*.48],i*3):fc.set([b*1.0,b*.86,b*.25],i*3);});fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true;};
  const BN=70,bladeM=bits(new T.PlaneGeometry(.022,.11),BN),BL=Array.from({length:BN},()=>({t:0})),bo=new T.Object3D(),bc=new T.Color();let bi=0;for(let i=0;i<BN;i++)bladeM.setColorAt(i,bc.setHSL(.2,.6,.2));
  G.blade=(x,y,z,vx,vy,g)=>{const q=BL[bi=(bi+1)%BN];Object.assign(q,{x,y,z,vx,vy,t:.9+g*.5,a:g*6.3,r:(g-.5)*22,s:.5+g*.8});bladeM.setColorAt(bi,g<.25?bc.setRGB(.16,.09,.04):bc.setRGB(.30+.25*g,.42+.12*g,.05));bladeM.instanceColor.needsUpdate=true;};
  G.bladeStep=dt=>{BL.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy-=6.5*dt;const k=Math.exp(-2.2*dt);q.vx=q.vx*k+U.uGust.value*3*dt;q.vy=Math.max(-1.5,q.vy);q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.r*dt;bo.position.set(q.x,q.y,q.z);bo.rotation.set(q.a*.7,q.a,q.a*1.3);bo.scale.setScalar(q.s*Math.min(1,q.t*4));}else bo.position.set(0,-99,0);bo.updateMatrix();bladeM.setMatrixAt(i,bo.matrix);});bladeM.instanceMatrix.needsUpdate=true;};
  const PN=360,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),pg=new T.BufferGeometry(),P=Array.from({length:PN},()=>({t:0}));let pi=0;pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,4));
  add(new T.Points(pg,new T.PointsMaterial({size:.12,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending})),7);
  G.spark=(x,y,z,vx,vy,c,life,g=0,drag=0)=>{Object.assign(P[pi=(pi+1)%PN],{x,y,z,vx,vy,vz:rnd(-.5,.5),c,t:life,life,g,drag});};
  // Water thrown up: drops with weight, not sparks.
  const DN=150,drop=bits(new T.CircleGeometry(.022,7),DN),DR=Array.from({length:DN},()=>({t:0}));let di=0;for(let i=0;i<DN;i++)drop.setColorAt(i,bc.setRGB(.72,.86,.92));
  G.drop=(x,y,vx,vy,s=1)=>{Object.assign(DR[di=(di+1)%DN],{x,y,vx,vy,s,t:1.4});};
  G.dropStep=dt=>{DR.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy-=15*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const sp=Math.hypot(q.vx,q.vy);if(q.vy<0&&q.y<(q.x>A&&q.x<B?WATER-.06:pond(q.x))){q.t=0;G.ripple(q.x,rnd(-.4,.8),-.4*q.s,.09);}bo.position.set(q.x,q.y,.1);bo.rotation.set(0,0,Math.atan2(q.vy,q.vx));bo.scale.set(q.s*(1+sp*.28),q.s,1);}else bo.position.set(0,-99,0);bo.updateMatrix();drop.setMatrixAt(i,bo.matrix);});drop.instanceMatrix.needsUpdate=true;};
  G.splash=(x,power)=>{for(let i=0;i<16+power*26;i++){const a=rnd(-1,1);G.drop(x+a*.22,G.waterAt(x)+.02,a*1.9*power+rnd(-.3,.3),rnd(1.1,4.2)*power*(1-.45*Math.abs(a)),rnd(.45,1.35));}G.ripple(x,0,-3.4*power,.36);};
  G.puff=p=>{for(let i=0;i<10;i++)G.spark(p.x+rnd(-.1,.1),p.y,p.z+.1,rnd(-.2,.5),rnd(.4,1.1),[.16,.14,.2],rnd(.9,1.7),.2,1);};
  G.burst=(p,n=26)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.5,2.6);G.spark(p.x,p.y,p.z+.15,Math.cos(a)*s,Math.sin(a)*s,[1.8,1.1,.35],rnd(.4,.9),-1.6,2);}};
  G.partStep=dt=>{P.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy+=q.g*dt;if(q.drag){const k=Math.exp(-q.drag*dt);q.vx*=k;q.vy*=k;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const f=Math.max(0,q.t/q.life);pp.set([q.x,q.y,q.z],i*3);pc.set([q.c[0]*f,q.c[1]*f,q.c[2]*f,1],i*4);}else{pp[i*3+1]=-99;pc[i*4]=pc[i*4+1]=pc[i*4+2]=0;}});pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;G.dropStep(dt);};

  // ---- Out-of-focus plants right by the lens ------------------------------------------------------------------
  const fore=G.fore=[];{const F=JSON.parse(document.getElementById('front').textContent),k=30/t.front.w;
    for(const [n,x,s,off,sc] of F.put){const [x0,y0,x1,y1]=F.box[n],W=(x1-x0)*k*sc,H=(y1-y0)*k*sc,g=new T.PlaneGeometry(W,H),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(x0+(x1-x0)*uv.getX(i))/t.front.w,1-(y1+(y0-y1)*uv.getY(i))/t.front.h);g.translate(0,s<0?H/2:-H/2,0);
      const m=add(new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:{map:{value:t.front},hh:{value:H*s},...U},vertexShader:'uniform float uT,uGust,hh;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float f=p.y/hh;p.x+=(sin(uT*.8+modelMatrix[3].x)*.05+uGust*.5)*f*f*-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D map;uniform float uDread;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv,1.5);gl_FragColor=vec4(c.rgb*mix(vec3(.58,.60,.52),vec3(.07,.08,.18),uDread),c.a*.96);}'})),20);m.userData={x,s,off:-off};fore.push(m);}}
  // What light there is round her: read from the painting itself.
  G.probe=await (async()=>{const S=[72,29],get=tx=>{const c=document.createElement('canvas');c.width=S[0];c.height=S[1];const x=c.getContext('2d',{willReadFrequently:true});x.save();x.translate(0,S[1]);x.scale(1,-1);x.drawImage(tx.image,0,0,S[0],S[1]);x.restore();return x.getImageData(0,0,S[0],S[1]).data;},a=get(t.A),b=get(t.Dk);
    const at=(D,x,y,o)=>{const u=clamp((x-X0)/XW*S[0]-.5,0,S[0]-1.01),v=clamp((YT-y)/YH*S[1]-.5,0,S[1]-1.01),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;for(let c=0;c<3;c++){const q=(I,J)=>Math.pow(D[(J*S[0]+I)*4+c]/255,2.2);o[c]=(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g;}return o;};return {day:(x,y,o)=>at(a,x,y,o),dusk:(x,y,o)=>at(b,x,y,o)};})();
};

// ---- The king's flight -----------------------------------------------------------------------------
const K=G.K={t:-1,from:0,every:46,next:34,flap:0};
G.shade=(x,y)=>{const k=U.uK.value;if(k.w<.05)return 0;const a=(x-k.x)/k.z,b=(y-k.y)/k.z;return Math.abs(a)<.40&&Math.abs(b)<.30?k.w*(1-sstep(.22,.40,Math.abs(a))):0;};
G.callKing=x=>{if(K.t<0){K.t=0;K.from=x;K.cry=false;}};
G.kingStep=(dt,camX,camY)=>{const k=U.uK.value;
  if(K.t<0){K.next-=dt;if(K.next<=0)G.callKing(camX);k.w=0;U.uDread.value=damp(U.uDread.value,0,.55,dt);U.uGust.value=damp(U.uGust.value,0,.8,dt);G.king.position.x=-99;return;}
  K.t+=dt;const t=K.t,warn=2.6,cross=8.2,f=clamp((t-warn)/cross,0,1);
  U.uDread.value=damp(U.uDread.value,t<warn?.55:f<.92?1:.2,t<warn?.9:1.5,dt);U.uGust.value=damp(U.uGust.value,f>.02&&f<.85?1:t<warn?.10:.15,1.6,dt);
  const e=f<.5?f*.92:.46+(f-.5)*1.08;K.x=camX-19+38*e;K.y=damp(K.y??camY,camY+.2,2,dt);k.set(K.x,K.y+.3,17,t>warn-.4&&f<1?1:0);
  // Two hard wingbeats, then he holds them still and glides over.
  K.flap+=dt*(f>.30&&f<.62?0:5.4);let a=K.flap%6;if(f>.30&&f<.62)a=damp(a,a<1?0:a>4?6:2,3,dt),K.flap=a;const i=Math.floor(a)%6;U.uKF.value.set(i,(i+1)%6,sstep(.25,.75,a%1));
  G.king.position.set(camX-21+42*e,camY+2.9+Math.sin(t*1.3)*.25,-6);G.king.material.uniforms.op.value=1;{const n=G.FK.n;K.beat=((K.beat||0)+dt*(f>.36&&f<.60?9:21))%n;const a=Math.floor(K.beat),u=K.beat-a;G.king.material.uniforms.ka.value.set(a,(a+1)%n,u);G.king.rotation.z=-.05+Math.sin(t*.9)*.03;}
  if(f>=1){K.t=-1;K.next=K.every;}};
})(window.W);
