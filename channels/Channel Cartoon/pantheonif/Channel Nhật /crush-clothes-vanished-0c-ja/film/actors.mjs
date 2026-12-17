import {
  BO, CLEO, MAX, TANNER, DIVERSE_CAST, person, personBody, anim8, pickDir8,
  poseByAngle, crowdAct, sitFit, setCanvas, crispRim, rr, drawSkirt, blinkWave,
} from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';
import { panel, disk, fire, shadow, glow, label, noise, ramp, sample, ease, cyc, lerp } from './visual.mjs';

const REN = { ...BO, hair: 'parted', hairCol: '#282632' };
const MIO = { ...CLEO, hair: 'bob', hairCol: '#2d232a', cuteBeanie: undefined, clipCol: '#e2c2ad' };
const SOTA = { ...MAX, hair: 'short', hairCol: '#352b29' };
const DAIKI = { ...TANNER, hair: 'parted', hairCol: '#35292c' };
const base = { bo: REN, cleo: MIO, max: SOTA, tanner: DAIKI };
const supportingCast = Object.entries(DIVERSE_CAST)
  .filter(([name]) => name !== 'KID')
  .map(([, preset]) => winterCloth(preset,preset.torso,preset.torsoDark,preset.cuff??'#8b9baf','#b0bdcb'));
const headMeters = { bo: .54, cleo: .51, max: .51, tanner: .53 };
const coatColors = {
  bo: ['#263b54', '#182640', '#536d84', '#d2b58c'],
  cleo: ['#a04452', '#67313d', '#c3727a', '#f2d6bf'],
  max: ['#627c5a', '#344c3c', '#96a279', '#dca56d'],
  tanner: ['#74605b', '#463c43', '#9b8077', '#a95760'],
};


function winterCloth(style, color, dark, light, accent) {
  return {
    ...style, torso: color, torsoDark: dark, sleeve: color, cuff: dark, pants: '#343d55',
    pantsDark: '#263043', pantsLight: '#67788a', shoe: '#775d4e', soleCol: '#e7dfd1',
    collar: dark, tw: .72, coatLen: .12, sleeveW: (style.sleeveW ?? .19) * 1.13,
    thighW: style === MIO ? .135 : style.thighW,
    hipGap: style === MIO ? .13 : style.hipGap,
    torsoWidth: undefined, chestFit: 0, chestLift: 0, legShade: undefined,
    deco(c, x, top, hip, w, h, f, trace, _legs, opts) {
      c.save();
      trace(c); c.clip();
      for (let k = 1; k < 5; k++) {
        const y = top + (hip - top) * k / 5;
        c.strokeStyle = dark; c.lineWidth = h * .020;
        c.beginPath(); c.moveTo(x - w, y - .025*h); c.quadraticCurveTo(x, y + .08*h, x + w, y - .025*h); c.stroke();
        c.strokeStyle = light; c.lineWidth = h * .011;
        c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + .07*h, x + w, y); c.stroke();
      }
      if (!opts?.back) {
        c.fillStyle = dark; c.fillRect(x + .19 * w * f, top, h * .028, hip - top + .12 * h);
        panel(c, x - .34 * w, top + .30*h, .17*h, .08*h, .019*h, accent);
        if (style === REN) label(c, '山', x - .26*w, top + .34*h, .057*h, { color: '#322e34' });
      }
      c.fillStyle = accent; c.fillRect(x - w, top + .12*h, w * 2, .08*h);
      c.restore();
    },
    backDeco: undefined,
  };
}

// Modesty is authored in the outfit. Frost blur is a second layer during the
// effect window. A hard cut, reflection or dropped packet cannot reveal a body.
function winterWrap(style, wrap) {
  const [color, dark, stripe] = {
    curtain: ['#3d5573','#25394f','#c7b393'],
    curtainRose: ['#a85b69','#663749','#e9c1a8'],
    quilt: ['#945b73','#593a51','#d9abb3'],
    tarp: ['#566d70','#30474e','#b7baa0'],
    quiltOuter: ['#926d79','#5b3d58','#d0bac0'],
    duck: ['#c788a0','#86475f','#f3bd74'],
    frost: ['#91b9cb','#486d87','#c6e5eb'],
  }[wrap];
  const wrapHem = (c,x,top,hip,w,h,f,trace,legs,opts) => {
    drawSkirt(c,x,hip,w,h,f,legs,{
      ...opts, waistY:hip-.18*h, waistHalf:.52, standLen:.70*h,
      flare:.54, pleats:5, pleatCol:stripe, fill:color,
    });
    c.save();
    trace(c); c.clip();
    c.strokeStyle = stripe;
    c.globalAlpha *= .52;
    c.lineWidth = h * .024;
    const stride = .14*h;
    for (let a = -3; a <= 3; a++) {
      c.beginPath();
      if (wrap === 'curtain' || wrap === 'curtainRose' || wrap === 'tarp') {
        c.moveTo(x+a*stride, top-.04*h); c.quadraticCurveTo(x+a*stride+.16*h,(top+hip)/2,x+a*stride-.10*h,hip);
      } else {
        const sy = top + (a + 1)*stride;
        c.moveTo(x-w,sy); c.lineTo(x+w,sy+w*.67); c.moveTo(x-w,sy+w*.67); c.lineTo(x+w,sy);
      }
      c.stroke();
    }
    c.restore();
    panel(c, x - w*.46, hip-.25*h,w*.92,.062*h,.025*h,stripe);
    if (wrap === 'duck' && !opts?.back) {
      disk(c,x+.12*w,top+.42*h,.09*h,.057*h,'#ffd48a');
      disk(c,x+.20*w,top+.37*h,.037*h,.037*h,'#ffd48a');
    }
  };
  return {
    ...style, torso: color, torsoDark: dark, sleeve: color, cuff: dark, collar: color,
    tw: .86, torsoWidth: undefined, chestFit: 0, chestLift: 0, coatLen:.054,
    pants:dark,pantsDark:dark,pantsLight:color,legShade:undefined,shoe:color,soleCol:dark,
    deco:wrapHem,backDeco:wrapHem,
  };
}

