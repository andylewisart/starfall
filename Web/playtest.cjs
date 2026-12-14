// Local family playtest. Nothing here is included in the Pages build.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const site = path.join(__dirname, '../_site');
const titles = ['The Lantern Vale','Snowbell Peak','Silvercurrent Run','The Pearl of Moon Gate'];
const pages = titles.map((title,i) => '/Level ' + (i+1) + '/' + title + '.html');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg'};
const host = '127.0.0.1';
const port = 43174;
const base = 'http://' + host + ':' + port;

function createPlaytest() {
  const helper = fs.readFileSync(path.join(__dirname,'playtest.js'),'utf8');
  let live = null, mark = null;
  const server = http.createServer((req,res) => {
    const origin = 'http://' + host + ':' + server.address().port;
    const end = (code,body='') => { res.statusCode = code; res.end(body); };
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    if ('http://' + req.headers.host !== origin) return end(403);
    let file;
    try { file = decodeURIComponent(req.url.split('?')[0]); } catch { return end(400); }
    if (file === '/spot/live' || file === '/spot/mark') {
      if (req.method !== 'POST' || req.headers.origin !== origin ||
          req.headers['content-type'] !== 'application/json') return end(403);
      let data = '';
      req.setEncoding('utf8');
      req.on('data', part => { if (data.length <= 4096) data += part; });
      req.on('end', () => {
        if (data.length > 4096) return end(413);
        let spot;
        try { spot = JSON.parse(data); } catch { return end(400); }
        if (!spot || !Number.isFinite(spot.x) || !Number.isFinite(spot.y) ||
            !Number.isInteger(spot.level) || !pages[spot.level-1]) return end(400);
        live = {spot, time:Date.now()};
        if (file === '/spot/mark') mark = live;
        end(204);
      });
      return;
    }
    if (req.method !== 'GET') return end(405);
    if (file === '/spot') {
      if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return end(403);
      const age = sample => sample && {...sample.spot,secondsAgo:Math.floor((Date.now()-sample.time)/1000)};
      res.setHeader('Content-Type','application/json');
      return end(200,JSON.stringify({live:age(live),marked:age(mark)}));
    }
    if (/^\/[1-4]$/.test(file)) {
      res.setHeader('Location',encodeURI(pages[Number(file[1])-1]));
      return end(302);
    }
    if (file === '/') file = '/index.html';
    const level = pages.indexOf(file)+1;
    if (!level && !['/index.html','/title.css','/title.mp3','/starfall.png'].includes(file)
        && !/^\/assets\/[a-f0-9]{24}\.(mp3|png)$/.test(file)) return end(404);
    const name = path.join(site,file);
    if (!fs.existsSync(name)) return end(404,'Build Starfall with node Web/build.cjs first.');
    res.setHeader('Content-Type',types[path.extname(name)]);
    if (level) {
      // Add the observer only to the response, leaving even the local build untouched.
      const html = fs.readFileSync(name,'utf8');
      const hook = "resize();hud();$('loading').hidden=true;";
      if (!html.includes(hook)) return end(500,'The playtest hook needs updating.');
      return end(200,html.replace(hook,() => hook + '\n' + helper +
        '\nstartPlaytest(' + level + ',()=>({s,paused,story,mode,atlas}));\n'));
    }
    const stream = fs.createReadStream(name);
    stream.on('error',() => res.destroy());
    stream.pipe(res);
  });
  return server;
}

if (require.main === module) {
  if (process.argv.includes('--where')) {
    fetch(base+'/spot').then(r=>r.json()).then(state=>console.log(JSON.stringify(state,null,2)))
      .catch(()=>{console.error('The local playtest is offline.');process.exitCode=1;});
  } else {
    createPlaytest().listen(port,host,()=>console.log('Local Starfall playtest at '+base));
  }
}
module.exports = {createPlaytest};
