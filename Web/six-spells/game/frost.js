// A single standing breaker. The back is the skate collision curve. The
// same shell also describes the hollow, the overturning lip and the pool
// at the bottom. Positive distances are inside the water.
function frostProfile(world){
  const {layout:L,ramp,slope}=world;
  const {min,max,abs,sqrt,atan2,sin,cos}=Math;
  const sat=v=>min(1,max(0,v)),ease=v=>(v=sat(v),v*v*(3-2*v));
  const extension=28,grade=Math.tan(slope(L.lip));
  const cx=L.lip+extension,cy=L.water-130;
  const top=ramp(L.lip)+extension*grade*.5;
  const outer=cy-top,inner=outer-52,arc=2.21;
  const length=L.lip-L.west;
  function ridge(x){
    if(x<L.west)return L.bank+.00286*(x-L.west)**2;
    if(x<=L.lip)return ramp(x);
    const u=min(1,(x-L.lip)/extension);
    return top-extension*grade*.5*(1-u)**2;
  }
  // The crest throws water forward. The falling sheet folds back
  // toward the channel, held at the instant before it closes.
  function throwAt(y){
    return .34*max(0,y-top)-69*ease((y-cy+35)/141);
  }
  function onLip(a){
    const r=outer-29*ease((a-1.14)/1.04),y=cy-cos(a)*r;
    return {x:cx+sin(a)*r+throwAt(y),y};
  }
  function sample(x,y){
    const offset=throwAt(y),dx=x-cx-offset,dy=y-cy,r=sqrt(dx*dx+dy*dy);
    const a=atan2(dx,-dy);
    const run=sat(dy/(L.water-cy+15));
    const apron= -dx-inner+152*(1-sqrt(1-run*run));
    let edge,skin=y-ridge(x),path=x-L.west;
    if(dx<=0){
      edge=min(skin,dy>0?apron:r-inner);
    }else{
      const taper=ease((a-1.14)/1.04);
      const out=outer-29*taper,inside=inner-11*taper;
      const end=(arc-a)*85-((r-(out+inside)*.5)**2)*.026;
      const wall=min(out-r,r-inside,end);
      if(dy>0&&apron>wall){
        edge=apron;
      }else{
        edge=wall;skin=out-r;
        path=cx-L.west+a*(outer-16)+offset*(1-ease(a));
      }
    }
    const along=L.strike+abs(path-L.strike);
    // The front runs along the polished surface first. The deeper
    // branches and the underside of the lip follow a moment later.
    const onset=along+.63*max(0,skin-3);
    return {edge,skin,path,onset,angle:a,r};
  }
  return {cx,cy,outer,inner,arc,length,ridge,onLip,sample};
}
if(typeof module!=='undefined')module.exports=frostProfile;

