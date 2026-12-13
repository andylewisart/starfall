// Distances are in stage pixels. y increases downwards, and the player's
// position is the point between the soles of her boots.
(()=>{
  const {min,max,sign,abs,sin,cos,PI}=Math;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v));
  const toward=(v,to,delta)=>v+clamp(to-v,-delta,delta);
  const mix=(a,b,f)=>a+(b-a)*f;
  const platforms=[
    [-155,514,1125],[1130,453,550],[1830,508,1860],
    [3920,294,1340],[5440,462,920],[6510,472,980],
    [5630,200,230,'secret'],[6130,137,198,'secret']
  ].map(([x,y,w,kind='island'],i)=>({x,y,w,kind,i}));
  const level={width:7460,water:638,platforms,goalX:7100,goalY:472};
  const highestCameraY=-145;
  const colors={bubble:'#ff9cdb',ice:'#b0caff',water:'#51f9e3'};
  const types=Object.keys(colors);
  function collectables(){
    const list=[];
    const add=(x,y,kind='star',type)=>list.push({x,y,kind,type,got:false,i:list.length});
    for(const [x,y] of [[405,440],[530,440],[860,398],[964,322],[1070,284],[1185,345],
      [1330,382],[1460,382],[1580,348],[1728,272],[1840,330],[1975,430],
      [2830,430],[2995,430],[3150,430],[3300,430],[3460,383],[3565,265],[3690,184],[3820,164],
      [3980,217],[4150,216],[4335,222],[4770,215],[4950,214],[5090,186],[5240,124],[5380,152],
      [5500,318],[5670,383],[5880,92],[6065,78],[6120,390],[6290,322],[6440,253],[6595,322],[6730,395],[6910,395]])add(x,y);
    add(3740,105,'gem','bubble');add(5744,126,'gem','ice');add(6210,69,'gem','water');
    return list;
  }
  const spans=(p,x,margin=12)=>x>=p.x-margin&&x<=p.x+p.w+margin;
  // Animation, combat and traversal advance on the same fixed simulation tick.
  window.makeJourney=(sound=()=>{},tip)=>{
    const s={};let coyote,jumpQueue,magicQueue,jumpCut,jumpHeld,heldMagic,active,respawn,invincible,bump,lockDir,slideGrace,spent,exitTimer;
    const story=makeStory(s,level,sound,say,tip);
    function fresh(){
      Object.assign(s,{t:0,x:238,y:514,vx:0,vy:0,face:1,dface:-1,dx:394,dy:344,camX:0,camY:0,lead:0,
        type:'bubble',oldType:null,swap:0,cast:0,jet:0,dash:0,float:0,slip:0,hurt:0,turn:0,skid:0,lean:0,trailing:0,
        run:0,air:0,lift:0,crouch:0,cheer:0,flap:0,joy:0,puff:0,blow:0,gaze:1,stride:0,land:0,launch:0,
        pads:[],fx:[],items:collectables(),stars:0,gems:0,win:0,complete:false,fall:0,falls:0,ground:platforms[0],safe:{x:238,y:514,p:platforms[0]},
        guards:0,bonks:0,invuln:0,cool:0,hint:'',hintTime:0,seen:new Set(),moving:false,atGate:false});
      story.reset();
      s.total=s.items.filter(i=>i.kind==='star').length;
      coyote=.115;jumpQueue=magicQueue=active=respawn=invincible=bump=lockDir=slideGrace=exitTimer=0;
      jumpCut=jumpHeld=heldMagic=false;spent={};s.spent=spent;
    }
    fresh();
    const fx=(kind,x,y,life=.57,type=s.type)=>s.fx.push({kind,x,y,age:0,life,type});
    function say(text,dur=2.6){s.hint=text;s.hintTime=dur}
    function once(key,text,dur){if(!s.seen.has(key)){s.seen.add(key);say(text,dur)}}
    function swap(type){
      if(!s.practice||s.type===type||s.complete||!types.includes(type))return;
      s.oldType=s.type;s.type=type;s.swap=1;s.cool=0;s.cast=0;heldMagic=false;magicQueue=0;
      fx('swap',s.dx,s.dy,.56);sound('swap',type);
      say({bubble:'Bubble bats   •   Hold jump to float',ice:'Freeze bats   •   Hold Freeze to skate',water:'Push ice   •   Spout up or surf →'}[type],2.38);
    }
    function jump(on){if(on&&!jumpHeld)jumpQueue=.155;jumpHeld=on}
    function magic(on){if(!s.friend)return;if(on&&!heldMagic)magicQueue=.16;heldMagic=on}
    function release(){story.cancel();heldMagic=jumpHeld=false;jumpQueue=magicQueue=0}
    function back(){
      const {p,x,y}=s.safe;
      Object.assign(s,{x,y,ground:p,vx:0,vy:0,face:1,dx:x+122,dy:y-155,land:.4,jet:0,dash:0,float:0,cast:0,slip:0,fall:0,invuln:1.22,turn:0});
      s.camX=clamp(x-405,0,level.width-1280);s.camY=clamp(y-510,highestCameraY,30);s.lead=0;
      coyote=.115;spent={};s.spent=spent;respawn=0;slideGrace=0;lockDir=0;invincible=1.22;jumpCut=false;
      fx('check',x,y-58,.61);sound('save');
    }
    function launch(speed,cuttable=false){
      s.vy=-speed;s.ground=null;s.launch=1;s.land=0;jumpQueue=0;coyote=0;
      jumpCut=cuttable;
    }
    function spring(p){
      p.press=1;launch(1120);s.y=p.y;s.joy=1;s.dash=0;
      fx('jump',s.x,s.y,.43);sound('bounce');
    }
    function cast(dir){
      if(s.cool>0)return;
      const {x,y,face,type,ground}=s;
      const key=type==='water'?(dir?'surf':'jet'):type;
      if(spent[key]&&type!=='ice'){return}
      const newPress=magicQueue>0;
      magicQueue=0;s.cast=1;s.cool=.24;spent[key]=true;
      if(type==='bubble'){
        let p={kind:'bubble',x:x-69,y:min(562,y-14),w:138,age:0,life:6.3,press:1};
        // A trampoline survives a dragon change. Recasting replaces only this one.
        s.pads=s.pads.filter(b=>b.kind!=='bubble');
        // Always launch. Only repeat the bounce if the camera can show at
        // least half of Lorelei on the trampoline when she comes back down.
        if(p.y>=highestCameraY+70)s.pads.push(p);
        s.jet=0;spring(p);
      }else if(type==='ice'){
        const strip=(kind,a,b,y)=>{
          if(b-a<12)return;
          const existing=s.pads.find(p=>p.kind===kind&&p.y===y&&a<p.x+p.w+4&&b>p.x-4);
          if(existing){
            const end=max(b,existing.x+existing.w);
            existing.x=min(a,existing.x);existing.w=end-existing.x;existing.life=6;
          }else s.pads.push({kind,x:a,w:b-a,y,age:0,life:6,press:0});
        };
        const left=x-(face>0?132:523),right=x+(face>0?523:132);
        // A solid shelf stays at the waterline between islands. A second
        // thin layer coats walkable stone without changing the floor height.
        let a=left;
        for(const p of platforms){
          if(p.kind!=='island'||p.x+p.w<=a||p.x>=right)continue;
          strip('frost',a,min(right,p.x+3),586);a=max(a,p.x+p.w-3);
        }
        strip('frost',a,right,586);
        for(let p of platforms)if(abs(y-p.y)<184)strip('slick',max(left,p.x),min(right,p.x+p.w),p.y);
        if(ground)slideGrace=.32;
        fx('ice',x+face*89,y-6,.48);s.cool=.32;
        if(newPress)sound('ice');
      }else if(dir){
        s.dash=1;s.jet=0;s.face=dir;s.vx=dir*925;s.vy=-95;
        s.ground=null;jumpCut=false;coyote=.11;sound('surf');
      }else{
        s.jetY=y;s.jet=1;s.dash=0;launch(1106);sound('jet');
      }
    }
    function repel(x){
      if(invincible)return;
      s.bonks++;invincible=1.35;s.hurt=1;s.dash=0;
      s.vx=(s.x<x?-1:1)*320;launch(290);sound('bump');
    }
    function step(dt,dir=0){
      
      s.t+=dt;const {t}=s;
      for(const p of s.fx)p.age+=dt;
      s.fx=s.fx.filter(f=>f.age<f.life);
      for(const p of s.pads){
        p.life-=dt;p.age+=dt;p.press=max(0,p.press-dt*4.7);
        if(p.life<=0&&p.kind==='bubble')fx('pop',p.x+p.w/2,p.y+52);
      }
      s.pads=s.pads.filter(p=>p.life>0);
      for(let [k,speed] of [['hintTime',1],['cool',1],['cast',2.21],['swap',2.8],['joy',1.22],['jet',1.57],['dash',4.1],['skid',4.7],['land',5.2],['launch',5.1],['hurt',2.9],['turn',3.1]])s[k]=max(0,s[k]-speed*dt);
      invincible=max(0,invincible-dt);s.invuln=invincible;
      lockDir=max(0,lockDir-dt);bump=max(0,bump-dt);slideGrace=max(0,slideGrace-dt);
      if(respawn>0){
        respawn-=dt;s.fall=clamp((.53-respawn)/.31);s.y+=dt*177;
        if(respawn<=0)back();
        return;
      }
      if(s.complete){
        exitTimer+=dt;s.win=clamp(exitTimer*1.18);s.cheer=.9+.1*sin(t*9);s.joy=1;
        dir=0;s.vx=0;s.hintTime=0;s.vy=0;
      }else{
        if(dir||jumpQueue||magicQueue)s.moving=true;
        // Kick up from the ice at a bank. On narrow channels the skater
        // would pass the entire patch of ice before reaching water level.
        if(s.ground&&s.type==='ice'&&heldMagic&&!jumpQueue&&abs(s.vx)>185){
          const edge=s.vx>0?s.ground.x+s.ground.w-s.x:s.x-s.ground.x;
          if(platforms.some(p=>{
            const gap=s.vx>0?p.x-s.x:s.x-(p.x+p.w);
            if(p.kind!=='island'||gap<=0)return false;
            return s.ground.kind==='frost'?s.y>p.y&&gap<119:
              s.ground.kind==='island'&&edge<15&&gap-edge<220&&abs(s.vx)>480;
          })){launch(705);fx('ice',s.x,s.y);sound('jump')}
        }
        if(s.ground)coyote=.119;else coyote=max(0,coyote-dt);
        if(dir&&dir!==s.face&&s.dash<.15){
          if(s.ground&&abs(s.vx)>130){s.skid=1;sound('skid')}
          s.face=dir;s.turn=1;
        }
        if((magicQueue>0||heldMagic&&s.type==='ice')&&!s.cool)cast(dir);
        if(jumpQueue>0&&coyote>0){
          let hard=abs(s.vx)>550;
          launch(hard?899:853,true);fx('jump',s.x,s.y,.38);sound('jump');
          s.dash=0;
        }
        jumpQueue=max(0,jumpQueue-dt);magicQueue=max(0,magicQueue-dt);
        if(!jumpHeld&&jumpCut&&s.vy<0){s.vy=max(-435,s.vy*.49);jumpCut=false}
        const ice=s.ground&&(s.ground.kind==='frost'||s.pads.some(p=>p.kind==='slick'&&p.y===s.ground.y&&spans(p,s.x,0)));
        if(ice)slideGrace=.13;
        const slick=!!ice||slideGrace>0;
        s.slip=toward(s.slip,slick?1:0,dt*6);
        const reversing=dir*s.vx<0;
        const top=slick?766:505;
        const traction=s.ground?(slick?(reversing?1380:dir?1620:202):(reversing?3770:dir?2390:3030)):dir?(reversing?1920:1560):370;
        const before=s.vx;
        if(s.dash>0){
          s.vx=s.face*(670+252*s.dash);s.vy=-80;
        }else{
          let target=dir*top;
          if(!s.ground&&dir&&!reversing&&abs(s.vx)>top)target=s.vx;
          s.vx=toward(s.vx,target,traction*dt);
        }
        if(reversing&&s.ground&&abs(s.vx)>100)s.skid=max(.76,s.skid);
        s.lean=mix(s.lean,clamp((s.vx-before)*s.face/dt/2200,-1,1),dt*13);
        s.trailing=toward(s.trailing,s.face*clamp(s.vx/280,-1,1),dt*9);
        if(s.turn>.98)s.trailing=s.face*clamp(before/280,-1,1);
        const floating=s.friend&&(jumpHeld||heldMagic)&&s.type==='bubble'&&!s.ground&&s.vy>=0&&!s.dash;
        s.float=toward(s.float,floating?1:0,dt*7);
        if(!s.dash){
          s.vy+=dt*1940;
          if(floating)s.vy=min(s.vy,max(188,s.vy-4600*dt));
          s.vy=min(s.vy,1010);
        }
        let oldX=s.x,oldY=s.y,prev=s.ground;
        const lo=s.phase==='duel'||s.phase==='free'?2010:54;
        const hi=s.phase==='seal'?697:s.phase==='duel'||s.phase==='free'?2630:!s.unlocked?4900:level.width-80;
        s.x=clamp(s.x+s.vx*dt,lo,hi);
        if((s.x===lo&&s.vx<0)||(s.x===hi&&s.vx>0))s.vx=0;
        // A cycle advances by ground distance, independent of frame rate.
        // One stride spans 260 rig units at the hero's stage scale.
        if(prev&&s.skid<.1)s.stride+=abs(s.x-oldX)*2*PI/(260*.783)*(1-.76*s.slip);
        s.y+=s.vy*dt;
        let landed=null;
        if(s.vy>=0)for(let p of [...platforms,...s.pads,...s.extraFloors]){
          if(p.kind==='slick'||!spans(p,s.x)||oldY>p.y+.6||s.y<p.y)continue;
          if(!landed||p.y<landed.y)landed=p;
        }
        s.ground=landed;
        if(landed){
          s.y=landed.y;
          if(landed.kind==='bubble'){
            spring(landed);
          }else{
            if(!prev&&s.vy>165){
              s.land=clamp(s.vy/751,.42,1);fx('land',s.x,s.y,.33);sound('land');
            }
            s.vy=0;s.jet=0;s.dash=0;jumpCut=false;spent={};s.spent=spent;
            if(landed.kind==='island'&&s.x>landed.x+27&&s.x<landed.x+landed.w-23&&s.safe.p!==landed){
              // A backward landing on the final bank must still respawn before the finish.
              const fromLeft=s.face>0||landed.x+landed.w>=level.goalX;
              s.safe={x:landed.x+(fromLeft?103:landed.w-103),y:landed.y,p:landed};
              fx('check',s.x,s.y-45,.6);
            }
          }
        }
        if(s.y>level.water+15){
          fx('splash',s.x,level.water,.79);sound('splash');s.falls++;respawn=.53;s.float=0;s.dash=0;release();
          return;
        }
        story.step(dt,dir,repel,launch);
        for(const item of s.items){
          if(item.got||abs(s.x-item.x)>47||item.y<s.y-142||item.y>s.y+18)continue;
          item.got=true;fx(item.kind,item.x,item.y,.61,item.type);sound(item.kind);
          if(item.kind==='star'){s.stars++;s.joy=max(.38,s.joy)}
          else {s.gems++;s.joy=1;say(['A hidden jewel!','Two jewels!','All three jewels!'][s.gems-1])}
        }
        if(s.x>=level.goalX-48&&s.y>=level.goalY-90&&s.ground){
          s.complete=true;s.win=.01;sound('win');fx('win',s.x,s.y-86,2.6);s.joy=1;release();
        }
      }
      // Motion cues use physical velocity, including the residual speed of a skid.
      s.air=toward(s.air,!s.ground?1:0,dt*11);
      const blocked=(s.x===54&&s.vx<0)||(s.x===level.width-80&&s.vx>0);
      s.run=toward(s.run,s.ground&&!blocked?clamp(abs(s.vx)/370):0,dt*9);
      if(s.ground&&!s.run)s.stride=0;
      s.lift=clamp(-s.vy/770,-1,1);
      s.crouch=max(s.land*.78,s.skid*.38,.31*s.launch,s.hurt*.45);
      s.gaze=clamp(1-s.run-s.air+s.swap*.5);s.flap+=dt*(12+4*s.cast+s.run*3);
      s.puff=clamp(s.cast*1.88-1);s.blow=clamp(2*s.cast)*(1-s.puff*.42);
      // Keep the companion in the player's field of view on quick reversals.
      const still=1-clamp(abs(s.vx)/255);
      const targetX=clamp(s.x+s.face*mix(-123,149,still)-s.vx*.018,88,level.width-82);
      s.dx=mix(s.dx,targetX,1-Math.exp(-dt*4.85));
      const close=clamp((145-abs(s.x-s.dx))/90);
      const wantY=s.y-159-close*62-sin(t*3.4)*11+cos(s.flap)*3+clamp(s.vy*.07,-34,30);
      s.dy=mix(s.dy,max(s.camY+99,wantY),1-Math.exp(-dt*(6.5+close*11)));
      if(abs(s.x-s.dx)>46)s.dface=sign(s.x-s.dx);
      s.lead=mix(s.lead,clamp(s.vx*.199,-126,126),1-Math.exp(-dt*2.64));
      let camGoal=s.phase==='duel'||s.phase==='free'?1880:clamp(s.x-538+s.lead,0,level.width-1280);
      s.camX=mix(s.camX,camGoal,1-Math.exp(-dt*6.08));
      let up=clamp((388-s.y)*.68,0,-highestCameraY);
      s.camY=mix(s.camY,clamp(-up+max(0,s.y-532)*.36,highestCameraY,34),1-Math.exp(-dt*5));
    }
    return {s,level,step,swap,jump,magic,release,wand:story.shoot,reset:fresh,back,types,colors};
  };
})();
