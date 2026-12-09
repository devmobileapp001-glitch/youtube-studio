// bo-cong-cu/three3d/env/drama-sets-25d.js
// Thư viện 17 bối cảnh 2.5D SIÊU CHI TIẾT BÁN TẢ THỰC (Realistic Painterly Textures + Packed Micro-Props + Trục Z Thật):
// - Vật liệu vẽ tay độ phân giải cao (vân gỗ, đá cẩm thạch, gạch thẻ backsplash, vải sofa, thảm dệt, gạch xây, bầu trời mây nhiều tầng)
// - Đầy đủ đồ vật đời thực (bàn ăn có ghế/đĩa/ly/lọ hoa/đèn chùm, bếp có ấm siêu tốc/máy pha cà phê/giá dao/giỏ hoa quả/nam châm tủ lạnh,
//   lớp học có sách vở/bản đồ/bảng tuần hoàn/rèm cửa/cây xanh/kệ sách, hành lang có tủ cúp/máy lọc nước/bình chữa cháy/biển phòng)
// - Ánh sáng tự nhiên mềm mại có đổ bóng nhẹ (không viền cạnh thô, không bóng đen gắt).
// - Quy ước tọa độ khớp 1-1 với drama2d: X_3d = x, Y_3d = y, Z_3d = -z.

import * as THREE from 'three';
import { makeMat, makeCanvasTex } from '../core/stage3d.js';
import { roundedBoxGeo, pitchedRoofGeo } from '../core/geo3d.js';
import {
  seededRng,
  makePlane2D,
  drawPaintedFoliage,
  drawBrickWall2D,
  drawRealWindow2D,
  drawGlassDoors2D,
  drawFlagstoneFloor2D,
  buildAtmosphericHazePlane2D,
  buildGodRaysPlane2D,
} from './relief25d.js';

// Bảng vật cản AABB (tọa độ Three.js: x, z = -z_drama) để resolveObstacles3D & audit-25d.mjs đảm bảo 0% xuyên bàn/sofa/quầy!
export const SET_OBSTACLES = {
  house: [
    { minX: -0.95, maxX: 1.75, minZ: -6.48, maxZ: -5.12 }, // bàn ăn
    { minX: -5.50, maxX: -2.70, minZ: -8.75, maxZ: -7.65 }, // sofa
    { minX: -3.80, maxX: 4.75, minZ: -11.20, maxZ: -10.15 }, // tủ bếp & tủ lạnh
  ],
  cafe: [
    { minX: -1.45, maxX: 4.45, minZ: -13.10, maxZ: -12.10 }, // quầy café
    { minX: -3.00, maxX: -1.80, minZ: -5.80, maxZ: -4.60 }, // bàn tròn trái
    { minX: 0.20, maxX: 1.40, minZ: -5.80, maxZ: -4.60 },   // bàn tròn giữa
    { minX: 3.00, maxX: 4.20, minZ: -6.20, maxZ: -5.00 },   // bàn tròn phải
  ],
  cafeteria: [
    { minX: -3.95, maxX: 3.95, minZ: -14.35, maxZ: -13.25 }, // quầy phục vụ
    { minX: -4.95, maxX: -2.25, minZ: -5.12, maxZ: -4.08 },  // bàn ăn 1
    { minX: 1.05, maxX: 3.75, minZ: -5.12, maxZ: -4.08 },    // bàn ăn 2
  ],
  boRoom: [
    { minX: -4.30, maxX: -2.10, minZ: -9.95, maxZ: -8.45 }, // giường
    { minX: -5.15, maxX: -3.25, minZ: -5.65, maxZ: -4.75 }, // bàn học
  ],
  court: [
    { minX: -5.90, maxX: -3.70, minZ: -10.25, maxZ: -8.95 }, // ghế băng trái
    { minX: 3.70, maxX: 5.90, minZ: -10.25, maxZ: -8.95 },   // ghế băng phải
  ],
};
import {
  buildFloatingMotes3D,
  buildVendingMachine3D,
  buildTrashBin3D,
  buildBikeRack3D,
  buildFenceSection3D,
} from './diorama25d.js';
import { buildBench3D, buildLampPost3D, buildCar3D } from './sets3d.js';

// ─── TEXTURE TẢ THỰC CACHE (VÂN GỖ, ĐÁ MARBLE, VẢI DỆT, THẢM, INOX) ──────────
const TEX_CACHE = new Map();
function getTex(key, w, h, fn) {
  if (!TEX_CACHE.has(key)) {
    const { tex } = makeCanvasTex(w, h, fn);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    TEX_CACHE.set(key, tex);
  }
  return TEX_CACHE.get(key);
}

function woodTex(baseRgb = [168, 114, 72], seed = 11) {
  return getTex(`wood_${baseRgb.join('_')}_${seed}`, 512, 512, (ctx, w, h) => {
    const rnd = seededRng(seed);
    ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      const d = Math.sin(y * 0.08 + seed) * 10 + (rnd() - 0.5) * 12;
      ctx.fillStyle = `rgb(${Math.min(255, Math.max(0, baseRgb[0] + d))},${Math.min(255, Math.max(0, baseRgb[1] + d * 0.8))},${Math.min(255, Math.max(0, baseRgb[2] + d * 0.6))})`;
      ctx.fillRect(0, y, w, 4);
    }
    ctx.strokeStyle = 'rgba(45,24,12,0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 24; i++) {
      const yy = rnd() * h;
      ctx.beginPath(); ctx.moveTo(0, yy);
      ctx.bezierCurveTo(w * 0.33, yy + (rnd() - 0.5) * 14, w * 0.66, yy + (rnd() - 0.5) * 14, w, yy);
      ctx.stroke();
    }
  });
}

