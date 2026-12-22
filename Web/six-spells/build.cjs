// The puzzle edition has a separate entry point. Its own scripts and saves never
// run on a campaign page. The three rooms share their art and engine by URL.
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
    music:'Web/six-spells/music/ferry.mp3', movie:'ferry'}
];

module.exports = function buildPuzzles(site, publishAsset) {
  const out = path.join(site, 'six-spells');
  fs.mkdirSync(out, {recursive:true});
  for (const file of ['index.html','play.css','art']) {
    fs.cpSync(path.join(__dirname, file), path.join(out, file), {recursive:true});
  }
  fs.cpSync(path.join(root, 'Starfall/Source/fonts'), path.join(out, 'fonts'), {recursive:true});

  const engine = [
    read('../touch-travel.js'),
    ...['surface','glass','sunlight','rays','depth','landscape','actors'].map(script),
    read('../../Terrain/Source/ledges.js'), read('../../Level 4/Source/lucky.js'),
    ...['flight','firelight','playfield','crossing','wind','daylight','garden','river','soap',
      'breaker','frost','sunbridge','stage','spellbook','seed-controls','puzzle-sprites'].map(script)
  ].join('\n;\n');
  const bundle = 'dragons-' + createHash('sha256').update(engine).digest('hex').slice(0,16) + '.js';
  fs.writeFileSync(path.join(out, bundle), engine);

  function audio(file) {
    return '../../' + publishAsset(fs.readFileSync(path.join(root,file)), '.mp3');
  }
  const effects = {cloud:audio('Level 4/Source/lucky-cloud.mp3')};
  for (const name of ['jump','land','star','wand','icebridge','icejump','surf','splash',
    'pop','portalEnter','unlock','waterrise','flap']) {
    effects[name] = audio('Windfall/Source/audio/foley/' + name + '.mp3');
  }
  for (const name of ['wind','flame','hearth']) {
    effects[name] = audio('Web/six-spells/music/' + name + '.mp3');
  }
  const template = read('play.html').replace('../dragons.js','../' + bundle);
  fs.mkdirSync(path.join(out,'solutions'), {recursive:true});
  for (const room of rooms) {
    // Check the video header to guard against accidentally shipping LFS pointers.
    const video = 'solutions/' + room.movie + '.mp4';
    const bytes = fs.readFileSync(path.join(__dirname,video));
    if (bytes.toString('ascii',4,8)!=='ftyp') throw Error('Missing solution video ' + video);
    fs.writeFileSync(path.join(out,video), bytes);
    const images = {};
    for (const name of names.concat(room.sheets)) {
      const file = 'art/' + name + '.webp';
      if (!fs.existsSync(path.join(out,file))) throw Error('Missing art ' + name);
      images[name+'.png'] = '../' + file;
    }
    const sounds = {...effects, music:audio(room.music)};
    const media = 'const crossingArt=' + JSON.stringify(images) + ';\nconst crossingAudio=' + JSON.stringify(sounds) + ';';
    const setup = 'const crossingPuzzle={make:' + room.make + ',paint:' + room.paint +
      ',place:' + JSON.stringify(room.place) + '};';
    const js = [script(room.logic),script(room.artist),setup,script('controls')].join('\n;\n');
    const page = template.replaceAll('Sunwheel Crossing',room.title)
      .replace('/*media*/',()=>media).replace('/*scripts*/',()=>js);
    fs.mkdirSync(path.join(out,room.slug),{recursive:true});
    fs.writeFileSync(path.join(out,room.slug,'index.html'), page);
  }
};
