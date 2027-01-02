// The great wheel, the chains it winds in, the small wheel in the pit that drives it, and Gold in the middle.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,W=G.WH,DR=G.DR,tx=G.tx,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l),spr=(...a)=>G.spr(...a);
const {prop,op,puffs,drops,ring,rope,say,finds,hands,was,pic,on,need,arm,bar,line,aim,close,bubbleTakes}=G.tk;
const over={transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
// ---- The great wheel: one flame and one tooth were painted; the rest is the same picture, turned. ------------------------------------------------------
const Q=G.wheel={rot:0,v:7,to:7,jerk:0,lit:0,lag:0};
const WF=()=>G.LOOK+`uniform sampler2D wi,wt;uniform vec4 w,z;varying vec2 vP;
  void main(){vec2 d=(vP-w.xy)/w.z;float r=length(d);if(r<z.x||r>min(z.y,1.006))discard;float ed=z.y<1.?smoothstep(z.y,z.y-.004,r):1.;float a=degrees(atan(d.x,d.y))-w.w;vec2 dx=dFdx(d),dy=dFdy(d);float q=57.29578/max(r*r,.0004);vec2 gx=vec2((d.y*dx.x-d.x*dx.y)*q,dot(d,dx)/max(r,.02)),gy=vec2((d.y*dy.x-d.x*dy.y)*q,dot(d,dy)/max(r,.02));
    const float R1=.22,R2=.905,T1=.86,T2=1.004;vec4 c=vec4(0.);if(r<R2)c=textureGrad(wi,vec2(a/30.+.5,clamp((r-R1)/(R2-R1),.004,.996)),gx/vec2(30.,R2-R1),gy/vec2(30.,R2-R1));
    if(r>T1){vec4 t=textureGrad(wt,vec2(a/20.+.5,clamp((r-T1)/(T2-T1),.004,.996)),gx/vec2(20.,T2-T1),gy/vec2(20.,T2-T1));t.a*=smoothstep(.875,.895,r);c=vec4(mix(c.rgb,t.rgb,t.a),max(c.a,t.a));}
    if(c.a<.01)discard;float k=gone(vP),f=fest(vP);vec3 o=c.rgb*mix(vec3(.50,.54,.84),vec3(1.10,.96,.82),f)*mix(1.,.34,k);
    // The light in the middle runs out along the flames.
    float g=z.z*smoothstep(z.z*1.25,z.z*.55,r)*(.85+.15*sin(r*16.-uT*3.+a*.2));o+=c.rgb*vec3(1.5,.92,.36)*g*.95;o+=c.rgb*lamps(vP)*.5;float al=c.a*z.w*ed;gl_FragColor=vec4(o*al,al);}`;
const disc=(r0,r1,order,fs=q=>q,more={})=>{const u={...more,...U,...G.mural,wi:{value:tx.wheelin},wt:{value:tx.wheelteeth},w:{value:new T.Vector4(W.x,W.y,W.R,0)},z:{value:new T.Vector4(r0,r1,0,1)}},s=W.R*Math.min(r1,1.01)*2,m=new T.Mesh(new T.PlaneGeometry(s,s),new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec2 vP;varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;vP=vWp.xy;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',fragmentShader:fs(WF())}));m.position.set(W.x,W.y,0);m.frustumCulled=false;m.renderOrder=order;G.scene.add(m);return {m,u};};
G.wheelDisc=disc;
// It holds the islands until the last chain is off; each one that breaks lets it jump back a notch.
G.wheelJerk=(k=1)=>{Q.jv=-46*k;G.shake=Math.max(G.shake||0,.9*k);tone('wheeljerk',.9,1);tone('clank',.5,.5);G.buzz?.(500,.9,.5);for(let i=0;i<10;i++){const a=rnd(0,6.28);G.soft(W.x+Math.cos(a)*W.R,W.y+Math.sin(a)*W.R,rnd(-2,2),rnd(-1,2),.4,1.6,rnd(1,2),.35);}};
const wheelStep=(dt,time)=>{Q.v=damp(Q.v,was.wheel?0:Q.to,was.wheel?1.1:1,dt);Q.jv=(Q.jv||0)+(-Q.jerk*60-(Q.jv||0)*5)*dt;Q.jerk+=Q.jv*dt;Q.rot=(Q.rot+Q.v*dt)%360;if(G.beacon!==undefined)Q.rot=G.beacon;const r=Q.rot+Q.jerk*.35;
  Q.lit=damp(Q.lit,was['g-gold']?.34+.17*G.doneN()+(G.beaconOn?1:0):0,.8,dt);for(const d of [Q.back,Q.front])if(d){d.u.w.value.w=r;d.u.z.value.z=Q.lit;}
  const g=G.girl;if(Q.front){const still=!!was.wheel;Q.front.m.renderOrder=still?2.2:3.5;}
  if(Math.abs(Q.v)>.5){const d=Math.hypot(Math.max(0,Math.abs(g.x-W.x)-W.R),Math.max(0,Math.abs(g.y-W.y)-W.R));G.loopVol.wheelturn=Math.max(G.loopVol.wheelturn||0,.45*Math.min(1,Q.v/6)*Math.exp(-d/16)*(g.y<-4.4?.7:1));G.loopVol.chainpull=.34*Math.min(1,Q.v/6)*Math.exp(-Math.abs(d-6)/12);}if(G.lightOn)G.loopVol.beam=.5;};
// While it turns, the flames sweep round Gold's stone and let nobody through.
const WALL={on:true,a:W.x-4.3,b:W.x+4.3,lo:()=>G.FL[1]-.2,hi:()=>G.FL[1]+13};G.walls.push(WALL);

// ---- Chains -----------------------------------------------------------------------------------------------------------------------------------------------------
const CL=1672/174,NP=300;
const CF=()=>G.LOOK+`uniform sampler2D map;uniform vec4 h,o;uniform float wd;varying vec3 v;void main(){if(v.z<.01)discard;vec4 c=texture2D(map,vec2(v.x/(wd*${CL.toFixed(4)})-o.x,clamp(v.y,.01,.99)),-.5);c.a*=v.z*o.y;if(c.a<.02)discard;float k=gone(vWp.xy),f=fest(vWp.xy);vec3 a=c.rgb;float l=dot(a,vec3(.3,.6,.1));
   vec3 s=a*mix(vec3(.72,.82,1.25),vec3(1.25,1.06,.92),f)*mix(1.,.40,k)+vec3(.030,.042,.085)*(.4+l);s+=a*vec3(1.5,.8,.3)*lamps(vWp.xy)*.9;for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 d=Fl[i].xy-vWp.xy;float d2=dot(d,d);s+=a*Fc[i]*Fl[i].w*1.25/(1.+d2*2.2)*smoothstep(16.,4.,d2);}
   float e=(v.x-h.y)/h.z,ho=h.x*exp(-e*e),fr=h.w*exp(-e*e*.55);float n=noise(vWp.xy*3.1+uT*.4)*.5+.5;s=mix(s,(l*1.5+.20)*mix(vec3(2.3,.42,.06),vec3(2.9,1.75,.62),ho*ho)*(.8+.3*n),clamp(ho*1.15,0.,1.));
   s=mix(s,(l*1.1+.16)*vec3(.62,.94,1.25)+vec3(.05,.10,.15)*n,clamp(fr,0.,.85));float wet=smoothstep(.12,-.5,vWp.y-o.w)*step(-50.,o.w);s=mix(s,s*vec3(.34,.62,.84)+vec3(.004,.020,.042),wet*.8);
   // Cracks run through the links before they part.
   if(o.z>0.){float q=abs(noise(vec2(v.x*3.7,v.y*5.))-.5);s=mix(s,vec3(2.4,2.1,1.7),smoothstep(.05,.0,q)*o.z*exp(-e*e*2.));}gl_FragColor=vec4(s*c.a,c.a);}`;
const strip=G.tk.strip=(w,order,N=NP)=>{const p=new Float32Array(N*6),q=new Float32Array(N*6),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('q',new T.BufferAttribute(q,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  const u={...U,...G.mural,map:{value:tx.chain6},h:{value:new T.Vector4(0,0,3,0)},o:{value:new T.Vector4(0,1,0,-99)},wd:{value:w}},m=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:u,vertexShader:'attribute vec3 q;varying vec3 v;varying vec3 vWp;void main(){v=q;vWp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:CF()}));m.frustumCulled=false;m.renderOrder=order;G.scene.add(m);
  // P: points; e(x, y, i): how solid it is there; s0: how far along the chain the first point lies.
  return {m,u,put(P,e,s0=0){const n=Math.min(P.length,N);let s=s0;for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2,[x,y]=P[i];if(i)s+=Math.hypot(x-P[i-1][0],y-P[i-1][1]);const k=e?e(x,y,i,s):1;p.set([x-nx,y-ny,.01,x+nx,y+ny,.01],i*6);q.set([s,0,k,s,1,k],i*6);}g.attributes.position.needsUpdate=g.attributes.q.needsUpdate=true;g.setDrawRange(0,Math.max(0,n-1)*6);return s;}};};
// Through these points, hanging a little between them: [x, y, how deep the way to the next one sags].
const path=G.tk.path=(R,step=.6)=>{const P=[];for(let i=0;i<R.length-1;i++){const [a,b,g=0]=R[i],[c,d]=R[i+1],n=Math.max(2,Math.ceil(Math.hypot(c-a,d-b)/step));for(let k=0;k<n;k++){const t=k/n;P.push([a+(c-a)*t,b+(d-b)*t-g*4*t*(1-t)]);}}const e=R[R.length-1];P.push([e[0],e[1]]);return P;};
// Where a chain from this point first touches the rim. up: over the top, otherwise underneath. Then it lies on the rim for a while.
const rim=(x,y,up)=>{const R=W.R*.985,d=Math.hypot(x-W.x,y-W.y),a0=Math.atan2(y-W.y,x-W.x),b=Math.acos(clamp(R/d,-1,1)),s=up===(Math.cos(a0)<0)?-1:1;let a=a0+s*b;const L=[];for(let i=0;i<=16;i++){const q=a-i*.085;L.push([W.x+Math.cos(q)*R,W.y+Math.sin(q)*R]);}return L;};
const chains=G.chains={};
// k: name. route(): the points up to the rim, the last of which is where it heads for the wheel. front(x, y): how much of it is in front of the painting. knot(): where it can break.
const chain=G.tk.chain=(k,o)=>{const C=chains[k]={k,w:1.18,hot:0,heat:0,cold:0,crack:0,scroll:0,t:0,...o,done:false};
  C.shape=()=>{const R=C.route(),e=R[R.length-1];C.P=path(R).concat(rim(e[0],e[1],!!o.up).slice(1));const [x,y]=C.knot();let s=0,b=1e9,bs=0;C.P.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-C.P[i-1][0],p[1]-C.P[i-1][1]);const d=Math.hypot(p[0]-x,p[1]-y);if(d<b){b=d;bs=s;C.bi=i;}});C.bs=bs;};
  C.build=()=>{if(C.back)return;C.back=strip(C.w,-5.4);C.fr=strip(C.w,o.order||2.32);if(o.water!==undefined)for(const q of [C.back,C.fr])q.u.o.value.w=o.water;if(was['c-'+k])C.stub();else C.shape();};
  // Long gone: only a short end still hangs there.
  C.stub=()=>{C.done=true;const [x,y]=C.route()[0],n=C.stubLen??4;C.P=[];for(let i=0;i<=n/.5;i++)C.P.push([x+.05*Math.sin(i),y-i*.5]);C.B=null;C.hot=C.cold=0;C.rest=true;if(C.fr)draw(C,0);};
  // Heat. kept: as long as something goes on heating it.
  C.warm=(kept)=>{if(C.done)return;if(C.hot<.1){tone('chainhot',.6,1);puffs(...C.knot(),7,{warm:.5});}C.hot=1;C.kept=kept?.25:0;C.cold=0;if(!C.toldH){C.toldH=true;say('chainhot');}};
  C.chill=()=>{if(C.done)return'done';if(C.hot>.22){if(C.kept>0&&!C.force){tone('steam',.5,1);puffs(...C.knot(),9);say('toohot');return'kept';}if(C.needPull&&!C.pulled){C.crack=1;C.hot=0;C.cold=1;tone('crackice',.7,1);tone('steam',.5,1);puffs(...C.knot(),12);return'crack';}C.snap();return'snap';}C.cold=1;tone('frost',.45,.9);say('chaincold');return'cold';};
  C.snap=()=>{if(C.done)return;C.done=true;C.t=0;const [x,y]=C.P[C.bi],i=C.bi;was['c-'+k]=1;
    C.A=body(C.P.slice(0,i+1),true);C.B=body(C.P.slice(i),false);C.sB=C.bs;tone('chainbreak',1,1);tone('steam',.6,.8);G.shake=1;G.buzz?.(500,1,.8);ring(x,y,0xffd08a,40,1.7);ring(x,y,0x9ad8ff,26,1.2);puffs(x,y,14,{v:1.6});
    for(let n=0;n<9;n++)bits.push({m:link(n%4),x:x+rnd(-.6,.6),y:y+rnd(-.3,.3),vx:rnd(-5,5),vy:rnd(1,8),r:rnd(0,6),w:rnd(-9,9),t:0});G.focus={x,y:y-.6,vh:12.5,t:1.5};G.cheerK=k;
    G.after(.55,()=>G.wheelJerk(1));G.hud();G.story?.did('chain-'+k);};
  C.build();return C;};
// Loose chain: points that hold each other, and fall.
const body=(P,held)=>({held,N:P.map(([x,y])=>({x,y,px:x,py:y})),L:P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1]))});
const fall=(B,dt,rest)=>{const N=B.N,h=Math.min(dt,1/40);for(let i=0;i<N.length;i++){const p=N[i];if(i===0&&B.held)continue;const vx=(p.x-p.px)*(rest?.97:.995),vy=(p.y-p.py)*(rest?.97:.995);p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy-24*h*h;}
  for(let n=0;n<14;n++)for(let i=0;i<B.L.length;i++){const a=N[i],b=N[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,e=(d-B.L[i])/d;if(i===0&&B.held){b.x-=dx*e;b.y-=dy*e;}else{a.x+=dx*e*.5;a.y+=dy*e*.5;b.x-=dx*e*.5;b.y-=dy*e*.5;}}};
const bits=[];const link=n=>{const m=pic('link-'+'abcd'[n],G.here,0,0,n<2?.95:.6,4.66);return m;};
const draw=(C,dt)=>{const fx=C.front,f=(x,y)=>fx(x,y);if(C.rest){C.fr.put(C.P,()=>1);C.back.m.visible=false;C.fr.m.visible=true;return;}
  C.back.m.visible=C.fr.m.visible=true;
  if(!C.done){C.back.put(C.P,(x,y)=>C.hideBack?.(x,y)?0:1);C.fr.put(C.P,f);}
  else{const A=C.A.N.map(p=>[p.x,p.y]),fa=1-sstep(1.1,2.6,C.t);
    // The island's end keeps a few links; the wheel's end drops into the clouds.
    const keep=(C.stubLen??4)/.6;C.fr.put(A,(x,y,i)=>(i<keep?1:fa)*Math.max(f(x,y),.98));const P=C.B.N.map(p=>[p.x,p.y]);C.back.put(P,()=>1-sstep(2.2,3.4,C.t),C.sB);if(C.t>6)C.stub();}};
const seen=C=>{const g=G.girl,f=G.focus;return C.box.some(([a,b,lo,hi])=>g.x>a-24&&g.x<b+24&&g.y>lo-16&&g.y<hi+16||f&&f.x>a-20&&f.x<b+20);};
const chainStep=(dt,time)=>{for(const k in chains){const C=chains[k];C.t+=dt;const on=seen(C);if(!on&&!(C.done&&C.t<6)){C.back.m.visible=C.fr.m.visible=false;continue;}
   if(!C.rest){C.kept=Math.max(0,(C.kept||0)-dt);if(C.hot>0&&!(C.kept>0))C.hot=Math.max(0,C.hot-dt/(G.D.soft?30:14));C.heat=damp(C.heat,C.hot,3,dt);C.cold=damp(C.cold,C.crack?1:0,C.crack?8:.35,dt);
     if(C.heat>.06){const [x,y]=C.P[C.bi]||C.knot();if(!C.done){G.glows.push({x,y,k:C.heat,c:0xff6a24,m:4.2,pr:4});if(rnd()<dt*14*C.heat)G.spark(x+rnd(-2,2)*.8,y+rnd(-.4,.4),.1,rnd(-.4,.4),rnd(.5,1.8),[2.2,.9,.2],rnd(.4,.9),.4,1);if(rnd()<dt*5*C.heat)G.soft(x+rnd(-1.6,1.6),y+.4,rnd(-.3,.3),rnd(.5,1.2),.2,.7,rnd(.8,1.4),.24,.6,.2);}}
     if(C.done){fall(C.A,dt);fall(C.B,dt);if(C.t>1.2)fall(C.A,dt*.5,true);}
     else{if(C.move)C.shape();if(!was.wheel)C.scroll+=Q.v*PI/180*W.R*dt/(C.w*CL);}}
   C.back.u.o.value.x=C.scroll;const bs=C.bs||0;for(const q of [C.back,C.fr]){q.u.h.value.set(C.done?C.heat*(1-sstep(.2,1.6,C.t)):C.heat,bs,2.6,C.done?0:C.cold);q.u.o.value.z=C.crack&&!C.done?1:0;}draw(C,dt);}
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;b.vy-=19*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt;b.m.position.set(b.x,b.y,0);b.m.rotation.z=b.r;b.m.material.uniforms.glow.value=1.6*Math.exp(-b.t*2.2);op(b.m,1-sstep(1.1,1.7,b.t));if(b.t>1.7){G.scene.remove(b.m);b.m.geometry.dispose();bits.splice(i,1);}}};
// What everybody can do to a chain within reach.
aim((id,g,C)=>{for(const k in chains){const c=chains[k];if(c.done||c.hid?.()||c.crack)continue;const [x,y]=c.knot();if(id==='blaze')C.push([x,y,-2.2,()=>{if(c.fire?.()===false)return;c.warm();}]);if(id==='frost')C.push([x,y,c.hot>.22?-2.6:-.4,()=>c.chill()]);if(id==='gold')C.push([x,y,2,()=>{say('goldchain');}]);}});

