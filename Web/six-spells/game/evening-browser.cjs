// Run with Node, Chrome and Playwright. Pass the puzzle menu URL or
// the local index file URL, then optionally a directory for frame checks.
'use strict';
const {chromium}=require('playwright');
const {cast,rooms,route}=require('./evening-routes.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');

async function play(browser,url,name,mobile,shots,record){
  const {slug}=rooms[name];
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(-60))});
  const tag=name+(mobile?'-touch':'');
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);
    let render,frame=0;
    window.requestAnimationFrame=fn=>{
      if(fn.name==='frame'){render=fn;return 0}
      return raf(fn);
    };
    window.testFrame=steps=>{
      if(!steps)render(1000);
      while(steps>0){
        const n=Math.min(2,steps);
        frame+=n;steps-=n;render(1000+frame*1000/30);
      }
    };
  });
  const target=new URL(slug+'/index.html',url);
  await page.goto(target.href);
  await page.waitForFunction(()=>!!window.crossingPosition,null,{timeout:45000});
  const tick=n=>page.evaluate(n=>window.testFrame(n),n);
  const pos=()=>page.evaluate(()=>crossingPosition());
  await tick(0);
  const cdp=await page.context().newCDPSession(page),fingers=new Map();
  const keys={right:'d',left:'a',jump:'w',cast:'Space'};
  async function input({k,down}){
    const digit=cast.indexOf(k)+1;
    if(!mobile)return page.keyboard[down?'down':'up'](digit?String(digit):keys[k]);
    const selector=digit?'#roster [data-dragon="'+k+'"]':'#'+k;
    if(down){
      const box=await page.locator(selector).boundingBox();
      assert(box,'Missing '+selector);
      fingers.set(k,{id:[...cast,...Object.keys(keys)].indexOf(k)+1,x:box.x+box.width/2,y:box.y+box.height/2});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...fingers.values()]});
    }else{
      const pt=fingers.get(k);fingers.delete(k);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[pt]});
    }
  }
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const shot=key=>page.screenshot({path:path.join(shots,tag+'-'+key+'.jpg'),quality:90});
  const r=route(name),tasks=[...r.input];
  for(const [mark,frame] of Object.entries(r.marks))tasks.push({mark,frame});
  tasks.sort((a,b)=>a.frame-b.frame);
  let time=0;
  for(const task of tasks){
    if(task.frame>time){
      if(record){
        while(time<task.frame){await tick(1);await record(page,++time)}
      }else{await tick(task.frame-time);time=task.frame}
    }
    if(task.mark){
      if(shots)await shot(task.mark);
      if((await pos()).retries)throw Error(tag+' missed near '+task.mark+' '+JSON.stringify(await pos()));
    }else await input(task);
  }
  const end=await pos();
  assert.equal(end.done,true,tag+' '+JSON.stringify(end));
  assert.deepEqual(end.puzzle,{...r.status,looking:false});
  assert.equal(end.ground,'east');
  assert(await page.locator('#finish').isVisible());
  if(!record){
    const click=async sel=>mobile?page.locator(sel).tap():page.locator(sel).click();
    await click('#trade');await tick(3);
    const undone=await pos();assert(!undone.done);assert.equal(undone.puzzle.casts,5);
    await click('#retry');await tick(3);
    assert.equal((await pos()).puzzle.casts,0);
    await click('#hint');await tick(2);assert(await page.locator('#notice').isVisible());
    await click('#scout');await tick(9);assert((await pos()).puzzle.looking);
    await click('#scout');await tick(2);assert(!(await pos()).puzzle.looking);
    await click('#pause');await click('#resume');await tick(3);
    if(mobile){
      const box=await page.locator('#view').boundingBox();
      await page.touchscreen.tap(box.x+box.width*.16,box.y+box.height*.32);
      await tick(5);const jump=await pos();
      assert(!jump.ground&&jump.vy<0&&jump.puzzle.casts===0,'tap to jump');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Pass',tag,end.puzzle.mode,end.puzzle.casts,'casts');
  await page.close();
}
async function check(url,shots){
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
  try{
    for(const mobile of [false,true])for(const name of Object.keys(rooms)){
      if(process.env.CASE&&process.env.CASE!==name+(mobile?'-touch':''))continue;
      await play(b,url,name,mobile,shots);
    }
  }finally{await b.close()}
}
if(require.main===module)check(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1});
module.exports={check,play};
