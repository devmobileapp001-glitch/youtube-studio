// 2.5D stage coordinate system in meters (x horizontal, y elevation, z depth) for Crush Succubus.
import { perspective, layer } from '../../../bo-cong-cu/component-25d/phoi-canh.mjs';
import { rr, ell, vignette } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

export { perspective, layer };
export const W = 1920, H = 1080;
export const clamp = n => Math.max(0, Math.min(1, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const cue = (t, a, b) => ease(ramp(t, a, b));
export const pulse = (t, a, b, c, d) => cue(t, a, b) * (1 - cue(t, c, d));
export const mixPoint = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

export function rect(c, x, y, w, h, r, fill) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); }
export function oval(c, x, y, rx, ry, fill) { ell(c, x, y, rx, ry); c.fillStyle = fill; c.fill(); }
export function text(c, s, x, y, size, fill = '#faf1e2', align = 'center', weight = 700, baseline = 'alphabetic') {
  c.font = `${weight} ${size}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`;
  c.textAlign = align;
  c.textBaseline = baseline;
  c.fillStyle = fill;
  c.fillText(s, x, y);
}
export function polygon(c, pts, fill) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (const p of pts.slice(1)) c.lineTo(...p);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
export function grad(c, x, y, X, Y, a, b) {
  const g = c.createLinearGradient(x, y, X, Y);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
export function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'transparent');
  oval(c, x, y, r, r, g);
}
export function sign(l, s, x, y, z, width, tone = '#f9d5a0') {
  l.drawAt([x, y, z], p => text(l.context, s, p.x, p.y, width * p.ppm, tone, 'center', 800, 'middle'));
}
export function shadow(l, x, z, rx = .5, rz = .28, alpha = .26) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12;
    return [x + Math.cos(a) * rx, .006, z + Math.sin(a) * rz];
  });
  l.face(pts, `rgba(14,15,22,${alpha})`, { bias: .05 });
}

export function plankFloor(l, x0, z0, x1, z1, { base = '#50393c', kind = 'wood', step = .52, cols } = {}) {
  l.face([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], base, { lit: '#98888a' });
  if (kind === 'tile') {
    const pal = cols ?? ['#b5a89c', '#988b82', '#a89b91', '#c4b8ac'];
    let j = 0;
    for (let z = z0; z < z1; z += step, j++) {
      let i = 0;
      for (let x = x0; x < x1; x += step, i++) {
        const Z = Math.min(z + step - .014, z1), X = Math.min(x + step - .014, x1);
        l.face([[x, .003, z], [X, .003, z], [X, .003, Z], [x, .003, Z]], pal[(i + j) % pal.length], { lit: j % 2 ? '#c9bdb2' : undefined });
      }
    }
  } else if (kind === 'concrete') {
    for (let z = z0 + .5; z < z1; z += 1.1) {
      l.line([x0, .006, z], [x1, .006, z], 'rgba(40,48,60,0.22)', .014);
    }
    for (let x = x0 + .6; x < x1; x += 1.4) {
      l.line([x, .006, z0], [x, .006, z1], 'rgba(40,48,60,0.18)', .012);
    }
  } else {
    for (let z = z0 + .2; z < z1; z += step) {
      l.line([x0, .006, z], [x1, .006, z], 'rgba(42,30,24,0.34)', .010);
      for (let x = x0 + (Math.floor(z * 7) % 4) * .35; x < x1; x += 2.0) {
        l.line([x, .006, z], [x, .006, Math.min(z + step, z1)], 'rgba(42,30,24,0.25)', .010);
      }
    }
  }
}

export function panel(l, x, X, z, y, Y, col, depth = .05) {
  l.box([x, z, X, z + depth], y, Y, col);
}

export function windowWall(l, x, X, z, y, Y, day = true) {
  panel(l, x - .07, X + .07, z + .025, y - .07, Y + .07, '#3f394a', .075);
  const glass = day ? '#9fd0e8' : '#233a52';
  l.face([[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]], glass, { lit: day ? '#f4ecd8' : '#547798' });
  const span = X - x, h = Y - y;
  // Distant trees/buildings silhouette outside window
  for (let i = 0; i < 7; i++) {
    const q = x + span * (i + .14) / 7, wid = span / 10, tall = h * (.22 + (i * 37 % 42) / 100);
    panel(l, q, q + wid, z - .02, y, y + tall, day ? '#7ca38f' : '#354a69', .005);
  }
  const reflection = (u, w) => l.face([[x + span * u, y, z - .045], [x + span * (u + w), y, z - .045],
    [x + span * (u + w + .24), Y, z - .045], [x + span * (u + .24), Y, z - .045]], '#ffffff', { alpha: .22 });
  reflection(.05, .13);
  reflection(.28, .06);
  reflection(.56, .14);
  for (let i = 0; i <= 3; i++) panel(l, x + span * i / 3 - .022, x + span * i / 3 + .022, z - .085, y - .04, Y + .04, '#564d61', .06);
  panel(l, x - .06, X + .06, z - .085, y - .05, y + .015, '#5e5368', .07);
  panel(l, x - .06, X + .06, z - .08, Y - .015, Y + .045, '#5e5368', .07);
}

