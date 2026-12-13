// Local illumination, lens glints and broken reflections for the model viewer.
// Keep light counts fixed when dimming so the WebGL programs remain warm.
(()=>{
window.addLights=(T,scene,light)=>{
  const {sin,cos,exp,max,min,PI}=Math;
  const sat=v=>min(1,max(0,v));
  const mix=(a,b,u)=>a+u*(b-a);
  const pulse=(age,span)=>exp(-((age/span)**2));
  const base=scene.children.filter(o=>o.isPointLight).map(o=>({o,power:o.intensity}));
  // The crystal builder places a white glint exactly at each quartz tip.
  const gems=scene.children.filter(o=>o.isSprite&&o.material.color.getHex()===0xffddff).map(o=>{
    const {x,y,z}=o.position;
    return {o,x,y,z,r:o.scale.x,phase:x*.18+z*.11};
  });
  const point=(color,distance,falloff,x=0,y=0,z=0)=>{
    const o=new T.PointLight(color,0,distance,falloff);
    o.position.set(x,y,z);scene.add(o);return o;
  };
  // The existing soft halos sit at the source depth, behind the near facets.
  const haloTints=[0x8936ff,0xe164fb,0x18cfff,0xffac36,0xff8b25,0xff7914];
  const baked=scene.children.filter(o=>o.isSprite&&haloTints.includes(o.material.color.getHex()))
    .map(o=>({o,alpha:o.material.opacity,phase:o.position.x*.013+o.position.z*.13}));
  const effects=new T.Group();scene.add(effects);
  const halo=(...args)=>light(...args,0,effects);
  const art=document.createElement('canvas');art.width=art.height=256;
  const ctx=art.getContext('2d');
  ctx.translate(128,128);ctx.fillStyle='white';
  ctx.beginPath();ctx.moveTo(128,0);
  for(let k=1;k<=4;k++){ctx.bezierCurveTo(7,5,5,7,0,128);ctx.rotate(PI/2)}
  ctx.fill();
  const flare=new T.CanvasTexture(art);
  function glint(x,y,z,w,h,color){
    return light(x,y,z,w,h,color,0,effects,flare);
  }
  // A quiet band of light travels across the nearby quartz faces.
  const facets=gems.filter(({x,y,z})=>z>-550&&x>-110&&x<1410&&y>102).map(({x,y,z,r,phase})=>({
    x,y,z,r,phase,
    glint:glint(x,y,z,r*1.74,r*.67,0xffedff),
    scatter:halo(x,y,z,4.5*r,4.5*r,0xb372ff)
  }));
  // Gate lanterns, their firelight and light scattered through the dust.
  const lamps=[1095,1283].map(x=>({
    point:point(0xff8d19,210,1.26,x,337,-10),
    fog:halo(x,335,-42,188,172,0xff7020),
    core:halo(x,335,-36,33,68,0xffeb88),
    streak:glint(x,335,-36,35,57,0xfff7d9),
    sparks:Array.from({length:6},(_,i)=>halo(x,335,-30,5+i%2*4,6+i%3*3,0xffce59))
  }));
  const gate=halo(1189,360,-47,198,210,0xff8a32);
  const gateStar=glint(1189,354,-56,55,66,0xfff4af);
  const gateTint=halo(1189,298,8,297,54,0xff881e);
  const lotus=[279,1039].map((x,i)=>{
    const y=[108,213][i];
    return {
      halo:halo(x,y,131,189,165,0xff790a),
      glint:glint(x,y-23,123,27,39,0xfff8b3),
      bulb:halo(x,y-22,126,41,46,0xffd048)
    };
  });
  const clusters=[[61,233,10],[1374,338,10],[248,195,639],[1032,195,639]].map(([x,y,z],i)=>({
    fog:halo(x,y,z,338,271,0x8a2dfc),
    core:halo(x-8,y+38,z,214,166,i%2?0xe050ff:0xeb67ff),
    shine:halo(x+14,y-34,z,276,48,0xff78ea)
  }));
  const actor=point(0x67efff,305,1.37);
  const breath=halo(0,0,0,104,104,0xff90c5);
  const pressure=halo(640,214,-12,288,59,0xadfeff);
  const spray=halo(640,158,7,273,200,0xf880fc);
  const award=halo(0,0,0,169,157,0xffa31e);
  const trail=halo(640,85,27,381,80,0x3beeff);
  const colors=[0xff74cb,0x74eaff,0xffb639].map(c=>new T.Color(c));
  // Reflections are computed in the horizontal plane. Project the image
  // of each light below the surface toward the eye, then break that image
  // into ribbons using the same wave fronts as the lake.
  const uniforms={
    clock:{value:0},power:{value:1},fire:{value:new T.Vector2()},
    bubble:{value:new T.Vector4()},event:{value:new T.Vector4()}
  };
  const surface=new T.Mesh(new T.PlaneGeometry(3500,2100,94,82),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.NormalBlending,side:T.DoubleSide,
    uniforms,
    vertexShader:`
      uniform float clock;
      varying vec2 p;
      void main(){
        vec3 vertex=(modelMatrix*vec4(position,1.)).xyz;
        p=vertex.xz;
        vertex.y+=1.45*sin(clock*2.+p.x*.04+p.y*.086)+.8*sin(p.y*.21+p.x*.06-clock*3.);
        gl_Position=projectionMatrix*viewMatrix*vec4(vertex,1.);
      }
    `,
    fragmentShader:`
      uniform vec2 fire;
      uniform float power,clock;
      uniform vec4 bubble,event;
      varying vec2 p;
      vec2 side,along;
      float wave,twinkle;
      float reflection(vec3 emitter,float width,float reach) {
        float viewHeight=max(1.,cameraPosition.y-69.);
        vec2 mirror=mix(cameraPosition.xz,emitter.xz,viewHeight/(viewHeight+max(4.,emitter.y-69.)));
        vec2 delta=p-mirror;
        float x=dot(delta,side)/width+wave*.57;
        float z=dot(delta,along)/reach;
        return exp(-x*x-z*z)*(.13+twinkle*1.34);
      }
      void main(){
        side=normalize(vec2(cameraPosition.z-p.y,p.x-cameraPosition.x));
        along=vec2(-side.y,side.x);
        float t=clock;
        wave=sin(p.y*.18+sin(p.x*.039+t*1.2)*2.-t*1.8)+.65*sin(p.x*.025+p.y*.09+t*1.61)+.33*sin(p.y*.31-p.x*.073+t);
        float fine=sin(p.y*.4+p.x*.035+t*2.4+wave*2.2);
        twinkle=pow(max(0.,.5+wave*.216+fine*.29),4.);
        float gold=
          fire.x*reflection(vec3(1095.,333.,-49.),45.,408.)+
          fire.y*reflection(vec3(1283.,333.,-49.),48.,420.)+
          .83*reflection(vec3(1039.,204.,123.),68.,272.)+
          .86*reflection(vec3(279.,104.,123.),58.,237.)+
          event.w*reflection(event.xyz,58.,464.);
        float pink=reflection(vec3(61.,224.,-8.),81.,353.)+
          reflection(vec3(1374.,308.,-8.),104.,392.)+
          .39*reflection(vec3(942.,149.,94.),63.,315.)+
          .56*reflection(vec3(345.,109.,84.),60.,315.);
        float blue=bubble.w*reflection(bubble.xyz,105.,336.);
        vec3 hue=mix(vec3(.98,.29,.84),vec3(.24,.88,.99),.5+sin(wave*3.+t*3.)*.45);
        vec3 rgb=gold*vec3(1.,.59,.13)+pink*vec3(.83,.38,1.)+blue*hue;
        float energy=gold+pink+blue;
        vec3 lit=rgb/max(.003,energy)+vec3(.18,.21,.25)*smoothstep(.61,1.53,energy);
        gl_FragColor=vec4(lit,min(.89,energy*1.42)*power);
      }
    `
  }));
  surface.position.set(640,70.14,48);surface.rotation.x=-PI/2;
  surface.renderOrder=-1;effects.add(surface);
  return function updateLights(s){
    const {t,dx,dy,bx,by,br,bs,blow,puff,cheer}=s;
    const g=s.glow===undefined?1:sat(s.glow);
    effects.visible=g>.001;
    uniforms.clock.value=t;uniforms.power.value=g;
    base.forEach(({o,power},i)=>{
      const wave=.5+.5*sin(3*t+i*3.7+sin(6*t)*.24);
      o.intensity=power*g*(i%2?.82+.49*wave:.88+.54*wave);
    });
    baked.forEach(({o,alpha,phase})=>{
      const flicker=.18*sin(t*4.25+phase)+.095*sin(t*9.1+phase*2.6);
      o.material.opacity=g*alpha*(.95+flicker);
    });
    facets.forEach(({x,y,z,r,phase,glint,scatter})=>{
      const q=(t*.481+phase*7-Math.floor(t*.481+phase*7));
      const gleam=pulse(q-.61,.102);
      glint.material.opacity=g*gleam*.81;
      glint.position.set(x-r*.15,y+(y>500?1:-1)*r*(1.51-q*1.8),z+r*.71);
      glint.material.rotation=q*.88-.16;
      scatter.material.opacity=g*(.25*gleam+.091);
    });
    gems.forEach(({o,phase,r})=>{
      const shine=(.5+.5*sin(phase+t*3.61))**6;
      o.scale.setScalar(r*(.53+.76*shine));o.material.opacity=g*(.63+.37*shine);
      o.material.rotation=.21*sin(t+phase);
    });
    clusters.forEach(({fog,core,shine},i)=>{
      const a=.52+.29*sin(t*3.16+i*2.41)+.19*sin(t*4.27+i);
      fog.material.opacity=g*(.22+.24*a);
      core.material.opacity=g*(.082+.12*a);
      shine.material.opacity=g*(.12+.11*a);
    });
    lamps.forEach(({point,fog,core,streak,sparks},i)=>{
      const flame=.92+.094*sin(10*t+i)+.071*sin(7.7*t-3*i)+.039*sin(21*t+i*2)+.43*cheer;
      point.intensity=g*flame*309;
      point.position.y=337+3.5*sin(7*t+i);
      fog.material.opacity=g*.42*flame;
      core.material.opacity=g*.47*flame;
      streak.material.opacity=g*.51*flame;
      streak.scale.set(29*flame,46*flame,1);
      uniforms.fire.value.setComponent(i,flame);
      sparks.forEach((o,k)=>{
        const age=(t*(.52+.08*(k%3))+k*.618+i*.42)%1;
        o.position.y=342+56*age;
        o.position.x=point.position.x+(4+age*17)*sin(t*2.7+k*12);
        o.material.opacity=g*sin(PI*age)*flame;
      });
      const lotusFlicker=.62+.19*sin(t*3.87+i*5)+.29*sin(t*2+i);
      lotus[i].bulb.material.opacity=g*(.36+.36*lotusFlicker);
      lotus[i].halo.material.opacity=g*(.24+.22*lotusFlicker);
      lotus[i].glint.material.opacity=g*(.51+.34*lotusFlicker);
    });
    gate.material.opacity=g*(.14+.16*cheer);
    gateStar.material.opacity=g*(.28+.114*sin(t*5)+.19*cheer);
    gateTint.material.opacity=g*(.27+.14*cheer);
    const squeeze=sat((bs-1)/.31)*sat(br/84);
    const pop=pulse(s.pop,.145);
    const glow=sat(br/75);
    const mouthX=dx+65,mouthY=720-dy+32;
    breath.position.set(mouthX,mouthY,36);
    breath.material.opacity=g*(puff*.105+blow*.247);
    pressure.position.y=720-by+br/bs-5;
    pressure.material.opacity=g*(.40*squeeze+.34*pop);
    spray.material.opacity=g*(.44*pop+.13*squeeze);
    trail.material.opacity=g*(.42*pop+.29*glow);
    uniforms.bubble.value.set(bx,720-by,0,glow+pop*.85+squeeze*.21);
    const release=sat((t-1.64)/.52);
    let intensity=139*(puff*.37+blow)+261*glow*release+191*squeeze+622*pop;
    actor.color.copy(colors[0]).lerp(colors[1],release);
    actor.position.set(mix(mouthX+43,bx,release),mix(mouthY+19,720-by+19+pop*113,release),76);
    const star=s.stars.reduce((q,p)=>Math.abs(p.age)<Math.abs(q.age)?p:q);
    const flash=pulse(star.age-.02,.096);
    if(t>4){
      actor.color.copy(colors[2]);
      actor.position.set(star.x,720-star.y,69);
      intensity=flash*130;
    }
    actor.intensity=intensity*g;
    award.position.set(star.x,720-star.y,9);
    award.material.opacity=g*flash*.34;
    uniforms.event.value.set(star.x,720-star.y,12,flash*.74);
  };
};
})();

