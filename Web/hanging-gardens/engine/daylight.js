// The sun is fixed in the sky painting, so its position in the local space of
// each object changes with the camera. Derive the relief once from its paint.
// Both axes here follow the canvas (positive Y points towards the river).
function makeDayRelief(image,settings,material){
  const {width:w,height:h,data:paint}=image,boat=material==='ferry';
  const {min,max,abs,sqrt}=Math,sat=v=>max(0,min(1,v));
  const count=w*h,alpha=new Float32Array(count),value=new Float32Array(count);
  let size=0;
  for(let i=0;i<count;i++){
    const j=i*4;
    if(!paint[j+3])continue;
    size++;
    alpha[i]=paint[j+3]/255;
    value[i]=(paint[j]*.27+paint[j+1]*.6+paint[j+2]*.13)*alpha[i]/255;
  }
  const close=blurField(alpha,w,h,2),far=blurField(alpha,w,h,10);
  const carving=blurField(value,w,h,1),volume=blurField(value,w,h,5);
  // Compact the nonempty texels. The arches and space around the mast are
  // mostly sky, which should neither pick up colour nor cost a lighting pass.
  const indices=new Uint32Array(size),surface=new Float32Array(size*8);
  const span=(w-64)/max(1,Math.floor((w-64)/365));
  const slope=(a,i,step)=>a[max(0,i-step)]-a[min(count-1,i+step)];
  let n=0;
  for(let i=0;i<count;i++){
    if(!alpha[i])continue;
    const x=i%w,y=(i/w)|0,j=i*4,k=n*8;
    const ex=slope(close,i,2)*1.12+slope(far,i,8)*.62;
    const ey=slope(close,i,2*w)*1.12+slope(far,i,8*w)*.62;
    let nx=ex*.62+slope(carving,i,1)*1.37+slope(volume,i,4)*1.08;
    let ny=ey*.62+slope(carving,i,w)*1.37+slope(volume,i,4*w)*1.08;
    let silk=0,cylinder=0,altitude=0;
    if(boat){
      // Silk transmits light between the opaque ribs. Give the timber hull
      // a long curved belly and a cool upward reflection at the waterline.
      silk=sat((paint[j]-paint[j+1]-49)/53)*sat((305-y)/18)*sat((x-215)/42);
      nx+=silk*(x-384)/177;
      nx+=sat((y-338)/26)*(x-w*.51)/246;
      ny+=sat((y-357)/46)*.74;
      altitude=sat((y-350)/39);
    }else if(material==='botanical'||material==='petals'||material==='timber'||material==='enamel'){
      // The bowl and cradle are rounded. Keep their relief independent of
      // the spacing of columns and moldings in the modular masonry.
      nx+=(x/w-.5)*.97;
      ny+=(y/h-.58)*.58;
      altitude=sat(1.65*y/h-.64);
    }else{
      const side=(x-32)%span-span*.5;
      cylinder=sat((y-98)/75)*sat((69-abs(side))/20);
      nx+=cylinder*max(-1,min(1,side/36))*1.26;
      const lip=sat(1-abs(y-40)/10);
      ny-=lip*.82;
      altitude=sat((y-46)/65);
    }
    const inv=1/sqrt(nx*nx+ny*ny+.54);
    indices[n++]=j;
    surface[k]=x;surface[k+1]=y;
    surface[k+2]=nx*inv;surface[k+3]=ny*inv;
    surface[k+4]=ex;surface[k+5]=ey;
    surface[k+6]=boat?silk:cylinder;surface[k+7]=altitude;
  }
  let lastX=Infinity,lastY=Infinity,lastRim,lastWarm,lit;
  function moved(sx,sy){
    // Compare incidence angles, not distance travelled by the camera.
    // A pan parallel to the sun can move the sky a long way on screen
    // without changing which face of the stone or sail catches the light.
    const v=boat?h*.53:44,dy=sy-v,oldY=lastY-v;
    for(let x=0;x<=w;x+=w/4){
      const dx=sx-x,oldX=lastX-x;
      const cross=oldX*dy-oldY*dx,dot=oldX*dx+oldY*dy;
      if(dot<=0||abs(cross)>.031*dot)return true;
    }
    return false;
  }
  // The output can be used directly as the input to animated cloth. Never
  // read back the moving artwork or feed a previous highlight into the next.
  return function shade(out,sunX,sunY){
    const {light,rim,warm}=settings;
    if(lit===light&&(!light||(lastRim===rim&&lastWarm===warm&&!moved(sunX,sunY))))return false;
    lit=light;lastRim=rim;lastWarm=warm;lastX=sunX;lastY=sunY;
    if(!light){out.set(paint);return true}
    for(let m=0;m<size;m++){
      const j=indices[m],k=m*8;
      const x=surface[k],y=surface[k+1],a=surface[k+6],depth=surface[k+7];
      const dx=sunX-x,dy=sunY-y,inv=1/sqrt(1+dx*dx+dy*dy);
      const lx=dx*inv,ly=dy*inv;
      const facing=lx*surface[k+2]+ly*surface[k+3];
      const edge=sat(lx*surface[k+4]+ly*surface[k+5]);
      const key=sat(.19+facing*1.12),gloss=key*key*key*key;
      const r=paint[j],g=paint[j+1],b=paint[j+2];
      const metal=sat((r-b-18)/68)*sat((g-59)/80);
      let diffuse,spec,bounce;
      if(boat){
        const silk=a*sat(.41+lx*(x-381)/186-ly*(210-y)/272);
        diffuse=.67-.12*depth+.45*key+.41*silk;
        spec=rim*(edge*1.03+gloss*(.1+.35*metal))+.32*silk;
        bounce=depth*(1-key);
      }else if(material==='petals'){
        diffuse=.91+.14*key;
        spec=rim*(edge*.29+.08*key);
        bounce=depth*(1-key)*.2;
      }else if(material==='timber'||material==='enamel'){
        diffuse=.8-.08*depth+.33*key;
        spec=rim*(edge*.68+gloss*(.1+.21*metal));
        bounce=depth*(1-key)*.74;
        if(material==='enamel'){
          out[j]=r*(diffuse+key*warm*.09)+spec*139;
          out[j+1]=g*diffuse+spec*206+bounce*16;
          out[j+2]=b*(diffuse+.13)+spec*248+bounce*29+10;
          continue;
        }
      }else{
        const opening=1-.29*depth+.23*a;
        diffuse=.69-.11*depth+.55*key*opening;
        spec=rim*(edge*(1-.34*depth)+gloss*(.15+.53*metal))*opening;
        bounce=depth*(1-key)*.64;
      }
      out[j]=r*(diffuse+warm*.2*key)+spec*210;
      out[j+1]=g*(diffuse+.04*key)+spec*(182-36*warm)+bounce*12;
      out[j+2]=b*(diffuse+.22-.36*key*warm)+spec*(147-85*warm)+bounce*25+7*(1-key);
    }
    return true;
  };
}

