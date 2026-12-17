import { openHand, holdHand } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';
import { W, H, layer, perspective, glow, disk, label, panel, snow, vignette, frostBurst, noise, clamp, ease, lightRing } from './visual.mjs';
import { drawSet, drawPractical, setLight, BOUNDS } from './sets.mjs';
import { drawActor, faceDirection, WALK_STRIDE, RUN_STRIDE } from './actors.mjs';
import { shots } from './story.mjs';

export const fps = 30;
export const duration = 730;
let dialogue = [];
try {
  const response = await fetch('./dialogue-timed.json');
  if (response.ok) dialogue = await response.json();
} catch { /* Pictures can be reviewed before the audio is prepared. */ }

const cameras = {
  wide:[0,1.85,6.70,1.22,1.02],
  duoLeft:[-.62,1.61,4.51,1.20,1.06],
  duoRight:[.64,1.63,4.50,1.24,1.08],
  faces:[0,1.45,3.05,1.33,1.05],
  bo:[-.32,1.43,2.58,1.40,1.03],
  cleo:[.33,1.43,2.52,1.43,1.01],
  contact:[.54,1.45,3.47,.94,1.06],
  rearLeft:[-.66,1.82,-2.28,1.07,.94],
  rearRight:[.66,1.78,-2.37,1.06,.95],
  overRight:[.64,1.77,3.29,1.05,1.00],
  ground:[-.21,.94,3.14,.40,1.05],
  branch:[-.35,1.35,4.16,.82,1.07],
  wolves:[-.28,1.15,3.12,.52,1.05],
  doorWide:[.35,1.77,4.92,1.19,1.05],
  clock:[.25,2.56,2.61,2.68,.94],
  fire:[-.22,1.10,2.30,.69,1.00],
  tanner:[.33,1.54,2.47,1.43,1.02],
  max:[-.30,1.53,2.51,1.40,1.02],
  backView:[.19,1.75,-2.95,1.25,1.05],
  trailSign:[-.21,2.01,2.35,1.79,1.06],
  doorHandle:[.44,1.36,2.42,1.11,1.06],
  phone:[.44,1.59,2.65,1.12,1.04],
  atticChest:[.52,1.24,2.34,.71,1.05],
  journal:[-.36,1.49,2.50,1.30,1.06],
  stove:[.44,1.35,2.48,.89,1.08],
  ice:[.18,.74,1.67,.28,1.03],
  end:[-.62,1.68,4.16,1.24,1.08],
  rescueGrip:[.41,.86,2.14,.54,1.1],
  frostDuo:[.29,1.51,3.73,1.06,1.02],
  winterPacks:[-.33,.81,1.86,.22,1.06],
  weatherGauge:[-.22,2.42,1.91,2.43,1.06],
  rangerCloth:[.55,1.31,2.78,.97,1.03],
  frostFabric:[.34,1.22,1.91,.31,1.06],
  ridgeVista:[-2.83,2.63,8.18,1.81,1.04],
  cabinVista:[4.88,5.95,10.78,2.20,1.00],
  hearthReverse:[-2.28,1.76,-1.28,1.14,1.00],
  hookReverse:[1.1,1.55,-1.85,.80,.80],
  duoReverse:[.85,1.32,-1.92,.84,1.18],
  boFace:[.60,1.22,-1.38,1.20,1.42],
  cleoFace:[-.60,1.22,-1.38,1.20,1.42],
  cleoFace2:[.95,1.20,-1.30,1.18,1.35],
  fireClose:[-.30,.88,1.55,.52,1.22],
  packsView:[2.3,1.55,-2.6,.55,.95],
  packClose:[-.35,1.20,-1.90,.45,1.10],
  sofaBack:[-1.1,1.95,3.4,.78,1.0],
  window:[1.0,1.62,2.25,1.85,1.08],
  roomScan:[2.2,1.9,4.6,1.2,.92],
  baseVista:[-1.6,2.9,9.2,1.9,.88],
  baseMid:[.8,1.75,4.3,1.05,1.05],
  gate:[-.8,1.6,4.6,1.7,.98],
  slopeVista:[-2.4,1.9,7.8,1.4,.92],
  ledgeSide:[-2.6,1.35,2.6,.95,1.1],
  trunkFront:[0,1.95,2.45,.70,1.0],
  boRev:[.95,1.50,1.55,1.20,1.45],
  cleoRev:[-.95,1.45,1.50,1.15,1.45],
  gripSide:[-2.05,1.30,.02,1.20,1.05],
  ledgeUp:[2.9,1.25,1.0,.80,1.02],
  bridgeWide:[-3.0,2.1,6.2,.9,.95],
  cuddle:[.55,1.18,-1.62,1.0,1.38],
  cuddleWide:[1.25,1.55,-2.7,.85,1.05],
  climbGrip:[.41,.86,2.14,.54,1.1],
  handoff:[.41,.86,2.14,.54,1.1],
};

