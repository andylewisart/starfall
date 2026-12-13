(()=>{
'use strict';
const game=document.getElementById('game'),c=game.getContext('2d',{alpha:false});
const $=id=>document.getElementById(id);
const {sin,cos,PI,max,min,abs,pow}=Math, tau=2*PI;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const names={bubble:'Pip',ice:'Frost',water:'Splash'};
const sprites=['cast-hero','cast-dragon','cast-ice','cast-water','expressions','bat','downs','banks','garlands','night'];
let audio,master,mix,kingMusic,enabled=true;
// Let the viewport, not a room boundary or a sentry, call the King's music.
// The exploration cue runs under one shared fader, so it can resume in time.
function makeKingMusic(context,output,clip){
  const bed=context.createGain();bed.connect(output);
  let voice=null,visible=false;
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
  function follow(show){
    if(!clip)return;
    const t=context.currentTime;
    if(voice&&voice.end<=t){
      voice.src.stop();voice.src.disconnect();voice.fader.disconnect();voice=null;
    }
    if(show===visible)return;
    visible=show;
    if(show){
      ramp(bed.gain,0,t,.115);
      if(!voice){
        const src=context.createBufferSource(),fader=context.createGain();
        src.buffer=clip;src.loop=true;src.connect(fader);fader.connect(output);
        fader.gain.value=0;
        src.start(t+.09);voice={src,fader};
      }
      voice.end=Infinity;ramp(voice.fader.gain,.36,t,.155);
    }else{
      if(voice){
        ramp(voice.fader.gain,0,t,.21);
        // Re-entering the edge during the tail reuses this voice.
        voice.end=t+.25;
      }
      ramp(bed.gain,1,t,.72);
    }
  }
  return {bed,follow};
}
const clips={};
const cues={bounce:['bubble',.40],ice:['ice',.46],jet:['water',.63],surf:['water',.59]};
const tunes={wand:[659,1174],warning:[294,392],star:[1174,1568],gem:[659,988,1318,1976],save:[659,880],jump:[329,494],land:[165],bounce:[392,659,988],ice:[1318,1760],surf:[349,523],jet:[523,784,1046],swap:[784,1174,1568],bump:[220,146],splash:[392,262,196],skid:[209],win:[523,659,784,1046,1318,1568,2093],talk:[587,784]};
// Decode ahead of time, without opening a playback device. The offline build
// includes all five files. For live editing, serve Source on localhost.
async function prepareAudio(){
  if(!window.OfflineAudioContext||(!window.assets&&location.protocol==='file:'))return;
  const decoder=new OfflineAudioContext(2,1,44100);
  await Promise.allSettled(['music','cave','bubble','ice','water','king'].map(async name=>{
    const path='audio/'+name+'.mp3';
    const data=await (await fetch(window.assets?.[path]||path)).arrayBuffer();
    const reader=name==='king'?new OfflineAudioContext(2,1,48000):decoder;
    clips[name]=await reader.decodeAudioData(data);
  }));
  const music=clips.music;
  if(music){
    // The two phrases resolve on a sustained chord. Overlap that chord
    // with the first half-second, before the cue's recorded fade to silence.
    const period=Math.round(33.23*music.sampleRate),overlap=Math.round(.54*music.sampleRate);
    if(period+overlap<=music.length){
      for(let ch=0;ch<music.numberOfChannels;ch++){
        const samples=music.getChannelData(ch);
        for(let i=0;i<overlap;i++){
          const a=i/(overlap-1)*PI/2;
          samples[period+i]=samples[period+i]*cos(a)+samples[i]*sin(a);
        }
      }
    }
  }
}
const readyAudio=prepareAudio();
function sample(name,level,loop=false){
  const src=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=clips[name];src.loop=loop;
  if(name==='music'&&src.buffer.duration>=33.77){src.loopStart=.54;src.loopEnd=33.77}
  if(loop){
    gain.gain.setValueAtTime(0,audio.currentTime);
    gain.gain.linearRampToValueAtTime(level,audio.currentTime+1.15);
  }else gain.gain.value=level;
  src.connect(gain);gain.connect(name==='music'?kingMusic.bed:mix);src.start();
}
function volume(){
  if(!master)return;
  const g=master.gain,t=audio.currentTime,on=enabled&&!document.hidden;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
  g.linearRampToValueAtTime(on?1:0,t+(on?.18:.045));
}
document.addEventListener('visibilitychange',volume);
function wake(){
  if(!enabled||!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();master=audio.createGain();mix=audio.createDynamicsCompressor();
    mix.threshold.value=-7;mix.knee.value=4;mix.ratio.value=5;mix.release.value=.14;
    mix.connect(master);master.connect(audio.destination);
    if(document.hidden)master.gain.value=0;
    readyAudio.then(()=>{
      kingMusic=makeKingMusic(audio,mix,clips.king);
      kingMusic.follow(!!s.kingVisible);
      if(clips.cave)sample('cave',.44,true);
      if(clips.music)sample('music',.15,true);
    });
  }
  if(audio.state==='suspended')audio.resume();
}
window.addEventListener('pointerup',()=>{if(audio?.state==='suspended')wake()});
function sound(key){
  if(!enabled||!audio||!tunes[key])return;
  if(cues[key]&&clips[cues[key][0]])return sample(...cues[key]);
  const D=key==='win'?.15:key==='talk'?.085:key==='gem'?.102:.047;
  tunes[key].forEach((note,i)=>{
    let o=audio.createOscillator(),a=audio.createGain(),start=audio.currentTime+i*D;
    o.type=['land','jump','splash','skid','bump'].includes(key)?'triangle':'sine';o.frequency.value=note;
    const end=start+(key==='win'?.63:key==='land'?.105:.235);
    if(key==='bounce'||key==='jump'||key==='surf')o.frequency.exponentialRampToValueAtTime(note*1.48,end);
    a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(key==='land'||key==='skid'?.022:.052,start+.012);
    a.gain.exponentialRampToValueAtTime(.0001,end);
    o.connect(a);a.connect(mix);o.start(start);o.stop(end+.01);
  });
}
const trip=makeJourney(sound,state=>actors.wandTip(state)),{level,s,types,colors}=trip;
const images={};
let actors,world,magic,talk,chapter,mode='loading',prev=0,residual=0,elapsed=0;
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
function scene(){
  s.kingVisible=false;
  c.setTransform(game.width/1280,0,0,game.height/720,0,0);
  c.save();c.translate(-s.camX,-s.camY);world.back(s);
  if(mode==='talk'){world.front(s);c.restore();return}
  for(const item of s.items){
    if(item.got||abs(item.x-s.camX-640)>703)continue;
    let y=item.y+5*sin(3.4*s.t+item.i);
    if(item.kind==='gem')gem(item.x,y,colors[item.type],1.31);
    else star(item.x,y,.93+.09*sin(s.t*4+item.i),sin(s.t*2+item.i)*.17);
  }
  chapter.back();
  for(const p of level.platforms)if(s.x>p.x-2&&s.x<p.x+p.w+2&&p.y>=s.y-1&&p.y-s.y<133)shadow(s.x,p.y+1,.89*(1-(p.y-s.y)/135),45);
  magic.back(s);
  if(s.friend){
  glow(s.dx,s.dy-15,116,colors[s.type],.16);
  if(s.oldType&&s.swap>.37){
    c.save();c.globalAlpha=(s.swap-.37)*.8;
    actors.dragon({...s,type:s.oldType,dx:s.dx-s.face*50*(1-s.swap),dy:s.dy-64*(1-s.swap)});c.restore();
  }
  c.save();c.globalAlpha=clamp(1.37-s.swap);actors.dragon(s);c.restore();
  }
  c.save();
  if(s.invuln>0)c.globalAlpha*=.65+.35*abs(sin(s.t*14));
  c.globalAlpha*=1-s.fall;
  const behind=c.createRadialGradient(s.x,s.y-61,0,s.x,s.y-61,94);
  behind.addColorStop(0,'#10063566');behind.addColorStop(1,'#08042b00');c.fillStyle=behind;c.fillRect(s.x-99,s.y-160,198,199);
  actors.hero(s);c.restore();
  magic.front(s);chapter.front();world.front(s);c.restore();
  if(s.fall>0)box(0,0,1280,720,0,'rgba(21,12,63,'+s.fall*.66+')');
}
function overlay(){
  const win=mode==='win';
  box(0,0,1280,720,0,'rgba(6,5,29,.62)');
  box(222,95,836,531,38,'#181436f7','#fbe2ac',3);
  text(win?'You freed Pip!':'Princess Lorelei’s magic',640,165,53,'#ffe69b','center',850);
  if(win){
    for(let i=0;i<3;i++){
      let x=418+222*i;
      c.save();c.translate(x,327);c.scale(1.2,1.2);
      actors.dragon({...s,type:types[i],dx:0,dy:0,joy:1,dface:i===2?-1:1,flap:s.flap+i});c.restore();
    }
    text(s.stars+' of '+s.total+' stars    •    '+s.gems+' of 3 secret jewels',640,451,30,'#fff6d4');
    box(463,510,354,75,37,'#ffdb81');text('Play again  ›',640,546,30,'#2f1d3a');
  }else{
    const touch=matchMedia('(pointer:coarse)').matches;
    const lines=['Bubble a bat. Bounce and float.','Freeze a bat. Skate on ice.','Push a bat. Spout up or surf.'];
    types.forEach((type,i)=>{
      const y=255+i*78;
      actors.portrait(type,318,y,30);text((i+1)+'   '+names[type],368,y,24,colors[type],'left');
      text(lines[i],523,y,22,'#fff','left',600);
    });
    text(touch?'Use Wand to break the spell. Tap a friend to switch.':'Move  ← →    Jump  W / ↑    Wand  Space    Dragon  E    Swap  Q    Talk  T',640,481,21,'#ccc7f6');
    box(310,521,306,64,32,'#383259','#aca7e5');text(touch?'Restart':'Restart  •  R',463,552,25);
    box(663,521,306,64,32,'#ffdb81');text('Resume  ›',816,552,25,'#282044');
  }
}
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
  mode=name;clear();
  $('tools').hidden=$('tray').hidden=$('mobileTip').hidden=mode!=='play';
  if(mode==='talk'){talk.begin(s.type,s.meeting);s.meeting=false;sound('talk')}
}
function restart(){trip.reset();screen('play')}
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
  if(mode==='win'){if(id==='jump'||id==='enter')restart();return}
  if(id==='pause'){screen(mode==='pause'?'play':'pause');return}
  if(mode==='pause'){if(id==='enter'||id==='jump')screen('play');return}
  if(id==='wand'){trip.wand();return}
  if(types.includes(id))trip.swap(id);
  if(id==='cycle')trip.swap(types[(types.indexOf(s.type)+1)%3]);
  if(id==='talk'&&s.friend&&!s.fall&&!s.complete)screen('talk');
}
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'wand',
  ShiftLeft:'power',ShiftRight:'power',KeyE:'power',Digit1:'bubble',Digit2:'ice',Digit3:'water',KeyT:'talk',KeyQ:'cycle',
  KeyM:'sound',KeyP:'pause',Escape:'pause',KeyF:'wand',KeyG:'size',KeyR:'restart',Enter:'enter'};
