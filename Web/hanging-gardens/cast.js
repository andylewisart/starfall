(function(G) {
  'use strict';
  const {sin,cos,hypot,abs,min,max,exp,atan2,PI}=Math;
  const {rand,smooth,clamp,glow,contact}=G;
  const expressions={wonder:'wonder',laugh:'laugh',look:'lookDown',resolve:'resolve'};
  function portrait(c,images,art){
    const dolls=makeActors(c,images),actor=makeTalk(c,images,dolls,{}),night=makeNight(c,images);
    let serial=0;
    return function(line,t,dt){
      const {speaker,mouth,face}=line;
      if(line.id!==serial){
        serial=line.id;
        if(speaker==='Lorelei'){
          const shapes=[];
          for(const group of line.text.toLowerCase().match(/[aeiouy]+|[,.!?…]/g)||[]){
            const a=/[ou]/.test(group)?3:/[ai]/.test(group)?2:/[ey]/.test(group)?1:0;
            shapes.push(a,a?4:0);
          }
          actor.storyLine(shapes,expressions[face]);
        }
      }
      c.resetTransform();c.clearRect(0,0,240,240);
      c.save();c.translate(120,120);
      if(speaker==='Lorelei'){
        c.scale(.86,.86);c.translate(-345,-294);
        actor.storyFace(dt,line.beat,true,face==='resolve',mouth,false);
      }else if(speaker==='Pebble'){
        const happy=face==='happy'||face==='magic';
        c.translate(11,6-mouth*10+sin(t*4.32)*4);c.rotate(sin(t*2.7)*.055-.076*mouth);
        const frame=G.pebbleFace(line.key,t,mouth,happy);
        c.drawImage(art.icon('belly'),-36,47,193,176);
        c.drawImage(art.icon(frame),-135,-146,254,244);
      }else if(speaker==='Nightfeather'){
        night.owl(0,84+sin(t*3)*5,710,t,.22+mouth*.28,null,{jaw:mouth});
      }else if(face==='bubble'){
        // Only the message reaches the garden. No captive speaker is shown.
        for(let j=0;j<3;j++){
          const r=[76,38,21][j]+sin(t*3+j)*4+mouth*9;
          c.drawImage(images['charms.png'],314,314,313,312,[-12,46,52][j]-r,[15,-53,63][j]-r,2*r,2*r);
        }
      }else if(speaker==='Lucky'){
        drawLucky(c,images['lucky-rig.png'],225,44,588,-1,t,mouth,true);
      }else{
        c.scale(1.24,1.24);c.translate(speaker==='Frost'?-736:-705,-150);
        dolls.talkingDragon(speaker==='Pip'?'bubble':speaker==='Splash'?'water':'ice',t,1,mouth);
      }
      c.restore();
    };
  }

  // A sun-facing silhouette light with a short falloff inside the costume.
  // No access to screen pixels, and the transform follows each skeletal pose.
  function painter(images,settings){
    const k=1.52,width=390,height=285,ox=width*.5,oy=199;
    const g=canvas2d(Math.round(width*k),Math.round(height*k));
    const edge=canvas2d(g.canvas.width,g.canvas.height),rig=makeActors(g,images);
    function begin(){
      g.resetTransform();g.clearRect(0,0,g.canvas.width,g.canvas.height);
      g.setTransform(k,0,0,k,k*ox,k*oy);
    }
    // A chapter can ask for a softer light: the colour of its own sky, widest on
    // the side that faces the sun and gone before it reaches the far side.
    let mist;
    function soft(c,cam,x,y,strength){
      const u=cam.sunX-x,h=min(-60,cam.sunY-y+60),len=hypot(u,h),dx=u/len,dy=h/len;
      const pic=edge.canvas,W=pic.width,H=pic.height;
      mist||=canvas2d(Math.round(W/3),Math.round(H/3));
      const band=(d,op)=>{
        edge.globalCompositeOperation=op;edge.globalAlpha=1;edge.drawImage(g.canvas,0,0);
        edge.globalCompositeOperation='destination-out';edge.drawImage(g.canvas,-dx*d*k,-dy*d*k);
      };
      band(8.5,'copy');
      mist.globalCompositeOperation='copy';mist.imageSmoothingQuality='high';mist.drawImage(pic,0,0,mist.canvas.width,mist.canvas.height);
      band(2.1,'copy');
      edge.globalCompositeOperation='source-over';edge.globalAlpha=.6;edge.imageSmoothingQuality='high';edge.drawImage(mist.canvas,0,0,W,H);
      edge.globalAlpha=1;edge.globalCompositeOperation='destination-in';edge.drawImage(g.canvas,0,0);
      const mx=ox*k,my=(oy-62)*k,r=92*k,fall=edge.createLinearGradient(mx+dx*r,my+dy*r,mx-dx*r*.55,my-dy*r*.55);
      fall.addColorStop(0,cam.rim);fall.addColorStop(.45,cam.rim+'9c');fall.addColorStop(1,cam.rim+'00');
      edge.globalCompositeOperation='source-in';edge.fillStyle=fall;edge.fillRect(0,0,W,H);
      c.globalCompositeOperation='screen';c.globalAlpha*=.62*strength*(cam.dim??1);
      c.drawImage(pic,-ox,-oy,width,height);
    }
    function show(c,cam,x,y,scale=1,strength=1){
      c.save();c.translate(x,y);c.scale(scale,scale);
      c.drawImage(g.canvas,-ox,-oy,width,height);
      if(settings.light&&cam.rim)soft(c,cam,x,y,strength);
      else if(settings.light){
        const u=cam.sunX-x,h=min(-104,cam.sunY-y+60),len=hypot(u,h);
        const dx=u/len,dy=h/len;
        const pic=edge.canvas;
        edge.globalCompositeOperation='copy';edge.drawImage(g.canvas,0,0);
        edge.globalCompositeOperation='destination-out';
        edge.drawImage(g.canvas,-dx*5.5*k,-dy*5.5*k);
        edge.globalCompositeOperation='source-in';
        edge.fillStyle=cam.shade>.7?'#ffeeff':settings.warm>1?'#ffb239':'#ffd68f';
        edge.fillRect(0,0,pic.width,pic.height);
        c.globalCompositeOperation='screen';c.globalAlpha*=settings.rim*strength;
        c.drawImage(pic,-ox,-oy,width,height);
        c.globalAlpha*=.66;
        c.drawImage(pic,-ox+dx*1.45,-oy+dy*1.45,width,height);
        c.globalAlpha*=.27;
        c.drawImage(pic,-ox+dx*3,-oy+dy*3,width,height);
      }
      c.restore();
    }
    return {g,rig,begin,show};
  }
  function makeCast(c,images,art,w,settings,score){
    const {s}=w,pen=painter(images,settings),fx=makeActors(c,images);
    const bubble=makePipFloat(c,w,settings,()=>score.out('pop',.27,1.2));
    const bats=guardianRig(c,images['guardian-rig.png']),owls=makeWatcher(c,images);
    let t=0,cam,view,line;
    const stamp=(...args)=>art.stamp(c,cam,...args);
    let last=-1,xx,yy,friend=false,swap=-10,hit=-10;
    const flares=[];
    let wish=null;
    function spark(x,y,k,n=16,wide=1){
      if(flares.length>25)flares.shift();
      flares.push({x,y,k,n,wide,when:s.t});
    }
    function event(k,o){
      if(k==='return'){last=-1;bubble.clear();flares.length=0;}
      if(k==='travel')spark(s.x,s.y-84,'#ffdbf3',41,2.2);
      if(k==='land')spark(s.x,s.y,'#ffe2ac',7,.4);
      if(k==='bump'){hit=s.t;spark(s.x,s.y-74,'#ff9161',22,1.4);}
      if(k==='jump'&&o==='double')spark(s.x,s.y-2,'#ffcd46',19,1.51);
      if(k==='jump'&&o==='rise')spark(s.x,s.y-20,'#8af9ff',32,1.7);
      if(k==='jump'&&s.kind==='luck')score.out('cloud',.31,.99+.07*s.chain);
      if(k==='star'||k==='gem'||k==='ribbon')spark(o.pulled?s.x:o.x,o.pulled?s.y-72:o.y,
        k==='star'?'#ffe787':k==='gem'?'#48ffbe':'#ff81ce',k==='star'?6:24,k==='star'?.55:1.6);
      if(k==='boots'||k==='plume'||k==='reward')spark(s.x,s.y-88,'#ffe269',42,2);
      if(k==='impact')spark(o.tx,o.ty,G.colors[o.kind],17,.9);
      if(k==='solved')spark(s.x,s.y-86,'#ffdd89',41,2.6);
      if(k==='defeat')spark(o.px,o.y,'#ffe69e',20,1.18);
      if(k==='freeze'||k==='block'||k==='boost'){
        o.block=s.t;
        spark(o.px,o.y,k==='boost'?'#b0ffa1':'#ace7ff',17,.83);
      }
    }
    function jets(){
      for(let i=flares.length-1;i>=0;i--){
        const {x,y,k,n,wide,when}=flares[i],age=(t-when)/.68;
        if(age>=1){flares.splice(i,1);continue;}
        for(let j=0;j<n;j++){
          const a=rand(j*6.87)*6.283;
          const d=(1-(1-age)**3)*wide*(17+rand(j*4)*77);
          const u=x+cos(a)*d,v=y+sin(a)*d*.6-101*age+124*age*age;
          const size=2+5*(1-age)*rand(j);
          if(j%5===0)twinkle(c,u,v,size*1.68,age*3.14,k,(1-age)*.94);
          else pool(c,u,v,size,size*1.36,k,(1-age)*.94);
        }
      }
    }
    function spell(tip){
      const q=s.shot;
      const kind=q?.kind||s.kind;
      const u=clamp(s.wand);
      if(s.wand>0){
        const a=sin(PI*u);
        glow(c,tip.x,tip.y,138,151,G.colors[kind],.46*a);
        glow(c,s.x,s.y-22,148,40,G.colors[kind],.53*a);
      }
      if(!q||q.kind==='luck')return;
      const k=clamp((t-q.at)/.165);
      const x=tip.x+(q.tx-tip.x)*k,y=tip.y+(q.ty-tip.y)*k;
      const a=atan2(y-tip.y,x-tip.x);
      if(!q.hit){
        fx.bolt(x,y,q.kind,a,t);
        glow(c,x,y,66,63,G.colors[kind],.62);
      }else fx.impact(q.tx,q.ty,q.kind,(t-q.at-.165)/.16,t);
    }
    function gust(){
      const wind=s.wind;
      if(!wind)return;
      const age=t-wind.at;
      if(age>1.55)return;
      c.save();c.translate(wind.x,wind.y);c.scale(wind.d,1);
      c.globalAlpha=1-smooth((age-.91)/.62);
      for(let i=0;i<6;i++){
        const dx=age*1005-97*i+81;if(dx<0)continue;
        const y=sin(i*4.2+t*5)*(14+dx*.09),len=min(297,dx);
        const g=c.createLinearGradient(dx-len,0,dx,0);
        g.addColorStop(0,'#caffff00');g.addColorStop(.68,'#97ffcfac');g.addColorStop(.9,'#fffddd');g.addColorStop(1,'#a3ffff00');
        c.strokeStyle=g;c.lineWidth=3+cos(t*7+i)*2;c.lineCap='round';
        c.beginPath();c.moveTo(dx-len,y+sin(i*6.44)*52);
        c.bezierCurveTo(dx-len*.54,y+92*cos(i),dx-6,y,dx,y-20);
        c.bezierCurveTo(dx+8,y-57,dx-54,y-43,dx-18,y-17);
        c.stroke();
        for(let j=0;j<3;j++){
          const f=dx-(j*76+i*1.3);
          if(f<6)continue;
          c.save();c.translate(f,y+cos(t*4+i+j)*47);c.rotate(-i+t*5);
          c.fillStyle=j%2?'#fcffc0':'#aaffd8';
          c.beginPath();c.ellipse(0,0,11,3.6*cos(t*3+i)**2+.35,0,0,PI*2);c.fill();c.restore();
        }
      }
      c.restore();
    }
    function enemies(){
      for(const f of w.foes){
        if(f.x<view.x-251||f.x>view.x+view.width+251||(f.gone&&t-f.gone>=.64)||f.px==null)continue;
        const {px:x,y}=f,age=t-(f.gone||-8),k=f.gone?smooth(age/.58):0;
        const wait=f.stopped>t,time=f.clock;
        const side=s.x<x?1:-1;
        if(!f.air)contact(c,cam,x,f.ground,f.kind==='bramble'?59:48,8,.76-.56*k);
        if(f.kind==='bramble'){
          const close=abs(s.x-x)<290;
          const frame=k?3:wait?2:close?1:0;
          const z=wait?0:abs(sin(t*7+f.phase));
          stamp('briar'+frame,x,f.ground+7-z*7-k*98,123+6*z,.08*sin(time*6+f.phase)+k*.94,side,1-k);
        }else if(f.kind==='bat'){
          bats({...f,gone:f.gone||null,x,phase:f.phase+time*2.33+f.ride*1.97},s);
          if(f.boost>t)glow(c,x,y,116,43,'#5cffdf',.46);
        }else{
          c.save();c.translate(x,y);c.scale(side,1);
          owls({left:true,hitAt:f.gone||-100,x:.3+f.phase},time,178,abs(x-s.x)<249);c.restore();
        }
        if(wait&&!k){
          glow(c,x,y,75,84,'#69e7ff',.56);
          if(f.stoppedBy==='bubble'){
            c.drawImage(images['charms.png'],314,314,313,312,x-67,y-67,134,134);
          }else if(f.stoppedBy==='ice')stamp('flake',x,y,99,t*.33,1,.78);
        }
      }
    }
    function bubbleMail(){
      if(line?.face==='bubble'&&line.id!==wish?.id)wish={id:line.id,x:s.x+117,y:s.y-204,age:t};
      if(!wish)return;
      const a=t-wish.age;
      if(a>3.22){wish=null;return;}
      const fade=line?.id===wish.id?1-smooth((a-2.22)/.92):0;
      if(fade>0){
        const x=wish.x+sin(3*t)*16,y=wish.y-38*a;
        const f=clamp(.4+line.mouth*.16+sin(a*5)*.064+.45);
        bubble.carry(x,y,45*fade*f,cam);
        for(let i=0;i<4;i++){
          const r=(9+7*rand(i))*fade;
          c.drawImage(images['charms.png'],314,314,313,312,x-r-51+sin(i)*39,y-r+i*29,2*r,2*r);
        }
      }
    }
    function companion(dt){
      if(!s.pip)return;
      // In a bubble ride he flies ahead and pulls.
      const tx=s.fly?s.x+168:s.x-136*s.face,ty=s.y-(s.fly?158:180)+cos(t*3.78)*16;
      const start=(t-s.bellAt)-1.08;
      if(!friend||last<0||hypot(xx-s.x,yy-s.y)>1203){
        const emerging=start>=0&&start<1.5,[ox,oy]=G.route?.release||[19360,268];
        xx=emerging?ox:tx;yy=emerging?oy:ty;friend=true;
      }
      const spring=1-exp(-dt*(start<1.3?2.7:8));
      xx+=(tx-xx)*spring;yy+=(ty-yy)*spring;
      const key=s.kind;
      const face=s.fly||xx<s.x?1:-1,a=clamp((t-s.swap)/.34);
      const chatting=line?.speaker===G.names[key];
      if(s.swap!==swap){swap=s.swap;spark(xx,yy,G.colors[key],13,1);}
      glow(c,xx,yy,164,147,G.colors[key],(.17+.48*(1-a)));
      pen.begin();
      if(key==='luck')drawLucky(pen.g,images['lucky-rig.png'],0,-8,235,face,t);
      else pen.rig.dragon({dx:0,dy:0,type:key,t,dface:face,joy:.55,flap:t*9.6,blow:s.wand*.77,
        chat:chatting?.53:0,mouth:chatting?line.mouth:1});
      pen.show(c,cam,xx,yy,(.45+.81*smooth(a)+.13*sin(PI*a))*(key==='luck'?.85:1));
    }
    function hero(dt){
      if(s.miss>.11)return;
      const air=s.floor?0:1;
      const skating=!air&&s.floor.type==='ice'&&s.kind==='ice';
      const ground=w.bubbleGap();
      if(ground<316){
        contact(c,cam,s.x,s.y+ground,55+ground*.1,9,.77*(1-ground/316));
      }
      if(s.thunder>0){
        const d=s.face;
        for(let j=0;j<24;j++){
          const f=(t*1.75+rand(j))%1;
          const x=s.x-f*d*(102+214*abs(s.vx)/900);
          const y=s.y-69+sin(6*j+f*5+t*11)*(41+f*34);
          pool(c,x,y,16+14*f,9, j%2?'#ffc234':'#ff68d1',1-f);
          if(j%7===1)twinkle(c,x,y,13,t+f*6,'#fff786',1-f);
        }
        glow(c,s.x,s.y-70,118,139,'#ffb91a',.78);
      }
      const ride=bubble.draw(cam);
      const scale=1.095,y=s.y-(ride?.boost||0);
      const slip=s.thunder>0&&s.floor?.type!=='ice'?0:Number(skating);
      const hero={
        x:0,y:0,face:s.face,type:s.kind,friend:s.pip,wandKind:s.kind,t,
        boots:s.boots,run:air?0:clamp(abs(s.vx)/441),turn:s.turn,stride:s.stride,
        slip,skating,air,lift:clamp(-s.vy/769,-1,1),float:ride?.balance||(s.fly?.72:0),
        crouch:s.burst?.47*(1-smooth(s.flight/.25)):0,wand:s.wand,aim:s.aim,
        cheer:s.done?1:0,pipX:(xx-s.x)||0,pipY:(yy-y)||0,
        regalia:Number(!!s.award.cape)+2*Number(!!s.award.crown),
        hurt:s.stun/.32,bumpAt:hit,slope:s.slope||0,
      };
      if(s.kind==='luck'&&s.chain>0){
        const size=48+s.chain*9;
        if(s.floor){
          glow(c,s.x,s.y-8,size,22,'#fdd565',.94);
          for(let j=0;j<5;j++)if(j<s.chain)twinkle(c,s.x+(j-2)*21,s.y-5,12,.13,'#fff098');
        }else if(t-s.jumpAt<.26)glow(c,s.x,s.y-7,size,30,'#baffdd',.45);
      }
      pen.begin();pen.rig.hero(hero);pen.show(c,cam,s.x,y,scale);
      if(s.safe>0&&t-hit<2)glow(c,s.x,y-71,111,122,'#ff748f',.18+.11*sin(t*31));
      const hand=pen.rig.wandTip(hero);
      spell({x:s.x+hand.x*scale,y:y+hand.y*scale});
    }
    function draw(v,light,spoken){
      view=v;cam=light;t=s.t;line=spoken;
      const dt=clamp(s.t-last,0,.083);
      enemies();bubbleMail();companion(dt);hero(dt);gust();jets();
      const arriving=t-s.travelAt;
      if(arriving>=0&&arriving<.67&&!settings.reduced){
        for(let j=0;j<7;j++){
          const u=arriving/.67,dir=2*PI*j/7;
          const x=s.x+(40+u*190)*cos(dir),y=s.y-96+sin(dir)*78-u*122;
          const r=(10+18*rand(j))*(1-u);
          c.globalAlpha=1-u;c.drawImage(images['charms.png'],314,314,313,312,x-r,y-r,2*r,2*r);
        }
        c.globalAlpha=1;
      }
      last=t;
    }
    return {draw,event};
  }
  Object.assign(G,{portrait,painter,makeCast});
})(globalThis.Garden||={});
