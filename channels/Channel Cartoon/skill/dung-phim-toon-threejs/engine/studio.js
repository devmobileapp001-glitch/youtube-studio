// studio.js — lõi engine "Toon Three.js u8" (tỷ lệ v8 người dùng chốt 08/12/2026)
// createStudio() trả về S: THREE, scene, camera, renderer, person(), toon(), mesh(), canvasTex(), PROP, mixPose, POSES,
// hàm thời gian (ss, lerp, blink, V3), phụ đề (S.subs) và S.draw() (viền mực hậu kỳ màn hình).
import * as THREE from 'three';
import { initLimbs } from './limbs.js';
import { makeOutliner } from './outline.js';

export function createStudio({ W = 540, H = 960, fov = 52, fog = [0xb4cfec, 18, 62], rChar = 6.5, rEnv = 2.6, ss: superS = 2, cel2 = false } = {}) {
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('wrap').prepend(renderer.domElement);
const drawOutlined = makeOutliner(renderer, { rChar, rEnv, ss: superS });
const scene = new THREE.Scene();
if (fog) scene.fog = new THREE.Fog(...fog);
const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200);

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
// thang toon: mặc định 4 bậc mềm; khi cel2: true → 2 bậc sắc cạnh chuẩn u7 Anime 2D (NearestFilter)
const grad = (() => {
  const d = cel2 ? new Uint8Array([145, 255]) : new Uint8Array([120, 165, 215, 255]);
  const t = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = cel2 ? THREE.NearestFilter : THREE.LinearFilter;
  t.needsUpdate = true; return t;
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

// ---------- ánh sáng mặc định (đổi được qua S.sun / S.hemi) ----------
const hemi = new THREE.HemisphereLight(0xb9cdf5, 0xc9a27c, 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
sun.position.set(-9, 16, 10); sun.target.position.set(0, 0, -8); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06;
scene.add(sun, sun.target);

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
  if (p.blush !== false) for (const s of [-1, 1]) { const [x, y] = P(s * 0.48, 0.25); g.beginPath(); g.ellipse(x, y, 0.13 * R, 0.07 * R, 0, 0, 7); g.fill(); }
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
      else if (p.cool) {
        // mắt lạnh lùng: tròng to nhưng mí trên phẳng, nặng, sụp che 1/3 tròng (nửa khép) · đuôi mắt hơi xếch nhọn · 1 đốm sáng nhỏ · mi dưới chỉ 1 nét ngắn ở đuôi
        const w = 0.125, h = 0.122 * op, hl = (p.lid ?? 0.3) + 0.25 * (p.squint || 0), yc = ey + 0.02;
        const top = P(0, yc)[1], lidY = top - h * R * (1 - 2 * hl);                  // mí trên phẳng: cao độ cắt
        const xi = cx - s * w * R, xo = cx + s * w * R;
        const shape = () => { g.beginPath(); g.moveTo(xi, lidY + 0.012 * R); g.quadraticCurveTo(cx, lidY - 0.012 * R, xo + s * 0.01 * R, lidY - 0.02 * R);
          g.quadraticCurveTo(cx + s * w * R * 0.9, top + h * R * 0.95, cx, top + h * R); g.quadraticCurveTo(xi - s * 0.01 * R, top + h * R * 0.8, xi, lidY + 0.012 * R); g.closePath(); };
        g.save(); shape(); g.fillStyle = '#f6f7fb'; g.fill(); g.clip();
        const ix = cx + lx * 0.04 * R, iy = top + ly * 0.03 * R + 0.01 * R, ir = 0.088 * R;
        const gr = g.createLinearGradient(ix, iy - ir, ix, iy + ir); gr.addColorStop(0, p.irisDark || '#0b4f66'); gr.addColorStop(0.55, p.iris || '#21c7da'); gr.addColorStop(1, p.irisLight || '#a8fbff');
        g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
        g.fillStyle = '#0d1a22'; g.beginPath(); g.ellipse(ix, iy + 0.005 * R, ir * 0.36, ir * 0.5, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(xi - R, lidY - R, 2 * R, R + 0.03 * R);                     // bóng mí đổ xuống tròng
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * ir * 0.3, lidY + 0.035 * R, ir * 0.17, ir * 0.12, 0, 0, 7); g.fill();
        g.restore();
        g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.05 * R;        // mí trên dày, đuôi nhọn vuốt ra
        g.beginPath(); g.moveTo(xi, lidY + 0.012 * R); g.quadraticCurveTo(cx, lidY - 0.012 * R, xo + s * 0.01 * R, lidY - 0.02 * R); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.moveTo(xo - s * 0.03 * R, lidY - 0.035 * R); g.lineTo(xo + s * 0.055 * R, lidY - 0.045 * R); g.lineTo(xo - s * 0.01 * R, lidY + 0.02 * R); g.fill();
        g.lineWidth = 0.016 * R; g.beginPath(); g.moveTo(cx + s * w * R * 0.35, top + h * R * 0.98); g.quadraticCurveTo(cx + s * w * R * 0.85, top + h * R * 0.8, xo, top + h * R * 0.35); g.stroke();
      }
      else if (p.cute) {
        // mắt to tròn kiểu anime cute: lòng trắng bầu dục đứng, tròng lớn chuyển sắc gần kín mắt, đồng tử, 3 đốm sáng, mi trên dày cong + 2 sợi mi vểnh ở đuôi
        const w = 0.118, h = 0.148 * op * (1 - 0.35 * (p.squint || 0)), yc = ey;
        g.save(); g.beginPath(); g.ellipse(cx, P(0, yc)[1], w * R, h * R, 0, 0, 7); g.fillStyle = '#fdfdff'; g.fill(); g.clip();
        const ix = cx + lx * 0.035 * R, iy = P(0, yc)[1] + ly * 0.035 * R + 0.012 * R, irx = 0.092 * R, iry = 0.118 * R;
        const gr = g.createLinearGradient(ix, iy - iry, ix, iy + iry); gr.addColorStop(0, p.irisDark || '#0d5f74'); gr.addColorStop(0.5, p.iris || '#21c7da'); gr.addColorStop(1, p.irisLight || '#a8fbff');
        g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, irx, iry, 0, 0, 7); g.fill();
        g.strokeStyle = p.irisDark || '#0d5f74'; g.lineWidth = 0.012 * R; g.stroke();
        g.fillStyle = '#0f1d26'; g.beginPath(); g.ellipse(ix, iy + 0.01 * R, irx * 0.45, iry * 0.48, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(ix, iy + iry * 0.55, irx * 0.6, iry * 0.25, 0, 0, 7); g.fill();     // ánh phản quang đáy tròng
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * irx * 0.35 - irx * 0.05, iy - iry * 0.42, irx * 0.36, iry * 0.3, -0.4, 0, 7); g.fill();   // đốm sáng lớn
        g.beginPath(); g.arc(ix + irx * 0.38, iy + iry * 0.32, irx * 0.15, 0, 7); g.fill();
        g.beginPath(); g.arc(ix - irx * 0.05, iy - iry * 0.05, irx * 0.07, 0, 7); g.fill();
        g.restore();
        // mi trên: cung dày ôm nửa trên, dày ở đuôi, 2 sợi mi vểnh ra ngoài
        const top = P(0, yc)[1];
        g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 0.05 * R;
        g.beginPath(); g.ellipse(cx, top, w * R * 1.02, h * R * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        const ox = cx + s * w * R * 0.95, oy = top - h * R * 0.35;
        g.lineWidth = 0.032 * R; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + s * 0.05 * R, oy - 0.04 * R); g.stroke();
        g.beginPath(); g.moveTo(ox - s * 0.02 * R, oy - 0.035 * R); g.lineTo(ox + s * 0.025 * R, oy - 0.085 * R); g.stroke();
        g.lineWidth = 0.018 * R; g.beginPath(); g.ellipse(cx, top, w * R, h * R, 0, Math.PI * 0.3, Math.PI * 0.7); g.stroke();    // mi dưới mảnh
      }
      else if (p.sharp) {
        // mắt sắc kiểu anime: lòng trắng hình hạnh nhân xếch, tròng màu chuyển sắc + đồng tử + 2 đốm sáng, mi trên dày vuốt đuôi
        const w = 0.115, h = 0.085 * op, sq = p.squint || 0, xi = s * (ex - w), xo = s * (ex + w), yc = ey + 0.01;
        const lid = [P(xi, yc + 0.01), P(s * (ex - 0.02), yc - h * (1 - 0.5 * sq) - 0.015), P(xo, yc - 0.045)];
        const low = [P(xo, yc - 0.045), P(s * (ex + 0.03), yc + h * 0.75), P(xi, yc + 0.01)];
        g.save(); g.beginPath(); g.moveTo(...lid[0]); g.quadraticCurveTo(...lid[1], ...lid[2]); g.quadraticCurveTo(...low[1], ...low[2]); g.closePath();
        g.fillStyle = '#fbfbff'; g.fill(); g.clip();
        const ix = cx + lx * 0.045 * R + s * 0.005 * R, iy = cy + ly * 0.04 * R - 0.005 * R, ir = 0.072 * R;
        const gr = g.createLinearGradient(ix, iy - ir, ix, iy + ir); gr.addColorStop(0, p.irisDark || '#0d5f74'); gr.addColorStop(0.55, p.iris || '#21c7da'); gr.addColorStop(1, p.irisLight || '#a8fbff');
        g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
        g.fillStyle = '#10222a'; g.beginPath(); g.ellipse(ix, iy, ir * 0.42, ir * 0.55, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - ir * 0.38, iy - ir * 0.42, ir * 0.26, 0, 7); g.fill();
        g.beginPath(); g.arc(ix + ir * 0.35, iy + ir * 0.4, ir * 0.12, 0, 7); g.fill();
        g.restore();
        g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 0.05 * R;
        g.beginPath(); g.moveTo(...lid[0]); g.quadraticCurveTo(...lid[1], ...lid[2]); g.lineTo(...P(xo + s * 0.035, yc - 0.075)); g.stroke();   // mi trên + đuôi vuốt
        g.lineWidth = 0.02 * R; g.beginPath(); g.moveTo(...P(s * (ex + 0.02), yc + h * 0.68)); g.quadraticCurveTo(...P(s * (ex + 0.09), yc + h * 0.4), ...low[0]); g.stroke();
      }
      else {
        const px = cx + lx * 0.055 * R, py = cy + ly * 0.055 * R, rx = 0.062 * R, ry = 0.088 * R * op;
        g.fillStyle = INK; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - rx * 0.35, py - ry * 0.45, 0.024 * R, 0, 7); g.fill();
      }
    }
    const bh = ey - 0.2 - (p.brow || 0), tl = p.browTilt || 0;
    if (p.cool) { const by = bh + 0.05 + (p.brow ? 0 : 0); g.fillStyle = INK; g.beginPath(); g.moveTo(...P(s * (ex - 0.12), by + 0.025 + (p.browIn || 0))); g.lineTo(...P(s * (ex + 0.15), by - 0.012 - tl * 0.05)); g.lineTo(...P(s * (ex + 0.13), by + 0.012 - tl * 0.05)); g.lineTo(...P(s * (ex - 0.12), by + 0.055 + (p.browIn || 0))); g.fill(); }
    else if (p.sharp) { const bt = 0.05 + (p.browIn || 0); g.fillStyle = INK; g.beginPath(); g.moveTo(...P(s * (ex - 0.13), bh + 0.02 + bt)); g.quadraticCurveTo(...P(s * ex, bh - 0.045), ...P(s * (ex + 0.15), bh - 0.01 - tl * 0.05)); g.quadraticCurveTo(...P(s * ex, bh - 0.005), ...P(s * (ex - 0.13), bh + 0.045 + bt)); g.fill(); }
    else thick([P(s * (ex - 0.09), bh + s * tl * 0.06), P(s * (ex + 0.09), bh - s * tl * 0.06)], 0.04 * R);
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
  } else if (p.grit > 0.3) {   // nghiến răng: khe răng trắng chữ nhật bo + vạch răng (gồng, đau, tức)
    const [x, y] = P(0, my + 0.02), w = 0.13 * R, h = 0.055 * R * (0.7 + 0.5 * p.grit);
    g.fillStyle = '#fbfbf6'; g.strokeStyle = INK; g.lineWidth = 0.03 * R; g.beginPath(); g.roundRect(x - w, y - h, 2 * w, 2 * h, h * 0.6); g.fill(); g.stroke();
    g.lineWidth = 0.014 * R; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); for (let k = -2; k <= 2; k++) { g.moveTo(x + k * w * 0.38, y - h); g.lineTo(x + k * w * 0.38, y + h); } g.stroke();
  } else thick(arc(0, my, 0.11, 0.07 * sm), 0.038 * R);   // smile < 0 = miệng mếu/buồn
  // 09/12: nước mắt (tears 0..1: ngấn → chảy thành dòng), mồ hôi (sweat 0..1: giọt ở thái dương)
  if (p.tears > 0.05) for (const s of [-1, 1]) { const [x, y] = P(s * ex, ey + 0.1), L = 0.28 * R * Math.min(1, p.tears * 1.3);
    g.fillStyle = 'rgba(120,200,255,.85)'; g.strokeStyle = 'rgba(40,110,190,.9)'; g.lineWidth = 0.012 * R;
    g.beginPath(); g.ellipse(x, y, 0.1 * R, 0.025 * R, 0, 0, 7); g.fill();
    if (p.tears > 0.35) { g.beginPath(); g.moveTo(x - 0.022 * R, y); g.quadraticCurveTo(x - 0.03 * R, y + L * 0.6, x, y + L); g.quadraticCurveTo(x + 0.03 * R, y + L * 0.6, x + 0.022 * R, y); g.closePath(); g.fill(); g.stroke(); } }
  if (p.sweat > 0.05) { const [x, y] = P(0.62, -0.32 + 0.1 * ((p.sweatY || 0) % 1)), k = 0.06 * R * (0.6 + 0.4 * p.sweat);
    g.fillStyle = 'rgba(160,220,255,.95)'; g.strokeStyle = INK; g.lineWidth = 0.016 * R;
    g.beginPath(); g.moveTo(x, y - k * 1.6); g.quadraticCurveTo(x + k, y, x, y + k); g.quadraticCurveTo(x - k, y, x, y - k * 1.6); g.fill(); g.stroke(); }
}


