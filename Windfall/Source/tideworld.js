// Tideheart. The palace is far away, the canal and landings are in world space.
window.makeTideWorld=(c,images,level)=>{
  'use strict';
  const {max,min,sin,cos,abs,PI,floor}=Math,turn=PI*2;
  const clamp=v=>min(1,max(0,v)),fract=x=>x-floor(x);
  const hash=i=>fract(sin(i*74.287+.52)*3624.11);
  const ease=x=>1-(1-clamp(x))**3;
  const [entry,bridge,channel,point,shrine]=level.platforms.slice(34,39);
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const palace=images['tidepalace.png'],ice=images['ice-terrain.png'];
  const W=1280,H=720,sea=2350;
  const visible=(s,x,w)=>x<s.camX+W+16&&x+w>s.camX-16;
  function tile(w,h,paint){
    const a=document.createElement('canvas');
    a.width=w;a.height=h;paint(a.getContext('2d'));return a;
  }
  const light=hue=>tile(128,128,g=>{
    const q=g.createRadialGradient(64,64,0,64,64,64);
    for(const [u,a] of [[0,'ff'],[.23,'a8'],[.58,'36'],[1,'00']])q.addColorStop(u,hue+a);
    g.fillStyle=q;g.fillRect(0,0,128,128);
  });
  const sun=light('#ffb453'),mist=light('#8efdec'),bloom=light('#ff5c97');
  function glow(image,x,y,rx,ry,gain){
    if(gain<.01)return;
    c.save();c.globalAlpha*=gain;c.globalCompositeOperation='lighter';
    c.drawImage(image,x-rx,y-ry,2*rx,2*ry);c.restore();
  }
  const flare=new Path2D('M0 -1 Q.07 -.08 .71 0 Q.07 .08 0 1 Q-.07 .08 -.71 0 Q-.07 -.08 0 -1');
  function glint(x,y,r,color='#fffddf'){
    if(r<.55)return;
    c.save();c.fillStyle=color;c.translate(x,y);c.scale(r,r);c.fill(flare);c.restore();
  }
  // Paint the irregular fingers of daylight only once.
  const rays=tile(570,900,g=>{
    const q=g.createLinearGradient(0,0,0,900);
    q.addColorStop(0,'#fff1c000');q.addColorStop(.24,'#fff7c1ab');q.addColorStop(1,'#a7fffa00');
    g.fillStyle=q;
    for(let i=0;i<55;i++){
      const x=hash(i+204)*470-235,w=2+48*hash(i+23)**2;
      g.globalAlpha=.06+.17*hash(i+18);
      g.beginPath();g.moveTo(285+(x-w)*.38,0);g.lineTo(285+(x+w)*.38,0);
      g.lineTo(285+x+w,900);g.lineTo(285+x-w,900);g.fill();
    }
  });
  function shaft(x,y,angle,gain){
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalCompositeOperation='lighter';c.globalAlpha=gain;
    c.drawImage(rays,-285,-100);c.restore();
  }
  function dust(s,t,near){
    const speed=near?1.2:.55;
    c.save();
    for(let i=0;i<(near?9:53);i++){
      const a=i+speed,p=a+t*(.43+hash(i));
      const x=s.camX+1440*fract(hash(a)+(-s.camX*speed+t*24*speed+31*sin(p))/1440)-80;
      const y=s.camY+850*fract(hash(a+31)+(-s.camY*speed-t*15*speed+20*cos(p))/850)-65;
      const pulse=(.5+.5*sin(2.1*p))**3;
      c.globalAlpha=.17+.52*pulse;c.fillStyle=i%3?'#ffeaac':'#9affef';
      if(near){
        c.beginPath();c.ellipse(x,y,4+3*hash(i),2,sin(p)*1.2,0,turn);c.fill();
      }else{
        c.fillRect(x,y,2,2);glint(x,y,7*pulse);
      }
    }
    c.restore();
  }
  // Highlight the painted falls, windows and lanterns in the moving panorama.
  const falls=[[254,151,277,633,40],[734,433,760,561,50],[931,267,954,459,54],
    [1037,106,1061,295,28],[1434,456,1420,619,54],[1577,382,1559,527,32],[1724,506,1708,619,49]];
  const lights=[[121,213],[206,357],[322,457],[445,491],[174,555],
    [1492,254],[1595,321],[1644,277],[1693,325],[1722,281]];
  function panorama(s,t){
    const {camX:cx,camY:cy}=s;
    const u=clamp((cx-16000)/2920),v=clamp((cy-250)/1800);
    const z=1.255,dx=18+(palace.width*z-W-36)*u,dy=4+v*v*(346-211*u);
    c.save();c.translate(cx-dx,cy-dy);c.scale(z,z);
    c.drawImage(palace,0,0);
    const horizon=660,visibleDepth=(dy+H)/z-horizon;
    for(let i=0;i<visibleDepth;i+=4){
      const d=(1+.024*i)*(sin(i*.21+t*1.8)+cos(i*.75-t*2));
      c.drawImage(palace,dx/z+d,horizon+i,W/z,4,dx/z,horizon+i,W/z,4.3);
    }
    for(const [ax,ay,bx,by,w] of falls){
      if(ax*z<dx-60||ax*z>dx+W+60)continue;
      for(let i=0;i<17;i++){
        const q=fract(t*(.32+.36*hash(83+i))+hash(i)),e=q**1.34;
        const x=ax+(bx-ax)*q+(hash(i+49)-.5)*w+2*sin(i+q*5);
        glow(mist,x,ay+(by-ay)*e,2+2*hash(i),6+17*q,.51*sin(PI*e));
      }
      glow(mist,bx,by,w*1.2,28,.19+.08*sin(t*2+ax));
    }
    for(const [x,y] of lights){
      if(x*z<dx-65||x*z>dx+W+65)continue;
      const q=.5+.5*sin(x+1.45*t);
      glow(sun,x,y,41,49,.27+.24*q);glint(x,y,10*q**5);
    }
    c.restore();
    const shade=c.createLinearGradient(0,cy,0,cy+H);
    for(const [u,tint] of [[0,'#0324401e'],[.27,'#07173d18'],[.63,'#071e3e74'],[1,'#03173884']])
      shade.addColorStop(u,tint);
    c.fillStyle=shade;c.fillRect(cx,cy,W,H);
    const swing=.03*sin(.38*t);
    shaft(cx+740-u*827,cy-100,.55+swing,.36);
    shaft(cx+2160-u*1185,cy-60,.63-swing,.49);
    // A closer, shadowed arcade passes well behind the playable islands.
    const far=545-(cy-1500)*.31;
    for(let i=0;i<7;i++){
      const x=291+501*i-(cx-16000)*.68;
      if(x< -185||x>W+185)continue;
      const y=far+115*sin(i*1.78+.1);
      c.save();c.globalAlpha=.28;
      c.drawImage(sheet,831,508,239,136,cx+x-121,cy+y,242,136);
      c.drawImage(sheet,916,639,69,79,cx+x-34,cy+y+135,68,476);
      c.restore();
    }
  }
  // Soft atlas fringes disappear on the transparent edges without pixel reads.
  const sheet=tile(1536,1024,g=>{
    const raw=images['tide-terrain.png'];
    g.drawImage(raw,0,0);g.globalCompositeOperation='destination-in';g.drawImage(raw,0,0);
    g.globalCompositeOperation='source-over';g.drawImage(g.canvas,0,0);
  });
  const canopy=tile(735,218,g=>{
    g.drawImage(sheet,13,798,735,218,0,0,735,218);
    const fade=g.createLinearGradient(572,0,733,0);
    fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
    g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,735,218);
  });
  function foliage(x,y,w,flip=false){
    c.save();c.translate(x,y+w*.042);if(flip)c.scale(-1,1);
    c.drawImage(sheet,410,530,363,240,-w/2,-w*.66,w,w*.66);c.restore();
  }
  function lantern(x,y,w,t){
    c.drawImage(sheet,44,513,300,254,x-w/2,y-w*.846,w,w*.846);
    const power=.5+.5*sin(t*1.9+x);
    glow(sun,x,y-w*.39,w*.48,w*.48,.53+.21*power);
    glint(x,y-w*.39,8+power**4*9);
  }
  function pillar(x,y){
    c.drawImage(sheet,916,640,69,76,x-31,y+103,62,sea-y);
    c.drawImage(sheet,845,509,212,136,x-95,y+13,190,122);
    glow(mist,x,y+88,49,43,.45);
  }
  function terrace(p,y,height,t){
    c.drawImage(sheet,10,69,1516,254,p.x,y-height*.06,p.w,height);
    for(const u of [169,365,562,758,956,1152,1349]){
      const x=p.x+p.w*(u-10)/1516;
      const k=.5+.5*cos(t*1.83+u);
      glow(mist,x,y+height*.40,18,23,.22+.34*k);
      glint(x,y+height*.40,k**6*8);
    }
  }
  // Pink silk and gilt tips mark the run-up for Pip.
  function pennant(x,y,t){
    c.save();c.translate(x,y);
    c.fillStyle='#582954';c.fillRect(-4,-125,8,127);
    c.fillStyle='#ffc065';c.fillRect(-3,-125,4,127);
    c.fillStyle='#fff1be';c.fillRect(-2,-125,1,127);
    const hem=u=>sin(u*5.4-t*4)*7*u+6*u*u;
    const q=c.createLinearGradient(0,0,72,0);
    q.addColorStop(0,'#be195d');q.addColorStop(.37,'#ff8dcc');q.addColorStop(.7,'#e32891');q.addColorStop(1,'#ff7dba');
    c.beginPath();
    for(let i=0;i<=20;i++){
      const u=i/20;c.lineTo(2+u*73,-119+hem(u)+15*u);
    }
    for(let i=20;i>=0;i--){
      const u=i/20;c.lineTo(2+u*73,-84+hem(u)-20*u);
    }
    c.closePath();c.fillStyle=q;c.fill();c.lineWidth=1.6;c.strokeStyle='#ffe1a3';c.stroke();
    glint(21,-103+hem(.28),9);glow(bloom,23,-102,64,46,.26);
    c.fillStyle='#ffd497';c.beginPath();c.arc(0,-125,7,0,turn);c.fill();
    glow(sun,0,-125,32,33,.53);glint(0,-126,6);
    c.drawImage(sheet,845,508,212,203,-28,-49,56,54);
    c.restore();
  }
  function land(s,t){
    if(visible(s,entry.x,entry.w)){
      foliage(16043,entry.y,201);foliage(16443,entry.y,128,true);lantern(16362,entry.y,103,t);
      foliage(17024,entry.y,161);
      c.drawImage(sheet,12,332,1512,184,entry.x,entry.y-12,entry.w,150);
    }
    if(s.tideRaised&&visible(s,bridge.x,bridge.w)){
      const q=still?.matches?1:ease((s.riseAge??1)/.34);
      const y=bridge.y+(1-q)*164;
      c.save();c.globalAlpha=.68+q*.32;
      terrace(bridge,y,104,t);
      foliage(16246,y,121);lantern(16330,y,88,t);
      c.restore();
      if(q<1)glow(mist,bridge.x+600,bridge.y,698,11,.79*(1-q));
    }
    if(visible(s,point.x,point.w)){
      pillar(18386,point.y-1);pillar(18736,point.y-1);
      foliage(18332,point.y,138);lantern(18414,point.y,82,t);
      pennant(18583,point.y,t);pennant(18718,point.y,t+.45);
      c.drawImage(sheet,12,331,751,184,point.x,point.y-12,point.w,136);
    }
    if(visible(s,shrine.x,shrine.w)){
      for(const x of [19399,19644,19886,20083])pillar(x,shrine.y);
      foliage(19303,shrine.y,157);lantern(19375,shrine.y,118,t);
      foliage(20118,shrine.y,208,true);
      c.drawImage(sheet,1194,503,279,262,20040,shrine.y-124,135,127);
      terrace(shrine,shrine.y,149,t);
      glint(20061,shrine.y-101,8+4*sin(t*2));
    }
  }
  // Falling curtains spill from the high canal into the lower lagoon.
  const silk=tile(240,342,g=>{
    const q=g.createLinearGradient(0,0,0,342);
    q.addColorStop(0,'#1bcbbf');q.addColorStop(.16,'#27efdd99');q.addColorStop(.81,'#8feae884');
    q.addColorStop(1,'#e7ffff11');g.fillStyle=q;
    for(let i=0;i<101;i++){
      const x=6+hash(i+12)*228,w=3+hash(i+44)*16;
      g.globalAlpha=.09+.57*hash(i+90);
      g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);
      g.lineTo(x*1.08+w-8,342);g.lineTo(x*1.08-8,342);g.fill();
    }
    g.globalCompositeOperation='source-atop';g.globalAlpha=.45;
    g.drawImage(palace,733,445,43,105,0,12,240,330);
    g.globalCompositeOperation='destination-in';
    const v=g.createLinearGradient(0,0,0,342);
    v.addColorStop(0,'#fff');v.addColorStop(.78,'#ffffffbb');v.addColorStop(1,'#fff0');
    g.fillStyle=v;g.fillRect(0,0,240,342);
  });
  function spill(x,y,width,t){
    const h=sea-y;
    c.drawImage(silk,x,y,width,h);
    for(let i=0;i<21;i++){
      const q=fract(hash(i+17)+t*(.83+hash(i+91)*.5));
      const a=x+width*(.06+.87*hash(i))+.02*width*sin(4*q+i);
      const b=y+h*(q*.39+.61*q*q);
      glow(mist,a,b,2+3*hash(i+14),19+38*q,sin(q*PI)*.8);
      glint(a,b,3*sin(q*PI)**4);
    }
    glow(mist,x+width/2,sea-8,width*.86,36,.58);
    for(let i=0;i<6;i++){
      const q=fract(i/6+t*.72);
      glow(mist,x+width*hash(i+81),sea-34*q,48,14+23*q,.48*sin(q*PI));
    }
  }
  const stream=tile(900,117,g=>{
    g.drawImage(palace,355,667,981,180,0,0,900,117);
    const q=g.createLinearGradient(0,0,0,117);
    q.addColorStop(0,'#acfff9');q.addColorStop(.08,'#00d7bd6a');
    q.addColorStop(.47,'#00788aaa');q.addColorStop(1,'#0c3756');
    g.fillStyle=q;g.fillRect(0,0,900,117);
    const v=g.createLinearGradient(0,0,0,117);
    v.addColorStop(0,'#fff');v.addColorStop(.26,'#ffffffec');v.addColorStop(1,'#fff0');
    g.fillStyle=v;g.globalCompositeOperation='destination-in';g.fillRect(0,0,900,117);
  });
  function crossing(s,t){
    if(!s.tideRaised||!visible(s,channel.x,channel.w))return;
    const {x,y,w}=channel,age=still?.matches?1:(s.freezeTideAge??1);
    const filled=still?.matches?1:ease((s.riseAge??1)/.44);
    const freeze=s.tideFrozen?clamp(age/.32):0;
    if(freeze<1){
      const wave=u=>y+4*sin(u*.027-4*t)+2*sin(u*.084-6*t);
      c.save();c.beginPath();
      for(let u=0;u<w+6;u+=5)c.lineTo(x+u,wave(u));
      c.lineTo(x+w,sea+10);c.lineTo(x,sea+10);c.clip();
      c.globalAlpha=filled*(1-freeze);
      for(const [offset,width] of [[-36,200],[139,58],[300,286],[548,95],[747,169]])
        spill(x+offset,y-7,width,t+offset);
      for(let i=-6;i<111;i+=4){
        const dx=6+4*sin(2*t+i*.25);
        c.drawImage(stream,dx,i+6,880,4,x,y+i,w,4.3);
      }
      c.lineCap='round';
      for(let i=0;i<69;i++){
        const u=fract(hash(i)+t*(.073+.17*hash(i+7)))*w;
        c.beginPath();c.lineWidth=1+1.6*hash(i+4);
        for(let j=0;j<7;j++){
          const a=u+j*(1+4*hash(i+9));
          c.lineTo(x+a,wave(a)+26*hash(i+61)**4+2*sin(t*3+i+j*.7));
        }
        c.strokeStyle=i%3?'#e9ffffbf':'#8bffe6ba';c.stroke();
      }
      c.restore();
    }
    if(!s.tideFrozen)return;
    // Show the whole solid contact line at once. Facets follow the wave front.
    c.save();
    c.globalAlpha=.44;c.drawImage(ice,13,572,1510,190,x,y-9,w,120);
    c.globalAlpha=1;
    if(freeze<1){
      const edge=x+freeze*(w+63);
      glow(mist,edge,y,95,82,.87);
      c.beginPath();c.moveTo(x,y-9);
      for(let j=0;j<18;j++)c.lineTo(edge-60*hash(63+j),y-9+j*8);
      c.lineTo(x,y+125);c.closePath();c.clip();
    }
    c.drawImage(ice,13,572,1510,190,x,y-9,w,120);c.restore();
    for(let i=0;i<21;i++){
      const px=x+hash(i)*w,shine=(.5+.5*sin(t*2.7+i*81))**5;
      glint(px,y-1+23*hash(i+8),shine*13);
      if(age<1.15){
        const u=clamp((age-.29*(px-x)/w)/.86);
        glint(px+8*sin(5*u+i),y-u*(48+87*hash(i+4)),11*sin(PI*u));
      }
    }
  }
  function lagoon(s,t){
    const depth=s.camY+H-sea;
    if(depth<=-23)return;
    const x=s.camX,pan=(x-16000)/2920,offset=12+pan*770;
    c.save();c.beginPath();
    for(let i=-8;i<=W+9;i+=8){
      const u=i+x;c.lineTo(u,sea+3*sin(.024*u+t*2.4)+1.6*cos(.062*u-t*3));
    }
    c.lineTo(x+W,sea+500);c.lineTo(x,sea+500);c.clip();
    c.globalAlpha=.88;
    for(let j=-6;j<=depth;j+=6){
      const flow=8*sin(t*2+j*.17)+4*cos(t*1.3-j*.74);
      c.drawImage(palace,offset+flow,670+.394*j,1033,2.6,x,sea+j,W,6.25);
    }
    c.globalAlpha=1;
    const q=c.createLinearGradient(0,sea-6,0,sea+240);
    q.addColorStop(0,'#bcfff1e7');q.addColorStop(.044,'#36eddb70');
    q.addColorStop(.45,'#0423428e');q.addColorStop(1,'#051739de');
    c.fillStyle=q;c.fillRect(x,sea-7,W,480);
    for(let i=0;i<50;i++){
      const px=x+1420*fract(hash(i)-(x+t*28)/1420)-70;
      const py=sea+1+hash(i+37)**3*105+2*sin(4*t+i);
      const pulse=.5+.5*sin(t*2.6+i*50);
      c.fillStyle=i%5?'#dafff9a1':'#ffe6a7ab';
      c.beginPath();c.ellipse(px,py,3+29*pulse,.6+hash(i),0,0,turn);c.fill();
      glint(px,py,7*pulse**5);
    }
    c.restore();
  }
  function back(s){
    const t=still?.matches?0:s.t;
    c.save();panorama(s,t);dust(s,t,false);
    crossing(s,t);land(s,t);c.restore();
  }
  function front(s){
    const t=still?.matches?0:s.t;
    c.save();lagoon(s,t);
    // Short hanging branches only at the far edges, clear of the jump lane.
    for(const side of [-1,1]){
      const x=s.camX+640+side*(743+51*cos(s.camX*.004+side)),y=s.camY-22-18*cos(s.camY*.008);
      c.save();c.translate(x,y);c.scale(-side,1);
      c.globalAlpha=clamp((abs(s.x-x)-140)/133+clamp((s.y-y-120)/87));
      c.drawImage(canopy,-90,0,426,106);
      glow(sun,17,55,37,41,.61+.18*sin(3*t+side));c.restore();
    }
    dust(s,t,true);c.restore();
  }
  return {back,front};
};
