// Water is part of the collision model. The reflection samples the lit view
// before the boat and the near bank are drawn. The colour bands are cached.
function crossingRiver(c,art,world,air,settings){
  const {s,ship,layout:L}=world;
  const {sin,cos,PI,min,max,abs}=Math;
  const sat=n=>min(1,max(0,n)),frac=x=>x-Math.floor(x);
  const reflection=canvas2d(848,238);
  const texture=canvas2d(1024,256);
  const data=texture.createImageData(1024,256);
  // Periodic wave trains at several scales. Their slope breaks up the
  // reflected sky and focuses a few luminous ridges in the shallows.
  const tau=2*PI;
  for(let i=0;i<1024;i++)for(let j=0;j<256;j++){
    const u=i/1024*tau,v=j/256*tau,idx=4*(j*1024+i);
    const a=sin(7*u+5*v)+.59*cos(12*u+3*v)+.24*sin(38*u+21*v);
    const b=sin(20*v+2*u+1.85*sin(3*u-7*v)+a)+.61*cos(44*v-7*u+2.9*a);
    const d=cos(83*v+8*u+3*b)+.39*cos(u*29+91*v+1.31*a);
    const q=.55*b+.27*d+.18*a,sharp=max(0,q-.48)**3;
    data.data[idx]=20+37*q+116*sharp;
    data.data[idx+1]=138+52*q+88*sharp;
    data.data[idx+2]=166+34*q+61*sharp;
    data.data[idx+3]=255*sat(j/43)*sat((255-j)/22);
  }
  texture.putImageData(data,0,0);
  function mathLimit(x,a,b){return min(b,max(x,a))}
  const flow=art['surf.png'];
  const sail=makeSailcloth(art['boats.png'],settings);
  const gustRipples=makeWindOnWater(c,air,L);
  function water(X,Y,skyX,t,dusk){
    // Align adjacent translucent strips on pixel boundaries. Subpixel
    // overlaps drew bright scanlines in the reflection during high jumps.
    const top=555+Math.round(Y*.24);
    const h=1005-top;
    const image=reflection.canvas;
    reflection.save();reflection.translate(0,238);reflection.scale(1,-1);
    reflection.drawImage(c.canvas,0,52,1600,top-52,0,0,848,238);
    reflection.restore();
    c.save();
    const water=c.createLinearGradient(0,top-45,0,top+h);
    water.addColorStop(0,'#9594c200');
    water.addColorStop(.105,dusk?'#e3ac92':'#94d6c7');
    water.addColorStop(.23,dusk?'#8168a4':'#478cbb');
    water.addColorStop(.47,dusk?'#265880':'#1e83a3');
    water.addColorStop(.70,'#195478');water.addColorStop(1,'#101f50');
    c.fillStyle=water;c.fillRect(0,top-45,1600,h+45);
    for(let row=0;row<h;row+=4){
      const depth=row/h,wave=sin(t*2.8+row*.32)+cos(t*1.3-row*.11);
      const tilt=4+depth*13;
      const sx=17+tilt*.55*wave,sy=mathLimit(depth*229+wave*2,0,234);
      c.globalAlpha=.41*(1-depth)**1.6*min(1,row*.026);
      c.drawImage(image,sx,sy,814,3,0,top+row,1600,4);
    }
    c.globalCompositeOperation='soft-light';
    for(let plane=0;plane<2;plane++){
      const w=1200-plane*408;
      const off=(X*(.3+plane*.33)-t*(24+13*plane)+120000*w)%w;
      c.globalAlpha=plane?.36:.8;
      for(let j=-off;j<1600;j+=w)c.drawImage(texture.canvas,j,top+19+plane*67,w+1,h);
    }
    c.globalCompositeOperation='screen';
    const shine=dusk?'#ffb959':'#ffec96';
    c.globalAlpha=.52;pool(c,skyX,top+73,236,154,shine,.88);
    pool(c,skyX,top+195,186,257,shine,.42);
    for(let i=0;i<175;i++){
      const z=frac(i*.61803398+t*.032),q=sin(i*1.873+1.7*t)**6;
      if(q<.022)continue;
      const x=skyX+(frac(i*.382537)-.5)*(122+543*z)+21*sin(t*1.43+3.163*i);
      const y=top+12+z*z*408;
      const stretch=(8+16*q+19*z)*(1-.74*z);
      c.globalAlpha=q*(1-z)*min(1,z*10);
      pool(c,x,y,stretch*1.7,3+4*z,shine,.72);
      c.fillStyle=i%2?'#ffecd1':'#ffe487';
      c.beginPath();c.ellipse(x,y,stretch*.64,1.09+.93*z,.022*cos(t+i),0,tau);c.fill();
    }
    c.restore();
    gustRipples(X,Y,top,skyX,t,dusk);
  }
  function foam(x,y,width,height,clock,opacity){
    c.save();c.globalAlpha*=opacity;
    const crest=x+width*.89,rise=y+height*.32;
    c.translate(crest+width*.015*sin(clock*.75),rise+height*.019*cos(clock));
    c.rotate(.012*sin(clock*.56));
    c.drawImage(flow,-width*.89,-height*.32,width,height);
    // The light travels through the curl while the painted foam stays intact.
    c.globalCompositeOperation='screen';
    for(let i=0;i<7;i++){
      const u=frac(clock*.12+i*.618);
      const px=(u-.98)*width*.59,py=height*(.43-.405*u*u+.054*sin(i*1.4+clock+u*4));
      pool(c,px,py,width*(.05+i%2*.041),height*.078,'#64fff7',.26*sin(u*PI));
    }
    c.restore();
  }
  function spray(x,y,w,h,t,count){
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<count;i++){
      const u=frac(i*.618+t*(.58+.37*frac(i*.958))),q=sin(PI*u);
      const dx=x+w*((.35+frac(i*.414)*.6)*u-.4),dy=y-h*q*(.19+.81*frac(i*.237));
      const r=q*(1+3*frac(i*.572));
      c.fillStyle=i%2?'#fff5c9':'#bcffff';c.globalAlpha=q*.87;
      c.beginPath();c.ellipse(dx,dy,r*.68,r*1.62,u-.6,0,tau);c.fill();
    }
    c.restore();
  }
  function ferry(cam,X){
    const t=s.t,x=ship.x-97,y=ship.y-276;
    if(x-X>1920||x+562<X)return;
    const roll=sin(t*2.15)*.014+ship.v/26000;
    const wake=sat(ship.v/385);
    const wind=ship.wind<0?0:Math.exp(-1.45*(t-ship.wind));
    const cx=ship.x+L.deck*.5;
    // A distant cast can ruffle the cloth. Only a hit on the mast
    // unfurls it fully and sends the ferry across.
    // Undo the hull's roll to place the sun in the ship painting. The
    // highlighted silk then bends with Lucky's gust and reflects as one.
    const dx=cam.sunX-cx,dy=cam.sunY-ship.y;
    const side=dx/(Math.hypot(dx,dy)||1);
    const sunX=cx-x+dx*cos(roll)+dy*sin(roll),sunY=ship.y-y+dy*cos(roll)-dx*sin(roll);
    const shipArt=sail(t,air.pressure(cx+50)*(ship.driven?1:.24),wake,sunX,sunY);
    pool(c,cx-(settings.light?side*54:0),L.water+6,268,32,'#101435',.65);
    c.save();c.translate(cx,ship.y);c.rotate(roll);c.translate(-cx,-ship.y);
    const top=L.water-4;
    for(let i=0;i<22;i++){
      const f=i/22,shift=sin(3*t+i*1.43)*6+sin(4.1*t-i*.96)*8;
      const sy=(top-y)*(1-f*.91)-13;
      c.globalAlpha=.52*(1-f)**1.3;
      c.drawImage(shipArt,0,sy*shipArt.width/490,shipArt.width,18,x+shift*(.34+f),top+i*5,490,5.4);
    }
    c.globalAlpha=1;
    c.drawImage(shipArt,x,y,490,326.67);
    const wick=x+48;
    c.globalCompositeOperation='screen';pool(c,wick,y+245,46,48,'#ff6b26',.5+.16*sin(5*t));
    if(settings.light){
      const warmth=settings.warm;
      pool(c,cx+48+side*70,y+154,112,119,'#ff962d',.34*warmth);
      pool(c,cx+side*148,L.water-2,103,17,'#ffc66e',warmth*.57);
      pool(c,cx+47,y+19,22,20,'#ffcc68',settings.rim*.38);
    }
    if(wind>.02||wake>.1){
      pool(c,cx+43,y+112,128,152,'#ffaf58',.41*wind+.23*wake);
    }
    c.restore();
    foam(x-44,L.water-34,468,99,t*5.8,.55+.33*wake);
    if(wake>.025){
      foam(x-275,L.water-43,416,104,t*7.7,.85*wake);
      spray(x+382,L.water,152,53,t*1.61,17);
    }
  }
  return {water,ferry,spray};
}

