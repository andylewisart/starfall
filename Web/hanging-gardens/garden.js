// The playfield owns its state. Sound, UI and art observe events without
// deciding where a spell landed, which scene has played, or what is solid.
(function(G){
  'use strict';
  const {abs,min,max,sin,hypot}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const colors={star:'#ffe384',bubble:'#ff9acc',ice:'#9ae7ff',water:'#5bfff4',luck:'#c6ffb2'};
  const names={star:'Wand',bubble:'Pip',ice:'Frost',water:'Splash',luck:'Lucky'};
  const visitTeam=['bubble','ice','water','luck'];
  const gates=['p0','p1','p2'];
  const route=G.route;
  const tools=route?.tools||[{key:'bud',x:918,y:660,kind:'star'},...G.doors];
  const plume=route?.plume??22740;
  const boots=8295;
  const finish=route?.finish??31030;
  // Land at a safe place near a discovery, never at the discovery itself.
  const stops=route?.stops||[
    ['hill',194,'Clover Hill','closed'],['perch',1864,'Windmill','wings'],
    ['brook',8980,'Orchid Falls','flake'],['pool',15418,'Raincatcher','dolphin'],
    ['bell',18550,'Sky Bell','bell'],['welcome',22420,'Feather Mile','plume'],
    ['peak',30800,'First Snow','mount']
  ];
  function game({emit=()=>{},visit=false,save=null,earned=visitTeam,inherit=null,tapRun=null}={}){
    const map=G.createValley(),{land,byId,stars,gems,ribbons,foes}=map;
    const held=new Set(), puzzles=G.rooms.map((_,i)=>G.puzzle(i));
    // A standalone preview can try the whole team. The campaign supplies
    // only the companions this family has rescued in subsequent chapters.
    const team=visitTeam.filter(k=>k==='bubble'||(visit&&earned.includes(k)));
    const s={
      x:194,y:660,vx:0,vy:0,face:1,t:0,floor:byId.hill,last:'hill',safeX:194,step:0,
      kind:'star',partner:null,swap:-30,abilityAt:-10,stride:0,turn:0,boots:false,
      coyote:0,airStep:false,buffer:0,burst:false,spent:false,floating:false,flight:0,
      shot:null,wand:0,aim:0,chain:0,landed:-40,jumpAt:-40,cloud:0,queued:null,
      stun:0,safe:0,miss:0,thunder:0,featherAt:-30,hits:0,fails:0,cleared:0,
      open:{},saw:{},read:[],revealed:{},flags:{},lastRoom:-1,room:null,
      done:false,complete:false,bellAt:-100,pip:false,wind:null,
      visit,team,count:0,jewels:0,found:0,award:{},toast:null,point:null,travelAt:-3
    };
    const w={...map,s,puzzles,held,emit};
    const chapter=route?.chapter({w,open,speak,toast,atHome,emit});
    const stage=()=>puzzles.findIndex(p=>!p.done);
    function speak(...keys){
      const lines=keys.filter(k=>!s.read.includes(k));
      if(!lines.length)return;
      s.read.push(...lines);emit('talk',lines);
    }
    function toast(msg,seconds=2.55){
      s.toast={msg,expire:s.t+seconds};
    }
    function open(key,past=false) {
      if(s.open[key]!=null)return false;
      s.open[key]=past?-30:s.t;
      if(!past)emit('change',key);
      return true;
    }
    function active(p){
      return !!p&&(!p.when||(s.open[p.when]!=null&&s.t-s.open[p.when]>.33));
    }
    function sight(p) {
      return active(p)&&p.x<s.x+885&&p.end>s.x-885&&abs(s.y-p.y)<545;
    }
    function reveal(){
      for (const p of land) if(!s.revealed[p.id]&&sight(p))s.revealed[p.id]=true;
    }
    function atHome(p,x) {
      s.x=clamp(x,p.x+45,p.end-45);s.y=p.y;s.floor=p;s.vx=s.vy=0;s.last=p.id;s.safeX=s.x;
      s.airStep=s.spent=s.burst=s.floating=false;s.coyote=s.buffer=s.cloud=s.chain=0;
      s.shot=s.wind=s.queued=null;s.stun=s.thunder=s.miss=0;s.safe=1.6;s.wand=0;s.point=null;
      clear();s.room=null;s.toast=null;checkRoom();reveal();
    }
    function fall(){
      tapRun?.clear();
      s.miss=.39;s.fails++;s.vx=s.vy=0;s.thunder=0;s.buffer=0;s.burst=s.floating=false;s.safe=1.9;
      emit('fall');
    }
    function comeBack(){
      const p=byId[s.last];
      atHome(p,s.safeX);emit('return');
    }
    function saveGame(){
      const packed={version:1,visit,progress:puzzles.map(p=>p.snapshot()),read:s.read.slice(),
        meetingAge:s.flags.meeting==null?null:clamp(s.t-s.flags.meeting,0,10),
        open:Object.keys(s.open),last:s.last,safeX:s.safeX,boots:s.boots,
        complete:s.complete,revealed:Object.keys(s.revealed),saw:Object.keys(s.saw),
        stars:stars.map(a=>!!a.got),gems:gems.map(a=>!!a.got),ribbons:ribbons.map(a=>!!a.got),
        defeated:foes.map(f=>!!f.gone),found:s.found,kind:s.kind,partner:s.partner};
      return packed;
    }
    function load(){
      const kept=save&&save.version===1&&!!save.visit===visit?save:null;
      const prior=visit&&inherit?.version===1&&!inherit.visit&&inherit.complete?inherit:null;
      const force=visit||kept?.complete;
      if(kept||force){
        for(const p of puzzles){
          const moves=force?G.solve(p.b,p.b.initial):kept.progress?.[p.id]||[];
          if(p.id&& !puzzles[p.id-1].done)break;
          for(const i of moves)p.cast(i,-40);
          if(p.done)open(gates[p.id],true);
        }
        s.pip=puzzles[2].done;s.complete=!!force;
        if(s.pip)s.kind='bubble';
        if(!chapter&&force)open('glide',true);
      }
      if(kept){
        s.read=kept.read||[];
        if(Number.isFinite(kept.meetingAge))s.flags.meeting=-clamp(kept.meetingAge,0,10);
        for(const key of kept.revealed||[])if(byId[key])s.revealed[key]=true;
        for(const key of kept.saw||[])s.saw[key]=true;
        for(const key of kept.open||[]){
          if(key==='bud'||key==='glide'||visit&&G.doors.some(d=>d.key===key&&team.includes(d.kind)))open(key,true);
        }
        s.boots=!!kept.boots;
        for(const [list,what,counter] of [[stars,'stars','count'],[gems,'gems','jewels'],[ribbons,'ribbons','found']]){
          for(const [i,p] of list.entries())if(kept[what]?.[i]&&(what!=='ribbons'||s.open[p.key]!=null)){p.got=true;s[counter]++;}
        }
        s.award.cape=s.count===stars.length;s.award.crown=s.jewels===gems.length;
        foes.forEach((f,i)=>{f.gone=kept.defeated?.[i]?-40:0;});
      }
      if(visit) {
        s.boots=true;if(!chapter)open('bud',true);
        if(prior){
          for(const key of prior.revealed||[])if(byId[key])s.revealed[key]=true;
          for(const [list,which,count] of [[stars,'stars','count'],[gems,'gems','jewels']]){
            for(const [i,item] of list.entries())if(prior[which]?.[i]&&!item.got){item.got=true;s[count]++;}
          }
          s.award.cape=s.count===stars.length;s.award.crown=s.jewels===gems.length;
        }
        s.kind=team.includes(kept?.kind)?kept.kind:team.at(-1);
        s.partner=team.includes(kept?.partner)&&kept.partner!==s.kind?kept.partner:(team.find(k=>k!==s.kind)||null);
      }
      chapter?.load(kept);
      const home=kept&&byId[kept.last];
      if(active(home)&&Number.isFinite(kept.safeX))atHome(home,kept.safeX);
      else reveal();
    }

    function choose(k,secondary=false) {
      if(!visit&&!chapter||!team.includes(k)||s.miss||s.done||s.kind===k)return false;
      if(secondary) {s.partner=k;emit('pair');return true;}
      s.partner=s.kind;s.kind=k;s.swap=s.t;
      s.burst=s.floating=false;s.chain=s.cloud=0;s.queued=null;s.point=null;
      emit('swap',k);return true;
    }
    function checkRoom(){
      const id=stage(),p=puzzles[id],b=p?.b;
      if(s.room&&s.room!==p){s.room=null;emit('exit');}
      if(!b||s.miss)return;
      const inBounds=s.x>=b.left+50&&s.x<=b.right+120&&abs(s.y-b.floor)<520;
      if(s.room&&!inBounds){s.room=null;s.point=null;emit('exit');}
      if(!s.room&&inBounds&&s.floor){
        s.room=p;s.lastRoom=id;s.point=null;s.toast=null;
        emit('enter',id);
      }
    }
    function target(i){
      const p=s.room;if(!p||p.done)return null;
      const b=p.b;
      if(i==null) {
        i=0;
        for(const q of b.columns)if(abs(s.x-q.x)<abs(s.x-b.columns[i].x))i=q.i;
      }
      if(!Number.isInteger(i)||!b.columns[i])return null;
      return {type:'board',i,p,...G.where(b,p.v,i)};
    }
    function aim(pos,touch=false){
      if(s.room){
        if(!pos)return target();
        const p=s.room;
        // The board's full columns are easy to pick. Keep the path under
        // them available for a tap to run, even when a cast is ready.
        if(touch&&pos.y>p.b.floor-48)return null;
        let picked=null;
        for(const q of p.b.columns){
          const hit=target(q.i);
          const distance=abs(hit.x-pos.x);
          if(distance<=min(110,s.room.id===2?86:140)&&pos.y>=p.b.floor-526&&pos.y<=p.b.floor+30
             &&(!picked||distance<abs(pos.x-picked.x)))picked=hit;
        }
        return picked;
      }
      const list=[];
      for(const a of tools){
        if(s.open[a.key]!=null)continue;
        if(a.key!=='bud'&&(!team.includes(a.kind)||!visit&&a.key!=='stairs'))continue;
        const far=abs(s.x-a.x)>=415||abs(s.y-a.y)>=262;
        if(far&&!pos)continue;
        const type=far?'far':'object';
        if(a.key==='falls'||a.key==='stairs'){
          // The spout, falling water and lily pond all belong to this cast.
          // A tap halfway up the column sends the spark where you tapped.
          const h=pos?a.y-pos.y:238;
          if(pos&&(h< -44||h>622||abs(pos.x-a.x)>(h<100||h>476?148:105)))continue;
          list.push({type,item:a,x:a.x,y:a.y-clamp(h,36,551)});
        }else list.push({type,item:a,x:a.x,y:a.y-129});
      }
      for(const f of foes){
        if(f.gone||abs(f.px-s.x)>513||abs(f.y-s.y+78)>255)continue;
        list.push({type:'foe',item:f,x:f.px,y:f.y});
      }
      // A deliberate tap can turn Lorelei towards a swinging charm. Never
      // let a charm steal a keyboard or wand-button shot aimed down the path.
      if(pos&&s.found&&team.includes('luck'))for(const tree of map.grove){
        if(!active(tree.p)||abs(pos.x-tree.x)>420)continue;
        for(const [i,item] of tree.keepsakes.entries()){
          if(!ribbons[i].got)continue;
          const {cx:x,cy:y}=G.hangingPoint(tree,item,breeze,s.t);
          if(hypot(pos.x-x,pos.y-y)<=max(54,tree.k*item.width*.85)){
            list.push({type:'charm',item,x,y});
          }
        }
      }
      let best=null,near=Infinity;
      for(const a of list){
        // The first bud is a safe way to try the wand, even after running
        // a step past it. Never turn a shot back toward an enemy or a gust.
        const firstBud=a.item.key==='bud'&&s.kind==='star';
        if(!pos&&!firstBud&&a.item.key!=='stairs'&&(a.x-s.x)*s.face< -48)continue;
        const d=pos?hypot(a.x-pos.x,a.y-pos.y):hypot(a.x-s.x,a.y-s.y+85);
        if(d<near&&(!pos||d<=(a.type==='foe'?113:142))){near=d;best=a;}
      }
      return best;
    }
    function breeze(x,y,lag=0){
      const g=s.wind;if(!g)return 0;
      const age=s.t-g.at-lag;
      const dx=(x-g.x)*g.d;
      if(age<0||dx< -78||dx>1160)return 0;
      const dt=age-max(0,dx)/1005;
      if(dt<0||dt>1.36)return 0;
      const falloff=clamp(1-abs(y-g.y)/493)*clamp((1160-dx)/460);
      return g.d*falloff*(1-Math.exp(-dt*42))*Math.exp(-dt*2.6)*Math.cos(5.2*dt)*1.45;
    }
    function affect(o,k){
      if(s.open[o.key]!=null)return;
      if(o.key==='bud'||((visit||o.key==='stairs')&&o.kind===k)){
        open(o.key);emit('grow',o);
        if(o.key==='bud')speak('twig');
        else if(o.line)speak(o.line);
      }else if (visit||chapter)toast(o.hint);
    }
    function wind(){
      const g=s.wind;
      if(!g)return;
      if(s.t-g.at>2.6){s.wind=null;return;}
      for(const obj of G.doors){
        if(obj.kind==='luck'&&abs(breeze(obj.x,obj.y-145))>.32)affect(obj,'luck');
      }
      if(s.found)for(const tree of map.grove){
        if(!active(tree.p)||abs(tree.x-g.x)>1400)continue;
        for(const [index,item] of tree.keepsakes.entries()){
          if(!ribbons[index].got||g.hit.has(item)||s.t-item.rang<.81)continue;
          const hit=G.hangingPoint(tree,item,breeze,s.t);
          if(abs(hit.gust)<.19)continue;
          g.hit.add(item);item.rang=s.t;emit('chime',index);
        }
      }
      for(const f of foes){
        if(f.gone||g.hit.has(f)||abs(breeze(f.px,f.y))<=.23)continue;
        g.hit.add(f);strike(f,'luck');
      }
      for(const a of stars){
        if(!a.got&&active(byId[a.home])&&abs(breeze(a.x,a.y))>.42){
          if(!a.pulled)a.pulled=s.t;
        }
      }
    }
    function solved(p){
      open(gates[p.id]);s.room=null;s.point=null;s.toast=null;s.buffer=0;
      if(chapter){chapter.solved(p.id);emit('solved',p.id);return;}
      if(p.id===0)speak('toe','go');
      if(p.id===1)speak('sky');
      if(p.id===2){s.bellAt=s.t;s.safe=2;s.vx=0;}
      emit('solved',p.id);
    }
    function impact(shot){
      const q=shot.target;
      if(!q)return;
      emit('impact',shot);
      if(q.type==='board'){
        const {p,i}=q;
        if(!p.cast(i,s.t))return;
        s.toast=null;s.point=null;
        emit('spell',{p,i});
        if(p.done)solved(p);
        else if(p.id===0&&p.history.length===1)speak(chapter?'link':'vine');
      }else if(q.type==='foe')strike(q.item,shot.kind);
      else affect(q.item,shot.kind);
    }
    function cast(pos){
      if(s.shot||s.wand>.35||s.miss||s.done||s.stun>.13)return false;
      const q=aim(pos);
      if (s.room&&!q)return false;
      if(q?.type==='charm'){
        if(s.kind!=='luck'){toast('Try Lucky’s wind on the charms.');return false;}
        if(abs(q.x-s.x)>910||abs(q.y-s.y+97)>328){
          toast('Come a little closer to the wisteria.');return false;
        }
        s.toast=null;
      }
      if(q?.type==='far'){
        const place=({bud:'bud',stairs:'waterfall',falls:'waterfall',wind:'pinwheel',tide:'dolphin'})[q.item.key];
        toast('Get closer to the '+place+'.');
        return false;
      }
      if(q?.type==='board'&&q.p.left===0){
        toast('Out of sparks. Undo a turn or reset this puzzle.');emit('empty');return false;
      }
      if(pos)s.face=pos.x>=s.x?1:-1;
      if(q&&abs(q.x-s.x)>7)s.face=q.x>s.x?1:-1;
      const k=s.kind;
      const tx=q?.x??s.x+s.face*420, ty=q?.y??s.y-97;
      s.aim=clamp(Math.atan2(ty-s.y+80,max(1,abs(tx-s.x))),-1.3,.7);
      s.wand=1;s.shot={at:s.t,x:s.x+s.face*57,y:s.y-98,tx,ty,target:q,kind:k,hit:false};
      if(k==='luck'&&!s.room){
        s.wind={at:s.t,x:s.x,y:s.y-97,d:s.face,hit:new Set()};
        // Only the traveling gust can operate the spinner or touch enemies.
        if(q?.item?.key!=='bud')s.shot.target=null;
      }
      emit('cast',s.shot);
      return true;
    }
    function rewind(reset=false){
      const p=s.room;if(!p||p.done)return false;
      if(s.shot&&!s.shot.hit&&!reset){
        s.shot=null;s.wand=0;emit('undo');return true;
      }
      s.shot=null;s.wand=0;
      const ok=reset?p.reset(s.t):p.undo(s.t);
      if(ok){s.toast=null;s.point=null;emit(reset?'reset':'undo');}
      return ok;
    }
    function clue(){
      if(s.room){toast(s.room.hint(),6);emit('hint');return;}
      if(chapter&&s.x>22700&&s.x<24200&&s.open.stairs==null){toast('Use Frost’s wand at the waterfall.',4.5);return;}
      const d=G.doors.find(q=>abs(q.x-s.x)<930&&s.open[q.key]==null);
      if(d){
        toast(visit&&team.includes(d.kind)?'Bring '+names[d.kind]+' close. '+d.hint:
          'A secret for another visit. This one needs '+names[d.kind]+'.',4.5);
        return;
      }
      toast(s.pip?'Try holding Pip’s bubble to drift through the air.':'Follow the trail of stars. Cast at things that shimmer.',4.5);
    }
    function start(){
      if(chapter)return chapter.start();
      if(visit)speak('return');
      else if(!s.read.includes('plea'))speak('plea','hear');
      else if(s.pip&&!s.complete&&!s.read.includes('free'))celebrate();
    }
    function celebrate(){speak('free','sorry','sorry2','kiss','invite');emit('freed');}
    function story(){
      if(s.visit)return;
      if(chapter)return chapter.story();
      function cue(key,condition,...words){
        if(!condition||s.saw[key])return;
        s.saw[key]=true;s.flags[key]=s.t;speak(...words);
      }
      const {x,y}=s;
      cue('wings',x>2350&&x<2890&&!foes[0].gone,'small');
      cue('meeting',x>3100&&x<6310&&!puzzles[0].done,'halt','lift','who','keeper');
      cue('warning',x>4350&&x<6300&&!puzzles[0].done,'hold','wrong','roots');
      cue('cave',x>7550&&x<10690&&y>765,'hollow');
      cue('hurry',x>9870&&x<11400&&y<763,'little');
      cue('light',x>11210&&x<13220&&!puzzles[1].done,'shade','glass');
      cue('birds',x>13710&&x<16650&&puzzles[1].done,'pie','pie2','pie3');
      cue('nest',s.floor?.id==='nest','mud');
      cue('wish',x>15390&&x<18100&&!puzzles[2].done,'last');
      cue('warningBell',x>16400&&x<18100&&!puzzles[2].done,'threat');
      cue('final',x>17650&&x<19560&&!puzzles[2].done,'proof','turn','team');
      if(!s.pip&&puzzles[2].done&&s.t-s.bellAt>1.08){
        s.pip=true;s.kind='bubble';s.swap=s.t;
        celebrate();
      }
      cue('ride',s.floor?.id==='bluff'&&!s.complete,'float');
      cue('north',x>29720&&x<31400,'cold','north','answer');
    }
    function tapLanding(point,sign){
      const edge=sign>0?s.floor.end:s.floor.x;
      const p=land.find(p=>p!==s.floor&&active(p)&&point.x>=p.x&&point.x<=p.end&&
        point.y>=p.y-42&&point.y<=p.y+75&&p.y>=s.y-158);
      if(!p)return;
      const gap=sign>0?p.x-edge:edge-p.end;
      if(gap<0||gap>=300)return;
      const maxRun=s.kind==='ice'&&s.floor.type==='ice'&&!s.floor.grip?(446**2-max(0,s.vx*sign)**2)/(2*3550):Infinity;
      return {edge,left:p.x,right:p.end,maxRun};
    }
    function press(action,pos){
      if(s.miss||s.done)return false;
      if(['left','right','cast','undo','reset','hint'].includes(action))tapRun?.clear();
      if(action==='cast')return cast(pos);
      if(action==='undo'||action==='reset')return rewind(action==='reset');
      if(action==='hint'){clue();return true;}
      if(action==='swap')return choose(s.partner);
      if(visitTeam.includes(action))return choose(action);
      if(held.has(action))return false;
      held.add(action);
      if(action==='jump'||action==='power')requestJump(action);
      return true;
    }
    function release(action){held.delete(action);}
    function clear(){tapRun?.clear();held.clear();s.buffer=0;s.queued=null;}
    function requestJump(action){
      const k=s.kind;
      if(action==='power'&&k==='star')return;
      const current=s.floor||s.coyote>0;
      if(action==='power'&&k==='bubble'){
        if(!s.spent)jump('bounce');
        else if(s.vy>0){s.buffer=.16;s.queued='bounce';}
        return;
      }
      if(action==='power'&&k==='ice')return;
      if(k==='water'&&action==='power'){
        if(!s.spent&&bySpring()){affect(G.doors[2],'water');jump('rise');}
        return;
      }
      if(current){jump('jump');return;}
      if(s.boots&&!s.room&&!s.airStep&&!s.burst&&s.t-s.jumpAt>.08&&
          !(s.kind==='luck'&&s.vy>0&&floorDistance()<108)){
        jump('double');return;
      }
      s.queued='jump';s.buffer=.15;
    }
    function jump(mode){
      if(s.stun>.13)return;
      if(s.kind==='luck'&&mode==='jump'){
        s.chain=(s.chain>0 && s.t-s.landed<=.34)?min(s.chain+1,5):1;
        s.cloud=s.chain;
      }
      if(mode==='bounce'){
        s.vy=-1270;s.spent=s.burst=true;s.flight=0;
        if(!chapter&&s.x>19200&&s.x<20800&&!visit)speak('bounce');
      }else if(mode==='double'){s.vy=-729;s.airStep=true;}
      else if(mode==='rise'){s.vy=-1190;s.spent=true;}
      else s.vy=s.cloud?-(912+117*(s.cloud-1)):-791;
      if(mode!=='bounce')s.burst=false;
      s.floor=null;s.coyote=s.buffer=0;s.queued=null;s.jumpAt=s.t;
      emit('jump',mode);
    }
    function floorDistance(){
      let gap=3000;
      for(const p of land)if(active(p)&&p.x<=s.x+26&&p.end>=s.x-26&&p.y>=s.y)gap=min(gap,p.y-s.y);
      return gap;
    }
    function landOn(p){
      const wasAir=!s.floor;
      if(wasAir){
        s.landed=s.t;
        if(s.vy>305)emit('land',p);
      }
      s.floor=p;s.y=p.y;s.vy=0;s.coyote=.115;
      s.airStep=s.spent=s.floating=s.burst=false;s.cloud=0;
      if(s.stun<=0&&s.x>=p.x+28&&s.x<=p.end-28){
        s.last=p.id;s.safeX=clamp(s.x,p.x+72,p.end-72);
      }
      if(s.buffer>0&&s.queued)jump(s.queued);
    }
    function step(dt){
      const slipping=s.floor?.type==='ice'&&!s.floor.grip&&s.kind==='ice';
      const velocity=s.thunder>0?900:slipping?666:446;
      if(s.stun<=0){
        const brake=s.floor?(slipping?1180:4520):1950;
        const dir=Number(held.has('right'))-Number(held.has('left'))||(tapRun?.direction(s,held,brake)??0);
        const grip=s.floor?3550:(s.burst?1390:1880);
        const neutral=!dir&&!s.floor&&(s.burst||abs(s.vx)>455);
        if(!neutral){
          const limit=(dir?grip:brake)*dt;
          const desired=dir*velocity;
          if(s.floor||!dir||s.vx*dir<=velocity)s.vx+=clamp(desired-s.vx,-limit,limit);
        }
        if(dir&&s.face!==dir&&s.wand<.35){s.face=dir;s.turn=1;}
      }
      s.turn=max(0,s.turn-dt*4.1);
      if(s.floor)s.stride+=abs(s.vx)*dt*.042;
      s.x=clamp(s.x+s.vx*dt,64,WORLD_END);
      const pending=G.rooms[stage()];
      if(pending&&s.x>pending.right+530){s.x=pending.right+530;s.vx=0;}
      if(s.floor&&(s.x<s.floor.x-12||s.x>s.floor.end+12)){
        s.floor=null;s.coyote=.116;
      }
      if(s.floor){landOn(s.floor);return;}
      const y0=s.y;
      if(s.burst)s.flight+=dt;
      const rising=s.kind==='luck'&&s.cloud>1&&abs(s.vy)<141;
      s.vy+=dt*(rising?1265:1850);
      s.floating=s.burst&&held.has('power')&&s.vy>0;
      s.vy=min(s.vy,s.floating?224:1350);
      s.y+=s.vy*dt;
      if(s.vy>=0){
        let hit;
        for(const p of land){
          if(s.x<p.x-12||s.x>p.end+12||p.y<y0-.1||p.y>s.y||!active(p))continue;
          if(!hit||p.y<hit.y)hit=p;
        }
        if(hit)landOn(hit);
        else if(s.y>(route?route.fallLimit(s.x):s.x>=7460&&s.x<=10900?1350:976))fall();
      }
    }
    const WORLD_END=G.W-100;
    function defeat(f,why){
      if(f.gone)return;
      f.gone=s.t;f.out=why;s.cleared++;
      emit('defeat',f);
    }
    function strike(f,k){
      if(f.gone)return;
      if(k==='luck'){
        if(f.kind==='bat'){f.boost=s.t+3.4;emit('boost',f);}
        else if(f.kind==='bramble'){f.stopped=s.t+2;f.stoppedBy=k;emit('block',f);}
        else emit('block',f);
        return;
      }
      if(k==='bubble'&&f.kind==='bat'){
        f.stopped=s.t+3;f.stoppedBy=k;emit('block',f);return;
      }
      if(k==='ice'&&!(f.stopped>s.t)){
        f.stopped=s.t+4;f.stoppedBy=k;emit('freeze',f);return;
      }
      defeat(f,k);
    }
    function creatures(dt=0){
      for(const f of foes){
        if(f.gone)continue;
        const frozen=f.stopped>s.t;
        if(!frozen){
          // Only the time actually spent riding the gust counts. Changing
          // the rate of the whole clock snaps a bat across the screen.
          f.clock=(f.clock||0)+dt;
          f.ride=(f.ride||0)+(f.boost>s.t?dt:0);
          const a=f.phase+f.clock*1.9;
          f.px=f.x+sin(a+3.2*f.ride)*f.patrol;
          f.y=f.ground-(f.kind==='bat'?104+48*sin(a*1.4):f.kind==='owl'?82+22*sin(a*1.6):42);
        }
        if(s.miss||frozen||abs(s.x-f.px)>62||abs(s.y-78-f.y)>87)continue;
        if(s.thunder>0){defeat(f,'plume'); continue;}
        if(s.vy>150&&s.y<f.y-8){defeat(f,'jump');s.vy=-620;s.spent=false;continue;}
        if(s.safe>0)continue;
        tapRun?.clear();
        s.hits++;s.stun=.32;s.safe=1.82;s.floor=null;s.burst=s.floating=false;
        s.coyote=s.buffer=0;s.vy=-532;s.vx=s.x<=f.px?-550:550;s.y-=4;
        emit('bump',f);
      }
    }
    function gather(){
      for(const a of stars){
        if(a.got||!active(byId[a.home]))continue;
        const d=hypot(a.x-s.x,a.y-s.y+76);
        if(a.pulled&&s.t-a.pulled>.36||d<89){
          a.got=true;s.count++;emit('star',a);
          if(s.count===stars.length){s.award.cape=true;emit('reward','cape');toast('Every star! The starlight cape is yours.');}
        }
      }
      for(const a of gems)if(!a.got&&active(byId[a.home])&&hypot(a.x-s.x,a.y-s.y+75)<86){
        a.got=true;s.jewels++;emit('gem',a);
        if(s.jewels===gems.length){s.award.crown=true;emit('reward','crown');toast(chapter?'Every jewel! A crown of ice.':'Every jewel! A crown for the gardener.');}
      }
      for(const a of ribbons)if(!a.got&&active(byId[a.home])&&s.floor?.id===a.home&&abs(a.x-s.x)<125){
        a.got=true;a.foundAt=s.t;s.found++;emit('ribbon',a);
        toast(s.found===3?'Three hearts! Try Lucky’s wind in the wisteria.':(chapter?'A mountain heart! ':'A garden heart! ')+s.found+' of 3.');
      }
      // Measure from the top of the timber. A jump beneath the bridge
      // passes close in screen space but cannot take the boots through it.
      if(!chapter&&!s.boots&&abs(s.x-boots)<73&&s.y<=byId.roof.y&&s.y>byId.roof.y-131){
        s.boots=true;emit('boots');speak('boots');
      }
      if(!s.pip)return;
      if(!chapter&&s.floor?.id==='welcome')open('glide');
      if(s.x>plume-106&&s.x<plume+101&&abs(s.y-520)<146&&s.thunder<=0&&s.t-s.featherAt>13){
        s.featherAt=s.t;s.thunder=13;emit('plume');if(!visit)speak('plume');
      }
      if(s.floor?.id==='peak'&&s.x>=finish&&!s.complete){
        s.complete=true;s.done=true;s.thunder=0;s.vx=0;clear();emit('end');
      }
    }
    function tick(dt){
      if(s.done)return;
      s.t+=dt;
      if(s.miss){
        if((s.miss-=dt)<=0)comeBack();
        return;
      }
      for(const key of ['coyote','stun','safe','buffer','thunder'])s[key]=max(0,s[key]-dt);
      if(s.chain>0&&s.floor&&s.t-s.landed>.36)s.chain=0;
      s.wand=max(0,s.wand-dt*2.84);
      if(s.shot){
        const age=s.t-s.shot.at;
        if(!s.shot.hit&&age>=.165){
          s.shot.hit=true;impact(s.shot);
        }
        if(age>.3)s.shot=null;
      }
      step(dt);
      if(s.miss)return;
      checkRoom();wind();creatures(dt);gather();story();reveal();
    }
    function bySpring(){return abs(s.x-G.doors[2].x)<264&&abs(s.y-G.doors[2].y)<133;}
    function explore(){s.done=false;clear();s.safe=2;}
    function shortcuts(){
      if(!s.complete||!s.pip||s.done||s.miss)return [];
      return stops.filter(([id])=>s.revealed[id]);
    }
    function travel(id){
      const dest=shortcuts().find(d=>d[0]===id);
      if(!dest)return false;
      atHome(byId[id],dest[1]);s.face=1;s.travelAt=s.t;
      emit('return');emit('travel',id);
      return true;
    }
    function recall(){
      if(s.room)return;
      if(chapter)chapter.recall();
      else if(s.x>plume&&s.x<30400)atHome(byId.welcome,22430);
      else if(s.x>19760&&s.x<22230)atHome(byId.launch,19940);
      else if(s.x>7620&&s.x<10700&&s.y>700)atHome(byId.petals,7560);
      else atHome(byId[s.last],s.safeX);
      emit('return');
    }
    Object.assign(w,{stage,active,choose,press,release,clear,aim,target,tapLanding,saveGame,start,tick,breeze,explore,recall,
      bySpring,shortcuts,travel,bubbleGap:floorDistance,place:()=>G.placeAt(w)});
    load();creatures();
    return w;
  }
  Object.assign(G,{game,colors,names,visitTeam,boots,plume,finish,tools,clamp});
})(globalThis.Garden ||= {});
