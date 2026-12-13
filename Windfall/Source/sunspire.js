// The observatory is reached by gate. Its stonework uses the same physical
// dimensions for the painted face and the wall that Lorelei pushes against.
window.makeSunspire=(c,images,level,{glow,star})=>{
  const {sin,cos,abs,PI,ceil,max,min}=Math;
  const plate=images['sunspire.png'],sheet=images['buttress.png'];
  const columns={silver:[122,307],gold:[669,328],plain:[1235,312]};
  function back(s){
    const pan=(s.camX-6000)/1380,depth=min(1,max(0,s.camY/2050));
    const x=s.camX-36-429*pan,y=s.camY-20-139*depth;
    c.drawImage(plate,x,y,1774,887);
    const shade=c.createLinearGradient(0,s.camY,0,s.camY+720);
    shade.addColorStop(0,'#130c393d');shade.addColorStop(.43,'#211d510a');
    shade.addColorStop(1,'#160f4c96');
    c.fillStyle=shade;c.fillRect(s.camX,s.camY,1280,720);
    glow(x+897,y+276,170,'#ffe986',.33+.06*sin(s.t*3));
    for(let i=0;i<43;i++){
      const px=s.camX+(i*479+1590-s.camX*.17+12*sin(i+s.t))%1370-43;
      const py=s.camY+((i*207-s.t*(16+i%22)-s.camY*.4)%810+810)%810-45;
      const light=.5+.45*sin(i*133.9+s.t*1.46);
      glow(px,py,8,'#ffbd44',light*.58);
      c.fillStyle='#ffefba';c.fillRect(px,py,.8+light,1+light*2);
    }
    // A second, closer colonnade supports each walking span.
    for(const i of [22,23]){
      const p=level.platforms[i];
      c.save();c.globalAlpha=.45;
      for(const u of [56,p.w-145]){
        const left=p.x+u+(s.camX+640-p.x-u)*.08;
        for(let a=0;a<6;a++)c.drawImage(sheet,1226,125,330,645,left,p.y+49+a*320,162,321);
      }
      c.restore();
    }
    // The higher gate hangs from the vault by a pair of chains. Leave the
    // open space underneath readable as a route through the rising bubbles.
    for(const x of [7140,7472]){
      for(let y=982;y>s.camY-32;y-=24){
        c.drawImage(images['details.png'],750,43,37,73,x-8,y-25,16,27);
      }
    }
    for(let i=0;i<35;i++){
      const x=6830+(593*i)%939+15*sin(s.t*1.86+.6*i);
      const u=(s.t*(.22+i%5*.017)+i*.14159)%1,y=2460-810*u;
      if(abs(x-s.camX-640)>680||abs(y-s.camY-360)>395)continue;
      const r=3+i%10;
      c.save();c.globalAlpha=.67*sin(PI*u);
      c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle='#a6ebff54';c.fill();
      c.strokeStyle='#fcd6ff';c.lineWidth=1.5;c.stroke();
      c.beginPath();c.arc(x,y,r*.73,-2.88,-1.9);c.strokeStyle='#fff';c.lineWidth=2.4;c.stroke();
      c.restore();
    }
    if(s.safe.p.i!==24)trail(s);
  }
  function trail(s){
    const climbing=s.boots&&s.safe.p.i===23;
    const points=climbing?[[8195,1870],[8272,1762],[8343,1680],[8220,1430],[8106,1246],[7990,1164],[7852,1025],[7680,893],[7525,903]]:
      [[6620,2414],[6720,2344],[6820,2252],[6920,2228],[7020,2088],[7150,1998],[7250,1834],[7350,1745],[7475,1719],[7600,1743],[7730,1773],[7860,1814]];
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],q=.5+.5*cos(5*s.t-i*.81);
      if(abs(s.camX+640-x)>690||abs(s.camY+360-y)>410)continue;
      const pink=i>=(climbing?6:5);
      glow(x,y,27,pink?'#fe8ed4':'#ffe75b',.32+q*.5);
      c.save();c.translate(x,y+4*sin(i+s.t*2));
      c.beginPath();c.arc(0,0,4+q*3,0,2*PI);
      c.fillStyle=pink?'#ffc2f2':'#fff79c';c.fill();
      c.lineWidth=2;c.strokeStyle=pink?'#873476':'#ab5d24';c.stroke();
      c.restore();
    }
  }
  function walls(s){
    for(const w of level.walls){
      const {x,y,h,kind}=w,b=w.w;
      if(x>s.camX+1330||x+b<s.camX-50||y>s.camY+740||y+h<s.camY)continue;
      const [u,width]=columns[kind],scale=b/width;
      const draw=(v,sh,offset,dh)=>c.drawImage(sheet,u-52,v,width+104,sh,x-52*scale,y+offset,b+104*scale,dh);
      const cap=min(h*.16,98*scale),foot=min(h*.18,129*scale);
      draw(36,98,0,cap+1);
      const n=ceil((h-cap-foot)/(651*scale*1.2)),len=(h-cap-foot)/n;
      for(let j=0;j<n;j++)draw(133,643,cap+j*len,len+1);
      draw(775,129,h-foot,foot);
      if(kind==='plain')continue;
      const hot=kind==='gold'&&s.boots,col=hot?'#ffdf51':'#8cfbff';
      for(const side of [-1,1]){
        const edge=x+(side>0?b:0);
        c.save();c.lineWidth=hot?4:2;
        c.globalAlpha=hot?.85:.52;c.shadowColor=col;c.shadowBlur=10;c.strokeStyle=col;
        c.beginPath();c.moveTo(edge,y+cap*.35);c.lineTo(edge,y+h-foot*.48);c.stroke();
        if(hot||kind==='silver'){
          for(let i=0;i<4;i++){
            const yy=y+h*((s.t*-.24+i*.25)%1+1)%h;
            glow(edge,yy,18,col,.61);
          }
        }
        c.restore();
      }
    }
    if(s.wall)glow(s.x+(s.x<s.wall.x?20:-20),s.y-34,55,s.boots?'#ffcd4c':'#59ffff',.8);
    if(s.kick)for(let i=0;i<6;i++){
      const u=i/6;
      star(s.x-s.kickDir*(18+u*78),s.y+u*133,.26*(1-u*.61),s.t*4+i);
    }
  }
  function front(s){
    // Slow banks of cloud below each checkpoint indicate a soft fall.
    const y=s.safe.y+108;
    if(y<s.camY+720){
      const g=c.createLinearGradient(0,y,0,y+190);
      g.addColorStop(0,'#927ad800');g.addColorStop(.58,'#b598e996');g.addColorStop(1,'#f8d8ee');
      c.fillStyle=g;c.fillRect(s.camX,y,1280,400);
    }
  }
  return {back,front,walls};
};