// Clothes gone: the body is the character's base tone (Bo all black, Cleo all
// ivory). No anatomy is drawn; a frost veil always covers chest to knees.
function bareStyle(style, name) {
  const dark = name === 'bo';
  const [tone, shade, light] = dark ? ['#25232d','#18171f','#3a3846'] : ['#f3ebe8','#ddd3d6','#fffaf8'];
  return {
    ...style, torso: tone, torsoDark: shade, sleeve: tone, cuff: null, collar: tone, collarStripe: undefined,
    pants: tone, pantsDark: shade, pantsLight: light, shoe: tone, soleCol: shade,
    legShade: { near:[shade,tone,shade], far:[shade,tone,shade] }, chestFit: 0, chestLift: 0,
    torsoWidth: undefined, tw: dark ? .70 : .60, coatLen: .04,
    thighW: dark ? (style.thighW ?? .155) : .135,
    hipGap: dark ? (style.hipGap ?? .16) : .12,
    deco: undefined,
    backDeco: undefined,
  };
}

const clothing = {};
for (const [name, style] of Object.entries(base)) {
  clothing[name] = { winter: winterCloth(style, ...coatColors[name]) };
  for (const outfit of ['curtain', 'curtainRose', 'quilt', 'tarp', 'quiltOuter', 'duck','frost']) {
    clothing[name][outfit] = winterWrap(style, outfit);
  }
  clothing[name].bare = bareStyle(style, name);
}

export const ARMS = {
  rub: { armNear:[.50,.84,.09,.07], armFar:[.53,.65,.08,.07] },
  grab: { armNear:[.86,.39,.09,.07], nearMode:'open' },
  point: { armNear:[1.19,1.02,.09,.07], nearMode:'point' },
  shield: { armNear:[.65,1.35,.09,.07], armFar:[.40,.68,.07,.06] },
  clutch: { armNear:[.50,.48,.07,.07], armFar:[.53,.69,.09,.07] },
  phone: { armNear:[.64,.88,.09,.07] },
  cup: { armNear:[.56,.51,.09,.07] },
  reachLow: { armNear:[.86,.07,.08,.09], nearMode:'open' },
  torch: { armNear:[1.16,.52,.08,.09] },
  cover: { armNear:[.62,1.62,.09,.07], armFar:[.55,1.55,.08,.07], nearMode:'open' },
  hug: { armNear:[.42,.78,.09,.07], armFar:[.48,.86,.08,.07] },
  hand: { armNear:[1.02,.30,.08,.07], nearMode:'open' },
  climb: { armNear:[1.42,1.10,.08,.07], armFar:[.62,.70,.08,.07], nearMode:'open' },
  pull: { armNear:[1.10,-.10,.08,.07], armFar:[.55,.60,.08,.07], nearMode:'open' },
  support: { armNear:[1.08,.60,.08,.07], nearMode:'open' },
  brace: { armNear:[1.25,.83,.09,.08], armFar:[.53,.98,.09,.07], nearMode:'open' },
  holdUp: { armNear:[.65,.15,.10,.06], armFar:[.62,.10,.10,.06] },
  reachUp: { armNear:[.12,-1.42,.12,.05], armFar:[1.95,.62,.08,.07], farHandMode:'open' },
  gripDown: { armNear:[.82,-.78,.08,.07], armFar:[-.05,-1.48,.12,.05], nearMode:'open' },
  warmClock: { armNear:[1.45,1.08,.12,.06], armFar:[1.35,.96,.12,.06], nearMode:'open', farHandMode:'open' },
};


// Arms rest by default (skill rule: hands hang naturally / rest on the lap).
// An authored gesture plays as a beat: on while speaking, otherwise a short
// duty cycle with eased transitions. Holds, grips, props and walking swing
// are never overridden.
const HOLD_ARMS=new Set(['torch','pull','climb','hand','cover','support','reachLow','reachUp','gripDown','holdUp','warmClock']);
const REST_STAND={armNear:[.05,-1.52,.12,.05],armFar:[.03,-1.56,.12,.05]};
const REST_SIT={armNear:[.18,-.55,.14,.1],armFar:[.12,-.62,.14,.1]};
function liveArms(a,t,talking,ordinary,seed,seated){
  const walking=a.route&&a.velocity&&Math.hypot(...a.velocity)>.005;
  if(walking&&!a.armLock) return {};
  const sway=Math.sin(t*(1.7+(seed%3)*.25)+seed*1.7)*.045;
  const sway2=Math.cos(t*(1.4+(seed%4)*.2)+seed*2.3)*.04;
  const baseRest=seated?REST_SIT:{armNear:ordinary.armNear??REST_STAND.armNear,armFar:ordinary.armFar??REST_STAND.armFar};
  const rest={
    armNear:[baseRest.armNear[0]+sway,baseRest.armNear[1]+sway2,...baseRest.armNear.slice(2)],
    armFar:[baseRest.armFar[0]-sway*.7,baseRest.armFar[1]-sway2*.7,...baseRest.armFar.slice(2)],
  };
  if(!a.arm) return rest;
  const g=ARMS[a.arm]; if(!g) return rest;
  if(HOLD_ARMS.has(a.arm)||a.prop||a.armLock){
    return {
      ...g,
      ...(g.armNear?{armNear:[g.armNear[0]+sway*.45,g.armNear[1]+sway2*.55,...g.armNear.slice(2)]}:{}),
      ...(g.armFar?{armFar:[g.armFar[0]-sway*.35,g.armFar[1]-sway2*.45,...g.armFar.slice(2)]}:{}),
    };
  }
  let w;
  if(talking) w=.78+.22*Math.sin(t*3.8+seed);
  else{
    const period=3.8+(seed%5)*.32, on=2.0;
    const u=((t+seed*1.913)%period+period)%period;
    const ramp=(x,a0,a1)=>Math.min(1,Math.max(0,(x-a0)/(a1-a0)));
    const e=x=>x*x*(3-2*x);
    w=e(ramp(u,0,.40))*(1-e(ramp(u,on,on+.40)));
  }
  const mix=(r,q)=>q?(r??q).map((v,i)=>v+((q[i]??v)-v)*w):r;
  return {
    armNear:mix(rest.armNear,g.armNear??rest.armNear),
    armFar:mix(rest.armFar,g.armFar??rest.armFar),
    ...(w>.55&&g.nearMode?{nearMode:g.nearMode}:{}),
  };
}

