// The living world test: one painted glade to try out the new look, movement and light.
// It is separate from the chapters and changes nothing in them.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=(...p)=>path.join(__dirname,...p);
module.exports=function build(site){
  const out=path.join(site,'living-world');fs.mkdirSync(path.join(out,'art'),{recursive:true});
  const read=f=>{const d=fs.readFileSync(f);if(!d.length||d.toString('ascii',0,7)==='version')throw Error('Missing full asset '+f);return d;};
  const put=(file,name)=>fs.writeFileSync(path.join(out,'art',name),read(file));
  for(const f of fs.readdirSync(here('art')))if(!f.endsWith('.json'))put(here('art',f),f);
  for(const f of fs.readdirSync(here('sound')))if(!f.endsWith('.json'))put(here('sound',f),f);
  // Effects and music the adventure already has.
  const audio=(name,file)=>put(here('../../Windfall/Source/audio',file+'.mp3'),name+'.mp3');
  for(const [n,f] of [['bubble','bubble'],['pop','foley/pop'],['wand','foley/wand'],['star','foley/star'],['float','foley/float'],['leap','foley/jump'],['splash','foley/splash'],['day','buttercup'],['king','broken-crown']])audio(n,f);
  const sounds='G.STEPS='+read(here('sound/steps.json'))+';G.MUSIC.day={file:"day.mp3",vol:.34};G.MUSIC.king={file:"king.mp3",vol:.46,again:1};G.tune=()=>G.K.t>0&&G.K.t<10.5&&G.zone(G.girl.y)===G.bounds.top?"king":"day";';
  for(const n of ['breeze','wings','spray'])put(here('../hanging-gardens/Sound',n+'.mp3'),n+'.mp3');
  const js=f=>'<script>'+read(f).toString('utf8').replace(/<\/script/gi,'<\\/script')+'</script>\n';
  const data=n=>'<script type="application/json" id="'+n+'">'+read(here('art',n+'.json'))+'</script>\n';
  const parts=['water','front','fking','film'].map(data).join('')+js(here('../../Bubblebound/Source/three.min.js'))+['kit','level','world','film','bubble','sound','play'].map(n=>js(here(n+'.js')).replace('/*SOUNDS*/',()=>sounds)).join('');
  const page=read(here('page.html')).toString('utf8');
  if(!page.includes('<!--DATA-->'))throw Error('The page has no place for its scripts');
  fs.writeFileSync(path.join(out,'index.html'),page.replace('<!--DATA-->',()=>parts));
};
if(require.main===module)module.exports(path.resolve(process.argv[2]||here('../../_site')));
