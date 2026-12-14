// Keep keycaps in fixed slots, including the keys held through a swap.
function makeGuide(panel){
 const list=panel.querySelector('ol');
 let previous='';
 return function update(run,mode,key,down){
   const {s}=run,{x,lit,ramp,type}=s;
   const touch=mode==='touch',ice=type==='ice',pip=type==='bubble';
   const right=key('right'),swap=touch?'Tap':'Q';
   const freeze=['Freeze',key('cast')],frost=['Frost',touch?'Tap':'2'],pick=['Pip',swap];
   const skate=['Skate',right,true],float=['Float',touch?'Pip':'E',true];
   const land=['Land','Let go'],bounce=['Bounce',touch?'Pip':'E'];
   let steps,at,carry=-1;
   if(run.sequence){
     ({steps,at,carry=-1}=run.sequence(mode,key));
   }else if(!s.cleared&&!s.finish){
     if(s.deep){
       const lock=run.dive.next();
       if(lock){
         steps=[frost,['Swim',right],['Line up',touch?'Up/Down':key('jump')+' '+key('down')],freeze,pick,['Burst',touch?'Burst':'E']];
         at=lock.ice?(pip?5:4):!ice?0:lock.x-x>445?1:!run.dive.aligned(lock)?2:3;
       }
     }else if(!lit.has('crossed')){
       steps=[['Run',right],freeze,skate,['Pick Pip',swap],float,land];
       const frozen=lit.has('ice'+ramp.start);
       at=ramp.flying?(x>2450?5:pip?4:3):frozen?2:run.target()?.kind==='ford'?1:0;
       if(at===3||at===4)carry=2;
     }else if(x>=4510&&x<6810){
       steps=[frost,freeze,skate,pick,float,land];
       at=!lit.has('ice5160')?(ice?1:0):x<5600?2:!pip?3:x<6730?4:5;
       if(at===4)carry=2;
     }else if(x>=6810&&x<14070&&!s.obstacles.every(o=>o.gone)){
       steps=[pick,bounce,['Feather','Touch'],['Run',right,true]];
       at=s.thunder?3:!pip?0:s.spent?2:1;
     }else if(x>=15110&&s.bells<2){
       const bell=s.room.targets.find(o=>o.kind==='bell'&&o.left);
       const frozen=lit.has(bell.anchor===16290?'ice15850':'ice17520');
       steps=[frost,freeze,pick,['Line up',touch?'◀ ▶':key('left')+' '+right],bounce];
       at=!frozen?(ice?1:0):!pip?2:Math.abs(x-bell.x)>105?3:4;
     }
   }
   const held=carry>=0&&down('right');
   if(carry>=0&&!held)at=carry;
   const state=steps?JSON.stringify([steps,at,held,carry]):'';
   if(state===previous)return;
   previous=state;list.hidden=!steps;
   if(!steps)return;
   list.innerHTML=steps.map(([label,button,hold],i)=>{
     const continuing=held&&i===carry;
     const done=i<at&&!continuing;
     const status=continuing?'held':done?'done':i===at?'current':'later';
     return '<li class="'+status+'"'+(i===at?' aria-current="step"':'')+'>'+
       '<span>'+(done?'✓ ':'')+label+'</span><div>'+(hold?'Hold ':'')+'<kbd>'+button+'</kbd></div></li>';
   }).join('');
 };
}
