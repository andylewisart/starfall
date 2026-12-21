// Painted scenery is split at real silhouettes. The same distances drive
// the gray preview, the camera projection and the position of the sun.
// Each path is in the original 1672 x 941 landscape, from far to near.
const landscapes = {
  valley: {
    image:'valley',sun:[213,161], foot:.86, anchor:.51,
    planes:[
      [.02,'M0 0H1672V941H0Z'],
      [.13,'M0 271L57 269 105 277 164 278 222 284 274 274 349 282 419 276 479 262 554 278 597 282 641 277 723 285 824 314 891 279 918 247 995 216 1035 188 1091 157 1280 187 1380 199 1449 194 1489 213 1540 210 1584 222 1628 201 1672 200V941H0Z'],
      [.25,'M0 301Q98 331 170 355L260 375 328 346 430 336 480 311 526 311 602 324 666 305 719 310 781 330 842 318 879 291 922 250 969 234 1017 175 1044 160 1070 122 1090 118 1114 94 1135 96 1169 129 1188 139 1212 137 1259 95 1272 89 1290 93 1352 135 1411 177 1457 196 1508 208 1546 243 1607 242 1672 223V941H0Z'],
      [.36,'M0 371Q108 379 211 414L275 433 352 393 422 374 461 345 513 330 534 316 560 317 604 318 645 311 668 315 747 322 807 349 837 333 860 313 913 304 942 282 984 281 1017 258 1051 255 1078 264 1135 251 1176 239 1208 241 1240 236 1302 249 1326 257 1360 247 1396 234 1428 241 1465 258 1506 242 1571 265 1614 250 1672 231V941H0Z'],
      [.49,'M0 401L43 402 70 408 130 411 183 418 211 432 329 461 458 437 526 408 572 380 658 365 690 368 733 385 780 377 819 392 856 373 921 367 944 359 990 358 1006 350 1065 344 1110 333 1166 336 1206 360 1244 359 1284 335 1356 320 1431 303 1477 294 1519 312 1565 317 1630 317 1672 298V941H0Z'],
      [.61,'M0 430L38 452 71 438 112 455 179 456 242 489 293 505 351 502 391 490 430 501 517 490 591 457 672 439 705 446 728 468 745 481 792 467 837 465 864 462 910 454 957 425 1001 397 1040 396 1067 415 1117 445 1143 466 1186 473 1218 450 1259 439 1310 420 1335 425 1357 396 1370 420 1439 429 1480 445 1497 439 1540 401 1593 386 1641 368 1672 363V941H0Z'],
      [.73,'M0 483L62 493 107 500 146 495 202 531 227 530 293 561 335 576 372 552 418 556 452 544 491 551 526 542 579 553 632 540 697 539 746 545 799 560 826 578 918 585 951 569 961 545 959 512Q1075 500 1208 510L1248 491 1301 476 1350 484 1400 477 1439 486 1490 478 1534 451 1595 447 1672 429V941H0Z'],
      [.86,'M0 553Q135 580 277 621T538 647Q642 657 740 645T970 668Q1134 704 1258 652L1357 620 1407 592 1471 574 1519 562 1594 540 1672 500V941H0Z'],
      [1,'M0 678Q340 781 724 764T1256 731Q1500 719 1672 647V941H0Z']
    ]
  },
  sunset:{
    image:'terrace',sun:[1139,241],foot:.865,anchor:.45,
    planes:[
      [.02,'M0 0H1672V941H0Z'],
      [.14,'M0 185L377 175 419 177 443 184 484 174 515 190 557 176 614 171 640 159 666 176 690 182 724 204 755 201 792 210 850 222 888 216 931 226 968 233 1014 233 1065 237 1112 251 1187 247 1240 236 1287 227 1339 231 1390 226 1672 215V941H0Z'],
      [.25,'M0 376L475 256 530 258 597 255 667 294 764 272 780 274 811 256 845 272 894 287 950 296 991 278 1033 282 1077 286 1123 310 1164 282 1204 271 1262 298 1389 236 1496 220 1672 229V941H0Z'],
      [.39,'M1112 421L1166 392 1249 366 1281 343 1300 309 1320 297 1333 260 1366 238 1364 219Q1322 96 1398 36L1440 8 1534 4 1582 30 1616 76 1637 137 1625 201 1609 234 1618 258 1641 281 1672 304V941H1160Z'],
      [.49,'M0 551L562 438 681 385 753 395 795 411 852 410Q1027 444 1181 406L1213 379 1256 371 1293 395 1357 375 1456 380 1516 360 1587 386 1672 407V941H0Z'],
      [.62,'M0 0H439L437 109 414 131 412 184 449 202 476 219 491 270 505 275 572 287 688 306 835 331 909 333 925 360 935 425 960 501 996 526 1079 537 1223 493 1387 454 1573 424 1672 440V941H0Z'],
      [.79,'M0 548L96 555 160 552 226 564 328 565 426 559 516 565 645 565 748 582 842 594 914 598 1057 575 1288 552 1354 557 1441 516 1491 494 1580 476 1672 443V941H0Z'],
      [.9,'M0 573L83 551 141 554 195 583 238 576 292 590 367 574 451 590 586 609 768 619 933 611 1142 600 1320 620 1403 602 1526 609 1598 571 1672 567V941H0Z'],
      [1,'M0 619L114 634 176 648 187 680 286 696 383 705 405 729 484 723 567 733 677 753 732 785 769 841 964 864 1167 796 1310 742 1400 735 1455 693 1496 667 1579 648 1672 599V941H0Z']
    ]
  }
};

