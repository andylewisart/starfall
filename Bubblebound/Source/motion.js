// One score for all three performances. Coordinates are in a 1280 by 720 stage.
(()=>{
  const sat = x=>Math.min(1, Math.max(0,x));
  const lerp=(a,b,x)=>a+(b-a)*x;
  const smooth=x=>sat(x)**2*(3-2*sat(x));
  const arc=x=>4*x*(1-x);
  const tau=2*Math.PI;
  const {sin,cos}=Math;
  const leapY=q=>lerp(483,430,q)-209*arc(q);
  window.motion = t=>{
    const f=(a,b)=>sat((t-a)/(b-a)), e=(a,b)=>smooth(f(a,b));
    const pulse=(a,b,c)=>e(a,b)-e(b,c);
    const stride=(t-1.85)/.46*tau+.5;
    const run=e(1.74,2.04)-e(2.43,2.64);
    const q=f(2.55,3.46), k=f(3.78,5.08);
    const air=e(2.50,2.67)-e(3.38,3.50)+e(3.72,3.90)-e(4.96,5.11);
    const lift=1-2*q+2*e(3.46,3.76)-2*k;
    const cheer=e(5.32,5.68)-e(6.27,6.62);
    const crouch=.33*pulse(1.51,1.77,2)+.62*pulse(2.31,2.46,2.58)+.94*pulse(3.41,3.605,3.78)+pulse(5.01,5.19,5.46);
    const r=f(1.82,2.55);
    const x=207+185*(r<.20?2.77778*r*r:(r-.10)/.90)+248*q+334*k+17*(1-(1-f(5.08,5.39))**2);
    const puff=e(.31,1.25)-e(1.31,2.05);
    const blow=e(1.12,1.33)-e(2.04,2.34);
    const flap=t*tau*2.22+.7+.95*sin(t*3)+e(3.45,4.57)*4.3;
    const joy=.72*pulse(2.21,2.43,2.79)+e(3.47,3.9)-e(6.32,6.63);
    const dx=349+sin(t*3)*8-19*puff+22*blow-117*e(2.16,2.73)+207*e(2.8,3.67)+363*e(3.7,5.65)+18*pulse(5.75,6.1,6.55);
    const dy=318+sin(t*4)*9+3*cos(flap)-24*puff-28*blow-79*e(2.09,2.72)+122*e(2.8,3.60)-107*e(3.64,4.66)+31*e(4.67,5.45)-35*pulse(5.51,5.87,6.29);
    const pop=t-3.88, grow=e(1.28,2.26), voyage=e(1.98,3.27);
    const press=pulse(3.46,3.61,3.78);
    const br=(4+81*grow)*(t>=1.28 && pop<0 ? 1:0);
    const bs=1+.32*press-.13*pulse(3.71,3.78,3.88)+.047*sin(t*14)*grow*(1-e(3.09,3.46));
    const bx=lerp(lerp(dx,368,e(2,2.21))+64+br,640,voyage);
    const by=lerp(lerp(dy,299,e(2,2.21))-32+br*.4,568,voyage)-25*arc(voyage)+9*press+12*sin((t-3.46)*5)*e(2.85,3.25)*(1-e(3.28,3.46));
    let y=535-7*run*Math.abs(sin(stride));
    if(t>=2.55)y=lerp(535,483,q)-142*arc(q);
    if(t>=3.46 && t<3.78)y=by-br/bs;
    if(t>=3.78)y=leapY(k)-13.1*(1-smooth(k/.12));
    const stars=[.226,.506,.786].map((u,i)=>({
      x:640+334*u, y:leapY(u)-93+4*sin(t*3+i),
      age:t-(3.78+1.30*u-.055)
    }));
    // Give the close camera room to show both the approach and the full bubble.
    const landingView=sin(Math.PI*f(2.34,4.02))**2;
    return {landingView,t,x,y,run,stride,air,lift,crouch,cheer,dx,dy,flap,puff,blow,joy,bx,by,br,bs,pop,stars};
  };
})();
