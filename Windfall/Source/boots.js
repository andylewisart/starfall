// The pickup and both ankle joints use the same painted leather, gilded once.
(() => {
  const {cos, sin, PI} = Math;
  let gold;

  function flare(c,x,y,r) {
    c.save();c.translate(x,y);c.scale(r*.76,r);
    c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.1,-.11,1,0);
    c.quadraticCurveTo(.1,.11,0,1);c.quadraticCurveTo(-.1,.11,-1,0);
    c.quadraticCurveTo(-.1,-.11,0,-1);
    c.fillStyle='#fffdd8';c.fill();c.restore();
  }
  function light(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#ffb51c00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function gild(hero) {
    const sheet=document.createElement('canvas');
    sheet.width=336;sheet.height=312;
    const c=sheet.getContext('2d');
    // Leave room to the left of the cuff for its swept feathers.
    c.translate(64,0);
    const paint=()=>c.drawImage(hero,450,438,271,312,0,0,271,312);
    paint();
    // Preserve the original brushwork and contour, even on local files
    // where reading pixels from a canvas isn't available.
    c.save();
    c.globalCompositeOperation='color-dodge';
    const metal=c.createLinearGradient(9,0,238,-8);
    for(const [f,col] of [[0,'#866532'],[.17,'#a8a52a'],[.29,'#8b8424'],
      [.49,'#b9b13b'],[.66,'#86761a'],[.87,'#bfa645'],[1,'#977434']])metal.addColorStop(f,col);
    c.fillStyle=metal;c.fillRect(0,0,271,312);
    c.globalCompositeOperation='screen';
    light(c,108,56,69,'#ffdf7780');
    light(c,205,224,56,'#fff2a680');
    c.globalCompositeOperation='multiply';
    c.fillStyle='#925275';c.fill(new Path2D('M0 254Q76 267 122 264Q182 285 274 245V312H0Z'));
    c.globalCompositeOperation='destination-in';paint();c.restore();

    // Layer three enamel feathers underneath the star clasp.
    c.lineJoin='round';c.lineCap='round';
    function shape(d,paint,outline,width){
      const p=new Path2D(d);
      c.fillStyle=paint;c.fill(p);
      if(width){c.strokeStyle=outline;c.lineWidth=width;c.stroke(p)}
    }
    for(let i=2;i>=0;i--){
      c.save();c.translate(47,89);c.rotate(-.36*i);c.scale(.93-.12*i,.90-.07*i);
      const enamel=c.createLinearGradient(0,-85,0,9);
      enamel.addColorStop(0,'#fff5b4');enamel.addColorStop(.45,'#ffdf56');
      enamel.addColorStop(.81,'#ea8424');enamel.addColorStop(1,'#a34a24');
      const feather='M7 5C-48 11 -87 -25 -97 -88C-75 -50 -13 -57 7 5Z';
      shape(feather,enamel,'#753425',8);
      shape(feather,enamel,'#ffe690',3.5);
      shape('M-77 -59Q-57 -28 -10 -8Q-41 -34 -77 -59','#fffcd7');
      c.restore();
    }
    function clasp(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);
      shape('M0 -40L10 -16 33 0 10 16 0 40 -10 16 -33 0 -10 -16Z','#ffcc43','#6c3021',5);
      shape('M0 -37L10 -15 30 0H0V37L-10 15 -30 0H0Z','#fff7aa');
      shape('M0 -22L16 0 0 22 -16 0Z','#068aaa','#582d30',4);
      shape('M0 -19L-3 3 -13 0Z','#c1fff9');
      shape('M-3 3L13 0 0 19Z','#1bd3d1');
      flare(c,-4,-6,8);c.restore();
    }
    clasp(44,91,1);clasp(97,137,.59);
    return sheet;
  }

  // Prefilter the embroidery and specular flecks to avoid shimmer when the
  // whole shoe is barely twenty pixels wide or reduced for the HUD.
  function halfSize(source){
    const tile=document.createElement('canvas');
    tile.width=source.width/2;tile.height=source.height/2;
    tile.getContext('2d').drawImage(source,0,0,tile.width,tile.height);
    return tile;
  }
  window.makeGoldenBoots=hero=>{
    if(!gold||gold.hero!==hero){
      const sheet=gild(hero),half=halfSize(sheet),small=halfSize(half);
      // Both sprite pivots coincide with (537,645) on the original atlas.
      gold={hero,sheet,half,small,shaft:[small,0,0,228,241,151,207,.25],foot:[small,64,185,271,127,151,207,.25]};
    }
    return gold;
  };
  window.drawGoldenBoots=(c,x,y,t,scale=1)=>{
    if(!gold)return;
    c.save();c.translate(x,y);c.scale(scale,scale);
    c.imageSmoothingQuality='high';
    light(c,0,1,62+3*sin(4*t),'#ffc347b0');
    light(c,1,-6,45,'#fff3a9b0');
    for(const front of [false,true]){
      c.save();
      c.translate(front?-11:17,front?7:-8);c.rotate(front?-.105:.14);
      const k=front?.235:.206;
      c.scale(k,k);
      c.drawImage(scale<.8?gold.small:scale<2.5?gold.half:gold.sheet,-182,-156,336,312);
      c.restore();
    }
    for(let i=0;i<7;i++){
      const a=i*2.4+t*.42,r=41+5*sin(i+t*2);
      const u=r*cos(a),v=.91*r*sin(a);
      const k=(.5+.5*sin(t*4+i*2.1))**3;
      light(c,u,v,11*k+.1,'#ffd96b9f');
      flare(c,u,v,.8+6.7*k);
    }
    flare(c,-16,-24,4+3*cos(5*t));
    flare(c,10,24,4+3*sin(4*t));c.restore();
  };
})();
