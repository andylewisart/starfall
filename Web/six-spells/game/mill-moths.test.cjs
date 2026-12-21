// node --test crossing.test.cjs sunseed.test.cjs mill-moths.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const crossing=require('./crossing.js'),mill=require('./mill.js'),moths=require('./moths.js');
const {moonTurn,moonPlan,moonPatterns}=moths;

function play(room){
  const w=crossing(()=>{},room),{s,press,release,puzzle:p}=w;
  const wait=n=>{for(let i=0;i<Math.round(n*120);i++)w.tick(w.pace()/120)};
  const tap=(key,point)=>{press(key,point);release(key)};
  const cast=(key,n=.56,point)=>{tap(key);tap('cast',point);wait(n)};
  function move(k,n){press(k);wait(n);release(k);wait(.18)}
  function go(k,n,before=.13){
    press(k);wait(before);tap('jump');wait(n-before);release(k);wait(.24);
  }
  function wheel(){
    cast('ice');move('right',.56);go('right',.8);
    assert.equal(s.floor,'shelf');cast('fire');assert.equal(p.status().mode,'ready');
  }
  function balcony(){
    move('right',.56);go('right',.65);wait(.45);
    assert.equal(s.foot,p.lift().id);
    cast('bubble',1.55);go('right',.72);assert.equal(s.foot,p.cargo.balcony);
  }
  return {...w,p,wait,tap,cast,move,go,wheel,balcony,status:p.status};
}

for(const [room,title] of [[mill,'Mill'],[moths,'Lake']]){
  test(title+' only charges valid casts and can rewind a spell in flight',()=>{
    const {s,cast,wait,tap,status}=play(room);
    for(const kind of s.team)cast(kind,.08,{x:12,y:24});
    tap('swap');tap('jump');cast(room===mill?'ice':'bubble',1);
    assert.equal(status().casts,0);
    tap('power');wait(.05);tap('cast');
    assert(status().pending);assert.equal(status().casts,1);
    tap('rewind');wait(2);
    assert.equal(status().pending,null);
    assert.deepEqual(Object.values(status().left),[1,1,1,1,1,1]);
  });
}
test('Mill accepts either starting side and either spell order',()=>{
  for(const side of [-1,1])for(const first of ['bubble','water']){
    const {wheel,p,cast,status}=play(mill);
    wheel();
    const point=side=>({x:p.hub.x+side*p.hub.r,y:p.hub.y});
    cast(first,2,point(side));
    assert.equal(status().mode,'middle');
    cast(first==='bubble'?'water':'bubble',2,point(-side));
    assert(status().high);
    assert.equal(status().turns,side*(first==='bubble'?-2:2));
    assert.equal(p.chick().y,p.hub.y-p.hub.r);
  }
});
test('Mill reverses the passenger, wheel, and charge together, even partway through a turn',()=>{
  const {wheel,p,s,cast,go,tap,status,wait}=play(mill);
  wheel();go('right',.82);
  const start={x:s.x,y:s.y,id:s.foot};
  cast('bubble',1);
  assert(s.y<start.y-50);assert.equal(status().mode,'turning');
  cast('water',.08);assert.equal(status().casts,3);
  tap('rewind');wait(1);
  assert.equal(s.foot,start.id);assert.equal(s.y,start.y);
  assert(Math.abs(s.x-start.x)<.1);assert.equal(p.chick().y,701);
  assert.equal(status().left.bubble,1);
  cast('bubble',2);cast('water',2,{x:1184,y:493});
  assert.equal(status().mode,'low');assert.match(p.hint()[1],/Rewind/);
  cast('luck');assert.equal(status().left.luck,1);
  tap('rewind');assert.equal(status().mode,'middle');
  cast('water',2);assert(status().high);
});
test('Mill ride, tailwind, feather bridge, nest and post-win rewind with movement alone',()=>{
  const {s,wheel,cast,go,wait,move,status,tap}=play(mill);
  wheel();go('right',.82);cast('bubble',1.96);cast('water',2);
  cast('luck');assert.equal(status().left.luck,1);
  go('left',.47,.085);wait(.48);
  cast('luck',2.87);cast('gold');
  go('right',.54,.05);wait(.5);go('right',1.02,.12);assert.equal(s.floor,'light');
  go('right',1,.1);move('right',1.35);
  assert(s.done);assert.equal(s.fails,0);assert.equal(status().mode,'together');
  assert.equal(status().casts,6);
  tap('rewind');assert(!s.done);assert(!status().bridge);assert.equal(status().left.gold,1);
});
test('Walking off the wheel returns Lorelei to the same basket after both turns',()=>{
  const {s,wheel,cast,go,wait,move,status}=play(mill);
  wheel();go('right',.82);cast('bubble',2);cast('water',2);
  const basket=s.foot;
  move('right',1.7);wait(2.2);
  assert.equal(s.fails,1);assert.equal(s.foot,basket);assert(status().high);
  assert.equal(status().casts,4);
  go('left',.47,.085);wait(.5);cast('luck',2.87);
  assert.equal(status().mode,'home');
});

