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
   touch:{left:'◀',right:'▶',jump:'Jump',door:'Enter',cast:'Wand'}
 };
 function musicUpdate(){
   const wanted=s.finish||s.won||s.room.id===5&&s.cleared?'three-bubbles-up':
     ['buttercup','buttercup','undertow','river','title','broken-crown'][s.room.id];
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
   }else if(name.startsWith('foley/')){
     if(ac)try{clips[name]=await ac.decodeAudioData(await (await fetch(url)).arrayBuffer())}catch{console.warn('Unavailable effect',name)}
   }else{
     const a=new Audio();a.preload='metadata';a.src=url;a.loop=true;a.volume=.32;music[name]=a;
   }
 }));
 const plate=images['details.png'],clean=document.createElement('canvas');
 clean.width=plate.width;clean.height=plate.height;
 function paintDetails(){
   const ink=clean.getContext('2d');ink.globalCompositeOperation='source-over';
   ink.drawImage(plate,0,0);ink.globalCompositeOperation='destination-in';
   for(let i=0;i<3;i++)ink.drawImage(plate,0,0);
 }
 paintDetails();clean.addEventListener('contextrestored',paintDetails);
 images['details.png']=clean;
 const hollow=makeHollow(1,canvas,images,sound,clear);
 const paint=makePainter(canvas.getContext('2d',{alpha:false}),images);
 const practice=location.hash==='#feathers';
 const story=makeStory(1,images,canvas.parentElement,unlock,()=>{
   clear();canvas.focus();
   if(s.won)menu(true);
 },sound,makeStoryVoice(assets,ac,volume,music,()=>muted));
 function readScene(){
   if(!practice&&story.open(s))clear();
 }
 function start(){
   story.reset();
   run=makeRun(sound,practice);s=run.s;s.tip=paint.tip;hollow.reset(s);
   for(const a of Object.values(music))a.currentTime=0;
 }
 start();speaker();readScene();
 const down=id=>keys.has(id)||Array.from(presses.values()).includes(id);
 function clear(){keys.clear();presses.clear();goal=null}
 function key(id){
   const name=labels[mode][id]||wandKey;
   return id==='door'&&mode!=='touch'&&gateKey?gateKey:name;
 }
 function hint(){
   const {x,room:r,lit}=s,g=run.gate(),o=run.target();
   const say=(action,words)=>'<kbd>'+key(action)+'</kbd> to '+words;
   if(s.finish)return 'Pip is free!';
   if(s.fall)return 'Try again!';
   if(g&&run.visible(g)&&!s.arriving)return say('door','enter '+g.name);
   if(o){
     if(o.kind==='scout')return say('cast',o.loot?'get your star back':o.stone?'stop the stone owl':'shoo the scout');
     if(o.kind==='feather'){
       if(s.beat?.pending)return 'You got it!';
       if(s.beat?.open)return '<strong>Now!</strong>  '+say('cast','break the feather');
       return s.beat?.early?'Too soon! Wait for gold':'Wait for the ring to turn gold';
     }
     if(o.kind==='note'&&o.initial!==run.count('song')+1)return 'Find the lamp with the dancing star';
     const verb={lamp:'light the lamp',note:'light the lamp',wheel:'turn the wheel',bell:'ring the bell',beacon:'shoo the owl and light the lantern'};
     return say('cast',verb[o.kind])+(o.kind==='wheel'?'  ·  '+o.left+' left':'');
   }
   if(s.t<s.until)return s.notice;
   if(r.id===0){
     if(s.cleared)return 'Pip is safe  ·  Find the hidden jewels';
     if(x<545)return say('right','move right');
     if(x<1550)return say('jump','jump')+'  ·  Hold <kbd>'+key('right')+'</kbd> to move right';
     if(!lit.has('first'))return 'Get close to the glowing lamp';
     if(x<3340)return 'Cross the new bridge';
     return x<4500?say('jump','jump up the hill'):'Walk into the blue gate';
   }
   if(r.id===1)return s.cleared?'Look for hidden jewels':lit.has('trio')?'Find the rookery on the right':'Choose a gold gate  ·  '+s.collected+' of 3 lit';
   if(r.id===2&&!lit.has('bells'))return run.count('bells')?'Find the other bell':'Ring both bells';
   if(r.id===3&&!lit.has('song'))return x<2000?'Follow the stars down':'Light the lamps under the dancing star';
   if(r.id===4&&!lit.has('lift'))return lit.has('gear')?'Climb to the next wheel':'Find the golden wheel';
   if(r.id===4&&s.y>300)return x<4190&&s.y>720?'Climb to the next wheel':'Climb the steps to the left';
   if(r.id===5){
     if(s.cleared)return 'Pip is safe  ·  Find the blue gate';
     if(!practice&&!lit.has('last'))return 'Turn the wheel to reach Pip';
     return 'Free Pip  ·  Break the feathers  '+run.count('curse')+'/3';
   }
   return lit.has(s.lights[r.id-2])?'Find the blue gate to the mill':'Find the lantern';
 }
 function hud(){
   const gate=run.gate(),o=run.target();
   if($('location').textContent!==s.room.name)$('location').textContent=s.room.name;
   if(practice)$('counters').textContent='Feathers  '+run.count('curse')+' / 3';
   else showTally(s,'☀ '+s.collected+'/3');
   const msg=hint();
   if($('clue').innerHTML!==msg)$('clue').innerHTML=msg;
   $('door').hidden=!gate||!run.visible(gate)||!!s.finish;
   const canCast=!!o&&(o.kind!=='note'||o.initial===run.count('song')+1);
   $('cast').classList.toggle('glow',canCast&&(o.kind!=='feather'||s.beat?.open));
   for(const id of ['left','right','jump','door','cast']){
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
   $('chapter').textContent='STARFALL    ✦    LEVEL ONE';
   $('heading').textContent=win?'Pip is free!':'The Lantern Vale';
   $('summary').textContent=win?'You broke King Nightfeather’s spell. Pip chose to stay with Lorelei.':
     s.cleared?'Pip is safe. Find the hidden jewels in each area.':
     'Light three lanterns to open the rookery. Break the spell on Pip.';
   if(!$('tally'))$('summary').insertAdjacentHTML('afterend','<div id="tally"></div>');
   $('tally').textContent=treasures.summary(s);
   $('routes').replaceChildren();$('options').replaceChildren();$('menu').replaceChildren();
   if(practice){
     $('chapter').textContent='STARFALL    ✦    PRACTICE';
     if(!win){
       $('summary').textContent='Stand by a feather. Wait for the gold ring, then use the wand once.';
       button('menu','Resume',resume);
     }
     button('menu',win?'Play again':'Try again',()=>{start();resume()});
     button('menu','Start Level 1',()=>location.replace('The Lantern Vale.html?start'));
     return;
   }
   if(win)for(const r of s.rooms){
     const spot=document.createElement('div');
     if(r===s.room)spot.className='here';
     const check=s.lit.has(s.lights[r.id-2])||r.id===5&&s.cleared;
     spot.innerHTML='<b>'+(check?'✓ ':'')+r.name+'</b><br>'+(r.seen?'◆ '+r.secrets.filter(a=>a.got).length+' / '+r.secrets.length:'Unvisited');
     $('routes').append(spot);
   }
   if(!win){
     button('options','Open map',showMap);
     const assist=button('options','',()=>{s.help=!s.help;update()});
     function update(){assist.textContent='Full jumps on tap  ·  '+(s.help?'On':'Off');assist.setAttribute('aria-pressed',s.help)}
     update();
   }
   if(win)button('menu','Next · Snowbell Peak',()=>location.assign('../Level%202/Snowbell%20Peak.html'+(muted?'?muted':'')));
   button('menu',win?'Keep exploring':'Resume',()=>{s.won=false;resume()});
   if(win)button('menu','Play again',()=>{start();resume()});
   else if(s.rooms[1].seen&&s.room.id!==1)button('menu','Back to mill',()=>{run.travel(1,Math.max(0,s.room.id-1));resume()});
 }
 const atlas=makeAtlas(1,images,canvas.parentElement);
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
   if(id==='door')run.enter();
 }
 const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'door',KeyS:'door',Enter:'door',Space:'cast',KeyF:'cast'};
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
     if(paused){if(practice&&s.won)start();s.won=false;resume()}else menu();return;
   }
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
 for(const id of ['left','right','jump','cast','door']){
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
   const g=s.room.gates.find(a=>Math.abs(a.x-x)<108&&y<a.y+12&&y>a.y-285&&(!a.lock||a.lock==='trio'||run.visible(a)));
   const o=[...s.room.targets,...s.owls].find(a=>a.left&&Math.abs(x-a.x)<92&&Math.abs(y-a.y)<148);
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
       run.step(1/120,dir,down('jump')||goal!==null);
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
})().catch(err=>{console.error(err);document.getElementById('loading').textContent='Could not load the valley. Please reopen the game.'});
