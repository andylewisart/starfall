// Windfall. The distant paintings use a shallow pan, while clouds, the mill,
// and windborne petals move at increasingly different rates. The world camera
// has already been applied by the caller.
(()=>{
  'use strict';
  const {PI,sin,cos,abs,min,max,exp}=Math,TAU=2*PI;
  const clamp=v=>max(0,min(1,v)),wrap=(v,m=1)=>v-m*Math.floor(v/m);
  const hash=i=>wrap(8831.48*sin(i*384.287+.1));
  const ease=t=>(t=clamp(t),t*t*(3-2*t));
  const star=new Path2D('M0 -1Q.075 -.07 .77 0Q.075 .07 0 1Q-.075 .07 -.77 0Q-.075 -.07 0 -1');
  const petal=new Path2D('M-1 0Q-.1 -.88 .93 -.27Q.52 .41 -.25 .23Z');
  const tile=(w,h,draw)=>{
    const a=document.createElement('canvas');
    a.width=w;a.height=h;draw(a.getContext('2d'));return a;
  };
  const bloom=tint=>tile(192,192,g=>{
    const q=g.createRadialGradient(96,96,0,96,96,96);
    for(const [f,a] of [[0,'ff'],[.16,'bb'],[.37,'6a'],[.73,'12'],[1,'00']])q.addColorStop(f,tint+a);
    g.fillStyle=q;g.fillRect(0,0,192,192);
  });
  const shafts=tint=>tile(720,618,g=>{
    g.translate(358,0);
    const q=g.createLinearGradient(0,0,0,608);
    for(const [f,a] of [[0,'09'],[.1,'92'],[.27,'78'],[.67,'3a'],[1,'00']])q.addColorStop(f,tint+a);
    g.fillStyle=q;
    for(let i=0;i<38;i++){
      let x=(hash(i)-.5)*420,w=7+hash(i+61)**2*65;
      g.globalAlpha=.11+.26*hash(i+46);
      g.beginPath();g.moveTo(x*.27-w*.22,0);g.lineTo(x-w,610);g.lineTo(x+w,610);g.lineTo(x*.27+w*.18,0);g.fill();
    }
  });
  const gold=bloom('#ffd787'),plum=bloom('#ad57ff'),ice=bloom('#4ce7ff');
  const sun=shafts('#ffdc80'),pool=shafts('#55fbff');
  const W=1280,H=720;
  window.makeWorld=(c,images,level)=>{
    const sky=images['spire.png'],cave=images['undercroft.png'],tower=images['mill.png'];
    const water=level.water,span=max(1,level.width-W);
    let cx,cy,t,depth,pan;
    const seen=(x,r)=>x+r>cx-4&&x-r<cx+W+4;
    function glow(tex,x,y,w,h,alpha){
      if(alpha<=.002||!seen(x,w))return;
      c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';
      c.drawImage(tex,x-w,y-h,w*2,h*2);c.restore();
    }
    function glint(x,y,r,alpha=1){
      if(r<.5||alpha<.01)return;
      c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha*=alpha;
      c.fillStyle='#fffae6';c.fill(star);c.restore();
    }
    function light(tex,x,y,s,d,alpha){
      c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';
      c.translate(x,y);c.rotate(d+.03*sin(t*.73+x*.001));c.scale(s,s);
      c.drawImage(tex,-358,0);c.restore();
    }
    function wash(y,h,stops){
      const g=c.createLinearGradient(0,y,0,y+h);
      for(const [u,col] of stops)g.addColorStop(u,col);
      c.fillStyle=g;c.fillRect(cx,y,W,h);
    }
    function motes(near){
      const count=near?16:47,rate=near?1.18:.53;
      for(let j=0;j<count;j++){
        const a=hash(j+rate),q=t*(.7+a*.66)+41*j;
        const x=cx+wrap(hash(j+25)*1440-cx*rate+t*(26+57*a)*rate+sin(q)*19,1440)-80;
        const y=cy+wrap(hash(146*j)*816-cy*rate+cos(q*.76)*28+t*(8-15*a),816)-48;
        if(!seen(x,14))continue;
        const shine=(.54+.46*cos(t*2.8+j*14))**2;
        const lamp=depth>.55?(j%3===2?gold:ice):(j%3===0?plum:gold);
        const r=(near?2.3:1.4)*(.78+.61*a);
        if(near&&j%2===1&&depth<1){
          c.save();c.translate(x,y);c.rotate(q*.95+.31*sin(q));
          c.scale(r*2.36,r*(.48+1.8*abs(cos(q*1.82))));
          c.globalAlpha*=.78*(1-depth);c.fillStyle=j%3?'#ffe6ab':'#f8a4e9';
          c.fill(petal);c.restore();
        }else{
          c.save();c.globalAlpha*=.25+shine*.7;c.fillStyle=lamp===ice?'#bcffff':'#fffbc4';
          c.beginPath();c.arc(x,y,r*.81,0,TAU);c.fill();c.restore();
          if(shine>.32)glow(lamp,x,y,r*6,r*6,.34*shine);
        }
      }
    }

    // Use the lower cloud bank as a separate, faster layer, feathered
    // at its upper edge so the sunlit cloud crests blend into the valley.
    const clouds=tile(1774,385,g=>{
      g.drawImage(sky,0,-502);
      g.globalCompositeOperation='destination-in';
      const m=g.createLinearGradient(0,0,0,184);
      m.addColorStop(0,'#0000');m.addColorStop(1,'#000');
      g.fillStyle=m;g.fillRect(0,0,1774,385);
    });
    function skyway(){
      const x=cx-88-pan*392,y=cy-clamp((cy-132)/1090)*121;
      c.drawImage(sky,x,y);
      // A soft, local pulse in the nimbus. The rest of the frame is stable.
      const phase=wrap(t+1.8,7.24);
      const storm=exp(-((phase-2.83)**2)*12)+.51*exp(-((phase-3.57)**2)*15);
      glow(plum,x+1336,y+112,382,173,.08+.39*storm);
      glow(plum,x+1354,y+191,83,85,.33+.12*sin(t*2.7));
      glint(x+1354,y+194,5+storm*11);
      const a=.74+.08*sin(t*1.8);
      glow(gold,x+372,y+180,179,144,.31*a);
      light(sun,x+360,y+167,.84,-.86,.29*a);
      const drift=322+cx*.347+57*cos(t*.173);
      const h=cy+481-(cy+105)*.096+7*sin(t*.271);
      for(let k=Math.floor(drift/1600);1600*k<drift+W;k++){
        c.save();c.translate(cx+1600*k-drift+(k%2?1600:0),h);c.scale(k%2?-1:1,1);
        c.drawImage(clouds,-.4,0,1601,460);c.restore();
      }
      wash(cy,H,[[0,'#32216608'],[.37,'#532e8040'],[.69,'#3b1e646e'],[1,'#280e4657']]);
    }
    const lights=[[-101,52],[101,52],[0,108],[-101,218],[0,212],[101,218],[-114,390],[120,390]];
    function mill(){
      const x=1520+.16*(cx-570),y=1247+.08*(cy-1040);
      if(!seen(x,255)||y-248>cy+H||y+384<cy)return;
      glow(gold,x-122,y+29,264,339,.15);
      c.save();c.translate(x,y);c.scale(.576,.576);
      c.drawImage(tower,86,0,523,1014,-272,-320,523,1014);
      for(const [u,v] of lights){
        const a=.55+.12*sin(t*4.11+u+v)+.09*cos(t*5.4-v);
        glow(gold,u,v,60,77,a);
        glow(gold,u,v,108,125,a*.25);
      }
      c.save();
      c.rotate(.461*t+.16*sin(t*.96)-.49);c.scale(.614,.614);
      c.drawImage(tower,631,80,838,839,-418,-413,838,839);
      c.restore();glint(-9,-9,10*max(0,sin(t*2.2)));
      c.restore();
    }

    // An unbroken band of rock between the jagged crest and the arch mouths
    // covers the join between the two distant paintings as the camera pans.
    const vault=tile(1536,1024,g=>{
      g.drawImage(images['vault.png'],0,0);
      g.drawImage(g.canvas,0,0);
      g.globalCompositeOperation='source-atop';
      const q=g.createLinearGradient(0,95,0,950);
      q.addColorStop(0,'#57335728');q.addColorStop(.38,'#1d144c60');
      q.addColorStop(1,'#101a4282');
      g.fillStyle=q;g.fillRect(0,0,1536,1024);
    });
    // These muted rear trestles sit behind the warm playable faces. Keep their
    // heads tucked into the framing, with a little parallax at the foot.
    const posts=tile(1024,1536,g=>{
      g.drawImage(images['trestles.png'],0,0);
      g.drawImage(g.canvas,0,0);
      g.globalCompositeOperation='source-atop';
      g.fillStyle='#08183883';g.fillRect(0,0,350,1536);
      g.fillStyle='#31234b86';g.fillRect(350,0,674,1536);
    });
    const sections=[[32,292,.93],[408,208,.66],[700,292,.72]];
    const upperSupports=[
      // Anchor platform, offset, width, length, atlas section.
      [15,97,65,282,2],[15,242,72,282,2],[16,179,103,697,2],
      [17,72,96,1000,1],[18,154,88,1150,1],[18,463,94,1150,1],
      [19,190,92,995,1],[20,87,106,1240,1],[20,305,79,1240,1],
      [21,78,125,1190,1],[21,487,113,1190,1],[21,804,124,1190,1],
      [13,61,58,360,2]
    ];
    const lowerSupports=[
      [1,96,69,199,2],[2,195,133,350,0],
      [4,109,144,815,0],[8,233,124,440,0],[8,685,136,440,0],[9,161,138,765,0]
    ];
    function framingPosts(supports){
      for(const [i,dx,w,h,k] of supports){
        const p=level.platforms[i],x=p.x+dx,y=p.y+11;
        if(!seen(x,w)||y>cy+H||y+h<cy)continue;
        c.save();c.translate(x,y);
        c.transform(1,0,.000035*(cx+640-x),1,0,0);
        const [u,b,alpha]=sections[k];
        c.globalAlpha=alpha;
        c.drawImage(posts,u,0,b,min(1536,h*b/w),-w/2,0,w,h);
        c.restore();
      }
    }
    const piers=[-66,788,1597,2308,3402,3960,4910,5720];
    function aqueduct(){
      const y=1320+.04*(cy-1040);
      if(cy+H<y+87)return;
      const pier=x=>x+.045*(cx+640-x);
      // Roots wind down to the lake. Hide the join beneath the capitals.
      for(let i=0;i<piers.length-1;i++){
        const x=pier(piers[i]);
        const w=(pier(piers[i+1])-pier(piers[i-1]??piers[i]))*(i?.17:.34);
        if(!seen(x,w))continue;
        c.save();c.translate(x,y+707);c.scale(i%2?1:-1,1);
        c.drawImage(posts,32,0,292,1536,-w/2,0,w,water-y-590);
        c.restore();
      }
      for(let i=0;i<piers.length-1;i++){
        const x=pier(piers[i]),right=pier(piers[i+1]),w=right-x;
        if(right<=cx||x>=cx+W)continue;
        const mirror=i%4>=2;
        const u=(i%2!==0)!==mirror?768:88;
        c.save();c.translate(mirror?right:x,y);c.scale(mirror?-1:1,1);
        c.drawImage(vault,u,0,680,733,-.5,0,w+1,733);
        c.restore();
        const lamp=x+.5*w;
        const a=.75+.13*cos(t*2.9+i);
        glow(gold,lamp,y+390,46,98,.17*a);
        glow(ice,lamp,y+487,222,160,.22*a);
        light(pool,lamp,y+441,.86,i%2?.24:-.24,.22*a);
      }
    }
    const falls=[
      [774,330,74,11,-13],[880,321,129,24,3],[984,339,54,11,2],
      [927,484,117,16,2],[1092,430,74,9,3],[1163,443,98,13,4],
      [1192,329,51,16,-15],[1470,285,57,10,6],[1502,431,159,62,-17],
      [1666,280,111,20,-4],[1706,575,66,22,-8]
    ];
    function waterfall(x,y,h,w,curve){
      if(!seen(x,w+29)||y>cy+H)return;
      c.save();c.globalCompositeOperation='lighter';c.fillStyle='#c8fffa';
      for(let j=0;j<12;j++){
        const u=wrap(t*(.79+hash(j)*.76)+hash(j+316));
        const v=x+(hash(j+32)-.5)*w+curve*(1-(1-u)**3);
        c.globalAlpha*=.16*sin(PI*u);
        c.beginPath();c.ellipse(v,y+h*u,.63+hash(j+9),h*.109,-2*curve*(1-u)**2/h,0,TAU);c.fill();
        c.globalAlpha=1;
      }
      c.restore();glow(ice,x+curve,y+h,w+21,21,.15+.05*cos(t*3.8+h));
    }

    const lamps=[[159,332],[434,82],[583,605],[622,332],[859,562],[1262,294],[1407,398],[1646,548],[1871,168]];
    function grotto(){
      const a=1.27,b=1.18-.18*ease((cy-1810)/488);
      const x=cx-39-1074*pan,y=cy+max(-185,1640-.95*cy);
      const horizon=y+652*b,entry=ease((cy-1085)/565);
      if(y>=cy+H+108)return;
      c.save();
      c.drawImage(cave,x,y,1902*a,827*b);
      if(horizon<cy+H){
        const depth=cy+H-horizon;
        // Ripples carry the actual painted reflections down to the near shore.
        const src=(cx-x)/a,dy=173/max(215,depth);
        for(let d=0;d<depth;d+=4){
          const f=d/depth;
          const dx=(1.4+4*f)*(sin(d*.53+t*4.21)+.61*sin(d*1.41+t*2.83));
          c.drawImage(cave,src+dx,652+d*dy,W/a,4.3*dy,cx,horizon+d,W,4.45);
        }
        for(let j=0;j<46;j++){
          const u=cx+wrap(j*187.9+13*sin(t*2.7+j)-cx*.51,W+60)-30;
          const v=horizon+hash(j+311)*depth;
          c.fillStyle='#bcfff94f';
          c.beginPath();c.ellipse(u,v,3+hash(j)*22,.8,0,0,TAU);c.fill();
          glint(u,v,5*max(0,sin(t*3.14+j))**5,.8);
        }
      }
      for(let i=0;i<lamps.length;i++){
        const [u,v]=lamps[i];
        const pulse=.32+.13*cos(t*2.37+v);
        const tex=i===5?ice:i===4||i===6||i===7?gold:plum;
        glow(tex,x+a*u,y+b*v,69,72,pulse);
        glint(x+a*u,y+b*v,6*max(0,sin(t*2.6+i*22))**4);
      }
      for(const [u,v,h,w,d] of falls)waterfall(x+a*u,y+b*v,b*h,w*a,d*a);
      light(pool,x+1014*a,y+b*78,.98,.44,.21*entry);
      light(pool,x+1378*a,y+b*28,1.13,.46,.32*entry);
      light(pool,x+1584*a,y+b*64,.83,.28,.21*entry);
      c.globalAlpha*=entry;
      wash(cy,H,[[0,'#16164124'],[.29,'#1611413d'],[.69,'#120f4373'],[1,'#06134953']]);
      c.restore();
    }
    function shoreline(){
      if(cy+H<water-16)return;
      c.save();
      const depth=cy+H-water;
      wash(water-15,184,[[0,'#08ffff00'],[.08,'#46ffef8e'],[.12,'#2dbad36e'],[.41,'#035d886a'],[1,'#0c0732cc']]);
      for(let j=0;j<110;j++){
        const surface=j<39;
        const x=cx+wrap(149*j+10*sin(t*2.2+j)-cx*(surface?1:.88),W+160)-80;
        const y=water+(surface?3*hash(j):depth*hash(j+28))+1.4*cos(j*7.1+t*2.63);
        const pulse=.58+.42*sin(t*3.2+j*17);
        c.globalAlpha=.13+.43*pulse;
        c.fillStyle=j%4?'#73f9ff':'#ffffc5';
        c.beginPath();c.ellipse(x,y,(surface?38:21)*(.52+hash(j)),.78+hash(j+9),0,0,TAU);c.fill();
        if(j%4===0)glint(x,y,6*pulse**3);
      }
      c.restore();
    }

    // The sheet includes a soft white matte beyond the cutouts. Reject that
    // haze once at load time, then use the shaded sprites for all three zones.
    const frame=images['frame.png']&&tile(1536,1024,g=>{
      g.drawImage(images['frame.png'],0,0);
      let atlas;
      try {atlas=g.getImageData(0,0,1536,1024)}
      catch {g.clearRect(0,0,1536,1024);return}
      const d=atlas.data,row=4*atlas.width;
      for(let i=0;i<d.length;i+=4){
        // Preserve the white-hot center behind the lantern glass.
        if(i>=823*row&&i<888*row&&i%row>=563*4&&i%row<627*4)continue;
        const solid=clamp((d[i+3]-225)/17);
        const matte=clamp((225-min(d[i],d[i+1],d[i+2]))/52);
        d[i+3]=255*solid*matte;
        d[i]=d[i]*.69+2;d[i+1]=d[i+1]*.71+3;d[i+2]=d[i+2]*.8+10;
      }
      g.putImageData(atlas,0,0);
    });
    const props=[
      [8,5,483,502],[521,6,483,500],[1113,107,423,267],
      [13,514,482,482],[505,594,517,379],[1028,538,508,432]
    ];
    // Corner shadows run beneath the HUD. Keep the horizon and the trail
    // of stars in the clear part of the falloff.
    const shade=tile(640,360,g=>{
      g.scale(1.64,1);
      const v=g.createRadialGradient(195,175,105,195,175,254);
      for(const [n,a] of [[0,'00'],[.42,'0a'],[.76,'44'],[1,'9d']])v.addColorStop(n,'#070d21'+a);
      g.fillStyle=v;g.fillRect(0,0,391,360);
    });
    function prop(k,x,y,w,alpha=1,flip=1){
      if(!frame||alpha<.008||!seen(x,w*.65))return;
      const [u,v,a,b]=props[k],h=w*b/a;
      c.save();c.globalAlpha*=clamp(alpha);
      c.translate(x,y);c.scale(flip,1);
      if(k===3)c.rotate(-.104*t);
      if(k===2)c.transform(1,.038*sin(t*3.9)+.021*sin(t*5.86),0,1,0,0);
      if(k===0||k===1)c.transform(1,0,-.12,1,0,0);
      c.drawImage(frame,u,v,a,b,-w/2,-h/2,w,h);
      c.restore();
      if(k===4){
        const l=alpha*(.73+.07*sin(t*5.1)+.028*sin(t*9.4));
        glow(gold,x-flip*w*.318,y+h*.15,w*.19,w*.18,l);
        glow(gold,x-flip*w*.318,y+h*.15,w*.068,w*.108,l);
      }
    }
    function weather(){
      const storm=ease((837-cy)/574);
      const a=1-depth;
      if(a>.01){
        // Cool dusk behind warm stage lights, with a second shaft through
        // the old timbers. The cloud shadows deepen as the path climbs.
        c.save();c.globalAlpha*=a;
        wash(cy,H,[[0,'#0c193b7c'],[.23,'#1327494f'],[.62,'#14264744'],[1,'#08173382']]);
        const gap=cx+284-pan*392,top=cy+180-clamp((cy-132)/1090)*121;
        glow(gold,gap,top,200,111,.28);
        light(sun,gap,top-58,1.23,-.81,.44+.036*sin(t*1.72));
        light(sun,cx+1304-pan*125,cy-80,1.56,.65,.37*(1-storm));
        if(storm>.01){
          c.globalAlpha*=storm;
          wash(cy,H,[[0,'#06163462'],[.39,'#0f1a3206'],[1,'#1a30453b']]);
          c.strokeStyle='#dadff84f';c.lineWidth=.85;c.beginPath();
          for(let i=0;i<100;i++){
            const z=hash(i)*.52+.61;
            const x=cx+wrap(1342*hash(i+23)-cx*.49-308*t*z,1342)-26;
            const y=cy+wrap(820*hash(i+77)-cy*.49+680*t*z,820)-50;
            c.moveTo(x,y);c.lineTo(x-10*z,y+22*z);
          }
          c.stroke();
        }
        c.restore();
      }
      if(depth>.01){
        c.save();c.globalAlpha*=depth;
        wash(cy,H,[[0,'#06132f73'],[.37,'#08193422'],[.65,'#0a172b35'],[1,'#0312236a']]);
        light(pool,cx+850-pan*418,cy-105,1.4,.31,.47);
        c.restore();
      }
    }
    function framing(s){
      const high=ease((914-cy)/444),low=depth,middle=1-high-low;
      // Attached to the upper corners, these beams slide past on a shorter
      // arc than the machinery and broken masonry crossing below the lens.
      const upper=cy-80+26*sin(cx*.0038+cy*.003+2.1);
      const left=cx+37+28*sin((cx-570)*-.0034+cy*.002);
      const right=cx+W-35+31*cos(cx*.0043-cy*.0021);
      const edge=s?ease((abs(s.x-cx-640)-318)/142):0;
      c.save();
      if(edge)c.globalAlpha*=1-edge*ease((471+cy-s.y)/148);
      prop(0,left,upper+200,398,middle);
      prop(0,right+24,upper+149,372,.86*middle,-1);
      prop(1,left+18,upper+220,466,low);
      prop(1,right+17,upper+194,427,low,-1);
      prop(2,left+84,upper+204,400,high);
      prop(1,left-72,upper+161,392,high);
      prop(1,right+11,upper+163,376,.89*high,-1);
      c.restore();

      const r=1.22*cx;
      // Only the crest of each large cutout crosses the bottom of the view.
      // It sinks further at the center to preserve visibility when descending.
      for(let i=Math.floor((r-286)/479);i<Math.floor(r/479)+5;i++){
        const x=941+(i-2)*479-r+45*sin(i*8.97);
        if(x<-340||x>W+351)continue;
        const side=clamp(abs(x-640)/529);
        const y=cy+H+146-169*side+23*sin(i*8+cy*.0067);
        const wheel=i%3===2;
        const near=s?1-ease((s.y-cy-521)/123)*(1-ease((abs(cx+x-s.x)-67)/270)):1;
        if(middle>0)prop(wheel?3:5,cx+x,y+(wheel?122:47),wheel?539:397,near*middle,i%3?1:-1);
        if(high>0)prop(5,cx+x,y+48,356+80*hash(i),near*high,i%2?1:-1);
        if(low>0)prop(4,cx+x,y+48,353+80*hash(i),near*low,i%2?1:-1);
      }
      const crest=cy+H-137+16*sin(cy*.009-cx*.0022);
      c.save();
      if(edge)c.globalAlpha*=1-edge*ease((s.y-cy-420)/123);
      prop(4,cx+76+48*sin(cx*.0031),crest,476,low,-1);
      prop(4,right+29,crest+93,447,low);
      prop(5,left-17,crest+148,397,high,-1);
      prop(5,right+22,crest+185,446,high);
      c.restore();
      c.drawImage(shade,cx,cy,W,H);
    }

    return {
      back(s){
        cx=s.camX;cy=s.camY;t=s.t;pan=clamp(cx/span);depth=ease((cy-1180)/622);
        c.save();
        if(cy<1922){skyway();framingPosts(upperSupports)}
        grotto();aqueduct();framingPosts(lowerSupports);mill();weather();motes(false);c.restore();
      },
      front(s){
        c.save();shoreline();framing(s);motes(true);c.restore();
      }
    };
  };
})();

