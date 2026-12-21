// Run with node --test crossing.test.cjs. All routes are played from the bank,
// using input events and the same real-time step and launch slowdown as the game.
const test=require('node:test');
const assert=require('node:assert/strict');
const crossing=require('./crossing.js');
const pipBubbleShape=require('./soap.js');
const breakerSection=require('./breaker.js');
const frostProfile=require('./frost.js');
const makeWindField=require('./wind.js');

test('The inflated bubble keeps its volume under load and rebound',()=>{
  const vol=79**3;
  for(let frame=0;frame<=540;frame++){
    const age=frame/120;
    const free=pipBubbleShape(age,0);
    for(let pressure=0;pressure<=1;pressure+=.125){
      const {rx,ry,rz}=pipBubbleShape(age,pressure);
      assert(Math.abs(rx*ry*rz/vol-1)<1e-12);
      assert(ry>rx*.5&&rx>=free.rx&&ry<=free.ry);
    }
  }
});

function play(pair='ice'){
  const events=[];
  const model=crossing(name=>events.push(name));
  model.begin(pair);
  const {press,release,tick,pace,s}=model;
  function step(){tick(beat*pace())}
  const beat=1/120;
  function tap(key){press(key);release(key)}
  function wait(seconds){for(let i=0;i<Math.round(seconds/beat);i++)step()}
  function until(fn,limit=6){
    for(let i=0;i<limit/beat;i++){
      if(fn())return;
      step();
    }
    assert.fail(pair+' timed out at '+Math.round(s.x)+', '+Math.round(s.y)+' on '+s.floor+' as '+s.kind);
  }
  function skate(){tap('cast');press('right');until(()=>s.launched)}
  function board(){press('power');press('right');until(()=>s.floor==='boat');release('power');wait(.51)}
  function finish(count=5){
    until(()=>s.done);assert.equal(s.floor,'east');assert(model.won.has(s.route));
    assert.equal(s.count,count);assert.equal(model.best[s.route],count);
  }
  return {...model,events,tap,wait,until,skate,board,finish};
}

test('The frozen surface follows the collidable ramp and curves around an open barrel',()=>{
  const game=play(),wave=frostProfile(game),L=game.layout;
  for(let x=L.west;x<=L.lip;x++){
    const y=game.ramp(x);
    assert.equal(wave.ridge(x),y);
    assert.equal(wave.sample(x,y).edge,0);
    assert(wave.sample(x,y+8).edge>0&&wave.sample(x,y-8).edge<0);
  }
  assert(wave.sample(wave.cx,wave.cy).edge<0);
  let onset=wave.length;
  for(let j=0;j<=90;j++){
    const {x,y}=wave.onLip(wave.arc*j/100);
    const f=wave.sample(x,y);
    assert(Math.abs(f.edge)<1e-6&&f.onset>onset);
    onset=f.onset;
  }
});

test('Frost leads the skates from the wand strike, with the curl setting before launch',()=>{
  for(const pair of ['ice','chase']){
    const game=play(pair),{layout:L,s}=game,wave=frostProfile(game);
    game.tap('cast');game.press('right');
    const impact=s.shot.tx;
    assert.equal(impact,L.west+L.strike);
    const first=wave.sample(impact,game.ramp(impact)).onset;
    assert(first<wave.sample(L.west,L.bank).onset);
    assert(first<wave.sample(impact,L.water).onset);
    game.until(()=>s.floor==='ice');
    const lip=wave.onLip(wave.arc);
    game.until(()=>{
      const front=(s.t-s.freeze)*wave.length*L.freezeRate;
      if(s.launched){
        assert(front>wave.sample(lip.x,lip.y).onset);
        return true;
      }
      assert.equal(s.floor,'ice');
      assert(front>=wave.sample(s.x,s.y).onset);
      return false;
    });
    assert.equal(game.events.filter(e=>e==='frost').length,1);
  }
});

test('Pip carries a skate launch with immediate or delayed midair swaps',()=>{
  for(const delay of [0,.36,.85,1.18]){
    const game=play();game.skate();game.wait(delay);game.tap('swap');game.press('power');
    game.until(()=>game.s.floating);game.finish();
    assert(!game.ship.aboard);assert(!game.ship.driven);assert.equal(game.s.fails,0);
  }
});

test('The handoff can start just before the lip and accepts a held power',()=>{
  const a=play();a.tap('cast');a.press('right');a.until(()=>a.s.x>a.layout.lip-93);
  a.tap('swap');a.wait(.05);a.press('power');a.finish();
  const b=play();b.press('power');b.press('right');b.until(()=>b.s.launched);
  b.tap('swap');assert(b.s.burst);b.finish();
});

