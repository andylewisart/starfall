// Room entrances and victories are safe reading breaks. No text timers.
function storyChapters(level,moonGate){
 const L='Lorelei', P='Pip', K='King Nightfeather', F='Frost', W='Splash';
 return level===4?moonGate.dialogue:level===3?{
   0:[[F,'Hear that? My river is running backwards!'],
      [P,'A shell just floated UP the waterfall. Listen!'],
      [W,'Hey, uphill people! Little help down here?'],
      [L,'Hang on, Splash. Frost, can we skate down to the sea?'],
      [F,'Freeze the river with me. Skate right until the ice launches us!'],
      [P,'That’s my cue! Pick me in the air and hold on tight.']],
   1:[[P,'I can see the lighthouse! Look through the arches!'],
      [L,'That’s a very long way down.'],
      [P,'Skate to the pink circle. Hold on to me. I’ve got you.']],
   2:[[K,'This road belongs to my owls. Every last inch.'],
      [F,'Then who dropped that rainbow feather up there?'],
      [P,'Thunderplume! Bounce up to it. Then RUN!']],
   3:[[W,'See that sweet left? Best wave on the whole coast.'],
      [L,'Splash? I can hear you, but where are you?'],
      [W,'Way under the pier. Ring both bells to open the dive.'],
      [F,'I’ll freeze a path. Those bells swing with the tide.'],
      [P,'Switch to me on the ice. Let’s bounce into them!']],
   4:[[W,'Watch the swirl, little surfer. It pulls you right back.'],
      [F,'Swim level with the middle. I can freeze it when it turns gold.'],
      [P,'Then switch to me. One bubble burst, straight through!'],
      [W,'Three swirls between us. Take your time. I’ve got a great view.']],
   end:[[W,'Whoa. I can feel the tide in my toes again!'],
        [L,'What did you see from down here?'],
        [W,'Nightfeather’s ships. All headed for the same little island.'],
        [P,'Can you show us?'],
        [W,'Sure. Pick me and let’s catch a wave back to the pier.']]
 } :level===1?{
   0:[[L,'A bubble just knocked on my window. Twice.'],
      [P,'Pop, pop! Oh, good. You can hear me!','pop'],
      [L,'I’m Lorelei. Where are you?'],
      [P,'I’m Pip! King Nightfeather caught me. Can you see the mill?'],
      [L,'Yes! The lamp by the bridge is out. My wand can fix that.']],
   1:[[K,'Go home, Princess. The little dragon works for me now.'],
      [L,'Then why did she send for help?'],
      [P,'He hid the rookery in the dark. Light the three lanterns!'],
      [L,'Three gold gates. I’ll try one and come back for the others.']],
   2:[[P,'Frost and I used to ring these bells with our tails.'],
      [L,'I can reach the low one. Who rang the one way up there?'],
      [P,'Me! Frost always got dizzy looking down.']],
   3:[[P,'Shh! The well is singing.'],
      [L,'That little star hops to a new lamp with each note!'],
      [P,'Play along with your wand. I’ll hum the tricky bits.']],
   4:[[L,'There’s a wheel up here big enough to turn the sun.'],
      [P,'It used to lift the stairs. Give it a few good taps!']],
   5:[[K,'Pip. Tell the princess to leave.'],
      [P,'Go… go… Oh, Lorelei, he’s using my voice!'],
      [L,'You can still send bubbles. Two if you hear me.'],
      [P,'Pop, pop! His feathers let go when the rings turn gold!','pop'],
      [L,'I’ll aim for the feathers. Keep talking to me, Pip.']],
   end:[[L,'Pip? You’re free. Why are you hiding in my scarf?'],
        [P,'I sent two pops to Frost. He always sends two back.','pop'],
        [P,'I’ve been listening all night.'],
        [L,'Where did you last see him?'],
        [P,'Up on Snowbell Peak. I can help you jump if you help me look.'],
        [L,'Deal. You can ride in the scarf.']]
 }:{
   0:[[P,'That river runs all the way down from Frost’s lake.'],
      [L,'Then we follow it uphill. Can your bubbles carry two?'],
      [P,'Let’s find out! Give me one tap. See that pink jewel up there?'],
      [L,'If I land in a tree, you’re coming up to get me.']],
   1:[[L,'I can cover the whole mill with my thumb from here!'],
      [P,'Wait till you see it from the tower.'],
      [P,'Jump first. At the very top, tap for my biggest bounce!']],
   2:[[P,'Frost hung a light outside every treehouse. Just for me.'],
      [L,'Were you scared of the dark?'],
      [P,'Only of the trees I kept flying into. Hold my bubble and steer!']],
   3:[[K,'That little light won’t reach him through a mountain.'],
      [L,'One might not. That’s why we’re lighting two.'],
      [P,'Bounce through the pink rings. They wake up the bridges!']],
   4:[[L,'Pip, look at the lake. Two flashes under the ice!'],
      [P,'That’s how Frost answers me! He’s in there!','pop'],
      [L,'Let’s light the beacon. He’ll know we’re close.']],
   6:[[P,'See those scratches by the door? Three long ones and a tiny one.'],
      [L,'Claw marks?'],
      [P,'Frost has one crooked toe. He came this way!']],
   5:[[P,'Pop, pop!','pop'],
      [F,'Pop… pop. Pip? I thought I dreamed you.','pop'],
      [P,'Keep answering. We’ll follow the sound.']],
   owls:[[K,'Each owl holds one chain. Fly, my darlings!'],
         [F,'When they swoop down, the chains go slack!'],
         [L,'I’ll stand in each circle and cast when the owl turns gold.']],
   gift:[[F,'I can stretch my wings! Oh! Sorry about the snow in your hair.'],
         [L,'How do we get up that waterfall?'],
         [F,'Touch your wand to my nose. Gently.'],
         [L,'It’s snowing out of the tip!'],
         [F,'Point it at the falls. I’ll make us a staircase.']],
   end:[[F,'I heard every bubble, Pip. Even the ones you sent in the dark.'],
        [P,'Then you heard the one where I said I wasn’t scared?'],
        [F,'Twice.','pop'],
        [L,'Room for two in the scarf. Mind the crooked toe.']]
 };
}
if(typeof module!=='undefined')module.exports=storyChapters;

