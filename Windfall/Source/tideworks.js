// Gilded sluice, frozen shell and the bell's three enamel inlays.
window.makeTideworks=(c,s,trip,sheet,{glow,star,box,text})=>{
  const {PI,sin,cos,min,max,abs}=Math,tau=2*PI;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const visible=x=>abs(x-s.camX-640)<850;
  function oval(x,y,w,h,fill,edge,n){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=n;c.stroke()}
  }
  function wheel(){
    const v=still.matches?0:max(0,1-s.riseAge/.34);
    c.save();c.translate(17228,1868+164*v*v*v);
    c.globalAlpha*=1-v;
    c.drawImage(sheet,24,600,530,420,-111.3,-30.24,222.6,176.4);
    if(!still.matches)c.rotate(s.riseAge*.59);
    c.drawImage(sheet,79,0,624,600,-124.8,-118.4,249.6,240);
    c.restore();
  }
  function chime(t){
    c.save();c.translate(19560,1644);
    if(s.trio)c.globalAlpha*=min(1,max(0,1-s.trio/.34,(s.trio-3.9)/.4));
    if(s.bellRung)glow(0,0,164,'#fff588',.85);
    c.rotate(s.bellRung?.09*sin(t*5):.034*sin(t*2));
    c.drawImage(sheet,789,3,680,568,-102,-96.8,204,170.4);
    ['#4ffff2','#c1dcff','#ff8aed'].forEach((color,i)=>{
      if(![s.tideRaised,s.tideFrozen,s.bellRung][i])return;
      const x=(i-1)*27;
      glow(x,4,30,color,.76);oval(x,4,7.6,7.6,color);oval(x-2,1,2.7,2.7,'#fff');
    });c.restore();
  }
  function shell(x,y,w){c.drawImage(sheet,1088,644,376,324,x-w/2,y-w*.431,w,w*.862)}
  function curl(t){
    const x=s.stoneX;
    if(visible(18550))oval(18550,2007,51,9,'#fff07b68','#ffeb8d',3);
    if(!visible(x))return;
    if(s.shell){
      const y=1937+sin(t*4)*6;
      glow(x,y,74,'#ffec74',.91);shell(x,y,68);
    }else{
      if(!s.stoneShot){
        box(x-90,1840,180,36,14,'#122340e8','#75fff2',2);
        text('Splash  •  Surf →',x,1857,18,'#fff6c3');
      }
      c.save();c.translate(x,1971);c.rotate(-s.stoneV*.0001);
      c.drawImage(sheet,590,610,392,386,-41,-41,82,82);
      c.restore();
    }
  }
  function badge(x){
    box(x,105,60,52,14,'#171637df','#ffdf97',1.5);
    shell(x+30,131,50);
  }
  function back(){
    const t=still.matches?0:s.t;
    if(s.tideRaised&&visible(17228))wheel();
    if(visible(19560))chime(t);
    if(s.tideFrozen)curl(t);
    if(s.waterFriend&&!s.tideRaised){
      for(let i=0;i<4;i++){
        const u=(t*.76+i*.25)%1;
        c.save();c.globalAlpha=sin(u*PI);
        const x=16555,y=2230-190*u;
        c.beginPath();c.moveTo(x-17,y+7);c.lineTo(x,y-6);c.lineTo(x+17,y+7);
        c.strokeStyle='#ecffff';c.lineWidth=6;c.stroke();c.restore();
      }
    }
  }
  function front(){
    const b=trip.tide.bellPosition();
    if(!b)return;
    glow(b.x,b.y,58,'#ff87ed',.74);
    oval(b.x,b.y,26,25,'#e155f476','#fff6d2',3);
    oval(b.x-9,b.y-10,6,5,'#fff');
    for(let i=0;i<5;i++)star(b.x+36*cos(5*s.t+i*tau/5),b.y+36*sin(5*s.t+i*tau/5),.21,s.t);
  }
  function gate(g){
    const left=g.to===13;
    box(g.x-83,g.y-288,166,34,12,'#171637ea',left?'#62ffe1':'#83ccff',2);
    text(left?s.waterFriend?'Tideheart':'Find Splash':'Windfall',g.x,g.y-271,18,'#fff9d9');
  }
  return {back,front,gate,badge};
};
