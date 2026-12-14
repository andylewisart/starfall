// Drive the simulation using only movement, jump, wand and gate inputs.
// Run with node --test "Level 1/Source/route.test.cjs".
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {makeRun}=require('./vale.js');
function player(){
  const run=makeRun(()=>{});
  let direction=0;
  const send=(id,held)=>{
    if(id==='left'||id==='right')direction=held?(id==='left'?-1:1):0;
    else if(held)run[{jump:'jump',cast:'wand',door:'enter'}[id]]();
  };
  function frames(n=1){
    for(let i=0;i<2*n;i++)run.step(1/120,direction,false);
  }
  return {run,send,frames};
}
test('Tap jumps, wrong lamp, every hidden jewel, all three lanterns and the rescue',()=>{
  const {run,send,frames}=player();
  const stops=[];
  testRoute(run,send,frames,id=>stops.push(id));
  assert.deepEqual(stops,[1,3,1,4,1,2,1,5,'won']);
  assert.equal(run.s.secrets,run.s.total);
  assert.equal(run.s.collected,3);
  assert.ok(run.s.cleared);
});
test('A missed jump returns to a safe ledge without clearing pickups',()=>{
  const {run,send,frames}=player(),s=run.s;
  send('right',true);frames(111);send('right',false);frames(50);
  assert.equal(s.y,710);
  send('jump',true);send('right',true);frames(31);
  send('right',false);frames(40);
  assert.equal(s.y,548);
  send('right',true);frames(42);send('jump',true);frames(64);
  assert.equal(s.y,610);
  frames(90);send('right',false);
  const stars=s.stars;
  frames(80);assert.equal(s.y,610);assert.ok(s.ground);assert.ok(s.misses>0);
  assert.equal(s.stars,stars);assert.ok(stars>0);
});

test('Shields resist repeated shots, reopen and judge the press before the bolt lands',()=>{
  const {run,send,frames}=player(),s=run.s;
  run.travel(5);
  s.x=4500;s.y=628;
  frames(2);
  for(let i=0;i<30;i++){send('cast',true);frames(10)}
  assert.equal(run.count('curse'),0);
  assert.ok(s.beat.early);
  frames(86);assert.ok(s.beat.open);
  const first=s.beat.window;
  frames(96);assert.equal(s.beat.open,false);
  assert.ok(s.beat.window>first);
  frames(81);assert.ok(s.beat.open);
  while(s.beat.progress>.04)frames(1);
  send('cast',true);frames(15);
  assert.equal(run.count('curse'),1);
  assert.equal(s.cleared,false);
  s.x=4830;s.y=484;frames(3);
  send('cast',true);frames(25);
  assert.equal(run.count('curse'),1);
  assert.ok(s.beat.window<first);
});

