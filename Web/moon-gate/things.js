// What moves in Moon Gate: paper lanterns that carry her, folded boats, stairs into the tunnels, the hushed people, the hidden dragons and the wish seeds.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,tx=G.tx,cut=(...a)=>G.cut(...a),spr=(...a)=>G.spr(...a),rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),S=G.TOP;
let scene;G.glows=[];G.finished=false;G.woken=false;G.did=k=>G.story?.did(k);
const say=k=>G.say(k),done=k=>G.story?.did(k),was=G.was={};                                                    // was: what was already done when she rested
const ring=(x,y,c,n=26,v=1)=>{const q=new T.Color(c);for(let k=0;k<n;k++){const a=k/n*6.28,s=rnd(1.5,3.4)*v;G.spark(x,y,.2,Math.cos(a)*s,Math.sin(a)*s,[q.r*1.8,q.g*1.8,q.b*1.8],rnd(.5,1),0,2);}};
const puffs=(x,y,n,o={})=>{for(let i=0;i<n;i++)G.soft(x+rnd(-.7,.7)*(o.w||1),y+rnd(-.3,.3)*(o.h||1),rnd(-.4,.4)*(o.v||1),rnd(.3,1.2)*(o.v||1),.25,.9,rnd(.9,1.8),o.a||.45,o.warm||0,.2);};
const drops=(x,y,n,w=.6,v=1)=>{for(let i=0;i<n;i++)G.drop(x+rnd(-w,w),y+rnd(-.2,.3),rnd(-2.2,2.2)*v,rnd(.6,3.6)*v,rnd(.5,1.4));};
// A picture standing on the ground: x, foot, width.
const prop=(n,pl,x,y,w,order,extra)=>{const t=tx[n],h=w*t.h/t.w,m=cut(t,[0,0,1,1],w,h,pl,order,extra);m.position.set(x,y+h/2,0);m.userData={w,h,x,y};return m;};
const op=(m,v)=>{m.material.uniforms.op.value=v;m.visible=v>.01;};
const placeIn=G.placeIn=id=>!!G.placeOf(id)&&(!G.story?.have||G.story.have.has(id)),team=id=>G.team.find(p=>p.id===id);
// A rope between two points, hanging in a bow. It is drawn anew when it moves.
const rope=(N,w,order,col=[.80,.66,.45])=>{const n=(N+1)*2,p=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];for(let i=0;i<=N;i++){uv.set([i/N,0,i/N,1],i*4);if(i<N)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
  const u={...U,...G.mural,len:{value:1},col:{value:new T.Vector3(...col)}},m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,uniforms:u,vertexShader:'varying vec2 v;varying vec3 vWp;void main(){v=uv;vWp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:G.LOOK+'uniform float len;uniform vec3 col;varying vec2 v;void main(){float y=v.y*2.-1.,s=.80+.20*sin((v.x*len*11.+y*1.3)*3.1416);vec3 c=col*s*(.62+.50*y);c*=mix(vec3(.42,.48,.72),vec3(1.05,.86,.70),fest(vWp.xy))*mix(1.,.30,gone(vWp.xy));c+=col*lamps(vWp.xy)*.35;gl_FragColor=vec4(c,smoothstep(1.,.72,abs(y)));}'}));
  m.frustumCulled=false;m.renderOrder=order;scene.add(m);return {m,put(f,L){for(let i=0;i<=N;i++){const q=f(i/N),b=f(Math.min(1,(i+1)/N)),c=f(Math.max(0,(i-1)/N)),dx=b[0]-c[0],dy=b[1]-c[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*w/2,ny=dx/d*w/2;p.set([q[0]-nx,q[1]-ny,.01,q[0]+nx,q[1]+ny,.01],i*6);}g.attributes.position.needsUpdate=true;u.len.value=L||1;}};};
const plank=(at,w,top,kind='wood')=>{const f={kind,at:x=>{const t=Math.abs(x-at.x)<w/2?top():null;return t;},span:()=>[at.x-w/2,at.x+w/2]};G.floaters.push(f);return f;};
const near=(g,x,y,r,h=2.2)=>Math.abs(g.x-x)<r&&Math.abs(g.y-y)<h;
// Something she does with her own hands: the action button, when she stands in front of it.
const hands=G.hands=[];G.handAt=g=>G.live&&!G.trip&&g.ground&&!g.inSea&&!G.ride?.on?hands.find(h=>h.on()&&near(g,h.x,h.y,h.r||1.1,.7)):null;
G.thingCast=g=>{const h=G.handAt(g);if(h){h.go(g);return true;}return false;};

// ---- Great paper lanterns with a board under them. Blaze lights them and they rise; wind pushes them; without a flame they sink ---------------------
const lifts=G.liftS=[];const UPV=1.95;
const liftBuild=(p,L)=>{const w=L.w,h=w*tx.skylift.h/tx.skylift.w,q={...L,X:L.x,x0:L.a,x1:L.b,z1:L.y1,y:L.y0,vx:0,vy:0,fire:0,k:0,dip:0,smo:0,h,cold:0,ph:L.x};
  q.a=cut(tx.skylift,[0,0,1,1],w,h,p,2.38,{map2:tx['skylift-lit']});q.g=spr(0xffa848,3.4,0,2.37);
  q.fl={kind:'wood',at:X=>Math.abs(X-q.x)<w*.41?q.y:null,span:()=>[q.x-w*.41,q.x+w*.41]};G.floaters.push(q.fl);
  q.f={fire:true,get x(){return q.x;},get y(){return q.y+h*.30;},get on(){return q.fire>0;}};G.fires.push(q.f);lifts.push(q);};
const burn=()=>G.D.soft?30:17;
const liftStep=(dt,time,g)=>{for(const q of lifts){q.y1=G.D.soft&&q.soft1||q.z1;const far=Math.abs(g.x-q.x)>26||Math.abs(g.y-q.y)>22,on=g.ground&&!G.trip&&!g.rib&&Math.abs(g.x-q.x)<q.w*.43&&Math.abs(g.y-q.y)<.30;q.on=on;
    // It waits for her: lit but empty it only tugs at its rope, and if she drops off on the way it comes back down for her.
    const by=!G.trip&&!g.rib&&Math.abs(g.x-q.x)<q.w*.62&&g.y>q.y-.35&&g.y<q.y+3.4;q.alone=by?0:(q.alone||0)+dt;
    if(far&&q.y<=q.y0&&!(q.fire>0)&&q.drawn)continue;q.drawn=true;
    const n=q.fire>0?G.foes.filter(f=>f.on===q.f).length:0;q.smo=n?q.smo+dt*n:Math.max(0,q.smo-dt*2);if(n&&q.smo>.8&&!q.told){q.told=true;done('moths');}
    if(q.smo>(G.D.soft?11:4.6)){q.smo=0;q.fire=0;tone('steam',.35,1);puffs(q.x,q.y+q.h*.3,8,{a:.35});done('smother');}
    q.fire=Math.max(0,q.fire-dt*(q.alone>1&&q.y<q.y0+.7?.5:1));q.cold=Math.max(0,q.cold-dt);const lit=q.fire>0;q.k=damp(q.k,lit?(q.fire<3?.55+.3*Math.sin(time*17):1)-.35*Math.min(1,q.smo/4):0,lit?4:2.4,dt);
    const top=q.y1-q.y,want=lit&&q.alone>1.1?clamp((q.y0+.32-q.y)*1.6,-2.6,.8):lit?UPV*sstep(-.02,1.1,top)*(n?.6:1):q.y>q.y0?-(q.cold>0?2.9:by?1.25:2.4):0;q.vy=damp(q.vy,want,2.4,dt);const y0=q.y,x0=q.x;q.y=clamp(q.y+q.vy*dt,q.y0,q.y1);if(q.y===q.y0&&q.vy<0){if(q.vy<-.6)tone('clank',.10,1.9);q.vy=0;}
    q.vx=damp(q.vx,!on&&q.y<=q.y0+.02?clamp(q.X-q.x,-.6,.6):0,.8,dt);q.x+=q.vx*dt;if(q.x<q.x0||q.x>q.x1){q.x=clamp(q.x,q.x0,q.x1);q.vx*=-.35;}
    // In the gentle adventure there is a rail while it climbs: hopping about does not throw her off. Leaning out where there is something to step on does.
    if(by&&G.D.soft&&lit&&q.y>q.y0+.05&&top>.5){const K=G.keys||{},d=(K.right?1:0)-(K.left?1:0)||(Math.abs(G.pad?.x||0)>.4?Math.sign(G.pad.x):0),m=q.w*.34,o=g.x-q.x;if(Math.abs(o)>m){const sd=Math.sign(o),ledge=G.ground.some(([a,b,y])=>y>q.y-2.6&&y<q.y+1.9&&(sd>0?a-q.x:q.x-b)<4.4&&(sd>0?b>q.x+m:a<q.x-m));q.lean=d===sd&&ledge?(q.lean||0)+dt:0;if(q.lean<.7){g.x=q.x+sd*m;if(g.vx*sd>0)g.vx=0;}}else q.lean=0;}
    if(on){g.y=q.y;g.x+=q.x-x0;if(!q.rode&&q.y>q.y0+.5){q.rode=true;done('lift');}}q.dip=damp(q.dip,on?.06:0,6,dt);
    const s=Math.sin(time*1.1+q.ph)*(q.y>q.y0+.05?.022:.004)-q.vx*.02;q.a.position.set(q.x-Math.sin(s)*q.h*.35,q.y-q.dip-.10+q.h/2,0);q.a.rotation.z=s;const u=q.a.material.uniforms;u.mixk.value=q.k;u.glow.value=.30*q.k;q.g.position.set(q.x,q.y+q.h*.52,0);q.g.scale.set(4.2,4.6,1);q.g.material.opacity=.20*q.k;q.g.visible=q.k>.02;
    if(q.k>.03){G.glows.push({x:q.x,y:q.y+q.h*.45,k:q.k*(.95+.05*Math.sin(time*11)),c:0xffa050,m:3.4,pr:3});if(rnd()<dt*4)G.spark(q.x+rnd(-.2,.2),q.y+q.h*.32,.1,rnd(-.2,.2),rnd(.4,1.2),[2,.9,.25],rnd(.3,.7),.3,.6);}}};
const liftAim=(id,g,C)=>{for(const q of lifts){const x=q.x,y=q.y+q.h*.36;
  if(id==='blaze')C.push([x,y,q.fire>0?1.6:-2.4,()=>{const was0=q.fire;q.fire=burn();q.smo=0;q.cold=0;tone('fire',.4,.9);if(!(was0>0)){tone('float',.4,.8);G.burst({x,y,z:.1},18);done('liftlit');}}]);
  if(id==='lucky')C.push([x,y+.6,q.fire>0||q.y>q.y0?-1.6:.6,d=>{q.vx+=d*3.1;tone('paper',.3,.8);}]);
  if(id==='frost'&&(q.fire>0||q.y>q.y0+.3))C.push([x,y,-.2,()=>{q.fire=0;q.cold=5;tone('frost',.4,1.1);puffs(x,y,6,{a:.35});}]);
  if(id==='splash'&&q.fire>0)C.push([x,y,-.2,()=>{q.fire=0;q.cold=2;tone('steam',.5,1);puffs(x,y,9);}]);}};

// ---- Folded paper boats. Wind pushes them along. In a brave game the paper goes soft after a while ----------------------------------------------------------
const boats=G.boatS=[];
const boatBuild=(p,B)=>{const W=G.waters.find(w=>B.x>w.A&&B.x<w.B&&(w.id===B.id||B.id==='tun'&&w.id==='tun')),q={...B,X:B.x,L:W.L,y:W.L+.44,vx:0,dip:0,wet:0,off:0,away:0,r:0,ph:B.x};q.m=prop('paperboat',p,q.x,q.L-.16,B.w,3.9);q.H=q.m.userData.h;
  q.fl={kind:'wood',at:X=>q.off<=0&&Math.abs(X-q.x)<q.w*.40?q.y:null,span:()=>[q.x-q.w*.4,q.x+q.w*.4]};G.floaters.push(q.fl);boats.push(q);};
const boatStep=(dt,time,g)=>{for(const q of boats){const d=Math.abs(g.x-q.x);const on=g.ground&&!g.inSea&&!G.trip&&d<q.w*.42&&Math.abs(g.y-q.y)<.28;if(on&&!q.on){q.dv=-1.1;tone('paper',.3,.9);tone('splash',.12,1.5);done('boat');}q.on=on;
    q.away=on||d<9?0:q.away+dt;const home=q.away>5?clamp(q.X-q.x,-1.5,1.5):0;q.vx=damp(q.vx,home,Math.abs(q.vx)>.4&&!home?.42:1.2,dt);const x0=q.x;q.x+=q.vx*dt;if(q.x<q.a||q.x>q.b){q.x=clamp(q.x,q.a,q.b);if(Math.abs(q.vx)>.6)tone('paper',.25,.7);q.vx*=-.25;}if(on)g.x+=q.x-x0;
    if(q.off>0){q.off-=dt;if(q.off<=0){q.x=q.X;q.wet=0;q.vx=0;}}else if(!G.D.soft){q.wet=clamp(q.wet+dt*(on?1/17:-1/9),0,1);if(q.wet>.72&&!q.warn){q.warn=true;done('soggy');}if(q.wet>=1){q.off=3.2;q.warn=false;tone('splash',.4,.9);drops(q.x,q.L+.2,22,1.1);}}
    q.dip=damp(q.dip,on?.07:0,6,dt);const y0=q.y,sink=q.off>0?sstep(3.2,2.0,q.off)*1.6:.20*sstep(.6,1,q.wet)*(1+.2*Math.sin(time*9));q.y=q.L+.44+.03*Math.sin(time*1.5+q.ph)-q.dip-sink;if(on)g.y+=q.y-y0;
    q.r=damp(q.r,-q.vx*.035,3,dt);q.m.position.set(q.x,q.y-.60+q.H/2,0);q.m.rotation.z=q.r+Math.sin(time*1.05+q.ph)*.03;op(q.m,q.off>0?sstep(1.8,3,q.off):1);q.m.scale.x=q.vx<-.2?-1:q.vx>.2?1:q.m.scale.x;
    G.glows.push({x:q.x-q.w*.35*Math.sign(q.m.scale.x||1),y:q.y+.45,k:q.off>0?0:.42,c:0xff8a50,m:1.7,pr:0});if(Math.abs(q.vx)>.7&&rnd()<dt*18)G.drop(q.x-Math.sign(q.vx)*1.1,q.L+.05,-q.vx*.4+rnd(-.4,.4),rnd(.4,1.4),rnd(.4,.9));}};
const boatAim=(id,g,C)=>{for(const q of boats){if(q.off>0)continue;if(id==='lucky')C.push([q.x+(q.on?g.face*.6:0),q.y+.5,q.on?-2.6:-1.3,d=>{q.vx=clamp(q.vx+d*4.6,-6,6);tone('paper',.3,.9);tone('wind',.2,1.2);done('boatwind');}]);}};

// ---- Doorways with steps between the street and the boat tunnels --------------------------------------------------------------------------------------------
for(const s of G.stairs)for(const [me,to,word] of [[s.up,s.down,'Down'],[s.down,s.up,'Up']])hands.push({x:me.x,y:me.y,r:1.0,on:()=>placeIn(me.place),word,go(g){if(!placeIn(to.place)){say('wait');return;}tone('leap',.2,.8);G.trip={k:'go',t:0,to:{x:to.x,y:to.y,face:to.x<me.x?-1:1},then(){done('stairs');}};}});
// ---- The festival drum. She beats it: the lanterns swing, and whatever is made of brass stands still and listens ----------------------------------
const dr=G.drumAt,drum=G.drum={t:9,m:null};hands.push({x:dr.x+.35,y:dr.y,r:.8,on:()=>!!drum.m&&drum.t>.35,word:'Drum',go(g){drum.t=0;drum.n=(drum.n||0)+1;tone('drum',.9,[1,.94,1.06][drum.n%3]);G.shake=Math.max(G.shake||0,.16);G.buzz?.(160,.5,.8);U.uGust.value=Math.max(U.uGust.value,.42);
  for(const l of G.lamps)if(Math.hypot(l.x-dr.x,l.y-dr.y)<22)l.v+=(l.x>dr.x?1:-1)*1.6;for(let i=0;i<14;i++){const a=rnd(-.9,.9);G.soft(dr.x+1+Math.cos(a)*.3,dr.y+1+Math.sin(a)*.6,2.2*Math.cos(a),1.6*Math.sin(a),.10,.6,rnd(.5,.9),.32);}
  G.hark?.(dr.x,dr.y);done('drum');}});
const drumStep=dt=>{if(!drum.m)return;drum.t+=dt;const k=Math.exp(-drum.t*7)*Math.sin(drum.t*46)*.035;drum.m.scale.set(1+k,1-k*.6,1);};
// Until the tunnels are there, nobody falls into them.
G.floaters.push({kind:'wood',at:x=>x>G.well.a-.1&&x<G.well.b+.1&&!(placeIn('tun3')&&placeIn('tun4'))?S:null,span:()=>[G.well.a,G.well.b]});

// ---- The people of Moon Gate. They hold their breath until their lanterns burn again ----------------------------------------------------------------------------
const folk=[];const folkBuild=(p,F)=>{const n=F.g||'',q={...F,a:G.actor('hush'+n,p,2.4),b:G.actor('joyful'+n,p,2.4),k:0};q.a.go('glum');q.b.go('cheer');folk.push(q);};
const folkStep=(dt,time,g)=>{for(const q of folk){const d=Math.abs(q.x-g.x),v=d<20&&Math.abs(q.y-g.y)<14;const up=G.fest(q.x,q.y+1)>.55&&!G.kingNear?.();if(up&&!q.up&&v){tone(['folk-aah','folk-laugh','folk-clap','kids-laugh','folk-murmur'][folk.indexOf(q)%5],.5,1);for(let i=0;i<16;i++)G.spark(q.x+rnd(-2.2,2.2),q.y+rnd(1,2.4),.1,rnd(-1,1),rnd(.8,3),[1.6,1.0,.4],rnd(.6,1.2),-1.2,1);}q.up=up;q.k=damp(q.k,up?1:0,3,dt);
    for(const [a,k] of [[q.a,1-q.k],[q.b,q.k]]){a.m.visible=a.s.visible=v&&k>.03;if(!a.m.visible)continue;a.u.fx.value.set(0,0,0,sstep(.25,.75,k));a.pose(q.x,q.y-.04,1,0,dt,1);a.shade(q.x,q.y,q.y,3.6);}}};
// People who are only a picture still breathe.
const still=[];const personBuild=(n,p,x,y,h,f=1)=>{const t=tx[n],w=h*t.w/t.h,m=prop(n,p,x,y-.03,w,2.39);still.push({m,x,y,h,f,ph:x*1.7});return m;};
const stillStep=(time,g)=>{for(const q of still){if(Math.abs(q.x-g.x)>20||Math.abs(q.y-g.y)>14){q.m.visible=false;continue;}if(q.off?.()){q.m.visible=false;continue;}q.m.visible=true;const b=1+.007*Math.sin(time*1.6+q.ph);q.m.scale.set((2-b)*q.f,b,1);q.m.position.set(q.x,q.y-.03+q.h*b/2,0);q.m.rotation.z=.008*Math.sin(time*.7+q.ph);}};

// ---- Where the five hide. Each is two pictures: with its dragon, and without --------------------------------------------------------------------------------------
const finds=G.finds={};const pairBuild=(k,pl,a,b,at,o={})=>{const y=at.y-(o.sink??.05);finds[k]={k,at,a:prop(a,pl,at.x,y,at.w,o.order||2.34),b:prop(b,pl,at.x+(o.dx||0),y+(o.dy||0),at.w*(o.bw||1),o.order||2.34),v:0,s:0};};
const findStep=(dt,time,g)=>{for(const k in finds){const q=finds[k],p=team(k);p.gone=!!p.post;const in_=p.post&&p.lair;op(q.a,in_?(q.show??1):0);op(q.b,in_?0:(q.show??1));if(!in_)continue;if(Math.abs(q.at.x-g.x)>16||Math.abs(q.at.y-g.y)>14)continue;
    // It wobbles a little while somebody in there giggles.
    q.s=damp(q.s,p.gig<.45&&q.show!==0?1:0,9,dt);const j=k==='pip'?.004:.010;q.a.rotation.z=Math.sin(time*31)*j*q.s;q.a.scale.set(1+q.s*j*Math.sin(time*37),1-q.s*j*Math.sin(time*37),1);const c=q.at,o=q.show??1;if(o<.6)continue;
    if(k==='pip'&&rnd()<dt*5)G.soft(c.x+rnd(-1.3,1.3),c.y+rnd(.7,1.0),rnd(-.1,.1),rnd(.3,.7),.12,.5,rnd(.9,1.6),.20,.1,.1);if(k==='blaze')G.glows.push({x:c.x,y:c.y+.6,k:.75+.15*Math.sin(time*6),c:0xff6a2c,m:3,pr:2});if(k==='frost'&&rnd()<dt*5)G.spark(c.x+rnd(-.5,.5),c.y+rnd(.3,1.4),.1,rnd(-.1,.1),rnd(-.3,.1),[.6,.85,1.3],rnd(.6,1.3),-.1,.6);}
  for(const k in G.lair)if(!finds[k]&&k!=='lucky')team(k).gone=!!team(k).post;};
const lairStep=()=>{for(const p of G.team)if(p.lair&&p.gig<.05&&!p.gigS){p.gigS=true;const d=Math.hypot(p.x-G.girl.x,p.y-G.girl.y);if(d<12&&(finds[p.id]?.show??1)>.5)G.giggle?.(p,clamp(1-d/13,.1,1));}else if(p.gig>.5)p.gigS=false;};

// ---- Wish seeds ----------------------------------------------------------------------------------------------------------
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const seeds=G.seeds=[];let seedN=0,chain=0,chainT=0;
const inPlace=(x,y,p)=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<Math.min(p.x0+(p.w||36),p.own[1]);
const seedsFor=id=>{const p=G.places.find(p=>p.id===id);G.seedSpots.forEach(([x,y],n)=>{if(!inPlace(x,y,p)||seeds.some(s=>s.n===n))return;const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);m.position.set(x,y,.05);h.position.set(x,y,.05);const got=G.story?.seeds.has(n)?1:0;if(got)m.visible=h.visible=false;seeds.push({n,x,y,m,h,ph:x*3.1,got});});};
const stepSeeds=(dt,time,g)=>{chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.45);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    if(Math.abs(s.y-g.y)>15||Math.abs(s.x-g.x)>24)continue;const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!p.post&&!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;G.story.seeds.add(s.n);chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[1.2,1.0,.7],rnd(.3,.8),-.5,1.5);G.hud();if(seedN===G.seedSpots.length)say('seeds');}}};

