// relief25d.js — Bộ công cụ dựng bối cảnh Style 2: 2.5D Vẽ Tay Bán Tả Thực + Khối Nổi 3D (Bas-Relief)
// Kết hợp các tấm CanvasTexture vẽ tay chi tiết kiểu Makoto Shinkai (gạch, kính xuyên phòng, lá nhiều tầng, god-rays)
// với các khối kiến trúc & tiểu cảnh 3D thật (PCFShadowMap) nhô ra phía trước để có chiều sâu 3D thật mà vẫn render siêu nhanh.

import * as THREE from 'three';
import { makeMat } from '../core/stage3d.js';
import { roundedBoxGeo } from '../core/geo3d.js';

export function seededRng(seed = 101) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Tạo một tấm mặt phẳng 2D trong không gian 3D Three.js với CanvasTexture sắc nét.
 * Dùng `lit: true` (mặc định khi `receiveShadow: true`) để mặt phẳng nhận bóng đổ thật từ khối 3D phía trước.
 */
export function makePlane2D(w, h, cw, ch, drawFn, opts = {}) {
  const {
    transparent = true,
    blending = THREE.NormalBlending,
    depthWrite = true,
    receiveShadow = false,
    lit = receiveShadow,
    roughness = 0.92,
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (ctx) drawFn(ctx, cw, ch);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  const geo = new THREE.PlaneGeometry(w, h);
  const mat = lit
    ? new THREE.MeshStandardMaterial({
        map: tex,
        transparent,
        alphaTest: transparent ? 0.02 : 0,
        roughness,
        metalness: 0.02,
        side: THREE.DoubleSide,
        depthWrite,
      })
    : new THREE.MeshBasicMaterial({
        map: tex,
        transparent,
        blending,
        depthWrite,
        side: THREE.DoubleSide,
      });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = receiveShadow;

  return {
    mesh,
    tex,
    mat,
    geo,
    dispose() {
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

/**
 * Vẽ tán cây / bụi hoa bán tả thực 5 tầng sắc độ lá (bóng sâu → thân tối → thân giữa → nắng xiên → rim sáng + hoa).
 */
export function drawPaintedFoliage(ctx, cx, cy, rx, ry, seed = 11, opts = {}) {
  const {
    flowers = false,
    palette = ['#244732', '#356643', '#4f8551', '#7eb067', '#b5d685'],
    flowerCols = ['#ffd4dc', '#fff0b8', '#f5a8be'],
  } = opts;
  const rnd = seededRng(seed);

  // 1. Bóng râm đậm phần đáy
  ctx.fillStyle = palette[0];
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 0.65;
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.cos(a) * rx * d,
      cy + ry * 0.25 + Math.sin(a) * ry * d * 0.65,
      rx * (0.28 + rnd() * 0.16),
      ry * (0.28 + rnd() * 0.16),
      rnd(),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // 2. Các tầng lá chuyển sáng dần về hướng nắng (trái-trên)
  for (let layer = 1; layer < palette.length; layer++) {
    ctx.fillStyle = palette[layer];
    const count = layer === palette.length - 1 ? 10 : 14;
    const shiftX = -rx * 0.12 * (layer - 1);
    const shiftY = -ry * 0.14 * (layer - 1);
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const d = rnd() * (0.72 - layer * 0.08);
      ctx.beginPath();
      ctx.ellipse(
        cx + shiftX + Math.cos(a) * rx * d,
        cy + shiftY + Math.sin(a) * ry * d * 0.85,
        rx * (0.22 - layer * 0.02 + rnd() * 0.1),
        ry * (0.22 - layer * 0.02 + rnd() * 0.1),
        rnd() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // 3. Điểm hoa nhỏ tự nhiên
  if (flowers) {
    for (let i = 0; i < 14; i++) {
      const fx = cx + (rnd() - 0.52) * rx * 1.3;
      const fy = cy + (rnd() - 0.56) * ry * 1.1;
      ctx.fillStyle = flowerCols[i % flowerCols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 4 + rnd() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Vẽ mảng tường gạch bán tả thực: từng viên gạch biến thiên sắc độ + cạnh bắt sáng + nắng xiên hoàng hôn + AO mái & chân tường.
 */
export function drawBrickWall2D(ctx, x, y, w, h, opts = {}) {
  const {
    seed = 777,
    brickW = 54,
    brickH = 22,
    mortarCol = '#8a5248',
    baseRgb = [166, 88, 74],
    radius = [14, 14, 0, 0],
    eaveShadowH = 76,
    baseAoH = 58,
  } = opts;
  const rnd = seededRng(seed);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  ctx.fillStyle = mortarCol;
  ctx.fillRect(x, y, w, h);

  for (let row = 0; row * brickH < h; row++) {
    const by = y + row * brickH;
    const off = (row % 2) * (brickW * 0.5);
    for (let bx = x - brickW; bx < x + w + brickW; bx += brickW) {
      const v = (rnd() - 0.5) * 26;
      const r = Math.min(230, Math.max(80, Math.round(baseRgb[0] + v)));
      const g = Math.min(180, Math.max(50, Math.round(baseRgb[1] + v * 0.55)));
      const b = Math.min(170, Math.max(45, Math.round(baseRgb[2] + v * 0.45)));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(bx + off + 2, by + 2, brickW - 3, brickH - 3);
      ctx.fillStyle = 'rgba(255, 224, 196, 0.12)';
      ctx.fillRect(bx + off + 2, by + 2, brickW - 3, 2);
    }
  }

  // Nắng hoàng hôn tạt chéo
  const sunWash = ctx.createLinearGradient(x, y, x + w, y + h);
  sunWash.addColorStop(0, 'rgba(255, 214, 158, 0.24)');
  sunWash.addColorStop(0.55, 'rgba(255, 196, 145, 0.04)');
  sunWash.addColorStop(1, 'rgba(38, 24, 42, 0.34)');
  ctx.fillStyle = sunWash;
  ctx.fillRect(x, y, w, h);

  // Bóng AO dưới mái
  if (eaveShadowH > 0) {
    const eaveG = ctx.createLinearGradient(0, y, 0, y + eaveShadowH);
    eaveG.addColorStop(0, 'rgba(28, 16, 26, 0.48)');
    eaveG.addColorStop(1, 'rgba(28, 16, 26, 0)');
    ctx.fillStyle = eaveG;
    ctx.fillRect(x, y, w, eaveShadowH);
  }

  // Bóng AO chân tường
  if (baseAoH > 0) {
    const aoG = ctx.createLinearGradient(0, y + h - baseAoH, 0, y + h);
    aoG.addColorStop(0, 'rgba(28, 18, 26, 0)');
    aoG.addColorStop(1, 'rgba(28, 18, 26, 0.36)');
    ctx.fillStyle = aoG;
    ctx.fillRect(x, y + h - baseAoH, w, baseAoH);
  }

  ctx.restore();
}

/**
 * Vẽ cửa sổ bán tả thực: nhìn xuyên thấy nội thất + đèn ấm + rèm vải có nếp + vệt phản chiếu trời + bậu đá + bồn hoa tùy chọn.
 */
export function drawRealWindow2D(ctx, wx, wy, ww, wh, opts = {}) {
  const { flowers = false, frameCol = '#f2e8dc' } = opts;

  ctx.fillStyle = 'rgba(28, 16, 24, 0.34)';
  ctx.beginPath();
  ctx.roundRect(wx + 8, wy + 10, ww + 12, wh + 14, 10);
  ctx.fill();

  const lintelG = ctx.createLinearGradient(0, wy - 24, 0, wy - 6);
  lintelG.addColorStop(0, '#fff8ee');
  lintelG.addColorStop(1, '#cfc3b4');
  ctx.fillStyle = lintelG;
  ctx.beginPath();
  ctx.roundRect(wx - 16, wy - 24, ww + 32, 18, 6);
  ctx.fill();

  ctx.fillStyle = frameCol;
  ctx.beginPath();
  ctx.roundRect(wx - 10, wy - 10, ww + 20, wh + 20, 10);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 6);
  ctx.clip();

  const roomG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  roomG.addColorStop(0, '#3d4e66');
  roomG.addColorStop(0.5, '#597391');
  roomG.addColorStop(1, '#2f3d52');
  ctx.fillStyle = roomG;
  ctx.fillRect(wx, wy, ww, wh);

  ctx.fillStyle = 'rgba(38, 28, 36, 0.42)';
  ctx.fillRect(wx + 14, wy + wh * 0.56, ww - 28, wh * 0.44);

  const lampGlow = ctx.createRadialGradient(wx + ww * 0.5, wy + 22, 4, wx + ww * 0.5, wy + 22, 75);
  lampGlow.addColorStop(0, 'rgba(255, 224, 158, 0.45)');
  lampGlow.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(wx, wy, ww, wh);

  // Rèm vải 2 bên
  ctx.fillStyle = 'rgba(255, 240, 220, 0.58)';
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx + ww * 0.24, wy);
  ctx.quadraticCurveTo(wx + ww * 0.14, wy + wh * 0.5, wx + ww * 0.04, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(wx + ww, wy);
  ctx.lineTo(wx + ww * 0.76, wy);
  ctx.quadraticCurveTo(wx + ww * 0.86, wy + wh * 0.5, wx + ww * 0.96, wy + wh);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.fill();

  // Phản chiếu trời chéo
  const skyRefl = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
  skyRefl.addColorStop(0, 'rgba(255, 226, 184, 0.34)');
  skyRefl.addColorStop(0.5, 'rgba(182, 214, 242, 0.16)');
  skyRefl.addColorStop(1, 'rgba(255, 190, 140, 0.26)');
  ctx.fillStyle = skyRefl;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath();
  ctx.moveTo(wx + 16, wy);
  ctx.lineTo(wx + 48, wy);
  ctx.lineTo(wx + 8, wy + wh);
  ctx.lineTo(wx - 12, wy + wh);
  ctx.fill();

  ctx.fillStyle = '#efe6da';
  ctx.fillRect(wx + ww * 0.5 - 4, wy, 8, wh);
  ctx.fillRect(wx, wy + wh * 0.46, ww, 8);
  ctx.restore();

  // Bậu đá + bóng đổ
  ctx.fillStyle = 'rgba(26, 14, 20, 0.30)';
  ctx.fillRect(wx - 14, wy + wh + 20, ww + 28, 12);
  const sillG = ctx.createLinearGradient(0, wy + wh + 6, 0, wy + wh + 22);
  sillG.addColorStop(0, '#fff8ee');
  sillG.addColorStop(1, '#c9bdb0');
  ctx.fillStyle = sillG;
  ctx.beginPath();
  ctx.roundRect(wx - 18, wy + wh + 6, ww + 36, 16, 6);
  ctx.fill();

  if (flowers) {
    ctx.fillStyle = '#7a4e34';
    ctx.beginPath();
    ctx.roundRect(wx + 6, wy + wh - 14, ww - 12, 24, 6);
    ctx.fill();
    drawPaintedFoliage(ctx, wx + ww * 0.5, wy + wh - 24, ww * 0.42, 18, wx + wy, { flowers: true });
  }
}

/**
 * Vẽ cửa kính đôi bán tả thực: nhìn xuyên hành lang đèn ấm + tấm đồng bảo vệ chân cửa + tay nắm đồng.
 */
export function drawGlassDoors2D(ctx, dX, dY, dW, dH, opts = {}) {
  const { frameCol = '#4d3224' } = opts;
  ctx.fillStyle = frameCol;
  ctx.beginPath();
  ctx.roundRect(dX, dY, dW, dH, [14, 14, 0, 0]);
  ctx.fill();

  for (const side of [0, 1]) {
    const lx = dX + 16 + side * (dW * 0.5 - 12);
    const lw = dW * 0.5 - 20;
    const ly = dY + 16;
    const lh = dH - 24;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(lx, ly, lw, lh, 6);
    ctx.clip();

    const hallG = ctx.createLinearGradient(lx, ly, lx, ly + lh);
    hallG.addColorStop(0, '#516e8a');
    hallG.addColorStop(0.55, '#8db0cf');
    hallG.addColorStop(0.82, '#dfb593');
    hallG.addColorStop(1, '#6b5a58');
    ctx.fillStyle = hallG;
    ctx.fillRect(lx, ly, lw, lh);

    const inGlow = ctx.createRadialGradient(lx + lw * 0.5, ly + 42, 6, lx + lw * 0.5, ly + 42, 85);
    inGlow.addColorStop(0, 'rgba(255, 232, 178, 0.55)');
    inGlow.addColorStop(1, 'rgba(255, 210, 150, 0)');
    ctx.fillStyle = inGlow;
    ctx.fillRect(lx, ly, lw, lh);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(lx + 20, ly);
    ctx.lineTo(lx + 72, ly);
    ctx.lineTo(lx + 10, ly + lh);
    ctx.lineTo(lx - 20, ly + lh);
    ctx.fill();

    const kpG = ctx.createLinearGradient(lx, ly + lh - 42, lx + lw, ly + lh);
    kpG.addColorStop(0, '#d4b072');
    kpG.addColorStop(1, '#9a7846');
    ctx.fillStyle = kpG;
    ctx.fillRect(lx, ly + lh - 40, lw, 40);
    ctx.restore();

    const hx = side === 0 ? lx + lw - 24 : lx + 12;
    const hy = ly + lh * 0.38;
    ctx.fillStyle = 'rgba(28,16,20,0.34)';
    ctx.beginPath();
    ctx.roundRect(hx + 3, hy + 4, 11, 52, 5);
    ctx.fill();
    const hG = ctx.createLinearGradient(hx, 0, hx + 11, 0);
    hG.addColorStop(0, '#fff0a8');
    hG.addColorStop(0.5, '#e0b048');
    hG.addColorStop(1, '#9a7122');
    ctx.fillStyle = hG;
    ctx.beginPath();
    ctx.roundRect(hx, hy, 11, 52, 5);
    ctx.fill();
  }
}

/**
 * Vẽ mặt sân đá lát bán tả thực (viên đá biến thiên sắc độ + bóng đổ tòa nhà + vệt nắng ấm + lá rụng có bóng).
 */
export function drawFlagstoneFloor2D(ctx, cw, ch, opts = {}) {
  const { seed = 999, tileSize = 64, leafCount = 48 } = opts;
  const rnd = seededRng(seed);

  ctx.fillStyle = '#7a8494';
  ctx.fillRect(0, 0, cw, ch);

  for (let y = 0; y < ch; y += tileSize) {
    for (let x = 0; x < cw; x += tileSize) {
      const v = (rnd() - 0.5) * 18;
      ctx.fillStyle = `rgb(${Math.round(158 + v)},${Math.round(166 + v)},${Math.round(178 + v)})`;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, tileSize - 4, tileSize - 4, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 248, 236, 0.14)';
      ctx.fillRect(x + 3, y + 3, tileSize - 6, 3);
    }
  }

  const bShadow = ctx.createLinearGradient(0, 0, 0, ch * 0.45);
  bShadow.addColorStop(0, 'rgba(38, 34, 52, 0.34)');
  bShadow.addColorStop(1, 'rgba(38, 34, 52, 0)');
  ctx.fillStyle = bShadow;
  ctx.fillRect(0, 0, cw, ch * 0.45);

  const sunPool = ctx.createRadialGradient(cw * 0.36, ch * 0.52, 40, cw * 0.36, ch * 0.52, cw * 0.5);
  sunPool.addColorStop(0, 'rgba(255, 224, 162, 0.34)');
  sunPool.addColorStop(1, 'rgba(255, 200, 140, 0)');
  ctx.fillStyle = sunPool;
  ctx.fillRect(0, 0, cw, ch);

  const lCols = ['#d97834', '#e8a84a', '#c2553a'];
  for (let i = 0; i < leafCount; i++) {
    const lx = rnd() * cw;
    const ly = rnd() * ch;
    const rot = rnd() * Math.PI;
    ctx.fillStyle = 'rgba(24, 18, 28, 0.25)';
    ctx.beginPath();
    ctx.ellipse(lx + 3, ly + 3, 9, 5, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lCols[i % 3];
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9, 5, rot, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Dựng cụm sảnh nổi khối 3D (Bas-Relief): bậc tam cấp bo cạnh + 2 trụ cột tròn có chân đế & đầu cột + mái đua 3D đổ bóng thật.
 */
export function buildReliefPortico3D(opts = {}) {
  const {
    x = 0,
    z = -5.95,
    steps = 3,
    colOffset = 3.35,
    colHeight = 4.56,
    canopyW = 8.2,
    canopyD = 1.45,
    stoneCol = '#efe6d8',
  } = opts;

  const group = new THREE.Group();
  const stoneMat = makeMat(stoneCol, { roughness: 0.58 });

  // Bậc tam cấp 3D bo cạnh
  for (let s = 0; s < steps; s++) {
    const step = new THREE.Mesh(roundedBoxGeo(5.8 + s * 0.72, 0.16, 0.70, 0.06, 0.03), stoneMat);
    step.position.set(x, 0.08 + (steps - 1 - s) * 0.14, z + s * 0.56);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // 2 Trụ cột tròn 3D + chân đế + đầu cột ăn khớp mái đua
  const canopyY = colHeight + 0.49;
  for (const cx of [-colOffset, colOffset]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, colHeight, 20), stoneMat);
    col.position.set(x + cx, 0.24 + colHeight * 0.5, z);
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);

    const base = new THREE.Mesh(roundedBoxGeo(0.74, 0.28, 0.74, 0.06, 0.03), stoneMat);
    base.position.set(x + cx, 0.16, z);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const cap = new THREE.Mesh(roundedBoxGeo(0.76, 0.24, 0.76, 0.06, 0.03), stoneMat);
    cap.position.set(x + cx, canopyY - 0.25, z);
    cap.castShadow = true;
    cap.receiveShadow = true;
    group.add(cap);
  }

  // Mái đua sảnh 3D đổ bóng xuống cửa kính & cột
  const canopy = new THREE.Mesh(roundedBoxGeo(canopyW, 0.28, canopyD, 0.08, 0.04), stoneMat);
  canopy.position.set(x, canopyY, z + 0.10);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  group.add(canopy);

  return group;
}

/**
 * Tấm tia nắng xiên (God-Rays) cộng sáng AdditiveBlending tạo không khí điện ảnh.
 */
export function buildGodRaysPlane2D(opts = {}) {
  const { w = 26, h = 14, x = -2, y = 5.2, z = 4.2, alpha = 0.28 } = opts;
  const plane = makePlane2D(
    w,
    h,
    1024,
    512,
    (ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      const rays = [
        [70, 0, 210, 0, 560, ch, 330, ch],
        [290, 0, 395, 0, 750, ch, 585, ch],
        [500, 0, 595, 0, 960, ch, 800, ch],
      ];
      for (const r of rays) {
        const rg = ctx.createLinearGradient(r[0], 0, r[4], ch);
        rg.addColorStop(0, `rgba(255, 226, 166, ${alpha})`);
        rg.addColorStop(0.65, `rgba(255, 206, 142, ${(alpha * 0.36).toFixed(2)})`);
        rg.addColorStop(1, 'rgba(255, 196, 130, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(r[0], r[1]);
        ctx.lineTo(r[2], r[3]);
        ctx.lineTo(r[4], r[5]);
        ctx.lineTo(r[6], r[7]);
        ctx.closePath();
        ctx.fill();
      }
    },
    { blending: THREE.AdditiveBlending, depthWrite: false }
  );
  plane.mesh.position.set(x, y, z);
  return plane;
}

/**
 * Tấm tán lá tiền cảnh làm mờ DOF đóng khung 2 góc trên tạo chiều sâu ống kính điện ảnh.
 */
export function buildForegroundBokehPlane2D(opts = {}) {
  const { w = 24, h = 13, x = 0, y = 4.6, z = 6.6, blurPx = 6, seed = 501 } = opts;
  const plane = makePlane2D(
    w,
    h,
    1024,
    512,
    (ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.filter = `blur(${blurPx}px)`;
      drawPaintedFoliage(ctx, 45, 55, 130, 85, seed);
      drawPaintedFoliage(ctx, cw - 45, 60, 140, 90, seed + 1);
      ctx.filter = 'none';
    },
    { depthWrite: false }
  );
  plane.mesh.position.set(x, y, z);
  return plane;
}
