// The game owns pause and movement. The dialog only resumes a game it paused.
window.makeDifficulty=({set,pause,resume})=>{
  const byId=id=>document.getElementById(id);
  const trigger=byId('difficultyButton'),map=byId('mapDifficulty');
  const title=byId('titleDifficulty');
  const panel=byId('difficultyPanel'),slider=byId('difficultyRange');
  const done=byId('difficultyDone'),description=byId('difficultyDescription');
  const choices=Array.from(panel.querySelectorAll('.difficultyStops button'));
  const messages=[
    'Nightfeather swoops slowly. You have more time to jump and send his spell back.',
    'Nightfeather swoops faster. Time your jump and send his spell back sooner.',
    'Nightfeather swoops fastest. Jump high and send his spell back right away!'
  ];
  const storageKey='windfall.difficulty';
  let mode='loading',fromPlay=false;

  function choose(value,save=true){
    const name=choices[value].textContent;
    slider.value=value;
    slider.style.setProperty('--fill',value*50+'%');
    slider.setAttribute('aria-valuetext',name);
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===value)));
    description.textContent=messages[value];
    trigger.querySelector('span').textContent=name;
    title.querySelector('span').textContent=name;
    for(const button of [trigger,map,title]){
      button.title='Difficulty · '+name+' (I)';
      button.setAttribute('aria-label','Difficulty, '+name);
    }
    set(value);
    if(save){
      // Local files and private browser sessions may disallow storage.
      try{localStorage.setItem(storageKey,String(value))}catch{}
    }
  }
  let saved=0;
  try{
    const raw=localStorage.getItem(storageKey);
    if(raw==='1'||raw==='2')saved=Number(raw);
  }catch{}
  choose(saved,false);

  function show(){
    if(panel.open||!['play','pause','title'].includes(mode))return;
    fromPlay=mode==='play';
    if(fromPlay)pause();
    done.textContent=fromPlay?'Resume':mode==='title'?'Done':'Back to map';
    panel.showModal();
    slider.focus({preventScroll:true});
  }
  function finish(){
    if(!panel.open)return;
    panel.close();
    if(fromPlay){
      // Return Space and the arrows to the game after a pointer selection.
      trigger.blur();
      resume();
    }else{
      (mode==='title'?title:map).focus({preventScroll:true});
    }
  }
  trigger.onclick=map.onclick=title.onclick=show;
  slider.oninput=()=>choose(slider.valueAsNumber);
  choices.forEach((button,i)=>button.onclick=()=>choose(i));
  done.onclick=finish;
  panel.oncancel=e=>{e.preventDefault();finish()};
  panel.onclick=e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish();
  };
  return {
    screen(name){
      mode=name;
      if(name!=='pause'&&panel.open)panel.close();
      trigger.hidden=name!=='play';
      map.hidden=name!=='pause';
    },
    owns(e){
      if(panel.open){
        if(e.key==='Escape'||(e.key==='Enter'&&e.target===slider)){
          e.preventDefault();
          finish();
        }
        return true;
      }
      if(mode!=='play'&&mode!=='pause')return false;
      if(e.code==='KeyI'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();
        if(!e.repeat)show();
        return true;
      }
      // Leave button activation to the browser and all keyup events to play.js.
      return (e.target===map||e.target===trigger)&&(e.code==='Space'||e.key==='Enter');
    }
  };
};