export function plant(l, x, z, scale = 1) {
  const s = scale;
  l.box([x - .19 * s, z - .18 * s, x + .19 * s, z + .18 * s], 0, .34 * s, '#8a6b5e');
  l.box([x - .21 * s, z - .19 * s, x + .21 * s, z + .19 * s], .29 * s, .34 * s, '#b08670');
  l.drawAt([x, .55 * s, z], p => {
    const c = l.context, k = p.ppm * s;
    c.save(); c.translate(p.x, p.y); c.scale(k, k);
    for (let i = 0; i < 7; i++) {
      const a = -1.45 + i * .46;
      c.rotate(a); oval(c, 0, -.17, .09, .20, i % 2 ? '#4d7a5e' : '#6b9972'); c.rotate(-a);
    }
    c.restore();
  });
}

export function pendant(l, x, z, y = 2.55, tone = '#d9a46c') {
  l.line([x, y, z], [x, 3.45, z], '#49414d', .025);
  l.drawAt([x, y, z], p => {
    const c = l.context, k = p.ppm;
    glow(c, p.x, p.y + 4, k * .88, 'rgba(255,222,162,0.34)');
    polygon(c, [[p.x - k * .24, p.y], [p.x - k * .14, p.y - k * .16], [p.x + k * .14, p.y - k * .16], [p.x + k * .24, p.y]], tone);
    oval(c, p.x, p.y, k * .24, k * .034, '#f0d2a4');
    oval(c, p.x, p.y + 1, k * .18, k * .018, '#fff2cf');
  });
}

export function worktable(l, { x = 0, z = 4, w = 2.0, d = .82, h = .78, color = '#9c6e50', legCol = '#58443c' } = {}) {
  const X = x + w / 2, Z = z + d / 2, a = x - w / 2, b = z - d / 2;
  shadow(l, x, z, w * .48, d * .62, .22);
  for (const i of [a + .08, X - .145]) for (const j of [b + .06, Z - .135]) {
    l.box([i, j, i + .065, j + .065], 0, h - .05, legCol);
  }
  l.box([a, b, X, Z], h - .09, h - .05, '#6b4a39');
  l.box([a - .025, b - .025, X + .025, Z + .025], h - .052, h, color);
}

export function seat(l, { x, z, dir = 1, y = .46, w = .56, d = .52, color = '#785042', facing = 'side' }) {
  const a = x - d / 2, b = z - w / 2, X = x + d / 2, Z = z + w / 2;
  // 4 sturdy chair legs grounded cleanly at y=0
  for (const u of [a + .045, X - .095]) for (const v of [b + .045, Z - .095]) {
    l.box([u, v, u + .046, v + .046], 0, y - .04, '#4a3836');
  }
  // Seat cushion slab at y
  l.box([a, b, X, Z], y - .058, y, color);
  if (facing === 'front') {
    // Chair facing forward (-z toward camera): backrest sits cleanly BEHIND the seated person at Z!
    const backZ = Z - .03;
    for (const u of [a + .045, X - .095]) l.box([u, backZ - .022, u + .046, backZ + .022], y, y + .48, '#5c443c');
    l.box([a + .02, backZ - .026, X - .02, backZ + .026], y + .24, y + .48, color);
  } else if (facing === 'back') {
    // Chair facing away (+z toward chalkboard): backrest sits cleanly BEHIND the seated person at b (near camera)!
    const backZ = b + .03;
    for (const u of [a + .045, X - .095]) l.box([u, backZ - .022, u + .046, backZ + .022], y, y + .48, '#5c443c');
    l.box([a + .02, backZ - .026, X - .02, backZ + .026], y + .24, y + .48, color);
  } else {
    // Side-facing chair (dir = +1 faces right, dir = -1 faces left): backrest sits cleanly behind hip at rear!
    const rear = x - dir * (d / 2 - .03);
    for (const v of [b + .045, Z - .095]) l.box([rear - .022, v, rear + .022, v + .046], y, y + .48, '#5c443c');
    l.box([rear - .026, b + .02, rear + .026, Z - .02], y + .24, y + .48, color);
  }
  shadow(l, x, z, .34, w * .48, .20);
}

export function drawHeart(c, cx, cy, r, fill = '#ff3b6b', glowCol = 'rgba(255,59,107,0.45)') {
  c.save();
  if (glowCol) {
    c.shadowColor = glowCol;
    c.shadowBlur = Math.max(4, r * .85);
  }
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(cx, cy + r * .82);
  c.bezierCurveTo(cx - r * 1.18, cy + r * .15, cx - r * 1.05, cy - r * .92, cx, cy - r * .28);
  c.bezierCurveTo(cx + r * 1.05, cy - r * .92, cx + r * 1.18, cy + r * .15, cx, cy + r * .82);
  c.closePath();
  c.fill();
  c.shadowBlur = 0;
  // Tiny specular highlight
  c.fillStyle = 'rgba(255,240,246,0.75)';
  ell(c, cx - r * .34, cy - r * .24, r * .20, r * .14);
  c.fill();
  c.restore();
}

const snapshots = new Map();
export function scenery(c, key, cam, build, finish) {
  const tag = key + ':' + cam.key;
  if (!snapshots.has(tag)) {
    const img = document.createElement('canvas');
    img.width = c.canvas.width;
    img.height = c.canvas.height;
    const k = img.getContext('2d');
    k.scale(img.width / W, img.height / H);
    build(k, cam);
    vignette(k, W, H, .26);
    snapshots.set(tag, img);
    if (snapshots.size > 24) snapshots.delete(snapshots.keys().next().value);
  }
  c.drawImage(snapshots.get(tag), 0, 0, W, H);
  if (finish) finish();
}
