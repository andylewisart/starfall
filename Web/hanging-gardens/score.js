// Music remembers the playhead of each place. Lines are disposable when
// their visible subject is gone. One voice and one caption share a clock.
(function(G){
  'use strict';
  const {min,max,exp}=Math;
  const tracks={
    title:.19,buttercup:.28,remembers:.20,hollow:.23,'broken-crown':.20,
    'three-bubbles-up':.29,thunder:.34,...G.route?.tracks
  };
  // Only incidental observations have a distance limit. A question and
  // its answer belong together even on a very fast run through the garden.
  const until=G.route?.until||{
    twig:1650,small:2820,who:6040,roots:6280,vine:6280,toe:7160,go:7770,
    boots:11600,hollow:11000,little:12900,shade:13220,glass:13220,
    sky:15100,pie:13980,mud:18000,
    last:17420,threat:17980,turn:19560,
    kiss:21100,invite:21100,bounce:21820,float:22500,plume:26250
  };
  function afterPuzzle(room,waiting){
    if(G.route?.afterPuzzle)return G.route.afterPuzzle(room,waiting);
    if(G.route)return waiting.filter(k=>!['start','link','pipe'].includes(k));
    if(room===1)return waiting.filter(k=>!['little','shade','glass'].includes(k));
    if(room===2){
      // When Lorelei has already asked, let Pebble finish the exchange.
      // On a quicker solution, both lines belong in the storybook.
      const unasked=waiting.includes('turn');
      return waiting.filter(k=>!['last','threat','turn'].includes(k)&&(!unasked||k!=='team'));
    }
    // A quick solve leaves little time to show the owl in the nursery.
    // Keep his short order, Pebble's objection and Lorelei's response.
    // If the conversation already played, let them celebrate the first root.
    const short=waiting.includes('wrong');
    const greeting=waiting.includes('who')?['who','keeper']:[];
    const discard=[...greeting,'vine','roots',...(short?['toe','go']:[])];
    return waiting.filter(k=>!discard.includes(k)).flatMap(k=>
      k==='hold'?['order']:k==='wrong'?['wrong','vow']:[k]);
  }
  function makeScore(media) {
    const playing={},sounds={},active=new Set(),bus=new Map();
    const voice=new Audio(),air=new Audio(media.sounds.breeze);
    let ctx,master,river,riverGain,enabled=true,frozen=false,started=false,current='',line=null,
      queue=[],clock=0,gap=0,serial=0,history=[],lastStar=-2,riff=0,soft=1;
    const label=key=>GardenLines[key].face==='bubble'?'A bubble':
      GardenLines[key].speaker==='Nightfeather'?'King Nightfeather':GardenLines[key].speaker;
    voice.preload='auto';voice.volume=.89;air.volume=.07;air.loop=true;
    function play(a){if(enabled&&!frozen&&a.paused)a.play().catch(()=>{});}
    async function prepare(){
      if(!globalThis.AudioContext)return;
      ctx=new AudioContext({latencyHint:'interactive'});
      master=ctx.createGain();master.gain.value=.66;
      const guard=ctx.createDynamicsCompressor();
      guard.threshold.value=-13;guard.ratio.value=5;guard.attack.value=.004;
      master.connect(guard);guard.connect(ctx.destination);
      for(const k of Object.keys(media.sounds))if(k!=='breeze'){
        fetch(media.sounds[k]).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
          .then(buf=>{
            sounds[k]=buf;
            if(k==='waterfall'){
              river=ctx.createBufferSource();river.buffer=buf;river.loop=true;
              riverGain=ctx.createGain();riverGain.gain.value=0;
              river.connect(riverGain);riverGain.connect(master);river.start();
            }
          }).catch(()=>{});
      }
    }
    function out(k,gain=.46,rate=1,delay=0,channel=k){
      if(!enabled||!started||frozen||!ctx||!sounds[k])return;
      const now=ctx.currentTime+delay;
      if((bus.get(channel)??-1)>now-.055||active.size>=18)return;
      bus.set(channel,now);
      const node=ctx.createBufferSource(),level=ctx.createGain();
      node.buffer=sounds[k];node.playbackRate.value=rate;
      level.gain.value=gain*(line?.68:1);level.connect(master);node.connect(level);
      active.add(node);node.onended=()=>{node.disconnect();level.disconnect();active.delete(node);};
      node.start(now);
    }
    function wake(){
      if(!enabled||frozen)return;
      ctx?.resume().catch(()=>{});
      if(started)play(air);
      if(playing[current])play(playing[current]);
      if(line&&!voice.ended)play(voice);
    }
    function quiet(){
      for(const a of [voice,air,...Object.values(playing)])a.pause();
      ctx?.suspend().catch(()=>{});
    }
    function muted(flag){
      enabled=!flag;
      if(!enabled)quiet();
      else {
        if(line)voice.currentTime=Math.min(line.age,line.seconds);
        wake();
      }
    }
    function pause(flag){frozen=flag;if(frozen)quiet();else wake();}
    function song(k){
      if(current===k)return;
      if(k&&!playing[k]){
        const a=playing[k]=new Audio(media.music[k]);
        a.volume=0;a.loop=k!=='thunder';
      }
      current=k;
      if(k){
        if(k==='thunder')playing[k].currentTime=0;
        play(playing[k]);
      }
    }
    function next(){
      voice.pause();line=null;
      const key=queue.shift();
      if(!key)return;
      const meta=media.cast[key];
      if(!meta)return;
      line={...GardenLines[key],key,label:label(key),id:++serial,
        seconds:meta.seconds,mouth:0,beat:0,age:0,reading:max(1.65,GardenLines[key].text.length*.057,meta.seconds+.16)};
      voice.src=media.speech[key];voice.load();play(voice);
      if(history[history.length-1]!==key)history.push(key);
      gap=0;
    }
    function talk(lines,front=false){
      if(!lines.length)return;
      if(front){voice.pause();line=null;queue=[];gap=0;}
      queue.push(...lines);
      if(!line&&gap<=0)next();
    }
    function repeat(){
      if(!line&&history.length)talk([history.at(-1)],true);
      else if(line){
        line.age=0;line.id=++serial;voice.currentTime=0;play(voice);
      }
    }
    function endLine(){
      voice.pause();line=null;gap=.12;
    }
    function skip(){if(line){endLine();if(queue.length)next();}}
    function begin(title=false){
      started=true;history=[];queue=[];line=null;gap=0;
      for(const a of [voice,...Object.values(playing)]){a.pause();a.currentTime=0;a.volume=0;}
      current='';voice.volume=.89;
      for(const source of active)source.stop();
      bus.clear();lastStar=-2;riff=0;soft=1;
      if(riverGain)riverGain.gain.value=0;
      pause(false);song(title?'title':G.route?G.route.first||'spring':'buttercup');
      if(title)playing.title.volume=tracks.title;
      else out('garden-bell',.18,1.31);
    }
    function event(key,data){
      if(key==='talk'){talk(data);return;}
      if(G.route?.sound?.(key,data,out))return;
      if(key==='travel'){
        queue=[];endLine();out('floating',.38,1.2);out('pop',.26,1.03,.28);
      }
      if(key==='solved'){
        queue=afterPuzzle(data,queue);
        out(data===2?'garden-bell':'unlock',data===2?.61:.42,data===2?.72:1,.16);
        if(data===2){
          out('floating',.54);out('garden-bell',.35,1.08,.5);
        }else{
          out('take-root',.52);out('spray',.24,1.12,.5);
        }
      }
      if(key==='star'){
        riff=(clock-lastStar<1?riff+1:0)%6;lastStar=clock;
        out('star',.26,2**([0,2,4,7,9,12][riff]/12));
      }else if(key==='cast')out(data.kind==='luck'?'garden-wind':'wand',.34,1.07);
      else if(key==='spell'){
        const {p,i}=data,lamp=p.b.layout[i]==='l';
        out(lamp?'pop':'deflect',.24,.9+i*.09);
        out('garden-bell',.11,.98+i*.1,.057);
      }else if(key==='jump')out(({double:'double',bounce:'pop',rise:'waterrise'})[data]||'jump',.41);
      else if(key==='chime'){
        // A stack of fifths. A gust from the other side plays the notes backwards.
        const keyShift=current==='three-bubbles-up'||current==='remembers'?2:0;
        const note=keyShift+[ -7,0,7 ][data];
        out('wisteria',[.212,.193,.179][data],2**(note/12),0,'charm'+data);
      }else if(key==='ribbon'){
        const interval=({wind:0,falls:4,tide:7})[data.key];
        [0,7,12].forEach((note,i)=>out('garden-bell',.35-i*.065,.69*2**((note+interval)/12),i*.167));
        out(({wind:'garden-wind',falls:'icebridge',tide:'spray'})[data.key],.35,1,.25);
      }
      else if(key==='freed'&&G.route){out('icefree',.31,.94);out('spray',.21,1,.25);}
      else if(key==='grow')out(({wind:'flap',falls:'icebridge',stairs:'icebridge',tide:'waterrise',bud:'take-root'})[data.key],.51);
      else if(key==='defeat')out(data.out==='plume'?'pop':'banish',.3,.81+.25*Math.sin(data.phase));
      else {
        const fx={boots:'unlock',gem:'unlock',ribbon:'garden-bell',reward:'portalEnter',empty:'deflect',land:'land',flap:'flap',
          fall:'miss',swap:'flap',block:'deflect',freeze:'icebridge',boost:'wings',pair:'star',bump:'bump',plume:'flap',
          reset:'flap',undo:'pop',hint:'star',free:'spray',freed:'spray',end:'garden-bell',pop:'pop',stone:'floating',puff:'wings'};
        if(fx[key])out(fx[key],key==='land'?.18:key==='end'?.43:.32,key==='end'?.79:1);
      }
    }
    function update(dt,s) {
      if(frozen)return;clock+=dt;
      const expires=k=>!s.visit&&until[k]&&s.x>until[k]+120;
      if(line){
        line.age+=dt;
        // A blocked play promise must never hold up subtitles or game logic.
        const audioTime=enabled&&!voice.paused?voice.currentTime:line.age;
        line.beat=G.clamp(audioTime/line.seconds);
        const data=media.cast[line.key].mouth;
        const index=Math.floor(audioTime*25);
        line.mouth=parseInt(data[index]||'0',16)/15;
        // Once the actor starts a line, finish the sentence. Only skip stale
        // lines in the queue, unless the player actually taps Next.
        if(line.age>line.reading&&(voice.paused||voice.ended||!enabled||line.age>line.reading+1.6))endLine();
      }
      if(!line&&queue.length&&(gap-=dt)<=0){
        while(queue.length&&expires(queue[0])){
          const first=queue.shift();
          // The optional joke is a conversation. Its replies need the setup.
          if(first==='pie')queue=queue.filter(k=>k!=='pie2'&&k!=='pie3');
          if(first==='who')queue=queue.filter(k=>k!=='keeper');
          if(first==='turn')queue=queue.filter(k=>k!=='team');
        }
        next();
      }
      let k='buttercup';
      if(s.thunder>.06)k='thunder';
      else if(G.route)k=G.route.track(s);
      else if(s.x>30250&&!s.visit)k='remembers';
      else if(s.x>19550||s.pip&&!s.visit)k='three-bubbles-up';
      else if(s.x>17935&&!s.pip)k='broken-crown';
      else if(s.y>760&&s.x<11000||s.room)k='hollow';
      song(k);
      soft+=((line?.32:1)-soft)*(1-exp(-dt*(line?10:2.5)));
      if(riverGain){
        const here=G.smooth(1-Math.hypot((s.x-9540)/1470,(s.y-622)/992));
        const other=G.smooth(1-Math.hypot((s.x-15380)/814,(s.y-550)/658));
        const spray=s.open.tide!=null?.078:.027;
        const flow=s.open.falls!=null?.029:.139;
        const level=riverGain.gain;
        const water=G.route?.waterSound(s)??(here*flow+other*spray);
        level.value+=(soft*water-level.value)*(1-exp(-dt*5.3));
      }
      const leaving=G.route?.gentle&&current!=='thunder'&&Object.entries(playing).some(([n,a])=>n!==current&&!a.paused&&a.volume>.035);
      for(const [name,a] of Object.entries(playing)){
        if(a.paused&&name!==current)continue;
        const target=name===current&&!leaving?tracks[name]*soft:0;
        const quick=name==='thunder'||current==='thunder';
        a.volume=G.clamp(a.volume+(target-a.volume)*(1-exp(-dt*(quick?8:2.6))));
        if(name!==current&&a.volume<.003){a.volume=0;a.pause();}
      }
    }
    prepare().catch(()=>{});
    // After a film the music returns from silence instead of cutting in.
    function hush(){soft=0;for(const a of Object.values(playing))a.volume=0;}
    // Anything still unsaid when a film begins belongs to the moment before it.
    function still(){queue=[];if(line)endLine();}
    return {begin,muted,pause,wake,event,next:skip,repeat,talk,update,out,hush,still,
      get now(){return line;},get speaking(){return !!line||queue.length>0;},
      get song(){return current;},get mutedState(){return !enabled;},
      get flow(){return riverGain?.gain.value||0;},
      get recent(){return history.slice();},get voiceTime(){return voice.currentTime;},
      get pending(){return line?[line.key,...queue]:queue.slice();},
      get offsets(){return Object.fromEntries(Object.entries(playing).map(([k,a])=>[k,a.currentTime]));}
    };
  }
  Object.assign(G,{makeScore});
})(globalThis.Garden ||= {});
