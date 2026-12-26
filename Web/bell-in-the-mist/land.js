// The whole trail, from the dry river to the first snow. Ledges never move.
// Stones float, roots bend, and both can carry her. Every number is in feet-up
// world units, with y pointing down and Lorelei about 145 units tall.
(function(G){
  'use strict';
  const {PI,sin,max}=Math;
  const NOTCH=105,LOW=760;
  const at=h=>LOW-h*NOTCH;
  function createValley(visit=false){
    const ledge=(id,type,x,end,y,area,more)=>({id,kind:'ledge',type,x,end,w:end-x,mx:(x+end)/2,y,area,...more});
    const land=[
      // 1. The Dry River
      ledge('home','grass',0,1180,660,'The Dry River'),
      ledge('bank1','stone',1290,1760,560,'The Dry River'),
      ledge('hollow','moss',1690,2390,800,'The Dry River'),
      ledge('cobble','moss',1800,1950,686),
      ledge('perch1','grass',1930,2130,376),
      ledge('bank2','grass',2310,3060,560,'The Dry River'),
      ledge('bridge','timber',3170,4180,640,'The Dry River'),
      // 2. Breaking Point
      ledge('reach','grass',5720,6190,560,'Breaking Point'),
      ledge('up','stone',7130,7500,300,'Breaking Point'),
      ledge('low','moss',7130,7500,780,'Breaking Point'),
      ledge('step1','moss',7590,7740,655),
      ledge('perch2','grass',7595,7725,420),
      ledge('brink','grass',7830,8230,540,'Breaking Point'),
      // 3. Pebble's garden
      ledge('rock','grass',9430,9900,600,'Pebble’s Garden'),
      ledge('perch','stone',10355,10505,575),
      // 4. The Root Road. High, middle and a green path down in the cloud.
      ledge('gate','grass',11230,11720,520,'The Root Road'),
      ledge('r0','stone',12190,12560,300,'The Root Road'),
      ledge('n1','stone',13220,13420,250),
      ledge('sky1','grass',13830,14070,-80,'The Root Road'),
      ledge('n2','grass',14100,14300,300),
      ledge('n3','stone',14890,15080,220),
      ledge('n4','grass',15810,16080,300,'The Root Road'),
      ledge('m0','grass',12650,12900,560),
      ledge('m1','timber',13410,13760,600,'The Root Road'),
      ledge('m2','grass',13880,14160,540),
      ledge('m3','grass',14790,15120,590,'The Root Road'),
      ledge('m4','timber',15240,15700,540,'The Root Road'),
      ledge('m5','grass',15830,16150,540),
      ledge('g1','moss',13060,13420,850,'The Root Road'),
      ledge('g2','moss',13530,13800,805),
      ledge('g3','moss',13920,14230,855,'The Root Road'),
      ledge('g4','moss',14350,14760,850,'The Root Road'),
      ledge('g5','moss',14880,15140,800),
      ledge('step2','moss',15180,15330,672),
      ledge('camp','grass',16230,16700,560,'The Balance Trees'),
      // 5. The Balance Trees
      ledge('bal','grass',16820,17300,at(2),'The Balance Trees'),
      ledge('anvil','stone',18065,18305,at(4)),
      ledge('top','grass',19090,19560,at(5),'The Balance Trees'),
      // 6. The stair to the bell
      ledge('v2','stone',20290,20520,420,'The Sky Bell'),
      ledge('g6','moss',20020,20400,860,'The Sky Bell'),
      ledge('step3','moss',20500,20650,745),
      ledge('step4','grass',20720,20860,640),
      ledge('v3','grass',20650,20890,525),
      ledge('foot','grass',21010,21420,at(1),'The Sky Bell'),
      ledge('crag','stone',22835,23420,at(5),'The Sky Bell'),
      // 7. Where the flight comes down
      ledge('snow','snow',37200,38240,520,'First Snow'),
      // The return visit. Three gardens that only open with another dragon.
      ledge('seed1','vine',2560,2720,300,null,{when:'wind'}),
      ledge('seed2','vine',2790,2950,130,null,{when:'wind'}),
      ledge('seed3','vine',2540,2700,-40,null,{when:'wind'}),
      ledge('loft','moss',2800,3260,-210,'Seedling Loft',{when:'wind'}),
      ledge('ice1','ice',16420,16560,405,null,{when:'falls',grip:true}),
      ledge('ice2','ice',16610,16750,255,null,{when:'falls',grip:true}),
      ledge('ice3','ice',16400,16540,105,null,{when:'falls',grip:true}),
      ledge('pears','moss',16600,17060,-60,'Pear Garden',{when:'falls'}),
      ledge('pearl','moss',20880,21330,0,'Pearl Garden',{when:'tide'})
    ];
    // The river comes back later in the story, and the gardens with it.
    if(visit)for(const p of land)p.type={grass:'moss',timber:'wood',stone:'rock'}[p.type]||p.type;
    // Loose stones. `rest` is where they float, `low` is where Pebble holds them.
    const stone=(id,x,w,y,art,more)=>({id,kind:'stone',type:'stone',x,w,end:x+w,mx:x+w/2,y,art,
      home:{x,y},v:0,dx:0,dy:0,phase:sin(x)*3,...more});
    const stones=[
      stone('s1',4300,380,620,0,{mode:'drift',tether:'bridge',go:{dx:560,dy:-64,T:7.4}}),
      stone('s2',6310,300,540,1,{mode:'loop',tether:'reach',go:{dx:70,ay:212,T:9.5}}),
      stone('s3',8350,340,560,0,{mode:'lost',tether:'brink',rest:{x:9086,y:600}}),
      stone('bed1',10025,230,440,1,{mode:'bed',bed:1}),
      stone('bed2',10100,260,690,1,{mode:'bed',bed:2}),
      stone('bed3',10525,230,470,1,{mode:'bed',bed:3}),
      stone('bed4',10585,230,720,1,{mode:'bed',bed:4}),
      stone('t1',11850,220,330,4,{mode:'heavy',low:545,visitY:415}),
      stone('t2',13500,200,-50,4,{mode:'heavy',low:165,visitY:60}),
      stone('A',17415,210,at(2),3,{mode:'pair',room:1,n:0,visitY:at(2)}),
      stone('B',17740,210,at(2),3,{mode:'pair',room:1,n:1,visitY:at(3)}),
      stone('D',18420,230,at(0),3,{mode:'pair',room:1,n:3,visitY:at(4)}),
      stone('E',18765,210,at(4),3,{mode:'pair',room:1,n:4,visitY:at(4)}),
      stone('P',21535,190,at(5),2,{mode:'pair',room:2,n:0,visitY:at(2)}),
      stone('Q',21840,190,at(6),2,{mode:'pair',room:2,n:1,visitY:at(3)}),
      stone('S',22145,190,at(1),2,{mode:'pair',room:2,n:2,visitY:at(4)})
    ];
    // An end of a root either sits still or rides a stone.
    const on=(id,u,dx=0,dy=4)=>({on:id,u,dx,dy});
    const root=(id,a,b,more)=>({id,kind:'root',type:'root',a,b,sag:44,wave:0,load:0,lv:0,lx:.5,grown:null,
      x:0,end:0,w:0,mx:0,y:0,ya:0,yb:0,...more});
    // A star wakes `bud`. Dry spans carry her once and break behind her.
    const roots=[
      root('first',[1742,564],[2328,564],{bud:[1690,560],key:'first',spring:true,sag:54}),
      root('hold1',on('s1',1,-14),[5738,564],{bud:[5762,560],key:'hold1',grips:'s1',reach:640,sag:46,spring:true}),
      root('high2',on('s2',1,-14),[7146,304],{bud:[7168,300],key:'high2',grips:'s2',reach:560,rise:150,sag:34}),
      root('low2',on('s2',1,-14),[7146,784],{bud:[7168,780],key:'low2',grips:'s2',reach:560,rise:150,sag:34}),
      root('back',[8214,544],on('s3',0,14),{bud:'s3',budAt:34,key:'back',sag:120,spring:true,need:'garden'}),
      root('out',on('bed3',1,-14),[11246,524],{key:'out',sag:46,spring:true}),
      root('h1',[12546,304],[13236,254],{dry:5,sag:78}),
      root('h2',[13406,254],[14116,304],{dry:5,sag:34,wave:36}),
      root('road1',[14286,304],[14906,224],{bud:[14240,300],key:'road1',spring:true,sag:72}),
      root('h4',[15066,224],[15826,304],{dry:6,sag:104}),
      root('d1',[12886,564],[13426,604],{dry:4,sag:52}),
      root('d2',[14146,544],[14806,594],{dry:5,sag:30,wave:-34}),
      root('v1',[19546,239],[20306,424],{dry:6,sag:58}),
      root('w0',[21406,at(1)+4],on('P',0,14),{key:'w0',room:2,n:-1,sag:14}),
      root('w1',on('P',1,-14),on('Q',0,14),{key:'w1',room:2,n:0,sag:14}),
      root('w3',on('S',1,-14),[22851,at(5)+4],{key:'w3',room:2,n:2,sag:52,spring:true})
    ];
    const solid=[...land,...stones,...roots];
    const byId=Object.fromEntries(solid.map(p=>[p.id,p]));

    const stars=[],gems=[],ribbons=[];
    const star=(home,x,y)=>stars.push({home,x,y});
    const row=(home,a,b,n,lift=96)=>{
      for(let i=0;i<n;i++)star(home,a+(b-a)*(n>1?i/(n-1):0),byId[home].y-lift);
    };
    const hop=(home,a,b,y0,y1,n,rise=120)=>{
      for(let i=0;i<n;i++){
        const u=(i+.5)/n;star(home,a+(b-a)*u,y0+(y1-y0)*u-88-rise*4*u*(1-u));
      }
    };
    const along=(id,n,lift=84)=>{
      const r=byId[id],[xa,ya]=r.a,[xb,yb]=r.b;
      for(let i=0;i<n;i++){
        const u=(i+.6)/(n+.2);
        star(id,xa+(xb-xa)*u,ya+(yb-ya)*u+r.sag*4*u*(1-u)+r.wave*sin(2*PI*u)-lift);
      }
    };
    row('home',520,860,3);hop('home',1130,1330,660,560,3);
    along('first',4,96);row('bank2',2640,2940,3);row('bridge',3300,3520,2);row('bridge',3820,4060,2);
    row('reach',5850,6090,3);row('up',7230,7420,2);row('low',7230,7420,2);row('brink',7930,8130,2);
    row('rock',9520,9760,3);
    row('gate',11330,11610,3);hop('r0',12080,12220,330,300,2,60);
    along('h1',5);along('h2',5);along('road1',4,170);along('h4',6);
    along('d1',4);along('d2',5);row('m1',13500,13690,2);row('m4',15330,15610,3);
    row('g1',13150,13330,2);row('g3',14000,14160,2);row('g4',14450,14670,2);row('g5',14960,15080,2);
    row('sky1',13890,14010,2);
    row('bal',16930,17190,3);row('anvil',18130,18240,2);row('top',19180,19480,3);
    along('v1',5);row('v2',20350,20460,2);row('foot',21090,21330,3);
    const gem=(home,dx,lift=110)=>gems.push({home,x:byId[home].x+dx,y:byId[home].y-lift});
    gem('hollow',470);gem('perch1',100);gem('up',185,250);gem('low',300);gem('bed4',115);
    gem('n1',100,300);gem('sky1',120);gem('g2',135);gem('g4',205);gem('n4',150,250);
    gem('D',115,130);gem('g6',150);
    // The sky road. Lanes of stars bend around drifting rock.
    const air=[],F=G.flight;
    for(let i=0;i<13;i++){
      const x=F.from+1000+i*930+120*sin(i*2.7),mid=380+175*sin(i*1.27+.4);
      if(i===7)continue;                       // the feather has this stretch
      for(let j=0;j<4;j++)star('sky',x+j*105,mid+74*sin((j/3)*PI*(i%2?1:-1)));
      if(i%2&&i<12)air.push({x:x+500,y:max(150,mid+(i%4===1?-215:200)),r:74+16*(i%3),art:[4,1,5,2][i%4],phase:i*1.7});
    }
    gems.push({home:'sky',x:F.from+4180,y:118},{home:'sky',x:F.from+8420,y:560},{home:'sky',x:F.from+11050,y:130});
    byId.sky={id:'sky',kind:'air',x:F.from,end:F.to,y:660,mx:(F.from+F.to)/2,w:F.to-F.from};

    ribbons.push({key:'wind',home:'loft',x:3030,y:-320},{key:'falls',home:'pears',x:16830,y:-170},{key:'tide',home:'pearl',x:21105,y:-110});

    const foe=(kind,x,home,patrol=0,phase=0)=>({kind,x,ground:byId[home].y,patrol,phase,home});
    const foes=[
      foe('bat',3660,'bridge',170,.4),
      foe('bat',6010,'reach',90,2.1),
      foe('bramble',13590,'m1',62,1),
      foe('owl',14010,'m2',118,0),
      foe('bramble',14560,'g4',90,2.4),
      foe('owl',14960,'m3',130,1.4),
      foe('bat',15470,'m4',150,3),
      foe('bat',15990,'n4',62,.9),
      foe('bramble',20310,'g6',44,1.8),
      foe('owl',20400,'v2',88,.7),
      ...[2320,4900,6050,9000,10350].map((d,i)=>({kind:i%2?'owl':'bat',x:F.from+d,ground:[420,560,330,520,380][i],
        patrol:i%2?0:70,phase:i*1.9,home:'sky',air:true}))
    ];
    return {land,stones,roots,solid,byId,stars,gems,ribbons,foes,air,grove:[]};
  }
  const flight={from:23300,to:37180,feather:23300+7540};
  const doors=[
    {key:'wind',kind:'luck',x:2460,y:560,spot:'bank2',top:'loft',line:'loft',hint:'This pinwheel needs Lucky’s wind.'},
    {key:'falls',kind:'ice',x:16480,y:560,spot:'camp',top:'pears',line:'dew',hint:'Frost could freeze this waterfall.'},
    {key:'tide',kind:'water',x:21105,y:at(1),spot:'foot',top:'pearl',line:'pond',hint:'Splash could lift this pond.'}
  ];
  const area=w=>{
    const {x}=w.s;
    if(w.s.fly)return 'The Flight North';
    return x<4240?'The Dry River':x<8900?'Breaking Point':x<11100?'Pebble’s Garden':x<16160?'The Root Road':
      x<19700?'The Balance Trees':x<24000?'The Sky Bell':'First Snow';
  };
  Object.assign(G,{W:38360,NOTCH,at,createValley,flight,doors,placeAt:area});
})(globalThis.Garden ||= {});
