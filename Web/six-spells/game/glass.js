// Sunwheel • surrogate for a cut crystal, fitted to the painted rim.
// Trace the stationary cut once. During playback only the light and the image
// sampled through it move. No full-frame readback, blur or tracing per frame.
function makeGlass(atlas) {
  const [sx,sy,w,h] = subjects.prism.rect;
  const layer=canvas2d(w,h), result=layer.createImageData(w,h);
  layer.drawImage(atlas,sx,sy,w,h,0,0,w,h);
  const paint=layer.getImageData(0,0,w,h).data, dst=result.data;
  const front=prismFaces();
  // A shallower, mirrored pavilion behind the visible facets. Coordinates are
  // in painting pixels with +Y down, +Z toward the player.
  const rear=front.map(f=>({
    x:2556-f.x, y:f.y, z:-.74*f.z, dx:-f.dx, dy:f.dy, dz:-.74*f.dz,
    ex:-f.ex, ey:f.ey, ez:-.74*f.ez, det:-f.det, nx:.74*f.nx, ny:-.74*f.ny
  }));
  const all=front.concat(rear);
  for(const [i,f] of all.entries()){
    const scale=(i<front.length?-1:1)/Math.hypot(f.nx,f.ny,1);
    // Interior normal, facing the incoming ray at exit.
    f.a=scale*f.nx; f.b=-scale*f.ny; f.c=scale;
    f.dist=f.a*f.x+f.b*f.y+f.c*f.z;
  }

  function trace(x,y,z,f,ior) {
    // Enter at normal camera incidence, refract again on the back or bounce
    // internally. Stop trapped rays after four reflections.
    const eta=1/ior, into=-f.c;
    const gain=Math.sqrt(1-eta*eta*(1-into*into))-eta*into;
    let dx=gain*f.a, dy=gain*f.b, dz=-eta+gain*f.c;
    let count=0, length=0;
    for(;count<5;count++){
      let face=null, d=1e6, cos=0;
      for(let k=0;k<all.length;k++){
        const q=all[k];
        const dot=dx*q.a+dy*q.b+dz*q.c;
        if(dot>-.00001)continue;
        const hit=(q.dist-q.a*x-q.b*y-q.c*z)/dot;
        if(hit<=.00001 || hit>=d)continue;
        const u=x+hit*dx-q.x,v=y+hit*dy-q.y;
        const s=(u*q.ey-v*q.ex)/q.det,t=(v*q.dx-u*q.dy)/q.det;
        if(s<-.00001 || t<-.00001 || s+t>1.00001)continue;
        d=hit;face=q;cos=-dot;
      }
      if(!face)break;
      x+=dx*d;y+=dy*d;z+=dz*d;length+=d;
      const k=1-ior*ior*(1-cos*cos);
      if(k>0){
        const g=ior*cos-Math.sqrt(k);
        dx=ior*dx+g*face.a;dy=ior*dy+g*face.b;dz=ior*dz+g*face.c;
        break;
      }
      dx+=2*cos*face.a;dy+=2*cos*face.b;dz+=2*cos*face.c;
    }
    // The environment is a painting, so use a finite curved projection even
    // for rays that would leave through the side or toward the viewer.
    const range=(dz>0?320:260)/(.67+Math.abs(dz));
    return {x:x-1278+dx*range,y:y-658+dy*range,dx,dy,dz,count,length};
  }

  const capacity=44000;
  const pixel=new Uint32Array(capacity);
  const field=()=>new Float32Array(capacity);
  const posX=field(),posY=field(),u=field(),v=field(),rx=field(),ry=field(),bx=field(),by=field();
  const vx=field(),vy=field(),vz=field(),weight=field(),rim=field(),seam=field();
  const cut=new Uint8Array(capacity),reflections=field();
  const clamp=x=>Math.min(1,Math.max(0,x));
  const limit=x=>Math.min(48,Math.max(-48,x));
  let n=0;
  for(let row=0;row<h;row++)for(let col=0;col<w;col++) {
    const x=col+sx+.5,y=row+sy+.5;
    // Do not relight the gold outline, the lotus petals or their engraved feet here.
    const X=x-1278,Y=y-658;
    const edge=(1-Math.abs(X)/101.4-Math.abs(Y)/(Y<0?169:192))*88;
    if(edge<=0 || y>=851)continue;
    let f=null,d=0,depth=0;
    for(let j=0;j<front.length;j++) {
      const q=front[j], xx=x-q.x, yy=y-q.y;
      const s=(xx*q.ey-yy*q.ex)/q.det,t=(yy*q.dx-xx*q.dy)/q.det;
      if(s<0||t<0||s+t>1)continue;
      f=q;cut[n]=j; depth=q.z+s*q.dz+t*q.ez;
      d=Math.min(s*Math.abs(q.det)/Math.hypot(q.ex,q.ey),t*Math.abs(q.det)/Math.hypot(q.dx,q.dy),
        (1-s-t)*Math.abs(q.det)/Math.hypot(q.dx-q.ex,q.dy-q.ey));
      break;
    }
    if(!f)continue;
    const red=trace(x,y,depth,f,1.462),green=trace(x,y,depth,f,1.50),blue=trace(x,y,depth,f,1.558);
    const p=(row*w+col)*4;
    pixel[n]=p;
    posX[n]=X;posY[n]=Y;
    u[n]=green.x-X; v[n]=green.y-Y;
    // Bound the color fringe at critical angles, where one wavelength can
    // escape through an entirely different facet.
    rx[n]=limit(red.x-green.x);ry[n]=limit(red.y-green.y);
    bx[n]=limit(blue.x-green.x);by[n]=limit(blue.y-green.y);
    vx[n]=green.dx;vy[n]=green.dy;vz[n]=green.dz;
    weight[n]=Math.max(.54,1.08-.00098*green.length);
    reflections[n]=Math.min(1,green.count*.34);
    seam[n]=Math.exp(-d*1.6);
    rim[n]=Math.exp(-edge*.21);
    dst[p+3]=Math.round(255*clamp(edge/1.65));
    n++;
  }
  const specular=new Float32Array(front.length);
  let env,envW,envH,envX,envY,unit;
  function setEnvironment(texture,x,y,scale) {
    env=texture.data;envW=texture.width;envH=texture.height;
    envX=x;envY=y;unit=scale;
  }
  // Mirror samples at the edges of a narrow portrait view.
  function texel(x,y) {
    let a=x*unit+envX,b=y*unit+envY;
    if(a<0||a>=envW)a=envW-Math.abs(Math.abs(a)%(2*envW)-envW);
    if(b<0||b>=envH)b=envH-Math.abs(Math.abs(b)%(2*envH)-envH);
    return ((Math.min(envH-1,b|0)*envW+Math.min(envW-1,a|0))<<2);
  }
  const raise8=x=>{x*=x;x*=x;return x*x};
  function shade(lampX,lampY,bend,dispersion) {
    const inv=1/Math.hypot(lampX,lampY,.71);
    const lx=lampX*inv,ly=lampY*inv,lz=.71*inv;
    const hh=1/Math.sqrt(2+2*lz);
    const split=bend*dispersion;
    for(let k=0;k<front.length;k++){
      const f=front[k];
      const nf=Math.max(0,-hh*(lx*f.a+ly*f.b+(lz+1)*f.c));
      const flash=raise8(nf);
      specular[k]=flash*flash*(.27+flash*flash*.92);
    }
    for(let i=0;i<n;i++){
      const p=pixel[i],j=cut[i],f=front[j];
      const xx=posX[i]+bend*u[i],yy=posY[i]+bend*v[i];
      const R=env[texel(xx+rx[i]*split,yy+ry[i]*split)];
      const G=env[texel(xx,yy)+1];
      const B=env[texel(xx+bx[i]*split,yy+by[i]*split)+2];
      const facing=-f.a*lx-f.b*ly-f.c*lz;
      // The moving lamp grazes different escape directions as it passes.
      const flash=raise8(Math.max(0,vx[i]*lx+vy[i]*ly+vz[i]*lz));
      const lit=specular[j],inner=flash*flash;
      const intensity=weight[i]*(.78+.17*facing+.25*inner);
      const dark=reflections[i];
      const P=.14+.13*(1-dark)+.07*facing;
      const purple=.5+.5*f.a,teal=.5-.5*vy[i];
      const spark=(.46+lit+flash)*seam[i]+rim[i]*(.34+lit);
      const highlight=(lit*.78+flash*.31+inner*.59+spark)*206;
      const tint=split*(.27+.73*dark);
      // The original paint supplies inclusions and a trace of violet body color.
      // Brighter values only occur at bevels, reflected lights and selected facets.
      dst[p]  =R*intensity*(.83+.24*purple)+paint[p]*P+highlight+39*tint*purple;
      dst[p+1]=G*intensity*(.94+.21*teal)+paint[p+1]*P+highlight*(1.04-.08*purple)+tint*teal*53;
      dst[p+2]=B*intensity*.96+paint[p+2]*P+highlight*.96+32+tint*(26+32*purple);
    }
    layer.putImageData(result,0,0);
    return layer.canvas;
  }
  return {setEnvironment,shade};
}
