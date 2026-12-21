// Save the world once per accepted spell. A retry only replaces Lorelei,
// whereas a rewind restores the moving surfaces and the spell in her hand.
function makeSpellbook({s,L,ship,stars,held,field,wind,place,say,event,bolt}){
  const cargo={},steps=[];
  function replace(obj,source){
    for(const k of Object.keys(obj))delete obj[k];
    Object.assign(obj,source);
  }
  function start(initial,kind,partner,x=245){
    steps.length=stars.length=0;
    s.t=0;ship.x=-L.width;
    place(x,L.bank,'west');
    s.kind=kind;s.partner=partner;
    replace(cargo,{serial:0,spent:{},pending:null,perch:null,...initial});
  }
  function spend(kind){
    steps.push(structuredClone({s,ship,cargo,patches:field.patches,links:field.links,gusts:wind.gusts}));
    cargo.spent[kind]=true;s.until=0;
  }
  function rewind(){
    const past=steps.pop();
    if(!past){say('Cast a spell first. Then you can rewind it.');return false}
    replace(s,past.s);replace(ship,past.ship);replace(cargo,past.cargo);
    field.clear();field.patches.push(...past.patches);field.links.push(...past.links);field.tick(s.t,0);
    wind.clear();wind.gusts.push(...past.gusts);
    held.clear();s.buffer=0;s.lock=0;
    event('retry');event('undo');
    say(L.names[s.kind]+' has one cast again.',1.75);
    return true;
  }
  function status(){
    return {casts:steps.length,rewindsAvailable:steps.length,
      left:Object.fromEntries(s.team.map(k=>[k,Number(!cargo.spent[k])])),
      pending:cargo.pending?.kind||null,last:steps.at(-1)?.s.kind||null};
  }
  function patch(type,x,y,r){
    const p={id:++cargo.serial,type,x,y,r,source:x,base:L.water,born:s.t,heated:s.t,
      drift:0,vx:0,push:-10,crest:false};
    field.patches.push(p);return p;
  }
  function available(){
    return !s.done&&!s.miss&&s.floor&&!cargo.spent[s.kind]&&!cargo.pending;
  }
  function cast(a,missing){
    if(s.done||s.miss||cargo.pending)return;
    if(cargo.spent[s.kind]){say(L.names[s.kind]+' has cast. Rewind to get that spell back.');return}
    if(!s.floor){say('Land before casting.');return}
    if(!a){say(missing,2.8);return}
    const {kind,x,y}=a;
    spend(kind);
    if(a.face)s.face=a.face;
    else if(Math.abs(x-s.x)>24)s.face=x>s.x?1:-1;
    if(kind==='fire')s.fireUntil=s.t+.62;
    bolt(x,y,kind);s.shot.material=a.material;
    const delay=kind==='luck'?Math.max(.16,Math.abs(s.x-x)/wind.speed):kind==='gold'?.23:.18;
    cargo.pending={...a,at:s.t+delay};
  }
  function advance(resolve){
    if(!cargo.pending||s.t<cargo.pending.at)return;
    const a=cargo.pending;cargo.pending=null;resolve(a);
  }
  function move(p,x,y){
    // Preserve the passenger's local offset even during a turn.
    if(s.foot===p.id&&s.floor){s.x+=x-p.x;s.y+=y-p.y}
    p.x=x;p.y=y;
  }
  function checkpoint(){
    if(s.floor==='east'||s.floor==='west'){s.checkpoint=s.floor;cargo.perch=null}
    else if(s.floor&&s.foot!=null)cargo.perch=s.foot;
  }
  function respawn(){
    const p=field.at(cargo.perch);
    if(p){
      place(p.x,field.top(p,p.x),p.type==='ice'?'shelf':p.type);
      s.foot=p.id;
    }else if(s.checkpoint==='east')place(L.east+98,L.terrace,'east');
    else place(410,L.bank,'west');
    say('Try the jump again. Your spells stayed put.',1.9);
  }
  function finish(){
    s.finish=s.t;s.done=true;s.vx=s.vy=s.wand=0;s.face=1;held.clear();
    event('win');
  }
  return {start,cargo,status,rewind,spend,available,patch,cast,advance,move,checkpoint,respawn,finish};
}
if(typeof module!=='undefined')module.exports=makeSpellbook;
