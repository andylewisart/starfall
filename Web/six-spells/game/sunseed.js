// The ferry has its own spell economy. The crossing still owns all foot,
// jump, landing, ice and light-platform collisions. Only spells are scarce.
function makeSunseedPuzzle(context){
  const {s,L,ship,field,wind,event,place,bolt,say,held}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {sin,min,max,abs,PI}=Math,clamp=x=>min(1,max(0,x));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  const dock=1120,stop=1610,bowl=473,near=(dock+L.west)/2,far=(stop+L.deck+L.east)/2;
  const {cargo,patch,rewind}=book;
  const shelf=()=>field.patches.find(p=>p.grade);
  const cloud=()=>field.patches.find(p=>p.type==='mist'||p.type==='light');
  const verbs={bubble:'Carry a loose seed',ice:'Freeze water',water:'Fill a basin',
    luck:'Push a sail',fire:'Make mist',gold:'Make a light step'};
  const talents={
    bubble:'Pip wraps loose cargo in a bubble. It follows you even if you switch dragons.',
    ice:'Frost freezes flowing water into a slide or still water into a low shelf.',
    water:'Splash fills an empty basin. Anything that floats will rise.',
    luck:'Lucky sends the boat downriver. Check what’s on board first.',
    fire:'Blaze turns a patch of river into rising mist. Choose where to heat it.',
    gold:'Gold weaves mist into one solid step of light that stays in place.'
  };
  function start(){
    book.start({mode:'rooted',x:bowl,y:L.bank-69,fill:-1,roll:-1,catchAt:-1,setSail:-1},'bubble','water',240);
    ship.x=dock;
  }
  function respawn(){
    const {perch}=cargo;
    if(perch&&field.at(perch)){
      const p=field.at(perch);
      place(p.x,field.top(p,p.x),'light');s.foot=perch;
    }else if(s.checkpoint==='east')place(L.east+110,L.terrace,'east');
    else if(s.checkpoint==='boat')place(ship.x+L.deck*.56,ship.y,'boat');
    else place(335,L.bank,'west');
    if(cargo.mode==='held'){cargo.x=s.x-88;cargo.y=s.y-83}
    say('Try that jump again. Your progress is safe.',2);
  }
  function aim(point){
    if(s.done||s.miss||!s.floor||cargo.spent[s.kind]||cargo.pending)return null;
    const target=(material,x,y)=>({material,x,y,kind:s.kind});
    const hit=(x,y,w,h)=>!point||abs(x-point.x)<=w&&abs(y-point.y)<=h;
    if(s.kind==='water'){
      if(s.x<860&&hit(bowl,L.bank-51,156,100))return target('basin',bowl,L.bank-51);
    }else if(s.kind==='bubble'){
      if(cargo.mode==='aboard'&&abs(s.x-cargo.x)<385&&hit(cargo.x,cargo.y,88,93))
        return target('seed',cargo.x,cargo.y);
    }else if(s.kind==='luck'){
      const x=ship.x+L.deck*.6,y=ship.y-148;
      if(abs(x-s.x)<1210&&hit(x,y,241,176))return target('sail',x,y);
    }else if(s.kind==='gold'){
      const p=cloud();
      if(p&&abs(p.x-s.x)<989&&hit(p.x,p.y,p.r+60,145))return target('mist',p.x,p.y);
    }else{
      if(s.kind==='ice'&&cargo.mode==='afloat'&&s.x<1020&&hit(bowl+64,L.bank-10,229,137))
        return target('spill',L.west,L.bank);
      // Two pools of churning water. A click deliberately chooses a pool;
      // the wand button uses the one on the side Lorelei is facing.
      const water=x=>abs(x-s.x)<1025&&hit(x,L.water,254,120);
      const ahead=s.floor==='west'||s.x<dock-8||s.face<0&&s.x<stop+L.deck?near:far;
      for(const x of [ahead,ahead===near?far:near]){
        if((point||x===ahead)&&water(x))return target('river',x,L.water);
      }
    }
    return null;
  }
  function cast(point){
    const kind=s.kind;
    if(cargo.spent[kind]){say(L.names[kind]+' has used this cast. Rewind to get it back.');return}
    if(!s.floor){say('Land first to cast.');return}
    if(cargo.pending)return;
    const a=aim(point);
    if(!a){
      const missing=kind==='bubble'&&(cargo.mode==='rooted'||cargo.mode==='afloat')?'The bowl still holds the seed. Pip can carry it loose.':
        kind==='gold'&&!cloud()?'Gold needs mist to catch the sunlight.':
        kind==='water'?'Aim at the empty bowl.':kind==='bubble'?'Move closer to the loose seed.':
        kind==='luck'?'Aim at the red sail.':kind==='gold'?'Aim at the cloud of mist.':'Aim at the river.';
      say(missing,2.7);return;
    }
    // One pre-cast checkpoint per charge. No per-frame recording or time limit.
    book.spend(kind);
    if(abs(a.x-s.x)>35)s.face=a.x>s.x?1:-1;
    if(kind==='fire')s.fireUntil=s.t+.62;
    const sail=a.material==='sail';
    bolt(a.x,a.y,kind,sail);s.shot.material=a.material;
    if(kind==='gold')s.shot.follow=cloud().id;
    const delay=sail?max(.15,abs(a.x-s.x)/wind.speed):(kind==='gold' ? .23 : .18);
    cargo.pending={...a,at:s.t+delay};
  }
  function resolve(a){
    switch(a.kind){
      case 'water':
        cargo.mode='afloat';cargo.fill=s.t;event('puddle',a);break;
      case 'ice':
        if(a.material==='spill'){
          const p=patch('ice',near,L.bank,(dock-L.west)/2);
          p.grade=(L.water-38-L.bank)/(dock-L.west);
          cargo.mode='rolling';cargo.roll=max(cargo.fill+.45,s.t+.24);
        }else patch('ice',a.x,L.water-34,208);
        event('frost',a);break;
      case 'luck':
        ship.wind=cargo.setSail=s.t;ship.driven=true;
        if(s.floor==='west'||s.floor==='shelf')say('The boat is leaving without you! Rewind to call it back.',3.3);
        break;
      case 'bubble':
        cargo.catchAt=s.t;cargo.mode='held';event('capture',a);break;
      case 'fire':{
        const p=patch('mist',a.x,L.water-14,190);p.minY=580;
        event('boil',p);break;
      }
      case 'gold':{
        const p=cloud();
        p.type='light';p.born=s.t;p.startY=p.y;
        event('reveal',p);break;
      }
    }
  }
  function step(dt){
    if(s.done){
      if(s.t-s.finish>=.62&&!cargo.planted){
        cargo.planted=true;cargo.x=L.prism;cargo.y=L.terrace-65;event('plant');
      }
      if(s.t-s.finish>=1.37&&!cargo.bloom){cargo.bloom=true;event('win')}
      return;
    }
    if(cargo.pending&&s.t>=cargo.pending.at){
      const a=cargo.pending;cargo.pending=null;resolve(a);
    }
    if(ship.driven&&!ship.beached){
      const u=(s.t-cargo.setSail)/2.12,last=ship.x;
      ship.x=dock+(stop-dock)*ease(u);
      ship.v=dt?(ship.x-last)/dt:0;
      if(u>=1){ship.v=0;ship.beached=true;event('dock')}
    }
    const p=cloud();
    if(p?.type==='light')p.y=p.startY+(p.minY-p.startY)*ease((s.t-p.born)/.32);
    const t=s.t;
    if(cargo.mode==='afloat'||cargo.mode==='rolling'){
      const f=ease((t-cargo.fill)/.45);
      cargo.x=bowl+43*f;cargo.y=L.bank-69-19*f+f*3*sin(t*4);
      if(cargo.mode==='rolling'&&t>cargo.roll){
        const age=t-cargo.roll,origin=bowl+43;
        cargo.x=origin+min(665,age*212+age*age*168);
        const flat=clamp((cargo.x-origin)/(L.west-origin));
        cargo.y=L.bank-88+56*flat*flat+max(0,cargo.x-L.west)*shelf().grade;
        if(cargo.x>=dock){
          if(ship.x>cargo.x+9){
            cargo.mode='adrift';cargo.y=L.water-17;
            event('puddle',cargo);say('The seed missed the boat. Rewind the gust.',4);
          }else{
            cargo.mode='aboard';cargo.landed=t;event('star',cargo);
          }
        }
      }
    }
    if(cargo.mode==='adrift')cargo.y=L.water-16+4*sin(4*t);
    if(cargo.mode==='aboard'){
      const u=clamp((t-cargo.landed)/.56);
      cargo.x=ship.x+4+226*(1-(1-u)**2);
      cargo.y=ship.y-32-10*sin(u*PI*2)*(1-u);
    }
    if(cargo.mode==='held'){
      const f=1-Math.exp(-dt*9);
      cargo.x+=(s.x-95*s.face-cargo.x)*f;
      cargo.y+=(s.y-80+8*sin(4*t)-cargo.y)*f;
    }
  }
  function after(){
    if(s.floor==='light')cargo.perch=s.foot;
    else if(s.floor==='boat'||s.floor==='west'||s.floor==='east'){
      cargo.perch=null;s.checkpoint=s.floor;
    }
    if(s.floor!=='east'||s.x<L.prism-106)return;
    if(cargo.mode!=='held'){
      if(!cargo.warning){say('The flower is waiting for its sunseed.',3);cargo.warning=true}
      return;
    }
    cargo.mode='planted';s.finish=s.t;s.done=true;
    s.vx=s.vy=s.wand=0;s.face=1;held.clear();
  }
  function hint(){
    const p=cloud();
    if(cargo.mode==='planted')return ['The sun lotus is in bloom!'];
    if(ship.driven&&(s.checkpoint==='west'||!ship.aboard)||cargo.mode==='adrift')
      return ['The boat and its passengers belong together.','Rewind until the sail is still. Bring Lorelei and the seed aboard.'];
    if(cargo.spent.ice&&!shelf())return ['The ice is too low for the seed to roll onto it.','Rewind Frost. Fill the bowl first, then freeze the spill.'];
    if(p&&p.x===near)return ['Look at the gap beyond the sailboat. You’ll need light there.','Rewind to save Blaze for the far side of the ferry.'];
    if(cargo.mode==='rooted')return ['How could you float the seed up to the spout?','Fill the bronze basin with Splash.'];
    if(cargo.mode==='afloat')return ['The water runs downhill. Can you make a slide?','Freeze the spill with Frost beside the bowl.'];
    if(cargo.mode==='rolling')return ['Watch where the seed lands.','Walk down the ice to join the seed.'];
    if(s.checkpoint==='west')return ['The ferry needs a passenger too.','Walk right down the ice to board the boat.'];
    if(cargo.mode==='aboard')return ['The seed rolls, but can it jump with you?',s.floor==='east'||s.floor==='light'?
      'Jump left to the boat. Use Pip beside the seed.':'Use Pip on the loose seed so it follows you.'];
    if(!ship.driven)return ['What could fill that red sail?','Cast Lucky’s wind on the boat.'];
    if(!ship.beached)return ['The ferry is moving toward the garden.'];
    if(!p)return ['Mist catches the sun. Where could you make a cloud?','Face right on the boat. Use Blaze on the water ahead.'];
    if(p.type==='mist')return ['Can you turn that cloud into solid light?','Shine Gold’s wand on the mist.'];
    if(s.floor==='east')return ['The purple flower has a space in its middle.','Walk right to plant the seed beside Pebble.'];
    return ['A rainbow can carry both of you.','Run right and jump from the bow to the light. Jump once more to the garden.'];
  }
  function status(){
    return {seed:cargo.mode,x:cargo.x,y:cargo.y,...book.status()};
  }
  return {start,respawn,rewind,aim,cast,step,after,hint,status,cargo,verbs,talents,bowl,dock,near,far};
}
if(typeof module!=='undefined')module.exports=makeSunseedPuzzle;
