// Tidebell and Moon Gate share a shoreline at y=1810. Only Splash can
// ride a wave. The gaps are on the map but never become checkpoints.
const coastRoute=(()=>{
 const west=-11500,shore=1810;
 const islands=[[west,1300,'timber'],[-8100,680,'grass'],[-5400,740,'stone'],[-2600,750,'timber']];
 const zones=[{name:'Tidebell Bay',sky:'bay'},{name:'Open Sea',sky:'sea'},{name:'Jade Straits',sky:'straits'}];
 const zone=x=>x< -9350?zones[0]:x< -5700?zones[1]:x<0?zones[2]:null;
 const sat=v=>Math.min(1,Math.max(0,v));
 function layout(room,land){
   const i=room.platforms.length;
   for(const [x,w,kind] of islands)land(x,shore,w,kind);
   islands.forEach(([x,w],j)=>{
     const a=x+w,b=islands[j+1]?.[0]??0;
     land(a,shore,b-a,'wave');
     for(let k=0;k<5;k++)room.stars.push({x:a+210+k*164,y:shore-62});
     for(let k=0;k<5;k++)room.stars.push({x:b-890+k*145,y:shore-86-164*Math.sin(k*Math.PI/4)});
   });
   return room.platforms[i];
 }

 // Register the bay lighthouse, the sea horizon and the straits to one
 // scroll coordinate. Only narrow strips at the painting edges overlap.
 let strip;
 const harborX=4570,harborEnd=2000;
 function landscape(images){
   const plate=document.createElement('canvas');plate.width=harborX+1570;plate.height=720;
   const out=plate.getContext('2d');
   const layer=document.createElement('canvas');layer.width=2320;layer.height=720;
   const brush=layer.getContext('2d');
   function add(name,x,y,w,fade,trim=0){
     const img=images[name+'.png'];
     brush.clearRect(0,0,layer.width,720);
     brush.drawImage(img,0,y,w,w*img.height/img.width);
     if(fade){
       const g=brush.createLinearGradient(trim,0,trim+fade,0);
       g.addColorStop(0,'#0000');g.addColorStop(1,'#000');
       brush.globalCompositeOperation='destination-in';brush.fillStyle=g;brush.fillRect(0,0,layer.width,720);
       brush.globalCompositeOperation='source-over';
     }
     out.drawImage(layer,x,0);
   }
   add('bay',0,-4,1620,0);
   add('sea',1180,-36,2210,112,322);
   add('straits',3110,-192,2300,278);
   add('harbor',harborX,-106,1570,265);
   plate.addEventListener('contextrestored',()=>{strip=null},{once:true});
   return plate;
 }
 function vessel(c,img,owl,x,y,w,t){
   if(x< -w||x>1280+w)return;
   const h=w*2/3;
   c.save();c.translate(x,y+Math.sin(t*2.6)*3);
   const opacity=c.globalAlpha;
   c.globalAlpha*=.94;
   c.fillStyle='#22456760';c.beginPath();c.ellipse(0,0,w*.44,w*.047,0,0,Math.PI*2);c.fill();
   c.save();c.rotate(Math.sin(t*1.54)*.035);
   c.drawImage(img,owl?0:1086,0,1086,724,-w/2,-h*.955,w,h);c.restore();
   for(let i=0;i<13;i++){
     const f=(i/13+t*.44)%1;
     c.globalAlpha=.7*(1-f)*opacity;
     c.fillStyle=i%2?'#fff7cb':'#c3ffff';c.beginPath();
     c.ellipse(w*(.36-f*1.29),Math.sin(i*33)*(4+f*5),w*.09,1.5,0,0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 function panorama(c,images,s){
   // Continue across the overlap until the entire viewport is past the
   // last straits pixels and the boat has sailed out of view.
   const {camX,t}=s,offset=harborX+camX*(camX<0?harborX/(-west):290/harborEnd);
   strip??=landscape(images);
   c.drawImage(strip,offset,0,1280,720,0,0,1280,720);
   // The same sail leads the player toward the bridge, shrinking with distance.
   const boats=images['boats.png'];
   const lead=990+Math.sin(t*.51)*114;
   const distance=sat((offset-3030)/1000);
   const x=Math.max(1620-offset,lead);
   // Slip behind the last headland before the near bank fills the frame.
   for(const [base,y,w,phase] of [[2470,405,87,1],[3580,416,100,4],[4540,455,183,6]]){
     const boatX=base-offset+110*Math.sin(.28*t+phase);
     // Smaller craft pass behind the purple sail.
     vessel(c,boats,false,boatX,y,w,t+phase);
   }
   c.save();c.globalAlpha=1-sat((offset-3510)/350);
   if(offset<3860)vessel(c,boats,true,x,465-8*distance,209-135*distance,t);
   c.restore();
   drawGulls(c,t,offset*1.22,1-sat((offset-2750)/1150));
   if(camX<0){
     c.save();c.translate(-camX,-s.camY);surface(c,s,images['sea.png']);c.restore();
   }
 }
 // Keep a little water in world space after the rider leaves. Points on
 // the wake keep their own age and direction, even on an abrupt reversal.
 function advanceWave(s){
   const w=s.wake;
   if(s.surf){
     w.x=s.x;w.y=s.y;w.speed=sat(Math.abs(s.vx)/795);
     if(Math.abs(s.vx)>60)w.dir=Math.sign(s.vx);
     if(!w.trail.length||s.t-w.trail.at(-1).t>=.026)
       w.trail.push({t:s.t,x:s.x,y:s.y,dir:w.dir});
   }else w.end??=s.t;
   while(w.trail.length&&s.t-w.trail[0].t>.52)w.trail.shift();
   if(w.end!=null&&s.t-w.end>.54)s.wake=null;
 }
 function breaker(c,art,w,t){
   const age=t-w.start,ease=v=>sat(v)**2*(3-2*sat(v));
   const grow=ease(age/.23),breakup=w.end==null?0:ease((t-w.end)/.34);
   const strength=grow*(1-breakup),beat=t*7;
   // The oldest bubbles fall away from the track of the boots.
   c.save();
   for(const p of w.trail){
     const f=(t-p.t)/.52;
     // The clock keeps running during a fall while trail cleanup is paused.
     if(f>=1)continue;
     for(let j=0;j<4;j++){
       const phase=p.t*42+j*19;
       const x=p.x-p.dir*(9+j*7+f*(52+35*Math.cos(phase)));
       const y=p.y+7+8*j-f*64*Math.sin(phase)+f*f*73;
       c.globalAlpha=(1-f)*grow*.77;
       c.fillStyle=j%2?'#cffaff':'#57dbfe';c.beginPath();
       c.ellipse(x,y,3+12*(1-f),1+4*(1-f),.25*p.dir*Math.sin(phase),0,Math.PI*2);c.fill();
     }
   }
   if(!strength){c.restore();return}
   c.translate(w.x,w.y+13*breakup);c.scale(w.dir*(.74+.26*w.speed),1);
   const rise=(.18+.82*strength)*(1+.15*Math.sin(beat));
   const lip=58+46*grow+17*Math.sin(beat-.9)+breakup*44;
   const roll=15+11*Math.sin(beat+.9),crest=-44*rise;
   const tail=-44-231*ease(age/.32);
   // A rolling lip folds back over a hollow. Its path bounds the paint,
   // with travelling swells and two faster foam streams over the surface.
   const edge=new Path2D();
   edge.moveTo(tail,26);
   for(let i=1;i<=30;i++){
     const f=i/30,x=tail*(1-f);
     edge.lineTo(x,26*(1-f)+(7*Math.sin(x*.052+beat)+4*Math.cos(x*.081+beat*1.4))*Math.sin(f*Math.PI)*strength);
   }
   edge.bezierCurveTo(42,-2,lip-49,crest-10,lip-15,crest);
   edge.bezierCurveTo(lip+25,crest+4,lip+roll,crest+35,lip+1,crest+32);
   const body=new Path2D(edge);
   body.bezierCurveTo(lip+13,crest+7,lip-41,crest+18,lip-14,19);
   body.bezierCurveTo(lip+6,33,lip+35,33,lip+5,40);
   body.quadraticCurveTo(-96,75,tail,26);body.closePath();
   const water=c.createLinearGradient(0,crest,0,60);
   for(const [u,color] of [[0,'#b6fff7'],[.36,'#21cedb'],[.75,'#0278c2'],[1,'#1aaacb00']])water.addColorStop(u,color);
   c.globalAlpha=strength*.89;c.fillStyle=water;c.fill(body);
   c.save();c.clip(body);c.globalAlpha=strength*.88;
   c.drawImage(art,-282+9*Math.sin(beat),-53+4*Math.cos(beat),414,138);
   c.globalCompositeOperation='screen';
   for(let j=0;j<12;j++){
     const f=(t*1.5+j/12)%1;
     c.globalAlpha=strength*.64*Math.sin(f*Math.PI);
     c.strokeStyle=j%2?'#6dfbff':'#92edff';c.lineWidth=1+j%3;
     c.beginPath();c.moveTo(lip-80-f*140,60);
     c.quadraticCurveTo(lip-65-f*82,29,lip-29-f*106,crest+46*f);c.stroke();
   }
   c.restore();
   c.lineCap='round';c.lineJoin='round';
   for(const [width,color,alpha] of [[14,'#77f3ff',.34],[6,'#dbffff',.88],[3,'#fff6dd',1]]){
     c.globalAlpha=strength*alpha;c.lineWidth=width;c.strokeStyle=color;
     c.setLineDash(width===14?[]:[width*2,width*.7,width*.6,width*.32]);
     c.lineDashOffset=-t*width*21;c.stroke(edge);
   }
   for(let i=0;i<40;i++){
     const f=(age*(1.8+.16*(i%6))+i*.618)%1;
     const x=lip-18+f*(20+i%9*8);
     const y=crest+6+f*(f-1)*(60+i*47%116)+f*f*65;
     const r=(1.1+i%5*.64)*(1-f*.7);
     c.globalAlpha=strength*(1-f);c.fillStyle=i%3?'#fcffef':'#85e9ff';
     c.beginPath();c.ellipse(x,y,r*1.3,r,2*f-.9,0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 function waves(c,images,s,{ring,see,tag}){
   const {t}=s;
   for(const [x,w] of islands){
     if(see(x+w-160)){
       ring(x+w-160,shore,t,'#68f6ff');
       tag(x+w-160,shore-95,'Surf','#92fcff');
     }
   }
   if(s.wake&&s.wake.x!=null)breaker(c,images['surf.png'],s.wake,t);
 }
 function surface(c,s,sea){
   const {t,camX}=s;
   // Crest and glints travel independently of the painted water below.
   const left=camX-40,right=camX+1320;
   const wave=x=>shore+6*Math.sin(x*.023-t*3)+3*Math.cos(x*.05+t*4);
   c.save();
   // Let the surf run under the islands. Taper below the piers at both ends.
   c.globalAlpha=sat((camX-west)/460)*sat(-camX/375);
   const g=c.createLinearGradient(0,shore,0,shore+315);
   g.addColorStop(0,'#5de4e94d');g.addColorStop(.18,'#038cbf42');g.addColorStop(1,'#15387bcb');
   c.fillStyle=g;c.strokeStyle='#d5fff89e';c.lineWidth=1.7;
   c.beginPath();c.moveTo(left,wave(left));
   for(let x=left+5;x<=right;x+=5)c.lineTo(x,wave(x));
   c.stroke();c.lineTo(right,shore+480);c.lineTo(left,shore+480);c.clip();
   const pan=96*Math.sin(camX*.0017-t*.42);
   c.drawImage(sea,0,sea.height*.6,sea.width,sea.height*.4,
      camX-150+pan,shore-16+4*Math.sin(t*2),1580,268);
   c.fill();
   const alpha=c.globalAlpha;
   for(let j=0;j<92;j++){
     const x=left+((j*573+t*(22+j%6*5)-left)%1360+1360)%1360;
     const y=wave(x)+5+(j*67)%215;
     c.globalAlpha=alpha*(.26+.21*Math.sin(j+t*3));
     c.fillStyle=j%4?'#baffff':'#ffea9a';c.beginPath();
     c.ellipse(x,y,8+j%16,1.5,.03*Math.sin(j+t),0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 return {west,harborEnd,layout,zone,panorama,advanceWave,waves};
})();
if(typeof module!=='undefined')module.exports=coastRoute;
