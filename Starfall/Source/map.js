// One travel chart per chapter. Lines describe real gates, including the
// two approaches to Snowpass and the shortcut through Lantern Wood.
function makeAtlas(level,images,host){
 const vale=level===1,river=level===3;
 // Room positions in the landscape and portrait drawing areas.
 const places=river?[]:vale?[
   [13,62,50,83],[43,44,50,46],[23,17,19,28],
   [63,17,81,28],[63,73,80,64],[88,44,50,9]
 ]:[
   [10,63,50,84],[34,72,80,65],[31,19,20,65],[56,66,81,39],
   [53,17,19,39],[90,17,69,8],[75,44,37,16]
 ];
 const links=vale?[[0,1],[1,2],[1,3],[1,4],[1,5]]:
   [[0,1],[0,2],[1,2],[1,3],[2,4],[3,6],[4,6],[6,5]];
 const map=document.createElement('dialog');
 map.id='atlas';map.setAttribute('aria-label','Adventure map');
 map.innerHTML='<canvas class="scenery" width="1280" height="720"></canvas>'+
   '<header><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23"/><path d="M32 1L38 26 63 32 38 38 32 63 26 38 1 32 26 26Z" fill="#ffdc8e"/><path d="M12 12L52 52M12 52L52 12"/><circle cx="32" cy="32" r="5" fill="#191939"/></svg>'+
   '<div><small>LEVEL '+level+' &nbsp;✦&nbsp; MAP</small><h2></h2></div>'+
   '<button type="button" autofocus>Back to game</button></header>'+
   '<div class="trails"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div>'+
   '<footer><div role="status"></div><button type="button">My goal</button></footer>';
 host.append(map);
 const trails=map.querySelector('.trails'),paths=trails.querySelector('svg'),note=map.querySelector('footer div');
 const portrait=matchMedia('(max-aspect-ratio:4/5)');
 const survey=makeSurvey(map,images),toggle=map.querySelector('footer button');
 let run,back,checkSurface;
 const nodes=places.map((_,i)=>{
   const node=document.createElement('button');
   node.type='button';node.className='place';
   node.innerHTML='<canvas width="240" height="240"></canvas><b></b><span></span>';
   node.onclick=()=>describe(i);
   trails.append(node);
   return node;
 });
 function paint(canvas,asset){
   const c=canvas.getContext('2d'),img=images[asset+'.png'];
   const scale=Math.max(canvas.width/img.width,canvas.height/img.height);
   const w=img.width*scale,h=img.height*scale;
   c.imageSmoothingQuality='high';
   c.drawImage(img,(canvas.width-w)*.5,(canvas.height-h)*.48,w,h);
 }
 function layout(){
   if(!map.open||river||trails.hidden)return;
   const pts=places.map(p=>portrait.matches?p.slice(2):p.slice(0,2));
   nodes.forEach((node,i)=>{
     node.style.left=pts[i][0]+'%';node.style.top=pts[i][1]+'%';
   });
   const edges=links.slice();
   if(!vale&&run.collected===2)edges.push([0,6]);
   paths.innerHTML=edges.map(([a,b])=>{
     const [x,y]=pts[a],[u,v]=pts[b];
     const lock=vale?b===5&&!run.lit.has('trio'):b===6&&run.collected<2||b===5&&run.collected<2;
     const via=b===6&&a===0&&!portrait.matches?'Q36 40':'Q'+((x+u)/2+3)+' '+((y+v)/2-6);
     const d='M'+x+' '+y+' '+via+' '+u+' '+v;
     return '<path d="'+d+'" class="outline"/><path d="'+d+'" class="'+(lock?'locked':run.rooms[a].seen&&run.rooms[b].seen?'visited':'trail')+'"/>';
   }).join('');
 }
 function goal(){
   const {lit,collected,room,cleared}=run;
   if(vale){
     if(cleared)return 'Pip is free! Search for the last jewels or head to Snowbell Peak.';
     if(lit.has('trio'))return room.id===5?'Break the three feathers to free Pip.':'The rookery is open on the right side of Hollow Mill.';
     if(room.id===0)return 'Light the bridge lamp and walk to Hollow Mill.';
     if(room.id>=2&&lit.has(run.lights[room.id-2]))return 'Return to Hollow Mill through the blue gate.';
     return 'Light three lanterns. '+collected+' of 3 are shining.';
   }
   if(lit.has('home'))return 'Frost is free! Explore the mountain together.';
   if(cleared)return lit.has('gift')?'Climb the ice steps and skate to the gate.':'Use the frost wand on the waterfall in Frost’s Hollow.';
   if(room.id===5)return 'Stand in the circles. Cast when the owls swoop low.';
   if(room.id===6)return 'Go past the last house to Frost’s Hollow.';
   if(collected===2)return 'Both beacons are lit! Take the high pass to Snowpass.';
   if(room.id===3&&!lit.has('sky')||room.id===4&&!lit.has('lake'))return 'Bounce through the pink rings. Light the beacon on the right.';
   if(collected)return lit.has('sky')?'Take Lantern Wood to the Mirror Lake beacon.':'Take Fir Ridge to the North Tower beacon.';
   return 'Light the beacons at Mirror Lake and North Tower.';
 }
 function describe(i){
   nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)));
   const tips=vale?[
     'Light the lamp by the gap to raise a bridge.',
     'The gold gates lead to three lanterns. Find all three to open the rookery.',
     'Ring both bells. One is high above the other.',
     'Follow the dancing star from lamp to lamp.',
     'Turn the wheels to lift the bridge and stairs.',
     'Wait for the rings to turn gold before you cast.'
   ]:[
     'Lantern Wood is the left gate. Fir Ridge is on the right.',
     'Climb past the pink ring to reach North Tower.',
     'Hold Pip’s bubble to float across the long gaps to Mirror Lake.',
     'Light the beacon beyond two pink rings.',
     'Cross the lake and shoo the owl from its beacon.',
     'Stand in each circle and cast when the owl swoops low.',
     'Both beacons open the pass. Look for the cave beyond the cottage.'
   ];
   const r=run.rooms[i];
   note.textContent=r?r.name+'  ·  '+tips[i]:river?run.objective:goal();
 }
 function switchView(detail){
   trails.hidden=detail;
   toggle.textContent=detail?'All areas':'Platforms';
   map.querySelector('h2').textContent=detail?run.room.name:vale?'The Lantern Vale':'Snowbell Peak';
   paint(map.querySelector('.scenery'),detail?run.room.sky:vale?'downs':'foothills');
   if(detail)survey.open(run,checkSurface);
   else {survey.hide();layout()}
   describe();
 }
 function open(s,onBack,check){
   run=s;back=onBack;checkSurface=check||((p)=>!p.lock||s.lit.has(p.lock));
   toggle.hidden=river;
   if(!river)s.rooms.forEach(r=>{
     const i=r.id,node=nodes[i],here=r===s.room;
     const locked=vale?i===5&&!s.lit.has('trio'):i>=5&&s.collected!==2;
     const count=r.secrets.filter(a=>a.got).length;
     const done=vale?i===5?s.cleared:i>1&&s.lit.has(s.lights[i-2]):
       i===5?s.lit.has('home'):i===3?s.lit.has('sky'):i===4&&s.lit.has('lake');
     node.classList.toggle('here',here);node.classList.toggle('locked',locked);
     node.classList.toggle('done',!!done);
     node.querySelector('b').textContent=r.name;
     node.querySelector('span').textContent=locked?'Locked':!r.seen?'Unvisited':r.secrets.length?'◆ '+count+' / '+r.secrets.length:'Shelter';
     node.setAttribute('aria-label',(here?'You are here. ':'')+r.name+(done?', complete':'')+(locked?', locked':'')+', '+count+' of '+r.secrets.length+' jewels');
     paint(node.querySelector('canvas'),r.sky);
   });
   map.showModal();switchView(true);
 }
 function close(){if(map.open){map.close();back()}}
 map.querySelector('header button').onclick=close;
 toggle.onclick=()=>switchView(!trails.hidden);
 map.oncancel=e=>{e.preventDefault();close()};
 portrait.addEventListener('change',layout);
 return {open,close,get active(){return map.open}};
}
