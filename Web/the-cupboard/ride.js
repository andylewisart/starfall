// The escape: on the toy train through his whole house, storey by storey, and he is right behind. Everything they pass is the house she has been through.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),tx=G.tx,[S,F1,F2,F3]=G.FL,{pic,prop,op,arm}=G.tk;
// ---- The way: five stretches with a dark bend between them ------------------------------------------------------------------------------------------
const TUN=8,LEG=[{y:F3,a:44.0,b:-39.6},{y:F2,a:-39.9,b:50.6},{y:F1,a:80.2,b:-41.2},{y:S,a:81.6,b:-37.4}];
{let u=0;for(const l of LEG){l.d=l.b>l.a?1:-1;l.u=u;l.n=Math.abs(l.b-l.a);l.e=u+l.n;u=l.e+TUN;}}
const LEN=LEG[LEG.length-1].e-.3,R=G.ride={on:false,k:0,cx:0,cy:0,vh:14.2,v:0,t:0,built:false,len:LEN,dir:-1,u:0};
// ---- What lies in the way: what, which stretch, where (its near edge), how wide, who can help. hard: only for the brave -----------------------------------
const OB=R.ob=[['books',0,31,2.2],['points',0,-15,1.2,'lucky'],['books',0,-28.5,2.2,,1],
 ['hole',1,-30.2,8.4,'frost'],['steam',1,-12,15,'blaze'],['books',1,13,2.2],['embers',1,24.5,2.8,'splash'],['coats',1,36.5,3],['books',1,44.5,2.2,,1],
 ['points',2,67,1.2,'lucky'],['books',2,57.5,2.2],['coats',2,46.5,3],['steam',2,35,15,'blaze'],['gorge',2,12.6,15.2,'pip'],['books',2,-16,2.2,,1],['gap',2,-30.3,4],
 ['embers',3,70.5,2.8,'splash'],['books',3,60.5,2.2],['basin',3,50.4,29.6,'frost'],['rain',3,15,16,'pip'],['coats',3,-13.5,3,,1],['books',3,-22.5,2.2],['door',3,-35.4,1.6]].map(([k,leg,x,w,need,hard],i)=>{const l=LEG[leg];return {k,leg,x,w,need,hard:!!hard,i,d:l.d,y:l.y,u:l.u+Math.abs(x-l.a),mid:x+l.d*w/2};});
