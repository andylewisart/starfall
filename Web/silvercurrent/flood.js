// The sea: once racing up the inside of the tower, once lying in the harbour, where she can swim and dive.
// How it looks, how fast it climbs, and what it does to her. And the ribbon of light that swings her from lantern to lantern.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),X=24,TY=G.TY;
const over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
// L: its level. v: how fast it rises. ice: how long the top is still frozen.
const OFF=-999,F=G.flood={L:OFF,v:0,k:0,ice:0,fz:0,ph:'calm',t:0,kids:0,push:0};let scene,mesh,u,vids=[],vf=0;
const UP=2.7,FILM=13.2,TW=14,TH=TW*704/1280,TU=TH*.205;                    // the film shows this much above the water line, and this much in all. T: the same film in the harbour
G.floodBuild=async sc=>{scene=sc;G.foeScene(sc);
  u={...U,...G.mural,fA:{value:null},fB:{value:null},fk:{value:new T.Vector4(0,0,0,0)},fl:{value:new T.Vector4(OFF,0,0,0)},tall:{value:16}};
  mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
    // fk: film on show, place in its loop, frozen, how much of it is left.  fl: level, how wild
    fragmentShader:G.LOOK+`uniform sampler2D fA,fB;uniform vec4 fk,fl;
    float crest(float x){return (sin(x*.55+uT*1.3)*.10+sin(x*1.3-uT*2.1)*.06+sin(x*2.9+uT*3.7)*.025)*(1.-fk.z)*(.6+fl.y);}
    void main(){vec2 P=vWp.xy;float h=crest(P.x),d=fl.x+h-P.y;                       // d: how deep under the surface
      vec2 q=vec2((P.x+${(X/2).toFixed(1)})/${X.toFixed(1)},(${(FILM-UP).toFixed(1)}-d)/${FILM.toFixed(1)});float deep=smoothstep(.16,.0,q.y);q.y=max(q.y,.012);
      vec3 c;if(fk.x>.01){float n=noise(P*vec2(.7,.9)+3.)*.24,t=fk.y,w=1.-smoothstep(n+.01,n+.15,t)+smoothstep(n+.51,n+.65,t);c=mix(texture2D(fA,q).rgb,texture2D(fB,q).rgb,clamp(w,0.,1.));c=mix(vec3(.04,.42,.42),c,fk.x);}else c=vec3(.04,.42,.42)*(1.-.5*smoothstep(0.,6.,d))+vec3(.5)*exp(-pow((d-.1)*4.,2.));
      float lum=max(c.r,max(c.g,c.b)),in1=smoothstep(-.12,.16,d),a=mix(smoothstep(.10,.46,lum)*smoothstep(${UP.toFixed(1)},${(UP-.7).toFixed(1)},-d),mix(.86,.985,smoothstep(.2,3.5,d)),in1);
      c=lin(c);c=mix(c,vec3(.004,.045,.055),deep*in1);
      float k=gone(P);vec3 o=c*mix(vec3(1.10,1.05,1.),vec3(.34,.42,.66),k);o+=c*vec3(1.5,.80,.34)*lamps(P)*.8;
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 e=Fl[i].xy-P;float r=dot(e,e);o+=c*Fc[i]*Fl[i].w*.9/(1.+r*1.6)*smoothstep(16.,4.,r);}
      // Frozen: pale, still, and a bright edge on top.
      float fr=fk.z*smoothstep(1.5,.0,d)*in1;o=mix(o,(dot(c,vec3(.3,.6,.1))*vec3(.8,1.1,1.35)+vec3(.05,.12,.17))*mix(1.,.5,k),fr*.8);
      a*=fk.w;gl_FragColor=vec4(o*a,a);}`}));
  mesh.frustumCulled=false;mesh.renderOrder=4.86;mesh.visible=false;scene.add(mesh);
  if(G.hasFlood){const url=URL.createObjectURL(new Blob([await G.raw('tide.mp4')],{type:'video/mp4'}));for(let i=0;i<2;i++){const v=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);
    const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;x.minFilter=x.magFilter=T.LinearFilter;x.generateMipmaps=false;x.wrapS=T.RepeatWrapping;u[i?'fB':'fA'].value=x;vids.push(v);}F.vids=vids;}
  harbourBuild(sc);};
