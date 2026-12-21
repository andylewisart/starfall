// The same kettle can feed a pillar of steam or a road of condensed light.
// The leading edge in both the collision model and the art is world.span().
function makeSunBridge(c,art,world,settings){
  const {s,layout:L,sunlight,span}=world;
  const {abs,min,max,sin,cos,PI,floor,sqrt}=Math,tau=2*PI;
  const sat=x=>min(1,max(0,x)),fract=x=>x-floor(x),ease=v=>(v=sat(v),v*v*(3-2*v));
  const kettle=makeSurface(art['guardians.png'],'kettle',258);
  const copper=makeSunlight(kettle);
  const x=L.kettle,y=L.bank,range=L.east-L.west;
  let temp=-1,mode=null;
  const plume=canvas2d(192,192);
  // A soft-edged billow built from different sized eddies, with a thin lit
  // contour. Rotation and increasing radius make steam spread as it rises.
  const mist=plume.createImageData(192,192);
  for(let j=0;j<192;j++)for(let i=0;i<192;i++){
    const dx=(i-96)/96,dy=(j-96)/96;
    const d=sqrt(dx*dx+dy*dy),r=sat(1-d);
    const q=sin(dx*11+dy*4),z=cos(dy*10+dx*3+q)+.53*sin(dx*16-dy*3+q);
    const n=.21*z+.12*sin(dx*17+z*3-dy*8)+.08*cos(27*dy+q*3+z);
    const density=ease(1.21-1.57*d+n)*sat(5*r);
    const edge=1-sat(abs(density-.52)*2),k=(192*j+i)*4;
    const lit=sat(.52-dy+.31*dx+.42*n);
    mist.data[k]=151+89*lit+24*edge;mist.data[k+1]=193+54*lit+12*edge;
    mist.data[k+2]=247-7*lit+8*edge;mist.data[k+3]=234*density;
  }
  plume.putImageData(mist,0,0);
  // A single optical profile for Gold's beam, free-standing ledges and sun
  // bridge. Zero is the line her feet touch. Keep the saturated light separate
  // from its bloom so the sunset can glow through without bleaching the hues.
  const spectrum=[
    [-.10,'#ffd16900'],[-.042,'#ffdf8d91'],[-.008,'#fffff8ff'],[.021,'#fffbe5ff'],
    [.054,'#ffbd6bfb'],[.096,'#ff6685f5'],[.15,'#ff2458f2'],[.214,'#ff5c25ed'],
    [.29,'#ffa813f0'],[.355,'#fff535fa'],[.408,'#fff987f4'],[.496,'#83ff56db'],
    [.573,'#00fe91d8'],[.652,'#0dfbffeb'],[.722,'#05b5ffe4'],[.797,'#4146ffe0'],
    [.861,'#8413ffd7'],[.92,'#de42ffbd'],[.969,'#ffa9fa9a'],[.993,'#ffefffb9'],
    [1.03,'#ee7fff6e'],[1.12,'#8f54ff32'],[1.25,'#697aff00']
  ];
  const aura=[
    [-1.1,'#ff6c3100'],[-.58,'#ff882115'],[-.26,'#ffb02053'],[-.08,'#ffcd36b1'],
    [0,'#fff598fc'],[.52,'#ffa6829a'],[.96,'#a285ffe5'],[1.18,'#7e79ffa2'],
    [1.42,'#5aacff53'],[1.89,'#558bff14'],[2.26,'#616fff00']
  ];
  function paintProfile(stops){
    const g=canvas2d(1,1024),ink=g.createLinearGradient(0,0,0,1024);
    const low=stops[0][0],high=stops[stops.length-1][0];
    for(const [at,color] of stops)ink.addColorStop((at-low)/(high-low),color);
    g.fillStyle=ink;g.fillRect(0,0,1,1024);
    return {low,high,strip:new Uint32Array(g.getImageData(0,0,1,1024).data.buffer)};
  }
  const colors=paintProfile(spectrum),halo=paintProfile(aura);
  // Project a continuous gradient onto the curve once, at pixel centers.
  // Reuse the bitmap as the camera moves. No repeating tiles on the curve.
  function project({low,high,strip},w,height,top,depth,fade){
    const g=canvas2d(w,height),im=g.createImageData(w,height);
    const pixels=new Uint32Array(im.data.buffer);
    for(let i=0;i<w;i++){
      const u=(i+.5)/w,h=depth(u),y=top(u)+low*h,scale=1024/((high-low)*h),k=fade(u);
      const start=max(0,Math.ceil(y-.5)),end=min(height,Math.ceil(y+1024/scale-.5));
      for(let j=start;j<end;j++){
        const ix=i+j*w;
        pixels[ix]=strip[floor((j+.5-y)*scale)];
        if(k<1)im.data[ix*4+3]*=k;
      }
    }
    g.putImageData(im,0,0);
    return g.canvas;
  }
  const ribbons=new WeakMap();
  function bake(p){
    const left=p?p.x-p.r:L.west,length=p?2*p.r:range;
    const surface=u=>p?world.field.top(p,left+length*u):sunlight(left+length*u);
    // Tuck the colours into the edge of each bank. On smaller ledges the
    // lower edge follows the arc, with light dispersing at both tips.
    const depth=u=>{
      const taper=length*min(u,1-u);
      const peak=sin(PI*u);
      if(p?.link)return 12+min(25,length*.095)*peak;
      const height=p?46+5*peak:56+6*peak;
      return height*(1-(p?.76:.92)*Math.exp(-taper/(p?34:61)));
    };
    const high=p?.link?min(p.startY,p.endY)-p.rise:p?p.y:L.terrace-190;
    const low=p?.link?max(p.startY,p.endY):p?p.y+19:L.bank;
    const y=floor(high-76),w=Math.ceil(length),h=Math.ceil(low+146-y);
    const fade=u=>ease(min(u,1-u)*length/(p?.link?21:p?47:10));
    const skin=profile=>project(profile,w,h,u=>surface(u)-y,depth,fade);
    return {left,length,y,surface,depth,body:skin(colors),glow:skin(halo)};
  }
  // Build the long guided curve at load time, away from the first cast.
  ribbons.set(world,bake(null));
  // Mask only the advancing light while it grows. The stable ribbon can
  // then be composited directly, including every player-made platform.
  let growing;
  function reveal(image,left,y,length,lo,hi){
    if(lo<=0&&hi>=1){c.drawImage(image,left,y,length,image.height);return}
    const w=image.width,h=image.height;
    if(!growing||growing.canvas.width<w||growing.canvas.height<h)
      growing=canvas2d(max(w,growing?.canvas.width||0),max(h,growing?.canvas.height||0));
    const a=w*lo,b=w*hi,feather=min(68,(b-a)*.49);
    const mask=growing.createLinearGradient(a,0,b,0);
    mask.addColorStop(0,lo>0?'#0000':'#000');
    mask.addColorStop(feather/(b-a),'#000');
    mask.addColorStop(1-feather/(b-a),'#000');
    mask.addColorStop(1,hi<1?'#0000':'#000');
    growing.globalCompositeOperation='copy';growing.fillStyle=mask;
    growing.fillRect(0,0,w,h);
    growing.globalCompositeOperation='source-in';growing.drawImage(image,0,0);
    c.drawImage(growing.canvas,0,0,w,h,left,y,length,h);
  }
  function rainbow(p,start,end,cam){
    const key=p||world;
    if(!ribbons.has(key))ribbons.set(key,bake(p));
    const {left,length,y,surface,depth,body,glow}=ribbons.get(key);
    const t=s.t,seed=p?p.id*.478:0;
    const lo=sat((start-left)/length),hi=end>=left+length-.01?1:sat((end-left)/length);
    if(hi<=lo)return;
    c.save();
    c.globalCompositeOperation='screen';reveal(glow,left,y,length,lo,hi);
    c.globalCompositeOperation='source-over';reveal(body,left,y,length,lo,hi);
    c.globalCompositeOperation='screen';
    if(settings.light){
      // The coloured road emits its own light. Reflect the sun only in
      // the clear top edge, leaving the saturated bands underneath intact.
      const u=min(hi,max(lo,(cam.sunX-left)/length));
      const edge=left+u*length;
      const focus=ease((end-start)/128)*sat(1-abs(cam.sunX-edge)/680);
      pool(c,edge,surface(u),124,9,'#ffdd8d',focus*.76*settings.rim);
    }
    // A soft shaft of sunlight travels along the rim. Its cool echo moves
    // more slowly along the underside. The landing surface stays steady.
    for(let i=0;i<(p?.link?2:p?3:8);i++){
      const lower=i%2,u=fract(seed+i*.61803+t*(lower?-.056:.083)*(p?2:1));
      if(u<lo||u>hi)continue;
      const x=left+length*u,y=surface(u)+depth(u)*(lower?.96:.012);
      const a=ease(min(u-lo,hi-u)*length/94);
      const v=(surface(u+.012)-surface(u-.012))/(length*.024);
      c.save();c.translate(x,y);c.rotate(Math.atan(v));
      pool(c,0,0,149,41,lower?'#78f1ff':'#ffbf56',.62*a);
      // A little light glances across the colours like polished glass.
      if(!lower){
        c.save();c.translate(0,20);c.rotate(-.73+.14*cos(t+3.1*i));
        pool(c,0,0,72,32,'#fff3ad',.42*a);
        pool(c,0,0,51,6,'#fffded',.29*a);
        c.restore();
      }
      pool(c,0,0,105,5,'#fffbe3',.91*a);
      c.restore();
    }
    for(let i=0;i<(p?.link?7:p?14:42);i++){
      const phase=fract(seed+i*.5813+t*(.38+.09*cos(4*i)));
      const u=fract(seed+(.5+i)*.61803+t*(14+8*sin(2.54*i))/length);
      if(u<lo||u>hi)continue;
      const onRim=i%3===0,low=i%4===1;
      const x=left+length*u,h=surface(u)+(low?depth(u):0)-(onRim?0:phase*(low?-23:31));
      const a=ease(min(u-lo,hi-u)*length/26)*sin(PI*phase)**3;
      twinkle(c,x,h,(onRim?19:9)*sqrt(a),i*.67+t*.31,low?'#e1faff':'#fffad6',a);
    }
    // Light collects at the ends of the walkable surface.
    for(const u of [lo,hi]){
      if(p?.link&&(u===0||u===1))continue;
      const a=p?.65:.92,x=left+u*length,h=surface(u);
      pool(c,x,h+3,83,48,'#ffaf49',a);
      pool(c,x,h+1,52,12,'#fff276',a);
      twinkle(c,x,h,12+4*sin(2*t+u*5+seed),.14,'#fff6d5',.93);
    }
    c.restore();
  }
  function arch(X,cam){
    const d=span(),end=L.west+d*range;
    if(!d||L.west>X+1680||end<X-80)return;
    rainbow(null,L.west,end,cam);
    const t=s.t,age=t-s.bridgeAt;
    if(age<1.58){
      const a=1-ease((age-1.13)/.45),h=sunlight(end);
      c.save();c.globalCompositeOperation='screen';
      pool(c,end,h,149,101,'#ff9831',.83*a);pool(c,end,h+23,87,64,'#ffeb93',.98*a);
      twinkle(c,end,h,49,.8*t,'#ffffed',a);
      for(let i=0;i<16;i++){
        const q=fract(i*.852+t*1.34),x=max(L.west,end-214*q);
        twinkle(c,x,sunlight(x)+sin(i*3.79)*72*q,13*(1-q),i+t,hues[i%6],a*(1-q));
      }
      c.restore();
    }
  }
  // Shared between the guided kettle plume and every free cloud. Droplets
  // keep their phase on the way from neutral mist to refracted sunlight.
  const hues=['#ffbd54','#fc8274','#ffe565','#92f6d9','#9ecbff','#e2aeff'];
  function puff(px,py,size,angle,opacity,wide=1){
    if(opacity<.005||size<=0)return;
    c.save();c.translate(px,py);c.rotate(angle);c.globalAlpha=sat(opacity);
    c.drawImage(plume.canvas,-size*wide,-size,2*size*wide,2*size);
    c.restore();
  }
  function droplets(px,py,r,k,seed,shine){
    const t=s.t;
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<51;i++){
      const a=seed+i*5.17,z=fract(t*(.33+.11*cos(a))+i*.382);
      const f=sin(z*PI),dx=(2*fract(i*.75487+seed)-1)*r;
      const x=px+dx+9*sin(t*1.34+a),y=py+cos(a*17.2)*25+48*(z-.6)+.00037*dx*dx;
      const alpha=f*k*(.72+.27*sin(10*t+a));
      const color=shine>.15?hues[i%6]:i%3?'#c2fdff':'#fff6cd';
      if((i%3)===0)twinkle(c,x,y,(3+f*(4+shine*6)),t*.51+i,color,alpha);
      else{
        c.fillStyle=color;c.globalAlpha=sat(alpha);c.beginPath();
        c.ellipse(x,y,1.9*f,2.6*f,.6*sin(a),0,tau);c.fill();
      }
    }
    c.restore();
  }
  // The same colours fan out from a sunlit droplet into the forming bridge.
  // The falloff at both ends is baked in so even a very short beam is soft.
  const cone=u=>8+63*u+7*sin(PI*u);
  const fan=project(colors,384,128,()=>64,cone,u=>ease(u*10)*ease((1-u)*4));
  function scatter(ax,ay,bx,by,d,alpha){
    const len=Math.hypot(bx-ax,by-ay),t=s.t;
    if(len<1||alpha<=0)return;
    c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
    c.globalAlpha=sat(alpha*.84);
    if(bx<ax&&abs(bx-ax)>abs(by-ay))c.scale(1,-1);
    c.transform(1,-.5*d/len,0,1,0,0);
    c.drawImage(fan,0,-d,len,2*d);
    c.globalAlpha=1;
    for(let j=0;j<9;j++){
      const u=fract(t*.94+j*.61803),f=sin(u*PI),h=u*d*(.5+.44*sin(7.6*j));
      twinkle(c,u*len,h,2+6*f,j+t,hues[j%6],f*alpha);
    }
    c.restore();
  }
  function sunOnMist(cam,x,y,width,amount){
    if(!settings.light||width<=0||amount<=0)return;
    const dx=cam.sunX-x,dy=cam.sunY-y,dist=Math.hypot(dx,dy)||1;
    c.save();c.globalCompositeOperation='screen';
    pool(c,x+dx/dist*width*.59,y+dy/dist*29,width*.71,53,'#ffb65e',amount*settings.warm*.83);
    c.restore();
  }
  function kettleMist(power,cam){
    const t=s.t,lit=s.bridgeAt>=0,age=lit?t-s.bridgeAt:-1;
    const cooled=lit?ease(age/1.45):0;
    const grow=max(ease((t-s.heatAt)/.58),lit?ease((age+.23)/.23):0);
    const opacity=power*(1-.86*cooled),reach=428;
    const cx=L.west+19,cy=L.bank-156;
    const trail=u=>y-119-69*sin(PI*u*.94)+25*u+11*sin(u*9+t*1.12);
    c.save();
    for(let i=0;i<49;i++){
      const q=fract(.27*t+i*.61803),f=.54+.45*fract(i*.77);
      const u=q*q*.48+.52*q,edge=sat(1.5-u*1.5),z=sin(q*PI);
      const xx=x+reach*u+sin(q*13+i*6)*17*z,yy=trail(u)+cos(i*2.3+t)*34*z;
      puff(xx,yy,(35+66*z)*f,i+t*.41+q*4,opacity*.25*edge*sat((grow-u)*6)*(.67+z));
    }
    sunOnMist(cam,cx+58,cy-12,139*grow,opacity*grow);
    droplets(cx+58,cy-12,134*grow,opacity*grow,4,sat(age*3));
    if(lit&&age>-.05&&age<1.63){
      // Send the spectrum down through the mist to the advancing edge.
      const bright=ease((age+.05)*8)*(1-ease((age-.63)/.8));
      const to=L.west+min(482,span()*range);
      scatter(cx,cy,to,sunlight(to)+2,79,bright*.99);
      scatter(cx,cy,L.west+5,L.bank-4,48,bright*.81);
      c.globalCompositeOperation='screen';
      pool(c,cx,cy,121,78,'#ffbd31',bright*.88);
      twinkle(c,cx,cy,38,t,'#fff8ba',bright*.96);
      droplets(cx+104,cy+15,155,bright*.84,3,1);
    }
    c.restore();
  }
  function billow(p,cam,fade=1,shine=0){
    const t=s.t,age=t-p.born,r=p.r,swirl=p.vx/780;
    const birth=ease(age/.26),cx=p.x,cy=p.y;
    const trail=sat(1-(age-.36)/1.05)*sat(1-abs(cx-p.source)/230);
    c.save();
    if(trail>.02){
      for(let i=0;i<21;i++){
        const v=fract(t*1.25+i*.619),f=sin(PI*v);
        const x=p.source+(cx-p.source)*v+sin(i+t*3)*(10+v*31);
        const y=p.base+(cy-p.base)*v;
        puff(x,y,29+v*43,i*.55-v*2,fade*.27*f*trail*birth);
      }
      pool(c,p.source,p.base,121,20,'#a4e4ff',.65*trail*fade*birth);
    }
    for(let i=0;i<37;i++){
      const phase=fract(i*.618033+t*(.077+.021*sin(i)));
      const z=i*2.971+(t+phase)*.52,depth=sin(phase*PI);
      const u=2*fract(i*.33803+p.id*.216)-1;
      const px=cx+(u*.92*r+13*sin(z)-swirl*41*depth)*birth;
      const py=cy+18*u*u+17*cos(i*5.7+t*.55)+39*(.41-phase);
      const size=(36+34*depth+19*sin(i*1.49))*(1-.31*u*u)*birth;
      puff(px,py,size,i+phase*1.4,.41*fade*depth,1.29+.22*abs(swirl));
    }
    c.globalCompositeOperation='screen';
    pool(c,cx,cy-7,r*1.15,83,shine?'#fdce78':'#a1ebff',.34*fade*birth);
    sunOnMist(cam,cx,cy,r,fade*birth);
    droplets(cx,cy,r*.93*birth,fade*birth,p.id*.47,shine);
    c.restore();
  }
  // The skim of water mirrors the scenery already rendered above this spot.
  // The reflected image breaks into wide ripples as it hits uneven ground.
  const reflection=canvas2d(780,209);
  function puddle(p,cam){
    const a=s.t-p.born,r=p.r*ease(a/.24);
    if(r<1)return;
    const x=p.x,y=p.y+3,t=s.t;
    const m=c.getTransform();
    reflection.clearRect(0,0,330,180);
    reflection.drawImage(c.canvas,x-r+m.e,y-195+m.f,2*r,180,0,0,2*r,180);
    c.save();pool(c,x,y,r*1.14,21,'#082450',.92);
    c.beginPath();
    for(let i=0;i<=76;i++){
      const u=i*tau/76,xx=x+cos(u)*r,yy=y+sin(u)*(11+sin(u*5+t)*2.1+1.2*sin(u*12-t));
      if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
    }
    c.closePath();c.strokeStyle='#a4fbff';c.lineWidth=2.1;c.stroke();c.clip();
    c.fillStyle='#0b6199';c.fill();
    c.globalAlpha=.57;
    for(let i=0;i<16;i++){
      c.drawImage(reflection.canvas,0,160-i*10,r*2,10,x-r+4*sin(i*5+t*6),y-16+i*2,r*2,2);
    }
    c.globalCompositeOperation='screen';pool(c,x,y+2,r,16,'#28ddff',.72);
    if(settings.light){
      const dx=cam.sunX-x,side=dx/(Math.hypot(dx,cam.sunY-y)||1);
      pool(c,x+r*.73*side,y-4,r*.64,7,'#ffd269',settings.warm);
    }
    for(let i=0;i<4;i++){
      const q=fract(t*.5+i*.25);
      c.strokeStyle='#beffff';c.lineWidth=1.64;c.globalAlpha=.88*(1-q);
      c.beginPath();c.ellipse(x,y,r*q,13*q,0,0,tau);c.stroke();
    }
    c.restore();
    for(let i=0;i<6;i++){
      const z=fract(.63*t+i*.3819);
      twinkle(c,x+sin(i*7.1)*r*.85,y+4-22*z,7*sin(z*PI),t*.6,'#bbfaff',sin(PI*z));
    }
  }
  function lightLedge(p,cam){
    const r=world.field.radius(p),age=s.t-p.born;
    if(r<1)return;
    c.save();
    rainbow(p,p.x-r,p.x+r,cam);
    c.globalAlpha=1;c.globalCompositeOperation='screen';
    const burst=sat((.72-age)*2.4);
    for(const sign of [-1,1]){
      const x=p.x+sign*r,y=world.field.top(p,x);
      pool(c,x,y,91,67,'#ffb454',burst*.79);
      twinkle(c,x,y,4+22*burst,s.t,'#fffce6',burst);
    }
    c.restore();
  }
  function materials(X,cam,frost){
    // Weave underneath the little platforms so that their tips stay legible.
    for(const p of world.field.links){
      const length=world.field.litLength(p);
      if(length<1||p.x+p.r<X-80||p.x-p.r>X+1680)continue;
      const left=p.x-p.r,right=p.x+p.r;
      if(p.dir>0)rainbow(p,left,left+length,cam);
      else rainbow(p,right-length,right,cam);
    }
    for(const p of world.field.patches){
      if(p.crest||p.type==='platform'||p.x+p.r<X-80||p.x-p.r>X+1680)continue;
      if(p.type==='wet')puddle(p,cam);
      else if(p.type==='mist')billow(p,cam);
      else{
        const a=s.t-p.born;
        if(p.type==='ice'){
          if(p.base===p.y&&a<.45)billow({...p,r:p.r-68,born:p.born-2},cam,1-ease(a/.45));
          frost.ledge(cam,p);
          continue;
        }
        if(a<.7)billow({...p,born:p.born-2},cam,1-ease(a/.7),1);
        if(a<.67){
          const r=world.field.radius(p);
          for(const sign of [-1,1])scatter(p.x,p.y-12,p.x+sign*r,p.y+44,84,.68*(1-ease((a-.15)/.37)));
        }
        lightLedge(p,cam);
      }
    }
  }
  function steam(power,cam){
    const t=s.t,age=t-s.heatAt,high=s.route==='steam',burst=high?1-sat((t-s.launchAt)/1.08):0;
    if(!high)kettleMist(power,cam);
    const dist=high?310:138;
    c.save();
    if(high){
      sunOnMist(cam,x,y-210,68,power);
      c.globalCompositeOperation='screen';
      pool(c,x,y-195,82,208,'#ffb37b',power*.35);
      pool(c,x,y-168,50,159,'#ffeec5',power*.63);
    }
    for(let i=0;i<37;i++){
      const speed=(high?1.09:.7)*(.78+.38*fract(.572*i));
      const q=fract(t*speed+i*.28541);
      if(q>age*speed)continue;
      const fade=sat(9*q)*(1-q)**1.06;
      const drift=sin(i*12.5+t*2.8+q*6)+(high?.28:1.1)*q;
      const xx=x+drift*(32*q+5)+cos(i*20.2)*(6+q*32);
      const yy=y-120-dist*q*(.85+.21*cos(i*3.6));
      const r=(15+57*q)*(1+.28*sin(i*7));
      c.save();c.translate(xx,yy);c.rotate(i+q*cos(i*7)*2.4);
      c.globalAlpha=sat((.31+.24*burst)*power*fade);
      c.drawImage(plume.canvas,-r,-r,r*2,r*2);c.restore();
      if(high&&i%4===1)twinkle(c,xx,yy,8,1.2*q,'#ffedc7',fade*.84);
    }
    c.restore();
  }
  function stove(X,heat,cam){
    if(X>x+530)return;
    const t=s.t;
    const flicker=.94+.052*sin(8*t)+.043*sin(12.65*t+1.9);
    const hue=heat*flicker,h=146,w=h*kettle.w/kettle.h;
    const v=Math.round(13*hue)/13;
    if(v!==temp||mode!==settings.light){
      temp=v;mode=settings.light;
      kettle.illuminate(-.43+.47*v,.6-.76*v,[1.2+1.38*v,.93-.28*v,.64-.39*v],mode);
    }
    pool(c,x+3,y-1,89,14,'#271124',.86);
    pool(c,x,y-61,96,91,'#ff541b',.4*hue);
    if(mode){
      copper.shade(cam.sunX-x,y-h*.5-cam.sunY,settings.rim,.76+.19*settings.warm);
      copper.cast(c,x,y,w,h,cam.sunX,cam.sunY);
      copper.draw(c,x-.5*w,y-kettle.info.base*h,w,h);
      if(hue>0){
        c.save();c.globalCompositeOperation='screen';c.globalAlpha=sat(hue*.7);
        c.drawImage(kettle.shaped,x-.5*w,y-kettle.info.base*h,w,h);
        c.restore();
      }
    }else c.drawImage(kettle.flat,x-.5*w,y-kettle.info.base*h,w,h);
    if(heat>0){
      c.save();c.globalCompositeOperation='lighter';
      pool(c,x,y-129,27,8,'#ff7a19',.84*hue);
      pool(c,x,y-125,38,51,'#fa410f',.35*hue);
      c.restore();steam(heat,cam);
    }
  }
  function goldCast(tip){
    const shot=s.shot;
    if(shot?.kind!=='gold')return;
    const age=s.t-shot.t,lit=sat(age/.24);
    const ox=shot.x+shot.face*88,oy=shot.y-114,lead=1-ease(age/.35);
    const px=ox+lead*(tip.x-ox),py=oy+lead*(tip.y-oy);
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<61;i++){
      const f=sat((age-i*.0031)/.23),z=sat(1-max(0,age-i*.0031-.23)*4.5);
      if(!f||!z)continue;
      const k=sin(f*PI),r=1-i/61,theta=i*.27+s.t*19;
      const x=px+(shot.tx-px)*f+cos(theta)*k*9;
      const y=py+(shot.ty-py)*f-42*k+sin(theta)*k*16;
      pool(c,x,y,15*r+2,13*r+1,i%3?'#ffc92d':'#ffea99',.49*z);
      if(i%6===0)twinkle(c,x,y,7+6*r,theta,'#fffad5',z);
    }
    const a=lit*sat((.73-age)*2.7);
    pool(c,shot.tx,shot.ty,100,90,'#ffb421',a);
    twinkle(c,shot.tx,shot.ty,33,.16+age,'#fffdf2',a);
    c.restore();
  }
  return {arch,stove,goldCast,materials};
}
