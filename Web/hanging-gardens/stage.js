(function(G){
  'use strict';
  const {min,max,abs,floor,round,hypot,sin,cos,exp}=Math;
  const {smooth,clamp,rand}=G;
  const approach=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));
  function makeStage(canvas,images,art,sky,world,settings,score){
    const c=canvas.getContext('2d',{alpha:false});
    const w=world,s=w.s;
    const grounds=G.makeGrounds(c,art,w),board=G.makeTableau(c,art,w,images);
    const cast=G.makeCast(c,images,art,w,settings,score);
    const v={x:0,y:0,width:1600,height:900,sunX:0,sunY:0,focus:-1};
    let last=-10,r=16/9,focus=null,ratio,restY=s.y,centerX,centerY,zoom=0,writing=null;
    let impulse=0,flashed=-100,lookDown=0;
    // At rest on a high lip, include the actual landing ahead, even on
    // a wide phone. Prefer an adjacent step to a distant valley floor.
    function landingDrop(){
      const p=s.floor;
      if(!p||s.room||abs(s.vx)>180||s.t-s.landed<.16)return 0;
      const edge=s.face>0?p.end:p.x;
      if(abs(s.x-edge)>515)return 0;
      let best=Infinity,drop=0;
      for(const q of w.land){
        if(q===p||!w.active(q))continue;
        const gap=s.face>0?q.x-edge:edge-q.end;
        const span=s.face>0?q.end-edge:edge-q.x;
        if(gap>471||span<55)continue;
        const dy=q.y-p.y;
        const rank=abs(dy)+max(0,gap)*.42;
        if(rank<best){drop=dy;best=rank;}
      }
      return drop<173?0:clamp(drop,0,1075);
    }
    function event(k,x) {
      cast.event(k,x);
      if(k==='enter'){writing=x;focus=null;}
      if(k==='return')last=-10;
      if(k==='bump')impulse=9;
      if(k==='solved'){
        impulse=x===2?13:5;flashed=s.t;
      }
    }
    function frame(dt,force=false){
      const far=last<0||hypot(centerX-s.x,centerY-s.y)>2050;
      const resizing=ratio!==r,lock=force||resizing||far;
      ratio=r;
      const p=w.puzzles[writing],center=p?.b.center;
      if(!s.room&&p&&(!p.done||s.t-p.solvedAt>1.32||abs(s.x-center)>733))writing=null;
      if(s.room)writing=s.room.id;
      const next=writing!=null?w.puzzles[writing]:null, target=next?1:0;
      zoom=lock?target:approach(zoom,target,target?10.9:6.7,dt);
      if(abs(zoom-target)<.001)zoom=target;
      v.zoom=zoom;
      const portrait=r<1.05;
      const drop=landingDrop();
      lookDown=lock?drop:approach(lookDown,drop,drop>0?3.9:5.4,dt);
      const base=max(portrait?1000:907,1060/r,Math.min(1400,lookDown/.395),lookDown/.472);
      const puzzle=max(1045,1620/r);
      v.height=base+(puzzle-base)*zoom;v.width=v.height*r;
      const x1=s.x+clamp(v.width*.119,120,216)+clamp(s.vx*.095,-113,58);
      if(lock||s.floor)restY=s.y;
      else if(!s.miss)restY=clamp(restY,s.y-198,s.y+207);
      const above=min(v.height*(portrait?.092:.193),v.height*.269-lookDown);
      let y1=restY+(s.y-restY)*(s.vy<0?.46:.79)-above;
      if(s.miss)y1=centerY;
      const tx=next?next.b.center:x1;
      const ty=next?660-v.height*(portrait?.072:.261):y1;
      centerX=lock?tx:approach(centerX,tx,next?8.4:7.81,dt);
      centerY=lock?ty:approach(centerY,ty,next?10.3:s.vy>0?10:7.2,dt);
      if(!next&&!s.miss){
        centerX=clamp(centerX,s.x-v.width*.312,s.x+v.width*.312);
        centerY=clamp(centerY,s.y-v.height*.301,s.y+v.height*.19);
      }
      // No motion beyond the playable ends. Follow upper and lower landings
      // directly rather than clinging to the ledge that started a jump.
      v.x=clamp(centerX-v.width*.5,-79,G.W-v.width+70);
      v.y=centerY-v.height*.5;
      impulse*=exp(-11*dt);
      if(!settings.reduced&&impulse>.04){
        v.x+=cos(s.t*67)*impulse;v.y+=sin(s.t*72)*impulse;
      }
    }
    function pointer(pos){focus=pos;}
    function toWorld(f){return {x:v.x+f.x*v.width,y:v.y+f.y*v.height};}
    function focusTarget(){return w.target();}
    function hoverTarget(){
      if(!s.room)return null;
      if(focus&&s.t-focus.t<2.5&&!w.held.has('left')&&!w.held.has('right')){
        const q=w.aim(toWorld(focus));if(q)return q;
      }
      return null;
    }
    function size(W,H){
      r=W/H;
      const quality=min(max(1,devicePixelRatio||1),2,1980/W,1320/H,Math.sqrt(2350000/(W*H)));
      const ww=round(W*quality),hh=round(H*quality);
      if(ww===canvas.width&&hh===canvas.height)return;
      canvas.width=ww;canvas.height=hh;
    }
    function draw(force=false) {
      const dt=clamp(s.t-last,0,.085);
      frame(dt,force);last=s.t;
      c.resetTransform();c.scale(canvas.width/v.width,canvas.height/v.height);
      c.imageSmoothingQuality='medium';
      const light=sky.draw(c,v,s);
      v.sunX=light.sunX;v.sunY=light.sunY;v.focus=focusTarget()?.i??-1;
      v.hover=hoverTarget()?.i??-1;
      c.save();c.translate(-v.x,-v.y);
      if(zoom>.01)pool(c,v.x+.5*v.width,386,1181,650,'#270f39',.41*zoom);
      grounds.draw(v,light);board.draw(v,light,score.now,v.focus);
      grounds.loot();cast.draw(v,light,score.now);c.restore();
      if(!settings.reduced&&s.t-flashed<.87){
        const p=w.puzzles[s.lastRoom];
        if(p)G.glow(c,p.b.center-v.x,425-v.y,1149,787,'#ffd679',.4*(1-smooth((s.t-flashed)/.87)));
      }
      if(s.miss){
        c.save();c.fillStyle='#e2f6ff';c.globalAlpha=sin(Math.PI*s.miss/.39)*.53;
        c.fillRect(0,0,v.width,v.height);c.restore();
      }
      return v;
    }
    return {size,draw,v,toWorld,pointer,event,focusTarget};
  }
  function trailMap(canvas,w,art,images){
    const c=canvas.getContext('2d'),{s}=w;
    // A long flight between two shores folds up on paper: [last shore, next shore].
    const fold=G.route?.fold,gap=fold?fold[1]-fold[0]:0,flat=x=>gap&&x>fold[0]?Math.max(fold[0],x-gap):x;
    let x=flat(s.x),y=s.y,zoom=1,width,height,scale,cx,cy;
    const mouse=new Map();
    function screen(x,y){return [width/2+(flat(x)-cx)*scale,height/2+(y-cy)*scale];}
    function label(text,x,y,size,col,align='center'){
      c.save();c.textAlign=align;c.font='800 '+size+'px Nunito, sans-serif';
      c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#110e2c';c.strokeText(text,x,y);
      c.fillStyle=col;c.fillText(text,x,y);c.restore();
    }
    function icon(key,x,y,w){
      const im=art.icon(key),h=w*im.height/im.width;
      c.drawImage(im,x-w/2,y-h/2,w,h);
    }
    function haze(){
      // A few discontinuous flecks give a bearing without drawing an
      // unreachable destination, its exact height or a chain of steps.
      for(let j=0;j<98;j++){
        const u=rand(j)*width,v=rand(j+23)*height;
        pool(c,u,v,1.7,1.7,'#ffe0b8',rand(j)*.7);
      }
      for(const p of w.land){
        if(s.revealed[p.id]||p.when&&!w.active(p))continue;
        const [a,b]=screen(p.mx,p.y);
        if(a< -300||a>width+300)continue;
        for(let i=0;i<12;i++){
          const j=rand(p.mx+i),z=rand(p.mx+2.267*i);
          pool(c,a+(j-.5)*p.w*scale,b+119*(z-.5),54+j*75,55+25*z,i%3?'#8873c4':'#8ccffa',.17);
        }
      }
      for(const a of [...w.gems,...w.ribbons]){
        const p=w.byId[a.home];
        if(a.got||s.revealed[p.id]||fold&&p.kind==='air')continue;
        const door=G.doors.find(d=>d.top===p.id);
        const [xx,yy]=screen(door?.x||a.x+sin(a.x)*171,door?door.y-562:p.y+129*cos(p.x));
        if(xx<6||xx>width-6)continue;
        const uy=clamp(yy,22,height-24);
        pool(c,xx,uy,96,51,door?'#ab8cf8':'#c4cef6',.38);
        twinkle(c,xx,uy,door?17:13,.17,door?'#efa2ff':'#ffeb96');
        if(door&&s.revealed[door.spot]&&!s.team.includes(door.kind)&&zoom>.62){
          label('Return with '+G.names[door.kind],clamp(xx,72,width-72),uy+19,12,'#ffe2ff');
        }
      }
    }
    function draw(){
      const r=canvas.getBoundingClientRect();
      width=r.width;height=r.height;
      if(width<2||height<2)return;
      const k=min(devicePixelRatio||1,2);
      canvas.width=round(k*width);canvas.height=round(k*height);c.scale(k,k);
      scale=zoom*min(width/(width<641?1980:3840),height/1720);
      const wide=G.W-gap,half=min(wide/2,width/(2*scale));
      cx=clamp(x,half-86,wide+86-half);cy=clamp(y,-732,1040);
      const paper=images['vellum.png'];
      const corner=min(width*.27,height*.38,213);
      // Preserve the little compass and vines at any map aspect ratio.
      for(const [sx,sw,dx,dw] of [[0,412,0,corner],[412,940,corner,width-2*corner],[1352,320,width-corner,corner]]){
        for(const [sy,sh,dy,dh] of [[0,320,0,corner],[320,301,corner,height-2*corner],[621,320,height-corner,corner]]){
          c.drawImage(paper,sx,sy,sw,sh,dx,dy,dw,dh);
        }
      }
      c.save();c.beginPath();c.rect(8,8,width-16,height-16);c.clip();
      haze();
      const names=[];
      c.save();c.translate(width/2,height/2);c.scale(scale,scale);c.translate(-cx,-cy);
      const cam={sunX:cx-1480,sunY:cy-980};
      for(const p of w.land){
        if(!w.active(p)||!s.revealed[p.id])continue;
        const [a,b]=screen(p.mx,p.y);
        if(a< -p.w*scale||a>width+p.w*scale)continue;
        if(p.type==='spring')art.stamp(c,cam,s.open.falls!=null?'glacier':'cascade',p.mx,649,411);
        else if(gap&&p.x>fold[0]){c.save();c.translate(-gap,0);art.bank(c,cam,p);c.restore();}
        else art.bank(c,cam,p);
      }
      G.route?.map?.(c,w,art,cam);
      c.restore();
      for(const p of w.land){
        if(!w.active(p)||!s.revealed[p.id])continue;
        const [u,v]=screen(p.x,p.y),span=p.w*scale;
        if(u>width||u+span<0)continue;
        c.fillStyle=p.type==='ice'?'#91dbfc':p.when?'#ffdb83':p.type==='grass'?'#95d9ad':'#d7c2a7';
        c.fillRect(u,v-1,span,2.2);
        if(p.area&&!names.some(name=>name[0]===p.area)&&span>106)names.push([p.area,u+span*.5,v+44*zoom+18]);
      }
      for(const [name,u,v] of names)if(zoom>.67)label(name,u,v,13,'#dbd6ed');
      for(const [id,dx,obj,n] of G.route?.icons||[['hill',998,'closed',31],['perch',390,'wings',31],
        ['rook',546,'house',28],['seed',784,'happy',67],['arch',620,'house',31],
        ['pool',350,'dolphin',39],['nest',295,'nest',29],['welcome',500,'plume',40],['peak',530,'flake',37]]){
        const p=w.byId[id];
        if(!s.revealed[id]||zoom<.49)continue;
        const [a,b]=screen(p.x+dx,p.y);icon(obj,a,b-clamp(zoom,.72,1.8)*40,n*clamp(zoom,.72,1.8));
      }
      for(const [items,key,size] of [[w.stars,'star',11],[w.gems,'jewel',15],[w.ribbons,'heart',23]]){
        for(const item of items){
          if(item.got||!s.revealed[item.home]||!w.active(w.byId[item.home]))continue;
          const [u,v]=screen(item.x,item.y);icon(key,u,v-3,clamp(size*zoom,7,size*1.69));
        }
      }
      for(const p of w.puzzles){
        if(!s.revealed[(G.route?.rooms||['loom','thread','bell'])[p.id]])continue;
        const [u,v]=screen(p.b.center,440);
        icon(G.route?.badges?.[p.id]||(G.route?'sluice':p.id===2?'bell':p.id===1?'receiver':'open'),u,v,33);
        if(zoom>.7)label(p.b.name+(p.done?' ✓':''),u,v-44,14,'#ffec9e');
      }
      for(const q of G.doors)if(s.visit&&s.revealed[q.spot]){
        const [u,v]=screen(q.x,q.y);
        if(s.open[q.key]==null&&s.team.includes(q.kind))label(G.names[q.kind],u,v+29,13,G.colors[q.kind]);
      }
      const [a,b]=screen(s.x,s.y);
      if(a>1&&a<width-1&&b>2&&b<height+30){
        pool(c,a,b-14,38,38,'#ff936a',.73);
        c.fillStyle='#ff8260';c.strokeStyle='#fff8da';c.lineWidth=2;
        c.beginPath();c.arc(a,b-18,8,0,2*Math.PI);c.moveTo(a-5,b-8);c.lineTo(a,b-2);c.lineTo(a+5,b-8);c.fill();c.stroke();
        const h=clamp(a,35,width-35);
        c.save();c.beginPath();c.arc(h,b-44,18,0,Math.PI*2);c.fillStyle='#8a4425';c.fill();c.clip();
        c.drawImage(images['expressions.png'],42,7,397,407,h-22,b-66,43,43);c.restore();
        c.beginPath();c.arc(h,b-44,18,0,Math.PI*2);c.strokeStyle='#ffe38e';c.stroke();
        label('Lorelei',h,b-71,14,'#fffbc8');
      }
      c.restore();
      x=cx;y=cy;
    }
    function find(){x=flat(s.x);y=s.y-140;zoom=1;draw();}
    function pinch(f){zoom=clamp(zoom*f,.34,3.25);draw();}
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);mouse.set(e.pointerId,[e.clientX,e.clientY]);};
    canvas.onpointermove=e=>{
      const p=mouse.get(e.pointerId);
      if(!p||!scale)return;
      const q=[e.clientX,e.clientY];mouse.set(e.pointerId,q);
      if(mouse.size===1){x-=(q[0]-p[0])/scale;y-=(q[1]-p[1])/scale;draw();}
      else{
        const other=[...mouse.values()].find(a=>a!==q);
        const dist=z=>hypot(z[0]-other[0],z[1]-other[1]);
        pinch(clamp(dist(q)/max(1,dist(p)),.82,1.18));
      }
    };
    canvas.onlostpointercapture=e=>mouse.delete(e.pointerId);
    canvas.onwheel=e=>{e.preventDefault();pinch(e.deltaY>0?.85:1.17);};
    return {find,draw,pinch,pan(dx,dy){x+=dx*230/zoom;y+=dy*230/zoom;draw();}};
  }
  Object.assign(G,{makeStage,trailMap});
})(globalThis.Garden||={});
