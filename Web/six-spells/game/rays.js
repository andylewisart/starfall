function pool(c,x,y,rx,ry,color,strength){
  if(rx<=0||ry<=0||strength<=0)return;
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(.35,color+'79');g.addColorStop(1,color+'00');
  c.globalAlpha*=Math.min(1,strength);
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function twinkle(c,x,y,r,angle,col,alpha=1){
  if(alpha<.005)return;
  c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='screen';
  c.globalAlpha*=Math.min(1,alpha);
  pool(c,0,0,r*1.65,r*1.65,col,.47);
  pool(c,0,0,r*.39,r*.39,'#fff4df',.84);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/4);
    const k=(i%2===0?.46:1)*(i===3?1.3:1);
    c.scale(k,k);
    const g=c.createLinearGradient(-r,0,r,0);
    g.addColorStop(0,col+'00');g.addColorStop(.5,'#fffde8');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.beginPath();c.moveTo(-r,0);
    c.quadraticCurveTo(-.1*r,.015*r,0,.116*r);c.quadraticCurveTo(.1*r,.015*r,r,0);
    c.quadraticCurveTo(.1*r,-.015*r,0,-.116*r);c.quadraticCurveTo(-.1*r,-.015*r,-r,0);c.fill();
    c.scale(1/k,1/k);
  }
  c.restore();
}
// Scattering from the sun has a broad penumbra. The large uneven gaps
// come from cloud cover and finer detail fades with the distance.
let solarMist;
function sunMist(){
  if(solarMist)return solarMist;
  const size=640,c=canvas2d(size,size),pixels=c.createImageData(size,size);
  const n=2048,mask=new Float32Array(n+1),tau=2*Math.PI;
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    const cover=.52+.25*Math.sin(7*a+.6)+.135*Math.sin(13*a-1)+.09*Math.sin(2*a);
    const fine=.50+.21*Math.cos(33*a-3)+.16*Math.sin(53*a)+.085*Math.sin(114*a+.5)+.045*Math.sin(137*a-3.2);
    const cloud=Math.max(0,.67+.37*Math.sin(14*a+.4)+.32*Math.cos(26*a-.8));
    mask[i]=Math.min(1,cover*cloud*(.14+1.21*fine*fine));
  }
  mask[n]=mask[0];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)*2/size-1,v=(y+.5)*2/size-1,r=Math.sqrt(u*u+v*v);
    if(r>=1)continue;
    const a=(.5+Math.atan2(v,u)/tau)*n,k=a|0;
    const scatter=mask[k]+(mask[k+1]-mask[k])*(a-k);
    const tint=(1-r)*(1-r)*Math.min(1,r*11)*(.86+.14*Math.cos(13*u+18*v+.45*Math.sin(v*42)));
    const i=(y*size+x)*4;
    pixels.data[i]=255;pixels.data[i+1]=227;pixels.data[i+2]=146;
    pixels.data[i+3]=Math.round(130*tint*scatter);
  }
  c.putImageData(pixels,0,0);
  solarMist=c.canvas;
  return solarMist;
}
// Sample a volume of unevenly lit dust once. A near-white core, a broad
// scattered glow and a dispersed transmission share the same soft falloff.
// The light has a finite aperture. Its color fans out with distance.
function beamTextures(){
  let seed=96837;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const noise=new Float32Array(128*128);
  for(let i=0;i<noise.length;i++)noise[i]=random();
  function cloud(x,y){
    let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    u*=u*(3-2*u);v*=v*(3-2*v);
    const k=(a&127)+((b&127)<<7),j=((a+1)&127)+((b&127)<<7);
    const lo=noise[k]*(1-u)+noise[j]*u,hi=noise[(k+128)&16383]*(1-u)+noise[(j+128)&16383]*u;
    return lo+(hi-lo)*v;
  }
  const w=832,h=432;
  const beam=canvas2d(w,h),plain=canvas2d(w,h);
  const rgb=beam.createImageData(w,h),mist=plain.createImageData(w,h);
  const palette=[
    [255,73,83],[255,132,63],[255,207,87],[255,237,158],[167,255,138],
    [70,255,218],[67,209,255],[98,134,255],[155,103,255],[241,129,245]
  ];
  const gauss=x=>Math.exp(-x*x);
  const tanh=x=>Math.tanh(1.32*Math.max(0,x));
  for(let i=0;i<w;i++){
    const s=(i+.5)/w,width=.054+.94*s;
    const fog=.93-.47*s;
    const end=Math.min(1,(1-s)*2.2);
    const taper=end*end*(3-2*end)*Math.min(1,s*60);
    for(let j=0;j<h;j++){
      const v=(j+.5)/h*2-1;
      const p=(j*w+i)*4;
      const plume=cloud(s*4,3.9*v+55)+.52*cloud(12*s,15*v)+.24*cloud(37*s,39*v);
      const turbulence=(plume-.88)*.066;
      const y=v/width;
      const path=y+turbulence;
      const grit=.902+.196*random();
      const density=(.41+.65*plume)*grit;
      // Vary intensity across the fan like light leaving several polished
      // facets. Neighboring wavelengths overlap to keep the bands luminous.
      const ray=cloud(1.12*s+12,10.55*path)+.26*cloud(2.9*s,34.5*path);
      const lobe=.97*gauss((path+.30)*6)+.89*gauss((path-.17)*7)+.66*gauss((path-.46)*9);
      const light=(.245+.80*ray+.32*lobe)*fog*density*taper;
      const f=Math.min(1,Math.max(0,path*.87+.49))*(palette.length-1);
      const k=Math.min(palette.length-2,Math.floor(f)),b=f-k;
      const shape=gauss(path*1.91)*.71 + .26*gauss(path*3.05)+.18*gauss(path*1.42);
      const scatter=.17*gauss(v/(.14+.83*s))*density*taper;
      const white=.47*gauss(path*3.6)*Math.exp(-s*5)*taper;
      const softEdge=Math.min(1,(1-Math.abs(v))*9);
      const rayPower=light*shape;
      for(let a=0;a<3;a++){
        const color=(palette[k][a]*(1-b)+palette[k+1][a]*b)/255;
        rgb.data[p+a]=255*tanh(color*rayPower+scatter*(.3+.68*color)+white)*softEdge;
      }
      rgb.data[p+3]=255;
      const center=v/.93+turbulence+.024*Math.sin(s*6);
      const flare=(gauss(center*7.4)*.52+gauss(center*3.8)*.25+gauss(center*1.73)*.13);
      const rad=flare*density*(.83+cloud(s*2,center*16)*.28)*(.38+.62*Math.sin(s*Math.PI)**.58)*Math.min(1,s*28,(1-s)*29);
      mist.data[p]=255*tanh(rad);
      mist.data[p+1]=255*tanh(rad*.85);
      mist.data[p+2]=255*tanh(rad*.57);
      mist.data[p+3]=255;
    }
  }
  beam.putImageData(rgb,0,0);plain.putImageData(mist,0,0);
  return {spectrum:beam.canvas,plain:plain.canvas};
}

