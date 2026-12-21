'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const run=require('./tests/routes.cjs');
const lines=require('./lines.js');
const {rooms,puzzle,solve,read,next,doors}=Garden;
const serialise=obj=>JSON.parse(JSON.stringify(obj));

test('each spoken scene is recorded, captioned and timed, with only a voice in a bubble before the rescue',()=>{
  const takes=require('./Voice/cast.json');
  assert.deepEqual(Object.keys(takes).sort(),Object.keys(lines).sort());
  for(const [key,info] of Object.entries(takes)){
    assert(lines[key].text&&lines[key].speaker&&info.seconds>0);
    assert(Math.abs(info.seconds*25-info.visemes.length)<=2,key);
    assert(/^[0-9a-f]+$/i.test(info.visemes),key);
    assert(fs.statSync(path.join(__dirname,'Voice',key+'.mp3')).size>4200);
  }
  const d=run();d.adventure();
  const narration=d.events.filter(e=>e[0]==='talk').flatMap(e=>e[1]);
  assert(narration.indexOf('keeper')<narration.indexOf('hold'));
  assert(narration.indexOf('hold')<narration.indexOf('proof'));
  assert(narration.indexOf('proof')<narration.indexOf('free'));
  for(const name of narration.slice(0,narration.indexOf('free'))){
    if(lines[name].speaker==='Pip')assert.equal(lines[name].face,'bubble');
  }
  assert.equal(lines.free.face,'joy');
  assert.equal(new Set(narration).size,narration.length);
});
for(const [id,b] of rooms.entries()){
  test(b.name+' takes a plan, cannot be mashed and solves within the spark budget',()=>{
    const solution=solve(b,b.initial);
    assert.equal(solution.length,[3,5,5][id]);
    for(const col of b.columns){
      const p=puzzle(id);
      for(let i=0;i<b.budget;i++)assert(p.cast(col.i,i));
      assert(!p.done);assert(!p.cast(0,99));assert.equal(p.left,0);
      assert(p.undo(101));assert.equal(p.left,1);
      p.reset(102);assert.deepEqual(p.snapshot(),[]);assert.deepEqual(p.v,b.initial);
    }
    const p=puzzle(id);
    for(const [idx,i] of solution.entries())assert(p.cast(i,idx));
    assert(p.done);assert.equal(p.left,b.budget-solution.length);
    assert(!p.cast(0,100));assert(!p.undo(100));assert(!p.reset(100));
  });
  test(b.name+' hints adapt to every distinct board and remaining cast count',()=>{
    const seen=new Set();
    const visit=moves=>{
      const p=puzzle(id);
      moves.forEach((i,t)=>p.cast(i,t));
      const signature=p.v.join('')+':'+p.left;
      if(seen.has(signature)||p.done)return;
      seen.add(signature);
      const answer=solve(b,p.v);assert(answer);
      for(const clue of b.clues)assert.equal(p.hint(),clue);
      const tip=p.hint();
      if(answer.length>p.left)assert.match(tip,/Undo/);
      else {
        assert.equal(p.guide,answer[0]);
        assert(read(b,answer.reduce((v,i)=>next(b,v,i),p.v)).solved);
      }
      if(p.left)for(const col of b.columns)visit(moves.concat(col.i));
    };
    visit([]);assert(seen.size>12);
  });
}
test('undo during flight, reset a board and restore an unfinished puzzle without another lost spark',()=>{
  const d=run();d.startLoom();
  const {s,w,tap,tick}=d,p=s.room;
  const saved=s.count;
  assert(!tap('cast',{x:-800,y:0}));
  assert(tap('cast'));tick(1);assert(tap('undo'));tick(20);
  assert.equal(p.history.length,0);
  d.board([1,4]);assert.equal(p.left,1);
  const copy=run({save:serialise(w.saveGame())});
  assert.deepEqual(copy.s.room.v,p.v);
  assert.equal(copy.s.room.left,1);
  assert(copy.tap('undo'));assert.equal(copy.s.room.left,2);
  assert(copy.tap('reset'));assert.equal(copy.s.room.left,3);
  assert.equal(copy.s.count,saved);
  copy.board([0,2,4]);assert(copy.w.active(w.byId.trail));
});
test('a direct keyboard run frees Pip, starts a real bubble ride, clears Feather Mile and stops at first snow',()=>{
  const d=run();d.adventure();
  const {s,w}=d;
  assert(s.done&&s.pip&&s.complete&&s.boots);
  assert.equal(s.fails+s.hits,0);
  assert.equal(s.floor.id,'peak');assert.equal(s.cleared,w.foes.length);
  assert.equal(w.foes.filter(f=>f.out==='plume').length,20);
  assert.equal(s.count,78);assert.equal(s.jewels,0);
  assert.equal(s.kind,'bubble');assert(!w.choose('luck'));
  d.w.explore();d.to(30500);assert(s.complete&&!s.done);
  assert(!w.press('swap'));
});
test('pointer selection on the same pieces frees Pip without jogging between controls',()=>{
  const d=run();d.adventure({click:true});
  assert(d.s.done);assert.equal(d.s.hits+d.s.fails,0);
});
test('both wardrobes, every jewel, every star and all three puzzles are reachable with first-visit powers',()=>{
  const d=run();d.adventure({collect:true});
  const {s,w}=d;
  assert.equal(s.count,w.stars.length);assert.equal(s.jewels,w.gems.length);
  assert.equal(s.found,0);
  assert.equal(s.fails+s.hits,0);assert(s.award.cape&&s.award.crown);
  assert.equal(s.cleared,27);
  assert(w.puzzles.every(a=>a.done));
  for(const q of doors){assert(!w.active(w.byId[q.top]));assert(!s.revealed[q.top]);}
  const resume=run({save:serialise(w.saveGame())});
  assert(!resume.s.done&&resume.s.complete&&resume.s.pip);
  assert.deepEqual(resume.s.award,s.award);
  assert.equal(resume.s.count,s.count);assert.equal(resume.s.jewels,s.jewels);
  assert(resume.w.foes.every(f=>f.gone));
});
test('a real return visit reaches each of the three hearts, separate from the story',()=>{
  const d=run({visit:true});d.later();
  assert.equal(d.s.found,3);assert.equal(d.s.hits+d.s.fails,0);
  assert(d.w.ribbons.every(a=>a.got));
  for(const q of doors){
    assert(d.w.active(d.w.byId[q.top]));assert(d.s.revealed[q.top]);
  }
  const save=serialise(d.w.saveGame());
  const back=run({visit:true,save});
  assert.equal(back.s.found,3);assert.equal(back.s.floor.id,'rain');
  const first=run({save});assert(!first.s.pip);assert.equal(first.s.found,0);
});
test('Lucky’s gust has a travel time and a weaker rebound along its path',()=>{
  const d=run({visit:true});
  d.to(1500);d.hop(1880);const x=d.s.x,t=d.s.y-97;
  d.tap('cast');assert(!d.s.open.wind);
  d.tick(3);assert(d.w.breeze(x,t)>.38);
  assert.equal(d.w.breeze(2130,t),0);assert.equal(d.w.breeze(x-300,t),0);
  d.tap('swap');assert.equal(d.s.kind,'bubble');
  d.tick(7);assert(d.w.breeze(2130,t)>.37);
  d.tick(12);assert(d.w.breeze(2130,t)<0);
  d.tick(50);assert(d.w.active(d.w.byId.wind1));
  assert.equal(d.w.breeze(2130,t),0);
});
test('wisteria plays only earned notes, once per charm, in the order the wind reaches them',()=>{
  const route=run({visit:true});route.later();
  const complete=serialise(route.w.saveGame());
  function hear(ribbons){
    const d=run({visit:true,save:{...complete,ribbons}});
    assert(d.w.travel('hill'));
    d.tap('luck');d.to(698);d.to(535);d.tap('cast');d.tick(8);
    const notes=()=>d.events.filter(e=>e[0]==='chime');
    assert.equal(notes().length,0);
    d.tap('swap');d.tick(82);
    const first=notes();
    for(let i=1;i<first.length;i++)assert(first[i][2]>first[i-1][2]);
    const now=notes().length;
    assert(d.w.travel('perch'));
    d.tap('luck');d.to(1831);d.tap('cast');d.tick(97);
    return [first,notes().slice(now)].map(a=>a.map(e=>e[1]));
  }
  assert.deepEqual(hear([false,false,false]),[[],[]]);
  assert.deepEqual(hear([false,true,false]),[[1],[1]]);
  assert.deepEqual(hear(complete.ribbons),[[2,1,0],[0,1,2]]);
});
test('a tap sends a real gust to the charm without stealing shots or granting Lucky',()=>{
  const d=run({visit:true});d.later();
  assert(d.w.travel('perch'));
  const tree=d.w.grove[1],charm=tree.keepsakes[1];
  const {cx:x,cy:y}=Garden.hangingPoint(tree,charm,d.w.breeze,d.s.t);
  const point={x,y};
  assert.equal(d.w.aim(point).type,'charm');
  assert.equal(d.s.kind,'bubble');
  assert(!d.tap('cast',point));assert.match(d.s.toast.msg,/Lucky/);
  d.tap('luck');
  assert.equal(d.s.face,1);assert.notEqual(d.w.aim()?.type,'charm');
  assert(d.tap('cast',point));assert.equal(d.s.face,-1);assert.equal(d.s.toast,null);
  d.tick(7);assert(charm.rang<0);
  d.tick(30);assert(charm.rang>0);
  const first=run({visit:true,earned:['bubble','ice'],save:d.w.saveGame()});
  assert.notEqual(first.w.aim(point)?.type,'charm');
});
test('choosing a pair preserves momentum, swapping does not award endless air jumps',()=>{
  const d=run({visit:true}),{s}=d;
  assert(d.w.choose('ice',true));assert.equal(s.kind,'luck');
  d.tap('swap');assert.equal(s.kind,'ice');
  d.down('right');d.tick(25);d.tap('jump');d.tick(9);d.up('right');
  const rolling=s.vx;assert(rolling>398);
  d.tap('bubble');d.down('power');d.tick(20);
  assert.equal(s.vx,rolling);assert(s.spent);
  d.tap('swap');d.up('power');d.tap('swap');
  d.tick(8);const vy=s.vy;
  d.tap('power');assert(s.vy>=vy);assert(s.spent&&!s.burst);
});
test('a fall returns to the last safe ledge without losing a single discovery',()=>{
  const d=run();d.to(881);d.tap('cast');d.tick(13);
  d.to(1558);d.down('right');d.until(()=>!d.s.floor);d.up('right');
  d.until(()=>d.s.miss>0);
  const saved=d.s.count;
  d.tick(20);d.arrive('hill');
  assert(d.w.active(d.w.byId.bud1));assert.equal(d.s.count,saved);assert(d.s.safe>0);
});
test('Lucky boosts the bat and the other spells behave differently',()=>{
  const d=run({visit:true}),bat=d.w.foes[0];
  d.to(1500);d.hop(1880);d.to(2210);d.hop(2570);
  d.tap('cast');d.tick(18);assert(bat.boost>d.s.t);assert(!bat.gone);
  d.tap('bubble');d.tap('cast');d.tick(13);
  assert(bat.stopped>d.s.t&&!bat.gone);
  d.tap('water');d.tap('cast');d.tick(11);assert(bat.gone);
});
test('a bat moves continuously when the gust reaches it and after it coasts out',()=>{
  const d=run({visit:true}),bat=d.w.foes[0];
  d.to(1500);d.hop(1880);d.to(2210);d.hop(2570);
  d.tap('cast');
  let peak=0;
  for(let i=0;i<140;i++){
    const x=bat.px;d.tick();
    peak=Math.max(peak,Math.abs(bat.px-x));
  }
  assert(peak>bat.patrol*3/30,'the gust should speed up the bat');
  assert(peak<=bat.patrol*5.1/30,'changing speed must not change position');
  assert(bat.boost<d.s.t);
});
test('a bat can push Lorelei back, then grants time to recover',()=>{
  const d=run();
  d.to(1500);d.hop(1880);d.to(2210);d.hop(2580);d.down('right');
  d.until(()=>d.s.hits>0,90);const x=d.s.x;d.tick(12);
  assert(d.s.x<x-143);assert.equal(d.s.hits,1);assert(d.s.safe>0);
});

