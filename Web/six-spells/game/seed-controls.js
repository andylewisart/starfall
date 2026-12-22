function makeFerryUI({$,root,world,settings,art,sound,portraits,roster,route,clear}){
  const {puzzle,s,layout:L}=world;
  const ui=puzzle.ui||{},atlas=art[ui.atlas||'sunseed.png'];
  function cut(sx,sy,sw,sh,sheet=atlas){
    const tile=document.createElement('canvas');tile.width=140;tile.height=Math.round(140*sh/sw);
    const ctx=tile.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(sheet,sx,sy,sw,sh,0,0,140,tile.height);tile.setAttribute('aria-hidden','true');return tile;
  }
  function tool(id,name,key,icon){
    const b=document.createElement('button'),kbd=document.createElement('kbd'),label=document.createElement('span');
    b.className='round';b.id=id;b.type='button';b.setAttribute('aria-keyshortcuts',key);
    b.setAttribute('aria-label',name);b.title=name+' ('+key+')';
    label.textContent=name;kbd.textContent=key;b.append(icon,kbd,label);return b;
  }
  const glyph=$('retry').firstElementChild.cloneNode(true);
  glyph.querySelector('path').setAttribute('d','M24 11 9 24l15 13M41 11 26 24l15 13');
  const rewind=tool('rewind','Rewind','Z',glyph);
  const reset=tool('retry','Reset','R',$('retry').firstElementChild);
  $('retry').replaceWith(rewind,reset);
  const flower=()=>cut(11,8,757,438,art['lotus.png']);
  const help=tool('hint','Hint','H',ui.hint?cut(...ui.hint):flower());
  $('swap').before(help);
  const lookButton=tool('scout','Look ahead','M',cut(...(ui.look||[110,674,530,287])));
  lookButton.className='';lookButton.setAttribute('aria-pressed','false');
  root.querySelector('.line').append(lookButton);
  const caption=$('view');
  const shortcuts=root.querySelector('.hotkeys');
  const aim=ui.aim||'Take the sunseed to the purple flower across the river.';
  root.classList.add('creating','sunseed');
  caption.setAttribute('aria-label',aim);
  $('guide').setAttribute('aria-label','Goal and selected spell');
  $('fieldGuide').hidden=false;
  for(const id of ['power','guided','routes'])$(id).hidden=true;
  $('roster').hidden=false;
  for(const b of roster){
    const count=document.createElement('strong');count.className='castCount';
    count.setAttribute('aria-hidden','true');b.append(count);
  }
  root.querySelector('.line i').replaceWith(cut(...(ui.icon||[190,9,334,441])));
  root.querySelector('#finish .seal i').replaceWith(ui.icon?cut(...ui.icon):flower());
  root.querySelector('.pairing').hidden=true;
  $('objective').textContent=aim+' Each dragon can cast once. Swaps and ordinary jumps are free. Missing a jump keeps your progress. Rewind puts everything back just before your last spell.';
  const keyboardHelp='Pick a portrait or press 1–6. Tap a target, use the wand button, or press Space or E on solid ground. A and D or the arrows move. W or ↑ jumps. Q swaps your last two dragons. H gives a hint. Z rewinds one cast. R resets the whole puzzle.';
  const touchHelp='Tap the ground to run or a nearby ledge to jump there. Tap the sky to jump right away. You can also hold an arrow and tap Jump. Pick a dragon and tap a target or Cast on solid ground. Swap switches between your last two dragons. Rewind undoes one spell.';
  shortcuts.textContent=keyboardHelp;
  let showTapHint=true;
  $('won').textContent=ui.won||'The sun lotus blooms!';
  $('result').textContent=ui.result||'Six dragons, one tiny seed.';
  $('again').textContent='Play again';$('trade').textContent='Rewind';
  $('reset').textContent='Reset puzzle';
  let hintKey='',hintDepth=0,signature='',time=0;
  // The preview pans the live camera, never the player. It spends no
  // charges, advances no spells and keeps the rewind history untouched.
  function stopScout(){
    if(settings.scout==null)return false;
    settings.scout=null;settings.aim=null;clear();
    return true;
  }
  function scout(){
    if(stopScout()||s.done||s.miss)return;
    clear();settings.aim=null;time=0;settings.scout=0;
    caption.focus({preventScroll:true});
  }
  function look(dt){
    if(settings.scout==null)return false;
    time+=dt;
    const duration=Math.min(2.35,Math.max(.72,(s.x>L.east?1850:2480-s.x)/855));
    const u=Math.max(0,Math.min(1,time/duration,(duration*2+2.5-time)/duration));
    settings.scout=(s.x>L.east?-1:1)*u*u*(3-2*u);
    if(time>=duration*2+2.5)stopScout();
    return true;
  }
  lookButton.onclick=scout;
  function undo(){
    stopScout();sound.start();clear();settings.aim=null;puzzle.rewind();
    hintKey='';caption.focus({preventScroll:true});
  }
  function hint(){
    if(s.done)return;
    stopScout();sound.start();
    const tips=puzzle.hint();
    if(hintKey!==tips[0])hintDepth=0;
    hintKey=tips[0];s.note=tips[hintDepth];s.until=s.t+6.6;
    hintDepth=(hintDepth+1)%tips.length;
    caption.focus({preventScroll:true});
  }
  help.onclick=hint;rewind.onclick=$('trade').onclick=undo;
  reset.onclick=$('again').onclick=()=>{stopScout();hintKey='';route('free');caption.focus({preventScroll:true})};
  $('reset').onclick=()=>{reset.onclick();$('options').close()};
  const message={
    rooted:aim,
    afloat:'The seed is floating. How will it reach the boat?',
    rolling:'The seed is rolling toward the ferry!',
    aboard:'The sunseed is on deck. Take it to the purple flower.',
    held:'The seed follows you. Bring it to the purple flower.',
    adrift:'The seed fell in. Rewind to try a different cast.'
  };
  function update(touch,arrows,point){
    const {cargo}=puzzle,mode=cargo.mode,active=s.kind,partner=s.partner;
    if(showTapHint&&(s.t>6||s.vx||s.vy||cargo.pending||settings.scout!=null))showTapHint=false;
    const tip=touch&&showTapHint&&settings.guide&&!puzzle.run?'Tap ground to run  ·  Tap higher to jump':'';
    const note=s.until>s.t?s.note:tip,showEnd=s.done&&s.t-s.finish>=(ui.delay||2.25);
    const viable=ui.viable?ui.viable():mode==='held'&&world.field.patches.some(p=>p.type==='light'&&p.x===puzzle.far);
    const scouting=settings.scout!=null,back=s.x>L.east;
    const coaching=ui.coach?ui.coach():message[mode]||'';
    const verb=ui.verb?.(active,point)||puzzle.verbs[active];
    const walk=s.floor==='east';
    const tag=[mode,active,partner,s.team.map(id=>+!!cargo.spent[id]).join(''),viable,touch,arrows,note,showEnd,settings.guide,scouting,back,coaching,verb,walk].join('/');
    if(tag===signature)return;
    signature=tag;
    if(!puzzle.run){
      const instructions=touch?touchHelp:keyboardHelp;
      if(shortcuts.textContent!==instructions)shortcuts.textContent=instructions;
      if(touch&&$('jump').parentElement===$('left').parentElement){
        root.classList.add('tap-play');
        $('right').after(help);
        $('cast').before($('jump'));
        const label=document.createElement('span');
        label.textContent='Jump';$('jump').append(label);
      }
    }
    const {left,casts,last}=puzzle.status();
    const view=scouting?'Go back':back?'Look back':'Look ahead';
    lookButton.querySelector('span').textContent=view;
    lookButton.title=view+' (M)';
    lookButton.setAttribute('aria-pressed',String(scouting));lookButton.setAttribute('aria-label',view);
    lookButton.disabled=s.done;
    rewind.disabled=!last;
    rewind.title=last?'Rewind '+L.names[last]+'’s cast (Z)':'Cast a spell to rewind it';
    rewind.setAttribute('aria-label',last?'Rewind '+L.names[last]+'’s cast':'Rewind');
    help.disabled=s.done;
    $('score').textContent=(6-casts)+' left';$('goal').textContent=s.done?(ui.end||'In bloom'):'One cast each';
    for(const b of roster){
      const id=b.dataset.dragon;
      b.setAttribute('aria-pressed',String(id===active));b.toggleAttribute('data-next',id===partner);
      b.toggleAttribute('data-spent',!left[id]);
      b.querySelector('.castCount').textContent=left[id];
      b.setAttribute('aria-description',(left[id]?'One cast. ':'No casts left. ')+puzzle.talents[id]);
      root.querySelector('[data-pick="'+id+'"]').toggleAttribute('data-spent',!left[id]);
    }
    for(const [id,k] of [['left','A'],['right','D'],['jump','W']])$(id).querySelector('kbd').textContent=arrows?({left:'←',right:'→',jump:'↑'})[id]:k;
    const icon=$('swap').querySelector('canvas').getContext('2d');
    icon.clearRect(0,0,104,104);icon.drawImage(portraits[partner],0,0,104,104);
    $('swap').querySelector('span').textContent=touch?'Swap':'To '+L.names[partner];
    $('swap').setAttribute('aria-label','Swap to '+L.names[partner]);
    dragonWands.update($('cast'),art,{wandKind:active});
    $('cast').toggleAttribute('data-spent',!left[active]);
    $('cast').querySelector('span').textContent=left[active]?'Cast':'Used';
    $('cast').setAttribute('aria-label',L.names[active]+(left[active]?' cast':' has no casts left'));
    $('guide').hidden=!settings.guide&&!scouting||s.done;
    const label=document.createElement('div'),cap=document.createElement('kbd');
    label.className='step active';cap.textContent=touch?'Cast':'Space';
    if(scouting){cap.textContent=touch?'Tap':'M';label.append(cap,'Back to Lorelei')}
    else if(left[active])label.append(cap,L.names[active]+' · '+verb);
    else if(casts===6&&viable){
      cap.textContent=walk?(touch||arrows?'→':'D'):(touch?'Jump':arrows?'↑':'W');
      label.append(cap,(walk?'Walk right':'Jump')+' · No spells needed');
    }else if(casts===6)label.append('No spells left. Rewind to try another way.');
    else label.append(L.names[active]+' has cast. '+(casts===5?'One spell left.':(6-casts)+' spells left.'));
    $('steps').replaceChildren(label);
    $('coaching').textContent=scouting?'The puzzle is paused while you look around.':coaching;
    $('notice').hidden=!note||s.done||scouting;$('notice').textContent=note;
    $('finish').hidden=!showEnd;
    if(showEnd)clear();
  }
  return {update,undo,hint,scout,stopScout,look,reset:reset.onclick};
}
