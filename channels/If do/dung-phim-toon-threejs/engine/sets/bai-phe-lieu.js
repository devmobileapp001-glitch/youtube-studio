// engine/sets/bai-phe-lieu.js — BỐI CẢNH DÙNG CHUNG: bãi phế liệu ngoại ô Mỹ, nắng chiều.
// const R = await baiPheLieu(S, { backdrop: '<ảnh Codex bãi phế liệu>' })
// Vùng diễn trống bán kính ~4 m quanh gốc toạ độ (đất bụi nén). Đống xe gỉ chồng xếp phía sau (−z), 2 bên (±x),
// đống lốp, thùng phuy, pallet, hàng rào lưới, cần cẩu nam châm phía xa. R.crashPile = {x, z, top} chỗ để xe/đồ đổ vào.
import { backdrop } from '../world.js';
import { sedan } from '../props.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function baiPheLieu(S, { backdrop: bg = null, crash = [6.2, -3.2] } = {}) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  if (bg) await backdrop(S, bg, { horizon: 0.22, copies: 2, eyeY: 0, radius: 58, rot: Math.PI / 2, fadeTop: 0.15 });
  // ---- đất: bụi nén + vệt bánh xe + vết dầu; đĩa lớn nối chân phông ----
  const dirt = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#b99566'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${120 + rnd() * 60},${90 + rnd() * 40},${50 + rnd() * 30},${0.08 + rnd() * 0.14})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 20 + rnd() * 80, 10 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,30,25,${0.15 + rnd() * 0.2})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 10 + rnd() * 40, 6 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }   // vết dầu
    g.strokeStyle = 'rgba(80,60,40,.22)'; g.lineWidth = 14; for (let k = 0; k < 4; k++) { const y = 200 + k * 180 + rnd() * 40; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 60, w * 0.6, y - 50, w, y + 20); g.stroke(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(70,55,40,${rnd() * 0.4})`; g.fillRect(rnd() * w, rnd() * w, 3, 3); } }, [6, 6]);
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(57.5, 64), toon(0xffffff, { map: dirt })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; gnd.userData.ground = true; S.scene.add(gnd);
  S.hemi.color.set(0xffe7c8); S.hemi.groundColor.set(0xb08a60); S.hemi.intensity = 1.3;
  S.sun.color.set(0xffd9a0); S.sun.intensity = 2.6; S.sun.position.set(-14, 9, 8); S.sun.target.position.set(0, 0, -3);
  // ---- xe gỉ chồng xếp: đè lên nhau, hơi xoay, móp (scale y) ----
  const colors = [0x7a2a2a, 0x2f4f7a, 0x6a7a3a, 0x8a6a2a, 0x4a4a52, 0x2a5a5a, 0x9a4a2a];
  const carStack = (x, z, ry, n) => { const cars = []; let y = 0;
    for (let i = 0; i < n; i++) { const c = sedan(S, x + (rnd() - 0.5) * 0.4, z + (rnd() - 0.5) * 0.4, ry + (rnd() - 0.5) * 0.25, { color: colors[Math.floor(rnd() * colors.length)], rust: true });
      c.position.y = y; c.rotation.z = (rnd() - 0.5) * 0.06; c.scale.y = 0.7 - i * 0.05; y += 1.55 * c.scale.y; c.traverse(m => { if (m.isMesh) m.userData.label = 'đống xe gỉ'; }); cars.push(c); }
    return { cars, top: y }; };
  [[-6.5, -9, 0.1, 3], [-1.0, -10.5, -0.05, 4], [5.0, -9.5, 0.2, 3], [-10.5, -4, 1.4, 3], [11, -5.5, -1.3, 2], [-11, 3.5, 1.6, 2], [10.5, 3.5, -1.5, 3]].forEach(a => carStack(...a));
  // đống phế liệu đổ chéo (nơi xe bị lái lệch đâm vào): gò sắt vụn + 2 xe nằm nghiêng
  const pileM = [toon(0x6a5040), toon(0x8a6a4a), toon(0x5a5a62), toon(0x7a3a2a)];
  const pile = new THREE.Group();
  for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = rnd() * 2.0, h = Math.max(0.15, 1.6 - r * 0.7) * rnd();
    const kind = i % 4, m = kind === 0 ? mesh(rb(0.5 + rnd() * 0.9, 0.08, 0.4 + rnd() * 0.6, 0.02), pileM[i % 4], 0.008)
      : kind === 1 ? mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2 + rnd(), 8), pileM[(i + 1) % 4], 0.006)
      : kind === 2 ? mesh(rb(0.4 + rnd() * 0.4, 0.3 + rnd() * 0.3, 0.4 + rnd() * 0.4, 0.04), pileM[(i + 2) % 4], 0.01)
      : mesh(new THREE.TorusGeometry(0.32, 0.12, 8, 18), toon(0x1f2024), 0.01);
    m.position.set(Math.cos(a) * r, h, Math.sin(a) * r); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); pile.add(m); }
  const mound = mesh(new THREE.SphereGeometry(2.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x6a5440, { map: dirt }), 0.015); mound.scale.y = 0.45; pile.add(mound);
  add(pile, 'đống phế liệu', crash[0], 0, crash[1]);
  [[crash[0] + 1.2, crash[1] - 1.8, 0.4, 0.35], [crash[0] - 0.5, crash[1] - 2.6, -0.3, -0.3]].forEach(([x, z, ry, rz]) => { const c = sedan(S, x, z, ry, { color: colors[Math.floor(rnd() * 7)], rust: true }); c.rotation.z = rz; c.position.y = 0.35; c.scale.y = 0.8; c.traverse(m => { if (m.isMesh) m.userData.label = 'đống xe gỉ'; }); });
  // ---- lốp xe chồng, thùng phuy, pallet, ván gỗ ----
  const tire = (x, y, z, rx = Math.PI / 2) => { const t = mesh(new THREE.TorusGeometry(0.36, 0.15, 10, 24), toon(0x1f2024), 0.01); const r = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 16), toon(0x5a5a60), 0.006);
    r.rotation.x = Math.PI / 2; t.add(r); return add(t, 'lốp xe', x, y, z).rotation.set(rx, 0, rnd() * 0.3); };
  [[-5.2, -3.6], [4.6, 2.8], [-5.8, 2.6]].forEach(([x, z]) => { for (let i = 0; i < 4 + Math.floor(rnd() * 3); i++) tire(x + (rnd() - 0.5) * 0.12, 0.16 + i * 0.3, z + (rnd() - 0.5) * 0.12); });
  [[-4.2, -5.4], [3.4, -6.0], [-3.6, 4.6]].forEach(([x, z]) => tire(x, 0.15, z));
  const drum = (x, z, c) => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 20), toon(c), 0.012); b.position.y = 0.475; g.add(b);
    [0.2, 0.75].forEach(y => { const r = mesh(new THREE.TorusGeometry(0.325, 0.025, 6, 24), toon(new THREE.Color(c).multiplyScalar(0.7).getHex()), 0.004); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
    return add(g, 'thùng phuy', x, 0, z); };
  [[-4.6, -2.2, 0x2f6fb0], [-4.0, -2.6, 0xc8541c], [4.2, -1.2, 0x3a7a3a], [4.9, -0.6, 0x2f6fb0], [-3.2, -6.4, 0xc8541c]].forEach(a => drum(...a));
  const pallet = (x, z, ry, n) => { for (let i = 0; i < n; i++) { const p = new THREE.Group();
      for (let k = 0; k < 5; k++) { const s = mesh(rb(1.2, 0.03, 0.16, 0.01), toon(0xb08a5a), 0.005); s.position.set(0, 0.13, -0.48 + k * 0.24); p.add(s); }
      [-0.5, 0, 0.5].forEach(bx => { const b = mesh(rb(0.12, 0.1, 1.1, 0.01), toon(0x9a7448), 0.005); b.position.set(bx, 0.06, 0); p.add(b); });
      add(p, 'pallet', x, i * 0.14, z, ry + (rnd() - 0.5) * 0.1); } };
  pallet(-3.4, 2.9, 0.4, 3); pallet(3.6, 4.2, -0.3, 2);
  // ---- hàng rào lưới B40 + cột, phía sau đống xe ----
  const mesh2 = canvasTex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(200,205,210,.9)'; g.lineWidth = 3; for (let i = -w; i < w * 2; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); g.beginPath(); g.moveTo(i, w); g.lineTo(i + w, 0); g.stroke(); } }, [30, 2]);
  const fenceM = new THREE.MeshBasicMaterial({ map: mesh2, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const arc = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 2.6, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9), fenceM); arc.position.y = 1.3; arc.userData.noCollide = true; arc.userData.label = 'hàng rào'; S.scene.add(arc);
  for (let i = 0; i <= 18; i++) { const a = Math.PI * 0.55 + i / 18 * Math.PI * 0.9, p = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8), toon(0x8a9098), 0.006); add(p, 'cột rào', Math.sin(a) * 15, 1.4, Math.cos(a) * 15); }
  // ---- cần cẩu nam châm phía xa ----
  const crane = new THREE.Group(); const cy = toon(0xe0a020), dk = toon(0x2a2a30);
  const cab = mesh(rb(2.4, 1.8, 2.0, 0.1), cy); cab.position.y = 1.5; crane.add(cab);
  const trk = mesh(rb(3.0, 0.6, 2.4, 0.2), dk); trk.position.y = 0.3; crane.add(trk);
  const boom = mesh(rb(0.4, 0.4, 9.5, 0.06), cy); boom.position.set(0, 5.2, 3.6); boom.rotation.x = -0.75; crane.add(boom);
  const cable = mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.8, 6), dk, 0.004); cable.position.set(0, 6.2, 7.0); crane.add(cable);
  const mag = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.35, 24), dk); mag.position.set(0, 4.2, 7.0); crane.add(mag);
  add(crane, 'cần cẩu', -15, 0, -14, 0.5);
  // ---- đồ vụn nhỏ rải mặt đất (không cản) ----
  for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, r = 4.6 + rnd() * 6; const m = mesh(rb(0.15 + rnd() * 0.3, 0.03, 0.1 + rnd() * 0.25, 0.01), pileM[i % 4], 0.004);
    m.rotation.y = rnd() * 3; m.userData.noCollide = true; add(m, 'sắt vụn', Math.cos(a) * r, 0.015, Math.sin(a) * r); }
  return { crashPile: { x: crash[0], z: crash[1], top: 1.1 } };
}
