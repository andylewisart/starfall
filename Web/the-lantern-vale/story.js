// The story of Chapter One: what happens when, the films between, what is said, what is remembered, and the menus.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,$=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>G.rnd(a,b),tone=(n,v,r,low)=>G.sfx(n,v,r,low),F=G.flood,K=G.K,HY=G.HY,TY=G.TY,TOP=G.TOP,body=document.body.classList;
const [PIP,BLAZE,SPLASH,LUCKY]=G.team,ID={blaze:BLAZE,splash:SPLASH,lucky:LUCKY},FILM={blaze:'cap',splash:'lily',lucky:'cock'},TREE=['troot','theart','thigh','tcrown'];
const S=G.story={ph:'title',t:0,seeds:new Set(),quiet:0,films:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){let no=false;try{localStorage.setItem(k,JSON.stringify(v));}catch{no=true;}const e=document.querySelector('#pause .nosave');if(e)e.hidden=!no;},del(k){try{localStorage.removeItem(k);}catch{}}};
const WHO=G.players,SAVE=WHO.key('starfall-ch1'),SET=WHO.set,opt=WHO.opt(1);G.mode=G.MODES[opt.mode]?opt.mode:'gentle';
const setOpt=()=>{G.mode=opt.mode;G.volM=opt.music;G.volS=opt.sound;store.set(SET,opt);};setOpt();
G.tally=Object.assign(G.tally||{},{hits:0,falls:0,lost:0,t:0});

