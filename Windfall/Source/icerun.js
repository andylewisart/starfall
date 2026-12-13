// Windfall · The frozen crossing. The ledges share one painted atlas. The
// launch shelf is bent once, in world coordinates, using the physics curve.
window.makeIceRun=(c,images,level)=>{
  'use strict';
  const {sin,cos,PI,abs,min,max,sign,floor,ceil}=Math,tau=PI*2;
  const clamp=x=>min(1,max(0,x)),fade=x=>clamp(x)**2*(3-2*clamp(x));
  const fract=x=>x-floor(x),random=i=>fract(sin(i*79.73+11)*43758.545);
  const [hall,lake,rock,gate]=level.platforms.slice(25,29);
  const start=lake.x,end=start+lake.w,lip=level.rampY(end),height=lake.y;
  const visible=(s,x,r)=>x+r>=s.camX&&x-r<=s.camX+1280;
  const canvas=(w,h)=>{
    const a=document.createElement('canvas');a.width=ceil(w);a.height=ceil(h);
    return a.getContext('2d');
  };
  const sheet=images['ice-terrain.png'];
  // Join the dragon bridge between two pillars to keep the relief intact.
  function span(p,v,h,rim,...cuts){
    let width=0;
    for(let k=0;k<cuts.length;k+=2)width+=cuts[k+1]-cuts[k];
    const g=canvas(width,h),scale=p.w/width;
    let u=0;
    for(let i=0;i<cuts.length;i+=2){
      const w=cuts[i+1]-cuts[i];
      g.drawImage(sheet,cuts[i],v,w,h,u,0,w,h);u+=w;
    }
    g.globalCompositeOperation='destination-in';g.drawImage(g.canvas,0,0);
    g.globalCompositeOperation='source-over';g.drawImage(g.canvas,0,0);
    return {p,image:g.canvas,y:p.y-rim*scale,h:h*scale,scale};
  }
  const arcade=span(hall,80,207,12,14,1522);
  const ledge=span(rock,344,190,13,14,375,1142,1523);
  const dragon=span(gate,798,186,14,14,610,1468,1522);
  const spans=[arcade,ledge,dragon];
  const ramp=canvas(lake.w,height-lip+160);
  const ice=span(lake,570,185,14,14,1522);
  const bank=canvas(756,504);
  bank.drawImage(images['icefall.png'],786,514,750,490,0,0,750,490);
  bank.globalCompositeOperation='destination-in';
  const mist=bank.createLinearGradient(0,288,0,452);
  mist.addColorStop(0,'#fff');mist.addColorStop(1,'#fff0');
  bank.fillStyle=mist;bank.fillRect(0,0,756,504);
  const bed=canvas(lake.w,365);
  for(let i=0;i<8;i++){
    bed.save();bed.globalAlpha=.4+.3*random(i+3);
    bed.translate(i*182+66,48+random(i+41)*137);
    bed.rotate((random(i+6)-.5)*.48);
    bed.scale(i%2?-1:1,1);
    bed.drawImage(bank.canvas,-150,0,225+random(i)*190,138+random(i+7)*132);
    bed.restore();
  }
  const reflections=images['icekingdom.png'];
  const sliver=canvas(654,190);
  sliver.drawImage(ice.image,0,0,802,185,0,0,654,184);
  // Vertical sampling keeps the icicles hanging straight down, even where
  // the ramp turns up sharply. The top highlight sits at the contact point.
  ramp.drawImage(ice.image,0,height-lip-11,lake.w,132);
  for(let i=0;i<lake.w;i++){
    const y=level.rampY(start+i+.5);
    if(y===height)continue;
    ramp.clearRect(i,0,1,ramp.canvas.height);
    ramp.drawImage(ice.image,i*ice.image.width/lake.w,0,ice.image.width/lake.w,185,
      i,Math.round(y-lip)-11,1,132);
  }
  function glow(x,y,w,h,color,a){
    if(a<.005)return;
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=a;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function sparkle(x,y,r,color='#ffffff'){
    if(r<.4)return;
    c.fillStyle=color;c.beginPath();
    c.moveTo(x,y-r*1.28);c.quadraticCurveTo(x,y,x+r,y);
    c.quadraticCurveTo(x,y,x,y+r*1.28);c.quadraticCurveTo(x,y,x-r,y);
    c.quadraticCurveTo(x,y,x,y-r*1.28);c.fill();
  }
  function snow(x,y,r,a){
    c.save();c.translate(x,y);c.rotate(a);c.lineWidth=max(1,r*.11);
    c.beginPath();
    for(let i=0;i<6;i++){
      c.moveTo(0,0);c.lineTo(r,0);
      c.moveTo(.79*r,-.24*r);c.lineTo(.55*r,0);c.lineTo(.79*r,.24*r);
      c.rotate(PI/3);
    }
    c.strokeStyle='#f4ffff';c.stroke();c.restore();
  }
  function stone(s){
    for(const {p,image,y,h} of spans){
      if(!visible(s,p.x+p.w/2,p.w/2+80))continue;
      c.drawImage(image,p.x,y,p.w,h);
      for(let j=0;j<p.w/112;j++){
        const x=p.x+(j+random(j)) * 102;
        const q=max(0,sin(s.t*2.66+83.49*j))**10;
        sparkle(x,p.y-3,7*q);
      }
    }
    if(visible(s,hall.x+hall.w/2,hall.w/2+40)){
      for(const u of [374,764,1156]){
        const x=hall.x+(u-14)*arcade.scale;
        glow(x,hall.y+40,44,48,'#45fffc',.28+.12*sin(s.t*2.7+u));
        sparkle(x,hall.y+39,4+sin(s.t*2.4+u),'#aaffff');
      }
    }
    if(visible(s,gate.x+gate.w/2,gate.w/2+80)){
      for(const u of [213,473]){
        const x=gate.x+(u-14)*dragon.scale,y=gate.y+100*dragon.scale;
        glow(x,y,71,76,'#ff921c',.42+.045*sin(s.t*9+u));
        glow(x,y,23,30,'#ffe220',.7+.09*cos(s.t*16+u));
        sparkle(x,y,8+sin(s.t*3+u),'#fffcec');
      }
    }
  }
  // The lake is deep enough to read as a drop. Foam drifts over its
  // surface while glints and moving shafts of light continue under the ice.
  function water(s){
    const t=s.t;
    const wave=x=>height+3.7*sin(x*.026+t*2.1)+2*sin(x*.08-t*3.8)+.75*sin(x*.23+t*4.9);
    c.save();c.beginPath();c.moveTo(start+43,height+182);
    for(let x=start-8;x<end;x+=5)c.lineTo(x,wave(x));
    c.lineTo(end,wave(end));c.bezierCurveTo(end+3,height+83,end-58,height+161,end-109,height+560);
    c.lineTo(start+62,height+560);c.lineTo(start+43,height+182);
    c.closePath();c.clip();
    const pool=c.createLinearGradient(0,height-8,0,height+548);
    pool.addColorStop(0,'#44f9e6');pool.addColorStop(.04,'#078fab');
    pool.addColorStop(.18,'#13406af5');pool.addColorStop(.42,'#131b4ee4');
    pool.addColorStop(.68,'#13235e94');pool.addColorStop(1,'#15225900');
    c.fillStyle=pool;c.fillRect(start-8,height-8,lake.w+32,570);
    c.save();c.globalCompositeOperation='screen';
    for(let y=-6;y<111;y+=3){
      const d=sin(y*.19+2*t)*9+cos(y*.51-t*2.6)*5;
      c.globalAlpha=.57*(1-y/111);
      c.drawImage(reflections,51+d,708+y*.79,reflections.width-102,3,start-8,height+y,lake.w+16,3.4);
    }
    c.restore();
    c.save();c.globalAlpha=.42;
    c.drawImage(bed.canvas,start,height);c.restore();
    for(let i=0;i<43;i++){
      const x=start+random(i)*lake.w+9*sin(t*.64+i);
      const lo=height+144+random(i+55)*221;
      const g=c.createLinearGradient(x,height,x,lo);
      g.addColorStop(0,'#88fff81b');g.addColorStop(1,'#1c90f800');
      c.fillStyle=g;c.beginPath();c.moveTo(x,height);c.lineTo(x+4+random(i+44)**2*57,height);
      c.lineTo(x-88+24*sin(i+t),lo);c.lineTo(x-117,lo);c.fill();
    }
    for(let i=0;i<110;i++){
      const u=fract(random(i)+t*(.097+random(i+101)*.14));
      const x=start+random(i+81)*lake.w+7*sin(t*2+i+u*7),y=height+(1-u)**1.54*302;
      c.strokeStyle='#9cfff78a';c.lineWidth=1.3;c.beginPath();
      const r=(1.1+random(i+32)*3.5)*sin(PI*u);
      c.arc(x,y,r,0,tau);c.stroke();
      c.fillStyle='#ffffffc4';c.beginPath();c.arc(x-.3*r,y-.3*r,.29*r,0,tau);c.fill();
    }
    if(!s.lakeFrozen||s.freezeAge<.75){
      c.lineCap='round';
      for(let i=0;i<112;i++){
        const d=random(i),x=start+fract(.612*i+t*.022)*lake.w;
        c.beginPath();c.lineWidth=d*1.7+.7;
        for(let k=0;k<9;k++){
          const u=x+k*(2+5*d);
          c.lineTo(u,wave(u)+random(i+7)**3*24+1.3*sin(i+k*.4+t*3));
        }
        c.strokeStyle=i%3?'#bcffff9c':'#61ffea66';c.stroke();
      }
    }
    c.restore();
    // Crystal shores tie the pool to the stonework below the arcade.
    c.drawImage(bank.canvas,start-269,height+2,423,287);
    c.save();c.translate(end,height);c.scale(-1,1);
    c.drawImage(bank.canvas,-185,-19,372,318);c.restore();
    if(!s.lakeFrozen){
      const x=start+53+4*sin(2*t),y=height+40+4*cos(3*t);
      glow(x,y,79,81,'#10efff',.57+.1*sin(t*4));
      snow(x,y,16+2*cos(t*3),.39*t);
      for(let i=0;i<7;i++){
        const u=fract(t*.49+i/7);
        sparkle(x+36*sin(i*23+u*.5),y-u*79,6*sin(PI*u),'#daffff');
      }
    }
  }
  function shelf(s){
    const t=s.t,age=s.freezeAge??1;
    // Even in the first frame the collision surface is visible. A wave of
    // facets then forms from shore to lip, followed by a shiver of snow.
    const reach=start+age*(lake.w/.67);
    c.save();c.globalAlpha*=.36;c.drawImage(ramp.canvas,start,lip);c.restore();
    c.save();
    if(reach<end+52){
      c.beginPath();c.moveTo(start,lip);
      for(let i=0;i<=30;i++)c.lineTo(max(start,reach-52*random(i)),lip+12*i);
      c.lineTo(start,height+160);c.clip();
    }
    c.drawImage(ramp.canvas,start,lip);c.restore();
    c.save();c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<9;i++){
      const x=start+fract(i/9+t*.26)*lake.w;
      const g=c.createLinearGradient(x-102,0,x,0);
      g.addColorStop(0,'#aaffff00');g.addColorStop(.8,'#abffff8e');g.addColorStop(1,'#ffffff');
      c.strokeStyle=g;c.lineWidth=3;c.beginPath();
      for(let u=max(start,x-102);u<=x;u+=5)c.lineTo(u,level.rampY(u)+3);
      c.stroke();sparkle(x,level.rampY(x)+2,4+2*cos(i+t*5));
    }
    // A moving pulse through inset gold feathers suggests the launch angle.
    for(let x=end-387,i=0;x<end-18;x+=49,i++){
      const a=fade(.5+.5*cos(t*6.5-i*.91));
      c.save();c.translate(x,level.rampY(x)+32);
      c.rotate(Math.atan((level.rampY(x+1)-level.rampY(x-1))*.5));
      glow(0,0,41,32,'#ffe557',a*.69);
      c.beginPath();c.moveTo(-13,-11);c.quadraticCurveTo(-6,-4,10,0);
      c.quadraticCurveTo(-6,4,-13,11);c.lineTo(-6,0);c.closePath();
      c.strokeStyle='#172965d6';c.lineWidth=3;c.stroke();c.fillStyle='#f1942a';c.fill();
      c.strokeStyle='#fff5ba';c.lineWidth=1.25;c.stroke();
      c.globalAlpha=.22+.78*a;c.fillStyle='#fffccb';c.fill();
      sparkle(10,0,3+3*a,'#fffde7');
      c.restore();
    }
    c.restore();
    if(age<1.06){
      const x=min(end,reach);
      glow(x,level.rampY(x),170,154,'#71ffff',.95*fade((1-age)*3));
      for(let i=0;i<136;i++){
        const x=start+random(i)*lake.w,u=(reach-x)/729;
        if(u<=0||u>=1)continue;
        const a=x-36*u,y=level.rampY(x)-u*(61+125*random(i+58));
        if(i%5===0)snow(a,y,11*sin(PI*u),u*4+i);
        else sparkle(a,y,7*sin(PI*u));
      }
    }
  }
  function patch({x,y,w,age=1},t){
    if(!(w>0))return;
    const n=ceil(w/434),len=w/n;
    c.save();c.translate(x,y);c.scale(1,.25+.75*fade(age/.19));c.translate(-x,-y);
    for(let i=0;i<n;i++)c.drawImage(sliver.canvas,x+i*len,y-5,len,54);
    c.restore();
    const shimmer=x+fract(t*.89+x*.03)*w;
    glow(shimmer,y,42,12,'#baffff',.7);
    sparkle(shimmer,y-2,8);
  }
  const trail=[];
  function wake(s){
    const t=s.t,last=trail.at(-1);
    if((last&&(last.t>t||abs(s.x-last.x)>165))||s.fall)trail.length=0;
    const contact=s.ground&&(s.slip>.01||s.ground.i===26&&s.lakeFrozen);
    const speed=fade((abs(s.vx)-110)/740);
    if((s.iceFlight||contact||s.skid>.05)&&t!==last?.t&&!s.fall){
      trail.push({x:s.x,y:s.y-3,t,speed,dir:sign(s.vx)||s.face});
    }
    while(trail.length&&trail[0].t<t-.36)trail.shift();
    c.save();c.lineCap='round';
    for(let i=1;i<trail.length;i++){
      const a=trail[i-1],b=trail[i],u=(t-b.t)/.36;
      if(b.t-a.t>.09||b.speed<.09)continue;
      c.globalAlpha=(1-u)*b.speed*.83;
      for(let j=0;j<2;j++){
        const offset=j?1:-7-4*sin(25*b.t);
        c.strokeStyle=j?'#fbffff':'#65eaff';c.lineWidth=(j?3:8)*(1-u);
        c.beginPath();c.moveTo(a.x,a.y+offset);c.lineTo(b.x,b.y+offset);c.stroke();
      }
      if(i%2===1){
        const x=b.x-u*67*b.dir,y=b.y-34*u-19*sin(u*PI);
        sparkle(x,y,5.5*sin(PI*u));
      }
    }
    c.restore();
  }
  function back(s){
    if(visible(s,start+lake.w/2,lake.w/2+90)){
      water(s);if(s.lakeFrozen)shelf(s);
    }
    stone(s);
    for(const p of s.frostPatches||[])if(visible(s,p.x+p.w/2,p.w/2))patch(p,s.t);
    if(s.iceRealm)wake(s);
  }
  function front(s){
    if(!s.iceRealm||!s.ground||s.fall)return;
    const fast=clamp((abs(s.vx)-138)/662),slide=max((s.slip||0)*clamp(abs(s.vx)/355),s.skid||0);
    if(fast+slide<.04)return;
    const dir=sign(s.vx)||s.face;
    const boost=s.type==='ice'?clamp((abs(s.vx)-600)/170)*s.slip:0;
    const size=.5*fast+.75*slide+.32*boost;
    for(let i=0;i<23+8*boost;i++){
      const u=fract(s.t*(2.8+random(i)*1.82)+random(i+23));
      const x=s.x-dir*(3+(38+random(i+11)*113)*size*u);
      const surface=s.ground.i===26?level.rampY(x):s.y;
      const y=surface-4*u*(1-u)*(9+random(i+36)*36)*size;
      const r=(1.5+4.8*random(i+8))*sin(u*PI)*size;
      if(i%6===0)snow(x,y,r*1.55,u*4+i);
      else if(i%4===0)sparkle(x,y,r*1.42);
      else{c.fillStyle='#eaffffd5';c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
    }
  }
  return {back,front};
};
