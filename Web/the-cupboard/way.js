// Which way is it? A map of everything one can stand on, and how one gets from there to there. Only the arrow uses it, and only when somebody is lost.
(function(G){
'use strict';
const N=[];const add=(k,a,b,y,o={})=>{N.push({k,a,b,y,i:N.length,e:[],...o});return N[N.length-1];};
for(const [a,b,y,kind] of G.ground)if(y>-50)add('g',a,b,y,{kind});
const MO=G.lampSpots.filter(q=>!q[3]).map(q=>add('moon',q[0]-.3,q[0]+.3,q[1]-q[2]-.85));
const LI=G.lifts.map((q,j)=>add('lift',q.a,q.b,q.y0,{lift:j,y1:q.y1,s1:q.soft1||q.y1}));
const WA=[...new Map(G.waters.map(w=>[w.id,w])).values()].map(w=>add('water',w.A,w.B,w.L));
const ST=G.stairs.flatMap(s=>[[s.up,s.down],[s.down,s.up]]);
const gap=(p,q)=>Math.max(0,q.a-p.b,p.a-q.b),clamp=G.clamp;
// Is a wall of the street between two spots?
const solid=(p,q,H=0)=>{const y=Math.min(p.y,q.y)+.2,x0=Math.min(clamp((q.a+q.b)/2,p.a,p.b),clamp((p.a+p.b)/2,q.a,q.b)),x1=Math.max(clamp((q.a+q.b)/2,p.a,p.b),clamp((p.a+p.b)/2,q.a,q.b));return G.rock.some(([a,b,lo,hi])=>y>lo&&y<hi-.3&&x1>a&&x0<b&&Math.max(p.y,q.y)+H<hi);};
const link=(p,q,c,o={})=>p.e.push({to:q,c,...o});
// Three parts of the house that only stairs, trapdoors and hatches join; and storeys with a ceiling between them, except where it is open.
const part=p=>G.part(p.y+.3,(p.a+p.b)/2),under=(p,q)=>part(p)!==part(q);
const ceil=(p,q)=>{const lo=Math.min(p.y,q.y)+.2,hi=Math.max(p.y,q.y)-.3;if(hi<=lo)return false;const a=Math.max(p.a,q.a)-3,b=Math.min(p.b,q.b)+3,x0=Math.min(a,b),x1=Math.max(a,b);for(let i=0;i<=10;i++)if(G.roof(x0+(x1-x0)*i/10,lo)>hi)return false;return true;};
// Does she land there, or is there something in between?
const falls=(x,s,p,q)=>[.6,1.4,2.3,3.2,4.1].some(o=>{const X=x+s*o;if(X<q.a||X>q.b)return false;return !N.some(n=>n.k==='g'&&n!==q&&n!==p&&X>n.a&&X<n.b&&n.y<p.y+.3&&n.y>q.y+.2);});
const join=(p,q)=>{if(p===q)return;const g=gap(p,q),up=q.y-p.y;if(under(p,q)||ceil(p,q))return;
  if(p.k==='g'&&q.k==='g'){if(solid(p,q)&&up<.8||solid(p,q,2.6))return;if(up>.4&&up<=3.3&&g<=2.6&&/drum|jelly/.test(p.kind)){link(p,q,3+g+up,{bounce:true});return;}if(up>=-.05){if(up<=2.4&&g<=3.7-Math.max(0,up)*.55)link(p,q,2+g+up);else if(up<=3.9&&g<=6.6-Math.max(0,up)*.6)link(p,q,6+g+up,{lucky:true});else if(up<=5.2&&g<=3)link(p,q,400+g+up,{hard:true});}
    else{const d=-up,reach=3.6+Math.min(3,d*.35);if((q.a<p.a-.3&&p.a-q.b<reach&&falls(p.a,-1,p,q)||q.b>p.b+.3&&q.a-p.b<reach&&falls(p.b,1,p,q)))link(p,q,2+g+d*.25,{drop:true});}}
  else if(p.k==='g'&&q.k==='moon'){{const dy=q.y-(p.y+1);if(dy<=-1.7&&dy>-5&&g<4.2&&g>.2)link(p,q,7+g);}const dy=q.y-(p.y+1),dx=g;if(dy>-1.7&&dy<5.6&&Math.hypot(dx,dy-2)<5.6)link(p,q,5+g);}
  else if(p.k==='moon'&&q.k==='g'){if(q.y>p.y&&G.roof((p.a+p.b)/2,p.y)<q.y)return;if(q.y<p.y-1){const m=clamp((p.a+p.b)/2,q.a+.2,q.b-.2);if(![0,.8,-.8,1.6,-1.6,2.4,-2.4].some(o=>{const X=m+o;return X>q.a&&X<q.b&&!N.some(n=>n.k==='g'&&n!==q&&X>n.a&&X<n.b&&n.y<p.y-.2&&n.y>q.y+.2);}))return;}if(g<5&&q.y<p.y+1.6||g<2.6&&q.y<p.y+2.8)link(p,q,4+g);}
  else if(p.k==='moon'&&q.k==='moon'){if(Math.hypot(g,q.y-p.y)<6.6&&q.y<p.y+5.4||g<8.4&&q.y<p.y+1.8&&q.y>p.y-2)link(p,q,5+g);}
  else if(p.k==='g'&&q.k==='water'){if(g<2.5&&p.y>q.y&&[p.a-1.1,p.b+1.1].some(x=>x>q.a&&x<q.b&&!G.rock.some(([a,b,lo,hi])=>x>a&&x<b&&hi>q.y&&lo<p.y)))link(p,q,6+g);}
  else if(p.k==='water'&&q.k==='g'){if(up<2.6&&up>-1&&g<1.9)link(p,q,3+g+Math.max(0,1.7-(q.b-q.a)*.5)*2);}
  else if(p.k==='water'&&q.k==='moon'){if(up<5&&up>0&&g<1)link(p,q,14+g);}};
for(const p of N)for(const q of N)join(p,q);
// The water in the cellar and in the ship hall rises: what lies under it is no longer a place to stand, and its banks are others.
const wet=()=>{for(const n of WA){const w=G.waters.find(w=>w.A===n.a&&w.B===n.b);if(!w||Math.abs(w.L-n.y)<.25)continue;n.y=w.L;n.e.length=0;for(const p of N){p.e=p.e.filter(e=>e.to!==n);if(p!==n){join(p,n);join(n,p);}}}for(const p of N)if(p.k==='g')p.wet=WA.some(n=>p.a>n.a-.5&&p.b<n.b+.5&&p.y<n.y-.1&&p.y>n.y-8);};
// Straight down through a shelf.
for(const p of N)if(p.k==='g'){let x=(p.a+p.b)/2;if(!G.canDrop(x,p.y)){x=[.25,.4,.6,.75].map(k=>p.a+(p.b-p.a)*k).find(x=>G.canDrop(x,p.y));if(x===undefined)continue;}let b=null;for(const q of N)if(q.k==='g'&&q.y<p.y-.3&&x>q.a&&x<q.b&&(!b||q.y>b.y))b=q;if(b)link(p,b,3+(p.y-b.y)*.3,{down:x});}
const on=(x,y)=>{let b=null;for(const p of N)if(p.k==='g'&&x>p.a-.3&&x<p.b+.3&&Math.abs(p.y-y)<.35&&(!b||p.y>b.y))b=p;return b;};
for(const [a,b] of ST){const p=on(a.x,a.y),q=on(b.x,b.y);if(p&&q)link(p,q,8,{stair:a,need:a.need||b.need});}
for(const l of G.links){const p=on(l.a.x,l.a.y),q=on(l.b.x,l.b.y);if(p&&q){link(p,q,9,{stair:l.a,need:l.need});link(q,p,9,{stair:l.b,need:l.need});}}
// From outside back in: the basket, then the flap.
{const p=on(-50,G.TOP),l=on(-43.3,4.56),q=on(-34,G.TOP);if(p&&l&&q){link(p,l,16,{hoist:true});link(l,q,9,{stair:{x:-43.3,y:4.56}});}}
// For tests: from where to where, on foot, or with whoever she has.
G.wayMap={N,on};
const ok=(e,h)=>(!e.need||G.was[e.need])&&(!e.lucky||h.lucky)&&(!e.fire||h.fire)&&(!e.soft||!!G.D.soft);
const path=G.wayPath=(from,to,h)=>{wet();const D=new Float64Array(N.length).fill(1e9),P=[],done=new Uint8Array(N.length);D[from.i]=0;for(;;){let b=-1;for(let i=0;i<N.length;i++)if(!done[i]&&D[i]<1e9&&(b<0||D[i]<D[b]))b=i;if(b<0||b===to.i)break;done[b]=1;for(const e of N[b].e){if(!ok(e,h)||e.to.wet||h.ban?.(N[b],e.to))continue;const w=e.c+Math.abs((N[b].a+N[b].b)/2-(e.to.a+e.to.b)/2)*.25,d=D[b]+w;if(d<D[e.to.i]){D[e.to.i]=d;P[e.to.i]={from:N[b],e};}}}
  if(D[to.i]>=1e9)return null;const L=[];for(let n=to;n!==from;){const q=P[n.i];L.unshift(q);n=q.from;}return {cost:D[to.i],steps:L};};
let last=null;
const here=g=>{const p=g.ground?on(g.x,g.y):null;if(p)return last=p;const q=G.liftS?.find(q=>q.on);if(q)return N.find(n=>n.k==='lift'&&G.lifts[n.lift].id===q.id)||last;if(g.inSea){const w=WA.find(w=>g.x>w.a-1&&g.x<w.b+1&&Math.abs(w.y-g.y)<14);if(w)return last=w;}return last;};
const nearest=(x,y)=>{let b=null,d=1e9;for(const p of N)if(p.k==='g'&&G.part(p.y+.3,(p.a+p.b)/2)===G.part(y+.3,x)){const dx=Math.max(0,p.a-x,x-p.b),dy=y-p.y,k=dx+(dy<-.4?20-dy:dy);if(k<d){d=k;b=p;}}return b;};
// Where she should go now, to reach a place: [x, y, a step only], and what the whole way costs.
G.wayTo=(x,y,h)=>{const g=G.girl,a=here(g),b=nearest(x,y);if(!a||!b)return {at:[x,y+1],cost:Math.abs(x-g.x)+Math.abs(y-g.y)};if(a===b)return {at:[x,y+1],cost:Math.abs(x-g.x)};const r=path(a,b,h);if(!r)return {at:[x,y+1],cost:500+Math.abs(x-g.x)+Math.abs(y-g.y)};
  const s=r.steps[0],q=s.e.to,m=.7,cx=clamp(g.x,q.a+Math.min(m,(q.b-q.a)/2),q.b-Math.min(m,(q.b-q.a)/2));let at;
  if(s.e.hoist){const h=G.aims.hoist();at=[h[0],h[1]+1,1];}else if(s.e.down!==undefined)at=[s.e.down,a.y-1.6,1];else if(s.e.stair)at=[s.e.stair.x,s.e.stair.y+1,1];else if(q.k==='lift'){const l=G.liftS?.find(l=>l.id===G.lifts[q.lift].id);at=l?[l.x,l.y+1,1]:[(q.a+q.b)/2,q.y+1,1];}else if(q.k==='moon')at=[(q.a+q.b)/2,q.y,1];
  else if(s.e.drop&&cx>a.a-.2&&cx<a.b+.2){const L=Math.abs(g.x-a.a)+(q.a<a.a-.3?0:99),R=Math.abs(g.x-a.b)+(q.b>a.b+.3?0:99);at=[L<R?a.a-1.1:a.b+1.1,a.y+.4,1];}
  else at=[cx,q.y+.9,1];return {at,cost:r.cost};};
})(window.W);
