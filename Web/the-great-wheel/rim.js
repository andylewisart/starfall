// The fast part: the king tears the whole wheel out of its stand and flies off with it, and she runs along its rim. All his creatures are up there too.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),sfx=(n,v,r,l)=>G.sfx(n,v,r,l),{pic,op,strip,path,chainBase}=G.tk;
// The wheel hangs high above everything else. X0, Y0: its middle; RW: as big as the painted one; RR: where her boots touch it.
const X0=0,Y0=130,RW=G.WH.R,RR=RW*1.0325,DEG=180/PI;
// ---- What lies in the way: what, where along the rim, how long, who can help. hard: only for the brave ----------------------------------------------------
const OB=[['block',22,2.4],['ram',36,2.3],['owl',50,2.2],['ice',66,1.5,'blaze'],['block',80,2.4,,1],['pit',95,12,'pip'],['owl',119,2.2],['fire',133,3,'splash'],['block',146,2.4],
  ['cloud',164,4.4,'lucky'],['owl',180,2.2,,1],['fall',192,9,'frost'],['ram',212,2.3],['dark',226,22,'gold'],['block',240,2.4,,1],['owl',262,2.2],['block',274,2.4],
  ['ice',290,1.5,'blaze'],['pit',303,12,'pip'],['ram',326,2.3],['cloud',340,4.4,'lucky',1],['fire',355,3,'splash'],['owl',369,2.2],['fall',382,9,'frost'],['block',402,2.4],['owl',414,2.2,,1]].map(([k,u,w,need,hard],i)=>({k,u0:u,u,w,need,hard:!!hard,i}));
const LEN=428,THIRD=[0,154,282],R=G.ride={on:false,run:true,k:0,cx:0,cy:0,vh:14.2,v:0,t:0,built:false,len:LEN,dir:1,u:0,ob:OB};
const at=(u,up=0)=>{const a=(u-R.u)/RR;return [X0+Math.sin(a)*(RR+up),Y0+R.bob+Math.cos(a)*(RR+up),-a];},hole=u=>OB.find(o=>/pit|fall/.test(o.k)&&!(o.k==='fall'&&o.good&&o.t>.15)&&u>o.u&&u<o.u+o.w);R.bob=0;
{const f0=G.floor;G.floor=(x,y,z)=>R.on?Y0+R.bob+Math.sqrt(Math.max(1,RR*RR-(x-X0)*(x-X0)))-(hole(R.u+x-X0)?2.2:0):f0(x,y,z);}
// ---- Pictures --------------------------------------------------------------------------------------------------------------------------------------------------
const Q={},all=[];const keep=m=>{m.visible=false;all.push(m);return m;};
const BAND=`float cg=0.,wa=0.,ic=0.;for(int i=0;i<4;i++){if(gp[i].y<.01)continue;float e=abs(mod(a-gp[i].x+540.,360.)-180.),q=smoothstep(gp[i].y+.06,gp[i].y-.06,e+.25*sin(r*300.));if(q>cg){cg=q;wa=gp[i].z;ic=gp[i].w;}}
    if(r>.898)c*=1.-cg;if(r>.990&&r<1.036){float b=(r-.990)/.046;vec4 t=textureGrad(wi,vec2(a/30.+.5,(mix(.2235,.279,b)-R1)/(R2-R1)),vec2(.0008,0.),vec2(0.,.002));t.a=smoothstep(0.,.05,b)*smoothstep(1.,.93,b)*(1.-cg);c=vec4(mix(c.rgb,t.rgb,t.a),max(c.a,t.a));}
    // Sea water still stands in one of the gaps; frozen, it carries her.
    float wl=mix(1.016,1.0325,ic),wr=rip(vec2(a*.085,clamp((wl-r)/.10,.02,.98)));wl+=.006*(1.-ic)*sin(a*2.1+uT*5.)*.6+.004*wr*(1.-ic);if(wa>.5&&cg>.3&&r>.89&&r<wl){float dp=(wl-r)/.12;vec3 w0=mix(vec3(.10,.42,.60),vec3(.012,.085,.17),smoothstep(0.,.8,dp))+vec3(.55,.80,.90)*max(0.,wr)*1.5*(1.-dp)+vec3(.5,.75,.85)*smoothstep(.05,.0,dp);vec3 i0=mix(vec3(.62,.86,1.05),vec3(.16,.42,.66),smoothstep(0.,.9,dp))+.16*noise(vec2(a*2.3,r*210.))+vec3(.5)*smoothstep(.10,.0,dp);c=vec4(mix(w0,i0,ic)*1.5,.97);}`;
