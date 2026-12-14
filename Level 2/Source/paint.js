// World-space scenery and actors. UI, input, and simulation live separately.
function makePainter(c,images){
 const {sin,cos,PI,min,max}=Math, tau=PI*2;
 const actors=makeActors(c,images),night=makeNight(c,images),relics=makeRelics(c,images);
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
 // The watercourse links the meadow, wood, ridge and lake. Each sky has
 // its own horizon. Track the climb as well as the distance travelled.
 function backdrop(s){
   const {camX,camY,t,room:r}=s,sky=img(r.sky);
   const u=camX/(r.width-1280),v=min(1,max(0,(camY+200)/(r.floor-160)));
   const width=[1490,1790,1720,1660,1590,1670,1600][r.id],h=width*sky.height/sky.width;
   const sy=r.id===0?.24*v:r.id===2?.06+.29*v:r.id===1?.81*v:r.id===3?.69*v:v;
   c.drawImage(sky,-(width-1280)*u,-(h-720)*sy,width,h);
   if(r.id===0){
     // The turning mill from the Vale recedes behind the orchard.
     c.save();c.translate(562-camX*.32,376-camY*.07);
     c.scale(.21,.21);c.globalAlpha=.8;
     c.drawImage(img('mill'),86,0,523,1014,-272,-320,523,1014);
     c.save();c.rotate(t*.21);c.drawImage(img('mill'),631,80,838,839,-418,-413,838,839);c.restore();
     // Seat its foot behind a separate grassy bluff, even at jump height.
     const hill=img('bluff');
     const scale=2.65;
     c.globalAlpha=.53;
     c.drawImage(hill,442-1650*scale,530-493*scale,hill.width*scale,hill.height*scale);
     c.restore();
   }
   if(r.id===4){
     // Small gold ripples below the shoreline, following its parallax.
     c.save();c.globalAlpha=.45;
     for(let j=0;j<62;j++){
       const x=(j*137.46+45+4*sin(t+j))%1580-u*310;
       const y=h*.526-(h-720)*sy+13+(j*54.3)%350;
       c.fillStyle=j%3?'#a9e8ff':'#ffdd95';c.fillRect(x,y,8+7*sin(t*1.6+j),1.25);
     }
     c.restore();
   }
   const shade=c.createLinearGradient(0,0,0,720);
   shade.addColorStop(0,'#0b16333a');shade.addColorStop(.28,'#11233605');shade.addColorStop(.7,'#0d204227');shade.addColorStop(1,'#0411359c');
   c.fillStyle=shade;c.fillRect(0,0,1280,720);
   if(r.id===5){
     for(let j=0;j<16;j++){
       const x=j*99-81-82*u,y=598+18*sin(t+j);
       glow(x,y,46,'#53dfff',.1*(1+cos(t*1.7+j)));
     }
   }
 }
 // Trail atlas, tight footprints so rocks and posts rest on the lip.
 const details=[[9,8,489,454],[539,3,461,458],[1031,0,472,451],
   [9,487,478,516],[541,482,419,518],[1117,464,323,551]];
 function trailProp(id,x,y,w,tilt=0){sprite('trail',details[id],x,y,w,tilt)}
 function weather(s,near){
   const {camX,camY,t,room:r}=s,cave=r.id===5;
   const snowy=cave||r.id===6||r.id===3;
   if(!snowy){
     c.save();
     const wood=r.id===2,wind=r.id===1?68:23;
     for(let i=0;i<(near?10:wood?44:26);i++){
       const z=near?1.1:.3+.06*(i%6);
       const x=((i*313.7-z*camX+t*wind*z+14*sin(i+t))%1400+1400)%1400-50;
       const y=((i*199.4-z*camY+t*z*(i%3?15:-20)+18*cos(i+t))%800+800)%800-40;
       c.globalAlpha=.58+.31*sin(i+t*2);
       if(i%4===0&&r.id!==4){
         c.save();c.translate(x,y);c.rotate(t*1.41+i);
         c.fillStyle=wood?'#fbb75f':r.id===0?'#ffd4da':'#ffcf58';
         c.beginPath();c.ellipse(0,0,7*z,2.8*z,0,0,tau);c.fill();c.restore();
       }else twinkle(x,y,z*(3+2*sin(i+t*2)),'#fff0a9');
     }
     c.restore();return;
   }
   const n=cave?39:near?48:165,wind=near?48:24;
   c.save();
   for(let i=0;i<n;i++){
     const scale=near?1.21+i%6*.11:.36+(i%7)*.073;
     const x=((i*369.48-camX*scale-t*wind*scale+31*sin(t*.9+i*4))%1400+1400)%1400-60;
     const y=((i*141.847-camY*scale+t*(cave?-17:58)*scale)%790+790)%790-30;
     c.globalAlpha=(near?.58:.88)*(.74+.25*sin(3*t+i));
     if(i%8===0||cave)twinkle(x,y,scale*(4+1.5*sin(t*3+i)),'#f2feff');
     else {c.beginPath();c.arc(x,y,scale*2.25,0,tau);c.fillStyle='white';c.fill()}
   }
   c.restore();
 }
 function prop(id,x,y,w,a=0){sprite('village',[(id%3)*512,Math.floor(id/3)*512,512,512],x,y,w,a)}
 function terrain(p,r,t){
   const {x,y,w,kind:k,i}=p;
   const ice=k==='ice'||k==='slide',cave=r.id===5;
   if(!i&&r.id===0){
     const cliff=img('bluff'),scale=.66;
     c.drawImage(cliff,x+w-1650*scale,y-493*scale,cliff.width*scale,cliff.height*scale);
     trailProp(2,786,y+5,144);trailProp(0,580,y+10,110,.04*sin(t*2));return;
   }
   if(!i&&r.id===6){
     const house=img('homestead'),scale=.735;
     c.drawImage(house,x+w-1651*scale,y-590*scale,house.width*scale,house.height*scale);
     prop(4,x+857,y+4,108,.022*sin(t*2));
     return;
   }
   const alpine=r.id===3||r.id===5||r.id===6;
   const nearDoor=r.gates.some(g=>Math.abs(g.x-x)<218&&g.y===y);
   if(!alpine){
     const wood=r.id===2,ridge=r.id===1,lake=r.id===4;
     const built=['bridge','return'].includes(k);
     const surface=built||wood&&w>500?'timber':(ridge&&y<1500||lake&&w>445)?'stone':'grass';
     low(surface,x,y,w);
     if(built||k==='cache')return;
     const left=x+54,right=x+w-74;
     if(!nearDoor&&w>311){
       if(wood&&i%2===0){
         trailProp(4,left,y+8,120);glow(left+20,y-75,47,'#ffb334',.42+.09*sin(t*5));
       }else if(ridge||lake)trailProp(i%3===0?1:3,left,y+8,i%3===0?183:72);
       else trailProp(0,left,y+7,80,.03*sin(t*2+i));
     }
     if(w>488&&!r.gates.some(g=>Math.abs(g.x-right)<170)&&!r.lessons.some(l=>Math.abs(l.x-right)<150)){
       if(wood)trailProp(1,right,y+9,183);
       else trailProp(ridge||lake?3:0,right,y+7,76);
     }
     return;
   }
   const len=Math.hypot(w,p.drop);
   c.save();c.translate(x,y);c.rotate(Math.atan2(p.drop,w));
   if(ice){
     c.shadowColor='#051e56e8';c.shadowBlur=16;c.shadowOffsetY=9;
     ledge('ice',0,0,len);
     c.shadowColor='transparent';
     for(let j=0;j<len/36;j++){
       twinkle((j*36+t*54)%len,-3-9*sin(t*2+j)**2,4+cos(t*5+j)*3,'#e1ffff');
     }
   }else{
     ledge(k==='bridge'||k==='return'?'vault':cave?'crystal':k==='perch'||((r.id===3||r.id===5)&&w>325)?'vault':'snow',0,0,len);
   }
   c.restore();
   if(ice||['perch','bridge','return','cache'].includes(k))return;
   if(nearDoor||r.targets.some(o=>o.kind==='beacon'&&Math.abs(o.x-x)<430))return;
   if(cave)prop(5,x+34,y+6,min(104,w*.31));
   else if(w>300){
     if(i%3===0)prop(0,x+55,y+8,234);
     else prop(3,x+52,y+7,110);
   }
   if(w>505&&!r.lessons.some(l=>Math.abs(l.x-x-w)<180)&&k!=='cache'&&!r.targets.some(o=>Math.abs(o.x-(x+w-75))<130)){
     if(cave)prop(5,x+w-64,y+6,131);
     else if(i%2===0){
       prop(2,x+w-59,y+7,170);
       glow(x+w-37,y-95,58,'#ffb556',.51+.12*sin(t*6));
     }else prop(3,x+w-52,y+7,128);
   }
 }
 function water(o,s){
   const {x,y,key,kind:k}=o,t=s.t;
   if(k==='falls'&&s.cleared){
     const size=812,top=-566;
     const frozen=o.left?0:smooth((t-o.frozeAt)/.55);
     c.save();c.translate(x+85+341-size/2,y+114+top);
     if(frozen<1){
       c.drawImage(img('cascade'),0,0,size,size);
       for(let i=0;i<51;i++){
         const u=i/51,v=(i*79+t*(311+i%7*16))%515;
         c.globalAlpha=.62*sin(v/515*PI)*sin(u*PI);
         twinkle(170+u*470,147+v,3+i%5,'#ecffff');
       }
       c.globalAlpha=1;
     }
     if(frozen>0){
       c.save();
       const line=(1-frozen)*size;
       c.beginPath();c.rect(0,line,size,size-line);c.clip();
       c.drawImage(img('frozen'),0,0,size,size);
       for(let i=0;i<32;i++){
         const px=135+(i*151)%540,py=154+(i*53)%490;
         twinkle(px,py,3+6*sin(t*2+i)**8,'#faffff');
         if(frozen<1)twinkle(px,line+9+7*sin(i),10+6*cos(i+t*6));
       }
       c.restore();
     }
     c.restore();
   }
 }
 function trail(l,s){
   if(s.lit.has(l.key))return;
   const {x,y,to,top,move}=l,t=s.t;
   const ring=move==='ring',high=move==='high',wide=move==='float';
   c.save();
   // Launch footprint and a small moving bubble showing the gesture.
   const n=ring?6:wide?15:9;
   c.lineWidth=4;c.strokeStyle='#ff82d8';c.fillStyle='#79256397';
   c.beginPath();c.ellipse(x,y-5,49,11,0,0,tau);c.fill();c.stroke();
   c.beginPath();c.ellipse(x,y-6,31+5*sin(t*5),6,0,0,tau);c.strokeStyle='#fff7c8';c.stroke();
   for(let i=1;i<=n;i++){
     const u=i/n,px=x+(to-x)*u;
     const py=ring?y-33-310*u:wide?y-34-246*(1-(max(0,1-u*4))**2)+470*max(0,(u-.25)/.75):
       y-27+(top-y)*u-(high?200:124)*sin(u*PI);
     const pulse=(1+cos(t*3.3-u*6.28))/2;
     glow(px,py,20,'#ea479c',.68);
     bubble(px,py,5+7*pulse,.94);
   }
   if(ring){
     glow(x,top,93,'#c635b4');
     c.lineWidth=13;c.strokeStyle='#751353';c.beginPath();c.arc(x,top,51,0,tau);c.stroke();
     c.lineWidth=9;c.strokeStyle='#ff93da';c.stroke();c.lineWidth=3;c.strokeStyle='#fffacc';c.stroke();
     twinkle(x,top,21+6*sin(t*4));twinkle(x+51*cos(t*2),top+51*sin(t*2),12);
   }else{
     c.lineWidth=4;c.strokeStyle='#994954';c.beginPath();c.moveTo(to,top);c.lineTo(to,top-85);c.stroke();
     c.beginPath();c.moveTo(to,top-84);c.quadraticCurveTo(to+32,top-90+cos(t*4)*6,to+58,top-68);
     c.lineTo(to,top-48);c.closePath();c.fillStyle='#ea4098';c.fill();c.lineWidth=2;c.strokeStyle='#ffecb1';c.stroke();
     twinkle(to+17,top-67,9);
   }
   c.restore();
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


 function device(o,s,run){
   const {t}=s,{kind:k,left,x,y}=o,b=s.beat?.o===o?s.beat:null;
   if(!left&&k==='lock'){
     if(t-o.hitAt<.55){c.save();c.translate(x,y);watcher(o,t,173,false);c.restore()}
     return;
   }
   if(k==='falls'&&(!s.cleared||!left))return;
   const active=run.ready(o),locked=k==='lock';
   if(locked){
     c.save();c.translate(o.anchor,o.perch-5);
     c.lineWidth=4;c.strokeStyle=b?.open?'#fff095':b?'#e8baff':'#a997ed';
     c.fillStyle='#41217699';c.beginPath();c.ellipse(0,0,74,12,0,0,tau);c.fill();c.stroke();
     if(!b)twinkle(0,-32,12+4*sin(t*4),'#fff1ad');
     c.restore();
   }
   const cy=y;
   c.save();c.translate(x,cy);
   if(k==='beacon'){
     c.save();
     if(left)c.filter='brightness(60%) saturate(60%)';
     trailProp(5,0,121,136);
     c.restore();
     if(!left){
       glow(0,-33,157,'#ffcf53',.7+.09*sin(6*t));twinkle(0,-33,24+6*cos(t*3));
       tag(0,-147,'✓','#a8ffda');
     }else glow(0,0,110,'#8729f5');
     watcher(o,t,178,active);
   }else if(locked){
     glow(0,0,100,'#b24afa');
     watcher(o,t,174,b?.open);
   }else{
     glow(0,0,86,'#78f7ff');
     c.fillStyle='#083872dc';c.beginPath();c.arc(0,0,33,0,tau);c.fill();
     c.strokeStyle='#96faff';c.lineWidth=2;c.stroke();
     actors.bolt(0,0,'ice',0,t);
   }
   if(b){
     const radius=b.open?89+3*sin(t*9):85;
     c.lineWidth=9;c.strokeStyle='#231447';c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();
     c.strokeStyle=b.open?'#ffe463':'#bcb1ff';c.lineWidth=b.open?6:3;c.stroke();
     if(active){
       glow(0,0,125,'#ffb24f',.46);
       for(const a of [t*2,t*2+PI])twinkle(radius*cos(a),radius*sin(a),14,'white');
     }
   }
   if(active){
     const yy=(k==='beacon'?-150:locked?-129:-76)+6*sin(t*4);
     glow(0,yy,42,'#ffc948',.93);twinkle(0,yy,24,'#fff9dc');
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
 function rescue(s){
   const {t}=s,q=s.finish?smooth((t-s.finish-.35)/1.85):0;
   const x=5830+(s.pipX+(s.pipX<s.x?-109:109)-5830)*q;
   const y=817+10*sin(t*3)+(s.pipY-38-817)*q-83*sin(PI*q);
   if(!s.finish){
     for(const o of s.room.targets.filter(o=>o.kind==='lock'&&o.left)){
       const len=Math.hypot(o.x-x,o.y-y);
       c.save();c.translate(x,y);c.rotate(Math.atan2(o.y-y,o.x-x));
       for(let j=0;j<len;j+=15){
         c.lineWidth=6;c.strokeStyle='#421357';c.beginPath();c.ellipse(j,0,10,5,0,0,tau);c.stroke();
         c.strokeStyle='#f3c1ff';c.lineWidth=2;c.stroke();
       }c.restore();
     }
     c.fillStyle='#1d0b4bcf';c.strokeStyle='#e3b8fe';c.lineWidth=4;c.beginPath();c.arc(x,y,106,0,tau);c.fill();c.stroke();
   }
   glow(x,y,141,s.finish?'#ffdf69':'#6799ff');
   c.save();c.translate(x,y);c.scale(1.35,1.35);
   actors.dragon({dx:0,dy:0,dface:x>s.x?-1:1,huddle:1-q,flap:t*(q?10:5),t,type:'ice',joy:q});
   c.restore();
   if(s.finish)for(let j=0;j<54;j++){
     const d=(t*110+73*j)%302;
     twinkle(x+d*cos(j*2.34),y+d*sin(j*2.34),10*(1-d/302),j%2?'#ffdb43':'#afffff');
   }
 }
 function draw(run,dialogue=false){
   const {s}=run,{t,room:r,camX,camY}=s;
   const inView=o=>o.x+(o.w||0)>camX-290&&o.x<camX+1570;
   const zoom=c.canvas.width/1280;
   c.setTransform(zoom,0,0,zoom,0,0);
   backdrop(s);weather(s,false);
   if(dialogue)return;
   c.save();c.translate(-camX,-camY);
   for(const o of r.targets)if(o.x>camX-900&&o.x<camX+1400)water(o,s);
   for(const p of r.platforms.filter(inView)){
     if(r.id===5||!p.i&&(r.id===0||r.id===6))continue;
     const kind=r.id===2?1:r.id===3||r.id===4||r.id===1&&p.y<1500?2:0;
     support(p,r,kind);
   }
   for(const g of r.gates.filter(inView)){
     const on=run.visible(g);
     if((g.lock==='free'||g.lock==='gift')&&!on)continue;
     if(r.id===6&&g.to===5){
       sprite('icefall',[0,0,771,998],g.x,g.y+9,236);
       glow(g.x,g.y-82,53,'#88edff',.52+.21*sin(t*3));
     }else relics.portal(g.x,g.y,t,on,g.to===0?'blue':g.to===6?'sun':'amber');
     tag(g.x,g.y-(r.id===6&&g.to===5?325:264),g.name+(on?'':g.lock==='both'?'  '+s.collected+'/2':'  ✧'));
   }
   for(const p of r.platforms.filter(inView))if(run.visible(p))terrain(p,r,t);
   for(const l of r.lessons)if(l.to>camX-100&&l.x<camX+1330)trail(l,s);
   for(const a of r.stars)if(!a.got&&inView(a))token(a.x,a.y,false,t);
   for(const a of r.secrets)if(!a.got&&inView(a))token(a.x,a.y,true,t);
   if(r.id===5&&camX>3950&&!s.cleared)rescue(s);
   for(const o of r.targets.filter(inView))device(o,s,run);
   if(s.bubble&&t-s.bubble.t<.75)bubble(s.bubble.x,s.bubble.y+17,56,1-(t-s.bubble.t)/.75);
   drawPatrols(c,s,watcher,relics,glow,twinkle);
   actors.dragon({dx:s.pipX,dy:s.pipY+sin(t*3)*9,t,type:s.type==='ice'?'ice':'bubble',dface:s.pipX<s.x?1:-1,flap:t*11,joy:.81,blow:s.bubble&&t-s.bubble.t<.4?1:0});
   if(s.ground){
     c.fillStyle='#20102568';c.beginPath();c.ellipse(s.x,s.y+3,38,7,0,0,tau);c.fill();
   }
   treasures.draw(c,s,images['charms.png']);
   actors.hero(s);if(s.float>.05)bubble(s.x,s.y-54,88,s.float);
   for(const b of s.bolts){
     const u=min(1,(t-b.t)/b.d);
     actors.bolt(b.x+(b.x1-b.x)*u,b.y+(b.y1-b.y)*u,s.type,Math.atan2(b.y1-b.y,b.x1-b.x),t);
   }
   for(const e of s.effects)if(t-e.t<.58)actors.impact(e.x,e.y,e.type,(t-e.t)/.58,t);
   c.restore();
   weather(s,true);
   const fade=s.fall?smooth((s.t-s.fall)/.52):.68*(1-smooth((s.t-s.entered)/.46));
   if(fade){c.fillStyle='rgba(16,15,40,'+fade+')';c.fillRect(0,0,1280,720)}
 }
 return {draw,tip:actors.wandTip};
}
