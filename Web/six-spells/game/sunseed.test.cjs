// node --test crossing.test.cjs sunseed.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const crossing=require('./crossing.js'),sunseed=require('./sunseed.js');
function play(){
  const events=[],w=crossing(name=>events.push(name),sunseed);
  const {s,puzzle,press,release}=w;
  const tap=(key,point)=>{press(key,point);release(key)};
  const wait=n=>{for(let i=0;i<Math.round(n*120);i++)w.tick(w.pace()/120)};
  const cast=(k,n=.58,point)=>{tap(k);tap('cast',point);wait(n)};
  const right=n=>{press('right');wait(n);release('right')};
  const board=()=>{
    cast('water');cast('ice');right(2.55);wait(.3);
    assert.equal(s.floor,'boat');assert.equal(puzzle.cargo.mode,'aboard');
  };
  const pier=()=>{board();cast('bubble');cast('luck',2.35);assert(w.ship.beached)};
  const bridge=()=>{cast('fire');cast('gold',.78)};
  const cross=()=>{
    press('right');wait(.17);tap('jump');wait(1.01);
    assert.equal(s.floor,'light');tap('jump');wait(2.1);release('right');
    assert.equal(s.floor,'east');assert.equal(s.fails,0);
  };
  return {...w,events,tap,wait,cast,right,board,pier,bridge,cross,status:puzzle.status};
}
test('Swapping, moving, missing a target and jumping never spend a charge',()=>{
  const w=play();
  for(const id of w.s.team){w.tap(id);w.tap('cast',{x:42,y:10});w.wait(.4)}
  w.right(.16);w.tap('swap');w.tap('jump');w.wait(.14);w.tap('water');w.tap('cast');
  w.wait(1);assert.equal(w.status().casts,0);
  assert.deepEqual(Object.values(w.status().left),[1,1,1,1,1,1]);
  assert.equal(w.puzzle.rewind(),false);
});
test('Wand and power share a charge. Rewinding during travel cancels the impact.',()=>{
  const w=play();w.cast('water',.05);w.tap('power');
  assert.equal(w.status().pending,'water');assert.equal(w.status().casts,1);
  w.tap('rewind');w.wait(3);
  assert.equal(w.status().seed,'rooted');assert.equal(w.status().casts,0);
  w.press('power');w.wait(2);w.tap('cast');w.release('power');
  assert.equal(w.status().casts,1);assert.equal(w.status().left.water,0);
  assert.equal(w.status().seed,'afloat');
});
test('A wrong early gust can send the empty boat away. Z restores the mooring and wind.',()=>{
  const w=play(),x=w.ship.x;
  w.cast('luck',1.9);assert(w.ship.x>x);assert(w.wind.gusts.length);
  w.tap('rewind');w.wait(4);assert.equal(w.ship.x,x);
  assert.equal(w.wind.gusts.length,0);assert.equal(w.ship.driven,false);
  assert.equal(w.status().left.luck,1);
  w.cast('luck',4);w.cast('water');w.cast('ice',3);
  assert.equal(w.status().seed,'adrift');assert(!w.s.done);
  for(let i=0;i<3;i++)w.tap('rewind');
  assert.equal(w.status().seed,'rooted');assert.equal(w.ship.x,x);assert.equal(w.field.patches.length,0);
});
test('Freezing the river before the spill creates a low floe, not a cargo slide',()=>{
  const w=play();w.cast('ice');w.cast('water');w.wait(3);
  assert.equal(w.status().seed,'afloat');assert(!w.field.patches.some(p=>p.grade));
  assert.match(w.puzzle.hint()[1],/Rewind/);
  w.tap('rewind');w.tap('rewind');w.board();
});
test('The slope freezes outward from the spout and supports skating onto the boat',()=>{
  const w=play();w.cast('water',.64,{x:470,y:540});w.cast('ice',.25,{x:614,y:581});
  const p=w.field.patches[0];assert(p.grade);
  assert(w.field.support(w.layout.west+10,590,645));
  assert.equal(w.field.support(w.ship.x-10,600,725),null);
  w.wait(.31);assert(w.field.support(w.ship.x-10,600,725));
  w.right(2.83);assert.equal(w.s.floor,'boat');
  assert(Math.abs(w.s.x-w.ship.x-w.layout.deck/2)<8);
});
test('A bad cloud placement and the light created from it both rewind independently',()=>{
  const w=play();w.cast('fire');const mist=structuredClone(w.field.patches);
  w.cast('gold');assert.equal(w.field.patches[0].type,'light');
  assert.equal(w.field.patches[0].x,w.puzzle.near);
  w.tap('rewind');assert.deepEqual(w.field.patches,mist);
  w.tap('rewind');assert.equal(w.field.patches.length,0);
  assert.equal(w.status().casts,0);
});
test('Rewinding on the way downstream restores a moving deck and the attached cargo',()=>{
  const w=play();w.board();w.cast('bubble');w.cast('luck',.9);
  const before=[w.ship.x,w.ship.v,w.s.x,w.s.t,w.puzzle.cargo.x];
  w.cast('fire',3);assert.equal(w.ship.beached,true);
  w.tap('rewind');assert.deepEqual([w.ship.x,w.ship.v,w.s.x,w.s.t,w.puzzle.cargo.x],before);
  assert.equal(w.status().seed,'held');assert.equal(w.status().left.fire,1);
  w.wait(2);assert(w.ship.beached);assert.equal(w.s.floor,'boat');
});
test('The delivery accepts either order aboard. It blooms once, then all six actions unwind.',()=>{
  for(const first of ['bubble','luck']){
    const w=play();w.board();
    for(const k of first==='bubble'?['bubble','luck']:['luck','bubble'])w.cast(k,k==='luck'?2.6:.55);
    w.bridge();w.cross();w.wait(14);
    assert(w.s.done);assert.equal(w.status().seed,'planted');
    assert.equal(w.status().casts,6);assert.equal(w.status().x,w.layout.prism);
    assert.deepEqual(w.events.filter(e=>e==='win'||e==='plant'),['plant','win']);
    for(let i=5;i>=0;i--){
      const key=w.status().last;w.tap('rewind');
      assert.equal(w.status().casts,i);assert.equal(w.status().left[key],1);assert(!w.s.done);
    }
    assert.equal(w.field.patches.length,0);assert.equal(w.status().seed,'rooted');
    assert.equal(w.s.floor,'west');
  }
});
test('Arriving without cargo does not end the level. The player can still recover the seed.',()=>{
  const w=play();w.board();w.cast('luck',2.6);w.bridge();w.cross();
  assert.equal(w.status().seed,'aboard');assert(!w.s.done);
  w.tap('rewind');assert.equal(w.s.floor,'boat');assert.equal(w.status().left.bubble,1);
  w.cast('bubble');w.cast('gold');w.cross();assert(w.s.done);
});
test('Missing either jump returns to the right surface, even with a zero budget',()=>{
  const w=play();w.pier();w.bridge();w.right(2);
  assert.equal(w.s.floor,'boat');assert.equal(w.s.fails,1);assert.equal(w.status().seed,'held');
  w.press('right');w.wait(.17);w.tap('jump');w.wait(2.6);w.release('right');
  assert.equal(w.s.floor,'light');assert.equal(w.s.fails,2);
  assert.equal(w.status().seed,'held');assert.equal(w.status().casts,6);
  w.press('right');w.tap('jump');w.wait(2.4);w.release('right');assert(w.s.done);
});
test('No Lucky jump chain or midair Pip shortcut, even with repeated input',()=>{
  const w=play();w.tap('luck');
  for(let i=0;i<6;i++){w.tap('jump');w.wait(.41);assert.equal(w.s.chain,0);assert(w.s.y>460);w.wait(.45)}
  w.tap('jump');w.wait(.27);w.tap('bubble');w.press('power');w.wait(.31);
  assert.equal(w.s.floating,false);assert.equal(w.status().casts,0);
  w.release('power');w.wait(.55);assert.equal(w.s.floor,'west');
});
test('Full reset discards cargo, previous snapshots, material, motion and earned progress',()=>{
  const w=play(),initial=w.status();w.pier();w.bridge();w.cross();w.wait(3);
  w.retry(true);assert.equal(w.s.t,0);assert.deepEqual(w.status(),initial);
  assert.equal(w.field.patches.length,0);assert.equal(w.wind.gusts.length,0);
  assert.equal(w.s.done,false);assert.equal(w.ship.driven,false);assert.equal(w.s.floor,'west');
  assert.equal(w.s.fails,0);assert.equal(w.s.ice,0);assert.equal(w.s.kind,'bubble');
});
test('A running start on the slide cannot skip the sailing leg',()=>{
  for(const at of [875,1020,1104,1140,1290,1404]){
    const w=play();w.board();w.cast('bubble');w.bridge();
    const light=w.field.patches.find(p=>p.type==='light');
    assert.equal(light.x,w.puzzle.far);
    w.press('left');w.wait(1.75);w.release('left');w.wait(.2);
    w.tap('ice');w.press('right');
    for(let i=0;i<360&&w.s.x<at;i++)w.tick(1/120);
    assert(w.s.x>=at);if(at<1105)assert.equal(w.s.vx,806);
    w.tap('jump');w.tap('bubble');w.press('power');
    for(let i=0;i<156;i++){
      w.tick(1/120);
      assert.notEqual(w.s.floor,'light');
      assert(!w.s.reached);
    }
    assert.equal(w.status().left.luck,1);
  }
});
test('Deck motion cannot launch Lorelei all the way to the high terrace',()=>{
  for(const time of [.24,.62,1.12,1.28,1.8,2.29,2.7]){
    const w=play();w.board();w.cast('bubble');w.cast('luck',time);
    w.press('right');w.wait(.15);w.tap('jump');w.tap('bubble');w.press('power');
    for(let i=0;i<132;i++){
      w.tick(1/120);assert(w.s.y>w.layout.terrace);
    }
    assert.equal(w.status().left.fire,1);assert.equal(w.status().left.gold,1);
    assert(!w.s.reached);
  }
});
