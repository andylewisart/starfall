// Water, ice, fire, steam and wind: what the dragons make, and how each changes the other.
(function(G){
'use strict';
/*FX*/
G.FX=G.FX||{};
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,HY=G.HY;
let scene;const tx=G.tx={};G.loadTx=async names=>{await Promise.all(names.map(async n=>{if(!tx[n])tx[n]=await G.tex(G.small&&n.startsWith('fx-')&&!document.getElementById('a:'+n)?n+'-s':n);}));};
const placeOf=G.placeOf=id=>G.tiles.find(q=>q.def.id===id);
const over={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false},rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l);
// ---- A cut-out picture that takes the light of the place it stands in ------------------------------------------------
// box: the part of the picture, 0..1 from its top left. wp: grows outwards from a point (x, y, how far, on).
const VC='varying vec2 vUv;varying vec3 vWp;void main(){vUv=uv;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}';
const cut=G.cut=(map,box,w,h,place,order,extra={})=>{const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,box[0]+(box[2]-box[0])*uv.getX(i),1-(box[3]+(box[1]-box[3])*uv.getY(i)));
  const u={...U,...place.m,map:{value:map},map2:{value:extra.map2||map},mixk:{value:0},op:{value:1},glow:{value:0},clip:{value:extra.clip||0},cold:{value:extra.cold||0},wp:{value:new T.Vector4(0,0,0,0)}};
  const m=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:u,vertexShader:VC,
    fragmentShader:G.LOOK+`uniform sampler2D map,map2;uniform float mixk,op,glow,clip,cold;uniform vec4 wp;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv,-.4);float lit=0.;if(mixk>.002){vec4 b=texture2D(map2,vUv,-.4);lit=mixk*smoothstep(.10,.55,dot(b.rgb-c.rgb,vec3(.5,.45,.05)));c=vec4(mix(c.rgb,b.rgb,mixk),mix(c.a,b.a,mixk));}
      if(clip>0.){float e=(vUv.x-.5)*2.;if(vUv.y>clip-.085*sqrt(max(0.,1.-e*e)))discard;}
      float rim=0.;if(wp.w>.5){float d=distance(vWp.xy,wp.xy)+(noise(vWp.xy*1.7)-.5)*1.6+(noise(vWp.xy*6.)-.5)*.5;c.a*=smoothstep(wp.z,wp.z-.30,d);rim=exp(-pow((d-wp.z+.28)*4.,2.))*c.a;}
      if(c.a<.01)discard;float k=gone(vWp.xy);vec3 a=c.rgb,o=a*mix(vec3(1.04,.99,.95),mix(vec3(.17,.21,.42),vec3(.26,.34,.60),cold),k);o+=a*vec3(1.5,.74,.26)*lamps(vWp.xy).r*.8;
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 d=Fl[i].xy-vWp.xy;float d2=dot(d,d);o+=a*Fc[i]*Fl[i].w*1.25/(1.+d2*2.2)*smoothstep(16.,4.,d2);}
      o=mix(o,a*1.55,lit);o+=a*glow+vec3(.55,.85,1.1)*rim;gl_FragColor=vec4(o,c.a*op);}`}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const spr=G.spr=(c,s,o,order=2.8)=>{const q=new T.Sprite(new T.SpriteMaterial({map:G.glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:o}));q.scale.setScalar(s);q.renderOrder=order;scene.add(q);return q;};
// A small glowing charm: 0 snow star, 1 water, 2 fire, 3 wind.
G.charm=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,x=.02+.25*n;if(!n.isTexture)for(let i=0;i<uv.count;i++)uv.setXY(i,x+.21*uv.getX(i),1-(.815-.63*uv.getY(i)));const m=new T.Mesh(g,new T.ShaderMaterial({...over,blendSrc:T.OneFactor,uniforms:{map:{value:n.isTexture?n:tx.charms},op:{value:1},uDread:U.uDread,uIn:U.uIn,tn:{value:new T.Color(1,1,1)}},vertexShader:'varying vec2 v,p;void main(){v=uv;p=position.xy*'+(2/s).toFixed(4)+';gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float op,uDread,uIn;uniform vec3 tn;varying vec2 v,p;void main(){vec3 c=texture2D(map,v).rgb;float m=max(c.r,max(c.g,c.b));c*=tn;float r=length(p),a=smoothstep(.03,.5,m)*smoothstep(1.,.85,r),day=1.-max(uDread,uIn);float sh=.80*day*exp(-r*r*2.0)*smoothstep(1.,.6,r);vec3 o=c*1.25*smoothstep(1.,.85,r)+vec3(.06,.10,.30)*sh*(1.-a);gl_FragColor=vec4(o*op,max(a,sh)*op);}'}));Object.defineProperty(m.material,'opacity',{get(){return this.uniforms.op.value;},set(x){if(this.uniforms)this.uniforms.op.value=x;}});m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};

