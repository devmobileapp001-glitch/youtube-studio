// engine/fighter.js — NHÂN VẬT VÕ SĨ TÓC VÀNG (thiết kế theo ảnh mẫu người dùng gửi 10/12/2026, nhan-vat/vo-si/README.md)
// Tỷ lệ NGƯỜI THẬT kiểu anime võ thuật (~7 đầu), KHÔNG dùng tỷ lệ chibi v8 của person().
// Trả về cùng giao diện với S.person(): { root, body, head, arms, legs, update, tick, setFace } → walkStep, placeFeetWorld… dùng được.
//   import { fighter, VOSI } from '.../engine/fighter.js';
//   const v = fighter(S, { ...VOSI }); S.scene.add(v.root);
// Mốc cao (m, khung thân, đất = 0): cổ chân 0,105 · gối ~0,64 · khớp hông 1,14 · đai 1,30–1,43 · ngực 1,70 · vai 1,86 · cằm ~2,05 · đỉnh đầu ~2,42
import { initLimbs } from './limbs.js';

export const VOSI = {
  skin: 0xfadcc4, skinLine: '#b87a60', hair: 0xfbe184, hairShade: 0xe3b854, hairLine: 0xb68834,
  pants: 0xa81c1f, pantsDark: 0x6e1013, sash: 0x8a1518, wrap: 0xefe6d4, wrapLine: 0xc9bc9f, sock: 0xece4d2, shoe: 0x3a231c,
  iris: '#9f702c', irisDark: '#4f3210', scale: 1,
};
export const DIMS = { hipY: 1.14, hipX: 0.125, shoulderY: 1.83, shoulderX: 0.285, neckY: 1.965, HR: 0.135, headCY: 0.142, headK: 1.62, chestY: 1.7, height: 2.42 };

const cache = new WeakMap();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const gs = (x, w) => Math.exp(-(x / w) * (x / w));
// Catmull-Rom trên bảng [y, v...]
function spl(keys, y, j) {
  if (y <= keys[0][0]) return keys[0][j]; const n = keys.length; if (y >= keys[n - 1][0]) return keys[n - 1][j];
  let i = 1; while (keys[i][0] < y) i++;
  const k0 = keys[Math.max(0, i - 2)], k1 = keys[i - 1], k2 = keys[i], k3 = keys[Math.min(n - 1, i + 1)];
  const u = (y - k1[0]) / (k2[0] - k1[0]), p0 = k0[j], p1 = k1[j], p2 = k2[j], p3 = k3[j];
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}

// ĐẦU VẼ 2D theo ảnh mẫu (assets/vo-si-dau/*.png, cắt từ ref-vo-si-dau-toc.png): giống ảnh 100% vì dùng chính nét vẽ.
// Gọi trong setup: const dau = await taiDauVoSi(S); fighter(S, { dau2d: dau })
const DAU_DIR = '/youtube-studio/channels/If do/dung-phim-toon-threejs/assets/vo-si-dau/';
export async function taiDauVoSi(S) {
  const { THREE } = S, meta = await (await fetch(encodeURI(DAU_DIR + 'meta.json'))).json(), L = new THREE.TextureLoader(), out = {};
  for (const n of Object.keys(meta)) { const t = await L.loadAsync(encodeURI(DAU_DIR + n + '.png')); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; out[n] = { tex: t, ...meta[n] }; }
  return out;
}