// ---- What she still has to do, kept between visits -------------------------------------------------------------------------
const save=()=>{if(S.free||S.test||/^(title|intro)$/.test(S.ph))return;store.set(SAVE,{v:1,at:G.check?[G.check.x,G.check.y]:null,ph:S.ph==='end'?'crown':S.ph,found:Object.keys(ID).filter(k=>!ID[k].post),lights:Object.fromEntries(G.lights.map(l=>[l.id,/^(home|homing)$/.test(l.state)?'home':l.state==='carried'||l.state==='away'&&!l.hid?'free':'away'])),cap:G.capNow.open,gate:G.gateNow.open,wheel:G.wheelNow.done,seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep();};const keep=end=>{const d=store.get(SAVE);if(d)WHO.keep(1,d,end);};S.save=save;
// Saved while the third light was still flying home: then the tree wakes.
const has=()=>{const d=store.get(SAVE);if(!d||d.v!==1||!d.ph)return null;if(d.ph==='quest'&&Object.values(d.lights||{}).filter(s=>s==='home').length===3)d.ph='wake';return d;};

// ---- The friends -------------------------------------------------------------------------------------------------------------
const send=(p,to,lair)=>{p.post=to;p.lair=!!lair;p.away=0;p.act=null;p.trick=0;p.tag=0;if(lair){[p.x,p.y]=to;p.vx=p.vy=0;}G.pickHud();};
const join=(p,quiet)=>{if(!p.post)return;p.post=null;p.lair=false;p.call=1;if(quiet)return;p.trick=1.15;const c=new T.Color(p.c);for(let k=0;k<26;k++){const a=k/26*6.28,v=rnd(1.5,3.4);G.spark(p.x,p.y,.2,Math.cos(a)*v,Math.sin(a)*v,[c.r*1.8,c.g*1.8,c.b*1.8],rnd(.5,1),0,2);}tone('star',.42,[1,1.122,1.26,1.498][p.i]);tone('bubble',.25,1.4);G.pickHud();const b=document.querySelectorAll('#who button')[p.i];if(b){b.classList.add('back');setTimeout(()=>b.classList.remove('back'),900);}};
G.who=0;for(const k in ID){const p=ID[k];p.post=G.play[k];[p.x,p.y]=p.post;}

// ---- Loading: the parts of the vale come in while she plays. A phone lets go of the vale before it takes in the tree. ----------------------------
let chain=Promise.resolve();const got=id=>!!G.placeOf(id)&&S.have.has(id);S.have=new Set(['hub']);
const bring=ids=>{for(const id of ids)chain=chain.then(async()=>{if(S.have.has(id))return;if(await G.bring(id))S.have.add(id);else setTimeout(()=>bring([id]),5000);});return chain;};
const treeIn=()=>TREE.every(got);S.treeIn=treeIn;
S.rest=()=>{const d=has(),inTree=d&&/^(tree|race|crown|door|wake)$/.test(d.ph)||S.free;
  // A new adventure opens with a film, so that comes in before the far places do.
  if(!d&&!S.free&&S.films)chain=chain.then(()=>Promise.race([fetchFilm('open'),wait(25000)])).catch(()=>{});
  if(G.small){bring(inTree&&!S.free?TREE:['mill','hollow','pool','court']);}else bring(['mill','hollow','pool','court',...TREE]);chain.then(()=>S.all=true);films(d&&!S.free?d.ph:'');};
// A phone holds only the films that are near; a computer fetches them all, one after the other.
const NEXT=[['open','tag','hide'],['cap','lily','cock'],['tree','end']];let reel=Promise.resolve();
const films=ph=>{const i=/^(quest)$/.test(ph)?1:/^(wake|door|tree|race|crown|done)$/.test(ph)?2:0;for(const n of NEXT[i])reel=reel.then(()=>fetchFilm(n)).catch(()=>{});if(!S.free&&i<2&&!ph)fetchFilm('open')?.catch(()=>{});};
const toTree=()=>{if(!G.small||treeIn())return;chain=chain.then(()=>{const h=G.placeOf('hub');for(const id of ['mill','hollow','pool','court']){const q=G.placeOf(id);if(q&&q!==G.here){G.dropPlace(q);S.have.delete(id);}}G.ownHub(-99,99);const B=G.bounds.top;B.min=-12.55;B.max=22.5;B.x0=-13;B.x1=23;});bring(TREE);};
S.built=id=>{const p=G.placeOf(id);if(G.woken)for(const q of G.lamps)if(q.post&&q.pl===p&&!p.def.tree)q.on=true;};
S.wellOpen=()=>/^(quest|free)$/.test(S.ph)&&got('hollow')&&got('pool');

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
  now=null;G.hold=false;G.lock=false;G.hush=false;then?.();G.quiet?.(false);await wait(60);cineE.classList.remove('dark');body.remove('film');};
const skip=S.skip=sure=>{if(!now)return;if(sure||skipE.classList.contains('sure'))now.skip=true;else{skipE.classList.add('sure');clearTimeout(skip.t);skip.t=setTimeout(()=>skipE.classList.remove('sure'),2600);}};
// A film can wait, too.
const rest=S.filmRest=(on,out)=>{if(!now||!vid||on===!!now.rest||on&&(now.skip||!cineE.classList.contains('up')))return;now.rest=on;if(on){vid.pause();menu('filmrest');}else{menu(null);document.activeElement?.blur?.();if(out)now.skip=true;else vid.play().catch(()=>{});}};
skipE?.addEventListener('click',e=>{e.stopPropagation();skip(true);});cineE?.addEventListener('pointerdown',()=>skip(false));

// ---- Scenes ---------------------------------------------------------------------------------------------------------------------------
const go=(ph,o)=>{S.ph=ph;S.t=0;S.k=0;S.quiet=0;ENTER[ph]?.(o);save();if(G.small&&/^(quest|wake)$/.test(ph))films(ph);};S.go=go;
const put=(x,y,f=1)=>{G.at(x,y+.02);G.girl.face=f;G.girl.ground=true;G.girl.y=y;G.check={x,y};};
const hideAll=()=>{for(const k in ID)send(ID[k],G.lair[k],true);G.choose(0,true);};
const ENTER={
 window(){G.live=true;G.lock=false;put(G.start.x,G.start.y,1);say('start');},
 tag(){G.live=true;for(const k in ID)if(!ID[k].post||ID[k].lair)send(ID[k],G.play[k]);say('tag');},
 cheer(){for(const p of G.team)p.trick=1.15;say('tagged');},
 king(){say('hide');tone('kingcall',.5,1);G.callKing(G.camNow(),'first',6.6);K.stall=()=>!G.girl.hid;K.end=()=>cine('hide',()=>go('quest',true));},
 quest(first){G.live=true;if(first){hideAll();for(const l of G.lights)if(l.state==='lost'||l.state==='home')G.setLight(l.id,'away');G.thingsSet({dark:true});G.hud();say('lost');}},
 wake(){G.nightK=0;G.wake3();G.focus={x:-4.2,y:2.6,vh:12.4,t:4};say('all');toTree();},
 door(){G.doorNow.on=true;tone('float',.6,.8);G.focus={x:-1.5,y:2.4,vh:11.6,t:2.6};say('door');toTree();},
 tree(){G.live=true;G.floodOff();G.plumesBack();G.check={x:-8.4,y:TY};say('inside');},
 race(){tone('kingcall',.8,.94);tone('wings',.5,.5,700);G.shake=.8;G.buzz?.(700,.7,.4);G.nightK=.3;G.floodStart(TY-6.6);F.kids=0;F.said=false;say('back');},
 crown(){G.floodEnd();G.nightK=0;G.check={x:G.girl.x>3?6.2:-6.4,y:TY+44.42};tone('star',.5,.8);say('crown');},
 end(){G.live=false;cine('end',finish);},
 free(){S.free=true;G.live=true;}};
S.did=k=>{S.quiet=0;if(k==='home'){const n=G.homeN();if(n===3){if(S.ph==='quest')go('wake');}else if(S.ph==='quest'){say('home-'+n);if(n===2)S.kingT=G.D.soft?15:10;}}
  if(k==='down'&&!S.saidDown){S.saidDown=true;say('cave');}save();};
S.enterTree=()=>{if(!treeIn()){if(sayT<=0)say('wait');return;}tone('float',.6,1);tone('wand',.4,.8);G.trip={k:'go',t:0,to:{x:-8.4,y:TY,face:1},then:()=>go(S.ph==='free'?'free':'tree')};};
const finish=()=>{S.done=true;const t=store.get(SAVE)||{};store.set(SAVE,{...t,ph:'done',seeds:[...S.seeds],tally:{hits:G.tally.hits,lost:G.tally.lost,t:G.tally.t}});keep(true);G.hold=true;G.finished=true;fillCard();menu('card');};
const fillCard=()=>{const q=G.tally,m=Math.floor(q.t/60),s=String(Math.floor(q.t%60)).padStart(2,'0'),set=(n,v)=>{const e=document.querySelector('#card [data-n='+n+']');if(e)e.textContent=v;};set('time',m+':'+s);set('seeds',S.seeds.size+' of '+G.seedSpots.length);set('hits',q.hits+q.lost);};
// Everything as it was when she last rested.
// Where she rested, and which part of the vale that is. A lantern behind something that is still shut doesn't count.
const partAt=([x,y])=>G.places.find(p=>!p.tree&&y>=p.yo[0]&&y<p.yo[1]&&x>=p.own[0]&&x<p.own[1])?.id,restAt=d=>{const a=d.at;if(!a||!isFinite(a[0]+a[1]))return null;const p=partAt(a);return !p||/^(hollow|pool)$/.test(p)&&!d.cap||p==='court'&&!d.gate?null:a;};
const restore=d=>{S.seeds=new Set(d.seeds||[]);for(const s of G.seeds)if(S.seeds.has(s.n)){s.got=1;s.m.visible=s.h.visible=false;}Object.assign(G.tally,d.tally||{});
  const late=/^(wake|door|tree|race|crown|done|free)$/.test(d.ph);
  if(d.ph==='window'){go('window');return;}if(/^(tag|cheer|king)$/.test(d.ph)){put(-.9,TOP);go('tag');return;}
  if(late){for(const k in ID)join(ID[k],true);for(const l of G.lights)G.setLight(l.id,'home');G.thingsSet({cap:1,gate:1,wheel:1,woken:1,door:1});G.pickHud();G.hud();
    if(/^(wake|door)$/.test(d.ph)||d.ph==='free'||d.ph==='done'){put(-.9,TOP);go(/^(wake|door)$/.test(d.ph)?'door':'free');}else if(d.ph==='crown'){put(-6.4,TY+44.42);go('crown');}else{put(-8.4,TY);go('tree');}return;}
  hideAll();G.thingsSet({dark:1,cap:d.cap,gate:d.gate,wheel:d.wheel});for(const k of d.found||[])if(ID[k])join(ID[k],true);
  for(const l of G.lights){const s=d.lights?.[l.id]||'away';if(s==='home')G.setLight(l.id,'home');else if(s==='free'){G.setLight(l.id,'away',true);l.state='carried';l.t=0;l.px=0;l.py=2;}else G.setLight(l.id,'away',l.id==='green'?d.cap:l.id==='gold'?d.wheel:d.gate);}
  {const a=restAt(d);a?put(a[0],a[1],1):put(4.4,TOP,-1);}G.pickHud();G.hud();if(G.homeN()===2)S.kingT=20;go('quest');};S.restore=restore;

// ---- Every moment -----------------------------------------------------------------------------------------------------------------------
const STEP={
 title(){G.focus={x:-4.6,y:2.3,vh:12.2,t:.5};},intro(){},
 window(dt,g){if((g.ground&&g.x>-8.4&&g.y<4.8&&S.t>1)||g.ground&&g.y<4||S.t>60)cine('tag',()=>{go('tag');});},
 tag(dt,g){let left=0;for(const k in ID){const p=ID[k];if(!p.post)continue;left++;const d=Math.hypot(g.x-p.x,(g.y+1-p.y)*.9);if(d<1.8&&!G.trip){if(!p.tag){p.tag=1;p.post=G.run[k];p.trick=0;S.quiet=0;tone('leap',.35,1.5);tone('bubble',.3,1.6);for(let i=0;i<14;i++)G.spark(p.x,p.y,.2,rnd(-2,2),rnd(-1,2),[1.8,1.4,.7],rnd(.3,.7),-1,2);G.giggle?.(p,.8);p.wait=.8;say('dart-'+k);}else if((p.wait-=dt)<0){join(p);S.quiet=0;G.giggle?.(p,1);say('got-'+k);}}}
   if(!left)go('cheer');},
 cheer(){if(S.t>2.6&&!G.trip)go('king');},
 king(dt,g){const t=K.t-K.warn;if(t>0)G.focus={x:clamp(g.x-2.4,-4.4,-1.5),y:1.75,vh:13.2,t:.4};if(t>3.0)G.blowOut();if(K.t<0&&!now&&S.t>3)cine('hide',()=>go('quest',true));},
 quest(dt,g){const n=G.homeN();G.nightK=.26-.08*n;
   if(S.kingT>0&&g.y>-20&&g.y<30&&!G.trip&&!now&&K.t<0){S.kingT-=dt;if(S.kingT<=0&&n<3){G.callKing(G.camNow(),'time',G.D.soft?9.5:7);if(G.D.soft)K.stall=null;}}
   if(!G.trip&&!now&&G.live&&!g.rib)for(const k in ID){const p=ID[k];if(p.lair&&Math.hypot(g.x-p.x,(g.y+.9-p.y)*.85)<(k==='splash'?3.0:2.35)&&(g.ground||g.air<.1||k==='lucky')){g.vx=0;cine(FILM[k],()=>{join(p);say('found-'+k);if(k==='lucky'&&!G.wheelNow.done)G.focus={x:46.4,y:3.6,vh:12,t:2.8};save();});break;}}},
 wake(){if(S.t>3.9)cine('tree',()=>go('door'));},
 door(){},
 tree(dt,g){if((S.t>7||g.x>-5.2&&S.t>1.6)&&!G.trip)go('race');},
 race(dt,g){if(g.y>TY+44.2&&g.ground&&!G.trip)go('crown');},
 crown(dt,g){if(g.y<TY+42.4&&!G.trip)G.trip={k:'back',t:0,to:{x:G.check.x,y:TY+44.42}};if(g.y>TY+49.2&&g.ground&&!G.trip){g.vx=0;go('end');}if(S.t>9&&!S.k){S.k=1;say('crown2');}},
 end(){},free(){}};

// ---- Lines ---------------------------------------------------------------------------------------------------------------------------------------
const SAY={wait:'The next part is still loading. One moment.',
 'dart-lucky':'Lucky darts away! Again!','dart-blaze':'Blaze darts away! Again!','dart-splash':'Splash darts away! Again!','got-lucky':'Got you, Lucky!','got-blaze':'Got you, Blaze!','got-splash':'Got you, Splash!',tagged:'All caught! Best tag ever.',
 wellshut:'A bubble pushes her back out. Not now!',wellfull:'A bubble pushes her back out. The light wants to go home first!',turning:'It moves! Blow again!',warm:'Warm air rises. Jump in, and let Pip’s bubble carry you.',spout:'Whoosh! Up and out!',
 cover:'Under the roots! The dragons know the way.',caught:'He saw us! They had to flee. But they will be back.',safe:'He is gone.',last:'They have all fled! Quick, hurry!','lost-dragons':'Back at the last lantern. And everybody is here again.',
 owl:'The king’s brass owl! Stay out of its light, or it dives.',bubfoe:'The owl is stuck in a bubble!',hotowl:'Too hot! It dashes for the water.',wetowl:'Water in its eyes! It can’t see her.','hit-dragons':'Oh no, what a fright! Come back soon, little one.',seeds:'We found every single wish seed!'};
// These are Pip's, and she says them aloud.
const PIPS={start:'Look, a blue moon! Swing on it!',tag:'Tag! Let’s catch all three!',hide:'The king! Quick, under the roots!',lost:'The lantern’s gone dark. And nobody’s coming out. Let’s go and find them!',cave:'Ooh, it’s dark down here. Shh… who’s giggling?',
 'found-blaze':'Blaze can make things warm!','found-splash':'Splash can make water jump!','found-lucky':'Lucky can make a wind!','green-out':'It was only cold!','gold-out':'It’s turning! Look, a light!','silver-out':'The door is rolling away!',
 'got-light':'We’ve got a light! Let’s take it to the big lantern!','home-1':'One light’s home! Two to go!','home-2':'Two! Only one more!',all:'All three! It’s waking up!',coming:'Wings! Hide!',door:'The tree opened a door! Come on!',inside:'Wow. We’re inside the tree.',back:'He’s coming back! Climb!',
 moons:'Swing! Swing!',crown:'We made it!',crown2:'Frost isn’t here yet. Let’s go right to the top and call!',wash:'Whoops! Up, up, up!',h_cap:'That mushroom’s shivering. Who could warm it up?',h_mill:'The mill’s stuck. Who could make a wind?',h_gate:'An empty bowl. Who could fill it?',h_ember:'Those stones are cold. Who could warm them up?',
 h_pool:'It’s so high up. Who could make a fountain?',h_feather:'His feathers are on our moons! Who could blow them off?',h_spring:'It’s too high! Who could make the water jump?',float:'Jump, and hold on to me!',h_vane:'The mill’s stuck. Shh… someone’s giggling, up on the balcony!','gold-up':'The light’s up on the balcony! Swing on the blue moon!'};
const TOLD=new Set(['hit-dragons', 'lost-dragons', 'last', 'seeds', 'owl', 'cover', 'caught', 'safe', 'warm']);const MORE={'lk_small':['luc','You found me. And I was curled up so very small.'],'lk_breath':['luc','That was only a little breath.']},AFTER={'found-lucky':'lk_small','gold-out':'lk_breath'};let sayT=0;S.said=d=>{if(sayT>0)sayT=Math.max(sayT,d+.3);};const ONCE=/^(gold-up|warm|float|wellshut|spout|turning|owl|bubfoe|hotowl|wetowl|hit-dragons|cover|wash|h_)/,once={};
const say=G.say=k=>{const m=MORE[k];const e=$('say');if(/^got-(green|gold|silver)$/.test(k))k='got-light';const p=m?m[1]:PIPS[k],w=p||SAY[k];if(!e||!w||S.ph==='title')return;if(k==='owl'&&sayT>.8&&PIPS[S.saidNow])return;if(ONCE.test(k)){if(once[k]&&G.time()-once[k]<(k[1]==='_'?50:9999))return;once[k]=G.time()||1;}e.textContent=w;e.classList.toggle('luc',!!m);e.classList.toggle('pip',!!p&&!m);if(TOLD.has(k))e.classList.add('lor');else if(!p)e.classList.remove('lor');e.classList.add('on');body.add('saying');sayT=G.rush?2.8:k==='h_vane'?6.6:Math.max(4.2,w.length*.075);S.saidNow=k;(S.log=S.log||[]).push(k);if(p||TOLD.has(k))G.voice?.(k);};S.lines=[...Object.keys(PIPS),...Object.keys(MORE)];

// ---- Where to go next: shown only when nothing has happened for a while ----------------------------------------------------------------------------
const down=(x,y,g)=>{const under=y<-20,am=g.y<-20;if(am===under)return [x,y];if(under){const w=x>23?G.wells[1]:G.wells[0];return [w.x,w.y+1];}return !SPLASH.post&&g.x>23?[G.spoutAt.x,-3.4+HY]:[G.wells[0].sx,G.wells[0].up];};
const goal=S.goal=()=>{const g=G.girl,P=S.ph;if(P==='tag'){let b=null,bd=99;for(const k in ID){const p=ID[k];if(!p.post)continue;const d=Math.hypot(p.x-g.x,p.y-g.y);if(d<bd){bd=d;b=[p.x,p.y];}}return b;}
  if(P==='door')return down(G.doorAt.x,TOP+1.2,g);if(P==='race')return G.D.soft?G.climb.find(q=>q[1]>g.y+.8)||null:null;if(P==='crown')return [-1,TY+50.2];if(P!=='quest')return null;
  if(G.lights.some(l=>l.state==='carried'))return down(G.great.x,3,g);
  let b=null,bd=1e9;for(const l of G.lights){if(l.state!=='away')continue;const k={green:'blaze',gold:'lucky',silver:'splash'}[l.id],p=ID[k];const q=!l.hid?[l.bx,l.by]:p.post?[p.x,p.y]:l.id==='green'?[G.capAt.x,G.capAt.y+1.2]:l.id==='gold'?[G.wheel.x,G.wheel.y]:[G.basinAt.x,G.basinAt.y+.7];const same=(q[1]<-20)===(g.y<-20),d=Math.abs(q[0]-g.x)+(same?0:40);if(d<bd){bd=d;b=q;}}
  if(b&&b[0]>47&&b[1]>5&&g.y>-1.5&&g.y<2.4&&g.x>36)return [48.55,4.0];return b&&down(...b,g);};
// By the mill, while there is something up on the balcony: the picture is wide enough to show it.
const atMill=S.atMill=()=>{const g=G.girl;return S.ph==='quest'&&g.x>39.6&&g.y>-1.5&&g.y<20&&K.t<0&&(LUCKY.post||G.lights.some(l=>l.id==='gold'&&l.state==='away'&&!l.hid));};
const wayE=$('way'),V3=new T.Vector3();const stepWay=dt=>{if(!wayE)return;S.quiet+=dt;const lim={tag:G.D.soft?5:14,door:4,crown:9,race:4}[S.ph]??(G.D.soft?(atMill()?6:16):atMill()?22:50),g=G.girl,q=S.quiet>lim&&G.live&&!G.trip&&!now&&K.t<0?goal():null;let on=false;if(q){V3.set(g.x,g.y+1,0).project(G.cam);const X=(V3.x+1)/2*innerWidth,Y=(1-V3.y)/2*innerHeight,dx=q[0]-g.x,dy=q[1]-g.y-1,d=Math.hypot(dx,dy);if(d>3.4){const a=Math.atan2(-dy,dx),r=Math.min(innerHeight*.23,150);wayE.style.transform=`translate(${(X+Math.cos(a)*r).toFixed(1)}px,${(Y+Math.sin(a)*r).toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`;on=true;}else S.quiet=Math.min(S.quiet,lim-3);}wayE.classList.toggle('on',on);};

// ---- Which dragon could help here? Never chosen for her: only a glow round its picture, after she has had time to think. --------------------------------------------
const cold=id=>{const q=G.emberNow.find(q=>q.id===id);return q&&!(q.t>2);};
G.wantNow=()=>{const g=G.girl,y=g.y,ok=p=>!p.post&&!(p.away>0),C=G.capAt,B=G.basinAt,has=id=>G.lights.find(l=>l.id===id)?.state==='carried';
  if(S.ph==='quest'||S.ph==='free'){if(y<-20){if(ok(BLAZE)&&!G.capNow.open&&Math.hypot(g.x-C.x,y-C.y)<4.6)return 1;if(ok(SPLASH)&&!G.gateNow.fill&&Math.hypot(g.x-B.x,y-B.y)<5)return 2;
      if(ok(SPLASH)&&g.x>23.4&&g.x<30&&(has('silver')||G.gateNow.open))return 2;
      for(const [id,x,h] of [['e3',4.45,3.92],['e2',10.55,-3.4],['e1',.55,-3.4]])if(Math.abs(g.x-x)<3&&Math.abs(y-HY-h)<1.6){if(cold(id)){if(ok(BLAZE)&&(id==='e3'?G.capNow.open:!G.capNow.open))return 1;}else return 0;}return -1;}
    if(ok(LUCKY)&&!G.wheelNow.done&&g.x>40&&g.x<51.5&&y>-1)return 3;return -1;}
  if(S.ph==='race'){const h=y-TY;if(h<4&&ok(SPLASH))return 2;if(h>12.6&&h<17&&g.x<-1.5)return cold('e4')?(ok(BLAZE)?1:-1):0;if(h>23.8&&h<31&&!G.plumes.every(p=>p.off))return ok(LUCKY)?3:-1;}return -1;};
let hintT=0,hinted=-1;const hintStep=dt=>{const w=G.wantNow(),b=document.querySelectorAll('#who button'),off=w<0||G.who===w||G.team[w].away>0||G.team[w].post||G.trip||!G.live;if(off||hinted>=0&&hinted!==w){hintT=0;if(hinted>=0){b[hinted]?.classList.remove('want');hinted=-1;}if(off)return;}
  hintT+=dt;if(hinted<0&&hintT>(G.rush?1.6:G.chose?6:3.5)*(G.D.soft?.6:1.6)){hinted=w;b[w]?.classList.add('want');G.team[w].trick=1.15;tone('bubble',.16,1.7);}};
// A word about the riddle in front of her, if she stays with it.
const near={};const riddle=dt=>{const g=G.girl,y=g.y,at=(k,on,gentle=4,brave=12)=>{near[k]=on?(near[k]||0)+dt:0;if(near[k]>(G.D.soft?gentle:brave)&&sayT<=0&&!G.trip){say(k);near[k]=-40;return true;}};if(S.ph==='quest'){const C=G.capAt,B=G.basinAt;at('h_cap',!G.capNow.open&&Math.hypot(g.x-C.x,y-C.y)<4);at('h_gate',!G.gateNow.fill&&Math.hypot(g.x-B.x,y-B.y)<4.6);at('h_mill',!G.wheelNow.done&&Math.abs(g.x-G.wheel.x)<7.4&&y>-1&&!LUCKY.post,2.5,8);
    if(at('h_vane',LUCKY.post&&g.x>40.6&&y>-1&&y<5&&K.t<0,1.0,5))G.focus={x:47.6,y:5.2,vh:12,t:2.8};
    at('gold-up',atMill()&&!LUCKY.post&&y<5&&!G.focus,2.5,8);at('h_ember',!BLAZE.post&&y<-20&&Math.abs(g.x-4.45)<3&&Math.abs(y-HY-3.92)<1&&cold('e3')&&G.capNow.open);at('h_pool',!SPLASH.post&&y<-20&&g.x>24&&g.x<30&&G.gateNow.open);}
  at('float',G.live&&G.wantNow()===0&&!g.floating&&/^(quest|race)$/.test(S.ph));
  if(S.ph==='race'){at('h_spring',y-TY<4&&F.t>5);at('h_feather',y-TY>23.8&&y-TY<30&&!G.plumes.every(p=>p.off));}};
const tipE=$('tip'),castE=document.querySelector('#pads [data-k=cast]'),jumpE=document.querySelector('#pads [data-k=jump]');tipE?.addEventListener('pointerdown',e=>{const k=tipE.dataset.k;if(!tipE.classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(k==='q'){if(hinted>=0)G.choose(hinted);}else G.press1?.(k==='x'?'cast':k==='j'?'jump':'pip');});let tipK='';const WORD=['Bubble','Fire','Water','Wind'];const tipStep=()=>{if(!tipE)return;const g=G.girl;let k='',x=0,y=0,word='';const w=G.wantNow(),front=w>=0&&G.who===w&&!(G.team[w].away>0)&&!G.team[w].act,q=F.rib;
  if(G.live&&!G.trip&&!now&&!F.fly&&S.ph!=='title'){
    if(front&&w===0&&!g.floating){k='e';x=g.x;y=g.y+2.9;word=g.ground?'Jump, then hold':'Hold';}else if(front&&w!==0){k='e';x=g.x;y=g.y+2.9;word=WORD[w];}
    else if(hinted>=0&&!(G.chose&&!G.D.soft)){k='q';x=g.x;y=g.y+2.9;word=(body.contains('touch')?'Tap ':'Choose ')+G.team[hinted].name;}
    else if(q){k='j';x=q.pos.x;y=q.pos.y+1.05;word='Swing';}}
  if(k){V3.set(x,y,0).project(G.cam);const X=clamp((V3.x+1)/2*innerWidth,Math.max(76,innerWidth*.08),innerWidth-Math.max(76,innerWidth*.08)-(innerWidth>innerHeight&&(1-V3.y)/2<.2?110:0));let Y=clamp((1-V3.y)/2,.10,.84)*innerHeight;tipE.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;const id=k+word;if(id!==tipK){tipK=id;tipE.dataset.k=k;tipE.querySelector('b').textContent=word;}tipE.classList.add('on');}else if(tipK){tipK='';tipE.classList.remove('on');}
  {const c=k==='x'?word:'';if(castE&&castE.textContent!==c)castE.textContent=c;}{const j=k==='j'?'Swing':'Jump';if(jumpE&&jumpE.textContent!==j)jumpE.textContent=j;}body.toggle('hand',k==='x');body.toggle('swing',k==='j');body.toggle('press',k==='e');};

const lampsStep=g=>{if(!G.live||G.trip||!g.ground)return;const r=G.rush?2.6:G.D.soft?1.8:.95;for(const q of G.lamps)if(q.post&&Math.abs(q.x-g.x)<r&&Math.abs(q.y-g.y)<.7){if(!q.on&&!q.coming){G.light(q);tone('star',.34,.9);G.burst({x:q.pos.x,y:q.pos.y,z:.1},18);}if(!G.rush||!G.check||q.y>G.check.y-.1)G.check={x:q.x,y:g.y};}};
let saveT=0;G.levelStep=(dt,time,g)=>{if(!now){S.t+=dt;if(G.live&&S.ph!=='title')G.tally.t+=dt;}if(G.focus&&(G.focus.t-=dt)<=0)G.focus=null;
  // Whatever happens, she never falls out of the world.
  if(!G.trip&&G.live&&(g.y<G.zone(g.y).y0-2.2||!isFinite(g.x+g.y))){G.trip={k:'back',t:0};S.saved=(S.saved||0)+1;g.vy=0;if(!isFinite(g.x+g.y)){g.x=G.start.x;g.y=G.start.y;}}
  G.frame=atMill()?{vh:11.8,y:3.0}:null;G.thingStep(dt,time,g);if(!now)STEP[S.ph]?.(dt,g);lampsStep(g);G.awayHud?.();hintStep(dt);riddle(dt);tipStep();stepWay(dt);
  if(sayT>0&&(sayT-=dt)<=0){$('say')?.classList.remove('on');body.remove('saying');const a=AFTER[S.saidNow];if(a&&!now&&!G.finished&&!/^(title|intro)$/.test(S.ph)){S.saidNow='';say(a);}}
  if((saveT+=dt)>8){saveT=0;save();}
  // At the edge of what has arrived so far.
  if(G.live&&!S.all&&g.y>-20&&g.y<30&&sayT<=0&&(g.x<G.bounds.top.min+.3||g.x>G.bounds.top.max-.3)&&!(got('mill')&&got('court')))say('wait');};
G.tune=()=>{const p=S.ph,g=G.girl;if(p==='race')return 'chase';if(p==='crown'||p==='wake'||p==='door'||p==='tree')return 'home';if(p==='king'||K.t>1&&K.why!=='last')return 'king';if(p==='quest'||p==='free')return g.y<-20?'deep':g.y>30?'home':g.x>27?'mill':'calm';return 'glade';};

// ---- Menus: title, pause and the card at the end. Arrow keys, a controller, a mouse or a finger. --------------------------------------------------------------------
let open=null;const btns=()=>open?[...$(open).querySelectorAll('button,input')].filter(b=>!b.hidden&&b.offsetParent!==null):[];
const names={gentle:'Gentle',brave:'Brave'},paintOpts=()=>{for(const b of document.querySelectorAll('[data-o]')){const k=b.dataset.o;b.innerHTML=k==='mode'?'<span>Adventure</span><b>'+names[opt.mode]+'</b>':k==='music'?'<span>Music</span><b>'+(opt.music?'On':'Off')+'</b>':'<span>Sounds</span><b>'+(opt.sound?'On':'Off')+'</b>';}for(const e of document.querySelectorAll('.modewhy'))e.textContent=opt.mode==='gentle'?'Extra footholds, slower wings, dragons come back quickly':'Fewer footholds, faster night, dragons stay away longer';};
const menu=G.menu=n=>{if(open)$(open).classList.remove('on');open=n;body.toggle('menu',!!n);if(n){$(n).classList.add('on');paintOpts();let tries=0;const pick=()=>{const e=$(n);if(open!==n||e.contains(document.activeElement))return;btns().find(b=>b.tagName==='BUTTON')?.focus({preventScroll:true});if(!e.contains(document.activeElement)&&tries++<40)setTimeout(pick,25);};setTimeout(pick,40);}};
const pause=G.pause=()=>{if(now||open||G.live===false||S.ph==='title')return;G.hold=true;G.quiet?.(true);save();WHO.rest(S.free);menu('pause');},resume=()=>{menu(null);G.quiet?.(false);G.hold=false;};
const begin=d=>{G.wake?.();menu(null);S.ph='intro';if(!d){S.free=false;store.del(SAVE);cine('open',()=>go('window'));return;}
  // Rested in the tree: wait until it is here.
  const need=/^(tree|race|crown)$/.test(d.ph),at=d.ph==='quest'&&restAt(d),part=at&&partAt(at),here=()=>need?treeIn():!part||part==='hub'||got(part);const start=()=>{G.lock=false;$('soon').classList.remove('on');restore(d);};if(here()){start();return;}$('soon').classList.add('on');const z=setInterval(()=>{if(here()){clearInterval(z);start();}},200);};
const anew=()=>WHO.fresh(1,SAVE);const ACT={...WHO.act,play:()=>has()?anew():begin(null),cont:()=>begin(has()),resume,mode:()=>{opt.mode=opt.mode==='gentle'?'brave':'gentle';setOpt();paintOpts();},music:()=>{opt.music=opt.music?0:1;setOpt();paintOpts();},sound:()=>{opt.sound=opt.sound?0:1;setOpt();paintOpts();},
 lantern:()=>{resume();if(!G.trip&&!now&&K.t<0)G.trip={k:'lost',t:0};},title:()=>{save();location.reload();},again:anew,next:()=>{WHO.next();location.href='../snowbell-mountain/';},free:()=>{const d=store.get(SAVE)||{};store.set(SAVE,{...d,v:1,ph:'free'});try{sessionStorage.setItem('starfall-go','1');}catch{}location.reload();}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-do]');if(!b)return;e.stopPropagation();tone('star',.2,1.2);ACT[b.dataset.do]?.(b);});
WHO.init(menu,()=>open);
S.title=()=>{const d=has();G.lock=true;S.ph='title';G.live=true;if(d)S.free=/^(done|free)$/.test(d.ph);WHO.title(d,'Explore the vale',begin);};
S.save=save;const move=(x,y,tab)=>{if(!open)return;WHO.walk(btns(),x,y,tab);tone('bubble',.10,1.8);};
addEventListener('keydown',e=>{const c=e.code;if(now&&!now.rest){if(c==='KeyF')return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat){if(c==='Escape'||c==='KeyP')rest(true);else skip(false);}return;}
  if(open&&WHO.typing(e,move))return;
  if(!open){if((c==='Escape'||c==='KeyP')&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();pause();}return;}
  if(e.ctrlKey||e.metaKey||c==='KeyF')return;e.stopImmediatePropagation();G.wake?.();const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],Tab:[0,e.shiftKey?-1:1,true]}[c];if(d){e.preventDefault();move(...d);}else if(c==='Enter'||c==='Space'||c==='KeyX'){e.preventDefault();if(!e.repeat)document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((c==='Escape'||c==='KeyP')&&open==='pause'){e.preventDefault();resume();}else if(c==='Escape'&&WHO.up(open))e.preventDefault();},true);
