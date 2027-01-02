// The world: big murals with real depth, their own light by day and dusk, lantern light, wind in the leaves, filmed water and his shadow.
(function(G){
'use strict';
const T=THREE,u=1/138,{U,clamp,sstep,damp}=G,XW=G.XW,YH=G.YH;
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};G.rnd=rnd;
const NL=G.NL=9;                                                    // small lights that move
G.scr={value:new T.Vector2(1600,900)};G.lit={value:null};
// What every painted surface needs. Each place has its own set; the characters use the set of the place they are in.
const V4=(...a)=>new T.Vector4(...a),shared={uH:{value:null},wk:{value:V4(0,-99,-9,0)},Fl:{value:Array.from({length:NL},()=>V4(0,-99,.4,0))},Fc:{value:Array.from({length:NL},()=>new T.Color(0))}};
const mural=()=>({A:{value:null},Dk:{value:null},Gl:{value:null},Mk:{value:null},Zk:{value:null},V0:{value:null},V1:{value:null},vk:{value:new T.Vector3(0,0,0)},wr:{value:V4(0,0,1,1)},wf:{value:V4(0,1,1,99)},ra:{value:V4(0,0,1,1)},wq:{value:V4(0,0,0,0)},rb:{value:V4(0,0,1,1)},wet:{value:V4(6.1,-.2,-9,0)},MB:{value:V4(-13,9,XW,YH)},under:{value:0},own:{value:new T.Vector2(-99,99)},yo:{value:new T.Vector2(-99,99)},pool:{value:V4(999,1000,0,-1)},Lp:{value:Array.from({length:10},()=>V4(0,-99,1,0))},...shared});
const M=G.mural=mural();
const LOOK=G.LOOK=G.COMMON+G.NOISE+`
#ifdef VTX
#define TX(s,u,b) textureLod(s,u,max(b,0.))
#else
#define TX(s,u,b) texture2D(s,u,b)
#endif
uniform sampler2D A,Dk,Gl,Mk,Zk,V0,V1,uH;uniform vec3 vk;uniform vec4 wf,wr,ra,wq,rb,wet,pool,MB,wk,Lp[10],Fl[${NL}];uniform vec3 Fc[${NL}];uniform float under;
  vec2 muv(vec2 P){return vec2((P.x-MB.x)/MB.z,1.-(MB.y-P.y)/MB.w);}
  vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
  float soft(vec2 p){return noise(p)*.62+noise(p*2.17+4.3)*.38;}
  // How much of the day is gone at a place: his shadow, the dread he brings, and slow clouds. Light that has been woken holds.
  float woke(vec2 P){return smoothstep(0.,3.5,wk.z-distance(P,wk.xy));}
  float relief(vec2 uv){return textureLod(Zk,uv,0.).r*1.5-1.;}
  float gone(vec2 P){float cl=smoothstep(.50,.80,soft(P*vec2(.085,.11)+vec2(uT*.035,uT*.008)))*.42;float w=woke(P);if(under>.05)return under*(1.-w);float ks=kingAt(vec3(P,0.));return (1.-(1.-clamp(uDread*.90,0.,1.))*(1.-.92*ks)*(1.-cl))*(1.-.90*w*(1.-.80*uOpen*ks));}
  // A lantern's w below nothing is a moon: its light is blue. (What asks for lamps() colours it warm, so blue is made strong here.)
  vec3 lamps(vec2 P){vec3 g=vec3(0.);for(int i=0;i<10;i++){vec2 d=(P-Lp[i].xy)*vec2(1.,1.12);float w=Lp[i].w,e=exp(-dot(d,d)/(Lp[i].z*Lp[i].z));g+=w<0.?vec3(.16,.62,2.7)*(-w*e):vec3(w*e);}return g;}
  // Two copies of the film take turns, but never all at once: in falling water the change rides down with the water itself,
  // each strand in its own time, and on a pool it spreads in patches. vk: film shown, place in the loop 0..1, length. wf: top of the fall, speed there, pull, foot.
  float turn1(float T,float f){return 1.-smoothstep(T,T+f,vk.y)+smoothstep(T+.5,T+.5+f,vk.y);}
  float turns(vec2 P){float pool1=turn1(.06+.24*noise(P*vec2(.9,1.9)+7.),.14),k=smoothstep(wf.w+.5,wf.w-.1,P.y);if(k>.99)return pool1;
    float h=max(wf.x-P.y,0.),s=((sqrt(wf.y*wf.y+2.*wf.z*h)-wf.y)/(wf.z*vk.z)+.24*noise(vec2(P.x*3.1,3.7))+.05*noise(vec2(P.x*9.,h*.4)))/.26,c=fract(s);
    return mix(mix(turn1(.115+c*.26,.06),turn1(.115+(c-1.)*.26,.06),smoothstep(.7,1.,c)),pool1,k);}
  // The picture at P in the light of this moment. sharp: 1 for the mural itself.
  vec4 look(vec2 P,vec2 uv,vec4 m,float bias){
    // wet.w 0: there is a second picture, the same place at dusk. 1: there is none, dusk is worked out from the day.
    vec4 a=TX(A,uv,bias);vec3 day=a.rgb,dk,gw;float wm=m.r;
    if(wet.w<.5){vec3 lo=TX(A,uv,bias+1.7).rgb;dk=TX(Dk,uv,bias).rgb;dk*=clamp((day+.012)/(lo+.012),.55,1.7);gw=TX(Gl,uv,bias).rgb;}
    else{dk=day*vec3(.30,.34,.60);gw=day*vec3(.47,.27,.108);}
    if(wm>.004){vec2 q=(uv-wr.xy)/wr.zw;
      vec2 tk=vec2((P.x-pool.x)/(pool.y-pool.x),clamp((pool.z-P.y)/(pool.z-pool.w),0.,1.));float inP=step(0.,tk.x)*step(tk.x,1.)*smoothstep(.0,.08,tk.y)*smoothstep(1.,.86,tk.y)*step(pool.w,P.y);vec4 H=texture2D(uH,tk)*inP;
      q+=clamp(vec2(H.g*.16,H.b*.22)*(.35+tk.y),-.035,.035);vec2 qa=ra.xy+clamp(q,.003,.997)*ra.zw;float tn=turns(P);vec3 v=mix(TX(V0,qa,bias).rgb,TX(V1,qa,bias).rgb,tn);if(wq.z>0.){vec2 e=(uv-wq.xy)/wq.zw;float in2=smoothstep(.0,.05,min(e.x,1.-e.x))*smoothstep(.02,.10,e.y);if(in2>.003){vec2 qb=rb.xy+clamp(e.yx,.003,.997)*rb.zw;v=mix(v,mix(TX(V0,qb,bias).rgb,TX(V1,qb,bias).rgb,tn),in2);}}v=lin(v);float gl=dot(v,vec3(.3,.6,.1));
      vec3 dv=wet.w>.5?v*vec3(.30,.34,.60):v*clamp((TX(Dk,uv,3.).rgb+.004)/(TX(A,uv,4.).rgb+.004),0.,1.4);float hi=max(0.,H.g*2.6-H.b*1.8);v+=vec3(1.,.93,.80)*hi*.55;dv+=vec3(.35,.45,.75)*hi*.30;
      day=mix(day,v,wm*vk.x);dk=mix(dk,dv,wm*vk.x);}
    float k=gone(P);vec3 c=mix(day,dk,k);
    // Lantern light, as it was painted on every leaf and stone.
    c+=gw*lamps(P)*(1.05+.5*k);
    // Her star and the sparks: small lights that move. The painted depth tells which way each part faces.
    vec3 al=day/(dot(day,vec3(.3,.6,.1))+.30);vec2 e=vec2(.0022,.0052);float dx=texture2D(Mk,uv+vec2(e.x,0.)).b-texture2D(Mk,uv-vec2(e.x,0.)).b,dy=texture2D(Mk,uv+vec2(0.,e.y)).b-texture2D(Mk,uv-vec2(0.,e.y)).b;vec3 n=normalize(vec3(-dx*7.,-dy*7.,1.));
    for(int i=0;i<${NL};i++){if(Fl[i].w<.004)continue;vec3 l=vec3(Fl[i].xy-P,Fl[i].z);float d2=dot(l,l);c+=al*Fc[i]*Fl[i].w*max(dot(n,normalize(l)),0.)/(.30+d2*1.5)*smoothstep(16.,4.,d2);}
    return vec4(c,a.a);}`;
const LOOKV=G.LOOKV='#define VTX\n'+LOOK;
const uni=(m=M)=>({...U,...m});

G.build=async(scene,quality)=>{
  const t={},nearS=G.nearScene=new T.Scene();await Promise.all([['far','far'],['farD','far-d'],['sails','sails'],['lamps','lamps'],['moon','moon']].map(async([k,n])=>t[k]=await G.tex(n)));U.uKT.value=await G.tex('king',{linear:true});
  const over={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false},pre={...over,blendSrc:T.OneFactor};
  const add=(m,order,to=scene)=>{m.frustumCulled=false;m.renderOrder=order;to.add(m);return m;};
  // ---- The distance ------------------------------------------------------------------------
  const skyline=[[0,185],[60,195],[130,200],[230,195],[300,203],[400,205],[470,178],[540,204],[620,205],[700,190],[760,205],[850,200],[920,185],[980,185],[1040,180],[1130,152],[1180,168],[1270,128],[1350,152],[1400,120],[1450,150],[1470,150],[1480,110],[1520,95],[1560,105],[1600,66]];
  const sk=(()=>{const c=document.createElement('canvas');c.width=512;c.height=205;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,205);x.filter='blur(2.5px)';x.fillStyle='#fff';x.beginPath();x.moveTo(-9,-9);for(const [a,b] of skyline)x.lineTo(a*.32,b*.32-1);x.lineTo(530,20);x.lineTo(530,-9);x.fill();const k=new T.CanvasTexture(c);k.colorSpace=T.NoColorSpace;return k;})();
  const farU={F:{value:t.far},Fd:{value:t.farD},Sk:{value:sk},cn:{value:new T.Vector2()},...U};
  const far=add(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:farU,depthWrite:false,depthTest:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:G.NOISE+`uniform sampler2D F,Fd,Sk;uniform vec2 cn;uniform float uT,uDread,uGust;varying vec2 vUv;
    void main(){vec2 v=vUv;float s=texture2D(Sk,v).r,land=smoothstep(.72,.0,v.y);v.x+=cn.x*.030*land*land;
      vec3 d=texture2D(F,v,.35).rgb,k=texture2D(Fd,v,.2).rgb;
      // Clouds that travel and change shape: the painted sky carried along twice, each hiding the other's restart.
      if(s>.01){vec2 w=vec2(-.020,.0);w*=1.-smoothstep(.09,.0,distance(v*vec2(2.5,1.),vec2(.1925*2.5,.7375)));float a=fract(uT/46.),b=fract(uT/46.+.5),m=abs(a*2.-1.);vec2 p=v-w*(a-.5),q=v-w*(b-.5);
        p.y=min(p.y,.999);q.y=min(q.y,.999);d=mix(d,mix(mix(d,texture2D(F,p,.35).rgb,texture2D(Sk,p).r),mix(d,texture2D(F,q,.35).rgb,texture2D(Sk,q).r),m),s);k=mix(k,mix(mix(k,texture2D(Fd,p,.2).rgb,texture2D(Sk,p).r),mix(k,texture2D(Fd,q,.2).rgb,texture2D(Sk,q).r),m),s);}
      // The sun itself burns brighter than paint can.
      vec2 g=(v-vec2(.1925,.7375))*vec2(2.5,1.);float r=length(g);d+=vec3(2.4,1.55,.75)*smoothstep(.026,.014,r)+vec3(1.,.50,.18)*exp(-r*r*70.)*.55;
      // Mist that wanders through the valley.
      float mi=noise(v*vec2(9.,26.)+vec2(uT*.035,0.))*.6+noise(v*vec2(21.,48.)-vec2(uT*.05,2.))*.4;float band=smoothstep(.10,.34,v.y)*smoothstep(.72,.52,v.y);mi=smoothstep(.42,.85,mi)*band;d=mix(d,vec3(.80,.62,.62),mi*.34);k=mix(k,vec3(.16,.17,.34),mi*.30);
      vec3 c=mix(d,k,clamp(uDread,0.,1.));gl_FragColor=vec4(c,1.-s*(1.-uDread));}`})),-10);
  // The windmill's sails turn.
  const MILL=[3675/4181,1-386/1672,380/4181,380/1672];
  const sails=add(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...over,uniforms:{map:{value:t.sails},uDread:U.uDread},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform float uDread;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb*mix(vec3(.50,.46,.52),vec3(.10,.11,.24),uDread),c.a);}'})),-9);let sailA=.2;
  const DEPTH=30;
  G.lens=(cam,vh)=>{const B0=G.bounds.far,D=cam.position.z,vw=vh*cam.aspect,R0=Math.max(.01,B0.x1-B0.x0-vw),nx=clamp((cam.position.x-(B0.x0+vw/2))/R0*2-1,-1,1),Ry=Math.max(.01,14.4-vh),ny=clamp((cam.position.y-(B0.y0+vh/2))/Ry*2-1,-1,1),k=(D+DEPTH)/D;
    const W=Math.max(vw+Math.min(R0*.46,14),(vh+.9)*2.5),H=W/2.5;farU.cn.value.set(nx,ny);const fx=cam.position.x-nx*(W-vw)/2*k,fy=cam.position.y-ny*(H-vh)/2*k;far.scale.set(W*k,H*k,1);far.position.set(fx,fy,-DEPTH);
    const shear=nx*.030*Math.pow(G.sstep(.72,0,MILL[1]),2);sails.scale.set(MILL[2]*W*k*.62,MILL[3]*H*k*.62,1);sails.position.set(fx+(MILL[0]-shear-.5)*W*k,fy+(MILL[1]-.5)*H*k,-DEPTH);sails.rotation.z=sailA;
    G.sunXY=[.5+((.1925-.5)*W-nx*(W-vw)/2)/vw,.5+((.7375-.5)*H-ny*(H-vh)/2)/vh];
    // Plants right by the lens stand still in the world, like everything else: only nearer. Each has the height at which it just meets the edge of the picture.
    if(cam.aspect!==foreA){foreA=cam.aspect;const z=4.6,w=clamp(13.2/Math.max(.5,cam.aspect),8.7,11.6),d=w/2/Math.tan(cam.fov*Math.PI/360),q=(d-z)/d;fore.forEach(m=>{const f=m.userData,B=G.bounds.top,c=clamp(f.at+2.15,B.y0+.10+w/2,B.y1-.10-w/2);m.position.set(f.x,c+f.s*(w/2+f.off)*q,z);});}};
  G.sailStep=dt=>{sailA-=dt*(.30+U.uGust.value*2.6);};
  // ---- The places ------------------------------------------------------------------------------------
  const board=add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...pre,uniforms:{lit:G.lit},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D lit;varying vec2 v;void main(){gl_FragColor=texture2D(lit,v);}'})),0);
  // Outlines of small sprays of leaves, for the wind to move.
  const sprays=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,512);x.fillStyle='#fff';x.filter='blur(1.1px)';let s=11;const r=(a,b)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647;};
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const n=4+Math.floor(r(0,4)),a0=r(0,6.28);for(let k=0;k<n;k++){const a=a0+k/n*6.28+r(-.3,.3),l=r(30,54),w=l*r(.24,.36);x.save();x.translate(i*128+64+Math.cos(a)*7,j*128+64+Math.sin(a)*7);x.rotate(a);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(l*.25,-w,l*.7,-w*.9,l,0);x.bezierCurveTo(l*.7,w*.9,l*.25,w,0,0);x.fill();x.restore();}}
    const k=new T.CanvasTexture(c);k.colorSpace=T.NoColorSpace;k.anisotropy=4;return k;})();
  const read=(tx,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.translate(0,h);x.scale(1,-1);x.drawImage(tx.image,0,0,w,h);return x.getImageData(0,0,w,h).data;};
  const small=G.small,tiles=G.tiles=[];
  G.addPlace=async def=>{
    const XW=def.w||G.XW,YH=def.h||G.YH,m=mural(),q={def,m,vids:[],grass:[],lc:0,x0:def.x0,x1:def.x0+XW,y1:def.y1,y0:def.y1-YH};m.MB.value.set(def.x0,def.y1,XW,YH);m.under.value=def.dim;m.yo.value.set(...def.yo);m.own.value.set(def.own[0],def.alone||def.own[1]);m.wet.value.w={painted:0,plain:1}[def.light];
    const im={};await Promise.all([['A',small&&!document.getElementById('a:'+def.art)?def.art+'-s':def.art],...(def.light==='painted'?[['Dk',def.art+'-d'],['Gl',def.art+'-g']]:[])].map(async([k,n])=>im[k]=await G.tex(n)));[im.Mk,im.Zk]=await Promise.all([G.tex(def.art+'-m',{linear:true}),G.tex(def.art+'-z',{linear:true})]);im.Zk.generateMipmaps=false;im.Zk.minFilter=T.LinearFilter;
    for(const k in im)m[k].value=im[k];q.im=im;
    // The picture, standing in gentle relief. It holds still: only separate leaves move, below.
    const near=q.near=add(new T.Mesh(new T.PlaneGeometry(XW,YH,quality<1?120:240,quality<1?48:96),new T.ShaderMaterial({...pre,uniforms:uni(m),
      vertexShader:LOOKV+`varying vec2 vUv,vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xy;vWp=w.xyz;w.z=relief(uv);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:LOOK+`uniform vec2 own,yo;varying vec2 vUv,vP;void main(){if(vP.x<own.x||vP.x>=own.y||vP.y<yo.x||vP.y>=yo.y)discard;vec4 m=texture2D(Mk,vUv);vec4 c=look(vP,vUv,m,-.35);if(c.a<.004)discard;gl_FragColor=vec4(c.rgb*c.a,c.a);}`})),0,nearS);near.position.set(def.x0+XW/2,def.y1-YH/2,0);
    // Leaves and blossom: small sprays cut from the picture itself, each swinging stiffly on its own stalk.
    {const w=360,h=144,mk=read(im.Mk,w,h),al=read(im.A,w,h),at=(D,i,j,c)=>i<0||j<0||i>=w||j>=h?0:D[(j*w+i)*4+c]/255,P=[],R=[],st=quality<1?.24:.165;
      for(let y=.1;y<YH-.1;y+=st)for(let x=.1;x<XW-.1;x+=st){const X=x+rnd(-.5,.5)*st,Y=y+rnd(-.5,.5)*st,i=Math.floor(X/XW*w),j=Math.floor(Y/YH*h),s=at(mk,i,j,1);if(at(al,i,j,3)<.5||rnd()>s*1.35-.12)continue;
        if(def.y1-Y<def.yo[0]||def.y1-Y>def.yo[1])continue;const e=8,down=at(al,i,j+e,3)*(1-at(mk,i,j+e,1)),up=at(al,i,j-e,3)*(1-at(mk,i,j-e,1));P.push(def.x0+X,def.y1-Y,rnd(.20,.36)*(.75+.4*s),down>up+.15?-1:1);R.push(rnd(0,6.28),rnd(),Math.floor(rnd(0,16)),Math.min(1,s*1.5));}
      const n=P.length/4,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(P),4));g.setAttribute('bt',new T.InstancedBufferAttribute(new Float32Array(R),4));g.instanceCount=n;q.sprays=n;
      q.leaves=add(new T.Mesh(g,new T.ShaderMaterial({...pre,uniforms:{...uni(m),lit:G.lit,sp:{value:sprays}},vertexShader:LOOKV+`attribute vec4 at,bt;uniform vec2 own;varying vec2 vS;varying vec4 vR;varying float vK;void main(){
        vec2 c=at.xy;float s=at.z,ph=bt.x;vec2 L=position.xy*s;
        // Gusts travel along; every spray answers a little late and in its own way.
        float g=uGust,gu=noise(vec2(c.x*.30-uT*(.55+g*2.2),c.y*.22+uT*.05)),lean=g*(.25+gu*1.1);
        float a=(sin(uT*1.55+ph)*.6+sin(uT*2.7+ph*1.7)*.4)*(.055+.05*gu)+lean*.42+sin(uT*(8.+4.*bt.y)+ph)*.075*lean;a*=at.w*-1.*-1.;
        vec2 pv=vec2(0.,at.w*s*1.1),rest=c+L,p=L-pv;float C=cos(a),S=sin(a);p=vec2(C*p.x-S*p.y,S*p.x+C*p.y)+pv;
        vec2 o=vec2(lean*.055+sin(uT*.9+c.x*.8+c.y*.5)*.010,sin(uT*1.3+ph)*.006);
        {vec2 d=c-uGirl.xy-vec2(0.,.45);o.x+=sign(d.x+.001)*.10*exp(-dot(d,d)*2.6)*min(1.,abs(uGirl.z)*.4);vec2 e=c-uPip.xy;o+=e*exp(-dot(e,e)*3.)*.14*(1.+.4*sin(uT*17.+ph));}
        p+=o*bt.w;vec2 uv=muv(rest);float z=relief(muv(c));vR=projectionMatrix*viewMatrix*vec4(rest,z,1.);vK=1.+clamp(a*at.w,-.3,.3)*.55;
        float cell=bt.z;vS=(vec2(mod(cell,4.),floor(cell/4.))+position.xy*.5+.5)/4.;vWp=vec3(c,0.);gl_Position=projectionMatrix*viewMatrix*vec4(c+p,z,1.);if(c.x<own.x-.12||c.x>=own.y+.12)gl_Position=vec4(2.,2.,2.,1.);}`,
        fragmentShader:'uniform sampler2D lit,sp;varying vec2 vS;varying vec4 vR;varying float vK;void main(){float k=texture2D(sp,vS).r;if(k<.02)discard;vec2 s=vR.xy/vR.w*.5+.5;vec4 c=texture2D(lit,clamp(s,.001,.999));k*=smoothstep(.35,.9,c.a);gl_FragColor=vec4(c.rgb*k*vK,c.a*k);}'})),.5);}
    // What light there is round her: read from the painting itself.
    {const S=[72,29],a=read(im.A,...S),b=im.Dk?read(im.Dk,...S):a.map((v,i)=>i%4===3?v:v*[.58,.61,.79][i%4]),at=(D,x,y,o)=>{const u=clamp((x-def.x0)/XW*S[0]-.5,0,S[0]-1.01),v=clamp((def.y1-y)/YH*S[1]-.5,0,S[1]-1.01),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;for(let c=0;c<3;c++){const q=(I,J)=>Math.pow(D[(J*S[0]+I)*4+c]/255,2.2);o[c]=(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g;}return o;};q.probe={day:(x,y,o)=>at(a,x,y,o),dusk:(x,y,o)=>at(b,x,y,o)};}
    // The water was filmed. Two copies half a loop apart take turns, so the loop never shows.
    if(def.water&&document.getElementById(def.water)){const wm=q.wm=JSON.parse(document.getElementById(def.water).textContent);m.wr.value.set(...wm.rect);if(def.fall)m.wf.value.set(...def.fall);if(wm.ra){m.ra.value.set(...wm.ra);m.wq.value.set(...wm.rect2);m.rb.value.set(...wm.rb);}const b=await G.raw(def.water+'.mp4'),url=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));for(let i=0;i<2;i++){const v=document.createElement('video');v.muted=v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';if(!small)v.src=url;v.style.cssText='position:fixed;width:2px;height:2px;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(v);
        const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;x.minFilter=x.magFilter=T.LinearFilter;x.generateMipmaps=false;m['V'+i].value=x;q.vids.push(v);}
      q.film=url;if(!small)await Promise.all(q.vids.map(v=>new Promise(r=>{const z=setTimeout(r,2500);v.onloadeddata=()=>{clearTimeout(z);r();};v.onerror=()=>{clearTimeout(z);r();};})));q.dur=()=>q.vids[0].duration||wm.dur;}
    grassFor(q);for(const p of G.pools)if(p.place===def.id)waterFor(p,q);
    q.yo=[Math.max(q.y0,def.yo[0]),Math.min(q.y1,def.yo[1])];for(const l of G.lampSpots)if(l[5]===def.id)lamp(q,...l);
    tiles.push(q);for(const l of lamps)for(const p of tiles)if(!l.spots.some(s=>s[0]===p.m)&&l.y>p.y0-l.reach*1.8&&l.y<p.y1+l.reach*1.8&&l.x>Math.max(p.x0,p.def.own[0])-l.reach*1.8&&l.x<Math.min(p.x1,p.def.own[1])+l.reach*1.8&&p.lc<10)l.spots.push([p.m,p.lc++]);return q;};
  // The place she is in lends its picture to everything that moves.
  G.enterPlace=(x,y)=>{let best=null,bd=1e9;for(const q of tiles){const a=Math.max(q.x0,q.def.own[0]),b=Math.min(q.x1,q.def.own[1]),d=Math.max(0,q.yo[0]-y-.8,y+.8-q.yo[1])*10+Math.max(0,a-x,x-b)+Math.abs(x-(a+b)/2)*.001-(q===G.here?.25:0);if(d<bd){bd=d;best=q;}}if(!best||best===G.here)return;G.here=best;G.probe=best.probe;for(const k in M)if(!(k in shared)&&k!=='pool')M[k].value=best.m[k].value;const p=G.pools.find(p=>p.place===best.def.id&&p.b-p.a>1);if(p)setPool(p);G.vidPlay?.();};
  G.dropPlace=q=>{const i=tiles.indexOf(q);if(i<0||q===G.here)return;tiles.splice(i,1);const out=[];for(const S of [scene,nearS])S.traverse(o=>{if(o.material?.uniforms?.A===q.m.A)out.push(o);});for(const o of out)o.parent?.remove(o);for(const l of lamps)if(l.pl===q)l.o.visible=false;for(const v of q.vids){v.pause();v.removeAttribute('src');v.load();v.remove();}for(const k of ['V0','V1'])q.m[k].value?.dispose?.();for(const t of Object.values(q.im))t.dispose();q.gone=true;};
  const playing=()=>tiles.filter(q=>q.seen&&q.vids.length);
  // A phone only holds the films of the place it can see.
  G.vidPlay=()=>tiles.forEach(q=>q.vids.forEach((v,i)=>{if(small){const on=!!v.getAttribute('src');if(q.seen&&!on){v.src=q.film;}else if(!q.seen&&on){v.pause();v.removeAttribute('src');v.load();q.vf=0;q.vok=q.met=false;}}if(!q.seen){if(!v.paused)v.pause();}else if(v.paused&&!G.hold){v.currentTime=(q.vids[1-i].currentTime+q.dur()/2)%q.dur();v.play().catch(()=>{});}}));
  // Hidden, because Chrome slows the whole page to the pace of any film it can see.
  for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{if(!G.hold)G.vidPlay();});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!G.hold)G.vidPlay();});
  G.vidStep=()=>{for(const q of playing()){const [a,b]=q.vids,D=q.dur(),p=(a.currentTime/D)%1;if(a.readyState>=2&&b.readyState>=2)q.vok=true;q.vf=q.vok?Math.min(1,(q.vf||0)+.05):0;q.m.vk.value.set(q.vf,p,D);
    // Kept half a loop apart, so that each starts over while the other is the one on show.
    if(G.hold||a.paused||b.paused||b.seeking||a.seeking)continue;const e=(((b.currentTime/D-p)%1)+1)%1-.5;if(Math.abs(e)>.05){if(p>.5&&p<.53||!q.met){q.met=true;b.currentTime=((p+.5)%1)*D;}}else{const r=Math.abs(e)<.008?1:Math.round((1-clamp(e*3,-.08,.08))*50)/50;if(b.playbackRate!==r)b.playbackRate=r;}}};
  // For recordings: put the water at an exact moment.
  G.sync=async time=>{for(const q of playing()){const D=q.dur();await Promise.all(q.vids.map((v,i)=>new Promise(r=>{v.pause();const at=(time+i*D/2)%D;const z=setTimeout(r,900);v.onseeked=()=>{clearTimeout(z);r();};v.currentTime=at;})));q.vids.forEach((v,i)=>{q.m['V'+i].value.needsUpdate=true;});}G.vidStep();};
  G.cull=(cam,vh)=>{const hw=vh*cam.aspect/2+2.5,hh=vh/2+2;for(const q of tiles){const on=Math.max(q.x0,q.def.own[0])<cam.position.x+hw&&Math.min(q.x1,q.def.own[1])>cam.position.x-hw&&q.yo[0]<cam.position.y+hh&&q.yo[1]>cam.position.y-hh;q.near.visible=q.leaves.visible=on;if(!!q.seen!==on){q.seen=on;G.vidPlay();}for(const g of q.grass)g.visible=on;for(const w of q.fronts||[])w.visible=on;}const up=cam.position.y>-20&&cam.position.y<30;far.visible=sails.visible=up;fore.forEach(f=>f.visible=up);};

  // ---- Lanterns ------------------------------------------------------------------------------------
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const r=i/16;q.addColorStop(r,`rgba(255,255,255,${Math.pow(1-r,2.6).toFixed(4)})`);}x.fillStyle=q;x.fillRect(0,0,128,128);return new T.CanvasTexture(c);})();G.glowTex=glowTex;
  const ropeTex=(()=>{const c=document.createElement('canvas');c.width=16;c.height=32;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,16,0);q.addColorStop(0,'#2c2f4d');q.addColorStop(.3,'#8f97b8');q.addColorStop(.55,'#b9bfd8');q.addColorStop(1,'#262944');x.fillStyle=q;x.fillRect(0,0,16,32);x.strokeStyle='#31345699';x.lineWidth=4;for(const y of [-16,0,16,32]){x.beginPath();x.moveTo(-2,y+14);x.lineTo(18,y-2);x.stroke();}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;return t;})();
  const lamps=G.lamps=[];
  const lamp=(pl,x,y,len,post,reach)=>{const z=0;
    const box=post?[454,193,651,743]:[0,0,t.moon.w,t.moon.h],k=post?u*.36:1.7/t.moon.h,W=(box[2]-box[0])*k,H=(box[3]-box[1])*k,tm=post?t.lamps:t.moon,o=new T.Group();o.position.set(x,y,z);scene.add(o);
    const g=new T.PlaneGeometry(W,H),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(box[0]+(box[2]-box[0])*uv.getX(i))/tm.w,1-(box[3]+(box[1]-box[3])*uv.getY(i))/tm.h);
    const lu={map:{value:tm},lit:{value:0},moon:{value:post?0:1},...uni(pl.m)},m=new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:lu,vertexShader:'varying vec2 vUv,vL;varying vec3 vWp;void main(){vUv=uv;vL=position.xy;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',
      fragmentShader:LOOK+`uniform sampler2D map;uniform float lit,moon;varying vec2 vUv,vL;void main(){vec4 c=texture2D(map,vUv);if(c.a<.01)discard;float k=gone(vWp.xy),cv=inCave(vWp);k=max(k,cv*.85);float side=.75+.5*smoothstep(.15,-.2,vL.x);vec3 a=c.rgb;float gls=smoothstep(.0,.05,a.g-a.r)*smoothstep(-.02,.05,a.b-a.r+.04);vec3 o=a*mix(vec3(1.15,.98,.80)*side,vec3(.20,.22,.42),k);
        o=mix(o,mix(vec3(1.7,.86,.26)*(.65+.9*dot(a,vec3(.33))),vec3(.50,.92,1.75)*(.30+1.02*dot(a,vec3(.33))),moon),gls*min(lit,1.));o+=a*mix(vec3(1.1,.55,.18)*.35,vec3(.3,.55,1.1)*.5,moon)*lit*(1.-gls);gl_FragColor=vec4(o,c.a);}`})),cy=post?H/2:-len-H/2;m.position.y=cy;m.renderOrder=2;m.frustumCulled=false;o.add(m);
    if(!post){/* a real twisted rope, and a soft dark ring behind the moon so it stands out on bright skies */const rt=ropeTex.clone();rt.needsUpdate=true;rt.repeat.set(1,(len+.05)/.26);const r=new T.Mesh(new T.PlaneGeometry(.072,len+.05),new T.MeshBasicMaterial({map:rt,transparent:true,depthTest:false,depthWrite:false}));r.position.y=-len/2;r.renderOrder=1;o.add(r);const d=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x141a4a,transparent:true,depthTest:false,depthWrite:false,opacity:.62}));d.scale.set(2.9,3.0,1);d.position.set(0,cy,0);d.renderOrder=1;o.add(d);}
    const fy=cy+(post?H*.24:-H*.06),fw=post?.28:.62,sp=(s,c,op)=>{const q=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:0}));q.scale.set(s,s*1.1,1);q.position.set(0,fy,0);q.userData.o=op;q.renderOrder=2;o.add(q);return q;};
    const halo=post?[sp(fw*1.5,0xffa94e,1.0),sp(fw*.6,0xffe2a0,1.7),sp(2.6,0xff8a2e,.30),sp(6.5,0xff7a30,.10)]:[sp(1.5,0x9cc8ff,.16),sp(.5,0xf2f8ff,.05),sp(3.2,0x4f90ff,.26),sp(7.0,0x3f78ff,.11)];
    const q={pl,spots:[],o,halo,lu,L:{intensity:0},lit:post?0:1,on:!post,a:rnd(-.03,.03),v:0,x,y,z,post,reach,len:len+H*.5,fy,seed:rnd(0,99),pos:new T.Vector3(x,y+fy,z),flash:0,wait:0};lamps.push(q);return q;};
  G.light=q=>{if(q.on)return false;q.on=true;q.flash=1;q.v+=rnd(-.5,.5);return true;};
  G.lampStep=(dt,time,girl,pip)=>{lamps.forEach((q,n)=>{
      const safe=G.caved(q.pos.x,q.pos.y-1)||q.pl.def.under,dark=safe||G.woken?0:G.shade(q.pos.x,q.pos.y);if(q.on&&dark>.45){q.on=false;q.v+=1.1;G.puff?.(q.pos);}
      q.lit=damp(q.lit,q.on?1:0,q.on?6:9,dt);q.flash=damp(q.flash,0,2.6,dt);
      if(!q.post){const wind=(Math.sin(time*.9+q.seed)*.35+Math.sin(time*2.1+q.seed*3)*.2)*(.16+U.uGust.value*4.4);let push=0;for(const [c,r] of [[girl,.55],[pip,.6]]){const dx=q.pos.x-c.x,dy=q.pos.y-(c.y+(c===girl?1:0));if(Math.hypot(dx,dy*.7)<r)push+=(c===girl?1:.35)*(c.vx*1.5+Math.sign(dx)*1.2);}
        q.v+=(-9.8/Math.max(.45,q.len)*Math.sin(q.a)*.55+wind+push)*dt;q.v*=Math.exp(-.75*dt);q.a=clamp(q.a+q.v*dt,-1.1,1.1);q.o.rotation.z=q.a;}
      const f=!q.post?q.lit*(.86+.10*Math.sin(time*1.7+q.seed))*(1+q.flash*1.3):q.lit*(1+.07*Math.sin(time*11+q.seed)+.05*Math.sin(time*23.7+q.seed*2)+.10*(Math.sin(time*2.3+q.seed)>.9?-1:0))*(1+q.flash*1.2),night=.45+.55*Math.max(U.uDread.value,safe?1:0);
      q.L.intensity=17.5*f;q.lu.lit.value=f;for(const s of q.halo){const o=s.userData.o*f*(s===q.halo[2]||s===q.halo[3]?night:1);s.material.opacity=Math.min(1,o);s.material.color.setHex(q.post?(s===q.halo[1]?0xfff0c0:s===q.halo[0]?0xffb35a:0xff8a2e):s===q.halo[1]?0xf2f8ff:s===q.halo[0]?0xa8d0ff:0x4f90ff).multiplyScalar(Math.max(1,o));}
      q.pos.set(q.x-Math.sin(q.a)*q.fy*(q.post?0:1),q.post?q.y+q.fy:q.y+q.fy*Math.cos(q.a),q.z);for(const [m,i] of q.spots)m.Lp.value[i].set(q.pos.x+Math.sin(q.a)*.4,q.pos.y,q.reach,q.post?f:-f*.62);});};
  // ---- Pools: a small ripple tank that bends the filmed water ---------------------------------------
  const NX=128,NZ=40,h=new Float32Array(NX*NZ),hv=new Float32Array(NX*NZ),tank=new Float32Array(NX*NZ*4);let pool=G.pools[0]||{A:999,B:1000,a:999,b:1000,level:-99,back:0,front:-1,wz:.3,place:''};
  const ht=new T.DataTexture(tank,NX,NZ,T.RGBAFormat,T.FloatType);ht.minFilter=ht.magFilter=T.NearestFilter;if(G.floatLinear!==false)ht.minFilter=ht.magFilter=T.LinearFilter;shared.uH.value=ht;
  const setPool=p=>{if(G.pool===p)return;G.pool=pool=p;h.fill(0);hv.fill(0);for(const q of tiles)q.m.pool.value.set(999,1000,0,-1);const q=tiles.find(q=>q.def.id===p.place);q.m.pool.value.set(p.A,p.B,p.back,p.front);M.pool.value.copy(q.m.pool.value);};
  const inPool=(x,y=pool.level)=>x>pool.A&&x<pool.B&&Math.abs(y-pool.level)<6;
  G.ripple=(x,z,amt,r=.16)=>{const A=pool.A,B=pool.B;if(x<A||x>B||G.here?.def.id!==pool.place)return;const cx=(x-A)/(B-A)*NX,cz=clamp(pool.wz+z*.22,.05,.95)*NZ,R=Math.max(1.6,r/(B-A)*NX),Rz=R*.62*(B-A)/4.32;for(let j=Math.max(1,Math.floor(cz-Rz));j<Math.min(NZ-1,cz+Rz);j++)for(let i=Math.max(1,Math.floor(cx-R));i<Math.min(NX-1,cx+R);i++){const d=Math.hypot((i-cx)/R,(j-cz)/Rz);if(d<1)hv[j*NX+i]+=amt*.34*(1-d*d);}};
  let acc=0;const tick=(dt,time)=>{const c=21,g=U.uGust.value;if(rnd()<g*.22)G.ripple(rnd(pool.A,pool.B),rnd(-1.5,2.4),rnd(-.35,.35)*(.35+g*.5),.14);
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=i?h[k-1]:h[k],r=i<NX-1?h[k+1]:h[k],a=j?h[k-NX]:h[k],b=j<NZ-1?h[k+NX]:h[k];hv[k]+=((l+r-2*h[k])+(a+b-2*h[k])*.8)*c*c*dt;}
    const da=Math.exp(-1.5*dt);for(let k=0;k<h.length;k++){hv[k]*=da;h[k]=(h[k]+hv[k]*dt)*.9993;}};
  G.waterStep=(dt,time)=>{acc=Math.min(acc+dt,.05);while(acc>1/120){tick(1/120,time);acc-=1/120;}
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;tank[k*4]=h[k];tank[k*4+1]=(h[i<NX-1?k+1:k]-h[i?k-1:k]);tank[k*4+2]=(h[j<NZ-1?k+NX:k]-h[j?k-NX:k]);}ht.needsUpdate=true;};
  G.waterAt=x=>{const p=pool;if(x<p.A||x>p.B)return p.level;const i=clamp(Math.round((x-p.A)/(p.B-p.A)*NX),0,NX-1);return p.level+h[Math.floor(NZ*p.wz)*NX+i]*.8;};
  // The water in front of her legs: the same picture again, half clear, closing round her where she stands.
  const wet={feet:{value:new T.Vector4(0,-99,.2,0)}};G.wetU=wet;
  const waterFor=(p,q)=>{const WZ=p.wz.toFixed(2),LV=p.level.toFixed(3);
    const front=add(new T.Mesh(new T.PlaneGeometry(p.B-p.A,1.02,64,1),new T.ShaderMaterial({...over,uniforms:{...uni(q.m),...wet},
    vertexShader:LOOKV+`varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);float up=step(.0,position.y);w.y+=up*texture2D(uH,vec2(uv.x,${WZ})).r*.8;vP=w.xy;vWp=w.xyz;vec4 q=w;q.z=relief(muv(w.xy));gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:LOOK+`uniform vec4 feet;varying vec2 vP;void main(){vec2 uv=muv(vP);vec4 m=texture2D(Mk,uv);vec2 tk=vec2((vP.x-pool.x)/(pool.y-pool.x),${WZ});float hh=texture2D(uH,tk).r*.8,d=${LV}+hh-vP.y;
      vec4 c=look(vP,uv,m,-.2);float a=m.r*smoothstep(.0,.012,d)*mix(.62,.93,smoothstep(.0,.55,d));
      // A bright line and a little foam where the water meets her.
      float x=(vP.x-feet.x)/feet.z,ring=exp(-pow((length(vec2(x,(vP.y-(${LV}+hh-.035))/.055))-1.)*2.6,2.));float fo=ring*(.45+.55*noise(vec2(vP.x*22.-uT*2.,vP.y*40.+uT*3.)))*feet.w;
      c.rgb+=mix(vec3(.85,.92,.95),vec3(.16,.22,.40),gone(vP))*fo*.75;a=max(a,fo*.8*m.r);gl_FragColor=vec4(c.rgb,a*step(.02,feet.w));}`})),5);front.position.set((p.A+p.B)/2,p.level-.50,0);(q.fronts=q.fronts||[]).push(front);};

  // ---- Grass at her feet: every blade takes its colour from the picture behind it ----------------------------
  // All of it stands behind her. Only the tuft of ground she is standing on also closes over her boots.
  const stand=G.stand={value:new T.Vector2(-99,0)};
  const grassFor=q=>{const def=q.def,spots=[];for(const [a,b,y,kind] of G.ground){if(kind&&kind!=='grass'||y<q.y0||y>q.y1)continue;const x0=Math.max(a,q.x0,def.own[0])+.05,x1=Math.min(b,q.x1,def.own[1])-.05,main=Math.abs(b-a)>5,n=Math.round((x1-x0)*(main?150:130)*quality);for(let i=0;i<n;i++)spots.push([rnd(x0,x1),y,main?1:.85]);}
   q.grass=[];if(!spots.length)return;const N=spots.length,g=new T.InstancedBufferGeometry(),S=3,p=[],ix=[];for(let i=0;i<=S;i++){const f=i/S,w=(1-f*f)*.5;p.push(-w,f,0,w,f,0);if(i<S)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const at=new Float32Array(N*4),bt=new Float32Array(N*4);
   spots.forEach(([x,y,h],i)=>{at.set([x,y-rnd(.05,.12),0,rnd(.10,.21)*h*(rnd()<.06?1.35:1)],i*4);bt.set([rnd(.011,.024),rnd(-1.1,1.1),rnd(),rnd()],i*4);});
   g.setAttribute('at',new T.InstancedBufferAttribute(at,4));g.setAttribute('bt',new T.InstancedBufferAttribute(bt,4));g.instanceCount=N;   for(const front of [0,1]){const m=new T.ShaderMaterial({...over,side:T.DoubleSide,defines:front?{FRONT:1}:{},uniforms:{...uni(q.m),stand},vertexShader:LOOKV+`attribute vec4 at,bt;uniform vec2 stand;varying vec3 vC;varying float vA;void main(){float f=position.y,h=at.w;vec2 b=at.xy;
#ifdef FRONT
      if(abs(b.y+.08-stand.x)>.10||stand.y<.01||abs(b.x-uGirl.x)>1.6){gl_Position=vec4(9.,9.,9.,1.);vC=vec3(0.);vA=0.;return;}
#endif

      float w=(noise(vec2(b.x*.55-uT*1.1,uT*.2))-.45)*(.5+uGust*2.6)+bt.y*.55;float on=smoothstep(.6,.0,abs(b.y+.08-uGirl.y)),r=abs(b.x-uGirl.x),pr=smoothstep(.42,.06,r)*on;w=mix(w,sign(b.x-uGirl.x+.0001)*1.5,pr*.8);
      {float dz=r,rg=dz-uHit.z*3.4;w+=sign(b.x-uHit.x+.0001)*uHit.w*2.1*exp(-rg*rg*9.)*exp(-uHit.z*3.2)*smoothstep(.6,.0,abs(b.y+.08-uHit.y))*exp(-dz*.5);}
      {vec2 e=b-uPip.xy;w+=smoothstep(.9,.1,abs(e.x))*smoothstep(1.2,.1,-e.y)*sign(e.x+.0001)*.8;}
      vec2 rest=vec2(b.x,b.y+f*h);vec2 q=vec2(b.x+position.x*bt.x*2.+w*f*f*h*.75,b.y+f*h*(1.-pr*.45)/(1.+abs(w)*.25*f));vWp=vec3(q,0.);
      vec2 uv=muv(rest);vec4 mm=vec4(0.);vec4 lk=look(rest,uv,mm,.5);vC=lk.rgb*(.96+.12*bt.w)*(1.+.05*f);vA=smoothstep(.0,.65,f)*smoothstep(.55,.95,textureLod(A,muv(at.xy),0.).a)*smoothstep(.3,.9,lk.a);
#ifdef FRONT
      vA*=stand.y*smoothstep(1.6,1.0,abs(b.x-uGirl.x));
#endif
      gl_Position=projectionMatrix*viewMatrix*vec4(q,.0,1.);}`,
      fragmentShader:'varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}'});
   q.grass.push(add(new T.Mesh(g,m),front?4:2.5));}};

  // ---- The king, seen behind the trees -------------------------------------------
  const FK=JSON.parse(document.getElementById('fking').textContent),fkT=await G.tex(G.small&&!document.getElementById('a:fking')?'fking-s':'fking',{aniso:4});fkT.generateMipmaps=false;fkT.minFilter=T.LinearFilter;G.FK=FK;
  const kingM=new T.ShaderMaterial({...over,uniforms:{...U,op:{value:0},fk:{value:fkT},ka:{value:new T.Vector3(0,0,0)},grid:{value:new T.Vector2(FK.c,FK.r)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D fk;uniform vec3 ka;uniform vec2 grid;uniform float op,uDread;varying vec2 vUv;
    vec4 cell(float i){vec2 u=clamp(vUv,.004,.996);return texture2D(fk,vec2((mod(i,grid.x)+u.x)/grid.x,1.-(floor(i/grid.x+.001)+1.-u.y)/grid.y));}
    void main(){vec4 a=cell(ka.x),b=cell(ka.y);float al=mix(a.a,b.a,ka.z);vec2 ed=(vUv-vec2(.942,.524+.015*cos((ka.x+ka.z-33.)*.17453)))*vec2(1.,.821);float px=fwidth(vUv.x),e2=dot(ed,ed),eh=exp(-e2/pow(clamp(px*4.,.019,.045),2.)),eg=exp(-e2/pow(clamp(px*1.3,.0048,.018),2.));if(max(al,eh)<.01)discard;vec3 c=mix(a.rgb*a.a,b.rgb*b.a,ka.z)/max(al,.001);
      float l=max(c.r,max(c.g,c.b));float vio=smoothstep(.02,.25,c.b-max(c.g,c.r*.8));vec3 o=mix(c*mix(vec3(1.2,.62,.45),vec3(.62,.44,.62),uDread)*mix(.04,.8,pow(smoothstep(.10,.95,l),1.7)),c*mix(.62,1.5,step(.9,vUv.x)),vio)+vec3(.006,.004,.014);/* his eye glows, brighter than the stone on his chest */float na=max(al,eh*.5);o=o*al/na+vec3(.34,.05,.92)*eh*.62+vec3(.62,.30,.95)*eg*.8;gl_FragColor=vec4(o,na*op);}`});
  const king=G.king=add(new T.Mesh(new T.PlaneGeometry(1,FK.h/FK.w),kingM),-5);king.position.set(-99,8,-6);king.scale.setScalar(21*FK.sx);
  // ---- Falling leaves, fireflies, crumbs, drops -------------------------------------------
  const bits=(geo,n,soft=false)=>{const m=new T.InstancedMesh(geo,new T.ShaderMaterial({...over,side:T.DoubleSide,uniforms:uni(),vertexShader:LOOKV+`varying vec3 vC;varying vec2 vU;void main(){vU=uv*2.-1.;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vWp=w.xyz;vec3 n=normalize(mat3(instanceMatrix)*vec3(0.,0.,1.));float k=gone(w.xy);vec3 l=mix(${soft?'vec3(1.22,1.12,1.10)':'vec3(1.25,1.02,.72)*(.55+.6*abs(n.y))'},vec3(.18,.21,.40),k)+vec3(1.,.55,.2)*lamps(w.xy)*.7;for(int i=0;i<${NL};i++){vec3 d=vec3(Fl[i].xy-w.xy,Fl[i].z);l+=Fc[i]*Fl[i].w/(.4+dot(d,d)*1.5);}vC=instanceColor*l*(1.-.7*inCave(vWp));gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:soft?'varying vec3 vC;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;gl_FragColor=vec4(vC,smoothstep(1.,.15,r)*.92);}':'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'}),n);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);return add(m,6);};
  const LV=52,leafG=new T.PlaneGeometry(.12,.065,2,1);{const p=leafG.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.abs(p.getX(i))*.35);}
  const leaf=bits(leafG,LV),L=[],lc=new T.Color(),d=new T.Object3D();
  for(let i=0;i<LV;i++){L.push({x:rnd(-9,18),y:rnd(0,8),z:rnd(-.4,.4),a:rnd(0,6),b:rnd(0,6),s:rnd(.7,1.35),r:rnd(1,3),rest:0});leaf.setColorAt(i,rnd()<.72?lc.setHSL(rnd(.16,.25),rnd(.6,.85),rnd(.28,.44)):lc.setHSL(rnd(.90,.96),rnd(.5,.75),rnd(.62,.74)));}
  G.leafStep=(dt,time,girl)=>{const g=U.uGust.value,cx=girl.x,by=G.zone(girl.y).y0;L.forEach((l,i)=>{
      if(Math.abs(l.x-cx)>17||l.y<by-1||l.y>by+17){l.x=cx+rnd(-15,15);l.y=by+rnd(6,14);l.rest=0;}const inP=inPool(l.x,l.y),y0=inP?pool.level-l.z*.55:G.floor(l.x,l.y,l.y);
      if(l.rest>0){l.rest-=dt;const dx=l.x-girl.x;if(Math.abs(dx)<.6&&Math.abs(girl.y-l.y)<.6&&Math.abs(girl.vx)>2||g>.5&&rnd()<g*.05){l.rest=0;l.y+=.06;l.up=rnd(1,2.2);l.vx=(girl.vx||0)*.25+rnd(-.4,.4);}else if(l.rest<=0){l.x=cx+rnd(-13,11);l.y=by+rnd(12,15);l.up=0;}}
      else{l.a+=l.r*dt*(1+g*2);l.b+=l.r*.7*dt;l.up=(l.up||0)-3*dt;if(l.up<-.55)l.up=-.55;l.vx=damp(l.vx||0,Math.sin(time*.6+i)*.4+.25+g*6,1.2,dt);l.x+=l.vx*dt+Math.sin(l.a)*.35*dt;l.y+=(l.up+Math.cos(l.a*2)*.15)*dt;if(l.y<=y0+.02&&l.up<0){l.y=y0+.02;l.rest=rnd(5,18);if(inP)G.ripple(l.x,l.z*2,-.5,.12);}}
      d.position.set(l.x,l.y,l.z);d.rotation.set(l.rest>0?-1.25:Math.sin(l.a)*1.2,l.b,l.rest>0?.1:Math.cos(l.a)*1.1);d.scale.setScalar(l.s*(l.rest>0?Math.min(1,l.rest):1));d.updateMatrix();leaf.setMatrixAt(i,d.matrix);});leaf.instanceMatrix.needsUpdate=true;};
  const FF=84,fp=new Float32Array(FF*3),fc=new Float32Array(FF*3),fg=new T.BufferGeometry(),fl=[];fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3));
  for(let i=0;i<FF;i++)fl.push({x:rnd(-12,22),y:rnd(.3,4),z:rnd(-2.2,2.6),vx:0,vy:0,s:rnd(0,99),mote:i%3!==0});
  const pm=new T.PointsMaterial({size:.15,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,sizeAttenuation:true}),pts=add(new T.Points(fg,pm),7);
  G.flyStep=(dt,time,cx,wand,gy=0)=>{fl.forEach((f,i)=>{
      const zb=G.zone(gy).y0;if(Math.abs(f.x-cx)>14||f.y<zb-1||f.y>zb+16){f.x=cx+(rnd()<.5?-1:1)*rnd(1,13);f.y=zb+rnd(2.5,f.mote?11:8);f.b=undefined;}if(f.b===undefined||rnd()<.02)f.b=Math.max(zb+1.5,G.floor(f.x,f.y,f.y));const base=f.b;
      let ax=Math.sin(time*.7+f.s)*.6+Math.sin(time*1.9+f.s*2)*.4,ay=Math.cos(time*.9+f.s*1.3)*.5+(base+(f.mote?2.8:1.5)+Math.sin(f.s)*(f.mote?2.4:1.1)-f.y)*.25,k=G.shade(f.x,f.y);
      if(!f.mote){for(const q of lamps)if(q.lit>.4){const dx=q.pos.x-f.x,dy=q.pos.y-f.y,r=Math.hypot(dx,dy);if(r<3.6){const p=r>.55?1.5:-2.2;ax+=dx/r*p-dy/r*.9;ay+=dy/r*p+dx/r*.9;}}
        if(wand.on>.3){const dx=wand.x-f.x,dy=wand.y-f.y,r=Math.hypot(dx,dy);if(r<2.4&&r>.4){ax+=dx/r*1.3;ay+=dy/r*1.3;}}}
      ax+=U.uGust.value*(f.mote?7:3);f.dim=damp(f.dim??1,k>.3||U.uDread.value>.75&&!G.woken?0:1,k>.3?8:1.2,dt);
      f.vx=damp(f.vx,ax*(f.mote?.6:1),1.6,dt);f.vy=damp(f.vy,ay*(f.mote?.6:1),1.6,dt);f.x+=f.vx*dt;f.y=Math.max(base+.12,f.y+f.vy*dt);
      fp.set([f.x,f.y,f.z],i*3);const tw=.5+.5*Math.sin(time*(1.3+f.s%1)+f.s*7),b=f.mote?(.10+.32*tw*tw)*(1-.8*U.uDread.value):(.30+.70*tw*tw)*1.7*f.dim;f.mote?fc.set([b*1.0,b*.80,b*.48],i*3):fc.set([b*1.0,b*.86,b*.25],i*3);});fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true;};
  const BN=70,bladeM=bits(new T.PlaneGeometry(.022,.11),BN),BL=Array.from({length:BN},()=>({t:0})),bo=new T.Object3D(),bc=new T.Color();let bi=0;for(let i=0;i<BN;i++)bladeM.setColorAt(i,bc.setHSL(.2,.6,.2));
  G.blade=(x,y,z,vx,vy,g)=>{const q=BL[bi=(bi+1)%BN];Object.assign(q,{x,y,z,vx,vy,t:.9+g*.5,a:g*6.3,r:(g-.5)*22,s:.5+g*.8});bladeM.setColorAt(bi,q.snow=(G.snowy?.(x,y))?bc.setRGB(.9,.94,1.):g<.25?bc.setRGB(.16,.09,.04):bc.setRGB(.30+.25*g,.42+.12*g,.05));bladeM.instanceColor.needsUpdate=true;};
  G.bladeStep=dt=>{BL.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy-=6.5*dt;const k=Math.exp(-2.2*dt);q.vx=q.vx*k+U.uGust.value*3*dt;q.vy=Math.max(-1.5,q.vy);q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.r*dt;bo.position.set(q.x,q.y,q.z);bo.rotation.set(q.a*.7,q.a,q.a*1.3);bo.scale.setScalar(q.s*Math.min(1,q.t*4));}else bo.position.set(0,-99,0);bo.updateMatrix();bladeM.setMatrixAt(i,bo.matrix);});bladeM.instanceMatrix.needsUpdate=true;};
  const PN=360,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),pg=new T.BufferGeometry(),P=Array.from({length:PN},()=>({t:0}));let pi=0;pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,4));
  add(new T.Points(pg,new T.PointsMaterial({size:.12,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending})),7);
  G.spark=(x,y,z,vx,vy,c,life,g=0,drag=0)=>{Object.assign(P[pi=(pi+1)%PN],{x,y,z,vx,vy,vz:rnd(-.5,.5),c,t:life,life,g,drag});};
  // Water thrown up: drops with weight, not sparks.
  const DN=150,drop=bits(new T.CircleGeometry(.022,7),DN),DR=Array.from({length:DN},()=>({t:0}));let di=0;for(let i=0;i<DN;i++)drop.setColorAt(i,bc.setRGB(.72,.86,.92));
  G.drop=(x,y,vx,vy,s=1)=>{Object.assign(DR[di=(di+1)%DN],{x,y,vx,vy,s,t:1.4});};
  G.dropStep=dt=>{DR.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy-=15*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const sp=Math.hypot(q.vx,q.vy);if(q.vy<0&&q.y<(inPool(q.x,q.y)?pool.level-.06:G.floor(q.x,q.y+.3,q.y+.4))){q.t=0;G.ripple(q.x,rnd(-.4,.8),-.4*q.s,.09);}bo.position.set(q.x,q.y,.1);bo.rotation.set(0,0,Math.atan2(q.vy,q.vx));bo.scale.set(q.s*(1+sp*.28),q.s,1);}else bo.position.set(0,-99,0);bo.updateMatrix();drop.setMatrixAt(i,bo.matrix);});drop.instanceMatrix.needsUpdate=true;};
  G.splash=(x,power)=>{for(let i=0;i<16+power*26;i++){const a=rnd(-1,1);G.drop(x+a*.22,G.waterAt(x)+.02,a*1.9*power+rnd(-.3,.3),rnd(1.1,4.2)*power*(1-.45*Math.abs(a)),rnd(.45,1.35));}G.ripple(x,0,-3.4*power,.36);};
  G.puff=p=>{for(let i=0;i<10;i++)G.spark(p.x+rnd(-.1,.1),p.y,p.z+.1,rnd(-.2,.5),rnd(.4,1.1),[.16,.14,.2],rnd(.9,1.7),.2,1);};
  G.burst=(p,n=26)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.5,2.6);G.spark(p.x,p.y,p.z+.15,Math.cos(a)*s,Math.sin(a)*s,[1.8,1.1,.35],rnd(.4,.9),-1.6,2);}};
  G.partStep=dt=>{P.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.vy+=q.g*dt;if(q.drag){const k=Math.exp(-q.drag*dt);q.vx*=k;q.vy*=k;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const f=Math.max(0,q.t/q.life);pp.set([q.x,q.y,q.z],i*3);pc.set([q.c[0]*f,q.c[1]*f,q.c[2]*f,1],i*4);}else{pp[i*3+1]=-99;pc[i*4]=pc[i*4+1]=pc[i*4+2]=0;}});pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;G.dropStep(dt);};
  // ---- Out-of-focus plants right by the lens ------------------------------------------------------------------
  let foreA=0;const fore=G.fore=[];{const F=JSON.parse(document.getElementById('front').textContent),k=30/(t.front?.w||1);
    for(const [n,x,s,off,sc,at] of F.put){const [x0,y0,x1,y1]=F.box[n],W=(x1-x0)*k*sc,H=(y1-y0)*k*sc,g=new T.PlaneGeometry(W,H*2,1,2),uv=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<uv.count;i++){const row=i>>1,v=s<0?[1,0,1][row]:[0,1,0][row];ps.setY(i,[H,0,-H][row]);uv.setXY(i,(x0+(x1-x0)*uv.getX(i))/t.front.w,1-(y1-1.5+(y0-y1+3)*v)/t.front.h);}const ed=new Float32Array(uv.count*2);for(let i=0;i<uv.count;i++){ed[i*2]=i%2;ed[i*2+1]=s<0?[1,0,1][i>>1]:.5;}g.setAttribute('ed',new T.BufferAttribute(ed,2));
      const m=add(new T.Mesh(g,new T.ShaderMaterial({...over,uniforms:{map:{value:t.front},hh:{value:H*s},...U},vertexShader:'uniform float uT,uGust,hh;attribute vec2 ed;varying vec2 vUv,vE;void main(){vUv=uv;vE=ed;vec3 p=position;float f=max(0.,-p.y/hh);p.x+=(sin(uT*.8+modelMatrix[3].x)*.05+uGust*.5)*f*f*-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D map;uniform float uDread;varying vec2 vUv,vE;void main(){vec4 c=texture2D(map,vUv,1.5);c.a*=smoothstep(0.,.16,vE.x)*smoothstep(1.,.84,vE.x)*smoothstep(1.,.9,vE.y);gl_FragColor=vec4(c.rgb*mix(vec3(.58,.60,.52),vec3(.07,.08,.18),uDread),c.a*.96);}'})),20);m.userData={x,s,off,at};fore.push(m);}}
  await G.addPlace(G.places[0]);G.enterPlace(G.start.x,G.start.y);
};

})(window.W);