// Where everything is: places, ground, walls, water and lanterns. The pictures were painted to match.
(function(G){
'use strict';
const LOW=-3.02,TOP=-.25;Object.assign(G,{LOW,TOP});
// Places. Each has its own painting, 36 units wide.
G.places=[{id:'hub',art:'near',x0:-13,y1:9,water:'water'}];
G.bounds={top:{x0:-13,x1:23,y0:-5.4,y1:9,min:-12.55,max:22.5}};
G.pools=[{place:'hub',a:9.42,b:13.42,A:9.23,B:13.55,top:TOP,deep:.90,level:-.80,back:-.44,front:-1.62,wz:.36}];
const pond=(q,x)=>q.top-q.deep*G.sstep(q.a-.24,q.a+.53,x)*(1-G.sstep(q.b-.5,q.b+.26,x));
// [from, to, height, kind of ground]. You can jump up through every one and stand on its top.
G.ground=[
 [-13.4,2.75,LOW,'dirt'],[-3.72,9.3,TOP],[13.55,23.4,TOP],
 [-2.36,2.75,3.20],[3.47,8.22,3.95],[3.25,7.22,1.77],[8.95,10.92,3.05],[12.03,14.13,2.48],[16.15,19.1,1.81],[18.52,20.98,3.78],[20.68,23.4,5.32],[-13,-10.9,2.35],[-11.45,-8.88,.77],[-9.55,-7.08,-1.0],[-6.28,-4.60,-1.49]];
// Solid rock: [from, to, bottom, top].
G.rock=[[2.35,9.2,-20,-.62],[13.7,60,-20,-.62]];
G.roofs=[[-3.62,2.85,-1.2,-.98]];                                 // [from, to, only below, height]
G.caves=[[-3.1,2.85,-1.3]];                                         // safe from him: [from, to, below]
G.poolAt=(x,y,m=0)=>G.pools.find(q=>x>q.a-m&&x<q.b+m&&Math.abs(y-q.level)<4)||null;
G.floor=(x,y,was)=>{let best=-999;for(const [a,b,t] of G.ground)if(x>a-.12&&x<b+.12&&t<=was+.06&&t>best)best=t;for(const q of G.pools)if(x>q.a-.24&&x<q.b+.26){const t=pond(q,x);if(t<=was+.06&&t>best)best=t;}
  for(const t of G.floaters||[]){const h=t(x,was);if(h!==null&&h<=was+.10&&h>best)best=h;}return best<-900?was-50:best;};
G.kind=(x,y)=>{let k='grass',b=-99;for(const [a,c,t,n] of G.ground)if(x>a-.12&&x<c+.12&&Math.abs(t-y)<.2&&t>b){b=t;k=n||'grass';}return k;};
// Which piece of ground she stands on, and how far it reaches: for her shadow.
G.spanAt=(x,y)=>{let r=null;for(const [a,b,t] of G.ground)if(x>a-.2&&x<b+.2&&Math.abs(t-y)<.12)r=r?[Math.min(r[0],a),Math.max(r[1],b)]:[a,b];return r||[0,0];};
G.block=(x,y,from)=>{const L=G.zone(y);x=G.clamp(x,L.min,L.max);for(const [a,b,lo,hi] of G.rock)if(y<hi&&y+1.4>lo&&x>a&&x<b)x=from<=a+.01||from<(a+b)/2?a:b;return x;};
G.roof=(x,y)=>{let r=99;for(const [a,b,u,h] of G.roofs)if(x>a&&x<b&&y<u+.58)r=Math.min(r,h);return r;};
G.caved=(x,y)=>G.caves.some(([a,b,t])=>x>a&&x<b&&y<t&&y>t-5);
G.zone=y=>y<-20&&G.bounds.hollow?G.bounds.hollow:G.bounds.top;
// Lanterns: x, y, length of rope, standing?, reach of the painted light.
G.lampSpots=[[-1.02,2.86,.24,false,2.3],[7.38,3.62,.42,false,2.2],[-.15,-.93,.10,false,2.7],[8.30,TOP+.02,0,true,2.2],[14.45,TOP+.02,0,true,2.4],[20.1,3.80,0,true,2.8],[-10.05,.79,0,true,2.8]].map(a=>[...a,'hub']);
G.start={x:1.2,y:TOP};
})(window.W);
