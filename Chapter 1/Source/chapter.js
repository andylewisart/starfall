window.makeChapter=(c,s,images,actors,{box,text,glow,star,gem,shadow,colors})=>{
  const night=makeNight(c,images),tau=2*Math.PI;
  const {sin,cos,min,max,abs}=Math;
  // Keep the music tied to the actual painted owl, including his flight out.
  function drawKing(x,y,width,t,power){
    if(x+width*.46>s.camX && x-width*.46<s.camX+1280 &&
       y+width*.25>s.camY && y-width*.25<s.camY+720)s.kingVisible=true;
    night.owl(x,y,width,t,power);
  }
  const touch=matchMedia('(pointer:coarse)').matches;
  const show=(x,w=160)=>abs(x-s.camX-640)<640+w;
  function disc(x,y,r,fill,edge,lw=2){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
  }
  function orb(x,y,r,curse=false){
    c.save();c.translate(x,y);c.rotate(sin(s.t*4)*.12);
    const g=c.createRadialGradient(-.26*r,-.26*r,1,0,0,r);
    g.addColorStop(.03,curse?'#762edfdf':'#e8ecff14');
    g.addColorStop(.66,curse?'#3d1266ea':'#a997ee36');
    g.addColorStop(.88,curse?'#9f48fff5':'#f9b3f69c');
    g.addColorStop(1,curse?'#ff98fa':'#afffff');
    disc(0,0,r,g,'#fff4ff',r*.044);
    const rim=c.createLinearGradient(-r,-r*.4,r,r*.4);
    ['#fff69b','#fe9cd4','#cfabff','#8cffff','#ffe4a6'].forEach((col,i)=>rim.addColorStop(.25*i,col));
    for(const [a,b,w,l] of [[.32,1.64,.09,rim],[3.63,4.34,.11,'#fff'],[1.98,2.55,.055,'#7ffffa']]){
      c.beginPath();c.arc(0,0,r*.82,a,b);c.strokeStyle=l;c.lineWidth=r*w;c.lineCap='round';c.stroke();
    }
    disc(-r*.72,-r*.16,r*.064,'white');c.restore();
  }
  function seal(x,y,h){
    const t=s.t;
    glow(x,y,123,'#6129ce',.78);
    c.save();c.translate(x,y);c.rotate(.65*t);
    for(let i=0;i<2;i++){
      c.rotate(i*.24);c.strokeStyle=i?'#f7b3ff':'#7339cf';c.lineWidth=i?2:5;
      c.setLineDash([57,11]);c.beginPath();c.arc(0,0,65+i*5,0,tau);c.stroke();
    }
    c.restore();
    for(let i=0;i<9;i++)disc(x+sin(i*tau/9+t)*76,y+cos(i*tau/9+t)*76,2.7,'#fff1a7');
    night.feather(x,y,h,t,.27*sin(t*2));
  }
  function beam(x,y,u,v,n){
    c.save();c.lineCap='round';c.shadowBlur=10;c.shadowColor='#a625ff';
    for(let i=0;i<3;i++){
      const q=sin(s.t*2.2+n+i*1.3)*59;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+q,y+93,u-q,v-98,u,v);
      c.lineWidth=[13,5,1.45][i];c.strokeStyle=['#733edb66','#8b2ad5aa','#e7b4ff'][i];c.stroke();
    }
    c.restore();
  }
  function opening(){
    if(!show(885,360))return;
    const y=208+13*sin(s.t*2.3);
    if(s.phase==='seal'){
      beam(960,y,762,381,3);beam(762,420,762,514,9);
      seal(762,382,104);
      shadow(762,515,.6,71);
      drawKing(972,y,334,s.t,.52+.37*sin(s.t*2));
      box(809,40,250,71,22,'#291344ed','#f0b9ff',1.7);
      text('King Nightfeather',934,59,17,'#ffd57d');
      text('“Pip’s magic is mine!”',934,86,21,'#ffe5fa');
    }else if(s.echo>0)drawKing(972+390*(1-s.echo),y-419*(1-s.echo),334*s.echo,s.t,0);
  }
  function duel(){
    if(!show(2660,530)||s.friend)return;
    const {pip:p,t,orb:a}=s;
    const free=s.phase==='free',q=min(1,s.rescue/.92);
    const ox=2550-360*q,oy=185+13*sin(s.t*2.3)-306*q;
    const strength=free?1-q:s.phase==='duel'?.9:.32;
    const dark=c.createRadialGradient(2650,287,20,2650,287,785);
    dark.addColorStop(0,'rgba(44,16,100,'+strength*.64+')');dark.addColorStop(1,'rgba(43,18,108,0)');
    c.fillStyle=dark;c.fillRect(1800,-500,1700,1610);
    if(!free){
      for(let i=0;i<s.curse;i++)beam(ox-15,oy,s.feathers[i].x,s.feathers[i].y,i);
      glow(p.x,p.y,180,'#7f37f7',.8);
      orb(p.x,p.y,113);
    }
    if(q<1)drawKing(ox,oy,370*(1-q*.62),t,strength);
    c.save();c.translate(p.x,p.y);c.scale(1.51,1.51);
    const blow=!free&&s.nextOrb<.37&&!a;
    actors.dragon({...s,dx:0,dy:0,dface:free&&s.rescue<.55?1:-1,type:'bubble',
      chat:0,joy:free?1:0,flap:11*t,cast:0,puff:blow?.8:0,blow:blow||a&&a.age<.22?1:0});
    c.restore();
    for(let i=0;i<s.curse;i++){
      const f=s.feathers[i];
      night.feather(f.x,f.y,84,t,(i-1)*.78+sin(t*2)*.15);
    }
    if(a){
      glow(a.x,a.y,93,a.returning?'#ffff7e':'#9c35f6',.8);
      orb(a.x,a.y,42+3*sin(6*t),!a.returning);
      if(a.returning)star(a.x,a.y,1.18,t*3);
      else night.feather(a.x,a.y,50,t,.48);
    }
  }
  function rival(b){
    const {x,y,face,stun,squash,frost,float}=b;
    if(!show(x)||b.warden&&s.unlocked&&!float)return;
    shadow(x,b.base,.56,47);
    const a=frost?.4:sin(17*s.t),img=images['bat.png'];
    c.save();c.translate(x,y);c.scale(-face*(1+squash*.19),1-squash*.29);
    c.rotate(.064*sin(s.t*5)+squash*.27);
    glow(0,5,76,'#9639ff',.41);
    for(const d of [-1,1]){
      c.save();c.translate(22*d,4);c.rotate(-d*(.47+a*.71));
      c.drawImage(img,d>0?50:657,751,560,380,d===1?-8:-69,-22,77,50);c.restore();
    }
    c.drawImage(img,stun||float||frost?641:0,18,637,661,-50,-58,100,107);
    c.restore();
    if(float)orb(x,y,59);
    else if(frost){
      c.save();c.translate(x,y);
      const ice=c.createLinearGradient(0,-44,0,48);
      ice.addColorStop(0,'#94fbffea');ice.addColorStop(.5,'#63cefb66');ice.addColorStop(1,'#526aead6');
      box(-64,-44,128,91,16,ice,'#d6fdff',3);
      c.fillStyle='#eaffff8e';c.fill(new Path2D('M-60 -37 L-31 -37 -57 29Z M-25 -36L-18 -36 -47 43Z M39 -37L59 -37 32 41 22 41Z'));
      c.strokeStyle='white';c.lineWidth=5;c.stroke(new Path2D('M-51 -42H52'));c.restore();
    }else if(stun){
      for(let i=0;i<3;i++)star(x+cos(s.t*6+i*tau/3)*35,y-56+9*sin(s.t*6+i*tau/3),.49);
    }else if(b.warden)night.feather(x,y-72,49,s.t,.4*sin(s.t));
  }
  function back(){
    opening();duel();
    for(const b of s.bats)rival(b);
    if(s.friend&&!s.crossed&&show(3525)){
      const y=501;
      glow(3534,y,99,'#ff68cf',.56);
      c.save();c.translate(3534,y);c.scale(1,.235);disc(0,0,76,'#ffcded6e','#fff3d3',5);c.restore();
      for(let i=0;i<4;i++){
        const q=(s.t*.67+i*.25)%1;
        c.save();c.globalAlpha=.75*sin(PI*q);orb(3490+q*134,491-q*139,9+15*q);c.restore();
      }
    }
  }
  const PI=Math.PI;
  function front(){
    for(const b of s.bolts)actors.bolt(b.x,b.y,b.type,b.angle,s.t);
    for(const f of s.blasts)actors.impact(f.x,f.y,f.type,f.q,s.t);
  }
  function cue(key,line,y=51,tint='#ffe18c'){
    c.save();c.font='700 23px "Segoe UI",system-ui,sans-serif';
    const len=c.measureText(line).width,kw=key?max(49,c.measureText(key).width+24):0;
    const width=len+kw+(key?54:55),left=640-width/2;
    box(left,y-27,width,54,27,'#151538ed','#fff6d591',1.5);
    if(key){
      box(left+7,y-20,kw,40,21,tint);
      text(key,left+7+kw/2,y,22,'#2c1b47');
    }
    text(line,640+(key?kw*.5+3:0),y,23,'#fff8df');c.restore();
  }
  function hud(){
    box(21,19,244,57,28,'#101031df','#fff4d390',1.6);
    star(54,47,1.02);text(s.stars+' / '+s.total,113,48,21,'#ffebad');
    for(let j=0;j<3;j++){
      const k=['bubble','ice','water'][j];gem(175+j*31,49,colors[k],.7,!s.items.find(i=>i.type===k).got)
    }
    // The camera keeps the landing in view during high magic combinations.
    // A small locator follows the player without limiting the height of a cast.
    const feet=s.y-s.camY;
    if(s.friend&&feet<204){
      if(feet<94){
        c.save();c.translate(s.x-s.camX,49);
        c.globalAlpha=min(1,(94-feet)/50);
        c.fillStyle='#ffe593';
        c.fill(new Path2D('M-14 -23L0 -43 14 -23Z'));
        disc(0,0,28,'#382150','#ffe593',3);
        c.scale(s.face,1);c.drawImage(images['cast-hero.png'],25,20,391,333,-30,-24,56,48);
        c.restore();
      }
      return;
    }
    const f=touch?(s.friend?{bubble:'Bubble',ice:'Frost',water:'Push'}[s.type]:'Wand'):'Space',e=touch?'Bounce':'E',j=touch?'Jump':'W / ↑';
    if(s.phase==='seal'){
      if(!s.moving){
        c.save();c.shadowColor='#302447cc';c.shadowBlur=15;c.shadowOffsetY=4;
        text('Buttercup Downs',519,98,61,'#fff4b3','center',850);c.restore();
        box(343,142,352,41,21,'#101236d9','#ffffff88',1.4);
        text('Chapter 1    •    Rescue Pip',519,161,22,'#fff7ec');
      }
      cue(f,'Break the purple feather!',638);
    }else if(s.phase==='duel'){
      cue(f,s.orb?.returning?'Back it goes!':'Send the bubbles back!',52);
      for(let i=0;i<3;i++){
        const x=508+i*130;
        if(i<s.curse)night.feather(x,638,57,s.t,.25);
        else star(x,638,1.1);
      }
    }else if(s.phase==='free')cue('','Pip is free!',52,'#ffbbdf');
    else if(!s.friend)cue(j,'Jump across the stream to find Pip!');
    else if(s.hintTime>0)cue('',s.hint);
    else if(!s.crossed)cue(e,'Hold to bounce from the pink ring →',51,'#ffd0f3');
    else if(!s.unlocked)cue(f,'Bubble the bat!',51,'#ffd0f3');
    else if(!s.practice)cue('','Dragon playground →');
    else if(s.x<6580){
      const label=s.type==='bubble'?'Try Frost’s ice wand!':s.type==='ice'?
        (s.bats.some(b=>b.frost)?'Switch to Splash!':'Freeze a bat into a step!'):'Push a frozen bat!';
      const key=s.type==='bubble'?(touch?'Ice':'2'):s.type==='ice'&&s.bats.some(b=>b.frost)?(touch?'Water':'3'):f;
      cue(key,label,51,colors[s.type]);
    }else cue('','Through the flowers! →');
    if(s.fall>0)text('Back to the bank!',640,328,42,'#fff6bd');
  }
  return {back,front,hud};
};
