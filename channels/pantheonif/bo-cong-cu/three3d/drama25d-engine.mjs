// bo-cong-cu/three3d/drama25d-engine.mjs
// Cầu nối chính thức chạy mọi kịch bản drama2d (story.mjs + cameras + dialogue-timed.json)
// trực tiếp trên nền tảng LOẠI 2 (dung-phim-25d-threejs):
//   - 17 bối cảnh 2.5D Vẽ Tay Bán Tả Thực + Khối Nổi 3D (drama-sets-25d.js)
//   - Nhân vật 2.5D Nổi Khối HD 2× Supersampled (actor25d.js, 4 lớp Z-extrude, PCFShadowMap)
//   - Đạo cụ 3D thật (bình nước 20L, tạ đòn 315 LBS, giàn đèn 4.000 lbs, xe đạp, mô-tô, điện thoại bàn, bóng ma, mưa 3D)
//   - Split-screen chia đôi màn hình + HUD & phụ đề sắc nét trên hudCanvas.

import * as THREE from 'three';
import { makeMat } from './core/stage3d.js';
import { roundedBoxGeo } from './core/geo3d.js';
import { createActor25D, updateActor25D, resolveObstacles3D } from './chars/actor25d.js';
import { buildDramaSet25D, SET_OBSTACLES } from './env/drama-sets-25d.js';
import { updateCloseUpFocus } from './env/relief25d.js';
import * as CHAR from '../nhan-vat-2d/char2d.js';
import { STUDENTS, OKAFOR, PRINCIPAL, PARENTS } from '../drama2d/actors.mjs';
const { doubleRim } = CHAR;

const W = 1920, H = 1080;
const LEADS = new Set(['bo', 'cleo']);