export function actor(name, x, z, dir, options = {}) {
  return { name, x, z, dir, action: 'idle', outfit: 'winter', ...options, ...(options.seatDir&&!options.dir?{dir:options.seatDir}:{}) };
}

export const WALK_STRIDE=.95, RUN_STRIDE=1.45;
export const WALK_SPEED=1.18, RUN_SPEED=2.75;

// Natural pacing: authored keys give the path and the start time. The walker
// covers it at a human speed with a short ease in/out, then holds at the end.
export function paced(keys,speed){
  const start=keys[0][0], end=keys.at(-1)[0];
  let total=0;const lengths=[0];
  for(let i=1;i<keys.length;i++){total+=Math.hypot(keys[i][1]-keys[i-1][1],keys[i][2]-keys[i-1][2]);lengths.push(total);}
  if(total<.02)return keys;
  const natural=total/speed+.30;
  if(natural>=end-start)return keys;
  const out=lengths.map((d,i)=>[start+natural*(d/total),keys[i][1],keys[i][2]]);
  out.push([end,keys.at(-1)[1],keys.at(-1)[2]]);
  return out;
}

export function move(name,t,keys,{dir,run=false,pace=true,...options}={}) {
  const explicitRest=dir!==undefined, rest=dir??[0,-1];
  if(pace)keys=paced(keys,run?RUN_SPEED:WALK_SPEED);
  const [x,z]=sample(keys,t);
  let distance=0, total=0, velocity=[0,0];
  const route=keys.map(([at,px,pz],index)=>{
    if(index>0){
      const [before,ax,az]=keys[index-1];
      const dx=px-ax,dz=pz-az,length=Math.hypot(dx,dz);
      distance+=length*ramp(t,before,at);
      total+=length;
      if(t>=before&&t<at) velocity=[dx/(at-before),dz/(at-before)];
    }
    return [total,px,pz];
  });
  const active=Math.hypot(...velocity)>.005;
  const floor=typeof options.floor==='function'?options.floor(z):options.floor;
  if(!active){
    // Idle before or after the route: keep facing along the path (start or
    // finish heading) unless the scene sets an explicit rest direction.
    let face=rest;
    if(!explicitRest&&keys.length>1){
      const [a,b]=t<=keys[0][0]?[keys[0],keys[1]]:[keys.at(-2),keys.at(-1)];
      const dx=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz);
      if(l>.01)face=[dx/l,dz/l];
    }
    return actor(name,x,z,face,{...options,floor});
  }
  const [sx,sz]=sample(keys,t-.11);
  const [ex,ez]=sample(keys,t+.11);
  const smooth=[ex-sx,ez-sz];
  const heading=smooth[0]*velocity[0]+smooth[1]*velocity[1]>0?smooth:velocity;
  const length=Math.hypot(...heading);
  const heading1=heading.map(n=>n/length);
  return actor(name,x,z,heading1,{...options,floor,action:run?'run':'walk',distance,route,velocity,total});
}

export function wardrobe(t,{pulse,covered,wrap,delay=0}) {
  const age=t-pulse-delay;
  const veil=ease(ramp(age,-.26,.41));
  const change=age>=.43;
  const wrapAt=covered-pulse-delay;
  return {
    outfit:age>=wrapAt?wrap:change?'frost':'winter',
    frost:age>=-1.05&&age<wrapAt+.52?{age,veil,settle:ease(ramp(age,wrapAt,wrapAt+.52))}:undefined,
    blur:change&&age<wrapAt+.52,
  };
}

