// What every place uses: ropes, doorways, things she does with her hands, the wish seeds, the waves of light, and the water's answers.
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

// ---- Doorways with a winding stair behind them ----------------------------------------------------------------------------------------------------------------
const go=G.goTo=(to,then,word)=>{if(!placeIn(to.place)){say('wait');return false;}tone('leap',.2,.8);G.trip={k:'go',t:0,to:{x:to.x,y:to.y,face:to.face||1},then(){then?.();}};return true;};
for(const s of G.stairs)for(const [me,to,word] of [[s.up,s.down,'Down'],[s.down,s.up,'Up']])hands.push({x:me.x,y:me.y,r:.54,stair:true,on:()=>placeIn(me.place)&&!G.noStairs&&(!s.hide||!!was['door-'+s.id]),word,go(g){go({...to,face:g.face});}});
const finds=G.finds={};
// Somebody in a cage giggles when she is near.
const lairStep=()=>{for(const p of G.team)if(p.lair&&p.gig<.05&&!p.gigS){p.gigS=true;const d=Math.hypot(p.x-G.girl.x,p.y-G.girl.y);if(d<12)G.giggle?.(p,clamp(1-d/13,.1,1));}else if(p.gig>.5)p.gigS=false;};

// ---- Wish seeds ----------------------------------------------------------------------------------------------------------
const GEM=[[.02,.17,.235,.81],[.27,.17,.485,.81],[.52,.17,.735,.81],[.765,.17,.98,.81]];
const gem=(n,s,order=4.6)=>{const g=new T.PlaneGeometry(s,s),uv=g.attributes.uv,b=GEM[n];for(let i=0;i<uv.count;i++)uv.setXY(i,b[0]+(b[2]-b[0])*uv.getX(i),1-(b[3]+(b[1]-b[3])*uv.getY(i)));const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tx.gems,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
const seeds=G.seeds=[];let seedN=0,chain=0,chainT=0;
const inPlace=(x,y,p)=>G.roomAt(x,y)===p.id;
const seedsFor=id=>{const p=G.places.find(p=>p.id===id);G.seedSpots.forEach(([x,y],n)=>{if(!inPlace(x,y,p)||seeds.some(s=>s.n===n))return;const m=gem(3,.72,2.9),h=spr(0xffd890,1.15,.26,2.85);m.material.color.setRGB(1.25,1.08,.72);m.position.set(x,y,.05);h.position.set(x,y,.05);const got=G.story?.seeds.has(n)?1:0;if(got)m.visible=h.visible=false;seeds.push({n,x,y,m,h,ph:x*3.1,got});});};
const stepSeeds=(dt,time,g)=>{chainT-=dt;for(const s of seeds){if(s.got){if(s.got<1){s.got=Math.min(1,s.got+dt/.45);const k=s.got;s.m.position.set(s.x+(g.x-s.x)*k*k,s.y+(g.y+1.2-s.y)*k*k+Math.sin(k*PI)*.5,.1);s.m.scale.setScalar(1-k*.7);s.m.material.opacity=1-k*k;s.h.material.opacity=.3*(1-k);if(k>=1)s.m.visible=s.h.visible=false;}continue;}
    if(Math.abs(s.y-g.y)>15||Math.abs(s.x-g.x)>24)continue;const y=s.y+Math.sin(time*1.1+s.ph)*.09,x=s.x+Math.sin(time*.7+s.ph)*.06;s.m.position.set(x,y,.05);s.m.rotation.z=Math.sin(time*.9+s.ph)*.16;s.h.position.set(x,y,.05);s.h.material.opacity=.30+.08*Math.sin(time*2+s.ph);
    if(G.live&&!G.trip&&(Math.hypot(g.x-x,g.y+.9-y)<1.05||G.team.some(p=>!p.post&&!(p.away>0)&&Math.hypot(p.x-x,p.y-y)<.42))){s.got=.001;G.story.seeds.add(s.n);chain=chainT>0?Math.min(chain+1,7):0;chainT=2.2;tone('star',.30,[1,1.122,1.26,1.335,1.498,1.682,1.888,2][chain]);for(let i=0;i<10;i++)G.spark(x,y,.1,rnd(-1,1),rnd(-.4,1.2),[1.2,1.0,.7],rnd(.3,.8),-.5,1.5);G.hud();if(seedN===G.seedSpots.length)say('seeds');}}};

// ---- Through a door, or back to the last lantern -----------------------------------------------------------------------------------------------------------
G.veil=0;const trip=(dt,g)=>{const t=G.trip;if(t?.k==='tour')return;if(!t){G.tripWait=Math.max(0,(G.tripWait||0)-dt);return;}t.t+=dt;g.vx=0;
  if(!t.swap){g.rib=null;if(t.k!=='go'&&t.k!=='fall'&&t.t<.5){g.vy-=24*dt;g.y+=g.vy*dt*.4;}G.veil=sstep(.0,.42,t.t);const s=t.to||G.check||G.start;if(t.t>.48&&(G.ready(s.x,s.y)||t.t>6)){t.swap=true;t.t=0;G.at(s.x,s.y+.02);if(s.face)g.face=s.face;g.stun=0;g.inv=t.k==='go'?.6:2;g.floating=false;for(const p of G.team)p.away=0;t.then?.();if(t.k==='lost')G.onLost?.(s);}}
  else{G.veil=1-sstep(.05,.45,t.t);if(t.t>.12){G.trip=null;G.unveil=.4;}}};

// ---- Waves of light: one from each island that is free, one from the middle of the wheel, one from the pit ----------------------------------------------------
G.eve=0;G.rain=0;const FIX=G.FIX=['c-vale','c-snow','c-silver','c-moon'],gateN=G.doneN=()=>FIX.filter(k=>was[k]).length;
const WAVE=[['vale',42,()=>was['c-vale']],['snow',40,()=>was['c-snow']],['silver',52,()=>was['c-silver']],['moon',46,()=>was['c-moon']],['hub',20,()=>was['g-gold']],['pit',22,()=>was.wheel]];
const waveTo=i=>{const [n,r,f]=WAVE[i];return [...G.corner[n],f()?r:-9];};
G.waveAll=()=>{for(let i=0;i<6;i++){const [x,y,r]=waveTo(i);G.waves[i].set(x,y,G.hushed?-9:r,0);}};
const waveStep=(dt,g)=>{for(let i=0;i<6;i++){const v=G.waves[i],[x,y,R]=waveTo(i);v.x=x;v.y=y;if(G.hushed||R<0){v.z=v.z>-9?Math.max(-9,v.z-dt*16):-9;continue;}if(v.z<0)v.z=0;if(v.z<R){const z=v.z;v.z=Math.min(R,z+dt*(2.6+z*.22));for(const q of G.lamps){if(q.on||!q.post||q.coming)continue;const d=Math.hypot(q.x-x,(q.y-y)*1.3)+3.5;if(d<v.z&&d>=z-1&&Math.abs(q.x-g.x)<22)G.light(q);}}}
  U.uEve.value=damp(U.uEve.value,G.eve,1.1,dt);G.rainU.value=0;};

// ---- Building: each place brings its own things ------------------------------------------------------------------------------------------
G.hud=()=>{const e=$('hud');if(!e)return;for(const k of FIX){const b=e.querySelector('[data-k='+k+']');if(b)b.className=was[k]?'done':'';}e.classList.toggle('isles',!!was['g-gold']);seedN=G.story?.seeds.size||0;const b=e.querySelector('b');if(b)b.textContent=seedN+' / '+G.seedSpots.length;};
const builders=G.builders=[];                                         // each part of the house adds its own: (place, id) => promise
G.thingsBuild=async(sc,id)=>{G.scene=scene=sc;await G.elemsBuild(sc,id);const p=G.placeOf(id);if(id===G.places[0].id)await G.loadTx(['gems']);for(const f of builders)await f(p,id,sc);if(G.decor[id]){await G.loadTx(G.decor[id].map(d=>d[0]));for(const [n,x,y,w,o,flip] of G.decor[id]){const m=prop(n,p,x,y,w,o,{win:[-999,999,-99,99]});if(flip)m.scale.x=-1;}}await G.foesBuild(sc,id);seedsFor(id);G.story?.built(id);G.hud();};
G.thingsDrop=id=>{const p=G.places.find(p=>p.id===id);for(let i=seeds.length-1;i>=0;i--)if(inPlace(seeds[i].x,seeds[i].y,p)){scene.remove(seeds[i].m,seeds[i].h);seeds.splice(i,1);}};
// Water answers Splash with a fountain and Frost with a stone of ice to stand on.
const waterAim=(id,g,C)=>{if(id!=='splash'&&id!=='frost')return;for(const w of G.waters){if(w.L<=w.lo||g.x<w.A-3||g.x>w.B+3||g.y-w.L>7.5||g.y<w.lo-1.5)continue;if(w.place!==G.waters.find(q=>q.id===w.id&&g.x>=q.a-3&&g.x<=q.b+3)?.place)continue;const over=g.x>w.A&&g.x<w.B,x=clamp(g.x+g.face*(g.inSea||over&&g.y<w.L+1?.3:1.9),w.A+1.2,w.B-1.2);
    if(id==='splash')C.push([x,Math.max(w.L+.3,g.y-3),.3,()=>{G.addCol(x,{level:w.L,a:w.A,b:w.B},4.6,G.D.soft?7:5);done('column');}]);
    else C.push([x,Math.max(w.L+.1,g.y-3),.4,()=>{G.addIce('step',x,w.L+.30,{w:2.9,h:1.05,half:1.3,life:12*G.D.ice});tone('frost',.45,1);tone('icebreath',.3,1.1);}]);}};
G.thingAim=waterAim;
// Under water only Splash is at home: one push, and she shoots ahead.
G.thingPress=(p,g)=>{if(g.inSea&&g.dive){if(p.id==='splash'){g.vx+=g.face*7.5;g.vy*=.4;tone('jet',.4,1.1);tone('bubble',.35,.9);for(let i=0;i<20;i++)G.spark(g.x-g.face*rnd(.2,1.2),g.y+rnd(.3,1.3),.1,-g.face*rnd(1,4),rnd(-.4,1),[.75,1.05,1.05],rnd(.4,1),.8,1);}else{tone('bubble',.25,.7);for(let i=0;i<6;i++)G.spark(g.x,g.y+1.2,.1,rnd(-.3,.3),rnd(.8,1.6),[.75,1.05,1.05],rnd(.5,1),1,.6);}return true;}return false;};
// Put things as they were (after a rest, or for a test).
const setters=G.setters=[];G.hints=[];G.wants=[];G.aims={};G.links=[];G.thingsSet=s=>{for(const k in was)delete was[k];Object.assign(was,s);for(const f of setters)f();G.waveAll();for(const q of G.lamps)if(q.post&&G.fest(q.x,q.y)>.6)G.light(q);G.hud();};
G.tk={prop,op,puffs,drops,ring,rope,plank,near,placeIn,team,done,say,finds,hands,was,gateN,go};
const steppers=G.steppers=[];
builders.push(async(pl,id,sc)=>{for(const f of (G.rooms_||{})[id]||[])await f(pl,sc);});
G.thingStep=(dt,time,g)=>{if(G.skip.t>0)G.skip.t-=dt;
  // Outside, whoever misses an islet falls into the clouds, and is back where she stood.
  if(!G.trip&&G.live&&!G.ride?.on&&G.abyss(g.x,g.y)){G.trip={k:'fall',t:0,to:G.safe||G.check};tone('swoop',.3,1.3);}
  trip(dt,g);if(G.unveil>0&&!G.trip){G.unveil-=dt;G.veil=Math.max(0,G.unveil/.8-.1);}else if(!G.trip&&G.veil>0)G.veil=Math.max(0,G.veil-2.2*dt);G.filmLight.cut.value.set(-999,0,1.6);
  for(const k in G.loopVol)if(k!=='basinfill')G.loopVol[k]=0;if(G.part(g.y,g.x)===3)G.loopVol.cellarbed=.5;G.elemsStep(dt,time,g);waveStep(dt,g);if(G.ride?.on){G.ribbonDraw(dt,time,g);return;}
  stepSeeds(dt,time,g);for(const f of steppers)f(dt,time,g);lairStep();G.foeStep(dt,time,g);G.floodStep(dt,time,g);G.ribbonDraw(dt,time,g);
  const low=g.y<-4.5;U.uIn.value=damp(U.uIn.value,low?G.part(g.y,g.x)===3?(was.wheel?.30:.52):.60:0,2,dt);G.nearSong=0;
  // A draught now and then, and wind on the islands.
  const out=!G.inside(g.x,g.y);if(rnd()<dt*(out?.22:.05))U.uGust.value=Math.max(U.uGust.value,out?.24:.10);};
})(window.W);
