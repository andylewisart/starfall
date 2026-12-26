// Loading, and the one lighting rule every surface shares.
(function(G){
'use strict';
const T=THREE,bytes=async id=>{const e=document.getElementById('a:'+id);if(!e){// A dropped connection gets three more tries.
  for(let n=0;;n++)try{const q=await fetch('art/'+id+(/\./.test(id)?'':'.webp'));if(!q.ok)throw Error('missing '+id);const b=new Uint8Array(await q.arrayBuffer());G.onGot?.(id);return b;}catch(e){if(n>=3)throw e;await new Promise(r=>setTimeout(r,700*(n+1)));}}const s=atob(e.textContent.trim()),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);e.remove();G.onGot?.(id);return b;};
G.raw=bytes;
G.tex=async(id,{linear=false,repeat=0,aniso=8}={})=>{
  const bmp=await createImageBitmap(new Blob([await bytes(id)],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
  const t=new T.Texture(bmp);t.flipY=false;t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=aniso;
  if(repeat)t.wrapS=t.wrapT=repeat===2?T.MirroredRepeatWrapping:T.RepeatWrapping;t.needsUpdate=true;t.w=bmp.width;t.h=bmp.height;t.onUpdate=()=>{bmp.close();t.onUpdate=null;};return t;};
// ---- Shared by every material -------------------------------------------------
const U=G.U={uT:{value:0},uWind:{value:0},uGust:{value:0},uK:{value:new T.Vector4(-60,3,15,0)},uKT:{value:null},uKF:{value:new T.Vector3(0,1,0)},uGirl:{value:new T.Vector4(0,0,0,0)},uHit:{value:new T.Vector4(0,-99,9,0)},uPip:{value:new T.Vector4(0,0,0,0)},uDread:{value:0},uIn:{value:0},uSky:{value:new T.Color(0x9a90e0)}};
const COMMON=`
uniform float uT,uWind,uGust,uDread;uniform vec4 uK,uGirl,uPip,uHit;uniform sampler2D uKT;uniform vec3 uKF,uSky;varying vec3 vWp;
float sstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float kingAt(vec3 p){
  if(uK.w<.001)return 0.;
  vec2 q=(p.xy+vec2(p.z*.35,-p.z*.12)-uK.xy)/uK.z+.5;q.y=(q.y-.5)*1.12+.5;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;
  // His outline, softened the way a high shadow is.
  float a=0.,b=0.;for(int i=0;i<5;i++){vec2 o=(i==0?vec2(0.):i==1?vec2(.018,.01):i==2?vec2(-.018,-.01):i==3?vec2(.01,-.018):vec2(-.01,.018));vec2 r=clamp(q+o,.004,.996);a+=texture2D(uKT,vec2((r.x+uKF.x)/6.,r.y)).r;b+=texture2D(uKT,vec2((r.x+uKF.y)/6.,r.y)).r;}
  return mix(a,b,uKF.z)*.2*uK.w;}
uniform float uIn;
float inCave(vec3 p){return max(uIn,sstep(-3.3,-1.9,p.x)*(1.-sstep(2.2,3.,p.x))*(1.-sstep(-1.15,-.75,p.y))*sstep(-3.8,-3.3,p.y));}
`;
const NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.2;}`;
G.COMMON=COMMON;G.NOISE=NOISE;
G.damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));G.clamp=(x,a,b)=>Math.min(b,Math.max(a,x));G.sstep=(a,b,x)=>{const t=G.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
})(window.W={});
