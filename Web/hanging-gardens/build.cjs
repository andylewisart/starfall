// Publish a separate chapter beside the original campaign. Its images are the
// same WebP paintings packed inside the approved, standalone family build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, file));
const text = file => read(file).toString('utf8');
const lines = require('./lines');
const recordings = require('./Voice/cast.json');

module.exports = function buildChapter(site, publishAsset) {
  const out = path.join(site, 'hanging-gardens');
  fs.mkdirSync(out, {recursive:true});
  function url(file) {
    const data = read(file);
    if (!data.length || data.toString('ascii',0,7) === 'version') {
      throw Error('Missing full chapter asset ' + file);
    }
    if (!publishAsset) {
      const type=file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.png')?'image/png':'image/webp';
      return 'data:'+type+';base64,'+data.toString('base64');
    }
    return '../' + publishAsset(data, path.extname(file));
  }
  function bank(folder, extension, names) {
    return Object.fromEntries(names.map(k => [k, url(folder+'/'+k+extension)]));
  }
  const art = {};
  // The renderer's logical atlas keys retain their original PNG names.
  for (const file of fs.readdirSync(path.join(__dirname,'art')).sort()) {
    if (file.endsWith('.webp')) art[path.basename(file,'.webp')+'.png'] = url('art/'+file);
  }
  const sound = '../../Windfall/Source/audio';
  const music = bank(sound,'.mp3',[
    'title','buttercup','broken-crown','three-bubbles-up','thunder','remembers'
  ]);
  music.hollow = url('../../Level 2/Source/lantern-wood.mp3');
  const sounds = {
    ...bank(sound+'/foley','.mp3',[
      'jump','land','star','wand','double','bump','deflect','banish','pop','unlock',
      'flap','portalEnter','miss','waterrise','icebridge','splash','waterfall'
    ]),
    ...bank('Sound','.mp3',[
      'garden-bell','take-root','floating','spray','breeze','wings','garden-wind','wisteria'
    ]),
    cloud: url('../../Level 4/Source/lucky-cloud.mp3')
  };
  const speech = bank('Voice','.mp3',Object.keys(lines));
  const cast = Object.fromEntries(Object.keys(lines).map(k => {
    const {seconds,visemes} = recordings[k];
    return [k,{seconds,mouth:visemes}];
  }));
  const scripts = [
    '../six-spells/game/surface','engine/depth','../six-spells/game/rays',
    'engine/daylight','engine/soap','../../Terrain/Source/ledges','engine/watchers',
    '../../Windfall/Source/boots','../six-spells/game/actors','../../Windfall/Source/night',
    '../../Windfall/Source/talk','../../Level 4/Source/lucky','engine/guardian-rig',
    'lines','puzzles','valley','garden','score','sky','palette','grounds','tableau',
    'cast','stage','hud','storybook','../touch-travel','interface'
  ].map(f => text(f+'.js').split('/* Built-in Imagegen')[0]).join('\n;\n');
  const media = JSON.stringify({art,music,sounds,speech,cast});
  const bundle = 'const contents='+media+';\n'+scripts;
  new Function(bundle); // fail the build on a syntax error
  const js = publishAsset ? '../'+publishAsset(Buffer.from(bundle),'.js') : null;
  const fonts = '../../Starfall/Source/fonts/';
  const licenses = ['fraunces','nunito'].map(f => '/*'+text(fonts+f+'-LICENSE.txt')+'*/').join('\n');
  const css = text('style.css').replace(/@font:(\w+)/g,
    (_,f) => read(fonts+f+'-latin-800-normal.woff2').toString('base64'));
  let html = text('index.html')
    .replace('/*style*/', () => licenses+'\n'+css)
    .replaceAll('@cover',art['overture.png']).replaceAll('@logo',art['wordmark.png'])
    .replace('@icon',url('../six-spells/art/star.png'));
  if(js) html=html.replace('@game',js);
  else html=html.replace('<script src="@game" onerror="loadingFailed()"></script>',
    ()=>'<script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>');
  fs.writeFileSync(path.join(out,'index.html'),html);
};
