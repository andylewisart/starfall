// Directional backlight for a painted character. Use the actual sun position
// projected by the camera. Palette and occlusion come from the original atlas.
function makeSunlight(model){
  const {w,h,material}=model,{paint,normal,sheen,alpha,visible}=material;
  const lit=canvas2d(w,h), bloom=canvas2d(w,h), shadow=canvas2d(w,h);
  const lightPixels=lit.createImageData(w,h), glowPixels=bloom.createImageData(w,h);
  const p=lightPixels.data,g=glowPixels.data;
  const shadowPixels=shadow.createImageData(w,h), s=shadowPixels.data;
  for(const i of visible){
    const j=4*i;
    s[j]=38; s[j+1]=17; s[j+2]=59; s[j+3]=paint[j+3];
    p[j+3]=paint[j+3];
  }
  const hard=canvas2d(w,h);
  hard.putImageData(shadowPixels,0,0);
  shadow.filter='blur(12px)';shadow.drawImage(hard.canvas,0,0);shadow.filter='none';
  const edge=blurField(alpha,w,h,2), wide=blurField(blurField(alpha,w,h,5),w,h,6);
  const halo=canvas2d(w+64,h+64);
  let cache='';
  function shade(dirX,dirY,rimPower=1,fill=1,details=true){
    const d=Math.hypot(dirX,dirY)||1, ux=dirX/d, uy=dirY/d;
    const key=[Math.round(ux*34),Math.round(uy*34),rimPower,fill,details].join('/');
    if(cache===key)return;
    cache=key;
    const step=amt=>Math.round(ux*amt)+Math.round(-uy*amt)*w;
    const d1=step(2.65),d2=step(7),d3=step(17),d4=step(38),d5=step(64);
    const power=1/Math.hypot(1,.42), lx=ux*power, ly=uy*power,lz=-.42*power;
    const half=1/Math.sqrt(2+2*lz);
    for(const i of visible){
      const j=i*4,k=i*3;
      const x=(i%w)/w,y=((i/w)|0)/h;
      const nx=normal[k],ny=normal[k+1],nz=normal[k+2];
      const side=nx*lx+ny*ly, facing=side+nz*lz;
      const outside=1-(edge[i+d1]??0),near=1-(edge[i+d2]??0);
      const broad=1-(wide[i+d3]??0);
      // A raised paw can catch light but must also cast shade on the belly.
      const access=1-.40*(wide[i+d4]??0)-.30*(wide[i+d5]??0);
      const thin=(.76*outside+.57*near+.35*broad)*(.48+.52*access);
      const transmission=thin*(.86+.28*Math.max(0,side));
      const wrap=Math.max(0,.23+facing)*(.52+access*.48);
      const facingSky=Math.max(0,.26+side);
      let shine=Math.max(0,(facing+nz)*half);
      shine*=shine;shine*=shine;shine*=shine;shine*=shine;
      const highlight=(details?shine*(.12+sheen[i]*1.45):0)*(.66+access*.34);
      const slope=ux*(x-.48)+uy*(.56-y);
      const warm=Math.max(0,.37+slope);
      const bounce=(1-Math.max(0,ny))*(.21+.55*y);
      // Warm, softly wrapped sunlight at the contour. A broad sky and a
      // secondary bounce off the meadow leave the painted face legible.
      const keyLight=fill*(wrap*.86+.22*warm+.094*facingSky);
      const edgeLight=rimPower*transmission;
      const sparkle=fill*highlight*228;
      const r=paint[j], green=paint[j+1], b=paint[j+2];
      const soft=fill*(.94+.14*bounce);
      p[j]=r*(soft+keyLight*.73)+fill*(7+16*bounce+12*warm)+edgeLight*232+sparkle;
      p[j+1]=green*(soft+.52*keyLight)+fill*(3+9*bounce+6*warm)+edgeLight*157+sparkle*.82;
      p[j+2]=b*(.945+.14*fill+.17*keyLight)+fill*(4+3*bounce)+edgeLight*67+sparkle*.44;
      g[j]=255;g[j+1]=173;g[j+2]=54;
      g[j+3]=paint[j+3]*Math.min(.94,edgeLight*.97+.54*highlight);
    }
    lit.putImageData(lightPixels,0,0);bloom.putImageData(glowPixels,0,0);
    // Halo is cached at sprite resolution, including space outside its edges.
    halo.clearRect(0,0,w+64,h+64);
    halo.filter='blur(4px)';halo.drawImage(bloom.canvas,32,32);
    halo.globalAlpha=.68;halo.filter='blur(13px)';halo.drawImage(bloom.canvas,32,32);
    halo.filter='none';halo.globalAlpha=1;
  }
  function cast(c,x,foot,width,height,sunX,sunY){
    const dir=(x-sunX)/(Math.abs(x-sunX)+Math.max(1,foot-sunY)*.38);
    // Pin all three feet. Project the head and the tail across the ground.
    c.save();c.translate(x,foot);
    c.transform(1,0,-dir*.55,-.056,0,0);
    c.globalAlpha=.32;
    c.drawImage(shadow.canvas,-width/2,-height*model.info.base,width,height);
    c.restore();
  }
  function draw(c,x,y,width,height) {
    c.drawImage(lit.canvas,x,y,width,height);
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=.81;
    const bx=width*32/w,by=height*32/h;
    c.drawImage(halo.canvas,x-bx,y-by,width+2*bx,height+2*by);
    c.restore();
  }
  return {shade,cast,draw};
}
