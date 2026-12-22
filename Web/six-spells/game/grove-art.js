function makeGroveArt(c,art,world,settings){
  const {puzzle:p,s,layout:L}=world,{cargo:o,blooms,bed}=p;
  const {sin,cos,min,max,PI}=Math;
  const {sprite,smooth,clamp,picture,focus,sparkle,arc,ledge,hue,highlight}=eveningStage(c,art,world,settings,'foxglove');
  const plinth=blooms.map((_,i)=>ledge(i%2,300));
  const bud=blooms.map(()=>sprite('fox',0,512,492,512,155,'enamel'));
  const lantern=blooms.map(()=>sprite('fox',1024,0,512,512,165,'enamel'));
  const firefly=sprite('fox',1027,512,509,512,154);
  const stems=blooms.map((_,i)=>sprite('stalks',i%2?514:0,0,507,1024,175,'enamel',i%2?.465:.485,.04));
  const stride=[
    [0,138,506,314,156],[504,31,460,423,141],[968,74,566,286,169],
    [6,517,494,456,148],[507,558,535,410,158],[1119,534,349,455,114]
  ].map(([x,y,w,h,size])=>({body:sprite('kit',x,y,w,h,188,null,.55,.96),size}));
  const sleeping=sprite('fox',512,0,512,495,190,'enamel',.5,.892);
  const home=sprite('fox',512,514,512,510,384,'enamel',.5,.917);
  function back(cam){
    home(cam,3026,L.terrace+9,386);
    const t=s.t;
    for(const {x,y,i} of blooms){
      const open=o.lit>>i&1,petals=open?smooth((t-o.opened[i])*3.6):0;
      const drift=sin(t*1.6+i);
      const len=bed-y-23;
      stems[i](cam,x,y+32,len*.521,.019*drift);
      c.save();
      if(petals){
        c.globalCompositeOperation='screen';
        pool(c,x,y,163,182,'#ff8335',(.35+.062*sin(4*t+i))*petals);
        pool(c,x,bed,132,94,'#ff963b',.34*petals);
      }
      c.restore();
    }
    if(o.path.length>1)for(let i=1;i<o.path.length;i++){
      const a=blooms[o.path[i-1]],b=blooms[o.path[i]];
      c.save();c.globalAlpha=.5;arc(a,b,54+6*i,3.3,'#ffd060',-.42*t);c.restore();
    }
  }
  function run(cam){
    const t=s.t;
    // Each bound takes the kit to an actual ledge. She lands on the
    // patch of sunlight over the last gap, just as Lorelei can.
    const stops=[[501,615],...blooms.map(q=>[q.x,bed]),[2196,532],[2483,L.terrace],[2749,L.terrace],[3007,L.terrace]];
    const time=o.called>=0?clamp((t-o.called-.22)/3.88):0;
    const u=(stops.length-1)*time,index=min(stops.length-2,Math.floor(u)),frac=u-index;
    const a=stops[index],b=stops[index+1],jump=sin(PI*frac);
    const x=a[0]+frac*(b[0]-a[0]),base=a[1]+frac*(b[1]-a[1]);
    const y=base-jump*96;
    const awake=o.called<0?0:smooth((t-o.called)*6)*(1-smooth((t-o.called-4.28)*3));
    pool(c,x,base,76,12,'#18082a',.66-.5*jump);
    if(awake<1)sleeping(cam,x,y+4,136+2*sin(3.1*t),0,1-awake);
    if(awake>0){
      const frame=time===1||time===0?5:frac<.1?0:frac<.33?1:frac<.61?2:frac<.81?3:frac<.96?4:0;
      const {body,size}=stride[frame];
      body(cam,x,y+3-(frame===2?19:0),size,.03*sin(2*PI*frac),awake);
    }
    if(time>0&&time<1)sparkle(x-42,y-15,42,22,'#ffc05c');
  }
  function bug(cam){
    const t=s.t,m=o.motion;
    const a=blooms[o.index],b=m?blooms[m.to]:a;
    const u=m?clamp((t-m.at)/m.duration):0,v=smooth(u);
    const x=a.x+(b.x-a.x)*v+sin(3*t)*6;
    const y=a.y-77+(b.y-a.y)*v-85*sin(u*PI)+7*cos(t*3.5);
    const k=m?Math.sign(a.x-b.x):o.index===5?1:-1;
    c.save();c.globalCompositeOperation='screen';
    pool(c,x+29*k,y+13,67,60,'#ffbf22',.5+.16*sin(t*8));
    if(m)for(let j=0;j<20;j++){
      const r=clamp(u-j*.016),q=smooth(r);
      pool(c,a.x+(b.x-a.x)*q,a.y-77+(b.y-a.y)*q-85*sin(r*PI),13-j*.52,11-j*.34,hue[m.kind],.79-j*.038);
    }
    c.restore();
    firefly(cam,x,y,85+4*sin(t*19),.1*sin(t*6)-k*.28*sin(2*PI*u),1,k);
  }
  function draw(cam){
    const t=s.t;
    for(const {x,y,i} of blooms){
      plinth[i](cam,x,bed+4,245);
      const open=o.lit>>i&1,u=open?smooth((t-o.opened[i])*3):0;
      if(u<1)bud[i](cam,x,y,111-26*u,.056*sin(1.6*t+i),1-u);
      if(u>0){
        lantern[i](cam,x,y,127+26*sin(PI*u),.071*sin(1.65*t+i),u);
        c.save();c.globalCompositeOperation='screen';
        pool(c,x,y+5,62,77,'#ffc640',.44*u);
        sparkle(x,y,64,57,'#ffc442',i,.77*u);
        c.restore();
      }
    }
    if(o.lit!==63){
      const q=blooms[5];
      // The final bud grows next to a tiny crown of foxfire.
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<3;i++)twinkle(c,q.x-24+i*24,q.y-72-(i===1?12:0),10+sin(t+i)*2,.2,'#ffec9e',.95);
      c.restore();
    }
    bug(cam);run(cam);
  }
  function over(){
    const a=focus();if(!a)return;
    const q=blooms[o.index];
    if(a.kind==='gold'){highlight(a,82,72);return}
    arc({x:q.x,y:q.y-67},{x:a.x,y:a.y-45},78,7,hue[a.kind]);
    highlight(a,70,67);
    for(const alt of p.choices())if(alt.i!==a.i)sparkle(alt.x,alt.y,69,65,hue[alt.kind],2,.89);
  }
  return {...picture,back,draw,over};
}
