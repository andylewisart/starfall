// Both levels use the same cut lines. All dimensions here are source pixels.
// left/right bound the walkable lip. Keep the margin outside it for overhangs.
// A run of intact bays always ends at a matching column or rock face.
function makeLedges(c,images,atlas){
 const layouts={
   //          row, bottom, lip, left, right, first join, last join, bays, nominal zoom, compact column/row
   grass:     [ 34, 350,  97,  26,1510, 266,1270,4,.60, 0,0],
   timber:    [365, 686, 422,  22,1514, 413,1123,3,.54, 0,2],
   stone:     [690,1010, 741,  19,1517, 319,1217,3,.53, 1,0],
   snow:      [  0, 360, 111,  41,1490, 298,1238,4,.53, 0,1],
   vault:     [365, 688, 409,  40,1496, 386,1150,3,.47, 1,0],
   ice:       [690,1010, 753,  40,1492, 227,1309,4,.43, 1,1],
   crystal:   [690,1010, 753,  40,1492, 227,1309,4,.50, 1,2]
 };
 const small=[[121,432,176],[494,795,546],[875,1190,941]];
 const cache=new Map();
 function assemble(kind,w){
   const [top,bottom,lip,left,right,a,b,bays,zoom,col,row]=layouts[kind];
   if(w<=323){
     const [y,end,surface]=small[row],x=col*627;
     return {pic:images['compact.png'],x,y,width:627,h:end-y,dx:21,dy:surface-y,span:585};
   }
   // Alternate forward and reflected spans. Adjacent pieces share the very
   // same edge pixels. For partial runs, turn at an interior pier and return
   // to the left end. No tile is cut off at the edge of a platform.
   const count=Math.max(0,Math.round((w/zoom-2*(a-left))/((b-a)/bays)));
   const cacheKey=kind+count;
   if(cache.has(cacheKey))return cache.get(cacheKey);
   const parts=[[0,a]];
   let n=count,forward=true;
   while(n>=bays){
     parts.push(forward?[a,b]:[b,a]);forward=!forward;n-=bays;
   }
   const src=images[atlas+'.png'];
   const end=forward?a:b,step=(forward?1:-1)*(b-a)/bays;
   if(n){
     const cut=Math.round(end+n*step/2);
     parts.push([end,cut],[cut,end]);
   }
   parts.push(forward?[a,0]:[b,src.width]);
   const pic=document.createElement('canvas');
   pic.width=parts.reduce((sum,[u,v])=>sum+Math.abs(v-u),0);
   pic.height=bottom-top;
   const g=pic.getContext('2d');
   let x=0;
   for(const [u,v] of parts){
     const width=Math.abs(u-v);
     g.setTransform(u<v?1:-1,0,0,1,u<v?x:x+width,0);
     g.drawImage(src,Math.min(u,v),top,width,pic.height,0,0,width,pic.height);
     x+=width;
   }
   const result={pic,x:0,y:0,width:pic.width,h:pic.height,dx:left,dy:lip-top,
     span:pic.width-left-(forward?left:src.width-right)};
   // A restored offscreen canvas is empty. Reassemble it from the source
   // sheet the next time this width is visible.
   pic.addEventListener('contextrestored',()=>cache.delete(cacheKey),{once:true});
   cache.set(cacheKey,result);
   return result;
 }
 return function draw(kind,x,y,w){
   const tile=assemble(kind,w),scale=w/tile.span;
   c.drawImage(tile.pic,tile.x,tile.y,tile.width,tile.h,
     x-tile.dx*scale,y-tile.dy*scale,tile.width*scale,tile.h*scale);
 };
}

function sizeGameCanvas(canvas){
 const w=Math.min(2560,Math.max(1600,Math.round(canvas.getBoundingClientRect().width*devicePixelRatio/16)*16));
 if(canvas.width!==w){canvas.width=w;canvas.height=w*9/16}
}

// Piers sit behind the playable layer. Keep the space around lower paths
// clear, and let the far ends disappear into the valley haze.
function makePiers(c,images){
 const src=images['piers.png'],w=418,h=1220;
 const plates=[];
 function plate(j){
   const tile=document.createElement('canvas');
   tile.width=w;tile.height=h;
   const g=tile.getContext('2d');
   g.drawImage(src,j*w,12,w,h,0,0,w,h);
   g.globalCompositeOperation='source-atop';g.fillStyle='#140c43a3';g.fillRect(0,0,w,h);
   g.globalCompositeOperation='destination-in';
   const mask=g.createLinearGradient(0,0,0,h);
   mask.addColorStop(0,'#fff');mask.addColorStop(.48,'#ffffffdf');mask.addColorStop(1,'#ffffff00');
   g.fillStyle=mask;g.fillRect(0,0,w,h);
   tile.addEventListener('contextrestored',()=>{plates[j]=null},{once:true});
   return tile;
 }
 return function support(p,r,kind){
   if(p.lock||p.w<410)return;
   const size=kind===0?Math.min(373,p.w*.75):kind===1?188:159;
   const n=Math.max(1,Math.floor(p.w/(kind===0?370:365)));
   for(let j=0;j<n;j++){
     const x=p.x+p.w*(j+.5)/n;
     if(r.platforms.some(o=>o.y>p.y&&x+size*.32>o.x&&x-size*.32<o.x+o.w))continue;
     c.drawImage(plates[kind]??=plate(kind),x-size/2,p.y+(kind===0?21:9),size,size*h/w);
   }
 };
}