G.rideBuild=sc=>R.making=R.making||build(sc);
const build=async()=>{await chainBase();await G.loadTx(['foe-kfly','foe-kfly-m','foe-beetle','foe-beetle-m','foe-owl','foe-owl-m','block6','icewall6','embers6','cloud6','feather6','isleV','isleS','isleQ','isleM',...(G.FOE.lslide?['foe-lslide','foe-lslide-m']:[])]);
  const pl=G.here,P=(n,w,ord)=>{const m=keep(pic(n,pl,0,0,w,ord));return {m,w,h:m.userData.h};};
  Q.w=G.wheelDisc(.221,2,2.2,f=>f.replace('uniform vec4 w,z;','uniform vec4 w,z,gp[4];').replace('min(z.y,1.006)','1.038').replace('if(c.a<.01)discard;float k=',BAND+'if(c.a<.01)discard;float k='),{gp:{value:[0,1,2,3].map(()=>new T.Vector4())}});Q.w.u.w.value.set(X0,Y0,RW,0);Q.w.m.scale.setScalar(1.05);keep(Q.w.m);
  Q.isle=[['isleV',7.6],['isleS',6.6],['isleQ',8.2],['isleM',7.2]].map(([n,w],i)=>({...P(n,w,-6+i*.01),x:-16+i*17,y:[6.4,4.9,7.3,5.6][i],s:[.17,.12,.20,.14][i]}));
  Q.king=G.actor('kfly',pl,2.12);Q.king.go('fly');keep(Q.king.m);keep(Q.king.s);Q.eye=[keep(G.spr(0xb050ff,2.8,0,2.13)),keep(G.spr(0xe8c8ff,.8,0,2.131))];Q.ch=[0,1,2,3].map(i=>{const s=strip(.62,2.10+i*.002,60);keep(s.m);return s;});
  if(G.FOE.lslide){Q.sl=G.actor('lslide',pl,3.0);Q.sl.go('slide');keep(Q.sl.m);keep(Q.sl.s);}
  for(const o of OB){if(o.k==='block')o.p=P('block6',2.5,2.6);if(o.k==='ice')o.p=P('icewall6',1.75,2.62);if(o.k==='fire'){o.p=P('embers6',3.3,2.6);o.g=keep(G.spr(0xff7020,5,0,2.61));}if(o.k==='cloud')o.p=P('cloud6',5.6,4.2);
    if(o.k==='ram'||o.k==='owl'){const a=o.a=G.actor(o.k==='ram'?'beetle':'owl',pl,2.64);a.go(o.k==='ram'?'walk':'fly');keep(a.m);keep(a.s);}}
  Q.fe=Array.from({length:22},(_,i)=>({...P('feather6',i%3?.9:1.4,i%2?4.3:2.05),t:-1}));
  // The dark: feathers so thick that nothing can be seen but what is close.
  Q.dk=keep(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:U.uT,c:{value:new T.Vector4(0,0,2,0)}},vertexShader:'varying vec2 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:G.NOISE+'uniform float uT;uniform vec4 c;varying vec2 P;void main(){vec2 d=P-c.xy;float n=noise(vec2(P.x*.55+uT*3.1,P.y*.9+sin(uT*.7)))*.6+noise(vec2(P.x*1.7+uT*6.,P.y*2.1))*.4;float r=length(d)+ (n-.5)*1.6;float k=smoothstep(c.z*.55,c.z*1.25,r)*c.w;gl_FragColor=vec4(mix(vec3(.010,.008,.030),vec3(.065,.035,.12),n*n),k*(.90+.10*n));}'})));Q.dk.renderOrder=4.4;Q.dk.frustumCulled=false;G.scene.add(Q.dk);
  Q.halo=keep(G.spr(0xffc850,1,0,4.5));R.built=true;};