// ---- Soft puffs: steam, frost and snow dust ------------------------------------------------------------------------------
const SN=150,SP=Array.from({length:SN},()=>({t:0}));let si=0,sAt,sC,softM;
G.soft=(x,y,vx,vy,s0,s1,life,a,warm=0,up=0)=>{const q=SP[si=(si+1)%SN];Object.assign(q,{x,y,vx,vy,s0,s1,life,t:life,a,warm,up,r:rnd(0,6.28),w:rnd(-.5,.5),c:Math.floor(rnd(0,3.99))});return q;};
const softBuild=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);sAt=new T.InstancedBufferAttribute(new Float32Array(SN*4),4);sC=new T.InstancedBufferAttribute(new Float32Array(SN*4),4);g.setAttribute('at',sAt);g.setAttribute('cc',sC);g.instanceCount=SN;
  softM=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:{...U,...G.mural,map:{value:tx.puffs}},vertexShader:G.LOOKV+`attribute vec4 at,cc;varying vec2 v;varying vec4 q;varying vec3 l;void main(){float C=cos(at.w),S=sin(at.w);vec2 p=position.xy*at.z;p=vec2(C*p.x-S*p.y,S*p.x+C*p.y);vWp=vec3(at.xy+p,0.);v=position.xy;q=cc;float k=gone(at.xy);l=mix(vec3(1.04,.97,.98),vec3(.105,.135,.26),k)+vec3(1.2,.66,.28)*lamps(at.xy).r*.7;
      for(int i=0;i<${G.NL};i++){vec2 d=Fl[i].xy-vWp.xy;l+=Fc[i]*Fl[i].w*.55/(.7+dot(d,d)*1.1);}l+=vec3(1.,.42,.12)*cc.z*.9;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}`,
    fragmentShader:'uniform sampler2D map;varying vec2 v;varying vec4 q;varying vec3 l;void main(){if(q.x<.004)discard;vec2 c=vec2(mod(q.y,2.),floor(q.y/2.)),t=(c+clamp(v*.5+.5,.02,.98))*.5;float m=texture2D(map,t).r;float a=smoothstep(.02,.75,m)*q.x;gl_FragColor=vec4(l*(.72+.42*m),a);}'}));softM.frustumCulled=false;softM.renderOrder=4.55;scene.add(softM);};
const softStep=dt=>{for(let i=0;i<SN;i++){const q=SP[i];if(q.t>0){q.t-=dt;const f=1-q.t/q.life,k=Math.exp(-1.5*dt);q.vx=q.vx*k+U.uGust.value*3.5*dt;q.vy=q.vy*k+q.up*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.w*dt;const s=q.s0+(q.s1-q.s0)*Math.sqrt(clamp(f,0,1));sAt.setXYZW(i,q.x,q.y,s,q.r);sC.setXYZW(i,q.a*sstep(0,.14,f)*(1-sstep(.45,1,f)),q.c,q.warm*(1-f),0);}else sC.setX(i,0);}sAt.needsUpdate=sC.needsUpdate=true;};

// ---- Filmed breath and water, kept as small sheets --------------------------------------------------------------------------
const fxPool=[];const fxPlay=(name,o)=>{const M=G.FX?.[name];if(!M)return null;let q=fxPool.find(q=>q.free&&q.name===name);
  if(!q){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,side:T.DoubleSide,blendSrc:T.OneFactor,uniforms:{...U,...G.mural,map:{value:tx['fx-'+name]},ka:{value:new T.Vector3()},grid:{value:new T.Vector2(M.c,M.r)},op:{value:1},add:{value:name==='fire'?1:0}},vertexShader:VC,
    fragmentShader:G.LOOK+`uniform sampler2D map;uniform vec3 ka;uniform vec2 grid;uniform float op,add;varying vec2 vUv;vec3 cell(float i){vec2 u=clamp(vUv,.004,.996);return texture2D(map,vec2((mod(i,grid.x)+u.x)/grid.x,1.-(floor(i/grid.x+.001)+1.-u.y)/grid.y)).rgb;}
      void main(){vec3 c=mix(cell(ka.x),cell(ka.y),ka.z);float m=max(c.r,max(c.g,c.b));vec2 e=smoothstep(vec2(0.),vec2(.04,.05),vUv)*smoothstep(vec2(1.),vec2(.78,.93),vUv);float f=op*e.y*e.x;if(add>.5){float dk=gone(vWp.xy),b=smoothstep(.04,.5,m);vec3 o=mix(pow(c,vec3(1.25))*vec3(1.55,1.12,.8),c*vec3(2.3,1.9,1.7),dk);gl_FragColor=vec4(o*f,mix(b*.96,m*.35,dk)*f);return;}
      float k=gone(vWp.xy),a=smoothstep(.02,.42,m)*f;vec3 l=mix(vec3(1.08,1.02,1.),vec3(.12,.175,.33),k)+vec3(1.,.5,.2)*lamps(vWp.xy).r*.42;vec3 o=c/max(m,.05)*mix(.55,1.12,smoothstep(.05,.8,m))*l;gl_FragColor=vec4(o*a,a);}`}));m.frustumCulled=false;scene.add(m);q={m,u:m.material.uniforms,name};fxPool.push(q);}
  Object.assign(q,{free:false,dead:false,from:0,place:null,t:0,M,loop:null,rate:1,op:1,...o});q.m.visible=true;q.m.renderOrder=o.order||4.7;fxPose(q);return q;};
