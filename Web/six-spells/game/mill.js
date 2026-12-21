// The four baskets travel with the wheel. A force on a side basket gives
// one quarter turn, with its sign determined by the side and the force.
function makeMillPuzzle(context){
  const {s,L,field,event}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {cargo:o,patch}=book;
  const {sin,cos,abs,PI,min,max}=Math;
  const sat=v=>max(0,min(1,v)),ease=v=>{const q=sat(v);return q*q*(3-2*q)};
  const hub={x:1392,y:493,r:208},spring=838,feathers=2040;
  const basket=i=>field.at(o.baskets[i]);
  const which=side=>((side<0?1:3)-o.turns+4)%4;
  const chick=()=>basket(0);
  const lifted=()=>abs(o.turns)===2&&!o.motion;
  const verbs={ice:'Freeze the spring',fire:'Thaw the axle',bubble:'Lift a basket',
    water:'Weigh a basket down',luck:'Send a tailwind',gold:'Catch golden feathers'};
  const talents={
    ice:'Freeze the spray into a place to jump from.',
    fire:'Melt the ice holding the wheel still.',
    bubble:'Bubbles pull one side of the wheel up a quarter turn.',
    water:'A full basket pulls its side of the wheel down a quarter turn.',
    luck:'High above the axle, the chick can glide home on a tailwind.',
    gold:'Turn the firebird’s drifting feathers into a step of light.'
  };
  function start(){
    book.start({mode:'frozen',turns:0,angle:0,motion:null,thawed:-1,flight:-1,arrived:-1,
      baskets:[],bridge:false,bridgeTime:-1},'ice','fire');
    for(let i=0;i<4;i++){
      const a=i*PI*.5;
      const p=patch('platform',hub.x-hub.r*sin(a),hub.y+hub.r*cos(a),106);
      o.baskets.push(p.id);
    }
    o.axle=patch('platform',hub.x,574,73).id;
  }
  function aim(point){
    if(!book.available()||o.motion)return null;
    const kind=s.kind,x=hub.x;
    const hit=(x,y,w,h)=>!point||abs(x-point.x)<=w&&abs(y-point.y)<=h;
    const spot=(material,x,y)=>({kind,material,x,y});
    if(kind==='ice'&&abs(s.x-spring)<780&&hit(spring,617,232,140))return spot('spring',spring,609);
    if(kind==='fire'&&abs(s.x-x)<843&&hit(x,hub.y+23,131,137))return spot('hub',x,hub.y+23);
    if((kind==='water'||kind==='bubble')&&o.thawed>=0&&abs(s.x-x)<611){
      const dx=point?point.x-x:s.x-x;
      const side=abs(dx)<18?s.face:Math.sign(dx),index=which(side),p=basket(index);
      if(!hit(p.x,p.y,130,100))return null;
      return {...spot('basket',p.x,p.y+11),index,side,spin:kind==='water'?side:-side};
    }
    if(kind==='luck'&&lifted()&&s.x<=x+24&&x-s.x<683&&hit(x,chick().y-45,153,136))
      return {...spot('bird',x,chick().y-44),face:1};
    if(kind==='gold'&&o.flight>=0&&s.t-o.flight>=.8&&abs(s.x-feathers)<966&&hit(feathers,486,251,183))
      return spot('plume',feathers,486);
    return null;
  }
  function cast(point){
    const reason={
      ice:'Aim at the spray between the bank and the wheel.',
      fire:'Get close to the icy axle in the middle.',
      bubble:o.thawed<0?'The axle is frozen solid.':'Try one of the two side baskets.',
      water:o.thawed<0?'The axle is frozen solid.':'Choose a basket on the left or right.',
      luck:!lifted()?'The chick needs a takeoff from the top.':s.x>hub.x+24?
        'The nest is to the right. Stand left of the chick.':'Aim at the chick from the wheel.',
      gold:o.flight<0?'A flying firebird leaves a trail of gold.':'Aim at the feathers over the water.'
    };
    book.cast(aim(point),o.motion?'Let the wheel settle.':reason[s.kind]);
  }
  function resolve(a){
    switch(a.kind){
      case 'ice':patch('ice',spring,603,168);event('frost',a);break;
      case 'fire':o.thawed=s.t;o.mode='ready';event('boil',{x:a.x,base:a.y});break;
      case 'water':
      case 'bubble':
        o.motion={...a,at:s.t,start:o.turns};
        o.mode='turning';
        event(a.kind==='water'?'puddle':'capture',a);break;
      case 'luck':o.flight=s.t;o.mode='gliding';event('flap',a);break;
      case 'gold':
        o.bridge=true;o.bridgeTime=s.t;
        patch('light',feathers,486,179);
        event('reveal',a);break;
    }
  }
  function step(){
    if(s.done)return;
    book.advance(resolve);
    const m=o.motion;
    if(m){
      const f=sat((s.t-m.at-.28)/1.31);
      o.angle=(m.start+m.spin*ease(f))*PI*.5;
      for(let i=0;i<4;i++){
        const a=o.angle+i*PI*.5;
        book.move(basket(i),hub.x-hub.r*sin(a),hub.y+hub.r*cos(a));
      }
      if(f===1){
        o.turns+=m.spin;
        o.motion=null;
        o.mode=lifted()?'high':o.turns?'middle':'low';
        if(m.kind==='bubble')event('burst',basket(m.index));
        else event('puddle',basket(m.index));
        event(lifted()?'star':'dock',chick());
      }
    }
    if(o.flight>=0&&o.arrived<0&&s.t-o.flight>=2.48){
      o.arrived=s.t;o.mode='home';event('star',{x:L.prism,y:L.terrace-82});
    }
  }
  function after(){
    book.checkpoint();
    if(s.floor==='east'&&s.x>=L.prism-125&&o.arrived>=0){
      o.mode='together';book.finish();
    }
  }
  function hint(){
    if(o.pending||o.motion)return ['Watch the wheel. Which basket carries the little bird?'];
    if(!o.spent.ice)return ['The spray is too soft to stand on.','Freeze the spring with Frost and jump onto the ice.'];
    if(s.floor==='west')return ['The ice is close enough for a running jump.','Run to the edge and jump onto the ice.'];
    if(o.thawed<0)return ['What is holding the wheel still?','Use Blaze on the frozen axle.'];
    if(o.mode==='low')return ['The second turn undid the first.','Rewind once. Try the other side basket.'];
    if(o.mode==='ready')return ['What would make one side rise? What would pull it down?',
      'Cast Pip or Splash on either side basket. Watch where the chick goes.'];
    if(o.mode==='middle')return ['The chick needs one more lift. Which way must the wheel turn?',
      o.spent.bubble?'Use Splash on the empty basket opposite the chick.':'Lift the chick’s basket with Pip.'];
    if(o.flight<0)return ['The chick is high enough to glide. Which way is home?',
      'Stand left of the chick and give it a tailwind with Lucky.'];
    if(!o.bridge)return ['The chick left a little sunshine behind.','Catch the feathers with Gold.'];
    return ['Follow the firebird home.','Jump from the right basket to the rainbow, then to the nest on the bank.'];
  }
  function status(){
    return {...book.status(),mode:o.mode,turns:o.turns,angle:o.angle,flight:o.flight,
      chick:chick().id,foot:s.foot,high:lifted(),bridge:o.bridge};
  }
  const ui={
    atlas:'mill.png',hint:[143,9,504,494],look:[810,638,620,328],icon:[110,530,529,448],
    aim:'Lift the chick to the top of the wheel and help it fly home.',
    won:'Together again!',end:'Home safe',result:'Two firebirds in one warm nest.',
    viable:()=>o.bridge,
    coach(){
      if(o.mode==='turning')return o.motion.kind==='bubble'?'Bubbles lift one side.':'Water pulls one side down.';
      if(o.mode==='low')return 'The chick is back at the bottom. Rewind a turn.';
      if(o.mode==='middle')return 'Halfway up. Can you get the chick to the top?';
      if(o.mode==='high')return 'The chick needs a breeze toward its nest.';
      if(o.flight>=0)return o.bridge?'Jump across and visit the nest.':'Follow the trail of golden feathers.';
      if(o.mode==='ready')return 'Raise the chick to the top. Either side can turn the wheel.';
      return 'Raise the chick to the top of the frozen wheel.';
    },
    verb(id,point){
      const a=aim(point)||aim();
      if(a?.material==='basket')return (id==='bubble'?'Lift ':'Fill ')+(a.side<0?'left':'right')+' basket';
      if(id==='luck'&&lifted()&&s.x>hub.x+24)return 'Stand left of the chick';
      return verbs[id];
    }
  };
  function pan(){
    // Hold the axle in view during a turn. Follow the flight just far
    // enough to show where the trail begins, never leaving Lorelei offscreen.
    const left=s.x-540;
    const centered=min(700,Math.max(0,left));
    const far=ease((s.x-1520)/550);
    return centered+(left-centered)*far+(o.flight<0?0:150*ease((s.t-o.flight)/1.5)*(1-far));
  }
  return {start,aim,cast,step,after,hint,status,cargo:o,hub,basket,chick,spring,feathers,
    ui,pan,verbs,talents,noBoat:true,respawn:book.respawn,rewind:book.rewind};
}
if(typeof module!=='undefined')module.exports=makeMillPuzzle;
