// Bits run left to right, from the first lantern to the fifth. Every
// preview, spell, animation and hint uses these same physical footprints.
const moonPatterns={
  fire:[1,2,4,8,16],
  ice:[1,2,4,8,16],
  water:[3,6,12,24],
  luck:[5,10,20]
};
function moonTurn(lights,lock,kind,mask){
  if(!moonPatterns[kind]?.includes(mask))return null;
  if(kind==='ice')return lights&mask?{lights,lock:mask}:null;
  if(kind==='fire'&&lights&mask)return null;
  return {lights:lights^(mask&~lock),lock};
}
// Search at hint time only. There are just four one-use lamp spells.
// Re-evaluate after each move, including when the player has rewound.
function moonPlan(lights,lock,spent){
  if(lights===31)return [];
  for(const [kind,options] of Object.entries(moonPatterns)){
    if(spent[kind])continue;
    for(const mask of options){
      const a=moonTurn(lights,lock,kind,mask);
      if(!a)continue;
      const tail=moonPlan(a.lights,a.lock,{...spent,[kind]:true});
      if(tail)return [{kind,mask},...tail];
    }
  }
  return null;
}
function makeMothPuzzle(context){
  const {s,L,field,event,say}=context;
  const book=(typeof module!=='undefined'?require('./spellbook.js'):makeSpellbook)(context);
  const {cargo:o,patch}=book;
  const {min,max,round,floor,abs,sin}=Math;
  const clip=(x,a,b)=>max(a,min(b,x));
  const ease=v=>{const q=clip(v,0,1);return q*q*(3-2*q)};
  const first=1142,spacing=164,deck=483,center=first+2*spacing;
  const lamps=Array.from({length:5},(_,i)=>({x:first+spacing*i,y:257,bit:1<<i}));
  const lift=()=>field.at(o.lift);
  const verbs={bubble:'Float the island',fire:'Light one',ice:'Protect one light',
    water:'Flip two neighbors',luck:'Flip two, skip the middle',gold:'Call the moonmoths'};
  const talents={
    bubble:'Float the little island up to the five lanterns. You can ride it.',
    fire:'Blaze lights one dark lantern.',
    ice:'Frost keeps one lit star safe. Other spells skip a frozen star.',
    water:'Splash flips two neighboring lanterns. Dark becomes light and light becomes dark.',
    luck:'Lucky flips two lanterns with a space between them. The one in the middle stays as it is.',
    gold:'When all five lanterns shine, call the moonmoths to lift the last two islands.'
  };
  function start(){
    book.start({mode:'sleep',lights:4,lock:0,lifted:-1,gather:-1,lastMask:0,
      lastAt:-10,lastKind:'',litAt:-1,moved:[-5,-5,-5,-5,-5],ledges:[]},'bubble','fire');
    o.lift=patch('platform',818,681,108).id;
    o.balcony=patch('platform',center,deck,420).id;
  }
  const near=()=>s.x>=first-245&&s.x<=first+4*spacing+245;
  function number(mask){
    const numbers=[];
    for(let i=0;i<lamps.length;i++)if(mask&lamps[i].bit)numbers.push(i+1);
    return numbers.join(' + ');
  }
  function aim(point,touch=false){
    if(!book.available())return null;
    // A finger on the balcony is walking beneath the lanterns.
    if(touch&&point&&Math.abs(point.x-center)<=420&&point.y>=deck-44&&point.y<=deck+72)return null;
    const kind=s.kind,hit=(x,y,w,h)=>!point||abs(x-point.x)<=w&&abs(y-point.y)<=h;
    if(kind==='bubble'){
      if(!hit(818,681,174,140))return null;
      return {kind,material:'isle',x:818,y:681};
    }
    if(!near())return null;
    if(kind==='gold'){
      if(o.lights!==31||!hit(center,326,546,235)&&!hit(2080,643,193,138))return null;
      return {kind,material:'choir',x:center,y:249};
    }
    if(!hit(center,330,spacing*2.67,191))return null;
    const u=((point?.x??s.x)-first)/spacing;
    const i=kind==='water'?clip(floor(u+.001),0,3):kind==='luck'?clip(round(u)-1,0,2):clip(round(u),0,4);
    const mask=moonPatterns[kind][i];
    const x=lamps[i].x+(kind==='water'?.5:kind==='luck'?1:0)*spacing;
    return {kind,material:'lamp',x,y:lamps[i].y,mask};
  }
  function cast(point){
    const a=aim(point);
    if(a?.mask&&!moonTurn(o.lights,o.lock,a.kind,a.mask)){
      say(s.kind==='ice'?'Frost protects a star that’s already lit.':'That star is already on. Choose a dark one.');
      return;
    }
    const reason=s.kind==='bubble'?'Aim for the low island in the water.':
      !near()?'Move closer to the five lanterns.':s.kind==='gold'&&o.lights!==31?
      'The moths are waiting for all five lights.':'Aim at the lanterns.';
    book.cast(a,reason);
  }
  function resolve(a){
    if(a.kind==='bubble'){
      o.mode='rising';o.lifted=s.t;event('capture',a);
    }else if(a.kind==='gold'){
      o.mode='choir';o.gather=s.t;
      event('reveal',a);
    }else{
      const next=moonTurn(o.lights,o.lock,a.kind,a.mask);
      o.lastMask=a.mask;o.lastKind=a.kind;o.lastAt=s.t;
      for(const [i,p] of lamps.entries()){
        if((next.lights^o.lights)&p.bit)o.moved[i]=s.t;
      }
      Object.assign(o,next);
      if(a.kind==='ice')event('frost',a);
      else if(a.kind==='water')event('puddle',a);
      else if(a.kind==='fire')event('star',a);
      if(o.lights===31){
        o.mode='awake';o.litAt=s.t;event('reveal',{x:center,y:257});
      }else if(Object.keys(moonPatterns).every(id=>o.spent[id]))o.mode='dark';
    }
  }
  function step(){
    if(s.done)return;
    book.advance(resolve);
    if(o.lifted>=0){
      const p=lift(),u=ease((s.t-o.lifted-.15)/1.03);
      book.move(p,818,681-u*(126+4*sin(2.17*s.t)));
      if(u===1&&o.mode==='rising')o.mode='lamps';
    }
    if(o.gather>=0){
      for(let i=0;i<2;i++){
        const elapsed=s.t-o.gather-.48-i*.29;
        if(elapsed<0)continue;
        const x=2053+237*i;
        if(!o.ledges[i]){
          o.ledges[i]=patch('platform',x,722,i?102:96).id;
          event('puddle',{x,y:705});
        }
        const f=ease(elapsed/.95);
        book.move(field.at(o.ledges[i]),x,722-(286+i*51+sin(s.t*2.3+i*1.84)*7)*f);
        if(i===1&&f===1)o.mode='cross';
      }
    }
  }
  function after(){
    book.checkpoint();
    if(o.gather>=0&&s.floor==='east'&&s.x>=L.prism-130){
      o.mode='sanctuary';book.finish();
    }
  }
  function hint(){
    if(!o.spent.bubble)return ['The low island could use a lift.','Float it up with Pip. You can stand on it first.'];
    if(o.gather>=0)return ['Follow the moths to the crescent.','Jump right across the moon stones, then walk to the big moon.'];
    if(s.x<first-175)return ['The lanterns are up high.','Jump from the rising island to the long balcony.'];
    if(o.lights===31)return ['Five stars are singing. Who could call the moths?','Cast Gold at the lanterns.'];
    const route=moonPlan(o.lights,o.lock,o.spent);
    if(!route)return ['Those spells can’t light every star now.','Rewind one spell and ask for another hint.'];
    const {kind,mask}=route[0];
    const firstHit=lamps.findIndex(p=>p.bit&mask)+1;
    const aimAt=kind==='luck'?firstHit+1:firstHit;
    const tip='From the left, aim '+L.names[kind]+' at lamp '+aimAt+'.'+
      (kind==='luck'?' Wind hits '+number(mask)+'.':kind==='water'?' Water hits '+number(mask)+'.':'');
    return [({
      fire:'Find a dark lamp that the other spells can leave alone.',
      ice:'Freeze a light you need to keep, even when a wave or gust hits it.',
      water:'A ripple flips two lights side by side. Ice can keep one safe.',
      luck:'A gust skips the middle lamp. Watch which stars it touches.'
    })[kind],tip];
  }
  function status(){
    const target=aim();
    return {...book.status(),mode:o.mode,lights:o.lights,protected:o.lock,
      preview:target?.mask||0,foot:s.foot,raised:o.ledges.length};
  }
  const ui={
    atlas:'moth.png',skyName:'Moonlake',icon:[88,68,724,435],look:[883,516,509,480],
    hint:[969,7,348,479],aim:'Light all five stars to lead the moonmoths home.',
    won:'The moonmoths are home!',end:'All aglow',result:'Five lanterns shine across the lake.',
    viable:()=>o.gather>=0,
    verb(id,point){
      const a=aim(point)||aim();
      if(!a?.mask)return verbs[id];
      const m=a.mask,n=number(m);
      if(id==='fire')return m&o.lights?'Choose a dark lamp':'Light lamp '+n;
      if(id==='ice')return m&o.lights?'Protect lamp '+n:'Choose a lit lamp';
      const on=m&~o.lights,off=m&o.lights&~o.lock;
      return [on&&'Light '+number(on),off&&'Dim '+number(off),m&o.lock&&'Keep '+number(o.lock)].filter(Boolean).join(' · ');
    },
    coach(){
      if(o.gather>=0)return 'Follow the moths to the crescent moon.';
      if(o.lights===31)return 'All five stars shine. Call the moths home!';
      if(o.mode==='dark')return 'Some stars are still dark. Rewind a spell.';
      if(s.x<first-245)return o.lifted<0?'Light all five stars to guide the moths home.':'Jump up to the lantern balcony.';
      if(s.kind==='water')return 'Water flips two neighbors. Frozen stars stay on.';
      if(s.kind==='luck')return 'Wind skips the middle lamp. Frozen stars stay on.';
      if(s.kind==='ice')return 'Freeze a glowing star to keep its light safe.';
      return 'Light all five stars. Move below a lamp or tap it.';
    }
  };
  // Keep the complete pattern visible when walking between the lamps.
  function pan(){
    const u=ease((s.x-770)/442),v=ease((s.x-1790)/435);
    return s.x-540+(center-800-s.x+540)*u*(1-v);
  }
  const wingHeight=()=>near()&&s.floor?86:null;
  return {cargo:o,start,aim,cast,step,after,hint,ui,pan,wingHeight,lamps,lift,center,deck,
    talents,verbs,status,noBoat:true,respawn:book.respawn,rewind:book.rewind};
}
if(typeof module!=='undefined')module.exports=Object.assign(makeMothPuzzle,{moonPatterns,moonTurn,moonPlan});
