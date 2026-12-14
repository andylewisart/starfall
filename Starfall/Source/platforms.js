// Survey the collision surfaces themselves, in world coordinates. Keep
// markers legible as the player drags the map or zooms out to fit a room.
function makeSurvey(map,images){
 const field=document.createElement('div');
 field.className='survey';
 field.innerHTML='<canvas aria-label="Platforms, jewels and gates"></canvas>'+
   '<aside><button type="button" title="Zoom out" aria-label="Zoom out">−</button><button type="button">Fit</button><button type="button" title="Zoom in" aria-label="Zoom in">+</button><button type="button">Find me</button></aside>';
 map.querySelector('footer').before(field);
 const canvas=field.querySelector('canvas'),c=canvas.getContext('2d'),buttons=field.querySelectorAll('button');
 let s,scaleX,focus,span,drag,visible;
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 function zoom(next,x){
   const width=s.deep?5000:s.room.width-(s.room.left||0);
   span=clamp(next,Math.min(1500,width),width);
   if(x!==undefined)focus=x;
   paint();
 }
 function paint(){
   if(!s||field.hidden||!map.open)return;
   const r=s.room,w=field.clientWidth,h=field.clientHeight;
   if(!w||!h)return;
   const dpr=Math.min(2,devicePixelRatio);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   c.scale(dpr,dpr);
   const u=clamp(Math.min(w/72,h/23),11,34);
   const pad=2.2*u,top=2.7*u,base=h-3.7*u;
   const start=s.deep?18200:r.left||0,width=s.deep?5000:r.width-start;
   focus=clamp(focus,start+span/2,start+width-span/2);
   scaleX=(w-2*pad)/span;
   const X=x=>w/2+(x-focus)*scaleX;
   const pads=s.deep?[]:r.platforms.filter(p=>visible(p)&&X(p.x+p.w)>-60&&X(p.x)<w+60);
   const low=s.deep?1900:Math.max(s.y,...pads.map(p=>p.y+(p.drop||0)));
   const high=s.deep?1000:Math.min(s.y,...pads.map(p=>p.y));
   const sy=Math.min((base-top)/Math.max(low-high,500),Math.max(scaleX*1.55,.16));
   const Y=y=>(top+base)/2+(y-(high+low)/2)*sy;
   const rect=(x,y,a,b,r,fill,stroke)=>{
     c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=fill;c.fill();
     if(stroke){c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke()}
   };
   c.textAlign='center';c.textBaseline='middle';
   c.font='bold '+u+'px "Segoe UI",sans-serif';
   const marks=[];
   function label(text,x,y,tint,player=false){
     const width=c.measureText(text).width+u*1.25,height=1.65*u;
     const cx=clamp(x,width/2+5,w-width/2-5);
     let cy=clamp(y-2.35*u,height/2+1,base);
     for(let j=0;j<8&&marks.some(m=>Math.abs(cx-m.cx)<(m.width+width)/2+2&&Math.abs(cy-m.cy)<height+2);j++){
       cy-=height+3;if(cy<height/2)cy=y+1.85*u;
     }
     marks.push({cx,cy,width});
     c.strokeStyle=tint;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(cx,cy);c.stroke();
     rect(cx-width/2,cy-height/2,width,height,height/2,player?tint:'#14142f',tint);
     c.fillStyle=player?'#211432':tint;c.fillText(text,cx,cy);
   }
   const bg=c.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#0b152844');bg.addColorStop(.65,'#0a183d77');bg.addColorStop(1,'#0b0c2ac9');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(const p of pads){
     const x=X(p.x),y=Y(p.y),len=p.w*scaleX;
     if(p.kind==='wave'){
       c.beginPath();c.moveTo(x,y);
       for(let a=0;a<len;a+=12)c.quadraticCurveTo(x+a+6,y+u*.64,x+a+12,y);
       c.strokeStyle='#64e8ff';c.lineWidth=2;c.stroke();continue;
     }
     const color=p.kind==='ice'?'#97efff':['timber','wood','bridge'].includes(p.kind)?'#f8bd86':'#a2f3c1';
     const thickness=clamp(len*.18,.45*u,1.15*u);
     const dy=sy*(p.drop||0),length=Math.hypot(len,dy);
     c.save();c.translate(x,y);c.rotate(Math.atan2(dy,len));
     rect(0,0,length,thickness,[1,1,thickness*.4,thickness*.4],'#162943',color+'aa');
     rect(0,-1,length,Math.max(2,u*.21),1,color);
     c.restore();
   }
   if(s.deep){
     for(const [name,x,y] of [['Pier ↑',18880,1100],['Splash',22930,1430]]){
       if(X(x)>=0&&X(x)<=w&&(name!=='Splash'||!s.cleared))label(name,X(x),Y(y),'#97faff');
     }
     for(const o of s.locks)if(!o.broken){
       const x=X(o.x),y=Y(o.y||o.base);
       rect(x-2,Y(1000),4,Y(1900)-Y(1000),2,'#d697fd99');
       rect(x-u*.55,y-u*.55,u*1.1,u*1.1,u,o.ice?'#9dffff':'#de91ff','#ffffff');
     }
   }else{
   if(s.bells===2&&X(18800)<w&&X(18800)>0)label('Dive ↓',X(18800),Y(660),'#97faff');
   for(const o of r.secrets)if(!o.got){
     const x=X(o.x),y=Y(o.y+65)-u;
     c.save();c.translate(x,y);c.rotate(Math.PI/4);
     rect(-u*.34,-u*.34,u*.68,u*.68,1,'#fb6acc','#ffedfc');c.restore();
   }
   for(const o of r.targets||[])if(o.left&&o.kind!=='falls'){
     c.fillStyle='#ffd36b';c.fillText('✦',X(o.x),Y(o.perch||o.y+114)-u*.67);
   }
   if(s.plume&&!s.thunder){
     const x=X(s.plume.x);
     if(x>0&&x<w)c.drawImage(images['thunderplume.png'],48,0,555,620,x-u,Y(s.plume.y)-2*u,2*u,2.2*u);
   }
   }
   const px=X(s.x),py=Y(s.y);
   if(px>=0&&px<=w){
     label('You are here',px,py,'#ffda79',true);
     rect(px-u*.41,py-u*.84,u*.82,u*.82,u*.41,'#ffbf40','#fffbe9');
   }
   for(const g of r.gates){
     const x=X(g.x),y=Y(g.y);
     if(x<0||x>w||!visible(g)&&g.lock!=='both'&&g.lock!=='trio')continue;
     const color=visible(g)?'#9ce7ff':'#c8bed9';
     rect(x-u*.38,y-1.13*u,.76*u,1.1*u,[u*.4,u*.4,0,0],'#245a94',color);
     label(g.name,x,y-u*.85,color);
   }
   buttons[0].disabled=span>=width;
   buttons[2].disabled=span<=1500;
 }
 buttons[0].onclick=()=>zoom(span*1.55);
 buttons[1].onclick=()=>zoom(s.room.width-(s.room.left||0));
 buttons[2].onclick=()=>zoom(span/1.55);
 buttons[3].onclick=()=>zoom(Math.min(span,3200),s.x);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,focus}};
 canvas.onpointermove=e=>{if(drag){focus=drag.focus+(drag.x-e.clientX)/scaleX;paint()}};
 canvas.onlostpointercapture=()=>{drag=null};
 canvas.onwheel=e=>{e.preventDefault();zoom(span*(e.deltaY>0?1.2:1/1.2))};
 new ResizeObserver(paint).observe(field);
 return {open(state,check){
   field.hidden=false;s=state;visible=check;
   zoom(Math.min(s.room.width,field.clientWidth<650?2300:6900),s.x);
 },hide(){field.hidden=true}};
}