function makeFrostWave(c,art,optics,world,settings){
  const {s,layout:L,ramp,slope}=world;
  const {normal,idx,pigment,dropArt,dab,snapshot,stride,edgeX,edgeY}=optics;
  const {min,max,abs,sin,cos,PI,sqrt,floor,ceil,exp}=Math;
  const sat=n=>min(1,max(0,n)),ease=n=>(n=sat(n),n*n*(3-2*n));
  const frac=n=>n-floor(n);
  const shape=frostProfile(world),{cx,cy,outer,inner,arc,length,ridge,onLip}=shape;
  const x0=L.west-214,y0=floor(cy-outer)-26,W=ceil(cx+outer+49)-x0,H=L.water+55-y0;
  const body=canvas2d(W,H),image=body.createImageData(W,H),pixel=image.data;
  // Only shade texels along the breaker, including a narrow margin for
  // the undulating surface. Everything that is fixed in the ice is baked
  // once, independently of which sky or camera angle is seen through it.
  const N=W*H,field=()=>new Float32Array(N);
  const points=new Uint32Array(N),edge=field(),depth=field(),u=field(),arrival=field();
  const nx=field(),ny=field(),prismX=field(),prismY=field(),shine=field(),grain=field();
  const fade=new Uint8Array(N),clear=new Uint8Array(N);
  let count=0;
  // Use the entire painted underside, at a fixed scale for every ledge.
  // Different spans take different windows into this shared crystal field.
  const plateW=816,plateH=134;
  const plate=canvas2d(plateW,plateH,{willReadFrequently:true});
  plate.imageSmoothingQuality='high';
  plate.drawImage(art['winter.png'],44,746,1448,238,0,0,plateW,plateH);
  const enamel=plate.getImageData(0,0,plateW,plateH).data;
  const plane=()=>new Float32Array(plateW*plateH);
  const ledgeX=plane(),ledgeY=plane(),ledgeShine=plane(),ledgeGrain=plane(),transmission=plane();

  // Sparse dendrites nucleate ahead of the main front. A single mask
  // controls when each branch turns and how much light remains in it.
  function inclusions(){
    const g=canvas2d(W,H,{willReadFrequently:true});
    g.translate(-x0,-y0);
    let index=0;
    const random=()=>frac(sin(++index*731.27)*14124.39);
    function fern(x,y,a,size,n){
      const steps=3+n*2,len=size/steps;
      g.strokeStyle='rgba(255,255,255,'+(.2+.14*n)+')';
      g.lineWidth=.49+.32*n;
      g.beginPath();g.moveTo(x,y);
      for(let i=1;i<=steps;i++){
        const w=a+.12*(random()-.5);
        x+=len*cos(w);y+=len*sin(w);
        g.lineTo(x,y);
      }
      g.stroke();
      if(!n)return;
      for(let i=1;i<steps;i++){
        const xx=x-(steps-i)*len*cos(a),yy=y-(steps-i)*len*sin(a);
        const spread=size*(.46-.3*i/steps);
        for(const side of [-1,1])if(random()>.24){
          fern(xx,yy,a+side*(.87+.22*random()),spread*(.35+.74*random()),n-1);
        }
      }
    }
    for(let j=0;j<27;j++){
      const x=L.west-103+random()*(length+99);
      const y=ridge(x)+8+random()*101;
      fern(x,y,slope(max(x,L.west))+(random()-.5)*1.5,46+random()*72,2);
    }
    for(let j=0;j<245;j++){
      const x=L.west-60+random()*(length+140),y=ridge(x)+random()*180;
      const r=.55+2.08*random()**5;
      g.strokeStyle='#ecffff8e';g.lineWidth=.74;
      g.beginPath();g.ellipse(x,y,r,r*1.42,.51,.25,PI*1.53);g.stroke();
    }
    return g.getImageData(0,0,W,H).data;
  }
  // Drops hang from the first underside they meet, including the
  // inside of the barrel. They grow into tapered prisms as it sets.
  const pendants=[];
  for(const [dx,h,w] of [[-18,25,5],[-9,43,8],[0,14,4],[12,21,4],[21,9,3],
    [45,15,4],[50,28,6],[64,20,4],[70,38,7],[78,51,9],[88,29,6],[97,18,5],[104,10,4]]){
    const x=cx+dx;
    let y=cy+68;
    while(y>cy-78&&shape.sample(x,y).edge<0)y--;
    pendants.push({x,y:y-5,h,w,arrive:shape.sample(x,y).onset});
  }

  function bake(){
    const veins=inclusions();
    const stone=canvas2d(1280,116,{willReadFrequently:true});
    stone.drawImage(art['winter.png'],128,746,1280,116,0,0,1280,116);
    const mineral=stone.getImageData(0,0,1280,116).data;
    // Slender growth planes follow the current. Neighbouring crystals
    // refract the same shore at different angles, especially at seams.
    const seed=new Float32Array(1024);
    for(let i=0;i<seed.length;i++)seed[i]=frac(2316.47*sin(i*1.718+8.4));
    // Interpolate the low-frequency normals before bending the rays.
    // A nearest-neighbour lookup here leaves steps in reflected arches.
    function smooth(x,y,ch){
      const a=x%1,b=y%1;
      return (normal[idx(x,y)+ch]*(1-a)+normal[idx(x+1,y)+ch]*a)*(1-b)
        +(normal[idx(x,y+1)+ch]*(1-a)+normal[idx(x+1,y+1)+ch]*a)*b;
    }
    // The cut of the facets is shared by frozen waves, puddles and mist.
    // Their normals stay attached to the ice as the camera travels.
    function facet(x,y,path,h){
      const tap=idx(x*.79,y*.87);
      const ripple=normal[tap],bend=smooth(x*.24,y*.29,0),swirl=smooth(x*.24,y*.29,1);
      const along=path+sin(h*.035)*6+3*swirl;
      const iceU=(along+.44*h+5*bend+ripple*.8)*.015;
      const iceV=(h-.26*along+4*swirl+.7*normal[tap+1])*.010;
      const ii=floor(iceU),jj=floor(iceV);
      let near=10,next=10,gx=0,gy=0,key=0;
      for(let l=jj-1;l<=jj+1;l++)for(let m=ii-1;m<=ii+1;m++){
        const id=(m*139+l*311)&1023;
        const dx=iceU-m-.12-.76*seed[id],dy=iceV-l-.12-.76*seed[(id+33)&1023];
        const dd=dx*dx+dy*dy;
        if(dd<near){next=near;near=dd;gx=dx;gy=dy;key=id}
        else if(dd<next)next=dd;
      }
      const fissure=sat(1-(sqrt(next)-sqrt(near))*36);
      const cu=abs(((along*1.41+h*.5+15*swirl+4*ripple+5230)|0)%2560-1280);
      const cv=abs(((h*.98+15*bend+300)|0)%212-106);
      const p=4*(min(1279,cu)+cv*1280),mix=mineral[p+3]/255;
      const frost=(mineral[p]*.65+mineral[p+1]*.35)/255;
      const detail=(frost-.47)*mix;
      const light=seed[(key+235)&1023]-.5,tilt=seed[(key+154)&1023]-.5;
      const faceX=-gx*.12+light*.63+.006*ripple+.057*bend;
      const faceY=-gy*.12+tilt*.69+.069*swirl+.008*normal[tap+1];
      return {tap,ripple,bend,swirl,detail,light,faceX,faceY,fissure};
    }
    for(let j=0;j<H;j++)for(let k=0;k<W;k++){
      const x=x0+k,y=y0+j;
      const f=shape.sample(x,y),h=f.skin,d=f.edge;
      if(d< -21)continue;
      const {tap,ripple,bend,swirl,detail,light,faceX,faceY,fissure}=facet(x,y,f.path,h);
      const a=sat((x-L.west)/length),wrap=ease((x-cx+113)/116)*sat((L.water-y)/75);
      const bevel=sat(1-d/29),band=sat(1-h/36),r=max(1,f.r);
      const curve=wrap*(1-(f.r-inner)/(outer-inner));
      const throat=ease((x-cx+185)/141)*ease((y-cy+42)/128);
      const side=(x-cx)/r,up=(y-cy)/r;
      const tx=.43*a+.084*bend+.29*throat+wrap*(curve-.6)*side*1.6;
      const ty=.12*swirl-.56+.009*min(129,h)+wrap*(curve-.5)*up*1.66;
      const i=count++;
      points[i]=j*W+k;
      edge[i]=d;depth[i]=h;u[i]=f.path;
      // Deep water freezes a little later. Keep the leading line clean
      // right on the skating surface and fork it inside the wave.
      const vein=veins[(j*W+k)*4+3]/255;
      arrival[i]=f.onset+sat(h/27)*(17*swirl+11*bend+6*ripple-13*fissure-71*vein);
      nx[i]=tx;ny[i]=ty;
      prismX[i]=tx*.71+faceX+.15*side*bevel;
      prismY[i]=ty*.61+faceY+.12*up*bevel;
      grain[i]=detail*.63+.17*fissure+.042*ripple+.064*light+.47*vein;
      shine[i]=sat(.07+detail*.53+.11*normal[tap+2]+fissure*.42+.64*bevel+.07*band+.42*vein);
      clear[i]=sat(.74+.04*bend-.13*light-.17*bevel-.096*wrap-.34*sat(h/177))*255;
      // Taper into the current, rather than a horizontal image edge.
      fade[i]=255*ease(k/134)*ease((L.water+35-y+8*swirl+6*ripple)/49)*
        (1-ease((y-cy-88)/50)*ease((x-cx+14)/90));
    }
    for(let h=0;h<plateH;h++)for(let x=0;x<plateW;x++){
      const i=x+h*plateW,k=i*4;
      if(enamel[k+3]<6)continue;
      const {faceX,faceY,bend,swirl,detail,fissure,ripple}=facet(x+L.west,h+L.bank,x,h);
      const light=(enamel[k]*.66+enamel[k+1]*.34)/255;
      const bevel=sat(1-h/21),deep=sat(h/92);
      const vein=veins[4*(x+floor(ridge(max(L.west,x0+x))-y0+h)*W)+3]/255;
      ledgeX[i]=faceX+.10*bend-.28*(light-.5);
      ledgeY[i]=faceY+.08*swirl-.38+.71*deep-.2*bevel;
      ledgeGrain[i]=(light-.54)*.69+detail*.22+.16*fissure+.32*vein+.036*ripple;
      ledgeShine[i]=sat(.10+.49*bevel+.33*fissure+.38*vein+.82*(light-.48));
      transmission[i]=sat(.69-.20*deep+.055*bend-.11*bevel);
    }
  }
  bake();

  // One optical model for all solid ice. The glass bends the actual
  // half-resolution scene, splitting the channels at the steeper facets.
  // Reuse the sample so the inner loop creates no garbage.
  function iceLens(cam,t,src,run,center){
    const {e:screenX,f:screenY,a:scaleX,d:scaleY}=c.getTransform();
    const sun=cam.sunX-center,tilt=sun/sqrt(sun*sun+540000);
    const rim=settings.light?settings.rim:.08,warm=settings.light?settings.warm:.1;
    // The view vector is relative to this lens, including on a reversed
    // wave or on a high platform at the far end of the level.
    const view=(center*scaleX+screenX-c.canvas.width*.5)*.00076*scaleX+tilt*.64;
    const wash=cos(t*1.41)*.082;
    const sunX=cam.sunX*scaleX+screenX,sunY=cam.sunY*scaleY+screenY;
    const rgb={r:0,g:0,b:0};
    return function light(x,sx,sy,h,gx,gy,relief,fresnel,through){
      const bend=1+.33*fresnel,split=4*min(3,(1+fresnel*1.63+.6*abs(gx))|0);
      const rx=sx+scaleX*(gx*179-view*(79+gx*31))*bend;
      const ry=sy-180+(gy*185-view*82*gx)*bend;
      const k=4*((min(edgeX,max(8,rx))>>1)+stride*(min(edgeY,max(1,ry))>>1));
      const du=(rx-sunX)/147,dv=(ry-sunY)/123;
      const sunbeam=sat(1-du*du-dv*dv);
      const amber=warm*sunbeam*sunbeam*(.42+.74*fresnel);
      const facing=sat(1-abs(gx*.87+gy*.38-view*.59-wash)*3.04);
      const facing2=facing*facing;
      const brilliance=facing2*facing2*facing2*facing*(.13+fresnel*.51)*rim;
      const sheer=sat(.56-gx*.49+.42*gy+relief*.8);
      const azure=sat(1-abs(h-19)/44);
      const top=sat(1-abs(h-1)/5.4);
      const lightBand=sat(1-abs(x-run-gy*46)/145)*sat(1-h/129);
      const white=top*.65+fresnel*.39+relief*.58+lightBand*(.05+fresnel*.34);
      rgb.r=src[k+split]*through*.87+white*157+sheer*35-18+brilliance*(138+135*warm)+amber*226;
      rgb.g=src[k+1]*through+white*135+sheer*41+40+azure*10+brilliance*154+amber*79;
      rgb.b=src[k+2-split]*through+white*116+90+sheer*40+azure*14+brilliance*(111-56*warm)-amber*26;
      return rgb;
    };
  }

  // A changing wave and a solid lens share one signed outline. The
  // liquid advects ripples over it. The ice locks its normals in world
  // space, so only parallax, reflections and moving light can change it.
  function shade(cam,t,front,src,run=s.skating?s.x:-2000,target=body){
    const {e:screenX,f:screenY,a:scaleX,d:scaleY}=c.getTransform();
    const sun=cam.sunX-cx,tilt=sun/sqrt(sun*sun+540000);
    const rim=settings.light?settings.rim:.08,warm=settings.light?settings.warm:.1;
    const age=t*121,drift=cos(t*2.63),light=iceLens(cam,t,src,run,cx);
    for(let i=0;i<count;i++){
      const pt=points[i],o=pt*4,x=x0+pt%W,y=y0+floor(pt/W);
      const sx=x*scaleX+screenX,sy=y*scaleY+screenY;
      if(sx< -64||sx>c.canvas.width+64)continue;
      const d=edge[i],p=u[i],h=depth[i];
      const dist=front-arrival[i];
      const frozen=ease((dist+19)/37);
      const flash=sat(1-abs(dist)/52);
      let red=0,green=0,blue=0,opacity=0;
      if(frozen<1){
        const a=idx(p*.6+h*.28-age,h*.86-p*.14+age*.31);
        const b=idx(p*.31-h*.52-age*.57,h*1.3+p*.14-age*.11);
        const v=normal[a]+.51*normal[b],n=normal[a+1]+.45*normal[b+1];
        const rough=d+3.1*v+2.3*n+drift*3;
        if(rough> -2){
          const gx=nx[i]+.17*v,gy=ny[i]+.24*n;
          const bendX=sx+scaleX*(gx*113+v*8);
          const bendY=sy-135-gy*102+n*13;
          const k=4*((min(edgeX,max(8,bendX))>>1)+stride*(min(edgeY,max(1,bendY))>>1));
          const side=sat(1-rough/45),loud=sat(1-rough/16+.24*v);
          const trans=.23+.27*side+.093*v;
          const flow=abs(((p*1.36+h*.19+12*v-age%1024+6144)|0)%1024-512);
          const ink=4*(min(511,flow)+512*(max(0,min(127,18+.48*h+17*n+7*v))|0));
          const caustic=normal[a+2]*sat(.37+.48*n)+normal[b+2]*sat(.33+.55*v);
          const sunny=sat(1-abs(gx*.82+gy*.34-tilt*.64)*3);
          const sun2=sunny*sunny;
          const glints=rim*(caustic*caustic*1.34+sun2*sun2*sun2*(.31+.64*side));
          const foam=sat(loud*(.69+.14*v+.12*n));
          const water=1-foam;
          red=water*(src[k+4]*trans+pigment[ink]*.47-22+glints*(101+warm*54))+foam*246;
          green=water*(src[k+1]*trans+pigment[ink+1]*.45+26+26*side+7*n+glints*152)+foam*253;
          blue=water*(src[k-2]*trans+pigment[ink+2]*.48+53+11*n+glints*118)+foam*255;
          opacity=sat((rough+1)*.53);
        }
      }
      if(frozen>0){
        const relief=grain[i];
        const {r,g,b}=light(x,sx,sy,h,prismX[i],prismY[i],relief,shine[i],clear[i]/254);
        red+=(r-red)*frozen;green+=(g-green)*frozen;blue+=(b-blue)*frozen;
        opacity+=(sat(.64+d*.72+relief*1.9)-opacity)*frozen;
      }
      const cold=flash*flash*(.56+.92*shine[i]);
      pixel[o]=red+144*cold;
      pixel[o+1]=green+182*cold;
      pixel[o+2]=blue+212*cold;
      pixel[o+3]=opacity*fade[i];
    }
    target.putImageData(image,0,0);
  }


  // Use the same little crystal at three scales for suspended droplets,
  // sprays of rime and the fine edge left by a skate.
  function makeShard(){
    const g=canvas2d(56,146),tile=g.createImageData(56,146),data=tile.data;
    for(let y=0;y<146;y++)for(let x=0;x<56;x++){
      const u=y/146,at=idx(x*2+y*.45,y);
      const z=normal[at],v=normal[at+1],a=normal[at+2];
      const width=(25+1.5*z)*(1-u)*(1+.4*u);
      const across=(x-28+2.5*sin(5*u)+z*.35)/width;
      const facet=across<-.25?.1:across<.31+.17*v?.79:.35;
      const rim=sat((abs(across)-.77)*5)+sat(1-abs(across+.23)*11)*.69;
      const k=4*(y*56+x),b=.26*z+v*.14+a*.2+facet*.73;
      data[k]=24+112*b+rim*157+u*72;
      data[k+1]=102+98*b+rim*114+u*58;
      data[k+2]=176+78*b+rim*105+u*42;
      data[k+3]=255*sat((1-abs(across))*width*.98)*ease((u+.03)/.24);
    }
    g.putImageData(tile,0,0);
    return g.canvas;
  }
  const shard=makeShard();
  function icicles(t,front){
    for(const {x,y,w,h,arrive} of pendants){
      const q=ease((front-arrive+3)/126);
      if(q<=0)continue;
      c.save();c.translate(x,y-1);
      c.rotate(.055*sin(x*7));
      c.drawImage(shard,-w-1,-3,2*w+2,(h+4)*q);
      const intensity=sin(x*1.47+t*2.8)**16;
      if(settings.light&&intensity>.04)
        twinkle(c,0,h*q-1,6+w*.61,t*.83,'#b4ffff',intensity*q);
      c.restore();
    }
  }

  function topAt(path){
    const x=L.west+path;
    if(x<=cx)return {x,y:ridge(x),a:slope(x)};
    const a=min(arc,(x-cx)/(outer-16));
    return {...onLip(a),a};
  }

  const endPath=cx-L.west+arc*(outer-16);
  function spray(t,front){
    // Foam follows the geometry around the lip and goes still in the
    // wake of the freezing front. Only the wash below it keeps moving.
    for(let i=0;i<44;i++){
      const u=frac(i*.618+t*.068),q=sin(PI*u),v=sin(i*1.477+t*5.7);
      const x=x0+u*(cx-x0+148)+23*cos(i*4.49+t*1.25);
      dab(i,x,L.water+14+v*13,(84+81*q)*(1+.29*v),18+10*v,.05*v,(.13+.12*v)*q);
    }
    if(front>endPath+270)return;
    for(let i=0;i<127;i++){
      const u=frac(i*.618+t*.164);
      const p=u*(endPath+124)-124;
      const q=ease((p-front+44)/72)*ease(u*4);
      if(q===0)continue;
      const {x,y,a}=topAt(p);
      const v=sin(i*1.936+t*7);
      const r=3.5+v*6;
      dab(i,x-r*sin(a),y+r*cos(a),48+16*v,24+13*v,a+.18*cos(7*i+t*12),q*(.71+.26*v));
    }
    for(let i=0;i<58;i++){
      const f=frac(i*1.353+t*1.56);
      const p=endPath-240+frac(i*.617)*265;
      const q=sin(f*PI)*ease((p-front+33)/86);
      if(q===0)continue;
      const {x,y,a}=topAt(p);
      const r=1+2.83*frac(i*.956);
      const px=x+f*69*cos(a)+f*19,py=y+30*f*sin(a)-q*(14+32*frac(i*.26));
      c.save();c.globalAlpha=q*.87;
      c.drawImage(dropArt.canvas,px-r,py-1.36*r,2*r,3*r);c.restore();
    }
    if(front<0)return;
    // Crystals push out in short fans, then shear away from the top.
    for(let i=0;i<207;i++){
      const p=frac(i*.61803)*(endPath-18)+22;
      const age=(front-p)/(213+74*sin(i*1.003));
      if(age<=0||age>=1)continue;
      const {x,y,a}=topAt(p);
      const v=frac(sin(i*3.31)*247),q=frac(cos(i*8.93)*177);
      const lift=age*(1-age)*(41+181*v);
      const size=sin(age*PI)*(.57+q*.69);
      const sx=x+sin(a)*lift+(19+q*117)*age;
      const sy=y-cos(a)*lift+22*age*age;
      c.save();c.translate(sx,sy);c.rotate(a+age*5+q*7);c.globalAlpha=min(1,size);
      if(i%4===0)c.drawImage(shard,-2*size,-6*size,4*size,12*size);
      else c.drawImage(dropArt.canvas,-2*size,-3*size,4*size,6*size);
      if(i%7===0)twinkle(c,0,0,12*size,t+q,'#ccffff',1);
      c.restore();
    }
    const {x,y}=topAt(max(L.strike,front));
    const flash=ease(front/L.strike)*(1-ease((front-endPath+8)/139));
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y,88,70,'#92fff8',.82*flash);
    twinkle(c,x,y,28,8*t,'#e4ffff',flash);
    c.restore();
  }


  // Reflect the live character rig about the local tangent. The clear
  // upper layer gradually loses the silhouette in the deeper facets.
  const mirror=canvas2d(280,98);
  const absorb=mirror.createLinearGradient(0,0,0,98);
  absorb.addColorStop(0,'#ffffffac');
  absorb.addColorStop(.34,'#ffffff89');
  absorb.addColorStop(.7,'#ffffff44');
  absorb.addColorStop(1,'#ffffff00');
  function reflect(pic,x,y){
    const p=s.foot?world.field.at(s.foot):null;
    const a=p?world.field.slope(p,x):slope(x);
    const visible=p?ease((world.field.radius(p)-abs(x-world.field.center(p))+9)/29):ease((x-L.west)/39)*ease((L.lip+14-x)/72);
    if(!visible)return;
    mirror.clearRect(0,0,280,98);
    mirror.save();mirror.translate(140,0);mirror.scale(1,-.59);mirror.rotate(-a);
    mirror.drawImage(pic,-180,-206);mirror.restore();
    mirror.save();mirror.globalCompositeOperation='source-atop';
    mirror.fillStyle='#27bffc52';mirror.fillRect(0,0,280,98);
    mirror.globalCompositeOperation='destination-in';
    mirror.fillStyle=absorb;mirror.fillRect(0,0,280,98);
    const tile=p&&shelves.get(p);
    if(tile){
      // The same alpha that shapes the icicles clips the reflection.
      mirror.translate(140,-2);mirror.rotate(-a);
      mirror.drawImage(tile.surface.canvas,p.x-x-tile.w/2,p.y-y);
    }
    mirror.restore();
    c.save();
    c.beginPath();
    if(p)c.rect(p.x-p.r,y-52,2*p.r,p.crest?109:152);
    else c.rect(L.west,ramp(L.lip),length,L.water-ramp(L.lip));
    c.clip();
    c.translate(x,y+2);c.rotate(a);
    c.globalAlpha=visible*.84;
    for(let i=0;i<98;i+=7){
      const distortion=sin(x*.026+i*.4)*i*.079;
      c.drawImage(mirror.canvas,0,i,280,7,distortion-140,i,280,7);
    }
    c.restore();
  }
  const skateMarks=[];
  function glints(t,front,run=s.skating?s.x:null,sign=s.face,sheet=null){
    const slab=sheet&&!sheet.crest;
    const top=slab?x=>world.field.top(sheet,x):ramp;
    const speed=abs(s.vx);
    if(run!==null&&speed>120&&(!skateMarks.length||t-skateMarks.at(-1).t>=.014)){
      skateMarks.push({x:run-sign*17,t,sign,sheet});
    }
    c.save();c.globalCompositeOperation='screen';
    for(let i=skateMarks.length-1;i>=0;i--){
      const q=skateMarks[i],elapsed=t-q.t;
      if(elapsed>.48){skateMarks.splice(i,1);continue}
      if(q.sheet!==sheet)continue;
      const amount=1-elapsed/.48,y=top(q.x);
      c.save();c.translate(q.x,y);c.rotate(slab?world.field.slope(sheet,q.x):slope(q.x));
      pool(c,0,3,49,3,'#a6fffc',.65*amount);
      pool(c,0,9,40,9,'#51cfff',.31*amount);
      c.restore();
      for(let j=0;j<3;j++){
        const seed=q.x*7.9+j*51;
        const px=q.x-(52+59*sin(seed))*elapsed*q.sign;
        const py=y-4-(159+109*cos(seed*1.79))*elapsed+635*elapsed*elapsed;
        if(py>top(px)+6)continue;
        const r=amount*(2.2+1.32*sin(seed*.39));
        c.globalAlpha=amount;
        c.drawImage(dropArt.canvas,px-r,py-r,2*r,2*r);
        if(j===1&&sin(seed)>.41)twinkle(c,px,py,12*amount,elapsed*7,'#ccffff',amount);
      }
    }
    c.globalAlpha=1;
    if(front>0&&settings.light)for(let j=0;j<37;j++){
      const path=frac(j*.618+sin(j*4.09)*.031)*endPath;
      const a=max(0,cos(t*(3+sin(j*3.2))+j*43))**15;
      if(a<.04||path>front)continue;
      const pos=topAt(path);
      const h=1+20*frac(j*.3891);
      twinkle(c,pos.x-h*sin(pos.a),pos.y+h*cos(pos.a),7+10*a+.27*h,t*.62+j,
        j%4?'#b6faff':'#fff0b4',.83*a);
    }
    c.restore();
  }
  function wash(t,source=body.canvas){
    // The wave casts its colour back onto the moving river.
    c.save();c.globalCompositeOperation='screen';
    for(let j=0;j<23;j++){
      const w=sin(t*4+j*.72)+sin(j*1.27-t*1.73);
      c.globalAlpha=.26*(1-j/23)**1.8;
      c.drawImage(source,0,L.water-y0-11-5*j,W,7,x0+15*w,L.water+15+3*j,W,3);
    }
    c.restore();
  }

  // Keep the relief still while the sky moves through it. The brushwork
  // stays at its natural scale, including on a short patch of frozen spray.
  const shelves=new WeakMap();
  const tips=new Uint8Array(plateW);
  for(let i=0;i<plateW*plateH;i++)if(enamel[i*4+3]>73)tips[i%plateW]=floor(i/plateW);
  function shelfTile(p){
    const w=2*ceil(p.r),h=plateH+8+ceil(w*(p.grade||0));
    const surface=canvas2d(w,h);
    // Retain both naturally tapered ends of the painting. Join the two
    // runs at a notch between icicles rather than slicing off a crystal.
    const skip=plateW-w,mid=w*(.32+.36*frac(.618*p.id+.043*p.x));
    let join=0,best=Infinity;
    for(let i=72;i<w-72;i++){
      const a=tips[i-1],b=tips[i+skip];
      const cost=max(a,b)+.96*abs(a-b)+.09*abs(i-mid);
      if(cost<best){best=cost;join=i}
    }
    // Meet along an oblique fracture. The very tip of the join stays at
    // the notch, and a narrow blend at its top softens the refracted sky.
    const seam=new Float32Array(plateH),drop=min(tips[join-1],tips[join+skip]);
    for(let h=0;h<plateH;h++)seam[h]=join+max(0,drop-h)*.58;
    return {surface,image:surface.createImageData(w,h),w,skip,seam,born:p.born,at:-1};
  }
  function shadeShelf(p,tile,cam,refresh){
    const {w,skip,seam,image,surface}=tile,pixels=image.data;
    const {e:tx,f:ty}=c.getTransform(),age=s.t-p.born;
    const run=s.foot===p.id&&s.skating?s.x:-2000;
    const light=iceLens(cam,s.t,snapshot(s.t,refresh),run,p.x);
    const radius=world.field.radius(p),center=world.field.center(p,radius);
    const strength=settings.light?settings.rim:0,warm=settings.warm;
    pixels.fill(0);
    const start=max(0,floor(w/2-p.x-tx)-3);
    const finish=min(w,ceil(w/2-p.x-tx)+c.canvas.width+3);
    for(let col=start;col<finish;col++){
      const dx=col+.5-w/2,margin=radius-abs(p.x+dx-center);
      if(margin<-.5)continue;
      const x=p.x+dx,y=world.field.top(p,x),row=floor(y-p.y);
      const side=Math.sign(dx),delta=cam.sunX-x;
      const lx=delta/(Math.hypot(delta,cam.sunY-y)||1);
      const end=sat(1-margin/112)*sat(lx*side);
      const sub=y-p.y-row;
      const reach=age-world.field.freezeDelay(p,dx);
      // A bevel closes either end. Under the waterline the tips are
      // absorbed slowly, while ice from a puddle meets the stone below.
      const water=p.base===L.water;
      const foot=p.base>p.y?p.base-y:Infinity;
      const bevel=14+margin*2.5+ease((age-.25)/.22)*plateH;
      const limit=min(plateH-1,ceil(bevel));
      let lastA=0,lastR=0,lastG=0,lastB=0;
      for(let h=0;h<=limit;h++){
        const seamDist=col-seam[h],i=col+(seamDist<0?0:skip)+h*plateW;
        const j=4*i,o=4*(col+(h+row)*w);
        const alpha=enamel[j+3],cut=bevel-h;
        if(alpha<6&&!lastA)continue;
        const facet=sat(1-cut/9),front=reach-h*.00145;
        const fog=1-(water?.91:1)*ease((h-foot+3)/(water?48:10));
        const a=alpha*sat(margin+.5)*sat(cut)*sat(1+front*25)*fog;
        if(a<1&&!lastA)continue;
        let nx=ledgeX[i],ny=ledgeY[i],etched=ledgeGrain[i],shine=ledgeShine[i];
        if(abs(seamDist)<9){
          const other=i+(seamDist<0?skip:-skip);
          const blend=.5*ease(1-abs(seamDist)/9)*enamel[4*other+3]/255;
          nx+=(ledgeX[other]-nx)*blend;ny+=(ledgeY[other]-ny)*blend;
          etched+=blend*(ledgeGrain[other]-etched+.13);
          shine+=blend*(ledgeShine[other]-shine+.4);
        }
        const ray=light(x,x+tx,y+h+ty,h,nx+facet*side*.34,ny,etched,shine+facet*.33,transmission[i]);
        const flash=140*sat(1-abs(front-.012)/.10)**2;
        const facing=sat(lx*nx*1.7-.47*ny);
        const glow=strength*sat(1-h/73)*(.28+.72*shine)*(end+facing*facing*.64);
        const r=ray.r*.82+enamel[j]*.18+flash+glow*(102+159*warm);
        const g=ray.g*.82+enamel[j+1]*.18+flash*1.25+glow*78;
        const b=min(255,ray.b*.82+enamel[j+2]*.18+flash*1.6)-glow*102*warm;
        // Fractional vertical coverage follows the same six-pixel round
        // crown as foot collision, without visible seams between columns.
        const opacity=a*(1-sub)+lastA*sub;
        const weight=lastA*sub/max(.001,opacity);
        pixels[o]=r+(lastR-r)*weight;
        pixels[o+1]=g+(lastG-g)*weight;
        pixels[o+2]=b+(lastB-b)*weight;
        pixels[o+3]=opacity;
        lastA=a;lastR=r;lastG=g;lastB=b;
      }
    }
    surface.putImageData(image,0,0);
    tile.at=s.t;tile.sx=tx;tile.sy=ty;tile.run=run;tile.place=settings.place;tile.lit=settings.light;
    tile.rim=settings.rim;tile.warm=settings.warm;tile.depth=settings.depth;
  }
  function ledge(cam,p){
    const t=s.t,age=t-p.born,r=world.field.radius(p);
    if(r<1)return;
    let tile=shelves.get(p);
    if(!tile||tile.born!==p.born){tile=shelfTile(p);shelves.set(p,tile)}
    // Keep the moving reflections, skate trail and sparks at display rate.
    // Refract the distant scenery only when the view changes appreciably.
    const view=c.getTransform();
    const change=tile.at>=0&&(tile.place!==settings.place||tile.lit!==settings.light||
      tile.rim!==settings.rim||tile.warm!==settings.warm||tile.depth!==settings.depth);
    const shift=abs(tile.sx-view.e)+abs(tile.sy-view.f);
    const run=s.foot===p.id&&s.skating?s.x:-2000;
    if(age<.63||tile.at<0||t<tile.at||change||shift>2||abs(tile.run-run)>8||t-tile.at>=.16)
      shadeShelf(p,tile,cam,change);
    c.save();
    const x=p.x-tile.w*.5,center=world.field.center(p,r);
    if(p.base===L.water){
      for(let j=0;j<10;j++){
        c.globalAlpha=.27*(1-j/10)**2;
        c.drawImage(tile.surface.canvas,0,32-3*j,tile.w,4,x+sin(t*4+j)*9,L.water+2+3*j,tile.w,3);
      }
      c.globalAlpha=1;
    }
    c.drawImage(tile.surface.canvas,x,p.y);
    c.globalCompositeOperation='screen';
    if(settings.light){
      const side=cam.sunX-p.x,ratio=side/(Math.hypot(side,cam.sunY-p.y)||1);
      const xx=center+r*ratio*.93,yy=world.field.top(p,xx);
      const exposed=settings.rim*ease(age/.34);
      pool(c,xx,yy,93,20,'#ffac48',.67*exposed);
      pool(c,xx,yy,51,5,'#fff7b5',.86*exposed);
    }
    const burst=1-ease((age-.30)/.28);
    if(burst>0)for(const side of [-1,1]){
      const xx=center+side*r,yy=world.field.top(p,xx);
      pool(c,xx,yy,70,55,'#adfaff',.7*burst);
      twinkle(c,xx,yy,24*burst,8*t,'#e4ffff',burst);
    }
    for(let j=0;j<p.r*.073;j++){
      const seed=j*2.4+p.id;
      const dx=p.r*(frac(.618*j+p.id*.33)*2-1);
      if(abs(p.x+dx-center)>r)continue;
      const xx=p.x+dx,yy=world.field.top(p,xx);
      const u=(age-world.field.freezeDelay(p,dx))/.32;
      if(u>=0&&u<1){
        const v=sin(PI*u),size=6*v;
        c.save();c.translate(xx+dx/p.r*u*23,yy-v*(16+22*frac(seed*.65)));
        c.rotate(seed+u*3);c.drawImage(shard,-size/2,-size,size,size*2);c.restore();
      }
      const sparkle=max(0,cos(t*(2.6+sin(seed))+j*43))**17;
      if(settings.light&&sparkle>.04)
        twinkle(c,xx,yy+4+11*sin(seed)**2,7+sparkle*12,t*.62+j,j%4?'#b6faff':'#fff0b4',.84*sparkle);
    }
    c.restore();
    glints(t,0,s.foot===p.id&&s.skating?s.x:null,s.face,p);
  }

  let last=-1,shaded=-1,restored=false;
  function reset(){
    last=shaded=-1;skateMarks.length=0;
    // A retry on an existing bridge must not replay the spray at its tip.
    restored=s.ice===1;
  }
  function draw(cam){
    const t=s.t,front=restored?Infinity:s.freeze<0?-Infinity:(t-s.freeze)*length*L.freezeRate;
    const refresh=last<0||t<=last;
    if(refresh||s.skating||(front>=0&&front<endPath+150)||t-shaded>=1/32){
      shade(cam,t,front,snapshot(t,refresh));
      shaded=t;
    }
    wash(t);
    c.drawImage(body.canvas,x0,y0);
    icicles(t,front);spray(t,front);
    glints(t,front);
    last=t;
  }
  // The refracting breaker has a local coordinate system. Translate and
  // mirror it to the water that was actually hit, including its sunlight.
  // Budget one expensive refraction pass per frame, even if the player
  // fills the water with breakers. Spray, silhouettes and physics continue
  // on every frame. Prefer the active freeze front or a wave being skated.
  const tiles=new WeakMap();
  function placed(cam,X,width){
    let next=null,priority=0;
    const visible=[];
    for(const p of world.field.patches){
      if(!p.crest||p.x+p.r<X-226||p.x-p.r>X+width+226)continue;
      visible.push(p);
      const last=tiles.get(p)?.time;
      const busy=p.type==='ice'&&(s.t-p.born<1.26||p.id===s.foot);
      const score=last==null?Infinity:(s.t-last)*(busy?60:p.type==='wave'?30:18);
      if(score>.96&&score>priority){priority=score;next=p}
    }
    for(const p of visible)drawPlaced(cam,p,p===next);
  }
  function drawPlaced(cam,p,update){
    const t=s.t,center=L.west+length/2;
    const sy=p.scale*(.1+.9*ease((t-p.raised)/.34)),sx=p.scale*p.dir;
    const front=p.type==='ice'?(t-p.born)*length*L.freezeRate:-Infinity;
    const viewX=x=>center+(x-p.x)/sx;
    const local={sunX:viewX(cam.sunX),sunY:L.water+(cam.sunY-p.base)/sy};
    const run=s.skating&&s.foot===p.id?viewX(s.x):null;
    c.save();c.translate(p.x,p.base);c.scale(sx,sy);c.translate(-center,-L.water);
    let tile=tiles.get(p);
    if(!tile){tile={g:canvas2d(W,H)};tiles.set(p,tile)}
    if(update||tile.time==null||tile.light!==settings.light||tile.place!==settings.place){
      shade(local,t,front,snapshot(t),run??-2000,tile.g);
      tile.time=t;tile.light=settings.light;tile.place=settings.place;
    }
    wash(t,tile.g.canvas);c.drawImage(tile.g.canvas,x0,y0);
    icicles(t,front);spray(t,front);
    glints(t,front,run,s.face*p.dir,p);
    c.restore();
  }
  return {draw,placed,ledge,reset,reflect};
}
