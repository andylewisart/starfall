// Run node "Level 2/Source/build.cjs" from any directory. No package install needed.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../..');
const wind=path.join(root,'Windfall/Source');
const read=(p,dir=__dirname)=>fs.readFileSync(path.join(dir,p),'utf8');
const assets={};
const controls=require('../../Starfall/Source/controls.cjs')(assets,2);
for(const [dir,names] of [
  ['Terrain','compact winter vale watchers piers'],
  ['Windfall','expressions cast-hero cast-dragon cast-ice relics night mill icefall'],
  ['Level 2','snowbell summit glacier foothills canopy ridge trail bluff lakeshore village homestead cascade frozen']
]){
  for(const name of names.split(' '))assets[name+'.png']='data:image/png;base64,'+fs.readFileSync(path.join(root,dir,'Source',name+'.png')).toString('base64');
}
for(const name of ['first-snow','lantern-wood','snowtrack']){
 assets[name]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(__dirname,name+'.mp3')).toString('base64');
}
for(const name of ['buttercup','bubble','three-bubbles-up','broken-crown','river',
 ...'wand jump skid land oak roots stone star frost pop kick deflect unlock portalEnter miss pip icebridge icefree owlCharge owlShot owlHit bump'.split(' ').map(n=>'foley/'+n)]){
 assets[name]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(wind,'audio',name+'.mp3')).toString('base64');
}
const scripts=['actors','relics','night','foley','talk'].map(n=>read(n+'.js',wind)).concat(['snow.js','paint.js','game.js'].map(n=>read(n)));
for(const f of ['ledges.js','watchers.js'])scripts.unshift(read(f,path.join(root,'Terrain/Source')));
const shared=path.join(root,'Starfall/Source');
scripts.unshift(read('story.js',shared),read('team.js',shared),read('platforms.js',shared),read('map.js',shared),read('patrols.js',shared));
scripts.unshift(controls.js);
const html=read('index.html').replace('/*style*/',()=>controls.css+'\n'+read('game.css')+'\n'+read('story.css',shared)+'\n'+read('map.css',shared)+'\n'+read('team.css',shared)).replace('/*game*/',()=>'const assets='+JSON.stringify(assets)+';\n'+scripts.join('\n;\n').replace(/<\/script/gi,'<\\/script'));
const out=path.join(__dirname,'..','Snowbell Peak.html');
fs.writeFileSync(out+'.tmp',html);fs.renameSync(out+'.tmp',out);console.log(out,fs.statSync(out).size);
