// u8 — dựng lại shot "cổng PROVE IT" (gốc 00:01.2–00:05.4) bằng Three.js
// Kỹ thuật: toon mềm + viền mực (inverted hull), đầu cầu + mặt 2D vẽ Canvas từng khung,
// tóc là vỏ cầu, bóng đổ mềm, trời tranh 2D + mây sprite, phụ đề từng chữ.
import * as THREE from 'three';

const W = 540, H = 960;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('wrap').prepend(renderer.domElement);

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
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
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
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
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
function limb(len, r, color, ink = 0.018) {
  const g = new THREE.Group();
  const m = mesh(new THREE.CapsuleGeometry(r, len, 4, 10), toon(color), ink); m.position.y = -len / 2; g.add(m);
  return g;
}
function person(o) {
  const { shirt, pants, hair = 0x3a2a22, skirt = false, scale = 1, style = 'short', face = false } = o;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(scale);
  const legL = limb(0.6, 0.085, skirt ? SKIN : pants), legR = limb(0.6, 0.085, skirt ? SKIN : pants);
  legL.position.set(-0.14, 0.78, 0); legR.position.set(0.14, 0.78, 0); body.add(legL, legR);
  [legL, legR].forEach(l => { const sh = mesh(new THREE.SphereGeometry(0.12, 12, 8), toon(0x3b2a24), 0.015);
    sh.scale.set(1, 0.6, 1.5); sh.position.set(0, -0.7, 0.05); l.add(sh); });
  const torso = mesh(new THREE.CapsuleGeometry(0.27, 0.42, 4, 14), toon(shirt), 0.022);
  torso.scale.set(1, 1, 0.78); torso.position.y = 1.12; body.add(torso);
  if (skirt) { const sk = mesh(new THREE.CylinderGeometry(0.27, 0.42, 0.45, 16), toon(pants), 0.02); sk.position.y = 0.78; body.add(sk); }
  else { const hip = mesh(new THREE.CapsuleGeometry(0.26, 0.1, 4, 14), toon(pants), 0.02); hip.scale.set(1, 1, 0.78); hip.position.y = 0.86; body.add(hip); }
  const collar = mesh(new THREE.TorusGeometry(0.11, 0.035, 6, 16), toon(0xffffff), 0.01); collar.rotation.x = Math.PI / 2; collar.position.y = 1.52; body.add(collar);
  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * 0.3, 1.43, 0);
    const up = limb(0.42, 0.065, shirt); a.add(up);
    const hand = mesh(new THREE.SphereGeometry(0.085, 12, 10), toon(SKIN), 0.015); hand.position.y = -0.56; a.add(hand);
    a.rotation.z = s * 0.12; body.add(a); return a;
  });
  // đầu
  const head = new THREE.Group(); head.position.y = 1.58; body.add(head);
  const HR = 0.42;
  const skull = mesh(new THREE.SphereGeometry(HR, 40, 28), toon(SKIN), 0.028); skull.position.y = HR * 0.92; head.add(skull);
  // tóc: vỏ cầu nghiêng về sau
  const hm = toon(hair);
  const cap = mesh(new THREE.SphereGeometry(HR * 1.05, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0.025);
  cap.position.y = HR * 0.92; cap.rotation.x = -0.78; head.add(cap);
  if (style === 'long') { const b = mesh(new THREE.CylinderGeometry(HR * 1.02, HR * 1.1, HR * 1.5, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8), hm, 0.02);
    b.position.set(0, HR * 0.35, 0); b.rotation.y = Math.PI; head.add(b); b.userData.body.material = toon(hair, { side: THREE.DoubleSide }); }
  if (style === 'spiky') for (let i = 0; i < 6; i++) { const sp = mesh(new THREE.ConeGeometry(0.09, 0.26, 7), hm, 0.018);
    const a = -0.9 + i * 0.36; sp.position.set(Math.sin(a) * 0.2, HR * 1.9, -0.08 + Math.cos(a * 2) * 0.05); sp.rotation.z = -a * 0.6; head.add(sp); }
  if (style === 'pigtail') [-1, 1].forEach(s => { const pt = mesh(new THREE.SphereGeometry(0.16, 14, 10), hm, 0.02);
    pt.scale.set(0.8, 1.3, 0.8); pt.position.set(s * HR * 1.05, HR * 0.6, -0.1); head.add(pt); });
  let faceCtx = null, faceTex = null;
  if (face) {
    const c = document.createElement('canvas'); c.width = c.height = 512; faceCtx = c.getContext('2d');
    faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace;
    const fg = new THREE.SphereGeometry(HR * 1.004, 32, 20, Math.PI * 0.5 - Math.PI * 0.32, Math.PI * 0.64, Math.PI * 0.2, Math.PI * 0.6);
    const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, depthWrite: false }));
    fm.position.y = HR * 0.92; head.add(fm);
  }
  root.traverse(m => { if (m.isMesh && m.material.side !== THREE.BackSide) m.castShadow = true; });
  return { root, body, head, arms, legs: [legL, legR], torso, setFace(p) { if (faceCtx) { drawFace(faceCtx, 512, p); faceTex.needsUpdate = true; } } };
}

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
  // máy quay: thấp ngang ngực đám đông, ngửa lên cổng, đẩy vào chậm + trôi ngang
  const k = ss(0, 4.5, t);
  camera.position.set(0.25 - 0.35 * k, 2.25 + 0.1 * k, 7.4 - 0.7 * k);
  camera.lookAt(0.3 - 0.1 * k, 3.15, -9);
  camera.rotateZ(-0.07 + 0.03 * k);

  // hero: nhún (anticipation) rồi bật, hai tay giơ chữ V
  const raise = ss(0.35, 0.85, t), dip = Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.06;
  const bob = Math.sin(t * 7) * 0.025 * raise;
  hero.root.position.y = ROCK_TOP - dip * 0.62 + bob + 0.05 * Math.max(0, Math.sin(ss(0.35, 0.7, t) * Math.PI));
  hero.body.scale.y = 1 - dip * 0.6;
  hero.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (0.12 + raise * 2.45 + Math.sin(t * 7 + i) * 0.06 * raise); a.rotation.x = -0.15 * raise; });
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
  crowd[1].arms[1].rotation.z = -(0.12 + pt * 1.9); crowd[1].arms[1].rotation.x = -pt * 0.6;
  crowd[0].arms[0].rotation.z = 0.12 + ss(2.4, 2.9, t) * 0.9;
  const girl = crowd[4];
  girl.head.rotation.y = -0.5 - 0.75 * ss(0.8, 1.3, t);
  girl.setFace(t < 1.3 ? { open: blink(t, [0.5]), smile: 0.2, look: [-0.5, -0.4] }
    : t < 2.6 ? { wide: 1, mouthO: 1, brow: 0.07, look: [-0.4, -0.7] }
    : { happy: 1, mouthOpen: 0.4 + 0.3 * Math.abs(Math.sin(t * 14)), smile: 1 });
  girl.arms[1].rotation.z = -(0.12 + 2.3 * ss(2.6, 2.95, t)); girl.body.position.y = 0.06 * Math.max(0, Math.sin(ss(2.6, 3.0, t) * Math.PI));
  far.forEach((f, i) => { f.setFace({ open: blink(t, [0.6 + i * 0.7]), wide: t > 1 + i * 0.2 ? 1 : 0, mouthO: t > 1 + i * 0.2 ? 0.7 : 0, look: [0, -0.6] });
    f.arms[i % 2].rotation.z = (i % 2 ? -1 : 1) * (0.12 + 2.2 * ss(1.2 + i * 0.25, 1.6 + i * 0.25, t)); });
  clouds.forEach((c, i) => c.position.x += 0); // mây đứng yên, thị sai do máy quay

  const s = SUBS.find(([a, b]) => t >= a && t < b);
  subEl.textContent = s ? s[2] : '';
  renderer.render(scene, camera);
};
window.renderFrame(0);
window.__ready = true;