test('Missing the swap preserves the ice and the stars for another try',()=>{
  const a=play();a.skate();a.until(()=>a.s.fails&&a.s.floor==='west');
  assert(!a.s.done);assert.equal(a.s.ice,1);assert(a.s.count>0);assert(!a.held.size);
  a.press('right');a.until(()=>a.s.launched);a.tap('swap');a.press('power');a.finish();
  assert.equal(a.events.filter(k=>k==='star').length,5);
});

test('Both surf routes form a hollow, curl inward and break before the deck',()=>{
  for(const pair of ['sail','leap']){
    const a=play(pair),{s,layout}=a;
    a.press('power');a.press('right');a.until(()=>s.surf);
    const start=s.t;
    let peak,hit,last;
    a.until(()=>{
      if(!s.surf)return true;
      const f=breakerSection(s.t-start,layout.water-s.y);
      if(!peak||f.lipX>peak.lipX)peak=f;
      if(!hit&&f.drop===1)hit=f;
      assert(f.inner>0&&f.inner<f.cy&&f.cy<f.h);
      assert(f.drop>=(last?.drop??0)&&f.impact>=(last?.impact??0));
      last=f;
      return false;
    });
    assert.equal(s.floor,'boat');
    assert(peak.theta>1.5&&peak.lipY<peak.h*.5);
    assert(hit&&hit.lipX<peak.lipX*.7&&hit.lipY>hit.h*.85);
    assert.equal(last.impact,1);
    assert.equal(a.events.filter(k=>k==='surf').length,1);
  }
});

test('A cutback returns to shore and a new ride can still board',()=>{
  const a=play('sail');
  a.press('power');a.press('right');a.until(()=>a.s.surf&&a.s.x>950);
  a.release('right');a.press('left');a.until(()=>a.s.vx<0);
  assert(a.s.surf);a.until(()=>a.s.floor==='west');
  const landing=a.s.x;
  a.wait(.05);assert(a.s.x<landing);
  a.release('left');a.board();
  assert.equal(a.s.floor,'boat');assert.equal(a.s.fails,0);
  assert.equal(a.events.filter(k=>k==='surf').length,2);
});

test('The gust reaches the grass before the tree, springs back and dies away in either direction',()=>{
  for(const face of [1,-1]){
    const wind=makeWindField(),x=1430;
    wind.send({t:1,x:x-face*65,y:615,face});
    const near=x+face*146,far=x+face*973;
    wind.update(1.32);
    assert(wind.pressure(near)*face>.95);
    assert.equal(wind.pressure(far),0);
    assert.equal(wind.pressure(x-face*500),0);
    wind.update(1.79);
    assert(wind.pressure(near)*face<-.12);
    wind.update(2.06);
    assert(wind.pressure(far)*face>.95);
    assert(wind.pressure(far,.18)*face<.07);
    assert.equal(wind.pressure(x+face*2100),0);
    wind.update(4.2);
    assert.equal(wind.pressure(far),0);assert.equal(wind.gusts.length,0);
  }
});

test('Shore casts persist past a swap without driving the ferry. A docked sail releases the aim',()=>{
  const game=play('sail'),wind=makeWindField();
  const {s,ship,layout:L}=game;
  game.tap('swap');game.tap('cast');assert(!s.shot.sail);wind.send(s.shot);
  game.tap('swap');game.wait(.83);wind.update(s.t);
  assert.equal(s.shot,null);assert(wind.pressure(1050)>.9);
  assert.equal(ship.x,L.mooring);assert(!ship.driven);
  game.board();game.tap('swap');game.tap('cast');assert(s.shot.sail);wind.send(s.shot);
  game.until(()=>ship.beached);game.tap('jump');game.until(()=>s.floor==='east');
  game.release('right');game.tap('cast');
  assert.equal(s.shot.face,1);assert(s.shot.tx>s.x);assert(!s.shot.sail);
  game.press('left');game.wait(.18);game.release('left');game.tap('cast');
  assert.equal(s.shot.face,-1);assert(s.shot.tx<s.x);assert(!s.shot.sail);
  assert.equal(game.events.filter(k=>k==='wind').length,1);
  game.press('right');game.finish();
});

test('Rapid recasts stay bounded, even when Lorelei turns, and reset clears the air',()=>{
  const wind=makeWindField();
  for(let i=0;i<120;i++){
    const t=i/8;
    wind.send({x:1000,y:600,t,face:i%4<2?1:-1});
    wind.update(t);
    assert(wind.gusts.length<=6);
    for(let x=0;x<=2500;x+=50)assert(Math.abs(wind.pressure(x))<=1.16);
  }
  wind.clear();assert.equal(wind.gusts.length,0);assert.equal(wind.pressure(1050),0);
});

