(()=>{
  const $=s=>document.querySelector(s), ids=['pixel','paint','cave'], modes=[...document.querySelectorAll('[data-mode]')];
  let render={}, mode='paint',t=0,playing=true,manual=false,waiting=0,idle=0,rate=1,glow=1;
  let last=0, follow=false,yaw=0, pitch=.088, zoom=1, dirty=true, pan=null;
  const captions={pixel:'640 × 360 pixels · Animated sprites',paint:'Jointed characters · Layered scenery',cave:'Real-time 3D · Drag the scene to orbit'};
  const status=$('#status'), play=$('#play'), jump=$('#manual'), seek=$('#time'), view=$('#view');
  function note(msg){status.hidden=!msg;status.textContent=msg}
  function controls(){
    const active=playing&&!waiting;
    play.title=waiting?'Jump · Space':'Play or pause · Space';
    play.setAttribute('aria-label',waiting?'Jump':active?'Pause':'Play');
    $('#play path').setAttribute('d',active?'M6 5h4v14H6zM14 5h4v14h-4z':'M6 4L20 12L6 20Z');
    $('#auto').hidden=!manual;
    jump.querySelector('span').textContent=!manual?'Play jumps':waiting===2?'Bounce!':waiting===1?'Jump!':t>=5.08?'Play again':'In the air';
    jump.disabled=manual&&!waiting&&t<5.08;
    jump.classList.toggle('waiting',!!waiting);
    note(waiting===1?'Jump onto the bubble!':waiting===2?'Bounce to the stars!':manual&&t>=5.32?'All three stars!':'');
    view.hidden=false;
    view.title=mode==='cave'?'Toggle close chase camera · C. Drag the 3D view to orbit.':'Toggle a closer view of both characters · C';
    $('#caption').textContent=captions[mode];
    view.querySelector('span').textContent=follow||mode==='cave'&&(yaw!==0||pitch!==.088)?'Wide view':'Follow camera';
    $('#glow').setAttribute('aria-pressed',!!glow);
    for(let b of modes)b.setAttribute('aria-pressed',b.dataset.mode===mode);
    for(let id of ids)$('#'+id).hidden=id!==mode;
    dirty=true;
  }
  function select(id){
    if(!render[id]){note('3D needs WebGL in this browser. Try Chrome or Edge.');return}
    mode=id;controls();
  }
  function home(){follow=false;yaw=0;zoom=1;pitch=.088}
  function angle(){
    if(follow||mode==='cave'&&(yaw!==0||pitch!==.088))home();
    else {follow=true;yaw=.52;pitch=.165;zoom=1.66}
    controls();
  }
  function toggle(){
    if(waiting)return doJump();
    if(manual&&t>=6.62)return ready();
    if(t>=6.8)t=0;
    playing=!playing;controls();
  }
  function ready(){
    manual=true;waiting=1;t=2.46;idle=0;playing=true;controls();
  }
  function doJump(){
    if(!manual||t>=5.08)return ready();
    if(waiting){waiting=0;playing=true;controls()}
  }
  function scrub(seconds){
    manual=false;waiting=0;idle=0;playing=false;
    t=Math.max(0,Math.min(6.8,seconds));controls();
  }
  function setGlow(){glow=1-glow;controls()}
  function replay(){if(manual)return ready();playing=true;t=0;controls()}
  function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>note('Use your browser’s full screen command.'))}
  modes.forEach(b=>b.onclick=()=>select(b.dataset.mode));
  play.onclick=toggle;$('#replay').onclick=replay;
  $('#full').onclick=fullscreen;$('#glow').onclick=setGlow;view.onclick=angle;
  jump.onclick=doJump;
  $('#auto').onclick=()=>{manual=false;waiting=0;idle=0;replay()};
  $('#speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;$('#speed').textContent=rate+'×'};
  seek.oninput=()=>scrub(seek.valueAsNumber/1000);
  const stage=$('.stage');
  for(let id of ids){
    const canvas=$('#'+id);
    canvas.onpointerdown=e=>{
      if(waiting){doJump();return}
      if(mode!=='cave')return;
      canvas.setPointerCapture(e.pointerId);
      pan={x:e.clientX,y:e.clientY,yaw,pitch};
    };
    canvas.onpointermove=e=>{
      if(!pan)return;
      yaw=Math.max(-.40,Math.min(.82,pan.yaw+(pan.x-e.clientX)/stage.clientWidth*2.12));
      pitch=Math.max(.018,Math.min(.41,pan.pitch+(e.clientY-pan.y)/stage.clientWidth));
      controls();
    };
    canvas.onlostpointercapture=()=>{pan=null};
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    let k=e.key.toLowerCase();
    if(e.repeat&&!k.startsWith('arrow'))return;
    if(['1','2','3'].includes(k))select(ids[+k-1]);
    else if(k===' ')waiting||manual&&t>=6.62?doJump():toggle();
    else if(k==='arrowleft'||k==='arrowright')scrub(t+(k==='arrowleft'?-1:1)/30);
    else if(k==='c')angle();
    else if(k==='l')setGlow();
    else if(k==='j'||k==='arrowup')doJump();
    else if(k==='r')replay();
    else if(k==='f')fullscreen();
    else return;
    e.preventDefault();
  });
  function draw(){
    let s=motion(t);s.glow=glow;
    if(manual){
      if(t<2.65){s.run=0;s.y=Math.max(s.y,535-(t>2.55?720*(t-2.55):0))}
      s.flap+=idle*13.5;
      if(waiting){
        s.dy+=9*Math.sin(3.2*idle);s.dx+=4*Math.sin(4*idle);
        s.crouch+=.053*Math.sin(idle*5);
        if(waiting===2){s.by+=4*Math.sin(idle*4);s.y=s.by-s.br/s.bs}
      }
    }
    const z=follow?zoom-.39*s.landingView:zoom;
    render[mode](s,yaw,z,pitch);
    if(mode!=='cave'){
      // Crop both drawings around the same travelling midpoint as the follow camera.
      const dx=mode==='paint'?(s.x-592)*.062:0;
      const off=(v,span)=>100*(.5-Math.max(.5/z,Math.min(1-.5/z,v/span)))*z;
      const u=off((s.x+s.dx)*.5-dx,1280), v=off((s.y-95+s.dy)*.5+93*s.landingView,720);
      $('#'+mode).style.transform=follow?'translate('+u+'%,'+v+'%) scale('+z+')':'';
    }
    $('#veil').style.opacity=manual||!playing?0:Math.max(0,1-t/.16,(t-6.59)/.21);
    seek.value=Math.round(t*1000);seek.style.setProperty('--at',t/6.8*100+'%');
    $('time').textContent=t.toFixed(2)+' / 6.80';
    dirty=false;
  }
  function animate(now){
    const dt=Math.min(.07,(now-last)*.001)*rate;last=now;
    if(playing){
      if(waiting)idle+=dt;
      else{
        const prev=t;t+=dt;
        if(manual){
          if(prev<3.58&&t>=3.58){t=3.58;waiting=2;controls()}
          if((prev<5.09&&t>=5.09)||(prev<5.32&&t>=5.32))controls();
          if(t>=6.62){t=6.62;playing=false;controls()}
        }else if(t>=6.8)t-=6.8;
      }
    }
    if(playing||dirty)draw();
    requestAnimationFrame(animate);
  }
  async function init(){
    await Promise.all([window.loadPaintCast?.(),window.loadPixel?.(),window.loadCave?.().catch(error=>console.warn('3D textures unavailable',error))]);
    render.paint=await makePaint($('#paint'));
    render.pixel=makePixel($('#pixel'));
    try{render.cave=makeCave($('#cave'));render.cave({...motion(.1),glow:1})}catch(e){console.error(e);render.cave=null}
    controls();last=performance.now();requestAnimationFrame(animate);
    window.stageReady=true;
  }
  init().catch(e=>{note('The artwork could not load. Open the complete Bubblebound file.');console.error(e)});
})();
