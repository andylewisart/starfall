// The short film is optional, and never plays over a resumed checkpoint.
(function(G){
  'use strict';
  const chapter=G.route;
  const pages=[
    ['millset','The silent mill','An empty riverbed below a stationary wheel.','mill top'],
    ['millpage','A flake in the dust','A snowflake glows among the dry pebbles.','flake start link wheel'],
    ['echopage','An excellent echo','Pip hides in a hollow tree.','echo joke endjoke'],
    ['homepage','Two rivers','A fork in the stream above a small house.','home pipe path'],
    ['icepage','Don’t break the ice','Frost braces his paws against a cracking ice wall.','ice no crack promise route'],
    ['thawpage','Ten little toes?','Frost counts his toes in the spray.','clear letgo free fun toes'],
    ['farewell','A boat without a captain','On the far side of the summit a red sail drifts on the lake.','boat wave next']
  ].filter(([id])=>id==='farewell'||contents.art['page-'+id+'.png']);
  chapter.pages=pages;
  chapter.pageCount=({s,puzzles:p})=>{
    const index=s.complete||s.saw.boat?6:p[2].done?5:s.saw.ice?4:p[1].done?3:
      s.saw.echo?2:p[0].done?1:0;
    return pages.filter(x=>['millset','millpage','echopage','homepage','icepage','thawpage','farewell'].indexOf(x[0])<=index).length;
  };
  chapter.how=touch=>'<p>Follow the dry river up to Frost. Help Pip open the mill gates and keep the rabbits’ home safe.</p>'+
    (touch?'<p>Tap Pip’s bubble to bounce. Hold it to float. Tap a dragon to switch when Frost joins you.</p>':
    '<p>Tap <b>E</b> to bounce with Pip. Hold it to float. Once Frost joins, press <b>Q</b> to swap and <b>Space</b> to freeze water.</p>');
  chapter.more=w=>{
    const s=w.s;
    if(s.room)return s.room.b.goal;
    if(s.visit)return 'Find three hearts. The pinwheel, falls and dolphin spring each lead somewhere new.';
    if(s.complete)return 'The valley is safe. Take a bubble ride to hunt for missed treasures.';
    if(!w.puzzles[0].done)return 'Follow the dry river. Can you get water to the mill?';
    if(!w.puzzles[1].done)return 'Trace the pipes above the rabbits’ house.';
    if(!w.puzzles[2].done)return 'Reach Frost and find a safe way around the dam.';
    return s.open.stairs==null?'Take Frost to the waterfall.':'Skate the ridge to discover what lies beyond the peak.';
  };
  const $=id=>document.getElementById(id);
  // The two films are optional replays. Only load their media on a user
  // gesture, and keep the book open underneath on the same unlocked page.
  chapter.bookMovie=(page,stopReading)=>{
    const show=$('scene'),theatre=$('theatre'),film=$('storyFilm');
    const ice=page.art==='icepage';
    show.hidden=!(ice||page.art==='millset');
    show.onclick=()=>{
      if(show.hidden||theatre.open)return;
      film.muted=stopReading();
      $('sceneTitle').textContent=page.name;
      film.src=ice?contents.iceScene:contents.intro;
      if(ice){
        const cc=document.createElement('track');
        Object.assign(cc,{kind:'captions',srclang:'en',label:'English',src:contents.captions,default:true});
        film.append(cc);
        cc.track.mode='showing';
      }
      theatre.showModal();
      film.play().catch(()=>{}); // native controls remain usable
    };
    theatre.onkeydown=e=>e.stopPropagation();
    theatre.onclose=()=>{
      film.pause();film.replaceChildren();film.removeAttribute('src');film.load();
      show.focus({preventScroll:true});
    };
    $('backToPage').onclick=()=>theatre.close();
  };
  chapter.ready=(score,muted)=>{
    const film=$('film'),cinema=$('cinema'),skip=$('skipFilm'),watch=$('watch');
    let close;
    function show(advance){
      if(close)return;
      const restore=document.activeElement;
      score.pause(true);
      $('welcome').inert=$('nav').inert=true;
      cinema.hidden=false;skip.focus({preventScroll:true});
      close=()=>{
        if(!close)return;
        close=null;film.onended=film.onerror=null;film.pause();cinema.hidden=true;
        $('welcome').inert=$('nav').inert=false;
        if(advance)advance();
        else{score.pause(false);restore?.focus({preventScroll:true});}
      };
      film.muted=muted();
      if(!film.hasAttribute('src'))film.src=contents.intro;
      film.currentTime=0;
      const finish=close;
      film.onended=film.onerror=finish;
      film.play().catch(finish);
    }
    skip.onclick=()=>close?.();
    addEventListener('keydown',e=>{
      if(!close)return;
      e.stopImmediatePropagation();
      if(['Escape','Enter','Space'].includes(e.code)&&!e.repeat){e.preventDefault();close();}
    },true);
    watch.disabled=false;watch.onclick=()=>show(null);
    chapter.intro=show;
  };
})(globalThis.Garden);