// ---- Through a door, or back to the last lantern -----------------------------------------------------------------------------------------------------------
G.veil=0;const trip=(dt,g)=>{const t=G.trip;if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);return;}t.t+=dt;g.vx=0;
  if(!t.swap){g.rib=null;if(t.k!=='go'&&t.t<.5){g.vy-=24*dt;g.y+=g.vy*dt*.4;}G.veil=sstep(.0,.42,t.t);const s=t.to||G.check||G.start;if(t.t>.48&&(G.ready(s.x,s.y)||t.t>6)){t.swap=true;t.t=0;G.at(s.x,s.y+.02);if(s.face)g.face=s.face;g.stun=0;g.inv=t.k==='go'?.6:2;g.floating=false;for(const p of G.team)p.away=0;t.then?.();if(t.k==='lost')G.onLost?.(s);}}
  else{G.veil=1-sstep(.05,.45,t.t);if(t.t>.12){G.trip=null;G.unveil=.4;}}};

// ---- The festival comes back in three great waves of light, one for every wind gate ----------------------------------------------------------------------------------
G.eve=0;G.rain=0;const WR=[42,42,46],gateN=G.doneN=()=>G.windGates.filter(w=>was[w.id]).length;
G.waveAll=()=>G.windGates.forEach((w,i)=>{G.waves[i].set(w.x,w.y,was[w.id]?WR[i]:-9,0);});
const waveStep=(dt,g)=>{G.windGates.forEach((w,i)=>{const v=G.waves[i];if(!was[w.id]||G.hushed){v.set(w.x,w.y,-9,0);return;}v.x=w.x;v.y=w.y;if(v.z<0)v.z=0;if(v.z<WR[i]){const z=v.z;v.z=Math.min(WR[i],z+dt*(2.6+z*.22));for(const q of G.lamps){if(q.on||!q.post||q.coming)continue;const d=Math.hypot(q.x-w.x,(q.y-w.y)*1.3)+3.5;if(d<v.z&&d>=z-1&&Math.abs(q.x-g.x)<22)G.light(q);}}});
  U.uEve.value=damp(U.uEve.value,G.eve,1.1,dt);G.rainU.value=damp(G.rainU.value,G.rain,.8,dt);};
