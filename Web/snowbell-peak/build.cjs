// A separate story, with the same movement, paint and input as Chapter One.
// The family build can run directly off disk, including the film and narration.
'use strict';
const fs=require('node:fs'), path=require('node:path');
const read = name=>fs.readFileSync(path.resolve(__dirname,name));
const text = name=>read(name).toString('utf8');
const lines=require('./lines'), recordings=require('./Voice/cast.json');
const H='../hanging-gardens/';
const type={'.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.mp4':'video/mp4'};
module.exports=function build(site,publishAsset){
  const out=publishAsset?path.join(site,'snowbell-peak'):site;
  fs.mkdirSync(out,{recursive:true});
  function url(file){
    const data=read(file),ext=path.extname(file);
    if(!data.length||data.toString('ascii',0,7)==='version')throw Error('Missing full asset '+file);
    return publishAsset?'../'+publishAsset(data,ext):'data:'+type[ext]+';base64,'+data.toString('base64');
  }
  function bank(folder,names){
    return Object.fromEntries(names.map(k=>[k,url(folder+'/'+k+'.mp3')]));
  }
  const art={};
  for(const dir of [H,'']){
    for(const file of fs.readdirSync(path.resolve(__dirname,dir+'art')).sort()){
      if(!file.endsWith('.webp'))continue;
      let name=path.basename(file,'.webp');
      if(dir&&(/^page-/.test(name)||['sunmeadow','falls','highpass','underbough','overture','farewell'].includes(name)))continue;
      if(name==='sailpage')name='farewell';
      else if(/page$|^millset$/.test(name))name='page-'+name;
      art[name+'.png']=url(dir+'art/'+file);
    }
  }
  const a='../../Windfall/Source/audio',b='../../Level 2/Source/';
  const music={...bank(a,['title','three-bubbles-up','thunder']),
    spring:url(a+'/buttercup.mp3'),dawn:url(a+'/remembers.mp3'),
    hollow:url(b+'lantern-wood.mp3'),snow:url(b+'first-snow.mp3'),glacier:url(b+'snowtrack.mp3')};
  const sounds={
    ...bank(a+'/foley',['jump','land','star','wand','double','bump','deflect','banish','pop','unlock',
      'flap','portalEnter','miss','waterrise','icebridge','icefree','splash','waterfall']),
    ...bank(H+'Sound',['garden-bell','take-root','floating','spray','breeze','wings','garden-wind','wisteria']),
    cloud:url('../../Level 4/Source/lucky-cloud.mp3')
  };
  const speech=bank('Voice',Object.keys(lines));
  const cast=Object.fromEntries(Object.keys(lines).map(k=>{
    const {seconds,visemes}=recordings[k];return [k,{seconds,mouth:visemes}];
  }));
  const scripts=['../six-spells/game/surface',H+'engine/depth','../six-spells/game/rays',
    H+'engine/daylight',H+'engine/soap','../../Terrain/Source/ledges',H+'engine/watchers',
    '../../Windfall/Source/boots','../six-spells/game/actors','../../Windfall/Source/night',
    '../../Windfall/Source/talk','../../Level 4/Source/lucky',H+'engine/guardian-rig',
    'lines',H+'valley','mountain','waterworks','highlands',H+'puzzles',H+'garden',H+'score',H+'sky',
    H+'palette',H+'grounds','waterworks-art',H+'cast',H+'stage',H+'hud','opening',H+'storybook',
    '../touch-travel',H+'interface'].map(f=>text(f+'.js').split('/* Built-in Imagegen')[0]).join('\n;\n');
  const captions='data:text/vtt;base64,'+read('ice.vtt').toString('base64');
  const media=JSON.stringify({art,music,sounds,speech,cast,intro:url('intro.mp4'),iceScene:url('ice.mp4'),captions});
  const bundle='const contents='+media+';\n'+scripts;
  new Function(bundle);
  const fonts='../../Starfall/Source/fonts/';
  const licenses=['fraunces','nunito'].map(f=>'/*'+text(fonts+f+'-LICENSE.txt')+'*/').join('\n');
  const css=text(H+'style.css').replace(/@font:(\w+)/g,
    (_,f)=>read(fonts+f+'-latin-800-normal.woff2').toString('base64'))+'\n'+text('chapter.css');
  let html=text(H+'index.html')
    .replaceAll('The Hanging Gardens','Snowbell Peak').replace('Chapter One','Chapter Two')
    .replaceAll('Opening the garden','Climbing to Snowbell').replace('The garden couldn’t','The mountain couldn’t')
    .replace('Pip and Pebble send the acorn off in a bubble together.','Lorelei, Pip and Frost find a red sail on the lake.')
    .replace('id="how">How to play</button>','id="how">How to play</button>\n        <button class="link" id="watch" disabled>Watch intro</button>')
    .replace('<img id="bookArt" alt="">','<div id="picture"><img id="bookArt" alt=""><button id="scene" hidden>▶ Watch scene</button></div>')
    .replace('<dialog id="overlay"',text('film.html')+'\n  <dialog id="overlay"')
    .replace('/*style*/',()=>licenses+'\n'+css).replaceAll('@cover',art['overture.png'])
    .replaceAll('@logo',art['wordmark.png']).replace('@icon',url('../six-spells/art/star.png'));
  if(publishAsset)html=html.replace('@game','../'+publishAsset(Buffer.from(bundle),'.js'));
  else html=html.replace('<script src="@game" onerror="loadingFailed()"></script>',
    ()=>'<script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>');
  fs.writeFileSync(path.join(out,publishAsset?'index.html':'Snowbell Peak.html'),html);
};