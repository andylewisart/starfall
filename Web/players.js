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
const MAX=6,LIST='starfall-players',NOW='starfall-player',STATS='starfall-stats',over=d=>!!d&&/^(done|free)$/.test(d.ph);
let list=get(LIST);if(!Array.isArray(list)||!list.length||!list.every(p=>p&&p.id>0))list=[{id:1,name:'',face:0}];
let id=+get(NOW)||1;if(!list.some(p=>p.id===id))id=list[0].id;
const key=(k,n=id)=>n===1?k:k+'-p'+n,me=()=>list.find(p=>p.id===id),name=p=>p.name||'Player '+p.id;

// ---- Numbers, kept over all adventures ---------------------------------------------------------------------------------------
const calm=s=>({done:0,seeds:0,t:0,hits:0,run:{t:0,hits:0},...s});
// d is what a chapter has just saved. Only what is new since the last time is added.
const add=(s,d)=>{const t=d.tally?.t||0,h=(d.tally?.hits||0)+(d.tally?.lost||0),r=s.run;s.t+=t>=r.t?t-r.t:t;s.hits+=h>=r.hits?h-r.hits:h;s.run={t,hits:h};s.seeds=Math.max(s.seeds,d.seeds?.length||0);return s;};
const numbers=n=>{const all=get(key(STATS,n))||{};return CH.map((c,i)=>{const s=calm(all[i+1]),d=get(key('starfall-ch'+(i+1),n));if(d&&d.ph){add(s,d);if(over(d))s.done=s.done||1;s.on=!over(d);}return s;});};
const keep=(n,d,end)=>{const all=get(key(STATS))||{},s=add(calm(all[n]),d);if(end)s.done++;all[n]=s;set(key(STATS),all);};
// A new adventure: what was played so far still counts, then the page starts from nothing, so that no switch stays as the last player left it.
const fresh=(n,save)=>{const d=get(save);if(d&&d.ph){keep(n,d,false);}const all=get(key(STATS))||{};if(all[n]){if(over(d))all[n].done=all[n].done||1;all[n].run={t:0,hits:0};set(key(STATS),all);}del(save);note('starfall-go','new');location.reload();};

