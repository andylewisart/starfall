// Snowbell Peak. A dry mill, a threatened cottage and an ice dam share one river.
// The two routes through the woods rejoin before the village.
(function(G){
  'use strict';
  const places=[
    [0,'Millstone Meadow'],[1650,'Swallow Leap'],[2700,'The Dry River'],[4600,'Millrace'],
    [6200,'The Turning Wheel'],[7650,'Lantern Wood'],[10450,'Pine Arch'],[11650,'Below the Dam'],
    [13100,'Two Rivers'],[14700,'Snowbell Village'],[16300,'Snowpass'],[18400,'The Ice Wall'],
    [19950,'The Spillway'],[21550,'Frost’s Hollow'],[23280,'The High Falls'],[24800,'Blue Run'],
    [27300,'The Aurora Mile'],[32500,'First Light']
  ];
  const doors=[
    {key:'wind',kind:'luck',name:'Swallow Loft',spot:'perch',x:2130,y:305,top:'loft',hint:'Turn the pinwheel with wind.',line:'sky'},
    {key:'falls',kind:'ice',name:'The Glass Orchard',spot:'brook',x:9540,y:641,top:'orchard',hint:'Turn the waterfall to ice.',line:'bough'},
    {key:'tide',kind:'water',name:'Cloud Lake',spot:'pool',x:15380,y:555,top:'rain',hint:'Lift the dolphin’s spring.',line:'lake'}
  ];
  const stairs={key:'stairs',x:23785,y:663,kind:'ice',hint:'Frost can freeze the waterfall. Use his wand.'};
  const stops=[
    ['hill',194,'Millstone Meadow','wings'],['perch',1900,'Swallow Leap','bell'],
    ['brook',9010,'Lantern Wood','flake'],['pool',15300,'Snowbell','dolphin'],
    ['cradle',18820,'The Ice Wall','mount'],['basin',23475,'High Falls','flake'],
    ['welcome',27490,'Aurora Mile','plume'],['peak',32710,'First Light','bell']
  ];

  function createValley(){
    const land=[],byId={},stars=[],gems=[],foes=[],grove=[],ribbons=[];
    function add(id,x,y,w,type='grass',when='',area=''){
      if(byId[id])throw Error('Duplicate ledge '+id);
      const grip=type==='ice'&&w<500;
      const p={id,x,y,w,type,when,area,grip,end:x+w,mx:x+w/2};
      land.push(p);byId[id]=p;return p;
    }
    // The high bank needs Pip. Dropping down the first gap gives a low retry ledge.
    add('hill',-80,660,1630);
    add('perch',1660,305,654);
    add('low',1630,835,611,'timber');
    add('trail',3030,612,641);
    add('lip',3810,470,430,'timber');
    add('seed',4320,660,280);
    add('loom',4600,660,1600,'stone');
    add('bridge',6200,660,1150,'timber','p0');
    add('petals',7350,660,554);
    add('roof',8050,440,598,'timber');
    add('brook',8820,641,1160);
    add('outcrop',10160,500,450);
    add('arch',10760,359,782,'timber');
    add('den',7800,950,598,'stone','','Echo Grotto');
    add('hollow',8530,1050,1030,'stone','','Echo Grotto');
    add('cove',9690,932,480,'stone','','Echo Grotto');
    add('steps',10300,810,402,'vine','','Echo Grotto');
    add('eaves',10840,690,535,'vine','','Echo Grotto');
    add('nest',11450,52,450,'grass','','Owl’s Ladder');
    add('bells',11680,587,616);
    add('cabin',12450,660,650,'snow');
    add('thread',13100,660,1600,'stone');
    add('lakeway',14700,660,384,'timber','p1');
    add('pool',15084,555,770,'snow','p1');
    add('pass',15980,414,505,'snow','p1');
    add('climb',16660,248,447,'snow','p1');
    add('crest',17300,98,600,'snow','p1');
    add('aerie',17870,-245,378,'vault','p1','Above the Clouds');
    add('bowl',18070,332,372,'vault','p1');
    add('cradle',18560,660,1390,'snow','p1');
    add('bell',19950,660,1600,'vault','p1');
    add('spill',21550,660,1080,'vault','p2');
    add('basin',22760,663,1336,'snow','p2');
    // All descendents of this cascade are off until the ice has physically formed.
    add('rise1',23585,519,240,'ice','stairs');
    add('rise2',23855,381,240,'ice','stairs');
    add('rise3',23565,237,240,'ice','stairs');
    add('rise4',23835,98,302,'ice','stairs');
    add('runway',24137,98,1170,'ice','stairs');
    add('skate',25754,141,1246,'ice','stairs');
    add('catch',25302,492,610,'snow','stairs','Snowdrift');
    add('retry',25020,316,352,'ice','stairs','Snowdrift');
    add('lip2',25820,335,286,'ice','stairs','Snowdrift');
    add('tip',26560,-221,349,'vault','stairs','Starlight Rim');
    add('welcome',27130,520,1080,'snow','stairs');
    for(let i=0;i<5;i++)add('mile'+i,28210+i*874,520,874,'ice','stairs');
    for(let i=0;i<8;i++)add('ridge'+i,27970+i*564,[199,54,201,-12,123,-23,117,193][i],310,'snow','stairs','The Aurora Path');
    add('peak',32580,520,2080,'snow','stairs');

    // Returning with later friends opens three entirely optional shrines.
    function side(k,id,x,y,w,type){
      const d=doors[k];add(id,x,y,w,type,d.key,d.name);
    }
    side(0,'wind1',2390,118,280,'vine');
    side(0,'wind2',2690,-112,274,'vine');
    side(0,'wind3',2290,-371,285,'vine');
    side(0,'loft',1660,-610,539,'grass');
    side(1,'ice1',9190,496,221,'ice');
    side(1,'ice2',9470,362,224,'ice');
    side(1,'ice3',9210,227,241,'ice');
    side(1,'ice4',9490,92,241,'ice');
    side(1,'ice5',9170,-35,247,'ice');
    side(1,'orchard',8520,-154,533,'grass');
    side(2,'spray1',15305,261,252,'vine');
    side(2,'spray2',15650,-33,253,'vine');
    side(2,'spray3',16045,-318,274,'vine');
    side(2,'rain',16450,-581,535,'snow');
    for(const d of doors){
      const p=byId[d.top];ribbons.push({x:p.mx,y:p.y-102,key:d.key,home:p.id});
    }

    const rare=new Set(['low','hollow','nest','aerie','tip','catch','ridge3','ridge6']);
    for(const p of land){
      if(rare.has(p.id)){gems.push({x:p.mx,y:p.y-81,home:p.id});continue;}
      if(['loom','thread','bell','peak','cradle','cabin','basin','rise4','retry','lip2'].includes(p.id)||doors.some(d=>d.key===p.when))continue;
      const count=p.w>950?4:p.w>610?2:1;
      for(let i=0;i<count;i++){
        const x=p.x+70+(p.w-140)*(i+.5)/count;
        if(p.id==='trail'&&i===0)continue;
        if(p.id==='welcome'&&i===0){stars.push({x:27460,y:p.y-77,home:p.id});continue;}
        if(Math.abs(x-27680)<145||Math.abs(x-838)<215)continue;
        stars.push({x,y:p.y-77,home:p.id});
      }
    }
    for(const [home,x,y] of [['hill',1346,466],['hill',1501,289],['perch',1672,211],
      ['perch',2440,-156],['perch',2624,-62],['perch',2808,28],['perch',2992,122],
      ['runway',25447,-127],['runway',25633,-130],['runway',25820,-9]]){
      stars.push({home,x,y});
    }
    const guard=(x,kind,id,patrol=65)=>foes.push({x,ground:byId[id].y,kind,patrol,phase:foes.length*2.39});
    guard(3510,'bramble','trail');guard(7020,'owl','bridge',101);guard(8430,'bat','roof');
    guard(9085,'bramble','hollow',93);guard(10345,'bat','outcrop',51);
    guard(11140,'owl','arch',80);guard(16183,'bat','pass');guard(17612,'owl','crest');
    for(let i=0;i<14;i++)guard(28385+i*302,['bramble','bat','owl','bat','bramble'][i%5],'mile0',51);
    for(const [id,dx,k,sign] of [['hill',129,.43,1],['hill',1350,.29,-1],['perch',125,.31,1],
      ['trail',540,.28,-1],['petals',118,.38,1],['brook',140,.37,1],['den',91,.19,-1],
      ['arch',190,.29,1],['bells',155,.25,-1],['loft',151,.32,1],['orchard',373,.23,-1]]){
      const p=byId[id];
      grove.push({p,x:p.x+dx,y:p.y,k,sign,keepsakes:G.keepsakes.map(a=>({...a,rang:-10}))});
    }
    return {land,byId,stars,gems,ribbons,foes,grove};
  }
  function placeAt({s}){
    if(s.floor?.area)return s.floor.area;
    if(s.y>757&&s.x>=7750&&s.x<11360)return 'Echo Grotto';
    for(let i=places.length-1;i>=0;i--)if(s.x>=places[i][0])return places[i][1];
    return places[0][1];
  }

  function chapter({w,open,speak,toast,atHome,emit}){
    const {s,puzzles,byId}=w;
    const {team}=s;
    function cue(key,condition,...words){
      if(!condition||s.saw[key])return;
      s.saw[key]=true;s.flags[key]=s.t;speak(...words);
    }
    function unlock(){
      if(!team.includes('ice'))team.push('ice');
      s.kind='ice';s.partner='bubble';s.swap=s.t;
    }
    return {
      load(kept){
        s.boots=s.pip=true;
        if(s.visit){open('stairs',true);return;}
        s.kind='bubble';
        if(puzzles[2].done){
          unlock();s.swap=-30;
          if(kept?.kind==='bubble'){s.kind='bubble';s.partner='ice';}
          if(kept?.open?.includes('stairs')||s.complete)open('stairs',true);
        }
      },
      start(){
        if(s.visit)speak('back');
        else if(s.x<1100)speak('mill','top');
      },
      story(){
        const {x,y}=s;
        cue('flake',x>884&&x<1750,'flake');
        cue('loft',s.floor?.id==='perch','loft');
        cue('wet',x>4210&&x<6200&&!puzzles[0].done,'start');
        cue('race',x>6850&&x<7460,'skip');
        cue('echo',x>7830&&x<10750&&y>744,'echo','joke','endjoke');
        cue('house',x>11890&&x<13220,'home');
        cue('pipe',x>13130&&x<14700&&!puzzles[1].done,'pipe');
        cue('ice',x>18190&&x<21550&&!puzzles[2].done,'ice','no','crack','promise','route');
        cue('climb',x>22760&&x<24100&&s.open.stairs==null,'climb');
        cue('skate',s.kind==='ice'&&s.floor?.type==='ice'&&x>24020&&Math.abs(s.vx)>468,'first');
        cue('boat',x>32110,'boat','wave','next');
      },
      solved(id){
        if(id===0)speak('wheel');
        if(id===1)speak('path');
        if(id===2){
          s.safe=3;unlock();speak('clear','letgo','free','fun','toes');
          emit('freed');
        }
      },
      recall(){
        const x=s.x;
        if(x>27300&&x<32580)atHome(byId.welcome,27460);
        else if(x>24500&&x<26550)atHome(byId.runway,24427);
        else if(x>7740&&x<11350&&s.y>750)atHome(byId.petals,7480);
        else if(x<3040&&s.y>715)atHome(byId.hill,1240);
        else atHome(byId[s.last],s.safeX);
      }
    };
  }

  function cue(w,step,coarse,speaking){
    const {s,held}=w,{x,y,kind,room:p}=s;
    if(p){
      if(!p.left||speaking)return '';
      const target=['valve','switch','valve or switch'][p.id];
      return coarse?'Tap a '+target:step('cast','Cast here')+'<em>or</em> click a '+target;
    }
    if(s.visit)return null;
    if(s.thunder>0)return step('right','Race the wind!');
    if(x<747)return coarse?'Tap ground to run · Tap higher to jump':step('right','Run')+step('jump','Jump');
    if(x<1730&&y>301||x<2700&&y>650)return step('power','Bounce')+step('right','Steer',held.has('right'));
    if(x>=1730&&x<3080&&y<660)return step('power','Hold to float',held.has('power'))+step('right','Steer',held.has('right'));
    if(x>7500&&x<8500&&y<750)return step('jump','Jump')+step('jump','Jump again');
    if(x>22680&&x<24160&&s.open.stairs==null){
      if(kind!=='ice')return step('swap','Frost')+step('cast','Freeze the falls');
      if(Math.abs(x-stairs.x)>414)return step(x<stairs.x?'right':'left','Reach the falls');
      return step('cast','Freeze the falls');
    }
    if(x>23300&&x<24180&&y>111&&s.open.stairs!=null)return step('jump','Jump up the ice steps');
    if(x>24120&&x<25930){
      if(y>262)return 'Try the low ledge or use Back to safety';
      return (kind!=='ice'?step('swap','Frost'):'')+step('right','Skate',held.has('right'))+step('jump','Jump at the edge');
    }
    if(x>27210&&x<27790&&s.thunder<=0)return step('right','Take the feather');
    if(w.aim()?.type==='foe'&&!speaking)return step('cast','Wand');
    return '';
  }
  const route={
    slug:'snowbell-peak',plume:27680,finish:33920,stops,tools:[stairs,...doors],
    chapter,cue,fallLimit:x=>x>=7630&&x<=11430?1370:x<3050?1150:997,
    tracks:{spring:.24,snow:.23,glacier:.20,dawn:.23},
    until:{mill:1700,top:2300,flake:3400,loft:3900,start:6200,link:6250,skip:8520,
      home:13700,pipe:14850,climb:24200,first:26800,plume:30300},
    waterSound(s){
      // The mill starts dry, then comes back to life on the walk home.
      // High Falls quiets from the bottom up, following the visible freeze.
      const near=(x,y,r,h=860)=>G.smooth(1-Math.hypot((s.x-x)/r,(s.y-y)/h));
      const fade=(key,span)=>s.open[key]==null?0:G.smooth((s.t-s.open[key])/span);
      const mill=fade('p0',1.25)*(.14*near(812,660,1450)+.116*near(6008,540,1120));
      const falls=near(9540,622,1470,992)*(.139-.11*fade('falls',.72));
      const pool=near(15380,550,825,670)*(.027+.051*fade('tide',.92));
      const river=near(20000,570,2190)*(.044+.102*fade('p2',1.17));
      const high=near(23785,507,1635,1080)*(.185-.171*fade('stairs',.74));
      return mill+falls+pool+river+high;
    },
    track(s){
      if(s.x>32110)return 'dawn';
      if(s.x>24090)return 'three-bubbles-up';
      if(s.x>17880)return 'glacier';
      if(s.x>11680)return 'snow';
      if(s.x>7070)return 'hollow';
      return 'spring';
    }
  };
  Object.assign(G,{route,places,doors,createValley,placeAt,W:34660});
})(globalThis.Garden ||= {});