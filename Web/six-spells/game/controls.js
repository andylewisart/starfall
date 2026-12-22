(async()=>{
  'use strict';
  const $=id=>document.getElementById(id),view=$('view'),c=view.getContext('2d',{alpha:false});
  const art={},options=$('options'),root=$('frame'),settings={
    place:'sunset',light:true,depth:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    guide:true,rim:Number($('rim').value)/100,warm:Number($('warm').value)/100
  };
  const challenge=typeof crossingPuzzle==='object'?crossingPuzzle.make:null;
  const start=challenge?crossingPuzzle.place:location.hash.slice(1);
  const token=start==='free-valley'?'free':start;
  if(start==='valley'||start==='free-valley')settings.place='valley';
  $('parallax').checked=settings.depth;
  const sheets=Object.keys(crossingArt);
  let decoded=0;
  const load=async name=>{
    const img=new Image();
    img.src=crossingArt[name];
    try{await img.decode()}
    catch{
      // Retry a single interrupted download without reloading every sheet.
      img.src=crossingArt[name]+'?retry=1';
      await img.decode();
    }
    art[name]=img;
    $('loadText').textContent='Gathering magic… '+Math.round(100*++decoded/sheets.length)+'%';
  };
  await Promise.all([...sheets.map(load),document.fonts.ready]);
  for(const key of ['buttons','charms']){
    document.documentElement.style.setProperty('--'+key,'url("'+art[key+'.png'].src+'")');
  }
  const sound=audioPlayer();
  function audioPlayer(){
    let open=false,muted=false;
    const score=new Audio(crossingAudio.music);score.loop=true;score.volume=.31;
    const hearth=new Audio(crossingAudio.hearth);hearth.volume=0;hearth.loop=true;
    const audio={};
    const volumes={jump:.19,cloud:.26,land:.16,star:.15,wand:.17,icebridge:.26,icejump:.17,
      wind:.31,flame:.37,surf:.23,splash:.24,pop:.27,portalEnter:.22,unlock:.22,waterrise:.19,flap:.28};
    for(const [id,volume] of Object.entries({chime:.32,whistle:.21,answer:.32})){
      if(crossingAudio[id])volumes[id]=volume;
    }
    for(const k of Object.keys(volumes)){
      audio[k]=new Audio(crossingAudio[k]);audio[k].volume=volumes[k];audio[k].preload='auto';
    }
    function start(){
      if(muted||document.hidden||options.open)return;
      if(score.paused)score.play().catch(()=>{});
      open=true;
    }
    function stop(){
      hearth.pause();hearth.volume=0;
      score.pause();for(const a of Object.values(audio))a.pause();
    }
    // Fade in the low crackle only when a cast outlasts its ignition cue.
    // Releases, swaps and retries all use the same short tail.
    function sustain(s,dt){
      if(!open||muted||document.hidden||options.open)return;
      const burning=s.shot?.kind==='fire'&&s.kind==='fire'&&s.t<s.fireUntil&&!s.done&&!s.miss;
      const volume=burning?.12*Math.min(1,Math.max(0,(s.t-s.shot.t-.68)/.34)):0;
      if(!volume&&hearth.paused)return;
      hearth.volume=Math.max(volume,hearth.volume-.62*dt);
      if(!hearth.volume)hearth.pause();
      else if(hearth.paused)hearth.play().catch(()=>{});
    }
    function fx(name,rate=1){
      if(!open||muted||document.hidden||options.open||!name)return;
      const a=audio[name];
      if(name==='flap')a.volume=s.free?.125:volumes.flap;
      if(a.playbackRate!==rate){a.preservesPitch=false;a.playbackRate=rate}
      a.currentTime=0;a.play().catch(()=>{});
    }
    $('sound').onclick=()=>{
      muted=!muted;
      const text=muted?'Unmute':'Mute';
      $('sound').title=text+' music and effects';
      $('sound').setAttribute('aria-label',text);
      $('sound').firstElementChild.className='art '+(muted?'mute':'audio');
      if(muted)stop();else start();
    };
    return {start,stop,fx,sustain,awaken(){if(open)start()}};
  }
  let stage,arrows=false,touch=matchMedia('(pointer:coarse)').matches,signature='';
  const cues={jump:'jump',cloud:'cloud',land:'land',star:'star',swap:'flap',bubble:'pop',frost:'icebridge',
    wand:'wand',lift:'icejump',surf:'surf',deck:'waterrise',splash:'splash',win:'portalEnter',east:'unlock',
    boil:'waterrise',reveal:'unlock',steam:'cloud',puddle:'splash',
    capture:'cloud',undo:'flap',flap:'flap',dock:challenge?'waterrise':null};
  const travel=makeTapTravel($);
  const world=sunwheelCrossing((key,item)=>{
    if(key==='retry')clear();
    stage?.effect(key,item);
    if(key==='chime')return sound.fx('chime',[.75,.889,1,1.125,1.333,1.5][item.note]);
    if(key==='whistle'||key==='answer')return sound.fx(key);
    sound.fx(key==='wand'?({luck:'wind',fire:'flame'}[item.kind]||'wand'):cues[key]);
  },challenge,travel);
  const {s,ship,stars,layout:L,won,best}=world;
  if(world.puzzle?.ui?.skyName)$('valley').textContent=world.puzzle.ui.skyName;
  const makeStage=()=>crossingStage(c,art,world,settings,sound.fx);
  stage=makeStage();
  const across={ice:'sail',sail:'ice',chase:'leap',leap:'chase',sun:'ice',steam:'chase'};
  const trade={ice:'chase',sail:'leap',leap:'sail',chase:'ice',sun:'steam',steam:'sun',free:'sun'};
  if(Object.hasOwn(L.pairs,token)||token==='free')world.begin(token);
  const portraits={};
  for(const b of root.querySelectorAll('[data-face]')){
    const type=b.dataset.face;
    b.width=b.height=144;const p=b.getContext('2d');
    if(type==='fire'||type==='gold')stage.fliers[type].portrait(p,144);
    else if(type!=='luck')makeActors(p,art).portrait(type,72,72,72);
    else {
      p.fillStyle='#156069';p.fillRect(0,0,144,144);
      p.drawImage(art['lucky-rig.png'],510,0,485,485,0,0,144,144);
    }
    const tile=document.createElement('canvas');tile.width=tile.height=144;
    tile.getContext('2d').drawImage(b,0,0);
    portraits[type]=tile;
  }
  const binding={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',
    ArrowUp:'jump',Space:'cast',KeyE:'power',KeyQ:'swap',KeyR:'retry',
    Digit1:'bubble',Digit2:'ice',Digit3:'water',Digit4:'luck',Digit5:'fire',Digit6:'gold'};
  const objective=$('objective').textContent,roster=[];
  const talents=world.puzzle?.talents||{
    bubble:'Bounce and float. Carry Frost’s speed or ride Lucky’s wind.',
    ice:'Skate and jump from ice, or ride a frozen wave up. Pip keeps your speed in the air.',
    water:'Surf the river. Make waves for Frost or puddles on dry land.',
    luck:'Push mist, bubbles and sails with a gust. Chain jumps to climb.',
    fire:'Heat water to raise mist. Melt ice to lift the mist even higher.',
    gold:'Catch distant mist. Nearby lights at similar heights form a bridge.'
  };
  const book=$('fieldGuide');
  function face(id){
    const icon=document.createElement('canvas');
    icon.width=icon.height=144;
    icon.getContext('2d').drawImage(portraits[id],0,0);
    return icon;
  }
  for(const id of ['ice','gold','bubble'])$('guideFaces').append(face(id));
  for(let n=1;n<=6;n++){
    const id=binding['Digit'+n],btn=document.createElement('button'),key=document.createElement('kbd');
    btn.dataset.dragon=id;btn.ariaLabel=L.names[id];btn.setAttribute('aria-keyshortcuts',String(n));
    btn.title=L.names[id]+' ('+n+') · '+talents[id]+' Right-click to set as swap partner.';
    btn.setAttribute('aria-description',talents[id]);
    key.textContent=n;btn.append(portraits[id],key,L.names[id]);
    const choose=()=>{sound.start();ferryUI?.stopScout();world.select(id);updateHUD()};
    const page=document.createElement('button'),line=document.createElement('span'),name=document.createElement('strong');
    page.type='button';page.dataset.pick=id;
    name.textContent=L.names[id];line.append(name,talents[id]);page.append(face(id),line);
    page.onclick=()=>{if(s.free){world.select(id);updateHUD();options.close()}};
    $('dragonList').append(page);
    // A second finger on a portrait while running may never synthesize
    // a click. Switch on contact and reserve click for keyboard activation.
    btn.onpointerdown=e=>{if(e.button===0){e.preventDefault();choose()}};
    btn.onclick=e=>{if(!e.detail)choose()};
    btn.oncontextmenu=e=>{
      e.preventDefault();
      if(s.free&&id!==s.kind){s.partner=id;updateHUD()}
    };
    roster.push(btn);$('roster').insertBefore(btn,$('guided'));
  }
  const owners=new Map();
  function clear(){
    travel?.clear();
    owners.clear();world.held.clear();
    for(const b of root.querySelectorAll('.held'))b.classList.remove('held');
  }
  function action(key,owner,point){
    if(options.open||owners.has(owner))return;
    sound.start();
    if(key==='retry'){if(ferryUI)ferryUI.reset();else {clear();world.retry()}return}
    if(ferryUI?.stopScout())return;
    if(s.done)return;
    owners.set(owner,key);world.press(key,point);
    $(key)?.classList.add('held');
  }
  function release(owner){
    const k=owners.get(owner);owners.delete(owner);
    if(!k||[...owners.values()].includes(k))return;
    world.release(k);$(k)?.classList.remove('held');
  }
  function route(id){
    clear();settings.aim=null;world.begin(id);sound.start();signature='';updateHUD();
  }
  function pause(){
    if(options.open)return;
    ferryUI?.stopScout();
    clear();sound.stop();book.open=false;
    for(const b of $('dragonList').children)b.setAttribute('aria-current',String(b.dataset.pick===s.kind));
    options.showModal();options.scrollTop=0;
  }
  $('pause').onclick=pause;
  // Opening the menu already released the old inputs. The close event
  // can arrive after a player has begun holding a new direction.
  options.onclose=()=>{view.focus({preventScroll:true});sound.start();previous=0};
  $('reset').onclick=()=>{route(s.route);options.close()};
  $('retry').onclick=()=>action('retry','reset');
  $('again').onclick=()=>route(across[s.route]);
  $('trade').onclick=()=>route(trade[s.route]);
  $('tradeStart').onclick=()=>{route(trade[s.route]);options.close()};
  for(const b of root.querySelectorAll('[data-pair]')){
    b.onclick=()=>{if(b.dataset.pair!==s.route||s.done)route(b.dataset.pair);else sound.start()};
  }
  async function full(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{if(!s.done){s.note='Open in a browser tab for fullscreen.';s.until=s.t+3}}
  }
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=full;
  for(const id of ['sunset','valley']){
    const active=place=>$(id).setAttribute('aria-pressed',String(place===id));
    active(settings.place);
    $(id).onclick=()=>{
      settings.place=id;active(id);$(id==='valley'?'sunset':'valley').setAttribute('aria-pressed','false');stage.draw(0);
    }
  }
  for(const [id,key] of [['sunlit','light'],['parallax','depth'],['hints','guide']]){
    $(id).onchange=()=>{settings[key]=$(id).checked;signature='';updateHUD();stage.draw(0)};
  }
  for(const name of ['warm','rim']){
    const input=$(name);
    input.oninput=()=>{settings[name]=+input.value/100;$(name+'Out').textContent=input.value+'%';stage.draw(0)}
  }
  addEventListener('keydown',e=>{
    if(options.open||e.altKey)return;
    if(world.puzzle)settings.aim=null;
    if(ferryUI&&(e.code==='KeyZ'||['KeyH','KeyM'].includes(e.code)&&!e.ctrlKey&&!e.metaKey)){
      e.preventDefault();if(e.repeat)return;
      touch=false;
      if(e.code==='KeyZ')ferryUI.undo();
      else if(e.code==='KeyM')ferryUI.scout();
      else ferryUI.hint();
      return;
    }
    if(e.ctrlKey||e.metaKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(!e.repeat){e.preventDefault();if(!ferryUI?.stopScout())pause()}return;
    }
    if(e.code==='KeyG'){if(!e.repeat)full();return}
    if(e.code==='KeyL'||e.code==='KeyV'){
      if(e.repeat)return;
      e.preventDefault();
      const input=$(e.code==='KeyL'?'sunlit':'parallax');
      input.checked=!input.checked;input.onchange();
      const label=e.code==='KeyL'?'Warm light':'Depth';
      $('comparison').textContent=label+(input.checked?' on':' off');
      $('comparison').hidden=false;
      clearTimeout(compareTimer);
      compareTimer=setTimeout(()=>{$('comparison').hidden=true},1150);
      return;
    }
    const actionKey=binding[e.code];if(!actionKey)return;
    if(e.code==='Space'&&e.target.matches('button:focus-visible')&&e.target.dataset.focus==='keyboard')return;
    e.preventDefault();if(e.repeat)return;
    touch=false;if(['jump','right','left'].includes(actionKey))arrows=e.code.startsWith('Arrow');
    action(actionKey,'k'+e.code);
  });
  addEventListener('keyup',e=>release('k'+e.code));
  addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{
    clear();previous=0;if(document.hidden)sound.stop();else sound.awaken();
  });
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')touch=true;
    document.documentElement.dataset.input='pointer';
  },true);
  document.addEventListener('keydown',e=>{if(e.code==='Tab')document.documentElement.dataset.input='keyboard'},true);
  document.addEventListener('focusin',e=>{if(e.target.tagName==='BUTTON')e.target.dataset.focus=document.documentElement.dataset.input});
  function pointer(e){
    const rect=view.getBoundingClientRect();
    return {x:(e.clientX-rect.left)*view.width/rect.width,y:(e.clientY-rect.top)*view.height/rect.height};
  }
  view.onpointermove=e=>{if(s.free&&e.pointerType==='mouse')settings.aim=pointer(e)};
  view.onpointerleave=()=>{settings.aim=null};
  view.onpointerdown=e=>{
    view.focus({preventScroll:true});sound.start();
    if(!s.free||e.button!==0)return;
    if(e.pointerType!=='mouse')settings.aim=null;
    const {x,y}=pointer(e),point=stage.unproject(x,y);
    view.setPointerCapture(e.pointerId);
    if(travel&&e.pointerType==='touch'){
      e.preventDefault();
      if(ferryUI.stopScout()||options.open||s.done||s.miss)return;
      if(!world.aim(point,true)){
        travel.tap(world,point);
        return;
      }
    }
    action('cast','p'+e.pointerId,point);
  };
  view.addEventListener('pointercancel',()=>travel?.clear());
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>release('p'+e.pointerId);
  for(const b of root.querySelectorAll('[data-act]')){
    const key=b.dataset.act;
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);action(key,'p'+e.pointerId);
    };
    b.onpointermove=e=>{
      const id='p'+e.pointerId,next=travel?.slide(e,owners.get(id));
      if(next){release(id);action(next,id);}
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release('p'+e.pointerId);
    b.onclick=e=>{if(!e.detail){action(key,'a'+key);release('a'+key)}};
  }
  function guide(){
    const sail=s.team[0]==='water',gust=s.team[1]==='luck',active=s.kind===s.team[1];
    const right=touch?'▶':arrows?'→':'D',left=touch?'◀':arrows?'←':'A',jump=touch?'Jump':arrows?'↑':'W';
    const cast=touch?'Wand':'Space',swap=touch?'Swap':'Q';
    const ride=touch?'Surf':'E',float=touch?'Float':'E',hop=[jump,touch?'':'Jump'];
    function glideHint(){
      const back=s.skateCarry>0?left:right;
      if(!s.burst)return 'Hold '+float+' to float. Pip keeps your speed.';
      if(!world.held.has('power'))return 'Hold '+float+' to float again.';
      return s.skateCarry?'Tap '+back+' to slow down. Let go of '+float+' to drop.':'Let go of '+float+' to drop.';
    }
    if(s.free){
      const {field}=world,aim=world.aim();
      // Show the complete option before takeoff. Pip has a fixed shortcut
      // even when the remembered Q partner is still Blaze or Splash.
      const airborne=s.skateCarry;
      const shelf=s.floor==='shelf';
      const runway=s.kind==='ice'&&!airborne&&(shelf?field.at(s.foot):
        field.patches.find(p=>p.type==='ice'&&(p.x-s.x)*s.face>=0&&Math.abs(p.y-s.y)<166&&
          (p.crest?p.dir===s.face&&Math.abs(p.x-s.x)<=660:Math.abs(p.x-s.x)-p.r<335)));
      if(!s.miss&&(runway||airborne&&(s.kind==='ice'||s.kind==='bubble'))){
        const move=(s.skateCarry||s.face)>0?right:left;
        const curl=airborne?s.launched:runway.crest&&runway.dir===s.face;
        const steps=[[move,'Skate']];
        if(!curl)steps.push(hop);
        const swapAt=steps.length;
        steps.push(touch?['Pip','']:['1','Pip'],[float,'Hold']);
        const fast=shelf&&Math.abs(s.vx)>500;
        const i=airborne?swapAt+Number(s.kind==='bubble'):Number(!curl&&fast);
        const note=s.kind==='bubble'?glideHint():
          airborne?'You can release '+move+'. Pick Pip at the top.':
          curl?'Hold '+move+'. The curl launches you automatically.':
          !shelf?'Jump onto the ice and keep holding '+move+'.':
          fast?'Keep holding '+move+' and jump for distance.':'Hold '+move+' to build speed on the ice.';
        return {i,steps,note};
      }
      const mist=field.patches.some(p=>p.type==='mist'),lit=field.patches.some(p=>p.type==='light');
      const cloud=aim?.material==='mist'?field.at(aim.id):null;
      const link=s.kind==='gold'&&cloud&&field.neighbors(cloud).length>0;
      const forming=field.links.some(p=>field.litLength(p)<2*p.r);
      const crossing=field.links.some(p=>s.foot===p.id||s.foot===p.from||s.foot===p.to);
      const what={water:aim?.material==='water'?'Raise a wave':'Puddle',ice:'Freeze',fire:'Make mist',gold:link?'Link lights':'Catch mist',luck:'Gust',bubble:'Bounce'};
      const verbs={water:'Surf',luck:'Jump',bubble:'Float'};
      const notes={
        water:'Aim at grass for a puddle or the river for a wave.',
        ice:aim?.material==='wave'?'Freeze the wave, then skate up its curl.':
          cloud?'Freeze mist for a wide skating runway.':
          'Freeze water for a step or a wave for a ramp.',
        fire:aim?.material==='ice'?'Heat ice to lift it higher as mist.':
          mist?'Frost makes a runway. Gold links nearby clouds.':
          aim?.material==='wet'?'Heat your puddle. The mist will rise right here.':
          'Aim at the river. Hold the flame for a wider cloud.',
        gold:forming?'Wait for the light to reach the other side.':
          link?'Shine now to join the two lights.':
          cloud&&lit?'Bring the clouds close and level to connect them.':
          cloud?'Shine to fix the mist here. Light stays put.':
          mist?'Face the cloud and get closer to catch it.':
          crossing?'Walk the rainbow between the two lights.':
          lit?'Catch another cloud nearby to make a bridge.':
          'Gold needs mist. Heat water with Blaze first.',
        luck:aim?.material==='sail'?'A gust fills the sail. Jump from the deck.':
          mist?'Push mist with a gust before it turns solid.':
          'Send a gust. Pip can ride it in her bubble.',
        bubble:'Bounce in midair. Hold '+float+' for a soft landing.'
      };
      const steps=[[cast,what[s.kind]]];
      if(verbs[s.kind])steps.push([touch?({luck:'Cloud',water:'Surf',bubble:'Float'})[s.kind]:'E',touch?'':verbs[s.kind]]);
      steps.push([swap,L.names[s.partner]]);
      return {i:0,steps,note:notes[s.kind]};
    }
    if(s.team[0]==='fire'){
      const bridge=s.route==='sun';
      const steps=bridge?[[cast,'Heat'],[swap,'Gold'],[cast,'Shine'],[right,'Cross']]:
        [[cast,'Heat'],[right,'Lift'],[swap,'Pip'],[float,'Hold']];
      let i=0,note='Light the copper kettle. Hold '+cast+' for a longer flame.';
      if(s.reached){i=4;note='Walk up to the prism.'}
      else if(s.floor==='boat'){note=touch?'Tap retry to return to shore.':'Press R to return to shore.'}
      else if(s.heatAt<0||bridge&&s.bridgeAt<0){
        if(s.heatAt<0&&active)note='Swap to Blaze for fire.';
        else if(s.face<0&&s.x<L.kettle-86)note='Turn toward the kettle and cast.';
        else if(s.x<L.kettle-387)note='Walk closer to the kettle.';
        else if(s.heatAt>=0){
          i=active?2:1;note=active?'Shine through the mist to make a rainbow.':'Gold can turn this mist into a bridge.';
        }
      }else if(bridge){i=3;note='Follow the rainbow all the way across.'}
      else if(!s.launched&&!s.burst){i=1;note='Hold '+right+' into the steam. Keep holding it!'}
      else if(!active){i=2;note='Swap to Pip while you rise.'}
      else{i=3;note='Hold '+float+' and '+right+' to float to the prism.'}
      return {i,steps,note};
    }
    const steps=sail?[[ride,touch?'Hold':'Surf']]:[[cast,'Freeze'],[right,'Skate']];
    const change=steps.length;
    steps.push([swap,L.names[s.team[1]]]);
    if(gust)steps.push([cast,'Gust'],hop);
    else {if(sail)steps.push(hop);steps.push([float,'Hold'])}
    let i=0,note,waiting=false;
    if(s.reached){
      i=steps.length;note='Follow the light to the prism.';
    }else if(sail&&!ship.aboard){
      note=active?'Swap to Splash to ride the water.':'Hold '+right+' and '+ride+' to ride onto the boat.';
    }else if(!sail&&!s.ice){
      note=active?'Swap back to Frost to freeze the wave.':'Freeze the wave, then keep holding '+right+'.';
    }else if(!sail&&s.x<=L.lip&&!s.launched&&!s.burst&&!ship.aboard){
      i=1;note=active?'Swap to Frost to skate.':'Keep holding '+right+'. The ice launches you at the tip.';
    }else if(gust){
      if(ship.driven){
        i=steps.length-1;
        waiting=!ship.beached;
        note=!ship.aboard?'Keep moving right to land on the sailboat.':!active?'Swap to Lucky for the high jump.':
          ship.beached?'Hold '+right+' and jump to the high bank.':'Jump when the boat reaches the bank.';
      }else{
        i=change+Number(active);
        note=ship.aboard?(active?'Blow the red sail with your wand.':'Let go of '+ride+'. Swap to Lucky for wind.'):
          (active?'Cast now to move the boat under you!':'Quick! Swap to Lucky and blow the sail.');
      }
    }else if(ship.aboard&&!s.burst){
      i=active?(s.deckJump?steps.length-1:change+1):change;
      waiting=active&&s.deckJump&&s.vy<-267;
      note=!active?'Swap to Pip on deck.':s.deckJump?(waiting?'Wait for the top of your jump.':'Hold '+float+' and '+right+' now!'):'Jump right. Wait for the top, then hold '+float+'.';
    }else{
      i=active?steps.length-1:change;
      note=active?glideHint():s.skateCarry?'You can release '+right+'. Swap to Pip at the top.':'Swap to Pip, then hold '+float+' to float.';
    }
    return {i,steps,note,waiting};
  }
  function updateHUD(){
    if(ferryUI){
      const pt=settings.aim;
      ferryUI.update(touch,arrows,pt&&stage.unproject(pt.x,pt.y));return;
    }
    const status=guide(),active=s.kind,next=s.free?s.partner:s.team.find(k=>k!==active);
    const msg=s.until>s.t?s.note:'';
    const title=s.finish>=0?'Prism lit':s.reached?'Touch the prism':s.free?'Make your path':'Light the far prism';
    const tag=[active,next,s.count,status.i,status.note,status.waiting,title,s.done,touch,arrows,msg,settings.guide,won.size].join('/');
    if(tag===signature)return;
    signature=tag;
    const power={ice:'Freeze',bubble:'Float',water:'Surf',luck:'Cloud',fire:'Flame',gold:s.free?'Shine':'Reveal'}[active];
    $('routes').hidden=s.free;$('roster').hidden=!s.free;
    book.hidden=!s.free;if(!s.free)book.open=false;
    root.classList.toggle('creating',s.free);
    if(s.free)for(const btn of roster){
      btn.setAttribute('aria-pressed',String(btn.dataset.dragon===active));
      btn.toggleAttribute('data-next',btn.dataset.dragon===next);
    }
    $('objective').textContent=s.free?'Choose any portrait or press 1–6. Q swaps your last two dragons. Click or tap a spot to aim, or use the wand to cast ahead. Retry keeps your creations. Back to start clears the river.':objective;
    $('score').textContent=s.count+' / '+stars.length;
    $('goal').textContent=title;
    const mixed=s.route==='chase'||s.route==='leap'||s.route==='steam';
    for(const tab of ['ice','sail','sun']){
      const b=$(tab),id=mixed?trade[tab]:tab,team=L.pairs[id];
      b.setAttribute('aria-pressed',String(s.route===id));
      b.toggleAttribute('data-clear',won.has(id));
      if(b.dataset.pair!==id){
        b.dataset.pair=id;
        const partner=b.querySelector('canvas+canvas'),p=partner.getContext('2d');
        p.clearRect(0,0,144,144);p.drawImage(portraits[team[1]],0,0);
        partner.dataset.face=team[1];
        b.querySelector('.routeName').textContent=L.titles[id];
        b.querySelector('small').textContent=team.map(k=>L.names[k]).join(' & ');
        b.title='Start with '+team.map(k=>L.names[k]).join(' and ');
      }
    }
    const traded=L.pairs[trade[s.route]].map(k=>L.names[k]).join(' & ');
    $('pairLabel').textContent=s.free?'Guided crossing':'Try '+traded;
    $('tradeStart').textContent=s.free?'Sun bridge':'Trade partners';
    $('pairHelp').textContent='Restart at the west bank.';
    $('trade').title='Start with '+traded;
    for(const [id,k] of [['left','A'],['right','D'],['jump','W']])$(id).querySelector('kbd').textContent=arrows?({left:'←',right:'→',jump:'↑'})[id]:k;
    const icon=$('swap').querySelector('canvas').getContext('2d');
    icon.clearRect(0,0,104,104);icon.drawImage(portraits[next],0,0,104,104);
    $('swap').querySelector('span').textContent=touch?'Swap':'To '+L.names[next];
    $('swap').setAttribute('aria-label','Swap to '+L.names[next]);
    const skill=$('power').querySelector('i');
    if(skill.className!=='art '+active){
      skill.className='art '+active;skill.replaceChildren();
      if(active==='fire'||active==='gold'){
        const emblem=document.createElement('canvas');emblem.width=emblem.height=128;
        const g=emblem.getContext('2d');
        if(active==='fire')g.drawImage(art['blaze-rig.png'],35,680,151,169,15,3,103,119);
        else g.drawImage(art['guardians.png'],1155,464,242,411,29,0,74,126);
        skill.append(emblem);
      }
    }
    $('power').querySelector('span').textContent=power;
    $('power').setAttribute('aria-label',power);
    dragonWands.update($('cast'),art,{wandKind:active});
    $('guide').hidden=!settings.guide||s.done;
    $('steps').replaceChildren();
    for(const [j,[key,label]] of status.steps.entries()){
      if(j){const sep=document.createElement('b');sep.textContent='›';$('steps').append(sep)}
      const item=document.createElement('div'),cap=document.createElement('kbd');
      item.className='step '+(j<status.i?'visited':j===status.i?(status.waiting?'waiting':'active'):'');
      cap.textContent=key;
      if(label==='Hold')item.append(label,cap);else item.append(cap,label);
      $('steps').append(item);
    }
    $('coaching').textContent=status.note;
    $('notice').textContent=msg;$('notice').hidden=!msg||s.done;
    $('finish').hidden=!s.done;
    if(s.done){
      clear();
      const complete=won.size===Object.keys(L.pairs).length;
      $('won').textContent=complete?'Six crossings!':won.size>1?won.size+' paths lit!':'Prism lit!';
      $('result').textContent=complete?Object.values(best).reduce((a,b)=>a+b)+' of 30 stars collected':s.count+' of 5 stars collected';
      $('again').textContent='Try '+L.titles[across[s.route]];
    }
  }
  const ferryUI=world.puzzle?makeFerryUI({$,root,world,settings,art,sound,portraits,roster,route,clear}):null;
  let previous=0,accumulator=0,compareTimer;
  const dt=1/120;
  function frame(now){
    const step=previous?Math.min((now-previous)/1000,.075):0;previous=now;
    if(!options.open&&!document.hidden){
      const scouting=ferryUI?.look(step);
      if(!scouting){
        accumulator+=step;
        while(accumulator>=dt){world.tick(dt*world.pace());accumulator-=dt}
        sound.sustain(s,step);
      }
      stage.draw(scouting?0:step);updateHUD();
    }
    requestAnimationFrame(frame);
  }
  view.addEventListener('contextrestored',()=>{stage=makeStage();stage.reset();stage.draw(0)});
  stage.draw(0);updateHUD();$('waiting').hidden=true;
  // A read-only snapshot lets local playtests identify a missed handoff.
  window.crossingPosition=()=>({x:s.x,y:s.y,from:s.route,dragon:s.kind,ground:s.floor,
    origin:stage.unproject(0,0),
    boat:ship.x,wind:ship.driven,docked:ship.beached,ice:s.ice,launch:s.launched,
    surf:s.surf,glide:s.floating,stars:s.count,time:s.t,cleared:[...won],done:s.done,
    retries:s.fails,paused:options.open,landscape:settings.place,boiling:world.hot(),bridge:world.span(),
    flaming:s.kind==='fire'&&s.t<s.fireUntil,partner:s.free?s.partner:s.team.find(k=>k!==s.kind),
    prism:s.finish>=0,skateCarry:s.skateCarry,vx:s.vx,vy:s.vy,
    puzzle:world.puzzle?{...world.puzzle.status(),looking:settings.scout!=null}:undefined,
    bridges:world.field.links.map(p=>({from:p.x-p.dir*p.r,to:p.x+p.dir*p.r,lit:world.field.litLength(p)})),
    materials:world.field.patches.map(p=>({type:p.type,x:p.x,y:p.y,r:world.field.radius(p)}))});
  requestAnimationFrame(frame);
})().catch(error=>{
  document.getElementById('loadText').textContent='Couldn’t load the puzzle. Check your connection and refresh to try again.';
  console.error(error);
});
