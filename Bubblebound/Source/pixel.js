// Bubblebound — the crystal grotto. Fixed 640 × 360 raster, with 12 distinct
// cels per character. Each pose is registered at the hips or belly so
// changes in arm span and wing silhouette never shift a face.
(() => {
  'use strict';
  const W=640,H=360;
  const {abs,cos,sin,PI,floor,round:R,min,max}=Math, tau=PI*2;
  const clamp=u=>max(0,min(u,1)), wrap=(u,n)=>((u%n)+n)%n;
  const cave=new Image(), girl=new Image(), puff=new Image();
  let loading;
  window.loadPixel = () => {
    if(!loading) {
      cave.src=window.assets?.['pixel-cavern.png']||'pixel-cavern.png';
      girl.src=window.assets?.['pixel-hero.png']||'pixel-hero.png';
      puff.src=window.assets?.['pixel-dragon.png']||'pixel-dragon.png';
      loading=Promise.all([cave.decode(),girl.decode(),puff.decode()]);
    }
    return loading;
  };
  function surface(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;return c;
  }
  // The source ledges have a slightly shallower gap. Register the flat
  // walkways first, then fit the intervening water and distant waterfall rows.
  const srcX=[0,595,1147,1672],dstX=[0,215,444,640];
  const srcY=[0,300,504,604,941],dstY=[0,124,215,268,360];
  function project(a,b,x){
    let i=1;
    while(i<a.length-1&&a[i]<x)i++;
    return R(b[i-1]+(x-a[i-1])*(b[i]-b[i-1])/(a[i]-a[i-1]));
  }
  const px=x=>project(srcX,dstX,x),py=y=>project(srcY,dstY,y);
  function backdrop(){
    const b=surface(W,H),ctx=b.getContext('2d');
    ctx.imageSmoothingQuality='high';
    for(let j=1;j<srcY.length;j++)for(let i=1;i<srcX.length;i++){
      ctx.drawImage(cave,srcX[i-1],srcY[j-1],srcX[i]-srcX[i-1],srcY[j]-srcY[j-1],
        dstX[i-1],dstY[j-1],dstX[i]-dstX[i-1],dstY[j]-dstY[j-1]);
    }
    return b;
  }
  // Source rect, anchor X and Y, target width. The scarf, pony and curled
  // tail are on the free side of their anchors, with independent secondary motion.
  const heroine=[
    [35,47,317,272,231,316,94], [408,45,267,282,577,324,79],
    [753,45,293,277,940,319,88],[1114,45,267,282,1283,324,79],
    [34,403,271,282,227,682,79],[398,426,283,258,557,681,82],
    [746,398,296,270,914,665,87],[1098,379,329,236,1296,612,98],
    [34,749,296,289,226,1035,86],[393,786,280,252,560,1035,82],
    [750,752,270,291,935,1040,78],[1107,749,291,294,1308,1040,84]
  ];
  const dragon=[
    [26,13,327,291,224,181,92],[398,22,339,276,608,183,96],
    [803,31,319,267,992,185,90],[1180,30,326,268,1376,184,92],
    [25,353,331,291,224,520,94],[398,364,343,276,608,523,97],
    [804,373,321,267,992,525,91],[1179,373,330,267,1376,524,93],
    [26,698,326,289,224,862,92],[398,707,340,277,608,864,96],
    [801,717,321,267,992,866,91],[1179,717,326,267,1376,865,92]
  ];
  // Palette and one-bit sprite coverage are baked on load. Raw multi-file
  // builds opened locally can be opaque origins and forbid canvas readback.
  const readable=location.protocol!=='file:'||location.href.startsWith('data:');
  function prepare(sheet,rects){
    return rects.map(([x,y,w,h,ax,ay,width])=>{
      const height=R(h*width/w),frame=surface(width,height),ctx=frame.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(sheet,x,y,w,h,0,0,width,height);
      if(readable||sheet.src.startsWith('data:')){
        const img=ctx.getImageData(0,0,width,height),d=img.data,src=d.slice();
        const stride=width*4;
        for(let i=0;i<d.length;i+=4){
          d[i+3]=src[i+3]>=111?255:0;
          if(!d[i+3])continue;
          const edge=min(src[i-1],src[i+7],src[i+3-stride],src[i+3+stride])<110;
          for(let j=0;j<3;j++){
            const k=i+j,v=src[k];
            const detail=v-(src[k-4]+src[k+4]+src[k-stride]+src[k+stride])*.25;
            const value=edge?min(46,v*.33):v+.62*detail;
            d[k]=R(value*31/255)*255/31;
          }
        }
        ctx.putImageData(img,0,0);
      }
      return {frame,ax:R((ax-x)*width/w),ay:R((ay-y)*height/h)};
    });
  }
  function makePattern(rows,colors){
    const f=surface(rows[0].length,rows.length),ctx=f.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((k,x)=>{
      if(colors[k]){ctx.fillStyle=colors[k];ctx.fillRect(x,y,1,1);}
    }));
    return f;
  }
  const lantern=makePattern([
    '.......o.......','......ogo......','.....obgbo.....','....obgygbo....',
    '...obgeoegbo...','..obgeoeoegbo..','.obgggggggggbo.','oboooyyyyyooobo',
    '..obgyfffygbo..','..ogyfffffygo..','..ogyfffffygo..','..ogyfffffygo..',
    '..obgyfffygbo..','...obgyyygbo...','..obgggggggbo..','....obbbbbo....',
    '......ogo......','.......b.......','.......g.......'
  ],{o:'#491f36',b:'#9e4243',e:'#76364b',g:'#ffb532',y:'#ffe26b',f:'#fffed2'});
  const star=makePattern([
    '.........oo.........','........oeeo........','........owfo........','.......owffeo.......',
    '.......owffeo.......','......owffyyeo......','..ooooeffffyeooooo..','ooewwwfffffyyyyyeeo.',
    'oefffffffyyyyyyyego.','.oefyyyyyyyyyyyego..','..oefyyyyyyyyyego...','...oeyyyyyyyyego....',
    '....oeyyyyyyygo.....','....oeyyygggggo.....','....oeyyggggggo.....','...oeeyggeeggeo.....',
    '...oeyggoooggeeo....','...oegggo..ogggo....','...ogooo....ooeo....','....o.........o.....'
  ],{o:'#22102c',e:'#e37817',g:'#ffa214',y:'#ffdc28',f:'#fff66b',w:'#ffffed'});
  const lights=[[67,554],[122,582],[164,551],[238,683],[278,710],
    [1405,339],[1414,455],[1439,448],[1626,435],[1658,355],[1533,323]];
  const crystals=[[44,493],[119,454],[173,525],[161,798],[47,776],[273,880],
    [469,135],[526,60],[1470,48],[1565,100],[1641,137],[1344,322],[1518,765],[574,202]];
  const falls=[[199,349,486,40],[665,239,319,68],[838,377,490,56],[968,384,504,45],[1123,316,430,44]];
  const hanging=[[76,56,109],[224,26,67],[528,0,72],[207,276,22],[455,224,29]];
  const rainbow=['#ff85df','#ffcc81','#ffffa1','#69fedd','#47d9ff','#7b90ff','#c17dff','#f488f0'];
  let seed=9762;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const flecks=Array.from({length:77},()=>[R(random()*W),random()*H,random()*tau,5+random()*14]);
  const rainbowMap=rainbow.map(c=>parseInt(c.slice(1),16));
  // A tiny dynamic soap film raster. The color bands flow around the curved
  // bubble and its rim, independently of the pressure squash at contact.
  const soap=surface(122,110),soapCtx=soap.getContext('2d'),film=soapCtx.createImageData(122,110);
  function drawFilm(a,b,t) {
    const pixels=film.data;
    pixels.fill(0);
    for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++){
      const x=i/a,y=j/b,r=x*x+y*y;
      if(r>1.02)continue;
      const idx=((55+j)*122+(61+i))*4;
      const h=sin(4*x+t*4)+sin(5*y+3*x-t*5)+y*4+4*x+r*4+t*2;
      const color=rainbowMap[wrap(floor(h),8)];
      pixels[idx]=color>>16;pixels[idx+1]=color>>8&255;pixels[idx+2]=color&255;
      pixels[idx+3]=max(31,46+R(r*r*5)*28+R(sin(h*2.2)*3)*8);
    }
    soapCtx.putImageData(film,0,0);
    return soap;
  }

  window.makePixel = canvas=>{
    canvas.width=W;canvas.height=H;canvas.style.imageRendering='pixelated';
    const main=canvas.getContext('2d'),terrain=backdrop();
    const people=prepare(girl,heroine),bubbles=prepare(puff,dragon);
    const layer=surface(W,H),actors=layer.getContext('2d');
    let c=main;
    main.imageSmoothingEnabled=actors.imageSmoothingEnabled=false;
    const lamps=new Map();
    function glow(x,y,r,col,amount=1) {
      if(amount<=0||r<1)return;
      let sprite=lamps.get(col);
      if(!sprite){
        sprite=surface(128,128);
        const ctx=sprite.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
        for(const [s,a] of [[0,'ff'],[.23,'b0'],[.56,'43'],[.84,'0d'],[1,'00']])g.addColorStop(s,col+a);
        ctx.fillStyle=g;ctx.fillRect(0,0,128,128);lamps.set(col,sprite);
      }
      c.save();
      c.globalCompositeOperation=c===actors?'source-atop':'screen';
      c.globalAlpha=clamp(amount)*(c===actors?.53:1);
      c.drawImage(sprite,R(x-r),R(y-r),R(r*2),R(r*2));
      c.restore();
    }
    function box(x,y,w,h,color){
      c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h));
    }
    function line(x,y,u,v,col){
      const n=max(1,R(max(abs(x-u),abs(y-v))));
      for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,1,1,col);
    }
    function glint(x,y,r,clr='#fffce5'){
      r=R(r);
      box(x-r,y,r*2+1,1,clr);box(x,y-r,1,r*2+1,clr);
      if(r>=3)box(x-1,y-1,3,3,clr);
    }
    function arc(x,y,w,h,color,start=0,end=tau){
      const n=max(2,R(max(w,h)*(end-start)*1.6));
      for(let i=0;i<=n;i++){
        const a=start+(end-start)*i/n;
        box(x+w*cos(a),y+h*sin(a),1,1,color);
      }
    }
    function reflect(x,top,t,width,color,strength){
      if(strength<=0)return;
      c.save();c.globalCompositeOperation='screen';
      const bottom=x<240||x>400?325:H;
      for(let y=top;y<bottom;y++){
        const dx=R(4*sin(y*1.48+t*4)+5*cos(y*.78-t*5)),w=R(width*(.57+.34*cos(y*3.57+t*6)));
        const value=.46+.4*sin(y*4.1+t*5);
        c.globalAlpha=clamp(value*strength)*clamp((bottom-y)/11);
        box(x+dx-w,y,w*2+1,1,color);
        if(value>.69)box(x+dx-w/2,y,w,1,'#fffde3');
      }
      c.restore();
    }
    function scenery(s,light){
      const {t}=s;
      main.drawImage(terrain,0,0);
      // Only the open pool moves. The near stone banks and crystal beds stay
      // pinned while thin ribbons of reflected color slide under the action.
      for(let y=237;y<H;y++){
        let left=R(y<262?92:220-(y-269)*.33);
        if(y>322)left=R(207+(y-322)*.6);
        const right=R(y<286?443+(y-237)*.48:min(497,380+(360-y)*2.05));
        let shift=R(1.1*sin(y*2.29+t*4.6)+1.4*sin(y*.61-t*5));
        if(shift)main.drawImage(terrain,left+shift,y,right-left,1,left,y,right-left,1);
        const tx=left+wrap(R(y*145.72+sin(t*4.2+y)*7),right-left-14);
        box(tx,y,4+R(3*cos(y*1.6)),1,'#9bffff4f');
      }
      for(const [x,y,z,w] of falls) {
        const a=px(x),h=py(z)-py(y),sw=px(x+w)-a;
        for(let i=0;i<9;i++){
          let u=R(wrap(i*9.71,sw)),v=R(wrap(t*40+i*19.3,h));
          let slope=x>1100?-1:1;
          box(a+u+R(slope*(v/h)*4),py(y)+v,1,2+i%6,i%3?'#8cedff61':'#efffff9e');
        }
        glow(a+sw*.5,py(z),28,'#38deff',light*(.17+.06*cos(t*4+a)));
      }
      for(let [i,[x,y]] of crystals.entries()){
        const X=px(x),Y=py(y),q=light*(.6+.26*sin(i*1.6+t*3.7)+.14*sin(i*.6+t*6.2));
        glow(X,Y,39,'#ba52ff',q*.66);glow(X,Y,19,'#ff82fc',q*.58);
        if(q>.8)glint(X,Y,R((q-.76)*19));
      }
      for(let [x,y] of lights){
        const q=light*(.76+.13*sin(x+t*6)+.1*cos(y+t*11));
        glow(px(x),py(y),29,'#ff842c',q*.56);glow(px(x),py(y),10,'#ffda55',q*.6);
      }
      for(let [x,y,h] of hanging) {
        const X=x+R(h*.038*cos(t*2.3+x)),Y=y+h;
        line(x,y,X,Y,'#422036');line(x+1,y,X+1,Y,'#bd7453');
        for(let j=4;j<h-1;j+=9)box(x+R((X-x)*j/h),y+j,2,2,'#765050');
        c.drawImage(lantern,X-7,Y-5);
        const q=light*(.83+.08*cos(t*4.5+x)+.09*sin(t*8+y));
        glow(X,Y+4,47,'#ff6720',.64*q);glow(X,Y+4,17,'#ffb52d',.83*q);
        if(y>200)reflect(X,293,t,14,'#ffbc43',q*.84);
      }
      const finish=light*clamp((t-5.05)*3.1);
      glow(px(1538),py(334),88,'#ff963d',finish*(.48+.09*sin(t*6)));
      glow(px(1538),py(334),27,'#ffe27c',finish*.68);
      glow(px(1540),py(491),48,'#ffad29',finish*.65);
      if(finish>.23){
        for(let i=0;i<10;i++){
          let k=wrap(t*1.3+i*.273,1);
          const x=px(1537)+R(cos(i*6.84)*31);
          glint(x,py(478)-k*59,1.65*sin(k*PI),'#fff6a6');
        }
      }
      // Constellation glints on the whale and fireflies at several depths.
      for(let [i,[x,y]] of [[899,98],[1048,139],[1146,161],[1180,94],[1232,68],[1328,79],[1125,224]].entries()){
        let q=max(0,sin(t*4.78+i*1.92));
        glow(px(x),py(y),13,'#6fdfff',light*q*.68);
        glint(px(x),py(y),q*2,'#ddfaff');
      }
      for(const [x,y,f,v] of flecks) {
        const a=sin(f+t*4.48);
        if(a<.24)continue;
        let X=x+sin(f+t*2)*3,Y=wrap(y-v*t,H);
        glint(X,Y,a>.87?1:0,v>12?'#fff7b8':'#b0edff');
        if(a>.88)glow(X,Y,6,'#ffc165',light*.4);
      }
    }
    function bubble(x,y,a,b,t,light){
      x=R(x);y=R(y);a=R(a);b=R(b);
      if(a<1||b<1)return;
      if(a<=7) {
        arc(x,y,a,b,'#ff9de5');arc(x,y,a,b,'#97fffc',.35,1.99);
        box(x-a*.58,y-b*.69,2,1,'white');return;
      }
      let power=light*clamp(a/30);
      glow(x,y,a*2.0,'#ff5ddc',.56*power);
      glow(x,y,a*1.45,'#6ad8ff',.33*power);
      for(let i=0;i<4;i++){
        const q=t*2.1+i*PI*.5;
        glow(x+cos(q)*a,y+sin(q)*b,a*.68,rainbow[i*2],.77*power);
      }
      c.drawImage(drawFilm(a,b,t),x-61,y-55);
      arc(x,y,a,b,'#ff92ef');arc(x,y,a-1,b-1,'#ffdeab',.1,2.19);
      arc(x,y,a,b,'#fffde6',2.34,5.27);arc(x,y,a,b,'#fff8e7',.1,1.83);
      arc(x,y,a-2,b-2,'#99fffd',.4,2.19);arc(x,y,a-2,b-2,'#ffb4ee',2.8,4.57);
      for(let i=0;i<4;i++)arc(x,y,a-3-i,b-3-i,'#fffdfb',3.64+i*.08,4.42-i*.07);
      arc(x,y,a-4,b-4,'#d1ffff',4.88,5.39);
      arc(x,y,a-5,b-5,'#ffeffd',.49,.89);
      if(a>14){
        glint(x+.84*a,y+.27*b,3);glint(x+.21*a,y-.94*b,3+sin(t*8));
        box(x-a*.83,y-b*.36,2,2,'white');
      }
    }

    function magic(s,light){
      const {t,pop}=s;
      s.stars.forEach(({x,y,age},i)=>{
        x=R(x*.5);y=R(y*.5);
        if(age<0){
          glow(x,y,28,'#ffae21',.3+light*(.4+.12*sin(t*5+i)));
          c.drawImage(star,x-10,y-10);
          if(sin(t*4+i*3)>.35)glint(x-5,y-4,3);
        }else if(age<.48){
          let k=age/.48;glow(x,y,29,'#ffdc59',light*(1-k));
          for(let j=0;j<11;j++){
            const a=j*tau/11,r=(1-(k-1)**2)*(j%2?28:38);
            glint(x+r*cos(a),y+r*sin(a)-k*9,3*(1-k),j%2?'#fffddd':'#ffda4e');
          }
        }
      });
      if(s.puff+s.blow>0){
        let x=s.dx*.5+31,y=s.dy*.5-16;
        glow(x,y,58,'#ff72bd',light*(.28*s.puff+.64*s.blow));
        glow(x,y,24,'#ffeeb2',light*.88*s.blow);
      }
      if(s.br>0){
        let x=s.bx*.5,y=s.by*.5,a=s.br*.5*s.bs,b=s.br*.5/s.bs;
        reflect(x,277,t,a*.87,'#ff8ee4',light*clamp((y-83)/140));
        bubble(x,y,a,b,t,light);
      }
      if(pop>=0&&pop<.87){
        const k=pop/.87,x=320,y=284,flash=light*(1-k)**3;
        glow(x,y,128,'#ff76d0',flash*.89);glow(x,y,62,'#fff4b7',flash*.77);
        reflect(x,288,t,66,'#ffe799',flash*.95);
        for(let i=0;i<31;i++){
          let a=i*tau/31,r=36+(1-(1-k)**2)*(34+31*abs(cos(i*2.4)));
          let u=x+r*cos(a),v=y+r*sin(a)+k*k*35;
          const col=rainbow[i%8];
          glow(u,v,15,col,flash*.89);
          if(k<.23)line(u,v,u+8*cos(a),v+8*sin(a),'#fffef7');
          if(i%3===0)bubble(u,v,6*(1-k),6*(1-k),t,0);
          else glint(u,v,(1-k)*(1+i%3),i%2?col:'#fffef8');
        }
      }
      if(t>1.47&&t<3.48){
        for(let i=0;i<6;i++){
          let k=(t-1.47-i*.19)/.82;
          if(k<0||k>1)continue;
          let x=220+i*7+k*(i%2?24:-11),y=122+i*9-k*(66+i*4),r=R((1-k)*5+i%2);
          bubble(x,y,r,r,t,0);
        }
      }
      if(s.run>.25||t>2.55&&t<2.83){
        for(let i=0;i<9;i++){
          let q=wrap(t*3+i*.44,1);
          let x=min(196,s.x*.5)-11-31*q,y=265-7*sin(q*PI)-i%4;
          if(x>89)box(x,y,2,2,i%2?'#fffde2':'#ffdc72');
        }
      }
      for(let [start,x] of [[2.52,196],[5.07,489]]){
        let q=(t-start)/.32;
        if(q<=0||q>1)continue;
        for(let i=0;i<12;i++){
          let d=i%2?1:-1,a=x+d*(5+(15+i)*q),b=(start>4?214:267)-(7+i%9)*sin(q*PI);
          glint(a,b,2*(1-q),i%2?'#ffda98':'#ffede1');
        }
      }
      if(s.cheer>.2){
        let k=(s.t-5.32)/1.27;
        for(let i=0;i<21;i++){
          const u=k-i*.026,d=i%2?1:-1;
          if(u<=0||u>=.58)continue;
          let x=s.x*.5+d*(24+u*(19+i%12*4)),y=s.y*.5-56-u*60-i%5*7;
          glint(x,y,3*sin(PI*u/.58),i%3?'#ffdf60':'#ff9dbe');
        }
      }
    }
    function poseHero(s){
      if(s.cheer>.1)return s.cheer>.75&&s.t<6.13?10:11;
      if(s.air>.21)return s.lift>.5?6:s.lift>-.46?7:8;
      if(s.crouch>.44)return s.t<3?5:9;
      if(s.run>.19)return wrap(R(s.stride/tau*4),4);
      return 4;
    }
    function hero(s){
      const index=poseHero(s),{frame,ax,ay}=people[index],x=R(s.x*.5),y=R(s.y*.5);
      const tick=floor(s.t*16)/16;
      const jump=index===7,grounded=index===4||index>=10;
      const squash=s.crouch*(index===5||index===9?.107:.061),
        breath=grounded?sin(tick*5)*.012:0,
        length=1-squash+breath;
      const Y=y-R(ay*length)-(jump?6:0),height=R(frame.height*length);
      // Redraw only the fluttering ponytail and scarf tips column by column.
      const tip=R(ax*.6);
      for(let j=0;j<tip;j++){
        const q=1-j/tip,wave=sin(tick*10+j*.18)*q*q*(s.run+s.air>0?4:3);
        c.drawImage(frame,j,0,1,frame.height,x-ax+j,Y+R(wave),1,height);
      }
      c.drawImage(frame,tip,0,frame.width-tip,frame.height,x-ax+tip,Y,frame.width-tip,height);
    }
    function hatchling(s){
      const beat=wrap(R((s.flap-PI*.5)/tau*4),4);
      const face=(s.blow>.1||s.puff>.62)?4:((s.joy>.6&&s.t<4.39||s.cheer>.34&&s.t<6.19)?8:0);
      const {frame,ax,ay}=bubbles[face+beat];
      const puffed=s.puff*.093,scaleX=1+puffed,scaleY=1+puffed*.78;
      const tick=floor(s.t*14)/14;
      const x=R(s.dx*.5-ax*scaleX),y=R(s.dy*.5-ay*scaleY);
      const width=R(frame.width*scaleX),height=R(frame.height*scaleY);
      // The curl flexes as the dragon rises. Each wingbeat cycles through
      // four distinct drawn poses.
      const split=R(frame.height*.7),top=R(height*.7);
      c.drawImage(frame,0,0,frame.width,split,x,y,width,top);
      const end=R(frame.width*.47),seam=R(width*.47);
      for(let j=0;j<end;j++){
        const weight=clamp((end-j)/20);
        const shift=weight*(3*sin(tick*8+j*.095)-3*clamp(1-abs(s.t-2.11)*5));
        const a=R(j*seam/end),b=R((j+1)*seam/end);
        c.drawImage(frame,j,split,1,frame.height-split,x+a,y+top,b-a,height-top+R(shift));
      }
      c.drawImage(frame,end,split,frame.width-end,frame.height-split,x+seam,y+top,width-seam,height-top);
    }
    function cast(s,light){
      const x=R(s.x*.5),ground=x<215?268:215;
      const shadow=1-clamp((ground-s.y*.5)/85);
      if(shadow>.12&&(x<215||x>444)){
        let w=R(22*shadow);
        box(x-w,ground-1,w*2,3,'#35113384');box(x-R(.75*w),ground-2,R(w*1.5),5,'#260c374f');
      }
      c=actors;c.clearRect(0,0,W,H);
      hatchling(s);hero(s);
      glow(s.dx*.5+36,s.dy*.5-16,48,'#ffe8a9',light*(.26*s.puff+.39*s.blow));
      glow(s.dx*.5-38,s.dy*.5-23,59,'#7beaef',light*(.15+.095*sin(s.flap)));
      if(s.br>0)glow(s.bx*.5,s.by*.5,148,'#ff92e1',light*.52*clamp(s.br/64));
      if(s.pop>=0&&s.pop<.66)glow(320,284,268,'#fff294',light*.76*(1-s.pop/.66));
      glow(60,240,133,'#ff8955',light*(.23+.06*sin(s.t*5)));
      glow(560,170,167,'#ffb247',light*(.17+.26*clamp((s.t-5.06)*3.5)));
      for(let {x,y,age} of s.stars)if(abs(age)<.36){
        glow(x*.5,y*.5,67,'#ffde5f',light*(.4-1.05*abs(age)));
      }
      c=main;c.drawImage(layer,0,0);
    }
    return s=>{
      const light=s.glow??1;
      scenery(s,light);
      magic(s,light);
      cast(s,light);
    };
  };
})();
/* Pixel artwork prompts (built-in imagegen)
pixel-cavern.png
Precise-object-edit. Edit the provided original pixel art crystal cave level backdrop preserving its exact rich color, luminous detailed style, waterfalls, star-whale constellation, flowers and enchanting glowing purple crystals. OUTPUT 16:9 widescreen full bleed landscape. It must be the EMPTY NONINTERACTIVE ART PLATE for this level. Delete every character (the girl and dragon), every HUD heart, the flame, all collectible golden stars, ALL the middle ornate stepping-stone platforms and all the pedestals between the two ledges, replacing with uninterrupted glittering blue lake and colorful sparkling reflections of golden lights. Retain the glowing door and exactly TWO traversable ledges. Precisely position the LEFT flat stone walkway from the left edge stretching across one third (34%) of the screen, its walking surface at 74% from the top. The RIGHT flat stone walkway with its magical glowing flower gate at the far right begins at 69% of the width, its walking surface at 60% from top. Keep both walkways perfectly flat, horizontal, ample clear walking room. Preserve jewel-rich intricate pixel clusters of the reference, aquamarine and ultramarine light, enchanted waterfall mist in deep layers, dense hanging vines with blooming flowers, atmospheric and spectacular. Clear backdrop in center for heroes to be added later. No UI, no text, no hearts. NO floating platforms, stepping stones, gold stars, characters or midair bubbles.

pixel-hero.png
Identity-preserve. Extract the exact young girl hero character from the supplied two original game mockups and make a 12-frame pixel art animation sprite sheet for this girl ONLY. Transparent RGBA background. Landscape sheet in a strict 4-column by 3-row even grid. Exactly twelve frames, each separate with safe padding, no touching adjacent sprites. Each cell features the same cute, lively, chibi adventurer with big warm expressive eyes, pink cheeks, high dark chocolate brown ponytail with golden tie, short teal tunic with gold trim, leather belt and boots, and flowing vivid sunny yellow scarf trailing left as in the reference. True painstaking pixel sprite artwork with crisp dark single-pixel outline, tiny bright highlights, rich exquisite layered shades, warm cheerful expression, unified consistent proportions and size. Every pose is side-on facing screen RIGHT. No floor, shadows, effects, hearts, background art, dragons, weapons, text, labels, grid lines or captions. Arrange in this exact order left to right.
Row 1: four classic running cycle key frames RIGHT: wide stride right foot forward, passing pose feet close under body, wide stride left foot forward, passing pose opposite feet close under body.
Row 2: standing ready looking up smiling, crouching down bent knees for jump, heroic ascending leap outstretched fist forward and up, high flying leap with limbs spread and scarf trailing.
Row 3: falling legs down landing, low tucked squat landing with arms back, celebrating standing both arms raised happy eyes closed, celebrating standing sunny smile one fist raised.
ABSOLUTELY consistent girl model height throughout, all fully visible, no clipped pixels, each entire silhouette including full yellow scarf safely within its own grid cell. This is a production game animation asset. Real transparency between sprites.

pixel-dragon.png
Identity-preserve. Use the exact adorable pink bubble dragon hatchling at lower right of the supplied original game reference. Extract ONLY that little pink pixel dragon and create its animation cel sheet. Transparent RGBA background, landscape 3:2 image. Exactly twelve separate, complete, consistently scaled sprites in a strict 4-column by 3-row grid; no lines, text, grid marks, numbers, background, shadows or other characters. Each sprite entirely visible, each in its own cell with clear padding and no touching. Tiny joyous friendly round pink bubble hatchling, very expressive huge violet eyes, peach-gold curly ram horns, blush, glossy tiny scales, cream belly, tiny clawed feet, curly pink spiral tail trailing behind, big iridescent rainbow soap-film dragon wings. True ultra-detailed hand-placed pixel art matching the reference lower right, black crisp outline, rich layered vibrant pixel color ramps and tiny bright highlights. Each sprite in full body 3/4 profile facing RIGHT in the air. Each row is four successive frames of a wingbeat cycle: large rainbow wings lifted high, wings extended horizontally back, wings flapping DOWN, wings partially lifted again. Body and head stay same size and orientation, curled tail flexes subtly. 
Row 1: all 4 frames hovering with a bright happy smile, eyes wide.
Row 2: all 4 frames with CHEEKS PUFFED, round belly inflated and little pursed lips blowing toward the right. NO BUBBLES, these will be animated separately.
Row 3: all 4 frames happy excited cheering open mouth smile, eyes squeezed shut with joy, paws up. 
Avoid bubbles or sparkles outside silhouette. No visible breath. No other dragon colors. Keep spacing uniform. Preserve the exact sweetness and fidelity of the pink hatchling in our reference.
*/
