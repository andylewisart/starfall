'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const crossing=require('./crossing');
const {rooms,route,cast}=require('./evening-routes.cjs');
function start(name){
  const w=crossing(()=>{},rooms[name].make);
  const tick=(n=200)=>{for(let j=0;j<n;j++)w.tick(1/120)};
  const tap=(k,p)=>{w.press(k,p);w.release(k)};
  const spell=k=>{tap(k);tap('cast');tick()};
  return {w,tick,tap,spell,status:()=>w.puzzle.status()};
}
for(const name of Object.keys(rooms)){
  test(name+' ignores empty space, refunds a spell in flight and clears any deferred hit',()=>{
    const {tap,tick,status}=start(name),initial=status();
    tap('cast',{x:2,y:3});
    assert.deepEqual(status(),initial);
    tap('cast');tick(2);
    assert.equal(status().casts,1);
    assert(status().pending);
    tap('rewind');tick();
    assert.deepEqual(status(),initial);
  });
  test(name+' can be finished by movement and six different spells, then rewound and replayed',()=>{
    const {world:w,status,s,events}=route(name);
    assert(s.done);assert.equal(s.floor,'east');
    assert.equal(status.casts,6);
    assert.equal(events.filter(e=>e.key==='retry').length,0);
    assert.deepEqual(events.filter(e=>e.key==='wand').map(e=>e.kind).sort(),cast.slice().sort());
    for(const k of cast)assert.equal(status.left[k],0);
    w.press('rewind');w.release('rewind');
    const again=w.puzzle.status();
    assert(!s.done);assert.equal(again.left.gold,1);assert.equal(again.casts,5);
    w.begin();
    assert.deepEqual(w.puzzle.status(),start(name).status());
  });
}
test('Rail switches conserve height and commute. Bad counterweights cannot be fixed with a spent spell.',()=>{
  const {postPlan,railTransfer}=rooms.post.make;
  const levels=[-3,0,3];
  const bubble=railTransfer(levels,0,'bubble'),water=railTransfer(levels,2,'water');
  assert.deepEqual(bubble,[-1,-1,2]);assert.deepEqual(water,[-2,1,1]);
  assert.deepEqual(railTransfer(bubble,2,'water'),[0,0,0]);
  assert.deepEqual(railTransfer(water,0,'bubble'),[0,0,0]);
  assert.equal(postPlan(levels,{}).length,2);
  assert.equal(postPlan(railTransfer(levels,1,'water'),{water:true}),null);
  const {status}=route('post');assert(status.posted&&status.aligned);
});
test('The firefly cannot light a flower twice or take the last flower early',()=>{
  const {groveLandings,grovePlan}=rooms.grove.make;
  assert.deepEqual(groveLandings(1,3,'bubble'),[2]);
  assert.deepEqual(groveLandings(2,5,'luck'),[]);
  assert.deepEqual(groveLandings(2,31,'luck'),[5]);
  const plan=grovePlan(0,1,{});
  assert.equal(plan.length,5);
  assert.equal(new Set(plan.map(p=>p.dest)).size,5);
  const {status}=route('grove');assert.equal(status.lit,63);
  assert.equal(status.mode,'home');
});
test('Five pitches contain four valid melodies. A missed chime can be taken back.',()=>{
  const {whaleNext,whalePlan}=rooms.lullaby.make;
  function count(col,h,available){
    if(!available.length)return 1;
    return available.reduce((total,k)=>{
      const q=whaleNext(col,h,k);
      return total+(q&&!q.miss?count(q.col,q.level,available.filter(v=>v!==k)):0);
    },0);
  }
  assert.equal(count(0,0,cast.filter(k=>k!=='gold')),4);
  assert.equal(whalePlan(0,0,{}).length,5);
  const {tap,spell,tick,w,status}=start('lullaby');
  spell('bubble');
  w.press('right');tick(72);w.release('right');tick(36);
  spell('water');
  assert.equal(status().mode,'miss');
  assert.match(w.puzzle.hint().join(' '),/Rewind/);
  tap('rewind');assert.equal(status().left.water,1);
  spell('luck');assert.equal(status().rang,1);
  const {events}=route('lullaby');
  assert.equal(events.filter(e=>e.key==='answer').length,1);
});
