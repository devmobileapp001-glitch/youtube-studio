// World coordinates are meters. The camera looks along +Z in the front view.
import { layer, perspective } from '../../../bo-cong-cu/component-25d/phoi-canh.mjs';
import { rr, ell, vignette } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

export { layer, perspective, vignette };
export const W = 1920;
export const H = 1080;
export const clamp = n => Math.max(0, Math.min(1, n));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const ease = u => u * u * (3 - 2 * u);
export const cyc = (n, m) => ((n % m) + m) % m;
export const noise = n => cyc(Math.sin(n * 127.1 + .19) * 43758.5453, 1);
export const sample = (keyframes, t) => {
  const index = keyframes.findIndex(([time]) => t < time);
  if (index === 0) return keyframes[0].slice(1);
  if (index === -1) return keyframes.at(-1).slice(1);
  const [a, ...from] = keyframes[index - 1];
  const [b, ...to] = keyframes[index];
  return from.map((value, axis) => lerp(value, to[axis], ramp(t, a, b)));
};

export function panel(c, x, y, w, h, radius, fill) {
  rr(c, x, y, w, h, radius);
  c.fillStyle = fill;
  c.fill();
}

export function disk(c, x, y, rx, ry, fill) {
  ell(c, x, y, rx, ry);
  c.fillStyle = fill;
  c.fill();
}

export function glow(c, x, y, radius, tint) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, tint);
  g.addColorStop(1, 'transparent');
  disk(c, x, y, radius, radius, g);
}

