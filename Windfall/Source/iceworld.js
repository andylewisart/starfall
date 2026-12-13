// Painted glacier, distant city and near crystals each travel on their own plane.
window.makeIceWorld=(c,images,level)=>{
  const {min,max,sin,cos,PI,floor,abs}=Math;
  const clamp=x=>max(0,min(1,x)),wrap=(x,m=1)=>x-floor(x/m)*m;
  const hash=i=>wrap(sin(i*312.773+.05)*7321.537);
  const W=1280,H=720,city=images['icekingdom.png'];
  function surface(w,h,draw){
    const a=document.createElement('canvas');
    a.width=w;a.height=h;draw(a.getContext('2d'));return a;
  }
  const halo=tint=>surface(128,128,g=>{
    const q=g.createRadialGradient(64,64,0,64,64,64);
    for(const [u,a] of [[0,'ff'],[.15,'af'],[.4,'54'],[.72,'13'],[1,'00']])q.addColorStop(u,tint+a);
    g.fillStyle=q;g.fillRect(0,0,128,128);
  });
  const mint=halo('#61faff'),gold=halo('#ffbd5d'),violet=halo('#a294ff');
  const star=new Path2D('M0 -1Q.055 -.06 .69 0Q.055 .06 0 1Q-.055 .06 -.69 0Q-.055 -.06 0 -1');
  function light(tile,x,y,rx,ry,strength){
    if(strength<.005)return;
    c.save();c.globalAlpha*=clamp(strength);c.globalCompositeOperation='lighter';
    c.drawImage(tile,x-rx,y-ry,2*rx,2*ry);c.restore();
  }
  function glint(x,y,r,angle=0){
    if(r<.48)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    c.fillStyle='#fffff4';c.fill(star);c.restore();
  }
  const rays=surface(550,690,g=>{
    const q=g.createLinearGradient(0,0,0,690);
    q.addColorStop(0,'#85fcff00');q.addColorStop(.14,'#b0fffe9e');q.addColorStop(1,'#8fcdff00');
    g.fillStyle=q;
    for(let i=0;i<48;i++){
      const x=(hash(i)-.5)*426,w=3+hash(i+85)**3*63;
      g.globalAlpha=.05+.18*hash(i+50);
      g.beginPath();g.moveTo(275+x*.36-w*.26,0);g.lineTo(275+x*.36+w*.26,0);
      g.lineTo(275+x+w,690);g.lineTo(275+x-w,690);g.fill();
    }
  });
  function beam(x,y,a,w,gain){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=gain;
    c.translate(x,y);c.rotate(a);c.scale(w,1.28);
    c.drawImage(rays,-275,0);c.restore();
  }
  const sheet=surface(1536,1024,g=>{
    const raw=images['icefall.png'];
    g.drawImage(raw,0,0);
    g.globalCompositeOperation='destination-in';g.drawImage(raw,0,0);
    g.globalCompositeOperation='source-over';g.drawImage(g.canvas,0,0);
  });
  // The wider central span leaves room to see the doorway behind Lorelei.
  const cascade=surface(712,1000,g=>{
    g.clip(new Path2D('M0 0H638V281H669V497H712V1000H0Z'));
    g.drawImage(sheet,0,0,315,1000,0,0,248,1000);
    g.drawImage(sheet,315,0,170,1000,248,0,216,1000);
    g.drawImage(sheet,485,0,304,1000,464,0,248,1000);
  });
  // Keep the cave frame darker than the playable ice and the portal.
  const frieze=surface(840,1024,g=>{
    g.clip(new Path2D('M0 0H840V1024H91V471H36V277H0Z'));
    g.drawImage(sheet,-696,0);
    g.globalCompositeOperation='source-atop';
    g.fillStyle='#0b14436c';g.fillRect(0,0,840,1024);
  });
  const doorway=new Path2D('M-41 2V-130Q-41 -183 0 -212Q41 -183 41 -130V2Z');
  function waterfall(x,y,t,active){
    const pulse=.5+.5*sin(t*2.3);
    c.save();c.translate(x,y);
    light(mint,0,-236,253,372,.17+.07*pulse);
    c.drawImage(cascade,-178,-472,356,494);
    c.save();c.clip(doorway);
    if(!active){
      c.drawImage(sheet,331,238,133,110,-43,-217,86,223);
      c.fillStyle='#1025667b';c.fillRect(-45,-220,90,230);
    }else{
      light(mint,0,-22,76,210,.58+.22*pulse);
      light(violet,-21,-111,56,127,.39);
      for(let i=0;i<17;i++){
        const u=wrap(t*(.17+.19*hash(i))+hash(i+23));
        const dx=24*sin(i+u*4),dy=-11-u*165;
        light(i%3?mint:gold,dx,dy,7,19,.56*sin(PI*u));
        glint(dx,dy,3.6*sin(PI*u));
      }
    }
    c.restore();
    // Send narrow glints down individual ice ribs instead of moving the ice.
    for(let j=0;j<24;j++){
      const v=wrap(hash(54+j)+t*(.25+.2*hash(j)));
      const dx=(53+hash(j+11)*35)*(j%2?1:-1),dy=-313+v*290;
      light(mint,dx,dy,4,19,.36*sin(v*PI));glint(dx,dy,3.6*sin(v*PI)**6);
    }
    light(gold,0,-416,53,60,.21+.39*pulse);
    glint(0,-416,4+14*pulse**4,.23*sin(t));
    if(active){
      light(mint,0,-12,146,39,.56+.31*pulse);
      light(gold,0,-207,65,64,.38+.23*pulse);
      glint(0,-207,15-10*pulse);
    }else{
      light(violet,0,-107,76,112,.32+.18*pulse);
      glint(0,-107,8+10*pulse,.31*sin(t));
    }
    c.restore();
  }

  // A few points of warm light follow the actual windows and spires in the painting.
  const lamps=[[125,384],[153,394],[451,500],[592,465],[939,382],[1100,318],
    [1210,245],[1301,308],[1408,294],[1435,164],[1550,277],[1631,246]];
  function distant(cx,cy,t){
    const pan=clamp((cx-10000)/3820),depth=clamp((cy-600)/1500);
    const z=1.12,x=cx-28-(city.width*z-W-56)*pan,y=cy-3-226*depth**1.45;
    c.drawImage(city,x,y,city.width*z,city.height*z);
    const horizon=y+704*z;
    for(let v=0;v<cy+H-horizon;v+=4){
      const d=(1.2+.017*v)*(sin(v*.49+t*1.7)+.71*cos(v*.88-t*2.9));
      c.drawImage(city,(cx-x)/z+d,704+v/z,W/z,4.25/z,cx,horizon+v,W,4.5);
    }
    const q=c.createLinearGradient(0,cy,0,cy+H);
    for(const [f,tint] of [[0,'#100a382c'],[.24,'#0b1d5228'],[.62,'#080d4675'],[1,'#060b37a0']])q.addColorStop(f,tint);
    c.fillStyle=q;c.fillRect(cx,cy,W,H);
    for(const [u,v] of lamps){
      const a=x+u*z,b=y+v*z,p=.5+.5*cos(u+t*1.6);
      if(a<cx-70||a>cx+W+70)continue;
      light(gold,a,b,32,53,.27+.23*p);glint(a,b,7*p**8);
    }
    const swing=.047*sin(t*.48);
    light(mint,x+401*z,y+126*z,334,111,.13+.06*sin(t*.62));
    beam(x+224*z,y+176*z,-.86+swing,1.2,.49);
    beam(x+883*z,y-85,.28+swing,.79,.22);
    beam(x+1570*z,y-42,.54-swing,1.18,.26);
  }
  function snow(cx,cy,t,near){
    const rate=near?1.27:.54;
    for(let i=0;i<(near?16:77);i++){
      const a=hash(i+rate),phase=t*(.31+a)+i*25;
      const x=cx+wrap(1460*hash(i+97)-cx*rate+(27+55*a)*t*rate+sin(phase)*34,1460)-90;
      const y=cy+wrap(810*hash(i+184)-cy*rate+(14+23*a)*t*rate+cos(phase*.86)*11,810)-45;
      const r=(near?2.35:1.23)*(.57+a),shine=(.5+.5*sin(phase*3))**4;
      c.save();c.globalAlpha=.28+.54*shine;c.fillStyle='#e2ffff';
      c.beginPath();c.ellipse(x,y,r,.65*r,-.6+.6*sin(phase),0,2*PI);c.fill();c.restore();
      if(shine>.45){light(mint,x,y,8*r,8*r,.38*shine);glint(x,y,3*r*shine,.16)}
    }
  }
  function back(s){
    const {camX:cx,camY:cy,t}=s;
    c.save();
    distant(cx,cy,t);
    const drift=(cx-10000)*.58;
    for(let i=floor(drift/534);i<=floor(drift/534)+3;i++){
      const x=cx+i*534-drift+138;
      const y=cy+781-(cy-600)*.16+80*sin(i*1.74);
      c.save();c.globalAlpha=.57;c.translate(x,y);c.scale(i%2?-1:1,1);
      c.drawImage(frieze,91,522,749,480,-372,0,744,484);c.restore();
    }
    if(cy+H>2660){
      const q=c.createLinearGradient(0,2672,0,2790);
      q.addColorStop(0,'#36f7ff00');q.addColorStop(.25,'#82ffffae');q.addColorStop(1,'#041848aa');
      c.fillStyle=q;c.fillRect(cx,2672,W,180);
      for(let i=0;i<57;i++){
        const x=cx+wrap(i*167.45-cx*.83+19*sin(t*2.3+i),1420)-70;
        const y=2700+hash(i)*33+1.6*cos(t*3+i);
        c.fillStyle='#e2ffff85';c.beginPath();c.ellipse(x,y,7+19*hash(i+42),.88,0,0,2*PI);c.fill();
      }
    }
    snow(cx,cy,t,false);c.restore();
  }
  function front(s){
    const {camX:cx,camY:cy,t}=s;
    c.save();
    // Leave the centre and the flight path clear, even above the usual camera ceiling.
    for(const side of [-1,1]){
      const x=cx+640+side*(628+47*cos(.004*cx+side));
      const y=cy-71+24*sin(cy*.006+side);
      c.save();c.translate(x,y);c.scale(-side,1);
      c.globalAlpha=1-clamp((228-abs(s.x-x))/146)*clamp((cy+247-s.y)/113);
      c.drawImage(frieze,0,0,840,469,-304,0,520,260);
      light(gold,13,203,62,69,.64+.14*sin(t*5+side));glint(13,203,6);
      c.restore();
    }
    snow(cx,cy,t,true);c.restore();
  }
  return {back,front,waterfall};
};
