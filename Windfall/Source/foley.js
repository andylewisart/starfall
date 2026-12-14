// The wand can skip the compressor's lookahead. It still shares the
// master mute, pause clock and voice cleanup with the rest of the mix.
window.makeFoley=(context,output,clips,immediate=output)=>{
  const {abs,min,max,cos,sin,PI,hypot,floor}=Math;
  const unit=x=>min(1,max(0,x));
  const pan=x=>min(.83,max(-.83,x/640));
  const smooth=x=>unit(x)**2*(3-2*unit(x));
  const voices=new Set(),loops=new Map(),last=new Map();
  let step=-1,flap=-1,previous=0,floating=false,note=0;
  const popped=new WeakSet();
  // Variations stay local to the sound engine and never affect simulation.
  let rng=1039;
  function variation(width){
    rng=(Math.imul(1664525,rng)+1013904223)>>>0;
    return 1+width*(rng/2147483648-1);
  }
  function voice(name,level,rate,position,delay=0,loop=false){
    const buffer=name==='bubble'?clips.bubble:clips['foley/'+name];
    if(!buffer)return;
    const src=context.createBufferSource(),gain=context.createGain();
    const stereo=context.createStereoPanner();
    src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate;
    gain.gain.value=level;stereo.pan.value=position;
    src.connect(gain);gain.connect(stereo);stereo.connect(name==='wand'?immediate:output);
    if(name==='wand'){
      // Accentuate the first few milliseconds while keeping the tail softer.
      const t=context.currentTime;
      gain.gain.setValueAtTime(level*1.2,t);
      gain.gain.linearRampToValueAtTime(level*.95,t+.03);
    }
    const v={src,gain:gain.gain,pan:stereo.pan};
    src.onended=()=>{
      src.disconnect();gain.disconnect();stereo.disconnect();voices.delete(v);
    };
    if(!loop)voices.add(v);
    src.start(context.currentTime+delay);
    return v;
  }
  // One continuously repositioned voice per ambience. Fade to silence first
  // and allow a turn at the edge to bring the same voice back.
  function ambience(name,volume,position=0,rate=1){
    let v=loops.get(name);
    const now=context.currentTime;
    if(volume<.001){
      if(!v)return;
      if(!v.end){
        v.gain.setTargetAtTime(0,now,.047);
        v.end=now+.33;
      }else if(now>=v.end){
        v.src.stop();loops.delete(name);
      }
      return;
    }
    if(!v){
      v=voice(name,0,rate,position,0,true);
      if(!v)return;
      loops.set(name,v);
    }
    if(v.end||v.volume===undefined||abs(volume-v.volume)>.001){
      v.end=0;v.volume=volume;
      v.gain.setTargetAtTime(volume,now,.082);
    }
    if(abs(v.pan.value-position)>.015)v.pan.setTargetAtTime(position,now,.093);
    if(abs(v.src.playbackRate.value-rate)>.002)v.src.playbackRate.setTargetAtTime(rate,now,.18);
  }
  const surface=i=>[0,1,13,15,16].includes(i)?'oak':(i>=2&&i<=6||i===11||i===12)?'roots':'stone';
  // [source, gain, pitch ratio, minimum repeat interval, pitch variation]
  const cues={
    jet:['jet',.385,.96,.19,.028],surf:['surf',.37,1.03,.16,.035],
    waterfree:['waterfree',.34,1,.77,0],watercall:['watercall',.27,1,.42,.045],
    waterrise:['waterrise',.28,1,.88,.018],icebridge:['icebridge',.29,1,.93,.014],
    waterfinish:['waterfinish',.42,1,2,0],
    icebreath:['icebreath',.43,1,.35,.035],icefree:['icefree',.51,1,.7,.01],
    frostcall:['frostcall',.31,1,.6,.055],icejump:['icejump',.43,1,.4,.04],
    jump:['jump',.35,1,.09,.037],double:['double',.33,1,.12,.022],
    bounce:['bubble',.43,1,.12,.048],pop:['pop',.22,1,.15,.11],
    skid:['skid',.24,1,.22,.12],wall:['skid',.21,.79,.23,.065],
    kick:['kick',.4,1,.125,.065],rebound:['rebound',.4,1,.15,.04],
    bump:['bump',.46,.91,.19,.08],splash:['splash',.38,.79,.38,.06],
    wand:['wand',.23,1,0,.068],miss:['miss',.19,.91,.15,.14],
    owlCharge:['owlCharge',.32,1,.55,.012],owlShot:['owlShot',.37,1,.23,.052],
    owlHit:['owlHit',.39,1,.22,.065],deflect:['deflect',.36,1.08,.21,.026],
    unlock:['unlock',.26,.87,.46,0],portalEnter:['portalEnter',.36,1,.38,0],
    portalArrival:['arrival',.28,1,.36,0],rescue:['pip',.28,1,.78,0],
    flap:['flap',.13,.84,.5,.069],swoop:['swoop',.4,1,.5,.02],
    crownOpen:['crownOpen',.34,1,.48,0],crownHit:['crownHit',.36,.87,.48,.03],
    banish:['banish',.43,1,.86,0],win:['unlock',.26,1.07,.75,0],
    checkpoint:['frost',.17,1.4,.58,.021],save:['frost',.21,.98,.4,0],
    talk:['pop',.135,1.46,.1,.12],gem:['frost',.26,1.15,.14,.043],
    route:['route',.42,1,.95,0],boots:['unlock',.37,1.12,.78,0]
  };
  function play(key,s){
    const t=context.currentTime;
    if(key==='cloud'){
      voice('cloud',.19,[.74,.83,.93,1.04,1.17][s.streak-1],0);
    }else if(key==='star'){
      if(t-(last.get(key)??-1)<.058)return;
      note=t-(last.get(key)??-1)<.81?(note+1)%5:0;
      voice('star',.162,[.79,.89,1,1.185,1.334][note],0);
    }else if(key==='land'){
      const weight=s.streak?.34:.54+.46*unit(s.land);
      voice('land',.32*weight,variation(.063),0);
      voice(surface(s.ground?.i),.115*weight,.85*variation(.069),0,.015);
    }else{
      const cue=cues[key];
      if(!cue)return;
      const [name,gain,pitch,interval,spread]=cue;
      if(t-(last.get(key)??-2)<interval)return;
      let position=0,level=gain;
      if(key.startsWith('owl')){
        const o=s.owls.reduce((a,b)=>hypot(a.x-s.x,a.y-s.y)<hypot(b.x-s.x,b.y-s.y)?a:b);
        const distance=hypot(o.x-s.x,o.y-s.y);
        if(s.sun||distance>940)return;
        position=pan(o.x-s.x);
        level*=1-.45*smooth(distance/790);
      }else if(['flap','swoop','crownOpen','crownHit','banish'].includes(key)){
        position=pan(s.king.x-s.x);
        if(key==='flap')level*=1-.61*smooth(abs(s.king.x-s.x)/950);
      }
      // Follow the lift up in pitch. The short surf sweeps across the
      // stereo field in the same direction as the burst of foam.
      const dir=s.face||1;
      if(key==='surf')position=-.23*dir;
      // Let the cast speak first and the change in the world answer it.
      const delay=key==='waterrise'?.175:key==='icebridge'?.132:0;
      const rate=pitch*variation(spread);
      const take=voice(name,level,rate,position,delay);
      if(take&&key==='jet'){
        take.src.playbackRate.setValueAtTime(rate,t);
        take.src.playbackRate.linearRampToValueAtTime(1.14,t+.61);
      }
      if(take&&key==='surf'){
        take.pan.setValueAtTime(position,t);
        take.pan.linearRampToValueAtTime(.37*dir,t+.244);
      }
      if(key==='waterfinish')voice('unlock',.14,1.04,0,.74);
      if(key==='boots')voice('kick',.23,1.13,0,.022);
      if(key==='gem')voice('star',.15,.69,0,.072);
      if(key==='route')voice('unlock',.19,1.06,0,.58);
      if(key==='win')voice('pip',.19,1.13,0,.37);
    }
    last.set(key,t);
  }
  function reset(){
    const t=context.currentTime;
    for(const v of [...voices,...loops.values()]){
      v.gain.cancelScheduledValues(t);v.gain.setTargetAtTime(0,t,.012);
      v.src.stop(t+.064);
    }
    voices.clear();loops.clear();last.clear();
    step=flap=-1;previous=0;floating=false;
  }
  function follow(s,mode){
    if(mode==='pause')return;
    if(previous>s.t)reset();
    previous=s.t;
    const running=mode==='play'&&!s.fall&&!s.warp&&!s.complete;
    const speed=unit(abs(s.vx)/505);
    // The rig alternates boot contact at each half-turn of its stride.
    const foot=floor(s.stride/PI);
    if(running&&s.ground&&!s.dash&&!s.jet&&s.slip<.23&&speed>.18&&s.skid<.12&&s.land<.12&&step>=0&&foot!==step){
      const idx=s.ground.i;
      const tone=idx>=7&&idx<=10?.87:1;
      voice(surface(idx),(.077+.076*speed)*variation(.105),tone*variation(.078),foot%2?.075:-.075);
    }
    step=foot;
    const beat=floor((s.t*7.7+.11*sin(s.t*3.48)-1.54)/(2*PI));
    if(running&&s.kingVisible&&s.crown&&s.king.dive<.36&&abs(s.king.bank)<.68&&flap>=0&&beat!==flap){
      play('flap',s);
    }
    flap=beat;
    let portal=null,dist=580;
    if(running)for(const g of s.gates){
      if(!g.active||g.hue==='falls')continue;
      const d=hypot(g.x-s.x,1.12*(g.y-s.y));
      if(d<dist){dist=d;portal=g}
    }
    const amount=smooth((580-dist)/515);
    ambience('portal',.167*amount,portal?pan(portal.x-s.x):0,
      portal?.hue==='sun'?1.19:portal?.hue==='amber'?.89:1);
    const float=running&&!s.ground&&!s.wall?s.float:0;
    ambience('float',.122*float);
    if(floating&&float<.13&&running)play('pop',s);
    floating=float>.55||(floating&&float>=.13);
    if(running)for(const fx of s.fx){
      if(fx.kind==='pop'&&fx.age<.13&&!popped.has(fx)){
        popped.add(fx);
        if(hypot(s.x-fx.x,s.y-fx.y)<480)play('pop',s);
      }
    }
    const dx=(s.iceRealm?10200:3865)-s.x;
    const distance=hypot(dx,s.y-(s.iceRealm?2160:2350));
    const falls=running?smooth(1-distance/820):0;
    ambience('waterfall',falls*(s.iceRealm?.079:s.fallsFrozen?.054:.182),pan(dx));
    ambience('icecave',running&&s.iceRealm?.135:0);
    // Lapping water recedes as Lorelei rises above the canal. Let the
    // active spout and surf come through clearly over the same sound bed.
    const sea=running&&s.waterRealm?smooth(1-abs(s.y-2350)/790):0;
    const action=max(s.jet||0,s.dash||0);
    ambience('tidehall',running&&s.waterRealm?(.075+.087*sea)*(1-.53*action):0);
    const glide=running&&s.ground?s.slip*unit(abs(s.vx)/900):0;
    const puck=running&&s.waterRealm&&s.stoneV>0?
      unit(s.stoneV/1530)*smooth(1-abs(s.stoneX-s.x)/840):0;
    ambience('glide',.24*glide+.094*puck,puck?pan(s.stoneX-s.x)*puck:0,
      .82+.39*glide+.21*puck);
    const altitude=s.iceRealm||s.waterRealm?0:s.sun?.59:smooth((1600-s.y)/930);
    ambience('wind',running?altitude*(.039+.021*speed+.013*cos(s.t*.74)):0);
  }
  return {play,follow,reset};
};
// The HTTP source page loads the same clips as the standalone build.
window.makeFoley.files=[
  'jet','surf','waterfree','watercall','waterfinish','waterrise','icebridge','tidehall',
  'waterfall','icecave','glide','frostcall','icebreath','icefree','icejump',
  'arrival','banish','bump','crownHit','crownOpen','deflect','double','flap',
  'float','frost','jump','kick','land','miss','oak','owlCharge','owlHit',
  'owlShot','pip','pop','portal','portalEnter','rebound','roots','route',
  'skid','splash','star','stone','swoop','unlock','wand','wind'
];