function select(t) {
  const sequence = shots.find(({from,to})=>t>=from&&t<to);
  if (!sequence) throw new RangeError(`Scene at ${t.toFixed(3)}s is not available`);
  let cut=sequence.cuts.findLast(([at])=>t>=at);
  if (!cut) cut=sequence.cuts[0];
  return {sequence,cut,scene:sequence.scene(t)};
}

function targetFor(name, state) {
  const cast=state.cast.filter(a=>!a.name.startsWith('guest'));
  const leads=cast.filter(a=>a.name==='bo'||a.name==='cleo');
  const average=items=>(items=leads.length===2?leads:items,items.length)?[
    items.reduce((sum,a)=>sum+a.x,0)/items.length,items.reduce((sum,a)=>sum+a.z,0)/items.length]:[0,5.3];
  if (name==='trunkFront') return [0,6.2];
  if (name==='boRev'||name==='cleoRev'){const a=cast.find(q=>q.name===(name==='boRev'?'bo':'cleo'));if(a)return [a.x,a.z];}
  if (name==='clock') return [0,6.96];
  if (name==='window') return [-3.35,7.55];
  if (name==='packsView') return [0,4.44];
  if (name==='packClose') return [1.64,4.44];
  if (name==='fireClose') return [0,6.60];
  if (name==='gate') return [2.1,9.5];
  if (name==='roomScan') return [-1.6,6.2];
  if (name==='baseVista') return [-.6,7.0];
  if (name==='fire') return [0,6.60];
  if (name==='winterPacks') return [-1.79,5.94];
  if (name==='weatherGauge') return [.80,7.84];
  if (name==='rangerCloth') return [2.23,6.23];
  if (name==='frostFabric') return [1.16,5.58];
  if (name==='wolves') return [-2.45,7.72];
  if (name==='branch') return [-1.16,5.31];
  if (name==='trailSign') return [3.05,5.60];
  if (name==='doorHandle') return state.set==='hearth'?[-5.08,7.80]:[.28,6.38];
  if (name==='atticChest') return [0,5.92];
  if (name==='stove') return [3.1,5.93];
  if (name==='ice') return state.set==='ranger'?[1.48,5.28]:[.25,6.27];
  if (name==='journal') {
    const keeper=cast.find(a=>a.prop==='journal');
    if(keeper)return [keeper.x,keeper.z];
  }
  if (name==='phone') {
    const keeper=cast.find(a=>a.prop==='phone'||a.prop==='live');
    if(keeper)return [keeper.x,keeper.z];
  }
  const one=cast.find(a=>a.name===name);
  if(one) return [one.x,one.z];
  return average(cast);
}