function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }
function ease(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

const MOVE_PRESETS = {
  dollyIn:    { ddist: -0.70, dy: -0.04 },
  dollyOut:   { ddist:  0.80, dy:  0.06 },
  dramaticIn: { ddist: -1.05, dy: -0.06, dlens: 0.08 },
  panL:       { dh: -0.68, lookDx: -0.22 },
  panR:       { dh:  0.68, lookDx:  0.22 },
  orbitL:     { orbit: -0.18 },
  orbitR:     { orbit:  0.18 },
  craneDown:  { dy: -0.50, dty: -0.08, ddist: -0.25 },
  craneUp:    { dy:  0.52, dty:  0.08, ddist:  0.25 },
  track:      { track: 1, handheld: 0.35 },
  handheld:   { ddist: -0.18, handheld: 0.65 },
  approach:   { ddist: -8.2, dy: -1.80, dty: -0.70, orbit: 0.42 },
  static:     { static: true },
};

function camDef(cameras, name) {
  const d = cameras[name] ?? cameras.wide ?? [0, 1.85, 6.0, 1.22, 1.0];
  if (Array.isArray(d)) {
    const [h, y, dist, ty, lens, at, push] = d;
    return { h, y, dist, ty, lens, at, push };
  }
  return d;
}

function targetFor(def, name, state) {
  const cast = state.cast || [];
  const at = def.at ?? name;
  if (Array.isArray(at)) return at;
  if (typeof at === 'string') {
    if (at.includes('+')) {
      const who = at.split('+').map(n => cast.find(a => a.name === n)).filter(Boolean);
      if (who.length) return [who.reduce((s, a) => s + a.x, 0) / who.length, who.reduce((s, a) => s + a.z, 0) / who.length];
    }
    const one = cast.find(a => a.name === at);
    if (one) return [one.x, one.z];
  }
  const leads = cast.filter(a => LEADS.has(a.name));
  const list = leads.length ? leads : cast.filter(a => !String(a.name || '').startsWith('x'));
  if (!list.length) return [0, 6];
  return [list.reduce((s, a) => s + a.x, 0) / list.length, list.reduce((s, a) => s + a.z, 0) / list.length];
}

function resolveMove(def, cutIndex) {
  if (def.move === false || def.move === 'static') return null;
  if (typeof def.move === 'string') return MOVE_PRESETS[def.move] ?? null;
  if (def.move && typeof def.move === 'object') return def.move;
  if (def.rel || def.ots) return { ddist: -0.20, orbit: (cutIndex % 2 ? 0.05 : -0.05), handheld: 0.35 };
  const sign = cutIndex % 2 ? 1 : -1;
  return { dh: sign * 0.30, ddist: -0.24, dy: -0.03 };
}

function computeCamera3D(def, name, anchor, liveScene, t, at, end, cutIndex) {
  const mv = resolveMove(def, cutIndex);
  const u = mv ? ease(clamp((t - at) / Math.max(0.4, end - at))) : 0;
  const src = (mv?.track && liveScene) ? liveScene : anchor;
  const cast = src.cast || [];
  const find = n => cast.find(a => a.name === n);
  let eye, target, lens = def.lens ?? 1.05;

  if (def.ots) {
    const A = find(def.ots[0]), B = find(def.ots[1]);
    if (A && B) {
      const dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L, side = def.side ?? 1;
      const back = Math.max(0.55, (def.back ?? 1.0) + (mv?.ddist ?? 0) * u * 0.55);
      const hOff = (def.h ?? 0.5) + (mv?.dh ?? 0) * u * 0.45;
      eye = [A.x - fx * back + fz * side * hOff, (def.y ?? 1.55) + (A.floor ?? 0) + (mv?.dy ?? 0) * u, A.z - fz * back - fx * side * hOff];
      const ty = (def.ty ?? 1.3) - (B.seat !== undefined ? 0.30 : 0) + (B.floor ?? 0) + (mv?.dty ?? 0) * u;
      target = [B.x + (mv?.lookDx ?? 0) * u, ty, B.z + (mv?.lookDz ?? 0) * u];
      lens = (def.lens ?? 1.05) + (mv?.dlens ?? 0) * u;
    }
  }
  if (!eye && def.rel) {
    const A = find(typeof def.at === 'string' ? def.at : name) ?? cast[0];
    if (A) {
      let [fx, fz] = (A.seat !== undefined && A.seatDir) ? A.seatDir : (A.dir ?? [0, -1]);
      const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L;
      const rx = -fz, rz = fx;
      const dist = Math.max(1.35, (def.dist ?? 2.25) + (mv?.ddist ?? 0) * u);
      const side = (def.h ?? 0.45) + (mv?.dh ?? 0) * u;
      const ty = (def.ty ?? 1.35) - (A.seat !== undefined ? 0.30 : 0) + (A.floor ?? 0) + (mv?.dty ?? 0) * u;
      eye = [A.x + fx * dist + rx * side, (def.y ?? 1.48) - (A.seat !== undefined ? 0.22 : 0) + (A.floor ?? 0) + (mv?.dy ?? 0) * u, A.z + fz * dist + rz * side];
      target = [A.x + (def.lookX ?? 0) + (mv?.lookDx ?? 0) * u, ty, A.z + (mv?.lookDz ?? 0) * u];
      lens = (def.lens ?? 1.08) + (mv?.dlens ?? 0) * u;
    }
  }
  if (!eye) {
    const [x, z] = targetFor(def, name, src);
    const focus = cast.find(a => a.name === (typeof def.at === 'string' ? def.at : name));
    const seated = focus?.seat !== undefined;
    const ty = (def.ty ?? 1.22) - (seated && def.face !== false && (def.ty ?? 1.22) > 0.9 ? 0.30 : 0) + (focus?.floor ?? 0) + (mv?.dty ?? 0) * u;
    const d0 = def.dist ?? 5.5;
    const dist = Math.abs(d0) < 0.1 ? d0 : (d0 > 0 ? Math.max(1.3, d0 + (mv?.ddist ?? 0) * u) : Math.min(-1.3, d0 - (mv?.ddist ?? 0) * u));
    const hOff = (def.h ?? 0) + (mv?.dh ?? 0) * u;
    eye = [x + hOff, (def.y ?? 1.75) + (focus?.floor ?? 0) * (def.ride ?? 0) + (mv?.dy ?? 0) * u, z - dist];
    target = [x + (mv?.lookDx ?? 0) * u, ty, z + (mv?.lookDz ?? 0) * u];
    lens = (def.lens ?? 1.0) + (mv?.dlens ?? 0) * u;
  }
  if (mv?.orbit) {
    // Luật Style 2: giữ góc xoay trong ±24° để parallax 6 tầng Z đẹp mà không lộ mép 2D
    const ang = clamp(mv.orbit, -0.42, 0.42) * (u - 0.5);
    const ox = eye[0] - target[0], oz = eye[2] - target[2];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    eye[0] = target[0] + ox * ca - oz * sa;
    eye[2] = target[2] + ox * sa + oz * ca;
  }
  if (mv?.handheld) {
    const amp = 0.025 * mv.handheld;
    eye[0] += Math.sin(t * 1.15 + cutIndex) * amp;
    eye[1] += Math.cos(t * 1.55 + cutIndex * 1.7) * amp * 0.75;
  }
  // Giữ máy quay trong hành lang không cắt vào tường tủ
  if (anchor.set === 'hallway' || anchor.set === 'homeHallway') {
    const lim = anchor.set === 'homeHallway' ? 1.55 : 1.72;
    eye[0] = clamp(eye[0], -lim, lim);
  }
  const safe = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
  return {
    eye: [safe(eye[0], 0), Math.max(0.55, safe(eye[1], 1.75)), -safe(eye[2], 0)],
    target: [safe(target[0], 0), safe(target[1], 1.25), -safe(target[2], 5)],
    fov: clamp((2 * Math.atan(0.56 / Math.max(0.65, safe(lens, 1.0))) * 180) / Math.PI, 32, 68),
  };
}

// ─── ÁNH XẠ NHÂN VẬT DRAMA2D → CHAR2D PERSON ────────────────────────────────
function personForActor(a, idx) {
  const n = String(a.name || '');
  if (n === 'bo') return CHAR.BO;
  if (n === 'cleo') {
    const base = CHAR.CLEO_BERRY || CHAR.CLEO_BEANIE || CHAR.CLEO;
    if (a.outfit === 'sister') return { ...base, torso: '#262934', torsoDark: '#161820', sleeve: '#262934', collar: '#e11d48' };
    return base;
  }
  if (n === 'tanner') {
    const base = CHAR.TANNER || CHAR.BO;
    if (a.outfit === 'apron') return { ...base, torso: '#f472b6', torsoDark: '#db2777', sleeve: '#f8fafc', collar: '#fbcfe8' };
    return base;
  }
  if (n === 'max') return CHAR.MAX || CHAR.BO;
  if (n === 'okafor') return { ...CHAR.BO, ...OKAFOR };
  if (n === 'principal' || n === 'judge') return { ...CHAR.BO, ...PRINCIPAL };
  if (n === 'mom') return { ...(CHAR.CLEO_BEANIE || CHAR.CLEO), hat: null, hair: 'bun', hairCol: '#4a2e22', torso: '#8b2635', torsoDark: '#611824', sleeve: '#8b2635' };
  if (n === 'dad') return { ...CHAR.BO, ...PARENTS[0] };
  // Nếu actor mang sẵn preset từ drama2d/actors.mjs (ví dụ extras() hoặc registerCast), dùng luôn!
  if (a.style && typeof a.style === 'object') return { ...CHAR.BO, ...a.style };
  // Quần chúng & học sinh phụ: xoay vòng tuần tự qua 14 học sinh ĐA DẠNG trong STUDENTS (0% trùng lặp trong cùng 1 cảnh!)
  const picked = STUDENTS[idx % STUDENTS.length];
  return { ...CHAR.BO, ...picked };
}

// ─── ĐẠO CỤ 3D ĐỘNG CHO CÁC CẢNH ĐẶC TRƯNG ─────────────────────────────────
function buildDynamicProps() {
  const g = new THREE.Group();

  // 1) Bình nước 20L xanh trong (Video 4)
  const jug = new THREE.Group();
  const jugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.44, 18), makeMat('#7dd3fc', { transparent: true, opacity: 0.78, roughness: 0.15 }));
  jugBody.position.y = 0.22; jugBody.castShadow = true; jug.add(jugBody);
  const jugWater = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.30, 16), makeMat('#0284c7', { transparent: true, opacity: 0.85 }));
  jugWater.position.y = 0.16; jug.add(jugWater);
  const jugCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 12), makeMat('#1d4ed8'));
  jugCap.position.y = 0.48; jug.add(jugCap);
  jug.visible = false; g.add(jug);

  // 2) Tạ đòn 315 LBS (Video 4)
  const barbell = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.35, 12), makeMat('#cbd5e1', { metalness: 0.8, roughness: 0.2 }));
  bar.rotation.z = Math.PI * 0.5; bar.castShadow = true; barbell.add(bar);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - k * 0.02, 0.24 - k * 0.02, 0.05, 18), makeMat(k % 2 ? '#1e293b' : '#0f172a'));
      plate.rotation.z = Math.PI * 0.5;
      plate.position.x = side * (0.78 + k * 0.07);
      plate.castShadow = true; barbell.add(plate);
    }
  }
  barbell.visible = false; g.add(barbell);

  // 3) Giàn đèn thép 4.000 lbs (Video 4)
  const rig = new THREE.Group();
  const truss = new THREE.Mesh(roundedBoxGeo(7.6, 0.42, 0.65, 0.04), makeMat('#334155', { metalness: 0.7, roughness: 0.35 }));
  truss.castShadow = true; rig.add(truss);
  for (let sx = -3.0; sx <= 3.0; sx += 1.2) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 12), makeMat('#fef08a', { emissive: '#fde047', emissiveIntensity: 1.5 }));
    lamp.position.set(sx, -0.26, 0); rig.add(lamp);
  }
  rig.visible = false; g.add(rig);

  // 4) Xe đạp 3D (Video 3)
  const bike = new THREE.Group();
  const wheelGeo = new THREE.TorusGeometry(0.34, 0.04, 10, 22);
  const wheelMat = makeMat('#18181b', { roughness: 0.7 });
  const wB = new THREE.Mesh(wheelGeo, wheelMat); wB.position.set(-0.56, 0.34, 0); bike.add(wB);
  const wF = new THREE.Mesh(wheelGeo, wheelMat); wF.position.set(0.56, 0.34, 0); bike.add(wF);
  const frame = new THREE.Mesh(roundedBoxGeo(0.95, 0.08, 0.08, 0.02), makeMat('#ef4444', { metalness: 0.4 }));
  frame.position.set(0, 0.68, 0); bike.add(frame);
  const seat = new THREE.Mesh(roundedBoxGeo(0.28, 0.08, 0.16, 0.03), makeMat('#18181b'));
  seat.position.set(-0.22, 0.90, 0); bike.add(seat);
  const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 10), makeMat('#94a3b8'));
  hbar.rotation.x = Math.PI * 0.5; hbar.position.set(0.42, 0.98, 0); bike.add(hbar);
  bike.visible = false; g.add(bike);

  // 5) Mô-tô 3D (Video 2)
  const moto = new THREE.Group();
  const mwGeo = new THREE.TorusGeometry(0.36, 0.08, 12, 24);
  const mwB = new THREE.Mesh(mwGeo, wheelMat); mwB.position.set(-0.72, 0.36, 0); moto.add(mwB);
  const mwF = new THREE.Mesh(mwGeo, wheelMat); mwF.position.set(0.72, 0.36, 0); moto.add(mwF);
  const mBody = new THREE.Mesh(roundedBoxGeo(1.45, 0.42, 0.36, 0.08), makeMat('#be123c', { metalness: 0.5, roughness: 0.25 }));
  mBody.position.set(0, 0.68, 0); mBody.castShadow = true; moto.add(mBody);
  const mLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeMat('#fef9c3', { emissive: '#fde047', emissiveIntensity: 1.8 }));
  mLight.position.set(0.76, 0.84, 0); moto.add(mLight);
  moto.visible = false; g.add(moto);

  // 6) Điện thoại bàn (Video 3)
  const phone = new THREE.Group();
  const pBase = new THREE.Mesh(roundedBoxGeo(0.28, 0.12, 0.22, 0.03), makeMat('#1e293b'));
  pBase.position.y = 0.06; phone.add(pBase);
  phone.visible = false; g.add(phone);

  // 7) Bóng ma phát sáng (Video 3)
  const ghost = new THREE.Group();
  const gBody = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 18), makeMat('#e0f2fe', { transparent: true, opacity: 0.72, emissive: '#93c5fd', emissiveIntensity: 0.8 }));
  gBody.position.y = 0.75; ghost.add(gBody);
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), makeMat('#f0f9ff', { transparent: true, opacity: 0.82, emissive: '#bae6fd', emissiveIntensity: 0.9 }));
  gHead.position.y = 1.35; ghost.add(gHead);
  ghost.visible = false; g.add(ghost);

  // 8) Aura lực điền cho Cleo (Video 4)
  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.045, 10, 28),
    makeMat('#ffd166', { emissive: '#fb7185', emissiveIntensity: 1.8, transparent: true, opacity: 0.82 })
  );
  aura.rotation.x = Math.PI * 0.5;
  aura.visible = false; g.add(aura);

  // 9) Mưa 3D (Video 3)
  const rainCount = 260;
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 18;
    const ry = Math.random() * 9;
    const rz = -Math.random() * 14;
    rainPos[i * 6] = rx; rainPos[i * 6 + 1] = ry; rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.08; rainPos[i * 6 + 4] = ry - 0.55; rainPos[i * 6 + 5] = rz;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc8e4ff, transparent: true, opacity: 0.55 }));
  rainLines.visible = false; g.add(rainLines);

  return { group: g, jug, barbell, rig, bike, moto, phone, ghost, aura, rainLines, rainPos, rainCount };
}

