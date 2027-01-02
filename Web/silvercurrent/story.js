// The story of Chapter Three: what happens when, the films between, what is said, what is remembered, and the menus.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),K=G.K,HY=G.HY,TY=G.TY,TOP=G.TOP,body=document.body.classList;
const [PIP,FROST,BLAZE,SPLASH,LUCKY]=G.team,ID={pip:PIP,frost:FROST,blaze:BLAZE,splash:SPLASH,lucky:LUCKY},FILM={pip:'pip',frost:'fish',blaze:'blaze',splash:'tub',lucky:'lucky'},TOWER=['cave','pump','stair','top'],F=G.flood,sea=G.sea,was=G.was,TOP5=()=>Object.values(ID).filter(p=>!p.post).length;
const S=G.story={ph:'title',t:0,seeds:new Set(),quiet:0,films:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){let no=false;try{localStorage.setItem(k,JSON.stringify(v));}catch{no=true;}const e=document.querySelector('#pause .nosave');if(e)e.hidden=!no;},del(k){try{localStorage.removeItem(k);}catch{}}};
const WHO=G.players,SAVE=WHO.key('starfall-ch3'),SET=WHO.set,opt=WHO.opt(3);G.mode=G.MODES[opt.mode]?opt.mode:'gentle';
const setOpt=()=>{G.mode=opt.mode;G.volM=opt.music;G.volS=opt.sound;store.set(SET,opt);};setOpt();
G.tally=Object.assign(G.tally||{},{hits:0,falls:0,lost:0,t:0});

