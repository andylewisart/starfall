// Who is playing. Every player on this device has their own progress, settings and numbers, in all six chapters.
// Names are typed in by the players, stay in this browser and are never sent anywhere.
// The first player keeps the keys from before there were players, so nothing that was saved is lost.
(function(G){
'use strict';
const $=id=>document.getElementById(id);
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}},del=k=>{try{localStorage.removeItem(k);}catch{}};
// What only this tab has to know: it has asked who is playing, or the page is loading again for a reason.
const note=(k,v)=>{try{sessionStorage.setItem(k,v);}catch{}},take=k=>{try{const v=sessionStorage.getItem(k);sessionStorage.removeItem(k);return v;}catch{return null;}},asked=()=>{try{return !!sessionStorage.getItem('starfall-in');}catch{return true;}};
// The chapters: folder, name, how many wish seeds there are.
const CH=[['the-lantern-vale','The Lantern Vale',62],['snowbell-mountain','Snowbell Peak',61],['silvercurrent','Silvercurrent',113],['moon-gate','Moon Gate',109],['the-cupboard','The Cupboard',101],['the-great-wheel','The Great Wheel',139]];
const MAX=6,LIST='starfall-players',NOW='starfall-player',STATS='starfall-stats',LAST='starfall-last',SET='starfall-set',ROOT=G.home?'':'../',over=d=>!!d&&/^(done|free)$/.test(d.ph);
let list=get(LIST);if(!Array.isArray(list)||!list.length||!list.every(p=>p&&p.id>0))list=[{id:1,name:'',face:0}];
let id=+get(NOW)||1;if(!list.some(p=>p.id===id))id=list[0].id;
const key=(k,n=id)=>n===1?k:k+'-p'+n,me=()=>list.find(p=>p.id===id),name=p=>p.name||'Player '+p.id;

// ---- Numbers, kept over all adventures ---------------------------------------------------------------------------------------
const calm=s=>({done:0,seeds:0,t:0,hits:0,run:{t:0,hits:0},...s});
// d is what a chapter has just saved. Only what is new since the last time is added.
const add=(s,d)=>{const t=d.tally?.t||0,h=(d.tally?.hits||0)+(d.tally?.lost||0),r=s.run;s.t+=t>=r.t?t-r.t:t;s.hits+=h>=r.hits?h-r.hits:h;s.run={t,hits:h};s.seeds=Math.max(s.seeds,d.seeds?.length||0);return s;};
const numbers=n=>{const all=get(key(STATS,n))||{};return CH.map((c,i)=>{const s=calm(all[i+1]),d=get(key('starfall-ch'+(i+1),n));if(d&&d.ph){add(s,d);if(over(d))s.done=s.done||1;s.on=!over(d);}return s;});};
const keep=(n,d,end)=>{const all=get(key(STATS))||{},s=add(calm(all[n]),d);if(end)s.done++;all[n]=s;set(key(STATS),all);set(key(LAST),end&&n<6?n+1:n);};
// Where this player goes on: in the chapter of last time, and after its end in the next one.
const where=()=>{const S=numbers(id),sv=n=>get(key('starfall-ch'+n)),last=+get(key(LAST))||0,on=n=>{const d=sv(n);return d&&d.ph&&!over(d);};
  if(last&&on(last))return {n:last,on:true};const half=[6,5,4,3,2,1].find(on);if(!last&&half)return {n:half,on:true};
  const next=S.findIndex(q=>!q.done)+1;if(!S.some(q=>q.done||q.on))return {n:1,fresh:true};if(half&&half<=(next||7))return {n:half,on:true};return next?{n:next}:{n:last||6,all:true};};
// A new adventure: what was played so far still counts, then the page starts from nothing, so that no switch stays as the last player left it.
const fresh=(n,save)=>{const d=get(save);if(d&&d.ph)ask('Start from the beginning?',over(d)?'The story of this chapter starts over. Your wish seeds and your time stay in your list.':'You are in the middle of this chapter. It would start over from its first picture.','No, keep it','Yes, start over',()=>wipe(n,save));else wipe(n,save);};
const wipe=(n,save)=>{const d=get(save);if(d&&d.ph){keep(n,d,false);}const all=get(key(STATS))||{};if(all[n]){if(over(d))all[n].done=all[n].done||1;all[n].run={t:0,hits:0};set(key(STATS),all);}del(save);note('starfall-go','new');location.reload();};

