// Background motion is attached to landscape planes. A static camera is
// useful for separating the movement of water and air from camera parallax.
function skyFlight(c,t,place){
  c.save();
  const dusk=place==='sunset';
  // Thin cloud wisps in the high sky. Nearer mountain silhouettes occlude them.
  for(let j=0;j<6;j++){
    const x=((j*393+72+t*7)%2230)-240;
    pool(c,x,134+Math.sin(j*1.6)*104,245,26,'#fff2db',.125);
  }
  const size=dusk?4:6, speed=dusk?56:71;
  const lead=((t*speed+(dusk?1302:704))%2080)-128;
  for(let i=0;i<size;i++){
    const phase=i*2.157, s=10+4*Math.sin(phase);
    const x=lead-i*31+7*Math.sin(t*.73+phase),y=(dusk?177:224)+62*Math.sin(x*.0041+t*.19)+15*Math.cos(phase)+10*Math.sin(t*1.23+phase);
    const beat=Math.sin(t*8.6+phase)*Math.max(0,Math.min(1,Math.sin(t*1.08+phase)*2+.72))-.22;
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(.16*Math.cos(t*1.45+phase));
    c.fillStyle=dusk?'#522b4fc9':'#232547b7';
    c.beginPath();c.moveTo(-.82,.31*beat-.24);
    c.quadraticCurveTo(-.34,.61*beat-.41,0,-.1);
    c.quadraticCurveTo(.32,.61*beat-.38,.89,.62*beat-.24);
    c.quadraticCurveTo(.41,.66*beat-.22,.16,.068);
    c.quadraticCurveTo(.04,.15,-.15,.03);
    c.quadraticCurveTo(-.41,.57*beat-.28,-.82,.31*beat-.24);c.fill();
    c.restore();
  }
  c.restore();
}
function animateLandscape(c,cam,place,t){
  function plane(z){
    c.setTransform(cam.scale,0,0,cam.scale,offsetX+cam.x+cam.dx*z,offsetY+cam.y+cam.dy*z);
  }
  const transform=c.getTransform(),offsetX=transform.e,offsetY=transform.f;
  function river(x,y,w,h,count,tint){
    for(let j=0;j<count;j++){
      const phase=j*3.237, q=(.5+.5*Math.sin(phase*8.6+t*(1.45+j%5)))**4;
      const px=x+(j*.61803%1-.5)*w+Math.sin(t*1.75+j)*5;
      const py=y+h*(j*.87246%1-.5)+1.75*Math.sin(phase+t*1.58);
      if(q<.04)continue;
      c.globalAlpha=.22+q*.77;
      const len=2+q*7;
      c.fillStyle=tint;c.beginPath();c.ellipse(px,py,len,.35+q*.88,.05*Math.sin(phase),0,Math.PI*2);c.fill();
      if(j%4===0){
        pool(c,px,py,len*3,4,tint,q*.42);
        if(j%8===0)twinkle(c,px,py,7*q,.04,tint,q);
      }
    }
    c.globalAlpha=1;
  }
  function fall(x,y,width,height,drift,count){
    for(let j=0;j<count;j++){
      const k=(j*.7236+t*(.72+.16*(j%4))*(height>66?.53:1.86))%1;
      const dx=x+(j*.61803%1)*width,dy=y+height*k*k;
      const p=Math.sin(k*Math.PI),len=Math.min(height*(1-k*k),k*height*.31);
      c.globalAlpha=.68*p;c.strokeStyle=j%2?'#e4fbff':'#8ce9ff';c.lineWidth=.8+(j%4)*.45;
      c.beginPath();c.moveTo(dx+k*drift,dy);c.quadraticCurveTo(dx+k*drift+1,dy+len*.27,dx+k*drift+len*drift/height,dy+len);c.stroke();
      const v=(j*.391+t*.72)%1;
      c.globalAlpha=1;
      pool(c,dx+drift+Math.sin(j)*v*16,y+height-v*height*.43,9+v*15,5+v*9,'#dbf4ff',.27*Math.sin(v*Math.PI));
    }
  }
  c.save();c.globalCompositeOperation='screen';
  if(place==='valley'){
    plane(.36);fall(1210,274,13,60,-4,12);river(1217,255,40,9,14,'#fcffdf');
    plane(.49);fall(1062,386,25,19,-6,7);fall(1078,419,24,19,6,8);
    river(232,440,41,10,12,'#ffedbf');
    plane(.61);river(282,515,51,17,22,'#ffde8f');
    // A wisp of smoke from each of two chimneys, carried into the valley.
    for(const [baseX,baseY] of [[1274,464],[1398,444]])for(let i=0;i<13;i++){
      const q=(t*.183+i/13)%1;
      const x=baseX+36*q*q+Math.sin(t*1.32+q*7+baseX)*5*q;
      pool(c,x,baseY-69*q,4+20*q,6+9*q,'#ffeed3',.24*(1-q));
    }
    plane(.73);fall(1108,583,145,35,4,35);
    river(1157,648,190,41,59,'#ffe397');river(627,606,101,11,13,'#b5fcff');
  }else{
    plane(.62);fall(558,339,23,191,-3,16);fall(527,384,9,115,-7,9);
    plane(.39);
    const k=.5+.5*Math.cos(t*1.85);
    pool(c,1492,117,111,98,'#ffaf34',.21+k*.28);
    twinkle(c,1492,117,26+k*28,t*.12,'#ffe998',.65+.35*k);
    for(let j=0;j<7;j++){
      const a=j*1.8+t*.38,va=Math.max(0,Math.cos(t*1.86+j*5.1));
      twinkle(c,1491+Math.cos(a)*106,125+Math.sin(a)*98,va*9,a,'#ffe8aa',va*.92);
    }
    plane(1);
    river(295,800,112,29,29,'#ffa354');river(453,865,159,35,34,'#ffe678');
    fall(14,607,88,32,-3,12);fall(74,657,76,43,4,9);fall(41,706,51,61,-5,13);
    for(let i=0;i<18;i++){
      const q=(t*.19+i/18)%1;
      pool(c,119+69*q*q+27*Math.sin(t*1.26+i),672-233*q,47+54*q,38+35*q,'#ffbc70',.10*Math.sin(q*Math.PI));
    }
    plane(.9);
    pool(c,885+155*Math.cos(t*.45),657,139,13,'#fee7a7',.27+.11*Math.sin(t*2));
  }
  c.restore();
  // A broad soft moving patch of shade, confined to the far side of the meadow.
  if(place==='valley'){
    c.save();plane(.86);
    pool(c,718+682*Math.sin(.28*t),785+19*Math.sin(t*.39),470,78,'#463261',.135);
    c.restore();
  }
}
function foregroundLife(c,w,h,t,place,strength){
  c.save();c.globalAlpha=strength;
  motes(c,w,h,t,'#ffe784');
  // Sparse loose petals, progressively nearer, drifting with the same breeze.
  const petals=place==='sunset';
  for(let j=0;j<(petals?14:8);j++){
    const s=(h/630)*(1.45+(j%4)*.64),phase=j*2.79;
    const x=((j*.6991+t*(.017+.004*s))%1.12-.06)*w;
    const y=(.26+.78*((j*.368+t*.046)%1)+.043*Math.sin(t*1.67+phase))*h;
    c.save();c.translate(x,y);c.rotate(phase+t*1.46+.61*Math.sin(phase+t*2));
    c.scale(s,s*(.21+.82*Math.abs(Math.sin(phase+t*2.17))));
    c.fillStyle=petals?'#ffcbc2d9':'#fff3c7d3';
    c.beginPath();c.moveTo(-1.8,0);c.quadraticCurveTo(.55,-1.76,1.84,.3);
    c.quadraticCurveTo(-.12,1.31,-1.8,0);c.fill();c.restore();
  }
  c.restore();
}

