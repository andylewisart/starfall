// An optional read-along for children who run ahead of the conversation.
// Pages follow discoveries. Nothing here starts a timer in the game world.
(function(G){
  'use strict';
  const pages=(G.route?.pages||[
    ['firstcall','A voice in a bubble','Lorelei hears a voice in a soap bubble. Far above her is a bell.','plea hear'],
    ['fourfeet','Only four feet','A seedling lifts off the ground the moment Pebble raises a paw.','halt lift who keeper'],
    ['command','The king’s order','Nightfeather swoops over the nursery while Pebble protects the seedlings.','hold wrong roots'],
    ['rootlet','One brave root','A golden root curls around Pebble’s toe under an open lantern.','vine toe go'],
    ['sunladder','The golden staircase','Two mirrors carry a sunbeam to a flower above the waterfall.','little shade glass sky'],
    ['pieflight','A very high pie','Three birds sail above Pebble on a floating pie.','pie pie2 pie3'],
    ['clearsky','The Sky Bell','Four golden lanterns float around the bell as Lorelei and Pebble guide sunlight into it.','last threat proof turn team'],
    ['farewell','Room for one more','Pip and Pebble help an acorn drift away in a bubble.','free sorry sorry2 kiss invite'],
    ['northern','The first snowflake','Pip and Lorelei catch a snowflake drifting down from the white peak.','cold north answer']
  ]).map(([art,name,alt,words])=>({art,name,alt,lines:words.split(' ')}));
  function pageCount(w){
    if(G.route?.pageCount)return G.route.pageCount(w);
    const {s,puzzles:p}=w;
    if(s.complete)return pages.length;
    if(s.pip)return 8;
    if(s.saw.final)return 7;
    if(s.saw.birds)return 6;
    if(p[1].done)return 5;
    if(p[0].done)return 4;
    if(s.saw.warning)return 3;
    if(s.saw.meeting)return 2;
    return 1;
  }
  function createBook(media,plate){
    const voice=new Audio();
    voice.volume=.88;
    const el=id=>document.getElementById(id);
    const verse=el('bookLines'),frame=el('bookArt'),button=el('listen');
    let page=0,limit=1,current=0,playing=false,held=false,serial=0,timer,leave;
    function muted(value){
      voice.muted=value;
      el('bookSound').textContent=value?'Sound off':'Sound on';
      el('bookSound').setAttribute('aria-pressed',String(!value));
      if(!playing&&!held)button.textContent=value?'Read along':'Read aloud';
    }
    function stop(){
      clearTimeout(timer);serial++;playing=false;held=false;
      voice.pause();voice.onended=null;
      button.textContent=voice.muted?'Read along':'Read aloud';
      button.setAttribute('aria-pressed','false');
    }
    function pause(){
      stop();held=true;
      button.textContent='Resume';
      light();
    }
    function light(){
      for(const [i,row] of Array.from(verse.children).entries()){
        row.classList.toggle('saying',playing&&i===current);
      }
      if(playing&&verse.children[current]){
        const row=verse.children[current];
        if(row.offsetTop<verse.scrollTop)verse.scrollTop=row.offsetTop;
        if(row.offsetTop+row.offsetHeight>verse.scrollTop+verse.clientHeight)
          verse.scrollTop=row.offsetTop+row.offsetHeight-verse.clientHeight;
      }
    }
    function show(){
      const p=pages[page];
      el('bookTitle').textContent=p.name;
      el('folio').textContent='Page '+(page+1)+' of '+limit;
      frame.src=plate(p.art);frame.alt=p.alt;
      G.route?.bookMovie?.(p,()=>{stop();current=0;light();return voice.muted;});
      verse.replaceChildren();verse.scrollTop=0;
      el('bookPrev').disabled=!page;
      el('bookNext').disabled=page+1===limit;
      for(const [i,k] of p.lines.entries()){
        const {speaker,face,text}=GardenLines[k];
        const row=document.createElement('button'),who=document.createElement('strong');
        who.textContent=face==='bubble'?'A bubble':speaker==='Nightfeather'?'King Nightfeather':speaker;
        row.append(who,' “'+text+'”');
        row.onclick=()=>{current=i;read();};
        verse.append(row);
      }
      light();
    }
    function read(resuming=false){
      stop();
      playing=true;
      button.textContent='Pause';
      button.setAttribute('aria-pressed','true');
      light();
      const id=serial;
      if(!resuming)voice.src=media.speech[pages[page].lines[current]];
      voice.onended=()=>{
        if(id!==serial)return;
        const last=current+1===pages[page].lines.length;
        timer=setTimeout(()=>{
          if(id!==serial)return;
          if(!last){current++;read();}
          else if(page+1<limit){page++;current=0;show();read();}
          else{stop();current=0;light();}
        },last?880:260);
      };
      if(resuming&&voice.ended)voice.onended();
      else voice.play().catch(()=>{if(id===serial){stop();light();}});
    }
    function turn(delta){
      if(page+delta<0||page+delta>=limit)return;
      const aloud=playing;
      stop();page+=delta;current=0;show();
      if(aloud)read();
    }
    function open(w,onClose){
      stop();
      limit=pageCount(w);
      page=0;current=0;leave=onClose;show();
      button.focus({preventScroll:true});
    }
    function close(){
      stop();const done=leave;leave=null;done?.();
    }
    button.onclick=()=>playing?pause():read(held);
    el('bookPrev').onclick=()=>turn(-1);
    el('bookNext').onclick=()=>turn(1);
    el('bookClose').onclick=close;
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
    return {open,turn,close,muted};
  }
  Object.assign(G,{pages,pageCount,createBook});
})(globalThis.Garden ||= {});