function marbleTex() {
  return getTex('marble', 512, 512, (ctx, w, h) => {
    const rnd = seededRng(77);
    ctx.fillStyle = '#f6f3ee'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = `rgba(145,140,136,${0.12 + rnd() * 0.16})`;
      ctx.lineWidth = 1.5 + rnd() * 3.5;
      ctx.beginPath();
      let x = rnd() * w, y = 0;
      ctx.moveTo(x, y);
      for (let s = 1; s <= 8; s++) { x += (rnd() - 0.48) * 70; y = (s / 8) * h; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  });
}

function fabricTex(baseRgb = [74, 96, 124]) {
  return getTex(`fab_${baseRgb.join('_')}`, 256, 256, (ctx, w, h) => {
    const rnd = seededRng(33);
    ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const d = (rnd() - 0.5) * 18;
        ctx.fillStyle = `rgb(${baseRgb[0] + d},${baseRgb[1] + d},${baseRgb[2] + d})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }
  });
}

function rugTex() {
  return getTex('rug_persian', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9c3d3b'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e8c488'; ctx.lineWidth = 18; ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = '#2d3f59'; ctx.lineWidth = 10; ctx.strokeRect(52, 52, w - 104, h - 104);
    ctx.strokeStyle = '#f2d9a6'; ctx.lineWidth = 4; ctx.strokeRect(72, 72, w - 144, h - 144);
    // Center medallion
    ctx.fillStyle = '#2d3f59';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.5, 110, 75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c488'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#c45b4d';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.5, 62, 42, 0, 0, Math.PI * 2); ctx.fill();
  });
}

function boxZ(w, h, d, col, opts = {}) {
  const m = new THREE.Mesh(
    roundedBoxGeo(w, h, d, opts.r ?? Math.min(w, h, d) * 0.08),
    makeMat(col, { roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0.04, map: opts.map, ...opts })
  );
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}
function cylZ(rt, rb, h, col, seg = 16, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), makeMat(col, { roughness: opts.roughness ?? 0.82, ...opts }));
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}
function sphZ(r, col, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), makeMat(col, { roughness: opts.roughness ?? 0.8, ...opts }));
  return m;
}
function place(parent, obj, x, y, z, ry = 0) {
  obj.position.set(x, y, z);
  if (ry) obj.rotation.y = ry;
  parent.add(obj);
  return obj;
}

// ─── CHẬU CÂY TRONG NHÀ TẢ THỰC (CHẬU GỐM + ĐẤT + TÁN LÁ NHIỀU LỚP) ───────────
function buildPottedPlant3D(scale = 1.0, potCol = '#c97b54') {
  const g = new THREE.Group();
  place(g, cylZ(0.24 * scale, 0.17 * scale, 0.36 * scale, potCol, 16), 0, 0.18 * scale, 0);
  place(g, cylZ(0.26 * scale, 0.25 * scale, 0.06 * scale, potCol, 16), 0, 0.36 * scale, 0);
  place(g, cylZ(0.22 * scale, 0.22 * scale, 0.03 * scale, '#4a3525', 14), 0, 0.37 * scale, 0);
  place(g, cylZ(0.03 * scale, 0.045 * scale, 0.52 * scale, '#6b492e', 10), 0, 0.62 * scale, 0);
  const greens = ['#2f663c', '#3e7d4a', '#529656', '#72b56c'];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.3;
    const rad = (0.14 + (i % 3) * 0.08) * scale;
    const yy = (0.76 + (i % 4) * 0.12) * scale;
    const leaf = sphZ((0.15 + (i % 2) * 0.05) * scale, greens[i % greens.length]);
    leaf.scale.set(1.25, 0.72, 1.0);
    place(g, leaf, Math.cos(a) * rad, yy, Math.sin(a) * rad);
  }
  return g;
}

// ─── KỆ SÁCH ĐẦY SÁCH MÀU SẮC + ĐỒ TRANG TRÍ ────────────────────────────────
function buildBookcase3D(w = 1.5, h = 2.1, d = 0.40) {
  const g = new THREE.Group();
  const wTex = woodTex([132, 88, 56], 23);
  place(g, boxZ(w, h, 0.06, '#ffffff', { map: wTex }), 0, h * 0.5, -d * 0.45);
  place(g, boxZ(0.07, h, d, '#ffffff', { map: wTex }), -w * 0.48, h * 0.5, 0);
  place(g, boxZ(0.07, h, d, '#ffffff', { map: wTex }), w * 0.48, h * 0.5, 0);
  const bookCols = ['#c84b4b', '#3b6ca8', '#3e8560', '#d99b38', '#7d5296', '#d66f47', '#2f4858', '#e6c26e'];
  for (let s = 0; s < 5; s++) {
    const sy = 0.12 + s * ((h - 0.18) / 4);
    place(g, boxZ(w, 0.05, d, '#ffffff', { map: wTex }), 0, sy, 0);
    if (s < 4) {
      let bx = -w * 0.41;
      for (let b = 0; b < 9 && bx < w * 0.38; b++) {
        const bw = 0.07 + ((s * 7 + b * 3) % 4) * 0.018;
        const bh = 0.24 + ((s * 5 + b * 11) % 5) * 0.028;
        place(g, boxZ(bw, bh, d * 0.68, bookCols[(s * 5 + b) % bookCols.length]), bx + bw * 0.5, sy + 0.025 + bh * 0.5, 0.02);
        bx += bw + 0.015;
      }
    }
  }
  return g;
}

// ─── GHẾ ĂN / GHẾ HỌC CÓ TỰA LƯNG CHI TIẾT ──────────────────────────────────
function buildDiningChair3D(col = '#8c5a36', cushionCol = '#e8dcc8') {
  const g = new THREE.Group();
  const wTex = woodTex([142, 92, 56], 19);
  place(g, boxZ(0.46, 0.06, 0.44, '#ffffff', { map: wTex }), 0, 0.45, 0);
  place(g, boxZ(0.42, 0.05, 0.40, cushionCol), 0, 0.49, 0.01);
  place(g, boxZ(0.46, 0.48, 0.06, '#ffffff', { map: wTex }), 0, 0.72, -0.20);
  for (const lx of [-0.19, 0.19]) for (const lz of [-0.18, 0.18]) place(g, cylZ(0.022, 0.018, 0.44, col, 8), lx, 0.22, lz);
  return g;
}

// ─── ĐÈN CHÙM PHA LÊ / ĐỒNG ẤM ──────────────────────────────────────────────
function buildChandelier3D(y = 3.9, z = -5.8) {
  const g = new THREE.Group();
  place(g, cylZ(0.025, 0.025, 1.3, '#c9a34e', 10), 0, y + 0.65, z);
  place(g, cylZ(0.56, 0.56, 0.05, '#c9a34e', 20), 0, y, z);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    place(g, cylZ(0.06, 0.09, 0.14, '#fff8e2', 12, { emissive: '#ffdf88', emissiveIntensity: 0.9 }),
      Math.cos(a) * 0.54, y + 0.08, z + Math.sin(a) * 0.54);
  }
  return g;
}

// ─── VÒM TRỜI VẼ TAY 360° KIỂU MAKOTO SHINKAI ────────────────────────────────
function buildSkyDome2D(mood = 'day', seed = 41) {
  const isNight = mood === 'night';
  const isSunset = mood === 'sunset';
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cw = 2048, ch = 1024;
  if (ctx) {
    const rnd = seededRng(seed);
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (isNight) {
      g.addColorStop(0.0, '#0a1228'); g.addColorStop(0.5, '#192b54'); g.addColorStop(1.0, '#2c4678');
    } else if (isSunset) {
      g.addColorStop(0.0, '#365da6'); g.addColorStop(0.35, '#8a7cb0'); g.addColorStop(0.68, '#e89b7c'); g.addColorStop(0.88, '#ffd296'); g.addColorStop(1.0, '#fff2c6');
    } else {
      g.addColorStop(0.0, '#2e7ad1'); g.addColorStop(0.45, '#6cb4ee'); g.addColorStop(0.82, '#bfe2fb'); g.addColorStop(1.0, '#eef7ff');
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);

    if (isNight) {
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(245,250,255,${0.35 + rnd() * 0.65})`;
        ctx.beginPath(); ctx.arc(rnd() * cw, rnd() * ch * 0.65, 1.2 + rnd() * 2.4, 0, Math.PI * 2); ctx.fill();
      }
      const mg = ctx.createRadialGradient(cw * 0.55, ch * 0.24, 15, cw * 0.55, ch * 0.24, 160);
      mg.addColorStop(0, 'rgba(220,238,255,0.5)'); mg.addColorStop(1, 'rgba(220,238,255,0)');
      ctx.fillStyle = mg; ctx.fillRect(cw * 0.4, 0, cw * 0.3, ch * 0.45);
      ctx.fillStyle = '#f6f9ff'; ctx.beginPath(); ctx.arc(cw * 0.55, ch * 0.24, 38, 0, Math.PI * 2); ctx.fill();
    } else {
      for (let c = 0; c < 18; c++) {
        const cx = rnd() * cw, cy = ch * (0.12 + rnd() * 0.44);
        const rw = 160 + rnd() * 240, rh = 38 + rnd() * 48;
        ctx.fillStyle = isSunset ? 'rgba(165,112,126,0.42)' : 'rgba(180,210,238,0.48)';
        for (let k = 0; k < 6; k++) {
          ctx.beginPath(); ctx.ellipse(cx + (k - 2.5) * rw * 0.22, cy + 12, rw * 0.28, rh * 0.68, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = isSunset ? 'rgba(255,232,196,0.92)' : 'rgba(255,255,255,0.94)';
        for (let k = 0; k < 6; k++) {
          ctx.beginPath(); ctx.ellipse(cx + (k - 2.5) * rw * 0.22, cy - 6, rw * 0.25, rh * 0.60, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    const hillCols = isNight ? ['#162442', '#1f3359'] : isSunset ? ['#777199', '#565980'] : ['#7faec9', '#5d92b4'];
    hillCols.forEach((col, hi) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(0, ch);
      const base = ch * (0.72 + hi * 0.08);
      for (let x = 0; x <= cw; x += 64) {
        const a = (x / cw) * Math.PI * 2;
        ctx.lineTo(x, base + Math.sin(a * 3 + hi * 2 + seed) * 42 + Math.cos(a * 7) * 16);
      }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  const dome = new THREE.Mesh(
    new THREE.CylinderGeometry(52, 52, 42, 36, 1, true),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
  );
  dome.position.set(0, 14, -6);
  return dome;
}

function buildMidgroundLayer(mood = 'day', city = false, seed = 73) {
  const isNight = mood === 'night';
  const plane = makePlane2D(64, 16, 2048, 768, (ctx, cw, ch) => {
    const rnd = seededRng(seed);
    if (city) {
      for (let x = 20; x < cw - 20; x += 68 + Math.floor(rnd() * 48)) {
        const bw = 58 + rnd() * 76, bh = 160 + rnd() * 340;
        ctx.fillStyle = isNight ? '#1f2b4a' : '#6f7e9e';
        ctx.fillRect(x, ch - bh, bw, bh);
        ctx.fillStyle = isNight ? 'rgba(255,224,148,0.82)' : 'rgba(235,245,255,0.58)';
        for (let wy = ch - bh + 20; wy < ch - 28; wy += 26) {
          for (let wx = x + 10; wx < x + bw - 14; wx += 18) if (rnd() > 0.32) ctx.fillRect(wx, wy, 9, 14);
        }
      }
    } else {
      const pal = isNight
        ? ['#152c2e', '#1f403d', '#2b564f', '#3a6c60', '#4f8576']
        : ['#2c5c3b', '#3e784b', '#5a965c', '#82b86e', '#b0d989'];
      for (let x = 60; x < cw; x += 145) {
        drawPaintedFoliage(ctx, x, ch * 0.72 + (rnd() - 0.5) * 45, 135, 115, seed + x, { palette: pal });
      }
    }
  }, { transparent: true, lit: false });
  plane.mesh.position.set(0, 6.2, -19);
  return plane.mesh;
}

// ─── SÀN TẢ THỰC (VÂN GỖ SỒI / GẠCH BÓNG / CỎ / NHỰA ĐƯỜNG) ──────────────────
function buildRichFloor(w, d, style = 'wood', seed = 202, y = 0, zCenter = -6) {
  const plane = makePlane2D(w, d, 1024, 1024, (ctx, cw, ch) => {
    const rnd = seededRng(seed);
    if (style === 'wood') {
      ctx.fillStyle = '#b98556'; ctx.fillRect(0, 0, cw, ch);
      const pw = 42;
      for (let x = 0; x < cw; x += pw) {
        const sh = Math.floor((rnd() - 0.5) * 26);
        const g = ctx.createLinearGradient(x, 0, x + pw, 0);
        g.addColorStop(0, `rgb(${176 + sh},${124 + sh * 0.75},${80 + sh * 0.55})`);
        g.addColorStop(0.5, `rgb(${194 + sh},${140 + sh * 0.75},${92 + sh * 0.55})`);
        g.addColorStop(1, `rgb(${170 + sh},${118 + sh * 0.75},${74 + sh * 0.55})`);
        ctx.fillStyle = g; ctx.fillRect(x, 0, pw - 1.5, ch);
        // Wood grain & plank end joints
        ctx.strokeStyle = 'rgba(72,42,20,0.22)'; ctx.lineWidth = 1.5;
        const joint = (rnd() * ch) | 0;
        ctx.beginPath(); ctx.moveTo(x, joint); ctx.lineTo(x + pw, joint); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          ctx.strokeStyle = 'rgba(85,48,22,0.12)';
          ctx.beginPath(); ctx.moveTo(x + 6 + rnd() * (pw - 12), 0); ctx.lineTo(x + 6 + rnd() * (pw - 12), ch); ctx.stroke();
        }
      }
      // Subtle warm sunlight sheen across floor
      const sheen = ctx.createLinearGradient(0, 0, cw, ch);
      sheen.addColorStop(0, 'rgba(255,244,214,0.14)'); sheen.addColorStop(0.5, 'rgba(255,244,214,0)'); sheen.addColorStop(1, 'rgba(40,22,10,0.12)');
      ctx.fillStyle = sheen; ctx.fillRect(0, 0, cw, ch);
      return;
    }
    if (style === 'tile') {
      ctx.fillStyle = '#eae3d6'; ctx.fillRect(0, 0, cw, ch);
      const ts = 64;
      for (let ty = 0; ty < ch; ty += ts) {
        for (let tx = 0; tx < cw; tx += ts) {
          const alt = ((tx / ts + ty / ts) | 0) % 2 === 0;
          const v = alt ? 236 : 224;
          const n = Math.floor((rnd() - 0.5) * 8);
          ctx.fillStyle = `rgb(${v + n},${v - 5 + n},${v - 14 + n})`;
          ctx.fillRect(tx + 1.5, ty + 1.5, ts - 3, ts - 3);
        }
      }
      // Glossy sunlit reflections on corridor tiles
      const refl = ctx.createLinearGradient(0, 0, cw, 0);
      refl.addColorStop(0, 'rgba(255,252,240,0.28)'); refl.addColorStop(0.5, 'rgba(255,252,240,0.06)'); refl.addColorStop(1, 'rgba(255,252,240,0.22)');
      ctx.fillStyle = refl; ctx.fillRect(0, 0, cw, ch);
      return;
    }
    if (style === 'flagstone') { drawFlagstoneFloor2D(ctx, cw, ch, { seed, tileSize: 72, leafCount: 30 }); return; }
    if (style === 'grass') {
      const g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#4f8c4d'); g.addColorStop(1, '#68a65e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(155,215,125,0.32)' : 'rgba(42,88,44,0.24)';
        ctx.fillRect(rnd() * cw, rnd() * ch, 6 + rnd() * 14, 3 + rnd() * 5);
      }
      ctx.fillStyle = '#c46f59'; ctx.fillRect(0, ch * 0.74, cw, ch * 0.26);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
      for (const yL of [ch * 0.80, ch * 0.90]) { ctx.beginPath(); ctx.moveTo(0, yL); ctx.lineTo(cw, yL); ctx.stroke(); }
      return;
    }
    if (style === 'asphalt') {
      ctx.fillStyle = '#474d5a'; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 1600; i++) {
        const v = 58 + Math.floor(rnd() * 34);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
        ctx.fillRect(rnd() * cw, rnd() * ch, 3 + rnd() * 4, 3 + rnd() * 4);
      }
      ctx.fillStyle = '#c9c5bc'; ctx.fillRect(0, 0, cw, ch * 0.28);
      ctx.fillStyle = '#a4a098'; ctx.fillRect(0, ch * 0.27, cw, 10);
      ctx.fillStyle = '#f5d26b';
      for (let x = 24; x < cw; x += 140) ctx.fillRect(x, ch * 0.62, 82, 12);
      return;
    }
    if (style === 'rubber') {
      ctx.fillStyle = '#313745'; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(120,145,185,0.22)' : 'rgba(225,195,115,0.18)';
        ctx.fillRect(rnd() * cw, rnd() * ch, 3, 3);
      }
      return;
    }
    ctx.fillStyle = '#8b929e'; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 1200; i++) {
      const v = 120 + Math.floor(rnd() * 30);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(rnd() * cw, rnd() * ch, 5, 5);
    }
  }, { transparent: false, lit: false });
  plane.mesh.rotation.x = -Math.PI * 0.5;
  plane.mesh.position.set(0, y, zCenter);
  return plane.mesh;
}

// ─── TƯỜNG VẼ TAY TẢ THỰC (CHẤT LIỆU SƠN + AO TRẦN/SÀN + PHÀO GỖ + TRANH/RÈM) ──
function buildRichWall(w, h, drawFn) {
  return makePlane2D(w, h, 2048, 1024, drawFn, { transparent: false, lit: false }).mesh;
}

function drawPlasterRoomBase(ctx, cw, ch, { topCol = '#f4ead8', botCol = '#be8f63', trimCol = '#fbf7ef', night = false, seed = 44 } = {}) {
  const rnd = seededRng(seed);
  // Warm vertical gradient + soft plaster texture
  const gTop = ctx.createLinearGradient(0, 0, 0, ch * 0.66);
  gTop.addColorStop(0, topCol);
  gTop.addColorStop(1, night ? '#483f59' : '#eadbc4');
  ctx.fillStyle = gTop; ctx.fillRect(0, 0, cw, ch * 0.66);
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,252,244,0.08)' : 'rgba(70,48,30,0.05)';
    ctx.fillRect(rnd() * cw, rnd() * ch * 0.66, 36 + rnd() * 110, 18 + rnd() * 48);
  }
  // Detailed wood wainscoting lower wall with recessed panel shading
  ctx.fillStyle = botCol; ctx.fillRect(0, ch * 0.66, cw, ch * 0.34);
  for (let px = 32; px < cw - 32; px += 156) {
    ctx.fillStyle = 'rgba(0,0,0,0.09)'; ctx.fillRect(px + 4, ch * 0.71 + 4, 126, ch * 0.21);
    ctx.fillStyle = botCol; ctx.fillRect(px, ch * 0.71, 126, ch * 0.21);
    ctx.strokeStyle = 'rgba(255,245,230,0.22)'; ctx.lineWidth = 2; ctx.strokeRect(px, ch * 0.71, 126, ch * 0.21);
  }
  // Crown molding, chair rail & baseboard
  ctx.fillStyle = trimCol;
  ctx.fillRect(0, 0, cw, 28);
  ctx.fillRect(0, ch * 0.65, cw, 18);
  ctx.fillRect(0, ch - 28, cw, 28);
  // Soft realistic ambient occlusion at ceiling & floor
  const aoTop = ctx.createLinearGradient(0, 28, 0, 125);
  aoTop.addColorStop(0, 'rgba(35,22,12,0.18)'); aoTop.addColorStop(1, 'rgba(35,22,12,0)');
  ctx.fillStyle = aoTop; ctx.fillRect(0, 28, cw, 97);
  const aoBot = ctx.createLinearGradient(0, ch - 110, 0, ch);
  aoBot.addColorStop(0, 'rgba(35,22,12,0)'); aoBot.addColorStop(1, 'rgba(35,22,12,0.22)');
  ctx.fillStyle = aoBot; ctx.fillRect(0, ch - 110, cw, 110);
}

// Vẽ tranh treo tường tả thực (phong cảnh núi/hoàng hôn + khung gỗ)
function drawFramedArt(ctx, x, y, w, h, variant = 0) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + 8, y + 10, w, h); // soft drop shadow
  ctx.fillStyle = '#6b472b'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f8f4ec'; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  const ix = x + 22, iy = y + 22, iw = w - 44, ih = h - 44;
  const g = ctx.createLinearGradient(ix, iy, ix, iy + ih);
  if (variant % 2 === 0) {
    g.addColorStop(0, '#5a8ec9'); g.addColorStop(0.55, '#f2b885'); g.addColorStop(1, '#3d6347');
  } else {
    g.addColorStop(0, '#3a5d94'); g.addColorStop(0.6, '#d98c7c'); g.addColorStop(1, '#2b455c');
  }
  ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
  // Painted mountain & sun
  ctx.fillStyle = '#fff0b8'; ctx.beginPath(); ctx.arc(ix + iw * 0.72, iy + ih * 0.30, ih * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b4e6b';
  ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw * 0.35, iy + ih * 0.42); ctx.lineTo(ix + iw * 0.70, iy + ih); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a3d52';
  ctx.beginPath(); ctx.moveTo(ix + iw * 0.40, iy + ih); ctx.lineTo(ix + iw * 0.78, iy + ih * 0.35); ctx.lineTo(ix + iw, iy + ih); ctx.closePath(); ctx.fill();
}

