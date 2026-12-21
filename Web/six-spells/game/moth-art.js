function makeMothArt(c,art,world,settings,soap,optics){
  const {s,field,puzzle,layout:L}=world;
  const {cargo:o,center,lamps,deck}=puzzle;
  const {min,max,sin,cos,PI,abs,floor,exp}=Math;
  const sat=x=>min(1,max(0,x)),frac=x=>x-floor(x),ease=x=>{const f=sat(x);return f*f*(3-2*f)};
  const {sprite,target}=puzzleSprites(c,art,settings);
  // Keep each lighting cache at a single world position. Otherwise even
  // a still camera would relight lamp one after lamp five on every frame.
  const platforms=Array.from({length:6},()=>sprite('moth',73,674,746,288,325,'enamel',.5,.058));
  const columns=lamps.map(()=>sprite('piers',844,20,386,901,108,'enamel',.5,0));
  const lanterns=lamps.map(()=>sprite('moth',967,5,350,477,160,'enamel',.5,.46));
  const moon=sprite('moth',882,514,515,483,326,'enamel',.5,.985);
  const night={sun:[1243,215],planes:[
    [.02,'M0 0H1672V941H0Z'],
    [.15,'M0 330L98 282 198 273 332 400 376 411 494 371 583 348 661 413 763 434 837 461 913 488 948 486 993 506 1056 518 1100 507 1163 480 1199 489 1235 480 1284 474 1331 450 1354 456 1404 427 1461 450 1528 423 1568 407 1609 415 1672 380V941H0Z'],
    [.27,'M0 249L19 260 53 249 74 262 103 244 114 247 134 228 167 269 172 294 193 303 227 340 241 335 257 344 292 327 311 356 330 369 336 358 348 390 363 395 374 423 400 442 453 413 484 387 528 394 571 357 588 345 602 365 611 364 632 391 653 401 700 432 727 430 763 454 795 451 831 479 859 463 914 508 969 523 1032 549 1096 526 1142 532 1185 520 1259 489 1272 493 1305 471 1337 461 1350 453 1375 450 1397 417 1435 441 1453 441 1480 455 1531 438 1575 406 1600 412 1643 403 1672 381V941H0Z'],
    [.45,'M0 315Q57 364 120 364L179 372 238 391 332 436 375 430 394 440 463 450 493 474 527 487 556 489 584 503 623 533 718 513 769 507 813 490 851 509 907 523 987 562 1067 561 1118 537 1143 542 1191 525 1259 548 1309 515 1333 525 1389 538 1450 528 1544 481 1583 484 1645 457 1672 460V941H0Z'],
    [.61,'M0 436L71 456 109 435 147 442 222 495 256 493 315 511 349 509 390 536 454 566 519 535 567 529 629 551 691 559 755 587 812 589 884 599 981 608 1037 576 1070 574 1127 556 1190 566 1207 579 1254 572 1316 536 1354 550 1392 535 1426 550 1491 518 1606 458 1672 454V941H0Z'],
    [.76,'M0 522L62 489 98 530 127 540 143 577 199 571 246 588 285 574 372 566 415 586 510 612 555 585 662 614 720 623 757 618 829 619 893 642 1000 645 1103 626 1163 627 1252 598 1293 594 1337 579 1378 597 1412 570 1518 588 1543 563 1615 569 1672 542V941H0Z'],
    [.91,'M0 671H1672V941H0Z']
  ]};
  const reflection=canvas2d(800,204);
  // The water's highlights track the moon across depth planes. The last
  // strips sample the actual islands, lamps and their riders above the lake.
  function paintLake(sky,cam,t,X,Y){
    const sx=cam.sunX-X,sy=cam.sunY+Y;
    sky.draw(c,cam);
    c.save();c.globalCompositeOperation='screen';
    pool(c,sx,sy,212,212,'#ceb8ff',settings.light?.33:.11);
    for(let j=0;j<61;j++){
      const a=frac(j*.689)*1600+cam.dx*.07,b=frac(j*.3157)*330;
      const f=(.5+.5*sin(j*7.3+t*(.86+frac(j*.8))))**4;
      if(j%8===0)twinkle(c,a,b,3+4*f,.25*j,'#ddfaff',f*.82);
      else pool(c,a,b,2.1,2.1,'#faf3ff',.28+.66*f);
    }
    for(let i=0;i<112;i++){
      const v=frac(i*.56427),y=L.water+Y+(v-.24)*267;
      const x=sx+(60+255*v)*sin(3.91*i)+17*sin(t*1.63+8*i);
      const f=(.5+.5*cos(t*(2+i%3)+i*3.97))**3;
      if(f>.035)pool(c,x,y,2+34*f,1.9+1.6*f,'#fdd5ff',.67*f);
    }
    c.restore();
    const water=L.water+Y;
    const under=c.createLinearGradient(0,water-19,0,990);
    under.addColorStop(0,'#100b3e00');under.addColorStop(.22,'#0e135154');under.addColorStop(1,'#0b0739bd');
    c.fillStyle=under;c.fillRect(0,water-19,1600,255);
    for(let i=0;i<4;i++)pool(c,130+490*i-28*sin(t*.11+i),656+Y*.3+12*sin(i+t*.24),430,57,'#a49dfa',.21);
  }
  function shade(terrain,X,Y){
    terrain.save();terrain.globalCompositeOperation='source-atop';
    terrain.fillStyle='#26155b57';terrain.fillRect(0,0,1600,900);
    pool(terrain,L.prism-X,503+Y,245,144,'#9bedff',.53);
    pool(terrain,L.west-X,611+Y,317,178,'#a6a7ff',.29);
    terrain.restore();
  }
  // The wing hinges run down the body. Foreshortening and a delayed
  // downstroke let each moth bank toward a landing without stretching its face.
  function mothPart(path,x,y,w,h){
    const g=canvas2d(Math.round(w*.32),Math.round(h*.32));
    g.imageSmoothingQuality='high';g.scale(.32,.32);g.translate(-x,-y);
    g.clip(new Path2D(path));g.drawImage(art['moth.png'],0,0);
    return (px,py)=>c.drawImage(g.canvas,x-px,y-py,w,h);
  }
  const trunk=mothPart('M346 63H560V123L493 123 476 175 476 265 451 312 417 266 419 172 406 126 345 124Z',343,57,222,263);
  const west=mothPart('M89 60H334L418 171 434 188 428 268 380 506 93 503Z',87,58,354,453);
  const east=mothPart('M811 62H569L480 170 466 188 472 267 521 507 810 500Z',463,59,352,452);
  function moth(x,y,width,t,seed,bank=0,alpha=1){
    const phase=t*(7.8+.45*(seed%5))+seed*4.53;
    const fold=.97*cos(phase)+.35;
    c.save();c.globalAlpha*=alpha;c.translate(x,y+sin(phase)*width*.027);c.rotate(bank);
    c.scale(width/707,width/707);
    c.save();c.globalCompositeOperation='screen';
    pool(c,0,12,395,256,'#54f7fa',.53);c.restore();
    for(const sign of [-1,1]){
      c.save();c.translate(sign*19,0);
      c.transform(cos(fold+sign*bank*.29),-sign*.25*sin(fold),sign*.038*sin(phase-.37),1,0,0);
      (sign<0?west:east)(450+19*sign,191);
      c.restore();
    }
    trunk(450,191);c.restore();
  }
  function bubbles(cam,t){
    const {x,y,r}=puzzle.lift();
    if(o.lifted>=0){
      const f=ease((t-o.lifted)/.34);
      for(let i=0;i<3;i++){
        const d=i-1;
        soap.carry(x+d*58,y+(d?60:84)+4*sin(t*2+i),f*(d?35:49),cam);
      }
    }else{
      for(let i=0;i<8;i++){
        const u=frac(i*.617+t*.46),size=4+5*sin(u*PI);
        c.drawImage(optics.dropArt.canvas,x+r*sin(i*7.68+u*.5)-size,y+44-u*64-size,size*2,size*2);
      }
    }
    platforms[0](cam,x,y,2*r+5);
  }
  const starPath=new Path2D('M0 -24L6 -7 24 -7 10 4 15 22 0 11 -15 22 -10 4 -24 -7 -6 -7Z');
  function glass(p,i,t,cam){
    const {x,y,bit}=p,lit=!!(o.lights&bit),locked=!!(o.lock&bit);
    const age=t-o.moved[i],q=ease(age/.38),v=lit?q:1-q;
    // Lamp, glass, clipped star and light cast on the capital share one
    // center, so the footprint never jumps when one spell flips two stars.
    lanterns[i](cam,x,y,114);
    c.save();c.translate(x,y);
    if(v>0){
      c.save();c.globalCompositeOperation='screen';
      pool(c,0,0,113,117,locked?'#50d7ff':'#f6982c',v*(.75+.08*sin(3*t+i)));
      pool(c,0,61,32,91,'#ffcd75',v*.62);
      c.restore();
      c.fillStyle=locked?'#53e2ff':'#ffae29';c.globalAlpha=v;
      c.save();c.beginPath();c.arc(0,0,38,0,PI*2);c.clip();
      const light=c.createRadialGradient(1,0,7,1,0,40);
      light.addColorStop(0,'#fffec8');light.addColorStop(.48,locked?'#77eeff':'#ffd54a');
      light.addColorStop(1,locked?'#1155a2ba':'#da55257a');
      c.fillStyle=light;c.fillRect(-41,-41,82,82);
      c.restore();
      c.fillStyle='#fffde2';c.fill(starPath);
      c.strokeStyle=locked?'#f7fdff':'#fff9be';c.lineWidth=1.9;c.stroke(starPath);
      twinkle(c,1,-2,15+5*sin(t*2+i),.26,'#fff8c1',.84);
      c.globalAlpha=1;
    }
    if(locked){
      c.save();c.globalCompositeOperation='screen';
      pool(c,0,0,83,79,'#358bff',.84);
      c.restore();
      // Let the face of the frozen star stay legible between the icicles.
      c.save();c.beginPath();c.arc(0,0,50,0,PI*2);c.arc(0,0,31,0,PI*2,true);
      c.clip('evenodd');
      c.drawImage(art['winter.png'],291,767,252,139,-59,-52,116,112);c.restore();
      c.drawImage(art['winter.png'],291,785,217,153,-38,30,76,32);
      for(let j=0;j<7;j++){
        const a=j*2.4;
        twinkle(c,42*cos(a),42*sin(a),8+4*sin(4*t+a),a,'#92ffff',.9);
      }
    }
    const touched=(o.lastMask&bit)?t-o.lastAt:5;
    if(touched<.81){
      const f=sat(touched/.81);
      const col={ice:'#bbfaff',fire:'#ff7936',luck:'#92ffda',water:'#7cd6ff'}[o.lastKind];
      c.save();c.globalCompositeOperation='screen';
      pool(c,0,0,112,126,col,1-f);
      for(let k=0;k<16;k++){
        const a=k*2.414+.75*f,r=33+f*(49+16*sin(k*7));
        twinkle(c,r*cos(a),r*sin(a)-f*16,4+k%6,a,col,1-f);
      }
      c.restore();
    }
    c.restore();
    // A moth alights above every warm star, then carries that light
    // downstream when the choir is called.
    if(v>.01){
      const u=o.gather<0?0:ease((t-o.gather)/1.14);
      moth(x+(1-v)*51+12*sin(1.86*t+i*7),y-90+6*sin(2.49*t+i*4)-80*(1-v),72,t,i+1,
        .1*sin(t*2.5+i*3.1),v*(1-u));
    }
  }
  function preview(t){
    if(s.done||s.wand>.12||s.miss||settings.scout!=null)return;
    const a=puzzle.aim(target())||puzzle.aim();
    if(!a)return;
    const col={fire:'#ffad52',ice:'#91e6ff',water:'#54ebff',luck:'#69ffd1',gold:'#ffde79',bubble:'#ffb2fc'}[a.kind];
    if(!a.mask){
      if(a.kind==='bubble'){
        for(let i=0;i<4;i++)twinkle(c,a.x+88*sin(i*4+t),a.y-11+6*sin(i+t*2),7,t+i,col,.8);
      }
      return;
    }
    for(const l of lamps)if(l.bit&a.mask){
      const x=l.x,y=l.y;
      c.save();c.translate(x,y);
      c.globalCompositeOperation='screen';
      for(const d of [-1,1]){
        const r=62+3.2*sin(3*t);
        pool(c,d*r,0,22,64,col,.92);
        twinkle(c,d*r,1,15+3*cos(t*2),t*.63,col,.95);
        for(let j=0;j<10;j++){
          const u=frac(t*.5+j*.1),a=(u-.5)*1.73;
          pool(c,d*r*cos(a),r*sin(a),3,4.5,col,.95*sin(PI*u));
        }
      }
      c.restore();
    }
  }
  function chorus(cam,t){
    if(o.gather<0)return;
    const age=t-o.gather;
    for(let i=0;i<2;i++){
      const p=field.at(o.ledges[i]);
      const u=ease((age-.25*i)/1.05);
      const x=p?.x??2053+237*i,y=p?.y??722;
      if(p){
        pool(c,x,y+28,174,74,'#64c5ff',.36);
        platforms[4+i](cam,x,y,p.r*2+4);
        if(age<1.77){
          c.save();c.globalAlpha=1-ease((age-.8)/.97);
          for(let j=0;j<8;j++)optics.dab(j,x+103*cos(j*6.9),717+sin(t*7+j)*8,67,21,0,.84);
          c.restore();
        }
      }
      for(let k=0;k<3;k++){
        const f=ease(u-.04*k),p=lamps[(k+2*i)%5],q=i*4+k;
        const xx=p.x+(x+(k-1)*57-p.x)*f+9*sin(t*1.52+q);
        const yy=p.y-99+(y+54-(p.y-99))*f-55*sin(f*PI)+5*sin(q*1.5+t*1.71);
        moth(xx,yy,76,t,q,.14*sin(t+q),sat(age*3));
      }
    }
  }
  function shrine(cam,t){
    const x=L.prism,y=L.terrace,v=o.gather<0?0:ease((t-o.gather)/2.42);
    const joy=s.done?ease((t-s.finish)/1.11):0;
    pool(c,x,y-3,157,14,'#130b2c',.82);
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y-165,172+43*joy,179,'#95b3ff',.43+.44*v);
    if(s.done)pool(c,x,y-158,348,287,'#b894ff',joy*.63);
    c.restore();
    moon(cam,x,y+2,287);
    twinkle(c,x+68,y-188,14+v*(31+8*sin(t*3)),.34*t,'#fff8d2',.66+.29*v);
    if(joy>0){
      for(let i=0;i<9;i++){
        const a=i*2.39+t*(.47+.1*(i%3));
        moth(x+cos(a)*(162+56*sin(i*3)),y-181+118*sin(a),43+i*3,t,i,-.23*sin(a),joy);
      }
      moth(x+2,y-107+7*sin(t*2.24),148,t,3,-.12*sin(t*2),joy);
    }
  }
  function back(cam,X){
    if(X>center+516)return;
    const t=s.t;
    for(const [i,p] of lamps.entries()){
      columns[i](cam,p.x,p.y+72,80,0,.96);
      if(o.lights&p.bit){
        pool(c,p.x,p.y+108,25,85,o.lock&p.bit?'#ace9ff':'#edae62',.36);
      }
    }
    for(let i=0;i<3;i++)platforms[i+1](cam,center+279*(i-1),deck,297);
    bubbles(cam,t);
    for(const [i,p] of lamps.entries())glass(p,i,t,cam);
  }
  function draw(cam,X){
    chorus(cam,s.t);
    if(X+1600>L.prism-250)shrine(cam,s.t);
  }
  function over(cam,X,Y){
    const t=s.t;
    if(settings.place==='valley'&&L.water+Y<888){
      const y=L.water;
      reflection.drawImage(c.canvas,0,y+Y-402,1600,402,0,0,800,204);
      c.save();c.translate(X,y);c.scale(1,-1);
      for(let j=0;j<47;j++){
        const offset=4*j,waves=(sin(.77*j+2.4*t)+.6*sin(j*4+t*2))*(3+j*.43);
        const at=199-4*j;
        c.globalAlpha=.32*(1-j/47)**2;
        c.drawImage(reflection.canvas,0,at,800,4,waves-26,-offset-4,1652,4.1);
      }
      c.restore();
    }
    preview(t);
  }
  return {night,paintLake,shade,back,draw,over,ownAim:true};
}
