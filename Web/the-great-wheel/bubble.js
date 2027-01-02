// Pip's bubbles: something to bounce on, something to carry a light, and something to float in.
(function(G){
'use strict';
const T=THREE,{U,clamp,sstep,damp}=G,MAX=2;
G.bubbles=[];
const FS=()=>G.LOOK+`uniform sampler2D lit;uniform vec4 b;uniform vec2 scr;varying vec2 v;varying vec2 vP;
void main(){float ang=atan(v.y,v.x),r=length(v)*(1.+b.y*.05*sin(ang*3.+uT*9.));if(r>1.)discard;float aa=smoothstep(1.,.975,r),z=sqrt(max(0.,1.-r*r)),fr=pow(1.-z,2.4);
  vec2 s=gl_FragCoord.xy/scr;vec4 bg=texture2D(lit,clamp(s-v*r*r*r*.030,.001,.999));
  float th=.42+.34*noise(v*1.6+vec2(uT*.22,-uT*.35))+v.y*.35+.10*noise(v*5.-uT*.3);vec3 film=.5+.5*cos(6.2832*(th*1.7+vec3(0.,.33,.67)));
  float k=gone(vP);vec3 air=mix(vec3(1.05,.98,.92),vec3(.30,.36,.62),k)+vec3(1.,.6,.25)*lamps(vP)*.7;
  vec3 c=film*air*(fr*.62+.045)+air*vec3(.9,.95,1.)*fr*.22;
  // The bright window of sky, and its small twin at the bottom.
  vec2 h=(v-vec2(-.42,.50))*mat2(.8,.6,-.6,.8);c+=air*1.5*smoothstep(1.,.45,length(h/vec2(.24,.13)));vec2 h2=(v-vec2(.44,-.56))*mat2(.8,.6,-.6,.8);c+=air*.5*smoothstep(1.,.3,length(h2/vec2(.15,.06)));
  // A captured star.
  c+=vec3(1.25,.56,.13)*b.x*(exp(-r*r*2.4)*.42+fr*.60);
  // A darker rim, so the bubble is seen before a bright wall too.
  float rim=smoothstep(.86,.955,r);float bright=dot(bg.rgb,vec3(.3,.6,.1));c=mix(c,c*.35+vec3(.34,.03,.20),rim*.62*smoothstep(.10,.55,bright));
  float body=smoothstep(.55,1.,r)*.85;gl_FragColor=vec4((bg.rgb*body+c)*aa*b.z,(bg.a*body*.9+fr*.16+rim*.42*smoothstep(.10,.55,bright))*aa*b.z);}`;
G.bubbleBuild=scene=>{
  const geo=new T.PlaneGeometry(2,2),mk=order=>{const u={...U,...G.mural,lit:G.lit,scr:G.scr,b:{value:new T.Vector4(0,0,1,0)}};delete u.scr;u.scr=G.scr;const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 v,vP;varying vec3 vWp;void main(){v=position.xy;vec4 w=modelMatrix*vec4(position,1.);vP=w.xy;vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:FS()}));m.frustumCulled=false;m.renderOrder=order;m.visible=false;scene.add(m);
      const s=new T.Sprite(new T.SpriteMaterial({map:G.glowTex,color:0xffd890,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));s.renderOrder=order+.05;s.visible=false;scene.add(s);return {m,u,s};};
  const pool=[0,1,2,3,4,5,6].map(()=>mk(3.6)),own=mk(5.8),guards=new Map(),big=mk(3.7);let ownK=0;
  // One that holds a whole sledge.
  G.bigBubble=(x,y,w,h,k)=>{big.m.visible=k>.03;big.m.position.set(x,y,.05);big.m.scale.set(w,h,1);big.u.b.value.set(0,.25,Math.min(1,k*1.4),0);};
  // A burning kettle near this point that has nothing round it yet.
  const bare=(x,y,rx)=>G.shells.find(k=>(k.fire||k.windy)&&!k.done&&!k.shOn&&!(k.ice>0)&&Math.abs(k.x-x)<rx&&y>k.y-1&&y<k.y+3.4);G.sendBubble=(q,f)=>{const k=!q.lid&&bare(q.x+f*1.5,q.y,2.9);if(k)q.to=k;};
  const pop=(q,quiet)=>{if(q.dead)return;q.dead=true;if(!quiet)G.sfx('pop',.5,G.rnd(.92,1.1));for(let i=0;i<14;i++){const a=i/14*6.28;G.drop(q.x+Math.cos(a)*q.r*.9,q.y+Math.sin(a)*q.r*.9,Math.cos(a)*1.5,Math.sin(a)*1.5+.8,G.rnd(.35,.8));}if(q.lit)G.burst({x:q.x,y:q.y,z:.1},16);q.lid?.drop(q);};G.popBubble=pop;
  // Pip blows one: it grows at her mouth, then hangs in the air.
  G.blowBubble=(x,y,face)=>{while(G.bubbles.filter(q=>!q.dead).length>=MAX)pop(G.bubbles.find(q=>!q.dead));const q={x,y,r:.05,R:.66,vx:0,vy:0,t:0,life:14,lit:0,on:false,wob:0,squash:0,face,held:true,hops:0,slot:pool.find(s=>!G.bubbles.some(b=>b.slot===s))||pool[0]};G.bubbles.push(q);return q;};
  // One that comes out of the horn: big, and on its way up.
  G.hornBubble=(x,y,up)=>{const s=pool.find(s=>!G.bubbles.some(b=>b.slot===s));if(!s)return null;const q={x,y,r:.12,R:.78,vx:0,vy:up,t:0,life:9,lit:0,on:false,wob:1,squash:0,face:1,held:false,hops:0,up,slot:s};G.bubbles.push(q);return q;};
  G.bubbleStep=(dt,time,girl)=>{const g=U.uGust.value;
    for(const q of G.bubbles){q.t+=dt;q.wob=damp(q.wob,0,2.2,dt);if(q.on&&!q.held&&!G.woken&&G.shade(q.x,q.y)>.5&&!G.caved(q.x,q.y)){q.on=false;G.puff?.({x:q.x,y:q.y,z:.1});}q.lit=damp(q.lit,q.on?1:0,5,dt);q.sv=(q.sv||0)-q.squash*260*dt;q.sv*=Math.exp(-7*dt);q.squash+=q.sv*dt;q.r=damp(q.r,q.R,q.held?6:3,dt);
      if(!q.held&&!q.to&&!q.dead&&!q.foe&&!q.lid&&G.shells.length){const k=bare(q.x,q.y,1.5);if(k)q.to=k;}
      if(q.to&&!q.held){const k=q.to;if(!(k.fire||k.windy)||k.done||k.shOn)q.to=null;else{q.x=damp(q.x,k.x,5.5,dt);q.y=damp(q.y,k.cy,5.5,dt);q.R=.9;if(Math.hypot(q.x-k.x,q.y-k.cy)<.35){q.dead=true;k.shOn=true;if(q.on)k.byBubble=true;k.sh=.45;k.shW=1;G.sfx('bubble',.5,.8);G.sfx('float',.3,.9);k.shT=0;G.say('shield');G.hud();}}}
      else if(!q.held){// Warm air inside carries a lit one up, slowly. Moving air pushes them all.
        let up=q.up??(q.gold?1.5:q.on?.85:.10*Math.sin(time*1.3+q.x)),wx=g*3.2+.10*Math.sin(time*.7+q.y);const d=!q.lid&&G.draft?.(q.x,q.y);if(d){up+=d[1]*.42;wx+=d[0];}if(q.lid)up=clamp((q.lid.hy-q.y)*1.4,-1.2,1.5)+.10*Math.sin(time*1.3);
        q.vx=damp(q.vx,wx,1.6,dt);q.vy=damp(q.vy,up,1.8,dt);if(!q.stuck){const nx=q.x+q.vx*dt;q.x=G.block(nx,q.y-.4,q.x);if(q.x!==nx)q.vx*=-.4;q.y+=q.vy*dt;const f=G.floor(q.x,q.y,q.y);if(q.y-q.r<f&&q.y>f){q.y=f+q.r;q.vy=Math.max(q.vy,0);}const rf=G.roof(q.x,q.y);if(q.y+q.r>rf){q.y=rf-q.r;}}
        // She lands on it: it gives, then throws her up.
        const dx=girl.x-q.x,top=q.y+q.r*.62;if(!girl.ground&&!girl.floating&&girl.vy<.5&&Math.abs(dx)<q.r+.22&&girl.y<=top+.06&&girl.y>q.y-.25&&(girl.py??girl.y)>=top-.30){girl.y=top;girl.vy=14.6;girl.bounced=.5;girl.held=false;girl.go=false;q.sv=-9;q.wob=1;q.vy=-1.6;q.hops++;G.sfx('bubble',.5,G.rnd(.94,1.08));G.FM&&(G.FM.next='hop',G.FM.s='idle');G.buzz?.(120,.25,.4);if(q.hops>=3&&!q.lid)q.life=Math.min(q.life,q.t+.25);}
        else if(Math.abs(dx)<q.r+.2&&girl.y<q.y+q.r&&girl.y+1.7>q.y-q.r){q.vx+=(girl.vx*.5-dx*.8)*dt*2.5;q.wob=Math.max(q.wob,Math.min(.5,Math.abs(girl.vx)*.12));}
        const z=G.zone(q.y,q.x);if(q.t>q.life||q.y>z.y1+1||q.x<z.x0-1||q.x>z.x1+1)pop(q);}
      const s=q.slot,k=q.t>q.life-1.2?.75+.25*Math.sin(time*26):1;s.m.visible=!q.dead;s.m.position.set(q.x,q.y,.05);s.m.scale.set(q.r*(1-q.squash*.5),q.r*(1+q.squash),1);s.u.b.value.set(q.lit,q.wob+.12,k,0);s.s.visible=q.lit>.02&&!q.dead;s.s.position.set(q.x,q.y,.06);s.s.scale.setScalar(.42+.04*Math.sin(time*12));s.s.material.opacity=q.lit*.8;}
    G.bubbles=G.bubbles.filter(q=>{if(q.dead){q.slot.m.visible=q.slot.s.visible=false;}return !q.dead;});
    // The ones around fires: they shiver in his wind, and hold.
    for(const k of G.shells){if(!k.shOn&&!(k.sh>.02))continue;let s=guards.get(k);if(!s)guards.set(k,s=mk(3.55));const was=k.sh;k.sh=damp(k.sh,k.shOn?1:0,k.shOn?5:20,dt);k.shW=damp(k.shW||0,G.shade(k.x,k.y+1)>.3?.9:U.uGust.value*.35,3,dt);
      s.m.visible=k.sh>.03;s.m.position.set(k.x+U.uGust.value*.07*Math.sin(time*13),k.cy,.05);const w=k.shW*.03;s.m.scale.set(k.sx*k.sh*(1+w*Math.sin(time*17)),k.sy*k.sh*(1-w*Math.sin(time*17)),1);s.u.b.value.set(.42*(k.glow||0),.15+k.shW,1,0);}
    // The one around her.
    ownK=damp(ownK,girl.floating?1:0,girl.floating?9:14,dt);own.m.visible=ownK>.03;if(own.m.visible){const w=1.22*ownK;own.m.position.set(girl.x,girl.y+.92,.08);own.m.scale.set(w*(1+.03*Math.sin(time*5)),w*(1-.03*Math.sin(time*5)),1);own.u.b.value.set(0,.22,Math.min(1,ownK*1.4),0);}
  };
};
})(window.W);
