// Each cast changes one small, inspectable system. The hint search, the beam
// on screen, and the win check all use the same transition and light trace.
(function (G) {
  'use strict';
  const rows = [434, 230]; // distances above the garden path, high then low
  const rooms = G.route?.rooms||[
    {name:'Rootsong', center:5480, floor:660, left:4700, right:6280,
      goal:'Open all five lanterns', layout:'lllll', positions:[-430,-215,0,215,430],
      initial:[0,1,0,1,0], budget:3,
      clues:['Watch the vines on either side of a lantern.',
        'One spark flips a lantern and its neighbors. Try an end.']},
    {name:'Sun Thread', center:12420, floor:660, left:11620, right:13220,
      goal:'Light both stars and the sunflower', layout:'mmmm', positions:[-408,-136,136,408],
      initial:[0,1,1,0], budget:5, source:-637, exit:637,
      stars:[{x:-272,after:0,row:0},{x:272,after:2,row:1}],
      clues:['Follow the beam from the left. Where does it first miss a star?',
        'Flat lets light pass. Tilt the mirrors up or down.']},
    {name:'The Sky Bell', center:18760, floor:660, left:17960, right:19560,
      goal:'Shine through four lanterns into the bell', layout:'lmllml', positions:[-493,-320,-147,26,199,372],
      initial:[1,2,0,1,2,0], budget:5, source:-665, exit:600, stars:[],
      clues:['Pebble lifts open lanterns. Can you light all four?',
        'Vines cross the mirrors. Try one staircase up.']}
  ];
  for (const board of rooms) {
    board.columns = Array.from(board.layout,(type,i)=>({
      x:board.center+board.positions[i], i, type,
      name:(board.nouns?.[type]||(type==='l'?'lantern ':'mirror '))+(1+Array.from(board.layout.slice(0,i)).filter(ch=>ch===type).length)
    }));
    const flowers=board.columns.filter(q=>q.type==='l');
    board.flowers=flowers.map(q=>q.i);
    for (const [i,q] of flowers.entries()) {
      q.linked=flowers.slice(Math.max(0,i-1),i+2).map(r=>r.i);
    }
  }
  function next(b,values,i) {
    const out=values.slice(), q=b.columns[i];
    if(q.type==='l') for(const j of q.linked) out[j]^=1;
    else out[i]=(values[i]+1)%(b.states||3);
    return out;
  }
  function where(b,v,i) {
    const q=b.columns[i];
    if(b.at)return b.at(q,v);
    return {x:q.x,y:b.floor-(q.type==='m'?332:b===rooms[0]?219:rows[1-v[i]])};
  }
  function read(b,v) {
    if(b.trace)return b.trace(b,v);
    if (b===rooms[0]) return {lit:v.map(Boolean),solved:v.every(Boolean)};
    const path=[[b.center+b.source,b.floor-rows[1]]], lit=v.map(()=>false);
    const stars=b.stars.map(()=>false);
    let row=1,block=-1;
    for(const {x,i,type} of b.columns) {
      path.push([x,b.floor-rows[row]]);
      if(type==='l') {
        lit[i]=row===1-v[i];
      } else {
        lit[i]=true;
        if(v[i]) {
          row+=v[i]===1?-1:1;
          if(row<0 || row>1) {
            path.push([x,b.floor-(row<0?535:140)]);
            block=i;break;
          }
          path.push([x,b.floor-rows[row]]);
        }
      }
      b.stars.forEach((star,k)=>{if(star.after===i)stars[k]=star.row===row;});
    }
    if(block===-1)path.push([b.center+b.exit,b.floor-rows[row]]);
    const hit=block===-1&&row===0;
    return {path,block,lit,stars,hit,solved:hit&&stars.every(Boolean)&&lit.every(Boolean)};
  }
  // Reachable state space is tiny (at most 144). Breadth first search
  // also handles spending a cast on a reversible but unhelpful move.
  function solve(b,v) {
    const seen=new Set([v.join('')]), queue=[{state:v,steps:[]}];
    for(let k=0;k<queue.length;k++){
      const {state,steps}=queue[k];
      if(read(b,state).solved)return steps;
      for(const {i} of b.columns){
        const value=next(b,state,i), key=value.join('');
        if(seen.has(key))continue;
        seen.add(key);queue.push({state:value,steps:steps.concat(i)});
      }
    }
    return null;
  }
  function puzzle(id) {
    const b=rooms[id];
    const p={id,b,v:b.initial.slice(),history:[],done:false,at:-100,solvedAt:-100,hints:0};
    function refresh(time) {
      p.at=time;p.trace=read(b,p.v);p.done=p.trace.solved;
      if(p.done)p.solvedAt=time;
      p.left=b.budget-p.history.length;
      p.guide=-1;
    }
    p.cast=(i,time)=>{
      if(!Number.isInteger(i)||!b.columns[i]||p.left===0||p.done)return false;
      p.history.push({values:p.v,index:i});
      p.v=next(b,p.v,i);refresh(time);return true;
    };
    p.undo=time=>{
      if(!p.history.length||p.done)return false;
      p.v=p.history.pop().values;refresh(time);return true;
    };
    p.reset=time=>{
      if(p.done)return false;
      p.history=[];p.v=b.initial.slice();refresh(time);return true;
    };
    p.hint=()=>{
      if(p.done)return 'The way ahead is open.';
      if(p.hints<b.clues.length)return b.clues[p.hints++];
      const answer=solve(b,p.v);
      if(!answer||answer.length>p.left)return 'Try Undo. You need one of those sparks back.';
      const q=b.columns[answer[0]];
      p.guide=q.i;
      if(b.trace)return 'Try '+q.name+' from the left. '+(q.type==='l'?'Watch the linked valves.':'Follow the blue water.');
      return 'Try '+q.name+' from the left. '+(q.type==='l'?'Watch the other lanterns.':'Follow the new ray.');
    };
    p.snapshot=()=>p.history.map(h=>h.index);
    refresh(-100);
    return p;
  }
  Object.assign(G,{rooms,rows,next,where,read,solve,puzzle});
})(globalThis.Garden ||= {});
