// Which way is it? A map of everything one can stand on, and how one gets from there to there. Only the arrow uses it, and only when somebody is lost.
(function(G){
'use strict';
const N=[];const add=(k,a,b,y,o={})=>{N.push({k,a,b,y,i:N.length,e:[],...o});return N[N.length-1];};
for(const [a,b,y] of G.ground)if(y>-50)add('g',a,b,y);
const MO=G.lampSpots.filter(q=>!q[3]).map(q=>add('moon',q[0]-.3,q[0]+.3,q[1]-q[2]-.85));
const LI=G.lifts.map((q,j)=>add('lift',q.a,q.b,q.y0,{lift:j,y1:q.y1,s1:q.soft1||q.y1}));
const WA=[...new Map(G.waters.map(w=>[w.id,w])).values()].map(w=>add('water',w.A,w.B,w.L));
const ST=G.stairs.flatMap(s=>[[s.up,s.down],[s.down,s.up]]);
const gap=(p,q)=>Math.max(0,q.a-p.b,p.a-q.b),clamp=G.clamp;
// Is a wall of the street between two spots?
const solid=(p,q)=>{const y=Math.min(p.y,q.y)+.2,x0=Math.min(clamp((q.a+q.b)/2,p.a,p.b),clamp((p.a+p.b)/2,q.a,q.b)),x1=Math.max(clamp((q.a+q.b)/2,p.a,p.b),clamp((p.a+p.b)/2,q.a,q.b));return G.rock.some(([a,b,lo,hi])=>y>lo&&y<hi-.3&&x1>a&&x0<b&&Math.max(p.y,q.y)<hi);};
const link=(p,q,c,o={})=>p.e.push({to:q,c,...o});
const under=(p,q)=>p.y<-4.5!==q.y<-4.5&&p.k!=='stairs';
for(const p of N)for(const q of N){if(p===q)continue;const g=gap(p,q),up=q.y-p.y;
  if(under(p,q)){if(!(p.k==='moon'&&q.k==='moon')){const w=G.well,top=p.y>q.y?p:q,low=p.y>q.y?q:p;if(!(top.a<w.b+2&&top.b>w.a-2&&top.y<5&&(low.a<w.b+5&&low.b>w.a-5)))continue;if(up>0&&p.k!=='moon')continue;}}
  if(p.k==='g'&&q.k==='g'){if(solid(p,q)&&up<.8)continue;if(up>=-.05){if(up<=2.4&&g<=3.7-Math.max(0,up)*.55)link(p,q,2+g+up);else if(up<=3.9&&g<=6.6-Math.max(0,up)*.6)link(p,q,6+g+up,{lucky:true});else if(up<=5.2&&g<=3)link(p,q,400+g+up,{hard:true});}
    else{const d=-up,L=Math.min(q.b,p.a)-q.a,R=q.b-Math.max(q.a,p.b);const reach=3.6+Math.min(3,d*.35);if(q.a<p.a-.3&&p.a-q.b<reach||q.b>p.b+.3&&q.a-p.b<reach)link(p,q,2+g+d*.25,{drop:true});}}
  else if(p.k==='g'&&q.k==='moon'){const dy=q.y-(p.y+1),dx=g;if(dy>-1.7&&dy<5.6&&Math.hypot(dx,dy-2)<5.6)link(p,q,5+g);}
  else if(p.k==='moon'&&q.k==='g'){if(g<5&&q.y<p.y+1.6||g<2.6&&q.y<p.y+2.8)link(p,q,4+g);}
  else if(p.k==='moon'&&q.k==='moon'){if(Math.hypot(g,q.y-p.y)<6.6&&q.y<p.y+5.4||g<8.4&&q.y<p.y+1.8&&q.y>p.y-2)link(p,q,5+g);}
  else if(p.k==='g'&&q.k==='lift'){if(Math.abs(p.y-q.y)<2.4&&g<3)link(p,q,5+g,{fire:true});}
  else if(p.k==='lift'&&q.k==='g'){if(q.y>p.y+1&&q.y<p.s1+2.3&&g<3.7)link(p,q,4+(q.y-p.y)/1.9+g,q.y<p.y1+2.3?{}:{soft:true});}
  else if(p.k==='g'&&q.k==='water'){if(g<2.5&&p.y>q.y&&!solid(p,q))link(p,q,(under(p,q)?26:6)+g,under(p,q)?{well:true}:{});}
  else if(p.k==='water'&&q.k==='g'){if(up<2.6&&up>-1&&g<1.9)link(p,q,3+g+Math.max(0,1.7-(q.b-q.a)*.5)*2);}
  else if(p.k==='water'&&q.k==='moon'){if(up<5&&up>0&&g<1)link(p,q,14+g);}}
const on=(x,y)=>{let b=null;for(const p of N)if(p.k==='g'&&x>p.a-.3&&x<p.b+.3&&Math.abs(p.y-y)<.35&&(!b||p.y>b.y))b=p;return b;};
for(const [a,b] of ST){const p=on(a.x,a.y),q=on(b.x,b.y);if(p&&q)link(p,q,8,{stair:a});}
// For tests: from where to where, on foot, or with whoever she has.
G.wayMap={N,on};
const ok=(e,h)=>(!e.lucky||h.lucky)&&(!e.fire||h.fire)&&(!e.soft||!!G.D.soft);
const path=G.wayPath=(from,to,h)=>{const D=new Float64Array(N.length).fill(1e9),P=[],done=new Uint8Array(N.length);D[from.i]=0;for(;;){let b=-1;for(let i=0;i<N.length;i++)if(!done[i]&&D[i]<1e9&&(b<0||D[i]<D[b]))b=i;if(b<0||b===to.i)break;done[b]=1;for(const e of N[b].e){if(!ok(e,h))continue;const w=e.c+Math.abs((N[b].a+N[b].b)/2-(e.to.a+e.to.b)/2)*.25,d=D[b]+w;if(d<D[e.to.i]){D[e.to.i]=d;P[e.to.i]={from:N[b],e};}}}
  if(D[to.i]>=1e9)return null;const L=[];for(let n=to;n!==from;){const q=P[n.i];L.unshift(q);n=q.from;}return {cost:D[to.i],steps:L};};
let last=null;
const here=g=>{const p=g.ground?on(g.x,g.y):null;if(p)return last=p;const q=G.liftS?.find(q=>q.on);if(q)return N.find(n=>n.k==='lift'&&G.lifts[n.lift].id===q.id)||last;if(g.inSea){const w=WA.find(w=>g.x>w.a-1&&g.x<w.b+1&&(w.y<-5)===(g.y<-5));if(w)return last=w;}return last;};
const nearest=(x,y)=>{let b=null,d=1e9;for(const p of N)if(p.k==='g'){const dx=Math.max(0,p.a-x,x-p.b),dy=y-p.y,k=dx+(dy<-.4?20-dy:dy);if(k<d){d=k;b=p;}}return b;};
// Where she should go now, to reach a place: [x, y, a step only], and what the whole way costs.
G.wayTo=(x,y,h)=>{const g=G.girl,a=here(g),b=nearest(x,y);if(!a||!b)return {at:[x,y+1],cost:Math.abs(x-g.x)+Math.abs(y-g.y)};if(a===b)return {at:[x,y+1],cost:Math.abs(x-g.x)};const r=path(a,b,h);if(!r)return {at:[x,y+1],cost:500+Math.abs(x-g.x)+Math.abs(y-g.y)};
  const s=r.steps[0],q=s.e.to,m=.7,cx=clamp(g.x,q.a+Math.min(m,(q.b-q.a)/2),q.b-Math.min(m,(q.b-q.a)/2));let at;
  if(s.e.well)at=[(G.well.a+G.well.b)/2,a.y+.4,1];else if(s.e.stair)at=[s.e.stair.x,s.e.stair.y+1,1];else if(q.k==='lift'){const l=G.liftS?.find(l=>l.id===G.lifts[q.lift].id);at=l?[l.x,l.y+1,1]:[(q.a+q.b)/2,q.y+1,1];}else if(q.k==='moon')at=[(q.a+q.b)/2,q.y,1];
  else if(s.e.drop&&cx>a.a-.2&&cx<a.b+.2){const L=Math.abs(g.x-a.a)+(q.a<a.a-.3?0:99),R=Math.abs(g.x-a.b)+(q.b>a.b+.3?0:99);at=[L<R?a.a-1.1:a.b+1.1,a.y+.4,1];}
  else at=[cx,q.y+.9,1];return {at,cost:r.cost};};
})(window.W);
