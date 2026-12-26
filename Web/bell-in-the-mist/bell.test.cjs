'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const play=require('./tests/trail.cjs');
const lines=require('./lines'),mine=require('./Voice/cast.json'),shared=require('../hanging-gardens/Voice/cast.json');
const G=globalThis.Garden,copy=o=>JSON.parse(JSON.stringify(o));
const found={stars:new Set,gems:new Set};
const keep=p=>{for(const k of ['stars','gems'])p.w[k].forEach((a,i)=>a.got&&found[k].add(i));};
const from=(save,options={})=>play({...options,save:copy(save),heard:true});
const parts=['river','breaking','garden','road','trees','stair','fly'];
const saves={};

test('The whole chapter can be finished with the buttons alone, in story order',()=>{
  const p=play();p.w.start();
  for(const part of parts){p[part]();saves[part]=p.w.saveGame();}
  keep(p);
  assert.equal(p.s.fails,0);assert.equal(p.s.hits,0);
  assert(p.s.complete&&p.s.done&&p.s.pip);
  assert(p.s.t>90&&p.s.t<200,'a direct run takes '+p.s.t);
  const order=['hello','grab','vow','toe','come','watch','count','dry','stair','float','answer'].map(k=>p.log.indexOf(k));
  assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])),'story order '+order);
  assert.equal(new Set(p.log).size,p.log.length,'a line was spoken twice');
});

test('The high road, the mist road, the middle road and the lower stair all lead on',()=>{
  const routes=[['river','breaking','garden','highRoad','trees','lowStair','steps'],['river','breaking','garden','mistRoad'],
    ['lowRiver','lowBreaking','lowGarden','middleRoad']];
  for(const route of routes){const p=play();for(const part of route)p[part]();keep(p);assert(p.s.fails<3);}
});

test('Every star and every jewel can be reached on a first visit',()=>{
  const p=from(saves.stair.complete?saves.stair:saves.trees),left=k=>p.w[k].map((a,i)=>[i,a]).filter(([i])=>!found[k].has(i));
  const sky=[];
  for(const k of ['stars','gems'])for(const [i,a] of left(k)){
    if(a.home==='sky'){sky.push([k,i]);continue;}
    // Stand on its own ledge, run past it and jump.
    const tries=[0,60,110,160,-60,-110,-160];let got=false;
    for(const lead of tries){
      const q=from({...saves.fly,last:{road1:'n2',first:'bank2'}[a.home]||a.home,safeX:90,stars:[],gems:[],defeated:p.w.foes.map(()=>true)}),b=q.w[k][i],y=()=>q.w.byId[a.home].y;
      const ledge=q.w.byId[a.home],inside=x=>Math.max(ledge.x+20,Math.min(ledge.end-20,x));
      try{
        if(a.home==='first'){q.go(a.x-lead/4);}
        else if(a.home==='road1'){q.go(14400);q.go(15000,{jumps:[a.x-lead]});}
        else{q.go(inside(a.x-lead));q.still();q.press('jump');q.press(lead>=0?'right':'left');q.wait(()=>b.got||q.s.vy>0,60);q.release('jump');q.wait(()=>b.got||!!q.s.floor||q.s.miss>0,120);}
      }catch{}
      if(b.got){got=true;break;}
    }
    assert(got,'cannot reach '+k+' on '+a.home+' at '+Math.round(a.x)+','+Math.round(a.y));
    found[k].add(i);
  }
  // The sky takes a few flights, as it would for a person.
  for(let n=0;n<12&&sky.some(([k,i])=>!found[k].has(i));n++){
    const q=from(saves.trees);q.stair();
    q.fly(sky.filter(([k,i])=>!found[k].has(i)).map(([k,i])=>q.w[k][i]));keep(q);
  }
  for(const k of ['stars','gems'])assert.deepEqual(left(k).map(([,a])=>[a.home,Math.round(a.x),Math.round(a.y)]),[]);
});

test('Closing the page after any part loses nothing and strands no one',()=>{
  parts.slice(0,-1).forEach((part,i)=>{
    const save=copy(saves[part]),p=from(save);
    assert.equal(p.s.count,save.stars.filter(Boolean).length);
    assert.equal(p.s.jewels,save.gems.filter(Boolean).length);
    p.wait(()=>!!p.s.floor,60,'awake after '+part);
    p[parts[i+1]]();
    assert.equal(p.w.saveGame().stars.filter(Boolean).length>=p.s.count,true);
  });
});

