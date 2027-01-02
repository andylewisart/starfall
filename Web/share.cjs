// Many levels use the same pictures, films and sounds. Each file is kept once on the site; every other level reads it from there.
// Runs after the levels are built. AT: file name -> where that level finds it.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const LEVELS=['living-world','the-lantern-vale','snowbell-mountain','silvercurrent','moon-gate','the-cupboard','the-great-wheel','three-cold-kettles','three-lost-lights','three-brass-locks','sea-comes-back'];
// How each generation of the engine asks for a file, and what it asks for afterwards.
const ASK=[["(G.AT?.[j.f]||'art/')+j.f","(AT[j.f]||'art/'+j.f)"],["(G.AT?.[m.file]||'art/')+m.file","(AT[m.file]||'art/'+m.file)"],["(G.AT?.[f]||'art/')+f","(AT[f]||'art/'+f)"],["fetch('art/'+j.f,","fetch(AT[j.f]||'art/'+j.f,"],["a.src='art/'+m.file","a.src=AT[m.file]||'art/'+m.file"],["fetch('art/'+id+(/\\./.test(id)?'':'.webp'))","fetch(AT[id+(/\\./.test(id)?'':'.webp')]||'art/'+id+(/\\./.test(id)?'':'.webp'))"]];
module.exports=function share(site){
  const first=new Map(),levels=LEVELS.filter(l=>fs.existsSync(path.join(site,l,'index.html'))).map(l=>{
    const page=path.join(site,l,'index.html'),art=path.join(site,l,'art'),html=fs.readFileSync(page,'utf8'),files={};
    for(const f of fs.readdirSync(art))files[f]=path.join(art,f);
    const at=html.match(/G\.AT=(\{[^}]*\});/);if(at)for(const [f,d] of Object.entries(JSON.parse(at[1])))files[f]=path.join(site,l,d,f);
    return {l,page,html,files};});
  const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  // What a page names outright (its style sheet does) stays next to it.
  for(const q of levels){q.own={};for(const f in q.files){const h=q.own[f]=hash(q.files[f]);if(!first.has(h))first.set(h,{l:q.l,f,from:q.files[f]});}}
  let saved=0;const drop=[],keep=new Set([...first.values()].map(o=>path.resolve(site,o.l,'art',o.f)));
  for(const o of first.values()){const to=path.join(site,o.l,'art',o.f);if(!fs.existsSync(to))fs.copyFileSync(o.from,to);}
  for(const q of levels){const AT={};let html=q.html;
    for(const f in q.files){const o=first.get(q.own[f]),mine=path.resolve(site,q.l,'art',f);if(o.l===q.l&&o.f===f)continue;if(html.includes('art/'+f))continue;AT[f]=(o.l===q.l?'art/':'../'+o.l+'/art/')+o.f;if(fs.existsSync(mine)&&!keep.has(mine))drop.push(mine);}
    let n=0;for(const [a,b] of ASK)if(html.includes(a)){html=html.split(a).join(b);n++;}
    if(n<2)throw Error('share: '+q.l+' asks for its files in a way not known here');
    const i=html.indexOf('<script');fs.writeFileSync(q.page,html.slice(0,i)+'<script>const AT='+JSON.stringify(AT)+';</script>\n'+html.slice(i));}
  for(const f of drop){saved+=fs.statSync(f).size;fs.unlinkSync(f);}
  console.log('Shared files between '+levels.length+' levels, '+(saved/1e6).toFixed(1)+' MB saved');
};
if(require.main===module)module.exports(path.resolve(process.argv[2]));
