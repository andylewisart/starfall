// Three pieces of the viaduct hang from one counterweight. Moving a
// section two marks transfers a mark to each of the others.
function railTransfer(levels,index,kind){
  const sign=kind==='bubble'?1:-1;
  return levels.map((v,i)=>v+sign*(i===index?2:-1));
}
function postPlan(levels,spent){
  if(levels.every(h=>!h))return [];
  for(const kind of ['bubble','water'])if(!spent[kind]){
    for(let i=0;i<3;i++){
      const tail=postPlan(railTransfer(levels,i,kind),{...spent,[kind]:true});
      if(tail)return [{kind,i},...tail];
    }
  }
  return null;
}
function makePostPuzzle(context){
  const {s,field,L,event}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {cargo:o}=book;
  const railY=572,railX=[1148,1484,1820],span=336,box={x:715,y:309},light={x:2176,y:505};
  const rail=i=>field.at(o.rails[i]),cab=()=>field.at(o.cab),at=h=>railY-h*29;
  const verbs={ice:'Freeze the mist',fire:'Fire the boiler',luck:'Gather the mail',
    bubble:'Lift one rail',water:'Weigh down a rail',gold:'Light the last span'};
  const talents={ice:'Freeze the mist at the first gap into an ice bridge.',
    fire:'Build steam in the little engine. Climb aboard to ride it.',
    luck:'Blow the loose letters into the engine before it leaves.',
    bubble:'Lift one track two notches. The other two go down one notch each.',
    water:'Lower one track two notches. The other two go up one notch each.',
    gold:'Catch the light of the last signal in a golden bridge.'};
  function start(){
    book.start({mode:'mail',engine:458,rate:0,cab:0,rails:[],move:null,levels:[-3,0,3],
      fire:-1,letters:-1,ice:-1,gold:-1,arrived:-1,aligned:-1,departed:false,lastStop:0},'luck','fire',252);
    o.cab=book.patch('platform',o.engine-67,491,63).id;
    o.rails=railX.map((x,i)=>book.patch('platform',x,at(o.levels[i]),span/2).id);
  }
  const ready=()=>o.letters>=0&&s.t-o.letters>=1.23&&o.ice>=0&&o.fire>=0;
  function choices(){
    if(!book.available()||o.move)return [];
    const kind=s.kind;
    let list=[];
    if(kind==='luck')list=[{...box,material:'mail'}];
    if(kind==='fire')list=[{x:o.engine+37,y:514,material:'engine'}];
    if(kind==='ice')list=[{x:792,y:596,material:'mist'}];
    if(kind==='gold')list=[{...light,material:'last'}];
    if(kind==='bubble'||kind==='water'){
      list=railX.map((x,i)=>({x,y:rail(i).y+15,material:'viaduct',i}))
        .sort((a,b)=>Math.abs(s.x-a.x)-Math.abs(s.x-b.x));
    }
    return list.filter(p=>Math.abs(s.x-p.x)<1025).map(p=>({...p,kind}));
  }
  function aim(point){
    if(!point)return choices()[0]||null;
    return choices().find(p=>Math.abs(p.x-point.x)<(p.i==null?166:span*.5)&&Math.abs(p.y-point.y)<119)||null;
  }
  function cast(point){
    const why={luck:'The letters are blowing above the engine.',ice:'Try the silver mist in the first gap.',
      fire:'Aim at the little engine.',gold:'Follow the track toward the last signal.',
      bubble:'Choose one of the three hanging rails.',water:'Choose one of the three hanging rails.'};
    book.cast(aim(point),o.move?'Let the rails settle.':why[s.kind]);
  }
  function resolve(a){
    switch(a.kind){
      case 'luck':o.letters=s.t;event('flap',a);break;
      case 'fire':o.fire=s.t;event('boil',{x:a.x,base:a.y});break;
      case 'ice':o.ice=s.t;book.patch('platform',792,railY,189);event('frost',a);break;
      case 'water':case 'bubble':
        o.move={at:s.t,kind:a.kind,i:a.i,goals:railTransfer(o.levels,a.i,a.kind)};
        event(a.kind==='water'?'puddle':'capture',a);break;
      case 'gold':o.gold=s.t;book.patch('light',2192,554,208);event('reveal',a);break;
    }
  }
  function step(dt){
    if(s.done)return;
    book.advance(resolve);
    if(o.move){
      const u=Math.min(1,(s.t-o.move.at)/.91),v=u*u*(3-2*u),m=o.move;
      railX.forEach((x,i)=>book.move(rail(i),x,at(o.levels[i]+v*(m.goals[i]-o.levels[i]))));
      if(u>=1){
        o.levels=m.goals;o.move=null;
        if(o.levels.every(h=>h===0)){
          o.aligned=s.t;event('star',rail(1));event('chime',{note:4});
        }else event('dock',rail(m.i));
      }
    }
    // A train will not roll over a gap, even if the driver has already
    // fired the boiler. Anyone on its roof rides with the car.
    if(!ready()){o.mode=o.move?'balance':'mail';return}
    const target=o.aligned<0?826:o.gold<0?1826:2734;
    if(o.lastStop!==target&&o.rate===0){
      o.lastStop=target;event('whistle');
    }
    const delta=target-o.engine;
    o.rate=Math.min(368,o.rate+dt*390,Math.sqrt(790*Math.max(0,delta)));
    o.engine+=Math.min(delta,dt*o.rate);
    const k=Math.max(0,Math.min(1,(o.engine-458)/243));
    const z=Math.max(0,Math.min(1,(o.engine-1920)/510));
    const y=615-43*k-69*z;
    book.move(cab(),o.engine-67,y-124);
    if(target===2734&&o.engine===target&&o.arrived<0){
      o.arrived=s.t;event('star',{x:3040,y:340});event('whistle');
    }
    o.mode=o.move?'balance':o.arrived>=0?'delivered':o.rate>0?'moving':
      o.aligned>=0?'signal':postPlan(o.levels,o.spent)?'viaduct':'tilted';
  }
  function after(){
    book.checkpoint();
    if(o.arrived>=0&&s.t-o.arrived>=1.4&&s.floor==='east'&&s.x>L.prism-144){
      o.mode='posted';book.finish();
    }
  }
  function hint(){
    if(o.move||o.pending)return ['Watch what moves when a spell lands.'];
    if(o.letters<0)return ['No post without the letters.','Use Lucky to sweep the letters into the train.'];
    if(o.ice<0)return ['The first span is missing.','Use Frost on the silver mist just past the engine.'];
    if(o.fire<0)return ['The train needs steam. You can ride on the roof.','Jump on the cab. Use Blaze on the boiler.'];
    if(o.aligned<0){
      const plan=postPlan(o.levels,o.spent);
      if(!plan)return ['The rails will not line up.','Rewind one cast and check the new heights.'];
      const {kind,i}=plan[0];
      return ['All three rails must meet the gold dotted line.',
        'Move one rail two marks. The other two go one mark the opposite way.',
        'Try '+L.names[kind]+' on the '+['left','middle','right'][i]+' rail.'];
    }
    if(o.gold<0)return ['What can bridge the last gap?','Head right. Use Gold by the tall signal lamp.'];
    return ['You can walk the track or ride the train.','Meet the train at the green postbox on the right.'];
  }
  function status(){return {...book.status(),mode:o.mode,engine:o.engine,aligned:o.aligned>=0,levels:[...o.levels],onRoof:s.foot===o.cab,posted:o.arrived>=0}}
  const ui={
    atlas:'nighttrain.png',hint:[0,512,512,512],look:[512,0,512,512],icon:[0,0,512,512],
    skyName:'Night train',aim:'Get the letters to the mountain postbox. You can ride on the engine.',
    won:'Special delivery!',result:'A letter for every window still glowing in the valley.',end:'Delivered',
    viable:()=>o.aligned>=0&&o.gold>=0&&ready(),
    verb(id,pt){
      const a=aim(pt)||aim();
      if(a?.i!=null)return (id==='bubble'?'Lift ':'Lower ')+['left','middle','right'][a.i]+' rail';
      return verbs[id];
    },
    coach(){
      if(o.letters<0)return 'Collect the flying letters for the midnight train.';
      if(o.ice<0)return 'The first bridge is missing. Only mist is left.';
      if(o.fire<0)return 'The engine needs steam. Hop on the roof for a ride.';
      if(o.move)return 'One rail moves two marks. Its neighbors move one.';
      if(o.mode==='tilted')return 'Uneven rails! Rewind one spell.';
      if(o.aligned<0)return 'Line up all three rails with the golden lights.';
      if(o.gold<0)return 'Catch the signal light over the final gap.';
      return o.arrived<0?'All aboard! Ride or follow the train.':'Meet the train by the green postbox.';
    }
  };
  return {start,aim,cast,step,after,hint,status,cargo:o,choices,rail,cab,railX,railY,box,light,span,ui,verbs,talents,
    noBoat:true,respawn:book.respawn,rewind:book.rewind};
}
if(typeof module!=='undefined')module.exports=Object.assign(makePostPuzzle,{postPlan,railTransfer});