function propDraw(c, grip, h, kind, t, hot, outward=1, fade=0) {
  const [x,y] = grip.grip;
  if (fade) c.globalAlpha *= Math.max(0,1-fade);
  if (kind === 'phone' || kind === 'live') {
    panel(c, x-h*.075,y-h*.23,h*.16,h*.27,h*.019,'#171d2a');
    panel(c, x-h*.06,y-h*.20,h*.128,h*.208,h*.010,'#608ba6');
    if (kind === 'live') disk(c,x+h*.035,y-h*.171,h*.020,h*.020,'#ff7469');
    return;
  }
  if (kind === 'mug') {
    panel(c,x+h*.068,y-h*.105,h*.074,h*.11,h*.029,'#e4c9a1');
    panel(c,x+h*.083,y-h*.082,h*.037,h*.063,h*.017,'#634542');
    panel(c,x-h*.10,y-h*.136,h*.20,h*.19,h*.027,'#d1a477');
    disk(c,x,y-h*.133,h*.10,h*.036,'#3f292b');
    if(hot) glow(c,x,y-h*.25,h*.11,'rgba(232,231,230,.28)');
    return;
  }
  if (kind === 'torch' || kind === 'poker') {
    c.strokeStyle = kind === 'torch' ? '#815742' : '#252e36';
    c.lineWidth = h * .085; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x-h*.10*outward,y+h*.22); c.lineTo(x+h*.34*outward,y-h*.40); c.stroke();
    if (kind === 'torch') fire(c, x+h*.34*outward, y-h*.36, h*.40, t, .95);
    else disk(c, x+h*.14, y-h*.53, h*.044, h*.042, '#fb9959');
    return;
  }
  if (kind === 'logs') {
    for (let j = 0; j < 3; j++) {
      panel(c,x-h*.31+j*h*.064,y-h*.17+j*h*.079,h*.64,h*.10,h*.035,'#78553f');
      disk(c,x+h*.30+j*h*.064,y-h*.12+j*h*.079,h*.045,h*.053,'#be9263');
    }
  } else if (kind === 'journal') {
    panel(c,x-h*.19,y-h*.18,h*.37,h*.29,h*.03,'#5e372c');
    panel(c,x-h*.135,y-h*.142,h*.288,h*.224,h*.013,'#dbc39c');
  } else if (kind === 'curtains') {
    for (let j = 0; j < 2; j++) {
      panel(c,x-h*.30+j*h*.10,y-h*.22+j*h*.07,h*.52,h*.34,h*.08,j?'#b06a7f':'#566b7c');
      c.strokeStyle=j?'#f0c7a8':'#b9a583';c.lineWidth=h*.018;
      for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-h*.24+j*h*.1+k*h*.15,y-h*.2+j*h*.07);c.lineTo(x-h*.20+j*h*.1+k*h*.15,y+h*.1+j*h*.07);c.stroke();}
    }
  } else if (kind === 'curtainOne') {
    panel(c,x-h*.24,y-h*.20,h*.46,h*.40,h*.08,'#b06a7f');
    c.strokeStyle='#f0c7a8';c.lineWidth=h*.018;
    for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-h*.17+k*h*.15,y-h*.18);c.lineTo(x-h*.13+k*h*.15,y+h*.18);c.stroke();}
  } else if (kind === 'cloth') {
    panel(c,x-h*.19,y-h*.075,.34*h,.27*h,.036*h,'#b4a08d');
  } else if (kind === 'sweater' || kind === 'coat') {
    // held up by the shoulders: body, two hanging sleeves, rib hem, knit/plaid detail
    const coat = kind === 'coat';
    const [base, dark, light] = coat ? ['#6f4a5e','#4a2f40','#9a7088'] : ['#a07c58','#77573b','#c9a57c'];
    const W = h*(coat?.46:.42), L = h*(coat?.72:.46), top = y+h*.02;
    const g = c.createLinearGradient(x-W/2,0,x+W/2,0);
    g.addColorStop(0,dark); g.addColorStop(.45,light); g.addColorStop(1,dark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x-W*.30,top); c.lineTo(x+W*.30,top);
    c.lineTo(x+W*.52,top+h*.08); c.lineTo(x+W*.50,top+L); c.lineTo(x-W*.50,top+L); c.lineTo(x-W*.52,top+h*.08);
    c.closePath(); c.fill();
    for (const sd of [-1,1]) {           // sleeves
      c.fillStyle = sd<0 ? dark : base;
      c.beginPath();
      c.moveTo(x+sd*W*.50,top+h*.06); c.lineTo(x+sd*W*.70,top+L*.85); c.lineTo(x+sd*W*.56,top+L*.88); c.lineTo(x+sd*W*.44,top+h*.20);
      c.closePath(); c.fill();
      panel(c,x+sd*W*.63-h*.05,top+L*.82,h*.10,h*.06,h*.02,dark);
    }
    c.fillStyle = dark; c.beginPath(); c.ellipse(x,top+h*.01,W*.20,h*.045,0,0,Math.PI); c.fill(); // neckline
    c.strokeStyle = coat ? 'rgba(255,220,235,.35)' : 'rgba(80,55,35,.55)'; c.lineWidth = h*.014;
    if (coat) {
      for (let k=1;k<4;k++){c.beginPath();c.moveTo(x-W*.5,top+L*k/4);c.lineTo(x+W*.5,top+L*k/4);c.stroke();}
      for (let k=-1;k<=1;k++){c.beginPath();c.moveTo(x+k*W*.25,top+h*.05);c.lineTo(x+k*W*.25,top+L);c.stroke();}
      for (let k=0;k<3;k++) disk(c,x+W*.08,top+L*(.25+k*.2),h*.018,h*.018,'#e9d3a7');
    } else {
      for (let k=-2;k<=2;k++){c.beginPath();for(let j=0;j<=6;j++){const yy=top+h*.06+j*(L-h*.1)/6;c.lineTo(x+k*W*.18+(j%2?h*.018:-h*.018),yy);}c.stroke();}
      panel(c,x-W*.5,top+L-h*.07,W,h*.07,h*.02,dark);
    }
  }
}

