// The story of Chapter Four: what happens when, the films between, what is said, what is remembered, and the menus.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),K=G.K,TOP=G.TOP,body=document.body.classList;
const [PIP,FROST,BLAZE,SPLASH,LUCKY]=G.team,ID={pip:PIP,frost:FROST,blaze:BLAZE,splash:SPLASH,lucky:LUCKY},was=G.was,X=G.works,GATES=['roofs','attic','tunnels'],TOP5=()=>Object.values(ID).filter(p=>!p.post).length;
const S=G.story={ph:'title',t:0,seeds:new Set(),quiet:0,films:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){let no=false;try{localStorage.setItem(k,JSON.stringify(v));}catch{no=true;}const e=document.querySelector('#pause .nosave');if(e)e.hidden=!no;},del(k){try{localStorage.removeItem(k);}catch{}}};
const WHO=G.players,SAVE=WHO.key('starfall-ch4'),SET=WHO.set,opt=WHO.opt(4);G.mode=G.MODES[opt.mode]?opt.mode:'gentle';
const setOpt=()=>{G.mode=opt.mode;G.volM=opt.music;G.volS=opt.sound;store.set(SET,opt);};setOpt();
G.tally=Object.assign(G.tally||{},{hits:0,falls:0,lost:0,t:0});
// ---- What she still has to do, kept between visits -------------------------------------------------------------------------
const save=()=>{if(S.free||S.test||/^(title|intro)$/.test(S.ph))return;store.set(SAVE,{v:1,ph:S.ph==='end'?'dock':S.ph,found:Object.keys(ID).filter(k=>!ID[k].post),was:{...was},at:G.check?[G.check.x,G.check.y]:null,seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep();};const keep=end=>{const d=store.get(SAVE);if(d)WHO.keep(4,d,end);};S.save=save;
const has=()=>{const d=store.get(SAVE);return d&&d.v===1&&d.ph?d:null;};

// ---- The friends -------------------------------------------------------------------------------------------------------------
const send=(p,to,lair)=>{p.post=to;p.lair=!!lair;p.away=0;p.act=null;p.trick=0;p.tag=0;if(lair){[p.x,p.y]=to;p.vx=p.vy=0;}G.pickHud();};
const join=(p,quiet)=>{if(!p.post)return;p.post=null;p.lair=false;p.gone=false;p.order=0;p.call=1;body.remove('alone');if(quiet)return;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.335,1.122,1.26,1.498][p.i]);tone('bubble',.25,1.4);G.pickHud();const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
K.off=true;G.who=4;body.add('alone');for(const k in ID){const p=ID[k];p.post=[...G.lair[k]];p.lair=true;[p.x,p.y]=p.post;}

// ---- Loading: the parts of the town come in while she plays, each a little before she can get there. ----------------------------
let chain=Promise.resolve();const got=id=>!!G.placeOf(id)&&S.have.has(id);S.have=new Set([G.places[0].id,G.places[1].id]);
const bring=ids=>{for(const id of ids)chain=chain.then(async()=>{if(S.have.has(id))return;if(await G.bring(id))S.have.add(id);else setTimeout(()=>bring([id]),5000);});return chain;};
S.rest=()=>{const d=has(),ph=d?.ph;
  // A new adventure opens with a film, so that comes in before the far places do.
  if(!d&&!S.free&&S.films)chain=chain.then(()=>Promise.race([fetchFilm('open'),wait(25000)])).catch(()=>{});
  const L=G.places.map(p=>p.id),n=d?needs(d):[];bring([...n,...L.filter(k=>!n.includes(k))]);chain.then(()=>{S.all=true;return G.rideBuild?.(G.scene);}).catch(()=>{});films(d&&!S.free?ph:'');};
// A phone holds only the films that are near; a computer fetches them all, one after the other.
const NEXT=[['open','lucky'],['pip','blaze','frost','splash'],['light','fall','old']];let reel=Promise.resolve();
const films=ph=>{const i=ph==='quest'?(G.doneN()>1&&TOP5()>3?2:1):/^(flight|dock|done)$/.test(ph)?2:0;for(const n of NEXT[i])reel=reel.then(()=>fetchFilm(n)).catch(()=>{});};
S.built=()=>{};

// ---- Films ---------------------------------------------------------------------------------------------------------------------
const cineE=$('cine'),vid=cineE?.querySelector('video'),capE=$('cap'),skipE=$('skip'),pre={};
const have={},fetchFilm=n=>{const c=G.CINE?.[n];if(!c||pre[n])return pre[n];const p=pre[n]=G.raw(c.f).then(b=>have[n]=URL.createObjectURL(new Blob([b],{type:'video/mp4'})));p.catch(()=>{if(pre[n]===p)delete pre[n];});return p;};
// How many seconds of the running film have already arrived, and whether all of it has.
const ahead=()=>{const b=vid.buffered,t=vid.currentTime;let e=t;for(let i=0;i<b.length;i++)if(b.start(i)<=t+.3&&b.end(i)>e)e=b.end(i);return e>=(vid.duration||1e9)-.4?99:e-t;};
let now=null;const wait=ms=>new Promise(r=>setTimeout(r,ms));
// n: which film. then: what has changed when it is over; it happens while the picture is still dark.
const cine=S.cine=async(n,then)=>{if(now)return;const c=G.CINE?.[n];S.seen=S.seen||[];S.seen.push(n);if(!c||!vid||!S.films){then?.();return;}
  const me=now={n,skip:false},caps=WHO.caps(c.cap);G.lock=true;body.add('film');cineE.classList.remove('up');void cineE.offsetWidth;cineE.classList.add('dark');G.quiet?.(true);await wait(420);G.hold=true;
  // A film that is here plays from memory. One that is not runs while it arrives, and the pictures of far places wait for it.
  let url=have[n];if(!url&&pre[n]&&G.part?.(c.f)>.8)url=await Promise.race([pre[n].catch(()=>null),wait(1600)])||null;const flow=!url;if(flow){G.drop?.(c.f);delete pre[n];url=(G.AT?.[c.f]||'art/')+c.f+'?now';G.load?.hold(true);}
  if(url&&!me.skip){vid.src=url;vid.volume=clamp(opt.sound,0,1);vid.muted=!opt.sound;
    // Pressing skip must work even while the first pictures are still on their way.
    const roll=()=>Promise.race([vid.play(),(async()=>{while(!me.skip)await wait(100);})()]),slow=setTimeout(()=>{if(now===me&&!cineE.classList.contains('up')){capE.innerHTML='One moment…';capE.classList.add('on');}},1400);
    try{await roll();}catch{vid.muted=true;try{await roll();}catch{me.skip=true;}}clearTimeout(slow);capE.classList.remove('on');capE.dataset.w='';
    cineE.classList.add('up');let stuck=0,last=-1,dead=0,far=0;while(!me.skip&&!vid.ended){if(me.rest){await wait(80);continue;}if(flow){const q=ahead();if(q>14)G.load?.hold(false);else if(q<5)G.load?.hold(true);}const t=vid.currentTime,left=vid.duration-t;if(left<.34)vid.volume=clamp(opt.sound,0,1)*clamp(left/.34,0,1);const l=caps?.find(q=>t>=q[0]&&t<q[1]);if(flow&&vid.error&&!(dead++%45)){vid.src=url+dead;vid.currentTime=Math.max(0,far);vid.play().catch(()=>{});}if(t>0)far=t;const w=dead>45||stuck>150?'The connection stopped. Waiting…':stuck>14||dead?'One moment…':l?l[2]:'';if(capE.dataset.w!==w){capE.dataset.w=w;if(w)capE.innerHTML=w;capE.classList.toggle('on',!!w);}stuck=t===last&&!vid.paused&&!document.hidden?stuck+1:0;last=t;if(vid.paused&&!vid.ended&&!document.hidden)vid.play().catch(()=>{});if(stuck+dead>(flow?1400:90))break;await wait(66);}}
  if(me.skip)WHO.hush(vid);cineE.classList.remove('up');capE.classList.remove('on');capE.dataset.w='';skipE.classList.remove('sure');await wait(me.skip?260:320);vid.pause();vid.removeAttribute('src');vid.load();if(have[n]){URL.revokeObjectURL(have[n]);delete have[n];delete pre[n];}G.load?.hold(false);
  now=null;G.hold=false;G.lock=false;G.hush=false;then?.();if(now)return;G.quiet?.(false);await wait(60);if(now)return;cineE.classList.remove('dark');body.remove('film');};
const skip=S.skip=sure=>{if(!now)return;if(sure||skipE.classList.contains('sure'))now.skip=true;else{skipE.classList.add('sure');clearTimeout(skip.t);skip.t=setTimeout(()=>skipE.classList.remove('sure'),2600);}};
// A film can wait, too.
const rest=S.filmRest=(on,out)=>{if(!now||!vid||on===!!now.rest||on&&(now.skip||!cineE.classList.contains('up')))return;now.rest=on;if(on){vid.pause();menu('filmrest');}else{menu(null);document.activeElement?.blur?.();if(out)now.skip=true;else vid.play().catch(()=>{});}};
skipE?.addEventListener('click',e=>{e.stopPropagation();skip(true);});cineE?.addEventListener('pointerdown',()=>skip(false));
// ---- Scenes ---------------------------------------------------------------------------------------------------------------------------
const go=(ph,o)=>{S.ph=ph;S.t=0;S.k=0;S.quiet=0;ENTER[ph]?.(o);save();if(G.small&&ph==='quest')films(ph);};S.go=go;
const put=(x,y,f=1)=>{G.at(x,y+.02);G.girl.face=f;G.girl.ground=true;G.girl.y=y;G.check={x,y};};
const LEFT=G.bounds.top.min;
// Nobody beside her, and nobody to call.
const allGone=()=>{for(const k in ID){send(ID[k],[0,-60],false);ID[k].gone=true;[ID[k].x,ID[k].y]=[0,-60];}body.add('alone');G.pickHud();};
const ENTER={
 start(){G.live=true;G.lock=false;put(G.start.x,G.start.y,1);G.after(1.6,()=>S.ph==='start'&&say('start'));},
 quest(first){G.live=true;if(first){say('found-lucky');S.tell=9.8;}},
 // Over the roofs on Lucky's back.
 flight(){G.live=true;G.trip=null;G.focus=null;G.eve=1;U.uEve.value=1;const f=async()=>{await G.rideBuild(G.scene);if(S.ph==='flight')G.ride.start();G.rainSky?.();};f();},
 // The dock, in the rain. The town is dark again, and nobody sits on her shoulder.
 dock(){G.ride.stop?.();G.live=true;G.trip=null;G.focus=null;allGone();G.hushed=true;G.eve=0;U.uEve.value=0;G.rain=1;G.rainU.value=1;G.rainSky?.();for(const q of G.lamps)if(q.post){q.on=q.coming=false;}G.foesHome?.();G.foesOff=true;G.bounds.top.min=54.2;put(72.6,.6,-1);G.unveil=.8;S.slow=1;},
 end(){G.live=false;cine('old',finish);},
 free(){S.free=true;G.live=true;G.hushed=false;G.foesHome?.();G.foesOff=true;G.eve=1;G.rain=0;G.bounds.top.min=LEFT;body.remove('alone');S.t=0;G.after(1.5,()=>say('free'));}};
S.did=k=>{S.quiet=0;
  if(k==='tickle'){G.after(.7,()=>{if(LUCKY.post&&!now){G.girl.vx=0;cine('lucky',()=>{join(LUCKY);G.who=0;G.choose(4,true);G.chose=false;go('quest',true);});}});return;}
  if(k==='windy')S.windy=true;
  if(k==='paper'){say(X.paper.tries%2?'paper':'paper2');return;}
  if(/^gate-/.test(k)){G.cheer=5;G.after(2.6,()=>say(k));if(k==='gate-1')G.loadKing?.();if(k==='gate-2'){S.kingT=16;G.after(4.2,()=>{S.humT=13;});G.after(6,()=>G.sfx('choir',.8));films('quest');G.rideBuild?.(G.scene);}save();return;}
  if(LINE[k]||SAY[k])say(k);
  if(/^(shut|stove|valve)$/.test(k))save();};
const finish=()=>{S.done=true;const t=store.get(SAVE)||{};store.set(SAVE,{...t,ph:'done',seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep(true);G.hold=true;G.finished=true;fillCard();menu('card');};
const fillCard=()=>{const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>{const e=document.querySelector('#card [data-n='+n+']');if(e)e.textContent=v;};set('time',m+':'+s);set('seeds',S.seeds.size+' of '+G.seedSpots.length);set('hits',q.hits+q.lost);};
// Everything as it was when she last rested.
const placeFor=([x,y])=>G.places.find(p=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<p.own[1])?.id;
const needs=d=>d.ph==='flight'?['moon','dock']:d.ph==='dock'?['dock','quay']:d.ph==='quest'&&d.at?[placeFor(d.at)]:[];
const there=d=>needs(d).every(got);
const restore=d=>{S.seeds=new Set(d.seeds||[]);for(const s of G.seeds)if(S.seeds.has(s.n)){s.got=1;s.m.visible=s.h.visible=false;}Object.assign(G.tally,d.tally||{});
  if(d.ph==='start'){go('start');return;}
  const all=/^(flight|dock|done|free)$/.test(d.ph);for(const k in ID)if(all||d.found?.includes(k))join(ID[k],true);
  G.thingsSet(all?{roofs:1,attic:1,tunnels:1,shut:1,stove:1,valve:1}:{...d.was});
  G.pickHud();G.hud();let i=4;if(LUCKY.post)i=Math.max(0,Object.values(ID).findIndex(p=>!p.post));G.who=-1;G.who=i;G.pickHud();
  if(d.ph==='flight'||d.ph==='dock'){if(d.ph==='flight')put(5,25.24);go(d.ph);return;}if(all){put(G.start.x,G.start.y);go('free');return;}
  const a=d.at||[-76,TOP];put(a[0],a[1],1);go('quest');};S.restore=restore;

// ---- Every moment -----------------------------------------------------------------------------------------------------------------------
const FILM={pip:'pip',frost:'frost',blaze:'blaze',splash:'splash'},OPEN={pip:()=>was.shut&&(X.shut.k||0)>.9,blaze:()=>was.stove,splash:()=>was.valve,frost:()=>true};
// Where the sky is open behind her, so that one sees all of him: the bridge, the quay, the dock, the roofs.
const SKY=[[-104,-85,0,30],[-42,-13,-3,8.6],[52,83,-1,13],[-72,-60.5,9.4,14.8],[-49.6,-41.6,9.4,17],[-72,-13,19.5,34],[9,24,9,34],[24,53,9,34],[-12.4,23,20.8,34]],sky=g=>SKY.some(([a,b,l,h])=>g.x>a&&g.x<b&&g.y>l&&g.y<h);
const by=(k,g,r)=>Math.hypot(g.x-G.lair[k][0],(g.y+.9-G.lair[k][1])*.8)<r;
const STEP={
 title(){G.focus={x:-90.5,y:6.9,vh:14.2,t:.5};},intro(){},start(){},
 quest(dt,g){S.humT=Math.max(0,(S.humT||0)-dt);if(S.tell>0&&(S.tell-=dt)<=0)say('gates');S.wary=Math.max(0,(S.wary||0)-dt);
   // His shadow, far off: no danger, but everybody holds their breath.
   if(S.kingT>0&&g.y>-4.5&&!G.trip&&!now&&!(X.peek.t>0)&&(S.kingT-=dt)<=0){S.kingW=(S.kingW||0)+dt;if(sayT>0||!G.kingHere||!sky(g)&&S.kingW<1.2){S.kingT=.5;G.loadKing?.();}else{G.callKing(g.x,'first',5.6);G.after(1.2,()=>say('king'));}}
   if(G.trip||now||!G.live||g.rib||!(g.ground||g.air<.1)||X.peek.t>0)return;
   for(const [k,r] of [['pip',2.3],['blaze',2.1],['splash',1.9],['frost',1.7]])if(ID[k].post&&OPEN[k]()&&by(k,g,r)){
     // Two dragons under the owl's eye are one too many, even when one of them is made of ice.
     if(k==='frost'&&X.iceWatched()){if(S.wary>0)return;S.wary=3;G.cowlAlarm(G.cowls().find(f=>f.post==='ice'));g.vx=6;g.vy=5;g.ground=false;g.stun=.35;G.after(2.6,()=>say('icetwo'));return;}
     found(k,g);return;}
   if(G.doneN()===3&&Math.abs(g.x-G.moonAt.x)<3.6&&g.y>24.6&&g.ground){if(TOP5()===5){g.vx=0;cine('light',()=>go('flight'));}else say('notall');}},
 flight(dt,g){if(G.ride.over&&!now){G.ride.over=false;cine('fall',()=>go('dock'));}},
 dock(dt,g){if(S.t>3.2&&!S.quietSaid){S.quietSaid=true;say('quiet');}if(!now&&g.ground&&Math.abs(g.x-59.3)<2.6){g.vx=0;go('end');}},
 end(){},free(){}};
const found=(k,g)=>{g.vx=0;const p=ID[k];if(!p.post||now)return;cine(FILM[k],()=>{join(p);say(TOP5()===5?'all-five':'found-'+k);if(TOP5()===5)S.tellF='found-'+k;films('quest');save();});};
G.onLost=()=>{};

// ---- Lines ---------------------------------------------------------------------------------------------------------------------------------------
const touch=(a,b,c)=>()=>body.contains('touch')?a:body.contains('pad')?b:c;
const SAY={wait:'The next part is still loading. One moment.',seeds:'We found every single wish seed!',free:'The whole town is awake tonight. Go wherever you like.',coal:'Ow! Hot, hot, hot!',
 owl:'The king’s brass owl! Stay out of its light, or it dives.',bubfoe:'The owl is stuck in a bubble!',iceowl:'Its gears are frozen!',hotowl:'Too hot! It flies off to cool down.',wetowl:'Water in its eyes! It can’t see her.',
 heron:'The brass heron pecks at every light. Watch its beak!',heronpop:'Peck! It can’t leave a bubble alone.',iceheron:'Frozen on one leg.',hotheron:'Hot feet! Off it goes.',wetheron:'Water in the works. It can hardly walk.',
 icecowl:'Frozen. It can’t count now.',hotcowl:'That made it angry.',wetcowl:'Its glasses are all wet!',spincowl:'Round and round. Now it looks the other way.',
 icemoth:'Too cold to flap.',blowmoth:'Off they flutter. They will be back.',moths:'Dusk moths! They sit on the light until it goes out.',
 'hit-dragons':'Oh no, what a fright! Come back soon, little one.','lost-dragons':'Back at the last lantern. And everybody is here again.',last:'They have all fled! Quick, hurry!',rest:'That dragon needs a breath first.',
 shield:'A bubble round the flame, like a glass.',lift:'Up it goes!',soggy:'The paper is getting soft. Jump!',boatwind:'',column:'',
 dive:touch('Pull the stick down to dive. Jump to leap out of the water.','Stick down to dive. A to leap out of the water.','↓ to dive. Space to leap out of the water.')};
// These are said aloud. Where several could say it, whoever is there does, the first in the list before the others. A line without a name is Lorelei's.
const LINE={
 start:'I’m in. Now, where would a long green dragon hide?',h_owl:'Good evening, owl. Only me. Just one.',h_paper:'Five paper dragons. And one of them is breathing.',paper:'Nope. That one really is paper.',paper2:'Hee hee? Paper doesn’t giggle.',
 'found-lucky':'One friend found, four to go. And nobody look like a dragon!',gates:'Three wind gates keep the wind out of the town. If we open them all, it can carry the lanterns up.',
 'see-owl':'When it looks up, stand still! Then we’re only lanterns.',two:'It counted two! Hide!',king:'Shh! Nobody move.',
 h_shut:'The bun kitchen is shut. And that red rope goes all the way up into the clouds.',h_wheel:'A wheel that waits for the wind. Lucky, that’s you!',shutter:'Listen! Something is rolling open, down in the market.',h_buns:'Mmm, buns. Wait. Since when are buns pink?',
 h_stove:'Somebody is snoring in that stove. You can’t wake Blaze with a whisper.',h_flue:'The tea house chimney. It goes straight down to the stove.',stove:'Whoosh! Good morning, Blaze!',
 h_statue:'What a good statue. It isn’t even breathing. Oh no. It isn’t even breathing!',h_valve:'Somebody turned the water off down here. That pipe goes up to the garden fountain!',valve:'There! Now the fountain has real water again. And somebody can stop pretending.',
 h_ice:'Not while the owl is looking. Frost has to stay ice until it counts its beads.',icetwo:'That makes two. We have to wait until it looks away.',
 h_lamps:'Two lamps with no glass. In this wind no flame lasts long.',windy:{pip:'Out again! It needs something round to live in. I know somebody who makes round.',lor:'Out again. The flame needs something around it. Something round.'},oneglass:'It’s holding! Now the other one.',
 h_bowl:'A fire bowl behind a paper wall. Whoever stands there gets a giant shadow.',bowllit:'Now, who has the longest shadow?',smallshadow:{pip:'That’s me! I look adorable. That’s the problem, isn’t it?',lor:'Aww. Sweet. But owls don’t run away from sweet. We need somebody long.'},smallshadow2:'Aww. Sweet. But owls don’t run away from sweet. We need somebody long.',hotbowl:'Ow, ow, hot!',shadow:'Look at that! Even I’m a little bit scared.',
 h_carp:'A brass fish on a chain. I think it wants to hang up there, by the gate.',bob:{spl:'Dude, it won’t sit still. Somebody should, like, freeze my fountain.',lor:'It bobs up and down. If only the water would hold still.'},
 'gate-1':'One is open! Look, the lanterns are waking up!',"gate-2":{spl:'That’s two, dude. Feel that breeze?',lor:'That’s two! Listen. Somebody is humming.'},'gate-3':'All three! Now up to the Moon Gate, everybody!',notall:'We can’t start without everybody. We promised.',
 'found-pip':{pip:'Do I still smell like dumpling? Be honest.'},'found-blaze':'You can sleep on my arm, Blaze. But first we need you.','found-splash':{spl:'I held that breath for, like, an hour, dude. New record.'},'found-frost':{fro:'Standing still is easy. Everybody told me I was beautiful.'},
 'all-five':'That’s all of us. Now, quick, before anybody counts!',
 h_lift:'A lantern as big as a cottage. It only needs a flame, and it will carry us.',liftlit:'Quick, jump on the board!',smother:{pip:'The moths sat on it! Rude.',lor:'The moths put it out. Somebody has to chase them off.'},
 boat:{spl:'A paper boat. Dude. Who’s the captain?',lor:'It floats! A little wind, and off we go.'},stairs:{spl:'Down where the boats go. My kind of street.',lor:'Steps, right under the street.'},h_moon:'There it is. The Moon Gate.',
 quiet:'It’s so quiet.',
 fly_go:'Hold on tight, everybody!',fly_again:'Once more, Lucky! Mind the lanterns on your back!',fly_rings:'Through the rings! Every ring wakes a street!',fly_blaze:'Blaze, light the carp!',fly_splash:{spl:'Awning’s on fire! I got this, dude!'},fly_pip:{pip:'My turn! Big bubble!'},fly_frost:{fro:'Leave the drums to me.'},fly_moths:'Moths! Blow, Lucky!',fly_duck:'Duck!',fly_hit:'Ouch! Sorry! Sorry!',fly_sing:'They’re singing! The whole town is singing!',fly_far:{pip:'Do you think somebody can see us? Somebody far away?'}};
S.table=LINE;const PIPS=LINE;
// Who says it now, what, and which recording that is.
const voiceOf=k=>{const m=MORE[k];if(m){const d={luc:LUCKY,fro:FROST}[m[0]];return d.post||d.away>0?null:[m[0],m[1],k];}const l=LINE[k];if(!l)return null;if(typeof l==='string')return ['lor',l,k];const P={pip:PIP,spl:SPLASH,fro:FROST};for(const w in l)if(w==='lor'||!P[w].post)return [w,l[w],k+(w==='lor'?'':'_'+w)];return null;};
const TOLD=new Set(['hit-dragons', 'lost-dragons', 'last', 'seeds', 'owl', 'rest', 'dive', 'heron', 'moths']);const MORE={'lk_paper':['luc','I was being paper. It is very restful.'],'lk_hold':['luc','Hold on to me. Here we go.'],'lk_tail':['luc','Once more. I will mind my tail.']},AFTER={'found-lucky':'lk_paper','fly_go':'lk_hold','fly_again':'lk_tail'};let sayT=0;S.said=d=>{if(sayT>0)sayT=Math.max(sayT,d+.3);};const ONCE=/^(owl|bubfoe|iceowl|hotowl|wetowl|heron|iceheron|hotheron|wetheron|heronpop|icecowl|hotcowl|wetcowl|spincowl|icemoth|blowmoth|hit-dragons|h_|see-|smother|moths|lift|liftlit|boat|soggy|stairs|shield|oneglass|smallshadow|bowllit|bob|rest|king|notall)/,once={};
const say=G.say=k=>{const e=$('say'),v=voiceOf(k);if((LINE[k]||MORE[k])&&!v)return;const w=v?v[1]:typeof SAY[k]==='function'?SAY[k]():SAY[k];if(!e||!w||S.ph==='title'||now)return;if(!v&&k!=='wait'&&sayT>.8&&LINE[S.saidNow])return;if(ONCE.test(k)){if(once[k]&&G.time()-once[k]<(k[1]==='_'?55:k==='notall'?14:9999))return;once[k]=G.time()||1;}
  e.textContent=w;for(const c of ['luc','gol','pip','spl','lor','fro'])e.classList.toggle(c,(v?.[0]||(TOLD.has(k)?'lor':''))===c);e.classList.add('on');body.add('saying');sayT=Math.max(G.ride?.on?2.6:4.2,w.length*(G.ride?.on?.055:.075));S.saidNow=k;(S.log=S.log||[]).push(k);if(v)G.voice?.(v[2]);else if(TOLD.has(k))G.voice?.(k);};S.lines=[...Object.keys(LINE),...Object.keys(MORE)];

// ---- Where to go next: shown only when nothing has happened for a while ----------------------------------------------------------------------------
const goals=()=>{const g=G.girl,h=k=>!ID[k].post,L=[];if(S.ph==='start')return [[-75.1,TOP]];if(S.ph==='dock')return [[59.3,.6]];if(S.ph!=='quest')return L;if(G.doneN()===3&&TOP5()===5)return [[G.moonAt.x,25.24]];
  if(PIP.post)L.push(was.shut?[-49.2,2.76]:[-82.9,27.0]);if(BLAZE.post)L.push(was.stove?[-1.0,TOP]:[-1.0,13.55]);if(SPLASH.post)L.push(was.valve?[37.3,.55]:[39.6,-9.22]);if(FROST.post)L.push([38.4,22.48]);
  if(h('blaze')&&h('pip')&&!was.roofs)L.push([-54.6,15.52]);if(h('blaze')&&!was.attic)L.push([-20.4,12.06]);if(h('splash')&&h('frost')&&!was.tunnels)L.push([37.8,-9.22]);return L;};S.goals=goals;
let wayT=0,wayQ=null;const goal=S.goal=()=>{let b=null;const h={lucky:!LUCKY.post,fire:!BLAZE.post};for(const [x,y] of goals()){const r=G.wayTo(x,y,h);if(!b||r.cost<b.cost){b=r;S.aimAt=[x,y];}}return b?.at||null;};
const wayE=$('way'),V3=new T.Vector3();const stepWay=dt=>{if(!wayE)return;S.quiet+=dt;const lim={start:G.D.soft?9:24,dock:6}[S.ph]??(G.D.soft?16:50),g=G.girl,on0=S.quiet>lim&&G.live&&!G.trip&&!now&&!G.ride?.on&&!(X.peek.t>0);if(!on0)wayQ=null;else if((wayT-=dt)<=0||!wayQ){wayT=.35;wayQ=goal();}const q=wayQ;let on=false;if(q){V3.set(g.x,g.y+1,0).project(G.cam);const x=(V3.x+1)/2*innerWidth,y=(1-V3.y)/2*innerHeight,dx=q[0]-g.x,dy=q[1]-g.y-1,d=Math.hypot(dx,dy);if(d>(q[2]?1.1:3.0)){const a=Math.atan2(-dy,dx),r=Math.min(innerHeight*.23,150);wayE.style.transform=`translate(${(x+Math.cos(a)*r).toFixed(1)}px,${(y+Math.sin(a)*r).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`;on=true;}else if(!q[2])S.quiet=Math.min(S.quiet,lim-3);}wayE.classList.toggle('on',on);};

// ---- Which dragon could help here? Never chosen for her: only a glow round its picture, after she has had time to think. --------------------------------------------
const near2=(x,y,g,r)=>Math.hypot(g.x-x,(g.y-y)*.9)<r;
G.wantNow=()=>{const g=G.girl,ok=p=>!p.post&&!(p.away>0);if(G.ride?.on){const n=G.ride.needs?.();return n?['pip','frost','blaze','splash','lucky'].indexOf(n.need):-1;}if(S.ph!=='quest'&&S.ph!=='free')return -1;
  if(ok(LUCKY)){if(!was.shut&&near2(G.wheelW.x,27,g,4))return 4;if(!was.stove&&BLAZE.post&&near2(G.flueAt.x,13.55,g,3.4))return 4;}
  if(!was.roofs&&X.oil.length&&ok(BLAZE)&&ok(PIP)&&near2(-54.5,15.5,g,6)){const q=X.oil.slice().sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x)).find(q=>!q.shOn||!q.lit);if(q)return !q.shOn&&S.windy?0:!q.lit?2:0;}
  if(!was.attic&&X.bowl.m&&near2(G.bowlAt.x,G.bowlAt.y,g,4)){if(!(X.bowl.fire>0))return ok(BLAZE)?2:-1;return ok(LUCKY)?4:-1;}
  if(!was.tunnels&&X.carp.m&&near2(G.carpAt.x,-9.2,g,5.4)&&ok(SPLASH)&&ok(FROST)){const c=G.cols.find(c=>!c.gone&&Math.abs(c.x-G.carpAt.x)<1.25);if(G.ice.some(q=>q.sort==='pillar'&&!q.gone&&Math.abs(q.x-G.carpAt.x)<1.25))return -1;return c?1:3;}
  for(const q of G.liftS){if(q.on&&q.fire>0)continue;if(near2(q.x,q.y,g,2.6)&&!(q.fire>0))return ok(BLAZE)?2:-1;}
  for(const q of G.boatS)if(q.on&&Math.abs(q.vx)<.5)return ok(LUCKY)?4:-1;return -1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=G.wantNow(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.team[w].post||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.rush?.25:G.chose?6:3.5)*(G.D.soft?.6:1.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
// A word about the riddle in front of her, if she stays with it.
const near={};const riddle=dt=>{const g=G.girl,at=(k,on,gentle=4,brave=12)=>{near[k]=on?(near[k]||0)+dt:0;if(near[k]>(G.D.soft?gentle:brave)&&sayT<=0&&!G.trip&&!now&&!(X.peek.t>0)){say(k);near[k]=-40;return true;}};
  if(S.tellF&&sayT<=0&&!now){say(S.tellF);S.tellF='';}if(S.ph==='start'){if(at('h_owl',near2(-81.4,TOP,g,3.6),.05,.05))return;at('h_paper',near2(-75.1,TOP,g,3.4),.4,1);return;}if(S.ph!=='quest')return;
  at('h_shut',PIP.post&&!was.shut&&g.x>-57.4&&g.x<-45&&g.y<4.5&&g.y>-1,.8,3);at('h_buns',PIP.post&&was.shut&&g.x>-57&&g.x<-45&&g.y<4.5&&g.y>-1,.8,4);at('h_wheel',!was.shut&&near2(G.wheelW.x,27,g,4),1.0,5);
  at('h_stove',BLAZE.post&&!was.stove&&near2(-1,TOP,g,3.2),.8,3);at('h_flue',BLAZE.post&&!was.stove&&near2(-1,13.55,g,3.6),1.0,5);at('h_statue',SPLASH.post&&!was.valve&&near2(37.35,.55,g,2.8),.6,2);at('h_valve',!was.valve&&near2(39.6,-9.22,g,2.6),.8,4);
  at('h_ice',FROST.post&&near2(37.2,22.48,g,3.2),1.0,3);at('h_lamps',!was.roofs&&near2(-54.5,15.5,g,4.6),1.6,5);at('h_bowl',!was.attic&&near2(-20.5,12.06,g,4),1.6,5);at('h_carp',!was.tunnels&&near2(37,-9.2,g,4.4),2.4,7);at('h_lift',!BLAZE.post&&G.liftS.some(q=>!(q.fire>0)&&near2(q.x,q.y0,g,2.8)),1.2,5);
  at('h_moon',G.doneN()<3&&near2(5,25.24,g,7),.6,1.4);};
const tipE=$('tip'),castE=document.querySelector('#pads [data-k=cast]'),jumpE=document.querySelector('#pads [data-k=jump]');tipE?.addEventListener('pointerdown',e=>{const k=tipE.dataset.k;if(!tipE.classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(k==='q'){if(hinted>=0)G.choose(hinted);}else G.press1?.(k==='x'?'cast':k==='j'?'jump':'pip');});let tipK='';const WORD=['Bubble','Freeze','Fire','Water','Wind'];const tipStep=()=>{if(!tipE)return;const g=G.girl;let k='',x=0,y=0,word='';const w=G.wantNow(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act,q=G.girl.rib?null:G.flood?.rib;
  if(G.live&&!G.trip&&!now&&S.ph!=='title'&&!(X.peek.t>0)){
    const h=G.handAt(g);if(h){k='x';x=h.x;y=h.y+2.5;word=h.word;}
    else if(front&&(w!==1||G.ride?.on||G.aim('frost',g))){k='e';x=g.x;y=g.y+2.9;word=WORD[w];}
    else if(hinted>=0&&!(G.chose&&!G.D.soft)){k='q';x=g.x;y=g.y+2.9;word=(body.contains('touch')?'Tap ':'Choose ')+G.team[hinted].name;}
    else if(q){k='j';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}}
  if(k){V3.set(x,y,0).project(G.cam);const px=clamp((V3.x+1)/2*innerWidth,Math.max(76,innerWidth*.08),innerWidth-Math.max(76,innerWidth*.08)-(innerWidth>innerHeight&&(1-V3.y)/2<.2?110:0));let Y=clamp((1-V3.y)/2,.10,.84)*innerHeight;tipE.style.transform=`translate(${px.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  {const c=k==='x'?word:'';if(castE&&castE.textContent!==c)castE.textContent=c;}{const j=k==='j'?'Swing':'Jump';if(jumpE&&jumpE.textContent!==j)jumpE.textContent=j;}body.toggle('hand',k==='x');body.toggle('swing',k==='j');body.toggle('press',k==='e');};

const lampsStep=g=>{if(!G.live||G.trip||!g.ground||G.hushed||G.ride?.on)return;const r=G.D.soft?1.8:.95;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}G.check={x:q.x,y:g.y};}};
let saveT=0;G.levelStep=(dt,time,g)=>{if(!now){S.t+=dt;if(G.live&&S.ph!=='title')G.tally.t+=dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  // Whatever happens, she never falls out of the world.
  if(!G.trip&&G.live&&!G.ride?.on&&(g.y<G.zone(g.y,g.x).y0-2.2||!isFinite(g.x+g.y))){G.trip={k:'back',t:0};S.saved=(S.saved||0)+1;g.vy=0;if(!isFinite(g.x+g.y)){g.x=G.start.x;g.y=G.start.y;}}
  // Alone in the rain nobody runs.
  if(S.ph==='dock')g.vx=clamp(g.vx,-2.3,2.3);
  G.frame=null;if(G.cheer>0)G.cheer-=dt;G.thingStep(dt,time,g);if(!now)STEP[S.ph]?.(dt,g);lampsStep(g);G.awayHud?.();hintStep(dt);riddle(dt);tipStep();stepWay(dt);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');body.remove('saying');const a=AFTER[S.saidNow];if(a&&!now&&!G.finished&&!/^(title|intro)$/.test(S.ph)){S.saidNow='';say(a);}}
  if((saveT+=dt)>8){saveT=0;save();}
  // At the edge of what has arrived so far.
  if(G.live&&!S.all&&sayT<=0&&!G.ride?.on&&g.y>-4.5&&g.x>G.bounds.top.max-.3)say('wait');};
G.tune=()=>{const p=S.ph,g=G.girl;if(p==='flight')return G.ride?.sung?'song':'fly';if(p==='quest'&&S.humT>0)return '';if(p==='dock'||p==='end')return 'hum';if(p==='title'||p==='intro')return 'town';return g.y<-4.5?'deep':g.y>20.4?'high':'town';};

// ---- Menus: title, pause and the card at the end. Arrow keys, a controller, a mouse or a finger. --------------------------------------------------------------------
let open=null;const btns=()=>open?[...$(open).querySelectorAll('button,input')].filter(b=>!b.hidden&&b.offsetParent!==null):[];
const names={gentle:'Gentle',brave:'Brave'},paintOpts=()=>{for(const b of document.querySelectorAll('[data-o]')){const k=b.dataset.o;b.innerHTML=k==='mode'?'<span>Adventure</span><b>'+names[opt.mode]+'</b>':k==='music'?'<span>Music</span><b>'+(opt.music?'On':'Off')+'</b>':'<span>Sounds</span><b>'+(opt.sound?'On':'Off')+'</b>';}for(const e of document.querySelectorAll('.modewhy'))e.textContent=opt.mode==='gentle'?'Slow owls, flames that last, dragons come back quickly':'Quick owls, flames burn out sooner, dragons stay away longer';};
const menu=G.menu=n=>{if(open)$(open).classList.remove('on');open=n;body.toggle('menu',!!n);if(n){$(n).classList.add('on');paintOpts();let tries=0;const pick=()=>{const e=$(n);if(open!==n||e.contains(document.activeElement))return;btns().find(b=>b.tagName==='BUTTON')?.focus({preventScroll:true});if(!e.contains(document.activeElement)&&tries++<40)setTimeout(pick,25);};setTimeout(pick,40);}};
const pause=G.pause=()=>{if(now||open||G.live===false||S.ph==='title')return;G.hold=true;G.quiet?.(true);save();WHO.rest(S.free);menu('pause');},resume=()=>{menu(null);G.quiet?.(false);G.hold=false;};
const begin=d=>{G.wake?.();menu(null);S.ph='intro';if(!d){S.free=false;store.del(SAVE);cine('open',()=>go('start'));return;}
  // Wait until the place where she rested is here.
  const start=()=>{G.lock=false;$('soon').classList.remove('on');restore(d);};if(there(d)){start();return;}$('soon').classList.add('on');const z=setInterval(()=>{if(there(d)){clearInterval(z);start();}},200);};
const again=ph=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:1,ph});try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();};
const anew=()=>WHO.fresh(4,SAVE);const ACT={...WHO.act,play:()=>has()?anew():begin(null),cont:()=>begin(has()),resume,mode:()=>{opt.mode=opt.mode==='gentle'?'brave':'gentle';setOpt();paintOpts();},music:()=>{opt.music=opt.music?0:1;setOpt();paintOpts();},sound:()=>{opt.sound=opt.sound?0:1;setOpt();paintOpts();},
 lantern:()=>{resume();const R=G.ride;if(R?.on&&!now){if(!R.over&&!R.loop&&!R.end&&!(R.out>0))R.out=.01;}else if(!G.trip&&!now&&!R?.on)G.trip={k:'lost',t:0};},title:()=>{save();location.reload();},again:anew,next:()=>{WHO.next();location.href='../the-cupboard/';},ride:()=>again('flight'),free:()=>again('free')};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-do]');if(!b)return;e.stopPropagation();tone('star',.2,1.2);ACT[b.dataset.do]?.(b);});
WHO.init(menu,()=>open);
S.title=()=>{const d=has();G.lock=true;S.ph='title';G.live=true;if(d)S.free=/^(done|free)$/.test(d.ph);WHO.title(d,'Explore the town',begin);};
S.save=save;const move=(x,y,tab)=>{if(!open)return;WHO.walk(btns(),x,y,tab);tone('bubble',.10,1.8);};
addEventListener('keydown',e=>{const c=e.code;if(now&&!now.rest){if(c==='KeyF')return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat){if(c==='Escape'||c==='KeyP')rest(true);else skip(false);}return;}
  if(open&&WHO.typing(e,move))return;
  if(!open){if((c==='Escape'||c==='KeyP')&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();pause();}return;}
  if(e.ctrlKey||e.metaKey||c==='KeyF')return;e.stopImmediatePropagation();G.wake?.();const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],Tab:[0,e.shiftKey?-1:1,true]}[c];if(d){e.preventDefault();move(...d);}else if(c==='Enter'||c==='Space'||c==='KeyX'){e.preventDefault();if(!e.repeat)document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((c==='Escape'||c==='KeyP')&&open==='pause'){e.preventDefault();resume();}else if(c==='Escape'&&WHO.up(open))e.preventDefault();},true);
let pads={};const padMenu=()=>{requestAnimationFrame(padMenu);let l=[];try{l=navigator.getGamepads?.()||[];}catch{}const n={};for(const p of l){if(!p?.connected||p.mapping!=='standard')continue;const b=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;n.up=n.up||b(12)||y<-.6;n.dn=n.dn||b(13)||y>.6;n.lf=n.lf||b(14)||x<-.6;n.rt=n.rt||b(15)||x>.6;n.a=n.a||b(0)||b(2);n.b=n.b||b(1);n.s=n.s||b(9);}
  const hit=k=>n[k]&&!pads[k];if(now&&!now.rest){if(hit('s'))rest(true);else if(hit('a')||hit('b'))skip(false);}else if(open){if(hit('up'))move(0,-1);if(hit('dn'))move(0,1);if(hit('lf'))move(-1,0);if(hit('rt'))move(1,0);if(hit('a')||hit('s')&&open!=='pause'){body.add('pad');body.remove('touch');G.wake?.();document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((hit('b')||hit('s'))&&open==='pause')resume();else if(hit('b'))WHO.up(open);}else if(hit('s'))pause();pads=n;};requestAnimationFrame(padMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&now&&!S.test)rest(true);if(document.hidden&&!now&&!open&&G.live&&S.ph!=='title'&&!S.test)pause();});
S.menuOpen=()=>open;S.filming=()=>now?.n;S.reset=()=>store.del(SAVE);
})(window.W);
