// Sound: our own recordings, footfalls by kind of ground, and the music.
(function(G){
'use strict';
const {U,damp,clamp}=G;let ac=null,buf={},wg=null,sheet=null,last={},cur=null;const S=.5;
G.MUSIC=G.MUSIC||{};/*SOUNDS*/
const one=[...new Set(['breeze','wings','spray','bubble','pop','wand','star','float','leap','splash','watercall','waterrise','jet','wind','steam','fire','swoop','gears','clank','owl','wheel','icebreath','frost','icebridge','icefree','boil','waterfall','lostall','sea','snap','ram','roar','kingcall','land','gate','clink','drum','alarm','paper',...['pip','frost','blaze','splash','lucky','gold'].flatMap(d=>[1,2,3].map(i=>d+i)),...(G.OWN||[])])];
const loops={};G.loopVol={boil:0,waterfall:0,sea:0,basinfill:0,cellarbed:0,wheelturn:0,chainpull:0,gale:0,beam:0,treadmill:0,sails:0};                         // sounds that go on as long as she is near them
const MUSIC=G.MUSIC=G.MUSIC||{};                                            // name -> {file, vol}
const tracks={};G.want='';
const wake=G.wake=()=>{if(ac){if(ac.state!=='running')ac.resume();return;}try{ac=new AudioContext();}catch{return;}
  const out=ac.createGain();out.gain.value=.85;out.connect(ac.destination);ac.out=out;ac.outV=G.volS;out.gain.value=G.hush?0:.85*G.volS;
  for(const n of one)G.raw(n+'.mp3').then(b=>ac.decodeAudioData(b.buffer)).then(b=>{buf[n]=b;if(n in G.loopVol){const s=ac.createBufferSource(),g=loops[n]=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=b.duration-.1;g.gain.value=0;s.connect(g).connect(out);s.start();}if(n==='breeze'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.4;s.loopEnd=b.duration-.4;wg=ac.createGain();wg.gain.value=.18;s.connect(wg).connect(out);s.start();}}).catch(()=>{});
  G.raw('steps.wav').then(b=>ac.decodeAudioData(b.buffer)).then(b=>sheet=b).catch(()=>{});for(const k in tracks)if(tracks[k].paused)tracks[k].play().catch(()=>{});};
const emit=(b,vol,rate,low,off,dur)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;let e=s;if(low){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=low;s.connect(f);e=f;}e.connect(g).connect(ac.out);dur?s.start(0,off,dur):s.start();return g;};
G.sfx=(n,vol=1,rate=1,low=0)=>{G.onPlay?.(n,vol,rate,low);if(!ac||!buf[n]||ac.state!=='running')return;return emit(buf[n],vol,rate,low);};
// One footfall. Never the same one twice running.
G.foot=(kind,vol=1,rate=1)=>{const m=G.STEPS[kind]||G.STEPS.grass;let i=Math.floor(Math.random()*m[1]);if(m[1]>1&&i===last[kind])i=(i+1)%m[1];last[kind]=i;G.onPlay?.('step:'+kind+':'+(m[0]+i),vol,rate,0);if(!ac||!sheet||ac.state!=='running')return;emit(sheet,vol,rate,0,(m[0]+i)*S,S-.02);};
// Music: one tune at a time, each fading into the next. The king brings his own.
const track=n=>{if(tracks[n])return tracks[n];const m=MUSIC[n];if(!m)return null;const a=new Audio();a.loop=true;a.preload='auto';a.volume=0;a.k=0;tracks[n]=a;const e=document.getElementById('a:'+m.file);if(e)G.raw(m.file).then(b=>{a.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));if(ac&&!G.hush)a.play().catch(()=>{});});else a.src=(G.AT?.[m.file]||'art/')+m.file;return a;};
G.mute=false;G.volM=G.volM??1;G.volS=G.volS??1;
// While a film or a menu is on, the world holds its breath.
G.quiet=on=>{G.hush=on;for(const n in tracks){if(on)tracks[n].pause();}if(ac)ac.out.gain.setTargetAtTime(on?0:.85*G.volS,ac.currentTime,on?.10:.35);};
// Each friend giggles in its own voice.
G.giggle=(p,v)=>{const n=p.id+(1+Math.floor(Math.random()*3));G.sfx(buf[n]?n:'bubble',.55*v,(buf[n]?1:1.7)*G.rnd(.96,1.05),v<.45?1500:0);};
// Pip talks: one line at a time, and the music steps back for her.
let vo=null;const lines={};G.voice=k=>{const f='v-'+k+'.mp3',id=G.voiceN=(G.voiceN||0)+1;if(!ac||ac.state!=='running'||G.hush||G.mute)return;(lines[k]=lines[k]||G.raw(f).then(b=>ac.decodeAudioData(b.buffer))).then(b=>{if(id!==G.voiceN||G.hush)return;if(vo)try{vo.g.gain.setTargetAtTime(0,ac.currentTime,.04);}catch{}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.95;s.connect(g).connect(ac.out);s.start();vo={s,g};G.talk=b.duration;}).catch(()=>{});};
G.shush=()=>{G.voiceN=(G.voiceN||0)+1;G.talk=0;if(vo&&ac)try{vo.g.gain.setTargetAtTime(0,ac.currentTime,.05);}catch{}vo=null;};
G.soundStep=dt=>{G.talk=Math.max(0,(G.talk||0)-dt);G.duckV=damp(G.duckV??1,(G.talk>0?.42:1)*(1-.92*Math.min(1,(G.nearSong||0)*1.3)),5,dt);for(const n in loops)loops[n].gain.value=damp(loops[n].gain.value,G.mute?0:G.loopVol[n],3,dt);if(wg)wg.gain.value=(.13+U.uGust.value*.38)*(G.girl&&G.inside(G.girl.x,G.girl.y)?.16:1.1);if(!ac)return;if(!G.hush&&Math.abs(ac.outV-G.volS)>.001){ac.outV=G.volS;ac.out.gain.setTargetAtTime(.85*G.volS,ac.currentTime,.1);}const w=G.mute?'':G.want;if(w&&!tracks[w])track(w);
  for(const n in tracks){const a=tracks[n],on=n===w;a.k=damp(a.k,on?1:0,on?1.1:1.9,dt);const v=clamp(a.k*(MUSIC[n].vol??.3)*(G.duckV??1)*G.volM,0,1);if(Math.abs(a.volume-v)>.004)a.volume=v;if(on&&a.paused&&a.src&&!G.hush&&ac.state==='running')a.play().catch(()=>{});else if(!on&&a.k<.01&&!a.paused){a.pause();if(MUSIC[n].again)a.currentTime=0;}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const n in tracks)tracks[n].pause();ac?.suspend();}else ac?.resume();});
G.sound={get ac(){return ac;},tracks,buf,get sheet(){return sheet;}};
})(window.W);