// Rain: thin bright strokes in depth that all fall the same way, and splashes where they land. One mesh, drawn by the graphics card.
let rainM=null;const RW=30,RH=17,rainBuild=()=>{const n=G.small?800:1800,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([rnd(0,1),rnd(0,1),i/n,rnd(0,1)],i*4);g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
  rainM=new T.Mesh(g,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uT:U.uT,k:G.rainU,c:{value:new T.Vector2()}},
   vertexShader:`attribute vec4 a;uniform float uT,k;uniform vec2 c;varying float v,o;void main(){float z=mix(-14.,2.6,a.z*a.z),s=1.+.22*(z+9.)/12.,v0=(15.+5.*a.w)*s;vec2 W=vec2(${RW}.,${RH}.)*(1.-z*.035),d=normalize(vec2(-.17,-1.));vec2 p=a.xy*W+d*v0*uT;p=c+(fract((p-c)/W)-.5)*W;float L=(.34+.46*a.w)*s;vec2 q=p-d*L*position.y+vec2(d.y,-d.x)*position.x*(.0062+.0034*a.w)*s;v=position.y;o=k*(.13+.15*a.w)*smoothstep(-15.,-4.,z)*step(a.w*.98,k+.02);gl_Position=projectionMatrix*viewMatrix*vec4(q,z,1.);}`,
   fragmentShader:'varying float v,o;void main(){float e=smoothstep(0.,.16,v)*(1.-v);gl_FragColor=vec4(vec3(.66,.76,.96)*1.1,o*e*1.5);}'}));rainM.frustumCulled=false;rainM.renderOrder=4.55;scene.add(rainM);};
