// Water in the house: what is painted ripples by itself; what rises out of a pipe is a film of real water, laid in the basin as high as it stands.
// How she swims and dives. And the ribbon of light that swings her from lantern to lantern.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l);
const over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
const F=G.flood={L:-999,ph:'calm',rib:null};let scene,vid=null,vt=null;G.rush=false;
const swell=(x,t)=>Math.sin(x*.55+t*1.1)*.07+Math.sin(x*1.3-t*1.7)*.04;
G.waterOf=(x,y)=>G.waters.find(w=>w.L>w.lo&&x>w.a&&x<w.b&&y<w.L+1.6&&y>w.lo-1.4);G.seaAt=(x,y)=>G.waters.find(w=>w.L>w.lo&&x>w.A-.2&&x<w.B+.2&&y<w.L+1.6&&y>w.lo-1.4)?.L??null;
// The basins that fill up. L0: as it is painted.
const FILLS=[].map(id=>{const w=G.waters.filter(w=>w.id===id);return {id,w,L0:id==='ship'?-99:w[0].L,m:null,v:0};});
G.setWater=(id,L,now)=>{const f=FILLS.find(f=>f.id===id);f.to=L;if(now)for(const w of f.w)w.L=L;};G.fills=FILLS;
// What of the painted water lies in front of her: the same picture once more, over her legs, with a bright line where it closes round her.
let fm,hu;G.floodBuild=async sc=>{scene=sc;G.foeScene(sc);hu={...U,...G.mural,fl:{value:new T.Vector4(-99,0,0,0)}};fm=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:hu,vertexShader:'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
  fragmentShader:G.LOOK+`uniform vec4 fl;void main(){vec2 P=vWp.xy;float h=(sin(P.x*.55+uT*1.1)*.07+sin(P.x*1.3-uT*1.7)*.04)*.32+.018*sin(P.x*7.-uT*4.)*exp(-pow((P.x-fl.y)*1.1,2.)),d=fl.x+h-P.y;if(d<-.03)discard;
    vec2 uv=muv(P);vec4 m=texture2D(Mk,uv);vec4 c=look(P,uv,m,-.35);vec3 o=mix(vec3(.010,.028,.085),c.rgb,m.r*c.a);
    float e=(P.x-fl.y)/fl.z,s=smoothstep(1.,.35,abs(e)),a=smoothstep(-.03,.05,d)*mix(.42,.90,smoothstep(0.,1.0,d))*smoothstep(fl.w-.25,fl.w+.1,P.y)*s;
    float rim=exp(-pow((d-.02)*17.,2.))*smoothstep(.85,.2,abs(e));o+=(vec3(.12,.24,.50)+c.rgb*1.3)*rim*.8;a=max(a,rim*.75);gl_FragColor=vec4(o*a,a);}`}));fm.frustumCulled=false;fm.renderOrder=4.86;fm.visible=false;sc.add(fm);
  if(G.hasFill)(async()=>{try{const url=URL.createObjectURL(new Blob([await G.raw('fill.mp4')],{type:'video/mp4'}));const v=vid=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);
    vt=new T.VideoTexture(v);vt.colorSpace=T.NoColorSpace;vt.minFilter=vt.magFilter=T.LinearFilter;vt.generateMipmaps=false;F.vid=v;}catch(e){console.warn(e);}})();};