function makeStory(level,images,host,onRead,onClose,sound=()=>{},voice=null){
 const L='Lorelei', P='Pip', K='King Nightfeather', F='Frost', W='Splash';
 const chapters=storyChapters(level,window.moonGate);
 // Lorelei's listening beats. Keys are scene and line indices, so a
 // repeated word or a translation never changes a character's reaction.
 const reactions={
   1:{
     0:{1:'delight',3:'concern'},             // Pip introduces herself
     2:{2:'laugh'},                           // Frost got dizzy
     3:{0:'wonder'},                          // the singing well
     5:{1:'concern',3:'resolve'},             // Pip can still send bubbles
     end:{2:'concern',4:'grin'}
   },
   2:{
     0:{2:'grin'},
     2:{2:'laugh'},                           // Pip flew into the trees
     4:{1:'delight'},
     5:{1:'wonder'},                          // Frost answers
     owls:{1:'resolve'},
     gift:{0:'laugh',2:'lookDown'},           // the wand in her hands
     end:{2:'grin'}
   },
   3:{
     0:{0:'wonder',1:'lookDown',5:'grin'},    // the backwards river
     1:{0:'lookDown',2:'grin'},               // the drop below the arches
     2:{2:'resolve'},
     3:{2:'lookDown'},                        // Splash under the pier
     4:{0:'concern',3:'grin'},
     end:{0:'delight',2:'concern'}
   },
   4:{
     bay:{0:'laugh',2:'resolve'},
     0:{1:'lookDown',2:'grin',3:'wonder'},    // Lucky's first whisper
     1:{0:'delight'},
     2:{1:'laugh'},                           // a rainstorm in Lucky's nose
     3:{1:'grin',3:'resolve'},
     4:{0:'wonder'},
     end:{0:'delight',2:'laugh',4:'grin'}
   }
 }[level];
 const card=document.createElement('section');
 card.id='story';card.hidden=true;card.setAttribute('aria-label','Story');
 card.innerHTML='<canvas width="1600" height="600" aria-hidden="true"></canvas><article><div aria-live="polite"><b></b><p></p></div><footer><button type="button" class="skip">Skip</button><small></small><button type="button" class="replay" aria-label="Replay this line">Replay</button><button type="button" class="next"></button></footer></article>';
 host.append(card);
 const ctx=card.querySelector('canvas').getContext('2d'),actors=makeActors(ctx,images);
 const faces=makeTalk(ctx,images,actors,{}),night=makeNight(ctx,images);
 let age=0,clock=0,partner,shapes,reply=0,jaw=0;
 const next=card.querySelector('.next'),skip=card.querySelector('.skip');
 const replay=card.querySelector('.replay');
 let lines,index,cues,scene,needsTap,seen=new Set();
 function render(activated=false){
   const [name,text]=lines[index];
   card.querySelector('b').textContent=name;
   card.querySelector('p').textContent=text;
   card.querySelector('small').textContent=(index+1)+' / '+lines.length;
   needsTap=!activated&&voice?.locked;
   replay.hidden=!voice?.audible||needsTap;
   next.textContent=needsTap?'Listen':index===lines.length-1?'Continue':'Next  ›';
   card.style.setProperty('--accent',name===K?'#dfaaff':name===F?'#a1ebff':name===P?'#ffaddd':'#ffdb86');
   if(name!==L)partner=name;
   else if(!index)partner=lines.find(([n])=>n!==L)?.[0]||P;
   age=jaw=0;
   shapes=[];
   for(const v of text.toLowerCase().match(/[aeiouy]+|[,.!?…]/g)||[]){
     const mouth=/[ou]/.test(v)?3:/[ai]/.test(v)?2:/[ey]/.test(v)?1:0;
     shapes.push(mouth,mouth?4:0);
   }
   if(!needsTap)voice?.play(scene,index);
   faces.storyLine(shapes,name===L||partner===K?null:cues?.[index]);draw(0);
 }
 function draw(dt){
   const recording=voice?.frame();
   const waiting=needsTap||recording?.waiting;
   clock+=dt;
   if(!waiting)age+=dt;
   if(!waiting&&lines[index][2]==='pop'){
     for(const at of [.10,.44])if(age-dt<at&&age>=at)sound('pop');
   }
   const her=lines[index][0]===L;
   const beat=recording?.beat??Math.min(1,age/Math.max(1.45,shapes.length*.113));
   const active=!waiting&&beat<1;
   const mouth=active&&!her?(recording?.mouth??Math.sin(beat*shapes.length*Math.PI*.5)**2):0;
   jaw+=(Math.sqrt(mouth)-jaw)*(1-Math.exp(-dt*24));
   reply+=((her?0:1)-reply)*(1-Math.exp(-12*dt));
   ctx.setTransform(1.25,0,0,1.25,0,0);ctx.clearRect(0,0,1280,480);
   // Keep layered features opaque. The characters react to the speaker
   // through movement, with the speaker's colour on the dialogue frame.
   ctx.save();ctx.translate(15,-77);
   faces.storyFace(dt,beat,her&&active,partner===K,recording?.mouth,waiting);
   ctx.restore();
   ctx.save();
   if(partner==='Lucky'){
     // Keep his eyes on Lorelei's natural upward sightline, even during his dip.
     moonGate.dragon(ctx,images['lucky-rig.png'],932-24*reply,167-4*mouth,662+reply*45,-1,clock,jaw,true);
   }else if(partner===K){
     night.owl(917,263+Math.sin(clock*3)*10,796+reply*60,clock,.22+jaw*.28,null,{jaw,listening:her});
   }else{
     actors.talkingDragon(partner===P?'bubble':partner===W?'water':'ice',clock,reply,jaw);
   }
   ctx.restore();
 }
 function open(s){
   let id=s.won?'end':level>=3?s.scene:s.room.id;
   if(level===2&&id===5){
     if(s.cleared)id='gift';
     else if(s.x>=4900&&s.ground&&!s.finish){seen.add(5);id='owls'}
   }
   if(!chapters[id]||seen.has(id))return false;
   scene=id;
   s.entered=s.t-1;seen.add(id);lines=chapters[id];cues=reactions?.[id];index=0;card.hidden=false;render();return true;
 }
 function advance(all=false){
   voice?.stop();
   onRead();
   if(!all&&(needsTap||++index<lines.length)){render(true);return}
   card.hidden=true;onClose();
 }
 replay.onclick=()=>{voice.stop();onRead();render(true);next.focus({preventScroll:true})};
 next.onclick=()=>advance();
 skip.onclick=()=>advance(true);
 return {open,draw,reset:()=>{voice?.stop();seen.clear();card.hidden=true},get active(){return !card.hidden},key(e){
   if(!['Space','Enter','Escape','ArrowRight'].includes(e.code))return;
   if(e.code==='Enter'&&(e.target===skip||e.target===replay))return;
   e.preventDefault();if(!e.repeat)advance(e.code==='Escape');
 }};
}
