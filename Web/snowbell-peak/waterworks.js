// Water follows the installed copper pipes. Use exactly the same flow for
// the animated streams, hint search, progress and spillway interlock.
(function(G){
  'use strict';
  const high=242,low=420;
  function valves(b,v){
    const lit=v.map(Boolean);
    return {lit,solved:lit.every(Boolean)};
  }
  // A switch exchanges the two channels. Valve height is independent of
  // water level, so the family can look ahead before changing a connector.
  function follow(b,v){
    const row=[high,low],hit=[],lit=[];
    const path=[[b.center-650,low]],routes=[];
    let level=1;
    for(const q of b.columns){
      const {i,x,type}=q;
      const inlet=level;
      if(type==='l'){
        path.push([x,row[level]]);
        lit[i]=level===1-v[i];
      }else{
        path.push([x-62,row[level]]);
        if(v[i])level=1-level;
        path.push([x+62,row[level]]);
        lit[i]=true;
      }
      routes.push([inlet,level]);
      b.drops.forEach((d,j)=>{if(i===d.after)hit[j]=level===d.row;});
    }
    path.push([b.center+635,row[level]]);
    return {path,routes,lit,stars:hit,hit:!level,solved:!level&&lit.every(Boolean)&&hit.every(Boolean)};
  }
  function room(name,goal,center,layout,initial,budget,clues,drops=[]){
    const mill=center===5400;
    const step=layout.length===6?182:210;
    return {
      name,goal,center,left:center-800,right:center+800,floor:660,
      trace:mill?valves:follow,states:2,layout,initial,budget,clues,drops,
      nouns:{l:'valve ',m:'switch '},
      positions:Array.from(layout,(_,i)=>(i-(layout.length-1)/2)*step),
      at(q,v){
        return {x:q.x,y:mill?338:q.type==='m'?331:v[q.i]?high:low};
      }
    };
  }
  G.route.rooms=[
    room('Millrace','Open all five blue valves',5400,'lllll',[0,1,1,1,0],4,
      ['Blue drops mean open. Follow the tiny chains between the valves.',
       'A valve flips itself and both neighbors. The ends move just two.']),
    room('Two Rivers','Fill both drops and reach the lake',13900,'mmmmm',[0,0,0,0,0],4,
      ['Water runs from left to right. Both drops need a drink.',
       'A crossed switch changes lanes. Keep water away from the cottage.'],
      [{x:-315,after:0,row:0},{x:105,after:2,row:1}]),
    room('The Spillway','Fill every drop and reach the lake',20750,'mlmlml',[0,1,1,1,0,1],6,
      ['Blue through all five drops. Finish at the lake on the upper pipe.',
       'Switches steer the water. Linked valves move up and down together.'],
      [{x:-347,after:0,row:0},{x:16,after:2,row:1}])
  ];
})(globalThis.Garden);