// ---- Small chains between the rocks where she lands -------------------------------------------------------------------------------------------------------------------
const thin=[];on('landing',async()=>{await base();const L=[[[-116.5,4.0,.9],[-109.6,2.2]],[[-112.4,0,.8],[-106.3,-2.0]],[[-104.9,2.5,.9],[-99.9,3.7]],[[-101.6,-2.2,.7],[-96.5,-3.3]],[[-95.6,4.0,.6],[-91.4,2.2]]];for(const R of L){const s=strip(.36,-.5,60);s.put(path(R,.3));thin.push(s);}});

// ---- The wheel is there from the start: its light stands over everything ---------------------------------------------------------------------------------
let ready=null;const base=G.tk.chainBase=()=>ready||(ready=(async()=>{const q=['wheelin','wheelteeth','chain6'];await Promise.all(q.map(async n=>{if(!tx[n])tx[n]=await G.tex(n,{repeat:1});}));await need('link-a','link-b','link-c','link-d','ring6');Q.back=disc(.221,2,-5.5);Q.front=disc(.221,.2825,3.5);Q.glow=spr(0xffc24a,16,0,-5.45);Q.glow.position.set(W.x,W.y,0);})());

// ---- The pit: a beetle runs in a wheel after a lantern it can never reach ---------------------------------------------------------------------------------------
const D=G.drum={ph:'run',t:0,rot:0,v:1.25,x:DR.x+.5,y:DR.y-3.95,lx:DR.x+3.35,ly:DR.y-2.35,bt:0};
// Crates as steps, so that she gets out of the pit with small jumps too.
on('pitl',async pl=>{await need('crate6','crates6');prop('crate6',pl,-20.57,-12.2,2.0,2.31);prop('crates6',pl,-14.55,-14.62,2.1,2.31);});
on('pitr',async pl=>{await need('crate6','crates6');const m=prop('crate6',pl,20.27,-11.65,2.0,2.31);m.scale.x*=-1;m.material.side=THREE.DoubleSide;prop('crates6',pl,14.1,-14.24,2.1,2.31);});
on('pitr',async pl=>{await base();await need('drum6','rlamp-on','iceblock6','foe-beetle','foe-beetle-m','hook6');D.m=pic('drum6',pl,DR.x,DR.y,DR.R*2,2.3);D.b=G.actor('beetle',pl,2.34);D.b.go('walk');
  D.lamp=pic('rlamp-on',pl,D.lx,D.ly,.86,2.37);D.lg=spr(0xffb450,3.2,.5,2.36);D.pole=rope(1,.17,2.36,[.56,.36,.18]);line(D.pole,8.3,-8.95,D.lx+.05,D.ly+1.05);D.hang=strip(.20,2.361,12);
  D.ice=pic('iceblock6',pl,DR.x,DR.y-5.35,8.6,2.45);op(D.ice,0);
  // The belt to the great wheel: two strands of chain that go up through the broken floor.
  D.belt=[strip(.46,2.24,60),strip(.46,2.24,60)];D.ok=true;if(was.wheel)stopped();});
