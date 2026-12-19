const {test}=require('node:test');
const assert=require('node:assert/strict');
const {start}=require('./moon.js');
function drive(entry='harbor'){
 const r=start(undefined,entry),{s}=r;
 function tick(d=0,hold=false,n=1){
   for(let i=0;i<n;i++)r.step(1/120,d,true,hold);
 }
 function walk(x,y,move){
   if(move==='jump')r.jump();
   else if(move)r.power();
   for(let i=0;i<950;i++){
     const foe=r.target();
     if(foe?.kind==='scout'&&(!foe.bat||s.type!=='bubble'))r.wand();
     const dx=x-s.x,brake=s.ground?(s.ground.kind==='ice'?2150:3700):1650;
     tick(Math.abs(dx)>Math.max(5,s.vx*s.vx/(2*brake))?Math.sign(dx):0,move==='float'&&Math.abs(dx)>81);
     assert(!s.fall,'Fall at '+s.x+' to '+x);
     if(i>5&&s.ground&&Math.abs(dx)<16&&Math.abs(s.vx)<35)break;
   }
   assert(Math.abs(x-s.x)<21&&s.y===y,'At '+s.x+', '+s.y+' expected '+x+', '+y);
 }
 function lantern(){
   while(s.x<825)tick(1);
   r.power();walk(2490,1810);
 }
 return {s,r,tick,walk,lantern};
}
test('Surf, climb, freeze, float, recover the rain pearl and fly to the garden',()=>{
 const {s,r,walk,tick,lantern}=drive();
 assert.equal(s.type,'water');r.swap('luck');assert.equal(s.type,'water');
 walk(335,1575,'power');walk(565,1350,'power');walk(465,1350);walk(144,1000,'power');
 r.swap('bubble');walk(985,1010,'float');
 r.swap('water');walk(1296,660,'power');walk(1050,1010);walk(755,1810);
 lantern();assert(s.lit.has('tide'));walk(2960,1460,'power');
 walk(3026,1235,'power');walk(3230,1460);
 r.wand();tick(0,false,70);assert(!s.lit.has('ice'));
 r.swap('ice');r.wand();tick(0,false,70);assert(s.lit.has('ice'));
 walk(3920,1460);r.swap('bubble');walk(4055,1240,'power');walk(4360,1010,'power');walk(4875,1460);
 r.swap('bubble');walk(5800,1450,'float');
 walk(5570,1210,'power');walk(6250,1450);
 walk(6250,1450,'power');assert(s.lit.has('silk'));walk(6470,1450);
 walk(6850,1220,'power');walk(6990,1220);walk(7300,1060,'jump');
 walk(7136,838,'power');walk(6865,630,'power');walk(6990,1220);
 walk(7530,1060,'power');r.swap('water');walk(8090,715,'power');walk(8240,715);
 walk(8560,580,'jump');walk(8745,355,'power');walk(9780,580);
 assert.equal(s.steps,3);assert.equal(s.scene,3);
 for(const [i,type] of ['water','ice','bubble'].entries()){
   r.swap(type);assert.equal(s.round,i);
   walk(r.shrine.pad,580);
   for(let j=0;j<800&&!r.shrine.open;j++)tick();
   assert(r.shrine.open);
   r.power();tick(0,false,200);
 }
 assert(s.lucky);assert.equal(s.type,'luck');assert(!s.won);
 walk(10490,580);
 for(let i=1;i<=4;i++){
   walk(10490,580,'jump');assert.equal(s.streak,i);assert(s.gold);
 }
 walk(11130,-45,'power');
 tick(0,false,250);
 assert(s.won);s.won=false;
 r.swap('bubble');walk(11350,-276,'power');
 assert.equal(s.secrets,s.total);
});
test('Lantern feet stay on the ledges, including the Bamboo Falls gap',()=>{
 const {s}=drive();
 assert.equal(s.posts.length,13);
 for(const {x,y,base} of s.posts)assert(x-25>=base.x&&x+25<=base.x+base.w&&base.y===y);
});
test('The secret climb has no guide, needs more than a normal jump, and catches a miss',()=>{
 const {r,s,walk,tick}=drive();
 walk(335,1575,'power');walk(565,1350,'power');
 assert(!r.sequence('letters',k=>k).steps);
 r.jump();let apex=s.y;
 for(let i=0;i<145;i++){tick();apex=Math.min(apex,s.y)}
 assert(apex>1000);assert.equal(s.ground.y,1350);
});
test('A late launch, wrong circle and grounded spam cannot untie Lucky',()=>{
 const {r,s,walk,tick}=drive('lucky');
 walk(9420,580);
 while(r.shrine.open)tick();
 r.power();tick(0,false,190);assert.equal(s.round,0);
 for(const [i,type] of ['water','ice','bubble'].entries()){
   r.swap(type);
   if(i){
     for(let j=0;j<6;j++){r.power();tick(0,false,155)}
     assert.equal(s.round,i);
   }
   walk(r.shrine.pad,580);
   for(let j=0;j<600&&!r.shrine.open;j++)tick();
   r.power();tick(0,false,190);
   assert.equal(s.round,i+1);
 }
 walk(9800,580);r.swap('bubble');r.power();tick(1,true,62);tick(0,false,240);
 assert(!s.won);assert.equal(s.y,580);
 r.swap('luck');walk(9800,580);walk(9800,580,'power');
 tick(0,false,60);assert.equal(s.streak,0);
 walk(9800,580,'jump');assert.equal(s.streak,1);
 r.swap('bubble');r.swap('luck');assert.equal(s.streak,0);
});
test('Lucky builds all five jumps on flat ground, including after Keep exploring',()=>{
 const {r,s,tick,walk}=drive('clouds');
 function five(){
   let previous=0;
   for(let i=1;i<=5;i++){
     const y=s.y;
     i%2?r.jump():r.power();assert.equal(s.streak,i);
     let high=0;
     for(let j=0;!s.ground&&j<350;j++){tick(0,true);high=Math.max(high,y-s.y)}
     assert(s.ground);assert(high>previous+55);previous=high;
     tick(0,false,24);
   }
   assert(previous>750);assert.equal(s.streak,0);
 }
 walk(8810,580);five();
 walk(10490,580);for(let i=0;i<4;i++)walk(10490,580,'power');
 walk(11130,-45,'jump');tick(0,false,240);
 assert(s.won&&s.cleared);s.won=false;five();
});
test('A tap just before landing counts once and holding does not chain',()=>{
 const {r,s,tick}=drive('clouds');
 r.power();tick(0,true,40);r.power();assert.equal(s.streak,1);
 tick(0,true,53);assert(s.gold&&!s.ground);r.jump();
 tick(0,true,26);assert.equal(s.streak,2);assert(s.vy<0);
 tick(0,true,250);assert(s.ground);assert.equal(s.streak,0);
});
test('Wardrobe rewards depend on distinct placements, never bonus points or losses',()=>{
 const rewards=require('../../Starfall/Source/treasures.js');
 const {s}=drive();
 s.stars=500;assert(!rewards.summary(s).includes('✓'));
 s.room.secrets.forEach(o=>o.got=true);
 assert.match(rewards.summary(s),/Ruby tiara/);assert.doesNotMatch(rewards.summary(s),/Star cape/);
 s.stars=0;s.room.stars.forEach(o=>o.got=true);
 assert.match(rewards.summary(s),/Star cape/);assert.match(rewards.summary(s),/Ruby tiara/);
});
test('Facing a scout on either side of the stream fires the wand, even in Frost range',()=>{
 for(const type of ['water','bubble','ice'])for(const face of [-1,1]){
   const {s,r,tick}=drive();
   const owl=s.owls[1];
   r.swap(type);s.x=owl.anchor-face*188;s.y=owl.base;s.face=face;
   r.wand();assert.equal(s.bolts[0]?.o,owl);
   tick(0,false,32);assert.equal(owl.left,0);assert(!s.lit.has('ice'));
 }
});
test('A hit on the pier throws Lorelei several lengths even with countersteering',()=>{
 for(const dir of [0,1]){
   const {s,tick}=drive();
   s.x=785;
   const owl=s.owls.find(o=>o.stone);
   owl.x=owl.anchor=951;owl.base=s.y;
   owl.shot={x:s.x,y:s.y-50,dir:-1};
   tick();tick(dir,false,57);
   const distance=785-s.x;
   assert(s.ground&&distance>=(dir?300:345)&&distance<390,'Landed '+distance+' away');
 }
});
test('The first bat repels Pip, freezes under Frost and is weak to Splash, even across swaps',()=>{
 for(const [type,hits] of [['bubble',0],['ice',2],['water',1]]){
   const {r,s,tick}=drive(),bat=s.owls[0];
   assert(bat.bat);s.lit.add('tide');s.tideAt=-2;
   s.x=1540;s.y=1810;r.swap(type);
   const seq=r.sequence('letters',key=>key);
   assert.equal(seq.steps[1][1],'cast');
   assert.equal(seq.steps.length,type==='ice'?3:2);r.wand();
   assert.equal(s.bolts[0].o,bat);
   r.swap(type==='water'?'bubble':'water');tick(0,false,32);
   assert.equal(bat.left,hits===1?0:1);assert(!bat.pending);
   if(type==='bubble')assert(bat.bounced&&!bat.wounded);
   if(type==='ice'){
     const x=bat.x;tick(0,false,45);assert.equal(bat.x,x);
     r.swap(type);r.wand();tick(0,false,30);assert.equal(bat.left,0);
   }
 }
});
test('The painted wave leaves a fading trail after a land dash ends',()=>{
 const {s,r,tick}=drive();
 tick(1,false,25);r.power();tick(1,false,24);
 assert(s.surf&&s.wake.trail.length>4);
 tick(1,false,48);assert(!s.surf&&s.wake.end&&s.wake.trail.length);
 tick(1,false,77);assert.equal(s.wake,null);
});
test('A missed dash or mid-surf swap can render through the entire fall and retry',()=>{
 const {waves}=require('./voyage.js');
 const ctx={save(){},restore(){},beginPath(){},fill(){},
   ellipse(x,y,rx,ry){assert(rx>=0&&ry>=0,'expired foam reached the canvas')}};
 for(const [entry,dashAt,swapAt] of [['harbor',284,null],['',160,208]]){
   const {r,s,tick}=drive(entry);
   tick(1,false,dashAt);r.power();
   if(swapAt){tick(1,false,swapAt-dashAt);r.swap('bubble')}
   for(let i=0;i<180&&!s.fall;i++)tick(1);
   assert(s.fall&&s.wake.trail.length);
   for(let i=0;i<70&&s.fall;i++){
     waves(ctx,{},s,{see:()=>false});
     tick();
   }
   assert(!s.fall&&s.ground&&s.ground.kind!=='wave');
   assert.equal(s.wake,null);
 }
});
test('A fall returns to the pier without granting a lantern or Lucky',()=>{
 const {s,r,tick}=drive();
 tick(1,false,355);assert(!s.lit.has('tide'));
 tick(0,false,150);assert(s.ground&&s.x<1440);assert(!s.lucky);
 r.swap('ice');r.power();tick(0,false,80);assert.equal(s.steps,0);
});

