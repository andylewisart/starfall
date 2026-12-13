window.makeChapter=(c,s,images,actors,{box,text,glow,star,gem,shadow,colors},trip)=>{
  const {sin,cos,min,max,abs,PI}=Math,tau=2*PI;
  const night=makeNight(c,images),relic=makeRelics(c,images);
  const frost=makeFrost(c,images,actors,night,{glow,star});
  const splash=makeTideSpell(c,images,actors,night,{glow,star});
  const works=makeTideworks(c,s,trip,images['tide-props.png'],{glow,star,box,text});
  // The King alone controls the music transition, including his flight out.
  function drawKing(){
    const k=s.king,t=s.t,f=s.crown?0:min(1,s.banish);
    if(f>=1)return;
    const x=k.x+k.side*136*f,y=k.y-465*f,w=374-101*k.dive-208*f;
    if(x+w*.46<=s.camX||x-w*.46>=s.camX+1280||y+w*.25<=s.camY||y-w*.25>=s.camY+720)return;
    s.kingVisible=true;
    if(k.active){
      const cue=k.phase==='watch'||k.phase==='sweep'&&!k.crossed;
      if(cue){
        // The swept lane stays on the stones; its arrows show the direction.
        const gold=k.jumpNow,col=gold?'#ffdd6d':'#e8a6ff';
        c.save();
        const g=c.createLinearGradient(0,447,0,530);
        g.addColorStop(0,col+'00');g.addColorStop(1,col+'68');
        c.fillStyle=g;c.fillRect(4310,447,885,83);
        c.strokeStyle=col;c.lineWidth=2;c.shadowColor='#6612ff';c.shadowBlur=8;
        c.beginPath();c.moveTo(4310,511);c.lineTo(5195,511);c.stroke();
        for(let j=0;j<12;j++){
          const q=(j+t*1.87)%12/12,xx=4752-k.side*(q-.5)*865;
          c.globalAlpha=.35+.6*sin(q*PI);
          c.beginPath();c.moveTo(xx,481);c.lineTo(xx-k.side*13,492);c.lineTo(xx,503);c.stroke();
        }
        c.restore();
      }
      const path=k.trail;
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],q=j/path.length;
        if(abs(a.x-b.x)+abs(a.y-b.y)<1.4)continue;
        c.save();c.lineCap='round';c.globalAlpha=.58*q;
        for(const side of [-1,1]){
          const offset=side*(24+7*sin(11*a.t));
          c.strokeStyle=side<0?'#fbaaff':'#b49fff';c.shadowBlur=15;c.shadowColor='#873bfd';c.lineWidth=1+q*4;
          c.beginPath();c.moveTo(a.x,a.y+offset);c.lineTo(b.x,b.y+offset);c.stroke();
        }
        c.restore();
      }
      shadow(x,522,.56,55+36*k.dive);
    }
    glow(x,y,w*.54,'#400870',.42);
    c.save();c.translate(x,y);c.scale(-k.face,1);
    night.owl(0,0,w,t,.22+.78*k.charge,{bank:-k.face*k.bank,dive:k.dive,warn:k.warn,open:k.open,hit:k.hit});
    c.restore();
    if(k.hit){
      const d=1-k.hit;
      glow(x,y-52,174,'#ffbf52',k.hit*.7);
      c.save();c.globalAlpha=k.hit;
      disc(x,y-56,d*141,null,'#fff7c9',2+5*k.hit);
      for(let j=0;j<9;j++){
        const u=j*tau/9,r=(53+146*d)*(j%2?.82:1);
        star(x+r*cos(u),y-53+r*sin(u)+49*d*d,.38*k.hit+.16,t+u);
      }
      c.restore();
    }
  }
  function duelFront(){
    const k=s.king,a=k.orb,t=s.t;
    if(k.jumpNow){
      const x=s.x,y=s.y-163-6*sin(t*13);
      glow(x,y,61,'#ffb725',.83);
      c.save();c.translate(x,y);c.fillStyle='#fff4aa';c.strokeStyle='#593052';c.lineWidth=3;
      const arrow=new Path2D('M0 -27 L23 -2 L9 -5 L9 16 L-9 16 L-9 -5 L-23 -2 Z');
      c.fill(arrow);c.stroke(arrow);c.restore();
    }
    if(!a)return;
    const gold=k.phase==='open',returning=k.phase==='return',hue=gold||returning?'#ffcc38':'#ad53ff';
    if(returning){
      c.save();c.globalAlpha=1-k.progress;c.strokeStyle='#fff5b7';c.shadowBlur=12;c.shadowColor=hue;c.lineWidth=5;
      c.beginPath();c.moveTo(k.tip.x,k.tip.y);c.quadraticCurveTo(a.sx,a.sy,a.x,a.y);c.stroke();c.restore();
    }
    glow(a.x,a.y,gold?109:76,hue,.84);
    c.save();c.translate(a.x,a.y);c.scale(1.31,1.31);relic.shot(0,0,t,gold||returning);c.restore();
    if(gold){
      c.save();c.lineCap='round';c.shadowColor='#542400';c.shadowBlur=6;
      disc(a.x,a.y,42,null,'#20103ecc',8);
      c.beginPath();c.arc(a.x,a.y,42,-PI/2,-PI/2+tau*(1-k.progress));
      c.strokeStyle='#fff590';c.lineWidth=5;c.stroke();c.restore();
      if(k.inReach)star(a.x,a.y,.96,t*.42);
    }
  }
  const touch=matchMedia('(pointer:coarse)').matches;
  const on=(x,y)=>abs(x-s.camX-640)<940&&abs(y-s.camY-360)<730;
  function disc(x,y,r,fill,edge,lw=2){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
  }
  function arc(x,y,u,v,n){
    c.save();c.lineCap='round';c.shadowBlur=9;c.shadowColor='#af3fff';
    const q=sin(s.t*3+n)*66;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+q,y-72,u-q,v+71,u,v);
    c.strokeStyle='#8d2cdd9c';c.lineWidth=7;c.stroke();
    c.strokeStyle='#efc2ff';c.lineWidth=1.6;c.stroke();c.restore();
  }
  function captive(){
    const {pip:p,t}=s;
    if(s.friend||!on(p.x,p.y))return;
    if(s.curse){
      const r=125+4*sin(t*3);
      glow(p.x,p.y,219,'#9537ee',.86);
      const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,r);
      g.addColorStop(0,'#10042970');g.addColorStop(.83,'#37075c9e');
      g.addColorStop(1,'#be41ffda');
      disc(p.x,p.y,r,g,'#f7ceff',2);
      c.save();c.translate(p.x,p.y);c.rotate(t*.8);
      c.setLineDash([58,10,4,7]);disc(0,0,r+8,null,'#e3b0ff',2);c.restore();
      for(let i=0;i<s.curse;i++){
        const f=s.feathers[i];
        arc(f.x,f.y,p.x,2595,i*3.7);night.feather(f.x,f.y,82,t,(i-1)*.69);
      }
    }else relic.relic(p.x,p.y-100,t);
    c.save();c.translate(p.x,p.y);c.scale(1.53,1.53);
    actors.dragon({...s,dx:0,dy:0,joy:s.curse?0:1,dface:-1,flap:t*11});
    c.restore();
  }
  function skyPearl(x,y,scale=1){
    const t=s.t;
    c.save();c.translate(x,y);c.scale(scale,scale);
    glow(0,0,88,'#ff90fa',.78);
    disc(0,0,23,'#a08cff','#fff9b8',3);
    glow(-6,-7,23,'#fffce8',1);disc(-7,-8,6,'#ffffff');
    for(let i=0;i<5;i++)star(39*cos(t+tau*i/5),26*sin(t+tau*i/5),.39,t);
    c.restore();
  }
  function back(){
    const t=s.t;
    if(s.waterRealm){works.back();splash.captive(s)}
    if(s.iceRealm){
      frost.captive(s);
      const {x,y}=trip.winter.skyPosition();
      if(!s.skyPearl&&on(x,y))skyPearl(x,y);
    }
    if(s.thunder){
      c.save();c.shadowColor='#fda7fe';c.shadowBlur=12;
      for(const b of trip.bridges){
        for(let i=0;i<3;i++){
          c.strokeStyle=['#af66ff','#5ef4ff','#ffed72'][i];c.lineWidth=5;
          c.beginPath();c.moveTo(b.x,b.y+i*5);c.lineTo(b.x+b.w,b.endY+i*5);c.stroke();
        }
      }
      c.restore();
    }
    trip.thunder.back(c);
    trip.pearl.back(c);
    for(const g of s.gates)if(g.hue!=='falls'&&on(g.x,g.y)&&(g.hue==='blue'&&g.p!==10||g.active||g.p===21)){
      relic.portal(g.x,g.y,t,g.active,g.hue);
      if(g.p===28)works.gate(g);
      if(g.p===8&&g.hue==='sun'&&!s.boots)drawGoldenBoots(c,g.x,g.y-168,t,.73);
    }
    const bootsX=trip.level.bootsX;
    if(s.sun&&!s.boots&&on(bootsX,1810)){
      glow(bootsX,1810,131,'#ffb331',.93);
      drawGoldenBoots(c,bootsX,1810+8*sin(t*2.7),t,1.2);
    }
    for(const o of s.owls){
      if(!on(o.x,o.y))continue;
      shadow(o.x,o.y,.66,67);
      relic.sentry(o.x,o.y,t,o.charge,o===s.owls[1]&&!s.curse?1:min(1,o.stun),o.face);
    }
    drawKing();
    captive();
    if(s.friend&&!s.visited.has(15)&&!s.finished&&on(990,1225)&&s.y>1290)relic.relic(998,1164,t);
  }
  function front(){
    if(s.waterRealm){splash.front(s);works.front()}
    if(s.iceRealm)frost.front(s);
    trip.thunder.front(c);
    trip.pearl.front(c);
    if(s.iceRealm&&s.pearlPop){
      const {x,y,t}=s.pearlPop,q=(s.t-t)/.76;
      if(q<1){
        c.save();c.globalAlpha=1-q*q;
        glow(x,y,98+q*60,'#f3a2ff',.6*(1-q));
        c.strokeStyle='#fff7cb';c.lineWidth=4*(1-q);
        c.beginPath();c.arc(x,y,27+91*q,0,tau);c.stroke();
        for(let i=0;i<15;i++){
          const a=t+i*tau/15,r=33+(1-(1-q)**3)*(48+(i%3)*29);
          star(x+cos(a)*r,y+sin(a)*r-43*q,(i%3?.32:.69)*(1-q*q),a+4*q);
        }
        c.restore();
      }
    }
    if(s.direct){
      for(let i=0;i<4;i++)star(s.dx+sin(s.t*1.2+i*1.57)*57,s.dy+cos(s.t*1.2+i*1.57)*39,.22,s.t+i);
    }
    duelFront();
    for(const a of s.shots){
      const k=a.returned?.014:.036;
      for(let i=9;i>0;i--)disc(a.x-i*k*a.vx,a.y-i*k*a.vy,12-i,a.returned?'#fff5a165':'#faafff6b');
      relic.shot(a.x,a.y,s.t,a.returned);
    }
    for(const b of s.bolts)actors.bolt(b.x,b.y,b.type,b.angle,s.t);
    for(const f of s.blasts)actors.impact(f.x,f.y,f.type,f.q,s.t);
    if(s.burst){
      c.save();c.translate(s.x,s.y-45);c.globalAlpha=s.burst;
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.rotate((s.burst-.45)*1.6);
        glow(29,0,78,'#ffc741',.8);
        for(let j=0;j<5;j++){
          c.rotate(.27);c.beginPath();c.moveTo(5,0);
          c.quadraticCurveTo(45,-13,92-j*9,-43);c.quadraticCurveTo(73-j*6,1,5,0);
          c.fillStyle=j%2?'#ffe396ca':'#fff9cbd1';c.fill();
        }
        c.restore();
      }c.restore();
    }
  }
  const loc=()=>s.waterRealm?'Tideheart':s.iceRealm?'Ice Kingdom':s.sun?'Sunspire':s.y>1860?(s.x<1800?'Root Caves':'Flooded Ruins'):
    s.x>4150&&s.y<865?'The Rookery':s.x>2280&&s.y>882?'East Spire':
    s.y<886?'Skybridge':'Old Windmill';
  function plate(x,y,w,h){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,'#262442ed');g.addColorStop(1,'#0d142df2');
    box(x,y,w,h,12,g,'#e3be7fa6',1.55);
    c.fillStyle='#fadb92';c.beginPath();c.moveTo(x+w/2-6,y);c.lineTo(x+w/2,y-4);
    c.lineTo(x+w/2+6,y);c.lineTo(x+w/2,y+4);c.fill();
  }
  function title(str,x,y,sz){
    c.save();c.font='bold '+sz+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.shadowBlur=8;c.shadowColor='#120d23';c.shadowOffsetY=2;
    c.fillStyle='#ffe5ad';c.fillText(str,x,y);c.restore();
  }
  function hint(){
    const f=touch?'Wand':'Space',j=touch?'Jump':'W / ↑',d=touch?'Enter':'↓ / S';
    const k=s.king;
    if(s.practice&&!s.moving)return [j,'Start  •  Jump, then wand on gold'];
    if(k.active){
      if(k.phase==='hit')return ['',s.crown===1?'Two dives next!':'A seal broke!'];
      if(k.phase==='return')return ['','Right back at him!'];
      if(k.phase==='retry')return ['',k.dodged?'Use the wand on gold!':'Jump over the owl!'];
      if(k.phase==='gather'||k.phase==='approach')return ['','Wait for gold…'];
      if(k.phase==='open')return k.inReach?[f,'Send it back!']:[k.orb.x<s.x?'←':'→','Get near the star!'];
      if(k.crossed)return ['',k.dodged?'You cleared him!':'Try again!'];
      if(k.jumpNow)return [j,k.pass===2?'Jump again!':'Jump now!'];
      if(k.pass===2)return ['','He’s coming back!'];
      return ['',s.crown===1?'Watch for two dives':'Watch the dive…'];
    }
    const g=trip.gate();
    const iceHint=trip.tide.hint(touch,d,f)||trip.pearl.hint(touch)||trip.winter.hint(touch,j,d,f);
    if(iceHint)return iceHint;
    if(s.thunder>0&&s.x<2520)return ['→','Smash the shadows!'];
    const plume=trip.thunder.hint();
    if(plume)return plume;
    if(s.wall)return [touch?'Kick':j,s.wall.kind==='gold'&&s.boots?'Kick off the gold!':'Wall jump!'];
    if(s.sun){
      const power=touch?'Bounce':'E';
      if(s.type!=='bubble')return [touch?'Swap':'Q','Call Pip for the crossing'];
      if(s.glimpse)return ['','Find the Golden Boots'];
      if(s.bootFlash)return ['','Golden Boots!'];
      if(g&&g.p===24)return [d,'Shortcut to Skybridge'];
      if(s.ground?.i===24)return ['','Skybridge gate is open!'];
      if(s.ground?.i===22){
        if(g&&s.face===-1)return [d,'Back to Pip’s cave'];
        return ['→','Run • Jump twice • Hold '+power];
      }
      if(s.ground?.i===23){
        if(!s.boots)return [s.x<trip.level.bootsX?'→':'←','Get the boots!'];
        return [j,'Jump at the gold wall →'];
      }
      if(s.lastWall&&s.lastWall.kind==='gold'&&!s.spent.bubble)return ['←','Go left • Hold '+power+' at the top'];
      if(s.spent.bubble)return [power,'Hold to float '+(s.lastWall?'←':'→')];
      if(s.boots&&s.x>8050)return [j,'Kick off the wall!'];
      if(s.ground===null&&s.vy>300&&s.y>s.safe.y+40)return ['','Try again!'];
      return s.wing?[j,'Jump again at the top!']:[power,'Hold at the top!'];
    }
    if(g?.p===8&&g.hue==='sun')return [d,s.boots?'Visit Sunspire':'Find the Golden Boots'];
    if(g?.p===8&&g.hue==='blue'&&!s.frostFriend)return [d,'Mill  •  Ice Kingdom →'];
    if(s.ground?.i===8&&s.x>3380&&!s.frostFriend)return [j,'Jump twice to the falls ↗'];
    if(g?.p===0&&g.hue==='blue'&&!s.visited.has(15)&&!s.finished)
      return [j,'Run left and jump twice  ↖'];
    if(g)return [d,'Enter  •  '+s.gates[g.to].name];
    if(s.shots.some(a=>!a.returned&&abs(a.x-s.x)<725&&abs(a.y-s.y)<355))return [f,'Send the spell back!'];
    if(s.hintTime>0)return ['',s.hint];
    if(s.finished)return ['',s.gems<3?'Seek the hidden jewels':'All three jewels found'];
    if(!s.friend){
      if(!s.curse)return ['','Pip is free'];
      if(s.y<1750)return ['←','Descend to find Pip'];
      if(s.x<400&&s.y<2150)return ['→','Follow the lights down'];
      if(s.x<1030)return ['→','Through the roots'];
      if(s.x<1820)return [f,'Deflect the owl’s spell'];
      if(s.x<2150)return [j,'Jump the broken steps'];
      return [f,'Break the shadow feathers'];
    }
    if(!s.crown)return ['','The golden gate is open'];
    if(s.x>4140&&s.y<815)return ['→','Land on the tower'];
    if(s.y>2200&&s.x<3600)return [s.x<3480?'→':'←',!s.frostFriend?'Find the frozen falls':s.boots?'Blue gate to the mill':'Boots or mill'];
    if(s.y>1800&&s.x>3550)return [j,s.x>4080?'Jump twice toward the left  ↖':'Jump twice to climb'];
    if(s.y>1285&&s.x<1930)return [j,s.x>1198?'Jump twice to the ledge  ↖':'Jump twice to the roof  ↑'];
    if(s.x>2420&&s.y>870)return ['↖','Climb the eastern ruins'];
    if(s.y>696)return [j,'Jump again in the air  ↗'];
    return ['→','Cross the skybridge'];
  }
  function hud(){
    trip.thunder.hud(c);
    plate(22,20,237,78);
    title(loc(),140,44,24);
    star(55,76,.72);text(s.stars+' / '+s.total,107,76,17,'#ffe2a1');
    for(let i=0;i<3;i++){
      const type=['ice','bubble','water'][i];
      gem(166+i*29,77,colors[type],.56,!s.items.find(a=>a.type===type).got);
    }
    if(s.boots){
      plate(22,105,60,52);drawGoldenBoots(c,52,131,s.t,.43);
    }
    if(s.skyPearl){
      const x=s.boots?89:22;
      plate(x,105,154,52);skyPearl(x+30,131,.51);
      title('Sky Pearl',x+101,132,18);
    }
    if(s.shell)works.badge(22+(s.boots?67:0)+(s.skyPearl?161:0));
    if(!s.moving&&!s.waterRealm){
      c.save();c.shadowBlur=22;c.shadowColor='#110922';
      title(s.iceRealm?'Beyond the Falls':s.sun?'Sunspire':s.practice?'Nightfeather':s.ground?.i===5?'Thunderplume':'W I N D F A L L',640,84,46);
      c.restore();
    }
    const [key,line]=hint(),y=s.moving||s.waterRealm?49:149;
    c.font='bold 21px "Segoe UI",sans-serif';
    const kw=key?max(42,c.measureText(key).width+25):0;
    const w=c.measureText(line).width+kw+52,x=640-w/2;
    if(s.king.active){
      plate(552,84,176,48);
      for(let i=0;i<3;i++)gem(589+51*i,108,s.king.phase==='open'?'#ffbe2c':'#c765ff',.8,i>=s.crown);
    }
    if(s.y-s.camY>187||s.king.active){
      plate(x,y-25,w,50);
      if(key){
        box(x+8,y-18,kw,36,7,'#f4d897');text(key,x+8+kw/2,y,19,'#241932');
      }
      text(line,640+kw/2+(key?6:0),y,21,'#fff1d5');
    }
    if(s.y-s.camY<94&&!s.warp&&!s.king.active){
      // The camera can keep the bridge visible even during a three-way boost.
      c.save();c.translate(s.x-s.camX,51);
      c.globalAlpha=min(1,(94-s.y+s.camY)/50);
      c.fillStyle='#ffe593';c.fill(new Path2D('M-14 -23L0 -43 14 -23Z'));
      disc(0,0,28,'#302142','#ffe593',3);
      c.scale(s.face,1);c.drawImage(images['cast-hero.png'],25,20,391,333,-30,-24,56,48);c.restore();
    }
    if(s.fall>0)title('Back to safety',640,315,40);
    if(s.warp){
      const a=sin(PI*min(1,s.warp.time/.64));
      c.save();c.globalAlpha=a*a;
      const g=c.createRadialGradient(640,360,0,640,360,740);
      g.addColorStop(0,'#fffef1');g.addColorStop(.5,s.warp.gate.hue==='blue'?'#bdfaff':'#fff5bb');
      g.addColorStop(1,'#8174fc');c.fillStyle=g;c.fillRect(0,0,1280,720);c.restore();
    }
  }
  function map(){
    plate(162,55,956,612);
    title('Windfall',640,106,44);
    const pos=(x,y)=>s.waterRealm?[220+(x-16000)*.20,419+(y-2260)*.23]:s.iceRealm?[220+(x-10000)*.167,407+(y-2160)*.19]:
      s.sun?[235+(x-6000)*.31,128+y*.13]:[210+x*.16,135+y*.123];
    const here=i=>i>=34?s.waterRealm:i>=25&&i<=28||i===33?s.iceRealm:i>=22&&i<=24?s.sun:!s.sun&&!s.iceRealm&&!s.waterRealm;
    for(const p of trip.level.platforms){
      if(!here(p.i)||!trip.tide.visible(p)||p.i>=29&&p.i<33&&!s.fallsFrozen||p.i===26&&!s.lakeFrozen||p.i===33&&!s.pearlPlaced)continue;
      const [x,y]=pos(p.x,p.y);
      box(x,y,p.w*(s.waterRealm?.20:s.sun?.31:.16),6,3,s.visited.has(p.i)?'#ffdb88':'#8687b1');
    }
    for(const g of s.gates){
      if(!here(g.p))continue;
      const [x,y]=pos(g.x,g.y);
      if(g.active)disc(x,y-10,9,'#0f1034',g.hue==='blue'?'#60f8fc':g.hue==='sun'?'#75ffc0':'#ffd776',4);
    }
    if(s.waterRealm){
      box(192,77,220,54,14,'#443459','#ffdb88');
      text(touch?'Back to Frost':'Back to Frost   S',302,104,20);
      for(const [name,x,lesson] of [['water',329,'Spout up'],['ice',625,'Freeze the river'],['bubble',923,'Bounce to the bell']]){
        actors.portrait(name,x,212,48);text(lesson,x,287,21,'#fbe4b2');
      }
      text('Bonus • Surf toward the frozen shell to send it into the gold ring.',640,475,19);
    }else if(s.iceRealm){
      box(192,77,220,54,14,'#443459','#ffdb88');
      text(touch?'Back to ruins':'Back to ruins   S',302,104,20);
      text('The falls',288,448,18);text('Ice ramp',586,444,18);
      text('Rest island',820,444,18);text('East Spire',998,336,18);
      actors.portrait('ice',359,339,31);
      text('Frost freezes the lake. Run right up the ramp.',641,191,21,'#f9e5c2');
      text('Switch to Pip at the flags. Find Splash through the teal gate.',641,225,18);
    }else if(s.sun){
      box(192,77,220,54,14,'#443459','#ffdb88');
      text(touch?'Back to ruins':'Back to ruins   S',302,104,20);
      text('Flooded Ruins',330,480,19);text('Skybridge',642,212,19);
      text('Golden Boots',867,402,19);drawGoldenBoots(c,857,342,s.t,.54);
      box(984,202,9,178,4,'#ffdb88');text('Kick ↖',935,280,19);
    }else for(const [label,x,y] of [['Old Windmill',398,352],['Root Caves',332,457],['Flooded Ruins',669,485],
      ['Skybridge',702,170],['Rookery',969,177],['East Spire',841,307]])text(label,x,y,19,'#f9e5c2');
    const [x,y]=pos(s.x,s.y);
    disc(x,y-10,9,'#fff6ab','#252144',2);glow(x,y-10,27,'#ffbe51',.9);
    if(!s.friend)actors.portrait('bubble',654,430,20);
    const line=touch?'Jump twice after freeing Pip. Tap Enter at a gate.':
      'Move  ← →     Jump  W / ↑     Wand  Space     Power  E     Swap  Q     Enter  S / ↓';
    text(line,640,530,20,'#fff5d8');
    const lesson=s.boots?'Jump against gold to kick off. Steer away and bounce with Pip.':
      'Run to the edge. Jump, jump at the top, then hold Pip’s power to float.';
    const optional=s.iceRealm&&s.frostFriend&&!s.pearlPrize&&s.x<11420;
    const crownLesson=s.pearlBubble?'Push to the ring. Skate with Frost and jump at the pink stars.':
      'Bonus • Take Pip to the pink crown. '+(touch?'Tap Place':'Press B')+' for a big bubble.';
    const trio=touch?'Tap Swap to change friends. With Splash, stand for Spout or run for Surf.':
      '1 Pip   •   2 Frost   •   3 Splash      Stand + E for Spout, move + E for Surf.';
    text(s.sun?lesson:optional?crownLesson:s.waterRealm||s.waterFriend?trio:s.frostFriend?'Swap dragons anytime. Hold Bounce to float. Use Freeze to skate.':s.friend?'Jump again in midair. Hold Pip’s power to float.':'Free Pip to unlock a second jump.',640,562,19,'#aedff6');
    box(320,593,295,52,11,'#30294c','#dbbd92');text(touch?'Restart':'Restart   R',468,619,22);
    box(665,593,295,52,11,'#f4d797');text('Resume',812,619,22,'#221631');
  }
  function win(){
    plate(259,160,762,397);title('The skybridge is free',640,230,43);
    relic.relic(640,317,s.t);
    text('Gold portal unlocked   •   '+s.gems+' of 3 jewels',640,390,24,'#ffe9b2');
    box(425,448,430,66,12,'#ffde94');text('Keep exploring  ›',640,481,26,'#21192d');
  }
  return {back,front,hud,map,win,celebrate:()=>splash.celebrate(s)};
};