const rainStep=(dt,g)=>{const k=G.rainU.value;G.loopVol.rain=.5*k;if(rainM)rainM.visible=k>.03;if(k<.03||!G.cam)return;if(!rainM)rainBuild();rainM.material.uniforms.c.value.set(G.cam.position.x,G.cam.position.y);const w=G.camW||24;
  for(let i=0;i<Math.floor(dt*90*k+rnd());i++){const x=g.x+rnd(-w/2,w/2),f=G.floor(x,g.y+4,g.y+5);if(f>-50)G.drop(x,f+.04,rnd(-.7,.7),rnd(.5,1.4),rnd(.3,.6));else{const q=G.waters.find(q=>q.L>-9&&x>q.A&&x<q.B);if(q)G.drop(x,q.L+rnd(-1.6,.02),rnd(-.4,.4),rnd(.5,1.2),rnd(.25,.5));}}};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
G.hud=()=>{const e=$('hud');if(!e)return;G.windGates.forEach((w,i)=>{const b=e.querySelector('[data-k='+['one','two','three'][i]+']');if(b)b.className=was[w.id]?'done':'';});seedN=G.story?.seeds.size||0;const b=e.querySelector('b');if(b)b.textContent=seedN+' / '+G.seedSpots.length;};
const PEOPLE={dock:[['folk-old',59.3,.6,1.70,1]]};
G.thingsBuild=async(sc,id)=>{G.scene=scene=sc;await G.elemsBuild(sc,id);const p=G.placeOf(id);if(id==='gate')await G.loadTx(['gems']);
  const L=G.lifts.filter(q=>q.place===id),B=G.boats.filter(q=>q.place===id),F=G.folk.filter(q=>q.place===id),H=PEOPLE[id]||[];
  const need=[...(L.length?['skylift','skylift-lit']:[]),...(B.length?['paperboat']:[]),...F.flatMap(q=>['hush','joyful'].flatMap(k=>['foe-'+k+(q.g||''),'foe-'+k+(q.g||'')+'-m'])),...H.map(h=>h[0])];if(need.length)await G.loadTx(need);
  for(const q of L)liftBuild(p,q);for(const q of B)boatBuild(p,q);for(const q of F)folkBuild(p,q);if(id==='market'){await G.loadTx(['drum4']);drum.m=prop('drum4',p,dr.x,dr.y-.03,dr.w,2.3);}for(const h of H)personBuild(h[0],p,...h.slice(1));
  await G.foesBuild(sc,id);seedsFor(id);G.story?.built(id);bounds(id);G.hud();};
