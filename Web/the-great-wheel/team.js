// Six dragons fly with her. One is in front and listens to her; the others follow in a loose flock.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,PI=Math.PI,rnd=(a,b)=>G.rnd(a,b);
// c: the colour of its light. mx,my: where its mouth is. k: size.
const WHO=G.WHO=[{id:'pip',name:'Pip',say:'Bubble',c:0xff6ab8,mx:.34,my:-.02,wide:.5},{id:'frost',name:'Frost',say:'Cold',c:0x9ec4ff,mx:.50,my:.17},{id:'blaze',name:'Blaze',say:'Fire',c:0xff8a3c,mx:.46,my:.18},{id:'splash',name:'Splash',say:'Water',c:0x4fd8e8,mx:.55,my:.15},{id:'lucky',name:'Lucky',say:'Wind',c:0x9fe88a,mx:.72,my:.12},{id:'gold',name:'Gold',say:'Light',c:0xffc94a,mx:.52,my:.20}];
const team=G.team=WHO.map((w,i)=>({...w,i,x:0,y:0,z:.3,vx:0,vy:0,face:1,k:i?.74:1,fear:0,trick:0,sleepy:0,sit:0,idle:0,near:null,nearT:0,ph:i*1.73,act:null,film:null,m:{face:1,s:'fly'}}));
G.who=0;Object.defineProperty(G,'pip',{get:()=>team[G.who]});
const lead=()=>team[G.who];
G.choose=(i,quiet)=>{i=(i+team.length)%team.length;if(i===G.who)return;if(team[i].post){if(!quiet){G.sfx('leap',.12,.7,1500);G.refuse?.(i);}return;}if(team[i].away>0&&!quiet){G.sfx('leap',.12,.7,1500);G.refuse?.(i);return;}const old=lead();if(old){if(old.blow?.q)old.blow.q.held=false;old.blow=null;old.act=null;old.nearT=0;}G.who=i;if(!quiet)G.chose=true;const p=lead();p.call=1;p.nearT=0;p.trick=0;if(!quiet){G.sfx('leap',.20,1.45+i*.11,3200);G.sfx('star',.10,[1.5,1.34,1,1.19,1.68,2][i]);const c=new T.Color(p.c);for(let k=0;k<12;k++){const a=k/12*6.28;G.spark(p.x,p.y,.2,Math.cos(a)*1.6,Math.sin(a)*1.6,[c.r*1.6,c.g*1.6,c.b*1.6],rnd(.35,.7),0,2.5);}}G.pickHud?.();};
G.teamAt=(x,y)=>team.forEach((p,i)=>{if(p.post)return;p.x=x-1-i*.4;p.y=y+1.4+.2*(i%2);p.vx=p.vy=0;});

// ---- Her button ------------------------------------------------------------------------------------------------------------
const up=p=>p.id==='lucky'?1.95:1.72,press=(g,time)=>{const p=lead();if(p.post||G.kingWarn)return;if(p.away>0){G.sfx('leap',.10,.8,1800);return;}if(G.ride?.on&&G.ride.press(p,g))return;if(G.thingPress?.(p,g))return;
  if(p.id==='gold'&&!G.ride?.on){p.wait=0;return;}if(p.id==='pip'){if(g.ground&&!p.blow){p.blow={t:0,x:g.x+g.face*(1.35+Math.abs(g.vx)*.14),y:g.y+.82,f:g.face,q:null};p.trick=0;p.nearT=0;}return;}
  if(p.act&&p.act.t<(G.rush?.20:.42)){p.again=.3;return;}
  // In the air Lucky's wind gives her one more leap.
  if(p.id==='lucky'&&!g.ground&&!g.wasW&&g.air>.06){if(g.spent){p.act={t:.2,f:g.face,done:true,x:g.x-g.face*.3,y:g.y+1.9};return;}g.spent=true;g.vy=Math.max(g.vy*.25+9.0,9.0);g.held=false;g.floating=false;g.bounced=.45;G.FM&&(G.FM.next='hop',G.FM.s='idle');G.gustAt(g.x,g.y+.1,g.face,true);G.sfx('leap',.28,1.25);p.act={t:0,f:g.face,done:true,down:true,x:g.x-g.face*.25,y:g.y+.1};return;}
  p.act={t:0,f:g.face,done:false,tg:null,fx:false,x:g.x+g.face*.62,y:g.y+up(p)};p.nearT=0;p.trick=0;};
