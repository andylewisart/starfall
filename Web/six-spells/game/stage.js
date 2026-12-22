function crossingStage(c,art,world,settings,playEffect){
  const {s,layout:L,ship,stars}=world, W=1600,H=900;
  const {min,max,sin,cos,PI,abs,hypot}=Math;
  const sat=x=>min(1,max(0,x)),fract=x=>x-Math.floor(x);
  const bodies=canvas2d(360,306),rim=canvas2d(360,306);
  // Render small, articulated dragons above display resolution. Composite
  // the joined silhouette once before taking rim-light samples from it.
  const fine=canvas2d(720,612);
  const rig=makeActors(bodies,art),spells=makeActors(c,art);
  const terrain=canvas2d(W,H),rays=canvas2d(W,H);
  const banks=[makeSunBank(art,settings,-275,L.bank,881),makeSunBank(art,settings,L.east,L.terrace,1330)];
  const wind=world.wind,garden=makeRiverGarden(terrain,art,world,wind,c,settings);
  const fliers={fire:makeSkyDragon(art['blaze-rig.png'],'fire'),gold:makeSkyDragon(art['gold-rig.png'],'gold')};
  const firelight=makeBlazeLight(),bridge=makeSunBridge(c,art,world,settings);
  const gust=makeLuckyAir(c,wind,L);
  const river=crossingRiver(c,art,world,wind,settings),light=makeRays();
  const soap=makePipFloat(c,world,settings,()=>playEffect('pop',1.24));
  const optics=makeRiverOptics(c,art);
  const seed=world.puzzle?crossingPuzzle.paint(c,art,world,settings,soap,optics):null;
  const breaker=makeSplashBreaker(c,optics,world,settings,()=>playEffect('splash',1.12));
  const frost=makeFrostWave(c,art,optics,world,settings);
  const stone=makeSurface(art['pebble.png'],'pebble',364),backlit=makeSunlight(stone);
  const gem=seed?null:makeSurface(art['guardians.png'],'prism',282),glass=seed?null:makeGlass(art['guardians.png']);
  const skies={},tints={ice:'#affaff',water:'#4ee9ff',bubble:'#ffb7ee',luck:'#96ffbe',fire:'#ff8037',gold:'#ffe468'};
  // Exercise subpixel filtering while loading. Compiling it at the first
  // camera pan can stall the frame just as Lorelei reaches the bank.
  let X=.5,Y=0,place='',sky,cam,partnerX=s.x-141,partnerY=s.y-151,lastFace=1;
  let particles=[],glints=[],prismTime=-1,glowFrame=0,moon=false;
  function reset(){
    X=min(L.width-W,max(.5,s.x-585));Y=0;
    partnerX=s.x-141;partnerY=s.y-160;lastFace=s.face;
    particles.length=glints.length=0;prismTime=-1;soap.clear();breaker.clear();frost.reset();
  }
  function burst(x,y,tint,n,size=1){
    for(let i=0;i<n;i++){
      const angle=i*2.399+.6,velocity=(45+fract(i*.717)*234)*size;
      particles.push({x,y,dx:velocity*cos(angle),dy:velocity*sin(angle)-82*size,
        hue:i%3?tint:'#fffadc',size:(4+6*fract(i*.752))*size,life:.48+.49*fract(.347*i),age:0});
    }
  }
  function effect(key,item){
    const t=s.t,col=tints[s.kind];
    if(key==='begin'||key==='retry'){reset();return}
    if(key==='surf')breaker.start();
    if(key==='star')burst(item.x,item.y,'#ffcf53',16,.67);
    if(key==='swap')burst(partnerX,partnerY,col,19,.8);
    if(key==='boil')burst(item?.x??L.kettle,item?.base??L.bank-59,'#ff9833',14,.75);
    if(key==='puddle')burst(item.x,item.y,'#9deeff',22,.68);
    if(key==='reveal')burst(item?.x??L.west+19,item?.y??L.bank-156,'#ffdc4d',26,.86);
    if(key==='steam')burst(L.kettle,L.bank-87,'#ffe6c0',25,.85);
    if(key==='bubble')burst(s.x,s.y,col,21);
    if(key==='capture')burst(item.x,item.y,tints.bubble,23,.72);
    if(key==='undo')burst(s.x,s.y-84,'#a6fffa',16,.64);
    if(key==='plant')soap.burstCargo(L.prism,L.terrace-65,48);
    if(key==='burst')soap.burstCargo(item.x,item.y+(item.offset??54),item.radius||50);
    if(key==='lift'||key==='frost')burst(item?.x??(key==='lift'?s.x:L.west),item?.y??s.y,'#abffff',24);
    if(key==='splash'||key==='deck')burst(s.x,s.y,'#9bffff',19);
    if(key==='win'){
      burst(L.prism,L.terrace-142,'#ffca5f',62,1.67);
      burst(s.x,s.y-100,'#ffc466',23,1.3);
    }
    if(key==='land'||key==='jump'||key==='cloud')burst(s.x,s.y,col,7,.42);
  }
  function setPlace(){
    place=settings.place;
    moon=place==='valley'&&!!(seed?.night||seed?.cool);
    const edition=place==='valley'&&seed?.skyInfo;
    const pic=art[edition?seed.skyImage:moon?'lake.png':place==='sunset'?'sunwheel.png':'foothills.png'];
    sky=skies[place]??=prepareLandscape(edition||(moon?seed.night:landscapes[place]),pic);
    if(!glass)return;
    // Cache the distant environment for the crystal when changing skies.
    const e=canvas2d(1000,562,{willReadFrequently:true});
    e.drawImage(pic,0,0,1000,562);
    glass.setEnvironment(e.getImageData(0,0,1000,562),675,238,.415);
    prismTime=-1;
  }
  function camera(dt){
    const dest=max(0,min(L.width-W,world.puzzle?.pan?.()??s.x-540+max(0,s.vx-450)*.33));
    X+=(dest-X)*(1-Math.exp(-dt*7.5));
    X=min(L.width-W,max(0,s.x-1120,min(s.x-170,X)));
    const lift=sat((465-s.y)/225);
    const target=min(218,max(lift*91,293-s.y));
    Y+=((settings.depth?target:max(0,264-s.y))-Y)*(1-Math.exp(-dt*7));
    Y=max(Y,222-s.y);
    const tracked=X;
    if(settings.scout){
      const edge=settings.scout>0?L.width-W:0;
      X+=(edge-X)*abs(settings.scout);
    }
    const pan=settings.depth?.93-1.86*X/(L.width-W):0;
    cam=sky.project(W,H,pan,settings.depth?min(1,Y/94)-.13:0,settings.depth?'motion':'flat');
    cam.sunX+=X;cam.sunY-=Y;
    return tracked;
  }
  // Return the light to the actual opening in the Sunwheel, or to the
  // headwater pool in the valley. Both anchors share the scenery's depth.
  function returnLight(t){
    if(s.finish<0)return;
    const age=t-s.finish-(seed ? .94 : 0),evening=place==='sunset';
    if(age<0)return;
    const z=evening?.39:.36;
    const x=cam.x+cam.scale*(evening?1492:1217)+cam.dx*z;
    const y=cam.y+cam.scale*(evening?117:255)+cam.dy*z;
    const u=sat((age-.04)*1.29),pulse=Math.exp(-((age-.93)**2)/.13);
    c.save();c.globalCompositeOperation='screen';
    if(age<1.34){
      const ox=L.prism-X,oy=L.terrace+Y-161;
      for(let j=0;j<33;j++){
        const f=(age-.008*j)*1.29;
        if(f<0||f>1)continue;
        const spread=sin(PI*f),angle=2.4*j+f*7;
        const px=ox+(x-ox)*f+spread*(24*cos(angle)-61),py=oy+(y-oy)*f+spread*(14*sin(angle)-48);
        const strength=1-j/36;
        pool(c,px,py,14+22*strength,9+15*strength,j%2?'#ffca5f':'#8beaff',.27*strength);
        if(j%3===0)twinkle(c,px,py,6+10*strength,angle,'#fffbde',strength);
      }
    }
    const gold=evening?'#ffac42':'#5bebff';
    pool(c,x,y,146+76*pulse,104+49*pulse,gold,.21*u+.44*pulse);
    pool(c,x,y,69+30*pulse,57+26*pulse,'#ffeca2',.36*u+.45*pulse);
    twinkle(c,x,y,63*pulse+35*u,.18*t,'#ffffea',u);
    c.restore();
  }
  function drawSky(){
    const t=s.t;
    if(place==='valley'&&seed?.skyPaint){seed.skyPaint(sky,cam,t,X,Y);return}
    if(moon){seed.paintLake(sky,cam,t,X,Y);return}
    sky.draw(c,cam,g=>skyFlight(g,t,place));
    animateLandscape(c,cam,place,t);
    if(settings.light){
      c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.24*settings.warm;
      c.fillStyle='#ffa857';c.fillRect(0,0,W,H);c.restore();
      atmosphere(c,W,H,t,cam.sunX-X,cam.sunY+Y,.92*settings.warm,true);
    }
    returnLight(t);
    river.water(X,Y,cam.sunX-X,t,place==='sunset');
  }
  function platforms(){
    terrain.clearRect(0,0,W,H);
    terrain.save();terrain.translate(-X,Y);
    for(const drawBank of banks)drawBank(terrain,cam,X);
    garden.draw(X,cam);
    if(settings.light){
      terrain.save();terrain.globalCompositeOperation='source-atop';
      const y=s.x<L.west?L.bank:L.terrace;
      pool(terrain,s.x,y,130,56,tints[s.kind],.22*sat(1-abs(y-s.y)/118));
      terrain.restore();
    }
    terrain.restore();
    if(moon&&settings.light)seed.shade(terrain,X,Y);
    if(settings.light)firelight.shade(terrain,X,-Y);
    c.drawImage(terrain.canvas,X,-Y);
  }
  function objective(){
    if(seed?.noStatue)return;
    const x=L.prism,y=L.terrace,t=s.t;
    if(x-X>W+144)return;
    const complete=s.finish>=0;
    const lit=complete?1:.13+.13*sat(1-abs(s.x-x)/700);
    const p=3313,alt=195+1.55*sin(t*3.54)+(complete?6*max(0,sin((t-s.finish)*7))*max(0,1-(t-s.finish)/2):0);
    const pw=alt*stone.w/stone.h;
    const dx=cam.sunX-p,dy=y-alt*.5-cam.sunY;
    pool(c,p,y,110,13,'#2b1026',.87);
    if(settings.light){
      backlit.shade(dx,dy,settings.rim,.82+.18*settings.warm);
      backlit.cast(c,p,y,pw,alt,cam.sunX,cam.sunY);
      backlit.draw(c,p-pw*.5,y-alt*stone.info.base,pw,alt);
    }else{
      stone.illuminate(-.75,.61,[1.2,.84,.58],false);
      c.drawImage(stone.shaped,p-pw*.5,y-alt*stone.info.base,pw,alt);
    }
    if(seed)return;
    const height=232,w=height*320/511,cy=y-height*.472;
    const lx=(cam.sunX-x)/height,ly=(cam.sunY-cy)/height;
    pool(c,x,y,118,14,'#241234',.77);
    if(settings.light){
      c.save();c.globalCompositeOperation='screen';
      pool(c,x,cy-27,182,213,'#c19afb',.24+.64*lit);
      pool(c,x,y,205,22,'#ffd682',.23+.67*lit);c.restore();
      // At game size a capped update rate is enough for the faceted glass.
      if(prismTime<0||t-prismTime>.083||complete&&t-s.finish<.12){
        const f=Math.max(1,hypot(lx,ly));
        gem.illuminate(lx/f,-ly/f,[1.37,1,.78],true);
        glowFrame=glass.shade(lx/f+.25*sin(t*.72),ly/f,.85,.8);
        prismTime=t;
      }
      c.drawImage(gem.shaped,x-w/2,cy-height/2,w,height);
      c.save();c.globalAlpha=complete?1:.83;
      c.drawImage(glowFrame,x-w/2,cy-height/2,w,height);c.restore();
      // The incoming shaft travels behind the garden. Leave transmitted
      // light on the deck and the split at the prism in the foreground.
      rays.clearRect(0,0,W,H);
      rays.save();rays.translate(-X,Y);
      light(rays,x,cy,height,cam.sunX,cam.sunY,.85,.8,t,y,complete?.99:.23);
      rays.restore();rays.save();
      rays.globalCompositeOperation='destination-out';rays.globalAlpha=.9;
      const cut=Math.max(0,min(H,y+Y-17));
      rays.drawImage(terrain.canvas,0,0,W,cut,0,0,W,cut);
      // The dispersed colours reach Pebble's scales without clipping the
      // highlights on his face or washing out the expression underneath.
      rays.globalAlpha=.56;
      rays.drawImage(art['pebble.png'],...stone.info.rect,p-pw*.5-X,y-alt*stone.info.base+Y,pw,alt);
      rays.restore();
      c.save();c.globalCompositeOperation='screen';
      c.drawImage(rays.canvas,X,-Y);c.restore();
    }else c.drawImage(art['guardians.png'],1114,465,320,511,x-w/2,cy-height/2,w,height);
    twinkle(c,x+1,cy-height*.455,18+8*sin(t*2.3),.11*t,'#f0fcff',.93);
    if(complete){
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<18;i++){
        const q=fract(t*.31+i*.618);
        twinkle(c,x+sin(i*3.5+q*2)*(69+q*108),y-56-272*q,12*sin(PI*q),i+t*.36,i%3?'#ffe995':'#a7fffd',.92*sin(PI*q));
      }
      pool(c,x,cy-47,247,252,'#ffe586',.48*Math.exp(-(t-s.finish)*1.7));
      c.restore();
    }
  }
  function paintStars(){
    const pic=art['charms.png'];
    for(const [i,star] of stars.entries()){
      if(star.got||star.x-X<-56||star.x-X>W+56)continue;
      const x=star.x,y=star.y+sin(i*2+s.t*2.64)*4;
      pool(c,x,y,40,41,'#923712',.65);
      c.save();c.globalCompositeOperation='screen';
      pool(c,x,y,52,52,'#ffe37c',.53);c.restore();
      c.drawImage(pic,939,939,311,311,x-25,y-25,50,50);
      twinkle(c,x+5,y-10,15,.23*s.t,'#fff9b4',max(0,cos(i*1.67+s.t*2))**8);
    }
  }
  // Relight the exact animated silhouette. One short offset reveals the
  // fine edge of a wing, a longer one warms hair and fabric toward the sun.
  function litRig(x,y,paint,scale,tone,reflect,detail=false){
    const width=bodies.canvas.width,height=bodies.canvas.height;
    const layer=detail?fine:bodies;
    // Account for fractional camera movement before downsampling to avoid
    // resampling the same curved edge again when compositing onto the world.
    const px=detail?Math.round(x-X)+X:x,py=detail?Math.round(y+Y)-Y:y;
    layer.clearRect(0,0,layer.canvas.width,layer.canvas.height);layer.save();
    if(detail){layer.scale(2,2);layer.imageSmoothingQuality='high'}
    layer.translate(180+x-px,206+y-py);layer.scale(scale,scale);paint(layer);layer.restore();
    if(detail){
      bodies.save();bodies.globalCompositeOperation='copy';
      bodies.drawImage(layer.canvas,0,0,width,height);bodies.restore();
    }
    x=px;y=py;
    if(settings.light)firelight.shade(bodies,x-180,y-206,true);
    const pic=bodies.canvas;
    if(reflect)reflect(pic,x,y);
    c.drawImage(pic,x-180,y-206);
    if(!settings.light)return;
    const vx=x-cam.sunX,vy=y-78-cam.sunY,dist=hypot(vx,vy)||1;
    const ux=vx/dist,uy=vy/dist;
    function edge(dx,dy,colour,a){
      rim.globalCompositeOperation='copy';rim.drawImage(pic,0,0);
      rim.globalCompositeOperation='source-in';rim.fillStyle=colour;rim.fillRect(0,0,width,height);
      rim.globalCompositeOperation='destination-out';rim.drawImage(pic,dx,dy);
      c.globalAlpha=sat(a);c.drawImage(rim.canvas,x-180,y-206);
    }
    c.save();c.globalCompositeOperation='screen';
    edge(ux*7,uy*7,moon?'#929cff':'#ff8942',settings.rim*.45);
    edge(ux*2.7,uy*2.7,moon?'#a5fff7':'#ffe18b',settings.rim*.93);
    edge(0,-2.2,tone,.37);
    c.globalAlpha=1;
    pool(c,x-ux*54,y-73-uy*46,95,99,moon?'#88beff':'#ffb643',settings.warm*.2);
    c.restore();
  }
  function pose(dt,tracked){
    const k=s.kind,t=s.t,face=s.face;
    const deck=s.floor==='boat',aerial=!s.floor&&!s.surf;
    const distance=k==='luck'?169:k==='fire'?153:k==='gold'?164:134;
    const tx=s.x-distance*face;
    partnerX+=(tx-partnerX)*(1-Math.exp(-dt*10.7));
    const margin=fliers[k]?123:k==='luck'?132:100;
    partnerX=max(tracked+margin,min(tracked+W-margin,partnerX));
    const headroom=fliers[k]?sat(1-abs(partnerX-s.x)/135)*87:0;
    const ty=s.y-(world.puzzle?.wingHeight?.()??(deck?180:aerial?121:fliers[k]?177:154))+sin(t*3.46)*11-headroom;
    partnerY+=(ty-partnerY)*(1-Math.exp(-dt*9.4));
    partnerY=max(103-Y,partnerY);
    if(face!==lastFace&&abs(partnerX-s.x)<70)partnerY-=dt*208;
    lastFace=face;
    const v=sat((t-s.swap)*6),swap=.57+.43*(1-(1-v)**3);
    const p={x:0,y:0,face,type:k,friend:true,wandKind:k,t,
      run:s.floor?sat(abs(s.vx)/439):s.surf?.59:0,turn:s.turn,stride:s.stride,
      slip:s.skating||s.surf?1:0,skating:s.skating,slope:s.floor==='ice'?world.slope(s.x):0,
      air:aerial?1:0,lift:min(1,max(-1,-s.vy/760)),float:s.floating?1:0,
      dash:s.surf?.49:0,wand:s.wand,aim:s.aim,cheer:s.done?1:0,
      pipX:partnerX-s.x,pipY:partnerY-s.y};
    if(s.foot){
      const surface=world.field.at(s.foot);
      if(surface)p.slope=world.field.slope(surface,s.x);
    }
    if(s.floor==='beam')p.slope=Math.atan((world.sunlight(s.x+1)-world.sunlight(s.x-1))*.5);
    if(s.surf){
      const drop=sat((s.x-1110)/161);
      p.crouch=.16+.17*drop+.05*sin(8*t);
      p.lean=-1.06+.47*drop;
      p.dash=.08+.095*drop;p.run=.9;
      p.stride=7*t;p.slope=.12*sin((s.x-1040)*.008);
    }
    return {p,swap};
  }
  function firePass(p){
    const {shot,t,face,kind}=s,isHot=world.hot();
    const heat=isHot?sat((t-s.heatAt)*5.5):0;
    const stove=isHot?{x:L.kettle,y:L.bank-56,power:heat}:null;
    let stream;
    if(shot?.kind==='fire'&&kind==='fire'&&t<s.fireUntil+.31){
      const hand=rig.wandTip(p);
      const x=s.x+hand.x*1.09,y=s.y+hand.y*1.09;
      // As the wand passes the kettle, the flame rolls over its mouth and
      // reaches out into the open air instead of jumping to full length.
      const u=shot.target&&face===shot.face&&s.floor==='west'?sat(((L.kettle-x)*face+20)/76):0;
      const contact=u*u*(3-2*u);
      const tx=x+288*face*(1-contact)+(L.kettle-x)*contact;
      const ty=y-15+(shot.ty-y+15)*contact;
      stream={x,y,tx,ty,face,impact:contact,power:1-sat((t-s.fireUntil)/.31)**2,age:t-shot.t};
      if(s.free&&shot.material&&face===shot.face&&Math.hypot(shot.tx-x,shot.ty-y)<(seed?1100:740)){
        stream.tx=shot.tx;stream.ty=shot.ty;stream.aimed=true;stream.impact=1;
      }
    }
    firelight.begin(t,stream,stove);
    return heat;
  }
  function players({p,swap}){
    const {face,t,kind:k}=s,color=tints[k];
    const onLight=s.floor==='light'||s.floor==='beam';
    if(s.surf)pool(c,s.x,s.y,43,6,'#175267',.57);
    if(s.floor){
      const dir=(s.x-cam.sunX)/max(180,abs(s.x-cam.sunX)+s.y-cam.sunY);
      c.save();c.translate(s.x,s.y+1);c.rotate(p.slope);
      if(onLight){
        // The rainbow is a light source. Keep a small contact shadow and
        // let the bright rim wrap around the soles of Lorelei's boots.
        c.globalCompositeOperation='screen';
        pool(c,0,-1,82,28,'#ffb339',.84);pool(c,0,-2,53,7,'#fff5c4',.97);
        c.globalCompositeOperation='source-over';pool(c,0,-1,30,4,'#851755',.48);
      }else{
        pool(c,dir*46,0,89,11,'#28163a',.67);pool(c,0,-1,43,6,'#1e102b',.96);
      }
      c.restore();
    }
    const floatPose=soap.draw(cam),heroY=s.y-(floatPose?.boost||0);
    if(floatPose){
      const seated=floatPose.balance;
      p.float=seated;p.air=1-seated;
      p.crouch=seated*(.16+.06*sin(t*5.2));
      p.lean=seated*(.28+.14*cos(t*4.5));
    }
    litRig(partnerX,partnerY,g=>{
      if(k==='luck')drawLucky(g,art['lucky-rig.png'],0,0,255,face,t);
      else if(fliers[k])fliers[k].draw(g,0,0,k==='fire'?231:248,face,t,{
        spell:s.wand,run:p.run,lift:p.lift,castAge:s.shot?.kind===k?t-s.shot.t:-1});
      else rig.dragon({dx:0,dy:0,type:k,t,dface:face,joy:.55,flap:t*9.6,blow:s.wand});
    },swap*(k==='luck'?1:1.05),color,null,k==='luck'||!!fliers[k]);
    litRig(s.x,heroY,g=>rig.hero(p),1.09,color,s.floor==='ice'||s.floor==='shelf'?frost.reflect:null);
    const hand=rig.wandTip(p);
    c.save();c.globalCompositeOperation='screen';
    if(onLight)pool(c,s.x,heroY,46,23,'#ffd67a',.55);
    pool(c,s.x+hand.x*1.09,heroY+hand.y*1.09,46,46,color,.32+.48*s.wand);c.restore();
    if(s.team[0]==='fire'){
      firelight.draw(c);
      bridge.goldCast({x:s.x+hand.x*1.09,y:heroY+hand.y*1.09});
    }
    if(s.shot&&s.shot.kind!=='luck'&&!fliers[s.shot.kind]){
      const shot=s.shot,age=s.t-shot.t,u=sat(age/.18);
      const px=shot.x+shot.face*70,py=shot.y-92;
      const bx=px+(shot.tx-px)*u,by=py+(shot.ty-py)*u-32*sin(PI*u);
      if(u<1)spells.bolt(bx,by,shot.kind,Math.atan2(shot.ty-py-92*cos(PI*u),shot.tx-px),s.t);
      else spells.impact(shot.tx,shot.ty,shot.kind,(age-.18)/.32,s.t);
    }
    if(s.wet>0)river.spray(s.x,L.water,140,69,t,30);
  }
  function particlesOver(dt){
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];
      if((p.age+=dt)>p.life){particles.splice(i,1);continue}
      p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=dt*305;
      const k=sat(1-p.age/p.life);twinkle(c,p.x,p.y,p.size*k,p.age*2,p.hue,k);
    }
    if(s.launched&&!s.burst&&s.t-s.launchAt<.81||s.surf||s.skating&&abs(s.vx)>250||s.skateCarry){
      if(glints.length<14)glints.push({x:s.x-13*s.face,y:s.y,age:0,c:s.skateCarry?tints.ice:tints[s.kind]});
    }
    for(let i=glints.length-1;i>=0;i--){
      const g=glints[i];g.age+=dt;
      if(g.age>.18){glints.splice(i,1);continue}
      pool(c,g.x,g.y+20*g.age,43,10,g.c,.32*(1-g.age/.18));
    }
  }
  function aiming(){
    const point=settings.aim;
    if(!s.free||s.wand>.1||s.miss||!point||seed?.ownAim)return;
    const aim=world.aim({x:point.x+X,y:point.y-Y});
    if(!aim)return;
    const {x,y}=aim,a=sin(s.t*4),tone=tints[s.kind];
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y,51,28,tone,.44);
    c.strokeStyle='#fff1c1';c.lineWidth=2.25;c.globalAlpha=.86;
    c.beginPath();c.ellipse(x,y,22+a*4,aim.material==='mist'?19+a*4:7+a,0,0,PI*2);c.stroke();
    twinkle(c,x,y,9+a*3,s.t*.55,tone,.96);
    c.restore();
  }
  function draw(dt){
    if(settings.place!==place)setPlace();
    const tracked=camera(dt);
    const actors=pose(dt,tracked),heat=firePass(actors.p);
    drawSky();
    c.save();c.translate(-X,Y);
    if(X<1410&&s.team[0]==='ice')frost.draw(cam);
    if(s.free)frost.placed(cam,X,W);
    if(settings.light)firelight.water(c,L.water);
    if(!world.puzzle?.noBoat)river.ferry(cam,X);
    if(s.route==='sun')bridge.arch(X,cam);
    breaker.draw(cam);
    seed?.back?.(cam,X);
    platforms();gust(X);garden.scatter(X);objective();
    if(s.team[0]==='fire'){
      if(s.free)bridge.materials(X,cam,frost);
      else bridge.stove(X,heat,cam);
      firelight.distort(c);
      firelight.stove(c);
    }
    seed?.draw(cam,X);
    paintStars();players(actors);breaker.sprayOver();particlesOver(dt);aiming();
    seed?.over?.(cam,X,Y);
    c.restore();
    foregroundLife(c,W,H,s.t,place,.54);
    if(s.miss)pool(c,s.x-X,797,1160,724,'#c5fffe',.74*sin(PI*sat(s.miss/.50)));
    X=tracked;
  }
  // Exercise the heat lens while the loading screen is still up. A first
  // cast otherwise pays for the graphics driver to prepare the filters
  // while the ice samples the scene for its next reflection.
  function warm(){
    firelight.begin(0,{x:258,y:460,tx:530,ty:521,face:1,impact:1,power:1,age:.45},null);
    firelight.water(c,L.water);
    firelight.distort(c);
    firelight.shade(bodies,160,270,true);
    firelight.draw(c);
    firelight.begin(0,null,null);
  }
  warm();
  return {draw,effect,reset,fliers,unproject:(x,y)=>({x:x+X,y:y-Y})};
}
