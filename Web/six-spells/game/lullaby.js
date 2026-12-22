// A song is a route through five heights. Ring three fixed chimes in
// passing. The musician and the platformer follow the same path.
const whaleIntervals={bubble:2,fire:1,luck:0,ice:-2,water:-1};
const whaleChimes={2:2,3:1,5:0};
function whaleNext(col,level,kind){
  const next=level+whaleIntervals[kind];
  if(!Number.isFinite(next)||Math.abs(next)>2||col>=5)return null;
  return {col:col+1,level:next,miss:whaleChimes[col+1]!=null&&whaleChimes[col+1]!==next};
}
function whalePlan(col,level,spent){
  if(col===5)return [];
  for(const kind of Object.keys(whaleIntervals))if(!spent[kind]){
    const step=whaleNext(col,level,kind);
    if(!step||step.miss)continue;
    const tail=whalePlan(step.col,step.level,{...spent,[kind]:true});
    if(tail)return [kind,...tail];
  }
  return null;
}
function makeLullabyPuzzle(context){
  const {s,L,field,event,say}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {cargo:o}=book;
  const x=i=>810+279*i,y=height=>351-height*63;
  const point=(col,level)=>({x:x(col),y:y(level)});
  const chimes=Object.entries(whaleChimes).map(([i,h])=>({...point(+i,h),i:+i,level:h}));
  const verbs={bubble:'Up two',fire:'Up one',luck:'Fly straight',ice:'Down two',water:'Down one',gold:'Sing to Mama'};
  const talents={bubble:'A bubble lifts the calf two notes.',fire:'Warm air lifts the calf one note.',
    luck:'A tailwind carries the calf straight on.',ice:'Ice makes the calf dive two notes.',
    water:'Follow the falling rain down one note.',gold:'Send all three bells singing across the sky.'};
  function cloud(col,level){
    const p=book.patch('platform',x(col),y(level)+219,114);
    o.clouds.push(p.id);
  }
  function start(){
    book.start({mode:'listen',col:0,level:0,path:[0],clouds:[],flight:null,song:-1,played:0,
      rang:0,rings:[-6,-6,-6,-6,-6,-6]},'bubble','luck');
    cloud(0,0);
  }
  function target(){
    if(!book.available()||o.flight||o.mode==='miss')return null;
    const kind=s.kind;
    if(kind==='gold')return o.col===5&&o.rang===3?{kind,material:'shell',...point(5,0)}:null;
    const step=whaleNext(o.col,o.level,kind);
    return step?{kind,...step,material:'song',...point(step.col,step.level)}:null;
  }
  function aim(pt){
    const a=target();
    if(!a||Math.abs(a.x-s.x)>1040)return null;
    if(pt&&Math.hypot(a.x-pt.x,a.y-pt.y)>121&&Math.hypot(x(o.col)-pt.x,y(o.level)-pt.y)>91)return null;
    return a;
  }
  function cast(pt){
    const a=target();
    book.cast(aim(pt),o.flight?'Let the calf finish that note.':o.mode==='miss'?'That note missed. Rewind once.':
      a?Math.abs(a.x-s.x)>1040?'Jump along the clouds to catch up.':'Aim at the little whale or the next note.':
      s.kind==='gold'?'Ring the three bells before calling Mama.':'That note is outside the five strings. Try a different dragon.');
  }
  function resolve(a){
    if(a.kind==='gold'){
      o.song=s.t;o.mode='chorus';event('reveal',a);
      return;
    }
    o.mode='singing';o.flight={...a,at:s.t};
    if(a.kind==='bubble')event('capture',a);
    if(a.kind==='water')event('puddle',a);
    if(a.kind==='ice')event('frost',a);
    if(a.kind==='fire')event('boil',{x:a.x,base:a.y});
  }
  function step(){
    if(s.done)return;
    book.advance(resolve);
    const m=o.flight;
    if(o.song>=0&&o.played<6&&s.t-o.song>o.played*.29){
      event('chime',{note:o.path[o.played++]+2});
      if(o.played===6)event('answer');
    }
    if(!m||s.t-m.at<.84)return;
    o.flight=null;o.col=m.col;o.level=m.level;o.path.push(m.level);
    event('chime',{note:m.level+2});
    if(m.miss){
      o.mode='miss';
      say(m.level>whaleChimes[m.col]?'Too high! Rewind and try a lower note.':'Too low! Rewind and try a higher note.',3.4);
      return;
    }
    cloud(o.col,m.level);
    if(whaleChimes[o.col]!=null){
      o.rings[o.col]=s.t;o.rang++;event('star',m);
    }
    o.mode=o.col===5?'call':whalePlan(o.col,o.level,o.spent)?'listen':'stuck';
  }
  function after(){
    book.checkpoint();
    if(o.song>=0&&s.t-o.song>=3.2&&s.floor==='east'&&s.x>L.prism-178){
      o.mode='harmony';book.finish();
    }
  }
  function hint(){
    if(o.pending||o.flight)return ['Listen for the bell. Each good note leaves a cloud.'];
    if(o.song>=0)return ['Follow the clouds.','Jump over to the family on the far shore.'];
    if(o.mode==='miss')return ['The whale needs to swim through the bell.','Rewind and watch the height of the next note.'];
    const plan=whalePlan(o.col,o.level,o.spent);
    if(!plan)return ['You need a note that has already been used.','Rewind one spell. Try another order.'];
    if(!plan.length)return ['Who can carry the song to Mama?','Use Gold close to the last bell.'];
    return ['The next bell is '+(chimes[o.rang].i-o.col===1?'one move away.':'two moves away.'),
      'Try '+L.names[plan[0]]+' here. '+talents[plan[0]]];
  }
  const ui={
    atlas:'whale.png',hint:[1101,489,421,521],look:[0,0,681,480],icon:[690,188,380,236],
    skyName:'Star tide',aim:'Lead the lost calf through three bells. Each note makes a cloud.',
    won:'A song for two',result:'Listen. Someone is singing back.',end:'In tune',
    viable:()=>o.song>=0,
    coach(){
      if(o.song>=0)return 'Follow the song across the clouds to Mama.';
      if(o.mode==='miss')return 'Missed a bell. Rewind the last note.';
      if(o.mode==='stuck')return 'You need a different melody. Rewind a note.';
      if(o.col===5)return 'Three bells! Send their song to Mama with Gold.';
      if(x(o.col+1)-s.x>1040)return 'Catch up to the little whale. Jump along the clouds.';
      if(s.x-x(o.col+1)>1040)return 'Go left to find the little whale.';
      return o.rang+' / 3 bells · '+(chimes[o.rang].i-o.col===1?'Swim straight through the next bell.':'Reach the next bell in two notes.');
    }
  };
  function pan(){
    const desired=x(Math.min(o.col+2,5))-1160;
    return Math.min(s.x-241,Math.max(s.x-688,desired));
  }
  function status(){return {...book.status(),mode:o.mode,rang:o.rang,path:[...o.path],flying:!!o.flight}}
  return {start,aim,cast,step,after,hint,status,ui,verbs,talents,cargo:o,pan,x,y,point,chimes,
    cloudAt:i=>field.at(o.clouds[i]),wingHeight:()=>137,noBoat:true,respawn:book.respawn,rewind:book.rewind};
}
if(typeof module!=='undefined')module.exports=Object.assign(makeLullabyPuzzle,{whalePlan,whaleNext,whaleChimes});