const film=dt=>{if(!vids.length)return;const [a,b]=vids,on=(mesh.visible&&F.fz<.6||seaSeen())&&!G.hold;if(!on){for(const v of vids)if(!v.paused)v.pause();if(!mesh.visible&&!seaSeen())vf=0;if(!G.hold)return;}
  const D=a.duration||5,p=(a.currentTime/D)%1;if(on&&a.paused){a.play().catch(()=>{});b.currentTime=((p+.5)%1)*D;b.play().catch(()=>{});}
  if(a.readyState>=2&&b.readyState>=2)vf=Math.min(1,vf+dt*4);u.fk.value.x=vf;u.fk.value.y=p;if(G.hold||a.seeking||b.seeking||b.paused)return;const e=(((b.currentTime/D-p)%1)+1)%1-.5;if(Math.abs(e)>.06){if(p>.5&&p<.54)b.currentTime=((p+.5)%1)*D;}else{const r=Math.abs(e)<.01?1:Math.round((1-clamp(e*3,-.08,.08))*50)/50;if(b.playbackRate!==r)b.playbackRate=r;}};
G.floodSync=async t=>{for(const [i,v] of vids.entries()){v.pause();await new Promise(r=>{const z=setTimeout(r,900);v.onseeked=()=>{clearTimeout(z);r();};v.currentTime=(t+i*(v.duration||5)/2)%(v.duration||5);});u[i?'fB':'fA'].value.needsUpdate=true;}vf=1;};

// ---- The harbour when the sea is in ---------------------------------------------------------------------------------------------------------------------
// The same film, laid side by side from the quay to the cliff. Each piece is hidden near its edges by another one, so no seam is ever seen.
const sea=G.sea,LOW=G.TOP-1.6;sea.L=LOW;sea.to=0;let hms=[],hu;const seaSeen=()=>hms.some(m=>m.visible);const swell=(x,t)=>Math.sin(x*.55+t*1.1)*.07+Math.sin(x*1.3-t*1.7)*.04;
G.waterOf=(x,y)=>y<-4.2&&y>-20?G.waters.find(w=>x>w.a&&x<w.b&&y<w.L+1.6):undefined;G.seaAt=(x,y)=>{const w=G.waterOf(x,y);if(w)return w.L;return sea.k>.5&&y>-4.2&&y<30&&sea.at(x)?sea.L:null;};
const harbourBuild=sc=>{hu={...U,...G.mural,fA:u.fA,fB:u.fB,fk:u.fk,fl:{value:new T.Vector4(LOW,0,0,0)}};
  const piece=(a,b,cave)=>{const uu={...hu,ab:{value:new T.Vector2(a,b)},cv:{value:cave?1:0},...(cave?{fl:{value:new T.Vector4(-99,0,0,0)}}:{})},hm=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:uu,vertexShader:'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
    fragmentShader:G.LOOK+`uniform sampler2D fA,fB;uniform vec4 fk,fl;uniform vec2 ab;uniform float cv;
    void main(){vec2 P=vWp.xy;float h=(sin(P.x*.55+uT*1.1)*.07+sin(P.x*1.3-uT*1.7)*.04)*(1.-.68*cv),d=fl.x+h-P.y;if(d<-.9)discard;
      float v=clamp((${(TH-TU).toFixed(3)}-d)/${TH.toFixed(3)},.012,.99),x=P.x/${TW.toFixed(1)}*(1.+.5*cv);vec3 c=vec3(.05,.52,.50);
      if(fk.x>.01){float t=fk.y,n=noise(P*vec2(.7,.9)+3.)*.24,w=clamp(1.-smoothstep(n+.01,n+.15,t)+smoothstep(n+.51,n+.65,t),0.,1.);
        float e=fract(x),s=smoothstep(.06,.30,min(e,1.-e)+(noise(P*vec2(.9,.8)+9.)-.5)*.10);vec2 q=vec2(x,v),r=vec2(-x*1.0+.37,v);
        vec3 a=mix(texture2D(fA,q).rgb,texture2D(fB,q).rgb,w),b=mix(texture2D(fB,r).rgb,texture2D(fA,r).rgb,w);c=mix(c,mix(b,a,s),fk.x);}
      float lum=max(c.r,max(c.g,c.b)),in1=smoothstep(-.10,.10,d),glint=smoothstep(.62,.98,lum);
      // Clear water: what lies in it is seen through it, greener the deeper it is.
      float al=mix(smoothstep(.20,.55,lum)*smoothstep(-.8,-.05,d),mix(.32,.58,smoothstep(0.,3.2,d))+glint*.30,in1);
      c=lin(c);float k=gone(P);vec3 o=c*mix(vec3(1.08,1.02,.98),vec3(.34,.42,.66),k)+c*vec3(1.5,.80,.34)*lamps(P)*.5;
      // In the caves the water holds the light of the crystals.
      if(cv<.5)al*=smoothstep(-1.0,.05,P.y-(${G.TOP.toFixed(2)}));
      if(cv>.5){o=dot(c,vec3(.3,.6,.1))*mix(vec3(.10,.95,1.15)*1.25,vec3(.04,.34,.62)*.9,smoothstep(.1,2.8,d))+vec3(.002,.035,.070)*smoothstep(0.,3.,d);o+=vec3(.25,1.1,1.25)*exp(-pow(d*9.,2.))*.35;al=mix(al,mix(.70,.93,smoothstep(0.,2.6,d)),in1);}
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 e=Fl[i].xy-P;float r=dot(e,e);o+=c*Fc[i]*Fl[i].w*.6/(1.+r*1.6)*smoothstep(16.,4.,r);}
      al*=smoothstep(ab.x,ab.x+.10+.42*cv,P.x)*smoothstep(ab.y,ab.y-.10-.42*cv,P.x);gl_FragColor=vec4(o*al,al);}`}));
  hm.frustumCulled=false;hm.renderOrder=4.86;hm.visible=false;sc.add(hm);hm.userData={a,b,cave,u:uu};hms.push(hm);
    if(!cave){const bm=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:uu,vertexShader:hm.material.vertexShader,fragmentShader:G.LOOK+`uniform vec4 fl;uniform vec2 ab;void main(){vec2 P=vWp.xy;float h=sin(P.x*.55+uT*1.1)*.07+sin(P.x*1.3-uT*1.7)*.04,d=fl.x+h-.16-P.y;float a=smoothstep(0.,.35,d)*smoothstep(-1.2,-.1,P.y-(${G.TOP.toFixed(2)}))*smoothstep(ab.x-.3,ab.x+.3,P.x)*smoothstep(ab.y+.3,ab.y-.3,P.x);vec3 c=mix(vec3(.05,.30,.34),vec3(.012,.085,.13),smoothstep(0.,3.4,d))*(.86+.28*noise(P*vec2(.35,1.1)+vec2(uT*.12,0.)));c+=vec3(.05,.16,.15)*pow(max(0.,noise(vec2(P.x*.9-P.y*.5+uT*.16,2.))-.52)*2.,1.5)*smoothstep(3.2,0.,d);gl_FragColor=vec4(c*a,a);}`}));bm.frustumCulled=false;bm.renderOrder=-.5;bm.visible=false;sc.add(bm);hm.userData.back=bm;}
    // Who swims is drawn in front of the water, with only a thin veil of it over them: the children must never lose sight of her.
    const tm=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:uu,vertexShader:hm.material.vertexShader,fragmentShader:G.LOOK+`uniform vec4 fl;uniform vec2 ab;uniform float cv;void main(){vec2 P=vWp.xy;float h=(sin(P.x*.55+uT*1.1)*.07+sin(P.x*1.3-uT*1.7)*.04)*(1.-.68*cv),d=fl.x+h-P.y;float a=smoothstep(-.02,.30,d)*mix(.17,.27,smoothstep(0.,3.2,d))*smoothstep(ab.x,ab.x+.10+.42*cv,P.x)*smoothstep(ab.y,ab.y-.10-.42*cv,P.x);if(cv<.5)a*=smoothstep(-1.0,.05,P.y-(${G.TOP.toFixed(2)}));vec3 c=mix(vec3(.010,.215,.215),vec3(.010,.10,.20),max(gone(P),cv*.6));gl_FragColor=vec4(c*a,a);}`}));tm.frustumCulled=false;tm.renderOrder=4.95;tm.visible=false;sc.add(tm);hm.userData.veil=tm;};for(const [a,b] of sea.show||sea.parts)piece(a,b);for(const w of G.waters)piece(w.a,w.b,w);};