// The filmed basin: 15 units of water side by side, every other one turned round, so that no seam shows.
const VW=15,VH=VW*418/1280,TOPK=.30;
const fillMesh=f=>{const pl=G.placeOf(f.w[0].place);if(!pl||!vt)return null;const u={...U,...pl.m,map:{value:vt},fl:{value:new T.Vector4()}};const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:u,vertexShader:'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
  // fl: level, from, to, how wild
  fragmentShader:G.LOOK+`uniform sampler2D map;uniform vec4 fl;void main(){vec2 P=vWp.xy;float d=fl.x-P.y;float k=(P.x-fl.y)/${VW.toFixed(1)};float i=floor(k),t=k-i;if(mod(i,2.)>.5)t=1.-t;
    vec2 q=vec2(mix(.01,.99,t),1.-(${TOPK.toFixed(2)}+d/${VH.toFixed(3)}));float deep=smoothstep(.10,-.9,q.y);q.y=clamp(q.y,.03,.985);vec3 c=texture2D(map,q).rgb;float l=max(c.r,max(c.g,c.b));
    float in1=smoothstep(.12,.55,d),a=mix(smoothstep(.10,.42,l)*smoothstep(-1.2,-.5,d),.62+.20*smoothstep(1.,6.,d),in1);c=lin(c)*1.25+vec3(.002,.012,.022);c=mix(c,vec3(.002,.020,.040),deep*.75);
    float g0=gone(P);vec3 o=c*mix(vec3(1.10,1.05,1.),vec3(.52,.60,.86),g0);o+=c*vec3(1.5,.80,.34)*lamps(P)*.8;for(int j=0;j<${G.NL};j++){if(Fl[j].w<.004)continue;vec2 e=Fl[j].xy-P;float r=dot(e,e);o+=c*Fc[j]*Fl[j].w*.9/(1.+r*1.6)*smoothstep(16.,4.,r);}
    a*=smoothstep(0.,.10,P.x-fl.y)*smoothstep(0.,.10,fl.z-P.x);gl_FragColor=vec4(o*a,a);}`}));m.frustumCulled=false;m.renderOrder=4.86;scene.add(m);f.u=u;return m;};
const fillStep=(dt,g)=>{let any=false,loud=0;for(const f of FILLS){const w=f.w[0];if(f.to!==undefined&&Math.abs(f.to-w.L)>.005){const d=f.to-w.L,v=clamp(d*1.2,-3,f.id==='ship'?1.5:1.15),n=Math.abs(d)<Math.abs(v*dt)?f.to:w.L+Math.max(Math.abs(v),.12)*Math.sign(d)*dt;for(const q of f.w)q.L=n;f.v=Math.abs(v);if(Math.abs(g.y-n)<14&&g.x>w.A-14&&g.x<w.B+14)loud=.5;}else f.v=0;
    const on=w.L>f.L0+.04&&w.L>w.lo+.05&&Math.abs(g.x-(w.A+w.B)/2)<36&&Math.abs(g.y-w.L)<24;if(on&&!f.m)f.m=fillMesh(f);if(!f.m)continue;f.m.visible=on;if(!on)continue;any=true;const y0=w.lo-(f.id==='ship'?.02:.6),y1=w.L+1.3;f.m.scale.set(w.B-w.A,y1-y0,1);f.m.position.set((w.A+w.B)/2,(y0+y1)/2,0);f.u.fl.value.set(w.L,w.A,w.B,f.v);}
  G.loopVol.basinfill=loud;if(vid){if(any&&vid.paused&&!G.hold)vid.play().catch(()=>{});else if((!any||G.hold)&&!vid.paused)vid.pause();}};
G.floodStep=(dt,time,g)=>{fillStep(dt,g);const w=G.waterOf(g.x,g.y),fl=w&&FILLS.find(f=>f.id===w.id);fm.visible=!!w&&g.y<w.L+.1&&g.y>w.L-2.4&&!G.trip&&!(fl&&fl.m?.visible);if(fm.visible){const pl=G.placeOf(w.place)?.m;if(pl)for(const k in pl)if(hu[k]!==pl[k])hu[k]=pl[k];hu.fl.value.set(w.L,g.x,2.1,w.id==='sea'?-5.15:-17.4);fm.scale.set(4.2,3.6,1);fm.position.set(g.x,w.L-1.7,0);}
  // Glints on the crests, wherever water lies near her.
  if(rnd()<dt*4){const q=G.waters.find(q=>q.L>q.lo&&g.x>q.a-8&&g.x<q.b+8&&Math.abs(q.L-g.y)<7);if(q){const x=clamp(g.x+rnd(-9,9),q.a+.4,q.b-.4),f=G.fest(x,q.L);G.spark(x,q.L+rnd(-.9,.1),.1,0,rnd(.02,.1),[.7+1.1*f,.95+.1*f,1.5-.9*f],rnd(.3,.7),0,1);}}
  {let d=99;for(const q of G.waters)if(q.L>q.lo&&(q.L<-4.6)===(g.y<-4.6))d=Math.min(d,Math.max(0,q.a-g.x,g.x-q.b)+Math.abs(q.L-g.y)*.7);G.loopVol.sea=.12*Math.exp(-d/7);}};
