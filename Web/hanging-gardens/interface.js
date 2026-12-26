// Progress in the garden and in a return visit have independent versioned
// checkpoints. Neither play mode touches the original campaign's progress.
(function(G){
  'use strict';
  const $=id=>document.getElementById(id);
  const screen=$('screen'),overlay=$('overlay'),canvas=$('play');
  const tapRun=makeTapTravel(k=>document.querySelector('[data-key="'+k+'"]'));
  const images={},held=new Map(),keyLookup={
    KeyA:'left',KeyD:'right',KeyW:'jump',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',
    Space:'cast',KeyE:'power',KeyQ:'swap',KeyH:'hint',KeyZ:'undo',KeyR:'reset',
    Digit1:'bubble',Digit2:'ice',Digit3:'water',Digit4:'luck'
  };
  const query=new URLSearchParams(location.search),qa=query.has('qa'),preview=query.has('visit')||location.hash==='#visit';
  const config={light:true,rim:.85,warm:1.5,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches};
  const keyPath=visit=>'starfall.'+(G.route?.slug||'hanging-gardens')+'.'+(visit?'visits':'chapter')+'.v1';
  let score,icon,sky,art,w,stage,hud,chart,book,pads,previous=0,remainder=0,manual=false,stopped=false,
    paused=false,quiet=false,notice,finishedAt=null,dirty=false,lastWrite=-1,lastFingerprint='',lost=false;
  const step=1/120;
  function read(visit){
    try{
      const obj=JSON.parse(localStorage.getItem(keyPath(visit)));
      return obj?.version===1&&obj.visit===visit?obj:null;
    }catch{return null;}
  }
  function alertLine(text,ms=3900){
    $('notice').textContent=text;$('notice').hidden=false;
    clearTimeout(notice);
    notice=setTimeout(()=>$('notice').hidden=true,ms);
  }
  let warned=false;
  function save(always=false){
    if(!w||qa)return;
    const {s}=w;
    if(!always&&(!dirty||s.t-lastWrite<1.5))return;
    // The world remembers which events have fired. Also save the exact
    // dialogue still owed so a reload resumes at the interrupted line.
    const snapshot=JSON.stringify({...w.saveGame(),pending:score.pending});
    if(snapshot===lastFingerprint)return;
    try{
      localStorage.setItem(keyPath(s.visit),snapshot);
      lastWrite=s.t;dirty=false;lastFingerprint=snapshot;
    }catch{
      if(!warned)alertLine('Storage is off. Keep this tab open to keep your place.');
      warned=true;
    }
  }
  function mark(k,data){
    if(k==='scene'){film(data);return;}
    stage?.event(k,data);score.event(k,data);
    // Two fingers can select Pip and ask for a bounce in one display frame.
    if(k==='swap'||k==='pair'||k==='freed')hud?.draw(0);
    if(k==='end')finishedAt=0;
    dirty=true;
  }
  // A chapter's short films hold the world still, then hand it straight back.
  function film(key){
    clear();paused=true;score.still();save(true);score.pause(true);
    const world=w;
    G.route.film(key,()=>{
      if(w!==world)return;
      paused=false;previous=performance.now();remainder=0;
      score.hush();score.pause(document.hidden);w.endScene();
      paint(0,true);save(true);document.activeElement?.blur();
    });
  }
  function title(){
    if(w){save(true);clear();score.begin(true);hud.dispose();}
    w=stage=hud=chart=null;
    $('game').hidden=true;$('welcome').hidden=false;
    $('pause').hidden=$('map').hidden=true;
    // The phone might have rotated while the title canvas was hidden.
    sizer();
    const saved=read(false),visit=read(true);
    $('new').hidden=!saved;
    $('revisit').hidden=!(saved?.complete||visit||preview);
    $('start').textContent=saved?(saved.complete?'Keep exploring':'Continue'):'Begin adventure';
    $('start').disabled=false;
    $('start').onclick=()=>!saved&&!qa&&G.route?.intro?G.route.intro(()=>launch(false,true)):launch(false,true);
    $('new').onclick=()=>askRestart(false);
    $('revisit').onclick=visit?()=>launch(true,true):visitCard;
    document.body.classList.remove('opening');
  }
  function launch(visit,restore){
    if(!art)return;
    if(overlay.open)overlay.close();
    if(w){save(true);clear();hud.dispose();}
    // Synchronous on the user's gesture so mobile audio is unlocked.
    score.begin();
    stage=null;
    let saveSlot=restore?read(visit):null;
    const inherit=visit?read(false):null;
    try{w=G.game({visit,save:saveSlot,inherit,emit:mark,tapRun});}
    catch(e){
      if(!saveSlot)throw e;
      saveSlot=null;
      w=G.game({visit,inherit,emit:mark,tapRun});alertLine('That checkpoint could not be read. Starting at the '+(G.route?'beginning':'hill')+'.');
    }
    stage=G.makeStage(canvas,images,art,sky,w,config,score);
    chart=G.trailMap($('chart'),w,art,images);
    hud=G.instrument(w,score,images,art,icon,(k,pair)=>{if(!paused){w.choose(k,pair);stage.pointer(null);}});
    $('welcome').hidden=true;$('game').hidden=false;
    $('pause').hidden=$('map').hidden=false;
    paused=false;finishedAt=null;lastWrite=-2;dirty=true;lastFingerprint='';
    sizer();
    if(Array.isArray(saveSlot?.pending)){
      score.talk(saveSlot.pending.filter(k=>Object.hasOwn(GardenLines,k)));
    }
    w.start();paint(0,true);save(true);
    remainder=0;previous=performance.now();
    document.activeElement?.blur();
  }
  function paint(dt,force=false){
    if(!w||lost)return;
    stage.draw(force);hud.draw(dt);
  }
  function frame(seconds,render=true){
    if(!w||paused||lost)return;
    const s=w.s;
    remainder+=seconds;
    while(remainder+1e-9>=step){
      remainder-=step;w.tick(step);
    }
    const voice=score.now;
    score.update(seconds,s);
    if(voice!==score.now)dirty=true;
    if(render)paint(seconds);
    if(s.floor&&Math.abs(s.vx)>12)dirty=true;
    if(s.complete&&s.done&&finishedAt!==null){
      finishedAt+=seconds;
      if(!score.speaking&&finishedAt>.72)ending();
    }
    if(s.t-lastWrite>1.5)save();
  }
  const sparkle=$('drift').getContext('2d');
  let glimmer=-1;
  function shimmer(t){
    if(config.reduced||t-glimmer<1/30||!images['overture.png'])return;
    glimmer=t;
    const ww=sparkle.canvas.width,hh=sparkle.canvas.height;
    sparkle.clearRect(0,0,ww,hh);
    for(let i=0;i<44;i++){
      const a=t*.045+G.rand(i+1),f=a%1,x=ww*(.08+.85*G.rand(i*1.35)+.024*Math.sin(t+i)),y=hh*(1-f);
      const k=Math.sin(f*Math.PI)**2;
      const r=2+G.rand(i*2.68)*5;
      pool(sparkle,x,y,r,r,'#ffdf82',k*.83);
      if(i%5===2)twinkle(sparkle,x,y,r*2+5,.3*t+i,'#ffdf9d',k*(.5+.5*Math.cos(t*3+i)));
    }
  }
  function animate(now){
    if(stopped)return;
    pads?.(now);
    if(!manual&&!document.hidden&&!lost){
      const dt=Math.min(.075,Math.max(0,(now-previous)*.001));
      previous=now;
      try{
        if(!w){if(!$('cinema')||$('cinema').hidden)shimmer(now/1000);}
        else frame(dt);
      }catch(e){
        stopped=true;
        console.error(e);
        save(true);
        alertLine('The trail needs to reopen. Reload to continue from your last ledge.',60000);
      }
    }
    requestAnimationFrame(animate);
  }
  function sizer(){
    const W=screen.clientWidth,H=screen.clientHeight;
    if(W<2||H<2)return;
    stage?.size(W,H);
    if(!w){sparkle.canvas.width=W;sparkle.canvas.height=H;}
    if(overlay.open&&overlay.dataset.view==='map')chart.draw();
    hud?.measure();if(w&&paused)paint(0,true);
  }
  function clear(){
    held.clear();w?.clear();
    document.querySelectorAll('button.down').forEach(el=>el.classList.remove('down'));
    stage?.pointer(null);
  }
  function press(key,id,mode,pos){
    if(!w||paused||lost||held.has(id))return;
    if(mode)hud.input(mode);
    stage.pointer(null);
    if(w.s.done)return;
    const accepted=w.press(key,pos);
    if(accepted){
      held.set(id,key);dirty=true;
      document.querySelector('[data-key="'+key+'"]')?.classList.add('down');
    }
  }
  function release(id){
    const k=held.get(id);if(!k)return;
    held.delete(id);if([...held.values()].includes(k))return;
    w?.release(k);document.querySelector('[data-key="'+k+'"]')?.classList.remove('down');
  }
  function toggleMute(){
    quiet=!quiet;
    icon($('audio').firstChild,quiet?'silent':'sound');
    $('audio').setAttribute('aria-label',quiet?'Turn on sound':'Mute sound');
    score.muted(quiet);
    book.muted(quiet);
    try{if(!qa)localStorage.setItem('starfall.garden.muted',quiet?'yes':'no');}catch{}
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(screen.requestFullscreen)await screen.requestFullscreen();
      else throw Error('No fullscreen');
    }catch{alertLine('Open in your browser and use its full screen option.');}
  }
  function resume(){
    if(overlay.open)overlay.close();
    $('chart').hidden=true;
    paused=false;previous=performance.now();remainder=0;
    if(w)score.pause(false);
    document.activeElement?.blur();
  }
  function panel(view,heading,body,buttons){
    clear();paused=true;
    if(w){save(true);score.pause(true);}
    overlay.dataset.view=view;
    $('heading').textContent=heading;$('description').innerHTML=body;
    $('chart').hidden=view!=='map';
    $('book').hidden=view!=='book';
    overlay.setAttribute('aria-labelledby',view==='book'?'bookTitle':'heading');
    const actions=$('choices');actions.replaceChildren();
    for(const [text,fn,style,symbol] of buttons.filter(Boolean)){
      const item=document.createElement('button');
      item.className=style||'ribbon';item.textContent=text;item.onclick=fn;
      if(symbol){
        const picture=document.createElement('img');
        picture.alt='';picture.src=art.icon(symbol).toDataURL();
        item.prepend(picture);
      }
      actions.append(item);
    }
    if(!overlay.open)overlay.showModal();
    overlay.scrollTop=0;actions.firstElementChild?.focus({preventScroll:true});
    if(view==='map')chart.find();
  }
  function askRestart(visit){
    panel('confirm',visit?'Restart your visit?':'Start a new adventure?',
      visit?'You’ll lose the hearts and other treasures found only on this visit. Your adventure is safe.':
      (G.route?G.route.restart||'You’ll return to Millstone Meadow with an empty star bag. This replaces your adventure checkpoint.':'You’ll start on Clover Hill with an empty star bag. This replaces your adventure checkpoint.'),
      [['Go back',w?pause:resume,'ribbon leaf'],['Start over',()=>launch(visit,false)]]);
  }
  function how(){
    const touch=document.body.classList.contains('touch'),pad=document.body.classList.contains('pad');
    if(!w&&!score.song)score.begin(true);
    panel('guide','How to play',
      (G.route?G.route.how(touch,pad):'<p>Follow the stars through the gardens. Listen for a voice in a bubble!</p>')+
      (pad?G.padHelp:touch?'<p>Tap the ground to run or a nearby ledge to jump there. Tap the sky to jump right away. Or hold an arrow and tap the winged Jump button. Tap the wand or a nearby target to cast.</p>':
      '<p><b>A / D</b> or <b>← / →</b> to run &nbsp; <b>W / ↑</b> to jump<br><b>Space</b> to cast &nbsp; <b>E</b> for '+(G.route?.powerName||'a dragon’s power')+'</p>')+
      (pad?'':G.route?.puzzleHelp||'<p>In a puzzle, tap a piece or cast at the closest one. Each turn costs a spark. Undo returns it. Ask for a hint whenever you like.</p>')+
      (w?.s.visit?'<p>Choose two dragons with their portraits, then swap between them. Look for a windmill, a waterfall and a dolphin.</p>':'')+
      (touch||pad?'':'<p><b>Z</b> Undo · <b>R</b> Reset puzzle · <b>H</b> Hint<br><b>M</b> Map · <b>G</b> Full screen · <b>Esc</b> Pause</p>'),
      [[w?'Back':'Got it',w?pause:resume,'ribbon sun']]);
  }
  function map(){
    if(!w)return;
    if(overlay.open&&overlay.dataset.view==='map'){resume();return;}
    panel('map',w.place(),(document.body.classList.contains('pad')?'Left stick to explore':'Drag to explore')+' &nbsp; • &nbsp; <b>Gold</b> for secrets &nbsp; • &nbsp; <span class="lilac">Lilac</span> for dragon trails',[
      ['−',()=>chart.pinch(.77),'tool'],['+',()=>chart.pinch(1.3),'tool'],
      ['Find me',()=>chart.find(),'tool'],w.shortcuts().length>1&&['Bubble rides',rides,'tool'],['Close map',resume,'tool main']
    ]);
  }
  function rides(){
    panel('rides','Bubble rides','Pip can carry you back to a place you’ve seen.',[
      ...w.shortcuts().map(([id,,name,icon])=>[name,()=>{
        resume();
        if(w.travel(id)){paint(0,true);save(true);}
      },'tool stop',icon]),
      ['Back to map',map,'tool main']
    ]);
  }
  function pause(){
    if(!w)return;
    const {s}=w;
    const more=G.route?G.route.more(w):s.visit?'You can bring your friends back to any part of the garden.':
      s.complete?'Pip is free! Look for secret gardens along the way home.':
      (s.room?.b.goal||(!s.pip?'Follow the voice to the Sky Bell.':'Follow the snowy peak.'));
    panel('pause',w.place(),more,[
      ['Keep playing',resume,'ribbon sun'],['Map',map,'ribbon leaf'],['How to play',how],
      !s.visit&&['Storybook',storyBook],
      !s.room&&['Back to safety',()=>{w.recall();resume();}],
      (s.complete&&!s.visit)&&['Future visit',visitCard],
      ['Title screen',()=>{title();resume();},'link'],
      ['Start over',()=>askRestart(s.visit),'link']
    ]);
  }
  function storyBook(){
    const back=overlay.dataset.view==='ending'?ending:pause;
    panel('book','Storybook','',[]);
    book.open(w,back);
  }
  function visitCard(){
    panel('visit','Return with friends',
      (G.route?G.route.visitText||'<p>Revisit Snowbell with <b>Pip, Frost, Lucky and Splash</b>. Find the three hidden hearts.</p>':'<p>A peek at this garden after the next three rescues.</p>'+
      '<p>Bring <b>Lucky, Frost and Splash</b> back with Pip. Find a heart in each of three hidden gardens.</p>')+
      '<p>Keep your discoveries. This visit saves separately.</p>',
      [[G.route?G.route.visitButton||'Visit Snowbell':'Visit the garden',()=>launch(true,true),'ribbon sun'],['Go back',w?pause:resume,'link']]);
  }
  function ending(){
    if(!w||!w.s.done)return;
    finishedAt=null;
    const {s}=w;
    const action=fn=>()=>{w.explore();resume();fn?.();};
    panel('ending',G.route?G.route.endTitle||'The river runs again!':'Pip is free!',
      (G.route?G.route.endText||'<p>Frost can leave the dam. The water has a safe way down.</p>':'<p>Pebble’s seedlings took root. One brave acorn took to the sky.</p>')+
      '<p><b>'+s.count+' of '+w.stars.length+' stars</b> &nbsp; • &nbsp; <b>'+s.jewels+' of '+w.gems.length+' jewels</b></p>'+
      (G.route?G.route.endNext||'<p>Splash’s boat drifted here alone. Where is he?</p>':'<p>Beyond the white peak, Frost is calling.</p>'),
      [['Keep exploring',action(),'ribbon sun'],['Future visit',action(visitCard),'ribbon leaf'],
       ['Storybook',storyBook],
       ['Title screen',action(title),'link']]);
  }
  function bind(){
    $('pause').onclick=pause;$('map').onclick=map;
    $('full').onclick=fullscreen;$('audio').onclick=toggleMute;
    $('how').onclick=how;
    $('skip').onclick=()=>{score.next();if(w?.s.done&&!score.speaking)ending();};
    $('again').onclick=()=>score.repeat();
    for(const id of ['shout','puzzleClue'])$(id).onclick=()=>{
      if(w){w.s.toast=null;hud.draw(0);}
      document.activeElement?.blur();
    };
    overlay.oncancel=e=>{
      e.preventDefault();
      if(overlay.dataset.view==='book'){book.close();return;}
      if(overlay.dataset.view==='ending')w.explore();
      resume();
    };
    function pointer(e){
      const r=canvas.getBoundingClientRect();
      return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,t:w.s.t};
    }
    canvas.onpointerdown=e=>{
      if(e.button!==0||paused||lost||!w)return;
      e.preventDefault();
      const q=stage.toWorld(pointer(e));
      const touch=e.pointerType==='touch';
      if(!w.aim(q,touch)){
        if(touch)tapRun.tap(w,q);
        return;
      }
      const key='tap'+e.pointerId;
      press('cast',key,touch?'touch':'pointer',q);
      release(key);
    };
    canvas.onpointermove=e=>{
      if(paused||!w||e.pointerType==='touch')return;
      const pos=pointer(e);
      stage.pointer(pos);canvas.style.cursor=w.aim(stage.toWorld(pos))?'pointer':'default';
    };
    canvas.onpointerleave=()=>stage?.pointer(null);
    canvas.onpointercancel=()=>tapRun.clear();
    screen.oncontextmenu=e=>e.preventDefault();
    for(const el of document.querySelectorAll('[data-key]')){
      el.onpointerdown=e=>{
        if(e.button!==0||paused)return;
        e.preventDefault();el.setPointerCapture(e.pointerId);
        press(el.dataset.key,'pt'+e.pointerId,e.pointerType==='touch'?'touch':'pointer');
      };
      el.onpointermove=e=>{
        const id='pt'+e.pointerId,next=tapRun.slide(e,held.get(id));
        if(next){release(id);press(next,id,'touch');}
      };
      el.onlostpointercapture=e=>release('pt'+e.pointerId);
      el.onclick=e=>{
        if(e.detail!==0)return;
        press(el.dataset.key,'assist');release('assist');
      };
    }
    for(const which of ['pointercancel','pointerup'])addEventListener(which,e=>release('pt'+e.pointerId));
    document.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'){document.body.classList.add('touch');document.body.classList.remove('pad');hud?.input('touch');}
      if(!overlay.open)document.activeElement?.blur();
    },{capture:true});
    addEventListener('pointermove',()=>document.body.classList.remove('nocursor'));
    addEventListener('keydown',e=>{
      const k=e.code;
      if(!hud)document.body.classList.remove('pad');
      if(e.altKey||e.ctrlKey||e.metaKey||paused&&!overlay.open)return;
      if(overlay.open){
        if(overlay.dataset.view==='book'&&(k==='ArrowLeft'||k==='ArrowRight')){
          e.preventDefault();book.turn(k==='ArrowLeft'?-1:1);
        }
        if(overlay.dataset.view==='map'){
          if(k==='KeyM')resume();
          if(k==='Equal'||k==='NumpadAdd')chart.pinch(1.3);
          if(k==='Minus'||k==='NumpadSubtract')chart.pinch(.77);
          if(k.startsWith('Arrow')){e.preventDefault();chart.pan(+(k==='ArrowRight')-(k==='ArrowLeft'),+(k==='ArrowDown')-(k==='ArrowUp'));}
        }
        return;
      }
      if(k==='KeyG'&&!e.repeat){fullscreen();return;}
      if(!w){
        if(k==='Enter'&&document.activeElement===document.body&&!e.repeat){e.preventDefault();$('start').click();}
        return;
      }
      if(k==='Space'&&document.activeElement?.matches('button:focus-visible'))return;
      if(k==='Escape'||k==='KeyP'){if(!e.repeat){e.preventDefault();pause();}return;}
      if(k==='KeyM'){if(!e.repeat){e.preventDefault();map();}return;}
      if(k==='Enter'&&!e.repeat&&document.activeElement===document.body){e.preventDefault();$('skip').click();return;}
      const key=keyLookup[k];
      if(!key)return;
      e.preventDefault();
      if(!e.repeat)press(key,k,k.startsWith('Arrow')?'arrows':/^Key[ADW]$/.test(k)?'letter':'key');
    });
    addEventListener('keyup',e=>release(e.code));
    addEventListener('blur',()=>{clear();save(true);});
    addEventListener('pagehide',()=>{clear();save(true);});
    document.addEventListener('visibilitychange',()=>{
      previous=performance.now();
      if(document.hidden){clear();save(true);score.pause(true);}
      else if(w&&!paused)score.pause(false);
      G.route?.hidden?.(document.hidden);
    });
    addEventListener('resize',sizer);
    pads=G.gamepad?.({press,release,pause,map,tell:alertLine,world:()=>w,hud:()=>hud,stage:()=>stage,chart:()=>chart,
      turn:d=>book.turn(d),busy:()=>paused||lost});
    canvas.addEventListener('contextlost',e=>{e.preventDefault();lost=true;clear();save(true);score.pause(true);});
    canvas.addEventListener('contextrestored',()=>{
      lost=false;previous=performance.now();if(!w)return;
      stage=G.makeStage(canvas,images,art,sky,w,config,score);
      sizer();paint(0,true);if(!paused)score.pause(false);
    });
  }
  async function loadArt(){
    // Book plates decode on demand. They should never cost the player a
    // full-resolution texture or an extra decode during the first jump.
    const pictures=Object.keys(contents.art).filter(name=>!name.startsWith('page-'));
    const meter=$('progress');
    meter.max=pictures.length;
    // Limit simultaneous decodes without waiting for a whole batch when
    // just one image is slow. A transient network failure gets one retry.
    async function worker(){
      while(pictures.length){
        const name=pictures.shift(),url=contents.art[name];
        const img=images[name]=new Image();
        img.src=url;
        try{await img.decode();}
        catch{
          img.src=url+'?retry';
          await img.decode();
          if(name==='overture.png')$('front').style.backgroundImage='url('+img.src+')';
          if(name==='wordmark.png')$('wordmark').src=img.src;
        }
        if(name==='farewell.png')$('farewell').src=img.src;
        // Pictures that first appear in the middle of a run are unpacked now.
        if(globalThis.createImageBitmap&&G.route?.unpack?.(name))images[name]=await createImageBitmap(img).catch(()=>img);
        meter.value++;
      }
    }
    await Promise.all(Array.from({length:8},worker));
    icon=G.buildDecor(images);
    score=G.makeScore(contents);
    book=G.createBook(contents,id=>id==='farewell'?images['farewell.png'].src:contents.art['page-'+id+'.png']);
    $('book').style.setProperty('--binding','url('+images['vellum.png'].src+')');
    $('bookSound').onclick=toggleMute;
    art=G.makePalette(images,config);sky=G.makeSky(images);G.route?.prime?.(images);
    try{if(query.has('mute')||(!qa&&localStorage.getItem('starfall.garden.muted')==='yes'))toggleMute();}catch{}
    document.body.classList.toggle('touch',matchMedia('(pointer:coarse)').matches);
    G.route?.ready?.(score,()=>quiet);bind();art.warm(G.createValley().land);
    title();
    if(qa)window.gardenTest={
      get world(){return w;},get stage(){return stage;},get hud(){return hud;},
      sky,art,images,score,config,launch,save,
      get lost(){return lost;},get error(){return stopped;},get paused(){return paused;},
      set manual(flag){manual=flag;previous=performance.now();},
      tick:(n=1,draw=true)=>{for(let i=0;i<n;i++)frame(step,draw&&i===n-1);},
      draw:(force=true)=>paint(step,force),pad:now=>pads?.(now)
    };
    requestAnimationFrame(animate);
  }
  loadArt().catch(e=>{console.error(e);loadingFailed();});
})(globalThis.Garden);
