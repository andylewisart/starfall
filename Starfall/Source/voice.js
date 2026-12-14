// Only the current line and its successor need decoded audio. Use the same
// audio clock for playback and facial animation, including after a tab switch.
function makeStoryVoice(assets,ac,volume,music,muted){
 if(!ac)return null;
 let current,upcoming;
 const levels=new Map();
 function fetchLine(key){
   return fetch(assets[key]).then(response=>{
     if(!response.ok)throw Error(response.status);
     return response.arrayBuffer();
   }).then(bytes=>ac.decodeAudioData(bytes)).catch(()=>{
     console.warn('Unavailable dialogue',key);
     return null;
   });
 }
 function restore(){
   for(const [track,gain] of levels)track.volume=gain;
   levels.clear();
 }
 function stop(){
   const prev=current;
   current=null;
   if(prev?.source){
     prev.source.onended=null;
     prev.source.stop();
     prev.source.disconnect();
   }
   restore();
 }
 function play(scene,index){
   stop();
   const key='voice/'+scene+'-'+index;
   if(muted()||!assets[key])return;
   const line=current={key,loading:true};
   const pending=upcoming?.key===key?upcoming.buffer:fetchLine(key);
   const next='voice/'+scene+'-'+(index+1);
   upcoming=assets[next]?{key:next,buffer:fetchLine(next)}:null;
   pending.then(buffer=>{
     if(current!==line)return;
     if(!buffer||muted()){current=null;return}
     const source=ac.createBufferSource();
     source.buffer=buffer;
     source.connect(volume);
     // Preserve the harbor's two-track blend and the position of each song.
     for(const track of Object.values(music)){
       levels.set(track,track.volume);
       track.volume*=.34;
     }
     line.loading=false;
     line.source=source;
     line.start=ac.currentTime;
     source.onended=()=>{
       source.disconnect();
       if(current===line){line.ended=true;line.source=null;restore()}
     };
     source.start();
   });
 }
 function frame(){
   if(!current)return null;
   if(current.ended)return {beat:1,mouth:0};
   if(current.loading||ac.state!=='running')return {beat:0,mouth:0,waiting:true};
   const {buffer}=current.source;
   const time=Math.max(0,ac.currentTime-current.start);
   const pcm=buffer.getChannelData(0);
   const first=Math.floor(time*buffer.sampleRate);
   const end=Math.min(pcm.length,first+Math.ceil(.04*buffer.sampleRate));
   let sum=0;
   for(let i=first;i<end;i++)sum+=pcm[i]*pcm[i];
   const rms=Math.sqrt(sum/Math.max(1,end-first));
   const mouth=Math.min(1,Math.pow(Math.max(0,rms-.004)*9,.65));
   return {beat:Math.min(1,time/buffer.duration),mouth};
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&current)ac.suspend();
   else if(current&&!muted())ac.resume();
 });
 return {play,stop,frame,get locked(){return !muted()&&ac.state==='suspended'},get audible(){return !muted()}};
}