// The breath: it flies up beside her, draws breath, and out it comes.
const FXN={frost:'cold',blaze:'fire',splash:'squirt'};const beam=(p,a)=>{const [mx,my]=G.mouthOf(p);G.ray?.(()=>G.mouthOf(p),a.to);G.sfx('goldray',.5,rnd(.96,1.06));for(let i=0;i<10;i++)G.spark(mx,my,.2,rnd(-1,1),rnd(-1,1),[2.2,1.6,.6],rnd(.3,.7),0,2);};
const stepAct=(p,g,dt)=>{const a=p.act,q1=G.rush?.07:.17,q2=G.rush?.15:.36;a.t+=dt;if(!a.down&&a.t<.22){a.x=g.x+a.f*(p.id==='lucky'?1.0:.70);a.y=g.y+up(p);}
  if(!a.fx&&a.t>q1&&!a.down){a.fx=true;if(!a.done){a.tg=G.aim(p.id,g);const [mx,my]=G.mouthOf(p);let to=a.tg||{x:mx+a.f*3.1,y:my-.15};if((to.x-g.x)*a.f<-.4)a.f=-a.f;a.to=to;p.face=a.f;if(p.id==='lucky'){G.gustAt(mx,my,a.f);}else if(p.id==='gold')beam(p,a);else{G.streamFx(FXN[p.id],p,to,{rate:2.4,fat:1.25});
      if(p.id==='frost'){G.sfx('icebreath',.42,rnd(.95,1.08));}if(p.id==='blaze'){G.sfx('fire',.50,rnd(.95,1.08));}if(p.id==='splash'){G.sfx('watercall',.36,rnd(1,1.1));G.sfx('jet',.24,1.1);}}G.buzz?.(120,.12,.25);p.vx-=a.f*1.2;}}
  // Bits that fly along with the breath.
  if(a.fx&&a.to&&a.t<.62){const [mx,my]=G.mouthOf(p),dx=a.to.x-mx,dy=a.to.y-my,L=Math.hypot(dx,dy)||1,v=rnd(5,9),j=()=>rnd(-.6,.6);
    if(p.id==='gold')G.glows.push({x:mx+dx*.6,y:my+dy*.6,k:sstep(.17,.25,a.t)*(1-sstep(.5,.62,a.t)),c:0xffd870,m:5,pr:4});if(rnd()<dt*60){if(p.id==='frost')G.spark(mx,my,.2,dx/L*v+j(),dy/L*v+j(),[.6,.9,1.35],rnd(.3,.6),-.6,1.2);if(p.id==='blaze')G.spark(mx,my,.2,dx/L*v+j(),dy/L*v+j(),[2.2,1.0,.25],rnd(.25,.55),1.2,1.4);if(p.id==='splash')G.drop(mx,my,dx/L*v+j(),dy/L*v+j()+1,rnd(.5,1.2));}
    if(p.id==='blaze')G.glows.push({x:mx+dx*.5,y:my+dy*.5,k:sstep(.17,.25,a.t)*(1-sstep(.45,.62,a.t)),c:0xff8c34,m:4.5,pr:4});if(p.id==='frost')G.glows.push({x:mx+dx*.6,y:my+dy*.6,k:.45*sstep(.17,.25,a.t)*(1-sstep(.45,.62,a.t)),c:0x8fc6ff,m:2,pr:3});}
  if(!a.done&&a.t>q2){a.done=true;if(a.tg)a.tg.fn(a.f);else miss(p,a,g);G.used?.(p.id,!!a.tg);}
  if(a.t>.80)p.act=null;};
// Nothing there: it still leaves its mark for a moment.
const miss=(p,a,g)=>{const {x,y}=a.to,f=G.floor(x,g.y+1,g.y+1.4);if(p.id==='frost')for(let i=0;i<8;i++)G.spark(x+rnd(-.8,.8),f+rnd(.05,.3),.2,rnd(-.3,.3),rnd(.1,.7),[.5,.8,1.2],rnd(.6,1.4),-.3,1);if(p.id==='splash')for(let i=0;i<12;i++)G.drop(x+rnd(-.6,.3),y-.2,a.f*rnd(.5,2.5),rnd(-.5,1),rnd(.5,1.1));if(p.id==='blaze'&&f>y-3)for(let i=0;i<4;i++)G.soft(x+rnd(-.6,.6),f+.1,rnd(-.2,.2),rnd(.5,1),.2,.7,1.2,.3,.2,.3);};

