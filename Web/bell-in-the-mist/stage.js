// The camera, and a very small dragon with a very heavy job.
(function(G){
  'use strict';
  const {min,max,abs,round,hypot,sin,cos,exp,PI}=Math;
  const {smooth,clamp,glow,contact,rand}=G;
  const approach=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));

  function makePebble(c,art,w,images,settings){
    const {s,peb:P}=w,pen=G.painter(images,settings),g=pen.g;
    let joy=0,squash=0,was='';
    return function(cam,line){
      if(s.visit&&P.mode!=='rest')return;
      const t=s.t,k=.6,x=P.x,y=P.y,dir=-P.face;          // the painting faces left
      if(abs(x-s.x)>2600)return;
      const talk=line?.speaker==='Pebble'?line.mouth:0,happy=P.mode!=='hold';
      const go=P.mode==='follow'?min(1,abs(P.vx||0)/330):0,air=P.air,sit=P.mode==='sit'||P.mode==='hold';
      if(was!==P.mode){if(P.mode==='sit')squash=1;was=P.mode;}
      squash*=.9;joy=approach(joy,t-(P.joy??-9)<1.6?1:0,8,1/60);
      const a=P.walk,run=sin(a*2),hop=joy*abs(sin(t*9))*22;
      const strain=P.mode==='hold'?1.6*sin(t*31):0;
      const rock=(sin(t*3.2)*1.5+go*5*sin(a*4)-air*4)+squash*16+(sit?5:0);
      const put=(key,ox,oy,width,r=0)=>art.stamp(g,cam,key,ox*dir*k+strain*k*.4,oy*k-hop,k*width,r*dir,dir);
      const stride=go*.55,legA=run*stride,legB=-run*stride;
      const lift=n=>-max(0,n)*20*go,tuck=air*.62;
      const oldX=cam.sunX,oldY=cam.sunY;cam.sunX-=x;cam.sunY-=y;
      pen.begin();
      put('tail',63,-56+rock,139,.12*sin(t*3)+.24*go*sin(a*2+1)-.3*air+(sit?.06:0));
      put('hip',22,-78+lift(run)-air*8,95,legB*.9+tuck);
      put('paw',-46,-79+lift(-run)-air*10,82,legA-tuck);
      put('belly',5,-89+rock,187,.03*cos(t*3)+.05*go*sin(a*4+1)-.1*air);
      put('hip',61,-77+lift(-run)-air*8,96,legA*.9+tuck);
      put('paw',-7,-79+lift(run)-air*14,84,legB-tuck);
      put(G.pebbleFace(line?.key,t,talk,happy),-65,-121+rock*1.2-4*talk,148,.05*sin(t*2.6)-.03*talk+.07*go*sin(a*4)+.1*air);
      cam.sunX=oldX;cam.sunY=oldY;
      const heavy=P.mode==='sit'||P.mode==='hold'||P.mode==='leap'&&P.goal;
      if(!air)contact(c,cam,x,y,52,9,.8);
      if(heavy){
        const b=.5+.5*sin(t*4.4);
        glow(c,x,y-34,112+16*b,92+12*b,'#a34dff',.52);glow(c,x,y,132,26,'#b353ff',.8);
      }
      pen.show(c,cam,x,y,1);
      if(heavy&&!air){
        // Grit and crystals drift round him, always sinking.
        for(let j=0;j<7;j++){
          const u=(t*.5+rand(j))%1,q=j*2.4+t*1.3,rr=62+16*rand(j);
          const px=x+cos(q)*rr,py=y-92+u*84;
          c.save();c.translate(px,py);c.rotate(q);c.globalAlpha=sin(PI*u);c.fillStyle=j%2?'#d9a9ff':'#8f63c9';
          c.beginPath();c.moveTo(0,-6);c.lineTo(4,0);c.lineTo(0,6);c.lineTo(-4,0);c.fill();c.restore();
        }
        if(squash>.05)glow(c,x,y,250*(1.3-squash),36,'#d9b0ff',squash);
      }
      if(P.mode==='leap'&&P.goal)for(let j=1;j<5;j++)glow(c,x+P.face*-16*j,y-44+6*j,34-5*j,30-4*j,'#b567ff',.4);
    };
  }

  // Pip, hanging on the bell rope. Tired between tugs, wide awake the moment
  // somebody comes up the stair.
  function makeRinger(c,w,images,settings){
    const {s}=w,pen=G.painter(images,settings);
    let awake=0;
    return function(cam,bell){
      if(bell.free||s.visit||s.x<19800)return;
      const t=s.t,seen=s.x>22560,here=s.floor?.id==='crag';
      awake=approach(awake,here?1:seen?.7:0,5,1/60);
      const pull=bell.tug<1.05?sin(PI*bell.tug/1.05):0,hop=here?abs(sin(t*7))*17:0;
      const top=[bell.hx-sin(bell.swing)*150,bell.hy+cos(bell.swing)*150];
      const x=bell.hx-10+7*sin(t*1.6)*(1-awake),y=bell.y-74+pull*17+3*sin(t*2.3)-hop;
      // The rope runs past Pip's hands and ends in a knot.
      c.save();c.lineCap='round';
      for(const [wd,col,dash] of [[8,'#5b341f',0],[5.5,'#c08a4c',0],[2,'#f1cf8f',1]]){
        c.lineWidth=wd;c.strokeStyle=col;c.setLineDash(dash?[7,7]:[]);
        c.beginPath();c.moveTo(...top);c.quadraticCurveTo((top[0]+x)/2+5*sin(t*1.6),(top[1]+y)/2,x+16,y+34);c.stroke();
      }
      c.restore();
      pool(c,x+16,y+38,8,9,'#c08a4c',1);
      contact(c,cam,x,bell.y,34,7,.5);
      glow(c,x,y,120,112,'#ff9acc',.2+.16*awake);
      pen.begin();
      pen.rig.dragon({dx:0,dy:0,type:'bubble',t:t*(.55+.45*awake),dface:-1,joy:.05+.85*awake,flap:t*(3.5+8*pull+7*awake),
        huddle:.85*(1-awake)*(1-pull),blow:0,puff:0,chat:0,mouth:here?.5+.5*sin(t*9):0});
      pen.show(c,cam,x,y,1.16);
      // A hand up at last: small sparks fly off a wave.
      if(here)for(let j=0;j<3;j++)twinkle(c,x-46-14*j,y-52-16*sin(t*8+j),8*abs(sin(t*6+j)),t,'#ffd3ee',.9);
    };
  }

  function makeStage(canvas,images,art,sky,world,settings,score){
    const c=canvas.getContext('2d',{alpha:false}),w=world,s=w.s;
    const place=G.makeScenery(c,art,w,images),pebble=makePebble(c,art,w,images,settings),ringer=makeRinger(c,w,images,settings);
    const cast=G.makeCast(c,images,art,w,settings,score);
    const float=makePipFloat(c,w,settings,()=>{});
    const v={x:0,y:0,width:1600,height:900,sunX:0,sunY:0,focus:-1};
    let last=-10,r=16/9,focus=null,ratio,restY=s.y,cx,cy,zoom=0,fly=0,room=null,impulse=0,flash=-100,down=0,bubble=0;
    const puffs=[];
    function landingDrop(){
      const p=s.floor;
      if(!p||s.room||s.fly||p.kind==='root'||abs(s.vx)>190||s.t-s.landed<.16)return 0;
      const edge=s.face>0?p.end:p.x;
      if(abs(s.x-edge)>515)return 0;
      let best=Infinity,drop=0;
      for(const q of [...w.land,...w.stones]){
        if(q===p||!w.active(q))continue;
        const gap=s.face>0?q.x-edge:edge-q.end,span=s.face>0?q.end-edge:edge-q.x;
        if(gap>471||span<55)continue;
        const dy=q.y-p.y,rank=abs(dy)+max(0,gap)*.42;
        if(rank<best){drop=dy;best=rank;}
      }
      return drop<173?0:clamp(drop,0,700);
    }
    function dust(x,y,n,color,wide=60,rise=40){
      if(puffs.length<60)puffs.push({x,y,n,color,wide,rise,at:s.t});
    }
    function event(k,o){
      cast.event(k,o);
      if(k==='enter')focus=null;
      if(k==='return'){last=-10;float.clear();}
      if(k==='bump')impulse=9;
      if(k==='thud'){impulse=max(impulse,7);dust(o.mx??s.x,o.y??s.y,16,'#cfa9e8',(o.w||200)*.6,30);}
      if(k==='snap'){impulse=max(impulse,o.big?12:3.5);dust(o.x,o.y+18,o.big?22:9,'#d7b18a',o.big?120:58,24);}
      if(k==='strain')impulse=max(impulse,5);
      if(k==='crack')dust(o.x,o.y+20,4,'#dcbf9c',34,16);
      if(k==='grip'){impulse=max(impulse,4);dust(o.end,o.yb,12,'#ffe59a',50,46);}
      if(k==='grow')dust(o.x,o.y+20,12,'#fff0b0',54,64);
      if(k==='solved'){impulse=o===2?11:6;flash=s.t;}
    }
    function frame(dt,force=false){
      const lock=force||last<0||ratio!==r||hypot(cx-s.x,cy-s.y)>2050;
      ratio=r;
      const portrait=r<1.05;
      if(s.room)room=s.room;
      zoom=lock?(s.room?1:0):approach(zoom,s.room?1:0,s.room?5.2:4.2,dt);
      if(zoom<.002&&!s.room){zoom=0;room=null;}
      fly=lock?(s.fly?1:0):approach(fly,s.fly?1:0,1.9,dt);
      const drop=landingDrop();
      down=lock?drop:approach(down,drop,drop>0?3.9:5.4,dt);
      const base=max(portrait?1000:907,1060/r,min(1400,down/.395),down/.472);
      const air=max(1010,1240/r);
      let h=base+(air-base)*fly;
      const [mid,wide,tall]=room?[[520,1500,900],[430,2300,1180],[345,2200,1230]][room.id]:[0,0,0];
      // On an upright phone a whole puzzle would shrink to a stamp. Follow her.
      // Four Feet holds still, so it can still show Pebble and every bed.
      const big=portrait?max(1250,(room?.id===0?1340:980)/r):max(tall,wide/r);
      if(room)h+=(big-h)*zoom;
      v.height=h;v.width=h*r;v.zoom=zoom;
      const lead=s.floor?.kind==='root'?.17:.119;
      const x1=s.x+clamp(v.width*lead,120,260)*(s.face<0&&!s.fly?.25:1)+clamp(s.vx*.095,-113,62)+fly*v.width*.13;
      if(lock||s.floor)restY=s.y;
      else if(!s.miss)restY=clamp(restY,s.y-198,s.y+207);
      const above=min(h*(portrait?.092:.193),h*.269-down);
      let y1=restY+(s.y-restY)*(s.vy<0?.46:.79)-above;
      if(s.miss)y1=cy;
      y1+=(430+(s.y-430)*.22-y1)*fly;
      const inside=room&&s.room?(portrait&&room.id?.5:1):0;
      const tx=x1+((room?.b.center??x1)-x1)*(portrait?room?.id?.12:.92:1)*inside,ty=y1+((room?mid:y1)-y1)*inside;
      cx=lock?tx:approach(cx,tx,s.room?5:7.81,dt);cy=lock?ty:approach(cy,ty,s.room?5:s.fly?3.2:s.vy>0?10:7.2,dt);
      if(!s.room&&!s.miss&&!s.fly&&zoom<.05){
        cx=clamp(cx,s.x-v.width*.312,s.x+v.width*.312);cy=clamp(cy,s.y-h*.301,s.y+h*.19);
      }
      v.x=clamp(cx-v.width*.5,-79,G.W-v.width+70);v.y=cy-h*.5;
      impulse*=exp(-9*dt);
      if(!settings.reduced&&impulse>.04){v.x+=cos(s.t*67)*impulse;v.y+=sin(s.t*72)*impulse;}
    }
    // A controller points at the thing itself, so a moving camera can't slip it.
    const toWorld=f=>f.at||{x:v.x+f.x*v.width,y:v.y+f.y*v.height};
    function hover(){
      if(focus&&s.t-focus.t<2.5&&!w.held.has('left')&&!w.held.has('right')){
        const q=w.aim(toWorld(focus));if(q&&focus.at)q.ring=true;return q;
      }
      return null;
    }
    function size(W,H){
      r=W/H;
      const q=min(max(1,devicePixelRatio||1),2,1980/W,1320/H,Math.sqrt(2350000/(W*H))),ww=round(W*q),hh=round(H*q);
      if(ww===canvas.width&&hh===canvas.height)return;
      canvas.width=ww;canvas.height=hh;
    }
    function clouds(){
      for(let i=puffs.length-1;i>=0;i--){
        const p=puffs[i],a=(s.t-p.at)/.75;
        if(a>=1){puffs.splice(i,1);continue;}
        for(let j=0;j<p.n;j++){
          const q=rand(j*3+p.x),d=(1-(1-a)**2)*p.wide;
          pool(c,p.x+(q-.5)*2*d,p.y-rand(j+p.y)*p.rise*a+18*a*a,7+15*a*rand(j),6+11*a*rand(j+2),p.color,(1-a)*.6);
        }
      }
    }
    function draw(force=false){
      const dt=clamp(s.t-last,0,.085);
      frame(dt,force);last=s.t;
      c.resetTransform();c.scale(canvas.width/v.width,canvas.height/v.height);c.imageSmoothingQuality='medium';
      const light=sky.draw(c,v,s),mix=G.route.weights(s,v.x+v.width*.5,smooth);
      v.sunX=light.sunX;v.sunY=light.sunY;
      light.rim=G.route.rim(mix);light.dim=place.dim(s.x,s.y);
      const goal=hover()||(s.scene?null:w.target()),pick=s.miss||s.fly?null:w.choice();
      v.focus=goal?.i??-1;w.pick=pick&&!pick.call?pick.p:null;
      c.save();c.translate(-v.x,-v.y);
      place.watcher(v);
      place.behind(v,light,goal);
      place.loot();
      ringer(light,place.bell());
      pebble(light,score.now);
      cast.draw(v,light,score.now);
      if(s.fly||bubble>.01){
        bubble=approach(bubble,s.fly?1:0,s.fly?6:16,max(dt,.001));
        const q=.5+.5*sin(s.t*2.4);
        float.carry(s.x+4,s.y-72,(112+3*q)*smooth(bubble),light);
      }
      clouds();place.shadow();place.mist(v,mix);
      c.restore();
      if(!settings.reduced&&s.t-flash<.87)G.glow(c,v.width*.5,v.height*.5,v.width*.62,v.height*.7,'#ffd679',.36*(1-smooth((s.t-flash)/.87)));
      if(s.miss){
        c.save();c.fillStyle='#efe2ff';c.globalAlpha=clamp(sin(PI*s.miss/.42))*.6;c.fillRect(0,0,v.width,v.height);c.restore();
      }
      return v;
    }
    return {size,draw,v,toWorld,pointer(p){focus=p;},event,focusTarget:()=>w.target()};
  }
  G.makeStage=makeStage;
})(globalThis.Garden);
