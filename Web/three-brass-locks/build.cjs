// The Three Brass Locks: puzzles that need several dragons at once, and four kinds of creature. A hit scares a dragon away for a while.
// Pictures and sounds that the other levels already have are borrowed from them (borrow.json) and not changed there.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=(...p)=>path.join(__dirname,...p);
const BORROW=JSON.parse(fs.readFileSync(here('borrow.json'),'utf8'));
module.exports=function build(site){
  const out=path.join(site,'three-brass-locks');fs.mkdirSync(path.join(out,'art'),{recursive:true});
  const read=f=>{const d=fs.readFileSync(f);if(!d.length||d.toString('ascii',0,7)==='version')throw Error('Missing full asset '+f);return d;};
  const put=(file,name)=>fs.writeFileSync(path.join(out,'art',name),read(file));
  for(const k in BORROW)for(const from in BORROW[k])for(const f of BORROW[k][from])if(!f.endsWith('.json'))put(here('..',from,k,f),f);
  for(const f of fs.readdirSync(here('art')))if(!f.endsWith('.json'))put(here('art',f),f);
  for(const f of fs.readdirSync(here('sound')))if(!f.endsWith('.json'))put(here('sound',f),f);
  // Effects and music the adventure already has.
  const audio=(name,file)=>put(here('../../Windfall/Source/audio',file+'.mp3'),name+'.mp3');
  for(const [n,f] of [['bubble','bubble'],['leap','foley/jump'],...['pop','wand','star','float','splash','icebreath','frost','icebridge','icefree','watercall','waterrise','jet'].map(n=>[n,'foley/'+n])])audio(n,f);
  for(const [n,f] of [['yard','Buttercup Downs - 80 A'],['mill','Splash - Sun on the Undertow B'],['kiln','04 - Under the Mirror Pool'],['home','Starfall - The Rising Current A']])put(here('../../Music',f+'.mp3'),n+'.mp3');
  for(const n of ['breeze','wings','spray'])put(here('../hanging-gardens/Sound',n+'.mp3'),n+'.mp3');
  const steps=Object.entries(BORROW.sound).find(([,L])=>L.includes('steps.json'));
  const sounds='G.STEPS='+read(steps?here('..',steps[0],'sound/steps.json'):here('sound/steps.json'))+';Object.assign(G.MUSIC,{yard:{file:"yard.mp3",vol:.30},mill:{file:"mill.mp3",vol:.30},kiln:{file:"kiln.mp3",vol:.34},home:{file:"home.mp3",vol:.40,again:1}});G.tune=()=>G.finished?(G.homeT?"home":""):G.here?.def.id||"yard";';
  const js=f=>'<script>'+read(f).toString('utf8').replace(/<\/script/gi,'<\\/script')+'</script>\n';
  const data=(id,file=id)=>'<script type="application/json" id="'+id+'">'+read(here('art',file+'.json'))+'</script>\n';
  // How big each file is and which come first, so the loading bar tells the truth.
  const sizes=Object.fromEntries(fs.readdirSync(path.join(out,'art')).map(f=>[f,fs.statSync(path.join(out,'art',f)).size]));
  const files='G.FIRST='+read(here('art/first.json'))+';G.SIZES='+JSON.stringify(sizes)+';';
  const parts=['film','water-y','water-m','water-k','front'].map(n=>data(n)).join('')+js(here('../../Bubblebound/Source/three.min.js'))
    +['kit','level','world','film','bubble','elems','team','sky','foes','things','sound','play'].map(n=>js(here(n+'.js')).replace('/*SOUNDS*/',()=>sounds).replace('/*FILES*/',()=>files).replace('/*FX*/',()=>'G.FX='+read(here('art/fx.json'))+';').replace('/*FOE*/',()=>'G.FOE='+read(here('art/foe.json'))+';')).join('');
  const page=read(here('page.html')).toString('utf8');
  if(!page.includes('<!--DATA-->'))throw Error('The page has no place for its scripts');
  fs.writeFileSync(path.join(out,'index.html'),page.replace('FACES','art/faces.webp').replace('<!--DATA-->',()=>parts));
};
if(require.main===module)module.exports(path.resolve(process.argv[2]||here('../../_site')));