// Read the reflected sky before drawing the boat. Short, wind-driven
// ripples refract it and break up its sunlight along the moving front.
function makeWindOnWater(c,air,L){
  const {min,max,sin,cos,PI,abs}=Math;
  const sat=v=>min(1,max(0,v)),tau=PI*2;
  const w=800,h=180,reflection=canvas2d(w,h),creases=canvas2d(w,h);
  const result=creases.createImageData(w,h),rgb=result.data;
  const slopes=new Float32Array(512*128*2);
  // Two families of slanting ridges with much finer capillary detail.
  // All phases meet at the tile edges.
  for(let j=0;j<128;j++)for(let i=0;i<512;i++){
    const u=i*tau/512,v=j*tau/128,p=2*(j*512+i);
    const arch=sin(4*u-4*v)+.45*sin(9*u+v);
    const chop=sin(10*u-14*v+arch*2.3)+.79*cos(6*u+12*v+2.7*arch);
    const fine=sin(17*u+31*v+3.6*chop)+.66*cos(29*u-47*v+chop*2);
    slopes[p]=.59*arch+.46*chop+.23*fine;
    slopes[p+1]=.65*chop+.45*fine+.33*arch;
  }
  // A narrow pressure ridge gives way to small wavelets and a long tail.
  const envelope=new Float32Array(512);
  for(let j=0;j<512;j++){
    const u=sat(j/43),q=1-j/512;
    envelope[j]=u*u*(3-2*u)*q*q*(1+.21*cos(.098*j));
  }
  return function draw(X,Y,top,sun,t,dusk){
    if(!air.gusts.length)return;
    const base=top+22,rows=min(h,Math.floor((c.canvas.height-base)/2));
    let wet=false;
    c.save();
    for(const g of air.gusts){
      const sign=g.dir,d=g.age*air.speed-49-max(0,530-g.y)*.41;
      const front=g.x-X+sign*d;
      if(d<0||d>2720||front*sign<min(0,1600*sign)||front*sign>max(0,1600*sign)+1300)continue;
      if(!wet){
        // Keep the river copy on the GPU. An extra full readback during
        // the ice handoff would stall the camera just as the sail opens.
        reflection.drawImage(c.canvas,0,base,w*2,h*2,0,0,w,h);
        wet=true;rgb.fill(0);
      }
      const shift=t*94,drift=t*32;
      for(let j=1;j<rows;j++){
        const r=(base+j*2-L.water-Y*.6)/157;
        const z=max(0,1-r*r)*sat(j/34)*sat((h-j)/14)*g.strength;
        if(!z)continue;
        const shove=front*.5-sign*(r*r*101+sin(j*.071+t*2)*8);
        const a=max(0,Math.ceil(shove-(sign>0?511:0))),b=min(w,1+Math.floor(shove+(sign>0?0:511)));
        const row=(((j+drift)|0)&127)<<9,row2=(((j*1.34-drift*.9)|0)&127)<<9;
        if(a>=b)continue;
        // Bend the reflection in narrow horizontal strips under the
        // advancing ridges. Ease the width in as the front leaves shore.
        const start=sign>0?max(a,Math.ceil((g.x-X)/2)):a;
        const end=sign<0?min(b,Math.floor((g.x-X)/2)):b;
        const span=min(end-start,256);
        if(span>1){
          const sx=sign>0?end-span:start;
          const p=2*(row+((Math.round(shove-shift)&511)));
          const sy=max(0,min(rows-1,j+slopes[p+1]*z*7));
          c.globalAlpha=sat(.58*z*sat(span/87)*air.range(d-127));
          c.drawImage(reflection.canvas,sx+slopes[p]*z*9,sy,span,1,2*sx,base+j*2,span*2,2);
        }
        for(let i=a;i<b;i++){
          const k=((shove-i)*sign)|0,dist=(2*i+X-g.x)*sign;
          if(dist<-69||dist>1850)continue;
          const m=(2*i+X)*sign*.5;
          const p=2*(row+(((m-shift)|0)&511)),q=2*(row2+(((m*.729-shift*.51)|0)&511));
          const power=z*envelope[k]*min(1,(dist+69)/165,(1850-dist)/590);
          if(power<.005)continue;
          const ny=slopes[p+1]+.56*slopes[q+1],to=4*(j*w+i);
          const flash=max(0,ny-.68),sunlight=sat(1-abs(i*2-sun)/430);
          const light=flash*flash*(.66+sunlight*.39);
          const coverage=power*(35+abs(ny)*54+light*178);
          if(coverage<rgb[to+3])continue;
          rgb[to]=17+ny*38+light*(121+82*sunlight);
          rgb[to+1]=119+ny*75+light*77;
          rgb[to+2]=183+ny*59+light*44-(dusk?47:9)*sunlight*sat(light);
          rgb[to+3]=coverage;
        }
      }
    }
    c.restore();
    if(!wet)return;
    creases.putImageData(result,0,0);
    c.drawImage(creases.canvas,0,base,w*2,h*2);
    // The crests shed spray. Each tuft starts on the water a moment after
    // the wind reaches it and breaks apart downwind, ahead of the boat.
    c.save();c.globalCompositeOperation='screen';
    for(const g of air.gusts){
      for(let i=0;i<64;i++){
        const distance=82+26*i,phase=i*3.786+g.t,z=sin(phase)*78;
        const lag=49+max(0,530-g.y)*.41+z*z*.009;
        const age=g.age-(distance+lag)/air.speed-.04;
        if(age<0||age>.37)continue;
        const x=g.x-X+g.dir*(distance+407*age),y=L.water+.6*Y+z;
        if(x<-60||x>1660||y<base+1)continue;
        const u=age/.37,force=g.strength*air.range(distance)*sin(PI*u);
        const ripple=13+11*cos(phase*1.7);
        c.globalAlpha=sat(force*.67);
        pool(c,x,y,2*ripple,4,dusk?'#ffeea6':'#abfcff',.69);
        c.fillStyle='#bcf9ff';c.beginPath();c.ellipse(x,y,ripple,.83,.055*cos(phase),0,tau);c.fill();
        for(let j=0;j<4;j++){
          const size=(1.1+.72*sin(i+3.69*j))*(1-.41*u);
          const dx=x+g.dir*u*(j*11+15*cos(phase+j*2));
          const dy=y-sin(PI*u)*(14.5+12*sin(phase*2+j*7))-u*j;
          c.fillStyle=j%2?'#fff8d2':'#a8faff';
          c.beginPath();c.ellipse(dx,dy,size*1.58,size,g.dir*(u-.5),0,tau);c.fill();
        }
      }
    }
    c.restore();
  };
}