// to: 0 out, 1 in. It takes a few seconds to come and go.
G.tide=(to,now)=>{sea.to=to;if(now){sea.k=to;}else{sfx('waterrise',to?.7:.4,to?.9:.7);sfx('spray',.4,.8);}};
const wet=(x,y)=>{const s=G.seaAt(x,y);return s!==null&&y<s-.1;};G.inWater=wet;
const harbourStep=(dt,time,g)=>{const gm=G.girlFilm?.o;if(gm){gm.userData.ord??=gm.renderOrder;gm.renderOrder=wet(g.x,g.y)?4.9:gm.userData.ord;}const was=sea.k;sea.k=sea.to>sea.k?Math.min(1,sea.k+dt/5.5):Math.max(0,sea.k-dt/5.5);const e=sea.k*sea.k*(3-2*sea.k);sea.L=LOW+(sea.y-LOW)*e;sea.in=sea.k>.5;sea.moving=sea.k!==sea.to;sea.v=(sea.k-was)/Math.max(dt,.001);
  const on=sea.k>.01&&G.part(g.y,g.x)===1,cx=G.cam.position.x,cy=G.cam.position.y;for(const m of hms){const q=m.userData,near=q.a<cx+13&&q.b>cx-13;if(q.cave){const L=q.cave.L;m.visible=near&&g.y>-20&&g.y<30&&cy-7<L;if(m.visible){const top=L+1,lo=q.cave.lo-.6;m.scale.set(q.b-q.a,top-lo,1);m.position.set((q.a+q.b)/2,(top+lo)/2,0);q.u.fl.value.set(L,0,0,0);}q.veil.visible=m.visible;if(m.visible){q.veil.scale.copy(m.scale);q.veil.position.copy(m.position);}continue;}m.visible=on&&near;if(q.back)q.back.visible=m.visible;q.veil.visible=m.visible;if(m.visible){const top=sea.L+1;m.scale.set(q.b-q.a,top+4.5,1);m.position.set((q.a+q.b)/2,(top-4.5)/2,0);if(q.back){q.back.scale.copy(m.scale);q.back.position.copy(m.position);}q.veil.scale.copy(m.scale);q.veil.position.copy(m.position);}}
  if(on){hu.fl.value.set(sea.L,0,0,0);const S=sea.parts.reduce((a,b)=>Math.max(a[0]-g.x,g.x-a[1])<Math.max(b[0]-g.x,g.x-b[1])?a:b);
    const at=clamp(g.x,S[0],S[1]),near=Math.exp(-Math.abs(g.x-at)/6);G.loopVol.sea=.34*near*sea.k;
    // Foam where it meets the quay and the cliff, and a sparkle on the crests.
    if(rnd()<dt*(sea.moving?26:5)){const x=rnd()<.5?S[0]+rnd(.05,.5):S[1]-rnd(.05,.5);G.drop(x,sea.L+.05,rnd(-.6,.6),rnd(.6,2.1),rnd(.4,.9));}if(rnd()<dt*6){const x=clamp(g.x+rnd(-9,9),S[0],S[1]);G.spark(x,sea.L+swell(x,time)+.05,.1,0,rnd(.05,.2),[1.5,1.35,1.0],rnd(.3,.7),0,1);}}
  else G.loopVol.sea=0;};
