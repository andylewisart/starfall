// The light on the first page: living gold on the lettering, a star that falls into it, sparks from the wand,
// depth behind and in front, and sparks around the button that is chosen. Without WebGL the painted lettering stays.
(()=>{'use strict';
const q=s=>document.querySelector(s),root=document.documentElement,body=document.body,logo=q('#logo'),heroes=q('#heroes'),girl=heroes.firstElementChild,reel=q('#reel'),cv=q('#glow');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still)return;
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return;
const R=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const make=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,'precision highp float;\n'+f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return{p,u};};

// ---- The lettering: painted color, relief, and lights that wander over it ------------------------------------------
const gold=make('attribute vec2 a;varying vec2 v;uniform vec4 box;uniform vec2 page;void main(){v=a;vec2 p=box.xy+a*box.zw;gl_Position=vec4(p.x/page.x*2.-1.,1.-p.y/page.y*2.,0.,1.);}',`
varying vec2 v;uniform sampler2D pic,rel;uniform float t,on,lit,hit,sweep,px;uniform vec2 eye;
const float P=.22;const vec2 C=vec2(.5433,.2787);const float K=900./470.;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 rot(vec3 c,float a){const vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}
vec3 room(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.20,.065,.02),vec3(.98,.55,.13),smoothstep(.12,.72,y));c=mix(c,vec3(1.,.90,.62),smoothstep(.70,.98,y));
 float w=r.x*1.35+r.y*.55;c+=vec3(1.,.86,.52)*(.95*pow(.5+.5*sin(w*3.2+t*.55+eye.x*2.2),14.)+.5*pow(.5+.5*sin(w*6.1-t*.37-eye.y*2.),22.));return c;}
void main(){vec2 u=(v-P/(1.+2.*P))*(1.+2.*P);vec2 d=(u-C)*vec2(K,1.);float r=length(d);vec3 add=vec3(0.);vec4 c=vec4(0.);
 // the glow behind: breathes, and flares when a star falls in
 float b=.5+.5*sin(t*.9);add+=vec3(1.,.66,.24)*(.10+.03*b+.34*hit)*exp(-r*(5.2-2.4*hit));
 float a=atan(d.y,d.x),ray=pow(.5+.5*sin(a*8.+t*.22),9.)*.6+pow(.5+.5*sin(a*13.-t*.31),12.)*.4;add+=vec3(1.,.76,.36)*ray*(.10+.6*hit)*exp(-r*(4.4-1.8*hit))*smoothstep(.02,.16,r);
 add+=vec3(1.,.90,.66)*(.55+.18*b+1.5*hit)*(exp(-abs(d.y)*150.)*exp(-abs(d.x)*(5.2-2.5*hit))+.7*exp(-abs(d.x)*150.)*exp(-abs(d.y)*(7.-3.*hit)));
 add+=vec3(1.,.97,.86)*(.5+.25*b+1.2*hit)*exp(-r*30.);
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){c=texture2D(pic,u);vec3 m=texture2D(rel,u).rgb;
  if(c.a>.004){vec3 base=c.rgb/max(c.a,.01);vec2 s=(m.xy-.5)*2.06;s+=vec2(eye.x*.16,-eye.y*.12);vec3 n=normalize(vec3(s,.72));vec3 e=reflect(vec3((u.x-.5)*-.35,(u.y-.5)*.25,-1.),n);
   vec3 env=room(normalize(e));float lum=dot(base,vec3(.3,.59,.11));
   vec3 g=base*(.50+.62*env)+env*env*.20*(.35+lum);
   vec3 L=normalize(vec3(eye.x*1.5-(u.x-.5)*2.,-eye.y*1.2+(u.y-.5)*1.4,.72));g+=vec3(1.,.88,.58)*pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),46.)*.95;
   float q=(u.x+u.y*.32-sweep)*7.;float sw=exp(-q*q);g+=vec3(1.,.95,.80)*sw*(.30+.95*pow(clamp(dot(n,normalize(vec3(-.55,.55,.7))),0.,1.),3.));
   vec2 cell=floor(u*vec2(K,1.)*210.);float k=h(cell);float tw=pow(.5+.5*sin(t*(1.1+k*2.6)+k*80.+eye.x*9.+eye.y*7.),44.);g+=vec3(1.,.96,.82)*step(.93,k)*tw*1.5*smoothstep(.3,.62,lum);
   float w=m.z;if(w>.02){vec3 f=rot(base,sin(u.x*9.-t*1.15)*.55+t*.35);f=mix(f,f*f*1.25+.06,.35);f+=vec3(1.)*pow(.5+.5*sin(u.x*26.+u.y*12.-t*2.3),18.)*.42;g=mix(g,f*(1.08+.6*hit),clamp(w*1.2,0.,1.));}
   g*=1.+.45*hit*exp(-r*1.6);
   // written by light from left to right when the page opens
   float edge=u.x+.06*sin(u.y*9.);float seen=smoothstep(on+.01,on-.05,edge);float hot=exp(-pow((edge-on+.02)*17.,2.))*step(on,1.25);c=vec4(g*c.a*seen,c.a*seen);c.rgb+=vec3(1.,.86,.5)*hot*texture2D(pic,u).a*1.7;}}
 add*=smoothstep(.45,1.05,on);vec2 o=min(v,1.-v);add*=smoothstep(0.,.10,o.x)*smoothstep(0.,.10,o.y);
 gl_FragColor=vec4(c.rgb+add*(1.-c.a*.55),c.a)*lit;}`);

