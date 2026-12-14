// Coordinates on the stage are relative to the center of the cuirass.
// The two wings use mirrored bone coordinates but separate painted feathers.
(()=>{
  const {PI,sin,cos,max,min,pow}=Math, TAU=PI*2;
  const unit=x=>max(0,min(1,x)), cycle=x=>x-Math.floor(x);
  const star=new Path2D('M0 -1 Q.047 -.1 .72 0 Q.06 .04 0 1 Q-.06 .045 -.72 0 Q-.055 -.08 0 -1');
  window.makeNight=(c,images)=>{
    const atlas=images['night.png'];
    // source rectangle followed by its pivot on the source
    const head=[171,296,437,377,373,602],body=[811,298,547,375,979,452];
    const foot=[199,676,328,410,426,768],quill=[932,675,266,411,1066,880];
    function part([x,y,w,h,px,py]){
      c.drawImage(atlas,x,y,w,h,x-px,y-py,w,h);
    }
    function pose(x,y,a,sx=1,sy=sx){
      c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);
    }
    // The covert feathers on the upper arm overlap the base of the primaries.
    // Prepare the two cutouts once to keep the joints hidden through the stroke.
    function wingParts(side){
      const yy=114;
      const layers=[false,true].map(tip=>{
        const canvas=document.createElement('canvas');
        canvas.width=660;canvas.height=295;
        const b=canvas.getContext('2d');
        b.save();b.translate(64,0);b.scale(side,1);
        b.drawImage(atlas,side>0?775:16,0,660,295,side>0?-64:-596,0,660,295);
        b.restore();
        b.globalCompositeOperation='destination-in';
        const mask=tip?b.createLinearGradient(189,0,212,0):b.createLinearGradient(303,0,343,0);
        mask.addColorStop(0,tip?'transparent':'white');mask.addColorStop(1,tip?'white':'transparent');
        b.fillStyle=mask;b.fillRect(0,0,660,295);
        return canvas;
      });
      return {side,layers,yy};
    }
    const far=wingParts(-1),near=wingParts(1);
    const lights=new Map();
    function light(x,y,rx,ry,color,strength){
      if(strength<.005)return;
      if(!lights.has(color)){
        const a=document.createElement('canvas');a.width=a.height=192;
        const g=a.getContext('2d'),f=g.createRadialGradient(96,96,0,96,96,96);
        for(const [r,alpha] of [[0,'ff'],[.19,'aa'],[.42,'53'],[.73,'15'],[1,'00']])f.addColorStop(r,color+alpha);
        g.fillStyle=f;g.fillRect(0,0,192,192);lights.set(color,a);
      }
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=unit(strength);
      c.drawImage(lights.get(color),x-rx,y-ry,rx*2,ry*2);c.restore();
    }
    function glint(x,y,r,t,color='#fff9d2'){
      if(r<.6)return;
      pose(x,y,t,r);
      c.fillStyle=color;c.fill(star);
      c.rotate(.785);c.scale(.47,.47);c.fillStyle='#fffaff';c.fill(star);
      c.restore();
    }
    function wing({side,layers,yy},phase,p,t,{bank,glide,dive,warn,hit}){
      const s=side,theta=phase+.065*s;
      // The leading edge drives the stroke. The wing folds on recovery, and
      // the wrist lags the shoulder before fanning the long feathers outward.
      const stroke=(1-.91*glide)*(1-.91*dive)*(1-.75*warn)*(1-.6*hit);
      const lift=sin(theta),returning=cos(theta),inside=max(0,s*bank);
      // On the inside of the turn the wrist bends, shortening the span.
      // Keep the shoulder attached through the V-shaped diving silhouette.
      const spread=-.12-.095*s-(.51-.1*p)*lift*stroke-.10*p+.08*glide;
      const brace=spread+warn*(-.765-spread+.041*sin(theta*1.6));
      const shoulder=brace+dive*(-.93-brace+.025*sin(theta*.8))+.35*hit;
      const wrist=(.226*cos(theta-.36)+.072*sin(2*theta))*stroke-.066
        +.16*glide+.125*inside+.235*warn-.38*dive-.24*hit;
      const length=(s<0?.954:1.049)*(1-.084*stroke*max(0,returning))
        *(1-.12*inside-.21*dive+.035*warn);
      const breadth=.93+stroke*(-.114*returning+.048*lift)-.135*dive;
      pose(s<0?-91:91,s<0?-59:-62,0,s*length,breadth);
      c.rotate(shoulder);
      if(s<0)c.globalAlpha*=.97;
      const joint=171,up=-68;
      c.save();c.translate(joint,up);c.rotate(wrist);
      c.drawImage(layers[1],-64-joint,-yy-up);
      if(p>.02){
        for(let j=0;j<7;j++){
          const u=cycle(t*(.85+.058*j)+j*.618);
          const px=146+u*245,py=80+96*sin(j*1.13)-67*u;
          const r=sin(PI*u)*p;
          light(px,py,54,43,'#a31dff',.48*r);
          glint(px,py,16*r,t*.9+j,'#ff99fa');
        }
      }
      c.restore();
      c.drawImage(layers[0],-64,-yy);
      glint(152,-76,6+11*pow(.5+.5*cos(phase+1.3*s),6),-.14);
      c.restore();
    }
    function talon(near,phase,p,t,{glide,dive,warn,hit}){
      const s=near?1:-1;
      const tuck=.15+.12*sin(phase-.64)*(1-glide)+.054*cos(t*3.7+s)
        +.54*glide*(1-dive)+.39*warn-.43*dive+.26*hit;
      const angle=(near?-.32+.28*p:.045+.37*p)-tuck;
      pose((near?70:-52)-18*dive,(near?100:97)-33*tuck,angle,near?.631:.56);
      part(foot);c.restore();
    }
    // Each turn of the conjuring spiral is drawn on the appropriate side
    // of the feather so the light threads pass in front of and behind it.
    function coil(x,y,r,h,t,p,front){
      for(let j=0;j<3;j++){
        const phase=t*4.2+j*TAU/3;
        if((sin(phase)>=0)!==front)continue;
        const xx=r*cos(phase),yy=h*sin(phase)-.24*xx;
        c.save();c.translate(x,y);c.globalAlpha*=p;
        const line=new Path2D();
        let u=0;
        for(let n=0;n<=12;n++){
          const a=phase-n*.13;
          const q=r*cos(a);
          u=h*sin(a)-q*.24;
          line[n?'lineTo':'moveTo'](q,u);
        }
        const g=c.createLinearGradient(xx,yy,r*cos(phase-1.56),u);
        g.addColorStop(0,'#fff0ff');g.addColorStop(.32,'#f98effd9');g.addColorStop(1,'#b77cff00');
        c.lineCap='round';c.strokeStyle=g;c.lineWidth=r*.031;c.stroke(line);
        light(xx,yy,r*.48,r*.48,'#fd4af2',.94);
        glint(xx,yy,r*.14,-.18,'#fff6ff');c.restore();
      }
    }
    function feather(x,y,h,t,angle=0){
      if(!(h>0))return;
      pose(x,y,angle,h/394);
      c.imageSmoothingQuality='high';
      const pulse=.5+.5*sin(4.5*t);
      light(0,3,177,291,'#9222ff',.68+.16*pulse);
      light(0,-23,116,209,'#ff65f6',.35+.24*pulse);
      coil(0,21,127,42,t,.78,false);
      c.save();c.rotate(-.257+.058*sin(t*3.52));part(quill);
      light(55,-78,87,107,'#e333ff',.61+.33*pulse);
      glint(55,-88,17+22*pulse,t*.37,'#fff2eb');
      glint(-42,23,25-15*pulse,.26,'#ffe2ff');
      c.restore();
      coil(0,21,127,42,t,.78,true);
      for(let i=0;i<8;i++){
        const v=cycle(i*.68+t*.61);
        const q=sin(i*4.37+t+2*v)*104,yy=178-349*v;
        glint(q,yy,(8+8*sin(i*2.9))*sin(v*PI),i+v,i%2?'#ffdc92':'#febafa');
      }
      c.restore();
    }
    // Eyelids follow the original painted sockets, including the foreshortened
    // far eye. Keep the beak and brow in front when the lids meet.
    const eyes=[
      [-110,-72,new Path2D('M-126 -91 Q-105 -84 -94 -64 L-98 -54 Q-129 -50 -126 -91Z')],
      [-6,-84,new Path2D('M-41 -68 Q-30 -101 18 -108 C33 -71 -5 -48 -41 -68Z')]
    ];
    // Dialogue only. Swing the mandible about the hinge behind the hook.
    // Work in the painted head's atlas coordinates to preserve the feather line.
    const hook=new Path2D('M272 569 Q274 532 294 529 Q318 527 340 580 Q306 562 292 609 Q275 597 272 569Z');
    const bill=new Path2D('M294 582 Q316 568 339 577 C334 589 314 601 295 591 Q292 589 294 582Z');
    function speak(open){
      if(open<.018)return;
      c.save();c.translate(-head[4],-head[5]);
      const angle=.86*open, x=337-41*cos(angle)+5*sin(angle),y=578+41*sin(angle)+5*cos(angle);
      c.save();c.shadowColor='#4c1825';c.shadowBlur=5;c.shadowOffsetY=2;
      c.beginPath();c.moveTo(290,583);c.quadraticCurveTo(310,560,338,576);
      c.quadraticCurveTo(343,580+18*open,x+7,y+6);c.quadraticCurveTo(x-5,y+2,289,592);c.closePath();
      const inside=c.createLinearGradient(306,576,310,y+5);
      inside.addColorStop(0,'#190e1a');inside.addColorStop(.62,'#531624');inside.addColorStop(1,'#c15647');
      c.fillStyle=inside;c.fill();c.restore();
      c.save();c.clip();c.fillStyle='#e5836b';
      c.beginPath();c.ellipse(x+8,y-1,12,5,-angle+.2,0,TAU);c.fill();c.restore();
      c.save();c.translate(337,578);c.rotate(-angle);c.translate(-337,-578);
      const gold=c.createLinearGradient(296,587,337,581);
      gold.addColorStop(0,'#ffe078');gold.addColorStop(.18,'#e7941f');
      gold.addColorStop(.67,'#a34d0d');gold.addColorStop(1,'#522010');
      c.fillStyle=gold;c.fill(bill);c.strokeStyle='#54200e';c.lineWidth=2;c.stroke(bill);
      c.clip(bill);c.globalAlpha=.45;
      c.drawImage(atlas,301,549,22,20,291,572,50,27);c.globalAlpha=.82;
      c.beginPath();c.moveTo(297,585);c.quadraticCurveTo(310,577,328,578);
      c.strokeStyle='#ffc95b';c.stroke();c.restore();
      c.clip(hook);c.drawImage(atlas,268,522,80,94,268,522,80,94);
      c.restore();
    }
    function gaze(t,p,warn,hit,squint){
      const tick=cycle((t+.96)/3.79);
      const blink=max(squint,unit(hit*1.7),pow(max(0,1-Math.abs(tick-.5)*37),1.3)*(1-warn));
      if(warn>0)light(-53,-74,313,24,'#ff2468',warn*(1-blink));
      for(const [ex,ey,shape] of eyes){
        if(blink>0){
          c.save();c.clip(shape);
          const y=ey-25+51*blink;
          c.translate(ex,y);c.rotate(ex < -60 ? .37 : -.27);c.translate(-ex,-y);
          const shade=c.createLinearGradient(ex,y-33,ex,y);
          shade.addColorStop(0,'#3b2038');shade.addColorStop(.74,'#99594d');shade.addColorStop(1,'#d59268');
          c.fillStyle=shade;c.fillRect(ex-48,y-86,96,86);
          c.fillStyle='#2b102f';c.beginPath();c.moveTo(ex-46,y-10);c.quadraticCurveTo(ex,y-4,ex+46,y-10);c.lineTo(ex+46,y-4);c.quadraticCurveTo(ex,y+4,ex-46,y-4);c.fill();c.restore();
        }
        const glare=warn*(.87+.13*sin(t*19)),awake=1-blink;
        light(ex,ey,56,42,'#af1fff',(.22+.62*p)*awake);
        light(ex,ey,90+76*warn,9+4*warn,'#ef7aff',(.76*p+.84*glare)*awake);
        light(ex,ey,64,44,'#ff5229',glare*awake);
        glint(ex,ey,26*glare*awake,-.26,'#fff7c5');
      }
    }
    const gem=new Path2D('M0 -64 L44 -6 37 19 0 57 -37 19 -44 -6 Z');
    const facets=[
      new Path2D('M0 -64 L-44 -6 -14 -9 0 -24Z'),
      new Path2D('M0 -64 L-14 -9 44 -6Z'),
      new Path2D('M-14 -9 L0 57 37 19 44 -6Z'),
      new Path2D('M-14 -9 L0 57 -37 19 -44 -6Z'),
      new Path2D('M0 -24 L17 -6 0 26 -14 -9Z')
    ];
    const sealed=['#d993ff','#9965fa','#321264','#6734ad','#c584ff'];
    const unsealed=['#fffde1','#ffdc53','#ff870e','#ffbe10','#ffffe8'];
    function crown(t,open,hit){
      const pulse=.5+.5*sin(t*7),shine=open*(.82+.18*pulse);
      pose(-72,-165-37*open,-.075,.69+.43*open+.045*shine);
      light(0,0,224,210,'#ff9b13',.91*shine);
      light(0,-3,140,139,'#ffd02b',.61*open);
      c.lineJoin='round';c.strokeStyle='#441b33';c.lineWidth=22;c.stroke(gem);
      c.strokeStyle='#ffcc58';c.lineWidth=12;c.stroke(gem);
      c.strokeStyle='#763838';c.lineWidth=4;c.stroke(gem);
      c.fillStyle='#481869';c.fill(gem);
      for(let i=0;i<facets.length;i++){
        c.fillStyle=sealed[i];c.fill(facets[i]);
        if(open>0){
          c.save();c.globalAlpha*=open;c.fillStyle=unsealed[i];c.fill(facets[i]);c.restore();
        }
      }
      if(open>0){
        light(0,-11,78,108,'#fff681',shine);
        light(0,-9,199,12,'#ffe255',shine);
        glint(-6,-9,(34+28*pulse)*open,t*.67);
        glint(-27,-36,24*open,-.46);
      }
      light(0,0,144,133,'#ffb7da',hit);
      c.restore();
    }
    function owl(x,y,w,t,power=0,flight,speech){
      if(!(w>0))return;
      const p=unit(power),phase=t*7.7+.11*sin(t*3.48),beat=sin(phase-.43);
      const glow=.5+.5*sin(t*4.13);
      const bank=max(-1,min(1,flight?.bank||0)),dive=unit(flight?.dive||0);
      const warn=unit(flight?.warn||0)*(1-dive),open=unit(flight?.open||0);
      const hit=unit(flight?.hit||0),glide=unit(Math.abs(bank)*1.35);
      const motion={bank,dive,warn,hit,glide};
      const hovering=(1-glide)*(1-dive);
      pose(x,y,0,w/1310);c.imageSmoothingQuality='high';
      light(0,0,552,416,'#732dff',.28+.32*p);
      c.translate(-5*cos(phase)*hovering+24*hit,11*beat*hovering+3*sin(t*2.5)-32*hit);
      c.rotate(-.05+.043*sin(phase+.6)*hovering+.112*p+.30*bank+.19*hit);
      wing(far,phase,p,t,motion);
      wing(near,phase,p,t,motion);
      talon(false,phase,p,t,motion);
      const jewelX=-49,jewelY=-2;
      if(p>.01)coil(jewelX,jewelY,104+69*p,53+25*p,t,p,false);
      c.save();c.scale(.89,.89);part(body);c.restore();
      talon(true,phase,p,t,motion);
      // Keep the gaze steady while the breastplate rolls under the head.
      const cant=.035+.067*sin(t*2.24)-.042*sin(phase+.6)*hovering-.17*p
        -.215*bank-.075*warn+.137*hit;
      const jaw=unit(speech?.jaw||0),listen=speech?.listening?1:0;
      pose(-29-15*p-6*dive,-107-4*beat*hovering-.6*glow-8*p+14*warn+10*dive-13*hit-6*jaw,cant+.044*jaw-.06*listen,.675);
      part(head);
      speak(jaw);
      gaze(t,p,warn,hit,speech ? .10+.18*listen+.09*cos(3*t)-.09*jaw : 0);
      if(flight)crown(t,open,hit);
      glint(-154,-185,22*pow(.5+.5*sin(t*2.13),5),-.55);
      c.restore();
      light(jewelX,jewelY,107+100*p,109+96*p,'#d825ff',.41+.19*glow+.55*p);
      glint(jewelX,jewelY,13+6*glow+18*p,t*.48,'#fff4fa');
      if(p>.01){
        light(jewelX,jewelY,311,27,'#eb70ff',p*.72);
        coil(jewelX,jewelY,104+69*p,53+25*p,t,p,true);
        for(let i=0;i<15;i++){
          const u=cycle(t*1.27+i*.618),a=i*2.41-u*1.18;
          const xx=jewelX+(1-u)*331*cos(a),yy=jewelY+(1-u)*218*sin(a);
          glint(xx,yy,sin(PI*u)*p*(9+9*sin(i)),a,'#ffc8ff');
        }
      }
      c.restore();
    }
    return {owl,feather};
  };
})();
/* Built-in Imagegen prompt for night.png
Use case: precise-object-edit. Create an alpha-transparent 2D hand-painted game animation PARTS ATLAS of the original armored owl at right in the supplied fantasy platform game painting. Repaint his individual components for independent joints. King Nightfeather faces LEFT in three-quarter view. Strictly match this particular painting, jewel-toned digital gouache, exquisite, charming and intimidating fantasy storybook villain, sunset rim light glinting on luminous engraved antique gold armor, rich dark indigo plumage highlighted with lilac and ultramarine, creamy white facial down, intense glowing violet amethyst eyes, a sculptural golden crescent brow crown. Gorgeous confident brushwork, layered detailed individual feathers, bold legible silhouettes, warm glints at top left.
Exactly SIX isolated pieces on a genuinely transparent background in a rectangular layout of TWO EQUAL COLUMNS and THREE EQUAL ROWS, each piece fully inside its own cell with wide clear margins for cutting. Nothing touches or overlaps. All six large and beautifully finished. No grid or lines. No extra objects.
TOP LEFT: Only one broad majestic OUTSTRETCHED owl wing extending horizontally toward screen LEFT, rounded armored shoulder joint at RIGHT, arched golden leading edge, fan of long pointed layered dark violet flight feathers tapering gently out towards the left. 
TOP RIGHT: The matching opposite broad OUTSTRETCHED wing extending horizontally toward screen RIGHT, armored shoulder joint at LEFT. Beautiful swept, wide and horizontal pair of wings.
MIDDLE LEFT: Only the owl king's HEAD completely detached, with full cheeks, piercing purple eyes, golden swept horned crown, dark deep-blue head tufts and gold hooked beak, facing mostly toward viewer but clearly glancing screen LEFT, both eyes visible with gleaming catchlights. No neck or chest. 
MIDDLE RIGHT: Only the plump ornate armored owl TORSO with its attached sweeping tail feathers trailing to lower right, facing slightly LEFT, large beautiful brilliant violet diamond amethyst centerpiece in a circular astronomical gold breastplate. NO head, NO legs or feet, NO wings.
BOTTOM LEFT: Only ONE short detached owl leg with embossed engraved golden armor, round top joint, powerful gold foot with curled dark talons reaching diagonally down and LEFT.
BOTTOM RIGHT: One spectacular upright magical violet FEATHER collectible, curling like a gentle S, elegant pointed feather at top with arcing tip, gold quill at bottom, glowing amethyst center, brilliant hot lavender pink enchanted edges and a few tiny star highlights, clearly readable at small scale. Tall and narrow. No other decorations outside silhouette.
No assembled character, no scenery or floor, no labels or text. No background glow, cast shadows or silhouettes outside the objects. Real transparency around the six parts.
*/