// Vẽ rèm vải rủ 2 bên cửa sổ
function drawWindowWithCurtains(ctx, x, y, w, h, { night = false, flowers = true, curtainCol = '#d8b498' } = {}) {
  drawRealWindow2D(ctx, x, y, w, h, { flowers: flowers && !night, frameCol: '#fffaf0' });
  if (night) {
    ctx.fillStyle = 'rgba(14,24,52,0.58)'; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  }
  // Curtain rod
  ctx.fillStyle = '#5c402c'; ctx.fillRect(x - 36, y - 16, w + 72, 10);
  // Left & Right draped curtains with folds
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 28 : x + w - 42;
    const cw = 70;
    const cg = ctx.createLinearGradient(cx, y, cx + cw, y);
    cg.addColorStop(0, curtainCol); cg.addColorStop(0.45, '#f2dfcc'); cg.addColorStop(1, '#b58d70');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, y - 8); ctx.lineTo(cx + cw, y - 8);
    ctx.lineTo(cx + cw + (side === 0 ? -10 : 12), y + h + 56);
    ctx.lineTo(cx + (side === 0 ? -12 : 10), y + h + 56);
    ctx.closePath(); ctx.fill();
  }
}

function encloseRichRoom(root, { w, h, d, zCenter, topCol = '#f4ead8', botCol = '#be8f63', ceilCol = '#f7f2e8', night = false, skipSides = false, skipBack = true, art = true }) {
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.2, d + 0.2),
    new THREE.MeshBasicMaterial({ color: night ? '#363248' : ceilCol, side: THREE.DoubleSide })
  );
  ceil.rotation.x = Math.PI * 0.5;
  ceil.position.set(0, h, zCenter);
  root.add(ceil);

  const front = buildRichWall(w, h, (ctx, cw, ch) => {
    drawPlasterRoomBase(ctx, cw, ch, { topCol, botCol, night, seed: 81 });
    if (art) { drawFramedArt(ctx, cw * 0.22, ch * 0.18, 280, 210, 0); drawFramedArt(ctx, cw * 0.62, ch * 0.18, 280, 210, 1); }
  });
  front.rotation.y = Math.PI; front.position.set(0, h * 0.5, zCenter + d * 0.5); root.add(front);

  if (!skipBack) {
    const back = buildRichWall(w, h, (ctx, cw, ch) => drawPlasterRoomBase(ctx, cw, ch, { topCol, botCol, night, seed: 82 }));
    back.position.set(0, h * 0.5, zCenter - d * 0.5); root.add(back);
  }
  if (!skipSides) {
    const wL = buildRichWall(d, h, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol, botCol, night, seed: 83 });
      if (art) { drawFramedArt(ctx, cw * 0.28, ch * 0.18, 300, 220, 0); drawFramedArt(ctx, cw * 0.62, ch * 0.20, 240, 190, 1); }
    });
    wL.rotation.y = Math.PI * 0.5; wL.position.set(-w * 0.5, h * 0.5, zCenter); root.add(wL);
    const wR = buildRichWall(d, h, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol, botCol, night, seed: 84 });
      if (art) { drawFramedArt(ctx, cw * 0.34, ch * 0.18, 300, 220, 1); }
    });
    wR.rotation.y = -Math.PI * 0.5; wR.position.set(w * 0.5, h * 0.5, zCenter); root.add(wR);
  }
}