// ---- The run ----------------------------------------------------------------------------------------------------------------------------------------------------
const needs=u=>{const o=OB.find(o=>o.need&&!o.good&&!o.past&&o.u+o.w>u);return o&&o.u-u<(G.D.soft?13.5:11.5)?o:null;};R.needs=()=>R.on&&!R.end?needs(R.u):null;
R.ahead=()=>[[-14,37],[0,37],[14,37]];
const once=k=>{if(R.told[k])return;R.told[k]=1;G.say(k);};
const luckE=document.getElementById('luck');const luck=(n,add)=>{R.luck=clamp(n,0,R.most);if(!luckE)return;while(luckE.children.length>R.most)luckE.lastChild.remove();while(luckE.children.length<R.most)luckE.append(document.createElement('i'));[...luckE.children].forEach((e,i)=>{e.className=i<R.luck?(add&&i===R.luck-1?'new':''):'out';});};
R.start=(u=0,again=0)=>{if(!again)R.miss={};const g=G.girl;R.on=true;R.over=false;R.end=0;R.out=0;R.tries=again;R.most=Math.min(G.D.soft?8:5,G.D.luck+again);luck(R.most);document.body.classList.add('rail');G.trip=null;G.focus=null;G.rush=false;
  for(const o of OB){o.u=o.u0;o.good=o.past=o.hit=o.told=o.slowed=false;o.wait=o.t=o.ht=0;o.gone=o.hard&&G.D.soft;if(o.gone||o.u+o.w<u+6)o.past=true;}
  R.told={};R.t=0;R.v=3;R.u=u;R.hop=0;R.hv=0;R.air=false;R.slow=1;R.duck=0;R.toss=null;R.bub=0;R.lunge=0;R.held=true;R.missed=R.wins=0;R.kx=-9;R.ky=9;for(const q of Q.fe)q.t=-1;
  Object.assign(g,{vx:3,vy:0,ground:true,air:0,inv:1,stun:0,floating:false,floatT:0,auto:0,held:false,hid:false,inSea:false,x:X0,y:Y0+RR,face:1,flail:0,swim:0});R.cx=X0+3;R.cy=Y0+RR+3.2;for(const p of G.team){p.away=0;p.act=null;p.blow=null;p.tuck=0;}G.elemsClear();for(const q of G.bubbles)if(!q.dead)G.popBubble(q,true);G.teamAt(g.x,g.y);G.pickHud();
  sfx('wheeljerk',.9,.9);sfx('kingcall',.5,1);G.shake=.8;G.after(.5,()=>once(again?'rim_again':'rim_go'));};