// ---- Where they fly --------------------------------------------------------------------------------------------------------------
// He has seen her: they fly off in all directions, and come back one by one.
G.scatter=g=>team.forEach((p,i)=>{const L=p===lead(),d=(i%2?1:-1);if(p.blow?.q)p.blow.q.held=false;p.blow=null;p.act=null;p.trick=0;p.nearT=0;p.away=L?2.7:3.0+i*.42;p.ax=g.x+d*rnd(8,14);p.ay=g.y+rnd(2.5,6.5);p.vx+=d*7;p.vy+=rnd(2,6);});
// One of them took fright: it flies off, and comes back when it has calmed down.
G.scare=(p,g,d,T)=>{if(p.blow?.q)p.blow.q.held=false;p.blow=null;p.act=null;p.trick=0;p.nearT=0;p.away=p.away0=T;p.ax=g.x+d*rnd(7,10);p.ay=g.y+rnd(4.5,7);p.vx+=d*8;p.vy+=rnd(4,7);};
// Still at its lonely job: it stays there, and looks round when she comes.
const atPost=(p,g,dt,time)=>{p.mood='post';p.fear=0;const [x,y]=p.post,d=Math.hypot(g.x-x,g.y-y);
  // Hidden, and trying hard not to giggle.
  if(p.lair){p.gig=(p.gig??rnd(1,3))-dt;if(p.gig<0)p.gig=rnd(4,8);const s=p.gig<.45?Math.sin(time*42)*.035:0;fly(p,x+s,y+(p.id==='splash'?Math.sin(time*1.3)*.05:0),60,14,dt);p.face=p.id==='lucky'?1:Math.sign(g.x-p.x)||1;p.trick=0;return;}
fly(p,x+Math.sin(time*.7+p.ph)*.28,y+Math.sin(time*1.1+p.ph)*.12,16,6,dt);p.face=d<7?(Math.sign(g.x-p.x)||1):Math.sin(time*.31+p.ph*3)>0?1:-1;if(d<5&&!p.tag&&rnd()<dt*.7&&!(p.trick>0))p.trick=1.15;p.trick=Math.max(0,p.trick-dt);};
const flee=(p,dt)=>{p.away-=dt;p.fear=1;p.mood='away';fly(p,p.x+clamp((p.ax??p.x)-p.x,-5,5),p.y+clamp((p.ay??p.y)-p.y,-4,4),14,4.6,dt);if(Math.abs(p.vx)>.75)p.face=Math.sign(p.vx);};
const stepLead=(p,g,dt,time,hit)=>{if(p.post){atPost(p,g,dt,time);return;}if(p.away>0){flee(p,dt);return;}if(G.holdK>.02&&G.holding){ringOf(p,0,g,dt,time);return;}const king=G.K.t>.6;p.fear=damp(p.fear,king?1:0,king?4:.9,dt);p.trick=Math.max(0,p.trick-dt);p.nearT-=dt;p.call=Math.max(0,(p.call||0)-dt*1.6);
  if(p.again>0){p.again-=dt;if(!p.act||p.act.t>=(G.rush?.20:.42)){p.again=0;press(g,time);}}
  if(p.blow){const b=p.blow;b.t+=dt;const mx=p.x+b.f*.34,my=p.y-.02;if(!b.q&&(Math.hypot(p.x-(b.x-b.f*.95),p.y-b.y)<.42||b.t>.42)){b.q=G.blowBubble(mx,my,b.f);b.x=mx+b.f*.62;b.y=Math.max(my,g.y+.6);b.t=0;G.sfx('leap',.16,1.5,2600);p.face=b.f;}if(b.q){const q=b.q,k=clamp(b.t/.42,0,1);q.R=.10+.58*k;q.x=mx+b.f*q.r;q.y=damp(q.y,my,20,dt);if(k>=1){q.held=false;q.R=.68;q.vx=b.f*.9;q.vy=.15;q.wob=.8;p.vx-=b.f*1.6;p.blow=null;G.sendBubble?.(q,b.f);G.sfx('bubble',.26,1.3);G.used?.('pip',true);}}if(b.t>1.6)p.blow=null;}
  if(!king&&g.still>5&&!p.blow&&!p.act&&p.nearT<=0&&(p.idle+=dt)>9){p.idle=0;p.trick=1.15;}
  p.mood=G.lightOn&&p.id==='gold'?'light':p.act?'act':g.floating&&p.id==='pip'?'ride':p.blow?'blow':king&&!G.caveCalm?'hide':p.trick>0?'play':p.nearT>0&&p.near?'curious':'follow';
  let tx,ty,tz=.35;
  if(p.mood==='light'){tx=g.x+G.lightDir*1.75;ty=g.y+.62+(G.lightSlope||0)*1.3;tz=.3;}else if(p.mood==='act'){tx=p.act.x;ty=p.act.y;}else if(p.mood==='ride'){tx=g.x-g.face*.35;ty=g.y+2.28+Math.sin(time*3)*.05;tz=.3;}else if(p.mood==='blow'){tx=p.blow.q?p.x:p.blow.x-p.blow.f*.95;ty=p.blow.q?p.y:p.blow.y;}else if(p.mood==='hide'){tx=g.x-g.face*.42;ty=g.y+.50;tz=-.42;}
  else if(p.mood==='curious'){const a=time*2.1;tx=p.near.pos.x+Math.cos(a)*.95;ty=p.near.pos.y+Math.sin(a*1.3)*.4+.1;if(Math.abs(tx-g.x)>7)p.nearT=0;}
  else if(p.disOn){tx=g.x+g.face*.62;ty=g.y+1.12;tz=.3;}
  else if(G.ride?.on){tx=g.x+2.5*(G.ride.dir||1);ty=g.y+2.75+Math.sin(time*3)*.08;}
  else{const w=Math.min(1,g.still/3);tx=g.x-g.face*(1.10+w*.10)+Math.sin(time*.61)*.34*w+Math.sin(time*1.3)*.12;ty=g.y+1.62+Math.sin(time*.83+1)*.34*w+Math.sin(time*2.2)*.07+p.call*.5;}
  const m=p.mood,ks=m==='light'?150:m==='act'?130:p.disOn&&m==='follow'?90:m==='ride'?70:m==='blow'?(p.blow.q?0:90):m==='hide'?30:p.call>0?34:15,kd=m==='light'?21:m==='act'?20:p.disOn&&m==='follow'?17:m==='ride'?14:m==='blow'?15:m==='hide'?9:p.call>0?9:6.2;fly(p,tx,ty,ks,kd,dt);
  p.face=G.ride?.on&&m!=='act'?(G.ride.dir||1):m==='light'?G.lightDir:m==='act'?p.act.f:m==='blow'?p.blow.f:m==='ride'?g.face:m==='curious'?Math.sign(p.near.pos.x-p.x)||1:Math.abs(p.vx)>.9?Math.sign(p.vx):g.still>2.5&&!king?Math.sign(g.x-p.x)||g.face:g.face;};
