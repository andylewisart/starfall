// The story of Chapter Five: what happens when, the films between, what is said, what is remembered, and the menus.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),K=G.K,H=G.H,TOP=G.TOP,[S0,F1,F2,F3]=G.FL,body=document.body.classList;
const [PIP,FROST,BLAZE,SPLASH,LUCKY]=G.team,ID={pip:PIP,frost:FROST,blaze:BLAZE,splash:SPLASH,lucky:LUCKY},was=G.was,IDX=['pip','frost','blaze','splash','lucky'];
// In a little cage for a moment is not the same as not found yet.
const lost=k=>!was['g-'+k],TOP5=()=>IDX.filter(k=>!lost(k)).length,with5=()=>IDX.filter(k=>!ID[k].post).length;
const S=G.story={ph:'title',t:0,seeds:new Set(),quiet:0,films:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){let no=false;try{localStorage.setItem(k,JSON.stringify(v));}catch{no=true;}const e=document.querySelector('#pause .nosave');if(e)e.hidden=!no;},del(k){try{localStorage.removeItem(k);}catch{}}};
S.looking=false;const WHO=G.players,SAVE=WHO.key('starfall-ch5'),SET=WHO.set,opt=WHO.opt(5);G.mode=G.MODES[opt.mode]?opt.mode:'gentle';
const setOpt=()=>{G.mode=opt.mode;G.volM=opt.music;G.volS=opt.sound;store.set(SET,opt);};setOpt();
G.tally=Object.assign(G.tally||{},{hits:0,falls:0,lost:0,t:0});
// ---- What she still has to do, kept between visits -------------------------------------------------------------------------
const save=()=>{if(S.free||S.test||/^(title|intro)$/.test(S.ph))return;store.set(SAVE,{v:1,ph:S.ph==='end'?'ride':S.ph,was:{...was},at:G.check?[G.check.x,G.check.y]:null,seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep();};const keep=end=>{const d=store.get(SAVE);if(d)WHO.keep(5,d,end);};S.save=save;
const has=()=>{const d=store.get(SAVE);return d&&d.v===1&&d.ph?d:null;};

// ---- The friends -------------------------------------------------------------------------------------------------------------
const send=(p,to,lair)=>{p.post=to;p.lair=!!lair;p.away=0;p.act=null;p.trick=0;p.tag=0;if(lair){[p.x,p.y]=to;p.vx=p.vy=0;}G.pickHud();};
const join=(p,quiet)=>{if(!p.post)return;p.post=null;p.lair=false;p.gone=false;p.order=0;p.call=1;body.remove('alone');if(quiet)return;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.335,1.122,1.26,1.498][p.i]);tone('bubble',.25,1.4);G.pickHud();const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
S.join=join;K.off=true;G.who=0;body.add('alone');for(const k in ID){const p=ID[k];p.post=[...G.lair[k]];p.lair=true;[p.x,p.y]=p.post;}

// ---- Loading: the rooms come in while she plays, each a little before she can get there. ----------------------------
let chain=Promise.resolve();const got=id=>!!G.placeOf(id)&&S.have.has(id);S.have=new Set([G.places[0].id,G.places[1].id]);
// What the camera sees from a spot. Nobody may look into a room that has not arrived.
const BOX=p=>p.box||(p.box=[Math.max(p.own[0],p.x0),Math.min(p.own[1],p.x0+36),Math.max(p.yo[0],p.y1-14.6),Math.min(p.yo[1],p.y1+.2)]),inView=(x,y)=>G.places.filter(p=>{const [a,b,lo,hi]=BOX(p);return Math.max(0,a-x,x-b)<11.5&&lo<y+8.2&&hi>y-3.4;}).map(p=>p.id),far=(p,x,y)=>{const [a,b,lo,hi]=BOX(p);return Math.hypot(Math.max(0,a-x,x-b),Math.max(0,lo-y,y-hi)*1.25);};
S.miss=(x,y)=>S.all||S.test?[]:inView(x,y).filter(id=>!got(id));
// First what the saved adventure needs, then, outside, the rooms in the order of the story, and in the house whatever is nearest to her.
let back=null;const bad={},next=()=>{const L=G.places.filter(p=>!S.have.has(p.id));if(!L.length)return null;const n=back?needs(back).filter(id=>!S.have.has(id)):[];if(n.length)return n[0];
  const on=/^(quest|head|free)$/.test(S.ph),s=on?[G.girl.x,G.girl.y]:back&&S.ph==='title'?spot(back):null;if(on)back=null;const v=p=>(bad[p.id]||0)*60+(s?far(p,...s):0);return L.reduce((a,p)=>v(p)<v(a)?p:a).id;};
S.soonAt=()=>back&&/^(title|intro)$/.test(S.ph)?spot(back):null;const ripe=d=>{const s=spot(d);return there(d)&&(!s||G.ready(...s));};
S.rest=()=>{back=has();const d=back,ph=d?.ph;if(d&&!spot(d))back=null;chain=chain.then(()=>G.midsRest()).catch(()=>{});
  // A new adventure opens with a film, so that comes in before the far places do.
  if(!d&&!S.free&&S.films)chain=chain.then(()=>Promise.race([fetchFilm('open'),wait(25000)])).catch(()=>{});
  let reeled=false;const reels=()=>{if(!reeled){reeled=true;films(d&&!S.free?ph:'');}};if(!back)reels();
  chain=chain.then(async()=>{for(let id;(id=next());){if(await G.bring(id))S.have.add(id);else{bad[id]=(bad[id]||0)+1;await wait(2000);}if(!back||there(back))reels();}S.all=true;reels();return G.rideBuild?.(G.scene);}).catch(e=>console.error(e));};
// A phone holds only the films that are near; a computer fetches them all, one after the other.
const NEXT=[['open','room'],['c-pip','c-lucky','c-splash','c-blaze','c-frost'],['found','little','flash'],['winds']];let reel=Promise.resolve();
const films=ph=>{const i=ph==='quest'?(TOP5()>3?2:1):ph==='head'?2:/^(ride|done)$/.test(ph)?3:0;for(const n of NEXT[i])if(!/^c-/.test(n)||lost(n.slice(2)))reel=reel.then(()=>fetchFilm(n)).catch(()=>{});};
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
  now=null;G.hold=false;G.lock=false;G.hush=false;then?.();if(now)return;G.quiet?.(false);await wait(60);for(let i=0;i<80&&!now&&G.girl&&!G.ready(G.girl.x,G.girl.y);i++)await wait(50);if(now)return;cineE.classList.remove('dark');body.remove('film');};
