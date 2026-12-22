// Shared optics for the evening puzzles. Each painting has its own sun
// and cut lines, including the distant bridge and the near canopy.
function eveningStage(c,art,world,settings,scene){
  const {sin,cos,floor,min,max,PI,abs}=Math;
  const {s,puzzle}=world,{sprite,target}=puzzleSprites(c,art,settings);
  const dark=scene!=='foxglove',snow=scene==='highrail';
  const sun=snow?[266,163]:dark?[299,178]:[287,104];
  const atmosphere=snow?[
    [.17,'M0 146L74 194 157 228 275 265 391 320 468 244 616 355 692 326 840 251 918 307 1104 244 1192 276 1290 143 1330 171 1371 132 1414 94 1508 189 1544 172 1672 229V941H0Z'],
    [.33,'M0 238L170 284 269 342 359 328 592 423 873 448 973 396 1194 379 1250 389 1473 281 1672 297V941H0Z'],
    [.5,'M0 327L70 292 228 381 324 403 399 466 635 515 753 519 1021 542 1150 511 1466 398 1526 308 1601 267 1672 232V941H0Z'],
    [.76,'M0 463L67 479 213 550 253 521 376 601 691 655 820 705 1015 691 1176 650 1373 570 1417 510 1560 506 1672 461V941H0Z'],
    [.94,'M0 665L179 744 415 838 660 877 1121 926 1396 826 1672 638V941H0Z']
  ]:dark?[
    [.26,'M0 334L133 363 363 412 608 410 1031 391 1148 379 1320 350 1365 301 1384 323 1397 264 1448 233 1453 201 1502 236 1522 292 1538 267 1569 322 1672 310V941H0Z'],
    [.47,'M0 490Q220 521 453 538Q792 567 956 540L1156 515 1418 485 1672 482V941H0Z'],
    [.65,'M0 535Q115 540 149 619Q195 594 231 674Q364 587 479 697Q560 625 713 677Q789 710 809 767Q886 660 976 713Q1062 622 1197 680Q1376 567 1443 620Q1521 488 1672 538V941H0Z'],
    [.98,'M0 690Q218 671 355 778Q674 733 734 811Q1174 622 1318 754Q1606 556 1672 621V941H0Z']
  ]:[
    [.19,'M0 109L355 120 490 197 644 265 751 292 884 286 972 153 1095 142 1242 179 1350 36 1672 112V941H0Z'],
    [.43,'M0 213L363 268 493 358 672 463 768 461 818 502 951 412 1026 331 1124 318 1247 122 1459 82 1672 11V941H0Z'],
    [.67,'M0 0H251L265 78 351 164 354 280 435 437 547 520 619 572 833 616 922 539 1047 496 1292 484 1451 321 1585 317 1672 281V941H0Z'],
    [.91,'M0 378Q183 454 266 544L377 550 527 686 761 814 837 868 1003 771 1116 747 1277 657 1375 632 1469 431 1672 416V941H0Z']
  ];
  const skyInfo={sun,planes:[[.02,'M0 0H1672V941H0Z'],...atmosphere]};
  const clamp=x=>max(0,min(x,1)),frac=x=>x-floor(x),smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
  const hue={ice:'#89f6ff',bubble:'#ff94e0',water:'#49ccff',luck:'#96ffb9',fire:'#ff9b35',gold:'#ffd951'};
  function skyPaint(sky,cam,t,X,Y){
    const sx=cam.sunX-X,sy=cam.sunY+Y;
    sky.draw(c,cam);
    c.save();
    const v=c.createLinearGradient(0,0,0,900);
    v.addColorStop(0,'#08103900');v.addColorStop(.67,snow?'#09103b2b':dark?'#07174f3b':'#0d283018');
    v.addColorStop(1,dark?'#08083192':'#06313e77');
    c.fillStyle=v;c.fillRect(0,0,1600,900);
    c.globalCompositeOperation='screen';
    if(settings.light){
      pool(c,sx,sy,dark?278:450,dark?278:361,dark?'#ffb96e':'#ffcb5e',.23+.04*sin(t*.68));
      if(!dark){
        const u=cam.scale;
        const ax=cam.x+u*831+cam.dx*.19,ay=cam.y+u*194+cam.dy*.19;
        for(let i=0;i<27;i++){
          const p=frac(i*.419+t*(.7+.23*sin(i)));
          pool(c,ax+sin(8*i)*31-18*p,ay+p*122,4+sin(i),32,'#ecf7ff',.23*sin(PI*p));
        }
      }
    }
    if(dark)for(let i=0;i<51;i++){
      const a=.5+.5*sin(t*1.65+i*.829),x=frac(.711*i)*1600+cam.dx*.16,y=76+frac(.451*i)*318;
      if(i%7===0)twinkle(c,x,y,3+5*a*a,t*.25+i,'#fff7be',a);
      else pool(c,x,y,2.8,2.8,'#fffeed',a*.8);
    }
    for(let j=0;j<48;j++){
      const z=.38+.6*frac(j*.8931);
      const x=frac(j*.618+3+sin(t*.55+j)*.016-X*z/1800)*1800-100;
      const y=frac(j*.457+t*(snow?.061:-.039)*z)*900;
      const a=sin(t*1.5+j)**2,r=2+z*2;
      pool(c,x,y,r,r,snow?'#baffff':'#fff5a7',a*.81);
      if(!snow&&j%3===0)pool(c,x,y,4*r,4*r,'#ffb638',a*.26);
    }
    c.restore();
  }
  function shade(terrain,X,Y){
    terrain.save();terrain.globalCompositeOperation='source-atop';
    const g=terrain.createLinearGradient(0,374+Y,0,818+Y);
    g.addColorStop(0,snow?'#1410442f':'#2c0b6822');
    g.addColorStop(.55,snow?'#11205633':'#48277019');
    g.addColorStop(1,'#070a3a89');
    terrain.fillStyle=g;terrain.fillRect(0,0,1600,900);
    terrain.restore();
  }
  function sparkle(x,y,w,h,col,phase=0,strength=1){
    for(let i=0;i<4;i++){
      const v=phase+i*PI/2+s.t*1.7;
      twinkle(c,x+cos(v)*w,y+sin(v)*h,5+3*sin(v*3),v,col,(.6+.35*cos(v*2))*strength);
    }
  }
  function highlight(a,w,h){
    if(!a||s.miss||s.done||s.wand>.2||settings.scout!=null)return;
    c.save();c.globalCompositeOperation='screen';
    const color=hue[a.kind];
    pool(c,a.x,a.y,w*1.59,h*1.46,color,.3+.1*sin(s.t*4));
    sparkle(a.x,a.y,w,h,color);
    c.restore();
  }
  function arc(a,b,rise,size,tone,time=s.t){
    const n=max(9,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/18));
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<n;i++){
      const u=(i+frac(time*2.47))/n;
      const px=a.x+(b.x-a.x)*u,py=a.y+(b.y-a.y)*u-rise*sin(u*PI);
      const r=size*(.7+.29*sin(i+.953*time));
      pool(c,px,py,r*2.5,r*2.5,tone,.57);
      pool(c,px,py,r,r,'#fffad5',.94);
    }
    c.restore();
  }
  function ledge(n,pixels){
    const rect=[[8,33,747,298,.33],[778,32,746,301,.33],[16,400,732,247,.034],[784,400,739,247,.034],
      [9,741,740,253,.053],[780,740,744,228,.056]][n];
    const [x,y,w,h,top]=rect;
    return sprite('skybridges',x,y,w,h,pixels,'enamel',.5,top);
  }
  const picture={skyInfo,skyPaint,shade,skyImage:scene+'.png',noStatue:true,cool:dark,ownAim:true};
  return {sprite,target,clamp,smooth,frac,sparkle,highlight,arc,ledge,picture,hue,
    focus:()=>puzzle.aim(target())||puzzle.aim()};
}
