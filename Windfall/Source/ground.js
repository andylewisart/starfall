// Windfall • Cut the painted spans at matching joints between the slabs.
// Coordinates are in stage pixels. The bright lip and the collision plane
// coincide even when a span has been shortened to a single arch.
(() => {
  'use strict';
  const {sin,cos,PI,abs,min,max}=Math, tau=2*PI;
  const stone=[71,200,94], oak=[337,176,354], roots=[552,191,576], slate=[799,188,815];
  // Atlas row, then pairs of horizontal crop boundaries.
  const spans=[
    [oak,12,1526],
    [oak,12,296,1321,1526],
    [roots,9,181,1238,1526],
    [roots,9,86,692,996,1248,1526],
    [roots,9,180,1340,1526],
    [roots,9,626,1330,1526],
    [roots,9,95,851,1526],
    [slate,12,161,975,1525],
    [slate,12,1525],
    [slate,12,386,1348,1525],
    [slate,12,167,656,832,1232,1525],
    [roots,9,176,1325,1526],
    [roots,9,346,1421,1526],
    [oak,12,187,1331,1526],
    [stone,11,215,1334,1525],
    [oak,12,298,1057,1526],
    [oak,12,150,603,945,1350,1526],
    [stone,11,215,527,742,1084,1525],
    [stone,11,527,962,1525],
    [stone,11,379,1084,1525],
    [stone,11,527,1334,1525],
    [stone,11,1525],
    [stone,11,527,964,1525],
    [stone,11,527,1084,1525],
    [stone,11,215,1084,1525]
  ];
  const props={
    arch:[113,6,395,506,238,500],
    lamp:[641,5,248,503,768,11],
    flag:[1086,8,442,502,1120,501],
    lilies:[5,586,492,396,247,937],
    wheel:[533,521,470,465,768,755],
    pillar:[1098,514,322,494,1260,995]
  };
  function tile(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    return a.getContext('2d');
  }
  // Remove the low-opacity matte around detailed silhouettes once. Keeping
  // this in canvas also works for local file:// images without pixel reads.
  function cutouts(image){
    const g=tile(image.width,image.height);
    g.drawImage(image,0,0);
    g.globalCompositeOperation='destination-in';
    for(let i=0;i<5;i++)g.drawImage(image,0,0);
    g.globalCompositeOperation='source-over';
    g.drawImage(g.canvas,0,0);
    return g.canvas;
  }
  function makeSpan([row,...pieces],w,image){
    const [top,h,rim]=row;
    let width=0;
    for(let j=0;j<pieces.length;j+=2)width+=pieces[j+1]-pieces[j];
    const sy=min(.79,max(.56,w/width));
    const g=tile(width,h);
    let u=0;
    for(let j=0;j<pieces.length;j+=2){
      const dw=pieces[j+1]-pieces[j];
      g.drawImage(image,pieces[j],top,dw,h,u,0,dw,h);
      u+=dw;
    }
    // Cooler at the bottom to separate hanging vines from the golden top.
    g.globalCompositeOperation='source-atop';
    const shade=g.createLinearGradient(0,rim-top,0,h);
    shade.addColorStop(0,'#240d4700');shade.addColorStop(.32,'#27125018');shade.addColorStop(1,'#16083154');
    g.fillStyle=shade;g.fillRect(0,0,width,h);
    return {image:g.canvas,top:(top-rim)*sy,h:h*sy,row};
  }
  window.makeGround=(c,images,level)=>{
    const sheet=cutouts(images['details.png']);
    const land=level.platforms.slice(0,spans.length).map((p,i)=>({...p,...makeSpan(spans[i],p.w,images['terrain.png'])}));
    function glow(x,y,r,color,opacity,flat=1){
      c.save();c.translate(x,y);c.scale(1,flat);
      c.globalAlpha*=opacity;
      const g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,color);g.addColorStop(.29,color+'92');g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
    }
    function prop(name,x,y,h,mirror=1,rotation=0){
      const [u,v,w,b,ox,oy]=props[name];
      c.save();c.translate(x,y);c.rotate(rotation);c.scale(h/b*mirror,h/b);
      c.drawImage(sheet,u,v,w,b,u-ox,v-oy,w,b);c.restore();
    }
    function flag(x,y,h,t){
      c.save();c.translate(x,y);c.scale(h/502,h/502);
      const bend=sin(2.6*t+x)*.03;
      c.rotate(bend);
      c.drawImage(sheet,1086,8,54,502,-34,-493,54,502);
      // Send a ripple down the silk, keeping the pole and seam rigid.
      let last=0;
      for(let i=0;i<28;i++){
        const u=(i+1)/28;
        const dy=u*(13*sin(4.8*t-u*7)+7*sin(7.3*t-u*10));
        c.save();c.translate(20+i*14,last);
        c.transform(1,(dy-last)/14,0,1,0,0);
        c.drawImage(sheet,1140+i*14,58,15,247,0,-443,15,247);
        c.restore();last=dy;
      }
      c.restore();
    }
    function lamp(x,y,h,t){
      const a=.082*sin(t*2.88+x)+.022*cos(t*5.4+x*.2);
      const brightness=.87+.08*sin(6.3*t+x)+.05*sin(17.4*t+x);
      c.save();c.translate(x,y);c.rotate(a);
      glow(0,h*.72,h*.86,'#ff8b25',brightness*.49);
      prop('lamp',0,0,h);
      c.globalCompositeOperation='screen';
      glow(0,h*.72,h*.24,'#ffe869',brightness*.8);
      glow(0,h*.72,h*.48,'#ffab2d',brightness*.38);
      c.restore();
    }
    function foliage(x,y,h,t,flip=1){
      prop('lilies',x,y,h,flip,.025*sin(t*2.3+x));
    }
    function scenery(i,x,y,t){
      c.save();
      c.translate(x,y);
      switch(i){
        case 0:
          prop('wheel',311,35,165,1,-t*.48);
          prop('wheel',425,38,88,1,t*.9);
          prop('wheel',930,28,144,1,t*.49);
          foliage(29,7,67,t);foliage(1020,6,58,t,-1);
          break;
        case 1: prop('wheel',74,37,139,1,t*.47);foliage(48,3,39,t);break;
        case 2: prop('pillar',43,6,154);foliage(93,3,40,t);break;
        case 3: foliage(378,5,59,t,-1);break;
        case 4: foliage(211,4,47,t);break;
        case 5: prop('pillar',58,7,163);foliage(93,5,55,t);break;
        case 6: foliage(45,6,59,t,-1);break;
        case 7: prop('pillar',312,8,172,-1);break;
        case 8:
          prop('pillar',45,7,231);prop('pillar',1006,7,160,-1);
          foliage(77,4,56,t);foliage(982,4,45,t,-1);
          break;
        case 9: foliage(290,5,52,t,-1);break;
        case 10: prop('pillar',290,6,221,-1);break;
        case 12: foliage(42,3,56,t);break;
        case 13: prop('wheel',232,38,118,1,-t*.48);break;
        case 14: flag(56,1,142,t);break;
        case 15:
          prop('wheel',290,29,148,1,-t*.53);
          prop('wheel',181,38,89,1,t*.87);
          foliage(34,5,55,t);break;
        case 16: flag(288,5,134,t);break;
        case 17: prop('arch',64,7,212);foliage(360,5,50,t,-1);break;
        case 18: flag(64,4,184,t);foliage(32,8,57,t);break;
        case 19: foliage(313,4,44,t,-1);break;
        case 20: flag(284,4,141,t);break;
        case 21:
          prop('arch',79,8,254);prop('arch',819,9,308,-1);
          foliage(120,5,66,t);foliage(779,4,63,t,-1);
          break;
        case 22:
          foliage(54,8,78,t);flag(570,1,152,t);
          foliage(557,5,42,t,-1);break;
        case 23:
          foliage(41,7,55,t);prop('arch',189,7,228);
          foliage(268,7,45,t,-1);foliage(456,6,79,t,-1);break;
        case 24:
          prop('arch',49,3,263);foliage(46,6,57,t);flag(400,1,158,t);break;
      }
      c.restore();
    }
    // A short amber falloff below each attachment point. Lamps are mounted
    // on the beams and arch capitals, never across a gap.
    const lamps={
      0:[[157,74,105],[613,75,103]],1:[[168,86,85]],
      8:[[376,71,93]],13:[[14,20,94]],15:[[118,60,93]],
      16:[[220,43,97]],17:[[68,54,89]],18:[[249,69,103]],
      21:[[270,80,97],[663,73,94]],22:[[294,60,113]],23:[[316,43,132]],24:[[161,46,146],[331,45,91]]
    };
    function fringe(p,t){
      const {x,y,i,row,w}=p;
      for(const [u,v,h] of lamps[i]||[])lamp(x+u,y+v,h,t);
      if(row===slate||row===roots){
        const flood=row===slate;
        const color=flood?'#50faff':'#c9a4ff';
        const count=flood?4:3;
        for(let j=0;j<count;j++){
          const u=(t*(flood?.67:.46)+i*.213+j/count)%1;
          const px=x+w*(.5+.37*cos(i*1.33+j*11.35))+(flood?0:12*sin(u*4.4));
          const py=y+(flood?49+66*u*u:84-63*u);
          const a=sin(PI*u);
          glow(px,py,9,color,.57*a);
          c.beginPath();c.ellipse(px,py,1.27*a,(flood?2.5:1.27)*a,0,0,tau);
          c.fillStyle=flood?'#dbffff':'#fff7fc';c.fill();
        }
      }
    }
    function inFrame(p,s){
      return p.x<s.camX+1370&&p.x+p.w>s.camX-90&&p.y<s.camY+1050&&p.y>s.camY-215;
    }
    return {
      back(s){
        c.save();c.imageSmoothingEnabled=true;
        for(const p of land){
          if(!inFrame(p,s))continue;
          const {x,y,w,i}=p;
          scenery(i,x,y,s.t);
          c.drawImage(p.image,x,y+p.top,w,p.h);
          fringe(p,s.t);
        }
        c.restore();
      },
      front(s){
        // Only the glint crosses the soles. Keep the rest behind Lorelei so
        // travelling through the one-way platforms never hides her.
        c.save();c.globalCompositeOperation='screen';
        for(const p of land)if(inFrame(p,s)){
          const {x,y,w}=p;
          if(abs(s.y-y)<34&&s.x>x&&s.x<x+w){
            const near=1-abs(s.y-y)/34;
            glow(s.x,y,52,'#ffd371',.35*near,.14);
          }
          const u=(s.t*.11+.39*p.i)%1;
          const v=sin(u*PI);
          glow(x+w*u,y,20,'#ffd371',v*.72,.20);
        }
        c.restore();
      }
    };
  };
})();
/* Built-in Imagegen prompts
terrain.png
Use case: style-transfer. Input image 1 is the original owl castle STYLE and MATERIAL reference. Extract its look into a production sprite sheet for a high-end whimsical fantasy adventure video game. Generate an isolated modular TERRAIN sprite atlas, landscape 3:2, strictly transparent alpha outside the painted objects. Exactly FOUR widely separated, unconnected, long thin horizontal floating strips in four horizontal rows, each strip spans nearly the full image width, each has an aspect ratio of about 8:1, centered, with clear empty transparent gaps between rows. Each strip is a separate complete side-view walkable platform. Every walkable top edge is STRAIGHT, FLAT, parallel to the image top, full width, visible warm honey golden rim light all the way across. Camera: true orthographic 2D sidescroller with just a very narrow glimpse of the top surface. Front-on long sides, fully visible intact top corners, shaded short ragged undersides tapering into empty air. Don't crop any edges.
Top row: the broken OWL KINGDOM SKYBRIDGE. Weathered indigo limestone bridge of many carved blocks, sun-kissed ivory worn slab tops, intricate delicate gold-leaf crescent inlays, cracked gothic arch tracery under the path, trailing green ivy and small drooping amethyst wisteria. Match the floating stone bridges in reference. Scalloped broken underside, golden edge glints.
Second row: the WINDMILL timber walkway. Honey oak worn planks with warm highlights, underneath thicker deep brown wooden beams braced with angled timber joints and worn hammered bronze rivets, occasional rope and decorative brass, wisps of straw and hanging ivy.
Third row: ROOT CAVERN ledge. Soft velvety moss over dark violet rocky soil, front striated with beautiful big twisting tree roots, delicate little tendrils and glimmering tiny firefly buds, tiny blue glowing bellflowers and mushrooms nestled within the cracks.
Bottom row: the FLOODED RUINS. Ancient crumbling blue slate flagstone platform, partially eroded deep ocean green and lapis temple ornamentation, bright upper rim, delicate weathered golden scrolls, hanging mint-green and teal watery leaves and luminous cyan fern tips, a few dangling clear water drops.
High fidelity layered, dimensional painterly illustration, sumptuous texture, gorgeous detailed hand painted storybook gouache. High contrast, dark blue-violet shadows against warm golden raking light from upper left. Match twilight lighting. All silhouettes well separated with generous clear margins. Nothing above the flat walkable surfaces. NO tall structures, no characters, no icons, no HUD, no lettering, no labels, no borders, no ground or backdrop or sky, no floor shadows, no frame, no grid, no pixel art.

details.png
Use case: style-transfer. Input image 1 is the original Owl castle STYLE and MATERIAL reference. Paint a beautiful game sprite atlas for decorating paths in a high-end whimsical fantasy adventure, matching this exact twilight lighting, gothic detailing, gold ornament and painted texture. Landscape 3:2 sheet with exactly SIX distinct individual cutout objects, each in its own space, arranged in a regular strict THREE COLUMN TWO ROW grid. Each sits upright, viewed from the side in a flat 2D side-scroller, no perspective rotation, on genuinely transparent background. Keep all shapes fully isolated with broad transparent margin all around and between each. Fill each cell. No contact between sprites.
TOP LEFT: a tall crumbling winged half-arch, a single dark violet limestone column with golden filigree capital rooted among violet wisteria and white lilies. At the top a broken gothic arch curves gracefully up to the RIGHT with a golden feathered wing carving, falling ivy, like the architecture in reference.
TOP MIDDLE: one luxurious luminous hanging antique windmill lantern with vividly glowing warm yellow glass, decorative dark bronze filigree, on a slim vertical iron chain from the top edge of its own cell. Vertical chain about 1.5 times the height of the lantern; no ceiling or post. Warm inner glow in glass only.
TOP RIGHT: an elaborate windblown triangular amethyst PURPLE SILK pennant flag flying to the RIGHT from a tall slender aged gold pole with spear finial. Thin gold embroidered piping, a stylized decorative golden starburst crest like the reference, flowing forked ribbon ends.
BOTTOM LEFT: a profuse clump of gorgeous luminous white lilies, violet irises, small lilac wisteria blossoms, mint green curling ferns and dark green leaves. Full low clump, just foliage and flowers, no ground or pot, golden light on petal edges.
BOTTOM MIDDLE: a beautiful enormous intricate carved mill GEAR wheel, round with perfect radial symmetry, dark rosewood spokes and a brass rim with wooden gear teeth, bronze axles. Shown perfectly front on as a circular object, fully visible, detaches to rotate in game. No other adjoining parts.
BOTTOM RIGHT: crumbling narrow teal carved stone broken obelisk of flooded ruins entangled with twisting roots, hanging luminous blue ferns and tiny cyan bellflowers. Antique golden knotwork detail.
Highly crafted, luminous gouache storybook fantasy, enchanting mystery. Preserve rich materials and crisp dimensional depth with deep violet ambient occlusion, gilded edge glints in warm raking light from the left. No heavy black outline. No characters or gameplay HUD. NO text, labels, numbers, borders, divider lines, ground plane, cast shadows on background, scenery, sky or other props. Transparent background.
*/
