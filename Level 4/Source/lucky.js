// Lucky faces right in the atlas. The same travelling bend drives the spine,
// shoulders and tail. Links keep their length when the coils tighten.
function drawLucky(c,art,x,y,w,face,t,speech=0,dialogue=false){
 const scale=w/880, phase=t*2.62;
 const hx=334+10*Math.cos(t*2.1),hy=-48+20*Math.sin(t*2.1)-5*speech;
 const links=[],n=w>300?90:45,len=674/n;
 let px=hx-68,py=hy+35;
 for(let i=0;i<n;i++){
   const u=i/n,trail=Math.max(0,(u-.78)/.22);
   const a=.63*Math.exp(-u*10)+(.99-.52*Math.exp(-u*7)-.42*trail*trail)*Math.sin(12.45*u-phase);
   links.push({x:px,y:py,a,h:59-46*u*u});
   px-=len*Math.cos(a);py+=len*Math.sin(a);
 }
 c.save();c.translate(x,y);c.scale(face*scale,scale);
 function paw(u,far){
   const j=links[Math.floor(u*n)],size=(u>.5?.17:.215)*(far?.88:1);
   c.save();c.translate(j.x,j.y+j.h*.17);c.rotate(-j.a*.52+(far?-.45:.19)+.24*Math.sin(phase-10*u));
   c.scale(size,size);c.drawImage(art,1075,108,367,347,-267,-121,367,347);c.restore();
 }
 paw(.09,true);paw(.64,true);
 // Carry the spine right into the plume. Match the width and tangent at
 // the thick part of its painted root, with the last scales overlapping it.
 c.save();c.translate(px,py);c.rotate(-links[n-1].a+.08);
 c.scale(.25,.25);c.drawImage(art,9,689,590,334,-551,-234,590,334);c.restore();
 for(let i=n-1;i>=0;i--){
   const {x,y,a,h}=links[i];
   c.save();c.translate(x,y);c.rotate(-a);
   // Bleed the texture across adjacent joints so bends stay seamless.
   const tex=1440/n;
   c.drawImage(art,48+(n-i-1)*tex-5,536,tex+10,131,-len-2.2,-h*.5,len+4.4,h);
   c.restore();
 }
 paw(.17,false);paw(.72,false);
 c.translate(hx,hy);c.rotate((dialogue?.31:.13)+.065*Math.sin(phase-.7)+.037*speech);
 c.scale(.39,.39);c.translate(-787,-262);
 if(dialogue){
   // Hinge the painted lower jaw behind the muzzle. Leave the whisker,
   // upper lip and pearl attached to the skull.
   c.save();c.translate(796,324);c.rotate(-.54*(1-speech));c.translate(-796,-324);
   c.beginPath();c.moveTo(780,322);c.lineTo(910,322);c.lineTo(910,425);
   c.lineTo(791,425);c.lineTo(791,375);c.closePath();c.clip();
   c.drawImage(art,755,320,160,110,755,320,160,110);c.restore();
   c.beginPath();c.moveTo(55,0);c.lineTo(975,0);c.lineTo(975,350);
   c.lineTo(909,327);c.quadraticCurveTo(861,346,815,319);
   c.quadraticCurveTo(823,353,842,364);c.quadraticCurveTo(834,382,782,388);c.lineTo(779,520);c.lineTo(55,520);c.closePath();c.clip();
 }
 c.drawImage(art,55,0,920,520,55,0,920,520);
 c.restore();
}
