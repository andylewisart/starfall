// Loading, and the one lighting rule every surface shares.
(function(G){
'use strict';
const T=THREE;
/*FILES*/
// ---- Downloads: eight at a time. One that stops is picked up again from where it stopped, for as long as it takes. ----
const SZ=G.SIZES||{},jobs=new Map(),line=[],live=new Set(),L=G.load={got:0,of:0,stuck:false,tick:null};let last=performance.now(),gap=9000;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),moved=(j,n)=>{j.n+=n;if(j.first)L.got+=n;},again=j=>{moved(j,-j.n);j.parts=[];};
const get=async j=>{const want=SZ[j.f];for(let t=0;;t++){while(L.held&&!j.dead)await wait(120);if(j.dead)throw Object.assign(Error('dropped '+j.f),{end:true});j.stop=new AbortController();j.at=performance.now();try{
  const part=j.n&&/webp$/.test(j.f),q=await fetch((G.AT?.[j.f]||'art/')+j.f,{signal:j.stop.signal,...(j.bad?{cache:'reload'}:{}),headers:part?{Range:'bytes='+j.n+'-'}:{}});
  if(q.status===404&&++j.lost>3)throw Object.assign(Error('missing '+j.f),{end:true});if(!q.ok)throw Error(q.status);if(q.status!==206&&j.n)again(j);
  const rd=q.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;j.parts.push(value);moved(j,value.length);j.at=last=performance.now();L.stuck=false;gap=9000;L.tick?.();}
  if(want&&j.n!==want&&++j.bad<3)throw Object.assign(Error('wrong size '+j.f),{redo:true});
  const b=new Uint8Array(j.n);let o=0;for(const p of j.parts){b.set(p,o);o+=p.length;}j.parts=null;return b;
 }catch(e){if(e.end)throw e;if(e.redo||(want&&j.n>=want))again(j);await wait(Math.min(5000,300+500*t));}}};
// While a film runs that has not arrived yet, everything else steps back; what a picture already has of itself, it keeps.
L.hold=on=>{if(!!L.held===on)return;L.held=on;if(on)for(const j of live)if(/webp$/.test(j.f))j.stop?.abort();};
G.drop=f=>{const j=jobs.get(f);if(!j)return;jobs.delete(f);j.dead=true;const i=line.indexOf(j);if(i>=0){line.splice(i,1);j.no(Error('dropped'));}else j.stop?.abort();};
const pump=()=>{while(live.size<8&&line.length){const j=line.shift();live.add(j);get(j).then(j.ok,j.no).finally(()=>{live.delete(j);pump();});}};
const ask=(f,first)=>{let j=jobs.get(f);if(!j){j={f,first,n:0,parts:[],bad:0,lost:0};j.done=new Promise((ok,no)=>{j.ok=ok;j.no=no;});j.done.catch(()=>{});jobs.set(f,j);line.push(j);pump();}return j;};
const had=()=>{try{return localStorage.getItem('starfall-sheet')==String(SZ['flor.webp']);}catch(e){return false;}};
G.firstLoad=small=>{let l=G.FIRST?.[small?'small':'big']||[];if(!small&&SZ['flor-s.webp']&&l.includes('flor.webp')&&!had()){G.lite=true;l=l.map(f=>f==='flor.webp'?'flor-s.webp':f);}for(const f of l)L.of+=SZ[f]||0;for(const f of l)ask(f,true);};
setInterval(()=>{const t=performance.now();if(!live.size||L.held){last=t;for(const j of live)j.at=t;return;}if(t-last>gap){last=t;gap=Math.min(30000,gap*1.5);L.stuck=true;L.tick?.();for(const j of live)j.stop?.abort();}else for(const j of live)if(t-j.at>30000){j.at=t;j.stop?.abort();}},1000);
const bytes=async id=>{const e=document.getElementById('a:'+id);if(!e){const f=id+(/\./.test(id)?'':'.webp'),j=ask(f);let b;try{b=await j.done;}finally{if(jobs.get(f)===j)jobs.delete(f);}G.onGot?.(id);return b;}const s=atob(e.textContent.trim()),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);e.remove();G.onGot?.(id);return b;};
G.raw=bytes;G.part=f=>{const j=jobs.get(f);return j?j.n/(SZ[f]||1e9):0;};
G.tex=async(id,{linear=false,repeat=0,aniso=8,src}={})=>{
  let bmp=await createImageBitmap(new Blob([src||await bytes(id)],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});const bw=bmp.width,bh=bmp.height;if(G.small&&/-[cw]$/.test(id)&&bw>512){const q=await createImageBitmap(bmp,{resizeWidth:bw>>1,resizeHeight:bh>>1,resizeQuality:'medium',premultiplyAlpha:'none',colorSpaceConversion:'none'});bmp.close();bmp=q;}
  const t=new T.Texture(bmp);t.flipY=false;t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=aniso;
  if(repeat)t.wrapS=t.wrapT=repeat===2?T.MirroredRepeatWrapping:T.RepeatWrapping;t.needsUpdate=true;t.w=bw;t.h=bh;t.onUpdate=()=>{bmp.close();t.onUpdate=null;};return t;};
// ---- Shared by every material -------------------------------------------------
const U=G.U={uT:{value:0},uWind:{value:0},uGust:{value:0},uK:{value:new T.Vector4(-60,3,15,0)},uKT:{value:null},uKF:{value:new T.Vector3(0,1,0)},uGirl:{value:new T.Vector4(0,0,0,0)},uHit:{value:new T.Vector4(0,-99,9,0)},uPip:{value:new T.Vector4(0,0,0,0)},uDread:{value:0},uOpen:{value:1},uIn:{value:0},uEve:{value:0},uDawn:{value:0},uSky:{value:new T.Color(0x9a90e0)}};
const COMMON=`
uniform float uT,uWind,uGust,uDread,uOpen,uDawn;uniform vec4 uK,uGirl,uPip,uHit;uniform sampler2D uKT;uniform vec3 uKF,uSky;varying vec3 vWp;
float sstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float kingAt(vec3 p){
  if(uK.w<.001)return 0.;
  vec2 q=(p.xy+vec2(p.z*.35,-p.z*.12)-uK.xy)/uK.z+.5;q.y=(q.y-.5)*1.12+.5;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;
  // His outline, softened the way a high shadow is.
  float a=0.,b=0.;for(int i=0;i<5;i++){vec2 o=(i==0?vec2(0.):i==1?vec2(.018,.01):i==2?vec2(-.018,-.01):i==3?vec2(.01,-.018):vec2(-.01,.018));vec2 r=clamp(q+o,.004,.996);a+=texture2D(uKT,vec2((r.x+uKF.x)/6.,r.y)).r;b+=texture2D(uKT,vec2((r.x+uKF.y)/6.,r.y)).r;}
  return mix(a,b,uKF.z)*.2*uK.w;}
uniform float uIn;
float inCave(vec3 p){return uIn;}
`;
const NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.2;}`;
G.COMMON=COMMON;G.NOISE=NOISE;
G.damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));G.clamp=(x,a,b)=>Math.min(b,Math.max(a,x));G.sstep=(a,b,x)=>{const t=G.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
})(window.W=window.W||{});
