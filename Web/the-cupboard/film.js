// Characters as filmed: every frame a real one, the moments between them filled in along the motion itself,
// and lit from any side with light the film model showed us.
(function(G){
'use strict';
const T=THREE,{U,damp,clamp,sstep}=G;
const LAMPS=G.NL_LAMPS=10;
const L=G.filmLight={lp:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,-99,0,0))},lc:{value:Array.from({length:LAMPS},()=>new T.Color(0))},sun:{value:new T.Vector3(.50,.46,-.73)},sunC:{value:new T.Color(0xffa25e)},amb:{value:new T.Color(0xa9a4f0)},low:{value:new T.Color(0x5a4456)},k:{value:new T.Vector4(1,1,1,1)},cut:{value:new T.Vector3(-999,0,0)},hT:{value:null},hW:{value:new T.Vector2()},hd:{value:0}};
const VS=G.LOOKV+`uniform vec2 box0,box1;uniform float fx,unit;uniform vec4 sh;varying vec2 p;varying vec3 vS;
void main(){vec2 q=mix(box0,box1,uv);p=vec2(q.x,-q.y);vec3 t=vec3(q.x*fx*unit,q.y*unit,0.);vec4 w=modelMatrix*vec4(t,1.);vWp=w.xyz;vS=vec3(0.);
#ifdef SHADOW
  float h=max(t.y,0.)+sh.y;vec3 g=vec3(modelMatrix[3].x+t.x+h*1.02,sh.x+.045-h*.165+min(t.y,0.)*.4,0.);vS=vec3(h,g.xy);w=vec4(g,1.);
#endif
#ifdef MIRROR
  float y2=sh.z-(w.y-sh.z)*.86;vS=vec3(w.x,y2,sh.z-y2);w.y=y2;
#endif
  gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=G.LOOK+`
#ifndef BIAS
#define BIAS 0.
#endif
uniform float uHouse;uniform vec4 sh;uniform vec2 span;varying vec3 vS;
uniform sampler2D col,lit,mot;uniform vec2 cS,mS;
#ifdef TWO
uniform sampler2D colB,litB,motB;uniform vec2 cSB,mSB;
#endif
uniform float fx,unit,loose,blow,sway,blur;varying vec2 p;
struct Fr{vec4 r;vec4 o;vec4 m;vec2 mo;};                       // place in the sheet, offset and scale, place of its motion
uniform sampler2D hT;uniform vec2 hW;uniform float hd;
uniform vec4 fA[4],fO[4],fM[2];uniform vec2 fMo[2];uniform vec3 mixK;       // now: 0,1  before: 2,3   mixK: between, between, now against before
uniform vec4 lp[${LAMPS}];uniform vec3 lc[${LAMPS}];uniform vec3 sun,sunC,amb,low;uniform vec4 k;uniform vec3 cut;uniform float flash,haze,ff;
vec4 pick(int i,vec2 q,out vec4 l){vec4 r=fA[i],o=fO[i];vec2 s=(q-o.xy)/o.zw;float in1=step(0.,s.x)*step(0.,s.y)*step(s.x,r.z)*step(s.y,r.w);vec2 t=(r.xy+clamp(s,vec2(1.),r.zw-1.))/cS;t.y=1.-t.y;
  
#ifdef TWO
  if(i>1){t=(r.xy+clamp(s,vec2(1.),r.zw-1.))/cSB;t.y=1.-t.y;vec4 d=texture2D(colB,t,BIAS);l=texture2D(litB,t,BIAS);d.a*=in1;return d;}
#endif
  vec4 c=texture2D(col,t,BIAS);l=texture2D(lit,t,BIAS);c.a*=in1;return c;}
vec3 move(int i,vec2 q){vec4 r=fM[i];vec2 s=(q-fMo[i])*.25;vec2 t=(r.xy+clamp(s,vec2(.5),r.zw-.5));vec3 m;
#ifdef TWO
  if(i>0){t/=mSB;t.y=1.-t.y;m=texture2D(motB,t).xyz;}else
#endif
  {t/=mS;t.y=1.-t.y;m=texture2D(mot,t).xyz;}m.xy=(m.xy*255.-128.)/127.;m.xy=sign(m.xy)*m.xy*m.xy*200.;return m;}
