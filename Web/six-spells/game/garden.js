// A trunk, articulated boughs and clusters of hanging flowers. The banks
// share one gust clock with the river, even when the camera is panning.
function makeRiverGarden(terrain,art,world,wind,front,settings){
  const {s,layout:L}=world,{sin,cos,PI,abs,min,max,exp}=Math;
  const sunlight=makeGardenLight(terrain,settings),c=sunlight.layer;
  const sheet=art['wisteria.png'],trail=art['trail.png'],flowers=art['flowers.png'];
  // Reduce each isolated piece to just above its projected size. Sampling
  // straight from the full atlas skips whole flowers as the branches sway.
  function filtered(img,x,y,w,h,scale,edge){
    let pic=canvas2d(w,h);
    if(edge)pic.clip(new Path2D(edge));
    pic.drawImage(img,x,y,w,h,0,0,w,h);
    const dw=Math.ceil(w*scale),dh=Math.ceil(h*scale);
    while(pic.canvas.width>dw){
      const next=canvas2d(max(dw,Math.round(pic.canvas.width/2)),max(dh,Math.round(pic.canvas.height/2)));
      next.drawImage(pic.canvas,0,0,next.canvas.width,next.canvas.height);
      pic=next;
    }
    return pic.canvas;
  }
  function part(x,y,w,h,px,py,scale,edge){
    const pic=filtered(sheet,x,y,w,h,scale,edge);
    const shade=canvas2d(pic.width,pic.height);
    shade.drawImage(pic,0,0);
    shade.globalCompositeOperation='source-atop';
    shade.fillStyle='#27133752';shade.fillRect(0,0,w,h);
    return (far=false,g=c)=>g.drawImage(far?shade.canvas:pic,-px,-py,w,h);
  }
  const trunk=part(0,0,774,877,0,0,.76,'M0 0H719V218L767 227V412H722V877H0Z');
  const green=part(719,0,503,375,489,255,.7,'M0 0H503V274L379 298 252 357 0 375V286L58 220 0 201Z');
  const pink=part(1221,0,553,361,13,320,.7);
  const cluster=scale=>part(850,364,271,504,231,10,scale,'M100 0H271V504H0V60Z');
  const tassel=cluster(.172),pendant=cluster(.30);
  const oats=part(1228,383,510,470,246,445,.15);
  const details=new Map();
  const marker=filtered(trail,1014,0,521,450,.42);
  const trees=[[38,L.bank,.378,1],[L.east+296,L.terrace,.298,-1]];
  // Sockets are in the trunk painting. The last entries are the pendants
  // on a bough, positioned relative to the joint so they follow it in an arc.
  const limbs=[
    [250,168,-1,.91,.12,false,[]],[444,164,1,.92,-.14,false,[]],
    [342,268,1,1.04,.24,true,[[377,-140,.50],[431,-104,.32]]],
    [233,255,-1,.79,-.29,false,[[258,-70,.41],[318,-110,.31]]],
    [194,391,1,.73,.12,false,[[363,-113,.44]]],
    [215,135,1,.95,.04,true,[[271,-91,.44],[314,-117,.62]]],
    [421,174,-1,.83,.37,true,[[258,-110,.41],[340,-116,.51]]],
    [390,272,1,.82,-.31,false,[[373,-111,.38]]],
    [228,320,-1,.69,.08,true,[[299,-103,.54]]],
    [459,289,1,.69,.24,true,[[334,-132,.55],[285,-111,.69]]]
  ];
  // Position the high-resolution tree in device pixels. Fractional camera
  // motion is sampled here, so the downsample needs only one filter.
  const canopy=canvas2d(1056,798);
  function tree(x,y,k,side,cam){
    const t=s.t,push=wind.pressure(x,.09);
    pool(c,x,y,118*k/.32,9,'#33223a',.68);
    const {e,f}=c.getTransform();
    const left=Math.floor(x+e)-264,top=Math.floor(y+f)-373;
    const g=canopy;
    g.clearRect(0,0,1056,798);
    g.save();g.scale(2,2);g.translate(x+e-left,y+f-top+3);g.scale(k*side,k);
    g.transform(1,0,-.062*push*side,1,0,0);
    g.translate(-325,-839);
    for(let i=0;i<limbs.length;i++){
      if(i===3)trunk(false,g);
      const [u,v,d,z,r,flower,drops]=limbs[i],phase=x+i*2.176;
      const root=x+(u-325)*k*side,tip=root+side*d*341*k*z;
      const load=wind.pressure(tip,.055+.021*(i%4)),f=load*side*d;
      const swish=sin(2*t+phase)*.015+sin(3.43*t+i)*.012+f*.039*sin(14*t+phase);
      const bend=r+swish+f*.327;
      g.save();g.translate(u,v);g.rotate(r*d*.05);
      g.scale(d*z,z);g.rotate(bend);
      if(!flower)g.scale(-1,1);
      (flower?pink:green)(i<3,g);
      if(!flower)g.scale(-1,1);
      for(const [a,b,size] of drops){
        const motion=wind.pressure(tip,.135+size*.096);
        g.save();g.translate(a,b);
        g.rotate(-bend-.246-1.13*side*d*motion+.069*sin(phase+size*15+3*t));
        g.scale(size,size);pendant(i<3,g);g.restore();
      }
      g.restore();
    }
    g.restore();
    sunlight.cast(g.canvas,x,y,left-e,top-f,cam);
    c.drawImage(g.canvas,left-e,top-f,528,399);
  }
  function meadow(x,y,h,seed){
    const v=wind.pressure(x),t=s.t;
    const idle=.068*sin(2.16*t+x)+.042*sin(3*t+seed);
    const sign=seed%2?1:-1;
    pool(c,x,y-2,h*.65,h*.114,'#3b3316',.62);
    // Flex at the roots. Stems in front lag the low, dense grass.
    c.save();c.translate(x,y+2);c.scale(sign*h/445,h/445);
    const a=idle+sign*v*.91;
    c.transform(1,0,-sin(a),cos(a),0,0);
    oats(seed%3===2);c.restore();
    const lift=wind.pressure(x,.034);
    const sweep=lift*1.07+idle;
    const sun=seed%2?'#f6d66e':'#ffe9a1';
    const grassInk=c.createLinearGradient(0,y,0,y-h*.75);
    grassInk.addColorStop(0,'#41471c');grassInk.addColorStop(.45,seed%2?'#657626':'#839232');
    grassInk.addColorStop(.86,'#b7b944');grassInk.addColorStop(1,'#efce71');
    c.fillStyle=grassInk;
    for(let i=0;i<13;i++){
      const q=i/12,b=sin(i*4.777+seed);
      const ox=x+(q-.5)*h*.69,oy=y+1;
      const lean=(q-.5)*2.56+.42*b;
      const len=h*(.42+.235*cos(i*4.3+seed)+.16*sin(q*PI));
      const bend=lean+sweep*(.88+.1*b)+.056*sin(i+6*t);
      const mx=ox+.49*len*sin(bend*.57),my=oy-.49*len*cos(bend*.57);
      const tx=mx+.54*len*sin(bend),ty=my-.54*len*cos(bend);
      c.beginPath();c.moveTo(ox-1,oy);c.quadraticCurveTo(mx-1.3,my,tx,ty);
      c.quadraticCurveTo(mx+1.15,my,ox+1,oy);c.fill();
      if(i%4===2&&len>24){
        c.fillStyle=sun;
        c.beginPath();c.ellipse(tx,ty,1.12,len*.079,bend,0,2*PI);c.fill();c.fillStyle=grassInk;
      }
    }
  }
  const grass=[
    [65,72],[127,39],[191,23],[208,30],[317,22],[360,27],[393,38],
    [426,61],[456,47],[485,32],[544,48],[564,31],[588,17],
    [2413,38],[2443,55],[2485,43],[2516,63],[2550,38],[2570,54],[2590,78],
    [2614,51],[2648,32],[2694,35],[2730,45],[2764,62],[2805,36],[2836,70],
    [2887,46],[2924,30],[2955,18],[3013,13],[3162,35],[3218,29],[3443,56]
  ];
  // Let the long racemes hang out over the water. Their stems sit in
  // the ivy at the edge of the stonework, below the walkable surface.
  const vines=[[185,49,45],[211,50,57],[343,9,53],[368,17,71],[549,4,84],[578,13,59],
    [2455,13,75],[2483,5,62],[2505,16,82],[2650,11,56],[2670,18,73],[2834,49,53],
    [2855,51,61],[2980,10,73],[3002,15,53],[3117,18,69],[3141,9,48],[3265,52,62],
    [3285,50,48],[3450,14,64]];
  function tuft(img,sx,sy,w,h,x,y,dw,dh){
    if(!details.has(x))details.set(x,filtered(img,sx,sy,w,h,1.16*dw/w));
    c.save();c.translate(x+dw*.5,y+dh*.89);
    c.rotate(wind.pressure(x+dw*.5,.05)*.48+.031*sin(s.t*2.18+x));
    c.drawImage(details.get(x),-dw*.5,-dh*.89,dw,dh);c.restore();
  }
  function draw(X,cam){
    if(X>760&&X+1600<L.east-85)return;
    c.clearRect(0,0,1600,900);
    c.save();c.setTransform(terrain.getTransform());
    for(const [x,top,len] of vines){
      if(x<X-100||x>X+1700)continue;
      const hinge=sin(s.t*2.5+x*.1)*.064-.27-wind.pressure(x,.12+len*.001)*.94;
      c.save();c.translate(x,(x<L.west?L.bank:L.terrace)+top);
      c.rotate(hinge);c.scale(len/573,len/482);tassel(true);c.restore();
    }
    for(const [x,y,z,dir] of trees)if(x>X-374&&x<X+1974)tree(x,y,z,dir,cam);
    if(X<780)c.drawImage(marker,40,L.bank-163,201,174);
    for(let i=0;i<grass.length;i++){
      const [x,h]=grass[i];
      if(x<X-98||x>X+1698)continue;
      meadow(x,x<L.west?L.bank:L.terrace,h,i);
    }
    if(X<780){
      tuft(trail,0,0,487,451,-24,L.bank-126,154,142);
      tuft(trail,0,0,487,451,469,L.bank-57,73,66);
    }
    if(X+1600>L.east-40){
      tuft(flowers,590,790,663,392,L.east-11,L.terrace-64,132,78);
      tuft(trail,0,0,487,451,2581,L.terrace-41,55,48);
      tuft(trail,0,0,487,451,2756,L.terrace-36,48,42);
      tuft(trail,0,0,487,451,3451,L.terrace-116,147,136);
      tuft(flowers,0,644,595,531,3146,L.terrace-73,97,87);
    }
    c.restore();
    const [x,y]=trees[X<780?0:1];
    sunlight.apply(x,y,cam);
  }
  // Petals come from the flowering boughs. Smaller husks tumble off the
  // grass. Their release times use the same front that bends each stem.
  function flake(shadow,mid,edge,leaf){
    const a=canvas2d(48,30);
    const ink=a.createLinearGradient(22,4,22,27);
    ink.addColorStop(0,edge);ink.addColorStop(.4,mid);ink.addColorStop(1,shadow);
    a.fillStyle=ink;a.strokeStyle=shadow;a.lineWidth=1;
    a.beginPath();a.moveTo(2,19);
    a.bezierCurveTo(14,-4,32,leaf?11:-3,46,leaf?7:13);
    a.bezierCurveTo(37,leaf?23:31,18,27,2,19);
    a.fill();a.stroke();
    a.beginPath();a.moveTo(3,19);a.quadraticCurveTo(20,10,43,12);
    a.lineWidth=1.6;a.strokeStyle=edge;a.stroke();
    return a.canvas;
  }
  const flecks=[flake('#79366e','#fd98d3','#fff2bd'),flake('#563c94','#c993ff','#fff4f1'),
    flake('#667523','#b7cd30','#fff686',true),flake('#ac602d','#ffd453','#fffdcd',true)];
  const litter=[],frac=x=>x-Math.floor(x),sat=x=>min(1,max(0,x));
  for(const [x,y,k,side] of trees){
    for(let i=0;i<39;i++){
      const dx=sin(i*7.36)*355;
      litter.push([x+side*k*dx,y-k*(660+98*cos(i*2.08)-abs(dx)*.22),i%3,8+frac(i*.396)*13]);
    }
  }
  for(const [x,h] of grass)if(h>35)for(let j=0;j<2;j++){
    litter.push([x,(x<L.west?L.bank:L.terrace)-h*.84,2+j,7+5*frac(x*.1421)]);
  }
  function scatter(X,c=front){
    for(const g of wind.gusts)for(let i=0;i<litter.length;i++){
      const [x,y,id,w]=litter[i],d=g.dir*(x-g.x),q=i*1.736+g.t*4.06;
      const u=g.age-wind.arrival(d)-.103-.28*frac(i*.747);
      if(u<=0||u>=1.77)continue;
      const force=wind.range(d)*g.strength;
      if(force<.14)continue;
      const f=1-exp(-u*3),rise=id<2?72:142;
      const px=x+g.dir*(f*force*(230+156*cos(q))+u*157+23*f*sin(q+u*9));
      if(px<X-30||px>X+1630)continue;
      const py=y+u*u*92-f*(rise*(.5+.4*sin(3.2*q))+39*cos(u*7.4+q));
      const alpha=sat(u*24)*sat((1.77-u)*2.4)*sat(force*1.42);
      c.save();c.translate(px,py);
      c.rotate(sin(u*8+q)*1.09+u*cos(q)*5);
      c.scale(1,.17+.98*abs(cos(q*5+u*7)));
      c.globalAlpha=alpha;
      c.drawImage(flecks[id],-w*.5,-w*.32,w,w*.64);
      c.restore();
    }
  }
  return {draw,scatter};
}
