// node tests/browser.cjs <chapter-url> [--screens <temporary-folder>]
// Chrome's input events and the real published title. Only the clock is driven
// by the test harness. The game state is read back and compared after input.
'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const run=require('./routes.cjs');
const site=new URL(process.argv[2]);
assert(/^https?:$/.test(site.protocol) && site.pathname.endsWith('/hanging-gardens/'));
const screenshots=process.argv.includes('--screens')&&process.argv[process.argv.indexOf('--screens')+1];
if(screenshots)fs.mkdirSync(screenshots,{recursive:true});
const desktop={width:1440,height:810},phone={width:844,height:390};
const keys={jump:'w',right:'d',left:'a',power:'e',cast:'Space',undo:'z',reset:'r',hint:'h',
  swap:'q',bubble:'1',ice:'2',water:'3',luck:'4'};
const characters=['bubble','ice','water','luck'];

async function open(browser,mobile,tag,raw=false){
  const viewport=mobile?phone:desktop;
  const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message.slice(0,380)));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,320));});
  p.on('request',r=>{if(/^https?:/i.test(r.url()) && new URL(r.url()).origin!==site.origin)errors.push(r.url().slice(0,180));});
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,180)]);});
  const click=sel=>mobile?p.locator(sel).tap():p.locator(sel).click();
  const shot=async name=>{
    if(screenshots)await p.screenshot({path:path.join(screenshots,tag+'-'+name+'.jpg'),quality:95});
  };
  const close=async()=>{
    if(!raw)assert.equal(await p.evaluate(()=>gardenTest.error),false,'render loop stopped');
    assert.deepEqual(errors,[]);
    await p.context().close();
    console.log('Pass',tag);
  };
  await p.goto(site.href+(raw?'':'?qa&visit&mute'));
  await p.waitForSelector('#start:enabled',{timeout:90000});
  await p.evaluate(()=>document.fonts.ready.then(()=>{}));
  if(!raw){
    await p.waitForFunction(()=>gardenTest.art.pending===0&&gardenTest.sky.ready.size===4,null,{timeout:45000});
    await p.evaluate(()=>gardenTest.manual=true);
  }
  return {p,click,shot,close};
}