// Together: all of them close round her, and nobody is blown away.
const ringOf=(p,j,g,dt,time)=>{const n=team.filter(q=>!q.post&&!(q.away>0)).length||1,a=time*.9+j/n*6.283,k=G.beatK||0;p.mood='ring';p.act=null;if(p.blow?.q)p.blow.q.held=false;p.blow=null;p.fear=.25+.5*k;p.trick=0;fly(p,g.x+Math.cos(a)*(1.22-.22*k),g.y+.98+Math.sin(a)*(.92-.16*k),95,16,dt);p.face=Math.cos(a)>0?-1:1;};
const fly=(p,tx,ty,ks,kd,dt)=>{p.vx+=((tx-p.x)*ks-p.vx*kd)*dt;p.vy+=((ty-p.y)*ks-p.vy*kd)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const pw=G.poolAt(p.x,p.y,.3),fl=pw&&p.y<pw.top+.3?pw.level+.34:G.floor(p.x,p.y+.1,p.y+.4);if(p.y<fl+.30&&(pw||ty>fl-1.2)){p.y=damp(p.y,fl+.31,14,dt);p.vy=Math.max(0,p.vy);}
  // Only Splash goes under with her. The others wait just above.
  if(p.id!=='splash'){const sa=G.seaAt?.(p.x,p.y);if(sa!=null&&p.y<sa+.34){p.y=damp(p.y,sa+.36,10,dt);p.vy=Math.max(0,p.vy);}}};
