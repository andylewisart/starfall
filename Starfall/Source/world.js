// Starfall • From the violet grotto to the city of the sky whales.
// Each pass receives the same world-space transform as the actors. Only the
// slower and faster planes compensate for camera motion.
(() => {
  'use strict';
  const { PI, sin, cos, floor, ceil, min, max, pow } = Math;
  const TAU=2*PI, W=1280, H=720;
  const sat=x=>min(1,max(0,x)), wrap=(v,m)=>(v%m+m)%m;
  const phase=i=>wrap(sin(i*17.279+1.57)*6584.375,1);
  const spark=new Path2D('M0 -1 Q.08 -.09 .76 0 Q.08 .09 0 1 Q-.08 .09 -.76 0 Q-.08 -.09 0 -1');
  const cache=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c;
  };

  // A single softly joined panorama. Neither landscape needs to repeat.
  const tileWidth=1672,tileHeight=941,overlap=238;
  const nextX=tileWidth-overlap;
  function panorama(left,right){
    const canvas=cache(nextX+tileWidth,tileHeight),g=canvas.getContext('2d');
    g.drawImage(right,nextX,0,tileWidth,tileHeight);
    g.globalCompositeOperation='destination-in';
    const blend=g.createLinearGradient(nextX,0,tileWidth,0);
    blend.addColorStop(0,'#0000');blend.addColorStop(.5,'#0008');blend.addColorStop(1,'#000');
    g.fillStyle=blend;g.fillRect(0,0,canvas.width,canvas.height);
    g.globalCompositeOperation='destination-over';
    g.drawImage(left,0,0,tileWidth,tileHeight);
    return canvas;
  }

  // Source rectangles and walking line in each painted prop. The collision
  // surface passes through the middle of the illuminated top face.
  const shelves=[
    [26,86,724,257,108], [811,88,683,238,108], [86,423,617,201,444],
    [907,409,463,208,432], [84,726,611,252,748]
  ];
  const flora=[
    [4,158,615,388], [646,3,577,622], [4,632,585,554], [592,791,662,385]
  ];
  const sprays=[
    // x, y, height, width and direction of the water's arc in plate coordinates
    [174,406,202,77,1],[679,288,134,96,1],[885,469,178,88,1],
    [1052,477,167,70,1],[1290,384,163,82,-1],
    [nextX+154,407,123,48,1],[nextX+269,332,122,51,1],
    [nextX+432,310,69,59,1],[nextX+570,333,58,52,1],
    [nextX+1185,501,112,45,-1],[nextX+1363,591,87,52,-1],
    [nextX+1460,366,167,71,-1]
  ];
  const nightLights=[
    [269,142],[520,235],[1002,681],[1023,65],[1146,149],[1435,91],
    [nextX+500,170],[nextX+684,102],[nextX+946,121],[nextX+1028,132],
    [nextX+1133,125],[nextX+1193,183],[nextX+1257,92],[nextX+1311,66],
    [nextX+1472,237],[nextX+1522,285]
  ];

  window.makeWorld=(ctx,images,level)=>{
    const c=ctx,door=images['gate.png'],leaf=images['flowers.png'];
    const stone=images['isle.png'],sheet=images['steps.png'];
    const sky=panorama(images['grotto.png'],images['alcove.png']);
    const water=level.water;
    const X=.935,Y=.841,panTravel=sky.width*X-W-22;
    const skyWidth=sky.width*X,skyHeight=sky.height*Y;
    const lamps=new Map();
    let time=0,camX=0,camY=0,glow=1;

    function halo(x,y,rx,ry,color,a){
      if(a<=.003||rx<=0||ry<=0)return;
      let sprite=lamps.get(color);
      if(!sprite){
        sprite=cache(160,160);
        const g=sprite.getContext('2d'),grad=g.createRadialGradient(80,80,1,80,80,80);
        for(const [u,alpha] of [[0,'ff'],[.19,'ce'],[.42,'76'],[.73,'1f'],[1,'00']])
          grad.addColorStop(u,color+alpha);
        g.fillStyle=grad;g.fillRect(0,0,160,160);lamps.set(color,sprite);
      }
      c.save();c.globalAlpha*=sat(a);c.globalCompositeOperation='lighter';
      c.drawImage(sprite,x-rx,y-ry,2*rx,2*ry);c.restore();
    }
    function glint(x,y,size,col='#fff4cf',a=1){
      if(size<.48||a<.01)return;
      c.save();c.translate(x,y);c.scale(size,size);
      c.globalAlpha*=sat(a);c.fillStyle=col;c.fill(spark);c.restore();
    }
    function gradient(y,h,stops){
      let g=c.createLinearGradient(0,y,0,y+h);
      for(let [u,col] of stops)g.addColorStop(u,col);
      return g;
    }
    function visible(x,w=0){
      return x+w>=camX-36&&x<=camX+W+36;
    }

    function stream(x,y,h,w,dir){
      if(!visible(x-w,2*w))return;
      c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<16;j++){
        const speed=.6+phase(5*j)*.75,z=wrap(time*speed+phase(j+30),1);
        const u=phase(j)*.89-.45,side=x+u*w-dir*w*.21*pow(1-z,5);
        const head=y+h*z,len=min(14+h*.083,(1-z)*h+2);
        c.globalAlpha=sin(z*PI)*(.09+.13*phase(j+18));
        c.fillStyle=j%3?'#8cdeff':'#cfedff';
        c.beginPath();
        c.ellipse(side,head,1+phase(j+7)*1.24,len*.5,-dir*.39*pow(1-z,5),0,TAU);
        c.fill();
        if(j%3===0)c.fillRect(side,head+len*.65,1.7,3);
      }
      c.restore();
      halo(x,y+h,w*.96,h*.21,'#77dfff',.14+.042*sin(time*2+x*.12));
    }

    function distance(){
      const look=sat(camX/max(1,level.width-W));
      const bx=camX-11-look*panTravel,by=camY+min(-2,-36-.218*camY);
      const horizon=by+735*Y;
      // Draw the distant shore first. The painted water below it reuses
      // those exact colors, with independent ripples on each narrow strip.
      c.drawImage(sky,bx,by,skyWidth,skyHeight);
      for(let [x,y,h,w,d] of sprays)stream(bx+X*x,by+Y*y,Y*h,X*w,d);
      c.save();c.globalCompositeOperation='lighter';
      for(let i=0;i<13;i++){
        let x=camX+wrap(i*221.27+time*8-camX*.42,1900)-295;
        let y=horizon-9-38*phase(i)+4*sin(time*.7+i);
        halo(x,y,121+phase(i+3)*160,33+phase(i+4)*34,'#8debff',.044+.03*phase(i+9));
      }
      c.restore();
      for(let i=0;i<nightLights.length;i++){
        const [x,y]=nightLights[i],u=bx+X*x,v=by+Y*y;
        if(!visible(u-40,80))continue;
        let q=sat(sin(time*1.65+i*7.3));
        glint(u,v,q*7,'#bcf4ff',.62*q);
        halo(u,v,36,36,'#81d5ff',.26*q*glow);
      }
      const src=(camX-bx)/X;
      for(let y=horizon+3;y<camY+H;y+=3){
        const z=(y-horizon)*.006,h=3/Y;
        const dx=(.9+z*2.2)*(sin(y*1.1+time*2.9)+.8*sin(time*3.6-y*.33));
        c.drawImage(sky,src+dx,(y-by)/Y,W/X,h+.3,camX,y,W,3.32);
      }
      // Keep the silhouettes of the playable plane distinct from distant light.
      c.fillStyle=gradient(camY,H,[
        [0,'#13084132'],[.28,'#17074b61'],[.66,'#1804554c'],[1,'#18073873']
      ]);
      c.fillRect(camX,camY,W,H);
      return horizon;
    }

    function floraAt(k,x,y,w,mirror=1,angle=0){
      const [sx,sy,sw,sh]=flora[k],h=w*sh/sw;
      c.save();c.translate(x,y);c.scale(mirror,1);
      c.rotate(angle);c.drawImage(leaf,sx,sy,sw,sh,-w/2,k===1?0:-h,w,h);
      c.restore();
      if(k===2){
        const a=.53+.12*sin(time*3+x);
        halo(x,y-h*.53,w*.65,h*.58,'#ff9621',a*.51*glow);
        halo(x+mirror*w*.14,y-h*.51,w*.18,w*.18,'#ffbd28',a*.59*glow);
      }
    }
    function crystal(x,y,scale,mirror,angle=0){
      // The amethyst shoulder of the hero isle is also a loose ornament.
      c.save();c.translate(x,y);c.scale(mirror*scale,scale);c.rotate(angle);
      c.drawImage(stone,0,0,337,375,-168,-339,337,375);
      const pulse=.52+.17*sin(time*2.31+x*.035);
      halo(4,-95,181,173,'#bc38fc',pulse*.68*glow);
      halo(2,-49,118,74,'#ff67da',.24*glow);
      glint(27,-231,13*sat(sin(time*2.9+x)), '#fffaff',glow);
      c.restore();
    }
    function lantern(x,top,length,scale,index){
      const angle=.047*sin(time*1.64+index)+.013*sin(time*2.6+index*8);
      c.save();c.translate(x,top);c.rotate(angle);
      c.lineWidth=2.45*scale;c.strokeStyle='#25123d';
      c.beginPath();c.moveTo(0,-4);c.lineTo(0,length+2);c.stroke();
      c.lineWidth=.93*scale;c.strokeStyle='#d79252';
      c.beginPath();c.moveTo(.9*scale,0);c.lineTo(.9*scale,length+3);c.stroke();
      c.translate(0,length);
      c.scale(scale,scale);
      c.drawImage(sheet,1027,642,241,339,-34,-6,68,96);
      const flicker=.76+.09*sin(time*6.4+index)+.06*sin(time*10+x);
      halo(0,41,124,124,'#ff6317',.51*flicker*glow);
      halo(0,41,59,61,'#ffb42d',.75*flicker*glow);
      glint(0,42,15*flicker,'#fffad6',.86*glow);
      c.restore();
    }

    function hangingGarden(){
      // A nearer ceiling drifts relative to the waterfall arches and below
      // the lens foliage. The lights always remain behind the players.
      const offsetX=camX*.37,ceiling=camY-112;
      const count=ceil((level.width*.63+W)/235)+1;
      for(let i=0;i<count;i++){
        const x=offsetX+i*235+55*(phase(i)-.5);
        if(!visible(x-182,364))continue;
        const s=.40+.34*phase(3*i+11),d=i%2?1:-1;
        // Leave room for the constellation as it comes into view.
        // Anchor the opening to the painting instead of a screen threshold.
        const whaleX=camX-11+X*(nextX+1130)-sat(camX/(level.width-W))*panTravel;
        const whaleView=sat((510-Math.abs(x-whaleX))/244);
        const safeY=ceiling+48+18*phase(i+1);
        if(i%4!==2){
          const y=safeY-whaleView*s*181;
          crystal(x,y,s,d,PI+sin(i*9.1)*.19);
          if(i%3===0)crystal(x+110,y-3,s*.68,-d,PI-.11);
          floraAt(1,x-48,y-37,94+55*phase(i+7),d,.035*sin(time*2+i));
        }
        if(i%3!==0){
          let len=161+79*phase(i+21);
          if(i%4===0)len-=21;
          lantern(x-108,ceiling-30-whaleView*164,len,.61+.21*phase(i+4),i);
        }
      }
    }


    // Static terrain is assembled once at high resolution. Long causeways
    // retain the natural proportions of the stonework on both sides.
    function preparePlatform(p,i){
      const big=p.kind==='island'&&p.w>410;
      const type=p.kind==='secret'?4:p.w>310?(i%2?0:1):[2,3,1,0][i%4];
      const [sx,sy,sw,sh,line]=shelves[type];
      const start=p.x<=0,finish=p.x<=level.goalX&&p.x+p.w>level.goalX;
      const crystalEnd=start||finish;
      const pieces=big&&p.w>1120?2:1;
      const width=(p.w+(pieces-1)*23)/pieces;
      const k=min(width/1742,.476);
      const top=big?(crystalEnd?ceil(271*k):22):15;
      const bottom=ceil(big?480*k:p.w*sh/sw)+5;
      const image=cache(ceil(p.w*1.5),ceil((top+bottom)*1.5));
      const g=image.getContext('2d');g.scale(1.5,1.5);g.translate(0,top);
      if(big){
        for(let j=0;j<pieces;j++){
          g.save();
          g.translate(j*(width-23),0);
          if(finish||!start&&((i+j)%2)){g.translate(width,0);g.scale(-1,1);}
          if(crystalEnd)g.drawImage(stone,-6,-352*k,width+12,887*k);
          else{
            // The inner islands have a clear run-up from either direction.
            // Join two unadorned shoulders at the symmetrical lotus carving.
            g.drawImage(stone,887,0,887,887,width/2-1,-352*k,width/2+7,887*k);
            g.translate(width,0);g.scale(-1,1);
            g.drawImage(stone,887,0,887,887,width/2-1,-352*k,width/2+7,887*k);
          }
          g.restore();
        }
      }else{
        g.drawImage(sheet,sx,sy,sw,sh,0,-(line-sy)*p.w/sw,p.w,p.w*sh/sw);
      }
      return {p,i,big,type,start,finish,top,bottom,image};
    }
    const platforms=level.platforms.map(preparePlatform);
    function platform(info){
      const {p,i,big,type,start,finish,top,bottom,image}=info;
      const {x,y,w}=p;
      if(!visible(x-80,w+160))return;
      const f=.56+.18*sin(time*3.51+i*1.43);
      if(start){
        crystal(x+159,y+1,.63,1,-.15);
        floraAt(2,x+215,y+7,81,1,.024*sin(time*2));
      }
      if(finish){
        crystal(x+w-143,y+2,.91,-1,.2);
        crystal(x+w-235,y+3,.62,1,-.13);
        crystal(level.goalX-168,y+1,.49,1,-.23);
        floraAt(2,level.goalX+148,y+4,105,1,.035*cos(time*1.5));
      }
      if(big&&!start&&!finish){
        // Short flowers read as trim even where the player passes a checkpoint.
        const center=x+w*(i%2?.12:.88);
        floraAt(i%3?3:0,center,y+8,min(w*.16,96),i%2?1:-1,.025*cos(i+time*1.9));
      }
      if(type===4)halo(x+w*.5,y+12,w*.68,81,'#9255ff',.28*glow);
      c.drawImage(image,x,y-top,w,top+bottom);
      if(big){
        if(w>1120){
          floraAt(1,x+w*.5,y+5,127,-1,.043*sin(time*1.92));
          floraAt(1,x+w*.5-69,y+12,86,1,.032*sin(time*2.1));
        }
        const pillar=finish?x+w-56:x+54;
        if(start||finish)halo(pillar,y-33,113,107,'#cf52ff',f*glow);
        for(let j=0;j<2;j++){
          const center=x+(j?.91:.09)*w;
          halo(center,y+39,56,61,'#ff940d',f*.42*glow);
          if(i%3===1||i%3===0&&j)floraAt(1,center,y+4,73+j*21,j?1:-1,.025*sin(time*1.86+i));
        }
        if(w<=1120)halo(x+w*.5,y+41,111,64,'#ffac39',f*.31*glow);
      }else{
        const gold=type===3||type===2;
        halo(x+w*.5,y+26,w*.55,46,gold?'#ff972b':'#c24dff',glow*(.13+f*.22));
      }
      const scan=wrap(time*.23+i*.462,1);
      glint(x+(.15+.73*scan)*w,y+4,8*sat(sin(scan*PI)), '#fff8cd',.8*glow);
    }
    function gate(win){
      const x=level.goalX,y=level.goalY,k=296;
      if(!visible(x-k*.64,k*1.28))return;
      const a=.62+.075*sin(time*3.9)+win*.3;
      halo(x,y-139,211,202,'#ff832b',a*.34*glow);
      c.drawImage(door,x-k*.5,y-k*.934,k,k);
      halo(x,y-112,96,101,'#ffae2c',glow*(.22+.16*a+.56*win));
      for(let d of [-1,1]){
        const u=x+d*92;
        halo(u,y-65,69,75,'#ff670b',glow*(a+.09*cos(u+time*5)));
        halo(u,y-65,31,34,'#ffb424',.72*glow);
      }
      if(win>0){
        const q=sat(win*1.6);
        halo(x,y-111,42+q*88,185,'#ffda7a',q*.9);
        halo(x,y-5,197,70,'#ffb532',q*.75);
        for(let i=0;i<24;i++){
          let u=wrap(time*.56+i*.371,1);
          glint(x+sin(i*26.76)*(.25+u)*118,y-234*u,sin(u*PI)*8*q,i%3?'#fffbd2':'#ffc164');
        }
      }
    }

    // Reflections use reversed strips of the actual island paintings. A separate
    // shallow-water layer integrates the lower stalactites into the lake.
    function lake(horizon){
      if(horizon>camY+H)return;
      c.save();
      const frontDepth=H+camY-water;
      if(frontDepth>0){
        c.fillStyle=gradient(water-2,132,[[0,'#146dd000'],[.15,'#008be239'],[.65,'#166cc685'],[1,'#25147d9b']]);
        c.fillRect(camX,water-2,W,frontDepth+2);
        for(let {p,image,top,bottom} of platforms){
          if(!visible(p.x,p.w)||water-p.y>230)continue;
          const base=(water-p.y)*.085+water,unit=image.height/(top+bottom);
          c.save();c.globalAlpha=.19;
          for(let d=0;d<frontDepth;d+=4){
            const offset=sin(d*2.37+time*3.6)*6+4*cos(time*4+d*.51);
            const v=min(image.height-8,(top+(frontDepth-d)*.9)*unit);
            c.drawImage(image,0,v,image.width,6,p.x+offset,base+d,p.w,4.5);
          }
          c.restore();
        }
      }
      c.globalCompositeOperation='lighter';
      for(let i=0;i<190;i++){
        const x=camX+wrap(i*237.18+sin(time*2.12+i)*18-camX*.7,W+72)-36;
        const y=water-1+phase(i*3.58)*139;
        if(y>camY+H)continue;
        const size=phase(i+2),a=.11+.1*sin(time*3.4+i*173);
        c.globalAlpha=a;c.fillStyle=i%5===0?'#fbd9ff':'#61f7ff';
        c.beginPath();c.ellipse(x,y,2+size*26,1.08,0,0,TAU);c.fill();
      }
      c.restore();
      if(frontDepth<=0)return;
      for(let {p,i} of platforms){
        if(p.y<water-230||!visible(p.x-90,p.w+180))continue;
        const a=.51+.18*cos(i*2.3+time*3);
        for(let d of [-1,1]){
          const x=p.x+p.w*(.5+d*.38);
          if(!visible(x-80,160))continue;
          const color=(d>0||i%2)?'#cf54ff':'#ffa53f';
          halo(x,water+23,96,63,color,.23*a*glow);
          c.save();c.globalCompositeOperation='lighter';c.fillStyle=color;
          for(let j=0;j<17;j++){
            let y=water+4+j*5,alpha=.2+.2*sin(j*12.3+time*3.1);
            c.globalAlpha=alpha*glow;
            c.beginPath();c.ellipse(x+sin(j*16.41+time*2.23)*21,y,4+phase(j*i+2)*18,1.4,0,0,TAU);c.fill();
          }
          c.restore();
        }
      }
      c.save();c.globalCompositeOperation='lighter';
      for(let i=0;i<17;i++){
        let center=camX+wrap(170*i*.61-camX+14,W+200)-100;
        let u=wrap(time*.41+i*.341,1);
        const y=water+phase(i)*39;
        c.strokeStyle='#7ce5ff';c.lineWidth=1.2;c.globalAlpha=.38*sin(u*PI);
        c.beginPath();c.ellipse(center,y,34+73*u,3+u*7,0,.24,PI*.81);c.stroke();
        c.globalAlpha=.21*sin(u*PI);
        c.beginPath();c.ellipse(center,y,29+60*u,2+u*5,0,PI*1.12,PI*1.87);c.stroke();
      }
      c.restore();
    }
    function motes(factor,count,radius){
      c.save();c.globalCompositeOperation='lighter';
      for(let i=0;i<count;i++){
        const phaseShift=i*1.94+time*1.31;
        const x=camX+wrap(phase(i*14+factor)*1460+16*cos(phaseShift)-camX*factor,1460)-90;
        const y=camY+wrap(phase(i*4+9)*778-time*(8+phase(i)*9)-camY*factor,778)-29;
        const a=pow(.5+.5*sin(time*1.74+i*1.52),3);
        const tint=i%4?'#9eeaff':'#ffdc78';
        glint(x,y,a*radius+1,tint,.43+a*.43);
        if(a>.7)halo(x,y,9,9,tint,.17*a*glow);
      }
      c.restore();
    }
    function foreground(){
      const base=max(camY+H,727),ceiling=min(camY,0);
      const offset=camX*1.28,first=floor(offset/171)-1;
      for(let i=first;i<first+11;i++){
        const x=camX+171*i-offset+phase(i+37)*52;
        if(!visible(x-123,246))continue;
        const d=i%2?1:-1;
        if(phase(i+54)>.34){
          const y=base+27+32*phase(i*3+37);
          if(i%4===0){
            crystal(x,y,.52,d,-.17);
            halo(x,y-56,91,75,'#af42ff',.28*glow);
          }
          floraAt(i%3?3:0,x-9,y,147+63*phase(i+16),d,.029*sin(time*1.47+i));
          if(i%5===1)floraAt(2,x-77,y+1,93,d,.038*cos(time*1.99+i));
        }
        if(phase(34*i+4)>.44){
          const y=ceiling-63-45*phase(i+8);
          floraAt(1,x,y,101+phase(i+46)*47,d,.039*sin(time*1.65+i));
          if(i%3===1)crystal(x+51,y+23,.42,d,PI+.23);
        }
      }
    }
    function sync(s){
      camX=s.camX;camY=s.camY;time=s.t;glow=s.glow??1;
    }
    return {
      back(s){
        sync(s);c.save();
        const horizon=distance();
        hangingGarden();
        motes(.51,77,4.6);
        for(const info of platforms)platform(info);
        gate(s.win||0);
        lake(horizon);
        c.restore();
      },
      front(s){
        sync(s);c.save();foreground();motes(1.11,22,5.7);c.restore();
      }
    };
  };
})();
/* Built-in imagegen • new Starfall scenery prompts
alcove.png
Create a new painted background plate for the next region of the original game. The supplied image is our reference for the exact visual language, landscape proportions, depth, lighting, water horizon position, and color. Wide 16:9 luminous digital gouache painting. Enchanted vast crystal cave palace in the far distance. Keep the same aquamarine-blue rippled lake across the entire bottom 22%, open all the way across. Towering organic vaulted sapphire cave columns, distant sweeping arches with shimmering cyan waterfalls, tiny amethyst geodes, gauzy mist hovering at water level, magical warm little amber windows in faint winding spires of an ancient indigo underground city arising from the rock in the FAR background. On the upper middle-right, a spectral translucent mother whale and tiny calf formed of glowing azure star constellations swim gently through an indigo galaxy. Blues and rich violets. A subtle ribbon of aurora light rose, blue and lavender around the upper edge. Receding layers of terrain, fantasy painting, nuanced painterly brushwork, atmospheric depth and soft edges. Keep the center spacious and medium dark for future action. No characters, no people, no dragon, no UI, no text, no HUD, no hearts, NO foreground platforms, no foreground items, no portal or door, no bank along bottom edge, no collectibles. Full bleed edge to edge.

steps.png
Art asset sheet to accompany our original painted 2D platformer's floating stone isle in image 1 and magical gate in image 2. Genuinely transparent RGBA background. Landscape image, exactly six distinct assets, strictly arranged in 2 columns and 3 rows, well separated in their cells, no clipping, no touching. No text, labels, shadows, gridlines, particles or background. Painterly gouache storybook fantasy, rich jewel-tone turquoise, indigo, glowing crystalline lilac, purples, deep blue shadows with vivid golden highlights. Five small floating stone platforms each with a fully clear, light lilac perfectly FLAT level walkable surface, side view, horizontal all the way across, glowing warm rim. Nothing sticking up above the walking surface. Entire silhouette floats free.
Top left: a wide floating purple stone brick ledge with warm bronze scroll carving, thin long tapered amethyst crystals pointing down from its underside, turquoise trailing ivy. 
Top right: a broad indigo geode stone shelf hung with tiny pink bellflowers and teal trailing vines.
Middle left: a narrow floating sapphire-indigo stone step with a golden glowing sunburst carving underneath, pink blossoms. 
Middle right: short floating purple mossy stone step with dangling golden bell flowers.
Bottom left: enchanted floating lilac crystal step with a gold rim, moon crescent motif on front and icicle points below.
Bottom right cell ONLY: one isolated antique dangling magical hanging lantern carved into a lotus shape with elegant gold metalwork, glowing warm yellow glass panels, small gilded top suspension loop and dangling teardrop charm, straight on, no cord. 
Ensure five platforms and one lantern on transparent background in the strict two columns and three rows grid layout. No other objects, no visible grid.
*/

