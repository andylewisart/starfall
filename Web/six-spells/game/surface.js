// Sprite lighting study. Texels and the hand-fitted volumes share atlas coordinates.
// X points right, Y points up, Z points at the viewer. Only the surface normals
// change between the two renders. The flat pass uses (0,0,1) at every texel.
function canvas2d(width, height, options) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d',options);
}

const subjects = {
  pebble: {sheet:'pebble', rect:[866,521,594,481], base:0.963, contact:0.38,
    note:'Follow the glint along Pebble’s curled horn, then watch the ridges on his paws.'},
  kettle: {sheet:'guardian', rect:[41,506,438,474], base:0.972, contact:0.50,
    note:'Follow the narrow glint down the neck and across the hammered copper.'},
  prism: {sheet:'guardian', rect:[1114,465,320,511], base:0.972, contact:0.50,
    note:'Watch the triangular faces take turns catching the light.'}
};

// Two box passes for a low-frequency relief and a narrow bevel on the carved details.
function blurField(a,w,h,r) {
  const t = new Float32Array(a.length), out = new Float32Array(a.length);
  function line(src,dst,start,stride,length) {
    const count = 2*r+1;
    let sum = src[start]*(r+1);
    for(let j=1;j<=r;j++) sum+=src[start+j*stride];
    for(let j=0;j<length;j++) {
      dst[start+j*stride] = sum/count;
      sum+=src[start+Math.min(length-1,j+r+1)*stride]-src[start+Math.max(0,j-r)*stride];
    }
  }
  for(let y=0;y<h;y++) line(a,t,y*w,1,w);
  for(let x=0;x<w;x++) line(t,out,x,w,h);
  return out;
}

// Shared by the studio and the glass renderer. The gold mounting is separate.
function prismFaces(){
  const t=[1278,478,0],l=[1170,659,0],r=[1386,657,0],b=[1278,857,0];
  const cap=[1278,574,53],west=[1230,633,59],swCorner=[1255,705,86],
        seCorner=[1303,730,73],east=[1339,642,56],mid=[1278,658,105];
  return [
    [t,l,west],[t,west,cap],[t,cap,east],[t,east,r],[l,west,swCorner],
    [l,swCorner,b],[b,swCorner,seCorner],[b,seCorner,r],[r,seCorner,east],
    [cap,west,mid],[west,mid,swCorner],[mid,swCorner,seCorner],
    [mid,seCorner,east],[cap,east,mid]
  ].map(([[x,y,z],q,v])=>{
    const dx=q[0]-x,dy=q[1]-y,dz=q[2]-z, ex=v[0]-x,ey=v[1]-y,ez=v[2]-z;
    const det=dx*ey-dy*ex;
    return {x,y,z,dx,dy,dz,ex,ey,ez,det,nx:(dy*ez-dz*ey)/det,ny:(dx*ez-dz*ex)/det};
  });
}