test('Holding right through the blue lantern waits for the rising dock and crosses without a fall',()=>{
 const {r,s,tick}=drive();
 const dock=s.room.platforms.find(p=>p.lock==='tide');
 while(s.x<825)tick(1);
 r.power();
 for(let i=0;i<90&&!s.lit.has('tide');i++)tick(1);
 assert(s.lit.has('tide'));assert(!r.visible(dock));
 tick(1,false,85);
 assert(s.x<dock.x&&!r.visible(dock));
 for(let i=0;i<230;i++){
   const prior=s.x;
   tick(1);assert(!s.fall);assert(Math.abs(s.x-prior)<9);
 }
 assert(r.visible(dock));assert(s.x>dock.x+dock.w);
});

test('Floating from above the dock cannot skip Splash. The curtain releases after surfing.',()=>{
 const {r,s,tick,walk}=drive();
 r.swap('bubble');walk(345,1575,'power');walk(566,1350,'power');
 r.power();tick(1,true,310);
 assert(s.x<1750);assert.equal(s.steps,0);
 tick(0,false,220);assert.equal(s.ground.y,1350);
 walk(735,1810);r.swap('water');tick(1,false,28);r.power();walk(2300,1810);
 assert.equal(s.steps,1);
});
test('No extra midair powers by cycling. The active companion and input hints agree.',()=>{
 const {s,r,tick}=drive();
 const key=id=>({right:'D',cast:'Space'})[id];
 assert.equal(r.sequence('letters',key).steps[0][0],'Splash');
 r.power();tick(0,false,9);
 r.swap();assert.equal(s.type,'bubble');const vy=s.vy;r.power();
 assert.equal(s.vy,vy);assert.equal(r.sequence('letters',key).at,0);
 assert.equal(r.sequence('touch',key).steps[0][1],'Tap');
 r.swap();r.swap();assert.equal(s.type,'water');
});