// ---- The pages: who is playing, a new player, and how far everybody is ------------------------------------------------------
const css=`#players,#newplayer,#numbers,#ask,#filmrest{place-items:center;background:#0d0a16e0}#players>div,#newplayer>div,#numbers>div,#ask>div,#filmrest>div{width:min(430px,92vw);box-sizing:border-box;padding:22px 24px;border-radius:22px;background:#171126f2;box-shadow:0 0 0 1px #ffcf7a50,0 18px 60px #000a;max-height:94vh;overflow:auto}
#players h2,#newplayer h2,#numbers h2,#ask h2,#filmrest h2{overflow-wrap:anywhere;margin:0 0 12px;font:600 25px/1.2 Georgia,serif;color:#ffe3ae;text-align:center}
.sheet button[data-who]{display:flex;justify-content:space-between;align-items:center;padding-right:6px}.sheet button[data-who] b{margin-left:auto;padding:0 10px 0 16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sheet button[data-who] .pf{width:36px;height:36px}@media (max-height:480px){.sheet button[data-who] .pf{width:30px;height:30px}}
.sheet button.pl{display:flex;align-items:center;gap:14px;text-align:left;padding:0 18px 0 6px;min-height:56px;line-height:1.2}.pl span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl small{font-weight:500;opacity:.8}
.pf{flex:none;width:44px;height:44px;border-radius:50%;background-repeat:no-repeat;box-shadow:0 0 0 2px #ffffff66}
.sheet button.ch{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;line-height:1.2;font-size:15.5px}.ch span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ch b{white-space:nowrap;font-weight:600}@media (max-width:430px) and (orientation:portrait){.touch #hud{transform:scale(.74);transform-origin:0 50%}}@media (max-width:700px) and (orientation:landscape){.touch #hud{transform:scale(.84);transform-origin:0 50%}}@media (orientation:portrait){.touch.ready #turn{left:50%;right:auto;transform:translateX(-50%);padding:5px 15px;border-radius:17px;background:#150d26b8;white-space:nowrap}.saying #turn{opacity:0}}@media (max-width:440px) and (orientation:portrait){.sheet button.ch{display:block;padding:8px 18px;text-align:left;border-radius:20px}.ch span,.ch b{display:block}.ch b{font-size:13.5px}}
#newplayer input{box-sizing:border-box;width:100%;height:50px;border:0;border-radius:25px;padding:0 20px;font:600 18px "Segoe UI",system-ui,sans-serif;text-align:center;background:#fff3dc;color:#201405;outline:0}#newplayer input:focus{box-shadow:0 0 0 3px #ffb648}
#pfs{display:flex;justify-content:center;gap:10px;margin:14px 0 4px}#pfs button.pfb{width:58px;min-height:58px;margin:0;padding:0;border-radius:50%;background-color:transparent;background-repeat:no-repeat;opacity:.6}#pfs button.pfb[aria-pressed=true]{opacity:1;box-shadow:0 0 0 4px #ffb648}#pfs button.pfb:focus{opacity:1;box-shadow:0 0 0 3px #fff}#pfs button.pfb[aria-pressed=true]:focus{box-shadow:0 0 0 4px #ffb648,0 0 0 7px #fff}
#numbers p,#ask p{margin:12px 0 0;text-align:center;font-size:15px;opacity:.85}#ask p{margin:0 0 8px;font-size:16.5px;opacity:.95}#filmrest{z-index:7;background:#0006}#filmrest>div{width:min(330px,88vw)}.film #hold{display:block}
@media (max-height:480px){#players>div,#newplayer>div,#numbers>div{width:min(560px,92vw);padding:12px 20px}#players h2,#newplayer h2,#numbers h2{font-size:19px;margin-bottom:5px}.sheet button.pl{min-height:46px}.pf{width:36px;height:36px}.sheet button.ch{min-height:34px;margin-top:5px;font-size:14px}#pfs{margin:8px 0 2px}#pfs button.pfb{width:48px;min-height:48px}#newplayer input{height:42px}#numbers p{margin-top:7px;font-size:13.5px}}
#abc{display:none}.pad #abc{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin-top:12px}#abc button{min-height:34px;line-height:34px;margin:0;padding:0;border-radius:9px;font-size:16px;background:#120d20a8;box-shadow:inset 0 0 0 1px #ffffff40;color:#fff3dc}#abc button:focus{background:#ffb648;color:#201405;box-shadow:0 0 0 3px #fff}
#title h1 img{display:block;width:min(100%,62vh);height:auto;margin:0 auto -.1em}.sheet button{line-height:1.2}.sheet button[data-o],.sheet button[data-who]{align-items:center}
#hold{all:unset;display:none;position:absolute;right:calc(max(18px,env(safe-area-inset-right)) + 122px);bottom:max(18px,env(safe-area-inset-bottom));width:41px;height:41px;border-radius:50%;background:#120d2088;box-shadow:inset 0 0 0 1px #ffffff40;opacity:.5;cursor:pointer;-webkit-tap-highlight-color:transparent}#hold:hover{opacity:1}#hold::before,#hold::after{content:'';position:absolute;top:13px;width:4px;height:15px;border-radius:1px;background:#fff3dc}#hold::before{left:14px}#hold::after{right:14px}
@media (max-height:480px) and (orientation:landscape){#pause>div,#title>div{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#pause>div{width:min(600px,92vw)!important}#title>div{width:min(440px,56vw)}#pause h2,#pause .modewhy,#pause [data-do=resume],#pause [data-do=mode],#pause [data-do=home],#title h1,#title h2,#title .modewhy,#title [data-do=cont],#title [data-do=play],#title [data-do=home]{grid-column:1/-1}#title h1 img{width:min(88%,58vh)}.modewhy{margin:4px 4px 0}#pause>div,#title>div{align-items:start}}
@media (max-height:350px) and (orientation:landscape){.sheet button{min-height:33px;line-height:1.2;margin-top:5px;font-size:14px}#title h1 img{width:min(70%,42vh)}#title h2{margin:2px 0 6px!important}#title .modewhy,#pause .modewhy{display:none}#pause>div{padding:8px 20px!important}}
#title button.quiet{background:#120d20d4}.menu.film #cap,.menu.film #skip,.menu.film #hold{opacity:0}@media (orientation:landscape) and (max-width:1000px){#cap{max-width:calc(100vw - 400px)}}
@media (min-width:1500px) and (min-height:900px){:root{--z:1.25}}@media (min-width:1700px) and (min-height:1040px){:root{--z:1.4}}@media (min-width:2400px) and (min-height:1300px){:root{--z:1.75}}@media (min-width:3400px) and (min-height:1900px){:root{--z:2.6}}
.sheet>div{zoom:var(--z,1)}#pause>div,#card>div,#players>div,#newplayer>div,#numbers>div,#ask>div{max-height:calc(94vh/var(--z,1))}body:not(.touch) #who{zoom:var(--z,1)}`;
const el=(tag,o={},...c)=>{const e=document.createElement(tag);for(const k in o){if(k==='text')e.textContent=o[k];else if(k==='do')e.dataset.do=o[k];else if(k==='cls')e.className=o[k];else e.setAttribute(k,o[k]);}e.append(...c);return e;};
// The dragons' faces are one picture; the last chapter's has one more.
const face=(e,i)=>{if(G.faces){e.style.backgroundImage='url('+G.faces+')';e.style.backgroundSize='600% 100%';e.style.backgroundPosition=i*20+'% 0';return e;}const b=document.querySelector('#who button'),c=b&&getComputedStyle(b),n=Math.round(parseFloat(c?.backgroundSize)/100)||5;if(c)e.style.backgroundImage=c.backgroundImage;e.style.backgroundSize=n*100+'% 100%';e.style.backgroundPosition=i/(n-1)*100+'% 0';return e;};
const sheet=(n,label)=>{const box=el('div');document.body.append(el('div',{id:n,class:'sheet',role:'dialog','aria-label':label},box));return box;};
let box={},menu=null,edit=null,pick=0,asking=null,changed=null;
// Before something is lost: the safe answer comes first.
const ask=(head,text,no,yes,go)=>{asking={from:at(),go};box.ask.replaceChildren(el('h2',{text:head}),el('p',{text}),el('button',{do:'no',text:no}),el('button',{do:'yes',cls:'quiet',text:yes}));menu('ask');};
// Another player, or the same one under another name.
const turn=()=>{if(changed){tag();changed();}else location.reload();};
const time=t=>{const m=Math.round(t/60);return m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min';};
const showPlayers=()=>{const B=box.players;B.replaceChildren(el('h2',{text:'Who is playing?'}));
  for(const p of [me(),...list.filter(p=>p.id!==id)]){const s=numbers(p.id),n=s.filter(q=>q.done).length,b=el('button',{do:'pick',cls:'pl'+(p.id===id?'':' quiet'),'data-id':p.id},face(el('i',{cls:'pf'}),p.face),el('span',{text:name(p)}),el('small',{text:n===6?'All six chapters':n?n+' of 6 chapters':s.some(q=>q.on)?'On the way':'New'}));B.append(b);}
  if(list.length<MAX)B.append(el('button',{do:'newplayer',cls:'quiet',text:'New player'}));
  B.append(el('button',{do:'numbers',cls:'quiet',text:'Adventures of '+name(me())}),el('button',{do:'rename',cls:'quiet',text:'Change name or picture'}),el('button',{do:'back',cls:'quiet',text:'Back'}));menu('players');};
const showEdit=p=>{edit=p;pick=p?p.face:list.length%5;const B=box.newplayer,i=el('input',{type:'text',maxlength:14,placeholder:p?name(p):'Name',autocomplete:'off',spellcheck:'false','aria-label':'Name'});if(p)i.value=p.name;const F=el('div',{id:'pfs'});
  for(let k=0;k<5;k++)F.append(face(el('button',{do:'face',cls:'pfb','data-k':k,'aria-pressed':String(k===pick),'aria-label':['Pip','Frost','Blaze','Splash','Lucky'][k]}),k));
  // With a controller the letters are on the page.
  const L=el('div',{id:'abc'});for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')L.append(el('button',{do:'abc','data-c':c,text:c}));L.append(el('button',{do:'abc','data-c':' ','aria-label':'Space',text:'␣'}),el('button',{do:'abc','data-c':'-',text:'-'}),el('button',{do:'abc','data-c':'del','aria-label':'Delete',text:'⌫'}));
  B.replaceChildren(el('h2',{text:p?'Name and picture':'A new player'}),i,L,F,el('button',{do:'keep',text:p?'Keep':'Start'}),...(p&&list.length>1?[el('button',{do:'remove',cls:'quiet',text:'Remove this player'})]:[]),el('button',{do:'back',cls:'quiet',text:'Back'}));menu('newplayer');if(document.body.classList.contains('pad'))setTimeout(()=>L.firstChild.focus(),70);if(!document.body.classList.contains('pad')&&matchMedia('(pointer:fine)').matches)setTimeout(()=>i.focus(),70);};
const showNumbers=()=>{const B=box.numbers,S=numbers(id),t=S.reduce((a,s)=>a+s.t,0),h=S.reduce((a,s)=>a+s.hits,0),w=S.reduce((a,s)=>a+s.seeds,0);B.replaceChildren(el('h2',{text:'Adventures of '+name(me())}));
  CH.forEach((c,i)=>{const s=S[i];B.append(el('button',{do:'goto',cls:'ch quiet','data-n':i},el('span',{text:(i+1)+' · '+c[1]}),el('b',{text:s.done||s.on?(s.done?'✓ ':'')+'★ '+s.seeds+'/'+c[2]+' · '+time(s.t):'not yet'})));});
  B.append(el('p',{text:'Played '+time(t)+' · '+w+' wish seeds · a dragon took fright '+(h===1?'once':h+' times')}),el('button',{do:'back',text:'Back'}));menu('numbers');};
const tag=()=>{const b=document.querySelector('#title [data-do=players]');if(b)b.replaceChildren(el('span',{text:'Player'}),el('b',{text:name(me())}),face(el('i',{cls:'pf'}),me().face));};
const up=n=>{if(n==='ask'){menu(asking.from);return true;}if(n==='filmrest'){G.story.filmRest(false);return true;}if(n==='players'){tag();menu('title');}else if(n==='newplayer'||n==='numbers')showPlayers();else return false;return true;};
let at=()=>null;
const act={players:showPlayers,newplayer:()=>showEdit(null),rename:()=>showEdit(me()),numbers:showNumbers,back:()=>up(at()),
  pick:b=>{const n=+b.dataset.id;note('starfall-in','1');if(n===id){up('players');return;}id=n;set(NOW,n);turn();},
  face:b=>{pick=+b.dataset.k;for(const q of document.querySelectorAll('#pfs button'))q.setAttribute('aria-pressed',String(q===b));},
  abc:b=>{const i=box.newplayer.querySelector('input'),c=b.dataset.c;i.value=c==='del'?i.value.slice(0,-1):(i.value+(/[a-z]$/i.test(i.value)?c.toLowerCase():c)).slice(0,14);},
  no:()=>up('ask'),yes:()=>{const g=asking.go;g();},
  remove:()=>ask('Remove '+name(edit)+'?','Everything '+name(edit)+' has done on this device would be gone for good.','No, keep '+name(edit),'Yes, remove',()=>{const n=edit.id;for(const k of [STATS,LAST,SET,...CH.flatMap((c,i)=>['starfall-ch'+(i+1),'starfall-ch'+(i+1)+'-set'])])del(key(k,n));list=list.filter(p=>p.id!==n);set(LIST,list);if(id===n){id=list[0].id;set(NOW,id);}note('starfall-in','1');turn();}),
  filmon:()=>G.story.filmRest(false),filmskip:()=>G.story.filmRest(false,true),
  home:()=>{G.story?.save?.();note('starfall-in','1');location.href='../';},
  keep:()=>{const v=box.newplayer.querySelector('input').value.replace(/\s+/g,' ').trim().slice(0,14);note('starfall-in','1');if(edit){edit.name=v;edit.face=pick;set(LIST,list);tag();showPlayers();return;}
    let n=1;while(list.some(p=>p.id===n))n++;list.push({id:n,name:v,face:pick});set(LIST,list);id=n;set(NOW,n);turn();},
  goto:b=>{note('starfall-in','1');location.href=ROOT+CH[+b.dataset.n][0]+'/';}};

// A film's words stay a second longer than the voice, for people who read more slowly.
const caps=c=>{if(c&&!c.long){c.long=true;const e=c.map((q,i)=>Math.min(Math.max(q[1]+1,q[0]+1.6),c[i+1]?c[i+1][0]-.04:1e9));c.forEach((q,i)=>{q[1]=Math.max(q[1],e[i]);});}return c;};
// Up, down, left and right go to the nearest button there. Left and right also change a setting.
const walk=(b,x,y,tab)=>{if(!b.length)return;const a=document.activeElement,i=b.indexOf(a),to=q=>{q.focus({preventScroll:true});q.scrollIntoView({block:'nearest'});};if(i<0){to(b[0]);return;}if(tab){to(b[(i+y+b.length)%b.length]);return;}
  const box=e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};},A=box(a);let best=null,d=1e9;const low=Math.min;
  for(const q of b){if(q===a)continue;const B=box(q),ex=B.x-A.x,ey=B.y-A.y,al=ex*x+ey*y;if(al<4)continue;const side=x?Math.abs(ey):Math.abs(ex);if(x?side>low(A.h,B.h)*.6:al<low(A.h,B.h)*.6)continue;const s=al+side*(x?2:.5);if(s<d){d=s;best=q;}}
  if(!best&&x){if(a.dataset.o)a.click();return;}
  if(!best){let far=-1;for(const q of b){const B=box(q),s=(A.y-B.y)*y*4-Math.abs(B.x-A.x);if(q!==a&&s>far){far=s;best=q;}}}
  if(best)to(best);};