const SKIN = 0xf3eff7;
const { Arm, Leg, POSES, mixPose } = initLimbs({ toon, inkMat });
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

// ---------- lọn tóc / dải vải: dải dẹt thuôn theo đường cong ----------
// pts: điểm điều khiển (Vector3, toạ độ cục bộ); w: nửa bề ngang gốc; th: nửa bề dày gốc; up: hàm hướng "pháp tuyến" tại điểm (để dải nằm ôm đầu)
// prof(u) → hệ số bề rộng theo chiều dài (mặc định thuôn nhọn kiểu tóc anime)
function ribbonGeo(pts, w, th, up, prof = u => Math.pow(1 - u, 0.75) * (0.55 + 0.45 * Math.sin(Math.min(1, u * 3) * Math.PI / 2)), N = 18, RG = 8, geo) {
  const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const P = cv.getSpacedPoints(N), pos = new Float32Array((N + 1) * RG * 3 + 3);
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = P[i], T = cv.getTangentAt(Math.min(0.999, u)), n = up(p).clone();
    n.addScaledVector(T, -n.dot(T)).normalize(); const sd = new THREE.Vector3().crossVectors(T, n).normalize();
    const k = Math.max(0.02, prof(u));
    for (let j = 0; j < RG; j++) { const a = j / RG * Math.PI * 2, q = p.clone().addScaledVector(sd, Math.cos(a) * w * k).addScaledVector(n, Math.sin(a) * th * k);
      pos.set([q.x, q.y, q.z], (i * RG + j) * 3); }
  }
  const tip = P[N]; pos.set([tip.x, tip.y, tip.z], (N + 1) * RG * 3);
  if (geo) { geo.attributes.position.array.set(pos); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); return geo; }
  const idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RG; j++) { const a = i * RG + j, b = i * RG + (j + 1) % RG, c = a + RG, d = b + RG; idx.push(a, c, b, b, c, d); }
  const tipI = (N + 1) * RG; for (let j = 0; j < RG; j++) idx.push(N * RG + j, tipI, N * RG + (j + 1) % RG);
  for (let j = 1; j < RG - 1; j++) idx.push(0, j, j + 1);    // nắp gốc
  const uv = new Float32Array((N + 1) * RG * 2 + 2);
  for (let i = 0; i <= N; i++) for (let j = 0; j < RG; j++) uv.set([j / RG, i / N], (i * RG + j) * 2);
  uv.set([0.25, 1], (N + 1) * RG * 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// ---------- tóc 2 mái anime (bản 2, 08/12/2026) ----------
// Mỗi lọn là 1 dải thuôn có mã phụ (userData.sub) → viền mực vẽ LIỀN ở mọi mép lọn (không nét đứt/nét đôi).
// Chi tiết vẽ bằng texture: sợi tóc mảnh chạy dọc lọn, bóng tím nhạt ở chân lọn + mặt dưới, dải bóng sáng (angel ring).
const hairTexCache = {};
function hairTex(hex, kind) {
  const k = hex + kind; if (hairTexCache[k]) return hairTexCache[k];
  const base = new THREE.Color(hex), sh = base.clone().lerp(new THREE.Color(0x7c7cb4), 0.22), ln = base.clone().lerp(new THREE.Color(0x5a5c90), 0.38);
  const css = c => '#' + c.getHexString();
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  if (kind === 'lock') {   // x = vòng quanh tiết diện (0..0,5 mặt ngoài), y = dọc lọn (0 gốc → 1 ngọn)
    g.fillStyle = css(base); g.fillRect(0, 0, 256, 512);
    g.fillStyle = css(sh); g.fillRect(128, 0, 128, 512);                                  // mặt trong/dưới lọn
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, css(sh)); gr.addColorStop(0.22, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 512);                                           // chân lọn tối
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(14, 120, 92, 26);                    // dải bóng sáng
    g.strokeStyle = css(ln); g.lineCap = 'round';
    [[30, 0.75, 1.6], [62, 0.95, 1.9], [92, 0.6, 1.4], [46, 0.45, 1.2], [78, 0.8, 1.3]].forEach(([x, len, w]) => {   // sợi tóc: thuôn về ngọn
      g.lineWidth = w; g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x + 6, 512 * len * 0.5, x + (64 - x) * 0.7, 512 * len); g.stroke(); });
  } else {                 // nắp đầu (UV cầu): sợi tóc toả từ đường ngôi
    g.fillStyle = css(base); g.fillRect(0, 0, 256, 512);
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)'); gr.addColorStop(1, css(sh));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    g.strokeStyle = css(ln); g.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) { const x = i * 256 / 18 + 5; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 3, 230 + (i % 3) * 60); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return hairTexCache[k] = t;
}
function hairAnime2Mai(HR, hex, opt = {}) {
  const glow = opt.glow || 0;
  const mk = kind => { const map = hairTex(hex, kind);
    return new THREE.MeshToonMaterial({ color: 0xffffff, map, gradientMap: grad, emissive: new THREE.Color(0xffffff).multiplyScalar(glow), emissiveMap: map }); };
  const mLock = mk('lock'), mCap = mk('cap');
  const g = new THREE.Group(), C = new THREE.Vector3(0, HR * 0.95, 0);
  const D = (az, el, r) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(r * HR).add(C);
  const up = p => p.clone().sub(C).normalize();
  let sub = 1;
  // lọn: gốc (a0,e0) → ngọn (a1,e1); w nửa rộng ×HR; bulge độ phồng; flick hất ngọn ra ngoài; curl cong ngang ở ngọn
  const lock = (a0, e0, a1, e1, w, { bulge = 1.14, flick = 0, curl = 0, th = 0.34 } = {}) => {
    const P = u => D(a0 + (a1 - a0) * u + curl * u * u, e0 + (e1 - e0) * u, 0.985 + (bulge - 0.985) * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) + flick * u * u * u);
    const pts = [0, 0.22, 0.45, 0.68, 0.86, 1].map(P);
    const m = new THREE.Mesh(ribbonGeo(pts, w * HR, th * w * HR, up, u => Math.pow(1 - u, 0.9) * (0.6 + 0.4 * Math.sin(Math.min(1, u * 2.5) * Math.PI / 2)), 30, 14), mLock);
    m.castShadow = true; m.userData.sub = sub++; g.add(m); return m;
  };
  for (const s of [-1, 1]) {
    // MÁI RÈM (2 mái, bản 3 gọn): 3 mũi nhọn mỗi bên, vòm cong từ ngôi giữa ra thái dương, ngọn dừng ở mày → lộ mắt, khung mặt hình chữ V
    lock(s * 0.05, 1.1, s * 0.25, 0.2, 0.25, { bulge: 1.21, curl: s * 0.06, flick: -0.02 });    // mũi giữa: ngắn, chạm mày
    lock(s * 0.15, 1.12, s * 0.52, 0.07, 0.27, { bulge: 1.22, curl: s * 0.09, flick: -0.01 });   // mũi giữa–ngoài: tới đuôi mắt
    lock(s * 0.27, 1.1, s * 0.8, -0.08, 0.26, { bulge: 1.21, curl: s * 0.1, flick: 0.02 });      // mũi ngoài: vuốt ra thái dương
    lock(s * 0.10, 1.2, s * 0.38, 0.3, 0.13, { bulge: 1.24, curl: s * 0.05 });                  // sợi mảnh lớp trên → chi tiết, có tầng
    lock(s * 0.42, 1.04, s * 0.95, -0.26, 0.23, { bulge: 1.18, curl: -s * 0.06, flick: 0.03 });  // tóc mai ngắn, ngọn cụp vào gò má
    // HAI BÊN: che nửa tai, ngắn gọn
    lock(s * 0.72, 0.92, s * 1.22, -0.24, 0.25, { bulge: 1.13, flick: 0.06, curl: s * 0.06 });
    lock(s * 1.02, 0.88, s * 1.52, -0.2, 0.25, { bulge: 1.13, flick: 0.08, curl: s * 0.08 });
    // GÁY: gai ngắn hất nhẹ ra sau
    lock(s * 1.45, 0.85, s * 1.95, -0.12, 0.27, { bulge: 1.14, flick: 0.12 });
    lock(s * 1.95, 0.78, s * 2.45, -0.18, 0.27, { bulge: 1.14, flick: 0.13 });
    lock(s * 1.65, 0.5, s * 2.1, -0.5, 0.22, { bulge: 1.11, flick: 0.1 });
    lock(s * 2.3, 0.45, s * 2.75, -0.55, 0.22, { bulge: 1.11, flick: 0.1 });
    // ĐỈNH: lọn từ ngôi ra sau tạo khối, ngọn dựng nhẹ
    lock(s * 0.2, 1.32, s * 1.25, 0.38, 0.29, { bulge: 1.17, flick: 0.04 });
    lock(s * 0.4, 1.38, s * 2.0, 0.3, 0.3, { bulge: 1.18, flick: 0.06 });
    lock(s * 0.65, 1.42, s * 2.7, 0.25, 0.29, { bulge: 1.17, flick: 0.08 });
  }
  lock(Math.PI, 0.95, Math.PI, -0.4, 0.27, { bulge: 1.13, flick: 0.12 });
  lock(Math.PI, 0.45, Math.PI, -0.65, 0.21, { bulge: 1.11, flick: 0.1 });
  // ĐUÔI TÓC (opt.tail): buộc thấp ở gáy bằng dây màu, 4 lọn gom lại rủ xuống lưng, ngọn tách nhọn; nhóm xoay quanh nút buộc để đung đưa
  if (opt.tail) {
    const T = opt.tail === true ? {} : opt.tail, len = T.len ?? 1.0, tieCol = T.tie ?? 0x22c3d2;
    const tie = D(Math.PI, 0.0, 1.1);                                // nút buộc ở gáy (toạ độ đầu)
    const tailG = new THREE.Group(); tailG.position.copy(tie); g.add(tailG);
    // lọn gom từ 2 bên đầu vào nút buộc (che chân tóc, cho cảm giác tóc được vuốt ra sau)
    for (const s of [-1, 1]) lock(Math.PI - s * 0.75, 0.75, Math.PI - s * 0.12, 0.08, 0.26, { bulge: 1.15 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2 * HR, 0.085 * HR, 14, 32), toon(tieCol));
    band.rotation.x = 1.15; band.castShadow = true; band.userData.sub = sub++; tailG.add(band);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.1 * HR, 14, 10), toon(tieCol)); bead.position.set(0.2 * HR, 0.02 * HR, -0.05 * HR); bead.userData.sub = sub++; tailG.add(bead);
    // 4 lọn đuôi: [lệch ngang, độ dài, nửa rộng, xoắn]
    [[0, 1.0, 0.3, 0], [-0.13, 0.85, 0.24, -0.14], [0.14, 0.9, 0.24, 0.16], [0.03, 0.68, 0.2, 0.06], [-0.05, 0.6, 0.18, -0.2]].forEach(([x, L, w, tw]) => {
      const k = L * len * HR;
      const pts = [new THREE.Vector3(x * 0.3 * HR, 0, 0.04 * HR), new THREE.Vector3(x * HR * 0.6, -0.12 * k, -0.5 * k), new THREE.Vector3(x * HR + tw * HR, -0.75 * k, -0.62 * k),
        new THREE.Vector3(x * HR * 1.4 + tw * HR * 1.5, -1.35 * k, -0.6 * k), new THREE.Vector3(x * HR * 1.8 + tw * HR * 2.2, -1.8 * k, -0.48 * k)];
      const m = new THREE.Mesh(ribbonGeo(pts, w * HR, 0.55 * w * HR, p => new THREE.Vector3(0, 0.3, -1).normalize(),
        u => Math.pow(1 - u, 0.8) * (0.55 + 0.45 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)), 30, 14), mLock);
      m.castShadow = true; m.userData.sub = sub++; tailG.add(m);
    });
    g.userData.tail = tailG;
  }
  // 1 sợi ngắn rủ lệch giữa trán (dừng trên mày)
  lock(0.03, 1.14, -0.07, 0.24, 0.08, { bulge: 1.16, curl: -0.05, th: 0.4 });
  // ahoge: 2 sợi cong vểnh
  [[0.25, 0.07, 2.45, 0.16], [0.4, 0.05, 2.25, -0.1]].forEach(([a, w, h, x]) => {
    const pts = [D(a, 1.38, 0.97), D(a + 0.15, 1.48, 1.22), new THREE.Vector3(0.02 * HR, HR * h * 0.93, -0.06 * HR), new THREE.Vector3(x * HR, HR * h, 0.12 * HR)];
    const m = new THREE.Mesh(ribbonGeo(pts, w * HR, 0.35 * w * HR, () => new THREE.Vector3(0, 0, 1), undefined, 24, 10), mLock); m.castShadow = true; m.userData.sub = sub++; g.add(m); });
  // nắp ôm sọ (để hở trán ở đường ngôi)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.06, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), mCap);
  cap.position.copy(C); cap.rotation.x = -0.95; cap.castShadow = true; cap.userData.sub = 250; g.add(cap);
  return g;
}
const people = [];
function person(o) {
  const { shirt, pants, hair = 0x3a2a22, skirt = false, scale = 1, style = 'short', face = false, shoe = 0x3b2a24, cuff, sock, faceStyle = {}, scarf, zipper, hairGlow = 0, headK = 1 } = o;   // headK: hệ số cỡ đầu riêng từng nhân vật (tỷ lệ v8 chung giữ nguyên)
  const P = PROP, HR = P.HR;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(scale);
  const tag = (obj, part) => obj.traverse(m => { if (m.isMesh) m.userData.part = part; });
  const torso = mesh(torsoGeo, toon(shirt), 0.022); body.add(torso); tag(torso, 'shirt');
  if (skirt) { const sk = mesh(new THREE.CylinderGeometry(0.25, 0.37, 0.38, 28), toon(pants), 0.02); sk.position.y = P.hemY - 0.1; body.add(sk); tag(sk, 'skirt'); }
  else { const hip = mesh(new THREE.CapsuleGeometry(0.212, 0.06, 6, 24), toon(pants), 0.02); hip.scale.set(1, 1, 0.78); hip.position.y = P.hip[1] - 0.02; /* nằm gọn trong vạt áo */ body.add(hip); tag(hip, 'pants'); }
  const collar = mesh(new THREE.TorusGeometry(0.07, 0.024, 8, 20), toon(0xffffff), 0.01); collar.rotation.x = Math.PI / 2; collar.position.y = P.collarY;
  if (P.neck) { const neck = mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 20), toon(SKIN), 0.01); neck.position.y = P.neckY - 0.005; body.add(neck); tag(neck, 'head'); } body.add(collar); tag(collar, 'collar');
  // khoá kéo áo khoác: sọc mảnh ôm theo mặt trước thân áo
  if (zipper) {
    const prof = [[P.hemY - 0.03, 0.258], [P.hemY + 0.06, 0.268], [1.12, 0.252], [1.22, 0.248], [1.36, 0.252], [1.48, 0.248], [1.57, 0.232], [1.645, 0.19], [1.69, 0.13]];
    const zp = prof.map(([y, r]) => new THREE.Vector3(0, y, r * P.torsoZ + 0.006));
    const zm = new THREE.Mesh(ribbonGeo(zp, 0.011, 0.004, () => new THREE.Vector3(0, 0, 1), () => 1, 24, 6), toon(zipper));
    body.add(zm); tag(zm, 'shirt');
    const pull = mesh(new THREE.BoxGeometry(0.028, 0.05, 0.012), toon(0xd9dde6), 0); pull.position.set(0, 1.5, 0.248 * P.torsoZ + 0.014); body.add(pull); tag(pull, 'shirt');
  }
  // khăn quàng: vòng cổ + nút + 2 đuôi bay (dựng lại mỗi khung trong tick)
  let scarfTails = null;
  if (scarf) {
    const sm = toon(scarf);
    const ring = mesh(new THREE.TorusGeometry(0.135, 0.055, 12, 32), sm, 0); ring.rotation.x = Math.PI / 2 - 0.12; ring.position.y = P.collarY - 0.035; ring.scale.set(1.05, 0.95, 0.9);
    body.add(ring); tag(ring, 'collar');
    const knot = mesh(new THREE.SphereGeometry(0.06, 16, 12), sm, 0); knot.scale.set(1, 0.85, 0.7); knot.position.set(0.09, P.collarY - 0.07, 0.11); body.add(knot); tag(knot, 'collar');
    scarfTails = [[0.11, 1.05, 1.25], [0.15, 0.85, 1.0]].map(([x0, len, wk]) => {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), sm); m.castShadow = true; m.frustumCulled = false; body.add(m); m.userData.part = 'collar';
      return { m, x0, len, wk, geo: null };
    });
  }
  // va chạm cho tay: thân (ellipse) và đầu (cầu)
  const headC = new THREE.Vector3(0, P.neckY + HR * 0.95 * headK, 0.02);
  const colliders = [{ type: 'torso', y0: P.hemY - 0.1, y1: P.shoulder[1] - 0.05, rx: P.torsoR, rz: P.torsoR * P.torsoZ }, { type: 'sphere', c: headC, r: HR * 0.95 * headK }];
  const legs = [-1, 1].map(s => { const l = new Leg({ s, hip: new THREE.Vector3(s * P.hip[0], P.hip[1], 0), pants, bare: skirt, shoe, sock, L1: P.leg[0], L2: P.leg[1], r: P.legR, foot: P.foot });
    body.add(l.group); tag(l.tube.group, skirt ? 'legskin' : 'pants'); tag(l.foot, 'shoe'); return l; });
  const arms = [-1, 1].map(s => { const a = new Arm({ s, shoulder: new THREE.Vector3(s * P.shoulder[0], P.shoulder[1], 0), sleeve: shirt, cuff,
      L1: P.arm[0], L2: P.arm[1], r: P.armR, hand: P.hand, colliders });
    a.ctl.raise = 0.1; body.add(a.group); tag(a.tube.group, 'shirt'); tag(a.hand.root, 'hand'); return a; });
  // đầu
  const head = new THREE.Group(); head.position.y = P.neckY; head.scale.set(...P.headScale.map(v => v * headK)); body.add(head);
  const skull = mesh(new THREE.SphereGeometry(HR, 48, 32), toon(SKIN), 0.028); skull.position.y = HR * 0.95; head.add(skull); tag(skull, 'head');
  const hm = toon(hair), hk = HR / 0.42, hairG = new THREE.Group(); head.add(hairG);
  if (hairGlow) hm.emissive = new THREE.Color(hair).multiplyScalar(hairGlow);   // tóc trắng/sáng: giữ màu dưới nắng ấm
  let tailG = null;
  if (style === 'anime2mai') { const hg = hairAnime2Mai(HR, hair, { glow: hairGlow, tail: o.tail }); hairG.add(hg); tailG = hg.userData.tail || null; }
  else { const cap = mesh(new THREE.SphereGeometry(HR * 1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0.025);
  cap.position.y = HR * 0.95; cap.rotation.x = -0.78; hairG.add(cap); }
  if (style === 'long') { const b = mesh(new THREE.CylinderGeometry(HR * 1.02, HR * 1.1, HR * 1.5, 28, 1, true, Math.PI * 0.6, Math.PI * 0.8), hm, 0.02);
    b.position.set(0, HR * 0.38, 0); hairG.add(b);   /* 09/12: bỏ rotation.y = π (cung 0,6π–1,4π vốn đã ở sau gáy; xoay π làm tóc trùm mặt) */ b.userData.body.material = toon(hair, { side: THREE.DoubleSide }); }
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
  // đuôi khăn: bắt đầu ở nút (vai trái phía trước) → vắt qua vai ra sau lưng, bay theo gió (wind: hướng x, z; 0 = rủ)
  function tick(t, wind = 1) {
    if (tailG) {   // đuôi tóc đung đưa quanh nút buộc, bù lại góc nghiêng của đầu để luôn rủ xuống
      tailG.rotation.x = -0.1 * wind * (1 + Math.sin(t * 2.3)) * 0.5 - head.rotation.x * 0.8;
      tailG.rotation.z = 0.13 * wind * Math.sin(t * 1.7 + 0.6) - head.rotation.z * 0.8;
      tailG.rotation.y = 0.08 * Math.sin(t * 1.3);
    }
    if (!scarfTails) return;
    scarfTails.forEach((st, k) => {
      const pts = [];
      for (let i = 0; i <= 5; i++) { const u = i / 5, ph = t * 7 - i * 0.9 + k * 1.3;
        const back = -0.05 - u * (0.22 + 0.28 * wind) , down = P.collarY - 0.06 - u * st.len * (1 - 0.45 * wind);
        pts.push(new THREE.Vector3(st.x0 + u * 0.16 + Math.sin(ph) * 0.05 * u * wind, down + Math.sin(ph * 0.8) * 0.04 * u * wind, (i === 0 ? 0.1 : back) + Math.cos(ph) * 0.04 * u * wind)); }
      pts[1].z = Math.max(pts[1].z, -0.12); pts[1].x = 0.2; pts[1].y = P.collarY - 0.05;   // vắt qua vai, không xuyên thân
      const geo = ribbonGeo(pts, 0.065 * st.wk, 0.014, p => new THREE.Vector3(p.x - 0, 0, p.z).normalize().lengthSq() ? new THREE.Vector3(0.3, 0, -1).normalize() : new THREE.Vector3(0, 0, 1), u => 1 - 0.25 * u, 18, 6, st.geo);
      if (!st.geo) { st.geo = geo; st.m.geometry = geo; }
    });
  }
  tick(0, 0.6);
  return { root, body, head, arms, legs, torso, face, opts: o, tick, update() { legs.forEach(l => l.update(-body.position.y)); arms.forEach(a => a.update()); }, setFace(p) { if (faceCtx) { drawFace(faceCtx, 1024, { ...faceStyle, ...p }); faceTex.needsUpdate = true; } } };
}
let personCount = 0;

const ss = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const blink = (t, ts) => { for (const b of ts) if (t > b && t < b + 0.14) return Math.abs((t - b) / 0.07 - 1); return 1; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const S = { THREE, scene, camera, renderer, hemi, sun, W, H, rnd, canvasTex, toon, inkMat, mesh, grad, SKIN, PROP, POSES, mixPose, drawFace,
  person: o => { const p = person(o); people.push(p); return p; }, people, ss, lerp, blink, V3,
  subs: [], draw: () => drawOutlined(scene, camera), idStats: s => drawOutlined.idStats(s),
  important: [], markImportant(obj, name) { S.important.push({ obj, name }); return obj; },
  noCollide(obj) { obj.traverse(m => m.userData.noCollide = true); return obj; }, walkable(obj) { obj.traverse(m => m.userData.walkable = true); return obj; } };
return S;
}
