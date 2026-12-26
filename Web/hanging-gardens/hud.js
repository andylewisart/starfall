(function(G){
  'use strict';
  const $=id=>document.getElementById(id);
  const control=k=>document.querySelector('[data-key="'+k+'"]');
  const put=(el,value)=>{if(el.textContent!==String(value))el.textContent=value;};
  const hide=(el,flag=true)=>{if(el.hidden!==flag)el.hidden=flag;};
  function buildDecor(images){
    const css=document.documentElement.style;
    const library={};
    function sprite(key,atlas,r,scale=1){
      const [x,y,w,h]=r;
      const c=canvas2d(Math.round(w*scale),Math.round(h*scale));
      c.drawImage(images[atlas+'.png'],x,y,w,h,0,0,c.canvas.width,c.canvas.height);
      library[key]='url('+c.canvas.toDataURL()+')';
      if(['button','lit','pressed','active','off','royal','leaf','sun'].includes(key))css.setProperty('--'+key,library[key]);
    }
    const icons='left right jump down wand bubble ice water luck path sound silent full pause reset star'.split(' ');
    icons.forEach((name,i)=>sprite(name,'charms',[Math.floor(i%4*313.5)+1,Math.floor(i/4)*313.5+1,311,311],.49));
    ['jewel','lamp','map','undo','hint','spark'].forEach((name,i)=>sprite(name,'badges',[512*(i%3)+4,512*Math.floor(i/3)+2,504,508],.29));
    ['button','lit','pressed','active','off'].forEach((name,i)=>sprite(name,'buttons',[i*307+1,137,305,311],.75));
    G.route?.decor?.(sprite,(key,canvas)=>{library[key]='url('+canvas.toDataURL()+')';},images);
    ['royal','leaf','sun'].forEach((name,i)=>sprite(name,'frieze',[5,126+i*280,1526,224],.79));
    sprite('heart','visitors',[556,497,466,521],.35);
    sprite('plume','thunderplume',[0,0,625,625],.24);
    for(const key of G.visitTeam){
      const g=canvas2d(180,180);
      if(key==='luck'){
        const back=g.createLinearGradient(0,0,0,180);
        back.addColorStop(0,'#aeffd0');back.addColorStop(1,'#137656');
        g.fillStyle=back;g.fillRect(0,0,180,180);
        drawLucky(g,images['lucky-rig.png'],-83,116,481,1,.1,0,true);
      }else makeActors(g,images).portrait(key,90,90,90);
      library['pick-'+key]='url('+g.canvas.toDataURL()+')';
    }
    function icon(el,name){
      if(el.dataset.art!==name)el.dataset.art=name;
      if(el.dataset.drawn===name)return;
      el.style.backgroundImage=library[name]||'none';
      el.dataset.drawn=name;
    }
    for(const el of document.querySelectorAll('[data-art]'))icon(el,el.dataset.art);
    return icon;
  }
  function instrument(w,score,images,art,icon,select){
    const {s}=w,caption=$('caption'),hintbar=$('hintbar');
    const face=G.portrait($('speaker').getContext('2d'),images,art);
    const team=$('teams'),keys={},paper=[];
    let lastKey=null,lastHint='',next='',area='',coarse=false,arrows=false,pad=false,prev=-1;
    team.replaceChildren();
    if(s.visit||G.route)for(const [i,k] of G.visitTeam.entries()){
      if(!s.team.includes(k)&&!(G.route&&!s.visit&&k==='ice'))continue;
      const b=keys[k]=document.createElement('button');
      const tag=G.names[k];
      b.title=tag+' ('+(i+1)+'). Right-click to set as quick swap.';
      b.innerHTML='<i class="paint"></i><kbd></kbd>';
      icon(b.firstChild,'pick-'+k);
      b.onclick=()=>select(k);b.oncontextmenu=e=>{e.preventDefault();select(k,true);};
      team.append(b);
    }
    hide(team,!s.visit);hide($('heart'),!s.visit);hide($('hearts'),!s.visit);
    hide(control('swap'),!s.visit||s.team.length<2);
    function input(mode){
      const held=pad;
      if(mode!=='pointer')pad=mode==='pad';
      if(mode==='touch')coarse=true;
      else if(mode!=='pointer'){
        coarse=false;
        if(mode==='arrows'||mode==='letter')arrows=mode==='arrows';
      }
      document.body.classList.toggle('touch',coarse);
      if($('play').dataset.input!==(coarse?'touch':'keys')){
        $('play').dataset.input=coarse?'touch':'keys';
        $('play').setAttribute('aria-label',coarse?
          (G.route?G.route.title||'Snowbell Peak':'The Hanging Gardens')+'. Tap ground to run, tap higher to jump, or tap a target to cast.':
          (G.route?G.route.title||'Snowbell Peak':'The Hanging Gardens')+'. Run with arrows or A and D, jump with Up or W, use the wand with Space.');
      }
      // Keep the two movement arrows under one thumb and Jump beside the wand.
      if(coarse&&control('jump').parentElement!==$('actions')){
        $('moves').append(control('swap'));
        control('cast').before(control('jump'));
      }
      for(const [k,v] of Object.entries(arrows?{left:'←',right:'→',jump:'↑'}:{left:'A',right:'D',jump:'W'})){
        put(control(k).lastChild,v);
      }
      // A controller has its own letters on every button.
      if(pad||held){
        next='';document.body.classList.toggle('pad',pad);
        const names=pad?G.padKeys:{power:'E',cast:'Space',swap:'Q',undo:'Z',reset:'R',hint:'H'};
        for(const b of document.querySelectorAll('[data-key]>kbd')){
          const name=names[b.parentElement.dataset.key];if(!name)continue;
          put(b,name);if(pad)b.dataset.pad=name;else delete b.dataset.pad;
        }
      }
    }
    input(document.body.classList.contains('pad')?'pad':matchMedia('(pointer:coarse)').matches?'touch':'letter');
    function hud(){
      const label=w.place();
      if(area!==label){area=label;put($('area'),area);}
      put($('stars'),s.count+' / '+w.stars.length);put($('gems'),s.jewels+' / '+w.gems.length);
      if(s.visit)put($('hearts'),s.found+' / 3');
      // A chapter can lend the same button to another friend.
      const own=G.route?.power?.(w);
      hide(control('power'),own!==undefined?!own:!s.pip||s.kind==='ice'||s.kind==='water'&&!w.bySpring()&&!w.held.has('power'));
      const now=s.kind+':'+s.partner+(own?':'+own.icon:'');
      if(next!==now){
        next=now;
        control('power').setAttribute('aria-label',s.kind==='water'?'Rise on water':s.kind==='luck'?'Cloud jump':'Bounce or hold to float');
        icon(control('power').firstChild,s.kind==='star'?'bubble':s.kind);
        if(own){icon(control('power').firstChild,own.icon);control('power').setAttribute('aria-label',own.label);}
        dragonWands.update(control('cast'),images,{type:s.kind,friend:s.pip,wandKind:s.kind});
        hide(team,s.team.length<2);hide(control('swap'),s.team.length<2);
        if(s.partner){
          icon(control('swap').firstChild,'pick-'+s.partner);
          control('swap').setAttribute('aria-label','Swap to '+G.names[s.partner]);
          for(const [i,key] of G.visitTeam.entries()){
            const b=keys[key];
            if(!b)continue;
            const pick=key===s.kind,partner=key===s.partner;
            b.classList.toggle('active',pick);
            b.classList.toggle('partner',partner);
            b.setAttribute('aria-label',G.names[key]+(pick?', active':partner?', quick swap':''));
            b.setAttribute('aria-pressed',String(pick));
            put(b.lastChild,partner?pad?'Y':'Q':i+1);
          }
        }
      }
      if(s.thunder>0){
        hide($('bonus'),false);
        put($('bonus'),'Thunderplume  •  '+Math.ceil(s.thunder));
      }else if(s.kind==='luck'&&s.chain>0){
        hide($('bonus'),false);
        put($('bonus'),'Cloud jump  '+s.chain+' / 5');
      }else hide($('bonus'));
      const msg=s.toast&&s.t<s.toast.expire?s.toast.msg:'';
      const clue=s.room&&msg;
      hide($('shout'),!msg||!!s.room);
      hide($('goal'),!!clue);
      hide($('puzzleClue'),!clue);
      if(msg)put($(clue?'puzzleClue':'shout'),msg);
    }
    function puzzles(){
      const p=s.room;
      hide($('task'),!p);hide($('puzzleTools'),!p);
      if(!p)return;
      if(p!==prev){
        prev=p;
        put($('goal'),p.b.goal);hide($('seeds'),!p.b.budget);
        const container=$('seeds');container.replaceChildren();
        paper.length=0;
        for(let i=0;i<p.b.budget;i++){
          const a=document.createElement('i');icon(a,'spark');paper.push(a);container.append(a);
        }
        container.append(document.createElement('b'));
      }
      paper.forEach((a,i)=>a.classList.toggle('used',i>=p.left));
      put($('seeds').lastChild,p.left===0?G.route?.spent?.(p)||'Try Undo':p.left+' spark'+(p.left===1?'':'s'));
      control('undo').disabled=control('reset').disabled=p.history.length===0&&!s.shot;
    }
    function story(dt){
      const line=score.now;
      hide(caption,!line);
      if(!line)return;
      if(lastKey!==line.id){
        lastKey=line.id;
        put($('who'),line.label);put($('spoken'),line.text);
        $('who').style.color=({Pebble:'#e9beff',Pip:'#ffaddc',Nightfeather:'#d5abff',Lucky:'#a5fcd4',
          Frost:'#b1e2ff',Splash:'#8cffe9'})[line.speaker]||'#ffdf84';
      }
      face(line,s.t,dt);
    }
    const measure=()=>{
      if(!caption.hidden)$('game').style.setProperty('--bar-y',Math.round(innerHeight-caption.getBoundingClientRect().top+7)+'px');
    };
    const resize=new ResizeObserver(measure);resize.observe(caption);
    function cue(){
      const {x,y,room:p,kind}=s;
      const button=k=>{
        if(pad)return '<kbd data-pad="'+G.padKeys[k]+'">'+G.padKeys[k]+'</kbd>';
        const name=({jump:arrows?'↑':'W',left:arrows?'←':'A',right:arrows?'→':'D',power:'E',cast:'Space',swap:'Q',hint:'H'})[k];
        const touch=({jump:'Jump',left:'←',right:'→',power:kind==='luck'?'Cloud':kind==='water'?'Rise':'Bubble',cast:'Wand',swap:'Swap',hint:'Hint'})[k];
        return coarse?'<em>'+touch+'</em>':'<kbd>'+name+'</kbd>';
      };
      const step=(k,verb,done=false)=>'<span class="step'+(done?' done':'')+'">'+button(k)+
        (k==='jump'&&coarse?verb.slice(4):' '+verb)+'</span>';
      // Clicking is no use from the sofa.
      step.pad=pad;step.or=(text,stick)=>pad?stick?'<em>Right stick</em> '+stick:'':'<em>or</em> '+text;
      if(G.route){const tip=G.route.cue(w,step,coarse,!!score.now);if(tip!==null)return tip;}
      if(p){
        if(!p.left||score.now)return '';
        if(coarse)return p.id===0?'Tap a lantern to change its neighbors':p.id===1?'Tap a mirror pair to turn it':'Tap a lantern or a mirror pair';
        return step('cast',p.id===0?'spark nearest':p.id===1?'turn nearest':'cast here')+'<em>or</em> click '+(p.id===1?'a mirror pair':p.id===2?'a lamp or mirror':'a lantern');
      }
      if(s.visit){
        if(x<920&&s.partner)return step('swap',G.names[s.partner])+(coarse?'Tap two faces to pair':'Click two faces to pair');
        if(kind==='water'&&w.bySpring()&&(x<15312||x>15543)){
          const dir=x<15312?'right':'left';
          return step('power','Lift the pond')+step(dir,'Steer',w.held.has(dir));
        }
        for(const q of G.doors)if(Math.abs(x-q.x)<376&&Math.abs(y-q.y)<248&&s.open[q.key]==null&&s.team.includes(q.kind)){
          if(q.key==='tide'&&kind==='water'&&w.bySpring())return step('power','Lift the pond');
          const target=w.aim();
          if(target?.type==='foe')return '';
          if(kind!==q.kind||target?.item?.key!==q.key)return q.hint;
          return step('cast',q.key==='wind'?'Turn the pinwheel':q.key==='falls'?'Freeze the falls':'Lift the pond');
        }
        if(s.thunder>0)return step('right','Race the wind!');
        if(kind==='luck'&&s.chain>0&&!score.now)return step('jump','Jump as your boots touch down');
        return '';
      }
      if(s.complete)return '';
      if(x<565&&!s.boots)return coarse?'<span>Tap ground to <em>run</em></span> · <span>Tap higher to <em>jump</em></span>':step('right','Run')+step('jump','Jump');
      if(x<1284&&s.open.bud==null&&w.aim()?.item?.key==='bud')return step('cast','Wake the bud');
      if(x<1952&&y>533)return step('right','Run')+step('jump','Jump');
      if(x>2340&&x<3230&&!w.foes[0].gone&&w.aim()?.item===w.foes[0])return step('cast','Shoo the bat');
      if(x>8250&&x<9250&&s.boots&&!s.pip)return step('jump','Jump')+'<em>then</em>'+step('jump','Jump again');
      if(s.pip&&x>19200&&x<20675&&y>284)return step('power','Bounce up');
      if(s.pip&&x>20675&&x<22230&&y> -190)return step('power','Hold to float',w.held.has('power'))+step('right','Steer',w.held.has('right'));
      if(x>22223&&x<22766&&s.thunder<=0)return step('right','Grab the feather');
      if(s.thunder>0)return step('right','Race the wind!');
      return '';
    }
    function draw(dt){
      hud();puzzles();story(dt);G.route?.hud?.(w);
      const message=cue();
      if(message!==lastHint){lastHint=message;hintbar.innerHTML=message;}
      hide(hintbar,!message);
    }
    return {input,draw,measure,dispose:()=>resize.disconnect()};
  }
  Object.assign(G,{buildDecor,instrument});
})(globalThis.Garden||={});