R.stop=()=>{R.on=false;document.body.classList.remove('rail');for(const m of all)m.visible=false;G.bigBubble(0,0,1,1,0);G.pickHud?.();if(G.girlFilm)G.girlFilm.o.visible=true;G.loopVol.wheelturn=G.loopVol.gale=0;};
// It costs one lantern and a moment, never a dragon.
const bump=o=>{const g=G.girl;if(R.out>0||R.end)return;if(o)o.past=o.hit=true;let n=1;if(o&&o.need&&!G.D.soft){const M=R.miss;M[o.need]=(M[o.need]||0)+1;if(M[o.need]>1)n=R.luck;}luck(R.luck-n);if(!R.luck){R.out=.001;sfx('lostall',.6,.9);}R.v*=.42;R.lunge=1;G.tally.bumps=(G.tally.bumps||0)+1;G.shake=.6;G.buzz?.(260,.7,.6);g.flail=.55;g.red=.7;if(!R.toss&&!R.air){R.air=true;R.hv=5.5;}sfx('clank',.6,.8);sfx('swoop',.35,.7);for(let i=0;i<12;i++)G.soft(g.x+.8+rnd(-.5,.5),g.y+rnd(.1,1.4),rnd(-2,2),rnd(.2,3),.2,1,rnd(.6,1.1),.5);for(let i=0;i<14;i++)G.spark(g.x+.8,g.y+.5,.1,rnd(-4,4),rnd(1,6),[2,1.2,.4],rnd(.3,.7),-7,.8);R.missed++;once('rim_hit');};
const solve=o=>{if(!o||o.good)return;const g=G.girl;o.good=true;R.miss[o.need]=0;o.t=0;R.wins++;sfx('star',.45,1.2);
  if(o.k==='cloud'){sfx('wind',.7,1);for(let i=0;i<4;i++)G.after(i*.10,()=>G.gustAt(g.x+2+i*1.8,g.y+.6+i*.5,1));}
  if(o.k==='ice'){const [x,y]=at(o.u+.8);sfx('steam',.7,1);sfx('icefree',.5,.9);for(let i=0;i<26;i++)G.soft(x+rnd(-.8,.8),y+rnd(.1,3.4),rnd(-1,1),rnd(1,3),.3,1.4,rnd(.8,1.6),.5);for(let i=0;i<22;i++)G.drop(x+rnd(-.8,.8),y+rnd(.3,3),rnd(-3,3),rnd(0,4),rnd(.6,1.5));}
  if(o.k==='fire'){const [x,y]=at(o.u+o.w/2);sfx('steam',.8,.9);sfx('spray',.5,1);for(let i=0;i<30;i++)G.soft(x+rnd(-1.6,1.6),y+rnd(.1,.8),rnd(-.8,.8),rnd(1,3),.35,1.5,rnd(1,1.9),.6);}
  if(o.k==='fall'){sfx('icebridge',.8,1);for(let i=0;i<44;i++){const [x,y]=at(o.u+rnd(0,o.w));G.spark(x,y+rnd(-.2,.5),.2,rnd(-1,1),rnd(.2,2),[.55,.85,1.25],rnd(.4,1.1),-1.5,1.5);}}
  if(o.k==='pit'){sfx('bubble',.7,.65);R.bub=1;}
  if(o.k==='dark'){sfx('goldrise',.8,1);sfx('goldray',.5,1);R.lit=0;}};