test('From Tidebell, ride all four channels to Moon Gate and surf back without a loading gate',()=>{
 const {r,s,tick}=drive('');
 assert.equal(s.room.name,'Tidebell Bay');
 assert.equal(s.scene,'bay');
 const {music}=require('./moon.js');
 assert.equal(music(s),'undertow');
 const visited=new Set(),rides=new Set();
 function travel(d,dest){
   for(let i=0;i<3500&&d*(dest-s.x)>0;i++){
     if(!s.riding&&d*s.vx>75)r.power();
     if(s.ground?.kind==='wave'&&!rides.has(s.ground)){
       rides.add(s.ground);r.jump();
     }
     tick(d);visited.add(s.room.name);
     assert(!s.fall,'miss at '+s.x);
   }
   assert(d*(s.x-dest)>=0);
 }
 travel(1,180);
 assert.deepEqual([...visited],['Tidebell Bay','Open Sea','Jade Straits','Moon Gate']);
 assert.equal(rides.size,4);
 assert.equal(s.scene,0);assert.equal(s.steps,0);assert(!s.riding);
 assert.equal(music(s),'rain-pearl');
 travel(-1,-11000);assert.equal(music(s),'undertow');
});
test('Unsheltered water returns Lorelei to the last bank, never a wave',()=>{
 const {r,s,tick}=drive('');
 tick(1,false,32);r.power();
 while(s.x< -9300)tick(1);
 assert(s.riding);r.swap('bubble');assert(!s.riding);
 tick(0,false,200);
 assert(s.x< -10200&&s.ground.kind==='timber');
 r.swap('water');tick(1,false,10);r.power();
 for(let i=0;i<700&&!s.fall;i++)tick(1);
 assert(s.fall);
 tick(0,false,80);assert.equal(s.ground.kind,'grass');assert(s.x> -8100);
});