export function label(c, value, x, y, size, { color = '#f6f5ed', align = 'center', weight = 800 } = {}) {
  c.font = `${weight} ${size}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(value, x, y);
}

export function shadow(l, x, z, rx, rz, alpha = .24, y = .008) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const a = i * Math.PI / 8;
    return [x + rx * Math.cos(a), y, z + rz * Math.sin(a)];
  });
  l.face(points, '#18272f', { alpha });
}

export function ground(l, left, near, right, far, { y = 0, surface = 'wood' } = {}) {
  const snow = surface !== 'wood';
  const colors = surface === 'nightSnow' ? ['#536f8f','#768fa7','#a4b7ca','#7e9db7']
    : snow ? ['#a7c1d5', '#c6dae7', '#d9e9f1', '#b4cddd'] : ['#48362c', '#5b4132', '#674a35', '#543b30'];
  l.face([[left, y, near], [right, y, near], [right, y, far], [left, y, far]], colors[0], { lit: colors[3] });
  if(snow){
    for(let item=0;item<95;item++){
      const x=lerp(left+.23,right-.23,noise(item*7+2));
      const z=lerp(near+.19,far-.55,noise(item*23+11));
      const size=.10+.77*noise(item*19+51);
      const drift=Array.from({length:11},(_,k)=>{
        const a=k*Math.PI*2/11, r=size*(.62+.30*noise(item*13+k));
        return [x+Math.cos(a)*r*1.70,y+.005,z+Math.sin(a)*r*.46];
      });
      l.face(drift,colors[1+item%2],{alpha:.22+.16*noise(item+12)});
    }
    return;
  }
  const spacing = .48;
  let row = 0;
  for (let z = near; z < far; z += spacing, row++) {
    const depth = Math.min(far, z + spacing - .013);
    for (let x = left; x < right; x += 1.12) {
      const width = 1.10;
      const r = noise(row + x * 5.22);
      l.face([[x, y + .002, z], [Math.min(x + width, right), y + .002, z], [Math.min(x + width, right), y + .002, depth], [x, y + .002, depth]], colors[1 + Math.floor(r * 3)], { alpha: .75 });
    }
  }
}

export function sign(l, value, x, y, z, size, color = '#f4e2c4') {
  l.drawAt([x, y, z], p => label(l.context, value, p.x, p.y, Math.max(7, p.ppm * size), { color }));
}

export function sky(c, daylight) {
  const stops = daylight === 'night' ? ['#0b1630', '#324767', '#7192aa']
    : daylight === 'dawn' ? ['#394e7d', '#e7a391', '#f7cfab']
    : daylight === 'whiteout' ? ['#617c9d', '#b0c8de', '#e4f1f7']
    : ['#527aa5', '#99bddf', '#e1eff2'];
  const g = c.createLinearGradient(0, 0, 0, H);
  stops.forEach((stop, i) => g.addColorStop(i * .5, stop));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

export function mountainBands(c, daylight, cam) {
  const colors=daylight==='night'?[
    ['#587294','#304461','#90a4ba'],['#425d7e','#1e344d','#7896ab'],['#354f6b','#172d42','#7797b1'],
  ]:daylight==='dawn'?[
    ['#8d8ca9','#656c93','#ffe1d5'],['#727d9c','#4b5e79','#dfe4ed'],['#536f86','#314e61','#c1d7df'],
  ]:[
    ['#86a5bf','#65819c','#e3edf5'],['#678aa6','#455f7a','#d9e9f1'],['#46677c','#304d60','#c6dce9'],
  ];
  const drift=cam.eye[0]*-33;
  const shape=(points,color)=>{
    c.beginPath();
    points.forEach(([x,y],index)=>index?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=color;c.fill();
  };
  for(let range=0;range<3;range++){
    const [rock,shadow,snowCap]=colors[range];
    const baseline=740+range*131;
    const width=[305,385,515][range];
    for(let peak=-2;peak<8;peak++){
      const seed=peak*29+range*191;
      const x=peak*width+width*(.25+.50*noise(seed))+drift*(range+.7);
      const height=(440-range*32)*(.65+.53*noise(seed+.2));
      const y=baseline-height, half=width*(.64+.29*noise(seed+.5));
      const ridge=[[-1,1],[-.72,.69],[-.54,.59],[-.36,.34],[-.26,.38],[-.12,.13],[0,0],[.16,.18],[.27,.26],[.40,.48],[.58,.47],[.81,.77],[1,1]];
      const pts=coords=>coords.map(([dx,dy])=>[x+dx*half,y+dy*height]);
      const rockTone=c.createLinearGradient(0,y,0,baseline);
      rockTone.addColorStop(0,rock);rockTone.addColorStop(1,shadow);
      shape(pts(ridge),rockTone);
      shape(pts([[0,0],[.16,.18],[.27,.26],[.40,.48],[.58,.47],[.81,.77],[1,1],[.04,1],[.25,.80],[.05,.51],[.14,.34],[-.08,.27]]),shadow);
      shape(pts(ridge.slice(2,10).concat([[.25,.42],[.17,.49],[.10,.31],[.03,.37],[-.01,.22],[-.15,.55],[-.20,.42],[-.32,.67],[-.30,.47],[-.48,.65]])),snowCap);
      c.globalAlpha=.33;
      shape(pts([[0,0],[.16,.18],[.27,.26],[.40,.48],[.25,.42],[.17,.49],[.10,.31],[.03,.37],[-.01,.22]]),rock);
      c.globalAlpha=.48;
      for(let seam=0;seam<6;seam++){
        const side=seam<3?-1:1;
        const a=.16+.22*noise(seed+seam),b=.46+.40*noise(seed+19+seam);
        const dx=side*(.08+.35*noise(seed+11+seam));
        const [p1,p2,p3]=pts([[dx*.33,a],[dx,b*.77],[dx+side*.20,b]]);
        c.strokeStyle=seam%3?snowCap:shadow;
        c.lineWidth=range===0?1.6:2.1;
        c.beginPath();c.moveTo(...p1);c.lineTo(...p2);c.lineTo(...p3);c.stroke();
      }
      c.globalAlpha=1;
    }
    const haze=c.createLinearGradient(0,baseline-135,0,baseline);
    haze.addColorStop(0,'transparent');
    haze.addColorStop(1,daylight==='night'?'rgba(100,147,181,.18)':'rgba(204,225,236,.33)');
    c.fillStyle=haze;c.fillRect(0,baseline-135,W,135);
  }
}

export function snow(c, t, energy, seed = 1) {
  for (let i = 0; i < 120; i++) {
    const n = i + seed * 179;
    const layer = noise(n * 2.1);
    const x = cyc(noise(n) * (W + 160) - t * (72 + layer * 285) * energy, W + 160) - 80;
    const y = cyc(noise(n + .4) * H + t * (17 + layer * 76), H);
    const length = (2 + layer * 11) * energy;
    c.strokeStyle = `rgba(234,249,255,${(.07 + layer * .32) * Math.min(1, energy + .12)})`;
    c.lineWidth = .8 + layer * 2.7;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + length, y - length * .22); c.stroke();
  }
}

export function fire(c, x, y, h, t, energy = 1) {
  if (!energy) return;
  glow(c, x, y - h * .3, h * 1.42, `rgba(255,112,35,${.21 * energy})`);
  for (let i = 0; i < 7; i++) {
    const phase = t * (7.1 + i * .43) + i * 3.1;
    const d = Math.sin(phase);
    const dx = (i - 3) * h * .12;
    const tip = y - h * energy * (.37 + .45 * noise(i) + .14 * d);
    const g = c.createLinearGradient(0, y, 0, tip);
    g.addColorStop(0, i % 2 ? '#fff3b7' : '#ffc145');
    g.addColorStop(.67, i % 2 ? '#ff8a33' : '#ff6327');
    g.addColorStop(1, '#f75c2400');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x + dx - h * .21, y);
    c.bezierCurveTo(x + dx - h * .33, y - h * .38, x + dx + h * .16 * d, tip + h * .17, x + dx - h * .12 * d, tip);
    c.bezierCurveTo(x + dx + h * .23, tip + h * .15, x + dx + h * .27, y - h * .2, x + dx + h * .16, y);
    c.closePath(); c.fill();
  }
  for (let i = 0; i < 13; i++) {
    const a = cyc(t * (.75 + noise(i + 4)) + noise(i), 1);
    disk(c, x + (noise(i * 3) - .5) * h * (1 + a), y - h * (.45 + a * .92), 2 + noise(i) * 2, 2, `rgba(255,192,98,${(1 - a) * energy})`);
  }
}

export function frostBurst(c, x, y, h, t, { seed = 0, tail = .75 } = {}) {
  if (t < 0 || t > tail) return;
  const u = t / tail;
  const alpha = (1 - u) ** 1.25;
  glow(c, x, y, h * (1.4 + u), `rgba(113,228,255,${alpha * .52})`);
  for (let i = 0; i < 58; i++) {
    const angle = noise(i + 27 * seed) * Math.PI * 2;
    const r = h * (.15 + noise(i + seed * 31 + 5) * (1 + 1.8 * u)) * u;
    const px = x + r * Math.cos(angle);
    const py = y + r * Math.sin(angle) - u * h * .37;
    disk(c, px, py, (2 + noise(i) * 8) * (1 - .6 * u), 2 + noise(i + 6) * 4, `rgba(229,252,255,${alpha * (.26 + .65 * noise(i * 3))})`);
  }
}

// Detailed hearth fire: ember bed, barked logs, three flame layers with a hot
// core, licking tongues driven by layered noise, sparks and a smoke wisp.
const fbm = (x, k = 0) => Math.sin(x*1.7+k)*.5 + Math.sin(x*3.1+k*2.3)*.3 + Math.sin(x*5.9+k*.7)*.2;
export function fire2(c, x, y, w, t, energy = 1) {
  if (energy <= 0) return;
  const h = w * (.55 + .55*energy);
  c.save();
  // ember bed
  const bed = c.createRadialGradient(x, y, 0, x, y, w*.62);
  bed.addColorStop(0, `rgba(255,214,120,${.95*energy})`);
  bed.addColorStop(.35, `rgba(255,120,40,${.85*energy})`);
  bed.addColorStop(1, 'rgba(90,20,10,0)');
  disk(c, x, y + w*.02, w*.60, w*.11, bed);
  for (let i = 0; i < 22; i++) {
    const ex = x + (noise(i*3.3)-.5)*w*1.05, ey = y + w*(.01 + .05*noise(i+7));
    const pulse = .55 + .45*Math.sin(t*(2+noise(i)*3) + i);
    disk(c, ex, ey, w*(.012+.02*noise(i+2)), w*.010, `rgba(255,${150+90*pulse|0},${60*pulse|0},${energy*(.5+.5*pulse)})`);
  }
  // logs (crossed), bark lines and glowing ends
  const log = (x0, y0, x1, y1, r, glowEnd) => {
    const ang = Math.atan2(y1-y0, x1-x0), len = Math.hypot(x1-x0, y1-y0);
    c.save(); c.translate(x0, y0); c.rotate(ang);
    const g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#6b4430'); g.addColorStop(.5, '#3f281e'); g.addColorStop(1, '#1f1410');
    c.fillStyle = g; rr(c, 0, -r, len, r*2, r*.9); c.fill();
    c.strokeStyle = 'rgba(20,12,8,.7)'; c.lineWidth = r*.12;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(len*(.1+k*.17), -r*.8); c.lineTo(len*(.18+k*.17), r*.7); c.stroke(); }
    c.strokeStyle = `rgba(255,110,40,${.75*energy})`; c.lineWidth = r*.10;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(len*(.15+k*.2), r*.55); c.lineTo(len*(.24+k*.2), r*.2); c.stroke(); }
    if (glowEnd) { disk(c, len, 0, r*.55, r*.95, '#2a1a14'); disk(c, len, 0, r*.38, r*.7, `rgba(255,140,50,${.9*energy})`); }
    c.restore();
  };
  log(x - w*.50, y + w*.005, x + w*.44, y - w*.06, w*.075, true);
  log(x + w*.48, y + w*.01, x - w*.36, y - w*.10, w*.07, true);
  log(x - w*.30, y - w*.02, x + w*.22, y - w*.16, w*.06, false);
  c.globalCompositeOperation = 'lighter';
  glow(c, x, y - h*.35, w*1.25, `rgba(255,110,40,${.22*energy})`);
  // flame layers: outer red, mid orange, core yellow-white
  const layers = [
    { n: 9, spread: .58, tall: 1.0, cols: ['rgba(255,90,30,.85)','rgba(230,50,20,.5)','rgba(200,40,20,0)'] },
    { n: 7, spread: .42, tall: .78, cols: ['rgba(255,170,60,.95)','rgba(255,120,40,.7)','rgba(255,90,30,0)'] },
    { n: 5, spread: .26, tall: .52, cols: ['rgba(255,250,215,1)','rgba(255,215,110,.9)','rgba(255,170,60,0)'] },
  ];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) {
      const u = (i/(L.n-1) - .5)*2;
      const bx = x + u*w*L.spread;
      const flick = fbm(t*(5.5+li) + i*1.3, i + li*7);
      const tall = h*L.tall*energy*(.62 + .38*(1-Math.abs(u))) * (.82 + .28*flick);
      const sway = fbm(t*3.2 + i, li) * w*.07;
      const tipX = bx + sway*1.6, tipY = y - tall;
      const bw = w*L.spread/L.n*1.9;
      const g = c.createLinearGradient(0, y, 0, tipY);
      g.addColorStop(0, L.cols[0]); g.addColorStop(.55, L.cols[1]); g.addColorStop(1, L.cols[2]);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(bx - bw, y);
      c.bezierCurveTo(bx - bw*1.1, y - tall*.45, tipX - bw*.5 + sway, tipY + tall*.35, tipX, tipY);
      c.bezierCurveTo(tipX + bw*.5 + sway, tipY + tall*.35, bx + bw*1.1, y - tall*.45, bx + bw, y);
      c.closePath(); c.fill();
    }
  });
  // detached licks
  for (let i = 0; i < 6; i++) {
    const ph = cyc(t*1.9 + noise(i+40), 1);
    const lx = x + (noise(i+11)-.5)*w*.6 + Math.sin(t*4+i)*w*.04;
    const ly = y - h*energy*(.55 + .5*ph);
    disk(c, lx, ly, w*.035*(1-ph), w*.06*(1-ph), `rgba(255,150,50,${(1-ph)*.8*energy})`);
  }
  // sparks
  for (let i = 0; i < 18; i++) {
    const ph = cyc(t*(.55 + noise(i+3)*.6) + noise(i), 1);
    const sx = x + (noise(i*5)-.5)*w*.7 + Math.sin(ph*9 + i)*w*.08;
    const sy = y - h*.3 - ph*h*1.5;
    disk(c, sx, sy, 1.4 + noise(i)*2.2, 1.4 + noise(i)*2.2, `rgba(255,${190+60*noise(i)|0},110,${(1-ph)*energy})`);
  }
  c.globalCompositeOperation = 'source-over';
  // smoke wisp toward the flue
  for (let i = 0; i < 5; i++) {
    const ph = cyc(t*.3 + i/5, 1);
    c.globalAlpha = (1-ph)*.18*energy;
    disk(c, x + Math.sin(t*.8+i)*w*.12, y - h*(1.1 + ph*1.2), w*(.10+.2*ph), w*(.07+.12*ph), '#7d726e');
  }
  c.restore();
}

// Circular light event: floor sigil, counter-rotating dashed rings, rising
// halo, light columns and motes. cam projects world points; center = [x,z].
export function lightRing(c, cam, center, age, { radius = 1.75, floor = .02 } = {}) {
  if (age < 0 || age > 3.4) return;
  const grow = ease(clamp(age/.9));
  const fade = 1 - clamp((age-2.6)/.8);
  const flash = Math.exp(-((age-2.35)**2)/.02);
  const ring = (r, y, spin, dash, width, col) => {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = i/72*Math.PI*2 + spin;
      const p = cam.point([center[0] + Math.cos(a)*r, y, center[1] + Math.sin(a)*r]);
      if (!p) return; pts.push(p);
    }
    c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    c.setLineDash(dash); c.lineWidth = width; c.strokeStyle = col; c.stroke(); c.setLineDash([]);
  };
  c.save(); c.globalCompositeOperation = 'lighter';
  const R = radius*grow;
  // floor disc glow
  const mid = cam.point([center[0], floor, center[1]]);
  if (mid) {
    const g = c.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, mid.ppm*R*1.2);
    g.addColorStop(0, `rgba(160,235,255,${.35*fade})`); g.addColorStop(.7, `rgba(90,190,255,${.18*fade})`); g.addColorStop(1, 'rgba(60,140,255,0)');
    disk(c, mid.x, mid.y, mid.ppm*R*1.2, mid.ppm*R*.42, g);
  }
  ring(R, floor, age*.9, [], 6, `rgba(190,245,255,${.9*fade})`);
  ring(R*.86, floor, -age*1.4, [18,12], 4, `rgba(130,220,255,${.85*fade})`);
  ring(R*.70, floor, age*2.1, [4,10], 3, `rgba(230,250,255,${.8*fade})`);
  // runes on the floor ring
  for (let k = 0; k < 12; k++) {
    const a = k/12*Math.PI*2 - age*.9;
    const p = cam.point([center[0] + Math.cos(a)*R*.93, floor, center[1] + Math.sin(a)*R*.93]);
    if (p) { c.fillStyle = `rgba(220,250,255,${.9*fade})`; c.font = `700 ${Math.max(8,p.ppm*.12)}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`; c.textAlign='center'; c.fillText('✦', p.x, p.y + p.ppm*.04); }
  }
  // rising halo rings
  for (let k = 0; k < 3; k++) {
    const ph = cyc(age*.55 + k/3, 1);
    ring(R*(1 - .25*ph), floor + ph*2.3, age*(k%2?1:-1), [], 3 + 3*(1-ph), `rgba(170,235,255,${(1-ph)*.75*fade*grow})`);
  }
  // light columns
  for (let k = 0; k < 10; k++) {
    const a = k/10*Math.PI*2 + age*.4;
    const b = cam.point([center[0] + Math.cos(a)*R, floor, center[1] + Math.sin(a)*R]);
    const top = cam.point([center[0] + Math.cos(a)*R, floor + 2.6*grow, center[1] + Math.sin(a)*R]);
    if (!b || !top) continue;
    const g = c.createLinearGradient(0, b.y, 0, top.y);
    g.addColorStop(0, `rgba(180,240,255,${.55*fade})`); g.addColorStop(1, 'rgba(120,210,255,0)');
    c.strokeStyle = g; c.lineWidth = Math.max(2, b.ppm*.05); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(top.x, top.y); c.stroke();
  }
  // motes
  for (let k = 0; k < 60; k++) {
    const a = noise(k)*Math.PI*2, r = R*(.2 + .9*noise(k+5));
    const ph = cyc(age*(.4+.5*noise(k+9)) + noise(k+2), 1);
    const p = cam.point([center[0] + Math.cos(a+age*.5)*r, floor + ph*2.4, center[1] + Math.sin(a+age*.5)*r]);
    if (p) disk(c, p.x, p.y, 1.5 + 2.5*noise(k), 1.5 + 2.5*noise(k), `rgba(225,250,255,${(1-ph)*.9*fade*grow})`);
  }
  c.globalCompositeOperation = 'source-over';
  if (flash > .01) { c.fillStyle = `rgba(235,250,255,${.85*flash})`; c.fillRect(0, 0, W, H); }
  c.restore();
}