test('Splash can board, wait with Right held and ride a gust across',()=>{
  for(const phase of [0,.48,1.3,1.8]){
    const a=play('sail');a.wait(phase);a.board();a.wait(1.5);
    assert.equal(a.s.floor,'boat');assert.equal(a.ship.x,a.layout.mooring);
    assert(a.s.x-a.ship.x>110&&a.s.x-a.ship.x<190);
    a.tap('swap');a.tap('cast');a.until(()=>a.ship.beached);
    a.wait(phase);a.tap('jump');a.finish();assert.equal(a.s.fails,0);assert(!a.s.ice);
  }
});

test('An early jump from the ferry retries on the moving deck',()=>{
  const a=play('sail');a.board();a.tap('swap');a.tap('cast');
  a.release('right');a.press('left');a.tap('jump');
  a.until(()=>a.s.fails&&a.s.floor==='boat');
  assert(a.ship.driven);assert.equal(a.s.kind,'luck');assert(!a.held.size);
  // The driverless ferry passed one star. The prism must still light.
  a.until(()=>a.ship.beached);a.press('right');a.tap('jump');a.finish(4);
  assert.deepEqual(a.stars.filter(star=>!star.got).map(star=>star.x),[2060]);
});

test('Lucky can catch the skater by moving the empty boat before landing',()=>{
  for(const delay of [0,.33,.72,.95,1.04]){
    const a=play('chase');a.skate();a.wait(delay);a.tap('swap');a.tap('cast');
    assert(a.ship.driven);assert(!a.ship.aboard);
    a.until(()=>a.ship.aboard);assert(!a.ship.beached);
    a.until(()=>a.ship.beached);a.tap('jump');a.finish();assert.equal(a.s.fails,0);
  }
});

test('A late gust recalls the empty boat on a miss',()=>{
  const a=play('chase');a.skate();a.wait(1.41);a.tap('swap');a.tap('cast');
  assert(a.ship.driven);a.until(()=>a.s.fails&&a.s.floor==='west');
  assert.equal(a.ship.x,a.layout.mooring);assert(!a.ship.driven);assert.equal(a.s.ice,1);
});

test('A timed Pip bounce can leave the sail at its mooring',()=>{
  for(const delay of [.52,.68,.93]){
    const a=play('leap');a.board();a.tap('swap');a.tap('jump');a.wait(delay);a.press('power');
    a.until(()=>a.s.floating);a.finish();assert(!a.ship.driven);assert.equal(a.s.fails,0);
  }
});

test('Missing a bubble leap puts Pip on deck for a second attempt',()=>{
  const a=play('leap');a.board();a.tap('swap');a.tap('jump');a.until(()=>a.s.fails&&a.s.floor==='boat');
  assert.equal(a.s.kind,'bubble');a.press('right');a.tap('jump');a.wait(.7);a.press('power');a.finish();
});

test('Changing team resets water, ice and checkpoints but keeps earlier wins',()=>{
  const a=play();a.skate();a.tap('swap');a.press('power');a.finish();a.begin('sail');
  assert.equal(a.s.kind,'water');assert.equal(a.s.ice,0);assert.equal(a.s.count,0);
  assert(!a.held.size);assert.equal(a.s.checkpoint,'west');assert.deepEqual([...a.won],['ice']);
  a.board();a.tap('swap');a.tap('cast');a.until(()=>a.ship.beached);a.tap('jump');a.finish();
  assert.deepEqual([...a.won],['ice','sail']);a.begin('chase');
  assert(!a.ship.aboard&&!a.ship.driven&&a.ship.x===a.layout.mooring);
});

test('Q swaps only within the chosen pair and a held key never cycles',()=>{
  const a=play('chase');a.tap('bubble');a.tap('water');assert.equal(a.s.kind,'ice');
  a.press('swap');a.press('swap');assert.equal(a.s.kind,'luck');a.release('swap');
  a.tap('swap');assert.equal(a.s.kind,'ice');
  a.press('right');a.until(()=>a.s.fails&&a.s.floor==='west');assert.equal(a.s.ice,0);
});

test('Only a correctly aimed flame heats the copper. Gold waits for it.',()=>{
  const a=play('sun'),{s}=a;
  a.tap('gold');a.tap('cast');a.wait(.83);
  assert(!a.hot());assert.equal(a.span(),0);
  a.tap('swap');a.press('left');a.wait(.19);a.release('left');a.press('cast');a.wait(1.11);
  assert.equal(s.shot.face,-1);assert(!s.shot.target);assert(!a.hot());
  assert(s.fireUntil>s.t&&s.wand>.7);
  a.release('cast');a.wait(.84);assert.equal(s.shot,null);
  a.press('right');a.wait(.2);a.release('right');a.tap('power');
  assert(s.shot.target);assert(!a.hot());a.wait(.22);assert(a.hot());
  a.wait(1);a.tap('cast');a.wait(.24);
  assert.deepEqual(a.events.filter(e=>e==='boil'),['boil']);
});