void lay(int i,vec2 q,float t,float ext,out vec4 c,out vec4 l){vec3 m=move(i,q);
  vec4 la,lb;vec4 a=pick(i*2,q-m.xy*(t+ext),la),b=pick(i*2+1,q+m.xy*(1.-t-ext),lb);float w=t*b.a+(1.-t)*a.a;c=vec4(mix(a.rgb*a.a,b.rgb*b.a,t),w);l=mix(la*a.a,lb*b.a,t);}
void main(){
  vec2 q=p;
#ifdef MIRROR
  {vec2 tk=vec2((vS.x-pool.x)/(pool.y-pool.x),clamp((pool.z-vS.y)/(pool.z-pool.w),0.,1.));vec4 H=texture2D(uH,tk);q.x+=(sin(vS.y*31.+uT*2.3)*2.+sin(vS.y*67.-uT*3.7)*1.3+H.g*260.)*(1.+vS.z*5.);q.y+=H.b*160.;}
#endif
  vec3 m0=move(0,q);
  // The breeze lifts what hangs loose: the end of the scarf, the curls.
  float lk=m0.z*m0.z*loose;vec2 wv=vec2(sin(uT*3.1+q.x*.017+q.y*.011)+.6*sin(uT*5.3-q.y*.021),cos(uT*2.7+q.x*.019)+.7*sin(uT*4.9+q.x*.023));
  q-=lk*(vec2(blow*fx,-abs(blow)*.22+sway)+wv*(4.+abs(blow)*.16));
  vec4 c,l;lay(0,q,mixK.x,0.,c,l);
  if(blur>.01){vec4 c1,l1,c2,l2;lay(0,q,mixK.x,blur*.5,c1,l1);lay(0,q,mixK.x,-blur*.5,c2,l2);c=(c+c1+c2)/3.;l=(l+l1+l2)/3.;}
  if(mixK.z<.999){vec4 d,e;lay(1,vec2(q.x*ff,q.y),mixK.y,0.,d,e);if(ff<0.)e=e.yxzw;c=mix(d,c,mixK.z);l=mix(e,l,mixK.z);}
  if(hd>.01){vec2 w=vec2((vWp.x-hW.x)/36.,1.-(hW.y-vWp.y)/14.4);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)c*=1.-smoothstep(.25,.75,textureLod(hT,w,0.).r)*hd;}
  float A=c.a;if(A<.012||vWp.y<cut.x&&abs(vWp.x-cut.y)<cut.z)discard;
#ifdef SHADOW
  {float kS=kingAt(vec3(vS.yz,0.)),e=smoothstep(span.x-.05,span.x+.30,vS.y)*smoothstep(span.y+.05,span.y-.30,vS.y)*smoothstep(sh.x-.42,sh.x-.18,vS.z);float a=A*.70*exp(-vS.x*.40)*e*(1.-.95*kS)*(1.-.92*uDread)*(1.-inCave(vec3(vS.yz,0.)))*sh.w;gl_FragColor=vec4(vec3(.022,.030,.042)*a,a);return;}
