function makePostArt(c,art,world,settings){
  const {s,puzzle:p,layout:L}=world,{cargo:o,railY,railX,span,light}=p;
  const {sin,cos,PI,max,min,abs}=Math;
  const {sprite,smooth,frac,picture,hue,sparkle,highlight,arc,focus,ledge}=eveningStage(c,art,world,settings,'highrail');
  const section=railX.map(()=>ledge(2,380)),frozen=ledge(3,411);
  const engine=sprite('nighttrain',16,57,480,373,310,'ferry',.5,.965);
  const station=sprite('nighttrain',511,0,512,496,465,'enamel',.5,.945);
  const mailbox=sprite('nighttrain',1116,29,330,464,151,'enamel',.5,.979);
  const signal=sprite('nighttrain',1150,512,265,502,122,'enamel',.5,.968);
  const letter=sprite('nighttrain',26,604,463,316,112);
  const finial=sprite('stalks',1180,462,213,555,48,null,.5,.973);
  const wheel=sprite('stalks',1064,24,436,437,84);
  const supports=railX.map(()=>sprite('piers',435,12,402,1190,145,'enamel',.5,.025));
  function back(cam,X){
    const t=s.t;
    c.save();
    if(X>1000){
      station(cam,3040,L.terrace+1,416);
      c.globalCompositeOperation='screen';
      for(let i=0;i<3;i++)pool(c,3040+(i-1)*108,L.terrace-95,99,145,'#ffbb47',.24+.08*sin(t*1.6+i));
      c.restore();c.save();
    }
    for(const [i,x] of railX.entries()){
      const y=p.rail(i).y;
      supports[i](cam,x,y+39,140);
      // The white, middle stud is the target level. Two marks at a time
      // on one rail equals a single mark each on the others.
      for(const d of [-1,1]){
        const u=x+d*126;
        const bronze=c.createLinearGradient(u-6,0,u+6,0);
        bronze.addColorStop(0,'#340f21');bronze.addColorStop(.3,'#d09746');
        bronze.addColorStop(.49,'#814124');bronze.addColorStop(.82,'#441721');bronze.addColorStop(1,'#ffe6a2');
        c.fillStyle=bronze;c.fillRect(u-6,railY-160,12,320);
        finial(cam,u,railY-159,22);finial(cam,u,railY+159,22,PI);
        for(let m=-5;m<=5;m++){
          const h=railY+29*m;
          pool(c,u,h,m?5:13,m?5:13,m?'#b5c4ff':'#ffbe46',.88);
          c.fillStyle=m?'#a3b7d3':'#fff6a8';
          c.beginPath();c.arc(u,h,m?2.5:5.2,0,PI*2);c.fill();
        }
      }
    }
    c.restore();
    if(o.ice<0){
      for(let i=0;i<26;i++){
        const a=frac(i*.451+t*.23),x=801+152*cos(i*1.5)+sin(4*a)*26;
        pool(c,x,650-112*a,61,21+13*a,'#b7ecff',.5*sin(a*PI));
      }
    }
    if(o.gold<0){
      arc({x:1991,y:railY},{x:L.east,y:L.terrace},-22,4.3,'#ffce38');
    }
    if(o.move){
      const {i,kind,at}=o.move;
      const v=smooth((t-at)/.85),a=sin(PI*v);
      for(let j=0;j<13;j++){
        const x=railX[i]+129*cos(5.49*j);
        const y=p.rail(i).y+113*(kind==='bubble'?1:-1)*(1-v)+32*sin(3.4*j+v*PI);
        pool(c,x,y,16,kind==='bubble'?16:30,hue[kind],a*.78);
      }
    }
  }
  function delivery(cam){
    const t=s.t,x=o.engine,y=p.cab().y+124,hot=o.fire>=0;
    const squash=hot?1.9*sin(t*(9+o.rate*.04)):0;
    if(hot){
      for(let i=0;i<15;i++){
        const a=frac(t*.82+i/15),d=x+47-o.rate*.44*a-47*a+12*sin(5*a+2*i);
        pool(c,d,y-153-113*a,13+38*a,14+36*a,'#a4a2d5',.52*(1-a));
        pool(c,d-6,y-154-113*a,9+31*a,10+30*a,'#fff4df',.63*(1-a));
      }
    }
    pool(c,x,y+4,135,15,'#170f25',.72);
    engine(cam,x,y+3+squash,242);
    for(const [dx,dy,r] of [[-62,-26,52],[-2,-26,52],[49,-17,34],[87,-17,34]]){
      wheel(cam,x+dx,y+dy+squash,r,(x-458)*2/r, .95);
    }
    if(hot){
      c.save();c.globalCompositeOperation='screen';
      pool(c,x+95,y-95,102,59,'#ffb032',.62);
      pool(c,x+95,y-95,32,28,'#fff69c',.88);
      pool(c,x-68,y-95,56,41,'#ff9a18',.44);
      const angle=(x-458)/23;
      c.strokeStyle='#ffa448';c.lineCap='round';c.lineWidth=5;
      c.beginPath();c.moveTo(x-64+10*sin(angle),y-27+10*cos(angle));c.lineTo(x+40+10*sin(angle),y-27+10*cos(angle));c.stroke();
      c.restore();
    }
    for(let i=0;i<3;i++){
      const k=i-1,start=o.letters<0?0:smooth((t-o.letters-i*.17)/.78);
      const end=o.arrived<0?0:smooth((t-o.arrived-i*.21)/.81);
      const ox=715+110*k+sin(t*2+i*7)*18,oy=302+38*k*k+cos(t*2.82+i*3)*15;
      const dx=(1-end)*((1-start)*ox+start*(x-74))+end*L.prism;
      const dy=(1-end)*((1-start)*oy+start*(y-91)-66*sin(PI*start))+end*(L.terrace-143)-142*sin(PI*end);
      if(start===1&&end===0||end===1)continue;
      pool(c,dx,dy,59,46,'#ffd055',.41);
      letter(cam,dx,dy,78-43*start+39*sin(end*PI),.24*sin(t*3+2*i)+start*.16);
    }
  }
  function draw(cam,X){
    const t=s.t;
    if(o.ice>=0){
      frozen(cam,792,railY,394,0,smooth((t-o.ice)*3.2));
      if(t-o.ice<1.7)sparkle(792,railY,172,14,'#c0ffff',t);
    }
    for(let i=0;i<3;i++)section[i](cam,railX[i],p.rail(i).y,347);
    if(o.aligned<0)arc({x:982,y:railY},{x:1985,y:railY},0,6,'#ffb635',0);
    if(X>280){
      signal(cam,L.east+37,L.terrace+2,105);
      c.save();c.globalCompositeOperation='screen';
      const lit=o.gold>=0;
      if(lit){
        c.globalCompositeOperation='source-over';c.fillStyle='#0c7763';
        c.beginPath();c.arc(2437,L.terrace-117,10,0,PI*2);c.fill();
        c.globalCompositeOperation='screen';
      }
      pool(c,2439,L.terrace-118,49,59,lit?'#4ffebc':'#ff6d47',.59+.13*sin(t*3));
      if(lit)pool(c,2439,L.terrace-118,16,16,'#33ff97',1);
      c.restore();
      if(!lit)sparkle(light.x,light.y+34,104,17,'#ffd663');
    }
    mailbox(cam,L.prism,L.terrace+5,139);
    delivery(cam);
  }
  function over(){
    const a=focus();if(!a)return;
    if(a.i==null){highlight(a,a.material==='mail'?149:99,a.material==='mail'?61:42);return}
    highlight(a,144,39);
    if(s.wand>.2||s.miss||s.done||settings.scout!=null)return;
    // Moving motes forecast direction and magnitude without choosing a rail.
    for(const [i,x] of railX.entries()){
      const n=(a.kind==='bubble'?1:-1)*(a.i===i?2:-1),y=p.rail(i).y;
      const u=frac(s.t*1.14);
      for(let j=0;j<8;j++)pool(c,x-114+j*33,y-29*n*u-4,13,13,hue[a.kind],.91*sin(u*PI));
    }
  }
  return {...picture,draw,over,back};
}
