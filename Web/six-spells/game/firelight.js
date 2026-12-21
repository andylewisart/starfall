// A small moving combustion field shared by the crossing and mountain.
// All points are in the caller's drawing space. The camera moves the plume,
// shadow and reflections together. No readback from the destination canvas.
function makeBlazeLight(){
  const {sin,cos,PI,sqrt,floor,abs,min,max,hypot}=Math;
  const sat=v=>max(0,min(1,v)),ease=x=>(x=sat(x),x*x*(3-2*x));
  const mix=(x,y,t)=>x+(y-x)*t,tau=PI*2;
  function layer(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    return a.getContext('2d');
  }
  const heat=layer(464,292),copy=layer(496,324),wash=layer(672,672);
  const fire=layer(440,262),pixels=fire.createImageData(440,262),rgba=pixels.data;
  // Seamless, filtered density and curl. Large billows roll over smaller
  // ridges at different velocities so separated sparks rise with the gas.
  const noise=new Float32Array(256*256),sine=new Float32Array(1024);
  let seed=827449;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<1024;i++)sine[i]=sin(i*PI/512);
  for(let n=4;n<=64;n*=2){
    const table=Float32Array.from({length:n*n},()=>rand()*2-1);
    const weight=.95*Math.pow(n/4,-.82);
    for(let j=0;j<256;j++){
      const y=j*n/256,v=floor(y),a=v*n,b=((v+1)%n)*n,fy=ease(y-v);
      for(let i=0;i<256;i++){
        const x=i*n/256,u=floor(x),uu=(u+1)%n,fx=ease(x-u);
        noise[j*256+i]+=weight*mix(mix(table[a+u],table[a+uu],fx),mix(table[b+u],table[b+uu],fx),fy);
      }
    }
  }
  const N=(x,y)=>noise[(((y+65536)|0)&255)*256+(((x+65536)|0)&255)];
  const S=a=>sine[(a*162.975|0)&1023];
  // Emission lookup from the cool, translucent red envelope through orange,
  // lemon and the pearl-white inner flame. Keep contrast on a bright sky.
  const colors=[[142,24,9,0],[199,30,4,109],[248,53,5,218],[255,91,4,255],
    [255,146,5,255],[255,188,21,255],[255,222,67,255],[255,242,132,255],
    [255,251,185,255],[255,255,239,255]];
  const lut=new Uint8ClampedArray(1024);
  for(let i=0;i<256;i++){
    const u=i/255*(colors.length-1),id=min(colors.length-2,floor(u));
    for(let j=0;j<4;j++)lut[4*i+j]=mix(colors[id][j],colors[id+1][j],u-id);
  }
  const lamps=[],spangles=Array.from({length:64},()=>[rand(),rand(),rand(),rand()]);
  let t,jet,vent,beat;
  function begin(time,stream,stove){
    t=time;jet=null;vent=stove;lamps.length=0;
    beat=.96+.065*sin(t*18)+.038*sin(37*t+1.6)+.053*sin(t*8.86);
    if(stream&&stream.power>.001){
      const {x,y,tx,ty,face,power,age}=stream;
      const dx=(tx-x)*face,h=ty-y,reach=ease(age/.22);
      const dist=stream.aimed?Math.hypot(dx,h):dx;
      const length=38+(max(42,min(342,dist))-38)*reach;
      const rise=stream.aimed?0:min(112,max(-120,h))*reach;
      const angle=stream.aimed?Math.atan2(h,dx):0;
      const stretch=stream.aimed?(38+(max(18,dist)-38)*reach)/length:1;
      const spanX=length*stretch*cos(angle),spanY=rise+length*stretch*sin(angle);
      const strength=sat(power)*ease(age/.064);
      jet={x,y,length,rise,spanX,spanY,angle,stretch,face,power:strength,age,impact:Number(stream.impact||0)*reach};
      const hot=power*beat*ease(age/.046);
      lamps.push({x:x+face*min(32,length*.21),y:y-6,r:304,a:1.07*hot},
        {x:x+face*spanX*.84,y:y+spanY*.84-20,r:325,a:hot*.82*reach});
    }
    if(vent&&vent.power>.001)lamps.push({x:vent.x,y:vent.y,r:284,a:vent.power*.77*beat});
  }
  function pool(ctx,x,y,rx,ry,col,a){
    if(a<=.002)return;
    ctx.save();ctx.globalAlpha*=sat(a);ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(.24,col+'a6');g.addColorStop(.55,col+'42');g.addColorStop(1,col+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  // Warm the painted surface and wrap the brighter amber along boundaries
  // that face the flame. Offset the *exact* pose, including fingers and hair.
  function shade(ctx,ox=0,oy=0,body=false){
    const pic=ctx.canvas,w=pic.width,h=pic.height;
    for(const l of lamps){
      const x=l.x-ox,y=l.y-oy,r=l.r;
      if(x<-r||x>w+r||y<-r||y>h+r||l.a<.01)continue;
      const ax=max(0,floor(x-r)),ay=max(0,floor(y-r));
      const sw=min(w-ax,Math.ceil(2*r)+1),sh=min(h-ay,Math.ceil(2*r)+1);
      if(sw<1||sh<1)continue;
      const mx=body?w*.5:x,my=body?h*.43:y+120;
      const d=hypot(x-mx,y-my)||1,dx=(mx-x)/d,dy=(my-y)/d;
      wash.clearRect(0,0,sw,sh);wash.save();
      // Whole-surface bounce, stronger on skin and cloth.
      wash.drawImage(pic,ax,ay,sw,sh,0,0,sw,sh);
      wash.globalCompositeOperation='source-in';
      const g=wash.createRadialGradient(x-ax,y-ay,0,x-ax,y-ay,r);
      g.addColorStop(0,'#ff993d');g.addColorStop(.28,'#ff7115de');
      g.addColorStop(.59,'#f9460b78');g.addColorStop(1,'#ff2c0200');
      wash.fillStyle=g;wash.fillRect(0,0,sw,sh);
      ctx.save();ctx.globalCompositeOperation='screen';
      ctx.globalAlpha=sat(l.a*(body?.21:.33));
      ctx.drawImage(wash.canvas,0,0,sw,sh,ax,ay,sw,sh);
      // The covered side of each edge gets less light.
      wash.globalCompositeOperation='destination-out';
      wash.globalAlpha=.97;
      const reach=body?9:17;
      wash.drawImage(pic,ax,ay,sw,sh,dx*reach,dy*reach,sw,sh);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=sat(l.a*(body?.19:.34));
      ctx.drawImage(wash.canvas,0,0,sw,sh,ax,ay,sw,sh);
      wash.globalAlpha=.95;wash.drawImage(pic,ax,ay,sw,sh,dx*3,dy*3,sw,sh);
      ctx.globalAlpha=sat(l.a*(body?.62:.71));
      ctx.drawImage(wash.canvas,0,0,sw,sh,ax,ay,sw,sh);
      ctx.restore();wash.restore();
    }
  }
  // Split turbulent columns into horizontal and vertical refractions. An
  // elliptical mask feathers the displacement back to the undistorted scene.
  function shimmer(c,cx,cy,rx,ry,energy,phase){
    const matrix=c.getTransform(),amp=energy*beat;
    const left=Math.round(cx-rx),top=Math.round(cy-ry),w=Math.ceil(rx*2),h=Math.ceil(ry*2);
    const sx=left+matrix.e,sy=top+matrix.f;
    if(amp<.025||sx>=c.canvas.width||sx+w<0||sy>=c.canvas.height||sy+h<0)return;
    copy.clearRect(0,0,w+32,h+32);
    copy.drawImage(c.canvas,sx-16,sy-16,w+32,h+32,0,0,w+32,h+32);
    heat.clearRect(0,0,w,h);
    for(let j=0;j<h;j+=2){
      const v=j+120*t,u=v*.094+phase;
      const bend=(3.8*sin(u+.61*sin(.022*v))+2*sin(2.16*u-1.9*t)+1.3*sin(u*3.72+phase))*amp;
      const lift=(1.5*sin(u*1.37)+1.3*sin(u*.53-t*2.1))*amp;
      heat.drawImage(copy.canvas,16+bend,16+j+lift,w,2,0,j,w,2);
    }
    heat.save();heat.globalCompositeOperation='destination-in';heat.translate(rx,ry);heat.scale(rx,ry);
    const mask=heat.createRadialGradient(0,.12,0,0,0,1);
    mask.addColorStop(0,'#ffffffff');mask.addColorStop(.38,'#ffffffcf');mask.addColorStop(.79,'#ffffff49');mask.addColorStop(1,'#ffffff00');
    heat.fillStyle=mask;heat.fillRect(-1,-1,2.1,2.1);heat.restore();
    c.save();c.globalAlpha*=sat(amp*1.31);
    // A smaller sideways deflection travels through the broad rising curl.
    for(let j=0;j<w;j+=4){
      const dy=amp*(2.22*sin(j*.084+t*7+phase)+1.08*sin(j*.178-t*9));
      c.drawImage(heat.canvas,j,0,min(w-j,4),h,left+j,top+dy,min(w-j,4),h);
    }
    c.restore();
  }
  function distort(c){
    if(vent)shimmer(c,vent.x,vent.y-124,88,130,vent.power*.79,1.7);
    if(jet){
      const {x,y,face,spanY:rise,spanX:length,power}=jet;
      shimmer(c,x+face*length*.58,y+rise*.63-101,min(219,abs(length)*.45+70),126,power,3.2);
    }
  }
  // Rippling vertical images of both fires, broken up by the wavelets.
  function water(c,waterline){
    c.save();c.globalCompositeOperation='screen';
    for(const l of lamps){
      const dy=max(0,waterline-l.y),k=sat(1-dy/610)*l.a;
      if(k<.02)continue;
      pool(c,l.x,waterline+3,218,166,'#ff6011',.36*k);
      for(let i=0;i<48;i++){
        const f=i/48,u=t*3.27+i*13.5;
        const flicker=(.47+.53*cos(u*.39))**2;
        const y=waterline-62+f*271+sin(u)*5;
        const x=l.x+sin(i*3.9+t*2)*(.29+f)*80+sin(i*9.1-t)*19;
        const a=k*(1-f)*min(1,8*f)*flicker;
        pool(c,x,y,(35+49*flicker),4+2*f,'#ff9328',a);
        c.globalAlpha=sat(a*.91);c.fillStyle='#fff5a9';c.fillRect(x-15,y,30,1.4);c.globalAlpha=1;
      }
    }
    c.restore();
  }
  // The stream is attached to the wand. A fast horizontal flow feeds a
  // slower upward plume at the contact point. Sample both in the same field
  // so the flame breaks into curls instead of ending in a hard-edged decal.
  function flame(c){
    const {x,y,length:len,rise,face,power,age,impact}=jet;
    if(power<.005)return;
    const size=.44+.56*power,tip=sin(t*17)*2,edge=min(440,Math.ceil(len+92));
    const rush=t*311,drift=t*126,inv=1/len;
    rgba.fill(0);
    for(let i=0;i<edge;i++){
      const dx=i-10,u=sat(dx*inv),taper=ease((dx+8)/16),band=sin(u*PI);
      const sway=(S(dx*.048-t*11)*5+S(dx*.115-t*22)*1.9)*u;
      const axis=rise*u-(10+4*S(11*t))*band+(7*S(dx*.026-8*t)+6*S(dx*.041-11*t))*band-
          (1-impact)*32*u*u*u;
      const r=size*(6.1+(30-3*impact)*u+7*band),nx=dx-rush;
      const falloff=max(0,dx-len)*.032+(1-impact)*.79*u*u*u*u,top=-113*u-40*band-33;
      const lo=max(-182,floor(axis+top)),hi=min(76,Math.ceil(axis+r*1.58+20));
      for(let j=lo;j<hi;j++){
        const dy=j-axis,up=max(0,-dy),v=dy+drift;
        const a=N(nx*.89+up*.52,v*.98),b=N(dx*1.45+drift*.28,j+drift*1.37),
          curl=N(nx*1.68+31*b+v*.27,v*2.31+20*a),
          fine=N(dx*4.91-rush*2.1+curl*19,j*4.3+drift*2.47+14*b);
        const eddy=(a*.58+curl*.35+fine*.18);
        const spread=r*(.96+.41*eddy),h=dy+sway+r*(.45*a+.19*curl)+r*.16;
        const streak=abs(h)/max(2,spread);
        const jetDensity=1.19-streak*(h>0?1.12:.95)-u*.54+.36*eddy-falloff;
        // Fast fire rises off the slower upper edge of the stream.
        const tongues=.61-(abs(dy+19*u)/(r+up*.62))-.18*(1-u)+
          eddy*.53+b*.38+.15*fine-falloff*.74-.0045*up;
        const p=dx-len+up*(.13+.24*b)+9*b+4*curl;
        const plume=impact*(.93-abs(p)/(size*37)-abs(dy+12-tip)/(dy<0?size*89:21)+
          .49*b+.24*curl+.13*fine);
        let e=max(jetDensity,tongues,plume)*taper;
        if(e<=0)continue;
        e*=sat((dy-top)/25)*sat((i-1)*.19)*sat((hi-j)/10)*sat((edge-i)/38);
        const k=(min(255,e*242*(.68+.32*power))|0)*4,q=(i+(j+183)*440)*4;
        rgba[q]=lut[k];rgba[q+1]=lut[k+1];rgba[q+2]=lut[k+2];rgba[q+3]=lut[k+3]*power;
      }
    }
    fire.putImageData(pixels,0,0);
    c.save();c.translate(x,y);c.scale(face,1);
    if(jet.angle)c.rotate(jet.angle);
    if(jet.stretch!==1)c.scale(jet.stretch,1);
    c.globalCompositeOperation='screen';
    pool(c,len*.5,rise*.49-9,len*.74+26,85,'#ff5a0c',power*.87);
    pool(c,len,rise-18,99,127,'#ff6316',power*.79);
    c.globalCompositeOperation='source-over';
    c.drawImage(fire.canvas,0,0,edge,262,-10,-183,edge,262);
    c.globalCompositeOperation='lighter';
    pool(c,4,-1,24,18,'#ff9131',power*.66);
    pool(c,len*.48,rise*.49-14,len*.61,28,'#ff5c00',power*.33);
    for(let i=0;i<spangles.length;i++){
      const [a,b,d,e]=spangles[i],v=(a+t*(1.04+e*.83))%1;
      if(v>age*2.3)continue;
      const u=min(1,d*.7+v*.84);
      const px=len*u+v*(e-.29)*86+sin(7*v+tau*b)*12*u;
      const py=rise*u-10*sin(u*PI)+30*(b-.55)-v*v*(58+121*e)+9*v*sin(9*v+d*7);
      const f=sat(power*beat*sin(v*PI)*(.52+e*.88));
      ember(c,px,py,f,1.2+2.2*b,v-1);
    }
    c.restore();
  }
  function ember(c,x,y,f,r,tilt){
    if(f<.04)return;
    pool(c,x,y,r*3.4,r*3.4,'#ff670b',f*.42);
    c.save();c.translate(x,y);c.rotate(tilt);
    c.globalAlpha=f;c.fillStyle='#ffad32';
    c.beginPath();c.ellipse(0,0,.54*r,1.39*r,0,0,tau);c.fill();
    c.globalAlpha*=.85;c.fillStyle='#fff5b2';c.fillRect(-r*.23,-r*.62,r*.46,r*1.24);
    c.restore();
  }
  function stove(c){
    if(vent&&vent.power>.01){
      const {x,y,power}=vent;
      c.save();c.globalCompositeOperation='lighter';
      pool(c,x,y,60,58,'#ff5109',power*.73*beat);
      pool(c,x,y,18,29,'#ffac19',power*.86*beat);
      for(let i=0;i<17;i++){
        const [a,b,d,e]=spangles[i],v=(a+t*(.57+.47*e))%1;
        const px=x+v*(b-.5)*106+sin(7*v+tau*a)*11;
        ember(c,px,y-v*(82+70*d),power*sin(PI*v)*.91,.8+1.3*d,b-.4);
      }
      c.restore();
    }
  }
  function draw(c){if(jet)flame(c)}
  return {begin,shade,distort,water,stove,draw};
}