function makeRays(){
  const {spectrum,plain}=beamTextures();
  const hue=['#ff757d','#ffa953','#ffea92','#b8ff9f','#58ffee','#5acaff','#9c87ff','#ef8fff'];
  const fract=t=>t-Math.floor(t);
  // Only the dust within the light volume brightens. It drifts independently
  // of the lamp so steering the beam lights fresh particles.
  function scatter(c,x,y,theta,distance,radius,k,t,split,opacity){
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const span=distance+radius;
    for(let i=0;i<286;i++){
      const px=(fract(i*.618034+.006*t)-.5)*span*2;
      const py=(fract(i*.414213-.016*t+.018*Math.sin(t*1.42+i))-.5)*span*2;
      const z=(px*cs+py*sn)/distance,lat=py*cs-px*sn;
      if(z<.025||z>1)continue;
      const off=lat/(radius*(.17+.85*z));
      if(Math.abs(off)>.8)continue;
      const q=(1-off*off)*Math.sin(z*Math.PI)*(.58+.38*Math.sin(i*34+t*2.7));
      const col=split>.14?hue[Math.round(7*Math.min(1,Math.max(0,off+.5)))]:'#ffedbb';
      const r=Math.max(1,k)*(.7+2.9*q);
      pool(c,x+px,y+py,r*2.5,r*2.5,col,q*opacity*.70);
      pool(c,x+px,y+py,r*.7,r*.7,'#fffcde',q*opacity*1.65);
    }
  }
  function render(c,x,y,height,sourceX,sourceY,bend,spread,time,floor,amount,ledge=Infinity){
    if(amount<=0)return;
    const k=height/511,cx=x+4*k,cy=y-62.5*k;
    const angle=Math.atan2(cy-sourceY,cx-sourceX);
    const sep=spread*bend;
    const out=angle+(Math.cos(angle)>=0?1:-1)*bend*(.178+.034*Math.sin(time*1.07));
    function hit(theta){
      const a=Math.cos(theta),b=Math.sin(theta);
      const t=k/(Math.abs(a)/101+Math.abs(b)/(b<0?172:190));
      return [cx+t*a,cy+t*b];
    }
    const [inX,inY]=hit(angle+Math.PI),[ox,oy]=hit(out);
    const dx=sourceX-inX,dy=sourceY-inY;
    const distance=Math.hypot(dx,dy);
    const power=amount*Math.min(1,Math.max(0,(Math.hypot(cx-sourceX,cy-sourceY)-height*.17)/(height*.35)));
    if(power<.001)return;
    c.save();c.globalCompositeOperation='screen';
    const stamp=(texture,ox,oy,theta,len,half,opacity)=>{
      if(opacity<.002)return;
      c.save();c.translate(ox,oy);c.rotate(theta);c.globalAlpha*=Math.min(1,opacity);
      c.drawImage(texture,0,-half,len,half*2);c.restore();
    };
    // A veil of warm air before the glass, with a glancing valley of shadow.
    const breath=.93+.07*Math.sin(time*1.22);
    const reach=k*56+.068*distance;
    stamp(plain,sourceX,sourceY,angle,distance,reach,power*.69*breath);
    stamp(plain,sourceX,sourceY,angle-.019,distance,reach*1.84,power*.23);
    stamp(plain,sourceX,sourceY,angle+.009,distance,reach*.38,power*.31);
    scatter(c,sourceX,sourceY,angle,distance,reach,k,time,0,power);
    c.globalAlpha=Math.min(1,power);
    pool(c,inX,inY,97*k,90*k,'#ffb644',.65);
    pool(c,inX,inY,35*k,33*k,'#ffe889',.74);
    stamp(plain,inX,inY,angle,Math.hypot(inX-cx,inY-cy),k*51,power*.53);
    pool(c,cx,cy,81*k,70*k,'#83edff',.34);
    c.globalAlpha=1;
    const sa=Math.sin(out),rise=floor-oy;
    const depth=sa>.012&&rise>0?rise/sa:1e8;
    const length=Math.min(height*1.76,depth*1.23);
    const half=length*(.126+.30*sep)+12*k;
    const blend=Math.min(1,sep*2.35);
    stamp(spectrum,ox,oy,out,length,half,power*blend);
    stamp(spectrum,ox,oy,out+.026*Math.sin(time*.73),length*.93,half*1.37,power*.34*blend);
    stamp(plain,ox,oy,out,length*.85,half*.82,power*(.92-.77*blend));
    // A ghost reflection from another face, much dimmer than the first.
    stamp(spectrum,cx,cy,out+.19*bend,length*.48,half*.61,power*.23*blend);
    scatter(c,ox,oy,out,length,half,k,time*.84+37,sep,power);
    for(let i=0;i<hue.length;i++){
      const q=i/(hue.length-1)-.5,theta=out+q*sep*.41;
      if(Math.sin(theta)<.07)continue;
      const reach=rise/Math.sin(theta);
      if(reach>height*1.64||reach<0)continue;
      const hitX=ox+reach*Math.cos(theta);
      const coverage=Math.max(0,Math.min(1,(ledge-Math.abs(hitX-x))/(k*82)));
      if(!coverage)continue;
      const lit=coverage*Math.min(1,power*(1-reach/(height*1.64))*1.86)*(.38+.62*blend);
      const col=blend>.12?hue[i]:'#fff0cd';
      // Broken pools of projected color repeat in polished stone.
      c.save();c.translate(hitX,floor+5*k*Math.sin(q*4+time*.57));c.rotate(-.075*Math.cos(theta));
      pool(c,0,0,k*(72+reach/height*36),22*k,col,lit*.72);
      pool(c,8*k,1*k,57*k,5.3*k,col,lit*.91);
      pool(c,-16*k,-4*k,21*k,2*k,'#fff4d7',lit*.43);
      for(let j=0;j<7;j++){
        const z=i*1.366+j*2.5;
        const amp=.5+.48*Math.sin(z+time*1.42);
        pool(c,35*k*Math.cos(z+time*.13),18*k*Math.sin(j*4.32+time*.21),
          k*(3.3+9*amp),k*(.94+1.6*amp),col,lit*amp*.59);
      }
      c.restore();
    }
    c.globalAlpha=Math.min(1,power);
    pool(c,ox,oy,112*k,95*k,'#7dd9ff',.48);
    pool(c,ox,oy,55*k,49*k,'#f6afff',.68);
    pool(c,ox,oy,20*k,18*k,'#fffdf3',.91);
    twinkle(c,inX,inY,k*24,time*.11,'#ffec9b',.69);
    twinkle(c,ox,oy,k*(27+7*Math.sin(time*3)),time*.09,'#f3faff',.79);
    c.restore();
  }
  return render;
}
function atmosphere(c,w,h,time,sunX,sunY,opacity,beams){
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=opacity;
  const radius=h*.66;
  pool(c,sunX,sunY,radius,radius,'#ffa643',.53);
  pool(c,sunX,sunY,h*.28,h*.28,'#ffca55',.67);
  pool(c,sunX,sunY,h*.107,h*.107,'#ffe598',.97);
  pool(c,sunX,sunY,h*.042,h*.042,'#fffde2',1);
  if(beams){
    const air=sunMist();
    c.translate(sunX,sunY);
    c.rotate(.038*Math.sin(time*.39));
    c.globalAlpha=opacity*(.76+.14*Math.cos(.67*time));
    c.drawImage(air,-radius,-radius,radius*2,radius*2);
    c.rotate(.91+.054*Math.sin(time*.26));
    c.globalAlpha=opacity*(.34+.08*Math.sin(.46*time));
    c.drawImage(air,-h*.48,-h*.48,h*.96,h*.96);
  }
  c.restore();
}
function motes(c,w,h,t,color){
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<56;i++){
    const z=1+Math.cos(3.6*i),p=1.84*i;
    const x=w*((.9417*i+.019*Math.sin(p+t*.47)+1)%1),y=h*((.2149*i-.009*(1+z)*t+1000)%1);
    const v=(.5+.49*Math.sin(t*1.45+p))*(.36+.32*z);
    const r=h*.003*(.72+z);
    pool(c,x,y,r,r,color,.66*v);
    pool(c,x,y,.36*r,.36*r,'#fffde6',v);
  }
  c.restore();
}
