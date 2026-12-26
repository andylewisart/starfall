(function(G){
  'use strict';
  const {sin,cos,abs,PI,min,max}=Math;
  // Curves follow the actual ridges and cloud banks, far to near. The same
  // depth field fills the obscured edges behind a nearer moving silhouette.
  const sky=G.route?.sky||{sunmeadow:{sun:[333,195],start:100,end:6700,planes:[
    [.02,'M0 0H1672V941H0Z'],
    [.10,'M0 320 Q200 175 500 252 Q800 271 950 215 L1020 280 Q1250 70 1390 45 Q1310 170 1672 230 V941H0Z'],
    [.22,'M0 385L110 395 172 370 279 391 359 374 509 391 630 367 727 384 824 356 899 372 1012 385 1176 366 1374 378 1510 351 1672 380V941H0Z'],
    [.34,'M0 472L104 441 202 452 283 430 363 484 500 454 700 488 840 456 1000 421 1086 436 1264 427 1434 397 1481 408 1573 376 1672 420V941H0Z'],
    [.48,'M0 497L144 480 290 552 363 560 428 529 587 573 691 542 800 550 930 531 1038 510 1126 492 1165 508 1290 496 1383 438 1572 435 1672 471V941H0Z'],
    [.69,'M0 580Q226 674 390 613T738 648Q941 594 1131 636L1242 576Q1386 632 1502 578L1672 509V941H0Z'],
    [.91,'M0 680Q275 723 431 768T915 800Q1095 806 1264 729T1672 663V941H0Z']
  ]},falls:{sun:[276,173],start:4700,end:18500,planes:[
    [.02,'M0 0H1672V941H0Z'],
    [.13,'M0 404Q270 368 495 321T1042 296Q1219 204 1388 269L1672 174V941H0Z'],
    [.24,'M0 382L300 431 464 397 690 416 951 326 1047 296 1120 314 1241 306 1436 356 1510 290 1544 277 1588 336 1672 332V941H0Z'],
    [.38,'M0 485Q337 488 545 446L742 412 982 428 1133 328 1287 364 1429 418 1672 427V941H0Z'],
    [.59,'M0 494Q94 518 154 660Q374 718 672 730L866 646 871 456 923 409 979 387 1026 365 1086 392 1130 389 1216 385 1284 421 1272 570 1470 628 1672 594V941H0Z'],
    [.74,'M0 373Q180 419 147 659Q440 766 587 789L815 803Q954 800 1040 519Q1115 447 1218 475L1261 524 1421 514Q1512 484 1672 454V941H0Z'],
    [.98,'M0 567Q221 579 319 710Q577 891 822 868T1405 724Q1567 680 1672 606V941H0Z']
  ]},highpass:{sun:[304,248],start:16400,end:31500,planes:[
    [.02,'M0 0H1672V941H0Z'],
    [.12,'M0 429Q233 396 367 348Q470 286 639 301L882 245 1099 230 1352 256 1672 297V941H0Z'],
    [.24,'M0 478L173 450 349 481 563 440 786 316 824 326 888 278 950 228 1010 242 1083 199 1209 159 1264 114 1306 66 1385 151 1420 160 1490 225 1672 213V941H0Z'],
    [.42,'M0 505L206 472 342 510 531 488 636 507 841 450 924 384 1026 415 1081 375 1242 364 1370 299 1460 274 1672 286V941H0Z'],
    [.57,'M0 623Q220 528 394 589L555 628 719 560 873 553 993 543 1191 454 1327 467 1433 427 1548 417 1672 323V941H0Z'],
    [.78,'M0 638Q282 614 562 771Q736 830 978 742L1054 652Q1170 619 1284 638L1490 513 1672 469V941H0Z'],
    [.98,'M0 712Q352 798 580 870T1023 840Q1360 841 1483 707L1672 601V941H0Z']
  ]},underbough:{sun:[1504,195],start:7270,end:10770,planes:[
    [.02,'M0 0H1672V941H0Z'],
    [.18,'M0 0H1672V50Q1072 285 916 195T0 326Z'],
    [.37,'M0 316L402 367 535 316 764 367 992 424 1145 470 1381 392 1520 360 1672 254V941H0Z'],
    [.55,'M0 435Q236 420 395 540Q747 524 889 387Q999 290 1127 354L1221 554 1488 419 1672 458V941H0Z'],
    [.69,'M0 0H1580Q1410 94 1171 104Q880 117 709 310Q551 130 418 226Q224 201 0 477Z'],
    [.95,'M0 540Q313 557 472 777T1171 859Q1444 888 1672 629V941H0Z']
  ]}};
  const smooth=x=>{x=G.clamp(x);return x*x*(3-2*x);};

  // The title can be played immediately. Prepare the distant art away from
  // the input thread and fall back to the flat master until a layer is ready.
  function makeSky(images){
    const layers={},ready=new Set();
    let worker=null,stopped=false;
    const keys=Object.keys(sky);
    function startWorker(){
      if(!globalThis.OffscreenCanvas||!globalThis.Worker||!globalThis.createImageBitmap)return false;
      const program=`
        function canvas2d(w,h,opts){return new OffscreenCanvas(w,h).getContext('2d',opts);}
        const build=${prepareLandscape.toString()};
        self.onmessage=({data:{id,info,img}})=>{
          const plates=build(info,img,true);img.close();
          for(const p of plates)p.pic=p.pic.transferToImageBitmap();
          postMessage({id,plates},plates.map(p=>p.pic));
        };`;
      const url=URL.createObjectURL(new Blob([program],{type:'text/javascript'}));
      try { worker=new Worker(url); } finally { URL.revokeObjectURL(url); }
      return true;
    }
    function fallback(){
      if(stopped)return;
      stopped=true;worker?.terminate();worker=null;
      const remaining=keys.filter(k=>!ready.has(k));
      function process(){
        const k=remaining.shift();
        if(!k)return;
        const a=images[k+'.png'];
        const z=prepareLandscape(sky[k],a);
        layers[k]=z;ready.add(k);
        if(remaining.length)setTimeout(process,150);
      }
      setTimeout(process,5);
    }
    async function more(){
      if(!keys.some(k=>!ready.has(k))){worker?.terminate();worker=null;return;}
      const id=keys.find(k=>!ready.has(k));
      const img=await createImageBitmap(images[id+'.png']);
      worker?.postMessage({id,info:sky[id],img},[img]);
    }
    try{
      if(startWorker()){
        worker.onerror=()=>fallback();
        worker.onmessage=e=>{
          const {id,plates}=e.data;layers[id]=plates;ready.add(id);more().catch(fallback);
        };
        more().catch(fallback);
      }else fallback();
    }catch{fallback();}
    const sun={sunX:0,sunY:0,shade:0};
    function draw(c,view,s) {
      const {width:W,height:H,x:X,y:Y}=view;
      const center=X+W*.5;
      const cave=G.route?.cave?G.route.cave(s):smooth((s.y-701)/319)*smooth((s.x-7370)/500)*smooth((10930-s.x)/620);
      const cloud=smooth((center-4380)/2050),pass=smooth((center-14800)/3550);
      const mix=G.route?G.route.weights(s,center,smooth):[(1-cloud)*(1-cave),cloud*(1-pass)*(1-cave),pass*(1-cave),cave];
      let k=0,sx=0,sy=0;
      keys.forEach((key,i)=>{
        const opacity=mix[i];if(opacity<=.001)return;
        const info=sky[key];
        const scale=max(W*1.118/1672,H*1.074/941);
        const anchor=info.sun[0]/1672;
        const x=G.clamp(W*(anchor<.5?.158:.847)-anchor*1672*scale,W-1672*scale*.961,-1672*scale*.039);
        const y=G.clamp((H-scale*941)*.23,H-941*scale*.977,-941*scale*.023);
        const pan=1-2*G.clamp((center-info.start)/(info.end-info.start));
        const dx=scale*1672*.034*pan,dy=scale*941*.018*G.clamp((20-Y)/540,-1,1);
        const pic=images[key+'.png'],plates=layers[key];
        sx+=opacity*(x+info.sun[0]*scale);sy+=opacity*(y+info.sun[1]*scale);
        k+=opacity;
        const blend=opacity/k;
        const g=blend<.999?transition(W,H):c;
        g.save();
        if(!plates||Array.isArray(plates)){
          g.translate(x,y);g.scale(scale,scale);g.drawImage(pic,0,0);
          if(plates)for(const p of plates)g.drawImage(p.pic,p.x+dx*p.z/scale,p.y+dy*p.z/scale);
        }else plates.draw(g,{x,y,scale,dx,dy,mode:'motion'});
        g.restore();
        if(g!==c){c.save();c.globalAlpha=blend;c.drawImage(g.canvas,0,0,W,H);c.restore();}
      });
      sun.sunX=sx+X;sun.sunY=sy+Y;sun.shade=G.route?.shade?G.route.shade(mix):G.route?Math.max(cave,mix[4],mix[5]*.65):cave;
      atmosphere(c,W,H,s.t,sx,sy,(.48-.3*sun.shade)*(1-3.4*cave*(1-cave)),true);
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<36;i++) {
        const depth=(i*.683)%1;
        const x=((W*(.413*i+9)-center*(.012+depth*.06)+s.t*(9+depth*12))%W+W)%W;
        const y=H*((.2149*i+.062*sin(i*1.06+.42*s.t)+2)%1)-Y*.06;
        const z=.4+.6*depth;
        const size=z*(sin(s.t*1.23+i*66)+2.8);
        pool(c,x,y,size*2,size*1.72,'#fff2bf',.67*z);
      }
      G.route?.weather(c,view,s,mix);
      c.restore();return sun;
    }
    let cross;
    function transition(w,h) {
      // Fractional camera bounds must not reset the backing store on every frame.
      w=Math.ceil(w);h=Math.ceil(h);
      if(!cross)cross=canvas2d(w,h);
      if(cross.canvas.width!==w||cross.canvas.height!==h){cross.canvas.width=w;cross.canvas.height=h;}
      return cross;
    }
    return {draw,ready};
  }
  Object.assign(G,{smooth,makeSky});
})(globalThis.Garden ||= {});
