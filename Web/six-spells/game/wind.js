// The wand, sail and camera can all move on after a cast. Keep the air
// moving in world space, on the same clock as the jump and the ferry.
function makeWindField(){
  const speed=1130, gusts=[];
  const smooth=f=>f<=0?0:f>=1?1:f*f*(3-2*f);
  function send(shot){
    const {x,y,t,face,sail,tx,ty}=shot;
    // The sail redirects the air downriver, even from the bow.
    const dir=sail&&!shot.free?1:face,source=x+face*65;
    const g={t,dir,x:sail&&!shot.free?Math.min(source,tx):source,y:y-94,tx,ty,sail,age:0,strength:1};
    const last=gusts[gusts.length-1];
    // A flurry of taps sustains a gust without stacking dozens of effects.
    if(last&&last.dir===dir&&t-last.t<.35&&Math.abs(g.x-last.x)<180){
      last.boost=t;return;
    }
    gusts.push(g);
  }
  function update(t){
    for(let i=gusts.length-1;i>=0;i--){
      const g=gusts[i],age=g.age=t-g.t;
      if(age>3.08||age<0){gusts.splice(i,1);continue}
      const newer=gusts[i+3];
      const fade=newer?smooth((t-newer.t)/.26):0;
      g.strength=(1-fade)*(1+.15*smooth(((g.boost??g.t)-g.t)/.2))*(1-smooth((age-2.62)/.45));
      if(!g.strength)gusts.splice(i,1);
    }
  }
  // The fringe entrains nearby air just behind the caster. The leading
  // edge and the release travel together. Twigs spring back after it passes.
  function range(d){return smooth(1+d/475)*(1-smooth((d-1170)/690))}
  function arrival(d){return (d>=0?d:-d*.47)/speed}
  function pressure(x,lag=0){
    let v=0;
    for(let j=0;j<gusts.length;j++){
      const g=gusts[j],d=(x-g.x)*g.dir,k=g.age-arrival(d)-lag;
      if(k<=0||k>=1.27)continue;
      const pull=smooth(k/.17)*(1-smooth((k-.245)/.41));
      const spring=k<.49?0:Math.sin((k-.49)*12)*.235*(1-smooth((k-.49)/.76));
      v+=g.dir*g.strength*range(d)*(pull-spring);
    }
    return Math.min(1.16,Math.max(-1.16,v));
  }
  function clear(){gusts.length=0}
  return {gusts,speed,send,update,pressure,arrival,range,clear};
}
if(typeof module!=='undefined')module.exports=makeWindField;