// The world is as wide as what has arrived, in the street and in the tunnels.
const ROW={0:['gate','market','bridge','tea','garden','dock'],'-1':['tun1','tun2','tun3','tun4']},FAR={top:G.bounds.top.x1,topM:G.bounds.top.max,low:G.bounds.low.x1,lowM:G.bounds.low.max};
const bounds=id=>{const have=k=>k===id||!!G.placeOf(k);for(const [r,b,x,m] of [[0,'top',FAR.top,FAR.topM],[-1,'low',FAR.low,FAR.lowM]]){let n=0;while(n<ROW[r].length&&have(ROW[r][n]))n++;const B=G.bounds[b];if(n===ROW[r].length){B.x1=x;B.max=m;}else if(n){const q=G.places.find(q=>q.id===ROW[r][n-1]);B.x1=q.own[1];B.max=B.x1-.6;}}};
G.thingsDrop=id=>{const p=G.places.find(p=>p.id===id);for(let i=seeds.length-1;i>=0;i--)if(inPlace(seeds[i].x,seeds[i].y,p)){scene.remove(seeds[i].m,seeds[i].h);seeds.splice(i,1);}};
// Water answers Splash with a fountain and Frost with a stone of ice to stand on.
const waterAim=(id,g,C)=>{if(id!=='splash'&&id!=='frost')return;const low=g.y<-4.5;for(const w of G.waters){if((w.L<-10)!==low||g.x<w.A-3||g.x>w.B+3||g.y-w.L>7.5)continue;if(w.place!==G.waters.find(q=>q.id===w.id&&g.x>=q.a-3&&g.x<=q.b+3)?.place)continue;const carp=G.works?.carp?.at,over=g.x>w.A&&g.x<w.B;let x=clamp(g.x+g.face*(g.inSea||over&&g.y<w.L+1?.3:1.9),w.A+1.2,w.B-1.2);if(carp&&(Math.abs(x-carp)<1.7||Math.abs(g.x-carp)<2.7))x=carp;
    if(id==='splash')C.push([x,Math.max(w.L+.3,g.y-3),.3,()=>{G.addCol(x,{level:w.L,a:w.A,b:w.B},4.6,G.D.soft?7:5);done('column');}]);
    else C.push([x,Math.max(w.L+.1,g.y-3),.4,()=>{G.addIce('step',x,w.L+.30,{w:2.9,h:1.05,half:1.3,life:12*G.D.ice});tone('frost',.45,1);tone('icebreath',.3,1.1);}]);}};
