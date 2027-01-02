// Build Pages from source. GitHub's checkout can leave the offline LFS files as pointers.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const site = path.join(root, '_site');
const wind = path.join(root, 'Windfall/Source');
fs.mkdirSync(site, {recursive:true});

// The first page: who is playing, where they go on, and all six chapters.
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
  .replace('/*players*/', () => fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'))
  .replace('/*glow*/', () => fs.readFileSync(path.join(__dirname, 'glow.js'), 'utf8'));
fs.writeFileSync(path.join(site, 'index.html'), page);
const front = path.join(__dirname, 'front');
fs.mkdirSync(path.join(site, 'front'), {recursive:true});
// The lettering, the icon and the picture for shared links belong to every page.
for (const file of fs.readdirSync(front)) {
  fs.copyFileSync(path.join(front, file), path.join(site, /^(logo|icon|share)\./.test(file) ? file : 'front/' + file));
}
fs.copyFileSync(path.join(wind, 'audio/title.mp3'), path.join(site, 'title.mp3'));

require('./the-lantern-vale/build.cjs')(site);
require('./snowbell-mountain/build.cjs')(site);
require('./silvercurrent/build.cjs')(site);
require('./moon-gate/build.cjs')(site);
require('./the-cupboard/build.cjs')(site);
require('./the-great-wheel/build.cjs')(site);
require('./share.cjs')(site);
require('./moved.cjs')(site);
