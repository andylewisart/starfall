// Lorelei, her dragons, the camera and the controls.
(async function(G){
'use strict';
/*SOUNDS*/
const T=THREE,{U,damp,clamp,sstep}=G,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
try{
const touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches,small=G.small=touch||/[?&]small/.test(location.search)||(!/[?&]big/.test(location.search)&&((/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1)||(navigator.deviceMemory||8)<=4||(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),m=g.getParameter(g.MAX_TEXTURE_SIZE);g.getExtension('WEBGL_lose_context')?.loseContext();return m<16384;}catch{return false;}})()));
const canvas=$('c'),R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
R.shadowMap.enabled=false;R.toneMapping=T.NoToneMapping;R.autoClear=true;R.setClearColor(0x14101f,1);G.floatLinear=!!R.extensions.get('OES_texture_float_linear');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,16/9,.5,220),VH0=8.7;
const film=JSON.parse($('film').textContent);
// The bar follows what has really arrived. A slow connection is told how much is left, and offered the phone's smaller pictures.
const loaded=(()=>{const L=G.load,web=L&&G.FIRST,a=$('amt'),t0=performance.now();let got=0,top=0,end=false;const say=s=>{const b=$('bar');top=Math.max(top,s);if(b)b.style.width=top+'%';};
  if(!web){G.onGot=()=>say(4+84*Math.min(1,++got/90));return s=>say(s);}
  G.firstLoad(small);const mb=n=>(n/1e6).toFixed(0),draw=()=>{if(end)return;const k=Math.min(1,L.got/L.of),s=(performance.now()-t0)/1000;say(2+88*k);a.textContent=k>=1?'Almost ready':L.stuck?'The connection stopped. Trying again…':mb(L.got)+' of '+mb(L.of)+' MB';if(!small&&s>8&&k<1&&s/Math.max(k,.01)*(1-k)>25)$('lighter').hidden=false;};L.tick=draw;const z=setInterval(draw,1000);draw();
  return s=>{if(s>=88&&!end){end=true;a.textContent='Almost ready';$('lighter').hidden=true;clearInterval(z);L.tick=null;}say(Math.max(s,90));};})();
await G.build(scene,small?.6:1);await G.floodBuild(scene);G.bubbleBuild(scene);for(const q of G.places.slice(0,2))await G.thingsBuild(scene,q.id);
const FL=await G.filmLoad(R,scene,'lor',film.lor,film.lor2);for(const p of G.team)p.film=await G.filmLoad(R,scene,p.id,film[p.id],film[p.id+'2']);loaded(88);await new Promise(r=>setTimeout(r,40));
const girl=G.girl={x:G.start.x,y:G.start.y,vx:0,vy:0,face:1,ground:true,cast:0,fear:0,still:0,air:0,land:0,wet:0,coyote:0,buf:0,look:0};
const W={x:0,y:0,z:0,on:1,power:1};

let pp=G.pip;G.teamAt(girl.x,girl.y);

// ---- Picture: bloom, light shafts, grade ------------------------------------------------------------------
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const pass=(fs,un)=>new T.ShaderMaterial({uniforms:un,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs});
const HF=T.HalfFloatType,rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:HF,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});
const main=rt({samples:small?0:4}),lit=rt(),downs=[0,1,2,3,4,5].map(()=>rt()),ups=[0,1,2,3,4].map(()=>rt()),shaft=rt();
const mDown=pass('uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec3 s=min(texture2D(t,v+o*px).rgb,vec3(24.));float k=first>.5?1./(1.+max(s.r,max(s.g,s.b))*.25):1.;c+=s*k;w+=k;}c/=w;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.80,1.7,l);}gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new T.Vector2()},first:{value:0}});
const mUp=pass('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);c+=texture2D(t,v+o*px).rgb*2.;vec2 d=i==0?vec2(1.):i==1?vec2(-1.):i==2?vec2(1.,-1.):vec2(-1.,1.);c+=texture2D(t,v+d*px).rgb;}gl_FragColor=vec4(c/16.*.95+texture2D(b,v).rgb,1.);}',{t:{value:null},b:{value:null},px:{value:new T.Vector2()}});
const mShaft=pass('uniform sampler2D t;uniform vec2 s;uniform float asp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 d=(s-v)/34.*.94,p=v+d*h(gl_FragCoord.xy);float c=0.,k=1.;for(int i=0;i<34;i++){vec2 e=(p-s)*vec2(asp,1.);float g=exp(-dot(e,e)*7.);c+=(1.-min(texture2D(t,clamp(p,.001,.999)).a,1.))*g*k;k*=.982;p+=d;}vec2 e=(v-s)*vec2(asp,1.);c/=34.;gl_FragColor=vec4(vec3(.30,.46,1.)*.62*c*(.55+.9*exp(-dot(e,e)*1.6)),1.);}',{t:{value:null},s:{value:new T.Vector2(.2,.5)},asp:{value:1.78}});
const mOut=pass(`uniform sampler2D t,b,g;uniform float dread,time,fade,eve,rain;uniform vec2 px;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 tk(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;return c/(1.+dot(c,vec3(.3,.6,.1)));}
  vec3 smoothed(){vec3 m=tk(vec2(0.)),a=tk(vec2(-.75,-.75)),b2=tk(vec2(.75,-.75)),c=tk(vec2(-.75,.75)),d=tk(vec2(.75,.75));const vec3 L=vec3(.3,.6,.1);float lm=dot(m,L),la=dot(a,L),lb=dot(b2,L),lc=dot(c,L),ld=dot(d,L),lo=min(lm,min(min(la,lb),min(lc,ld))),hi=max(lm,max(max(la,lb),max(lc,ld)));vec3 r=m;
    if(hi-lo>max(.02,hi*.09)){vec2 e=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));e/=min(abs(e.x),abs(e.y))+max((la+lb+lc+ld)*.03,.004);e=clamp(e,-7.,7.);vec3 A=.5*(tk(e*(1./3.-.5))+tk(e*(2./3.-.5))),B=.5*A+.25*(tk(e*-.5)+tk(e*.5));float lB=dot(B,L);r=lB<lo||lB>hi?A:B;}
    return r/max(1.-dot(r,L),.01);}
  void main(){vec3 c=smoothed();c+=texture2D(b,v).rgb*.11;c+=texture2D(g,v).rgb*.27*(1.-dread);c=mix(c,c*c*(3.-2.*min(c,vec3(1.2))),.22);
  vec2 q=v-.5;float vg=1.03-dot(q,q)*(.50+dread*1.1);c*=vg;float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.80,.82,1.12),dread*.16);c*=mix(vec3(1.),vec3(1.03,.985,.95),eve*(1.-rain));c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.86,.98,1.16),rain*.34);
  c=max(c,0.);vec3 x=c/(1.+max(c-.70,0.)*.55);x=min(x,1.5);x=mix(x,1.-exp(-x*1.55),.22);
  vec3 s=mix(x*12.92,1.055*pow(max(x,vec3(.0031)),vec3(1./2.4))-.055,step(.0031,x));s+=(h(gl_FragCoord.xy+fract(time)*99.)-.5)*.012;gl_FragColor=vec4(s*fade,1.);}`,{t:{value:null},b:{value:null},g:{value:null},dread:{value:0},eve:U.uEve,rain:G.rainU,time:U.uT,fade:{value:0},px:{value:new T.Vector2()}});
const draw=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,qc);};
let resK=small?.8:1,PW=0,PH=0;const size=()=>{const dpr=window.devicePixelRatio||1,w=innerWidth,h=innerHeight,k=Math.min(1,(small?950:1620)/(Math.min(w,h)*dpr))*resK*dpr;R.setPixelRatio(1);PW=Math.max(16,Math.round(w*k));PH=Math.max(16,Math.round(h*k));R.setSize(PW,PH,false);main.setSize(PW,PH);lit.setSize(PW,PH);G.lit.value=lit.texture;let a=PW,b=PH;downs.forEach((d,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);d.setSize(a,b);if(ups[i])ups[i].setSize(a,b);});shaft.setSize(PW>>2,PH>>2);cam.aspect=w/h;cam.updateProjectionMatrix();};addEventListener('resize',size);size();