function makeSurface(atlas, kind, limit=448) {
  const info = subjects[kind], [sx,sy,sw,sh] = info.rect;
  const scale = Math.min(1, limit/Math.max(sw,sh));
  const w = Math.round(sw*scale), h = Math.round(sh*scale);
  const base = canvas2d(w,h), map = canvas2d(w,h);
  base.drawImage(atlas,sx,sy,sw,sh,0,0,w,h);
  const paint = base.getImageData(0,0,w,h);
  const a = paint.data, pixels = w*h;
  const alpha = new Float32Array(pixels), value = new Float32Array(pixels);
  const normal = new Float32Array(pixels*3), sheen = new Float32Array(pixels);
  const visible = [];
  for(let i=0;i<pixels;i++) {
    const j=i*4;
    alpha[i]=a[j+3]/255;
    if(alpha[i] < 0.025) continue;
    visible.push(i);
    value[i]=(a[j]*.26+a[j+1]*.57+a[j+2]*.17)/255 * alpha[i];
  }
  const detail = blurField(blurField(value,w,h,2),w,h,2);
  const outline = blurField(blurField(alpha,w,h,7),w,h,6);
  const relief = blurField(blurField(value,w,h,6),w,h,5);
  const mapImage = map.createImageData(w,h);

  const faces=kind==='prism'?prismFaces():[];

  let u,v,nx,ny,nz,gloss,fine;
  function slope(i,step) {
    return (outline[i-step]-outline[i+step])*3.6 +
      fine*((detail[i-step]-detail[i+step])*1.68+(relief[i-step]-relief[i+step])*2.55);
  }
  // Feather local domes toward their boundaries to avoid circular seams.
  function dome(cx,cy,rx,ry,depth=1,weight=1,shine) {
    const x = (u-cx)/rx, y = (cy-v)/ry, d=x*x+y*y;
    if (d>=1) return;
    const mix = Math.min(1,(1-d)*4.6)*weight;
    nx += (x*depth-nx)*mix; ny += (y*depth-ny)*mix;
    nz += (Math.sqrt(1-d)-nz)*mix;
    if(shine!==undefined) gloss += (shine-gloss)*mix;
  }
  for(const i of visible) {
    const x=i%w, y=Math.floor(i/w), p=i*4;
    u=sx+(x+.5)*sw/w; v=sy+(y+.5)*sh/h;
    nx=ny=0; nz=1; fine=1;
    if(kind==='pebble'){
      gloss=.09;
      // A softer stone body and overlapping scales, polished horns and crystal tips.
      dome(1182,865,256,147,.8);
      dome(1370,827,73,113,.9);
      dome(1347,744,93,74,.95,1,.21);
      dome(1344,741,62,45,-.7,1,.35);
      dome(1073,846,103,130,.86);
      dome(1028,846,57,112,.85,.86,.17);
      dome(975,920,62,60);
      dome(1190,908,69,72);
      dome(1168,968,63,37);
      dome(1084,859,55,89);
      dome(1078,904,52,50);
      dome(1068,960,67,38,.85);
      dome(947,806,61,49); dome(929,775,42,44);
      dome(1053,663,130,115,.96);
      dome(1024,706,102,61,.87);
      dome(995,682,36,22,.75,.94,.19);
      // Keep eye highlights painted. Broad light should leave the expression intact.
      dome(984,646,26,37,.5,.84,.05);
      dome(1075,675,39,38,.5,.88,.05);
      dome(1023,586,71,42,1.12,.95,.52);
      dome(1183,641,63,46,1.03,1,.54);
      dome(1245,658,34,43,.94,.83,.49);
      if(v<616 && a[p+2]>a[p]*1.03) gloss=.32;
    } else if(kind==='kettle') {
      gloss=.49;
      nx=(u-259)/215; ny=(778-v)/153;
      nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny));
      if(v<661) {
        nx=(u-260)/(55+.005*(v-592)**2);
        ny=(v-596)/93;
        nz=Math.sqrt(Math.max(.06,1-nx*nx));
      }
      if(v<565) {
        const k=(u-260)/83, m=(541-v)/23;
        if(k*k+m*m<.67){ nx=-k; ny=-m; nz=.6; gloss=.04; }
        else {nx=k*.58;ny=m;nz=.63;}
      }
      dome(258,784,67,72,.63,.88);
      dome(141,740,46,35,.68,.9);dome(409,727,43,37,.69,.87);
      dome(139,845,51,42,.72,.9);dome(372,823,53,41,.65,.87);
      dome(117,916,35,35); dome(259,943,32,32); dome(400,916,35,36);
      if(a[p]>a[p+1]*1.65 && a[p+2]<60) gloss*=.46;
    } else {
      gloss=.45; nx=(u-1278)/171; ny=(880-v)/107; nz=.98;
      dome(1278,884,43,40); dome(1206,869,44,33); dome(1350,869,44,33);
      if(v<862) for(const face of faces){
        const du=u-face.x, dv=v-face.y;
        const m=(du*face.ey-dv*face.ex)/face.det, k=(dv*face.dx-du*face.dy)/face.det;
        if(m<0 || k<0 || m+k>1)continue;
        nx=face.nx;ny=face.ny;nz=1; fine=.10;gloss=.93;break;
      }
    }
    // Small relief from the painted carvings, smoothed to suppress noise.
    const dx = (x>0 && x<w-1)?1:0, dy = (y>0 && y<h-1)?w:0;
    nx+=slope(i,dx); ny-=slope(i,dy);
    const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
    const m=mapImage.data;
    normal[i*3]=nx*inv; normal[i*3+1]=ny*inv; normal[i*3+2]=nz*inv;
    m[p]=127.5*(1+nx*inv); m[p+1]=127.5*(1+ny*inv);m[p+2]=127.5*(1+nz*inv);
    m[p+3]=a[p+3]; sheen[i]=gloss;
  }
  map.putImageData(mapImage,0,0);

  // Cache all texture work. No canvas readbacks, geometry building or pixel
  // allocations inside the animation loop. Approximate linear RGB with gamma 2.
  const lit = [canvas2d(w,h),canvas2d(w,h)];
  const buffers = lit.map(c=>c.createImageData(w,h));
  const xy = new Float32Array(pixels*2);
  for(const i of visible){
    xy[i*2]=(i%w-w/2)/h; xy[i*2+1]=(h/2-Math.floor(i/w))/h;
    buffers[0].data[i*4+3]=buffers[1].data[i*4+3]=a[i*4+3];
  }
  function illuminate(lx,ly,light,glints) {
    const flat=buffers[0].data, shaped=buffers[1].data;
    const lz=.57, [red,green,blue]=light, shine=glints?1:0;
    for(let j=0;j<visible.length;j++) {
      const i=visible[j], k=i*3, p=i*4, x=lx-xy[2*i], y=ly-xy[2*i+1];
      const d2=x*x+y*y+lz*lz, inv=1/Math.sqrt(d2), z=lz*inv;
      const power=1.76/(.88+d2*.82), half=1/Math.sqrt(2+2*z);
      const facing=(normal[k]*x+normal[k+1]*y+normal[k+2]*lz)*inv;
      const lo=255*255*sheen[i]*power*shine;
      const angle=Math.max(0,(facing+normal[k+2])*half);
      // Matching Blinn-Phong specular model, evaluated once per normal.
      let g0=(z+1)*half, g1=angle;
      g0*=g0; g0*=g0; g0*=g0; g0*=g0; g0*=g0;
      g1*=g1; g1*=g1; g1*=g1; g1*=g1; g1*=g1;
      const spec0=lo*g0*g0, spec1=facing<=0?0:lo*g1*g1;
      const kd0=power*z, kd1=power*Math.max(0,facing);
      const cr=a[p]*a[p], cg=a[p+1]*a[p+1], cb=a[p+2]*a[p+2];
      flat[p]=Math.sqrt(cr*.39 + red*((cr+1100)*kd0+spec0));
      flat[p+1]=Math.sqrt(cg*.41 + green*((cg+1150)*kd0+spec0));
      flat[p+2]=Math.sqrt(cb*.51 + blue*((cb+1350)*kd0+spec0));
      shaped[p]=Math.sqrt(cr*.39 + red*((cr+1100)*kd1+spec1));
      shaped[p+1]=Math.sqrt(cg*.41 + green*((cg+1150)*kd1+spec1));
      shaped[p+2]=Math.sqrt(cb*.51 + blue*((cb+1350)*kd1+spec1));
    }
    lit[0].putImageData(buffers[0],0,0);
    lit[1].putImageData(buffers[1],0,0);
  }
  return {info,w,h,illuminate,flat:lit[0].canvas,shaped:lit[1].canvas,map:map.canvas,
    material:{paint:a,normal,sheen,visible,alpha}};
}