const fxPose=q=>{const M=q.M;let f=q.t*M.fps*q.rate+(q.from||0);if(q.loop&&f>q.loop[1]){f=q.loop[0]+(f-q.loop[0])%(q.loop[1]-q.loop[0]);}const i=Math.min(Math.floor(f),M.n-1);q.u.ka.value.set(i,q.loop&&i+1>=q.loop[1]?q.loop[0]:Math.min(i+1,M.n-1),clamp(f-i,0,1));q.u.op.value=q.op*(q.loop?1:1-sstep(.55,1,f/M.n));q.frame=f;q.place?.(q);};
const fxStep=dt=>{for(const q of fxPool){if(q.free)continue;q.t+=dt;fxPose(q);if(q.dead||!q.loop&&q.frame>=q.M.n-1){q.free=true;q.m.visible=false;}}};
// A stream out of a dragon's mouth, from here to there.
const stream=(name,p,to,o={})=>{const M=G.FX?.[name];if(!M)return null;return fxPlay(name,{rate:2.3,order:4.7,...o,place:q=>{const [mx,my]=mouth(p),dx=to.x-mx,dy=to.y-my,L=Math.max(o.min||2.6,Math.hypot(dx,dy))/.80,a=Math.atan2(dy,dx),b=dx<0;const h=L*M.h/M.w*(o.fat||1);q.m.scale.set(L,h,1);q.m.position.set(mx+Math.cos(a)*L*.5,my+Math.sin(a)*L*.5,.2);q.m.rotation.set(b?PI:0,0,b?-a:a);}});};
const mouth=G.mouthOf=p=>{const r=p.film?p.film.o.rotation.z:0,c=Math.cos(r),s=Math.sin(r),a=p.face*(p.mx||.46)*(p.k||1),b=(p.my||.14)*(p.k||1);return [p.x+a*c-b*s,p.y+(p.over||0)+a*s+b*c];};

// ---- Ice ----------------------------------------------------------------------------------------------------------------------
const ice=G.ice=[],bank={};const STEP=[[.0129,.3039,.3214,.7569],[.3467,.3039,.6496,.7459],[.675,.3039,.9857,.7238]];
const SHAPE={slab:{w:3.3,h:.36,top:.07,half:1.52,map:'slab',box:[0,0,1,1],order:2.45},pillar:{w:3.2,h:4.6,top:.012,half:1.30,map:'pillar',box:[0,0,1,1],order:2.46},step:{w:1.62,h:.80,top:.02,half:.74,map:'steps',order:2.62}};
const placeAt=(x,y)=>G.tiles.find(q=>y>q.y0-1&&y<q.y1+4&&x>=Math.max(q.x0,q.def.own[0])&&x<Math.min(q.x1,q.def.own[1]))||G.here;
const addIce=(sort,x,y,o={})=>{const S=SHAPE[sort],pl=placeAt(x,y),v=sort==='step'?Math.floor(rnd(0,2.99)):0,key=sort+v+pl.def.id,B=bank[key]=bank[key]||[];const m=B.pop()||cut(tx[S.map],sort==='step'?STEP[v]:S.box,1,1,pl,S.order,{cold:1});m.visible=true;
  const q={kind:'ice',sort,key,x,y,w:S.w,h:S.h,half:S.half,top:S.top,t:0,g:0,life:14,m,...o};q.at=X=>!q.gone&&q.t>.05&&Math.abs(X-q.x)<q.half?q.y:null;q.span=()=>[q.x-q.half,q.x+q.half];ice.push(q);G.floaters.push(q);
  for(let i=0;i<(sort==='pillar'?26:14);i++){G.spark(x+rnd(-q.half,q.half),y+rnd(-.25,.25)-(sort==='pillar'?rnd(0,q.h*.8):0),.2,rnd(-1,1),rnd(-.4,1.6),[.55,.85,1.25],rnd(.4,1),-1.5,1.5);if(i%4===0)G.soft(x+rnd(-q.half,q.half),y+rnd(-.2,.2),rnd(-.5,.5),rnd(.1,.6),.25,.7,rnd(.7,1.2),.34);}
  // It forms under her feet, never through her.
  const g=G.girl;if(Math.abs(g.x-x)<q.half+.05&&g.y<y&&g.y>y-1.3){g.y=y;g.vy=0;g.ground=true;g.air=0;}return q;};
const dropIce=(q,melt)=>{if(q.gone)return;q.gone=true;G.floaters.splice(G.floaters.indexOf(q),1);q.m.visible=false;bank[q.key].push(q.m);for(let i=0;i<16;i++)G.drop(q.x+rnd(-q.half,q.half),q.y-rnd(0,q.h*.5),rnd(-1,1),rnd(-.5,1.8),rnd(.4,1.2));if(melt)for(let i=0;i<5;i++)G.soft(q.x+rnd(-q.half,q.half)*.8,q.y-rnd(0,.3),rnd(-.3,.3),rnd(.5,1.1),.3,.95,rnd(1,1.8),.5,.1,.4);sfx(melt?'steam':'icefree',melt?.35:.28,rnd(.95,1.1));};
const iceStep=dt=>{for(const q of ice){if(q.gone)continue;q.t+=dt;q.g=damp(q.g,1,q.sort==='pillar'?13:10,dt);const left=q.life-q.t,warn=left<2.6;if(q.ride){if(q.ride.gone){q.ride=null;}else q.y=Math.max(q.y0,q.ride.top);}else if(q.y0!==undefined&&q.y>q.y0)q.y=Math.max(q.y0,q.y-7*dt);
    if(left<=0){dropIce(q,q.hot);continue;}if(warn&&rnd()<dt*11)G.drop(q.x+rnd(-q.half,q.half),q.y-.2,rnd(-.2,.2),-.2,rnd(.5,1));
    const s=1+.10*Math.sin(Math.min(1,q.g)*PI)-(warn?.05*(1-left/2.6):0),shake=warn?Math.sin(q.t*46)*.016*(1-left/2.6):0,w=q.w*(.35+.65*q.g)*s,h=q.h*(q.sort==='pillar'?.5+.5*q.g:.55+.45*q.g);q.m.scale.set(w,h,1);q.m.position.set(q.x+shake,q.y+(q.top-.5)*h,0);const u=q.m.material.uniforms;u.op.value=Math.min(1,q.g*1.6)*(warn?.55+.45*left/2.6:1);u.glow.value=.55*Math.exp(-q.t*3.2)+.03;}
  for(let i=ice.length-1;i>=0;i--)if(ice[i].gone)ice.splice(i,1);};