// Air made visible by sunlit mist. Roll a sheet of fine filaments around
// two counter-rotating eddies, then advect the highlights through them.
// Work in the gust's moving frame so no full-screen filter is required.
function makeLuckyAir(c,wind,L){
  const {min,max,floor,sin,cos,PI,exp,abs}=Math;
  const sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
  const w=500,h=190,step=1.25;
  const fog=canvas2d(w,h+2*168),layer=fog.createImageData(w,h+2*168),rgba=layer.data;
  const coords=new Float32Array(w*h*6);
  const strands=new Float32Array(256*128);
  const sine=new Float32Array(1024);
  for(let i=0;i<1024;i++)sine[i]=4.6*sin(i*PI/512);
  for(let j=0;j<128;j++)for(let i=0;i<256;i++){
    const u=i*PI/128,v=j*PI/64;
    const a=cos(2*v+sin(u)+.44*sin(3*u-3*v));
    const b=sin(8*v-2*u+.81*a+sin(4*u+v));
    const threads=sin(21*v-u+1.5*b)+.54*cos(41*v+3*u+2*b);
    strands[256*j+i]=.53+.21*a+.17*b+.11*threads;
  }
  // Store the inverse streamline coordinates. Both radii diminish smoothly
  // to zero influence at their edges, leaving no rectangular texture seam.
  const cores=[[-234,29,-4.8,1030],[-87,-27,7.6,2490]];
  for(let i=0;i<w;i++){
    const x=i-w;
    for(let j=0;j<h;j++){
      let u=x,v=j-h*.5;
      const p=(i*h+j)*6;
      for(const [ox,oy,turn,r] of cores){
        const dx=u-ox,dy=v-oy,angle=turn*exp(-(dx*dx+dy*dy)/r);
        const ax=dx*cos(angle)-dy*sin(angle),ay=dx*sin(angle)+dy*cos(angle);
        coords[p+4]+=angle*.137*ax;coords[p+5]+=angle*.137*ay;
        u=ox+ax;v=oy+ay;
      }
      const q=ease((u+w)/310)*ease((-u-20)/63);
      const edge=ease((h/2-abs(j-h/2))/17)*ease(i/66)*ease(-x/24);
      coords[p]=u;coords[p+1]=v;coords[p+2]=q*edge;coords[p+3]=1/(.38+.62*ease(i/238));
    }
  }
  // Aim through a moving sail and let the gust climb the lip of the bank.
  function height(g,d){
    const f=ease(d/(g.sail?max(130,g.tx-g.x):184));
    const x=g.x+g.dir*d;
    const up=ease((x-L.east+376)/473);
    const y=g.y+(g.ty-g.y)*f;
    const follow=ease((d-110)/493);
    const r=y+(min(552,y+121)-y)*follow;
    return r-min(181,max(0,r-L.terrace+112))*up*follow+
      f*(19*sin(d*.0105+g.age*1.9)+9*sin(d*.018-g.age*2.8));
  }
  function mist(g,X){
    const length=g.age*wind.speed;
    const front=g.x+length*g.dir-X;
    if(length>=2100||front<-w*step||front>1600+w*step)return;
    const age=g.age,opacity=g.strength*(1-ease((length-1180)/880));
    rgba.fill(0);
    const oy=floor(height(g,length)/step);
    const grow=.23+.77*ease(length/296);
    const roll=sin(age*5.8+g.t*.88);
    for(let i=0;i<w;i++){
      const d=length+(i-w)*step;
      if(d<=0)continue;
      const center=height(g,d)/step,offset=168+Math.round((center-oy)/grow);
      const energy=opacity*ease(d/74);
      const breath=sin(i*.041+age*7)*3.8+sin(i*.020-age*10)*4.8;
      for(let j=max(0,-offset);j<min(h,layer.height-offset);j++){
        const k=(i*h+j)*6;
        if(coords[k+2]<.002)continue;
        const u=coords[k]-roll*coords[k+5],v=coords[k+1]+breath+roll*coords[k+4];
        const line=(v+sine[((u*6.19+age*1303.8+v*7.334)|0)&1023])*coords[k+3];
        if(abs(line)>69)continue;
        const a=strands[(((line*2.5+age*18)|0)&127)*256+(((u*.8+age*95)|0)&255)];
        const b=strands[(((line*1.29-age*28)|0)&127)*256+(((u*.34-age*172)|0)&255)];
        const centerline=1/(1+line*line*.0019),delta=abs(line)-17;
        const edge=1/(1+delta*delta*.37);
        const brightness=(.15+.68*centerline+.48*edge)*(.22+a*.84+b*.8);
        const lit=brightness*brightness;
        const alpha=energy*coords[k+2]*(.11+.32*lit+.29*edge)*sat(1-abs(line)/67);
        if(alpha<.013)continue;
        const q=4*((j+offset)*w+i);
        rgba[q]=82+78*lit+69*b;
        rgba[q+1]=199+61*brightness;
        rgba[q+2]=184+67*a+9*lit;
        rgba[q+3]=min(207,255*alpha);
      }
    }
    fog.putImageData(layer,0,0);
    c.save();c.translate(X+front,oy*step);c.scale(g.dir*step,step*grow);
    c.drawImage(fog.canvas,-w,-h*.5-168);
    c.restore();
    // Fine pollen catches the sun as it rolls into and out of the eddies.
    c.save();c.globalCompositeOperation='screen';
    for(let j=0;j<49;j++){
      const q=j*2.493+g.t,flight=age-.0072*j;
      if(flight<=0)continue;
      const d=flight*(899+138*cos(q*1.45));
      const size=(.89+.6*cos(q))*(1+.33*sin(21*age+q));
      const angle=9*flight+q,spread=(12+41*abs(cos(q*2.53)))*sat(d/172);
      const x=g.x+g.dir*(d+spread*cos(angle)),y=height(g,d)+spread*sin(angle);
      c.globalAlpha=sat(opacity*sat(flight*14)*(.52+.45*cos(13*age+q)));
      pool(c,x,y,9*size,size*3,j%2?'#ffe696':'#b2ffdf',.75);
      c.fillStyle='#fffde0';c.beginPath();c.ellipse(x,y,size*2.3,size,.37*sin(angle),0,PI*2);c.fill();
    }
    c.restore();
  }
  return function draw(X){
    for(const g of wind.gusts)mist(g,X);
  };
}
