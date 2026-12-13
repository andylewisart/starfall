// Thunderplume only borrows the current rig pose. All motion, including
// the spacing of echoes, is driven by the same clock as the power-up.
window.makePrism=(c,images)=>{
  const {sin,min,max,abs,hypot}=Math;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const unit=n=>min(1,max(0,n)),smooth=n=>unit(n)**2*(3-2*unit(n));
  const color=(h,l=55,a=1)=>'hsla('+h+',100%,'+l+'%,'+a+')';
  // Only composite a small patch around the sprite, at game resolution.
  const w=320,h=224,ox=160,oy=184,k=c.canvas.width/1280;
  function layer(){
    const a=document.createElement('canvas');
    a.width=w*k;a.height=h*k;
    const g=a.getContext('2d');g.scale(k,k);
    return g;
  }
  let source,ink,paint,rig,echoes,slot=0,last=-1;
  function init(){
    source=layer();ink=layer();paint=layer();rig=makeActors(source,images);
    echoes=Array.from({length:5},()=>({image:layer(),time:-1}));
  }
  function reset(){
    if(last<0)return;
    for(const e of echoes)e.time=-1;
    last=-1;slot=0;
  }
  function spectrum(g,hue,face){
    const grad=g.createLinearGradient(ox-42*face,oy-153,ox+27*face,oy+12);
    for(let i=0;i<=9;i++)grad.addColorStop(i/9,color(hue+45*i));
    return grad;
  }
  function paintPose(s,head,hue){
    ink.save();ink.clearRect(0,0,w,h);
    ink.drawImage(source.canvas,0,0,w,h);
    ink.globalCompositeOperation='source-in';
    ink.fillStyle=spectrum(ink,hue+70,s.face);ink.fillRect(0,0,w,h);ink.restore();

    // Preserve the original brushwork and shadows under the color sweep.
    paint.save();paint.clearRect(0,0,w,h);
    paint.drawImage(source.canvas,0,0,w,h);
    paint.globalCompositeOperation='color';
    paint.fillStyle=spectrum(paint,hue,s.face);paint.fillRect(0,0,w,h);
    paint.globalCompositeOperation='screen';paint.globalAlpha=.34;
    paint.fillRect(0,0,w,h);
    paint.globalAlpha=1;paint.globalCompositeOperation='destination-in';
    paint.drawImage(source.canvas,0,0,w,h);
    // The protected area moves with the chin joint, even through a skid.
    const face=head.child(3,-23);
    const x=ox+face.x*s.face*.783,y=oy+face.y*.783;
    const mask=paint.createRadialGradient(x,y,11,x,y,28);
    mask.addColorStop(0,'#fff');mask.addColorStop(.37,'#ffffffef');mask.addColorStop(1,'#fff0');
    paint.globalCompositeOperation='destination-out';paint.fillStyle=mask;
    paint.fillRect(x-29,y-29,58,58);paint.restore();
  }
  function echo(s,fade,hue){
    if(last>=0&&s.t<last)reset();
    for(const e of echoes){
      const age=s.t-e.time;
      if(e.time<0||age>.59||age<0)continue;
      const dist=hypot(e.x-s.x,e.y-s.y);
      if(dist<16||dist>355)continue;
      c.save();c.globalAlpha*=fade*.68*(1-smooth(age/.59))*smooth(dist/72);
      c.drawImage(e.image.canvas,e.x-ox,e.y-oy,w,h);c.restore();
    }
    if(s.t-last<.106||hypot(s.vx,s.vy)<165)return;
    const e=echoes[slot],g=e.image;
    e.x=s.x;e.y=s.y;e.time=last=s.t;slot=(slot+1)%echoes.length;
    g.save();g.clearRect(0,0,w,h);g.drawImage(source.canvas,0,0,w,h);
    g.globalCompositeOperation='source-atop';g.fillStyle=color(hue+132,66,.94);
    g.fillRect(0,0,w,h);g.restore();
  }
  // Each primary unfurls about the shoulder. The wind folds the leading
  // fan inward during a run, leaving the path ahead of the wand clear.
  function wing(side,drive,beat,hue,open){
    const leading=side*drive;
    c.save();
    c.scale(side*open*(1-.46*leading),open);
    c.rotate(-.13+.12*beat-.14*leading-.18*max(0,-leading));
    for(let i=5;i>=0;i--){
      const a=i/5,shade=hue+136*a+(side<0?0:61);
      const length=(132-66*a**1.45)*(1-.14*leading);
      const bend=13+8*a+6*beat;
      c.save();c.rotate(-.73+1.04*a+.065*beat*(1-a));
      c.scale(length/125,1);
      const gradient=c.createLinearGradient(3,0,118,0);
      gradient.addColorStop(0,color(shade+90,42,.21));
      gradient.addColorStop(.4,color(shade+44,48,.78));
      gradient.addColorStop(.82,color(shade,61,.94));
      gradient.addColorStop(1,color(shade,86));
      c.beginPath();c.moveTo(0,3);
      c.bezierCurveTo(24,-29,72,-10,126,-bend);
      c.quadraticCurveTo(115,1,96,4);
      c.lineTo(101,4);c.quadraticCurveTo(85,13,67,12);
      c.lineTo(73,14);c.quadraticCurveTo(25,19,0,3);
      c.fillStyle=gradient;c.fill();c.strokeStyle=color(shade,83,.95);c.lineWidth=1.3;c.stroke();
      c.beginPath();c.moveTo(2,3);c.bezierCurveTo(48,-8,76,5,125,-bend);
      c.strokeStyle=color(shade,92,.91);c.lineWidth=1.6;c.stroke();
      c.beginPath();c.moveTo(53,-1);c.quadraticCurveTo(73,-10,88,-9);
      c.quadraticCurveTo(71,-4,53,-1);c.fillStyle=color(shade+70,85,.75);c.fill();
      c.beginPath();c.moveTo(40,3);c.quadraticCurveTo(67,11,87,4);
      c.quadraticCurveTo(70,11,40,3);c.fillStyle='#fff9';c.fill();
      c.restore();
    }
    c.restore();
  }
  function draw(s){
    if(!source)init();
    const reduced=motion.matches,age=13-s.thunder;
    const fade=smooth((age+.05)/.24)*smooth(s.thunder/.8);
    const hue=178+age*(reduced?22:146);
    const beat=reduced?0:sin(age*7.5-.65);
    const open=.52+.48*fade+(reduced?0:.15*sin(age*5)*max(0,1-age));
    source.clearRect(0,0,w,h);
    const {head,neck}=rig.hero({...s,x:ox,y:oy});
    paintPose(s,head,hue);
    if(!reduced)echo(s,fade,hue);
    c.save();c.globalAlpha*=fade;
    c.translate(s.x+(neck.x-8)*s.face*.783,s.y+neck.y*.783+9);
    const drive=s.vx/Math.max(505,abs(s.vx));
    const corona=c.createRadialGradient(0,0,6,0,0,107);
    corona.addColorStop(0,color(hue,77,.85));corona.addColorStop(.62,color(hue+50,58,.37));
    corona.addColorStop(1,color(hue+110,50,0));c.fillStyle=corona;c.fillRect(-108,-108,216,216);
    for(const side of [-1,1])wing(side,drive,beat,hue,open);
    c.restore();

    c.save();c.translate(s.x-ox,s.y-oy);
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*fade*.87;
    for(const [x,y] of [[-2.4,0],[2.4,0],[0,-2.4],[0,2.4]])c.drawImage(ink.canvas,x,y,w,h);
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.57;
    c.drawImage(ink.canvas,-.9,-.8,w,h);c.drawImage(ink.canvas,.9,.8,w,h);c.restore();
    c.globalAlpha=alpha;c.drawImage(source.canvas,0,0,w,h);
    c.globalAlpha=alpha*fade*.97;c.drawImage(paint.canvas,0,0,w,h);
    c.restore();
  }
  return {draw,reset};
};
