// The firefly can visit a flower only once. The same reach and landing
// rules drive aim previews, the real flight, and a hint from any position.
const groveReach={bubble:1,water:2,ice:1,luck:3,fire:2};
function groveLandings(index,lit,kind){
  const n=groveReach[kind];
  if(!n)return [];
  return [index+n,index-n].filter(i=>i>=0&&i<6&&!(lit&1<<i)&&(i!==5||lit===31));
}
function grovePlan(index,lit,spent){
  if(lit===63)return [];
  for(const kind of Object.keys(groveReach))if(!spent[kind]){
    for(const dest of groveLandings(index,lit,kind)){
      const tail=grovePlan(dest,lit|1<<dest,{...spent,[kind]:true});
      if(tail)return [{kind,dest},...tail];
    }
  }
  return null;
}
function makeGrovePuzzle(context){
  const {s,L,event,say}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {cargo:o}=book;
  const blooms=[0,1,2,3,4,5].map(i=>({x:835+i*220,y:282+Math.round(24*Math.cos(i*2.5)),i}));
  const home={x:2196,y:410},bed=589;
  const verbs={gold:'Call the fox'};
  const talents={gold:'When every flower glows, join the lights into a path to the den.'};
  for(const [k,n] of Object.entries(groveReach)){
    verbs[k]='Fly '+n+(n===1?' space':' spaces');
    const action={bubble:'Bubble ride',water:'Spring shower',ice:'Snow flurry',fire:'Warm draft',luck:'Tailwind'}[k];
    talents[k]=action+' · Hop the firefly '+n+(n===1?' bloom':' blooms')+' left or right. Land on a closed bud.';
  }
  function start(){
    book.start({mode:'firefly',lit:1,index:0,motion:null,path:[0],opened:[-9],called:-1},'bubble','water');
    for(const q of blooms)book.patch('platform',q.x,bed,111);
  }
  const canReach=p=>Math.abs(s.x-p.x)<990;
  function choices(){
    if(!book.available()||o.motion)return [];
    const kind=s.kind;
    if(kind==='gold')return o.lit===63&&canReach(blooms[5])?
      [{kind,...blooms[5],material:'lantern'}]:[];
    return groveLandings(o.index,o.lit,kind).map(i=>blooms[i]).filter(canReach)
      .sort((a,b)=>s.face*(b.x-a.x)).map(q=>({...q,kind,material:'bud'}));
  }
  function aim(point){
    return choices().find(q=>!point||Math.abs(point.x-q.x)<108&&Math.abs(point.y-q.y)<122)||null;
  }
  function cast(point){
    const target=aim(point);
    const n=groveReach[s.kind];
    const why=o.motion?'Let the firefly land.':s.kind==='gold'?
      o.lit===63?'Cast on the last blossom near the den.':'Light all six flowers before you call the fox.':
      !groveLandings(o.index,o.lit,s.kind).length?
        Math.abs(5-o.index)===n&&o.lit!==31?'Save the flower by the fox den for last.':'That leap needs a dark bud to land on.':
        choices().length?'Aim at the sparkling bud.':'Walk closer to the next bud.';
    book.cast(target,why);
  }
  function resolve(a){
    if(a.kind==='gold'){
      o.called=s.t;o.mode='guide';
      book.patch('light',home.x,532,112);
      event('reveal',home);return;
    }
    o.mode='hop';
    o.motion={from:o.index,to:a.i,at:s.t,duration:.39+.145*groveReach[a.kind],kind:a.kind};
    event(({bubble:'capture',water:'puddle',ice:'frost',luck:'flap',fire:'boil'})[a.kind],{...a,base:a.y});
  }
  function step(){
    if(s.done)return;
    book.advance(resolve);
    const m=o.motion;
    if(!m||s.t<m.at+m.duration)return;
    o.motion=null;o.index=m.to;o.path.push(m.to);o.lit|=1<<m.to;o.opened[m.to]=s.t;
    event('star',blooms[m.to]);event('chime',{note:m.to});
    o.mode=o.lit===63?'bloom':grovePlan(o.index,o.lit,o.spent)?'firefly':'stranded';
    if(o.mode==='stranded')say('No way through from here. Rewind one hop.',3);
  }
  function after(){
    book.checkpoint();
    if(o.called>=0&&s.t-o.called>=4.15&&s.floor==='east'&&s.x>L.prism-175){
      o.mode='home';book.finish();
    }
  }
  function hint(){
    if(o.motion||o.pending)return ['Each landing lights one flower. The firefly cannot land there twice.'];
    if(o.called>=0)return ['The fox is following the lights.','Jump across the bright path and meet the fox at the tree.'];
    const plan=grovePlan(o.index,o.lit,o.spent);
    if(!plan)return ['The firefly has no way to finish.','Rewind once and check the dark flowers again.'];
    if(!plan.length)return ['The six flowers are ready.','Stand by the last flower. Use Gold to wake the little fox.'];
    const {kind,dest}=plan[0];
    const where=dest<o.index?'left':'right';
    return ['Hop over open flowers. Save the last bud for the end.',
      'Try a hop of '+groveReach[kind]+' to the '+where+'.',
      (canReach(blooms[dest])?'':'Step closer. ')+'Use '+L.names[kind]+' on flower '+(dest+1)+', counting from the left.'];
  }
  const ui={
    atlas:'fox.png',skyName:'Foxfire',hint:[1024,512,512,512],look:[512,512,512,512],icon:[0,0,512,512],
    aim:'Light every bloom once. Finish at the flower nearest the den.',
    won:'Home by firefly!',result:'The fox curled up before the last light went out.',end:'Tucked in',
    viable:()=>o.called>=0,
    coach(){
      if(o.called>=0)return 'Follow the fox across the last gap to the den.';
      if(o.mode==='stranded')return 'No route left. Rewind a hop and try a different leap.';
      if(o.lit===63)return 'All six lanterns glow. Use Gold to call the fox.';
      if(s.x<600&&o.lit===1)return 'Land on every bud once. Save the far right for last.';
      return o.path.length+' / 6 lit · Hop left or right. Finish on flower 6.';
    },
    verb(k,pt){
      const a=aim(pt)||aim();
      if(k==='gold'||!a)return verbs[k];
      return verbs[k]+' '+(a.i<o.index?'left':'right');
    }
  };
  function status(){return {...book.status(),mode:o.mode,lit:o.lit,index:o.index,path:[...o.path],flying:!!o.motion}}
  function pan(){return s.x<1110?Math.max(0,Math.min(595,s.x-239)):Math.max(595,s.x-515)}
  return {start,aim,cast,step,after,hint,status,ui,verbs,talents,cargo:o,choices,pan,bed,blooms,home,
    noBoat:true,respawn:book.respawn,rewind:book.rewind,wingHeight:()=>146};
}
if(typeof module!=='undefined')module.exports=Object.assign(makeGrovePuzzle,{grovePlan,groveLandings,groveReach});
