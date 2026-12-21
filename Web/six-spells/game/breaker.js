// Splash's wave is a moving section of water. The shore, the back of
// the swell and the overturning lip all use the same world coordinates.
function curlFactor(q){
  return 1-(.18+.32*q)*q*q;
}
function breakerSection(age,depth,runout=0){
  const {sin,cos,PI,min,max}=Math;
  const ease=n=>(n=max(0,min(1,n)),n*n*(3-2*n));
  const grow=ease(age/.32),fall=ease(runout);
  // The leading sheet first rolls out over an air pocket, then gravity
  // carries it down. The lip hits the trough ahead of the rider.
  const clock=min(1,age/1.12+fall*.82);
  const turn=ease((clock-.09)/.53),theta=(.035+.465*turn)*PI;
  const drop=min(1,max(0,(clock-.62)/.199))**1.56;
  const impact=ease((clock-.74)/.185);
  const h=max(27,min(224,depth+24));
  const energy=(.28+.72*grow)*(1-.75*impact)*(1-.83*fall);
  const cx=22+52*energy,cy=h*(.405-.03*turn);
  const rise=(9+16*turn)*energy,inner=cy*(.28+.5*turn);
  const w=8+63*energy,thick=9+29*energy;
  const span=(146+330*grow)*(1+.21*fall);
  const outer=w+thick;
  const reach=outer*sin(theta);
  const lipX=cx+reach*curlFactor(drop);
  const lipY=cy-(cy+rise)*cos(theta)+(h-cy)*drop*.86;
  return {age,grow,fall,h,turn,theta,drop,impact,energy,cx,cy,rise,inner,w,thick,span,outer,lipX,lipY};
}
if(typeof module!=='undefined')module.exports=breakerSection;

