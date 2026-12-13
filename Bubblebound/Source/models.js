// The cast is built in local anatomical space (+X forward, +Y up).
// Batch the sculpted pieces of each rigid bone together after assembling them.
(function(){
"use strict";
window.buildCast = function(T,scene){
  const {sin,cos,PI,sqrt,max,min,abs,pow,acos,atan2}=Math, TAU=2*PI;
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const mat=(spec,shine,extra)=>new T.MeshPhongMaterial({
    vertexColors:true,side:T.DoubleSide,specular:spec,shininess:shine,...extra
  });
  const cloth=mat(0x151325,12), satin=mat(0x35253d,22), glass=mat(0x6b6082,45),
    gold=mat(0x967054,35), light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),
    silk=mat(0xa8a1fc,19,{transparent:true,opacity:.86,depthWrite:false});
  const clock={value:0};
  // Colored grazing light and material-specific highlights. Vertex colors
  // carry the local paint and occlusion, even when the cast is viewed in orbit.
  function finish(material,kind,sheen){
    material.customProgramCacheKey=()=>kind;
    material.onBeforeCompile=shader=>{
      shader.uniforms.timeCast=clock;
      shader.vertexShader='varying vec3 localCast;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlocalCast=position;');
      const foil=kind==='film',skin=kind==='skin',textile=kind==='weave';
      shader.fragmentShader='varying vec3 localCast; uniform float timeCast;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 V=normalize(vViewPosition);
        float angle=1.-max(0.,dot(normal,V));
        float edge=pow(clamp(angle,0.,1.),3.6);
        float lightSide=smoothstep(-.36,.92,normal.y-normal.x*.46);
        vec3 edgeColor=mix(vec3(.33,.23,.62),vec3(.71,.88,1.),lightSide);
        outgoingLight+=edgeColor*edge*${sheen.toFixed(3)}*(.38+.62*lightSide);
        ${skin?`
          float softness=.035*pow(1.-abs(dot(normal,V)),1.9);
          outgoingLight+=vec3(1.,.29,.15)*(softness+.026);
        `:''}
        ${textile?`
          float fiber=sin(localCast.y*5.+.5*cos(localCast.z*3.1))*.023;
          outgoingLight*=1.+fiber;
        `:''}
        ${foil?`
          vec3 r=localCast*.074;
          float h=r.x+sin(r.y*2.5+timeCast*2.+sin(r.z*4.))*1.6+cos(r.y*3.1-r.z+timeCast*1.3)*.9;
          float f=sin(h*2.+r.y-timeCast*1.7+normal.y*2.8);
          float a=r.y*4.+f*1.35+angle*8.-timeCast*1.3;
          vec3 interference=.55+.45*cos(vec3(0.,2.095,4.19)+a);
          outgoingLight=mix(outgoingLight,interference*vec3(1.16,.82,1.26),.46);
          outgoingLight+=vec3(.56,.63,.67)*pow(.5+.5*sin(a*2.1+f),13.)*.42;
          outgoingLight+=vec3(.31,.26,.37)*pow(.5+.5*cos(h*3.4+angle*13.),19.)*.38;
        `:''}
        #include <opaque_fragment>
      `);
    };
    return material;
  }
  const velvet=finish(mat(0x312025,26),'skin',.26);
  finish(satin,'silk',.31);finish(cloth,'weave',.19);finish(silk,'film',.57);
  finish(gold,'gold',.23);finish(glass,'glass',.41);
  function bone(p,x=0,y=0,z=0){
    const b=new T.Group(); b.position.set(x,y,z);p.add(b);return b;
  }
  const pieces=new Map();
  function piece(b,g,c,m=cloth,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const P=g.attributes.position;
    if(!g.attributes.normal)g.computeVertexNormals();
    if(c!==null){
      const C=new Float32Array(P.count*3),a=typeof c==='function'?c:()=>c;
      for(let i=0;i<P.count;i++)new T.Color(a(P.getX(i),P.getY(i),P.getZ(i),i)).toArray(C,i*3);
      g.setAttribute("color",new T.BufferAttribute(C,3));
    }
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!pieces.has(b))pieces.set(b,new Map());
    const set=pieces.get(b);
    if(!set.has(m))set.set(m,[]);
    set.get(m).push(g);
  }
  function bake(){
    for(const [b,set] of pieces)for(const [material,list] of set){
      const count=list.reduce((k,g)=>k+g.attributes.position.count,0),g=new T.BufferGeometry(),ids=[];
      for(const name of ['position','normal','color']){
        const a=new Float32Array(count*3);
        let j=0;
        for(const sub of list){
          a.set(sub.attributes[name].array,j*3);
          if(name==='position'){
            if(sub.index)for(const i of sub.index.array)ids.push(i+j);
            else for(let i=0;i<sub.attributes.position.count;i++)ids.push(i+j);
          }
          j+=sub.attributes.position.count;
        }
        g.setAttribute(name,new T.BufferAttribute(a,3));
      }
      g.setIndex(ids);
      const o=new T.Mesh(g,material);
      o.castShadow=o.receiveShadow=material!==silk && material!==light;
      b.add(o);
    }
    pieces.clear();
  }
  function orb(b,c,x,y,z,rx,ry=rx,rz=rx,m,angle=0,yaw=0,roll=0){
    const n=max(rx,ry,rz)>18?28:max(rx,ry,rz)>7?18:12;
    const g=new T.SphereGeometry(1,n,n*2/3|0);g.scale(rx,ry,rz);
    piece(b,g,c,m,x,y,z,roll,yaw,angle);
  }
  function sheet(n,k,fn){
    const points=[],ids=[];
    for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
      const s=i*(k+1)+j;
      points.push(...fn(i/n,j/k));
      if(i*j)ids.push(s-k-2,s-1,s,s-k-2,s,s-k-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(points,3));g.setIndex(ids);
    g.computeVertexNormals();return g;
  }
  // Swept elliptical forms with a parallel-transport frame and tapered tips.
  function curl(b,c,keys,m,ratio=1,guide=[0,0,1],n=keys.length*3,k=9){
    const path=new T.CatmullRomCurve3(keys.map(p=>v(...p)),false,'catmullrom',.5);
    const radii=new T.CatmullRomCurve3(keys.map((p,i)=>v(i,p[3],0)),false,'catmullrom',.5);
    let U=v(...guide),R,Q,D;
    const g=sheet(n,k,(t,a)=>{
      if(!a){
        const f=path.getTangent(t);
        if(abs(U.dot(f))>.999)U=abs(f.x)<.8?v(1):v(0,1);
        Q=v().crossVectors(f,U).normalize();U.crossVectors(Q,f);
        R=max(.04,radii.getPoint(t).y);
        D=path.getPoint(t);
      }
      return D.clone().addScaledVector(U,cos(a*TAU)*R*ratio).addScaledVector(Q,sin(a*TAU)*R).toArray();
    });
    // unify seam normals
    const N=g.attributes.normal;
    for(let i=0;i<=n;i++){
      const j=i*(k+1),r=v().fromBufferAttribute(N,j).add(v().fromBufferAttribute(N,j+k)).normalize();
      N.setXYZ(j,r.x,r.y,r.z);N.setXYZ(j+k,r.x,r.y,r.z);
    }
    piece(b,g,c,m);
  }
  function tube(b,c,r,P,m){
    curl(b,c,P.map(p=>[...p,r]),m,1,[0,0,1],P.length*2,7);
  }
  function ring(b,c,x,y,z,rx,rz,r,m){
    const g=new T.TorusGeometry(1,r/rx,7,28);
    g.scale(rx,rz,rx);piece(b,g,c,m,x,y,z,PI/2);
  }
  function lathe(b,c,rows,m){
    const g=sheet(rows.length-1,32,(t,a)=>{
      const [y,rx,rz,x=0]=rows[Math.round(t*(rows.length-1))];
      return [x+rx*cos(a*TAU),y,rz*sin(a*TAU)];
    });
    piece(b,g,c,m);
  }
  const skin=0xffb784, cheek=0xff7378,hair=0x401d2a,hairHi=0x873842,ink=0x230f28,
    teal=0x009898,sea=0x004969,mint=0x69ffe6,boot=0x743033,sole=0x311c32,
    leather=0xb6542d,brass=0xffb431,lemon=0xffcc00,cream=0xfff3c9,pink=0xff73ae,
    peach=0xffceb6,pale=0xffe5ce,rose=0xe84490,candy=0xff98bf,blossom=0xffc1d7;
  const sides=[-1,1];
  // Convex corneas. Hand-painted highlights live in UV space on the moving
  // glass, so even a steep camera angle cannot separate them from the iris.
  // Hand-shaped profiles. The snout, bridge, cheekbones, jaw and temples share
  // one surface so inflating the cheeks carries the paint and freckles with it.
  const bell=x=>Math.exp(-x*x);
  function soft(a,b,x){const f=sat((x-a)/(b-a));return f*f*(3-2*f)}
  function portraitPoint(dragon,y,theta,puff=0){
    const [rx,ry,rz]=dragon?[39,35.42,41]:[28,27,28.7],h=sqrt(max(0,1-(y/ry)**2));
    const x=rx*cos(theta)*h,z=rz*sin(theta)*h;
    const a=abs(theta),side=theta>0?1:-1,front=soft(.14,.9,cos(theta));
    // Shallow sockets and softly raised orbital ridges keep the eyes inset.
    const orbital=bell((a-(dragon?.65:.602))/(dragon?.34:.265));
    const socket=orbital*(dragon?
      -3.2*bell((y-4.65)/9.2)+.81*bell((y-15.5)/4.7):
      -2.33*bell(y/6.5)+.83*bell((y-8.1)/3.6));
    if(dragon){
      const apple=bell((y+12.9)/13.7)*bell((a-.954)/.537);
      const jaw=soft(-8,-32,y);
      const muzzle=11.34*bell((y+10)/10.4)*bell(z/24.7);
      const lip=4.87*bell((abs(z)-8.9)/7.3)*bell((y+10.83)/5.73);
      const dent=bell((y+17.2)/3.75)*bell(z/11.8);
      const x1=x+front*(muzzle+lip+4.7*jaw-2.64*dent)+10.9*jaw+apple*(6.21+6.41*puff);
      return [x1+cos(theta)*socket,y,z+sin(theta)*socket+side*apple*(4.48+8.54*puff)];
    }
    const apple=bell((a-.85)/.46)*bell((y+7.75)/7.1);
    const nose=front*(bell(z/4.3)*4.57*bell((y+5.88)/2.74)+2.51*bell(y/5.8)*bell(z/2.7));
    const jaw=soft(-8,-25,y);
    const lips=front*bell(z/8.9)*(1.41*bell((y+10.27)/2.76)+1.65*bell((y+16.11)/2.21)-.97*bell((y+13.46)/2.6));
    return [x+cos(theta)*socket+nose+apple*1.88+8.36*jaw+lips,y,
      z*(1-.21*jaw)+side*apple*1.63+sin(theta)*socket];
  }
  function surfaceAt(dragon,y,z){
    const h=sqrt(max(.01,1-(y/(dragon?35.42:27))**2));
    let theta=Math.asin(min(.97,abs(z)/((dragon?41:28.7)*h)));
    for(let i=0;i<2;i++)theta+=(abs(z)-portraitPoint(dragon,y,theta)[2])/((dragon?41:28.7)*h);
    return portraitPoint(dragon,y,theta)[0];
  }
  function portrait(owner,dragon){
    const n=110,k=61,r=dragon?35.42:27;
    const original=[],delta=[],colors=[];
    const g=sheet(n,k,(i,j)=>{
      const a=(.5-i)*TAU,y=r*sin((j-.5)*PI);
      const p=portraitPoint(dragon,y,a),q=portraitPoint(dragon,y,a,1);
      const [x,,z]=p;
      original.push(...p);delta.push(q[0]-x,0,q[2]-z);
      const az=abs(a),tone=new T.Color(dragon?0xf753a3:0xffb894);
      const blush=bell((az-(dragon?.995:.90))/(dragon?.354:.34))*bell((y+(dragon?12.4:8.5))/(dragon?7.4:4.7));
      if(dragon){
        tone.lerp(new T.Color(0xffa1c5),soft(8,-7,y)*.8);
        tone.lerp(new T.Color(0xffe9d5),soft(2,-10,y+1.9*sin(az*6))*soft(1.69,.6,az)*.96);
        tone.lerp(new T.Color(0xffebd5),bell((y+10)/8)*bell(az/.32));
        tone.lerp(new T.Color(0xec498a),soft(15,30,y)*soft(.6,1.6,az)*.4);
        tone.lerp(new T.Color(0xffb7dc),soft(19,34,y)*.8);
      }else{
        tone.lerp(new T.Color(0xc36561),soft(4,15,y)*.6);
        tone.lerp(new T.Color(0xffdeb0),bell(az/.54)*.26);
        tone.lerp(new T.Color(0xe36b60),bell((y+6)/2.4)*bell(z/3)*.48);
      }
      tone.lerp(new T.Color(dragon?0xff3566:0xff564e),blush*(dragon?1:.88));
      tone.lerp(new T.Color(0x8b4352),bell((az-.63)/.35)*bell((y-(dragon?8:3))/8)*.29);
      tone.multiplyScalar(.72+.28*soft(-r,-.31*r,y));
      colors.push(...tone.toArray());
      return p;
    });
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const mesh=new T.Mesh(g,velvet);
    mesh.receiveShadow=mesh.castShadow=true;
    owner.add(mesh);
    const spots=[];
    for(const d of sides)for(let i=0;i<5;i++){
      const th=d*((dragon?.836:.782)+i*(dragon?.084:.077));
      const y=(dragon?-10.27:-7.44)-(i%2)*(dragon?1.76:1.38);
      const p=portraitPoint(dragon,y,th),q=portraitPoint(dragon,y,th,1);
      const group=bone(owner,...p);group.rotation.y=-th;
      const size=(dragon?.92:.49)*(i===2?1.36:.84);
      orb(group,dragon?0xfff1dd:0xc1523d,.27,0,0,size*.6,size,size*.88,dragon?light:cloth);
      spots.push({group,p,q});
    }
    let last=0;
    return inflation=>{
      if(inflation===last)return;
      last=inflation;
      for(const {group,p,q} of spots)group.position.set(p[0]+(q[0]-p[0])*inflation,p[1],p[2]+(q[2]-p[2])*inflation);
      const pos=g.attributes.position;
      for(let j=0;j<pos.array.length;j++)pos.array[j]=original[j]+delta[j]*inflation;
      pos.needsUpdate=true;g.computeVertexNormals();
    };
  }
  function cornea(dragon){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=320;
    const c=canvas.getContext("2d");
    const fill=(color,x,y,rx,ry)=>{
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();
    };
    const gradient=(...colors)=>{
      const g=c.createLinearGradient(0,57,0,261);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    };
    // A tapered upper lash, reflected sky, gold limbal ring and tiny stars.
    const outline=new Path2D("M36 136 C68 53 112 28 168 30 C247 31 283 98 282 181 C257 240 200 261 147 255 C90 250 52 191 36 136");
    c.fillStyle='#230d2b';c.fill(outline);
    c.fill(new Path2D("M104 58 Q41 69 8 49 Q24 89 59 92 Q28 109 2 94 Q23 127 62 132 Z"));
    c.save();c.clip(outline);
    c.beginPath();c.moveTo(49,144);c.bezierCurveTo(119,31,253,26,277,187);c.bezierCurveTo(230,269,113,285,49,144);c.fillStyle=gradient('#9980ad','#ffffff','#fffef8');c.fill();
    c.clip();
    fill(dragon?'#54226f':'#58302b',182,155,79,111);
    fill(dragon?gradient('#150c53','#6215cd','#f392ff'):gradient('#481234','#7f3020','#ffac22'),182,155,73,104);
    for(let i=0;i<34;i++){
      const a=i*TAU/34;
      c.beginPath();c.moveTo(184+64*cos(a),154+88*sin(a));c.lineTo(184+80*cos(a),154+103*sin(a));
      c.strokeStyle=i%2?'#ffdbff69':'#ff9df135';c.lineWidth=2;c.stroke();
    }
    fill(gradient('#1f102b','#210d26','#501237'),182,147,55,77);
    fill(gradient('#ba94ff60','#844eb51f','#b4376001'),167,87,94,53);
    fill('#fffef7',191,113,23,24);
    fill('#fffef4',134,156,9,9);
    c.fillStyle=dragon?'#ffe0ff':'#fff0a1';
    c.fill(new Path2D("M160 216 Q163 233 183 236 Q162 238 160 258 Q158 239 139 237 Q158 234 160 216"));
    fill('#fff8e3',207,223,5,5);
    fill('#fffdf4',234,190,3,4);
    c.restore();
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    return new T.MeshPhongMaterial({map,side:T.DoubleSide,alphaTest:.5,specular:0x1e1b32,shininess:46,emissive:0x9b96b8,emissiveMap:map,emissiveIntensity:.26});
  }
  function eyes(head,a,w,h,dragon){
    const material=cornea(dragon);
    const [rx,y]=dragon?[39,4.7]:[28,.35];
    return sides.map(sign=>{
      const uv=[];
      const surface=sheet(28,21,(u,f)=>{uv.push(u,f);return [u,f,0]});
      surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const eye=new T.Mesh(surface,material);head.add(eye);
      function stroke(color,shape){
        const g=sheet(24,4,(u,f)=>[u,f,0]);
        const mesh=new T.Mesh(g,new T.MeshPhongMaterial({color,side:T.DoubleSide,specular:0x1a1017,shininess:32}));
        mesh.frustumCulled=false;
        head.add(mesh);
        return (opacity,puff,joy)=>{
          mesh.visible=opacity>.001;
          if(!mesh.visible)return;
          const P=g.attributes.position;
          for(let i=0;i<P.count;i++){
            const u=Math.floor(i/5)/24,f=i%5/4;
            const [U,F,r]=shape(u*2-1,joy);
            const angle=sign*(a-U*w/rx),height=y+h*F+(f-.5)*r*h*opacity;
            const [xx,,zz]=portraitPoint(dragon,height,angle,puff);
            const width=.29+.48*sin(PI*f);
            P.setXYZ(i,xx+cos(angle)*width,height,zz+sin(angle)*width);
          }
          P.needsUpdate=true;g.computeVertexNormals();
        };
      }
      const lid=stroke(ink,u=>[u*1.12,.23-.41*u*u-.082*u,.235*(1-u*u)+.06]);
      const brow=stroke(dragon?0xa53056:hair,(u,joy)=>[u*.99,1.38+.16*joy+.19*(1-u*u)-.08*u,.26*(1-u*u)+.054]);
      let lastOpen=-1,lastPuff=-1;
      return (open,joy,puff=0)=>{
        eye.visible=open>.71;
        lid(eye.visible?0:1,puff,joy);brow(1,puff,joy);
        if(eye.visible&&(open!==lastOpen||lastPuff!==puff)){
          const P=surface.attributes.position;
          for(let i=0;i<P.count;i++){
            const u=(uv[2*i]-.5)*2.84,f=(uv[2*i+1]-.5)*2.84;
            const angle=sign*(a-u*w/rx),height=y+(f-.061*u)*h*open;
            const [xx,,zz]=portraitPoint(dragon,height,angle,puff);
            const dome=.34+h*(.012+.11*max(0,1-u*u-f*f));
            P.setXYZ(i,xx+cos(angle)*dome,height,zz+sin(angle)*dome);
          }
          P.needsUpdate=true;
          surface.computeVertexNormals();
          surface.computeBoundingSphere();
          lastOpen=open;lastPuff=puff;
        }
      };
    });
  }
  function smile(head,dragon){
    const layers=[];
    const throat=dragon?0x741531:0x82203d;
    function layer(color,width,shape,offset){
      const g=sheet(24,5,(u,f)=>[u,f,0]);
      const mesh=new T.Mesh(g,new T.MeshPhongMaterial({color,side:T.DoubleSide,specular:0x161016,emissive:color,emissiveIntensity:offset?.31:.13}));
      mesh.frustumCulled=false;
      head.add(mesh);layers.push({mesh,g,width,shape,offset});
    }
    layer(throat,1,(u,f,h)=>f,0);
    layer(0xffefd6,.86,(u,f,h)=>.05+f*(dragon?.061+.31*bell((u*u-.51)/.15):.18),.155);
    layer(0xf25a66,.71,(u,f,h)=>.57+.38*f+.33*u*u*(1-f),.29);
    return (w,h,visible=true)=>{
      for(const {mesh,g,width,shape,offset} of layers){
        mesh.visible=visible&&(offset===0||h>2.12);
        if(!mesh.visible)continue;
        const p=g.attributes.position;
        for(let i=0;i<p.count;i++){
          const u=(Math.floor(i/6)/12-1)*width,z=w*u,amount=shape(u,i%6/5,h);
          const edge=sqrt(max(0,1-u*u));
          const arc=(dragon?-15.52:-12.38)+u*u*(dragon?2.68:2.24);
          const y=arc+h*edge*(.135-amount)+.23*(1-amount);
          const x=surfaceAt(dragon,y,z);
          p.setXYZ(i,x+.31+offset,y,z);
        }
        p.needsUpdate=true;g.computeVertexNormals();
      }
    };
  }

  // Wren
  const wren=bone(scene),hips=bone(wren),chest=bone(hips),head=bone(chest,2.35,56.41,0);
  head.scale.set(.784,.811,.787);hips.scale.set(.93,1.061,.93);
  const hEyes=eyes(head,.608,7.21,7.38,false);
  portrait(head,false);
  orb(head,0xffdfae,32.45,-5.61,.42,.36,.35,.78);
  const hMouth=smile(head,false);
  for(const d of sides){
    orb(head,skin,-5,-5,d*27,5.6,7.3,3.8);
    orb(head,cheek,-4,-5,d*29.3,3.2,4.86,2.08);
    orb(head,brass,-3,-11,d*29.5,2.3,2.4,2.3,gold);
  }
  orb(head,hair,-7,8.1,0,28.65,25.95,31.32,satin);
  orb(head,hair,-13,.5,0,21,24,27,satin);
  orb(head,hair,-.1,18.8,0,24.8,15.53,26.55,satin);
  const fringe=[
    [[-9,26,6,.2],[3,27,10,9],[18,22,9,9.2],[26,15,4,5],[29,8,3,0]],
    [[2,30,5,.2],[17,26,-4,7.9],[23,17,-14,6.1],[18,7,-23,.001]],
    [[-12,30,8,.1],[4,23,20,9.8],[14,16,22,6.5],[19,10,21,.03]],
    [[-10,30,11,.1],[1,19,26,7.35],[5,7,28,4.3],[3,-3,28,2.8],[8,-10,27,.01]],
    [[-4,27,20,.1],[-11,17,26,6.6],[-16,0,24,6],[-14,-13,22,3.4],[-7,-19,19,.01]],
    [[-14,24,17,.1],[-25,10,18,6.3],[-26,-3,16,5.2],[-30,-10,9,4.8],[-35,-9,8,.01]]
  ];
  fringe.forEach((P,i)=>curl(head,i%2?hair:0x512030,P,satin,1,[0,0,1],24,12));
  curl(head,hairHi,[[-3,31,17,.08],[6,30,19,1.7],[13,25,17,.8],[15,23,16,.03]],satin);
  curl(head,hairHi,[[-25,21,18,.01],[-19,24,22,1.4],[-12,25,22,.02]],satin);
  curl(head,0x622332,[[0,27,0,2.7],[4,35,-5,1.7],[13,39,-8,1.21],[18,37,-9,.01]],satin);
  // Hair clasp and star pin
  orb(head,sea,-26,23,0,10.4,10.8,10.5,gold);
  orb(head,teal,-25,24,0,10.1,10.2,11.7,satin);
  for(let j=0;j<5;j++){
    const a=j*TAU/5;
    orb(head,lemon,-7+cos(a)*3.2,11+sin(a)*3.2,31.7,3.14,2.13,1.87,gold,a);
  }
  orb(head,0xfff0a3,-7,11,33.6,2,2,1.73,light);
  const pony=bone(head,-30,25,0),tip=bone(pony,-30,-10,0);
  curl(pony,hair,[[-.6,-1,0,6],[-12,3,0,11.1],[-24,-1,0,11.9],[-30,-10,0,9.52],[-33,-15,0,4]],satin,1,[0,0,1],24,14);
  curl(pony,0x522031,[[0,4,0,1],[-14,12,4,5],[-23,9,5,4.7],[-36,-4,0,.02]],satin);
  curl(pony,hairHi,[[-.5,1,7,.1],[-9,6,10,.84],[-19,3,11.25,1.44],[-31,-8,9,.02]]);
  curl(pony,hair,[[-1,4,-2,1],[-14,15,3,2.74],[-25,16,5,1.46],[-34,12,5,.51],[-39,14,6,0]]);
  orb(pony,hair,-30,-10,0,9.3,9.3,9.35,satin);
  curl(tip,hair,[[1,3,0,8.8],[-1,-4,0,10.4],[-9,-17,0,9.3],[-21,-22,0,6.2],[-33,-21,1,3],[-39,-15,1,.08]],satin,1.06,[0,0,1],27,12);
  curl(tip,0x552031,[[2,3,5,2],[-4,-11,7,4.75],[-17,-18,7,4.3],[-27,-16,5,2.8],[-36,-19,6,.1]],satin);
  curl(tip,hairHi,[[2,6,8,.04],[-1,-3,10.1,1.3],[-6,-11,11.32,1.12],[-12,-15,12,.04]],satin);
  curl(tip,hair,[[3,-6,-2,4.83],[-2,-19,-4,6.41],[-10,-29,-5,4],[-9,-34,-4,2.13],[-5,-36,-3,.1]]);
  // Fine twisted locks and flyaways, individually swept along their own arcs.
  const chestnut=0x652637,honey=0xb55637;
  const loose=[
    [[-26,23,4,1],[-9,31,12,3],[5,33,16,4.6],[15,29,20,3.1],[25,19,18,1.2],[28,14,12,.04]],
    [[-4,26,9,1],[11,34,9,4],[24,29,10,3.8],[28,20,11,1.41],[32,18,9,.04]],
    [[-3,27,13,.1],[7,38,7,1.85],[19,42,7,1.6],[24,39,9,.75],[27,34,8,.06]],
    [[6,32,15,2],[-7,39,20,1.56],[-15,38,18,.99],[-23,34,12,.04]],
    [[-24,17,14,2],[-7,22,25,6.84],[6,23,27,4.3],[14,18,25,1.23],[19,18,22,.03]],
    [[-26,18,11,1.9],[-18,6,24,5.31],[0,11,31,3.83],[8,23,25,1.87],[16,24,18,.1]],
    [[-1,13,27,2.51],[4,5,31,2.27],[4,-2,32,1.08],[8,-7,29,.83],[11,-6,27,.02]],
    [[-29,13,15,2],[-25,0,24,3.44],[-15,-14,23,2.31],[-6,-15,21,1.4],[-1,-14,17,.01]],
    [[-25,2,23,3],[-26,-10,21,2.3],[-21,-20,18,1.31],[-24,-22,16,.67],[-28,-21,14,.01]]
  ];
  function lock(parent,path,index){
    const c=index%2?chestnut:0x4d1c2f;
    curl(parent,c,path,satin,.74,[0,0,1],18,9);
    if(index%3===1||index>6)return;
    curl(parent,index%2?0x9f4742:honey,path.map(([x,y,z,r],i)=>{
      const f=sin(PI*i/(path.length-1));
      return [x,y+r*.46,z+r*.637,max(.02,r*.127*f)];
    }),satin,.64,[0,0,1],16,6);
  }
  loose.forEach((P,i)=>lock(head,P,i));
  pony.scale.setScalar(1.39);
  const cascade=[
    [[0,2,3,3],[-10,11,5,4.67],[-21,12,8,3.38],[-32,6,4,2.67],[-39,8,0,1.03],[-41,14,-2,.07]],
    [[-2,3,3,.23],[-12,16,1,1.5],[-26,19,2,1.1],[-32,15,4,.8],[-35,12,7,.01]],
    [[-1,1,4,2.42],[-9,5,11,3.1],[-18,4,11,3.7],[-24,-7,10,2.21],[-30,-11,9,.03]],
    [[-2,-3,0,1.6],[-12,-11,5,5.32],[-21,-13,8,5.45],[-32,-10,8,1.86],[-39,-6,6,.03]],
    [[-11,-1,-4,4],[-15,-11,3,5],[-24,-20,5,3.5],[-29,-23,3,1.67],[-32,-21,0,.03]]
  ];
  cascade.forEach((P,i)=>lock(pony,P,i));
  const ringlets=[
    [[-1,4,2,5],[-11,-5,4,7],[-23,-8,6,5.11],[-32,-4,7,1.87],[-46,-7,4,1.04],[-49,-14,1,.06]],
    [[0,1,5,3],[-9,-8,9,4],[-22,-11,11,2.64],[-33,-9,9,2.2],[-37,-12,6,1.15],[-35,-16,5,.06]],
    [[3,-6,0,3],[-3,-21,5,6.1],[-13,-27,7,4.55],[-20,-31,4,1.44],[-18,-37,1,.7],[-13,-38,0,.01]],
    [[1,-3,3,5],[-3,-13,10,4],[-15,-18,8,5],[-24,-21,8,4.31],[-31,-28,4,2.14],[-30,-33,3,.76],[-25,-34,1,.04]],
    [[-7,-16,4,2],[-17,-24,7,3],[-30,-21,7,2.38],[-41,-19,5,1.86],[-47,-23,3,.19],[-45,-28,0,.04]],
    [[6,4,7,3],[6,-10,11,3.41],[1,-19,9,2.36],[-6,-25,7,1.67],[-5,-30,8,.74],[0,-29,9,.02]]
  ];
  ringlets.forEach((P,i)=>lock(tip,P,i));
  for(let d of sides){
    leaf(head,[-27,23,d*4],[-40,4,d*19],[-1,0,d],6.4,3.71,sea,mint,d*1.1);
    leaf(head,[-26,23,d*7],[-31,-3,d*16],[-1,0,d],5.2,3.54,sea,teal,d*1.3);
  }
  // Tunic, collar, belt and little satchel.
  orb(chest,skin,0,37,0,7,9,7);
  lathe(chest,teal,[[2,10,12],[10,10,12],[21,12,15],[29,11.6,15],[33,8,11],[36,4,4]]);
  lathe(hips,sea,[[-10,1,2],[-11,19.6,21,-3],[-5,17,19,-1],[4,11.5,14.4],[10,10.8,13]]);
  lathe(hips,teal,[[-7.6,19.36,20.88,-2.2],[-1,16.3,18.8,-1],[6,12.5,15],[10,10.8,13]]);
  lathe(hips,cream,[[-9.7,19.91,21.12,-2.6],[-7.2,19.56,21.06,-2.3]]);
  for(let i=-5;i<=5;i++){
    const a=i*.55;
    orb(hips,brass,-1.74+18.7*cos(a),-5.16,20.57*sin(a),1.34,1.72,.79,gold,0,-a);
  }
  lathe(chest,boot,[[5,13.33,15.8],[6,13.63,16.1],[11.6,11.7,14.4],[12.3,11.12,14.0]]);
  orb(chest,brass,12.3,8.66,0,2.16,4.52,5,gold);
  orb(chest,sea,13.7,8.8,0,1.47,2.7,3.34,glass);
  orb(chest,mint,14.8,9.3,0,.63,1.13,1.56,light);
  orb(chest,boot,-5,4,15.2,8.47,9.44,4.53,cloth,.22);
  orb(chest,leather,-5,6,16,8.49,6.7,4.82,cloth,.23);
  orb(chest,brass,-4,2,20.55,1.79,1.79,.91,gold);
  // The woven collar rolls in overlapping folds around the shoulders.
  const cowl=sheet(23,42,(u,f)=>{
    const a=f*TAU;
    const fold=sin(u*PI*4.6+.85*cos(a+.46));
    const r=15.45+.99*fold-3.21*pow(u,4)-1.88*pow(1-u,4);
    return [r*cos(a),28+11.22*u-2.19*cos(a)+.92*sin(a*2)+.7*fold,(r+1.94)*sin(a)];
  });
  piece(chest,cowl,(x,y,z,i)=>new T.Color(lemon).lerp(new T.Color(0xed7200),
    .34+.27*cos(PI*Math.floor(i/43)*4.6/23+.68)),satin);
  orb(chest,brass,-13,34,6,7.53,6.49,7.83,gold);
  // Two hemmed streamers bend along independent travelling folds. Golden
  // embroidery follows the cloth in UV space, including around the split tip.
  const scarf=bone(chest,-15,33,4);
  function streamer(short){
    const uvs=[];
    const g=sheet(34,14,(u,f)=>{uvs.push(u,f);return [u,f,0]});
    const tex=document.createElement('canvas');tex.width=768;tex.height=128;
    const c=tex.getContext('2d'),color=c.createLinearGradient(0,0,0,128);
    color.addColorStop(0,'#ca5c03');color.addColorStop(.12,'#ffae08');
    color.addColorStop(.45,'#ffcd03');color.addColorStop(.82,'#ffe548');color.addColorStop(1,'#ff8f08');
    c.fillStyle=color;c.fillRect(0,0,768,128);
    c.fillStyle='#fff598';c.fillRect(0,8,768,4);c.fillRect(0,119,768,4);
    c.fillRect(698,0,6,128);c.fillRect(711,0,3,128);
    c.strokeStyle='#fff7b7';c.lineWidth=2.4;c.beginPath();
    for(let x=74;x<680;x++)c.lineTo(x,34+12*sin(x/35));
    c.stroke();
    for(let j=0;j<25;j++){
      const x=108+j*23,d=j%2?1:-1;
      c.beginPath();c.ellipse(x,36+12*sin(x/35)+d*8,13,4.77,d*.56,0,TAU);c.fill();
    }
    const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;
    const silkRibbon=new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0x423323,shininess:19,
      emissive:0x984300,emissiveMap:map,emissiveIntensity:short?.28:.56});
    g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    const fabric=new T.Mesh(g,silkRibbon);fabric.frustumCulled=false;
    fabric.receiveShadow=fabric.castShadow=true;scarf.add(fabric);
    return (t,speed,lift)=>{
      const p=g.attributes.position;
      for(let i=0;i<=34;i++)for(let j=0;j<=14;j++){
        const u=i/34,h=j/14-.5,phase=u*8.34-t*7.72+(short?1.93:.16);
        p.setXYZ(i*15+j,
          -u*(short?64:78)*(1+.53*speed)+(1-abs(h)*2)*8*pow(u,9)+u*h*5*sin(phase),
          u*(-39+38*speed-lift*15-(short?9:0))+sin(phase)*u*12+7*sin(u*4.38)+h*(short?11:14+5*u),
          1+u*(short?-8:12)+sin(phase*.88+h)*u*7+cos(h*5+phase)*3.4);
      }
      p.needsUpdate=true;g.computeVertexNormals();
    };
  }
  const ribbons=[streamer(false),streamer(true)];
  // One deforming sleeve of skin across each joint. Outside loops slide over the
  // elbow or kneecap while the inside compresses toward the bend.
  function limb(parent,leg){
    const upper=leg?28:21,steps=23,rings=18;
    const palette=[];
    const g=sheet(steps,rings,(u,f)=>{
      const distance=leg?(u*43-23):(u*31-15);
      const bend=bell(distance/5.8);
      const shade=.8+.19*sin(u*PI)+.09*cos(f*TAU);
      palette.push(...new T.Color(skin).lerp(new T.Color(0xea7e66),.27*bend).multiplyScalar(shade).toArray());
      return [u,f,0];
    });
    g.setAttribute('color',new T.Float32BufferAttribute(palette,3));
    const mesh=new T.Mesh(g,velvet);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
    parent.add(mesh);
    return bend=>{
      const P=g.attributes.position;
      for(let i=0;i<=steps;i++){
        const u=i/steps,s=leg?43*u-23:31*u-15;
        const fillet=leg?7.22:5.72;
        const w=soft(-fillet,fillet,s);
        const angle=w*bend;
        const b=max(0,s+fillet),offset=s>fillet?s:b*b/(4*fillet);
        const baseX=offset*sin(bend),baseY=-upper-s+offset*(1-cos(bend));
        const bridge=bell(s/fillet);
        const radius=leg?
          5.31+1.66*bell((s+16)/8.55)+.91*bell((s-10.6)/5.5)-.58*bell((s-5)/4):
          4.1+.39*bell((s+11)/7)+.53*bell((s-6)/4)-.46*bell((s-15)/5);
        for(let k=0;k<=rings;k++){
          const a=k*TAU/rings, f=cos(a),t=sin(a);
          const outside=f*(leg?1:-1);
          const extension=1+bridge*(.13+outside*.11)*bend*bend*.64;
          const x=f*radius*extension;
          P.setXYZ(i*(rings+1)+k,baseX+x*cos(angle),baseY+x*sin(angle),radius*t*(.98+bridge*.08));
        }
      }
      P.needsUpdate=true;g.computeVertexNormals();
    };
  }
  // Continuous free-form sections, interpolated from front to back.
  function form(b,rows,color,material=cloth,around=24){
    const profile=new T.CatmullRomCurve3(rows.map(([x,y,z])=>v(x,y,z)),false,'catmullrom',.44);
    const size=new T.CatmullRomCurve3(rows.map(([, , ,ry,rz],i)=>v(ry,rz,i)),false,'catmullrom',.48);
    const g=sheet(rows.length*3,around,(u,f)=>{
      const mid=profile.getPoint(u),width=size.getPoint(u);
      return [mid.x,mid.y+width.x*cos(TAU*f),mid.z+width.y*sin(TAU*f)];
    });
    piece(b,g,color,material);
  }
  const legs=[],arms=[];
  for(const d of sides){
    const thigh=bone(hips,0,0,d*8.24),shin=bone(thigh,0,-28,0),shoe=bone(shin,0,-28,0);
    legs.push({d,thigh,shin,shoe,skinLeg:limb(thigh,true)});
    shoe.scale.set(.92,1,.9);
    orb(thigh,sole,0,-6.6,0,7.97,11.65,7.89);
    lathe(shin,boot,[[-28,6.73,6.3],[-23,6.34,6],[-16,6.78,6.66],[-12,7.05,6.94],[-7,7.54,7.3]]);
    lathe(shin,leather,[[-13,8.3,8.1],[-11.7,8.88,8.83],[-6.8,8.3,8.2],[-6.46,4.1,4.1]]);
    ring(shin,brass,0,-7.39,0,8.13,8.25,.83,gold);
    // Curved heel, gently creased vamp, toe and tongue on one leather upper.
    form(shoe,[[-7.5,-1,0,.1,.1],[-6.1,-.2,0,5.31,4.4],[-3.58,.4,0,7.44,6.68],
      [1,.56,0,7.48,7.54],[5,.11,0,6.58,7.79],[8,-.95,0,5.6,7.61],
      [11.21,-1.57,0,5.1,7.72],[15.32,-1.39,0,5.31,7.61],
      [18.66,-1.6,0,4.76,5.69],[20.21,-2,0,2.22,2.84],[20.68,-2,0,0,0]],
      (x,y,z)=>new T.Color(0x692a28).lerp(new T.Color(0xb75028),soft(6,18,x)*.69+.19*soft(-4,2,y)),satin);
    tube(shoe,0xd88440,.36,[[11.43,-4.62,-6.4],[11.69,-1,-7.69],[11.2,3.42,-3.24],
      [10.66,3.91,-.3],[11.14,3.33,3.89],[12.42,-.12,7.69],[12.85,-4.74,6.16]]);
    orb(shoe,sole,6,-6.12,0,14.66,2.74,8.24);
    ring(shoe,leather,.14,3,0,7.86,7.23,1.61);
    orb(shoe,brass,1,3,d*8.1,2.78,2.36,1.4,gold);
    const upper=bone(chest,0,27,d*15.31),lower=bone(upper,0,-21,0),hand=bone(lower,0,-18.61,0);
    arms.push({d,upper,lower,hand,skinArm:limb(upper,false)});
    // Gather the cap sleeve into the cuff, letting the outer folds billow.
    const sleeve=sheet(14,28,(u,f)=>{
      const a=TAU*f,y=5.44-u*15.57;
      const gather=.86*sin(7*a+u*.5)*u*u+.24*cos(4*a-u*.89);
      const r=4.02+3.92*pow(max(0,sin(PI*u)),.57)+1.02*u+gather;
      return [r*cos(a),y+.35*cos(7*a)*u,d*(r*sin(a)-2.4*(1-u)**2)];
    });
    piece(upper,sleeve,(x,y,z)=>new T.Color(teal).multiplyScalar(.86+.14*soft(-8,1,y)));
    ring(upper,sea,0,-9.66,0,5.52,5.74,1.39);
    ring(upper,cream,0,-10.87,0,5.16,5.3,.88);
    lathe(lower,boot,[[-18.62,4.76,4.89],[-15,5.18,5.29],[-9.41,5.8,5.92],[-8,5.4,5.57]]);
    ring(lower,brass,0,-8.87,0,5.57,5.46,.98,gold);
    // Tapered palm and arched knuckles. A common hinge opens the fingers in
    // flight and closes the grip for the run.
    const palm=sheet(16,18,(u,f)=>{
      const cut=.4+sin(PI*pow(u,1.24))*.6;
      return [cos(f*TAU)*4.49*cut,-u*10.15+1.5,d*(.45*sin(PI*u)+sin(f*TAU)*3.18*cut)];
    });
    piece(hand,palm,skin,velvet);
    const knuckles=bone(hand,0,-6.21,0);
    arms[arms.length-1].knuckles=knuckles;
    for(let j=0;j<4;j++){
      const a=j-1.5,x=a*2.14,len=6.29-j*.21-a*a*.43;
      curl(knuckles,skin,[[x*.73,.98,0,.81],[x,.01,.31*d,1.26],[x*1.19,-len*.52,-.21*d,1.11],
        [x*1.26,-len*.91,-d,1],[x*1.26,-len,-d*1.61,.18]],velvet,1.25,[0,0,1],10,7);
    }
    curl(hand,skin,[[1,-1,0,1],[3.56,-2.8,d*.37,2.08],[5.79,-4.12,-d*.42,1.51],[6.35,-5.4,-d*1.49,1.24],[6.24,-5.76,-d*2.1,.02]],velvet);
  }

  // Cross-body strap, satchel flap, brass stitches and scalloped gold embroidery.
  curl(chest,boot,[[6,34,-11,2.43],[11,28,-8,2.68],[12.8,24,-1,2.69],
    [11.9,19,7,2.69],[7.8,13,12,2.65],[2,10,15.1,2.5],[-5,6,16,2.47]],cloth,.46,[1,0,0]);
  tube(chest,brass,.41,[[8,32,-10],[13,24,-1],[12,18,7],[8,13,12.87],[2,10,16.04]],gold);
  curl(chest,0x592135,[[-14,5,16,.13],[-10,2,19,2.41],[-4,.1,20,2.6],[1,3,20,2.2],[4,6,16,.12]],cloth,1);
  tube(chest,brass,.31,[[-13,5.13,17],[-10,2,21.5],[-4,.4,22.4],[.5,3.4,22.23],[3,6,18.42]],gold);
  orb(chest,brass,-4,1.53,22.4,1.97,1.93,1.02,gold);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    const embroidery=[];
    for(let j=-2;j<=2;j++){
      const angle=a+j*.126,r=19.16-.71*(2-abs(j));
      embroidery.push([-1.06+r*cos(angle),-6.77+(2-abs(j))*1.4,(r+2.11)*sin(angle)]);
    }
    tube(hips,brass,.56,embroidery,gold);
    for(const sign of sides){
      const b=a+sign*.11;
      orb(hips,0xffc554,-1.02+17.45*cos(b),-2.67,19.92*sin(b),.72,1.79,.72,gold,.44*sign,-b);
    }
  }
  for(const {d,upper,lower} of arms){
    ring(upper,brass,0,-8.61,0,6.36,6.54,.59,gold);
    for(let i=-2;i<=2;i++){
      const a=i*.53;
      orb(upper,brass,sin(a)*6.91,-6.42,d*cos(a)*7.14,.74,1.66,.71,gold,i*.36);
    }
    ring(lower,brass,0,-14.3,0,5.04,5.39,.57,gold);
    orb(lower,leather,.5,-11.74,d*5.66,1.31,3.95,.9,cloth,.4);
  }
  for(const {d,shoe,shin} of legs){
    lathe(shoe,0x512032,[[-8.54,13.42,7.41,5.6],[-8.17,14.27,8.67,5.6],[-5.54,14.16,8.58,5.6]]);
    ring(shoe,0xe18646,5.6,-5.88,0,14.15,8.42,.75);
    ring(shin,0x5d2334,0,-16.11,0,6.62,6.61,1.12);
    ring(shin,brass,0,-12.1,0,8.53,8.38,.53,gold);
    orb(shin,0x853824,2,-12,d*8.1,2.74,5.77,1.43);
    orb(shin,brass,2,-11,d*9.23,2.31,2.55,.71,gold);
    for(let i=0;i<3;i++)tube(shoe,0xd47842,.62,[[6.3+i*2,1.1,-6],[7+i*2,5.4-i*.46,-1],[7.6+i*2,1.9,6.63]]);
  }
  // Pip. The belly expands independently of the face and wing pivots.
  const pip=bone(scene),body=bone(pip),face=bone(pip,18,42);
  // Tapered leaf scales with a raised keel and an upturned outer edge.
  function leaf(b,start,end,axis,width,height,root,tint,bend=0,m=satin){
    const p=v(...start),direction=v(...end).sub(p),out=v(...axis).normalize();
    const across=v().crossVectors(direction,out).normalize();
    const from=new T.Color(root),to=new T.Color(tint);
    const g=sheet(7,6,(t,f)=>{
      const u=2*f-1,curve=pow(max(0,sin(t*PI)),.52)*(1.16-.51*t);
      const ridge=(1-u*u)*height*curve*(1.18-.36*abs(u));
      return p.clone().addScaledVector(direction,t)
        .addScaledVector(across,u*width*curve+bend*sin(t*PI))
        .addScaledVector(out,ridge+.23*height*t).toArray();
    });
    piece(b,g,(x,y,z,i)=>{
      const u=i%7/6,t=Math.floor(i/7)/7;
      return from.clone().lerp(to,sat(t*.91+u*.22)).multiplyScalar(.84+.28*sin(PI*u)+.22*t);
    },m);
  }
  function shell(theta,lat,offset=0){
    return [(43.4+offset)*cos(theta)*cos(lat),(42.7+offset)*sin(lat),(41+offset)*sin(theta)*cos(lat)];
  }
  orb(body,0xdf3f89,0,0,0,43.4,42.7,41,satin);
  // Interlocking scales taper from the rosy shoulders into the pearl bib.
  for(let row=0;row<8;row++){
    const latitude=.86-row*.273;
    const count=Math.round(16*cos(latitude-.12));
    for(let j=-count;j<count;j++){
      const a=(j+.5*(row%2))*PI/count;
      const frail=abs(a)<.93+.11*sin(latitude*4);
      const twist=frail?.05*sin(a*2):.135*Math.sign(a);
      const rise=frail?.36:.88;
      const shade=sin(row*4+j*18.36);
      const base=frail?0xffc4b7:shade>.2?0xe74a91:0xee488a;
      const color=frail?0xffefd9:shade>.36?0xffb4d4:0xff93bc;
      leaf(body,shell(a-twist*.23,latitude,-1.9),
           shell(a+twist,latitude-.43-shade*.036,rise+1),shell(a,latitude-.2),6.68,4.44+shade*.64,base,color,.63*shade);
    }
  }
  for(const d of sides){
    // Longer, feather-shaped scales break the silhouette of the rump.
    for(let j=0;j<5;j++){
      const th=d*(1.86+.262*j);
      for(let i=0;i<3;i++){
        const lat=.43-i*.245-.07*(j%2);
        const tip=shell(th+d*.28,lat-.48,6.7+2.9*sin(i*3+j));
        tip[1]-=3.1;
        leaf(body,shell(th,lat,-1.3),tip,shell(th,lat-.14),7.7,5.69,0xec428d,i%2?0xffb3d1:0xff7fcc,d*2.3);
      }
    }
  }
  face.scale.set(.954,.952,.95);
  const inflate=portrait(face,true);
  const dEyes=eyes(face,.644,11.68,11.06,true);
  const pSmile=smile(face,true);
  const snout=bone(face,0,0,0);
  const lips=bone(face,49.76,-12.97,0);
  piece(lips,new T.TorusGeometry(3.08,1.78,11,22),0xfc6091,satin,0,0,0,0,PI/2);
  orb(lips,0xa72460,.19,0,0,.67,2.31,2.31);
  const feet=[],paws=[],ears=[],wings=[];
  for(const d of sides){
    orb(snout,0x9b3a67,48.47,-5.5,d*5.31,1.13,1.19,1.52,cloth,.69,-d*.27);
    // Fluted spiral horns, little ears and cheek plumes.
    const horn=bone(face,-17,23,d*26);
    horn.rotation.y=d*.18;
    const arc=[];
    for(let i=0;i<=17;i++){
      const a=.1+i*.4,rr=17.82-i*.851;
      arc.push([cos(a)*rr-7,sin(a)*rr-1,d*(i*1.23),max(.05,10.46-pow(i/17,1.51)*10.42)]);
    }
    curl(horn,0xffbb76,arc,gold,1,[0,0,1],55,12);
    for(let i=1;i<=14;i++){
      const pt=arc[i],delta=v(...arc[i+1]).sub(v(...arc[i-1])).normalize();
      const groove=new T.TorusGeometry(pt[3]*.963,.88-i*.031,6,15);
      groove.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,0,1),delta));
      piece(horn,groove,0xffe9a9,gold,...pt.slice(0,3));
    }
    const ear=bone(face,-14,4,d*31);
    ears.push({ear,d});
    curl(ear,pink,[[1,2,0,4],[-9,1,d*6,7.44],[-20,1,d*11,6.06],[-31,9,d*18,.1]],satin,.58);
    curl(ear,peach,[[-4,2,d*3,1.21],[-11,1,d*8.7,3.96],[-21,2,d*13.33,3.12],[-29,7,d*17,.01]],cloth,.61);
    for(let i=0;i<3;i++){
      const o=bone(ear,-4,-3-i*5.5,d*(.3-i*.76));o.rotation.z=.18*i;
      curl(o,i%2?blossom:candy,[[2,0,0,2.5],[-9,-5,d*4,6.02],[-17,-7,d*6.07,4.27],[-25,-5,d*8,.01]],satin,.76);
    }
    for(let i=0;i<3;i++){
      const a=.53+i*.27;
      orb(face,i%2?blossom:candy,cos(a)*24.5,24.6+3.13*sin(a),d*(33*sin(a)-4),3.06,1.96,2.58,satin,-.52,-d*a);
    }
    const foot=bone(pip,11,-20,d*25);
    feet.push({foot,d});
    form(foot,[[-13,-3,0,0,0],[-10,-3,0,10,9],[-5,-2,0,14.34,13],
      [2,-4,0,15.06,13.41],[8,-6,d*1.4,14.39,12.42],[13,-5.73,d*1.92,16.76,12.88],
      [17,-4.8,d*2,16.12,12.09],[21,-4.86,d*2,14,10.19],[24,-5.4,d*2,9.8,8.28],
      [25.5,-6,d*2,5.88,4.29],[25.89,-6,d*2,0,0]],
      (x,y,z)=>new T.Color(pink).lerp(new T.Color(blossom),soft(2,21,x)),satin);
    foot.scale.set(1.11,.95,.95);
    for(let i=-1;i<=1;i++){
      orb(foot,rose,25.16-abs(i)*1.42,1-abs(i)*1.6,d*(2+i*5.37),1.83,3.53,2.35,satin,-.18);
    }
    // The tiny heart pad conforms to the sole.
    const heart=sheet(7,36,(u,f)=>{
      const a=f*TAU;
      const z=6.31*sin(a)**3*u;
      const y=.411*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*u;
      return [26.92-.043*z*z-.044*(y-2.5)**2,-8.61+y,d*2+z];
    });
    piece(foot,heart,0xec387a,satin);
    const arm=bone(pip,9,18,d*31);
    paws.push({arm,d});
    form(arm,[[-6,1,0,0,0],[-3,0,0,7.8,8.1],[1,-1,0,10.09,10.67],[7,-5,d*2,10.27,10.21],
      [11,-6.84,d*2.41,9.57,9.94],[17,-6.47,d*1.46,8.42,8.56],[22,-4.51,-d*1.88,8.34,8.9],
      [26,-3.69,-d*3.47,9.42,9.52],[30,-4.63,-d*4.33,8.31,9.18],
      [32.89,-5.56,-d*4.4,5.36,7.43],[34.52,-6,-d*4.4,.03,.03]],
      (x,y,z)=>new T.Color(pink).lerp(new T.Color(0xffabca),soft(4,33,x)*.84),satin);
    arm.scale.set(1.13,.94,.97);
    for(let i=-1;i<=1;i++){
      orb(arm,candy,30-i*i,-6.32,-d*4.33+5*i,5.4,5.7,4.15,satin);
      orb(arm,pale,34-i*i,-8.38,-d*4.33+5*i,2.55,3.1,1.92,satin,-.47);
    }
    // Temple fans and swept cheek frills.
    for(let i=0;i<6;i++){
      const x=i*4.26-8,y=13.6+i*.5+1.32*sin(i*2);
      leaf(face,[x,y,d*(33-i*.98)],[x-14+2.34*cos(i*2),y+6.2+i*1.4,d*(38.3-i*.86)],
        [0,.26,d],3.28,2.85,0xe5438b,i%2?0xffc6de:0xff97d3,d*1.7);
    }
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const x=12.5-i*6.25-j*2.89,y=-2-j*7.26+i*1.15,z=38.81-abs(i-2)*1.18-j*j*1.19;
      leaf(face,[x,y,d*(z-1.21)],[x-16-j*.83,y-11.2-i*.53,d*(z+6.83-i*.47)],
        [0,-.32,d],7.2-j*.49,4.9,0xe76499,(j+i)%3?0xffb3d0:0xffe6d0,d*2.32);
    }
    for(let i=0;i<5;i++){
      const x=-6.9-i*3.26,y=2.5-i*4.2;
      leaf(ear,[x+5,y,0],[x-18+i*2,y+5.9-i*2.22,d*(8-i)],
           [-.21,.25,d],5.7-i*.24,2.68,i%2?0xf34b9e:0xfc70a7,0xffccc8,d*.88);
    }
    for(let j=0;j<3;j++){
      leaf(arm,[18-j*6,-1,d*4],[8-j*7,3+j*1.2,d*(10-j)],[-.2,.5,d],4.45,2.63,0xec5796,0xffb7dc,d*.86);
      leaf(foot,[10-j*5,-6,d*11.5],[2-j*6,-12.5-j,d*14],[0,.18,d],4.2,2.81,0xf569a2,0xffc8d8,d*.74);
    }
    for(let i=0;i<3;i++){
      const x=15-i*5.4;
      leaf(face,[x,25-i*1.1,d*(4+i*5.4)],[x-9.16,32+i*3.25,d*(8.9+i*6.1)],
        [0,1,.25*d],5.76,4.56,0xf94789,0xffc7e2,d*.71);
    }
  }
  for(let i=-1;i<=1;i++){
    const plume=bone(face,10-i*i*5,28,i*9.3);
    plume.rotation.z=i*i*.18;
    curl(plume,i?candy:blossom,[[0,-1,0,4],[-4,6,0,6.49],[-13,9,i*2.25,5.41],[-19,15,i*5,.1]],satin);
  }
  const tail=bone(pip,-25,-1,0),spool=bone(tail,-37,-26,0);
  curl(tail,pink,[[11,5,0,14],[-4,-5,0,14],[-21,-14,-3,12],[-38,-27,-2,10.91]],satin,1,[0,0,1],22,13);
  orb(spool,pink,-.52,.84,-2,11.33,11.05,11.07,satin);
  const coil=[[-1,3,-2,10.9],[.5,0,-2,11],[-6,-13,-1,10.19],[-6,-26,2,8.84],[1,-37,5,8.53],[15,-40,7,7.11],[27,-34,8,6.56],[29,-22,9,5.78],[23,-14,10,4.58],[14,-15,11,3.87],[11,-22,12,3.08],[16,-25,13,2.37],[20,-22,15,.1]];
  curl(spool,(x,y,z,i)=>new T.Color(pink).lerp(new T.Color(0xffcfb4),sat((i/14-4)/26)),coil,satin,1,[0,0,1],36,13);
  for(let j=0;j<3;j++){
    const petal=bone(spool,-5.4-j*2.44,7.2-j*6.32,5.8);
    petal.rotation.z=.37*j;
    curl(petal,j===1?blossom:candy,[[0,0,0,1],[-5,-3,1,3.22],[-11,-4.33,2,2.55],[-14,-5,2.32,.08]],satin,.89);
  }
  for(let i=0;i<4;i++){
    const fin=bone(tail,-6-i*8,5-i*5.49,-1.7);
    curl(fin,i%2?candy:blossom,[[1,-4,0,2.5],[-3,1,0,4.2],[-9,3,0,3],[-13,7,0,.13]],satin,1.26);
  }
  // Scale rows continue down the planted portion of the tail and around its curl.
  for(let i=0;i<5;i++)for(const d of sides){
    const x=-4-i*6.62,y=-2-i*4.53;
    leaf(tail,[x+5,y,d*8.03],[x-11,y-3.32,d*(12.73-.3*i)],[-.43,.25,d],5.96,3.86,0xdc367c,i%2?0xff98c8:0xffbfdc,d*.9);
  }
  for(let i=1;i<10;i++)for(const d of sides){
    const [x,y,z,r]=coil[i],[xp,yp,zp]=coil[i-1],[xn,yn,zn]=coil[i+1];
    const u=v(yn-yp,xp-xn,0).normalize(),r2=r*.98;
    const tip=v(xn,yn,zn+d*r*.86).addScaledVector(u,r2*.97);
    leaf(spool,[x,y,z+d*r*.58],tip.toArray(),[u.x,u.y,d],r*.57,r*.36,
      i>4?0xff899d:0xec5097,i>5?0xfff2b7:0xffa4c3,1.17*d);
  }
  // A cambered membrane between each pair of curved wing fingers.
  function wing(d){
    const root=bone(pip,-18,12,d*17);
    const fingers=[
      [v(-11,29,d*15),v(-55,81,d*36),v(-93,38,d*53)],
      [v(-17,22,d*20),v(-54,58,d*47),v(-68,5,d*61)],
      [v(-16,16,d*18),v(-44,38,d*47),v(-41,-8,d*54)],
      [v(-12,1,d*17),v(-19,18,d*30),v(-18,-10,d*35)]
    ].map(K=>new T.CubicBezierCurve3(v(),...K));
    const colors=[0xff3db9,0xf674ff,0x7053ff,0x33ffe4,0xffe982,0xff85ac,0xff65b8].map(c=>new T.Color(c));
    for(let seg=0;seg<3;seg++){
      const palette=[];
      const G=sheet(18,10,(u,f)=>{
        const p=fingers[seg].getPoint(u).lerp(fingers[seg+1].getPoint(u),f);
        const curve=sin(f*PI);
        p.y+=curve*(13*pow(u,5)+3.5*u);
        p.z+=d*curve*(sin(u*PI)*6+1.7*u);
        const phase=min(5.99,max(0,u*5.26+.55*sin(f*PI+seg)*sin(PI*u)+sin(u*14)*.46));
        const a=phase|0;
        const color=colors[a].clone().lerp(colors[a+1],phase-a);
        if(u>.88)color.lerp(new T.Color(0xffedc7),.54);
        palette.push(...color.toArray());return p.toArray();
      });
      G.setAttribute('color',new T.Float32BufferAttribute(palette,3));
      piece(root,G,null,silk);
      const rim=[];
      for(let j=0;j<=10;j++)rim.push(v().fromBufferAttribute(G.attributes.position,18*11+j).toArray());
      tube(root,0xffc6d5,1.02,rim,satin);
      for(let j=0;j<8;j++){
        const u=7+(j*7+seg*3)%11,k=1+(j*3+seg*5)%9;
        const p=v().fromBufferAttribute(G.attributes.position,11*u+k);
        const r=(j%4===1?1.1:.54);
        orb(root,0xfff3ce,p.x,p.y,p.z,r*.61,r*1.35,r*.61,light);
        if(j%4===1)orb(root,0xffffee,p.x,p.y,p.z,r*1.72,r*.39,r*.42,light);
      }
    }
    fingers.forEach((path,i)=>{
      const keys=path.getPoints(11).map((p,j)=>[...p.toArray(),(.6+.4*(i===0))*(4.53-j*.36)]);
      curl(root,i?0xff93b7:0xff7db0,keys,satin,1,[0,0,1],23);
      const p=path.getPoint(1);
      orb(root,0xffefd8,p.x,p.y,p.z,1.31,1.31,1.31,light);
    });
    return {root,d};
  }
  sides.forEach(d=>wings.push(wing(d)));
  bake();
  // Lift the hem locally over each advancing knee. The waistband remains pinned.
  const hem=hips.children.filter(child=>child.isMesh).map(({geometry})=>({
    geometry,rest:geometry.attributes.position.array.slice()
  }));
  function drape(){
    const [a,b]=legs.map(({thigh})=>sat((thigh.rotation.z-.41)*1.21));
    for(const {geometry,rest} of hem){
      const p=geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2];
        const k=mix(a,b,sat(.5+.056*z));
        const angle=.69*k*sat((x+8)/18)*sat((7-y)/8.5);
        p.setXYZ(i,x*cos(angle)-(y-6)*sin(angle),6+x*sin(angle)+(y-6)*cos(angle),z);
      }
      p.needsUpdate=true;
    }
  }

  const mix=(a,b,x)=>a+(b-a)*x;
  function sat(a){return min(1,max(a,0))}
  function blink(t,beats){
    return beats.reduce((open,b)=>min(open,sat((abs(t-b)-.022)/.058)),1);
  }
  return function pose(s){
    clock.value=s.t;
    const {x,y,t,run,stride,air,lift,crouch,cheer,dx,dy,flap,puff,blow,joy}=s;
    const breath=sin(4.6*t),hi=sin(7.67*t),step=sin(stride);
    const speed=min(1,run+air),spring=air*lift;
    wren.position.set(x,720-y,0);
    wren.rotation.y=-.48+.72*atan2(640-x,1550)-.73*cheer;
    const hipHeight=66.11-20*crouch-run*3.15+1.26*breath+1.49*cheer;
    hips.position.set(-6*crouch,hipHeight,0);
    chest.rotation.order="YXZ";
    chest.rotation.z=-.038-.19*run-.31*crouch-.12*air+.12*spring+.09*cheer+.026*breath;
    chest.rotation.y=.19*step*run-.13*air-.14*cheer;
    head.rotation.z=.18+.095*run-.047*hi+.18*cheer+.11*spring+.11*crouch;
    head.rotation.y=-.085-.07*hi+cheer*.11;
    pony.rotation.z= .002-.38*speed-.22*spring + .23*sin(7*t)+.14*run*sin(stride*2);
    tip.rotation.z=-.19*speed-.21*spring+.28*sin(7*t-1.5);
    const gleam=blink(t,[.42,1.71,3.58,5.17,6.39])*(1-.94*cheer);
    hEyes.forEach(p=>p(gleam,cheer+air*.5));
    hMouth(7.14+1.26*cheer,1.81+2.94*air+4.76*cheer+2.23*blow);
    const up=(lift+1)*.5;
    // Feet are end effectors. Solving both knees keeps the stance stable through compression.
    for(const {d,thigh,shin,shoe,skinLeg} of legs){
      const trailing=d===-1,hipShift=6*crouch;
      const phase=stride+(trailing?PI:0);
      const recovery=max(0,cos(phase));
      const walkX=32*sin(phase)-9*recovery;
      let px=mix(-d*(8+5*crouch)+hipShift,walkX,run);
      let py=mix(0,23*recovery,run);
      px=mix(px,trailing?-25-24*up:26+13*up,air);
      py=mix(py,trailing?9+18*up:4+16*up,air);
      const length=hipHeight/1.061-8.6-py;
      const flex=acos(sat(Math.hypot(px,length)/56));
      thigh.rotation.z=atan2(px,length)+flex;
      shin.rotation.z=-2*flex;
      skinLeg(shin.rotation.z);
      shoe.rotation.z=-thigh.rotation.z-shin.rotation.z-.38*run*recovery+
        air*(trailing?-.86:.17)-run*.42*max(0,-sin(phase));
    }
    drape();
    for(const {d,upper,lower,hand,knuckles,skinArm} of arms){
      const swing=-d*step;
      upper.rotation.order='ZXY';
      upper.rotation.x=-d*(.27+.19*air+.66*cheer)-.12*run*d;
      upper.rotation.z=mix(-.32+.22*breath-.86*crouch+d*.22*blow,-.56+1.23*swing,run);
      upper.rotation.z=mix(upper.rotation.z,d===-1?1.16+.5*up:-1.49+.12*up,air);
      upper.rotation.z=mix(upper.rotation.z,2.43+d*.25+.29*sin(12*t+d),cheer);
      lower.rotation.z=.65+.89*run+(d===1?-.3:.34)*air-.21*cheer+.15*hi+d*.19*blow;
      skinArm(lower.rotation.z);
      hand.rotation.z=.061+.176*hi+air*(d===1?-.21:.15);
      hand.rotation.y=d*(.24+air*.58+.51*cheer);
      knuckles.rotation.x=d*(1.09+.46*run-1.02*air-1.15*cheer);
    }
    for(const billow of ribbons)billow(t,speed,spring);
    pip.position.set(dx,720-dy,0);
    pip.rotation.y=-.59+.77*atan2(640-dx,1550)+.15*blow-.26*joy;
    pip.rotation.z=.044*sin(flap-1)+.087*puff-.074*blow-.11*joy+.108*joy*sin(6*t);
    body.scale.set(1+.194*puff,1+.148*puff+.025*sin(flap),1+.194*puff);
    face.position.y=45+2.21*sin(flap-.4)+5*puff;
    face.position.x=20+4*blow;
    face.rotation.z=.125+.121*joy+.081*puff-.228*blow+.05*sin(6.06*t);
    face.rotation.y=-.124-.079*hi+.159*blow;
    face.rotation.x=.072*hi+.16*joy*sin(6.27*t);
    pSmile(11.02+1.24*joy-5.43*puff,3.62+4.44*joy-1.82*puff,blow<.39);
    lips.visible=blow>=.39;
    lips.scale.setScalar(.49+.54*blow+.07*hi);
    inflate(puff*.7+blow*.45);
    const open=blink(t,[.68,2.31,3.58,5.84])*(1-.81*puff**5);
    dEyes.forEach(p=>p(open,joy,puff*.7+blow*.45));
    for(const {ear,d} of ears)ear.rotation.z=.165*sin(flap-1+d*.2)+.29*puff;
    for(const {arm,d} of paws){
      arm.position.set(14+9*puff,11+1.5*puff,d*(34+5*puff));
      arm.rotation.y=d*(.33+.04*puff-1.23*joy+.12*sin(flap-.4));
      arm.rotation.z=.013+.19*sin(flap-.55*d)+.15*puff+.71*joy+.13*d*hi;
    }
    for(const {foot,d} of feet){
      foot.position.set(16+7*puff,-24-4*puff,d*(25+4*puff));
      foot.rotation.y=-d*.31;
      foot.rotation.z=-.29+.41*sin(6.98*t+d*1.42)+joy*.24;
    }
    for(const {root,d} of wings){
      const beat=sin(flap-.125*d);
      root.rotation.order='ZXY';
      root.rotation.z=.083-.46*beat+.105*d;
      root.rotation.x=d*(.18-.336*beat);
      root.rotation.y=d*(.14*cos(flap-.52)+.64-.12*joy)-.36+(d<0?.31+.41*blow:.03);
      root.scale.set(1.035-.063*cos(flap),1.16+.106*sin(flap-.83),1.24);
    }
    tail.rotation.z=.11+.27*sin(t*5.31-1)+.35*joy;
    tail.rotation.y=.19*sin(t*5.31);
    spool.rotation.z=.23*sin(t*5.31-2)-.22*joy;
    spool.rotation.x=.21*sin(t*4);
    spool.rotation.y=.26+.22*joy;
  };
};
})();

