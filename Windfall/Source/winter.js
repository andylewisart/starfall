// Frost's spell changes terrain. Companion selection never replenishes an
// airborne jump or bounce. Only touching a platform does that.
window.makeWinter=(s,level,sound,say)=>{
  const {abs,min,max,cos,sin,hypot}=Math;
  const [hall,lake,island,exit]=level.platforms.slice(25,29);
  const end=lake.x+lake.w;
  const stairs=level.platforms.slice(29,33);
  const flake=(x,y)=>s.blasts.push({x,y,type:'ice',q:0});
  function reset(){
    Object.assign(s,{iceRealm:false,frostFriend:false,frostCount:3,thaw:0,
      frostPet:{x:10900,y:1990},frostFeathers:[{},{},{}],frostPatches:[],
      lakeFrozen:false,freezeAge:0,fallsFrozen:false,stairs:[],iceFlight:false,
      relay:false,direct:false,skyPearl:false,pearlPop:null,iceRoute:false,iceBreath:0,slideTime:0,
      waitOnIsland:false,islandStop:false,starTime:0,challengeOpen:false});
    feathers();
  }
  function feathers(){
    const pet=s.frostPet;
    pet.y=1990+sin(s.t*2.4)*13;
    s.frostFeathers.forEach((f,i)=>{
      f.x=pet.x+130*(i-1)+6*cos(3*s.t+i);
      f.y=pet.y-(i===1?149:44)+6*sin(3*s.t+i);
    });
  }
  function target(){
    if(s.iceRealm&&s.frostCount&&abs(s.x-s.frostPet.x)<795)return s.frostFeathers[s.frostCount-1];
  }
  function hit(mark){
    if(!s.frostCount||mark!==s.frostFeathers[s.frostCount-1])return;
    s.frostCount--;flake(mark.x,mark.y);
    if(!s.frostCount){
      s.thaw=.001;flake(s.frostPet.x,s.frostPet.y);sound('icefree');
    }else sound('gem');
  }
  function choose(type,silent=false){
    if(!s.frostFriend||type==='water'&&!s.waterFriend||s.type===type||s.fall||s.complete||s.warp)return false;
    s.oldType=s.type;s.type=type;s.swap=1;s.joy=.78;s.cool=0;s.cast=0;
    if(s.iceFlight&&type==='bubble')s.relay=true;
    if(!silent)sound(type==='ice'?'frostcall':type==='water'?'watercall':'rescue');
    return true;
  }
  function freeze(){
    if(s.iceBreath>0)return;
    s.iceBreath=.44;s.cast=1;s.moving=true;
    sound('icebreath');
    if(s.iceRealm&&s.x<=end&&!s.lakeFrozen){
      s.lakeFrozen=true;s.freezeAge=0;
      flake(lake.x,lake.y);
    }
    if(!s.iceRealm&&!s.sun&&!s.fallsFrozen&&abs(s.x-3865)<660&&abs(s.y-2220)<490){
      s.fallsFrozen=true;
      s.stairs=stairs.map(p=>({...p,kind:'ice',age:0,life:Infinity}));
      flake(3865,2070);
      say('Ice stairs! Jump up the falls',2.4);
    }
    const p=s.ground;
    if(!p||p.i===26||p.i>=29&&p.i!==35)return;
    const runway=p===hall&&s.pearlBubble;
    const x=runway?min(10400,s.x):max(p.x,s.x-(s.face>0?145:770));
    const right=runway?p.x+p.w:min(p.x+p.w,s.x+(s.face>0?770:145));
    s.frostPatches=s.frostPatches.filter(q=>q.i!==p.i);
    s.frostPatches.push({i:p.i,x,y:p.y,w:right-x,age:0,life:Infinity,kind:'slick'});
    flake(s.x+s.face*82,s.y-8);
  }
  function icy(){
    return s.ground&&(s.ground===lake||s.ground.i===36||s.frostPatches.some(q=>q.i===s.ground.i&&s.x>=q.x&&s.x<=q.x+q.w));
  }
  // The five orbiting stars count as part of the pickup. Use the same
  // bobbing centre for drawing and collision, in either travel direction.
  const skyPosition=()=>({x:14120,y:1470+9*sin(3*s.t)});
  function awardPearl(x,y){
    if(s.skyPearl)return;
    s.skyPearl=true;s.pearlPop={x,y,t:s.t};s.joy=1;
    sound('gem');
  }
  function checkPearl(){
    if(s.pearlPop&&s.t-s.pearlPop.t>2.4)s.pearlPop=null;
    if(!s.iceRealm||s.skyPearl)return;
    const {x,y}=skyPosition();
    const dx=max(0,abs(s.x-x)-53),dy=max(0,y-s.y-8,s.y-154-y);
    if(hypot(dx,dy*1.15)<=57)awardPearl(x,y);
  }
  function step(dt){
    checkPearl();
    for(const p of [...s.frostPatches,...s.stairs])p.age+=dt;
    s.iceBreath=max(0,s.iceBreath-dt);
    s.starTime=max(0,s.starTime-dt);
    if(s.lakeFrozen)s.freezeAge+=dt;
    if(s.frostCount)feathers();
    else if(!s.frostFriend){
      s.thaw+=dt;
      const q=min(1,s.thaw/1.45),a=q*q*(3-2*q);
      s.frostPet.x=10900+(s.x+117-10900)*a;
      s.frostPet.y=1990+(s.y-2150)*a-116*sin(q*Math.PI);
      if(q===1){
        s.frostFriend=true;
        s.dx=s.frostPet.x;s.dy=s.frostPet.y;choose('ice');s.swap=0;s.oldType=null;
        say('Frost joins you!',1.55);
      }
    }
  }
  function depart(){
    s.iceFlight=true;s.relay=false;s.slideTime=0;
    sound('icejump');flake(end,level.rampY(end));
  }
  function arrive(p){
    if(p===exit&&!s.iceRoute){
      s.iceRoute=true;s.gates[10].active=s.gates[11].active=true;
      s.gates[12].active=s.gates[13].active=true;
      sound('route');flake(14820,1862);
    }
    if(p===exit&&s.iceFlight&&s.relay&&s.spent.bubble&&!s.direct){
      s.direct=true;s.starTime=3;flake(s.x,s.y-60);
      // A perfect relay still earns the pickup even if the arc sailed over it.
      awardPearl(s.x,s.y-80);
    }
    if(p===island&&s.iceFlight&&s.difficulty===0){
      // Let the youngest explorers release Right and swap at rest.
      s.waitOnIsland=true;
    }
    s.iceFlight=s.relay=false;
  }
  function hint(touch,j,d,f){
    const e=touch?'Freeze':'E',q=touch?'Swap':'Q';
    if(s.iceRealm){
      if(s.ground===hall&&abs(s.x-10200)<100&&s.face===-1)return [d,'Back through the falls'];
      if(s.frostCount)return [f,'Free Frost  •  '+s.frostCount+' left'];
      if(!s.frostFriend)return ['','The spell is breaking!'];
      if(s.hintTime>0&&s.hint==='Frost joins you!')return ['',s.hint];
      if(!s.lakeFrozen)return s.type==='ice'?[e,'Freeze the lake']:[q,'Call Frost'];
      if(s.starTime>0)return ['',s.pearlPop?'Sky Pearl! Perfect relay!':'Perfect relay!'];
      if(s.pearlPop)return ['','Sky Pearl collected!'];
      if(!s.skyPearl&&abs(s.x-14120)<370&&s.y<1790&&!s.iceFlight)
        return [s.x<14120?'→':'←','Touch the Sky Pearl!'];
      if(s.ground===exit)return abs(s.x-14820)<105?[d,'Back to Windfall']:[s.x<14820?'→':'←','To the portal'];
      if(s.iceFlight){
        if(s.difficulty===0&&!s.relay)return ['','Land on the island'];
        if(s.type!=='bubble')return [q,'Call Pip in the air!'];
        return [touch?'Bounce':'E',s.spent.bubble?'Hold to float →':'Bounce and hold →'];
      }
      if(s.ground===island||s.safe.p===island&&!s.ground){
        if(s.type!=='bubble')return [q,'Switch to Pip'];
        return [touch?'Bounce':'E',s.x<13700?'Run to the flags →':'Hold with Right →'];
      }
      if(s.ground===hall&&s.type!=='ice'&&abs(s.vx)<80)
        return ['→','Skate! Frost is faster'];
      return ['→','Slide up the ramp!'];
    }
    if(!s.sun&&s.friend&&s.x>3195&&s.x<4540&&s.y>1790){
      if(s.frostFriend&&!s.fallsFrozen&&abs(s.x-3865)<660&&abs(s.y-2220)<490)
        return s.type==='ice'?[e,'Freeze the waterfall']:[q,'Call Frost for the falls'];
      if(s.fallsFrozen&&s.ground?.i===9)return [j,'Jump up the ice stairs ↖'];
      if(s.fallsFrozen&&s.x>3380&&s.x<4470&&s.y<=2350)
        return s.x>3740?['←','To the ice stairs']:[j,'Climb the ice stairs'];
    }
  }
  return {reset,step,hit,target,choose,freeze,icy,depart,arrive,hint,skyPosition};
};
