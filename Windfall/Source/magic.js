// Magic lives in world space. Particle paths depend on event age so pausing,
// slow motion, camera moves and replays cannot detach them from their source.
(()=>{
  const {sin,cos,PI,min,max,abs,pow,exp,atan2,hypot}=Math, tau=PI*2;
  const sat=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>1-(1-sat(t))**3;
  const fract=t=>t-Math.floor(t),rnd=i=>fract(sin(i*78.233+5.96)*43758.5453);
  const shine=new Path2D('M0 -1 C.042 -.13 .11 -.05 .79 0 Q.081 .055 0 1 C-.055 .15 -.13 .06 -.79 0 Q-.086 -.043 0 -1');
  const pearl=new Path2D('M-95 -7 C-87 -94 -10 -112 48 -82 Q-42 -97 -95 -7');
  const lip=new Path2D('M-72 -69 Q-34 -104 7 -97 Q34 -103 61 -79 Q13 -92 -11 -88 Q-44 -88 -72 -69');
  const tileColors={
    bubble:['#ff7adf','#ffd1f6','#fff1ae','#8bf7ff'],
    ice:['#668fff','#8af4ff','#fffaff','#e1baff'],
    water:['#00c2e8','#6dfff6','#e0ffff','#65b3ff'],
    star:['#ff8123','#ffde3c','#fff6ca','#ffe76f'],
    gem:['#ff66d4','#bc92ff','#fff8fe','#7feeff']
  };
  function gradient(g,stops){stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
  function draw(c,p,fill,stroke,w=1){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function ellipse(c,x,y,rx,ry,fill,stroke,width,angle=0){
    if(rx<.01||ry<.01)return;
    const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,tau);
    draw(c,p,fill,stroke,width);
  }
  function pane(width,height,paint){
    const l=document.createElement('canvas');l.width=width;l.height=height;
    const ctx=l.getContext('2d');ctx.lineCap=ctx.lineJoin='round';paint(ctx);
    return l;
  }
  // The small satellite bubbles share a prepainted image. Large bubbles have
  // two animated layers of currents, between a refracting body and a crisp rim.
  function film(c,t,alpha){
    const hues=['#fa72db','#b27cff','#64f2ff','#ffe783','#ff72cd','#985aff','#5ff0ff','#f8fbb0','#ff9eec'];
    c.save();c.globalAlpha*=alpha;
    c.beginPath();c.arc(0,0,99,0,tau);c.clip();
    c.rotate(-.87+.19*sin(t*2.3));
    for(let i=0;i<8;i++){
      const v=22*sin(t*1.7+i*.85)+26*i-94,offset=48*cos(t*1.93+i*.63);
      const q=new Path2D();
      q.moveTo(-117,v-25);
      q.bezierCurveTo(-27,v+67-offset,24,v-63+offset,118,v);
      q.bezierCurveTo(43,v-39+offset,-49,v+82-offset,-117,v-10);
      const g=gradient(c.createLinearGradient(-96,0,96,0),[hues[i]+'da',hues[i]+'26',hues[i+1]+'b6']);
      draw(c,q,g,i%2?'#ffedfb2c':'#dbffff24',1.14);
    }
    // A broader, slow return current beneath the thin streaks on the rim.
    c.rotate(1.38+.5*cos(.81*t));
    const veil=new Path2D();
    veil.moveTo(-102,14);
    veil.bezierCurveTo(-19,80,25,15+31*cos(t*1.45),99,-35);
    veil.bezierCurveTo(19,47+17*cos(t*1.45),-44,65,-102,14);
    draw(c,veil,gradient(c.createLinearGradient(-90,0,99,0),['#78fbffad','#d3fffb27','#ff94e791']));
    c.restore();
  }
  function shell(c){
    const edge=gradient(c.createRadialGradient(0,0,61,0,0,100),
      ['#68e5ff00','#7ad9ff2d','#fffbc463','#ff96dfaa','#ffdef5c6']);
    ellipse(c,0,0,100,100,edge,'#fff7f7',2.4);
    draw(c,pearl,'#fffffbc7');
    ellipse(c,-57,-63,23,9,'#fffefd',null,0,-.72);
    ellipse(c,-77,-36,4.8,6.7,'#fffbe1');
    ellipse(c,59,68,22,6,'#fffdd7',null,0,-.7);
    ellipse(c,84,42,3.2,5.4,'#ebfffcdb',null,0,.39);
    ellipse(c,77,-35,5.1,8,'#ffd3f5aa',null,0,-.64);
  }
  function polygon(points){
    const p=new Path2D();points.forEach(([x,y],j)=>p[j?'lineTo':'moveTo'](x,y));p.closePath();return p;
  }
  // Layered veins and facets share a stable cut along the walkable surface.
  function iceFloes(w,thin){
    const depth=thin?8.5:25,pan=10,n=max(2,Math.round(w/(thin?25:30)));
    const sub=(a,i)=>a+(rnd(i+w)-.5)*w/n*.43;
    const pts=Array.from({length:n+1},(_,i)=>{
      const x=i===0?0:i===n?w:sub(w*i/n,i);
      return [x,depth*(.86+.51*rnd(i*9))];
    });
    return pane(Math.ceil((w+pan*2)*1.75),Math.ceil((depth+55)*1.75),c=>{
      c.scale(1.75,1.75);c.translate(pan,11);
      const grad=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors);
      const face=polygon([[0,1],[w,1],...pts.slice().reverse()]);
      draw(c,face,grad(0,0,0,depth,'#cafaff','#57ddfa','#7987ee','#6050b7'),'#2d4da6',1.65);
      function shard(x,y,r,h,skew){
        const base=[x-r,y],corner=[x+r,y-3],point=[x+skew,y+h],middle=[x+r*.11,y+h*.27];
        draw(c,polygon([base,corner,point]),grad(x,y,x,y+h,'#6a68d7','#4fbdf1','#dbfaff'),'#6e86dc',.78);
        draw(c,polygon([base,middle,point]),'#bbffffa5');
        draw(c,polygon([corner,middle,point]),'#a186ff87');
        draw(c,polygon([base,point,[x-r*.81,y+1]]),'#f7feffdd');
      }
      if(!thin){
        for(let i=0;i<n*2;i++){
          const x=6+(w-12)*(i+.5)/(2*n),width=3+8*rnd(i+1);
          shard(x,depth*.66,width,8+21*rnd(i*11+7),width*(rnd(i*2)-.5));
        }
      }
      const blue=['#bdfafeb9','#6555c385','#5473cba9','#d3d5ff9d','#68ecf2c9'];
      for(let i=0;i<n;i++){
        const a=pts[i],b=pts[i+1],x=a[0],l=b[0]-a[0];
        const m=[x+l*(.32+.45*rnd(27*i)),depth*(.22+.44*rnd(i*3))];
        const u=[x,3],v=[x+l,3];
        draw(c,polygon([u,a,m]),blue[(i+1)%5],'#c2e6ff66',.57);
        draw(c,polygon([a,b,m]),blue[(i+3)%5]);
        draw(c,polygon([v,b,m]),blue[(i+4)%5],'#e3ffff8a',.71);
        draw(c,polygon([u,m,v]),grad(x,1,x+l,depth,'#9bfdff92','#fffcff6c','#6fcbff6c'));
        draw(c,polygon([u,[x+1.7,4],a]),'#f7ffffc1');
        if(!thin)draw(c,polygon([[x+2,4],[x+l*.29,5],[x+l*.43,13]]),'#fff9ff56');
      }
      const glaze=new Path2D();
      glaze.moveTo(-1,0);glaze.lineTo(8,-4);glaze.lineTo(w-9,-4);glaze.lineTo(w+1,0);
      for(let i=n;i>=0;i--)glaze.lineTo(pts[i][0],4+2*rnd(i+13));
      glaze.closePath();
      draw(c,glaze,grad(0,-4,0,6,'#9acaff','#ffffff','#b1fbff','#7bdfff'),'#d5fbff',1.24);
      for(let j=0;j<w*.75;j++){
        const x=2+(w-4)*rnd(j*22),y=-4+rnd(j*23)*(depth+3);
        ellipse(c,x,y,.35+2*rnd(j*4),.2+.57*rnd(j*3),'#f9ffffa7',null,0,-.25);
      }
      const ridge=new Path2D();ridge.moveTo(1,0);ridge.lineTo(w-1,0);
      draw(c,ridge,null,'#fff',2.16);
    });
  }
  window.makeMagic=(c,images)=>{
    const small=pane(80,80,o=>{
      o.translate(40,40);o.scale(.37,.37);
      ellipse(o,0,0,99,99,'#7453d584');
      film(o,.66,1);shell(o);
      ellipse(o,0,0,98,98,null,'#fffad8',5.4);
    });
    const iceCache=new Map(),lights=new Map();
    const grad=(x,y,u,v,...stops)=>gradient(c.createLinearGradient(x,y,u,v),stops);
    const palette=type=>tileColors[type]||tileColors.bubble;
    const far=(s,x,y,margin)=>x<(s.camX||0)-margin||x>(s.camX||0)+1280+margin||y<(s.camY||0)-margin||y>(s.camY||0)+720+margin;
    function halo(x,y,rx,ry,color,alpha){
      if(alpha<.005||rx<.5||ry<.5)return;
      if(!lights.has(color))lights.set(color,pane(144,144,o=>{
        o.fillStyle=gradient(o.createRadialGradient(72,72,0,72,72,72),[color,color+'93',color+'39',color+'0b',color+'00']);
        o.fillRect(0,0,144,144);
      }));
      c.save();c.globalAlpha*=sat(alpha);c.globalCompositeOperation='lighter';
      c.drawImage(lights.get(color),x-rx,y-ry,rx*2,ry*2);c.restore();
    }
    function glint(x,y,r,col='#fffbea',a=0){
      if(r<.41)return;
      c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);draw(c,shine,col);c.restore();
    }
    function mote(x,y,r,col,rot=0){
      if(r<.42)return;
      halo(x,y,r*2.24,r*2.24,col,.48);
      glint(x,y,r,col,rot);glint(x,y,r*.54,'#fff',rot+.73);
    }
    function bead(x,y,r){
      if(r>.56)c.drawImage(small,x-r,y-r,r*2,r*2);
    }
    function snow(x,y,r,angle){
      if(r<1)return;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
      const sprig=new Path2D('M0 0V-1 M-.28 -.81L0 -.53 .28 -.81');
      for(let i=0;i<6;i++){
        draw(c,sprig,null,'#c3fbff',.117);c.rotate(tau/6);
      }
      c.restore();
    }
    function padBubble(p,t){
      const k=sat(p.press||0),a=p.age;
      const inflate=ease(a/.19)*(1+.26*exp(-a*8)*sin(a*22));
      const ry=55*inflate*(1-.32*k+.027*sin(6*t+p.x)),rx=p.w*.5*inflate*(1+.24*k);
      if(rx<.65)return;
      const x=p.x+p.w*.5,y=p.y+ry;
      halo(x,y,rx*1.77,ry*1.64,'#df58fb',.43+.26*k);
      c.save();c.translate(x,y);c.scale(rx*.01,ry*.01);
      const body=gradient(c.createRadialGradient(0,-11,10,0,0,100),['#4c349b87','#8844be86','#68dff27d','#ffd4a774']);
      ellipse(c,0,0,99,99,body);film(c,t,.99);shell(c);draw(c,lip,'#fffdd5bb');
      glint(76,-60,12+4*sin(t*5),'#fffaed');glint(-72,57,9);
      ellipse(c,-4,82,15.39,2.63,'#beffffa6');
      c.restore();
      halo(x,p.y+1,rx*.96,12+11*k,'#ffcc78',.68+.27*k);
      for(let i=0;i<5;i++){
        const u=fract(i*.553+t*.52),d=i%2?-1:1;
        const v=sin(PI*u),px=x+d*rx*(.93+.39*u)+sin(t*2.36+i)*6;
        const py=y+ry*(.8-2.17*u);
        if(i%2)bead(px,py,(4+5*rnd(i))*v);
        else glint(px,py,6*v,i%3?'#fff5e7':'#ffbaee',.1*sin(t));
      }
      if(a<.26||k>.02)halo(x,p.y+7,rx*1.38,57,'#ffc4ef',max(.6*k,.58*(1-sat(a/.26))));
    }
    function ice(p,t){
      const thin=p.kind==='slick',w=p.w;
      const key=(thin?'s':'f')+Math.round(w);
      if(!iceCache.has(key)){
        if(iceCache.size>30)iceCache.delete(iceCache.keys().next().value);
        iceCache.set(key,iceFloes(max(1,Math.round(w)),thin));
      }
      const cut=iceCache.get(key),d=ease(p.age/.14);
      c.save();c.translate(p.x,p.y);c.translate(w*.5,0);c.scale(.24+.76*d,.19+.81*d);c.translate(-w*.5,0);
      halo(w*.5,7,w*.78,thin?31:73,'#32ccfb',.44+.13*sin(t*3.21+w));
      c.drawImage(cut,-10,-11,cut.width/1.75,cut.height/1.75);
      const mx=fract(t*.41+p.x*.005);
      halo(mx*w,0,min(w*.56,89),11,'#dcffff',.76*sin(PI*mx));
      const count=min(28,3+Math.floor(w/31));
      for(let i=0;i<count;i++){
        const x=4+(w-8)*rnd(i+17),k=pow(.5+.5*cos(t*5+i*5.71),5);
        if(i%3)glint(x,-2,k*9,'#ffffff',.16);
        else mote(x,3,3+6*k,'#adcaff');
        const u=fract(t*(.55+.26*rnd(i))+rnd(i+3));
        if(i%3===0) snow(x+10*sin(u*4),-36*u,4.5*sin(PI*u),u*2);
        else glint(x+u*9,-25*u,sin(u*PI)*3.1,'#caffff');
      }
      if(p.age<.34){
        for(const side of [-1,1])mote(w*(.5+side*d*.5),0,(1-p.age/.34)*19,'#96faff');
      }
      c.restore();
    }
    function pads(s){
      const pads=s.iceRealm?s.pads:[...(s.pads||[]),...(s.frostPatches||[]),...(s.stairs||[])];
      for(const p of pads){
        if(p.w<1||far(s,p.x+p.w*.5,p.y,p.w*.6+159))continue;
        c.save();
        if(p.life<1)c.globalAlpha*=sat(p.life/.2)*(.78+.19*sin(19*s.t));
        if(p.kind==='bubble')padBubble(p,s.t);else ice(p,s.t);
        c.restore();
      }
    }
    // Ribbon sections use the tangent's perpendicular, so tight turns in the
    // water trail still have a smoothly tapering crest.
    function ribbon(at,steps,fill,edge,w){
      const a=[],b=[];let prev=at(0);
      for(let i=0;i<=steps;i++){
        const p=at(i/steps),next=at(min(1,(i+1)/steps));
        const dx=next[0]-prev[0],dy=next[1]-prev[1],k=p[2]/max(.01,hypot(dx,dy));
        a.push([p[0]-dy*k,p[1]+dx*k]);b.push([p[0]+dy*k,p[1]-dx*k]);
        prev=p;
      }
      draw(c,polygon(a.concat(b.reverse())),fill,edge,w);
    }
    function drop(x,y,r,angle){
      if(r<.52)return;
      ellipse(c,x,y,r*1.48,r*.74,'#26dbfde7','#c8ffff',.81,angle);
      ellipse(c,x-.38*r,y-.14*r,r*.53,r*.28,'#fffef0',null,0,angle);
    }
    function jetStream(s,vertical){
      const {x,y,t}=s,d=s.face||1;
      const strength=sat(vertical?s.jet:s.dash);
      const reach=vertical?max(27,(s.jetY??y+125)-y+6):102+97*strength;
      const half=vertical?22:25;
      c.save();c.globalAlpha*=strength;
      c.translate(x,y-(vertical?4:39));
      if(vertical)c.rotate(PI/2);else c.scale(-d,1);
      const middle=u=>sin(u*9+t*10)*4*u+sin(t*7+u*12)*3+(vertical?0:24*u);
      const side=u=>half*(vertical?.68+.76*u*u:pow(sat(1-u),.68))*(1+.16*sin(t*16+u*12));
      halo(.42*reach,6,.93*reach,half*3.62,'#00cfff',.55);
      const river=grad(0,-half,0,half,'#dbffffe8','#1beaffea','#2286e4e0','#1c8deaf2','#42f8fdbc','#f6fffcf9');
      const flare=u=>vertical?ease((1-u)*reach/27)*ease(u*reach/24):1;
      ribbon(u=>[u*reach,middle(u),side(u)*flare(u)],42,river,'#acefffbc',1.26);
      const foam=['#a1fff9','#3efdff','#fffef0','#4beeff','#ffffff','#00dffa'];
      for(let j=0;j<8;j++){
        const a=t*10.73+j*4.19;
        ribbon(u=>{
          const r=u*(.81+.18*sin(a*.57));
          const h=middle(r)+side(r)*(.81*sin(7*r+a)+.23*cos(16*r+a));
          return [r*reach,h,(1.14+2.97*rnd(j))*pow(sin(PI*u),.61)];
        },23,grad(0,0,reach,0,foam[j%6]+'66',foam[j%6]+'e3',foam[j%6]+'1b'));
      }
      // At the foot and lip of the jet the column breaks into rolling foam.
      if(vertical)for(const foot of [0,1]){
        const k=foot?reach-1:2,side=foot?-1:1,spread=foot?55:27;
        halo(k,middle(foot),29,spread*1.6,'#60eaff',.67);
        ellipse(c,k,middle(foot),5.2,spread*.92,'#40e1faaa','#d1ffffac',1.1);
        for(let i=0;i<26;i++){
          const u=fract(t*2.13+rnd(i*7)),wave=sin(PI*u);
          const py=middle(foot)+spread*(rnd(i*9)*2-1)*(.48+.56*u);
          const px=k+side*(wave*(5+rnd(i)*15)-3);
          const r=wave*(2+6*rnd(i*3));
          ellipse(c,px,py,r*1.08,r*.94,i%3?'#38eaffbd':'#bdffffbe','#c5fcffad',.74);
          ellipse(c,px-r*.44,py+r*.1,r*.24,r*.44,'#f5fffeda');
        }
      }
      for(let i=0;i<32;i++){
        const cycle=fract(t*(1.2+.81*rnd(i))+i*.618);
        const u=vertical?1-cycle:cycle;
        const r=sin(PI*cycle),angle=sin(i*5.29);
        const px=u*reach,py=middle(u)+angle*(side(u)+r*(9+27*rnd(i*2)));
        if(i%4===0)glint(px,py,7*r,'#fffceb',i);
        else if(i%3)drop(px,py,(1.5+2.7*rnd(i))*r,angle*.21);
        else ellipse(c,px,py,12*r,1.06,'#a5ffffb8',null,0,angle*.14);
      }
      for(const dir of [-1,1]){
        const k=vertical?reach:3;
        const off=vertical?0:middle(0);
        const f=vertical?-1:1;
        const q=new Path2D();
        q.moveTo(k-3*f,off+dir*4);
        q.bezierCurveTo(k-6*f,off+dir*16,k+f*21,off+dir*46,k+f*57,off+dir*32);
        q.bezierCurveTo(k+f*28,off+dir*31,k+f*18,off+dir*11,k+f*3,off+dir*4);
        draw(c,q,grad(k,off,k,off+dir*36,'#35dfff33','#62f7fdf4','#fffffadb'),'#cfffffaa',1.12);
      }
      halo(4,0,33,58,'#9ffffe',.81);
      c.restore();
      if(vertical){
        c.save();c.globalAlpha*=strength;
        const origin=s.jetY??y+reach;
        halo(x,origin,101,16,'#66fffa',.66);
        for(let i=0;i<16;i++){
          const u=fract(t*1.37+rnd(i)),d=i%2?1:-1;
          const size=3.74*sin(PI*u);
          drop(x+d*(21+u*(37+26*rnd(i))),origin-4*u*(1-u)*(25+43*rnd(i*7)),size,d*(u-.51)*2);
        }
        c.restore();
      }
    }
    function afloat(s,front){
      const a=sat(s.float),t=s.t;
      const rx=83+3.4*sin(5*t),ry=85+3.2*cos(5*t);
      c.save();c.translate(s.x-s.face*5,s.y-61);c.globalAlpha*=a;
      if(!front)halo(0,0,131,132,'#dd50f7',.29);
      c.scale(rx*.01,ry*.01);
      if(!front){
        ellipse(c,0,0,100,100,gradient(c.createRadialGradient(3,-9,34,0,0,100),['#772bb430','#da8aff61','#5ef5ffb0']));
        film(c,t*.86,.71);shell(c);
      }else{
        c.globalAlpha*=.85;
        const sweep=new Path2D();
        sweep.moveTo(-95,28);sweep.bezierCurveTo(-51,75,42,58,93,28);
        sweep.bezierCurveTo(54,66,-35,84,-95,28);
        draw(c,sweep,grad(-79,35,79,35,'#ffcbf9a8','#fef9f172','#8ff9ffc9'));
        for(let i=0;i<8;i++){
          const theta=t*(i%2?-.72:.72)+i*2.4;
          const px=99*cos(theta),py=97*sin(theta);
          if(i%2)glint(px,py,6.3+3*sin(t*6+i),'#fffbd5',theta*.33);
          else bead(px*1.11,py*1.09,4.61+2.89*sin(t*4+i));
        }
      }
      c.restore();
    }
    function skid(s){
      const ice=s.slip>0,fast=s.skating&&abs(s.vx)>300,t=s.t;
      const amount=sat(max(s.skid||0,(s.slip||0)*sat(abs(s.vx)/240)));
      const dir=abs(s.vx)>25?Math.sign(s.vx):s.face||1;
      c.save();c.translate(s.x,s.y);c.scale(-dir,1);c.globalAlpha*=amount;
      const length=fast?167:ice?113:56;
      if(ice){
        halo(16,-4,84,19,'#52faff',.69);
        const streak=grad(-15,0,length,0,'#fbffff','#42ecff','#7b9fff00');
        for(let i=0;i<4;i++){
          ribbon(u=>[-6+length*u,-2-i*4-18*u*u+5*sin(t*6+u*3+i)*u,1.8*(1-u)],11,streak);
        }
      }
      for(let i=0;i<16;i++){
        const u=fract(t*(2.7+rnd(i))+i*.618),px=(9+u*length)*(.72+.35*rnd(i*2));
        const py=-4*u*(1-u)*(6+(fast?32:19)*rnd(i))-(ice?u*13:0);
        const r=sin(u*PI);
        if(ice){
          if(i%(fast?3:4)===1)snow(px,py,(fast?9:6)*r,u*2+i);
          else glint(px,py,6.4*r,'#ccffff',u*2);
        }else{
          ellipse(c,px,py,5.21*r,3.91*r,i%2?'#ffedbaa3':'#ffe7d277');
          if(i%3===2)glint(px-6,py-4,4*r,'#fff8be');
        }
      }
      c.restore();
    }
    // A short travelling trail leaves the hatchling's lips, curving toward
    // the most recent creation. It fades before the new platform does.
    function cast(s){
      const tint=palette(s.type),face=s.dface||1;
      const x=s.dx+35*face,y=s.dy-18,amount=sat(s.cast),t=s.t;
      const p=(s.pads||[]).find(p=>p.age<.48&&((s.type==='bubble'&&p.kind==='bubble')||
        (s.type==='ice'&&p.kind!=='bubble'&&(face>0?p.x+p.w>x-8:p.x<x+8))));
      let tx=x+face*79,ty=y+10;
      if(p){
        tx=p.kind==='bubble'?p.x+p.w*.5:max(p.x,min(p.x+p.w,x+face*104));
        ty=p.y+(p.kind==='bubble'?13:2);
      }else if(s.type==='water'){
        tx=s.x;ty=s.y-(s.jet>0?0:36);
      }
      const dx=tx-x,dy=ty-y,d=hypot(dx,dy);
      if(d>660||dx*face<-26||d<19){tx=x+face*64;ty=y+15}
      const curl=(k,h=0)=>[
        mix(x,tx,k)+face*32*sin(PI*k),
        mix(y,ty,k)-18*sin(PI*k)+h*sin(PI*k)*sin(6*k-13*t+h)
      ];
      c.save();c.globalAlpha*=amount;
      const filament=grad(x,y,tx,ty,tint[1],tint[0]+'ac',tint[3]+'62',tint[2]+'12');
      ribbon(u=>[...curl(u,3),1.84+4.38*sin(u*PI)],21,filament);
      for(let i=0;i<3;i++)ribbon(u=>[...curl(u,4+i*4),(.72+.34*sin(t*6+i))*(1-u)],23,i===1?'#ffffeadb':tint[i]+'ca');
      for(let i=0;i<13;i++){
        const u=fract(t*(2.12+.37*rnd(i))+i*.69);
        const [px,py]=curl(u,13*sin(i*.94));
        const r=sin(u*PI)*(3.73+5.32*rnd(i));
        if(i%3===0)glint(px,py,r,tint[i%4],t);
        else if(s.type==='bubble')bead(px,py,r);
        else if(s.type==='ice')snow(px,py,r*.72,i+t*3);
        else drop(px,py,r*.51,atan2(dy,dx));
      }
      c.restore();
    }
    const tinyStar=polygon(Array.from({length:10},(_,i)=>{
      const r=i%2?.5:1;return [sin(i*PI/5)*r,-cos(i*PI/5)*r];
    }));
    function goldStar(x,y,r,a){
      if(r<1)return;
      halo(x,y,r*2.8,r*2.8,'#ff9617',.62);
      c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
      draw(c,tinyStar,grad(0,-1,0,1,'#ffffce','#ffdb18','#ff9026'),'#fff8a0',.135);
      c.restore();
    }
    function ripple(x,y,r,k,col,u){
      if(r<1||u>.98)return;
      c.save();c.globalAlpha*=(1-u)**2;
      ellipse(c,x,y,r,r*k,null,col,1.54+1.7*(1-u));
      ellipse(c,x,y,r*.88,r*.89*k,null,'#fffbebc7',.94);
      c.restore();
    }
    function shower(e,q){
      const {x,y,kind}=e;
      const water=kind==='splash',frost=kind==='ice';
      const slide=kind==='land'||kind==='jump';
      const tones=palette(water?'water':frost?'ice':e.type);
      const wide=water?121:frost?117:53,high=water?87:frost?61:22;
      ripple(x,y,wide*ease(q),water?.157:.233,water?'#9cfaff':'#fff1af',q);
      halo(x,y,wide,31,tones[1],.73*(1-q)**3);
      for(let i=0;i<(water?39:frost?27:15);i++){
        const d=i%2?1:-1,u=sat(q*(1+.27*rnd(i)));
        const k=.46+.54*rnd(i*3);
        const px=x+d*(8+wide*u*k),py=y+4*u*((u-.94)*high*(.12+.88*rnd(i+1)));
        const r=(1+5.67*rnd(i+13))*sin(PI*pow(u,.7));
        if(water){
          if(i%3)drop(px,py,r*.82,atan2(4*high*(2*u-.94),d*wide));
          else glint(px,py,r+.55,'#fbffff',.15);
        }else if(frost&&i%4===0)snow(px,py,r*1.43,i*.7+u*2.88);
        else if(slide&&i%3===0)ellipse(c,px,py,r*1.47,r*.92,'#fff0c780');
        else glint(px,py,r,slide?'#ffe9ae':tones[i%4],u);
      }
      if(water)for(const dir of [-1,1]){
        c.save();c.translate(x,y);c.scale(dir,1);c.globalAlpha*=(1-q)**1.3;
        const peak=87*sin(q*PI),dist=21+ease(q)*54;
        const splash=new Path2D();
        splash.moveTo(1,1);splash.quadraticCurveTo(dist*.58,-peak*.91,dist,-peak);
        splash.bezierCurveTo(dist*.58,-peak*.42,dist*.8,-peak*.48,dist*.71,-peak*.21);
        splash.quadraticCurveTo(dist*.98,-peak*.44,dist*1.21,-peak*.44);
        splash.quadraticCurveTo(dist*.96,-peak*.36,dist*.85,2);
        draw(c,splash,grad(0,5,0,-peak,'#0b70c8a3','#50e9f6ed','#d4fff9'),'#cefafa',1.45);c.restore();
      }
    }
    function celebration(e,q){
      const {x,y,kind}=e;
      const win=kind==='win',checkpoint=kind==='check',bump=kind==='bump',pop=kind==='pop';
      const colors=palette(pop?'bubble':kind==='gem'?'gem':kind==='swap'?e.type:'star');
      const amplitude=win?214:checkpoint?116:pop?113:bump?63:79;
      const pieces=win?72:checkpoint?30:pop?34:bump?15:kind==='star'?12:20;
      const pulse=1-sat(2.02*q);
      if(checkpoint||win){
        c.save();c.globalAlpha*=sin(sat(q*1.26)*PI);
        for(let i=0;i<7;i++){
          const angle=(i-3)*.22+.11*sin(i+q*4);
          const length=(win?259:152)*(.77+.23*rnd(i));
          ribbon(u=>[x+sin(angle)*u*length,y-cos(angle)*u*length,1+(win?16:8)*u],8,
            grad(x,y,x,y-length,'#fff4aa96','#ffda4144','#ffe17000'));
        }
        c.restore();
      }
      if(!bump&&kind!=='swap'){
        const r0=pop?54:2;
        ripple(x,y,r0+amplitude*.8*ease(q),pop?.84:1,colors[1],sat(q*1.53));
      }
      halo(x,y,amplitude*1.19,amplitude*1.13,colors[0],pulse*.77);
      if(!pop&&!bump&&kind!=='swap')glint(x,y,pulse*32,colors[2],q);
      for(let i=0;i<pieces;i++){
        const u=sat((q-rnd(i)*.083)*(1+.245*rnd(i+13)));
        if(!u||u===1)continue;
        const a=i*2.39996+(pop?.01:.32)*sin(i*8.61);
        const k=(.22+.78*rnd(i*2+1));
        const distance=(pop?54:8)+ease(u)*(amplitude*k-(pop?32:0));
        const px=x+cos(a)*distance;
        const py=y+sin(a)*distance*(pop?.83:1)+(bump?-44:win?-118:checkpoint?-69:-22)*u+u*u*(win?179:48);
        const sz=(.23+.77*rnd(i*3))*(bump?11.91:13.88)*sin(PI*pow(u,.57));
        if((bump&&i%3===0)||(win&&i%6===0))goldStar(px,py,sz,q*6.6+i);
        else if(pop&&i%4===1)bead(px,py,sz*.98);
        else if(i%6===2)mote(px,py,sz,colors[i%4],a+u*.46);
        else if(win&&i%3){
          c.save();c.translate(px,py);c.rotate(u*9+i);c.scale(.28+.72*abs(cos(u*14+i)),1);
          c.fillStyle=['#ffbb57','#ff8ada','#9afaff','#eabaff'][i%4];
          c.fillRect(-sz*.3,-sz*.58,sz*.6,sz*1.16);c.restore();
        }else glint(px,py,sz,colors[i%4],a+u*.46);
      }
    }
    function swapAura(s,front){
      const power=sat(s.swap),tones=palette(s.type);
      c.save();c.translate(s.dx,s.dy-8);c.globalAlpha*=power;
      if(!front)halo(0,0,109,114,tones[0],.82);
      for(let i=0;i<3;i++){
        const a=s.t*11+i*tau/3;
        const x=65*cos(a),y=24*sin(a)-24*cos(a);
        if((sin(a)>0)!==front)continue;
        const p=new Path2D();
        for(let j=0;j<13;j++){
          const u=j/12,t=a-u*1.34;
          p[j?'lineTo':'moveTo'](65*cos(t),24*sin(t)-24*cos(t));
        }
        draw(c,p,null,grad(x,y,65*cos(a-1.34),24*sin(a-1.34)-24*cos(a-1.34),
          tones[i+1],tones[0]+'00'),1.88);
        mote(x,y,9,tones[i+1],s.t*.86);
      }
      c.restore();
    }
    function layer(s,front){
      c.save();c.lineJoin=c.lineCap='round';
      if(!front){
        pads(s);
        if(!s.iceRealm&&(s.slip>.01||s.skid>.01))skid(s);
        if(s.jet>.01)jetStream(s,true);
        if(s.dash>.01)jetStream(s,false);
        if(s.waterRealm&&s.waveX)jetStream({x:s.waveX,y:2010,t:s.t,face:1,dash:.91},false);
        if(s.cast>.01)cast(s);
      }
      if(s.float>.01)afloat(s,front);
      if(s.swap>.01)swapAura(s,front);
      if(front&&s.cast>.01){
        const x=s.dx+(s.dface||1)*35,y=s.dy-18,tint=palette(s.type);
        halo(x,y,31,31,tint[0],s.cast*.46);
        glint(x,y,s.cast*6.1,tint[2],s.t*.41);
      }
      for(const e of s.fx||[]){
        const q=sat(e.age/max(.001,e.life));
        if(q>=1||e.age<0||far(s,e.x,e.y,e.kind==='win'?390:210))continue;
        const low=e.kind==='splash'||e.kind==='land'||e.kind==='jump'||e.kind==='ice';
        const pickup=e.kind==='star'||e.kind==='gem'||e.kind==='check';
        if(low&&!front)shower(e,q);
        else if(!low&&front!==pickup)celebration(e,q);
      }
      c.restore();
    }
    return {back:s=>layer(s,false),front:s=>layer(s,true)};
  };
})();

