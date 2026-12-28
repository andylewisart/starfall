// The sea that comes back: how it looks, how fast it climbs, and what it does to her. And the ribbon of light that swings her from lantern to lantern.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),X=24,TY=G.TY;
const over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
// L: its level. v: how fast it rises. ice: how long the top is still frozen.
const OFF=-999,F=G.flood={L:OFF,v:0,k:0,ice:0,fz:0,ph:'calm',t:0,kids:0,push:0};let scene,mesh,u,vids=[],vf=0;
const UP=2.6,FILM=9;                                                   // the film shows this much above the water line, and this much in all
G.floodBuild=async sc=>{scene=sc;G.foeScene(sc);
  u={...U,...G.mural,fA:{value:null},fB:{value:null},fk:{value:new T.Vector4(0,0,0,0)},fl:{value:new T.Vector4(OFF,0,0,0)},tall:{value:16}};
  mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
    // fk: film on show, place in its loop, frozen, how much of it is left.  fl: level, how wild
    fragmentShader:G.LOOK+`uniform sampler2D fA,fB;uniform vec4 fk,fl;
    float crest(float x){return (sin(x*.55+uT*1.3)*.10+sin(x*1.3-uT*2.1)*.06+sin(x*2.9+uT*3.7)*.025)*(1.-fk.z)*(.6+fl.y);}
    void main(){vec2 P=vWp.xy;float h=crest(P.x),d=fl.x+h-P.y;                       // d: how deep under the surface
      vec2 q=vec2((P.x+${(X/2).toFixed(1)})/${X.toFixed(1)},(${(FILM-UP).toFixed(1)}-d)/${FILM.toFixed(1)});float deep=smoothstep(.16,.0,q.y);q.y=max(q.y,.012);
      vec3 c;if(fk.x>.01){float n=noise(P*vec2(.7,.9)+3.)*.24,t=fk.y,w=1.-smoothstep(n+.01,n+.15,t)+smoothstep(n+.51,n+.65,t);c=mix(texture2D(fA,q).rgb,texture2D(fB,q).rgb,clamp(w,0.,1.));c=mix(vec3(.07,.05,.17),c,fk.x);}else c=vec3(.07,.05,.17)*(1.-.5*smoothstep(0.,6.,d))+vec3(.5)*exp(-pow((d-.1)*4.,2.));
      float lum=max(c.r,max(c.g,c.b)),in1=smoothstep(-.12,.16,d),a=mix(smoothstep(.10,.46,lum)*smoothstep(${UP.toFixed(1)},${(UP-.7).toFixed(1)},-d),mix(.86,.985,smoothstep(.2,3.5,d)),in1);
      c=lin(c);c=mix(c,vec3(.006,.004,.022),deep*in1);
      float k=gone(P);vec3 o=c*mix(vec3(1.10,1.05,1.),vec3(.34,.42,.66),k);o+=c*vec3(1.5,.80,.34)*lamps(P)*.8;
      for(int i=0;i<${G.NL};i++){if(Fl[i].w<.004)continue;vec2 e=Fl[i].xy-P;float r=dot(e,e);o+=c*Fc[i]*Fl[i].w*.9/(1.+r*1.6)*smoothstep(16.,4.,r);}
      // Frozen: pale, still, and a bright edge on top.
      float fr=fk.z*smoothstep(1.5,.0,d)*in1;o=mix(o,(dot(c,vec3(.3,.6,.1))*vec3(.8,1.1,1.35)+vec3(.05,.12,.17))*mix(1.,.5,k),fr*.8);
      a*=fk.w;gl_FragColor=vec4(o*a,a);}`}));
  mesh.frustumCulled=false;mesh.renderOrder=4.86;mesh.visible=false;scene.add(mesh);
  if(G.hasFlood){const url=URL.createObjectURL(new Blob([await G.raw('flood.mp4')],{type:'video/mp4'}));for(let i=0;i<2;i++){const v=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);
    const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;x.minFilter=x.magFilter=T.LinearFilter;x.generateMipmaps=false;u[i?'fB':'fA'].value=x;vids.push(v);}F.vids=vids;}};