const HOLD={village:{slab:9,pillar:14,step:22},falls:{slab:70,pillar:50,step:30},ember:{slab:9,pillar:12,step:18}};
const hold=(x,y,k)=>HOLD[placeAt(x,y).def.id]?.[k]||14;

// ---- A fountain that lifts her, and what stands on it ---------------------------------------------------------------------------
const cols=G.cols=[];
const addCol=(x,p)=>{for(const c of cols)c.life=Math.min(c.life,c.t+.3);const H=4.05,c={kind:'water',x,p,y0:p.level,H,t:0,life:5.2,half:.92,top:p.level};c.at=X=>!c.gone&&c.top>c.y0+.2&&Math.abs(X-c.x)<c.half?c.top:null;c.span=()=>[c.x-c.half,c.x+c.half];
  c.fx=fxPlay('jet',{order:2.7,loop:G.FX?.jet?.loop,rate:1.15,place:q=>{const W=G.FX.jet.w/G.FX.jet.h,h=H/.80,k=c.fall||1;q.m.scale.set(h*W*1.25,h*k,1);q.m.position.set(c.x,c.y0-.12+h*k/2,0);q.op=c.op??1;}});
  cols.push(c);G.floaters.push(c);G.ripple(x,0,-5,.5);sfx('waterrise',.5,1);sfx('spray',.3,.9);return c;};
const colStep=(dt,g)=>{for(const c of cols){if(c.gone)continue;c.t+=dt;const up=1-Math.pow(1-clamp(c.t/.52,0,1),3),left=c.life-c.t,dn=sstep(0,.55,left);c.fall=.12+.88*dn;c.op=sstep(0,.25,left);const was=c.top;c.top=c.y0+(c.H*up+.05*Math.sin(c.t*9)*up)*dn;c.v=(c.top-was)/Math.max(dt,.001);
    if(left<=0){c.gone=true;G.floaters.splice(G.floaters.indexOf(c),1);if(c.fx)c.fx.dead=true;G.ripple(c.x,0,-4,.5);continue;}
    if(rnd()<dt*60*dn){const a=rnd(-1,1);G.drop(c.x+a*.5,c.top-.05,a*rnd(.6,2.4),rnd(.3,2.2),rnd(.5,1.3));}if(rnd()<dt*22)G.soft(c.x+rnd(-.7,.7),c.y0+rnd(0,.3),rnd(-.7,.7),rnd(.2,.8),.2,.7,rnd(.6,1.1),.30);if(rnd()<dt*14)G.ripple(c.x+rnd(-.6,.6),rnd(-.4,.6),rnd(-1.4,-.4),.25);
    for(const s of ice)if(s.sort==='slab'&&!s.ride&&s.y0!==undefined&&Math.abs(s.x-c.x)<1.5&&left>1&&Math.abs(s.y0-c.y0)<1){s.ride=c;c.slab=s;}
    // Up she goes.
    if(!G.trip&&Math.abs(g.x-c.x)<(c.slab&&!c.slab.gone?c.slab.half:c.half)&&g.y<=Math.max(c.top,c.slab?.y||-99)+.28&&g.y>c.y0-1.8&&(g.ground||g.vy<2.5)&&left>.45){const y=c.slab&&!c.slab.gone?Math.max(c.top,c.slab.y0):c.top;if(y>g.y-.3){g.y=Math.max(g.y,y);if(c.v<0)g.y=y;g.ground=true;g.vy=0;g.air=0;}}
    for(const q of G.bubbles)if(Math.abs(q.x-c.x)<.9&&q.y<c.top+.5&&q.y>c.y0)q.vy=Math.max(q.vy,3);}
  for(let i=cols.length-1;i>=0;i--)if(cols[i].gone)cols.splice(i,1);};

// ---- Steam: puffs that hang in the air, a little warm ------------------------------------------------------------------------------
const steams=G.steams=[];
const addSteam=(puffs,y0,life,kind)=>{const s={kind,life,t:0,p:puffs.map(([x,y,s=1])=>({x,y,s,y0,cy:y0}))};steams.push(s);sfx('steam',.42,kind==='jet'?1.15:.95);if(G.FX?.steam&&kind!=='jet')for(const p of s.p.slice(0,1))fxPlay('steam',{order:4.5,rate:1.5,op:.75,place:q=>{const h=4.4;q.m.scale.set(h*G.FX.steam.w/G.FX.steam.h*1.3,h,1);q.m.position.set(p.x,y0+h/2-.15,0);}});return s;};
const steamStep=dt=>{for(const s of steams){s.t+=dt;const on=s.life-s.t;for(const [i,p] of s.p.entries()){const k=sstep(0,.75+.25*i,s.t);p.cy=p.y0+(p.y-p.y0)*k;p.on=on>.5&&k>.35;if(on>.7&&rnd()<dt*13*p.s)G.soft(p.x+rnd(-.42,.42)*p.s,p.cy+rnd(-.22,.22),rnd(-.25,.25),rnd(.05,.45),.34*p.s,rnd(.75,1.05)*p.s,rnd(1.3,2.1),.52,.10,.12);if(k<.9&&rnd()<dt*16)G.soft(p.x+rnd(-.2,.2),p.y0+rnd(0,.5),rnd(-.3,.3),rnd(1.2,2.6),.2,.75,rnd(.8,1.4),.42,.18,.2);}
    if(on<=0)s.gone=true;}for(let i=steams.length-1;i>=0;i--)if(steams[i].gone)steams.splice(i,1);};

