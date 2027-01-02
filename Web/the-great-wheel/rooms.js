// Tools the places use: pictures, arms that turn, boards that carry her, things the dragons can aim at.
(function(G){
'use strict';
const tx=G.tx,PI=Math.PI,cut=(...a)=>G.cut(...a);
// The middle of a picture at x, y. With a height of its own if one is given.
const pic=G.tk.pic=(n,pl,x,y,w,order,extra,h)=>{const t=tx[n];h=h||w*t.h/t.w;const m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y||0,0);m.userData={w,h,x,y};return m;};
G.tk.on=(id,f)=>{const q=G.rooms_=G.rooms_||{};(q[id]=q[id]||[]).push(f);};                   // on(place, async (pl, scene) => ...): what belongs to a place
G.tk.need=(...n)=>G.loadTx(n);
// A picture that turns about one of its points: k says how far along its width that point lies.
G.tk.arm=(n,pl,hx,hy,w,order,k=.5,h)=>{const m=pic(n,pl,hx,hy,w,order,undefined,h);return {m,hx,hy,w,a:0,set(a,x=this.hx,y=this.hy){this.a=a;const o=(.5-k)*w;m.position.set(x+Math.cos(a)*o,y+Math.sin(a)*o,0);m.rotation.z=a;}};};
G.tk.bar=(n,pl,x0,y0,x1,y1,order,h,dy=0)=>{const m=pic(n,pl,(x0+x1)/2,(y0+y1)/2+dy,Math.hypot(x1-x0,y1-y0),order,undefined,h);m.rotation.z=Math.atan2(y1-y0,x1-x0);return m;};
G.tk.line=(r,x0,y0,x1,y1,sag=0)=>r.put(k=>[x0+(x1-x0)*k,y0+(y1-y0)*k-sag*4*k*(1-k)],Math.hypot(x1-x0,y1-y0));
// Something that moves and carries her along.
G.tk.ride=(f,g,px,py)=>{if(g.ground&&!G.trip&&!g.rib&&!g.inSea&&!G.lightOn&&Math.abs(g.x-px)<f.half+.12&&Math.abs(g.y-py)<.30&&!(G.skip.t>0)){g.x=G.block(g.x+f.x-px,f.y,g.x);g.y=f.y;g.vy=0;f.on=true;}else f.on=false;};
G.tk.deck=(half,kind='wood')=>{const f={kind,half,x:0,y:-999,off:false,at:X=>!f.off&&f.y>-900&&Math.abs(X-f.x)<half?f.y:null,span:()=>[f.x-half,f.x+half]};G.floaters.push(f);return f;};
G.tk.close=(g,x,y,rx,ry=7)=>Math.abs(g.x-x)<rx&&Math.abs(g.y-y)<ry;
G.tk.aim=f=>{const old=G.thingAim;G.thingAim=(id,g,C)=>{old(id,g,C);f(id,g,C);};};
// A bubble that comes near takes hold of something: where(q) -> [x, y] or nothing, got(q): it has it.
const takes=[];G.tk.bubbleTakes=(where,r,got)=>takes.push({where,r,got});
G.steppers.push(dt=>{for(const k of takes){const at=k.where();if(!at)continue;for(const q of G.bubbles){if(q.held||q.dead||q.cargo||q.foe||q.t<.15)continue;const d=Math.hypot(q.x-at[0],q.y-at[1]);if(d<k.r){const s=Math.min(1,dt*(2.2+3*(1-d/k.r)));q.x+=(at[0]-q.x)*s;q.y+=(at[1]-q.y)*s;q.vx*=.9;q.vy*=.9;q.life=Math.max(q.life,q.t+2);if(d<.5){q.cargo=true;k.got(q);}break;}}}});
})(window.W);
