// Pack the two production chapters, six puzzle rooms and films to play
// straight from a local folder, without touching the public campaign.
'use strict';
const fs=require('node:fs'),path=require('node:path');
function pack(out){
  const play=path.join(out,'Play');
  fs.mkdirSync(play,{recursive:true});
  require('./snowbell-peak/build.cjs')(out);
  require('./hanging-gardens/build.cjs')(play);
  require('./six-spells/build.cjs')(play);
  const art=path.join(play,'gallery');
  fs.mkdirSync(art,{recursive:true});
  for(const name of ['hanging-gardens/art/wordmark','hanging-gardens/art/frieze','snowbell-peak/art/overture',
    'six-spells/art/foxglove','six-spells/art/highrail','six-spells/art/hush']){
    fs.copyFileSync(path.join(__dirname,name+'.webp'),path.join(art,path.basename(name)+'.webp'));
  }
  for(const film of ['intro','ice']){
    fs.copyFileSync(path.join(__dirname,'snowbell-peak',film+'.mp4'),path.join(art,film+'.mp4'));
  }
  const captions=fs.readFileSync(path.join(__dirname,'snowbell-peak/ice.vtt')).toString('base64');
  const index=fs.readFileSync(path.join(__dirname,'family.html'),'utf8').replace('@captions',captions);
  fs.writeFileSync(path.join(out,'Starfall.html'),index);
  console.log('Ready',path.join(out,'Starfall.html'));
}
if(require.main===module){
  if(!process.argv[2])throw Error('Pass an output folder for the offline game.');
  pack(path.resolve(process.argv[2]));
}
module.exports=pack;