const LINE={cloud:'rim_lucky',fall:'rim_frost',ice:'rim_blaze',fire:'rim_splash',pit:'rim_pip',dark:'rim_gold'};
// Her button. True when it did something of the run.
R.press=(p,g)=>{if(p.post||R.end)return true;const o=needs(R.u),mine=o&&o.need===p.id;if(p.id==='pip'||p.id==='lucky'||p.id==='gold'){if(mine){p.trick=1.15;solve(o);}else if(p.id==='lucky'){G.gustAt(g.x+2,g.y+.6,1);sfx('wind',.3,1.2);}else if(p.id==='gold'){p.trick=1.15;sfx('star',.3,1.4);G.burst({x:p.x,y:p.y,z:.1},14);}else{p.trick=1.15;sfx('bubble',.2,1.4);}return true;}return false;};
R.aim=(id,g)=>{const o=needs(R.u);if(!o||o.need!==id||!/^(blaze|frost|splash)$/.test(id))return null;const [x,y]=at(Math.min(R.u+7.5,o.u+(o.k==='ice'?.5:o.w*.35)),o.k==='ice'?1.3:.3);return {x,y,fn:()=>solve(o)};};
R.carry=()=>{};R.after=()=>{};
R.seat=(j,t)=>{const g=G.girl,dx=-1.9-j*.92,x=g.x+dx;return [x+.12*Math.sin(t*1.7+j),Y0+R.bob+Math.sqrt(RR*RR-dx*dx)+1.35+(j%2?.75:0)+.10*Math.sin(t*3+j*1.9)+R.hop*.25];};
R.girl=(dt,g,keys,pad,hit)=>{R.t+=dt;g.py=g.y;g.still=0;g.inv=1;g.hid=false;const D=G.D,o=R.end?null:needs(R.u);R.duckIn=!!(keys.down||pad.y>.45);g.flail=Math.max(0,(g.flail||0)-dt);
  // Time holds its breath for a moment while she thinks who could help.
  let slow=1;if(o){const d=o.u-R.u;if(d<(D.soft?11:8)&&d>.5&&o.wait<(D.soft?4.2:.8)){o.wait+=dt;slow=D.soft?clamp(.10+(d-2)*.05,.12,.5):.55;}if(!o.told){o.told=true;G.say(LINE[o.k]);}}
  const nx=OB.find(q=>!q.past&&!q.need&&q.u+q.w>R.u);if(nx&&nx.u-R.u<7&&!R.end){const low=nx.k==='owl';once(low?'rim_duck':'rim_jump');if(D.soft&&nx.u-R.u<(low?5:4.2)&&nx.u-R.u>.4&&!(low?R.duckIn:R.air))slow=Math.min(slow,.5);}
  R.slow=damp(R.slow,slow,7,dt);const q=R.slow,ft=dt*Math.max(.42,q);
  R.v=damp(R.v,8.4*D.slide*(R.t<1?.6:1),1.7,dt);if(!R.out)R.u+=R.v*q*dt;R.bob=.22*Math.sin(R.t*2.05);
  if(R.out>0){R.out+=dt;R.v=damp(R.v,0,2.4,dt);G.veil=sstep(.7,1.7,R.out);if(R.out>2.1){R.out=0;const u0=THIRD.filter(z=>z<=R.u).pop()||0;G.tally.lost=(G.tally.lost||0)+1;R.start(u0,(R.tries||0)+1);G.unveil=.8;return;}}
  // The jump, and being carried over the gaps.
  const gp=hole(R.u+.15)&&hole(R.u-.25);if((keys.jump||hit.jump||pad.jump||pad.t)&&(hit.jump||!R.held)&&!R.air&&!R.toss&&!R.end&&!R.out){R.hv=9.8;R.air=true;R.held=true;R.duck=0;sfx('leap',.45,1);}if(!(keys.jump||pad.jump||pad.t))R.held=false;
  const fly=R.bub>0&&OB.some(z=>z.k==='pit'&&z.good&&R.u>z.u-.6&&R.u<z.u+z.w+.2);
  if(R.toss){const z=R.toss,k=clamp((R.u-z.a)/(z.b-z.a),0,1);R.hop=z.h0*(1-k)+Math.sin(k*PI)*z.h;R.hv=k<.5?4:-4;R.v=Math.max(R.v,6.5);g.flail=.3;if(k>=1){R.toss=null;R.hop=0;R.hv=0;R.air=false;sfx('land',.5,.8);G.shake=Math.max(G.shake||0,.3);}}
  else if(fly){R.hop=damp(R.hop,1.15+.22*Math.sin(R.t*3),4,dt);R.air=true;R.hv=0;}
  else if(R.air){R.hv-=21*ft;R.hop+=R.hv*ft;if(R.hop<=0&&!(gp&&!R.end)){g.hit=-R.hv;R.hop=0;R.hv=0;R.air=false;sfx('land',.5,1);for(let i=0;i<8;i++)G.spark(g.x+rnd(-.3,.3),g.y+.1,.1,rnd(-3,1),rnd(.5,2.4),[1.9,1.2,.4],rnd(.2,.5),-7,.8);}}
  g.floating=fly;
  // What she runs into.
  for(const o of OB){if(o.past||R.end)continue;const d=o.u-R.u;if(d>17)break;if((o.k==='owl'||o.k==='ram')&&d<15)o.u-=(o.k==='owl'?2.6:1.1)*q*dt;const in1=d<.42&&d+o.w>-.2;
    if(o.k==='block'||o.k==='ram'){if(in1&&R.hop<.80)bump(o);}
    else if(o.k==='owl'){if(in1&&(R.duck<.45||R.hop>.3))bump(o);}
    else if(o.k==='cloud'||o.k==='ice'||o.k==='fire'){if(!o.good&&d<.75)bump(o);}
    else if(o.k==='dark'){if(!o.good&&R.u>o.u+o.w*.42)bump(o);}
    else if(!o.good&&d<-.35){bump(o);R.toss={a:R.u,b:o.u+o.w+1.0,h0:R.hop,h:2.6};}
    if(d+o.w<-.8)o.past=true;}
  if(R.bub&&!OB.some(o=>o.k==='pit'&&o.good&&R.u<o.u+o.w+1.2)){R.bub=0;sfx('pop',.45,1);}
  R.duck=damp(R.duck,R.duckIn&&!R.air&&!R.toss?1:0,R.duckIn?16:10,dt);if(R.duck>.5&&!R.wasD){G.foot('skid',.6,1.05);}R.wasD=R.duck>.5;R.lunge=Math.max(0,R.lunge-dt*.7);
  // The king lets the wheel down again, and she jumps off.
  if(!R.end&&R.u>=LEN&&!R.out){R.end=.001;G.say('rim_up');sfx('wheeljerk',1,.8);G.shake=.9;}if(R.end){R.end+=dt;if(R.end>.9&&!R.air&&!R.j){R.j=true;R.hv=11;R.air=true;sfx('leap',.5,1);}G.veil=sstep(1.1,1.9,R.end);if(R.end>2.1&&!R.over){R.over=true;R.j=false;}}
  g.face=1;g.ground=!R.air;g.air=R.air?(g.air||0)+ft:0;g.vx=R.v*Math.max(.35,q);g.vy=R.hv;g.x=X0;g.y=Y0+R.bob+RR+R.hop;G.FM.want=1;
  R.vh=clamp(24.6/Math.max(.6,G.cam.aspect),13.4,16);const wv=R.vh*G.cam.aspect;R.cx=damp(R.cx,X0+Math.min(wv*.16,3.6),2.6,dt);R.cy=damp(R.cy,Y0+RR+R.vh*.235+R.hop*.2,4,dt);
  U.uGust.value=Math.max(U.uGust.value,.55);const inD=OB.some(z=>z.k==='dark'&&R.u>z.u-2&&R.u<z.u+z.w);U.uDread.value=damp(U.uDread.value,.16+.12*R.lunge,2,dt);R.inD=inD;G.loopVol.gale=.34;G.loopVol.wheelturn=.40*(R.out?.3:1)*Math.max(.5,q);R.k=clamp(R.u/LEN,0,1);};