// The mast, cabin and battens anchor the silk. Cache its slack and shading
// in sheet coordinates. Only resample the moving rows while under load.
function makeSailcloth(sheet,settings){
  const w=654,h=436,k=w/1086;
  const cloth=canvas2d(w,h,{willReadFrequently:true}),still=canvas2d(w,h);
  cloth.imageSmoothingQuality='high';
  cloth.drawImage(sheet,1086,0,1086,724,0,0,w,h);
  still.drawImage(cloth.canvas,0,0);
  const frame=cloth.getImageData(0,0,w,h),out=frame.data,source=out.slice();
  const shade=makeDayRelief(new ImageData(out.slice(),w,h),settings,'ferry');
  const ribs=[[578,84,137,264],[504,153,224,324],[448,232,301,379],
    [419,328,372,430],[408,421,431,470],[402,520,478,480]];
  const {sin,cos,min,max,PI}=Math,sat=x=>max(0,min(1,x));
  const field=new Float32Array(w*h*4);
  const x0=215,x1=531,y1=304;
  const left=new Uint16Array(y1),right=new Uint16Array(y1);
  for(let j=0;j<y1;j++){
    let a=x0,b=x1;
    while(a<b&&source[4*(j*w+a)+3]<3)a++;
    while(b>a&&source[4*(j*w+b)+3]<3)b--;
    left[j]=max(x0,a-46);
    right[j]=min(x1,b+54);
  }
  for(let i=x0;i<x1;i++){
    const x=i/k;
    const heights=ribs.map(([start,left,mid,right])=>x<663?
      mid+(left-mid)*sat((663-x)/(663-start)):mid+(right-mid)*sat((x-663)/139));
    for(let j=0;j<y1;j++){
      const y=j/k,p=(j*w+i)*4;
      const travel=sat((456-y)/414)*sat((865-x)/205);
      const mast=656+y*.026;
      const loose=sat((Math.abs(x-mast)-12)/116)*sat((480-y)/62)*sat((x-360)/51)*sat((834-x)/36);
      field[p]=travel*24*k;
      field[p+1]=loose*33*k;
      for(let r=1;r<heights.length;r++){
        if(y<heights[r-1]||y>heights[r])continue;
        const v=sat((y-heights[r-1])/(heights[r]-heights[r-1]));
        const arch=sin(PI*v)**2;
        field[p+2]=loose*arch*15*k;
        field[p+3]=loose*(sin(2*PI*v)*.23+arch*.15);
        break;
      }
    }
  }
  return function frameAt(t,pressure,wake,sunX,sunY){
    if(shade(source,sunX*w/490,sunY*w/490)){
      out.set(source);
      still.putImageData(frame,0,0);
      cloth.putImageData(frame,0,0);
    }
    const load=pressure*.81+wake*.49;
    if(Math.abs(load)<.01)return still.canvas;
    for(let j=0;j<y1;j++){
      const crease=.89+.17*sin(t*15-j*.074)+.09*cos(t*22-j*.144);
      const ripple=sin(j*.046-t*8.8);
      const end=(j*w+right[j])*4;
      for(let p=(j*w+left[j])*4;p<end;p+=4){
        const dx=-load*(field[p]+field[p+1]*crease+field[p+2]*(1+.23*ripple));
        const a=Math.floor(dx),u=dx-a,ix=p+4*a;
        const tone=1+field[p+3]*load*(1+.44*ripple);
        for(let ch=0;ch<3;ch++)out[p+ch]=tone*(source[ix+ch]*(1-u)+source[ix+4+ch]*u);
        out[p+3]=source[ix+3]*(1-u)+source[ix+7]*u;
      }
    }
    cloth.putImageData(frame,0,0,x0,0,x1-x0,y1);
    return cloth.canvas;
  };
}

