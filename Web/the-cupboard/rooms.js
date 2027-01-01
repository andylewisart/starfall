// The king's rooms: the golden cages with their cushions, the eyes in the portraits, the little lifts, the music box, the great furnace,
// the basket at the flap, and what he hears.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,l)=>G.sfx(n,v,r,l);
const {prop,op,puffs,drops,ring,rope,plank,near,placeIn,team,done,say,hands,was,go}=G.tk,[S,F1,F2,F3]=G.FL;
// The middle of a picture at x, y. With a height of its own if one is given.
const pic=G.tk.pic=(n,pl,x,y,w,order,extra,h)=>{const t=tx[n];h=h||w*t.h/t.w;const m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y||-900,0);m.userData={w,h,x,y};return m;};
const on=(id,f)=>{const q=G.rooms_=G.rooms_||{};(q[id]=q[id]||[]).push(f);};G.tk.on=on;       // on(place, async (pl, scene) => ...): what belongs to a room
const need=G.tk.need=(...n)=>G.loadTx(n);
// ---- The golden cages --------------------------------------------------------------------------------------------------------------------------
const C=G.cageS={};
for(const k in G.cages){const q=G.cages[k];on(q.place,async pl=>{await need('cage','cage-open','cushion','foodbowl');const p=team(k),w=q.w,t=tx.cage,h=w*t.h/t.w,c=C[k]={...q,k:0,open:0,hit:0};
  c.c=prop('cushion',pl,q.x-.12,q.y+.14,1.25,2.31);c.b=prop('foodbowl',pl,q.x+.62,q.y+.14,.62,2.37);c.m=prop('cage',pl,q.x,q.y,w,2.42);c.o=prop('cage-open',pl,q.x,q.y,w,2.42);c.g=spr(p.c,4.6,.4,2.28);c.g.position.set(q.x,q.y+1.1,0);c.set=()=>{const d=!!was['g-'+k]||!!was['o-'+k];c.open=was['o-'+k]&&!was['g-'+k]?1:0;op(c.m,d?0:1);op(c.o,d?1:0);c.g.visible=!was['g-'+k];};c.set();});
 G.setters.push(()=>C[k]?.set());}