G.swell=swell;
// She swims. Left and right as always; down and she dives, up or the jump button and she rises; at the surface a jump takes her right out of the water.
const blub=(x,y,n)=>{for(let i=0;i<n;i++)G.spark(x+rnd(-.12,.12),y+rnd(-.1,.1),.1,rnd(-.2,.2),rnd(.7,1.6),[.75,1.05,1.05],rnd(.5,1.2),1.2,.6);};
G.swimSea=(g,want,dt,c)=>{const s=G.seaAt(g.x,g.y);if(s===null||!g.inSea&&(g.y>s-.45||g.vy>3)||g.rib){if(g.inSea){g.inSea=false;g.lean=0;}return false;}
  const time=G.time?.()??0,cv=g.y<-4.2,top=s+swell(g.x,time)*(cv?.32:1)-1.02,f0=G.floor(g.x,g.y,g.y+.02);
  if(!g.inSea){g.inSea=true;const v=Math.max(0,-g.vy);g.vy*=.45;g.floating=false;g.flail=0;if(v>1.5){const k=clamp(v/10,.25,1);sfx('splash',.42*k,rnd(.9,1.05));sfx('spray',.25*k,1);for(let i=0;i<30*k;i++){const a=rnd(-1,1);G.drop(g.x+a*.5,s+.05,a*rnd(1,3.4),rnd(1.5,5)*(1-.4*Math.abs(a)),rnd(.5,1.3));}blub(g.x,g.y+.6,Math.round(14*k));}}
  // Shallow enough to stand in.
  if(f0>s-.62&&g.y<=f0+.06&&g.vy<=.5&&!c.down){g.inSea=false;g.lean=0;g.y=f0;g.ground=true;g.vy=0;return false;}
  const under=g.y<top-.35;g.dive=under;if(c.cast&&!under&&G.ribbon(g)){g.inSea=false;g.lean=0;return true;}
  if(c.jump&&!under){g.inSea=false;g.lean=0;g.swim=0;g.vy=cv?13.4:12.1;g.ground=false;g.air=.12;g.held=true;g.spent=false;g.bounced=.25;if(G.FM){G.FM.next=Math.abs(g.vx)>1.6?'leap':'hop';G.FM.s='idle';}sfx('splash',.34,1.1);for(let i=0;i<16;i++){const a=rnd(-1,1);G.drop(g.x+a*.4,s+.05,a*2.4,rnd(1,4),rnd(.5,1.2));}g.y=Math.max(g.y,top)+.02;return true;}
  const sp=under?4.7:4.0;g.vx=damp(g.vx,want*sp,4.2,dt);if(want)g.face=Math.sign(want);
  let to;if(c.down)to=-4.2;else if(c.up)to=under?4.8:(top-g.y)*6;else to=under?.85:(top-g.y)*6;g.vy=damp(g.vy,to,c.down||c.up?4.6:under?2.2:9,dt);
  const ox=g.x,oy=g.y;g.x=G.block(g.x+g.vx*dt,g.y,g.x);if(Math.abs(g.x-ox)<Math.abs(g.vx*dt)*.5)g.vx*=.4;g.y+=g.vy*dt;const rf=G.roof(g.x,g.y);if(g.y+1.5>rf&&g.vy>0){g.y=Math.min(oy,rf-1.5);g.vy=0;}
  // The bottom, and whatever she could stand on, holds her from above.
  const fl=G.floor(g.x,g.y,oy);if(g.y<fl){g.y=fl;g.vy=Math.max(0,g.vy);}if(G.block(g.x,g.y,g.x)!==g.x)g.x=G.block(g.x,g.y,ox);
  if(!under&&!c.down&&g.y>top)g.y=damp(g.y,top,6,dt);
  const v=Math.hypot(g.vx,g.vy),a=under||c.down?clamp(Math.atan2(Math.abs(g.vx),g.vy+(under?.3:1.6)),0,2.5)*sstep(.6,3,v):.42*Math.min(1,Math.abs(g.vx)/4);g.lean=damp(g.lean||0,-a,6,dt);
  g.swim=.12;g.ground=true;g.air=0;g.coyote=0;g.buf=0;g.held=false;g.floatT=G.D.float;g.still=v<.3&&!under?g.still+dt:0;g.spent=false;g.fear=0;
  g.blub=(g.blub||0)-dt;if(under&&g.blub<=0){g.blub=rnd(.25,.7);blub(g.x+g.face*.2,g.y+1.1,3);if(rnd()<.4)sfx('bubble',.10,rnd(1.2,1.6));}
  if(!under&&Math.abs(g.vx)>1&&rnd()<dt*22)G.drop(g.x+g.face*.5,s+.08,g.vx*.4+rnd(-.5,.5),rnd(.5,1.7),rnd(.4,.9));return true;};