G.floodOff=()=>{};
G.swell=swell;
// She swims. Left and right as always; down and she dives, up or the jump button and she rises; at the surface a jump takes her right out of the water.
const blub=(x,y,n)=>{for(let i=0;i<n;i++)G.spark(x+rnd(-.12,.12),y+rnd(-.1,.1),.1,rnd(-.2,.2),rnd(.7,1.6),[.75,1.05,1.05],rnd(.5,1.2),1.2,.6);};
// The nearest edge above the water she could pull herself up to: where to, and how high.
G.bankAt=(g,top,want)=>{let b=null,bd=9;for(const [a,z,y] of G.ground){const up=y-top;if(up<1.2||up>(G.wet>16?5.7:3.65))continue;const m=Math.min(.35,(z-a)/2),x=clamp(g.x+want*1.5,a+m,z-m),d=x-g.x,far=Math.abs(d);if(far>2.1||want&&far>.4&&Math.sign(d)!==Math.sign(want))continue;if(G.roof(g.x,top)<y+.4)continue;const c=far+up*.35;if(c<bd){bd=c;b={x,y,up};}}return b;};
G.wet=0;G.swimSea=(g,want,dt,c)=>{{const q0=G.D.soft&&G.waters.find(q=>q.L>q.lo&&g.x>q.A-.2&&g.x<q.B+.2&&G.part(q.L,g.x)===G.part(g.y,g.x)&&q.L<g.y+2),w=q0?q0.L:null;if(typeof w!=='number'||g.ground&&!g.inSea&&g.y>w+3.4)G.wet=0;else G.wet+=dt;}const s=G.seaAt(g.x,g.y);if(s===null||!g.inSea&&(g.y>s-.45||g.vy>3)||g.rib){if(g.inSea){g.inSea=false;g.lean=0;}return false;}
  const time=G.time?.()??0,cv=true,top=s+swell(g.x,time)*.32-1.02,f0=G.floor(g.x,g.y,g.y+.02);
  if(!g.inSea){g.inSea=true;const v=Math.max(0,-g.vy);g.vy*=.45;g.floating=false;g.flail=0;if(v>1.5){const k=clamp(v/10,.25,1);sfx('splash',.42*k,rnd(.9,1.05));sfx('spray',.25*k,1);for(let i=0;i<30*k;i++){const a=rnd(-1,1);G.drop(g.x+a*.5,s+.05,a*rnd(1,3.4),rnd(1.5,5)*(1-.4*Math.abs(a)),rnd(.5,1.3));}blub(g.x,g.y+.6,Math.round(14*k));}}
  // Shallow enough to stand in.
  if(f0>s-.62&&g.y<=f0+.06&&g.vy<=.5&&!c.down){g.inSea=false;g.lean=0;g.y=f0;g.ground=true;g.vy=0;return false;}
  const under=g.y<top-.35;g.dive=under;if((c.cast||c.jump)&&!under&&G.ribbon(g)){g.inSea=false;g.lean=0;return true;}
  if(c.jump&&!under){const bk=G.bankAt(g,top,want);g.inSea=false;g.lean=0;g.swim=0;g.vy=bk?Math.max(10.6,Math.sqrt(2*26*(bk.up+.75))):10.6;g.haul=bk?{x:bk.x,y:bk.y,t:1.5}:null;g.ground=false;g.air=.12;g.held=true;g.spent=false;g.bounced=bk&&bk.up>1.9?.7:.25;if(bk&&bk.up>3.65){sfx('wind',.4,1.5);sfx('swoop',.3,1.3);for(let i=0;i<18;i++)G.soft(g.x+rnd(-.7,.7),s+rnd(0,.5),rnd(-.5,.5),rnd(3,8),.25,1.1,rnd(.5,1),.4);}if(G.FM){G.FM.next=Math.abs(g.vx)>1.6?'leap':'hop';G.FM.s='idle';}sfx('splash',.34,1.1);for(let i=0;i<16;i++){const a=rnd(-1,1);G.drop(g.x+a*.4,s+.05,a*2.4,rnd(1,4),rnd(.5,1.2));}g.y=Math.max(g.y,top)+.02;return true;}
  const sp=under?4.7:4.0;g.vx=damp(g.vx,want*sp,4.2,dt);if(want)g.face=Math.sign(want);
  let to;if(c.down)to=-4.2;else if(c.up)to=under?4.8:(top-g.y)*6;else to=under?.85:(top-g.y)*6;g.vy=damp(g.vy,to,c.down||c.up?4.6:under?2.2:9,dt);
  const ox=g.x,oy=g.y;g.x=G.block(g.x+g.vx*dt,g.y,g.x);if(Math.abs(g.x-ox)<Math.abs(g.vx*dt)*.5)g.vx*=.4;g.y+=g.vy*dt;const rf=G.roof(g.x,g.y);if(g.y+1.5>rf&&g.vy>0){g.y=Math.min(oy,rf-1.5);g.vy=0;/* under a quay: whoever wants up slides to the nearest open water */const C=(c.up||!want)&&G.CEIL.find(q=>q[2]===rf&&g.x>q[0]&&g.x<q[1]);if(C){const L=!G.solidAt(C[0]-.8,g.y)&&G.roof(C[0]-.8,g.y)>90,R=!G.solidAt(C[1]+.8,g.y)&&G.roof(C[1]+.8,g.y)>90,d=L&&(!R||g.x-C[0]<C[1]-g.x)?-1:R?1:0;if(d&&Math.min(g.x-C[0],C[1]-g.x)<7)g.vx=damp(g.vx,d*4.2,9,dt);}}
  // The bottom, and whatever she could stand on, holds her from above.
  const fl=G.floor(g.x,g.y,oy);if(g.y<fl){g.y=fl;g.vy=Math.max(0,g.vy);}if(G.block(g.x,g.y,g.x)!==g.x)g.x=G.block(g.x,g.y,ox);
  if(!under&&!c.down&&g.y>top)g.y=damp(g.y,top,6,dt);
  const v=Math.hypot(g.vx,g.vy),a=under||c.down?clamp(Math.atan2(Math.abs(g.vx),g.vy+(under?.3:1.6)),0,2.5)*sstep(.6,3,v):.42*Math.min(1,Math.abs(g.vx)/4);g.lean=damp(g.lean||0,-a,6,dt);
  g.swim=.12;g.ground=true;g.air=0;g.coyote=0;g.buf=0;g.held=false;g.floatT=G.D.float;g.still=v<.3&&!under?g.still+dt:0;g.spent=false;g.fear=0;
  g.blub=(g.blub||0)-dt;if(under&&g.blub<=0){g.blub=rnd(.25,.7);blub(g.x+g.face*.2,g.y+1.1,3);if(rnd()<.4)sfx('bubble',.10,rnd(1.2,1.6));}
  if(!under&&Math.abs(g.vx)>1&&rnd()<dt*22)G.drop(g.x+g.face*.5,s+.08,g.vx*.4+rnd(-.5,.5),rnd(.5,1.7),rnd(.4,.9));return true;};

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
