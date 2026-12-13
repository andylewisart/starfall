// Shared companion picker. A swap never generates a jump, shot, or key release.
function makeTeam(images,count,choose){
 const host=document.createElement('div');
 host.id='team';host.setAttribute('role','group');host.setAttribute('aria-label','Choose a dragon');
 document.getElementById('pad').before(host);
 // A second finger generates pointer events but no click while steering.
 function bind(button,type){
   button.onpointerdown=e=>{
     if(e.button!==0)return;
     e.preventDefault();choose(type);
   };
   button.onclick=e=>{if(!e.detail)choose(type)};
 }
 const types=['bubble','ice','water'].slice(0,count), names=['Pip','Frost','Splash'];
 const buttons=types.map((type,i)=>{
   const button=document.createElement('button');
   button.title=names[i]+' ('+(i+1)+')';button.setAttribute('aria-label',names[i]);
   button.innerHTML='<canvas width="128" height="128"></canvas><small>'+names[i]+'</small><kbd>'+(i+1)+'</kbd>';
   const ctx=button.querySelector('canvas').getContext('2d');
   makeActors(ctx,images).portrait(type,64,64,64);
   bind(button,type);host.append(button);return button;
 });
 const cycle=document.createElement('button');cycle.innerHTML='⇄<kbd>Q</kbd>';
 cycle.title='Switch dragon (Q)';cycle.setAttribute('aria-label','Switch dragon');bind(cycle);host.append(cycle);
 let last='';
 return {update(s,mode){
   const state=[s.type,s.cleared,s.deep,mode].join('.');
   if(state===last)return;
   last=state;
   host.hidden=count===2&&!s.cleared;
   host.classList.toggle('tap',mode==='touch');
   buttons.forEach((b,i)=>{
     b.hidden=i===2&&!s.cleared;
     b.setAttribute('aria-pressed',String(types[i]===(s.type==='star'?'bubble':s.type)));
   });
   const el=document.getElementById('pip');
   const [icon,word]=s.type==='ice'?['❄','Freeze']:s.type==='water'?['≈',s.deep?'Surge':'Surf']:['○',s.deep?'Burst':'Pip'];
   el.querySelector('i').textContent=icon;el.childNodes[1].textContent=word;
   document.getElementById('cast').querySelector('i').textContent=s.type==='ice'?'❄':'✦';
 },key(e){
   if(host.hidden)return false;
   if(e.code==='KeyQ'){if(!e.repeat)choose();return true}
   const i=Number(e.code.match(/^(?:Digit|Numpad)([123])$/)?.[1])-1;
   if(!buttons[i]||buttons[i].hidden)return false;
   if(!e.repeat)choose(types[i]);return true;
 }};
}
