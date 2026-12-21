// Pivots are expressed in each painting's own coordinates. Render the
// articulated silhouette at twice game resolution before sampling it.
function makeSkyDragon(sheet,kind,resolution=536){
  const {min,max,cos,sin,PI,abs}=Math,gold=kind==='gold',tau=2*PI;
  const sat=x=>max(0,min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
  function layer(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    return a.getContext('2d');
  }
  const W=resolution,H=Math.ceil(W*.85),c=layer(W,H);
  const pivot=gold?[811,560]:[792,551],span=gold?1470:1280;
  // Build clean pieces with space for texture filtering. Overlap rounded
  // limb ends at the shoulder, so a reaching paw never opens a seam.
  function part(x,y,w,h,ax,ay,mask){
    const a=layer(w+4,h+4);a.translate(2-x,2-y);
    if(mask)a.clip(new Path2D(mask));
    a.drawImage(sheet,x,y,w,h,x,y,w,h);
    return {pic:a.canvas,ox:ax-x+2,oy:ay-y+2};
  }
  const faces=gold?[0,480,960].map(dx=>part(100+dx,0,379,312,dx+253,195)):
    [0,495,990].map(dx=>part(67+dx,0,423,350,dx+292,261));
  const torso=gold?part(552,318,516,368,...pivot,
    'M552 318H1068V686H622L598 670Q607 645 570 637L552 636Z'):
    part(589,383,422,316,...pivot,'M589 383H1011V699H641V649Q637 612 606 589L589 569Z');
  const near=gold?part(4,315,530,378,476,606):part(7,352,534,366,503,643,
    'M7 352H541V718H207V672H7Z');
  const far=gold?part(1160,315,353,380,1210,625):part(1066,382,451,315,1104,627);
  const arm=gold?part(1164,696,281,320,1221,751):part(1160,741,290,196,1227,802,
    'M1160 826Q1223 812 1244 745H1450V937H1160Z');
  const leg=gold?part(740,694,289,324,932,760):part(650,710,317,310,878,790,
    'M650 710H862Q887 780 950 788L967 805V1020H650Z');
  const tail=gold?part(7,693,695,325,633,864):part(20,674,536,335,512,882,
    'M20 674H184V740H556V1009H20Z');
  // Keep the root of the near wing tucked into the shoulder scales.
  if(!gold){
    const g=near.pic.getContext('2d');g.resetTransform();const fade=g.createLinearGradient(458,285,516,321);
    fade.addColorStop(0,'#fff');fade.addColorStop(.65,'#fff0');g.globalCompositeOperation='destination-in';
    g.fillStyle=fade;g.fillRect(0,0,near.pic.width,near.pic.height);
  }
  const shadow=far.pic.getContext('2d');
  shadow.resetTransform();shadow.globalCompositeOperation='source-atop';
  shadow.fillStyle=gold?'#be661838':'#55142a41';
  shadow.fillRect(0,0,far.pic.width,far.pic.height);
  // The shadowed paws are behind the rib cage, the spine covers the root.
  function paint(piece,x,y,scale=1,rotation=0){
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
    c.drawImage(piece.pic,-piece.ox,-piece.oy);c.restore();
  }
  function glint(x,y,r,a,warm=true){
    if(a<.02||r<.1)return;
    c.save();c.translate(x,y);c.scale(r,r);c.globalCompositeOperation='screen';c.globalAlpha*=sat(a);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#fffde9');g.addColorStop(.13,warm?'#ffef90':'#e7ffff');
    g.addColorStop(.42,warm?'#ffab3577':'#67f8ff77');g.addColorStop(1,'#ff741000');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
    if(gold){
      c.fillStyle='#ffffe9';c.rotate(.21);
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(-.031,0);c.quadraticCurveTo(0,-.21,0,-(j%2?.76:1.08));
        c.quadraticCurveTo(.014,-.2,.032,0);c.fill();c.rotate(PI/2);
      }
    }
    c.restore();
  }
  // Project a bent wing along its span. The shoulder starts the downstroke,
  // the wrist follows and the outside flight feathers flex last. Each strip
  // shares both endpoints with its neighbour, including at full extension.
  function wing(front,time,phase,fold,spell){
    const piece=front?near:far,{pic,ox,oy}=piece;
    const dir=front?-1:1,reach=front?ox:pic.width-ox;
    const size=gold?(front?1.31:1.20):(front?1.04:.99);
    const x=gold?(front?23:132):(front?24:105);
    const y=gold?(front?-49:4):(front?-38:-53);
    c.save();c.translate(x,y);c.scale(size,size);
    const beat=phase+(front?0:.16);
    const tuck=sat(fold*.5+.11*cos(beat-.9));
    const down=(.5+.5*sin(beat-.42))*(1-.35*spell);
    const wide=1-.22*tuck+.025*sin(beat-.6);
    const chord=1-.23*down-.30*tuck;
    const count=front?24:18;
    let prevX=0,prevY=0;
    for(let j=1;j<=count;j++){
      const u=j/count,d=u*reach;
      const swing=.5+.5*sin(beat-.95*u-.48*u*u);
      const flex=u*(.085*cos(2*beat-2.4*u)+.07*sin(beat-2*u));
      const theta=(front?-.20:gold?.33:.13)+.27*tuck-.13*spell+
        (front?1.12:.69)*swing*(1-.39*spell)+flex;
      const dx=prevX+dir*reach/count*wide*cos(theta),dy=prevY+reach/count*sin(theta);
      const len=reach/count;
      const l=dir>0?ox+(j-1)*len:ox-d;
      const r=l+len;
      const a=max(0,l-(j===1&&front===false?ox:1.2));
      const b=min(pic.width,r+(j===1&&front?pic.width-ox:1.2));
      c.save();c.translate(prevX,prevY);
      c.transform((dx-prevX)*dir/len,(dy-prevY)*dir/len,-dir*.29*down,chord,0,0);
      c.drawImage(pic,a,0,b-a,pic.height,a-(dir>0?l:r),-oy,b-a,pic.height);
      c.restore();
      prevX=dx;prevY=dy;
      if(gold&&front&&j===15)glint(dx+10,dy-143*chord,57,Math.pow(max(0,sin(time*3.6)),16));
    }
    c.restore();
  }
  // The tail's last link carries the flame / feather fan. Propagate rotations
  // down connected links, following the painted centreline along the curve.
  function train(t,phase,speed,spell){
    c.save();c.translate(gold?-157:-121,gold?88:64);
    const scale=gold?.87:.91;
    c.scale(scale,scale);
    const {pic,ox,oy}=tail,len=(ox-(gold?250:142))/14;
    let x=ox,y=oy;
    for(let i=0;i<=14;i++){
      const u=i/14,theta=.22*sin(3.8*t-u*3.6)+.13*sin(phase-u*2.31)
        +.1*speed-.09+u*(.18*cos(3.2*t-u*2)+spell*.16);
      const a=i===14?0:Math.floor(x-len-1),b=i?Math.ceil(x+1):pic.width;
      c.save();c.rotate(theta);c.drawImage(pic,a,0,b-a,pic.height,a-x,-y,b-a,pic.height);
      if(i===14){
        if(gold){
          glint(193-x,58-y,47,Math.pow(max(0,sin(2.96*t+.3)),12));
        }else{
          c.translate(85-x,139-y);
          glint(0,-36,110,.52+.11*sin(16*t)+.25*spell);
          glint(13*sin(t*7),-55+17*sin(t*12),65,.38+.19*cos(21*t));
          c.globalCompositeOperation='lighter';
          for(let j=0;j<11;j++){
            const v=(t*(.87+.064*j)+j*.628)%1;
            const q=sin(v*PI);c.globalAlpha=q*(.73+.22*spell);
            const px=-v*(92+50*speed)+sin(j*25+v*7)*37,py=-64-v*(88+25*cos(j));
            c.fillStyle=j%3?'#ffa222':'#fff69b';
            c.beginPath();c.ellipse(px,py,3.4*q,7*q,-.36,0,tau);c.fill();
          }
        }
      }
      c.restore();
      const nx=x-len,ny=oy+(gold?110:76)*smooth((i+1)/15);
      const dy=ny-y;
      c.translate(-len*cos(theta)-dy*sin(theta),-len*sin(theta)+dy*cos(theta));
      x=nx;y=ny;
    }
    c.restore();
  }
  // Use a moving key and a fainter return light on the metallic silhouette.
  // Keep the original darks in the feather grooves and the eyelashes.
  function polish(t){
    const k=(t*.3+.18)%1,peak=W*(k*1.65-.3);
    c.save();c.globalCompositeOperation='source-atop';
    const g=c.createLinearGradient(peak-.27*W,.1*H,peak+.17*W,.25*H);
    g.addColorStop(0,'#5c1d0000');g.addColorStop(.23,'#9e320022');
    g.addColorStop(.46,'#ffcc4800');g.addColorStop(.56,'#fffbd037');
    g.addColorStop(.60,'#ffffeb8a');g.addColorStop(.64,'#fff8de34');
    g.addColorStop(.76,'#fda31a09');g.addColorStop(1,'#ffc21b00');
    c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
  }
  function draw(ctx,x,y,width,face,t,pose={}){
    const {spell=0,run=0,lift=0,castAge=-1}=pose;
    // A quick brace, then the head leads the paws into the cast. The tail
    // and shoulders relax on a longer clock than the wand's flash.
    const at=(start,duration)=>smooth((castAge-start)/duration);
    const brace=at(0,.06)-at(.06,.097),send=at(.044,.145)-at(.19,gold?.41:.29);
    const settle=at(.16,.15)-at(.36,.26);
    const phase=t*(gold?5.79:8.76)+(gold?.71:.29)+.14*sin(2.6*t);
    const push=sin(phase),reach=sat(spell),speed=sat(run),dive=sat(-lift);
    const flap=(gold?14:18)*sin(phase-1.24)+8*cos(2.54*t);
    c.clearRect(0,0,W,H);
    c.save();c.translate(W*(gold?.581:.57),H*.58);c.scale(W/span,W/span);
    c.translate(10*reach+26*send-13*brace,flap-16*send+9*settle);
    c.rotate(.046*cos(phase)-.102*lift+.091*speed-.059*reach+.084*brace-.064*send);
    const tuck=dive*.72+.29*speed+.21*brace;
    wing(false,t,phase,tuck,reach);
    const step=.15*sin(phase-1.86)-.19*speed+.19*dive;
    paint(leg,gold?-61:-39,54,gold?.72:.73,step-.23);
    paint(arm,gold?159:122,gold?-42:11,gold?.56:.69,.02+.09*push-.18*reach);
    train(t,phase,speed,reach);
    paint(torso,0,0);
    wing(true,t,phase,tuck,reach);
    paint(leg,gold?-122:-107,gold?34:36,gold?.77:.74,.17+.126*sin(phase-.91)+.21*speed-.14*dive);
    c.save();
    c.translate((gold?181:152)+12*send,(gold?-191:-97)+9*brace);
    c.rotate((gold?-.05:.118)+.042*sin(3.1*t)-.044*cos(phase-.6)-.084*lift+.091*reach-.087*brace+.079*send);
    const blink=t%(gold?6.7:5.5);
    const closed=abs(blink-1.43)<.071||abs(blink-4.11)<.076||(!gold&&abs(blink-4.43)<.048);
    const expression=reach>.19||send>.48?2:closed?1:0;
    const scale=gold?.943:1.055;
    paint(faces[expression],0,0,scale);
    if(gold)glint(73,18,27,Math.pow(max(0,cos(t*2.21)),14),false);
    const breath=max(reach*.68,send);
    if(breath>.03){
      glint(gold?145:140,gold?36:15,gold?62:88,breath*.79);
      // Small rising cinders and gold dust indicate which dragon answered.
      for(let j=0;j<12;j++){
        const v=(j*.618+t*(1.38+.05*j))%1;
        if(castAge>=0&&v>castAge*2.6)continue;
        const a=breath*sin(v*PI),u=gold?145:140;
        const px=u+v*(72+42*sin(j*3.84)),py=(gold?36:15)-v*v*103+v*33*sin(7*t+2.36*j);
        glint(px,py,gold?27:19,a*.8);
        c.save();c.globalAlpha=sat(a);c.fillStyle=gold?'#fffbc8':'#ffac2b';
        c.beginPath();c.ellipse(px,py,4.3,7.8,.84,0,tau);c.fill();c.restore();
      }
    }
    c.restore();
    paint(arm,gold?94:49,gold?-51:-13,gold?.659:.741,(gold?.21:.26)+.12*sin(phase-1.02)-reach*.57-.29*settle+.07*lift);
    if(gold){
      glint(24,23,49,Math.pow(max(0,sin(3.21*t-1)),10));
      glint(107,-64,74,.2*reach+.73*Math.pow(max(0,cos(2.4*t+.7)),15));
    }
    c.restore();
    if(gold)polish(t);
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.imageSmoothingQuality='high';
    ctx.drawImage(c.canvas,-width/2,-width*H/W/2,width,width*H/W);ctx.restore();
  }
  function portrait(ctx,size){
    ctx.fillStyle=gold?'#65402c':'#66282d';ctx.fillRect(0,0,size,size);
    const k=size/(gold?360:384);
    ctx.save();ctx.scale(k,k);ctx.imageSmoothingQuality='high';
    const {pic,ox,oy}=faces[0];
    ctx.translate(gold?139:183,gold?223:259);ctx.scale(1.07,1.07);
    ctx.drawImage(pic,-ox,-oy);
    ctx.restore();
  }
  return {draw,portrait};
}

