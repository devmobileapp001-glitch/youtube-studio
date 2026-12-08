// u8 — dựng lại shot "cổng PROVE IT" (gốc 00:01.2–00:05.4) bằng Three.js
// Kỹ thuật: toon mềm + viền mực (inverted hull), đầu cầu + mặt 2D vẽ Canvas từng khung,
// tóc là vỏ cầu, bóng đổ mềm, trời tranh 2D + mây sprite, phụ đề từng chữ.
import * as THREE from 'three';
import { initLimbs } from './limbs.js';
import { makeOutliner } from './outline.js';
const SHOT = new URLSearchParams(location.search).get('shot') || 'cong';

const W = 540, H = 960;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('wrap').prepend(renderer.domElement);
const drawOutlined = makeOutliner(renderer, { rChar: 6.5, rEnv: 2.6 });

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xb4cfec, 18, 62);
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 200);

// ---------- tiện ích ----------
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
// thang toon mềm: 4 bậc, lọc tuyến tính để ranh giới hơi mềm như bản gốc
const grad = (() => {
  const d = new Uint8Array([120, 165, 215, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });

// viền mực: vỏ lộn ngược, đẩy theo pháp tuyến
const inkCache = {};
function inkMat(th, color = 0x1b1420) {
  const k = th + '_' + color;
  if (inkCache[k]) return inkCache[k];
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = position + normal * ${th.toFixed(4)};`);
  };
  return (inkCache[k] = m);
}
function mesh(geo, mat, ink = 0.022, cast = true) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; g.add(m);
  if (ink) { const o = new THREE.Mesh(geo, inkMat(ink)); g.add(o); }
  g.userData.body = m;
  return g;
}

// ---------- ánh sáng ----------
scene.add(new THREE.HemisphereLight(0xb9cdf5, 0xc9a27c, 1.35));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
sun.position.set(-9, 16, 10);
sun.target.position.set(0, 0, -8);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06;
scene.add(sun, sun.target);

// ---------- trời ----------
scene.background = canvasTex(64, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3f82d6'); gr.addColorStop(0.55, '#6aa6e6'); gr.addColorStop(1, '#a9cdf0');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const cloudTex = canvasTex(512, 256, (g, w, h) => {
  const blob = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, 7); g.fill(); };
  const parts = [[150, 150, 60], [230, 120, 75], [320, 140, 62], [390, 160, 45], [95, 170, 40], [260, 170, 70]];
  parts.forEach(([x, y, r]) => blob(x, y + 10, r, 'rgba(176,196,232,1)'));      // bụng mây tím xanh
  parts.forEach(([x, y, r]) => blob(x - 6, y - 4, r * 0.92, 'rgba(250,251,255,1)')); // mặt sáng
  g.globalCompositeOperation = 'destination-in';
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#000'); f.addColorStop(1, '#000');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
});
const clouds = [];
[[-14, 17, -45, 16], [9, 21, -50, 20], [-4, 27, -55, 14], [16, 12, -42, 11]].forEach(([x, y, z, s]) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, opacity: 0.95, transparent: true }));
  sp.position.set(x, y, z); sp.scale.set(s, s / 2, 1); scene.add(sp); clouds.push(sp);
});

// ---------- mặt đất ----------
const sandTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#cfa877'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${150 + rnd() * 60},${110 + rnd() * 40},${70 + rnd() * 30},${0.08 + rnd() * 0.12})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 90, 10 + rnd() * 40, rnd() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(120,85,55,.18)'; g.lineWidth = 2;
  for (let i = 0; i < 140; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 40, y + rnd() * 6 - 3); g.stroke(); }
}, [6, 6]);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon(0xffffff, { map: sandTex }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.ground = true; scene.add(ground);
// cỏ xa
const grass = new THREE.Mesh(new THREE.RingGeometry(30, 80, 48), toon(0x79b35a));
grass.rotation.x = -Math.PI / 2; grass.position.y = 0.01; grass.position.z = -10; scene.add(grass);

// ---------- nhà khung gỗ ----------
const wallTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2eadb'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(200,185,170,.35)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 60, 4 + rnd() * 8);
  g.fillStyle = '#6b4128';
  g.fillRect(0, 0, w, 26); g.fillRect(0, h - 30, w, 30); g.fillRect(0, h * 0.48, w, 22);
  [0, w / 2 - 12, w - 24].forEach(x => g.fillRect(x, 0, 24, h));
  g.lineWidth = 18; g.strokeStyle = '#6b4128';
  g.beginPath(); g.moveTo(24, h * 0.48); g.lineTo(w / 2 - 12, 26); g.moveTo(w - 24, h * 0.48); g.lineTo(w / 2 + 12, 26); g.stroke();
  // cửa sổ
  [[90, 300], [330, 300]].forEach(([x, y]) => {
    g.fillStyle = '#5a3a26'; g.fillRect(x - 8, y - 8, 106, 116);
    g.fillStyle = '#7f9fbf'; g.fillRect(x, y, 90, 100);
    g.fillStyle = '#b8d0e6'; g.fillRect(x + 6, y + 6, 34, 40);
    g.fillStyle = '#5a3a26'; g.fillRect(x + 42, y, 6, 100); g.fillRect(x, y + 47, 90, 6);
  });
});
const roofTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e08a3c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,70,25,.55)'; g.lineWidth = 3;
  for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    for (let x = (y / 22 % 2) * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); } }
}, [2, 2]);
function house(x, z, w, d, h, rot = 0, roofColor = 0xffffff) {
  const g = new THREE.Group();
  const body = mesh(new THREE.BoxGeometry(w, h, d), toon(0xffffff, { map: wallTex }), 0.03);
  body.position.y = h / 2; g.add(body);
  const rh = w * 0.55, sh = new THREE.Shape();
  sh.moveTo(-w / 2 - 0.35, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.35, 0); sh.lineTo(-w / 2 - 0.35, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.6) / 2);
  const roof = mesh(rg, toon(roofColor, { map: roofTex }), 0.03); roof.position.y = h; g.add(roof);
  const ch = mesh(new THREE.BoxGeometry(0.4, 1, 0.4), toon(0x8b6a5a), 0.02); ch.position.set(w * 0.25, h + rh * 0.7, 0); g.add(ch);
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); return g;
}
house(-6.5, -14, 4.2, 3.6, 3.0, 0.35);
house(4.5, -17, 4.5, 3.8, 3.2, -0.15);
house(-1.2, -21, 4.0, 3.4, 2.8, 0.05, 0xd8743a);
house(10.5, -15, 4.0, 3.4, 3.0, -0.5, 0xd8743a);
house(-12, -20, 4.4, 3.6, 3.0, 0.6);
house(-3.5, -30, 4.0, 3.4, 2.8, 0.2);
house(8, -28, 4.0, 3.4, 2.8, -0.2, 0xd8743a);

// cây nón
function tree(x, z, s) {
  const g = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1 * s, 8), toon(0x6d4a30), 0.02); tr.position.y = 0.5 * s; g.add(tr);
  [[1.6, 2.0, 1.4], [1.25, 1.7, 2.3], [0.85, 1.3, 3.1]].forEach(([r, hh, y]) => {
    const c = mesh(new THREE.ConeGeometry(r * s, hh * s, 9), toon(0x3f8f4a), 0.025); c.position.y = y * s; g.add(c);
  });
  g.position.set(x, 0, z); scene.add(g);
}
[[-9, -24, 1.3], [-2, -26, 1.1], [3, -25, 1.4], [13, -22, 1.2], [-15, -27, 1.5], [6, -34, 1.6], [-8, -35, 1.5], [0, -38, 1.7], [15, -30, 1.4]]
  .forEach(a => tree(...a));

// ---------- tảng đá + bậc ----------
const rockGeo = new THREE.IcosahedronGeometry(1, 2);
{ const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    const n = 1 + (Math.sin(v.x * 5.1) * Math.cos(v.z * 4.3) + Math.sin(v.y * 6.7)) * 0.06;
    v.multiplyScalar(n); if (v.y < 0) v.y *= 0.2; p.setXYZ(i, v.x, v.y, v.z); }
  rockGeo.computeVertexNormals(); }
const rock = mesh(rockGeo, toon(0xdcc59b, { flatShading: true }), 0.03);
rock.scale.set(3.0, 1.05, 2.2); rock.position.set(0.3, 0, -9.5); scene.add(rock);
const ROCK_TOP = 1.02;
[[-2.6, 0.35, -9.2, 1.5, 0.7, 1.4], [-3.4, 0.2, -8.5, 1.4, 0.4, 1.2]].forEach(([x, y, z, w, h, d]) => {
  const b = mesh(new THREE.BoxGeometry(w, h, d), toon(0xe2d6bf), 0.025); b.position.set(x, y, z); scene.add(b);
});

// ---------- cổng PROVE IT ----------
const woodTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#6e4227'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,20,10,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 30; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, w / 2, y - 6, w, y + 3); g.stroke(); }
});
const wood = toon(0xffffff, { map: woodTex });
const gate = new THREE.Group(); scene.add(gate); gate.position.set(0.2, 0, -6.2);
[-3.0, 3.0].forEach(x => { const p = mesh(new THREE.BoxGeometry(0.55, 7.6, 0.55), wood, 0.03); p.position.set(x, 3.8, 0); gate.add(p);
  const br = mesh(new THREE.BoxGeometry(0.3, 1.9, 0.3), wood, 0.02); br.position.set(x - Math.sign(x) * 0.6, 6.4, 0); br.rotation.z = Math.sign(x) * 0.75; gate.add(br); });
const beam = mesh(new THREE.BoxGeometry(8.2, 0.45, 0.7), wood, 0.03); beam.position.y = 7.55; gate.add(beam);
const signTex = canvasTex(1024, 200, (g, w, h) => {
  g.fillStyle = '#7a4a2b'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,20,10,.3)'; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd() * 8 - 4); g.stroke(); }
  g.font = '900 128px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(40,20,10,.5)'; g.fillText('PROVE IT', w / 2 + 4, h / 2 + 8);
  g.fillStyle = '#f0d9a4'; g.fillText('PROVE IT', w / 2, h / 2 + 4);
});
const signMats = [wood, wood, wood, wood, toon(0xffffff, { map: signTex }), wood];
const sign = mesh(new THREE.BoxGeometry(5.2, 1.1, 0.25), signMats, 0.03); sign.position.set(0, 6.75, 0.3); gate.add(sign);
// dây đèn lồng
const ropeCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.8, 6.2, -6.1), new THREE.Vector3(-6, 4.9, -5.2), new THREE.Vector3(-10, 5.6, -4.5)]);
scene.add(new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 40, 0.025, 5), new THREE.MeshBasicMaterial({ color: 0x2a1c18 })));
[0.35, 0.75].forEach(u => { const l = mesh(new THREE.SphereGeometry(0.22, 16, 12), toon(0xd8413a, { emissive: 0x4a0d08 }), 0.015);
  l.scale.y = 1.25; l.position.copy(ropeCurve.getPoint(u)).add(new THREE.Vector3(0, -0.3, 0)); scene.add(l); });

// ---------- nhân vật ----------
// mặt 2D (port từ blender/faces.py): vẽ lên canvas, dán vào mảng cầu phía trước đầu
function drawFace(g, S, p) {
  g.clearRect(0, 0, S, S);
  const C = S / 2, R = S / 2, P = (x, y) => [C + x * R, C + y * R];
  const INK = '#261c24';
  const thick = (pts, wpx) => { g.strokeStyle = INK; g.lineWidth = wpx; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const arc = (cx, cy, w, h, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const u = 2 * i / n - 1; return P(cx + w * u, cy + h * (1 - u * u)); });
  const ex = 0.30, ey = 0.02, [lx, ly] = p.look || [0, 0];
  g.fillStyle = 'rgba(240,140,150,.55)';
  for (const s of [-1, 1]) { const [x, y] = P(s * 0.48, 0.25); g.beginPath(); g.ellipse(x, y, 0.13 * R, 0.07 * R, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) {
    const [cx, cy] = P(s * ex, ey);
    if (p.happy > 0.5) thick(arc(s * ex, ey + 0.03, 0.1, -0.09), 0.05 * R);
    else if (p.wide > 0.5) {
      g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 0.035 * R;
      g.beginPath(); g.ellipse(cx, cy, 0.13 * R, 0.145 * R, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(cx + lx * 0.07 * R, cy + ly * 0.07 * R, 0.045 * R, 0, 7); g.fill();
    } else {
      const op = Math.max(0, Math.min(1, p.open ?? 1));
      if (op < 0.15) thick([P(s * ex - 0.08, ey), P(s * ex + 0.08, ey)], 0.04 * R);
      else {
        const px = cx + lx * 0.055 * R, py = cy + ly * 0.055 * R, rx = 0.062 * R, ry = 0.088 * R * op;
        g.fillStyle = INK; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - rx * 0.35, py - ry * 0.45, 0.024 * R, 0, 7); g.fill();
      }
    }
    const bh = ey - 0.2 - (p.brow || 0), tl = p.browTilt || 0;
    thick([P(s * (ex - 0.09), bh + s * tl * 0.06), P(s * (ex + 0.09), bh - s * tl * 0.06)], 0.04 * R);
  }
  const my = 0.34, mo = p.mouthOpen || 0, oo = p.mouthO || 0, sm = p.smile ?? 0.4;
  if (oo > 0.05) {
    const [x, y] = P(0, my + 0.02);
    g.fillStyle = '#5c1e2c'; g.strokeStyle = INK; g.lineWidth = 0.028 * R;
    g.beginPath(); g.ellipse(x, y, 0.05 * R * (0.6 + oo * 0.6), 0.07 * R * (0.5 + oo * 0.7), 0, 0, 7); g.fill(); g.stroke();
  } else if (mo > 0.08) {
    const w = 0.13 + 0.05 * sm, pts = arc(0, my - 0.01, w, 0.1 + 0.12 * mo);
    g.fillStyle = '#5c1e2c'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill();
    g.save(); g.clip(); g.fillStyle = '#e26e78'; const [x, y] = P(0, my + 0.07 + 0.08 * mo);
    g.beginPath(); g.ellipse(x, y, 0.1 * R, 0.06 * R, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 0.03 * R; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke();
  } else thick(arc(0, my, 0.11, 0.07 * sm), 0.038 * R);
}

const SKIN = 0xf3eff7;
const { Arm, Leg, mixPose } = initLimbs({ toon, inkMat });
// ---------- TỶ LỆ v6 = v4 (người dùng chốt làm chuẩn) + thân ngắn lại 0,07, tay chân to hơn ----------
// H = 2,4 (đế giày → đỉnh đầu).  Đầu 0,29H · thân áo ≈0,31H · chân (gấu áo → đế) ≈0,40H
const PROP = {
  HR: 0.315, headScale: [1, 1, 1],   // v7: nhỏ hơn v6 10% (0,35 → 0,315)
  neckY: 1.70,              // chân đầu / cổ áo
  hemY: 0.95,               // gấu áo (v4: 0,88)
  torsoR: 0.245, torsoZ: 0.82,
  shoulder: [0.285, 1.57],
  arm: [0.37, 0.345], armR: 1.15, hand: 1.12,     // v4: armR 1,0 · hand 1,08
  hip: [0.12, 1.03],        // v4: 0,96
  leg: [0.48, 0.445], legR: 1.05, foot: 1.05,     // v4: 0,445/0,41 · legR 0,9
  neck: false, collarY: 1.715,
};
// thân áo len (dáng v4, rút ngắn phần dưới): vai tròn, eo hơi thon, gấu loe nhẹ
const torsoGeo = (() => {
  const P = PROP, y0 = P.hemY - 0.03, pts = [[0, y0], [0.255, y0], [0.272, y0 + 0.03], [0.266, y0 + 0.09], [0.252, 1.12], [0.248, 1.22],
    [0.252, 1.36], [0.248, 1.48], [0.232, 1.57], [0.19, 1.645], [0.12, 1.70], [0.05, 1.722], [0, 1.727]];
  // làm mượt đường cong bằng spline (không còn gãy cạnh ở gấu áo / vai → không sinh nét lốm đốm)
  const cv = new THREE.CatmullRomCurve3(pts.slice(1, -1).map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  const sm = cv.getSpacedPoints(90).map(v => new THREE.Vector2(v.x, v.y));
  const prof = [new THREE.Vector2(0, pts[0][1]), ...sm, new THREE.Vector2(0, pts[pts.length - 1][1])];
  const g = new THREE.LatheGeometry(prof, 64); g.scale(1, 1, P.torsoZ); return g;
})();
function person(o) {
  const { shirt, pants, hair = 0x3a2a22, skirt = false, scale = 1, style = 'short', face = false, shoe = 0x3b2a24 } = o;
  const P = PROP, HR = P.HR;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(scale);
  const tag = (obj, part) => obj.traverse(m => { if (m.isMesh) m.userData.part = part; });
  const torso = mesh(torsoGeo, toon(shirt), 0.022); body.add(torso); tag(torso, 'shirt');
  if (skirt) { const sk = mesh(new THREE.CylinderGeometry(0.25, 0.37, 0.38, 28), toon(pants), 0.02); sk.position.y = P.hemY - 0.1; body.add(sk); tag(sk, 'skirt'); }
  else { const hip = mesh(new THREE.CapsuleGeometry(0.212, 0.06, 6, 24), toon(pants), 0.02); hip.scale.set(1, 1, 0.78); hip.position.y = P.hip[1] - 0.02; /* nằm gọn trong vạt áo */ body.add(hip); tag(hip, 'pants'); }
  const collar = mesh(new THREE.TorusGeometry(0.07, 0.024, 8, 20), toon(0xffffff), 0.01); collar.rotation.x = Math.PI / 2; collar.position.y = P.collarY;
  if (P.neck) { const neck = mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 20), toon(SKIN), 0.01); neck.position.y = P.neckY - 0.005; body.add(neck); tag(neck, 'head'); } body.add(collar); tag(collar, 'collar');
  // va chạm cho tay: thân (ellipse) và đầu (cầu)
  const headC = new THREE.Vector3(0, P.neckY + HR * 0.95, 0.02);
  const colliders = [{ type: 'torso', y0: P.hemY - 0.1, y1: P.shoulder[1] - 0.05, rx: P.torsoR, rz: P.torsoR * P.torsoZ }, { type: 'sphere', c: headC, r: HR * 0.95 }];
  const legs = [-1, 1].map(s => { const l = new Leg({ s, hip: new THREE.Vector3(s * P.hip[0], P.hip[1], 0), pants, bare: skirt, shoe, L1: P.leg[0], L2: P.leg[1], r: P.legR, foot: P.foot });
    body.add(l.group); tag(l.tube.group, skirt ? 'legskin' : 'pants'); tag(l.foot, 'shoe'); return l; });
  const arms = [-1, 1].map(s => { const a = new Arm({ s, shoulder: new THREE.Vector3(s * P.shoulder[0], P.shoulder[1], 0), sleeve: shirt,
      L1: P.arm[0], L2: P.arm[1], r: P.armR, hand: P.hand, colliders });
    a.ctl.raise = 0.1; body.add(a.group); tag(a.tube.group, 'shirt'); tag(a.hand.root, 'hand'); return a; });
  // đầu
  const head = new THREE.Group(); head.position.y = P.neckY; head.scale.set(...P.headScale); body.add(head);
  const skull = mesh(new THREE.SphereGeometry(HR, 48, 32), toon(SKIN), 0.028); skull.position.y = HR * 0.95; head.add(skull); tag(skull, 'head');
  const hm = toon(hair), hk = HR / 0.42, hairG = new THREE.Group(); head.add(hairG);
  const cap = mesh(new THREE.SphereGeometry(HR * 1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0.025);
  cap.position.y = HR * 0.95; cap.rotation.x = -0.78; hairG.add(cap);
  if (style === 'long') { const b = mesh(new THREE.CylinderGeometry(HR * 1.02, HR * 1.1, HR * 1.5, 28, 1, true, Math.PI * 0.6, Math.PI * 0.8), hm, 0.02);
    b.position.set(0, HR * 0.38, 0); b.rotation.y = Math.PI; hairG.add(b); b.userData.body.material = toon(hair, { side: THREE.DoubleSide }); }
  if (style === 'spiky') for (let i = 0; i < 6; i++) { const sp = mesh(new THREE.ConeGeometry(0.09 * hk, 0.26 * hk, 8), hm, 0.018);
    const a = -0.9 + i * 0.36; sp.position.set(Math.sin(a) * 0.2 * hk, HR * 1.93, (-0.08 + Math.cos(a * 2) * 0.05) * hk); sp.rotation.z = -a * 0.6; hairG.add(sp); }
  if (style === 'pigtail') [-1, 1].forEach(s => { const pt = mesh(new THREE.SphereGeometry(0.16 * hk, 16, 12), hm, 0.02);
    pt.scale.set(0.8, 1.3, 0.8); pt.position.set(s * HR * 1.05, HR * 0.62, -0.1 * hk); hairG.add(pt); });
  tag(hairG, 'hair');
  let faceCtx = null, faceTex = null;
  if (face) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; faceCtx = c.getContext('2d');
    faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace;
    const fg = new THREE.SphereGeometry(HR * 1.004, 32, 20, Math.PI * 0.5 - Math.PI * 0.32, Math.PI * 0.64, Math.PI * 0.2, Math.PI * 0.6);
    const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, depthWrite: false }));
    fm.position.y = HR * 0.95; fm.userData.part = 'head'; head.add(fm);
  }
  root.userData.person = ++personCount;
  root.traverse(m => { if (m.isMesh && m.material.side !== THREE.BackSide) m.castShadow = true; });
  return { root, body, head, arms, legs, torso, update() { legs.forEach(l => l.update(-body.position.y)); arms.forEach(a => a.update()); }, setFace(p) { if (faceCtx) { drawFace(faceCtx, 1024, p); faceTex.needsUpdate = true; } } };
}
let personCount = 0;

// nhân vật chính (nhân vật riêng: cậu bé tóc đen gai, áo vàng) đứng trên đá, giơ tay gọi năng lực
const hero = person({ shirt: 0xf2c53d, pants: 0x3c5a8a, hair: 0x1f1a1f, style: 'spiky', face: true, scale: 0.8 });
hero.root.position.set(0.3, ROCK_TOP, -9.6); scene.add(hero.root);
// quả cầu sáng
const glowTex = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(225,245,255,.95)'); r.addColorStop(0.5, 'rgba(140,200,255,.35)'); r.addColorStop(1, 'rgba(140,200,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w); });
const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
scene.add(orb);
const sparks = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.userData = { a: rnd() * 6.28, r: 0.3 + rnd() * 0.9, sp: 0.4 + rnd() * 0.8, ph: rnd() }; scene.add(s); return s; });

// đám đông quay lưng ở tiền cảnh (như gốc), 1 bé gái nghiêng mặt ở mép phải
const crowd = [
  { o: { shirt: 0x7d4a7a, pants: 0x4a3426, hair: 0x2c2220 }, p: [-1.0, 0, 4.3], ry: Math.PI + 0.3 },
  { o: { shirt: 0xc2622f, pants: 0x9a8a70, hair: 0x1f1d22, skirt: true }, p: [0.95, 0, 2.9], ry: Math.PI - 0.15 },
  { o: { shirt: 0x8a4f78, pants: 0x5a3c34, hair: 0x5c4a44, style: 'long', skirt: true }, p: [1.45, 0, 4.3], ry: Math.PI - 0.35 },
  { o: { shirt: 0x5a7fa8, pants: 0x3e3a3a, hair: 0x6b4630 }, p: [-1.2, 0, -2.6], ry: Math.PI + 0.05, s: 0.95 },
  { o: { shirt: 0x8a5ec0, pants: 0x3c7fb0, hair: 0xd9792f, style: 'pigtail', skirt: true, face: true }, p: [-0.75, 0, 1.6], ry: Math.PI - 1.2, s: 0.68 },
].map(c => { const ps = person(c.o); ps.root.position.set(...c.p); ps.root.rotation.y = c.ry; if (c.s) ps.root.scale.setScalar(c.s); scene.add(ps.root); return ps; });
// người xa phía sau đá (quần chúng nhỏ)
const far = [[-4.2, -11.5, 0x6f9d5a], [4.6, -11.8, 0xb5583a], [-5.4, -10.2, 0x4d74a3], [5.9, -10.4, 0x9c6fb4]].map(([x, z, c], i) => {
  const ps = person({ shirt: c, pants: 0x4a3a30, hair: [0x3a2a22, 0x8a5a2a][i % 2], face: true }); ps.root.position.set(x, 0, z); ps.root.rotation.y = -x * 0.06; scene.add(ps.root); return ps; });

// ---------- phụ đề từng chữ ----------
const SUBS = [[0, 0.85, 'EVERYONE'], [0.85, 1.35, 'HERE'], [1.35, 1.8, 'HAS'], [1.8, 2.9, 'A POWER'], [2.9, 3.6, 'PROVE'], [3.6, 5, 'IT.']];
const subEl = document.getElementById('sub');

// ---------- hoạt hình ----------
const ss = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const blink = (t, ts) => { for (const b of ts) if (t > b && t < b + 0.14) return Math.abs((t - b) / 0.07 - 1); return 1; };

window.renderFrame = (frame, fps = 30) => {
  const t = frame / fps;
  if (SHOT === 'tay') return renderTay(t);
  // máy quay: thấp ngang ngực đám đông, ngửa lên cổng, đẩy vào chậm + trôi ngang
  const k = ss(0, 4.5, t);
  camera.position.set(0.25 - 0.35 * k, 2.25 + 0.1 * k, 7.4 - 0.7 * k);
  camera.lookAt(0.3 - 0.1 * k, 3.15, -9);
  camera.rotateZ(-0.07 + 0.03 * k);

  // hero: nhún (anticipation) rồi bật, hai tay giơ chữ V
  const raise = ss(0.35, 0.85, t), dip = Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.06;
  const bob = Math.sin(t * 7) * 0.025 * raise;
  hero.root.position.y = ROCK_TOP - dip * 0.62 + bob + 0.05 * Math.max(0, Math.sin(ss(0.35, 0.7, t) * Math.PI));
  hero.body.position.y = -dip * 1.4;   // nhún bằng gập gối (chân IK giữ bàn chân trên đá)
  hero.arms.forEach((a, i) => Object.assign(a.ctl, { raise: 0.12 + raise * 2.35 + Math.sin(t * 7 + i) * 0.06 * raise, flex: 0.2 * raise,
    bend: 0.3 - 0.12 * raise + 0.08 * Math.sin(t * 7 + i + 1) * raise, plane: 0.6 * raise, twist: 0.4 * raise, pose: mixPose('relax', 'open', raise) }));
  hero.head.rotation.x = -0.18 * raise + dip; hero.head.rotation.z = Math.sin(t * 3.5) * 0.06;
  const hf = { open: blink(t, [0.2, 3.3]), smile: 0.3, look: [0, -0.4] };
  if (t > 0.35 && t < 1.6) Object.assign(hf, { wide: 1, mouthO: ss(0.35, 0.5, t), brow: 0.08, look: [0, -0.8] });
  else if (t >= 1.6 && t < 3.0) Object.assign(hf, { happy: 1, mouthOpen: 0.55 + 0.3 * Math.sin(t * 16), smile: 1, brow: 0.05 });
  else if (t >= 3.0) Object.assign(hf, { browTilt: 0.8, smile: 0.9, look: [0, 0.1] });
  hero.setFace(hf);
  // quả cầu sáng ngay trên tay
  const hp = hero.root.position;
  orb.position.set(hp.x, hp.y + 2.2 * 0.8 + 0.75, hp.z + 0.1);
  const os = (0.25 + 1.1 * ss(0.5, 1.0, t)) * (1 + Math.sin(t * 9) * 0.08); orb.scale.set(os, os, 1);
  sparks.forEach((s, i) => { const d = s.userData, life = ((t * d.sp + d.ph) % 1);
    const r = d.r * (0.4 + life), a = d.a + t * 1.2;
    s.position.set(orb.position.x + Math.cos(a) * r, orb.position.y - 0.2 + life * 1.8, orb.position.z + Math.sin(a) * r * 0.5);
    const sc = 0.12 * (1 - life) * ss(0.6, 1.0, t); s.scale.set(sc, sc, 1); });

  // đám đông: thở, nghiêng đầu; người bên phải giơ tay chỉ lên đá từ giây 1,5
  crowd.forEach((c, i) => {
    c.torso.scale.y = 1 + Math.sin(t * 2.2 + i) * 0.015;
    c.head.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.05;
    c.head.rotation.x = -0.12 - 0.08 * ss(0.4, 1.0, t);
    c.body.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.01;
  });
  const pt = ss(1.4, 1.9, t);
  Object.assign(crowd[1].arms[1].ctl, { flex: pt * 2.1, raise: 0.1 + pt * 0.2, bend: 0.3 - pt * 0.2, twist: pt * 0.6, pose: mixPose('relax', 'point', pt) });
  Object.assign(crowd[0].arms[0].ctl, { raise: 0.12 + ss(2.4, 2.9, t) * 0.9, bend: 0.3 + ss(2.4, 2.9, t) * 0.6 });
  const girl = crowd[4];
  girl.head.rotation.y = -0.5 - 0.75 * ss(0.8, 1.3, t);
  girl.setFace(t < 1.3 ? { open: blink(t, [0.5]), smile: 0.2, look: [-0.5, -0.4] }
    : t < 2.6 ? { wide: 1, mouthO: 1, brow: 0.07, look: [-0.4, -0.7] }
    : { happy: 1, mouthOpen: 0.4 + 0.3 * Math.abs(Math.sin(t * 14)), smile: 1 });
  { const u = ss(2.6, 2.95, t); Object.assign(girl.arms[1].ctl, { raise: 0.12 + 2.1 * u, plane: 1.4 * u, bend: 0.3 + 1.0 * u + 0.3 * u * Math.sin(t * 13), pose: mixPose('relax', 'open', u) }); } girl.body.position.y = 0.06 * Math.max(0, Math.sin(ss(2.6, 3.0, t) * Math.PI));
  far.forEach((f, i) => { f.setFace({ open: blink(t, [0.6 + i * 0.7]), wide: t > 1 + i * 0.2 ? 1 : 0, mouthO: t > 1 + i * 0.2 ? 0.7 : 0, look: [0, -0.6] });
    const u = ss(1.2 + i * 0.25, 1.6 + i * 0.25, t); Object.assign(f.arms[i % 2].ctl, { raise: 0.12 + 2.2 * u, bend: 0.3 + 0.3 * u, pose: mixPose('relax', 'open', u) }); });
  [hero, ...crowd, ...far].forEach(p => p.update());

  const s = SUBS.find(([a, b]) => t >= a && t < b);
  subEl.textContent = s ? s[2] : '';
  drawOutlined(scene, camera);
};
// ---------- shot cận "tay" : khoe khớp tay, bàn tay, chân ----------
// Cậu bé đi tới (chân IK bám đất, gót-mũi, nhón gót khi đẩy), dừng nhún gối, chống nạnh + vẫy tay,
// chỉ tay sang bé gái, nắm đấm ăn mừng + nhún nhảy. Bé gái: dồn trọng tâm, áp tay lên má, chắp tay, vỗ tay.
let boy2, girl2;
function setupTay() {
  [hero, ...crowd, ...far].forEach(p => p.root.visible = false);
  orb.visible = false; sparks.forEach(s => s.visible = false);
  boy2 = person({ shirt: 0xf2c53d, pants: 0x4a3a32, hair: 0x1f1a1f, style: 'spiky', face: true, shoe: 0x3d4f8a });
  girl2 = person({ shirt: 0x8a5ec0, pants: 0x3c7fb0, hair: 0xd9792f, style: 'pigtail', skirt: true, face: true, scale: 0.93, shoe: 0x2a2228 });
  scene.add(boy2.root, girl2.root);
  girl2.root.position.set(0.58, 0, 0.75); girl2.root.rotation.y = -0.35;
  subEl.style.display = 'none';
}
const lerp = (a, b, u) => a + (b - a) * u;
function renderTay(t) {
  if (!boy2) setupTay();
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---- máy quay: toàn thân lúc đi → đẩy vào trung cảnh khi diễn tay ----
  const c1 = ss(1.5, 2.6, t), c2 = ss(4.4, 4.9, t);
  camera.position.set(lerp(0.15, 0.02, c1), lerp(1.2, 1.35, c1) - 0.1 * c2, lerp(5.0, 3.9, c1) + 0.45 * c2);
  camera.lookAt(lerp(0.1, 0.02, c1), lerp(0.95, 1.22, c1) - 0.15 * c2, 0.5);

  // ---- cậu bé: đi bộ không trượt chân ----
  const B = boy2, D = 0.84, T0 = 0, T1 = 1.75;                 // D = chiều dài 1 chu kỳ (2 bước)
  const u = ss(T0, T1, t) * 0.55 + Math.min(1, Math.max(0, (t - T0) / (T1 - T0))) * 0.45;   // tốc độ giảm dần khi dừng
  const dist = u * 2 * D - 0.0001;                              // 2 chu kỳ = 4 bước
  B.root.position.set(-0.3, 0, -0.95 + dist); B.root.rotation.y = 0.12 * c1;
  const walkW = 1 - ss(T1 - 0.15, T1 + 0.2, t);
  const legPose = (ph) => {                                     // ph ∈ [0,1): 0–0.6 tì đất, 0.6–1 bước
    const p = ((ph % 1) + 1) % 1;
    if (p < 0.6) return { z: 0.3 * D - p * D, y: 0, ankle: 0.55 * ss(0.38, 0.6, p) };
    const q = (p - 0.6) / 0.4, e = q * q * (3 - 2 * q);
    return { z: -0.3 * D + e * 0.6 * D, y: 0.11 * Math.sin(Math.PI * q) * (1 - q * 0.3), ankle: lerp(0.5, -0.2, ss(0, 0.8, q)) };
  };
  const ph = dist / D;
  // nhún khi dừng (gối gập rồi duỗi), nhún chuẩn bị nhảy, nhảy, tiếp đất
  const settle = Math.sin(ss(T1 - 0.05, T1 + 0.45, t) * Math.PI) * 0.06;
  const squat = 0.2 * Math.sin(ss(4.55, 4.95, t) * Math.PI / 2) * (1 - ss(4.95, 5.05, t)) + 0.16 * Math.sin(ss(5.4, 5.85, t) * Math.PI);
  const jump = 0.32 * Math.sin(ss(4.98, 5.42, t) * Math.PI);
  const bob = walkW * (0.035 * Math.cos(4 * Math.PI * ph) - 0.035);
  B.body.position.y = bob - settle - squat;
  B.root.position.y = jump;
  B.legs.forEach((l, i) => {
    const lp = legPose(ph + (i ? 0.5 : 0));
    const ground = -B.body.position.y - jump;                  // mặt đất trong khung thân
    const restZ = i ? 0.02 : 0.0;
    const z = lerp(restZ, lp.z, walkW), y = lerp(0, lp.y, walkW);
    l.ctl.foot = V3(l.H.x * (1 + 0.15 * ss(4.5, 4.9, t) * (1 - ss(5.5, 5.9, t))), ground + l.ankleH + y, z);
    l.ctl.ankle = lerp(0, lp.ankle, walkW) + 0.55 * Math.sin(ss(4.98, 5.42, t) * Math.PI);   // duỗi mũi chân khi bay
    if (jump > 0.02) l.ctl.foot.y = ground + l.ankleH + jump * 0.35;   // chân hơi co trên không
  });
  // tay đung đưa ngược chân, cẳng tay trễ pha (follow-through)
  const sw = Math.sin(2 * Math.PI * ph) * walkW;
  const [aR, aL] = B.arms;                                       // aR: tay phải (s=-1), aL: tay trái
  const walkArm = (a, sgn) => Object.assign(a.ctl, { target: null, raise: 0.14, flex: 0.45 * sgn * sw, plane: 0,
    bend: 0.35 + 0.25 * Math.max(0, sgn * Math.sin(2 * Math.PI * ph - 0.7)) * walkW, twist: 0, wristX: 0.1, wristZ: 0, pose: 'relax' });
  walkArm(aR, 1); walkArm(aL, -1);
  // 2.0–3.5: tay trái chống nạnh (IK), tay phải vẫy (khuỷu bản lề, cổ tay lắc, ngón xoè)
  const wv = ss(1.9, 2.3, t) * (1 - ss(3.4, 3.7, t));
  if (wv > 0) {
    const wave = Math.sin((t - 2.0) * 11);
    Object.assign(aR.ctl, { raise: lerp(aR.ctl.raise, 0.55, wv), flex: lerp(aR.ctl.flex, 0.4, wv), plane: 1.85 * wv,
      bend: lerp(aR.ctl.bend, 1.95 + 0.3 * wave, wv), twist: -0.15 * wv, wristZ: 0.3 * wave * wv, wristX: -0.15 * wv, pose: mixPose('relax', 'open', wv) });
    const akimbo = ss(1.95, 2.35, t) * (1 - ss(4.4, 4.7, t));
    aL.ctl.target = V3(lerp(0.4, 0.3, akimbo), lerp(0.95, 1.06, akimbo), lerp(0.05, 0.02, akimbo));
    aL.ctl.hint = V3(1, 0.15, -0.6); aL.ctl.pose = mixPose('relax', 'fist', akimbo * 0.6); aL.ctl.twist = -1.2 * akimbo; aL.ctl.wristX = 0.5 * akimbo;
  }
  // 3.5–4.5: chỉ tay trái về phía bé gái (vai gập + dạng, khuỷu duỗi, ngón trỏ duỗi)
  const pt2 = ss(3.45, 3.8, t) * (1 - ss(4.45, 4.65, t));
  if (pt2 > 0) {
    aL.ctl.target = null;
    Object.assign(aL.ctl, { raise: lerp(0.14, 0.95, pt2), flex: lerp(0, 1.05, pt2), plane: 0, bend: lerp(0.35, 0.12, pt2), twist: 1.35 * pt2,
      wristX: 0.05, wristZ: -0.15 * pt2, pose: mixPose('relax', 'point', pt2) });
    B.root.rotation.y = 0.12 + 0.35 * pt2;
  }
  // 4.5–6: nắm đấm ăn mừng: hai tay co, nắm chặt, giật xuống khi nhún, giơ cao khi nhảy
  const fp = ss(4.45, 4.75, t);
  if (fp > 0) {
    const air = Math.sin(ss(4.98, 5.42, t) * Math.PI);
    [aR, aL].forEach((a, i) => Object.assign(a.ctl, { target: null, raise: lerp(a.ctl.raise, 0.55 + 1.6 * air, fp), flex: lerp(a.ctl.flex, 0.55 - 0.3 * air, fp),
      plane: lerp(a.ctl.plane, 0.9 * air, fp), bend: lerp(a.ctl.bend, 2.25 - 1.3 * air, fp), twist: lerp(a.ctl.twist, 0.3, fp),
      wristX: 0, wristZ: 0, pose: mixPose('relax', 'fist', fp) }));
    B.root.rotation.y = lerp(B.root.rotation.y, 0.1, fp);
  }
  B.torso.rotation.y = -0.12 * sw; B.torso.scale.y = 1 + Math.sin(t * 2.4) * 0.012;
  B.head.rotation.set(-0.06 * wv + 0.1 * squat, 0.25 * pt2, Math.sin(t * 2.1) * 0.04 + 0.08 * wv);
  const bf = { open: blink(t, [0.7, 2.9, 4.3]), smile: 0.5, look: [0, 0] };
  if (wv > 0.3) Object.assign(bf, { happy: 1, mouthOpen: 0.5 + 0.25 * Math.sin(t * 15), smile: 1 });
  else if (pt2 > 0.3) Object.assign(bf, { browTilt: 0.7, smile: 0.9, look: [0.8, 0] });
  else if (fp > 0.3) Object.assign(bf, { happy: 1, mouthOpen: 0.85, smile: 1, brow: 0.06 });
  B.setFace(bf);

  // ---- bé gái: đứng dồn trọng tâm, áp tay lên má, chắp tay, vỗ tay ----
  const G = girl2, [gR, gL] = G.arms;
  const shift = Math.sin(t * 1.6) * 0.03;
  G.body.position.set(shift, -0.01 - 0.012 * Math.abs(Math.sin(t * 1.6)), 0);
  G.legs.forEach((l, i) => { l.ctl.foot = V3(l.H.x - shift + (i ? 0.03 : -0.03), -G.body.position.y + l.ankleH, i ? -0.03 : 0.04); l.ctl.yaw = i ? -0.15 : 0.15; });
  G.legs[1].ctl.ankle = 0.25 * ss(2.0, 2.4, t) * (1 - ss(3.4, 3.7, t));   // nhón gót e thẹn
  [gR, gL].forEach(a => Object.assign(a.ctl, { target: null, hint: null, raise: 0.13, flex: 0.05, plane: 0, bend: 0.3, twist: 0, wristX: 0.1, wristZ: 0, pose: 'relax' }));
  const cheek = ss(2.0, 2.45, t) * (1 - ss(3.3, 3.6, t));
  if (cheek > 0) {                                                // IK: lòng bàn tay áp má phải
    gR.ctl.target = V3(lerp(-0.42, -0.28, cheek), lerp(1.0, 1.66, cheek), lerp(0.05, 0.22, cheek));
    gR.ctl.hint = V3(-0.6, -1, 0.15); gR.ctl.pose = mixPose('relax', 'cup', cheek); gR.ctl.twist = 0.9 * cheek; gR.ctl.wristX = -0.5 * cheek;
  }
  const clasp = ss(3.4, 3.8, t);
  [gR, gL].forEach(a => { a.ctl.palm = null; a.ctl.finger = null; });
  if (clasp > 0) {
    // chắp tay rồi vỗ tay: hai lòng bàn tay úp vào nhau theo phương ngang, ngón chĩa ra trước–lên.
    // Cổ tay dừng ở x = ±CONTACT (nửa độ dày bàn tay + ụ ngón cái) → hai tay chạm đúng mặt, không xuyên.
    const CONTACT = 0.046, OPEN = 0.19;
    const tc = t - 4.6;                                           // 3 lần vỗ, mỗi lần 0,32 s
    const clapOn = ss(4.5, 4.65, t) * (1 - ss(5.65, 5.8, t));
    const ph = (tc / 0.32) % 1;
    const sep = tc > 0 ? Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, ph))), 1.6) : 0;   // 0 = chạm nhau
    const gap = CONTACT + (OPEN - CONTACT) * sep * clapOn;
    [gR, gL].forEach((a, i) => { const s = i ? 1 : -1;
      a.ctl.target = V3(lerp(s * 0.4, s * gap, clasp), lerp(1.0, 1.2, clasp) + 0.02 * sep * clapOn, lerp(0.05, 0.3, clasp));
      a.ctl.hint = V3(s, -1, -0.35); a.ctl.twist = 0; a.ctl.wristX = 0;
      a.ctl.pose = mixPose('relax', 'flat', clasp);
      a.ctl.palm = V3(-s, 0, 0); a.ctl.finger = V3(s * 0.12 * sep * clapOn, 0.55, 0.83); a.ctl.orientW = clasp; });
  }
  G.head.rotation.set(0.05, -0.15 + 0.25 * cheek, -0.18 * cheek + Math.sin(t * 1.6) * 0.03);
  G.setFace(cheek > 0.3 ? { happy: 1, smile: 1, mouthOpen: 0.2, lash: true }
    : t > 4.5 ? { happy: 1, mouthOpen: 0.6 + 0.2 * Math.sin(t * 16), smile: 1 }
    : t > 3.5 ? { wide: 1, mouthO: 0.8, brow: 0.07, look: [-0.7, 0] }
    : { open: blink(t, [1.2]), smile: 0.4, look: [-0.6, 0] });
  B.update(); G.update();
  drawOutlined(scene, camera);
}

window.renderFrame(0);
window.__ready = true;