// The flock: each keeps its own distance and its own rhythm. In his shadow they press together behind her.
const stepRest=(p,j,g,dt,time)=>{if(p.post){atPost(p,g,dt,time);return;}if(p.away>0){flee(p,dt);return;}if(G.holdK>.02&&G.holding){ringOf(p,j+1,g,dt,time);return;}const king=G.K.t>.6,s=Math.min(1,g.still/2.5),t=time+p.ph*7;p.fear=damp(p.fear,king?1:0,king?4:.9,dt);p.trick=Math.max(0,p.trick-dt);if(!king&&s>=1&&rnd()<dt*.035)p.trick=1.15;
  let tx=g.x-g.face*(1.95+j*.52)+Math.sin(t*.52)*(.16+.55*s)+Math.sin(t*1.31)*.10,ty=g.y+1.72+[.55,-.35,.95,.10,.62][j]+Math.sin(t*.71+j)*(.12+.36*s)+Math.sin(t*2.0)*.07;
  if(king&&!G.woken){const H=G.K.H;if(H&&!g.hid){                         // they know where to hide, and fly ahead to show her
      tx=p.x+clamp(H.x+(j-1.5)*.62+Math.sin(t*2.6)*.12-p.x,-4.5,4.5);ty=p.y+clamp(H.y-.35+[.55,-.25,.75,.0,.35][j]+Math.sin(t*3.1)*.10-p.y,-3,3);}
    else{tx=g.x-g.face*(g.hid?[1.15,-1.05,1.75,-1.6,2.2][j]:.75+j*.33)+Math.sin(t*3)*.03;ty=g.y+.55+[.5,.05,.75,.25,.6][j];}}
  if(p.tuck>.05&&!(p.away>0)){tx=g.x-g.face*.18;ty=g.y+1.05;fly(p,tx,ty,60,13,dt);return;}if(G.ride?.on){[tx,ty]=G.ride.seat(j,t);fly(p,tx,ty,170,22,dt);p.face=G.ride.dir||1;return;}const zn=G.zone(g.y,g.x),za=zn.x0+.8,zb=zn.x1-.8;if(tx<za)tx=za+(za-tx)*.3;if(tx>zb)tx=zb-(tx-zb)*.3;const far=Math.hypot(tx-p.x,ty-p.y)>5;fly(p,tx,ty,(far?30:G.rush?18:10.5)-j*1.1,far?9:G.rush?7:5.4,dt);p.face=Math.abs(p.vx)>.75?Math.sign(p.vx):s>=1&&!king?(Math.sign(g.x-p.x)||g.face):p.face===g.face||Math.abs(p.vx)>.3?g.face:p.face;};
