(async()=>{
 const $=id=>document.getElementById(id),canvas=$('view');
 const images={},clips={},music={},keys=new Set(),presses=new Map();
 let run,s,paused=false,mode=matchMedia('(pointer:coarse)').matches?'touch':'letters';
 let muted=new URLSearchParams(location.search).has('muted'),playing='',unlocked=false,goal=null,wandKey='Space',gateKey=null;
 const ac=window.AudioContext?new AudioContext({latencyHint:'interactive'}):null;
 const volume=ac?.createGain();volume?.connect(ac.destination);
 if(muted&&volume)volume.gain.value=0;
 const fx=ac&&makeFoley(ac,volume,clips);
 const sound=name=>fx?.play(name,s);
 const labels={
   letters:{left:'A',right:'D',jump:'W',door:'S'},
   arrows:{left:'←',right:'→',jump:'↑',door:'↓'},
   touch:{left:'◀',right:'▶',jump:'Jump',door:'Enter',cast:'Wand',pip:'Pip'}
 };
 const regionalMusic=['buttercup','river','lantern-wood','river','river','snowtrack','first-snow'];
 function musicUpdate(){
   const wanted=s.finish||s.cleared&&s.room.id===5?'three-bubbles-up':
     s.room.id===5&&s.x>4700?'broken-crown':
     regionalMusic[s.room.id];
   if(!unlocked||muted||paused){
     if(playing)music[playing].pause();
     playing='';return;
   }
   if(wanted===playing)return;
   if(playing)music[playing].pause();
   playing=wanted;
   const track=music[wanted];
   if(wanted==='three-bubbles-up')track.currentTime=0;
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
 const hollow=makeHollow(2,canvas,images,sound,clear);
 const paint=makePainter(canvas.getContext('2d',{alpha:false}),images);
 const pipBadge=$('steps').querySelector('canvas').getContext('2d');
 pipBadge.imageSmoothingQuality='high';
 pipBadge.drawImage(images['cast-dragon.png'],38,3,459,347,0,0,230,174);
 const story=makeStory(2,images,canvas.parentElement,unlock,()=>{
   clear();canvas.focus();
   if(s.won)menu(true);
 },sound,makeStoryVoice(assets,ac,volume,music,()=>muted));
 function readScene(){
   if(story.open(s))clear();
 }
 function start(){
   story.reset();
   run=makeRun(sound);s=run.s;s.tip=paint.tip;hollow.reset(s);
   for(const a of Object.values(music))a.currentTime=0;
 }
 const team=makeTeam(images,2,type=>{if(!paused&&!story.active&&!s.finish){unlock();run.swap(type);hud()}});
 start();
 if(location.hash==='#frost-rescue')run.practiceRescue();
 if(location.hash==='#lantern-wood'||location.hash==='#lantern-wood-play'){
   muted=location.hash==='#lantern-wood'||new URLSearchParams(location.search).has('muted');
   if(muted&&volume)volume.gain.value=0;
   run.travel(2,'wood');
 }
 speaker();readScene();
 const down=id=>keys.has(id)||Array.from(presses.values()).includes(id);
 function clear(){keys.clear();presses.clear();goal=null}
 function key(id){
   const name=labels[mode][id]||(id==='pip'?'E':wandKey);
   return id==='door'&&mode!=='touch'&&gateKey?gateKey:name;
 }
 function hint(){
   const {x,room:r,lit}=s,g=run.gate(),o=run.target();
   const say=(action,words)=>'<kbd>'+key(action)+'</kbd> to '+words;
   const pip='<kbd>'+key('pip')+'</kbd>';
   if(s.finish)return 'Frost is free! The frost wand is yours!';
   if(s.fall)return run.lesson()?'Try again at the pink circle':'Try again from the ledge';
   if(g&&run.visible(g)&&!s.arriving)return say('door','enter '+g.name);
   if(o){
     if(o.kind==='scout')return say('cast',o.loot?'get your star back':o.stone?'stop the stone owl':'shoo the scout');
     if(o.pending)return o.kind==='falls'?'❄':'✦';
     if(o.kind==='falls')return s.type==='ice'?say('cast','freeze the waterfall'):mode==='touch'?'Tap Frost to freeze the falls':'<kbd>Q</kbd> for Frost';
     if(o.kind==='beacon'&&run.ready(o))return say('cast','chase off the owl');
     if(s.beat?.o===o){
       if(s.beat.open)return '<strong>Now!</strong>  '+say('cast','break the chain');
       return s.beat.early?'Wait for gold, then cast once':'Watch the owl swoop down';
     }
   }
   if(s.type==='ice'&&r.id!==5)return mode==='touch'?'Tap Pip to bounce and float':'<kbd>Q</kbd> for Pip’s bounce and float';
   const l=run.lesson();
   if(l&&s.ground&&s.y===l.y)return say(l.x>x?'right':'left','reach the pink circle');
   if(s.t<s.until)return s.notice;
   if(g?.lock==='both'&&!run.visible(g))return 'Light both beacons to reach Frost';
   const missing=r.lessons.find(a=>a.move==='ring'&&!lit.has(a.key));
   if(missing&&x>missing.x+260)return say('left','find the pink ring');
   if(s.ground?.kind==='cache')return 'Hidden path  ·  '+say('pip','bounce higher');
   if(r.id===0){
     if(x<565)return r.secrets[0].got||Math.abs(x-371)>120?say('right','follow the bubbles'):'Tap '+pip+' to bounce up to the jewel';
     if(x<1600)return say('jump','jump to the next ledge');
     if(x<3510)return say('right','follow the bubbles');
     if(s.cleared)return 'Frost is safe! Look for hidden jewels';
     if(s.collected===2)return 'Snowpass is open on the right';
     if(x>4450)return lit.has('sky')?'Find Lantern Wood on the left':'Find Fir Ridge on the left';
     return lit.has('lake')?'Go to Fir Ridge':lit.has('sky')?'Go to Lantern Wood':'Choose Lantern Wood or Fir Ridge';
   }
   if(r.id===6)return say('right','climb to Frost’s cave');
   if(r.id===5&&s.cleared)return !lit.has('gift')?say('right','find the waterfall'):
     x<7240?say('jump','climb the ice steps'):say('right','skate to the gate');
   if(r.id===5&&x>4650&&!missing){
     const owl=r.targets.filter(o=>o.kind==='lock'&&o.left).sort((a,b)=>Math.abs(x-a.anchor)-Math.abs(x-b.anchor))[0];
     if(owl)return Math.abs(x-owl.anchor)<160?say('jump','reach the owl’s ledge'):
       say(x<owl.anchor?'right':'left','stand in the circle')+'  ·  '+s.saved+'/3';
   }
   if(!missing&&r.id<3)return 'Take the far gate to '+(r.id===1?'North Tower':'Mirror Lake');
   if(!missing&&r.id<5)return lit.has(r.id===3?'sky':'lake')?(s.collected===2?'Take the high pass on the right':'Return to the foothills on the right'):'Find the beacon on the right';
   if(missing)return 'Bounce through the pink ring ahead';
   return say('pip','bounce')+'  ·  Hold '+pip+' to float';
 }
 const guides={
   high:[['jump','Jump'],['pip','Tap'],['right','Move']],
   float:[['pip','Hold'],['right','Move'],[null,'Let go']],
   bounce:[['pip','Tap'],['right','Move']],
   ring:[['pip','Tap']]
 };
 function sequence(){
   const l=run.lesson(),seq=$('steps');
   const ready=l&&(!s.ground||s.y===l.y&&Math.abs(l.x-s.x)<(l.move==='ring'?69:88));
   if(!ready||s.fall||story.active||s.finish){seq.hidden=true;return false}
   const steps=guides[l.move],holding=down('pip'),landing=s.x>=l.to-62;
   let index=s.spent?1:0,title='Bounce to the flag';
   if(l.move==='float'){
     index=landing?2:holding?1:0;
     title=landing?'Let go to land!':holding?'Keep holding '+key('pip')+' and move right':'Float to the flag';
   }else if(l.move==='high'&&!s.spent){
     index=!s.ground&&s.y<l.y-115?1:0;
     title=index?'Now! Tap '+key('pip'):s.ground?'Jump, then bounce up high':'Get ready to bounce';
   }else if(l.move==='ring'){
     title=s.spent?'Up through the ring!':'Bounce through the ring';
   }else if(s.spent){
     if(l.move==='high')index=2;
     title=landing?'Let go to land!':'Move right to the flag';
     if(landing)index=steps.length;
   }
   const moves=$('moves'),heading=$('lesson');
   if(heading.textContent!==title)heading.textContent=title;
   // Holding Pip is a continuing action, even when steering is next.
   const state=[l.move,index,mode].join('-');
   if(moves.dataset.state!==state){
     moves.dataset.state=state;
     moves.innerHTML=steps.map(([id,label],n)=>{
       const held=l.move==='float'&&n===0&&index===1;
       const current=n===index,done=n<index&&!held;
       const mark=done?'<i aria-label="Done">✓</i>':id?'<kbd>'+key(id)+'</kbd>':'';
       return '<li class="'+(done?'done':current?'now':held?'held':'later')+'"'+
         (current?' aria-current="step"':'')+'>'+label+mark+'</li>';
     }).join('');
   }
   seq.hidden=false;return true;
 }
 function hud(){
   team.update(s,mode);
   const coaching=s.type!=='ice'&&sequence();
   if(s.type==='ice')$('steps').hidden=true;
   const gate=run.gate(),o=run.target();
   if($('location').textContent!==s.room.name)$('location').textContent=s.room.name;
   showTally(s,'☀ '+s.collected+'/2');
   const clue=$('clue');
   clue.hidden=coaching;
   if(!coaching){
     const msg=hint();
     if(clue.innerHTML!==msg)clue.innerHTML=msg;
   }
   $('door').hidden=!gate||!run.visible(gate)||!!s.finish;
   const icon=$('cast').querySelector('i'),glyph=s.type==='ice'?'❄':'✦';
   if(icon.textContent!==glyph)icon.textContent=glyph;
   $('pip').classList.toggle('glow',!!run.lesson()&&(!s.spent||down('pip')));
   $('cast').classList.toggle('glow',!!run.ready(o));
   $('pip').style.opacity=s.spent&&!down('pip')?.66:1;
   for(const id of ['left','right','jump','door','cast','pip']){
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
   $('chapter').textContent='STARFALL    ✦    LEVEL TWO';
   $('heading').textContent=win?'Snowbell Peak complete!':'Snowbell Peak';
   $('summary').textContent=win?'You freed Frost and made a road of ice. All three friends can go home together.':
     s.lit.has('home')?'All three friends are together. Look for the hidden jewels.':
     s.cleared?'Freeze the waterfall in Frost’s Hollow. Climb up and skate to the gate!':
     'Tap '+key('pip')+' to bounce. Hold it to float. Jump first for a higher bounce! Light both beacons to reach Frost.';
   if(!$('tally'))$('summary').insertAdjacentHTML('afterend','<div id="tally"></div>');
   $('tally').textContent=treasures.summary(s);
   $('routes').replaceChildren();$('options').replaceChildren();$('menu').replaceChildren();
   if(win)for(const id of [0,2,1,4,3,6,5]){
     const r=s.rooms[id];
     const spot=document.createElement('div');
     if(r===s.room)spot.className='here';
     const check=(r.id===3&&s.lit.has('sky'))||(r.id===4&&s.lit.has('lake'))||(r.id===5&&s.lit.has('home'));
     spot.innerHTML='<b>'+(check?'✓ ':'')+r.name+'</b><br>'+(r.id===6?(r.seen?'Shelter':'Unvisited'):r.seen?'◆ '+r.secrets.filter(a=>a.got).length+' / '+r.secrets.length:'Unvisited');
     $('routes').append(spot);
   }
   if(!win){
     button('options','Open map',showMap);
     const assist=button('options','',()=>{s.help=!s.help;update()});
     function update(){assist.textContent='Full jumps on tap  ·  '+(s.help?'On':'Off');assist.setAttribute('aria-pressed',s.help)}
     update();
   }
   if(win)button('menu','Next · Silvercurrent Run',()=>location.assign('../Level%203/Silvercurrent%20Run.html'+(muted?'?muted':'')));
   button('menu',win?'Keep exploring':'Resume',()=>{s.won=false;resume()});
   if(win)button('menu','Play again',()=>{start();resume()});
   else if(s.room.id!==0)button('menu','Back to foothills',()=>{run.travel(0,s.collected===2?'summit':s.room.id%2?'ridge':'wood');resume()});
 }
 const atlas=makeAtlas(2,images,canvas.parentElement);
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
   if(id==='pip'){if(s.type==='ice')run.wand();else run.pip()}
   if(id==='door')run.enter();
 }
 const bindings={KeyE:'pip',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'door',KeyS:'door',Enter:'door',Space:'cast',KeyF:'cast'};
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
 for(const id of ['left','right','jump','cast','door','pip']){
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
   const g=s.room.gates.find(a=>Math.abs(a.x-x)<108&&y<a.y+12&&y>a.y-285&&(!['free','gift'].includes(a.lock)||run.visible(a)));
   const o=[...s.room.targets,...s.owls].find(a=>a.left&&(a.kind!=='falls'||s.cleared)&&Math.abs(x-a.x)<92&&Math.abs(y-a.y)<148);
   if(g&&run.gate()===g)run.enter();
   else if(o&&o===run.target())run.wand();
   else if(g||o)run.message('Move closer first',1);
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
       run.step(1/120,dir,down('jump')||goal!==null,down('pip'));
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
})().catch(err=>{console.error(err);document.getElementById('loading').textContent='Could not load Snowbell Peak. Please reopen the game.'});
