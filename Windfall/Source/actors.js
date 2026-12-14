// Each rigid painted piece attaches to a pivot in its parent bone's frame.
(() => {
  const {sin,cos,PI,atan2,acos,hypot,min,max}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const mix=(a,b,k)=>a+(b-a)*k;
  class Bone {
    constructor(x,y,r=0) { this.x=x; this.y=y; this.r=r; }
    child(x,y,r=0) {
      const c=cos(this.r), s=sin(this.r);
      return new Bone(this.x+x*c-y*s,this.y+x*s+y*c,this.r+r);
    }
  }
  // Share Splash's precomposited sheet across the stage and HUD portraits.
  // The extra alpha pass keeps the halo from stacking at overlapping joints.
  const waterSheets=new WeakMap(),waterScale=.375;
  function waterSheet(image){
    if(!image)return;
    if(waterSheets.has(image))return waterSheets.get(image);
    const sheet=document.createElement('canvas');
    sheet.width=(image.naturalWidth||image.width)*waterScale;
    sheet.height=(image.naturalHeight||image.height)*waterScale;
    const g=sheet.getContext('2d');
    function paintSheet(){
      g.imageSmoothingQuality='high';
      g.setTransform(waterScale,0,0,waterScale,0,0);
      g.globalCompositeOperation='source-over';
      g.drawImage(image,0,0);
      g.globalCompositeOperation='destination-in';
      g.drawImage(image,0,0);
    }
    paintSheet();
    sheet.addEventListener('contextrestored',paintSheet);
    waterSheets.set(image,sheet);
    return sheet;
  }
  window.makeActors=(c,images)=>{
    const hero=images['cast-hero.png'], hatchling=images['cast-dragon.png'], ice=images['cast-ice.png'];
    const water=waterSheet(images['cast-water.png']);
    const gold=window.makeGoldenBoots?.(hero);
    // [sheet, source rectangle, pivot on sheet]. The face swaps share a joint.
    const ruby=images['ruby-head.png'],mantle=images['star-mantle.png'];
    const parts={
      crowned:[ruby,0,0,887,887,522,739],
      crownedBlink:[ruby,887,0,887,887,1409,739],
      starDress:[mantle,20,40,706,817,414,676],
      cape:[mantle,730,70,1025,750,1663,157],
      hair:[hero,830,30,464,337,1220,168],
      face:[hero,25,20,391,333,255,330],
      blink:[hero,442,23,384,331,665,331],
      dress:[hero,42,388,363,399,230,699],
      sleeve:[hero,96,834,222,306,219,927],
      arm:[hero,516,816,231,338,586,879],
      leg:[hero,930,801,231,241,1044,857],
      knee:[hero,1003,985,122,101,1065,1037],
      shaft:[hero,450,438,164,241,537,645],
      boot:[hero,450,623,271,127,537,645],
    };
    const dragons={
      bubble:{
        laugh:[hatchling,38,3,459,347,220,262],
        breath:[hatchling,528,3,459,347,710,262],
        squeeze:[hatchling,1043,3,459,347,1228,262],
        wing:[hatchling,10,357,522,318,491,500],
        chest:[hatchling,571,373,416,350,778,547],
        tail:[hatchling,1056,350,437,364,1390,412],
        paw:[hatchling,137,760,300,216,219,893],
        pad:[hatchling,634,733,258,265,765,868]
      },
      ice:{
        laugh:[ice,35,1,445,337,248,258],
        breath:[ice,545,1,451,337,760,258],
        squeeze:[ice,1057,1,461,337,1272,258],
        wing:[ice,8,349,499,326,465,503],
        chest:[ice,574,342,383,349,770,515],
        tail:[ice,1066,343,449,347,1421,425],
        paw:[ice,117,739,307,240,213,893],
        pad:[ice,603,697,297,295,716,786]
      },
      water:{
        laugh:[water,3,3,500,337,258,242,waterScale],
        breath:[water,515,3,500,337,770,242,waterScale],
        squeeze:[water,1027,3,500,337,1282,242,waterScale],
        wing:[water,2,344,504,340,458,474,waterScale],
        chest:[water,576,350,385,334,768,513,waterScale],
        tail:[water,1021,343,509,341,1446,402,waterScale],
        paw:[water,102,735,321,211,195,852,waterScale],
        pad:[water,615,691,274,315,742,783,waterScale]
      }
    };
    // Shade far limbs once. Reapplying canvas filters per limb costs a
    // full compositing pass, even if the camera has moved off that ledge.
    const shaded=new Map();
    function attach(name,pivot,sx,sy=sx,angle=0,shade=false) {
      const part=typeof name==='string'?parts[name]:name;
      const [sheet,u,v,a,b,x,y,sample=1]=part;
      c.save();
      c.translate(pivot.x,pivot.y);
      c.rotate(pivot.r+angle);
      c.scale(sx,sy);
      if(name==='knee'){
        c.beginPath();c.ellipse(0,0,44,46,0,0,PI*2);c.clip();
      }
      if(shade){
        if(!shaded.has(part)){
          const tile=document.createElement('canvas');
          tile.width=Math.ceil(a*.35);tile.height=Math.ceil(b*.35);
          const k=tile.getContext('2d');
          k.imageSmoothingQuality='high';
          k.drawImage(sheet,u*sample,v*sample,a*sample,b*sample,0,0,tile.width,tile.height);
          k.globalCompositeOperation='source-atop';
          k.fillStyle='#26104140';k.fillRect(0,0,tile.width,tile.height);
          tile.addEventListener('contextrestored',()=>shaded.delete(part),{once:true});
          shaded.set(part,tile);
        }
        c.drawImage(shaded.get(part),u-x,v-y,a,b);
      }else c.drawImage(sheet,u*sample,v*sample,a*sample,b*sample,u-x,v-y,a,b);
      c.restore();
    }
    function closed(t,times,span=.05) {
      return times.some(start=>Math.abs(t-start)<span);
    }
    const elemental={
      star:{edge:'#a34523',shade:'#f38724',light:'#ffdb45',shine:'#fff6a2'},
      bubble:{edge:'#863063',shade:'#f443ae',light:'#ff92d6',shine:'#ffecfe'},
      ice:{edge:'#4234a4',shade:'#5964ff',light:'#91abff',shine:'#d9fcff'},
      water:{edge:'#045386',shade:'#00a4cd',light:'#23f8e0',shine:'#d4fff7'}
    };
    const tau=2*PI;
    function gradient(x,y,u,v,...stops){
      const g=c.createLinearGradient(x,y,u,v);
      stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
      return g;
    }
    function gleam(x,y,r,color,alpha){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(.36,color+'87');g.addColorStop(1,color+'00');
      c.save();c.globalAlpha*=alpha;c.fillStyle=g;
      c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    function dot(x,y,r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    function outline(color,width){
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function twinkle(x,y,r,color){
      c.save();c.translate(x,y);c.scale(r*.76,r);
      c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.1,-.11,1,0);
      c.quadraticCurveTo(.1,.11,0,1);c.quadraticCurveTo(-.1,.11,-1,0);
      c.quadraticCurveTo(-.1,-.11,0,-1);c.fillStyle=color;c.fill();c.restore();
    }
    // Ten facets catch the light as the setting turns.
    function gem(r,p,rotation){
      c.save();c.rotate(rotation);c.lineJoin='round';
      const x=[],y=[];
      c.beginPath();
      for(let i=0;i<10;i++){
        const a=i*PI/5, length=i%2?.50*r:r;
        x.push(length*sin(a));y.push(-length*cos(a));c.lineTo(x[i],y[i]);
      }
      c.closePath();
      outline('#693548',r*.45);outline(gradient(0,-r,0,r,'#fffacf','#ffc454','#bc6723','#ffe794'),r*.32);
      c.fillStyle=p.light;c.fill();
      for(let i=0;i<10;i++){
        const j=(i+1)%10;
        c.beginPath();c.moveTo(0,0);c.lineTo(x[i],y[i]);c.lineTo(x[j],y[j]);c.closePath();
        c.fillStyle=i%2?p.shade:p.shine;c.fill();
      }
      gleam(0,0,r*.75,p.shine,.93);
      twinkle(0,-.06*r,.42*r,'white');c.restore();
    }
    function wand(grip,type,t,fire){
      const p=elemental[type];
      c.save();c.translate(grip.x,grip.y);c.rotate(grip.r);
      c.lineCap='round';c.lineJoin='round';
      const brass=gradient(0,-2.3,0,2.3,'#fff9bd','#ffdb6a','#ae5721','#ffe58a');
      c.beginPath();c.moveTo(-11,0);c.lineTo(33,0);
      outline('#512633',6.3);outline(brass,4.75);
      c.beginPath();c.moveTo(-8,0);c.lineTo(22,0);
      outline('#763e37',3.35);outline('#dc8152',1.25);
      for(let i=8;i<=21;i+=6){
        c.beginPath();c.moveTo(i,-2);c.lineTo(i+2,2);outline(brass,1.85);
      }
      dot(-11,0,4.1,'#783944');dot(-11,0,3.25,brass);dot(-11,0,1.86,p.shade);
      dot(-11.55,-.63,.86,'white');
      c.translate(42,0);
      gleam(0,0,24+16*fire,p.light,.46+.09*sin(t*5)+fire*.33);
      for(const sign of [-1,1]){
        c.save();c.scale(1,sign);
        c.beginPath();c.moveTo(-20,0);c.bezierCurveTo(-11,0,-16,7,-5,8);
        c.bezierCurveTo(-11,13,-13,5,-9,5);
        outline('#703238',3.94);outline('#f09c34',2.64);outline('#ffed99',1.12);c.restore();
      }
      dot(-15,0,3.4,'#803830');dot(-15,0,2.6,brass);dot(-15,0,1.48,p.light);
      gem(10+fire*1.8,p,.31+.06*sin(4*t));
      twinkle(3.4,-6.4,3.5+2.6*cos(5*t),'#fff');
      for(let i=0;i<4;i++){
        const u=(t*1.24+i*.25)%1;
        const a=2.4*i+t*.93,r=11+u*(10+13*fire);
        twinkle(r*cos(a),r*sin(a),(.15+sin(PI*u))*(2.5+3*fire),i%2?p.shine:'white');
      }
      c.restore();
    }
    function pearl(x,y,r){
      c.save();c.translate(x,y);c.scale(r,r);
      const film=c.createRadialGradient(-.12,-.2,.08,0,0,1);
      film.addColorStop(0,'#eba7ff21');film.addColorStop(.55,'#bd7fe663');
      film.addColorStop(.81,'#ff92ddaa');film.addColorStop(.94,'#ffe1cbed');film.addColorStop(1,'#ffc7ff');
      dot(0,0,1,film);outline('#803a9e',.19);
      outline(gradient(-.55,-.84,.55,.84,'#fff4ff','#ff91d5','#ffc089','#fff2db','#75fffa','#fff1f4'),.14);
      c.beginPath();c.arc(0,0,.81,2.93,4.95);
      outline(gradient(-1,-.5,.1,-1,'#62ebe7','#fbffff','#fff67c'),.14);
      c.beginPath();c.arc(0,0,.78,.33,1.82);
      outline(gradient(0,.7,.74,.43,'#fff8b9','#ff84ac','#acf7ff'),.13);
      c.fillStyle='white';c.beginPath();c.ellipse(-.44,-.57,.25,.116,-.52,0,tau);c.fill();
      dot(.51,.51,.116,'white');dot(.69,.21,.058,'white');c.restore();
    }
    function flake(x,y,r,rot){
      c.save();c.translate(x,y);c.scale(r,r);c.rotate(rot);
      c.beginPath();
      for(let i=0;i<6;i++){
        c.moveTo(0,0);c.lineTo(0,-1);c.moveTo(-.19,-.8);c.lineTo(0,-.61);c.lineTo(.19,-.8);
        c.moveTo(-.26,-.46);c.lineTo(0,-.33);c.lineTo(.26,-.46);
        c.rotate(PI/3);
      }
      outline('#44359e',.255);outline('#849aff',.192);outline('#e5ffff',.108);
      dot(0,0,.24,'#80caff');twinkle(0,0,.38,'white');c.restore();
    }
    function surge(r,t){
      c.save();c.scale(r,r);
      c.beginPath();c.moveTo(-1.72,.63);c.bezierCurveTo(-.84,.68,-.71,-1.07,.25,-.94);
      c.bezierCurveTo(.84,-.94,1.18,-.21,.85,.14);
      c.bezierCurveTo(.94,-.34,.28,-.36,.34,.07);
      c.bezierCurveTo(.42,.51,1.04,.34,1.22,.17);
      c.bezierCurveTo(1,.95,.02,1.26,-1.72,.63);c.closePath();
      c.fillStyle=gradient(.01,-.82,.15,.95,'#edffff','#5affed','#00bfdb','#136cd4','#6fffff');
      outline('#12457c',.22);c.fill();outline('#a0ffed',.08);
      c.beginPath();c.moveTo(-1.12,.67);c.bezierCurveTo(-.31,.65,-.5,-.73,.38,-.75);
      c.bezierCurveTo(.84,-.78,.98,-.18,.86,-.05);
      c.bezierCurveTo(.41,-.68,-.04,-.19,.1,.21);
      c.quadraticCurveTo(-.48,-.07,-1.12,.67);
      c.fillStyle=gradient(.12,-.7,-.59,.57,'#ffffff','#d0fffbc9','#b0fcff13');c.fill();
      c.beginPath();c.moveTo(-.94,.54);c.quadraticCurveTo(.4,.98,.86,.58);
      outline('#97fffa',.085);
      for(let i=0;i<6;i++){
        const u=(t*1.65+i*.1667)%1;
        dot(.79-u*1.86,-.46-.65*sin(u*PI)+.07*sin(23*u),.038+.085*sin(u*PI),'#ecffff');
      }
      c.restore();
    }
    function bolt(x,y,type,angle,t){
      const p=elemental[type]||elemental.star;
      c.save();c.translate(x,y);c.rotate(angle);
      if(cos(angle)<0)c.scale(1,-1);
      c.lineJoin=c.lineCap='round';
      const pulse=sin(t*14);
      // Winding trails recede in the projectile's own frame, including
      // mirrored leftward shots. All sparkle phases use simulation time.
      c.save();c.scale(2.35,.78);gleam(-12,0,25,p.light,.65);c.restore();
      const ribbon=gradient(-65,0,-6,0,p.shade+'00',p.shade+'bb',p.light,p.shine);
      for(let i=0;i<3;i++){
        const h=sin(t*11+i*tau/3);
        c.beginPath();c.moveTo(-72+6*i,0);
        c.bezierCurveTo(-35,12*h,-35,-17*h,-6,-5*h-3);
        c.lineTo(-5,4-3*h);c.bezierCurveTo(-31,-11*h,-43,15*h,-72+6*i,0);
        c.fillStyle=ribbon;c.fill();
      }
      for(let i=0;i<7;i++){
        const u=(i/7+t*2.54)%1, distance=12+u*58;
        const v=sin(2.4*i+u*5)*(7+6*u),r=(1-u)*4+1;
        c.save();c.globalAlpha*=1-u*.86;
        if(type==='bubble'&&i%2===0)pearl(-distance,v,r);
        else if(type==='water')dot(-distance,v,r*.65,i%2?p.shine:p.light);
        else twinkle(-distance,v,r,i%2?p.shine:p.light);
        c.restore();
      }
      gleam(0,0,31+2*pulse,p.light,.86);
      if(type==='bubble'){
        pearl(0,0,14+.55*pulse);twinkle(-10,-10,5+1.9*pulse,'white');
      }else if(type==='ice')flake(0,0,14.6,t*4.1);
      else if(type==='water')surge(14.2+.4*pulse,t);
      else gem(13.5,p,t*4.8);
      c.restore();
    }
    function impact(x,y,type,q,t){
      const p=elemental[type]||elemental.star;
      if(q>=1)return;
      c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
      const k=1-q,d=1-k*k*k,r=8+36*d;
      gleam(0,0,46+d*21,p.light,k*.9);
      gleam(0,0,28+d*10,p.shine,k*k);
      c.save();c.globalAlpha*=k*k;
      c.beginPath();c.arc(0,0,r,0,tau);outline(p.shade,6*k);outline(p.shine,2.7*k);
      for(let i=0;i<9;i++){
        c.rotate(tau/9);
        c.beginPath();c.moveTo(4,-r*.22);c.quadraticCurveTo(0,-r*.72,0,-r*1.33);
        c.quadraticCurveTo(-3,-r*.8,-4,-r*.22);c.fillStyle=p.shine;c.fill();
      }
      c.restore();
      for(let i=0;i<12;i++){
        const a=i*tau/12+.21+sin(i*17)*.12, dist=9+d*(28+15*cos(i*5.79)+18*(i%2));
        const px=dist*cos(a),py=dist*sin(a)+(type==='bubble'?-24:19)*q*q;
        const size=(5+2*cos(i*17.7)+4*sin(PI*q))*(1-q*q);
        c.save();c.translate(px,py);c.globalAlpha*=1-q*q*q;
        if(i%2)twinkle(0,0,size,p.shine);
        else if(type==='bubble')pearl(0,0,size*.89);
        else if(type==='ice')flake(0,0,size*.82,a+t*6);
        else if(type==='water'){
          c.rotate(a);
          c.beginPath();c.moveTo(-1.25*size,0);
          c.bezierCurveTo(.96*size,-1.51*size,1.32*size,1.31*size,-1.25*size,0);
          c.fillStyle=p.light;c.fill();outline(p.shine,size*.16);dot(.13*size,-.16*size,.14*size,'white');
        }else gem(size*.76,p,a+t*5);
        c.restore();
      }
      twinkle(0,0,k*k*32,'white');c.restore();
    }
    // The cape's clasp sits inside the tunic's red shoulder fold. Its hem
    // trails the shoulder on turns and lifts as the relative wind grows.
    function starCape(neck,s) {
      const wind=clamp(Math.abs(s.trailing??s.run)+.28*s.dash);
      const drift=clamp(wind+.46*s.air*(1-s.lift));
      const swing=-.54+.89*drift-.14*s.air*s.lift+.06*sin(4.1*s.t)
        +.055*s.gait*sin(2*s.stride-.9)-.46*s.reverse;
      const clasp=neck.child(-11,-1);
      attach('cape',clasp,.085,.085,swing-neck.r);
    }
    function scarf(neck,s,flow) {
      // The ribbon follows a short chain. Heading oscillations travel
      // from the neck toward the embroidered tips with a phase delay.
      const parts=36,step=550/parts,sy=.181;
      const width=(98+29*flow+8*s.dash)*(1-.49*sin(s.reverse*PI));
      let link=neck.child(18*s.reverse-9,0);
      for(let i=0;i<parts;i++) {
        const natural=-.57+.51*flow-.36*s.lift*s.air+.23*sin(7.39*s.t-.20*i)+.16*s.crouch+.09*s.dash
          +.055*s.gait*sin(2*s.stride-.22*i);
        // Reversal starts at the knot. The embroidered tips retain their
        // old world heading, following only as the turn pulse dissipates.
        const drag=clamp(s.reverse+.43*(i/parts-.5)*sin(s.reverse*PI));
        const a=mix(natural,-PI-natural,drag);
        link=link.child(0,0,a-link.r);
        const u=1284-step*(i+1);
        c.save();
        c.translate(link.x,link.y);
        c.rotate(link.r);
        c.drawImage(hero,u-5,474,step+10,208,-width*(step+5)/550,-15.9,width*(step+10)/550,208*sy);
        c.restore();
        link=link.child(-width/parts,0);
      }
    }
    // Height under the ankle, measured around the heel and the curved toe.
    function sole(r) {
      const c=cos(r),s=sin(r);
      return max(9.8*c+8.5*s,9.58*c-5.17*s,9.35*c-6.6*s,9*c+16.17*s,7.75*c+18.59*s);
    }
    // A curved runner underneath each painted boot. Solve its contact from
    // the same local coordinates used to draw the steel, even on the ramp.
    function runnerDepth(r){
      const c=cos(r),s=sin(r);
      return max(19*c-10*s,19*c+15*s,17*c+21*s,12*c+25*s);
    }
    const runner=new Path2D('M-13 12Q-10 15 -4 15H14 Q21 15 24 8 Q26 11 24 14 L26 13 Q23 19 15 19 H-10 Z');
    const posts=new Path2D('M-8 8H-1L-3 15 H-8L-6 12Z M8 8H16L14 12 17 15H10Z');
    const heelFin=new Path2D('M-6 10 Q-17 5 -17 -3 L-9 3 -10 -1 -4 5Z');
    function skateBlade(boot,t,side){
      c.save();c.translate(boot.x,boot.y);c.rotate(boot.r);
      c.lineJoin='round';c.lineCap='round';
      const pulse=.5+.5*cos(t*7+side),near=side===1;
      gleam(6,14,28,'#58faff',near?.58:.37);
      const enamel=gradient(-14,-3,-3,9,'#eeffff','#77fcff','#5184ec','#f4fcff');
      c.fillStyle=enamel;c.strokeStyle='#264989';c.lineWidth=1.55;c.stroke(heelFin);c.fill(heelFin);
      c.fillStyle=gradient(-7,8,-6,16,'#57a7fc','#f8feff','#72dfff','#446cc7');
      c.lineWidth=2.1;c.stroke(posts);c.fill(posts);
      c.beginPath();c.moveTo(-7,8);c.lineTo(14,8);outline('#23539d',3.2);outline('#a0faff',1.4);
      c.lineWidth=2.6;c.strokeStyle=near?'#163e85':'#213065';c.stroke(runner);
      c.fillStyle=gradient(0,13,0,19,'#4784ea','#67f8ff','#fff','#7ebeff');c.fill(runner);
      c.beginPath();c.moveTo(-9,17.3);c.lineTo(14,17.3);c.quadraticCurveTo(20,17.3,23,13.1);
      outline(near?'white':'#dbffff',1.48);
      twinkle(22,13,2.4+3.7*pulse,'#fff');twinkle(-12,3,4.6-2*pulse,'#d1ffff');
      c.restore();
    }
    // Normalized time, ankle x, y, boot angle and their first derivatives.
    // The heel folds up behind the hip, passes below it, then reaches forward
    // before sweeping back at ground speed for the next footfall.
    const recovery=[
      [.23,-29.13,-19.38,.90,-103,-48,8.9],
      [.32,-37,-35,1.36,-30,-160,1.6],
      [.445,-30,-48,1.37,96,-12,-1.3],
      [.56,-16,-43,1.12,135,83,-3.2],
      [.685,3,-34,.61,168,53,-4.5],
      [.81,24,-27,.06,124,64,-3.8],
      [.90,30,-20,-.16,-2,95,-.2],
      [.96,25,-13.8,-.16,-155,95,.5],
      [1,16.52,-10.1,-.10,-250,38,2]
    ];
    function strideFoot(p){
      if(p<.23){
        // Contact stays fixed as the foot rolls from heel through toe.
        const r=-.1*max(0,1-p/.06)**2+.9*clamp((p-.098)/.132)**1.32;
        const pivot=r<0?-5.17:16.17;
        return [17.5-260*p+pivot*(1-cos(r))+9*sin(r),-sole(r),r];
      }
      let j=1;while(p>recovery[j][0])j++;
      const a=recovery[j-1],b=recovery[j],d=b[0]-a[0],u=(p-a[0])/d,v=1-u;
      const value=i=>a[i]*v*v*(1+2*u)+b[i]*u*u*(1+2*v)
        +d*u*v*(v*a[i+3]-u*b[i+3]);
      const r=value(3);
      return [value(1),min(value(2),-sole(r)),r];
    }
    function leg(hips,side,s) {
      const near=side===1;
      const phase=(s.stride/(2*PI)+(near?0:.5))%1;
      const [x,y,pitch]=strideFoot(phase);
      const shift=mix(-side*5,-side*1.6,s.gait);
      const apex=1-s.lift*s.lift;
      const x0=-side*(s.skating?17:14)+s.skid*(near?-6:12)+7*s.hurt;
      // Bank over the front skate, pushing off once per two strides.
      const skate=s.skating?(near?21+3*s.push:-31-9*s.push):(near?20+2*s.push:-26-6*s.push);
      const origin=hips.child(shift,0);
      const plant=x0+(x-x0)*s.gait+(skate-x0)*s.glide;
      const pitchOnIce=s.skating?(near?0:.23+.22*s.push):(near?-.045:.39+.21*s.push);
      const rest=(near?.07:-.21)*s.skid+s.glide*pitchOnIce+s.footSlope;
      const toe=mix(mix(mix(rest,pitch,s.gait),near?1.02+.33*apex-.23*s.lift:-.08-.24*apex+.14*s.lift,s.air),near?-.57:-.81,s.brace);
      const dx=mix(mix(plant-origin.x,near?-28-13*apex:21+16*apex,s.air),near?26:22,s.brace);
      const trailing=near?0:s.glide*(s.skating?10:6)*(.5+.5*s.push)**2;
      const swing=s.gait*(near?1-clamp(1.6*s.glide):1);
      const floor=s.y+plant*Math.tan(s.footSlope);
      const depth=s.skating?runnerDepth:sole;
      const dy=mix(mix(floor-depth(toe-s.footSlope)/cos(s.footSlope)+swing*(y+sole(pitch))-origin.y-trailing,near?18+12*s.lift:24-12*s.lift-8*apex,s.air),near?7:34,s.brace);
      const length=22.75;
      const alpha=acos(clamp(hypot(dx,dy)/(2*length)));
      const thigh=origin.child(0,0,atan2(-dx,dy)-alpha);
      const shin=thigh.child(0,length,alpha*2);
      const ankle=shin.child(0,length);
      const boot=ankle.child(0,0,toe-shin.r);
      attach('leg',thigh,.108,.117,.092,!near);
      attach('knee',shin,.101,.104,.087,!near);
      const gilded=s.boots&&gold;
      if(gilded)gleam(ankle.x,ankle.y-4,23,'#ffbb25',.39+.11*sin(s.t*5+side));
      attach(gilded?gold.shaft:'shaft',ankle,.11,.112,0,!near);
      attach(gilded?gold.foot:'boot',boot,.11,.114,0,!near);
      if(s.skating)skateBlade(boot,s.t,side);
      if(gilded){
        const cuff=ankle.child(-4.73,-13),toe=boot.child(13.3,2);
        twinkle(cuff.x,cuff.y,2.6+2.3*sin(6*s.t+side),'#fffad3');
        twinkle(toe.x,toe.y,1.9+1.8*cos(8*s.t+side),'#fff');
      }
    }
    function arm(spine,side,s,tipOnly=false) {
      const near=side===1;
      const swing=cos(s.stride-.75*PI)*side;
      const stretch=near?1.91-.39*s.lift:-1.81-.41*s.lift;
      const reachOut=s.skating?(near?-1.02-.17*s.push:1.71+.19*s.push):(near?-.83-.13*s.push:1.53+.18*s.push);
      const coast=mix(side*.27+side*.07*sin(6*s.t),reachOut,s.glide);
      let angle=mix(mix(coast,.20-1.02*swing,s.gait),stretch,s.air)+.55*s.crouch;
      angle=mix(angle,near?1.32:-1.25,s.skid);
      angle=mix(angle,near?1.75:.88,s.dash);
      angle=mix(angle,side*1.56,s.float);
      angle=mix(angle,near?.51:-1.74,s.cast);
      angle=mix(angle,side*1.27,s.hurt);
      angle=mix(angle,near?.88:-1.26,s.brace);
      // Extend the near arm on the firing frame, then follow through with
      // a little lift at the wrist before settling back into the run.
      const fire=near?clamp(s.wand):0, release=clamp(fire/.73);
      const reach=release*release*(3-2*release);
      const recoil=fire*sin(PI*(1-fire)*2);
      const upperAngle=mix(angle,side*(1.93+.10*sin(15*s.t)),s.cheer);
      const upper=spine.child(-side*10,-33,mix(upperAngle,-1.27+.24*recoil,reach)-spine.r);
      const elbowFlex=mix(-.43,-1.26-.18*swing-.09*side*sin(s.stride),s.gait);
      const bend=mix(elbowFlex,near?-.33:-.26,s.air)*(1-.81*s.cast);
      const elbow=upper.child(0,19,mix(mix(bend,side*.15,s.cheer),-.54-.34*recoil,reach));
      let grip;
      if(near){
        const carry=-.31+.065*sin(4.62*s.t)+.27*s.gait*sin(s.stride-.31)+s.glide*(.19-.11*s.push)
          +mix(.89*s.skid+.93*s.dash,2.55+.38*s.dash,s.air);
        const direction=mix(carry,s.aim-.36*recoil-s.bank,reach);
        // Center of the curled fingers on the painted gauntlet.
        grip=elbow.child(.34,23.31,direction-elbow.r);
        if(tipOnly)return grip.child(42,0);
      }
      attach('sleeve',upper,.095,.111,-.29,!near);
      if(near)wand(grip,s.friend?s.type:'star',s.t,fire);
      attach('arm',elbow,.102,.102,.405,!near);
    }
    // The body follows most of the ramp's pitch. The boots take the last
    // few degrees independently so the forward skate stays on the ice.
    const leanRatio=.72;
    function girl(s,tipOnly=false) {
      s.brace=s.brace||0;
      s.skating=!!s.skating&&s.type==='ice';
      const slope=(s.slope||0)*(s.face||1);
      s.bank=slope*leanRatio;s.footSlope=slope-s.bank;
      const {t,run,air,crouch,cheer,lift}=s;
      const flow=clamp(run+air+s.dash+s.skid);
      const drive=run*(1-s.skid)*(1-air);
      const slip=clamp(s.slip*1.18),glide=s.glide=drive*slip*slip*(3-2*slip),gait=s.gait=drive-glide;
      const push=s.push=sin(.5*s.stride);
      const step=2*s.stride-.40*PI;
      const height=mix(51-1.6*sin(4.62*t)-(12.5+1.9*push)*glide,50-4.45*cos(step),gait)+(s.skating?7.5:0);
      const hips=new Bone(s.x-9*crouch-7*s.skid-6*s.hurt-10*s.brace-3.2*glide,s.y-height+min(17,14*crouch+10*s.skid+4*s.dash+6*s.hurt)-cheer*2);
      const spine=hips.child(0,0,.035+.208*gait+(.4+.045*push)*glide+.034*gait*cos(step-.55)+.52*crouch+.125*air-.12*cheer+.14*s.lean-.39*s.skid-.22*s.hurt+.25*s.dash);
      spine.r=mix(spine.r,-.18,s.brace);
      if(tipOnly)return arm(spine,1,s,true);
      const neck=spine.child(0,-42);
      const heads=images['expressions.png'];
      // She looks down the path. Only glance up at a companion in front of her.
      const nearby=(s.pipX-s.x)*s.face;
      const glance=nearby>0&&s.pipY<s.y-87?
        clamp((nearby-30)/55)*clamp((185-nearby)/55)*(1-flow)*clamp((sin(t*1.5)-.48)*2):0;
      const look=heads ? .12-.18*glance-.10*lift*air+.09*max(0,-lift)*air+.16*s.aim*s.wand:
        -.19*(1-flow)-.22*lift*air-.32*s.gaze;
      const head=neck.child(3,1,-.72*spine.r-.093*glide+look+.032*sin(5.55*t)+.09*crouch+.12*s.hurt-.24*s.bank);
      const hair=head.child(-19,-42,.05+.14*sin(7.39*t)-.086*gait*sin(step-.45)+.42*lift*air+.17*crouch+1.56*s.reverse+.15*s.skid);
      const hitAge=t-(s.bumpAt??-Infinity);
      const startled=hitAge>=0&&hitAge<.36;
      const blink=s.hurt>.44||(startled&&hitAge<.09)||closed(t%6.97,[.54,2.37,3.55,5.16,6.59],.055);
      attach('hair',hair,(.187+.015*flow)*(1-.30*s.reverse),.179);
      const caped=mantle&&(s.regalia&1);
      if(caped)starCape(neck,s);
      else scarf(neck,s,flow);
      leg(hips,-1,s); arm(spine,-1,s);
      leg(hips,1,s);
      if(caped)attach('starDress',spine,.089,.084);
      if(ruby&&(s.regalia&2)){
        attach(blink?'crownedBlink':'crowned',head,.095);
      }else if(heads){
        c.save();c.translate(head.x,head.y);c.rotate(head.r);c.scale(.173,.173);
        // A short gasp on impact and a grin on victory. The rest of
        // the time keep the relaxed, closed-mouth expression.
        const expression=startled?3:cheer>.5?1:0;
        c.drawImage(heads,Math.round(expression*heads.width/4),0,443,443,-262,-388,443,443);
        if(blink){
          c.beginPath();c.ellipse(84,-166,65,40,-.1,0,2*PI);c.clip();
          c.drawImage(heads,277,611,130,100,280-262,168-388,130,100);
        }
        c.restore();
      }else attach(blink?'blink':'face',head,.204);
      if(caped){
        // The neck goes inside the collar. Only the near fold overlaps it.
        c.save();c.translate(spine.x,spine.y);c.rotate(spine.r);
        c.scale(.089,.084);c.translate(-414,-676);
        c.beginPath();c.moveTo(252,104);
        c.bezierCurveTo(277,140,387,142,492,211);
        c.lineTo(537,158);c.lineTo(565,268);c.lineTo(226,277);c.closePath();c.clip();
        c.drawImage(mantle,220,98,350,185,220,98,350,185);c.restore();
      }else attach('dress',spine,.174,.17);
      arm(spine,1,s);
        return {head,neck};
    }
    function wing(body,near,s,size,d) {
      const u=sin(s.flap-(near?0:.16));
      const extension=.17+(s.type==='ice'?.68:s.type==='water'?.72:.78)*u+.075*s.puff+.09*s.chat-.45*s.huddle;
      const shoulder=body.child((near?-23:25)*size,-15*size,-body.r+(near?extension:-extension));
      const wrist=shoulder.child(near?-9:7,0,(near?1:-1)*.155*sin(s.flap-1.1));
      const width=(near?.232:-.164+.092*s.blow)*(1-.32*s.huddle);
      attach(d.wing,wrist,width*(.94+.08*cos(s.flap)),(.84+.13*u+.09*cos(s.flap))*(near?.229:.195));
    }
    // Eye positions differ within the three paintings. Frame each partner
    // on the same upward sightline as Lucky, allowing room for a wingbeat.
    const dialogueFrame={
      bubble:{x:789,y:198,size:2.75},
      ice:{x:780,y:189,size:2.51},
      water:{x:785,y:192,size:2.75}
    };
    function dragon(s) {
      const {t,puff,flap,joy,chat,mouth,type}=s;
      const blow=chat>.06?0:s.blow;
      const d=dragons[type], sea=type==='water', snow=type==='ice';
      const swim=sea?.18*sin(4.38*t):0;
      const body=new Bone(0,0,-.14+.08*sin(t*5.54)+.12*blow-.14*joy+swim-.11*chat);
      const size=1+.27*puff+.026*sin(t*6.47);
      const head=body.child(9,-25-3*puff-chat*4,-body.r+.077+.072*sin(5.54*t)-.16*joy+chat*(.26+.11*sin(10.75*t))+.07*mouth);
      if(s.conversation)head.r+=.25-.15*chat;
      head.r+=.31*s.huddle;head.y+=5*s.huddle;
      const sx=(sea?.251:.259)+.017*puff,sy=.257+.008*puff;
      const lipX=(sea?187:snow?192:215)*sx,lipY=(sea?-38:snow?-44:-51)*sy;
      // Counter-rotate the neck as the chest inflates, keeping the breath
      // aligned to the shared gameplay anchor (+35, -18) in world pixels.
      head.r=mix(head.r,.16,blow);
      head.x=mix(head.x,62-cos(head.r)*lipX+sin(head.r)*lipY,blow);
      head.y=mix(head.y,-32-sin(head.r)*lipX-cos(head.r)*lipY,blow);
      const tail=body.child(-22*size,12*size,.27*sin(6.47*t)+.15*chat);
      const end=tail.child(-4,6,.18*sin(6.47*t-1)+swim+(snow?-.15:sea?.21:0));
      wing(body,false,s,size,d);
      attach(d.tail,end,sea?.237:.222,sea?.219:.203);
      attach(d.chest,body,(sea?.235:.243)*size,.263*(1+.23*puff));
      wing(body,true,s,size,d);
      const rear=body.child(34*size,22*size,.18*sin(flap+.5));
      const sole=body.child(-6*size,23*size,.19*sin(flap+.7)+.13);
      if(type==='bubble'){
        attach(d.pad,rear.child(1,3,-.16),.138,.143);
        attach(d.pad,sole.child(0,4,.26*sin(6.47*t)),.163,.162);
      } else {
        attach(d.pad,rear.child(-7,-9,.12),.143,.143,0,true);
        attach(d.pad,sole.child(-5,-7,-.27+.19*sin(6.47*t)),.166,.166);
      }
      const reach=clamp(.42*joy+chat*(.49+.25*cos(t*8)));
      const l=body.child(-13*size-6*reach,-6*size-3*reach,.23*sin(flap)-.56*reach);
      const r=body.child(37*size+5*reach,-4*size+6*chat,-.22*sin(flap)+.18*reach);
      // The far paw can reach up behind the cheek without hiding a syllable.
      attach(d.paw,r.child(2,3,-.22),-.118,.127);
      const blink=closed(t%6.91,[.23,.91,2.34,3.55,5.96,6.48],.059);
      const speaking=s.conversation?mouth<.39:chat>.06&&mouth>0&&mouth<.43;
      const expression=blow>.05?d.breath:blink?d.squeeze:speaking||s.huddle>.06?d.breath:d.laugh;
      attach(expression,head,sx,sy*(1+.028*mouth));
      attach(d.paw,l.child(0,2,.19),.138,.144);
    }
    const idle={run:0,stride:0,slip:0,air:0,lift:0,crouch:0,cheer:0,skid:0,lean:0,hurt:0,
      gaze:0,dash:0,float:0,cast:0,wand:0,aim:0,puff:0,blow:0,joy:0,chat:0,mouth:1,huddle:0,t:0,flap:0,type:'bubble'};
    return {
      bolt,impact,
      wandTip(s){
        const tip=girl({...idle,...s,x:0,y:0},true);
        const tilt=(s.slope||0)*leanRatio,x=tip.x*(s.face||1)*.783,y=tip.y*.783;
        return {x:s.x+x*cos(tilt)-y*sin(tilt),y:s.y+x*sin(tilt)+y*cos(tilt)};
      },
      hero(s){
        c.save();c.translate(s.x,s.y);c.rotate((s.slope||0)*leanRatio);c.scale((s.face||1)*.783,.783);
        c.imageSmoothingQuality='high';
        // At rest the measured airspeed is zero. Only negative airspeed
        // pushes the trailing silk forward, and inertia lingers after a turn.
        const wind=clamp(-(s.trailing??0));
        const turn=clamp((s.turn||0)*max(s.run||0,s.skid||0,s.air||0));
        const reverse=s.trailing==null?s.turn||0:max(wind,.74*turn+.26*wind);
        const pose=girl({...idle,...s,x:0,y:0,reverse});
        c.restore();
        return pose;
      },
      talkingDragon(type,t,chat,mouth,offsetY=0){
        const {x,y,size}=dialogueFrame[type];
        c.save();
        c.translate(x-26*chat,y+offsetY+sin(t*3.6)*8-5*chat);
        c.scale(size,size);
        this.dragon({dx:0,dy:0,type,t,dface:-1,conversation:true,
          chat,flap:t*8,joy:.39+.3*chat,blow:0,puff:.16*mouth,mouth});
        c.restore();
      },
      dragon(s){
        c.save();c.translate(s.dx,s.dy);c.scale((s.dface||1)*.56,.56);
        c.imageSmoothingQuality='high';
        dragon({...idle,...s});
        c.restore();
      },
      portrait(type,x,y,r){
        c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();
        c.translate(x,y);c.scale(r,r);
        c.imageSmoothingQuality='high';
        const shades={ice:['#bfc5ff','#3f56bb'],water:['#97ffee','#087499'],bubble:['#ffd5d9','#bc338f']};
        const bg=c.createLinearGradient(0,-1,0,1);
        shades[type].forEach((col,i)=>bg.addColorStop(i,col));
        c.fillStyle=bg;c.fillRect(-1,-1,2,2);
        const d=dragons[type];
        attach(d.chest,new Bone(0,1.24),.0048);
        attach(d.laugh,new Bone(type==='bubble'?-.33:-.20,.43),.0054);
        c.restore();
      }
    };
  };
})();
/* Built-in Imagegen prompts, transparent output.
cast-dragon.png
Use case: precise-object-edit. Source: the pink dragon in the top right only of the provided reference. Edit this original painted design into a professional 2D animation SPRITE ATLAS of separated, isolated parts with genuinely transparent background. Strictly match the exact luminous fantasy children's storybook painting style, delicately detailed layered petal scales, peach-pink fluffy plumage, warm golden rim light, pink-purple shaded shadows, enormous glossy expressive dark violet eyes, tiny pearly highlights, beautiful atmospheric painterly brushwork. Top painting only, discard the lower pixel sprites and other dragons. Absolutely no flat vector art, no pixel art, no black outlines.
Arrange the sheet in three equally spaced columns and three rows. All pieces must be separated with ample transparent margins. No labels, no grid, no big surrounding glow, no shadows on backdrop. 
TOP ROW: Three large portraits of the exact same pink bubble hatchling head only, no neck or body. All faces identical 3/4 profile looking to screen RIGHT, near horizontal, both curled golden ram horns and beautiful feathery ears, cheeks, gleaming eyes. First head joyfully smiling, open adorable mouth and two little fangs. Second head cheeks puffed, tiny pursed lips about to blow a bubble, NO BUBBLE. Third head same as first smile but eyes closed happy crescent lashes. Same size and angle.
MIDDLE ROW: left one detached large opalescent, rainbow marbled soap membrane bat wing like in reference with scalloped lower edges, curved arch, attachment at RIGHT, extending horizontally toward the left. Middle one round plump pink dragon belly torso only, creamy scalloped belly facing slightly to screen right, NO HEAD, NO LIMBS OR TAIL. Right one isolated detailed curved curled tail with a spiral tip and soft scales, wider root on right, curling left and down.
BOTTOM ROW: left one isolated tiny chubby pink front paw with short arm and round golden claw nubs; middle one isolated round hind foot showing the adorable pink heart pad on the sole like reference; right one isolated short folded rainbow wing. Nothing else. Output transparent PNG.

cast-hero.png
Use case: precise-object-edit. Source: the small brown-haired adventurer running in this supplied storybook painting. Edit her design into a polished professional 2D character animation rig SPRITE ATLAS on genuine transparency. Capture this exact beautifully lit fantasy storybook character, detailed delicate painterly brush texture, ornate gold embroidery on teal clothing, leather details and golden trim, warm radiant highlights catching every curl, deep cool shadows with purple reflected light, lustrous expressive brown eyes and rosy cheeks, high dark chocolate brown ponytail held by a gold and teal tie. Keep the young girl playful and cute. No flat vector art, no pixel art or thick outlines.
Lay the sheet out as a clear three-by-three GRID OF NINE DISTINCT ISOLATED CUTOUTS, each centered in its own space, ample transparent margin all around. There is no connected character. No scenery, no labels, no grid lines, no shadows on background. Use equal spacing in the three rows and equal spacing for the three columns. 
TOP ROW: First a large isolated head only, facing screen RIGHT in side profile like the reference, joyfully smiling with glistening lively brown eye, tousled bangs, high ponytail tie at back but ponytail hair itself detached. Second a duplicate identical head in exactly same pose, but with joyful closed eye for blinking. Third the isolated voluminous dark brown high ponytail itself, flying horizontally left, hair tie at RIGHT side, loose curls and golden highlights as in reference.
MIDDLE ROW: First the separate girl's torso costume, short teal flared tunic with gold embroidery and leather belt with little satchel, short wrapped golden yellow neck scarf at top, no arms, no head or legs. Second one isolated dark brown leather boot with gold buckles facing RIGHT, standing upright heel down and toe right as viewed from the side. Third a long fluttering golden yellow scarf ribbon flying to the left with gold embroidery, moving folds. 
BOTTOM ROW: First one isolated teal short sleeve with golden trim over upper arm pointing down, second one isolated brown leather gauntlet covering a forearm and clenched tiny fist facing down toward bottom, third one slim leg segment from tunic hem to knee, knee down, upright with no boot. All clothing and parts gracefully rounded at pivot points for rigging. Every object fully isolated by transparency, no extra parts. Output transparent PNG.

cast-water.png
Use case: precise-object-edit. Source character reference is the center painted dragon at the TOP of the first image. The second image is the existing pink game sprite sheet, an edit target as a LAYOUT reference only. Replace ALL pink dragon parts in the second image with the corresponding water dragon parts, based closely on that center top character in image one. A fully TRANSPARENT professional animation sprite atlas, landscape 3:2, nine independent pieces on an evenly spaced 3x3 grid, no touching, NO labels or lines, no scenery, no outside glows. Strictly match the original atmospheric, luminous fantasy storybook STYLE, incredible beauty, brushwork, opulent detailing, gloss and bold silhouette of the original painted design, soft violet shadow and golden moonlit rim light.
Character: beautiful slender turquoise WATER HATCHLING with golden eyes, swept-back striped golden horns, aqua fin ears, glossy blue-green scales, cream belly, delicate golden claws and wavy golden fin edges. Do not use any features of the pink dragon. No flat or vector or pixel art. Keep all parts complete with generous transparent gap on EVERY side for rigging.
TOP ROW: three isolated identical head portraits only, no neck, no body, all three facing right with a near-horizontal gaze, same side 3/4 profile and scale. First head joyfully smiling, open adorable mouth and two little fangs. Second head shooting breath, cheeks puffed, mouth opened in a little round O, NO visible breath or FX, no particles. Third head same as first but eyes closed happy crescent lashes.
MIDDLE ROW: left one detached large graceful scalloped dragon wing with long silken opalescent turquoise, mint, and lavender membranes and pale golden trim, its narrow attachment at RIGHT and extending toward the left. Middle one plump oval upper torso and belly only with central chest facing slightly to screen right, NO HEAD, NO LIMBS OR TAIL. Right one detached elegant long slender blue scaled dragon tail shaped like a flowing curve with a spectacular broad iridescent turquoise and pale gold fish fin plume attached on its left tip, its thicker attachment end at top RIGHT curling down towards left.
BOTTOM ROW: left one isolated chubby front arm with tiny paw pointing to the right, middle one isolated hind leg with foot and tiny claws from the side, toes facing toward the right. Right one folded wing. Genuinely transparent cutouts PNG.
*/
