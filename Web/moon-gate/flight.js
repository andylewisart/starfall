// The happiest minute of the story: over the roofs on Lucky's back. The streets below are dark until she comes. Every ring she flies through wakes one.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),tx=G.tx;
const RY=G.RY=400,LEN=566,BASE=-7.6;                                       // where this sky is, how long the way, how deep the houses stand
const R=G.ride={on:false,k:0,cx:0,cy:RY,vh:13.5,v:0,t:0,built:false,len:LEN,woke:0};
// ---- What lies ahead: what, where, how high or how wide, and who can help ------------------------------------------------------------------------------
const OB=R.ob=[['ring',24,2.6],['ring',42,4.8],['ring',59,1.8],['carp',88,0,'blaze'],['ring',108,3.6],['gate',126,0],['ring',126,1.25],['drum',164,0,'frost'],['ring',184,6.4],['pagoda',200,0],['ring',216,3.0],
 ['awning',244,0,'splash'],['ring',264,1.8],['ring',280,5.0],['sparks',306,17,'pip'],['ring',340,3.0],['moths',368,0,'lucky'],['ring',392,6.6],['ring',408,7.6],['ring',424,6.4],['carp',450,0,'blaze'],['gate',468,0],['ring',468,1.25],
 ['pagoda',488,0],['ring',488,6.6],['sparks',508,15,'pip'],['ring',536,3.4],['ring',550,5.2]].map(([k,x,a,need],i)=>({k,x,y:a,w:k==='sparks'?a:0,need,i}));
R.rings=OB.filter(o=>o.k==='ring').length;
// ---- The streets: three painted rows of houses, and how high their roofs are -----------------------------------------------------------------------------------
const PROF={a:[64,63,63,63,63,63,63,69,56,56,61,72,83,80,73,76,79,83,87,98,99,87,81,76,72,69,68,68,75,74,55,52,53,57,72,78,72,71,71,70,70,70,70,70,71,71,71,72],b:[81,81,85,98,97,84,80,80,71,67,72,71,65,74,77,77,76,81,74,73,72,72,72,71,71,72,72,72,73,74,80,69,64,64,64,64,71,70,66,67,78,80,83,93,99,85,80,81],c:[80,81,91,97,98,96,97,94,86,86,84,83,83,83,83,84,89,90,75,74,66,71,81,85,93,81,73,67,69,63,71,72,76,73,69,63,84,88,94,96,90,85,62,62,69,86,78,77]};
const ASP={a:.2585,b:.2767,c:.2129},SEQ='acbcabcbacb',seq=i=>SEQ[((i%11)+11)%11];
const NEAR={w:30,step:27.4,p:1,y:BASE},MID={w:19,step:17.2,p:.58,y:-5.2},FAR={w:54,step:50,p:.24,y:-9.0};
const roof=x=>{let t=-9;const f=x/NEAR.step;for(let i=Math.floor(f)-1;i<=f;i++){const u=(x-i*NEAR.step)/NEAR.w;if(u<0||u>=1)continue;const n=seq(i);t=Math.max(t,BASE+PROF[n][Math.floor(u*48)]/100*ASP[n]*NEAR.w);}return t;};
const floorAt=x=>Math.max(roof(x-1.6),roof(x),roof(x+1.4),roof(x+2.8))+1.02;
// ---- Pictures --------------------------------------------------------------------------------------------------------------------------------------------------
let scene;const over={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
const all=[],keep=m=>{m.frustumCulled=false;m.visible=false;scene.add(m);all.push(m);return m;};
const fr={value:0},wind={value:0};
// Everything knows where the light has got to: before that it is night, behind it the lamps burn.
const NIGHT=`uniform float fr,uT;varying vec2 v;varying vec3 p;
 float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float litAt(float wd){return smoothstep(wd,-wd,p.x-fr+(ns(p.xy*.55)-.5)*wd*2.2);}
 vec3 street(vec3 s,float k){vec3 c=s*s*.42+s*.62;float w=smoothstep(.10,.46,s.r-s.b*.92),l=dot(c,vec3(.3,.6,.1));vec3 dk=mix(c*vec3(.33,.42,.80),l*vec3(.17,.17,.30),w),lt=c*vec3(.98,.95,1.02)+c*w*vec3(.75,.36,.06)*(1.+.10*sin(uT*3.+p.x*1.7)*sin(uT*1.3+p.x));return mix(dk,lt,k)+c*vec3(1.2,.62,.20)*exp(-pow((p.x-fr)*.55,2.))*.55;}`;
const mat=(t,x={},frag='')=>new T.ShaderMaterial({...over,uniforms:{map:{value:t},op:{value:1},hz:{value:0},ed:{value:0},win:{value:new T.Vector2(-9,9)},fr,uT:U.uT,lt:{value:0},wd:{value:3},...x},vertexShader:'varying vec2 v;varying vec3 p;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:NIGHT+`uniform sampler2D map;uniform float op,hz,ed,lt,wd;uniform vec2 win;void main(){if(v.x<win.x||v.x>win.y)discard;vec4 c=texture2D(map,v,-.3);if(ed>0.)c.a*=smoothstep(0.,ed,v.x)*smoothstep(1.,1.-ed,v.x);if(c.a<.01)discard;float k=max(lt,litAt(wd));vec3 o=street(c.rgb,k);o=mix(o,mix(vec3(.040,.075,.27),vec3(.21,.12,.24),k),hz);${frag}gl_FragColor=vec4(o,c.a*op);}`});
const pic=(n,w,order,o={})=>{const t=tx[n],h=w*t.h/t.w,m=new T.Mesh(new T.PlaneGeometry(1,1),mat(t,{},o.frag));m.renderOrder=order;m.scale.set(w*(o.sq||1),h,1);m.userData={w:w*(o.sq||1),h};const u=m.material.uniforms;u.hz.value=o.hz||0;u.ed.value=o.ed||0;u.lt.value=o.lt||0;if(o.win)u.win.value.set(...o.win);return keep(m);};
// A row of houses that never ends: a handful of pieces that are laid down again and again.
const row=(L,order,hz,ed)=>{L.m=[];for(let i=0;i<L.n;i++){const m=keep(new T.Mesh(new T.PlaneGeometry(1,1),mat(null)));m.renderOrder=order+(i%2)*.01;m.material.uniforms.hz.value=hz;m.material.uniforms.ed.value=ed;m.material.uniforms.wd.value=L.p<1?4.5:3;L.m.push(m);}};
const layRow=(L,cx,half)=>{const off=cx*(1-L.p),i0=Math.floor((cx-half-off-L.w)/L.step);L.m.forEach((m,j)=>{const i=i0+j,n=L.pic||seq(i+(L.p<1?3:0)),x=i*L.step+L.w/2+off,h=L.w*(L.pic?460/2020:ASP[n]);m.visible=Math.abs(x-cx)<half+L.w/2;if(!m.visible)return;m.material.uniforms.map.value=tx[L.pic||'fly-'+n];m.renderOrder=L.o+(i&1)*.01;m.scale.set(L.w,h,1);m.position.set(x,RY+L.y+h/2+(L.p<1?(1-L.p)*(R.cy-RY-2)*.55:0),0);});};
let S={};
// Hundreds of lanterns that go up behind her, near and far.
const LN=()=>G.small?150:330;
const lanterns=()=>{const N=LN(),g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);const a=[],b=[];for(let i=0;i<N;i++){const d=i/N;a.push(Math.random(),Math.random(),d,Math.random());b.push(Math.random(),rnd(.7,1.3));}g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(a),4));g.setAttribute('bt',new T.InstancedBufferAttribute(new Float32Array(b),2));g.instanceCount=N;
  const u={map:{value:tx.skylantern},uT:U.uT,cam:{value:new T.Vector4()},den:{value:0},fr};const m=keep(new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:u,vertexShader:`attribute vec4 at;attribute vec2 bt;uniform float uT,den,fr;uniform vec4 cam;varying vec2 v;varying float d,f,ok;
     void main(){v=uv;d=at.z;float par=mix(.18,.86,d),sz=mix(.20,1.15,d*d)*bt.y,W=cam.z+4.,H=cam.w+5.;float x=mod(at.x*W-cam.x*par,W)-W*.5,y=mod(at.y*H+uT*mix(.25,.95,d)*(.7+.6*bt.x)-(cam.y)*par,H)-H*.5;x+=sin(uT*.6+at.w*40.)*.25*d;
       float wx=cam.x+x;ok=smoothstep(0.,.08,den-at.w)*smoothstep(3.,-6.,wx-fr);f=.86+.14*sin(uT*(5.+4.*at.w)+at.w*50.);vec2 q=position.xy*sz;float r=sin(uT*.9+at.w*30.)*.10;q=vec2(cos(r)*q.x-sin(r)*q.y,sin(r)*q.x+cos(r)*q.y);gl_Position=projectionMatrix*viewMatrix*vec4(wx+q.x,cam.y+y+q.y*1.15,0.,1.);if(ok<.01)gl_Position=vec4(9.,9.,9.,1.);}`,
     fragmentShader:'uniform sampler2D map;varying vec2 v;varying float d,f,ok;void main(){vec4 c=texture2D(map,v);if(c.a<.02)discard;vec3 o=(c.rgb*c.rgb*.7+c.rgb*.5)*vec3(1.7,1.25,.95)*f;o=mix(o*.8+vec3(.03,.03,.10),o,d);gl_FragColor=vec4(o,c.a*ok*mix(.80,1.,d));}'})));m.renderOrder=1.45;S.lan=m;S.lanU=u;};
