// A short pause for a conversation. The local mouth rig follows authored speech beats.
// The platform simulation is suspended until this scene is closed.
(()=>{
const {PI,sin,cos,min,max}=Math;
const ease=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
const chats={
  bubble:[
    [['How high can we bounce?', 'Past the stars! Hold Bounce to float!', 'Whee! That tickles!'],
     [[0,3,1,2,0,1,3,2,1],[1,3,1,2],[6,2,5,1,2,1,3,0]]],
    [['How do we stop Nightfeather?', 'Send his purple spells back!', 'My wand is ready!'],
     [[6,1,2,0,1,3,2],[1,2,1,3],[3,1,5,2,7,0]]]
  ],
  ice:[
    [['Frost, can we cross the lake?', 'Tap Freeze. I’ll make an ice path!', 'Ready, set… slide!'],
     [[0,1,3,1,2,1,2],[1,2,1,3],[6,2,1,0,4,7,5]]],
    [['Can we fly off the ramp?', 'Skate up fast, then call Pip!', 'He can float us across!'],
     [[6,3,0,2,1,3,1],[1,3,1,2],[5,1,2,0,1,7,1]]]
  ],
  water:[
    [['Splash, can you lift me up?', 'Stand still for a spout. Move to surf!', 'Race you to the bridge!'],
     [[0,2,1,3,1,2,3],[2,3,1,2],[6,1,2,1,0,7,5]]],
    [['How do we cross that gap?', 'My spout can raise the water!', 'Then Frost can freeze it!'],
     [[6,1,3,1,2,1,3],[1,3,1,2],[0,1,7,2,1,5,1]]]
  ]
};
window.makeTalk=(c,images,actors,helpers)=>{
  const {text,box,glow,colors,names}=helpers;
  const heads=images['expressions.png'],body=images['cast-hero.png'];
  const counts={bubble:0,ice:0,water:0};
  let data,who,page,age,time,reaction;
  function begin(type,meeting=false){
    reaction=undefined;
    who=type;page=time=age=0;
    pose={speak:1,energy:0,mouth:0,purse:0,grin:.6,gaze:.4,raise:.24,
          dragon:0,from:0,reply:0};
    data=meeting?[
      ['The spell is broken, Pip!', 'I’ll share my wings. Jump twice!', 'Up to the skybridge!'],
      [[0,1,2,3,1,2,0,2,1],[0,1,2,3],[0,2,5,1,3,2,0]]
    ]:chats[type][counts[type]++%2];
  }
  function next(){
    if(page===2)return false;
    pose.from=pose.dragon;
    page++;age=0;return true;
  }
  // Every feature lives in the first painting's 443-pixel head coordinates.
  // The brow masks include a feathered ring of adjacent skin, so lifting a
  // brow by a few pixels reveals no second line below it.
  function feather(x,y,w,h,core=.58){
    const tile=document.createElement('canvas');
    tile.width=w;tile.height=h;
    const b=tile.getContext('2d');
    b.drawImage(heads,x,y,w,h,0,0,w,h);
    b.translate(w/2,h/2);b.scale(w/2,h/2);
    const g=b.createRadialGradient(0,0,core,0,0,1);
    g.addColorStop(0,'white');g.addColorStop(1,'transparent');
    b.globalCompositeOperation='destination-in';
    b.fillStyle=g;b.fillRect(-1,-1,2,2);
    return tile;
  }
  const browL=feather(309,148,55,37),browR=feather(362,145,33,37);
  const lidL=feather(272,636,95,92,.80),lidR=feather(361,616,58,84,.81);
  const cheek=feather(352,307,46,24,.79);
  const nearEye=new Path2D('M308 239 C308 220 320 207 334 204 Q348 201 354 224 L357 244 Q327 258 308 239Z');
  const farEye=new Path2D('M381 210 Q384 191 392 205 Q397 210 400 235 Q386 245 381 210Z');
  const blend=(a,b,u)=>a+(b-a)*u;
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function eyes(gaze,shut,raise,serious){
    c.save();c.translate(336,166-3.9*raise+3*serious);c.rotate(.24*serious);
    c.drawImage(browL,-27,-18);c.restore();
    c.save();c.translate(379,163-2.3*raise+2*serious);c.rotate(-.17*serious);
    c.drawImage(browR,-17,-18);c.restore();
    const dx=-1.1-2.4*gaze,dy=.65+4.2*gaze;
    // Rigid iris cutouts move inside the stationary painted eye sockets.
    c.save();c.clip(nearEye);
    c.fillStyle=grad(337,203,337,251,'#ab8068','#f6eae0','#f4dfcf');c.fillRect(306,198,56,62);
    c.translate(dx,dy);
    c.clip(new Path2D('M328 219 Q328 200 341 204 Q355 206 357 235 Q357 248 347 247 Q333 244 328 219Z'));
    c.drawImage(heads,326,201,32,48,326,201,32,48);
    c.restore();
    c.save();c.clip(farEye);
    c.fillStyle='#f4e6da';c.fillRect(380,198,22,47);
    c.drawImage(heads,380,195,23,47,380+.36*dx,195+.66*dy,23,47);
    c.restore();
    if(shut<.008)return;
    // The moving edge uncovers just the matching painted eyelid.
    // At full closure the original lash detail takes over.
    c.save();
    c.globalAlpha*=ease(shut/.14);
    const curve=(a,b)=>blend(a,b,shut);
    const finish=ease((shut-.71)/.29);
    const tipX=curve(351,358),tipY=curve(206,238);
    c.save();
    c.beginPath();c.moveTo(281,174);c.lineTo(380,174);
    c.lineTo(375,tipY+26*finish);c.lineTo(tipX,tipY+23*finish);
    c.bezierCurveTo(curve(340,346),curve(181,249)+17*finish,curve(313,318),curve(199,248)+16*finish,299,curve(230,242)+18*finish);
    c.lineTo(281,258);c.closePath();c.clip();
    c.drawImage(lidL,282,177);c.restore();
    c.save();
    c.beginPath();c.moveTo(374,181);c.lineTo(403,181);c.lineTo(404,curve(200,234)+15*finish);
    c.quadraticCurveTo(391,curve(188,244)+14*finish,375,curve(208,230)+14*finish);c.closePath();c.clip();
    c.drawImage(lidR,369,171,38,86);c.restore();
    c.globalAlpha*=1-ease((shut-.7)/.16);
    c.beginPath();c.moveTo(297,curve(230,243));
    c.bezierCurveTo(curve(313,318),curve(199,248),curve(340,346),curve(181,249),tipX,tipY);
    c.bezierCurveTo(337,curve(193,256),316,curve(212,254),297,curve(230,243));
    c.fillStyle='#290a08';c.fill();
    c.beginPath();c.moveTo(381,curve(208,228));c.quadraticCurveTo(391,curve(186,244),403,curve(196,228));
    c.quadraticCurveTo(393,curve(196,251),381,curve(208,228));c.fill();
    c.restore();
  }
  function lips(open,round,smile,serious){
    // A small feathered cheek patch covers the resting lip line. One pair
    // of animated curves defines the rim, teeth occlusion and tongue mask.
    c.save();c.globalAlpha*=max(serious,ease(open/.043));
    c.save();c.translate(385,293);c.rotate(-.13);
    c.drawImage(cheek,-33,-15,66,30);c.restore();
    c.save();c.translate(385+11*round,289+round*4-open*4+5*serious);c.rotate(-.13);
    const half=22+3.65*smile-14*round-3*serious;
    const arch=blend(3.7+smile*2-10.6*round,-6-3*round,serious);
    const depth=open*40+round*5;
    function shape(){
      c.beginPath();c.moveTo(-half,0);
      c.bezierCurveTo(-half*.62,arch,half*.84,arch*.52,half,0);
      c.bezierCurveTo(half*(.84+.34*round),arch+1.53*depth,-half*(.87+.19*round),arch+1.07*depth,-half,0);
      c.closePath();
    }
    shape();
    c.lineWidth=9;c.lineJoin='round';
    c.strokeStyle=grad(0,-3,0,depth+6,'#ce4b2740','#ff735956','#bb52394d');c.stroke();
    c.lineWidth=4.5+round;
    c.strokeStyle=grad(0,-3,0,depth+5,'#ce4c2ba6','#f76e52','#c05439ba');c.stroke();
    c.fillStyle=grad(-5,0,4,depth+6,'#300709','#711812','#a8432d');c.fill();
    c.save();c.clip();
    c.fillStyle=grad(-7,depth*.48,0,depth+3,'#922625','#ed8074');
    c.beginPath();c.ellipse(-half*.24,depth+1,half*.79,depth*.39+.1,.38,0,2*PI);c.fill();
    c.fillStyle=grad(-half,0,half,0,'#895242','#f1dace','#fffbef','#fff3e7','#f0dbcc','#bb8778');
    const enamel=max(0,min(8.5,depth*.60)*(1-round));
    c.beginPath();c.moveTo(-half,-4);c.lineTo(half,-4);
    c.quadraticCurveTo(half*.92,enamel+arch*.6,half*.12,enamel+arch*.6);
    c.lineTo(0,enamel+arch*.52-.9);
    c.quadraticCurveTo(-half*.66,enamel+arch*.91,-half,-2);
    c.globalAlpha*=ease((1-round)*1.7);c.fill();
    c.fillStyle=grad(0,1,0,7,'#6d170a8c','#9e473100');c.fill();
    c.restore();
    shape();c.strokeStyle='#762313cf';c.lineWidth=1.4;c.stroke();
    c.fillStyle='#ffe3c5ed';c.beginPath();c.ellipse(half*.29,depth*.99+arch*.65+2.1,2.1,.94,-.08,0,PI*2);c.fill();
    c.restore();c.restore();
  }
  const vowels=[
    [0,0,.6],[.39,.06,.86],[.97,0,1],[.37,1,.02],[.09,.05,.78],
    [.93,.06,1],[.05,.01,.42],[.75,.01,.91]
  ];
  // Timed exposure sheets for listening only. Each pair holds a complete
  // painted head until the given time in seconds. The first cell and the
  // blink are also the sources for the live speaking rig.
  const beats={
    grin:[[.68,1]],
    wonder:[[.58,3]],
    delight:[[.21,3],[.53,2],[.84,1]],
    laugh:[[.16,1],[.54,5],[.72,2],[.92,1]],
    lookDown:[[.07,4],[.69,6],[.76,4]],
    resolve:[[.47,7],[.66,1]]
  };
  let pose;
  function portrait(t,p,beat,speaking,dt,serious=false,voice,waiting=false){
    const sequence=data[1][p],u=beat*(sequence.length+1);
    const k=Math.floor(u),amount=ease(u-k);
    const a=vowels[sequence[k-1]??0],b=vowels[sequence[k]??0];
    // The prototype still uses its original, unscripted reactions.
    const surprise=serious||reaction!==undefined?0:sin(PI*ease(age/.91));
    const elapsed=age-(reaction?.start??0);
    const expression=!waiting&&!serious&&!speaking&&elapsed>=0&&beats[reaction?.name]?.find(([until])=>elapsed<until)?.[1];
    // The recorded amplitude controls the jaw. Keep the vowel shapes
    // for lip rounding, including the silent fallback in the prototype.
    const open=speaking?(voice??blend(a[0],b[0],amount))*(serious?.75:1):.24*surprise;
    const round=speaking?blend(a[1],b[1],amount)*(voice??1):.66*surprise;
    const smile=speaking?blend(a[2],b[2],amount):.62;
    // Keep damping state over a page turn, even when a child skips
    // partway through a syllable or interrupts a reaction.
    function follow(key,target,speed=11){
      return pose[key]=blend(pose[key],target,1-Math.exp(-speed*dt));
    }
    const speak=follow('speak',Number(speaking),10);
    const energy=follow('energy',speaking?sin(beat*PI):0,14);
    const mouth=follow('mouth',open,38),purse=follow('purse',round,36);
    const grin=follow('grin',smile,31);
    const blinkTime=(t+.1)%3.15;
    const blink=ease(blinkTime/.076)*(1-ease((blinkTime-.099)/.104));
    const eyeLine=follow('gaze',.34+.12*sin(t*2.63)+.22*energy+.15*(1-speak),16);
    const lift=follow('raise',.22+.35*mouth+.47*purse+.12*sin(t*6),22);
    const lean=energy*13-(1-speak)*7;
    const bounce=energy*sin(t*10.3)*2.1+(expression===5?4*sin((elapsed-.16)*PI*4/.38):0);
    const headY=-119-bounce*.6;
    const angle=-.011+.021*sin(4*t)+.024*energy*sin(t*6)+.018*purse;
    const headX=-18+lean*.47;
    c.save();c.translate(363+lean*.47,492+sin(t*3.8)*3.5+bounce);
    c.rotate((speak-.5)*.037+.013*sin(t*4));
    c.save();c.translate(headX,headY);c.rotate(angle);
    c.translate(-83,-132);c.rotate(-.46+.068*sin(t*4-.6));
    c.drawImage(body,830,30,464,337,-229,-69,264,181);c.restore();
    c.save();c.translate(-27,-110);c.rotate(-.39+sin(t*4.9)*.09);
    c.drawImage(body,732,472,556,214,-277,-22,282,89);c.restore();
    // The forearm follows its own sleeve, with the bracer over the seam.
    function restingArm(x,y,angle,scale){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
      c.drawImage(body,96,834,222,306,-48,-36,94,166);
      c.translate(-18,103);c.rotate(.02-.055*energy);
      c.drawImage(body,516,816,231,338,-32,-29,106,155);c.restore();
    }
    restingArm(42,-80-3*speak-2*energy,-.43-.09*speak-.10*energy-.025*sin(t*5),.94);
    // The collar opening belongs behind the moving neck. Trace the front
    // fold in torso coordinates so it stays attached when Lorelei nods.
    const torso=()=>c.drawImage(body,42,388,363,399,-137,-157,249,275);
    function collar(){
      c.moveTo(-53,-157);c.lineTo(-53,-143);
      c.bezierCurveTo(-34,-140,-15,-131,-2,-125);
      c.bezierCurveTo(15,-124,27,-126,29,-133);
      c.quadraticCurveTo(30,-137,31,-157);c.closePath();
    }
    c.save();c.beginPath();c.rect(-58,-157,100,38);c.clip();torso();c.restore();
    c.save();c.translate(headX,headY);c.rotate(angle);
    c.translate(-145,-223);c.scale(250/443,250/443);
    if(expression){
      const x=Math.round(expression%4*heads.width/4),y=expression>=4?444:0;
      c.drawImage(heads,x,y,443,443,0,0,443,443);
    }else{
      c.drawImage(heads,0,0,443,443,0,0,443,443);
      eyes(eyeLine,blink,lift,Number(serious));
      lips(mouth,purse,grin,Number(serious));
    }
    c.restore();
    c.save();c.beginPath();c.rect(-138,-158,251,277);collar();c.clip('evenodd');torso();c.restore();
    restingArm(-68,-92-2*energy,.03+.055*cos(t*4)+.09*energy,1);
    c.restore();
  }
  function draw(dt){
    age+=dt;time+=dt;let t=time+1;
    let line=data[0][page],her=page!==1,talk=ease(age/.28);
    // Give Lorelei a quicker pickup. Reading and advancing stay player-paced.
    const start=her?.13:.26;
    const duration=her?max(1.41,line.length*.063):max(1.66,line.length*.074);
    const beat=min(1,max(0,(age-start)/duration));
    // Ease out of an interrupted reply from the exact pose on the last frame.
    const speaking=age>start&&beat<1;
    const chat=pose.dragon=blend(pose.from,her?0:1,talk);
    const mouth=pose.reply=blend(pose.reply,speaking&&!her?.5+.5*sin(age*18.4):0,1-Math.exp(-38*dt));
    box(0,0,1280,720,0,'rgba(8,6,43,.68)');
    glow(348,368,310,'#9a63f4',.52-.28*chat);
    glow(865,307,321,colors[who],.16+.24*chat);
    c.save();c.beginPath();c.rect(0,0,1280,513);c.clip();
    portrait(t,page,beat,her,dt);
    actors.talkingDragon(who,t,chat,mouth,77);
    c.restore();
    box(103,489,1074,186,36,'#171437f5','#ffe0aa',3);
    box(her?177:816,461,249,55,26,her?'#ffd775':colors[who]);
    text(her?'Lorelei':names[who],her?301:940,489,28,'#201732');
    text(line,640,560,line.length>33?34:40,'#fff6df');
    for(let j=0;j<3;j++)box(578+44*j,617,j===page?35:21,10,5,j===page?'#ffda75':'#777199');
    text(page===2?'Play  ›':'Next  ›',1066,624,25,'#ffe592');
    text('Tap or press Space',280,624,22,'#c7c3eb');
    box(1182,25,66,66,33,'#141331ca','#ffffff77',2);
    text('×',1215,55,44,'#fff');
  }
  // The standalone chapters supply their own script and stage layout.
  // Keep the same facial rig and retain its damping across lines.
  function storyLine(shapes,name){
    if(!pose)begin('bubble');
    // Leave time for a punchline to land before the giggle.
    reaction=name?{name,start:name==='laugh'?min(1.6,shapes.length*.074):.26}:null;
    age=0;data=[[],[shapes]];
  }
  function storyFace(dt,beat,speaking,serious,voice,waiting){
    if(!waiting)age+=dt;
    time+=dt;
    portrait(time+1,0,beat,speaking,dt,serious||reaction?.name==='concern',voice,waiting);
  }
  return {begin,next,draw,storyLine,storyFace};
};
})();
/* Built-in Imagegen, expressions.png
Edit this original game character artwork into a high-quality animated facial expression sprite sheet. The reference girl's face, clothing, hair and art style must be recognizable. Create 8 painted HEADS ONLY of the very same heroine, in a strict 4 column by 2 row grid, 2:1 landscape image. EACH CELL contains one complete isolated FLOATING HEAD cutout including a short rounded neck and golden hair tie with NO long ponytail, NO torso, NO clothes below neck. The long trailing ponytail attaches separately in the game. Face is angled in a charming three-quarter view to screen RIGHT, both eyes seen looking to the right at a flying companion just above eye level. Match exactly the reference upturned little nose, warm tan skin and freckles, huge jewel-like warm brown eyes with delicate lashes and catchlights, glossy dark brown curls and loose fringe swept in the same style, high dark brown hair tie with gold trim at crown. Rich detailed fantasy gouache storybook painting, warm lights, violet reflected rim shading, tiny freckles, pink rosy round cheeks. Design for talking in animation, faces identical scale, angle, features, centered in each cell with clear generous transparent margins. 
Top row from left to right: 1. closed-mouth attentive soft smile with alert brows, 2. smiling slightly parted mouth showing tiny upper teeth saying 'ee', 3. wide happy open mouth mid 'ah' with teeth and tongue visible, 4. curious small round 'ooh' mouth raised surprised eyebrows looking a little up. 
Bottom row left to right: 5. serene blink with eyes CLOSED and closed lips, 6. very happy giggle BOTH EYES squeezed CLOSED with delighted open mouth, 7. curious thoughtful eyebrows and closed-mouth smile with eyes glancing DOWN toward lower right, 8. determined and confident excited victory call with a wide grin and slanted expressive brows looking straight right. No text, no numbers, no divider lines, no shadow on background. Transparent background.
*/