// ─── VẼ HUD & PHỤ ĐỀ SẮC NÉT TRÊN HUD CANVAS ────────────────────────────────
function drawPanel(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function drawLabel(ctx, text, x, y, size, opts = {}) {
  ctx.font = `${opts.weight || 700} ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.color || '#ffffff';
  ctx.fillText(text, x, y);
}
function drawSubtitles(ctx, line) {
  if (!line || !line.text) return;
  const text = String(line.text).trim();
  if (!text) return;
  ctx.save();
  ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const maxW = 1360;
  const words = text.split(/\s+/);
  const rows = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { rows.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) rows.push(cur);
  const lh = 40;
  const bh = rows.length * lh + 26;
  const bw = Math.min(maxW + 64, Math.max(...rows.map(r => ctx.measureText(r).width)) + 64);
  const bx = (W - bw) * 0.5;
  const by = H - bh - 34;
  drawPanel(ctx, bx, by, bw, bh, 18, 'rgba(14, 18, 28, 0.84)');
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  rows.forEach((r, i) => ctx.fillText(r, W * 0.5, by + 13 + (i + 0.5) * lh));
  ctx.restore();
}

function drawCommonHud(ctx, scene, t) {
  // Title card
  if (scene.title && scene.title.alpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(scene.title.alpha);
    drawPanel(ctx, W * 0.5 - 560, 74, 1120, 134, 22, 'rgba(12, 16, 28, 0.86)');
    ctx.strokeStyle = 'rgba(255, 214, 118, 0.82)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 560, 74, 1120, 134, 22); ctx.stroke();
    drawLabel(ctx, scene.title.text, W * 0.5, 126, 36, { color: '#ffffff', weight: 900 });
    if (scene.title.sub) drawLabel(ctx, scene.title.sub, W * 0.5, 174, 20, { color: '#ffd166', weight: 800 });
    ctx.restore();
  }
  // Video 2: TANNER'S RAGE / RESPECT
  if (scene.rage !== undefined || scene.respect !== undefined) {
    const isResp = scene.respect !== undefined;
    const v = isResp ? scene.respect : scene.rage;
    const w = 430, h = 78, x = W - 32 - w, y = 26;
    drawPanel(ctx, x, y, w, h, 18, isResp ? 'rgba(14,42,30,0.92)' : 'rgba(46,14,22,0.92)');
    ctx.strokeStyle = isResp ? '#7dffb0' : '#ff6b7a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    drawLabel(ctx, isResp ? 'RESPECT' : "TANNER'S RAGE", x + 22, y + 24, 17, { align: 'left', color: isResp ? '#9ef5c8' : '#ffb3b3', weight: 800 });
    drawLabel(ctx, `${Math.round(v)}%`, x + w - 22, y + 24, 30, { align: 'right', color: isResp ? '#7dffb0' : '#ffd166', weight: 900 });
    drawPanel(ctx, x + 22, y + 48, w - 44, 14, 7, 'rgba(255,255,255,0.14)');
    drawPanel(ctx, x + 22, y + 48, Math.max(8, (w - 44) * clamp(v / 100)), 14, 7, isResp ? '#2ecc71' : '#ff4d5a');
  }
  // Video 3: FEAR LEVEL / PARENTS' SUSPICION
  if (scene.fear !== undefined || scene.suspicion !== undefined) {
    const isSusp = scene.suspicion !== undefined;
    const v = isSusp ? scene.suspicion : scene.fear;
    const w = 440, h = 78, x = W - 32 - w, y = 26;
    drawPanel(ctx, x, y, w, h, 18, isSusp ? 'rgba(54,26,14,0.92)' : 'rgba(24,20,52,0.92)');
    ctx.strokeStyle = isSusp ? '#ffaa5a' : '#a58cff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    drawLabel(ctx, isSusp ? "PARENTS' SUSPICION" : 'FEAR LEVEL', x + 22, y + 24, 17, { align: 'left', color: isSusp ? '#ffd4a3' : '#d2c4ff', weight: 800 });
    drawLabel(ctx, `${Math.round(v)}%`, x + w - 22, y + 24, 30, { align: 'right', color: v >= 75 ? '#ff5a6a' : '#ffd166', weight: 900 });
    drawPanel(ctx, x + 22, y + 48, w - 44, 14, 7, 'rgba(255,255,255,0.14)');
    drawPanel(ctx, x + 22, y + 48, Math.max(8, (w - 44) * clamp(v / 100)), 14, 7, isSusp ? '#ff9f43' : '#8a6bff');
  }
  // Video 4: WEIGHT / STRENGTH METER
  if (scene.weight !== undefined && scene.weight > 0) {
    const w = 430, h = 78, x = W - 32 - w, y = 26;
    drawPanel(ctx, x, y, w, h, 18, 'rgba(24, 18, 42, 0.92)');
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    drawLabel(ctx, 'CLEO LIFT LOAD', x + 22, y + 24, 17, { align: 'left', color: '#ffd4e2', weight: 800 });
    drawLabel(ctx, `${Math.round(scene.weight).toLocaleString()} LBS`, x + w - 22, y + 24, 28, { align: 'right', color: '#ffd166', weight: 900 });
    drawPanel(ctx, x + 22, y + 48, w - 44, 14, 7, 'rgba(255,255,255,0.14)');
    drawPanel(ctx, x + 22, y + 48, Math.max(10, (w - 44) * clamp(scene.weight / 4000)), 14, 7, '#ff6b81');
  }
  // Split screen labels + center divider
  if (scene.splitLabels) {
    const [L, R] = scene.splitLabels;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H); ctx.stroke();
    drawPanel(ctx, 36, 28, 250, 48, 12, 'rgba(14,18,32,0.86)');
    drawLabel(ctx, L, 161, 52, 20, { color: '#ffd4e2', weight: 800 });
    drawPanel(ctx, W - 286, 28, 250, 48, 12, 'rgba(14,18,32,0.86)');
    drawLabel(ctx, R, W - 161, 52, 20, { color: '#ffe8a8', weight: 800 });
  }
  // Rewind badge (Video 2)
  if (scene.rewind > 0.02) {
    const a = clamp(scene.rewind);
    ctx.save(); ctx.globalAlpha = a;
    drawPanel(ctx, W * 0.5 - 270, 118, 540, 74, 16, 'rgba(12, 16, 30, 0.88)');
    drawLabel(ctx, '◀◀  REWIND  •  3 DAYS EARLIER', W * 0.5, 155, 30, { color: '#ffd166', weight: 900 });
    ctx.restore();
  }
  // REC voice memo badge (Video 2)
  if (scene.recBadge > 0.02) {
    ctx.save(); ctx.globalAlpha = clamp(scene.recBadge);
    const sent = scene.recSent;
    drawPanel(ctx, 54, 54, 310, 82, 18, 'rgba(14, 18, 28, 0.90)');
    ctx.strokeStyle = sent ? '#7dffb0' : '#ff4d5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(54, 54, 310, 82, 18); ctx.stroke();
    drawLabel(ctx, sent ? '● SENT TO CLEO ✓' : '● REC  •  VOICE MEMO', 209, 95, 22, { color: sent ? '#7dffb0' : '#ffffff', weight: 900 });
    ctx.restore();
  }
  // Punch BAM!! flash (Video 4)
  if (scene.punchWave && scene.punchWave[3] > 0 && scene.punchWave[3] < 0.85) {
    const u = scene.punchWave[3];
    ctx.save(); ctx.globalAlpha = 1 - u;
    drawLabel(ctx, 'BAM!!', W * 0.5, H * 0.34 - u * 45, 92, { color: '#ffd166', weight: 900 });
    ctx.restore();
  }
  // End cards
  if (scene.endStay > 0.02 || scene.endDate > 0.02 || scene.endChoice > 0.02) {
    const a = clamp(scene.endStay || scene.endDate || scene.endChoice);
    const leftTxt = scene.endDate ? 'DATE' : 'STAY';
    ctx.save(); ctx.globalAlpha = a;
    drawPanel(ctx, 0, 0, W, H, 0, '#100d1a');
    drawLabel(ctx, leftTxt, W * 0.35, H * 0.44, 120, { color: '#7dffb0', weight: 900 });
    drawLabel(ctx, 'or', W * 0.50, H * 0.445, 52, { color: '#f2f5ed' });
    drawLabel(ctx, 'RUN?', W * 0.65, H * 0.44, 120, { color: '#ff6b81', weight: 900 });
    drawLabel(ctx, 'COMMENT BELOW', W * 0.50, H * 0.60, 34, { color: '#f3f5ee', weight: 700 });
    ctx.restore();
  }
  // Fade out
  if (scene.fade > 0.01) {
    ctx.fillStyle = `rgba(0,0,0,${clamp(scene.fade)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ─── HÀM CHÍNH TẠO PHIM 2.5D BAS-RELIEF TỪ STORY.MJS ───────────────────────
export async function createDramaFilm25D({ glCanvas, hudCanvas, dialogue = [], shots, cameras, fps = 30 }) {
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 160);

  // Ánh sáng vẽ tay 2.5D sáng sủa, dịu nhẹ (không đổ bóng đen 3D gắt)
  const hemi = new THREE.HemisphereLight(0xffffff, 0xe8dfd5, 1.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff6e8, 0.55);
  sun.position.set(-8, 12, 10);
  scene.add(sun);
  const indoorWarm = new THREE.PointLight(0xffe6c2, 0, 26, 1.2);
  indoorWarm.position.set(0, 3.4, -5.5);
  scene.add(indoorWarm);

  // Cache 17 bối cảnh theo (setName + night)
  const setCache = new Map();
  let activeSetKey = null;
  function showSet(setName, night) {
    const key = `${setName || 'house'}_${night ? 'N' : 'D'}`;
    if (key === activeSetKey) return;
    if (activeSetKey && setCache.has(activeSetKey)) setCache.get(activeSetKey).visible = false;
    if (!setCache.has(key)) {
      const grp = buildDramaSet25D(setName || 'house', { night: !!night });
      scene.add(grp);
      setCache.set(key, grp);
    }
    setCache.get(key).visible = true;
    activeSetKey = key;
  }

  // Pool diễn viên 2.5D HD 2× Supersampled
  const actorPool = new Map();
  function getActor(a, idx) {
    const key = `${a.name || idx}_${a.outfit || 'std'}`;
    if (!actorPool.has(key)) {
      const person = personForActor(a, idx);
      const worldHeight = (a.size ?? 1.0) * (a.name === 'bo' || a.name === 'cleo' ? 1.82 : 1.88);
      const act = createActor25D(CHAR.person, person, { doubleRimFn: doubleRim, worldHeight, reflection: true, reflectionOpacity: 0.10 });
      scene.add(act.group);
      actorPool.set(key, act);
    }
    return actorPool.get(key);
  }

  const dyn = buildDynamicProps();
  scene.add(dyn.group);
  const hudCtx = hudCanvas.getContext('2d');

  function syncSceneObjects(sc, t, camObj, activeSpeaker) {
    const isNight = !!sc.night;
    const isIndoor = !['houseExterior', 'backyard', 'street', 'field', 'court', 'rooftop'].includes(sc.set);
    const flash = sc.lightning ?? 0;
    hemi.intensity = (isNight ? (isIndoor ? 0.85 : 0.62) : 0.98) + flash * 1.2;
    hemi.color.setHex(isNight ? (isIndoor ? 0xffe4c4 : 0x9bb8e8) : 0xfff5e2);
    sun.intensity = (isNight ? (isIndoor ? 1.05 : 0.88) : 1.55) + flash * 2.2;
    sun.color.setHex(isNight ? (isIndoor ? 0xffdfa8 : 0xb8d4ff) : 0xffe8c2);
    indoorWarm.intensity = isIndoor ? (isNight ? 2.4 : 0.8) : 0;
    scene.background = new THREE.Color(isNight ? (flash > 0.3 ? 0x64748b : 0x0b1124) : 0x89bce6);

    showSet(sc.set, isNight);

    // Ẩn toàn bộ diễn viên trước, rồi bật đúng cast của khung hiện tại
    for (const act of actorPool.values()) act.group.visible = false;
    const cast = sc.cast || [];
    const speakerActor = activeSpeaker ? cast.find(c => String(c.name).toLowerCase() === activeSpeaker) : null;
    let buffActor = null;
    cast.forEach((a, idx) => {
      const act = getActor(a, idx);
      act.group.visible = true;
      const dir = Array.isArray(a.dir) ? a.dir : [0, -1];
      const dx = Number.isFinite(dir[0]) ? dir[0] : 0;
      const dz = Number.isFinite(dir[1]) ? dir[1] : -1;
      const facingYaw = Math.atan2(dx, -dz);
      const ax0 = Number.isFinite(a.x) ? a.x : 0;
      const az0 = Number.isFinite(a.z) ? a.z : 5;
      // Đẩy tự động khỏi bàn ăn/sofa/quầy (bỏ qua nếu đang ngồi trên ghế/bàn học hoặc cưỡi xe)
      const obs = (a.seat === undefined && !sc.bike && !sc.bicycle && !sc.moto) ? (SET_OBSTACLES[sc.set] || []) : [];
      const resolved = obs.length ? resolveObstacles3D(ax0, -az0, obs, 0.36) : { x: ax0, z: -az0 };
      const ax = resolved.x;
      const az3d = resolved.z;
      // Chống che ống kính: nếu có nhân vật đứng sát camera < 0.95m thì ẩn để không bao giờ che kín khung hình
      const distToCam = Math.hypot(ax - camObj.position.x, az3d - camObj.position.z);
      if (distToCam < 0.95) { act.group.visible = false; return; }
      const nameLow = String(a.name || '').toLowerCase();
      const isTalking = !!(activeSpeaker && nameLow === activeSpeaker);

      // Nhận đúng action từ move() (a.action = 'walk'|'run') hoặc thoại (isTalking -> 'talk') hoặc cử chỉ tay (a.arm)
      // Luật Video Mẫu 7/7: nhân vật chính không đứng đơ quá 2.5s (xen kẽ nhịp thở/nhún nhẹ/diễn tay khi lắng nghe)
      let action = 'idle';
      if (a.action === 'run' || a.run) action = 'run';
      else if (a.action === 'walk' || a.moving) action = 'walk';
      else if (a.arm === 'wave') action = 'wave';
      else if (a.arm === 'point' || a.arm === 'scold') action = 'point';
      else if (isTalking) action = 'talk';
      else if (!nameLow.startsWith('x') && activeSpeaker === 'vo' && Math.sin(t * 1.15 + idx * 1.7) > 0.35) {
        // Khi VO đang dẫn chuyện, nhân vật chính diễn cử chỉ nhẹ tự nhiên thay vì đứng im
        action = 'talk';
      }

      const groundY = Number.isFinite(a.floor) ? Math.max(0, a.floor) : 0;

      // Mục tiêu ánh mắt 3D: người nghe nhìn về phía người đang nói; người nói nhìn về phía đối phương gần nhất
      let lookAt = null;
      if (speakerActor && speakerActor !== a && Number.isFinite(speakerActor.x) && Number.isFinite(speakerActor.z)) {
        lookAt = [speakerActor.x, (speakerActor.floor ?? 0) + 1.48, -speakerActor.z];
      } else if (isTalking) {
        const partner = cast.find(c => c !== a && !String(c.name || '').startsWith('x'));
        if (partner && Number.isFinite(partner.x) && Number.isFinite(partner.z)) {
          lookAt = [partner.x, (partner.floor ?? 0) + 1.48, -partner.z];
        }
      }

      // CHỈ ghi đè tay khi kịch bản chỉ định cử chỉ đặc biệt — KHÔNG ghi đè cứng armNear/armFar để autoKin diễn tự nhiên!
      const talkAmp = isTalking ? (0.35 + 0.65 * Math.abs(Math.sin(t * 14 + idx))) : 0;
      const pose = {
        expr: a.expr || (isTalking ? 'happy' : 'calm'),
        talk: talkAmp,
        mouthOpen: isTalking ? (0.28 + 0.44 * Math.abs(Math.sin(t * 12 + idx))) : 0,
      };
      if (a.arm === 'liftOne' || a.arm === 'hand') {
        const liftBob = Math.sin(t * 4.2) * 0.05;
        pose.armNear = [-1.32 + liftBob, -2.55 + liftBob];
        pose.armR = [-1.32 + liftBob, -2.55 + liftBob];
      } else if (a.arm === 'phone') {
        pose.armNear = [-0.68, -2.18];
        pose.armR = [-0.68, -2.18];
      } else if (a.arm === 'shove') {
        const push = Math.sin(t * 10) * 0.14;
        pose.armNear = [-0.78 + push, -0.32 + push];
        pose.armR = [-0.78 + push, -0.32 + push];
      } else if (a.arm === 'cower' || a.arm === 'cross') {
        pose.armNear = [-0.35, -1.95];
        pose.armFar = [-0.35, -1.95];
      }

      // Hiệu ứng rung người khi tức giận / run sợ (shiver)
      const shiv = (a.shiver ?? 0) > 0 ? Math.sin(t * 48) * 0.035 * a.shiver : 0;

      updateActor25D(act, camObj, {
        x: ax + shiv,
        y: groundY,
        z: az3d,
        facingYaw: Number.isFinite(facingYaw) ? facingYaw : 0,
        action,
        t,
        seed: idx * 13 + 7,
        lookAt,
        pose,
      });
      if (a.buff) buffActor = a;
    });

    // Đồng bộ đạo cụ 3D động
    if (sc.waterJug) {
      dyn.jug.visible = true;
      dyn.jug.position.set(sc.waterJug[0], sc.waterJug[1], -sc.waterJug[2]);
    } else dyn.jug.visible = false;

    if (sc.barbell) {
      dyn.barbell.visible = true;
      dyn.barbell.position.set(sc.barbell[0], sc.barbell[1], -sc.barbell[2]);
    } else dyn.barbell.visible = false;

    if (sc.rigY !== undefined) {
      dyn.rig.visible = true;
      dyn.rig.position.set(0, sc.rigY + 1.05, -11.4);
    } else dyn.rig.visible = false;

    const bikePos = sc.bike || sc.bicycle;
    if (bikePos) {
      dyn.bike.visible = true;
      dyn.bike.position.set(bikePos[0], 0, -bikePos[1]);
    } else dyn.bike.visible = false;

    if (sc.moto) {
      dyn.moto.visible = true;
      dyn.moto.position.set(sc.moto[0], 0, -sc.moto[1]);
    } else dyn.moto.visible = false;

    if (sc.landline) {
      dyn.phone.visible = true;
      dyn.phone.position.set(sc.landline[0], sc.landline[1], -sc.landline[2]);
    } else dyn.phone.visible = false;

    if (sc.ghost) {
      dyn.ghost.visible = true;
      dyn.ghost.position.set(sc.ghost[0], (sc.ghost[1] ?? 0) + Math.sin(t * 3.2) * 0.12, -sc.ghost[2]);
    } else dyn.ghost.visible = false;

    if (buffActor) {
      dyn.aura.visible = true;
      dyn.aura.position.set(buffActor.x, (buffActor.floor ?? 0) + 0.12, -buffActor.z);
      const scA = 1 + 0.12 * Math.sin(t * 10);
      dyn.aura.scale.set(scA, scA, 1);
    } else dyn.aura.visible = false;

    if (sc.rain > 0) {
      dyn.rainLines.visible = true;
      const pos = dyn.rainPos;
      for (let i = 0; i < dyn.rainCount; i++) {
        let ry = ((pos[i * 6 + 1] - t * 14) % 9 + 9) % 9;
        pos[i * 6 + 1] = ry;
        pos[i * 6 + 4] = ry - 0.55;
      }
      dyn.rainLines.geometry.attributes.position.needsUpdate = true;
    } else dyn.rainLines.visible = false;
  }

  function renderFrame(frameIndex) {
    const t = frameIndex / fps;
    const sequence = shots.find(({ from, to }) => t >= from && t < to) ?? shots[shots.length - 1];
    let cut = sequence.cuts[0];
    for (let i = 0; i < sequence.cuts.length; i++) {
      if (sequence.cuts[i][0] <= t) cut = sequence.cuts[i];
    }
    const cutIndex = sequence.cuts.indexOf(cut);
    const [at, camName, extra = {}] = cut;
    const end = sequence.cuts[cutIndex + 1]?.[0] ?? sequence.to;
    const anchor = sequence.scene(Math.min(end - 0.001, at + Math.min(0.6, (end - at) * 0.4)));
    const sc = sequence.scene(t);
    const activeLine = dialogue.find(d => {
      const s = d.at ?? d.start ?? 0;
      const e = d.end ?? (s + 3);
      return t >= s && t <= e;
    });
    const rawSpeaker = activeLine?.by ?? activeLine?.speaker;
    const activeSpeaker = rawSpeaker ? String(rawSpeaker).toLowerCase() : null;

    if (sc.split && sc.split.left && sc.split.right) {
      renderer.setScissorTest(true);
      // Left half
      const defL = camDef(cameras, sc.split.left.cam);
      const cL = computeCamera3D(defL, sc.split.left.cam, sc.split.left.scene, sc.split.left.scene, t, at, end, cutIndex);
      camera.aspect = (W * 0.5) / H;
      camera.fov = cL.fov;
      camera.position.set(...cL.eye);
      camera.lookAt(...cL.target);
      camera.updateProjectionMatrix();
      syncSceneObjects(sc.split.left.scene, t, camera, activeSpeaker);
      renderer.setViewport(0, 0, W * 0.5, H);
      renderer.setScissor(0, 0, W * 0.5, H);
      renderer.render(scene, camera);

      // Right half
      const defR = camDef(cameras, sc.split.right.cam);
      const cR = computeCamera3D(defR, sc.split.right.cam, sc.split.right.scene, sc.split.right.scene, t, at, end, cutIndex);
      camera.aspect = (W * 0.5) / H;
      camera.fov = cR.fov;
      camera.position.set(...cR.eye);
      camera.lookAt(...cR.target);
      camera.updateProjectionMatrix();
      syncSceneObjects(sc.split.right.scene, t, camera, activeSpeaker);
      renderer.setViewport(W * 0.5, 0, W * 0.5, H);
      renderer.setScissor(W * 0.5, 0, W * 0.5, H);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
    } else {
      const def = { ...camDef(cameras, camName), ...extra };
      const c = computeCamera3D(def, camName, anchor, sc, t, at, end, cutIndex);
      camera.aspect = W / H;
      camera.fov = c.fov;
      camera.position.set(...c.eye);
      camera.lookAt(...c.target);
      camera.updateProjectionMatrix();
      syncSceneObjects(sc, t, camera, activeSpeaker);
      const activeSetObj = activeSetKey ? setCache.get(activeSetKey) : null;
      if (activeSetObj?.userData?.hazePlane) {
        updateCloseUpFocus(camera, c.target, { hazePlane: activeSetObj.userData.hazePlane });
      }
      renderer.setViewport(0, 0, W, H);
      renderer.render(scene, camera);
    }

    hudCtx.clearRect(0, 0, W, H);
    // Vignette 4 góc mềm chuẩn Video Mẫu 7/7
    const vig = hudCtx.createRadialGradient(W * 0.5, H * 0.5, H * 0.42, W * 0.5, H * 0.5, W * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12,14,24,0.22)');
    hudCtx.fillStyle = vig;
    hudCtx.fillRect(0, 0, W, H);
    drawCommonHud(hudCtx, sc, t);
    drawSubtitles(hudCtx, activeLine);
  }

  return { renderFrame };
}
