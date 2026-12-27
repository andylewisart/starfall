// The Three Cold Kettles: a level in the living world style with five dragons to choose from.
// It borrows Lorelei, Pip and the king from ../living-world and ../three-lost-lights (the half-size sheets for phones) and changes nothing there.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=(...p)=>path.join(__dirname,...p);
const SHARED=/^(lamps|king|fking.*|flor.*|fpip.*)\.webp$/;
module.exports=function build(site){
  const out=path.join(site,'three-cold-kettles');fs.mkdirSync(path.join(out,'art'),{recursive:true});
  const read=f=>{const d=fs.readFileSync(f);if(!d.length||d.toString('ascii',0,7)==='version')throw Error('Missing full asset '+f);return d;};
  const put=(file,name)=>fs.writeFileSync(path.join(out,'art',name),read(file));
  for(const from of ['../living-world/art','../three-lost-lights/art'])for(const f of fs.readdirSync(here(from)))if(SHARED.test(f))put(here(from,f),f);
  for(const f of fs.readdirSync(here('art')))if(!f.endsWith('.json'))put(here('art',f),f);
  for(const f of fs.readdirSync(here('sound')))if(!f.endsWith('.json'))put(here('sound',f),f);
  // Effects and music the adventure already has.
  const audio=(name,file)=>put(here('../../Windfall/Source/audio',file+'.mp3'),name+'.mp3');
  for(const [n,f] of [['bubble','bubble'],['leap','foley/jump'],['king','broken-crown'],...['pop','wand','star','float','splash','icebreath','frost','icebridge','icefree','watercall','waterrise','jet'].map(n=>[n,'foley/'+n])])audio(n,f);
  for(const [n,f] of [['village','Pip - Three Bubbles Up B'],['falls','Frost - The River Runs Above Us A'],['ember','Splash - Sun on the Undertow B'],['home','Starfall - The Rising Current A']])put(here('../../Music',f+'.mp3'),n+'.mp3');
  for(const n of ['breeze','wings','spray'])put(here('../hanging-gardens/Sound',n+'.mp3'),n+'.mp3');
  const sounds='G.STEPS='+read(here('sound/steps.json'))+';Object.assign(G.MUSIC,{village:{file:"village.mp3",vol:.30},falls:{file:"falls.mp3",vol:.30},ember:{file:"ember.mp3",vol:.32},king:{file:"king.mp3",vol:.46,again:1},home:{file:"home.mp3",vol:.40,again:1}});G.tune=()=>G.K.t>0&&G.K.t<G.K.warn+7.9&&G.zone(G.girl.y)===G.bounds.top?"king":G.woken&&G.homeT>0?"home":G.here?.def.id||"village";';
  const js=f=>'<script>'+read(f).toString('utf8').replace(/<\/script/gi,'<\\/script')+'</script>\n';
  const data=(id,file=id)=>'<script type="application/json" id="'+id+'">'+read(here('art',file+'.json'))+'</script>\n';
  // How big each file is and which come first, so the loading bar tells the truth.
  const sizes=Object.fromEntries(fs.readdirSync(path.join(out,'art')).map(f=>[f,fs.statSync(path.join(out,'art',f)).size]));
  const files='G.FIRST='+read(here('art/first.json'))+';G.SIZES='+JSON.stringify(sizes)+';';
  const parts=['fking','film','water-v','water-i','water-c','front'].map(n=>data(n)).join('')+js(here('../../Bubblebound/Source/three.min.js'))
    +['kit','level','world','film','bubble','elems','team','king','things','sound','play'].map(n=>js(here(n+'.js')).replace('/*SOUNDS*/',()=>sounds).replace('/*FILES*/',()=>files).replace('/*FX*/',()=>'G.FX='+read(here('art/fx.json'))+';')).join('');
  const page=read(here('page.html')).toString('utf8');
  if(!page.includes('<!--DATA-->'))throw Error('The page has no place for its scripts');
  fs.writeFileSync(path.join(out,'index.html'),page.replace('FACES','art/faces.webp').replace('<!--DATA-->',()=>parts));
};
if(require.main===module)module.exports(path.resolve(process.argv[2]||here('../../_site')));
