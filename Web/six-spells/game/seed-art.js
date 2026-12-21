// Original four-part atlas. World coordinates are also used by the wand
// reticle and the cargo simulation, including when a cast is rewound.
function makeSeedArt(c,art,world,settings,soap,optics){
  const {s,ship,puzzle,layout:L}=world,{cargo:o,bowl}=puzzle;
  const sheet=art['sunseed.png'];
  const {sin,cos,PI,min,max,abs,exp}=Math;
  const sat=x=>min(1,max(0,x)),ease=x=>{const f=sat(x);return f*f*(3-2*f)};
  function plant(sx,sy,sw,sh,scale,material='botanical'){
    const w=Math.round(sw*scale),h=Math.round(sh*scale);
    const tile=canvas2d(w,h,{willReadFrequently:true});
    tile.imageSmoothingQuality='high';
    tile.drawImage(sheet,sx,sy,sw,sh,0,0,w,h);
    const frame=tile.getImageData(0,0,w,h),shade=makeDayRelief(frame,settings,material);
    const lit=new ImageData(frame.data.slice(),w,h);
    return function draw(cam,x,y,width,alpha=1){
      if(alpha<=0||width<=1)return;
      const k=width/w,left=x-width*.5,top=y-h*k;
      if(shade(lit.data,(cam.sunX-left)/k,(cam.sunY-top)/k))tile.putImageData(lit,0,0);
      c.save();c.globalAlpha=alpha;c.drawImage(tile.canvas,left,top,width,h*k);c.restore();
    };
  }
  const bowlArt=plant(730,158,755,234,.65),nest=plant(112,674,528,287,.76,'petals');
  const lotus=art['lotus.png'];
  // These cutouts have their own hinges. The root stays planted as the
  // stem leans, then the outer petals open before the lip of the flower.
  function part(sx,sy,sw,sh,px,py){
    const ink=canvas2d(Math.round(sw*.56),Math.round(sh*.56));
    ink.imageSmoothingQuality='high';
    ink.drawImage(lotus,sx,sy,sw,sh,0,0,ink.canvas.width,ink.canvas.height);
    return (w,turn=0,flip=1)=>{
      c.save();c.rotate(turn);c.scale(flip*w/sw,w/sw);
      c.drawImage(ink.canvas,sx-px,sy-py,sw,sh);c.restore();
    };
  }
  const stem=part(12,538,716,474,370,986);
  const corolla=part(11,8,757,438,387,422);
  const lip=part(807,181,718,251,1157,419);
  const petal=part(967,518,383,480,1009,977);
  function bloom(cam,x,y,age){
    const grow=ease((age-.59)/.76),fan=ease((age-.91)/.87),open=ease((age-1.18)/.83);
    const drift=.048*sin(age*1.9)+.017*sin(3.24*age+.7);
    const lean=drift-.094-.13*sin(PI*grow);
    const scale=255*grow/716,shine=settings.light?settings.warm:0;
    c.save();c.translate(x-7,y);c.rotate(lean);
    stem(255*grow);
    c.translate(74*scale,-437*scale);
    c.rotate(-lean*.54+drift*.55);
    const back=sin(age*2.42),size=grow*(38+268*fan);
    c.save();c.globalCompositeOperation='screen';
    pool(c,0,-50,222,191,'#ff9639',grow*(.43+.21*shine));
    c.restore();
    // Each petal pivots at the base of the cup. The two sides respond
    // to the same breeze at slightly different times.
    for(const d of [-1,1]){
      const v=ease((age-.69-.076*d)/.92);
      petal((59+51*v)*grow,d*(-.54+1.05*v+.038*sin(age*2.52+d)),d);
    }
    corolla(size,.038*sin(age*2.1-.6));
    if(shine){
      const dx=(cam.sunX-x)/Math.max(140,Math.hypot(cam.sunX-x,cam.sunY-y+217));
      c.save();c.globalCompositeOperation='screen';
      pool(c,dx*size*.31,-size*.26,size*.31,size*.19,'#ffce71',shine*fan*.46);
      c.restore();
    }
    const cy=-size*.24;
    c.save();c.globalCompositeOperation='screen';
    pool(c,0,cy,85,65,'#ffb01a',grow*(.65+.1*back));
    pool(c,0,cy,34,31,'#fff48c',fan);
    twinkle(c,0,cy,23+4*back,age*.25,'#fffdd2',fan);
    c.restore();
    for(const d of [-1,1]){
      const v=ease((age-1.03+.055*d)/.88);
      petal((49+37*v)*grow,d*(-.39+1.34*v+.028*cos(3*age+d)),d);
    }
    lip((54+168*open)*grow,-.035*sin(2.3*age+.6));
    // Pollen starts in the stamens and streams off on a soft crosswind.
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<39;i++){
      const u=((age-1.21)*(.28+.037*(i%6))+.618*i)%1;
      if(u<=0)continue;
      const a=(3.21*i+.7),v=fan*sin(u*PI)**.77;
      const px=cos(a)*(16+u*142)+u*(36+15*sin(age+u*4+i));
      const py=cy-u*(56+125*sin(4.17*i)**2)+15*sin(5*u+i);
      const r=2+(i%4);
      pool(c,px,py,r*1.65,r*1.65,'#ffb134',v*.67);
      if(i%4===0)twinkle(c,px,py,7.4*v,a+age*.42,'#fff9db',v);
      else pool(c,px,py,r*.68,r*.68,'#fffdec',v);
    }
    c.restore();c.restore();
  }
  const kernel=canvas2d(186,245);
  kernel.imageSmoothingQuality='high';kernel.drawImage(sheet,193,12,330,436,0,0,186,245);
  function sunseed(x,y,t,angle=0,z=1){
    if(z<=.01)return;
    const swing=sin(4.3*t);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
    c.globalCompositeOperation='screen';
    pool(c,0,0,76,76,'#ff9511',.49+.09*swing);
    c.globalCompositeOperation='source-over';
    c.drawImage(kernel.canvas,-33,-56,66,87);
    c.globalCompositeOperation='screen';
    pool(c,0,0,42,42,'#ffb53b',.38+.15*swing);
    twinkle(c,0,0,13+5*swing,t*.43,'#fffcce',.91);
    for(let i=1;i<=6;i++){
      const u=(i*.277+t*.57)%1;
      twinkle(c,37*sin(i*4.77+u*.91),18-79*u,(2+i*.5)*sin(u*PI),i+t*.37,'#fff2ac',sin(u*PI));
    }
    c.restore();
  }
  // The water catches the same sky as the river. Falling ribbons narrow
  // into droplets and foam, then recede when the spill freezes.
  const stream=canvas2d(182,204),pixels=stream.createImageData(182,204);
  function spill(t,level){
    if(level<.01)return;
    const {normal,idx,stride,edgeX,edgeY,pigment,dab,dropArt}=optics;
    const x=614,y=L.bank-65,h=L.water-y;
    const {e,f}=c.getTransform(),sky=optics.snapshot(t);
    const elapsed=t-o.fill-.27,front=sat(elapsed*2.52),hit=ease((elapsed-.34)/.19);
    // A parabola in the vertical plane, with a cylindrical cross section.
    // Project two trains of ripples down the stream, sampling the scene on
    // the far side of each filament. Only shade the wet columns.
    const data=pixels.data;
    data.fill(0);
    for(let i=0;i<174;i++){
      const u=i/144;
      const y0=h*u*u-5*u+17;
      const flow=u+u*u*.43,travel=flow*135-t*307;
      const axis=2.45*u,stretch=Math.sqrt(1+axis*axis);
      const n=idx(travel,3*flow*20),width=(7+u*1.6+1.3*normal[n])*stretch;
      for(let j=max(0,Math.floor(y0-1.39*width));j<min(204,y0+width*1.42);j++){
        const q=(j-y0)/width,v=u+axis*q*7.4/(144*stretch);
        const k=idx(travel+q*11,17*q+flow*14),k2=idx(q*19,travel*1.82);
        const ripple=.72*normal[k]+.28*normal[k2+1];
        const a=q+.14*ripple+.09*normal[k+1],d=abs(a);
        const coverage=sat(5.9*(1.07-d))*sat((front-v)*13+.65)*sat((h+30-j)/11);
        if(!coverage)continue;
        const nx=(a+.29*normal[k+1])/stretch,ny=nx*axis;
        const px=max(0,min(edgeX,x+i+e+ny*36+9*ripple));
        const py=max(0,min(edgeY,y+j-17+f-nx*54-10*normal[k2]));
        const bg=4*((px>>1)+stride*(py>>1));
        const tint=4*((Math.floor(travel*2)&511)+512*(Math.floor(64+q*43)&127));
        const glint=sat(-a+.29*ripple+.34*normal[k2+1])**7;
        const lace=sat(.84*normal[k+2]+.7*normal[k2+2]);
        const sheen=.44*lace+.72*glint+.51*d**4;
        const dest=4*(j*182+i);
        data[dest]=sky[bg]*.29+pigment[tint]*.4+192*sheen;
        data[dest+1]=sky[bg+1]*.39+pigment[tint+1]*.47+52+175*sheen;
        data[dest+2]=sky[bg+2]*.42+pigment[tint+2]*.36+92+118*sheen;
        data[dest+3]=coverage*(215+40*glint);
      }
    }
    stream.putImageData(pixels,0,0);
    c.save();c.globalAlpha=level;
    c.drawImage(stream.canvas,x,y-17);
    for(let i=0;i<9;i++){
      const u=(t*2.06+i*.633)%1;
      if(u>front)continue;
      dab(i,x+u*144,y+h*u*u-5*u,14+6*u,13,Math.atan(u*2.45),.76);
    }
    const cx=x+144;
    if(hit){
      pool(c,cx,L.water+4,93,14,'#0d5885',.82*hit);
      for(let i=0;i<3;i++){
        const v=(t*.94+i/3)%1;
        c.beginPath();c.ellipse(cx+v*17,L.water+3,31+v*81,4+v*9,0,0,2*PI);
        c.strokeStyle='#bbffff';c.lineWidth=2*(1-v);c.globalAlpha=.68*(1-v)*hit*level;c.stroke();
      }
      c.globalAlpha=level*hit;
      for(let i=0;i<9;i++)dab(i,cx+6+cos(5*i+t*4)*34,L.water-3+4*sin(i*5.3+t*7),
        57+12*cos(t*8+i),27+9*sin(7*i+t*4),.16*sin(i+t),.95);
      c.globalCompositeOperation='screen';
      pool(c,cx+3,L.water-1,72,15,'#a6fdff',.8);
      for(let i=0;i<44;i++){
        const q=(t*(1.1+(i%7)*.21)+i*.718)%1;
        const vx=55*sin(2.42*i),vy=12+28*cos(i*.3)**2;
        const r=1+6*sin(PI*q)**.6;
        c.drawImage(dropArt.canvas,cx+q*(vx+10)-r/2,L.water-3-4*vy*q*(1-q)-r/2,r,r);
      }
    }
    c.restore();
  }
  function basin(cam,t){
    const y=L.bank;
    const fill=o.fill<0?0:ease((t-o.fill)/.45);
    const solid=o.roll<0?0:ease((t-o.roll+.2)/.4);
    const water=fill*(1-solid*.82);
    pool(c,bowl,y-1,149,15,'#281433',.95);
    bowlArt(cam,bowl+19,y+4,278);
    if(water>0){
      c.save();c.translate(bowl-2,y-59);
      c.scale(.24+.76*fill,.25+.75*fill);c.globalAlpha=water;
      const sea=c.createLinearGradient(0,-12,0,11);
      sea.addColorStop(0,'#bfffff');sea.addColorStop(.26,'#0691bd');
      sea.addColorStop(.61,'#25d6d8');sea.addColorStop(.95,'#f4ffdb');
      c.fillStyle=sea;c.beginPath();c.ellipse(0,0,102,12,0,0,2*PI);c.fill();
      c.globalCompositeOperation='screen';
      for(let i=0;i<11;i++)pool(c,84*sin(i*5.4+t*.75),8*sin(i*4+t),16,1.9,'#fffdd2',.75);
      c.restore();
    }
    const seated=o.mode==='rooted'||o.mode==='afloat'||o.mode==='rolling'&&t<=o.roll;
    if(seated){
      sunseed(o.x,o.y,t,.043*sin(t*3)*fill);
      c.save();c.beginPath();c.rect(bowl-57,y-47,165,52);c.clip();
      bowlArt(cam,bowl+19,y+4,278);c.restore();
    }
    spill(t,ease((fill-.6)/.4)*(1-solid));
    return seated;
  }
  function garden(cam,t){
    const x=L.prism,y=L.terrace;
    const age=s.done?t-s.finish:0;
    const f=ease((age-.71)/.53),breath=sin(3.1*t);
    pool(c,x,y-2,153,16,'#2a112c',.88);
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y-58,163,119,'#ffa9e5',(.31+.06*breath)*(1-f));
    c.restore();
    nest(cam,x,y+4,232,1-f);
    if(!s.done){
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<11;i++){
        const q=(t*.41+i*.52)%1;
        twinkle(c,x+sin(i*9.23+q*1.68)*(24+49*q),y-41-124*q,9*sin(PI*q),q+i,'#ffeed1',sin(PI*q));
      }
      c.restore();
      return;
    }
    if(f<1){
      const u=ease(age/.62),bx=o.x+(x-o.x)*u,by=o.y+(y-65-o.y)*u-114*sin(PI*u);
      if(!o.planted)soap.carry(bx,by,48,cam);
      sunseed(bx,by,t,0,1-f);
      if(u>.9){
        c.save();c.beginPath();c.rect(x-98,y-46,196,56);c.clip();
        nest(cam,x,y+4,232,1-f);c.restore();
      }
    }
    if(age>.59)bloom(cam,x,y,age);
  }
  function draw(cam,X){
    const t=s.t;
    if(X+1600>L.prism-260)garden(cam,t);
    if(X<863&&basin(cam,t))return;
    if(s.done||o.x<X-110||o.x>X+1710)return;
    let angle=0;
    if(o.mode==='rolling'){
      const d=max(0,o.x-bowl-43);
      const y=L.bank+(L.water-38-L.bank)*sat((o.x-L.west)/(puzzle.dock-L.west));
      pool(c,o.x,y,49,7,'#2e284f',.65);angle=d/33;
    }
    if(o.mode==='aboard'){
      const u=sat((t-o.landed)/.56);
      angle=18.3+.55*PI+(2*PI-.55*PI)*(1-(1-u)**2);
      pool(c,o.x,ship.y,47,7,'#2d0b35',.81);
    }
    if(o.mode==='held'){
      const u=ease((t-o.catchAt)/.235),q=.037*sin(5*t);
      soap.carry(o.x,o.y,49*u,cam);
      angle=q;
    }
    sunseed(o.x,o.y,t,angle,o.mode==='held' ? .92 : 1);
  }
  return {draw};
}
