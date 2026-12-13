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
    function wing({side,layers,yy},phase,p,t){
      const s=side,theta=phase+.065*s;
      // The leading edge drives the stroke. The wing folds on recovery, and
      // the wrist lags the shoulder before fanning the long feathers outward.
      const lift=sin(theta),returning=cos(theta);
      const shoulder=-.085-.127*s-(.435-.116*p)*lift-.155*p;
      const wrist=.226*cos(theta-.36)-.054+.072*sin(2*theta);
      const length=(s<0?.954:1.049)*(1-.084*max(0,returning));
      const breadth=.93-.114*returning+.048*lift;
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
    function talon(near,phase,p,t){
      const s=near?1:-1;
      const tuck=.15+.12*sin(phase-.64)+.054*cos(t*3.7+s);
      pose(near?70:-52,(near?100:97)-17*tuck,near?-.32-tuck+.28*p:.045-tuck+.37*p,near?.631:.56);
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
    function owl(x,y,w,t,power=0){
      if(!(w>0))return;
      const p=unit(power),phase=t*7.7+.11*sin(t*3.48),beat=sin(phase-.43);
      const glow=.5+.5*sin(t*4.13);
      pose(x,y,0,w/1310);c.imageSmoothingQuality='high';
      light(0,0,552,416,'#732dff',.28+.32*p);
      c.translate(-5*cos(phase),11*beat+3*sin(t*2.5));
      c.rotate(-.05+.043*sin(phase+.6)+.132*p);
      wing(far,phase,p,t);
      wing(near,phase,p,t);
      talon(false,phase,p,t);
      const jewelX=-49,jewelY=-2;
      if(p>.01)coil(jewelX,jewelY,104+69*p,53+25*p,t,p,false);
      c.save();c.scale(.89,.89);part(body);c.restore();
      talon(true,phase,p,t);
      // Keep the gaze steady while the breastplate rolls under the head.
      const cant=.035+.067*sin(t*2.24)-.042*sin(phase+.6)-.17*p;
      pose(-29-15*p,-107-4*beat-.6*glow-8*p,cant,.675);
      part(head);
      for(const [ex,ey] of [[-110,-72],[-6,-84]]){
        light(ex,ey,56,42,'#af1fff',.26+.71*p);
        if(p>.1)light(ex,ey,90,9,'#ef7aff',.86*p);
      }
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
