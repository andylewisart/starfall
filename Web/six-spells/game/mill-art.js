function makeMillArt(c,art,world,settings,soap,optics){
  const {s,puzzle,layout:L}=world;
  const {cargo:o,hub:h,basket,chick,spring,feathers}=puzzle;
  const {min,max,sin,cos,abs,PI,floor}=Math;
  const {sprite,target}=puzzleSprites(c,art,settings);
  const sat=v=>min(1,max(0,v)),frac=v=>v-floor(v),ease=v=>{const q=sat(v);return q*q*(3-2*q)};
  const wheel=sprite('mill',142,9,508,496,535,'timber',.511,.501);
  const baskets=Array.from({length:5},()=>sprite('mill',807,207,634,210,270,'timber',.5,.043));
  const nest=sprite('mill',810,636,620,328,322,'timber',.5,.97);
  const bird=sprite('mill',108,529,530,453,199,'petals',.55,.98);
  const ice=sprite('flight',164,7,440,493,220,'enamel',.52,.46);
  const feather=sprite('flight',990,80,362,335,106,'petals');
  const flyUp=sprite('flight',56,532,625,401,204,'petals',.65,.62);
  const flyDown=sprite('flight',816,554,629,435,204,'petals',.65,.42);
  const column=makePiers(c,art);
  const {normal,idx,dab,dropArt,pigment}=optics;
  const lens=canvas2d(168,117,{willReadFrequently:true});
  const spray=canvas2d(244,137),jets=spray.createImageData(244,137);
  // Follow parcels of the spring up and out. The broad spray collapses
  // under the frozen ledge, leaving its froth and reflected caustics.
  let sampled=-1,sky,lastX,lastY,lastPlace;
  function spout(t){
    const p=world.field.patches.find(p=>p.type==='ice');
    const cold=p?ease((t-p.born)/.42):0;
    const y=L.water+6;
    pool(c,spring,y,203,19,'#1c3855',.78);
    if(cold<1){
      const {e,f}=c.getTransform();
      const moved=!sky||abs(e-lastX)>2||abs(f-lastY)>2||settings.place!==lastPlace;
      if(t<sampled||t-sampled>1/39||moved){
        sampled=t;
        if(moved){
          lens.drawImage(c.canvas,spring+e-168,y+f-174,336,234,0,0,168,117);
          sky=lens.getImageData(0,0,168,117).data;lastX=e;lastY=f;lastPlace=settings.place;
        }
        const d=jets.data;
        for(let j=0;j<137;j++){
          const z=j/137,a=Math.sqrt(z),v=a*128-t*187,w=13+99*a;
          for(let i=0;i<244;i++){
            const offset=i-122,j0=4*(j*244+i);
            if(abs(offset)>w+16){d[j0+3]=0;continue}
            const x=offset/w,k=idx(86*x,v),q=idx(x*203,v*1.7);
            const nx=x+.34*normal[k],ny=.63*normal[k+1]+.3*normal[q];
            const d0=abs(offset+normal[k]*7+normal[q+1]*4);
            const cover=sat((w+5-d0)/10)*sat(j*.16+.37*normal[q+1]);
            const bx=min(167,max(0,84+.5*offset+29*nx))|0,by=min(116,max(0,18+.5*j-32*ny))|0;
            const bg=4*(by*168+bx),tint=4*((floor(v*2)&511)+512*(floor(69+55*x)&127));
            const rim=sat((d0-w+10)*.086),glint=sat(nx*.36-ny*.62+.39)**7;
            const lace=.33*normal[k+2]+.2*normal[q+2]+.35*rim+.54*glint;
            d[j0]=sky[bg]*.27+pigment[tint]*.32+217*lace;
            d[j0+1]=sky[bg+1]*.34+pigment[tint+1]*.57+42+177*lace;
            d[j0+2]=sky[bg+2]*.41+pigment[tint+2]*.61+43+151*lace;
            d[j0+3]=cover*(185+68*lace);
          }
        }
        spray.putImageData(jets,0,0);
      }
      c.save();c.globalAlpha=1-cold;c.drawImage(spray.canvas,spring-122,y-137);
      for(let i=0;i<29;i++){
        const u=frac(i*.611+t*1.01),away=i%2?-1:1;
        dab(i,spring+away*u*(101+15*sin(6*i)),y-128+123*u*u,28+11*sin(i),15+5*cos(i+4*t),away*u,.64);
      }
      c.restore();
    }
    for(let i=0;i<20;i++){
      const a=i*4.73;
      dab(i,spring+140*cos(a+t*.21),y-7+sin(i+t*5)*6,51+11*cos(t*6+i),22+sin(t*5+i)*5,.21*sin(a),.81);
    }
    c.save();c.globalCompositeOperation='screen';
    pool(c,spring,y-11,218,35,'#74f8ff',.76);
    for(let i=0;i<56;i++){
      const u=frac(i*.414+t*(.84+.067*(i%6))),a=i*5.6;
      const px=spring+sin(a)*(37+159*u),py=y-(cold?55:121)-24*sin(PI*u)+121*u*u;
      if(py>=y)continue;
      const r=(4+i%8)*sin(PI*u);
      c.drawImage(dropArt.canvas,px-r*.5,py-r*.5,r,r);
    }
    c.restore();
  }
  function back(cam,X){
    const t=s.t;
    if(X<1090)spout(t);
    if(X>1805)return;
    const cx=h.x,cy=h.y+29;
    column({x:cx-216,y:cy-4,w:432},{platforms:[]},2);
    pool(c,cx,L.water+15,324,33,'#291f50',.54);
    c.save();
    c.globalAlpha=.25;
    c.translate(0,L.water+2);c.scale(1,-.36);c.translate(0,-L.water);
    wheel(cam,cx,cy,546,o.angle);c.restore();
    wheel(cam,cx,cy,546,o.angle);
    for(let i=0;i<9;i++){
      dab(i,cx-127+33*i,L.water+sin(t*4+i)*4,84,20+sin(5*t+i)*8,.14*cos(i),o.motion?.99:.52);
    }
    // The brass axle remains when the ice melts. Its shape and the
    // turning paddles share one pivot.
    const f=o.thawed<0?0:ease((s.t-o.thawed)/.48);
    if(f<1){
      ice(cam,cx,cy,160-49*f,0,1-f);
      c.save();c.globalCompositeOperation='screen';
      pool(c,cx,cy,107,96,'#39e7ff',.49*(1-f));
      for(let i=0;i<5;i++){
        const a=i*2.34;
        twinkle(c,cx+69*cos(a),cy+69*sin(a),10+5*sin(t*5+i*7),t*.39,'#f3ffff',(1-f)*(.5+.5*sin(2.2*t+i*4)));
      }
      c.restore();
    }
    if(o.thawed>=0&&t<o.thawed+1.22){
      const u=t-o.thawed;
      c.save();c.globalAlpha=1-ease(u-.2);
      for(let i=0;i<36;i++){
        const d=frac(.312*i+.99*u),p=68*cos(i*3.8),r=3+10*sin(d*PI);
        c.drawImage(dropArt.canvas,cx+p-r/2,cy+d*d*141+25,r,r*1.16);
      }
      c.restore();
    }
    baskets[4](cam,h.x,574,153);
  }
  function perched(cam,x,y,scale=1,side=1,other=false){
    const t=s.t+(other?2.47:0),bounce=max(0,sin(4.09*t))**3;
    const urge=s.done?14:other&&o.flight>=0?8:4.5;
    const lift=bounce*urge;
    const width=119*scale;
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y-55,107*scale,95*scale,'#ff880e',.36+.12*bounce);c.restore();
    pool(c,x,y,47*scale,7,'#391433',.8);
    bird(cam,x,y-lift,width,side*(.045*sin(3.84*t)-.048*bounce),1,side);
    for(let i=0;i<7;i++){
      const u=frac(t*.55+i*.358);
      twinkle(c,x-side*(36+sin(i*4+u*2)*22)*scale,y-(10+116*u)*scale,
        3+2*cos(i),u+i,'#ffdd6e',.93*sin(PI*u));
    }
  }
  function basketForce(cam,t){
    const m=o.motion;
    if(!m)return;
    const p=basket(m.index),u=t-m.at,v=ease(u/.29);
    if(m.kind==='bubble'){
      soap.carry(p.x,p.y+63,55*v,cam);
      for(const d of [-1,1]){
        const r=6+3*sin(t*7+d);
        c.drawImage(dropArt.canvas,p.x+64*d-r,p.y+38-r,2*r,2*r);
      }
    }else{
      pool(c,p.x,p.y-1,91*v,14*v,'#005fa3',.97);
      for(let i=0;i<12;i++)dab(i,p.x+sin(i*1.92)*71,p.y-1+3*sin(t*6+i*3),
        (i%3+2)*11,11+.8*sin(i+t*4),0,v*.92);
      for(let i=0;i<41;i++){
        const q=frac(i*.575+t*1.4),dx=(i%2?-1:1)*(90+22*q),r=(6+i%5)*v*sin(q*PI);
        c.drawImage(dropArt.canvas,p.x+dx-r,p.y-6+81*q*q-11*sin(PI*q),2*r,2*r);
      }
    }
  }
  function journey(cam,t,X){
    const x=L.prism,y=L.terrace,age=t-o.flight;
    if(X+1600>x-191){
      pool(c,x,y-2,155,18,'#221331',.91);
      nest(cam,x,y+1,267);
      perched(cam,x+53,y-56,1.03,-1,true);
      if(o.arrived>=0)perched(cam,x-53,y-56,.94);
      c.save();c.beginPath();c.rect(x-136,y-58,272,66);c.clip();
      nest(cam,x,y+1,267);c.restore();
    }
    if(o.flight<0)return;
    const flight=ease(age/2.48);
    if(o.arrived<0){
      const px=h.x+(x-49-h.x)*flight,wing=sin(age*12.86);
      const py=h.y-h.r-41+flight*158-83*sin(PI*flight)-9*cos(age*12.86);
      const tilt=-.12+.32*flight+.032*sin(age*13);
      // At mid-stroke the wing extends toward the camera.
      const frame=wing>.23?flyUp:wing<-.23?flyDown:bird;
      c.save();c.globalCompositeOperation='screen';
      pool(c,px,py,99,90,'#ff8b24',.73);
      for(let i=0;i<25;i++){
        const u=frac(i*.617+t*2.1);
        twinkle(c,px-u*194,py+u*(41*sin(i*5.43)-28),9*(1-u),u*PI,'#ffdc54',1-u);
      }
      c.restore();
      frame(cam,px,py+(frame===bird?47:0),frame===bird?119:150,tilt);
    }
    if(age<.78)return;
    const fade=o.bridge?1-ease((t-o.bridgeTime)/.36):1;
    if(!fade)return;
    const f=ease((age-.78)/1.26);
    for(let i=-2;i<=2;i++){
      const u=ease((age-.78-.08*(i+2))/1.15);
      const a=t*1.39+i;
      const px=feathers+i*63+(1-u)*(-135+31*i)+sin(a)*22;
      const py=195+u*283+sin(a*1.5)*15-8*abs(i);
      c.save();c.globalCompositeOperation='screen';
      pool(c,px,py,86,100,'#ffb33e',.74*u*fade);
      twinkle(c,px+19,py-14,11+3*cos(a),t*.52,'#fffeab',f*fade);
      c.restore();
      feather(cam,px,py,(77-10*abs(i)),.7*sin(a+4*u)+.26*i,fade*sat(u*7));
    }
  }
  function draw(cam,X){
    const t=s.t;
    if(X<1870){
      for(let i=0;i<4;i++){
        const b=basket(i);
        baskets[i](cam,b.x,b.y,216);
        if(b.y>669){
          const v=ease((b.y-669)/32);
          for(let j=0;j<6;j++)dab(j,b.x+31*j-79,L.water+8+sin(5*t+j)*3,53,21,0,.49*v);
        }
      }
      basketForce(cam,t);
      const p=chick();
      if(o.flight<0)perched(cam,p.x,p.y+1);
    }
    journey(cam,t,X);
  }
  function over(cam){
    if(s.done||s.miss||o.motion||s.wand>.1||settings.scout!=null)return;
    const a=puzzle.aim(target())||puzzle.aim();
    if(!a)return;
    const t=s.t;
    c.save();c.globalCompositeOperation='screen';
    if(a.material==='basket'){
      // Trail of floating bubbles or falling drops shows the direction
      // of force without marking a right answer.
      const tint=a.kind==='water'?'#62faff':'#ff86dc',sign=a.kind==='water'?1:-1;
      pool(c,a.x,a.y+19,134,52,tint,.78);
      for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const u=frac(t*.94+i/5);
          const dx=a.x+d*(92+14*sin(u*PI));
          const dy=a.y+18+sign*(u*119-35),r=2+5*u;
          pool(c,dx,dy,2*r,2*r,tint,sin(PI*u));
          c.drawImage(dropArt.canvas,dx-r,dy-r,2*r,2*r);
        }
      }
    }else{
      const col={bird:'#87ff9d',hub:'#ffb444',spring:'#b0ffff',plume:'#fff0a4'}[a.material];
      pool(c,a.x,a.y,92,52,col,.16+.09*sin(4*t));
      for(let i=0;i<3;i++){
        const k=t*1.67+i*PI*2/3,m=a.material==='spring'?123:62;
        twinkle(c,a.x+m*cos(k),a.y+(a.material==='spring'?25:62)*sin(k),9+3*sin(k*2),k,col,.89);
      }
    }
    c.restore();
  }
  return {back,draw,over,ownAim:true};
}
