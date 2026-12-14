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
   room.foes=posts[room.id].map(([anchor,base,variant])=>({
     anchor,base,stone:variant===1,bat:variant==='bat',x:anchor,y:base-93,kind:'scout',left:1,charge:0,rest:0,loot:0
   }));
 }
 let recoverUntil=0;
 function arrive(){
   recoverUntil=0;
   s.owls=s.room.foes;
   for(const o of s.owls){
     o.shot=null;o.charge=0;o.pending=false;o.rest=s.t+.75;
   }
 }
 function target(){
   return s.owls.find(o=>o.left&&!o.pending&&Math.abs(o.x-s.x)<338&&Math.abs(o.y-s.y+75)<160);
 }
 function strike(o,dragon){
   if(!o.left)return;
   if(o.bat&&!s.thunder){
     // Judge the spell at cast time. Swapping during flight can't change it.
     o.pending=false;o.reaction=s.t;
     if(dragon==='bubble'){
       o.bounced=s.t;sound('pop');
       return;
     }
     if(dragon!=='water'&&!o.wounded){
       o.wounded=true;o.frozenUntil=dragon==='ice'?s.t+2.2:0;
       o.rest=s.t+.7;sound(dragon==='ice'?'frost':'bump');
       return;
     }
   }
   o.left=0;o.hitAt=s.t;o.shot=null;o.pending=false;
   s.stars+=1+o.loot;sound(o.bat?dragon==='water'?'watercall':'pop':'owlHit');
   s.effects.push({x:o.x,y:o.y,t:s.t,type:'star'});
 }
 function tick(dt){
   for(const o of s.owls){
     if(!o.left)continue;
     const dx=s.x-o.anchor,t=s.t;
     if(s.thunder&&Math.abs(s.x-o.x)<110&&Math.abs(s.y-o.base)<230){
       strike(o);continue;
     }
     if(o.bat){
       if(s.type==='water'&&s.surf&&Math.abs(s.x-o.x)<130&&Math.abs(s.y-o.y-60)<118){
         strike(o,'water');continue;
       }
       if(o.frozenUntil>t){o.pausedTime=(o.pausedTime||0)+dt;continue;}
       const phase=2.4*(t-(o.pausedTime||0))+o.anchor;
       o.x=o.anchor+Math.sin(phase)*131;
       o.y=o.base-130+Math.sin(2*phase)*62;
     }else if(!o.stone){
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
     if(o.pending||Math.abs(s.x-hazard.x)>45||Math.abs(s.y-51-hazard.y)>51)continue;
     if(!o.stone&&t<o.rest)continue;
     o.shot=null;o.rest=t+3;
     if(s.thunder){sound('deflect');continue}
     if(t<recoverUntil||s.finish)continue;
     recoverUntil=t+1.35;
     // Use the normal airborne physics. Steering can soften the shove, and
     // a lower ledge can catch the player if the hit knocks them over an edge.
     const away=o.stone?hazard.dir:Math.sign(s.x-o.x)||-s.face;
     s.vx=away*1150;s.vy=Math.min(s.vy,-465);s.ground=null;
     s.skid=s.turn=1;s.bumpAt=t;
     if(s.stars&&!o.loot){s.stars--;o.loot=1}
     s.effects.push({x:s.x,y:s.y-55,t,type:'star'});sound('bump');
   }
 }
 return {arrive,target,strike,tick};
}
function drawBat(c,s,o,art,glow,twinkle){
 const frozen=s.t<o.frozenUntil,blink=s.t-o.reaction<.36;
 const flap=frozen?-.5:Math.sin(17*s.t);
 const fade=o.left?1:Math.max(0,1-(s.t-o.hitAt)/.42);
 c.save();c.translate(o.x,o.y);c.globalAlpha=fade;
 c.scale((s.x>o.x?-1:1)*fade,fade);c.rotate(.09*flap+(1-fade)*1.2);
 for(const d of [-1,1]){
   c.save();c.translate(19*d,1);c.rotate(-d*(.39+flap*.69));
   c.drawImage(art,d>0?50:657,751,560,380,d===1?-6:-66,-21,72,49);c.restore();
 }
 c.drawImage(art,blink||frozen||!o.left?640:0,18,610,655,-44,-51,88,95);
 if(frozen){
   glow(0,0,80,'#5defff',.74);
   for(let j=0;j<5;j++)twinkle(j*21-41,Math.cos(j*5)*34,8,'#d2ffff');
 }
 if(o.wounded&&o.left)twinkle(0,-58,10,'#ffe57b');
 const f=(s.t-o.bounced)/.46;
 if(f>=0&&f<1){
   c.globalAlpha=1-f;c.strokeStyle='#ffc2f4';c.lineWidth=3;
   c.beginPath();c.arc(-32-85*f,-10-73*Math.sin(f*2.7),18,0,2*Math.PI);c.stroke();
 }
 c.restore();
}
function drawPatrols(c,s,watcher,relics,glow,twinkle,bat){
 for(const o of s.owls){
   const {x,y,base,left,charge,shot,stone}=o;
   if(Math.abs(x-s.camX-640)>1220)continue;
   if(stone){
     relics.sentry(x,base+3,s.t,charge,left?0:1,charge?o.face:s.x>x?1:-1);
     if(shot)relics.shot(shot.x,shot.y,s.t);
   }else if(o.bat){
     if(left||s.t-o.hitAt<.42)drawBat(c,s,o,bat,glow,twinkle);
   }else if(left||s.t-o.hitAt<.56){
     c.save();c.translate(x,y);watcher(o,s.t,125,!!o.loot);c.restore();
   }
   if(left&&o.loot){
     glow(x,y-80,34,'#ffae26');twinkle(x,y-80+4*Math.sin(s.t*5),15,'#fff3a7');
   }
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={makePatrols};
