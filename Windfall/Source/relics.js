// The portal opening is transparent in relics.png. Its painted stonework
// stays fixed while the light below revolves around the vanishing point.
(()=>{
  const {sin,cos,PI,min,max,pow}=Math,TAU=2*PI;
  const sat=x=>min(1,max(0,x));
  const twinkle=new Path2D('M0 -1 Q.06 -.07 .76 0 Q.08 .048 0 1 Q-.068 .05 -.76 0 Q-.08 -.055 0 -1');
  const star=new Path2D('M0 -1 L.29 -.32 .98 -.26 .46 .17 .6 .83 0 .48 -.60 .83 -.46 .17 -.98 -.26 -.29 -.32Z');
  const arch=new Path2D('M-44 -30V-143 C-44 -205 44 -205 44 -143V-30Z');
  const rim=new Path2D('M-41 -31V-141 C-41 -201 42 -201 42 -141V-31');
  const amulet=new Path2D('M353 788L320 838 279 847 300 892 245 889 231 930 253 974 211 999 252 1019 225 1058 261 1132 354 1183 458 1136 485 1055 464 1015 517 997 465 977 485 928 468 880 420 893 440 844 399 836 370 788Z');
  const amber=['#37153b','#8e291d','#e96a1b','#ffbf3d','#fff59a','#fffce4'];
  const blue=['#131750','#4531ac','#1774ed','#2fe6ff','#a4fff8','#feffff'];
  function sheet(width,height,paint){
    const tile=document.createElement('canvas');
    tile.width=width;tile.height=height;
    const g=tile.getContext('2d');
    g.imageSmoothingQuality='high';paint(g);
    return tile;
  }
  // Brush the spiral currents onto a reusable texture. Their logarithmic
  // pitch gets tighter with depth; the brighter ridges turn at another rate.
  function vortex(colors,bright){
    return sheet(384,384,g=>{
      let seed=bright?3294:7295;
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      g.translate(192,192);
      if(!bright){
        const base=g.createRadialGradient(0,0,0,0,0,192);
        [0,1,2,1,0].forEach((j,i)=>base.addColorStop(i*.25,colors[j]));
        g.fillStyle=base;g.fillRect(-192,-192,384,384);
      }
      g.lineCap='round';
      for(let i=0;i<(bright?162:620);i++){
        const r=9+183*rnd(),a=TAU*Math.floor(rnd()*5)/5+1.47*Math.log(r)+.7*rnd();
        const length=.12+.74*rnd(),luminous=rnd()>.52;
        const ink=luminous?(rnd()<.41?4:3):rnd()<.5?2:0;
        g.globalAlpha=(.08+.68*pow(rnd(),2))*(bright?.81:1);
        g.fillStyle=colors[ink];
        const w=(.006+.14*pow(rnd(),3))*r;
        const d=new Path2D();
        for(let j=0;j<=22;j++){
          const u=j<=11?j/11:(22-j)/11;
          const radius=r*(1-length*.57*u)+(j<=11?1:-1)*w*sin(PI*u);
          const angle=a-length*u;
          d[j?'lineTo':'moveTo'](radius*cos(angle),radius*sin(angle));
        }
        g.fill(d);
      }
      for(let i=0;i<115;i++){
        const a=TAU*rnd(),r=17+157*rnd();
        g.save();g.rotate(a);g.translate(r,0);
        g.fillStyle=colors[5];g.globalAlpha=.32+.68*rnd();
        g.beginPath();g.ellipse(0,0,.4+rnd(),.74+3.1*rnd(),.48,0,TAU);g.fill();g.restore();
      }
    });
  }
  window.makeRelics=(c,images)=>{
    const atlas=images['relics.png'];
    const gate=[556,0,698,737],owl=[60,0,492,736],ball=[716,759,536,454];
    const lightCache=new Map();
    function pose(x,y,a=0,sx=1,sy=sx){
      c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);
    }
    function draw(g,rect){
      const [x,y,w,h]=rect;g.drawImage(atlas,x,y,w,h,x,y,w,h);
    }
    function variant(rect,filter){
      return sheet(rect[2],rect[3],g=>{
        g.translate(-rect[0],-rect[1]);g.filter=filter;draw(g,rect);
      });
    }
    const goldBall=variant(ball,'grayscale(1) sepia(1) saturate(5.4) hue-rotate(-19deg) brightness(1.32)');
    const stone=variant(owl,'grayscale(1) sepia(.47) hue-rotate(185deg) saturate(2) brightness(.62)');
    const sealed=variant(gate,'grayscale(.73) brightness(.78)');
    const sun=['#172451','#165451','#08a985','#76ffa1','#fff495','#ffffe7'];
    const currents=new Map([amber,blue,sun].map(colors=>[colors,[vortex(colors,false),vortex(colors,true)]]));
    function glow(x,y,rx,ry,color,a){
      if(a<.004||rx<=0||ry<=0)return;
      if(!lightCache.has(color))lightCache.set(color,sheet(144,144,g=>{
        const light=g.createRadialGradient(72,72,0,72,72,72);
        for(const [r,alpha] of [[0,'ff'],[.14,'b7'],[.39,'51'],[.68,'1d'],[1,'00']])light.addColorStop(r,color+alpha);
        g.fillStyle=light;g.fillRect(0,0,144,144);
      }));
      c.save();c.globalAlpha*=sat(a);c.globalCompositeOperation='lighter';
      c.drawImage(lightCache.get(color),x-rx,y-ry,rx*2,ry*2);c.restore();
    }
    function shine(x,y,r,angle=0,ink='#fffad4'){
      if(r<=.15)return;
      pose(x,y,angle,r);
      c.fillStyle=ink;c.fill(twinkle);
      c.rotate(.785);c.scale(.41,.41);c.fillStyle='#fff';c.fill(twinkle);c.restore();
    }
    function arc(x,y,r,a,b,color,width){
      c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function sentry(x,y,t,charge=0,stun=0,face=-1){
      const asleep=sat(stun*8),p=sat(charge)*(1-asleep),flash=p*p;
      const pulse=.5+.5*sin(3*t+2),scale=155/707;
      pose(x,y,0,face>0?-1:1,1);
      c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';
      glow(-21,-97,115,121,'#8513fc',.49*p);
      pose(-300*scale,-717*scale,0,scale);
      draw(c,owl);
      if(asleep){
        c.save();c.globalAlpha*=asleep;c.drawImage(stone,owl[0],owl[1]);c.restore();
      }
      c.restore();
      if(asleep){
        c.save();c.globalAlpha*=asleep;
        for(let i=0;i<3;i++){
          const a=t*4.3+TAU*i/3,x=30*cos(a),y=-157+6*sin(a);
          glow(x,y,14,13,'#ffac0d',.72);
          pose(x,y,t+i,4.65+1.19*sin(a));c.fillStyle='#ffcf38';c.fill(star);
          c.strokeStyle='#fff7c6';c.lineWidth=.22;c.stroke(star);c.restore();
        }
        c.restore();
      }
      for(const [ex,ey] of [[-22.4,-115],[-4.6,-117.2]]){
        glow(ex,ey,12+15*p,10+14*p,'#c432ff',(.27+.21*pulse+.64*p)*(1-asleep));
        glow(ex,ey,34,2.9,'#ff8cff',flash*.82);
        shine(ex,ey,flash*5,.2,'#fff0ff');
      }
      const gx=-17.4,gy=-74.8;
      glow(gx,gy,24+28*p,33+29*p,'#a622ff',(.2+.16*pulse+.85*p)*(1-asleep));
      shine(gx,gy,(1-asleep)*(2.8+2.6*pulse+8*flash),.17,'#ffcaff');
      if(p>.01){
        const focusX=-40,focusY=-98;
        const energy=c.createLinearGradient(gx,gy,focusX,focusY);
        energy.addColorStop(0,'#ef83ffab');energy.addColorStop(1,'#fffaff');
        c.save();c.globalAlpha*=p;
        for(let j=0;j<3;j++){
          const bend=13*sin(t*10+j*TAU/3);
          c.beginPath();c.moveTo(gx,gy);
          c.bezierCurveTo(-36+bend,-76-bend,-22-bend,-96+bend,focusX,focusY);
          c.lineWidth=.88+j*.42;c.strokeStyle=energy;c.stroke();
        }
        const a=t*7,rad=24-12*p;
        for(let i=0;i<3;i++)arc(focusX,focusY,rad,a+i*TAU/3,a+i*TAU/3+1.48,'#dfaaff',1.5);
        glow(focusX,focusY,42,41,'#d819ff',1);
        glow(focusX,focusY,65,5,'#f892ff',flash);
        shine(focusX,focusY,4+13*flash,t*1.9,'#ffe2ff');
        c.restore();
      }
      c.restore();
    }
    function portal(x,y,t,active=false,hue='amber'){
      const blueGate=hue==='blue',tone=blueGate?blue:hue==='sun'?sun:amber;
      const speed=blueGate?-1:1;
      const pulse=.5+.5*sin(t*3.57);
      pose(x,y);c.imageSmoothingQuality='high';c.lineJoin=c.lineCap='round';
      const sx=200/660,sy=255/714;
      if(active){
        glow(0,-123,156,180,tone[2],.42+.07*pulse);
        c.save();c.clip(arch);
        c.fillStyle=tone[0];c.fillRect(-45,-205,90,199);
        const [deep,bright]=currents.get(tone);
        pose(0,-108,0,1,1.89);
        c.rotate(t*.73*speed);c.drawImage(deep,-66,-66,132,132);
        c.rotate(t*.51*speed);c.globalCompositeOperation='screen';
        c.drawImage(bright,-64,-64,128,128);
        const shade=c.createRadialGradient(0,0,0,0,0,50);
        shade.addColorStop(0,tone[0]);shade.addColorStop(.33,tone[1]+'df');
        shade.addColorStop(.65,tone[2]+'69');shade.addColorStop(.87,tone[3]+'aa');shade.addColorStop(1,tone[5]);
        c.globalCompositeOperation='source-over';c.fillStyle=shade;c.fillRect(-66,-66,132,132);
        c.restore();
        c.restore();
      }else{
        c.save();c.globalAlpha*=.57;c.fillStyle='#21163a';c.fill(arch);c.restore();
      }
      pose(-914*sx,-719*sy,0,sx,sy);
      if(active)draw(c,gate);else c.drawImage(sealed,gate[0],gate[1]);
      c.restore();
      if(active){
        c.save();
        c.strokeStyle=tone[4]+'c6';c.lineWidth=1.41;c.stroke(rim);
        c.setLineDash([21,18,3,7,5,114]);c.lineDashOffset=t*69*speed;
        c.strokeStyle=tone[5];c.lineWidth=2.7;c.stroke(rim);
        c.restore();
        for(const dx of [-56,57]){
          for(let j=0;j<5;j++){
            const r=.5+.5*sin(3.6*t+.85*j+dx*.31);
            const yy=-115+j*13.1;
            glow(dx,yy,16,20,tone[3],.21+.63*r);
            if(j%2===1)shine(dx,yy,1+6*r*r,0,tone[4]);
          }
        }
        glow(0,-220,46,44,tone[2],.79+.14*pulse);
        glow(0,-220,68,5,tone[3],.7);
        shine(0,-220,15+5*pulse,0,tone[5]);
        glow(0,-31,83,26,tone[2],.54+.17*pulse);
        glow(0,-16,30,29,tone[3],.56+.25*pulse);
      }
      c.restore();
    }
    function shot(x,y,t,returned=false){
      const hue=returned?amber:['#2f1752','#972dff','#b322ff','#f15fff','#ffe9ff','#fff'];
      const angle=(returned?-1:1)*t*3.13;
      pose(x,y);c.imageSmoothingQuality='high';
      glow(0,0,52,52,hue[2],.8);
      pose(0,0,angle,.106);
      c.translate(-966,-988);
      if(returned)c.drawImage(goldBall,ball[0],ball[1]);else draw(c,ball);
      c.restore();
      glow(0,0,19,19,hue[3],.56+.23*cos(8*t));
      arc(0,0,22.8,angle+.2,angle+1.75,hue[4],1.34);
      shine(cos(angle)*20,sin(angle)*20,5.4,angle,hue[5]);
      c.restore();
    }
    function relic(x,y,t){
      const phase=t*6.3,pulse=.5+.5*sin(3.24*t);
      pose(x,y+3*sin(t*3.7),.035*sin(2*t));
      c.imageSmoothingQuality='high';
      glow(0,0,64,51,'#ff9d27',.49+.23*pulse);
      glow(0,0,91,9,'#ffe57d',.41+.18*pulse);
      pose(0,0,0,.104);
      c.translate(-358,-986);
      for(const side of [-1,1]){
        const ax=358+side*104,ay=986;
        pose(ax,ay,side*(.082-.24*sin(phase)));
        c.translate(-ax,-ay);
        draw(c,[side<0?1:451,758,side<0?266:264,342]);
        c.restore();
      }
      c.clip(amulet);draw(c,[185,758,359,432]);c.restore();
      glow(0,0,24,22,'#ffb633',.47+.22*pulse);
      shine(-3,-4,5+7*pow(pulse,4),-.22);
      shine(0,-13,6+3*sin(phase),.03);
      c.restore();
    }
    return {sentry,portal,shot,relic};
  };
})();
/* Built-in Imagegen prompt for relics.png
Use case: precise-object-edit. Create a production game PROP ATLAS for our Windfall fantasy platform adventure based on the supplied original references. Image one is our visual world. Image two shows the original Nightfeather character parts, use them to design a carved STATUE. Repaint everything as genuinely breathtaking, majestic, luminous, detailed hand-painted fantasy gouache. Strong twilight chiaroscuro, rich shadowy midnight indigo, glowing amethyst and sunset rim light on gold, ancient pale blue-grey stone with chiseled edges and subtle ivy, painterly surface textures, bold silhouettes. A high-end storybook adventure game for brave children. 
Strict square 2 by 2 grid of FOUR fully separate isolated sprites on genuine RGBA TRANSPARENCY. Each subject centered in its own quadrant within comfortable transparent margins. No labels or text, no grid lines, no scenery, no floor, no external cast shadows, no detached particles, no character from the background. Each sprite fully uncropped and well separated, detailed enough to see the tiny brushstrokes.
TOP LEFT quadrant — A single imposing ancient STONE OWL SENTRY STATUE, entire owl from crown to base on a small rectangular carved stone plinth. Three-quarter view facing distinctly toward screen LEFT, both eyes visible, folded wings, perched. Carve the owl king in the second reference as a weathered stone monument. Beautiful sculpted feather relief, stout, powerful, sweeping gold horned crescent brow crown, stern violet jewel eyes, large radiant violet gem in a heroic gold breastplate. Strong cool dark shaded stone, a few warm golden rim highlights along the edges. No living feathers. Not flying.
TOP RIGHT quadrant — A monumental upright gateway for an ancient sky temple. Exact frontal view. Tall perfectly symmetrical ROUND-TOP stone doorway made of massive carved stones, golden inset angular rune glyphs, elegant flanking carved golden wings sweeping upward, large golden celestial sun-shaped keystone at the crown, delicate moss with a few leaves. Full ornate stone foot sill. EMPTY HOLLOW interior must be totally TRANSPARENT for adding the magical vortex later. One distinct, wide arched opening, nothing across it. 
BOTTOM LEFT quadrant — Winged double-jump powerup relic. A single brilliant large faceted golden yellow diamond gemstone in an ornate, sparkling gold mount with two graceful outspread ivory-and-gold feathered wings attached at either side. A beautiful dramatic unique airborne silhouette, front view, symmetrical, wider than tall, both wings complete. 
BOTTOM RIGHT quadrant — Spherical spinning ball of dark sorcerous magic, an intense hot lilac flame in a sharply defined deep-violet glass sphere. Whorls of violet flame, gold crescent rim, star-shaped highlights and a couple of bright lavender curved arcs whipping around the surface. Beautiful brilliant readable round orb, no tail, nothing sticking out from the silhouette.
True transparent alpha between all pieces and inside the portal's arched opening. No checkerboard.
*/
