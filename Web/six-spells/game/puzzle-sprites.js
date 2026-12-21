// Cache the appropriate mip for each painted prop. Light is sampled in
// prop space so a turning wheel doesn't take its highlights along with it.
function puzzleSprites(c,art,settings){
  function sprite(sheet,x,y,w,h,size,material=null,originX=.5,originY=.5){
    const height=Math.round(size*h/w);
    const g=canvas2d(size,height,{willReadFrequently:!!material});
    g.imageSmoothingQuality='high';
    g.drawImage(art[sheet+'.png'],x,y,w,h,0,0,size,height);
    const ink=material&&g.getImageData(0,0,size,height);
    const lighting=ink&&makeDayRelief(ink,settings,material);
    const output=ink&&new ImageData(ink.data.slice(),size,height);
    return function paint(cam,px,py,width,angle=0,alpha=1,side=1){
      if(width<.25||alpha<=0)return;
      const k=width/size;
      if(lighting){
        const dx=(cam.sunX-px)/k,dy=(cam.sunY-py)/k;
        const u=Math.cos(angle),v=Math.sin(angle);
        if(lighting(output.data,originX*size+side*(dx*u+dy*v),originY*height+dy*u-dx*v))
          g.putImageData(output,0,0);
      }
      c.save();c.translate(px,py);c.rotate(angle);c.scale(side*k,k);
      c.globalAlpha*=alpha;
      c.drawImage(g.canvas,-originX*size,-originY*height);
      c.restore();
    };
  }
  function target(){
    const pt=settings.aim;
    if(!pt||settings.scout!=null)return null;
    const {e,f}=c.getTransform();
    return {x:pt.x-e,y:pt.y-f};
  }
  return {sprite,target};
}
