// Reuse the gilded enamel from the button atlas. Only the centre and
// straight rails stretch. Keep the blue cabochon at its original aspect.
(()=>{
  // The inline PNGs exceed the browser's custom property size limit.
  // Use a short, document-local URL for each self-contained atlas.
  for(const name of ['buttons','charms']){
    let url=assets[name+'.png'];
    if(url.startsWith('data:')){
      const raw=atob(url.slice(url.indexOf(',')+1));
      const bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    }
    document.documentElement.style.setProperty('--'+name,'url("'+url+'")');
  }
  // Directly opening a loose Pages build on disk gives its external PNGs
  // opaque origins. The self-contained chapter uses embedded data instead.
  if(location.protocol==='file:'&&!assets['buttons.png'].startsWith('data:'))return;
  const art=new Image();
  art.onload=()=>{
    const tile=document.createElement('canvas');
    const brush=tile.getContext('2d');
    function piece(name,x,y,w,h){
      tile.width=w;tile.height=h;
      brush.drawImage(art,x,y,w,h,0,0,w,h);
      if(name==='enamel')brush.drawImage(art,101,769,8,36,81,109,132,36);
      document.documentElement.style.setProperty('--'+name,'url('+tile.toDataURL()+')');
    }
    piece('enamel',12,660,297,147);
    piece('brooch',99,778,127,43);
  };
  art.src=assets['buttons.png'];
})();

function showTally(s,goal,underwater=false){
  const panel=document.getElementById('counters');
  const label=[s.stars,s.secrets,s.total,goal,underwater].join(':');
  if(panel.dataset.label===label)return;
  const parts=underwater?[]:[['points','★ '+s.stars]];
  parts.push(['jewels','◆ '+s.secrets+'/'+s.total],['goal',goal]);
  panel.dataset.label=label;
  panel.replaceChildren(...parts.map(([type,text])=>{
    const item=document.createElement('span');
    item.className=type;
    item.textContent=text+' ';
    return item;
  }));
}