test('Lake rejects a dark Frost target and a lit Blaze target without spending them',()=>{
  const {p,balcony,cast,status}=play(moths);balcony();
  cast('ice',.25,p.lamps[1]);cast('fire',.25,p.lamps[2]);cast('gold');
  assert.equal(status().casts,1);assert.equal(status().lights,4);
  cast('ice',.35,p.lamps[2]);assert.equal(status().protected,4);
  cast('water',.35,p.lamps[2]);assert.equal(status().lights,12);
});
test('Lake hint search agrees with every playable sequence, including dead ends',()=>{
  const wins=[];
  function visit(lights,lock,spent,path){
    const hint=moonPlan(lights,lock,spent);
    if(lights===31){
      assert.equal(path.length,4);assert.deepEqual(hint,[]);wins.push(path);return true;
    }
    let good=false;
    for(const [kind,masks] of Object.entries(moonPatterns)){
      if(spent[kind])continue;
      for(const mask of masks){
        const next=moonTurn(lights,lock,kind,mask);
        if(!next)continue;
        if(visit(next.lights,next.lock,{...spent,[kind]:true},path.concat({kind,mask})))good=true;
      }
    }
    assert.equal(!!hint,good);return good;
  }
  visit(4,0,{},[]);
  assert.equal(wins.length,40);
  // Now use actual tap coordinates to play every winning pattern.
  for(const path of wins){
    const {p,balcony,cast,status}=play(moths);balcony();
    for(const {kind,mask} of path){
      const index=p.lamps.findIndex(l=>l.bit&mask)+Number(kind==='luck');
      cast(kind,1,p.lamps[index]);
      assert.equal(p.cargo.lastMask,mask);
    }
    assert.equal(status().lights,31);assert.equal(status().casts,5);
  }
});
test('Lake recovers a dead end, rewinds moving islands and returns the last spell',()=>{
  const {p,s,balcony,cast,tap,status,wait,field}=play(moths);balcony();
  const hit=(k,i)=>cast(k,1,p.lamps[i]);
  hit('fire',0);hit('water',0);hit('ice',1);hit('luck',1);
  assert.equal(status().mode,'dark');assert.match(p.hint()[1],/Rewind/);
  for(let i=0;i<4;i++)tap('rewind');
  assert.equal(status().lights,4);assert.equal(status().protected,0);
  hit('fire',0);hit('water',3);hit('ice',3);hit('luck',2);
  cast('gold',1.23);assert.equal(status().raised,2);
  tap('rewind');wait(2);
  assert.equal(status().raised,0);assert.equal(field.patches.length,2);
  assert.equal(status().left.gold,1);assert.equal(s.foot,p.cargo.balcony);
});
test('Lake can be solved and crossed with movement and casting alone',()=>{
  const {s,balcony,move,cast,go,wait,status,tap}=play(moths);
  const walk=x=>move(x>s.x?'right':'left',Math.abs(x-s.x)/439);
  balcony();cast('fire');walk(1658);cast('water');cast('ice');walk(1460);cast('luck');
  assert.equal(status().lights,31);assert.equal(status().protected,8);
  cast('gold',2.31);walk(1758);go('right',.55);wait(.36);
  go('right',.42,.05);wait(.42);go('right',.73);wait(.44);move('right',1.39);
  assert(s.done);assert.equal(s.fails,0);assert.equal(status().mode,'sanctuary');
  assert.equal(status().casts,6);tap('rewind');assert(!s.done);assert.equal(status().mode,'awake');
});
test('Falling off the balcony keeps the lights. Undo also restores the casting position.',()=>{
  const {p,s,balcony,move,cast,wait,status,tap}=play(moths);
  balcony();const x=s.x;cast('fire');move('right',3.4);wait(1);
  assert.equal(s.fails,1);assert.equal(s.foot,p.cargo.balcony);
  assert.equal(status().lights,5);assert.equal(status().casts,2);
  tap('rewind');wait(.2);
  assert.equal(status().lights,4);assert.equal(status().casts,1);assert.equal(s.x,x);
});
