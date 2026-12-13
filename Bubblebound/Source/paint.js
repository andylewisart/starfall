(()=>{
  const {PI,sin,cos,pow}=Math, tau=2*PI;
  window.makePaint=async canvas=>{
    canvas.width=1920;canvas.height=1080;
    const c=canvas.getContext('2d',{alpha:false}), cast=window.makePaintCast(c);
    const [bg,isle,gate,leaf]=await Promise.all(['grotto','isle','gate','flowers'].map(async name=>{
      let i=new Image();i.src=window.assets?.[name+'.png']||name+'.png';await i.decode();return i;
    }));
    function colors(g,a){a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
    const grad=(x,y,u,v,...a)=>colors(c.createLinearGradient(x,y,u,v),a);
    const radial=(x,y,r,...a)=>colors(c.createRadialGradient(x,y,0,x,y,r),a);
    function shape(p,fill,edge,w=1){
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
    }
    function oval(x,y,w,h,fill,edge,l,a=0){
      let p=new Path2D();p.ellipse(x,y,w,h,a,0,tau);shape(p,fill,edge,l);
    }
    function halo(x,y,r,col,alpha=1){
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
      oval(x,y,r,r,radial(x,y,r,col,col+'48',col+'00'));c.restore();
    }
    function glint(x,y,r,col='#fff2c5'){
      if(r<.25)return;
      c.save();c.translate(x,y);c.scale(r,r);
      shape(new Path2D('M0 -1 Q.075 -.08 .76 0 Q.075 .08 0 1 Q-.075 .08 -.76 0 Q-.075 -.08 0 -1'),col);
      c.restore();
    }
    function orb(x,y,rx,ry,t,small=false){
      c.save();c.translate(x,y);c.scale(rx*.01,ry*.01);
      halo(0,0,146,'#ff60b5',.54);
      const paint=colors(c.createRadialGradient(0,0,23,0,0,100),['#29228573','#632abd63','#85edff55','#fff5bf69','#ff89edb2']);
      oval(0,0,100,100,paint,'#fff6fa',2.4);
      c.save();
      c.beginPath();c.arc(0,0,99,0,tau);c.clip();
      c.rotate(-.84+.24*sin(t*4));
      let hue=['#ff5abf','#9962ff','#41f2ff','#f8f389','#ff86e9','#9f56ff','#6debff'];
      for(let i=0;i<7;i++){
        let a=18*sin(t*2+i*.85)+26*i-78,off=47*cos(t*2+i*.6);
        let p=new Path2D();p.moveTo(-110,a-25);p.bezierCurveTo(-20,a+63-off,18,a-60+off,118,a);
        p.bezierCurveTo(39,a-38+off,-51,a+82-off,-110,a-9);
        shape(p,grad(-98,0,98,0,hue[i]+'db',hue[i]+'54',hue[(i+1)%7]+'cc'));
      }
      c.restore();
      const p=new Path2D('M-95 -6 C-86 -92 -14 -112 48 -82 Q-42 -97 -95 -6');
      shape(p,'#fffbffae');
      oval(-58,-63,24,10,'#fffefe',null,0,-.72);
      oval(-78,-37,5,7,'#fffadf');
      oval(59,68,23,6,'#fffdce',null,0,-.7);
      if(!small){
        glint(76,-60,10+4*sin(t*5));glint(-70,57,9);
        oval(75,-39,6,10,'#ffd9f6bf',null,0,-.7);
        oval(47,41,2,2,'white');
      }
      c.restore();
    }
    function star({x,y,age},i,t){
      if(age>=.13)return;
      c.save();c.translate(x,y-Math.max(0,age)*125);c.rotate(sin(t*3+i)*.17);
      let k=age>0?(1-age/.13):1+.06*sin(t*4+i);
      c.scale(k,k);c.lineJoin='round';
      halo(0,0,44,'#ff8718',.86);
      let p=new Path2D();
      for(let i=0;i<10;i++){
        let a=i*PI/5,r=i%2?10.9:21;
        p[i?'lineTo':'moveTo'](sin(a)*r,-cos(a)*r);
      }
      p.closePath();shape(p,'#d4780c','#7c3c20',4);
      c.translate(0,-2);
      shape(p,grad(0,-22,0,22,'#fffddd','#ffed30','#ff9c07'),'#fff3a2',2);
      glint(-5,-6,9,'#fff');c.restore();
    }
    function burst(x,y,t,count,r0,tint){
      if(t<0||t>.64)return;
      let u=t/.64;
      for(let i=0;i<count;i++){
        let a=i*2.4,r=r0+(40+sin(i*71)*24)*(1-(1-u)**3),px=x+r*cos(a),py=y+r*sin(a)+u*(42*u-14);
        if(i%5===0&&r0>55){let sz=(11+6*cos(i))*(1-u);orb(px,py,sz,sz,t,true)}
        else glint(px,py,(10+5*cos(i*63))*(1-u),i%3?tint:'#fff');
      }
    }
    // Background and moving water sit on a slower plane than the ledges.
    function distance(t,drift){
      c.save();c.translate(-drift*.39,0);
      c.drawImage(bg,-27,-10,1334,753);
      let veil=grad(0,0,0,714,'#12094526','#17074977','#17035816','#2a0867a6');
      c.fillStyle=veil;c.fillRect(-27,-4,1334,736);
      c.globalCompositeOperation='lighter';
      for(const [x,y,w,h] of [[502,212,51,137],[681,346,70,113],[842,351,54,119],[1028,281,58,162],[87,303,43,99]]){
        for(let j=0;j<23;j++){
          let v=(j*.671+t*(.71+.29*cos(j)))%1;
          let px=x+sin(j*8)*w*.38-14*pow(1-v,4),py=y+v*h;
          c.globalAlpha=.17*sin(v*PI);
          oval(px,py,1.25,17,'#6fbaff');
        }
      }
      for(let j=0;j<96;j++){
        const x=650+sin(j*13)*604+27*sin(t*2+j),y=585+(j*53)%138;
        c.globalAlpha=.21+.2*sin(j+t*4);
        oval(x,y,4+pow(sin(j*88),4)*26,.86,'#6eddff');
      }
      c.restore();
    }
    function cluster(x,y,scale,flip,a=0){
      c.save();c.translate(x,y);c.rotate(a);c.scale(scale*flip,scale);
      c.drawImage(isle,0,0,342,403,-171,-354,342,403);c.restore();
    }
    function portal(x,y,t){
      c.drawImage(gate,x-114,y-208,228,228);
    }
    function lamp(x,y,t,glow){
      c.save();c.translate(x,y-104);c.rotate(.055*sin(t*2+x));c.translate(0,104);
      const p=new Path2D('M0 -165 V-20 M-12 8Q-21 -13 0 -24 Q21 -13 12 8 L0 15Z');
      shape(p,grad(0,-24,0,11,'#9e411f','#ffc934','#ffdf6c'),'#451d48',4);
      for(let d of [-1,1]){
        let stem=new Path2D();stem.moveTo(0,-23);stem.quadraticCurveTo(d*13,-9,0,14);shape(stem,null,'#a74827',2);
      }
      oval(0,-20,9,4,'#d57533','#66233c',2);
      oval(0,13,11,4,'#d57533','#66233c',2);
      oval(0,21,3,5,'#ffbe42');
      let f=glow*(.76+.1*sin(t*6+x)+.095*sin(t*9.4));
      halo(0,-3,95,'#ff6a0e',f*.64);
      halo(0,-3,43,'#ffad23',f*.95);glint(0,-3,13*f);
      c.restore();
    }
    function magic(s){
      const {t,glow=1,bx,by,br,blow,cheer,pop}=s;
      if(!glow)return;
      c.save();c.globalAlpha=glow;
      const pulse=pow(Math.max(0,1-Math.abs(pop+.04)/.38),2);
      let beam=.43+.09*sin(t*4)+blow*.33;
      halo(39,454,186,'#e14bf8',beam);halo(86,411,87,'#9868ff',beam);
      halo(1305,309,173,'#ad49ff',.57+.29*cheer);
      halo(1183,343,156,'#ff6729',.16+.53*cheer);
      for(let d of [-1,1]){
        const x=1183+d*69;
        halo(x,382,73,'#ff880e',.61+.29*cheer+.12*sin(5*t+d));
        halo(x,382,23,'#ffd61a',.84);
      }
      halo(s.dx+43,s.dy-23,137,'#fb4aca',.16+.36*blow);
      halo(78,582,92,'#ff9326',.38+.1*sin(t*2.6));
      if(br>1)halo(bx,by,br*2.29,'#c358f4',.28);
      halo(640,553,268,'#ff7cd2',pulse*.9);
      for(let {x,y,age} of s.stars)if(age>0&&age<.38)halo(x,y,123,'#ffb422',.54*(1-age/.38));
      c.globalCompositeOperation='lighter';
      for(let [x,y,r,col,amount] of [[418,597,155,'#ac58ff',beam],[852,592,145,'#ff8842',.26+.33*cheer],[bx,637,105,'#fd6be8',br/110+pulse]]){
        c.save();c.translate(x,y);c.scale(1,.47);
        halo(0,0,r*1.26,col,.7*amount);c.restore();
        for(let i=0;i<31;i++){
          let u=sin(i*51),v=sin(i*123.34+t*1.5),k=cos(i*17+t*3);
          c.globalAlpha=Math.min(1,glow*amount*(.25+.24*k));
          oval(x+(v*.45+u*.27)*r,y+sin(i*13)*r*.32,9+8*cos(i*33+t*2),1.3,col);
        }
        c.globalAlpha=glow;
      }
      c.restore();
    }
    function platform(edge,y,d,t,cheer){
      c.save();c.translate(edge,y);c.scale(-d,1);
      c.drawImage(isle,-707,-168,708,426);
      if(d===1)portal(-295,-3,t);
      cluster(d===1?-465:-376,0,.62,1);
      halo(d===1?-432:-376,-47,135,'#e364ff',.32+.08*sin(t*3));
      glint(-349,53,7+5*sin(t*4+d));
      c.restore();
    }
    return s=>{
      const {t,x,y,br,bs,bx,by}=s;
      c.setTransform(1.5,0,0,1.5,0,0);
      let drift=(x-592)*.062;
      distance(t,drift);
      c.save();c.translate(-drift,0);
      platform(430,535,-1,t,s.cheer);platform(888,430,1,t,s.cheer);
      if(x<430||x>888){
        const roof=x<430?535:430;
        c.globalAlpha=Math.max(.05,.62-Math.abs(y-roof)*.004);
        c.save();c.translate(x,roof);c.scale(1,.19);oval(0,0,48,48,radial(0,0,48,'#1b0639','#200832be','#27123b00'));c.restore();c.globalAlpha=1;
      }
      if(br>0){
        if(t>2.52)halo(bx,659,111,'#ff73ef',.42*(s.glow??1));
        orb(bx,by,br*bs,br/bs,t);
      }
      for(let j=0;j<6;j++){
        let q=(t-1.49-j*.117)/1.36;
        if(q<0||q>1)continue;
        let r=(6+(j%3)*4)*sin(PI*q);
        orb(424+q*172,278+sin(j*32)*37-152*q,r,r,t+j,true);
      }
      s.stars.forEach((a,i)=>star(a,i,t));
      magic(s);
      oval(x,s.y-75,118,118,radial(x,s.y-75,118,'#10093477','#16033243','#16033200'));
      cast(s);
      burst(640,562,s.pop,32,69,'#ffd1ff');
      s.stars.forEach(a=>burst(a.x,a.y,a.age,15,3,'#ffe556'));
      burst(990,417,t-5.08,16,13,'#fbadff');
      for(let j=0;j<19;j++){
        let u=(t-5.37-.026*j)/.63;if(u<0||u>1)continue;
        glint(x+(j%2?1:-1)*(52+u*69),y-116-85*u+sin(j*53)*42,12*sin(u*PI),j%3?'#ffe77c':'#ffd8fa');
      }
      c.restore();
      // Near crystals crop against the lens rather than the walking plane.
      c.save();c.translate(-drift*1.85,0);
      lamp(172,152,t,s.glow??1);lamp(1081,121,t,s.glow??1);
      for(let [x,y,h,d] of [[-16,-16,.88,1],[185,-18,.56,-1],[322,-42,.51,1],[1231,-13,.79,-1],[1060,-39,.51,1]]){
        cluster(x,y,h,d,PI);
      }
      cluster(20,786,.88,1,.22);cluster(195,769,.52,-1,.22);
      cluster(1235,788,1,-1,-.25);cluster(1061,777,.54,1,-.13);
      for(let [xx,yy,w,h] of [[75,-106,157,210],[211,-98,104,159],[1090,-117,155,176],[1185,-86,130,194],[-42,-90,120,232]]){
        c.save();c.translate(xx+w*.5,yy);
        c.rotate(.034*sin(1.75*t+xx));
        c.drawImage(leaf,647,1,583,620,-w*.5,0,w,h);c.restore();
      }
      for(let [xx,yy,w,h] of [[-93,632,215,142],[144,666,151,99],[1002,676,224,116],[1198,624,176,120]]){
        c.drawImage(leaf,592,791,662,385,xx,yy,w,h);
      }
      c.restore();
      for(let j=0;j<91;j++){
        let px=646+sin(j*146.51)*623+21*cos(t+j*5)-drift*.87;
        let py=368+sin(j*87.3)*344+21*sin(t*1.3+j*5);
        glint(px,py,1.1+pow(.5+.5*sin(2.57*t+j*878),5)*6,j%5?'#c2fbff':'#fff4b5');
      }
    };
  };
})();
/* Painted scenery • built-in Imagegen prompts
grotto.png
Create a beautiful standalone hand-painted PARALLAX BACKGROUND PLATE, widescreen 16:9 edge-to-edge high resolution. The supplied image is reference ONLY for setting and colors. Show JUST the distant environment in a 2D side-view platformer, an enormous bioluminescent grotto with a starry sapphire-blue vaulted ceiling, distant aqueduct-like natural arches, gauzy turquoise waterfalls tumbling down mossy cliffs, luminous blue mist and receding layered valleys of ethereal blue-violet rock, small magical amethyst geodes blooming on the distant clifftops, deep blue aquamarine lake filling bottom 22% with painterly ripples reflecting light. A dreamlike underground kingdom. Soft atmospheric luminous children's fantasy storybook painting, painterly gouache strokes and edges, nuanced layered lighting, magical light filtering from upper right. Rich azure, ultramarine, turquoise and indigo. Keep center spacious, misty blue and medium-dark in value for future action reading. No hero, no animals, no whale, no dragon, no UI, no hearts, no text, no collectibles, NO foreground platforms, no foreground items, no portal or door, no land in foreground, no bank along bottom edge. Open lake all the way across the bottom edge. Full bleed, no frame.

isle.png
One high quality 2D platform game platform asset on transparent background, landscape composition. Use supplied image for design language, but illustrate JUST ONE wide freestanding floating stone platform, centered, entirely visible and isolated. Straight side-on platformer view with a perfectly horizontal walkable top from left to right. Silhouette like a broad rectangular floating island ending in irregular long pointed stalactites below. Width twice total height. Follow the magical fantasy style and colors of the image, lush gouache storybook painted brushwork. It is made of ancient indigo blue-purple carved stone blocks, deep shadow below, decorated with elegant worn gold-inlay lotus carving in front, fringed with drooping vines with turquoise heart leaves, glowing pink and lavender five-petal flowers, tiny warm golden bioluminescent bell flowers along the sides, luminous glints and rim lights. The thin flat walking surface is light lilac, brightly lit by light from above, its edge lined with turquoise moss and tiny flowers. At the LEFT EXTREME END OF THE PLATFORM ONLY a beautiful tall cluster of glowing faceted violet and pink quartz crystals sprouts on top. The entire remaining walking area is completely clear, has nothing at all above it and extends fully to the right end. No grass clumps taller than the feet. No characters, creatures, door, symbols in air, backgrounds, drop shadow or UI. Full asset with all edges visible. Transparent background.

gate.png
A single isolated video game scenery asset, a magical sealed door for a crystal cave platform game. Reference is for style and door design at far right only. Illustrate just the door on transparent background. A beautifully hand-painted rounded arched double door facing the viewer straight on, purple wood with elegant glowing golden lotus flower emblem and luminous golden spirals. Surround with chunky violet indigo carved stone bricks forming a rounded arch and abundant drooping turquoise ivy and tiny pink blossoms over the top of the arch. Two little warm amber lanterns standing on either side of the door, sprays of bright flowers at the foot. Beautiful storybook painterly gouache lighting with magical highlights and visible brush strokes. Door with arch nearly as wide as it is tall. Entire door and arch sit flat on an invisible straight horizontal floor, isolated, completely visible. No ground, no platform, no stairs, no background, no cast shadow, no text, no UI, no character or animal. Transparent background, square.
*/