export function faceDirection(cam, a) {
  const [dx,dz]=a.dir;
  if(!a.route){
    const here=cam.toView([a.x,0,a.z]);
    const forward=cam.toView([a.x+dx,0,a.z+dz]);
    return a.view??pickDir8(forward[0]-here[0],forward[2]-here[2],{action:a.action});
  }
  const [ex,,ez]=cam.eye;
  const ox=a.x-ex,oz=a.z-ez;
  const radial=Math.max(.05,Math.hypot(ox,oz));
  return pickDir8((dx*oz-dz*ox)/radial,(dx*ox+dz*oz)/radial,{action:a.action});
}

function bareVeil(g, rig, pixels, cx, cy, t, dark, strength) {
  // Heavy frosted veil starting high at the shoulders/collarbone down through the body.
  const top = rig.torsoBox.top + (rig.shift ?? 0) - .06*pixels;
  const bottom = g.canvas.height;
  if (bottom <= top) return;
  const w = g.canvas.width, hgt = Math.ceil(bottom - top);
  const feather = .15*pixels;
  const src = new OffscreenCanvas(w, hgt); src.getContext('2d').drawImage(g.canvas, 0, top, w, hgt, 0, 0, w, hgt);
  const soft = new OffscreenCanvas(w, hgt); const k = soft.getContext('2d');
  const blurPx = Math.max(12, pixels*.21*strength);
  k.filter = `blur(${blurPx}px)`; k.drawImage(src, 0, 0);
  k.drawImage(soft, 0, 0); k.filter = 'none';
  k.globalCompositeOperation = 'destination-in';
  const m = k.createLinearGradient(0, 0, 0, feather); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)');
  k.fillStyle = m; k.fillRect(0, 0, w, hgt);
  g.save();
  // remove the sharp body under the feathered zone, keep head/neck crisp above
  g.globalCompositeOperation = 'destination-out';
  const cut = g.createLinearGradient(0, top, 0, top + feather); cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = cut; g.fillRect(0, top, w, hgt);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(soft, 0, top);
  g.beginPath(); g.rect(cx - 1.15*pixels, top + feather*.35, 2.30*pixels, bottom - top); g.clip();
  g.filter = `blur(${Math.max(10, pixels*.18)}px)`;
  const mist = dark ? '115,148,188' : '238,244,252';
  for (let band = 0; band < 10; band++) {
    const y = lerp(top + .14*pixels, bottom - .08*pixels, band/9);
    const drift = Math.sin(t*2.2 + band*1.9)*pixels*.08;
    disk(g, cx + drift, y, (.42 + .16*noise(band+4))*pixels, pixels*(.14+.07*noise(band+9)), `rgba(${mist},${(.34+.14*noise(band))*strength})`);
  }
  g.filter = 'none';
  for (let s = 0; s < 12; s++) {
    const ph = cyc(t*.35 + noise(s+30), 1);
    g.globalAlpha = (1-ph)*.65*strength;
    disk(g, cx + (noise(s+3)-.5)*1.3*pixels, lerp(bottom, top + feather, ph), pixels*.012, pixels*.012, '#e6fbff');
  }
  g.restore();
}

function emote(g, kind, rig, pixels, t, back) {
  const [rx, ry] = rig.head;
  const top = ry + (rig.shift ?? 0) - .66*pixels;
  g.save();
  if (kind === '!' || kind === '!!') {
    const n = kind.length;
    for (let i = 0; i < n; i++) {
      const x = rx + (i - (n-1)/2)*.17*pixels, bob = Math.sin(t*14+i)*pixels*.02;
      g.fillStyle = '#ffdf5c'; g.strokeStyle = '#3b2a1f'; g.lineWidth = pixels*.03;
      g.beginPath(); g.moveTo(x-.045*pixels, top-.28*pixels+bob); g.lineTo(x+.045*pixels, top-.28*pixels+bob); g.lineTo(x+.02*pixels, top-.02*pixels+bob); g.lineTo(x-.02*pixels, top-.02*pixels+bob); g.closePath(); g.stroke(); g.fill();
      disk(g, x, top+.06*pixels+bob, .035*pixels, .035*pixels, '#ffdf5c');
    }
  } else if (kind === 'steam') {
    for (let i = 0; i < 4; i++) {
      const ph = cyc(t*1.6 + i*.25, 1), side = i%2 ? 1 : -1;
      g.globalAlpha = (1-ph)*.8;
      disk(g, rx + side*(.22+.12*ph)*pixels, top + .25*pixels - ph*.35*pixels, (.06+.07*ph)*pixels, (.05+.05*ph)*pixels, '#ffffff');
    }
  } else if (kind === 'sweat') {
    const x = rx + .36*pixels, y = ry - .18*pixels + cyc(t*1.2,1)*.10*pixels;
    g.fillStyle = '#9fdcff'; g.beginPath(); g.moveTo(x, y-.07*pixels); g.quadraticCurveTo(x+.05*pixels, y, x, y+.04*pixels); g.quadraticCurveTo(x-.05*pixels, y, x, y-.07*pixels); g.fill();
  } else if (kind === 'zzz') {
    for (let i = 0; i < 3; i++) {
      const ph = cyc(t*.45 + i/3, 1);
      g.globalAlpha = Math.sin(ph*Math.PI);
      label(g, 'z', rx + (.20+.22*ph)*pixels, top + .10*pixels - ph*.45*pixels, (.10+.10*ph)*pixels, { color:'#dfe9ff' });
    }
  } else if (kind === 'heart') {
    const ph = cyc(t*.6, 1); g.globalAlpha = Math.sin(ph*Math.PI);
    label(g, '♥', rx + .30*pixels, top + .1*pixels - ph*.2*pixels, .2*pixels, { color:'#ff7a9a' });
  }
  g.restore();
}