/* Built-in imagegen. References: owl castle, crystal cavern.

frame.png
Use case: illustration-story. Create an original intricately detailed foreground scenery atlas for the same game as our three original attached references. Match their exquisite painterly fantasy realism, twilight storm atmosphere, elegant rugged craftsmanship and sophisticated dark colors exactly. Objects are deep, dramatically shadowed silhouettes with thin sunset-amber light tracing their edges, textured wet wood, dark slate, intricate worn gold. TRULY TRANSPARENT BACKGROUND. WIDE LANDSCAPE PNG 3:2. SIX COMPLETELY ISOLATED objects arranged in a strictly regular, unmarked 3-column by 2-row grid. Leave clean generous transparent gutters separating them. No object touching another object or image border. Each object should fill most of its own square cell, centered. Top row contains elements suspended FROM ABOVE. Bottom row contains elements rising FROM BELOW.
TOP LEFT: Like ref 1, a broken windmill roof overhang silhouette, a thick old vertical timber post lashed with rope to a diagonal broken beam jutting right overhead, tattered crimson hanging pennant with tiny gold wheel insignia, thorny ivy, short dangling iron chain. Negative space lower right.
TOP MIDDLE: Like ref 2, curved upper left corner of a ruined pointed gothic stone arch, ornate gold capitals, tangled roots and long hanging dark ivy and wisteria vines falling down, forming a natural foliage canopy. Negative space lower right.
TOP RIGHT: Like ref 3 a single horizontal frayed crimson banner billowing to the right with golden compass emblem tugged by wind, attached to bronze-shaft flagpole with spearhead finial on left. Flag fabric torn far at its rightmost tip.
BOTTOM LEFT: Like ref 1, one massive old deep-shadow wooden gear wheel, entire gear circle seen absolutely front on, centered circular hub, radial spokes, toothed rim, ironwork, mostly intact, isolated so we can rotate it. No base, transparent through gaps in spokes.
BOTTOM MIDDLE: Like ref 2, broken antique ruined stone column relic lying obliquely amid tangled roots and delicate purple flowers, overgrown with dark moss, one little bright gold illuminated lantern on the left.
BOTTOM RIGHT: Like ref 3, tumble of ruined arches and deep wine red foreground leaves and tangled thorn branches with dark wet stone rubble and thin gold rims, forming a low elongated jagged rocky rise.
Close out-of-focus-at-the-edges drama and crisp rim light, moody navy near-black shadow, rich confident hand-painted strokes as references. No people, animals, stars, characters, whole buildings, landscape, skies, extra background, fog or glows around objects. No text, UI, labels, grid lines. Every object a standalone cutout with alpha, isolated.

spire.png
Use case: illustration-story. Image 1 is our game's approved original painting. Create ONLY the sumptuous distant stormy castle and clouds from that painting, stripped of all foreground objects and characters. A huge panoramic 2:1 parallax sky plate. Luminous rich hand painted gouache fantasy environment, detailed painterly soft brushwork, atmospheric perspective. Maintain the exact luminous peach and gold sun peeking through grand mountains of swirling lavender, rose and purple storm clouds on the LEFT quarter of the upper third. Epic crepuscular sunbeams. A single very impressive distant royal towering dark indigo winged gothic castle on a high floating rocky crag in the upper RIGHT quarter of this panorama, bright windows radiating magical violet lightning near the spires. Strong memorable silhouette against glowing violet nimbus. Two slender monumental elevated stone viaducts on gothic arches, crowned with distant gold and purple pennants, sweep out from the castle towards the lower left and fade into the sea of clouds. A distant blue-violet mountainscape and a single thin ribbon waterfall descending out of the castle into mists. Entire LOWER HALF is limitless luminous swirling majestic clouds descending to deep indigo with fiery orange and pink rims and coherent lighting with readable quiet values. The painting fills every edge, no border. All subjects are very distant and atmospheric. No characters, people, animals, dragons, foreground structures, foreground plants, platforms, land edges, HUD, text, letters, logos, watermarks, windmill or hearts.

undercroft.png
Use case: illustration-story. These are our own approved art. Image 1 gives the castle architecture and rich painterly style; image 2 suggests the glowing subterranean color mood only. Paint a new breathtaking panoramic 2.3:1 FAR-BACKGROUND plate for the same fantasy game. A vast secret cavern kingdom deeply below the castle. Entire left third is a gigantic fairytale cavern of arching tangled ancient tree roots draped in hanging vines and tiny golden fireflies among opulent violet and deep indigo foliage surrounding pools of glowing cyan mist. Right two thirds opens out to the flooded palace ruins, towering vine-entwined ancient stone gothic arches in the far distance fading into breathtakingly luminous teal and turquoise god rays cascading through immense openings high in the cavern roof. Tall delicate distant waterfalls pour down between columns and amethyst grottos. Lost tower ruins, little gem-like amber window lights. Bottom FIFTH is a calm horizontal flooded underground lake of glowing turquoise, reflective streaks of light and hints of star-like underwater magic. Center is layered, atmospheric, readable deep space against which actors will move. Sophisticated, dramatic gouache brushwork, subtle texture and painterly play of light like image 1, high saturation in lit areas, deep saturated blue and plum shadows, no pixels. Everything is far in the distance, no foreground objects or playable platforms. No characters, animals, whales, people, dragon, spirits, doors, HUD, hearts, lettering, labels, text anywhere, frames or watermark.

mill.png
Use case: illustration-story. This is our game's art reference for twilight lighting, painterly rendering and color. Make a game asset atlas on TRULY TRANSPARENT background with precisely TWO separate objects, side by side, isolated, with generous transparent margins. WIDE LANDSCAPE PNG, 3:2 aspect. LEFT half: entire wonderfully ornate OLD WINDMILL TOWER of pale medieval stone perched on a crag of broken rock that tapers to small points at bottom. In frontal elevation with graceful turned conical blue slate roof, small timber balconies draped in wisteria, a dozen glowing golden window panes, little attendant spires, wild rose vines trailing down ruined ivy clad stonework, delicate carved gold and wood ornamentation worn with age. Its dark round spindle socket is centered at the TOP FRONT, just below the eaves. Absolutely NO blades or sails installed, the object on the left is only the stone tower, lit by the left sunset. RIGHT half of the sheet: the SEPARATE mechanical rotor for this windmill. EXACTLY FOUR symmetric identical long narrow vanes of ivory canvas stretched along straight ornate spoked wooden frames, mounted on a beautiful small brass wheel hub, spaced PRECISELY 90 degrees apart in one straight-on, perfectly centered four-armed X. Warm gold lit left rims, dramatic rich twilight purplish lavender shadows. NO windmill tower under the rotor at right, JUST THE FOUR SAILS AND HUB, NO backdrop. Both objects are fully separated and inside the image, each fully visible as a clean transparent sprite for animation. Luminous sumptuous hand-painted fantasy realism like the reference. No sky or ground, no landscape, no platforms, no other props, no characters, no lettering, no labels, grid or text.
*/


