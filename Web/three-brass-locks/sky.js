// What the other levels ask the king for, without him: his seal hangs on every chain, but he does not come here himself.
(function(G){
'use strict';
const T=THREE,{U,damp}=G;
G.K={t:-1,warn:6.5,n:0,H:null,off:true};G.shade=()=>0;G.callKing=()=>false;
// Now and then a breath of wind goes over the land.
G.kingStep=(dt)=>{const t=G.time?.()??0;U.uK.value.w=0;U.uDread.value=0;const w=.16*Math.max(0,Math.sin(t*.23)*Math.sin(t*.071+1.3));U.uGust.value=damp(U.uGust.value,w,U.uGust.value>w?.8:.6,dt);};
G.paint=f=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,256,256);q.lineJoin=q.lineCap='round';f(q);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
})(window.W);
