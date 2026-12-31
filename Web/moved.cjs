// The earlier levels, puzzles and test levels live at andylewisart/starfall-prototypes. Their old addresses here forward to them.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const NEW='https://andylewisart.github.io/starfall-prototypes/';
const PAGES=['Level 1/The Lantern Vale.html','Level 2/Snowbell Peak.html','Level 3/Silvercurrent Run.html','Level 4/The Pearl of Moon Gate.html',
  ...['snowbell-peak','hanging-gardens','bell-in-the-mist','play','living-world','three-lost-lights','three-cold-kettles','three-brass-locks','sea-comes-back',
    'six-spells','six-spells/firebird-mill','six-spells/foxfire-grove','six-spells/midnight-post','six-spells/moonmoth-lake','six-spells/starwhale-lullaby','six-spells/sunseed-ferry'].map(d=>d+'/')];
module.exports=function moved(site){
  for(const p of PAGES){
    const url=NEW+encodeURI(p),file=path.join(site,p.endsWith('/')?p+'index.html':p);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    // The script keeps what follows the address (?small, ?muted); the refresh is for browsers without it.
    fs.writeFileSync(file,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Starfall has moved this page</title>'
      +'<script>location.replace('+JSON.stringify(url)+'+location.search+location.hash)</script><meta http-equiv="refresh" content="1;url='+url+'"><p>This page has moved to <a href="'+url+'">'+url+'</a>.</p></html>\n');
  }
};
