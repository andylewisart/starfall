const {makeRun}=require('./snow.js');
const {test}=require('node:test');
const assert=require('node:assert/strict');
function player(){
 const r=makeRun(()=>{});let dir=0,magic=false;
 function key(id,on){
   if(id==='right'||id==='left')dir=on?(id==='left'?-1:1):0;
   else if(id==='pip'){magic=on;if(on)r.pip()}
   else if(on)r[{jump:'jump',cast:'wand',door:'enter'}[id]]();
 }
 function frame(n=1){while(n-->0){r.step(1/120,dir,false,magic);r.step(1/120,dir,false,magic)}}
 return {r,key,frame};
}
test('Complete the ascent, both beacons, bonus jewels and the rescue',()=>{
 const {r,key,frame}=player(),stops=[];
 testRoute(r,key,frame,id=>stops.push(id));
 assert.equal(r.s.saved,3);assert.ok(r.s.won);assert.equal(r.s.secrets,r.s.total);
});
function testRoute(run,send,frame,report){
 const s=run.s;
 function check(ok,text){if(!ok)throw Error(text+' in '+s.room.name+' at '+Math.round(s.x)+','+s.y+' / jewels '+s.secrets+' / '+Array.from(s.lit))}
 function tap(id){send(id,true);send(id,false)}
 function go(x,y,hop=false){
   const sign=Math.sign(x-s.x),key=sign>0?'right':'left';
   if(hop)tap(hop===2?'pip':'jump');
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
   check(Math.abs(x-s.x)<78&&(!y||y===s.y),'wanted '+x+' on '+y);
 }
 function hop(x,y){go(x,y,true)}
 function cast(key,n=1){
   for(let i=0;i<n;i++){tap('cast');frame(20)}
   if(key)check(s.lit.has(key),'missing '+key)
 }
 function gate(id){tap('door');frame(3);check(s.room.id===id,'missed gate to '+id);report(id)}
 function gems(n){check(s.secrets===n,'wanted '+n+' gems')}

 function bounce(x,y){go(x,y,2)}
 function waitCast(key){
   for(let n=0;n<320&&!run.ready(run.target());n++)frame();
   check(run.ready(run.target()),'no gold ring for '+key);frame(9);
   cast(key);
 }
 function climb(x,y){
   go(x-84,y);bounce(x+194,y-240);go(x+352);hop(x+595,y-375);go(x+780)
 }
 function high(x,y){
   go(x-100,y);tap('jump');frame(23);bounce(x+233,y-375);go(x+496);hop(x+781,y-375)
 }
 function glide(x,y){
   go(x-92,y);send('pip',true);send('right',true);frame(130);
   send('pip',false);send('right',false);frame(52);check(s.y===y+232,'missed float')
 }
 function chime(x,y,key){
   go(x-152,y);tap('pip');frame(75);check(s.lit.has(key),'missed pink ring');
   go(x-50,y);hop(x+192,y-34);hop(x+507,y-65)
 }
 // Snowbell and the first hidden high trail
 bounce(365,900);bounce(633,659);go(910,1150);climb(1070,1150);
 go(2170);bounce(2365,519);go(2580,775);glide(2800,775);go(3920);gems(3);gate(2);
 // Lantern Wood
 bounce(582,490);go(765,740);glide(865,740);bounce(1980,718);
 go(2150,972);hop(2440,1085);bounce(2600,845);go(2745,1085);chime(2826,1085,'echo');
 go(3630);bounce(3770,770);bounce(3980,528);go(4120,1020);glide(4160,1020);
 go(5290);hop(5580,1375);go(5910,1630);go(5700);hop(5520,1760);hop(5210,1885);
 hop(5460,1760);hop(5730,1630);bounce(5790,1375);hop(6090,1502);go(6360);gems(10);gate(4);
 // Mirror Lake
 bounce(510,1028);go(735,1280);climb(820,1280);bounce(1720,655);go(1990,905);
 glide(2150,905);bounce(3170,890);go(3380,1137);chime(3470,1137,'mirrorstone');
 go(4240);hop(4530,952);bounce(4570,703);bounce(4855,455);hop(5240,830);bounce(5390,595);go(5610,830);cast('lake');go(5820);gems(16);gate(0);
 // Back through the village
 go(3700);bounce(3710,730);go(4040,1007);go(4200);go(4580,1160);go(4690,1288);
 hop(4420,1160);hop(4400,1007);hop(4700,875);bounce(4820,633);go(5100,875);
 go(4700);hop(4400,1007);go(4310);gems(19);gate(1);
 // Fir Ridge
 bounce(550,1780);bounce(880,1530);go(1150,1910);
 climb(1310,1910);bounce(2280,1282);go(2580,1535);chime(2800,1535,'ridgegem');
 go(3170,1705);go(3500,1830);go(3740,1955);hop(3460,1830);hop(3260,1705);bounce(3420,1470);
 go(3820);hop(4120,1340);bounce(4210,1094);go(4340,1340);hop(4650,1220);
 high(4920,1220);bounce(5800,590);go(6020,845);gems(26);gate(3);
 // North tower
 bounce(520,1584);go(705,1830);chime(770,1830,'brass');bounce(1400,1510);bounce(1680,1260);
 go(1880,1640);go(2240);high(2450,1640);bounce(3540,1014);go(3620,1014);
 hop(3950,1140);chime(4280,1140,'pendulum');bounce(4870,825);go(5000,1075);hop(5240,944);
 go(5370);cast('sky');go(5690);gems(31);gate(6);
 // The second beacon leads up to the refuge, regardless of the order.
 climb(1070,1290);go(2150);hop(2490,780);go(2875);gate(5);
 // Break the three chains without touching Frost
 bounce(555,1255);go(705,1510);glide(760,1510);bounce(1760,1490);go(1880,1742);
 high(2100,1742);bounce(3120,1115);go(3340,1367);chime(3468,1367,'lastice');
 go(4280);hop(4590,1170);bounce(4600,915);go(4800,1170);hop(5110,1060);gems(35);
 waitCast('chain5190');go(5320);hop(5530,923);waitCast('chain5530');
 go(5900,1060);go(6000);hop(6220,923);waitCast('chain6210');frame(235);
 check(s.cleared&&!s.won&&s.type==='ice','rescue gives the wand before the ending');
 go(6440,1060);cast('gift');frame(25);
 check(s.room.platforms.filter(p=>p.kind==='ice'&&run.visible(p)).length===4,'missing ice road');
 hop(6650,935);hop(6860,810);hop(7090,685);hop(7370,685);
 check(s.skating&&!s.won,'must reach the gate on ice');
 go(7650,685);report('won');
}


