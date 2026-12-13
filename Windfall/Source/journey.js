// Distances are in stage pixels. y increases downwards, and the player's
// position is the point between the soles of her boots.
(()=>{
  const {min,max,sign,abs,sin,cos,PI}=Math;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v));
  const toward=(v,to,delta)=>v+clamp(to-v,-delta,delta);
  const mix=(a,b,f)=>a+(b-a)*f;
  // One connected coordinate space. The old mill has two ways down.
  // The east side of the flooded hall winds all the way up to the bridge.
  const platforms=[
    [696,1510,1064],[215,1710,370],[24,1910,360],[444,2090,424],
    [110,2260,230],[610,2370,540],[1300,2520,485],[1930,2430,386],
    [2460,2600,1050],[3700,2350,330],[4140,2120,350],[3800,1850,260],
    [3330,1590,300],[2995,1330,290],[2520,1100,320],
    [790,1225,408],[1340,970,405],[1900,734,427],[2480,585,604],
    [3260,667,366],[3790,490,375],[4310,530,885],
    // Sunspire: run-up, boots, high return gate.
    [6020,2460,690],[7910,1910,500],[7080,990,470],
    // Frost's hall, lake and lip, rest island, east gate.
    [10020,2160,1400],[11420,2160,1330],[13400,2130,660],[14440,1990,610],
    // The frozen waterfall leads from the flooded hall to the East Spire.
    [3505,2195,378],[3450,2040,330],[3490,1885,296],[3370,1735,366],
    [12390,1280,530], // Sky Crown perch
    // Tideheart shore, water lift, channel, flags and sun bell.
    [16020,2260,1080],[16200,2010,1200],[17400,2010,880],[18280,2010,560],[19240,1880,940]
  ].map(([x,y,w],i)=>({x,y,w,kind:'island',i}));
  const walls=[
    [696,1510,204,635,'silver'],[2000,2430,210,670,'silver'],[4200,2120,200,980,'gold'],
    [5830,860,214,2230,'silver'],[6460,2460,250,655,'plain'],
    [7910,1910,272,1200,'plain'],[8410,-165,258,3270,'gold'],
    [6870,-165,210,1155,'silver']
  ].map(([x,y,w,h,kind])=>({x,y,w,h,kind}));
  const rampY=x=>2160-170*clamp((x-12420)/330)**2;
  const level={width:5240,water:2930,platforms,walls,goalX:4640,goalY:530,bootsX:8120,rampY};
  const bridges=[5,6,7].map(i=>{
    const a=platforms[i],b=platforms[i+1],x=a.x+a.w;
    return {x,y:a.y,w:b.x-x,endY:b.y,kind:'storm',i:40+i};
  });
  const surface=(p,x)=>p.i===26?rampY(x):p.kind==='storm'?mix(p.y,p.endY,clamp((x-p.x)/p.w)):p.y;
  const highestCameraY=-105;
  const colors={bubble:'#ff9cdb',ice:'#b0caff',water:'#51f9e3'};
  const types=Object.keys(colors);
  function collectables(){
    // The glints trace the west staircase and the high crossing. Three larger
    // stones live off that route and persist when a fall sends you back.
    const trail=[[832,1440],[660,1525],[519,1635],[365,1640],[242,1830],
      [407,1905],[598,2020],[736,2125],[851,2298],[1040,2298],
      [1242,2240],[1435,2452],[1837,2315],[2025,2360],[2214,2360],
      [2395,2255],[2555,2530],[3180,2530],[3654,2380],[3880,2280],
      [4435,2050],[3980,1780],[3440,1520],[3110,1260],[2690,1030],
      [1020,1155],[1290,1000],[1540,900],[1835,824],[2060,662],
      [2402,535],[2604,517],[3070,510],[3170,360],[3370,594],
      [3710,420],[3950,420],[4220,330],[4390,460]];
    return [...trail.map(([x,y],i)=>({x,y,kind:'star',i})),
      ...[[190,2180,'ice'],[4245,2044,'bubble'],[2760,1025,'water']]
      .map(([x,y,type],i)=>({x,y,type,kind:'gem',i:i+trail.length}))];
  }
  const spans=(p,x,margin=12)=>x>=p.x-margin&&x<=p.x+p.w+margin;
  // Animation, combat and traversal advance on the same fixed simulation tick.
  window.makeJourney=(sound=()=>{},tip,images)=>{
    const s={};let coyote,jumpQueue,magicQueue,jumpCut,jumpHeld,heldMagic,respawn,invincible,spent,exitTimer;
    const winter=makeWinter(s,level,sound,say),thunder=makeThunder(s,level,sound,images);
    const pearl=makePearl(s,level,sound,images);
    const tide=makeTide(s,level,sound,winter);
    const story=makeStory(s,level,sound,say,tip,winter,thunder,tide);
    function fresh(practice=false){
      Object.assign(s,{t:0,x:1160,y:1510,vx:0,vy:0,face:-1,dface:1,dx:1310,dy:1350,camX:570,camY:1040,lead:0,
        type:'bubble',oldType:null,swap:0,cast:0,jet:0,dash:0,float:0,slip:0,hurt:0,turn:0,skid:0,lean:0,trailing:0,
        run:0,air:0,lift:0,crouch:0,cheer:0,flap:0,joy:0,puff:0,blow:0,gaze:1,stride:0,land:0,launch:0,
        pads:[],fx:[],items:collectables(),stars:0,gems:0,win:0,complete:false,fall:0,falls:0,ground:platforms[0],safe:{x:1160,y:1510,p:platforms[0]},
        bonks:0,invuln:0,cool:0,hint:'',hintTime:0,moving:false,wing:false,warp:null,burst:0});
      story.reset();pearl.reset();
      Object.assign(s,{practice:practice===true,sun:practice==='spire',boots:false,route:false,
        wall:null,wallTime:0,kick:0,kickDir:0,lastWall:null,glimpse:0,bootFlash:0,brace:0});
      s.slope=0;s.skating=false;
      if(practice){
        s.iceRealm=practice==='ice';
        s.waterRealm=practice==='tide';
        const storm=practice==='thunder',p=platforms[storm?5:s.waterRealm?34:s.iceRealm?25:s.sun?22:21];
        const x=storm?978:s.waterRealm?16295:s.iceRealm?10410:s.sun?6380:4630;
        Object.assign(s,{x,y:p.y,vx:0,vy:0,face:1,dx:x-124,dy:p.y-158,camX:storm?268:s.waterRealm?16000:s.iceRealm?10000:s.sun?6000:level.width-1280,camY:p.y-470,
          safe:{x,y:p.y,p},ground:p,friend:!storm,wing:!storm,curse:storm?3:0});
        s.visited.add(p.i);
        if(!storm)for(const i of [0,1,4,5,8,9])s.gates[i].active=true;
        if(s.waterRealm){
          s.frostCount=0;s.frostFriend=s.lakeFrozen=s.iceRoute=true;
          for(const i of [10,11,12,13])s.gates[i].active=true;
        }
        if(s.sun)s.glimpse=2.05;
      }
      s.total=s.items.filter(i=>i.kind==='star').length;
      coyote=.115;jumpQueue=magicQueue=respawn=invincible=exitTimer=0;
      jumpCut=jumpHeld=heldMagic=false;spent={};s.spent=spent;
    }
    fresh();
    const fx=(kind,x,y,life=.57,type=s.type)=>s.fx.push({kind,x,y,age:0,life,type});
    function say(text,dur=2.6){s.hint=text;s.hintTime=dur}
    function jump(on){if(on&&!jumpHeld)jumpQueue=.155;jumpHeld=on}
    function magic(on){if(!s.friend)return;if(on&&!heldMagic)magicQueue=.16;heldMagic=on}
    function nextDragon(){return s.type==='ice'?'bubble':s.type==='bubble'&&s.waterFriend?'water':'ice'}
    function swap(type=nextDragon()){
      if(winter.choose(type)){
        magicQueue=0;s.skating=!!winter.icy()&&s.type==='ice';
      }
    }
    function release(){story.cancel();heldMagic=jumpHeld=false;jumpQueue=magicQueue=0}
    function back(){
      const {p,x,y}=s.safe;
      Object.assign(s,{x,y,ground:p,vx:0,vy:0,face:1,dx:x+122,dy:y-155,land:.4,
        jet:0,dash:0,float:0,cast:0,slip:0,fall:0,invuln:1.45,turn:0,wing:s.friend});
      s.sun=p.i>=22&&p.i<=24;
      s.iceRealm=p.i>=25&&p.i<=28||p.i===33;
      s.waterRealm=p.i>=34&&p.i<=38;
      s.flagWait=false;s.tideStop=0;s.trio=0;s.skating=!!winter.icy()&&s.type==='ice';
      s.slope=0;s.iceFlight=s.relay=s.waitOnIsland=s.islandStop=false;
      s.wall=s.lastWall=null;s.wallTime=s.kick=s.brace=0;
      if(!s.sun)s.glimpse=s.bootFlash=0;
      s.camX=s.waterRealm?clamp(x-515,16000,18920):s.iceRealm?clamp(x-480,10000,13820):s.sun?clamp(x-490,6000,7380):clamp(x-580,0,level.width-1280);
      s.camY=clamp(y-458,highestCameraY,2365);s.lead=0;
      coyote=.115;spent={};s.spent=spent;respawn=0;invincible=1.45;jumpCut=false;
      s.shots=[];s.bolts=[];s.pads=[];s.cool=0;
      fx('check',s.x,s.y-58,.61);sound(s.warp?'portalArrival':'checkpoint');
    }
    function launch(speed,cuttable=false){
      s.dash=0;
      s.vy=-speed;s.ground=null;s.launch=1;s.land=0;jumpQueue=0;coyote=0;
      jumpCut=cuttable;
    }
    function spring(p){
      p.press=1;launch(1050);s.y=p.y;s.joy=1;
      fx('jump',s.x,s.y,.43);sound('bounce');
    }
    function cast(dir){
      if(s.type==='ice'){magicQueue=0;winter.freeze();tide.freeze();return}
      if(s.type==='water'){
        const key=dir?'surf':'jet';
        magicQueue=0;
        if(spent[key]||s.cool>0)return;
        spent[key]=true;s.cast=1;s.cool=.18;
        if(dir){
          s.jet=0;s.dash=1;s.face=dir;s.vx=dir*max(925,dir*s.vx);
          s.vy=-86;s.ground=null;coyote=.11;jumpCut=false;
          tide.surf(dir);sound('surf');
        }else{
          s.jet=1;s.jetY=s.y;launch(max(1110,-s.vy));
          tide.spout();sound('jet');
        }
        return;
      }
      if(s.cool>0||spent.bubble)return;
      magicQueue=0;s.cast=1;s.cool=.24;spent.bubble=true;
      s.jet=0;tide.bounce();
      const p={kind:'bubble',x:s.x-69,y:min(level.water-32,s.y-14),w:138,age:0,life:4.2,press:1};
      s.pads=p.y>highestCameraY+120?[p]:[];
      spring(p);
    }
    function enter(leaveSpire=false){
      if(s.warp||respawn||s.complete)return;
      const gate=leaveSpire&&s.waterRealm?s.gates[13]:leaveSpire&&s.sun?s.gates[5]:leaveSpire&&s.iceRealm?s.gates[9]:story.gate();
      if(gate){
        release();s.thunder=0;s.shots=[];s.warp={gate,time:0};s.moving=true;
        sound('portalEnter');fx('win',s.x,s.y-80,.64);
        return;
      }
      // Descend through a shelf only where another floor lies below it.
      if(story.canDrop()){
        s.ground=null;s.y+=5;s.vy=210;coyote=0;s.moving=true;
      }
    }
    function repel(x){
      if(invincible||s.thunder>0)return;
      s.bonks++;invincible=1.35;s.hurt=1;s.dash=0;
      s.vx=(s.x<x?-1:1)*248;launch(260);sound('bump');
    }
    function wallJump(){
      const wall=s.wall,boost=wall.kind==='gold'&&s.boots;
      s.lastWall=wall;s.wall=null;s.wallTime=0;
      s.face=s.kickDir=s.x<wall.x?-1:1;
      s.kick=boost?.32:.22;s.vx=s.face*(boost?615:495);
      launch(boost?1510:987);
      s.burst=boost?1:.44;s.turn=1;
      fx('gem',s.x,s.y-20,boost?.76:.37);sound(boost?'rebound':'kick');
    }
    function wallContacts(oldX,oldY,dir){
      const margin=22;
      for(const w of walls){
        const left=w.x-margin,right=w.x+w.w+margin;
        if(s.x<left||s.x>right||s.y<=w.y||s.y-93>=w.y+w.h)continue;
        // A cap directly under a walkable span uses its platform collision.
        if(oldY<=w.y&&s.vy>=0)continue;
        if(oldY-93>=w.y+w.h&&s.vy<0){s.vy=0;s.y=w.y+w.h+93;continue}
        const side=oldX<(left+right)*.5?-1:1;
        s.x=side<0?left:right;
        if(s.vx*side<0)s.vx=0;
        if(w.kind==='plain'||w===s.lastWall||s.ground||s.y<w.y+22)continue;
        if(s.wall!==w)sound('wall');
        s.wall=w;s.wallTime=.145;
        if(dir===-side)s.vy=min(s.vy,129);
      }
    }
    function treasure(dt){
      s.bootFlash=max(0,s.bootFlash-dt);
      if(!s.sun)return;
      if(!s.boots&&abs(s.x-level.bootsX)<82&&s.y>1750&&s.y<1945){
        s.boots=true;s.bootFlash=1.55;s.joy=1;
        fx('win',s.x,s.y-51,1.15);sound('boots');
      }
      if(!s.route&&s.boots&&s.ground===platforms[24]){
        s.route=true;s.gates[6].active=s.gates[7].active=true;
        fx('win',7300,860,1.19);sound('route');
      }
    }
    function step(dt,dir=0){
      
      s.t+=dt;const {t}=s;
      for(const p of s.fx)p.age+=dt;
      s.fx=s.fx.filter(f=>f.age<f.life);
      for(const p of s.pads){
        p.life-=dt;p.age+=dt;p.press=max(0,p.press-dt*4.7);
        if(p.life<=0&&p.kind==='bubble')fx('pop',p.x+p.w/2,p.y+52);
      }
      s.pads=s.pads.filter(p=>p.life>0);
      for(let [k,speed] of [['burst',2.4],['hintTime',1],['cool',1],['cast',2.21],['swap',2.8],['joy',1.22],['jet',1.57],['dash',4.1],['skid',4.7],['land',5.2],['launch',5.1],['hurt',2.9],['turn',3.1]])s[k]=max(0,s[k]-speed*dt);
      invincible=max(0,invincible-dt);s.invuln=invincible;
      if(s.warp){
        const w=s.warp;w.time+=dt;
        if(w.time>.31&&!w.arrived){
          w.arrived=true;
          const g=s.gates[w.gate.to],p=platforms[g.p];
          s.safe={p,x:g.p===34?16350:g.x,y:p.y};s.visited.add(p.i);
          if(p.i===22&&!s.boots)s.glimpse=2.05;
          back();s.trips++;say(g.name,1.5);
        }
        if(w.time>.67)s.warp=null;
        return;
      }
      if(respawn>0){
        respawn-=dt;s.fall=clamp((.53-respawn)/.31);s.y+=dt*177;
        if(respawn<=0)back();
        return;
      }
      if(s.complete){
        exitTimer+=dt;s.win=clamp(exitTimer*1.18);s.cheer=.9+.1*sin(t*9);s.joy=1;
        dir=0;s.vx=0;s.hintTime=0;s.vy=0;
      }else{
        if(s.waitOnIsland&&(dir<=0||jumpQueue||magicQueue)){
          s.waitOnIsland=s.islandStop=false;
        }
        if(s.islandStop)dir=0;
        dir=tide.brake(dir,jumpQueue,magicQueue);
        if(dir||jumpQueue||magicQueue){
          s.moving=true;
          if(s.glimpse){s.glimpse=0;s.camX=6000;s.camY=1990}
        }
        s.wallTime=max(0,s.wallTime-dt);if(!s.wallTime)s.wall=null;
        s.kick=max(0,s.kick-dt);
        if(s.kick>0)dir=s.kickDir;
        if(s.ground)coyote=.119;else coyote=max(0,coyote-dt);
        if(dir&&dir!==s.face&&s.dash<.15){
          if(s.ground&&abs(s.vx)>130){s.skid=1;sound('skid')}
          s.face=dir;s.turn=1;
        }
        if(magicQueue>0&&!s.cool)cast(dir);
        if(jumpQueue>0&&coyote>0){
          launch(853,true);fx('jump',s.x,s.y,.38);sound('jump');
        }else if(jumpQueue>0&&s.wall&&!s.ground){
          wallJump();dir=s.kickDir;
        }else if(jumpQueue>0&&s.wing&&!s.ground){
          s.wing=false;s.burst=1;
          launch(958);fx('gem',s.x,s.y-12,.45);sound('double');s.doubles++;
        }
        jumpQueue=max(0,jumpQueue-dt);magicQueue=max(0,magicQueue-dt);
        if(!jumpHeld&&jumpCut&&s.vy<0){s.vy=max(s.friend?-608:-435,s.vy*(s.friend?.72:.49));jumpCut=false}
        const reversing=dir*s.vx<0;
        const icy=winter.icy();
        s.slip=toward(s.slip,icy?1:0,dt*6);
        // Ice provides the glide. Frost adds speed while the skates are
        // touching it. The airborne carry below always uses the actual vx.
        const top=!icy?505:s.ground.i===26||s.ground.i===36?(s.type==='ice'?930:800):(s.type==='ice'?771:665);
        const carry=!s.ground&&abs(s.vx)>505&&!reversing&&!s.lastWall;
        const traction=icy?(reversing?1420:dir?979:216):s.ground?(reversing?3770:dir?2390:3030):
          carry?(dir?64:375):dir?(reversing?2120:1620):770;
        const before=s.vx;
        if(s.dash&&reversing)s.dash=0;
        s.vx=toward(s.vx,s.dash?s.face*815:dir*top,(s.dash?450:traction)*dt);
        if(reversing&&s.ground&&abs(s.vx)>100)s.skid=max(.76,s.skid);
        s.lean=mix(s.lean,clamp((s.vx-before)*s.face/dt/2200,-1,1),dt*13);
        s.trailing=toward(s.trailing,s.face*clamp(s.vx/280,-1,1),dt*9);
        if(s.turn>.98)s.trailing=s.face*clamp(before/280,-1,1);
        const floating=s.friend&&s.type==='bubble'&&heldMagic&&!s.ground&&s.vy>=0&&!s.dash;
        s.float=toward(s.float,floating?1:0,dt*7);
        if(!s.dash){
          s.vy+=dt*1940;
          // Rising air under the long crossing carries Pip's open bubble.
          const updraft=s.sun&&s.x>6680&&s.x<platforms[23].x&&s.y>1580;
          if(floating)s.vy=min(s.vy,max(updraft?98:188,s.vy-4600*dt));
          s.vy=min(s.vy,1010);
        }
        let oldX=s.x,oldY=s.y,prev=s.ground;
        const lo=s.waterRealm?16060:s.iceRealm?10062:s.sun?6066:45,hi=s.waterRealm?20114:s.iceRealm?15006:s.sun?8400:level.width-45;
        s.x=clamp(s.x+s.vx*dt,lo,hi);
        if((s.x===lo&&s.vx<0)||(s.x===hi&&s.vx>0))s.vx=0;
        // A cycle advances by ground distance, independent of frame rate.
        // One stride spans 260 rig units at the hero's stage scale.
        if(prev&&s.skid<.1)s.stride+=abs(s.x-oldX)*2*PI/(260*.783)*(1-.76*s.slip);
        s.y+=s.vy*dt;
        wallContacts(oldX,oldY,dir);
        const springSpeed=pearl.bounce(oldX,oldY);
        if(springSpeed){launch(springSpeed);fx('jump',s.x,s.y,.6)}
        if(prev?.i===26&&s.x>=12750&&s.vx>300){
          launch(s.vx*1.11);s.y=rampY(12750);winter.depart();
        }
        let landed=null;
        if(s.vy>=0)for(const p of [...platforms,...s.pads,...(s.thunder?bridges:[])]){
          if(!tide.visible(p))continue;
          if(p.i>=29&&p.i<33&&!s.fallsFrozen||p.i===26&&!s.lakeFrozen||p.i===33&&!s.pearlPlaced)continue;
          if(p.kind==='slick'||!spans(p,s.x,p.kind==='storm'||p.i===26?0:12))continue;
          const y=surface(p,s.x);
          const attached=prev===p||s.thunder&&prev&&(prev.kind==='storm'||p.kind==='storm')&&abs(y-oldY)<16;
          if(!attached&&(oldY>surface(p,oldX)+.6||s.y<y))continue;
          if(!landed||y<surface(landed,s.x))landed=p;
        }
        s.ground=landed;
        s.slope=landed?.i===26?Math.atan2(rampY(s.x+1)-rampY(s.x-1),2):
          s.iceFlight&&!landed?toward(s.slope,0,dt*4.8):0;
        if(landed){
          s.y=surface(landed,s.x);
          if(landed.kind==='bubble'){
            spring(landed);
          }else{
            if(!prev&&s.vy>165){
              s.land=clamp(s.vy/751,.42,1);fx('land',s.x,s.y,.33);sound('land');
            }
            if(!prev&&s.iceRealm){winter.arrive(landed);pearl.land()}
            if(s.waitOnIsland&&landed.i===27&&s.x>=13845){
              s.islandStop=true;s.vx=0;
            }
            if(prev!==landed&&s.waterRealm)tide.arrive(landed);
            s.vy=s.jet=s.dash=0;jumpCut=false;spent={};s.spent=spent;s.wing=s.friend;
            s.wall=s.lastWall=null;s.wallTime=s.kick=0;
            if(landed.kind!=='storm'&&s.x>landed.x+16&&s.x<landed.x+landed.w-16&&s.safe.p!==landed){
              const pad=min(105,landed.w*.35);
              const checkpoint=landed.i===26?12050:landed.i===27?13845:landed.i===37?18655:clamp(s.x,landed.x+pad,landed.x+landed.w-pad);
              s.safe={x:checkpoint,y:landed.y,p:landed};
              s.visited.add(landed.i);
              if(landed.i>=22&&landed.i<=27)sound('checkpoint');
            }
          }
        }
        treasure(dt);
        s.skating=!!winter.icy()&&s.type==='ice';
        if(s.y>(s.waterRealm?(s.x<=17120?2350:2280):s.sun?s.safe.y+245:s.iceRealm?(s.x<12750?2215:2600):level.water+15)){
          if(s.iceRealm&&!s.lakeFrozen)s.safe={x:11150,y:2160,p:platforms[25]};
          fx('splash',s.x,s.y,.79);sound(s.sun?'miss':'splash');s.falls++;respawn=.53;s.float=0;s.dash=0;release();
          return;
        }
        story.step(dt,dir,repel);
        pearl.step(dt);
        for(const item of s.items){
          if(item.got||abs(s.x-item.x)>47||item.y<s.y-142||item.y>s.y+18)continue;
          item.got=true;fx(item.kind,item.x,item.y,.61,item.type);sound(item.kind);
          if(item.kind==='star'){s.stars++;s.joy=max(.38,s.joy)}
          else {s.gems++;s.joy=1;say(['A hidden jewel!','Two jewels!','All three jewels!'][s.gems-1])}
        }
        if(s.victory&&!s.finished){
          s.complete=true;s.win=.01;sound('win');fx('win',s.x,s.y-86,2.6);s.joy=1;release();
        }
      }
      // Motion cues use physical velocity, including the residual speed of a skid.
      s.air=toward(s.air,!s.ground?1:0,dt*11);
      s.brace=toward(s.brace,s.wall&&s.face===(s.x<s.wall.x?1:-1)?1:0,dt*12);
      const blocked=(s.x===54&&s.vx<0)||(s.x===level.width-80&&s.vx>0);
      s.run=toward(s.run,s.ground&&!blocked?clamp(abs(s.vx)/370):0,dt*9);
      if(s.ground&&!s.run)s.stride=0;
      s.lift=clamp(-s.vy/770,-1,1);
      s.crouch=max(s.land*.78,s.skid*.38,.31*s.launch,s.hurt*.45);
      s.gaze=clamp(1-s.run-s.air+s.swap*.5);s.flap+=dt*(12+4*s.cast+s.run*3);
      s.puff=clamp(s.cast*1.88-1);s.blow=clamp(2*s.cast)*(1-s.puff*.42);
      // Keep the companion in the player's field of view on quick reversals.
      const still=1-clamp(abs(s.vx)/255);
      const targetX=clamp(s.x+s.face*mix(-123,149,still)-s.vx*.018,s.waterRealm?16090:s.iceRealm?10090:s.sun?6140:88,s.waterRealm?20100:s.iceRealm?14994:s.sun?8320:level.width-82);
      s.dx=mix(s.dx,targetX,1-Math.exp(-dt*4.85));
      const close=clamp((145-abs(s.x-s.dx))/90);
      const wantY=s.y-159-close*62-sin(t*3.4)*11+cos(s.flap)*3+clamp(s.vy*.07,-34,30);
      s.dy=mix(s.dy,max(s.camY+99,wantY),1-Math.exp(-dt*(6.5+close*11)));
      if(abs(s.x-s.dx)>46)s.dface=sign(s.x-s.dx);
      s.lead=mix(s.lead,clamp(s.vx*.199,-126,126),1-Math.exp(-dt*2.64));
      const camGoal=s.waterRealm?clamp(s.x-525+s.lead,16000,18920):s.iceRealm?clamp(s.x-575+s.lead,10000,13820):s.sun?clamp(s.x-640+s.lead*1.65,6000,7380):
        s.king.active?level.width-1280:clamp(s.x-590+s.lead,0,level.width-1280);
      s.camX=mix(s.camX,camGoal,1-Math.exp(-dt*5.7));
      // Lead into the descent so the landing becomes visible before the player falls.
      const look=clamp(s.vy*.104,-48,107)+(s.y>1580&&s.y<2270?38:0);
      const camTop=clamp(s.y-470+look,highestCameraY,2365);
      s.camY=mix(s.camY,camTop,1-Math.exp(-dt*(s.vy>0?6:4.45)));
      if(s.glimpse>0){
        s.glimpse=max(0,s.glimpse-dt);
        const u=clamp(s.glimpse/1.35),a=u*u*(3-2*u);
        s.camX=6000+1380*a;s.camY=1990-498*a;
      }
    }
    function explore(){
      s.finished=true;s.complete=false;s.win=s.cheer=0;s.victory=false;exitTimer=0;
      say('The gold gate leads home',2.5);
    }
    return {s,level,step,jump,magic,swap,nextDragon,release,wand:story.shoot,enter,explore,reset:fresh,gate:story.gate,canDrop:story.canDrop,types,colors,winter,thunder,bridges,pearl,tide};
  };
})();