function makeSplashBreaker(c,optics,world,settings,onBreak){
  const {normal,idx,pigment,dropArt,dab,snapshot,stride,edgeX,edgeY}=optics;
  const {s,layout:L}=world;
  const {abs,min,max,cos,sin,PI,sqrt,exp,floor}=Math;
  const sat=x=>min(1,max(0,x)),ease=n=>(n=sat(n),n*n*(3-2*n));
  const frac=x=>x-floor(x);
  const W=852,H=334,X=588,Y=68;
  const surface=canvas2d(W,H),pixels=surface.createImageData(W,H),rgba=pixels.data;
  let environment;
  const back=new Float32Array(W),slope=new Float32Array(W);
  const trail=[],spray=[];
  let ride=null,remnant=null,previous=-1;
  function clear(){ride=remnant=null;previous=-1;trail.length=spray.length=0}
  function start(dir=s.face){
    // On a cutback the first wave carries on without its rider. Keep
    // at most one collapsing crest, even if the player taps rapidly.
    if(ride&&s.t-ride.born>.08){
      remnant=ride;
      remnant.ended??=s.t;
    }
    ride={x:s.x,y:s.y,dir,born:s.t,ended:null,broken:false,last:s.t-.03};
  }
  function profile(f,x){
    if(x>0)return -f.rise*ease(x/f.cx);
    const a=sat(-x/f.span);
    const wake=sin(a*PI);
    return (f.h-6)*a**1.24+wake*(sin(a*9.7+f.age*6.7)*.068*f.h+
        5.6*sin(a*24+12*f.age)+2.3*sin(a*43+17*f.age));
  }
  function crown(f,u){
    const angle=f.theta*u;
    return {x:f.cx+f.outer*sin(angle),y:f.cy-(f.cy+f.rise)*cos(angle)};
  }
  function spout(f,u){
    const q=f.drop*u;
    return {x:f.cx+f.outer*curlFactor(q),y:f.cy+(f.h-f.cy)*q*.86};
  }

  function refract(f,originX,dir,cam){
    const {h,cx,cy,inner,w,outer,rise,span,drop,impact,theta,age}=f;
    const src=environment,{e:screenX,f:screenY}=c.getTransform();
    const light=settings.light?settings.rim:.1,warm=settings.light?settings.warm:.1;
    const sun=(cam.sunX-originX)*dir,t=s.t,lean=sun/sqrt(sun*sun+190000);
    const phase=age*123,slide=age*82;
    const left=-min(X-1,Math.ceil(span)),right=Math.ceil(cx+outer+3);
    const neck=cx-w;
    for(let x=left-1;x<=right;x++){
      back[X+x]=profile(f,x);
      if(x>left-1)slope[X+x]=back[X+x]-back[X+x-1];
    }
    rgba.fill(0);
    const maxY=min(H-Y-1,Math.ceil(h+27));
    const tipX=cos(theta),tipY=sin(theta),ry=cy+rise,rs=cy-inner;
    const invW=1/w,invOuter=1/outer,invH=1/max(32,h),invSpan=1/span;
    const root=min(inner,w)*.47,outRoot=min(ry,outer)*.48;
    const runout=36+2.21*w;
    // Scan the two walls separately. A column may contain water, open
    // air below the overhang and a second patch of water in the trough.
    for(let y=-Math.ceil(rise)-4;y<=maxY;y++){
      const a=(y-cy)/(h-cy),b=(cy-y)/inner,arch=(cy-y)/ry;
      const insideHole=y>=rs&&y<cy;
      const deep=sqrt(max(0,1-a*a));
      const face=y<rs?cx:y<cy?cx-w*sqrt(max(0,1-b*b)):
        neck+runout*(1-deep)+impact*max(0,a)*63;
      const ay=sat(a);
      const roll=sqrt(max(0,1-arch*arch)),rimX=outer*roll;
      const baseH=(y-h);
      let lo,hi;
      if(y<cy){
        lo=cx+(insideHole?w*sqrt(max(0,1-b*b)):0);
        hi=cx+rimX;
      }else{
        const q=a/.86;
        lo=cx+(w+5*q)*curlFactor(q);
        hi=q<=drop+.27?cx+outer*curlFactor(q):0;
      }
      const rear=left+max(0,floor((-left)*(.75-min(1,max(0,y/h+0.42)))));
      const end=min(W-X-1,Math.ceil(max(face,hi)+4));
      const z=sin((y+age*97)*.047),accel=(y-cy)*(y-cy)*invH;
      const chop=sin(y*.17-age*16)+.57*sin(y*.071-age*9+.5*z);
      const hollow=1-b*b,skyArc=1-arch*arch,limit=(cy-y)*tipY+drop*(h-cy)*.86;
      const spread=ease((a-.33)/.73);
      for(let x=rear;x<=end;x++){
        const k=x+X,cap=x>cx?-rise:back[k],delta=y-cap;
        if(delta<-8&&x<=cx)continue;
        const arc=x>face&&x>=cx&&hi>lo;
        if(!arc&&x>face+3)continue;
        if(arc&&(x<lo-4||x>hi+4))continue;
        // Follow the curl instead of scrolling straight across its face.
        const under=sat((x+122)/185);
        const advect=under*accel*(.86+under*.55);
        const qx=x-advect+5*z,by=y-.29*cap;
        const k0=idx(qx*.67+.22*y-phase,by*.81+slide);
        const k1=idx(qx*.39-y*.4+age*32,by*1.47+.2*qx+phase*.42);
        const n=normal[k0]+normal[k1]*.39,v=normal[k1+1]*.66+normal[k0+1]*.76;
        const waterline=delta+v*3.1+n*1.1;
        const ax=(x-cx)*invW,ox=(x-cx)*invOuter;
        const interior=(ax*ax-hollow)*root;
        const exterior=(skyArc-ox*ox)*outRoot;
        // The face and the pouring lip share a continuous normal field
        // across the top. Let small ripples break up the inner silhouette.
        const fromWall=arc?(y<cy?interior:x-lo):
          (y<cy?interior:face-x);
        const crest=arc?min(hi-x,y<cy?exterior:hi-x):waterline;
        const edge=min(crest,fromWall+(n+chop)*2.07);
        const taper=sat((face-x+9*n+7*v)*.014);
        const tips=arc?sat((limit-(x-cx)*tipX+13+6*n+9*v)*.064):1;
        const edgeAlpha=sat(.56+edge*.48)*sat((span+x)*.012)*
          sat((23-baseH+v*11+n*5)*.026)*(1-spread*(1-taper)*(arc?0:1))*tips;
        if(edgeAlpha<=0)continue;
        const curl=arc?1:sat(1.08-fromWall*.011)*sat((h+4-y)*invH*2.5);
        const rollMix=sat((ax+.82)*1.25)*sat(1-a*4);
        const flat=arc?sat((hi-x)/max(1,hi-lo)):sat(delta/max(22,h-cap));
        const u=flat+rollMix*(sat(exterior/max(1,interior+exterior))-flat);
        const bevel=1-sat((edge+1)/27);
        const side=arc?(.5-u)*1.64:under*(.43-.79*ay)+(x>cx?0:slope[k]*.47);
        const nx=side*(1-rollMix)+ox*(1.4-2*u)*rollMix+.082*n+.056*v;
        const ny=(.51-u)*(1+rollMix*arch)+.13*v;
        // The bent view displaces the opposite shore much further near
        // the rolled lip. A small separation at grazing angles catches
        // a warm/cool fringe. Deep water absorbs more of that view.
        const offset=.4+.49*curl+.15*bevel+.12*n;
        const sx=screenX+dir*(x+(nx*127+n*4+v*3)*offset);
        const sy=screenY+y-(129+73*curl+22*bevel+ny*117+10*n+7*v)*(.66+.32*(1-u));
        const address=4*((min(edgeX,max(8,sx))>>1)+stride*(min(edgeY,max(1,sy))>>1));
        const split=dir*4*((1+curl+.5*bevel)|0);
        const intensity=sat(.59+.14*n+.08*v);
        const depth=sat((span+x)*invSpan*1.61);
        const pigmentU=abs((((qx*1.39+slide*.55+v*11+5248)|0)&1023)-511);
        const pigmentV=min(127,max(0,16+u*94+v*14+n*6))|0;
        const p=4*(min(511,pigmentU)+512*pigmentV);
        const sunspot=max(0,1-abs(nx*.84+ny*.28-.66*lean)*2.7);
        const lightNet=normal[k0+2]*sat(.36+v*.64)+normal[k1+2]*sat(.4+n*.65);
        const filament=lightNet*lightNet*light*1.35;
        const square=sunspot*sunspot;
        const glow=light*(square*square*square*(.24+bevel*.78)+.46*bevel)*(.61+.38*intensity);
        const clear=sat((.34+.41*curl+.08*bevel+.034*n)*(1-.5*ay));
        const pigmentWeight=(.41-.28*curl)*(.58+.42*depth);
        const blue=sat(.59+.23*v+.14*n+.15*z);
        const tint=sat(.24+.61*curl+.21*sunspot+.13*v);
        const saline=sat(1-crest/16+.36*v+.16*n);
        const air=sat((saline*.66+impact*under*sat(.53+.42*v+.33*n)*.78)*(.6+.39*intensity));
        const o=4*((y+Y)*W+k);
        const liquid=1-air;
        rgba[o]=(src[address+split]*clear+pigment[p]*pigmentWeight+1+7*tint+16*blue-
          18*depth+filament*118+glow*(98+118*warm))*liquid+air*244;
        rgba[o+1]=(src[address+1]*clear+pigment[p+1]*pigmentWeight+14+47*tint+26*blue+
          filament*132+glow*135)*liquid+air*250;
        rgba[o+2]=(src[address+2-split]*clear+pigment[p+2]*pigmentWeight+62+23*blue-
          9*tint+filament*88+glow*(120-warm*60))*liquid+air*255;
        rgba[o+3]=255*edgeAlpha;
      }
    }
    surface.putImageData(pixels,0,0);
    c.drawImage(surface.canvas,-X,-Y);
  }

  function lip(f,u){
    const inner=(f.w+5*f.drop)*curlFactor(f.drop)*sin(f.theta);
    return {x:f.lipX+(f.cx+inner-f.lipX)*u,
      y:f.lipY+(f.cy+f.rise-f.inner)*cos(f.theta)*u};
  }
  function whitewater(f){
    const {age,span,cx,cy,turn,drop,energy,h,theta,outer,impact}=f;
    // Independent trains shear past each other along the back and rim.
    for(let layer=0;layer<2;layer++){
      const count=layer?52:31;
      for(let i=0;i<count;i++){
        const a=frac((i+sin(i*31.2)*.24)/count+age*(layer?.39:.25));
        const x=a*(span+cx)-span;
        const y=profile(f,x);
        const q=sin(i*3.76+9*age)*.44+.56;
        const r=Math.atan(slope[X+(x|0)])+.19*sin(i+age*7);
        const v=layer?1:.53;
        const size=(layer?27:58)*(1+q*.66);
        const pressure=ease((a-.67)*3);
        dab(i+layer,x,y+(layer?2:8)+5*sin(i*5.19+age*9),size,(layer?18:30)*(q*.61+.56),r,
          (.5+.44*q)*v*ease(a*4)*(.77+.23*pressure));
      }
    }
    const arcLength=theta*outer;
    for(let i=0;i<25;i++){
      const u=frac(i*.6343+f.age*.99),a=u*theta;
      const at=crown(f,u),q=sin(5*i+11*age);
      const wavelet=3.9*q;
      const r=Math.atan2((cy+f.rise)*sin(a),outer*cos(a));
      dab(i,at.x+wavelet*sin(a),at.y-wavelet*cos(a)+2,36+10*q,21+6*q,r+.08*q,
        sat((arcLength+2)/96)*(.57+.33*q));
    }
    for(let i=0;i<16;i++){
      const u=frac(i*.617+age*1.57),at=spout(f,u);
      dab(i,at.x-5+4*sin(i*3.3+age*13),at.y,29,17+8*u,1.48+u*.7,
        sat(drop*1.6)*(.65+.34*cos(i*5)));
    }
    const curl=ease((age-.07)/.44);
    // A row of short, aerated streams overtakes the glassy sheet.
    const forward=cos(theta)-drop*.83,down=sin(theta)*(1-impact);
    for(let i=0;i<27;i++){
      const u=frac(i*.618),at=lip(f,u),q=sin(i*2.83+age*14);
      const length=5+(10+11*drop)*(.57+.43*q);
      const angle=theta+.65*drop+.47*sin(i*7+age*8);
      const x=at.x+(length-8)*forward+q*5,y=at.y+(length-7)*down;
      const wet=ease((h+3-y)/34);
      dab(i,x,y,24+length,16+(1+q)*9,angle,wet*(.29+.59*curl)*(.8+.19*q));
      if(i%2===0)dab(i+2,x+forward*length*.65,y+down*length*.59,15+.63*length,7+4*q,angle,.62*curl*wet);
    }
    // White water wells up on impact and fills the hollow from below.
    if(impact>0)for(let i=0;i<45;i++){
      const u=frac(i*.6381),v=sin(i*4.867+age*19);
      const q=sin(u*PI),x=f.lipX-97+u*183-28*impact;
      const y=h-(.25+.56*q)*impact*h*(.71+.29*v)-7;
      dab(i,x,y,39+26*q+23*v,26+16*q+7*v,.64*v,impact*(.39+.54*q));
    }
    // Runoff flowing into the barrel, then a fan of breaking surf.
    for(let i=0;i<34;i++){
      const u=frac(i*.613+age*.58),q=sin(i*41.7+7*age);
      const b=u*1.54-.49;
      const x=f.lipX*b+q*16, y=h-8-(21+12*q)*sin(u*PI)*impact;
      dab(i+3,x,y+sin(5*i+age*20)*7,65+31*q,(16+6*q)*(1+impact*.85),.1*q,
        (.23+.62*impact)*sin(u*PI));
    }
    if(settings.light){
      c.save();c.globalCompositeOperation='screen';
      pool(c,f.lipX-12,f.lipY,59,45,'#ffcd81',.42*settings.warm*energy);
      pool(c,cx-6,cy+4,86,68,'#66fff5',.36*settings.rim*turn*energy);
      for(let i=0;i<13;i++){
        const a=frac(i*.619+age*.37),x=-(1-a)*span+cx;
        const q=sin(i*4.1+age*9)**8;
        twinkle(c,x,profile(f,x)+6*sin(19*i+age*14),6+q*11,age*.6+i,'#fff1bb',q*a*.86);
      }
      c.restore();
    }
  }
  function launch(r,f,x,y){
    const {dir}=r;
    const age=s.t-r.born;
    if(age<=.01)return;
    const dt=min(.045,s.t-r.last);
    if(dt<1/90)return;
    r.last=s.t;
    const hit=f.impact;
    const seq=Math.round(age*90);
    const burst=f.drop>.84&&!r.broken;
    if(burst){
      r.broken=true;onBreak?.();
      trail.push({x:x+dir*f.lipX,y:L.water+8,t:s.t,dir,impact:true});
    }
    const n=burst?72:Math.ceil(dt*(310+128*hit));
    for(let i=0;i<n;i++){
      const seed=(i+seq*127)*2.399963;
      const a=frac(sin(seed*4.7)*5739),b=frac(sin(seed*8.9)*8391),z=frac(sin(seed*1.73)*2673);
      const boots=i%4===0&&!burst;
      const plume=i%4===1&&!burst;
      const at=lip(f,b);
      const speed=abs(s.vx);
      const px=boots?1-32*b:plume?f.cx-34+63*b:at.x+(burst?86:14)*(a-.5);
      const py=boots?-1+5*b:plume?profile(f,px):at.y+10*a-4;
      const vx=boots?152-b*372:plume?speed*(.32+.52*b):burst?(a-.36)*994:
        speed+65+284*a-224*f.drop;
      const vy=boots?-37-z*163:plume?-69-224*z:burst?-150-419*b:
        41-238*z+f.drop*229;
      const size=.85+2.92*(z*z)+(burst?1.77:0);
      const life=.185+.24*a+(burst?.17:0);
      spray.push({x:x+px*dir,y:y+py,t:s.t,vx:vx*dir,vy,size,life,seed,burst,plume});
    }
    if(!r.ended&&s.t-(trail.at(-1)?.t??-2)>.029){
      trail.push({x:x-dir*(61+31*sin(age*8)),y:L.water+12+9*cos(10*age),t:s.t,dir});
    }
  }
  function drawWake(){
    for(let i=trail.length-1;i>=0;i--){
      const w=trail[i],dt=s.t-w.t,f=dt/.83;
      if(f>=1){trail.splice(i,1);continue}
      const a=(1-f)**1.7;
      if(w.impact){
        for(let j=0;j<24;j++){
          const spread=sin(j*2.4)*(.28+.72*f),churn=sin(13*j+dt*18);
          const dx=spread*184+w.dir*dt*66;
          dab(j,w.x+dx,w.y+5*churn+f*27,70+f*49+19*churn,25-13*f,.09*churn,.86*a);
        }
        continue;
      }
      dab((w.t*48|0),w.x-w.dir*72*dt,w.y+11*sin(dt*10+w.x)+f*26,
        93+155*f,33-18*f,.05*sin(w.x),.72*a);
      dab((w.t*25|0),w.x+w.dir*22*dt,w.y-13-f*29,108+103*f,32-24*f,.045*cos(w.x),.42*a);
    }
  }
  function sprayOver(){
    for(let i=spray.length-1;i>=0;i--){
      const d=spray[i],t=s.t-d.t,u=t/d.life;
      if(u>=1){spray.splice(i,1);continue}
      const x=d.x+d.vx*t*(1-.21*u),y=d.y+d.vy*t+674*t*t;
      const alpha=sat((1-u)*2.4)*sat((L.water+46-y)/24);
      if(alpha<=0)continue;
      const size=d.size*(1-.43*u);
      c.save();c.globalAlpha=.94*alpha;
      c.translate(x,y);c.rotate(Math.atan2(d.vy+1348*t,d.vx*(1-.42*u)));
      const length=size*(1.04+abs(d.vy+1348*t)*.0029);
      c.drawImage(dropArt.canvas,-length,-size*.85,2*length,size*1.7);
      if(d.burst&&d.size>3.39||d.plume&&d.size>3.24)
        dab((d.seed|0),0,0,53-34*u,31-22*u,.29*sin(d.seed),.85*(1-u));
      if(d.size>3.15&&settings.light){
        const q=max(0,sin(20*t+d.seed))**6;
        twinkle(c,0,0,3+9*q,d.seed+3*t,'#fff2c2',q*.87);
      }
      c.restore();
    }
  }
  function drawSection(cam,r,cutback){
    const t=s.t,elapsed=r.ended===null?0:t-r.ended;
    const dt=cutback?elapsed*1.7:elapsed;
    if(dt>=.51)return false;
    const x=r.x+r.dir*57*(1-exp(-dt*6)),y=r.y+(L.water-r.y)*ease(dt/.43);
    const f=breakerSection(t-r.born,L.water-y,dt/.42);
    c.save();c.translate(x,y);c.scale(r.dir,1);
    c.globalAlpha=ease((t-r.born+.023)/.089)*(1-ease((dt-.06)/.45));
    refract(f,x,r.dir,cam);
    whitewater(f);
    c.restore();
    if(dt<.08&&!cutback)launch(r,f,x,y);
    return true;
  }
  function draw(cam){
    if(s.t<previous)clear();
    if(s.surf){
      if(!ride||ride.ended!==null)start();
      else if(s.vx*ride.dir<-36)start(-ride.dir);
      ride.x=s.x;ride.y=s.y;
    }else if(ride&&ride.ended===null)ride.ended=s.t;
    if(ride||remnant)environment=snapshot(s.t,previous<0||previous===s.t);
    previous=s.t;
    drawWake();
    if(remnant&&!drawSection(cam,remnant,true))remnant=null;
    if(ride&&!drawSection(cam,ride,false))ride=null;
  }
  return {draw,sprayOver,clear,start};
}
