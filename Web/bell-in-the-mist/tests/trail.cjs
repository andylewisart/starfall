// Plays the chapter with nothing but the buttons a person has. Every press is
// kept, so the browser test can repeat the same performance on real input.
'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
const here=path.resolve(__dirname,'..');
for(const f of ['rules','land','play'])require(path.join(here,f+'.js'));
const G=globalThis.Garden,STEP=1/120;
module.exports=function player(options={}){
  const events=[],log=[],input=[],marks={};
  const w=G.game({...options,emit(k,d){events.push([k,d]);if(k==='talk')log.push(...d);if(k==='scene')queueMicrotask?.(()=>{});}});
  const s=w.s;let frame=0;
  const api={w,s,events,log,input,marks,get frame(){return frame;}};
  function tick(){
    if(s.scene)w.endScene();                 // the film plays, then lets go
    for(let i=0;i<4;i++)w.tick(STEP);
    if(s.scene)w.endScene();
    frame++;
    assert(Number.isFinite(s.x+s.y),'lost position');
  }
  const press=(k,pos)=>{input.push([frame,k,true,pos]);return w.press(k,pos);};
  const release=k=>{input.push([frame,k,false]);w.release(k);};
  const tap=(k,pos)=>{const ok=press(k,pos);tick();release(k);return ok;};
  const wait=(cond,limit=600,why='waiting')=>{
    let n=typeof cond==='number'?cond:limit;
    while(n--){if(typeof cond==='function'&&cond())return;tick();}
    if(typeof cond==='function')assert(cond(),why+' at '+Math.round(s.x)+','+Math.round(s.y)+' on '+s.floor?.id+' t'+s.t.toFixed(1));
  };
  // Hold a direction until a place, jumping at the marks on the way.
  function go(x,{jumps=[],limit=900,power=false,until}={}){
    const dir=x>s.x?'right':'left',sg=x>s.x?1:-1,list=[...jumps];
    press(dir);
    let n=0;
    while((s.x-x)*sg<0&&!(until&&until())){
      if(list.length&&(s.x-list[0])*sg>=0&&(s.floor||s.coyote>0)){list.shift();press('jump');tick();release('jump');}
      else{
        const q=!s.shot&&s.wand<.1?w.aim():null;
        if(q?.type==='foe'&&Math.abs(q.x-s.x)<430){press('cast');tick();release('cast');}else tick();
      }
      if(++n>limit){release(dir);assert.fail('stuck going to '+x+' at '+Math.round(s.x)+','+Math.round(s.y)+' on '+s.floor?.id+' last '+s.last+' fails '+s.fails);}
    }
    release(dir);
  }
  const on=(id,limit=300)=>wait(()=>s.floor?.id===id,limit,'expected '+id);
  const still=()=>wait(()=>Math.abs(s.vx)<4&&!!s.floor,200,'stop');
  const mark=name=>{marks[name]=frame;};
  Object.assign(api,{tick,press,release,tap,wait,go,on,still,mark});
  // ---- the seven parts --------------------------------------------------
  api.river=()=>{
    wait(20);mark('river');go(1690,{jumps:[1150]});still();on('bank1');
    tap('cast');wait(()=>w.active(w.byId.first),120,'first root');mark('first');
    go(4160,{jumps:[2040,3040]});still();on('bridge');
  };
  api.breaking=()=>{
    go(4480,{jumps:[4165],until:()=>s.floor?.id==='s1'});on('s1');wait(10);mark('adrift');
    s.face=1;wait(()=>w.aim()?.item?.id==='hold1'&&!w.aim().why,900,'drift');
    tap('cast');wait(()=>w.active(w.byId.hold1),200,'second root');
    go(6170);still();on('reach');mark('choose');
    go(6460,{jumps:[6175]});still();on('s2');
    s.face=1;
    wait(()=>w.aim()?.item?.id==='high2'&&!w.aim().why,900,'level with the top');
    tap('cast');wait(()=>w.active(w.byId.high2),200);go(7300);still();on('up');
    go(8200,{jumps:[7490]});still();on('brink');
    go(8500,{jumps:[8215]});still();on('s3');mark('lost');
    wait(()=>s.open.garden!=null,1200,'Pebble');mark('garden');
  };
  api.garden=()=>{
    go(9780);still();wait(()=>s.room?.id===0,60,'four feet');
    for(const i of [0,2,3,5]){tap('cast',{x:w.tieMid(i)[0],y:w.tieMid(i)[1]});wait(14);}
    wait(()=>w.peb.mode==='follow',400,'Pebble comes too');mark('tied');
    go(10640,{jumps:[9890,10230]});still();on('bed3');
    go(11500);still();on('gate');
  };
  api.road=()=>{
    mark('lift');go(11600);s.face=1;tap('power');wait(()=>w.byId.t1.y>540,400,'stone sinks');
    go(11960,{jumps:[11700]});still();on('t1');
    tap('power');wait(()=>w.byId.t1.y<336,600,'stone lifts');
    go(12300,{jumps:[12050]});on('r0');mark('road');
    go(13300);on('n1');go(14150);on('n2');go(14235);still();tap('cast');wait(()=>w.active(w.byId.road1),120);
    go(15000);on('n3');go(15900);on('n4');go(16350,{jumps:[16070]});on('camp');go(16680);
    go(16960,{jumps:[16690]});on('bal');mark('trees');
  };
  api.trees=()=>{
    go(17500,{jumps:[17290]});still();on('A');go(17840,{jumps:[17612]});still();on('B');
    go(17800);still();tap('power');wait(()=>w.byId.B.y<346,600,'second stone rises');
    go(18180,{jumps:[17940]});still();on('anvil');
    go(18520,{jumps:[18296]});still();on('D');
    tap('power');wait(()=>w.byId.D.y<346,900,'fourth stone rises');
    go(18850,{jumps:[18640]});still();on('E');
    tap('power');wait(()=>w.byId.E.y<346,900,'last stone rises');
    go(19230,{jumps:[18966]});on('top');mark('top');
  };
  api.stair=()=>{
    go(20400);on('v2');go(20760,{jumps:[20510]});on('v3');go(21200,{jumps:[20880]});still();on('foot');mark('stair');
    api.steps();
  };
  api.steps=()=>{
    go(21330);still();s.face=1;
    tap('cast');wait(12);tap('power');wait(()=>w.byId.w0.grown!=null,600,'first step tied');
    wait(20);go(21630);still();on('P');
    tap('cast');wait(12);tap('power');wait(()=>w.byId.w1.grown!=null,900,'second step tied');wait(60);
    go(21935);still();on('Q');go(22240,{jumps:[22020]});still();on('S');
    tap('cast');wait(()=>w.active(w.byId.w3),300,'the bell is tied');mark('bell');
    go(22980,{until:()=>s.fly});wait(()=>s.fly,600,'take off');mark('flight');
  };
  // Steer between the rocks the way a careful child would.
  api.fly=(targets=null)=>{
    if(!s.fly)go(23400,{until:()=>s.fly});    // after a reload she takes off again
    let n=0;
    while(s.fly&&n++<4000){
      const rock=w.air.find(o=>o.x>s.x-60&&o.x<s.x+620);
      let want=410;
      if(rock)want=rock.y>400?rock.y-250:rock.y+400;
      const next=w.stars.find(a=>a.home==='sky'&&!a.got&&a.x>s.x+40&&a.x<s.x+(targets?700:4000));
      if(next&&(!rock||rock.x-next.x>240))want=next.y+76;
      const prize=targets?.find(a=>!a.got&&a.x>s.x-20&&a.x<s.x+1500);
      if(prize&&(!rock||Math.abs(rock.y-prize.y)>165||prize.x<rock.x-240))want=prize.y+76;
      const up=s.y>want;
      if(up&&!w.held.has('jump'))press('jump');
      if(!up&&w.held.has('jump'))release('jump');
      tick();
    }
    if(w.held.has('jump'))release('jump');
    assert(!s.fly,'never landed');
    on('snow',400);mark('snow');go(G.finish+20,{until:()=>s.complete});wait(()=>s.done,200,'the end');mark('end');
  };
  // The curious way round: every low path, high perch and hidden jewel.
  api.lowRiver=()=>{
    wait(20);go(1690,{jumps:[1150]});still();on('bank1');
    go(1870);still();on('cobble');go(2050);on('hollow');go(2200,{jumps:[2090]});go(2010);still();go(1870,{jumps:[1995]});still();on('cobble');
    go(1700,{jumps:[1830]});still();on('bank1');tap('cast');wait(()=>w.active(w.byId.first),120,'first root');
    go(2005);still();press('jump');wait(8);release('jump');on('perch1');go(2045,{jumps:[2036]});
    go(4160,{jumps:[3040]});still();on('bridge');
  };
  api.lowBreaking=()=>{
    go(4480,{jumps:[4165],until:()=>s.floor?.id==='s1'});on('s1');wait(10);
    s.face=1;wait(()=>w.aim()?.item?.id==='hold1'&&!w.aim().why,900,'drift');
    tap('cast');wait(()=>w.active(w.byId.hold1),200,'second root');
    go(6170);still();on('reach');go(6460,{jumps:[6175]});still();on('s2');s.face=1;
    wait(()=>w.aim()?.item?.id==='low2'&&!w.aim().why,1200,'level with the bottom');
    tap('cast');wait(()=>w.active(w.byId.low2),200);go(7430,{jumps:[7380]});still();on('low');
    go(7660,{jumps:[7490]});still();on('step1');go(7900,{jumps:[7730]});on('brink');
    go(8200);still();go(8500,{jumps:[8215]});still();on('s3');
    wait(()=>s.open.garden!=null,1200,'Pebble');
  };
  api.lowGarden=()=>{
    go(9780);still();wait(()=>s.room?.id===0,60,'four feet');
    for(const i of [0,2,4,5]){tap('cast',{x:w.tieMid(i)[0],y:w.tieMid(i)[1]});wait(14);}
    wait(()=>w.peb.mode==='follow',400,'Pebble comes too');
    go(10110,{jumps:[9890]});still();on('bed1');go(10236);wait(()=>s.floor?.id==='bed2'||s.x<10236&&s.floor?.id!=='bed1'||s.floor?.id==='bed1'&&Math.abs(s.vx)<4,60);go(10268);on('bed2');go(10335);still();on('bed2');go(10700,{jumps:[10352]});still();on('bed4');
    go(10706,{jumps:[10701]});still();go(10440,{jumps:[10600]});still();on('perch');go(10640,{jumps:[10495]});still();on('bed3');go(11500);still();on('gate');
  };
  const lift=()=>{
    go(11600);s.face=1;tap('power');wait(()=>w.byId.t1.y>540,400,'stone sinks');go(11960,{jumps:[11700]});still();on('t1');
    tap('power');wait(()=>w.byId.t1.y<336,600,'stone lifts');go(12300,{jumps:[12050]});on('r0');
  };
  // Pebble makes the second stone a lift to the island above the clouds.
  api.highRoad=()=>{
    lift();go(13310);still();on('n1');go(13330,{jumps:[13315]});still();
    tap('power',{x:13600,y:-50});wait(()=>w.byId.t2.y>160,400,'high stone sinks');
    go(13600,{jumps:[13395]});still();on('t2');tap('power');wait(()=>w.byId.t2.y<-44,600,'high stone lifts');
    go(13330,{jumps:[13512]});still();on('n1');
    tap('power',{x:13600,y:-50});wait(()=>w.byId.t2.y>160,400,'high stone sinks');
    go(13600,{jumps:[13395]});still();on('t2');tap('power');wait(()=>w.byId.t2.y<-44,600,'high stone lifts');
    go(13950,{jumps:[13680]});still();on('sky1');go(14180);on('n2');go(14240);still();tap('cast');wait(()=>w.active(w.byId.road1),120);
    go(15000);on('n3');go(15960,{jumps:[15945]});on('n4',200);go(16350,{jumps:[16070]});on('camp');go(16680);
    go(16960,{jumps:[16690]});on('bal');
  };
  // Stand still on a dry root and it lets go. The mist below is a road too.
  api.mistRoad=()=>{
    lift();go(12680);still();wait(()=>s.floor?.id==='m0',400,'dropped');
    go(13180);still();wait(()=>s.floor?.id==='g1',400,'into the mist');
    go(13665,{jumps:[13405]});still();on('g2');go(14060,{jumps:[13785]});still();on('g3');
    go(14555,{jumps:[14215]});still();on('g4');go(15000,{jumps:[14745]});still();on('g5');
    go(15250,{jumps:[15125]});still();on('step2');go(15400,{jumps:[15300]});on('m4');
    go(16000,{jumps:[15690]});on('m5');go(16350,{jumps:[16140]});on('camp');go(16680);
    go(16960,{jumps:[16690]});on('bal');
  };
  // The middle road: under the first one, over the mist.
  api.middleRoad=()=>{
    lift();go(12680);still();wait(()=>s.floor?.id==='m0',400,'dropped');
    go(13600);on('m1');go(14000,{jumps:[13745]});on('m2');go(15000);on('m3');go(15400,{jumps:[15105]});on('m4');
    go(16000,{jumps:[15690]});on('m5');go(16350,{jumps:[16140]});on('camp');go(16680);
    go(16960,{jumps:[16690]});on('bal');
  };
  // Below the last dry root, and back up to the stair.
  api.lowStair=()=>{
    go(20110);still();wait(()=>s.floor?.id==='g6'||s.floor?.id==='v2',900,'fell');api.where();
    go(20570,{jumps:[20385]});still();on('step3');
    go(20790,{jumps:[20640]});still();on('step4');go(21090,{jumps:[20850]});still();on('foot');
  };
  api.where=()=>`${Math.round(s.x)},${Math.round(s.y)} on ${s.floor?.id}, last ${s.last}, falls ${s.fails}`;
  api.adventure=()=>{for(const part of ['river','breaking','garden','road','trees','stair','fly'])api[part]();return api;};
  return api;
};
if(require.main===module){
  const p=module.exports();
  for(const part of ['river','breaking','garden','road','trees','stair','fly']){
    const t0=p.s.t;
    try{p[part]();}catch(e){console.log('FAILED in',part,e.message);process.exit(1);}
    console.log(part.padEnd(10),(p.s.t-t0).toFixed(1)+'s','stars',p.s.count,'jewels',p.s.jewels,'falls',p.s.fails,'hits',p.s.hits);
  }
  console.log('total',p.s.t.toFixed(1),p.log.join(' '));
}