function setupCamera(name, state, anchor) {
  const [horizontal,height,distance,targetHeight,lens]=cameras[name];
  const [x,z]=targetFor(name,anchor);
  if (name==='clock' && anchor.clockMelt!==undefined) {
    return perspective({eye:[x,2.30,z-2.55],at:[x,2.38,z],lens:1.15},W,H);
  }
  const focus=anchor.cast.find(a=>a.name===name);
  const face=['bo','cleo','max','tanner'].includes(name);
  const y=face&&focus?.action==='sit' ? targetHeight-.23 : targetHeight;
  const groundLie=focus?.action==='lie';
  const at=[x,groundLie?.39:y,z];
  const rearBalcony=state.set==='balcony' && distance<0;
  const eye=[x+horizontal,groundLie?.85:rearBalcony?2.23:height,z-distance];
  if(state.set==='hearth'&&Math.abs(eye[0])<1.75&&eye[2]>6.38)eye[2]=6.38;
  return perspective({eye,at,lens},W,H);
}

function wolves(c,cam,s,t) {
  if(!s.wolves) return;
  for(let i=0;i<2;i++){
    const x=-2.65+.67*i-.57*s.wolfOut;
    const p=cam.point([x,.39+.09*i,7.55+i*.36+s.wolfOut*1.5]);
    if(!p) continue;
    const h=p.ppm*.62;
    const y=p.y+Math.sin(t*2.2+i)*h*.032;
    c.save();
    c.globalAlpha=1-s.wolfOut*.58;
    disk(c,p.x,y+h*.09,h*.49,h*.25,'#1d2b42');
    disk(c,p.x+h*.34,y-h*.085,h*.25,h*.19,'#222f46');
    c.fillStyle='#222f46';
    for(const offset of [.20,.47]){
      c.beginPath();c.moveTo(p.x+h*(offset-.08),y-h*.17);
      c.lineTo(p.x+h*offset,y-h*.46);c.lineTo(p.x+h*(offset+.08),y-h*.18);c.closePath();c.fill();
    }
    for(const offset of [.27,.45]){
      glow(c,p.x+h*offset,y-h*.10,h*.125,'rgba(252,179,58,.48)');
      if (noise(Math.floor(t*2)+i*5)>.10) disk(c,p.x+h*offset,y-h*.10,h*.032,h*.021,'#ffd775');
    }
    c.restore();
  }
}

