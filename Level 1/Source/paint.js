// World-space scenery and actors. UI, input, and simulation live separately.
function makePainter(c,images){
 const {sin,cos,PI,min,max}=Math, tau=PI*2;
 const actors=makeActors(c,images),night=makeNight(c,images),relics=makeRelics(c,images);
 const support=makePiers(c,images);
 const watcher=makeWatcher(c,images);
 const ledge=makeLedges(c,images,'vale');
 const img=name=>images[name+'.png'];
 const star=new Path2D('M0 -16L4 -6L16 -5L7 3L10 15L0 9L-10 15L-7 3L-16 -5L-4 -6Z');
 const spark=new Path2D('M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1');
 const flower=[1019,612,511,353],grass=[473,610,536,376],lily=[5,586,492,396];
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
 function backdrop(s){
   const {t,camX:x,camY:y,room:r}=s,sky=img(r.sky);
   const w=1640,h=max(958,w*sky.height/sky.width);
   c.drawImage(sky,-360*x/(r.width-1280),-(h-720)*min(1,max(0,(y+440)/(r.floor+220))),w,h);
   c.fillStyle=['#fff4ce0a','#ffcbaf18','#0244541c','#04163927','#2c104616','#15062b76'][r.id];
   c.fillRect(0,0,1280,720);
   if(r.id===1||r.id===0){
     c.save();c.translate((r.id===1?965:3410)-x*.68,295-y*.24);c.scale(.68,.68);
     c.globalAlpha=.9;c.drawImage(img('mill'),86,0,523,1014,-272,-320,523,1014);
     c.rotate(.21*t);c.drawImage(img('mill'),631,80,838,839,-418,-413,838,839);c.restore();
   }
   if(r.id===4)for(let i=0;i<6;i++){
     const gx=180+i*540-.55*x;
     if(gx<-230||gx>1510)continue;
     c.save();c.globalAlpha=.54;sprite('details',[533,521,470,465],gx,350+280*sin(i*74)-.24*y,435,i+t*(i%2?-.08:.11),.5);c.restore();
   }
   const shade=c.createLinearGradient(0,0,0,720);
   shade.addColorStop(0,'#16173542');shade.addColorStop(.28,'#21142f00');shade.addColorStop(.72,'#08133b18');shade.addColorStop(1,'#080e3c98');
   c.fillStyle=shade;c.fillRect(0,0,1280,720);
   for(let i=0;i<67;i++){
     const u=((i*163.73-x*(.18+.07*(i%6))+t*11+sin(i+t)*12)%1340+1340)%1340-30;
     const v=((i*291.1-t*(6+i%15)-y*.36)%760+760)%760-20;
     twinkle(u,v,1+(1+sin(i*1.9+t*2.1))*(i%5?.95:3));
   }
 }
 function terrain(p,r,t){
   const {x,y,w,kind:k,i}=p,meadow=r.id===0,garden=r.id===2;
   const kind=k==='bridge'||k==='wood'?'timber':meadow||garden||r.id===4?'grass':'stone';
   ledge(kind,x,y,w);
   if(k==='bridge')for(let j=0;j<8;j++)twinkle(x+40+j*83,y-8+sin(j+t*3)*6,6+3*cos(t*4+j));
   if(k==='bridge')return;
   const wave=.063*sin(t*2+x/115);
   if(meadow||garden){
     sprite('garlands',i%2?grass:flower,x+42,y+12,min(142,w*.33),wave);
     if(w>350)sprite('garlands',flower,x+w-58,y+10,132,-wave);
     if(w>460)sprite('garlands',[80,513,374,500],x+98,y+6,78,-wave);
     if(meadow&&i===0){
       sprite('garlands',[1066,91,422,345],714,y+6,129,.016*sin(t*1.48));
       sprite('garlands',grass,827,y+8,166,wave);
     }
     if(meadow&&i===2)sprite('garlands',[4,7,509,492],x+180,y+8,296);
   }else if(k!=='shelf'){
     sprite('details',lily,x+39,y+10,113,wave);
     if(w>330)sprite('details',lily,x+w-48,y+8,117,-wave);
     if(w>480&&i!==0)sprite('details',[1086,8,442,502],x+87,y+4,138,wave*.3);
   }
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
 function shield(o,s){
   const b=s.beat?.target===o?s.beat:null;
   const shock=1-smooth((s.t-(o.blockedAt??-1))/.38);
   const radius=84+shock*11;
   c.save();
   function ring(r,f,width,color){
     c.beginPath();c.arc(0,0,r,-PI/2,tau*f-PI/2);
     c.lineWidth=width;c.strokeStyle=color;c.stroke();
   }
   if(!b?.open){
     ring(radius,1,3,shock?'#fff0fc':'#bf99ff');
     c.fillStyle=b?'#2d0e5fab':'#2f12477d';c.fill();
     if(shock)ring(radius+14,1,3*shock,'#ffa1df');
   }else{
     glow(0,0,137,'#ffb31f',.84);
     ring(radius+8,1,2,'#fff7b8');
   }
   night.feather(0,0,134,s.t,.22*sin(s.t*3)+shock*.25);
   if(b){
     c.lineCap='round';
     ring(radius,1,11,'#230e4b');
     ring(radius,b.progress,7,b.open?'#ffdc4d':'#dfc2ff');
     const a=b.progress*tau-PI/2;
     twinkle(radius*cos(a),radius*sin(a),14,'#ffffff');
     if(!b.open)twinkle(0,-radius,10,'#ffe38c');
   }
   c.restore();
 }
 function device(o,s,run,selected){
   const {x,y,kind:k,left,initial}=o,t=s.t;
   if(k==='feather'&&!left)return;
   const next=k!=='note'||initial===run.count('song')+1;
   const ready=left&&next&&(k!=='feather'||(s.beat?.target===o&&s.beat.open));
   const color=!left?'#88ffde':ready?'#ffe579':'#7341db';
   c.save();c.translate(x,y);glow(0,0,105,color,ready?.87:.52);
   if(k==='wheel'){
     sprite('tide-props',[24,600,530,420],0,122,104);
     const turn=initial-left-1+smooth((t-(o.turned??-1))/.33);
     sprite('tide-props',[79,0,624,600],0,0,150,turn*PI*.57,.5);
     for(let i=0;i<initial;i++){
       c.fillStyle=i<initial-left?'#adfff6':'#3a1c53';c.strokeStyle='#ffe488';c.lineWidth=3;
       c.beginPath();c.arc(28*(i-(initial-1)/2),-89,9,0,tau);c.fill();c.stroke();
     }
   }else if(k==='feather'){
     shield(o,s);
   }else if(k==='bell'){
     sprite('tide-props',[789,3,680,568],0,0,143,.16*sin(t*3),.5);
   }else{
     sprite('tide-props',[24,600,530,420],0,121,94);
     sprite('details',[641,5,248,503],0,-52,94,.05*sin(t*2),.5);
     if(!left)glow(0,1,130,'#00ffd9',.85);
     else if(k==='note'&&!next)glow(0,1,57,'#2b0c76',.95);
   }
   if(k==='beacon')watcher(o,t,150,selected);
   if(!left)tag(0,-114,'✓','#b2fff5');
   else if(ready){
     const y0=-131+sin(t*4)*7;
     glow(0,y0,40,'#ffde67');twinkle(0,y0,selected?29:19,'#fffdf3');
     if(selected)for(let j=0;j<8;j++)twinkle(89*cos(j*PI/4+t),87*sin(j*PI/4+t),7);
   }
   c.restore();
 }

 function rescue(s){
   const {t,finish}=s,elapsed=finish?t-finish:0;
   const q=smooth((elapsed-.37)/1.36),side=s.x<5160?1:-1;
   const px=5160+(s.x+side*103-5160)*q;
   const py=416+(s.y-102-416)*q-81*sin(q*PI)+9*sin(t*3);
   if(elapsed<1.35){
     const lift=smooth(elapsed/1.35);
     night.owl(5150+sin(t)*104+lift*448,224+14*cos(t*3)-lift*476,434-223*lift,t,.95);
   }
   if(!elapsed){
     for(const o of s.room.targets)if(o.key==='curse'&&o.left){
       c.beginPath();c.moveTo(o.x,o.y);
       c.quadraticCurveTo((o.x+px)/2,py+94+22*sin(t*4),px,py);
       c.lineWidth=10;c.strokeStyle='#6221c59f';c.stroke();c.lineWidth=2;c.strokeStyle='#ffd6ff';c.stroke();
     }
     glow(px,py,151,'#9d56ff');
     c.beginPath();c.arc(px,py,92+3*sin(t*4),0,tau);c.fillStyle='#2c085dbd';c.fill();
     c.strokeStyle='#e3abff';c.lineWidth=3;c.stroke();
   }else{
     glow(px,py,154,'#ffda69',.47);
     for(let i=0;i<50;i++){
       const a=i*23.58,d=(elapsed*164+i*63)%310;
       twinkle(px+d*cos(a),py+d*sin(a),10*(1-d/310),i%2?'#ffacf9':'#fff5b1');
     }
   }
   actors.dragon({dx:px,dy:py,t,dface:-side,flap:t*(q?13:7),huddle:1-q,joy:q});
 }
 function draw(run,dialogue=false){
   const {s}=run,{t,room:r,camX,camY}=s;
   const inView=o=>o.x+(o.w||0)>camX-230&&o.x<camX+1510;
   const zoom=c.canvas.width/1280;
   c.setTransform(zoom,0,0,zoom,0,0);
   backdrop(s);
   if(dialogue)return;
   c.save();c.translate(-camX,-camY);
   for(const p of r.platforms.filter(inView)){
     const k=p.kind==='wood'?1:[0,2,4].includes(r.id)?0:2;
     support(p,r,k);
   }
   for(const g of r.gates.filter(inView)){
     const on=run.visible(g);
     if(g.lock&&g.lock!=='trio'&&!on)continue;
     relics.portal(g.x,g.y,t,on,g.to===1?'blue':g.to===5?'sun':'amber');
     const done=r.id===1&&s.lit.has(s.lights[g.to-2]);
     tag(g.x,g.y-264,(done?'✓  ':'')+g.name+(on?'':'  '+s.collected+'/3'),done?'#8cffe1':'#ffe6a0');
   }
   for(const p of r.platforms.filter(inView)){
     if(run.visible(p))terrain(p,r,t);
     else if(p.kind==='bridge')for(let i=1;i<=10;i++)twinkle(p.x+i*p.w/11,p.y+sin(t*3+i*.45)*7,4+sin(i+t*4)*3);
   }
   for(const a of r.stars)if(!a.got&&inView(a))token(a.x,a.y,false,t);
   for(const a of r.secrets)if(!a.got&&inView(a))token(a.x,a.y,true,t);
   if(s.cleared){
     const dy=s.pipY+9*sin(t*3);
     glow(s.pipX,dy,112,'#ffd886',.36);
     actors.dragon({dx:s.pipX,dy,t,dface:s.pipX<s.x?1:-1,flap:t*11,joy:1});
   }else if(r.id===5&&camX>3000)rescue(s);
   const active=run.target();
   drawPatrols(c,s,watcher,relics,glow,twinkle);
   for(const o of r.targets.filter(inView))if(o.key!=='sun'||s.lit.has('lift'))device(o,s,run,active===o);
   if(s.ground){
     c.fillStyle='#20102568';c.beginPath();c.ellipse(s.x,s.y+3,38,7,0,0,tau);c.fill();
   }
   treasures.draw(c,s,images['charms.png']);
   actors.hero(s);
   for(const b of s.bolts){
     const u=min(1,(t-b.t)/b.d);
     actors.bolt(b.x+(b.x1-b.x)*u,b.y+(b.y1-b.y)*u,'star',Math.atan2(b.y1-b.y,b.x1-b.x),t);
   }
   for(const e of s.effects)if(t-e.t<.58)actors.impact(e.x,e.y,e.type,(t-e.t)/.58,t);
   c.restore();
   const fade=s.fall?smooth((s.t-s.fall)/.52):.68*(1-smooth((s.t-s.entered)/.46));
   if(fade){c.fillStyle='rgba(16,15,40,'+fade+')';c.fillRect(0,0,1280,720)}
 }
 return {draw,tip:actors.wandTip};
}
