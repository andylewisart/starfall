// Play through the same input layer as the chapter. Nothing here sets Lorelei's
// position or grants equipment. The browser test replays the resulting inputs.
'use strict';
const assert=require('node:assert/strict');
for(const file of ['../hanging-gardens/valley','mountain','waterworks','../hanging-gardens/puzzles','../hanging-gardens/garden'])require('../'+file+'.js');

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
  function checkpoint(id){mark(id);if(opts.debug)console.log(id,where().join(' '));}
  function approach(collect){
    if(collect){
      to(1522);drop(1922);arrive('low');
      down('left');tap('jump');tick(12);tap('jump');tick(6);down('power');until(()=>s.x<1430);up('left');up('power');until(()=>s.floor);arrive('hill');
    }
    to(1420);glide('perch');checkpoint('first');
    to(2086);hop(3100,'power');arrive('trail');fire();to(3590);hop(3920);arrive('lip');
    to(4170);hop(4410);to(4830);checkpoint('wheel');
  }
  function woods(collect){
    to(6690);fire();to(7810);hop(8140,'jump',11);arrive('roof');fire();to(8560);
    hop(9030);arrive('brook');checkpoint('wood');if(collect){
      to(9930);fire();hop(10292,'jump',11);arrive('outcrop');to(10524);hop(10890,'jump',11);
      arrive('arch');fire();to(10798);fire();hop(10424);arrive('outcrop');to(10211);hop(9830);arrive('brook');
      to(8890);drop(8580,'left');arrive('hollow');to(8690);fire();
      to(8590);hop(8280,'jump',11);arrive('den');to(8020);
      to(8320);hop(8700);arrive('hollow');to(9470);hop(9870,'jump',12);
      arrive('cove');to(10117);hop(10462,'jump',11);arrive('steps');to(10631);hop(11025,'jump',11);
      arrive('eaves');checkpoint('grotto');tap('power');until(()=>s.floor);arrive('arch');
    }
    if(!collect){to(9930);fire();hop(10292,'jump',11);arrive('outcrop');to(10524);hop(10890,'jump',11);}
    arrive('arch');fire();if(collect){to(11338);glide('nest');drop(11280,'left');}to(11468);hop(11866);arrive('bells');to(12210);hop(12588);arrive('cabin');
    checkpoint('home');to(13330);
  }
  function snow(collect){
    to(15007);hop(15227);arrive('pool');to(15800);fire();
    hop(16113,'jump',11);arrive('pass');to(16418);hop(16760,'jump',12);arrive('climb');
    to(17010);hop(17430,'jump',11);arrive('crest');fire();if(collect){to(17753);tap('bubble');glide('aerie');to(17906);drop(17640,'left');}to(17804);hop(18180);arrive('bowl');
    hop(18690);arrive('cradle');to(19020);checkpoint('ice');to(20238);checkpoint('dam');
  }
  function ski(collect){
    tick(91);checkpoint('free');to(22554);hop(22967);arrive('basin');to(23494);fire();tick(30);checkpoint('stairs');
    climb(['rise1','rise2','rise3','rise4']);checkpoint('runway');
    if(collect){
      to(25269);down('right');until(()=>!s.floor);up('right');until(()=>s.floor);arrive('catch');to(25580);
      tap('bubble');glide('runway');tap('ice');
    }
    down('right');until(()=>s.x>25220);tap('jump');until(()=>s.floor||s.miss);arrive('skate');checkpoint('landed');
    if(collect){up('right');to(26561);tap('bubble');glide('tip');drop(26472,'left');arrive('skate');tap('ice');down('right');}
    until(()=>s.x>27025);until(()=>s.floor||s.miss);arrive('welcome');
    until(()=>s.thunder>0);checkpoint('plume');
    if(collect){
      until(()=>s.x>=32750);up('right');tick(270);tap('bubble');to(32607);
      for(let i=7;i>=0;i--){glide('ridge'+i);}
      checkpoint('regalia');drop(27865,'left');down('right');
    }
    until(()=>s.done,690,'lake');up('right');mark('end');
  }
  function adventure({click=false,collect=false}={}){
    approach(collect);board([0,2,3],click);woods(collect);board([0,1,3],click);
    snow(collect);board([0,1,3,4,5],click);ski(collect);
  }
  function later(){
    assert(tap('bubble'));to(1420);glide('perch');to(1800);tap('luck');to(1880);fire();tick(20);assert.notEqual(s.open.wind,null);
    tap('bubble');for(const id of ['wind1','wind2','wind3','loft'])glide(id);
    checkpoint('loft');drop(2221);arrive('perch');
    to(2086);tick(12);hop(3100,'power');arrive('trail');fire();to(3590);hop(3920,'jump',12);arrive('lip');
    to(4170);hop(4410);to(6690);fire();to(7810);hop(8140,'jump',11);arrive('roof');fire();to(8560);
    hop(9030);arrive('brook');to(9220);tap('ice');fire();tick(27);tap('bubble');
    climb(['ice1','ice2','ice3','ice4','ice5']);glide('orchard');checkpoint('glass');
    drop(9063);arrive('brook');to(9930);fire();hop(10292,'jump',11);arrive('outcrop');to(10524);hop(10890,'jump',11);
    arrive('arch');fire();to(11468);hop(11866);arrive('bells');to(12210);hop(12588);arrive('cabin');
    to(15007);hop(15227);arrive('pool');to(15418);tap('water');tap('power');until(()=>s.floor);arrive('spray1');
    tap('bubble');for(const id of ['spray2','spray3','rain'])glide(id);checkpoint('rain');
  }
  w.start();
  return {w,s,events,marks,input,where,tap,down,up,tick,until,to,hop,glide,drop,arrive,
    board,approach,adventure,later,get frame(){return frame;}};
}
module.exports=run;