G.thingAim=(id,g,C)=>{liftAim(id,g,C);boatAim(id,g,C);waterAim(id,g,C);};
// Under water only Splash is at home: one push, and she shoots ahead.
G.thingPress=(p,g)=>{if(g.inSea&&g.dive){if(p.id==='splash'){g.vx+=g.face*7.5;g.vy*=.4;tone('jet',.4,1.1);tone('bubble',.35,.9);for(let i=0;i<20;i++)G.spark(g.x-g.face*rnd(.2,1.2),g.y+rnd(.3,1.3),.1,-g.face*rnd(1,4),rnd(-.4,1),[.75,1.05,1.05],rnd(.4,1),.8,1);}else{tone('bubble',.25,.7);for(let i=0;i<6;i++)G.spark(g.x,g.y+1.2,.1,rnd(-.3,.3),rnd(.8,1.6),[.75,1.05,1.05],rnd(.5,1),1,.6);}return true;}return false;};
// Put things as they were (after a rest, or for a test).
G.thingsSet=s=>{Object.assign(was,s);G.waveAll();for(const q of folk){q.up=G.fest(q.x,q.y+1)>.55;q.k=q.up?1:0;}for(const q of G.lamps)if(q.post&&G.fest(q.x,q.y)>.6)G.light(q);G.hud();};
G.tk={prop,op,puffs,drops,ring,rope,plank,near,placeIn,team,done,say,pairBuild,personBuild,finds,hands,was,still,gateN};
G.thingStep=(dt,time,g)=>{trip(dt,g);if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);G.filmLight.cut.value.set(-999,0,1.6);
  G.elemsStep(dt,time,g);waveStep(dt,g);rainStep(dt,g);if(G.ride?.on){G.ribbonDraw(dt,time,g);return;}
  stepSeeds(dt,time,g);drumStep(dt);liftStep(dt,time,g);boatStep(dt,time,g);folkStep(dt,time,g);stillStep(time,g);findStep(dt,time,g);lairStep();G.foeStep(dt,time,g);G.floodStep(dt,time,g);G.ribbonDraw(dt,time,g);
  const low=g.y<-4.5;U.uIn.value=damp(U.uIn.value,low?.75:0,2,dt);{let d=99;for(const q of folk)if(q.k>.5)d=Math.min(d,Math.hypot(q.x-g.x,(q.y-g.y)*1.5));const v=G.hushed||G.ride?.on?0:clamp(1-(d-2.5)/15,0,1);G.nearSong=v;G.loopVol.singers=.85*v*v;}G.loopVol.waterfall=damp(G.loopVol.waterfall||0,G.here?.def.id==='icehall'?.16:0,2,dt);
  // A gust now and then, stronger the more gates are open.
  if(!low&&rnd()<dt*(.05+.05*gateN()))U.uGust.value=Math.max(U.uGust.value,.10+.08*gateN());};
})(window.W);