// ---- Drawing -----------------------------------------------------------------------------------------------------------------------------------------------------
const put=(p,u,up=0,x=0,r=0)=>{const [X,Y,a]=at(u,up+p.h/2);p.m.position.set(X+x,Y,0);p.m.rotation.z=a+r;};
let flapT=0;
R.draw=(dt,time,g)=>{if(!R.on||!R.built)return;const q=R.slow,mdt=dt*Math.max(.3,q);
  {const u=Q.w.u;Q.w.m.visible=true;Q.w.m.position.set(X0,Y0+R.bob,0);u.w.value.set(X0,Y0+R.bob,RW,-R.u/RR*DEG);u.z.value.z=.62;let n=0;const g4=u.gp.value;for(const o of OB)if(/pit|fall/.test(o.k)&&!o.gone&&o.u-R.u<30&&o.u+o.w-R.u>-30&&n<4)g4[n++].set((o.u+o.w/2)/RR*DEG%360,o.w/2/RR*DEG,o.k==='fall'?1:0,o.good&&o.k==='fall'?sstep(0,.35,o.t):0);for(;n<4;n++)g4[n].set(0,0,0,0);}
  // The islands far below slide past, with the ends of their broken chains.
  for(const i of Q.isle){i.x-=R.v*q*i.s*dt;if(i.x<-26)i.x+=68;op(i.m,.50);i.m.visible=Math.abs(i.x-R.cx)<24;i.m.position.set(i.x,Y0+RR+i.y+.25*Math.sin(time*.5+i.x*.1)-R.bob*.6,0);}
  // Things in the way.
  for(const o of OB){o.t+=dt;const d=o.u-R.u,on=!o.gone&&d<30&&d+o.w>-22;if(o.p)o.p.m.visible=on;if(o.g)o.g.visible=on;if(o.a)o.a.m.visible=on;if(!on)continue;const c=o.u+o.w/2;
    if(o.k==='block'){if(o.hit){o.ht+=dt;put(o.p,c+o.ht*3,Math.sin(Math.min(1,o.ht*1.3)*PI)*1.6-.06,0,-o.ht*3);op(o.p.m,1-sstep(.6,1,o.ht));}else{put(o.p,c,-.08);op(o.p.m,1);}}
    if(o.k==='ice'){const k=o.good?sstep(0,.5,o.t):0;o.p.m.scale.set(1+.3*k,1-k,1);put({m:o.p.m,h:o.p.h*(1-k)},c,-.1);op(o.p.m,1-sstep(.6,1,k));}
    if(o.k==='fire'){const k=o.good?1-sstep(0,.5,o.t):1,[x,y]=at(c,.5);put(o.p,c,-.1);op(o.p.m,.2+.8*k);o.g.position.set(x,y,0);o.g.material.opacity=(.42+.08*Math.sin(time*7))*k;if(k>.4){G.glows.push({x,y,k:.8,c:0xff6a20,m:3,pr:2});if(rnd()<dt*40)G.spark(x+rnd(-1.3,1.3),y-.1,.1,rnd(-2.5,-.5),rnd(.8,3),[2.2,.9,.25],rnd(.4,1),.4,.8);}}
    if(o.k==='cloud'){const k=o.good?o.t:0;put(o.p,c+k*k*16,-.7+k*5+.12*Math.sin(time*2+o.i),0,.06*Math.sin(time*1.3)-k);op(o.p.m,1-sstep(.5,1.1,k));o.p.m.scale.setScalar(1+.05*Math.sin(time*2.3)+k*.3);}
    if(o.a){const a=o.a,ow=o.k==='owl';if(o.hit)o.ht+=dt;const [x,y,r]=at(c,(ow?2.02+.06*Math.sin(time*5+o.i):0)+(o.hit?o.ht*5:0));a.pose(x,y,-1,r+(o.hit?o.ht*4:0),mdt,ow?1.5:1.9);a.u.fx.value.set(0,0,0,o.hit?1-sstep(.3,.8,o.ht):1);a.s.visible=false;if(ow&&!o.hit)G.glows.push({x:x-.6,y,k:.6,c:0xffc060,m:2.2,pr:2});if(!ow&&!o.hit&&rnd()<dt*20)G.spark(x-.9,y+.1,.1,rnd(-2,0),rnd(.3,1.8),[1.9,1.1,.4],rnd(.2,.5),-6,.8);}
    if(o.k==='fall'&&!o.good&&rnd()<dt*40){const [x,y]=at(o.u+rnd(0,o.w));G.drop(x,y-.1,rnd(-4,-1),rnd(1,4.5),rnd(.5,1.3));}}
  // Down low, on one knee.
  {const s=Q.sl,on=!!s&&R.duck>.35&&!R.air;if(s){s.m.visible=on;if(on){s.pose(g.x+.15,g.y,1,0,mdt,1);s.u.fx.value.set(0,0,0,1);s.s.visible=false;if(rnd()<dt*50)G.spark(g.x-.5+rnd(0,1.2),g.y+.06,.1,rnd(-6,-2),rnd(.3,2),[2,1.2,.4],rnd(.15,.4),-6,.7);}}for(const k of ['o','shadow','mirror'])if(G.girlFilm?.[k])G.girlFilm[k].visible=!on;}
  {const k=R.bk=damp(R.bk||0,R.bub,7,dt);G.bigBubble(g.x,g.y+.95+.04*Math.sin(time*3),3.0*(1+.02*Math.sin(time*5)),3.0*(1+.02*Math.cos(time*4)),k);}
  // The dark, and the light that Gold makes in it.
  {const o=OB.find(z=>z.k==='dark'&&!z.gone&&R.u>z.u-5&&R.u<z.u+z.w+6),k=o?sstep(o.u-4,o.u+1,R.u)*(1-sstep(o.u+o.w,o.u+o.w+5,R.u)):0;R.dkk=damp(R.dkk||0,k,6,dt);Q.dk.visible=R.dkk>.01;const lit=o?.good?sstep(0,.9,o.t):0;if(Q.dk.visible){Q.dk.position.set(R.cx,R.cy,0);Q.dk.scale.set(R.vh*G.cam.aspect+4,R.vh+4,1);Q.dk.material.uniforms.c.value.set(g.x+.4+lit*3,g.y+1+lit,1.9+lit*13,R.dkk*.97);}
    const p=G.team[5];Q.halo.visible=lit>0&&R.dkk>.05;if(Q.halo.visible){Q.halo.position.set(p.x,p.y,0);Q.halo.scale.setScalar(6+12*lit);Q.halo.material.opacity=.42*R.dkk*lit;G.glows.push({x:p.x,y:p.y,k:lit,c:0xffcf70,m:6,pr:9});}}
  // Feathers that he loses.
  R.ft=(R.ft||0)-dt;if(R.ft<0){R.ft=R.dkk>.3?.05:rnd(.5,1.3);const f=Q.fe.find(f=>f.t<0);if(f){f.t=0;f.x=R.cx+rnd(6,15);f.y=R.cy+rnd(-2,7);f.vx=-rnd(5,10);f.vy=rnd(-1.4,.2);f.r=rnd(0,6);f.vr=rnd(-3,3);}}
  for(const f of Q.fe){f.m.visible=f.t>=0;if(f.t<0)continue;f.t+=mdt;f.x+=f.vx*mdt;f.y+=(f.vy+Math.sin(f.t*4+f.r)*1.2)*mdt;f.r+=f.vr*mdt;f.m.position.set(f.x,f.y,0);f.m.rotation.z=f.r;if(f.x<R.cx-16)f.t=-1;}
  if(rnd()<dt*7)G.soft(R.cx+rnd(11,17),R.cy+rnd(-4,7),-rnd(12,20)*Math.max(.35,q),rnd(-.2,.2),2.2,rnd(3.4,5),rnd(1.3,2),.05);
  // He flies above her with the wheel in his claws, and looks down.
  {const a=Q.king,X=g.x-4.6+.7*Math.sin(time*.6)+1.6*R.lunge,Y=Y0+RR+8.9+R.bob*1.8-1.5*R.lunge-R.end*1.0,ro=-.05+.03*Math.sin(time*1.7);a.pose(X,Y,1,ro,dt,.95);a.u.fx.value.set(0,0,1.42,1);a.m.visible=true;a.s.visible=false;const M=a.M,c=M.clips.fly,ka=a.u.ka.value,e0=M.eyes[ka.x],e1=M.eyes[ka.y],px=(e0[0]+(e1[0]-e0[0])*ka.z-c.ax)*M.u,py=(c.ay-e0[1]-(e1[1]-e0[1])*ka.z)*M.u,ex=X+px*Math.cos(ro)-py*Math.sin(ro),ey=Y+px*Math.sin(ro)+py*Math.cos(ro);Q.eye.forEach((e,i)=>{e.visible=true;e.position.set(ex,ey,0);e.material.opacity=i?.8:.5;});
    Q.ch.forEach((s,i)=>{s.m.visible=true;s.put(path([[X-1.05+i*.62,Y-1.05,.3+.2*Math.sin(time*1.9+i)],[X0+(i-1.5)*1.0,Y0+R.bob]],.9));});
    G.glows.push({x:ex+1,y:ey-2,k:.5,c:0x9040ff,m:3,pr:2},{x:g.x+2.4,y:g.y-.8,k:.55,c:0xffb850,m:3.2,pr:3});if((flapT-=dt)<0){flapT=.62;sfx('wings',.30,.55,700);}}};
})(window.W);
