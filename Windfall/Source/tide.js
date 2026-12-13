// Tideheart. The lift, bridge and curling stone stay where the friends
// left them, including when Lorelei goes back through the gate.
window.makeTide=(s,level,sound,winter)=>{
  const {sin,cos,abs,max,min}=Math;
  const [shore,lift,channel,bank,home]=level.platforms.slice(34,39);
  const dock=18550;
  const ripple=(x,y,type='water')=>s.blasts.push({x,y,type,q:0});
  function reset(){
    Object.assign(s,{waterRealm:false,waterFriend:false,waterCount:3,waterThaw:0,
      waterPet:{x:16800,y:2080},waterFeathers:[{},{},{}],
      tideRaised:false,riseAge:0,tideFrozen:false,freezeTideAge:0,
      stoneX:17620,stoneV:0,stoneShot:false,waveX:0,shell:false,shellAt:0,
      bellBubble:null,bellRung:false,tideDone:false,trio:0,tideStop:0,flagWait:false});
    bob();
  }
  function bob(){
    const p=s.waterPet;
    p.y=2080+14*sin(s.t*2.45);
    s.waterFeathers.forEach((f,i)=>{
      f.x=p.x+(i-1)*137+7*cos(s.t*3+i);
      f.y=p.y-(i===1?142:35)+9*sin(s.t*3+i);
    });
  }
  function target(){
    if(s.waterRealm&&s.waterCount)return s.waterFeathers[s.waterCount-1];
  }
  function hit(f){
    if(f!==target())return;
    s.waterCount--;ripple(f.x,f.y,'bubble');
    if(!s.waterCount){s.waterThaw=.001;sound('waterfree')}
    else sound('gem');
  }
  function spout(){
    if(!s.waterRealm||s.tideRaised)return;
    s.tideRaised=true;s.riseAge=0;sound('waterrise');
    ripple(s.x,shore.y-10);
  }
  function freeze(){
    if(!s.waterRealm||!s.tideRaised||s.tideFrozen)return;
    s.tideFrozen=true;s.freezeTideAge=0;sound('icebridge');
    ripple(channel.x,channel.y,'ice');
  }
  function surf(dir){
    if(!s.waterRealm||!s.tideFrozen||s.stoneShot||abs(s.y-channel.y)>170)return;
    // The wave pushes a floating shell trapped in a puck of ice. Skating
    // past it is always safe and the bridge never depends on the bonus.
    if(dir>0&&s.x>s.stoneX-810&&s.x<s.stoneX+80){
      s.stoneShot=true;s.waveX=s.x+42;
    }
  }
  function bounce(){
    if(!s.waterRealm||!s.tideFrozen||s.x<18100||s.bellRung||s.bellBubble)return;
    s.bellBubble={x:s.x,y:s.y-27,t:s.t};
  }
  function bellPosition(){
    const b=s.bellBubble;
    if(!b)return;
    const q=min(1,(s.t-b.t)/.93);
    return {x:b.x+(19560-b.x)*q,y:b.y+(1644-b.y)*q-135*sin(q*Math.PI)};
  }
  function visible(p){
    return p!==lift&&p!==channel||(p===lift?s.tideRaised:s.tideFrozen);
  }
  function arrive(p){
    if(p!==bank||s.difficulty!==0||s.tideDone)return;
    s.flagWait=s.x<18690&&s.vx>0;
  }
  function brake(dir,jump,magic){
    if(!s.waterRealm)return dir;
    if(dir<=0||jump||magic){s.tideStop=0;s.flagWait=false}
    return s.tideStop?0:dir;
  }
  function stopAt(x){
    s.x=x;s.vx=0;s.tideStop=x;s.flagWait=false;
  }
  function step(dt){
    if(!s.waterRealm)return;
    if(s.waterCount)bob();
    else if(!s.waterFriend){
      s.waterThaw+=dt;
      const q=min(1,s.waterThaw/1.45),a=q*q*(3-2*q);
      s.waterPet.x=16800+(s.x+118-16800)*a;
      s.waterPet.y=2080+(s.y-2240)*a-122*sin(Math.PI*q);
      if(q>=1){
        s.waterFriend=true;s.dx=s.waterPet.x;s.dy=s.waterPet.y;
        winter.choose('water',true);s.swap=0;s.oldType=null;
      }
    }
    if(s.tideRaised)s.riseAge+=dt;
    if(s.tideFrozen)s.freezeTideAge+=dt;
    if(s.dash>0&&s.vx>0)surf(1);
    if(s.waveX){
      s.waveX+=1650*dt;
      if(s.waveX>=s.stoneX-38){
        s.waveX=0;s.stoneV=1530;ripple(s.stoneX,channel.y-34);
      }
    }
    if(s.stoneV){
      s.stoneX=min(dock,s.stoneX+s.stoneV*dt);
      s.stoneV=max(0,s.stoneV-dt*720);
      if(s.stoneX===dock){
        s.stoneV=0;s.shell=true;s.shellAt=s.t;sound('gem');ripple(dock,bank.y-34,'ice');
      }
    }
    if(s.difficulty===0&&s.vx>0){
      if(s.ground===shore&&s.x>=16990&&!s.tideRaised)stopAt(16990);
      if(s.ground===lift&&s.x>=17270&&!s.tideFrozen)stopAt(17270);
      if(s.ground===bank&&s.flagWait&&s.x>=18655)stopAt(18655);
    }
    if(s.trio>0){s.trio+=dt;if(s.trio>4.3)s.trio=0}
    if(s.bellBubble&&s.t-s.bellBubble.t>=.93){
      s.bellBubble=null;s.bellRung=true;sound('gem');ripple(19560,1644,'bubble');
    }
    if(s.bellRung&&!s.tideDone&&s.ground===home&&s.x>=19560){
      s.tideDone=true;s.trio=.001;s.joy=1;s.gates[14].active=true;
      sound('waterfinish');ripple(s.x,s.y-99,'bubble');
      if(s.difficulty===0)stopAt(s.x);
    }
  }
  function hint(touch,door,wand){
    const swap=touch?'Swap':'Q',power=touch?'Power':'E';
    if(s.iceRealm&&s.ground?.i===28&&s.starTime<=0&&!s.pearlPop){
      if(s.x<14685)return [door,s.waterFriend?'Visit Tideheart':'Find Splash!'];
      if(!s.waterFriend)return abs(s.x-14820)<100?[door,'Windfall   •   Splash ←']:['←','Find Splash at the teal gate'];
    }
    if(!s.waterRealm)return;
    if(s.trio)return ['',s.shell?'Three friends! Golden shell!':'Three friends together!'];
    if(s.ground===shore&&s.x<16205&&s.face===-1)return [door,'Back to the Ice Kingdom'];
    if(s.waterCount&&s.x>17400)return ['←','Back to Splash!'];
    if(s.waterCount)return [wand,'Free Splash  •  '+s.waterCount+' left'];
    if(!s.waterFriend)return ['','Splash is free!'];
    if(s.ground===home&&s.tideDone)return [door,'Home to Windfall'];
    if(!s.tideRaised||s.ground===shore){
      if(s.x<16240)return ['→','To the fountain'];
      if(s.type!=='water')return [swap,'Call Splash'];
      return abs(s.vx)>32?['','Stop to use Spout']:[touch?'Spout':power,'Spout up!'];
    }
    if(!s.tideFrozen){
      if(s.jet>.05)return ['','Up goes the water!'];
      if(s.type!=='ice')return [swap,'Call Frost'];
      return [touch?'Freeze':power,'Freeze the river!'];
    }
    if(s.ground===home){
      if(!s.bellRung&&!s.bellBubble)return s.type==='bubble'?[touch?'Bounce':power,'Ring the bell!']:[swap,'Pip can ring the bell'];
      return s.x<19560?['→','To the sun bell']:['','Here comes the bubble!'];
    }
    if(s.x>=19240&&!s.ground)return ['→','To the sun bell'];
    if(s.x>=18370){
      if(s.type!=='bubble')return [swap,'Call Pip at the flags'];
      if(s.spent.bubble)return [touch?'Bounce':power,'Keep holding →'];
      return [touch?'Bounce':power,'Hold with Right →'];
    }
    if(s.type==='water'&&!s.stoneShot&&s.x>16790&&s.x<s.stoneX)
      return [touch?'Surf':power,'Run + surf at the shell!'];
    return ['→','Skate to the pink flags!'];
  }
  return {reset,step,target,hit,spout,freeze,surf,bounce,bellPosition,visible,arrive,brake,hint};
};