test('Four Feet: every bed ends up on a root she can see, and no choice is a dead end',()=>{
  const all=G.ties.map((_,i)=>i),wins=[];
  for(let m=0;m<2**all.length;m++){
    const on=all.filter(i=>m>>i&1),held=G.tied(on).size===4;
    if(held)wins.push(on);
    assert(!(held&&on.length<4),'too easy '+on);
    if(held)for(const bed of [1,2,3,4])assert(on.some(i=>G.ties[i].includes(bed)),'bed '+bed+' floats free in '+on);
  }
  const best=wins.filter(on=>on.length===4).map(on=>on.join(''));
  assert(best.includes(G.answers[0].join(''))&&best.length===9,'nine ways: '+best);
  const p=play();p.river();p.breaking();p.go(9780);p.still();p.wait(()=>p.s.room?.id===0,60);
  for(const i of [0,1,2,3]){p.tap('cast',{x:p.w.tieMid(i)[0],y:p.w.tieMid(i)[1]});p.wait(14);}
  p.wait(300);assert.equal(p.w.saveGame().rooms[0],false);assert.equal(p.s.room.on.length,4);
  for(let i=0;i<5;i++){p.tap('undo');p.wait(10);}
  assert.equal(p.s.room.on.length,0,'undo gives the light back');
  for(const i of G.answers[0]){p.tap('cast',{x:p.w.tieMid(i)[0],y:p.w.tieMid(i)[1]});p.wait(14);}
  p.wait(()=>p.w.peb.mode==='follow',400,'solved after a mistake');
});

test('Pressing anything at all, for a long time, never breaks or strands the game',()=>{
  const keys=['left','right','right','jump','jump','cast','power','undo','swap','reset'];
  let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
  const starts=[null,...parts.slice(0,-1).map(k=>saves[k]),saves.fly];
  for(const [n,save] of starts.entries())for(let run=0;run<3;run++){
    const p=save?from(save):play();
    const x=p.s.x;
    for(let i=0;i<220;i++){
      const k=keys[Math.floor(rnd()*keys.length)],hold=1+Math.floor(rnd()*22);
      const pos=rnd()<.35?{x:p.s.x+(rnd()-.4)*900,y:p.s.y-rnd()*400}:undefined;
      p.press(k,pos);p.wait(hold);p.release(k);
      if(i%40===39){
        const again=from(p.w.saveGame());again.wait(40);
        assert(again.s.floor||again.s.miss||again.s.y<1400,'woke up falling after '+n);
        assert.equal(again.s.count>=p.s.count,true);
      }
      if(p.s.done)p.w.explore();
    }
    p.wait(()=>p.s.floor||p.s.fly,900,'came to rest from start '+n+' ('+Math.round(x)+')');
  }
});

test('Pebble never hangs in the air: wherever she stops, he finds his feet',()=>{
  const under=p=>p.w.solid.some(q=>p.w.peb.x>=q.x-13&&p.w.peb.x<=q.end+13&&p.w.firm(q,p.w.peb.x)&&Math.abs(p.w.top(q,p.w.peb.x)-p.w.peb.y)<16);
  let seed=21;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
  let checks=0;
  for(const k of ['garden','road','trees'])for(let run=0;run<14;run++){
    const p=from(saves[k]);
    for(let i=0;i<14;i++){
      for(let j=0;j<5;j++){const b=['left','right','right','jump','jump','power'][Math.floor(rnd()*6)];p.press(b);p.wait(2+Math.floor(rnd()*16));if(b==='jump'||b==='power'||rnd()<.6)p.release(b);}
      for(const b of ['left','right','jump','power'])p.release(b);
      let still=0;for(let n=0;n<420&&still<45;n++){p.wait(1);still=p.s.floor&&Math.abs(p.s.vx)<5&&!p.s.miss?still+1:0;}
      if(still<45||p.w.peb.mode!=='follow')continue;
      checks++;assert(under(p),k+' run '+run+': Pebble at '+Math.round(p.w.peb.x)+','+Math.round(p.w.peb.y)+' while she stands on '+p.s.floor.id+' at '+Math.round(p.s.x)+','+Math.round(p.s.y));
    }
  }
  assert(checks>200,'only '+checks+' stops looked at');
  // The lift in the root road: she steps on, calls him back, and he rides up beside her.
  const p=from(saves.garden);p.go(11600);p.s.face=1;p.tap('power');p.wait(()=>p.w.byId.t1.y>540,400);
  p.go(11960,{jumps:[11700]});p.still();p.tap('power');p.wait(()=>p.w.byId.t1.y<336,600);p.wait(30);
  assert(Math.abs(p.w.peb.y-p.w.byId.t1.y)<4,'he rose with the stone: '+p.w.peb.y+' and '+p.w.byId.t1.y);
});

