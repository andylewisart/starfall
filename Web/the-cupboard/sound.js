// Sound: our own recordings, footfalls by kind of ground, and the music.
(function(G){
'use strict';
const {U,damp,clamp}=G;let ac=null,buf={},wg=null,sheet=null,last={};const S=.5;
G.MUSIC=G.MUSIC||{};/*SOUNDS*/
const one=[...new Set(['breeze','wings','spray','bubble','pop','wand','star','float','leap','splash','watercall','waterrise','jet','wind','steam','fire','swoop','gears','clank','owl','wheel','icebreath','frost','icebridge','icefree','boil','waterfall','lostall','sea','snap','ram','roar','kingcall','land','gate','clink','drum','alarm','paper',...['pip','frost','blaze','splash','lucky'].flatMap(d=>[1,2,3].map(i=>d+i)),...(G.OWN||[])])];
const loops={};G.loopVol={boil:0,waterfall:0,sea:0,basinfill:0,housebed:0,rainbed:0,cellarbed:0,drip:0,marble:0,toytrain:0,musicbox:0};                         // sounds that go on as long as she is near them
const MUSIC=G.MUSIC=G.MUSIC||{};                                            // name -> {file, vol, again, soft, loop, sharp}
const songs={};G.want='';
const wake=G.wake=()=>{if(ac){if(ac.state!=='running')ac.resume();return;}try{ac=new AudioContext();}catch{return;}
  const out=ac.createGain();out.gain.value=.85;const lim=ac.createDynamicsCompressor(),end=ac.createGain();lim.threshold.value=-7;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.16;end.gain.value=.8;lim.connect(end).connect(ac.destination);out.connect(lim);ac.out=out;ac.outV=G.volS;out.gain.value=G.hush?0:.85*G.volS;mus=ac.createGain();mus.gain.value=G.hush?0:1;mus.connect(lim);if(navigator.audioSession)navigator.audioSession.type='playback';
  const open=b=>G.small?new OfflineAudioContext(2,1,32000).decodeAudioData(b.buffer.slice(0)).catch(()=>ac.decodeAudioData(b.buffer)):ac.decodeAudioData(b.buffer);
  for(const n of one)G.raw(n+'.mp3').then(open).then(b=>{buf[n]=soft(b);if(n in G.loopVol){const s=ac.createBufferSource(),g=loops[n]=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=b.duration-.1;g.gain.value=0;s.connect(g).connect(out);s.start();}if(n==='breeze'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.4;s.loopEnd=b.duration-.4;wg=ac.createGain();wg.gain.value=.18;s.connect(wg).connect(out);s.start();}}).catch(()=>{});
  G.raw('steps.wav').then(open).then(b=>sheet=b).catch(()=>{});};
const soft=b=>{for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c),n=Math.min(d.length>>2,Math.round(b.sampleRate*.012)),q=Math.min(d.length>>2,Math.round(b.sampleRate*.002));for(let i=0;i<q;i++)d[i]*=i/q;for(let i=0;i<n;i++)d[d.length-1-i]*=i/n;}return b;},TRIM={wind:.58,fire:.58};
const emit=(b,vol,rate,low,off,dur)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;let e=s;if(low){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=low;s.connect(f);e=f;}e.connect(g).connect(ac.out);dur?s.start(0,off,dur):s.start();return g;};
G.sfx=(n,vol=1,rate=1,low=0)=>{G.onPlay?.(n,vol,rate,low);if(!ac||!buf[n]||ac.state!=='running')return;return emit(buf[n],vol*(TRIM[n]||1),rate,low);};
// One footfall. Never the same one twice running.
G.foot=(kind,vol=1,rate=1)=>{const m=G.STEPS[kind]||G.STEPS.grass;let i=Math.floor(Math.random()*m[1]);if(m[1]>1&&i===last[kind])i=(i+1)%m[1];last[kind]=i;G.onPlay?.('step:'+kind+':'+(m[0]+i),vol,rate,0);if(!ac||!sheet||ac.state!=='running')return;emit(sheet,vol,rate,0,(m[0]+i)*S,S-.02);};
// Music: one song at a time, each fading into the next, through the mixer (an iPhone does not let a page turn a player down).
// A song with a loop point repeats to the sample; any other is laid over its own beginning, so there is never a hole. Some songs come twice,
// full and quiet, both on the same clock: while the king is near, the drums fall silent and the song goes on. Only songs in use are kept unpacked.
const NAMES=Object.keys(MUSIC),got={},X=2.4;let mus=null,cur='',next='',nextT=0,lastPh='';
const grab=f=>got[f]=got[f]||(async()=>{const e=document.getElementById('a:'+f);if(e)return (await G.raw(f)).buffer;for(let t=0;;t++)try{const q=await fetch((G.AT?.[f]||'art/')+f);if(!q.ok)throw Error(q.status);return await q.arrayBuffer();}catch{await new Promise(r=>setTimeout(r,Math.min(20000,800*2**t)));}})();
const unpack=async(f,rate)=>{const b=await grab(f);try{return await new OfflineAudioContext(2,1,rate).decodeAudioData(b.slice(0));}catch{return ac.decodeAudioData(b.slice(0));}};
const song=n=>{const m=MUSIC[n];if(!m)return null;const s=songs[n]=songs[n]||{m,k:0,q:0,pos:0,idle:0,src:null,full:null,soft:null,cut:null,asked:false};if(!s.asked&&ac){s.asked=true;unpack(m.file,G.small?32000:44100).then(b=>{s.cut=m.loop||trim(b);s.full=b;return m.soft&&unpack(m.soft,22050);}).then(b=>{s.soft=b||null;}).catch(()=>{s.asked=false;});}return s;};
G.songReady=n=>{song(n);};
// Where a song really begins and where it has died away.
const trim=b=>{const d=b.getChannelData(0),w=Math.round(b.sampleRate*.05),n=Math.floor(d.length/w),e=new Float32Array(n);for(let i=0;i<n;i++){let q=0;for(let k=i*w,z=k+w;k<z;k+=7)q+=d[k]*d[k];e[i]=Math.sqrt(q/(w/7));}const mid=[...e].sort((x,y)=>x-y)[Math.floor(n*.6)];let i=0,j=n-1;while(i<n-1&&e[i]<mid*.05)i++;while(j>i&&e[j]<mid*.14)j--;return [Math.max(0,i*.05-.05),Math.min(b.duration,(j+1)*.05)];};
const posAt=(s,t)=>{const [a,b]=s.cut,p=t-s.t0;return !s.m.loop?clamp(p,0,b):p<b?Math.max(0,p):a+(p-a)%(b-a);};
const UP=Float32Array.from({length:33},(_,i)=>Math.sin(i/32*Math.PI/2)),DOWN=UP.slice().reverse();
const play=(s,k,at,from,fade)=>{const o=ac.createBufferSource(),f=ac.createGain(),z=s.src[k];o.buffer=s[k];if(s.m.loop){o.loop=true;[o.loopStart,o.loopEnd]=s.cut;}if(fade)f.gain.setValueCurveAtTime(UP,at,fade);o.connect(f).connect(z.g);o.start(at,from);z.o=o;z.f=f;z.all.push(o);o.onended=()=>{z.all=z.all.filter(q=>q!==o);};};
const run=(s,k,at)=>{const g=ac.createGain();g.gain.value=0;g.connect(mus);s.src[k]={g,all:[]};play(s,k,at,posAt(s,at));};
const begin=s=>{const at=ac.currentTime+.03;if(!s.m.loop&&s.pos>s.cut[1]-X-1)s.pos=0;s.pos=Math.max(s.pos,s.cut[0]);s.t0=at-s.pos;s.src={};run(s,'full',at);if(s.soft)run(s,'soft',at);};
const halt=(s,off=.02)=>{if(!s.src)return;const t=ac.currentTime;s.pos=posAt(s,t);for(const k in s.src)for(const o of s.src[k].all)try{o.stop(t+off);}catch{}s.src=null;};
const again=s=>{if(s.m.loop||!s.src||!s.full)return;const [a,b]=s.cut,x=Math.min(X,(b-a)/4),at=s.t0+b-x;if(ac.currentTime<at-1.2)return;const t=Math.max(at,ac.currentTime+.03);for(const k in s.src){const z=s.src[k];try{z.f.gain.cancelScheduledValues(t);z.f.gain.setValueCurveAtTime(DOWN,t,x);z.o.stop(t+x+.05);}catch{}play(s,k,t,a,x);}s.t0=t-a;};
G.mute=false;G.volM=G.volM??1;G.volS=G.volS??1;
// While a film or a menu is on, the world holds its breath.
G.quiet=on=>{G.hush=on;if(on)for(const n in songs)halt(songs[n],.6);if(mus)mus.gain.setTargetAtTime(on?0:1,ac.currentTime,on?.10:.25);if(ac)ac.out.gain.setTargetAtTime(on?0:.85*G.volS,ac.currentTime,on?.10:.35);};
// Each friend giggles in its own voice.
G.giggle=(p,v)=>{const n=p.id+(1+Math.floor(Math.random()*3));G.sfx(buf[n]?n:'bubble',.55*v,(buf[n]?1:1.7)*G.rnd(.96,1.05),v<.45?1500:0);};
// Pip talks: one line at a time, and the music steps back for her.
let vo=null;const lines={};G.voice=k=>{const f='v-'+k+'.mp3',id=G.voiceN=(G.voiceN||0)+1;if(!ac||ac.state!=='running'||G.hush||G.mute)return;if(G.small&&!document.getElementById('a:'+f)){const q=Object.keys(lines);if(q.length>12&&!lines[k])delete lines[q[0]];}(lines[k]=lines[k]||G.raw(f).then(b=>ac.decodeAudioData(b.buffer))).then(b=>{if(id!==G.voiceN||G.hush)return;if(vo)try{vo.g.gain.setTargetAtTime(0,ac.currentTime,.04);}catch{}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.95;G.story?.said?.(b.duration);s.connect(g).connect(ac.out);s.start();vo={s,g};G.talk=b.duration;}).catch(()=>{});};
G.shush=()=>{G.voiceN=(G.voiceN||0)+1;G.talk=0;if(vo&&ac)try{vo.g.gain.setTargetAtTime(0,ac.currentTime,.05);}catch{}vo=null;};
G.soundStep=dt=>{G.talk=Math.max(0,(G.talk||0)-dt);G.duckV=damp(G.duckV??1,(G.talk>0?.42:1)*(1-.92*Math.min(1,(G.nearSong||0)*1.3)),5,dt);for(const n in loops)loops[n].gain.value=damp(loops[n].gain.value,G.mute?0:G.loopVol[n],3,dt);if(wg)wg.gain.value=(.13+U.uGust.value*.38)*(G.girl&&G.inside(G.girl.x,G.girl.y)?.12:1.1);if(!ac)return;if(!G.hush&&Math.abs(ac.outV-G.volS)>.001){ac.outV=G.volS;ac.out.gain.setTargetAtTime(.85*G.volS,ac.currentTime,.1);}musicStep(dt);};
// Which song: at a border between two places the new one waits until she has really arrived. A new chapter of the story, a chase or the king changes it at once.
const choose=dt=>{const w=G.mute?'':G.want,ph=G.story?.ph,now=ph!==lastPh;lastPh=ph;if(w===cur){next='';return cur;}if(now||!cur||!w||G.finished||MUSIC[w]?.again||MUSIC[cur]?.again)return next='',cur=w;if(w!==next){next=w;nextT=0;}if((nextT+=dt)>2.2){next='';cur=w;}return cur;};
const musicStep=dt=>{const w=choose(dt),still=G.still?.()||0;if(w)song(w);
  for(const n in songs){const s=songs[n],m=s.m,on=n===w&&!!s.full;if(on&&!s.src&&!G.hush&&ac.state==='running'){if(m.sharp)s.k=1;s.q=still?1:0;begin(s);}if(s.src&&s.soft&&!s.src.soft)run(s,'soft',ac.currentTime+.05);
    if(!s.src){if(n===w)s.idle=0;else{s.k=0;if(m.again)s.pos=0;if((s.idle+=dt)>25&&s.full){s.full=s.soft=null;s.asked=false;}}continue;}s.idle=0;again(s);
    s.k=damp(s.k,on?still>1?.5:1:0,on?1.1:1.9,dt);s.q=damp(s.q,still?1:0,still?2.4:.9,dt);const v=clamp(s.k*(m.vol??.3)*(G.duckV??1)*G.volM,0,1),t=ac.currentTime,q=m.soft?s.q:0;s.src.full.g.gain.setTargetAtTime(v*(1-q),t,.02);s.src.soft?.g.gain.setTargetAtTime(v*q,t,.02);
    if(!on&&s.k<.01){halt(s);if(m.again)s.pos=0;}}
  // The next song of the chapter comes in ahead of time.
  if(w&&songs[w]?.full&&(songs[w].soft||!MUSIC[w].soft)){const m=MUSIC[NAMES[NAMES.indexOf(w)+1]];if(m)grab(m.file).then(()=>m.soft&&grab(m.soft));}};
// The closing card and the pause hold the game still, but not the song.
setInterval(()=>{if(!ac||!G.hold||G.hush||ac.state!=='running')return;if(G.finished){G.want=G.tune();musicStep(.1);}else for(const n in songs)again(songs[n]);},100);
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else ac?.resume();});
G.sound={get ac(){return ac;},get mus(){return mus;},songs,posAt,buf,get cur(){return cur;},get sheet(){return sheet;}};
})(window.W);
