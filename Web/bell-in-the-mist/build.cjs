// Chapter One, rebuilt around roots, loose stones and Pebble's weight. It
// shares its engine with the other chapters and keeps everything else here.
//   node Web/bell-in-the-mist/build.cjs [folder]          one file, runs from disk
//   node Web/bell-in-the-mist/build.cjs [folder] --hosted  a page with its media beside it
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=name=>fs.readFileSync(path.resolve(__dirname,name)),text=name=>read(name).toString('utf8');
const lines=require('./lines'),mine=require('./Voice/cast.json'),shared=require('../hanging-gardens/Voice/cast.json');
const H='../hanging-gardens/';
const type={'.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.mp4':'video/mp4','.vtt':'text/vtt'};
module.exports=function build(site,publishAsset){
  const out=publishAsset?path.join(site,'bell-in-the-mist'):site;
  fs.mkdirSync(out,{recursive:true});
  function url(file){
    const data=read(file),ext=path.extname(file);
    if(!data.length||data.toString('ascii',0,7)==='version')throw Error('Missing full asset '+file);
    return publishAsset?publishAsset(data,ext):'data:'+type[ext]+';base64,'+data.toString('base64');
  }
  const bank=(folder,names)=>Object.fromEntries(names.map(k=>[k,url(folder+'/'+k+'.mp3')]));
  const art={},unused=['overture','farewell','sunmeadow','falls','highpass','underbough'];
  for(const dir of [H,''])for(const file of fs.readdirSync(path.resolve(__dirname,dir+'art')).sort()){
    const name=path.basename(file,'.webp');
    if(!file.endsWith('.webp')||dir&&(name.startsWith('page-')||unused.includes(name)))continue;
    art[name+'.png']=url(dir+'art/'+file);
  }
  const a='../../Windfall/Source/audio',b='../../Level 2/Source/';
  const music={...bank(a,['title','thunder']),
    spring:url('Music/bell-in-the-mist.mp3'),stones:url('../../Music/02 - Home by First Light.mp3'),stair:url('../../Music/03 - The Foxglove Stair.mp3'),
    garden:url(a+'/remembers.mp3'),
    road:url(a+'/buttercup.mp3'),hollow:url(b+'lantern-wood.mp3'),sky:url(a+'/three-bubbles-up.mp3'),snow:url(b+'first-snow.mp3')};
  const sounds={
    ...bank(a+'/foley',['jump','land','star','wand','double','bump','deflect','banish','pop','unlock',
      'flap','portalEnter','miss','waterrise','icebridge','icefree','splash','waterfall']),
    ...bank(H+'Sound',['garden-bell','take-root','floating','spray','breeze','wings','garden-wind','wisteria']),
    ...bank('Sound',['root-grow','root-crack','root-snap','stone-thud','stone-slide','hum','owl-click','bounce']),
    cloud:url('../../Level 4/Source/lucky-cloud.mp3')
  };
  const speech={},cast={};
  for(const k of Object.keys(lines)){
    const own=mine[k],line=own||shared[k];
    if(!line)throw Error('No recording for '+k);
    speech[k]=url((own?'':H)+'Voice/'+k+'.mp3');cast[k]={seconds:line.seconds,mouth:line.visemes};
  }
  const scenes=['intro','pebble','letgo','bell','owl'];
  const films=Object.fromEntries(scenes.map(k=>[k,url('film/'+k+'.mp4')]));
  const captions=Object.fromEntries(scenes.map(k=>[k,url('film/'+k+'.vtt')]));
  const scripts=['../six-spells/game/surface',H+'engine/depth','../six-spells/game/rays',
    H+'engine/daylight',H+'engine/soap','../../Terrain/Source/ledges',H+'engine/watchers',
    '../../Windfall/Source/boots','../six-spells/game/actors','../../Windfall/Source/night',
    '../../Windfall/Source/talk','../../Level 4/Source/lucky',H+'engine/guardian-rig',
    'lines',H+'valley','rules','land','play','route',H+'score',H+'sky',H+'palette',H+'grounds',H+'tableau',
    H+'cast',H+'stage','scenery','stage',H+'hud','opening',H+'storybook','../touch-travel','gamepad',H+'interface']
    .map(f=>text(f+'.js').split('/* Built-in Imagegen')[0]).join('\n;\n');
  const bundle='const contents='+JSON.stringify({art,music,sounds,speech,cast,films,captions})+';\n'+scripts;
  new Function(bundle);
  const fonts='../../Starfall/Source/fonts/';
  const licenses=['fraunces','nunito'].map(f=>'/*'+text(fonts+f+'-LICENSE.txt')+'*/').join('\n');
  const css=text(H+'style.css').replace(/@font:(\w+)/g,
    (_,f)=>read(fonts+f+'-latin-800-normal.woff2').toString('base64'))+'\n'+text('chapter.css');
  let html=text(H+'index.html')
    .replaceAll('The Hanging Gardens','The Bell in the Mist')
    .replace('<title>','<meta name="description" content="Chapter One of Starfall. Wake dry roots, ride loose stones and follow a voice to the Sky Bell.">\n<meta name="claude:search" content="A storybook platform game, Chapter One of Starfall. Lorelei wakes dry roots with a star wand, rides drifting stones and teams up with Pebble, a dragon who makes things heavy, to reach a bell above the clouds. It has short animated story scenes, spoken lines, three puzzles, a map and hidden jewels, and plays on a keyboard or a touch screen.">\n<title>')
    .replace('Pip and Pebble send the acorn off in a bubble together.','Pebble waves as Lorelei and Pip float away in a bubble.')
    .replace('id="how">How to play</button>','id="how">How to play</button>\n        <button class="link" id="watch" disabled>Watch intro</button>')
    .replace('<img id="bookArt" alt="">','<div id="picture"><img id="bookArt" alt=""><button id="scene" hidden>▶ Watch scene</button></div>')
    .replace('<div id="bonus" hidden></div>',text('stuck.html')+'\n    <div id="bonus" hidden></div>')
    .replace('<dialog id="overlay"',text('film.html')+'\n  <dialog id="overlay"')
    .replace('/*style*/',()=>licenses+'\n'+css).replaceAll('@cover',art['overture.png'])
    .replaceAll('@logo',art['wordmark.png']).replace('@icon',url('../six-spells/art/star.png'));
  if(publishAsset)html=html.replace('@game',publishAsset(Buffer.from(bundle),'.js'));
  else html=html.replace('<script src="@game" onerror="loadingFailed()"></script>',
    ()=>'<script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>');
  const file=path.join(out,publishAsset?'index.html':'The Bell in the Mist.html');
  fs.writeFileSync(file,html);
  return file;
};
if(require.main===module){
  const site=path.resolve(process.argv[2]||path.join(__dirname,'..','..','Level 1','Preview'));
  const root=path.join(site,'bell-in-the-mist');
  const keep=process.argv.includes('--hosted')&&((data,ext)=>{
    const name='media/'+crypto.createHash('sha256').update(data).digest('hex').slice(0,16)+ext;
    fs.mkdirSync(path.join(root,'media'),{recursive:true});
    if(!fs.existsSync(path.join(root,name)))fs.writeFileSync(path.join(root,name),data);
    return name;
  });
  const file=module.exports(site,keep||undefined);
  console.log(file,(fs.statSync(file).size/1048576).toFixed(1)+' MB');
}