function overlay(c,t,state,text) {
  if (state.end) {
    panel(c,0,0,W,H,0,'#101e2d');
    glow(c,W/2,H*.5,510,'rgba(66,125,163,.39)');
    label(c,'小屋に入る',W*.288,H*.44,75,{color:'#ffca8f'});
    label(c,'それとも',W*.50,H*.443,36,{color:'#f2f5ed'});
    label(c,'外で凍える',W*.712,H*.44,75,{color:'#a3e2fd'});
    label(c,'君ならどうする？',W*.5,H*.592,30,{color:'#f3f5ee'});
  }
  if (state.temp) {
    const hasClk = Boolean(state.clockVisible && state.clock);
    const w = hasClk ? 568 : 286, h = 84, x = W - 32 - w, y = 26;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    const bg = c.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, 'rgba(12,24,44,.94)');
    bg.addColorStop(1, 'rgba(20,38,66,.92)');
    panel(c, x, y, w, h, 20, bg);
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(125,211,252,.62)'; c.lineWidth = 2.5;
    c.beginPath(); c.roundRect(x, y, w, h, 20); c.stroke();
    // Thermometer icon (frost blue bulb + stem)
    const tx = x + 36, ty = y + 42;
    c.strokeStyle = '#7dd3fc'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(tx, ty - 18); c.lineTo(tx, ty + 8); c.stroke();
    disk(c, tx, ty + 11, 9, 9, '#38bdf8');
    disk(c, tx - 2, ty + 9, 3, 3, '#e0f2fe');
    label(c, '外気温', x + 62, y + 25, 16, { align: 'left', color: '#94c5e8', weight: 700 });
    label(c, state.temp, x + 62, y + 56, 34, { align: 'left', color: '#7dd3fc', weight: 900 });
    if (hasClk) {
      const sepX = x + 266;
      c.strokeStyle = 'rgba(148,197,232,.32)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sepX, y + 16); c.lineTo(sepX, y + h - 16); c.stroke();
      const urgent = state.clock.startsWith('00:');
      const clkCol = urgent ? '#fb7185' : '#fbbf24';
      // Clock icon
      const cxI = sepX + 34, cyI = y + 42;
      c.strokeStyle = clkCol; c.lineWidth = 3.2;
      c.beginPath(); c.arc(cxI, cyI, 15, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(cxI, cyI); c.lineTo(cxI, cyI - 8); c.moveTo(cxI, cyI); c.lineTo(cxI + 6, cyI + 3); c.stroke();
      label(c, '残り時間', sepX + 62, y + 25, 16, { align: 'left', color: urgent ? '#fda4af' : '#fde68a', weight: 700 });
      label(c, state.clock, sepX + 62, y + 56, 34, { align: 'left', color: clkCol, weight: 900 });
    }
    c.restore();
  }
  if (state.caption) { panel(c,W/2-330,112,660,88,18,'rgba(10,18,30,.82)'); label(c,state.caption,W/2,157,54,{color:'#edf6ff'}); }
  if (state.card) {
    const {header,body,sub}=state.card;
    panel(c,400,225,1120,405,29,'#192a3e');
    c.strokeStyle='#91cfe7';c.lineWidth=4;c.strokeRect(425,249,1070,355);
    label(c,header,W*.5,310,51,{color:'#caf3ff'});
    label(c,body,W*.5,426,35,{color:'#ffdbb3'});
    label(c,sub,W*.5,523,34,{color:'#e4edf0',weight:600});
  }
  const active=text.filter(line=>line.at<=t&&line.end>=t);
  if (!active.length) return;
  const compact=active.length>1&&active.every(line=>line.text===active[0].text);
  const phrase=(compact?active[0].text:active.map(line=>line.text).join('  ')).replace(/\s+/g,' ').trim();
  // Always fit subtitles into at most 2 balanced lines with an exact centered backdrop
  let fontSize=32;
  const maxBoxW=1380;
  const measure=(str,sz)=>{ c.font=`700 ${sz}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`; return c.measureText(str).width; };
  let lines;
  if (measure(phrase,fontSize)<=1220) {
    lines=[phrase];
  } else {
    const words=Array.from(phrase);
    let best=1, bestDiff=Infinity;
    for (let i=1;i<words.length;i++) {
      const a=words.slice(0,i).join(''), b=words.slice(i).join('');
      const diff=Math.abs(a.length-b.length)+(/[、。？！…」]/u.test(b[0] ?? '')?6:0);
      if (diff<bestDiff) { bestDiff=diff; best=i; }
    }
    lines=[words.slice(0,best).join(''), words.slice(best).join('')];
    const widest=Math.max(measure(lines[0],fontSize), measure(lines[1],fontSize));
    if (widest>maxBoxW-72) fontSize=Math.max(24, Math.floor(fontSize*(maxBoxW-72)/widest));
  }
  const textW=Math.max(...lines.map(l=>measure(l,fontSize)));
  const padX=36, padY=16, lineH=Math.round(fontSize*1.36);
  const boxW=Math.min(maxBoxW, Math.max(420, Math.ceil(textW+padX*2)));
  const boxH=lines.length*lineH+padY*2;
  const boxX=(W-boxW)/2, boxY=H-34-boxH;
  panel(c,boxX,boxY,boxW,boxH,16,'rgba(9,15,23,.84)');
  lines.forEach((line,i)=>label(c,line,W/2,boxY+padY+lineH*(i+.5),fontSize,{weight:700}));
}

