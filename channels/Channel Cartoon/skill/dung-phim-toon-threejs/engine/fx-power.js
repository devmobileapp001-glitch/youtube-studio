// engine/fx-power.js — hiệu ứng sức mạnh Tập 2 v7 (11/12/2026), dựng theo concept Codex
// videos/earth-defender-p2-v7/concept/luong-luc-xuyen-nui.png và che-bien-che-troi.png.
//   • forceBeam(S, { from, to, rings })  — LUỒNG LỰC XUYÊN THẤU: lõi trắng + vỏ xanh + các VÒNG TRÒN toả ra lần lượt dọc luồng lực
//     (vòng hơi nước kiểu phá vỡ tốc độ âm thanh) + bụi thổi bật ra 2 bên. set(t, tHit, { hold }) — hold: đứng hình (phát lại chậm).
//   • skySplit(S, { y, z0, z1, width })  — CHẺ BẦU TRỜI: tầng mây dày bị lưỡi dao cắt thành đường thẳng, 2 nửa dạt ra, mép cắt cuộn
//     sương, nắng đổ thành cột sáng qua khe. set(t, tCut, { speed, tint }) — tint 0→1 đổi ánh sáng sang tím (phát hiện phi thuyền).
//   • bladeArc(S) — lưỡi sáng bán nguyệt theo cánh tay phất (dày ở giữa, nhọn 2 đầu). set(pos, rotY, sweepU, op)
// Mọi vật hiệu ứng gắn markFx → không viền mực (luật 16). Trời sáng: dùng khối màu đặc, không cộng sáng cho phần chính.
import { markFx, glowTex } from './fx.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const h1 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ─────────────────────────── LUỒNG LỰC XUYÊN THẤU + VÒNG TOẢ ───────────────────────────
export function forceBeam(S, { from = [0, 1.45, -0.6], to = [0, 14.2, -44], rings = 11, radius = 0.9, color = 0xbff8ff, dust = 40, dustCol = 0xd9b48a } = {}) {
  const { THREE } = S, g = new THREE.Group(); markFx(g); S.scene.add(g);
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), dir = B.clone().sub(A), L = dir.length(); dir.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m); return m; };
  // lõi trắng + vỏ xanh (ống, đỉnh ở gốc toạ độ, kéo dài theo +y rồi xoay theo hướng luồng)
  const core = mk(new THREE.CylinderGeometry(radius * 0.32, radius * 0.18, 1, 20, 1, true).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  const shell = mk(new THREE.CylinderGeometry(radius, radius * 0.55, 1, 28, 1, true).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  const glow = mk(new THREE.CylinderGeometry(radius * 2.1, radius * 1.2, 1, 28, 1, true).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  [core, shell, glow].forEach(m => { m.position.copy(A); m.quaternion.copy(q); });
  // nón hơi nước ở nắm đấm (vapor cone)
  const cone = mk(new THREE.ConeGeometry(radius * 2.4, radius * 3.2, 32, 1, true).rotateX(Math.PI).translate(0, radius * 1.6, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  cone.position.copy(A); cone.quaternion.copy(q);
  // các vòng tròn toả: vòng đặc màu trắng (đọc rõ trên trời sáng) + viền xanh mảnh
  const R = Array.from({ length: rings }, (_, i) => {
    const k = (i + 0.6) / (rings + 0.2), pos = A.clone().addScaledVector(dir, L * k * 0.97);
    const ring = mk(new THREE.TorusGeometry(1, 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    const rim = mk(new THREE.TorusGeometry(1, 0.025, 6, 64), new THREE.MeshBasicMaterial({ color: 0x6ff2ff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
    const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    [ring, rim].forEach(m => { m.position.copy(pos); m.quaternion.copy(qq); });
    return { ring, rim, k, base: radius * (1.4 + 0.9 * k) };
  });
  // bụi/đá bị thổi bật ra 2 bên luồng lực (khối đặc)
  const dGeo = new THREE.IcosahedronGeometry(0.35, 0), dMat = new THREE.MeshBasicMaterial({ color: dustCol, transparent: true, opacity: 0, depthWrite: false, fog: true });
  const D = Array.from({ length: dust }, (_, i) => {
    const m = mk(dGeo, dMat.clone()); const k = 0.15 + 0.85 * h1(i * 3.1), a = h1(i * 7.7) * Math.PI * 2;
    return { m, k, a, sp: 2 + 6 * h1(i * 1.3), s: 0.5 + 1.6 * h1(i * 9.2) };
  });
  const side = new THREE.Vector3(1, 0, 0).cross(dir).normalize(), up2 = dir.clone().cross(side).normalize();
  const api = {
    group: g, A, B, dir, L,
    // t: thời gian phim; tHit: lúc nắm đấm duỗi hết; hold: nếu là số → đứng hình ở thời điểm tHit + hold
    set(t, tHit, { hold = null, op = 1 } = {}) {
      const dt = hold != null ? hold : t - tHit;
      g.visible = dt >= 0 && dt < 3.2 && op > 0.01;
      if (!g.visible) return;
      const grow = sm(0, 0.22, dt), fade = 1 - sm(0.9, 2.4, dt);
      [core, shell, glow].forEach((m, i) => { m.scale.set(1 + (i ? 0.15 * Math.sin(t * 40 + i) : 0), L * grow, 1 + (i ? 0.15 * Math.sin(t * 40 + i) : 0)); });
      core.material.opacity = op * fade; shell.material.opacity = op * 0.75 * fade; glow.material.opacity = op * 0.35 * fade;
      cone.material.opacity = op * 0.55 * sm(0, 0.06, dt) * (1 - sm(0.15, 0.6, dt)); cone.scale.setScalar(0.6 + 1.6 * sm(0, 0.5, dt));
      R.forEach((r, i) => {
        const born = r.k * 0.22, u = clamp((dt - born) / 1.3);          // sinh ra khi mũi luồng lực đi qua, rồi toả rộng
        const s = r.base * (0.35 + 2.6 * (1 - Math.pow(1 - u, 2.2)));
        r.ring.scale.setScalar(s); r.rim.scale.setScalar(s * 1.04);
        const a = dt < born ? 0 : op * (1 - u) * (1 - u * 0.3);
        r.ring.material.opacity = a * 0.85; r.rim.material.opacity = a;
      });
      D.forEach((d, i) => {
        const born = d.k * 0.22, u = clamp((dt - born) / 2.2);
        const p = A.clone().addScaledVector(dir, L * d.k).addScaledVector(side, Math.cos(d.a) * (radius + d.sp * u * 4)).addScaledVector(up2, Math.sin(d.a) * (radius + d.sp * u * 3) - 2 * u * u);
        d.m.position.copy(p); d.m.scale.setScalar(d.s * (0.6 + u)); d.m.rotation.set(u * 6 + i, u * 4, 0);
        d.m.material.opacity = dt < born ? 0 : op * (1 - u) * 0.9;
      });
    },
  };
  return api;
}

// ─────────────────────────── CHẺ BẦU TRỜI (tầng mây + cột nắng) ───────────────────────────
// Tầng mây dày ở độ cao y, trải dọc trục z từ z0 (gần) → z1 (xa). Lưỡi cắt chạy từ gần ra xa; mây hai bên dạt ra ±x.
export function skySplit(S, { y = 34, z0 = 10, z1 = -230, width = 150, rows = 9, cols = 26 } = {}) {
  const { THREE, toon } = S, g = new THREE.Group(); S.scene.add(g);
  const lit = toon(0xfdf6ee), mid = toon(0xd8d6e6), dark = toon(0xa9a9c4);
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const puffs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, sgn = r < rows / 2 ? -1 : 1;
    const x = sgn * (3 + Math.abs(r - (rows - 1) / 2) * (width / rows) + h1(i) * 6);
    const z = z0 + (z1 - z0) * (c + h1(i * 2)) / cols;
    const s = 7 + 6 * h1(i * 3);
    const m = new THREE.Mesh(geo, [lit, mid, dark][(i % 5 === 0) ? 2 : (i % 3 === 0 ? 1 : 0)]);
    m.scale.set(s * 1.5, s * 0.55, s); m.position.set(x, y + h1(i * 5) * 5, z); m.userData.noCollide = true; m.castShadow = false;
    g.add(m); puffs.push({ m, x, z, sgn, near: Math.abs(r - (rows - 1) / 2) < 1.6 });
  }
  // cột nắng qua khe: tấm cộng sáng hình thang đứng, xoay theo trục y để luôn đối mặt máy
  const rayTex = S.canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,250,220,0.9)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
  const rays = Array.from({ length: 14 }, (_, i) => {
    const m = markFx(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ map: rayTex, color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
    const z = z0 - 8 + (z1 - z0) * (i + 0.5) / 14 * 0.8; m.position.set((h1(i) - 0.5) * 6, y, z); m.scale.set(6 + 5 * h1(i * 4), y + 4, 1); g.add(m); return { m, z };
  });
  // vệt cắt sáng chạy dọc tầng mây + sương cuộn ở mép cắt
  const slash = markFx(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xd8ffff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
  slash.position.set(0, y + 1, z0); g.add(slash);
  const mistTex = glowTex(S);
  const mist = Array.from({ length: 30 }, (_, i) => {
    const sp = markFx(new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })));
    const z = z0 + (z1 - z0) * (i + 0.5) / 30, sgn = i % 2 ? 1 : -1; sp.position.set(sgn * 4, y, z); sp.scale.set(14, 7, 1); g.add(sp); return { sp, z, sgn };
  });
  const purple = new THREE.Color(0xb07cff), warm = new THREE.Color(0xfff1c8);
  return {
    group: g,
    set(t, tCut, { speed = 70, tint = 0 } = {}) {
      const dt = t - tCut, front = z0 - Math.max(0, dt) * speed;         // mũi cắt đã đi tới z = front
      puffs.forEach(p => {
        const pass = dt > 0 ? clamp((p.z > front ? 1 : 0) * (front - p.z + 400) / 400) : 0;
        const age = dt > 0 && p.z > front ? (p.z - front) / speed : 0;      // đã bị cắt bao lâu (s)
        const open = sm(0, 1.6, age);
        p.m.position.x = p.x + p.sgn * open * (p.near ? 16 : 9);
        p.m.position.y += 0;
      });
      const gap = dt > 0;
      rays.forEach((r, i) => {
        const age = gap && r.z > front ? (r.z - front) / speed : -1;
        r.m.material.opacity = age < 0 ? 0 : sm(0.2, 1.4, age) * (0.55 + 0.2 * Math.sin(t * 1.3 + i));
        r.m.material.color.copy(warm).lerp(purple, tint);
        r.m.rotation.y = Math.atan2(S.camera.position.x - r.m.position.x, S.camera.position.z - r.m.position.z);
      });
      slash.visible = dt > 0 && dt < 3.2; slash.scale.set(1, Math.max(0.01, z0 - front), 1); slash.material.opacity = (1 - sm(1.2, 3.2, dt)) * 0.9;
      mist.forEach((m, i) => {
        const age = gap && m.z > front ? (m.z - front) / speed : -1;
        m.sp.material.opacity = age < 0 ? 0 : 0.75 * sm(0, 0.4, age) * (1 - sm(2.5, 6, age) * 0.6);
        m.sp.position.x = m.sgn * (4 + 10 * sm(0, 1.6, Math.max(0, age))); m.sp.position.y = y - 1 + Math.sin(t * 0.8 + i) * 0.8;
        m.sp.material.color.set(0xffffff).lerp(purple, tint * 0.6);
      });
    },
  };
}

// ─────────────────────────── LƯỠI SÁNG BÁN NGUYỆT (phất tay chém) ───────────────────────────
export function bladeArc(S, { r = 3.2, color = 0x7ff6ff } = {}) {
  const { THREE } = S;
  const shape = new THREE.Shape(), N = 48, arc = Math.PI * 150 / 180;
  for (let i = 0; i <= N; i++) { const a = -arc / 2 + arc * i / N, w = 0.42 * Math.sin(Math.PI * i / N); shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (r + w), Math.sin(a) * (r + w)); }
  for (let i = N; i >= 0; i--) { const a = -arc / 2 + arc * i / N; shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ShapeGeometry(shape, 48); geo.rotateX(-Math.PI / 2);
  const outer = markFx(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
  const inner = markFx(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide })));
  inner.scale.set(0.985, 1, 0.985);
  const g = new THREE.Group(); g.add(outer, inner); S.scene.add(g);
  return {
    group: g,
    // sweepU 0→1: lưỡi lộ dần theo tay (dùng drawRange theo tam giác), rotY: hướng giữa cung
    set(pos, rotY, sweepU, op = 1, scale = 1) {
      g.visible = op > 0.01; if (!g.visible) return;
      g.position.copy(pos); g.rotation.y = rotY; g.scale.setScalar(scale);
      const n = geo.index ? geo.index.count : geo.attributes.position.count;
      geo.setDrawRange(0, Math.ceil(n * clamp(sweepU)));
      outer.material.opacity = op * 0.8; inner.material.opacity = op * 0.9;
    },
  };
}