// Lucky, grown as long as a boat, with all of them on his back. Who flies ahead leaves an empty seat.
const UN=0.0061,SEAT={splash:[341.2,0,0.431],blaze:[483.1,1,0.428],frost:[609.0,2,0.475],pip:[740.2,3,0.54]},HX=839,HY=223,UL=0.010947,AX=668.6,AY=882;
const rider=()=>{const M=G.FOE.fly,sf=G.small?'-s':'';const u={map:{value:tx['fly-full'+sf]},bare:{value:tx['fly-bare'+sf]},who:{value:tx['foe-seat-m']},mot:{value:tx['foe-fly-m']},ka:{value:new T.Vector3()},hide:{value:new T.Vector4()},grid:{value:new T.Vector2(M.c,M.r)},cwh:{value:new T.Vector2(M.w,M.h)},uT:U.uT,lit:{value:0},hot:{value:0}};
  const m=keep(new T.Mesh(new T.PlaneGeometry(M.w*UN,M.h*UN),new T.ShaderMaterial({...over,blendSrc:T.OneFactor,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D map,bare,who,mot;uniform vec3 ka;uniform vec4 hide;uniform vec2 grid,cwh;uniform float uT,lit,hot;varying vec2 v;
    vec2 at(float i,vec2 u){return vec2((mod(i,grid.x)+u.x)/grid.x,1.-(floor(i/grid.x+.001)+1.-u.y)/grid.y);}
    vec4 cell(float i,vec2 u){u=clamp(u,.003,.997);vec2 q=at(i,u);vec4 c=texture2D(map,q,-.4);float w=floor(texture2D(who,q).r*4.05+.5);float h=w<.5?0.:w<1.5?hide.x:w<2.5?hide.y:w<3.5?hide.z:hide.w;if(h>.5)c=texture2D(bare,q,-.4);return vec4(c.rgb*c.a,c.a);}
    vec2 way(){vec2 u=clamp(v,.02,.98);vec2 m=texture2D(mot,at(ka.x,u)).xy;m=(m*255.-128.)/127.;m=sign(m)*m*m*60.;return abs(m.x)+abs(m.y)<.05?vec2(0.):vec2(m.x,-m.y)/cwh;}
    void main(){vec2 mv=way();vec4 c=mix(cell(ka.x,v-mv*ka.z),cell(ka.y,v+mv*(1.-ka.z)),ka.z);if(c.a<.012)discard;vec3 a=c.rgb/c.a,o=a*a*.40+a*.66;float up=smoothstep(.75,.15,v.y);
      o=o*mix(vec3(.62,.70,1.02),vec3(1.05,.96,.92),lit)+a*vec3(1.1,.52,.16)*up*lit*.42;o=mix(o,dot(a,vec3(.3,.6,.1))*vec3(1.5,.55,.16)+vec3(.5,.1,0.),hot*.6);gl_FragColor=vec4(o,1.)*c.a;}`})));m.renderOrder=3;return {m,u,M,t:0};};
const hoop=()=>{const M=G.FOE.fly.ring,sf=G.small?'-s':'';const u={map:{value:tx['fly-loop'+sf]},rc:{value:new T.Vector4()},op:{value:0}};const m=keep(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,blendSrc:T.OneFactor,uniforms:u,vertexShader:'uniform vec4 rc;varying vec2 v;void main(){v=rc.xy+uv*rc.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D map;uniform float op;varying vec2 v;void main(){vec4 c=texture2D(map,v,-.4);if(c.a<.012)discard;vec3 a=c.rgb,o=a*a*.40+a*.66;o=o*vec3(1.05,.96,.92)+a*vec3(.12,.06,.02);gl_FragColor=vec4(o,1.)*c.a*op;}`})));m.renderOrder=3.02;m.visible=false;return {m,u,M};};
const hoopAt=(q,i,g)=>{const [x,y,w,h,X,Y,W,H]=q.M.frames[i],[A,B]=q.M.size,c=Math.cos(R.rot),n=Math.sin(R.rot),px=(X+W/2-AX)*UL,py=(AY-Y-H/2)*UL;q.u.rc.value.set(x/A,1-(y+h)/B,w/A,h/B);q.m.scale.set(W*UL,H*UL,1);q.m.position.set(g.x+px*c-py*n,g.y+px*n+py*c,0);q.m.rotation.z=R.rot;return [g.x+px,g.y+py,W*UL,H*UL];};
G.rideBuild=async sc=>{if(R.built||R.busy)return;R.busy=true;scene=sc;const sf=G.small?'-s':'';await G.loadTx(['fly-far','fly-a','fly-b','fly-c','fly-carp','fly-carp-lit','fly-awning','fly-drum','fly-gate','fly-pagoda','fly-ring','skylantern','iceblock','fly-full'+sf,'fly-bare'+sf,'fly-loop'+sf,'foe-seat-m','foe-fly-m','foe-moth','foe-moth-m']);
  NEAR.n=4;NEAR.o=2.40;MID.n=5;MID.o=1.30;FAR.n=3;FAR.o=1.0;FAR.pic='fly-far';row(FAR,1.0,.20,.05);row(MID,1.3,.22,.07);row(NEAR,2.4,0,.035);lanterns();
  {const t=tx['foe-seat-m'];t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;}flowers();
  // A ring one flies through: its near half lies over her, its far half behind her.
  S.ring=[0,1,2].map(()=>[pic('fly-ring',5.9,2.8,{sq:.50,win:[.5,9]}),pic('fly-ring',5.9,3.5,{sq:.50,win:[-9,.5]}),G.spr(0xffc070,8,0,2.7)]);
  S.gate=[pic('fly-gate',11.4,2.32,{sq:.62,win:[.5,9]}),pic('fly-gate',11.4,3.5,{sq:.62,win:[-9,.5]})];S.pag=pic('fly-pagoda',5.0,2.45);
  S.carp=pic('fly-carp',8.8,2.9);S.carp2=pic('fly-carp-lit',8.8,2.91,{lt:1});S.aw=pic('fly-awning',7.6,2.62,{lt:1});S.drum=pic('fly-drum',5.4,2.36);S.di=G.cut(tx.iceblock,[0,0,1,1],2.7,2.5,G.placeOf('moon'),2.38,{cold:1});S.di.visible=false;
  S.fire=[0,1,2,3].map(i=>G.spr(i%2?0xff8030:0xffc050,3+i,0,2.63));
  S.sign=[0,1].map(()=>{const b=pic('skylantern',3.5,2.70,{lt:1}),c=[0,1,2,3,G.ringPic()].map(n=>{const m=G.charm(n,2.15,2.72);m.visible=false;return m;}),h=G.spr(0xffd890,6.4,0,2.69);h.visible=false;return {b,c,h};});
  S.boom=[0,1,2].map(()=>keep(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:{a:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a;varying vec2 v;void main(){float r=length(v),q=smoothstep(.74,.92,r)*smoothstep(1.,.93,r)*smoothstep(.5,-.5,v.x);gl_FragColor=vec4(1.,.86,.62,q*a);}'}))));for(const m of S.boom)m.renderOrder=3.3;
  S.moth=[0,1,2,3,4,5,6].map(i=>{const a=G.actor('moth',G.placeOf('moon'),3.25+i*.01);a.go('fly');a.m.visible=a.s.visible=false;a.t=i*5;return a;});
  S.r=rider();S.hoop=hoop();R.pics=S;R.built=true;};
// ---- The flight ---------------------------------------------------------------------------------------------------------------------------------------------------
const ID=id=>G.team.find(p=>p.id===id),needs=x=>{const o=OB.find(o=>o.need&&!o.good&&!o.past&&o.x+o.w>x);return o&&o.x-x<(G.D.soft?19:16)?o:null;};R.needs=()=>needs(G.girl.x);
const once=k=>{if(R.told[k])return;R.told[k]=1;G.say(k);};
// Little lanterns on his back: a mistake puts one out, three rings in a row light one again. When all are dark he has to begin again.
const luckE=document.getElementById('luck');const luck=(n,add)=>{R.luck=clamp(n,0,R.most);if(!luckE)return;while(luckE.children.length>R.most)luckE.lastChild.remove();while(luckE.children.length<R.most)luckE.append(document.createElement('i'));[...luckE.children].forEach((e,i)=>{e.className=i<R.luck?(add&&i===R.luck-1?'new':''):'out';});};
const THIRD=[0,226,430];
R.start=(x=0,again=0)=>{const g=G.girl;R.on=true;R.over=false;R.out=0;R.tries=again;R.row=0;R.most=Math.min(8,G.D.luck+again);luck(R.most);document.body.classList.add('sledge','flight');G.trip=null;G.focus=null;G.rush=false;for(const o of OB){o.good=o.past=o.hit=o.told=false;o.wait=o.t=o.k2=0;o.m=0;}for(const o of OB)if(o.x+o.w<x)o.past=true;R.sung=false;R.told={};R.woke=0;R.t=0;R.v=5;R.boost=0;R.bub=0;R.slow=1;R.rot=.2;R.loop=0;R.up=0;R.red=0;R.ret={};R.last=null;
  g.x=x;g.y=RY+Math.max(2.4,floorAt(x));g.vx=0;g.vy=2;g.face=1;g.ground=false;g.air=1;g.inv=0;g.stun=0;g.floating=false;g.floatT=g.auto=0;g.held=false;fr.value=x-14;R.fr=x+4;R.den=.10;R.cx=x+4;R.cy=RY+2.6;R.px=g.x;R.py=g.y;for(const p of G.team){p.away=0;p.act=null;p.blow=null;p.tuck=0;}G.elemsClear();for(const q of G.bubbles)if(!q.dead)G.popBubble(q,true);G.teamAt(g.x,g.y);G.choose(4,true);G.pickHud();G.after(.9,()=>once(again?'fly_again':'fly_go'));};
R.stop=()=>{R.on=false;document.body.classList.remove('sledge','flight');for(const m of all)m.visible=false;G.bigBubble(0,0,0,0,0);for(const a of S.moth||[])a.m.visible=a.s.visible=false;for(const q of S.sign||[]){q.h.visible=false;for(const m of q.c)m.visible=false;}for(const q of S.ring||[])q[2].visible=false;for(const q of [...(S.fire||[]),...(S.fl||[])])q.visible=false;if(S.di)S.di.visible=false;G.pickHud?.();if(G.FL)G.FL.o.visible=true;G.loopVol.flywind=0;};
const SCALE=[1,1.125,1.25,1.5,1.667,2,2.25,2.5];
const wake=(o,g)=>{o.past=o.good=true;R.woke++;if(++R.row%3===0&&R.luck<R.most){luck(R.luck+1,true);sfx('star',.4,1.6);}R.den=Math.min(1,.10+.9*R.woke/(R.rings-2));R.fr=Math.max(R.fr,g.x+36);sfx('star',.5,.75*SCALE[(R.woke-1)%8]);if(R.woke%3===2)sfx(['folk-call','kids-laugh','folk-clap','folk-laugh'][(R.woke/3|0)%4],.14+.02*R.woke,1);G.buzz?.(120,.15,.3);{const L=[];for(let i=0;i<56;i++){const a=i/56*2*PI,s=rnd(1.5,5);L.push([Math.cos(a)*1.4,Math.sin(a)*2.7,Math.cos(a)*s*.7+R.v*1.1,Math.sin(a)*s,rnd(.7,1.4),rnd(.10,.20)]);}spray(o.x,RY+o.y,L,[2.0,1.0,.28],1.4,6);}R.boost=Math.max(R.boost,.5);if(R.woke===2)once('fly_rings');if(R.woke===9)R.sung=true,once('fly_sing');G.story?.did?.('ring');};
// It costs a few seconds, never a dragon.
const bump=(o,g,up)=>{if(R.out>0)return;o.past=o.hit=true;R.row=0;luck(R.luck-1);if(!R.luck){R.out=.001;sfx('lostall',.6,.9);}R.v*=.28;R.red=1;R.stun=.5;G.tally.bumps=(G.tally.bumps||0)+1;G.shake=.55;G.buzz?.(260,.7,.6);sfx('crash',.45,1.2);sfx('swoop',.25,1.5);g.vy=up;for(let i=0;i<14;i++)G.soft(g.x+2.5+rnd(-.6,.6),g.y+rnd(-.6,1),rnd(-3,1),rnd(-1,3),.2,1,rnd(.6,1.1),.5);R.missed=(R.missed||0)+1;once('fly_hit');};
const solve=(o,g)=>{if(!o||o.good)return;o.good=true;o.t=0;sfx('star',.4,1.2);R.wins=(R.wins||0)+1;const y=RY+(o.cy??2.5);
  if(o.k==='carp'){sfx('fire',.5,.9);sfx('float',.5,.8);for(let i=0;i<20;i++)G.spark(o.x+rnd(-1,1),y-2,.1,rnd(-1,1),rnd(1,4),[2.2,1.1,.3],rnd(.5,1.1),.5,.7);}
  if(o.k==='awning'){sfx('steam',.7,.9);sfx('spray',.4,1);for(let i=0;i<26;i++)G.soft(o.x+rnd(-3.2,3.2),RY+roof(o.x)+rnd(3.4,6),rnd(-.8,.8),rnd(.8,2.6),.4,1.6,rnd(1.2,2.2),.6);once('fly_splash');}
  if(o.k==='drum'){sfx('frost',.55,1.1);sfx('icefree',.35,1.3);for(let i=0;i<24;i++)G.spark(o.x+rnd(-1.6,1.6),RY+roof(o.x)+rnd(3,6),.2,rnd(-1,1),rnd(-.4,1.6),[.55,.85,1.25],rnd(.4,1),-1.5,1.5);once('fly_frost');}
  if(o.k==='sparks'){sfx('bubble',.55,.7);R.bub=1;once('fly_pip');}
  if(o.k==='moths'){sfx('wind',.6,1);sfx('wings',.4,1.3);}};
// Her button. True when it did something of the flight.
R.press=(p,g)=>{if(p.post)return true;const o=needs(g.x);if(p.id==='pip'){if(o?.need==='pip')solve(o,g);else{p.trick=1.15;sfx('bubble',.2,1.4);}return true;}
  if(p.id==='lucky'){const [x,y]=at(3.1,.05);G.gustAt(x,y,1);U.uGust.value=Math.max(U.uGust.value,.6);if(o?.need==='lucky')solve(o,g);else R.boost=Math.max(R.boost,1.0);return true;}return false;};
R.aim=(id,g)=>{const o=needs(g.x);if(!o||o.need!==id||id==='lucky'||id==='pip')return null;const y=o.k==='carp'?(o.cy??2)-2.2:o.k==='awning'?roof(o.x)+4.4:roof(o.x)+4.2;return {x:Math.min(o.x+(o.k==='drum'?.4:-.4),g.x+9),y:RY+y,fn:()=>solve(o,g)};};
const at=(x,y)=>{const g=G.girl,c=Math.cos(R.rot),n=Math.sin(R.rot);return [g.x+x*c-y*n,g.y+x*n+y*c];};
const seatOf=id=>SEAT[id]?at((SEAT[id][0]-HX)*UN,SEAT[id][2]):at(2.2,.6);
R.carry=team=>{const g=G.girl,dx=g.x-R.px,dy=g.y-R.py,j=Math.abs(dx)>6,L=team[G.who];if(R.last!==L){if(R.last&&R.last.id!=='lucky')R.ret[R.last.id]=.5;if(L.id!=='lucky')[L.x,L.y]=seatOf(L.id);R.last=L;}for(const p of team){if(j)continue;p.x+=dx;p.y+=dy;if(p.act){p.act.x+=dx;p.act.y+=dy;}}R.px=g.x;R.py=g.y;};
R.seat=(j,t)=>seatOf(G.team[(G.who+1+j)%G.team.length].id);
// Which of them is seen flying, and which one sits on his back.
R.after=(team,dt)=>{const L=team[G.who],h={};for(const p of team){R.ret[p.id]=Math.max(0,(R.ret[p.id]||0)-dt);const [x,y]=seatOf(p.id),out=p.id!=='lucky'&&!(R.loop>.13)&&(p===L||R.ret[p.id]>0&&Math.hypot(p.x-x,p.y-y)>.3);h[p.id]=out?1:0;const F=p.film;if(F&&!out){F.o.visible=false;if(F.shadow)F.shadow.visible=false;}}S.r?.u.hide.value.set(h.splash,h.blaze,h.frost,h.pip);};
R.girl=(dt,g,keys,pad,hit)=>{R.t+=dt;g.py=g.y;g.face=1;g.still=0;g.inv=1;g.hid=false;g.ground=false;g.vx=1.2;const D=G.D,o=needs(g.x);
  // Time holds its breath for a moment while she thinks who could help.
  let slow=1;if(o&&!R.loop){const d=o.x-(o.k==='carp'?4:0)-g.x;if(d<(D.soft?10.5:8)&&d>-1&&o.wait<(D.soft?4.4:.8)){o.wait+=dt;slow=D.soft?clamp(.10+d*.045,.12,.5):.55;}if(d<13&&!o.told){o.told=true;if(o.need==='blaze')once('fly_blaze');if(o.need==='lucky')once('fly_moths');}}R.slow=damp(R.slow,slow,6,dt);const q=R.slow,ft=dt*Math.max(.40,q);
  const lean=clamp((keys.right?1:0)-(keys.left?1:0)+(pad.x||0),-1,1);R.boost=Math.max(0,R.boost-dt);R.stun=Math.max(0,(R.stun||0)-dt);
  const drum=OB.find(o=>o.k==='drum'&&!o.past&&!o.good&&o.x>g.x-.5&&o.x-g.x<12);const V=9.4*D.slide*(1+lean*.14)*(R.boost>0?1.34:1)*(drum?drum.wait>(D.soft?4.4:2.6)?.55:.30:1);R.v=damp(R.v,V,R.boost>0?4:1.6,dt);
  const y=g.y-RY,fl=floorAt(g.x),dn=OB.find(o=>o.k==='gate'&&!o.past&&o.x-g.x<15&&o.x>g.x);if(dn)once('fly_duck');
  // The end: one great loop for joy.
  if(!R.out&&(R.loop||g.x>=LEN)){if(!R.loop){R.loop=.001;R.lx=g.x;R.ly=y;R.rot=clamp(R.rot,-.3,.3);sfx('wings',.6,.8);sfx('folk-big',.5,1);sfx('swoop',.5,.7);}R.loop+=dt;R.ly=damp(R.ly,2.1,2.6,dt);R.rot=damp(R.rot,0,7,dt);g.x=R.lx+R.loop*3.2;g.y=RY+R.ly;if(!R.over&&R.loop*21>=G.FOE.fly.ring.n-1)R.over=true;cam(dt,g,3.2*dt);return;}
  g.x+=R.v*q*dt;
  // All lanterns out: he sinks, tired, it grows dark, and they begin once more, with one lantern more than before.
  if(R.out>0){R.out+=dt;R.v=damp(R.v,2.5,1.6,dt);G.veil=sstep(.7,1.7,R.out);if(R.out>2.1){R.out=0;R.start(THIRD.filter(z=>z<=g.x).pop()||0,(R.tries||0)+1);G.unveil=.8;G.tally.lost++;return;}}
  let v=((keys.jump||pad.jump)?1:0)-(keys.down?1:0)-(Math.abs(pad.y)>.2?pad.y:0)+(pad.t?1:0);v=clamp(v,-1,1);if(R.stun>0)v*=.3;if(R.out>0)v=-.35;
  // Left alone he only glides: the rings have to be flown to.
  let to=v>0?v*6.4:v*7.2;if(!v)to=y>2.2?-1.15:0;
  g.vy=damp(g.vy,to,v?5.2:2.6,ft);g.y+=g.vy*ft;let yy=g.y-RY;if(yy<fl){if(g.vy<-3){sfx('clank',.22,1.6);G.shake=Math.max(G.shake||0,.18);}g.vy=Math.max(g.vy,(fl-yy)*7);g.y=RY+damp(yy,fl,16,dt);yy=g.y-RY;if(rnd()<dt*30)G.spark(g.x+rnd(-1.6,1.6),RY+roof(g.x)+.1,.1,rnd(-4,0)+R.v*.6,rnd(.5,2.4),[1.6,.9,.4],rnd(.2,.5),-6,1);}if(yy>8.7){g.y=RY+8.7;g.vy=Math.min(g.vy,0);}
  for(const o of OB){if(o.past)continue;const d=o.x-g.x;if(d>16)break;
    if(o.k==='ring'){if(d<=.6){if(Math.abs(yy+.1-o.y)<(D.soft?2.2:1.9))wake(o,g);else{o.past=true;R.row=0;sfx('float',.2,.6);R.fr=Math.max(R.fr,g.x-2);}}continue;}
    const nose=g.x+2.3;
    if(o.k==='carp'){if(!o.good){o.cy=damp(o.cy??2.6,clamp(yy+.5,2.2,6),2.4,ft);if(nose>o.x-4.0){bump(o,g,yy>o.cy?4:-3);o.good=true;o.t=0;o.dud=true;}}}
    else if(o.k==='gate'){if(d<1.2){if(yy+1.05>3.15&&yy-.7<6.4){bump(o,g,-6);}else o.past=true;}}
    else if(o.k==='pagoda'){if(nose>o.x-1.3&&yy-.55<3.75&&!o.hit)bump(o,g,8);}
    else if(o.k==='awning'){if(nose>o.x-3&&!o.good){bump(o,g,6);R.red=1.6;}}
    else if(o.k==='moths'){if(nose>o.x&&!o.good){bump(o,g,-2);R.stun=1.4;}}
    else if(o.k==='sparks'){if(nose>o.x&&!o.good)bump(o,g,-4);}
    if(d+o.w<-3.4)o.past=true;}
  if(R.bub&&!OB.some(o=>o.k==='sparks'&&o.good&&g.x<o.x+o.w+1)){R.bub=0;sfx('pop',.4,1);}
  if(g.x>384&&g.x<430)once('fly_far');
  // Tilt, and what the light does.
  R.rot=damp(R.rot,clamp(g.vy/(R.v+3)*.62,-.5,.5),6,dt);R.fr=Math.max(R.fr,g.x-3);cam(dt,g,R.v*q*dt);
  U.uGust.value=Math.max(U.uGust.value,.10+.35*sstep(380,LEN,g.x)+(R.boost>0?.25:0));G.loopVol.flywind=.12+.16*clamp(R.v/10,0,1)+.12*sstep(400,LEN,g.x);R.k=clamp(g.x/LEN,0,1);};
const cam=(dt,g,dx)=>{const wv=R.vh*G.cam.aspect,yy=g.y-RY;fr.value+=(R.fr-fr.value)*(1-Math.exp(-dt*2.2))+dx*0;R.cx=damp(R.cx+dx,(R.loop?R.lx+R.loop*3.2:g.x)+wv*(R.loop?0:.15),2.2,dt);R.cy=damp(R.cy,R.loop?RY+6.0:RY+clamp(yy*.55+1.3,1.0,5.2),R.loop?2.6:3,dt);R.vh=damp(R.vh,clamp(16/Math.max(.5,G.cam.aspect),12.4,14.6)*(R.loop?1.14:1),2,dt);};
// ---- Fireworks: up from between the roofs, and then a flower of sparks ----------------------------------------------------------------------------------------------------
const RO=[],HUE=[[2.4,.7,.35],[2.3,1.6,.45],[.7,1.5,2.4],[1.9,.7,2.0],[.8,2.1,1.0]];
const rocket=(x,y,big=1)=>{spray(x,RY+roof(x)-.5,[[0,0,.8,13,1.0,.15]],[1.3,.7,.25],0,12);RO.push({x,y:RY+roof(x)-.5,ty:RY+y,vx:rnd(.5,1.4),c:HUE[Math.floor(rnd(0,4.99))],big});};
const rockets=dt=>{for(let i=RO.length-1;i>=0;i--){const r=RO[i];r.y+=13*dt;r.x+=r.vx*dt;if(r.y>r.ty){RO.splice(i,1);const n=Math.round((G.small?30:66)*r.big),L=[],a0=rnd(0,6);for(let k=0;k<n;k++){const a=a0+k/n*2*PI,s=(k%3?rnd(6.4,7.6):rnd(3,4.4))*r.big;L.push([0,0,Math.cos(a)*s,Math.sin(a)*s,rnd(1.1,1.9),k%3?.17:.13]);}spray(r.x,r.y,L,r.c,1.9,G.small?5:8);sfx('firework',.30,rnd(.85,1.25));const f=S.fl[S.fi=(S.fi+1)%3];f.position.set(r.x,r.y,0);f.material.color.setRGB(r.c[0]/2.4,r.c[1]/2.4,r.c[2]/2.4);f.userData.t=1;}}};
// Sparks with tails, moved by the graphics card: every ray is a string of points that follow each other.
const PM=()=>G.small?1600:4200;let pw=0;
const flowers=()=>{const N=PM(),g=new T.BufferGeometry(),A=(n,k)=>{const b=new T.BufferAttribute(new Float32Array(N*k),k);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b;};S.pa=[A('position',3),A('ve',4),A('co',4)];S.pa[0].array.fill(-99);S.pu={uP:{value:0},map:{value:G.glowTex},sc:{value:100}};
  S.pts=keep(new T.Points(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:S.pu,vertexShader:`attribute vec4 ve,co;uniform float uP,sc;varying vec3 c;void main(){float t=uP-position.z,L=ve.z,q=clamp(t/L,0.,1.),d=max(co.w,.001),e=(1.-exp(-d*max(t,0.)))/d;vec2 o=position.xy+ve.xy*e;o.y-=.55*t*t*step(.01,co.w);
     float sz=fract(ve.w),lag=floor(ve.w);float on=step(0.,t)*step(t,L);c=co.rgb*on*(1.-q)*(1.-q*.4)*mix(1.,.16,min(1.,lag/7.))*(1.-.45*step(.55,q)*step(0.,sin(uP*47.+position.x*31.+lag)));gl_Position=projectionMatrix*viewMatrix*vec4(o,.1,1.);gl_PointSize=on*sz*sc*(1.-.07*lag);if(on<.5)gl_Position=vec4(9.,9.,9.,1.);}`,
     fragmentShader:'uniform sampler2D map;varying vec3 c;void main(){float a=texture2D(map,gl_PointCoord).r;gl_FragColor=vec4(c*a*1.15,1.);}'})));S.pts.renderOrder=3.2;S.fl=[0,1,2].map(()=>G.spr(0xffffff,17,0,2.1));S.fi=0;};
// rays: [dx, dy, vx, vy, how long, how big]
const spray=(x,y,rays,c,drag,tail)=>{if(!S.pa)return;const [p,v,k]=S.pa,N=p.count,t0=S.pu.uP.value;for(const [dx,dy,vx,vy,l,z] of rays)for(let j=0;j<tail;j++){const i=pw=(pw+1)%N;p.setXYZ(i,x+dx,y+dy,t0+j*.024);v.setXYZW(i,vx,vy,l,j+z);k.setXYZW(i,c[0],c[1],c[2],drag);}for(const a of S.pa)a.needsUpdate=true;};
// ---- Drawing --------------------------------------------------------------------------------------------------------------------------------------------------------------
R.draw=(dt,time,g)=>{if(!R.on||!R.built)return;const cx=R.cx,s=S,half=R.vh*G.cam.aspect/2+2,see=o=>o&&Math.abs(o.x+o.w/2-cx)<half+7+o.w/2;for(const k of ['o','shadow','mirror'])if(G.FL?.[k])G.FL[k].visible=false;
  for(const L of [FAR,MID,NEAR])layRow(L,cx,half);s.lan.visible=true;s.lanU.cam.value.set(cx,R.cy,half*2,R.vh);s.lanU.den.value=damp(s.lanU.den.value,R.den,.8,dt);s.pu.sc.value=G.scr.value.y/R.vh;
  // Rings.
  const rs=OB.filter(o=>o.k==='ring'&&see(o)).slice(-3);s.ring.forEach((m,j)=>{const o=rs[j];m[0].visible=m[1].visible=m[2].visible=!!o;if(!o)return;o.m=damp(o.m||0,o.good?1:0,7,dt);const z=1+.03*Math.sin(time*3+o.i)+(o.good?.30*Math.sin(Math.min(1,o.m)*PI):0),r=.05*Math.sin(time*1.1+o.i);for(const q of [m[0],m[1]]){q.scale.set(q.userData.w*z,q.userData.h*z,1);q.position.set(o.x,RY+o.y,0);q.rotation.z=r;q.material.uniforms.lt.value=.55+.45*o.m;q.material.uniforms.op.value=1;}m[2].position.set(o.x,RY+o.y,0);m[2].material.opacity=.14+.05*Math.sin(time*4)+.36*o.m*(1-o.m)*4;});
  let o=OB.find(o=>o.k==='gate'&&see(o));for(const m of s.gate){m.visible=!!o;if(o)m.position.set(o.x,RY-7.7+m.userData.h/2,0);}
  o=OB.find(o=>o.k==='pagoda'&&see(o));s.pag.visible=!!o;if(o){s.pag.position.set(o.x,RY-8.2+s.pag.userData.h/2,0);s.pag.rotation.z=o.hit?.05*Math.sin(time*9)*Math.exp(-(g.x-o.x)*.2):0;}
  // The paper carp: curious, enormous, and without a fire it only hangs in the way.
  o=OB.find(o=>o.k==='carp'&&see(o));s.carp.visible=s.carp2.visible=!!o;if(o){o.t+=dt;const l=o.good?sstep(0,.5,o.t)*(o.dud?.0:1):0,rise=o.good?Math.min(12,o.t*o.t*(o.dud?7:4.2)):0,y=RY+(o.cy??2.6)+rise+.16*Math.sin(time*1.9),r=.05*Math.sin(time*1.4)+(o.good?-.16*sstep(0,.8,o.t):0);for(const m of [s.carp,s.carp2]){m.position.set(o.x+(o.good?-o.t*.6:0),y,0);m.rotation.z=r;}s.carp.material.uniforms.op.value=1;s.carp2.material.uniforms.op.value=l;s.carp.material.uniforms.lt.value=.35;if(l>.1&&rnd()<dt*20)G.spark(o.x-1,y-2.3,.1,rnd(-.3,.3),rnd(-.6,.4),[2,1,.3],rnd(.4,.9),-.4,1);}
  // The awning a lantern has set on fire.
  o=OB.find(o=>o.k==='awning'&&see(o));s.aw.visible=!!o;s.fire.forEach(f=>f.visible=!!o&&!o.good);if(o){const y0=RY+roof(o.x)-.6;s.aw.position.set(o.x,y0+s.aw.userData.h/2,0);const top=y0+s.aw.userData.h*.78;if(!o.good){s.fire.forEach((f,i)=>{f.position.set(o.x-1.8+i*1.3,top+.4+.3*Math.sin(time*(5+i)),0);f.material.opacity=(.34+.10*Math.sin(time*(11+i*3)))*(i%2?.8:1);});for(let k=0;k<4;k++)if(rnd()<dt*60)G.spark(o.x+rnd(-3,3),top+rnd(-.2,.4),.1,rnd(-.8,.8),rnd(2,8),[2.4,rnd(.7,1.3),.25],rnd(.5,1.3),1.2,.5);if(rnd()<dt*26)G.soft(o.x+rnd(-2.6,2.6),top+rnd(.4,3),rnd(-.5,.9),rnd(1.6,3.4),.5,1.7,rnd(1.2,2),.30,1);}else if(rnd()<dt*10)G.soft(o.x+rnd(-2.6,2.6),top,rnd(-.2,.4),rnd(.6,1.2),.2,.9,1.4,.3);}
  // The drum: every beat pushes the air in front of it.
  o=OB.find(o=>o.k==='drum'&&see(o));s.drum.visible=!!o;s.di.visible=!!o&&o.good;s.boom.forEach(m=>m.visible=false);if(o){const y0=RY+roof(o.x)-2.2;s.drum.position.set(o.x,y0+s.drum.userData.h/2,0);const dy=y0+s.drum.userData.h*.545;s.di.position.set(o.x+.75,dy+.1,0);if(!o.good&&!o.past&&o.x-g.x<24){o.t+=dt;if(o.t>.95){o.t=0;sfx('ram',.34,.7);G.shake=Math.max(G.shake||0,.14);if(o.x-g.x<9&&o.x>g.x)R.v*=.55;}s.boom.forEach((m,j)=>{const t=((o.t/.95+j)/3);m.visible=true;m.scale.setScalar(2+t*17);m.position.set(o.x+.6,dy,0);m.material.uniforms.a.value=.55*(1-t)*(1-t);});}}
  // Fireworks.
  s.pu.uP.value=(R.pt=(R.pt||0)+dt);s.pts.visible=true;for(const f of s.fl){const t=f.userData.t=Math.max(0,(f.userData.t||0)-dt*1.7);f.visible=t>.02;f.material.opacity=.42*t*t;}o=OB.find(o=>o.k==='sparks'&&!o.past&&o.x-g.x<20);if(o&&(o.x-g.x<20)){if((o.n=(o.n||0)-dt)<0){o.n=.17;rocket(g.x+rnd(o.x>g.x+7?6:2,13),rnd(1.5,8),rnd(.7,1.1));}}else if(R.den>.5&&(R.fw=(R.fw||0)-dt)<0){R.fw=rnd(.7,2.0);rocket(cx+rnd(-4,half),rnd(6.6,9.6),.8);}rockets(dt);
  // Moths.
  o=OB.find(o=>o.k==='moths'&&see(o));s.moth.forEach((a,i)=>{a.m.visible=!!o&&(!o.good||o.t<2.2);if(!a.m.visible)return;if(i===0)o.t+=o.good?dt:0;const t=o.good?o.t:0,b=i*2.4,x=o.x+1.6+Math.sin(time*1.9+b)*1.5+(i%3)*.8+t*t*9+t*7,y=RY+2.8+(i-3)*1.35+Math.cos(time*2.3+b)*.6+t*(3+i)*(i%2?1:.4);a.pose(x,y,-1,.2*Math.sin(time*2+b)+t*.6,dt,1.3);a.s.visible=false;});
  // Signs: a sky lantern with the picture of who can help.
  const need=OB.filter(o=>o.need&&Math.abs(o.x-14-cx)<half+3).slice(-2);s.sign.forEach((q,j)=>{const o=need[j],n=o?['frost','splash','blaze','lucky','pip'].indexOf(o.need):-1;q.b.visible=q.h.visible=!!o;q.c.forEach((m,k)=>m.visible=k===n);if(!o)return;o.sy=o.sy??((g.y-RY)>5?1.6:7.2);const x=o.x-14,y=RY+o.sy+.18*Math.sin(time*1.3+o.i)+(o.good?Math.min(8,(o.up=(o.up||0)+dt)*2.4):0),z=1+.05*Math.sin(time*5);if(!o.good)o.up=0;q.b.position.set(x,y,0);q.c[n].position.set(x,y+.10,.02);q.c[n].scale.setScalar(z);q.h.position.set(x,y,0);q.h.material.opacity=.20+.08*Math.sin(time*5);});
  // Lucky and everybody on him.
  const r=s.r,q=r.M.clips.fly;r.t+=dt*q.fps*(.85+R.v*.03+(R.boost>0?.5:0));const f=r.t%q.n,i=Math.floor(f);r.u.ka.value.set(i,(i+1)%q.n,f-i);const ox=(r.M.w/2-HX)*UN,oy=(HY-r.M.h/2)*UN,c=Math.cos(R.rot),n=Math.sin(R.rot),bob=.10*Math.sin(time*2.6);{const q=s.hoop,on=R.loop>0&&!!q.M;q.m.visible=on;q.u.op.value=on?Math.min(1,R.loop*9):0;if(on){const i=Math.min(q.M.n-1,Math.floor(R.loop*21)),[x,y,w,h]=hoopAt(q,i,g);for(let k=0;k<3;k++)if(rnd()<dt*40&&!R.over)G.spark(x+rnd(-.45,.45)*w,y+rnd(-.45,.45)*h,.1,rnd(-1.4,1.4),rnd(-1.6,.8),[2.,1.2,.4],rnd(.6,1.4),-1,.8);}}r.m.visible=!(R.loop>.13);r.m.position.set(g.x+ox*c-oy*n,g.y+ox*n+oy*c+bob,0);r.m.rotation.z=R.rot;r.u.lit.value=damp(r.u.lit.value,sstep(6,-6,g.x-fr.value),4,dt);R.red=Math.max(0,(R.red||0)-dt*1.6);r.u.hot.value=Math.min(1,R.red);
  R.bk=damp(R.bk||0,R.bub?1:0,R.bub?5:16,dt);{const [x,y]=at(-.7,.25);G.bigBubble(x,y+bob,4.55*R.bk*(1+.02*Math.sin(time*5)),2.45*R.bk*(1-.02*Math.sin(time*5)),R.bk);}
  // Wind and gold dust round them.
  if(rnd()<dt*(16+R.v)){const [x,y]=at(rnd(-4.2,2.4),rnd(-.5,.8));G.spark(x,y,.1,rnd(-1,1)+R.v*.35,rnd(-.6,.6),R.woke>2?[1.7,1.05,.4]:[.5,.7,1.2],rnd(.5,1.3),-.3,.8);}if(R.boost>0&&rnd()<dt*30){const [x,y]=at(rnd(-3,2),rnd(-.8,1));G.soft(x,y,R.v*.2,rnd(-.2,.2),.1,.5,.5,.35);}if(rnd()<dt*(4+16*sstep(420,LEN,g.x)))G.spark(cx+rnd(-half,half),R.cy+rnd(-5,6),.1,rnd(1,5),rnd(-1,.6),[1.2,.55,.75],rnd(.9,1.8),-.4,.4);};
})(window.W);
