const fs=require('node:fs'),path=require('node:path');
module.exports=(assets,level)=>{
 const read=name=>fs.readFileSync(path.join(__dirname,name));
 for(const file of ['buttons.png','charms.png','ruby-head.png','star-mantle.png','vault.png'])assets[file]='data:image/png;base64,'+read(file).toString('base64');
 // Check the speaker and caption against the take at build time. A script
 // edit must never silently play a different line from the same position.
 if(level){
   const chapters=require('./story.js')(level,level===4?require('../../Level 4/Source/moon.js'):null);
   for(const [scene,lines] of Object.entries(chapters))lines.forEach(([name,text],index)=>{
     const hash=require('node:crypto').createHash('sha256').update(name+'\n'+text).digest('hex').slice(0,8);
     const key=scene+'-'+index;
     const file='voices/'+level+'-'+key+'-'+hash+'.mp3';
     if(fs.existsSync(path.join(__dirname,file)))assets['voice/'+key]='data:audio/mpeg;base64,'+read(file).toString('base64');
     else console.warn('No matching take for '+file+' ('+name+'). Using captions.');
   });
 }
 const js=read('voice.js')+'\n;\n'+read('treasures.js')+'\n'+read('hollow.js');
 let css=read('controls.css').toString();
 for(const name of ['nunito','fraunces']){
   const bytes=read('fonts/'+name+'-latin-800-normal.woff2');
   css+='\n/* '+read('fonts/'+name+'-LICENSE.txt').toString()+' */\n'+
     '@font-face{font-family:'+name+';font-weight:800;font-display:swap;src:url(data:font/woff2;base64,'+bytes.toString('base64')+') format("woff2")}';
 }
 return {js:js+'\n'+read('hud.js'),css:css+'\n'+read('hud.css')};
};
