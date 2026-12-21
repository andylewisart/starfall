// Each puzzle is part of the path. Its columns use the very same coordinates
// as wand targeting, assisted aiming, light tracing and the touch surface.
(function(G) {
  'use strict';
  const {sin,cos,PI,hypot,atan2,max,min,abs,exp}=Math;
  const {clamp,smooth,glow,vivid,contact,rand}=G;
  const mirrorAngle=[PI/4,0,PI/2];
  function pebbleFace(key,t,mouth,happy){
    if(sin(t*2.44)>.991||sin(t*1.76+3)>.994)return 'pebble5';
    if(happy)return mouth>.18?'pebble4':'pebble3';
    return mouth<.16?'pebble0':mouth>.51&&cos(t*11)>.52?'pebble2':'pebble1';
  }
  function sunThread(c,x1,y1,x2,y2,t,intensity=1){
    if(intensity<=0)return;
    const length=hypot(x2-x1,y2-y1);
    if(length<.1)return;
    c.save();c.translate(x1,y1);c.rotate(atan2(y2-y1,x2-x1));
    c.globalAlpha*=intensity;
    const light=c.createLinearGradient(0,-32,0,32);
    for(const [offset,color] of [[0,'#ffaf4500'],[.25,'#ff97322d'],[.411,'#ff922995'],[.455,'#ffdb6c'],
      [.481,'#fffdd9'],[.51,'#ffffff'],[.56,'#ffeca3'],[.591,'#ffc751be'],[.69,'#ff832944'],[1,'#ffb72f00']]){
      light.addColorStop(offset,color);
    }
    c.fillStyle=light;c.fillRect(0,-32,length,64);
    c.globalCompositeOperation='screen';
    for(let i=0;i<5;i++){
      const u=(t*1.25+.215*i)%1;
      pool(c,u*length,3*sin(u*PI*3+i),18,8,'#fffecb',sin(u*PI));
      if(i%2)pool(c,u*length,14*sin(4*u*PI+12*i),5,4,'#ffc544',.95);
    }
    c.restore();
  }
  function makeTableau(c,art,w,images){
    const {s}=w,{owl}=makeNight(c,images);
    const stamp=(...args)=>art.stamp(c,cam,...args);
    let t,cam,v,line,focus,stepsAt=null;
    function post(x,h,width=91){
      contact(c,cam,x,660,width*.63);
      stamp('pillar',x,660,h*.306);
    }
    function roost(x,width){
      contact(c,cam,x,660,width*.58);
      stamp('roost',x,660,width);
      return 660-width*1.882;
    }
    function gardenRoots(x,y,a,k=1){
      const q=smooth(a/.84)*k,u=q*138,sw=.073*sin(t+x);
      if(q===0)return;
      for(const d of [-1,1]){
        stamp('vine',x+.36*u*d,y-31*q,u,sw,d);
        glow(c,x+d*u*.53,y-37*q,101,43,'#ffd860',q*.37);
      }
      stamp('flower',x,y-2,116*q,sw+.54*w.breeze(x,y-80,.115));
    }
    // The six seedlings come back in the same spots where Pebble held them.
    // Petals and butterflies inherit the tip of a stem, even in a gust.
    function bloom(x,i,age){
      const grow=smooth(age/.89),open=smooth((age-.24)/.63);
      const flip=i%2?1:-1;
      const size=[77,102,69,88,79,106][i]*grow;
      const width=[66,77,58,75,63,81][i]*open;
      const curl=sin(1.85*t+x)*.067+.013*cos(3.71*t+i);
      const air=w.breeze(x,598,.072);
      const angle=.18*sin(x*42.17)+curl+.59*air;
      const h=size*.932,u=x+h*sin(angle),y=660-h*cos(angle);
      if(grow>0){
        contact(c,cam,x,659,size*.44,6,.63);
        stamp('oats',x-23,661,size*.79,curl+.51*air,-flip);
        stamp('vine',x+26*flip,648,(105+19*(i%3))*grow,.086*flip,flip);
        if(i===1||i===4)stamp('daisy',x+57,660,66*grow,curl+.66*w.breeze(x+57,622,.05),flip);
        stamp('stem',x,661,size,angle,flip);
        stamp(['cosmos','buttercup','clematis','cosmos','clematis','buttercup'][i],
          u,y,width,angle+.25*sin(i*16)+.16*w.breeze(u,y,.098),flip);
        if(open>0&&open<1)twinkle(c,u,y,31*sin(PI*open),t,'#fff19a',.94);
      }
      return {x:u,y:y-.24*width};
    }
    function butterfly(points,offset,age){
      const settle=smooth((age-1.1-offset*.18)/.78);
      if(!settle)return;
      const trail=[0,2,3,5,4,1];
      const s0=(t*(.32+offset*.029)+offset)%trail.length;
      const i=Math.floor(s0),turn=smooth((s0-i-.24)/.76);
      const start=points[trail[i]],end=points[trail[(i+1)%trail.length]];
      const arc=sin(turn*PI),d=end.x>start.x?1:-1;
      const px=start.x+(end.x-start.x)*turn;
      const py=start.y+(end.y-start.y)*turn-arc*(96+23*sin(t*2.7+offset)+offset*19);
      const draft=w.breeze(px,py,.084);
      const alarm=smooth(1-hypot(px-s.x,py-s.y+106)/174);
      const flight=clamp(arc+abs(draft)+alarm);
      const x=px+draft*115+arc*12*sin(5.1*t+offset);
      const y=py-4-94*abs(draft)-61*alarm;
      const bank=d*(.11+.15*sin(2.33*t+offset))-.27*draft;
      const width=(offset?30:36)*settle;
      const stroke=.94+.21*cos(t*6.1)+flight*.55*sin(t*29.6+offset);
      // Both wings hinge at the thorax. Viewed slightly from above,
      // the near and far wing have different projected spans.
      function wing(side){
        const a=stroke+.28*side;
        c.save();c.translate(x,y);c.rotate(bank-.26*d);
        c.transform(1,0,.25*d*side*cos(stroke),sin(a),0,0);
        c.translate(-x,-y);
        stamp('wing',x,y,width*(1+.079*side),d*(1.19+side*.17),d,side>0?.77:1);
        c.restore();
      }
      wing(1);
      stamp('nectar',x,y,width*1.09,bank,d);
      wing(-1);
      if(arc<.37)glow(c,x,y+7,width*.61,width*.62,'#ffc154',.26);
    }
    // Back pair, tail and belly, then near limbs. The feet anchor to the
    // path while the weight of the torso shifts over the planted toe.
    function pebble(x,y,size,face,walk,spring,happy,magic=false) {
      const talk=line?.speaker==='Pebble'?line.mouth:0;
      const lift=line?.key==='lift'?sin(PI*line.beat):0;
      const rock=sin(t*3.61)*1.53-4*spring,hunch=magic?cos(3*t)*8:0;
      const k=size/300,dir=face;
      const put=(key,ox,oy,width,r=0,opacity=1)=>stamp(key,x+ox*dir*k,y+oy*k,k*width,r*dir,dir,opacity);
      const back=sin(walk*2)*min(1,spring*3);
      const paw=back*.22+.025*sin(4*t);
      put('tail',63,-56+rock+hunch,139,.14*cos(4*t)+.14*spring-.18*lift);
      put('hip',22,-78,95,-paw*.88);
      put('paw',-46,-79+min(0,20*back),82,paw);
      put('belly',5,-89+rock+hunch,187,.035*cos(t*3)+.071*spring);
      put('hip',61,-77+min(0,21*back),96,paw);
      if(happy&&line?.key==='kiss')put('pads',-33,-72,88,.36*sin(t*10));
      else put('paw',-7,-79-29*lift-max(0,24*back)+hunch*.63,84,-paw+.25*lift);
      put(pebbleFace(line?.key,t,talk,happy),-65,-121+rock+hunch-4*talk,148,.048*sin(t*3)-.17*lift-.03*talk);
      if(magic){
        put('orbit',-29,-11+3.7*sin(t*4),101,.11*sin(t*3.81));
        glow(c,x,y,135*k,29*k,'#b353ff',.77);
      }
    }
    function nursery(){
      if(v.x>6550||v.x+v.width<3380)return;
      const awake=s.open.p0!=null,q=s.flags.meeting;
      // On a return visit he is already on the press. Crossing the nursery
      // again must not move him back to the seedlings to repeat his entrance.
      if(!awake&&s.x>3840&&stepsAt===null)stepsAt=s.x>4500?t-2.2:t;
      const walk=stepsAt==null?(awake?1:0):clamp((t-stepsAt)/2.13);
      const x=3920+smooth(walk)*886;
      const phase=walk*PI*6;
      const hop=walk>0&&walk<1?abs(sin(phase)):0;
      const lifting=q!=null&&!awake;
      const age=lifting?t-q:-1;
      const hold=clamp((age-2.3)/2);
      const plants=[];
      for(let i=0;i<6;i++){
        const u=3734+i*166;
        if(awake){plants.push(bloom(u,i,t-s.open.p0-i*.088));continue;}
        const airy=hold*(.57+.41*sin(t*1.26+.41*i))+(i%2)*.4;
        const rise=lifting?(i===2?260*hold:174*airy):22+18*sin(t*.81+i);
        const weight=clamp(abs(u-x)/157);
        const height=636-rise*(i===2?1:weight);
        contact(c,cam,u,660,28,8,.54);
        const j=u+28*sin(t*1.6+i)*clamp((636-height)/124);
        stamp('seedling',j,height,59,cos(1.9*t+i)*.18);
        if(height<600)glow(c,j,height-29,33,57,'#fad3ff',.3);
      }
      if(awake){
        butterfly(plants,0,t-s.open.p0);
        if(s.visit)butterfly(plants,2.6,t-s.open.p0);
      }
      // Pebble steps onto the lantern press. His paws and expression
      // stay visible even when Lorelei stands right in front of him.
      const height=roost(4806,132);
      const landing=smooth((walk-.63)/.37);
      const y=660-(660-height)*landing;
      const jump=sin(PI*landing);
      if(awake)gardenRoots(4806,660,t-s.open.p0);
      else stamp('seedling',4806,553+6*sin(t*2),56,.07*sin(t*2.4));
      contact(c,cam,x,y,144-68*landing,13,.68-.44*jump);
      const flip=walk>0||s.x>x?-1:1;
      pebble(x,y-52*hop-74*jump,282-31*landing,flip,phase,hop,awake);
      if(awake&&walk===1)gardenRoots(x-53,y,t-s.open.p0,.47);
    }
    function night(){
      if(!line||line.speaker!=='Nightfeather')return;
      const k=line.beat;
      const travel=(1-smooth(line.age/.52))-smooth((k-.81)/.19);
      const end=line.key==='threat';
      // Nightfeather can give the shorter order as Lorelei runs away.
      // Keep him above the open trail after the lanterns have bloomed.
      const root=w.puzzles[0];
      const lift=root.done?smooth((t-root.solvedAt)/1.06):0;
      const perch=clamp(s.x+371,5050,5500)+max(0,s.x-5260)*lift;
      // Give him a flight lane clear of the dials, the helper and the
      // next-cast spark. Rise first, glide into the space over the roost.
      const z=v.zoom;
      const span=end?309-79*z:358;
      const near=min(17710,s.x+341);
      const x=(end?near+(18069-near)*z*z:perch)+travel*span*.32;
      const h=end?56+232*(1-z)**3:123+lift*(1-z)*123;
      const y=h+12*sin(t*2.27)-travel*travel*158;
      c.save();
      c.globalAlpha=clamp(line.age*3)*clamp((1-k)*10);
      owl(x,y,span,t,.51,{bank:travel*.7},{jaw:line.mouth});
      c.restore();
    }
    function focusFor(p,q,y,width){
      if(s.room!==p)return;
      const hint=p.guide===q.i;
      if(focus!==q.i&&!hint){
        // The gold spark always belongs to Space. A pointer just lights
        // the base of its own piece until the player clicks it.
        if(v.hover===q.i){
          glow(c,q.x,y,width*.84,q.type==='m'?271:134,'#afffff',.38);
          glow(c,q.x,635,width*.78,39,'#a0efff',.91);
        }
        return;
      }
      const x=q.x;
      const color=hint?'#a5ffda':'#ffe272';
      const height=q.type==='m'?307:152;
      glow(c,x,y,width*.98,height,color,.72);
      glow(c,x,658,width*.69,19,color,.93);
      // The droplet directly over the target matches the spark meter.
      const tip=(q.type==='m'?53:y-(p.id===0?164:116))+3*cos(t*4.1);
      pool(c,x,tip,43,42,'#190a41',.89);
      stamp(hint?'jewel':'spark',x,tip,hint?36:29,PI);
      const d=3*cos(t*3.9);
      for(let i=0;i<6;i++){
        const u=(t*.69+rand(i))%1;
        const spread=sin(u*PI);
        pool(c,x+(-1)**i*(.47*width+5+10*spread+d),y+height*(.5-u),3+spread,5+spread,color,spread);
      }
    }
    function loom(p){
      const {b,v:values}=p;
      for(let i=0;i<b.columns.length-1;i++){
        const x=b.columns[i].x+107.5;
        stamp('vine',x,511,227,-.013+.024*sin(t*1.2+x),i%2?-1:1);
      }
      for(const q of b.columns){
        const x=q.x,i=q.i,lift=values[i];
        const elapsed=t-p.at;
        const on=p.history.at(-1)?.values[i]!==lift&&p.history.length>0;
        const scale=on?1+.13*sin(14.6*elapsed)*exp(-elapsed*6):1;
        contact(c,cam,x,660,77);
        stamp('plinth',x,660,189);
        focusFor(p,q,443,171);
        stamp(lift?'open':'closed',x,566,(lift?183:118)*scale,.02*sin(1.44*t+i));
        const y=452;
        if(lift){
          vivid(c,x,y,84,'#ffad3f',t);
          glow(c,x,y,35,43,'#fff066',.78);
          twinkle(c,x,y,29+8*cos(t*2+i),t*.66,'#fff5b1',.87);
          glow(c,x,650,101,38,'#ffe76b',.42);
        }
        if(on&&elapsed<.67)twinkle(c,x,y,38*sin(elapsed*PI/.67),.44+t,'#ffd675',.93);
        if(p.done)gardenRoots(x+65,660,t-p.solvedAt-i*.07);
        else{
          const d=22*sin(t*1.84+i*2.171);
          stamp('seedling',x+63,600+d,46,.12*sin(i+t*2.4));
        }
      }
    }
    function dials(p,q){
      const {v,history}=p,x=q.x,y=328;
      const turn=mirrorAngle[v[q.i]];
      const before=mirrorAngle[history.at(-1)?.values[q.i]??v[q.i]];
      const rot=turn+(before-turn)*(1-smooth((t-p.at)/.186));
      contact(c,cam,x,660,96);stamp('plinth',x,660,161);
      focusFor(p,q,y,208);
      stamp('dial',x,y,246);
      for(const offset of G.rows)stamp('mirror',x,660-offset,166,rot);
    }
    function dialStar(x,y,on){
      pool(c,x,y,78,78,'#30103f',.97);
      if(on)vivid(c,x,y,61,'#fff967',t);
      stamp(on?'charged':'socket',x,y,99);
      if(on)twinkle(c,x,y,39+6*sin(t*4.36),t*.26,'#fffaae',.94);
    }
    function counterweight(p,q){
      const {v,history}=p;
      const x=q.x,i=q.i,prev=history.at(-1)?.values[i]??v[i];
      const u=smooth((t-p.at)/.3),k=prev+(v[i]-prev)*u;
      const y=430-204*k;
      post(x,452);
      focusFor(p,q,y,107);
      const lit=p.trace.lit[i]&&u>=.84||prev===v[i]&&p.trace.lit[i];
      // A visible arm against the post: the lantern slides up and down
      // along a track. Low and high can both carry the sun.
      pool(c,x,y,64,73,'#29112c',.79);
      stamp(lit?'honey':'violet',x,y,95,.021*cos(1.57*t+i));
      if(lit){
        glow(c,x,y,83,88,'#ffad49',.9);
        twinkle(c,x,y,29+6*sin(x+3.1*t),.15*t,'#fffbd8',1);
        gardenRoots(x,660,8);
      }else {
        stamp('seedling',x+32,627,44,.065*cos(t+x));
      }
    }
    function bell(p){
      const x=p.b.center+p.b.exit,elapsed=t-p.solvedAt;
      const angle=sin(elapsed*8)*.59*exp(-elapsed*.71);
      for(const i of [-1,1])contact(c,cam,x+i*99,660,50);
      stamp('footing',x,660,324);
      stamp('arch',x,385,312);
      stamp('bell',x,185,146,angle);
      if(!p.done){
        // Pip can send a bubble, but her portrait and companion never
        // appear before the last lantern conducts the ray into her bell.
        const u=t*.8%1;
        glow(c,x,324-34*u,62,39,'#ffaeed',.49+sin(PI*u)*.35);
        for(let i=0;i<3;i++){
          const f=(t*.5+i*.35)%1;
          const a=sin(PI*f);
          stamp('quill',x+sin(i*4.86+f*2.74)*82,317-126*f,37,-i*.5+t*.3,1,a*.86);
        }
      }else{
        glow(c,x,303,194,170,'#ff88cb',.26+.62*exp(-elapsed));
        for(let i=0;elapsed<2.7&&i<33;i++){
          const len=elapsed*(61+rand(i)*137);
          const pulse=sin(PI*elapsed/2.7);
          const a=2.4*i+elapsed*.42;
          twinkle(c,x+cos(a)*len,271+sin(a)*len,6+13*rand(i+3),t+i,'#fff0cd',pulse);
        }
        stamp('pipseed',x+50,656-4*abs(sin(t*7)),79,.07*sin(t*5.66));
      }
      if(p.trace.hit)twinkle(c,x,226,37+sin(t*3.2)*9,.55*t,'#fff2b0',.96);
    }
    function sunlight(p){
      const {b,trace}=p,src=b.center+b.source,exit=b.center+b.exit;
      const end=p.id===2;
      const x=src-54,top=roost(x,181);
      stamp('sunbeam',src,430,159);
      glow(c,src,430,82,82,'#ffd768',.58);
      twinkle(c,src,430,33+8*sin(t*3),.21*t,'#fff9a0',1);
      if(end){
        bell(p);
        const lamps=b.columns.filter(q=>q.type==='l');
        for(let i=1;i<lamps.length;i++){
          const x=lamps[i-1].x,x2=lamps[i].x;
          const n=(x2-x)>220?2:1;
          for(let j=0;j<n;j++)stamp('vine',x+(x2-x)*(j+.5)/n,557,186,-.09+(i%2)*.17,i%2?-1:1);
        }
      }else{
        post(exit,223);stamp('receiver',exit,226,186);
        if(trace.hit)glow(c,exit,226,89,93,'#ffcf58',.87);
      }
      for(const q of b.columns)if(q.type==='m')dials(p,q);
      for(const q of b.columns)if(q.type==='l')counterweight(p,q);
      const ray=trace.path;
      for(let j=1;j<ray.length;j++){
        const [x,y]=ray[j];
        sunThread(c,...ray[j-1],x,y,t);
        const lost=j===ray.length-1&&!trace.hit;
        glow(c,x,y,43,45,lost?'#ff9038':'#ffe393',.75);
        if(lost){
          for(let i=0;i<6;i++){
            const u=(rand(i)+t*1.45)%1;
            pool(c,x+u*27*cos(i*51.4),y+u*37*sin(i*2.5),4,4,'#ffbd51',1-u);
          }
        }else twinkle(c,x,y,15+sin(x*.369+2.66*t)*5,t*.27,'#fff5af',.83);
      }
      if(!end){
        for(const {x} of b.columns){
          if(p.done)gardenRoots(x,660,t-p.solvedAt);
          else stamp('seedling',x+54,621+16*sin(2*t+x),53,.09*cos(t+x));
        }
      }
      for(const [i,star] of b.stars.entries())dialStar(b.center+star.x,b.floor-G.rows[star.row],trace.stars[i]);
      const free=p.done&&(end?s.pip:true);
      contact(c,cam,x,top,80);
      if(!free&&end&&line?.speaker!=='Pebble'){
        stamp('magic',x,top-41+6*sin(t*2.8),210,.044*cos(2.2*t),-1);
        glow(c,x,top-25,113,44,'#aa4aff',.65);
      }else if(!free&&!end&&line?.speaker!=='Pebble'){
        stamp('strain',x,top,211+3*cos(t*3.1),.023*sin(t*3),-1);
      }else pebble(x,top,209,-1,0,0,free||line?.key==='proof',end&&!free);
    }
    function draw(view,lighting,spoken,index){
      v=view;cam=lighting;t=s.t;line=spoken;focus=index;
      nursery();
      for(const p of w.puzzles){
        const {b}=p;
        if(b.left>v.x+v.width+173||b.right<v.x-324)continue;
        if(p.id===0)loom(p);else sunlight(p);
      }
      night();
    }
    return {draw};
  }
  Object.assign(G,{makeTableau,sunThread,pebbleFace});
})(globalThis.Garden||={});
