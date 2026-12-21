// Local pivots are in guardian-rig.png pixels. The root is the gameplay
// position, so moving an arm, ear or wing never changes the collision shape.
function guardianRig(c,sheet){
 const {sin,cos,PI,abs,max,min,atan2,acos,hypot}=Math;
 const parts={
   shell:[25,23,391,369],claw:[499,29,258,370],thigh:[850,89,253,216],shin:[1047,116,160,236],
   imp:[16,449,398,351],fist:[508,537,232,165],plume:[856,422,364,388],
   bat:[54,837,321,397],wing:[427,874,400,327],fold:[922,878,267,355]
 };
 function piece(id,x,y,px,py,k,angle=0,mirror=1){
   const box=parts[id];
   c.save();c.translate(x,y);c.rotate(angle);c.scale(k*mirror,k);
   c.drawImage(sheet,...box,box[0]-px,box[1]-py,box[2],box[3]);
   c.restore();
 }
 // A two-link leg solves to a world-space foot. Alternate tripod groups
 // plant for half a stride and lift on the return, even when backing up.
 function leg(x,y,fx,fy){
   const dx=fx-x,dy=fy-y,d=min(65.8,hypot(dx,dy));
   const a=atan2(dy,dx)-acos(d/66);
   const kx=x+33*cos(a),ky=y+33*sin(a);
   piece('thigh',x,y,885,271,33/223,a+.514);
   piece('shin',kx,ky,1081,163,33/204,atan2(fy-ky,fx-kx)-1.038);
 }
 function claw(snap){
   // Part the two painted jaws about the wrist, with a shared overlap.
   c.save();c.scale(-.155,.155);c.translate(-595,-345);
   for(const outer of [false,true]){
     c.save();c.translate(570,253);c.rotate((outer?1:-1)*(.1-.22*snap));c.translate(-570,-253);
     c.beginPath();c.moveTo(490,406);c.lineTo(490,outer?246:255);
     c.lineTo(571,outer?246:255);c.lineTo(627,154);c.lineTo(759,43);
     if(outer){c.lineTo(759,407)}
     else{c.lineTo(759,20);c.lineTo(490,20);c.lineTo(490,406)}
     c.closePath();c.clip();
     c.drawImage(sheet,...parts.claw,...parts.claw);
     c.restore();
   }
   c.restore();
 }
 function crab(o,s,t,fast,recoil){
   const travel=(o.x-o.cx)*PI/24,weight=abs(cos(o.phase));
   const bodyY=3+3*weight*sin(travel*2)-recoil*6;
   const tilt=.06*sin(travel)+.07*cos(o.phase);
   const scale=1+fast*.1;
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     for(let i=2;i>=0;i--){
       const a=travel+(d===1?PI:0)+i*PI,hip=24+6*i;
       leg(hip,16+bodyY,44+i*12-d*9*sin(a),57-11*max(0,-cos(a)));
     }
     c.restore();
   }
   piece('shell',0,bodyY,224,216,.254*scale,tilt);
   for(const d of [-1,1]){
     const front=d*(s.x-o.x)>0;
     const beat=(t*(fast?.99:.66)+(front?0:.47))%1;
     const snap=Math.exp(-(((beat-.65)/.075)**2));
     const lift=max(0,sin(PI*(beat-.21)/.59))**2;
     c.save();c.scale(d*scale,scale);
     c.translate(31+snap*8,24+bodyY-lift*16);
     c.rotate(.58+.15*lift-.6*snap-.47*recoil);claw(snap);c.restore();
   }
 }
 function imp(o,s,t,fast,recoil){
   const flick=.13*sin(t*9)+.09*sin(15*t+.4),lean=.19*cos(o.phase);
   const puff=1+.15*fast+.035*sin(7*t);
   c.save();c.translate(0,7+recoil*7);c.rotate(lean*.54);c.scale(puff,puff);
   for(const d of [-1,1]){
     piece('plume',20*d,8,1030,760,.136+.016*sin(12*t+d),d*.5+flick-lean,d);
   }
   piece('plume',0,-6,1031,758,.201+.015*sin(11*t)+.042*fast,flick-lean);
   piece('imp',0,1,216,621,.224,-.07*cos(t*5));
   for(const d of [-1,1]){
     const phase=t*5.5+d*PI/2,thrust=max(0,sin(phase))**6;
     c.save();c.scale(d,1);c.translate(24+thrust*9,22+5*cos(phase)-9*recoil);
     piece('fist',0,0,536,645,.145+.021*thrust,-.36-.27*sin(phase)-.52*recoil);c.restore();
   }
   c.restore();
   for(let i=0;i<10;i++){
     const f=(i*.618+t*(.73+(i%3)*.21))%1;
     c.save();c.globalAlpha*=sin(PI*f);
     c.translate(41*sin(i*19+f)-cos(o.phase)*f*32,-12-89*f);c.rotate(f+i);
     c.fillStyle=i%2?'#ffe984':'#ff6820';
     c.beginPath();c.ellipse(0,0,1.2,2.7,0,0,2*PI);c.fill();c.restore();
   }
 }
 function bat(o,s,t,fast,recoil){
   const beat=o.phase*6,bank=cos(o.phase),stroke=sin(beat);
   const folded=min(1,max(0,(cos(beat)-.51)/.27));
   c.save();c.translate(0,3.5*cos(beat));c.rotate(bank*.16+recoil*.25);
   for(const d of [-1,1]){
     c.save();c.scale(d,1);c.translate(19,5);
     const swing=-.18+stroke*.62+d*bank*.09;
     // The membrane partially folds on the recovery stroke.
     if(folded<1){
       c.save();c.globalAlpha*=1-folded;
       piece('wing',0,0,455,1009,.198+.02*fast,swing-.24*folded);c.restore();
     }
     if(folded>0){
       c.save();c.globalAlpha*=folded;
       piece('fold',0,0,951,915,.194+.02*fast,swing-.73);c.restore();
     }
     c.restore();
   }
   piece('bat',0,0,211,1040,.232+.01*fast,-bank*.09);
   c.restore();
 }
 return (o,s)=>{
   const t=s.t,fast=o.boost>t?min(1,(o.boost-t)*4):0;
   const gone=o.gone==null?0:min(1,(t-o.gone)/.59);
   if(gone===1)return;
   const recoil=o.block==null?0:max(0,1-(t-o.block)/.41);
   c.save();c.translate(o.x+Math.sign(o.x-s.x)*recoil*sin(recoil*PI)*16,o.y-68*gone);
   c.globalAlpha*=1-gone;c.rotate(.31*gone);c.scale(1-gone,1-gone);
   if(o.kind==='crab')crab(o,s,t,fast,recoil);
   else if(o.kind==='imp')imp(o,s,t,fast,recoil);
   else bat(o,s,t,fast,recoil);
   c.restore();
 };
}