#endif
vec3 al=c.rgb/A;l/=A;float al1=dot(al,vec3(.22,.71,.07));
  vec4 r=l*l*16.*(al1+.05);                                      // light from: front, back, behind, above
  vec3 tint=min(al/(al1+.012),vec3(3.2));tint=mix(vec3(1.),tint,.94);
  float kS=kingAt(vWp),cv=inCave(vWp),sunK=(1.-.96*kS)*(1.-cv)*(1.-.92*uDread),skyK=1.;
  float up=clamp((vWp.y-(uGirl.y))*.55,0.,1.);
  vec3 o=al*(amb*(.30+.25*up)+low*.22)*k.x*skyK+amb*tint*r.w*.55*k.y*skyK;
  // The sun has almost gone: it stands behind her and comes through hair, wool and ears.
  {vec3 d=normalize(vec3(sun.x*fx,sun.yz));o+=sunC*tint*(r.z*d.z*d.z+max(d.x,0.)*max(d.x,0.)*r.x+max(-d.x,0.)*max(-d.x,0.)*r.y+d.y*d.y*r.w*.6)*sunK*k.z;}
  vec3 oL=vec3(0.);for(int i=0;i<${LAMPS};i++){if(lp[i].w<.004)continue;vec3 v=lp[i].xyz-vWp;float dd=dot(v,v);v.x*=fx;vec3 d=v/sqrt(dd+.02);vec3 n=d*d;float at=lp[i].w/(.22+dd)*smoothstep(42.,8.,dd);
    float h=(d.x>0.?r.x:r.y)*n.x+(d.y>0.?r.w*.9:.35*(al1+.02))*n.y+(d.z<0.?r.z:al1*1.15)*n.z;
    oL+=lc[i]*tint*h*at*k.w;}
  // Right beside a lantern its light would paint all of her orange: it stays a warm edge, and her own colours stay.
  {float mL=max(oL.r,max(oL.g,oL.b)),cp=.20+.42*al1;if(mL>cp)oL*=(cp+(mL-cp)*.22)/mL;oL=mix(oL,vec3(dot(oL,vec3(.4,.45,.15)))*tint,.22);o+=oL;}
  // The brightest parts roll off softly instead of burning out; thin bright edges may still glow.
  {float mx=max(o.r,max(o.g,o.b)),cap=.62+.75*al1;if(mx>cap)o*=(cap+(mx-cap)*.42)/mx;}
  // In the brown and golden house a cool edge light from behind keeps everybody apart from the furniture.
  o+=vec3(.50,.68,1.10)*(smoothstep(.02,.30,r.z)*.50+smoothstep(.03,.40,r.w)*.16)*uHouse*(1.-.8*uDread);
  o+=al*flash;
#ifdef MIRROR
  {float w=texture2D(Mk,muv(vS.xy)).r*step(pool.x,vS.x)*step(vS.x,pool.y)*smoothstep(pool.w,pool.w+.22,vS.y)*smoothstep(.0,.05,vS.z)*sh.w;A*=w*.50*exp(-vS.z*.9);o=o*vec3(.62,.86,.90);}
