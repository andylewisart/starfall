// The Three Lost Lights: the living world glade built out into a full level.
// It borrows the characters, the distance and the glade's water from ../living-world and changes nothing there.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=(...p)=>path.join(__dirname,...p),world=(...p)=>here('../living-world',...p);
const SHARED=/^(far|far-d|front|sails|lamps|king|fking|flor.*|fpip.*|water)\.(webp|mp4)$/;
module.exports=function build(site){
  const out=path.join(site,'three-lost-lights');fs.mkdirSync(path.join(out,'art'),{recursive:true});
  const read=f=>{const d=fs.readFileSync(f);if(!d.length||d.toString('ascii',0,7)==='version')throw Error('Missing full asset '+f);return d;};
  const put=(file,name)=>fs.writeFileSync(path.join(out,'art',name),read(file));
  for(const f of fs.readdirSync(here('art')))if(!f.endsWith('.json'))put(here('art',f),f);
  for(const f of fs.readdirSync(world('art')))if(SHARED.test(f))put(world('art',f),f);
  put(world('sound/steps.wav'),'steps.wav');
  // Effects and music the adventure already has.
  const audio=(name,file)=>put(here('../../Windfall/Source/audio',file+'.mp3'),name+'.mp3');
  for(const [n,f] of [['bubble','bubble'],['pop','foley/pop'],['wand','foley/wand'],['star','foley/star'],['float','foley/float'],['leap','foley/jump'],['splash','foley/splash'],['day','buttercup'],['king','broken-crown']])audio(n,f);
  for(const [n,f] of [['mill','05 - Wings over the Pass'],['court','03 - The Foxglove Stair'],['hollow','04 - Under the Mirror Pool'],['home','02 - Home by First Light']])put(here('../../Music',f+'.mp3'),n+'.mp3');
  for(const n of ['breeze','wings','spray'])put(here('../hanging-gardens/Sound',n+'.mp3'),n+'.mp3');
  const sounds='G.STEPS='+read(world('sound/steps.json'))+';G.MUSIC.day={file:"day.mp3",vol:.34};G.MUSIC.king={file:"king.mp3",vol:.46,again:1};G.MUSIC.mill={file:"mill.mp3",vol:.34};G.MUSIC.court={file:"court.mp3",vol:.34};G.MUSIC.hollow={file:"hollow.mp3",vol:.36};G.MUSIC.home={file:"home.mp3",vol:.38,again:1};G.tune=()=>G.K.t>0&&G.K.t<10.5&&G.zone(G.girl.y)===G.bounds.top?"king":G.woken&&G.homeT>0?"home":({hub:"day"})[G.here?.def.id]||G.here?.def.id||"day";';
  const js=f=>'<script>'+read(f).toString('utf8').replace(/<\/script/gi,'<\\/script')+'</script>\n';
  const data=(n,at)=>'<script type="application/json" id="'+n+'">'+read(at('art',n+'.json'))+'</script>\n';
  // How big each file is and which come first, so the loading bar tells the truth.
  const sizes=Object.fromEntries(fs.readdirSync(path.join(out,'art')).map(f=>[f,fs.statSync(path.join(out,'art',f)).size]));
  const files='G.FIRST='+read(here('art/first.json'))+';G.SIZES='+JSON.stringify(sizes)+';';
  const parts=['water','front','fking','film'].map(n=>data(n,world)).join('')+['water-e','water-w','water-h'].map(n=>data(n,here)).join('')+js(here('../../Bubblebound/Source/three.min.js'))
    +['kit','level','world','film','bubble','things','sound','play'].map(n=>js(here(n+'.js')).replace('/*SOUNDS*/',()=>sounds).replace('/*FILES*/',()=>files)).join('');
  const page=read(here('page.html')).toString('utf8');
  if(!page.includes('<!--DATA-->'))throw Error('The page has no place for its scripts');
  fs.writeFileSync(path.join(out,'index.html'),page.replace('<!--DATA-->',()=>parts));
};
if(require.main===module)module.exports(path.resolve(process.argv[2]||here('../../_site')));
