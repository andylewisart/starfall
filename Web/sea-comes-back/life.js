// Everyone else who lives in the tower runs from the sea too, and the sea brings what lay about in the cave. Only to look at: nothing here can hurt or hold her.
(function(G){
'use strict';
const T=THREE,{clamp,sstep,damp}=G,tx=G.tx,F=G.flood,rnd=(a,b)=>G.rnd(a,b);
const drift=[],fly=[];let bug,ready=false,going=false;
// In the picture: barrel, crate, buoy / planks, ring, basket. x, which, width
const PUT=[[-8.2,0,1.25],[4.8,1,1.1],[-1.5,3,1.7],[8.6,2,.85],[1.8,4,.95],[-5.6,5,.95]];
G.lifeBuild=async()=>{const p=G.placeOf('pump')||G.tiles[0];await G.loadTx(['drift','foe-owl','foe-beetle','foe-moth']);const W=tx.drift.w/3,H=tx.drift.h/2;
  for(const [x,n,w] of PUT){const h=w*H/W,m=G.cut(tx.drift,[(n%3)/3,Math.floor(n/3)/2,(n%3+1)/3,(Math.floor(n/3)+1)/2],w,h,p,4.82);m.visible=false;drift.push({m,x,h,v:0,ph:x*1.7,y:-9,up:rnd(.4,3)});}
  for(let i=0;i<3;i++){const a=G.actor('moth',p,3.5);a.go('fly',i*7);a.m.visible=false;fly.push({a,k:'moth',x:[-6,5,-1,8][i],y:[9,15,22,29][i],vx:0,vy:0,ph:i*2.1,on:false,s:.8});}
  const o=G.actor('owl',p,2.95);o.go('fly');o.m.visible=false;fly.push({a:o,k:'owl',x:-7.5,y:11.2,vx:0,vy:0,ph:0,on:false,s:.9});
  bug=G.actor('beetle',p,4.83);bug.go('flip');bug.m.visible=false;ready=true;};
G.lifeStep=(dt,time,g)=>{if(!ready)return;const on=F.ph==='climb'||F.ph==='ride',L=F.L,still=F.ice>0;
  for(const d of drift){if(!on||F.k<.3){d.m.visible=false;continue;}if(L<d.up){d.m.visible=false;continue;}if(!d.m.visible){d.m.visible=true;d.y=L-1.2;}
    if(!still){d.v=damp(d.v,Math.sin(time*.23+d.ph)*1.3+Math.sin(time*.9+d.ph*2)*.6,1.2,dt);d.x+=d.v*dt;if(Math.abs(d.x)>9.4){d.x=clamp(d.x,-9.4,9.4);d.v*=-1;}}
    const y=L+Math.sin(d.x*1.1+time*2.1)*.13+Math.sin(time*3.1+d.ph)*.05;d.y=damp(d.y,y,still?30:7,dt);d.m.position.set(d.x,d.y+d.h*.10,0);if(!still)d.m.rotation.z=Math.sin(time*1.6+d.ph)*.22-d.v*.12;}
  if(bug){const v=on&&L>1.5&&F.k>.3;bug.u.fx.value.w=damp(bug.u.fx.value.w,v?1:0,4,dt);if(v||bug.m.visible){const x=clamp(4.5*Math.sin(time*.21+1)-2,-8,8);bug.pose(x,L-.30+Math.sin(time*2.3+2)*.1,1,Math.sin(time*1.3)*.25,still?0:dt,1.3);}}
  // They flutter up as soon as the water is near, and wait further on.
  for(const f of fly){const near=on&&L>f.y-(f.k==='owl'?9:5.2);if(near&&!f.on){f.on=true;if(f.k==='owl')G.sfx('owl',.35,1.15);}const s=f.a;s.u.fx.value.w=F.ph==='done'||G.sunk?damp(s.u.fx.value.w,0,3,dt):Math.abs(f.y-g.y)<11&&(f.k!=='owl'||f.on||F.ph==='calm')?damp(s.u.fx.value.w,1,4,dt):damp(s.u.fx.value.w,0,4,dt);
    const up=f.on&&near?(f.k==='owl'?5.5:3.8):0;f.vy=damp(f.vy,up+Math.sin(time*2.1+f.ph)*(up?.5:.35),2.5,dt);f.vx=damp(f.vx,Math.sin(time*.8+f.ph)*(up?2.6:1.1),1.6,dt);f.x+=f.vx*dt;f.y+=f.vy*dt;if(Math.abs(f.x)>8.6){f.x=clamp(f.x,-8.6,8.6);f.vx*=-1;}if(f.y>39)f.y=39;
    s.pose(f.x,f.y,f.k==='owl'?(f.vx>0?1:-1):(f.vx>0?-1:1),clamp(-f.vx*.06,-.3,.3),dt,up?1.5:1);s.m.scale.multiplyScalar(f.s);}};
})(window.W);
