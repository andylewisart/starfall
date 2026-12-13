// Each rigid painted piece attaches to a pivot in its parent bone's frame.
(() => {
  const {sin,cos,PI,atan2,acos,hypot,min,max}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const mix=(a,b,k)=>a+(b-a)*k;
  const hero=new Image(), hatchling=new Image();
  hero.src=window.assets?.['cast-hero.png']||'cast-hero.png';
  hatchling.src=window.assets?.['cast-dragon.png']||'cast-dragon.png';
  window.loadPaintCast=()=>Promise.all([hero.decode(),hatchling.decode()]);

  class Bone {
    constructor(x,y,r=0) { this.x=x; this.y=y; this.r=r; }
    child(x,y,r=0) {
      const c=cos(this.r), s=sin(this.r);
      return new Bone(this.x+x*c-y*s,this.y+x*s+y*c,this.r+r);
    }
  }
  // [sheet, source rectangle, pivot on sheet]. The face swaps share a joint.
  const parts={
    hair:[hero,830,30,464,337,1220,168],
    face:[hero,25,20,391,333,255,330],
    blink:[hero,442,23,384,331,665,331],
    dress:[hero,42,388,363,399,230,699],
    sleeve:[hero,96,834,222,306,219,927],
    arm:[hero,516,816,231,338,586,879],
    leg:[hero,930,801,231,241,1044,857],
    knee:[hero,1003,985,122,101,1065,1037],
    shaft:[hero,450,438,164,241,537,645],
    boot:[hero,450,623,271,127,537,645],
    laugh:[hatchling,38,3,459,347,220,262],
    breath:[hatchling,528,3,459,347,710,262],
    squeeze:[hatchling,1043,3,459,347,1228,262],
    wing:[hatchling,10,357,522,318,491,500],
    chest:[hatchling,571,373,416,350,778,547],
    tail:[hatchling,1056,350,437,364,1390,412],
    paw:[hatchling,137,760,300,216,219,893],
    pad:[hatchling,634,733,258,265,765,868]
  };
  const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  window.makePaintCast=stage=>{
    const scale=1.5,w=500,h=432;
    function layer(){
      const v=document.createElement('canvas');
      v.width=w;v.height=h;
      return v.getContext('2d');
    }
    const c=layer(), rim=layer();
    c.imageSmoothingQuality='high';
    function attach(name,pivot,sx,sy=sx,angle=0,shade=false) {
      const [sheet,u,v,a,b,x,y]=parts[name];
      c.save();
      c.translate(pivot.x,pivot.y);
      c.rotate(pivot.r+angle);
      c.scale(sx,sy);
      if(shade)c.filter='brightness(.77) saturate(1.1)';
      c.drawImage(sheet,u,v,a,b,u-x,v-y,a,b);
      c.restore();
    }
    function closed(t,times,span=.05) {
      return times.some(start=>Math.abs(t-start)<span);
    }
    function scarf(neck,s,flow) {
      // The ribbon follows a short chain. Heading oscillations travel
      // from the neck toward the embroidered tips with a phase delay.
      const parts=36,step=550/parts,sy=.181;
      const width=98+29*flow;
      let link=neck.child(-9,0);
      for(let i=0;i<parts;i++) {
        const a=-.57+.51*flow-.36*s.lift*s.air+.23*sin(7.39*s.t-.20*i)+.16*s.crouch;
        link=link.child(0,0,a-link.r);
        const u=1284-step*(i+1);
        c.save();
        c.translate(link.x,link.y);
        c.rotate(link.r);
        c.drawImage(hero,u-5,474,step+10,208,-width*(step+5)/550,-15.9,width*(step+10)/550,208*sy);
        c.restore();
        link=link.child(-width/parts,0);
      }
    }
    function leg(hips,side,s) {
      const near=side===1;
      const phase=s.stride+(near?0:PI);
      const run=s.run*(1-s.air);
      const back=max(0,-sin(phase));
      const apex=1-s.lift*s.lift;
      // The ankles alternate between stride targets and the split leap.
      // Solve both leg links against the target to leave the boots planted.
      const x0=-side*10+9*s.crouch;
      const dx=mix(mix(x0,cos(phase)*32,run),near?-28-13*apex:21+16*apex,s.air);
      const dy=mix(s.y-9-hips.y-run*(back**1.4*25),near?18+12*s.lift:24-12*s.lift-8*apex,s.air);
      const length=22.75;
      const alpha=acos(clamp(hypot(dx,dy)/(2*length)));
      const thigh=hips.child(-side*5,0,atan2(-dx,dy)-alpha);
      const shin=thigh.child(0,length,alpha*2);
      const toe=run*(.91*back-.23*cos(phase))+s.air*(near?1.02+.33*apex-.23*s.lift:-.08-.24*apex+.14*s.lift);
      const ankle=shin.child(0,length);
      const boot=ankle.child(0,0,toe-shin.r);
      attach('leg',thigh,.108,.117,.092,!near);
      attach('knee',shin,.101,.104,.087,!near);
      attach('shaft',ankle,.11,.112,0,!near);
      attach('boot',boot,.11,.114,0,!near);
    }
    function arm(spine,side,s) {
      const near=side===1;
      const swing=cos(s.stride)*side;
      const stretch=near?1.91-.39*s.lift:-1.81-.41*s.lift;
      const angle=mix(mix(side*.27,swing*1.31+.40,s.run),stretch,s.air)
        +.77*s.crouch+side*.07*sin(6*s.t);
      const upper=spine.child(-side*10,-33,mix(angle,side*(1.93+.10*sin(15*s.t)),s.cheer)-spine.r);
      const bend=mix(mix(-.43,-1.04,s.run),near?-.33:-.26,s.air);
      const elbow=upper.child(0,19,mix(bend,side*.15,s.cheer));
      attach('sleeve',upper,.095,.111,-.29,!near);
      attach('arm',elbow,.102,.102,.405,!near);
    }
    function girl(s) {
      const {t,run,air,crouch,cheer,lift}=s;
      const flow=clamp(run+air);
      const hips=new Bone(s.x-9*crouch,s.y-51+14*crouch+1.6*sin(4.62*t)-cheer*2);
      const spine=hips.child(0,0,.035+.25*run+.52*crouch+.125*air-.12*cheer);
      const neck=spine.child(0,-42);
      const head=neck.child(3,1,-.62*spine.r-.19*(1-flow)-.22*lift*air+.045*sin(5.55*t)+.09*crouch);
      const hair=head.child(-19,-42,.05+.19*sin(7.39*t)+.42*lift*air+.17*crouch);
      const blink=closed(t,[.54,2.37,3.55,5.16,6.59],.055);
      attach('hair',hair,.187+.015*flow,.179);
      scarf(neck,s,flow);
      leg(hips,-1,s); arm(spine,-1,s);
      leg(hips,1,s);
      attach(blink?'blink':'face',head,.204);
      attach('dress',spine,.174,.17);
      arm(spine,1,s);
    }
    function breath(mouth,s) {
      if(s.br<3 || s.t>2.21 || s.blow<.1)return;
      const dx=s.bx-mouth.x,dy=s.by-mouth.y;
      const len=hypot(dx,dy);
      const reach=s.br*len/hypot(dx/s.bs,dy*s.bs);
      const w=clamp(len-reach+5,4,55);
      const h=clamp(.22*s.br,3,13);
      c.save();
      c.translate(mouth.x,mouth.y);
      c.rotate(atan2(dy,dx));
      c.globalAlpha*=clamp((2.21-s.t)*9);
      c.beginPath(); c.moveTo(0,-1.7);
      c.quadraticCurveTo(w*.65,-1,w,-h);
      c.quadraticCurveTo(w-3,0,w,h);
      c.quadraticCurveTo(w*.57,2,0,1.7);
      c.closePath();
      c.fillStyle=stops(c.createLinearGradient(0,-h,0,h),['#fe8fdf','#faccff','#81dfffbb','#ff87df']);
      c.fill(); c.strokeStyle='#fff6dc'; c.lineWidth=1.1; c.stroke();
      c.restore();
    }
    function wing(body,near,s,size) {
      const u=sin(s.flap-(near?0:.16));
      const extension=.17+.78*u+.075*s.puff;
      const shoulder=body.child((near?-23:25)*size,-15*size,-body.r+(near?extension:-extension));
      const wrist=shoulder.child(near?-9:7,0,(near?1:-1)*.155*sin(s.flap-1.1));
      const width=near?.232:-.164+.092*s.blow;
      attach('wing',wrist,width*(.94+.08*cos(s.flap)),(.84+.13*u+.09*cos(s.flap))*(near?.229:.195));
    }
    function dragon(s) {
      const {t,puff,blow,flap,joy}=s;
      const body=new Bone(s.dx,s.dy,-.14+.08*sin(t*5.54)+.12*blow-.14*joy);
      const size=1+.27*puff+.026*sin(t*6.47);
      const head=body.child(9,-25-3*puff,-body.r+.077+.072*sin(5.54*t)-.16*joy);
      const sx=.259+.017*puff,sy=.257+.008*puff;
      const lipX=215*sx,lipY=-51*sy;
      // Counter-rotate the neck as the chest expands to blow the bubble.
      head.r=mix(head.r,.16,blow);
      head.x=mix(head.x,s.dx+62-cos(head.r)*lipX+sin(head.r)*lipY,blow);
      head.y=mix(head.y,s.dy-32-sin(head.r)*lipX-cos(head.r)*lipY,blow);
      const tail=body.child(-22*size,12*size,.27*sin(6.47*t));
      const end=tail.child(-4,6,.18*sin(6.47*t-1));
      wing(body,false,s,size);
      attach('tail',end,.226,.217);
      attach('chest',body,.243*size,.263*(1+.23*puff));
      wing(body,true,s,size);
      const rear=body.child(34*size,22*size,.18*sin(flap+.5));
      const sole=body.child(-6*size,23*size,.19*sin(flap+.7)+.13);
      attach('pad',rear.child(1,3,-.16),.138,.143);
      attach('pad',sole.child(0,4,.26*sin(6.47*t)),.163,.162);
      const blink=closed(t,[.23,.91,2.34,3.55,5.96,6.48],.059);
      attach(blow>.05?'breath':blink?'squeeze':'laugh',head,sx,sy);
      const l=body.child(-13*size,-6*size,.23*sin(flap)+.79*joy);
      const r=body.child(37*size,-4*size+6*joy,-.22*sin(flap)-.55*joy);
      attach('paw',r.child(2,3,-.22),-.118,.127);
      attach('paw',l.child(0,2,.19),.138,.144);
      breath(head.child(lipX,lipY),s);
    }
    function litCast(draw,s,x,y,lights) {
      const m=stage.getTransform();
      const left=(Math.round((x-170)*scale+m.e)-m.e)/scale;
      const top=(Math.round((y-141)*scale+m.f)-m.f)/scale;
      c.resetTransform();
      c.clearRect(0,0,w,h);
      c.setTransform(scale,0,0,scale,-left*scale,-top*scale);
      c.lineJoin='round'; c.lineCap='round';
      draw(s);
      stage.save();
      stage.translate(left,top);
      stage.scale(1/scale,1/scale);
      stage.drawImage(c.canvas,0,0);
      stage.globalCompositeOperation='screen';
      for(const [lx,ly,radius,color,power] of lights) {
        const dx=lx-x, dy=ly-y, d=hypot(dx,dy);
        const attenuation=clamp((radius+74-d)/127);
        const gain=power*attenuation*(s.glow??1);
        if(gain<.015)continue;
        // Only the edge facing this light escapes the offset alpha mask.
        const step=scale*3.7/max(38,d);
        rim.globalCompositeOperation='copy';
        rim.globalAlpha=1;
        rim.drawImage(c.canvas,0,0);
        rim.globalCompositeOperation='destination-out';
        rim.globalAlpha=.77;
        rim.drawImage(c.canvas,-step*dx,-step*dy);
        const px=(lx-left)*scale,py=(ly-top)*scale;
        rim.globalCompositeOperation='source-in';
        rim.globalAlpha=1;
        rim.fillStyle=stops(rim.createRadialGradient(px,py,0,px,py,radius*scale),
          [color,color+'c0',color+'00']);
        rim.fillRect(0,0,w,h);
        stage.globalAlpha=clamp(gain);
        stage.drawImage(rim.canvas,0,0);
      }
      stage.restore();
    }
    return s=>{
      const lights=[
        [57,453,305,'#e38dff',.72+.12*sin(4*s.t)],
        [1087,365,242,'#ffb550',.64+.29*s.cheer]
      ];
      if(s.br>0 || (s.pop>=0 && s.pop<.24)) {
        const power=s.br>0?clamp(s.br/56):1-s.pop/.24;
        lights.push([s.bx,s.by,271,'#ff91ec',.96*power]);
      }
      for(const star of s.stars||[]) {
        if(star.age<.24)lights.push([star.x,star.y,160,'#ffd455',.61*clamp(1-star.age/.24)]);
      }
      litCast(dragon,s,s.dx,s.dy-12,lights);
      litCast(girl,s,s.x,s.y-78,lights);
    };
  };
})();
/* Built-in Imagegen prompts, transparent output.
cast-dragon.png
Use case: precise-object-edit. Source: the pink dragon in the top right only of the provided reference. Edit this original painted design into a professional 2D animation SPRITE ATLAS of separated, isolated parts with genuinely transparent background. Strictly match the exact luminous fantasy children's storybook painting style, delicately detailed layered petal scales, peach-pink fluffy plumage, warm golden rim light, pink-purple shaded shadows, enormous glossy expressive dark violet eyes, tiny pearly highlights, beautiful atmospheric painterly brushwork. Top painting only, discard the lower pixel sprites and other dragons. Absolutely no flat vector art, no pixel art, no black outlines.
Arrange the sheet in three equally spaced columns and three rows. All pieces must be separated with ample transparent margins. No labels, no grid, no big surrounding glow, no shadows on backdrop. 
TOP ROW: Three large portraits of the exact same pink bubble hatchling head only, no neck or body. All faces identical 3/4 profile looking to screen RIGHT, near horizontal, both curled golden ram horns and beautiful feathery ears, cheeks, gleaming eyes. First head joyfully smiling, open adorable mouth and two little fangs. Second head cheeks puffed, tiny pursed lips about to blow a bubble, NO BUBBLE. Third head same as first smile but eyes closed happy crescent lashes. Same size and angle.
MIDDLE ROW: left one detached large opalescent, rainbow marbled soap membrane bat wing like in reference with scalloped lower edges, curved arch, attachment at RIGHT, extending horizontally toward the left. Middle one round plump pink dragon belly torso only, creamy scalloped belly facing slightly to screen right, NO HEAD, NO LIMBS OR TAIL. Right one isolated detailed curved curled tail with a spiral tip and soft scales, wider root on right, curling left and down.
BOTTOM ROW: left one isolated tiny chubby pink front paw with short arm and round golden claw nubs; middle one isolated round hind foot showing the adorable pink heart pad on the sole like reference; right one isolated short folded rainbow wing. Nothing else. Output transparent PNG.

cast-hero.png
Use case: precise-object-edit. Source: the small brown-haired adventurer running in this supplied storybook painting. Edit her design into a polished professional 2D character animation rig SPRITE ATLAS on genuine transparency. Capture this exact beautifully lit fantasy storybook character, detailed delicate painterly brush texture, ornate gold embroidery on teal clothing, leather details and golden trim, warm radiant highlights catching every curl, deep cool shadows with purple reflected light, lustrous expressive brown eyes and rosy cheeks, high dark chocolate brown ponytail held by a gold and teal tie. Keep the young girl playful and cute. No flat vector art, no pixel art or thick outlines.
Lay the sheet out as a clear three-by-three GRID OF NINE DISTINCT ISOLATED CUTOUTS, each centered in its own space, ample transparent margin all around. There is no connected character. No scenery, no labels, no grid lines, no shadows on background. Use equal spacing in the three rows and equal spacing for the three columns. 
TOP ROW: First a large isolated head only, facing screen RIGHT in side profile like the reference, joyfully smiling with glistening lively brown eye, tousled bangs, high ponytail tie at back but ponytail hair itself detached. Second a duplicate identical head in exactly same pose, but with joyful closed eye for blinking. Third the isolated voluminous dark brown high ponytail itself, flying horizontally left, hair tie at RIGHT side, loose curls and golden highlights as in reference.
MIDDLE ROW: First the separate girl's torso costume, short teal flared tunic with gold embroidery and leather belt with little satchel, short wrapped golden yellow neck scarf at top, no arms, no head or legs. Second one isolated dark brown leather boot with gold buckles facing RIGHT, standing upright heel down and toe right as viewed from the side. Third a long fluttering golden yellow scarf ribbon flying to the left with gold embroidery, moving folds. 
BOTTOM ROW: First one isolated teal short sleeve with golden trim over upper arm pointing down, second one isolated brown leather gauntlet covering a forearm and clenched tiny fist facing down toward bottom, third one slim leg segment from tunic hem to knee, knee down, upright with no boot. All clothing and parts gracefully rounded at pivot points for rigging. Every object fully isolated by transparency, no extra parts. Output transparent PNG.
*/
