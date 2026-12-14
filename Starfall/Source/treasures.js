// Count real placements. A star lost to an owl remains discovered.
const treasures=(()=>{
 const runs=new WeakMap();
 function read(s){
   let r=runs.get(s);
   if(!r){
     r={stars:s.rooms.flatMap(room=>room.stars),jewels:s.rooms.flatMap(room=>room.secrets),trail:[],at:-10};
     runs.set(s,r);
   }
   r.gold=r.stars.length>0&&r.stars.every(o=>o.got);
   r.prism=r.jewels.length>0&&r.jewels.every(o=>o.got);
   return r;
 }
 function summary(s){
   const r=read(s);
   const count=items=>items.filter(o=>o.got).length+'/'+items.length;
   return '★ '+count(r.stars)+(r.gold?'  Star cape ✓':' stars')+'   ·   ◆ '+count(r.jewels)+(r.prism?'  Ruby tiara ✓':' jewels');
 }
 function draw(c,s,img){
   const r=read(s);
   s.regalia=(r.gold?1:0)+(r.prism?2:0);
   if(!s.regalia)return;
   if(r.gold&&!r.shone||r.prism&&!r.crowned){
     r.shone=r.gold;r.crowned=r.prism;r.at=s.t;
     r.title=r.gold&&r.prism?'All treasures found!':r.gold?'Star cape unlocked!':'Ruby tiara unlocked!';
   }
   const size=img.width/4;
   function charm(x,y,col,row,w){
     c.drawImage(img,col*size,row*size,size,size,x-w/2,y-w/2,w,w);
   }
   c.save();
   if(r.gold){
     const last=r.trail.at(-1);
     if(!last||s.t-last.t>.065)r.trail.push({x:s.x,y:s.y-25,t:s.t});
     while(r.trail.length&&s.t-r.trail[0].t>.52)r.trail.shift();
     for(const p of r.trail){
       const k=1-(s.t-p.t)/.52;c.globalAlpha=.9*k;
       charm(p.x+12*Math.sin(p.t*15),p.y-25*(1-k),3,3,5+16*k);
     }
     c.globalAlpha=1;
   }
   const age=s.t-r.at;
   if(r.prism&&age<3)charm(s.x,s.y-164,3,3,18);
   if(age<3.4){
     c.globalAlpha=Math.min(1,(3.4-age)*3);
     c.font='bold 31px Georgia';c.textAlign='center';c.lineWidth=7;c.lineJoin='round';
     c.strokeStyle='#261330';c.fillStyle='#fff1a8';
     const x=s.camX+640,y=s.camY+210;
     c.strokeText(r.title,x,y);c.fillText(r.title,x,y);
     for(let i=0;i<14;i++)charm(x-240+37*i,y-65*Math.sin(i*4+age*2),3,3,18);
   }
   c.restore();
 }
 return {summary,draw};
})();
if(typeof module!=='undefined')module.exports=treasures;