export function fighter(S, o = {}) {
  o = { ...VOSI, ...o };
  const { THREE, toon } = S;
  if (!cache.has(S)) cache.set(S, { limbs: initLimbs({ toon: S.toon, inkMat: S.inkMat }), n: 0 });
  const C = cache.get(S), { Arm, Leg } = C.limbs;
  const D = DIMS, HR = D.HR;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(o.scale);
  const tag = (obj, part, sub) => { obj.traverse(m => { if (m.isMesh) { m.userData.part = part; if (sub != null) m.userData.sub = sub; m.castShadow = true; } }); return obj; };
  const css = c => '#' + new THREE.Color(c).getHexString();

  // ---------- LOFT: ống tiết diện siêu elip theo chiều cao, có UV (u quanh thân, mặt trước u = 0,5; v theo y) ----------
  function loft(keys, { seg = 64, rows = 90, n = 2.3, bump, y0 = keys[0][0], y1 = keys[keys.length - 1][0] } = {}) {
    const pos = [], uv = [], idx = [];
    for (let r = 0; r <= rows; r++) {
      const y = y0 + (y1 - y0) * r / rows, rx = Math.max(0.001, spl(keys, y, 1)), rz = Math.max(0.001, spl(keys, y, 2)), zc = keys[0][3] != null ? spl(keys, y, 3) : 0;
      for (let k = 0; k <= seg; k++) {
        const th = -Math.PI + 2 * Math.PI * k / seg, s = Math.sin(th), c = Math.cos(th);
        const f = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n);
        let x = s * rx * f, z = c * rz * f;
        if (bump) { const d = bump(x, y, th, rx, rz); const L = Math.hypot(x / rx, z / rz) || 1; x += d * (x / rx) / L; z += d * (z / rz) / L; }
        pos.push(x, y, z + zc); uv.push(k / seg, (y - y0) / (y1 - y0));
      }
    }
    for (let r = 0; r < rows; r++) for (let k = 0; k < seg; k++) { const a = r * (seg + 1) + k, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---------- THÂN TRẦN CƠ BẮP (kèm cổ) ----------
  // [y, rx, rz, zc]
  const TK = [[1.18, 0.205, 0.14, 0], [1.3, 0.198, 0.132, 0], [1.42, 0.205, 0.135, 0], [1.54, 0.228, 0.142, -0.004], [1.64, 0.258, 0.15, -0.006],
    [1.74, 0.272, 0.152, -0.008], [1.81, 0.272, 0.142, -0.012], [1.865, 0.25, 0.126, -0.016], [1.91, 0.2, 0.108, -0.018], [1.95, 0.13, 0.09, -0.014], [1.985, 0.088, 0.078, -0.01],
    [2.0, 0.08, 0.076, -0.004], [2.05, 0.078, 0.074, 0]];
  const ty0 = TK[0][0], ty1 = TK[TK.length - 1][0];
  const torsoBump = (x, y, th) => {
    const front = Math.max(0, Math.cos(th)), back = Math.max(0, -Math.cos(th));
    const pec = 0.032 * front * (gs(x - 0.115, 0.085) + gs(x + 0.115, 0.085)) * (y < 1.7 ? gs(y - 1.7, 0.045) : gs(y - 1.7, 0.1));
    const abs = 0.012 * front * gs(x, 0.1) * sm(1.33, 1.4, y) * (1 - sm(1.58, 1.64, y));
    const lat = 0.018 * gs(Math.abs(Math.sin(th)) - 1, 0.35) * gs(y - 1.62, 0.09);
    const scap = 0.016 * back * (gs(x - 0.12, 0.08) + gs(x + 0.12, 0.08)) * gs(y - 1.75, 0.07);
    const trap = 0.02 * back * gs(y - 1.92, 0.05) * gs(Math.abs(x) - 0.1, 0.07);
    return pec + abs + lat + scap + trap;
  };
  const rxAt = y => spl(TK, y, 1);
  // vẽ cơ: đổi (x, y) mặt trước/sau → toạ độ texture
  const torsoTex = tex(1024, 1024, (g, W, H) => {
    g.fillStyle = css(o.skin); g.fillRect(0, 0, W, H);
    const P = (x, y, back) => { const r = rxAt(y) * 1.04, th = Math.asin(clamp(x / r, -1, 1)); const t = back ? (x >= 0 ? Math.PI - th : -Math.PI - th) : th;
      return [(t + Math.PI) / (2 * Math.PI) * W, (1 - (y - ty0) / (ty1 - ty0)) * H]; };
    const line = (pts, w = 3.2, back = false, col = o.skinLine) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath();
      pts.forEach(([x, y], i) => { const [a, b] = P(x, y, back); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); };
    const shade = (pts, back = false, a = 0.16) => { g.fillStyle = `rgba(170,90,70,${a})`; g.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = P(x, y, back); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); g.fill(); };
    for (const s of [-1, 1]) {
      // bóng dưới ngực + đường ngực
      shade([[s * 0.02, 1.64], [s * 0.1, 1.615], [s * 0.2, 1.64], [s * 0.245, 1.7], [s * 0.2, 1.665], [s * 0.1, 1.645], [s * 0.02, 1.66]], false, 0.2);
      line([[s * 0.015, 1.65], [s * 0.08, 1.625], [s * 0.16, 1.632], [s * 0.225, 1.67], [s * 0.255, 1.73]], 3.6);
      line([[s * 0.05, 1.925], [s * 0.12, 1.91], [s * 0.19, 1.895]], 2.4);                     // xương đòn
      g.fillStyle = '#d79a86'; const [nx, ny] = P(s * 0.135, 1.675); g.beginPath(); g.ellipse(nx, ny, 5, 4.5, 0, 0, 7); g.fill();   // núm
      line([[s * 0.165, 1.6], [s * 0.15, 1.5], [s * 0.13, 1.4], [s * 0.115, 1.32]], 2.8);       // cơ chéo
      line([[s * 0.1, 1.6], [s * 0.098, 1.5], [s * 0.092, 1.4], [s * 0.085, 1.33]], 2.4);       // mép cơ bụng
      [1.565, 1.49, 1.415].forEach(y => line([[s * 0.012, y + 0.006], [s * 0.05, y - 0.004], [s * 0.094, y + 0.004]], 2.6));   // múi bụng
      // lưng: xương bả vai + cơ lưng
      line([[s * 0.05, 1.84], [s * 0.16, 1.8], [s * 0.2, 1.72], [s * 0.15, 1.66]], 3, true);
      line([[s * 0.2, 1.62], [s * 0.15, 1.5], [s * 0.09, 1.38]], 2.6, true);
      shade([[s * 0.06, 1.66], [s * 0.15, 1.65], [s * 0.21, 1.58], [s * 0.12, 1.5], [s * 0.05, 1.5]], true, 0.08);
    }
    line([[0, 1.75], [0, 1.66]], 2.6); line([[0, 1.6], [0, 1.37]], 2.8);                           // xương ức + đường giữa bụng
    g.strokeStyle = o.skinLine; g.lineWidth = 2.8; const [bx, by] = P(0, 1.345); g.beginPath(); g.arc(bx, by, 6, 0.2, Math.PI - 0.2); g.stroke();   // rốn
    line([[0, 1.86], [0, 1.4]], 3, true); line([[-0.03, 1.36], [0, 1.4], [0.03, 1.36]], 2.4, true);   // sống lưng
  });
  const torso = new THREE.Mesh(loft(TK, { bump: torsoBump, seg: 72, rows: 120 }), toon(0xffffff, { map: torsoTex }));
  body.add(torso); tag(torso, 'shirt');

  // ---------- QUẦN THỤNG ĐỎ + ĐAI ----------
  const pantsTex = tex(512, 512, (g, W, H) => {
    g.fillStyle = css(o.pants); g.fillRect(0, 0, W, H);
    g.strokeStyle = css(o.pantsDark); g.lineCap = 'round';
    [[0.5, 0.3, 4], [0.47, 0.55, 3], [0.53, 0.5, 3], [0.38, 0.6, 3], [0.62, 0.6, 3], [0.2, 0.5, 2.5], [0.8, 0.5, 2.5], [0.0, 0.5, 3], [1, 0.5, 3]].forEach(([u, len, w]) => {
      g.lineWidth = w; g.beginPath(); g.moveTo(u * W, H); g.quadraticCurveTo(u * W + 8, H * (1 - len * 0.5), u * W + (0.5 - u) * 30, H * (1 - len)); g.stroke(); });
  });
  const PK = [[0.95, 0.03, 0.03], [0.98, 0.17, 0.13], [1.04, 0.262, 0.19], [1.14, 0.292, 0.205], [1.24, 0.285, 0.198], [1.32, 0.258, 0.18], [1.37, 0.238, 0.168]];
  const pelvis = new THREE.Mesh(loft(PK, { seg: 56, rows: 50, n: 2.2 }), toon(0xffffff, { map: pantsTex })); body.add(pelvis); tag(pelvis, 'pants');
  const SK = [[1.33, 0.245, 0.174], [1.36, 0.252, 0.18], [1.4, 0.25, 0.178], [1.44, 0.243, 0.172], [1.47, 0.232, 0.162]];
  const sash = new THREE.Mesh(loft(SK, { seg: 56, rows: 16, n: 2.3 }), toon(o.sash)); body.add(sash); tag(sash, 'collar', 40);
  const sashLine = new THREE.Mesh(loft([[1.398, 0.2525, 0.1805], [1.404, 0.2525, 0.1805]], { seg: 56, rows: 1 }), toon(new THREE.Color(o.sash).multiplyScalar(0.7)));
  body.add(sashLine); tag(sashLine, 'collar', 40);

  // ---------- CHÂN (quần thụng phồng, túm gấu, quấn cổ chân, giày vải nâu) ----------
  const cP = new THREE.Color(o.pants), cPD = new THREE.Color(o.pantsDark), cS = new THREE.Color(o.sock), cSL = new THREE.Color(o.wrapLine);
  const legs = [-1, 1].map(s => {
    const l = new Leg({ s, hip: new THREE.Vector3(s * D.hipX, D.hipY, 0), pants: o.pants, shoe: o.shoe, sock: o.sock, L1: 0.53, L2: 0.53, r: 1, foot: 1 });
    l.prof = t => t < 0.84 ? (0.13 + 0.058 * Math.sin(Math.min(1, t / 0.3) * Math.PI / 2) + 0.012 * gs(t - 0.62, 0.14) - 0.012 * gs(t - 0.45, 0.08)) * (1 - 0.5 * sm(0.78, 0.84, t))
      : t < 0.905 ? 0.086 + 0.004 * Math.sin((t - 0.84) / 0.065 * Math.PI) : t < 0.93 ? 0.064 : 0.06;
    l.paint = t => t < 0.835 ? cP : t < 0.905 ? cPD : (Math.floor((t - 0.905) / 0.022) % 2 ? cSL : cS);
    // nếp vải: gợn theo góc, xoắn nhẹ theo chiều dài; nếp tối ở rãnh
    const fold = (t, a) => Math.sin(a * 5 + t * 9 + s) * 0.6 + Math.sin(a * 3 - t * 5) * 0.4;
    l.ringMod = (t, a) => t > 0.06 && t < 0.83 ? 1 + 0.045 * fold(t, a) * sm(0.06, 0.2, t) * (1 - sm(0.74, 0.83, t)) : 1;
    l.colorMod = null;
    // giày vải nâu sẫm kiểu giày võ: thân thấp, mũi tròn, đế mỏng
    l.foot.clear();
    const sh = new THREE.Group(), mk = (geo, col, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, toon(col)); m.position.set(...p); m.rotation.set(...r); sh.add(m); return m; };
    const up = new THREE.SphereGeometry(1, 28, 18); up.scale(0.072, 0.05, 0.145);
    mk(up, o.shoe, [0, -0.052, 0.05]);
    const sole = new THREE.CapsuleGeometry(0.068, 0.17, 6, 16); sole.rotateX(Math.PI / 2); sole.scale(1, 0.24, 1);
    mk(sole, new THREE.Color(o.shoe).multiplyScalar(0.6).getHex(), [0, -0.09, 0.05]);
    const ring = new THREE.TorusGeometry(0.058, 0.012, 8, 24); mk(ring, new THREE.Color(o.shoe).multiplyScalar(0.75).getHex(), [0, -0.012, -0.01], [Math.PI / 2 - 0.12, 0, 0]);
    l.foot.add(sh); tag(l.foot, 'shoe');
    body.add(l.group); tag(l.tube.group, 'pants'); tag(l.foot, 'shoe');
    return l;
  });

  // ---------- TAY trần cơ bắp + băng quấn cổ tay ----------
  const headC = new THREE.Vector3(0, D.neckY + D.headCY * D.headK, 0.01);
  const colliders = [{ type: 'torso', y0: 1.2, y1: 1.8, rx: 0.25, rz: 0.165 }, { type: 'sphere', c: headC, r: HR * 1.25 * D.headK }];
  const cSk = new THREE.Color(o.skin), cW = new THREE.Color(o.wrap), cWL = new THREE.Color(o.wrapLine);
  const arms = [-1, 1].map(s => {
    const a = new Arm({ s, shoulder: new THREE.Vector3(s * D.shoulderX, D.shoulderY, 0), sleeve: o.skin, cuff: o.wrap, skin: o.skin,
      L1: 0.4, L2: 0.36, r: 1, hand: 1.45, colliders, rootIn: 0.13 });
    const W0 = 0.76;
    a.prof = t => t < W0 ? 0.078 * (1 - t * 0.15) + 0.008 * gs(t - 0.08, 0.1) + 0.01 * gs(t - 0.3, 0.09) - 0.018 * gs(t - 0.53, 0.06) + 0.008 * gs(t - 0.64, 0.06)
      : 0.064 - 0.01 * (t - W0) / (1 - W0);
    a.paint = t => t < W0 ? cSk : cW;
    a.colorMod = (t, ang, c) => t >= W0 && ((t * 24 + ang / (2 * Math.PI) * 1.2) % 1 + 1) % 1 < 0.13 ? cWL : c;   // băng quấn xoắn ốc
    a.ringMod = (t, ang) => t >= W0 ? 1 + 0.03 * Math.abs(Math.sin((t * 24 + ang / (2 * Math.PI) * 1.2) * Math.PI)) : 1;
    a.ctl.raise = 0.2; a.ctl.bend = 0.3; a.ctl.pose = 'fist';
    body.add(a.group); tag(a.tube.group, 'shirt'); tag(a.hand.root, 'hand');
    return a;
  });

  // ---------- ĐẦU (v10: mặt anime bầu mềm ở má, cằm V bo mềm, chóp mũi/môi/cằm 3D tinh tế) ----------
  const head = new THREE.Group(); head.position.y = D.neckY; head.scale.setScalar(D.headK); body.add(head);
  const hg = new THREE.SphereGeometry(HR, 72, 56), hp = hg.attributes.position, huv = hg.attributes.uv;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    const nx = x / HR, ny = y / HR, nz = z / HR;
    if (ny < 0) {
      const k = -ny;
      const jaw = 1 - 0.06 * k - 0.30 * Math.pow(Math.max(0, (k - 0.28) / 0.72), 1.55);
      x *= jaw;
      y *= 1 + 0.04 * k;
      z *= z > 0 ? (1 - 0.14 * k) : (1 - 0.42 * k);
    } else {
      y *= 0.98; x *= 0.98;
    }
    if (z < 0) z *= 1.08;
    if (nz > 0.35) {
      const fz = sm(0.35, 0.75, nz);
      const noseH = ny > -0.42 ? gs(ny + 0.42, 0.16) : gs(ny + 0.42, 0.055);
      const nose = 0.095 * HR * fz * gs(nx, 0.09) * noseH;
      const lip = 0.022 * HR * fz * gs(nx, 0.18) * (gs(ny + 0.59, 0.045) + 0.7 * gs(ny + 0.68, 0.045));
      const chin = 0.025 * HR * fz * gs(nx, 0.22) * gs(ny + 0.90, 0.09);
      z += nose + lip + chin;
    }
    x *= 0.89;
    hp.setXYZ(i, x, y, z);
    huv.setXY(i, z > -0.1 * HR ? 0.5 + x / (2.2 * HR * 0.89) : 0.02, z > -0.1 * HR ? 0.5 + y / (2.6 * HR) : 0.02);
  }
  hg.computeVertexNormals();
  const faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 1024; const fctx = faceCv.getContext('2d');
  const faceTex = new THREE.CanvasTexture(faceCv); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const skull = new THREE.Mesh(hg, toon(0xffffff, { map: faceTex })); skull.position.y = D.headCY; head.add(skull); tag(skull, 'head');
  for (const s of [-1, 1]) {
    const eg = new THREE.SphereGeometry(1, 16, 12); eg.scale(0.015, 0.038, 0.025);
    const ear = new THREE.Mesh(eg, toon(o.skin)); ear.position.set(s * HR * 0.78, D.headCY - 0.14 * HR, -0.10 * HR); ear.rotation.y = s * 0.28; head.add(ear); tag(ear, 'head', 60 + s);
  }

  let faceKey = '';
  function drawFace(p = {}) {
    const mood = p.mood || 'calm', bl = p.blink ?? 1, lx = (p.look?.[0] || 0), ly = (p.look?.[1] || 0);
    const key = [mood, bl.toFixed(2), lx.toFixed(2), ly.toFixed(2)].join('|'); if (key === faceKey) return; faceKey = key;
    const g = fctx, W = 1024, F = (x, y) => [512 + x / 2.2 * W, 512 - (y < 0 ? y * 0.88 : y) / 2.6 * W], INK = '#211510';
    g.fillStyle = css(o.skin); g.fillRect(0, 0, W, W);

    const angry = mood === 'angry' || mood === 'shout' || mood === 'grit';
    for (const s of [-1, 1]) {
      const yIn = angry ? 0.025 : 0.062;
      const yOut = angry ? 0.155 : 0.142;
      const [x0, y0] = F(s * 0.12, yIn), [xm, ym] = F(s * 0.40, (yIn + yOut) * 0.5 + 0.012), [x1, y1] = F(s * 0.68, yOut);
      g.fillStyle = '#6f4b20';
      g.beginPath();
      g.moveTo(x0, y0 - 4.0);
      g.quadraticCurveTo(xm, ym - 4.2, x1, y1);
      g.quadraticCurveTo(xm, ym + 2.4, x0, y0 + 3.4);
      g.closePath();
      g.fill();
    }

    for (const s of [-1, 1]) {
      const ex = s * 0.415, ey = -0.098, w = 0.272;
      const h = (mood === 'shout' ? 0.120 : angry ? 0.106 : 0.118) * bl;
      if (bl < 0.15) {
        g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(...F(ex - s * w * 0.92, ey - 0.01));
        g.quadraticCurveTo(...F(ex, ey - 0.055), ...F(ex + s * w * 1.04, ey + 0.02)); g.stroke();
        g.fillStyle = INK; g.beginPath();
        g.moveTo(...F(ex + s * w * 0.72, ey - 0.005)); g.lineTo(...F(ex + s * w * 1.18, ey + 0.035)); g.lineTo(...F(ex + s * w * 0.95, ey - 0.02)); g.closePath(); g.fill();
        g.strokeStyle = '#99684e'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(...F(ex - s * w * 0.5, ey + 0.065)); g.quadraticCurveTo(...F(ex + s * w * 0.1, ey + 0.045), ...F(ex + s * w * 0.75, ey + 0.07)); g.stroke();
        continue;
      }

      const inner = F(ex - s * w * 0.96, ey - 0.022);
      const outer = F(ex + s * w * 1.02, ey + 0.032);
      const topC1 = F(ex - s * w * 0.48, ey + h * (angry ? 0.78 : 0.95));
      const topC2 = F(ex + s * w * 0.42, ey + h * 1.15);
      const botC1 = F(ex + s * w * 0.48, ey - h * 0.88);
      const botC2 = F(ex - s * w * 0.36, ey - h * 0.90);

      g.save();
      g.beginPath();
      g.moveTo(...inner);
      g.bezierCurveTo(...topC1, ...topC2, ...outer);
      g.bezierCurveTo(...botC1, ...botC2, ...inner);
      g.closePath();
      g.fillStyle = '#fffefa'; g.fill(); g.clip();

      if (mood === 'glow') {
        g.fillStyle = '#fff5ad'; g.fillRect(0, 0, W, W);
      } else {
        const [ix, iy] = F(ex + lx * 0.055 - s * 0.015, ey + 0.006 + ly * 0.035);
        const irx = (mood === 'shout' ? 0.086 : 0.100) / 2.2 * W;
        const iry = (mood === 'shout' ? 0.104 : 0.124) / 2.6 * W;
        const gr = g.createLinearGradient(ix, iy - iry, ix, iy + iry);
        gr.addColorStop(0.0, '#4a2e0e');
        gr.addColorStop(0.35, o.iris);
        gr.addColorStop(0.75, '#cca04c');
        gr.addColorStop(1.0, '#edd082');
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(ix, iy, irx, iry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#2d1a0a'; g.lineWidth = 3.5; g.stroke();
        g.strokeStyle = 'rgba(255,236,170,0.85)'; g.lineWidth = 4;
        g.beginPath(); g.ellipse(ix, iy + iry * 0.08, irx * 0.68, iry * 0.72, 0, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
        g.fillStyle = '#221308';
        g.beginPath(); g.ellipse(ix, iy + iry * 0.02, irx * 0.42, iry * 0.46, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(65,42,28,0.24)';
        g.fillRect(ix - irx * 2.8, iy - iry * 1.45, irx * 5.6, iry * 0.78);
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(ix - irx * 0.38, iy - iry * 0.28, irx * 0.24, iry * 0.22, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(ix + irx * 0.34, iy + iry * 0.36, irx * 0.11, iry * 0.10, 0, 0, Math.PI * 2); g.fill();
      }
      g.restore();

      if (mood === 'glow') {
        g.save(); g.globalCompositeOperation = 'lighter'; const [gx, gy] = F(ex, ey);
        const rg = g.createRadialGradient(gx, gy, 5, gx, gy, 88);
        rg.addColorStop(0, 'rgba(255,242,150,0.92)'); rg.addColorStop(1, 'rgba(255,200,60,0)');
        g.fillStyle = rg; g.fillRect(gx - 95, gy - 95, 190, 190); g.restore();
      }

      const [ix0, iy0] = inner, [ox0, oy0] = outer;
      const [tc1x, tc1y] = topC1, [tc2x, tc2y] = topC2;
      const [wingX, wingY] = F(ex + s * w * 1.30, ey + 0.072);
      const [wingBotX, wingBotY] = F(ex + s * w * 0.96, ey + 0.006);
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(ix0, iy0 + 1);
      g.bezierCurveTo(tc1x, tc1y - 12, tc2x, tc2y - 14, wingX, wingY);
      g.quadraticCurveTo(ox0 + s * 6, oy0 + 1, wingBotX, wingBotY);
      g.bezierCurveTo(tc2x, tc2y + 3, tc1x, tc1y + 2, ix0, iy0 + 3);
      g.closePath();
      g.fill();

      g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(...F(ex - s * w * 0.42, ey - h * 0.84));
      g.quadraticCurveTo(...F(ex + s * w * 0.35, ey - h * 0.94), ...F(ex + s * w * 0.94, ey - h * 0.25));
      g.stroke();

      g.strokeStyle = '#99684e'; g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(...F(ex - s * w * 0.48, ey + h * 1.38));
      g.quadraticCurveTo(...F(ex + s * w * 0.22, ey + h * 1.65), ...F(ex + s * w * 0.82, ey + h * 1.05));
      g.stroke();

      if (angry) {
        g.strokeStyle = '#8b5b44'; g.lineWidth = 3.2;
        g.beginPath(); g.moveTo(...F(s * 0.065, 0.04)); g.lineTo(...F(s * 0.115, -0.01)); g.stroke();
      }
    }

    g.fillStyle = 'rgba(155,95,72,0.38)';
    g.beginPath();
    g.moveTo(...F(-0.008, -0.33)); g.lineTo(...F(-0.024, -0.435)); g.lineTo(...F(0.012, -0.455)); g.closePath();
    g.fill();
    g.strokeStyle = '#7e4e3a'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(...F(-0.004, -0.35)); g.lineTo(...F(-0.014, -0.44)); g.stroke();

    g.strokeStyle = INK; g.lineCap = 'round';
    if (mood === 'shout') {
      g.beginPath();
      g.moveTo(...F(-0.14, -0.60));
      g.quadraticCurveTo(...F(0, -0.55), ...F(0.14, -0.60));
      g.quadraticCurveTo(...F(0.16, -0.73), ...F(0.08, -0.78));
      g.quadraticCurveTo(...F(0, -0.81), ...F(-0.08, -0.78));
      g.quadraticCurveTo(...F(-0.16, -0.73), ...F(-0.14, -0.60));
      g.closePath();
      g.fillStyle = '#68242a'; g.fill();
      g.save(); g.clip();
      g.fillStyle = '#fffdf8'; g.fillRect(...F(-0.16, -0.55), 0.32 / 2.2 * W, 0.055 / 2.6 * W);
      g.fillStyle = '#cf6e72'; g.beginPath(); g.ellipse(...F(0, -0.78), 0.11 / 2.2 * W, 0.065 / 2.6 * W, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      g.lineWidth = 5.5; g.stroke();
    } else if (mood === 'grit') {
      g.beginPath();
      g.moveTo(...F(-0.18, -0.62)); g.quadraticCurveTo(...F(0, -0.59), ...F(0.18, -0.62));
      g.lineTo(...F(0.15, -0.74)); g.quadraticCurveTo(...F(0, -0.76), ...F(-0.15, -0.74)); g.closePath();
      g.fillStyle = '#fffdf8'; g.fill(); g.lineWidth = 5; g.stroke();
      g.lineWidth = 2.6; g.beginPath(); g.moveTo(...F(-0.16, -0.68)); g.lineTo(...F(0.16, -0.68)); g.stroke();
      [-0.10, -0.03, 0.04, 0.10].forEach(x => { g.beginPath(); g.moveTo(...F(x, -0.61)); g.lineTo(...F(x, -0.75)); g.stroke(); });
    } else {
      const fr = mood === 'angry' ? 0.02 : 0.008;
      g.strokeStyle = '#382018'; g.lineWidth = 4.6;
      g.beginPath(); g.moveTo(...F(-0.088, -0.635 - fr)); g.quadraticCurveTo(...F(0, -0.624), ...F(0.088, -0.635 - fr)); g.stroke();
      g.strokeStyle = 'rgba(165,100,82,0.38)'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(...F(-0.030, -0.685)); g.lineTo(...F(0.030, -0.685)); g.stroke();
    }
    faceTex.needsUpdate = true;
  }
  drawFace({});

  // ---------- TÓC VÀNG (v10: đỉnh tròn, ngôi giữa, lọn giữa + 2 mái bên, rèm ôm má, cắt ngắn gọn trên vai) ----------
  const hairTexOf = kind => tex(256, 512, (g, W, H) => {
    g.fillStyle = css(o.hair); g.fillRect(0, 0, W, H);
    if (kind !== 'cap') { g.fillStyle = css(o.hairShade); g.fillRect(W * 0.5, 0, W * 0.5, H); }   // mũ tóc 1 màu (hết vệt sẫm vòng cung sau đầu)
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0.0, 'rgba(205,156,60,0.22)');
    gr.addColorStop(0.12, 'rgba(255,255,255,0)');
    gr.addColorStop(0.84, 'rgba(255,255,255,0)');
    gr.addColorStop(1.0, 'rgba(215,165,65,0.16)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (kind !== 'cap') {
      const y0 = kind === 'bang' ? 120 : 54;
      const bandL = kind === 'bang' ? 52 : 38;
      g.fillStyle = 'rgba(255,253,236,0.86)';
      for (let k = 0; k < 4; k++) {
        const x = 16 + k * 28 + (k % 2) * 5;
        const yy = y0 + (k % 2) * 8;
        const L = bandL + (k % 2) * 16;
        g.beginPath();
        g.moveTo(x, yy);
        g.lineTo(x + 6, yy + L * 0.35);
        g.lineTo(x + 2, yy + L);
        g.lineTo(x - 4, yy + L * 0.42);
        g.closePath();
        g.fill();
      }
      g.strokeStyle = 'rgba(92,62,22,0.58)'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(2, H * 0.10); g.lineTo(2, H * 0.96); g.stroke();
      g.beginPath(); g.moveTo(W * 0.5 - 2, H * 0.10); g.lineTo(W * 0.5 - 2, H * 0.96); g.stroke();
      g.strokeStyle = 'rgba(145,98,32,0.44)'; g.lineWidth = 1.6;
      [[40, 0.72], [86, 0.78]].forEach(([x, e]) => {
        g.beginPath(); g.moveTo(x, H * 0.06); g.quadraticCurveTo(x + 2, H * 0.45, x + (64 - x) * 0.32, H * e); g.stroke();
      });
    }
  });
  const mLock = toon(0xffffff, { map: hairTexOf('lock') });
  const mBang = toon(0xffffff, { map: hairTexOf('bang') });
  const mCap = toon(0xffffff, { map: hairTexOf('cap') });
  const hairG = new THREE.Group(); hairG.position.y = D.headCY; head.add(hairG);
  const backG = new THREE.Group(); const PIV = new THREE.Vector3(0, 0.15 * HR, -0.95 * HR); backG.position.copy(PIV); hairG.add(backG);
  const Dp = (az, el, r) => new THREE.Vector3(Math.sin(az) * Math.cos(el) * 0.96, Math.sin(el) * 1.07, Math.cos(az) * Math.cos(el)).multiplyScalar(r * HR);
  const upF = p => p.clone().normalize();
  let sub = 1;
  function ribbon(pts, w, th, up, prof, N = 26, RG = 12) {
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = cv.getSpacedPoints(N), pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = P[i], T = cv.getTangentAt(Math.min(0.999, u)), n = up(p).clone(); n.addScaledVector(T, -n.dot(T)).normalize();
      const sd = new THREE.Vector3().crossVectors(T, n).normalize(), k = Math.max(0.02, prof(u));
      for (let j = 0; j < RG; j++) { const a = j / RG * Math.PI * 2, q = p.clone().addScaledVector(sd, Math.cos(a) * w * k).addScaledVector(n, Math.sin(a) * th * k); pos.push(q.x, q.y, q.z); uv.push(j / RG, u); }
    }
    const tip = P[N]; pos.push(tip.x, tip.y, tip.z); uv.push(0.25, 1);
    for (let i = 0; i < N; i++) for (let j = 0; j < RG; j++) { const a = i * RG + j, b = i * RG + (j + 1) % RG; idx.push(a, a + RG, b, b, a + RG, b + RG); }
    const ti = (N + 1) * RG; for (let j = 0; j < RG; j++) idx.push(N * RG + j, ti, N * RG + (j + 1) % RG);
    for (let j = 1; j < RG - 1; j++) idx.push(0, j, j + 1);
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(idx); gm.computeVertexNormals(); return gm;
  }
  const bangProf = u => {
    const ramp = 0.72 + 0.28 * Math.sin(Math.min(1, u * 3.0) * Math.PI / 2);
    return u < 0.46 ? ramp : ramp * Math.pow((1 - u) / 0.54, 0.74);
  };
  const sideProf = u => {
    const ramp = 0.78 + 0.22 * Math.sin(Math.min(1, u * 3.0) * Math.PI / 2);
    return u < 0.64 ? ramp : ramp * Math.pow((1 - u) / 0.36, 0.78);
  };
  let grp = 210;
  const addLock = (pts, w, th, parent = hairG, up = upF, prof = bangProf, mat = mLock) => {
    const m = new THREE.Mesh(ribbon(pts, w * HR, th * HR, up, prof), mat); m.userData.sub = grp ?? sub++; parent.add(m); return m;
  };
  const lock = (a0, e0, a1, e1, w, { r0 = 1.15, bulge = 1.22, flick = 0, curl = 0, th = 0.072, mat = mBang, prof = bangProf } = {}) => {
    const P = u => Dp(a0 + (a1 - a0) * u + curl * u * u, e0 + (e1 - e0) * u, r0 + (bulge - r0) * Math.sin(Math.min(1, u * 1.35) * Math.PI / 2) + flick * u * u * u);
    return addLock([0, 0.22, 0.48, 0.72, 0.88, 1].map(P), w, th, hairG, upF, prof, mat);
  };

  const capG = new THREE.SphereGeometry(HR * 1.15, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.60);
  capG.scale(0.97, 1.09, 0.98);
  const cap = new THREE.Mesh(capG, mCap); cap.rotation.x = -0.95; cap.position.y = 0.03 * HR; cap.userData.sub = 210; hairG.add(cap);

  const centerProf = u => {
    const ramp = 0.55 + 0.45 * Math.sin(Math.min(1, u * 1.8) * Math.PI / 2);
    return u < 0.52 ? ramp : ramp * Math.pow((1 - u) / 0.48, 0.72);
  };
  lock(0.0, 1.48, 0.0, 0.01, 0.25, { r0: 1.18, bulge: 1.25, curl: 0.0, th: 0.072, prof: centerProf });
  for (const s of [-1, 1]) {
    lock(s * 0.05, 1.48, s * 0.30, -0.02, 0.27, { r0: 1.18, bulge: 1.24, curl: s * 0.04, flick: 0.01, th: 0.070 });
    lock(s * 0.09, 1.47, s * 0.56, -0.06, 0.34, { r0: 1.18, bulge: 1.24, curl: s * 0.05, flick: 0.014, th: 0.072 });
    lock(s * 0.13, 1.45, s * 0.82, -0.34, 0.34, { r0: 1.17, bulge: 1.23, curl: s * 0.05, flick: 0.012, th: 0.068 });

    [
      [0.92, 1.12, 0.32, 0.00, 1.0],
      [1.16, 1.04, 0.42, 0.05, 0.58],
      [1.46, 1.12, 0.44, 0.04, 0.3],
      [1.74, 1.16, 0.44, 0.0, 0.25],
    ].forEach(([az, L, w, fl, hug], i) => {
      const sx = Math.sin(az), cz = Math.cos(az);
      const pts = [
        Dp(s * (0.04 + i * 0.02), 1.47, 1.17),
        Dp(s * az * 0.54, 1.02, 1.19),   // bớt phồng: thu sát vòm đầu
        Dp(s * az, 0.32, 1.16 - 0.02 * hug),
        new THREE.Vector3(s * sx * (1.08 - 0.18 * hug) * HR, -0.44 * HR, (cz * 1.12 + 0.12 * hug) * HR),
        new THREE.Vector3(s * (sx * (1.00 - 0.31 * hug) + fl * 0.1 * (1 - hug)) * HR, -(0.44 + (L - 0.44) * 0.56) * HR, (cz * 1.04 + 0.22 * hug) * HR),
        new THREE.Vector3(s * (sx * (0.92 - 0.51 * hug) + fl * 0.3 * (1 - hug)) * HR, -L * HR, (cz * 0.96 + 0.30 * hug) * HR),
      ];
      addLock(pts, w, 0.074, hairG, upF, sideProf, mLock);
    });
    const azW = 1.22;
    const ptsW = [
      Dp(s * 0.10, 1.42, 1.17),
      Dp(s * azW * 0.62, 0.88, 1.24),
      Dp(s * azW, 0.24, 1.20),
      new THREE.Vector3(s * Math.sin(azW) * 1.16 * HR, -0.32 * HR, Math.cos(azW) * 1.08 * HR),
      new THREE.Vector3(s * Math.sin(azW) * 1.04 * HR, -0.72 * HR, Math.cos(azW) * 1.02 * HR),
    ];
    addLock(ptsW, 0.15, 0.044, hairG, upF, bangProf, mLock);
  }

  // v31: tóc sau gáy NGẮN LÊN và TÚM VÀO BÚI — lọn từ đỉnh chụm xuống dây buộc; lọn chân gáy chải ngược lên dây buộc
  const TIE = new THREE.Vector3(0, -0.10 * HR, -1.24 * HR);
  const gatherProf = u => (u < 0.45 ? 1 : 1 - 0.72 * Math.pow((u - 0.45) / 0.55, 1.1));   // to ở trên, thắt lại ở dây buộc
  const towardTie = (v, t) => v.clone().lerp(TIE, t);
  [-0.95, -0.68, -0.42, -0.15, 0.15, 0.42, 0.68, 0.95, -0.55, 0.0, 0.55].forEach((k, i) => {
    const az = Math.PI + k * 0.86;
    const pts = [Dp(az, 1.38, 1.27), Dp(az, 0.80, 1.25), Dp(az, 0.30, 1.24), towardTie(Dp(az, -0.02, 1.24), 0.5),
      TIE.clone().add(new THREE.Vector3(k * 0.07 * HR, 0.02 * HR * (i % 2), 0.03 * HR))];
    addLock(pts, 0.36, 0.08, hairG, upF, gatherProf, mLock); });
  // chân gáy: chải ngược lên dây buộc (che da đầu phía dưới búi)
  [-0.85, -0.55, -0.28, 0.0, 0.28, 0.55, 0.85].forEach((k) => {
    const az = Math.PI + k * 0.80;
    const pts = [Dp(az, -0.66, 1.08), Dp(az, -0.42, 1.17), towardTie(Dp(az, -0.18, 1.22), 0.55), TIE.clone().add(new THREE.Vector3(k * 0.06 * HR, -0.02 * HR, 0.03 * HR))];
    addLock(pts, 0.30, 0.06, hairG, upF, u => 0.85 - 0.45 * Math.pow(u, 1.3), mLock); });
  const bigProf = u => Math.pow(1 - u, 0.65) * (0.8 + 0.2 * Math.sin(Math.min(1, u * 3) * Math.PI / 2));
  // v30: THÊM TÓC Ở GIỮA 2 BÊN — lọn ngắn xếp tầng, ngọn dừng & tách ra ngang mắt–tai–má (không kéo dài phần dưới)
  [[-1, 1.05, 0.10, 0.22, 0.22], [-1, 1.38, 0.38, 0.26, 0.24], [-1, 1.70, 0.22, 0.20, 0.22],
   [1, 1.12, 0.28, 0.24, 0.22], [1, 1.45, 0.05, 0.22, 0.24], [1, 1.75, 0.42, 0.26, 0.22]]
    .forEach(([sg, az, L, fl, w]) => {   // L = độ sâu ngọn dưới tâm đầu (HR): 0.05 ≈ ngang mắt, 0.42 ≈ ngang má
      const sx = Math.sin(az), cz = Math.cos(az), V = (x, y, z) => new THREE.Vector3(sg * x * HR, y * HR, z * HR);
      const pts = [Dp(sg * 0.10, 1.40, 1.19), Dp(sg * az * 0.55, 1.00, 1.25), Dp(sg * az, 0.55, 1.27),
        V(sx * 1.24 + fl * 0.35, 0.55 - (0.55 + L) * 0.55, cz * 1.16), V(sx * 1.22 + fl, -L, cz * 1.10)];
      addLock(pts, w, 0.06, hairG, upF, bigProf, mLock); });
  const nFine0 = hairG.children.length;   // từ đây tới hết v27: ngọn chẻ MẢNH (ẩn khi đầu quá nhỏ trên khung)
  // ngọn CHẺ NHẸ mọc liền từ khối tóc (chung nhóm viền 210 → không có nét ở gốc, chỉ viền phần ngọn tách ra) → tóc rối nhẹ, không rời rạc
  const strandProf = u => Math.pow(1 - u, 0.7) * (0.85 + 0.15 * Math.sin(Math.min(1, u * 3) * Math.PI / 2));
  grp = 210;
  // trên đỉnh: chạy theo vòm tóc từ ngôi ra, phần ngọn hơi nhấc khỏi vòm (so le trái/phải)
  [[-1, 0.0, 0.62, 1.42, 0.95, 0.15], [1, 0.1, 0.80, 1.40, 0.88, 0.17], [1, 0.0, 0.30, 1.45, 1.12, 0.12], [-1, 0.2, 1.20, 1.35, 0.75, 0.13]]
    .forEach(([sg, a0, a1, e0, e1, lift]) => {
      const pts = [0, 0.3, 0.55, 0.8, 1].map(u => Dp(sg * (a0 + (a1 - a0) * u), e0 + (e1 - e0) * u, 1.20 + 0.04 * u + lift * Math.pow(Math.max(0, u - 0.45) / 0.55, 1.5)));
      addLock(pts, 0.09, 0.035, hairG, upF, strandProf, mLock); });
  // 2 bên: bám theo rèm tóc từ thái dương xuống, tới ngang má thì ngọn tách hất nhẹ ra ngoài (trái 2, phải 2, so le)
  [[-1, 1.30, 0.92, 0.22], [-1, 1.62, 1.05, 0.26], [1, 1.45, 0.98, 0.24], [1, 1.12, 0.82, 0.18]]
    .forEach(([sg, az, L, fl]) => {
      const sx = Math.sin(az), cz = Math.cos(az), V = (x, y, z) => new THREE.Vector3(sg * x * HR, y * HR, z * HR);
      const pts = [
        Dp(sg * az * 0.54, 1.02, 1.21),
        Dp(sg * az, 0.32, 1.20),
        V(sx * 1.13, -0.30, cz * 1.12),
        V(sx * 1.10 + fl * 0.45, -(0.30 + (L - 0.30) * 0.6), cz * 1.06),
        V(sx * 1.06 + fl, -L, cz * 1.02)];
      addLock(pts, 0.11, 0.04, hairG, upF, strandProf, mLock); });
  // v27: thêm ngọn chẻ ở 1/3 dưới tóc 2 bên (từ 2/3 đầu trở xuống) → rối nhẹ phần đuôi, mọc liền rèm tóc
  [[-1, 1.02, 0.95, 0.20, -0.30], [-1, 1.58, 1.05, 0.16, -0.40],
   [1, 1.22, 1.12, 0.22, -0.50], [1, 1.80, 1.02, 0.15, -0.42], [1, 0.98, 0.90, 0.18, -0.35]]
    .forEach(([sg, az, L, fl, yS]) => {
      const sx = Math.sin(az), cz = Math.cos(az), V = (x, y, z) => new THREE.Vector3(sg * x * HR, y * HR, z * HR);
      const pts = [
        V(sx * 1.10, yS + 0.35, cz * 1.10),
        V(sx * 1.12, yS, cz * 1.10),
        V(sx * 1.12 + fl * 0.35, yS - (L + yS) * 0.55, cz * 1.07),
        V(sx * 1.08 + fl, -L - 0.05, cz * 1.02)];
      addLock(pts, 0.11, 0.04, hairG, upF, bigProf, mLock); });   // to bản: nhìn xa không thành vệt đen
  // v28: vài LỌN TO chỉa ra, phân bố từ đỉnh đầu xuống tới đuôi (rối tự nhiên, so le, không đối xứng); mọc liền khối tóc (viền chung 210)
  // [bên, az gốc, el gốc, az ngọn, el ngọn, độ nhấc ngọn, rộng]: đỉnh → thái dương (chạy theo vòm, nửa sau nhấc ra)
  [[1, 0.05, 1.50, 0.95, 0.70, 0.22, 0.14], [-1, 0.15, 1.48, 1.10, 0.55, 0.26, 0.13], [-1, 0.40, 1.42, 0.62, 1.05, 0.18, 0.12],
   [1, 0.30, 1.40, 1.45, 0.45, 0.24, 0.13], [-1, 0.9, 1.30, 2.0, 0.50, 0.20, 0.12]]
    .forEach(([sg, a0, e0, a1, e1, lift, w]) => {
      const pts = [0, 0.3, 0.55, 0.8, 1].map(u => Dp(sg * (a0 + (a1 - a0) * u), e0 + (e1 - e0) * u, 1.21 + 0.03 * u + lift * Math.pow(Math.max(0, u - 0.4) / 0.6, 1.4)));
      addLock(pts, w, 0.045, hairG, upF, bigProf, mLock); });
  // [bên, az, y bắt đầu, dài L, hất ra fl, rộng]: thái dương → đuôi tóc 2 bên
  [[-1, 1.15, 0.20, 1.05, 0.30, 0.13], [1, 1.35, 0.05, 1.12, 0.34, 0.14], [-1, 1.70, -0.20, 1.08, 0.26, 0.12],
   [1, 1.05, -0.30, 0.95, 0.22, 0.11], [1, 1.95, -0.10, 1.10, 0.28, 0.12]]
    .forEach(([sg, az, yS, L, fl, w]) => {
      const sx = Math.sin(az), cz = Math.cos(az), V = (x, y, z) => new THREE.Vector3(sg * x * HR, y * HR, z * HR);
      const pts = [V(sx * 1.10, yS + 0.40, cz * 1.10), V(sx * 1.13, yS, cz * 1.10), V(sx * 1.13 + fl * 0.35, yS - (L + yS) * 0.5, cz * 1.07), V(sx * 1.08 + fl, -L - 0.05, cz * 1.02)];
      addLock(pts, w, 0.045, hairG, upF, bigProf, mLock); });

  const fineStrands = hairG.children.slice(nFine0);   // gồm cả lọn to v28 (nhìn xa cũng thành vệt đen)
  const tailG = new THREE.Group();
  // v28: BÚI TÓC DÀI buộc phía sau, rủ xuống lưng (dây buộc đỏ như đai lưng)
  if (o.ponytail !== false) {
    const T0 = new THREE.Vector3(0, -0.10 * HR, -1.24 * HR);          // điểm buộc: giữa sau gáy-chẩm, nằm trên lớp tóc sau
    grp = 231;
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.19 * HR, 0.075 * HR, 10, 24), toon(o.sash));
    tie.position.copy(T0); tie.rotation.x = Math.PI / 2 - 0.35; tie.userData.sub = 231; hairG.add(tie);
    grp = 230;
    tailG.position.copy(T0); hairG.add(tailG);   // búi lắc quanh dây buộc (lò xo trong tick)
    const tailProf = u => (u < 0.12 ? 0.75 + 0.25 * (u / 0.12) : 1) * Math.pow(1 - u, 0.55) * (1 + 0.25 * Math.sin(Math.min(1, u * 2.2) * Math.PI));
    const tailUp = () => new THREE.Vector3(0, 0, -1);
    // 3 lọn chính bó lại + 2 sợi tách ở đuôi
    [[0, 0, 5.70, 0.36, 0.22], [-0.12, -0.06, 5.35, 0.26, 0.17], [0.13, 0.05, 5.50, 0.26, 0.17], [-0.17, 0.10, 4.80, 0.08, 0.07], [0.19, -0.04, 5.00, 0.08, 0.07]]
      .forEach(([dx, sw, L, w, th]) => {   // v29: dài xuống gần thắt lưng
        const P = (x, y, z) => new THREE.Vector3((x + dx) * HR, y * HR, z * HR);
        const pts = [P(0, -0.08, -1.22), P(0.02, -0.45, -1.38), P(sw * 0.5, -1.20, -1.30), P(sw * 1.1, -2.1, -1.20), P(sw * 1.6, -3.0, -1.15), P(sw * 2.1, -4.0, -1.18), P(sw * 2.8, -L, -1.34)];   // v32: dài tới mông, đuôi vòng qua đai/quần   // ôm sát lưng
        addLock(pts.map(v => v.sub(T0)), w, th, tailG, tailUp, tailProf, mLock); });
  }
  grp = null;
  hairG.scale.set(0.9, 1, 0.9);   // v26: cả khối tóc nhỏ gọn thêm 10% (ngang + sâu)
  tag(hairG, 'hair'); hairG.traverse(m => { if (m.isMesh && m.userData.sub == null) m.userData.sub = sub++; });
  if (o.bald) hairG.visible = false;

  // ---------- đầu 2D (nếu có): mỗi góc/biểu cảm 1 tấm, chỉ hiện 1 tấm quay về máy ----------
  let dau = null;
  if (o.dau2d) {
    skull.visible = false; hairG.visible = false; head.children.forEach(m => { if (m.userData.part === 'head') m.visible = false; });
    const HM = 0.56 / D.headK, cards = {};   // cao đỉnh tóc→cằm 0,56 m
    for (const [n, d] of Object.entries(o.dau2d)) {
      const k = HM / (d.anchor[1] - d.top), g = new THREE.PlaneGeometry(d.w * k, d.h * k);
      g.translate((d.w / 2 - d.anchor[0]) * k, (d.anchor[1] - d.h / 2) * k, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: d.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
      m.userData.part = 'head'; m.userData.sub = 300; m.visible = false;
      const pv = new THREE.Group(); pv.position.y = D.headCY - 1.1 * HR; pv.add(m); head.add(pv); cards[n] = { m, pv };
      if (n === 'front') {   // mắt phát sáng (mood glow): 2 quầng cộng sáng đặt đúng vị trí mắt trong ảnh mẫu
        const gt = tex(64, 64, (g2, W2) => { const rg = g2.createRadialGradient(32, 32, 2, 32, 32, 32); rg.addColorStop(0, 'rgba(255,250,200,1)'); rg.addColorStop(0.35, 'rgba(255,220,90,.8)'); rg.addColorStop(1, 'rgba(255,180,40,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, W2, W2); });
        m.userData.glow = [[192, 285], [322, 285]].map(([px, py]) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(70 * k, 50 * k), new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          q.position.set((px - d.anchor[0]) * k, (d.anchor[1] - py) * k, 0.005); q.visible = false; m.add(q); return q; });
      }
    }
    dau = { cards, mood: 'calm', blink: 1 };
  }
  const _hq = new THREE.Quaternion(), _hp = new THREE.Vector3(), _f = new THREE.Vector3(), _c = new THREE.Vector3();
  function orientDau() {
    if (!dau || !S.camera) return;
    head.updateWorldMatrix(true, false); head.getWorldPosition(_hp); head.getWorldQuaternion(_hq);
    _f.set(0, 0, 1).applyQuaternion(_hq); _f.y = 0; _f.normalize(); _c.copy(S.camera.position).sub(_hp); _c.y = 0; _c.normalize();
    const a = Math.atan2(_f.z * _c.x - _f.x * _c.z, _f.dot(_c)), A = Math.abs(a), md = dau.mood;
    let n, flip = a > 0;
    if (A > 2.2) n = 'back';
    else if (A > 1.05) n = 'side';
    else if (A > 0.42) n = md === 'shout' ? 'shout' : 'angry';
    else n = dau.blink < 0.3 ? 'closed' : md === 'shout' ? 'shout' : (md === 'angry' || md === 'grit') ? 'angry' : 'front';
    if (n === 'front' || n === 'closed' || n === 'back') flip = false;
    for (const [k, c] of Object.entries(dau.cards)) {
      c.m.visible = k === n;
      if (k === n) { c.pv.rotation.set(0, a, 0); c.m.position.z = n === 'back' ? 0.1 : 0.16 / D.headK; c.m.scale.x = flip ? -1 : 1;
        c.m.userData.glow?.forEach(q => q.visible = md === 'glow'); }
    }
  }
  const setFace2 = p => { drawFace(p); if (dau) { dau.mood = p.mood || 'calm'; dau.blink = p.blink ?? 1; } };

  root.userData.person = 12 + (++C.n);   // id viền = 10 + person×10 + phần ≤ 255
  root.traverse(m => { if (m.isMesh) m.castShadow = true; });

  // ---------- chuyển động phụ: tóc sau trễ pha theo vận tốc đầu ----------
  const prev = { p: null, yaw: 0 }, spring = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0 };
  const hw = new THREE.Vector3(), hq = new THREE.Quaternion(), inv = new THREE.Quaternion();
  function tick(t, wind = 1) {
    head.updateWorldMatrix(true, false); head.getWorldPosition(hw); head.getWorldQuaternion(hq);
    const e = new THREE.Euler().setFromQuaternion(hq, 'YXZ');
    let tx = 0, tz = 0, ty = 0;
    if (prev.p) { const v = hw.clone().sub(prev.p).multiplyScalar(30); inv.copy(hq).invert(); v.applyQuaternion(inv);
      let dy = e.y - prev.yaw; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI;
      tx = clamp(v.z * 0.08 - v.y * 0.05, -0.1, 0.55); tz = clamp(-v.x * 0.09, -0.35, 0.35); ty = clamp(-dy * 30 * 0.03, -0.3, 0.3); }
    prev.p = hw.clone(); prev.yaw = e.y;
    // lò xo tắt dần → vượt đích rồi lắc về
    for (const [k, tg] of [['x', tx - head.rotation.x * 0.7 + 0.04 * wind * Math.sin(t * 2.1)], ['z', tz - head.rotation.z * 0.7 + 0.03 * wind * Math.sin(t * 1.6 + 1)], ['y', ty]]) {
      const vk = 'v' + k; spring[vk] += (tg - spring[k]) * 0.35 - spring[vk] * 0.28; spring[k] += spring[vk]; }
    backG.rotation.set(clamp(spring.x, -0.12, 0.7), clamp(spring.y, -0.35, 0.35), clamp(spring.z, -0.4, 0.4));
    // búi tóc dài: chỉ văng RA SAU (x ≥ 0, không đập vào lưng), lắc ngang nhiều hơn tóc ngắn
    tailG.rotation.set(clamp(spring.x * 1.15, 0, 0.95), clamp(spring.y * 0.6, -0.25, 0.25), clamp(spring.z * 1.3, -0.45, 0.45));
  }
  // ngọn chẻ mảnh chỉ hiện khi đầu cao ≥ 9% khung hình; nhỏ hơn thì nét viền phủ kín thành vệt đen → ẩn
  const _hw = new THREE.Vector3();
  function fineLod() {
    const cam = S.camera; if (!cam || !fineStrands.length) return;
    head.getWorldPosition(_hw); const dist = _hw.distanceTo(cam.position);
    const frac = (2 * HR * D.headK * 1.2) / (2 * dist * Math.tan((cam.fov || 30) * Math.PI / 360));
    const on = frac >= 0.09; fineStrands.forEach(m => { m.visible = on; });
  }
  const p = { root, body, head, arms, legs, torso, face: true, opts: o, kind: 'fighter', dims: D, hairBack: backG, tick,
    update() { legs.forEach(l => l.update(-body.position.y)); arms.forEach(a => a.update()); orientDau(); fineLod(); }, setFace: setFace2 };
  S.people.push(p);
  return p;
}