const stopped=()=>{D.ph='stop';D.v=0;op(D.ice,1);D.x=9.4;D.y=-14.24;D.b.go('walk');op(D.lamp,0);D.lg.visible=false;};
bubbleTakes(()=>D.ok&&D.ph==='run'&&!D.carry?[D.lx,D.ly]:null,1.9,q=>{D.carry=q;q.stuck=true;q.life=q.t+30;q.R=.95;D.bt=0;q.x0=q.x;q.y0=q.y;tone('bubble',.5,.9);tone('star',.4,1.2);});
// Water round its foot: Frost can turn that to ice.
aim((id,g,C)=>{if(!D.ok||D.ph==='stop'||g.y>-4.4)return;const x=clamp(g.x+g.face*1.5,DR.x-3.2,DR.x+3.2);if(id==='frost')C.push([x,DR.y-5.0,-2.3,()=>{op(D.ice,1);D.it=0;if(D.ph==='run'){D.ph2='crack';tone('icebridge',.6,1);say('drumstrong');}else{D.ph='hold';D.t=0;D.up=0;tone('icebridge',.8,.9);tone('wheelstop',.9,1);G.story?.did('drumice');}}]);
  if(id==='lucky')C.push([DR.x+(g.x>0?4:-4),DR.y-3,.4,()=>{say('drumwind');}]);if(id==='blaze'&&D.ph==='run')C.push([D.x,D.y+1,-.6,()=>{D.fast=5;say('drumhot');}]);if(id==='splash'&&D.ph==='run')C.push([D.x,D.y+1,-.5,()=>{D.fast=-4;drops(D.x,D.y+1.5,14);say('drumwet');}]);});