#endif
  gl_FragColor=vec4(o*A,A);}`;
// Three grey sheets (or four) become one picture with four channels.
const merge=(R,tx,W,H)=>{const rt=new T.WebGLRenderTarget(W,H,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});rt.texture.anisotropy=4;
  const u=Object.fromEntries(tx.map((t,i)=>['t'+i,{value:t}])),m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+tx.map((_,i)=>`uniform sampler2D t${i};`).join('')+`void main(){gl_FragColor=vec4(${[0,1,2,3].map(i=>i<tx.length?`texture2D(t${i},v).r`:'1.').join(',')});}`});
  const s=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);R.setRenderTarget(rt);R.render(s,new T.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(null);tx.forEach(t=>{t.dispose();t.image.close?.();});m.dispose();return rt.texture;};
G.filmLoad=async(R,scene,w,M,M2)=>{
  const s=G.small&&!document.getElementById('a:flor')?'-s':'',z=w==='lor'?s:'';                       // half-size sheets for phones
  const o={linear:true},[c,lf,lb,lh,lt,mx,my,mw]=await Promise.all([G.tex('f'+w+(s||(w==='lor'&&G.lite?'-s':'')),{aniso:4}),...['f','b','h','t'].map(n=>G.tex('f'+w+'-'+n+s,o)),...['x','y','w'].map(n=>G.tex('f'+w+'-'+n+z,o))]);
  const lit=merge(R,[lf,lb,lh,lt],lf.w,lf.h),mot=merge(R,[mx,my,mw],mx.w,mx.h);if(M2){M2.sheet=await G.filmSheet(R,w+'2');for(const k in M2.clips)M.clips[k]={...M2.clips[k],two:M2};}const F=new Film(scene,M,c,lit,mot,!!M2);
  // The very first visit starts with the small colour sheet; the full one takes its place while the title shows.
  if(w==='lor')G.sheetRest=async()=>{if(G.lite){const t=await G.tex('flor',{aniso:4});R.initTexture(t);for(const k of['col','colB'])if(F.u[k]?.value===c)F.u[k].value=t;F.one.col=t;G.lite=false;c.dispose();}
    if(!s)try{localStorage.setItem('starfall-sheet',String(G.SIZES?.['flor.webp']||''));}catch(e){}};
  return F;};
// A second, smaller sheet with moves that only some chapters need.
G.filmSheet=async(R,w)=>{const s=G.small&&!document.getElementById('a:f'+w)?'-s':'',o={linear:true},[c,lf,lb,lh,lt,mx,my,mw]=await Promise.all([G.tex('f'+w+s,{aniso:4}),...['f','b','h','t'].map(n=>G.tex('f'+w+'-'+n+s,o)),...['x','y','w'].map(n=>G.tex('f'+w+'-'+n,o))]);return {col:c,lit:merge(R,[lf,lb,lh,lt],lf.w,lf.h),mot:merge(R,[mx,my,mw],mx.w,mx.h)};};
const f4=n=>({value:Array.from({length:n},()=>new T.Vector4())});
class Film{
  constructor(scene,M,c,lit,mot,two=false){this.M=M;this.one={col:c,lit,mot,size:M.size,fsize:M.fsize,frames:M.frames};const u=this.u={col:{value:c},lit:{value:lit},mot:{value:mot},cS:{value:new T.Vector2(...M.size)},mS:{value:new T.Vector2(...M.fsize)},...(two?{colB:{value:c},litB:{value:lit},motB:{value:mot},cSB:{value:new T.Vector2(...M.size)},mSB:{value:new T.Vector2(...M.fsize)}}:{}),fA:f4(4),fO:f4(4),fM:f4(2),fMo:{value:[new T.Vector2(),new T.Vector2()]},mixK:{value:new T.Vector3(0,0,1)},box0:{value:new T.Vector2()},box1:{value:new T.Vector2()},fx:{value:1},unit:{value:M.unit},loose:{value:1},blow:{value:0},sway:{value:0},blur:{value:0},flash:{value:0},haze:{value:0},ff:{value:1},sh:{value:new T.Vector4(0,0,-.8,0)},span:{value:new T.Vector2(-99,99)},...L,...U,...G.mural};
    this.two=two;const mk=(defines)=>new T.ShaderMaterial({uniforms:u,defines:two?{...defines,TWO:1}:defines,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});
    const geo=new T.PlaneGeometry(1,1),mesh=(d,n)=>{const q=new T.Mesh(geo,mk(d));q.frustumCulled=false;q.renderOrder=n;scene.add(q);return q;};this.o=mesh({},3);this.shadow=mesh({SHADOW:1,BIAS:'2.6'},4.4);this.mirror=mesh({MIRROR:1,BIAS:'.8'},5.5);
    // A soft dark patch on the ground right below, wider and fainter the higher the jump.
    this.spot=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...U,...L,...G.mural,a:{value:1}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a;varying vec2 v;void main(){float r=dot(v,v),q=a*exp(-r*3.2)*smoothstep(1.,.6,r);gl_FragColor=vec4(vec3(.020,.030,.030)*q,q);}'}));this.spot.frustumCulled=false;this.spot.renderOrder=4.3;scene.add(this.spot);/* air between her and the furniture: the wall behind steps back a little */this.air=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{a:{value:0}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a;varying vec2 v;void main(){float r=dot(v,v),q=a*exp(-r*2.6)*smoothstep(1.,.45,r);gl_FragColor=vec4(vec3(.055,.065,.15)*q,q);}'}));this.air.frustumCulled=false;this.air.renderOrder=2.66;this.air.visible=false;scene.add(this.air);this.now={c:null,t:0};this.was={c:null,t:0};this.k=1;this.fade=.08;}
  clip(n){return this.M.clips[n];}
  len(n){const c=this.clip(n);return c.t[c.n];}
  // Frame number (from the start of the clip) to time and back. Time runs in true beats, thirty a second.
  time(n,f){const c=this.clip(n),i=Math.floor(f);return c.t[i]+(c.t[Math.min(c.n,i+1)]-c.t[i])*(f-i);}
  frame(n,t){const c=this.clip(n);let i=0;while(i<c.n-1&&t>=c.t[i+1])i++;return i+clamp((t-c.t[i])/(c.t[i+1]-c.t[i]),0,1);}
  go(n,at=0,fade=.08){if(this.now.c&&this.k>.35){this.was.c=this.now.c;this.was.t=this.now.t;this.was.r=this.now.r;this.was.f=this.face;}this.now.c=n;this.now.t=at;this.now.r=0;this.k=fade>0&&this.was.c?0:1;this.fade=fade;}
  // rate: beats a second. Returns true once a clip that does not loop has ended.
  run(dt,rate){const a=this.now,c=this.clip(a.c),D=c.t[c.n];a.t+=dt*rate;a.r=rate;let end=false;if(c.loop)a.t=((a.t%D)+D)%D;else{const e=c.t[c.n-1];if(a.t>=e){a.t=e;end=true;}if(a.t<0)a.t=0;}
    if(this.k<1){this.k=Math.min(1,this.k+dt/this.fade);const b=this.was,d=this.clip(b.c),E=d.t[d.n];b.t+=dt*(b.r||0);b.t=d.loop?((b.t%E)+E)%E:Math.min(b.t,d.t[d.n-1]);}return end;}
  put(x,y,z,face,dt,quiet=false){this.face=face;const u=this.u,back=(this.was.f??face)!==face;u.ff.value=back?-1:1;const b0=u.box0.value.set(1e4,1e4),b1=u.box1.value.set(-1e4,-1e4);
    [this.now,this.was].forEach((a,j)=>{if(!a.c||(j&&this.k>=1))return;const c=this.clip(a.c),S=c.two?c.two.sheet:this.one,F=(c.two||this.M).frames;if(this.two){const z=j?'B':'',D=c.two||this.M;u['col'+z].value=S.col;u['lit'+z].value=S.lit;u['mot'+z].value=S.mot;u['cS'+z].value.set(...D.size);u['mS'+z].value.set(...D.fsize);}let i=0;while(i<c.n-1&&a.t>=c.t[i+1])i++;const e=c.loop?(i+1)%c.n:Math.min(i+1,c.n-1),q=clamp((a.t-c.t[i])/(c.t[i+1]-c.t[i]),0,1);
      [i,e].forEach((n,s)=>{const f=F[c.a+n];u.fA.value[j*2+s].set(f[0],f[1],f[2],f[3]);u.fO.value[j*2+s].set(f[4],f[5],f[6],f[13]);const x0=j&&back?-(f[4]+f[2]*f[6]):f[4];b0.x=Math.min(b0.x,x0);b0.y=Math.min(b0.y,-(f[5]+f[3]*f[13]));b1.x=Math.max(b1.x,x0+f[2]*f[6]);b1.y=Math.max(b1.y,-f[5]);});
      const f=F[c.a+i];u.fM.value[j].set(f[7],f[8],f[9],f[10]);u.fMo.value[j].set(f[11],f[12]);if(j)u.mixK.value.y=e===i?0:q;else{u.mixK.value.x=e===i?0:q;const span=(c.t[i+1]-c.t[i]);u.blur.value=e===i?0:clamp((a.r||0)/60/span*.55,0,.6);}});
    u.mixK.value.z=this.k>=1?1:sstep(0,1,this.k);b0.addScalar(-34);b1.addScalar(34);u.fx.value=face;this.o.position.set(x,y,z);this.shadow.position.set(x,y,z);this.mirror.position.set(x,y,z);this.shadow.visible=!quiet;{const k=(this.airK||0)*U.uHouse.value*(1-U.uDread.value*.7);this.air.visible=k>.02;this.air.material.uniforms.a.value=k;this.air.scale.set(4.6,4.2,1);this.air.position.set(x,y+.95,0);}if(quiet){this.mirror.visible=this.spot.visible=false;return;}const g=G.floor(x,y+.02,y+.05),pl=G.poolAt(x,y,.3),wet=!!pl&&y<pl.level+2.2;u.sh.value.set(g,Math.max(0,y-g),G.waterAt(x),1);const sp=G.spanAt(x,g);u.span.value.set(sp[0],sp[1]);this.mirror.visible=wet;const hi=Math.max(0,y-g),wd=1.25*(1+hi*.35);this.spot.scale.set(wd,wd*.20,1);this.spot.position.set(clamp(x+.06+hi*.5,sp[0]+.2,sp[1]-.2),g+.025,0);this.spot.material.uniforms.a.value=.62*Math.exp(-hi*.75);this.spot.visible=!(pl&&g<pl.level)&&sp[1]>sp[0];}
}
})(window.W);