// ---- Full screen: the button at the top right, or F. iPhones don't allow it, so there the button stays hidden. On a phone it also turns the picture sideways. ----
const full=(()=>{const d=document,r=d.documentElement,ask=r.requestFullscreen||r.webkitRequestFullscreen,at=()=>d.fullscreenElement||d.webkitFullscreenElement,b=$('full');if(!ask||!(d.fullscreenEnabled||d.webkitFullscreenEnabled))return()=>{};d.body.classList.add('canfull');
  const seen=()=>{const on=!!at();d.body.classList.toggle('full',on);b.setAttribute('aria-label',on?'Leave full screen':'Full screen');b.title=(on?'Leave full screen':'Full screen')+' (F)';};for(const n of ['fullscreenchange','webkitfullscreenchange'])d.addEventListener(n,seen);
  const go=async()=>{try{if(at()){await(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}await ask.call(r,{navigationUI:'hide'});if(touch)await screen.orientation?.lock?.('landscape');}catch{}};
  b.addEventListener('click',()=>{b.blur();go();});return go;})();
// ---- Controls: keys, or an Xbox controller --------------------------------------------------------------------
const keys={},hit={};G.press1=k=>{hit[k]=true;};const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyX:'cast',KeyJ:'cast',Enter:'cast',KeyE:'pip',KeyQ:'next',Tab:'next',Digit1:'d0',Digit2:'d1',Digit3:'d2',Digit4:'d3',Digit5:'d4',Digit6:'d5',KeyH:'help',KeyF:'full',Backquote:'fps'};
addEventListener('keydown',e=>{const k=map[e.code];if(!k||(e.target?.closest?.('#tally')&&e.code==='Enter'))return;if(!e.ctrlKey&&!e.metaKey)e.preventDefault();if(e.ctrlKey||e.metaKey)return;if(k==='full'){if(!e.repeat)full();return;}if(!e.repeat){keys[k]=true;hit[k]=true;if(/^(ArrowUp|KeyW)$/.test(e.code))keys.up=true;}document.body.classList.remove('pad','touch');wake();});addEventListener('keyup',e=>{const k=map[e.code];if(k)keys[k]=false;if(/^(ArrowUp|KeyW)$/.test(e.code))keys.up=false;});{const none=()=>{for(const k in keys)keys[k]=false;};addEventListener('blur',none);addEventListener('contextmenu',none);document.addEventListener('visibilitychange',none);document.addEventListener('fullscreenchange',none);}addEventListener('pointerdown',()=>{wake();G.vidPlay();});const wake=()=>G.wake();
let was={};const pad={x:0,y:0};
const buzz=(ms,a,b)=>{try{for(const p of navigator.getGamepads?.()||[])p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:a,weakMagnitude:b})?.catch?.(()=>{});}catch{}};
const readPad=()=>{let l=[];try{l=navigator.getGamepads?.()||[];}catch{}const now={};pad.x=pad.y=0;pad.jump=pad.pip=pad.cast=false;for(const p of l){if(!p?.connected||p.mapping!=='standard')continue;const b=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.4;const ax=p.axes[0]||0;if(Math.abs(ax)>.28)pad.x=Math.sign(ax)*clamp((Math.abs(ax)-.1)/.5,0,1);if(b(14))pad.x=-1;if(b(15))pad.x=1;const ay=p.axes[1]||0;if(Math.abs(ay)>.35)pad.y=Math.sign(ay)*clamp((Math.abs(ay)-.1)/.5,0,1);if(b(13))pad.y=1;if(b(12))pad.y=-1;
    now.jump=now.jump||b(0);now.cast=now.cast||b(2)||b(7);now.pip=now.pip||b(1);now.prev=now.prev||b(4);now.next=now.next||b(5);now.help=now.help||b(8);}
  pad.jump=!!now.jump;pad.pip=!!now.pip;pad.cast=!!now.cast;for(const k in now)if(now[k]&&!was[k]){hit[k]=true;document.body.classList.add('pad');document.body.classList.remove('touch');wake();}if(pad.x||pad.y){document.body.classList.add('pad');document.body.classList.remove('touch');wake();}was=now;};

const play=G.sfx;G.buzz=buzz;


// ---- Lorelei moves ------------------------------------------------------------------------------------------------
const RUN=5,JUMP=11.1,GR=24;const mode='film';let time=0,camX=girl.x,camY=2.2,vh=VH0,shots=[],fps=60,help=true,slow=0,lim=null;
const castNow=()=>{if(girl.cast>0||G.thingCast?.(girl))return;const o=V(W.x,W.y,W.z);let best=null,bd=6.4;for(const q of G.lamps){if(q.on||q.coming||!q.post)continue;const d=q.pos.distanceTo(o)+(Math.sign(q.pos.x-girl.x)!==girl.face?1.6:0);if(d<bd){bd=d;best=q;}}
  for(const q of G.bubbles){if(q.on||q.held||q.dead||q.coming)continue;const d=Math.hypot(q.x-o.x,q.y-o.y)*.8;if(d<bd){bd=d;best=q;q.pos=V(q.x,q.y,.1);}}
  // With a moon close by but out of reach she is trying to swing: the moon answers, and her hands stay free for the next try.
  if(!best&&(G.rush||!girl.ground)&&G.nearMoon(girl,G.rush?12:9)){if(!(girl.miss>0)){girl.miss=.3;play('wand',.14,1.3);let m=null,d=99;for(const q of G.lamps)if(!q.post&&!q.shut){const e=Math.hypot(q.pos.x-girl.x,q.pos.y-girl.y);if(e<d){d=e;m=q;}}if(m)m.flash=Math.max(m.flash||0,.6);for(let i=0;i<7;i++)G.spark(girl.x+girl.face*.2,girl.y+1.5,.1,G.rnd(-1,1),G.rnd(.5,2.4),[1.6,1.1,.45],G.rnd(.2,.45),-2,2);}return;}
  girl.cast=.62;girl.target=best?best.pos:V(girl.x+girl.face*3,girl.y+2.6,.2);if(best&&Math.abs(best.pos.x-girl.x)>.4)girl.face=Math.sign(best.pos.x-girl.x);girl.send=best;girl.sent=false;};
