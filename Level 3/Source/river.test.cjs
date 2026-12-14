const {test}=require('node:test');
const assert=require('node:assert/strict');
const {makeRiver}=require('./river.js');
function drive(r,record=()=>{}){
 const s=r.s;
 function tick(dir=0,hold=false,n=1){
   for(let j=0;j<n;j++){
     r.step(1/120,dir,true,hold);r.step(1/120,dir,true,hold);record(r);
   }
 }
 function go(x,y,move='',allowFall=false){
   if(move==='up'||move==='float'){r.swap('bubble');r.power()}
   if(move==='hop')r.jump();
   for(let n=0;n<600;n++){
     if(r.target()?.kind==='scout'&&!s.thunder)r.wand();
     const d=x-s.x;
     const brake=s.thunder?5400:!s.ground?1650:s.skating?2150:3700;
     const travel=Math.abs(s.vx)**2/(2*brake);
     tick(Math.abs(d)>Math.max(travel,5)?Math.sign(d):0,move==='float'&&Math.abs(d)>85);
     if(s.fall&&allowFall){tick(0,false,38);return}
     assert.ok(!s.fall,'Fell at '+s.x+' heading to '+x);
     if(n>2&&s.ground&&Math.abs(d)<16&&Math.abs(s.vx)<30)break;
   }
   assert.ok(Math.abs(x-s.x)<21&&s.y===y,'Reached '+s.x+' / '+s.y+' instead of '+x+' / '+y);
 }
 function cast(){r.swap('ice');r.wand();tick(0,false,36)}
 return {tick,go,cast};
}
function swimHome(r,record){
 const {s}=r;
 function swim(x,y){
   for(let n=0;n<600;n++){
     const dir=v=>Math.abs(v)<26?0:Math.sign(v);
     r.step(1/60,dir(x-s.x),false,false,dir(y-s.y));record(r);
     if(s.finish||Math.abs(x-s.x)<40&&Math.abs(y-s.y)<40)return;
   }
   assert.fail('Could not swim to '+x+' from '+s.x+' / '+s.y);
 }
 for(const lock of s.locks){
   r.swap('ice');swim(lock.x-286,lock.base+lock.span+70);
   for(let n=0;n<360&&!lock.open;n++){r.step(1/60,0);record(r)}
   r.wand();assert.ok(lock.ice>0);
   for(let i=0;i<42;i++){r.step(1/60,0);record(r)}
   r.swap('bubble');r.power();swim(lock.x+420,s.y);assert.ok(lock.broken);
 }
 swim(22930,1430);assert.ok(s.finish);
 drive(r,record).tick(0,false,160);assert.ok(s.won);assert.equal(s.type,'water');
 s.won=false;swim(18880,1270);
 for(let i=0;i<90&&s.deep;i++)r.step(1/60,0,false,false,-1);
 assert.ok(!s.deep&&s.ground);
}
function launch(r,tick){
 const {s}=r;
 for(let i=0;i<150&&!s.ramp.flying;i++)tick(1);
 assert.ok(s.ramp.flying&&s.type==='ice','expected Frost launch');
 tick(1,false,24);r.swap('bubble');r.power();
 for(let i=0;i<210&&!s.ground&&!s.fall;i++)tick(1,s.x<2440);
 assert.ok(s.ground&&s.lit.has('crossed'),'expected landing on the far shore');
}
function route(r,record=()=>{}){
 const s=r.s,{tick,go,cast}=drive(r,record);
 go(-1075,575,'up');go(-812,345,'up');go(-662,820);
 cast();launch(r,tick);go(2780,820);
 go(2965,580,'up');go(3250,346,'up');go(3490,820);
 go(3860,590,'up');go(4140,354,'up');go(4530,590);go(5010,590);cast();
 go(5870,590);go(6940,770,'float');
 go(7010,535,'up');go(7270,770);go(7550,495,'up');
 assert.ok(s.thunder>11);go(7860,273,'up');
 go(14300,770);assert.equal(s.obstacles.filter(b=>b.gone).length,11);
 assert.ok(s.thunder>0);assert.equal(s.scene,3);tick(0,false,800);assert.equal(s.thunder,0);
 go(14360,534,'up');go(14920,770);go(15210,660,'hop');go(15470,420,'up');
 function ring(x){
   go(x,660);r.swap('bubble');
   const o=s.room.targets.find(o=>o.anchor===x);
   for(let i=0;i<180&&Math.abs(Math.sin((s.t+.36)*(x===16290?1.4:1.9)))>.25;i++)tick();
   r.power();tick(0,false,74);
 }
 go(15750,660);cast();ring(16290);assert.equal(s.bells,1);
 go(16800,660);go(17020,418,'up');go(17300,195,'up');go(17482,660);
 cast();ring(17955);assert.equal(s.bells,2);
 go(18750,660);assert.ok(!s.won&&!s.finish);r.dive.down();assert.ok(s.deep);swimHome(r,record);
 go(18950,660);go(19200,435,'up');assert.equal(s.secrets,s.total);
}
test('Follow both ice paths, break the barricade, ring the moving bells and rescue Splash underwater',()=>route(makeRiver()));
test('Keep exploring lets the player return upstream from the sea to the very first ledge',()=>{
 const r=makeRiver(),{go}=drive(r);
 route(r);r.s.won=false;
 go(15200,660);go(14900,770,'up');go(11000,770);go(7160,770);
 go(6980,535,'up');go(5910,590,'float');go(3910,590);go(3400,820,'up');
 go(2610,820);go(2280,820,'up');go(1520,820,'float');go(795,820,'float');go(190,820,'float');go(-1300,820);
 assert.ok(r.s.cleared&&r.s.bells===2&&r.s.secrets===12);
});
test('A missed crossing keeps the ice and returns to the near edge',()=>{
 const r=makeRiver(),{go,cast}=drive(r);
 go(-730,820);cast();go(2060,820,'',true);
 assert.ok(r.s.lit.has('ice-590'));assert.ok(r.s.x<-460&&r.s.ground);
 launch(r,drive(r).tick);
});
test('Missing the feather allows a short retry and a straight run to the pier',()=>{
 const r=makeRiver(),{s}=r,{go,cast,tick}=drive(r);
 go(-670,820);cast();launch(r,drive(r).tick);
 go(3490,820);go(3860,590,'up');go(5010,590);cast();
 go(5870,590);go(6940,770,'float');go(8900,770,'',true);
 assert.equal(s.x,7230);assert.equal(s.thunder,0);
 r.pip();
 for(let i=0;i<520&&s.x<14100;i++)tick(1);
 assert.ok(s.x>=14100&&s.thunder>0);
 assert.ok(s.obstacles.every(o=>o.gone));
});
test('Only the selected dragon can use its power. Swapping keeps ice and momentum',()=>{
 const r=makeRiver(),{s}=r,{go,tick,cast}=drive(r);
 r.swap('water');assert.equal(s.type,'ice');
 go(-695,820);r.swap('bubble');r.wand();tick(0,false,30);
 assert.ok(!s.lit.has('ice-590'));
 cast();tick(1,false,56);assert.ok(s.skating);
 const before=s.vx;r.swap('bubble');assert.equal(s.vx,before);
 assert.ok(s.lit.has('ice-590'));r.power();tick(1,true,38);
 assert.ok(s.float>0);r.swap('ice');tick(1,true,4);assert.equal(s.float,0);
 const vy=s.vy;r.pip();assert.equal(s.vy,vy);
 r.swap('bubble');r.power();assert.equal(s.vy,vy);
});
test('Closed currents block spamming. Frozen windows expire, but broken seals persist',()=>{
 const r=makeRiver(()=>{},'dive'),{s}=r,{tick}=drive(r);
 const o=r.dive.next();
 function lineUp(){
   s.x=o.x-245;s.y=o.y+70;
 }
 tick(0,false,2);lineUp();r.wand();assert.equal(o.ice,0);
 for(let i=0;i<265;i++){s.y=o.y+70;r.wand();tick(1)}
 assert.ok(!o.ice&&s.x<o.x&&s.shattered===0);
 function freeze(){
   tick(0,false,59);
   for(let n=0;n<320&&!o.open;n++)tick();
   lineUp();r.wand();assert.ok(o.ice);
 }
 freeze();tick(1,false,330);assert.equal(o.ice,0);assert.equal(s.shattered,0);
 freeze();r.swap('bubble');r.power();tick(1,false,42);
 assert.equal(s.shattered,1);tick(1,false,460);assert.ok(o.broken);
 assert.equal(s.shattered,1);assert.ok(!s.finish);
});
test('Frost alone cannot ring a moving bell or unlock the dive',()=>{
 const r=makeRiver(()=>{},'bay'),{go,cast,tick}=drive(r);
 go(15750,660);cast();go(16290,660);r.power();tick(0,true,85);
 assert.equal(r.s.bells,0);r.dive.down();assert.equal(r.s.deep,false);
});
test('The upstream jump needs a skate run-up, then Pip’s sustained float',()=>{
 function attempt({skate,delay=0,hold=true,high=false,hop=false}){
   const r=makeRiver(),{s}=r,{go,cast,tick}=drive(r);
   if(high){
     go(-1075,575,'up');go(-812,345,'up');
   }else{
     go(-670,820);cast();
     if(!skate){r.swap('bubble');go(280,820)}
   }
   if(skate){
     for(let n=0;n<180&&!s.ramp.flying;n++)tick(1);
     assert.ok(s.ramp.flying);
   }
   if(hop)r.jump();
   tick(1,false,delay);r.swap('bubble');r.power();
   for(let i=0;i<480&&!s.ground&&!s.fall;i++)tick(1,hold);
   return s.lit.has('crossed');
 }
 assert.equal(attempt({skate:false}),false);
 assert.equal(attempt({hop:true,delay:28}),false);
 assert.equal(attempt({high:true,hop:true,delay:30}),false);
 assert.equal(attempt({skate:true,delay:30,hold:false}),false);
 for(const delay of [0,30,60,90])assert.ok(attempt({skate:true,delay}));
});
