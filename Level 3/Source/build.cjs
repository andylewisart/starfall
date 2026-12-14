// Build a self-contained offline chapter with no network dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const src=(area,name)=>path.join(root,area,'Source',name);
const read=(area,name)=>fs.readFileSync(src(area,name),'utf8');
const assets={};
const controls=require('../../Starfall/Source/controls.cjs')(assets,3);
for(const [area,parts] of [
 ['Level 3','springs rapids pacific belfry'],['Level 2','trail'],
 ['Windfall','expressions cast-hero cast-dragon cast-ice cast-water relics night thunderplume tide-props'],
 ['Terrain','compact vale winter piers watchers']
]){
 for(const item of parts.split(' ')){
   const f=item+'.png';assets[f]='data:image/png;base64,'+fs.readFileSync(src(area,item==='pacific'?'bay.png':f)).toString('base64');
 }
}
for(const item of ['river','buttercup','undertow','thunder','bubble',
  ...'jump land skid wand unlock frost icebridge icejump bump waterfree watercall splash surf jet frostcall waterfinish owlShot owlHit owlCharge miss star pop pip roots stone oak deflect'.split(' ').map(f=>'foley/'+f)]){
 assets[item]='data:audio/mpeg;base64,'+fs.readFileSync(src('Windfall','audio/'+item+'.mp3')).toString('base64');
}
const scripts=[];
for(const [area,list] of [['Starfall','story team platforms map patrols'],['Terrain','ledges watchers'],['Windfall','actors night relics foley prism talk'],['Level 3','dive river paint guide game']]){
 for(const file of list.split(' '))scripts.push(read(area,file+'.js'));
}
const css=[read('Level 2','game.css'),read('Starfall','story.css'),read('Starfall','map.css'),read('Starfall','team.css'),read('Level 3','guide.css')].join('\n');
scripts.unshift(controls.js);
const html=read('Level 3','index.html').replace('/*style*/',()=>controls.css+'\n'+css).replace('/*game*/',()=>'const assets='+JSON.stringify(assets)+';\n'+scripts.join('\n;\n').replace(/<\/script/gi,'<\\/script'));
const out=path.join(__dirname,'../Silvercurrent Run.html');
fs.writeFileSync(out+'.tmp',html);fs.renameSync(out+'.tmp',out);console.log(out,fs.statSync(out).size);
