// A small, optional pocket below a particular ledge. The chapter simulation
// stays parked while this room is open, including enemies and checkpoints.
function makeHollow(level,canvas,images,sound,clear){
 const [ledgeX,floor]=[[1570,274],[520,659],[-918,345],[470,1350]][level-1];
 const c=canvas.getContext('2d'),actors=makeActors(c,images);
 const ledge=makeLedges(c,images,level===2?'winter':'vale');
 const main=canvas.parentElement;
 const enter=document.createElement('button'),leave=document.createElement('button');
 enter.id='burrow';enter.hidden=true;enter.setAttribute('aria-label','Enter hidden hollow');enter.title='Explore below (S or ↓)';
 leave.id='leaveHollow';leave.hidden=true;leave.textContent='Back to ledge';
 main.append(enter,leave);
 const layouts=[
   [[300,469],[595,329],[880,470],[840,195]],
   [[890,475],[560,335],[240,465],[240,192]],
   [[290,463],[570,318],[863,190],[995,457]],
   [[975,462],[695,325],[415,185],[295,477]]
 ];
 const ledges=[[-30,612,1340],...layouts[level-1].map(([x,y])=>[x-111,y,222])];
 const near=s=>s.room===s.rooms[0]&&s.ground?.x===ledgeX&&s.ground.y===floor&&!s.finish&&!s.fall;
 let active=false,world,hero,loot,grace,queue;
 function reset(s){
   world=s;active=false;enter.hidden=leave.hidden=true;
   main.classList.remove('inHollow');
   loot=[];
   for(const [x,y,w] of ledges){
     for(let i=54;i<w-16;i+=73)loot.push({x:x+i,y:y-57,got:false});
   }
   s.bonus=0;
 }
 function toggle(){
   if(!active&&!near(world))return;
   clear();active=!active;main.classList.toggle('inHollow',active);
   leave.hidden=!active;enter.hidden=true;
   if(active){
     hero={x:142,y:612,vx:0,vy:0,face:1,ground:true,t:0,air:0,run:0,stride:0};
     grace=.15;queue=0;sound('unlock');
   }else sound('pop');
   world.hollow=active?hero:null;
   canvas.focus();
 }
 enter.onclick=leave.onclick=toggle;
 function sign(s,off){
   enter.hidden=off||!near(s);
   if(off||s.room!==s.rooms[0])return;
   const p=s.room.platforms.find(p=>p.x===ledgeX&&p.y===floor);
   if(!p)return;
   const x=ledgeX+p.w/2-s.camX,y=floor-s.camY;
   if(x<0||x>1280||y<0||y>720)return;
   const z=canvas.width/1280;
   c.save();c.setTransform(z,0,0,z,0,0);
   for(let i=-1;i<=1;i++){
     const size=i===0?39:20;
     c.globalAlpha=.77+.21*Math.sin(s.t*3+i);
     star(x+i*28,y+19+4*Math.sin(s.t*3+i),size);
   }
   c.restore();
   enter.style.left=x/12.8+'%';enter.style.top=(y+62)/7.2+'%';
 }
 function star(x,y,w){
   const img=images['charms.png'],u=img.width/4;
   c.drawImage(img,3*u,3*u,u,u,x-w/2,y-w/2,w,w);
 }
 function action(id){
   if(!active){
     if((id==='down'||id==='door')&&near(world)){toggle();return true}
     return false;
   }
   if(id==='jump')queue=.2;
   if(id==='door'||id==='down')toggle();
   return true;
 }
 function frame(dt,down){
   const h=hero,d=Number(down('right'))-Number(down('left'));
   const steps=Math.max(1,Math.ceil(dt*120)),step=dt/steps;
   for(let i=0;i<steps;i++){
     h.t+=step;
     if(d)h.face=d;
     grace=h.ground?.14:grace-step;
     if(queue>0&&grace>0){h.vy=-869;h.ground=false;queue=grace=0;sound('jump')}
     queue-=step;
     const dv=(h.ground?3200:1950)*step;
     h.vx+=Math.max(-dv,Math.min(dv,d*454-h.vx));
     h.x=Math.max(30,Math.min(1250,h.x+step*h.vx));
     const y=h.y;
     h.vy+=1900*step;h.y+=h.vy*step;h.ground=false;
     for(const [x,top,w] of ledges)if(h.vy>=0&&h.x>=x-8&&h.x<=x+w+8&&y<=top&&h.y>=top){
       h.ground=true;h.y=top;h.vy=0;break;
     }
     if(h.ground)h.stride+=step*Math.abs(h.vx)*.031;
     h.run=h.ground?Math.abs(h.vx)/454:0;h.air=h.ground?0:1;h.lift=-h.vy/900;
     for(const o of loot)if(!o.got&&Math.abs(o.x-h.x)<46&&Math.abs(o.y-h.y+55)<72){
       o.got=true;world.bonus++;world.stars++;sound(world.bonus===loot.length?'unlock':'star');
     }
   }
   const z=canvas.width/1280;
   c.setTransform(z,0,0,z,0,0);c.drawImage(images['vault.png'],0,0,1280,720);
   for(const [x,y,w] of ledges)ledge(level===2?'crystal':level===4?'timber':'grass',x,y,w);
   for(const o of loot)if(!o.got)star(o.x,o.y+4*Math.sin(o.x+h.t*3),42);
   actors.hero({...h,regalia:world.regalia});
   c.font='bold 31px Georgia';c.fillStyle='#ffedac';c.strokeStyle='#1d1633';c.lineWidth=6;
   const msg='Star Hollow   ·   '+world.bonus+' / '+loot.length+(world.bonus===loot.length?'   ✓':'');
   c.strokeText(msg,36,60);c.fillText(msg,36,60);
   for(const id of ['left','right','jump'])document.getElementById(id).classList.toggle('active',down(id));
 }
 return {get active(){return active},action,toggle,frame,sign,reset};
}