const held=new Set(['left','right','power','jump']);
function press(key,id){
  if(id!=='sound')wake();
  if(mode==='play'&&held.has(id)){holds.set(key,id);apply()}
  else action(id);
}
function release(key){if(holds.delete(key))apply()}
window.addEventListener('keydown',e=>{
  const id=e.code==='Space'&&mode!=='play'?'enter':keymap[e.code];if(!id||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(!e.repeat)press(e.code,id);
});
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',()=>{clear();if(mode==='play'&&s.moving&&!s.complete)screen('pause')});
document.addEventListener('contextmenu',e=>e.preventDefault());
for(const b of document.querySelectorAll('button')){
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
  if(mode==='talk'){if(x>1156&&y<130)screen('play');else chatNext()}
  else if(mode==='pause'&&y>495){if(x>=287&&x<640)restart();else if(x>640)screen('play')}
  else if(mode==='win'&&y>464)restart();
};
function updateHUD(){
  $('friends').hidden=!s.practice;
  $('talk').hidden=$('power').hidden=!s.friend;
  const wand=$('wand'),tint=s.friend?colors[s.type]:'#ffe395';
  wand.style.setProperty('--tone',tint);
  wand.classList.toggle('down',s.wand>.47);
  wand.classList.toggle('ready',s.phase==='seal'||!!s.orb&&!s.orb.returning||s.crossed&&!s.unlocked);
  const spell=s.friend?{bubble:'Bubble',ice:'Frost',water:'Push'}[s.type]:'Wand';
  if(wand.querySelector('span').textContent!==spell)wand.querySelector('span').textContent=spell;
  for(let type of types){
    const chosen=String(s.type===type);
    if($(type).getAttribute('aria-pressed')!==chosen)$(type).setAttribute('aria-pressed',chosen);
  }
  let key=s.type==='water'?(left!==right?'surf':'jet'):s.type;
  const label={bubble:'Bounce',water:'Spout',ice:'Freeze',surf:'Surf',jet:'Spout'}[key];
  const power=$('power');power.style.setProperty('--tone',colors[s.type]);
  if(power.dataset.friend!==s.type){
    power.dataset.friend=s.type;
    const g=power.querySelector('canvas').getContext('2d');
    g.clearRect(0,0,136,136);g.drawImage($(s.type).querySelector('canvas'),0,0);
  }
  if(power.querySelector('span').textContent!==label)power.querySelector('span').textContent=label;
  power.classList.toggle('spent',s.cool>0||!!s.spent[key]&&key!=='ice');
  const j=$('jump').querySelector('span'),l=s.friend&&s.type==='bubble'&&!s.ground&&s.vy>0?'Float':'Jump';
  if(j.textContent!==l)j.textContent=l;
}
function frame(time){
  const dt=clamp((time-prev)/1000,0,.075);prev=time;
  if(mode==='play'||mode==='win'){
    residual+=dt;
    while(residual>=1/120){
      trip.step(1/120,Math.sign(right-left));
      residual-=1/120;
    }
    if(s.meeting&&mode==='play')screen('talk');
    if(s.win>=1&&mode==='play')screen('win');
    updateHUD();
  }
  scene();
  kingMusic?.follow(s.kingVisible);
  if(mode==='play'&&!s.complete)chapter.hud();
  else if(mode==='talk')talk.draw(dt,s);
  else if(mode==='pause'||mode==='win')overlay();
  requestAnimationFrame(frame);
}
async function start(){
  await Promise.all(sprites.map(async stem=>{
    const file=stem+'.png',i=new Image();i.src=window.assets?.[file]||file;
    await i.decode();images[file]=i;
  }));
  actors=makeActors(c,images);world=makeWorld(c,images,level);magic=makeMagic(c,images);
  talk=makeTalk(c,images,actors,{text,box,glow,names,colors});
  chapter=makeChapter(c,s,images,actors,{text,box,glow,star,gem,shadow,colors});
  for(const type of types){
    const g=$(type).querySelector('canvas').getContext('2d');makeActors(g,images).portrait(type,68,68,68);
  }
  screen('play');prev=performance.now();frame(prev);$('loading').hidden=true;
}
start().catch(e=>{$('loading').textContent='Open Buttercup Downs.html to start the adventure.';console.error(e)});
})();
/* Built-in Imagegen, bat.png
Production-quality small painted game SPRITE ATLAS for an adorable mischievous cave enemy in a colorful children's fantasy platformer. The first provided image is a REFERENCE for the richly detailed gouache fantasy PAINTING STYLE and glowing atmospheric lighting of top row only. Make a DIFFERENT creature: one little round fluffy indigo bat named Bramble with oversized striped pointed ears, mischievous amber eyes and furry eyebrows, two tiny rounded fangs, a deep purple body with midnight blue tufts, vivid turquoise highlights, warm reflected gold light, little feet, magenta-tipped ears. Cheeky and slightly grumpy but sweet like a kitten. Reads clearly against blue. A whimsical tiny rival rather than a nightmare. Fine plush fur detail, premium polished children's fantasy storybook lighting. 
SQUARE transparent sheet arranged in precise TWO columns by TWO rows. Top LEFT: one whole round fluffy bat BODY ONLY with NO WINGS, two feet, smirking expression looking screen LEFT in three-quarter profile. Top RIGHT: duplicate same exact body without wings with eyes CLOSED squeaking, surprised mouth open comically. Bottom LEFT: one fully detached single right-side bat WING, shoulder on left extending toward right, purple-violet membrane with thin pink luminous edges and star patterns. Bottom RIGHT: one mirrored detached single left-side bat WING, shoulder on right extending left. All pieces each separated with generous transparent margins, each isolated and centered in its own square quadrant, no labels or text, no grids, no background, no glow outside silhouette.
*/
