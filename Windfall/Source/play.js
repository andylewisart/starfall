(()=>{
'use strict';
const game=document.getElementById('game'),c=game.getContext('2d',{alpha:false});
const $=id=>document.getElementById(id);
const {sin,cos,PI,max,min,abs,pow}=Math, tau=2*PI;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const names={bubble:'Pip',ice:'Frost',water:'Splash'};
const sprites=['cast-hero','cast-dragon','cast-ice','expressions','night','spire','mill','undercroft','details','terrain','relics','frame','vault','trestles','buttress','sunspire','icekingdom','icefall','ice-terrain','thunderplume'];
sprites.push('cast-water','tidepalace','tide-terrain','tide-props');
let audio,master,mix,score,foley,pauseTimer,enabled=true;
// Each region keeps its playhead. The special cues borrow the music bus
// and hand it back without restarting the exploration loops.
function makeScore(context,output){
  const air=clips.cave?sample('cave',0,true):null;
  const envelopes=new WeakMap();
  function ramp(param,value,t,length){
    const prev=envelopes.get(param);
    const from=prev?prev.from+(prev.value-prev.from)*clamp((t-prev.t)/prev.length):param.value;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
    else param.cancelScheduledValues(t);
    param.setValueAtTime(from,t);
    param.linearRampToValueAtTime(value,t+length);
    envelopes.set(param,{from,value,t,length});
  }
  function track(name,level,loop,offset=0){
    const bus=context.createGain();bus.gain.value=0;bus.connect(output);
    const {src}=sample(name,level,loop,bus,context.currentTime,offset);
    src.playbackRate.value=0;
    const take={src,bus};
    src.onended=()=>{
      src.disconnect();bus.disconnect();
      if(take===pip){
        pip=null;
        if(active===take){active=null;follow(s,mode)}
      }
    };
    return take;
  }
  let main=null,opening=null;
  let river=null,undertow=null,king=null,pip=null,jazz=null,active=null;
  let visible=false,rescued=false;
  function select(next,fadeOut,fadeIn){
    if(active===next)return;
    const t=context.currentTime;
    if(active){
      // Hold only after the bus goes silent. A quick reversal cancels the
      // scheduled hold before fading the same source back up.
      ramp(active.bus.gain,0,t,fadeOut);
      active.src.playbackRate.setValueAtTime(0,t+fadeOut+.004);
    }
    if(next){
      const rate=next.src.playbackRate;
      rate.cancelScheduledValues(t);rate.setValueAtTime(1,t);
      ramp(next.bus.gain,1,t,fadeIn);
    }
    active=next;
  }
  function retire(take,fade){
    if(!take)return;
    if(active===take)select(null,fade,0);
    take.src.stop(context.currentTime+fade+.012);
  }
  function reset(){
    rescued=false;
    for(const cue of [main,river,undertow,king,pip,jazz])retire(cue,.08);
    main=river=undertow=king=pip=jazz=null;
  }
  function follow(state,screen,initial=false){
    const now=context.currentTime;
    if(screen==='title'){
      if(!opening)opening=clips.title?track('title',.46,true):clips.buttercup?track('buttercup',.42,true,86):null;
      select(opening,.24,.36);
      return;
    }
    if(opening){retire(opening,.75);opening=null}
    if(!main&&clips.buttercup)main=track('buttercup',.45,true);
    // Dialogue hides the actors, including the King. Keep his cue intact.
    if(screen!=='talk')visible=!!state.kingVisible&&!!clips['broken-crown'];
    const tide=state.waterRealm&&clips.undertow;
    const ice=(state.iceRealm||state.waterRealm&&!tide)&&clips.river;
    if(tide&&!undertow)undertow=track('undertow',.48,true);
    if(ice&&!river)river=track('river',.505,true);
    if(king&&king.end<=now){
      king.src.stop();king=null;
    }
    if(visible){
      if(!king)king=track('broken-crown',.49,true);
      king.end=Infinity;
    }else if(king&&king.end===Infinity)king.end=now+.25;
    if(visible||ice||tide){
      retire(pip,.16);pip=null;
    }else if(!rescued&&state.rescue&&!state.friend&&clips['three-bubbles-up']){
      rescued=true;pip=track('three-bubbles-up',.49,false);
    }
    // The power timer belongs to the simulation. Map pause suspends the
    // context, while dialogue holds just this excerpt so voices can play.
    if(state.thunder>0&&clips.thunder){
      if(!jazz){
        const elapsed=max(0,clips.thunder.duration-state.thunder-.075);
        jazz=track('thunder',.465,false,elapsed);
      }
      const paused=screen==='talk'||screen==='pause';
      select(paused?null:jazz,paused?.012:.072,.048);
      return;
    }
    if(jazz){retire(jazz,.072);jazz=null}
    const next=visible?king:tide?undertow:ice?river:pip||main;
    select(next,visible?.115:active===king?.21:.26,
      initial?.11:visible?.205:active===king?.72:pip?.24:tide||ice?.36:.52);
  }
  return {air,follow,reset};
}
const clips={};
const tracks=['buttercup','three-bubbles-up','cave','bubble','broken-crown','river','undertow','thunder'];
if(window.assets?.['audio/title.mp3'])tracks.push('title');
const tunes={double:[783,1047,1568],wand:[659,1174],warning:[294,392],star:[1174,1568],gem:[659,880,1318],save:[659,880],jump:[329,494],land:[165],bounce:[392,659,988],bump:[220,146],splash:[392,262,196],skid:[209],win:[523,659,784,1046,1318,1568,2093],talk:[587,784]};
// Decode ahead of time. Prioritize the small wand clip over the long score.
async function prepareAudio(){
  if(!window.OfflineAudioContext||(!window.assets&&location.protocol==='file:'))return;
  const decoder=new OfflineAudioContext(2,1,48000);
  async function load(name){
    const path='audio/'+name+'.mp3';
    const data=await (await fetch(window.assets?.[path]||path)).arrayBuffer();
    clips[name]=await decoder.decodeAudioData(data);
  }
  const wand=load('foley/wand');
  const music=Promise.allSettled(tracks.map(load));
  const effects=window.makeFoley?.files||[];
  Promise.allSettled([wand,...effects.filter(name=>name!=='wand').map(name=>load('foley/'+name))]);
  await music;
}
const readyAudio=prepareAudio();
// Opening the device can take several frames. Keep it idle until wake()
// is called by a gesture. Browsers requiring a gesture to open it retry there.
let standby;
if(window.AudioContext){
  try{
    standby=new AudioContext({latencyHint:'interactive'});
    if(standby.state==='running')standby.suspend();
  }catch{}
}
function sample(name,level,loop=false,destination=mix,time=audio.currentTime,offset=0){
  const src=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=clips[name];src.loop=loop;
  gain.gain.value=level;
  src.connect(gain);gain.connect(destination);src.start(time,offset);
  return {src,gain:gain.gain};
}
// Leave the recordings intact. Only ramp the edges of the decoded buffers.
function smoothEdges(song){
  if(!song)return;
  const edge=Math.round(song.sampleRate*.006);
  for(let k=0;k<song.numberOfChannels;k++){
    const channel=song.getChannelData(k);
    for(let i=0;i<edge;i++){
      const gain=.5-.5*cos(PI*i/(edge-1));
      channel[i]*=gain;
      channel[channel.length-1-i]*=gain;
    }
  }
}
function startMusic(){
  for(const name of ['title','buttercup','three-bubbles-up','broken-crown','river','undertow','thunder'])smoothEdges(clips[name]);
  score=makeScore(audio,mix);
  score.follow(s,mode,true);
  updateMusic();
}
function updateMusic(){
  if(!score)return;
  const now=audio.currentTime;
  const air=mode==='title'||s.iceRealm||s.waterRealm?0:!s.sun&&s.y>1880?.27:.05;
  if(air!==score.airLevel){
    score.airLevel=air;
    score.air?.gain.setTargetAtTime(air,now,s.iceRealm?.06:.6);
  }
}
function resetMusic(){
  foley?.reset();
  score?.reset();
  updateMusic();
}
function volume(){
  if(!master)return;
  if(!enabled)foley?.reset();
  // The map holds the whole audio clock, including the one-shot reunion.
  // Mute remains a volume control while the journey continues.
  clearTimeout(pauseTimer);
  const pause=mode==='pause'||document.hidden;
  const g=master.gain,t=audio.currentTime,on=enabled&&!pause;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
  g.linearRampToValueAtTime(on?1:0,t+(on?.18:.045));
  if(pause)pauseTimer=setTimeout(()=>audio.suspend(),65);
  else audio.resume();
}
document.addEventListener('visibilitychange',volume);
function wake(){
  if(!enabled||!window.AudioContext)return;
  const first=!audio;
  if(first){
    audio=standby||new AudioContext({latencyHint:'interactive'});
    master=audio.createGain();mix=audio.createDynamicsCompressor();
    mix.threshold.value=-7;mix.knee.value=4;mix.ratio.value=5;mix.release.value=.14;
    mix.connect(master);master.connect(audio.destination);
    foley=window.makeFoley?.(audio,mix,clips,master);
    if(document.hidden)master.gain.value=0;
    readyAudio.then(startMusic);
  }
  if((first||audio.state!=='running')&&mode!=='pause'&&!document.hidden)audio.resume();
}
window.addEventListener('pointerup',()=>{if(audio?.state==='suspended')wake()});
function sound(key){
  if(!enabled||!audio)return;
  if(foley&&clips[key==='wand'?'foley/wand':'foley/jump'])return foley.play(key,s);
  if(!tunes[key])return;
  if(key==='bounce'&&clips.bubble)return sample('bubble',.38);
  const D=key==='win'?.15:key==='talk'?.085:key==='gem'?.102:.047;
  tunes[key].forEach((note,i)=>{
    let o=audio.createOscillator(),a=audio.createGain(),start=audio.currentTime+i*D;
    o.type=['land','jump','splash','skid','bump'].includes(key)?'triangle':'sine';o.frequency.value=note;
    const end=start+(key==='win'?.63:key==='land'?.105:.235);
    if(key==='bounce'||key==='jump'||key==='surf')o.frequency.exponentialRampToValueAtTime(note*1.48,end);
    a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(key==='land'||key==='skid'?.014:key==='star'||key==='talk'?.013:.031,start+(key==='wand'?.002:.012));
    a.gain.exponentialRampToValueAtTime(.0001,end);
    o.connect(a);a.connect(key==='wand'?master:mix);o.start(start);o.stop(end+.01);
  });
}
const images={};
const trip=makeJourney(sound,state=>actors.wandTip(state),images),{level,s,types,colors}=trip;
let practice=({'#sunspire':'spire','#rookery':true,'#ice':'ice','#thunder':'thunder','#tideheart':'tide'})[location.hash];
if(practice)trip.reset(practice);
const difficulty=makeDifficulty({
  set:value=>{s.difficulty=value},
  pause:()=>screen('pause'),resume:()=>screen('play')
});
let actors,prism,world,spire,iceWorld,runway,ground,magic,talk,chapter,mode='loading',prev=0,residual=0;
function box(x,y,w,h,r,fill,stroke,width=1){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function text(str,x,y,size,color='#fff',align='center',weight=700){
  c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y);
}
function glow(x,y,r,color,k=1){
  c.save();c.globalAlpha*=clamp(k);c.globalCompositeOperation='lighter';
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.39,color+'51');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
const starPath=new Path2D();
for(let j=0;j<10;j++){
  const r=j%2?8.25:16.8;
  starPath[j?'lineTo':'moveTo'](sin(PI*j/5)*r,-cos(PI*j/5)*r);
}
starPath.closePath();
function star(x,y,k,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.lineJoin='round';
  glow(0,0,34,'#ffac2e',.81);
  c.strokeStyle='#78385d';c.lineWidth=5;c.stroke(starPath);c.lineWidth=2.2;c.strokeStyle='#fff8ce';c.stroke(starPath);
  const g=c.createLinearGradient(0,-15,0,17);
  g.addColorStop(0,'#fffabe');g.addColorStop(.51,'#ffdc34');g.addColorStop(1,'#ff8800');c.fillStyle=g;c.fill(starPath);
  c.fillStyle='#fff';c.fill(new Path2D('M-4 -11Q-3 -5 3 -5Q-3 -5 -4 1Q-5 -5 -11 -5Q-5 -5 -4 -11'));c.restore();
}
function gem(x,y,tint,k=1,empty=false){
  c.save();c.translate(x,y);c.scale(k,k);
  if(!empty)glow(0,0,51,tint,.75);
  const p=new Path2D('M-17 -9L-10 -18H10L17 -9 0 17Z');
  c.fillStyle=empty?'#181334':tint;c.fill(p);
  c.strokeStyle=empty?'#847fab':'#fffcec';c.lineWidth=2;c.stroke(p);
  if(!empty){
    c.fillStyle='#45177166';c.fill(new Path2D('M-17 -9L0 17 -6 -9 0 -18Z M17 -9L0 17 6 -9 0 -18Z'));
    c.fillStyle='#ffffffe3';c.fill(new Path2D('M-6 -9L0 -18 6 -9Z M-17 -9L-10 -18 -6 -9Z'));
    c.lineWidth=1;c.stroke(new Path2D('M-17 -9H17M0 17L-6 -9 0 -18 6 -9 0 17'));
  }
  c.restore();
}
function shadow(x,y,alpha,w){
  c.save();c.translate(x,y);c.scale(1,.21);c.globalAlpha=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#14072e');g.addColorStop(1,'#18072e00');c.fillStyle=g;
  c.fillRect(-w,-w,w*2,w*2);c.restore();
}
let tideWorld;
function scene(){
  s.kingVisible=false;
  c.setTransform(game.width/1280,0,0,game.height/720,0,0);
  const area=s.waterRealm?tideWorld:s.iceRealm?iceWorld:s.sun?spire:world;
  c.save();c.translate(-s.camX,-s.camY);area.back(s);
  if(s.iceRealm){
    if(s.camX<10600)iceWorld.waterfall(10200,2160,s.t,true);
    runway.back(s);
  }else if(!s.waterRealm){
    if(!s.sun&&s.camX>2400&&s.camY>1040)iceWorld.waterfall(3865,2350,s.t,s.friend);
    spire.walls(s);ground.back(s);
  }
  if(mode==='talk'){area.front(s);c.restore();return}
  for(const item of s.items){
    if(item.got||abs(item.x-s.camX-640)>703||abs(item.y-s.camY-360)>410)continue;
    let y=item.y+5*sin(3.4*s.t+item.i);
    if(item.kind==='gem')gem(item.x,y,colors[item.type],1.31);
    else star(item.x,y,.62+.07*sin(s.t*4+item.i),sin(s.t*2+item.i)*.17);
  }
  chapter.back();
  for(const p of level.platforms){
    if(!trip.tide.visible(p))continue;
    if(s.x<p.x-2||s.x>p.x+p.w+2||p.i===26&&!s.lakeFrozen||p.i>=29&&p.i<33&&!s.fallsFrozen||p.i===33&&!s.pearlPlaced)continue;
    const y=p.i===26?level.rampY(s.x):p.y;
    if(y>=s.y-1&&y-s.y<133)shadow(s.x,y+1,.89*(1-(y-s.y)/135),45);
  }
  magic.back(s);
  if(s.trio)chapter.celebrate();
  else if(s.friend){
  glow(s.dx,s.dy-15,116,colors[s.type],.16);
  if(s.oldType&&s.swap>.37){
    c.save();c.globalAlpha=(s.swap-.37)*.8;
    actors.dragon({...s,type:s.oldType,dx:s.dx-s.face*50*(1-s.swap),dy:s.dy-64*(1-s.swap)});c.restore();
  }
  c.save();c.globalAlpha=clamp(1.37-s.swap);
  if(s.waterRealm&&!s.waterFriend&&s.waterThaw)c.globalAlpha*=clamp((1.22-s.waterThaw)/.42);
  actors.dragon(s);c.restore();
  }
  c.save();
  if(s.invuln>0&&!s.thunder)c.globalAlpha*=.65+.35*abs(sin(s.t*14));
  c.globalAlpha*=1-s.fall;
  const behind=c.createRadialGradient(s.x,s.y-61,0,s.x,s.y-61,94);
  behind.addColorStop(0,'#10063566');behind.addColorStop(1,'#08042b00');c.fillStyle=behind;c.fillRect(s.x-99,s.y-160,198,199);
  if(s.thunder)prism.draw(s);
  else {prism.reset();actors.hero(s)}
  c.restore();
  magic.front(s);chapter.front();
  if(!s.waterRealm)(s.iceRealm?runway:ground).front(s);
  area.front(s);c.restore();
  if(s.fall>0)box(0,0,1280,720,0,'rgba(21,12,63,'+s.fall*.66+')');
}
function overlay(){
  box(0,0,1280,720,0,'#10152e88');
  if(mode==='win')chapter.win();else chapter.map();
}
function explore(){trip.explore();screen('play')}
const holds=new Map();
let left=0,right=0,heldJump=false,heldMagic=false;
function apply(){
  const v=[...holds.values()];
  left=v.lastIndexOf('left')+1;right=v.lastIndexOf('right')+1;
  const jump=v.includes('jump'),power=v.includes('power');
  if(heldJump!==jump)trip.jump(jump);
  if(heldMagic!==power)trip.magic(power);
  heldJump=jump;heldMagic=power;
  for(let id of ['left','right','power','jump'])$(id).classList.toggle('down',v.includes(id));
}
function clear(){holds.clear();apply();trip.release()}
function screen(name){
  const wasPaused=mode==='pause';
  mode=name;clear();
  if(wasPaused||name==='pause')volume();
  $('tools').hidden=$('tray').hidden=$('mobileTip').hidden=mode!=='play';
  $('titleScreen').hidden=mode!=='title';
  $('toTitle').hidden=mode!=='pause'&&mode!=='win';
  difficulty.screen(name);
  if(mode==='talk'){talk.begin(s.type,s.meeting);s.meeting=false;sound('talk')}
}
function restart(){
  trip.reset(practice);residual=0;resetMusic();screen('play');
  updateHUD();
}
// The first gesture unlocks music even in browsers that block autoplay.
// Continue stays in Windfall. New Game starts the campaign in Lantern Vale.
let returnMode=null;
function showMenu(){
  wake();
  $('begin').hidden=true;
  $('continueGame').hidden=!returnMode;
  $('newGame').classList.toggle('sunButton',!returnMode);
  $('newGame').hidden=$('titleAudio').hidden=false;
  $('titleDifficulty').hidden=!returnMode;
  $('titleMute').toggleAttribute('hidden',enabled);
  $('titleAudio').setAttribute('aria-label',enabled?'Mute music':'Play music');
}
$('begin').onclick=showMenu;
$('titleScreen').onclick=e=>{if(e.target===$('titleScreen')&&!$('begin').hidden)showMenu()};
$('titleAudio').onclick=()=>{action('sound');showMenu()};
$('toTitle').onclick=()=>{
  returnMode=mode==='win'?'win':'play';
  screen('title');foley?.reset();showMenu();updateMusic();
  score?.follow(s,mode);
};
$('continueGame').onclick=()=>{
  screen(returnMode);returnMode=null;
  updateMusic();score?.follow(s,mode);
};
$('newGame').onclick=()=>{
  if(returnMode&&!window.confirm('Start Level 1 at Clover Hill? You will leave this Windfall run.'))return;
  location.assign('../Level%201/The%20Lantern%20Vale.html'+(enabled?'':'?muted'));
};
function leaveSpire(){if(s.sun||s.iceRealm||s.waterRealm){screen('play');trip.enter(true)}}
function chatNext(){if(talk.next())sound('talk');else screen('play')}
function action(id){
  if(id==='sound'){
    enabled=!enabled;$('mute').toggleAttribute('hidden',enabled);
    if(enabled)wake();
    volume();sound('star');return;
  }
  if(id==='size'){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(()=>{});
    return;
  }
  if(mode==='loading')return;
  if(mode==='talk'){if(id==='pause')screen('play');else if(['jump','talk','enter'].includes(id))chatNext();return}
  if(id==='restart'){if(mode==='pause')restart();return}
  if(mode==='win'){if(['jump','enter','pause'].includes(id))explore();return}
  if(id==='pause'){screen(mode==='pause'?'play':'pause');return}
  if(mode==='pause'){
    if(id==='enter'||id==='jump')screen('play');
    else if(id==='door')leaveSpire();
    return;
  }
  if(id==='wand'){trip.wand();return}
  if(id==='place'){trip.pearl.place();return}
  if(id==='swap'||id==='ice'||id==='bubble'||id==='water'){trip.swap(id==='swap'?undefined:id);return}
  if(id==='door')trip.enter();
  if(id==='talk'&&s.friend&&!s.fall&&!s.complete)screen('talk');
}
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'wand',
  KeyQ:'swap',Digit1:'bubble',Digit2:'ice',Digit3:'water',KeyB:'place',
  ShiftLeft:'power',ShiftRight:'power',KeyE:'power',ArrowDown:'door',KeyS:'door',KeyT:'talk',
  KeyM:'sound',KeyP:'pause',Escape:'pause',KeyF:'wand',KeyG:'size',KeyR:'restart',Enter:'enter'};
const held=new Set(['left','right','power','jump']);
function press(key,id){
  if(id!=='sound')wake();
  if(mode==='play'&&held.has(id)){holds.set(key,id);apply()}
  else action(id);
}
function release(key){if(holds.delete(key))apply()}
window.addEventListener('keydown',e=>{
  if(difficulty.owns(e))return;
  if(mode==='title'){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='Tab')return;
    if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code)){
      if(e.repeat)e.preventDefault();
      return;
    }
    if(e.repeat)return;
    if(['Enter','Space','KeyW','ArrowUp'].includes(e.code)){
      e.preventDefault();
      if(!$('begin').hidden)showMenu();
      else $(returnMode?'continueGame':'newGame').click();
    }else if(e.code==='KeyI'&&!$('titleDifficulty').hidden)$('titleDifficulty').click();
    else if(e.code==='KeyM'&&$('begin').hidden)$('titleAudio').click();
    else if(e.code==='KeyG')action('size');
    else if(e.code==='Escape'&&returnMode)$('continueGame').click();
    return;
  }
  if(e.target===$('toTitle')&&['Space','Enter'].includes(e.code))return;
  const id=e.code==='Space'&&mode!=='play'?'enter':keymap[e.code];if(!id||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(!e.repeat)press(e.code,id);
});
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',()=>{clear();if(mode==='play'&&s.moving&&!s.complete)screen('pause')});
document.addEventListener('contextmenu',e=>e.preventDefault());
for(const b of document.querySelectorAll('#tools button:not(#difficultyButton), #tray button')){
  b.onpointerdown=e=>{
    e.preventDefault();if(e.button!==0)return;
    b.setPointerCapture(e.pointerId);press(e.pointerId,b.id);
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>release(e.pointerId);
  b.onpointermove=e=>{
    const k=e.pointerId;
    if(!['left','right'].includes(holds.get(k)))return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')?.id;
    if(target==='left'||target==='right'){holds.set(k,target);apply()}
  };
  b.onclick=e=>{if(!e.detail)action(b.id)};
}
game.onpointerdown=e=>{
  e.preventDefault();wake();
  const r=game.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;
  if(mode==='play')trip.thunder.tap(x+s.camX,y+s.camY);
  else if(mode==='talk'){if(x>1156&&y<130)screen('play');else chatNext()}
  else if(mode==='pause'&&(s.sun||s.iceRealm||s.waterRealm)&&x>=176&&x<=426&&y>=60&&y<=149)leaveSpire();
  else if(mode==='pause'&&y>575&&y<665){if(x>=287&&x<640)restart();else if(x>640)screen('play')}
  else if(mode==='win'&&y>420)explore();
};
let pictured,nextSeen;
const portraits=new Map();
function updateHUD(){
  $('talk').hidden=$('power').hidden=!s.friend;
  const wand=$('wand'),power=$('power'),door=$('door');
  const swap=$('swap'),cold=s.type==='ice',water=s.type==='water';
  swap.hidden=!s.frostFriend;
  $('place').hidden=!trip.pearl.canPlace();
  const other=trip.nextDragon();
  if(pictured!==s.type||nextSeen!==other){
    pictured=s.type;nextSeen=other;
    for(const [button,type] of [[power,pictured],[swap,other]]){
      const g=button.querySelector('canvas').getContext('2d');
      if(!portraits.has(type)){
        const icon=document.createElement('canvas');icon.width=icon.height=136;
        makeActors(icon.getContext('2d'),images).portrait(type,68,68,68);
        portraits.set(type,icon);
      }
      g.clearRect(0,0,136,136);g.drawImage(portraits.get(type),0,0);
      button.style.setProperty('--tone',colors[type]);
    }
    power.title=water?'Splash • Spout at rest or surf while moving (E)':cold?'Frost • Freeze (E)':'Pip • Bounce and float (E)';
    power.querySelector('span').textContent=cold?'Freeze':'Bounce';
    swap.title='Swap to '+names[other]+' (Q)';
    swap.setAttribute('aria-label',swap.title);
    swap.querySelector('span').textContent='Swap';
  }
  const moving=left!==right;
  if(water)power.querySelector('span').textContent=moving?'Surf':'Spout';
  swap.classList.toggle('now',s.type!=='bubble'&&(s.ground?.i===27||s.iceFlight&&s.difficulty>0));
  const gate=trip.gate();
  door.hidden=!gate&&!trip.canDrop();
  const doorLabel=gate?'Enter':'Drop';
  if(door.querySelector('span').textContent!==doorLabel)door.querySelector('span').textContent=doorLabel;
  door.classList.toggle('ready',!!gate);
  wand.style.setProperty('--tone',s.friend?colors[s.type]:'#ffe395');
  wand.classList.toggle('down',s.wand>.47);
  wand.classList.toggle('ready',!!trip.tide.target()||!!trip.winter.target()||s.king.inReach||s.shots.some(a=>!a.returned)||s.curse>0&&Math.hypot(s.x-2780,s.y-2460)<600);
  const edge=s.ground?.i===22&&s.x>6585&&s.vx>0;
  const peak=s.sun&&!s.ground&&!s.spent.bubble&&s.vy>-330&&s.vy<245;
  $('jump').classList.toggle('now',!!s.king.jumpNow||!!s.wall||edge||
    (peak&&s.wing&&!s.lastWall&&s.safe.p.i===22));
  power.classList.toggle('ready',s.waterRealm&&(water&&!s.tideRaised||cold&&s.tideRaised&&!s.tideFrozen||s.type==='bubble'&&s.x>18360&&!s.bellRung)||(cold?s.iceRealm&&!s.lakeFrozen||s.ground?.i===9&&!s.fallsFrozen:
    peak&&!s.wall&&(!s.wing||!!s.lastWall)||s.iceRealm&&!s.spent.bubble&&(s.iceFlight||s.ground?.i===27&&s.x>13700)));
  power.classList.toggle('spent',!heldMagic&&(cold?s.iceBreath>0:s.cool>0||!!s.spent[water?(moving?'surf':'jet'):'bubble']));
  const j=$('jump').querySelector('span'),label=s.wall?'Kick':s.wing&&!s.ground?'Again':'Jump';
  if(j.textContent!==label)j.textContent=label;
  $('jump').classList.toggle('ready',s.wing&&!s.ground);
}
function frame(time){
  const dt=clamp((time-prev)/1000,0,.075);prev=time;
  if(mode==='title'){requestAnimationFrame(frame);return}
  if(mode==='play'||mode==='win'){
    residual+=dt;
    while(residual>=1/120){
      trip.step(1/120,Math.sign(right-left));
      residual-=1/120;
    }
    if(s.meeting&&mode==='play')screen('talk');
    if(s.win>=1&&mode==='play')screen('win');
    updateHUD();updateMusic();
  }
  scene();
  // The conversation hides the stage without moving anyone off it.
  score?.follow(s,mode);
  if(enabled)foley?.follow(s,mode);
  if(mode==='play'&&!s.complete)chapter.hud();
  else if(mode==='talk')talk.draw(dt,s);
  else if(mode==='pause'||mode==='win')overlay();
  requestAnimationFrame(frame);
}
async function start(){
  $('painting').src=window.assets?.['starfall.png']||'starfall.png';
  const painting=$('painting').decode();
  await Promise.all(sprites.map(async stem=>{
    const file=stem+'.png',i=new Image();i.src=window.assets?.[file]||file;
    await i.decode();images[file]=i;
  }));
  actors=makeActors(c,images);prism=makePrism(c,images);world=makeWorld(c,images,level);ground=makeGround(c,images,level);magic=makeMagic(c,images);
  spire=makeSunspire(c,images,level,{glow,star});
  iceWorld=makeIceWorld(c,images,level);runway=makeIceRun(c,images,level);
  tideWorld=makeTideWorld(c,images,level);
  talk=makeTalk(c,images,actors,{text,box,glow,names,colors});
  chapter=makeChapter(c,s,images,actors,{text,box,glow,star,gem,shadow,colors},trip);
  await painting;
  for(let n=0;n<42;n++){
    const spark=document.createElement('i');
    spark.style.cssText='left:'+((n*37.41)%99)+'%;top:'+((n*17.7)%97)+'%;--size:'+(n%5*.22+.38)+'cqw;--speed:'+(1.3+n%7*.32)+'s;--delay:-'+n*.73+'s';
    $('starlight').append(spark);
  }
  screen(practice||location.hash==='#prototype'?'play':'title');prev=performance.now();frame(prev);$('loading').hidden=true;
}
start().catch(e=>{$('loading').textContent='Open Windfall.html to start the adventure.';console.error(e)});
})();
