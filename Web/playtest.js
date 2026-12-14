// Loaded exclusively by the loopback playtest server. Read the current run
// on every sample because Play again replaces the entire simulation.
function startPlaytest(level, read) {
  const button = document.createElement('button');
  button.id = 'markSpot';
  button.type = 'button';
  button.title = 'Local playtest · Mark this spot for feedback (P)';
  button.setAttribute('aria-keyshortcuts', 'P');
  button.style.cssText = 'min-height:2.45em;font-size:max(11px,1.12cqw);margin:.25em 0 0;color:#9dffed;gap:.45em;padding:0 .65em';
  document.getElementById('place').append(button);
  const label = () => '● Local · Mark spot' + (read().mode === 'touch' ? '' : ' (P)');
  button.textContent = label();
  const text = id => document.getElementById(id)?.textContent.trim();
  function sample() {
    const {s, paused, story, mode, atlas} = read();
    if(s.hollow)return {
      level,area:'Star Hollow',dragon:null,x:Math.round(s.hollow.x),y:Math.round(s.hollow.y),
      motion:s.hollow.ground?'on ledge':'jumping',view:paused?'paused':'playing',
      objective:'Collect bonus stars or return to the ledge.',progress:s.bonus+' bonus stars',controls:mode
    };
    const p = s.ground;
    const dragon = level === 1 ? (s.cleared ? 'Pip' : null) :
      ({star:'Pip', bubble:'Pip', ice:'Frost', water:'Splash', luck:'Lucky'})[s.type];
    const lesson = document.getElementById('steps');
    return {
      level, area:s.room.name, dragon, x:Math.round(s.x), y:Math.round(s.y),
      ledge:p ? {kind:p.kind, left:p.x, right:p.x+p.w, top:p.y} : null,
      motion:s.fall?'retry':s.riding?'surfing':s.deep?'swimming':s.skating?'skating':
        s.float>.1?'floating':p?(Math.abs(s.vx)>10?'moving':'standing'):s.vy<0?'rising':'descending',
      view:atlas.active?'map':paused?'paused':story.active?'dialogue':'playing',
      objective:s.objective || s.room.goal, hint:lesson && !lesson.hidden ? text('lesson') : text('clue'),
      progress:text('counters'), controls:mode
    };
  }
  let busy = false, restore;
  async function report(mark = false) {
    if (!mark && (busy || document.hidden || !document.hasFocus())) return;
    busy = true;
    try {
      const response = await fetch(mark ? '/spot/mark' : '/spot/live', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(sample()), signal:AbortSignal.timeout(2500)
      });
      if (!response.ok) throw Error('offline');
      if (mark) {
        clearTimeout(restore);
        button.dataset.state='marked';
        button.textContent = '✓ Spot marked';
        restore = setTimeout(() => { restore = null; button.dataset.state=''; button.textContent = label(); }, 1800);
      } else if (!restore) {button.dataset.state='';button.textContent = label();}
    } catch {
      clearTimeout(restore);
      restore = null;
      button.dataset.state='offline';
      button.textContent = 'Local link offline';
    } finally { busy = false; }
  }
  button.onclick = () => { button.blur(); report(true); };
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyP' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) report(true);
  });
  window.addEventListener('focus', () => report());
  setInterval(() => report(), 500);
  report();
}