// ---- Dust, glints, sparks: one kind of point with three shapes -----------------------------------------------------
const dust=make('attribute vec4 a;attribute vec4 c;attribute vec2 s;varying vec4 k;varying vec2 z;uniform vec2 page;uniform float px;void main(){k=c;z=s;gl_Position=vec4(a.x/page.x*2.-1.,1.-a.y/page.y*2.,0.,1.);gl_PointSize=min(a.z*px,250.);}',`
varying vec4 k;varying vec2 z;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),f;
 if(z.x<.5)f=pow(max(0.,1.-r),2.2)+pow(max(0.,1.-r*2.6),2.)*1.4;
 else if(z.x<1.5){float c=cos(z.y),s=sin(z.y);p=mat2(c,-s,s,c)*p;vec2 a=abs(p);float fade=max(0.,1.-r);f=(.020/(a.y+.014)*max(0.,1.-a.x)*max(0.,1.-a.x)+.020/(a.x+.014)*max(0.,1.-a.y)*max(0.,1.-a.y))*fade+pow(max(0.,1.-r*2.),2.)*1.2;}
 else f=smoothstep(1.,.86,r)*(.55+.45*smoothstep(.55,.95,r));
 gl_FragColor=vec4(k.rgb*k.a*f,0.);}`);
const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
const MAX=420,D=new Float32Array(MAX*10),buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);
const tex=(u,unit)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,unit===0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok();};i.onerror=no;i.src=u;});