// ---- Ice on top of it: Frost can hold it back for a few breaths ------------------------------------------------------------------------------------------
const floes=[];const floeAt={kind:'ice',at:x=>F.ice>0?F.L+.12:null,span:()=>[-12,12]};G.floaters.push(floeAt);
G.freezeFlood=()=>{F.ice=3.6;F.v=0;sfx('icebridge',.6,.9);sfx('frost',.5,.9);G.shake=.3;const g=G.girl;if(!floes.length)for(let i=0;i<9;i++){const m=G.cut(G.tx.slab,[0,0,1,1],3.5,rnd(.42,.60),G.here,4.9,{cold:1});floes.push({m,x:-11.6+i*2.9+rnd(-.2,.2),r:rnd(-.03,.03),d:0});}
  for(const f of floes){f.d=Math.abs(f.x-g.x)*.045;f.m.visible=true;}for(let i=0;i<40;i++)G.spark(g.x+rnd(-7,7),F.L+rnd(-.1,.3),.2,rnd(-1,1),rnd(.2,2),[.55,.85,1.25],rnd(.4,1),-1.5,1.5);G.say('holdsea');};
const thaw=()=>{sfx('icefree',.6,.7);sfx('snap',.3,1.3);G.shake=.35;for(const f of floes){f.m.visible=false;for(let i=0;i<5;i++)G.drop(f.x+rnd(-1.4,1.4),F.L+.1,rnd(-1.5,1.5),rnd(1,4),rnd(.6,1.5));}};
const iceStep=(dt,time)=>{const was=F.ice;F.ice=Math.max(0,F.ice-dt);F.fz=damp(F.fz,F.ice>0?1:0,F.ice>0?9:14,dt);if(was>0&&F.ice<=0)thaw();if(F.ice<=0)return;const warn=F.ice<1.2;for(const [i,f] of floes.entries()){f.d-=dt;const k=sstep(.05,-.18,f.d);f.m.scale.set(.5+.5*k,k,1);f.m.position.set(f.x+(warn?Math.sin(time*50+i)*.02:0),F.L-.12+(warn?Math.sin(time*31+i*2)*.02:0),0);f.m.rotation.z=f.r+(warn?Math.sin(time*9+i)*.02:0);f.m.material.uniforms.op.value=k;}if(warn&&rnd()<dt*30)G.drop(rnd(-10,10),F.L+.1,rnd(-.6,.6),rnd(.6,2),rnd(.5,1.1));};

