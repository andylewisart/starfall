// The ribbon of light that swings her from moon to moon. (The rising water of Chapter One is not here; its names stay, so that the other parts need not know.)
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l);
const over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
const F=G.flood={L:-999,v:0,k:0,ice:0,fz:0,ph:'calm',t:0,kids:0,push:0};let scene;
G.floodBuild=async sc=>{scene=sc;G.foeScene(sc);};G.floodStep=()=>{G.rush=!!G.ride?.on;};G.floodOff=G.floodEnd=()=>{};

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