test('An immediate switch leaves the kettle lit without firing from Gold’s wand',()=>{
  const a=play('sun');
  a.press('cast');a.tap('swap');a.wait(.25);assert(a.hot());
  assert.equal(a.s.kind,'gold');assert.equal(a.s.wand,0);assert(a.s.fireUntil<a.s.t);
  a.release('cast');a.tap('cast');a.wait(.23);
  assert(a.span()<.02);a.wait(.55);assert(a.span()>.3&&a.span()<.7);
  a.wait(1);assert.equal(a.span(),1);
  assert.equal(a.events.filter(e=>e==='reveal').length,1);
});

test('The path of light supports walking both ways, jumping and changing dragons',()=>{
  const a=play('sun'),{s,layout:L}=a;
  a.tap('cast');a.tap('swap');a.tap('cast');a.press('right');
  a.until(()=>s.floor==='beam');assert.equal(s.y,a.sunlight(s.x));
  a.until(()=>s.x>L.east+40);assert.equal(s.floor,'east');
  a.release('right');a.press('left');a.until(()=>s.floor==='beam');
  a.tap('swap');a.tap('jump');a.until(()=>s.floor==='beam');
  assert.equal(s.y,a.sunlight(s.x));a.until(()=>s.floor==='west');
  a.release('left');a.press('right');a.finish(5);assert.equal(s.fails,0);
});

test('A fall keeps the heat, a new team clears the stove and bridge',()=>{
  const a=play('sun');
  a.tap('cast');a.press('right');a.until(()=>a.s.fails&&a.s.floor==='west');
  assert(a.hot());assert.equal(a.span(),0);assert.equal(a.s.shot,null);
  a.tap('swap');a.tap('cast');a.wait(1.6);a.retry();assert.equal(a.span(),1);
  a.begin('ice');assert(!a.hot());assert.equal(a.span(),0);assert.equal(a.s.shot,null);
});

test('The lift gives Pip a generous handoff, even when Blaze keeps firing until launch',()=>{
  for(const delay of [.05,.45,.98,1.39,1.72]){
    const a=play('steam');a.press('cast');a.press('right');
    a.until(()=>a.s.launched);assert(a.hot());assert(a.s.fireUntil<=a.s.t);
    a.wait(delay);a.release('cast');a.tap('swap');a.press('power');a.finish(5);
    assert(!a.s.fails);assert.equal(a.span(),0);
    assert.equal(a.events.filter(e=>e==='steam').length,1);
  }
});

test('Swapping during a steam jump cannot leave a flame attached to a bubble',()=>{
  const a=play('steam');a.press('power');a.press('right');a.until(()=>a.s.launched);
  a.tap('swap');assert.equal(a.s.kind,'bubble');assert(a.s.burst);
  a.until(()=>a.s.floating);assert.equal(a.s.shot,null);
  a.finish(5);assert(!a.s.fails);
});

test('Free play has six choices, quick swaps remember a pair and guided runs start clean',()=>{
  const m=play('free'),{s,tap}=m;
  assert.equal(s.team.length,6);assert.equal(s.partner,'gold');
  tap('ice');tap('luck');tap('swap');assert.equal(s.kind,'ice');
  tap('swap');assert.equal(s.kind,'luck');
  tap('fire');tap('cast');m.wait(.4);assert.equal(m.field.patches.length,1);
  m.begin('sun');assert.equal(m.field.patches.length,0);
  tap('ice');assert.equal(s.kind,'fire');
  assert(!m.hot());assert.equal(m.span(),0);
});

test('Light follows the cast location on different rivers without a bridge trigger',()=>{
  const makeField=require('./playfield.js');
  for(const [x,y,face] of [[733,586,1],[4420,916,-1],[12180,650,1]]){
    const f=makeField(14000),who={x:x-360*face,y:y-74,face};
    const river=[{type:'water',left:x-700,right:x+700,y}];
    assert.equal(f.target('fire',who,[],{x,y}),null);
    assert.equal(f.target('gold',who,river,{x,y}),null);
    f.cast(f.target('fire',who,river,{x,y}),0);
    for(let i=1;i<=120;i++)f.tick(i/120,1/120);
    assert.equal(f.patches[0].type,'mist');
    assert.equal(f.support(x,0,y),null);
    f.cast(f.target('gold',who,river),1);
    for(let i=121;i<=240;i++)f.tick(i/120,1/120);
    const p=f.patches[0];
    assert.equal(p.type,'light');assert.equal(p.x,x);
    assert.equal(f.support(x,0,y).y,f.top(p,x));
    assert.equal(f.support(x+p.r+2,0,y),null);
    assert.equal(f.patches.length,1);
  }
});

test('An immediate handoff catches the rising mist lower, holding the flame creates a wider cloud',()=>{
  function cast(delay){
    const g=play('free');
    g.press('cast');g.wait(delay);g.release('cast');g.tap('swap');g.tap('cast');g.wait(.83);
    const [step]=g.field.patches;
    assert.equal(step.type,'light');
    assert.equal(g.events.filter(e=>e==='reveal').length,1);
    return step;
  }
  const early=cast(0),late=cast(2);
  assert(early.y>late.y+90);assert(late.r>early.r+92);
});