// ---- How it climbs -----------------------------------------------------------------------------------------------------------------------------------------
// It never gives up and never quite wins: slow when it is at her heels, quick when she is far ahead. After every wash it takes a breath.
const pace=()=>{const g=G.girl,y=g.y-TY,gap=g.y-F.L,D=G.D,base=D.pace*(y<14?.9:y<26?1:1.12)*(1-.10*Math.min(4,F.kids));let v=base;if(gap>4.6)v=base*(1+(gap-4.6)*D.far);else if(gap<2.2)v=base*D.near;else if(gap<4)v=base*(D.near+.24);if(gap>5.4)v=Math.max(v,Math.min(6,(gap-5.4)*1.7+Math.max(0,g.vy)*.4));return Math.min(v,6);};
G.floodStart=y=>{F.fly=null;F.tub=0;F.ph='climb';F.t=0;F.L=y??TY-6;F.v=0;F.step=G.girl.y;};G.floodEnd=()=>{F.ph='fade';};G.floodOff=()=>{F.ph='calm';F.L=OFF;F.k=0;};
// The sea has her: it throws her up, and one dragon takes fright.
// In the gentle adventure nobody stays stuck: the second time it catches her at the same foothold, Pip carries her to the next one.
const carry=g=>{const q=G.climb?.find(q=>q[1]>(F.step??g.y)+.9);if(!q)return false;F.fly={x0:g.x,y0:g.y,x1:q[0],y1:q[1],t:0,d:.9+Math.hypot(q[0]-g.x,q[1]-g.y)*.13};F.tub=0;F.push=2.2;g.rib=null;g.vx=g.vy=0;g.inv=F.fly.d+1.5;G.say('wash');sfx('float',.6,1);sfx('bubble',.4,.8);return true;};
const flyStep=(dt,g)=>{const f=F.fly;f.t+=dt;const k=Math.min(1,f.t/f.d),e=k*k*(3-2*k);g.x=f.x0+(f.x1-f.x0)*e;g.y=f.y0+(f.y1-f.y0)*sstep(0,.86,k)+Math.sin(k*Math.PI)*.9;g.vx=(f.x1-f.x0)/f.d*.6;g.vy=0;g.face=Math.sign(f.x1-f.x0)||g.face;g.auto=.3;g.floatT=9;g.ground=false;g.air=Math.max(.3,g.air);const p=G.pip;if(p&&!(p.away>0)){p.x=damp(p.x,g.x-g.face*.25,9,dt);p.y=damp(p.y,g.y+2.05,9,dt);}if(rnd()<dt*30)G.spark(g.x+rnd(-.6,.6),g.y+rnd(0,1.6),.1,rnd(-.4,.4),rnd(-.6,.2),[1.6,.8,1.3],rnd(.5,1),-.3,1);if(k>=1){F.fly=null;g.auto=0;g.floating=false;g.y=f.y1+.05;g.vy=-.5;}};
const wash=g=>{G.tally.hits++;if(G.D.soft){F.tub=(F.tub||0)+1;if(F.tub>1&&carry(g))return;}g.rib=null;g.inv=1.7;g.stun=0;g.vy=9.6;F.back=Math.max(2.4,F.L-(F.step??0)+1.5);g.y=Math.max(g.y,F.L+.05);g.ground=false;g.air=.2;g.floating=false;g.held=false;g.go=false;g.cast=0;g.flail=3;g.swim=0;for(const l of G.lamps)l.used=l.last=0;g.bounced=.5;g.spent=false;g.red=.8;if(G.FM){G.FM.next='hop';G.FM.s='idle';}
  sfx('splash',.6,.8);sfx('spray',.5,.9);sfx('leap',.3,.62);G.buzz?.(320,.8,.6);G.shake=.6;for(let i=0;i<46;i++){const a=rnd(-1,1);G.spark(g.x+a*.5,F.L+.1,.1,a*rnd(1,4.5),rnd(2,7)*(1-.4*Math.abs(a)),[.55,1.15,1.15],rnd(.5,1.1),-3,1);}for(let i=0;i<9;i++)G.soft(g.x+rnd(-.8,.8),F.L+rnd(0,.5),rnd(-1.6,1.6),rnd(.6,2.4),.3,1.1,rnd(.6,1.1),.45);
  F.push=1.1;const w=G.wantNow?.()??-1,free=G.team.filter(p=>!p.post&&!(p.away>0));const p=free.filter(p=>p.i!==w).sort((a,b)=>(a.i===G.who)-(b.i===G.who))[0]||free[0];
  if(!p){G.lose();return;}G.scare(p,g,g.face,G.D.away);const left=free.filter(q=>q!==p);if(p.i===G.who&&left.length)G.choose(left[0].i,true);if(!left.length)G.say('last');else if(!F.said){F.said=true;G.say('wash');}};