// Bits of grass and dust thrown up from under a boot.
const kickUp=(x,y,n,dir,up)=>{const kd=G.kind(x,y);if(kd==='cloud'||kd==='ice'||kd==='water')return;if(kd==='stone'||kd==='wood'){for(let i=0;i<n;i+=2)G.soft(x+G.rnd(-.15,.15),y+.06,dir*G.rnd(.2,1.1),G.rnd(.15,.6)*up,.06,G.rnd(.20,.38),G.rnd(.35,.7),.26);return;}if(kd==='snow')for(let i=0;i<n;i+=3)G.soft(x+G.rnd(-.15,.15),y+.06,dir*G.rnd(.2,1.2),G.rnd(.2,.8)*up,.08,G.rnd(.22,.42),G.rnd(.4,.8),.42);for(let i=0;i<n;i++){const g=G.rnd();G.blade(x+G.rnd(-.16,.16),y+.06,.12+G.rnd(-.2,.3),dir*G.rnd(.2,1.5)+G.rnd(-.7,.7),G.rnd(.5,1.7)*up,g);}};
const stepGirl=dt=>{if(G.trip){girl.py=girl.y;girl.air+=dt;G.enterPlace(girl.x,girl.y);return;}
  if(G.ride?.on){if(G.live)G.ride.girl(dt,girl,keys,pad,hit);return;}if(G.holding)hit.jump=false;
  const g=girl;g.stun=Math.max(0,(g.stun||0)-dt);const want=g.stun>0||G.holding?0:clamp((keys.right?1:0)-(keys.left?1:0)+pad.x,-1,1),pl=G.poolAt(g.x,g.y),wet=false,shade=G.shade(g.x,g.y+1),caved=G.caved(g.x,g.y);g.py=g.y;G.enterPlace(g.x,g.y);
  g.hid=caved;g.fear=damp(g.fear,shade>.35&&!caved?1:0,shade>.35?9:1.5,dt);
  if(G.swimSea?.(g,want,dt,{down:keys.down||pad.y>.4,up:keys.jump||pad.jump||pad.y<-.4||pad.t,jump:hit.jump,cast:hit.cast}))return;
  const top=RUN*(G.rush?1.18:1)*(g.ground&&pl&&g.y<pl.level-.25?.72:1)*(1-.72*g.fear)*(g.cast>.25&&g.ground?.45:1)*(g.floating?.74:1)*(g.swim>0?.6:1);if(g.rib){G.ribbonStep(g,want,dt);G.enterPlace(g.x,g.y);return;}if(mode==='film')moveFilm(g,want,top,wet,dt);else{g.vx=damp(g.vx,want*top,g.ground?(want?11:15):(want?6:2.2),dt);if(want&&g.cast<=0)g.face=Math.sign(want);}
  // Swinging forgives: a press that comes a little early still counts, and so does a held button, or a jump in mid-air beside a moon.
  g.miss=Math.max(0,(g.miss||0)-dt);g.sw=hit.cast&&!G.handAt?.(g)||hit.jump&&G.flood?.rib&&(g.ground?!want:g.coyote<=0)?G.D.swing:Math.max(0,(g.sw||0)-dt);g.swim=Math.max(0,(g.swim||0)-dt);if(g.flail>0)g.flail-=dt;
  if(G.lightStep(g,want,dt,{held:(keys.pip||pad.pip)&&!G.holding,up:keys.up||pad.y<-.35||pad.t,down:keys.down||pad.y>.35,jump:hit.jump}))return;
  {const up=!g.ground,again=up&&hit.jump&&g.coyote<=0&&g.air>.12&&g.y-G.floor(g.x,g.y,g.y)>.8;if(!(g.stun>0)&&(g.sw>0||again||(keys.cast||pad.cast)&&(up||G.rush)&&g.vy<7)&&G.ribbon(g)){G.swings=(G.swings||0)+1;g.sw=g.buf=0;return;}}
  // Down: she lets herself drop through a shelf she stands on.
  {const dn=keys.down||pad.y>.6;if(dn&&!g.dnW&&g.ground&&!(g.stun>0)&&!(g.swim>0)&&G.canDrop(g.x,g.y)){G.skip.y=g.y;G.skip.t=.34;g.ground=false;g.vy=-2.2;g.air=.12;g.coyote=0;g.held=false;play('leap',.14,.8);}g.dnW=dn;}
  if(hit.jump&&!(g.stun>0))g.buf=G.D.buf;g.buf-=dt;g.coyote=g.ground?G.D.coyote:g.coyote-dt;
  if(mode==='film'&&g.buf>0&&g.coyote>0){FM.next=Math.abs(g.vx)>1.6||want&&FM.s==='turn'?'leap':'hop';}
  if(g.buf>0&&g.coyote>0){g.go=false;g.haul=null;if(g.swim>0){g.inv=Math.max(g.inv,.4);splash(.8);}g.vy=JUMP*(g.swim>0?1.13:wet?G.poolAt(g.x,g.y,.3)?.cliff?1.04:.88:1);g.ground=false;g.swim=g.flail=0;g.coyote=0;g.buf=0;g.held=true;g.y+=.02;if(wet)splash(1);else G.foot(kindOf(g),.42,1.22);}
  if(g.held&&!(keys.jump||pad.jump)&&!g.haul){g.held=false;if(g.vy>4)g.vy*=.52;}
  // Held in the air, Pip wraps her in a bubble and they drift.
  if(g.auto>0){g.auto-=dt;g.wantFloat=true;if(g.ground)g.auto=0;}const pipDown=keys.pip||pad.pip||g.auto>0,can=!g.ground&&!wet&&g.air>.10&&g.floatT>0&&pipDown&&(G.who===0&&!G.pip.post&&!(G.pip.away>0)||g.auto>0)&&(g.floating||hit.pip||g.wantFloat);if(!pipDown)g.wantFloat=false;else if(hit.pip&&!g.ground)g.wantFloat=true;
  if(can&&!g.floating){play('float',.30,1);play('bubble',.30,1.25);}g.floating=can;if(g.ground)g.floatT=G.D.float;else if(g.floating)g.floatT-=dt;const lift=g.auto>0?null:G.draft?.(g.x,g.y+.8);if(g.floating&&lift&&lift[1]>0)g.floatT=Math.max(g.floatT,1.2);g.bounced=Math.max(0,(g.bounced||0)-dt);
  // Out of the water and up to the edge: the leap leans towards it, unless she steers away.
  if(g.haul){const h=g.haul,d=h.x-g.x;h.t-=dt;if(g.inSea||h.t<=0||g.floating||g.rib||g.ground&&h.t<1.3||want&&Math.abs(d)>.3&&Math.sign(want)!==Math.sign(d))g.haul=null;else g.vx=damp(g.vx,clamp(d*5,-3.6,3.6),9,dt);}
  const oldY=g.y,ox=g.x;g.x+=g.vx*dt;if(g.floating&&lift)g.x+=lift[0]*dt;const bx=G.block(g.x,g.y,ox);if(bx!==g.x){g.x=bx;g.vx*=.2;}
  if(g.floating){const to=lift&&lift[1]>0?lift[1]:-1.05;g.vy=damp(g.vy,to,g.vy>to?4.2:2.4,dt);}else if(!g.ground){g.vy-=GR*dt*(g.vy<0?1.22:g.vy<1.8&&g.held?.72:1)*(wet?.55:1);if(wet)g.vy*=Math.exp(-3*dt);}if(!g.ground){g.y+=g.vy*dt;const rf=G.roof(g.x,g.y);if(g.y+1.62>rf&&g.vy>0){g.vy=0;g.y=rf-1.62;}g.air+=dt;
    if(g.air>.15&&g.vy<1&&g.vy>-8&&G.D.soft&&want&&!g.nudged&&!wet&&!(g.stun>0)){const e=G.floor(g.x+Math.sign(want)*.3,g.y,g.y+.8);if(e>g.y+.2){g.nudged=true;g.vy=Math.sqrt(49*(e-g.y+.16));}}if(g.ground)g.nudged=false;
    const f=G.floor(g.x,g.y,oldY+(g.vy<1?.24:0));if(g.y<=f&&g.vy<=1){if(g.vy>0)g.vy=0;const hard=-g.vy;g.hit=hard;g.kick=clamp((hard-5)/9,0,1);if(mode==='film'&&!wet&&hard>3){const s=clamp(hard/11,.25,1);U.uHit.value.set(g.x,f,0,s);kickUp(g.x-.2,f,Math.round(5*s),-1,s*1.5);kickUp(g.x+.2,f,Math.round(5*s),1,s*1.5);G.foot(kindOf(g)==='snow'?'landsnow':'land',.28+.25*s,G.rnd(.94,1.05));if(kindOf(g)==='grass')G.foot('stone',.3*s,G.rnd(.8,.9));}g.y=f;g.ground=true;g.vy=0;g.land=clamp(hard/16,0,1);G.landed?.(g,hard,f);g.air=0;if(!wet&&hard>5)for(let i=0;i<(mode==='film'?14:5);i++)G.spark(g.x+G.rnd(-.25,.25),g.y+.05,.3,G.rnd(-1,1),G.rnd(.2,.8),[.13,.12,.08],.5,-1,2);}}
  else{const f=G.floor(g.x,g.y,g.y);if(g.swim>0){}else if(f<g.y-.34){g.ground=false;g.vy=0;}else g.y=damp(g.y,f,Math.abs(f-g.y)>.02?24:60,dt);}
  // Water: she pushes it, drags it and splashes into it.
  const inW=!!pl&&g.y<pl.level;if(inW&&!g.wasW)splash(clamp(-g.vy/7+Math.abs(g.vx)*.06,.25,1.5));if(!inW&&g.wasW&&pl&&g.y>pl.level-.2)splash(.5);g.wasW=inW;
  if(inW){G.ripple(g.x+Math.sign(g.vx)*.18,.05,Math.abs(g.vx)*18*dt,.22);G.ripple(g.x-Math.sign(g.vx)*.22,.05,-Math.abs(g.vx)*15*dt,.24);if(Math.abs(g.vx)>.6&&G.rnd()<dt*26)G.drop(g.x+Math.sign(g.vx)*.16,pl.level+.03,g.vx*.55+G.rnd(-.6,.6),G.rnd(.8,2.2),G.rnd(.4,1));}
  g.still=Math.abs(g.vx)<.2&&g.ground&&g.cast<=0&&g.fear<.2?g.still+dt:0;g.land=damp(g.land,0,6,dt);
  if(hit.cast&&!(g.stun>0))castNow();
  // The last firm ground she stood on, and the bed of coals, which is not.
  if(g.ground&&!(g.inv>0)&&!G.coalAt(g.x,g.y,.2)){let s=null;for(const [a,b,t] of G.ground)if(g.x>a-.1&&g.x<b+.1&&Math.abs(t-g.y)<.05&&b-a>1.5)s=[a,b];if(s&&!G.foes.some(f=>f.s!=='hide'&&Math.hypot(f.x-g.x,f.y-g.y)<2.6))G.safe={x:clamp(g.x,s[0]+.5,s[1]-.5),y:g.y};}
  if(g.ground&&G.live&&G.coalAt(g.x,g.y,.02)&&g.y<G.coals.y+.06){G.say('coal');G.hurt(-(Math.sign(g.vx)||g.face),'coal');}
  if(g.cast>0){g.cast-=dt;if(mode==='film'&&g.ground&&!g.sent&&g.cast<.2)g.cast=.2;if(!g.sent&&(mode==='film'&&g.ground?FM.s==='cast'&&take()>=36.4:g.cast<.44)){g.sent=true;const from=V(W.x,W.y,W.z);if(g.send){g.send.coming=true;shots.push({p:from,q:g.send,t:0,a:from.clone(),now:from.clone()});}else for(let i=0;i<16;i++)G.spark(from.x,from.y,from.z,g.face*G.rnd(.6,3.2),G.rnd(-.4,2.2),[1.6,1.1,.45],G.rnd(.3,.7),-2,2);W.flash=1;play('wand',.34,G.rnd(.96,1.05));}}
};
const splash=k=>{G.splash(girl.x,k);play('splash',.30*clamp(k,.3,1.2),.9+G.rnd(0,.15));play('spray',.16*clamp(k,.3,1.2),1.05+G.rnd(0,.2));};
const kindOf=g=>{const p=G.poolAt(g.x,g.y);return p&&g.y<p.level?'water':G.kind(g.x,g.y);};
const v=V(),fwd=V(),q=new T.Quaternion(),UP=V(0,1,0),YA=V(0,1,0);
let wandF=0;const starS=[[.34,0xffe9b8],[1.7,0xffa648]].map(([z,c])=>{const s=new T.Sprite(new T.SpriteMaterial({map:G.glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(z);s.visible=false;s.renderOrder=4;s.material.depthTest=false;scene.add(s);return s;});
const stepWand=dt=>{const g=girl,s=G.shade(g.x,g.y+1.1),out=(s>.4&&!g.hid)||(g.hid&&G.K.t>G.K.warn-.6);if(out&&W.power>.5&&!W.o){W.o=1;G.puff(V(W.x,W.y,W.z));}if(!out)W.o=0;W.power=damp(W.power,out?(g.hid?.22:0):1,out?8:1.6,dt);W.flash=damp(W.flash||0,0,5,dt);
  const fm=true;if(FM.star)v.set(FM.star[0],FM.star[1],.22);else v.set(g.x+g.face*.3,g.y+.95,.22);if(fm)W.show=damp(W.show||0,FM.star?1:0,FM.star?26:9,dt);else W.show=1;W.x=v.x;W.y=v.y;W.z=v.z;W.on=W.power*W.show;
  const f=(W.power*(1+.05*Math.sin(time*9)+.04*Math.sin(time*17))+W.flash*1.8)*W.show;wandF=f;if(fm){starS.forEach((s,i)=>{s.position.set(v.x,v.y,v.z+.02);s.material.opacity=Math.min(1,f*(i?.35:.9));s.visible=f>.01;});}
  shots=shots.filter(s=>{s.t+=dt/.42;const k=Math.min(1,s.t),e=s.q.pos;if('r' in s.q)e.set(s.q.x,s.q.y,.1);v.lerpVectors(s.a,e,k*k*(3-2*k));v.y+=Math.sin(k*Math.PI)*.55;s.now=v.clone();for(let i=0;i<3;i++)G.spark(v.x+G.rnd(-.03,.03),v.y+G.rnd(-.03,.03),v.z+.1,G.rnd(-.3,.3),G.rnd(-.3,.3),[2.2,1.5,.6],G.rnd(.2,.5),-.5,2);if(k>=1){s.q.coming=false;if('r' in s.q){if(!s.q.dead){s.q.on=true;s.q.life=Math.max(s.q.life,s.q.t+11);s.q.wob=.7;}}else{G.light(s.q);pp.near=s.q;pp.nearT=3.4;}G.burst(e);play('star',.42,G.rnd(.94,1.04));return false;}return true;});};

/*FILMED-START*/
// ---- Lorelei as filmed: one filmed move leads into the next -----------------------------------------------------
const FM=G.FM={s:'idle',v0:0,face:1,want:0,squat:0,idleT:0,near:0},BEAT=film.lor.unit*18.3;          // how far one beat of the run carries her
const at=(c,f)=>{const q=film.lor.clips[c],ids=q.ids;let i=0;while(i<ids.length-1&&ids[i+1]<=f)i++;return FL.time(c,Math.min(ids.length-1,i+(ids[i+1]?clamp((f-ids[i])/(ids[i+1]-ids[i]),0,1):0)));},
  take=()=>{const q=film.lor.clips[FL.now.c],k=FL.frame(FL.now.c,FL.now.t),i=Math.floor(k),n=q.ids;return n[i]+((n[i+1]??n[i]+1)-n[i])*(k-i);},has=c=>!!film.lor.clips[c];
// The run's place in the stride, 0 to 40; the two halves look the same from the side.
const stride1=()=>FL.now.c==='run'?take()-44:null,like=(p,lo,hi)=>{let b=lo,bd=9e9;for(let s=lo;s<=hi;s+=.5){const d=Math.abs(((s-p)%20+30)%20-10);if(d<bd-.01||(Math.abs(d-bd)<.01&&s>b)){bd=d;b=s;}}return [b,bd];};
// Where things happen in each take, by frame.
const AIR={leap:{dip:31,up:36,top:48,pre:59.5,down:62,low:69,join:82,phase:23},hop:{dip:19,up:23.6,top:47,pre:71,down:73.2,soft:85,low:85,end:117}},TURN={join:68},START={join:60,phase:12},S0=6,ABOUT={in:27,go:46,out:67},CAST={from:17,flick:37,hold:66},CREEP={a:46,px:11.5},PLAY={a:8};
// Where a boot meets the ground, by frame of each take, and where it skids.
const STEPS={run:[45.5,65.5],start:[33,51.5],leap:[24,81],stop:[24,30],turn:[60,70],hop:[],creep:[]},SKID={stop:32,turn:40};
const footfalls=(g,f0,f1,c)=>{if(!g.ground)return;const kind=kindOf(g),wet=kind==='water';const hit=s=>f1>=f0?f0<s&&s<=f1:s>f0||s<=f1;
  if((STEPS[c]||[]).some(hit)){m0=!m0;if(kind==='cloud')return;G.foot(kind==='dirt'?'grass':kind,(wet?.42:kind==='stone'||kind==='wood'?.40:.50)*(.62+.38*Math.min(1,Math.abs(g.vx)/5))*G.rnd(.82,1.1),(m0?1:.95)*(kind==='dirt'?1.1:kind==='wood'?.78:1)*G.rnd(.97,1.03));if(kind==='grass'||kind==='snow')kickUp(g.x+g.face*.12,g.y,2,-g.face,.8);}
  if(!wet&&kind!=='cloud'&&kind!=='ice'&&SKID[c]&&f1>=f0&&hit(SKID[c])){const d=Math.sign(g.vx)||g.face;G.foot('skid',.7,G.rnd(.94,1.05));kickUp(g.x+d*.3,g.y,9,d,1.15);U.uHit.value.set(g.x+d*.3,g.y,0,.4);}};
let m0=false;const enter=(s,c,f,fade)=>{if(!has(c)){if(s==='start'){s='run';c='run';f=58;}else{s=c='idle';f=0;}}FM.s=s;FL.go(c,at(c,f),fade);};
const curve=(f,k)=>{let i=0;while(i<k.length-2&&f>k[i+1][0])i++;const [a,b]=k[i],[c,d]=k[i+1];return b+(d-b)*sstep(a,c,f);};
// Speed and facing while filmed. It leads; the picture and the ground stay together because the picture sets the pace.
const near=(v,to,d)=>v<to?Math.min(to,v+d):Math.max(to,v-d);
const moveFilm=(g,want,top,wet,dt)=>{const m=FM,v=g.vx,to=m.s==='cast'&&g.ground&&!g.sent?0:want*top;m.want=want;
  const a=g.stun>0?5:!g.ground?(want?34:15):!to?50:(v*to<0?95:46);g.vx=near(v,to,a*(wet?.45:1)*dt);};
const poseFilm=dt=>{const g=girl,m=FM,sp=Math.abs(g.vx),want=m.want,f=FL.now.c?take():0,run=sp/BEAT;let end;
  const air=!g.ground;
  if(!FL.now.c)enter('idle','idle',0,0);
  // Thrown into the air by the night, or falling a long way: arms and legs fly. In the night itself she treads water.
  const fly=air&&!(g.swim>0)&&!g.rib&&!g.floating&&has('fall')&&(g.flail>0||m.s==='fall'?g.vy<14:g.vy<-8.5&&g.air>.62)&&g.y-G.floor(g.x,g.y,g.y)>.5;
  m.tilt=damp(m.tilt||0,m.s==='fall'?.20*Math.sin(m.ft*5.2)-.10*clamp(g.vy/10,-1,1):m.s==='swim'?.05*Math.sin(m.ft*3.1+.7)+(g.lean||0):0,m.s==='fall'?9:12,dt);
  if(fly){if(m.s!=='fall'){m.s='fall';m.ft=0;m.spin=false;FL.go('fall',at('fall',film.lor.clips.fall.ids[0]),.10);}m.ft+=dt;m.air='hop';m.af=AIR.hop.top+12;m.rise=false;if(want)g.face=Math.sign(want);FL.run(dt,g.flail>0?44:36);}
  else if(g.swim>0&&has('swim')){if(m.s!=='swim'){m.s='swim';m.ft=0;m.spin=false;FL.go('swim',at('swim',film.lor.clips.swim.ids[0]),.16);}m.ft+=dt;if(want)g.face=Math.sign(want);FL.run(dt,want?40:30);}
  else if(m.s==='swim'&&!air)enter(want?'start':'idle',want?'start':'idle',want?S0+3:0,.14);
  else if(m.s==='fall'&&air){m.s='air';m.air='hop';m.next=null;m.rise=false;m.af=AIR.hop.top+(g.vy<0?10:0);FL.go('hop',at('hop',m.af),.12);}
  else if(air){
    const lp=m.air||'hop',A=AIR[lp];if(m.s!=='air'){const was=m.s;m.s='air';m.air=m.next||(sp>1.6&&has('leap')?'leap':'hop');m.next=null;const B=AIR[m.air];m.af=g.vy>2?B.dip:B.top;m.rise=g.vy>2;
      // Off the ground in the middle of a turn: the turn goes on in the air. Nearly done, it is done.
      const mid=(was==='turn'&&f>=40&&f<53)||(was==='about'&&f>=32&&f<43),done=(was==='turn'&&f>=53)||(was==='about'&&f>=43),keep=want&&Math.sign(want)===g.face;m.spin=mid&&!keep;m.to2=-g.face;if(done&&!keep)g.face=-g.face;if(!m.spin)FL.go(m.air,at(m.air,m.af),g.vy>2?.04:.055);}
    // The jump's own arc sets the moment: rising to the top, falling to the ground.
    const B=AIR[m.air],u=g.vy>0?B.up+(B.top-B.up)*Math.pow(clamp(1-g.vy/11.1,0,1),.85):B.top+(B.pre-B.top)*Math.pow(clamp(-g.vy/10.5,0,1),1.15),fl=G.floor(g.x,g.y,g.y),q=m.rise?clamp(g.air/.07,0,1):1;let tgt=B.dip+(B.up-B.dip)*q+(u-B.up)*q;
    if(g.vy<0){if(g.floating){tgt=(m.air==='hop'?52:51)+4.5*Math.sin(time*1.9);m.af=damp(m.af,tgt,5,dt);}const left=(g.y-fl)/Math.max(1,-g.vy);if(!g.floating&&left<.085)tgt=B.pre+(B.down-B.pre)*(1-left/.085);}
    if(!g.floating)m.af=g.bounced>0&&g.vy>5?damp(m.af,B.up,26,dt):Math.max(m.af,damp(m.af,tgt,q<1?60:28,dt));m.af=Math.min(m.af,B.down);
    // Another way in mid-air: she spins round, as she does on the ground, and comes out of it facing where she goes.
    if(m.spin){const c=FL.now.c,k=take(),e=c==='turn'?53:43;FL.run(dt,Math.max(c==='turn'?96:110,(e-k)/.17));if(take()>=e-.4){m.spin=false;g.face=m.to2;FL.go(m.air,at(m.air,m.af),.07);}}
    else if(want&&Math.sign(want)!==g.face&&g.cast<=0&&g.vx*Math.sign(want)>-3.2&&has('turn')){m.spin=true;m.to2=Math.sign(want);m.air==='hop'&&!g.floating&&has('about')?FL.go('about',at('about',33),.05):FL.go('turn',at('turn',41),.05);}
    if(!m.spin){FL.now.t=at(m.air,m.af);FL.run(0,0);FL.now.r=30;if(FL.k<1)FL.k=Math.min(1,FL.k+dt/FL.fade);}}
  else if(m.s==='air'&&m.spin){                                                // down before the spin is over: it goes on along the ground
    m.spin=false;m.dir=g.face;m.hit=g.hit||0;m.s=FL.now.c;if(!want&&m.s==='turn'){g.face=-m.dir;enter('stop','stop',50,.09);}}
  else if(m.s==='air'||m.s==='fall'){                                         // touch-down
    const B=AIR[m.air];m.hit=g.hit||0;
    if(want&&Math.sign(want)!==g.face&&has('turn')){m.dir=g.face;enter('turn','turn',45.5,.06);}
    else if(want&&sp>1.2){enter('land','leap',m.air==='leap'?Math.max(B.down,m.af-.5):AIR.leap.down,.055);m.to='run';}
    else if(m.hit<4.2&&!want)enter('idle','idle',0,.16);
    else if(has('hop')){const H=AIR.hop;enter('land','hop',m.hit>7?H.down:H.soft,m.air==='hop'?.03:.07);m.to='idle';}}
  else if(m.s==='land'){const B=AIR[FL.now.c];end=FL.run(dt,m.to==='run'?clamp(run*1.1,56,96):f<B.low?66:54);
    if(want&&Math.sign(want)!==g.face){m.dir=g.face;enter('turn','turn',sp>1.5?41:45.5,.06);}
    else if(m.to==='run'){if(f>=B.join){const p=f-B.join+B.phase;FL.go('run',at('run',44+((p%40)+40)%40),0);m.s='run';}else if(!want&&sp<.8)enter('stop','stop',50,.09);}
    else{if(want)enter('start','start',f<B.low+6?17:14,.07);else if(end||f>=B.end)enter('idle','idle',0,.10);}}
  else if(m.s==='turn'){const back=want&&Math.sign(want)===m.dir;end=FL.run(dt,back&&f<46?-170:f<54?165:clamp(run*1.1,60,100));
    if(back&&f<=38.5){FL.go('run',at('run',44+38%40),.05);m.s='run';}
    else if(back&&f>=46){g.face=-m.dir;m.dir=-m.dir;enter('turn','turn',41,.06);}
    else if(!want&&f>=52){g.face=-m.dir;enter('stop','stop',50,.09);}
    else if(f>=TURN.join){g.face=-m.dir;FL.go('run',at('run',44+((f-TURN.join)%40)),0);m.s='run';}}
  else if(m.s==='about'){const back=want&&Math.sign(want)===m.dir;end=FL.run(dt,f<46?(want?170:110):70);if(back&&f<38){enter('start','start',14,.07);}else if(end||f>=(want?ABOUT.go:ABOUT.out)){g.face=-m.dir;if(want)enter('start','start',17,.06);else enter('idle','idle',0,.10);}}
  else if(m.s==='cast'){end=FL.run(dt,f<CAST.flick?72:f>CAST.hold?58:42);if(end||(want&&g.sent&&f>CAST.flick+2)){want?enter('start','start',14,.09):enter('idle','idle',0,.12);}}
  else if(m.s==='play'){end=FL.run(dt,32);if(end||want)want?enter('start','start',S0,.10):enter('idle','idle',0,.12);}
  else if(g.cast>0&&!g.sent&&has('cast2')){enter('cast','cast2',CAST.from,.09);}
  else if(m.s==='stop'){end=FL.run(dt,f<34?150:f<60?84:58);
    if(want&&Math.sign(want)!==g.face){m.dir=g.face;sp>2?enter('turn','turn',f<31?like(f,35,40)[0]:41,.06):enter('about','about',ABOUT.in+3,.06);}
    else if(want){if(f<31){FL.go('run',at('run',44+(f%40)),.05);m.s='run';}else enter('start','start',f>56?14:18,.07);}
    else if(f>=31&&f<49)FL.go('stop',at('stop',50),.075);                         // no leaning slide: straight into the settle
    else if(end||f>=84)enter('idle','idle',0,.10);}
  else if(m.s==='start'){end=FL.run(dt,f<27?150:clamp(run*1.08,56,100));const p=((f-START.join+START.phase)%40+40)%40;
    if(!want){if(f<24)m.s='back';else{m.dir=g.face;enter('stop','stop',sp>2.5?like(p,24,30)[0]:50,.07);}}
    else if(Math.sign(want)!==g.face){m.dir=g.face;f>28?enter('turn','turn',like(p,34,40)[0],.045):enter('about','about',ABOUT.in+4,.06);}
    else if(f>=START.join){FL.go('run',at('run',44+((f-START.join+START.phase)%40)),0);m.s='run';}}
  else if(m.s==='back'){FL.run(dt,-130);if(want&&Math.sign(want)===g.face)m.s='start';else if(want){m.dir=g.face;enter('about','about',ABOUT.in+4,.06);}else if(f<=S0+.6)enter('idle','idle',0,.10);}
  else if(m.s==='run'){FL.run(dt,Math.max(18,run));const p=stride1();
    if(g.fear>.35&&has('creep')&&sp<2.6)enter('creep','creep',CREEP.a,.14);
    else if(want&&Math.sign(want)!==g.face){m.dir=g.face;enter('turn','turn',like(p,35,40)[0],.04);}
    else if(!want){m.dir=g.face;enter('stop','stop',like(p,24,30)[0],.05);}}
  else if(m.s==='creep'){FL.run(dt,clamp(sp/(film.lor.unit*CREEP.px),10,60));if(want&&Math.sign(want)!==g.face)g.face=Math.sign(want);if(g.fear<.25&&want)enter('start','start',S0+3,.12);else if(sp<.25)enter('scared','scared',34,.15);}
  else if(m.s==='scared'){end=FL.run(dt,f<30?50:f>=99?45:22);if(f>=61&&f<90)FL.go('scared',at('scared',36),.22);
    if(want&&g.fear>.25&&has('creep'))enter('creep','creep',CREEP.a,.14);else if(want&&g.fear<.25)enter('start','start',S0+3,.12);else if(g.fear<.2&&f<90)FL.go('scared',at('scared',101),.14);else if(end&&f>100)enter('idle','idle',0,.12);}
  else{                                                                       // standing
    end=FL.run(dt,FL.now.c==='idle2'?30:28);if(end)enter('idle','idle',0,.12);m.idleT+=dt;
    if(want){m.idleT=0;if(Math.sign(want)!==g.face&&has('about')){m.dir=g.face;enter('about','about',ABOUT.in+2,.06);}else{g.face=Math.sign(want);enter('start','start',12,.06);}}
    else if(g.fear>.35&&has('scared'))enter('scared','scared',16,.08);
    else if(m.idleT>5.5&&FL.now.c==='idle'&&has('idle2')){m.idleT=-9;FL.go('idle2',0,.15);}
    else if(pp.trick>.9&&has('play'))enter('play','play',PLAY.a,.12);}
  {const c=FL.now.c,k=take();if(c===m.pc)footfalls(g,m.pf,k,c);m.pc=c;m.pf=k;}
  // The breeze and her own speed stir the loose ends.
  const u=FL.u,gust=U.uGust.value*(g.hid?.1:1);m.vx=damp(m.vx??0,g.vx,7,dt);m.vy=damp(m.vy??0,g.vy,9,dt);const acc=clamp((m.vx-g.vx)*.9,-5,5);u.blow.value=damp(u.blow.value,gust*58+acc*5+Math.sin(time*.7)*2,6,dt);u.sway.value=damp(u.sway.value,clamp((g.vy-m.vy)*1.6,-22,22),9,dt);
  FL.put(g.x,g.y,.02,g.face,dt);{const a=m.tilt*g.face;for(const q of [FL.o,FL.shadow])q.rotation.z=a;if(Math.abs(a)>.001){FL.o.position.x+=Math.sin(a)*.95;FL.o.position.y+=(1-Math.cos(a))*.95;}}const star=film.lor.clips[FL.now.c]?.star;m.star=null;if(star&&FL.k>.5){const s=star[Math.round(FL.frame(FL.now.c,FL.now.t))];if(s)m.star=[g.x+s[0]*film.lor.unit*g.face,g.y-s[1]*film.lor.unit];}
  G.teamPose(dt,girl,time);};
/*FILMED-END*/
// The same lanterns, sun and sky as the filmed pair see them; the light in the air is read from the painting round her.
const LK=G.LK={lamp:4.2,star:.9,sun:3.5,sky:1.04};const pa=[0,0,0],pb=[0,0,0],air=[1,1,1];
const lightFilm=dt=>{const L=G.filmLight,M=G.mural;const n=G.NL_LAMPS-1,dk=Math.max(U.uDread.value,girl.hid?1:0,U.uIn.value);let li=0;const near=(x,y,k,c,m)=>{if(li<n){L.lp.value[li].set(x,y,.42,k);L.lc.value[li].set(c).multiplyScalar(m);li++;}};for(const q of G.bubbles)if(q.lit>.02)near(q.x,q.y,q.lit,0xffb055,2.6*(.42+.58*dk));for(const q of G.lamps)if(q.lit>.01&&Math.hypot(q.pos.x-girl.x,q.pos.y-girl.y)<8)near(q.pos.x,q.pos.y,q.L.intensity/17,q.post?0xff9a45:0x6aa8ff,LK.lamp*(q.post?1:.7)*(.42+.58*dk));for(const q of G.glows||[])if(q.k>.01)near(q.x,q.y,q.k,q.c,q.m);while(li<n)L.lp.value[li++].set(0,-99,0,0);L.lp.value[n].set(W.x,W.y,.36,wandF);L.lc.value[n].set(0xffd68a).multiplyScalar(LK.star);
  G.probe.day(girl.x,girl.y+1.0,pa);G.probe.dusk(girl.x,girl.y+1.0,pb);const fe=damp(G.feL??0,G.fest(girl.x,girl.y+1),4,dt);G.feL=fe;for(let i=0;i<3;i++)pa[i]*=[.70,.76,.98][i]*(1-fe)+[1.5,1.16,.92][i]*fe;const fr=G.story.ph==='free',rd=G.ride?.on,k=fr?0:rd?.35:G.here.def.dim>.05?G.here.def.dim*(1-woke(girl.x,girl.y))*(G.here.def.low?1-sstep(-6.9,-4.4,girl.y+1):1):Math.max(U.uDread.value*(1-.9*woke(girl.x,girl.y)),.85*G.shade(girl.x,girl.y+1));if(fr)for(let i=0;i<3;i++)pa[i]=[.78,.60,.50][i];if(rd)for(let i=0;i<3;i++)pa[i]=[.30,.33,.46][i];for(let i=0;i<3;i++)air[i]=damp(air[i],pa[i]*(1-k)+pb[i]*k,5,dt);const l=air[0]*.3+air[1]*.6+air[2]*.1;
  // Half the colour of the place, and brighter where the place is bright.
  const b=(.80+Math.min(.65,l*1.7))*(1-.46*k)*(girl.hid?(G.K.t>=0&&!G.woken?1.18:.62):1),c=i=>.5+.5*air[i]/(l+.05);const sky=[.90+.24*fe,.97+.05*fe,1.16-.20*fe],nt=[.62,.72,1.25];L.amb.value.setRGB(...[0,1,2].map(i=>b*LK.sky*c(i)*(sky[i]*(1-k)+nt[i]*k)));L.low.value.setRGB(...[0,1,2].map(i=>b*LK.sky*c(i)*[.62,.60,.34][i]*(1-.6*k)));
  {const e=fe,low=girl.y<-4.5;L.sunC.value.setRGB(.60+.30*e,.76-.10*e,1.18-.62*e).multiplyScalar(LK.sun*(.62-.10*e)*(low?.25:1)*(1-.8*G.rainU.value)*(1-safe));}
  M.Fl.value[0].set(W.x,W.y,.34,wandF*(.30+.9*k+(girl.hid?.6:0)));M.Fc.value[0].setRGB(1.,.72,.34);
  const s=shots[0];M.Fl.value[1].set(s?s.now.x:0,s?s.now.y:-99,.34,s?1.6:0);M.Fc.value[1].setRGB(1.,.66,.28);M.Fl.value[2].set(pp.x,pp.y+.1,.5,.10+.5*k);M.Fc.value[2].set(pp.c);for(let i=0;i<2;i++){const q=G.bubbles.filter(q=>q.lit>.02)[i];M.Fl.value[3+i].set(q?q.x:0,q?q.y:-99,.45,q?q.lit*(.8+1.1*Math.max(k,girl.hid?1:0)):0);M.Fc.value[3+i].setRGB(1.,.70,.32);}
  const gl=(G.glows||[]).slice().sort((a,b)=>(b.pr-a.pr)||Math.hypot(a.x-camX,a.y-camY)-Math.hypot(b.x-camX,b.y-camY));for(let i=0;i<4;i++){const q=gl[i],w=M.Fl.value[5+i];w.set(q?q.x:0,q?q.y:-99,.6,q?q.k*(.9+1.2*k):0);if(q)M.Fc.value[5+i].set(q.c);}};
const woke=(x,y)=>{const w=G.mural.wk.value;return sstep(0,3.5,w.z-Math.hypot(x-w.x,y-w.y));};G.wokeAt=woke;
let safe=0,fade=0;
// ---- Every frame ---------------------------------------------------------------------------------------------------------
const step=dt=>{time+=dt;U.uT.value=time;readPad();if(G.lock){for(const k in hit)hit[k]=false;for(const k in keys)keys[k]=false;pad.x=pad.y=0;pad.jump=pad.pip=pad.cast=false;}G.sailStep(dt);
  if(hit.help){help=!help;document.body.classList.toggle('nohelp',!help);}if(hit.fps)document.body.classList.toggle('fps');
  G.kingStep(dt,camX,camY);
  // After a hit she flickers, and nothing can touch her.
  girl.red=damp(girl.red||0,0,5,dt);if(FL.u.flash)FL.u.flash.value=girl.red*.8+(girl.inv>0?.22+.22*Math.sin(time*32):0);
  G.glows.length=0;G.goldHeld=!!(keys.pip||pad.pip);stepGirl(dt);G.bubbleStep(dt,time,girl);G.teamStep(dt,time,girl,hit);pp=G.pip;if(G.ride?.on&&!G.ride.run){G.ride.draw(dt,time,girl);G.teamPose(dt,girl,time);}else{poseFilm(dt);if(G.ride?.on)G.ride.draw(dt,time,girl);}stepWand(dt);G.levelStep?.(dt,time,girl,pp,W);G.soundStep(dt);G.want=G.tune?.()??'';
  // The grass she stands on closes over her boots; every other blade stays behind her.
  {const s=G.stand.value;if(girl.ground){if(Math.abs(s.x-girl.y)>.06){s.x=girl.y;s.y=0;}s.y=Math.min(1,s.y+dt/.09);}else if(Math.abs(girl.y-s.x)>.22)s.y=0;else s.y=Math.max(0,s.y-dt/.12);}
  U.uHit.value.z+=dt;U.uGirl.value.set(girl.x,girl.y,clamp(girl.vx,-5,5),Math.min(20,Math.max(0,girl.y-G.floor(girl.x,girl.y,girl.y))));U.uPip.value.set(pp.x,pp.y,0,1);
  {const pl=G.poolAt(girl.x,girl.y,.25),inW=!!pl&&girl.y<pl.level,f=G.wetU.feet.value;f.set(girl.x,girl.y,.20+Math.min(.12,Math.abs(girl.vx)*.03),damp(f.w,inW?1:0,inW?14:9,dt));}
  safe=damp(safe,girl.hid?1:0,2.2,dt);G.lampStep(dt,time,girl,pp);lightFilm(dt);G.waterStep(dt,time);G.bladeStep(dt);G.leafStep(dt,time,girl);G.flyStep(dt,time,camX,W,girl.y);G.partStep(dt);
  // The camera leads her a little, sinks into the cave with her and draws back for him.
  const him=/^(walk|look|take|listen)$/.test(G.H.s)&&Math.abs(girl.y-G.H.fl-3)<5&&Math.abs(girl.x-G.H.x)<17,fear=G.K.t>1||G.beat.t>=0?1:0,wide=clamp((13.2/Math.max(.5,cam.aspect)),VH0,11.6),tv=G.zoom||(G.focus?.vh?Math.max(wide,G.focus.vh):him?Math.max(wide,13.3):girl.hid?8.2:fear?Math.max(wide,12.2):G.lightOn?Math.max(wide,11.6):G.rush?Math.max(wide,Math.min(12.4,23.6/cam.aspect)):G.frame?Math.max(wide,G.frame.vh):wide);const pt=G.part(girl.y,girl.x),Zn=G.zone(girl.y,girl.x);if(!lim||G.zoom||lim.p!==pt&&!(lim.p%2&&pt%2))lim={x0:Zn.x0,x1:Zn.x1,y0:Zn.y0,y1:Zn.y1,p:pt};else{lim.p=pt;for(const k of ['x0','x1','y0','y1'])lim[k]=damp(lim[k],Zn[k],3.6,dt);}const Z=lim;vh=G.zoom||damp(vh,Math.min(tv,(Zn.x1-Zn.x0-.2)/cam.aspect),G.focus?1.8:1.3,dt);const half=Math.min(vh/2*cam.aspect,(Z.x1-Z.x0)/2-.1);
  camX=G.zoom?girl.x+(G.zx||0):G.trip?.swap&&G.trip.t<.02?girl.x:damp(camX,G.focus?.x!==undefined?G.focus.x:girl.x+(G.lead=damp(G.lead||0,girl.face*1.0,1.1,dt))+girl.vx*.10,G.focus?2.2:G.back>0?3:7.5,dt);G.back=G.focus?1.2:Math.max(0,(G.back||0)-dt);const mg=G.rush||G.focus?.30:.12;camX=clamp(camX,Z.x0+mg+half,Math.max(Z.x0+mg+half,Z.x1-mg-half));
  G.camUp=Math.max(0,(G.camUp||0)-dt);const gap=G.rush?girl.y-G.flood.L:99,ty=G.focus?.y!==undefined?G.focus.y:him?G.H.fl+5.2:G.frame&&!girl.hid&&!G.rush?Math.max(G.frame.y,girl.y+1.2):girl.y+(girl.hid?(G.K.t>=0&&!G.woken?1.95:1.5):G.rush?2.5-clamp((9.5-gap)/3.5,0,1)*1.75:girl.inSea?1.1:2.15);girl.kick=damp(girl.kick||0,0,9,dt);camY=G.zoom?girl.y+(G.zy??.85):damp(camY,ty,G.rush?4.6:girl.ground?4.2:2.4,dt);if(!G.zoom)camY=clamp(camY,Z.y0+.10+vh/2,Z.y1-.10-vh/2);
  if(G.ride?.on&&!G.zoom){camX=G.ride.cx;camY=G.ride.cy;vh=G.ride.vh;}
  const D=vh/2/Math.tan(cam.fov*Math.PI/360);G.shake=Math.max(0,(G.shake||0)-dt*1.5);const sk=G.shake*G.shake*.22;cam.position.set(camX+(G.zoom?0:Math.sin(time*.23)*.04)+Math.sin(time*71)*sk,camY-girl.kick*.10+Math.sin(time*83+1)*sk,D);cam.updateMatrixWorld();G.stream(camX,camY,dt);G.lens(cam,vh);G.cull(cam,vh);
  mOut.uniforms.dread.value=U.uDread.value*(1-.8*safe);mOut.uniforms.fade.value=(G.hold?1:fade)*(1-(G.veil||0));
  for(const k in hit)hit[k]=false;};
const render=()=>{
  G.scr.value.set(PW,PH);G.vidStep();R.setClearColor(0,0);R.setRenderTarget(lit);R.render(G.nearScene,cam);R.setClearColor(0x14101f,1);R.setRenderTarget(main);R.render(scene,cam);
  let src=main.texture,w=PW,h=PH;downs.forEach((d,i)=>{mDown.uniforms.t.value=src;mDown.uniforms.px.value.set(.5/d.width,.5/d.height);mDown.uniforms.first.value=i?0:1;draw(mDown,d);src=d.texture;});
  for(let i=4;i>=0;i--){mUp.uniforms.t.value=i===4?downs[5].texture:ups[i+1].texture;mUp.uniforms.b.value=downs[i].texture;mUp.uniforms.px.value.set(1/downs[i+1].width,1/downs[i+1].height);draw(mUp,ups[i]);}
  mShaft.uniforms.t.value=main.texture;mOut.uniforms.px.value.set(1/PW,1/PH);mShaft.uniforms.s.value.set(...G.sunXY);mShaft.uniforms.asp.value=PW/PH;draw(mShaft,shaft);
  mOut.uniforms.t.value=main.texture;mOut.uniforms.b.value=ups[0].texture;mOut.uniforms.g.value=shaft.texture;draw(mOut,null);};
Object.assign(G,{FILM:film,mOut,mShaft,step,render,setMode:()=>{},size,cam,R,keys,hit,pad,W,scene,girlFilm:FL,time:()=>time,at:(x,y)=>{lim=null;girl.x=x;girl.y=y;girl.vx=girl.vy=0;girl.ground=false;camX=x;camY=y+2.15;G.teamAt(x,y);G.enterPlace(x,y);}});

// ---- Touch: a thumb on each side ---------------------------------------------------------------------------------------------
{const on=()=>{document.body.classList.add('touch');document.body.classList.remove('pad');};if(touch)on();addEventListener('touchstart',on,{passive:true});
  const st=$('stick'),kn=st.firstElementChild;let id=null,x0=0,y0=0;const mv=(x,y)=>{const d=clamp((x-x0)/46,-1,1),v=clamp((y-y0)/40,-1,1),u=girl.inSea||G.lightOn||G.who===5||G.ride?.free?v:Math.max(0,v);kn.style.transform=`translate(${d*38}px,${u*22}px)`;keys.left=d<-.28;keys.right=d>.28;keys.down=u>(girl.inSea?.42:.78);pad.t=u<-.42;},end=e=>{if(e.pointerId!==id)return;id=null;kn.style.transform='';keys.left=keys.right=keys.down=pad.t=false;};
  st.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;const b=st.getBoundingClientRect();x0=clamp(e.clientX,b.left+b.width*.3,b.right-b.width*.3);y0=clamp(e.clientY,b.top+b.height*.35,b.bottom-b.height*.35);try{st.setPointerCapture(id);}catch{}mv(e.clientX,e.clientY);});st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e.clientX,e.clientY);});for(const n of ['pointerup','pointercancel','lostpointercapture'])st.addEventListener(n,end);
  document.querySelectorAll('#pads button,#who button').forEach(b=>{const k=b.dataset.k,face=/^d\d$/.test(k),up=()=>{keys[k]=false;if(!face)b.classList.remove('on');};b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;hit[k]=true;if(!face)b.classList.add('on');});for(const n of ['pointerup','pointercancel','pointerleave'])b.addEventListener(n,up);});
  addEventListener('contextmenu',e=>e.preventDefault());}