const spot=u=>{for(let i=0;i<LEG.length;i++){const l=LEG[i];if(u<=l.e||i===LEG.length-1)return u>=l.u?{i,l,x:l.a+l.d*(u-l.u),d:l.d,in:true}:{i,l,x:l.a,d:l.d,in:false};}};
// How high the rails lie: flat on the floor, and over the ship basin a bridge of ice.
const BA=OB.find(o=>o.k==='basin'),rise=x=>4.66*sstep(51.6,46.8,x)*sstep(19.0,23.6,x),iceOn=()=>BA.good;
const track=(l,x)=>l.y+.03+(l===LEG[3]&&iceOn()?rise(x):0);
const open=u=>OB.find(o=>/hole|gorge|gap/.test(o.k)&&u>o.u&&u<o.u+o.w&&!(o.k==='hole'&&o.good));
// ---- Pictures -----------------------------------------------------------------------------------------------------------------------------------------------------
const Q={},all=[];let scene;const tile=(x,y)=>G.tiles?.find(q=>y+1>=q.def.yo[0]&&y+1<q.def.yo[1]&&x>=q.def.own[0]&&x<q.def.own[1])||G.here;
const keep=m=>{m.visible=false;all.push(m);return m;},swap=(o,u,pl)=>{if(o.pl===pl||!pl)return;o.pl=pl;for(const n in pl.m)if(u[n])u[n]=pl.m[n];};
const mv=(n,pl,w,order)=>{const m=keep(pic(n,pl,0,0,w,order));return {m,w,h:m.userData.h,u:m.material.uniforms,pl};};
G.rideBuild=sc=>R.making=R.making||build(sc);
const build=async sc=>{scene=sc;await G.loadTx(['foe-kfly','foe-kfly-m','foe-drive','foe-drive-m','loco','coal-1','wagon','trackrail','puddle5-ice','books5','embers5','buffer5','floor-l','floor-r','coatbar5','chain5','signalbox','signalarm','scalepost','door5','duck','globe','marble','cushion','kite-red','loaf-2','toy-pip','toy-frost','coal-0']);
  const pl=G.here;Q.loco=mv('loco',pl,3.15,3.0);Q.coal=mv('coal-1',pl,1.95,2.99);Q.wag=mv('wagon',pl,3.5,2.98);Q.rail=[];for(let i=0;i<18;i++)Q.rail.push(mv('trackrail',pl,2.62,2.72));Q.ice=[];for(let i=0;i<14;i++)Q.ice.push(mv('puddle5-ice',pl,3.0,2.70));
  Q.king=G.actor('kfly',pl,2.66);Q.king.go('fly');Q.lor=G.actor('drive',pl,3.01);Q.lor.go('go');for(const a of [Q.king,Q.lor]){a.pl=pl;a.m.visible=a.s.visible=false;all.push(a.m,a.s);}
  Q.fire=keep(G.spr(0xff8a30,2.0,0,3.02));Q.lamp=keep(G.spr(0xffe0a0,5.2,0,3.02));Q.eye=[keep(G.spr(0xb050ff,2.6,0,2.67)),keep(G.spr(0xe8c8ff,.8,0,2.68))];Q.dk=keep(G.spr(0x05040a,1,0,2.60));
  Q.toy=['duck','globe','marble','cushion','kite-red','loaf-2','toy-pip','toy-frost','duck','marble','cushion','toy-pip'].map((n,i)=>({...mv(n,pl,n==='cushion'?1.3:n==='kite-red'?1.5:n==='loaf-2'?.9:1.1,3.06+i*.002),t:-1}));
  // What belongs to one place stands there from the beginning, and is only seen during the ride.
  for(const o of OB){const q=tile(o.mid,o.y);if(!q)continue;const P=(n,x,y,w,ord)=>{const m=pic(n,q,x,0,w,ord);m.position.y=y+m.userData.h/2;keep(m);return m;};o.p=[];
    if(o.k==='books')o.p.push(P('books5',o.mid,o.y-.06,2.5,2.9));
    if(o.k==='embers'){o.p.push(P('embers5',o.mid,o.y-.05,3.2,2.9));o.g=keep(G.spr(0xff7020,5,0,2.91));o.g.position.set(o.mid,o.y+.5,0);}
    if(o.k==='points'){o.p.push(P('buffer5',o.mid,o.y,1.7,2.9));const sx=o.x-o.d*3.2;const po=P('scalepost',sx,o.y,.5,2.50);po.scale.y=3.9/po.userData.h;po.position.y=o.y+1.95;o.b=P('signalbox',sx,o.y+2.0,.85,2.52);o.a=arm('signalarm',q,sx,o.y+4.05,2.3,2.53,.09);keep(o.a.m);o.r=keep(G.spr(0xff3020,1.5,0,2.54));o.gr=keep(G.spr(0x40ff80,1.9,0,2.54));const h=o.b.userData.h;o.r.position.set(sx,o.y+2.0+h*.69,0);o.gr.position.set(sx,o.y+2.0+h*.33,0);o.p.push(po,o.b,o.a.m);}
    if(o.k==='hole'){const a=Math.min(o.x,o.x+o.d*o.w),b=Math.max(o.x,o.x+o.d*o.w);const m=pic('slab',q,(a+b)/2,o.y-.72,b-a+1.2,2.56,undefined,1.55);const g=new T.Mesh(new T.PlaneGeometry(b-a+1.4,1.62),new T.MeshBasicMaterial({color:0x05060f,transparent:true,depthTest:false,depthWrite:false}));g.renderOrder=2.57;g.position.set((a+b)/2,o.y-.74,0);scene.add(g);m.visible=false;o.p.push(keep(g));const fl=P('floor-l',a-1.0,0,3.4,2.60),fr=P('floor-r',b+1.0,0,3.4,2.60);for(const f of [fl,fr])f.position.y=o.y+.22-f.userData.h*.30;o.p.push(fl,fr);}
    if(o.k==='coats'){const m=P('coatbar5',o.mid,0,4.3,3.07);m.position.y=o.y+1.80+m.userData.h/2;o.p.push(m);o.h0=m.position.y;}
    if(o.k==='door')o.p.push(P('door5',-37.5,o.y-.02,2.7,2.5));}
  {const q=tile(-38,F3),m=pic('door5',q,-40.2,0,2.7,2.5);m.position.y=F3-.02+m.userData.h/2;keep(m);R.doors=[m];const q2=tile(79,F1),m2=pic('door5',q2,80.7,0,2.7,2.5);m2.position.y=F1-.02+m2.userData.h/2;keep(m2);R.doors.push(m2);}
  R.pics=Q;R.built=true;};