// The door springs open: something in the room has done it. Then she only has to come near.
G.openLair=k=>{const c=C[k];if(!c||c.open||was['g-'+k])return;c.open=1;c.t=0;was['o-'+k]=1;tone('cagedoor',.8,1);tone('star',.4,1.2);ring(c.x,c.y+1.2,team(k).c,30);op(c.m,0);op(c.o,1);G.story.quiet=0;};
G.steppers.push((dt,time,g)=>{for(const k in C){const c=C[k];if(was['g-'+k]){if(c.m.visible||c.g.visible)c.set();continue;}c.g.material.opacity=.26+.10*Math.sin(time*2.2+c.x);if(c.open&&Math.hypot(g.x-c.x,g.y-c.y)<1.9&&(g.ground||g.inSea)&&!G.trip)G.story.free1(k);}});
// ---- What the films change in the head of the owl: Pip has taken the golden drawing off the wall, and the cloth is off the signal lamp ------------------------------
const AFTER=[];on('nursery',async pl=>{await need('wall5');AFTER.push([pic('wall5',pl,1.423,37.905,3.182,2.02,undefined,2.496),()=>!!was.little]);});
on('observ',async pl=>{await need('lamp5');AFTER.push([pic('lamp5',pl,24.631,36.644,6.486,2.02,undefined,6.407),()=>/^(ride|end|free|done)$/.test(G.story.ph)]);});
G.steppers.push(()=>{for(const [m,f] of AFTER)op(m,f()?1:0);});
// ---- Five lights in the hall: one before each way that leads to a dragon ---------------------------------------------------------------------------
const WAYS=[['pip',-10.2,F1+2.2],['lucky',-.6,20.3],['splash',11.9,S+.4],['blaze',20.0,S+1.4],['frost',11.0,20.3]],lit=[];
on('hall',async pl=>{for(const [k,x,y] of WAYS.filter(w=>w[2]<8))lit.push({k,x,y,m:spr(team(k).c,3.4,0,2.45)});});on('gallery',async pl=>{for(const [k,x,y] of WAYS.filter(w=>w[2]>8))lit.push({k,x,y,m:spr(team(k).c,3.8,0,2.45)});});
G.steppers.push((dt,time,g)=>{for(const q of lit){const o=!was['g-'+q.k];q.m.visible=o;if(!o)continue;q.m.position.set(q.x,q.y,0);q.m.material.opacity=.30+.16*Math.sin(time*1.7+q.x);if(Math.abs(g.x-q.x)<15&&Math.abs(g.y-q.y)<15&&rnd()<dt*5){const c=new T.Color(team(q.k).c);G.spark(q.x+rnd(-.6,.6),q.y+rnd(-.5,.5),.1,rnd(-.3,.3),rnd(.1,.7),[c.r*1.4,c.g*1.4,c.b*1.4],rnd(.7,1.4),-.1,.6);}}});
// ---- The eyes in the portraits open as it gets louder ------------------------------------------------------------------------------------------------
const P=[];for(const [x,y,id,w=1.22,h=1.72] of G.portraits)on(id,async pl=>{await need('eyes-0','eyes-1','eyes-2');P.push({x,y,s:0,t:0,m:[0,1,2].map(i=>{const m=pic('eyes-'+i,pl,x,y,w,2.06,{glow:i*.10},h);op(m,i?0:1);return m;}),g:spr(0xa040ff,3,0,2.07)});});
let lid=0;G.steppers.push((dt,time,g)=>{const n=G.H.s==='off'?G.H.n:.9,s=n>.62?2:n>.22?1:0;if(s>lid&&G.inside(g.x,g.y))tone('eyelid',.4,1);lid=s;for(const q of P){if(Math.abs(q.x-g.x)>24||Math.abs(q.y-g.y)>14)continue;q.t+=dt;if(q.s!==s&&q.t>.09+.1*rnd()){q.s=s;q.t=0;q.m.forEach((m,i)=>op(m,i===s?1:0));}q.g.position.set(q.x,q.y+.1,0);q.g.visible=s>0;q.g.material.opacity=damp(q.g.material.opacity,s*.16,5,dt);}});
// What makes a noise: a drum, tin, a duck, a hard landing.
G.steppers.push(dt=>{if(G.drumT>0)G.drumT-=dt;});
G.landed=(g,hard,y)=>{if(!G.inside(g.x,g.y))return;const k=G.kindRaw(g.x,y);if(k==='drum'&&hard>3.2){const up=G.keys.jump||g.held||!(G.drumT>0),f=up?1:Math.min(1,hard/15);G.drumT=2.2;tone('drum',.25+.45*f,rnd(.95,1.05));if(up)G.drumCall(g.x,y);else G.noise(.05*f,g.x,y);g.vy=up?11.9:hard*.62;g.ground=false;g.air=.1;g.held=false;g.bounced=.45;if(G.FM){G.FM.next='hop';G.FM.s='idle';}for(let i=0;i<12;i++)G.soft(g.x+rnd(-1.4,1.4),y+.1,rnd(-.8,.8),rnd(.2,.8),.1,.5,rnd(.6,1),.3);}else if(k==='jelly'&&hard>2.4){const up=G.keys.jump||g.held||hard>7;tone('jelly',.34,rnd(.94,1.08));G.wobble(up?3.4:1.5,g.x);if(up){g.vy=11.9;g.ground=false;g.air=.1;g.held=false;g.bounced=.45;if(G.FM){G.FM.next='hop';G.FM.s='idle';}}}else if(hard>13.5)G.noise(.16,g.x,y);};
// ---- The little lifts for dishes: one in every corner, all of them lead to the hall. Opened once from there, they go both ways. ------------------------------------------
const WT=G.waiters={ball:[-49.2,F1,'Ballroom'],loft:[-13.4,F2,'Kite loft'],winter:[42.4,F2,'Winter room'],puddles:[16.4,-8.76,'Puddle cellar'],kitchen:[61.4,S,'Kitchen']},HATCH=[-5.0,S],wm={};
const hatch=(id,pl,x,y)=>{const q=wm[id]={a:prop('waiter',pl,x,y,1.95,2.24),b:prop('waiter-open',pl,x,y,1.95,2.24),g:spr(0xffb860,2.6,0,2.25)};q.g.position.set(x,y+1.5,0);q.set=()=>{const o=id==='hall'?Object.keys(WT).some(k=>was['w-'+k]):!!was['w-'+id];op(q.a,o?0:1);op(q.b,o?1:0);q.g.material.opacity=o?.30:0;};q.set();G.setters.push(q.set);};
const open=()=>Object.keys(WT).filter(k=>was['w-'+k]),inl=()=>({place:'hall',x:HATCH[0],y:S,face:1});
on('hall',async pl=>{await need('waiter','waiter-open');hatch('hall',pl,...HATCH);});
for(const k in WT){const [x,y]=WT[k];on(k,async pl=>{await need('waiter','waiter-open');hatch(k,pl,x,y);});
 hands.push({x,y,r:1.1,on:()=>!!wm[k]&&placeIn('hall'),get word(){return 'To the hall';},go(){if(!was['w-'+k]){was['w-'+k]=1;wm[k].set();wm.hall?.set();done('waiter');}tone('hoist',.5,1.2);go(inl());}});G.links.push({a:{x,y},b:{x:HATCH[0],y:S},need:'w-'+k});}
// In the hall the sign goes round through everything that is open.
let wsel=0,wt=0;const now=()=>{const o=open();return o[wsel%Math.max(1,o.length)];};
hands.push({x:HATCH[0],y:S,r:1.1,on:()=>open().length>0&&placeIn(now()),get word(){return WT[now()]?.[2]||'';},go(){const k=now(),[x,y]=WT[k];tone('hoist',.5,1.2);go({place:k,x,y,face:1});}});
G.steppers.push((dt,time,g)=>{if(near(g,...HATCH,1.2,.7)&&open().length>1){wt+=dt;if(wt>1.7){wt=0;wsel++;tone('clink',.12,1.8);}}else wt=.6;});
// ---- Built with the rooms -----------------------------------------------------------------------------------------------------------------------------
G.builders.push(async(pl,id,sc)=>{for(const f of (G.rooms_||{})[id]||[])await f(pl,sc);});
})(window.W);