const drumStep=(dt,time,g)=>{if(!D.ok)return;const vis=g.y<4&&Math.abs(g.x)<34||G.focus&&G.focus.y<-2;for(const m of [D.m,D.b.m,D.b.s,D.pole.m,D.hang.m,...D.belt.map(b=>b.m)])m.visible=vis;D.t+=dt;D.fast=Math.abs(D.fast||0)<dt?0:(D.fast||0)-Math.sign(D.fast||0)*dt;
  const want=D.ph==='run'?1.25+(D.fast>0?.8:D.fast<0?-.5:0):D.ph==='loose'?.72:0;D.v=damp(D.v,want,D.ph==='hold'?3.5:1.2,dt);D.rot+=D.v*dt;Q.to=7*D.v/1.25;D.m.rotation.z=D.rot;if(!vis)return;
  if(D.ph==='hold'&&D.t>.3&&!D.up){D.up=1;const g=G.girl;if(Math.abs(g.x-DR.x)<4.3&&g.y<-14.7&&g.y>-19&&!G.trip){g.y=-14.5;g.vy=6;g.ground=false;g.inSea=g.dive=false;g.lean=0;g.air=.1;}}
  if(D.ph==='hold'&&D.t>.9){D.ph='stop';was.wheel=1;G.shake=.8;G.focus={x:W.x,y:5.5,vh:30,t:2.6};G.after(.5,()=>{G.wheelJerk(.6);});G.story?.did('wheel');}
  // The lantern flies off in its bubble, and the runner stops to look after it.
  if(D.carry){const q=D.carry;D.bt+=dt;if(q.dead){D.carry=null;if(D.ph==='run'&&D.bt<1)D.lb=null;}else{const k=D.bt;q.x=q.x0+(D.lx-q.x0)*Math.min(1,k*3)+.25*Math.sin(k*1.3)+Math.max(0,k-1)*.35;q.y=q.y0+(D.ly-q.y0)*Math.min(1,k*3)+Math.max(0,k-.5)*1.25;if(k>.9&&D.ph==='run'){D.ph='loose';D.t=0;D.hop=.001;tone('chainsnap',.3,1.5);G.story?.did('drumloose');}if(q.y>2.5){G.popBubble(q);ring(q.x,q.y,0xffc060,30,1.3);tone('star',.4,1);D.gone=true;}}}
  const c=D.carry,lx=c?c.x:D.lx+.06*Math.sin(time*2.1),ly=c?c.y:D.ly+.03*Math.sin(time*3.1),ok=!D.gone&&D.ph!=='stop'||!!c;op(D.lamp,ok&&vis?1:0);D.lg.visible=ok&&vis;if(ok){D.lamp.position.set(lx,ly,0);D.lamp.rotation.z=.10*Math.sin(time*2.1);D.lg.position.set(lx,ly,0);D.lg.material.opacity=.42+.06*Math.sin(time*9);G.glows.push({x:lx,y:ly,k:.9,c:0xffa848,m:3.6,pr:3});}
  // Without its lantern the rope swings down and hangs straight.
  {const X=8.3,Y=-8.95,dx=D.lx+.05-X,dy=D.ly+1.05-Y,L=Math.hypot(dx,dy),a0=Math.atan2(dx,-dy);if(ok&&!c){D.ra=a0;D.rv=0;}else{D.ra=D.ra??(D.gone||D.ph==='stop'?0:a0);D.rv=(D.rv||0)-(9.8/L*Math.sin(D.ra)+.9*(D.rv||0))*dt;D.ra+=D.rv*dt;}const ex=X+Math.sin(D.ra)*L,ey=Y-Math.cos(D.ra)*L;line(D.pole,X,Y,ex,ey);D.hang.m.visible=vis&&ok&&!c;D.hang.put([[ex,ey+.05],[lx,ly+.52]]);}
  // The beetle.
  let bx=D.x,by=D.y,rate=0,face=1,rot=0;if(D.ph==='run'){rate=3.1+(D.fast>0?1.8:0);by+=Math.abs(Math.sin(time*13))*.05;bx+=.22*Math.sin(time*1.1);if(rnd()<dt*6)G.drop(bx-1,by+.1,-rnd(.5,2),rnd(.5,1.6),.7);}
  else if(D.hop>0&&D.hop<1){D.hop=Math.min(1,D.hop+dt/1.1);const k=D.hop;bx=DR.x+.5+(9.4-DR.x-.5)*k;by=DR.y-3.95+(-14.24-DR.y+3.95)*k+Math.sin(k*PI)*2.3;rot=-.15*Math.sin(k*PI*2);rate=1;if(k>=1){D.x=9.4;D.y=-14.24;tone('clank',.5,.9);puffs(9.4,-14.1,6);}}
  else if(D.hop>=1||D.ph==='stop'){bx=9.4;by=-14.24+.02*Math.sin(time*1.6);rate=0;rot=.05+.03*Math.sin(time*.9);}
  D.b.pose(bx,by,face,rot,dt*Math.max(.001,1),rate);D.b.shade(bx,by,D.ph==='run'?by:-14.24,2.6);
  // Ice round the foot of the drum: too thin while somebody is running.
  if(D.ph2==='crack'){D.it+=dt;const sh=Math.sin(time*50)*.05;D.ice.position.x=DR.x+sh;if(D.it>1.1){D.ph2='';op(D.ice,0);tone('icefree',.6,.8);for(let i=0;i<30;i++)G.drop(DR.x+rnd(-4,4),DR.y-5.1,rnd(-3,3),rnd(1,5),rnd(.7,1.6));}}else if(D.ph==='hold'||D.ph==='stop'){D.ice.position.x=DR.x;D.ice.visible=vis;}
  if(D.v>.15&&rnd()<dt*26){const s=rnd()<.5?-1:1;G.drop(DR.x+s*rnd(1,2.6),DR.y-5.1,rnd(.5,3)*(D.v>0?1:-1),rnd(.5,3),rnd(.5,1.1));}
  {const s=(D.bs=(D.bs||0)+D.v*DR.R*dt/(.46*CL)),a=.35,R=DR.R*.98,X=Math.cos(a)*R,Y=Math.sin(a)*R;D.belt[0].u.o.value.x=-s;D.belt[1].u.o.value.x=s;D.belt[0].put(path([[DR.x-X,DR.y+Y],[W.x-9.2,W.y-13.4]],.8));D.belt[1].put(path([[DR.x+X,DR.y+Y],[W.x+9.2,W.y-13.4]],.8));}
  const near=Math.exp(-Math.hypot(g.x-DR.x,g.y-DR.y)/13);G.loopVol.treadmill=.5*clamp(D.v,0,1.4)*near;};
