// Optional encounters. Scouts steal a star on contact. Stone owls wind
// up a low spell that can be jumped. A single wand hit returns any loot.
function makePatrols(level,s,sound,placements){
 // Each placement is anchored to the surface below it.
 const posts=placements||(level===1?[
   [[3310,610],[4520,416,1]],[],
   [[1000,635],[3180,515,1],[4910,618]],
   [[1060,595],[2030,835,1],[4450,955]],
   [[1020,1210],[2810,1085,1],[3890,830]],
   [[1100,644],[2860,510,1],[3890,728]]
 ]:[
   [[1920,775],[4890,875,1]],
   [[430,2040],[4160,1340,1],[5810,845]],
   [[2430,1085],[5610,1375,1]],
   [[1440,1765,1],[3390,1265]],
   [[1670,905],[4210,1072,1]],
   [[4110,1302]],[[1890,915]]
 ]);
 for(const room of s.rooms){
   room.foes=posts[room.id].map(([anchor,base,stone])=>({
     anchor,base,stone,x:anchor,y:base-93,kind:'scout',left:1,charge:0,rest:0,loot:0
   }));
 }
 function arrive(){
   s.owls=s.room.foes;
   for(const o of s.owls){
     o.shot=null;o.charge=0;o.pending=false;o.rest=s.t+.75;
   }
 }
 function target(){
   return s.owls.find(o=>o.left&&!o.pending&&Math.abs(o.x-s.x)<338&&Math.abs(o.y-s.y+75)<160);
 }
 function strike(o){
   if(!o.left)return;
   o.left=0;o.hitAt=s.t;o.shot=null;o.pending=false;
   s.stars+=1+o.loot;sound('owlHit');
   s.effects.push({x:o.x,y:o.y,t:s.t,type:'star'});
 }
 function tick(dt){
   for(const o of s.owls){
     if(!o.left)continue;
     const dx=s.x-o.anchor,t=s.t;
     if(s.thunder&&Math.abs(s.x-o.x)<110&&Math.abs(s.y-o.base)<230){
       strike(o);continue;
     }
     if(!o.stone){
       const phase=1.85*t+o.anchor;
       o.x=o.anchor+Math.sin(phase)*108;
       o.y=o.base-152+Math.cos(phase)*82;
     }
     if(Math.abs(dx)>640||Math.abs(s.y-o.base)>380){
       o.shot=null;o.charge=0;continue;
     }
     if(o.stone&&!o.shot&&t>o.rest){
       if(o.charge===0){
         if(Math.abs(s.y-o.base)>122||Math.abs(dx)>495)continue;
         o.face=dx>0?1:-1;sound('owlCharge');
       }
       o.charge=Math.min(1,o.charge+dt/1.1);
       if(o.charge===1){
         o.shot={x:o.x,y:o.base-50,dir:o.face};o.charge=0;o.rest=t+3.1;sound('owlShot');
       }
     }
     const hazard=o.stone?o.shot:o;
     if(!hazard)continue;
     if(o.stone){
       hazard.x+=dt*245*hazard.dir;
       if(Math.abs(hazard.x-o.anchor)>520){o.shot=null;continue}
     }
     if(o.pending||(!o.stone&&o.loot)||Math.abs(s.x-hazard.x)>45||Math.abs(s.y-51-hazard.y)>51)continue;
     if(!o.stone&&t<o.rest)continue;
     o.shot=null;o.rest=t+3;
     if(s.thunder){sound('deflect');continue}
     if(s.stars&&!o.loot){s.stars--;o.loot=1}
     s.effects.push({x:s.x,y:s.y-55,t,type:'star'});sound('bump');
   }
 }
 return {arrive,target,strike,tick};
}
function drawPatrols(c,s,watcher,relics,glow,twinkle){
 for(const o of s.owls){
   const {x,y,base,left,charge,shot,stone}=o;
   if(Math.abs(x-s.camX-640)>1220)continue;
   if(stone){
     relics.sentry(x,base+3,s.t,charge,left?0:1,charge?o.face:s.x>x?1:-1);
     if(shot)relics.shot(shot.x,shot.y,s.t);
   }else if(left||s.t-o.hitAt<.56){
     c.save();c.translate(x,y);watcher(o,s.t,125,!!o.loot);c.restore();
   }
   if(left&&o.loot){
     glow(x,y-80,34,'#ffae26');twinkle(x,y-80+4*Math.sin(s.t*5),15,'#fff3a7');
   }
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={makePatrols};
