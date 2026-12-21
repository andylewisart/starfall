// Model the film as a cushion of trapped air. Squeezing the vertical axis
// expands both horizontal axes so their product stays constant.
function pipBubbleShape(age,pressure){
  const r=79,ring=Math.sin(age*28-1)*Math.exp(-age*4.4);
  const k=.902+.139*ring+.024*Math.sin(age*5.6)-.142*pressure;
  const rx=r/Math.sqrt(k);
  return {rx,ry:r*k,rz:rx};
}
if(typeof module!=='undefined')module.exports=pipBubbleShape;

// Pip's soap film. The large sphere samples this frame of the playable
// world before the actors are drawn. All coordinates here are y-down.
function makePipFloat(c,world,settings,onPop){
  const {s,ship,layout:L,held}=world;
  const {PI,sin,cos,min,max,exp,sqrt,abs,hypot}=Math;
  const sat=x=>max(0,min(1,x));
  const ease=x=>(x=sat(x),x*x*(3-2*x));
  const size=184,radius=size/2-2,skin=canvas2d(size,size);
  const film=skin.createImageData(size,size),dst=film.data;
  const sample=canvas2d(256,400,{willReadFrequently:true});
  // Cache the sphere's normals, screen-space lens, reflection directions
  // and coverage. A compressed cap makes a shallow seat for both boots.
  const N=size*size,texels=new Uint32Array(N),normal=new Float32Array(N*3);
  const bend=new Uint32Array(N),env=new Uint32Array(N),edge=new Float32Array(N*4);
  const phase=new Float32Array(N),ripples=new Float32Array(N);
  const wave=Float32Array.from({length:1024},(_,i)=>sin(2*PI*i/1024));
  let count=0;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5-size/2)/radius,fy=(y+.5-size/2)/radius;
    const v=fy-.043*exp(-10*u*u-24*(fy+1)**2);
    const d=u*u+v*v,r=sqrt(d);
    if(r>1.006)continue;
    const i=count++,j=i*3,k=i*4,o=(y*size+x)*4;
    texels[i]=o;dst[o+3]=255*sat(.53+(1-r)*radius);
    const z=sqrt(max(0,1-d));
    normal[j]=u;normal[j+1]=v;normal[j+2]=z;
    // Glass-like magnification at the pole gives way to a narrow,
    // compressed view of the surroundings at the edge.
    const ray=radius*(.77+.51*d*d+.084*d*d*d);
    bend[i]=4*((128+u*ray|0)+256*(128+v*ray|0));
    env[i]=4*((128+236*z*u|0)+256*(327+139*z*v|0));
    const grazing=1-z;
    edge[k]=.095+.17*d+.45*grazing*grazing;
    edge[k+1]=.085+.29*d+.40*d*d+.19*exp(-((r-.79)**2)*350);
    edge[k+2]=sat((r-.955)*22)+.29*exp(-((r-.897)**2)*2900);
    edge[k+3]=.36*exp(-20*u*u-40*(fy+.9)**2);
    phase[i]=2.75*v+3.8*d+2.8*grazing+.55*sin(3*u+3*v)+.5*sin(6*v-2*u);
    ripples[i]=130*(u*2.2-v*3.2+1.3*sin(u*3+v*1.3));
  }

  function shade(x,y,rx,ry,cam,t){
    const transform=c.getTransform(),screen=c.canvas;
    const px=x*transform.a+transform.e,py=y*transform.d+transform.f;
    const scaleX=rx/radius*transform.a,scaleY=ry/radius*transform.d;
    sample.clearRect(0,0,256,400);
    sample.drawImage(screen,px-128*scaleX,py-128*scaleY,256*scaleX,256*scaleY,0,0,256,256);
    sample.drawImage(screen,0,0,screen.width,screen.height,0,256,256,144);
    const src=sample.getImageData(0,0,256,400).data;
    // The highlight is half way between the viewer and the sun. Keep
    // the sun behind the bubble even as it climbs above the horizon.
    const dx=cam.sunX-x,dy=cam.sunY-y;
    const D=hypot(dx,dy,165),az=dx/D,el=dy/D;
    const nz=sqrt(max(.04,1-.69*(az*az+el*el)));
    const nx=.83*az,ny=.83*el;
    const sun=settings.light?settings.rim:.12,heat=settings.light?settings.warm:0;
    const slide=83*t,drift=119*t,twist=.64*sin(1.41*t);
    const axis=rx/ry;
    for(let i=0;i<count;i++){
      const j=3*i,k=4*i,o=texels[i],a=bend[i],b=env[i];
      const u=normal[j],v=normal[j+1],z=normal[j+2];
      // A slowly draining, rippled film. Three phase-shifted wavelengths
      // separate especially strongly near grazing angles.
      const flow=wave[(ripples[i]+slide)&1023];
      const q=(phase[i]+twist*u+flow*.69+.21*wave[(phase[i]*377-drift+flow*81)&1023])*165;
      const red=.5+.5*wave[(q+520)&1023],green=.5+.5*wave[(q*1.12+137)&1023],blue=.5+.5*wave[(q*1.28+834)&1023];
      const f=edge[k],coat=edge[k+1],line=edge[k+2],shade=edge[k+3];
      const align=max(0,(nx*u+ny*v*axis+nz*z)/sqrt(1+v*v*(axis*axis-1)));
      const h2=align*align,h4=h2*h2,h8=h4*h4,h16=h8*h8,h32=h16*h16,h64=h32*h32;
      const highlight=(h8*.14+h32*.23+h64*h64*h64*1.13)*sun;
      const lower=max(0,v)*(.6+.4*max(0,-u*az));
      const caustic=lower*max(0,1-7.8*abs(z-.52+.055*flow));
      const transmission=(1-f)*(1-coat*.39)-.67*shade;
      const mirror=f*(.91+.09*flow);
      const sky=max(0,-v)*z;
      const rim=line*132+sky*16;
      dst[o]=src[a]*transmission+src[b]*mirror+coat*(33+red*115+blue*26)+rim+highlight*303+caustic*45;
      dst[o+1]=src[a+1]*transmission+src[b+1]*mirror+coat*(6+green*101+blue*17)+rim+highlight*(271-heat*45)+caustic*123+sky*32;
      dst[o+2]=src[a+2]*transmission+src[b+2]*mirror+coat*(54+blue*93+red*20)+rim+highlight*(246-heat*96)+caustic*155+sky*61;
    }
    skin.putImageData(film,0,0);
    return [nx,ny];
  }

  let was=null,lastT=-1,nextDrop=0,popped=false,release=null,tear=null;
  const beads=[];
  function clear(){was=null;beads.length=0;nextDrop=0;lastT=-1;popped=false;release=tear=null}
  function addDrop(x,y,vx,vy,r,life,delay=0){
    beads.push({x,y,vx,vy,r,life,t:s.t+delay});
  }
  // The film breaks at the contact. A wave runs over both hemispheres
  // and lets go of beads in sequence as it reaches the silhouette.
  const opening=canvas2d(size,size),remnant=opening.createImageData(size,size);
  const duration=.218;
  function rupture(p,angle){
    const vx=p.vx*(abs(sin(angle))>.6 ? .68 : .22);
    tear={...p,angle,vx,t:s.t};
    onPop?.();
    for(let i=0;i<20;i++){
      const f=(i+.36*sin(i*8.9))/20,a=angle+f*2*PI;
      const delay=duration*min(f,1-f)*1.8;
      const d=(.17+.83*sin(1.16*i+.2)**2)*min(1,p.rx/68);
      const u=cos(a),v=sin(a),trail=delay/duration;
      const dx=u*p.rx+vx*delay*(1-.33*trail);
      const dy=v*p.ry-15*trail*trail;
      addDrop(p.x+dx,p.y+dy,vx*.42+u*216*d,v*168*d-69,1.7+6.2*d,.21+.25*d,delay);
    }
  }
  function openFilm(){
    if(!tear)return;
    const p=tear,t=s.t-p.t,f=t/duration;
    if(f>=1){tear=null;return}
    // The near wall tears first. The dimmer back wall briefly remains
    // visible through the opening, with a second curl on the inside.
    const ax=cos(p.angle),ay=sin(p.angle),sweep=PI*(.062+.938*f);
    const front=cos(sweep),width=.026+.067*sin(sweep),tail=1-ease((f-.76)/.24);
    const ink=remnant.data;
    for(let i=0;i<count;i++){
      const j=3*i,o=texels[i],u=normal[j],v=normal[j+1],z=normal[j+2];
      const ripple=wave[(ripples[i]*2.8-f*676)&1023];
      const d=.94*(u*ax+v*ay)-front+width*.32*ripple;
      const near=(d+.341*z)/width,far=(d-.341*z)/width;
      const outside=sat(.56-near*2),inside=sat(.57-far*2);
      const lip=max(0,1-abs(near)),curl=max(0,1-abs(far));
      const rim=lip*lip+.56*curl*curl;
      const alpha=tail*max(.35*inside+.65*outside,rim);
      ink[o+3]=dst[o+3]*alpha;
      if(!ink[o+3])continue;
      const rainbow=wave[(phase[i]*414+f*521)&1023];
      ink[o]=dst[o]+rim*(167+rainbow*72);
      ink[o+1]=dst[o+1]+rim*(146-rainbow*79);
      ink[o+2]=dst[o+2]+rim*247;
    }
    opening.putImageData(remnant,0,0);
    c.save();c.translate(p.x+p.vx*t*(1-.33*f),p.y-15*f*f);
    c.scale(p.rx/radius,p.ry/radius);
    c.drawImage(opening.canvas,-size/2,-size/2);
    c.globalCompositeOperation='screen';
    const flash=1-ease(f*3.8);
    pool(c,ax*radius,ay*radius,57,50,'#ffc2ec',flash*.84);
    twinkle(c,ax*radius,ay*radius,29,.4+f,'#fff9c8',flash);
    for(const sign of [-1,1]){
      const a=p.angle+sign*sweep,x=radius*cos(a),y=radius*sin(a);
      pool(c,x,y,22,22,sign>0?'#ff93ec':'#93faff',tail*.88);
      twinkle(c,x,y,9+8*f,a,'#ffffed',tail);
    }
    c.restore();
  }
  // Paint a tiny bead once. Rebuilding gradients in every droplet can
  // stall the renderer just as the first film starts flexing.
  const bead=canvas2d(48,48,{willReadFrequently:true});
  const glint=bead.createRadialGradient(24,24,0,24,24,24);
  glint.addColorStop(0,'#7a80bf22');glint.addColorStop(.48,'#aefbff36');
  glint.addColorStop(.79,'#e582e0bd');glint.addColorStop(.94,'#fff9ff');glint.addColorStop(1,'#f9d9ff00');
  bead.fillStyle=glint;bead.fillRect(0,0,48,48);
  pool(bead,34,12,10,9,'#ffffff',1);
  pool(bead,21,40,12,6,'#8dfff8',.96);
  function droplets(cam){
    const light=cam.sunX>s.x?1:-1;
    for(let j=beads.length-1;j>=0;j--){
      const b=beads[j],dt=s.t-b.t,u=dt/b.life;
      if(dt<0)continue;
      if(u>=1){beads.splice(j,1);continue}
      const x=b.x+b.vx*dt+3*sin(8*dt+b.r*2),y=b.y+b.vy*dt-55*dt*dt,r=b.r*(1-u*.56);
      c.save();c.globalAlpha=1-ease((u-.3)/.7);
      c.translate(x,y);c.scale(light,1);
      c.drawImage(bead.canvas,-r,-r,r*2,r*2);c.restore();
    }
  }
  let wall=null;
  function clearance(){
    // As the rim encounters a ledge, pressure spreads across the sphere.
    wall=null;
    if(world.bubbleGap)return world.bubbleGap();
    let gap=L.water-s.y;
    function ledge(x0,x1,y){
      const outside=max(x0-s.x,s.x-x1);
      // A low approach touches the wall with the side of the film.
      // Break it there, before a top contact could lift the rider.
      if(was&&outside>0&&outside<=was.rx&&y-s.y<65&&s.vy>=0){
        wall=s.x<x0?x0:x1;
        gap=0;
        return;
      }
      if(y<s.y)return;
      const reach=ease((121-outside)/101);
      gap+=reach*(min(gap,y-s.y)-gap);
    }
    ledge(0,L.west,L.bank);
    if(s.ice)ledge(L.west,L.west+(L.lip-L.west)*s.ice,world.ramp(s.x));
    ledge(ship.x,ship.x+L.deck,ship.y);
    ledge(L.east,L.width,L.terrace);
    return gap;
  }
  function float(cam){
    const t=s.t,age=s.flight;
    if(!s.burst||!s.floating&&s.vy<0)popped=false;
    const on=s.kind==='bubble'&&s.burst&&!s.wet&&!s.miss&&(held.has('power')||s.vy<125);
    const gap=on?clearance():0;
    if(on&&s.vy>=0&&gap<65)popped=true;
    if(!on||popped){
      if(was){
        if(on&&wall!==null){
          const right=wall>s.x;
          rupture({...was,x:wall+(right?-was.rx:was.rx)},right?0:PI);
        }else{
          rupture(was,on||s.floor||s.wet?PI/2:-PI/2);
        }
        const settle=on&&s.vy>0?max(.09,min(.36,gap/s.vy)):.18;
        release={t,boost:was.boost,settle};
      }
      was=null;openFilm();droplets(cam);
      const fade=release&&!s.floor?1-ease((t-release.t)/release.settle):0;
      if(!fade)release=null;
      return fade?{balance:fade,boost:release.boost*fade}:null;
    }
    tear=null;
    const press=ease((142-gap)/50);
    const axes=pipBubbleShape(age,press);
    // Size changes only while inflating. After that the displaced air
    // lifts the rider instead of squashing the bubble through the bank.
    const rise=ease(age/.158),fill=.14+.86*rise;
    const rx=axes.rx*fill,ry=axes.ry*fill;
    const lift=max(0,2*ry-6-gap);
    const boost=was?min(lift,was.boost+max(0,t-lastT)*225):0;
    const speed=s.vx/810;
    const x=s.x-4*speed+2*sin(t*3),y=s.y-boost+ry-5;
    const [sx,sy]=shade(x,y,rx,ry,cam,t);
    c.save();c.globalAlpha=sat(age/.065);
    c.translate(x,y);c.scale(rx/radius,ry/radius);
    c.drawImage(skin.canvas,-size/2,-size/2);
    c.globalCompositeOperation='screen';
    const a=sin(4.1*t)*.5+.5,flame=settings.light?settings.rim:.16;
    pool(c,sx*radius,sy*radius,34,31,'#ffb066',flame*.39);
    twinkle(c,sx*radius,sy*radius,11+10*a,.2+t*.19,'#fff6da',flame);
    twinkle(c,-sx*radius,-sy*radius,6+8*(1-a),-.41,'#b7ffff',.8);
    c.restore();
    if(age>.12&&t!==lastT&&t>=nextDrop){
      const d=s.face,wobble=sin(t*17);
      addDrop(x-d*rx*.79,y+ry*wobble*.39,s.vx*.12-48*d,-56+38*cos(t*15),7+3*wobble,.41+.06*cos(t*10));
      nextDrop=t+.088+.022*wobble;
    }
    was={x,y,rx,ry,boost,vx:s.vx};lastT=t;droplets(cam);
    return {balance:rise,boost};
  }
  function carry(x,y,r,cam){
    if(r<1)return;
    const [sx,sy]=shade(x,y,r,r,cam,s.t);
    c.save();c.translate(x,y);c.scale(r/radius,r/radius);
    c.drawImage(skin.canvas,-size/2,-size/2);
    c.globalCompositeOperation='screen';
    pool(c,sx*radius,sy*radius,37,29,'#ffc597',.54);
    twinkle(c,sx*radius,sy*radius,16+6*sin(s.t*4),s.t*.26,'#fffabd',.94);
    twinkle(c,-sx*radius,-sy*radius,12,.16,'#92ffff',.96);
    c.restore();
  }
  const burstCargo=(x,y,r)=>rupture({x,y,rx:r,ry:r,vx:0},PI/2);
  return {draw:float,clear,carry,burstCargo};
}
