'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const run=require('./tests/routes.cjs');
require('../hanging-gardens/sky');
const lines=require('./lines');
const cast=require('./Voice/cast.json');

test('The first dragon is Pip. The first waterworks survives a save mid-puzzle.',()=>{
  const r=run();
  assert.deepEqual(r.s.team,['bubble']);
  r.approach();
  assert.equal(r.s.room.id,0);
  assert.equal(r.s.kind,'bubble');
  r.board([0],true);
  const again=run({save:JSON.parse(JSON.stringify(r.w.saveGame()))});
  assert.deepEqual(again.w.puzzles[0].snapshot(),[0]);
  assert.deepEqual(again.s.team,['bubble']);
  assert.equal(again.s.count,r.s.count);
  assert(again.tap('undo'));
  assert.deepEqual(again.w.puzzles[0].snapshot(),[]);
  again.board([0,2,3],true);
  assert.equal(again.w.puzzles[0].done,true);
  assert.equal(again.w.puzzles[1].done,false);
  assert.deepEqual(again.s.team,['bubble']);
});

for(const [id,min] of [3,3,5].entries()){
  test(Garden.rooms[id].name+' gives one spare cast and a useful hint after a mistake',()=>{
    const p=Garden.puzzle(id),initial=p.v.slice();
    assert.equal(p.left,min+1);
    const solution=Garden.solve(p.b,p.v);
    assert.equal(solution.length,min);
    assert(!p.cast(-1,0));
    const wrong=p.b.columns.find(q=>!solution.includes(q.i));
    // Using the same switch twice cancels the move but spends two casts.
    // A single different switch may still be part of an alternate solution.
    assert(p.cast(wrong.i,1));assert(p.cast(wrong.i,1.25));
    for(let i=0;i<=p.b.clues.length;i++)p.hint();
    assert.equal(p.guide,-1);
    assert.match(p.hint(),/Undo/);
    assert(p.undo(2));assert(p.undo(2.25));
    assert.deepEqual(p.v,initial);
    p.hint();
    assert.equal(p.guide,solution[0]);
    assert(p.cast(solution[0],3));assert(p.reset(4));
    for(const [i,col] of solution.entries())assert(p.cast(col,5+i));
    assert(p.done);assert.equal(p.left,1);assert(!p.undo(23));
    if(id>0)assert(p.trace.hit&&p.trace.stars.every(Boolean));
  });
}

test('A fresh keyboard run sends water away from the cottage, frees Frost, then skates to the boat',()=>{
  const {s,w,events,adventure}=run();
  adventure();
  const actions=events.map(e=>e[0]);
  assert.equal(w.puzzles.filter(p=>p.done).length,3);
  assert.equal(actions.filter(k=>k==='freed').length,1);
  assert.equal(events[actions.lastIndexOf('solved')][2],events[actions.indexOf('freed')][2]);
  assert(actions.indexOf('freed')<actions.indexOf('grow'));
  assert(actions.indexOf('grow')<actions.indexOf('plume'));
  assert(actions.indexOf('plume')<actions.indexOf('end'));
  assert(s.done&&s.complete);assert.equal(s.fails,0);
  assert.deepEqual(s.team,['bubble','ice']);
  assert(s.open.stairs>=s.open.p2);
  assert.equal(s.floor.id,'peak');
  assert(s.read.includes('next'));
  w.explore();assert(w.travel('perch'));
  const resume=run({save:w.saveGame()});
  assert.equal(resume.s.floor.id,'perch');
  assert(resume.s.complete&&!resume.s.done);
  assert.deepEqual(resume.s.team,s.team);
  assert.equal(resume.s.count,s.count);
  assert(resume.w.puzzles.every(p=>p.done));
});

test('All stars and jewels can be reached with the story team. Return powers open three other trails.',()=>{
  const normal=run();normal.adventure({click:true,collect:true});
  const {s,w}=normal;
  assert(s.done);assert.equal(s.found,0);
  assert.equal(s.count,w.stars.length);assert.equal(s.count,77);
  assert.equal(s.jewels,w.gems.length);assert.equal(s.jewels,8);
  assert.equal(normal.events.filter(e=>e[0]==='reward').length,2);
  const later=run({visit:true});later.later();
  assert.equal(later.s.found,3);
  assert.equal(later.s.fails,0);
  const back=run({visit:true,save:later.w.saveGame()});
  assert.equal(back.s.found,3);
  assert.equal(back.s.floor.id,'rain');
  assert.deepEqual([...new Set([...normal.s.read,...later.s.read])].sort(),Object.keys(lines).sort());
});

test('Water can be heard from the mill only after it turns, then fades when Frost freezes High Falls',()=>{
  const water=Garden.route.waterSound,s={x:813,y:660,t:5,open:{}};
  assert.equal(water(s),0);s.open.p0=2;
  assert(water(s)>.12);
  s.x=23785;s.y=507;const flowing=water(s);
  s.open.stairs=s.t;assert.equal(water(s),flowing);
  s.t+=.37;const halfway=water(s);
  s.t+=.37;const frozen=water(s);
  assert(flowing>halfway&&halfway>frozen&&frozen<flowing/10);
});

test('Every spoken line has an audio file and mouth shapes that span the performance',()=>{
  assert.deepEqual(Object.keys(cast).sort(),Object.keys(lines).sort());
  for(const [k,{seconds,visemes}] of Object.entries(cast)){
    assert(seconds>.2&&visemes.length>0&&/[1-9a-f]/i.test(visemes),k);
    assert(Math.abs(visemes.length-seconds*25)<2,k);
    assert(fs.statSync(path.join(__dirname,'Voice',k+'.mp3')).size>2048,k);
  }
});