const sprites = new Map();
export function drawActor(l, a, t, light, talking) {
  const c = l.context;
  const groundY = a.floor ?? 0;
  const foot = l.camera.point([a.x,groundY,a.z]);
  if (!foot || foot.depth < .55 || foot.x < -470 || foot.x > 2390) return;
  const isSeated = a.seat !== undefined;
  const bodyDir = isSeated && a.seatDir
    ? faceDirection(l.camera, { ...a, dir: a.seatDir })
    : faceDirection(l.camera, a);
  const headDir = isSeated && a.seatDir ? faceDirection(l.camera, a) : bodyDir;
  const h = (headMeters[a.name] ?? .48) * (a.size ?? 1);
  const preset = clothing[a.name]?.[a.outfit] ?? a.design ?? supportingCast[(a.seed ?? 0) % supportingCast.length];
  const pixels = (preset.sizeScale ?? 1) * h * foot.ppm;
  if (pixels < 12) return;

  const w = Math.ceil((pixels * 5.5 + 32)/64)*64;
  const ht = Math.ceil((pixels * 6.25 + 36)/64)*64;
  const previous = sprites.get(a.name);
  const sprite = previous?.width === w && previous.height === ht ? previous : new OffscreenCanvas(w, ht);
  sprites.set(a.name,sprite);
  const g = sprite.getContext('2d');
  g.clearRect(0,0,w,ht);
  const s = { ...preset, H:pixels, sizeScale:1 };
  const seed = a.seed ?? {bo:3,cleo:8,max:11,tanner:19}[a.name] ?? 1;
  const run = a.action === 'run';
  const cx = w/2;
  const cy = pixels*4.36;
  const seatPt = isSeated ? l.camera.point([a.x, a.seat, a.z]) : null;
  const seatHeightPx = isSeated
    ? Math.max(pixels * .42, Math.min(pixels * 1.05, seatPt ? (foot.y - seatPt.y) : pixels * .72))
    : undefined;
  const seatY = isSeated ? (cy - seatHeightPx) : undefined;
  const edge = a.route ? ease(Math.min(1, a.distance / .26, Math.max(0, (a.total - a.distance) / .26))) : 1;
  const ordinary = anim8(isSeated ? 'sit' : a.action, bodyDir, a.route ? a.distance : t, {
    S: s, seed,
    speed: Math.PI * 2 / (run ? RUN_STRIDE : WALK_STRIDE),
    amp: a.route ? (.35 + .65 * edge) : undefined,
    seatY, groundY: cy, seatHeight: seatHeightPx,
    expr: talking ? 'talk' : (a.expr ?? 'calm'),
  });
  if (isSeated && headDir !== bodyDir) {
    const headBase = anim8('idle', headDir, t, { S: s, seed });
    if (!headBase.back && !ordinary.back) {
      ordinary.headTurn = headBase.headTurn;
      ordinary.look = headBase.look;
    }
  }
  const custom = a.pose ? poseByAngle(a.pose, bodyDir, t, { dir: ordinary.f }) : {};
  const originX = foot.x - cx + (a.shiver ? Math.sin(t*47+seed)*pixels*.010*a.shiver : 0);
  const tilt = a.tilt ?? 0;
  const fallPivot = cy - 1.95*pixels;
  const fallDrop = Math.max(0, (1.95*(1-Math.cos(tilt))-.20*Math.abs(Math.sin(tilt)))*pixels);
  const originY = foot.y - cy + fallDrop;
  const other = a.torchAvoid && l.camera.point([a.torchAvoid[0], groundY, a.torchAvoid[1]]);
  const torchSide = other ? (other.x >= foot.x ? -1 : 1) : null;
  const farSide = ordinary.back && Math.abs(ordinary.turn) >= .22 ? -ordinary.f : ordinary.f;
  const useFar = torchSide === null ? a.propFar : torchSide === farSide;
  const carry = [1.18,.50,.92,1.06], free = [.16,-1.25,.16,.19];
  const pose = torchSide === null ? liveArms(a, t, talking, ordinary, seed, isSeated) : {
    armL:undefined, armR:undefined, armNear:useFar?free:carry, armFar:useFar?carry:free,
  };
  const grip = a.prop ? (ctx, hand, d) => propDraw(ctx, hand, d, a.prop, t, true, torchSide ?? 1, a.propFade ?? 0) : undefined;
  const liveSway = (!a.route && a.action !== 'lie')
    ? Math.sin(t * (1.45 + (seed % 4) * .20) + seed * 2.1) * (talking ? .032 : .020)
    : 0;
  const headDrift = (!a.route && !ordinary.back && a.action !== 'lie')
    ? Math.sin(t * (.75 + (seed % 3) * .18) + seed * 3.1) * (talking ? .08 : .14)
    : 0;
  const headNod = (!ordinary.back && a.action !== 'lie')
    ? (talking ? .045 * Math.sin(t * 5.2 + seed) : .022 * Math.sin(t * 1.2 + seed * 1.7))
    : 0;
  const p = {
    ...ordinary, ...custom, ...pose,
    blink: a.eyesClosed ? 1 : blinkWave(t, seed),
    x: cx, y: cy,
    ...(seatY !== undefined ? { seatY } : {}),
    headTurn: (ordinary.headTurn ?? ordinary.turn ?? 0) + headDrift,
    down: (ordinary.down ?? 0) + headNod,
    expr: talking ? 'talk' : (a.expr ?? ordinary.expr),
    mouthOpen: talking ? .36 + .42 * Math.abs(Math.sin(t*15.5)) : 0,
    torsoRot: (a.lean ?? custom.torsoRot ?? ordinary.torsoRot ?? 0) + liveSway,
    ...(a.tilt ? { bodyRot: 0 } : {}),
    prop: a.prop === 'torch' && useFar ? undefined : grip,
    farProp: a.prop === 'torch' && useFar ? grip : undefined,
  };
  setCanvas(w, ht);
  const rig = person(g, s, p);
  if (a.blur === true) {
    const top = rig.torsoBox.top + (rig.shift ?? 0) - .04*pixels;
    g.save();
    g.beginPath();
    g.rect(cx - 1.10*pixels, top, 2.20*pixels, cy - top + .16*pixels);
    g.clip();
    const strength=1-(a.frost?.settle??0);
    g.globalAlpha=strength;
    g.filter = `blur(${Math.max(12,pixels*.19)}px)`;
    panel(g,cx-.68*pixels,top+.01*pixels,1.36*pixels,cy-top+.12*pixels,.45*pixels,'rgba(148,198,224,.98)');
    for(let band=0;band<10;band++){
      const y=lerp(top+.10*pixels,cy-.08*pixels,band/9);
      const drift=Math.sin(t*3.4+band*1.7)*pixels*.13;
      const spread=(.52+.26*noise(band+11))*pixels;
      disk(g,cx+drift,y,spread,pixels*(.14+.14*noise(band)),'rgba(222,248,255,.78)');
    }
    g.restore();
  }
  if(a.frost){
    const {age,veil,settle}=a.frost;
    const top=rig.torsoBox.top+(rig.shift??0);
    const start=top+pixels*.19;
    const wave=ramp(age,-.9,.56);
    const y=lerp(start,cy-.08*pixels,wave);
    const light=(1-settle)*(.34+.3*Math.sin(wave*Math.PI));
    g.save();
    g.globalAlpha=light;
    glow(g,cx,y,pixels*.89,'rgba(122,231,255,.90)');
    g.strokeStyle='#c6f7ff';
    g.lineWidth=pixels*.016;
    for(let spark=0;spark<22;spark++){
      const phase=cyc(Math.max(0,age+.95)*(.49+noise(spark)*.70)+noise(spark+83),1);
      const px=cx+(noise(spark+35)-.5)*pixels*(1.05+phase*1.69);
      const py=y+(noise(spark+110)-.38)*pixels*.40-phase*pixels*.42;
      const length=(.02+noise(spark+50)*.045)*pixels*(1-phase+.15);
      g.beginPath();g.moveTo(px-length,py);g.lineTo(px,py-length*.68);g.lineTo(px+length,py);g.lineTo(px,py+length*.68);g.closePath();g.stroke();
    }
    g.restore();
    if(a.outfit==='winter'&&veil>0){
      g.globalAlpha=veil*.57;
      glow(g,cx,start+pixels*.61,pixels*.83,'rgba(158,230,252,.83)');
      g.globalAlpha=1;
    }
  }

  if (a.backpack && !isSeated && a.outfit === 'winter' && ordinary.back) {
    const packTop = rig.torsoBox.top + (rig.shift ?? 0) + (p.yOff ?? 0) + .20 * pixels;
    panel(g, cx - .35*pixels, packTop, .70*pixels, .68*pixels, .15*pixels, '#324653');
    panel(g, cx - .27*pixels, packTop + .34*pixels, .55*pixels, .29*pixels, .075*pixels, '#729299');
    panel(g, cx - .225*pixels, packTop + .47*pixels, .45*pixels, .028*pixels, .010*pixels, '#bec5aa');
  }
  if (a.outfit === 'bare') bareVeil(g, rig, pixels, cx, cy, t, a.name === 'bo', a.veil ?? 1);
  const withHeadTransform = (fn) => {
    g.save();
    if (p.yOff) g.translate(0, p.yOff);
    if (p.bodyRot) {
      g.translate(p.x, p.y);
      g.rotate(p.bodyRot);
      g.translate(-p.x, -p.y);
    }
    if (rig.shift) g.translate(0, rig.shift);
    const hipX = p.hipX || 0, tRot = p.torsoRot || 0;
    if (Math.abs(tRot) > 1e-4 || Math.abs(hipX) > 1e-4) {
      g.translate(rig.torsoBox.cx + hipX, rig.torsoBox.hip);
      if (tRot) g.rotate(tRot);
      g.translate(-rig.torsoBox.cx, -rig.torsoBox.hip);
    }
    fn();
    g.restore();
  };
  const rawTurn = p.turn ?? 0;
  const rawHeadTurn = Math.max(-1, Math.min(1, p.headTurn ?? rawTurn));
  const faceYaw = Math.max(-1, Math.min(1, (p.look ?? .58) * rawHeadTurn + (p.gaze ?? 0)));
  const faceDown = p.down || 0;
  if (a.flush && !ordinary.back) {
    withHeadTransform(() => {
      const [rx, ry] = rig.head, R = rig.R;
      const k = typeof a.flush === 'number' ? a.flush : 1;
      const fx = rx + faceYaw * R * .38, fy = ry + faceDown * R * .22;
      const tint = a.name === 'bo' ? '255,92,120' : '238,96,128';
      g.save();
      g.beginPath(); g.arc(rx, ry, R * .97, 0, Math.PI * 2); g.clip();
      for (const sd of [-1, 1]) {
        const farAmt = Math.min(1, Math.max(0, -sd * faceYaw / .35));
        const sq = lerp(1, .7, farAmt), sp = lerp(1, .8, farAmt);
        const cxCheek = fx + sd * R * .35 * sp;
        const cyCheek = fy + R * .23;
        const rad = R * (.22 + .07 * Math.min(1.5, k - .6)) * sq;
        glow(g, cxCheek, cyCheek, rad, `rgba(${tint},${Math.min(.92, .56 * k)})`);
        if (k > 1.4) {
          g.save();
          g.strokeStyle = `rgba(214,70,104,${Math.min(.75, .48 * (k - 1))})`;
          g.lineWidth = Math.max(1, R * .034); g.lineCap = 'round';
          for (let n = -1; n <= 1; n++) {
            const bx = cxCheek + n * R * .065 * sq, by = cyCheek - R * .02;
            g.beginPath(); g.moveTo(bx - R * .025, by); g.lineTo(bx + R * .025, by + R * .07); g.stroke();
          }
          g.restore();
        }
      }
      g.restore();
    });
  }
  if (a.nosebleed && !ordinary.back) {
    withHeadTransform(() => {
      const [rx, ry] = rig.head, R = rig.R;
      const u = Math.min(1, a.nosebleed);
      const nx = rx + faceYaw * R * .40, ny = ry + faceDown * R * .22 + R * .18;
      g.save();
      g.beginPath(); g.arc(rx, ry, R * .97, 0, Math.PI * 2); g.clip();
      g.lineCap = 'round';
      for (const side of [-1, 1]) {
        const sx = nx + side * R * .075, len = R * (.12 + .26 * u) * (side > 0 ? 1 : .82);
        const grad = g.createLinearGradient(sx, ny, sx, ny + len);
        grad.addColorStop(0, '#ff4057'); grad.addColorStop(1, '#c3122e');
        g.strokeStyle = grad; g.lineWidth = Math.max(1.2, R * .062);
        g.beginPath(); g.moveTo(sx, ny); g.quadraticCurveTo(sx + side * R * .02, ny + len * .6, sx, ny + len); g.stroke();
        disk(g, sx, ny + len + R * .02, R * .044, R * .055, '#d21835');
      }
      g.restore();
    });
  }
  if (a.emote) withHeadTransform(() => emote(g, a.emote, { ...rig, shift: 0 }, pixels, t, ordinary.back));
  shadow(l, a.x, a.z, .33*h, .23*h, isSeated ? .17 : .28, .009 + groundY);
  let sortZ = a.z;
  if (a.belowEdge !== undefined && l.camera.eye[2] > a.belowEdge && a.z < a.belowEdge && (a.floor ?? 0) < .2) sortZ = a.z - 6;
  l.drawAt([a.x, isSeated ? a.seat : groundY + .57, sortZ], () => {
    c.save();
    c.translate(originX,originY);
    if (tilt) {
      c.translate(cx,fallPivot);
      c.rotate(tilt);
      c.translate(-cx,-fallPivot);
    }
    crispRim(c,sprite,{ col:light, alpha:.74, ox:-2.2, oy:-1.4, backOx:1.6, backOy:1.2, backCol:'rgba(119,164,195,.22)' });
    c.drawImage(sprite,0,0);
    c.restore();
  });
  setCanvas(1920,1080);
}