// ---- A cloud to ride ------------------------------------------------------------------------------------------------------------------
const clouds=G.clouds=[],cloudBank={};
const addCloud=(x,y,vx)=>{while(clouds.filter(c=>!c.gone).length>=2)clouds.find(c=>!c.gone).life=0,clouds.find(c=>!c.gone).gone=true,sweep();const pl=placeAt(x,y),id=pl.def.id,B=cloudBank[id]=cloudBank[id]||[],m=B.pop()||cut(tx.cloud,[0,0,1,1],1,1,pl,3.55,{cold:1});m.visible=true;const c={kind:'cloud',id,x,y,vx,vy:0,t:0,life:20,half:1.12,m,dip:0,dv:0,heat:0,g:0};c.at=X=>!c.gone&&c.t>.12&&Math.abs(X-c.x)<c.half?c.y+c.dip:null;c.span=()=>[c.x-c.half,c.x+c.half];clouds.push(c);G.floaters.push(c);sfx('float',.3,.9);return c;};
const sweep=()=>{for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];if(!c.gone)continue;clouds.splice(i,1);G.floaters.splice(G.floaters.indexOf(c),1);c.m.visible=false;cloudBank[c.id].push(c.m);for(let k=0;k<9;k++)G.soft(c.x+rnd(-1,1),c.y+rnd(-.5,.1),rnd(-.4,.4),rnd(0,.5),.35,.9,rnd(.8,1.5),.5);}};
const cloudStep=(dt,g)=>{for(const c of clouds){c.t+=dt;c.g=damp(c.g,1,5,dt);const px=c.x,on=g.ground&&!G.trip&&Math.abs(g.y-(c.y+c.dip))<.34&&Math.abs(g.x-c.x)<c.half+.1;if(on&&!c.on){c.dv-=1.5;for(let i=0;i<5;i++)G.soft(g.x+rnd(-.4,.4),g.y+.05,rnd(-.9,.9),rnd(.2,.6),.2,.55,.8,.5);}c.on=on;
    c.heat=Math.max(0,c.heat-dt);c.vy=damp(c.vy,c.heat>0?1.75:0,2.2,dt);const d=G.draft?.(c.x,c.y);c.vx=damp(c.vx,U.uGust.value*2.4+(d?d[0]:0),.55,dt);const nx=c.x+c.vx*dt;c.x=G.block(nx,c.y-.7,c.x);if(Math.abs(c.x-nx)>1e-4)c.vx*=-.25;const Z=G.zone(c.y);c.x=clamp(c.x,Z.min,Z.max);c.y=Math.min(c.y+c.vy*dt,Z.y1-3);
    c.dv+=(-(c.dip+(on?.10:0))*60-c.dv*7)*dt;c.dip+=c.dv*dt;if(on){g.x+=c.x-px;g.y=c.y+c.dip;}
    const left=c.life-c.t,w=2.95*(.4+.6*c.g)*(1+.012*Math.sin(c.t*1.9)),h=1.40*(.4+.6*c.g)*(1+.02*Math.sin(c.t*1.5+1)+c.dip*.5);c.m.scale.set(w,h,1);c.m.position.set(c.x,c.y+c.dip+(.335-.5)*h+.02,0);c.m.material.uniforms.op.value=Math.min(1,c.g*1.3)*(left<3?.35+.65*sstep(0,3,left):1);c.m.material.uniforms.glow.value=c.heat>0?.18:.02;if(rnd()<dt*5)G.soft(c.x+rnd(-1.2,1.2),c.y-rnd(.2,.7),rnd(-.2,.2),rnd(-.1,.2),.25,.6,1.2,.28,c.heat>0?.5:0);if(left<=0)c.gone=true;}sweep();};

