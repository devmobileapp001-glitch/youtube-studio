// core/geo3d.js — Hình khối bo tròn mềm (KHÔNG góc vuông thô) & Texture PBR thủ tục cho Three.js
import * as THREE from 'three';
import { makeCanvasTex, makeMat } from './stage3d.js';

/**
 * Tạo khối hộp 3D bo tròn mượt mọi cạnh (ExtrudeGeometry + bevel) — thay thế hoàn toàn BoxGeometry góc vuông sắc!
 */
function roundedBoxGeo(w, h, d, radius = 0.08, bevel = 0.04, curveSegs = 6) {
  const r = Math.min(radius, w * 0.45, h * 0.45);
  const bv = Math.min(bevel, d * 0.4, r * 0.8);
  const innerD = Math.max(0.01, d - bv * 2);
  const hw = w * 0.5;
  const hh = h * 0.5;

  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: innerD,
    bevelEnabled: bv > 0.002,
    bevelThickness: bv,
    bevelSize: bv,
    bevelSegments: 3,
    curveSegments: curveSegs,
  });
  geo.center();
  return geo;
}

/**
 * Mái dốc chữ A 3D bo cạnh mềm có chiều dày và đua mái thực tế.
 */
function pitchedRoofGeo(spanW, peakH, depth, bevel = 0.05) {
  const hw = spanW * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(0, peakH);
  s.lineTo(hw, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.1, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -(depth - bevel * 2) * 0.5);
  return geo;
}

const _texCache = new Map();

function cachedTex(key, w, h, repeatX, repeatY, drawFn) {
  if (_texCache.has(key)) return _texCache.get(key);
  const { tex } = makeCanvasTex(w, h, drawFn);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Texture tường gạch nung êm dịu chuẩn Video Mẫu (mạch vữa thấp tương phản, KHÔNG gây rối mắt nền sau nhân vật).
 */
function makeBrickMat(baseHex = '#9e4c3f', repeatX = 4, repeatY = 2) {
  const tex = cachedTex(`brick_soft_${baseHex}_${repeatX}_${repeatY}`, 512, 512, repeatX, repeatY, (ctx, w, h) => {
    const base = new THREE.Color(baseHex);
    const mortar = base.clone().offsetHSL(0, -0.14, 0.12);
    ctx.fillStyle = `#${mortar.getHexString()}`;
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 4;
    const bh = h / rows;
    const bw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * bw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const lum = ((r * 7 + c * 13) % 5 - 2) * 0.014;
        const col = base.clone().offsetHSL(0, -0.05, lum);
        ctx.fillStyle = `#${col.getHexString()}`;
        ctx.beginPath();
        ctx.roundRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6, 8);
        ctx.fill();
      }
    }
  });
  return makeMat('#ffffff', { map: tex, roughness: 0.88 });
}

/**
 * Texture ngói mái nhà vảy cá/xếp lớp 3D.
 */
function makeShingleMat(baseHex = '#5d4037', repeatX = 4, repeatY = 3) {
  const tex = cachedTex(`shingle_${baseHex}_${repeatX}_${repeatY}`, 512, 512, repeatX, repeatY, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 6;
    const rh = h / rows;
    const cw = w / cols;
    const base = new THREE.Color(baseHex);
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const lum = ((r * 5 + c * 11) % 5 - 2) * 0.022;
        const col = base.clone().offsetHSL(0, 0, lum);
        ctx.fillStyle = `#${col.getHexString()}`;
        ctx.beginPath();
        ctx.roundRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 5, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(c * cw + off + 3, (r + 1) * rh - 5, cw - 6, 4);
      }
    }
  });
  return makeMat('#ffffff', { map: tex, roughness: 0.74 });
}

/**
 * Texture sân gạch lát pastel mềm (ron mảnh ít nhiễu giúp nhân vật 2.5D bật rõ).
 */
function makePlazaMat(baseHex = '#9aa6b4', repeatX = 6, repeatY = 4) {
  const tex = cachedTex(`plaza_soft_${baseHex}_${repeatX}_${repeatY}`, 512, 512, repeatX, repeatY, (ctx, w, h) => {
    const base = new THREE.Color(baseHex);
    const grout = base.clone().offsetHSL(0, 0, -0.06);
    ctx.fillStyle = `#${grout.getHexString()}`;
    ctx.fillRect(0, 0, w, h);
    const n = 4;
    const s = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const lum = ((r * 3 + c * 7) % 5 - 2) * 0.008;
        const col = base.clone().offsetHSL(0, 0, lum);
        ctx.fillStyle = `#${col.getHexString()}`;
        ctx.beginPath();
        ctx.roundRect(c * s + 3, r * s + 3, s - 6, s - 6, 12);
        ctx.fill();
      }
    }
  });
  return makeMat('#ffffff', { map: tex, roughness: 0.90 });
}

/**
 * Texture thảm cỏ tự nhiên có chấm lá sáng/tối dịu mắt.
 */
function makeGrassMat(baseHex = '#629454', repeatX = 12, repeatY = 12) {
  const tex = cachedTex(`grass_${baseHex}_${repeatX}_${repeatY}`, 512, 512, repeatX, repeatY, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 97) % w;
      const y = (i * 173) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 185, 95, 0.28)' : 'rgba(42, 78, 38, 0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + (i % 9), 4 + (i % 5), (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return makeMat('#ffffff', { map: tex, roughness: 0.94 });
}

/**
 * Texture gỗ ván ấm cho ghế công viên, cửa gỗ, hàng rào.
 */
function makeWoodMat(baseHex = '#8a5d3e', repeatX = 2, repeatY = 2) {
  const tex = cachedTex(`wood_${baseHex}_${repeatX}_${repeatY}`, 256, 256, repeatX, repeatY, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(45, 24, 12, 0.22)';
    ctx.lineWidth = 3;
    for (let y = 12; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y);
      ctx.stroke();
    }
  });
  return makeMat('#ffffff', { map: tex, roughness: 0.72 });
}

export {
  roundedBoxGeo,
  pitchedRoofGeo,
  makeBrickMat,
  makeShingleMat,
  makePlazaMat,
  makeGrassMat,
  makeWoodMat,
};