let W=1,H=1,px=1,u=1,box={x:0,y:0,w:1,h:1},star={x:0,y:0},tall=false;const wand={x:0,y:0};
const size=()=>{W=innerWidth;H=innerHeight;px=Math.min(devicePixelRatio||1,1.75,Math.sqrt(2.3e6/(W*H)));px=Math.max(px,.75);cv.width=Math.round(W*px);cv.height=Math.round(H*px);gl.viewport(0,0,cv.width,cv.height);const b=logo.getBoundingClientRect();box={x:b.left-at.lx,y:b.top-at.ly,w:b.width,h:b.height};u=Math.min(W,H*1.5)/1280;tall=W/H<=1.25;};
const at={x:0,y:0,lx:0,ly:0};let aim=null,aimT=-9;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;aim={x:e.clientX/W*2-1,y:e.clientY/H*2-1};aimT=now;});addEventListener('resize',size);
const GLINT=[0.18,0.534,0.126,0.413,0.808,0.551,0.299,0.457,0.13,0.84,0.066,0.615,0.292,0.57,0.898,0.547,0.476,0.557,0.604,0.545,0.901,0.423,0.188,0.802,0.727,0.828,0.719,0.466,0.812,0.443,0.951,0.687,0.394,0.462,0.522,0.751,0.492,0.811,0.667,0.438,0.896,0.681,0.237,0.73];
const live=[],add=(o)=>{if(live.length<MAX-90)live.push(Object.assign({x:0,y:0,vx:0,vy:0,s:6,l:1,a:1,k:0,g:0,d:0,r:0,w:0,c:[1,.78,.36],t:0},o));};
const warm=()=>{const v=Math.random();return v<.55?[1,.74,.30]:v<.85?[1,.92,.68]:[1,.55,.22];};
const mote=(any)=>({x:R(W),y:any?R(H):H+20,s:R(9,3),v:R(17,5),p:R(TAU),q:R(1.3,.4),a:R(.55,.15),z:R(1,.3)});let motes=[],soft=[];
const burst=(x,y,n,v=260,o={})=>{for(let i=0;i<n;i++){const a=R(TAU),f=v*Math.sqrt(Math.random())*u;add({x,y,vx:Math.cos(a)*f,vy:Math.sin(a)*f-40*u,s:R(13,4)*u,l:R(1.3,.5),g:150*u,d:1.7,k:i%5===0?1:0,w:R(4,-4),c:warm(),...o});}};
let now=0,last=0,on=-.15,hit=0,sweep=-1,nextStar=3.4,comet=null,glintT=0,sparkT=0,lit=1,chosen=null,run=0,ready=false,rect=null,rectT=0;

// What the page may ask for: sparks from a button, and the way into a chapter.
window.Glow={press(b){if(!ready||!b)return;const r=b.getBoundingClientRect();for(let i=0;i<46;i++){const e=edge(r,Math.random()),f=R(210,50)*u;add({x:e.x,y:e.y,vx:e.nx*f+R(40,-40),vy:e.ny*f+R(30,-50),s:R(15,5)*Math.max(u,.6),l:R(.95,.35),g:190*u,d:2,k:i%4===0?1:0,w:R(5,-5),c:warm()});}hit=Math.max(hit,.5);}};
const edge=(r,t)=>{const p=2*(r.width+r.height);let s=t*p;if(s<r.width)return{x:r.left+s,y:r.top+2,nx:0,ny:-1};s-=r.width;if(s<r.height)return{x:r.right-2,y:r.top+s,nx:1,ny:0};s-=r.height;if(s<r.width)return{x:r.right-s,y:r.bottom-2,nx:0,ny:1};s-=r.width;return{x:r.left+2,y:r.bottom-s,nx:-1,ny:0};};