vh=clamp((13.2/Math.max(.5,cam.aspect)),VH0,11.6);for(let i=0;i<90;i++)step(1/60);loaded(93);
// Draw every place once behind the curtain, so nothing has to be prepared while playing.
{const x0=girl.x,y0=girl.y,px=new Uint8Array(4),gl=R.getContext();for(const [x,y] of [...G.visit,[x0,y0]]){girl.x=camX=x;girl.y=y;camY=y+2;step(1/60);R.compile(scene,cam);render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r));}
  G.lamps.forEach(l=>{l.on=!l.post;l.lit=l.post?0:1;});G.trip=null;G.at(x0,y0);girl.y=y0;U.uDread.value=0;for(let i=0;i<120;i++)step(1/60);}
G.camNow=()=>camX;G.hud();G.pickHud();render();loaded(100);G.vidPlay();$('load').classList.add('gone');document.body.classList.add('ready');G.story.title();
let avg=16,avg0=16,resK0=1,tryAt=0,restT=0,tries=0,last=performance.now(),bad=0,frames=0,since=last;
const loop=now=>{requestAnimationFrame(loop);if(G.hold)return;let dt=Math.min(.05,(now-last)/1000);const raw=now-last;last=now;if(dt<=0)return;
  const n=dt>.024?2:1;for(let i=0;i<n;i++)step(dt/n);fade=Math.min(1,fade+dt*1.2);render();
  frames++;if(now-since>500){fps=frames*1000/(now-since);frames=0;since=now;$('fps').textContent=Math.round(fps)+' a second · '+PW+'×'+PH;}
  // If this computer can't keep up, draw a little smaller rather than stutter.
  // Some devices simply show thirty a second, or the processor is the slow part: then a coarser picture helps nobody, and it goes back.
  avg+=(Math.min(raw,100)-avg)*.05;
  if(tryAt){if(now>tryAt){tryAt=0;if(avg>avg0*.88){resK=resK0;restT=now+60000*++tries*tries;size();}}}
  else if(raw>21&&raw<200&&now>6000&&now>restT&&tries<3){if(++bad>45&&resK>.5){resK0=resK;avg0=avg;resK=Math.max(.5,resK*.76);tryAt=now+2600;bad=0;size();}}else bad=Math.max(0,bad-.25);};
