// The family menu shares one template between local folders and GitHub Pages.
'use strict';
const fs=require('node:fs'),path=require('node:path');
function pack(out){
  const play=path.join(out,'Play');
  fs.mkdirSync(play,{recursive:true});
  require('./snowbell-peak/build.cjs')(out);
  require('./hanging-gardens/build.cjs')(play);
  require('./six-spells/build.cjs')(play);
  require('./bell-in-the-mist/build.cjs')(play);
  publish(out);
  console.log('Ready',path.join(out,'Starfall.html'));
}
function publish(site,publishAsset){
  const out=publishAsset?path.join(site,'play'):site;
  fs.mkdirSync(publishAsset?out:path.join(out,'Play/gallery'),{recursive:true});
  const captions=fs.readFileSync(path.join(__dirname,'snowbell-peak/ice.vtt')).toString('base64');
  let index=fs.readFileSync(path.join(__dirname,'family.html'),'utf8').replace('@captions',captions);
  for(const file of ['hanging-gardens/art/wordmark.webp','hanging-gardens/art/frieze.webp',
    'snowbell-peak/art/overture.webp','six-spells/art/foxglove.webp','six-spells/art/highrail.webp',
    'six-spells/art/hush.webp','snowbell-peak/intro.mp4','snowbell-peak/ice.mp4']){
    const source=path.join(__dirname,file),local='Play/gallery/'+path.basename(file);
    if(publishAsset){
      // Reuse each painting and movie at the same URL as the chapter or puzzle.
      const url=file.startsWith('six-spells/')?file:publishAsset(fs.readFileSync(source),path.extname(file));
      index=index.replaceAll(local,'../'+url);
    }else fs.copyFileSync(source,path.join(out,local));
  }
  if(publishAsset){
    index=index.replace('Snowbell%20Peak.html','../snowbell-peak/')
      .replace('Play/The%20Bell%20in%20the%20Mist.html','../bell-in-the-mist/')
      .replaceAll('Play/','../').replaceAll('/index.html"','/"');
  }
  fs.writeFileSync(path.join(out,publishAsset?'index.html':'Starfall.html'),index);
}
if(require.main===module){
  if(!process.argv[2])throw Error('Pass an output folder for the offline game.');
  pack(path.resolve(process.argv[2]));
}
module.exports=pack;
module.exports.publish=publish;