function rescueGrip(c,t,at=424.67,snowy=true) {
  const u=ease(clamp((t-at)/1.10));
  const x=1002-70*u,y=660-126*u;
  const sleeve=(x0,y0,x1,y1,width,color,light)=>{
    const shade=c.createLinearGradient(x1-width*.46,y1,x1+width*.78,y1-width*.8);
    shade.addColorStop(0,color);shade.addColorStop(.65,light);shade.addColorStop(1,color);
    c.strokeStyle=shade;c.lineWidth=width;c.lineCap='round';
    c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,y1+width*.22,x1,y1);c.stroke();
  };
  c.save();
  glow(c,x,y-44,385,'rgba(255,149,59,.31)');
  sleeve(2070,1083,x+24,y+31,142,'#2b3b50','#657d8d');
  openHand(c,x+22,y+32,89,-1.48,'#261f30',1,'#f2c88f');
  sleeve(-120,245,x-62,y-27,140,'#5d3f55','#956b7e');
  holdHand(c,x-9,y+12,311,.50,'#f1ded7');
  c.restore();
}

function handoff(c,t,at){
  // Bo's dark hand passes the rose curtain to Cleo's ivory hand, eyes elsewhere.
  const u=ease(clamp((t-at)/1.0)), v=ease(clamp((t-at-1.0)/.8));
  c.save();
  const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,900);g.addColorStop(0,'#5a3a30');g.addColorStop(1,'#1d1416');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  glow(c,W*.72,H*.75,520,'rgba(255,140,60,.35)');
  const fx=880+120*u-260*v, fy=560;
  c.save();c.translate(fx,fy);c.rotate(-.12+.1*v);
  const cg=c.createLinearGradient(-260,-160,260,160);cg.addColorStop(0,'#c47b90');cg.addColorStop(.5,'#b06a7f');cg.addColorStop(1,'#7a4157');
  c.fillStyle=cg;c.beginPath();c.moveTo(-250,-120);c.quadraticCurveTo(0,-170,250,-110);c.lineTo(270,150);c.quadraticCurveTo(0,190,-240,150);c.closePath();c.fill();
  c.strokeStyle='#f0c7a8';c.lineWidth=7;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(k*70,-150);c.quadraticCurveTo(k*70+20,0,k*70-10,170);c.stroke();}
  c.restore();
  c.strokeStyle='#26232d';c.lineCap='round';c.lineWidth=120;
  c.beginPath();c.moveTo(-100,700);c.quadraticCurveTo(300,640,fx-150,fy+30);c.stroke();
  holdHand(c,fx-170,fy+20,260,.1,'#221d29');
  if(u>.55){
    const k=ease(clamp((t-at-.45)/.6));
    const hx=W+200-(W+200-(fx+200))*k;
    c.strokeStyle='#efe6e2';c.lineWidth=110;
    c.beginPath();c.moveTo(W+160,420);c.quadraticCurveTo(hx+260,470,hx+60,fy-10);c.stroke();
    holdHand(c,hx+40,fy-5,240,Math.PI-.2,'#f6efec');
  }
  c.restore();
}