// The block of ice that holds the treadmill: she can walk over it, and not through it.
const onIce=()=>D.ok&&(D.ph==='stop'||D.ph==='hold'&&D.t>.3);
G.floaters.push({kind:'snow',at:X=>{const d=Math.abs(X-DR.x);return !onIce()||d>4.25?null:d<2.95?-14.62:-14.62-(d-2.95)*.9;},span:()=>[DR.x-3.2,DR.x+3.2]});
G.walls.push({a:DR.x-4.25,b:DR.x+4.25,lo:()=>-18,hi:()=>-15.9,get on(){return onIce();}});
G.setters.push(()=>{WALL.on=!was.wheel;if(!was.wheel&&D.ok&&D.ph!=='run'){Object.assign(D,{ph:'run',x:DR.x+.5,y:DR.y-3.95,hop:0,gone:false,carry:null,ph2:''});op(D.ice,0);op(D.lamp,1);}if(!was['g-gold']&&A.gone){A.gone=false;A.hot=0;op(A.m,1);op(A.o,0);}if(was.wheel&&D.ok&&D.ph!=='stop')stopped();if(was.wheel){Q.v=0;}});

// ---- Gold: one golden ring, one thin chain. Heat, then cold. ----------------------------------------------------------------------------------------------------------------
const A={hot:0,t:0,x:W.x-.55,y:12.72};
on('hubl',async pl=>{await base();await need('shackle','shackle-open');A.m=pic('shackle',pl,A.x,A.y,.46,3.2);A.o=pic('shackle-open',pl,A.x,A.y,.46,3.2);op(A.o,0);A.r=strip(.15,3.19,40);A.g=spr(0xff8a30,1.8,0,2.38);A.ok=true;if(was['g-gold']){op(A.m,0);A.r.m.visible=false;A.gone=true;}});
aim((id,g,C)=>{if(!A.ok||A.gone||!was.wheel||was['g-gold'])return;if(id==='blaze')C.push([A.x,A.y,-2.4,()=>{A.hot=1;tone('chainhot',.45,1.4);say('goldhot');}]);if(id==='frost')C.push([A.x,A.y,A.hot>.2?-2.7:-.5,()=>{if(A.hot<.2){tone('frost',.4,1.2);say('goldcold');return;}A.gone=true;A.t=0;op(A.m,0);op(A.o,1);A.vy=3;tone('chainsnap',.8,1.3);tone('star',.5,1);ring(A.x,A.y,0xffe090,40,1.4);G.story?.did('gold');}]);});
const goldStep=(dt,time,g)=>{WALL.on=!was.wheel;if(!A.ok)return;const near=close(g,A.x,A.y,24,16);A.hot=Math.max(0,A.hot-dt/(G.D.soft?30:14));const p=G.team[5];if(!A.gone){const f=p.face||1,x=p.x-.10*f,y=p.y-.52;if(near)G.glows.push({x:p.x,y:p.y+.2,k:was.wheel?.85:.45,c:0xffc860,m:3.2,pr:3});A.m.position.set(x,y-.28,0);A.x=x;A.y=y-.3;A.m.visible=A.r.m.visible=near;A.r.put(path([[x,y-.72,.25],[-3.69,9.95]],.2));A.r.u.h.value.set(A.hot*.6,0,2,0);A.m.material.uniforms.glow.value=A.hot*1.7;A.g.position.set(x,y-.3,0);A.g.material.opacity=.6*A.hot;A.g.visible=A.hot>.02;if(A.hot>.1)G.glows.push({x,y,k:A.hot,c:0xff8030,m:2.4,pr:3});}
  else{A.g.visible=false;if(A.o.visible){A.t+=dt;A.vy-=16*dt;A.fy=Math.max(-1.0,(A.fy||0)+A.vy*dt);A.o.position.set(A.x+.3*Math.min(1,A.t),A.y+A.fy,0);A.o.rotation.z=-A.t*2;op(A.o,1-sstep(.9,1.6,A.t));A.r.m.visible=A.t<.5;}}
  // Too near to the flames while they turn.
  if(!was.wheel&&g.y>G.FL[1]-.3&&g.y<G.FL[1]+9&&Math.abs(Math.abs(g.x-W.x)-4.3)<.5&&G.live&&!G.trip){if((A.sp=(A.sp||0)-dt)<0){A.sp=.9;const s=Math.sign(g.x-W.x);g.vx=s*4.5;tone('clank',.3,1.6);for(let i=0;i<10;i++)G.spark(g.x-s*.3,g.y+rnd(.2,1.5),.2,s*rnd(.5,3),rnd(-.5,2),[2.1,1.3,.4],rnd(.3,.7),-2,1.5);say('wheelspin');}}};