// ---- The great waterfall ------------------------------------------------------------------------------------------------------------------
const falls=G.falls={k:0,on:false,t:0,r:0};
const fallsBuild=()=>{const F=G.fallsAt,m=falls.m=cut(tx.icefall,[0,0,1,1],F.x1-F.x0,F.y0-F.y1,placeOf('falls'),1.5,{cold:1});m.position.set((F.x0+F.x1)/2,(F.y0+F.y1)/2,0);m.visible=false;m.material.uniforms.wp.value.w=1;G.floaters.push({kind:'ice',at:x=>falls.on&&falls.r>2.2&&Math.abs(x-F.x)<F.half?F.ledge:null,span:()=>[F.x-F.half,F.x+F.half]});};
const fallsStep=(dt,g)=>{const f=falls,F=G.fallsAt;if(!f.m)return;if(f.on){f.t-=dt;f.r=Math.min(18,f.r+dt*(6+f.r*2.4));if(f.t<4&&rnd()<dt*14)G.drop(F.x+rnd(-1.5,1.5),rnd(-2,6),0,-.5,rnd(.6,1.3));if(f.t<=0)thaw();}else f.r=Math.max(0,f.r-dt*(4+f.r*1.6));f.m.visible=f.r>.02;const u=f.m.material.uniforms;u.wp.value.z=f.r;u.op.value=1;u.glow.value=damp(u.glow.value,.03,2,dt);
  // The falling water is heavy: it bursts her bubble and presses her down.
  f.hit=0;if(f.r<4&&g.y>-20&&g.x>F.a&&g.x<F.b&&g.y>-3.5&&!G.trip){f.hit=1;if(!g.ground){if(g.floating||g.floatT>0){if(g.floating)sfx('pop',.5,1);g.floating=false;g.floatT=0;}g.vy=Math.min(g.vy,damp(g.vy,-9,7,dt));g.vx*=Math.exp(-2.2*dt);}if(rnd()<dt*44)G.drop(g.x+rnd(-.4,.4),g.y+rnd(1.2,1.8),rnd(-1.8,1.8),rnd(.2,2.),rnd(.5,1.3));}
  if(!f.on&&f.r<3&&G.here?.def.id==='falls'&&rnd()<dt*9)G.soft(F.x+rnd(-1.6,1.6),-3.2+rnd(0,.4),rnd(-.8,.8),rnd(.2,.8),.35,1.1,rnd(1.2,2.2),.24);};
const freezeFalls=(x,y)=>{falls.on=true;falls.t=60;falls.r=Math.max(falls.r,.3);falls.m.material.uniforms.wp.value.set(x,y,falls.r,1);falls.m.material.uniforms.glow.value=.5;sfx('icecave',.55,1);sfx('icebridge',.45,.9);G.buzz?.(260,.2,.4);G.say?.('icefall');};
const thaw=()=>{falls.on=false;sfx('icefree',.5,.8);for(let i=0;i<40;i++)G.drop(G.fallsAt.x+rnd(-1.6,1.6),rnd(-3,7),rnd(-1,1),rnd(-1,1),rnd(.6,1.5));};

// ---- Steam from the stone cones, and air that carries ----------------------------------------------------------------------------------------
const jets=G.jetSpots.map(j=>({...j,t:-j.off,s:null})),L0=()=>G.pools[2].level;
const jetStep=(dt,time)=>{if(!placeOf('ember'))return;for(const j of jets){const c=((time+j.off)%j.every);if(c<dt*1.5&&(!j.s||j.s.gone))j.s=addSteam([[j.x,L0()+2.2,1.05]],j.y+.05,3.6,'jet');}};
G.draft=(x,y)=>{if(y>-20)return null;for(const v of G.vents){const d=(x-v.x)/v.w;if(Math.abs(d)<1.15&&y>v.y0&&y<v.y1){const top=1-sstep(v.y1-1.6,v.y1,y);return [-d*.55,v.v*(1-.45*d*d)*top+.02];}}
  for(const s of steams)for(const p of s.p){const d=(x-p.x)/.9;if(Math.abs(d)<1&&y>p.y0&&y<p.cy+2.4&&s.life-s.t>.5)return [-d*.4,2.6*(1-.4*d*d)];}return null;};