test('each future friend grants exactly their route and keeps the other two dormant',()=>{
  for(const door of doors){
    const d=run({visit:true,earned:[door.kind]});
    assert.deepEqual(d.s.team,['bubble',door.kind]);
    assert.equal(d.s.kind,door.kind);
    for(const other of doors)if(other!==door){
      assert(!d.w.choose(other.kind));assert(!d.w.active(d.w.byId[other.top]));
    }
    assert(!d.w.shortcuts().some(x=>x[0]===door.spot));assert(!d.w.travel(door.spot));
    // Isolate the material, independent of the input route test above.
    const state=d.w.saveGame();state.last=door.spot;state.safeX=door.x-12;
    const near=run({visit:true,earned:[door.kind],save:state});
    near.tap('swap');assert.equal(near.s.kind,'bubble');
    near.tap('cast');near.tick(27);assert(!near.w.active(near.w.byId[door.top]));
    near.tap('swap');near.tap('cast');near.tick(31);
    assert(near.w.active(near.w.byId[door.top]));
    const saved=near.w.saveGame();
    const borrowed=run({visit:true,earned:[],save:saved});
    assert(!borrowed.w.active(borrowed.w.byId[door.top]));
    assert(!borrowed.w.choose(door.kind));assert.equal(borrowed.s.kind,'bubble');
  }
});
test('the future preview inherits a completed map, and never edits the story checkpoint',()=>{
  const original=run();
  assert(!original.w.travel('hill'));assert.deepEqual(original.w.shortcuts(),[]);
  original.adventure();
  const record=original.w.saveGame(),before=JSON.stringify(record);
  const later=run({visit:true,inherit:record});
  assert.equal(later.s.count,original.s.count);
  assert(later.w.travel('brook'));later.arrive('brook');
  assert(!later.w.travel('orchard'));
  assert(later.w.travel('pool'));later.arrive('pool');
  assert(later.w.travel('peak'));later.arrive('peak');
  assert(later.w.travel('hill'));later.arrive('hill');
  assert.equal(JSON.stringify(record),before);
  const story=run({save:record});
  assert.equal(story.s.floor.id,'peak');assert(!story.w.choose('ice'));
  assert(!story.s.found);
});
test('a wrong saved partner and an unearned shortcut never strand the player',()=>{
  const state=run({visit:true}).w.saveGame();
  state.partner=state.kind;
  state.safeX=2096;state.last='loft';state.open.push('wind');
  const d=run({visit:true,earned:['ice'],save:state});
  d.arrive('hill');assert.equal(d.s.kind,'ice');assert.equal(d.s.partner,'bubble');
  d.tap('water');assert.equal(d.s.kind,'ice');
  d.tap('swap');assert.equal(d.s.kind,'bubble');
});
test('the first bud accepts a cast from either side while enemies respect facing',()=>{
  const d=run();
  d.to(1120);assert.equal(d.s.face,1);
  assert.equal(d.w.aim().item.key,'bud');
  d.tap('cast');d.tick(14);assert(d.s.open.bud!=null);
  d.to(1500);d.hop(1880);d.to(2225);d.hop(2600);
  assert.equal(d.w.aim().item,d.w.foes[0]);
  d.to(2540);assert.equal(d.s.face,-1);
  assert.equal(d.w.aim(),null);
});
test('Frost can touch the spout, the stream or the pond without changing cast range',()=>{
  const save=run({visit:true}).w.saveGame();
  save.last='brook';save.safeX=9381;save.kind='ice';
  const d=run({visit:true,save});
  const {x,y}=doors[1];
  for(const h of [4,124,283,460,563])assert.equal(d.w.aim({x,y:y-h})?.item,doors[1]);
  assert(!d.w.aim({x:x+200,y:y-320}));
  d.tap('cast',{x,y:y-311});d.tick(9);
  assert(d.s.open.falls!=null);assert(!d.w.active(d.w.byId.ice1));
  d.tick(15);assert(d.w.active(d.w.byId.ice1));
});
test('distant taps give a clue, and a stationary Rise works at the Raincatcher ride stop',()=>{
  const d=run({visit:true}), {x,y}=doors[1];
  d.s.revealed.brook=d.s.revealed.pool=true;
  assert(d.w.travel('brook'));d.tap('ice');
  assert(!d.tap('cast',{x,y:y-304}));
  assert.match(d.s.toast.msg,/closer to the waterfall/);
  assert(!d.s.shot);assert.equal(d.s.open.falls,undefined);
  assert(d.w.travel('pool'));d.tap('water');
  d.tap('power');d.until(()=>d.s.floor);d.arrive('spray1');
});
test('the two valid last mirrors in Sun Thread both lead to the flower',()=>{
  for(const last of [1,2]){
    const p=puzzle(1);
    for(let i=0;i<4;i++)p.cast(i,i);
    assert.equal(p.left,1);
    p.hint();p.hint();assert.match(p.hint(),/mirror 2/);
    assert.equal(p.guide,1);
    assert(p.cast(last,5));assert(p.done);
  }
});
test('Hush Hollow can be taken first but boots must be collected above the bridge',()=>{
  const d=run();d.startLoom();d.board([0,2,4]);d.to(7230);d.tap('cast');d.tick(14);
  d.to(7750);d.drop(8035);d.arrive('down1');d.to(8150);d.hop(8470);d.arrive('down2');
  assert(!d.s.boots);assert(!d.events.some(e=>e[0]==='boots'));
  d.to(8610);d.hop(8930);d.to(9495);d.hop(9785);d.to(9857);d.hop(10165);
  d.to(10267);d.hop(10567);d.arrive('up3');d.hop(10390);d.arrive('steps');
  d.to(10171);d.hop(9850);d.arrive('brook');d.to(9660);d.tap('cast');d.tick(15);
  d.to(8907);d.hop(8571);d.arrive('roof');assert(!d.s.boots);
  d.to(8294);assert(d.s.boots);assert.equal(d.events.filter(e=>e[0]==='boots').length,1);
  assert.equal(d.s.fails+d.s.hits,0);
});
test('a stage boundary requires a restored world',()=>{
  const d=run();d.startLoom();d.to(6180);d.down('right');
  d.tap('jump');d.tick(11);d.tap('jump');d.until(()=>d.s.miss>0);
  d.up('right');d.tick(16);d.arrive('loom');
  assert.equal(d.w.stage(),0);assert(!d.w.active(d.w.byId.trail));assert(d.s.room);
});
test('Pebble gets heard even if a child solves quickly or resumes during an exchange',()=>{
  require('./score');
  require('./storybook');
  const cast=Object.fromEntries(Object.entries(require('./Voice/cast.json')).map(([k,v])=>[k,{...v,mouth:v.visemes}]));
  const audio=global.Audio;
  global.Audio=class {paused=true;load(){}pause(){}play(){return Promise.resolve();}};
  try{
    // Caption mode uses the actual duration of each recorded performance.
    function make(){
      const a=Garden.makeScore({music:{},sounds:{},speech:{},cast});
      a.muted(true);a.begin();return a;
    }
    for(const wait of [0,3,6,11,28]){
      const d=run();d.adventure({click:true});
      const a=make(), w=Garden.game({emit:a.event});
      w.start();let i=0;
      const tick=()=>{
        for(let j=0;j<4;j++)w.tick(1/120);
        a.update(1/30,w.s);
      };
      assert.equal(Garden.pageCount(w),1);
      for(let f=0;f<d.frame+480;f++){
        if([d.marks.loom,d.marks.bell,d.marks.thread].includes(f)){
          for(let n=0;n<wait*30;n++)tick();
        }
        while(d.input[i]?.[0]===f){
          const [,k,down,pos]=d.input[i++];
          if(down)w.press(k,pos);else w.release(k);
        }
        tick();
        if(!w.s.pip)assert(Garden.pageCount(w)<8);
      }
      assert(w.s.done);assert.equal(Garden.pageCount(w),9);
      const history=a.recent,order=history.find(k=>k==='hold'||k==='order');
      assert(order);assert.equal(history[history.indexOf(order)+1],'wrong');
      const essential=['plea','lift',order,'wrong','proof','free','sorry','sorry2','cold','north','answer'];
      assert.deepEqual(history.filter(k=>essential.includes(k)),essential);
      if(history.includes('who'))assert.equal(history[history.indexOf('who')+1],'keeper');
      if(history.includes('turn'))assert.equal(history[history.indexOf('turn')+1],'team');
      assert.equal(a.speaking,false);
    }
    for(const page of Garden.pages){
      assert(page.lines.every(k=>cast[k]&&lines[k]));
      if(page===Garden.pages[7])break;
      for(const id of page.lines)if(lines[id].speaker==='Pip')assert.equal(lines[id].face,'bubble');
    }
    const a=make(),b=make();
    const fast=make(),early=make();
    fast.talk(['turn','team']);fast.event('solved',2);fast.next();
    assert.equal(fast.now.key,'team');
    early.talk(['proof','turn','team']);early.event('solved',2);
    assert.deepEqual(early.pending,['proof']);
    a.talk(['who','keeper','hold','wrong','roots']);
    b.talk(serialise(a.pending));
    assert.equal(b.now.key,'who');assert.deepEqual(b.pending,a.pending);
    b.next();assert.equal(b.now.key,'keeper');
    const d=run();d.startLoom();
    const restored=run({save:serialise(d.w.saveGame())});
    assert(restored.s.flags.meeting<=-2);
  }finally{
    if(audio===undefined)delete global.Audio;else global.Audio=audio;
  }
});
test('the second puzzle cannot be skipped by spending the boots twice',()=>{
  const d=run();d.startLoom();d.board([0,2,4]);
  const save=d.w.saveGame();save.last='thread';save.safeX=13152;save.boots=true;
  const start=run({save});const {s,w}=start;
  assert(s.room&&s.room.id===1&&s.boots);
  start.down('right');start.tap('jump');start.tick(11);start.tap('jump');
  assert(!s.airStep);
  start.until(()=>s.miss>0);start.up('right');start.tick(16);start.arrive('thread');
  assert.equal(w.stage(),1);assert(!w.active(w.byId.sunwalk));assert(s.room);
});
test('water cannot raise the garden when Splash is far above its source',()=>{
  const d=run({visit:true});const save=d.w.saveGame();
  save.last='crown4';save.safeX=15526;save.kind='water';save.partner='ice';
  const testRun=run({visit:true,save});testRun.tap('power');testRun.tick(35);
  assert(!testRun.w.active(testRun.w.byId.rain));testRun.arrive('crown4');
});