// ---- The run ---------------------------------------------------------------------------------------------------------------------------------------------------------
const needs=u=>{const o=OB.find(o=>o.need&&!o.good&&!o.past&&o.u+o.w>u);return o&&o.u-u<(G.D.soft?13.5:11.5)&&spot(u).i===o.leg?o:null;};R.needs=()=>R.on?needs(R.u):null;
R.ahead=()=>[14,30,46].map(d=>{const s=spot(Math.min(LEN,R.u+d));return [s.in?s.x:s.l.a+s.d*6,s.l.y+4];});
const once=k=>{if(R.told[k])return;R.told[k]=1;G.say(k);};
const luckE=document.getElementById('luck');const luck=(n,add)=>{R.luck=clamp(n,0,R.most);if(!luckE)return;while(luckE.children.length>R.most)luckE.lastChild.remove();while(luckE.children.length<R.most)luckE.append(document.createElement('i'));[...luckE.children].forEach((e,i)=>{e.className=i<R.luck?(add&&i===R.luck-1?'new':''):'out';});};
const HB=new Float32Array(2400),hop=u=>u>=R.u-.2?R.hop:HB[clamp(Math.round(u*4),0,2399)];
R.start=(u=0,again=0)=>{if(!again)R.miss={};R.kleg=-1;const g=G.girl;R.on=true;R.over=false;G.train.hide?.(true);R.out=0;R.tries=again;R.most=Math.min(G.D.soft?8:5,G.D.luck+again);luck(R.most);document.body.classList.add('rail');G.trip=null;G.focus=null;G.rush=false;HB.fill(0);for(const o of OB){o.good=o.past=o.hit=o.told=false;o.wait=o.t=0;if(o.u+o.w<u||o.hard&&G.D.soft)o.past=true;if(o.hard&&G.D.soft)o.gone=true;else o.gone=false;}
  R.told={};R.t=0;R.v=u?7:2;R.u=u;R.hop=0;R.hv=0;R.air=false;R.boost=0;R.slow=1;R.duck=0;R.toss=null;R.bub=0;R.fire=1;R.d=u?9:13;R.lunge=0;R.held=true;R.missed=R.wins=0;R.leg=-1;R.toys=0;R.last=null;for(const q of Q.toy)q.t=-1;
  g.vx=g.vy=0;g.ground=false;g.air=0;g.inv=1;g.stun=0;g.floating=false;g.floatT=g.auto=0;g.held=false;g.hid=false;const s=spot(u);g.x=s.x;g.y=track(s.l,s.x);R.dir=s.d;R.cx=s.x+s.d*3;R.cy=s.l.y+4.6;R.px=g.x;R.py=g.y;for(const p of G.team){p.away=0;p.act=null;p.blow=null;p.tuck=0;}G.elemsClear();for(const q of G.bubbles)if(!q.dead)G.popBubble(q,true);G.teamAt(g.x,g.y);G.pickHud();G.after(.5,()=>once(again?'rail_again':'rail_go'));if(!u)G.after(3.4,()=>once('rail_back'));};
R.stop=()=>{R.on=false;G.train.hide?.(false);document.body.classList.remove('rail');for(const m of all)m.visible=false;G.bigBubble(0,0,0,0,0);G.pickHud?.();if(G.girlFilm)G.girlFilm.o.visible=true;G.loopVol.toytrain=0;};
// It costs one lantern and a moment, never a dragon.
const bump=(o,g,why)=>{if(R.out>0)return;if(o)o.past=o.hit=true;let n=1;if(o&&o.need&&!G.D.soft){const M=R.miss;M[o.need]=(M[o.need]||0)+1;if(M[o.need]>1)n=R.luck;}luck(R.luck-n);if(!R.luck){R.out=.001;sfx('lostall',.6,.9);}R.v*=.42;R.lunge=1;G.tally.bumps=(G.tally.bumps||0)+1;G.shake=.6;G.buzz?.(260,.7,.6);sfx('scalesbang',.45,1.25);sfx('clank',.5,.8);sfx('swoop',.35,.7);for(let i=0;i<14;i++)G.soft(g.x+R.dir*2+rnd(-.8,.8),g.y+rnd(-.4,1),rnd(-2,2),rnd(.2,3),.2,1,rnd(.6,1.1),.5);for(let i=0;i<16;i++)G.spark(g.x+R.dir*2,g.y+.4,.1,rnd(-4,4),rnd(1,6),[2,1.2,.4],rnd(.3,.7),-7,.8);R.missed++;once('rail_hit');};
const solve=(o,g)=>{if(!o||o.good)return;o.good=true;if(R.miss)R.miss[o.need]=0;o.t=0;R.wins++;sfx('star',.45,1.2);
  if(o.k==='points'){sfx('wind',.6,1);sfx('signal',.7,1);for(let i=0;i<4;i++)G.after(i*.12,()=>G.gustAt(R.lx+R.dir*(2+i*1.6),g.y+.5+i*.5,R.dir));}
  if(o.k==='hole'||o.k==='basin'){sfx('icebridge',.7,1);sfx('icefree',.35,1.1);for(let i=0;i<50;i++){const x=o.x+o.d*rnd(0,o.w);G.spark(x,track(LEG[o.leg],x)+rnd(-.2,.5),.2,rnd(-1,1),rnd(.2,2),[.55,.85,1.25],rnd(.4,1.1),-1.5,1.5);}}
  if(o.k==='steam'){R.boost=2.6;sfx('furnaceon',.5,1.4);sfx('fire',.5,1);sfx('steam',.5,1.1);for(let i=0;i<26;i++)G.spark(R.lx,g.y+.5,.1,-R.dir*rnd(0,4),rnd(.5,4),[2.2,1.1,.3],rnd(.4,1),-1,1);}
  if(o.k==='embers'){sfx('steam',.8,.9);sfx('spray',.5,1);for(let i=0;i<30;i++)G.soft(o.mid+rnd(-1.6,1.6),o.y+rnd(.1,.8),rnd(-.8,.8),rnd(1,3),.35,1.5,rnd(1,1.9),.6);}
  if(o.k==='gorge'||o.k==='rain'){sfx('bubble',.7,.65);R.bub=1;}};