const step=dt=>{const deep=body.classList.contains('deep');lit+=((deep?0:1)-lit)*Math.min(1,dt*7);
 // depth: follows the mouse, otherwise it drifts by itself
 const free=!aim||now-aimT>4,tx=free?Math.sin(now*.31)*.55:aim.x,ty=free?Math.sin(now*.23+1)*.4:aim.y,k=Math.min(1,dt*(free?.9:3.2));at.x+=(tx-at.x)*k;at.y+=(ty-at.y)*k;
 const m=Math.min(W,H)*.01;at.lx=-at.x*m*.5;at.ly=-at.y*m*.4;reel.style.transform=`translate3d(${(at.x*m*1.5).toFixed(2)}px,${(at.y*m).toFixed(2)}px,0) scale(1.045)`;logo.style.transform=`translate3d(${at.lx.toFixed(2)}px,${at.ly.toFixed(2)}px,0)`;
 const kids=heroes.children,bob=Math.sin(now*.9)*m*.45;for(let i=0;i<kids.length;i++){const z=[1,1.9,2.5,2.2,2.8][i]*m;kids[i].style.translate=`${(-at.x*z).toFixed(2)}px ${(-at.y*z*.7+(i?0:bob)).toFixed(2)}px`;}
 const hb=heroes;const hw=hb.offsetWidth,hh=hb.offsetHeight,hx=hb.offsetLeft-(tall?hw/2:0),hy=hb.offsetTop;wand.x=hx+hw*.3165-at.x*m;wand.y=hy+hh*.0815-at.y*m*.7+bob;
 star.x=box.x+at.lx+box.w*.5433;star.y=box.y+at.ly+box.h*.2787;
 on=Math.min(1.4,on+dt*.72);hit=Math.max(0,hit-dt*(hit>.5?1.15:.6));sweep+=dt*.85;
 for(const p of motes){p.y-=p.v*dt*p.z;p.x+=Math.sin(now*p.q+p.p)*7*dt;if(p.y<-20)Object.assign(p,mote(false));}
 for(const p of soft){p.y-=p.v*dt;if(p.y<-90)p.y=H+90;}
 if(!deep){
  // the star that gives the game its name
  nextStar-=dt;if(nextStar<0&&!comet&&on>1.2){const x=star.x+box.w*(tall?.55:.85),y=-40;comet={x0:x,y0:y,t:0};}
  if(comet){comet.t+=dt/.82;const e=Math.min(1,comet.t),f=e*e*(3-2*e)*.35+e*e*.65,x=comet.x0+(star.x-comet.x0)*f,y=comet.y0+(star.y-comet.y0)*f;comet.x=x;comet.y=y;for(let i=0;i<5;i++)add({x:x+R(5,-5)*u,y:y+R(5,-5)*u,vx:R(34,-14)*u,vy:R(12,-26)*u,s:R(15,5)*u,l:R(.95,.3),d:1.5,g:26*u,c:warm()});
   if(e>=1){comet=null;nextStar=R(13,8);hit=1;sweep=-.12;burst(star.x,star.y,58,330);}}
  glintT-=dt;if(glintT<0&&on>1.1&&GLINT.length){glintT=R(.5,.14);const i=(Math.random()*GLINT.length/2|0)*2;add({x:0,y:0,lx:GLINT[i],ly:GLINT[i+1],s:R(74,34)*u*(tall?1.5:1),l:R(1,.55),k:1,r:R(.3,-.3),w:R(.7,-.7),c:[1,.93,.74],a:.95,pulse:1});}
  sparkT-=dt;while(sparkT<0){sparkT+=.045;const a=R(TAU),f=R(52,8)*u;add({x:wand.x+Math.cos(a)*9*u,y:wand.y+Math.sin(a)*9*u,vx:Math.cos(a)*f+(at.x-tx)*-30+18*u,vy:Math.sin(a)*f-14*u,s:R(12,3.5)*u,l:R(1.5,.5),g:58*u,d:1.1,k:Math.random()<.2?1:0,w:R(4,-4),c:warm()});}
 }
 // two sparks run around the chosen button
 const f=document.activeElement,b=f&&f.tagName==='BUTTON'&&f.closest('.sheet.on')?f:null;if(b!==chosen){chosen=b;rectT=0;run=Math.random();}rectT-=dt;if(b&&rectT<=0){rect=b.getBoundingClientRect();rectT=.12;}
 if(b&&rect&&rect.width){run+=dt*.20;for(const o of [0,.5]){const e=edge(rect,(run+o)%1);add({x:e.x,y:e.y,vx:e.nx*R(26,4),vy:e.ny*R(26,4)-5,s:R(13,6)*Math.max(u,.62),l:R(.75,.3),d:1,c:warm(),a:.85});if(Math.random()<dt*7)add({x:e.x,y:e.y,s:R(40,22)*Math.max(u,.62),k:1,l:.45,w:2,c:[1,.95,.8],pulse:1});}}
 for(let i=live.length-1;i>=0;i--){const p=live[i];p.t+=dt;if(p.t>=p.l){live[i]=live[live.length-1];live.pop();continue;}const d=Math.exp(-p.d*dt);p.vx*=d;p.vy=p.vy*d+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;}
};
const draw=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(lit>.01){gl.useProgram(gold.p);const g=gold.u,P=.22;gl.uniform1i(g.pic,0);gl.uniform1i(g.rel,1);gl.uniform2f(g.page,W,H);gl.uniform4f(g.box,box.x+at.lx-box.w*P,box.y+at.ly-box.h*P,box.w*(1+2*P),box.h*(1+2*P));gl.uniform1f(g.t,now);gl.uniform1f(g.on,on);gl.uniform1f(g.lit,lit);gl.uniform1f(g.hit,hit*hit);gl.uniform1f(g.sweep,sweep);gl.uniform2f(g.eye,at.x,at.y);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.bindAttribLocation(gold.p,0,'a');const a=gl.getAttribLocation(gold.p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 let n=0;const put=(x,y,s,c,a,k,r)=>{if(n>=MAX||a<.004)return;const i=n++*10;D[i]=x;D[i+1]=y;D[i+2]=s;D[i+3]=0;D[i+4]=c[0];D[i+5]=c[1];D[i+6]=c[2];D[i+7]=a;D[i+8]=k;D[i+9]=r;};
 const M=Math.min(W,H)*.01;
 for(const p of soft)put(p.x-at.x*M*p.z*4,p.y-at.y*M*p.z*3,p.s,[1,.70,.30],p.a*lit*(.6+.4*Math.sin(now*p.q+p.p)),2,0);
 for(const p of motes)put(p.x-at.x*M*p.z*3,p.y-at.y*M*p.z*2,p.s*Math.max(u,.6),[1,.82,.46],p.a*(.35+.65*Math.pow(.5+.5*Math.sin(now*p.q*2+p.p),2))*(.25+.75*lit),0,0);
 if(lit>.02){const w=.5+.5*Math.sin(now*2.3);put(wand.x,wand.y,(150+26*w)*u,[1,.68,.24],.42*lit,0,0);put(wand.x,wand.y,(168+40*w)*u,[1,.9,.62],.80*lit,1,now*.35);put(wand.x,wand.y,(104-22*w)*u,[1,.96,.8],.55*lit,1,-now*.5+.78);}
 if(comet&&comet.x!==undefined){put(comet.x,comet.y,120*u,[1,.82,.5],lit,0,0);put(comet.x,comet.y,170*u,[1,.95,.8],lit,1,now*3);}
 for(const p of live){const e=p.t/p.l,a=p.a*(p.pulse?Math.sin(Math.PI*e):1-e*e);put(p.lx!==undefined?box.x+at.lx+p.lx*box.w:p.x,p.ly!==undefined?box.y+at.ly+p.ly*box.h:p.y,p.s*(p.pulse?.45+.55*Math.sin(Math.PI*e):1-.5*e),p.c,a*(p.lx!==undefined?lit:1),p.k,p.r);}
 gl.useProgram(dust.p);gl.uniform2f(dust.u.page,W,H);gl.uniform1f(dust.u.px,px);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,n*10));
 for(const [name,c,o] of [['a',4,0],['c',4,16],['s',2,32]]){const a=gl.getAttribLocation(dust.p,name);if(a<0)continue;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,c,gl.FLOAT,false,40,o);}gl.drawArrays(gl.POINTS,0,n);};
let slow=0;const frame=ms=>{requestAnimationFrame(frame);if(document.hidden)return;let dt=(ms-last)/1000;if(slow&&dt<1/34)return;last=ms;if(dt>.2)dt=.016;dt=Math.min(dt,.05);now+=dt;step(dt);draw();};
Promise.all([tex('logo.webp',0),tex('front/relief.webp',1)]).then(()=>{size();motes=Array.from({length:tall?34:54},()=>mote(true));soft=Array.from({length:tall?5:9},()=>({x:R(W),y:R(H),s:R(120,38)*Math.max(u,.6),v:R(9,3),z:R(1.6,.7),q:R(.6,.2),p:R(TAU),a:R(.085,.03)}));ready=true;root.classList.add('glows');
 cv.addEventListener('webglcontextlost',()=>{ready=false;root.classList.remove('glows');cv.hidden=true;});
 window.Glow.state=()=>({n:live.length,on,hit,lit,px,x:wand.x,y:wand.y});window.Glow.star=()=>{nextStar=0;};requestAnimationFrame(frame);}).catch(()=>{});
})();