const film=dt=>{if(!vids.length)return;const [a,b]=vids,on=mesh.visible&&F.fz<.6&&!G.hold;if(!on){for(const v of vids)if(!v.paused)v.pause();if(!mesh.visible)vf=0;if(!G.hold)return;}
  const D=a.duration||5,p=(a.currentTime/D)%1;if(on&&a.paused){a.play().catch(()=>{});b.currentTime=((p+.5)%1)*D;b.play().catch(()=>{});}
  if(a.readyState>=2&&b.readyState>=2)vf=Math.min(1,vf+dt*4);u.fk.value.x=vf;u.fk.value.y=p;if(G.hold||a.seeking||b.seeking||b.paused)return;const e=(((b.currentTime/D-p)%1)+1)%1-.5;if(Math.abs(e)>.06){if(p>.5&&p<.54)b.currentTime=((p+.5)%1)*D;}else{const r=Math.abs(e)<.01?1:Math.round((1-clamp(e*3,-.08,.08))*50)/50;if(b.playbackRate!==r)b.playbackRate=r;}};
G.floodSync=async t=>{for(const [i,v] of vids.entries()){v.pause();await new Promise(r=>{const z=setTimeout(r,900);v.onseeked=()=>{clearTimeout(z);r();};v.currentTime=(t+i*(v.duration||5)/2)%(v.duration||5);});u[i?'fB':'fA'].value.needsUpdate=true;}vf=1;};

// The evening sea at the end was filmed too, from the painting itself, and its last picture is its first. Two copies take turns, so there is no wait where it starts again.
let sv=[],sm=null,sf=0,si=0;
G.seaBuild=async()=>{if(!G.hasSea)return;sm=G.placeOf('top').m;const url=URL.createObjectURL(new Blob([await G.raw('seatop.mp4')],{type:'video/mp4'}));for(const k of ['V0','V1']){const v=document.createElement('video');v.muted=v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;x.minFilter=x.magFilter=T.LinearFilter;x.generateMipmaps=false;sm[k].value=x;sv.push(v);}};
G.seaStep=(dt,on)=>{if(!sv.length)return;let v=sv[si];if(!on||G.hold){for(const q of sv)if(!q.paused)q.pause();}else{const o=sv[1-si];if(v.paused&&!v.ended)v.play().catch(()=>{});if(v.duration&&(v.ended||v.currentTime>v.duration-.05)&&o.readyState>=2){si=1-si;o.play().catch(()=>{});v.pause();setTimeout(()=>v.currentTime=0,80);v=o;}}
  if(on&&v.readyState>=2)sf=Math.min(1,sf+dt*.8);sm.vk.value.set(sf,si,5);};
G.seaSync=async t=>{if(!sv.length)return;const v=sv[si];v.pause();await new Promise(r=>{const z=setTimeout(r,900);v.onseeked=()=>{clearTimeout(z);r();};v.currentTime=.01+t%5;});sm[si?'V1':'V0'].value.needsUpdate=true;};

// ---- Ice on top of it: Frost can hold it back for a few breaths ------------------------------------------------------------------------------------------
const floes=[];const floeAt={kind:'ice',at:x=>F.ice>0?F.L+.12:null,span:()=>[-12,12]};G.floaters.push(floeAt);
G.freezeFlood=()=>{F.ice=3.6;F.v=0;sfx('icebridge',.6,.9);sfx('frost',.5,.9);G.shake=.3;const g=G.girl;if(!floes.length)for(let i=0;i<9;i++){const m=G.cut(G.tx.slab,[0,0,1,1],3.5,rnd(.42,.60),G.here,4.9,{cold:1});floes.push({m,x:-11.6+i*2.9+rnd(-.2,.2),r:rnd(-.03,.03),d:0});}
  for(const f of floes){f.d=Math.abs(f.x-g.x)*.045;f.m.visible=true;}for(let i=0;i<40;i++)G.spark(g.x+rnd(-7,7),F.L+rnd(-.1,.3),.2,rnd(-1,1),rnd(.2,2),[.55,.85,1.25],rnd(.4,1),-1.5,1.5);G.say('holdsea');};
const thaw=()=>{sfx('icefree',.6,.7);sfx('snap',.3,1.3);G.shake=.35;for(const f of floes){f.m.visible=false;for(let i=0;i<5;i++)G.drop(f.x+rnd(-1.4,1.4),F.L+.1,rnd(-1.5,1.5),rnd(1,4),rnd(.6,1.5));}};
const iceStep=(dt,time)=>{const was=F.ice;F.ice=Math.max(0,F.ice-dt);F.fz=damp(F.fz,F.ice>0?1:0,F.ice>0?9:14,dt);if(was>0&&F.ice<=0)thaw();if(F.ice<=0)return;const warn=F.ice<1.2;for(const [i,f] of floes.entries()){f.d-=dt;const k=sstep(.05,-.18,f.d);f.m.scale.set(.5+.5*k,k,1);f.m.position.set(f.x+(warn?Math.sin(time*50+i)*.02:0),F.L-.12+(warn?Math.sin(time*31+i*2)*.02:0),0);f.m.rotation.z=f.r+(warn?Math.sin(time*9+i)*.02:0);f.m.material.uniforms.op.value=k;}if(warn&&rnd()<dt*30)G.drop(rnd(-10,10),F.L+.1,rnd(-.6,.6),rnd(.6,2),rnd(.5,1.1));};

