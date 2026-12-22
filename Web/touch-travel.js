// A tap is a destination in the world, separate from held keys and fingers.
// Feed the usual steering and jump physics. Never spend a spell to move.
function makeTapTravel(button){
  let goal=null;
  const steering=held=>held.has('left')||held.has('right');
  function clear(){goal=null;}
  // Capture keeps the original button as the event target. Let the thumb
  // roll to the other arrow without lifting or touching a spell.
  function slide(e,current){
    if(e.pointerType!=='touch'||(current!=='left'&&current!=='right'))return;
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    const next=b?.dataset.key||b?.dataset.act;
    if(next!==current&&(next==='left'||next==='right'))return next;
  }
  function tap(world,point){
    const {s,held}=world;
    if(s.miss||s.done||s.stun>0)return;
    const manual=steering(held);
    const sign=Math.sign(point.x-s.x);
    const step=manual||!sign||!s.floor?null:world.tapLanding(point,sign);
    const jump=manual||!!step||point.y<s.y-52;
    const x=step?Math.max(step.left+32,Math.min(point.x,step.right-32)):point.x;
    const dx=x-s.x;
    // Tapping straight above her is a vertical jump. With an arrow down,
    // the thumb on that arrow owns the direction, even after landing.
    goal=manual||Math.abs(dx)<32?null:{
      x,sign,room:s.room,until:s.t+Math.abs(dx)/300+1
    };
    function hop(){
      if(held.has('jump'))return;
      world.press('jump');
      world.release('jump');
    }
    // Only a tap on a real, adjacent landing gets a run-up. The sky is
    // always immediate. One gesture cannot queue a second jump or power.
    function planJump(landing){
      const runway=landing?Math.min((landing.edge-s.x)*sign-18,Math.abs(x-s.x)-218,landing.maxRun??Infinity):0;
      if(goal&&runway>12){
        goal.takeoff=s.x+sign*runway;
        goal.hop=hop;
      }else hop();
    }
    if(jump)planJump(step);
    else if(goal&&s.floor){
      // A short ledge can overhang the runway. After walking down, check
      // the same destination once, from the ground now under her feet.
      goal.from=s.floor;
      const height=s.y;
      goal.onDrop=()=>{
        if(s.y<=height)return;
        const next=world.tapLanding(point,sign);
        if(next)planJump(next);
      };
    }
    // A brief glint on the painted key acknowledges a tap before the
    // run-up finishes. No marker covers the target or intercepts input.
    if(button&&(jump||goal)){
      button(jump?'jump':sign<0?'left':'right')?.animate?.([
        {filter:'brightness(1.65) drop-shadow(0 0 6px #ffe496)'},{}
      ],{duration:270,easing:'ease-out'});
    }
  }
  function direction(s,held,brake){
    if(!goal)return 0;
    const remaining=(goal.x-s.x)*goal.sign;
    const v=Math.max(0,s.vx*goal.sign);
    // Let go early enough to coast to the tap, including while airborne.
    if(steering(held)||s.stun>0||s.miss||s.done||s.room!==goal.room||
       s.t>=goal.until||remaining<=Math.max(5,v*v/(2*brake))){
      clear();
      return 0;
    }
    if(goal.onDrop){
      if(s.vy<0)goal.onDrop=null;
      else if(s.floor&&s.floor!==goal.from){
        goal.onDrop();
        goal.onDrop=null;
      }
    }
    if(goal.hop){
      if(!s.floor)goal.hop=null;
      else if((s.x-goal.takeoff)*goal.sign>=0){
        goal.hop();
        goal.hop=null;
      }
    }
    return goal.sign;
  }
  return {tap,direction,clear,slide};
}
if(typeof module!=='undefined')module.exports=makeTapTravel;
