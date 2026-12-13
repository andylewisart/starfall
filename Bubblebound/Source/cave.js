// All scenery has world-space positions and depth. Batch fixed details by material.
(()=>{
const textures={};
window.loadCave=async()=>{
  const loader=new THREE.TextureLoader();
  for(let [k,file] of [['rock','schist.png'],['flowers','flowers.png']]){
    const map=await loader.loadAsync(window.assets?.[file]||file);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;textures[k]=map;
  }
};
window.makeCave = (canvas)=>{
  const T=THREE, {sin,cos,PI,pow}=Math, tau=2*PI, V=(...p)=>new T.Vector3(...p);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setSize(1600,900,false);renderer.setClearColor(0x102063);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(360/1550)*180/PI,16/9,4,10500);
  scene.fog=new T.Fog(0x2664c6,1580,4570);
  let seed=3279;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const clock={value:0};
  function place(o,x,y,z,parent=scene){parent.add(o);o.position.set(x,y,z);return o}
  const mesh=(g,m,...p)=>place(new T.Mesh(g,m),...p);
  const basic=(c,extra)=>new T.MeshBasicMaterial({color:c,...extra});
  function shader(vert,frag,opts={}){
    return new T.ShaderMaterial({uniforms:{tm:clock},vertexShader:'uniform float tm;\n'+vert,fragmentShader:'uniform float tm;\n'+frag,...opts});
  }
  const haze=shader(`
    varying vec3 d;
    void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,`
    varying vec3 d;
    void main(){
      vec3 v=normalize(d);
      float l=1.-smoothstep(-.13,.22,v.y);
      vec3 col=mix(vec3(.011,.009,.112),vec3(.045,.52,1.),l*l);
      float ray=(v.x*.8-v.y*.55)+sin(tm*.28+v.x*10.)*.003;
      float rays=pow(abs(.5+.5*sin(ray*57.)*cos(123.*ray)),3.)+.35;
      col+=rays*exp(-14.*pow(abs(ray-.13),1.4))*vec3(.035,.49,.9);
      gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
    }`,{side:T.BackSide,depthWrite:false});
  const sky=mesh(new T.SphereGeometry(8300,48,24),haze,640,360,0);sky.renderOrder=-10;
  const hemi=place(new T.HemisphereLight(0xfff3ff,0x958deb,1.72),0,400,0);
  const sun=place(new T.DirectionalLight(0xffe8cd,2.03),1080,1400,1080);
  const rim=place(new T.DirectionalLight(0x83eaff,2.35),-460,590,-1250);
  const blush=place(new T.DirectionalLight(0xff98b8,.55),-100,90,700);
  for (const l of [sun,rim,blush]) l.target.position.set(0,0,0);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.position.set(1000,1450,692);sun.target.position.set(640,265,0);scene.add(sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-855,right:855,top:624,bottom:-624,near:330,far:2490});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00027;sun.shadow.normalBias=.95;
  const matStone=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:9,specular:0x242144});
  const matBloom=basic(0xffffff,{vertexColors:true,side:T.DoubleSide});
  const matLeaf=new T.MeshPhongMaterial({vertexColors:true,shininess:20,specular:0x444060,side:T.DoubleSide});
  // Tri-planar stone keeps the cave continuous over steep facets and the flat floor.
  if(textures.rock){
    const map=textures.rock;map.wrapS=map.wrapT=T.RepeatWrapping;
    matStone.onBeforeCompile=p=>{
      p.uniforms.cliff={value:map};
      p.vertexShader='varying vec3 coord; varying vec3 dir;\n'+p.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        coord=position;dir=normal;`);
      p.fragmentShader='varying vec3 coord; varying vec3 dir;uniform sampler2D cliff;\n'+p.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 v=coord/(vec3(338.+smoothstep(260.,1200.,-coord.z)*421.));
        vec3 w=pow(abs(dir),vec3(4.));w/=max(.001,w.x+w.y+w.z);
        vec3 texel=texture2D(cliff,v.zy).rgb*w.x+texture2D(cliff,v.xz).rgb*w.y+texture2D(cliff,v.xy).rgb*w.z;
        vec3 shade=mix(vec3(.18,.18,.29),texel*vec3(7.,6.6,3.8),.95);
        float masonry=smoothstep(.16,.34,diffuseColor.b);
        diffuseColor.rgb*=mix(shade+.15,.46+.65*shade,masonry);
        diffuseColor.rgb+=texel*vec3(.22,.19,.10)*(1.-masonry);
      `);
    };
  }
  // Cutout leaf clusters are bent in depth, batched and scattered among the modeled stems.
  const flora={p:[],uv:[],c:[]};
  function leaves(x,y,z,w,h,kind,spin=0,fac=1,rot=0){
    const coords=[[.003,.55,.495,.87],[.517,.505,.979,.999],[.004,.064,.469,.491],[.476,.063,.995,.365]][kind];
    const [u,v,U,W]=coords;
    const shift=sin(x*4.262)>0, col=C(0xffffff,fac);
    const pos=(s,t)=>{
      let f=w*(s-.5),k=h*t,depth=-f*f/w*.81+sin(t*PI)*h*.12;
      let a=f*cos(spin)-k*sin(spin);
      return [x+a*cos(rot)+depth*sin(rot),y+k*cos(spin)+f*sin(spin),z+depth*cos(rot)-a*sin(rot)];
    };
    const vertex=(s,t)=>{
      flora.p.push(...pos(s,t));flora.uv.push(u+(U-u)*(shift?1-s:s),v+(W-v)*t);
      flora.c.push(col.r,col.g,col.b);
    };
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      let a=i/5,b=(i+1)/5,c=j/3,d=(j+1)/3;
      vertex(a,c);vertex(b,c);vertex(a,d);vertex(a,d);vertex(b,c);vertex(b,d);
    }
  }
  function grow(){
    if(!textures.flowers)return;
    const g=new T.BufferGeometry();
    for(let [k,data,n] of [['position',flora.p,3],['uv',flora.uv,2],['color',flora.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
    g.computeVertexNormals();
    const m=new T.MeshLambertMaterial({map:textures.flowers,vertexColors:true,side:T.DoubleSide,alphaTest:.48,emissiveMap:textures.flowers,emissive:0x443967});
    const garden=mesh(g,m,0,0,0);garden.receiveShadow=true;garden.castShadow=true;
  }
  const batches=new Map();
  function tri(mat,a,b,c,ca,cb=ca,cc=ca){
    let buf=batches.get(mat);
    if(!buf)batches.set(mat,buf={p:[],c:[]});
    buf.p.push(...a,...b,...c);buf.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
  }
  const C=(c,a=1)=>new T.Color(c).multiplyScalar(a);
  const ico=new T.IcosahedronGeometry(1,0), peb=new T.IcosahedronGeometry(1,1);
  function rock(x,y,z,w,h,d,color,angle=0,g=ico,mat=matStone){
    const attr=g.attributes.position, m=new T.Matrix4().makeRotationZ(angle).scale(V(w,h,d)).setPosition(x,y,z);
    const pt=i=>V().fromBufferAttribute(attr,i).applyMatrix4(m).toArray();
    const c=C(color);
    for(let i=0;i<attr.count;i+=3){
      tri(mat,pt(i),pt(i+1),pt(i+2),c.clone().multiplyScalar(.83+.28*rand()));
    }
  }
  function bake(){
    for(const [mat,buf] of batches){
      let g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));g.computeVertexNormals();
      const fixed=mesh(g,mat,0,0,0);fixed.receiveShadow=true;fixed.castShadow=mat!==matBloom;
    }
    batches.clear();
  }
  function tex(star=false){
    let c=document.createElement('canvas');c.width=c.height=128;
    let g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
    r.addColorStop(0,'white');r.addColorStop(.18,'rgba(255,255,255,.6)');r.addColorStop(.5,'rgba(255,255,255,.14)');r.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=r;g.fillRect(0,0,128,128);
    if(star){g.fillStyle='white';g.beginPath();g.moveTo(64,0);for(let j=1;j<=8;j++){
      const a=j*PI/4;g.lineTo(64+sin(a)*(j%2?10:56),64-cos(a)*(j%2?10:64));
    }g.fill()}
    return new T.CanvasTexture(c);
  }
  const soft=tex(), sparkle=tex(true);
  function light(x,y,z,w,h,col,opacity=.5,parent=scene,map=soft){
    let m=new T.SpriteMaterial({map,color:col,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
    let o=place(new T.Sprite(m),x,y,z,parent);o.scale.set(w,h,1);return o;
  }
  // Hexagonal quartz, with a gradient across each split face and a bright beveled cap.
  // Split the quartz into tiny internal facets with an angle-dependent film.
  const quartz=shader(`
    varying vec3 p;varying vec3 col;varying vec3 n;varying vec3 v;
    void main(){
      p=position;col=color;n=normalMatrix*normal;
      vec4 eye=modelViewMatrix*vec4(position,1.);v=-eye.xyz;
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec3 p;varying vec3 col;varying vec3 n;varying vec3 v;
    uniform float power;
    float hash(vec2 x){return fract(sin(dot(x,vec2(124.7,237.1)))*4438.731);}
    void main(){
      vec3 N=normalize(n),V=normalize(v);
      float fres=pow(1.-abs(dot(N,V)),2.);
      vec2 uv=vec2(p.x+.43*p.z,p.y+.34*p.x);
      vec2 cell=uv/19.;
      float splinter=hash(floor(cell)+step(fract(cell.x),fract(cell.y))*.471);
      vec2 q=uv/5.;
      float grit=hash(floor(q)+step(fract(q.x),fract(q.y))*.33);
      float speck=pow(grit,53.)*(.52+.48*sin(tm*4.+uv.y));
      float shimmer=sin(uv.y*.067-uv.x*.046+tm*1.54)*.5+.5;
      vec3 c=col*(.31+.83*splinter+.19*grit);
      c=mix(col,c,.72)+col*power*(.23+.15*shimmer);
      c+=vec3(.48,.39,.73)*(fres*.86+speck*.97)*(.64+power*.53);
      c+=pow(shimmer,14.)*vec3(.25,.18,.39)*power;
      c=mix(c,vec3(.023,.126,.55),smoothstep(1750.,3730.,length(v)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,{side:T.DoubleSide,vertexColors:true});
  quartz.uniforms.power={value:1};
  function gem(x,y,z,r,h,a,pal){
    let phi=rand(), ca=cos(a),sa=sin(a);
    function pt(j,f,b){let k=phi+j*tau/6,u=r*b*cos(k),v=h*f;return [x+u*ca-v*sa,y+u*sa+v*ca,z+r*b*sin(k)]}
    let top=pt(0,1,0);
    for(let i=0;i<6;i++){
      let A=pt(i,0,.81),B=pt(i+1,0,.81),D=pt(i,.72,1),E=pt(i+1,.72,1);
      const bloom=C(pal[0],.57+rand()*.52),mid=C(pal[1],.47+rand()*.63),cap=C(pal[2],.45+rand()*.57);
      tri(quartz,A,B,D,bloom,bloom,mid);tri(quartz,D,B,E,mid,cap,mid);
      tri(quartz,D,E,top,cap,mid,C(0xfffaff));
      tri(quartz,D,pt(i,.72,.95),top,C(0xc5ffff));
      tri(quartz,D,E,pt(i,.746,.95),C(0xffddff));
      tri(quartz,D,pt(i+.046,.72,1.01),A,C(0xfff6ff),cap,bloom);
    }
    if(r>20){
      light(x-h*.35*sa,y+h*.35*ca,z+r*.8,h*1.65,h*1.8,pal[1],.52);
      light(...top,Math.abs(r)*1.2,Math.abs(r)*1.2,0xffddff,.9,scene,sparkle);
    }
  }
  const amethyst=[0xff7be9,0x8936ff,0xdfafff],ice=[0x1d5fff,0x18cfff,0x9effff],lilac=[0xa65aff,0xe164fb,0xffe2ff];
  function gems(x,y,z,h,angle=0){
    for(let j=-3;j<=3;j++){
      let l=h*(1-Math.abs(j)*.17)*(.86+rand()*.24);
      gem(x+j*h*.12,y,z+rand()*h*.14,l*(.16+rand()*.07),l,angle-j*.18,j===1?lilac:amethyst);
    }
  }
  const navy=[0x171342,0x212053,0x212556,0x202062,0x322865];
  // Receding ribs of the cavern, columns separated by windows of blue mist.
  for(let row=0;row<3;row++){
    let z=[-3430,-2260,-1260][row];
    for(let j=-5;j<=5;j++){
      let x=464+j*(row==2?1300:860)+row*335;
      if(row===2) x=120+j*1240;
      let ht=(row==2?700:930)+rand()*560;
      for(let i=-1;i<=2;i++){
        rock(x+i*39,300,z-120*rand(),35+rand()*77,ht,119,pick(navy),rand()*.21-.105,peb);
      }
      let w=row==2?1300:860;
      for(let i=0;i<=12;i++){
        let a=PI*i/12;
        rock(x+w*.5+cos(a)*w*.54,315+sin(a)*ht*.51,z-170,124,103+rand()*66,113,pick(navy),cos(a)*.57,peb);
      }
    }
  }
  for(let j=0;j<65;j++){
    let x=rand()*5500-2100,z=-1340-rand()*1700,y=35+rand()*138;
    rock(x,y,z,110+rand()*160,80+rand()*72,134,pick(navy),0,peb);
    if(j%2===0)gem(x,y+110,z,22+rand()*35,90+rand()*132,rand()*.6-.3,j%4?amethyst:ice);
  }
  // Falling water travels over the lip on a curved mesh; streaks and mist move independently.
  const waterfall=shader(`
    varying vec2 u;
    void main(){
      u=uv;
      vec3 p=position;
      p.z+=pow(uv.y,10.)*(-60.)+sin(tm*2.+uv.x*21.+uv.y*8.)*2.;
      p.x+=sin(tm+uv.y*6.)*3.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    varying vec2 u;
    void main(){
      float t=u.y+tm*1.3, x=u.x+sin(u.y*6.+tm)*.009;
      float q=sin(x*85.+.3*sin(t*4.))+sin(x*142.+.5*sin(t*6.))*.6;
      float a=smoothstep(.0,.14,u.x)*smoothstep(.0,.13,1.-u.x);
      float white=pow(abs(sin(x*34.+sin(t*3.)*.3)),22.)*.32+.14*q+.38*pow(u.y,8.)+.22*sin(x*263.+t*7.)*sin(x*71.-t*25.)+.08*cos(511.*x+3.*sin(t*7.+x*118.))+.11*sin(t*17.+cos(14.*x));
      vec3 col=mix(vec3(.006,.115,.41),vec3(.19,.85,1.),.48+white);
      gl_FragColor=vec4(col,a*(.8+.1*q)); 
      #include <colorspace_fragment>
    }`,{transparent:true,depthWrite:false,side:T.DoubleSide});
  for(let [x,y,z,w] of [[-400,647,-1010,239],[203,352,-995,120],[824,337,-1130,196],[1397,506,-1020,170],[1870,856,-980,300]]){
    rock(x,y*.5-47,z-205,w*1.15,y*.58,145,0x152766,0,peb);
    for(let j=-6;j<=6;j++){
      let off=j*w*.16, level=y-44-rand()*41;
      rock(x+off,level,z-115,47,62,52,pick(navy),0,peb);
      rock(x+off,level+46,z-110,46,33,41,pick([0x0a556c,0x123975,0x18386d]),0,peb);
      if(j%3===0) gem(x+off,level+60,z-125,13,rand()*45+34,rand()*.5-.25,ice);
      for(let m=0;m<6;m++)rock(x+off+rand()*41,level+66+rand()*19,z-76,6,5,5,pick([0xfb94fc,0x40d8f5,0x708cfe]),0,ico,matBloom);
    }
    mesh(new T.PlaneGeometry(w,y-81,18,30),waterfall,x,(y+81)/2,z);
    light(x,110,z+40,w*2.9,220,0x3bdfff,.66);light(x,y,z+10,w*1.45,53,0x91faff,.45);
  }
  for(let j=0;j<55;j++){
    let x=-760+j*51+rand()*26,z=-360-rand()*250;
    let f=.63+.43*cos((x+36)*.006);
    let h=88+rand()*124*f;
    rock(x,885,z,80+rand()*107,h,154,pick(navy),rand()*.48-.24,peb);
    if(j%3===0)gem(x,839,z+85,15+rand()*19,90+rand()*94*f,PI+(rand()-.5)*.48,amethyst);
  }
  for(let j=0;j<24;j++){
    let x=rand()*3250-892,z=-790-rand()*275;
    rock(x,52,z,42+rand()*80,49+rand()*97,63,pick(navy),rand()*.4-.2,peb);
    if(j%3==0) gem(x,89,z+31,17,36+rand()*54,.44-rand()*.8,ice);
  }
  for(let i=0;i<11;i++){
    let x=i*340-1154;
    light(x,150,-645,950,324,0x0d92ff,.57);
    light(x,90,-627,661,111,0x22cfff,.44);
    light(x,620,-1980,680,1001,0x086eeb,.31);
  }
  for(let i=0;i<56;i++){
    let x=rand()*3400-1050;
    light(x,240+rand()*668,-670,4+rand()*16,5+rand()*16,0x64eeff,.94,scene,sparkle);
  }
  for(let i=0;i<158;i++){
    let x=rand()*4100-1500,z=-1710-rand()*1160,h=58+137*rand();
    rock(x,60,z,51+rand()*50,h,81,pick(navy),rand()*.53-.28,peb);
    if(i%3===0)gem(x,60+h*.78,z,9+rand()*16,22+rand()*50,rand()*.48-.24,lilac);
  }
  for(let [x,y,z] of [[130,594,-1220],[1360,631,-1210],[-1124,658,-1180]]){
    for(let d of [-1,1]){
      for(let n=0;n<26;n++){
        let f=n/26,px=x+d*(100+305*Math.pow(f,2.7)),py=y*f+129;
        rock(px,py,z+6,41+rand()*30,28+rand()*96,102,pick(navy),-d*.34,peb);
        if(n%5===0)gem(px,py,z+77,11+rand()*12,30+rand()*54,-d*.46,amethyst);
        if(n%7===4)leaves(px,py-39,z+122,80+41*sin(n),100+31*cos(n),1,.22*cos(n*6),.62);
      }
    }
  }
  // A lightly tessellated, moving lake. Soft colored reflections break up into streaks.
  const water=shader(`
    varying vec3 v;
    void main(){
      v=(modelMatrix*vec4(position,1.)).xyz;
      v.y+=1.45*sin(tm*2.+v.x*.04+v.z*.086)+.8*sin(v.z*.21+v.x*.06-tm*3.);
      gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
    }`,`
    varying vec3 v;
    uniform mat4 reflVP;
    uniform sampler2D refl;
    void main(){
      vec2 p=v.xz;float t=tm;
      float w=sin(p.y*.18+sin(p.x*.039+t*1.2)*2.-t*1.8)+.65*sin(p.x*.025+p.y*.09+t*1.61)+.33*sin(p.y*.31-p.x*.073+t);
      float glitter=pow(max(0.,w*.51),5.);
      float f=smoothstep(-2100.,900.,p.y),q=sin((p.x+w*42.)*.023)*.5+.5;
      vec3 c=mix(vec3(.021,.46,.83),vec3(.006,.037,.205),f)+vec3(.006,.092,.13)*w*.39;
      c+=vec3(.0,.055,.11)*q;
      float pink=exp(-abs(p.x-640.+w*54.)/127.);
      c+=vec3(.23,.035,.17)*pink*(q+.2);
      c+=vec3(.26,1.,1.)*glitter*(q+.38);
      float r=length((p-vec2(640.,0.))*vec2(1.,.86));
      c+=vec3(.35,.91,1.)*pow(max(0.,sin(r*.146-t*3.+w*.46)),9.)*exp(-abs(r-86.)/64.);
      vec4 ray=reflVP*vec4(v.x,69.,v.z,1.);
      vec2 uv=ray.xy/ray.w*.5+.5;
      float n=sin(p.x*.05+p.y*.3+sin(t*1.68+p.x*.021))+sin(t*2.06+p.y*.404+p.x*.05+w);
      vec2 shift=vec2(w*.006+n*.006,n*.006+w*.012);
      vec3 mirror=texture2D(refl,clamp(uv+shift,.001,.999)).rgb;
      c=c*.55+mirror*vec3(.58,.69,.75)+vec3(.08,.35,.42)*glitter;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,{side:T.DoubleSide});
  // A mirrored camera supplies a real-time planar reflection. Clip at the wave line.
  const mirrorCam=camera.clone(), reflection=new T.WebGLRenderTarget(768,432);
  const reflectVP=new T.Matrix4(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
  water.uniforms.refl={value:reflection.texture};
  water.uniforms.reflVP={value:reflectVP};
  function reflect(cx,cy){
    mirrorCam.position.copy(camera.position);
    mirrorCam.position.y=138-camera.position.y;
    mirrorCam.lookAt(cx,138-cy,0);
    mirrorCam.updateMatrixWorld();
    const projection=mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    plane.setComponents(0,1,0,-69).applyMatrix4(mirrorCam.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const m=projection.elements;
    q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(q));
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
    reflectVP.multiplyMatrices(projection,mirrorCam.matrixWorldInverse);
    lake.visible=false;renderer.setRenderTarget(reflection);
    renderer.render(scene,mirrorCam);
    renderer.setRenderTarget(null);lake.visible=true;
  }
  const lake=mesh(new T.PlaneGeometry(9000,5700,164,161),water,640,69,-1500);lake.rotation.x=-PI/2;
  // The playable ledges have a bright flat lip, cut-stone fascia and pendant gardens.
  function brick(x,y,z,w,h,d,c){
    let rings=[];
    for(let [dy,k] of [[-h,4],[-h+5,0],[-4,0],[0,4]]){
      const l=w*.5-k,b=d*.5-k;
      rings.push([[-l+7,b],[l-7,b],[l,b-7],[l,-b+7],[l-7,-b],[-l+7,-b],[-l,-b+7],[-l,b-7]].map(([u,v])=>[x+u,y+dy,z+v]));
    }
    for(let j=0;j<8;j++){
      let k=(j+1)%8;
      for(let i=0;i<3;i++){
        let a=rings[i],b=rings[i+1],col=C(c,[.34,.71,1.46][i]);
        tri(matStone,a[j],a[k],b[j],col);tri(matStone,b[j],a[k],b[k],col);
      }
      tri(matStone,[x,y,z],rings[3][j],rings[3][k],C(c,1.35));
    }
  }
  function blossom(x,y,z,r,c){
    for(let i=0;i<5;i++){let a=i*tau/5;
      rock(x-r*sin(a)*.59,y+r*cos(a)*.59,z,r*.36,r*.63,r*.32,c,a,ico,matLeaf);
    }
    rock(x,y,z+r*.24,r*.36,r*.36,r*.38,0xffdf68,0,ico,matBloom);
  }
  function vine(x,y,z,n,dir=1){
    let off=rand()*tau;
    for(let i=0;i<n;i++){
      let k=i%2?1:-1,r=1-i/(n+3);
      let px=x+sin(i*.44+off)*8+dir*i,py=y-i*8;
      rock(px,py,z,2,7,2,0x54a476,0,ico,matLeaf);
      rock(px+k*7*r,py-4,z+3,9*r,17*r,6*r,pick([0x188b96,0x2ca995,0x057487,0x44c794]),k*.76,ico,matLeaf);
      if(i===n-1&&n%2===1){
        rock(px,py-8,z,5,9,5,0xffda6b,0,peb,matBloom);
        light(px,py-8,z+4,54,50,0xffac36,1);
      }
    }
  }
  function cord(points,color,r=1.2){
    let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),28,r,5,false);
    mesh(g,basic(color),0,0,0);
  }
  function lotus(x,y,z){
    rock(x,y,z-6,52,52,14,0x381c68,0,peb);
    const torus=mesh(new T.TorusGeometry(41,1.8,7,48),basic(0xffb959),x,y,z+8);
    for(let i=-2;i<=2;i++){
      let a=i*.79;
      cord([[0,-12],[-7,6],[0,31],[7,6],[0,-12]].map(([u,v])=>[x+u*cos(a)+(v+12)*sin(a)*.77,y-10-u*sin(a)+(v+12)*cos(a)*.77,z+10]),0xffe477,1.5);
    }
    light(x,y-4,z+16,130,123,0xff8b25,.65);
    rock(x,y-23,z+13,4,6,4,0xfff1bd,0,ico,matBloom);
  }
  function ledge(edge,y,d){
    let center=edge+251*d;
    for(let i=0;i<10;i++){
      let px=edge+d*(43+i*58);
      rock(px,y-97,0,61,77,94,pick(navy),rand()*.43-.21,peb);
      rock(px,y-149,-4,55,65+rand()*57,82,pick(navy),0,ico);
      brick(px,y-32,27,60,46,125,pick([0x484483,0x393467,0x434187]));
      if(i%2)gem(px,y-79,44,15+15*rand(),91+rand()*66,PI+rand()*.32-.16,amethyst);
    }
    for(let i=0;i<8;i++){
      let px=edge+d*(35+i*70);
      brick(px,y,0,69.4,33,200,pick([0x8275bd,0x9983c4,0x887bd2,0x9485ca]));
      rock(px,y-6,101,35,1.23,1.3,0xffd88c,0,peb,matBloom);
    }
    lotus(edge+d*151,y-77,106);
    for(let i=0;i<14;i++){
      let diff=30+rand()*460;
      if(Math.abs(diff-151)<54)continue;
      let px=edge+d*diff;
      vine(px,y-11,109+rand()*5,4+Math.floor(rand()*16),d);
      blossom(px,y-9,119,6+rand()*7,pick([0xff56d5,0xc776ff,0xb697fc]));
    }
    for(let j=0;j<55;j++){
      let px=edge+d*(rand()*490+14),z=-71-rand()*25;
      rock(px,y+1,z,14,9+rand()*13,15,pick([0x075c94,0x0e6490,0x25ac99]),rand(),ico,matLeaf);
      if(j%2===1)blossom(px,y+10+rand()*12,z+10,6+rand()*7,pick([0xf85dca,0xb092fe,0x31e5ec]));
    }
    const px=edge+d*(d>0?486:369);
    gems(px,y-5,-56,192,-d*.22);
    gems(px+88*d,y-9,26,109,d*.45);
    for(let i=0;i<14;i++)blossom(px+d*(rand()-.45)*190,y+rand()*24,55+rand()*28,7+rand()*10,pick([0xff9be3,0xc95ae7,0xffcc49]));
    place(new T.PointLight(0xff54d7,19910,282,1.72),px,y+60,14);
    place(new T.PointLight(0x27efee,23000,398,1.83),edge-d*35,y-144,154);
  }
  ledge(430,185,-1);ledge(888,290,1);
  for(let d of [-1,1]){
    let x=640+d*392;
    for(let i=0;i<12;i++){
      rock(x+d*rand()*362,74,558+rand()*142,90,50+rand()*100,65,0x100f38,rand()-.5,peb);
    }
    gems(x,148,577,141,d*.24);
    for(let j=0;j<6;j++)blossom(x+d*(rand()-.15)*170,205+rand()*28,610,12+rand()*9,0xa04cea);
  }
  // Blossom gate, modeled on both sides so it holds up in the chase camera.
  function gate(x,y,z){
    let frame=new T.Shape();
    frame.moveTo(-85,0);frame.lineTo(-85,85);frame.absarc(0,85,85,PI,0,true);frame.lineTo(85,0);frame.closePath();
    const door=new T.ExtrudeGeometry(frame,{depth:20,bevelSegments:3,bevelSize:3,bevelThickness:3,curveSegments:24});
    mesh(door,new T.MeshPhongMaterial({color:0x35204c,shininess:9}),x,y,z);
    const stone=new T.MeshPhongMaterial({color:0x564888,flatShading:true});
    for(let j=-1;j<=1;j+=2){
      for(let i=0;i<3;i++)brick(x+j*91,y+28*i+28,z+9,32,27,56,pick([0x44427b,0x50427c]));
      cord([[x+j*73,y,z+32],[x+j*73,y+83,z+32]],0xffcc71,1.6);
      rock(x+j*94,y+43,z+52,7,14,7,0xffdf69,0,peb,matBloom);
      light(x+j*94,y+45,z+58,93,93,0xff7914,.84);
      vine(x+j*86,y+124,z+50,6,j);
    }
    for(let j=0;j<15;j++){
      let a=PI*(j+.5)/15;
      let brickArch=mesh(new T.BoxGeometry(19,32,54),stone,x+91*cos(a),y+84+91*sin(a),z+12);
      brickArch.rotation.z=a-PI*.5;
      for(let k=0;k<6;k++){
        let b=a+rand()*.15-.08;
        let px=x+cos(b)*100,py=y+86+sin(b)*100;
        rock(px,py,z+31,15,11,17,pick([0x123e73,0x147992,0x30969c]),b,ico,matLeaf);
        if(k===0)blossom(px,py+3,z+47,6+rand()*6,pick([0xff87cf,0xb56eff,0x53e4ff]));
      }
    }
    mesh(new T.TorusGeometry(73,1.8,7,48,PI),basic(0xffcd76),x,y+83,z+32);
    cord([[x,y,z+31],[x,y+156,z+31]],0xffab54,1.6);
    for(let j=-2;j<=2;j++){
      let a=j*.78;
      cord([[0,0],[-12,20],[0,46],[12,20],[0,0]].map(([u,v])=>[x+u*cos(a)+v*sin(a),y+64-u*sin(a)+v*cos(a),z+34]),0xffde82,2);
    }
    for(let d of [-1,1]){
      cord([[0,45],[17,34],[44,35],[56,52],[42,63],[36,56]].map(([u,v])=>[x+d*u,y+v,z+39]),0xffc168,1.5);
      cord([[0,113],[24,123],[45,111],[38,103]].map(([u,v])=>[x+d*u,y+v,z+39]),0xffb24e,1.35);
      for(let j=0;j<8;j++)rock(x+d*68,y+9+j*11,z+36,1.5,2,1.5,0xffd384,0,ico,matBloom);
      for(let i=0;i<4;i++)cord([[x+d*(13+i*14),y+11,z+27],[x+d*(13+i*14),y+91+Math.sqrt(65**2-(13+i*14)**2),z+27]],0x81356c,.61);
    }
    return light(x,y+81,z+50,171,163,0xff8f29,.52);
  }
  const gateLight=gate(1189,290,-101);
  // Gardens grow across the lips of the cave and over the edge of the suspended ruins.
  for (const side of [-1,1]){
    const x0=side<0?430:888, y=side<0?185:290;
    for(let j=0;j<34;j++){
      let x=x0+side*(14+j*13),h=10+rand()*20;
      leaves(x,y-6,-64+rand()*16,h*2,h,j%5===0?2:j%2?3:0,rand()*.4-.2,.73,.4*side);
      if(j%2===1){
        let k=rand();
        leaves(x,y-22,115,46+rand()*33,13+rand()*13,k>.25?0:3,rand()*.36-.18,.79);
      }
    }
    for(let d of [36,81,232,265,341,408]){
      let h=54+rand()*107;
      leaves(x0+side*d,y+5-h,124,91+rand()*52,h,1,rand()*.24-.12,.83);
    }
    for(let j=0;j<8;j++){
      let x=x0+side*(rand()*150+280);
      let h=43+rand()*26;
      leaves(x,y-7,53+rand()*32,h*1.6,h,j%4===0?2:3,rand()*.22-.11,.83,-.29*side);
    }
    const x=640+side*390;
    for(let j=0;j<12;j++){
      let h=37+rand()*55;
      leaves(x+side*(rand()-.24)*207,158+rand()*31,616+rand()*40,h*1.6,h,j%3===1?2:0,rand()*.61-.3,.45);
    }
    for(let j=0;j<14;j++){
      let px=640+side*(437+rand()*355),h=76+rand()*215;
      leaves(px,794-h+rand()*47,-192,h*.66,h,1,.4*rand()-.2,.58);
    }
  }
  for(let j=-6;j<=6;j++){
    let x=1189+j*15;
    leaves(x,445-Math.abs(j)**2*2.3,-37,52,52,j%3===0?3:0,-j*.14,.69);
    if(Math.abs(j)===6)leaves(x,342,-31,75,99,1,0,.85);
  }
  for(let [x,y,z,w] of [[-400,647,-1010,239],[203,352,-995,120],[824,337,-1130,196],[1397,506,-1020,170],[1870,856,-980,300]]){
    for(let d of [-1,1]){
      for(let i=0;i<5;i++){
        let h=61+rand()*117;
        leaves(x+d*(w*.55+i*24),y-h+rand()*20,z-36,143,h,1,rand()*.3-.15,.71);
      }
    }
  }
  grow();
  bake();
  // Pearlescent thin-film shell. The camera-space normal controls rim thickness.
  const soap=shader(`
    varying vec3 n;varying vec3 view;
    void main(){
      n=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      view=-p.xyz;gl_Position=projectionMatrix*p;
    }`,`
    varying vec3 n;varying vec3 view;
    void main(){
      vec3 N=normalize(n),V=normalize(view);
      float a=clamp(dot(N,V),0.,1.);
      float f=pow(1.-a,1.55);
      float film=N.y*4.+sin(3.*N.x+tm*2.)+sin(N.y*6.-tm*2.)+5.*a+tm*1.4;
      vec3 hue=.55+.45*cos(film+vec3(0.,2.,4.));
      vec3 col=mix(vec3(.28,.13,.56),hue,.5+f*.5);
      vec3 H=normalize(vec3(-.59,.69,.49));
      float s=pow(max(0.,dot(N,H)),68.)+pow(max(0.,dot(N,normalize(vec3(.62,-.64,.54)))),114.);
      float ring=pow(1.-smoothstep(.0,.121,abs(a-.36)),1.7);
      col+=vec3(.8,.71,.95)*(s*1.5+pow(1.-a,6.)+ring*.7);
      col+=vec3(.29,.11,.28)*pow(max(0.,cos(20.*a-.7*sin(N.y*8.+tm))),8.)*f;
      gl_FragColor=vec4(col,.37+.88*f+ring*.5+s);
      #include <colorspace_fragment>
    }`,{transparent:true,depthWrite:false});
  const orb=mesh(new T.SphereGeometry(1,64,48),soap,0,0,0);
  const aura=light(0,0,0,1,1,0xff66d7,.46);
  function decal(){
    let m=basic(0x1b0931,{fog:false,alphaMap:soft,map:soft,transparent:true,opacity:.78,depthWrite:false});
    let s=mesh(new T.PlaneGeometry(1,1),m,0,0,0);s.rotation.x=-PI/2;return s;
  }
  const shade=decal(),umbra=decal();
  // Little beveled candy stars.
  const path=new T.Shape();
  for(let i=0;i<10;i++){
    const a=tau*i/10,r=i%2?8.7:17.1;
    path[i?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  path.closePath();
  const starGeo=new T.ExtrudeGeometry(path,{depth:4,bevelSegments:4,bevelSize:2.2,bevelThickness:2.5});
  starGeo.center();
  let starM=new T.MeshPhongMaterial({color:0xffcc16,emissive:0xf1970a,emissiveIntensity:.65,shininess:16,specular:0xffed78});
  const stars=Array.from({length:3},()=>{
    const root=place(new T.Group(),0,0,0);
    mesh(starGeo,starM,0,0,0,root);
    light(0,0,-8,86,86,0xff9220,.77,root);
    light(-5,7,5,15,16,0xfffeba,1,root,sparkle);
    return root;
  });
  const glimmers=Array.from({length:104},(_,i)=>{
    let x=rand()*2030-366,y=rand()*960,z=rand()*1300-960,size=3+rand()**3*20;
    let gl=light(x,y,z,size,size,pick([0x77dbff,0x91fcff,0xffef89,0xff97ef]),1,scene,sparkle);
    return {gl,x,y};
  });
  const flecks=Array.from({length:62},(_,i)=>light(0,0,0,12,12, i<26?pick([0xffffff,0xff98ed,0x5bffff]):0xffe338,1,scene,sparkle));
  const updateLights=window.addLights?window.addLights(T,scene,light):()=>{};
  // Two short linear-light blur passes gather bloom from lanterns, gems and spellwork.
  const canHDR=renderer.extensions.has('EXT_color_buffer_float');
  const screen=new T.WebGLRenderTarget(1600,900,{samples:2,type:canHDR?T.HalfFloatType:T.UnsignedByteType});
  const down=new T.WebGLRenderTarget(400,225,{depthBuffer:false});
  const softFX=down.clone();
  const film=new T.Scene(),panel=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;film.add(quad);
  function screenPass(frag,vars){
    return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:vars,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 v;uniform sampler2D img;'+frag});
  }
  const diffuse=screenPass(`
    uniform vec2 dir;
    uniform bool cut;
    void main(){
      vec3 c=vec3(0.);float tot=0.;
      for(int i=-7;i<=7;i++){
        float x=float(i),w=exp(-.055*x*x);
        vec3 col=texture2D(img,v+dir*x).rgb;
        if(cut)col*=smoothstep(.37,1.04,dot(col,vec3(.26,.57,.17)));
        c+=min(col,vec3(2.))*w;tot+=w;
      }
      gl_FragColor=vec4(c/tot,1.);
    }`,{img:{value:null},dir:{value:new T.Vector2()},cut:{value:true}});
  const grade=screenPass(`
    uniform sampler2D blur;
    uniform float amount;
    void main(){
      vec3 base=texture2D(img,v).rgb;
      vec3 mist=texture2D(blur,v).rgb;
      float d=distance(v,vec2(.5,.51));
      vec3 col=base*(1.07-.76*d*d);
      col+=mist*amount*.53;
      col=pow(max(.000003*vec3(1.),col),vec3(1.047,1.07,1.015));
      col=col/(1.+.17*col);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,{img:{value:screen.texture},blur:{value:softFX.texture},amount:{value:1}});
  function present(glow){
    renderer.setRenderTarget(screen);renderer.render(scene,camera);
    if(glow){
      quad.material=diffuse;
      diffuse.uniforms.img.value=screen.texture;diffuse.uniforms.dir.value.set(1/400,0);diffuse.uniforms.cut.value=true;
      renderer.setRenderTarget(down);renderer.render(film,panel);
      diffuse.uniforms.img.value=down.texture;diffuse.uniforms.dir.value.set(0,1/225);diffuse.uniforms.cut.value=false;
      renderer.setRenderTarget(softFX);renderer.render(film,panel);
    }
    quad.material=grade;grade.uniforms.amount.value=glow;
    renderer.setRenderTarget(null);renderer.render(film,panel);
  }
  const pose=window.buildCast?window.buildCast(T,scene):()=>{};
  return (s,yaw=0,zoom=1,pitch=.088)=>{
    let {t,x,y,dx,dy,bx,by,bs,br,stars:tokens}=s;
    clock.value=t;gateLight.material.opacity=(s.glow??1)*(.49+.09*sin(t*3)+s.cheer*.48);
    let focus=Math.min(1,(zoom-1)/.81),cx=640+focus*((x+dx)*.5-640),cy=360+focus*((720-y+95+720-dy)*.5-360-123*s.landingView);
    camera.position.set(cx+1550*sin(yaw)*cos(pitch)/zoom,cy+1550*sin(pitch)/zoom,1550*cos(yaw)*cos(pitch)/zoom);
    camera.lookAt(cx,cy,0);sky.position.copy(camera.position);
    pose(s);updateLights(s);
    shade.visible=x<=431||x>=886;
    shade.position.set(x,(x<640?185:290)+.75,0);
    shade.scale.set(154,89,1);shade.material.opacity=Math.max(.06,.88-Math.abs(y-(x<640?535:430))*.0047);
    umbra.position.set(640,73,0);umbra.scale.set(277,162,1);umbra.material.opacity=br?.47:0;
    orb.visible=aura.visible=br>0;orb.position.set(bx,720-by,0);
    orb.scale.set(br*bs,br/bs,br);aura.position.copy(orb.position);aura.position.z=-45;
    aura.scale.setScalar(br*3.45);
    stars.forEach((star,i)=>{
      const {x,y,age}=tokens[i];
      star.position.set(x,720-y+Math.max(0,age)*130,12);star.visible=age<.16;
      star.rotation.set(.15,sin(t*3+i)*.42+Math.max(0,age)*12,.14*sin(t*4+i));
      star.scale.setScalar(age<0?1+.065*sin(t*5+i):Math.max(0,1-age/.16));
    });
    glimmers.forEach(({gl,x,y},i)=>{
      gl.position.y=y+23*sin(1.5*t+i);gl.position.x=x+15*sin(.8*t+i*2);
      gl.material.opacity=.17+.72*pow(.5+.5*sin(t*3+i),3);
    });
    flecks.forEach((gl,i)=>{
      let token=i<26?{x:640,y:564,age:s.pop}:tokens[Math.floor((i-26)/12)];
      let q=token.age/(i<26?.63:.51);
      gl.visible=q>=0&&q<1;if(!gl.visible)return;
      let a=i*2.399, r=(i<26?68:5)+(1-(1-q)**3)*(40+27*sin(i*12));
      gl.position.set(token.x+cos(a)*r,720-token.y+sin(a)*r+24*q-54*q*q,34+39*sin(i*13));
      gl.scale.setScalar((18+10*sin(i))*(1-q));gl.material.opacity=1-q*q;
    });
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    quartz.uniforms.power.value=s.glow??1;
    reflect(cx,cy);present(s.glow??1);
  };
};
})();
/* 3D material maps • built-in Imagegen prompts
schist.png
Generate ONE tileable texture for use as an albedo map on cliff meshes in the supplied magical luminous crystal cavern. Square, orthographic, full-bleed from above, a steep natural indigo gneiss slate rock face with beautiful chunky irregular blocky fractured edges at varied scales, hints of cobalt blue and subtle purple planes and fissures. Rich subtle mottled detail like production-quality hand-painted stylized 3D fantasy adventure game environment texture, medium sized forms with exquisite subtle brushwork, blue-violet shadows and cool highlights. No central subject, no baked directional shadows, flat diffuse studio light. No obvious repetition, seamless tile texture. No plants, no crystals, no floor, no water, no UI, no people, no illustrations of a whole environment. Image 1 is a palette reference only.

flowers.png
A beautifully detailed, stylized seamless texture atlas: four separate individual clusters of fantastical foliage for a 3D adventure in a magical crystal cavern. Four similar-size naturalistic botanical assets arranged in 2 rows and 2 columns, each entirely visible, with wide transparent gaps between them, no overlap, no frames, no background, free floating. Reference image only for lush botanical colors and style. Top left: a lush low clump of jewel-like teal blue-green leaves with fluorescent lime edges, curling over the ground. Top right: a living cascade of long, wispy trailing vines hanging down, with dozens of heart-shaped teal leaves and tiny pink flowers, narrow at bottom. Bottom left: dense clump of warm golden lantern bell flowers and teal leaves on dark green slender stems. Bottom right: lush fairy ground cover with magenta and violet star-shaped flowers with vivid yellow centers, little luminous blue-green leaves. Dynamic silhouette, exquisite painterly detail, soft illumination, vivid game handpainted brush strokes, intricate blue and lilac rim highlights and soft shaded bases. View all 4 plants from the side. Leaves, vines and flowers ONLY, no dirt, no surrounding rock or platform, no shadows, each cluster keeps to its square quadrant in this square atlas. Transparent background.
*/
