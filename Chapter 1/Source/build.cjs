// Run 'node build.cjs' in the source folder to produce the offline game.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const assets={};
for(const name of fs.readdirSync(__dirname).filter(n=>n.endsWith('.png'))){
  assets[name]='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,name)).toString('base64');
}
for(const name of ['music','cave','bubble','ice','water','king']){
  const file='audio/'+name+'.mp3';
  assets[file]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
}
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
  const pre=name==='journey.js'?'window.assets='+JSON.stringify(assets)+';\n':'';
  return '<script>\n'+pre+read(name).replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
const out=path.resolve(__dirname,'..','Buttercup Downs.html');
fs.writeFileSync(out+'.tmp',html);
fs.renameSync(out+'.tmp',out);
console.log(out,fs.statSync(out).size,'bytes');
