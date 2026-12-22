// The moving stream, the dial it reaches and its shadow share world coordinates.
(function(G){
  'use strict';
  const {sin,cos,abs,PI,hypot,min,max}=Math;
  const {glow,contact,rand,clamp,smooth}=G;
  function makeTableau(c,art,w,images){
    const {s}=w,actor=makeActors(c,images);
    let t,v,cam,focus,line;
    const stamp=(name,...args)=>art.stamp(c,cam,name,...args);
    function segment(x,y,X,Y,w,color){
      c.strokeStyle=color;c.lineCap='round';c.lineWidth=w;
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function pipe(x,y,X,Y,live=false,alpha=1){
      const len=hypot(x-X,y-Y);if(len<1)return;
      c.save();c.globalAlpha*=alpha;
      if(!live){
        segment(x,y+4,X,Y+4,34,'#271d35');
        segment(x,y,X,Y,32,'#c57a40');
        segment(x,y-1,X,Y-1,28,'#ffda8e');
        segment(x,y,X,Y,23,'#684038');
        segment(x,y,X,Y,18,'#23304a');
      }else{
        segment(x,y,X,Y,18,'#0b6ead');
        segment(x,y-1,X,Y-1,14,'#26dcff');
        segment(x,y-4,X,Y-4,4,'#a4ffff');
        for(let j=t*137%52;j<len;j+=52){
          const a=j/len,u=x+(X-x)*a,r=y+(Y-y)*a;
          pool(c,u,r,19,18,'#44edff',.72);
          pool(c,u,r,5.1,5.2,'#fdffff',.95);
        }
      }
      c.restore();
    }
    function guide(p,q,y){
      if(s.room!==p)return;
      const hint=p.guide===q.i;
      const pick=focus===q.i||v.hover===q.i;
      if(!hint&&!pick)return;
      const color=hint?'#8cffe2':focus===q.i?'#ffe073':'#96f9ff';
      const x=q.x;
      glow(c,x,657,113,28,color,.88);
      glow(c,x,y,125,164,color,.53);
      if(hint||focus===q.i){
        const h=(p.id===0?158:101)+6*cos(t*4);
        pool(c,x,h,38,41,'#191034',.86);
        stamp(hint?'jewel':'spark',x,h,hint?39:32,PI);
        for(let i=0;i<6;i++){
          const a=(rand(i)+t*.52)%1;
          pool(c,x+(-1)**i*(75+sin(a*PI)*10),163+343*a,6,7,color,sin(PI*a));
        }
      }
    }
    function jewel(x,y,on,size=54){
      stamp('sluice',x,y,size*1.58);
      if(!on){
        c.save();c.globalAlpha=.4;
        stamp('bead',x,y,size*.9);
        c.restore();
      }else{
        glow(c,x,y,size,size,'#1dfbff',.95);
        stamp('bead',x,y,size);
        twinkle(c,x+size*.21,y-.2*size,4+11*max(0,sin(3.8*t+x))**4,t,'#e8ffff',1);
      }
    }
    function crank(x,y,size,phase,on){
      stamp('wheel',x,y,size,phase);
      if(on)glow(c,x,y,size*.6,size*.6,'#ffcf60',.34);
    }
    function pillar(x,i){
      contact(c,cam,x,660,75);
      stamp('roost',x,663,125,0,i%2?-1:1);
      stamp('plinth',x,655,178);
    }
    function chain(x,end,y,shift){
      // Necklace of interlocked links shows exactly which valves are coupled.
      const n=Math.ceil((end-x)/16);
      for(let i=0;i<n;i++){
        const r=(i+.5)/n;
        const h=y+sin(PI*r)*(16+shift*9);
        const u=x+(end-x)*r;
        c.beginPath();c.ellipse(u,h,11,i%2?3:7,cos(PI*r)*.29,0,2*PI);
        c.lineWidth=6;c.strokeStyle='#623421';c.stroke();
        c.lineWidth=3;c.strokeStyle=i%2?'#e8a651':'#ffeeb4';c.stroke();
      }
    }
    function mill(p){
      const {b,v:state}=p,age=t-p.at,spin=t-p.solvedAt;
      const pulse=1-smooth(age/.41);
      for(const q of b.columns)pillar(q.x,q.i);
      pipe(b.center-617,338,b.center+577,338);
      const prev=p.history.at(-1);
      let first=true;
      stamp('tunnel',b.center-624,672,302);
      pipe(b.center-617,425,b.center-617,338);
      pipe(b.center-617,425,b.center-617,338,true);
      stamp('sluice',b.center-617,338,125);
      stamp('bead',b.center-617,338,71);
      glow(c,b.center-617,338,74,79,'#1eefff',.45);
      for(const q of b.columns){
        const {x,i}=q,on=state[i];
        if(i<4)chain(x,b.columns[i+1].x,261,pulse);
        guide(p,q,338);
        if(on)pipe(x-(i===0?195:105),338,x+105,338,true,first?1:.64);
        if(!on)first=false;
        const turn=prev&&on!==prev.values[i]?pulse:0;
        crank(x,338,184,(on?1:-1)*(.38-.76*turn)+.022*sin(2*t+i),on);
        if(!on){
          stamp('sluice',x,338,114);
          segment(x-31,338,x+31,338,14,'#9f4c3f');
          segment(x-28,336,x+28,336,7,'#ffc171');
        }else{
          jewel(x,338,true,65);
          for(let n=0;n<7;n++){
            const q=(rand(i+n)+t*.78)%1;
            glow(c,x+14*sin(25*n),413+q*124,4,13,'#97faff',sin(q*PI));
          }
        }
      }
      const x=b.center+639;
      if(p.done)pipe(x-119,338,x-71,338,true);
      stamp('tunnel',x,665,292);
      crank(x,367,248,p.done?spin*1.3:0,p.done);
      if(p.done)foam(x,514,165);
    }
    function foam(x,y,span){
      for(let j=0;j<27;j++){
        const u=(rand(43+j)+t*.92)%1;
        const high=sin(u*PI);
        const dx=span*(rand(j)-.5);
        glow(c,x+dx*u,y-high*rand(4+j)*74,3+3*u,5+7*u,'#83efff',high*.95);
      }
    }
    // On success, carry a bright crest along the actual channel the child
    // chose. Indexing by length keeps a steady speed across diagonal gates.
    function release(path,age){
      if(age<0||age>1.85)return;
      const lengths=[];
      let length=0;
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,h]=path[i];
        lengths[i]=hypot(u-x,h-y);length+=lengths[i];
      }
      const head=age*length/1.34;
      c.save();c.globalCompositeOperation='screen';
      for(let j=0;j<36;j++){
        let d=head-j*11;
        if(d<0||d>length)continue;
        let k=1;
        while(k<path.length-1&&d>lengths[k])d-=lengths[k++];
        const [x,y]=path[k-1],[u,h]=path[k];
        const f=d/lengths[k],a=(1-j/36)**2;
        const px=x+(u-x)*f,py=y+(h-y)*f;
        glow(c,px,py,63,54,'#2bcfff',a*.67);
        glow(c,px,py,20,15,'#fff3bc',a);
        if(!(j%5))twinkle(c,px,py-33*sin(j+9*t),9+a*12,t+j,'#f5ffff',a);
      }
      c.restore();
    }
    function pipes(p){
      const {b,v:state,trace:f}=p,last=p.history.at(-1);
      const pulse=1-smooth((t-p.at)/.34);
      const left=b.center-650,right=b.center+635;
      // Two continuous, unbroken lanes. A crossing is over/under, never
      // a junction. At each switch the bright lane is laid down last.
      const rows=[242,420];
      for(const q of b.columns){
        pillar(q.x,q.i);
        pipe(q.x,231,q.x,464);
      }
      stamp('tunnel',left,666,237);
      // The reservoir, pipe ends and safety model rise from the aqueduct.
      pipe(left,255,left,465);
      pipe(left,439,left,420,true);
      pipe(right,230,right,524);
      stamp('plinth',right,660,187);
      stamp('plinth',right,605,178);
      for(const y of rows){
        let x=left;
        for(const q of b.columns)if(q.type==='m'){
          pipe(x,y,q.x-62,y);x=q.x+62;
        }
        pipe(x,y,right,y);
      }
      for(const q of b.columns){
        const {x,i,type}=q;
        if(type==='m'){
          const cross=state[i];
          for(let j=0;j<2;j++)pipe(x-62,rows[j],x+62,rows[j^cross]);
        }
      }
      for(let j=1;j<f.path.length;j++)pipe(...f.path[j-1],...f.path[j],true);
      stamp('sluice',left,420,126);stamp('bead',left,414,73);
      glow(c,left,420,101,96,'#1bbaff',.71);
      for(let i=1;i<b.flowers.length;i++)chain(b.columns[b.flowers[i-1]].x,b.columns[b.flowers[i]].x,144,pulse);
      for(const q of b.columns){
        const {i,x}=q;
        const turn=last&&last.values[i]!==state[i]?pulse:0;
        guide(p,q,331);
        if(q.type==='m'){
          const cross=state[i];
          stamp('sluice',x,331,92,(cross?1:-1)*turn*1.1);
          // The little etched twin tracks match the shape inside this switch.
          for(const d of [-1,1]){
            const sx=x-20,ex=x+20,y=331+12*d,dy=cross?331-12*d:y;
            segment(sx,y,ex,dy,9,'#a86f2f');
            segment(sx,y,ex,dy,5,'#fff1b5');
          }
          for(const dx of [-62,62])for(const y of rows){
            const j=rows.indexOf(y),wet=j===f.routes[i][dx===62?1:0];
            c.beginPath();c.arc(x+dx,y,14,0,PI*2);c.lineWidth=5;
            c.strokeStyle='#f8ca72';c.stroke();
            if(wet)glow(c,x+dx,y,21,21,'#8ffbff',.85);
          }
        }else{
          const y=420-(state[i]?1-turn:turn)*178;
          // The little chain passes behind the valve and connects to its partners.
          segment(x,154,x,y-28,7,'#724125');segment(x-1,154,x-1,y-28,3,'#ffda82');
          crank(x,y,130,.22+turn*1.34,f.lit[i]);
          jewel(x,y,f.lit[i],55);
        }
      }
      for(const [i,d] of b.drops.entries())jewel(b.center+d.x,rows[d.row],f.stars[i],46);
      // The snow-lake receiver turns only with water on the top lane.
      stamp('berg',right+3,294,172);
      const age=p.done?t-p.solvedAt:0;
      crank(right,235,124,f.hit?t*.99:0,f.hit);
      glow(c,right,239,115,104,f.hit?'#36ffff':'#dfeeff',f.hit?.86:.2);
      stamp('cottage',right+9,542,178);
      stamp('hares',right-59,547,75);
      if(!f.hit){
        // Water is caught in a test reservoir until the whole circuit works.
        for(let j=0;j<8;j++)glow(c,right+14*cos(j),431+(t*91+13*j)%50,3,8,'#7ee9ff',.74);
        pool(c,right,473,72,11,'#36c3e1',.83);
      }else foam(right,288,150);
      if(age>0){
        release(f.path,age);
        const bloom=age>1.16&&age<2.46?sin((age-1.16)/1.30*PI)**2:0;
        glow(c,right,249,258,284,'#fff7ac',.32+.09*cos(t*4)+.56*bloom);
        if(bloom>0)for(let i=0;i<29;i++){
          const wave=(age-1.16)/1.3;
          const dx=(rand(i+71)-.5)*wave*395;
          const dy=wave*wave*304-wave*(294+rand(i+38)*175);
          twinkle(c,right+dx,239+dy,5+6*rand(i),i+t,'#aafaff',bloom);
        }
      }
    }
    function frost(){
      if(s.open.p1==null)return;
      const age=t-(s.open.p2??1e8);
      const x=19485,y=657;
      if(x<v.x-510||x>v.x+v.width+485)return;
      const dissolve=smooth(age/.98);
      if(dissolve>=1)return;
      const a=1-dissolve;
      glow(c,x,y-184,377,311,'#72efff',.54*a);
      stamp('berg',x+60,y,503,0,1,.87*a);
      contact(c,cam,x-65,y,148);
      c.save();c.translate(x-41,y-147-154*dissolve+3*cos(t*2.3));
      c.globalAlpha=a;
      c.scale(2.1,2.1);
      const talking=line?.speaker==='Frost';
      actor.dragon({dx:0,dy:0,type:'ice',t,dface:-1,joy:.14,huddle:.23,puff:.01,flap:t*4.5,blow:0,
        chat:talking?.48:0,mouth:talking?line.mouth:1});
      c.restore();
      stamp('berg',x+41,y+5,465,0,1,.25*a);
      stamp('quartz',x+129,y,198,0,1,.96*a);
      stamp('quartz',x-187,y,124,0,-1,.88*a);
      for(let i=0;i<11;i++){
        const u=(rand(19+i)+.41*t)%1;
        twinkle(c,x+168*cos(i),y-328*rand(4+i),.1+17*sin(PI*u)**6,u,'#c1ffff',a);
      }
    }
    function draw(view,lighting,spoken,index){
      v=view;cam=lighting;t=s.t;line=spoken;focus=index;
      frost();
      for(const p of w.puzzles){
        if(p.b.right<v.x-132||p.b.left>v.x+v.width+132||p.id&&!w.puzzles[p.id-1].done)continue;
        if(p.id===0)mill(p);else pipes(p);
      }
    }
    return {draw};
  }
  G.makeTableau=makeTableau;
})(globalThis.Garden);