// ---- What each breath does to what it meets -----------------------------------------------------------------------------------------------------
// aim() finds the best thing in front of her. Each entry: where it is, how much it is wanted, what happens.
const kettleNear=()=>G.kettles.filter(k=>k.m);
const AIM={
 frost(g,C){for(const c of cols)if(!c.gone&&c.top>c.y0+1)C.push([c.x,c.y0+Math.min(c.top-c.y0,2.4),-3,()=>{const h=c.top-c.y0,pl=placeAt(c.x,c.y0).def.id;c.gone=true;if(c.fx)c.fx.dead=true;G.floaters.splice(G.floaters.indexOf(c),1);if(c.slab&&!c.slab.gone)dropIce(c.slab);const q=addIce('pillar',c.x,c.top,{h:h+.62,life:hold(c.x,c.y0,'pillar'),hot:c.p.hot});q.g=.55;sfx('icebridge',.55,1);sfx('frost',.4,1.1);G.did?.('pillar');}]);
   for(const s of steams)if(s.p.some(p=>p.on)){const p=s.p.reduce((a,b)=>Math.hypot(a.x-g.x,a.cy-g.y-1.2)<Math.hypot(b.x-g.x,b.cy-g.y-1.2)?a:b);C.push([p.x,p.cy,-2.6,()=>{s.gone=true;s.p.forEach((p,i)=>G.after(.02+i*.11,()=>{addIce('step',p.x,p.cy,{life:hold(p.x,p.cy,'step')-i*.4});sfx('icefree',.32,1.2+i*.14);}));sfx('frost',.4,1.05);G.did?.('steps');}]);}
   for(const c of clouds)C.push([c.x,c.y,-1.2,()=>{c.gone=true;addIce('step',c.x,c.y+c.dip,{w:2.4,h:1.0,half:1.08,life:hold(c.x,c.y,'step')});sfx('frost',.4,1);}]);
   for(const q of G.bubbles)if(!q.dead&&!q.held)C.push([q.x,q.y,-1.4,()=>{const y=q.y+.28;q.lit=0;G.popBubble(q,true);addIce('step',q.x,y,{life:hold(q.x,y,'step')});sfx('frost',.45,1.2);G.did?.('ball');}]);
   const F=G.fallsAt;if(falls.m&&!falls.on&&g.y>-20){const x=clamp(g.x,F.a+.1,F.b-.1),y=clamp(g.y+1.2,-3,8);C.push([x,y,-.9,()=>freezeFalls(x,y)]);}
   const p=G.poolAt(clamp(g.x+g.face*1.4,-99,99),g.y,1.2);if(p){const on=ice.find(q=>q.sort==='slab'&&!q.gone&&Math.abs(q.x-g.x)<q.half+.1&&Math.abs(q.y-g.y)<.4);let x=on?on.x+g.face*(on.half*2-.12):g.ground&&g.y>p.level+.4?g.x+g.face*1.9:g.x+g.face*1.1;x=clamp(x,p.a+1.35,p.b-1.35);C.push([x,p.level,-.2+(g.y-p.level>3?2:0),()=>{const old=ice.find(q=>q.sort==='slab'&&!q.gone&&Math.abs(q.x-x)<.9&&Math.abs(q.y0-p.level-.12)<.2);if(old){old.t=0;old.g=.8;}else addIce('slab',x,p.level+.12,{y0:p.level+.12,life:hold(x,p.level,'slab'),hot:p.hot});G.ripple(x,0,-1.2,.4);sfx('icebreath',.36,1.1);sfx('icefree',.3,1.1);G.did?.('slab');}]);}
   for(const k of kettleNear())if(k.fire&&!k.done)C.push([k.x,k.y+1.4,.6,()=>{k.out('cold');}]);},
 blaze(g,C){for(const k of kettleNear())if(!k.done&&!(k.fire&&k.ice<=0))C.push([k.x,k.y+(k.ice>0?1.5:.45),-2.2,()=>k.burn()]);
   for(const q of G.lamps)if(!q.on&&!q.coming&&Math.abs(q.pos.y-g.y)<8)C.push([q.pos.x,q.pos.y,-.9,()=>{G.light(q);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);sfx('star',.36,.9);}]);
   for(const c of clouds)C.push([c.x,c.y-.3,-1.6,()=>{c.heat=2.1;c.life=Math.max(c.life,c.t+8);sfx('float',.4,1.1);G.did?.('lift');}]);
   for(const q of G.bubbles)if(!q.on&&!q.held&&!q.dead)C.push([q.x,q.y,-1.3,()=>{q.on=true;q.life=Math.max(q.life,q.t+11);q.wob=.7;G.burst({x:q.x,y:q.y,z:.1},16);sfx('star',.36,1.1);}]);
   for(const q of ice)if(!(g.ground&&Math.abs(g.y-q.y)<.3&&Math.abs(g.x-q.x)<q.half+.1))C.push([q.x,q.y-(q.sort==='pillar'?1:0),1.2,()=>{const x=q.x,y=q.y;dropIce(q,true);if(q.sort==='slab'||q.sort==='pillar')addSteam([[x,(q.y0??y)+1.9]],(q.y0??y)-.1,5,'pool');}]);
   if(falls.on&&falls.r>6&&!(g.ground&&Math.abs(g.y-G.fallsAt.ledge)<.3&&Math.abs(g.x-G.fallsAt.x)<2))C.push([clamp(g.x,33,35.5),clamp(g.y+1.2,-3,8),2.6,()=>thaw()]);
   const p=G.poolAt(clamp(g.x+g.face*1.4,-99,99),g.y,1.2);if(p){const x=clamp(g.x+g.face*1.9,p.a+.9,p.b-.9);C.push([x,p.level,.5,()=>{addSteam([[x,p.level+1.55],[x+g.face*1.25,p.level+3.05]],p.level,7.5,'pool');G.ripple(x,0,2.2,.4);G.did?.('steam');}]);}},
 splash(g,C){for(const k of kettleNear())if(!k.done&&k.water<1)C.push([k.x+.1,k.y+2.35,-2.2,()=>k.fill()]);
   const c=G.crack;if(g.y<-20)C.push([c.x-.2,c.y+.05,-1.6,()=>{addSteam(c.puffs,c.y+.05,8.5,'crack');c.heat=0;G.did?.('crack');for(let i=0;i<14;i++)G.drop(c.x+rnd(-.3,.3),c.y+.1,rnd(-2,2),rnd(1,3.5),rnd(.5,1.2));}]);
   const p=G.poolAt(clamp(g.x+g.face*1.2,-99,99),g.y,.9)||G.poolAt(g.x,g.y,.2);if(p){const over=g.x>p.a+.1&&g.x<p.b-.1&&g.y<p.level+4.4,x=clamp(over?g.x+g.face*(g.ground?.25:.1):g.x+g.face*1.9,p.a+1.25,p.b-1.25);C.push([x,p.level+.2,-.6,()=>{addCol(x,p);G.did?.('column');}]);}},
 lucky(g,C){for(const s of steams)if(s.p.some(p=>p.on)){const p=s.p.filter(p=>p.on).reduce((a,b)=>a.cy<b.cy?a:b);C.push([p.x,p.cy,-2.4,f=>{s.gone=true;addCloud(p.x,p.cy,f*1.5);G.did?.('cloud');}]);}
   for(const c of clouds)C.push([c.x,c.y,-1.5,f=>{c.vx+=f*3.4;c.life=Math.max(c.life,c.t+9);}]);
   for(const q of G.bubbles)if(!q.dead&&!q.held)C.push([q.x,q.y,-1,f=>{q.vx+=f*4.2;q.wob=1;}]);}};