G.teamStep=(dt,time,g,hit)=>{for(const [k,d] of [['next',1],['prev',-1]])if(hit[k]){let i=G.who;for(let n=0;n<team.length-1;n++){i=(i+d+team.length)%team.length;if(!(team[i].away>0)&&!team[i].post){G.choose(i);break;}}}for(let i=0;i<team.length;i++)if(hit['d'+i])G.choose(i);if(G.wish!=null){if(G.who!==G.standIn&&G.who!==G.wish||team[G.wish].post)G.wish=null;else if(!(team[G.wish].away>0)&&!lead().act){const w=G.wish;G.wish=null;if(G.who!==w)G.choose(w,true);}}if(g.ground)g.spent=false;
  if(G.ride?.on)G.ride.carry(team);if(hit.pip&&!(g.floating)&&G.live!==false)press(g,time);const L=lead();if(L.id==='gold'&&L.wait!=null){L.wait+=dt;if(G.lightOn||L.away>0||L.post)L.wait=null;else if(!G.goldHeld||L.wait>.34){L.wait=null;L.act={t:0,f:g.face,done:false,tg:null,fx:false,x:g.x+g.face*.62,y:g.y+up(L)};L.nearT=0;L.trick=0;}}for(const p of team)if(p.act)stepAct(p,g,dt);stepLead(L,g,dt,time,hit);for(let j=0;j<team.length-1;j++)stepRest(team[(G.who+1+j)%team.length],j,g,dt,time);
  for(const p of team){p.k=damp(p.k,p.lair&&p.small?p.small:p===L?1:.74,p.lair?60:5,dt);if(G.poolAt(p.x,p.y,-.1)&&G.pool&&Math.abs(p.y-G.pool.level)<.6&&rnd()<dt*9)G.ripple(p.x,p.z,-.7,.3);if(p.trick>0&&rnd()<dt*14){const c=new T.Color(p.c);G.spark(p.x,p.y,.2,rnd(-.4,.4),rnd(-.6,.1),[c.r*1.2,c.g*1.2,c.b*1.2],rnd(.3,.7),-.4,1);}}
  // Blaze's tail and Frost's breath give a little of themselves away.
  for(const p of team){if(p.id==='blaze'&&rnd()<dt*(p===L?5:2))G.spark(p.x-p.face*.55*p.k,p.y+.05,.1,rnd(-.3,.3)-p.face*.3,rnd(.3,1),[1.8,.8,.2],rnd(.3,.7),.6,1);if(p.id==='gold'&&rnd()<dt*(p===L?7:3))G.spark(p.x-p.face*rnd(.2,.8)*p.k,p.y+rnd(-.2,.2),.1,rnd(-.25,.25)-p.face*.3,rnd(-.3,.3),[1.8,1.3,.45],rnd(.4,1),-.1,1);if(p.id==='frost'&&rnd()<dt*(p===L?3:1))G.spark(p.x+rnd(-.4,.4),p.y+rnd(-.2,.4),.1,rnd(-.2,.2),rnd(-.5,-.1),[.5,.7,1.1],rnd(.5,1),-.2,1);}};

// ---- Their films ---------------------------------------------------------------------------------------------------------------------
const wing=(f,lo)=>{let s=f;while(s<lo)s+=17.3;while(s>=lo+17.3)s-=17.3;return s;};
const posePip=(p,dt)=>{const F=p.film,w=F.M.clips,m=p.m;if(!F.now.c)F.go('fly',0,0);const want=p.face||1;
  if(m.s==='fly'){F.run(dt,24*(.95+p.fear*.7+Math.max(0,p.vy)*.18+Math.abs(p.vx)*.05));m.wt=want!==m.face?(m.wt||0)+dt:0;if(m.wt>.18){m.wt=0;m.s='turn';F.go('pturn',wing(F.frame('fly',F.now.t),9)-6,.05);}else if(p.trick>1){m.s='loop';F.go('ploop',wing(F.frame('fly',F.now.t),9)-6,.05);}}
  else if(m.s==='turn'){F.run(dt,64);if(F.now.t>=30){m.face=-m.face;m.s='fly';F.go('fly',2+F.now.t-30,.05);}}
  else if(m.s==='loop'){F.run(dt,58);if(F.now.t>=62){m.s='fly';F.go('fly',F.now.t-62,.05);}}};
const poseOther=(p,dt)=>{const F=p.film,m=p.m,w=F.M.clips;if(!F.now.c)F.go('fly',(p.ph*13)%60,0);const want=p.face||1,a=p.act;
  if(a&&m.a!==a&&w.power){m.a=a;if(!a.down||p.id==='lucky'){if(m.s==='turn'||m.face!==a.f)m.face=a.f;m.s='power';F.go('power',a.down?w.power.t[Math.max(0,w.power.at-1)]:0,.07);}}
  if(p.id==='gold'&&G.lightOn&&w.power){if(m.s!=='power'){m.s='power';m.face=want;F.go('power',w.power.t[Math.max(0,w.power.at-3)],.08);}m.face=want;if(F.now.t>=w.power.t[w.power.end])F.now.t=w.power.t[w.power.at];}
  if(m.s==='power'){const at=w.power.t[w.power.at];F.run(dt,F.now.t<at?Math.max(30,at/.17):F.now.t<w.power.t[w.power.end]?52:64);if(a&&a.f!==m.face)m.face=a.f;if(F.now.t>=w.power.t[w.power.n-1]-.5){m.s='fly';F.go('fly',0,.10);}}
  else if(m.s==='roll'){F.run(dt,p.id==='lucky'?60:52);if(a||p.fear>.6||F.now.t>=w.roll.t[w.roll.n-1]-.5){m.s='fly';F.go('fly',0,.10);}}
  else if(m.s==='turn'){if(F.run(dt,w.turn.rate||70)||F.now.t>=w.turn.t[w.turn.n-1]-.5){m.face=-m.face;m.s='fly';F.go('fly',0,.09);}}
  else{F.run(dt,24*((p.id==='lucky'?1.05:.92)+p.fear*.6+Math.max(0,p.vy)*.16+Math.abs(p.vx)*.05));m.wt=want!==m.face?(m.wt||0)+dt:0;if(m.wt>.16){m.wt=0;if(w.turn){m.s='turn';F.go('turn',0,.09);}else m.face=want;}else if(p.trick>.9&&w.roll){m.s='roll';F.go('roll',0,.09);}}};