const plop=g=>{const k=clamp((g.sink||0)/8,.3,1);sfx('splash',.45*k,.8);sfx('spray',.3*k,.9);for(let i=0;i<26*k;i++){const a=rnd(-1,1);G.spark(g.x+a*.5,F.L+.1,.1,a*rnd(1,3.4),rnd(1.5,5)*(1-.4*Math.abs(a)),[.55,1.15,1.15],rnd(.4,.9),-5,1);}};
const bursts=G.burstsAt||[];
G.floodStep=(dt,time,g)=>{F.t+=dt;iceStep(dt,time);const ph=F.ph;G.rush=ph==='climb';
  if(F.fly){if(ph!=='climb'||G.trip){F.fly=null;g.auto=0;}else flyStep(dt,g);}
  if(ph==='climb'&&!G.trip){const gap=g.y-F.L;if(g.ground&&G.ground.some(([a,b,t])=>Math.abs(t-g.y)<.05&&g.x>a-.2&&g.x<b+.2)){if(g.y>(F.step??-999)+.5){F.tub=0;G.story&&(G.story.quiet=0);}F.step=g.y;}F.push=Math.max(0,F.push-dt);const to=F.ice>0?0:F.t<2.6?.42:F.push>0?.15:pace();F.v=damp(F.v,to,F.ice>0?20:2.2,dt);F.L+=F.v*dt;if(F.back>0){const d=Math.min(F.back,(4+F.back*3)*dt);F.back-=d;F.L=Math.max(TY-7,F.L-d);}
    if(gap<2.4&&rnd()<dt*24)G.spark(g.x+rnd(-3,3),F.L+.1,.1,rnd(-1,1),rnd(1.5,4.5),[.5,1.1,1.1],rnd(.4,.9),-1,1);
    // In the water: it carries her, and she can jump out of it.
    if(g.y<F.L-.35&&F.ice<=0&&!g.rib&&!F.fly){if(g.inv>0){if(g.vy<=0){if(!(g.swim>0)){g.sink=-g.vy;plop(g);}g.swim=.12;g.flail=0;g.sink=(g.sink||0)*Math.exp(-7*dt);g.y=damp(g.y-g.sink*dt,F.L-1.02+.07*Math.sin(time*3.1),7,dt);g.vy=0;g.ground=true;g.air=0;}}else wash(g);}}
  if(ph==='climb')F.k=damp(F.k,1,1.6,dt);if(ph==='fade'){F.k=damp(F.k,0,.7,dt);F.L-=dt*1.4;if(F.k<.02)G.floodOff();}
  if(F.L>OFF&&F.k>.2){if(rnd()<dt*30)G.spark(rnd(-11,11),F.L+rnd(-.3,.5),.1,rnd(-.8,.8),rnd(.6,2.6),rnd()<.3?[1.2,1.4,1.4]:[.4,.95,1.0],rnd(.6,1.4),-.4,.8);if(rnd()<dt*10)G.soft(rnd(-10,10),F.L+rnd(.1,.6),rnd(-.8,.8),rnd(.2,.9),.35,1.2,rnd(.8,1.5),.12);}
  mesh.visible=F.L>OFF&&F.k>.01;if(mesh.visible){mesh.scale.set(X+.4,20,1);mesh.position.set(0,F.L+UP-10,0);}u.fk.value.z=F.fz;u.fk.value.w=F.k;u.fl.value.set(F.L,clamp(F.v*.25,0,.8),0,0);film(dt);
  harbourStep(dt,time,g);
  const near=F.L>OFF?Math.exp(-Math.max(0,g.y-F.L-1)/6):0;G.loopVol.flood=ph==='calm'?0:(.14+.46*near)*F.k;
  if(ph==='climb'&&F.fz<.5&&rnd()<dt*1.4)G.shake=Math.max(G.shake||0,.16+.14*near);};

// ---- The ribbon: near a hanging lantern her star pulls her to it, and flings her on --------------------------------------------------------------------------------
const REACH=5.7,nearMoon=(g,r)=>G.lamps.some(q=>!q.post&&!q.shut&&Math.hypot(q.pos.x-g.x,q.pos.y-g.y-1.1)<r);G.nearMoon=nearMoon;let rb,rg;const hand=g=>[g.x+g.face*.16,g.y+1.45];
G.ribAim=g=>{if(G.trip||g.stun>0)return null;let b=null,bd=99;const k=G.keys||{},dir=(k.right?1:0)-(k.left?1:0)||Math.sign(G.pad?.x||0)||g.face,far=REACH+(G.rush?(G.D.soft?1.1:.6):0),low=g.ground?.2:G.rush?-2.6:-1.3;
  // The way up comes first; the moon she has just let go of comes last.
  for(const q of G.lamps){if(q.post||q.shut||q.used>0)continue;const dx=q.pos.x-g.x,dy=q.pos.y-(g.y+1.1),d=Math.hypot(dx,dy);if(d>far||dy<low)continue;const s=d+(dx*dir<-.5?1.6:0)+(q.last>0?3:0)-(G.rush?clamp(dy,0,4)*.4:0);if(s<bd){bd=s;b=q;}}
  // Back to the same moon only when there is no other one coming into reach.
  if(b?.last>0&&g.vy>-5)for(const q of G.lamps)if(q!==b&&!q.post&&!q.shut&&!(q.last>0)&&!(q.used>0)&&q.pos.y>g.y&&Math.hypot(q.pos.x-g.x-g.vx*.25,q.pos.y-g.y-1.1)<far+1.8)return null;return b;};