test('Regular wand cannot freeze the falls or bypass the rescue',()=>{
 const {r,key,frame}=player(),s=r.s;
 assert.equal(s.type,'star');
 r.travel(5);s.x=6440;s.y=1060;
 assert.equal(r.target(),undefined);r.wand();frame(15);assert.ok(!s.lit.has('gift'));
 assert.equal(s.room.platforms.filter(p=>p.kind==='ice'&&r.visible(p)).length,0);
 assert.ok(!s.won);
});
test('Flying owls must be in range. Repeated wand taps miss, a timed shot follows the owl',()=>{
 const {r,frame}=player(),s=r.s;r.practiceRescue();
 const owl=r.target(),initial=owl.x;
 for(let i=0;i<30;i++){r.wand();frame(17)}
 assert.equal(s.saved,0);assert.ok(Math.abs(owl.x-initial)>10);
 for(let i=0;i<310&&!r.ready(owl);i++)frame();
 assert.ok(r.ready(owl));const start=owl.x;r.wand();frame(7);
 assert.notEqual(owl.x,start);assert.equal(s.bolts[0].x1,owl.x);
 frame(12);assert.equal(s.saved,1);
 s.x=5530;frame(1);assert.equal(r.target(),undefined);
});
test('The first tap lifts Lorelei to a jewel without steering. No double bounce in air',()=>{
 const {r,key,frame}=player(),s=r.s;
 key('pip',true);frame(42);r.pip();frame(5);assert.ok(s.vy>0&&s.vy<=188);assert.ok(s.float>.5);
 key('pip',false);frame(35);assert.equal(s.secrets,1);
});
test('Pip can glide from the top jewel in Lantern Wood to the lower flag in view',()=>{
 const {r,key,frame}=player(),s=r.s;
 r.travel(2,'shortcut');
 const jewel=s.room.platforms.find(p=>p.x===3870);
 s.x=jewel.x+100;s.y=jewel.y;s.ground=jewel;
 frame(50);
 key('jump',true);frame(20);key('pip',true);key('right',true);
 let deepest=0;
 for(let i=0;i<510&&!s.ground;i++){
   if(s.x>=4950)key('right',false);
   frame();
   assert.ok(!s.fall,'respawned before reaching the flag');
   deepest=Math.max(deepest,s.y-s.camY);
 }
 assert.equal(s.ground?.x,4880);
 assert.ok(deepest<630,'camera lost Lorelei during her descent');
 assert.equal(s.misses,0);
});
test('Missing a float returns to the launch circle and keeps previous lessons',()=>{
 const {r,key,frame}=player(),s=r.s;r.travel(2,'wood');
 key('right',true);frame(60);key('right',false);frame(16);
 key('pip',true);key('pip',false);key('right',true);frame(52);key('right',false);frame(108);
 assert.equal(s.x,770);assert.ok(s.misses);assert.equal(s.y,740);assert.equal(r.lesson().move,'float');
});
test('Shortcuts work both ways and both beacons are needed',()=>{
 const {r}=player(),s=r.s;
 r.travel(0,'summit');assert.equal(r.visible(s.room.gates[2]),false);
 for(const id of [1,2]){
   r.travel(id,'shortcut');s.x=s.room.gates.find(g=>g.key==='shortcut').x;
   r.enter();assert.equal(s.room.id,3-id);assert.ok(s.ground);
 }
});
test('A plain jump or wand cannot ring a bubble chime',()=>{
 const {r,key,frame}=player(),s=r.s;r.travel(3);s.x=618;
 r.jump();r.wand();frame(70);assert.ok(!s.lit.has('brass'));
 r.pip();frame(72);assert.ok(s.lit.has('brass'));r.travel(0);r.travel(3);
 assert.ok(r.visible(s.room.platforms.find(p=>p.lock==='brass')));
});

test('Either beacon can be last. The first sends us down and the second leads uphill',()=>{
 for(const order of [[3,4],[4,3]]){
   const {r,frame}=player(),s=r.s;
   for(const [step,id] of order.entries()){
     r.travel(id);
     const area=s.room,exit=area.gates.find(g=>g.lock);
     const tower=area.targets.find(o=>o.kind==='beacon');
     for(const key of area.required)s.lit.add(key);
     s.ground=area.platforms.find(p=>p.y===exit.y&&p.x<=exit.x&&p.x+p.w>=exit.x);
     s.x=tower.x;s.y=exit.y;
     r.wand();frame(24);
     assert.equal(s.collected,step+1);
     s.x=exit.x;r.enter();
     assert.equal(s.room.name,step?'Snowpass':'Foothills');
     assert.ok(s.ground&&!s.cleared);
   }
   s.x=152;r.enter();assert.equal(s.room.id,0);
   s.x=5270;r.enter();assert.equal(s.room.name,'Snowpass');
 }
});