// ---- How it climbs -----------------------------------------------------------------------------------------------------------------------------------------
// It never gives up and never quite wins: slow when it is at her heels, quick when she is far ahead. After every wash it takes a breath.
const pace=()=>{const g=G.girl,y=g.y-TY,gap=g.y-F.L,D=G.D,base=D.pace*(y<14?.9:y<26?1:1.12)*(1-.10*Math.min(4,F.kids));let v=base;if(gap>4.6)v=base*(1+(gap-4.6)*D.far);else if(gap<2.2)v=base*D.near;else if(gap<4)v=base*(D.near+.24);return Math.min(v,6);};
G.floodStart=y=>{F.fly=null;F.tub=0;F.ph='climb';F.t=0;F.L=y??TY-6;F.v=0;F.step=G.girl.y;};G.floodEnd=()=>{F.ph='fade';};G.floodOff=()=>{F.ph='calm';F.L=OFF;F.k=0;};
// The sea has her: it throws her up, and one dragon takes fright.
// In the gentle adventure nobody stays stuck: the second time it catches her at the same foothold, Pip carries her to the next one.
const carry=g=>{const q=G.climb?.find(q=>q[1]>(F.step??g.y)+.9);if(!q)return false;F.fly={x0:g.x,y0:g.y,x1:q[0],y1:q[1],t:0,d:.9+Math.hypot(q[0]-g.x,q[1]-g.y)*.13};F.tub=0;F.push=2.2;g.rib=null;g.vx=g.vy=0;g.inv=F.fly.d+1.5;G.say('wash');sfx('float',.6,1);sfx('bubble',.4,.8);return true;};
const flyStep=(dt,g)=>{const f=F.fly;f.t+=dt;const k=Math.min(1,f.t/f.d),e=k*k*(3-2*k);g.x=f.x0+(f.x1-f.x0)*e;g.y=f.y0+(f.y1-f.y0)*sstep(0,.86,k)+Math.sin(k*Math.PI)*.9;g.vx=(f.x1-f.x0)/f.d*.6;g.vy=0;g.face=Math.sign(f.x1-f.x0)||g.face;g.auto=.3;g.floatT=9;g.ground=false;g.air=Math.max(.3,g.air);const p=G.pip;if(p&&!(p.away>0)){p.x=damp(p.x,g.x-g.face*.25,9,dt);p.y=damp(p.y,g.y+2.05,9,dt);}if(rnd()<dt*30)G.spark(g.x+rnd(-.6,.6),g.y+rnd(0,1.6),.1,rnd(-.4,.4),rnd(-.6,.2),[1.6,.8,1.3],rnd(.5,1),-.3,1);if(k>=1){F.fly=null;g.auto=0;g.floating=false;g.y=f.y1+.05;g.vy=-.5;}};
const wash=g=>{G.tally.hits++;if(G.D.soft){F.tub=(F.tub||0)+1;if(F.tub>1&&carry(g))return;}g.rib=null;g.inv=1.7;g.stun=0;g.vy=9.6;F.back=Math.max(2.4,F.L-(F.step??0)+1.5);g.y=Math.max(g.y,F.L+.05);g.ground=false;g.air=.2;g.floating=false;g.held=false;g.go=false;g.cast=0;g.flail=3;g.swim=0;for(const l of G.lamps)l.used=l.last=0;g.bounced=.5;g.spent=false;g.red=.8;if(G.FM){G.FM.next='hop';G.FM.s='idle';}
  sfx('swoop',.7,1.2);sfx('wind',.6,.9);sfx('leap',.3,.62);G.buzz?.(320,.8,.6);G.shake=.6;for(let i=0;i<46;i++){const a=rnd(-1,1);G.spark(g.x+a*.5,F.L+.1,.1,a*rnd(1,4.5),rnd(2,7)*(1-.4*Math.abs(a)),[.6,.42,1.4],rnd(.5,1.1),-3,1);}for(let i=0;i<9;i++)G.soft(g.x+rnd(-.8,.8),F.L+rnd(0,.5),rnd(-1.6,1.6),rnd(.6,2.4),.3,1.1,rnd(.6,1.1),.45);
  F.push=1.1;const w=G.wantNow?.()??-1,free=G.team.filter(p=>!p.post&&!(p.away>0));const p=free.filter(p=>p.i!==w).sort((a,b)=>(a.i===G.who)-(b.i===G.who))[0]||free[0];
  if(!p){G.lose();return;}G.scare(p,g,g.face,G.D.away);const left=free.filter(q=>q!==p);if(p.i===G.who&&left.length)G.choose(left[0].i,true);if(!left.length)G.say('last');else if(!F.said){F.said=true;G.say('wash');}};