G.ribbon=g=>{const q=G.ribAim(g);if(!q)return false;g.rib={q,t:0,vx:g.vx};g.ground=false;g.air=.2;g.held=false;g.floating=false;g.cast=0;g.flail=g.swim=0;g.vy=6;g.bounced=0;if(Math.abs(q.pos.x-g.x)>.5)g.face=Math.sign(q.pos.x-g.x);if(G.FM){G.FM.next='leap';G.FM.s='idle';}sfx('wand',.42,1.15);sfx('float',.2,1.5);return true;};
G.ribbonStep=(g,want,dt)=>{const r=g.rib,q=r.q;r.t+=dt;g.py=g.y;g.air+=dt;g.still=0;g.inv=Math.max(g.inv||0,.25);const tx=q.pos.x-g.face*.12,ty=Math.min(q.pos.y,q.y+q.fy)-1.62,dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);
  if(r.t<.09){g.vx*=Math.exp(-9*dt);g.x+=g.vx*dt;g.vy=6;return;}
  const s=Math.min(21,7+(r.t-.09)*85),m=Math.min(d,s*dt);if(d>1e-3){g.x+=dx/d*m;g.y+=dy/d*m;}g.x=G.block(g.x,g.y,g.x);g.vx=dx/Math.max(d,.01)*s*.5;g.vy=clamp(dy/Math.max(d,.01)*11,4,9);
  if(rnd()<dt*70){const [a,b]=hand(g),k=rnd();G.spark(a+(q.pos.x-a)*k,b+(q.pos.y-b)*k,.1,rnd(-.5,.5),rnd(-.5,.5),[2.2,1.5,.6],rnd(.25,.5),-.6,2);}
  if(d<.42||r.t>.75){const w=want?Math.sign(want):Math.abs(r.vx)>1?Math.sign(r.vx):g.face;g.rib=null;g.face=w;g.vx=w*6.3;g.vy=12.9;g.held=false;g.bounced=.5;g.spent=false;g.air=.2;for(const l of G.lamps)l.used=0;q.used=G.rush?.55:9;q.last=G.rush?2.6:0;g.flail=0;q.v-=w*3.2*Math.min(1,1.1/q.len);q.flash=1;if(G.FM){G.FM.next='leap';G.FM.s='idle';}sfx('star',.45,1.2);sfx('leap',.34,1.15);G.buzz?.(120,.3,.4);G.burst({x:q.pos.x,y:q.pos.y,z:.1},22);G.did?.('ribbon');}};
G.ribbonDraw=(dt,time,g)=>{if(!rb){rb=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,blendDst:T.OneFactor,uniforms:{...U,a:{value:0},len:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a,uT,len;varying vec2 v;void main(){float y=(v.y-.5)*2.,w=.10*sin(v.x*len*4.-uT*30.)*sin(v.x*3.1416);float c=exp(-pow((y-w)*9.,2.))*1.6+exp(-pow((y-w)*2.6,2.))*.32;c*=.75+.25*sin(v.x*len*9.-uT*44.);gl_FragColor=vec4(vec3(1.9,1.15,.42)*c*a*smoothstep(1.,.8,abs(y)),1.);}'}));rb.frustumCulled=false;rb.renderOrder=4.62;scene.add(rb);rg=[0,1].map(i=>G.spr(i?0x5f9cff:0xe8f4ff,i?2.6:1.2,0,2.95));}
  const r=g.rib;rb.visible=!!r;if(r){const [a,b]=hand(g),k=Math.min(1,r.t/.09),x=a+(r.q.pos.x-a)*k,y=b+(r.q.pos.y-b)*k,L=Math.hypot(x-a,y-b);rb.position.set((a+x)/2,(b+y)/2,.05);rb.scale.set(Math.max(.01,L),.55,1);rb.rotation.z=Math.atan2(y-b,x-a);rb.material.uniforms.a.value=1;rb.material.uniforms.len.value=L;G.glows.push({x:g.x,y:g.y+1.5,k:1,c:0xffc870,m:3,pr:5});}
  // The one within reach glows and waits for her.
  const q=!r&&G.live?G.ribAim(g):null;F.rib=q;for(const l of G.lamps){if(l.last>0)l.last-=dt;if(l.used>0){l.used-=dt;if(g.ground)l.used=Math.min(l.used,.12);}}const s=.5+.5*Math.sin(time*7);rg.forEach((m,i)=>{m.material.opacity=damp(m.material.opacity,q?(i?.34:.5)*(.65+.35*s):0,12,dt);m.visible=m.material.opacity>.01;if(q){m.position.set(q.pos.x,q.pos.y,.05);m.scale.setScalar((i?2.8:1.3)*(1+.12*s));}});};
})(window.W);
