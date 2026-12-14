const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const chapters=require('./story.js');
const moon=require('../../Level 4/Source/moon.js');

test('Every chapter has a matching recording for each speaker and caption',()=>{
 for(let level=1;level<=4;level++){
   const assets={};
   require('./controls.cjs')(assets,level);
   for(const [scene,lines] of Object.entries(chapters(level,moon))){
     lines.forEach(([who,text],index)=>{
       const track=assets['voice/'+scene+'-'+index];
       assert.ok(track?.startsWith('data:audio/mpeg;base64,')&&track.length>1000,
         'Missing take in Level '+level+' for '+who+' — '+text);
     });
   }
 }
});

test('Skipping a pending line cancels it and replay restores the music mix',async()=>{
 const requests=[],sources=[];
 const page={
   document:{addEventListener(){}},
   fetch:()=>new Promise(resolve=>requests.push(()=>resolve({ok:true,arrayBuffer:()=>new ArrayBuffer(8)})))
 };
 vm.runInNewContext(readFileSync(path.join(__dirname,'voice.js'),'utf8'),page);
 const music={sea:{volume:.1},harbor:{volume:.23}};
 const audio={
   state:'running',currentTime:0,
   decodeAudioData:()=>({sampleRate:100,duration:1,getChannelData:()=>new Float32Array([.1,.1,.1,.1])}),
   createBufferSource:()=>({connect(){},disconnect(){},start(){sources.push(this)},stop(){this.stopped=true}})
 };
 let muted=false;
 const player=page.makeStoryVoice({'voice/0-0':'a','voice/0-1':'b'},audio,{},music,()=>muted);
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 player.play(0,0);
 player.play(0,1);
 requests[1]();await settle();
 requests[0]();await settle();
 assert.equal(sources.length,1);
 assert(player.frame().mouth>0);
 assert(music.harbor.volume<.23);
 player.play(0,1);
 assert(sources[0].stopped);
 requests[2]();await settle();
 assert.equal(sources.length,2);
 sources[1].onended();
 assert.equal(player.frame().mouth,0);
 assert.equal(music.sea.volume,.1);
 assert.equal(music.harbor.volume,.23);
 player.play(0,0);
 player.stop();
 requests[3]();requests[4]();await settle();
 muted=true;player.play(0,0);await settle();
 assert.equal(player.frame(),null);
 assert.equal(sources.length,2);
});
