// Materials have world coordinates. This simulation knows about ground and
// water surfaces, but nothing about a route, a kettle, an exit or a hero.
function makeElementField(width,emit=()=>{},wave){
  const {abs,min,max,hypot,exp}=Math,limit=(v,a,b)=>min(b,max(a,v));
  const patches=[],links=[],pending=[];
  let serial=0,clock=0;
  const clear=()=>{patches.length=links.length=pending.length=serial=0};
  const solid=p=>p.type==='light'||p.type==='ice'||p.type==='platform';
  // A spill freezes downstream from its source. A still pool freezes out
  // from the point of impact. Share the moving edge with the renderer.
  const radius=p=>solid(p)&&!p.crest&&p.type!=='platform'?p.r*Math.sqrt(limit((clock-p.born)/.32,0,1)):p.r;
  const center=(p,r=radius(p))=>p.grade?p.x-p.r+r:p.x;
  const freezeDelay=(p,dx)=>.32*(p.grade ? .5+.5*dx/p.r : dx/p.r)**2;
  function at(id){return id==null?null:id<0?links[-id-1]:patches.find(p=>p.id===id)}
  function top(p,x){
    if(p.grade)return p.y+(x-p.x+p.r)*p.grade;
    if(p.link){
      const u=limit(.5+(x-p.x)/(2*p.r),0,1);
      return p.startY+(p.endY-p.startY)*u-p.rise*4*u*(1-u);
    }
    if(!p.crest)return p.y+(p.type==='light'?19:p.type==='ice'?6:0)*((x-p.x)/p.r)**2;
    const fraction=min(1,.5+.5*(x-p.x)*p.dir/p.r);
    return p.base-wave.drop(fraction)*p.scale;
  }
  function slope(p,x){
    return Math.atan((top(p,x+1)-top(p,x-1))*.5);
  }
  // Gold can close a modest gap between two light anchors. Check the nearest
  // anchor on either side, never a more distant one behind it. A vertical
  // climb or a long open stretch still needs lift or speed.
  function neighbors(p){
    const pair=[null,null];
    for(const q of patches){
      if(q===p||q.type!=='light')continue;
      const i=q.x>p.x?1:0;
      if(!pair[i]||abs(q.x-p.x)<abs(pair[i].x-p.x))pair[i]=q;
    }
    return pair.filter(q=>{
      if(!q)return false;
      const gap=abs(q.x-p.x)-p.r-q.r;
      return gap>0&&gap<=410&&abs(q.y-p.y)<=16+gap*.33;
    });
  }
  // Links have their own negative ids. They cost no extra material slots,
  // can't be targeted again and remain walkable after later casts and retries.
  function join(p,t){
    for(const q of neighbors(p)){
      const [a,b]=p.x<q.x?[p,q]:[q,p];
      const left=a.x+a.r-26,right=b.x-b.r+26;
      const startY=top(a,left),endY=top(b,right);
      links.push({id:-links.length-1,link:true,type:'light',from:p.id,to:q.id,x:(left+right)/2,r:(right-left)/2,
        startY,endY,rise:min(25,(right-left)*.07),dir:p===a?1:-1,
        born:t+.29,duration:.15+(right-left)/1300});
    }
  }
  // Painting and support share the same advancing front of light.
  const litLength=p=>2*p.r*limit((clock-p.born)/p.duration,0,1);
  function support(x,before,after,walk=false){
    let best=null;
    function consider(p){
      const y=top(p,x);
      if(walk?abs(y-after)>13:y>after||y<before-3)return;
      if(!best||y<best.y)best={id:p.id,type:p.type,y};
    }
    for(const p of patches){
      if(!solid(p))continue;
      if(p.crest){
        const along=p.r+p.dir*(x-p.x);
        if(along>2*p.r||along< -159*p.scale||abs(along)>(clock-p.born)*p.r*wave.rate*2)continue;
      }else{
        const r=radius(p);
        if(abs(x-center(p,r))>r)continue;
      }
      consider(p);
    }
    for(const p of links){
      if(clock<=p.born||abs(x-p.x)>p.r||p.r+(x-p.x)*p.dir>litLength(p))continue;
      consider(p);
    }
    return best;
  }
  function target(kind,who,grounds,point){
    const {x,y,face}=who;
    const direction=point&&abs(point.x-x)>24?Math.sign(point.x-x):face;
    const reach=kind==='gold'?890:660;
    const ahead=kind==='water'?182:kind==='ice'?310:426;
    const aim=point||{x:x+ahead*direction,y};
    const canReach=(px,py)=>hypot(px-x,(py-y)*.8)<=reach;
    const inFront=px=>(px-x)*direction>=-35;
    const eligible={fire:['wet','ice','wave'],gold:['mist'],ice:['wet','mist','wave'],luck:['mist']}[kind]||[];
    let match=null,score=Infinity;
    for(const p of patches){
      if(!eligible.includes(p.type)||!inFront(p.x+p.r*direction*.69))continue;
      // A broad cloud is still in reach when its nearer droplets are.
      const hitX=p.type==='mist'?limit(x,p.x-.74*p.r,p.x+.74*p.r):p.x;
      if(!canReach(hitX,p.y))continue;
      const d=hypot(max(0,abs(p.x-aim.x)-p.r*.78),p.y-aim.y);
      if(point&&d>(p.crest?161:119))continue;
      if((kind==='fire'||kind==='ice')&&p.id===who.foot&&!point)continue;
      const cost=point?d:hypot(p.x-x,p.y-y);
      if(cost<score){score=cost;match=p}
    }
    const shot=(material,px,py,id)=>({kind,material,x:px,y:py,id,dir:direction});
    if(match){
      const result=shot(match.type,match.x,match.y,match.id);
      if(match.crest&&kind==='ice'){
        result.x=match.x-match.dir*match.r*.88;result.y=top(match,result.x);
      }
      return result;
    }
    if(kind==='luck'||kind==='gold')return null;
    let best=null;
    for(const g of grounds){
      if(kind!=='water'&&g.type!=='water')continue;
      const left=g.left+12,right=g.right-12;
      if(right<left)continue;
      const px=limit(aim.x,left,right);
      if(!canReach(px,g.y)||!inFront(px))continue;
      if(point&&(abs(aim.x-px)>57||abs(aim.y-g.y)>167))continue;
      if(!point&&kind!=='water'&&abs(px-x)<70)continue;
      if(!point&&kind==='water'&&abs(px-x)<45)continue;
      const cost=hypot(px-aim.x,(g.y-aim.y)*(point?1:.2));
      if(cost<score){
        score=cost;best=shot(g.type,px,g.y);
        best.bounds=[g.left,g.right];
      }
    }
    return best;
  }
  function cast(action,t){
    if(!action)return;
    const wait=action.kind==='gold'?.23:.18;
    pending.push({...action,when:t+wait});
  }
  function apply(a,t){
    let p=a.id?patches.find(el=>el.id===a.id):null;
    // Rapid switches cannot convert the same droplet twice.
    if(a.id&&(!p||p.type!==a.material))return;
    const type=a.kind==='water'&&a.material==='water'?'wave':
      {gold:'light',fire:'mist',ice:'ice',water:'wet'}[a.kind];
    if(!type)return;
    if(type==='wave'){
      // A single body of moving water can only have one crest at a point.
      const w=a.bounds[1]-a.bounds[0],r=min(w*.43,wave.run*.411);
      const cx=limit(a.x,a.bounds[0]+r,a.bounds[1]-r);
      const overlaps=patches.filter(q=>q.crest&&abs(q.x-cx)<q.r+r&&q.base===a.y);
      if(overlaps.some(q=>q.type==='ice')){emit('occupied');return}
      // Recast on moving water to raise the next curl where you aimed.
      for(const q of overlaps)patches.splice(patches.indexOf(q),1);
      if(patches.length>=32){emit('full');return}
      p={id:++serial,x:cx,type,base:a.y,r,born:t,crest:true,raised:t,dir:a.dir,scale:r*2/wave.run};
      p.y=top(p,cx);patches.push(p);emit('puddle',p);
      return;
    }
    if(p?.type==='wave'&&type==='ice'){
      p.type='ice';p.born=t;emit('frost',a);return;
    }
    if(!p){
      p=patches.find(el=>el.type===type&&abs(el.x-a.x)<(type==='wet'?70:85)&&abs(el.base-a.y)<9);
      if(p){
        if(type==='mist'){p.r=min(288,p.r+31);p.heated=t}
        return;
      }
      // Full scenes keep existing footholds. A predictable reset is safer
      // than removing a platform under a player to make room for a new one.
      if(patches.length>=32){emit('full');return}
      p={id:++serial,x:a.x,y:a.y};
      patches.push(p);
    }
    const air=p.type==='mist',base=p.y,oldR=p.r;
    p.crest=false;
    Object.assign(p,{type,base,source:p.x,born:t,heated:t,vx:0,push:-10,drift:0});
    if(type==='wet'){
      p.r=min(126,(a.bounds[1]-a.bounds[0])/2);
      p.x=limit(p.x,a.bounds[0]+p.r,a.bounds[1]-p.r);
    }else if(type==='mist'){
      p.r=173;p.y=base-14;
    }else if(type==='ice'){
      // A frozen cloud fans out into a runway with room for a skating start.
      p.r=air?min(356,oldR+68):a.id?127:214;
      p.y=air?base:base-(a.id?24:35);
    }else{
      p.r=oldR;
      join(p,t);
    }
    emit(({light:'reveal',ice:'frost',mist:'boil',wet:'puddle'})[type],p);
  }
  function tick(t,dt,heating,wind){
    clock=t;
    for(let i=0;i<pending.length;){
      if(pending[i].when>t){i++;continue}
      apply(pending.splice(i,1)[0],t);
    }
    for(const p of patches){
      if(p.type!=='mist')continue;
      const age=t-p.born;
      if(heating&&abs(heating.tx-p.source)<90&&abs(heating.ty-p.base)<50){
        p.heated=t;p.r=min(288,p.r+dt*78);
      }
      // Use the exact pressure that bends the reeds and ruffles the river.
      // One gust can move multiple clouds. Solid surfaces never move.
      const force=wind?.pressure(p.x)||0;
      if(force){p.vx=limit(p.vx+force*1700*dt,-830,830);p.push=t}
      const decay=exp(-2.23*dt);
      p.x=limit(p.x+p.vx*(1-decay)/2.23,70,width-70);
      p.vx*=decay;
      p.drift=min(72,p.drift+dt*abs(p.vx)*.092);
      // The first cloud rises quickly, then comes to rest. A slow reader
      // can still use it. Gold catches it at its current altitude.
      p.y=max(p.minY??172,p.base-14-117*(1-exp(-4.1*age))-82*(1-exp(-.94*age))-p.drift);
    }
  }
  return {patches,links,clear,at,top,slope,radius,center,freezeDelay,litLength,neighbors,target,cast,tick,support,inFlight:()=>pending.length>0};
}
if(typeof module!=='undefined')module.exports=makeElementField;