// Fill hidden pixels behind a nearer silhouette from its own distant plate,
// never from the foreground. Only a thin guard band is required for this pan.
function prepareLandscape(info, image, layersOnly=false) {
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  const source=canvas2d(w,h);
  source.drawImage(image,0,0);
  const paint=source.getImageData(0,0,w,h);
  const map=canvas2d(w,h), labels=info.planes.map(([z])=>Math.round(z*255));
  const count=w*h,fields=new Uint8Array(count),mask=canvas2d(w,h,{willReadFrequently:true});
  const raster=map.createImageData(w,h);
  // Resolve coverage within each band. Blending depth values across a
  // silhouette would strand single pixels on an unrelated moving plane.
  mask.scale(w/1672,h/941);
  for(let k=1;k<info.planes.length;k++){
    mask.clearRect(0,0,1672,941);
    mask.fill(new Path2D(info.planes[k][1]),'evenodd');
    const coverage=mask.getImageData(0,0,w,h).data;
    for(let j=0;j<count;j++)if(coverage[4*j+3]>=128)fields[j]=k;
  }
  for(let j=0;j<count;j++){
    const i=j*4;
    raster.data[i]=raster.data[i+1]=raster.data[i+2]=labels[fields[j]];
    raster.data[i+3]=255;
  }
  map.putImageData(raster,0,0);
  const queue=new Int32Array(count),distance=new Uint8Array(count);
  const rgb=new Uint32Array(paint.data.buffer);
  const plates=[];
  for(let k=0;k<labels.length;k++){
    const z=info.planes[k][0];
    // Include the largest diagonal separation this camera can expose.
    const pad=Math.ceil((w*.034+h*.018)*(1-z))+3;
    const colors=new Uint32Array(count);
    let minX=w,maxX=0,minY=h,maxY=0,first=0,last=0;
    distance.fill(255);
    for(let i=0;i<count;i++){
      if(fields[i]>k)continue;
      // At a three-way join the farther layer must compete for hidden
      // coverage too, or the middle layer smears into open sky.
      if(fields[i]===k){
        const x=i%w,y=(i/w)|0;
        minX=Math.min(x,minX);maxX=Math.max(x,maxX);minY=Math.min(y,minY);maxY=Math.max(y,maxY);
        colors[i]=rgb[i];
      }
      distance[i]=0;
      if(fields[i-w]>k||fields[i+w]>k||fields[i-1]>k||fields[i+1]>k)queue[last++]=i;
    }
    while(first<last){
      const i=queue[first++],d=distance[i]+1;
      if(d>pad)break;
      for(let j=0;j<4;j++){
        const q=i+(j===0?-w:j===1?w:j===2?-1:1);
        if(distance[q]!==255||fields[q]<=k)continue;
        if((j===2&&i%w===0)||(j===3&&i%w===w-1))continue;
        distance[q]=d;colors[q]=colors[i];queue[last++]=q;
      }
    }
    // Diffuse the newly exposed sky and haze inward from the painted
    // contour. This keeps individual pixels from growing into long lines.
    // Work in wavefront order, leaving every original texel untouched.
    const ring=[-w-1,-w,1-w,-1,1,w-1,w,w+1];
    for(let j=0;j<last;j++){
      const i=queue[j],d=distance[i];
      if(!d||!colors[i]||i%w===0||i%w===w-1)continue;
      let r=0,g=0,b=0,n=0;
      for(let s=0;s<8;s++){
        const p=i+ring[s],ink=colors[p];
        if(!ink||distance[p]>=d)continue;
        r+=ink&255;g+=(ink>>>8)&255;b+=(ink>>>16)&255;n++;
      }
      if(n>1)colors[i]=0xff000000|(Math.round(b/n)<<16)|(Math.round(g/n)<<8)|Math.round(r/n);
    }
    const x=Math.max(0,minX-pad),y=Math.max(0,minY-pad);
    const c=canvas2d(Math.min(w,maxX+pad+1)-x,Math.min(h,maxY+pad+1)-y);
    c.putImageData(new ImageData(new Uint8ClampedArray(colors.buffer),w,h),-x,-y);
    plates.push({pic:c.canvas,z,x,y});
  }
  if(layersOnly)return plates;
  function project(W,H,panX,panY,mode='motion'){
    const scale=Math.max(W*1.095/w,H*1.055/h);
    const anchor=info.sun[0]/1672,side=anchor<.5?.147:.772;
    const x=Math.max(W-w*scale*.965,Math.min(-w*scale*.035,W*side-anchor*w*scale));
    const y=Math.max(H-h*scale*.98,Math.min(-h*scale*.02,(H-h*scale)*.235));
    const dx=panX*scale*w*.034,dy=panY*scale*h*.018;
    const motion=mode==='motion';
    const sunX=x+anchor*w*scale+(motion?.02*dx:0),sunY=y+info.sun[1]/941*h*scale+(motion?.02*dy:0);
    return {sunX,sunY,x,y,scale,dx,dy,mode};
  }
  function draw(c,camera,skyMotion){
    const {x,y,scale,dx,dy,mode}=camera;
    c.save();c.translate(x,y);c.scale(scale,scale);
    if(mode==='motion'){
      // A full painting behind the planes guarantees solid antialiased edges.
      c.drawImage(image,0,0);
      for(const p of plates){
        c.drawImage(p.pic,p.x+dx*p.z/scale,p.y+dy*p.z/scale);
        if(skyMotion&&p===plates[0])skyMotion(c);
      }
    }else c.drawImage(mode==='map'?map.canvas:image,0,0);
    c.restore();
  }
  return {draw,project,map:map.canvas};
}