G.teamPose=(dt,girl,time)=>{const L=lead();team.forEach((p,n)=>{const F=p.film;if(!F)return;(p.id==='pip'?posePip:poseOther)(p,dt);F.u.blow.value=U.uGust.value*22-p.vx*1.5;F.u.unit.value=F.M.unit*p.k*(1-.9*(p.tuck||0));
    const dx=(p.x-girl.x)/.62,over=p.mood==='hide'||p.mood==='act'||p!==L?0:.70*Math.exp(-dx*dx)*clamp(1-(p.y-girl.y-1.35)/.8,0,1);p.over=damp(p.over||0,over,14,dt);const hop=0;
    F.put(p.x,p.y+p.over+hop,p.z,p.m.face,dt,p!==L);const lk=p.act?.to,aim=lk&&p.act.t<.7?clamp(Math.atan2(lk.y-p.y,Math.abs(lk.x-p.x)+.4),-.7,.7)*sstep(.05,.18,p.act.t)*(1-sstep(.55,.75,p.act.t)):0;p.tilt=damp(p.tilt||0,p.act?.down?-1.15:aim,18,dt);
    F.o.rotation.z=clamp(p.vy*.06,-.22,.22)*p.m.face-clamp(p.vx*.03,-.14,.14)+p.tilt*p.m.face;F.o.renderOrder=p.order||(p.lair?2.35:p===L||p.mood==='act'?3.02:2.7+n*.01);if(p.gone||p.tuck>.9||p.dis>.5){F.o.visible=false;if(F.shadow)F.shadow.visible=false;}else F.o.visible=true;});if(G.ride?.on)G.ride.after?.(team,dt);};
})(window.W);
// The picker: six faces, and what the one in front can do.
(function(G){
'use strict';
const AIR=['Pip’s great bubble','Frost’s cold breath','Blaze’s fire','Splash’s water','Lucky’s wind','Gold’s light'];
const DOES=['Pip’s bubble: jump on it <i>·</i> hold in the air to float','Frost freezes steam and water','Blaze warms, melts and lights','Splash rinses, turns wheels <i>·</i> a fountain from any water','Lucky’s wind <i>·</i> in the air: one more jump','Gold’s light <i>·</i> hold it and run on it: up and down steer'];
G.pickHud=()=>{const b=document.querySelectorAll('#who button');b.forEach((e,i)=>e.classList.toggle('on',i===G.who));const w=G.WHO[G.who],p=document.getElementById('pow'),d=document.getElementById('does');if(p)p.textContent=w.say;if(d)d.innerHTML=(G.ride?.on?AIR:DOES)[G.who];};
const el=()=>document.querySelectorAll('#who button');G.refuse=i=>{const b=el()[i];if(!b)return;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');};
G.awayHud=()=>{const b=el();G.team.forEach((p,i)=>{const on=p.away>0,e=b[i];if(!e)return;const l=!!p.post;if(l!==p.hudL){p.hudL=l;e.classList.toggle('lost',l);}if(on!==!!p.hudA){p.hudA=on;e.classList.toggle('away',on);if(!on){e.classList.add('back');setTimeout(()=>e.classList.remove('back'),700);}}if(on)e.style.setProperty('--a',(1-p.away/(p.away0||9)).toFixed(2));});};
})(window.W);
