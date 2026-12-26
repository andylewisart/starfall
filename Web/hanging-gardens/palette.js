// Build tangent normals once per piece at its working resolution. Sample
// five sun directions in object space, blended as pieces rotate, give up
// their shadow or cross the sun. No canvas readback in the animation loop.
(function(G){
  'use strict';
  const {round,ceil,max,min,cos,sin,hypot}=Math;
  function exposures(image,material,opts) {
    const {width:w,height:h}=image,light=makeDayRelief(image,opts,material);
    const frames=[];
    for (const u of [-1,-.5,0,.5,1]) {
      const out=new ImageData(image.data.slice(),w,h);
      const a=1.38*u;
      light(out.data,w*(.5+sin(a)*2.05),h*.5-w*cos(a)*2.05);
      frames.push(out);
    }
    return frames;
  }
  // The windwork sheet has diffuse backlighting in the spaces between
  // its moving parts. Recover coverage before resizing and baking normals.
  function windCutout(image,key,sx,sy,w,h){
    const g=canvas2d(w,h,{willReadFrequently:true});
    g.drawImage(image,sx,sy,w,h,0,0,w,h);
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    const wheel=key==='wings',bud=key==='bud';
    for(let j=0;j<d.length;j+=4){
      const a=d[j+3];
      if(a<64){d[j+3]=0;continue;}
      const r=d[j],green=d[j+1],b=d[j+2],low=min(r,green,b);
      const chroma=max(r,green,b)-low;
      const paper=G.smooth((low-136)/47)*G.smooth((68-chroma)/43);
      if(wheel){
        // Keep blue enamel highlights, cut the neutral wedges at the hub.
        d[j+3]=255*G.smooth((a-209)/36)*(1-paper*(1-G.smooth((a-248)/3)));
      }else if(bud&&(j>>2)<w*306&&low>100){
        // Fine strands at the top of the dandelion transmit sky light.
        d[j+3]=a*G.smooth((a-62)/164)*(.16+.84*max(G.smooth((chroma-16)/55),G.smooth((low-222)/31)));
      }else{
        const glint=G.smooth((a-240)/10)*G.smooth((low-213)/33);
        d[j+3]=255*G.smooth((a-164)/80)*(1-paper*(1-glint));
      }
    }
    g.putImageData(pixels,0,0);
    return g.canvas;
  }
  function makePalette(images,settings) {
    const stamps={},banks=new Map(),queue=[];
    let busy=false,worker=null;
    const lit={light:true,warm:settings.warm,rim:settings.rim};
    try {
      if(globalThis.OffscreenCanvas&&globalThis.Worker){
        const src='const blurField='+blurField.toString()+
          ';const makeDayRelief='+makeDayRelief.toString()+
          ';const build='+exposures.toString()+
          ';onmessage=({data})=>{const frames=build(data.im,data.type,data.opts).map(im=>{const c=new OffscreenCanvas(im.width,im.height);c.getContext("2d").putImageData(im,0,0);return c.transferToImageBitmap()});postMessage(frames,frames)}';
        const link=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
        try {worker=new Worker(link);}finally{URL.revokeObjectURL(link);}
        worker.onerror=()=>{worker.terminate();worker=null;busy=false;next();};
        worker.onmessage=e=>{
          queue.shift().frames=e.data;
          busy=false;next();
        };
      }
    }catch{worker=null;}
    function next(){
      if(!queue.length||busy)return;
      busy=true;
      const o=queue[0],g=o.g,im=g.getImageData(0,0,g.canvas.width,g.canvas.height);
      if(worker){
        worker.postMessage({im,type:o.material,opts:lit},[im.data.buffer]);return;
      }
      setTimeout(()=>{
        o.frames=exposures(im,o.material,lit).map(img=>{
          const layer=canvas2d(img.width,img.height);layer.putImageData(img,0,0);
          return layer.canvas;
        });
        queue.shift();busy=false;next();
      },10);
    }
    function piece(g,material,u,v) {
      const o={g,material,u,v,frames:null};
      if(material)queue.push(o);
      return o;
    }
    function clip(key,source,r,px,mat='petals',x=.5,y=.5,path){
      const [sx,sy,w,h]=r;
      const g=canvas2d(px,max(1,round(px*h/w)),{willReadFrequently:true});
      g.imageSmoothingQuality='high';g.save();g.scale(px/w,g.canvas.height/h);
      if(path)g.clip(new Path2D(path));
      const image=images[source+'.png'];
      if(source==='windwork')g.drawImage(windCutout(image,key,sx,sy,w,h),0,0,w,h);
      else g.drawImage(image,sx,sy,w,h,0,0,w,h);
      g.restore();
      stamps[key]=piece(g,mat,x,y);
    }
    function render(c,cam,o,x,y,w,angle=0,flip=1,alpha=1) {
      if(!o||alpha<=0||w<=0)return;
      const pic=o.g.canvas,h=pic.height*w/pic.width;
      c.save();c.translate(x,y);if(angle)c.rotate(angle);if(flip!==1)c.scale(flip,1);
      const x0=-o.u*w,y0=-o.v*h;
      c.globalAlpha*=G.clamp(alpha);
      if(o.frames&&settings.light){
        const dx=cam.sunX-x,dy=cam.sunY-y;
        const u=(dx*cos(angle)+dy*sin(angle))*flip-(.5-o.u)*w;
        const d=dy*cos(angle)-dx*sin(angle)-(.5-o.v)*h;
        const f=G.clamp(2+u*2.15/hypot(u,min(d,-152),180),0,4);
        const lo=min(3,Math.floor(f)),a=f-lo;
        if(a<.96)c.drawImage(o.frames[lo],x0,y0,w,h);
        if(a>.04){
          if(a<.96)c.globalAlpha*=a;
          c.drawImage(o.frames[lo+1],x0,y0,w,h);
        }
      }else c.drawImage(pic,x0,y0,w,h);
      c.restore();
    }
    function stamp(c,cam,key,...p){render(c,cam,stamps[key],...p);}
    function makeBank(p){
      const id=p.type+':'+p.w;if(banks.has(id))return banks.get(id);
      const w=p.w;
      const px=round(w*1.06),g=canvas2d(px+64,248,{willReadFrequently:true});
      const kind=p.type==='vine'?'grass':p.type;
      g.imageSmoothingQuality='high';g.save();g.translate(32,43);g.scale(px/w,px/w);
      const own=G.route?.ledge?.(p,images);
      if(own)makeLedges(g,own.images,own.atlas)(own.kind,0,0,w);
      else makeLedges(g,images,['ice','snow','vault'].includes(kind)?'winter':'vale')(kind,0,0,w);
      g.restore();
      const q=piece(g,kind==='ice'?'enamel':'stone',32/g.canvas.width,43/g.canvas.height);
      banks.set(id,q);return q;
    }
    function bank(c,cam,p,lift=0,scale=1){
      const q=makeBank(p),w=p.w*q.g.canvas.width/(q.g.canvas.width-64);
      render(c,cam,q,p.x+(1-scale)*p.w/2,p.y+lift,w*scale);
    }
    function warm(land) {
      const head=land.slice(0,6);
      for(const p of head)makeBank(p);
      for(const p of land)if(p.type!=='spring')makeBank(p);
      next();
    }
    clip('seedling','sunwork',[136,598,255,363],99,'petals',.5,.85);
    clip('closed','sunwork',[117,2,281,474],103,'botanical',.5,.988);
    clip('open','sunwork',[546,2,438,474],159,'petals',.5,.988);
    clip('mirror','sunwork',[1033,2,487,477],146,'enamel');
    clip('dial','framework',[45,0,476,1024],345,'timber',.505,481/1024);
    clip('pillar','framework',[623,0,297,1024],196,'enamel',.495,.979);
    clip('footing','dais',[35,83,981,867],437,'stone',.505,.981);
    clip('roost','dais',[1062,83,443,867],268,'stone',.5,.981);
    clip('receiver','framework',[996,0,516,1024],264,'enamel',.5,.265);
    clip('sunbeam','brass',[1052,28,452,430],194,'enamel',.85,.408);
    clip('socket','brass',[25,21,462,448],145,'timber');
    clip('charged','brass',[537,21,462,448],145,'enamel');
    clip('plinth','brass',[11,659,492,275],239,'timber',.5,.955);
    clip('violet','brass',[607,520,324,480],156,'enamel',.5,.54);
    clip('honey','brass',[1119,520,324,480],156,'enamel',.5,.54);
    clip('flower','sunwork',[536,498,453,516],179,'petals',.5,.821);
    clip('cosmos','springwing',[17,30,476,440],142,'petals');
    clip('clematis','springwing',[517,8,491,481],146,'petals');
    clip('buttercup','springwing',[1034,39,475,388],136,'petals',.51,.52);
    clip('stem','springwing',[24,503,464,486],161,'petals',.513,.973);
    clip('wing','springwing',[550,504,380,489],91,'petals',.948,.596);
    clip('nectar','springwing',[1034,581,486,293],72,'botanical',.543,.615);
    clip('sun','sunwork',[1032,497,490,499],115,'timber');
    clip('bud','windwork',[1072,4,450,497],144,'petals',.5,.981);
    clip('wings','windwork',[39,8,446,440],177,'enamel');
    clip('post','windwork',[647,0,227,511],94,'timber',.52,.973);
    clip('trail','windwork',[11,515,469,503],165,'petals',.5,.086);
    clip('vine','windwork',[513,581,509,339],262,'petals');
    clip('house','windwork',[1097,512,375,509],134,'timber',.5,.97);
    // Each painted attachment retains its own socket. Motion is evaluated
    // from parent to child rather than sliding the whole tree over its roots.
    clip('root','wisteria',[0,0,774,877],445,'timber',325/774,839/877,'M0 0H719V218L767 227V412H722V877H0Z');
    clip('green','wisteria',[719,0,503,375],302,'petals',489/503,255/375,'M0 0H503V274L379 298 252 357 0 375V286L58 220 0 201Z');
    clip('pink','wisteria',[1221,0,553,361],347,'petals',13/553,320/361);
    clip('sprig','wisteria',[850,364,271,504],94,'petals',231/271,10/504,'M100 0H271V504H0V60Z');
    clip('oats','wisteria',[1228,383,510,470],132,'petals',246/510,445/470);
    clip('daisy','trail',[0,0,510,460],174,'petals',.5,.958);
    clip('blueleaf','flowers',[0,0,633,625],163,'petals',.5,.785);
    clip('littlebell','flowers',[0,625,621,624],174,'petals',.5,.92);
    clip('purple','flowers',[619,640,631,610],178,'petals',.5,.906);
    clip('vineflower','flowers',[667,0,575,652],132,'petals',.5,.19);
    clip('perch','trail',[1011,0,522,488],170,'timber',.5,.955);
    clip('mount','trail',[0,504,504,516],161,'timber',.5,.947);
    clip('bird','trail',[510,494,489,527],167,'timber',.5,.952);
    clip('beacon','trail',[1050,481,483,543],350,'timber',.5,.965);
    clip('warm','pebble',[84,69,626,410],411,'botanical',.515,.955);
    clip('magic','pebble',[834,0,651,493],390,'botanical',.5,.789);
    clip('strain','pebble',[124,554,555,432],346,'botanical',.477,.969);
    clip('happy','pebble',[839,516,586,488],370,'botanical',.454,.962);
    for(let i=0;i<6;i++)clip('pebble'+i,'expressive',[42+496*(i%3),29+512*(i>2),458,439],229,'botanical',.51,.71);
    clip('belly','joints',[38,32,501,436],238,'botanical');
    clip('paw','joints',[639,56,316,426],134,'botanical',.562,.289);
    clip('hip','joints',[1096,53,363,432],157,'botanical',.491,.306);
    clip('tail','joints',[43,542,483,425],185,'botanical',.18,.78);
    clip('pads','joints',[614,565,337,388],117,'botanical',.71,.746);
    clip('orbit','joints',[1065,566,404,359],151,'botanical');
    clip('arch','heartbell',[9,0,775,995],586,'timber',.523,.979);
    clip('bell','heartbell',[786,92,727,829],374,'botanical',.5,.108);
    clip('pipseed','visitors',[84,27,406,458],116,'petals',.5,.962);
    clip('nest','visitors',[513,90,508,390],148,'petals',.5,.93);
    clip('flake','visitors',[1062,0,454,477],112,'enamel');
    clip('dolphin','visitors',[48,519,448,501],227,'enamel',.5,.95);
    clip('heart','visitors',[560,500,447,506],144,'timber');
    clip('belfry','sanctuaries',[27,5,471,476],386,'timber',.54,.98);
    clip('peartree','sanctuaries',[526,9,486,476],432,'enamel',.444,.98);
    clip('shell','sanctuaries',[1050,8,450,470],352,'enamel',.5,.967);
    clip('chime','sanctuaries',[49,490,410,523],106,'enamel',.5,.055);
    clip('pear','sanctuaries',[581,493,343,504],96,'enamel',.534,.052);
    clip('drop','sanctuaries',[1088,486,376,527],81,'enamel',.5,.055);
    clip('quill','visitors',[1067,512,431,494],127,'petals');
    clip('star','charms',[940,940,310,310],75,null);
    clip('plume','thunderplume',[0,0,625,625],198,'petals');
    clip('jewel','badges',[107,7,322,494],77,null);
    clip('cascade','cascade',[22,8,980,1512],544,'enamel',.5,.95);
    clip('glacier','glacier',[22,8,980,1512],544,'enamel',.5,.95);
    clip('spark','badges',[1102,523,333,476],71,null);
    clip('lamp','badges',[586,2,361,489],124,'enamel',.5,.045);
    for(let i=0;i<4;i++)clip('briar'+i,'briar',[i%2*627,Math.floor(i/2)*627,627,627],164,'petals',.5,.88);
    G.route?.decorate(clip);
    return {warm,bank,stamp,icon:k=>stamps[k].g.canvas,get pending(){return queue.length;}};
  }
  Object.assign(G,{makePalette});
})(globalThis.Garden ||= {});
