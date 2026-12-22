function makeLullabyArt(c,art,world,settings){
  const {puzzle:p,s,layout:L}=world,{cargo:o,chimes}=p;
  const {sin,cos,max,min,PI,abs}=Math;
  const {sprite,smooth,clamp,picture,focus,sparkle,highlight,arc,ledge,hue}=eveningStage(c,art,world,settings,'hush');
  const mother=sprite('whale',0,0,681,480,559,'enamel');
  const calf=sprite('whale',690,188,380,236,182,'enamel');
  const shell=sprite('whale',0,540,508,417,167,'enamel',.5,.906);
  const medallion=sprite('whale',1094,0,433,469,82);
  const bell=chimes.map(()=>sprite('whale',1101,489,421,521,115,'enamel',.5,.047));
  const steps=Array.from({length:6},(_,i)=>ledge(4+i%2,299));
  const cloud=sprite('whale',510,573,591,366,317);
  function back(cam,X){
    const t=s.t;
    // The lit line is the actual flight, the five quiet lines are all
    // reachable notes. Every bell has a visible position as well as a key.
    c.save();c.globalCompositeOperation='screen';
    for(let level=-2;level<=2;level++){
      const y=p.y(level);
      const e=c.createLinearGradient(710,y,2330,y);
      e.addColorStop(0,'#ffa8cf00');e.addColorStop(.14,'#ffebcc95');
      e.addColorStop(.86,'#ffebcc95');e.addColorStop(1,'#ffb4cc00');
      c.strokeStyle=e;c.lineWidth=level?1.5:2.3;
      c.beginPath();c.moveTo(710,y);c.lineTo(2330,y);c.stroke();
      for(let i=0;i<6;i++){
        const x=p.x(i);
        pool(c,x,y,12,9,'#ffdab8',.34);
        pool(c,x,y,6,6,'#fff4cd',.98);
      }
    }
    for(let i=0;i<o.path.length;i++){
      const a=p.point(i,o.path[i]);
      pool(c,a.x,a.y,30,30,'#f7d589',.79);
      if(i)arc(p.point(i-1,o.path[i-1]),a,11,4.8,'#ffed8b');
    }
    c.restore();
    for(let i=0;i<3;i++){
      const x=870+i*578+74*sin(t*.077+i);
      cloud(cam,x,790+i%2*63+12*sin(t*.9+i),580+70*i,0,.38);
    }
  }
  function bellRow(cam){
    const t=s.t;
    for(const [i,q] of chimes.entries()){
      const age=t-o.rings[q.i],hit=o.rings[q.i]>0;
      const reply=o.song<0?-1:t-o.song-.29*q.i;
      const shake=.45*Math.exp(-3*(reply>0?reply:age))*sin(18*(reply>0?reply:age));
      const h=hit?76:87;
      const ok=hit?'#70ffdc':'#ffad40';
      pool(c,q.x,q.y,91,94,'#35173d',.61);
      bell[i](cam,q.x,q.y-h*.53,h,shake+sin(2*t+i)*.04,hit?.62:1);
      c.save();c.globalCompositeOperation='screen';
      pool(c,q.x,q.y,70,79,ok,(hit?.8:.47)+.11*sin(t*3+i));
      if(hit||o.col===q.i-1)sparkle(q.x,q.y,47,53,ok,i);
      c.restore();
    }
  }
  function whales(cam,t){
    const song=o.song<0?0:max(0,t-o.song),home=smooth((song-1.16)/1.93);
    const mx=3032-155*home+sin(t*.85)*25,my=233+sin(1.6*t)*21;
    const motherY=my+64*home;
    pool(c,mx,motherY,321,166,'#745de4',.29);
    mother(cam,mx,motherY,446,.14+.1*sin(t*1.7),1,-1);
    if(song>1.43){
      const u=(song-1.43);
      for(let i=0;i<18;i++){
        const f=clamp(u*.52-i*.017),a=i*2.4;
        twinkle(c,mx-108+f*321*cos(a),motherY+45+f*195*sin(a),14*(1-f),t+i,'#ffe5ae',sin(f*PI));
      }
    }
    const m=o.flight,u=m?clamp((s.t-m.at)/.84):0,v=smooth(u);
    const a=p.point(o.col,o.level),b=m?m:a;
    // The cloud's new note appears under the player's feet only after
    // the calf reaches it. Tails, notes and landing sites share positions.
    const bx=(1-home)*(a.x+v*(b.x-a.x))+home*(mx-207);
    const by=(1-home)*(a.y+v*(b.y-a.y)-35*sin(PI*u))-71*sin(home*PI)+home*(motherY+95);
    const oscillation=.12*sin(t*3.6);
    const turn=m?sin(PI*u)*.83*Math.atan2(b.y-a.y,b.x-a.x):0;
    if(o.mode==='miss')pool(c,bx,by,100,60,'#ff3e54',.6);
    if(m)for(let i=0;i<12;i++){
      const q=clamp(u-i*.016),r=smooth(q);
      pool(c,a.x+(b.x-a.x)*r,a.y+(b.y-a.y)*r-33*sin(PI*q),20-1.46*i,17-i,hue[m.kind],.75);
    }
    calf(cam,bx,by+sin(3*t)*6,144,turn+oscillation);
    sparkle(bx-46,by+6,38,24,'#b6ebff',1,.84);
  }
  function draw(cam){
    const t=s.t;
    for(let i=0;i<o.clouds.length;i++){
      const patch=p.cloudAt(i),u=i?smooth((t-patch.born)*3):1;
      steps[i](cam,patch.x,patch.y+12*(1-u),253,0,u);
    }
    bellRow(cam);whales(cam,t);
    shell(cam,L.prism,L.terrace,153,.04*sin(t*2));
    if(o.song>=0){
      medallion(cam,L.prism,L.terrace-181-8*sin(t*2),77,.11*sin(t));
      sparkle(L.prism,L.terrace-181,55,55,'#ffeb84');
    }
  }
  function over(){
    const a=focus();if(!a)return;
    const q=p.point(o.col,o.level);
    if(a.kind!=='gold')arc(q,a,35,6.3,hue[a.kind]);
    highlight(a,a.kind==='gold'?84:38,a.kind==='gold'?55:33);
  }
  return {...picture,back,draw,over};
}
