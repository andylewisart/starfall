// node --test Web/touch-travel.test.cjs
// Use the same taps, buttons and fixed-step physics as the browser.
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const makeTapTravel=require('./touch-travel.js');
const crossing=require('./six-spells/game/crossing.js');
const lake=require('./six-spells/game/moths.js');
const mill=require('./six-spells/game/mill.js');
const ferry=require('./six-spells/game/sunseed.js');
require('./hanging-gardens/puzzles.js');
require('./hanging-gardens/valley.js');
require('./hanging-gardens/garden.js');

function play(room){
  const tapRun=makeTapTravel();
  const w=room?crossing(()=>{},room,tapRun):Garden.game({tapRun});
  const {s}=w;
  const wait=seconds=>{
    for(let i=0;i<Math.round(seconds*120);i++)w.tick((room?w.pace():1)/120);
  };
  const tap=(x,y,seconds=0)=>{
    const point={x,y};
    if(w.aim(point,true)){w.press('cast',point);w.release('cast');}
    else tapRun.tap(w,point);
    wait(seconds);
  };
  return {w,s,wait,tap,tapRun};
}

for(const [name,room] of [['Gardens',null],['Moonmoth Lake',lake],['Mill',mill],['Ferry',ferry]]){
  test(name+' runs to a tap, jumps on a high tap and preserves manual steering',()=>{
    const {w,s,wait,tap}=play(room);
    const {x,y}=s;
    tap(x+165,y+5,.2);
    assert.equal(s.y,y);assert(s.vx>0);
    wait(.85);assert(Math.abs(s.x-x-165)<8);assert.equal(s.vx,0);
    tap(s.x,y-300,.21);assert(s.vy<0);assert.equal(s.vx,0);
    wait(1);assert(s.floor);
    tap(x,y-300,.22);assert(s.vx<0&&s.vy<0);
    wait(1);
    w.press('right');wait(.14);tap(s.x-145,y-300,.16);
    assert(s.vx>0&&s.vy<0);
    w.release('right');wait(1);assert.equal(s.vx,0);assert.equal(w.held.size,0);
    assert.equal(s.fails,0);
    if(room)assert.equal(w.puzzle.status().casts,0);
  });
}

test('A tap on a ledge runs up to the edge once and stops on the far side',()=>{
  const {s,tap}=play();
  tap(738,660,2);tap(918,531,.48);
  assert(s.open.bud!=null);
  tap(1340,660,2);tap(1850,575,2.5);
  assert.equal(s.floor.id,'perch');assert(Math.abs(s.x-1850)<10);
  tap(1460,666,2.2);
  assert.equal(s.floor.id,'hill');assert.equal(s.fails,0);assert.equal(s.vx,0);
});

test('A tap from Daisy Loft walks down to the runway before the single gap jump',()=>{
  const {s,tap,wait}=play();
  tap(725,322,2);tap(918,531,.8);tap(916,489,1.3);
  assert.equal(s.floor.id,'bud1');
  tap(1855,574,.75);
  assert.equal(s.floor.id,'hill');
  wait(1.8);
  assert.equal(s.floor?.id,'perch');assert.equal(s.fails,0);
  assert(Math.abs(s.x-1855)<10);
});

test('Moonmoth balcony taps walk under the lanterns without using a charge',()=>{
  const {w,s,tap,wait}=play(lake);
  tap(818,681,1.7);tap(818,560,2.3);tap(1142,492,1.5);
  assert.equal(s.foot,w.puzzle.cargo.balcony);
  w.select('fire');
  assert(w.aim({x:1700,y:484}),'mouse retains the original generous target');
  tap(1700,484,2);assert(Math.abs(s.x-1700)<8);
  assert.equal(w.puzzle.status().casts,1);
  tap(1142,257,.6);assert.equal(w.puzzle.status().lights,5);
  assert.equal(w.puzzle.status().casts,2);
  tap(1175,488,.13);w.press('rewind');w.release('rewind');wait(1);
  assert(Math.abs(s.x-1700)<8);assert.equal(w.puzzle.status().casts,1);
});

test('A held direction or clearing input cancels a pending takeoff',()=>{
  const {w,s,tap,wait,tapRun}=play(mill);
  tap(838,617,.7);tap(838,610,.23);
  assert(s.vx>0&&s.floor==='west');
  w.press('left');wait(.2);w.release('left');wait(1);
  assert.equal(s.floor,'west');assert.equal(s.vx,0);
  tap(838,610,.2);tapRun.clear();wait(1.5);
  assert.equal(s.floor,'west');assert.equal(s.vx,0);
  tap(838,610,2.3);assert.equal(s.floor,'shelf');
  tap(1184,503,1.8);assert.equal(s.foot,w.puzzle.basket(1).id);
  assert.equal(s.fails,0);
});

test('Ferry taps can ride the ice slide and stop on the moving deck',()=>{
  const {w,s,tap}=play(ferry);
  w.select('water');tap(473,564,.72);
  w.select('ice');tap(596,610,.65);
  tap(1280,690,2.85);
  assert.equal(s.floor,'boat');assert.equal(s.vx,0);
  assert.equal(w.puzzle.status().casts,2);assert.equal(s.fails,0);
});
