// TUE rig helpers (shared by every scene; build.py inlines this per scene).
// R(tl, p): p = the id prefix of this TUE instance, e.g. "c0a" -> ids "#c0a-sLegU" ...
function TUE(tl, p){
  const $ = n => "#"+p+"-"+n;
  const P = {
    sHip:"0 -150", sKnee:"0 -88", sSh:"21 -300", sEl:"21 -236", sShFar:"2 -300", sElFar:"2 -236", sHand:"21 -166",
    fKneeL:"-61 -88", fKneeR:"61 -88",
    fShB:"-155 -300", fElB:"-155 -236", fShF:"155 -300", fElF:"155 -236", fHand:"155 -166", feet:"0 0"
  };
  const TAU=Math.PI*2, cos=Math.cos, exp=Math.exp;
  const bump=(q,c,w)=>{ const d=((q-c)%1+1.5)%1-0.5; return exp(-(d*d)/(2*w*w)); };
  function cyc(sel, prop, origin, fn, t0, period, cycles, N=16){
    const dt=period/N, total=Math.round(cycles*N);
    const v0={}; v0[prop]=fn(0); if(origin) v0.svgOrigin=origin; tl.set(sel,v0,t0);
    for(let k=1;k<=total;k++){ const v={duration:dt,ease:"none"}; v[prop]=fn(k/N); if(origin) v.svgOrigin=origin; tl.to(sel,v,t0+(k-1)*dt); }
  }
  const api = {
    $, P,
    // place the whole character: feet centre at screen (x,y), scale s
    place(x,y,s,t=0){ tl.set($("tue"),{x:x-220*s, y:y-700*s, scale:s, transformOrigin:"0 0"},t); },
    moveTo(x,y,s,t,d,ease="none"){ tl.to($("tue"),{x:x-220*s, y:y-700*s, scale:s, duration:d, ease},t); },
    view(front,t){ tl.set($("F"),{opacity:front?1:0},t); tl.set($("S"),{opacity:front?0:1},t); },
    turn(toFront,t){
      tl.to($("all"),{scaleX:0.82,svgOrigin:P.feet,duration:0.08,ease:"power2.in"},t);
      api.view(toFront,t+0.08);
      tl.to($("all"),{scaleX:1,svgOrigin:P.feet,duration:0.22,ease:"back.out(2.5)"},t+0.08);
    },
    gait(t0, period, cycles, a){
      const thigh=q=>-a.thigh*cos(TAU*q);
      const knee=q=>a.k0+a.kDown*bump(q,0.12,0.07)+a.kSwing*bump(q,0.66,0.12);
      cyc($("sLegU"),"rotation",P.sHip,thigh,t0,period,cycles);
      cyc($("sLegL"),"rotation",P.sKnee,knee,t0,period,cycles);
      cyc($("sLegFarU"),"rotation",P.sHip,q=>thigh(q+0.5),t0,period,cycles);
      cyc($("sLegFarL"),"rotation",P.sKnee,q=>knee(q+0.5),t0,period,cycles);
      cyc($("sArmFarU"),"rotation",P.sShFar,q=>-a.arm*cos(TAU*q),t0+0.03,period,cycles);
      cyc($("sArmFarL"),"rotation",P.sElFar,q=>-(10+a.elbow*(0.5+0.5*cos(TAU*q))),t0+0.05,period,cycles);
      const nSh=q=>-a.cupFwd+a.cupSwing*cos(TAU*q), nEl=q=>-a.cupElbow+4*cos(TAU*q);
      cyc($("sArmU"),"rotation",P.sSh,nSh,t0+0.04,period,cycles);
      cyc($("sArmL"),"rotation",P.sEl,nEl,t0+0.06,period,cycles);
      cyc($("sCup"),"rotation",P.sHand,q=>-(nSh(q)+nEl(q))+a.spill*cos(TAU*q*2),t0+0.06,period,cycles);
      cyc($("sBob"),"y",null,q=>a.bob*cos(TAU*2*(q-0.08)),t0,period,cycles);
      cyc($("sBody"),"rotation","0 -150",q=>a.lean+1.5*cos(TAU*2*(q-0.15)),t0,period,cycles);
    },
    WALK:{thigh:24,k0:4,kDown:14,kSwing:52,arm:24,elbow:30,cupFwd:22,cupSwing:7,cupElbow:78,spill:0,bob:7,lean:3},
    RUN:{thigh:40,k0:10,kDown:22,kSwing:88,arm:42,elbow:60,cupFwd:30,cupSwing:14,cupElbow:96,spill:10,bob:12,lean:12},
    stepLen(a,s){ return 2*2*150*Math.sin(a.thigh*Math.PI/180)*s; },   // px travelled per cycle
    settle(t){
      ["sLegU","sLegL","sLegFarU","sLegFarL","sArmFarU","sArmFarL"].forEach(n=>tl.to($(n),{rotation:0,duration:0.22,ease:"power2.out"},t));
      tl.to($("sBob"),{y:0,duration:0.22},t); tl.to($("sBody"),{rotation:0,svgOrigin:"0 -150",duration:0.22},t);
    },
    // idle life for the front view between a and b: breathing + seeded blinks
    idle(a,b,seed=1){
      const n=Math.max(1,Math.floor((b-a)/3.4));
      tl.fromTo($("fBob"),{scaleY:1},{scaleY:1.014,svgOrigin:P.feet,duration:1.7,ease:"sine.inOut",yoyo:true,repeat:n*2-1},a);
      let t=a+0.6+((seed*0.37)%1)*1.2; const gaps=[2.7,3.9,2.2,4.6,3.1];
      let i=seed; while(t<b-0.3){ api.blink(t); t+=gaps[i++%gaps.length]; }
    },
    blink(t){ tl.to([$("fLidL"),$("fLidR")],{attr:{height:134},duration:0.07,ease:"power1.in"},t).to([$("fLidL"),$("fLidR")],{attr:{height:0},duration:0.09,ease:"power1.out"},t+0.1);
              tl.to($("sLid"),{attr:{height:118},duration:0.07},t).to($("sLid"),{attr:{height:0},duration:0.09},t+0.1); },
    look(x,y,t,d=0.16){ tl.to($("fPup"),{x,y,duration:d,ease:"power2.out"},t); },
    mouth(m,t){ ["fMSmile","fMFlat","fMO"].forEach(k=>tl.set($(k),{opacity:k===m?1:0},t)); },
    brows(y,t,d=0.15){ tl.to([$("fBrowL"),$("fBrowR")],{y,duration:d,ease:"back.out(3)"},t); },
    shock(t){ // take: anticipation -> squash -> new face -> settle
      tl.to($("fBob"),{scaleY:0.93,scaleX:1.04,svgOrigin:P.feet,duration:0.09,ease:"power2.in"},t);
      tl.to($("fBob"),{scaleY:1.06,scaleX:0.97,svgOrigin:P.feet,duration:0.14,ease:"power2.out"},t+0.09);
      tl.to($("fBob"),{scaleY:1,scaleX:1,svgOrigin:P.feet,duration:0.35,ease:"elastic.out(1,0.5)"},t+0.23);
      tl.to($("fPupL"),{scale:0.62,svgOrigin:"-52 -480",duration:0.1},t+0.09); tl.to($("fPupR"),{scale:0.62,svgOrigin:"72 -480",duration:0.1},t+0.09);
      api.brows(-24,t+0.09,0.14); api.mouth("fMO",t+0.09);
    },
    // floating number badge (build with {{TUE:p#a,b,c}}): show, and switch to value index i (of n)
    numShow(t,d=0.3){ tl.fromTo($("num"),{opacity:0,y:20},{opacity:1,y:0,duration:d,ease:"back.out(2)"},t); },
    numSet(i,n,t){ for(let k=0;k<n;k++) tl.set($("n"+k),{opacity:k===i?1:0},t);
      tl.fromTo($("num"),{scale:1.12,svgOrigin:"72 36"},{scale:1,svgOrigin:"72 36",duration:0.25,ease:"back.out(3)"},t);
      api.numJitter(i,t,0.5); },
    // RGB split jitter on value i for d seconds (glitch is alive: 4-16 px)
    numJitter(i,t,d=0.5,amt=6){ const c=$("n"+i+"c"), p=$("n"+i+"p"); let k=0;
      for(let u=0;u<d;u+=0.067){ const a=((k*37)%11-5)/5*amt; tl.set(c,{x:a},t+u); tl.set(p,{x:-a},t+u); k++; }
      tl.set([c,p],{x:0},t+d); },
    // living tag: a 2-3 frame jitter every ~1.4 s between a and b
    numLive(i,a,b,seed=1){ let t=a+(seed%5)*0.2; const g=[1.3,1.7,1.1,1.5]; let k=seed; while(t<b-0.2){ api.numJitter(i,t,0.1,5); t+=g[k++%4]; } },
    glitch(t,amt=12){ [[0,-amt,amt],[0.06,-amt*0.4,amt*0.4],[0.12,-amt*1.2,amt*0.9],[0.19,-7,7]].forEach(([d,c,q])=>{
      tl.set([$("sgc"),$("fgc")],{x:c+7},t+d); tl.set([$("sgp"),$("fgp")],{x:q-7},t+d); }); }
  };
  return api;
}