const LINE={points:'rail_wind',hole:'rail_frost',basin:'rail_frost',steam:'rail_fire',embers:'rail_water',gorge:'rail_pip',rain:'rail_pip'};
// Her button. True when it did something of the ride.
R.press=(p,g)=>{if(p.post)return true;const o=needs(R.u),mine=o&&o.need===p.id;if(p.id==='pip'||p.id==='lucky'||p.id==='blaze'){if(mine){p.trick=1.15;solve(o,g);}else if(p.id==='lucky'){G.gustAt(R.lx+R.dir*2,g.y+.6,R.dir);sfx('wind',.3,1.2);R.boost=Math.max(R.boost,.5);}else if(p.id==='blaze'){sfx('fire',.3,1.2);R.boost=Math.max(R.boost,.5);for(let i=0;i<8;i++)G.spark(R.lx,g.y+.5,.1,-R.dir*rnd(0,3),rnd(.5,3),[2.2,1.1,.3],rnd(.3,.7),-1,1);}else{p.trick=1.15;sfx('bubble',.2,1.4);}return true;}return false;};
R.aim=(id,g)=>{const o=needs(R.u);if(!o||o.need!==id||id==='lucky'||id==='pip'||id==='blaze')return null;const x=o.k==='embers'?o.mid:o.x+o.d*1.4;return {x:R.dir>0?Math.min(x,g.x+8):Math.max(x,g.x-8),y:o.y+(o.k==='basin'?1.4:.4),fn:()=>solve(o,g)};};
R.carry=team=>{const g=G.girl,dx=g.x-R.px,dy=g.y-R.py,j=Math.abs(dx)>4||Math.abs(dy)>4;for(const p of team){if(j){p.x=g.x-R.dir*3;p.y=g.y+1.4;p.vx=p.vy=0;p.act=null;continue;}p.x+=dx;p.y+=dy;if(p.act){p.act.x+=dx;p.act.y+=dy;}}R.px=g.x;R.py=g.y;};
// Four cushions are taken, one friend flies ahead.
const OFF={loco:1.13,coal:-1.53,wag:-4.32},CU=[1.07,.38,-.38,-1.07];
R.seat=(j,t)=>{const c=Q.wag;if(!c||c.x===undefined)return [G.girl.x-R.dir*4,G.girl.y+1];const a=c.r||0,ox=CU[j],oy=1.06+.03*Math.sin(t*9+j);return [c.x+ox*Math.cos(a)-oy*Math.sin(a),c.y+ox*Math.sin(a)+oy*Math.cos(a)];};
R.girl=(dt,g,keys,pad,hit)=>{R.t+=dt;g.py=g.y;g.still=0;g.inv=1;g.hid=false;g.ground=false;const D=G.D,o=needs(R.u);R.duckIn=!!(keys.down||pad.y>.45);
  // Time holds its breath for a moment while she thinks who could help.
  let slow=1;if(o){const d=o.u-R.u;if(d<(D.soft?11:8)&&d>.5&&o.wait<(D.soft?4.2:.8)){o.wait+=dt;slow=D.soft?clamp(.10+(d-2)*.05,.12,.5):.55;}if(!o.told){o.told=true;G.say(LINE[o.k]);}}
  const nx=OB.find(q=>!q.past&&!q.need&&q.u>R.u);if(nx&&nx.u-R.u<7){if(nx.k==='books'||nx.k==='gap'){if(!R.told.rail_jump)once('rail_jump');if(D.soft&&nx.u-R.u<4.4&&!R.air&&!nx.slowed){slow=Math.min(slow,.5);}}if(nx.k==='door')once('rail_door');if(nx.k==='coats'&&D.soft&&nx.u-R.u<5&&!R.duckIn)slow=Math.min(slow,.5);}
  R.slow=damp(R.slow,slow,7,dt);const q=R.slow,ft=dt*Math.max(.42,q);R.boost=Math.max(0,R.boost-dt);
  const st=OB.find(z=>z.k==='steam'&&!z.past&&!z.good&&R.u>z.u-1&&R.u<z.u+z.w);R.fire=damp(R.fire,st?.0:1,st?1.4:3,dt);
  const V=9.3*D.slide*(R.boost>0?1.42:1)*(st?.74:1)*(R.t<1?.45:1);R.v=damp(R.v,V,R.boost>0?4:1.7,dt);R.u+=R.v*q*dt;
  {const s=spot(R.u);if(!s.in&&R.u>s.l.u-1.2&&(R.stay=(R.stay||0)+dt)<9&&!G.ready(s.l.a+s.d*5,s.l.y+4))R.u=s.l.u-1.2;else if(s.in)R.stay=0;}
  // All lanterns out: the train stands still in the dark, and they begin once more, with one lantern more than before.
  if(R.out>0){R.out+=dt;R.v=damp(R.v,0,2.4,dt);G.veil=sstep(.7,1.7,R.out);if(R.out>2.1){R.out=0;const u0=LEG[Math.min(3,spot(R.u).i)].u;G.tally.lost++;R.start(u0,(R.tries||0)+1);G.unveil=.8;return;}}
  const s=spot(R.u),l=s.l,far=R.u<l.u;
  // In the bends it is dark for a moment.
  if(!R.out){const a=R.u-l.u,b=l.e-R.u;R.dark=far?1:Math.max(1-sstep(0,2.4,a)*1,1-sstep(-.6,1.8,b));if(s.i===0&&a<8)R.dark=0;G.veil=R.dark;}
  if(s.i!==R.leg){R.leg=s.i;R.dir=s.d;R.hop=0;R.hv=0;R.air=false;R.cx=s.x+s.d*3.2;R.cy=l.y+4.6;sfx('swoop',.3,1.2);R.d=Math.max(R.d,10);if(s.i)sfx('trainstart',.25,1.5);sfx('trainhorn',s.i?.34:.45,s.i?1.25:1.15);}
  // The jump: the whole train leaps, one wagon after the other.
  const tr=track(l,s.x),gp=open(R.u+1.2)||open(R.u-.6);if((keys.jump||hit.jump||pad.jump||pad.t)&&(hit.jump||!R.held)&&!R.air&&!R.toss){R.hv=9.6;R.air=true;R.held=true;sfx('leap',.45,.9);sfx('steam',.35,1.5);for(let i=0;i<8;i++)G.soft(s.x+rnd(-1,1),tr+.2,rnd(-1,1),rnd(.2,1),.15,.7,.8,.4);}if(!(keys.jump||pad.jump||pad.t))R.held=false;
  if(R.toss){const z=R.toss,k=clamp((R.u-z.a)/(z.b-z.a),0,1);R.hop=z.h0*(1-k)+Math.sin(k*PI)*z.h;R.v=Math.max(R.v,6.5);if(k>=1){R.toss=null;R.hop=0;R.air=false;sfx('land',.5,.8);G.shake=Math.max(G.shake||0,.3);}}
  else if(R.bub>0&&open(R.u+.8)){R.hop=damp(R.hop,.75+.2*Math.sin(R.t*3),4,dt);R.air=true;R.hv=0;}
  else if(R.air){R.hv-=21*ft;R.hop+=R.hv*ft;if(R.hop<=0&&!gp){R.hop=0;R.hv=0;R.air=false;sfx('land',.5,.9);sfx('clank',.35,1.2);G.shake=Math.max(G.shake||0,.16);for(let i=0;i<12;i++)G.spark(s.x+rnd(-1,1),tr+.1,.1,rnd(-3,3),rnd(.5,3),[1.9,1.1,.4],rnd(.2,.5),-7,.8);}}
  {const i=Math.round(R.u*4);for(let j=Math.max(0,i-3);j<=Math.min(2399,i+1);j++)HB[j]=R.hop;}
  // What they run into.
  for(const o of OB){if(o.past||o.leg!==s.i)continue;const d=o.u-R.u,nose=d-1.5;if(d>16)break;
    if(o.k==='books'){if(nose<.1&&d+o.w>.6){if(R.hop<.5)bump(o,g);}}
    else if(o.k==='gap'){if(d<.2&&d+o.w>.4&&R.hop<.05&&!R.toss){bump(o,g);R.toss={a:R.u,b:o.u+o.w+1,h0:R.hop,h:1.6};}}
    else if(o.k==='coats'||o.k==='door'){if(nose<.6&&d+o.w>0&&(R.duck<.45||R.hop>.3)){bump(o,g);}}
    else if(o.k==='points'){if(nose<.2&&!o.good)bump(o,g);}
    else if(o.k==='embers'){if(nose<.2&&!o.good)bump(o,g);}
    else if(o.k==='steam'){if(!o.good&&R.u>o.u+o.w-1.5)bump(o,g);}
    else if(o.k==='rain'){if(!o.good&&R.u>o.u+o.w*.42)bump(o,g);}
    else if(o.k==='hole'||o.k==='gorge'||o.k==='basin'){if(!o.good&&nose<(o.k==='basin'?.3:-.9)){bump(o,g);R.toss={a:R.u,b:o.u+o.w+1.2,h0:R.hop,h:o.k==='basin'?7.2:2.4};}}
    if(d+o.w<-1.5)o.past=true;}
  if(R.bub&&!OB.some(o=>/gorge|rain/.test(o.k)&&o.good&&R.u<o.u+o.w+6)){R.bub=0;sfx('pop',.45,1);}
  R.duck=damp(R.duck,R.duckIn?1:0,R.duckIn?14:8,dt);R.lunge=Math.max(0,R.lunge-dt*.7);
  // He comes nearer when the fire goes down, and after a mistake.
  const want=R.out?4:(st?6.4:R.boost>0?12:D.soft?9.8:8.9)-2.6*R.lunge;R.d=damp(R.d,want,1.5,dt);
  g.face=s.d;g.vx=1.2*s.d;g.x=s.x;g.y=tr+R.hop;R.lx=s.x+s.d*OFF.loco;if(!R.over&&R.u>=LEN&&!R.out)R.over=true;
  const wv=R.vh*G.cam.aspect;R.cx=damp(R.cx+s.d*R.v*q*dt*(far?0:1),s.x+s.d*Math.min(wv*.09,2.3),2.6,dt);if(s.i===0){const h=wv/2;R.cx=h*2>93?4.5:clamp(R.cx,-42.1+h,51.0-h);}R.cy=damp(R.cy,l.y+4.5+(tr-l.y)*.55+R.hop*.18,3.2,dt);R.vh=clamp(25.2/Math.max(.6,G.cam.aspect),13.2,16);
  U.uGust.value=Math.max(U.uGust.value,.15);U.uDread.value=damp(U.uDread.value,.10+.30*sstep(11,5,R.d),2,dt);G.loopVol.toytrain=(.30+.25*clamp(R.v/10,0,1))*(R.out?0:1)*(R.hop>.1?.3:1);R.k=clamp(R.u/LEN,0,1);};