const skip=S.skip=sure=>{if(!now)return;if(sure||skipE.classList.contains('sure'))now.skip=true;else{skipE.classList.add('sure');clearTimeout(skip.t);skip.t=setTimeout(()=>skipE.classList.remove('sure'),2600);}};
// A film can wait, too.
const rest=S.filmRest=(on,out)=>{if(!now||!vid||on===!!now.rest||on&&(now.skip||!cineE.classList.contains('up')))return;now.rest=on;if(on){vid.pause();menu('filmrest');}else{menu(null);document.activeElement?.blur?.();if(out)now.skip=true;else vid.play().catch(()=>{});}};
skipE?.addEventListener('click',e=>{e.stopPropagation();skip(true);});cineE?.addEventListener('pointerdown',()=>skip(false));
// ---- Scenes ---------------------------------------------------------------------------------------------------------------------------
const go=(ph,o)=>{S.ph=ph;S.t=0;S.k=0;S.quiet=0;ENTER[ph]?.(o);save();if(G.small)films(ph);};S.go=go;
const put=(x,y,f=1)=>{G.at(x,y+.02);G.girl.face=f;G.girl.ground=true;G.girl.y=y;G.check={x,y};};S.put=put;
const HEAD={x:-36.4,y:F3};
const soon=on=>$('soon').classList.toggle('on',on);
const ENTER={
 start(){G.live=true;G.lock=false;put(G.start.x,G.start.y,1);G.after(1.6,()=>S.ph==='start'&&say('start'));},
 // In through the flap: he is at home.
 quest(first){G.live=true;H.next=first?70:45;if(first){G.after(1.4,()=>say('h_hall'));}},
 // The head of the owl: three little rooms where he never comes.
 head(first){G.live=true;G.houseStop();if(first){put(HEAD.x,HEAD.y,1);G.unveil=.8;}},
 ride(){G.live=true;G.trip=null;G.focus=null;G.houseStop();const f=async()=>{if(!S.all&&!S.test){G.hold=true;soon(true);while(!S.all)await wait(150);soon(false);G.hold=false;}await G.rideBuild(G.scene);if(S.ph==='ride')G.ride.start();};f();},
 end(){G.ride.stop?.();G.live=false;cine('winds',finish);},
 free(){S.free=true;G.live=true;G.houseStop();H.off=true;G.eve=1;body.remove('alone');S.t=0;G.after(1.5,()=>say('free'));}};
const COUNT=['','one','two','three','four','all'],FIRST={pip:'first_pip',splash:'first_spl',frost:'first_fro'};
// A cage is open: the film, and then there is one more of them.
S.free1=k=>{const p=ID[k];if(!lost(k)||now)return;G.girl.vx=0;cine('c-'+k,()=>{was['g-'+k]=1;const first=TOP5()===1;join(p);if(first){G.who=-1;G.choose(p.i,true);G.chose=false;}G.hud();const n=TOP5();say(COUNT[n]);if(k==='lucky')S.tellF='lk_dark';if(first&&FIRST[k])S.tellF=FIRST[k];if(first)was.train=1;if(n===5)G.noiseOff=8;G.waveAll();G.hud();films('quest');save();H.next=Math.max(H.next,40);});};
S.did=k=>{S.quiet=0;
  if(k==='flap'){if(S.ph!=='start')return;G.girl.vx=0;cine('room',()=>{was.inside=1;put(8.2,S0,-1);G.waveAll();G.unveil=.8;go('quest',true);});return;}
  if(G.FIX.includes(k)){G.after(.9,()=>say(k));G.hud();save();if(G.doneN()===5)G.after(5.4,()=>say('ready'));return;}
  if(k==='board'){if(TOP5()<5||with5()<5){say('notyet');return;}if(G.doneN()<5)return;G.girl.vx=0;cine('found',()=>go('head',true));return;}
  if(LINE[k]||SAY[k])say(k);
  if(/^(waiter|shutter|cork|furnace|ships|door)/.test(k))save();};
