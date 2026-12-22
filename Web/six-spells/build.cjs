// The puzzle edition has a separate entry point. Its own scripts and saves never
// run on a campaign page. All rooms share their art and engine by URL.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');
const script = name => read('game/' + name + '.js');
const names = [
  'cast-hero', 'expressions', 'cast-ice', 'cast-dragon', 'cast-water',
  'dragon-wands', 'charms', 'buttons', 'flowers', 'vale', 'winter', 'piers',
  'lucky-rig', 'boats', 'surf', 'foothills', 'trail', 'pebble', 'guardians',
  'sunwheel', 'blaze-rig', 'gold-rig', 'wisteria'
];
const rooms = [
  {slug:'moonmoth-lake', title:'Moonmoth Lake', sheets:['moth','lake'], place:'valley',
    logic:'moths', artist:'moth-art', make:'makeMothPuzzle', paint:'makeMothArt',
    music:'Level 2/Source/lantern-wood.mp3', movie:'lake'},
  {slug:'firebird-mill', title:'Firebird Mill', sheets:['mill','flight'], place:'sunset',
    logic:'mill', artist:'mill-art', make:'makeMillPuzzle', paint:'makeMillArt',
    music:'Web/six-spells/music/mill.mp3', movie:'mill'},
  {slug:'sunseed-ferry', title:'The Sunseed Ferry', sheets:['sunseed','lotus'], place:'valley',
    logic:'sunseed', artist:'seed-art', make:'makeSunseedPuzzle', paint:'makeSeedArt',
    music:'Web/six-spells/music/ferry.mp3', movie:'ferry'},
  {slug:'midnight-post', title:'Midnight Post', sheets:['nighttrain','stalks','skybridges','highrail'], place:'valley',
    logic:'post', artist:'post-art', make:'makePostPuzzle', paint:'makePostArt',
    music:'Level 2/Source/first-snow.mp3', movie:'post', cue:'whistle'},
  {slug:'foxfire-grove', title:'Foxfire Grove', sheets:['fox','stalks','kit','skybridges','foxglove'], place:'valley',
    logic:'grove', artist:'grove-art', make:'makeGrovePuzzle', paint:'makeGroveArt',
    music:'Music/03 - The Foxglove Stair.mp3', movie:'grove'},
  {slug:'starwhale-lullaby', title:'Starwhale Lullaby', sheets:['whale','skybridges','hush'], place:'valley',
    logic:'lullaby', artist:'lullaby-art', make:'makeLullabyPuzzle', paint:'makeLullabyArt',
    music:'Music/04 - Under the Mirror Pool.mp3', movie:'lullaby', cue:'answer'}
];

module.exports = function buildPuzzles(site, publishAsset) {
  const out = path.join(site, 'six-spells');
  fs.mkdirSync(out, {recursive:true});
  const offline = !publishAsset;
  const catalog = read('index.html');
  fs.writeFileSync(path.join(out,'index.html'),offline?
    catalog.replace(/href="([a-z-]+)\/"/g,'href="$1/index.html"'):catalog);
  const copy = file=>fs.cpSync(path.join(__dirname,file),path.join(out,file),{recursive:true});
  copy('play.css');
  if(offline){
    for(const f of new Set(catalog.match(/art\/[\w-]+\.(?:webp|png)/g)))copy(f);
  }else copy('art');
  fs.cpSync(path.join(root, 'Starfall/Source/fonts'), path.join(out, 'fonts'), {recursive:true});

  const engine = [
    read('../touch-travel.js'),
    ...['surface','glass','sunlight','rays','depth','landscape','actors'].map(script),
    read('../../Terrain/Source/ledges.js'), read('../../Level 4/Source/lucky.js'),
    ...['flight','firelight','playfield','crossing','wind','daylight','garden','river','soap',
      'breaker','frost','sunbridge','stage','spellbook','seed-controls','puzzle-sprites','evening'].map(script)
  ].join('\n;\n');
  const bundle = 'dragons-' + createHash('sha256').update(engine).digest('hex').slice(0,16) + '.js';
  fs.writeFileSync(path.join(out, bundle), engine);

  function audio(file) {
    const bytes=fs.readFileSync(path.join(root,file));
    return offline ? 'data:audio/mpeg;base64,'+bytes.toString('base64') : '../../' + publishAsset(bytes, '.mp3');
  }
  function sprite(name){
    const file = 'art/' + name + '.webp';
    if(offline)return 'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
    if(!fs.existsSync(path.join(out,file)))throw Error('Missing art ' + name);
    return '../'+file;
  }
  const effects = {cloud:audio('Level 4/Source/lucky-cloud.mp3')};
  for (const name of ['jump','land','star','wand','icebridge','icejump','surf','splash',
    'pop','portalEnter','unlock','waterrise','flap']) {
    effects[name] = audio('Windfall/Source/audio/foley/' + name + '.mp3');
  }
  for (const name of ['wind','flame','hearth']) {
    effects[name] = audio('Web/six-spells/music/' + name + '.mp3');
  }
  // File tabs cannot read pixels from other files. Keep one copy of the
  // shared paintings and effects in a local script for all six puzzles.
  const common=Object.fromEntries(names.map(n=>[n+'.png',sprite(n)]));
  let template = read('play.html').replace('../dragons.js','../' + bundle);
  if(offline){
    fs.writeFileSync(path.join(out,'travel-kit.js'),'const sharedArt='+JSON.stringify(common)+
      ';\nconst sharedSounds='+JSON.stringify(effects)+';');
    template=template.replace('<script>/*media*/','<script src="../travel-kit.js"></script>\n<script>/*media*/');
  }
  fs.mkdirSync(path.join(out,'solutions'), {recursive:true});
  for (const room of rooms) {
    // Check the video header to guard against accidentally shipping LFS pointers.
    const video = 'solutions/' + room.movie + '.mp4';
    const bytes = fs.readFileSync(path.join(__dirname,video));
    if (bytes.toString('ascii',4,8)!=='ftyp') throw Error('Missing solution video ' + video);
    fs.writeFileSync(path.join(out,video), bytes);
    const images = offline ? {} : {...common};
    for (const name of room.sheets)images[name+'.png']=sprite(name);
    const sounds = offline ? {} : {...effects};
    sounds.music=audio(room.music);
    if (room.sheets.includes('skybridges')) sounds.chime = audio('Web/six-spells/music/chime.mp3');
    if (room.cue) sounds[room.cue] = audio('Web/six-spells/music/' + room.cue + '.mp3');
    const bank = (base,data)=>offline?'Object.assign({},'+base+','+JSON.stringify(data)+')':JSON.stringify(data);
    const media='const crossingArt='+bank('sharedArt',images)+';\nconst crossingAudio='+bank('sharedSounds',sounds)+';';
    const setup = 'const crossingPuzzle={make:' + room.make + ',paint:' + room.paint +
      ',place:' + JSON.stringify(room.place) + '};';
    const js = [script(room.logic),script(room.artist),setup,script('controls')].join('\n;\n');
    const page = template.replaceAll('Sunwheel Crossing',room.title)
      .replaceAll('href="../"', 'href="../index.html#' + (room.sheets.includes('skybridges') ? 'night' : 'day') + '"')
      .replace('/*media*/',()=>media).replace('/*scripts*/',()=>js);
    fs.mkdirSync(path.join(out,room.slug),{recursive:true});
    fs.writeFileSync(path.join(out,room.slug,'index.html'), page);
  }
};