// ---- What she still has to do, kept between visits -------------------------------------------------------------------------
const save=()=>{if(S.free||S.test||/^(title|intro)$/.test(S.ph))return;store.set(SAVE,{v:2,ph:S.ph==='climb'?'tower':S.ph==='end'?'tide':S.ph,found:Object.keys(ID).filter(k=>!ID[k].post),was:{...was},at:G.check?[G.check.x,G.check.y]:null,seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep();};const keep=end=>{const d=store.get(SAVE);if(d)WHO.keep(3,d,end);};S.save=save;
const has=()=>{const d=store.get(SAVE);return d&&d.v===2&&d.ph?d:null;};

// ---- The friends -------------------------------------------------------------------------------------------------------------
const send=(p,to,lair)=>{p.post=to;p.lair=!!lair;p.away=0;p.act=null;p.trick=0;p.tag=0;if(lair){[p.x,p.y]=to;p.vx=p.vy=0;}G.pickHud();};
const join=(p,quiet)=>{if(!p.post)return;p.post=null;p.lair=false;p.gone=false;p.order=0;p.call=1;body.remove('alone');if(quiet)return;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.335,1.122,1.26,1.498][p.i]);tone('bubble',.25,1.4);G.pickHud();const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
K.off=true;G.who=3;body.add('alone');for(const k in ID){const p=ID[k];p.post=G.lair[k];p.lair=true;[p.x,p.y]=p.post;}S.after=()=>/^(tide|end|done|free)$/.test(S.ph);

// ---- Loading: the parts of the harbour come in while she plays, each a little before she can get there. ----------------------------
let chain=Promise.resolve();const got=id=>!!G.placeOf(id)&&S.have.has(id);S.have=new Set(['town','hill']);
const bring=ids=>{for(const id of ids)chain=chain.then(async()=>{if(S.have.has(id))return;if(await G.bring(id))S.have.add(id);else setTimeout(()=>bring([id]),5000);});return chain;};
S.rest=()=>{const d=has(),ph=d?.ph;
  // A new adventure opens with a film, so that comes in before the far places do.
  if(!d&&!S.free&&S.films)chain=chain.then(()=>Promise.race([fetchFilm('open'),wait(25000)])).catch(()=>{});
  const L=['pier','bed','bedup','reef','deep','mill','millup','rock','light','kiln'],up=ph==='quest'&&d.was?.one&&d.was?.two&&d.was?.three;
  bring(ph==='tower'?[...TOWER,...L]:up?['pier','bed',...TOWER,...L]:[...L,...TOWER]);chain.then(()=>S.all=true);films(d&&!S.free?ph:'');};
// A phone holds only the films that are near; a computer fetches them all, one after the other.
const NEXT=[['open','tub'],['fish','lucky','blaze','pip'],['sea','king']];let reel=Promise.resolve();
const films=ph=>{const i=ph==='quest'?(G.doneN()>1?2:1):/^(tower|climb|tide|done)$/.test(ph)?2:0;for(const n of NEXT[i])reel=reel.then(()=>fetchFilm(n)).catch(()=>{});};
const toTower=S.toTower=()=>films('tower');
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
const CAVE={x:-9.2,y:TY};
const ENTER={
 start(){G.live=true;G.lock=false;put(G.start.x,G.start.y,1);},
 quest(first){G.live=true;if(first){say('found-splash');S.tell=5.6;}},
 // In the dry cave at the foot of the tower. Nothing hurries her yet.
 tower(){G.live=true;G.trip=null;G.towerReset();put(CAVE.x,CAVE.y,1);G.after?.(1.2,()=>S.ph==='tower'&&say('tower'));if(G.small)films('tower');},
 climb(){say('climb');},
 tide(quick){G.live=true;G.trip=null;G.focus=null;G.towerReset();G.tide(1,true);G.foesHome();G.nightK=0;put(17.2,3.68,-1);G.unveil=.6;G.after?.(1,()=>S.ph==='tide'&&say('tide'));S.tellT=7;},
 end(){G.live=false;cine('king',finish);},
 free(){S.free=true;G.live=true;G.tide(1,true);body.remove('alone');S.t=0;G.after?.(1.5,()=>say('free'));}};
S.did=k=>{S.quiet=0;const g=G.girl;
  if(k==='jetride'){say('fountain');return;}if(k==='fountain'){save();return;}
  if(/^chain-/.test(k)){G.cheer=5;say(k);if(k==='chain-1')G.loadKing?.();if(k==='chain-2'){S.kingT=4.2;films('quest');}if(k==='chain-3')toTower();}
  else if(k==='enter'){if(!G.towerIn())say('wait');else if(!G.trip)G.trip={k:'go',t:0,to:{x:CAVE.x,y:CAVE.y,face:1},then:()=>go('tower')};return;}
  else if(k==='climb')go('climb');else if(k==='red'||k==='glows'){if(!S.saidHot||S.t-S.saidHot>40){S.saidHot=S.t;say(k);}}
  else if(k!=='ribbon'&&(PIPS[k]||SAY[k]))say(k);
  if(/^(chain|door-open|wall|tide|brake$|plug|lock)/.test(k))save();};
const finish=()=>{S.done=true;const t=store.get(SAVE)||{};store.set(SAVE,{...t,ph:'done',seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep(true);G.hold=true;G.finished=true;fillCard();menu('card');};
const fillCard=()=>{const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>{const e=document.querySelector('#card [data-n='+n+']');if(e)e.textContent=v;};set('time',m+':'+s);set('seeds',S.seeds.size+' of '+G.seedSpots.length);set('hits',q.hits+q.lost);};
// Everything as it was when she last rested.
const partOf=(y,x)=>G.part(y,x),placeFor=([x,y])=>G.places.find(p=>y>=p.yo[0]&&y<p.yo[1]&&x>=Math.max(p.x0,p.own[0])&&x<p.own[1])?.id;
const needs=d=>d.ph==='tower'?TOWER:d.ph==='tide'?['pier','bed']:d.ph==='quest'&&d.at?[placeFor(d.at)]:[];
const there=d=>needs(d).every(got);
const restore=d=>{S.seeds=new Set(d.seeds||[]);for(const s of G.seeds)if(S.seeds.has(s.n)){s.got=1;s.m.visible=s.h.visible=false;}Object.assign(G.tally,d.tally||{});
  if(d.ph==='start'){go('start');return;}
  const all=/^(tower|tide|done|free)$/.test(d.ph);for(const k in ID)if(all||d.found?.includes(k))join(ID[k],true);
  G.thingsSet(all?{one:1,two:1,three:1,wall:1,door:1,fount:1,brake:1,plug:1,lock:1}:{...d.was});
  G.pickHud();G.hud();let i=3;if(SPLASH.post)i=Math.max(0,Object.values(ID).findIndex(p=>!p.post));G.who=-1;G.who=i;G.pickHud();
  if(d.ph==='tower'||d.ph==='tide'){go(d.ph);return;}if(all){put(-60.2,2.72);go('free');return;}
  const a=d.at||[-52.6,2.72];put(a[0],a[1],1);go('quest');};S.restore=restore;

// ---- Every moment -----------------------------------------------------------------------------------------------------------------------
const hearts=(k,p,g,r)=>Math.hypot(g.x-p.x,(g.y+.9-p.y)*.85)<r;
const STEP={
 title(){G.focus={x:-56.4,y:8.6,vh:14.2,t:.5};},intro(){},
 start(dt,g){if(!G.trip&&!now&&hearts('splash',SPLASH,g,1.7)&&(g.ground||g.air<.1)){g.vx=0;cine('tub',()=>{join(SPLASH);G.who=0;G.choose(3,true);G.chose=false;G.check={x:-52.6,y:2.72};go('quest',true);});}},
 quest(dt,g){if(S.tell>0&&(S.tell-=dt)<=0)say('chains');
   // His shadow, far off: no danger, but everybody holds their breath.
   if(S.kingT>0&&partOf(g.y,g.x)===1&&!G.trip&&!now&&(S.kingT-=dt)<=0){if(sayT>0||!G.kingHere){S.kingT=.5;G.loadKing?.();}else{G.callKing(g.x,'first',5.6);G.after?.(1.2,()=>say('king'));}}
   if(!G.trip&&!now&&G.live&&!g.rib&&(g.ground||g.air<.1)){for(const [k,r] of [['frost',1.75],['blaze',1.8],['pip',2.0],['lucky',4.4]])if(ID[k].post&&(k!=='lucky'||G.works.line.homeT>.7)&&Math.hypot(g.x-G.lair[k][0],(g.y+.9-G.lair[k][1])*.85)<r){found(k,g);break;}}},
 tower(){},
 climb(dt,g){if(!now&&!G.trip&&g.y>TY+41.4&&g.ground){G.floodEnd();g.vx=0;cine('sea',()=>go('tide'));}},
 tide(dt,g){if(S.tellT>0&&(S.tellT-=dt)<=0)say('dive');if(!now&&!g.inSea&&g.x<sea.a-.2&&g.y>2.2){S.home=(S.home||0)+dt;G.cheer=3;if(S.home>.4)G.focus={x:-38.6,y:4.2,vh:9.6,t:.4};if(S.home>2.6&&g.ground){S.home=0;g.vx=0;go('end');}}else S.home=0;},
 end(){},free(){}};
const found=(k,g)=>{g.vx=0;const p=ID[k];if(!p.post||now)return;cine(FILM[k],()=>{join(p);say(TOP5()===5?'all-five':'found-'+k);if(TOP5()===5)S.tellF='found-'+k;save();});};
// The sea caught her with no dragon left: back to the last lantern, and it starts again from below.
G.onLost=s=>{if(S.ph==='climb'&&s.y>30){F.L=Math.min(F.L,s.y-5.6);F.back=0;F.step=s.y;F.push=1.6;F.ice=0;F.kids++;F.fly=null;}};

// ---- Lines ---------------------------------------------------------------------------------------------------------------------------------------
const SAY={coal:'Ow! Hot, hot, hot!',wait:'The next part is still loading. One moment.',seeds:'We found every single wish seed!',lever:'The tide lever. It’s locked for now.',warmup:'Warm air! Jump in, it carries her up.',free:'The lever on the quay changes the tide.',brake:'Clank! Now the wheel is free to turn.',fewer:'It blows me out again! Down there it takes all five of you.',brakeon:'The wheel is stuck. The brake on the other roof is holding the line.',draught:'A warm draught! Stand still, and it carries us up.','tide-in':'Here comes the sea!','tide-out':'Out goes the sea!',
 owl:'The king’s brass owl! Stay out of its light, or it dives.',bubfoe:'The owl is stuck in a bubble!',iceowl:'Its gears are frozen!',hotowl:'Too hot! It flies off to cool down.',wetowl:'Water in its eyes! It can’t see her.',steamcin:'Psst! Out goes the little cinder.',balloon:'Up it goes!',
 heavy:'Much too heavy for a bubble.',iceram:'Slippery! It can’t stop.',hotram:'Now it’s cross.',wetram:'Water in the works!',icemoth:'Too cold to flap.',blowmoth:'Off they flutter. They will be back.',
 'hit-dragons':'Oh no, what a fright! Come back soon, little one.','lost-dragons':'Back at the last lantern. And everybody is here again.',last:'They have all fled! Quick, hurry!',rest:'That dragon needs a breath first.',
 holdsea:'Frozen! It won’t hold for long.',stairs:'Stairs of ice!',boiler:'Hot! Stand on the lid.',boilsea:'Hiss! That pushed it back.',spout:'Up!',horn:'Bubbles! Jump on one.',wash:'Whoosh! It throws her up again.',
 dive:()=>body.contains('touch')?'Pull the stick down to dive. Jump to leap out of the water.':body.contains('pad')?'Stick down to dive. A to leap out of the water.':'↓ to dive. Space to leap out of the water.'};
// These are said aloud: her own words, Splash's and Pip's.
const HERS={king:'Shh! Nobody move.',tide:'The sea! It really came back!',tower:'It’s so quiet in here. And so dry.',coal:'Ow! Hot, hot, hot!',h_tub:'Is somebody humming up there?'};
const PIPS={...HERS,'found-splash':'Okay, okay, I’m up. Water was getting cold anyway, dude.',chains:'So, dude. Three big chains keep the king’s sea tower shut. Snap those, and we get our sea back.',h_fount:'The old town fountain. Bone dry. Give me a second, dude.',fountain:'Whoa. Now that is what I call an elevator.',h_line:'Dude. Lucky’s on the laundry. That wheel hauls the line in.','found-lucky':'Nice socks, bro. Now blow us somewhere good.',h_plug:'That’s the plug, dude. The plug. And that crane runs on water.',plug:'Whoooa. Where does that go?',h_lock:'Boat down there, door up there. Just add water, dude.','found-pip':'Nobody ever says the word cup to me again. Ever.',h_drain:'Smells like fish up there. That’s our way out, dude.',h_fish:'Coldest box in town, dude. Three guesses who’s in there.','found-frost':'Whoa. Dude. You smell like herring. I’m into it.',h_light:'Lighthouse is on. In the middle of the day. Somebody’s bored up there.',h_lift:'Bucket goes down, lift goes up. Guess what goes in the bucket.','found-blaze':'A dragon in a lamp. And I thought I had it cozy.',zip:'A basket on a rope! Dude. Dibs on the front.','all-five':'All of us. And not one single job left to do. Perfect.',h_chain:'There’s one of the chains. Fire makes iron go soft, right?',glows:'It’s glowing! Now something cold, dude. Really cold!',cold:'Cold on cold, dude? Nothing. It has to get hot first.',wetchain:'Water’s all over it. It’s never getting hot like that.',thick:'Whoa. Way too thick for one little breath.',red:'Red hot! Now hit it with the cold!','see-wall':'Those bricks are cracked. Something big and heavy could knock ’em down.',ram:'It charges at anything it sees. I wouldn’t stand there, dude. Or would I?',flip:'Ha! Wipeout!',wall:'Crash! Thanks, beetle dude.',h_wheel:'A water wheel. Now that is my kind of toy.',h_hold:'It turns, the gate goes up. But it won’t stay up. Somebody should, like, freeze this moment.',held:'Stuck solid! Go, go, go!',h_pour:'All that water on the chain. Somebody tell it to chill.',h_coals:'Hot coals. No way, dude. But I can cool down a patch.',h_furnace:'A furnace, stone cold. And one seriously thick chain.',lit:'It’s burning. But, like, tiny. It wants a lot more air.',roar:'Whoa, listen to it roar!',moths:'Dude, the moths are sitting on the fire. They love a light. Let’s give them a better one.',smother:'Aw, out again. Moths, man.','chain-1':'One down! Two to go, dude!','chain-2':'That’s two! I can almost smell the salt.','chain-3':'That’s all three! Surf’s up, dude! To the tower!','see-door':'Shut tight. Three windows, three chains. I’m sensing a pattern.','door-open':'It’s open! In we go.',pipe:'Wooohooo! It’s a sliiide!',h_valve:'That wheel lets the whole ocean in. Can I? Dude. Can I, please?',shut:'It’s shut up there. Got to be that wheel.',hear:'Dude. Do you hear that?',climb:'That’s not a wave, dude, that’s all of them! Up, up, up!',h_quay:'Look at them all wave. Let’s ride in.'};
const BY=k=>HERS[k]?'lor':k==='found-pip'?'pip':'spl';
const TOLD=new Set(['hit-dragons', 'lost-dragons', 'last', 'seeds', 'owl', 'rest', 'dive', 'free', 'lever', 'brakeon', 'fewer', 'draught', 'holdsea']);const MORE={'lk_sock':['luc','I was being a sock. A very long sock.']},AFTER={'found-lucky':'lk_sock'};let sayT=0;S.said=d=>{if(sayT>0)sayT=Math.max(sayT,d+.3);};const ONCE=/^(owl|bubfoe|iceowl|hotowl|wetowl|steamcin|balloon|heavy|iceram|hotram|wetram|icemoth|blowmoth|hit-dragons|wash|h_|see-|ram|flip|cold|wetchain|thick|roar|lit|moths|smother|held|pipe|fountain|shut|holdsea|stairs|boiler|boilsea|spout|horn|rest|king|lever|brakeon|draught|zip)/,once={};
const say=G.say=k=>{const m=MORE[k];const e=$('say');if(PIPS[k]&&BY(k)==='spl'&&SPLASH.post)return;const p=m?m[1]:PIPS[k],w=p||(typeof SAY[k]==='function'?SAY[k]():SAY[k]);if(!e||!w||S.ph==='title')return;if(!p&&k!=='wait'&&sayT>.8&&PIPS[S.saidNow])return;if(ONCE.test(k)){if(once[k]&&G.time()-once[k]<(k[1]==='_'?50:9999))return;once[k]=G.time()||1;}e.textContent=w;e.classList.toggle('luc',!!m);e.classList.toggle('pip',!!p&&!m&&BY(k)==='pip');e.classList.toggle('spl',!!p&&!m&&BY(k)==='spl');e.classList.toggle('lor',!!HERS[k]);if(TOLD.has(k))e.classList.add('lor');else if(!p)e.classList.remove('lor');e.classList.add('on');body.add('saying');sayT=G.rush?2.8:Math.max(4.2,w.length*.075);S.saidNow=k;(S.log=S.log||[]).push(k);if(p||TOLD.has(k))G.voice?.(k);};S.lines=[...Object.keys(PIPS),...Object.keys(MORE)];

// ---- Where to go next: shown only when nothing has happened for a while ----------------------------------------------------------------------------
// From one part to another: down the chimney of the pump house, and up again with the warm air.
// And from the sand to the caves: down the great plughole, and out again through the drain by the fish stall.
const down=(x,y,g)=>{const a=partOf(g.y,g.x),b=partOf(y,x);if(a===b)return [x,y];if(a===0)return G.was.three&&g.x>1?[G.wayUp,2.4+HY,1]:[G.shaft.x,3.4+HY];if(a===3)return [G.drain.x,-13.6,1];if(b===3)return was.plug?[G.plugAt.x,-.2]:SPLASH.post?[G.plugAt.x,1.4]:[G.wheelC.x-.4,3.9];return b===0?[G.well.x,7.0]:[x,y];};
// Over the roofs, ledge by ledge.
const ROOFL=[[-63,10.82]],ROOFR=[[-51.8,10.98],[-48.1,12.82]],step=(L,g)=>{const q=L.find(q=>q[1]>g.y+.5);return q&&[q[0],q[1]+.6,1];};
const roofs=(q,g)=>{if(!(q[0]<-40&&q[1]>9.5)||partOf(g.y,g.x)!==1)return q;const F0=G.founts[0];if(g.y<9.6)return [F0.x,was.fount?6.2:4.6,1];const L=q[0]<F0.x;if(L?g.x>-54.8:g.x<-61)return [F0.x,F0.top+.6,1];return step(L?ROOFL:ROOFR,g)||q;};
// The next ledge on the way, where the way is not plain: up to the furnace, back up to the warm air, and out of the roof of the reservoir.
const via=(q,g)=>{if(!q)return q;q=roofs(q,g);const y=g.y-HY;if(g.y<-20){if(q[0]>12&&q[1]-HY>2&&g.x>8.6&&y<2.4)return y<-1.2?[10.8,-.2+HY,1]:y<.6?[12.9,1.7+HY,1]:q;if(q[0]<-6&&g.x<-3&&y<2.2)return y<-1.8?[-7,-.5+HY,1]:y<-.4?[-4.65,.8+HY,1]:y<.7?[-2.4,2.0+HY,1]:[-7.2,3.2+HY,1];return q;}if(q[0]>40.5&&q[0]<53&&g.x>39.6&&g.y>3.9&&g.y<30)return [39.8,3.0,1];return q;};
const goal=S.goal=()=>via(goal0(),G.girl);const goal0=()=>{const g=G.girl;if(S.ph==='start')return g.y<4.4?[-55,5.5,1]:[...G.lair.splash];if(S.ph==='tide')return [-38,3.6];if(S.ph==='tower')return [G.valveAt.x,G.valveAt.y];if(S.ph==='climb'){const q=G.climb.find(q=>q[1]>g.y+.9);return q?[q[0],q[1]+.8]:null;}
  if(S.ph!=='quest')return null;if(G.doneN()===3)return down(G.gateAt.x,1.4,g);const L=[],hot=!BLAZE.post&&!FROST.post;
  if(LUCKY.post)L.push(G.works.line.home?[...G.lair.lucky]:was.brake?[G.winchAt.x+1.4,G.winchAt.y+1]:[G.brakeAt.x,G.brakeAt.y+.9]);
  if(PIP.post)L.push(was.lock||g.x<-35?[...G.lair.pip]:partOf(g.y,g.x)===3?[-29.4,-9.2]:[-31,-9]);if(FROST.post)L.push([G.crateAt.x-.4,1.4]);if(BLAZE.post)L.push(g.y>14&&g.x>60?[...G.lair.blaze]:[G.liftAt.x,G.liftAt.y0+1.2]);
  if(hot&&!was.one)L.push(was.wall?[18.4,.8]:[14.4,.7]);if(hot&&!was.two&&!SPLASH.post)L.push(g.x>42.9?[50.2,2.2]:G.wheel.ice>0?[43.9,1.9]:[33.2,2.2]);if(hot&&!was.three&&!LUCKY.post&&!PIP.post)L.push([16.6,3.9+HY]);
  let b=null,bd=1e9;for(const q of L){const A=partOf(g.y,g.x),B=partOf(q[1],q[0]),same=A===B,d=same?Math.abs(q[0]-g.x)+Math.abs(q[1]-g.y)*.6:A===0?34:A===3?30+Math.abs(q[0]-G.drain.x):B===3?Math.abs(g.x-G.plugAt.x)+10:Math.abs(g.x-G.well.x)+20;if(d<bd){bd=d;b=q;}}return b&&down(...b,g);};
const wayE=$('way'),V3=new T.Vector3();const stepWay=dt=>{if(!wayE)return;S.quiet+=dt;const lim={start:G.D.soft?9:24,climb:G.D.soft?4:9,tide:G.D.soft?9:20}[S.ph]??(G.D.soft?16:50),g=G.girl,q=S.quiet>lim&&G.live&&!G.trip&&!now&&K.t<0?goal():null;let on=false;if(q){V3.set(g.x,g.y+1,0).project(G.cam);const X=(V3.x+1)/2*innerWidth,Y=(1-V3.y)/2*innerHeight,dx=q[0]-g.x,dy=q[1]-g.y-1,d=Math.hypot(dx,dy);if(d>(q[2]?1.5:3.4)){const a=Math.atan2(-dy,dx),r=Math.min(innerHeight*.23,150);wayE.style.transform=`translate(${(X+Math.cos(a)*r).toFixed(1)}px,${(Y+Math.sin(a)*r).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`;on=true;}else S.quiet=Math.min(S.quiet,lim-3);}wayE.classList.toggle('on',on);};

// ---- Which dragon could help here? Never chosen for her: only a glow round its picture, after she has had time to think. --------------------------------------------
const near2=(q,g,r)=>Math.hypot(g.x-q.x,(g.y-q.y)*.9)<r,pour2=()=>G.spoutS.m&&!(G.spoutS.ice>0)&&!(G.spoutS.off>0);
G.wantNow=()=>{const g=G.girl,ok=p=>!p.post&&!(p.away>0),y=g.y-TY;const part=partOf(g.y,g.x);if(sea.in&&part===1)return -1;
  if(S.ph==='tower')return ok(SPLASH)&&!G.valve.n&&near2(G.valveAt,g,6)?3:-1;
  if(S.ph==='climb'){if(ok(BLAZE)&&Math.abs(y-21.3)<1.6&&g.x<-3.4)return 2;if(ok(FROST)&&y>9.8&&y<17.6&&(g.x>-3||y>14)&&G.poursS.some(q=>!(q.ice>1.5)))return 1;if(ok(PIP)&&y>33.2&&y<36.6&&!G.horn.on&&!G.bubbles.some(b=>b.up&&b.y>g.y-1))return 0;return ok(LUCKY)&&y>26.3&&y<33.2?4:-1;}
  if(S.ph!=='quest'&&S.ph!=='free')return -1;
  // The great machines that run on water.
  if(ok(SPLASH)){if(part===1){if(!was.fount&&near2(G.founts[0],g,3.4))return 3;if(was.brake&&LUCKY.post&&!G.works.line.home&&near2(G.winchAt,g,3))return 3;if(!was.plug&&near2(G.wheelC,g,3.4)&&G.works.crane.lift<.95)return 3;if(!(G.works.lift.full>0)&&G.works.lift.p&&near2({x:G.liftAt.x,y:G.liftAt.y0+.5},g,3.2))return 3;}
   else if(part===3&&!was.lock&&G.works.lock.m&&g.x<-23&&g.x>-34.9)return 3;}
  for(const c of G.chains){if(c.done||!G.chainReach(c,g)||!near2({x:c.x,y:c.y+.6},g,c.thick?4.2:3.6))continue;if(c.hot>0)return ok(FROST)?1:-1;if(c.thick)continue;if(c.id==='two'&&pour2()&&!c.sl?.shOn)return ok(FROST)?1:ok(LUCKY)?4:-1;return ok(BLAZE)&&ok(FROST)?2:-1;}
  if(!was.two&&G.wheel.m&&g.x>27&&g.x<41&&part===1&&g.y<8&&!(G.wheel.ice>0)){if(G.wheel.lift>.3)return ok(FROST)?1:-1;return ok(SPLASH)?3:-1;}
  const k=G.kiln;if(k&&!k.done&&g.y<-20){if(near2({x:16.6,y:2.83+HY},g,4)){if(!k.on)return ok(BLAZE)?2:-1;const cb=G.bubbles.filter(b=>!b.dead&&!b.held&&Math.hypot(b.x-k.x,b.y-k.y)<8),lit=cb.some(b=>b.on||b.lit>.4);if(k.smo>.5&&!lit&&G.foes.some(f=>f.kind==='moth'&&f.on===k))return cb.length&&ok(BLAZE)?2:ok(PIP)?0:ok(LUCKY)?4:-1;return k.roar<.5&&ok(LUCKY)?4:-1;}}
  if(g.y<-20&&g.ground&&(Math.abs(g.x-G.coals.a)<2&&g.x<G.coals.a||Math.abs(g.x-G.coals.b)<2&&g.x>G.coals.b)&&g.y<-1.6+HY&&!G.floaters.some(f=>f.half===1.38&&!f.gone&&f.at(clamp(g.x,G.coals.a+1.2,G.coals.b-1.2))!=null))return ok(SPLASH)?3:-1;
  // Out on the coals: the next step.
  if(g.ground&&G.coalAt(g.x,g.y,-.4)&&g.y<-1.6+HY&&!G.floaters.some(f=>f.half===1.38&&!f.gone&&f.at(g.x+g.face*2.1)!=null))return ok(SPLASH)?3:-1;return -1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=G.wantNow(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.team[w].post||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.rush?.25:G.chose?6:3.5)*(G.D.soft?.6:1.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
// A word about the riddle in front of her, if she stays with it.
const near={};const riddle=dt=>{const g=G.girl,at=(k,on,gentle=4,brave=12)=>{near[k]=on?(near[k]||0)+dt:0;if(near[k]>(G.D.soft?gentle:brave)&&sayT<=0&&!G.trip&&!now){say(k);near[k]=-40;return true;}};
  if(S.tellF&&sayT<=0&&!now){say(S.tellF);S.tellF='';}
  const part=partOf(g.y,g.x),W=G.works;at('h_tub',S.ph==='start'&&S.t>1.4,1.0,1.6);
  if(S.ph==='tower'){at('h_valve',near2(G.valveAt,g,5.5),1.5,7);return;}if(S.ph==='tide'){at('h_quay',S.t>14&&g.x>-34,.5,20);return;}if(S.ph!=='quest')return;
  at('h_fount',!was.fount&&near2(G.founts[0],g,4.4),1.0,4);at('h_line',LUCKY.post&&g.y>9.6&&g.x<-40&&part===1,1.4,5);at('h_plug',!was.plug&&part===1&&g.x>-28.5&&g.x<-20&&g.y>1,1.4,6);
  at('h_lock',PIP.post&&!was.lock&&part===3&&g.x<-23,1.6,8);at('h_drain',!PIP.post&&part===3&&g.x>2,1.0,6);at('h_fish',FROST.post&&part===1&&near2(G.crateAt,g,5.2),1.2,5);at('h_light',BLAZE.post&&part===1&&g.x>41&&g.x<62,1.5,6);at('h_lift',BLAZE.post&&W.lift.p&&!(W.lift.full>0)&&near2({x:G.liftAt.x,y:G.liftAt.y0},g,3.4),1.2,6);
  for(const c of G.chains)if(!c.done&&G.chainReach(c,g)&&near2({x:c.x,y:c.y+.6},g,4)){at('h_chain',!c.thick&&!(c.hot>0)&&!c.wet,2.5,8);at('h_pour',c.id==='two'&&c.wet,3,10);}
  const mill=!was.two&&g.x>27&&g.x<41&&part===1&&g.y<8;at('h_wheel',mill&&G.wheel.lift<.05&&!S.turned,1.5,7);if(mill&&G.wheel.lift>.6)S.turned=(S.turned||0)+dt;at('h_hold',mill&&S.turned>1&&!(G.wheel.ice>0),3,10);
  at('h_coals',g.y<-20&&g.y<-1.6+HY&&(Math.abs(g.x-G.coals.a)<2.4||Math.abs(g.x-G.coals.b)<2.4),1.5,6);at('h_furnace',g.y<-20&&!was.three&&g.x>13.6&&g.x<19&&G.kiln&&!G.kiln.on,1.5,6);};
const tipE=$('tip'),castE=document.querySelector('#pads [data-k=cast]'),jumpE=document.querySelector('#pads [data-k=jump]');tipE?.addEventListener('pointerdown',e=>{const k=tipE.dataset.k;if(!tipE.classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(k==='q'){if(hinted>=0)G.choose(hinted);}else G.press1?.(k==='x'?'cast':k==='j'?'jump':'pip');});let tipK='';const WORD=['Bubble','Freeze','Fire','Water','Wind'];const tipStep=()=>{if(!tipE)return;const g=G.girl;let k='',x=0,y=0,word='';const w=G.wantNow(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act,q=G.girl.rib?null:G.flood?.rib;
  if(G.live&&!G.trip&&!now&&S.ph!=='title'){
    const h=G.handAt(g);if(h){k='x';x=h.x;y=h.y+2.5;word=h.word;}
    else if(G.leverNear?.(g)&&S.free&&!sea.moving){k='x';x=G.leverAt.x+.4;y=G.leverAt.y+2.5;word='Tide';}
    else if(front&&(w!==1||G.aim('frost',g))){k='e';x=g.x;y=g.y+2.9;word=WORD[w];}
    else if(hinted>=0&&!(G.chose&&!G.D.soft)){k='q';x=g.x;y=g.y+2.9;word=(body.contains('touch')?'Tap ':'Choose ')+G.team[hinted].name;}
    else if(q){k='j';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}}
  if(k){V3.set(x,y,0).project(G.cam);const X=clamp((V3.x+1)/2*innerWidth,Math.max(76,innerWidth*.08),innerWidth-Math.max(76,innerWidth*.08)-(innerWidth>innerHeight&&(1-V3.y)/2<.2?110:0));let Y=clamp((1-V3.y)/2,.10,.84)*innerHeight;tipE.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  {const c=k==='x'?word:'';if(castE&&castE.textContent!==c)castE.textContent=c;}{const j=k==='j'?'Swing':'Jump';if(jumpE&&jumpE.textContent!==j)jumpE.textContent=j;}body.toggle('hand',k==='x');body.toggle('swing',k==='j');body.toggle('press',k==='e');};

const lampsStep=g=>{if(!G.live||G.trip||!g.ground)return;const r=G.rush?2.6:G.D.soft?1.8:.95;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}if(!G.rush||!G.check||q.y>G.check.y-.1)G.check={x:q.x,y:g.y};}};
let saveT=0;G.levelStep=(dt,time,g)=>{if(!now){S.t+=dt;if(G.live&&S.ph!=='title')G.tally.t+=dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  // Whatever happens, she never falls out of the world.
  if(!G.trip&&G.live&&(g.y<G.zone(g.y,g.x).y0-2.2||!isFinite(g.x+g.y))){G.trip={k:'back',t:0};S.saved=(S.saved||0)+1;g.vy=0;if(!isFinite(g.x+g.y)){g.x=G.start.x;g.y=G.start.y;}}
  G.frame=null;if(G.cheer>0)G.cheer-=dt;G.thingStep(dt,time,g);if(!now)STEP[S.ph]?.(dt,g);lampsStep(g);G.awayHud?.();hintStep(dt);riddle(dt);tipStep();stepWay(dt);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');body.remove('saying');const a=AFTER[S.saidNow];if(a&&!now&&!G.finished&&!/^(title|intro)$/.test(S.ph)){S.saidNow='';say(a);}}
  if((saveT+=dt)>8){saveT=0;save();}
  // At the edge of what has arrived so far.
  if(G.live&&!S.all&&partOf(g.y,g.x)===1&&sayT<=0&&g.x>G.bounds.top.max-.3)say('wait');};
G.tune=()=>{const p=S.ph,g=G.girl;if(p==='climb')return F.ph==='climb'?'climb':'';if(p==='tower')return G.valve.n?'':'deep';if(p==='tide'||p==='end')return 'home';if(p==='title'||p==='intro')return 'quay';return g.y<-4.4&&G.part(g.y,g.x)!==1?'deep':sea.in?'home':g.x>21?'mill':'quay';};

// ---- Menus: title, pause and the card at the end. Arrow keys, a controller, a mouse or a finger. --------------------------------------------------------------------
let open=null;const btns=()=>open?[...$(open).querySelectorAll('button,input')].filter(b=>!b.hidden&&b.offsetParent!==null):[];
const names={gentle:'Gentle',brave:'Brave'},paintOpts=()=>{for(const b of document.querySelectorAll('[data-o]')){const k=b.dataset.o;b.innerHTML=k==='mode'?'<span>Adventure</span><b>'+names[opt.mode]+'</b>':k==='music'?'<span>Music</span><b>'+(opt.music?'On':'Off')+'</b>':'<span>Sounds</span><b>'+(opt.sound?'On':'Off')+'</b>';}for(const e of document.querySelectorAll('.modewhy'))e.textContent=opt.mode==='gentle'?'A slower sea, ice that lasts, dragons come back quickly':'A faster sea, ice melts sooner, dragons stay away longer';};
const menu=G.menu=n=>{if(open)$(open).classList.remove('on');open=n;body.toggle('menu',!!n);if(n){$(n).classList.add('on');paintOpts();let tries=0;const pick=()=>{const e=$(n);if(open!==n||e.contains(document.activeElement))return;btns().find(b=>b.tagName==='BUTTON')?.focus({preventScroll:true});if(!e.contains(document.activeElement)&&tries++<40)setTimeout(pick,25);};setTimeout(pick,40);}};
const pause=G.pause=()=>{if(now||open||G.live===false||S.ph==='title')return;G.hold=true;G.quiet?.(true);save();WHO.rest(S.free);menu('pause');},resume=()=>{menu(null);G.quiet?.(false);G.hold=false;};
const begin=d=>{G.wake?.();menu(null);S.ph='intro';if(!d){S.free=false;store.del(SAVE);cine('open',()=>go('start'));return;}
  // Wait until the place where she rested is here.
  const start=()=>{G.lock=false;$('soon').classList.remove('on');restore(d);};if(there(d)){start();return;}$('soon').classList.add('on');const z=setInterval(()=>{if(there(d)){clearInterval(z);start();}},200);};
const anew=()=>WHO.fresh(3,SAVE);const ACT={...WHO.act,play:()=>has()?anew():begin(null),cont:()=>begin(has()),resume,mode:()=>{opt.mode=opt.mode==='gentle'?'brave':'gentle';setOpt();paintOpts();},music:()=>{opt.music=opt.music?0:1;setOpt();paintOpts();},sound:()=>{opt.sound=opt.sound?0:1;setOpt();paintOpts();},
 lantern:()=>{resume();if(!G.trip&&!now)G.trip={k:'lost',t:0};},title:()=>{save();location.reload();},again:anew,next:()=>{WHO.next();location.href='../moon-gate/';},ride:()=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:2,ph:'tower'});try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();},free:()=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:2,ph:'free'});try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-do]');if(!b)return;e.stopPropagation();tone('star',.2,1.2);ACT[b.dataset.do]?.(b);});
WHO.init(menu,()=>open);
S.title=()=>{const d=has();G.lock=true;S.ph='title';G.live=true;if(d)S.free=/^(done|free)$/.test(d.ph);WHO.title(d,'Explore the harbour',begin);};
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
