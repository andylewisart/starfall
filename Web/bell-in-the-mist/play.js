// Lorelei's star wakes roots. Pebble makes a loose stone heavy. The ground
// answers both, and it never stops being ground: everything here is measured
// against live positions, so a stone can carry her while it moves.
(function(G){
  'use strict';
  const {abs,min,max,sin,cos,hypot,PI,atan2,floor,sign,exp}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const colors={star:'#ffe384',bubble:'#ff9acc',ice:'#9ae7ff',water:'#5bfff4',luck:'#c6ffb2',stone:'#c98bff'};
  const names={star:'Wand',bubble:'Pip',ice:'Frost',water:'Splash',luck:'Lucky'};
  const visitTeam=['bubble','ice','water','luck'];
  const FLOOR=1180;                          // below this, only cloud
  const stops=[
    ['home',300,'The Dry River','sign'],['bank2',2700,'Owl Gate','owlgate'],['reach',5950,'Breaking Point','cradle'],
    ['rock',9560,'Pebble’s Garden','happy'],['gate',11330,'The Root Road','starflower'],
    ['bal',16900,'The Balance Trees','trunk'],['foot',21090,'The Stair','column'],['crag',23010,'Sky Bell','skybell']
  ];
  function game({emit=()=>{},visit=false,save=null,earned=visitTeam,inherit=null,tapRun=null,heard=!!G.heard}={}){
    const map=G.createValley(visit),{land,stones,roots,solid,byId,stars,gems,ribbons,foes,air}=map,F=G.flight;
    const held=new Set();
    const team=visitTeam.filter(k=>k==='bubble'||visit&&earned.includes(k));
    const s={
      x:300,y:660,vx:0,vy:0,face:1,t:0,floor:byId.home,last:'home',safeX:300,slope:0,
      kind:'star',partner:null,swap:-30,abilityAt:-10,stride:0,turn:0,boots:false,
      coyote:0,airStep:false,buffer:0,burst:false,spent:false,floating:false,flight:0,
      shot:null,wand:0,aim:0,chain:0,landed:-40,jumpAt:-40,cloud:0,queued:null,
      stun:0,safe:0,miss:0,thunder:0,featherAt:-30,hits:0,fails:0,cleared:0,sprung:-9,rest:false,
      open:{},saw:{},read:[],revealed:{},flags:{},lastRoom:-1,room:null,scene:null,
      done:false,complete:false,bellAt:-100,pip:false,wind:null,fly:null,
      visit,team,count:0,jewels:0,found:0,award:{},toast:null,point:null,travelAt:-3
    };
    const w={...map,s,held,emit};
    function speak(...keys){
      const lines=keys.filter(k=>!s.read.includes(k));
      if(!lines.length)return;
      s.read.push(...lines);emit('talk',lines);
    }
    function toast(msg,seconds=2.6){s.toast={msg,expire:s.t+seconds};}
    function open(key,past=false){
      if(s.open[key]!=null)return false;
      s.open[key]=past?-30:s.t;if(!past)emit('change',key);
      return true;
    }

    // ---- The ground -------------------------------------------------------
    const pin=e=>{
      if(Array.isArray(e))return e;
      const p=byId[e.on];return [p.x+p.w*e.u+e.dx,p.y+e.dy];
    };
    function hang(r){
      const [x,ya]=pin(r.a),[end,yb]=pin(r.b);
      Object.assign(r,{x,end,ya,yb,w:end-x,mx:(x+end)/2,y:(ya+yb)/2+r.sag*.6});
    }
    // The curve of a root, with her weight in it.
    function curve(r,x){
      const u=clamp((x-r.x)/max(1,r.w)),l=clamp(r.lx,.08,.92);
      const press=u<l?u/l:(1-u)/(1-l);
      return r.ya+(r.yb-r.ya)*u+r.sag*4*u*(1-u)+r.wave*sin(2*PI*u)+r.load*press*(2-press);
    }
    const top=(p,x)=>p.kind==='root'?curve(p,x):p.y;
    const cell=(r,x)=>clamp(floor((x-r.x)/r.w*r.dry),0,r.dry-1);
    function active(p){
      if(!p)return false;
      if(p.kind==='air')return !!s.fly;
      if(p.kind==='root')return p.dry?!p.asleep:p.grown!=null&&s.t-p.grown>.42;
      return !p.when||s.open[p.when]!=null&&s.t-s.open[p.when]>.33;
    }
    const firm=(p,x)=>active(p)&&!(p.dry&&!visit&&p.gone[cell(p,x)]!=null);
    for(const r of roots)if(r.dry){r.hit=Array(r.dry).fill(null);r.gone=Array(r.dry).fill(null);}
    function mend(r){r.hit.fill(null);r.gone.fill(null);}
    function dryRoads(){
      if(visit)return;
      for(const r of roots){
        if(!r.dry)continue;
        if(s.floor===r&&!s.miss){
          const i=cell(r,s.x);
          if(r.hit[i]==null){r.hit[i]=s.t;emit('crack',{r,i,x:s.x,y:s.y});}
        }
        let lost=0;
        for(let i=0;i<r.dry;i++){
          if(r.hit[i]!=null&&r.gone[i]==null&&s.t-r.hit[i]>.66){
            r.gone[i]=s.t;const x=r.x+(i+.5)/r.dry*r.w;emit('snap',{r,i,x,y:curve(r,x)});
          }
          if(r.gone[i]!=null)lost++;
        }
        // Out of sight, a broken road is made whole. Nobody gets stranded.
        if(lost&&(s.x<r.x-1250||s.x>r.end+1250))mend(r);
      }
    }
    // Stones ease toward a height instead of jumping to it.
    function seek(p,y,dt,down=235,up=185){
      const d=y-p.y,want=clamp(d*4.2,-up,down);
      p.v+=clamp(want-p.v,-620*dt,760*dt);
      const next=p.y+p.v*dt;
      if(abs(d)<1.2&&abs(p.v)<26){p.v=0;return y;}
      return next;
    }
    function drift(p,dt){
      const age=p.since==null?0:s.t-p.since,h=p.home;
      // Her landing sinks a tethered stone, and the last vine takes the strain.
      const dip=p.pull==null?0:22*sin(PI*clamp((s.t-p.pull)/1.15))+(p.since==null?2.4*sin(s.t*64):0);
      const bob=4*sin(s.t*1.3+p.phase)+dip;
      if(p.lock)return [p.x+(p.lock[0]-p.x)*(1-exp(-dt*5)),p.y+(p.lock[1]-p.y)*(1-exp(-dt*5))];
      if(p.mode==='drift'){
        if(p.since==null)return [h.x,h.y+bob];
        const k=(1-cos(PI*age/p.go.T))/2;
        return [h.x+p.go.dx*k,h.y+p.go.dy*k+bob*smooth(age)];
      }
      if(p.mode==='loop'){
        if(p.since==null)return [h.x,h.y+bob];
        return [h.x+p.go.dx*smooth(age/2.2),h.y-p.go.ay*sin(2*PI*max(0,age-.5)/p.go.T)*smooth(age/1.6)+bob];
      }
      if(p.mode==='lost'){
        if(p.since==null)return [h.x,h.y+bob];
        const k=smooth(age/7.2);
        return [h.x+690*k,h.y-190*sin(k*PI*.62)+7*sin(s.t*2.1)+bob];
      }
      if(p.mode==='heavy'){
        const heavy=w.peb.on===p;
        const y=visit?p.visitY:heavy?p.low:h.y;
        const was=p.y,n=seek(p,y+(heavy||visit?0:bob),dt,330,205);
        if(heavy&&!p.down&&n>p.low-2){p.down=true;emit('thud',p);}
        if(!heavy)p.down=false;
        return [h.x,abs(n-was)>40?was:n];
      }
      if(p.mode==='bed'){
        const free=!rooms[0].done&&!w.tied().has(p.bed);
        return [h.x+(free?3*sin(s.t*2.3+p.phase):0),h.y+(free?7*sin(s.t*1.7+p.bed):2*sin(s.t+p.bed))];
      }
      return [p.x,p.y];
    }
    function moveStones(dt){
      if(!visit)for(const r of rooms)r.move?.(dt);
      for(const p of stones){
        const x0=p.x,y0=p.y;
        const [x,y]=p.mode==='pair'?[p.home.x,p.next??p.y]:drift(p,dt);
        p.x=x;p.y=y;p.end=x+p.w;p.mx=x+p.w/2;p.dx=x-x0;p.dy=y-y0;
      }
      for(const r of roots){
        const wet=s.floor===r,age=s.t-s.landed;
        const l=wet?clamp((s.x-r.x)/max(1,r.w)):r.lx;
        r.lx+=(l-r.lx)*(1-exp(-dt*(wet?16:3)));
        const want=wet&&!r.dry?19*4*l*(1-l)+(age<.12?6:0):wet?9:0;
        r.lv+=((want-r.load)*190-r.lv*10.5)*dt;r.load=clamp(r.load+r.lv*dt,-26,46);
        hang(r);
      }
    }

    // ---- Puzzles ----------------------------------------------------------
    const rooms=G.rooms.map((b,id)=>{
      const p={id,b,done:false,solvedAt:-40,history:[],left:b.budget,at:-9,guide:null};
      if(id===0){
        p.on=[];
        p.cast=i=>{
          if(p.on.includes(i))return false;
          p.history.push({on:p.on.slice(),x:s.x,y:s.y});
          p.on.push(i);p.left--;p.at=s.t;p.grew=p.grew||{};p.grew[i]=s.t;
          if(G.tied(p.on).size===4)finish(p);
          return true;
        };
        p.undo=()=>{const h=p.history.pop();if(!h)return false;p.on=h.on;p.left++;p.guide=null;return true;};
        p.reset=()=>{if(!p.history.length)return false;p.on=[];p.history=[];p.left=b.budget;p.guide=null;return true;};
        p.hint=()=>{
          const have=G.tied(p.on),n=p.on.length;
          if(!p.left)return 'Out of starlight. Undo a root that ties two beds already joined.';
          for(const set of [[0,2],[0,1],[1,2]].flatMap(a=>[[3,5],[3,4],[4,5]].map(b=>[...a,...b]))){
            if(!p.on.every(i=>set.includes(i)))continue;
            p.guide=set.find(i=>!p.on.includes(i));
            return n?have.size>1?'Those are holding. Which bed is still loose?':'Now tie the next bed to that one.':
              'A bed only holds if you can follow roots from it back to the rock. Start there.';
          }
          return 'Two roots are doing one job. Undo one of them.';
        };
      }else{
        const list=b.stones.map(k=>byId[k]);
        p.fresh=()=>({lock:{},hold:null,wait:[]});p.z=p.fresh();
        p.h=()=>list.map(q=>(G.at(0)-q.y)/G.NOTCH);
        p.move=dt=>{
          if(p.done&&p.settled)return;
          const goal=G.wants(b,p.z);
          list.forEach((q,i)=>{
            if(q.kind!=='stone')return;
            const was=q.y,y=G.at(goal[i])+(i in p.z.lock||p.z.hold===i?0:4*sin(s.t*1.2+q.phase));
            q.next=seek(q,y,dt);
            // One cable over one branch: what this end gives, the other takes.
            const m=G.mate(b,i);
            if(m>=0&&m<i){q.next=G.at(b.rest[i]+b.rest[m])-list[m].next+G.at(0);q.v=-list[m].v;}
            if(p.z.hold===i&&!q.down&&q.next>G.at(b.low[i])-3){q.down=true;emit('thud',q);}
            if(p.z.hold!==i)q.down=false;
          });
          if(p.z.wait.length)for(const i of G.grips(b,p.z,p.h())){
            const r=byId[b.roots[i+1]];r.grown=s.t;p.at=s.t;emit('grip',r);
          }
        };
        p.snap=()=>({lock:{...p.z.lock},hold:p.z.hold,wait:p.z.wait.slice(),y:list.map(q=>q.y),at:p.index(),left:p.left});
        p.index=()=>s.floor===byId[b.home]?-1:s.floor===byId[b.exit]?list.length:list.indexOf(s.floor);
        p.put=h=>{
          p.z={lock:{...h.lock},hold:h.hold,wait:h.wait.slice()};p.left=h.left;
          list.forEach((q,i)=>{if(q.kind==='stone'){q.y=q.next=h.y[i];q.v=0;}});
          for(const k of b.roots||[])if(k){const r=byId[k];if(!((r.n+1) in p.z.lock))r.grown=null;}
          roots.forEach(hang);
          const q=h.at<0||h.at>=list.length?byId[b.home]:list[h.at];
          w.peb.sit(h.hold==null?null:list[h.hold],true);
          stand(q,q.kind==='stone'?q.mx:min(s.x,q.end-60));
        };
        p.keep=()=>{p.history.push(p.snap());if(p.history.length>40)p.history.shift();};
        p.undo=()=>{const h=p.history.pop();if(!h)return false;p.put(h);return true;};
        p.reset=()=>{
          p.history=[];
          p.put({lock:{},hold:null,wait:[],y:b.rest.map(G.at),at:-1,left:b.budget});
          stand(byId[b.home],byId[b.home].end-150);
          return true;
        };
        // A star at the end of whatever she is standing on.
        p.root=i=>{
          if(p.left<=0)return 'empty';
          if(p.z.wait.includes(i)||i+1 in p.z.lock)return false;
          p.keep();p.z.wait.push(i);p.left--;p.at=s.t;return true;
        };
        p.hint=()=>{
          const i=p.index();
          if(id===1){
            if(i<=0)return 'Two stones hang from one tree. When one sinks, the other rises. Stand on the one you want to lift.';
            if(i===1)return 'Turn back to the first stone and send Pebble there. You’ll go up.';
            if(i===2)return 'Drop to the low stone. Then send Pebble to the one after it.';
            if(i===3)return 'Pebble is heavy. Send him to the far stone and you’ll rise.';
            return 'Call Pebble back and this stone will lift you.';
          }
          if(!p.left&&!(3 in p.z.lock))return 'Out of starlight. Undo a root, or reset the stair.';
          if(i<0)return p.z.wait.includes(-1)?'The root can reach one step up. Ask Pebble to bring that stone down to it.':
            0 in p.z.lock?'That step is tied. Up you go.':'Wake the root at the edge. It takes hold of a stone one step away.';
          if(i===0)return p.z.wait.includes(0)?'Now bring the next stone down to this root.':
            1 in p.z.lock?'Tied. Keep climbing.':'Wake the root here before Pebble moves the next stone.';
          if(i===1)return 'These two share a cable. Tying one steadied the other. Hop across.';
          return 'The bell rock is still adrift. Wake one last root.';
        };
      }
      return p;
    });
    w.puzzles=rooms;w.tied=()=>G.tied(rooms[0].on);
    const stage=()=>rooms.findIndex(p=>!p.done);
    function finish(p){
      if(p.done)return;
      p.done=true;p.solvedAt=s.t;open('p'+p.id);
      s.room=null;s.point=null;s.toast=null;s.buffer=0;emit('solved',p.id);
      if(p.id===0){
        // A quick solver still gets to hear Pebble before the film begins.
        later(clamp(5.6-(s.t-(s.flags.toe??-9)),1.7,5.2),()=>scene('letgo',()=>{
          w.peb.join();byId.out.grown=s.t;open('out');emit('grow',{x:11240,y:520,key:'out'});
          speak('proof','come');
        }));
      }
      if(p.id===1)w.peb.back();
      if(p.id===2){
        s.safe=3;s.vx=0;held.clear();
        later(1.7,()=>scene('bell',()=>{
          s.pip=true;s.kind='bubble';s.swap=s.t;s.bellAt=s.t-9;w.peb.rest(byId.crag,110);
          emit('freed');takeOff();
        }));
      }
    }
    const due=[];
    function later(delay,fn){due.push({at:s.t+delay,fn});}
    // A short film. The world holds its breath until the page says it is over.
    function scene(key,then){
      held.clear();s.shot=null;s.wand=0;s.scene={key,then};s.saw['scene-'+key]=true;emit('scene',key);
    }
    function endScene(){
      const q=s.scene;if(!q)return;
      s.scene=null;s.safe=max(s.safe,1.4);q.then?.();emit('sceneEnd',q.key);
    }

    // ---- Pebble -----------------------------------------------------------
    // He follows the very path she took, so he never needs to be clever. When
    // she asks, he leaps to a stone and sits on it until he is called back.
    w.peb=(()=>{
      const P={x:10430,y:575,face:-1,mode:'hold',on:null,walk:0,speed:0,air:0,joy:-9,turn:0,at:0};
      let path=[],total=0,done=0,jump=null;
      const live=q=>q.p&&q.p.kind!=='ledge'?[q.p.x+q.ox,top(q.p,q.p.x+q.ox)+q.oy]:[q.x,q.y];
      const mark=()=>{
        const p=s.floor;
        return {x:s.x,y:s.y,p,ox:p?s.x-p.x:0,oy:0,air:!p};
      };
      const under=(x,y)=>solid.find(q=>x>=q.x-12&&x<=q.end+12&&firm(q,x)&&abs(top(q,x)-y)<14)||null;
      function begin(x,y){
        // The place he starts from may itself be moving, like the stone he just left.
        const p=under(x,y);
        path=[{x,y,p,ox:p?x-p.x:0,oy:0,air:false,d:0},{...mark(),d:hypot(s.x-x,s.y-y)}];
        total=path[1].d;done=0;P.mode='follow';P.on=null;
      }
      P.reset=()=>{
        if(P.mode==='hold'||P.mode==='rest')return;
        const p=s.floor,x=p?clamp(s.x-95*s.face,p.x+30,p.end-30):s.x;
        P.on=null;P.x=x;P.y=p?top(p,x):s.y;begin(P.x,P.y);
      };
      P.join=()=>{P.mode='follow';P.joy=s.t;begin(P.x,P.y);};
      P.rest=(p,dx)=>{P.mode='rest';P.on=null;P.x=p.x+dx;P.y=p.y;P.face=1;jump=null;};
      function leap(to,then,land){
        const [x,y]=to();
        jump={x:P.x,y:P.y,to,then,land,at:s.t,span:clamp(hypot(x-P.x,y-P.y)/980,.26,.62)};
        P.mode='leap';P.face=x<P.x?-1:1;emit('leap');
      }
      P.sit=(p,now=false)=>{
        if(!p){if(now&&P.mode!=='hold'){jump=null;P.reset();}return;}
        const seat=()=>[p.mx-(s.floor===p&&s.x<p.mx?-34:p.kind==='stone'?34:0),p.y];
        if(now){jump=null;P.on=p;P.mode='sit';[P.x,P.y]=seat();P.seat=seat;return;}
        P.on=null;P.goal=p;
        leap(seat,()=>{P.on=p;P.mode='sit';P.seat=seat;P.goal=null;emit('sit',p);});
      };
      function beside(){
        leap(()=>{
          const p=s.floor;if(!p)return [s.x-60*s.face,s.y];
          const x=clamp(s.x-70*s.face,p.x+20,p.end-20);return [x,top(p,x)];
        },()=>begin(P.x,P.y));
      }
      P.back=()=>{
        if(P.mode!=='sit'&&P.mode!=='leap')return;
        P.on=null;P.goal=null;beside();
      };
      P.with=()=>P.mode==='follow'||P.mode==='sit'||P.mode==='leap';
      P.tick=dt=>{
        const x0=P.x;
        P.air=0;
        if(P.mode==='leap'){
          const u=clamp((s.t-jump.at)/jump.span),[x,y]=jump.to();
          P.x=jump.x+(x-jump.x)*u;P.y=jump.y+(y-jump.y)*u-4*u*(1-u)*(70+110*jump.span);P.air=1;
          if(u>=1){const f=jump.then;jump=null;f();}
        }else if(P.mode==='sit'){
          [P.x,P.y]=P.seat();
          if(!s.room&&abs(s.x-P.x)>1500)P.back();
        }else if(P.mode==='follow'&&!s.miss){
          const last=path.at(-1),[lx,ly]=live(last);
          const d=abs(s.x-lx)+.32*abs(s.y-ly);
          if(d>7||!!last.air!==!s.floor&&d>1){total+=d;path.push({...mark(),d:total});}
          const gap=total-done,want=112;
          const v=gap>want?min(1150,130+(gap-want)*7.5):0;
          P.speed+=(v-P.speed)*(1-exp(-dt*(v>P.speed?9:14)));
          done=min(total,done+P.speed*dt);
          while(path.length>2&&path[1].d<=done)path.shift();
          const a=path[0],b=path[1],u=clamp((done-a.d)/max(.01,b.d-a.d)),[ax,ay]=live(a),[bx,by]=live(b);
          P.x=ax+(bx-ax)*u;P.y=ay+(by-ay)*u;P.air=a.air||b.air?1:0;
          // Following stops a few steps short. If that leaves him over nothing,
          // he hops the last of it and stands beside her.
          P.lost=s.floor&&abs(s.vx)<40&&P.speed<90&&!under(P.x,P.y)?(P.lost||0)+dt:0;
          if(P.lost>.1){P.lost=0;beside();}
        }
        const vx=(P.x-x0)/max(dt,1e-4);
        if(abs(vx)>45&&P.mode==='follow'){const f=vx<0?-1:1;if(f!==P.face){P.face=f;P.turn=1;}}
        else if(P.mode==='sit'||P.mode==='follow'&&P.speed<20){if(abs(s.x-P.x)>50)P.face=s.x<P.x?-1:1;}
        P.turn=max(0,P.turn-dt*4);
        P.vx=P.vx==null?vx:P.vx+(vx-P.vx)*(1-exp(-dt*18));
        if(!P.air)P.walk+=abs(vx)*dt*.021;
      };
      return P;
    })();
    // Which stones could he hold, and which one would E choose right now?
    function loose(){
      if(visit||!w.peb.with()||s.fly)return [];
      if(s.room?.b.stones){
        const z=s.room.z;
        return s.room.b.stones.map((k,i)=>({p:byId[k],i})).filter(q=>q.p.kind==='stone'&&!(q.i in z.lock));
      }
      return stones.filter(p=>p.mode==='heavy'&&abs(p.mx-s.x)<640&&abs(p.y-s.y)<640).map(p=>({p,i:-1}));
    }
    function choice(pos){
      const list=loose();if(!list.length)return null;
      if(pos){
        let best=null,near=1e9;
        for(const q of list){
          const dx=max(0,abs(pos.x-q.p.mx)-q.p.w/2),dy=pos.y-q.p.y;
          if(dx>44||dy< -150||dy>130)continue;
          const d=dx+abs(dy)*.3;if(d<near){near=d;best=q;}
        }
        return best;
      }
      const sat=w.peb.on||w.peb.goal;
      let best=null,near=1e9;
      for(const q of list){
        if(q.p===s.floor&&list.length>1||q.p===sat)continue;
        const dx=(q.p.mx-s.x)*s.face;
        const d=abs(dx)+(dx<0?2600:0);
        if(d<near){near=d;best=q;}
      }
      // Facing nothing new, E simply calls him home.
      if(sat&&(!best||near>=2600||!s.room))return {call:true,p:sat};
      return best;
    }
    function hold(pos){
      if(s.miss||s.stun>.13)return false;
      const q=choice(pos),r=s.room;
      if(!q){
        if(w.peb.on||w.peb.goal){r?.keep?.();if(r?.z)r.z.hold=null;w.peb.back();return true;}
        if(w.peb.with()&&!pos)toast('Pebble needs a loose stone with violet crystals.');
        return false;
      }
      r?.keep?.();s.toast=null;
      if(q.call||w.peb.on===q.p||w.peb.goal===q.p){
        if(r?.z)r.z.hold=null;w.peb.back();emit('release');return true;
      }
      if(r?.z)r.z.hold=null;
      w.peb.sit(q.p);
      if(!s.saw.sit){s.saw.sit=true;speak('sit');}
      return true;
    }
    w.sat=p=>{const r=s.room||rooms.find(q=>q.b.stones?.includes(p.id));if(r?.z){const i=r.b.stones.indexOf(p.id);if(i>=0&&!(i in r.z.lock))r.z.hold=i;}};

    // ---- Moving about -----------------------------------------------------
    function sight(p){return active(p)&&p.x<s.x+885&&p.end>s.x-885&&abs(s.y-p.y)<545;}
    function reveal(){for(const p of land)if(!s.revealed[p.id]&&sight(p))s.revealed[p.id]=true;}
    function clear(){tapRun?.clear();held.clear();s.buffer=0;s.queued=null;}
    function stand(p,x){
      s.x=p.w>110?clamp(x,p.x+45,p.end-45):p.mx;s.y=top(p,s.x);s.floor=p;s.vx=s.vy=0;s.last=p.id;s.safeX=s.x-p.x;
      s.airStep=s.spent=s.burst=s.floating=false;s.coyote=s.buffer=s.cloud=s.chain=0;s.slope=0;
      s.shot=s.wind=s.queued=null;s.stun=s.thunder=s.miss=0;s.safe=1.6;s.wand=0;s.point=null;
      if(!w.peb.on)w.peb.reset();
    }
    function atHome(p,x){stand(p,x);clear();s.room=null;s.toast=null;checkRoom();reveal();}
    function fall(){
      tapRun?.clear();
      s.miss=.42;s.fails++;s.vx=s.vy=0;s.thunder=0;s.buffer=0;s.burst=s.floating=false;s.safe=1.9;emit('fall');
    }
    function comeBack(){
      for(const r of roots)if(r.dry)mend(r);
      const p=byId[s.last]||byId.home,room=s.room;
      stand(p,p.x+s.safeX);clear();s.toast=null;s.rest=true;
      if(room&&!room.done)s.room=room;else checkRoom();
      reveal();emit('return');
    }
    function checkRoom(){
      if(visit||s.fly)return;
      const p=rooms[stage()],b=p?.b;
      if(s.room&&s.room!==p){s.room=null;emit('exit');}
      if(!b||s.miss)return;
      const inside=s.x>=b.left&&s.x<=b.right+90&&abs(s.y-b.floor)<720;
      if(s.room&&!inside&&s.floor){s.room=null;s.point=null;emit('exit');}
      if(!s.room&&inside&&s.floor){s.room=p;s.lastRoom=p.id;s.point=null;s.toast=null;emit('enter',p.id);}
    }
    function choose(k,secondary=false){
      if(!visit||!team.includes(k)||s.miss||s.done||s.kind===k)return false;
      if(secondary){s.partner=k;emit('pair');return true;}
      s.partner=s.kind;s.kind=k;s.swap=s.t;
      s.burst=s.floating=false;s.chain=s.cloud=0;s.queued=null;s.point=null;emit('swap',k);return true;
    }

    // ---- The star wand ----------------------------------------------------
    // Everything asleep that starlight can reach from here.
    function budOf(r){
      if(!r.bud)return null;
      if(typeof r.bud==='string'){const p=byId[r.bud];return [p.x+r.budAt,p.y];}
      return r.bud;
    }
    function buds(){
      const out=[];
      if(visit){
        for(const d of G.doors)if(s.open[d.key]==null&&team.includes(d.kind))out.push({type:'door',item:d,x:d.x,y:d.y-120,kind:d.kind});
        return out;
      }
      for(const r of roots){
        const b=budOf(r);
        if(!b||r.grown!=null||r.need&&!s.open[r.need])continue;
        out.push({type:'bud',item:r,x:b[0],y:b[1]-62});
      }
      const p=s.room;
      if(p?.b.roots){
        const i=p.index();
        p.b.roots.forEach((k,j)=>{
          const n=j-1,home=n<0?byId[p.b.home]:byId[p.b.stones[n]];
          if(p.z.wait.includes(n)||n+1 in p.z.lock||n!==i)return;
          out.push({type:'edge',n,k,x:home.end-24,y:home.y-40,p});
        });
      }
      return out;
    }
    // Midpoints of the six sleeping roots in Pebble's garden.
    const tieEnds=i=>{
      const [a,b]=G.ties[i],A=a==='R'?null:byId['bed'+a],B=byId['bed'+b];
      if(i===0)return [[9890,596],[B.x+16,B.y+26]];
      if(i===1)return [[9890,628],[B.x+14,B.y+30]];
      if(i===2)return [[A.mx-38,A.y+72],[B.mx-86,B.y+4]];
      if(i===3)return [[B0(A)+0,A.y+8],[B.x+16,B.y+34]];
      if(i===4)return [[A.end-12,A.y+34],[B.x+14,B.y+30]];
      return [[A.end-34,A.y+34],[B.end-42,B.y+8]];
    };
    const B0=p=>p.end-46;
    w.tieEnds=tieEnds;
    w.tieMid=i=>{const [[x,y],[u,v]]=tieEnds(i);return [(x+u)/2+[0,-10,-46,34,0,42][i],(y+v)/2+[26,34,0,18,30,4][i]];};
    function reachable(q){
      if(q.type==='bud'){
        const r=q.item;
        if(r.grips){
          const p=byId[r.grips];
          if(p.since==null)return 'Climb onto the loose stone first.';
          if(abs(budOf(r)[0]-p.end)>r.reach)return 'Too far. Wait for the stone to drift closer.';
          if(r.rise&&abs(budOf(r)[1]-p.y)>r.rise)return 'Wait until the stone is level with it.';
        }
      }
      return '';
    }
    function aim(pos,touch=false){
      const p=s.room;
      if(s.fly){
        if(!pos)return near(foes.filter(f=>f.air&&!f.gone&&f.px>s.x-60&&f.px<s.x+760).map(f=>({type:'foe',item:f,x:f.px,y:f.y})),null);
        return near(foes.filter(f=>f.air&&!f.gone).map(f=>({type:'foe',item:f,x:f.px,y:f.y})),pos,120);
      }
      if(p&&p.id===0){
        const list=G.ties.map((_,i)=>({type:'tie',i,p,x:w.tieMid(i)[0],y:w.tieMid(i)[1]})).filter(q=>!p.on.includes(q.i));
        return near(list,pos,92);
      }
      if(pos){
        const q=near(buds().map(b=>({...b,why:reachable(b)})),pos,96);
        if(q)return q;
        const h=choice(pos);
        if(h&&!(touch&&pos.y>h.p.y-46&&h.p===s.floor))return {type:'hold',item:h.p,x:h.p.mx,y:h.p.y};
      }
      const list=[];
      for(const q of buds()){
        const far=abs(s.x-q.x)>(q.item?.grips?760:470)||abs(s.y-q.y)>430;
        if(!far)list.push({...q,why:reachable(q)});
      }
      for(const f of foes)if(!f.gone&&!f.air&&abs(f.px-s.x)<=513&&abs(f.y-s.y+78)<=255)list.push({type:'foe',item:f,x:f.px,y:f.y});
      return near(list,pos,113);
    }
    function near(list,pos,limit=0){
      let best=null,dist=1e9;
      for(const q of list){
        if(!pos&&q.type==='foe'&&(q.x-s.x)*s.face< -48)continue;
        const d=pos?hypot(q.x-pos.x,q.y-pos.y):hypot(q.x-s.x,(q.y-s.y+85)*.9)+((q.x-s.x)*s.face< -30?160:0)+(q.why?300:0);
        if(d<dist&&(!pos||d<=limit)){dist=d;best=q;}
      }
      return best;
    }
    function cast(pos){
      if(s.shot||s.wand>.35||s.miss||s.done||s.scene||s.stun>.13)return false;
      const q=aim(pos);
      if(pos&&!q)return false;
      if(q?.type==='hold')return hold(pos);
      if(q?.type==='door'&&(abs(q.x-s.x)>430||abs(q.y-s.y)>320)){toast('Get a little closer.');return false;}
      if(q&&['bud','edge'].includes(q.type)&&hypot(q.x-s.x,q.y-s.y)>820){toast('Get a little closer.');return false;}
      if(q?.why){toast(q.why);emit('empty');return false;}
      if((q?.type==='tie'||q?.type==='edge')&&q.p.left<=0){
        if(stuck())s.nudge=s.t;else toast('Out of starlight. Undo a root, or reset.');
        emit('empty');return false;
      }
      if(pos)s.face=pos.x>=s.x?1:-1;
      if(q&&abs(q.x-s.x)>7)s.face=q.x>s.x?1:-1;
      const tx=q?.x??s.x+s.face*420,ty=q?.y??s.y-97;
      s.aim=clamp(atan2(ty-s.y+80,max(1,abs(tx-s.x))),-1.3,.7);
      s.wand=1;s.shot={at:s.t,x:s.x+s.face*57,y:s.y-98,tx,ty,target:q,kind:s.kind,hit:false};
      if(s.kind==='luck'){s.wind={at:s.t,x:s.x,y:s.y-97,d:s.face,hit:new Set()};s.shot.target=null;}
      emit('cast',s.shot);return true;
    }
    function impact(shot){
      const q=shot.target;if(!q)return;
      emit('impact',shot);
      if(q.type==='foe'){strike(q.item,shot.kind);return;}
      if(q.type==='door'){affect(q.item,shot.kind);return;}
      if(q.type==='tie'){
        if(!q.p.cast(q.i))return;
        emit('grow',{x:q.x,y:q.y,key:'tie'});s.toast=null;
        if(!q.p.done){
          const n=w.tied().size;
          if(n&&!s.read.includes('toe')){speak('toe');s.flags.toe=s.t;}
          else if(n>1&&!s.read.includes('sky'))speak('sky');
        }
        return;
      }
      if(q.type==='edge'){
        const ok=q.p.root(q.n);
        if(ok===true)emit('grow',{x:q.x,y:q.y,key:'edge'});
        return;
      }
      const r=q.item,why=reachable(q);
      if(why){toast(why);return;}
      wake(r);
    }
    function wake(r,past=false){
      if(r.grown!=null)return;
      if(r.grips){const p=byId[r.grips];p.lock=[p.x,p.y];}
      r.grown=past?-30:s.t;open(r.key||r.id,past);
      if(past)return;
      const b=budOf(r);emit('grow',{x:b[0],y:b[1]-50,key:r.id});
      if(r.id==='first')speak('twig');
    }
    function affect(o,k){
      if(s.open[o.key]!=null)return;
      if(visit&&o.kind===k){open(o.key);emit('grow',o);if(o.line)speak(o.line);}
      else toast(o.hint);
    }

    // ---- Wind, for Lucky's visits -----------------------------------------
    function breeze(x,y,lag=0){
      const g=s.wind;if(!g)return 0;
      const age=s.t-g.at-lag,dx=(x-g.x)*g.d;
      if(age<0||dx< -78||dx>1160)return 0;
      const dt=age-max(0,dx)/1005;if(dt<0||dt>1.36)return 0;
      return g.d*clamp(1-abs(y-g.y)/493)*clamp((1160-dx)/460)*(1-exp(-dt*42))*exp(-dt*2.6)*cos(5.2*dt)*1.45;
    }
    function wind(){
      const g=s.wind;if(!g)return;
      if(s.t-g.at>2.6){s.wind=null;return;}
      const d=G.doors[0];if(abs(breeze(d.x,d.y-145))>.32)affect(d,'luck');
      for(const f of foes)if(!f.gone&&!g.hit.has(f)&&abs(breeze(f.px,f.y))>.23){g.hit.add(f);strike(f,'luck');}
      for(const a of stars)if(!a.got&&!a.pulled&&abs(breeze(a.x,a.y))>.42)a.pulled=s.t;
    }

    // ---- Input ------------------------------------------------------------
    function press(action,pos){
      if(s.miss||s.done||s.scene)return false;
      if(['left','right','cast','undo','reset','hint'].includes(action))tapRun?.clear();
      if(action==='cast')return cast(pos);
      if(action==='undo'||action==='reset')return rewind(action==='reset');
      if(action==='hint'){clue();return true;}
      if(action==='swap')return choose(s.partner);
      if(visitTeam.includes(action))return choose(action);
      if(held.has(action))return false;
      held.add(action);
      if(s.fly)return true;
      if(action==='power'&&power()==='pebble'){hold();return true;}
      if(action==='jump'||action==='power')requestJump(action);
      return true;
    }
    function release(action){held.delete(action);}
    // One button, whoever is with her. Pebble if a stone is waiting, else Pip.
    function power(){
      if(s.fly)return 'bubble';
      if(!visit&&w.peb.with()&&(loose().length||w.peb.on||!s.pip))return 'pebble';
      if(s.kind==='star'||s.kind==='ice')return null;
      if(s.kind==='water')return bySpring()||held.has('power')?'water':null;
      return s.kind;
    }
    function rewind(all){
      const p=s.room;if(!p||p.done)return false;
      if(s.shot&&!s.shot.hit&&!all){s.shot=null;s.wand=0;emit('undo');return true;}
      s.shot=null;s.wand=0;
      const ok=all?p.reset():p.undo();
      if(ok){s.toast=null;s.point=null;emit(all?'reset':'undo');}
      return ok;
    }
    // Out of starlight with nothing still reaching: only Undo or Reset will help.
    function stuck(){
      const p=s.room;
      return !!p&&!p.done&&p.b.budget>0&&p.left<=0&&!s.shot&&!s.scene&&s.t-p.at>.95&&
        (p.id===0||!p.z.wait.length&&!(3 in p.z.lock));
    }
    function clue(){
      emit('hint');
      if(s.room){toast(s.room.hint(),7);return;}
      const {x}=s;
      if(visit){
        const d=G.doors.find(q=>abs(q.x-x)<930&&s.open[q.key]==null);
        toast(d?'Bring '+names[d.kind]+' close. '+d.hint:'Look for a pinwheel, a waterfall and a quiet pond.',4.5);return;
      }
      if(s.fly){toast('Hold Jump to rise. Let go to sink.',4.5);return;}
      if(s.pip&&x>22700&&x<23500){toast('Run off the far edge. Pip will carry you north!',4.5);return;}
      if(s.floor?.id==='s1'||s.floor?.id==='s2'){toast('Ride along until the sleeping root glows gold. Then cast.',5);return;}
      if(x>11200&&x<12200){toast('Send Pebble to the violet stone, climb on, then call him back.',5);return;}
      if(x>12200&&x<16200){toast('Dry roots hold for a moment. Keep running!',4.5);return;}
      toast('Look for a sleeping root and wake it with your star.',4.5);
    }
    function requestJump(action){
      const k=s.kind;
      if(action==='power'){
        if(k==='star'||k==='ice')return;
        if(k==='bubble'){
          if(!s.spent)jump('bounce');else if(s.vy>0){s.buffer=.16;s.queued='bounce';}
          return;
        }
        if(k==='water'){if(!s.spent&&bySpring()){affect(G.doors[2],'water');jump('rise');}return;}
      }
      if(s.floor||s.coyote>0){jump('jump');return;}
      s.queued='jump';s.buffer=.15;
    }
    function jump(mode){
      if(s.stun>.13)return;
      if(s.kind==='luck'&&mode==='jump'){s.chain=s.chain>0&&s.t-s.landed<=.34?min(s.chain+1,5):1;s.cloud=s.chain;}
      const r=s.floor?.kind==='root'&&s.floor.spring?s.floor:null;
      if(mode==='bounce'){s.vy=-1270;s.spent=s.burst=true;s.flight=0;}
      else if(mode==='rise'){s.vy=-1190;s.spent=true;}
      else{
        s.vy=s.cloud?-(912+117*(s.cloud-1)):-791;
        if(r&&!s.cloud){
          // The middle of a living root gives the most back.
          const u=clamp((s.x-r.x)/r.w),mid=4*u*(1-u);
          if(mid>.45){s.vy=-(791+245*smooth((mid-.45)/.5));s.sprung=s.t;r.lv=-620*mid;mode='spring';}
        }
      }
      if(mode!=='bounce')s.burst=false;
      s.floor=null;s.coyote=s.buffer=0;s.queued=null;s.jumpAt=s.t;emit('jump',mode);
    }
    function floorDistance(){
      let gap=3000;
      for(const p of solid)if(p.x<=s.x+26&&p.end>=s.x-26&&firm(p,s.x)){const y=top(p,s.x);if(y>=s.y-1)gap=min(gap,y-s.y);}
      return gap;
    }
    function landOn(p,vy=0){
      if(!s.floor){
        s.landed=s.t;
        if(p.kind==='root')p.lv+=vy*.34;
        if(vy>305)emit('land',p);
        if(p.kind==='stone')board(p);
      }
      s.floor=p;s.y=top(p,s.x);s.vy=0;s.coyote=.115;
      s.airStep=s.spent=s.floating=s.burst=false;s.cloud=0;
      if(p.kind!=='root'&&s.stun<=0&&s.x>=p.x+28&&s.x<=p.end-28){s.last=p.id;s.safeX=clamp(s.x-p.x,min(72,p.w/2),max(p.w-72,p.w/2));}
      if(s.buffer>0&&s.queued)jump(s.queued);
    }
    // The first time she trusts a loose stone, it goes.
    function board(p){
      if(visit||p.since!=null||p.pull!=null||!p.tether)return;
      p.pull=s.t;emit('strain',{x:p.x-60,y:p.y,p});
      later(.72,()=>{
        p.since=s.t;emit('snap',{x:p.x-60,y:p.y,big:true});
        if(p.mode!=='lost')return;
        later(2.1,()=>speak('grab'));
        later(6.7,()=>{p.glow=s.t;emit('hum',p);});
        later(8.2,()=>scene('pebble',()=>{
          p.lock=[p.rest.x,p.rest.y];p.x=p.rest.x;p.y=p.rest.y;p.end=p.x+p.w;p.mx=p.x+p.w/2;
          open('garden');stand(p,p.end-120);s.face=1;emit('thud',p);speak('vow');
        }));
      });
    }
    function step(dt){
      const p=s.floor;
      if(p&&p.kind==='stone')s.x+=p.dx;
      const slipping=p?.type==='ice'&&!p.grip&&s.kind==='ice';
      const velocity=s.thunder>0?900:slipping?666:446;
      if(s.stun<=0){
        const brake=p?(slipping?1180:4520):1950;
        const dir=Number(held.has('right'))-Number(held.has('left'))||(tapRun?.direction(s,held,brake)??0);
        const grip=p?3550:(s.burst?1390:1880);
        const neutral=!dir&&!p&&(s.burst||abs(s.vx)>455);
        if(!neutral){
          const limit=(dir?grip:brake)*dt,desired=dir*velocity;
          if(p||!dir||s.vx*dir<=velocity)s.vx+=clamp(desired-s.vx,-limit,limit);
        }
        if(dir&&s.face!==dir&&s.wand<.35){s.face=dir;s.turn=1;}
      }
      s.turn=max(0,s.turn-dt*4.1);
      if(p)s.stride+=abs(s.vx)*dt*.042;
      const edge=visit||!s.pip?byId.crag.end-40:G.W-100;
      s.x=clamp(s.x+s.vx*dt,64,edge);
      if(p&&(s.x<p.x-12||s.x>p.end+12||!firm(p,s.x))){
        // Root to rock and back again is one stride, never a little fall.
        const next=solid.find(q=>q!==p&&s.x>=q.x-14&&s.x<=q.end+14&&abs(top(q,s.x)-s.y)<30&&firm(q,s.x));
        if(next){s.floor=next;s.y=top(next,s.x);if(next.kind==='stone')board(next);}
        else{s.floor=null;s.coyote=.116;if(p.kind==='stone')s.vy=max(0,p.dy/dt);}
      }
      let lean=0;
      if(s.floor?.kind==='root')lean=atan2(top(s.floor,s.x+16)-top(s.floor,s.x-16),32);
      s.slope+=(lean-s.slope)*(1-exp(-dt*16));
      if(s.floor){landOn(s.floor);return;}
      const y0=s.y,vy0=s.vy;
      if(s.burst)s.flight+=dt;
      const rising=s.kind==='luck'&&s.cloud>1&&abs(s.vy)<141;
      s.vy+=dt*(rising?1265:1850);
      s.floating=s.burst&&held.has('power')&&s.vy>0;
      s.vy=min(s.vy,s.floating?224:1350);
      s.y+=s.vy*dt;
      if(s.vy<0)return;
      let hit=null,best=1e9;
      for(const q of solid){
        if(s.x<q.x-12||s.x>q.end+12)continue;
        const y=top(q,s.x),was=y-(q.dy||0);
        // Compare against where the surface was, so a rising stone still catches her.
        if(was<y0-(q.kind==='ledge'?.1:7)||y>s.y+.01||!firm(q,s.x))continue;
        if(y<best){best=y;hit=q;}
      }
      if(hit)landOn(hit,vy0);
      else if(s.y>FLOOR)fall();
    }

    // ---- The flight north -------------------------------------------------
    function takeOff(){
      const p=byId.crag;
      s.fly={at:s.t,boost:0,hurt:0};s.floor=null;s.room=null;s.x=max(s.x,p.end-150);s.y=p.y-30;s.vx=140;s.vy=-150;s.face=1;
      s.burst=s.floating=false;s.safe=2.4;s.slope=0;clear();
      for(const f of foes)if(f.air){f.gone=0;f.ride=0;}
      emit('fly');speak('float');
    }
    function soar(dt){
      const g=s.fly,up=held.has('jump')||held.has('power'),steer=Number(held.has('right'))-Number(held.has('left'));
      const near=clamp((F.to+240-s.x)/900),end=byId.snow;
      const pace=s.thunder>0?980:470+steer*165;
      s.vx+=(pace*(.42+.58*near)-s.vx)*(1-exp(-dt*(s.stun>0?1.2:2.8)));
      let ay=up?-1250:640;
      if(s.y<150)ay+=(150-s.y)*9;
      if(s.y>760)ay-=(s.y-760)*17;
      s.vy+=ay*near*dt;s.vy*=exp(-dt*1.55);s.vy=clamp(s.vy,-430,400);
      if(near<1){const k=(1-near);s.vy+=((end.y-36-s.y)*2.3-s.vy)*(1-exp(-dt*6*k));}
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.face=1;s.stride=0;
      for(const o of air){
        const dx=s.x-o.x,dy=s.y-70-o.y-9*sin(s.t+o.phase),d=hypot(dx,dy),r=o.r+82;
        if(d<r){
          s.x+=dx/d*(r-d);s.y+=dy/d*(r-d);
          const k=(s.vx*dx+s.vy*dy)/d;
          if(k<0){s.vx-=1.5*k*dx/d;s.vy-=1.6*k*dy/d;}
          if(s.t-(o.hit??-9)>.8){o.hit=s.t;emit('boing',o);}
        }
      }
      if(s.x>F.to-160&&s.y>=end.y-76&&s.x<end.end){
        s.fly=null;s.burst=false;s.vy=120;s.last='snow';s.safeX=90;emit('pop');later(.5,()=>{speak('answer');s.flags.answer=s.t;});
      }
    }
    // ---- Creatures --------------------------------------------------------
    function defeat(f,why){if(f.gone)return;f.gone=s.t;f.out=why;s.cleared++;emit('defeat',f);}
    function strike(f,k){
      if(f.gone)return;
      if(k==='luck'){f.stopped=s.t+2;f.stoppedBy=k;emit('block',f);return;}
      if(k==='bubble'&&f.kind==='bat'&&!f.air){f.stopped=s.t+3;f.stoppedBy=k;emit('block',f);return;}
      if(k==='ice'&&!(f.stopped>s.t)){f.stopped=s.t+4;f.stoppedBy=k;emit('freeze',f);return;}
      defeat(f,k);
    }
    function creatures(dt=0){
      for(const f of foes){
        if(f.gone||f.air&&!s.fly)continue;
        const frozen=f.stopped>s.t;
        if(!frozen){
          f.clock=(f.clock||0)+dt;f.ride=0;
          const a=f.phase+f.clock*1.9;
          if(f.kind==='owl'&&!f.air){
            // The king's brass owls wait, click twice, then go. Always the same.
            const T=3.5,q=(f.clock+f.phase)%(2*T),half=q>=T,z=q%T;
            const k=smooth((z-2.35)/.85),side=half?1-k:k;
            const seen=abs(f.x-s.x)<620&&abs(f.ground-s.y)<420;
            for(const n of [0,1])if(dt&&z>=1.75+n*.3&&z-dt<1.75+n*.3){f.click=s.t;if(seen)emit('click',f);}
            f.px=f.x+(side*2-1)*f.patrol;f.y=f.ground-112+70*sin(PI*k)+4*sin(f.clock*3);
          }else{
            f.px=f.x+sin(a)*f.patrol;
            f.y=f.ground-(f.kind==='bat'?104+48*sin(a*1.4):f.kind==='owl'?82+70*sin(a*1.1):42);
          }
        }
        const reach=s.fly?104:62;
        if(s.miss||frozen||abs(s.x-f.px)>reach||abs(s.y-78-f.y)>(s.fly?104:87))continue;
        if(s.thunder>0){defeat(f,'plume');continue;}
        if(!s.fly&&s.vy>150&&s.y<f.y-8){defeat(f,'jump');s.vy=-620;s.spent=false;continue;}
        if(s.safe>0)continue;
        tapRun?.clear();s.hits++;s.safe=1.82;emit('bump',f);
        if(s.fly){s.stun=.5;s.vx=-180;s.vy=s.y<f.y?-260:240;continue;}
        s.stun=.32;s.floor=null;s.burst=s.floating=false;s.coyote=s.buffer=0;s.vy=-532;s.y-=4;
        // Knocked back, but not off a small ledge.
        const away=s.x<=f.px?-1:1,spot=byId[s.last],room=spot?away>0?spot.end-s.x:s.x-spot.x:900;
        s.vx=away*(room<330?clamp(room*1.15,70,360):550);
      }
    }
    // ---- Treasure ---------------------------------------------------------
    const homeOf=a=>a.home==='sky'?!!s.fly:active(byId[a.home])||byId[a.home].kind==='root'&&!byId[a.home].dry;
    function shown(a){
      const p=byId[a.home];
      if(a.home==='sky')return !!s.fly;
      return p.kind==='root'&&!p.dry?p.grown!=null:active(p);
    }
    function gather(){
      const reach=s.fly?122:89;
      for(const a of stars){
        if(a.got||!shown(a))continue;
        if(a.pulled&&s.t-a.pulled>.36||abs(a.x-s.x)<reach&&hypot(a.x-s.x,a.y-s.y+76)<reach){
          a.got=true;s.count++;emit('star',a);
          if(s.count===stars.length){s.award.cape=true;emit('reward','cape');toast('Every star! The starlight cape is yours.');}
        }
      }
      for(const a of gems){
        if(a.got||!shown(a))continue;
        const p=byId[a.home],lift=p.kind==='stone'?p.y-p.home.y:0,side=p.kind==='stone'?p.x-p.home.x:0;
        a.dx=side;a.dy=lift;
        if(hypot(a.x+side-s.x,a.y+lift-s.y+75)<(s.fly?122:86)){
          a.got=true;s.jewels++;emit('gem',a);
          if(s.jewels===gems.length){s.award.crown=true;emit('reward','crown');toast('Every jewel! A crown for the princess who went to look.');}
        }
      }
      for(const a of ribbons)if(!a.got&&shown(a)&&s.floor?.id===a.home&&abs(a.x-s.x)<125){
        a.got=true;a.foundAt=s.t;s.found++;emit('ribbon',a);toast('A garden heart! '+s.found+' of 3.');
      }
      if(s.fly&&abs(s.x-F.feather)<96&&s.thunder<=0&&s.t-s.featherAt>9){
        s.featherAt=s.t;s.thunder=4.6;emit('plume');speak('plume');
      }
      if(s.floor?.id==='snow'&&s.x>=G.finish&&!s.complete){
        s.complete=true;s.thunder=0;s.vx=0;clear();
        // She finishes her sentence before the night answers.
        later(clamp(3.2-(s.t-(s.flags.answer??-9)),.1,3.2),()=>scene('owl',()=>{s.done=true;emit('end');}));
      }
    }
    // ---- What is said, and where ------------------------------------------
    function story(){
      if(visit)return;
      const cue=(key,ok,...words)=>{
        if(!ok||s.saw[key])return;
        s.saw[key]=true;s.flags[key]=s.t;speak(...words);
      };
      const {x}=s;
      cue('moved',x>1000);
      cue('wings',x>3300&&x<3900&&!foes[0].gone,'small');
      cue('road',rooms[0].done&&x>12700&&x<14600);
      cue('king1',x>14900&&x<16000);
      cue('low',s.saw.king1&&s.t-s.flags.king1>1.2&&x<16900,'watch','count');
      cue('dry',x>19250&&x<20600,'dry');
      cue('king2',x>20300&&x<21000);
      cue('stair',s.room===rooms[2],'stair');
      // Somebody up there keeps pulling a bell rope, and is getting tired.
      if(!s.pip&&rooms[1].done&&x>19300&&x<22900&&s.t-(s.tug??-9)>4.8){s.tug=s.t;emit('ring',{near:clamp((x-19000)/4000)});}
      if(rooms[1].done===false&&s.floor===byId.top)finish(rooms[1]);
      // She walks the last few steps. Somebody very small is waiting there.
      if(!rooms[2].done&&s.floor===byId.crag&&x>22965)finish(rooms[2]);
      // Exploring after the flight, a waiting bubble carries her north again.
      if(s.pip&&!s.fly&&s.floor===byId.crag&&x>23330&&(held.has('right')||!s.complete))takeOff();
      const away=s.fly||x>22700;
      if(rooms[0].done&&!s.scene){
        if(s.pip&&away&&w.peb.mode!=='rest')w.peb.rest(byId.crag,110);
        else if(w.peb.mode==='rest'&&!away&&s.floor){w.peb.mode='follow';w.peb.reset();}
      }
    }
    function start(){
      if(visit){speak('return');return;}
      if(!s.read.length)speak(...(heard?[]:['hello','apart']),'hear');
      else if(s.scene==null&&rooms[2].done&&!s.pip){s.pip=true;s.kind='bubble';}
    }
    // ---- Saving -----------------------------------------------------------
    function saveGame(){
      return {version:1,visit,read:s.read.slice(),open:Object.keys(s.open),saw:Object.keys(s.saw),
        rooms:rooms.map(p=>p.done),last:s.last,safeX:s.safeX,complete:s.complete,pip:s.pip,
        locks:Object.fromEntries(stones.filter(p=>p.lock).map(p=>[p.id,p.lock.map(Math.round)])),
        revealed:Object.keys(s.revealed),stars:stars.map(a=>!!a.got),gems:gems.map(a=>!!a.got),ribbons:ribbons.map(a=>!!a.got),
        defeated:foes.map(f=>!!f.gone&&!f.air),kind:s.kind,partner:s.partner};
    }
    function settleRoom(p){
      p.done=true;p.solvedAt=-40;s.open['p'+p.id]=-30;
      if(p.id===0){p.on=G.answers[0].slice();byId.out.grown=-30;return;}
      const h=p.id===1?[2,2,4,0,4]:[2,3,0,4].filter((_,i)=>i!==2);
      p.b.stones.forEach((k,i)=>{const q=byId[k];if(q.kind==='stone'){q.y=q.next=G.at(h[i]);if(p.id===2)p.z.lock[i]=h[i];}});
      if(p.id===2){p.z.lock[3]=5;for(const k of p.b.roots)if(k)byId[k].grown=-30;}
    }
    function load(){
      const kept=save&&save.version===1&&!!save.visit===visit?save:null;
      const prior=visit&&inherit?.version===1&&!inherit.visit?inherit:null;
      if(visit){
        rooms.forEach(settleRoom);s.pip=s.complete=true;
        for(const p of stones){if(p.visitY!=null){p.y=p.next=p.visitY;}}
        byId.s1.lock=[4860,556];byId.s2.lock=[6380,400];byId.s3.lock=[9086,600];
        for(const p of stones)if(p.lock){[p.x,p.y]=p.lock;}
        for(const r of roots){r.grown=-30;open(r.key||r.id,true);}
        open('garden',true);
      }
      if(kept){
        s.read=kept.read||[];s.complete=!!kept.complete||visit;s.pip=!!kept.pip||visit;
        for(const k of kept.saw||[])s.saw[k]=true;
        for(const k of kept.revealed||[])if(byId[k])s.revealed[k]=true;
        if(!visit)rooms.forEach((p,i)=>{if(kept.rooms?.[i]&&(!i||rooms[i-1].done))settleRoom(p);});
        for(const [id,at] of Object.entries(kept.locks||{})){
          const p=byId[id];
          if(p?.kind==='stone'&&Array.isArray(at)&&at.every(Number.isFinite)){p.lock=at;[p.x,p.y]=at;p.since=-30;}
        }
        for(const k of kept.open||[]){
          const r=roots.find(r=>r.key===k&&r.bud);
          if(r&&(!r.grips||byId[r.grips].lock))r.grown=-30;
          if(r||k==='garden'||visit&&G.doors.some(d=>d.key===k&&team.includes(d.kind)))open(k,true);
        }
        if(s.open.garden!=null&&!byId.s3.lock)byId.s3.lock=[9086,600];
        for(const [list,what,count] of [[stars,'stars','count'],[gems,'gems','jewels'],[ribbons,'ribbons','found']])
          list.forEach((a,i)=>{if(kept[what]?.[i]){a.got=true;s[count]++;}});
        foes.forEach((f,i)=>{f.gone=kept.defeated?.[i]?-40:0;});
      }
      if(prior){
        for(const k of prior.revealed||[])if(byId[k])s.revealed[k]=true;
        for(const [list,what,count] of [[stars,'stars','count'],[gems,'gems','jewels']])
          list.forEach((a,i)=>{if(prior[what]?.[i]&&!a.got){a.got=true;s[count]++;}});
      }
      s.award.cape=s.count===stars.length;s.award.crown=s.jewels===gems.length;
      if(visit){
        s.kind=team.includes(kept?.kind)?kept.kind:team.at(-1);
        s.partner=team.includes(kept?.partner)&&kept.partner!==s.kind?kept.partner:(team.find(k=>k!==s.kind)||null);
      }else if(s.pip)s.kind='bubble';
      for(const p of stones){p.home={...p.home};p.end=p.x+p.w;p.mx=p.x+p.w/2;}
      roots.forEach(hang);
      if(visit){w.peb.rest(byId.rock,250);w.peb.y=byId.rock.y;}
      else if(rooms[0].done)w.peb.mode='follow';
      let home=byId[kept?.last];
      // A stone that has not been tied down yet is no place to wake up.
      if(home?.kind==='stone'&&!home.lock)home=byId[{s1:'bridge',s2:'reach',s3:'brink',t1:'gate',t2:'n1'}[home.id]||(home.bed?'rock':home.room===1?'bal':'foot')];
      if(home?.kind==='root'||!home)home=byId.home;
      // Closed the page on the bell rock: the stair behind her is still tied.
      if(home===byId.crag&&!rooms[2].done){settleRoom(rooms[2]);rooms[2].done=false;delete s.open.p2;}
      if(home&&active(home)&&kept)atHome(home,home.id===kept.last?home.x+(kept.safeX||0):home.end-120);
      else reveal();
    }

    function tick(dt){
      if(s.done)return;
      if(s.scene)return;
      s.t+=dt;
      if(s.miss){
        moveStones(dt);w.peb.tick(dt);
        if((s.miss-=dt)<=0)comeBack();
        return;
      }
      // After a fall, nothing can touch her until she chooses to move.
      if(s.rest&&held.size)s.rest=false;
      if(s.rest)s.safe=max(s.safe,1.6);
      for(const key of ['coyote','stun','safe','buffer','thunder'])s[key]=max(0,s[key]-dt);
      if(s.chain>0&&s.floor&&s.t-s.landed>.36)s.chain=0;
      s.wand=max(0,s.wand-dt*2.84);
      if(s.shot){
        const age=s.t-s.shot.at;
        if(!s.shot.hit&&age>=.165){s.shot.hit=true;impact(s.shot);}
        if(s.shot&&age>.3)s.shot=null;
      }
      moveStones(dt);
      if(s.fly)soar(dt);else step(dt);
      w.peb.tick(dt);
      if(s.miss||s.scene)return;
      dryRoads();checkRoom();wind();creatures(dt);gather();
      if(s.scene)return;
      story();reveal();
      for(let i=due.length-1;i>=0;i--)if(s.t>=due[i].at){const [{fn}]=due.splice(i,1);fn();if(s.scene)return;}
    }
    function bySpring(){const d=G.doors[2];return visit&&abs(s.x-d.x)<230&&abs(s.y-d.y)<133;}
    function explore(){s.done=false;clear();s.safe=2;}
    function shortcuts(){
      if(!s.complete||!s.pip||s.done||s.miss||s.fly)return [];
      return stops.filter(([id])=>s.revealed[id]);
    }
    function travel(id){
      const d=shortcuts().find(d=>d[0]===id);if(!d)return false;
      if(!visit&&w.peb.mode==='rest'&&d[1]<22700)w.peb.mode='follow';
      atHome(byId[id],d[1]);s.face=1;s.travelAt=s.t;emit('return');emit('travel',id);return true;
    }
    function recall(){
      if(s.room)return;
      if(s.fly){s.fly=null;atHome(byId.crag,byId.crag.x+140);emit('return');return;}
      let p=byId[s.last];
      if(p.kind==='stone'&&!p.lock)p=byId[{s1:'bridge',s2:'reach',s3:'brink',t1:'gate',t2:'n1'}[p.id]||'home'];
      atHome(p,p.x+min(s.safeX,p.w-60));emit('return');
    }
    // A tap beyond an edge plans a run-up onto the next real landing.
    function tapLanding(point,dir){
      const f=s.floor,edge=dir>0?f.end:f.x;
      let best=null,near=1e9;
      for(const p of solid){
        if(p===f||!active(p)||point.x<p.x||point.x>p.end)continue;
        const y=top(p,point.x);
        if(point.y<y-46||point.y>y+78||y<s.y-158)continue;
        const d=abs(point.y-y);if(d<near){near=d;best=p;}
      }
      if(!best)return;
      const gap=dir>0?best.x-edge:edge-best.end;
      if(gap<0||gap>=310)return;
      return {edge,left:best.x,right:best.end,maxRun:Infinity};
    }
    // The next thing Space would touch, and the stone E would choose.
    const target=()=>s.fly?null:aim();
    Object.assign(w,{stuck,stage,active,firm,curve,top,shown,choose,press,release,clear,aim,target,choice,loose,power,tapLanding,
      saveGame,start,tick,breeze,explore,recall,bySpring,shortcuts,travel,endScene,cell,budOf,takeOff,
      bubbleGap:floorDistance,place:()=>G.placeAt(w)});
    // Pebble's weight only counts once he has landed.
    const pass=emit;
    w.emit=pass;
    const realSit=w.peb.sit;
    w.peb.sit=(p,now)=>{realSit(p,now);if(now&&p)w.sat(p);};
    const tickPeb=w.peb.tick;
    w.peb.tick=dt=>{const was=w.peb.on;tickPeb(dt);if(w.peb.on&&w.peb.on!==was)w.sat(w.peb.on);};
    roots.forEach(hang);load();creatures();
    return w;
  }
  Object.assign(G,{game,colors,names,visitTeam,stops,clamp,smooth,finish:37930,
    solve:()=>[]});
})(globalThis.Garden ||= {});
