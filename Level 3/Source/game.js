(async()=>{
 const chapter=window.moonGate,level=chapter?4:3;
 const $=id=>document.getElementById(id),canvas=$('view');
 const images={},clips={},music={},keys=new Set(),presses=new Map();
 let run,s,paused=false,mode=matchMedia('(pointer:coarse)').matches?'touch':'letters';
 let muted=new URLSearchParams(location.search).has('muted'),playing='',unlocked=false,goal=null,wandKey='Space',gateKey=null;
 const ac=window.AudioContext?new AudioContext({latencyHint:'interactive'}):null;
 const volume=ac?.createGain();volume?.connect(ac.destination);
 if(muted&&volume)volume.gain.value=0;
 const fx=ac&&makeFoley(ac,volume,clips);
 const sound=name=>{if(s)fx?.play(name,s)};
 const labels={
   letters:{left:'A',right:'D',jump:'W',down:'S'},
   arrows:{left:'←',right:'→',jump:'↑',down:'↓'},
   touch:{left:'◀',right:'▶',jump:'Jump',cast:'Wand',pip:'Power',down:'Dive'}
 };

 function musicUpdate(){
   const wanted=chapter?chapter.music(s):s.thunder?'thunder':s.x>=14000?'undertow':s.x>=4300?'buttercup':'river';
   if(!unlocked||muted||paused){
     if(playing)music[playing].pause();
     if(chapter)music.undertow.pause();
     playing='';return;
   }
   // Carry the surf song across the water. The harbor theme starts as the bridge appears.
   if(chapter){
     const blend=Math.min(1,Math.max(0,(s.x+2080)/1800));
     const sea=music.undertow;
     if(wanted==='rain-pearl'&&blend<1){
       if(sea.paused)sea.play().catch(()=>{});
     }else if(wanted!=='undertow'&&!sea.paused)sea.pause();
     sea.volume=.32*Math.cos(blend*Math.PI/2);
     music['rain-pearl'].volume=.32*Math.sin(blend*Math.PI/2);
   }
   if(wanted===playing)return;
   if(playing&&!(playing==='undertow'&&wanted==='rain-pearl'))music[playing].pause();
   playing=wanted;
   const track=music[wanted];
   if(wanted==='thunder')track.currentTime=0;
   track.play().catch(()=>{if(playing===wanted)playing=''});
 }
 function unlock(){
   if(!muted&&ac?.state==='suspended')ac.resume();
   unlocked=true;musicUpdate();
 }
 function speaker(){
   $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d="'+(muted?'M17 9L22 15M22 9L17 15':'M16 9Q19 12 16 15M19 5Q26 12 19 19')+'"/></svg>';
   $('sound').setAttribute('aria-label',muted?'Turn on sound':'Mute sound');
 }
 await Promise.all(Object.entries(assets).map(async([name,url])=>{
   if(name.startsWith('voice/'))return; // Decoded by the dialogue player on demand.
   if(name.endsWith('.png')){
     const image=new Image();image.src=url;await image.decode();images[name]=image;
   }else if(name==='bubble'||name.startsWith('foley/')){
     if(ac)try{clips[name]=await ac.decodeAudioData(await (await fetch(url)).arrayBuffer())}catch{console.warn('Unavailable effect',name)}
   }else{
     const a=new Audio();a.preload='metadata';a.src=url;a.loop=true;a.volume=.32;music[name]=a;
   }
 }));
 const hollow=makeHollow(level,canvas,images,sound,clear);
 const paint=makePainter(canvas.getContext('2d',{alpha:false}),images);
 const story=makeStory(level,images,canvas.parentElement,unlock,()=>{
   clear();canvas.focus();
   if(s.won)menu(true);
 },sound,makeStoryVoice(assets,ac,volume,music,()=>muted));
 function readScene(){
   if(story.open(s))clear();
 }
 function start(){
   story.reset();
   run=chapter?chapter.start(sound,firstStart):makeRiver(sound,firstStart);firstStart='';s=run.s;s.tip=paint.tip;hollow.reset(s);
   for(const a of Object.values(music))a.currentTime=0;
 }
 let firstStart=location.hash.slice(1);
 const team=makeTeam(images,level,type=>{if(!paused&&!s.finish&&!story.active){unlock();run.swap(type);hud()}});
 start();
 speaker();readScene();
 const down=id=>keys.has(id)||Array.from(presses.values()).includes(id);
 function clear(){keys.clear();presses.clear();goal=null}
 function key(id){
   if(mode==='touch'&&id==='pip')return $('pip').childNodes[1].textContent;
   const name=labels[mode][id]||(id==='pip'?'E':wandKey);
   return id==='door'&&mode!=='touch'&&gateKey?gateKey:name;
 }
 function hint(){
   if(chapter)return s.hint;
   const {x,lit}=s,o=run.target();
   const btn=id=>'<kbd>'+key(id)+'</kbd>';
   const move=btn('right'),jump=btn('jump'),pip=btn('pip'),cast=btn('cast');
   const swap=type=>mode==='touch'?'Tap '+type:'<kbd>Q</kbd> for '+type;
   if(s.finish)return 'Splash is free!';
   if(s.ramp.flying){
     if(x<2450&&!down('right'))return 'Keep holding '+move+' to cross!';
     if(x>2450)return 'Let go to land';
     if(s.type!=='bubble')return swap('Pip')+' in the air!';
     return 'Hold '+pip+' + '+move+' to float!';
   }
   if(s.deep){
     const lock=run.dive.next();
     const up=mode==='touch'?'Up':key('jump'),down=mode==='touch'?'Down':key('down');
     if(s.t<s.until)return s.notice;
     if(!lock){
       if(!s.cleared)return Math.abs(s.y-1430)>155?'Swim '+(s.y>1430?up:down)+' to Splash!':'Swim right to Splash!';
       if(x<19050)return 'Swim up to the pier';
       return btn('left')+' back to the pier'+(s.type==='water'?'  ·  '+pip+' to surge':'');
     }
     if(lock.x-x>445)return up+' / '+down+' to swim  ·  '+move+' to the current';
     if(lock.ice&&s.type!=='bubble')return swap('Pip')+'  ·  '+Math.ceil(lock.ice)+'s';
     if(!lock.ice&&s.type!=='ice')return swap('Frost');
     if(!run.dive.aligned(lock))return '<kbd>'+(s.y-70>lock.y?up:down)+'</kbd> to line up with the center';
     if(lock.ice)return 'Burst through!  '+btn('pip')+'  ·  '+Math.ceil(lock.ice)+'s';
     if(s.t<lock.retry)return 'Wait a beat before casting';
     return lock.open?'Now!  '+cast+' to freeze':'Follow the center  ·  Wait for gold';
   }
   if(s.fall)return s.t<s.until?s.notice:'Try again from the ledge';
   if(s.thunder&&x<14070)return '⚡ '+Math.ceil(s.thunder)+'s  ·  Hold '+move+' to smash through!';
   if(!s.lit.has('crossed')&&s.lit.has('ice'+s.ramp.start)&&s.type!=='ice'&&s.ground)return swap('Frost')+' to skate';
   if(s.t<s.until)return s.notice;
   if(o?.kind==='ford'&&s.type!=='ice')return swap('Frost')+' to freeze';
   if(o)return cast+(o.kind==='ford'?' to freeze the river':o.loot?' to get your star back':' to shoo the owl');
   if(x>=18500&&s.bells===2)return btn('down')+' to dive below the pier';
   if(s.cleared&&s.type==='water')return pip+' standing to rise  ·  Run + '+pip+' to surf';
   if(s.cleared)return 'Splash is free! Look for the hidden jewels';
   if(x<s.ramp.bank&&!lit.has('crossed')){
     if(!lit.has('ice'+s.ramp.start))return move+' to the blue ripples';
     if(s.ramp.charge===1)return 'Keep holding '+move+' for liftoff!';
     if(s.type!=='ice')return swap('Frost')+' to skate';
     if(x>s.ramp.lip-350&&!s.ramp.charge)return btn('left')+' for a longer run-up';
     return 'Hold '+move+' to skate off the edge';
   }
   if(s.type!=='bubble'&&((x>3230&&x<3710)||(x>=5600&&x<6810)||(x>=6810&&x<8070&&!s.obstacles.every(b=>b.gone))||s.room.targets.some(a=>a.kind==='bell'&&a.left&&Math.abs(a.anchor-x)<402)))return swap('Pip')+' to bounce';
   if(x<3710)return x<3290?move+' to the stone bridge':'Tap '+pip+' and move '+move+' to climb';
   if(x<5160&&!lit.has('ice5160'))return move+' to the blue ripples';
   if(x<6810)return x<5750?move+' to skate to the circle':x>6730?'Let go to land':'Hold '+pip+' + '+move+' across the rapids';
   if(x<8070)return s.obstacles.every(b=>b.gone)?'Follow the road to the bay':x>7710?btn('left')+' to the feather':'Tap '+pip+' to reach Thunderplume';
   if(x<14070)return 'Follow the road to the bay';
   if(x<15110)return jump+' to reach the shore';
   const bell=s.room.targets.find(a=>a.kind==='bell'&&a.left);
   if(!bell)return move+' to the diving ring';
   if(x>bell.anchor+110)return btn('left')+' to the silent bell';
   if(Math.abs(bell.anchor-x)<111)return 'Bounce '+pip+' and steer into the bell';
   return move+' to the next bell  ·  '+s.bells+'/2';
 }
 const guide=makeGuide($('coach'));
 function hud(){
   team.update(s,mode);
   guide(run,mode,key,down);
   $('down').hidden=!s.deep&&!(s.x>=18500&&s.bells===2);
   $('down').childNodes[1].textContent=s.deep?'Down':'Dive';
   $('jump').childNodes[1].textContent=s.deep?'Up':'Jump';
   $('location').textContent=s.room.name;
   if(chapter)chapter.hud(s,mode,key,run);
   else{
   showTally(s,s.deep?'Currents '+s.shattered+'/3':'♫ '+s.bells+'/2',s.deep);
   s.objective=s.deep?(s.cleared?'Swim up at the left end to surface.':'Frost freezes a gold current. Switch to Pip and burst through.') :s.cleared?'Splash is safe. Look for the hidden jewels.':!s.lit.has('crossed')?'Skate off the edge with Frost. Switch to Pip in the air and float.':s.x<6800?'Freeze the river. Skate to a pink circle and float across.':
     s.x<14000?'Find Thunderplume above the rapids and run right.':s.bells===2?'Dive from the end of the pier.':'Freeze the water and bounce into both moving bells.';
   }
   const msg=hint(),clue=$('clue');
   if(clue.innerHTML!==msg)clue.innerHTML=msg;
   $('cast').classList.toggle('glow',!!run.target()||!!(s.deep&&msg.startsWith('Now!')));
   $('pip').classList.toggle('glow',msg.includes('<kbd>'+key('pip')+'</kbd>'));
   for(const id of ['left','right','jump','cast','pip','down']){
     const el=$(id),badge=el.querySelector('kbd'),name=mode==='touch'?'':key(id);
     if(badge.textContent!==name)badge.textContent=name;
     el.classList.toggle('active',down(id));
   }
 }
 function button(container,label,fn){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(container).append(b);return b;
 }
 function resume(){
   clear();paused=false;$('panel').hidden=true;
   if(!muted)ac?.resume();
   readScene();musicUpdate();canvas.focus();
 }
 function menu(win=false){
   clear();paused=true;
   if(!win){musicUpdate();ac?.suspend()}
   $('panel').hidden=false;
   $('chapter').textContent=chapter?'STARFALL    ✦    LEVEL FOUR':'STARFALL    ✦    LEVEL THREE';
   $('heading').textContent=chapter?(win?'The rain is back!':chapter.title):win?'Splash is free!':'Silvercurrent Run';
   $('summary').textContent=chapter?(win?'Lucky is free. Every garden in Moon Gate is drinking its fill.':s.objective):win?'The bells rang out across Tidebell Bay. You brought all three dragons home!':s.objective;
   if(!$('tally'))$('summary').insertAdjacentHTML('afterend','<div id="tally"></div>');
   $('tally').textContent=treasures.summary(s);
   $('routes').replaceChildren();$('options').replaceChildren();$('menu').replaceChildren();
   if(!win)button('options','Open map',showMap);
   button('menu',win?'Keep exploring':'Resume',()=>{s.won=false;resume()});
   if(win&&!chapter)button('menu','Next · The Pearl of Moon Gate',()=>location.assign('../Level%204/The%20Pearl%20of%20Moon%20Gate.html'+(muted?'?muted':'')));
   if(win)button('menu','Play again',()=>{start();resume()});

 }
 const atlas=makeAtlas(level,images,canvas.parentElement);
 function showMap(){
   if(s.finish||story.active||s.won)return;
   const fromPause=paused;
   if(!fromPause){clear();paused=true;musicUpdate();ac?.suspend()}
   atlas.open(s,()=>{if(!fromPause)resume()},run.visible);
 }
 $('map').onclick=showMap;
 $('pause').onclick=()=>{if(!s.finish)menu()};
 const size=$('size'),sizeHelp=$('sizeHelp');
 let helpTimer;
 function syncSize(){
   const full=!!document.fullscreenElement;
   const label=full?'Exit full screen':'Full screen';
   size.title=label+' (G)';
   size.setAttribute('aria-label',label);
   size.querySelector('path').setAttribute('d',full?
     'M3 8h5V3M16 3v5h5M3 16h5v5M16 21v-5h5':
     'M8 3H3v5M16 3h5v5M3 16v5h5M16 21h5v-5');
   sizeHelp.hidden=true;
 }
 async function toggleSize(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen();
   }catch{
     sizeHelp.hidden=false;
     clearTimeout(helpTimer);
     helpTimer=setTimeout(()=>{sizeHelp.hidden=true},6000);
   }
 }
 document.addEventListener('fullscreenchange',syncSize);
 size.onclick=toggleSize;
 $('sound').onclick=()=>{
   muted=!muted;if(volume)volume.gain.value=muted?0:1;
   if(muted)musicUpdate();else unlock();
   speaker();
 };
 function action(id){
   if(story.active||paused||s.finish)return;
   goal=null;unlock();
   if(hollow.action(id))return;
   if(id==='jump')run.jump();
   if(id==='cast')run.wand();
   if(id==='pip')run.power();
   if(id==='down')run.dive?.down();

 }
 const bindings={KeyS:'down',ArrowDown:'down',KeyE:'pip',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'cast',KeyF:'cast'};
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.code==='KeyG'){if(!e.repeat)toggleSize();return}
   if(story.active){story.key(e);return}
   if(hollow.active){
     if(e.code==='Escape'){e.preventDefault();hollow.toggle();return}
     if(!bindings[e.code])return;
   }
   if(e.code==='KeyM'){
     e.preventDefault();
     if(!e.repeat){if(atlas.active)atlas.close();else showMap()}
     return;
   }
   if(atlas.active)return;
   if(e.code==='Escape'&&document.fullscreenElement)return;
   if(e.code==='Escape'&&!e.repeat&&!s.finish){
     if(paused){s.won=false;resume()}else menu();return;
   }
   if(!paused&&team.key(e)){e.preventDefault();return}
   const id=bindings[e.code];
   if(!id||paused)return;
   e.preventDefault();if(e.repeat)return;
   if(e.code.startsWith('Arrow')){mode='arrows';gateKey=null}
   else if(['KeyA','KeyD','KeyW','KeyS'].includes(e.code)){mode='letters';gateKey=null}
   else if(mode==='touch')mode='letters';
   if(e.code==='Enter')gateKey='Enter';
   if(id==='cast')wandKey=e.code==='KeyF'?'F':'Space';
   keys.add(id);action(id);
 });
 window.addEventListener('keyup',e=>keys.delete(bindings[e.code]));
 for(const id of ['left','right','jump','cast','down','pip']){
   const el=$(id);
   el.onpointerdown=e=>{
     e.preventDefault();mode='touch';el.setPointerCapture(e.pointerId);presses.set(e.pointerId,id);action(id);
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>presses.delete(e.pointerId);
 }
 canvas.onpointerdown=e=>{
   if(hollow.active){hollow.action('jump');return}
   if(story.active||paused||s.finish||s.fall)return;
   unlock();mode='touch';goal=null;
   const r=canvas.getBoundingClientRect(),x=s.camX+(e.clientX-r.left)*1280/r.width,y=s.camY+(e.clientY-r.top)*720/r.height;
   const o=run.target();
   if(s.deep){if(run.dive.next()&&Math.abs(run.dive.next().x-x)<155)run.power();else goal=x;return}
   if(o&&Math.abs(o.x-x)<150&&Math.abs(o.y-y)<160)run.wand();
   else if(Math.abs(x-s.x)<64&&y>s.y-140)run.wand();
   else{goal=x;if(y<s.y-52)run.jump()}
 };
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!story.active&&!paused&&!s.finish)menu()});
 let before=performance.now(),remainder=0;
 function frame(now){
   const dt=Math.min(.075,(now-before)*.001);before=now;
   if(!paused&&hollow.active){
     hollow.frame(dt,down);requestAnimationFrame(frame);return;
   }
   if(!paused&&story.active)story.draw(dt);
   if(!paused&&!story.active){
     remainder+=Math.max(0,dt);
     while(remainder>=1/120){
       if(goal!==null&&(Math.abs(s.x-goal)<Math.max(7,Math.abs(s.vx)*.069)||s.fall))goal=null;
       const dir=goal===null?Number(down('right'))-Number(down('left')):Math.sign(goal-s.x);
       run.step(1/120,dir,down('jump')||goal!==null,down('pip'),Number(down('down'))-Number(down('jump')));
       remainder-=1/120;
     }
     readScene();musicUpdate();paint.draw(run,story.active);hud();hollow.sign(s,story.active);if(s.won&&!story.active)menu(true);
   }
   requestAnimationFrame(frame);
 }
 const resize=()=>{sizeGameCanvas(canvas);paint.draw(run,story.active)};
 window.addEventListener('resize',resize);
 canvas.addEventListener('contextrestored',resize);
 resize();hud();$('loading').hidden=true;requestAnimationFrame(frame);
})().catch(err=>{console.error(err);document.getElementById('loading').textContent='Could not load the adventure. Please reopen the game.'});