test('A puddle on dry grass makes a high foothold, climbable using either Pip or Lucky',()=>{
  for(const dragon of ['bubble','luck']){
    const g=play('free');
    g.tap('water');g.tap('cast');g.wait(.51);
    const p=g.field.patches[0];
    assert.equal(p.type,'wet');assert(p.x<g.layout.west);
    g.tap('fire');g.tap('cast');g.wait(1.8);
    g.tap('gold');g.tap('cast');g.wait(.62);
    assert.equal(g.field.patches.length,1);assert.equal(p.type,'light');
    assert(p.y<g.layout.bank-173);
    g.tap(dragon);g.press('right');g.tap('jump');g.wait(.39);g.release('right');
    if(dragon==='bubble')g.tap('power');
    g.until(()=>g.s.floor==='light');assert.equal(g.s.foot,p.id);
    assert.equal(g.s.fails,0);
  }
});

test('A gust reaches both clouds at different times, and Gold stops only the selected one',()=>{
  const g=play('free');
  const heat=x=>{g.press('cast',{x,y:g.layout.water});g.release('cast');g.wait(.93)};
  heat(655);heat(908);
  const [one,two]=g.field.patches;assert.equal(two.x,908);
  g.tap('luck');g.tap('cast');g.wait(.42);
  assert(one.x>655);assert.equal(two.x,908);
  g.wait(.34);assert(two.x>920);
  g.tap('gold');g.press('cast',{x:two.x,y:two.y});g.release('cast');g.wait(.48);
  assert.equal(one.type,'mist');assert.equal(two.type,'light');
  const placed=two.x,drifting=one.x;
  g.tap('luck');g.tap('cast');g.wait(1.6);
  assert.equal(two.x,placed);assert(one.x>drifting+60);
  assert.equal(g.field.support(placed,0,700).id,two.id);
});

test('Five independent platforms reach the far side and free exploration continues past the prism',()=>{
  const g=play('free');
  for(let j=0;j<5;j++){
    if(j)g.tap('swap');
    g.tap('cast');g.wait(1.04);g.tap('swap');g.tap('cast');g.wait(.6);
    g.press('right');g.tap('jump');g.wait(.97);g.release('right');g.wait(.27);
    assert.equal(g.field.patches.length,j+1);
    assert.equal(g.s.floor,'light');assert.equal(g.s.foot,g.field.patches[j].id);
  }
  g.press('right');g.tap('jump');g.until(()=>g.s.finish>=0);
  g.release('right');g.wait(.31);
  assert.equal(g.s.floor,'east');assert.equal(g.s.fails,0);assert(!g.s.done);
  g.press('left');g.wait(.33);g.release('left');assert.equal(g.s.face,-1);
  const from=g.s.x;g.tap('water');g.tap('cast');g.wait(.36);
  assert(g.field.patches[5].x<from);assert.equal(g.field.patches[5].base,g.layout.terrace);
  assert.equal(g.won.size,0);assert.equal(g.span(),0);
});

test('Splash makes a breaker at the cast, then Frost skates the actual curve in either direction',()=>{
  const g=play('free'),L=g.layout,model=frostProfile(g);
  g.tap('water');g.press('cast',{x:908,y:705});g.release('cast');g.wait(.6);
  const [p]=g.field.patches;assert(p.crest);assert.equal(p.type,'wave');
  assert.equal(g.field.support(p.x,0,L.water),null);
  g.tap('ice');g.tap('cast');g.wait(1.3);
  assert.equal(p.type,'ice');
  for(const dir of [1,-1]){
    p.dir=dir;
    for(let i=-120;i<=570;i+=10){
      const x=p.x+dir*(i*p.scale-p.r);
      const painted=L.water+(model.ridge(L.west+i)-L.water)*p.scale;
      assert(Math.abs(painted-g.field.top(p,x))<.001);
      assert(Math.abs(g.field.support(x,0,L.water).y-painted)<.001);
    }
  }
});

test('Moving the wave moves the launch point, a fast handoff to Pip can cross from each',()=>{
  let previous=-1;
  for(const x of [846,880,904,927]){
    const g=play('free');
    g.tap('water');g.press('cast',{x,y:715});g.release('cast');
    g.tap('ice');g.tap('cast');g.wait(1.21);
    g.press('right');g.until(()=>g.s.launched);assert(g.s.x>previous+17);
    previous=g.s.x;
    g.tap('bubble');g.press('power');g.until(()=>g.s.finish>=0);
    assert.equal(g.s.fails,0);assert.equal(g.s.floor,'east');
  }
});

