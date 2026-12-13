// Run with Node to package the viewer and its artwork into one offline file.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const assets={};
for(const name of fs.readdirSync(__dirname).filter(n=>n.endsWith('.png'))){
  assets[name]='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,name)).toString('base64');
}
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
  const prefix=name==='three.min.js'?'/*\n'+read('three-LICENSE.txt')+'\n*/\nwindow.assets='+JSON.stringify(assets)+';\n':'';
  const code=read(name).replace(/<\/script/gi,'<\\/script');
  return '<script>\n'+prefix+code+'\n</script>';
});
const out=path.join(__dirname,path.basename(__dirname)==='Source'?'..':'.','Bubblebound.html');
fs.writeFileSync(out,html);
console.log(out,fs.statSync(out).size,'bytes');
