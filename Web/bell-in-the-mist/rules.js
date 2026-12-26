// Three puzzles made of the place itself. No lamps, levers or switches: a root
// takes hold, or Pebble does, and the ground moves to answer.
(function(G){
  'use strict';
  const {abs}=Math;
  // Four Feet. Each root ties two pieces together. R is the rock she stands on.
  // Two loops of three: one root in each loop would only do another's job.
  const ties=[['R',1],['R',2],[1,2],[2,3],[2,4],[3,4]];
  function tied(on){
    const seen=new Set(['R']);
    for(let more=true;more;){
      more=false;
      for(const [a,b] of on.map(i=>ties[i]))if(seen.has(a)!==seen.has(b)){seen.add(a).add(b);more=true;}
    }
    seen.delete('R');return seen;
  }
  const rooms=[
    {name:'Four Feet',goal:'Tie all four beds back to the rock',left:9470,right:10960,center:10290,floor:600,wide:1660,budget:4,home:'rock'},
    {name:'The Balance Trees',goal:'Find a way across the hanging stones',left:16900,right:19040,center:18090,floor:550,wide:2240,budget:0,home:'bal',
      bank:2,end:5,rest:[2,2,4,0,4],low:[0,0,4,0,0],pairs:[[0,1],[3,4]],fixed:[2],stones:['A','B','anvil','D','E'],exit:'top'},
    {name:'The Stair',goal:'Build a stair, and tie it to the bell',left:21060,right:22900,center:22190,floor:655,wide:2130,budget:3,home:'foot',
      bank:1,end:5,rest:[5,6,1],low:[0,1,0],pairs:[[1,2]],fixed:[],stones:['P','Q','S'],exit:'crag',roots:['w0','w1',null,'w3']}
  ];
  const mate=(b,i)=>{for(const [p,q] of b.pairs){if(p===i)return q;if(q===i)return p;}return -1;};
  // Where every stone wants to be, in notches. Two on one tree always balance.
  function wants(b,z){
    const goal=b.rest.map((r,i)=>i in z.lock?z.lock[i]:r),p=z.hold;
    if(p!=null&&!(p in z.lock)){
      goal[p]=b.low[p];
      const m=mate(b,p);if(m>=0)goal[m]=b.rest[p]+b.rest[m]-goal[p];
    }
    return goal;
  }
  // A waking root reaches out and takes the next stone once it is one notch
  // away. Its own end has to be steady first, or it has nothing to pull on.
  function grips(b,z,h){
    const caught=[],height=i=>i<0?b.bank:i===b.rest.length?b.end:h[i];
    for(let again=true;again;){
      again=false;
      for(const i of [...z.wait].sort((p,q)=>p-q)){
        const n=i+1;
        if(i>=0&&!(i in z.lock)||n in z.lock||abs(height(i)-height(n))>1.001)continue;
        z.lock[n]=Math.round(height(n));z.wait=z.wait.filter(k=>k!==i);caught.push(i);again=true;
        const m=n<b.rest.length?mate(b,n):-1;
        if(m>=0&&!(m in z.lock))z.lock[m]=b.rest[n]+b.rest[m]-z.lock[n];
      }
    }
    return caught;
  }
  // A short right answer for hints, tests and return visits.
  const answers=[[0,2,3,5],null,null];
  G.rooms=rooms;
  Object.assign(G,{ties,tied,mate,wants,grips,answers});
  if(typeof module==='object'&&module.exports)module.exports=G;
})(globalThis.Garden ||= {});
