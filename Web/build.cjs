// Build Pages from source. GitHub's checkout can leave the offline LFS files as pointers.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const site = path.join(root, '_site');
const wind = path.join(root, 'Windfall/Source');
fs.mkdirSync(path.join(site, 'assets'), {recursive:true});

function publishAsset(bytes, ext) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0,24);
  const file = 'assets/' + hash + ext;
  const dest = path.join(site, file);
  if (!fs.existsSync(dest)) fs.writeFileSync(dest, bytes);
  return file;
}

// Keep the title independent of the old prototype's canvas, maps and audio bank.
const template = fs.readFileSync(path.join(wind, 'index.html'), 'utf8');
const menu = template.match(/<section id="titleScreen"[\s\S]*?<\/section>/)[0]
  .replace('id="titleScreen" hidden', 'id="titleScreen"')
  .replace('id="painting"', 'id="painting" src="starfall.png"');
const ui=path.join(root,'Starfall/Source');
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
  .replace('/*controls*/',()=>fs.readFileSync(path.join(ui,'controls.css'),'utf8'))
  .replace(/url\('(buttons|charms).png'\)/g,(_,name)=>{
    return 'url("'+publishAsset(fs.readFileSync(path.join(ui,name+'.png')), '.png')+'")';
  });
fs.writeFileSync(path.join(site, 'index.html'), page.replace('<!--menu-->', () => menu));
for (const file of ['starfall.png', 'title.css', 'audio/title.mp3']) {
  fs.copyFileSync(path.join(wind, file), path.join(site, path.basename(file)));
}

require('./the-lantern-vale/build.cjs')(site);
require('./snowbell-mountain/build.cjs')(site);
require('./silvercurrent/build.cjs')(site);
require('./moon-gate/build.cjs')(site);
require('./the-cupboard/build.cjs')(site);
require('./the-great-wheel/build.cjs')(site);
require('./share.cjs')(site);
require('./moved.cjs')(site);