export function guests(count,t,variant) {
  // 3-tier depth layout (near / mid / far), natural conversational clusters, no flat lineup.
  const yard = [
    [-4.65, 5.45], [-3.25, 5.15], [2.85, 5.20], [4.45, 5.45],
    [-4.80, 4.10], [-3.55, 3.65], [3.10, 3.85], [4.75, 4.25],
    [-2.45, 5.85], [2.45, 5.85],
  ];
  const stationRoom = [
    [-4.65, 6.75], [-3.95, 7.55], [-4.55, 5.45], [.55, 7.45],
    [1.35, 6.85], [-.15, 6.25], [3.60, 7.25], [4.55, 6.85],
  ];
  const roles = ['phone', 'chat', 'wait', 'phone', 'chat', 'rub', 'cup', 'chat'];
  return Array.from({length:count},(_,i) => {
    const seed = i + 10 * variant;
    const role = roles[i % roles.length];
    const act = crowdAct(role === 'rub' || role === 'cup' ? 'wait' : role, t, seed);
    const x = (i%7)*1.58 - 4.8 + .20*noise(seed);
    const z = 7.52 + Math.floor(i/7)*1.7 + .47*noise(seed+7);
    const [gx, gz] = variant === 2 ? yard[i % yard.length] : variant === 3 ? stationRoom[i % stationRoom.length] : [x, z];
    // Face toward the cabin door / action center in frontyard, or natural pairs in ranger station
    let dir;
    if (variant === 2) {
      const dx = 0 - gx, dz = 6.2 - gz, len = Math.hypot(dx, dz) || 1;
      dir = [dx / len, dz / len];
    } else {
      dir = [i % 2 ? .55 : -.55, -.82];
    }
    const arm = role === 'phone' ? 'phone' : role === 'cup' ? 'cup' : role === 'rub' ? 'rub' : (i % 4 === 1 ? 'point' : undefined);
    const prop = role === 'phone' ? 'phone' : role === 'cup' ? 'mug' : undefined;
    return actor(`guest${i}`, gx, gz, dir, {
      seed, design: supportingCast[i % supportingCast.length],
      expr: act.expr ?? 'calm',
      size: .88 + .15 * noise(seed + 23),
      arm, prop,
    });
  });
}