R.after=()=>{};
// ---- Drawing ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const put=(c,off,dt)=>{const u=R.u+off,s=spot(u),l=s.l,y=track(l,s.x)+hop(u),vis=s.in&&u<l.e-.2&&s.i===R.leg;c.m.visible=vis;c.x=s.x;c.y=y;if(!vis)return;const y1=track(l,s.x+s.d*.9)+hop(u+.9),y0=track(l,s.x-s.d*.9)+hop(u-.9);const tip=off>-.2?clamp(R.vy/Math.max(6,R.v),-.5,.5)*.6*s.d:0;c.r=damp(c.r||0,clamp(Math.atan2((y1-y0)*s.d,1.8)+tip,-.6,.6),14,dt);const w=.012*Math.sin(R.t*23+off*3)*(hop(u)>.02?0:1);c.m.position.set(s.x-Math.sin(c.r)*c.h/2,y+Math.cos(c.r)*c.h/2+w,0);c.m.rotation.z=c.r;c.m.scale.set(s.d,1,1);swap(c,c.u,tile(s.x,l.y));op(c.m,sstep(0,1.6,u-l.u)*(s.i<3?sstep(-.2,1.2,l.e-u):1));};
let flapT=0;
R.draw=(dt,time,g)=>{if(!R.on||!R.built)return;{const v=(R.hop-(R.h9??R.hop))/Math.max(dt,.004);R.h9=R.hop;R.vy=damp(R.vy||0,clamp(v,-9,9),18,dt);}for(const k of ['o','shadow','mirror'])if(G.girlFilm?.[k])G.girlFilm[k].visible=false;const l=LEG[R.leg]||LEG[0],half=R.vh*G.cam.aspect/2+2,d=R.dir,see=x=>Math.abs(x-R.cx)<half+4;
  put(Q.loco,OFF.loco,dt);put(Q.coal,OFF.coal,dt);put(Q.wag,OFF.wag,dt);
  // Rails, as far as one can see. Where nothing is, there are none.
  {const w=2.6,i0=Math.floor((R.cx-half)/w);Q.rail.forEach((r,j)=>{const x=(i0+j)*w+w/2,lo=Math.min(l.a,l.b)-1,hi=Math.max(l.a,l.b)+1,u=l.u+(x-l.a)*l.d,hole=OB.find(o=>o.leg===R.leg&&/hole|gorge|gap|basin/.test(o.k)&&u>o.u-.9&&u<o.u+o.w+.9);r.m.visible=x>lo&&x<hi&&!hole&&see(x);if(!r.m.visible)return;swap(r,r.u,tile(x,l.y));r.m.position.set(x,l.y+.02+r.h*.10,0);});}
  // Ice over the hole, and a bridge of ice over the ships.
  {let n=0;for(const o of OB){if(!/hole|basin/.test(o.k)||!o.good||o.leg!==R.leg)continue;const len=o.w+1.6,st=2.35;for(let q=0;q*st<len&&n<Q.ice.length;q++){const x=o.x-o.d*.8+o.d*(q*st+1.1),k=sstep(0,.28,o.t-q*.045);if(k<=0||!see(x))continue;const c=Q.ice[n++];c.m.visible=true;swap(c,c.u,tile(x,l.y));const y=track(l,x),r=Math.atan2(track(l,x+.6)-track(l,x-.6),1.2);c.m.scale.set(.5+.5*k,(.3+.7*k)*1.5,1);c.m.rotation.z=r;c.m.position.set(x,y-.06,0);op(c.m,k);}}for(;n<Q.ice.length;n++)Q.ice[n].m.visible=false;}
  // She, at the lever. Ducking is a part of the film of its own.
  {const c=Q.loco,a=Q.lor,on=c.m.visible;swap(a,a.u,tile(g.x,l.y));const dk=G.FOE.drive.clips.duck,r=c.r||0,ox=-OFF.loco*d+.06*d,oy=.72;if(R.duck>.04&&dk){if(a.clip!=='duck')a.go('duck');a.t=R.duck*(dk.n-1);a.pose(c.x+ox*Math.cos(r)-oy*Math.sin(r),c.y+ox*Math.sin(r)+oy*Math.cos(r),d,r,0,1);}else{a.go('go');a.pose(c.x+ox*Math.cos(r)-oy*Math.sin(r),c.y+ox*Math.sin(r)+oy*Math.cos(r),d,r,dt,.9+R.v*.03);}a.u.fx.value.set(0,0,0,on?c.u.op.value:0);a.m.visible=on;a.s.visible=false;}
  // Fire, lamp, steam.
  {const c=Q.loco,f=R.fire*(.85+.15*Math.sin(time*17)),v=c.m.visible;Q.fire.visible=Q.lamp.visible=v;Q.fire.position.set(c.x-.04*d,c.y+1.0,0);Q.fire.material.opacity=.75*f;Q.lamp.position.set(c.x+1.55*d,c.y+.95,0);Q.lamp.material.opacity=.34+.04*Math.sin(time*9);if(v){G.glows.push({x:c.x+4*d,y:c.y+.9,k:.75,c:0xffd090,m:5,pr:4},{x:c.x,y:c.y+.9,k:.5*f,c:0xff8434,m:2.6,pr:2});
    if(rnd()<dt*(R.boost>0?60:26))G.soft(c.x+.82*d+rnd(-.1,.1),c.y+1.85,-d*rnd(.4,1.6),rnd(1,2.4),.16,rnd(.9,1.5),rnd(.9,1.7),(R.fire>.3?.42:.14),.3,.12);if(R.hop<.05&&rnd()<dt*24)G.spark(c.x+rnd(-1.2,1.2),c.y+.06,.1,-d*rnd(1,5),rnd(.2,1.8),[1.9,1.1,.4],rnd(.15,.4),-6,.7);if(R.boost>0&&rnd()<dt*60)G.spark(c.x-d*.1,c.y+1,.1,-d*rnd(2,6),rnd(.4,3),[2.3,1.1,.3],rnd(.3,.8),-2,.9);}}
  // Things that lie or hang in the way.
  for(const o of OB){o.t+=dt;const on=o.leg===R.leg&&!o.gone&&Math.abs(o.mid-R.cx)<half+o.w/2+4;for(const m of o.p||[])m.visible=on;if(o.g)o.g.visible=on;if(o.r)o.r.visible=o.gr.visible=on;if(!on)continue;
    if(o.k==='books'&&o.hit){const m=o.p[0];m.rotation.z=.5*sstep(0,.4,(o.ht=(o.ht||0)+dt))*-o.d;m.position.y=o.y+m.userData.h/2+.9*Math.sin(Math.min(1,o.ht*1.6)*PI);}else if(o.k==='books'){o.ht=0;o.p[0].rotation.z=0;o.p[0].position.y=o.y-.06+o.p[0].userData.h/2;}
    if(o.k==='embers'){const k=o.good?1-sstep(0,.5,o.t):o.hit?.4:1;o.g.material.opacity=(.42+.08*Math.sin(time*7))*k;op(o.p[0],.25+.75*k);if(k>.5){G.glows.push({x:o.mid,y:o.y+.6,k:.8,c:0xff6a20,m:3,pr:2});if(rnd()<dt*30)G.spark(o.mid+rnd(-1.4,1.4),o.y+.4,.1,rnd(-.5,.5),rnd(.8,3),[2.2,.9,.25],rnd(.4,1),.4,.8);}}
    if(o.k==='points'){const k=o.good?sstep(0,.35,o.t):0;o.a.set(.9*k);o.r.material.opacity=(.6+.3*Math.sin(time*8))*(1-k);o.gr.material.opacity=.8*k;const b=o.p[0];op(b,1-sstep(.25,.6,o.good?o.t:0));b.position.y=o.y+b.userData.h/2-1.2*sstep(.1,.6,o.good?o.t:0);}
    if(o.k==='coats'){const m=o.p[0],near=Math.abs(o.mid-g.x)<2.2;o.sw=damp(o.sw||0,near?-.22*o.d:.04*Math.sin(time*1.7+o.i),near?8:2,dt);m.rotation.z=o.sw*.5;m.position.y=o.h0;}}
  for(const m of R.doors||[])m.visible=Math.abs(m.position.y-l.y-1.6)<3&&see(m.position.x);
  // Toys that rain from the shelves.
  {const o=OB.find(o=>o.k==='rain'),on=o.leg===R.leg&&R.u>o.u-4&&R.u<o.u+o.w;if(on&&(R.toys-=dt)<=0){const q=Q.toy.find(q=>q.t<0);R.toys=.13;if(q){q.t=0;q.x=g.x+d*rnd(-2,9);q.y=l.y+rnd(9,10.5);q.vx=rnd(-1,1);q.vy=-1;q.r=rnd(0,6);q.vr=rnd(-5,5);}}
    for(const q of Q.toy){q.m.visible=q.t>=0;if(q.t<0)continue;q.t+=dt;q.vy-=17*dt*Math.max(.3,R.slow);q.x+=q.vx*dt;q.y+=q.vy*dt*Math.max(.3,R.slow);q.r+=q.vr*dt;if(R.bub){const bx=g.x-d*1.6,by=g.y+1.3,ex=(q.x-bx)/5.6,ey=(q.y-by)/2.9,e=Math.hypot(ex,ey);if(e<1&&q.vy<0){const nx=ex/e,ny=ey/e;q.vx=nx*7+d*R.v*.4;q.vy=Math.abs(ny)*6.5;sfx('pop',.12,rnd(.6,.9));}}if(q.y<l.y+.4&&q.vy<0){if(!q.b){q.b=1;q.vy=3.4;sfx(rnd()<.5?'clank':'land',.16,rnd(.9,1.5));}else q.t=-1,q.b=0;}swap(q,q.u,tile(q.x,l.y));q.m.position.set(q.x,q.y,0);q.m.rotation.z=q.r;if(q.t>4)q.t=-1;}}
  {const k=R.bk=damp(R.bk||0,R.bub,7,dt);G.bigBubble(g.x-d*1.55,g.y+1.25+.06*Math.sin(time*3),11.2*(1+.02*Math.sin(time*5)),5.9*(1+.02*Math.cos(time*4)),k);}
  // The king. He does not go through the little room.
  // He is always solid. Where he can't be seen yet (behind a wall, round the little room) he has fallen so far back that he is out of the picture.
  {const a=Q.king,u=R.u-R.d,s=spot(u),X=u<l.u||s.i!==R.leg?l.a-d*(l.u-u):s.x,away=R.leg===0?X<23&&X>-14:u<l.u+2.5;
    if(R.kleg!==R.leg){R.kleg=R.leg;R.lag=R.leg?15:0;}R.lag=damp(R.lag,away?15:0,away?2.2:1.7,dt);const KX=X-d*R.lag,y=l.y+4.9+.35*Math.sin(time*2.1)+(R.leg===3&&iceOn()?rise(KX)*.35:0)-R.lunge*.9+R.lag*.10,k2=R.lag<14?1:0;
    swap(a,a.u,tile(KX,l.y));const ro=d*(.03+.04*Math.sin(time*1.7));a.pose(KX,y,d,ro,dt,1.05+.5*(R.d<8?1:0));a.u.fx.value.set(0,0,.50,k2);a.m.visible=!!k2;a.s.visible=false;const M=a.M,c=M.clips.fly,ka=a.u.ka.value,e0=M.eyes[ka.x],e1=M.eyes[ka.y],px=(e0[0]+(e1[0]-e0[0])*ka.z-c.ax)*M.u*d,py=(c.ay-e0[1]-(e1[1]-e0[1])*ka.z)*M.u,ex=KX+px*Math.cos(ro)-py*Math.sin(ro),ey=y+px*Math.sin(ro)+py*Math.cos(ro);Q.eye.forEach((e,i)=>{e.visible=!!k2;e.position.set(ex,ey,0);e.material.opacity=i?.8:.5;});R.kx=KX;R.ky=y;
    if(k2>.3){G.glows.push({x:ex+2*d,y:ey-1,k:.6,c:0x9040ff,m:3,pr:3});if((flapT-=dt)<0){flapT=.62;sfx('wings',.22+.34*sstep(13,6,R.d),.55,700);}if(rnd()<dt*16)G.soft(KX+rnd(-4,4),l.y+rnd(.1,.6),-d*rnd(.5,2),rnd(.2,1),.2,1.1,rnd(.7,1.3),.18);}}};
})(window.W);