// ---- The pages: who is playing, a new player, and how far everybody is ------------------------------------------------------
const css=`#players,#newplayer,#numbers{place-items:center;background:#0d0a16e0}#players>div,#newplayer>div,#numbers>div{width:min(430px,92vw);box-sizing:border-box;padding:22px 24px;border-radius:22px;background:#171126f2;box-shadow:0 0 0 1px #ffcf7a50,0 18px 60px #000a;max-height:94vh;overflow:auto}
#players h2,#newplayer h2,#numbers h2{margin:0 0 12px;font:600 25px/1.2 Georgia,serif;color:#ffe3ae;text-align:center}
.sheet button[data-who]{display:flex;justify-content:space-between;align-items:center;padding-right:6px}.sheet button[data-who] b{margin-left:auto;padding:0 10px 0 16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sheet button[data-who] .pf{width:36px;height:36px}@media (max-height:480px){.sheet button[data-who] .pf{width:30px;height:30px}}
.sheet button.pl{display:flex;align-items:center;gap:14px;text-align:left;padding:0 18px 0 6px;min-height:56px;line-height:1.2}.pl span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl small{font-weight:500;opacity:.8}
.pf{flex:none;width:44px;height:44px;border-radius:50%;background-repeat:no-repeat;box-shadow:0 0 0 2px #ffffff66}
.sheet button.ch{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;line-height:1.2;font-size:15.5px}.ch span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ch b{white-space:nowrap;font-weight:600}@media (max-width:440px){.sheet button.ch{font-size:13.5px;padding:0 13px}}
#newplayer input{box-sizing:border-box;width:100%;height:50px;border:0;border-radius:25px;padding:0 20px;font:600 18px "Segoe UI",system-ui,sans-serif;text-align:center;background:#fff3dc;color:#201405;outline:0}#newplayer input:focus{box-shadow:0 0 0 3px #ffb648}
#pfs{display:flex;justify-content:center;gap:10px;margin:14px 0 4px}#pfs button.pfb{width:58px;min-height:58px;margin:0;padding:0;border-radius:50%;background-color:transparent;background-repeat:no-repeat;opacity:.6}#pfs button.pfb[aria-pressed=true]{opacity:1;box-shadow:0 0 0 4px #ffb648}#pfs button.pfb:focus{opacity:1;box-shadow:0 0 0 3px #fff}#pfs button.pfb[aria-pressed=true]:focus{box-shadow:0 0 0 4px #ffb648,0 0 0 7px #fff}
#numbers p{margin:12px 0 0;text-align:center;font-size:15px;opacity:.85}
@media (max-height:480px){#players>div,#newplayer>div,#numbers>div{width:min(560px,92vw);padding:12px 20px}#players h2,#newplayer h2,#numbers h2{font-size:19px;margin-bottom:5px}.sheet button.pl{min-height:46px}.pf{width:36px;height:36px}.sheet button.ch{min-height:34px;margin-top:5px;font-size:14px}#pfs{margin:8px 0 2px}#pfs button.pfb{width:48px;min-height:48px}#newplayer input{height:42px}#numbers p{margin-top:7px;font-size:13.5px}}`;
const el=(tag,o={},...c)=>{const e=document.createElement(tag);for(const k in o){if(k==='text')e.textContent=o[k];else if(k==='do')e.dataset.do=o[k];else if(k==='cls')e.className=o[k];else e.setAttribute(k,o[k]);}e.append(...c);return e;};
// The dragons' faces are one picture; the last chapter's has one more.
const face=(e,i)=>{const b=document.querySelector('#who button'),c=b&&getComputedStyle(b),n=Math.round(parseFloat(c?.backgroundSize)/100)||5;if(c)e.style.backgroundImage=c.backgroundImage;e.style.backgroundSize=n*100+'% 100%';e.style.backgroundPosition=i/(n-1)*100+'% 0';return e;};
const sheet=(n,label)=>{const box=el('div');document.body.append(el('div',{id:n,class:'sheet',role:'dialog','aria-label':label},box));return box;};
let box={},menu=null,edit=null,pick=0;
const time=t=>{const m=Math.round(t/60);return m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min';};
const showPlayers=()=>{const B=box.players;B.replaceChildren(el('h2',{text:'Who is playing?'}));
  for(const p of [me(),...list.filter(p=>p.id!==id)]){const s=numbers(p.id),n=s.filter(q=>q.done).length,b=el('button',{do:'pick',cls:'pl'+(p.id===id?'':' quiet'),'data-id':p.id},face(el('i',{cls:'pf'}),p.face),el('span',{text:name(p)}),el('small',{text:n===6?'All six chapters':n?n+' of 6 chapters':s.some(q=>q.on)?'On the way':'New'}));B.append(b);}
  if(list.length<MAX)B.append(el('button',{do:'newplayer',cls:'quiet',text:'New player'}));
  B.append(el('button',{do:'numbers',cls:'quiet',text:'Adventures of '+name(me())}),el('button',{do:'rename',cls:'quiet',text:'Change name or picture'}),el('button',{do:'back',cls:'quiet',text:'Back'}));menu('players');};
const showEdit=p=>{edit=p;pick=p?p.face:list.length%5;const B=box.newplayer,i=el('input',{type:'text',maxlength:14,placeholder:p?name(p):'Name',autocomplete:'off',spellcheck:'false','aria-label':'Name'});if(p)i.value=p.name;const F=el('div',{id:'pfs'});
  for(let k=0;k<5;k++)F.append(face(el('button',{do:'face',cls:'pfb','data-k':k,'aria-pressed':String(k===pick),'aria-label':['Pip','Frost','Blaze','Splash','Lucky'][k]}),k));
  B.replaceChildren(el('h2',{text:p?'Name and picture':'A new player'}),i,F,el('button',{do:'keep',text:p?'Keep':'Start'}),el('button',{do:'back',cls:'quiet',text:'Back'}));menu('newplayer');if(!document.body.classList.contains('pad')&&matchMedia('(pointer:fine)').matches)setTimeout(()=>i.focus(),70);};
const showNumbers=()=>{const B=box.numbers,S=numbers(id),t=S.reduce((a,s)=>a+s.t,0),h=S.reduce((a,s)=>a+s.hits,0),w=S.reduce((a,s)=>a+s.seeds,0);B.replaceChildren(el('h2',{text:'Adventures of '+name(me())}));
  CH.forEach((c,i)=>{const s=S[i];B.append(el('button',{do:'goto',cls:'ch quiet','data-n':i},el('span',{text:(i+1)+' · '+c[1]}),el('b',{text:s.done||s.on?(s.done?'✓ ':'')+'★ '+s.seeds+'/'+c[2]+' · '+time(s.t):'not yet'})));});
  B.append(el('p',{text:'Played '+time(t)+' · '+w+' wish seeds · '+h+(h===1?' dragon':' dragons')+' frightened away'}),el('button',{do:'back',text:'Back'}));menu('numbers');};
const tag=()=>{const b=document.querySelector('#title [data-do=players]');if(b)b.replaceChildren(el('span',{text:'Player'}),el('b',{text:name(me())}),face(el('i',{cls:'pf'}),me().face));};
const up=n=>{if(n==='players'){tag();menu('title');}else if(n==='newplayer'||n==='numbers')showPlayers();else return false;return true;};
let at=()=>null;
const act={players:showPlayers,newplayer:()=>showEdit(null),rename:()=>showEdit(me()),numbers:showNumbers,back:()=>up(at()),
  pick:b=>{const n=+b.dataset.id;note('starfall-in','1');if(n===id){up('players');return;}set(NOW,n);location.reload();},
  face:b=>{pick=+b.dataset.k;for(const q of document.querySelectorAll('#pfs button'))q.setAttribute('aria-pressed',String(q===b));},
  keep:()=>{const v=box.newplayer.querySelector('input').value.replace(/\s+/g,' ').trim().slice(0,14);note('starfall-in','1');if(edit){edit.name=v;edit.face=pick;set(LIST,list);tag();showPlayers();return;}
    let n=1;while(list.some(p=>p.id===n))n++;list.push({id:n,name:v,face:pick});set(LIST,list);set(NOW,n);location.reload();},
  goto:b=>{note('starfall-in','1');location.href='../'+CH[+b.dataset.n][0]+'/';}};

G.players={key,fresh,keep,act,up,CH,numbers,
  // On to the next chapter: there the beginning comes first, whatever was played there before.
  next:()=>{note('starfall-in','1');note('starfall-next','1');},
  init:(m,open)=>{menu=m;at=open;document.head.append(el('style',{text:css}));box={players:sheet('players','Who is playing?'),newplayer:sheet('newplayer','A new player'),numbers:sheet('numbers','Adventures')};
    const T=document.querySelector('#title [data-do=mode]');T.before(el('button',{do:'players',cls:'quiet','data-who':'1'}));
    const P=document.querySelector('#pause [data-do=title]'),R=document.querySelector('#card [data-do=ride]');P.before(el('button',{do:'again',cls:'quiet',hidden:'',text:'Start from the beginning'}));if(R)P.before(el('button',{do:'ride',cls:'quiet',hidden:'',text:R.textContent}));},
  // While she only looks around in a finished chapter, the pause page offers a way on.
  rest:free=>{for(const b of document.querySelectorAll('#pause [data-do=again],#pause [data-do=ride]'))b.hidden=!free;},
  title:(d,explore,begin)=>{const c=document.querySelector('#title [data-do=cont]'),p=document.querySelector('#title [data-do=play]'),next=take('starfall-next'),go=take('starfall-go'),first=d&&!over(d)&&!next?c:p,second=first===c?p:c;tag();
    c.hidden=!d;c.textContent=over(d)?explore:'Continue';p.textContent=d?'Start from the beginning':'Play';first.parentNode.insertBefore(first,second);first.classList.remove('quiet');second.classList.add('quiet');
    // A touch screen needs a finger on the page before it lets a film be heard.
    if(go==='new'&&!d&&!matchMedia('(pointer:coarse)').matches){begin(null);return;}if(go==='1'&&d){begin(d);return;}
    if(list.length>1&&!asked()&&!go)showPlayers();else menu('title');},
  // A name is being typed: the keys belong to the field.
  typing:(e,move)=>{if(e.target?.tagName!=='INPUT')return false;e.stopImmediatePropagation();const c=e.code;if(c==='Enter'||c==='NumpadEnter'){e.preventDefault();if(!e.repeat)act.keep();}else if(c==='Escape'){e.preventDefault();up('newplayer');}else if(c==='ArrowDown'||c==='ArrowUp'||c==='Tab'){e.preventDefault();move(1);}return true;}};
})(window.W={});
