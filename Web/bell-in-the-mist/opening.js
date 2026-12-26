// The film and the level tell one story. Each scene holds the world still,
// plays with its own finished sound mix, and hands the controls straight back.
(function(G){
  'use strict';
  const route=G.route,$=id=>document.getElementById(id);
  const scenes={
    intro:'The dying gardens',pebble:'Only four feet',
    letgo:'You can let go now',bell:'The voice in the bell',owl:'The last bubble'
  };
  const order=Object.keys(scenes);
  const pages=route.pages=[
    ['river','A voice in a bubble','A soap bubble drifts down to Lorelei beside the dry river.','hello hear','intro'],
    ['breaking','Nothing to grab','Lorelei clings to a stone slab as it floats up from the broken bridge.','twig small grab'],
    ['fourfeet','Only four feet','Pebble holds four drifting garden beds, one under each paw.','vow toe sky','pebble'],
    ['letgo','You can let go now','Lorelei hugs Pebble above a bridge of glowing roots.','proof come','letgo'],
    ['road','Dry roots break','Lorelei and Pebble run along a dry root above the clouds.','sit'],
    ['king','He counts the islands','King Nightfeather crosses the evening sky.','watch count'],
    ['trees','The balance trees','Pebble sits on one stone so its partner can rise.','dry'],
    ['stair','A stair out of stones','Loose stones line up into a stair to the bell.','stair'],
    ['farewell','The voice in the bell','Pebble waves as Lorelei and Pip float away together.','float plume','bell'],
    ['snow','Toward the white peak','A bubble drifts over the clouds to a snowy mountain.','answer','owl']
  ];
  route.pageCount=({s,puzzles:p})=>s.complete?10:s.pip?9:p[1].done?8:s.x>17300?7:
    s.saw.king1?6:s.saw.road?5:p[0].done?4:s.open.garden!=null?3:s.saw.grab||s.x>5200?2:1;

  let film,cinema,skip,quiet,finish=null,opened=0,loaded='';
  // Captions sit in the chapter's own lettering, clear of the screen edge.
  const tint={Lorelei:'#ffdf84',Pip:'#ffaddc',Pebble:'#e9beff','King Nightfeather':'#d5abff'};
  function words(track){
    const box=$('filmWords'),cue=track?.activeCues?.[track.activeCues.length-1];
    box.replaceChildren();if(!cue)return;
    const [,who,said]=/^([^—\[]{2,24}) — ([\s\S]+)$/.exec(cue.text)||[,'',cue.text];
    if(who){const b=document.createElement('b');b.textContent=who;b.style.color=tint[who]||'#bfe6ff';box.append(b,' ');}
    const q=document.createElement(said.startsWith('[')?'i':'span');q.textContent=said;box.append(q);
  }
  function load(key){
    if(loaded===key)return;
    loaded=key;film.replaceChildren();film.src=contents.films[key];
    const cc=document.createElement('track');
    Object.assign(cc,{kind:'captions',srclang:'en',label:'English',src:contents.captions[key],default:true});
    film.append(cc);cc.track.mode='hidden';cc.track.oncuechange=()=>words(cc.track);words(null);
    film.preload='auto';film.load();
  }
  // Fetch the next scene while the player is still running toward it.
  const queue=key=>{const next=order[order.indexOf(key)+1];if(next)load(next);};
  function show(key,done,label){
    if(finish)finish(false);
    const restore=document.activeElement;
    load(key);
    cinema.setAttribute('aria-label',scenes[key]);
    skip.innerHTML=label+'<kbd data-pad="Start">Start</kbd>';cinema.hidden=false;cinema.classList.remove('out');
    $('welcome').inert=$('game').inert=$('nav').inert=true;
    opened=performance.now();skip.focus({preventScroll:true});
    film.currentTime=0;film.volume=key==='intro'?.85:.66;film.muted=quiet();
    let ended=false;
    const close=finish=(watched=true)=>{
      if(ended)return;
      ended=true;finish=null;$('filmWords').replaceChildren();film.onended=film.onerror=null;
      const at=film.currentTime;film.pause();
      $('welcome').inert=$('game').inert=$('nav').inert=false;
      cinema.classList.add('out');
      setTimeout(()=>{if(!finish)cinema.hidden=true;},420);
      done(at,watched);
      if($('game').hidden)restore?.focus?.({preventScroll:true});
      queue(key);
    };
    film.onended=()=>close();film.onerror=()=>close(false);
    // A browser may refuse sound without a tap. The captions carry it then.
    film.play().catch(()=>{
      if(ended)return;
      film.muted=true;film.play().catch(()=>close(false));
    });
  }
  route.film=(key,done)=>show(key,()=>done(),'Skip scene ›');
  route.hidden=flag=>{
    if(!finish)return;
    if(flag)film.pause();else film.play().catch(()=>{});
  };
  route.ready=(score,muted)=>{
    film=$('film');cinema=$('cinema');skip=$('skipFilm');quiet=muted;
    skip.onclick=()=>{if(performance.now()-opened>350)finish?.();};
    addEventListener('keydown',e=>{
      if(!finish)return;
      e.stopImmediatePropagation();
      // The key that was running a moment ago must not skip the scene.
      if(!['Escape','Enter','Space'].includes(e.code))return;
      e.preventDefault();
      if(!e.repeat&&performance.now()-opened>600)finish();
    },true);
    // She has heard the first call only if the film got that far.
    const intro=after=>{
      score.pause(true);
      show('intro',at=>{G.heard=at>116;after?after():score.pause(false);},'Skip intro ›');
    };
    route.intro=intro;
    const watch=$('watch');watch.disabled=false;watch.onclick=()=>intro(null);
    // A saved game skips the opening, so unlock the player on the same tap.
    $('start').addEventListener('click',()=>{if(!finish&&!loaded)load('pebble');},true);
  };

  route.bookMovie=(page,stopReading)=>{
    const button=$('scene'),theatre=$('theatre'),player=$('storyFilm');
    const key=pages.find(p=>p[0]===page.art)?.[4];
    button.hidden=!key;
    button.onclick=()=>{
      if(!key||theatre.open)return;
      player.muted=stopReading();$('sceneTitle').textContent=scenes[key];
      player.src=contents.films[key];
      const cc=document.createElement('track');
      Object.assign(cc,{kind:'captions',srclang:'en',label:'English',src:contents.captions[key],default:true});
      player.append(cc);cc.track.mode='showing';
      theatre.showModal();player.play().catch(()=>{});
    };
    theatre.onkeydown=e=>e.stopPropagation();
    theatre.onclose=()=>{
      player.pause();player.replaceChildren();player.removeAttribute('src');player.load();
      button.focus({preventScroll:true});
    };
    $('backToPage').onclick=()=>theatre.close();
  };
})(globalThis.Garden);