mOut.uniforms.fade.value=1;requestAnimationFrame(loop);
// If the device takes the picture away, start again rather than leave a dead page.
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();G.hold=true;const l=$('load');l.classList.remove('gone');l.innerHTML='<p>This device ran out of room for the picture.</p><p><a href="" style="color:#ffb648">Start again</a></p>';});
// The rest of the vale arrives while she is already playing.
const nap=()=>new Promise(r=>setTimeout(r,G.hold?0:30));
G.bring=async id=>{const p=G.places.find(p=>p.id===id);for(let n=0;n<4;n++){try{const q=G.placeOf(id)||await G.addPlace(p);for(const t of Object.values(q.im)){await nap();R.initTexture(t);}await G.thingsBuild(scene,id);await nap();R.compile(scene,cam);G.hud();return true;}catch(e){console.error(e);await new Promise(r=>setTimeout(r,3000));}}return false;};
G.story.rest();G.sheetRest?.().catch(()=>{});
// The waiting picture never holds a child for good: after twenty seconds it offers a fresh start. What was reached is kept.
{const e=$('soon');let n=0,p=null;if(e)setInterval(()=>{if(!e.classList.contains('on')){n=0;p?.remove();p=null;return;}if(++n===20){p=document.createElement('p');p.innerHTML='<a href="" style="pointer-events:auto;color:#ffd27a">Start again</a>';e.append(p);p.firstChild.focus();}},1000);}
}catch(e){console.error(e);$('load').innerHTML=/webgl/i.test(String(e.message||e))?'<p>This browser cannot draw the game.</p><p>Please try another browser or another device.</p>':'<p>This page could not start: '+String(e.message||e).replace(/[<&]/g,'')+'</p><p><a href="">Try again</a></p>';}
})(window.W);
