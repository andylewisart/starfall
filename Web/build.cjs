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
    const bytes=fs.readFileSync(path.join(ui,name+'.png'));
    return 'url("assets/'+createHash('sha256').update(bytes).digest('hex').slice(0,24)+'.png")';
  });
fs.writeFileSync(path.join(site, 'index.html'), page.replace('<!--menu-->', () => menu));
for (const file of ['starfall.png', 'title.css', 'audio/title.mp3']) {
  fs.copyFileSync(path.join(wind, file), path.join(site, path.basename(file)));
}


// Extract the offline asset table so shared art, effects and songs load only once.
for (const [i, title] of ['The Lantern Vale', 'Snowbell Peak', 'Silvercurrent Run', 'The Pearl of Moon Gate'].entries()) {
  const level = 'Level ' + (i+1);
  require(path.join(root, level, 'Source/build.cjs'));
  const filename = title + '.html';
  const html = fs.readFileSync(path.join(root, level, filename), 'utf8');
  const marker = 'const assets=';
  const start = html.indexOf(marker) + marker.length;
  const end = html.indexOf('};', start) + 1;
  const assets = JSON.parse(html.slice(start, end));
  for (const [name, url] of Object.entries(assets)) {
    const bytes = Buffer.from(url.slice(url.indexOf(',')+1), 'base64');
    assets[name] = '../' + publishAsset(bytes, name.endsWith('.png') ? '.png' : '.mp3');
  }
  fs.mkdirSync(path.join(site, level), {recursive:true});
  fs.writeFileSync(path.join(site, level, filename), html.slice(0,start)+JSON.stringify(assets)+html.slice(end));
}

require('./six-spells/build.cjs')(site, publishAsset);
require('./hanging-gardens/build.cjs')(site, publishAsset);
require('./snowbell-peak/build.cjs')(site, publishAsset);
require('./bell-in-the-mist/build.cjs')(site, (bytes, ext) => '../' + publishAsset(bytes, ext));
require('./living-world/build.cjs')(site);
require('./three-lost-lights/build.cjs')(site);
require('./three-cold-kettles/build.cjs')(site);
require('./three-brass-locks/build.cjs')(site);
require('./sea-comes-back/build.cjs')(site);
require('./the-lantern-vale/build.cjs')(site);
require('./snowbell-mountain/build.cjs')(site);
require('./silvercurrent/build.cjs')(site);
require('./moon-gate/build.cjs')(site);
require('./share.cjs')(site);
require('./family.cjs').publish(site, publishAsset);