test('Frost can catch rising mist. Heat can lift that ice back into mist for Gold',()=>{
  const g=play('free');
  g.tap('cast');g.wait(.76);
  g.tap('ice');g.tap('cast');g.wait(.67);
  const [p]=g.field.patches,first=p.y;assert.equal(p.type,'ice');
  assert.equal(g.field.support(p.x,0,730).id,p.id);
  g.tap('fire');g.tap('cast');g.wait(.68);assert.equal(p.type,'mist');
  assert.equal(g.field.support(p.x,0,730),null);
  g.tap('gold');g.tap('cast');g.wait(.67);
  assert.equal(p.type,'light');assert(p.y<first-100);
});

test('Wind moves the boat in either direction, and carries a bubble during a handoff',()=>{
  const g=play('free');
  g.tap('water');g.board();g.release('right');g.tap('luck');
  const start=g.ship.x;
  g.tap('cast');g.wait(2.4);
  const right=g.ship.x;assert(right>start+200);assert.equal(g.s.floor,'boat');
  g.press('left');g.wait(.09);g.release('left');g.tap('cast');g.wait(2.61);
  assert(g.ship.x<right-130);assert.equal(g.s.floor,'boat');
  function jump(gust){
    const m=play('free');
    m.tap('jump');m.wait(.3);
    if(gust){m.tap('luck');m.tap('cast')}
    m.tap('bubble');m.press('power');m.wait(.87);return m.s.x;
  }
  assert(jump(true)>jump(false)+110);
});

test('A miss saves creations, reset clears both the field and airborne casts',()=>{
  const g=play('free');
  g.tap('cast');g.wait(1.1);g.tap('swap');g.tap('cast');g.wait(.68);
  const step=g.field.patches[0];
  g.press('right');g.until(()=>g.s.fails&&g.s.floor==='west');
  assert.equal(g.field.patches[0],step);assert.equal(g.s.kind,'gold');
  g.tap('swap');g.tap('cast');g.tap('swap');g.tap('cast');
  assert(g.field.inFlight());assert(g.s.queuedCast);
  g.retry(true);g.wait(.95);assert.equal(g.field.patches.length,0);
  assert.equal(g.s.queuedCast,null);assert(!g.field.inFlight());
});

test('One uninterrupted crossing can combine all six powers from a dry start',()=>{
  const g=play('free'),frames=n=>g.wait(n/60);
  const choose=kind=>{g.tap(kind);frames(24)};
  const cast=n=>{g.tap('cast');frames(n)};
  choose('water');cast(53);choose('fire');cast(58);
  choose('luck');cast(32);choose('gold');cast(57);
  choose('luck');g.press('right');frames(17);g.tap('jump');frames(35);g.release('right');frames(19);
  assert.equal(g.s.floor,'light');assert(g.field.patches[0].x>g.layout.west);
  choose('water');g.press('cast',{x:1155,y:715});g.release('cast');frames(51);
  choose('ice');cast(66);g.press('right');frames(105);assert(g.s.launched);
  g.tap('bubble');g.press('power');g.until(()=>g.s.finish>=0);
  assert.equal(g.s.fails,0);assert(!g.hot());assert.equal(g.span(),0);
});

function firstCloud(dragon){
  const m=play('free');
  m.tap('cast');m.wait(1.09);m.tap(dragon);m.tap('cast');m.wait(.83);
  m.press('right');m.tap('jump');
  return m;
}

test('One cloud gives Frost room to skate to the boat. A jump from light falls short',()=>{
  for(const timing of [1.03,1.14,1.29,1.36]){
    const m=firstCloud('ice');
    m.wait(timing);m.tap('jump');
    assert.equal(m.s.skateCarry,1);
    m.until(()=>m.s.floor==='boat');
    assert.equal(m.s.skateCarry,0);assert.equal(m.s.fails,0);
  }
  const m=firstCloud('gold');
  m.until(()=>m.s.floor==='light');
  const [anchor]=m.field.patches;
  m.until(()=>m.s.x>=anchor.x+anchor.r-7);
  m.tap('jump');assert.equal(m.s.skateCarry,0);
  m.until(()=>m.s.y>m.layout.water);
  assert(m.s.x<m.ship.x);assert.equal(m.ship.aboard,false);
});

test('A mist runway is wider, brakes on release and preserves a leftward jump until the player turns',()=>{
  const m=firstCloud('ice'),[runway]=m.field.patches;
  assert(runway.r>firstCloud('gold').field.patches[0].r+50);
  m.wait(.98);m.release('right');m.wait(.53);
  assert.equal(m.s.vx,0);assert.equal(m.s.floor,'shelf');
  m.press('left');m.wait(.57);m.tap('jump');
  assert.equal(m.s.skateCarry,-1);
  m.wait(.32);assert(m.s.vx< -700);
  const v=m.s.vx;
  m.release('left');m.press('right');m.wait(.05);
  assert(m.s.vx>v+60);
  m.until(()=>m.s.vx>0);
  assert.equal(m.s.skateCarry,0);
});