// Hold the roots on the ledge. The flower tips and the visitor follow the
// same motion at the instant it lands. Wings slow and fold while it feeds.
function wildflowers(c,art,w,h,foot,pan,t,animated,place){
  const narrow=w/h<1.32;
  const width=Math.min(w*.29,h*.415),s=width/663;
  const x=w-width*.27+pan*.58,y=foot+width*.10;
  const wind=animated?.028*Math.sin(t*1.57)+.017*Math.sin(t*2.5):0;
  c.save();c.translate(x,y);c.rotate(wind-.075);
  c.drawImage(art,590,790,663,392,-width/2,-391*s,width,392*s);
  const stem=c.getTransform().transformPoint(new DOMPoint(-88*s,-267*s));
  c.restore();
  if(!animated)return;
  const phase=t%11.8;
  const progress=Math.min(1,Math.max(0,(phase-1.5)/8.1));
  const lift=Math.sin(progress*Math.PI)**2;
  const px=stem.x-width*lift*(.60+.32*Math.cos(1.46*t))+.024*width*Math.sin(t*4)*lift;
  const py=stem.y-width*(.035+lift*(.58+.32*Math.sin(t*1.97)))+.033*width*lift*Math.sin(t*6.1);
  const size=Math.min(h*.028,w*.021)*(narrow?1.14:1);
  const flap=.5+.5*Math.sin(37*t+Math.sin(4*t));
  const open=.14+.14*Math.sin(t*2.45)**2+lift*(.13+.56*flap);
  c.save();c.resetTransform();c.translate(px,py);
  c.rotate(.42*Math.cos(t*1.46)*lift-.31);
  c.scale(size,size);
  const amber=place==='valley';
  c.fillStyle='#40283d';c.beginPath();c.ellipse(0,0,.084,.42,0,0,Math.PI*2);c.fill();
  for(const dir of [-1,1]){
    c.save();c.transform(dir*open,dir*.12-.21*(1-open),0,1,0,0);
    const ink=c.createLinearGradient(0,.38,1,-.63);
    ink.addColorStop(0,amber?'#fa6213':'#4236ab');
    ink.addColorStop(.52,amber?'#ffae27':'#31dffe');
    ink.addColorStop(.78,amber?'#ffed94':'#dbfffa');
    ink.addColorStop(.84,'#633152');ink.addColorStop(1,'#361e44');
    c.fillStyle=ink;c.strokeStyle='#402846';c.lineWidth=.053;
    c.beginPath();c.moveTo(.01,.1);c.bezierCurveTo(.19,-.38,.64,-.94,1.11,-.77);
    c.bezierCurveTo(1.1,-.34,1.07,.045,.54,.18);
    c.bezierCurveTo(.89,.59,.25,.91,.015,.24);c.closePath();c.fill();c.stroke();
    c.lineWidth=.028;c.beginPath();c.moveTo(.04,.16);c.lineTo(.56,.19);
    c.moveTo(.05,.075);c.quadraticCurveTo(.55,-.3,.94,-.47);c.stroke();
    c.fillStyle='#fffbcb';c.beginPath();c.arc(.88,-.54,.086,0,Math.PI*2);c.fill();
    c.restore();
  }
  c.restore();
}
