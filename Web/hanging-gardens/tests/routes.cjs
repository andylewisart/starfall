// Play through the same input layer as the chapter. Nothing here sets Lorelei's
// position or grants equipment. The browser test replays the resulting inputs.
'use strict';
const assert=require('node:assert/strict');
require('../puzzles.js');
require('../valley.js');
require('../garden.js');

function run(opts={}){
  const input=[],events=[],marks={};
  let frame=0;
  const w=Garden.game({...opts,emit:(k,data)=>{
    events.push([k, k==='talk'||typeof data==='string'||typeof data==='number'?data:null,frame]);
  }});
  const {s}=w;
  const mark=k=>{marks[k]=frame;};
  function send(k,pressed,pos){
    input.push([frame,k,pressed,pos]);
    return pressed ? w.press(k,pos) : w.release(k);
  }
  const down=k=>send(k,true);
  const up=k=>send(k,false);
  function tap(k,pos){const ok=send(k,true,pos);up(k);return ok;}
  // Input clock is 30 Hz. Physics always runs at 120.
  function tick(count=1){
    for(let i=0;i<count;i++){
      for(let j=0;j<4;j++)w.tick(1/120);
      frame++;
    }
  }
  const where=()=>[Math.round(s.x),Math.round(s.y),s.floor?.id||'air',s.room?.id??-1,
    s.fails,s.hits,s.count,s.jewels,s.kind,Math.round(s.t),s.found,s.done,s.cleared];
  const arrive=id=>assert.equal(s.floor?.id,id,where().join(' '));
  function until(fn,limit=400,label='timeout'){
    for(let i=0;i<limit;i++){if(fn())return;tick();}
    throw Error(label+' at '+where().join(' '));
  }
  function to(x){
    if(Math.abs(x-s.x)<24)return;
    const d=x>s.x?1:-1,k=d===1?'right':'left';
    down(k);until(()=>d*(s.x-x)>=-28,600,'walk '+x);
    up(k);tick(7);
  }
  function hop(x,action='jump',delay=-1){
    const sign=x>s.x?1:-1,k=sign===1?'right':'left';
    down(k);
    if(action==='power')down(action);else tap(action);
    if(delay>=0){tick(delay);tap('jump');}
    until(()=>sign*(s.x-x)>=(s.floor?-28:-58)||s.miss,170,'hop '+x);
    up(k);if(action==='power')up(action);
    until(()=>s.floor||s.miss,175,'landing');tick(6);
  }
  function climb(names,delay=-1){
    for(const name of names){hop(w.byId[name].mx,'jump',delay);arrive(name);}
  }
  function glide(id){
    const x=w.byId[id].mx,sign=x>s.x?1:-1;
    const go=sign===1?'right':'left',back=sign===1?'left':'right';
    down(go);down('power');until(()=>sign*(s.x-x)>-66,180,'glide to '+id);
    up(go);down(back);until(()=>s.vx*sign<=0,60);
    up(back);up('power');until(()=>s.floor||s.miss);tick(9);arrive(id);
  }
  function drop(x,from='right'){
    const start=s.floor;down(from);until(()=>s.floor!==start);
    until(()=>from==='right'?s.x>=x-64:s.x<=x+64,220,'drop to '+x);
    up(from);until(()=>s.miss||s.floor);tick(7);
  }
  function board(indices,click=false){
    for(const i of indices){
      const p=s.room;assert(p,where().join(' '));
      if(!click)to(p.b.columns[i].x);
      assert(tap('cast',click?Garden.where(p.b,p.v,i):null));
      tick(12);
    }
    tick(18);
  }
  const fire=()=>{assert(tap('cast'));tick(14);};
  function startLoom(collect=false){
    if(collect){
      to(1324);to(681);to(722);tap('cast');tick(20);hop(887);arrive('bud1');
      climb(['bud2','bud3']);drop(1870);arrive('perch');
    }else{to(880);tap('cast');tick(12);to(1500);hop(1880);}
    to(2210);hop(2600);fire();to(3165);hop(3560);mark('nursery');
    to(4920);mark('loom');
  }
  function adventure({collect=false,click=false}={}){
    startLoom(collect);
    board([0,2,4],click);to(7230);fire();to(7810);
    hop(8135);to(8560);hop(8980);fire();to(9880);
    if(collect){
      to(9010);drop(8520,'left');arrive('down2');
      hop(8130,'jump',12);arrive('down1');to(7950);to(8140);
      hop(8510);arrive('down2');hop(8870);arrive('hollow');mark('hollow');
      to(9500);hop(9790);arrive('up1');to(9857);hop(10166);arrive('up2');
      to(10268);hop(10566);arrive('up3');hop(10360,'jump',12);arrive('steps');
      hop(10123,'jump',12);arrive('larch');to(10171);hop(10475);arrive('ledge');
      drop(10940);arrive('arch');
    }else{hop(10250);to(10490);hop(10830);}
    fire();to(11390);hop(11780);mark('thread');
    board([0,1,1,2,3],click);to(14280);fire();
    if(collect){
      tap('jump');tick(12);tap('jump');until(()=>s.floor);tick(6);arrive('crown1');
      to(14375);climb(['crown2','crown3','crown4'],12);
      drop(15147,'left');arrive('pool');hop(14796);arrive('goldbank');to(14690);
    }
    to(14860);hop(15180);to(15570);hop(15850);fire();to(16240);
    if(collect){climb(['spire','nest','aerie'],12);drop(16800,'left');arrive('breeze');}
    else hop(16690);
    to(17000);hop(17310);fire();to(18120);mark('bell');
    assert.equal(s.pip,false);
    board([0,1,3,4,4],click);tick(40);mark('free');assert.equal(s.kind,'bubble');
    to(20105);hop(20720,'power');arrive('bluff');
    if(collect){
      to(21005);tap('jump');tick(12);hop(21255,'power');arrive('kite1');
      to(21390);hop(21887,'power');arrive('kite2');mark('kite');
      drop(21210,'left');arrive('kite1');drop(20750,'left');arrive('bluff');
    }
    to(21005);hop(22410,'power');arrive('welcome');mark('plume');
    if(collect){
      hop(21994);arrive('catch2');hop(21548);arrive('catch');
      to(21657);hop(21992);arrive('catch2');to(22061);hop(22408);arrive('welcome');
      to(30600);tick(165);
      for(let i=8;i>=0;i--){to(s.floor.x+44);glide('drift'+i);}
      mark('regalia');drop(24485);
    }
    down('right');until(()=>s.done,680,'summit');up('right');mark('end');
  }
  function later(){
    to(1500);hop(1880);to(1900);mark('wind');tap('cast');tick(32);
    to(2250);climb(['wind1','wind2','wind3'],12);tap('swap');glide('loft');mark('loft');
    drop(1594,'left');arrive('bud3');drop(1850);arrive('perch');
    to(2210);hop(2600);tap('water');fire();to(3165);hop(3560);
    to(7230);fire();to(7810);hop(8135);to(8560);hop(8980);fire();
    to(9470);tap('ice');mark('freeze');tap('cast');tick(25);
    climb(['ice1','ice2']);climb(['ice3','spring','ice5'],12);
    hop(8770,'jump',12);arrive('orchard');mark('orchard');
    drop(9040);arrive('brook');tap('water');to(9880);
    hop(10250);to(10490);hop(10830);fire();to(11390);hop(11780);
    to(14280);fire();to(14860);hop(15180);to(15432);mark('tide');
    tap('power');until(()=>s.floor);arrive('spray1');tap('bubble');
    for(const id of ['spray2','spray3','rain'])glide(id);
    mark('rain');
  }
  w.start();
  return {w,s,events,marks,input,where,tap,down,up,tick,until,to,hop,glide,drop,arrive,
    board,startLoom,adventure,later,get frame(){return frame;}};
}
module.exports=run;
