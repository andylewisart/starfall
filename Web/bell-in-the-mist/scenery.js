// Everything that is ground, or grows on it. Ropes are bent from one painted
// strip along the live curve the feet are standing on, so what carries her and
// what is drawn can never disagree.
(function(G){
  'use strict';
  const {sin,cos,abs,floor,ceil,min,max,exp,hypot,atan2,PI,round}=Math;
  const {smooth,clamp,rand,glow,contact,vivid}=G;
  const VIOLET='#b567ff',GOLD='#ffd36b';

  // Two mirrored lengths make a strip that repeats without a seam.
  function ropeStrip(image,sy,h,k){
    const W=1078,g=canvas2d(round(W*2*k)+48,round(h*k));
    g.imageSmoothingQuality='high';g.scale(k,k);
    g.drawImage(image,0,sy,W,h,0,0,W,h);
    g.save();g.translate(2*W,0);g.scale(-1,1);g.drawImage(image,0,sy,W,h,0,0,W,h);g.restore();
    g.drawImage(image,0,sy,48/k,h,2*W,0,48/k,h);
    return {pic:g.canvas,span:W*2*k,h:h*k};
  }
  function makeScenery(c,art,w,images){
    const {s,land,stones,roots,byId}=w;
    const dryRope=ropeStrip(images['ropes.png'],0,95,.62),greenRope=ropeStrip(images['ropes.png'],100,136,.62);
    let v,cam,t,focus=null;
    const stamp=(...a)=>art.stamp(c,cam,...a);
    const near=(x,y,m=320,n=340)=>x>v.x-m&&x<v.x+v.width+m&&y>v.y-n&&y<v.y+v.height+n;
    const sprites=['slab','tuft','plinth','cradle','violet-stone','chip'],fit=[1.02,1.02,1.03,1.32,1.03,1.04];

    // ---- Rope -----------------------------------------------------------
    // `at(u)` is the walking line. Thickness hangs beneath it.
    function rope(at,from,to,thick,green,{seed=0,wave=0,lift=0,shade=.42}={}){
      const tex=green?greenRope:dryRope,core=green?.56:.86,k=thick/(tex.h*core);
      let [px,py]=at(from),run=seed*137;
      const [ex,ey]=at(to),n=max(2,ceil(hypot(ex-px,ey-py)/(green?15:17)));
      const top=[];
      for(let i=1;i<=n;i++){
        const u=from+(to-from)*i/n;let [x,y]=at(u);
        if(wave)y+=wave*sin(u*PI)*sin(u*9+t*3);
        const dx=x-px,dy=y-py,d=hypot(dx,dy),a=atan2(dy,dx);
        const sx=run/k%tex.span;
        c.save();c.translate(px,py);c.rotate(a);
        c.drawImage(tex.pic,sx,0,min(48,d/k+1),tex.h,-.6,-tex.h*k*(green?.27:.1)+lift,min(48*k,d+1.6),tex.h*k);
        c.restore();
        top.push([px,py]);run+=d;px=x;py=y;
      }
      top.push([px,py]);
      // Sun along the crown, a cool shadow in the belly.
      c.save();c.lineCap=c.lineJoin='round';
      const trace=o=>{c.beginPath();top.forEach(([x,y],i)=>i?c.lineTo(x,y+o):c.moveTo(x,y+o));};
      c.globalCompositeOperation='multiply';c.globalAlpha*=shade;c.strokeStyle='#6d5291';c.lineWidth=thick*.42;trace(thick*.8+lift);c.stroke();
      c.globalCompositeOperation='screen';c.globalAlpha*=.8*.42/shade;c.strokeStyle=green?'#ffe9a0':'#ffb765';c.lineWidth=thick*.1;trace(thick*.12+lift);c.stroke();
      c.restore();
    }
    const curve=r=>u=>{const x=r.x+r.w*u;return [x,w.curve(r,x)];};
    // A root keeps the flowers it opened with, however far it bends or sways.
    function kept(r,len,spread=168){
      if(r.bloomed!==r.grown||!r.flowers){
        r.bloomed=r.grown;r.flowers=max(2,round(len/spread));r.seed=roots.indexOf(r)*7.3+1;
      }
      return r;
    }
    function blossoms(at,{flowers:n,seed},to,age){
      for(let i=0;i<n;i++){
        const u=(i+.55+.22*(rand(seed+i)-.5))/n;
        if(u>to)continue;
        const k=smooth((age-u*.42)/.4),[x,y]=at(u);
        if(k<=0)continue;
        const size=(35+13*rand(i*3+seed))*(k+.32*sin(PI*k));
        glow(c,x,y+4,size*1.35,size*1.2,GOLD,.34+.1*sin(t*2.4+i*2));
        stamp('starflower',x,y+6+8*rand(i),size,.2*sin(t*1.3+i)+rand(i)*2);
      }
    }
    function living(r){
      const age=t-r.grown,len=hypot(r.w,r.yb-r.ya),at=curve(r);
      kept(r,len);
      const q=smooth(age/.42);                  // it grows from the flower's side
      const back=r.a.on!=null&&r.b.on==null||Array.isArray(r.a)&&Array.isArray(r.b)&&r.bud&&r.bud[0]>r.x+r.w/2;
      const line=back?u=>at(1-u):at;
      if(q<=0)return;
      if(back)rope(u=>at(1-q+q*u),0,1,40,true,{seed:r.seed});else rope(at,0,q,40,true,{seed:r.seed});
      blossoms(line,r,q,age);
      if(age<.6){const [x,y]=line(q);vivid(c,x,y,62*(1.2-q*.5),GOLD,t);}
      if(age>.36){
        const k=smooth((age-.36)/.24),pop=k+.35*sin(PI*k);
        for(const [e,side] of [[r.a,-1],[r.b,1]])if(e.on!=null){
          const p=byId[e.on];stamp('grip-green',side<0?p.end-24:p.x+24,p.y+24,96*pop,.06*side,side);
        }
      }
    }
    // A dry road is cut into the same cells the feet are tested against.
    function dryRoad(r){
      const at=curve(r),n=r.dry;
      if(s.visit){rope(at,0,1,42,true,{seed:r.x%7});blossoms(at,kept(r,r.w,210),1,9);return;}
      let start=0;
      const intact=i=>i>=0&&i<n&&r.gone[i]==null;
      for(let i=0;i<=n;i++){
        const alone=i<n&&(r.gone[i]!=null||r.hit[i]!=null);
        if(i<n&&!alone)continue;
        if(i>start)rope(at,start/n,i/n,34,false,{seed:start+r.x%5});
        if(i<n&&r.gone[i]==null){
          // Give a moment's warning: it shivers, dust falls, then it goes.
          const k=clamp((t-r.hit[i])/.66),jig=2.6*k*sin(t*71+i),dy=5*k*k;
          rope(u=>{const [x,y]=at(u);return [x+jig,y+dy*sin(PI*(u*n-i))+jig*.5];},i/n,(i+1)/n,34,false,{seed:i+r.x%5});
          const [mx,my]=at((i+.5)/n);
          for(let j=0;j<5;j++){const f=(k*1.7+rand(i*7+j))%1;pool(c,mx+(rand(j+i)-.5)*r.w/n,my+30+f*62,3+4*f,3+3*f,'#d6b28d',(1-f)*k*.8);}
        }
        if(i<n&&r.gone[i]!=null){
          const a=t-r.gone[i];
          if(a<1.05){
            const [mx,my]=at((i+.5)/n),turn=a*(rand(i+r.x)>.5?1:-1)*1.15;
            c.save();c.globalAlpha=1-smooth((a-.45)/.6);
            c.translate(mx+a*24*(rand(i)-.5),my+720*a*a);c.rotate(turn);c.translate(-mx,-my);
            rope(at,(i+.03)/n,(i+.97)/n,34,false,{seed:i+r.x%5});c.restore();
          }
          if(intact(i-1)){const [x,y]=at(i/n);stamp('snapped',x-10,y+15,74,.25+.03*sin(t*2+i));}
          if(intact(i+1)){const [x,y]=at((i+1)/n);stamp('snapped',x+10,y+15,74,-.25-.03*sin(t*2+i),-1);}
        }
        start=i+1;
      }
    }
    // Each loose stone hangs on by one last dry vine, until she lands on it.
    function tethers(){
      if(s.visit)return;
      for(const p of stones){
        if(!p.tether||!near(p.mx,p.y,900,500))continue;
        const f=byId[p.tether],x=f.end-14,y=f.y+13,X=p.x+16,Y=p.y+14,seed=p.x%5;
        if(p.since==null){
          const k=p.pull==null?0:clamp((t-p.pull)/.72),jig=2.2*k*sin(t*83),sag=26*(1-k)+3;
          rope(u=>[x+(X-x)*u,y+(Y-y)*u+sag*4*u*(1-u)+jig*sin(PI*u)],0,1,20-5*k,false,{seed});
          if(k>0)for(let j=0;j<9;j++){
            const a=(k*1.9+rand(j))%1,q=.35+.3*rand(j+3);
            pool(c,x+(X-x)*q,y+(Y-y)*q+8+50*a,2.6,2.6,'#e2bb8d',(1-a)*k);
          }
          continue;
        }
        // Two loose ends whip back and hang.
        const age=t-p.since,L=68;
        for(const [a,b,d] of [[x,y,1],[X,Y,-1]]){
          const fall=PI/2-PI/2*exp(-2.4*age)*cos(5.2*age)+.05*sin(t*1.5+d),curl=.5*exp(-1.6*age);
          const at=u=>{const g=fall+curl*u*sin(age*17);return [a+d*L*u*cos(g),b+L*u*sin(g)];};
          rope(at,0,1,17,false,{seed:seed+d,shade:.02});
          const [ex,ey]=at(1);stamp('snapped',ex-6*d,ey-3,40,d>0?fall:-fall,d);
        }
      }
    }
    // What a waking root is about to do, as a thread of light.
    function promise(a,b,sag,k){
      const n=13;
      for(let i=0;i<=n;i++){
        const u=i/n,z=(t*.9-u)%1,f=.35+.65*max(0,sin((u*2-t*1.4)*PI));
        pool(c,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+sag*4*u*(1-u)+10,5,5,'#fff0ae',f*k*.75);
      }
    }
    function sleeper(x,y,size,ready,flip=1,hot=false){
      const sway=.03*sin(t*1.4+x),beat=.5+.5*sin(t*4.4);
      contact(c,cam,x,y,size*.34,7,.5);
      if(ready)glow(c,x,y-size*.62,size*(.72+.12*beat),size*(.72+.12*beat),GOLD,.44+.2*beat);
      stamp('bud-sleep',x,y+3,size,sway,flip);
      const by=y-size*.86,bx=x+size*.1*flip;
      if(ready)vivid(c,bx,by,size*(hot?.34:.26),GOLD,t);
      else glow(c,bx,by,size*.25,size*.25,GOLD,.16+.08*beat);
    }
    function buds(){
      if(s.visit)return;
      for(const r of roots){
        const b=w.budOf(r);
        if(!b||r.need&&!s.open[r.need]||!near(b[0],b[1]))continue;
        const age=r.grown==null?-1:t-r.grown,dir=b[0]>r.mx?-1:1;
        if(age<0){
          const q=focus?.item===r?focus:null,ready=!!q&&!q.why;
          sleeper(b[0],b[1],104,ready,dir,true);
          if(ready)promise(r.a.on?[byId[r.a.on].end,byId[r.a.on].y]:[r.x,r.ya],[r.end,r.yb],r.sag,1);
        }else{
          const k=smooth(age/.35);
          if(k<1)stamp('bud-sleep',b[0],b[1]+3,104,0,dir,1-k);
          glow(c,b[0],b[1]-70,70,76,GOLD,.3);
          stamp('bud-wake',b[0],b[1]+3,(74+20*sin(PI*k))*k,.04*sin(t*1.7+b[0]),dir,k);
        }
      }
      const p=w.puzzles[2];
      if(p.done||s.x<20600)return;
      p.b.roots.forEach((key,j)=>{
        const n=j-1;if(!key||n+1 in p.z.lock)return;
        const h=n<0?byId[p.b.home]:byId[p.b.stones[n]],to=n+1<3?byId[p.b.stones[n+1]]:byId[p.b.exit];
        if(p.z.wait.includes(n)){
          // Awake, and feeling about in the air for something to hold.
          const age=t-p.at,len=min(118,(to.x-h.end)*.8)*smooth(age/.4),y=h.y+6;
          const lean=clamp((to.y-h.y)/320,-1,1)*.75+.16*sin(t*2.1);
          const at=u=>[h.end-14+u*len*cos(lean*u),y+len*u*sin(lean)*u+8*sin(t*4+u*5)*u];
          rope(at,0,1,27,true,{seed:n+3});
          const [x,yy]=at(1);vivid(c,x,yy,34,GOLD,t);stamp('starflower',x,yy,31,t*.4);
          promise([h.end+len*.7,y],[to.x,to.y],10,.4);
        }else{
          const mine=focus?.type==='edge'&&focus.n===n;
          sleeper(h.end-26,h.y,78,mine&&p.left>0,1,mine);
        }
      });
    }
    // ---- Pebble's garden ------------------------------------------------
    function ties(){
      const p=w.puzzles[0];
      if(!near(10290,560,900,600))return;
      const all=s.visit||p.done;
      G.ties.forEach((_,i)=>{
        const [a,b]=w.tieEnds(i),mid=w.tieMid(i),on=p.on.includes(i);
        // A quadratic through the middle keeps the bud exactly on its root.
        const k=[2*mid[0]-(a[0]+b[0])/2,2*mid[1]-(a[1]+b[1])/2];
        const at=u=>{const z=1-u;return [z*z*a[0]+2*z*u*k[0]+u*u*b[0],z*z*a[1]+2*z*u*k[1]+u*u*b[1]];};
        if(on){
          const age=t-(p.grew?.[i]??-20),q=smooth(age/.4),len=hypot(b[0]-a[0],b[1]-a[1]);
          rope(at,.5-.5*q,.5+.5*q,25,true,{seed:i,lift:-10});
          const pop=smooth((age-.3)/.25);
          stamp('starflower',mid[0],mid[1],50*q,.2*sin(t+i));glow(c,mid[0],mid[1],62,62,GOLD,.36*q);
          if(pop>0)for(const [x,y] of [a,b])stamp('starflower',x,y,24*pop,i);
          if(age<.5)vivid(c,mid[0],mid[1],80,GOLD,t);
        }else if(!all){
          const mine=focus?.type==='tie'&&focus.i===i,can=s.room===p&&p.left>0;
          c.save();c.globalAlpha=.86;rope(at,.04,.4,13,false,{seed:i,lift:-5});rope(at,.6,.96,13,false,{seed:i+2,lift:-5});c.restore();
          if(can){
            const beat=.5+.5*sin(t*4+i);
            glow(c,mid[0],mid[1],mine?70:44,mine?70:44,GOLD,mine?.55+.2*beat:.3);
            if(mine&&focus.ring){
              // Clear enough to see from the sofa.
              glow(c,mid[0],mid[1],92,92,'#fff0b0',.55);
              c.save();c.beginPath();c.arc(mid[0],mid[1],53+4*beat,0,2*PI);c.lineWidth=9;c.strokeStyle='#7a3f0a88';c.stroke();
              c.lineWidth=5;c.strokeStyle='#fff3c4';c.stroke();c.restore();
            }
            if(p.guide===i)glow(c,mid[0],mid[1],98,98,'#fff3b0',.5+.4*beat);
          }
          stamp('bud-sleep',mid[0],mid[1]+27,mine?66:54,.05*sin(t*1.6+i),i%2?-1:1);
        }
      });
      if(all)return;
      const have=w.tied(),P=w.peb;
      if(P.mode!=='hold')return;
      // Four violet leashes. One goes slack each time a root takes the weight.
      for(let i=1;i<5;i++){
        if(have.has(i))continue;
        const b=byId['bed'+i],x1=P.x-10+i*8,y1=P.y-26,x2=b.mx,y2=b.y+30;
        c.save();c.globalCompositeOperation='screen';c.lineCap='round';
        const my=(y1+y2)/2+46+9*sin(t*2.2+i);
        for(const [wd,a,col] of [[15,.16,VIOLET],[6,.36,'#c98dff'],[2,.85,'#f4e2ff']]){
          c.globalAlpha=a*(.82+.18*sin(t*7+i));c.strokeStyle=col;c.lineWidth=wd;
          c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,my,x2,y2);c.stroke();
        }
        c.restore();
        for(let j=0;j<3;j++){const u=(t*.55+j/3+i*.21)%1,z=1-u;pool(c,z*z*x2+2*z*u*(x1+x2)/2+u*u*x1,z*z*y2+2*z*u*my+u*u*y1,5,5,'#e9c8ff',sin(PI*u));}
      }
    }
    function seedlings(p,i){
      const calm=s.visit||w.tied().has(p.bed),up=calm?1:.72;
      for(let j=0;j<3;j++){
        const x=p.x+p.w*(.22+.28*j),k=(46+10*rand(i*5+j))*up;
        stamp(s.visit||calm&&j===1?'flower':'seedling',x,p.y+5,s.visit?64:calm&&j===1?58:k,.07*sin(t*2+j+i)+(calm?0:.13*sin(t*5.2+j)));
      }
    }
    // ---- Stones ---------------------------------------------------------
    function pebbleStone(p){
      if(!near(p.mx,p.y,420,420))return;
      const held=w.peb.on===p,goal=focus?.type==='hold'&&focus.item===p,pick=w.pick===p;
      const low=p.lock||p.mode==='loop'&&p.since!=null||p.mode==='pair';
      if(held||p.glow&&s.t-p.glow<9){glow(c,p.mx,p.y+24,p.w*.78,72,VIOLET,.62+.12*sin(t*5));}
      else if((goal||pick)&&!s.miss){
        const beat=.5+.5*sin(t*4.6);
        glow(c,p.mx,p.y+26,p.w*.7,58,VIOLET,.32+.2*beat);
      }
      const art=p.art===3?3:p.room===2&&p.n===0||p.mode==='heavy'?4:p.art===2?3:p.art;
      const tilt=p.mode==='lost'&&!p.lock?.035*sin(t*2.1):p.mode==='pair'||p.lock?0:.008*sin(t*1.1+p.x);
      stamp(sprites[art],p.mx,p.y,p.w*fit[art],tilt);
      if(art===3&&!s.visit&&p.mode==='pair'){
        // Every stone Pebble can hold wears his crystals.
        for(let j=0;j<7;j++){const d=j-3;crystal(p.mx+d*11+5*rand(j+p.x),p.y+36+5*rand(j)-abs(d)*1.3,9+7*rand(j*3+p.x)*(1-abs(d)*.2),d*-.24);}
      }
      if(p.bed)seedlings(p,p.bed);
      if((pick||goal)&&!held&&!w.peb.goal&&s.floor){
        const y=p.y-96+7*sin(t*3.6);
        glow(c,p.mx,y,34,34,VIOLET,.7);
        c.save();c.translate(p.mx,y);c.fillStyle='#f0dcff';c.strokeStyle='#6b36a8';c.lineWidth=3;c.lineJoin='round';
        c.beginPath();c.moveTo(-14,-8);c.lineTo(0,9);c.lineTo(14,-8);c.lineTo(0,-1);c.closePath();c.stroke();c.fill();c.restore();
      }
      if(held)for(let j=0;j<9;j++){
        const u=(t*.7+rand(j))%1,x=p.x+p.w*rand(j+4);
        pool(c,x,p.y+110-u*96,3+3*u,8+6*u,'#d9a6ff',sin(PI*u)*.8);
      }
    }
    function crystal(x,y,h,a){
      c.save();c.translate(x,y);c.rotate(a);
      const g=c.createLinearGradient(-h*.4,0,h*.4,0);g.addColorStop(0,'#5a2aa6');g.addColorStop(.4,'#b678ff');g.addColorStop(.55,'#8a48dd');g.addColorStop(1,'#3f1c7c');
      c.fillStyle=g;c.strokeStyle='#2f1460';c.lineWidth=1.1;c.beginPath();c.moveTo(-h*.34,-h*.3);c.lineTo(0,-h*.55);c.lineTo(h*.34,-h*.3);c.lineTo(h*.27,h*.5);c.lineTo(0,h);c.lineTo(-h*.27,h*.5);c.closePath();c.fill();c.stroke();c.restore();
    }
    // Two stones, one cable, one old tree. The bough leans to the heavy side.
    function cable(x,y,X,Y){
      c.save();c.lineCap='round';
      c.strokeStyle='#4a2c22';c.lineWidth=11;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
      c.strokeStyle='#a8784d';c.lineWidth=7.5;c.stroke();
      c.setLineDash([9,8]);c.lineDashOffset=0;c.strokeStyle='#e0b27c';c.lineWidth=3;c.stroke();c.restore();
    }
    function balance(l,r,fork,base){
      const a=byId[l],b=byId[r],x=(a.mx+b.mx)/2,half=(b.mx-a.mx)/2;
      if(!near(x,(fork+base)/2,520,900))return;
      // The trunk grows from its own small rock. A little taller than painted.
      const lean=clamp((b.y-a.y)/420,-1,1)*.15+.006*sin(t*.9),size=430,tall=(base-fork)/((1006*.94-152)*size/611);
      const X0=cam.sunX,Y0=cam.sunY;cam.sunX-=x;cam.sunY-=base;
      c.save();c.translate(x,base+7*sin(t*.55+x));c.scale(1,tall);stamp('trunk',-size*8.5/611,0,size);c.restore();cam.sunX=X0;cam.sunY=Y0;
      const k=half/372,ends=[[-1,a],[1,b]].map(([d,p])=>{
        const ox=d*half,oy=.1*950*k;return [x+ox*cos(lean)-oy*sin(lean),fork+ox*sin(lean)+oy*cos(lean),p];
      });
      for(const [X,Y,p] of ends){
        const top=p.y-p.w*.47;
        for(const d of [-1,1])cable(X,Y+6,p.mx+d*p.w*.4,max(Y+12,top));
      }
      stamp('branch',x,fork,950*k,lean);
    }
    // ---- What lives on the ledges ---------------------------------------
    const furniture=[
      ['home',118,'orange',214],['home',356,'sign',118,'front'],['home',610,'tank',150],['home',845,'rail',250],['home',1010,'channel',410,'back'],
      ['bank1',60,'dandelion',96],['bank1',300,'column',170],['hollow',610,'dandelion',104],
      ['bank2',478,'owlgate',246],['bank2',188,'deadtree',330,'back'],['bank2',690,'urn',92],['perch1',42,'urn',62],
      ['bridge',150,'channel',420,'back'],['bridge',560,'ruin',330,'back'],['bridge',830,'lavender',132],
      ['reach',250,'ruin',350,'back'],['reach',440,'column',150],['up',250,'deadtree',290,'back'],['up',60,'urn',84],
      ['brink',150,'column',178],['brink',330,'dandelion',100],
      ['rock',90,'deadtree',340,'back'],['rock',215,'sign',100],['rock',360,'tank',122],
      ['gate',120,'ruin',360,'back'],['gate',330,'sign',108],['r0',200,'column',170],['r0',318,'urn',74],
      ['m1',90,'rail',230],['m1',260,'dandelion',92],['sky1',120,'column',140],['n4',150,'deadtree',300,'back'],['m3',70,'urn',84],['m4',240,'rail',250],['m4',400,'channel',390,'back'],
      ['camp',110,'ruin',340,'back'],['camp',320,'orange',168],['camp',200,'lavender',128],
      ['bal',120,'column',176],['bal',240,'sign',104],['top',260,'ruin',330,'back'],['top',120,'urn',86],
      ['foot',90,'column',160],['foot',235,'rail',220],['foot',60,'deadtree',300,'back'],
      ['crag',480,'column',150],['snow',210,'snowtree',330,'back'],['snow',850,'snowarch',350,'back'],['snow',560,'snowcolumn',165]
    ];
    const plants=land.map((p,i)=>{
      const wet=['moss','wood','rock','vine'].includes(p.type),list=[];
      if(['snow','ice','timber','wood'].includes(p.type)&&p.type!=='timber')return {p,list};
      const n=max(1,floor(p.w/(p.type==='timber'?250:wet?86:128)));
      for(let j=0;j<n;j++){
        const key=rand(i*121+j),x=p.x+p.w*(j+.24+.5*key)/n;
        if(furniture.some(f=>f[0]===p.id&&f[4]!=='back'&&abs(p.x+f[1]-x)<62)||x<p.x+24||x>p.end-24)continue;
        const kind=wet?['blueleaf','daisy','purple','littlebell','oats'][floor(rand(key*20)*5)]:
          rand(key*31)<.42?'drydaisy':rand(key*31)<.72?'lavender':rand(key*31)<.86?'dandelion':'drydaisy';
        list.push({x,kind,key,size:wet?58+56*key:kind==='dandelion'?50+30*key:kind==='oats'?70+30*key:62+48*key});
      }
      return {p,list};
    });
    function dressed(what){
      if(!s.visit)return what;
      return {dandelion:'flower',lavender:'purple',drydaisy:'daisy'}[what]||what;
    }
    function furnish(front){
      for(const [id,dx,what,size,where] of furniture){
        if((where==='back')===front)continue;
        const p=byId[id],x=p.x+dx,y=p.y;
        if(!w.active(p)||!near(x,y,size+80,size+260))continue;
        const k=dressed(what);
        if(s.visit&&what==='deadtree'){wisteria({x,y:y+4,k:size/880,sign:rand(x)>.5?1:-1});continue;}
        if(s.visit&&what==='rail'&&id==='foot')continue;
        contact(c,cam,x,y,size*.34,10,.55);
        if(what==='owlgate'&&s.x>p.x-300)glow(c,x,y-size*.62,86,60,'#9c5bff',.26+.12*sin(t*1.7));
        stamp(k,x,y+5,size,what==='dandelion'?.05*sin(t*1.4+x):0);
        if(s.visit&&what==='channel')running(x,y,size);
      }
    }
    // Next year's trees have their leaves and blossom back.
    function wisteria(o){
      const {x,y,k,sign}=o,z=w.breeze(x,y-380*k);
      contact(c,cam,x,y,295*k,25*k);stamp('root',x,y+2,k*774,.058*z,sign);
      for(const [i,[,,,a,,pink,drops]] of G.branches.entries()){
        const {root,joint,q,phase,bend}=G.branchPose(o,i,w.breeze,t);
        stamp(pink?'pink':'green',root,joint,(pink?553:503)*k*a,bend,pink?q:-q);
        for(const [off,dy,size] of drops){
          const dx=(off*q*cos(bend)-dy*sin(bend))*k*a,dh=(dy*cos(bend)+off*q*sin(bend))*k*a;
          stamp('sprig',root+dx,joint+dh,271*size*k*a,-.23*q+.086*sin(phase+size*15+3*t),q);
        }
      }
    }
    // Water crosses the old stone channel and spills from its broken end.
    function running(x,y,size){
      const top=y-size*.478,end=x+size*.47,k=size/410;
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<12;i++){
        const u=(i/12+t*.34)%1;
        pool(c,x-size*.33+u*size*.79,top+2*sin(i*3+t*5),30*k,6*k,i%3?'#6fdcff':'#e4fbff',.62*min(1,sin(PI*u)*2.4));
      }
      for(let i=0;i<26;i++){
        const u=(rand(i)+t*(.9+.3*rand(i+5)))%1;
        pool(c,end+(6+u*20+8*sin(i*4))*k,top+u*u*(y-top),(4+5*u)*k,(12+16*u)*k,i%4?'#7fe0ff':'#f2fdff',.5*(1-u*.4));
      }
      for(let i=0;i<8;i++){const u=(rand(i+9)+t*1.4)%1;pool(c,end+20*k+(rand(i)-.5)*80*k*u,y-sin(PI*u)*26*k,5*k,5*k,'#dffaff',(1-u)*.7);}
      c.restore();
    }
    function dress(p,list){
      for(const a of list){
        if(!near(a.x,p.y,150,150))continue;
        const sway=.055*sin(t*2+a.x)+.03*cos(t*4.6+a.key)+w.breeze(a.x,p.y-28)*.8;
        stamp(a.kind,a.x,p.y+4,a.size,sway,a.key<.5?-1:1);
      }
    }
    // Where the bell hangs, and how far the last tug has set it swinging.
    function bell(){
      const p=byId.crag,x=p.x+290,y=p.y+4,k=500,free=s.pip,age=t-s.bellAt,tug=t-(s.tug??-99);
      const hx=x-k*(258-267)/516,hy=y-k*(983*.655-293+9)/516;
      const swing=free?.3*exp(-min(9,age)*.35)*sin(age*3.1)+.02*sin(t*1.3):.018*sin(t*1.7)+.13*exp(-tug*.75)*sin(tug*3.4);
      return {x,y,k,hx,hy,swing,free,tug};
    }
    function lookout(){
      const p=byId.crag;
      if(!near(p.x+290,p.y,700,900))return;
      const {x,y,k,hx,hy,swing,free}=bell();
      stamp('pavilion',x,y,k);
      if(!free){
        const beat=.5+.5*sin(t*2.2);
        glow(c,hx,hy+130,150,150,'#ff8fc8',.3+.2*beat);
        for(let j=0;j<4;j++){
          const u=(t*.22+j/4)%1,r=(7+7*rand(j))*sin(PI*min(1,u*1.3));
          c.globalAlpha=sin(PI*u);c.drawImage(images['charms.png'],314,314,313,312,hx-r+30*sin(j*4+u*5),hy+170-u*330-r,2*r,2*r);c.globalAlpha=1;
        }
      }
      stamp('skybell',hx,hy,k*.31,swing);
    }
    // The three gardens that only open on a later visit.
    function doors(){
      if(!s.visit)return;
      const [wind,falls,tide]=G.doors;
      if(near(wind.x,wind.y)){
        const push=w.breeze(wind.x,wind.y-150);
        contact(c,cam,wind.x,wind.y,60);stamp('post',wind.x,wind.y,94);
        wheel+=(.5+abs(push)*24+(s.open.wind!=null?3:0))*(1/60);
        stamp('wings',wind.x-4,wind.y-150,184,wheel);
        if(s.open.wind==null)vivid(c,wind.x-4,wind.y-150,46,'#b9ffb4',t);
      }
      if(near(falls.x,falls.y,500,900)){
        const age=t-(s.open.falls??1e5),ice=smooth(age/.6);
        stamp('cascade',falls.x+30,falls.y+10,430,0,1,1-ice);
        if(ice>0)stamp('glacier',falls.x+30,falls.y+10,430,0,1,ice);
        if(ice<1)for(let i=0;i<30;i++){const u=(rand(i)+t*.8)%1;pool(c,falls.x+30+sin(i*4.3)*(30+u*140),falls.y-14-sin(u*PI)*48*rand(i),4+8*u,4+7*u,'#cfffff',(1-u)*.7*(1-ice));}
        else for(let i=0;i<9;i++)twinkle(c,falls.x+130*sin(i*3.4),falls.y-40-420*rand(i),9*max(0,sin(t*2+i)),t,'#dcffff',.9);
      }
      if(near(tide.x,tide.y)){
        const lift=smooth((t-(s.open.tide??1e5))/.9);
        for(let i=0;i<3;i++)pool(c,tide.x+sin(t+i)*24,tide.y+2,170-i*26,14-i*3,'#3de7fa',.5);
        stamp('dolphin',tide.x+118,tide.y+2,150);
        if(lift>0)for(let i=0;i<34;i++){const a=(rand(i)+t*.9)%1;pool(c,tide.x+cos(13*i)*(20+70*a),tide.y-sin(a*PI)*lift*330*rand(i+1),4+r5(a),7,'#a9f2ff',.7);}
      }
    }
    let wheel=0;const r5=a=>5*sin(a*PI);
    // The river itself, on the day it comes back.
    function river(){
      if(!s.visit)return;
      for(const p of land){
        if(!['bridge','m4','bank2'].includes(p.id)||!near(p.mx,p.y,p.w))continue;
        c.save();c.globalCompositeOperation='screen';
        for(let i=0;i<p.w/46;i++){
          const x=p.x+30+((i*46+t*150)%(p.w-60));
          pool(c,x,p.y+12+3*sin(i*3+t*4),34,6,'#7fe9ff',.5);
        }
        c.restore();
      }
    }
    function behind(view,light,target){
      v=view;cam=light;t=s.t;focus=target;
      if(!s.fly||s.x<24600){
        balance('A','B',90,800);balance('D','E',70,780);balance('Q','S',-150,590);
      }
      furnish(false);lookout();doors();
      for(const r of roots){
        if(r.end<v.x-90||r.x>v.x+v.width+90)continue;
        if(r.dry)dryRoad(r);else if(r.grown!=null)living(r);
      }
      tethers();ties();
      for(const {p,list} of plants){
        if(!near(p.mx,p.y,p.w/2+170,260)||!w.active(p))continue;
        const life=p.when?t-s.open[p.when]:9,k=smooth(life/.4);
        if(p.id==='anvil'){stamp('plinth',p.mx,p.y,p.w*1.03);continue;}
        c.save();c.globalAlpha=k;art.bank(c,cam,p,42*(1-k));c.restore();
        if(k>.9)dress(p,list);
      }
      river();furnish(true);
      for(const p of stones)pebbleStone(p);
      buds();
      if(s.fly||s.x>22600)sky();
    }
    function sky(){
      const F=G.flight;
      for(const o of w.air){
        if(!near(o.x,o.y,260,300))continue;
        const y=o.y+9*sin(t+o.phase),hit=t-(o.hit??-9),kick=hit<.5?6*sin(hit*40)*(1-hit*2):0;
        stamp(sprites[o.art],o.x+kick,y-o.r*.52,o.r*2.35,.09*sin(t*.7+o.phase));
        if(rand(o.phase)>.45)stamp(rand(o.phase)>.7?'column':'urn',o.x-o.r*.2,y-o.r*.48,o.r*.7,.09*sin(t*.7+o.phase));
      }
      if(s.thunder<=0&&t-s.featherAt>9&&near(F.feather,430)&&s.fly){
        const y=430+22*sin(t*1.9);
        vivid(c,F.feather,y,92,'#ffb548',t);stamp('plume',F.feather,y,170,.15*cos(t*2.3));
      }
    }
    // The king passes far away, side on, head low, like any bird of prey over a
    // field. He never looks at her. That is the point. He is half lost in the
    // cloud, so it is his shadow that reaches the gardens.
    const KW=500,KH=570,shade=canvas2d(KW,KH),haze=canvas2d(KW*.7,KH*.7),tiny=canvas2d(KW/5,KH/5),flight=images['king-glide.png'];
    // Six wings on one sheet: high, halfway, level, below, lowest, lifting. He
    // holds them a little raised, and now and then takes one slow, heavy beat.
    const beats=[1.6,8.4],BEAT=2.9,BACK=223,BELLY=366,RISE=[208,112,0,0,0,43],FALL=[0,0,0,121,187,31];
    function wing(sec){
      for(const b of beats){const u=(sec-b)/BEAT;if(u>0&&u<1)return 1+6*(u-.045*sin(u*2*PI));}
      return 1;
    }
    function silhouette(dir,tone='#7d68a8',sec=0){
      const at=wing(sec),i=floor(at),u=at-i,mix=smooth(u*1.6-.3),A=i%6,B=(i+1)%6;
      // Between two paintings both wings reach for the same height, so the
      // stroke travels instead of one wing fading over another.
      const high=RISE[A]+(RISE[B]-RISE[A])*u,deep=FALL[A]+(FALL[B]-FALL[A])*u;
      const cell=(n,alpha)=>{
        if(alpha<.01)return;
        const sx=n%3*KW,sy=floor(n/3)*KH,x=-KW/2,y=-KH/2;shade.globalAlpha=alpha;
        shade.drawImage(flight,sx,sy+BACK,KW,BELLY-BACK,x,y+BACK,KW,BELLY-BACK);
        if(RISE[n]>4&&high>1)shade.drawImage(flight,sx,sy+BACK-RISE[n],KW,RISE[n],x,y+BACK-high,KW,high+.6);
        if(FALL[n]>4&&deep>1)shade.drawImage(flight,sx,sy+BELLY,KW,FALL[n],x,y+BELLY-.6,KW,deep+.6);
      };
      shade.resetTransform();shade.clearRect(0,0,KW,KH);shade.save();
      shade.translate(KW/2,KH/2);shade.scale(dir,1);shade.rotate(.035*sin(sec*.8)+.03);
      cell(A,1-mix);shade.globalCompositeOperation='lighter';cell(B,mix);
      shade.globalCompositeOperation='source-over';shade.restore();
      shade.globalCompositeOperation='source-atop';shade.fillStyle=tone;shade.globalAlpha=.8;shade.fillRect(0,0,KW,KH);shade.globalAlpha=1;
      // Thin cloud slides across him. It never hides the whole bird.
      shade.globalCompositeOperation='destination-out';
      for(let k=0;k<6;k++){const u=((k*.37+(t||0)*.021*dir)%1+1)%1;pool(shade,u*640-70,400-42*k+18*sin(k*3),170,13+4*k,'#000000',.4);}
      shade.globalCompositeOperation='source-over';
      tiny.globalCompositeOperation='copy';tiny.imageSmoothingQuality='high';tiny.drawImage(shade.canvas,0,0,KW/5,KH/5);
      haze.globalCompositeOperation='copy';haze.imageSmoothingQuality='high';haze.drawImage(shade.canvas,0,0,KW*.7,KH*.7);
      haze.globalCompositeOperation='source-over';haze.globalAlpha=.4;haze.drawImage(tiny.canvas,0,0,KW*.7,KH*.7);haze.globalAlpha=1;
    }
    // Paint him once while the curtain is still down, and the large trees too.
    const rehearsal=canvas2d(640,480);
    silhouette(1);rehearsal.globalAlpha=.68;rehearsal.drawImage(haze.canvas,0,0,640,480);
    for(const k of ['trunk','branch','skybell','pavilion','cradle','violet-stone','slab','tuft','plinth'])
      try{rehearsal.drawImage(art.icon(k),0,0,640,480);art.stamp(rehearsal,{sunX:0,sunY:0},k,320,400,300);}catch{}
    const passes=[['king1',.35,1.6,1,'#8d76b4'],['king2',.36,1.75,-1,'#553070']];
    function pass(){
      if(s.visit)return null;
      for(const [key,y0,size,dir,tone] of passes){
        const a=(t-(s.flags[key]??-99))/12.5;if(a<0||a>1)continue;
        return {a,sec:a*12.5,size,dir,tone,x:v.x+v.width*(dir>0?-.2+1.4*a:1.2-1.4*a),
          y:v.y+v.height*(y0-.07*sin(a*PI))+9*sin(t*.9),fade:smooth(a*5)*smooth((1-a)*5)};
      }
      return null;
    }
    const EYE=[178,22];
    let over=null;
    function watcher(view){
      v=view;t=s.t;
      over=pass();if(!over)return;
      const {x,y,size,dir,tone,fade,sec}=over,k=size*v.height/1500;
      silhouette(dir,tone,sec);
      // The sun goes behind him for a breath.
      over.cover=fade*exp(-(((x-v.sunX)/(v.width*.15))**2));
      c.save();c.globalAlpha=.74*fade;c.drawImage(haze.canvas,x-KW/2*k,y-KH/2*k,KW*k,KH*k);c.restore();
      glow(c,x+EYE[0]*dir*k,y+EYE[1]*k,13*k,10*k,'#c79bff',.55*fade*(.8+.2*sin(t*1.3)));
    }
    // What the islands feel of him: the light drops, and a wide shape slides by.
    function shadow(){
      if(!over)return;
      const {a,dir,fade,cover}=over,W=v.width,beat=sin(t*.62);
      const x=v.x+W*(dir>0?-.8+2.6*a:1.8-2.6*a),y=v.y+v.height*.68;
      c.save();c.globalCompositeOperation='multiply';
      c.globalAlpha=.14*fade+.22*cover;c.fillStyle='#7f74b8';c.fillRect(v.x,v.y,W,v.height);
      c.globalAlpha=1;c.translate(x,y);c.transform(1,0,-.3*dir,1,0,0);
      const dark=(u,h,w,k,turn,alpha)=>{c.save();c.translate(u*W,h*v.height);c.rotate(turn);pool(c,0,0,w*W,k*v.height,'#4a3a86',alpha*fade);c.restore();};
      dark(0,0,.24,.5,0,.62);
      for(const e of [-1,1]){dark(e*.2,-.06+.03*beat,.27,.3,e*(.2+.1*beat),.6);dark(e*.42,.02+.07*beat,.25,.2,e*(.34+.16*beat),.5);}
      c.restore();
    }
    // Under a roof or an old tree there is less of the sky to catch.
    const roofs=[['crag',290,150],['anvil',120,120],...furniture.filter(f=>/tree|arch|ruin/.test(f[2])).map(([id,dx,,size])=>[id,dx,size*.36])];
    function dim(x,y){
      let most=0;
      for(const [id,dx,wide] of roofs){
        const p=byId[id];
        if(abs(y-p.y)<300)most=max(most,smooth(1.35-abs(x-p.x-dx)/wide));
      }
      return 1-.5*most;
    }
    // ---- Cloud banks in front of it all ---------------------------------
    const seas=Object.keys(G.route.sky).map(k=>images[k.replace('sky-','sea-')+'.png']);
    const deep=['#9283bb','#8768ae','#ae8dc0','#ad8ccb','#825590','#494597'];
    function mist(view,mix){
      v=view;t=s.t;
      const W=v.width,layer=(line,scale,pan,drift,alpha)=>{
        mix.forEach((m,i)=>{
          if(m<.02||!seas[i])return;
          const im=seas[i],tw=im.width*scale,th=im.height*scale,y=line+7*sin(t*.5+line);
          if(y>v.y+v.height)return;
          c.save();c.globalAlpha=m*alpha;
          const off=v.x*(1-pan)+t*drift,from=floor((v.x-off)/tw)-1;
          for(let j=from;off+j*tw<v.x+W;j++){
            const x=off+j*tw;if(x+tw<v.x)continue;
            c.save();c.translate(x,y);if(((j%2)+2)%2){c.translate(tw,0);c.scale(-1,1);}
            c.drawImage(im,0,0,tw+1,th);c.restore();
          }
          c.restore();
        });
      };
      if(v.y+v.height<880)return;
      layer(930,2.1,.86,-9,.62);
      mix.forEach((m,i)=>{
        if(m<.02)return;
        const y=1150,g=c.createLinearGradient(0,y-60,0,y+240);g.addColorStop(0,deep[i]+'00');g.addColorStop(1,deep[i]);
        c.save();c.globalAlpha=m;c.fillStyle=g;c.fillRect(v.x,y-60,W,max(0,v.y+v.height-y+60));c.restore();
      });
      layer(1010,2.6,1.12,15,.96);
      // The low road runs through the mist that keeps it green.
      if(v.x+W>12700&&v.x<15600||v.x+W>1500&&v.x<2700||v.x+W>19900&&v.x<20900)for(let i=0;i<11;i++){
        const span=W+700,x=v.x-350+((i*331+t*(11+7*rand(i))-v.x*.15)%span+span)%span;
        pool(c,x,905+46*sin(i*2.4)+12*sin(t*.6+i),270,54,'#f3e6ff',.2);
      }
    }
    function loot(){
      const pulled=a=>a.pulled?smooth((t-a.pulled)/.36):0;
      for(const a of w.stars){
        if(a.got||!near(a.x,a.y,60,60)||!w.shown(a))continue;
        const p=byId[a.home],z=pulled(a);
        const ride=p.kind==='root'&&!p.dry?smooth((t-p.grown-.3)/.4):1;
        const x=a.x+(s.x-a.x)*z,y=a.y+(s.y-74-a.y)*z+5*sin(t*2.95+a.x);
        pool(c,x,y,27,28,'#d88117',.5*ride);stamp('star',x,y,41*ride,.13*sin(x*.1+2.39*t));
        if(sin(t*4+a.x)>.79)twinkle(c,x+9,y-7,9,.2,'#fffadb',.89);
      }
      for(const a of [...w.gems,...w.ribbons]){
        if(a.got||!near(a.x,a.y,130,130)||!w.shown(a))continue;
        const x=a.x+(a.dx||0),y=a.y+(a.dy||0)+8*cos(t*2.11),heart=!!a.key;
        vivid(c,x,y,47,heart?'#ff927c':'#51ffb7',t);stamp(heart?'heart':'jewel',x,y,heart?114:58,.108*sin(t*2.3));
      }
    }
    return {behind,watcher,shadow,dim,mist,loot,rope,bell};
  }
  G.makeScenery=makeScenery;
})(globalThis.Garden);