// Both mountain playtests use screen coordinates. Leave room above the
// hero for a turn when she has her back to the edge of the screen.
function mountainCompanions(c,art){
  const fliers={fire:makeSkyDragon(art['blaze-rig'],'fire'),gold:makeSkyDragon(art['gold-rig'],'gold')};
  const sheet=document.createElement('canvas');sheet.width=576;sheet.height=328;
  const fine=sheet.getContext('2d');
  fine.scale(2,2);fine.imageSmoothingQuality='high';
  function draw(p,height=158,compact=false){
    const {dragon:k,face,t}=p;
    if(!fliers[k]&&k!=='luck')return false;
    const size=compact?.82:1;
    const x=Math.max(109,Math.min(1491,p.x-151*size*face));
    const gap=Math.max(0,1-Math.abs(x-p.x)/116);
    const y=Math.max(87,p.y-height-87*gap+10*Math.sin(t*3.14));
    if(k==='luck'){
      fine.clearRect(0,0,288,164);
      drawLucky(fine,art['lucky-rig.png'],144,82,220*size,face,t);
      c.drawImage(sheet,x-144,y-82,288,164);
    }else{
      const isCaster=p.shot&&(p.shot.k||p.shot.kind||(p.shot.fire?'fire':'gold'))===k;
      fliers[k].draw(c,x,y,(k==='fire'?209:235)*size,face,t,{spell:isCaster?p.wand:0,run:p.run,lift:p.lift,
        castAge:isCaster?t-p.shot.t:-1});
    }
    return true;
  }
  return {draw,fliers};
}
