// Wing poses share an eye line, so the owl can hover without moving the wand target.
function makeWatcher(c,images){
 const sheet=images['watchers.png'];
 const frames=[[0,0,610,545,318,296],[610,0,644,545,945,296],
               [0,731,611,468,318,925],[720,731,480,468,945,925]];
 const stroke=[0,0,1,2,2,1];
 return function watcher(o,t,width,alert){
   const age=t-(o.hitAt??-10),escaping=age<.55;
   if(!o.left&&!escaping)return;
   const seed=o.anchor??o.x,phase=t*5+seed;
   const frame=escaping&&age<.19?3:stroke[(Math.floor(t*(alert?17:12)+seed)%6+6)%6];
   const [x,y,w,h,eyeX,eyeY]=frames[frame];
   const scale=width/626;
   c.save();c.translate(4*Math.sin(phase*.61),-10+6*Math.cos(phase));
   if(escaping){
     const u=age/.55;c.globalAlpha*=1-u*u;
     c.translate(u*u*166,-u*u*254);c.rotate(-.3*u);
   }
   c.rotate(.046*Math.sin(phase*.77));
   c.drawImage(sheet,x,y,w,h,(x-eyeX)*scale,(y-eyeY)*scale,w*scale,h*scale);
   c.restore();
 };
}