// Both ways across use the same illuminated scenery, water normals and foam.
function makeRiverOptics(c,art){
  const {abs,min,max,cos,sin,PI}=Math;
  const sat=x=>min(1,max(0,x)),ease=n=>(n=sat(n),n*n*(3-2*n));
  // Read the environment at half resolution. This filters fine detail
  // before refraction and keeps the CPU readback small on phones.
  const sample=canvas2d(c.canvas.width/2,c.canvas.height/2,{willReadFrequently:true});
  let environment,exposure=-1;
  const stride=sample.canvas.width,edgeX=stride*2-8,edgeY=sample.canvas.height*2-1;
  // Tileable trains of capillary waves. Store slopes and focused light
  // once. Advect two fields at different speeds over the wave face.
  const normal=new Float32Array(256*256*3),idx=(u,v)=>3*(((v&255)<<8)|(u&255));
  const tau=2*PI;
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
    const u=i*tau/256,v=j*tau/256;
    const m=sin(u*3+v+sin(v*3))*.56+cos(4*v-2*u)*.37;
    const n=cos(5*v+u*2+m*2)+.46*sin(9*v-u+m*4);
    const a=sin(7*u+v*3+n*.7+m)+.55*cos(v*11-u*4+m*2.5);
    const b=sin(8*v-2*u+1.73*a+n)+.46*sin(11*u+v*13+3*m);
    const z=idx(i,j);
    normal[z]=m+.32*a+.12*sin(u*21+v*14+b);
    normal[z+1]=n*.48+.37*b+.085*cos(v*27-u*9+a);
    normal[z+2]=max(0,1-2.25*abs(a-.43*b-.17))**2;
  }
  // The painted surf supplies the colour, lace and flecks of sea foam.
  // Its silhouette is never used to define the moving water.
  const painting=art['surf.png'];
  const paint=canvas2d(512,128,{willReadFrequently:true});
  // Pad the transparent notch above the left shoulder with adjacent
  // painted foam. The refracted colour lookup ignores sprite alpha.
  paint.drawImage(painting,1244,330,502,155,0,0,512,128);
  paint.drawImage(painting,822,323,1010,191,0,0,512,128);
  const pigment=paint.getImageData(0,0,512,128).data;
  const patches=[[1514,339,190,103],[1356,332,163,87],[1148,301,165,100],
    [1659,312,167,102],[1020,366,176,92],[1878,200,157,99],[1767,243,143,96]];
  const foam=patches.map(([x,y,w,h])=>{
    const p=canvas2d(112,74,{willReadFrequently:true});
    p.drawImage(painting,x-w/2,y-h/2,w,h,0,0,112,74);
    const f=p.getImageData(0,0,112,74),d=f.data;
    for(let j=0;j<74;j++)for(let i=0;i<112;i++){
      const k=4*(j*112+i),r=(i/56-1)**2+(j/37-1)**2;
      d[k+3]*=ease((1-r)*1.86)*ease((d[k]-54)/131);
    }
    p.putImageData(f,0,0);
    return p.canvas;
  });
  const dropArt=canvas2d(36,36,{willReadFrequently:true});
  const ink=dropArt.createRadialGradient(18,18,1,18,18,17);
  ink.addColorStop(0,'#fffdf1ff');ink.addColorStop(.63,'#e4f9ffea');ink.addColorStop(.84,'#8cdeffb4');
  ink.addColorStop(1,'#defeff00');dropArt.fillStyle=ink;dropArt.fillRect(0,0,36,36);
  pool(dropArt,23,10,8,8,'#fffef5',1);
  function dab(i,x,y,w,h,r,opacity){
    if(opacity<.01||w<.4||h<.4)return;
    c.save();c.translate(x,y);c.rotate(r);c.globalAlpha*=sat(opacity);
    c.drawImage(foam[i%foam.length],-w*.5,-h*.5,w,h);c.restore();
  }
  function snapshot(t,refresh=false){
    if(refresh||t<exposure||t-exposure>=1/24){
      const {width,height}=sample.canvas;
      sample.drawImage(c.canvas,0,0,width,height);
      environment=sample.getImageData(0,0,width,height).data;
      exposure=t;
    }
    return environment;
  }
  return {normal,idx,pigment,dropArt,dab,snapshot,stride,edgeX,edgeY};
}