let was={};const padMenu=()=>{requestAnimationFrame(padMenu);let l=[];try{l=navigator.getGamepads?.()||[];}catch{}const n={};for(const p of l){if(!p?.connected||p.mapping!=='standard')continue;const b=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;n.up=n.up||b(12)||y<-.6;n.dn=n.dn||b(13)||y>.6;n.lf=n.lf||b(14)||x<-.6;n.rt=n.rt||b(15)||x>.6;n.a=n.a||b(0)||b(2);n.b=n.b||b(1);n.s=n.s||b(9);}
  const hit=k=>n[k]&&!was[k];if(now&&!now.rest){if(hit('s'))rest(true);else if(hit('a')||hit('b'))skip(false);}else if(open){if(hit('up'))move(0,-1);if(hit('dn'))move(0,1);if(hit('lf'))move(-1,0);if(hit('rt'))move(1,0);if(hit('a')||hit('s')&&open!=='pause'){body.add('pad');body.remove('touch');G.wake?.();document.activeElement?.closest?.('#'+open)&&document.activeElement.click();}else if((hit('b')||hit('s'))&&open==='pause')resume();else if(hit('b'))WHO.up(open);}else if(hit('s'))pause();was=n;};requestAnimationFrame(padMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&now&&!S.test)rest(true);if(document.hidden&&!now&&!open&&G.live&&S.ph!=='title'&&!S.test)pause();});
S.menuOpen=()=>open;S.filming=()=>now?.n;S.reset=()=>store.del(SAVE);
})(window.W);