function testRoute(run,send,frame,report){
 const s=run.s;
 function check(ok,text){if(!ok)throw Error(text+' in '+s.room.name+' at '+Math.round(s.x)+','+s.y+' / jewels '+s.secrets+' / '+Array.from(s.lit))}
 function tap(id){send(id,true);send(id,false)}
 function go(x,y,hop=false){
   const sign=Math.sign(x-s.x),key=sign>0?'right':'left';
   if(hop)tap('jump');
   let held=false;
   for(let i=0;i<300;i++){
     if(run.target()?.kind==='scout')tap('cast');
     const diff=sign*(x-s.x),v=Math.abs(s.vx);
     const push=diff>Math.max(3,v*v/(s.ground?7300:2900));
     if(push!==held){send(key,push);held=push}
     frame();
     check(!s.fall,'fell going to '+x+','+y);
     if(!held&&s.ground&&!s.vx&&i>2)break;
   }
   if(held)send(key,false);
   check(Math.abs(x-s.x)<55&&(!y||y===s.y),'wanted '+x+' on '+y);
 }
 function hop(x,y){go(x,y,true)}
 function cast(key,n=1){
   for(let i=0;i<n;i++){tap('cast');frame(20)}
   if(key)check(s.lit.has(key),'missing '+key)
 }
 function gate(id){tap('door');frame(3);check(s.room.id===id,'missed gate to '+id);report(id)}
 function gems(n){check(s.secrets===n,'wanted '+n+' gems')}
 // Clover Hill
 go(380);hop(570,461);hop(280,327);go(750);go(925);hop(1210,548);
 hop(1420,408);hop(1680,274);go(2150,610);cast('first');go(3580,610);
 go(3785,811);hop(3540,747);hop(3450,610);go(3600);hop(3890,498);go(4100);hop(4430,416);go(4870);
 gems(3);gate(1);
 hop(470,480);hop(750,367);go(1000);hop(1225,234);go(1320);hop(1620,210);gems(5);
 go(1420);go(1270,610);gate(3);
 // Moonwell
 go(686);hop(997,455);hop(1290,325);go(1480,730);go(1660);go(1780,997);go(1530,1120);go(1260,1250);
 hop(1530,1120);hop(1800,997);hop(1970,835);go(2230);hop(2530,955);
 cast(null);check(run.count('song')===0,'wrong sequence accepted');
 go(2960);cast();go(2570);cast();go(3350);cast('song');
 go(4220);go(4150);go(4230);
 go(4635);go(4750,1350);go(4870,1350);hop(4570,1220);hop(4320,1090);hop(4370,955);
 go(4590);hop(4900,820);go(5080);hop(5340,690);hop(5480,550);hop(5210,425);go(5550);hop(5810,562);cast('moon');go(6010);gems(9);gate(1);
 // Sunwheel
 hop(1520,475);go(1660);hop(1940,355);gate(4);
 hop(418,1190);hop(640,1055);hop(890,920);go(1140,1210);hop(1440,1085);go(1550);
 hop(1670,950);hop(1380,810);go(1560);go(1740,950);cast('gear',3);
 go(2680);hop(2720,950);hop(2520,820);hop(2240,690);go(2560);go(2950,1085);
 hop(3250,954);go(3510);hop(3810,830);go(4080);hop(4370,706);go(4520);
 hop(4800,580);cast('lift',2);
 go(4690);go(4630,832);go(4870,960);go(5080,1090);hop(4830,960);
 go(4750);hop(4640,832);hop(4490,706);go(4540);hop(4780,580);
 hop(4500,450);hop(4220,315);go(4040);hop(3760,185);cast('sun');go(3380);gems(13);gate(1);
 // Bell Gardens
 go(1400);go(650);hop(500,480);go(580);hop(855,367);gate(2);
 go(480);hop(670,582);hop(395,445);go(870,635);go(1120);hop(1420,515);go(1930);cast();hop(1750,370);hop(1450,224);cast('bells');
 go(1980);go(3240,515);hop(3370,380);hop(3665,260);go(3910,635);
 go(4020,872);go(4470,977);hop(4180,872);hop(4320,740);
 go(4600);hop(4890,618);hop(4940,470);hop(5210,340);hop(5450,210);go(5680,511);cast('garden');go(5910);gems(17);gate(1);
 go(2410,610);gate(5);
 // Rookery
 go(495);hop(635,631);hop(355,493);go(910,644);go(1210);hop(1510,510);go(1680);cast('last',2);
 go(2720);hop(2890,376);hop(3180,250);go(3410,626);go(3520);hop(3800,728);
 go(4100);go(4260,1010);go(4150);hop(3880,876);hop(3920,728);gems(20);
 function breakFeather(){
   const before=run.count('curse');
   for(let i=0;i<180&&!s.beat?.open;i++)frame();
   check(s.beat?.open,'no opening');
   frame(16);cast();
   check(run.count('curse')===before+1,'shield stayed up');
 }
 go(4140);hop(4450,628);breakFeather();go(4590);hop(4830,484);breakFeather();
 go(5150,628);go(5320);hop(5540,484);breakFeather();
 frame(210);check(s.won,'missing ending');report('won');
}

test('Owl shots carry Lorelei off a ledge, with time to recover and a safe retry',()=>{
 const run=makeRun(()=>{}),s=run.s;
 const ledge=s.room.platforms.find(p=>p.x===3120);
 Object.assign(s,{x:3150,y:ledge.y,ground:ledge,stars:3});
 const owl=s.owls.find(o=>o.stone);
 // Place the statue within range of the unbridged gap, send two shots.
 owl.anchor=owl.x=3410;owl.base=ledge.y;
 const shoot=dir=>{owl.shot={x:s.x,y:s.y-50,dir};run.step(1/120,0)};
 shoot(-1);assert(s.vx<-700&&s.vy<0);assert.equal(s.stars,2);
 shoot(1);assert(s.vx<0);assert.equal(s.stars,2);
 for(let j=0;j<60;j++)run.step(1/120,0);
 assert(s.x<3000&&s.y>ledge.y&&!s.ground);
 for(let j=0;j<190;j++)run.step(1/120,0);
 assert(s.ground&&!s.fall&&s.misses===1);
});