test('Lucky can send mist beyond Frost’s reach. Gold can fix it there and Blaze cannot melt it',()=>{
  const m=play('free');
  m.tap('cast');m.wait(.9);m.tap('luck');
  for(let i=0;i<2;i++){m.tap('cast');m.wait(2.8)}
  m.press('right');m.wait(.37);m.release('right');m.wait(.26);
  const [p]=m.field.patches;
  m.tap('ice');assert.equal(m.aim().material,'water');
  m.tap('gold');assert.equal(m.aim().material,'mist');
  m.tap('cast');m.wait(.6);assert.equal(p.type,'light');
  m.tap('fire');assert.notEqual(m.aim()?.id,p.id);
  assert.equal(m.field.links.length,0);
});

test('Blaze, Lucky and Gold can build a walkable link across open water in either direction',()=>{
  const m=firstCloud('gold'),{s,field}=m;
  m.wait(.99);m.release('right');m.wait(.5);
  m.tap('fire');m.tap('cast');m.wait(.84);m.tap('luck');m.tap('cast');m.wait(2.22);
  m.tap('gold');assert.equal(field.neighbors(field.patches[1]).length,1);
  m.tap('cast');m.wait(1.32);
  assert.equal(field.links.length,1);const [bridge]=field.links;
  assert(bridge.r>160);
  assert.equal(field.at(bridge.id),bridge);
  const walk=(key,id)=>{
    m.press(key);m.until(()=>s.foot===bridge.id);
    m.until(()=>s.foot===id);m.release(key);m.wait(.28);
    assert.equal(s.floor,'light');assert.equal(s.fails,0);
  };
  walk('right',field.patches[1].id);
  walk('left',field.patches[0].id);
  m.retry();assert.equal(field.links[0],bridge);
  m.retry(true);assert.equal(field.links.length,0);assert.equal(field.at(bridge.id),undefined);
});

test('Light grows from the second anchor, never supports an unlit gap and cannot link distant or steep clouds',()=>{
  const makeField=require('./playfield.js');
  function pair(dir,gap,rise=0){
    const f=makeField(5000);
    for(const [x,y,t] of [[2000,720,0],[2000+dir*(346+gap),720-rise,2]]){
      const who={x:x-dir*290,y:y-87,face:dir};
      const water=[{type:'water',left:0,right:5000,y}];
      f.cast(f.target('fire',who,water,{x,y}),t);
      f.tick(t+.2,.2);f.tick(t+1,.8);
      f.cast(f.target('gold',who,water,{x,y:f.patches.at(-1).y}),t+1);
      f.tick(t+1.25,.25);
    }
    return f;
  }
  for(const dir of [1,-1]){
    const f=pair(dir,290),[p]=f.links;assert.equal(p.dir,-dir);
    assert.equal(f.support(p.x,0,720),null);
    f.tick(p.born+p.duration*.47,.01);
    assert.equal(f.support(p.x+dir*80,0,720).id,p.id);
    assert.equal(f.support(p.x-dir*80,0,720),null);
    f.tick(p.born+p.duration+.01,.01);
    for(let x=p.x-p.r;x<p.x+p.r;x+=3)assert(f.support(x,0,720));
    assert.equal(pair(dir,420).links.length,0);
    assert.equal(pair(dir,290,170).links.length,0);
  }
});

test('Only Splash makes water on dry land. Only Blaze turns the puddle into mist',()=>{
  const m=play('free'),point={x:412,y:m.layout.bank};
  for(const id of ['gold','ice','bubble','luck','fire']){
    m.tap(id);assert.equal(m.aim(point),null);
  }
  m.tap('water');m.press('cast',point);m.release('cast');m.wait(.55);
  const [p]=m.field.patches;assert.equal(p.type,'wet');
  m.tap('gold');assert.equal(m.aim(point),null);
  m.tap('fire');m.tap('cast');m.wait(.84);
  assert.equal(p.type,'mist');assert(p.y<m.layout.bank-95);
});

test('Lucky needs landings for height. Pip can catch a falling jump without touching ground',()=>{
  const m=play('free');
  m.tap('luck');
  let v=0;
  for(let i=1;i<=5;i++){
    m.tap('jump');assert.equal(m.s.chain,i);assert(m.s.vy<v);v=m.s.vy;
    m.until(()=>m.s.vy>160);
    if(i<5)m.until(()=>m.s.floor==='west');
  }
  m.tap('jump');assert(m.s.vy>0);
  m.tap('bubble');m.press('power');assert(m.s.vy< -700);
  m.until(()=>m.s.floating);m.wait(.25);
  assert(m.s.vy<=122);assert.equal(m.s.floor,null);
});