G.players={key,fresh,keep,act,up,CH,numbers,where,name:()=>name(me()),mine:()=>numbers(id),tag,many:()=>list.length>1,asked,note,walk,caps,ask,show:showPlayers,
  // Music, sounds and how hard it is: one choice for all chapters.
  set:key(SET),opt:n=>({mode:'gentle',music:1,sound:1,...(get(key('starfall-ch'+n+'-set'))||{}),...(get(key(SET))||{})}),setting:(k,v)=>set(key(SET),{...(get(key(SET))||{}),[k]:v}),
  // The end of a film is not cut off, it fades.
  hush:v=>{const a=v.volume;for(let i=1;i<5;i++)setTimeout(()=>{try{v.volume=a*(1-i/4);}catch{}},i*55);},
  // On to the next chapter: there the beginning comes first, whatever was played there before.
  next:()=>{note('starfall-in','1');note('starfall-next','1');},
  init:(m,open,turned)=>{menu=m;at=open;changed=turned;document.head.append(el('style',{text:css}));box={players:sheet('players','Who is playing?'),newplayer:sheet('newplayer','A new player'),numbers:sheet('numbers','Adventures'),ask:sheet('ask','Are you sure?')};if(G.home)return;
    box.filmrest=sheet('filmrest','The film is waiting');box.filmrest.append(el('h2',{text:'The film is waiting'}),el('button',{do:'filmon',text:'Go on'}),el('button',{do:'filmskip',cls:'quiet',text:'Skip film'}));
    const C=document.getElementById('cine');if(C){const h=el('button',{id:'hold','aria-label':'Pause the film'});h.addEventListener('pointerdown',e=>e.stopPropagation());h.addEventListener('click',e=>{e.stopPropagation();h.blur();G.story.filmRest(true);});C.append(h);}
    for(const q of ['#title','#pause','#card'])document.querySelector(q+'>div')?.append(el('button',{do:'home',cls:'quiet',text:'All chapters'}));
    const T=document.querySelector('#title [data-do=mode]');T.before(el('button',{do:'players',cls:'quiet','data-who':'1'}));
    const P=document.querySelector('#pause [data-do=title]'),R=document.querySelector('#card [data-do=ride]');P.before(el('button',{do:'again',cls:'quiet',hidden:'',text:'Start from the beginning'}));if(R)P.before(el('button',{do:'ride',cls:'quiet',hidden:'',text:R.textContent}));},
  // While she only looks around in a finished chapter, the pause page offers a way on.
  rest:free=>{for(const b of document.querySelectorAll('#pause [data-do=again],#pause [data-do=ride]'))b.hidden=!free;},
  title:(d,explore,begin)=>{const c=document.querySelector('#title [data-do=cont]'),p=document.querySelector('#title [data-do=play]'),next=take('starfall-next'),go=take('starfall-go'),first=d&&!(over(d)&&next)?c:p,second=first===c?p:c;tag();
    c.hidden=!d;c.textContent=over(d)?explore:'Continue';p.textContent=d?'Start from the beginning':'Play';first.parentNode.insertBefore(first,second);first.classList.remove('quiet');second.classList.add('quiet');
    // A touch screen needs a finger on the page before it lets a film be heard.
    if(go==='new'&&!d&&!matchMedia('(pointer:coarse)').matches){begin(null);return;}if(go==='1'&&d){begin(d);return;}
    if(list.length>1&&!asked()&&!go)showPlayers();else menu('title');},
  // A name is being typed: the keys belong to the field.
  typing:(e,move)=>{if(e.target?.tagName!=='INPUT')return false;e.stopImmediatePropagation();const c=e.code;if(c==='Enter'||c==='NumpadEnter'){e.preventDefault();if(!e.repeat)act.keep();}else if(c==='Escape'){e.preventDefault();up('newplayer');}else if(c==='ArrowDown'||c==='ArrowUp'||c==='Tab'){e.preventDefault();move(0,c==='ArrowUp'||e.shiftKey?-1:1);}return true;}};
})(window.W=window.W||{});
