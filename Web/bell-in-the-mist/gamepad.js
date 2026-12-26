// An Xbox controller, for playing from the sofa. Several can be plugged in and
// passed around: they all steer the same Lorelei. Only controllers the browser
// lays out as standard count, so a flight stick on the desk can't join in.
(function(G){
  'use strict';
  const $=id=>document.getElementById(id);
  const labels=G.padKeys={left:'←',right:'→',jump:'A',power:'B',cast:'X',swap:'Y',hint:'Y',undo:'LB',reset:'RB'};
  const buttons={a:[0],b:[1],x:[2,7],y:[3],lb:[4],rb:[5],back:[8],start:[9],up:[12],down:[13],left:[14],right:[15]};
  const ways={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};

  G.gamepad=io=>{
    let was={},stick=[0,0],aim=[0,0],pick=null,count=0,repeat=0,ear=null,warned=false,last=0;
    const active=()=>document.body.classList.contains('pad');
    function read(){
      let list;
      // A page inside another page may not be allowed to see controllers.
      try{list=navigator.getGamepads?.()||[];}catch{return [];}
      return Array.from(list).filter(p=>p?.connected&&p.mapping==='standard');
    }
    function wake(){
      document.body.classList.add('pad','nocursor');document.body.classList.remove('touch');
      io.hud()?.input('pad');
    }
    // Some browsers stay silent until the page is clicked. Find out before the film starts.
    function sound(){
      if(warned||navigator.userActivation?.hasBeenActive||!ear||ear.state==='running')return true;
      warned=true;io.tell('Click the mouse once to turn on the sound, then press A. Or press A again to play without it.',12000);
      return false;
    }

    // ---- Menus --------------------------------------------------------------
    const choices=scope=>[...scope.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length);
    const first=scope=>scope===$('screen')?$('start'):choices(scope)[0];
    function focus(b){b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'});}
    function move(scope,[dx,dy]){
      const now=document.activeElement,a=now.getBoundingClientRect();
      let best=null,least=1e9;
      for(const b of choices(scope)){
        if(b===now)continue;
        const r=b.getBoundingClientRect();
        // Distance between the nearest edges, and how far off to the side it is.
        const along=dx?(dx>0?r.left-a.right:a.left-r.right):dy>0?r.top-a.bottom:a.top-r.bottom;
        const aside=dx?Math.max(0,r.top-a.bottom,a.top-r.bottom):Math.max(0,r.left-a.right,a.left-r.right);
        const skew=dx?Math.abs(r.top+r.bottom-a.top-a.bottom)/2:Math.abs(r.left+r.right-a.left-a.right)/2;
        if(along< -4)continue;
        const cost=along+aside*3+skew*.2;
        if(cost<least){least=cost;best=b;}
      }
      if(best)focus(best);
      else if(dy&&scope===$('overlay'))scope.scrollTop+=dy*90;
    }
    function menu(scope,is,hit,now,arrows=true){
      if(active()&&!choices(scope).includes(document.activeElement))focus(first(scope));
      if(arrows)for(const k in ways){
        if(hit(k))repeat=now+420;
        else if(!is[k]||now<repeat)continue;
        else repeat=now+140;
        move(scope,ways[k]);break;
      }
      if(hit('a')){
        const b=document.activeElement;
        if(scope===$('screen')&&['start','new','watch'].includes(b.id)&&!sound())return;
        if(scope===$('screen'))$('notice').hidden=true;
        b.click();
      }
    }

    // ---- The game -------------------------------------------------------------
    function hold(key,down,edge,pos){
      const id='pad-'+key,w=io.world();
      if(!down){io.release(id);return;}
      // Walking carries on by itself after a scene or a fall. Jumps never do.
      if(edge||(key==='left'||key==='right')&&!w.held.has(key)){io.release(id);io.press(key,id,'pad',pos);}
    }
    function tap(key){io.press(key,'pad-tap','pad');io.release('pad-tap');}
    // Pebble's garden needs the right roots, not the nearest ones. The right
    // stick steps from the glowing root to the next one that way.
    function choose(w,flick){
      const {s}=w,p=s.room;
      if(p?.id!==0||p.done||w.held.has('left')||w.held.has('right')){pick=null;return;}
      const list=G.ties.map((_,i)=>({i,x:w.tieMid(i)[0],y:w.tieMid(i)[1]})).filter(q=>!p.on.includes(q.i));
      pick=list.find(q=>q.i===pick?.i)||null;
      if(flick){
        const from=pick||list.find(q=>q.i===w.target()?.i);
        const size=Math.hypot(...flick),[dx,dy]=flick.map(n=>n/size);
        let least=1e9;
        for(const q of list)if(from&&q!==from){
          const x=q.x-from.x,y=q.y-from.y,along=x*dx+y*dy,cost=along+2.2*Math.abs(x*dy-y*dx);
          if(along>12&&cost<least){least=cost;pick=q;}
        }
      }
      const lit=pick||list.find(q=>q.i===w.target()?.i);
      if(lit)io.stage().pointer({at:lit,t:s.t});
    }
    function play(is,hit,flick){
      const w=io.world();
      choose(w,flick);
      hold('left',is.left&&!is.right);hold('right',is.right&&!is.left);
      hold('jump',is.a,hit('a'));hold('power',is.b,hit('b'));hold('cast',is.x,hit('x'),pick||undefined);
      if(hit('y'))tap(w.s.visit&&w.s.partner&&!w.s.room?'swap':'hint');
      if(hit('lb'))tap('undo');
      if(hit('rb'))tap('reset');
      if(hit('dpadDown')&&!$('caption').hidden)$('skip').click();
      if(hit('start'))io.pause();else if(hit('back'))io.map();
    }

    return now=>{
      const pads=read(),dt=Math.min(.05,(now-last)/1000);last=now;
      if(pads.length<count){
        count=pads.length;was={};stick=[0,0];
        for(const k of ['left','right','jump','power','cast'])io.release('pad-'+k);
        if(active()&&!pads.length){
          if(io.world()&&!io.busy())io.pause();
          io.tell('The controller has disconnected. Check its cable or batteries.',6000);
        }
      }
      if(!pads.length)return;
      const is={};
      for(const k in buttons)is[k]=pads.some(p=>buttons[k].some(i=>p.buttons[i]?.pressed));
      is.dpadDown=is.down;
      const lean=i=>pads.reduce((a,p)=>Math.abs(p.axes[i]||0)>Math.abs(a)?p.axes[i]:a,0),x=lean(0),y=lean(1);
      // A worn stick never rests at exactly zero: let go lower than it takes hold.
      const push=(v,old)=>Math.abs(v)>(old===Math.sign(v)?.28:.45)?Math.sign(v):0;
      const arrows={...is};
      stick=[push(x,stick[0]),push(y,stick[1])];
      is.left||=stick[0]<0;is.right||=stick[0]>0;is.up||=stick[1]<0;is.down||=stick[1]>0;
      const old=aim;aim=[push(lean(2),old[0]),push(lean(3),old[1])];
      const flick=(aim[0]||aim[1])&&!old[0]&&!old[1]?[lean(2),lean(3)]:null;
      if(pads.length>count){
        // The press that introduces a controller only says hello.
        count=pads.length;was=is;wake();
        if(!ear&&globalThis.AudioContext)ear=new AudioContext();
        if(!io.world())io.tell('Controller ready. Press A to begin.',3500);
        return;
      }
      const before=was,hit=k=>is[k]&&!before[k];was=is;
      if(flick||Object.keys(is).some(hit))wake();
      const overlay=$('overlay'),theatre=$('theatre'),cinema=$('cinema');
      if(!cinema.hidden&&!cinema.classList.contains('out')){
        // Jumping into a scene must not skip it, so only Start does.
        if(hit('start'))$('skipFilm').click();
      }else if(theatre.open){
        const film=$('storyFilm');
        if(hit('b')||hit('start'))theatre.close();
        else if(hit('a'))film.paused?film.play().catch(()=>{}):film.pause();
      }else if(overlay.open){
        const view=overlay.dataset.view;
        if(hit('b')||hit('start')||view==='map'&&hit('back')){
          overlay.dispatchEvent(new Event('cancel',{cancelable:true}));return;
        }
        if(view==='book'&&(hit('lb')||hit('rb')))io.turn(hit('lb')?-1:1);
        if(view==='map'){
          if(stick[0]||stick[1])io.chart().pan(x*dt*5,y*dt*5);
          if(is.lb||is.rb)io.chart().pinch(is.rb?1+dt*1.6:1-dt*1.6);
          // The stick moves the paper, the cross moves between the buttons.
          const dpad=k=>arrows[k]&&!before['dpad-'+k];
          menu(overlay,arrows,k=>k in ways?dpad(k):hit(k),now);
          for(const k in ways)is['dpad-'+k]=arrows[k];
        }else menu(overlay,is,hit,now);
      }else if(!io.world()){
        if(hit('start'))focus($('start'));
        menu($('screen'),is,k=>hit(k)||k==='a'&&hit('start'),now);
      }else if(!io.busy())play(is,hit,flick);
    };
  };

  // What How to play says while a controller is in someone's hands.
  const key=k=>'<kbd data-pad="'+k+'">'+k+'</kbd>';
  G.padHelp='<p><b>Left stick</b> or <b>cross</b> to run &nbsp; '+key(labels.jump)+' to jump<br>'+key(labels.cast)+' to cast &nbsp; '+
    key(labels.power)+' for Pebble or Pip</p><p>In a puzzle, the <b>right stick</b> chooses a root. Waking one costs a spark.<br>'+
    key(labels.undo)+' Undo · '+key(labels.reset)+' Reset · '+key(labels.hint)+' Hint</p>'+
    '<p>'+key('Start')+' Pause or skip a scene · '+key('Back')+' Map · <b>Cross down</b> Next line</p>';
})(globalThis.Garden ||= {});
