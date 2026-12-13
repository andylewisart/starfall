// Buttercup Downs. All draw calls use the game's world coordinates.
// The painted landscape, middle hills and near grasses have separate speeds.
(()=>{
  'use strict';
  const {sin,cos,min,max,abs,PI,floor}=Math;
  const W=1280,H=720,tau=PI*2;
  const wrap=(x,m=1)=>((x%m)+m)%m;
  const fract=i=>wrap(sin(i*13.683+8.3)*8873.117);
  const clamp=x=>min(1,max(0,x));

  function tile(w,h,paint){
    const a=document.createElement('canvas');
    a.width=w;a.height=h;
    paint(a.getContext('2d'));
    return a;
  }
  const gleam=new Path2D('M0 -1 Q.08 -.08 .76 0 Q.08 .08 0 1 Q-.08 .08 -.76 0 Q-.08 -.08 0 -1Z');
  const thistle=tile(76,128,g=>{
    g.translate(38,54);g.lineCap='round';
    g.shadowColor='#ffc577';g.shadowBlur=5;
    g.strokeStyle='#fff4cb';g.lineWidth=2.2;
    g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(5,20,-5,48);g.stroke();
    g.beginPath();g.ellipse(-5,54,2.6,10,.24,0,tau);g.fillStyle='#dd9e45';g.fill();
    for(let j=-10;j<=10;j++){
      const a=j*.113;
      g.strokeStyle=j%3?'#fffef3ec':'#fff7bcbf';g.lineWidth=1.1+fract(j);
      g.beginPath();g.moveTo(0,-5);
      g.quadraticCurveTo(12*sin(a),-22,34*sin(a),-48*cos(a)+fract(j+6)*7);
      g.stroke();
    }
  });
  function bloom(tint){
    return tile(160,160,g=>{
      const b=g.createRadialGradient(80,80,0,80,80,80);
      for(const [f,a] of [[0,'ff'],[.24,'bd'],[.54,'56'],[.83,'14'],[1,'00']])b.addColorStop(f,tint+a);
      g.fillStyle=b;g.fillRect(0,0,160,160);
    });
  }
  const sunlight=bloom('#fff69a'),mist=bloom('#dafaff');
  const rays=tile(980,780,g=>{
    g.translate(898,18);
    const glow=g.createRadialGradient(0,0,6,0,0,865);
    glow.addColorStop(0,'#fffdeeff');glow.addColorStop(.20,'#ffdf97ad');
    glow.addColorStop(.48,'#fff5b33c');glow.addColorStop(1,'#fff7d700');
    g.fillStyle=glow;
    for(let j=0;j<66;j++){
      const r=950,w=fract(j+3)**3*87+3;
      g.save();g.rotate(-.29+fract(j)*2.12);g.globalAlpha=.1+fract(j+22)*.31;
      g.beginPath();g.moveTo(0,0);g.lineTo(-w,r);g.lineTo(w*.65,r);g.fill();g.restore();
    }
  });

  window.makeWorld=(c,images,level)=>{
    const plate=images['downs.png'],rock=images['banks.png'],decor=images['garlands.png'];
    const {water,goalX,goalY}=level;
    let t=0,cx=0,cy=0;
    const seen=(x,w)=>x+w>cx-8&&x<cx+W+8;
    const wind=x=>sin(x*.013-t*2.8)+.48*sin(x*.031-t*4.83)+.61*sin(x*.003-t*1.16);

    function glow(x,y,w,h,a,tex=sunlight){
      if(a<.003||!seen(x-w,2*w))return;
      c.save();c.globalAlpha*=clamp(a);c.globalCompositeOperation='lighter';
      c.drawImage(tex,x-w,y-h,2*w,2*h);c.restore();
    }
    function wink(x,y,r,alpha=1){
      if(r<.55)return;
      c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha*=alpha;
      c.fillStyle='#fffbd6';c.fill(gleam);c.restore();
    }
    function gradient(y,h,points){
      const g=c.createLinearGradient(0,y,0,y+h);
      for(const [f,col] of points)g.addColorStop(f,col);
      return g;
    }

    function sunlightPass(){
      const x=cx+1239-cx*.007,y=cy+5-cy*.19;
      c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(.04*sin(t*.83));
      c.globalAlpha=.24+.038*cos(t*1.9);c.drawImage(rays,-898,-18);c.restore();
      glow(x,y,205,159,.29);
      glow(x,y,76,71,.62);
      c.fillStyle='#fffef0';c.beginPath();c.arc(x,y,23,0,tau);c.fill();
    }
    function driftingSeeds(rate,count,size){
      const period=W+150;
      for(let j=0;j<count;j++){
        const a=fract(j+rate*98),beat=j+t*(.74+a*.68);
        const x=cx+wrap(fract(j+rate)*period+t*(24+45*a)-cx*rate+sin(beat)*10,period)-75;
        const y=cy+wrap(fract(92.4*j+rate)*785+t*(a*9-14)-cy*rate+sin(beat)*19,785)-31;
        const w=size*(.41+.82*a);
        c.save();c.translate(x,y);c.rotate(.93+cos(beat)*.47);
        c.globalAlpha=.72+sin(beat)*.18;
        c.drawImage(thistle,-w*.5,-w*.88,w,w*1.69);c.restore();
      }
    }
    function swallows(){
      const x=cx+wrap(863+cx*-.24-t*36,W+369)-104;
      const y=cy+94-cy*.22+sin(t*.43)*13;
      c.save();c.strokeStyle='#fffffa';c.lineCap='round';c.globalAlpha=.92;
      for(let i=0;i<9;i++){
        const u=x+23*i+11*fract(i),v=y+(i%2?1:-1)*(i*3.2+12*fract(3*i))+4*sin(t*2.1+i);
        if(!seen(u-15,30))continue;
        const a=6+fract(i+21)*4.5,f=cos(t*(5+fract(i))+i*3.8)*.45-.13;
        c.lineWidth=1.2+a*.09;c.beginPath();c.moveTo(u-a,v+f*a);
        c.quadraticCurveTo(u-a*.33,v-3,u,v+.8);c.quadraticCurveTo(u+a*.4,v-3,u+a,v+f*a);
        c.stroke();
      }
      c.restore();
    }

    // Two more ridges from the lower edge of the same painting. The first
    // fades into the valley mist. The nearest follows the actual crest.
    const footHills=tile(1881,396,g=>{
      g.drawImage(plate,0,440,1881,396,0,0,1881,396);
      const m=g.createLinearGradient(0,0,0,124);
      m.addColorStop(0,'#0000');m.addColorStop(1,'#000');
      g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(0,0,1881,396);
    });
    const ridge=tile(1881,256,g=>{
      g.clip(new Path2D('M0 117 Q79 116 239 146 Q585 178 625 205 Q790 138 978 160 Q1110 111 1300 120 Q1470 57 1650 76 Q1740 72 1881 31 L1881 256 H0 Z'));
      g.drawImage(plate,0,-580);
    });

    function waterfall(x,y,h){
      if(!seen(x-28,48))return;
      c.save();c.fillStyle='#f8ffff';
      for(let i=0;i<9;i++){
        const z=wrap(fract(i)+t*(.9+.55*fract(i+7)));
        c.globalAlpha=.4*sin(z*PI);
        c.beginPath();c.ellipse(x-13*z+10*(fract(8+i)-.4),y+h*z,1,5,.34*(1-z),0,tau);c.fill();
      }
      c.restore();glow(x-13,y+h,31,13,.24+.05*cos(t*3+x),mist);
    }
    function horizon(){
      const u=clamp(cx/max(level.width-W,1));
      const left=cx-492-u*100,top=cy-min(60,max(0,30+.21*cy));
      c.drawImage(plate,left,top,1881,737);
      for(const [x,y,h] of [[1042,390,38],[1103,372,40],[1297,390,66],[808,429,43]])
        waterfall(left+x,top+y*.882,h*.882);
      const fogY=cy-86-cy*.3;
      c.drawImage(footHills,cx-18-811*u,fogY+453,2120,452);
      c.fillStyle=gradient(cy,687,[[0,'#89d7ff00'],[.28,'#89d7ff00'],[.59,'#a2dbff36'],[.8,'#82bee328'],[1,'#ffffdf00']]);
      c.fillRect(cx,cy,W,690);
      const stride=1693,offset=338+.389*cx;
      for(let k=floor(offset/stride);k*stride<offset+W;k++){
        c.save();c.translate(cx+k*stride-offset+(k%2?stride:0),cy+440-cy*.52);
        c.scale(k%2?-1:1,1);c.drawImage(ridge,-.3,0,stride+.6,244);c.restore();
      }
      sunlightPass();swallows();
      driftingSeeds(.5,22,6.7);
    }

    // Sprite bounds in the transparent flower and lamb sheet.
    const sprites=[
      [4,7,509,492],[545,61,453,393],[1066,91,422,345],
      [80,513,374,500],[473,610,536,376],[1019,612,511,353]
    ];
    function plant(which,x,y,w,flip=1,sway=0,hScale=1){
      if(!seen(x-w*.72,w*1.44))return;
      const [u,v,a,b]=sprites[which],h=w*b/a;
      c.save();c.translate(x,y);c.scale(flip,hScale);c.transform(1,0,sway*flip,1,0,0);
      c.drawImage(decor,u,v,a,b,-w/2,-h,w,h);c.restore();
    }
    function flower(which,x,y,w,flip=1,h=1){
      plant(which,x,y,w,flip,(which===3?.045:.094)*wind(x),h);
    }
    function lamb(x,y,w,jump=false,win=0){
      const bounce=jump?max(0,sin(t*5.72+x))**.85:0;
      const hop=(19+33*win)*bounce;
      c.save();c.fillStyle='#40211852';
      c.beginPath();c.ellipse(x,y-2,w*.38*(1-.39*bounce),6,0,0,tau);c.fill();c.restore();
      const scale=1+.024*sin(t*3.5+x)+(jump?.095*(bounce-.45):0);
      plant(jump?1:2,x,y+4-hop,w,1,jump?.085*cos(t*5.72+x):.02*cos(t*2),scale);
    }
    function finish(s){
      if(!seen(goalX-205,635))return;
      const x=goalX,y=goalY,f=s.win||0;
      glow(x,y-108,134,188,.28+.41*f);
      plant(0,x,y+10,296);
      glow(x+10,y-182,43,42,.27+.08*sin(t*4.3)+.4*f,mist);
      wink(x+10,y-183,6+2*sin(t*4));
      flower(3,x+320,y+14,180);flower(4,x-143,y+14,113);
      lamb(x+259,y,98);lamb(x+166,y,104,true,f);
      if(f>0){
        for(let j=0;j<42;j++){
          const a=wrap(j*.618+t*.66),u=x+(fract(j)-.5)*(147+162*a);
          wink(u,y-321*a,sin(a*PI)*(3+fract(j+17)*7),clamp(f*3));
        }
      }
    }

    // Crop along the painted walking line. Short banks use a slice from
    // each end of the painting so that the blossoms stay in proportion.
    function bank(p,i){
      const step=p.kind!=='island';
      const ledge=i%2?[452,583,556,330,665]:[15,592,412,334,665];
      const [u,v,sw,sh,line]=ledge;
      const scale=p.w/(sw-38);
      const depth=step?min(157,scale*(sh+v-line)):water-p.y+24;
      const top=step?(line-v)/(v+sh-line)*depth:depth*56/351;
      const width=p.w+(step?38*scale:60);
      const height=top+depth;
      const size=1.2;
      const texture=tile(Math.ceil(width*size),Math.ceil(height*size),g=>{
        g.scale(g.canvas.width/width,g.canvas.height/height);
        if(i%3===1){g.translate(width,0);g.scale(-1,1)}
        if(step){g.drawImage(rock,u,v,sw,sh,0,0,width,height);return}
        const slab=(sx,span,dx,w)=>g.drawImage(rock,sx,95,span,407,dx,0,w,height);
        if(p.w<770){
          const span=527;
          slab(0,span+45,0,width*.54);
          const mask=g.createLinearGradient(width*.46,0,width*.54,0);
          mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000');
          g.globalCompositeOperation='destination-in';
          g.fillStyle=mask;g.fillRect(0,0,width,height);
          g.globalCompositeOperation='destination-over';
          slab(1536-span-45,span+45,width*.46,width*.54);
        }else if(p.w>1470){
          const edge=width*.57;
          slab(0,1370,0,edge+22);
          g.translate(width,0);g.scale(-1,1);slab(0,1398,0,width-edge+22);
        }else slab(0,1536,0,width);
      });
      return {p,i,step,depth,top,width,height,texture};
    }
    const banks=level.platforms.map(bank);
    function drawBank(b){
      const {p,i,step,width,height,top,texture}=b;
      const {x,y,w}=p;
      if(!seen(x-100,w+200))return;
      if(!step){
        if(i===0){
          flower(3,75,y+17,214);flower(4,14,y+12,211);
          flower(5,144,y+12,74);
        }
        if(i===1){
          flower(3,x+w-43,y+15,108,-1);
          lamb(x+w-115,y,81);
        }
        if(i===2)flower(4,x+89,y+20,160);
        if(i===3)flower(3,x+w*.6,y+14,110);
        if(i===4)flower(3,x+153,y+18,139,-1);
        for(let j=0;j<w/199;j++){
          const k=j+17*i;
          const X=x+38+fract(k+8.3)*(w-76);
          flower(4+j%2,X,y+14,45+66*fract(k+23),j%2?1:-1,.58+.33*fract(k));
        }
      }
      if(p.kind==='secret')glow(x+w*.5,y+44,w*.9,133,.41+.09*sin(t*2.7+i),mist);
      c.drawImage(texture,x+(w-width)*.5,y-top,width,height);
      // The fine blades move in phase with each rooted clump.
      c.save();c.lineCap='round';c.lineWidth=1.05;
      for(let j=0;j<w/13;j++){
        const X=x+8+fract(i*27+j+.3)*(w-16);
        if(!seen(X-18,36))continue;
        const f=fract(j+12*i),h=5+f*8,dx=8*fract(47+j)+wind(X)*4;
        c.strokeStyle=['#e6eb4abf','#fcf477ca','#abc628ce'][j%3];
        c.beginPath();c.moveTo(X,y+3);c.quadraticCurveTo(X+dx*.18,y-h*.8,X+dx,y-h);c.stroke();
      }
      c.restore();
      if(!step){
        for(let j=0;j<w/210;j++){
          const q=i*39+j,X=x+44+fract(q+83)*(w-88);
          glow(X,y+3,89,13,.065+.043*sin(t*2.73+q));
          wink(X,y+3,5.5*max(0,sin(t*2.73+q))**6,.71);
        }
      }
    }
    function brook(){
      const h=H+cy-water;
      if(h<-40)return;
      c.save();
      c.fillStyle=gradient(water-13,154,[[0,'#97efff00'],[.09,'#abf7f6'],[.2,'#76dbf3'],[.51,'#208eaf'],[.9,'#0e4d73']]);
      c.fillRect(cx,water-13,W,max(0,h+14));
      const pos=cx*.65;
      for(let i=floor(pos/231)-1;i<floor(pos/231)+7;i++){
        const x=cx+231*i-pos,w=205+fract(i)*175,d=w*.42;
        c.save();c.translate(x,water+4);c.scale(i%2?-1:1,1);
        c.drawImage(rock,1006,644,519,256,-w/2,-d*.46,w,d);c.restore();
      }
      c.restore();
    }
    function current(){
      const h=cy+H-water;
      if(h<=0)return;
      c.save();
      c.fillStyle=gradient(water,126,[[0,'#c0f6ff00'],[.08,'#81e5f58a'],[.23,'#49c7dee1'],[.64,'#2286a5c0'],[1,'#0d3767df']]);
      c.fillRect(cx,water,W,h);
      for(const b of banks){
        if(b.step||!seen(b.p.x,b.p.w))continue;
        const {p,texture}=b;
        const u=texture.height/b.height;
        c.globalAlpha=.29;
        for(let y=0;y<h;y+=4){
          const edge=sin(t*3.3+1.3*y)*8+sin(4*t+y*.3)*6;
          const z=texture.height-(30+y*.84)*u;
          c.drawImage(texture,0,max(0,z),texture.width,5,p.x+edge-19,water+y,b.width-22,4.2);
        }
      }
      for(let j=0;j<180;j++){
        const a=fract(j+5),x=cx+wrap(1390*fract(j)+31*t-cx*.87+sin(t*3+j)*9,1390)-55;
        const y=water+143*a+1.6*sin(t*3.24+j);
        if(y>cy+H+4)continue;
        const r=fract(j+3);
        c.globalAlpha=.18+.18*sin(t*4.21+j*12);
        c.fillStyle=j%4?'#c6ffff':'#ffed98';
        c.beginPath();c.ellipse(x,y,5+r*24,.57+1.1*r,0,0,tau);c.fill();
        if(j%5===0)wink(x,y,9*sin(t*2.13+j),1);
      }
      c.restore();
    }
    function foreground(){
      const slide=cx*1.24,start=floor(slide/208);
      for(let i=start-1;i<=start+8;i++){
        const x=cx+i*208-slide+fract(i+20)*61;
        const w=180+125*fract(i+4);
        const y=H+cy+69-cy*.29+96*fract(i);
        flower(fract(i+4.8)>.49?4:5,x,y,w,i%2?1:-1,1.08);
      }
      flower(5,cx+4-slide,H+cy+50-cy*.3,353);
      flower(4,cx+1216-slide,H+cy+69-cy*.3,354,-1);
    }
    return {
      back(s){
        t=s.t;cx=s.camX;cy=s.camY;
        c.save();horizon();brook();
        for(const b of banks)drawBank(b);
        finish(s);current();c.restore();
      },
      front(s){
        c.save();foreground();driftingSeeds(1.15,10,12.3);c.restore();
      }
    };
  };
})();