function fabricPickup(c,cam,t,at,ranger) {
  const anchor=ranger?[2.78,1.05,6.22]:[1.66,.095,5.55];
  const down=cam.point(anchor);
  const lift=ease(clamp((t-at-.28)/.64));
  const up=cam.point([anchor[0]-.12*lift,anchor[1]+.62*lift,anchor[2]+.12*lift]);
  if(!down||!up)return;
  const q=up.ppm,w=q*.66, x=up.x,y=up.y;
  const g=c.createLinearGradient(x-w*.6,y-w*.3,x+w*.46,y+w*.4);
  g.addColorStop(0,ranger?'#ebafc8':'#d7a7b7');
  g.addColorStop(.52,ranger?'#b96d90':'#a46d88');
  g.addColorStop(1,'#643e62');
  c.save();c.translate(x,y);c.rotate(lift*.24);
  c.fillStyle=g;c.beginPath();c.moveTo(-w*.48,w*.19);
  c.quadraticCurveTo(-w*.08,w*.26,w*.44,w*.17);
  c.lineTo(w*.38,-w*(.12+.29*lift));c.quadraticCurveTo(0,-w*.21,-w*.38,-w*.11);
  c.closePath();c.fill();
  c.strokeStyle='rgba(255,219,222,.67)';c.lineWidth=w*.016;
  for(let stitch=0;stitch<6;stitch++){
    const sx=(stitch*.135-.34)*w;
    c.beginPath();c.moveTo(sx,-w*.10);c.lineTo(sx+w*.07,w*.17);c.stroke();
  }
  if(ranger){
    disk(c,-w*.03,w*.035,w*.117,w*.069,'#eec171');
    disk(c,w*.055,-w*.031,w*.052,w*.048,'#ffcf77');
    disk(c,w*.075,-w*.04,w*.010,w*.010,'#55423f');
  }
  c.restore();
  const reach=ease(clamp((t-at)/.32));
  const hx=x+w*.27+(1-reach)*510,hy=y-w*.11-(1-reach)*330;
  const elbowX=hx+q*.36,elbowY=hy-q*.19;
  c.strokeStyle=ranger?'#343747':'#c8a9a3';c.lineCap='round';c.lineWidth=q*.118;
  c.beginPath();c.moveTo(W+40,elbowY-q*.27);c.quadraticCurveTo(elbowX+q*.093,elbowY-q*.04,elbowX,elbowY);c.stroke();
  c.strokeStyle=ranger?'#4d5360':'#e4c4bb';c.lineWidth=q*.093;
  c.beginPath();c.moveTo(elbowX,elbowY);c.quadraticCurveTo(hx+q*.16,hy-q*.008,hx,hy);c.stroke();
  holdHand(c,hx,hy,q*.32,-1.14,ranger?'#272630':'#e9d2ca');
}

export function draw(canvas,t) {
  const {sequence,cut,scene}=select(t);
  const [at,name]=cut;
  const index=sequence.cuts.indexOf(cut);
  const end=sequence.cuts[index+1]?.[0]??sequence.to;
  const anchor=sequence.scene(Math.min(end-.001,at+Math.min(.78,(end-at)*.5)));
  const cam=setupCamera(name,scene,anchor);
  const c=canvas.getContext('2d');
  const q=canvas.width/W;
  c.save();c.scale(q,q);
  drawSet(c,cam,`${at}:${name}`,scene.set,scene.light);
  const l=layer(c,cam);
  drawPractical(l,scene.set,{...scene,detail:name},t);
  if (scene.wolves) wolves(c,cam,scene,t);
  const active=dialogue.filter(line=>line.at<=t&&line.end>=t);
  const insert=['rescueGrip','climbGrip','handoff','frostFabric','rangerCloth','winterPacks','weatherGauge'].includes(name);
  if (!insert) {
    for (const a of scene.cast) drawActor(l,a,t,setLight(scene.set,scene.light),active.some(line=>line.by===a.name));
  }
  l.flush();
  if (scene.burst) {
    for(const [i,a] of scene.burst.actors.entries()){
      const p=cam.point([a.x,.8,a.z]);
      if(p) frostBurst(c,p.x,p.y,p.ppm*.64,scene.burst.age,{seed:i,tail:.89});
    }
  }
  if (scene.atChestBurst!==undefined&&scene.atChestBurst!==null){
    const p=cam.point(scene.burstAt??[0,.67,5.89]);
    if(p)frostBurst(c,p.x,p.y,p.ppm*.55,scene.atChestBurst,{seed:9});
  }
  if (scene.ring!==undefined) lightRing(c,cam,scene.ringCenter??[0,4.55],scene.ring);
  if (scene.snow) snow(c,t,scene.snow);
  if (name==='rescueGrip') rescueGrip(c,t);
  if (name==='climbGrip') rescueGrip(c,t,at+.15);
  if (name==='handoff') handoff(c,t,at);
  if(name==='frostFabric'||name==='rangerCloth')fabricPickup(c,cam,t,at,name==='rangerCloth');
  vignette(c,W,H,.29);
  overlay(c,t,scene,dialogue);
  c.restore();
}

