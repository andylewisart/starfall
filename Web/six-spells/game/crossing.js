// A single piece of geography. All teams share the banks, water and boat.
// Drawing, collisions, replays and the deterministic movement tests use this model.
const crossingLayout = {
  width:3510, height:900, west:606, bank:615, water:725, lip:1186,
  freezeRate:1.66, strike:35,
  east:2395, terrace:503, prism:3080, deck:290, mooring:1455,kettle:510,
  pairs:{ice:['ice','bubble'],sail:['water','luck'],chase:['ice','luck'],leap:['water','bubble'],
    sun:['fire','gold'],steam:['fire','bubble']},
  titles:{ice:'Ice arch',sail:'Red sail',chase:'Sail chase',leap:'Bubble leap',sun:'Sun bridge',steam:'Steam lift',free:'Free play'},
  names:{ice:'Frost',bubble:'Pip',water:'Splash',luck:'Lucky',fire:'Blaze',gold:'Gold'}
};
function sunwheelCrossing(event=()=>{},challenge=null,travel=null){
  const L=crossingLayout,{min,max,sin,abs,hypot}=Math;
  const clamp=(v,l=0,h=1)=>min(h,max(l,v)),approach=(v,n,d)=>v+clamp(n-v,-d,d);
  const wave={run:L.lip-L.west,rate:L.freezeRate,
    drop:u=>L.water-L.bank+(u<0?-.00286*(u*(L.lip-L.west))**2:129*u*u)};
  const ramp=x=>L.water-wave.drop(clamp((x-L.west)/wave.run));
  const slope=x=>Math.atan(-258*clamp((x-L.west)/(L.lip-L.west))/(L.lip-L.west));
  const held=new Set(),won=new Set(),best=Object.fromEntries(Object.keys(L.pairs).map(key=>[key,0]));
  const s={t:0},ship={},stars=[];
  const createField=typeof module!=='undefined'?require('./playfield.js'):makeElementField;
  const wind=(typeof module!=='undefined'?require('./wind.js'):makeWindField)();
  const field=createField(L.width,(name,patch)=>{
    if(name==='full')say('The river is full. Restart to clear your creations.');
    else if(name==='occupied')say('Melt the ice with Blaze to make room.',1.9);
    else event(name,patch);
  },wave);
  const grounds=[{type:'ground',left:0,right:L.west,y:L.bank},
    {type:'water',left:L.west,right:L.east,y:L.water},
    {type:'ground',left:L.east,right:L.width,y:L.terrace}];
  function sunlight(x){
    const u=clamp((x-L.west)/(L.east-L.west));
    return L.bank+(L.terrace-L.bank)*u-190*sin(Math.PI*u);
  }
  const hot=()=>s.heatAt>=0&&s.t>=s.heatAt;
  const span=()=>s.bridgeAt<0?0:clamp((s.t-s.bridgeAt)*.85);
  const end=L.east-L.deck-34;
  const gravity=1730;
  function say(note,duration=2.35){s.note=note;s.until=s.t+duration}
  function place(x,y,floor){
    travel?.clear();
    Object.assign(s,{x,y,floor,vx:0,vy:0,face:1,groundTime:0,buffer:0,flight:0,
      coyote:0,burst:false,floating:false,surf:false,windup:false,skating:false,skateCarry:0,
      stride:0,chain:0,land:-4,launched:false,miss:0,wet:0,wand:0,swap:-2,shot:null,
      aim:0,turn:0,launchAt:-3,lock:0,boarding:false,deckJump:false,queuedBubble:false,fireUntil:-1,foot:null,queuedCast:null});
    held.clear();
  }
  function moor(){
    Object.assign(ship,{x:L.mooring,y:L.water-38,v:0,wind:-5,aboard:false,
      driven:false,beached:false,heave:-4});
  }
  function begin(route='ice'){
    if(puzzle)route='free';
    const free=route==='free',team=free?['fire','gold','bubble','ice','water','luck']:L.pairs[route];
    if(!team)return;
    field.clear();wind.clear();
    Object.assign(s,{route,free,team,kind:team[0],partner:team[1],note:'',until:0,ice:0,freeze:-1,heatAt:-1,bridgeAt:-1,
      reached:false,done:false,finish:-1,count:0,checkpoint:'west',fails:0});
    moor();
    place(285,L.bank,'west');
    stars.length=0;
    const trail={
      ice:[[762,530],[1053,473],[1430,315],[1770,227],[2130,274]],
      sail:[[826,540],[1188,476],[1648,600],[2060,602],[2388,411]],
      chase:[[762,530],[1053,473],[1430,304],[1783,440],[2403,391]],
      leap:[[826,540],[1188,476],[1648,600],[1910,376],[2256,330]],
      sun:[805,1150,1500,1850,2200].map(x=>[x,sunlight(x)-81]),
      steam:[[705,306],[1000,165],[1420,192],[1810,235],[2180,300]],
      free:[[387,304],[1012,419],[1475,211],[2030,462],[2640,293]]
    }[route];
    for(const [x,y] of trail)stars.push({x,y,got:false});
    puzzle?.start();
    event('begin');
  }
  function select(next){
    if(!s.team.includes(next)||next===s.kind||s.miss||s.done)return;
    if(s.kind==='fire')s.fireUntil=min(s.fireUntil,s.t);
    s.partner=s.kind;
    if(s.free){s.until=0;s.queuedCast=null}
    s.kind=next;s.swap=s.t;s.wand=0;s.floating=false;s.queuedBubble=false;
    if(next!=='ice')s.skating=false;
    if(next!=='water')s.surf=false;
    event('swap');
    if(!puzzle&&next==='bubble'&&(s.launched||s.skateCarry)&&held.has('power'))bubble();
  }
  function retry(fromStart=false){
    const ice=s.ice,where=fromStart?'west':s.checkpoint;
    if(s.done||fromStart){begin(s.route);return}
    if(puzzle){puzzle.respawn();event('retry');return}
    if(where==='boat'){
      place(ship.x+L.deck*.48,ship.y,'boat');
      if(!s.free)s.kind=s.team[1];
    }else if(where==='east'){
      place(L.east+120,L.terrace,'east');
    }else{
      // A gust cast in midair can send an empty boat downriver.
      // Until she actually boards, a retry brings it back to the mooring.
      moor();place(345,L.bank,'west');if(!s.free)s.kind=s.team[0];
      if(ice>0){s.freeze=s.t-1;s.ice=1}
    }
    s.until=0;wind.clear();event('retry');
  }
  function bolt(tx,ty,kind,sail=false){
    s.shot={t:s.t,x:s.x,y:s.y,tx,ty,kind,face:s.face,sail,free:s.free&&!puzzle};
    s.aim=Math.atan2(ty-s.y+87,max(20,abs(tx-s.x)-65));s.wand=1;
    if(kind==='luck')wind.send(s.shot);
    event('wand',s.shot);
  }
  function aim(point,touch=false){
    if(puzzle)return puzzle.aim(point,touch);
    if(!s.free||s.kind==='bubble')return null;
    const chosen=field.target(s.kind,s,grounds,point);
    const mast=ship.x+L.deck*.62,top=ship.y-155;
    if(s.kind==='luck'&&abs(s.x-mast)<566&&abs(s.y-top)<328&&
      (point?abs(point.x-mast)<139&&abs(point.y-top)<169:!chosen&&(mast-s.x)*s.face>=-168)){
      return {x:mast,y:top,kind:s.kind,material:'sail'};
    }
    return chosen;
  }
  function create(point,buffer=true){
    if(s.kind==='bubble'){bubble();return}
    // A second wand can be pressed while the first spell is travelling.
    // Resolve against the actual material when that spell hits, even if
    // another surface further away would be eligible for auto-aim now.
    if(buffer&&field.inFlight()&&s.kind!=='luck'){
      s.queuedCast={point,expires:s.t+.25};return;
    }
    const a=aim(point),sail=a?.material==='sail';
    if(a&&abs(a.x-s.x)>22&&!(sail&&s.floor==='boat'&&!point))s.face=a.x<s.x?-1:1;
    else if(point&&abs(point.x-s.x)>22)s.face=point.x<s.x?-1:1;
    if(s.kind==='fire')s.fireUntil=s.t+.47;
    bolt(a?.x??s.x+320*s.face,a?.y??s.y-104,s.kind,sail);
    s.shot.material=a?.material;
    if(a?.material==='mist')s.shot.follow=a.id;
    s.until=0;
    if(!a){
      if(s.kind!=='luck')say(({gold:'Shine on a cloud of mist.',fire:'Heat the river, ice or a puddle.',
        ice:'Aim at water or mist.',water:'Aim at grass to make a puddle.'})[s.kind],1.9);
    }else if(a.kind!=='luck')field.cast(a,s.t);
  }
  function cast(point){
    if(s.wand>.65&&!(s.free&&s.kind==='fire'&&s.t>=s.fireUntil))return;
    if(s.free){create(point);return}
    if(s.kind==='fire'||s.kind==='gold'){
      const fire=s.kind==='fire',dx=L.kettle-s.x;
      const aimed=s.floor==='west'&&abs(dx)<=387&&dx*s.face>=-86;
      const kindle=fire&&aimed&&s.heatAt<0;
      const reveal=!fire&&aimed&&s.heatAt>=0&&s.bridgeAt<0;
      if(kindle)s.heatAt=s.t+.21;
      if(reveal)s.bridgeAt=max(s.heatAt,s.t)+.23;
      if(fire)s.fireUntil=s.t+.68;
      if((kindle||reveal)&&abs(dx)>65)s.face=dx>0?1:-1;
      bolt(kindle?L.kettle:reveal?L.west+19:s.x+352*s.face,
        kindle?L.bank-70:reveal?L.bank-156:s.y-112,s.kind);
      s.shot.target=kindle||reveal;
      return;
    }
    if(s.kind==='ice'&&s.x<=L.west+85&&s.ice===0){
      s.face=1;bolt(L.west+L.strike,L.bank-2,s.kind);
      if(s.freeze<0)s.freeze=s.t+.14;
      return;
    }
    const mast=ship.x+L.deck*.62;
    // Once moored, leave the wand free to blow through either bank.
    if(s.kind==='luck'&&!ship.beached&&abs(s.x-mast)<549&&abs(s.y-(ship.y-155))<292){
      s.face=s.x>mast?-1:1;bolt(mast,ship.y-155,s.kind,true);
      ship.wind=s.t;ship.driven=true;
      ship.v=max(ship.aboard?135:208,ship.v);
      event('wind');return;
    }
    if(s.kind==='bubble'){bubble();return}
    if(s.kind==='water'){surf();return}
    bolt(s.x+320*s.face,s.y-104,s.kind);
  }
  function launch(vy){
    s.floor=null;s.foot=null;s.vy=vy;s.buffer=0;s.coyote=0;s.flight=0;s.lock=0;
    s.skating=s.surf=s.boarding=false;
  }
  function jump(){
    if(!s.floor&&!s.surf&&s.coyote<=0){s.buffer=.16;return}
    const ice=s.floor==='ice'&&s.skating, riding=s.floor==='boat';
    // A smooth runway rewards a running jump. Preserve the speed the player
    // earned, even when skating left. The curled wave still launches itself.
    if(s.floor)s.skateCarry=(ice||s.floor==='shelf'&&s.kind==='ice')?Math.sign(s.vx):0;
    s.chain=!puzzle&&s.kind==='luck'?(s.t-s.land<.44?min(5,s.chain+1):1):0;
    if(riding)s.vx+=ship.v*.62;
    s.deckJump=riding;
    if(ice&&s.vx>548){s.launched=true;s.launchAt=s.t}
    launch(s.surf?-584:s.chain?-902-119*(s.chain-1):-719);
    event(s.chain?'cloud':s.skateCarry&&abs(s.vx)>500?'lift':'jump');
  }
  function launchFromCurl(){
    s.skateCarry=Math.sign(s.vx);
    s.launched=true;s.launchAt=s.t;
    launch(-651);event('lift');
  }
  function bubble(){
    if(s.burst)return;
    // Buffer a slightly early press to the actual edge. Starting the
    // bounce lower down the curve otherwise costs just enough height to miss.
    if(s.floor==='ice'&&s.vx>537&&s.x>L.lip-115){s.queuedBubble=true;return}
    s.queuedBubble=false;
    s.burst=true;
    // An immediate swap keeps the lift from the lip. A late bounce
    // still has to happen above the river to reach the high terrace.
    const steam=s.route==='steam'&&s.launched;
    // Add only the energy needed to crest the vapour column. An early
    // swap keeps the steam's upward momentum without doubling its height.
    const lift=steam?Math.sqrt(2*gravity*max(36,s.y-204)):max(610,751-470*(s.t-s.launchAt));
    // A free bounce carries some of the upward velocity already earned.
    // Its reach depends on the takeoff and never on the far bank.
    const impulse=s.free?min(955,807+.23*max(0,-s.vy)):s.launched?lift:807;
    launch(-impulse);
    event('bubble');
  }
  function surf(){
    if(s.free){
      if(s.surf)return;
      s.windup=true;
      const onRiver=s.x>L.west&&s.x<L.east;
      const leaving=s.floor==='west'&&s.x>=L.west-22&&s.face>0||
        s.floor==='east'&&s.x<=L.east+22&&s.face<0;
      if(leaving||onRiver&&s.floor!=='boat'&&s.y>L.bank-58){
        s.surf=true;s.floor=null;s.foot=null;s.coyote=0;s.vy=0;s.wet=0;s.rideAt=s.t;s.skateCarry=0;
        event('surf');
      }
      return;
    }
    if(s.floor==='boat'||s.floor==='east'||s.surf)return;
    // A cutback lands inside the launch zone. Let Lorelei step ashore
    // before starting another wave, even if Surf is still held.
    if(s.x<=L.west&&(s.vx<0||s.face<0||held.has('left')))return;
    s.windup=true;
    if(s.x>=L.west-22&&s.x<L.east&&s.y>L.bank-42){
      s.surf=true;s.floor=null;s.coyote=0;s.vy=0;s.wet=0;
      event('surf');
    }
  }
  // Use the live collision surfaces, including the wheel baskets and ice.
  function tapLanding(point,sign){
    const here=field.at(s.foot);
    if(here?.grade)return;
    const edge=here?field.center(here)+sign*field.radius(here):
      s.floor==='west'?L.west:s.floor==='east'?L.east:ship.x+(sign>0?L.deck:0);
    const hit=field.support(point.x,point.y-72,point.y+42);
    const p=hit&&field.at(hit.id);
    let left,right;
    if(p&&p!==here&&!p.grade&&hit.y>=s.y-142){
      left=field.center(p)-field.radius(p);right=field.center(p)+field.radius(p);
    }else if(point.x>=L.east&&Math.abs(point.y-L.terrace)<65){
      left=L.east;right=L.width;
    }else if(point.x<=L.west&&Math.abs(point.y-L.bank)<65){
      left=0;right=L.west;
    }else return;
    const gap=sign>0?left-edge:edge-right;
    if(gap<0||gap>=300)return;
    // A short hop from ice only needs running speed. A longer automatic
    // approach would build skate momentum and sail over the landing.
    const maxRun=s.kind==='ice'&&s.floor==='shelf'?(432**2-max(0,s.vx*sign)**2)/(2*1380):Infinity;
    return {edge,left,right,maxRun};
  }
  function press(key,point){
    if(key==='left'||key==='right'||key==='cast'||key==='power')travel?.clear();
    if(held.has(key))return;
    held.add(key);
    if(key==='retry'){retry();return}
    if(puzzle&&key==='rewind'){travel?.clear();puzzle.rewind();return}
    if(s.done||s.miss)return;
    if(puzzle&&(key==='cast'||key==='power')){puzzle.cast(point);return}
    if(key==='swap')select(s.free?s.partner:s.team.find(k=>k!==s.kind));
    else if(s.team.includes(key))select(key);
    else if(key==='cast')cast(point);
    else if(key==='jump')jump();
    else if(key==='power'){
      if(s.kind==='bubble')bubble();
      else if(s.kind==='water')surf();
      else if(s.kind==='luck')jump();
      else cast();
    }
  }
  function release(key){held.delete(key)}
  function land(id,y,foot=null){
    const arriving=s.floor!==id,fromWave=s.surf;
    if(arriving&&s.vy>320)event('land');
    s.floor=id;s.foot=foot;s.y=y;s.vy=0;s.wet=0;s.burst=false;s.surf=false;s.skateCarry=0;
    s.floating=false;s.windup=false;s.launched=false;s.flight=0;s.coyote=.11;s.deckJump=false;
    if(arriving){s.land=s.t;s.groundTime=0}
    if(id==='boat'&&!ship.aboard){
      travel?.clear();
      ship.aboard=true;ship.heave=s.t;
      s.x=clamp(s.x,ship.x,ship.x+L.deck-12);
      s.boarding=fromWave&&s.vx>0;
      if(puzzle&&s.vx>0){
        // Coast off the cargo slide, braking toward the center of the
        // deck. A jump that lands near the bow has less room to brake.
        s.boarding=true;
        s.vx=min(s.vx,Math.sqrt(2*1720*max(0,ship.x+L.deck*.51-s.x)));
      }
      if(!s.boarding)s.vx=0;
      // A held direction while boarding should not walk her off the bow.
      s.lock=held.has('right')?1:0;
      if(s.free)s.checkpoint='boat';
      else if(s.team[0]==='fire')say('Retry from the warm kettle.',2);
      else if(s.team[0]==='water'||ship.driven)s.checkpoint='boat';
      else if(s.team[1]==='luck')say('Lucky can blow the sail from here.',3);
      else say('Try a jump, then a bubble bounce from the bow.',3);
      event('deck');
    }
    if(id==='east'&&!s.reached){
      s.checkpoint='east';s.reached=true;event('east');
    }
    if(s.buffer>0)jump();
  }
  function steerInAir(dir,dt){
    // Releasing forward never brakes an ice jump. Before the swap the
    // skater follows the same arc as a full run at the ferry. Pip takes
    // over at the actual horizontal speed, even after a partial brake.
    if(s.skateCarry){
      const brake=held.has('left')&&held.has('right');
      if((!dir&&!brake)||dir*s.vx>=432){
        if(s.kind!=='bubble'){
          const cruise=s.launched?572:432;
          if(abs(s.vx)>cruise)s.vx=approach(s.vx,s.skateCarry*cruise,(s.launched?150:108)*dt);
        }
        return;
      }
      s.vx=approach(s.vx,dir*432,dt*1510);
      if(s.vx*s.skateCarry<=0)s.skateCarry=0;
      return;
    }
    const fast=s.launched&&s.route==='steam'&&dir*s.vx>430&&s.x<L.east;
    const rate=fast?150:dir?1510:1040;
    s.vx=approach(s.vx,dir*(fast?572:432),dt*rate);
  }
  function tick(dt){
    const previous=s.t;
    s.t+=dt;
    wind.update(s.t);
    if(s.free){
      const burning=s.kind==='fire'&&s.shot?.material&&s.t<s.fireUntil&&s.face===s.shot.face&&
        hypot(s.shot.tx-s.x,s.shot.ty-s.y)<775;
      field.tick(s.t,dt,burning&&!puzzle?s.shot:null,puzzle?null:wind);
      if(s.queuedCast&&(!field.inFlight()||s.t>=s.queuedCast.expires)){
        const aim=s.queuedCast.point;s.queuedCast=null;
        if(!s.miss)create(aim,false);
      }
      if(s.shot?.follow){
        const spot=field.at(s.shot.follow);
        if(spot){s.shot.tx=spot.x;s.shot.ty=spot.y}
      }
    }
    if(previous<s.heatAt&&hot())event('boil');
    if(previous<s.bridgeAt&&s.t>=s.bridgeAt)event('reveal');
    const oldX=ship.x,oldY=ship.y;
    if(puzzle)puzzle.step(dt);
    else if(s.free){
      // The same moving air can carry the boat, several clouds, and Pip.
      // With no pressure on the sail it coasts to rest in either direction.
      const pressure=wind.pressure(ship.x+L.deck*.62);
      const force=abs(pressure)<.05?0:pressure;
      if(abs(force)>.05){ship.wind=s.t;ship.driven=true}
      ship.v=clamp(ship.v*Math.exp(-dt*.97)+force*dt*966,-476,476);
      const left=L.west+34;
      ship.x=clamp(ship.x+dt*ship.v,left,end);
      if(ship.x===left||ship.x===end){
        if(!ship.beached)event('dock');
        ship.v=0;ship.beached=true;
      }else ship.beached=false;
    }else if(ship.driven&&!ship.beached){
      ship.v=approach(ship.v,min(443,Math.sqrt(2*630*(end-ship.x))),dt*600);
      ship.x=min(end,ship.x+ship.v*dt);
      if(ship.x>=end-.1){ship.x=end;ship.beached=true;ship.v=0;event('dock')}
    }
    const q=s.t-ship.heave;
    ship.y=L.water-38+sin(s.t*2.6)*4+13*sin(q*9)*Math.exp(-q*3)+sin(s.t*6)*ship.v*.006;
    if(s.freeze>=0&&s.t>=s.freeze){
      if(!s.ice)event('frost');
      s.ice=clamp((s.t-s.freeze)*L.freezeRate,.001,1);
    }
    if(s.done)return;
    if(s.miss){
      s.miss+=dt;
      if(s.miss>.5){
        retry();
        if(puzzle)return;
        say(s.free?'Back on solid ground. Your creations stayed.':s.team[0]==='fire'&&s.checkpoint==='west'?(hot()?'The kettle is still hot!':'Start with Blaze at the kettle.'):
          s.checkpoint==='boat'?(s.kind==='bubble'?'Bounce near the top of your jump.':'Back on deck. Jump from the bow.'):
          s.checkpoint==='east'?'Safe on the far bank.':s.team[0]==='water'?'Hold Surf as you leave the bank.':
          !s.ice?'Freeze the wave with Frost first.':s.route==='chase'?'Send the sail ahead while you’re in the air.':'Try swapping at the top of the ice.');
      }
      return;
    }
    if(s.floor==='boat'){s.x+=ship.x-oldX;s.y=ship.y}
    const skating=(s.floor==='ice'||s.floor==='shelf')&&s.kind==='ice';
    const brake=s.floor==='shelf'&&!field.at(s.foot)?.crest?2360:920;
    const stopping=s.floor?(skating?brake:3380):1040;
    const direction=+held.has('right')-+held.has('left')||(travel?.direction(s,held,stopping)??0);
    if(direction!==s.lock)s.lock=0;
    if(direction<=0||s.vx<=537||s.floor!=='ice')s.queuedBubble=false;
    const dir=s.lock?0:direction;
    if(dir&&s.face!==dir){s.turn=1;s.face=dir}
    s.buffer=max(0,s.buffer-dt);s.coyote=max(0,s.coyote-dt);
    s.wand=max(0,s.wand-dt*2.86);s.turn=max(0,s.turn-dt*4.4);
    if(s.shot?.kind==='fire'){
      if(!puzzle&&s.kind==='fire'&&!s.launched&&s.t<=s.fireUntil&&(held.has('cast')||held.has('power'))){
        s.fireUntil=max(s.fireUntil,s.t+.16);
      }
      if(s.kind==='fire'&&s.t<s.fireUntil+.16)s.wand=.88+.065*sin(s.t*14);
      if(s.t>s.fireUntil+.57)s.shot=null;
    }else if(s.shot&&s.t-s.shot.t>(s.shot.kind==='gold'?.76:.5))s.shot=null;
    if(!puzzle&&s.kind==='water'&&(held.has('power')||s.windup)&&!s.surf)surf();
    s.floating=s.kind==='bubble'&&s.burst&&held.has('power')&&s.vy>=0&&!s.floor;
    s.skating=skating;
    if(s.floor){
      s.groundTime+=dt;
      const top=s.skating?806:s.floor==='boat'?326:439;
      if(dir||s.vx<=0)s.boarding=false;
      const carry=s.floor==='ice'&&s.x>L.lip-115&&s.vx>537&&dir>0;
      // Let the surf's momentum settle through the first half of the deck.
      // On a short flat shelf, releasing the key plants the skates. Keep
      // the longer coast on the frozen wave for the handoff to Pip.
      s.vx=approach(s.vx,dir*top,dt*(s.boarding?1720:s.skating?(dir?1380:brake):carry?290:3380));
      s.stride+=abs(s.vx)*dt*(s.skating?.020:.026);
    }else if(s.surf){
      s.vx=approach(s.vx,(dir||s.face)*720,dt*2480);
    }else{
      steerInAir(dir,dt);
      s.flight+=dt;
    }
    const before=s.y,was=s.floor;
    const draft=s.free&&s.kind==='bubble'&&s.burst&&held.has('power')?wind.pressure(s.x)*390:0;
    s.x=clamp(s.x+(s.vx+draft)*dt,67,L.width-54);
    if(before>L.terrace+5&&s.x>L.east-12){s.x=L.east-12;s.vx=0}
    if((s.x===67&&s.vx<0)||(s.x===L.width-54&&s.vx>0))s.vx=0;
    if(!s.vx)s.skateCarry=0;
    const edge=L.west+s.ice*(L.lip-L.west);
    const surface=s.free&&was&&field.support(s.x,before,before,true);
    if(surface){
      land(surface.type==='ice'?'shelf':surface.type,surface.y,surface.id);
    }else if(was==='light'||was==='shelf'||was==='platform'){
      const lip=field.at(s.foot);
      s.floor=null;s.foot=null;
      if(lip?.crest&&s.skating&&lip.dir*s.vx>537&&lip.dir*(s.x-lip.x)>lip.r){
        launchFromCurl();
      }else if(s.x<=L.west&&abs(before-L.bank)<14)land('west',L.bank);
      else if(lip?.grade&&abs(s.x-ship.x)<16&&abs(before-ship.y)<14)land('boat',ship.y);
      else if(s.x>=L.east&&abs(before-L.terrace)<14)land('east',L.terrace);
      else if(s.skating)s.skateCarry=Math.sign(s.vx);
    }else if(was==='west'&&s.route==='steam'&&hot()&&s.x>=L.kettle-18&&dir>0){
      s.launched=true;s.launchAt=s.t;s.vx=928;
      s.fireUntil=min(s.fireUntil,s.t);launch(-1130);event('steam');
      if(s.kind==='bubble'&&held.has('power'))bubble();
    }else if(s.route==='sun'&&span()>0&&s.x>L.west&&s.x<L.east&&s.x<=L.west+span()*(L.east-L.west)
      &&(was==='west'||was==='beam'||was==='east'||(s.vy>=0&&before<=sunlight(s.x)+7&&s.y>=sunlight(s.x)))){
      land('beam',sunlight(s.x));
    }else if(was==='beam'){
      if(s.x>=L.east)land('east',L.terrace);
      else if(s.x<=L.west)land('west',L.bank);
      else s.floor=null;
    }else if(was==='west'||was==='ice'){
      if(s.x<=L.west+4)land('west',L.bank);
      else if(s.x<=edge+.01)land('ice',ramp(s.x));
      else if(was==='ice'&&s.vx>537&&edge>L.lip-3){
        launchFromCurl();
        if(s.queuedBubble)bubble();
      }else s.floor=null;
    }else if(was==='east'&&s.x<L.east-7||was==='boat'&&(s.x<ship.x-7||s.x>ship.x+L.deck+6)){
      s.floor=null;
    }
    if(s.surf){
      // Ride up the shoulder of the same wave Frost can solidify.
      const crest=clamp((s.x-825)/319),back=clamp((s.x-1144)/271);
      const swell=crest*crest*(3-2*crest)-back*back*(3-2*back);
      let surface=608+77*back-74*swell+5*sin(s.t*8);
      if(s.free){
        surface=L.water-111-24*sin((s.t-s.rideAt)*4.6)+6*sin(s.t*9);
        for(const p of field.patches)if(p.type==='wave'&&abs(s.x-p.x)<=p.r){
          surface=min(surface,field.top(p,s.x));
        }
      }
      s.y=approach(s.y,surface,dt*694);
      if(s.x>=ship.x-16&&s.x<=ship.x+L.deck+15)land('boat',ship.y);
      else if(s.x<=L.west&&s.vx<0){s.x=L.west-18;land('west',L.bank)}
      else if(s.x>L.east-20&&(!s.free||s.vx>0)){s.x=L.east-21;s.vx=0}
    }else if(!s.floor){
      s.vy+=gravity*dt;
      if(s.floating)s.vy=min(s.vy,122);
      s.y+=s.vy*dt;
      if(s.vy>=0){
        const hit=s.free&&field.support(s.x,before,s.y);
        if(hit)land(hit.type==='ice'?'shelf':hit.type,hit.y,hit.id);
        else if(s.x>=L.east-7&&before<=L.terrace+2&&s.y>=L.terrace)land('east',L.terrace);
        else if(s.x<=L.west+4&&before<=L.bank+2&&s.y>=L.bank)land('west',L.bank);
        else if(s.ice&&s.x>=L.west-3&&s.x<=edge+3&&before<=ramp(s.x)+4&&s.y>=ramp(s.x))land('ice',ramp(s.x));
        else if(s.x>=ship.x-7&&s.x<=ship.x+L.deck+7&&before<=max(oldY,ship.y)+3&&s.y>=ship.y)land('boat',ship.y);
      }
      if(s.y>L.water+5){
        if(!s.wet)event('splash');
        s.wet+=dt;s.vy=min(s.vy,310);
        if(s.wet>.28){s.miss=.001;s.fails++;event('fall')}
      }
    }
    for(const a of stars)if(!a.got&&hypot(a.x-s.x,a.y-(s.y-74))<105){
      a.got=true;s.count++;event('star',a);
    }
    if(puzzle){puzzle.after(dt);return}
    if(s.floor==='east'&&s.x>=L.prism-110&&s.finish<0){
      if(s.free){s.finish=s.t;event('win');say('Prism lit! Keep exploring.',2.4);return}
      s.done=true;s.finish=s.t;s.vx=0;s.face=1;s.wand=0;held.clear();
      won.add(s.route);best[s.route]=max(s.count,best[s.route]);
      event('win');
    }
  }
  const puzzle=challenge?.({s,L,ship,field,wind,stars,held,event,place,bolt,say});
  begin('ice');
  function pace(){
    // Stretch the first part of the launch until the player starts to
    // float. It leaves room to change hands without moving the takeoff.
    if(s.deckJump&&s.kind==='bubble'&&!s.burst)return .48+.52*clamp((abs(s.vy)-324)/155);
    return s.launched&&!s.burst?.46+.54*clamp((s.t-s.launchAt-.53)/.26):1;
  }
  return {s,ship,stars,held,won,best,field,wind,aim,tapLanding,begin,select,press,release,tick,retry,ramp,slope,pace,hot,span,sunlight,layout:L,puzzle};
}
if(typeof module!=='undefined')module.exports=sunwheelCrossing;