const finish=()=>{S.done=true;const t=store.get(SAVE)||{};store.set(SAVE,{...t,v:1,ph:'done',seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep(true);G.hold=true;G.finished=true;fillCard();menu('card');};
const fillCard=()=>{const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>{const e=document.querySelector('#card [data-n='+n+']');if(e)e.textContent=v;};set('time',m+':'+s);set('seeds',S.seeds.size+' of '+G.seedSpots.length);set('hits',q.hits+q.lost);};
// Everything as it was when she last rested.
const placeFor=([x,y])=>G.roomAt(x,y+.5);
const spot=d=>!d||!/^(quest|head|ride|done|free)$/.test(d.ph)?null:d.ph==='ride'?[43,F3]:d.ph==='head'?(d.at&&G.part(d.at[1]+.5,d.at[0])===2?d.at:[HEAD.x,F3]):d.ph!=='quest'?[4,S0]:d.at&&(G.inside(d.at[0],d.at[1]+.5)||d.at[0]>80)?d.at:[8.2,S0];
const needs=d=>{const s=spot(d);if(!s)return [];if(d.ph==='ride')return G.places.map(p=>p.id);const n=inView(...s),m=placeFor(s);return [...new Set([m,...n])].filter(Boolean);};
const there=d=>needs(d).every(got);
const ALL={inside:1,train:1,coal:1,tank:1,fire:1,ice:1,signal:1,furnace:1,ships:1,corks:7,shutters:7,'o-pip':1,'o-frost':1,'o-blaze':1,'o-splash':1,'o-lucky':1,ball:1,waterin:1,'door-s-furnace':1,'w-ball':1,'w-loft':1,'w-winter':1,'w-puddles':1,'w-kitchen':1,hoist:1,icedoor:1,'g-pip':1,'g-frost':1,'g-blaze':1,'g-splash':1,'g-lucky':1};S.ALL=ALL;
const restore=d=>{S.seeds=new Set(d.seeds||[]);for(const s of G.seeds)if(S.seeds.has(s.n)){s.got=1;s.m.visible=s.h.visible=false;}Object.assign(G.tally,d.tally||{});
  const all=/^(head|ride|done|free)$/.test(d.ph),w=all?{...ALL,...(d.ph==='head'&&d.was?.little?{little:1}:{})}:{...(d.was||{})};for(const k in ID)if(w['g-'+k])join(ID[k],true);G.thingsSet(w);if(d.ph==='start'){go('start');return;}
  G.pickHud();G.hud();const i=Math.max(0,Object.values(ID).findIndex(p=>!p.post));G.who=-1;G.who=i;G.pickHud();
  if(d.ph==='ride'){put(43,F3);go('ride');return;}if(d.ph==='head'){const a=d.at&&G.part(d.at[1]+.5,d.at[0])===2?d.at:[HEAD.x,F3];put(a[0],a[1],1);go('head');return;}if(all){put(4,S0);go('free');return;}
  const a=d.at&&G.inside(d.at[0],d.at[1]+.5)||d.at&&d.at[0]>80?d.at:[8.2,S0];put(a[0],a[1],1);go('quest');};S.restore=restore;

// ---- Every moment -----------------------------------------------------------------------------------------------------------------------
const at=(g,x,y,r)=>Math.abs(g.x-x)<r&&Math.abs(g.y-y)<.6&&g.ground;
const STEP={
 title(){G.focus={x:-90.5,y:6.9,vh:14.2,t:.5};},intro(){},start(){},
 quest(dt,g){},
 head(dt,g){if(now||G.trip)return;if(!was.little&&at(g,1.5,F3,1.5)){g.vx=0;was.little=1;cine('little',()=>{put(2.2,F3,1);save();});}
   if(was.little&&at(g,30.4,37.02,2.6)){g.vx=0;G.songReady?.('chase');cine('flash',()=>go('ride'));}},
 ride(dt,g){if(G.ride.over&&!now){G.ride.over=false;go('end');}},
 end(){},free(){}};
G.onLost=()=>{};

// ---- Lines ---------------------------------------------------------------------------------------------------------------------------------------
const touch=(a,b,c)=>()=>body.contains('touch')?a:body.contains('pad')?b:c;
const SAY={wait:'The next room is still loading. One moment.',seeds:'We found every single wish seed!',
 owl:'The king’s brass owl! Stay out of its light, or it dives.',bubfoe:'The owl is stuck in a bubble!',iceowl:'Its gears are frozen!',hotowl:'Too hot! It flies off to cool down.',wetowl:'Water in its eyes! It can’t see her.',
 tidy:'The king’s servant tidies everything away. Dragons too!',bubtidy:'Up it goes! It can’t tidy anything from up there.',icetidy:'Frozen stiff. A good thing to stand on.',hottidy:'Overheated! It runs and runs.',wettidy:'Wheee! It has no grip on a wet floor.',tiptidy:'Tipped over, like a beetle.',
 two:'It has counted more than one! Now it calls the king.','see-owl':'That owl only counts. One is allowed. When it looks up, stand still.',icecowl:'Frozen. It can’t count now.',hotcowl:'That made it angry.',wetcowl:'Its glasses are all wet!',spincowl:'Round and round. Now it looks the other way.',
 icemoth:'Too cold to flap.',blowmoth:'Off they flutter. They will be back.',moths:'Dusk moths! They sit on the light until it goes out.',cinder:'A live coal! Water puts it out.',steamcin:'Out, with a hiss.',
 'hit-dragons':'Oh no, what a fright! Come back soon, little one.','lost-dragons':'Back at the last lantern. And everybody is here again.',last:'They have all fled! Quick, hurry!',rest:'That dragon needs a breath first.',
 drop:touch('Pull the stick down to drop through a shelf.','Stick down to drop through a shelf.','↓ drops down through a shelf.'),
 dive:touch('Pull the stick down to dive. Jump to leap out of the water.','Stick down to dive. A to leap out of the water.','↓ to dive. Space to leap out of the water.')};
// These are said aloud. A line without a name is Lorelei's. With names: whoever is there says it, the first before the others.
const LINE={
 start:'Just me and the wand, then. Five windows. Five dragons.',
 h_basket:'That basket goes up to the flap. Somebody only has to turn the handle.',
 basket:'Going up!',
 h_hall:'Five doors, five lights. Who do I fetch first?',
 coming:'He’s coming! Behind something big, quick!',
 safe:'He walked right past me.',
 cupboard:'A cupboard. He put me in a cupboard!',
 cupboard2:'He could have thrown me out. He only tidied me away.',
 caged:'He took one of us back! It can’t be far.',
 noise:'Shh, drum! He hears everything.',
 eyes:'The pictures are looking at me.',
 h_ball:'A ball track! If it rolls the right way, it hits that golden lever.',
 ballwrong:'Wrong bend. I have to turn another flap.',
 ballright:'Bullseye!',
 h_loft:'All these kites, and not a breath of wind. Those shutters are shut tight.',
 loft:'They’re waking up! I can hang on to them.',
 h_puddles:'He keeps puddles in jars. Puddles!',
 corks:'It’s filling up! Pull another one!',
 h_scale:'If something heavy sits on that side, I go up on this one.',
 light:'Not heavy enough.',
 heavy:'Too heavy! He must have heard that.',
 h_winter:'Snow globes. I bet it really snows if I turn one.',
 snow:'Climb, before it melts!',
 one:'One. Four to go.',
 two:'That’s two of us now. I mean, three.',
 three:'Three! We’re getting loud.',
 four:'Only one more!',
 first_pip:{pip:'I can hear the others. I’ll show you! Well, you show me.'},
 first_spl:{spl:'So, like, who’s next?'},
 first_fro:{fro:'Quietly now. He counts his steps. I counted them too.'},
 h_wagon:{pip:'The wagon’s stuck up on that shelf. I could float it down!',lor:'The little wagon is stuck on top of that shelf. If only it could float.'},
 h_tank:{spl:'That tank’s bone dry, dude. I can fix dry.',lor:'The water tank is empty.'},
 h_fire:'The little engine is stone cold. It needs a fire.',
 h_gap:{fro:'A leaking pipe, and a gap in the rails. I see a bridge.',lor:'The rails are broken, right where that pipe is dripping.'},
 h_red:'Red. The train can’t leave while that’s red. Where does the wire go? All the way up!',
 h_signal:'This is where the wire ends! It’s stuck on red. It would take a real storm to turn it.',
 wagon:{pip:'Ta-daa! Parked it.'},
 tank:{spl:'Full to the brim, dude.'},
 fire:'It’s purring!',
 gap:{fro:'Cold, smooth and perfectly level.'},
 signal:'Green! Down there too! Now the train can go!',
 hark:'He heard that! Hide!',
 book:'Two little lights, every single night. He drew them all. And then the lamps go out. And there aren’t any more.',
 scope:'It’s full of cobwebs. And it’s looking at a closed curtain. Nobody has looked through it for a long time.',
 ready:'Fire, water, wagon, bridge, signal. All aboard!',
 notyet:'We don’t leave without everybody.',
 h_music:'A music box as big as a barrel. I shouldn’t. Should I?',
 music:'He’s stopped. He’s listening to it!',
 music2:{pip:'He knows that song.'},
 h_furnace:'The furnace is out. No wonder this house is so cold.',
 furnace:'Listen. Warm air is going up through the whole house.',
 ships:'The water from the cellar! The ships are floating!',
 h_ice:'That door is all ice. It wants somebody warm.',
 h_winch:'So that’s where all the chains go. What does he want with them?',
 h_sixth:'Another cage. It’s so big. And nobody has ever been in it.',
 h_map:'Every island has a thread. Except that one.',
 h_lamp:'A great big lamp. Somebody covered it up.',
 quietroom:{pip:'Why is everything so small in here?'},
 rail_go:'Hold on tight!',
 rail_back:{pip:'He’s right behind us!'},
 rail_jump:'Jump!',
 rail_frost:{fro:'I’ve got the gap!'},
 rail_fire:'More steam, Blaze!',
 rail_water:{spl:'Cinders on the track! Mine!'},
 rail_wind:'Lucky, the points!',
 rail_pip:{pip:'Big bubble!'},
 rail_hit:'Ow! Keep going!',
 rail_again:'Once more! Faster!',
 rail_door:'The door! Heads down!',
 free:'He’s out in the yard. We have the whole house to ourselves.',
 all:'All five. Back to the big hall, quick!'
};
S.table=LINE;
// Who says it now, what, and which recording that is.
const voiceOf=k=>{const m=MORE[k];if(m){const d={luc:LUCKY,fro:FROST}[m[0]];return d.post||d.away>0?null:[m[0],m[1],k];}const l=LINE[k];if(!l)return null;if(typeof l==='string')return ['lor',l,k];const P={pip:PIP,spl:SPLASH,fro:FROST};for(const w in l)if(w==='lor'||!P[w].post)return [w,l[w],w==='lor'?k+'_lor':k];return null;};
const TOLD=new Set(['hit-dragons', 'lost-dragons', 'last', 'seeds', 'owl', 'rest', 'dive', 'drop', 'see-owl', 'two', 'tidy', 'moths', 'cinder']);const MORE={'lk_dark':['luc','It was dark in there. I counted my whiskers. Twice.']},AFTER={};let sayT=0;S.said=d=>{if(sayT>0)sayT=Math.max(sayT,d+.3);};const ONCE=/^(hark|owl|bubfoe|iceowl|hotowl|wetowl|tidy|bubtidy|icetidy|hottidy|wettidy|tiptidy|cinder|steamcin|icecowl|hotcowl|wetcowl|spincowl|icemoth|blowmoth|hit-dragons|h_|see-|moths|rest|notyet|noise|eyes|light|heavy|music2|ships|drop|ballwrong|corks|loft|snow|quietroom)/,once={};
const say=G.say=k=>{const e=$('say'),v=voiceOf(k);if((LINE[k]||MORE[k])&&!v)return;const w=v?v[1]:typeof SAY[k]==='function'?SAY[k]():SAY[k];if(!e||!w||S.ph==='title'||now)return;if(!v&&k!=='wait'&&sayT>.8&&LINE[S.saidNow])return;if(ONCE.test(k)){const again=k[1]==='_'?55:k==='notyet'?14:/^(noise|eyes|light|heavy|ballwrong|corks|snow|hark)$/.test(k)?26:9999;if(once[k]&&G.time()-once[k]<again)return;once[k]=G.time()||1;}
  e.textContent=w;for(const c of ['luc','gol','pip','spl','lor','fro'])e.classList.toggle(c,(v?.[0]||(TOLD.has(k)?'lor':''))===c);e.classList.add('on');body.add('saying');sayT=Math.max(G.ride?.on?2.2:4.2,w.length*(G.ride?.on?.055:.075));S.saidNow=k;(S.log=S.log||[]).push(k);if(v)G.voice?.(v[2]);else if(TOLD.has(k))G.voice?.(k);};S.lines=[...Object.keys(LINE),...Object.keys(MORE)];

// ---- Where to go next: shown only when nothing has happened for a while ----------------------------------------------------------------------------
// Every riddle of the house says for itself where it goes on: G.aims[name]() -> [x, y] or nothing.
const goals=()=>{const L=[];if(G.smallCages.length)return G.smallCages.map(c=>[c.x,c.y]);if(S.ph==='start')return [G.aims.hoist?.()||[-45,S0]];if(S.ph==='head')return [was.little?[30.4,37.02]:[1.5,F3]];if(S.ph!=='quest')return L;
  if(G.doneN()===5&&TOP5()===5)return [G.aims.board?.()||[14,S0]];for(const k of IDX)if(lost(k)){const a=G.aims[k]?.();if(a)L.push(a);}
  for(const [k,d] of [['coal','pip'],['tank','splash'],['fire','blaze'],['ice','frost'],['signal','lucky']])if(!was[k]&&!lost(d)){const a=G.aims[k]?.();if(a)L.push(a);}return L;};S.goals=goals;
let wayT=0,wayQ=null;const goal=S.goal=()=>{let b=null;const h={lucky:!LUCKY.post,fire:!BLAZE.post};for(const [x,y] of goals()){const r=G.wayTo(x,y,h);if(!b||r.cost<b.cost){b=r;S.aimAt=[x,y];}}return b?.at||null;};
const wayE=$('way'),V3=new T.Vector3();const stepWay=dt=>{if(!wayE)return;S.quiet+=dt;const lim={start:G.D.soft?9:24,head:12}[S.ph]??(G.smallCages.length?5:G.D.soft?16:50),g=G.girl,on0=S.quiet>lim&&G.live&&!G.trip&&!now&&!G.ride?.on&&H.s==='off';if(!on0)wayQ=null;else if((wayT-=dt)<=0||!wayQ){wayT=.35;wayQ=goal();}const q=wayQ;let on=false;if(q){V3.set(g.x,g.y+1,0).project(G.cam);const x=(V3.x+1)/2*innerWidth,y=(1-V3.y)/2*innerHeight,dx=q[0]-g.x,dy=q[1]-g.y-1,d=Math.hypot(dx,dy);if(d>(q[2]?1.1:3.0)){const a=Math.atan2(-dy,dx),r=Math.min(innerHeight*.23,150);wayE.style.transform=`translate(${(x+Math.cos(a)*r).toFixed(1)}px,${(y+Math.sin(a)*r).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`;on=true;}else if(!q[2])S.quiet=Math.min(S.quiet,lim-3);}wayE.classList.toggle('on',on);};

// ---- Which dragon could help here? Never chosen for her: only a glow round its picture, after she has had time to think. --------------------------------------------
G.wantNow=()=>{const g=G.girl,ok=i=>!G.team[i].post&&!(G.team[i].away>0);if(G.ride?.on){const n=G.ride.needs?.();return n?IDX.indexOf(n.need):-1;}if(S.ph!=='quest'&&S.ph!=='free')return -1;
  for(const f of G.wants){const i=f(g);if(i>=0)return ok(i)?i:-1;}return -1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=G.wantNow(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.team[w].post||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.rush?.25:G.chose?6:3.5)*(G.D.soft?.6:1.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
// A word about the riddle in front of her, if she stays with it. G.hints: {k: which words, on(g): is she there, gentle, brave: seconds}
const near={};const riddle=dt=>{const g=G.girl;if(S.tellF&&sayT<=0&&!now){say(S.tellF);S.tellF='';}if(!/^(start|quest|head|free)$/.test(S.ph)||H.s!=='off')return;
  for(const h of G.hints){near[h.k]=h.on(g)?(near[h.k]||0)+dt:0;if(near[h.k]>(G.D.soft?h.gentle??1:h.brave??4)&&sayT<=0&&!G.trip&&!now){say(h.k);near[h.k]=-40;return;}}};
const tipE=$('tip'),castE=document.querySelector('#pads [data-k=cast]'),jumpE=document.querySelector('#pads [data-k=jump]');tipE?.addEventListener('pointerdown',e=>{const k=tipE.dataset.k;if(!tipE.classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(k==='q'){if(hinted>=0)G.choose(hinted);}else G.press1?.(k==='x'?'cast':k==='j'?'jump':'pip');});let tipK='';const WORD=['Bubble','Freeze','Fire','Water','Wind'];const tipStep=()=>{if(!tipE)return;const g=G.girl;let k='',x=0,y=0,word='';const w=G.wantNow(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act,q=G.girl.rib?null:G.flood?.rib;
  if(G.live&&!G.trip&&!now&&S.ph!=='title'&&H.s!=='take'){
    const h=G.ride?.on?null:G.handAt(g);if(h){k='x';x=h.x;y=h.y+2.5;word=h.word;}
    else if(front&&(w!==1||G.ride?.on||G.aim('frost',g))){k='e';x=g.x;y=g.y+2.9;word=WORD[w];}
    else if(hinted>=0&&!(G.chose&&!G.D.soft)){k='q';x=g.x;y=g.y+2.9;word=(body.contains('touch')?'Tap ':'Choose ')+G.team[hinted].name;}
    else if(q&&!G.ride?.on&&(H.s==='off'||!g.ground)&&!/^(walk|look|take)$/.test(H.s)&&(!g.ground||S.ph==='start'||(G.swings||0)<(G.D.soft?8:3))){k='j';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}}
  if(k){V3.set(x,y,0).project(G.cam);const px=clamp((V3.x+1)/2*innerWidth,Math.max(76,innerWidth*.08),innerWidth-Math.max(76,innerWidth*.08)-(innerWidth>innerHeight&&(1-V3.y)/2<.2?110:0));let Y=clamp((1-V3.y)/2,body.contains('touch')?.27:.10,.84)*innerHeight;tipE.style.transform=`translate(${px.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  {const c=k==='x'?word:'';if(castE&&castE.textContent!==c)castE.textContent=c;}{const j=k==='j'?'Swing':'Jump';if(jumpE&&jumpE.textContent!==j)jumpE.textContent=j;}body.toggle('hand',k==='x');body.toggle('swing',k==='j');body.toggle('press',k==='e');};

const lampsStep=g=>{if(!G.live||G.trip||!g.ground||G.hushed||G.ride?.on)return;const r=G.D.soft?1.8:.95;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}G.check={x:q.x,y:g.y};}};
let saveT=0;G.levelStep=(dt,time,g)=>{if(!now){S.t+=dt;if(G.live&&S.ph!=='title')G.tally.t+=dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  // Whatever happens, she never falls out of the world.
  if(!G.trip&&G.live&&!G.ride?.on&&(g.y<G.zone(g.y,g.x).y0-2.2||!isFinite(g.x+g.y))){G.trip={k:'back',t:0};S.saved=(S.saved||0)+1;g.vy=0;if(!isFinite(g.x+g.y)){g.x=G.start.x;g.y=G.start.y;}}
  G.frame=null;if(G.cheer>0)G.cheer-=dt;G.thingStep(dt,time,g);if(!now)STEP[S.ph]?.(dt,g);lampsStep(g);G.awayHud?.();hintStep(dt);riddle(dt);tipStep();stepWay(dt);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');body.remove('saying');const a=AFTER[S.saidNow];if(a&&!now&&!G.finished&&!/^(title|intro)$/.test(S.ph)){S.saidNow='';say(a);}}
  if((saveT+=dt)>8){saveT=0;save();}
  // At the edge of what has arrived so far.
  if(G.waitAt>0){G.waitAt-=dt;if(G.live&&sayT<=0&&!G.ride?.on)say('wait');}};
G.tune=()=>{const p=S.ph,g=G.girl;if(p==='ride')return 'chase';if(G.boxT>0)return '';if(p==='head'||p==='end')return p;if(p==='title'||p==='intro'||p==='start'||!G.inside(g.x,g.y))return 'out';return TOP5()>=3||p==='free'?'awake':'quiet';};
// How still the music is: 1 the quiet version, while he is about or the ride has gone wrong; 2 softer still, while he looks.
G.still=()=>G.ride?.on?+(G.ride.out>0):/^(look|take|hark)$/.test(H.s)?2:+/^(warn|walk|come|listen)$/.test(H.s);

// ---- Menus: title, pause and the card at the end. Arrow keys, a controller, a mouse or a finger. --------------------------------------------------------------------
let open=null;const btns=()=>open?[...$(open).querySelectorAll('button,input')].filter(b=>!b.hidden&&b.offsetParent!==null):[];
const names={gentle:'Gentle',brave:'Brave'},paintOpts=()=>{for(const b of document.querySelectorAll('[data-o]')){const k=b.dataset.o;b.innerHTML=k==='mode'?'<span>Adventure</span><b>'+names[opt.mode]+'</b>':k==='music'?'<span>Music</span><b>'+(opt.music?'On':'Off')+'</b>':'<span>Sounds</span><b>'+(opt.sound?'On':'Off')+'</b>';}for(const e of document.querySelectorAll('.modewhy'))e.textContent=opt.mode==='gentle'?'He hears badly, more time to hide, dragons come back quickly':'He hears everything, less time to hide, dragons stay away longer';};
const menu=G.menu=n=>{if(open)$(open).classList.remove('on');open=n;body.toggle('menu',!!n);if(n){$(n).classList.add('on');paintOpts();let tries=0;const pick=()=>{const e=$(n);if(open!==n||e.contains(document.activeElement))return;btns().find(b=>b.tagName==='BUTTON')?.focus({preventScroll:true});if(!e.contains(document.activeElement)&&tries++<40)setTimeout(pick,25);};setTimeout(pick,40);}};
const pause=G.pause=()=>{if(now||open||G.live===false||S.ph==='title')return;G.hold=true;G.quiet?.(true);save();WHO.rest(S.free);menu('pause');},resume=()=>{menu(null);G.quiet?.(false);G.hold=false;};
const begin=d=>{G.wake?.();menu(null);S.ph='intro';if(!d){S.free=false;back=null;store.del(SAVE);cine('open',()=>go('start'));return;}
  // Wait until the place where she rested is here.
  const start=()=>{G.lock=false;soon(false);restore(d);};if(ripe(d)){start();return;}soon(true);const z=setInterval(()=>{if(ripe(d)){clearInterval(z);start();}},100);};
const again=ph=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:1,ph});
  // Everything is already here: straight on, without loading the house a second time.
  if(S.all&&!now){menu(null);G.finished=false;S.done=false;S.free=false;G.hold=false;G.lock=false;G.trip=null;G.focus=null;G.shush?.();sayT=Math.min(sayT,.05);S.saidNow='';G.quiet?.(false);H.off=false;restore({...store.get(SAVE),ph});return;}
  try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();};
const anew=()=>WHO.fresh(5,SAVE);const ACT={...WHO.act,play:()=>has()?anew():begin(null),cont:()=>begin(has()),resume,mode:()=>{opt.mode=opt.mode==='gentle'?'brave':'gentle';setOpt();paintOpts();},music:()=>{opt.music=opt.music?0:1;setOpt();paintOpts();},sound:()=>{opt.sound=opt.sound?0:1;setOpt();paintOpts();},
 lantern:()=>{resume();const R=G.ride;if(R?.on&&!now){if(!R.over&&!R.loop&&!R.end&&!(R.out>0))R.out=.01;}else if(!G.trip&&!now&&!R?.on)G.trip={k:'lost',t:0};},title:()=>{save();location.reload();},again:anew,next:()=>{WHO.next();location.href='../the-great-wheel/';},ride:()=>again('ride'),free:()=>again('free')};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-do]');if(!b)return;e.stopPropagation();tone('star',.2,1.2);ACT[b.dataset.do]?.(b);});
WHO.init(menu,()=>open);
S.title=()=>{const d=has();G.lock=true;S.ph='title';G.live=true;if(d)S.free=/^(done|free)$/.test(d.ph);WHO.title(d,'Explore the house',begin);};
// A close look at something she has found. Any key puts it back.
const lookE=$('look');let lookT=0;const unlook=()=>{if(!S.looking||performance.now()-lookT<700)return;S.looking=false;G.lock=false;lookE.classList.remove('on');tone('cloth',.3,1.2);};
S.look=(f,k)=>{if(S.looking||now||open||G.trip)return;S.looking=true;G.lock=true;G.girl.vx=0;lookT=performance.now();const i=lookE.querySelector('img'),n=f+'.webp';if(!i.src)i.src=(G.AT?.[n]||'art/')+n;lookE.classList.add('on');tone('cloth',.4,.9);say(k);};S.unlook=unlook;lookE?.addEventListener('pointerdown',e=>{e.stopPropagation();unlook();});
S.save=save;const move=(x,y,tab)=>{if(!open)return;WHO.walk(btns(),x,y,tab);tone('bubble',.10,1.8);};
addEventListener('keydown',e=>{const c=e.code;if(now&&!now.rest){if(c==='KeyF')return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat){if(c==='Escape'||c==='KeyP')rest(true);else skip(false);}return;}if(S.looking){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)unlook();return;}
  if(open&&WHO.typing(e,move))return;
  if(!open){if((c==='Escape'||c==='KeyP')&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();pause();}return;}
  if(e.ctrlKey||e.metaKey||c==='KeyF')return;e.stopImmediatePropagation();G.wake?.();const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],Tab:[0,e.shiftKey?-1:1,true]}[c];if(d){e.preventDefault();move(...d);}else if(c==='Enter'||c==='Space'||c==='KeyX'){e.preventDefault();if(!e.repeat)document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((c==='Escape'||c==='KeyP')&&open==='pause'){e.preventDefault();resume();}else if(c==='Escape'&&WHO.up(open))e.preventDefault();},true);
let pads={};const padMenu=()=>{requestAnimationFrame(padMenu);let l=[];try{l=navigator.getGamepads?.()||[];}catch{}const n={};for(const p of l){if(!p?.connected||p.mapping!=='standard')continue;const b=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;n.up=n.up||b(12)||y<-.6;n.dn=n.dn||b(13)||y>.6;n.lf=n.lf||b(14)||x<-.6;n.rt=n.rt||b(15)||x>.6;n.a=n.a||b(0)||b(2);n.b=n.b||b(1);n.s=n.s||b(9);}
  const hit=k=>n[k]&&!pads[k];if(S.looking){if(hit('a')||hit('b')||hit('s'))unlook();}else if(now&&!now.rest){if(hit('s'))rest(true);else if(hit('a')||hit('b'))skip(false);}else if(open){if(hit('up'))move(0,-1);if(hit('dn'))move(0,1);if(hit('lf'))move(-1,0);if(hit('rt'))move(1,0);if(hit('a')||hit('s')&&open!=='pause'){body.add('pad');body.remove('touch');G.wake?.();document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((hit('b')||hit('s'))&&open==='pause')resume();else if(hit('b'))WHO.up(open);}else if(hit('s'))pause();pads=n;};requestAnimationFrame(padMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&now&&!S.test)rest(true);if(document.hidden&&!now&&!open&&G.live&&S.ph!=='title'&&!S.test)pause();});
// A short wait instead of a hole in the house, if she is faster than the connection.
let held=false;setInterval(()=>{if(S.test||now||open||S.looking||!/^(start|quest|head|free)$/.test(S.ph)||G.lock&&!held||S.all&&!held)return;const miss=S.miss(G.girl.x,G.girl.y).length>0;if(miss){held=true;G.hold=true;soon(true);}else if(held){held=false;G.hold=false;soon(false);}},80);
S.menuOpen=()=>open;S.filming=()=>now?.n;S.reset=()=>store.del(SAVE);
})(window.W);