const plop=g=>{const k=clamp((g.sink||0)/8,.3,1);sfx('splash',.4*k,.62);sfx('wind',.3*k,.7);for(let i=0;i<26*k;i++){const a=rnd(-1,1);G.spark(g.x+a*.5,F.L+.1,.1,a*rnd(1,3.4),rnd(1.5,5)*(1-.4*Math.abs(a)),[.6,.42,1.4],rnd(.4,.9),-5,1);}};
const bursts=G.burstsAt||[];
G.floodStep=(dt,time,g)=>{F.t+=dt;iceStep(dt,time);const ph=F.ph;G.rush=ph==='climb';
  if(F.fly){if(ph!=='climb'||G.trip){F.fly=null;g.auto=0;}else flyStep(dt,g);}
  if(ph==='climb'&&!G.trip){const gap=g.y-F.L;if(g.ground&&G.ground.some(([a,b,t])=>Math.abs(t-g.y)<.05&&g.x>a-.2&&g.x<b+.2)){if(g.y>(F.step??-999)+.5){F.tub=0;G.story&&(G.story.quiet=0);}F.step=g.y;}F.push=Math.max(0,F.push-dt);const to=F.ice>0?0:F.t<2.6?.42:F.push>0?.15:pace();F.v=damp(F.v,to,F.ice>0?20:2.2,dt);F.L+=F.v*dt;if(F.back>0){const d=Math.min(F.back,(4+F.back*3)*dt);F.back-=d;F.L=Math.max(TY-7,F.L-d);}
    if(gap<2.4&&rnd()<dt*24)G.spark(g.x+rnd(-3,3),F.L+.1,.1,rnd(-1,1),rnd(1.5,4.5),[.6,.4,1.3],rnd(.4,.9),-1,1);
    // In the water: it carries her, and she can jump out of it.
    if(g.y<F.L-.35&&F.ice<=0&&!g.rib&&!F.fly){if(g.inv>0){if(g.vy<=0){if(!(g.swim>0)){g.sink=-g.vy;plop(g);}g.swim=.12;g.flail=0;g.sink=(g.sink||0)*Math.exp(-7*dt);g.y=damp(g.y-g.sink*dt,F.L-1.02+.07*Math.sin(time*3.1),7,dt);g.vy=0;g.ground=true;g.air=0;}}else wash(g);}}
  if(ph==='climb')F.k=damp(F.k,1,1.6,dt);if(ph==='fade'){F.k=damp(F.k,0,.7,dt);F.L-=dt*1.4;if(F.k<.02)G.floodOff();}
  if(F.L>OFF&&F.k>.2){if(rnd()<dt*30)G.spark(rnd(-11,11),F.L+rnd(-.3,.5),.1,rnd(-.8,.8),rnd(.6,2.6),rnd()<.3?[1.1,1.1,1.6]:[.55,.35,1.2],rnd(.6,1.4),-.4,.8);if(rnd()<dt*10)G.soft(rnd(-10,10),F.L+rnd(.1,.6),rnd(-.8,.8),rnd(.2,.9),.35,1.2,rnd(.8,1.5),.12);}
  mesh.visible=F.L>OFF&&F.k>.01;if(mesh.visible){mesh.scale.set(X+.4,20,1);mesh.position.set(0,F.L+UP-10,0);}u.fk.value.z=F.fz;u.fk.value.w=F.k;u.fl.value.set(F.L,clamp(F.v*.25,0,.8),0,0);film(dt);
  G.seaStep(dt,F.ph==='done'||F.ph==='ride'&&F.down&&F.k<.5);
  const near=F.L>OFF?Math.exp(-Math.max(0,g.y-F.L-1)/6):0;G.loopVol.night=ph==='calm'?0:(.14+.46*near)*F.k;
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
