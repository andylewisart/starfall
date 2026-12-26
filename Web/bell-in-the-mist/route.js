// What makes this chapter itself: its skies, its paintings, its music and the
// words on its cards. Depth contours are in the pixels of each 1672 × 941 sky.
(function(G){
  'use strict';
  const {sin,cos,PI,max,min,abs}=Math;
  const scene=(sun,start,end,...layers)=>({sun,start,end,planes:[[.02,'M0 0H1672V941H0Z'],...layers.map(([z,p])=>[z,p+'V941H0Z'])]});
  const route=G.route={slug:'bell-in-the-mist',title:'The Bell in the Mist',first:'spring',release:[23130,60]};
  route.sky={
    'sky-river':scene([325,222],0,5200,
      [.12,'M0 370L90 355 200 385 430 362 520 300 660 240 800 140 890 170 905 260 1010 230 1060 285 1200 280 1400 350 1570 305 1672 340'],
      [.26,'M0 425L130 425 190 465 500 455 560 430 605 450 1040 420 1080 380 1150 345 1210 375 1250 405 1370 380 1400 410 1672 370'],
      [.45,'M0 600Q150 590 260 625T600 600L760 555 900 580 1100 560 1350 560 1672 520'],
      [.66,'M0 690Q200 690 330 680L480 660 600 700 700 740 900 650 1100 640 1180 590 1300 610 1400 600 1500 565 1672 530'],
      [.95,'M0 860L300 830 400 870 560 830 640 790 780 780 820 790 1000 790 1110 745 1200 750 1380 705 1480 740 1560 690 1672 640']),
    'sky-breaking':scene([335,220],3900,10400,
      [.14,'M0 330L120 315 300 340 600 340 1000 340 1250 340 1400 320 1540 280 1672 320'],
      [.3,'M0 375H60L130 370 200 400 300 460 360 440 420 470 700 470 1000 450 1130 440 1230 470 1330 480 1420 420 1500 385 1560 420 1600 470 1672 480'],
      [.5,'M0 535L200 540 500 535 700 560 1000 560 1200 580 1400 570 1500 535 1672 510'],
      [.72,'M0 620L90 610 170 640 330 665 520 640 700 650 850 610 1000 650 1100 635 1200 610 1400 600 1672 560'],
      [.97,'M0 830L200 780 300 790 440 760 540 810 700 840 850 830 950 800 1100 760 1240 740 1320 680 1440 655 1520 670 1672 640']),
    'sky-roots':scene([425,240],10400,17400,
      [.12,'M0 240L150 180 250 240 330 300 500 315 640 250 780 290 900 200 1020 190 1200 170 1400 60 1672 0'],
      [.38,'M0 370L40 290 120 275 200 330 225 430 260 460 330 400 450 358 560 375 650 420 720 370 800 325 900 315 1000 240 1100 210 1200 210 1320 240 1400 220 1440 130 1560 85 1672 100'],
      [.6,'M0 610L250 595 450 620 700 610 800 625 1000 640 1180 650 1300 600 1500 620 1672 580'],
      [.8,'M0 730L200 690 340 675 460 720 520 760 700 740 850 735 900 760 1050 745 1200 750 1300 710 1400 690 1560 680 1672 690'],
      [.98,'M0 800L120 830 240 825 380 830 500 790 620 770 720 740 800 800 900 860 1100 860 1220 815 1320 845 1440 790 1560 760 1672 700']),
    'sky-mist':scene([1262,218],15800,21200,
      [.12,'M0 300L300 250 540 220 700 265 830 300 1000 330 1672 330'],
      [.26,'M0 100L140 90 300 190 300 280 420 360 560 380 640 340 740 370 900 330 1015 290 1100 330 1350 380 1450 320 1500 150 1560 300 1672 320'],
      [.5,'M0 500Q300 480 600 500T1200 500 1672 520'],
      [.74,'M0 650L120 650 240 625 340 650 480 700 600 710 800 720 1000 700 1150 690 1290 655 1400 660 1560 590 1672 580'],
      [.98,'M0 830L200 800 380 810 600 800 700 830 850 790 940 750 1040 735 1120 760 1240 800 1380 750 1520 740 1672 740']),
    'sky-sunset':scene([985,466],19800,31000,
      [.12,'M0 500L700 490 820 475 980 480 1150 430 1250 395 1350 330 1420 298 1500 340 1672 395'],
      [.3,'M0 560L200 570 330 560 400 575 600 560 780 565 1000 530 1180 510 1200 550 1300 560 1500 520 1640 480 1672 500'],
      [.48,'M0 690L110 690 180 625 210 650 330 590 400 570 460 600 620 620 860 590 1000 590 1200 560 1250 590 1400 560 1672 540'],
      [.68,'M0 760L120 750 200 780 320 750 420 750 640 650 780 680 800 730 900 700 1010 690 1130 650 1250 660 1400 620 1520 610 1672 570'],
      [.97,'M0 850L380 900 500 860 620 830 740 780 820 780 920 830 1060 820 1200 760 1380 760 1460 770 1560 730 1672 700']),
    'sky-night':scene([335,182],29000,38400,
      [.11,'M0 380L90 365 280 380 530 350 780 320 940 290 1040 280 1160 230 1240 210 1300 140 1363 108 1440 160 1560 220 1672 245'],
      [.28,'M0 400L480 420 700 400 850 390 1000 350 1250 260 1400 290 1600 270 1672 280'],
      [.44,'M0 470L110 455 200 510 240 510 310 560 600 560 1000 560 1400 560 1470 520 1560 530 1600 560 1672 500'],
      [.7,'M0 640L60 630 180 655 300 710 440 655 560 690 800 690 1000 680 1200 660 1400 690 1560 640 1672 610'],
      [.98,'M0 800L250 790 400 755 540 750 640 720 760 780 900 745 1040 760 1100 720 1190 800 1290 800 1400 800 1480 760 1672 740'])
  };
  const places=Object.keys(route.sky),changes=[[3900,1700],[10500,1300],[15900,1500],[19700,1700],[28600,4200]];
  route.weights=(s,x,smooth)=>{
    const m=Array(places.length).fill(0);let i=0;
    for(const [j,[lo,span]] of changes.entries()){
      if(x<lo)break;
      if(x<lo+span){m[j+1]=smooth((x-lo)/span);m[i]=1-m[j+1];return m;}
      i=j+1;
    }
    m[i]=1;return m;
  };
  // The light on her edge is the light in the sky behind her.
  const rims=[[255,220,174],[255,210,166],[255,206,168],[255,216,178],[255,160,116],[176,176,238]];
  route.rim=mix=>'#'+[0,1,2].map(i=>Math.round(mix.reduce((a,m,j)=>a+m*rims[j][i],0)).toString(16).padStart(2,'0')).join('');
  route.cave=()=>0;
  route.shade=mix=>mix[5]*.8+mix[4]*.22+mix[3]*.1;
  route.weather=(c,v,s,mix)=>{
    const {width:W,height:H}=v,t=s.t,dry=1-mix[5]-mix[3]*.7;
    // Dry leaves ride the wind until the snow takes over.
    c.save();c.globalCompositeOperation='source-over';
    if(dry>.05)for(let i=0;i<13;i++){
      const z=.45+.55*G.rand(i+5);
      const x=((G.rand(i+1)*W*1.2+t*(46+58*z)-v.x*z*.55)%(W*1.2)+W*1.2)%(W*1.2)-W*.1;
      const y=((G.rand(i+31)*H+t*(17+22*z)+34*sin(t*1.1+i*2)-v.y*z*.5)%H+H)%H;
      c.save();c.translate(x,y);c.rotate(sin(t*1.7+i)*1.2+i);c.scale(1,.35+.65*abs(cos(t*2.3+i*1.7)));
      c.globalAlpha=dry*(.4+.5*z);c.fillStyle=['#c98a3e','#a8662f','#dba65a','#b98bb0'][i%4];
      c.beginPath();c.moveTo(-9*z,0);c.quadraticCurveTo(0,-6*z,10*z,0);c.quadraticCurveTo(0,6*z,-9*z,0);c.fill();c.restore();
    }
    c.restore();
    const snow=mix[5]+max(0,mix[4]-.7)*.25;
    if(snow>.03)for(let i=0;i<84;i++){
      const p=G.rand(i+129),size=1.3+3.6*p*p,a=(G.rand(i+47)+(.04+.1*p)*t)%1;
      const x=((G.rand(i)*W-.16*v.x*p-54*a*p+30*cos(t*.64+i))%W+W)%W;
      pool(c,x,a*H,size*1.5,size*1.6,'#ecf6ff',snow*sin(a*PI)*(.55+.35*p));
    }
  };

  // Dry above the clouds. Green down in the mist, and everywhere next year.
  route.ledge=(p,images)=>{
    const dry={grass:'grass',timber:'timber',stone:'stone'}[p.type];
    if(dry)return p.w<=323?{images:{...images,'compact.png':images['dry-small.png']},atlas:'dry',kind:'grass'}:{images,atlas:'dry',kind:dry};
    const green={moss:'grass',wood:'timber',rock:'stone'}[p.type];
    return green?{images,atlas:'vale',kind:green}:null;
  };
  route.decorate=clip=>{
    const S='bell-stones',R='bell-rootkit',B='bell-bell',D='bell-scenery',P='dry-plants';
    clip('slab',S,[27,121,841,195],430,'stone',.5,.105);
    clip('tuft',S,[905,82,592,232],330,'stone',.5,.27);
    clip('plinth',S,[226,392,409,293],270,'stone',.5,.09);
    clip('cradle',S,[842,328,605,369],330,'stone',.505,.625);
    clip('violet-stone',S,[119,735,650,246],270,'stone',.5,.1);
    clip('chip',S,[984,765,353,174],240,'stone',.5,.13);
    clip('bud-wake',R,[599,2,310,509],120,'petals',.52,.985);
    clip('starflower',R,[1042,53,462,418],96,'petals',.5,.5);
    clip('bud-sleep',R,[97,70,328,440],130,'timber',.44,.985);
    clip('grip-green',R,[26,615,454,285],130,'petals',.5,.5);
    clip('grip-dry',R,[530,641,460,257],120,'timber',.5,.5);
    clip('snapped',R,[1031,666,484,198],150,'timber',.1,.46);
    clip('trunk','bell-tree',[6,12,611,1006],480,'timber',.5,.94);
    clip('branch','bell-tree',[632,327,950,417],440,'timber',.4925,.24);
    clip('pavilion',B,[7,9,516,983],420,'stone',.5,.655);
    clip('skybell',B,[591,19,301,457],190,'enamel',.475,.035);
    clip('channel',B,[948,369,577,304],460,'stone',.5,.985);
    clip('owlgate',B,[525,497,433,476],290,'timber',.5,.985);
    clip('deadtree',D,[8,11,492,484],420,'timber',.5,.965);
    clip('column',D,[577,26,374,458],250,'stone',.5,.98);
    clip('ruin',D,[1038,58,485,417],400,'stone',.5,.98);
    clip('urn',D,[1117,543,322,448],150,'stone',.5,.985);
    clip('sign',D,[105,544,327,455],160,'timber',.35,.985);
    clip('rail',D,[534,671,464,294],300,'stone',.5,.97);
    clip('orange',P,[566,60,384,418],250,'petals',.5,.985);
    clip('tank',P,[1106,78,344,392],180,'enamel',.45,.985);
    clip('dandelion',P,[80,506,354,474],150,'petals',.5,.97);
    clip('lavender',P,[544,604,426,364],180,'petals',.5,.975);
    clip('drydaisy',P,[1046,648,414,326],170,'petals',.5,.975);
    clip('snowtree','bell-snow',[8,8,492,484],420,'timber',.5,.965);
    clip('snowcolumn','bell-snow',[516,8,374,458],250,'stone',.5,.98);
    clip('snowarch','bell-snow',[906,8,485,417],400,'stone',.5,.98);
    clip('drytrail',R,[530,641,460,257],100,'timber',.5,.2);
  };
  route.decor=(sprite,put,images)=>{
    const g=canvas2d(170,170),back=g.createRadialGradient(70,55,8,85,85,95);
    back.addColorStop(0,'#c49bff');back.addColorStop(1,'#4a2a7c');
    g.beginPath();g.arc(85,85,84,0,2*PI);g.fillStyle=back;g.fill();g.clip();
    g.drawImage(images['expressive.png'],42+496*0,29+512,458,439,8,10,164,158);
    put('stone',g.canvas);
  };
  // E belongs to whoever can help right here. Pebble first, then Pip.
  route.power=w=>{
    const k=w.power();
    if(!k)return null;
    if(k==='pebble'){
      if(!w.loose().length&&!w.peb.on)return null;
      return {icon:'stone',label:w.peb.on?'Call Pebble back':'Ask Pebble to hold a stone'};
    }
    return {icon:k,label:w.s.fly?'Hold to rise':k==='water'?'Rise on water':k==='luck'?'Cloud jump':'Bounce or hold to float'};
  };

  // Out of sparks is only a problem when nothing is still reaching.
  route.spent=p=>p.id===2&&(p.z.wait.length||3 in p.z.lock)?'0 sparks':'Try Undo';

  // ---- Music and sound ---------------------------------------------------
  route.tracks={spring:.25,stones:.31,garden:.22,road:.25,hollow:.26,stair:.31,sky:.27,snow:.24};
  route.until={small:4100,watch:16900,dry:21300,twig:3000};
  // One song to a place, and nothing starts that will not have time to be heard.
  const songs=[[0,'spring'],[4240,'stones'],[9000,'garden'],[11230,'road'],[16880,'hollow'],[19620,'stair']];
  let song='',since=0;
  route.track=s=>{
    const far=s.x>36900||s.floor?.id==='snow'||s.fly&&s.x>32600;
    const want=s.visit?s.x>19700?'sky':s.x>10900?'road':'spring':far?'snow':s.fly||s.pip&&s.x>22700?'sky':
      songs.findLast(([x])=>s.x>=x)?.[1]||'spring';
    if(want==='stair'&&song&&song!=='stair'&&s.x>21000&&s.t>=since)return song;
    if(!song||s.t<since||s.visit||want==='sky'||want==='snow'||want!==song&&s.t-since>22){if(want!==song){song=want;since=s.t;}}
    return song;
  };
  // Let one song finish leaving before the next comes in.
  route.gentle=true;
  route.waterSound=s=>s.visit?.05+.09*G.smooth(1-abs(s.x-16480)/1300):s.y>740?.02:0;
  route.afterPuzzle=(room,waiting)=>waiting.filter(k=>!(room===0?(waiting.includes('vow')?['sky']:[]):room===1?['sit']:['stair']).includes(k));
  route.sound=(key,d,out)=>{
    const fx={
      grow:()=>{out('root-grow',.5);out('take-root',.24,1.1,.06);out('garden-bell',.17,1.5,.42);},
      grip:()=>{out('root-grow',.42,1.12);out('stone-thud',.2,1.4,.3);out('garden-bell',.2,1.26,.36);},
      crack:()=>out('root-crack',.34,.92+.18*G.rand(d.i+d.r.x),0,'crack'+d.i),
      strain:()=>{out('root-crack',.42,.72);out('root-crack',.34,.96,.24);out('root-crack',.46,1.12,.47);},
      snap:()=>d.big?(out('root-snap',.5,.8),out('stone-slide',.32,1,.12)):out('root-snap',.36,.94+.2*G.rand(d.i+3),0,'snap'+d.i),
      thud:()=>{out('stone-thud',.52);out('hum',.16,1,.05);},
      sit:()=>out('hum',.36),
      hum:()=>out('hum',.42,.9),
      leap:()=>out('flap',.2,1.3),
      release:()=>out('floating',.3,1.1),
      click:()=>out('owl-click',.4),
      boing:()=>out('bounce',.32,1,0,'bounce'),
      ring:()=>{out('garden-bell',.05+.26*d.near,.74);out('garden-bell',.02+.1*d.near,.37,.02,'toll');},
      fly:()=>{out('floating',.44);out('wings',.24,1,.3);},
      pop:()=>out('pop',.42,.9),
      sceneEnd:()=>{}
    }[key];
    if(!fx)return false;
    fx();return true;
  };

  // ---- Words on the cards -------------------------------------------------
  // When the last spark is gone and the puzzle is not solved, the ways on come
  // to the middle of the screen. Walking or jumping puts them away again.
  let card=null;
  route.hud=w=>{
    const el=document.getElementById('stuck'),{s}=w;if(!el)return;
    if(!w.stuck())card=null;
    else if(!card||card.p!==s.room||s.nudge>card.at)card={p:s.room,x:s.x,at:s.t,open:true};
    else if(abs(s.x-card.x)>44||!s.floor)card.open=false;
    const flag=!card?.open;if(el.hidden!==flag)el.hidden=flag;
  };
  route.restart='You’ll return to the dry river with an empty star bag. This replaces your adventure checkpoint.';
  route.powerName='Pebble or Pip';
  route.puzzleHelp='<p>Cast at a <b>sleeping root</b> to wake it. Pebble can make a <b>loose stone</b> heavy. In a puzzle you can undo, reset or ask for a hint whenever you like.</p>';
  route.visitText='<p>The river is running again. Bring <b>Pip, Lucky, Frost and Splash</b> and find a heart in each of three hidden gardens.</p>';
  route.visitButton='Visit the green gardens';
  route.endTitle='The bell is open!';
  route.endText='<p>Pip is free, and Pebble’s garden is holding on by itself. The roots will only last a few days.</p>';
  route.endNext='<p>Something on the white peak is holding back the river.</p>';
  // The map shows living roots, dry ones and the stones that drift between.
  route.map=(c,w,art,cam)=>{
    const {s}=w,seen=x=>w.land.some(p=>s.revealed[p.id]&&x>p.x-700&&x<p.end+700);
    c.lineCap='round';
    for(const r of w.roots){
      if(!seen(r.x+r.w/2)||r.grown==null&&!r.dry)continue;
      c.beginPath();
      for(let i=0;i<=16;i++){const x=r.x+r.w*i/16,y=w.curve(r,x);if(i)c.lineTo(x,y);else c.moveTo(x,y);}
      c.lineWidth=26;c.strokeStyle='#241a3f';c.stroke();
      c.lineWidth=17;c.strokeStyle=r.dry&&!s.visit?'#c9a06a':'#8ed468';c.stroke();
    }
    for(const p of w.stones)if(seen(p.mx))art.stamp(c,cam,['slab','tuft','plinth','cradle','violet-stone','chip'][p.art]||'slab',p.mx,p.y,p.w*1.05);
    // The bubble's path north, drawn short.
    if(s.revealed.snow)for(let i=0;i<9;i++){
      const u=(i+.5)/9,x=23440+u*(37200-23440-13070),y=200+u*300-240*4*u*(1-u);
      c.beginPath();c.arc(x,y,16,0,7);c.fillStyle='#f7b3ec55';c.fill();c.lineWidth=5;c.strokeStyle='#ffc9f3';c.stroke();
    }
  };
  route.fold=[23750,36820];
  // Phones keep only the pictures that arrive suddenly. Computers unpack them all.
  const small=globalThis.matchMedia?.('(pointer:coarse)').matches;
  route.unpack=name=>small?/^(night|sea-|bell-tree)/.test(name):!/^(overture|farewell|vellum|wordmark)/.test(name);
  // A graphics card builds each kind of brush the first time it is used, which
  // would show as a stumble. Use every kind once, out of sight, on the title.
  route.prime=images=>{
    const mk=()=>{const k=document.createElement('canvas');k.width=k.height=512;return k.getContext('2d');};
    const c=mk(),from=mk(),pic=images['ropes.png'],atlas=images['bell-stones.png'];
    from.fillStyle='#fff';from.arc(256,256,200,0,7);from.fill();
    for(const op of ['source-over','screen','multiply','lighter','source-atop','source-in','destination-in','destination-out','copy'])for(const alpha of [1,.6]){
      c.save();c.globalCompositeOperation=op;c.globalAlpha=alpha;
      const r=c.createRadialGradient(256,256,0,256,256,200),l=c.createLinearGradient(0,0,400,300);
      for(const g of [r,l]){g.addColorStop(0,'#ffe9a8');g.addColorStop(.5,'#b678ff88');g.addColorStop(1,'#b678ff00');}
      for(const f of ['#ffb548','#3a2a6cf2',r,l]){
        c.fillStyle=c.strokeStyle=f;c.fillRect(20,20,300,200);
        c.beginPath();c.ellipse(256,256,120,60,.4,0,7);c.fill();c.lineWidth=3;c.stroke();
        c.beginPath();c.moveTo(10,300);c.bezierCurveTo(90,500,300,90,500,320);c.lineCap='round';c.lineWidth=17;c.stroke();
      }
      for(const im of [pic,atlas,from.canvas])if(im){
        c.save();c.rotate(.13);c.scale(-.7,.7);c.drawImage(im,0,0,256,256,-400,40,300,300);c.restore();
        c.save();c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(500,90,300,500);c.lineTo(0,400);c.clip();c.drawImage(im,0,0,256,256,0,0,512,512);c.fillStyle=r;c.fillRect(0,0,512,512);c.restore();
      }
      c.restore();
    }
    from.drawImage(c.canvas,0,0,64,64);from.getImageData(0,0,1,1);
  };
  route.badges=['starflower','trunk','skybell'];
  route.icons=[['home',420,'sign',36],['bank2',430,'owlgate',42],['reach',240,'ruin',44],['rock',150,'happy',52],['r0',200,'column',34],
    ['n4',140,'deadtree',44],['camp',220,'urn',26],['top',220,'column',34],['crag',290,'skybell',34],['snow',420,'flake',40]];
  route.rooms=['rock','bal','foot'];
  route.how=(touch,pad)=>'<p>Dry roots don’t bend. They break. Wake sleeping roots with your star, ride the loose stones and follow Pip’s voice to the Sky Bell.</p>'+
    (touch?'<p>Tap a sleeping root to wake it. Tap a loose stone and Pebble will hold it down. Tap it again to call him back.</p>':
    '<p>Once Pebble joins, press '+(pad?'<kbd data-pad="B">B</kbd>':'<b>E</b>')+' to send him to the next loose stone. Press it again to call him back.</p>');
  route.more=w=>{
    const {s}=w;
    if(s.room)return s.room.b.goal+'.';
    if(s.visit)return 'Find three hearts. The pinwheel, the waterfall and the quiet pond each lead somewhere new.';
    if(s.complete)return 'Take a bubble ride to hunt for missed treasures.';
    if(s.fly)return 'Hold Jump to rise. Let go to sink.';
    if(s.open.garden==null)return s.x<4200?'Follow the voice across the dry river.':'Ride the loose stones and wake the roots.';
    if(!w.puzzles[0].done)return 'Help Pebble. Tie his garden down.';
    if(!w.puzzles[1].done)return 'Run the root road with Pebble. Don’t stop on a dry root!';
    if(!w.puzzles[2].done)return 'Pip’s voice is close. Find a way up to the bell.';
    return 'Fly north with Pip.';
  };
  route.cue=(w,step,coarse,speaking)=>{
    const {s}=w,{x,room:p}=s,pebble=coarse?'Pebble':'';
    const tap=text=>'<span>'+text+'</span>';
    if(s.fly)return s.t-s.fly.at<11?step('jump','Hold to rise',w.held.has('jump')||w.held.has('power'))+step('right','Speed up',w.held.has('right')):'';
    if(p){
      if(speaking)return '';
      if(p.id===0)return p.left?coarse?'Tap a sleeping root between two beds':step('cast',step.pad?'wake it':'wake nearest')+step.or('click a root','choose a root'):'';
      const i=p.index(),q=w.aim(),on=w.peb.on||w.peb.goal;
      const send=coarse?tap(on?'Tap Pebble’s stone to call him back':'Tap a loose stone for Pebble'):step('power',on?'call Pebble back':'send Pebble')+(on?'':step.or('click a stone'));
      if(q?.type==='edge'&&p.left)return (coarse?tap('Tap the root to wake it'):step('cast','wake the root'))+send;
      return i>=0||p.id===2||on?send:p.id===1?step('jump','Jump across'):'';
    }
    if(s.visit){
      for(const q of G.doors)if(abs(x-q.x)<376&&abs(s.y-q.y)<248&&s.open[q.key]==null&&s.team.includes(q.kind)){
        if(q.key==='tide'&&s.kind==='water'&&w.bySpring())return step('power','Lift the pond');
        if(s.kind!==q.kind)return q.hint;
        return step('cast',q.key==='wind'?'Turn the pinwheel':'Freeze the falls');
      }
      return x<900&&s.partner?step('swap',G.names[s.partner]):'';
    }
    if(s.complete)return '';
    if(x<900&&!s.saw.moved)return coarse?'<span>Tap ground to <em>run</em></span> · <span>Tap higher to <em>jump</em></span>':step('right','Run')+step('jump','Jump');
    const q=w.aim();
    if(q?.type==='bud'&&!q.why&&s.floor&&abs(q.x-x)<760)return coarse?tap('Tap the glowing root'):step('cast','Wake the root');
    if(q?.type==='bud'&&q.why&&s.floor?.kind==='stone')return speaking?'':'Hold on. Wait until the root glows.';
    if(q?.type==='foe'&&x<4300&&abs(q.x-x)<430)return step('cast','Shoo the bat');
    if(w.peb.with()&&w.loose().length){
      const on=w.peb.on||w.peb.goal;
      if(!on)return coarse?tap('Tap the violet stone for Pebble'):step('power','Send Pebble');
      if(s.floor===on)return coarse?tap('Tap the stone to call Pebble back'):step('power','Call Pebble back');
      return step('jump','Hop onto his stone');
    }
    if(s.thunder>0)return step('right','Race the wind!');
    return '';
  };
})(globalThis.Garden);