function frostTakeoff(surface,timing=1.10){
  const m=surface==='mist'?firstCloud('ice'):play(surface==='wave'?'free':'ice');
  if(surface==='mist'){
    m.wait(timing);m.tap('jump');
    assert.equal(m.s.skateCarry,1);
  }else if(surface==='wave'){
    m.tap('water');m.press('cast',{x:890,y:715});m.release('cast');
    m.tap('ice');m.tap('cast');m.wait(1.2);m.press('right');m.until(()=>m.s.launched);
  }else m.skate();
  return m;
}

function atFrostApex(surface){
  const m=frostTakeoff(surface);
  m.until(()=>m.s.vy>=0);
  assert(m.s.vx>700);
  return m;
}

test('Pip keeps Frost’s exact handoff velocity through the whole flight without a direction key',()=>{
  for(const surface of ['mist','wave','guided']){
    let reference;
    for(const releaseAt of ['takeoff','apex','bubble','never']){
      const m=frostTakeoff(surface),{s}=m;
      if(releaseAt==='takeoff')m.release('right');
      m.until(()=>s.vy>=0);
      if(releaseAt==='apex')m.release('right');
      m.wait(.075);
      const vx=s.vx;
      assert(vx>725);
      reference??=vx;
      assert.equal(vx,reference);
      m.tap(surface==='guided'?'swap':'bubble');
      m.wait(.05);m.press('power');
      if(releaseAt==='bubble')m.release('right');
      const x=s.x;
      m.wait(1.1);
      assert(s.floating);assert.equal(s.vx,vx,surface+' '+releaseAt);
      assert(Math.abs(s.x-x-1.1*vx)<.001);
      m.until(()=>s.x>m.layout.east);
      m.release('power');
      m.wait(.12);assert(!s.floating);assert.equal(s.vx,vx);
      m.until(()=>s.floor);
      assert.equal(s.floor,'east');assert.equal(s.skateCarry,0);assert.equal(s.fails,0);
      m.release('right');m.wait(.38);assert.equal(s.vx,0);
    }
  }
});

test('Pip inherits a shorter skate run too. Tapping back trims speed and holding it reverses',()=>{
  const m=frostTakeoff('mist',.93),{s}=m;
  m.release('right');m.until(()=>s.vy>=0);
  const speed=s.vx;assert(speed>500&&speed<780);
  m.tap('bubble');m.press('power');m.wait(.55);
  assert.equal(s.vx,speed);
  m.press('left');m.wait(1/120);assert(s.vx<speed-10);
  m.wait(.18);m.release('left');const reduced=s.vx;
  assert(reduced>0&&reduced<speed-250);
  m.wait(.42);assert.equal(s.vx,reduced);
  m.press('left');m.wait(.55);assert(s.vx<0);assert.equal(s.skateCarry,0);
});

test('A leftward Frost jump carries into the bubble with no keys held except Float',()=>{
  const m=firstCloud('ice');
  m.wait(1.06);m.release('right');m.wait(.53);
  m.press('left');m.wait(.42);m.tap('jump');
  m.release('left');m.wait(.12);
  const vx=m.s.vx;assert(vx< -500);
  m.tap('bubble');m.press('power');
  m.wait(.64);assert(m.s.floating);assert.equal(m.s.vx,vx);
  m.press('right');m.wait(.25);assert(m.s.vx>vx+300);
});

test('Holding both directions brakes an inherited glide without reversing it',()=>{
  const m=atFrostApex('mist'),{s}=m;
  m.tap('bubble');m.press('power');
  const speed=s.vx;
  m.press('left');m.wait(.11);
  assert(s.vx>0&&s.vx<speed);
  m.wait(.52);
  assert(s.floating);assert.equal(s.vx,0);assert.equal(s.skateCarry,0);
  m.release('left');m.release('right');m.wait(.16);
  assert.equal(s.vx,0);
  m.press('left');m.wait(.2);assert(s.vx<0);
});

test('A regular Pip jump still stops in the air and a retry forgets all ice momentum',()=>{
  const m=atFrostApex('wave');m.release('right');m.tap('bubble');m.press('power');
  m.retry();assert.equal(m.s.vx,0);assert.equal(m.s.skateCarry,0);
  m.press('right');m.tap('jump');m.wait(.35);m.press('power');
  m.release('right');m.wait(.62);assert(m.s.floating);assert.equal(m.s.vx,0);
});

test('A held power transfers to Pip from a running ice jump and cannot double bounce',()=>{
  const m=atFrostApex('mist');
  m.press('power');m.tap('bubble');
  assert(m.s.burst);assert(m.s.vy< -700);
  m.tap('ice');m.tap('bubble');m.wait(.5);
  assert(m.s.floating);
  assert.equal(m.events.filter(k=>k==='bubble').length,1);
  m.retry();assert.equal(m.s.skateCarry,0);assert(!m.s.floating);
});