function clipToRect(x,z,rect) {
  const [left,near,right,far]=rect;
  return Math.hypot(x-Math.max(left,Math.min(x,right)),z-Math.max(near,Math.min(z,far)));
}

export function audit(from,to) {
  const errors=[];
  const directions={};
  const walkingDirections={};
  const footfalls=[];
  const contacts=new Map();
  let lastSequence=null, minimumHeadingDot=1;
  const first=Math.round(from*fps),end=Math.round(to*fps);
  for(let f=first;f<end;f++){
    const t=f/fps;
    const {sequence,cut,scene}=select(t);
    if(sequence!==lastSequence)contacts.clear();
    lastSequence=sequence;
    const index=sequence.cuts.indexOf(cut);
    const end=sequence.cuts[index+1]?.[0]??sequence.to;
    const at=cut[0];
    const anchor=sequence.scene(Math.min(end-.001,at+Math.min(.78,(end-at)*.5)));
    const cam=setupCamera(cut[1],scene,anchor);
    for(const a of scene.cast){
      const dir=faceDirection(cam,a);
      directions[dir]=(directions[dir]??0)+1;
      if(a.route){
        walkingDirections[dir]=(walkingDirections[dir]??0)+1;
        const parallel=(a.dir[0]*a.velocity[0]+a.dir[1]*a.velocity[1])/Math.hypot(...a.velocity);
        minimumHeadingDot=Math.min(minimumHeadingDot,parallel);
        if(parallel<=0)errors.push({t,actor:a.name,object:'backwards gait'});
        const stride=a.action==='run'?RUN_STRIDE:WALK_STRIDE;
        const beat=Math.floor(a.distance/(stride*.5));
        const previous=contacts.get(a.name);
        if(beat>0&&previous!==undefined&&beat>previous)footfalls.push({at:t,actor:a.name,set:scene.set,run:a.action==='run'});
        contacts.set(a.name,beat);
      }
      if(a.blur&&a.outfit==='winter') errors.push({t, actor:a.name, object:'frost outfit'});
      if(a.outfit==='bare'&&(a.veil??1)<.95) errors.push({t, actor:a.name, object:'weak veil'});
      if(a.outfit==='frost'&&!a.blur) errors.push({t, actor:a.name, object:'missing frost veil'});
      const radius=a.action==='lie'?.25:a.name.startsWith('guest')?.20:.22;
      for(const obstacle of BOUNDS[scene.set]??[]){
        if(obstacle.when&&!scene[obstacle.when])continue;
        if(a.contact===obstacle.id)continue;
        if(a.seat!==undefined&&obstacle.seat===a.seat&&clipToRect(a.x,a.z,obstacle.rect)===0)continue;
        if(clipToRect(a.x,a.z,obstacle.rect)<radius) errors.push({t,actor:a.name,object:obstacle.id});
      }
    }
    // body-to-body spacing (seated couples and authored contact are allowed)
    if(f%6===0)for(let i=0;i<scene.cast.length;i++)for(let j=i+1;j<scene.cast.length;j++){
      const a=scene.cast[i],b=scene.cast[j];
      if(a.seat!==undefined&&b.seat!==undefined)continue;
      if(a.touch===b.name||b.touch===a.name)continue;
      const d=Math.hypot(a.x-b.x,a.z-b.z);
      if(d<.48)errors.push({t,actor:a.name,object:'person:'+b.name,d:+d.toFixed(2)});
    }
  }
  return {frames:end-first,errors,directions,walkingDirections,minimumHeadingDot,footfalls};
}