// ─── KHU BẾP SIÊU CHI TIẾT TẢ THỰC (GẠCH THẺ + MARBLE + ĐỒ BẾP ĐẦY ĐỦ) ────────
function buildUltraKitchen3D(zBack = -11.1, night = false) {
  const g = new THREE.Group();
  const cabCol = night ? '#8290ab' : '#ebeef2';
  const doorCol = night ? '#919fba' : '#f7f9fb';
  const mTex = marbleTex();

  // Tấm gạch thẻ backsplash trắng xám giữa tủ trên & tủ dưới
  const backsplash = makePlane2D(7.0, 1.05, 1024, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#d6dce3'; ctx.fillRect(0, 0, cw, ch);
    for (let row = 0; row < 8; row++) {
      const off = (row % 2) * 34;
      for (let x = -34; x < cw; x += 68) {
        ctx.fillStyle = night ? '#9aa6b8' : '#f8fafc';
        ctx.fillRect(x + off + 2, row * 32 + 2, 64, 28);
      }
    }
  }, { transparent: false, lit: false });
  backsplash.mesh.position.set(-0.3, 1.46, zBack + 0.04);
  g.add(backsplash.mesh);

  // Tủ bếp dưới + mặt đá marble + 7 cánh tủ nổi + tay nắm đồng
  place(g, boxZ(6.9, 0.86, 0.82, cabCol), -0.3, 0.43, zBack + 0.43);
  place(g, boxZ(7.1, 0.08, 0.92, '#ffffff', { map: mTex }), -0.3, 0.90, zBack + 0.46);
  for (let i = -3; i <= 3; i++) {
    const cx = -0.3 + i * 0.96;
    place(g, boxZ(0.86, 0.72, 0.04, doorCol), cx, 0.43, zBack + 0.85);
    place(g, cylZ(0.014, 0.014, 0.20, '#d4af37', 8), cx + 0.30, 0.56, zBack + 0.89);
  }
  // Tủ bếp trên + tay nắm đồng
  for (const ux of [-2.45, 1.85]) {
    place(g, boxZ(2.2, 0.92, 0.46, cabCol), ux, 2.32, zBack + 0.25);
    for (const dx of [-0.52, 0.52]) {
      place(g, boxZ(0.96, 0.80, 0.04, doorCol), ux + dx, 2.32, zBack + 0.49);
      place(g, cylZ(0.014, 0.014, 0.18, '#d4af37', 8), ux + dx, 2.04, zBack + 0.53);
    }
  }
  // Máy hút mùi inox + bếp từ kính đen + nồi súp đỏ + ấm siêu tốc + máy pha cà phê + giá dao + giỏ trái cây + lọ gia vị!
  place(g, boxZ(1.38, 0.22, 0.60, '#b8c4d0', { metalness: 0.45, roughness: 0.35 }), -0.3, 2.06, zBack + 0.32);
  place(g, boxZ(0.52, 1.05, 0.38, '#b8c4d0', { metalness: 0.45, roughness: 0.35 }), -0.3, 2.66, zBack + 0.22);
  place(g, boxZ(0.92, 0.03, 0.56, '#1f242c'), -0.3, 0.95, zBack + 0.48); // bếp từ
  place(g, cylZ(0.18, 0.16, 0.20, '#d93b3b', 16), -0.45, 1.06, zBack + 0.48); // nồi súp đỏ
  place(g, cylZ(0.11, 0.13, 0.22, '#e2e8f0', 14), 0.02, 1.07, zBack + 0.48); // ấm đun inox
  // Máy pha cà phê + cốc
  place(g, boxZ(0.32, 0.38, 0.28, '#2d333f'), -2.4, 1.13, zBack + 0.46);
  place(g, cylZ(0.06, 0.05, 0.11, '#f8fafc', 12), -2.4, 1.00, zBack + 0.64);
  // Giá dao gỗ + thớt + lọ gia vị
  place(g, boxZ(0.16, 0.24, 0.18, '#a8764a'), -1.55, 1.06, zBack + 0.45);
  place(g, boxZ(0.38, 0.03, 0.26, '#c79763'), -1.18, 0.96, zBack + 0.52);
  for (let s = 0; s < 4; s++) place(g, cylZ(0.035, 0.035, 0.12, ['#e05a47', '#eab308', '#4ca66b', '#d97742'][s], 10), 1.15 + s * 0.11, 1.00, zBack + 0.42);
  // Giỏ hoa quả đầy táo/cam/lê trên mặt bếp phải
  place(g, cylZ(0.22, 0.14, 0.10, '#c78c56', 16), 2.25, 0.99, zBack + 0.50);
  place(g, sphZ(0.065, '#dc2626'), 2.18, 1.07, zBack + 0.50);
  place(g, sphZ(0.065, '#f97316'), 2.31, 1.07, zBack + 0.48);
  place(g, sphZ(0.062, '#65a30d'), 2.24, 1.09, zBack + 0.56);

  // Tủ lạnh inox 2 cánh có khay lấy nước + nam châm màu + giấy note
  place(g, boxZ(1.18, 2.28, 0.88, '#dce3ec', { metalness: 0.25, roughness: 0.35 }), 4.15, 1.14, zBack + 0.46);
  place(g, boxZ(0.28, 0.38, 0.04, '#334155'), 3.92, 1.56, zBack + 0.91); // water dispenser
  place(g, cylZ(0.02, 0.02, 0.62, '#94a3b8', 8), 4.24, 1.66, zBack + 0.93);
  place(g, cylZ(0.02, 0.02, 0.52, '#94a3b8', 8), 4.24, 0.86, zBack + 0.93);
  // Colorful fridge notes & magnets
  place(g, boxZ(0.14, 0.16, 0.01, '#fef08a'), 4.46, 1.88, zBack + 0.91);
  place(g, boxZ(0.12, 0.14, 0.01, '#fbcfe8'), 4.52, 1.64, zBack + 0.91);
  place(g, boxZ(0.16, 0.12, 0.01, '#bae6fd'), 4.42, 1.44, zBack + 0.91);
  return g;
}