async function checkRoute(browser,{tag,mobile=false,visit=false,collect=false,clickBoard=false,arrows=false}){
  const route=run({visit});
  if(visit)route.later();else route.adventure({collect,click:clickBoard});
  const {p,click,shot,close}=await open(browser,mobile,tag);
  await shot('title');
  if(visit){await click('#revisit');await click('#choices button:first-child');}
  else await click('#start');
  const step=n=>p.evaluate(n=>gardenTest.tick(n),n);
  const cdp=await p.context().newCDPSession(p),active=new Map();
  const keyboard=arrows?{...keys,left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp'}:keys;
  let frame=0;
  async function key(k,down,pos){
    if(pos){
      if(!down)return;
      // Let the camera settle in a new room before selecting a lamp.
      const [x,y]=await p.evaluate(pos=>{
        gardenTest.draw(true);
        const v=gardenTest.stage.v;
        return [(pos.x-v.x)*innerWidth/v.width,(pos.y-v.y)*innerHeight/v.height];
      },pos);
      return mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y);
    }
    if(!mobile)return p.keyboard[down?'down':'up'](keyboard[k]);
    if(characters.includes(k)){
      if(down)await p.locator('#teams button').nth(characters.indexOf(k)).tap();
      return;
    }
    const id=Object.keys(keys).indexOf(k)+1;
    if(down){
      if(active.has(id))return;
      const box=await p.locator('[data-key="'+k+'"]').boundingBox();
      assert(box,'hidden key '+k+' at frame '+frame);
      active.set(id,{x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),id});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...active.values()]});
    }else if(active.has(id)){
      const released=active.get(id);
      active.delete(id);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[released]});
    }
  }
  const events=route.input.map(([at,k,down,pos])=>({at,k,down,pos}));
  for(const [name,at] of Object.entries(route.marks))events.push({name,at});
  events.push({at:route.frame});
  // A mark records the frame just before its first input, including clicks
  // made immediately on entry to a room.
  for(const {at,k,down,pos,name} of events.sort((a,b)=>a.at-b.at||Number(!!b.name)-Number(!!a.name))){
    if(frame<at){await step((at-frame)*4);frame=at;}
    if(k)await key(k,down,pos);
    if(!name)continue;
    await p.evaluate(()=>gardenTest.draw(true));await shot(name);
    if(name==='loom'&&!mobile){
      const [x,y]=await p.evaluate(()=>{
        const {v}=gardenTest.stage;
        const q=gardenTest.world.s.room.b.columns.at(-1);
        return [(q.x-v.x)*innerWidth/v.width,(465-v.y)*innerHeight/v.height];
      });
      await p.mouse.move(x,y);
      assert.deepEqual(await p.evaluate(()=>{
        gardenTest.draw(true);
        return [gardenTest.stage.v.focus,gardenTest.stage.v.hover];
      }),[0,4]);
    }
    if(name==='bell'&&mobile&&clickBoard){
      for(const [width,height] of [[320,568],[568,320],[667,375],[phone.width,phone.height]]){
        await p.setViewportSize({width,height});
        await p.evaluate(()=>{dispatchEvent(new Event('resize'));gardenTest.draw(true);});
        await click('[data-key="hint"]');await p.evaluate(()=>gardenTest.draw(true));
        if(width===320){await click('[data-key="hint"]');await p.evaluate(()=>gardenTest.draw(true));}
        await shot('hint'+width);
        assert(await p.evaluate(()=>{
          const {v}=gardenTest.stage;
          return gardenTest.world.s.room.b.columns.every(q=>
            document.elementFromPoint((q.x-v.x)*innerWidth/v.width,(226-v.y)*innerHeight/v.height)?.id==='play');
        }));
        await click('#puzzleClue');
        assert.deepEqual(await p.evaluate(()=>[gardenTest.world.s.room.left,!!gardenTest.world.s.shot]),[5,false]);
      }
    }
    if(name==='tide')assert.match(await p.locator('#hintbar').innerText(),/Lift the pond/);
  }
  assert.deepEqual(await p.evaluate(()=>{
    const {s}=gardenTest.world;
    return [Math.round(s.x),Math.round(s.y),s.floor?.id||'air',s.room?.id??-1,
      s.fails,s.hits,s.count,s.jewels,s.kind,Math.round(s.t),s.found,s.done,s.cleared];
  }),route.where());
  if(!visit){
    // Hear the closing exchange before checking its choice panel.
    if(await p.evaluate(()=>gardenTest.score.speaking)){
      await p.keyboard.press('w');await p.keyboard.press('Space');
      assert(!await p.evaluate(()=>gardenTest.paused));
    }
    for(let i=0;i<12&&!(await p.locator('#overlay[open][data-view="ending"]').count());i++){
      await step(120);
      if(i===0&&await p.evaluate(()=>!gardenTest.paused))await p.keyboard.press('Enter');
    }
    await p.waitForSelector('#overlay[open][data-view="ending"]',{timeout:1800});await shot('ending');
    const spoken=await p.evaluate(()=>gardenTest.score.recent);
    assert(spoken.includes('hold')||spoken.includes('order'));
    for(const key of ['wrong','proof','free','sorry','sorry2','north','answer'])assert(spoken.includes(key),key);
    if(clickBoard){
      await click('#choices button:has-text("Storybook")');
      assert.equal(await p.locator('#bookSound').textContent(),'Sound off');
      assert.equal(await p.locator('#listen').textContent(),'Read along');
      await click('#bookSound');
      assert.equal(await p.evaluate(()=>gardenTest.score.mutedState),false);
      await click('#bookSound');
      assert.equal(await p.evaluate(()=>gardenTest.score.mutedState),true);
      if(mobile)await p.setViewportSize({width:320,height:568});
      for(let i=1;i<=9;i++){
        if(i>1)await click('#bookNext');
        await p.locator('#bookArt').evaluate(el=>el.decode());
        assert.equal(await p.locator('#folio').textContent(),'Page '+i+' of 9');
        assert(await p.evaluate(()=>{
          const box=document.querySelector('#bookNext').getBoundingClientRect();
          const lines=document.getElementById('bookLines');
          return box.right<=innerWidth&&box.bottom<=innerHeight&&
            lines.scrollWidth<=lines.clientWidth+1&&lines.scrollHeight<=lines.clientHeight+1;
        }));
        if([1,3,8].includes(i))await shot('page'+i);
      }
      await click('#bookClose');
      if(mobile)await p.setViewportSize(phone);
      assert(await p.locator('#overlay[data-view="ending"]').isVisible());
    }
    await click('#choices button:first-child');
  }
  await click('#map');await shot('map');
  await click('#choices button:nth-child(2)');
  await click('#choices button:nth-child(3)');
  await click('#choices button:nth-child(4)');await shot('rides');
  await click('#choices button:nth-child(2)');await step(80);
  assert.equal(await p.evaluate(()=>gardenTest.world.s.last),'perch');
  if(visit){
    await key('luck',true);await key('luck',false);
    const point=await p.evaluate(()=>{
      const w=gardenTest.world,tree=w.grove[1];
      const {cx:x,cy:y}=Garden.hangingPoint(tree,tree.keepsakes[0],w.breeze,w.s.t);
      return {x,y};
    });
    await key('cast',true,point);
    // The first charm on the mirrored tree is nearest the windmill.
    assert.equal(await p.evaluate(()=>gardenTest.world.s.wind?.d),-1);
    // Give the gust time to travel past the far side of the entire canopy.
    await step(114);
    const rings=await p.evaluate(()=>gardenTest.world.grove[1].keepsakes.map(item=>item.rang));
    assert(rings[0]>0&&rings[0]<rings[1]&&rings[1]<rings[2],JSON.stringify(rings));
    await shot('chimes');
  }
  if(mobile&&visit){
    await p.setViewportSize({width:390,height:844});
    await click('#pause');await click('#choices button:has-text("Title screen")');
    assert(await p.locator('#welcome').isVisible());
    assert.equal(await p.locator('#welcome').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(12, 20, 50)');
    assert.deepEqual(await p.locator('#drift').evaluate(el=>[el.width,el.height]),[390,844]);
    await shot('return-title');
  }
  await close();
}
async function realPage(browser){
  const {p,shot,click,close}=await open(browser,false,'published',true);
  assert.equal(await p.evaluate(()=>typeof window.gardenTest),'undefined');
  await click('#how');await click('#choices button');await click('#start');
  await p.waitForSelector('#caption:not([hidden])');await shot('help');
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(()=>document.querySelector('#stars').textContent.startsWith('2 '));
  await p.keyboard.up('ArrowRight');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#overlay[open][data-view=pause]');
  const stars=await p.locator('#stars').textContent();
  await p.reload();await p.waitForSelector('#start:enabled');
  assert.match(await p.locator('#start').textContent(),/Continue/);
  await click('#start');assert.equal(await p.locator('#stars').textContent(),stars);
  await p.waitForSelector('#caption:not([hidden])');
  assert.equal(await p.locator('#who').textContent(),'A bubble');
  await p.keyboard.press('m');await shot('restored');
  await p.keyboard.press('m');await click('#pause');await click('#choices button:last-child');
  await click('#choices button:last-child');
  assert.match(await p.locator('#stars').textContent(),/^0 /);
  await close();
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.STARFALL_BROWSER||'chrome',args:['--mute-audio']});
  try{
    for(const opts of [
      {tag:'arrows',arrows:true,clickBoard:true},{tag:'mobile',mobile:true,clickBoard:true},
      {tag:'keyboard',collect:true},{tag:'fingers',collect:true,mobile:true},
      {tag:'friends',visit:true},{tag:'friends-touch',visit:true,mobile:true}
    ])await checkRoute(browser,opts);
    await realPage(browser);
  }finally{await browser.close();}
})().catch(e=>{console.error(String(e.stack).slice(0,1400));process.exitCode=1;});
