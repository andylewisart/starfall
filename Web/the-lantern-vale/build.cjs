// Chapter One, The Lantern Vale: one open valley with its films. Play tag with the dragons, find them again after the king's visit,
// bring three lights home and out-climb the night inside the great tree.
// Pictures and sounds that the site already has are borrowed (borrow.json: name -> file) and not changed there.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=(...p)=>path.join(__dirname,...p),root=(...p)=>here('../..',...p);
module.exports=function build(site){
  const out=path.join(site,'the-lantern-vale'),art=path.join(out,'art');fs.mkdirSync(art,{recursive:true});
  const read=f=>{const d=fs.readFileSync(f);if(!d.length||d.toString('ascii',0,7)==='version')throw Error('Missing full asset '+f);return d;};
  const put=(file,name)=>fs.writeFileSync(path.join(art,name),read(file));
  const borrow=JSON.parse(read(here('borrow.json')));for(const name in borrow)put(root(borrow[name]),name);
  for(const d of ['art','sound','film'])for(const f of fs.readdirSync(here(d)))if(!f.endsWith('.json'))put(here(d,f),f);
  const J=JSON.stringify,set=JSON.parse(read(here('art/set.json'))),data=JSON.parse(read(here('art/data.json')));
  // How big each file is and which come first, so the loading bar tells the truth.
  const sizes=Object.fromEntries(fs.readdirSync(art).map(f=>[f,fs.statSync(path.join(art,f)).size]));
  const fill={FILES:'G.FIRST='+J(set.FIRST)+';G.SIZES='+J(sizes)+';',SOUNDS:'G.STEPS='+J(set.STEPS)+';Object.assign(G.MUSIC,'+J(set.MUSIC)+');G.CINE='+J(set.CINE)+';G.hasFlood=true;',FX:'G.FX='+J(set.FX)+';',FOE:'G.FOE='+J(set.FOE)+';'};
  const js=f=>'<script>'+read(f).toString('utf8').replace(/<\/script/gi,'<\\/script').replace(/\/\*(FILES|SOUNDS|FX|FOE)\*\//g,(_,k)=>fill[k])+'</script>\n';
  const parts=Object.entries(data).map(([id,v])=>'<script type="application/json" id="'+id+'">'+J(v)+'</script>\n').join('')+js(root('Bubblebound/Source/three.min.js'))+js(here('../players.js'))
    +['kit','level','world','film','bubble','elems','team','king','foes','flood','things','story','sound','play'].map(n=>js(here(n+'.js'))).join('');
  const page=read(here('page.html')).toString('utf8');
  if(!page.includes('<!--DATA-->'))throw Error('The page has no place for its scripts');
  fs.writeFileSync(path.join(out,'index.html'),page.replace('FACES','art/faces.webp').replace('<!--DATA-->',()=>parts));
};
if(require.main===module)module.exports(path.resolve(process.argv[2]||root('_site')));