test('Out of sparks: the two ways on appear, and either one works',()=>{
  const p=from(saves.breaking);p.go(9780);p.still();p.wait(()=>p.s.room?.id===0,60);
  const cast=i=>{p.tap('cast',{x:p.w.tieMid(i)[0],y:p.w.tieMid(i)[1]});p.wait(14);};
  for(const i of [0,1,2])cast(i);assert(!p.w.stuck());
  cast(3);p.wait(40);assert(p.w.stuck(),'the last spark is spent');
  p.tap('undo');p.wait(5);assert(!p.w.stuck());assert.equal(p.s.room.left,1);
  cast(3);p.wait(40);assert(p.w.stuck());p.tap('reset');p.wait(5);assert(!p.w.stuck());assert.equal(p.s.room.left,4);
});

test('Waking up on the bell rock still leads to Pip',()=>{
  
  const q=from({...saves.trees,last:'crag',safeX:60});
  q.wait(20);assert(!q.s.pip);q.go(22980,{until:()=>q.s.fly});q.wait(()=>q.s.fly,600,'take off');
  assert(q.s.pip);
});

test('Nobody has to lose the plot: every random game can still be won',()=>{
  let seed=99;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
  const at={garden:'road',road:'trees',trees:'stair'};
  for(const [k,next] of Object.entries(at))for(let run=0;run<3;run++){
    const p=from(saves[k]);
    for(let i=0;i<90;i++){const b=['left','right','jump','cast','power','undo'][Math.floor(rnd()*6)];p.press(b);p.wait(1+Math.floor(rnd()*14));p.release(b);}
    const q=from({...p.w.saveGame(),last:saves[k].last,safeX:saves[k].safeX});
    q[next]();
  }
});

test('On the green return visit all three gardens open, each with its own friend',()=>{
  const p=play({visit:true,earned:['bubble','ice','water','luck'],inherit:copy(saves.fly)});
  assert.deepEqual(p.s.team,['bubble','ice','water','luck']);
  assert.equal(p.s.count,saves.fly.stars.filter(Boolean).length);
  const doors=G.doors;
  for(const d of doors){
    const wrong=p.s.team.find(k=>k!==d.kind);
    const q=play({visit:true,earned:['bubble','ice','water','luck']});
    const spot=q.w.land.find(l=>!l.when&&d.x>l.x&&d.x<l.end&&Math.abs(l.y-(d.floor??l.y))<9);
    assert(spot,'a place to stand at '+d.key);
    const r=play({visit:true,earned:['bubble','ice','water','luck'],save:{...q.w.saveGame(),last:spot.id,safeX:d.x-spot.x-60}});
    r.w.choose(wrong);r.wait(5);r.s.face=1;r.tap('cast');r.wait(60);
    assert(r.s.open[d.key]==null,wrong+' must not open '+d.key);
    r.w.choose(d.kind);r.wait(5);r.go(d.x-20);r.still();r.go(d.x-60);r.still();r.s.face=1;r.tap('cast');r.tap('power');r.wait(()=>r.s.open[d.key]!=null,240,d.kind+' opens '+d.key);
  }
});

test('Every line has a recording with mouth shapes that match its length',()=>{
  const dir=k=>k in mine?path.join(__dirname,'Voice'):path.join(__dirname,'../hanging-gardens/Voice');
  for(const k of Object.keys(lines)){
    const take=mine[k]||shared[k];
    assert(take,'no recording of '+k);
    assert(take.seconds>.2&&/[1-9a-f]/i.test(take.visemes),k);
    assert(Math.abs(take.visemes.length-take.seconds*25)<2,k);
    assert(fs.statSync(path.join(dir(k),k+'.mp3')).size>2048,k);
  }
});

test('Every picture the map, the rides and the scenery ask for exists',()=>{
  const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
  const has=new Set([...['../hanging-gardens/palette.js','route.js','scenery.js'].map(read).join('').matchAll(/clip\('([^']+)'/g)].map(m=>m[1]));
  const map=read('route.js'),wants=[...map.match(/route\.icons=\[[\s\S]*?\]\];/)[0].matchAll(/\['\w+',-?\d+,'(\w+)'/g)].map(m=>m[1]);
  wants.push(...map.match(/route\.badges=\[(.*?)\]/)[1].replace(/'/g,'').split(','));
  wants.push(...[...read('play.js').match(/const stops=\[[\s\S]*?\];/)[0].matchAll(/,'(\w+)'\]/g)].map(m=>m[1]));
  assert(wants.length>18);
  assert.deepEqual(wants.filter(k=>!has.has(k)),[]);
});
