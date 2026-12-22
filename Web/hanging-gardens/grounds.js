// The wild parts of the garden. Drop each stem into the same wind field
// that powers the windmill, stirs the pools, catches stars and meets bats.
(function(G){
  'use strict';
  const {sin,cos,abs,floor,min,max,exp,hypot,PI}=Math;
  const {smooth,clamp}=G;
  const rand=i=>{const f=sin(i*2.31+38.7)*36832;return f-floor(f);};
  function glow(c,x,y,rx,ry,color,a){
    if(a<.004)return;
    c.save();c.globalCompositeOperation='screen';
    pool(c,x,y,rx,ry,color,a);c.restore();
  }
  function contact(c,cam,x,y,width,height=9,weight=.68) {
    const offset=clamp((x-cam.sunX)/532,-1,1)*width*.4;
    pool(c,x+offset,y-2,width*1.55,height*1.42,'#1f1126',weight*.68);
    pool(c,x,y-2,width,height,'#190c28',weight);
  }
  function vivid(c,x,y,r,color,t){
    const pulse=.5+.5*sin(t*3.73+x*.97);
    glow(c,x,y,r*1.7,r*1.8,color,.42+.23*pulse);
    twinkle(c,x-r*.43,y-r*.52,3+10*pulse**5,t*.4,color,.75);
  }
  function pinwheelWind(w){
    const {s}=w;
    let angle=0,turn=.22,prev=0;
    return function(){
      const dt=clamp(s.t-prev,0,.08);prev=s.t;
      const p=w.breeze(G.doors[0].x,G.doors[0].y-152,.02);
      turn+=dt*(p*54+(.16-turn)*1.2);
      angle+=dt*turn;
      return angle;
    };
  }
  function makeGrounds(c,art,w){
    const {s,land,byId,breeze}=w;
    const wheel=pinwheelWind(w);
    let v,cam,t;
    const stamp=(...args)=>art.stamp(c,cam,...args);
    function inside(x,y,m=300,n=290){
      return x>v.x-m&&x<v.x+v.width+m&&y>v.y-160&&y<v.y+v.height+n;
    }
    function chimes(tree){
      for(const [i,item] of tree.keepsakes.entries()){
        if(!w.ribbons[i].got)continue;
        const {x,y,tilt,cx,cy}=G.hangingPoint(tree,item,breeze,t);
        const pulse=exp(-3.3*(t-item.rang));
        const size=tree.k*item.width,stem=tree.k*item.stem;
        const tx=x-sin(tilt)*stem,ty=y+cos(tilt)*stem;
        c.save();
        c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);
        c.lineWidth=tree.k*6;c.strokeStyle='#6d3516';c.stroke();
        c.lineWidth=tree.k*2.9;c.strokeStyle='#ffdf91';c.stroke();
        c.restore();
        pool(c,cx+2,cy+4,size*.69,size*.95,'#271331',.51);
        glow(c,cx,cy,size*1.45,size*1.45,item.light,.17+pulse*.71);
        stamp(item.art,tx,ty,size,tilt);
        const glowSize=.57+.37*sin(3.17*t+i);
        twinkle(c,cx-size*.21,cy-size*.2,size*(.13*glowSize+.27*pulse),t+.79*i,'#fffbc7',.37+.62*glowSize);
        if(pulse>.025){
          glow(c,cx,cy,size*.67,size*.84,item.light,pulse*.7);
          for(let j=0;j<5;j++){
            const f=(t-item.rang)*1.39-j*.066;
            if(f>0&&f<1)twinkle(c,cx+size*cos(j*9+i)*(.56+f),cy-size*(f*1.54+.51*sin(j*9+i)),
              size*.17*sin(f*PI),t+2*j,item.light,sin(f*PI));
          }
        }
      }
    }
    function tree(o){
      const {x,y,k,sign}=o,z=breeze(x,y-380*k,.085);
      contact(c,cam,x,y,295*k,25*k);
      stamp('root',x,y+2,k*774,.058*z,sign);
      for(const [i,[,,,a,,pink,drops]] of G.branches.entries()){
        const {root,joint,tip,bend,q,phase}=G.branchPose(o,i,breeze,t);
        stamp(pink?'pink':'green',root,joint,(pink?553:503)*k*a,bend,pink?q:-q);
        for(const [off,dy,size] of drops){
          const drag=breeze(tip,joint+dy*k,.135+size*.096);
          const dx=(off*q*cos(bend)-dy*sin(bend))*k*a;
          const dh=(dy*cos(bend)+off*q*sin(bend))*k*a;
          const hang=-.23*q-1.15*drag+.086*sin(phase+size*15+3*t);
          stamp('sprig',root+dx,joint+dh,271*size*k*a,hang,q);
        }
      }
      if(s.found)chimes(o);
      const n=abs(z)>.025?24:7;
      for(let i=0;i<n;i++){
        const time=(t*.244+rand(x+i))%1, fade=sin(time*PI);
        const h=y-k*(863-922*time);
        const q=x+(rand(x+i+2.4)-.5)*k*1168+sin(4*t+94*i)*15;
        const wind=breeze(q,h,.17);
        if(i<7||abs(wind)>.03){
          c.save();c.translate(q+wind*166,h-wind*67);c.rotate(5*time+16*i+t);
          c.globalAlpha*=fade*(i>=7?clamp(abs(wind)*4):.76);
          c.fillStyle=i%3===0?'#fff4dc':i%2?'#e79dff':'#ffc5e4';
          c.beginPath();c.ellipse(0,0,6.3*abs(cos(phaseOf(i)))+.68,2.55,0,0,PI*2);c.fill();c.restore();
        }
      }
    }
    function phaseOf(i){return t*3.7+11*i;}
    const gardens=land.map((p,i)=>{
      const details=[],lanes=['loom','thread','bell'].includes(p.id);
      const density=p.type==='timber'?302:lanes?301:98;
      const n=['ice','snow','vault'].includes(p.type)?0:max(1,floor(p.w/density));
      for(let j=0;j<n;j++){
        const key=rand(i*121+j),x=p.x+p.w*(j+.26+.48*key)/n;
        if([918,G.boots,G.plume,...G.doors.map(d=>d.x)].some(n=>abs(n-x)<113))continue;
        const sample=rand(key*20);
        const type=p.type==='timber'?'trail':lanes?'oats':p.type==='vine'?'littlebell':
          sample<.18?'blueleaf':sample<.36?'daisy':sample<.6?'purple':sample<.7?'littlebell':'oats';
        details.push({x,y:p.y,type,key,w:lanes?45+25*key:type==='trail'?88+65*key:60+65*key});
      }
      return {p,details};
    });
    function cover(p,details){
      for(const a of details){
        const {x,y,key,w:width,type}=a;
        if(!inside(x,y,158))continue;
        const phase=t*2.72+x,stir=.065*sin(phase)+.033*cos(5*t+key);
        const hanging=type==='trail';
        const angle=hanging?.06*sin(phase/2)-.74*breeze(x,y+30,.07):
          stir+breeze(x,y-28,key*.11)*.81;
        if(!hanging){
          pool(c,x,y-3,.55*width,8,'#242111',.59);
          stamp(type,x,y+2,width,angle,key<.5?-1:1);
          if(width>91&&type!=='oats')stamp('oats',x+43,y,77,angle+.16*sin(t+x));
        }else stamp('trail',x,y+8,width,angle);
      }
      if(p.area==='Hush Hollow') {
        const size=81+36*rand(p.x);
        stamp('littlebell',p.x+42,p.y+3,size,.055*sin(t+p.x)+.58*breeze(p.x,p.y));
        glow(c,p.x+38,p.y-51,76,82,'#ffb96e',.46);
      }
      if(p.type==='vine'&&p.w>292){
        for(let i=0;i<4;i++){
          const x=p.x+p.w*(i+.38)/4;
          stamp('vineflower',x,p.y+12,76+19*i,-.69*breeze(x,p.y+60,.15)+.055*sin(t*2.1+x),i%2?-1:1);
        }
      }
    }
    function fringe(x,y){
      const puff=breeze(x,y-124), wind=s.wind;
      stamp('bud',x,y,112,sin(t*1.8)*.102+puff*.53);
      if(!wind||abs(wind.x-x)>1132)return;
      for(let i=0;i<23;i++){
        const age=t-wind.at-max(0,(x-wind.x)*wind.d)/1005-i*.019;
        if(age<0||age>1.78)continue;
        const alpha=sin(PI*age/1.78),m=x+wind.d*age*(250+144*rand(i));
        const n=y-82-rand(i*2.4)*age*149+26*sin(i*4.75+t*6);
        c.save();c.translate(m,n);c.rotate(.64*wind.d+.37*sin(2*t+i));
        c.globalAlpha*=alpha*.93;
        pool(c,0,-4,10,6,'#ffffd5',1);
        c.strokeStyle='#fdf6cf';c.beginPath();c.moveTo(0,8);c.lineTo(0,-4);c.stroke();c.restore();
      }
    }
    function cascade(){
      const {x,y}=G.doors[1],age=s.t-(s.open.falls??1e5);
      const ice=smooth(age/.59);
      // A frost front travels against the falling water. The two paintings
      // share the same fountain lip and lily pond, so nothing shifts at rest.
      const paint=key=>stamp(key,x,y+8,411,0,1,.95);
      if(ice<=0)paint('cascade');
      else if(ice>=1)paint('glacier');
      else {
        const front=y+77-ice*732;
        const edge=i=>front+12*sin(i*2.48)+23*sin(i*.47);
        for(const [side,key] of [[-1,'cascade'],[1,'glacier']]){
          c.save();c.beginPath();c.moveTo(x-230,front+side*799);
          for(let i=0;i<=46;i++)c.lineTo(x-230+10*i,edge(i)-side);
          c.lineTo(x+230,front+side*799);c.closePath();c.clip();
          paint(key);c.restore();
        }
        for(let i=0;i<16;i++){
          const j=16+.89*i;
          twinkle(c,x-230+10*j,edge(j),4+9*rand(i),t*3+i,'#f5fcff',.9);
        }
        glow(c,x,front,126,54,'#c0ffff',.88);
      }
      const push=breeze(x,y-87,.13);
      c.save();c.globalCompositeOperation='screen';
      for(let i=0;i<41&&ice<1;i++){
        const u=(rand(i)*10+t*(.74+.47*rand(i*4)))%1,h=y-453+425*u;
        const k=x+sin(3.1*i)*41+u*16*sin(5*t+4*i);
        pool(c,k+push*32*u,h,1+4*rand(k),18+48*rand(i),'#cefffe',.61*sin(PI*u)*(1-ice));
      }
      for(let i=0;i<40&&ice<1;i++){
        const r=(rand(i)+t*.81)%1,m=x+sin(i*4.31)*(35+r*174)+push*68*r;
        pool(c,m,y-24-sin(r*PI)*53*rand(i),3+r*9,3+7*r,'#c1ffff',(1-r)*.8*(1-ice));
      }
      pool(c,x,y-28,245,63,'#72e4ff',.57);
      c.restore();
      if(ice>0){
        for(let i=0;i<11;i++){
          const u=(rand(i)+t*.43)%1;
          twinkle(c,x+142*sin(i*3.44),y-42-421*rand(i),.01+18*sin(u*PI)**5,u,'#cdffff',ice);
        }
      }
    }
    function stream(x,y,lift){
      const z=t*1.24,wind=breeze(x,y,.19);
      for(let i=0;i<3;i++){
        const u=x+wind*(28+19*i);
        pool(c,u,y+1,177-i*23,14-i*3,'#3de7fa',.57);
        pool(c,u+39*sin(z+i),y-5,66,3,'#d7ffe8',.7);
      }
      if(lift>0)for(let i=0;i<39;i++){
        const a=(rand(i)+t*.88)%1;
        const u=x+cos(13*i)*(24+82*a)+wind*71*a,r=sin(a*PI);
        const h=y-r*lift*340*rand(i+1);
        pool(c,u,h,4+r*5,6+r*6,'#a2efff',.72);
        pool(c,u-1,h-3,2.7,3,'#e5ffff',.93);
      }
    }
    // Distinct landmarks for the three return journeys. The pendants they
    // restore also hang from living branches throughout the valley.
    function sanctuaries(){
      for(const [i,a] of w.ribbons.entries()){
        const p=byId[a.home],x=p.mx,y=p.y;
        if(!w.active(p)||!inside(x,y,484,635))continue;
        const k=a.got?smooth((t-(a.foundAt??-3))/.83):0;
        const base=x-81,wind=breeze(x,y-122);
        contact(c,cam,base,y,164,12);
        if(i===0){
          stamp('belfry',base,y+6,378);
          const u=base-2,h=y-230;
          stamp('wings',u,h,126,.31*t+3.4*k+wind*1.1);
          // Roof eaves carry two pendants. Their clappers lag behind the gust.
          for(const dir of [-1,1]){
            const v=base+dir*138;
            stamp('chime',v,y-187,73,-.15*sin(2.9*t+dir)-.72*breeze(v,y-123,.14));
          }
          if(k)vivid(c,u,h,k*52,'#ffd585',t);
        }else if(i===1){
          const lean=.035*breeze(base,y-220,.18);
          stamp('peartree',base,y+3,419,lean);
          // The sun glances off each facet at a slightly different instant.
          for(let j=0;j<5;j++){
            const dx=[-149,-102,88,144,123][j],dy=[145,253,221,322,137][j];
            const u=base+dx+lean*dy,h=y-dy+dx*lean;
            glow(c,u,h,53,56,'#fff4bf',.27+.32*k);
            const z=.5+.5*sin(t*3+j*2.63);
            twinkle(c,u-5,h-3,1+.74*z+z**5*(11+16*k),-.6,'#fffed3');
          }
          if(k)for(let j=0;j<16;j++){
            const f=(t*.3+rand(3.6*j))%1;
            const u=base+447*(rand(73+j)-.5)+sin(3*f+j)*37,h=y-11-f*445;
            pool(c,u,h,7,7,'#d4fdff',sin(PI*f)*k);
          }
        }else{
          stamp('shell',base,y+3,312);
          const h=y-114;
          // Three arcs emerge from the pearl and land in the basin.
          for(let j=0;j<3;j++){
            const dx=[-125,0,124][j];
            const m=(j===1?184:85)*k;
            if(!m)continue;
            for(let n=0;n<24;n++){
              const f=(t*1.12+rand(j*.2+3)+n/24)%1;
              const u=base+dx*f+3*sin(n*4+7*t)+wind*f*51;
              const v=h-16-(1-f)*42-4*m*f*(1-f);
              pool(c,u,v,10,11,'#0eafd5',.72*k);
              pool(c,u-1.8,v-1.3,5.3,6,'#eeffff',k);
            }
          }
          glow(c,base,h-52,85,70,'#fff1a7',.26+.46*k);
        }
        if(!k)continue;
        for(let j=0;j<8;j++){
          const f=x+(j-3.5)*57,flame=smooth((k-.062*j)*2.4);
          stamp(j%2?'littlebell':'purple',f,y+3,(63+j%3*14)*flame,.035*sin(t*3+j)+.6*breeze(f,y));
        }
      }
    }
    function props(){
      if(s.visit)sanctuaries();
      if(G.route)return G.route.props({c,cam,w,t,inside,stamp,fringe,wheel,stream,cascade,glow,contact,vivid});
      if(inside(918,660)){
        const a=smooth((t-(s.open.bud??1e6))/.54);
        const sway=.08*sin(t*2.35)+.66*breeze(918,572);
        contact(c,cam,918,660,52);
        stamp('closed',918,660,86,sway,1,1-a);
        stamp('flower',918,660,123+31*a,sway,1,a);
        if(a<1)vivid(c,918+96*sway,554,43,'#ffcd63',t);
      }
      if(inside(2130,567)){
        const angle=wheel();
        const lift=smooth((t-(s.open.wind??1e5))/.76);
        contact(c,cam,2130,567,59);
        stamp('post',2130,567,89);
        stamp('wings',2126,424,176,angle);
        if(lift)glow(c,2126,424,89,88,'#f7df81',.5);
        fringe(1977,567);fringe(2247,567);
      }
      if(inside(G.doors[1].x,G.doors[1].y,376,695))cascade();
      if(inside(15380,555)){
        stream(15380,555,smooth((t-(s.open.tide??1e5))/.92));
        contact(c,cam,15380,555,104);
        stamp('dolphin',15380,555,198);
        const r=t%2;
        twinkle(c,15404,393,9*sin(r*PI/2)**4+.02,r,'#9dedff',.94);
      }
      for(const [id,dx,type,size] of [
        ['rook',114,'house',117],['bud3',54,'bud',113],['arch',605,'house',101],
        ['goldbank',603,'perch',142],['nest',266,'nest',135],
        ['kite2',406,'perch',128],['peak',187,'mount',207],
      ]){
        const p=byId[id],x=p.x+dx,y=p.y;
        if(!inside(x,y)||!w.active(p))continue;
        contact(c,cam,x,y,size*.4);
        stamp(type,x,y+4,size,type==='bud'?breeze(x,y)*.73:0);
      }
      if(inside(30840,520,700)){
        const x=30866+31*cos(t*.84),y=300+22*sin(t*1.788);
        vivid(c,x,y,81,'#b8fbff',t);stamp('flake',x,y,92,.14*t);
        for(let i=0;i<33;i++){
          const r=(rand(i)+t*(.18+.09*rand(i)))%1;
          pool(c,x+sin(i*2.43)*423+24*sin(t+i),48+r*474,5.4,5,'#defaff',sin(PI*r)*.91);
        }
      }
    }
    function draw(view,light){
      v=view;cam=light;t=s.t;
      // The waterfall and trailing flowers lie behind walkable ledges.
      props();
      for(const o of w.grove){
        if(w.active(o.p)&&inside(o.x,o.y,345,600))tree(o);
      }
      for(const {p,details} of gardens){
        if(p.type==='spring'||!inside(p.mx,p.y,p.w/2+163,222)||p.when&&s.open[p.when]==null)continue;
        const life=p.when?t-s.open[p.when]:36;
        const k=smooth(life/.37);
        if(k<=0)continue;
        const offset=42*(1-k);
        if(k<1){c.save();c.globalAlpha=k;}
        art.bank(c,cam,p,offset);
        if(k<1)c.restore();
        if(life<1.13){
          const q=smooth(life/.61);
          glow(c,p.x+q*p.w,p.y,161,108,p.type==='ice'?'#9feaff':'#ffdb77',1-smooth(life-.13));
        }
        if(k>.96)cover(p,details);
      }
    }
    function loot(){
      if(!s.boots&&inside(G.boots,556)){
        const y=474+7*sin(t*2.86);
        contact(c,cam,G.boots,556,53);
        glow(c,G.boots,y,115,95,'#ffbc4d',.74);
        drawGoldenBoots(c,G.boots,y,t,.99);
      }
      if(s.thunder<=0&&s.t-s.featherAt>13&&inside(G.plume,520)){
        const y=413+12*sin(t*2.46);
        vivid(c,G.plume,y,78,'#ffb548',t);
        stamp('plume',G.plume,y,153,.15*cos(t*2.27));
      }
      for(const a of w.stars){
        if(a.got||(!a.pulled&&!inside(a.x,a.y,51))||!w.active(byId[a.home]))continue;
        const z=a.pulled?smooth((t-a.pulled)/.36):0;
        const x=a.x+(s.x-a.x)*z,y=a.y+(s.y-74-a.y)*z+5*sin(t*2.95+a.x)-sin(PI*z)*53;
        pool(c,x,y,27,28,'#d88117',.52);
        stamp('star',x,y,41,.13*sin(x*.1+2.39*t));
        if(sin(t*4+a.x)>.79)twinkle(c,x+9,y-7,9,.2,'#fffadb',.89);
      }
      for(const a of [...w.gems,...w.ribbons]){
        if(a.got||!inside(a.x,a.y,126)||!w.active(byId[a.home]))continue;
        const y=a.y+8*cos(t*2.11),heart=!!a.key;
        vivid(c,a.x,y,47,heart?'#ff927c':'#51ffb7',t);
        stamp(heart?'heart':'jewel',a.x,y,heart?114:58,.108*sin(t*2.3));
      }
    }
    return {draw,loot};
  }
  Object.assign(G,{rand,glow,contact,vivid,makeGrounds});
})(globalThis.Garden||={});
