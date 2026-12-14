// World-space scenery and actors. UI, input, and simulation live separately.
// A small flock on its own depth plane. Wings flex on the downstroke,
// then lock into a shallow V for stretches of gliding.
function drawGulls(c,t,scroll,opacity=1){
 if(opacity<=0)return;
 c.save();
 c.globalAlpha*=opacity;
 for(const [i,dx,dy,size] of [[0,0,0,1],[1,-78,24,.76],[2,-137,-12,.64],[3,310,56,.5],[4,390,65,.4]]){
   const clock=t+i*.73;
   const x=((580+dx+t*77-scroll)%1740+1740)%1740-210;
   const y=170+dy+23*Math.sin(t*.79+i*.43)+10*Math.cos(x*.012);
   const flap=Math.sin(clock*8.8)*Math.max(0,Math.sin(clock*1.82))+.28;
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(.13*Math.cos(clock));
   for(const side of [-1,1]){
     c.save();c.scale(side,1);
     const mid=-6-flap*6,tip=-3-17*flap;
     c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(8,mid-3,15,mid);
     c.quadraticCurveTo(24,mid+1,33,tip);c.quadraticCurveTo(26,tip+6,15,mid+5);
     c.quadraticCurveTo(10,mid+4,1,3);c.closePath();
     const g=c.createLinearGradient(0,0,32,0);
     g.addColorStop(0,'#ffffed');g.addColorStop(.64,'#fffbef');g.addColorStop(.83,'#8e98bd');g.addColorStop(1,'#3d3859');
     c.fillStyle=g;c.fill();c.strokeStyle='#543c6a88';c.lineWidth=.8;c.stroke();c.restore();
   }
   c.fillStyle='#ffefda';c.beginPath();c.ellipse(1,1,7,3,-.16,0,Math.PI*2);c.fill();
   c.fillStyle='#faac44';c.beginPath();c.moveTo(7,-2);c.lineTo(12,0);c.lineTo(7,1);c.fill();c.restore();
 }
 c.restore();
}
function makePainter(c,images){
 const {sin,cos,PI,min,max}=Math, tau=PI*2;
 const actors=makeActors(c,images),relics=makeRelics(c,images);
 const support=makePiers(c,images);
 const watcher=makeWatcher(c,images);
 const ledge=makeLedges(c,images,'winter'),low=makeLedges(c,images,'vale');
 const img=name=>images[name+'.png'];
 const star=new Path2D('M0 -16L4 -6L16 -5L7 3L10 15L0 9L-10 15L-7 3L-16 -5L-4 -6Z');
 const spark=new Path2D('M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1');
 const smooth=q=>q<=0?0:q>=1?1:q*q*(3-2*q);
 function glow(x,y,r,color,alpha=.7){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
 }
 function twinkle(x,y,r,color='#fffbc4'){
   c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;c.fill(spark);c.restore();
 }
 function sprite(name,rect,x,y,w,angle=0,ay=1){
   const h=w*rect[3]/rect[2];
   c.save();c.translate(x,y);c.rotate(angle);c.drawImage(img(name),...rect,-w/2,-h*ay,w,h);c.restore();
 }
 function tag(x,y,label,accent='#ffedbb'){
   c.save();c.translate(x,y);c.font='bold 19px Segoe UI';c.textAlign='center';
   const w=c.measureText(label).width+32;
   c.fillStyle='#15112de6';c.strokeStyle='#ffe096ac';c.lineWidth=1.5;c.beginPath();c.roundRect(-w/2,-18,w,36,17);c.fill();c.stroke();
   c.fillStyle=accent;c.fillText(label,0,6);c.restore();
 }
 function token(x,y,gem,t){
   c.save();c.translate(x,y+6*sin(t*3+x));c.rotate(.09*sin(t*4+x));
   glow(0,0,gem?57:38,gem?'#f061ff':'#ffd334',.98);
   c.lineJoin='round';
   if(!gem){
     c.fillStyle='#ffcb37';c.strokeStyle='#ad5927';c.lineWidth=5;c.stroke(star);c.fill(star);
     c.strokeStyle='#fff3a1';c.lineWidth=2;c.stroke(star);twinkle(-3,-3,6,'white');
   }else{
     const cuts=[[-24,-9],[-12,-23],[12,-23],[24,-9],[0,27],[-24,-9]];
     c.strokeStyle='#ffe69a';c.lineWidth=4;
     c.beginPath();for(const pt of cuts)c.lineTo(...pt);c.stroke();
     for(let i=0;i<5;i++){
       c.fillStyle=['#ffd8fc','#fff7ff','#ff8ce3','#9324ae','#ee4bcb'][i];c.beginPath();c.moveTo(0,-5);
       c.lineTo(...cuts[i]);c.lineTo(...cuts[i+1]);c.fill();
     }
     twinkle(10,-16,13+4*sin(t*3),'white');
   }
   c.restore();
 }


 function bubble(x,y,r,opacity){
   c.save();c.globalAlpha=opacity;
   const g=c.createRadialGradient(x-r*.15,y-r*.1,0,x,y,r);
   g.addColorStop(0,'#9deaff00');g.addColorStop(.73,'#de9dfc29');g.addColorStop(.93,'#fbabf399');g.addColorStop(1,'#8fefffe0');
   c.fillStyle=g;c.strokeStyle='#ffefff';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.stroke();
   c.lineWidth=5;c.beginPath();c.arc(x,y,r*.86,3.8,4.44);c.stroke();c.restore();
 }

 const prism=makePrism(c,images);
 function scenery(s){
   const {camX,camY,t}=s;
   const sections=[['springs',s.room.left,4300],['rapids',4300,14000],['pacific',14000,s.room.width]];
   for(const [sky,start,end] of sections){
     if(camX+1280<start||camX>end)continue;
     const pic=img(sky),w=1740,h=w*pic.height/pic.width;
     const scroll=min(1,max(0,(camX-start)/(end-start-1280)));
     c.save();c.beginPath();c.rect(start-camX,0,end-start,720);c.clip();
     c.drawImage(pic,-scroll*(w-1280),-min(h-720,max(0,39+camY*.26)),w,h);
     c.restore();
   }
   const shade=c.createLinearGradient(0,0,0,720);
   shade.addColorStop(0,'#0916434d');shade.addColorStop(.29,'#0c245307');shade.addColorStop(1,'#0916429e');
   c.fillStyle=shade;c.fillRect(0,0,1280,720);
   if(camX>12720)drawGulls(c,t,camX*.36,Math.min(1,(camX-12720)/900));
   // Both panoramas meet behind a pillar of the aqueduct.
   for(const x of [4300,14000])if(Math.abs(x-camX-640)<850){
     c.save();c.translate(x-camX,-194-camY*.22);
     c.drawImage(img('piers'),x===4300?836:0,0,418,1240,-195,0,390,1157);
     c.restore();
   }
   for(let j=0;j<57;j++){
     const x=((278*j-camX*.41+t*19)%1400+1400)%1400-50;
     const y=20+(j*473)%690+13*sin(j+t*1.7);
     c.globalAlpha=.46+.28*sin(j+t*3);twinkle(x,y,2+j%5,j%2?'#f1ffff':'#fff6af');
   }
   c.globalAlpha=1;
 }
 function ripples(o,t){
   c.save();c.translate(o.x+56,o.y+40);
   const q=c.createLinearGradient(0,0,0,110);
   q.addColorStop(0,'#88ffff');q.addColorStop(.1,'#40c9ffbc');q.addColorStop(1,'#124ab900');
   c.fillStyle=q;c.beginPath();c.moveTo(0,100);
   for(let x=0;x<=o.w;x+=4)c.lineTo(x,4*sin(x*.053-4*t)+3*sin(x*.114-7*t));
   c.lineTo(o.w,100);c.fill();
   for(let j=0;j<90;j++){
     const x=(j*167+t*136)%o.w,y=2+j%7*6+4*sin(t*4+j);
     c.fillStyle=j%3?'#eaffffbf':'#88f6ff7a';c.fillRect(x,y,4+j%24,2.1);
   }
   c.restore();
   glow(o.x,o.y-25,85,'#5ffaff');tag(o.x,o.y-63,'❄','#98fdff');
 }
 function ring(x,y,t,tint='#ff92cf'){
   c.save();c.translate(x,y-4);c.lineWidth=4;c.strokeStyle=tint;
   c.fillStyle='#75296390';c.beginPath();c.ellipse(0,0,79,14,0,0,tau);c.fill();c.stroke();
   c.strokeStyle='#fff1a6';c.beginPath();c.ellipse(0,0,49+5*sin(t*4),9,0,0,tau);c.stroke();c.restore();
 }
 function below(run,dialogue){
   const {s}=run,{camX,camY,t}=s;
   const pic=img('belfry'),w=1800,h=w*pic.height/pic.width;
   const scroll=max(0,min(1,(camX-18200)/3760));
   c.drawImage(pic,-scroll*(w-1280),-max(0,min(h-720,(camY-640)*.33)),w,h);
   c.save();c.globalCompositeOperation='screen';
   for(let j=0;j<7;j++){
     const x=(j*327+sin(t*.45+j)*60-camX*.16)%1820+380;
     const g=c.createLinearGradient(x,0,x-410,660);
     g.addColorStop(0,'#70eeff1a');g.addColorStop(1,'#6feaff00');c.fillStyle=g;
     c.beginPath();c.moveTo(x,0);c.lineTo(x+35,0);c.lineTo(x-243,680);c.lineTo(x-442,680);c.fill();
   }
   c.restore();
   for(let i=0;i<58;i++){
     const x=((i*173-camX*.4+14*sin(i+t))%1330+1330)%1330;
     const y=740-((i*137+t*(22+i%37)+camY*.31)%790);
     bubble(x,y,2+i%8,.18+.08*cos(t+i));
   }
   if(dialogue)return;
   c.save();c.translate(-camX,-camY);
   if(camX<19050){
     glow(18880,1010,228,'#adffff');
     tag(18880,1020,'↑   Pier');
   }
   for(const o of s.locks){
     if(o.x<camX-180||o.x>camX+1450)continue;
     const x=o.x,y=o.y||o.base,active=o===run.dive.next();
     if(o.broken){
       for(let j=0;j<14;j++)bubble(x+cos(j*4.2+t)*42,1900-((j*52+t*105)%920),5+j%9,.54);
       continue;
     }
     const tint=o.ice?'#86fbff':o.open?'#ffe080':'#da91ff';
     c.save();c.translate(x,y);
     for(let j=-1;j<=1;j+=2){
       for(let k=0;k<7;k++){
         c.beginPath();c.strokeStyle=tint+'58';c.lineWidth=k===4?6:2;
         for(let d=o.reach;d<1050;d+=12)c.lineTo((18+k*6)*sin(d*.023-t*3+k*.96),j*d);
         c.stroke();
       }
       for(let i=0;i<14;i++){
         const d=(i*73+t*154)%1030+o.reach;
         twinkle(44*sin(d*.02-t*3+i),d*j,4+i%8,tint);
       }
     }
     glow(0,0,197,tint,.56);
     const core=c.createRadialGradient(0,0,1,0,0,o.reach);
     core.addColorStop(0,o.ice?'#abfcff5a':'#261550f8');
     core.addColorStop(.83,o.ice?'#0f305e7a':'#290f4bd6');
     core.addColorStop(1,tint+'88');c.fillStyle=core;c.beginPath();c.arc(0,0,o.reach,0,tau);c.fill();
     for(let j=0;j<11;j++){
       c.save();c.rotate(t*(o.ice?.17:1.4)+tau*j/11);
       c.strokeStyle=tint;c.lineWidth=3.8;c.beginPath();c.arc(0,0,o.reach,.06,.53);c.stroke();
       twinkle(o.reach,0,j%2?6:11,'#fffcdf');c.restore();
     }
     if(o.ice){
       c.lineWidth=9;c.strokeStyle='white';c.beginPath();c.arc(0,0,o.reach+10,-PI/2,tau*o.ice/o.hold-PI/2);c.stroke();
       for(let j=0;j<3;j++){
         const x=35*(j-1)+9*sin(t*5);
         c.beginPath();c.moveTo(x-11,-18);c.lineTo(x+7,0);c.lineTo(x-11,18);
         c.strokeStyle=j===1?'white':'#bbfffe';c.lineWidth=6;c.lineJoin='round';c.stroke();
       }
     }else{
       sprite('thunderplume',[637,647,603,546],0,0,o.reach*1.92,-t*1.6,.5);
       if(o.open){
         glow(0,0,o.reach,'#ffd031',.98);
         sprite('tide-props',[1098,607,393,369],0,1,o.reach*1.08,.09*sin(t*5),.5);
       }
     }
     if(active&&(o.open||o.ice)&&y-camY>o.reach+142&&y-camY<590)
       tag(0,-o.reach-38,o.ice?'Pip  →':'Freeze!',tint);
     c.restore();
   }
   if(!s.cleared&&camX>21500){
     const x=22930,y=1360+12*sin(3*t);
     glow(x,y,190,s.finish?'#59ffe8':'#ce7afd');
     if(!s.finish){
       bubble(x,y,133,.96);
       for(let i=s.shattered;i<3;i++)sprite('thunderplume',[605,104,649,378],x-90+90*i,y+100,80,0,.5);
     }
     c.save();c.translate(x,y-(s.finish?60*sin((t-s.finish)*1.28):0));c.scale(1.48,1.48);
     actors.dragon({dx:0,dy:0,dface:-1,t,type:'water',flap:t*8,joy:s.finish?1:.3,huddle:s.finish?0:.4});c.restore();
   }
   if(s.jet)for(let j=0;j<22;j++)bubble(s.x-s.jetDir*(65+j*9),s.y-66+42*cos(j*7+t*4),3+j%12,.62);
   c.restore();
 }
 function draw(run,dialogue=false){
   const {s}=run,{room:r,t,camX,camY}=s,z=c.canvas.width/1280;
   const see=(x,w=0)=>x+w>camX-190&&x<camX+1470;
   c.setTransform(z,0,0,z,0,0);if(run.background)run.background(c,images,s,twinkle);else if(s.deep)below(run,dialogue);else scenery(s);
   if(dialogue)return;
   c.save();c.translate(-camX,-camY);
   if(!s.deep){
   const pads=r.platforms.filter(p=>p.kind!=='wave'&&run.visible(p)&&see(p.x,p.w));
   run.drawDock?.(c,low);
   for(const p of pads)support(p,r,p.kind==='grass'||p.kind==='snow'?0:p.kind==='timber'?1:2);
   for(const p of pads){
     const {x,y,w,kind,lock}=p;
     if(kind==='ice'&&lock){
       const age=t-r.targets.find(o=>o.key===lock).frozeAt;
       if(age<.48){
         const edge=w*age/.48;
         glow(x+edge,y,81,'#80fdff');c.save();c.beginPath();c.rect(x-60,y-100,edge+60,420);c.clip();
         ledge('ice',x,y,w);c.restore();
       }else ledge('ice',x,y,w);
       for(let i=0;i<20;i++)twinkle(x+(i*57+t*38)%w,y-9,4+3*sin(3*t+i),'#e1ffff');
     }else (kind==='snow'?ledge:low)(kind,x,y,w);
   }
   if(run.decorate){
     run.decorate(c,images,s,{tag,sprite,glow,twinkle,ring,bubble,ripples,see});
   }else{
   const props=[[9,8,489,454],[539,3,461,458],[1031,0,472,451],[9,487,478,516],[541,482,419,518],[1117,464,323,551]];
   for(const [k,x,y,w] of [[1,-1497,820,237],[3,-773,820,94],[0,2610,820,114],[1,3500,820,200],[2,3850,590,102],[4,5000,590,102],[0,6960,770,110],[2,7970,770,129],[4,14210,770,103],[0,15710,660,86],[4,16800,660,110],[5,19350,660,175]]){
     if(see(x))sprite('trail',props[k],x,y+7,w);
   }
   for(const o of r.targets){
     if(!see(o.x,o.w))continue;
     if(o.kind==='ford'){if(o.left)ripples(o,t);continue}
     glow(o.x,o.y,122,o.left?'#fff6a3':'#65ffed');
     sprite('tide-props',[789,3,680,568],o.x,o.y,156,o.left?.06*sin(t*3):.3*sin(t*8)*max(0,1-(t-o.rung)),.5);
     if(o.left){
       ring(o.x,o.y+344,t);
       for(let i=0;i<4;i++)bubble(o.x,o.y+90+i*58,6+3*cos(i+t*4),.86);
     }else tag(o.x,o.y-91,'✓','#a0ffec');
   }
   const ramp=s.ramp;
   if(!s.lit.has('crossed')&&litUp('ice'+ramp.start)){
     const full=ramp.charge>=1||ramp.flying;
     for(let j=0;j<5;j++){
       const x=ramp.start+165+j*153;
       if(!see(x))continue;
       const lit=full||ramp.charge*5>j;
       glow(x,808,lit?82:49,lit?'#5cfdfa':'#547bff',lit?.96:.6);
       c.beginPath();c.moveTo(x-16,784);c.lineTo(x+13,800);c.lineTo(x-16,816);
       c.strokeStyle=lit?'#fff39b':'#bdffff';c.lineWidth=7;c.lineJoin='round';c.stroke();
     }
     if(see(ramp.lip)){
       glow(ramp.lip,786,95,full?'#ffdf58':'#66cdff');
       for(let j=0;j<19;j++){
         const f=(t*1.1+j/19)%1;
         twinkle(ramp.lip-67+f*130,822-94*f*f,4+6*sin(f*PI),full?'#ffef91':'#cbfeff');
       }
     }
     for(let j=1;j<32;j++){
       const f=j/32,x=ramp.lip+f*(ramp.bank-ramp.lip+95);
       if(see(x))bubble(x,746-309*sin(PI*f)**.78,9+3*sin(t*5-j),.88);
     }
     if(ramp.flying||s.skating)for(let j=0;j<18;j++)
       twinkle(s.x-17-j*9,s.y-20-14*sin(j*4+t*8),3+(j%5),full?'#ffef90':'#8cfaff');
   }
   for(const [x,y,d,drop,key] of [[5870,590,1080,180,'ice5160']]){
     if(!litUp(key)||!see(x,d))continue;
     ring(x,y,t);
     for(let i=1;i<=14;i++){
       const f=i/14;
       bubble(x+d*f,y-45-257*(1-max(0,1-f*4)**2)+(drop+232)*max(0,(f-.25)/.75),8+3*cos(t*4-i),.83);
     }
   }
   function litUp(key){return s.lit.has(key)}
   }
   for(const a of r.stars)if(!a.got&&run.visible(a)&&see(a.x))token(a.x,a.y,false,t);
   for(const a of r.secrets)if(!a.got&&see(a.x))token(a.x,a.y,true,t);
   if(s.plume&&!s.thunder&&see(s.plume.x)){
     const {x,y}=s.plume;
     glow(x,y,122,'#ffe679');sprite('thunderplume',[48,0,555,620],x,y+6*sin(3*t),130,.09*sin(2*t),.5);
     for(let i=0;i<12;i++)twinkle(x+85*cos(i+2*t),y+82*sin(i+2*t),6+i%6,i%2?'#fffad6':'#7cffe7');
     tag(x,y+84,'Thunderplume');
   }
   for(const b of s.obstacles)if(!b.gone&&see(b.x)){
     glow(b.x,b.y-46,92,'#932aff');sprite('thunderplume',[18,644,589,575],b.x,b.y+5,130,.027*sin(t*7+b.x));
   }
   drawPatrols(c,s,watcher,relics,glow,twinkle,images['bat.png']);
   if(s.bells===2&&see(18800)){
     ring(18800,660,t);glow(18800,605,117,'#54e8ff');
     tag(18800,486,'↓   Dive','#7befff');
     for(let j=0;j<12;j++)bubble(18800+52*sin(j*9+t),665-((t*65+j*19)%159),6+j%8,.7);
   }
   }
   treasures.draw(c,s,images['charms.png']);
   if(s.type==='luck')moonGate.dragon(c,img('lucky-rig'),s.pipX-s.face*47,s.pipY+8*sin(t*3),209,s.face,t);
   else actors.dragon({type:s.type,t,dx:s.pipX,dy:s.pipY+sin(t*3)*9,
     dface:s.face,joy:.8,flap:t*10,blow:s.type==='bubble'&&s.bubble&&t-s.bubble.t<.4?1:0});
   if(s.deep){
     glow(s.x,s.y-70,143,'#80e7ff',.16);
     bubble(s.x,s.y-70,103,.86);
   }
   if(s.surf&&!images['surf.png'])for(let i=0;i<18;i++)bubble(s.x-i*s.face*8,s.y-12+18*sin(t*7+i),6+i*.8,.68);
   if(s.thunder)prism.draw(s);else{
     prism.reset();
     if(s.deep){
       c.save();c.translate(s.x,s.y-70);
       c.rotate(s.face*(.12+.66*min(1,Math.abs(s.vx)/340)+.08*sin(t*3)+s.vy*.0007)*(1-s.wand));
       actors.hero({...s,x:0,y:69+4*sin(4*t)});c.restore();
     }else actors.hero(s.type==='luck'?{...s,type:'star'}:s);
   }
   if(s.float>.05)bubble(s.x,s.y-54,88,s.float);
   for(const b of s.bolts){
     const u=min(1,(t-b.t)/b.d);actors.bolt(b.x+(b.x1-b.x)*u,b.y+(b.y1-b.y)*u,b.type,Math.atan2(b.y1-b.y,b.x1-b.x),t);
   }
   for(const e of s.effects)actors.impact(e.x,e.y,e.type,(t-e.t)/.58,t);
   c.restore();
   if(s.fall){c.fillStyle='rgba(9,16,48,'+min(.76,(t-s.fall)*1.5)+')';c.fillRect(0,0,1280,720)}
 }
 return {draw,tip:actors.wandTip};
}
