// Depth contours are in the coordinates of each 1672 × 941 painting.
(function(G){
  'use strict';
  const {sin,cos,PI,abs,max,min}=Math;
  const scene=(sun,start,end,...layers)=>({sun,start,end,planes:[[.02,'M0 0H1672V941H0Z'],...layers]});
  const valley={...landscapes.valley,start:40,end:6300};
  const snow=G.route;
  snow.sky={
    'mount-dry':valley,
    'mount-foothills':valley,
    'mount-canopy':scene([178,122],5700,10800,
      [.2,'M0 356 Q193 151 605 290T1117 200L1672 160V941H0Z'],
      [.43,'M0 293L115 402 307 247 520 374 617 405 791 526 966 437 1080 363 1296 263 1672 321V941H0Z'],
      [.56,'M0 508Q251 191 429 417T785 675Q963 549 1142 539L1331 476 1452 312 1672 380V941H0Z'],
      [.77,'M0 0H591Q286 103 244 278L131 422 61 523 59 941H0Z M905 0H1672V941H1224L1284 545 1050 401 1063 309 853 166Z'],
      [.98,'M0 470L36 543 95 466 117 589 207 531 254 678 316 612 350 738 492 692 596 802 759 870 957 854 1024 716 1086 736 1124 631 1190 669 1234 561 1289 671 1392 534 1524 644 1672 484V941H0Z']),
    'mount-ridge':scene([205,282],9630,13800,
      [.22,'M0 524L614 478 875 325 1014 199 1150 180 1300 24 1463 104 1672 0V941H0Z'],
      [.41,'M0 424Q297 426 728 652L1031 356 1272 213 1471 221 1672 130V941H0Z'],
      [.61,'M301 941L661 667 751 477 990 469 1052 341 1176 216 1247 355 1441 190 1672 128V941Z'],
      [.91,'M584 941L824 845 880 706 1013 687 1066 488 1193 447 1221 364 1293 357 1467 97 1530 0H1672V941Z']),
    'mount-snowbell':scene([87,287],12140,18720,
      [.17,'M0 350L269 242 361 275 518 169 583 119 649 247 798 284 987 347 1300 240 1672 118V941H0Z'],
      [.37,'M0 300L159 397 260 325 499 424 726 482 1076 223 1310 271 1672 183V941H0Z'],
      [.55,'M0 354L108 487 495 494 628 412 758 359 822 375 921 229 1010 294 1086 223 1120 45 1210 116 1230 251 1322 273 1420 197 1672 254V941H0Z'],
      [.76,'M0 525L134 644 220 673 332 725 473 673 588 560 821 501 1090 449 1397 412 1672 321V941H0Z'],
      [.98,'M0 563L265 836 628 941H0Z M907 941L1128 737 1393 566 1518 292 1556 361 1629 46 1672 83V941Z']),
    'mount-glacier':scene([662,36],17170,24600,
      [.2,'M0 5L206 141 290 115 412 101 512 143 597 142 660 162 742 153 782 161 805 154 887 175 970 161 1071 153 1219 96 1265 146 1321 158 1414 128 1451 153 1532 99 1672 123V941H0Z'],
      [.42,'M0 144L174 169 365 238 378 204 391 237 411 241 427 265 508 265 520 242 530 260 656 257 668 237 682 255 833 241 845 221 858 240 922 232 942 201 955 227Q1041 167 1137 224L1156 199 1172 222 1355 214 1463 195 1534 169 1550 130 1566 161 1672 161V941H0Z'],
      [.63,'M0 340L152 279 179 258 194 203 219 261 299 323 355 389Q475 377 570 425T759 435L797 446 933 400 947 444 1099 448 1132 415 1294 427 1451 357 1672 281V941H0Z'],
      [.83,'M0 322L89 421 155 378 198 496 256 459 324 573 416 599 1160 589 1230 532 1281 436 1324 481 1342 414 1398 526 1479 315 1560 369 1588 72 1672 128V941H0Z'],
      [.98,'M0 0H392L366 195 341 16 266 55 260 143 243 77 165 182 146 295 129 150 62 327 0 401Z M386 0H663L519 31 493 90 471 0 433 18 424 159Z M1224 0H1672V198L1529 89 1504 150 1473 64 1464 194 1441 38 1371 20 1368 146 1341 9 1261 12 1252 87Z M0 730H1672V941H0Z']),
    'mount-summit':scene([197,149],23400,32760,
      [.25,'M0 466L378 526 504 429 609 483 976 374 1195 346 1407 184 1672 297V941H0Z'],
      [.46,'M0 551L177 615 476 541 648 621 1117 415 1202 305 1273 265 1293 113 1347 5 1420 121 1433 226 1511 211 1579 349 1672 283V941H0Z'],
      [.68,'M0 645L341 797 724 736 996 461 1329 351 1456 304 1475 367 1672 387V941H0Z'],
      [.94,'M0 755L199 822 664 890 1021 807 1168 641 1318 605 1470 648 1672 517V941H0Z']),
    'mount-lakeshore':scene([195,271],31200,34660,
      [.24,'M0 405L301 312 506 308 737 205 846 236 947 144 1067 72 1165 198 1368 259 1672 185V941H0Z'],
      [.4,'M0 198L319 398 600 291 922 383 1493 318 1672 233V941H0Z'],
      [.58,'M0 372L112 337 145 147 175 200 202 361Q648 451 1099 445L1672 271V941H0Z'],
      [.81,'M0 496Q652 477 1672 512V941H0Z'],[.98,'M0 764H1672V941H0Z'])
  };
  snow.weights=(s,x,smooth)=>{
    const w=Array(Object.keys(snow.sky).length).fill(0);
    // The valley on a later visit has its water back. The mill puzzle only
    // uses the remaining stored water, so solving it doesn't refill a river.
    let i=s.open.p2!=null?1:0;
    const changes=[[5720,1630],[9940,1490],[12110,950],[16900,1750],[23200,1440],[31100,1880]];
    for(const [j,[lo,span]] of changes.entries()){
      if(x<lo)break;
      if(x<lo+span){w[j+2]=smooth((x-lo)/span);w[i]=1-w[j+2];return w;}
      i=j+2;
    }
    w[i]=1;return w;
  };
  snow.weather=(c,v,s,mix)=>{
    const {width:W,height:H}=v,t=s.t;
    const flurry=mix[4]+mix[6]*.69+mix[5]*.24+mix[3]*.31;
    if(mix[2]>.01)for(let i=0;i<18;i++){
      const a=(G.rand(i+8)+.112*t)%1;
      const x=G.rand(i+72)*W+38*sin(i+t),y=(.24+.6*G.rand(i+58)-.155*a)*H;
      pool(c,x,y,12,14,'#ffca51',mix[2]*sin(a*PI)*.43);
      pool(c,x,y,2.6,3,'#ffef94',mix[2]*sin(a*PI));
    }
    if(flurry<.02)return;
    for(let i=0;i<92;i++){
      const p=G.rand(i+129),size=1.34+3.48*p*p;
      const a=(G.rand(i+47)+(.035+.096*p)*t)%1;
      const x=((G.rand(i)*W-.15*v.x*p-51*a*p+32*cos(t*.64+i))%W+W)%W;
      const y=a*H;
      const gust=s.wind?G.clamp(windAt(s.wind,s.t,x+v.x,y+v.y),-1,1):0;
      pool(c,x+gust*128,y-gust*31,size*1.5,size*1.59,'#ecffff',flurry*sin(a*PI)*(.58+.32*p));
    }
  };
  function windAt(g,t,x,y){
    const d=(x-g.x)*g.d,u=t-g.at-d/1000;
    return u<0||d<0||d>1075?0:g.d*G.clamp(1-abs(y-g.y)/434)*sin(PI*G.clamp(u/.96));
  }
  snow.decorate=clip=>{
    clip('wheelhouse','wheelhouse',[8,0,785,1002],575,'timber',.516,.985);
    clip('spokes','wheelhouse',[793,175,727,762],348,'timber',.501,.5);
    clip('wheel','sluices',[48,15,415,451],405,'timber',.505,.49);
    clip('sluice','sluices',[562,40,408,412],242,'enamel');
    clip('bead','sluices',[1124,16,308,469],114,'enamel',.5,.577);
    clip('sail','sluices',[18,514,481,423],415,'timber',.5,.96);
    clip('tunnel','sluices',[514,534,506,403],438,'stone',.5,.985);
    clip('berg','sluices',[1030,518,501,447],383,'enamel',.5,.98);
    for(const [i,k] of ['fir','cottage','lamp-post','heather','hares','quartz'].entries()){
      clip(k,'mount-village',[(i%3)*512,i>2?512:0,512,512],[375,481,189,198,175,246][i],
        ['botanical','timber','timber','botanical','botanical','enamel'][i],.5,[.934,.93,.89,.92,.91,.915][i]);
    }
    for(const key of ['cascade','frozen'])clip('big-'+key,'mount-'+key,[0,0,1254,1254],765,null,.5,.921);
  };
  snow.icons=[['hill',870,'wheel',42],['perch',464,'wings',33],['brook',702,'cascade',34],['cabin',286,'hares',41],
    ['pool',295,'dolphin',30],['nest',239,'nest',35],['cradle',962,'berg',39],['basin',958,'big-cascade',42],
    ['welcome',550,'plume',40],['peak',1320,'sail',54]];
  const props=[
    ['trail',128,'house',173],['lip',213,'perch',165],['roof',135,'house',183],
    ['nest',278,'nest',165],['arch',550,'bird',187],['cabin',337,'cottage',478],['cabin',45,'fir',269],
    ['pool',668,'fir',266],['pass',333,'lamp-post',203],['climb',83,'heather',131],
    ['crest',154,'fir',272],['bowl',250,'quartz',186],['aerie',85,'quartz',109],
    ['cradle',192,'tunnel',380],['cradle',562,'quartz',135],
    ['spill',707,'quartz',235],['basin',162,'fir',270],['catch',67,'heather',115],
    ['skate',876,'quartz',183],['welcome',125,'fir',266],['ridge1',61,'heather',77],
    ['ridge4',84,'quartz',124],['ridge6',210,'heather',106],['ridge7',110,'fir',166],
    ['peak',153,'fir',398],['peak',1911,'fir',343],['peak',1712,'lamp-post',206]
  ];
  snow.props=({c,cam,w,t,inside,stamp,fringe,wheel,stream,cascade,glow,contact,vivid})=>{
    const {s,byId,breeze}=w;
    for(const [id,dx,what,n] of props){
      const p=byId[id],x=p.x+dx,y=p.y;
      if(!inside(x,y,n+90,n+100)||!w.active(p))continue;
      contact(c,cam,x,y,.28*n);
      const d=what==='fir'?.117*breeze(x,y-.63*n,.14):0;
      stamp(what,x,y+6,n,d);
      if(what==='lamp-post')glow(c,x+.158*n,y-.505*n,69,88,'#ffbf77',.54+.074*cos(t*5));
    }
    if(inside(12774,660,538,523)){
      const x=12926,y=660;
      glow(c,12826,546,120,175,'#ffb759',.36);
      contact(c,cam,x,y,78);
      stamp('hares',x,y+3,141+1.5*sin(t*2.8),.02*sin(2*t));
      for(let i=0;i<8;i++){
        const a=(i/8+.26*t)%1;
        pool(c,12684+64*a+16*sin(t+3*a),272-178*a,17+36*a,28+26*a,'#ffe9c9',.32*sin(a*PI));
      }
    }
    if(inside(815,660,429,560)){
      contact(c,cam,821,660,248);
      stamp('wheelhouse',813,669,531);
      const spin=s.open.p0==null?0:Math.max(0,t-s.open.p0)*.46;
      glow(c,813,424,158,146,'#ffc451',.12+.035*sin(t*2));
      stamp('spokes',813,524,284,spin);
      if(s.open.p0!=null)stream(818,658,.26);
      const x=1260+22*cos(2*t),y=409+14*sin(t*2.1);
      vivid(c,x,y,70,'#b9eeff',t);stamp('flake',x,y,87,.27*t);
    }
    if(inside(2130,305)){
      contact(c,cam,2130,305,66);stamp('post',2130,305,89);
      stamp('wings',2126,162,175,wheel());
      fringe(1977,305);fringe(2247,305);
    }
    if(inside(9540,641,455,725))cascade();
    if(s.open.p1!=null&&inside(15380,555)){
      stream(15380,555,G.smooth((t-(s.open.tide??1e5))/.92));
      contact(c,cam,15380,555,104);stamp('dolphin',15380,555,198);
    }
    if(inside(9680,1020,1750,495)&&s.y>700){
      const k=G.smooth((s.y-700)/245);
      pool(c,9460,1055,2690,563,'#151237',k*.86);
      for(let i=0;i<27;i++){
        const x=7880+G.rand(i+2)*3020;
        const y=809+G.rand(i)*329+23*sin(t+i);
        glow(c,x,y,11,14,'#8bddff',.88*k);
      }
    }
    if(s.open.p2!=null&&inside(23785,663,663,1050)){
      const x=23785,y=663,freeze=G.smooth((t-(s.open.stairs??1e5))/.74);
      const r=y+79-822*freeze;
      if(freeze<1)stamp('big-cascade',x,y,745);
      if(freeze>0){
        c.save();c.beginPath();c.moveTo(x-390,y+112);
        for(let j=0;j<=60;j++)c.lineTo(x-390+j*13,r+13*sin(j*1.47)+8*sin(j));
        c.lineTo(x+390,y+112);c.closePath();c.clip();stamp('big-frozen',x,y,745);c.restore();
        for(let i=0;i<21;i++){
          const u=(G.rand(i)+.45*t)%1;
          twinkle(c,x+267*sin(i*2.5),r+(y-r)*G.rand(32+i),.4+22*sin(PI*u)**6,u,'#e7ffff',.92);
        }
        if(freeze<1)glow(c,x,r,340,101,'#b8eeff',.88);
      }
      if(freeze<1)for(let i=0;i<65;i++){
        const a=(G.rand(21+i)+.89*t)%1,f=G.rand(56+i);
        const h=123+a*484;
        if(h>=r)continue;
        const u=x+(f-.5)*442+10*cos(i+t*3);
        glow(c,u,h,4+3*f,41+23*G.rand(i),'#e5ffff',sin(PI*a)*.62);
      }
    }
    if(inside(33860,520,546,620)&&s.open.stairs!=null){
      const x=33849+15*sin(t),y=518+4*cos(1.9*t);
      pool(c,x,514,377,22,'#43dafc',.75);contact(c,cam,x,y,138,12);
      stamp('sail',x,y,428,.031*cos(t*2));
      for(let i=0;i<24;i++)glow(c,x+cos(i)*300,518+7*sin(t*1.9+i),19+sin(i)*7,2,'#bcffff',.51);
    }
  };
})(globalThis.Garden);