function makeSunBank(art,settings,x,y,width){
  // Bake the supports and the complete modular run together. This keeps the
  // lighting continuous across mirrored bays and hides internal seam edges.
  const g=canvas2d(width+64,534,{willReadFrequently:true});
  makePiers(g,art)({x:32,y:38,w:width},{platforms:[]},2);
  makeLedges(g,art,'vale')('stone',32,38,width);
  const frame=g.getImageData(0,0,width+64,534);
  const shade=makeDayRelief(frame,settings,'stone');
  const output=new ImageData(frame.data.slice(),frame.width,frame.height);
  const left=x-32,top=y-38;
  return function draw(c,cam,X){
    if(left-X>1600||left+frame.width<X)return;
    if(shade(output.data,cam.sunX-left,cam.sunY-top))g.putImageData(output,0,0);
    c.drawImage(g.canvas,left,top);
  };
}

// Leaves and pendants move independently. Keep their light in screen space
// so a mirrored branch still faces the same sun as the one beside it.
function makeGardenLight(terrain,settings,continuous=false){
  const layer=canvas2d(1600,900),rim=canvas2d(continuous?1600:1200,540);
  const shadow=canvas2d(264,200);
  const {min,max,hypot}=Math;
  function cast(canopy,x,y,left,top,sun){
    if(!settings.light)return;
    // A low, foreshortened projection onto the walkable lip. The arch alpha
    // keeps the wind-blown shadow off the river visible through each span.
    const dx=sun.sunX-x,dy=sun.sunY-y,side=dx/(hypot(dx,dy)||1);
    shadow.globalCompositeOperation='copy';
    shadow.drawImage(canopy,0,0,264,200);
    shadow.globalCompositeOperation='source-in';
    shadow.fillStyle='#191139';shadow.fillRect(0,0,264,200);
    terrain.save();terrain.globalCompositeOperation='source-atop';
    terrain.translate(x,y);
    terrain.transform(.87,0,side*.84,-.099,0,0);
    terrain.globalAlpha=.39;
    terrain.drawImage(shadow.canvas,left-x,top-y,528,399);
    terrain.globalAlpha=.19;
    terrain.drawImage(shadow.canvas,left-x+3,top-y-12,528,399);
    terrain.restore();
  }
  function apply(x,y,cam){
    const {e,f}=terrain.getTransform();
    const left=continuous?0:max(0,Math.floor(x+e-360)),top=max(0,Math.floor(y+f-388));
    const w=continuous?1600:min(1200,Math.ceil(x+e+824)-left,1600-left);
    const h=min(540,900-top);
    if(w<1||h<1)return;
    const ox=left-e,oy=top-f;
    if(!settings.light){
      terrain.drawImage(layer.canvas,left,top,w,h,ox,oy,w,h);
      return;
    }
    const dx=cam.sunX-x,dy=cam.sunY-y+178,dist=hypot(dx,dy)||1;
    const lx=dx/dist,ly=dy/dist;
    const cx=x+e,cy=y+f-178;
    const sx=cam.sunX+e,sy=cam.sunY+f;
    const grad=layer.createRadialGradient(sx,sy,max(0,dist-195),sx,sy,dist+195);
    grad.addColorStop(0,'#ffb3382c');
    grad.addColorStop(.3,'#6733270c');
    grad.addColorStop(.58,'#26143b48');
    grad.addColorStop(1,'#18133f70');
    layer.save();layer.globalCompositeOperation='source-atop';
    layer.fillStyle=grad;layer.fillRect(left,top,w,h);
    pool(layer,cx+lx*110,cy+ly*108,159,126,'#ffc542',.29*settings.warm);
    layer.restore();
    terrain.drawImage(layer.canvas,left,top,w,h,ox,oy,w,h);
    // Expand around the projected sun. Each leaf samples its own light
    // direction, even when the sun is between the tree and the flower bed.
    function wrap(offset,tint,amount){
      rim.globalCompositeOperation='copy';
      rim.drawImage(layer.canvas,left,top,w,h,0,0,w,h);
      rim.globalCompositeOperation='source-in';rim.fillStyle=tint;rim.fillRect(0,0,w,h);
      rim.globalCompositeOperation='destination-out';
      const spread=offset/max(530,dist);
      rim.drawImage(layer.canvas,left,top,w,h,(left-sx)*spread,(top-sy)*spread,w*(1+spread),h*(1+spread));
      terrain.globalAlpha=min(1,amount);
      terrain.drawImage(rim.canvas,0,0,w,h,ox,oy,w,h);
    }
    terrain.save();terrain.globalCompositeOperation='screen';
    wrap(10,'#ff7326',settings.warm*.45);
    wrap(1.65,'#ffdc83',settings.rim*.96);
    terrain.restore();
  }
  return {layer,cast,apply};
}
