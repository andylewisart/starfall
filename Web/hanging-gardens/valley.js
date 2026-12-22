// World units are the same for ledges, art, camera, gusts, respawns and map.
// Routes depend on the changed garden, even when a clever jump reaches a lip.
(function(G) {
  'use strict';
  const W=31520;
  const places=[
    [0,'Clover Hill'],[3300,'The Nursery'],[4700,'Rootsong'],[6280,'Petal Bridge'],
    [7900,'Orchid Falls'],[10200,'Swallow Ridge'],[11620,'Sun Thread'],
    [13220,'Sunbeam Walk'],[14810,'Raincatcher'],[16200,'Bellflower Rise'],
    [17960,'The Sky Bell'],[19720,'Bubble Bluff'],[22120,'Feather Mile'],[30420,'First Snow']
  ];
  const doors=[
    {key:'wind',kind:'luck',name:'Windseed Loft',spot:'perch',x:2130,y:567,top:'loft',hint:'The pinwheel needs a breeze.',line:'loft'},
    {key:'falls',kind:'ice',name:'The Glass Orchard',spot:'brook',x:9540,y:641,top:'orchard',hint:'A waterfall tumbles from the clouds.',line:'dew'},
    {key:'tide',kind:'water',name:'The Raincatchers',spot:'pool',x:15380,y:555,top:'rain',hint:'A stone dolphin guards a spring.',line:'pond'}
  ];
  // Sockets in the clean trunk, then the joints in each attached bough.
  const branches=[
    [250,168,-1,.91,.12,0,[]],[444,164,1,.92,-.14,0,[]],
    [342,268,1,1.04,.24,1,[[377,-140,.50],[431,-104,.32]]],
    [233,255,-1,.79,-.29,0,[[258,-70,.41],[318,-110,.31]]],
    [194,391,1,.73,.12,0,[[363,-113,.44]]],
    [215,135,1,.95,.04,1,[[271,-91,.44],[314,-117,.62]]],
    [421,174,-1,.83,.37,1,[[258,-110,.41],[340,-116,.51]]],
    [390,272,1,.82,-.31,0,[[373,-111,.38]]],
    [228,320,-1,.69,.08,1,[[299,-103,.54]]],
    [459,289,1,.69,.24,1,[[334,-132,.55],[285,-111,.69]]]
  ];
  const trees=[
    ['hill',124,.49,1],['hill',1420,.36,-1],['rook',696,.32,-1],
    ['seed',133,.38,1],['petals',589,.26,-1],['brook',140,.30,1],
    ['hollow',110,.25,1],['ledge',250,.23,1],['goldbank',138,.34,1],
    ['bells',425,.27,-1],['climb',112,.34,1],['launch',491,.27,-1],
    ['bluff',230,.27,1],['welcome',222,.31,1],['mile1',840,.38,-1],
    ['mile4',229,.32,1],['peak',1018,.36,-1],
    ['drift2',253,.245,-1],['kite2',133,.28,1]
  ];

  // Wind catches the three keepsakes in the order it reaches their branches.
  // The simulation and the painter use the same joints, including on mirrored trees.
  const keepsakes=[
    {bough:8,width:162,stem:75,art:'chime',light:'#ffadd5'},
    {bough:4,width:128,stem:45,art:'pear',light:'#aeebff'},
    {bough:9,width:118,stem:93,art:'drop',light:'#64fff8'}
  ];
  function branchPose(tree,i,breeze,t){
    const {x,y,k,sign}=tree,[u,h,d,a,r]=branches[i],q=sign*d;
    const lean=.058*breeze(x,y-380*k,.085),phase=x+i*2.176;
    const root=x+(u-325)*k*sign+(839-h)*k*lean;
    const joint=y+(h-839)*k+(u-325)*k*sign*lean;
    const tip=root+q*341*k*a;
    const f=breeze(tip,joint,.055+.021*(i%4));
    const sway=Math.sin(t*2+phase)*.018+Math.sin(3.51*t+i)*.014+.041*f*Math.sin(14*t+phase);
    const bend=(r+sway)*q+f*.37+lean;
    return {root,joint,q,tip,phase,bend};
  }
  function hangingPoint(tree,item,breeze,t){
    const i=item.bough,{root,joint,q,bend}=branchPose(tree,i,breeze,t);
    const k=tree.k*branches[i][3],dx=(i===4?275:248)*q,dy=-47;
    const x=root+(dx*Math.cos(bend)-dy*Math.sin(bend))*k;
    const y=joint+(dy*Math.cos(bend)+dx*Math.sin(bend))*k;
    const gust=breeze(x,y+(item.stem+item.width*.67)*tree.k,.16);
    const tilt=-.117*Math.sin(t*2.8+i)-.88*gust;
    const reach=tree.k*(item.stem+.68*item.width);
    return {x,y,gust,tilt,cx:x-Math.sin(tilt)*reach,cy:y+Math.cos(tilt)*reach};
  }
  function createValley(){
    const land=[], byId={}, stars=[], gems=[], ribbons=[], foes=[];
    function add(id,x,y,w,type='grass',when='',area='') {
      if (byId[id])throw Error('Duplicate ledge '+id);
      const p={id,x,y,w,end:x+w,mx:x+w/2,type,when,area};
      land.push(p);byId[id]=p;return p;
    }
    add('hill',-80,660,1680);
    add('perch',1740,567,570);
    add('rook',2440,620,820);
    add('seed',3400,660,1300);
    add('loom',4700,660,1580,'stone');
    add('trail',6280,660,900,'vine','p0');
    add('petals',7180,660,690);
    add('roof',8050,556,600,'timber');
    add('brook',8860,641,1090);
    add('steps',10120,550,460);
    add('arch',10750,625,720,'timber');
    add('thread',11620,660,1600,'stone');
    add('sunwalk',13220,660,930,'vine','p1');
    add('goldbank',14150,660,770);
    add('pool',15030,555,600,'stone');
    add('bells',15800,445,570);
    add('breeze',16535,565,535);
    add('climb',17200,630,760,'grass');
    add('bell',17960,660,1600,'stone');
    add('launch',19560,660,660,'grass','p2');
    add('bluff',20400,298,710);
    add('catch',21380,690,320,'vine','p2');
    add('catch2',21860,599,255,'vine','p2');
    add('welcome',22230,520,1120);
    for(let n=0;n<7;n++)add('mile'+n,23350+n*1000,520,1000,n%3===1?'grass':'timber');
    add('peak',30350,520,W-30350+80,'stone');
    // Return from the far side of the jump without requiring a perfect
    // backwards glide. These open only after landing beyond it.
    add('bluffstep',21140,510,200,'vine','glide');
    // The first side trail can be grown with a plain star wand.
    add('bud1',770,520,226,'vine','bud','Daisy Loft');
    add('bud2',1080,391,246,'vine','bud','Daisy Loft');
    add('bud3',1430,277,314,'grass','bud','Daisy Loft');
    // The gap under the timber span descends to a real, walkable grotto.
    add('down1',7710,819,506,'stone','','Hush Hollow');
    add('down2',8320,967,338,'stone','','Hush Hollow');
    add('hollow',8780,1085,782,'stone','','Hush Hollow');
    add('up1',9650,975,285,'stone','','Hush Hollow');
    add('up2',10000,835,345,'grass','','Hush Hollow');
    add('up3',10445,715,266,'grass','','Hush Hollow');
    // Two high roads reward the boots and the newly rescued dragon.
    add('larch',10000,326,233,'timber');
    add('ledge',10326,171,353,'grass');
    add('crown1',14170,410,250);
    add('crown2',14540,164,340,'stone');
    add('crown3',14985,49,304);
    add('crown4',15476,202,288);
    add('spire',16300,155,250,'stone');
    add('nest',16774,31,385,'grass','','Swallow’s Nest');
    add('aerie',17180,261,360);
    add('kite1',21080,-224,345,'grass','p2');
    add('kite2',21650,-553,523,'grass','p2','Kite Garden');
    // Slower, enemy-free route with a different view over Feather Mile.
    const ridge=[23920,24590,25320,26100,26900,27700,28550,29400,30060];
    ridge.forEach((x,i)=>add('drift'+i,x,[228,40,191,-18,130,-68,110,-109,169][i],360+(i%3)*38,'grass','p2','Swallow Sky'));
    function side(key,id,x,y,w,type){
      add(id,x,y,w,type,key,doors.find(d=>d.key===key).name);
    }
    side('wind','wind1',2365,315,270,'vine');
    side('wind','wind2',2700,56,270,'vine');
    side('wind','wind3',2330,-198,246,'vine');
    side('wind','loft',1710,-451,516,'grass');
    side('falls','ice1',9220,496,221,'ice');
    side('falls','ice2',9490,360,224,'ice');
    side('falls','ice3',9210,230,216,'ice');
    add('spring',9428,94,224,'spring');
    side('falls','ice5',9150,-20,228,'ice');
    side('falls','orchard',8470,-144,565,'grass');
    side('tide','spray1',15305,260,252,'vine');
    side('tide','spray2',15650,-39,253,'vine');
    side('tide','spray3',16045,-318,274,'vine');
    side('tide','rain',16350,-568,535,'stone');
    for(const d of doors){
      const p=byId[d.top];ribbons.push({x:p.mx,y:p.y-102,key:d.key,home:p.id});
    }
    // Keep the first-visit collection independent of future companions.
    function star(id,dx=0,h=80){
      const base=byId[id];
      stars.push({x:base.mx+dx,y:base.y-h,home:id});
    }
    function gem(id,dx=0,h=97) {
      const base=byId[id];
      gems.push({x:base.mx+dx,y:base.y-h,home:id});
    }
    for (const p of land){
      if(['seed','loom','bell','thread','bluffstep','peak','spring'].includes(p.id)
        || doors.some(d=>d.key===p.when))continue;
      const count=p.id==='hill'?5:p.w>=850?4:p.w>550?2:1;
      if(['bud3','hollow','ledge','crown3','nest','kite2','drift3','drift7'].includes(p.id))continue;
      for(let j=0;j<count;j++){
        const u=(j+.5)/count;
        star(p.id,p.id==='hill'?[370,568,764,1103,1304][j]-p.mx:(u-.5)*(p.w-96),76);
      }
    }
    // Arc of stars makes the glide lovely even if you take the low road.
    for(let j=0;j<5;j++)stars.push({x:21508+j*161,y:-78+j*81,home:'bluff'});
    for(const id of ['bud3','hollow','ledge','crown3','nest','kite2','drift3','drift7'])gem(id);
    function foe(x,ground,kind,patrol=62){
      foes.push({x,ground,kind,patrol,phase:foes.length*2.39});
    }
    foe(2850,620,'bat',102);
    foe(7590,660,'owl',54);
    foe(9280,641,'bramble',74);
    foe(11055,625,'bat',87);
    foe(14695,660,'owl',81);
    foe(16120,445,'bat',55);
    foe(17590,630,'bramble',72);
    for(let i=0;i<20;i++)foe(23530+i*339,520,['bat','bramble','owl','bramble','bat'][i%5],51);
    const grove=trees.map(([id,dx,k,sign])=>{
      const p=byId[id];
      return {p,x:p.x+dx,y:p.y,k,sign,keepsakes:keepsakes.map(item=>({...item,rang:-10}))};
    });
    return {land,byId,stars,gems,ribbons,foes,grove};
  }
  function placeAt(world){
    const {s}=world;
    if(s.y>754&&s.x>=7470&&s.x<10810)return 'Hush Hollow';
    if(s.floor?.area)return s.floor.area;
    for(let i=places.length-1;i>=0;i--)if(s.x>=places[i][0])return places[i][1];
    return places[0][1];
  }
  Object.assign(G,{W,places,doors,createValley,placeAt,keepsakes,branches,branchPose,hangingPoint});
})(globalThis.Garden ||= {});
