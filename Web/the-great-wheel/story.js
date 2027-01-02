// The story of Chapter Six: what happens when, the films between, what is said, what is remembered, and the menus.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),K=G.K,H=G.H,TOP=G.TOP,[S0,F1,F2,F3]=G.FL,CR=35.02,body=document.body.classList;
const [PIP,FROST,BLAZE,SPLASH,LUCKY,GOLD]=G.team,ID={pip:PIP,frost:FROST,blaze:BLAZE,splash:SPLASH,lucky:LUCKY,gold:GOLD},was=G.was,IDX=['pip','frost','blaze','splash','lucky','gold'];
// Five are with her from the beginning. Only Gold still has to be found.
const lost=k=>k==='gold'&&!was['g-gold'];
const S=G.story={ph:'title',t:0,seeds:new Set(),quiet:0,films:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){let no=false;try{localStorage.setItem(k,JSON.stringify(v));}catch{no=true;}const e=document.querySelector('#pause .nosave');if(e)e.hidden=!no;},del(k){try{localStorage.removeItem(k);}catch{}}};
const WHO=G.players,SAVE=WHO.key('starfall-ch6'),SET=WHO.set,opt=WHO.opt(6);G.mode=G.MODES[opt.mode]?opt.mode:'gentle';
const setOpt=()=>{G.mode=opt.mode;G.volM=opt.music;G.volS=opt.sound;store.set(SET,opt);};setOpt();
G.tally=Object.assign(G.tally||{},{hits:0,falls:0,lost:0,blown:0,held:0,t:0});
// ---- What she still has to do, kept between visits -------------------------------------------------------------------------
const save=()=>{if(S.free||S.test||/^(title|intro)$/.test(S.ph))return;store.set(SAVE,{v:1,ph:S.ph==='end'?'beacon':S.ph,was:{...was},at:G.check?[G.check.x,G.check.y]:null,seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep();};const keep=end=>{const d=store.get(SAVE);if(d)WHO.keep(6,d,end);};S.save=save;
const has=()=>{const d=store.get(SAVE);return d&&d.v===1&&d.ph?d:null;};

// ---- The friends -------------------------------------------------------------------------------------------------------------
const send=(p,to,lair)=>{p.post=to;p.lair=!!lair;p.away=0;p.act=null;p.trick=0;p.tag=0;if(lair){[p.x,p.y]=to;p.vx=p.vy=0;}G.pickHud();};
const join=(p,quiet)=>{if(!p.post)return;p.post=null;p.lair=false;p.gone=false;p.order=0;p.call=1;body.remove('alone');if(quiet)return;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.335,1.122,1.26,1.498,2][p.i]);tone('bubble',.25,1.4);G.pickHud();const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
S.join=join;K.off=true;G.who=0;{const p=GOLD;p.post=[...G.lair.gold];p.lair=true;[p.x,p.y]=p.post;}G.teamAt(G.start.x,G.start.y);

// ---- Loading: the rooms come in while she plays, each a little before she can get there. ----------------------------
let chain=Promise.resolve();const got=id=>!!G.placeOf(id)&&S.have.has(id);S.have=new Set([G.places[0].id,G.places[1].id]);
// What the camera sees from a spot. Nobody may look into a room that has not arrived.
const BOX=p=>p.box||(p.box=[Math.max(p.own[0],p.x0),Math.min(p.own[1],p.x0+36),Math.max(p.yo[0],p.y1-14.6),Math.min(p.yo[1],p.y1+.2)]),inView=(x,y)=>G.places.filter(p=>{const [a,b,lo,hi]=BOX(p);return Math.max(0,a-x,x-b)<11.5&&lo<y+8.2&&hi>y-3.4;}).map(p=>p.id),far=(p,x,y)=>{const [a,b,lo,hi]=BOX(p);return Math.hypot(Math.max(0,a-x,x-b),Math.max(0,lo-y,y-hi)*1.25);};
S.miss=(x,y)=>S.all||S.test?[]:inView(x,y).filter(id=>!got(id));
// First what the saved adventure needs, then, outside, the rooms in the order of the story, and in the house whatever is nearest to her.
let back=null;const bad={},next=()=>{const L=G.places.filter(p=>!S.have.has(p.id));if(!L.length)return null;const n=back?needs(back).filter(id=>!S.have.has(id)):[];if(n.length)return n[0];
  const on=/^(quest|crown|beacon|free)$/.test(S.ph),s=on?[G.girl.x,G.girl.y]:back&&S.ph==='title'?spot(back):null;if(on)back=null;const v=p=>(bad[p.id]||0)*60+(s?far(p,...s):0);return L.reduce((a,p)=>v(p)<v(a)?p:a).id;};
S.soonAt=()=>back&&/^(title|intro)$/.test(S.ph)?spot(back):null;const MAP=/^(ride|giant|beacon|end)$/,ripe=d=>{if(MAP.test(d.ph))return !!S.late||!!S.all;const s=spot(d);return there(d)&&(!s||G.ready(...s));};
S.rest=()=>{back=has();const d=back,ph=d?.ph;if(d&&!spot(d))back=null;chain=chain.then(()=>G.midsRest()).catch(()=>{});
  // A new adventure opens with a film, so that comes in before the far places do.
  if(!d&&!S.free&&S.films)chain=chain.then(()=>Promise.race([fetchFilm('open'),wait(25000)])).catch(()=>{});
  let reeled=false;const reels=()=>{if(!reeled){reeled=true;films(d&&!S.free?ph:'');}};if(!back)reels();
  chain=chain.then(async()=>{/* The last parts play on their own stage, not in the rooms: that stage first, then whatever she walks into later. */
    if(ph==='ride'){await G.rideBuild(G.scene);S.late=true;}else if(/^(giant|beacon|end)$/.test(ph||'')){await G.crownBuild(G.scene);S.late=true;}
    for(let id;(id=next());){if(ph==='crown'&&!S.late&&there(back||d)){await G.crownBuild(G.scene);S.late=true;}if(await G.bring(id))S.have.add(id);else{bad[id]=(bad[id]||0)+1;await wait(2000);}if(!back||S.late||there(back))reels();}S.all=true;reels();await G.rideBuild?.(G.scene);return G.crownBuild?.(G.scene);}).catch(e=>console.error(e));};
// A phone holds only the films that are near; a computer fetches them all, one after the other.
const NEXT=[['open'],['gold'],['claws'],['letgo'],['home','tag']];let reel=Promise.resolve();
const films=ph=>{const i=ph==='quest'?(was['g-gold']?2:1):/^(ride|crown|giant)$/.test(ph)?3:/^(beacon|done|end)$/.test(ph)?4:0;for(const n of NEXT[i])reel=reel.then(()=>fetchFilm(n)).catch(()=>{});};
S.built=()=>{};

// ---- Films ---------------------------------------------------------------------------------------------------------------------
const cineE=$('cine'),vid=cineE?.querySelector('video'),capE=$('cap'),skipE=$('skip'),pre={};
const have={},fetchFilm=n=>{const c=G.CINE?.[n];if(!c||pre[n])return pre[n];const p=pre[n]=G.raw(c.f).then(b=>have[n]=URL.createObjectURL(new Blob([b],{type:'video/mp4'})));p.catch(()=>{if(pre[n]===p)delete pre[n];});return p;};
// How many seconds of the running film have already arrived, and whether all of it has.
const ahead=()=>{const b=vid.buffered,t=vid.currentTime;let e=t;for(let i=0;i<b.length;i++)if(b.start(i)<=t+.3&&b.end(i)>e)e=b.end(i);return e>=(vid.duration||1e9)-.4?99:e-t;};
let now=null;const wait=ms=>new Promise(r=>setTimeout(r,ms));
// n: which film. then: what has changed when it is over; it happens while the picture is still dark.
const cine=S.cine=async(n,then)=>{if(now)return;const c=G.CINE?.[n];S.seen=S.seen||[];S.seen.push(n);if(!c||!vid||!S.films){then?.();return;}
  const me=now={n,skip:false},caps=WHO.caps(c.cap);S.hush();G.lock=true;body.add('film');cineE.classList.remove('up');void cineE.offsetWidth;cineE.classList.add('dark');G.quiet?.(true);await wait(420);G.hold=true;
  // A film that is here plays from memory. One that is not runs while it arrives, and the pictures of far places wait for it.
  let url=have[n];if(!url&&pre[n]&&G.part?.(c.f)>.8)url=await Promise.race([pre[n].catch(()=>null),wait(1600)])||null;const flow=!url;if(flow){G.drop?.(c.f);delete pre[n];url=(G.AT?.[c.f]||'art/')+c.f+'?now';G.load?.hold(true);}
  if(url&&!me.skip){vid.src=url;vid.volume=clamp(opt.sound,0,1);vid.muted=!opt.sound;
    // Pressing skip must work even while the first pictures are still on their way.
    const roll=()=>Promise.race([vid.play(),(async()=>{while(!me.skip)await wait(100);})()]),slow=setTimeout(()=>{if(now===me&&!cineE.classList.contains('up')){capE.innerHTML='One moment…';capE.classList.add('on');}},1400);
    try{await roll();}catch{vid.muted=true;try{await roll();}catch{me.skip=true;}}clearTimeout(slow);capE.classList.remove('on');capE.dataset.w='';
    cineE.classList.add('up');let stuck=0,last=-1,dead=0,far=0;while(!me.skip&&!vid.ended){if(me.rest){await wait(80);continue;}if(flow){const q=ahead();if(q>14)G.load?.hold(false);else if(q<5)G.load?.hold(true);}const t=vid.currentTime,left=vid.duration-t;if(left<.34)vid.volume=clamp(opt.sound,0,1)*clamp(left/.34,0,1);const l=caps?.find(q=>t>=q[0]&&t<q[1]);if(flow&&vid.error&&!(dead++%45)){vid.src=url+dead;vid.currentTime=Math.max(0,far);vid.play().catch(()=>{});}if(t>0)far=t;const w=dead>45||stuck>150?'The connection stopped. Waiting…':stuck>14||dead?'One moment…':l?l[2]:'';if(capE.dataset.w!==w){capE.dataset.w=w;if(w)capE.innerHTML=w;capE.classList.toggle('on',!!w);}stuck=t===last&&!vid.paused&&!document.hidden?stuck+1:0;last=t;if(vid.paused&&!vid.ended&&!document.hidden)vid.play().catch(()=>{});if(stuck+dead>(flow?1400:90))break;await wait(66);}}
  if(me.skip)WHO.hush(vid);cineE.classList.remove('up');capE.classList.remove('on');capE.dataset.w='';skipE.classList.remove('sure');await wait(me.skip?260:320);vid.pause();vid.removeAttribute('src');vid.load();if(have[n]){URL.revokeObjectURL(have[n]);delete have[n];delete pre[n];}G.load?.hold(false);
  now=null;G.hold=false;G.lock=false;G.hush=false;then?.();if(now)return;G.quiet?.(false);await wait(60);for(let i=0;i<80&&!now&&G.girl&&!G.ready(G.girl.x,G.girl.y);i++)await wait(50);if(now)return;cineE.classList.remove('dark');body.remove('film');};
const skip=S.skip=sure=>{if(!now)return;if(sure||skipE.classList.contains('sure'))now.skip=true;else{skipE.classList.add('sure');clearTimeout(skip.t);skip.t=setTimeout(()=>skipE.classList.remove('sure'),2600);}};
// A film can wait, too.
const rest=S.filmRest=(on,out)=>{if(!now||!vid||on===!!now.rest||on&&(now.skip||!cineE.classList.contains('up')))return;now.rest=on;if(on){vid.pause();menu('filmrest');}else{menu(null);document.activeElement?.blur?.();if(out)now.skip=true;else vid.play().catch(()=>{});}};
skipE?.addEventListener('click',e=>{e.stopPropagation();skip(true);});cineE?.addEventListener('pointerdown',()=>skip(false));
// ---- Scenes ---------------------------------------------------------------------------------------------------------------------------
const go=(ph,o)=>{S.ph=ph;S.t=0;S.k=0;S.quiet=0;ENTER[ph]?.(o);save();if(G.small)films(ph);};S.go=go;
const put=(x,y,f=1)=>{G.at(x,y+.02);G.girl.face=f;G.girl.ground=true;G.girl.y=y;G.check={x,y};};S.put=put;
const soon=on=>$('soon').classList.toggle('on',on);
// The stage of a late part, and the rooms it shows. Nobody waits for more than that.
const all6=async(build,room)=>{let ok=false;const p=build(G.scene).then(()=>ok=true),no=()=>!ok||room&&S.miss(-14,CR).length>0;if(!S.test&&!S.all)await wait(30);if(no()&&!S.test){G.hold=true;soon(true);while(no())await wait(100);soon(false);G.hold=false;}await p;};
const ENTER={
 // On the bank, next to the old man's boat.
 start(){G.loadBeat?.();G.live=true;G.lock=false;put(G.start.x,G.start.y,1);G.after(1.2,()=>S.ph==='start'&&S.talk(['start','start2','start3']));},
 quest(){G.loadBeat?.();G.live=true;K.off=false;K.next=Math.max(K.next,40);},
 // He flies off with the whole wheel in his claws, and she runs on it.
 ride(){G.live=true;G.trip=null;G.focus=null;G.kingAway();K.off=true;const f=async()=>{await all6(G.rideBuild);if(S.ph==='ride')G.ride.start();};f();},
 crown(){G.live=true;G.trip=null;G.focus=null;G.kingAway();K.off=true;G.ride.stop?.();G.at(-14,CR+.02);G.girl.face=1;G.check={x:-14,y:CR};G.unveil=.8;const f=async()=>{await all6(G.crownBuild,true);if(S.ph==='crown')G.crown.start();};f();},
 giant(){G.live=true;G.trip=null;G.focus=null;K.off=true;G.ride.stop?.();const f=async()=>{await all6(G.crownBuild);if(S.ph==='giant')G.giant.start();};f();},
 beacon(){G.live=true;G.trip=null;G.focus=null;K.off=true;G.giant.stop?.();G.at(W6.x-3,F1+.02);G.girl.face=1;G.check={x:W6.x-3,y:F1};G.unveil=.8;const f=async()=>{await all6(G.crownBuild);if(S.ph==='beacon')G.beam6.start();};f();},
 end(){G.live=false;cine('home',()=>cine('tag',finish));},
 free(){S.free=true;G.live=true;G.kingAway();K.off=true;G.eve=1;G.dawnTo=1;S.t=0;G.after(1.5,()=>say('free'));G.tagStart?.();}};
const W6=G.WH;
// One after the other, as soon as the one before has been said.
let queue=[];S.talk=(l,fresh=true)=>{if(fresh)queue=[...l];else queue.push(...l);};
S.did=k=>{S.quiet=0;
  if(k==='gold'){G.girl.vx=0;cine('gold',()=>{was['g-gold']=1;join(GOLD);G.hud();G.waveAll();S.talk(['gold','gold_did','goldtip','gold_why','gold2','gold_all']);films('quest');save();K.next=Math.max(K.next,55);});return;}
  if(/^chain-/.test(k)){const n=G.doneN();save();G.after(1.6,()=>S.talk([k,...(n===1?['one']:n===3?['three']:[])]));
    // The king answers, each time.
    if(n<4)G.after(6.5,()=>{K.next=0;K.soonWhy='answer';});else claws(5.6);return;}
  if(k==='crowned'){go('giant');return;}if(k==='giant'){G.girl.vx=0;cine('letgo',()=>go('beacon'));return;}if(k==='home'){go('end');return;}
  if(k==='light'&&!S.lightTold){S.lightTold=true;}
  if(LINE[k]||SAY[k])say(k);
  if(/^(wheel|v-|s-|q-|m-)/.test(k))save();};
// All four chains are off: he comes, and the run begins. Also when the page was closed in just that moment.
const claws=t=>{K.off=true;K.next=99;G.after(t,()=>{if(S.ph!=='quest')return;G.kingAway();G.girl.vx=0;cine('claws',()=>go('ride'));});};
const finish=()=>{S.done=true;const t=store.get(SAVE)||{};store.set(SAVE,{...t,v:1,ph:'done',seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep(true);G.hold=true;G.finished=true;fillCard();menu('card');};
const fillCard=()=>{const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>{const e=document.querySelector('#card [data-n='+n+']');if(e)e.textContent=v;};set('time',m+':'+s);set('seeds',S.seeds.size+' of '+G.seedSpots.length);set('hits',q.hits+(q.lost||0));};
// Everything as it was when she last rested.
const placeFor=([x,y])=>G.roomAt(x,y+.5);
const safeAt=a=>a&&G.floor(a[0],a[1]+.1,a[1]+.3)>a[1]-.4?a:null;
const spot=d=>!d||!/^(quest|ride|crown|giant|beacon|end|done|free)$/.test(d.ph)?null:/^(ride|crown|giant)$/.test(d.ph)?[-14,CR]:/^(beacon|end)$/.test(d.ph)?[W6.x-3,F1]:safeAt(d.at)||(d.ph==='quest'?[G.start.x,G.start.y]:[-10,F1]);
const needs=d=>{const s=spot(d);if(!s)return [];const n=inView(...s),m=placeFor(s);return [...new Set([m,...n])].filter(Boolean);};
const there=d=>needs(d).every(got);
const ALL={beat:1,wheel:1,'g-gold':1,'v-bud':1,'v-tree':1,'c-vale':1,'s-lid':1,'s-full':1,'s-fire':1,'s-steam':1,'c-snow':1,'q-lens':1,'c-silver':1,'m-folk':1,'c-moon':1};S.ALL=ALL;
const restore=d=>{S.seeds=new Set(d.seeds||[]);for(const s of G.seeds)if(S.seeds.has(s.n)){s.got=1;s.m.visible=s.h.visible=false;}Object.assign(G.tally,d.tally||{});
  const all=/^(ride|crown|giant|beacon|end|done|free)$/.test(d.ph),w=all?{...ALL}:{...(d.was||{})};if(w['g-gold'])join(GOLD,true);G.thingsSet(w);if(d.ph==='start'||!w.beat&&!all){go('start');return;}
  G.pickHud();G.hud();G.who=-1;G.who=0;G.pickHud();G.dawnTo=0;G.eve=0;
  if(/^(ride|crown|giant|beacon|end)$/.test(d.ph)){put(...spot(d),1);go(d.ph);return;}const a=spot(d);put(a[0],a[1],1);go(all?'free':'quest');if(!all&&G.doneN()>3)claws(1.6);};S.restore=restore;

// ---- Every moment -----------------------------------------------------------------------------------------------------------------------
const at=(g,x,y,r)=>Math.abs(g.x-x)<r&&Math.abs(g.y-y)<.6&&g.ground;
const STEP={
 title(){G.focus={x:G.start.x+3.5,y:G.start.y+4.4,vh:12.6,t:.5};},intro(){},
 // The first wingbeat, where there is firm ground: here she learns what the chapter is about.
 start(dt,g){if(K.called&&!was.beat&&K.t<0&&G.beat.t<0&&!G.trip&&(S.gone=(S.gone||0)+dt)>1.5){K.called=false;S.gone=0;}else if(K.t>=0||G.beat.t>=0)S.gone=0;if(!was.beat&&!K.called&&g.x>-106.4&&g.ground&&!G.trip){K.called=true;G.callKing(g.x,'first',2.2,{first:true,then:ok=>{was.beat=1;G.after(1.6,()=>{S.talk(ok?['firstheld','firstheld2']:['firstblown']);});go('quest');}});}},
 quest(dt,g){if(was.wheel&&!was['g-gold']&&G.beat.t<0&&!S.sawGold&&Math.abs(g.x-W6.x)<8&&g.y>F1-.5&&g.y<F1+4){S.sawGold=true;}},
 ride(dt,g){if(G.ride.over&&!now){G.ride.over=false;go('crown');}},crown(){},giant(){},beacon(){},end(){},free(){}};
G.onLost=()=>{};

// ---- Lines ---------------------------------------------------------------------------------------------------------------------------------------
const touch=(a,b,c)=>()=>body.contains('touch')?a:body.contains('pad')?b:c;
const hold=touch('Hold the big glowing button!','Hold B!','Hold E!');
const SAY={wait:'The next island is still coming out of the clouds. One moment.',seeds:'We found every single wish seed!',
 owl:'The king’s brass owl! Stay out of its light, or it dives.',bubfoe:'Stuck in a bubble!',iceowl:'Its gears are frozen!',hotowl:'Too hot! It flies off to cool down.',wetowl:'Water in its eyes! It can’t see her.',goldowl:'Dazzled! It doesn’t know where to look.',
 ram:'A ram beetle! Jump over it, or make the floor slippery.',flip:'On its back!',shield:'Its shell is too thick from the front.',hotram:'That made it angry.',iceram:'Frozen stiff.',wetram:'It slips and slides!',goldram:'It runs after the light!',hotbowl:'Too hot to touch.',heavy:'Too heavy.',
 icemoth:'Too cold to flap.',blowmoth:'Off they flutter. They will be back.',moths:'Dusk moths! They sit on the light until it goes out.',cinder:'A live coal! Water puts it out.',steamcin:'Out, with a hiss.',coal:'A live coal! Water puts it out.',
 'hit-dragons':'Oh no, what a fright! Come back soon, little one.','lost-dragons':'Back at the last lantern. And everybody is here again.',last:'The lanterns are nearly out! Hurry!',rest:'That dragon needs a breath first.',
 goldtip:touch('Keep the big button pressed while Gold leads: she makes light to walk on.','Hold B while Gold leads: she makes light to walk on. Stick up or down steers it.','Hold E while Gold leads: she makes light to walk on. ↑ and ↓ steer it.'),
 drop:touch('Pull the stick down to drop through a shelf.','Stick down to drop through a shelf.','↓ drops down through a shelf.'),
 dive:touch('Pull the stick down to dive. Jump to leap out of the water.','Stick down to dive. A to leap out of the water.','↓ to dive. Space to leap out of the water.')};
// These are said aloud. A line without a name is Lorelei's. With names: whoever is there says it, the first before the others.
const LINE={
 start:{old:'That wheel was a light once, little one. However far we drifted, it brought us home.'},
 start2:'And now it’s winding us all in.',
 start3:{old:'Every island, on a chain. So that nobody can ever drift away again.'},
 'hold-first':'He’s going to blow you all away! Come here, all of you! Hold on!',
 firstheld:'Nobody flew away! Not one!',
 firstheld2:{fro:'When we hold on to each other, he can beat his wings as much as he likes.'},
 firstblown:'They’ll come back. Next time we hold on to each other.',
 hold:'Hold on tight!',
 held:'Still here! All of us!',
 blown:'They’re gone! Wait. They always come back.',
 coming:'He’s coming!',
 h_wheel:'It turns and turns. Something down there must be driving it.',
 wheelspin:'Ouch! I can’t get through while it turns.',
 h_drum:'A beetle, running after a lantern it can never reach. Poor thing.',
 drumloose:{pip:'There! Now it can sit down for once.'},
 h_drumice:'It’s still rolling by itself. Something has to hold it fast.',
 drumstrong:'The ice breaks. The beetle runs too hard.',
 drumwind:'Much too heavy for wind.',
 drumhot:'Oh no, now it runs even faster!',
 drumwet:'It slips, and runs on.',
 wheel:'It stopped! The wheel stopped!',
 h_gold:'There’s somebody in the middle. On a chain. A sixth dragon?',
 goldhot:'The ring is glowing. Now something cold, quick!',
 goldcold:'Cold alone isn’t enough. It has to be hot first.',
 gold:'You’re warm. Like a lamp somebody left on.',
 gold2:'Four islands, four chains. Come on, all of you!',
 chainhot:'It’s glowing! Now cold, quick!',
 chaincold:'Ice cold. But first it has to be hot.',
 toohot:'Something keeps heating it. It won’t crack like that.',
 goldchain:'Light doesn’t hurt it.',
 h_bud:'The biggest bud I’ve ever seen. And no light down here at all.',
 budshut:'It stays shut. It’s waiting for light.',
 'v-bud':'Oh! It has a little sun inside!',
 h_orb:{pip:'Can I carry that? Please can I carry that?'},
 'v-orb':'Up it goes, through the whole tree!',
 'v-tree':'The tree is awake! And there’s the chain!',
 treeshut:'The tree is fast asleep. It won’t let go.',
 h_tree:'Everything in here is asleep. I think it starts down at the roots.',
 h_mill:'The mill is standing still. There’s no wind.',
 mill:'All aboard!',
 h_kettle:'A kettle as big as a house! It’s empty, it’s cold, and the lid is shut.',
 lidshut:'The water runs off. The lid is still shut.',
 lidme:'Wait, Lucky! I’m standing on it!',
 kettlelow:'We’re too low. The water has to go in at the top. Up on the shelf!',
 kettlefull:{spl:'Full to the brim, dude.'},
 burning:'That fire is burning nicely already.',
 kettlegold:'Light won’t make it boil.',
 's-boil':'It’s boiling! And all that steam goes up the chimney.',
 's-steam':'The ice is gone! Up we go!',
 h_peak:'The chain runs right over the chimney. And the chimney is stuffed with ice.',
 plug:'Too thick from up here. It has to melt from below.',
 h_thick:'That chain is much too thick for one little flame.',
 's-hot':'The steam makes it glow!',
 h_hopper:'All that snow, just waiting up there.',
 snowcold:'Brrr. But the chain wasn’t hot yet.',
 h_sea:'This chain goes down into the sea.',
 h_seapip:{pip:'Heavy? I’m good at heavy!'},
 'q-up':'It’s hanging on the crane! Now it needs something really hot.',
 h_lens:'A lighthouse without a light. That’s the saddest thing.',
 'q-lens':'It’s awake! I can hardly look at it!',
 lensdark:'It turns. But there’s no light in it.',
 lensfire:'A flame is much too small for such a big glass.',
 beamempty:'The light points at the crane. But nothing is hanging there.',
 'q-hot':'It’s burning hot where the light falls!',
 h_letgo:'Glowing hot. And underneath it, the ice-cold sea.',
 h_hookcold:'If only that lighthouse would look this way.',
 chaindown:'Splash. Back at the bottom.',
 wetchain:'Too wet for a little flame.',
 h_gate:'All the windows are dark. They don’t dare to light a lamp.',
 'm-window':'Somebody’s waving!',
 'm-moths':'The moths put it out again! Blow them away!',
 'm-fire':'Not fire! They’re scared enough.',
 'm-folk':'They’re coming out! And look what they’ve brought!',
 h_rockets:'Three rockets, right under the chain.',
 fuse:'Stand back!',
 farchain:'Too high up for Blaze.',
 pullnow:'It’s cracked! Everybody pull!',
 'm-again':'Once more!',
 'chain-vale':'The Lantern Vale is free!',
 'chain-snow':'Snowbell Peak is free!',
 'chain-silver':'Silvercurrent is free!',
 'chain-moon':'Moon Gate is free!',
 one:{spl:'One down. That was, like, really loud.'},
 three:'Only one more!',
 rim_go:'He’s taking the whole wheel! Run!',
 rim_jump:'Jump!',
 rim_duck:'Down!',
 rim_pip:{pip:'Big bubble!'},
 rim_frost:{fro:'I’ve got the gap!'},
 rim_blaze:'Blaze, the ice!',
 rim_splash:{spl:'Hot stuff! Mine!'},
 rim_lucky:'Lucky, blow it away!',
 rim_gold:'It’s pitch dark. Gold, light!',
 rim_hit:'Ow! Keep running!',
 rim_again:'Once more! All together!',
 rim_up:'There he is!',
 crown_1:'We’re not hiding any more.',
 crown_2:'He’s coming back! Hold on!',
 crown_3:'All six. Nobody lets go!',
 crown_lost:'Get up! Get together!',
 giant_1:'Gold. She’s listening to you.',
 giant_2:'The islands! They’re going to crash!',
 giant_3:'Push them apart! Gently!',
 giant_4:'There! They’re floating!',
 beacon_1:'It was a light once. Let’s light it again.',
 beacon_2:'They’re answering!',
 beacon_3:'And now out there. Twice. Like she does.',
 beacon_4:'Look.',
 free:'Tag! You’re it!'
};
S.table=LINE;
// Who says it now, what, and which recording that is.
const voiceOf=k=>{const m=MORE[k];if(m){const d={luc:LUCKY,fro:FROST,gol:GOLD}[m[0]];return d.post||d.away>0?null:[m[0],m[1],k];}const l=LINE[k];if(!l)return null;if(typeof l==='string')return ['lor',l,k];const P={pip:PIP,spl:SPLASH,fro:FROST};for(const w in l)if(!P[w]||!P[w].post)return [w,l[w],w==='lor'?k+'_lor':k];return null;};
// What was just being said is over as soon as a film begins.
const TOLD=new Set(['hit-dragons', 'lost-dragons', 'last', 'seeds', 'owl', 'rest', 'dive', 'drop', 'goldtip', 'ram', 'moths', 'cinder', 'coal']);const MORE={'lk_harder':['luc','He blows very hard. I can blow harder. I think.'],'lk_stay':['luc','Mind if I stay? I can curl up very small.'],'gold_did':['gol','Somebody did.'],'gold_all':['gol','Nobody ever said “all of you” to me before.'],'giant_gold':['gol','She is listening. I will show her the way.'],'beacon_gold':['gol','She can’t see us yet. Make me bright!'],'free_gold':['gol','Now everybody can see the way home.'],'gold_why':['fro','Five let go, and she comes. The sixth shows her the way.']},AFTER={'firstblown':'lk_harder','free':'lk_stay','lk_stay':'free_gold'};let sayT=0;S.said=d=>{if(sayT>0)sayT=Math.max(sayT,d+.3);};S.hush=()=>{queue=[];S.tellF='';sayT=0;S.saidNow='';$('say')?.classList.remove('on');body.remove('saying');G.shush?.();};const ONCE=/^(owl|bubfoe|iceowl|hotowl|wetowl|goldowl|ram|flip|shield|hotram|iceram|wetram|goldram|hotbowl|heavy|cinder|coal|steamcin|icemoth|blowmoth|hit-dragons|h_|see-|moths|rest|wheelspin|drum(wind|hot|wet|strong)|drop|held|hold$|blown|coming|rainbow|toohot|chaincold|chainhot|goldchain|budshut|treeshut|lidshut|lidme|kettlelow|kettlefull|burning|kettlegold|plug|lens|beamempty|farchain|wetchain|m-window|m-moths|m-fire|mill|snowcold|chaindown|goldcold|goldhot)/,once={};
const say=G.say=k=>{const e=$('say'),v=voiceOf(k);if((LINE[k]||MORE[k])&&!v)return;const w=v?v[1]:typeof SAY[k]==='function'?SAY[k]():SAY[k];if(!e||!w||S.ph==='title'||now)return;if(!v&&k!=='wait'&&sayT>.8&&LINE[S.saidNow])return;if(ONCE.test(k)){const again=k[1]==='_'?55:/^(held|hold|blown|coming|moths|ram|owl)$/.test(k)?75:/^(wheelspin|drum|budshut|treeshut|lid|plug|lens|beamempty|farchain|wetchain|toohot|chain|goldc|goldh|kettle|burning|snowcold|m-)/.test(k)?24:9999;if(once[k]&&G.time()-once[k]<again)return;once[k]=G.time()||1;}
  e.textContent=w;for(const c of ['luc','gol','pip','spl','lor','fro','old','king','sta'])e.classList.toggle(c,(v?.[0]||(TOLD.has(k)?'lor':''))===c);e.classList.add('on');body.add('saying');sayT=Math.max(G.ride?.on?2.2:4.2,w.length*(G.ride?.on?.055:.075));S.saidNow=k;(S.log=S.log||[]).push(k);if(v)G.voice?.(v[2]);else if(TOLD.has(k))G.voice?.(k);};S.lines=[...Object.keys(LINE),...Object.keys(MORE)];

// ---- Where to go next: shown only when nothing has happened for a while ----------------------------------------------------------------------------
// Every riddle of the house says for itself where it goes on: G.aims[name]() -> [x, y] or nothing.
const goals=()=>{const A=G.aims,L=[];if(S.ph==='start')return [[-104,-1.42]];if(S.ph==='beacon')return L;if(S.ph!=='quest')return L;
  if(!was.wheel)return [A.pit()||[0,-14.4]];if(!was['g-gold'])return [A.gold()||[-3.6,11.64]];
  // The island she is on comes first. After that, whichever is nearest.
  for(const k of G.FIX)if(!was[k]){const a=A[k]?.();if(a)L.push(a);}return L;};S.goals=goals;
let wayT=0,wayQ=null;const goal=S.goal=()=>{let b=null;const h={lucky:!LUCKY.post,fire:!BLAZE.post};for(const [x,y] of goals()){const r=G.wayTo(x,y,h);if(!b||r.cost<b.cost){b=r;S.aimAt=[x,y];}}return b?.at||null;};
const wayE=$('way'),V3=new T.Vector3();const stepWay=dt=>{if(!wayE)return;S.quiet+=dt;const lim={start:G.D.soft?9:24}[S.ph]??(G.D.soft?16:50),g=G.girl,on0=S.quiet>lim&&G.live&&!G.trip&&!now&&!G.ride?.on;if(!on0)wayQ=null;else if((wayT-=dt)<=0||!wayQ){wayT=.35;wayQ=goal();}const q=wayQ;let on=false;if(q){V3.set(g.x,g.y+1,0).project(G.cam);const x=(V3.x+1)/2*innerWidth,y=(1-V3.y)/2*innerHeight,dx=q[0]-g.x,dy=q[1]-g.y-1,d=Math.hypot(dx,dy);if(d>(q[2]?1.1:3.0)){const a=Math.atan2(-dy,dx),r=Math.min(innerHeight*.23,150);wayE.style.transform=`translate(${(x+Math.cos(a)*r).toFixed(1)}px,${(y+Math.sin(a)*r).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`;on=true;}else if(!q[2])S.quiet=Math.min(S.quiet,lim-3);}wayE.classList.toggle('on',on);};

// ---- Which dragon could help here? Never chosen for her: only a glow round its picture, after she has had time to think. --------------------------------------------
G.wantNow=()=>{const g=G.girl,ok=i=>!G.team[i].post&&!(G.team[i].away>0);if(G.ride?.on){const n=G.ride.needs?.();return n?IDX.indexOf(n.need):-1;}if(S.ph!=='quest'&&S.ph!=='free')return -1;
  for(const f of G.wants){const i=f(g);if(i>=0)return ok(i)?i:-1;}return -1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=G.wantNow(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.team[w].post||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.rush?.25:G.chose?6:3.5)*(G.D.soft?.6:1.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
// A word about the riddle in front of her, if she stays with it. G.hints: {k: which words, on(g): is she there, gentle, brave: seconds}
const near={};const riddle=dt=>{const g=G.girl;if(S.tellF&&sayT<=0&&!now){say(S.tellF);S.tellF='';}if(!/^(start|quest|crown|giant|beacon|ride|free)$/.test(S.ph))return;if(queue.length&&sayT<=0&&!now&&!G.kingWarn){say(queue.shift());return;}
  for(const h of G.hints){near[h.k]=h.on(g)?(near[h.k]||0)+dt:0;if(near[h.k]>(G.D.soft?h.gentle??1:h.brave??4)&&sayT<=0&&!G.trip&&!now){say(h.k);near[h.k]=-40;return;}}};
const tipE=$('tip'),castE=document.querySelector('#pads [data-k=cast]'),jumpE=document.querySelector('#pads [data-k=jump]'),pipE=document.querySelector('#pads [data-k=pip]');tipE?.addEventListener('pointerdown',e=>{const k=tipE.dataset.k;if(!tipE.classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(k==='q'){if(hinted>=0)G.choose(hinted);}else G.press1?.(k==='x'?'cast':k==='j'?'jump':'pip');});let tipK='';const WORD=['Bubble','Freeze','Fire','Water','Wind','Light'];const tipStep=()=>{if(!tipE)return;const g=G.girl;let k='',x=0,y=0,word='';const w=G.wantNow(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act,q=G.girl.rib?null:G.flood?.rib;
  if(G.live&&!G.trip&&!now&&S.ph!=='title'){
    const h=G.ride?.on||G.kingWarn?null:G.handAt(g);if(G.kingWarn&&!G.holding&&G.beat.t>=0&&!G.beat.hit){k='h';x=g.x;y=g.y+2.9;word='Hold together';}
    else if(h){k='x';x=h.x;y=h.y+2.5;word=h.word;}
    else if(front&&(w!==1||G.ride?.on||G.aim('frost',g))){k='e';x=g.x;y=g.y+2.9;word=WORD[w];}
    else if(hinted>=0&&!(G.chose&&!G.D.soft)){k='q';x=g.x;y=g.y+2.9;word=(body.contains('touch')?'Tap ':'Choose ')+G.team[hinted].name;}
    else if(q&&!G.ride?.on&&(!g.ground||S.ph==='start'||(G.swings||0)<(G.D.soft?8:3))){k='j';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}}
  if(k){V3.set(x,y,0).project(G.cam);const px=clamp((V3.x+1)/2*innerWidth,Math.max(76,innerWidth*.08),innerWidth-Math.max(76,innerWidth*.08)-(innerWidth>innerHeight&&(1-V3.y)/2<.2?110:0));let Y=clamp((1-V3.y)/2,body.contains('touch')?(sayT>0&&innerHeight>innerWidth?.44:.27):.10,.84)*innerHeight;/* upright phone: below the spoken words */tipE.style.transform=`translate(${px.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  {const c=k==='x'?word:'';if(castE&&castE.textContent!==c)castE.textContent=c;}{const j=k==='j'?'Swing':'Jump';if(jumpE&&jumpE.textContent!==j)jumpE.textContent=j;}{const q=G.kingWarn||G.holding?'Hold':G.WHO[G.who]?.say;if(pipE&&q&&pipE.textContent!==q)pipE.textContent=q;}body.toggle('hand',k==='x');body.toggle('swing',k==='j');body.toggle('press',k==='e'||k==='h');body.toggle('hold',k==='h');body.toggle('goldrun',!!G.lightOn);};

const lampsStep=g=>{if(!G.live||G.trip||!g.ground||G.hushed||G.ride?.on)return;const r=G.D.soft?1.8:.95;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}G.check={x:q.x,y:g.y};}};
let saveT=0;G.levelStep=(dt,time,g)=>{if(!now){S.t+=dt;if(G.live&&S.ph!=='title')G.tally.t+=dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  // Whatever happens, she never falls out of the world.
  if(!G.trip&&G.live&&!G.ride?.on&&(g.y<G.zone(g.y,g.x).y0-2.2||!isFinite(g.x+g.y))){G.trip={k:'back',t:0};S.saved=(S.saved||0)+1;g.vy=0;if(!isFinite(g.x+g.y)){g.x=G.start.x;g.y=G.start.y;}}
  G.frame=null;if(G.cheer>0)G.cheer-=dt;G.thingStep(dt,time,g);if(!now)STEP[S.ph]?.(dt,g);lampsStep(g);G.awayHud?.();U.uDawn.value=damp(U.uDawn.value,G.dawnTo||0,.5,dt);hintStep(dt);riddle(dt);tipStep();stepWay(dt);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');body.remove('saying');const a=AFTER[S.saidNow];if(a&&!now&&!G.finished&&!/^(title|intro)$/.test(S.ph)){S.saidNow='';say(a);}}
  if((saveT+=dt)>8){saveT=0;save();}
  // At the edge of what has arrived so far.
  if(G.waitAt>0){G.waitAt-=dt;if(G.live&&sayT<=0&&!G.ride?.on)say('wait');}};
G.tune=()=>{const p=S.ph,g=G.girl;if(p==='ride')return 'chase';if(p==='crown')return G.crown?.quiet?'':'crown';if(p==='giant')return 'giant';if(p==='beacon')return 'beacon';if(p==='end')return 'home';if(p==='free')return 'free';if(K.t>=0&&K.t<K.warn+5)return '';if(p==='title'||p==='intro'||p==='start')return 'out';return !was['g-gold']?'dark':G.doneN()>=2?'late':'gold';};

// ---- Menus: title, pause and the card at the end. Arrow keys, a controller, a mouse or a finger. --------------------------------------------------------------------
let open=null;const btns=()=>open?[...$(open).querySelectorAll('button,input')].filter(b=>!b.hidden&&b.offsetParent!==null):[];
const names={gentle:'Gentle',brave:'Brave'},paintOpts=()=>{for(const b of document.querySelectorAll('[data-o]')){const k=b.dataset.o;b.innerHTML=k==='mode'?'<span>Adventure</span><b>'+names[opt.mode]+'</b>':k==='music'?'<span>Music</span><b>'+(opt.music?'On':'Off')+'</b>':'<span>Sounds</span><b>'+(opt.sound?'On':'Off')+'</b>';}for(const e of document.querySelectorAll('.modewhy'))e.textContent=opt.mode==='gentle'?'More time to hold together, dragons come back quickly':'His wings come down fast, dragons stay away longer';};
const menu=G.menu=n=>{if(open)$(open).classList.remove('on');open=n;body.toggle('menu',!!n);if(n){$(n).classList.add('on');paintOpts();let tries=0;const pick=()=>{const e=$(n);if(open!==n||e.contains(document.activeElement))return;btns().find(b=>b.tagName==='BUTTON')?.focus({preventScroll:true});if(!e.contains(document.activeElement)&&tries++<40)setTimeout(pick,25);};setTimeout(pick,40);}};
const pause=G.pause=()=>{if(now||open||G.live===false||S.ph==='title')return;G.hold=true;G.quiet?.(true);save();WHO.rest(S.free);menu('pause');},resume=()=>{menu(null);G.quiet?.(false);G.hold=false;};
const begin=d=>{G.wake?.();menu(null);S.ph='intro';if(!d){S.free=false;back=null;store.del(SAVE);cine('open',()=>go('start'));return;}
  // Wait until the place where she rested is here.
  const start=()=>{G.lock=false;soon(false);restore(d);};if(ripe(d)){start();return;}soon(true);const z=setInterval(()=>{if(ripe(d)){clearInterval(z);start();}},100);};
const again=ph=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:1,ph});
  // Everything is already here: straight on, without loading the house a second time.
  if(S.all&&!now){menu(null);G.finished=false;S.done=false;S.free=false;G.hold=false;G.lock=false;G.trip=null;G.focus=null;G.shush?.();sayT=Math.min(sayT,.05);S.saidNow='';G.quiet?.(false);G.dawnTo=0;G.eve=0;G.beaconOff?.();restore({...store.get(SAVE),ph});return;}
  try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();};
const anew=()=>WHO.fresh(6,SAVE);const ACT={...WHO.act,play:()=>has()?anew():begin(null),cont:()=>begin(has()),resume,mode:()=>{opt.mode=opt.mode==='gentle'?'brave':'gentle';setOpt();paintOpts();},music:()=>{opt.music=opt.music?0:1;setOpt();paintOpts();},sound:()=>{opt.sound=opt.sound?0:1;setOpt();paintOpts();},
 lantern:()=>{resume();const R=G.ride;if(R?.on&&!now){if(!R.over&&!R.loop&&!R.end&&!(R.out>0))R.out=.01;}else if(!G.trip&&!now&&!R?.on)G.trip={k:'lost',t:0};},title:()=>{save();location.reload();},again:anew,ride:()=>again('ride'),free:()=>again('free')};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-do]');if(!b)return;e.stopPropagation();tone('star',.2,1.2);ACT[b.dataset.do]?.(b);});
WHO.init(menu,()=>open);
S.title=()=>{const d=has();G.lock=true;S.ph='title';G.live=true;if(d)S.free=/^(done|free)$/.test(d.ph);WHO.title(d,'Explore the islands',begin);};
S.save=save;const move=(x,y,tab)=>{if(!open)return;WHO.walk(btns(),x,y,tab);tone('bubble',.10,1.8);};
addEventListener('keydown',e=>{const c=e.code;if(now&&!now.rest){if(c==='KeyF')return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat){if(c==='Escape'||c==='KeyP')rest(true);else skip(false);}return;}
  if(open&&WHO.typing(e,move))return;
  if(!open){if((c==='Escape'||c==='KeyP')&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();pause();}return;}
  if(e.ctrlKey||e.metaKey||c==='KeyF')return;e.stopImmediatePropagation();G.wake?.();const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],Tab:[0,e.shiftKey?-1:1,true]}[c];if(d){e.preventDefault();move(...d);}else if(c==='Enter'||c==='Space'||c==='KeyX'){e.preventDefault();if(!e.repeat)document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((c==='Escape'||c==='KeyP')&&open==='pause'){e.preventDefault();resume();}else if(c==='Escape'&&WHO.up(open))e.preventDefault();},true);
let pads={};const padMenu=()=>{requestAnimationFrame(padMenu);let l=[];try{l=navigator.getGamepads?.()||[];}catch{}const n={};for(const p of l){if(!p?.connected||p.mapping!=='standard')continue;const b=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;n.up=n.up||b(12)||y<-.6;n.dn=n.dn||b(13)||y>.6;n.lf=n.lf||b(14)||x<-.6;n.rt=n.rt||b(15)||x>.6;n.a=n.a||b(0)||b(2);n.b=n.b||b(1);n.s=n.s||b(9);}
  const hit=k=>n[k]&&!pads[k];if(now&&!now.rest){if(hit('s'))rest(true);else if(hit('a')||hit('b'))skip(false);}else if(open){if(hit('up'))move(0,-1);if(hit('dn'))move(0,1);if(hit('lf'))move(-1,0);if(hit('rt'))move(1,0);if(hit('a')||hit('s')&&open!=='pause'){body.add('pad');body.remove('touch');G.wake?.();document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((hit('b')||hit('s'))&&open==='pause')resume();else if(hit('b'))WHO.up(open);}else if(hit('s'))pause();pads=n;};requestAnimationFrame(padMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&now&&!S.test)rest(true);if(document.hidden&&!now&&!open&&G.live&&S.ph!=='title'&&!S.test)pause();});
// A short wait instead of a hole in the house, if she is faster than the connection.
let held=false;setInterval(()=>{if(S.test||now||open||!/^(start|quest|head|free)$/.test(S.ph)||G.lock&&!held||S.all&&!held)return;const miss=S.miss(G.girl.x,G.girl.y).length>0;if(miss){held=true;G.hold=true;soon(true);}else if(held){held=false;G.hold=false;soon(false);}},80);
S.menuOpen=()=>open;S.filming=()=>now?.n;S.reset=()=>store.del(SAVE);
})(window.W);