/* Built-in imagegen. Reference image for all three: Buttercup Downs - Bubble.png.

downs.png
Use case: illustration-story. Image 1 is the approved painted reference. Repaint ONLY its distant landscape as a full bleed ultra-wide landscape 2.25:1 parallax backdrop for the same game. A beautiful crystal clear English downs meets Tuscany in summer valley. Match the original luminous golden warm sunshine, sky and blue shaded valley precisely, same painterly brushwork, depth, hue and contrast. Upper third cobalt azure sky with billowing luminous peach white and periwinkle cumulus cloud towers, blue atmosphere. A remote hilltop hamlet with red roofs, cypress trees, a pair of little windmills with sails and a stone aqueduct on the upper middle RIGHT ridge in soft focus. Distant mountain peaks, tumbling slender waterfalls and endless layers of rolling pastoral hills and grass ridges tinted hazy cornflower blue, cobalt shadows and warm summer sunshine, soft glistening lemon grass, blossoming trees. Sloping sunlit grassy meadow hills at bottom. The broad central band is luminous powder blue misty valley space for the action. Paint only the richly detailed landscape far in the distance. Bright light from top right but no visible sun disc. No foreground objects, no foreground cliffs, no large flowers, no animals, no main characters, no bubbles, no dandelions, no coins, no birds, no stars, no people, no HUD, no lettering or text, no watermarks, no border.

banks.png
Use case: illustration-story. Image 1 is our original painted platform game concept. Extract its grassy rocky terrain into an EXACTLY SIDE-ON 2D platformer foreground TILE SHEET. Horizontal landscape 3:2 PNG atlas. True transparent empty space separating every asset. Match perfectly the painterly sunlit lemon-gold grass fringe, rich brushwork, tiny white daisies and yellow buttercups carpeting velvety emerald leaves over rugged rocky brown slate cliffs with violet shadows, ivy-laced faces. No surrounding scenery. TWO broad horizontal rows of separate terrain pieces with a clear transparent gap between rows. Entire TOP 55 percent: ONE very wide perfectly level grass-topped rocky cliff block spanning 95% of image width, with a thick gorgeous grassy ledge and near-vertical jagged rocky cliff sides at both ends; straight uninterrupted horizontal top edge. The grass-covered ledge has sunlit overhanging lively blades, occasional vines and little flowers on the vertical walls. Rocky cliff goes down deep. Bottom edge run flat across and both ends fully visible. No hills or humps or rises on top. BOTTOM ROW of three separate floating rocks, evenly spaced, VISIBLE TRANSPARENT GUTTERS. Left: small tapering floating rocky ledge with a flat bushy grassy top and dangling roots. Center: a different small floating rocky platform with horizontal grassy top with spilling violet lavender and white daisies. Right: isolated little cluster of boulders sitting in a short sparkling turquoise rivulet with delicate white foam. No characters, no sheep, no stars, no bubbles, no sky, no mountains, no background, no extra shadow outside silhouettes, no labels, no text, no grid.

garlands.png
Use case: illustration-story. Image 1 is the exact painting and asset reference from our original side scrolling game, especially those happy white lambs, buttercups, grasses, dandelions. Repaint into a luminous detailed professionally isolated scenery asset atlas. Wide landscape 3:2. 6 completely separate objects laid out in an UNMARKED 3 column by 2 row grid with very clear transparent gutters between. Real alpha. Only the following six objects, fully inside frame. TOP LEFT: A celebratory finish arch made of two wooden poles entwined with leafy vines and many golden buttercups, white daisies, pink wild roses, small triangular pennants and a single beautiful little bluebell hanging in center. Tall round arch shape facing us, transparent hole in the middle for girl to walk through. TOP MIDDLE: separate fluffy little jumping lamb wearing golden buttercup garland, joyful open mouth exactly like smiling left sheep in reference. TOP RIGHT: separate curled up, happy sitting lamb with little pink flower behind ear like right sheep in reference. Both look LEFT. BOTTOM LEFT: a pair of giant fluffy white dandelion clocks on slender stems with little white daisies and grassy tuft at base, full height. BOTTOM MIDDLE: lush side view foreground clump of flowing sunlit chartreuse grasses with golden buttercups, white daisies, a few purple lupines. BOTTOM RIGHT: a different wide lush isolated emerald grass tuft with larger white daisies with yellow centers and yellow buttercups. Bright sunshine from upper right, rich painterly gouache shadows. No background or terrain, no shadow on the ground, no sky, no hero, no dragons, no lettering, no stars, no bubbles, no lines. Each object is an isolated transparent PNG cutout with space on all sides.
*/