// ─── 17 BỐI CẢNH SIÊU CHI TIẾT TẢ THỰC ──────────────────────────────────────
export function buildDramaSet25D(setName, { night = false } = {}) {
  const root = new THREE.Group();
  const mood = night ? 'night' : (['court', 'rooftop', 'street', 'field'].includes(setName) ? 'sunset' : 'day');

  // 1) HOUSE — Phòng khách + Bếp + Phòng ăn SIÊU CHI TIẾT NHƯ NHÀ THẬT
  if (setName === 'house') {
    root.add(buildRichFloor(16, 18, 'wood', 101, 0, -5.5));
    const haze = buildAtmosphericHazePlane2D({ w: 18, h: 7, x: 0, y: 3.2, z: -9.8, mood: night ? 'night' : 'sunset', alpha: night ? 0.14 : 0.18 });
    root.add(haze.mesh);
    root.userData.hazePlane = haze;
    const topC = night ? '#584e68' : '#f5ecdc';
    const botC = night ? '#3e334a' : '#be8e62';
    const back = buildRichWall(16, 5.4, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: topC, botCol: botC, night, seed: 102 });
      drawWindowWithCurtains(ctx, 100, 96, 290, 310, { night, flowers: true, curtainCol: '#cfa686' });
      drawWindowWithCurtains(ctx, cw - 390, 96, 290, 310, { night, flowers: true, curtainCol: '#cfa686' });
      // Wall clock above fridge/kitchen
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cw * 0.25, 165, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6b472b'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cw * 0.25, 165); ctx.lineTo(cw * 0.25, 144); ctx.moveTo(cw * 0.25, 165); ctx.lineTo(cw * 0.25 + 16, 171); ctx.stroke();
    });
    back.position.set(0, 2.7, -11.2); root.add(back);

    // Khu bếp siêu chi tiết sát tường sau
    root.add(buildUltraKitchen3D(-11.15, night));

    encloseRichRoom(root, { w: 16, h: 5.4, d: 18, zCenter: -5.5, topCol: topC, botCol: botC, ceilCol: '#f8f3ea', night, art: true });
    // Hệ dầm gỗ trần nhà 3D tạo chiều sâu kiến trúc thật
    const beamTex = woodTex([120, 78, 48], 55);
    for (const bz of [-3.5, -6.5, -9.5]) place(root, boxZ(16, 0.18, 0.22, '#ffffff', { map: beamTex }), 0, 5.30, bz);

    // Thảm dệt hoa văn cổ điển + Bàn ăn gỗ óc chó 4 ghế + Bộ bát đĩa/ly nước/lọ hoa + Đèn chùm đồng!
    place(root, boxZ(4.4, 0.02, 2.9, '#ffffff', { map: rugTex() }), 0.4, 0.01, -5.8);
    const tblTex = woodTex([136, 86, 50], 14);
    place(root, boxZ(2.6, 0.09, 1.24, '#ffffff', { map: tblTex }), 0.4, 0.77, -5.8);
    for (const lx of [-0.75, 1.55]) for (const lz of [-6.30, -5.30]) place(root, cylZ(0.04, 0.032, 0.74, '#6e4528', 10), lx, 0.37, lz);
    // 4 ghế ăn xung quanh bàn
    place(root, buildDiningChair3D(), -0.25, 0, -6.68, 0);
    place(root, buildDiningChair3D(), 1.05, 0, -6.68, 0);
    place(root, buildDiningChair3D(), -0.25, 0, -4.92, Math.PI);
    place(root, buildDiningChair3D(), 1.05, 0, -4.92, Math.PI);
    // Đồ ăn bày sẵn trên bàn: 4 đĩa sứ, bát súp, ly nước, lọ hoa tươi ở giữa!
    for (const [px, pz] of [[-0.25, -6.15], [1.05, -6.15], [-0.25, -5.45], [1.05, -5.45]]) {
      place(root, cylZ(0.14, 0.11, 0.025, '#f8fafc', 16), px, 0.83, pz);
      place(root, cylZ(0.08, 0.06, 0.05, '#e89d58', 14), px, 0.86, pz);
      place(root, cylZ(0.036, 0.03, 0.10, '#bae6fd', 12, { transparent: true, opacity: 0.75 }), px + 0.19, 0.87, pz);
    }
    place(root, cylZ(0.07, 0.09, 0.22, '#e2e8f0', 14), 0.4, 0.93, -5.8); // lọ hoa
    place(root, sphZ(0.07, '#f43f5e'), 0.36, 1.09, -5.8);
    place(root, sphZ(0.065, '#fbbf24'), 0.45, 1.11, -5.77);
    place(root, sphZ(0.06, '#fb7185'), 0.40, 1.07, -5.86);
    root.add(buildChandelier3D(3.85, -5.8));

    // Sofa vải dệt có gối + bàn trà + kệ sách đầy sách + 2 chậu cây lớn + đèn cây + tủ console!
    const fTex = fabricTex([68, 92, 120]);
    const sofa = new THREE.Group();
    place(sofa, boxZ(2.7, 0.34, 0.94, '#ffffff', { map: fTex }), 0, 0.22, 0);
    place(sofa, boxZ(2.7, 0.60, 0.24, '#ffffff', { map: fTex }), 0, 0.64, -0.36);
    place(sofa, boxZ(0.24, 0.50, 0.94, '#ffffff', { map: fTex }), -1.26, 0.42, 0);
    place(sofa, boxZ(0.24, 0.50, 0.94, '#ffffff', { map: fTex }), 1.26, 0.42, 0);
    place(sofa, boxZ(0.38, 0.34, 0.14, '#e6945c'), -0.88, 0.58, -0.14, 0.14);
    place(sofa, boxZ(0.38, 0.34, 0.14, '#d96674'), 0.88, 0.58, -0.14, -0.14);
    place(sofa, boxZ(0.75, 0.10, 0.56, '#f2dfc4'), 0.05, 0.42, 0.05, 0.08); // throw blanket
    place(root, sofa, -4.1, 0, -8.2, 0.20);

    place(root, buildBookcase3D(1.5, 2.2, 0.42), -6.5, 0, -9.8, 0.28);
    place(root, buildPottedPlant3D(1.15, '#c97b54'), -6.3, 0, -6.2);
    place(root, buildPottedPlant3D(1.0, '#64748b'), 5.8, 0, -9.8);
    // Đèn cây ấm + Tủ console có đèn bàn bên phải
    place(root, cylZ(0.025, 0.035, 1.55, '#c9a34e', 10), -5.6, 0.78, -8.4);
    place(root, cylZ(0.18, 0.32, 0.36, '#fff3cc', 16), -5.6, 1.66, -8.4);
    place(root, boxZ(1.8, 0.84, 0.54, '#ffffff', { map: tblTex }), 5.2, 0.42, -5.2);
    place(root, cylZ(0.14, 0.22, 0.28, '#fff2c2', 14), 5.3, 1.06, -5.2);
    if (!night) root.add(buildGodRaysPlane2D({ w: 12, h: 6, x: -2.0, y: 2.7, z: -2.5, alpha: 0.15 }).mesh);
    buildFloatingMotes3D(root, { count: 20, spreadX: 12, spreadY: 3.6, spreadZ: 8 });
    return root;
  }

  // 2) CLASSROOM — Lớp học anime SIÊU CHI TIẾT (bản đồ thế giới, bảng tuần hoàn, tủ sách, sách vở & cặp trên từng bàn, rèm nắng, cây xanh!)
  if (setName === 'classroom') {
    root.add(buildRichFloor(14, 16, 'wood', 901, 0, -6));
    const back = buildRichWall(14, 5.0, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: '#f7f0e0', botCol: '#c99f72', seed: 902 });
      // Wall clock
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.08, 36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5c402c'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cw * 0.5, ch * 0.08); ctx.lineTo(cw * 0.5, ch * 0.08 - 22);
      ctx.moveTo(cw * 0.5, ch * 0.08); ctx.lineTo(cw * 0.5 + 16, ch * 0.08 + 6); ctx.stroke();
      // Left: Detailed Corkboard with colorful pinned flyers, photos & calendar
      ctx.fillStyle = '#8c5e35'; ctx.fillRect(cw * 0.03, ch * 0.18, cw * 0.15, ch * 0.38);
      ctx.fillStyle = '#d6ac7c'; ctx.fillRect(cw * 0.03 + 10, ch * 0.18 + 10, cw * 0.15 - 20, ch * 0.38 - 20);
      const notes = [[0.045, 0.21, '#fff9db'], [0.105, 0.22, '#dbeafe'], [0.05, 0.36, '#fce7f3'], [0.11, 0.35, '#dcfce7']];
      for (const [nx, ny, nc] of notes) {
        ctx.fillStyle = nc; ctx.fillRect(cw * nx, ch * ny, 92, 115);
        ctx.fillStyle = '#94a3b8'; for (let l = 0; l < 4; l++) ctx.fillRect(cw * nx + 12, ch * ny + 22 + l * 18, 68, 5);
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cw * nx + 46, ch * ny + 8, 5, 0, Math.PI * 2); ctx.fill();
      }
      // Right: Detailed Periodic Table / World Map Poster
      ctx.fillStyle = '#334155'; ctx.fillRect(cw * 0.82, ch * 0.18, cw * 0.15, ch * 0.38);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(cw * 0.82 + 8, ch * 0.18 + 8, cw * 0.15 - 16, ch * 0.38 - 16);
      ctx.fillStyle = '#1e3a8a'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('PERIODIC TABLE', cw * 0.835, ch * 0.23);
      const pCols = ['#fca5a5', '#fcd34d', '#86efac', '#93c5fd', '#d8b4fe'];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
        ctx.fillStyle = pCols[(r + c) % pCols.length];
        ctx.fillRect(cw * 0.83 + c * 32, ch * 0.26 + r * 36, 26, 28);
      }
    });
    back.position.set(0, 2.5, -14.0); root.add(back);

    // Bảng xanh khung gỗ + phấn màu + bảng lau + sơ đồ vật lý
    const frTex = woodTex([130, 86, 48], 61);
    place(root, boxZ(6.8, 1.98, 0.10, '#ffffff', { map: frTex }), 0, 2.65, -13.92);
    const board = makePlane2D(6.5, 1.74, 1024, 320, (ctx, cw, ch) => {
      const bg = ctx.createLinearGradient(0, 0, cw, ch);
      bg.addColorStop(0, '#234c38'); bg.addColorStop(1, '#2f6149');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      // Subtle chalk dust clouds
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.ellipse(cw * 0.35, ch * 0.5, 220, 90, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,248,0.92)';
      ctx.font = 'bold 34px sans-serif'; ctx.fillText('PHYSICS 201  •  FORCE & MASS', 44, 78);
      ctx.font = '25px monospace'; ctx.fillText('F = m × a    |    W = 650 lbs ≈ 2,890 N', 44, 146);
      ctx.fillText('Chapter 4: Structural Load & Equilibrium', 44, 212);
      // Vector force diagram on right of chalkboard
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
      ctx.strokeRect(720, 120, 110, 90);
      ctx.beginPath(); ctx.moveTo(775, 120); ctx.lineTo(775, 48); ctx.moveTo(775, 210); ctx.lineTo(775, 275); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('F_lift ↑', 795, 76); ctx.fillText('mg ↓', 795, 265);
    }, { transparent: false, lit: false });
    board.mesh.position.set(0, 2.65, -13.85); root.add(board.mesh);
    place(root, boxZ(6.8, 0.08, 0.22, '#ffffff', { map: frTex }), 0, 1.66, -13.82);

    const wL = buildRichWall(16, 5.0, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: '#f7f0e0', botCol: '#c99f72', seed: 903 });
      for (const wx of [160, 720, 1280]) drawWindowWithCurtains(ctx, wx, 92, 420, 410, { flowers: true, curtainCol: '#e8d9c4' });
    });
    wL.rotation.y = Math.PI * 0.5; wL.position.set(-7.0, 2.5, -6); root.add(wL);
    const wR = buildRichWall(16, 5.0, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: '#f7f0e0', botCol: '#c99f72', seed: 904 });
      for (const dx of [220, 1340]) {
        ctx.fillStyle = '#a8794c'; ctx.fillRect(dx, 190, 290, 790);
        ctx.fillStyle = '#cde4f5'; ctx.fillRect(dx + 46, 240, 198, 280);
        ctx.fillStyle = '#d4af37'; ctx.beginPath(); ctx.arc(dx + 250, 590, 12, 0, Math.PI * 2); ctx.fill();
      }
      drawFramedArt(ctx, 740, 180, 360, 260, 0);
    });
    wR.rotation.y = -Math.PI * 0.5; wR.position.set(7.0, 2.5, -6); root.add(wR);
    encloseRichRoom(root, { w: 14, h: 5.0, d: 16, zCenter: -6, topCol: '#f7f0e0', botCol: '#c99f72', ceilCol: '#fbf8f2', skipSides: true, art: true });

    // Tủ sách lớp học + 2 chậu cây xanh góc lớp + Đèn trần lớp học
    place(root, buildBookcase3D(1.5, 2.0, 0.42), -5.8, 0, -13.2);
    place(root, buildPottedPlant3D(1.05, '#c97b54'), 5.8, 0, -13.2);
    place(root, buildPottedPlant3D(0.90, '#64748b'), -6.2, 0, -3.5);
    for (const lz of [-4.0, -8.5, -12.0]) {
      for (const lx of [-2.8, 2.8]) place(root, boxZ(1.8, 0.06, 0.34, '#fffef5', { emissive: '#fff8dc', emissiveIntensity: 0.9 }), lx, 4.94, lz);
    }

    // 16 bàn học sinh vân gỗ + ngăn bàn + ghế tựa + SÁCH VỞ, HỘP BÚT & CẶP TREO CẠNH BÀN!
    const dTex = woodTex([204, 162, 112], 31);
    const nbCols = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    for (let row = 0; row < 4; row++) {
      const dz = -(4.1 + row * 1.45);
      for (let col = 0; col < 4; col++) {
        const dx = -3.45 + col * 2.3;
        place(root, boxZ(1.38, 0.055, 0.62, '#ffffff', { map: dTex }), dx, 0.72, dz + 0.36);
        place(root, boxZ(1.22, 0.14, 0.46, '#b88d5c'), dx, 0.61, dz + 0.36);
        for (const lx of [-0.58, 0.58]) for (const lz of [-0.22, 0.22]) place(root, cylZ(0.02, 0.02, 0.70, '#64748b', 8), dx + lx, 0.35, dz + 0.36 + lz);
        // Sách vở & hộp bút trên mặt bàn
        const ci = (row * 4 + col) % nbCols.length;
        place(root, boxZ(0.28, 0.025, 0.20, nbCols[ci]), dx - 0.32, 0.76, dz + 0.36, 0.08);
        place(root, boxZ(0.26, 0.02, 0.18, '#f8fafc'), dx + 0.28, 0.76, dz + 0.38, -0.1);
        place(root, boxZ(0.18, 0.035, 0.07, nbCols[(ci + 2) % nbCols.length]), dx + 0.02, 0.765, dz + 0.52);
        // 2 ghế có tựa lưng
        for (const sx of [-0.36, 0.36]) {
          place(root, boxZ(0.40, 0.045, 0.38, '#c79862'), dx + sx, 0.44, dz - 0.06);
          place(root, boxZ(0.38, 0.34, 0.04, '#b88652'), dx + sx, 0.63, dz - 0.23);
        }
      }
    }
    root.add(buildGodRaysPlane2D({ w: 12, h: 5.5, x: -2.0, y: 2.5, z: -4.5, alpha: 0.16 }).mesh);
    buildFloatingMotes3D(root, { count: 22, spreadX: 11, spreadY: 3.4, spreadZ: 9 });
    return root;
  }

  // 3) HALLWAY — Hành lang trường học tả thực (tủ đồ sơn chi tiết, tủ cúp vàng, máy lọc nước, bình chữa cháy, biển phòng, đèn phản sàn)
  if (setName === 'hallway') {
    root.add(buildRichFloor(6.0, 22, 'tile', 801, 0, -8));
    const back = buildRichWall(6.0, 4.6, (ctx, cw, ch) => {
      ctx.fillStyle = '#f2eadc'; ctx.fillRect(0, 0, cw, ch);
      drawGlassDoors2D(ctx, cw * 0.22, ch * 0.20, cw * 0.56, ch * 0.80, { frameCol: '#425b78' });
      ctx.fillStyle = '#dc2626'; ctx.fillRect(cw * 0.43, ch * 0.09, cw * 0.14, 48);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('EXIT', cw * 0.5, ch * 0.09 + 34);
    });
    back.position.set(0, 2.3, -19.0); root.add(back);

    const wL = buildRichWall(22, 4.6, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: '#f5eee2', botCol: '#cbd5e1', seed: 802 });
      for (const wx of [180, 740, 1300]) drawRealWindow2D(ctx, wx, 54, 360, 330, { flowers: false, frameCol: '#ffffff' });
    });
    wL.rotation.y = Math.PI * 0.5; wL.position.set(-2.75, 2.3, -8); root.add(wL);
    const wR = buildRichWall(22, 4.6, (ctx, cw, ch) => {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: '#f5eee2', botCol: '#cbd5e1', seed: 803 });
      // Detailed corkboards + Championship Trophy Banner + Room Plaques
      for (const bx of [240, 1020]) {
        ctx.fillStyle = '#8c5e35'; ctx.fillRect(bx, 88, 430, 265);
        ctx.fillStyle = '#d9b082'; ctx.fillRect(bx + 12, 100, 406, 241);
        ctx.fillStyle = '#fff9db'; ctx.fillRect(bx + 28, 120, 112, 125);
        ctx.fillStyle = '#dbeafe'; ctx.fillRect(bx + 158, 132, 118, 135);
        ctx.fillStyle = '#fce7f3'; ctx.fillRect(bx + 292, 118, 102, 115);
      }
      ctx.fillStyle = '#1e3a5f'; ctx.fillRect(720, 90, 220, 240);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('WESTBROOK', 830, 180); ctx.fillText('HIGH', 830, 220);
    });
    wR.rotation.y = -Math.PI * 0.5; wR.position.set(2.75, 2.3, -8); root.add(wR);

    // Tủ đồ hành lang nổi khối Z + bảng số + khe gió + tay nắm + chân đế xám
    for (let z = -2.2; z >= -14.5; z -= 1.02) {
      for (const side of [-1, 1]) {
        place(root, boxZ(0.44, 0.14, 0.98, '#475569'), side * 2.52, 0.07, z);
        place(root, boxZ(0.42, 1.92, 0.94, side < 0 ? '#5b82ad' : '#648cb8', { metalness: 0.18, roughness: 0.55 }), side * 2.52, 1.10, z);
        place(root, boxZ(0.03, 0.14, 0.42, '#2c445e'), side * 2.30, 1.78, z);
        place(root, boxZ(0.03, 0.08, 0.16, '#f8fafc'), side * 2.30, 1.56, z); // number plate
        place(root, boxZ(0.04, 0.16, 0.05, '#e2e8f0'), side * 2.29, 1.14, z + 0.28);
      }
    }
    // Chậu cây + Bình chữa cháy đỏ gần cửa cuối hành lang
    place(root, buildPottedPlant3D(0.95, '#64748b'), -2.1, 0, -16.2);
    place(root, cylZ(0.08, 0.08, 0.52, '#dc2626', 14), 2.35, 1.15, -16.2);
    encloseRichRoom(root, { w: 5.5, h: 4.6, d: 22, zCenter: -8, topCol: '#f5eee2', botCol: '#9eb6ce', ceilCol: '#f8f5ef', skipSides: true, art: false });
    for (const lz of [-3.5, -8.0, -12.5, -16.5]) {
      place(root, boxZ(1.6, 0.06, 0.38, '#fffef5', { emissive: '#fff8dc', emissiveIntensity: 0.9 }), 0, 4.56, lz);
    }
    root.add(buildGodRaysPlane2D({ w: 5.6, h: 4.8, x: -0.4, y: 2.3, z: -4.5, alpha: 0.15 }).mesh);
    buildFloatingMotes3D(root, { count: 18, spreadX: 4.2, spreadY: 3.2, spreadZ: 10 });
    return root;
  }

  // 4) HOUSE EXTERIOR — Ngôi nhà ngoại ô 6 tầng Z siêu chi tiết
  if (setName === 'houseExterior') {
    root.add(buildSkyDome2D(night ? 'night' : 'sunset', 201));
    root.add(buildMidgroundLayer(night ? 'night' : 'sunset', false, 202));
    const haze = buildAtmosphericHazePlane2D({ w: 30, h: 12, x: 0, y: 5.0, z: -12.5, mood: night ? 'night' : 'sunset', alpha: 0.20 });
    root.add(haze.mesh);
    root.userData.hazePlane = haze;
    root.add(buildRichFloor(34, 24, 'flagstone', 203, 0, -6));
    const facade = makePlane2D(16, 7.6, 2048, 1024, (ctx, cw, ch) => {
      drawBrickWall2D(ctx, 180, 120, cw - 360, ch - 120, { seed: 205, baseRgb: night ? [74, 82, 108] : [182, 114, 92] });
      for (const [wx, wy] of [[320, 210], [cw - 590, 210], [320, 560], [cw - 590, 560]]) {
        drawRealWindow2D(ctx, wx, wy, 270, 240, { flowers: true, frameCol: '#fffaf0' });
      }
      ctx.fillStyle = '#5c3824'; ctx.fillRect(cw * 0.5 - 92, ch - 360, 184, 360);
      drawPaintedFoliage(ctx, 170, ch - 80, 195, 135, 211, { flowers: !night });
      drawPaintedFoliage(ctx, cw - 170, ch - 80, 195, 135, 212, { flowers: !night });
    }, { transparent: true, lit: false });
    facade.mesh.position.set(0, 3.8, -11.5); root.add(facade.mesh);
    const roof = new THREE.Mesh(pitchedRoofGeo(14.2, 2.8, 4.4), makeMat(night ? '#33405e' : '#7a5248', { roughness: 0.85 }));
    place(root, roof, 0, 7.2, -11.5);
    place(root, boxZ(4.4, 0.24, 1.5, '#e2e8f0'), 0, 0.12, -10.8);
    place(root, boxZ(4.2, 0.22, 1.5, '#f1f5f9'), 0, 3.35, -10.8);
    for (const cx of [-1.55, 1.55]) place(root, cylZ(0.14, 0.15, 3.0, '#f8fafc', 14), cx, 1.74, -10.35);
    for (const fx of [-9.5, -5.5, 5.5, 9.5]) place(root, buildFenceSection3D({ length: 3.6 }), fx, 0, -9.2);
    place(root, buildLampPost3D({ glow: true }), -5.6, 0, -7.2);
    place(root, buildLampPost3D({ glow: true }), 5.6, 0, -7.2);
    place(root, buildBench3D(), -4.2, 0, -8.2, 0.15);
    place(root, buildPottedPlant3D(0.95, '#c97b54'), -2.1, 0.24, -10.3);
    place(root, buildPottedPlant3D(0.95, '#c97b54'), 2.1, 0.24, -10.3);
    return root;
  }

  // 5) STREET — Phố anime 6 tầng Z siêu chi tiết
  if (setName === 'street') {
    root.add(buildSkyDome2D(mood, 701));
    root.add(buildMidgroundLayer(mood, true, 702));
    const haze = buildAtmosphericHazePlane2D({ w: 34, h: 12, x: 0, y: 5.0, z: -11.5, mood, alpha: 0.20 });
    root.add(haze.mesh);
    root.userData.hazePlane = haze;
    root.add(buildRichFloor(36, 22, 'asphalt', 703, 0, -5.5));
    const facade = makePlane2D(28, 8.2, 2048, 1024, (ctx, cw, ch) => {
      drawBrickWall2D(ctx, 40, 120, cw * 0.44, ch - 120, { seed: 705, baseRgb: night ? [64, 66, 92] : [178, 104, 86] });
      drawBrickWall2D(ctx, cw * 0.50, 160, cw * 0.46, ch - 160, { seed: 706, baseRgb: night ? [58, 72, 96] : [158, 142, 122] });
      for (const wx of [140, 440, 1140, 1460, 1740]) drawRealWindow2D(ctx, wx, 240, 210, 220, { flowers: !night, frameCol: '#fffaf0' });
      drawGlassDoors2D(ctx, 270, ch - 350, 230, 350, { frameCol: '#475569' });
      drawGlassDoors2D(ctx, 1320, ch - 350, 250, 350, { frameCol: '#574a42' });
      drawPaintedFoliage(ctx, 980, ch - 95, 165, 130, 709, { flowers: !night });
    }, { transparent: true, lit: false });
    facade.mesh.position.set(0, 4.1, -10.8); root.add(facade.mesh);
    // Mặt phố đối diện (Z = +7.5) để góc quay ngược trên phố vẫn thấy dãy nhà & cây xanh thay vì đường trống!
    const oppFacade = facade.mesh.clone();
    oppFacade.rotation.y = Math.PI;
    oppFacade.position.set(0, 4.1, 7.2);
    root.add(oppFacade);
    place(root, buildVendingMachine3D(), -5.4, 0, -9.6);
    place(root, buildBench3D(), 0.2, 0, -9.2);
    place(root, buildTrashBin3D(), 2.1, 0, -9.3);
    place(root, buildBikeRack3D(), 5.8, 0, -9.2);
    for (const lx of [-8.5, -1.5, 5.5, 11.5]) place(root, buildLampPost3D({ glow: night }), lx, 0, -8.5);
    place(root, buildCar3D({ bodyCol: '#3f72a8' }), -8.2, 0, -6.8, Math.PI * 0.5);
    if (!night) root.add(buildGodRaysPlane2D({ w: 16, h: 8, x: -3.2, y: 4.0, z: -2.2, alpha: 0.16 }).mesh);
    return root;
  }

  // 6) FIELD / BACKYARD / COURT / ROOFTOP
  if (['field', 'backyard', 'court', 'rooftop'].includes(setName)) {
    root.add(buildSkyDome2D(mood, 1201 + setName.length));
    root.add(buildMidgroundLayer(mood, setName === 'court' || setName === 'rooftop', 1202));
    root.add(buildRichFloor(34, 24, setName === 'court' || setName === 'rooftop' ? 'concrete' : 'grass', 1203, 0, -8));
    for (const fx of [-9, -5, -1, 3, 7, 11]) place(root, buildFenceSection3D({ length: 3.8 }), fx, 0, -13.2);
    if (setName === 'backyard') {
      for (const fz of [-11, -7, -3]) {
        place(root, buildFenceSection3D({ length: 3.8 }), -11.2, 0, fz, Math.PI * 0.5);
        place(root, buildFenceSection3D({ length: 3.8 }), 11.2, 0, fz, Math.PI * 0.5);
      }
      place(root, buildPottedPlant3D(1.2, '#c97b54'), -6.2, 0, -9.2);
      place(root, buildPottedPlant3D(1.1, '#c97b54'), 6.2, 0, -9.2);
    }
    place(root, buildBench3D(), -4.8, 0, -9.6, 0.15);
    place(root, buildBench3D(), 4.8, 0, -9.6, -0.15);
    place(root, buildLampPost3D({ glow: night }), -8.0, 0, -10.5);
    place(root, buildLampPost3D({ glow: night }), 8.0, 0, -10.5);
    if (setName === 'court') {
      place(root, cylZ(0.08, 0.10, 3.6, '#475569', 10), 0, 1.8, -12.6);
      place(root, boxZ(1.85, 1.15, 0.08, '#f8fafc'), 0, 3.45, -12.2);
    } else if (setName === 'rooftop') {
      place(root, boxZ(2.4, 2.5, 2.1, '#94a3b8'), -7.2, 1.25, -9.8);
      place(root, boxZ(1.4, 1.0, 0.95, '#cbd5e1'), 6.6, 0.5, -10.4);
    }
    if (!night) root.add(buildGodRaysPlane2D({ w: 18, h: 9, x: -3.0, y: 4.0, z: -2.5, alpha: 0.16 }).mesh);
    return root;
  }

  // 7) CAFETERIA / CAFE / GYM / AUDITORIUM / BOROOM / HOMEHALLWAY / BASEMENT / GARAGE
  const configs = {
    cafeteria:   { w: 18, h: 5.4, d: 18, zc: -6,   fl: 'tile',     top: '#f7efe0', bot: '#85a6c4', ceil: '#fbf8f2' },
    cafe:        { w: 15, h: 5.2, d: 16, zc: -6,   fl: 'wood',     top: '#e3b094', bot: '#9c6848', ceil: '#f5eadc' },
    gym:         { w: 18, h: 6.0, d: 18, zc: -7,   fl: 'rubber',   top: '#cfd5e0', bot: '#64728a', ceil: '#e2e6ee' },
    auditorium:  { w: 20, h: 7.6, d: 22, zc: -8,   fl: 'wood',     top: '#6b2238', bot: '#461524', ceil: '#2e121d' },
    boRoom:      { w: 14, h: 5.0, d: 14, zc: -5.5, fl: 'wood',     top: night ? '#46587c' : '#d2e2f2', bot: night ? '#303e5c' : '#8ea6c2', ceil: night ? '#364260' : '#f2f7fc' },
    homeHallway: { w: 5.2, h: 5.0, d: 16, zc: -6.5, fl: 'wood',    top: night ? '#554c66' : '#f2e8d8', bot: night ? '#3f374d' : '#c0966e', ceil: night ? '#3e364d' : '#faf5ec' },
    basement:    { w: 16, h: 5.0, d: 16, zc: -6,   fl: 'concrete', top: '#60687a', bot: '#484f5e', ceil: '#505766' },
    garage:      { w: 20, h: 5.0, d: 20, zc: -7.5, fl: 'concrete', top: '#727a8a', bot: '#565d6a', ceil: '#646c7a' },
  };
  const cfg = configs[setName] || configs.cafeteria;
  root.add(buildRichFloor(cfg.w, cfg.d, cfg.fl, 1401 + setName.length, 0, cfg.zc));

  const backWall = buildRichWall(cfg.w, cfg.h, (ctx, cw, ch) => {
    if (setName === 'cafe') {
      drawBrickWall2D(ctx, 0, 0, cw, ch, { seed: 1402, baseRgb: [176, 114, 92] });
      drawWindowWithCurtains(ctx, 100, 120, 410, 350, { flowers: true, curtainCol: '#f2e2cf' });
      ctx.fillStyle = '#252b36'; ctx.fillRect(cw * 0.40, 115, cw * 0.48, 350);
      ctx.strokeStyle = '#9c6b3b'; ctx.lineWidth = 14; ctx.strokeRect(cw * 0.40, 115, cw * 0.48, 350);
      ctx.fillStyle = '#ffe5b4'; ctx.font = 'bold 42px sans-serif'; ctx.fillText('☕  CORNER CAFÉ MENU', cw * 0.44, 195);
      ctx.fillStyle = '#f8fafc'; ctx.font = '28px sans-serif';
      ctx.fillText('Caramel Latte ............. $4.50', cw * 0.44, 270);
      ctx.fillText('Berry Croissant ........... $3.75', cw * 0.44, 330);
      ctx.fillText('Matcha Frappe ............. $5.00', cw * 0.44, 390);
    } else {
      drawPlasterRoomBase(ctx, cw, ch, { topCol: cfg.top, botCol: cfg.bot, night, seed: 1405 });
      if (setName === 'gym') {
        for (const wx of [160, 620, 1080, 1520]) drawRealWindow2D(ctx, wx, 70, 320, 180, { flowers: false, frameCol: '#475569' });
        ctx.fillStyle = '#1e3f6e'; ctx.fillRect(cw * 0.36, 300, cw * 0.28, 250);
        ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 10; ctx.strokeRect(cw * 0.36, 300, cw * 0.28, 250);
        ctx.fillStyle = '#f5c542'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('WESTBROOK', cw * 0.5, 410); ctx.fillText('ATHLETICS', cw * 0.5, 475);
      } else if (setName === 'auditorium') {
        for (let x = 0; x < cw; x += 72) {
          ctx.fillStyle = x % 144 === 0 ? 'rgba(168,42,74,0.45)' : 'rgba(42,10,22,0.35)';
          ctx.fillRect(x, 0, 72, ch);
        }
        ctx.fillStyle = '#e2b857'; ctx.fillRect(0, 0, cw, 52);
      } else if (setName === 'cafeteria') {
        drawRealWindow2D(ctx, 100, 110, 360, 340, { flowers: false, frameCol: '#ffffff' });
        drawRealWindow2D(ctx, cw - 460, 110, 360, 340, { flowers: false, frameCol: '#ffffff' });
        ctx.fillStyle = '#253040'; ctx.fillRect(cw * 0.30, 160, cw * 0.40, 230);
        ctx.fillStyle = '#fde68a'; ctx.font = 'bold 38px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('LUNCH MENU', cw * 0.5, 245);
        ctx.fillStyle = '#f8fafc'; ctx.font = '26px sans-serif';
        ctx.fillText('Pizza • Pasta • Juice • Salad', cw * 0.5, 315);
      } else if (setName === 'boRoom') {
        drawWindowWithCurtains(ctx, cw * 0.54, 120, 420, 360, { night, flowers: false, curtainCol: '#7b99bd' });
        drawFramedArt(ctx, 200, 150, 320, 250, 1);
      }
    }
  });
  backWall.position.set(0, cfg.h * 0.5, cfg.zc - cfg.d * 0.5);
  root.add(backWall);

  encloseRichRoom(root, { w: cfg.w, h: cfg.h, d: cfg.d, zCenter: cfg.zc, topCol: cfg.top, botCol: cfg.bot, ceilCol: cfg.ceil, night, art: setName !== 'auditorium' && setName !== 'garage' && setName !== 'basement' });

  const wTex = woodTex([148, 98, 60], 77);
  if (setName === 'cafe') {
    place(root, boxZ(5.8, 0.98, 0.90, '#ffffff', { map: wTex }), 1.5, 0.49, -12.6);
    place(root, boxZ(5.95, 0.08, 0.98, '#ffffff', { map: marbleTex() }), 1.5, 1.00, -12.6);
    place(root, boxZ(1.65, 0.56, 0.70, '#d8f0ff', { transparent: true, opacity: 0.48 }), 0.2, 1.32, -12.6);
    // Pastries inside glass case + espresso machine + potted plants + cups on tables!
    for (let p = 0; p < 4; p++) place(root, sphZ(0.08, ['#e09f5a', '#f472b6', '#d97742', '#fbbf24'][p]), -0.35 + p * 0.35, 1.15, -12.6);
    place(root, boxZ(0.58, 0.48, 0.44, '#cbd5e1', { metalness: 0.4 }), 2.5, 1.28, -12.6);
    place(root, buildPottedPlant3D(1.05, '#c97b54'), -5.8, 0, -12.8);
    place(root, buildPottedPlant3D(0.95, '#64748b'), 5.8, 0, -12.8);
    for (const [tx, tz] of [[-2.4, -5.2], [0.8, -5.2], [3.6, -5.6]]) {
      place(root, cylZ(0.56, 0.56, 0.06, '#ffffff', 20, { map: wTex }), tx, 0.74, tz);
      place(root, cylZ(0.04, 0.06, 0.72, '#3b4252', 10), tx, 0.36, tz);
      place(root, cylZ(0.05, 0.04, 0.10, '#f8fafc', 12), tx + 0.18, 0.82, tz); // coffee mug
    }
    root.add(buildChandelier3D(3.8, -5.6));
  } else if (setName === 'cafeteria') {
    place(root, boxZ(7.8, 0.96, 1.0, '#cbd5e1'), 0, 0.48, -13.8);
    place(root, buildVendingMachine3D(), 6.8, 0, -13.8);
    place(root, buildPottedPlant3D(1.0, '#64748b'), -6.8, 0, -13.5);
    for (const [tx, tz] of [[-3.6, -4.6], [2.4, -4.6], [-3.6, -7.8], [2.4, -7.8]]) {
      place(root, boxZ(2.6, 0.07, 0.96, '#ffffff', { map: wTex }), tx, 0.74, tz);
      for (const lx of [-1.1, 1.1]) for (const lz of [-0.36, 0.36]) place(root, cylZ(0.03, 0.03, 0.72, '#64748b', 8), tx + lx, 0.36, tz + lz);
      place(root, boxZ(2.4, 0.06, 0.32, '#94a3b8'), tx, 0.44, tz - 0.70);
      place(root, boxZ(2.4, 0.06, 0.32, '#94a3b8'), tx, 0.44, tz + 0.70);
      for (const lx of [-0.95, 0.95]) {
        place(root, cylZ(0.025, 0.025, 0.42, '#475569', 8), tx + lx, 0.21, tz - 0.70);
        place(root, cylZ(0.025, 0.025, 0.42, '#475569', 8), tx + lx, 0.21, tz + 0.70);
      }
    }
  } else if (setName === 'gym') {
    for (const rx of [-4.2, 4.2]) {
      for (const px of [-0.65, 0.65]) place(root, boxZ(0.10, 2.30, 0.10, '#334155'), rx + px, 1.15, -11.5);
      place(root, boxZ(1.4, 0.10, 0.10, '#e11d48'), rx, 2.28, -11.5);
      place(root, boxZ(1.2, 0.42, 0.36, '#475569'), rx, 0.21, -11.0);
    }
    place(root, boxZ(2.8, 0.80, 0.52, '#64748b'), 0, 0.40, -14.8);
  } else if (setName === 'auditorium') {
    place(root, boxZ(14.5, 0.92, 5.2, '#ffffff', { map: wTex }), 0, 0.46, -12.1);
    for (const sx of [-6.2, 6.2]) place(root, boxZ(0.92, 1.45, 0.70, '#272c38'), sx, 1.65, -10.8);
    for (let r = 0; r < 4; r++) {
      const sz = -(4.2 + r * 1.15);
      for (let c = -4; c <= 4; c++) if (c !== 0) place(root, boxZ(0.66, 0.70, 0.54, '#a62642'), c * 1.05, 0.35, sz);
    }
  } else if (setName === 'boRoom') {
    place(root, boxZ(2.1, 0.46, 1.38, '#ffffff', { map: fabricTex([72, 104, 152]) }), -3.2, 0.23, -9.2);
    place(root, boxZ(1.8, 0.07, 0.82, '#ffffff', { map: wTex }), -4.2, 0.74, -5.2);
    for (const lx of [-5.0, -3.4]) for (const lz of [-5.52, -4.88]) place(root, cylZ(0.03, 0.025, 0.72, '#6b472b', 8), lx, 0.36, lz);
    place(root, boxZ(0.72, 0.46, 0.06, '#38bdf8'), -4.3, 1.06, -5.45, 0.15);
    place(root, buildBookcase3D(1.4, 2.1, 0.42), 3.8, 0, -11.6);
    place(root, buildPottedPlant3D(0.90, '#64748b'), 5.2, 0, -11.4);
  } else if (setName === 'homeHallway') {
    place(root, boxZ(1.5, 0.02, 11.5, '#ffffff', { map: rugTex() }), 0, 0.01, -6.5);
    place(root, boxZ(0.50, 0.82, 1.5, '#ffffff', { map: wTex }), -2.18, 0.41, -7.2);
    place(root, cylZ(0.14, 0.22, 0.28, '#fff2c2', 14), -2.18, 1.00, -7.2);
    place(root, buildPottedPlant3D(0.95, '#c97b54'), 2.0, 0, -10.5);
  } else if (setName === 'basement') {
    for (const sx of [-4.2, 4.2]) {
      place(root, buildBookcase3D(1.8, 2.1, 0.56), sx, 0, -13.2);
      place(root, boxZ(1.2, 1.4, 0.55, '#64748b'), sx, 0.7, 1.2); // kệ đồ & tủ điện tường trước
    }
    place(root, boxZ(0.72, 0.95, 0.14, '#475569'), 0, 1.65, 1.85); // hộp cầu dao tường trước
    place(root, cylZ(0.06, 0.06, 14, '#788296', 10), -6.5, 4.2, -6.0); // ống nước trần
  } else if (setName === 'garage') {
    for (const [px, pz] of [[-4.8, -6.5], [4.8, -6.5], [-4.8, -11.2], [4.8, -11.2]]) {
      place(root, boxZ(0.72, 4.8, 0.72, '#8b93a2'), px, 2.4, pz);
      place(root, boxZ(0.76, 0.34, 0.76, '#f2c94c'), px, 1.15, pz);
    }
    place(root, buildCar3D({ bodyCol: '#a84242' }), -6.8, 0, -9.2, 0.1);
    place(root, buildCar3D({ bodyCol: '#426b96' }), 7.0, 0, -9.2, -0.1);
  }
  return root;
}
