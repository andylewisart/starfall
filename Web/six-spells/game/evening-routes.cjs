'use strict';
// Walkthroughs at 30 input frames per second, with four physics steps to
// each frame. Use the same key presses and finger timings in a real browser.
const crossing=require('./crossing');
const cast=['bubble','ice','water','luck','fire','gold'];
const rooms={
  post:{slug:'midnight-post',make:require('./post')},
  grove:{slug:'foxfire-grove',make:require('./grove')},
  lullaby:{slug:'starwhale-lullaby',make:require('./lullaby')}
};
function route(name){
  const room=rooms[name],events=[],input=[],marks={};
  let frame=0;
  const world=crossing((key,payload)=>{
    events.push({frame,key,kind:payload?.kind,note:payload?.note});
  },room.make);
  const {s,puzzle,press,release}=world;
  function key(k,down){input.push({frame,k,down});if(down)press(k);else release(k)}
  function wait(n){
    for(let i=0;i<n;i++){
      for(let j=0;j<4;j++)world.tick(1/120);
      frame++;
    }
  }
  const tap=k=>{key(k,true);key(k,false)};
  const run=n=>{key('right',true);wait(n);key('right',false);wait(9)};
  const hop=(n,before=2)=>{
    key('right',true);wait(before);tap('jump');wait(n-before);
    key('right',false);wait(17);
  };
  function spell(k,n=48){
    if(s.kind!==k)tap(k);
    wait(20);tap('cast');wait(n);
  }
  const mark=k=>{marks[k]=frame};
  wait(43);mark('start');
  if(name==='post'){
    hop(10,0);mark('ride');spell('luck',52);spell('fire',34);spell('ice',80);mark('frozen');
    spell('bubble');mark('raised');hop(36,2);run(10);hop(23,2);mark('heavy');
    spell('water',126);mark('straight');spell('gold',103);mark('post');
    hop(26,4);hop(27,3);run(47);
  }
  if(name==='grove'){
    spell('bubble');run(18);hop(24,2);mark('petals');
    spell('water');run(18);spell('ice');mark('backtrack');
    spell('fire');run(25);spell('luck');mark('lit');
    spell('gold',41);run(27);hop(18);mark('fox');hop(24,3);run(42);
  }
  if(name==='lullaby'){
    spell('bubble');run(18);hop(20,3);mark('first');
    spell('luck',60);spell('water');mark('notes');hop(18);
    spell('fire');hop(16);spell('ice');hop(16);mark('bells');
    spell('gold',71);mark('sing');hop(17);hop(17);hop(20);run(54);
  }
  mark('landing');wait(110);mark('end');
  return {world,frame,marks,input,events,status:puzzle.status(),s};
}
module.exports={cast,rooms,route};