G.aim=(id,g)=>{const C=[];AIM[id]?.(g,C);let best=null,bd=99;for(const [x,y,w,fn] of C){const dx=(x-g.x)*g.face,dy=y-(g.y+1.2);if(dx<-1.15)continue;if(Math.abs(dx)>5.4||Math.abs(dy)>4.6)continue;const d=Math.hypot(dx,dy)*.8+w+(dx<-.2?1.4:0);if(d<bd){bd=d;best={x,y,fn};}}
  // Nothing in front of her: the dragon looks behind her too.
  if(!best)for(const [x,y,w,fn] of C){const dx=(g.x-x)*g.face,dy=y-(g.y+1.2),d=Math.hypot(dx,dy)+w;if(dx<0||dx>4||Math.abs(dy)>4||d>=bd)continue;bd=d;best={x,y,fn};}return best;};
// Wind can be seen: it draws a few bright lines, and carries snow and steam along.
const winds=[];const windLine=(x,y,f,ang=0)=>{let q=winds.find(q=>q.free);if(!q){if(winds.length>4)return;const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,blendDst:T.OneFactor,uniforms:{...U,a:{value:0},sd:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float a,sd,uDread;varying vec2 v;void main(){float o=0.;for(int i=0;i<6;i++){float n=float(i)+sd,y=.5+(fract(n*.619)-.5)*.62*(.35+.65*v.x)+.06*sin(v.x*(5.+2.*fract(n*.37))+n*2.1)+.03*sin(v.x*13.+n*5.)*v.x;float h=a*1.75-fract(n*.43)*.45,s=smoothstep(h-.55,h-.05,v.x)*smoothstep(h+.02,h-.04,v.x);o+=s*exp(-pow((v.y-y)*(95.-45.*fract(n*.71)),2.))*(.5+.5*fract(n*.29));}gl_FragColor=vec4(mix(vec3(1.,.98,.95),vec3(.6,.75,1.),uDread),o*.60*smoothstep(0.,.08,v.x));}`}));m.frustumCulled=false;m.renderOrder=4.65;scene.add(m);q={m,u:m.material.uniforms};winds.push(q);}q.free=false;q.t=0;q.m.visible=true;q.u.sd.value=rnd(0,40);q.m.position.set(x+Math.cos(ang)*f*2.6,y+Math.sin(ang)*2.6,.1);q.m.scale.set(5.4*(f<0?-1:1),2.3,1);q.m.rotation.z=ang*f;q.m.material.side=T.DoubleSide;return q;};
const windStep=dt=>{for(const q of winds){if(q.free)continue;q.t+=dt/.75;q.u.a.value=q.t;if(q.t>=1.25){q.free=true;q.m.visible=false;}}};
G.gustAt=(x,y,f,down)=>{windLine(x,y,down?1:f,down?-PI/2:0);sfx('wind',down?.30:.42,rnd(.95,1.08));U.uGust.value=Math.max(U.uGust.value,down?.2:.5);for(let i=0;i<12;i++){const a=rnd(-.35,.35);if(down)G.soft(x+rnd(-.4,.4),y+rnd(-.2,.3),rnd(-1.2,1.2),rnd(-3.4,-1),.12,.5,rnd(.4,.8),.34);else{G.soft(x+rnd(0,.6)*f,y+a,f*rnd(3,7),a*2,.10,.55,rnd(.5,.9),.26);}}
  if(!down){for(const s of SP)if(s.t>0&&(s.x-x)*f>-.3&&(s.x-x)*f<5&&Math.abs(s.y-y)<1.8)s.vx+=f*rnd(2,4);for(const q of G.lamps)if(!q.post&&(q.pos.x-x)*f>0&&(q.pos.x-x)*f<5&&Math.abs(q.pos.y-y)<2)q.v+=f*2.4;}};
G.fxAll=()=>fxPool;G.streamFx=stream;G.addSteam=addSteam;G.addCloud=addCloud;G.addIce=addIce;G.addCol=addCol;G.freezeFalls=freezeFalls;
G.elemsBuild=async(sc,id)=>{scene=sc;if(id==='village'){await G.loadTx(['puffs','charms','slab','pillar','steps','cloud',...Object.keys(G.FX||{}).map(k=>'fx-'+k)]);softBuild();}if(id==='falls'){await G.loadTx(['icefall']);fallsBuild();}};
// Things that happen a moment later, in the game's own time.
const later=[];G.after=(t,f)=>later.push({t,f});const laterStep=dt=>{for(const q of later)q.t-=dt;for(let i=0;i<later.length;i++)if(later[i].t<=0){later.splice(i--,1)[0].f();}};
G.elemsStep=(dt,time,g)=>{laterStep(dt);jetStep(dt,time);colStep(dt,g);iceStep(dt);steamStep(dt);cloudStep(dt,g);fallsStep(dt,g);softStep(dt);fxStep(dt);windStep(dt);};
G.elemsClear=()=>{for(const q of [...ice])dropIce(q);for(const c of cols){c.life=0;}for(const s of steams)s.gone=true;for(const c of clouds)c.gone=true;falls.on=false;falls.r=0;};
})(window.W);