// What the arrow points at: first down into the pit, then up to her.
G.aims.pit=()=>was.wheel?null:G.part(G.girl.y,G.girl.x)===3?(D.ph==='run'?[6.6,-14.24]:[-6.9,-14.62]):[0,-14.4];
G.aims.gold=()=>was.wheel&&!was['g-gold']?[-3.6,11.64]:null;
G.hints.push({k:'h_wheel',gentle:.6,brave:2,on:g=>!was.wheel&&close(g,W.x,F1(),12,7)},{k:'h_drum',gentle:1.2,brave:9,on:g=>D.ph==='run'&&close(g,DR.x,DR.y,12,6)},{k:'h_drumice',gentle:5,brave:22,on:g=>D.ph==='loose'&&close(g,DR.x,DR.y,12,6)},{k:'h_gold',gentle:1.5,brave:8,on:g=>was.wheel&&!A.gone&&close(g,W.x,12,5,3)});
function F1(){return G.FL[1];}
G.wants.push(g=>{if(close(g,DR.x,DR.y,11,6)&&g.y<-5){if(D.ph==='run')return 0;if(D.ph==='loose'&&!D.hopping)return 1;}if(was.wheel&&!A.gone&&close(g,W.x,12,4.6,3))return A.hot>.2?1:2;return -1;});
G.steppers.push((dt,time,g)=>{if(!Q.back)return;wheelStep(dt,time);chainStep(dt,time);drumStep(dt,time,g);goldStep(dt,time,g);if(Q.glow){Q.glow.material.opacity=.30*Q.lit*(1+.06*Math.sin(time*2.3));Q.glow.visible=Q.lit>.02;}});
G.setters.push(()=>{if(was['g-gold']&&A.ok&&!A.gone){A.gone=true;op(A.m,0);op(A.o,0);A.r.m.visible=false;}for(const k in chains){const C=chains[k];if(was['c-'+k]&&!C.rest&&C.back)C.stub();else if(!was['c-'+k]&&C.done){Object.assign(C,{done:false,rest:false,crack:0,hot:0,heat:0,cold:0,pulled:false,t:0});C.shape();}}});
})(window.W);
