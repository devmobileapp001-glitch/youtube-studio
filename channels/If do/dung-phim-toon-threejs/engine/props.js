// engine/props.js — đồ vật & xe cộ CHI TIẾT, tỷ lệ thật (luật 15 SKILL.md, chốt 09/12/2026).
// Mỗi hàm: (S, x, z, rot = 0, opt = {}) → THREE.Group đã thêm vào cảnh, có userData.label cho kiểm duyệt.
// Đơn vị mét; người cao ≈ 2,4 (toon, đầu to) ⇒ đồ vật lấy kích thước thật × 1,15 cho cân với nhân vật.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { markFx, glowTex } from './fx.js';

const K = 1.15;   // hệ số đồ vật theo tỷ lệ nhân vật toon
const rb = (S, w, h, d, r = 0.06, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
function finish(S, g, x, z, rot, label) { g.position.set(x, 0, z); g.rotation.y = rot; g.traverse(m => { if (m.isMesh) m.userData.label = label; }); S.scene.add(g); return g; }
const glow = (S, color, i = 1) => S.toon(color, { emissive: color, emissiveIntensity: i });
const glass = S => S.toon(0x3a5266, { emissive: 0x16283a, emissiveIntensity: 0.4 });

// bánh xe: lốp (bo tròn) + mâm + nan + ốc + chụp tâm; TRỤC QUAY THEO z (= trục ngang của xe vì thân xe dài theo x).
// 09/12 sửa: bản cũ dựng trục theo x nên bánh nằm ngang so với thân xe. g.userData.spin = nhóm quay khi lăn (rollWheels).
function wheel(S, r = 0.45, w = 0.3, rim = 0xc9ced6) {
  const { THREE } = S, g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const tire = S.mesh(new THREE.TorusGeometry(r * 0.72, r * 0.28, 12, 28), S.toon(0x1f2024)); tire.scale.z = w / (r * 0.56); spin.add(tire);
  const disc = S.mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w * 0.7, 24), S.toon(rim)); disc.rotation.x = Math.PI / 2; spin.add(disc);
  const hub = S.mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.18, w * 0.82, 12), S.toon(0x8b9099)); hub.rotation.x = Math.PI / 2; spin.add(hub);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, sp = S.mesh(new THREE.BoxGeometry(r * 0.5, r * 0.09, w * 0.74), S.toon(0x9aa0aa), 0.006);   // nan mâm: thấy rõ bánh đang lăn
    sp.position.set(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, 0); sp.rotation.z = a; spin.add(sp); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = S.mesh(new THREE.CylinderGeometry(0.025, 0.025, w * 0.86, 6), S.toon(0x555a63), 0.01);
    b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, 0); spin.add(b); }
  g.userData.spin = spin; g.userData.r = r;
  return g;
}
// lăn bánh: dist = quãng đường xe đã đi theo hướng mũi xe (+x cục bộ), mét. Gọi mỗi khung.
export function rollWheels(veh, dist) { (veh.userData.wheels || []).forEach(w => { w.userData.spin.rotation.z = -dist / w.userData.r; }); }
const plateTex = (S, txt, bg = '#f4f1e6', fg = '#1f3a7a') => S.canvasTex(256, 128, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10);
  c.fillStyle = '#b0302a'; c.font = '700 20px Georgia'; c.textAlign = 'center'; c.fillText('OHIO', w / 2, 30); c.fillStyle = fg; c.font = '900 52px "Arial Black"'; c.fillText(txt, w / 2, 96); });
function lights(S, g, { x, y, z, w = 0.22, h = 0.16, color = 0xfff2c4, n = 1, gap = 0.3 }) {
  for (let i = 0; i < n; i++) { const m = S.mesh(rb(S, w, h, 0.06, 0.03), glow(S, color, 0.9), 0.012); m.position.set(x + i * gap, y, z); g.add(m); }
}

// ---------- XE BUÝT TRƯỜNG HỌC (thật: dài 11 m, cao 3,2 m, rộng 2,5 m) ----------
export function schoolBus(S, x, z, rot = 0, { text = 'WESTBROOK SCHOOL DISTRICT', num = '07' } = {}) {
  const { THREE } = S, g = new THREE.Group(), Y = 0xf2b51c, BLK = 0x1b1b22;
  const L = 11 * K * 0.85, W = 2.5 * K, H = 2.6 * K, hood = 1.6;
  const body = S.mesh(rb(S, L, H, W, 0.22), S.toon(Y)); body.position.set(-hood / 2, 0.55 + H / 2, 0); g.add(body);
  const nose = S.mesh(rb(S, hood, 1.15, W * 0.86, 0.18), S.toon(Y)); nose.position.set(L / 2 - hood / 2 + 0.05, 1.05, 0); g.add(nose);
  // dải đen + chữ hai bên
  [1, -1].forEach(s => {
    [1.25, 2.05].forEach(y => { const st = S.mesh(new THREE.BoxGeometry(L * 0.98, 0.09, 0.02), S.toon(BLK), 0.004); st.position.set(-hood / 2, y, s * (W / 2 + 0.005)); g.add(st); });
    const tx = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.62, 0.32), S.toon(0xffffff, { map: S.canvasTex(1024, 64, (c, w, h) => { c.fillStyle = '#f2b51c'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b22'; c.font = '900 44px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2); }) }));
    tx.position.set(-hood / 2 - 0.4, 1.65, s * (W / 2 + 0.012)); if (s < 0) tx.rotation.y = Math.PI; g.add(tx);
    // cửa sổ: 9 ô + khung
    for (let i = 0; i < 9; i++) { const wx = -L / 2 - hood / 2 + 0.9 + i * (L - 2.4) / 8.4; const wn = S.mesh(rb(S, 0.82, 0.72, 0.05, 0.06), glass(S), 0.012); wn.position.set(wx, 2.55, s * (W / 2 + 0.01)); g.add(wn);
      const sash = S.mesh(new THREE.BoxGeometry(0.82, 0.05, 0.03), S.toon(0xd9d9de), 0.004); sash.position.set(wx, 2.6, s * (W / 2 + 0.035)); g.add(sash); }
    // vè bánh
    [L / 2 - hood - 0.2, -L / 2 + 1.6].forEach(wx => { const f = S.mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 20, 1, false, 0, Math.PI), S.toon(BLK)); f.rotation.set(Math.PI / 2, 0, -Math.PI / 2); f.position.set(wx, 0.62, s * (W / 2 + 0.01)); g.add(f); });
  });
  // kính lái + cột A + gạt mưa
  const ws = S.mesh(rb(S, 0.06, 1.0, W * 0.86, 0.04), glass(S), 0.012); ws.position.set(L / 2 - hood + 0.05, 2.55, 0); ws.rotation.z = -0.12; g.add(ws);
  [-0.45, 0.45].forEach(zz => { const wp = S.mesh(new THREE.BoxGeometry(0.03, 0.6, 0.03), S.toon(BLK), 0.004); wp.position.set(L / 2 - hood + 0.12, 2.25, zz); wp.rotation.x = 0.5; g.add(wp); });
  // cửa gấp (phải, phía +z… quay ra lề đường): 2 cánh kính
  [0, 1].forEach(i => { const d = S.mesh(rb(S, 0.42, 2.0, 0.05, 0.04), glass(S), 0.012); d.position.set(L / 2 - hood - 0.4 - i * 0.44, 1.65, W / 2 + 0.015); g.add(d); });
  // lưới tản nhiệt + đèn pha + cản + biển số
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.6, 0.55), S.toon(0xffffff, { map: S.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#2a2a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#8d9199'; for (let i = 4; i < w; i += 10) c.fillRect(i, 3, 4, h - 6); }) }));
  grille.position.set(L / 2 + 0.06, 1.05, 0); grille.rotation.y = Math.PI / 2; g.add(grille);
  [-1, 1].forEach(s => { const hl = S.mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16), glow(S, 0xfff3cf, 0.8), 0.01); hl.rotation.z = Math.PI / 2; hl.position.set(L / 2 + 0.07, 1.2, s * W * 0.33); g.add(hl);
    const tl = S.mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), glow(S, 0xd8261c, 0.6), 0.01); tl.rotation.z = Math.PI / 2; tl.position.set(-L / 2 - hood / 2 - 0.01, 1.3, s * W * 0.38); g.add(tl);
    const roofL = S.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), glow(S, s > 0 ? 0xffb020 : 0xd8261c, 0.7), 0.01); roofL.rotation.z = Math.PI / 2; roofL.position.set(L / 2 - hood - 0.05, 3.55, s * W * 0.32); g.add(roofL);
    const mir = S.mesh(rb(S, 0.08, 0.32, 0.2, 0.03), S.toon(BLK)); mir.position.set(L / 2 - hood + 0.35, 2.4, s * (W / 2 + 0.35)); g.add(mir);
    const arm = S.mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), S.toon(BLK), 0.004); arm.rotation.x = Math.PI / 2; arm.position.set(L / 2 - hood + 0.35, 2.4, s * (W / 2 + 0.16)); g.add(arm); });
  const bump = S.mesh(rb(S, 0.25, 0.28, W * 1.02, 0.08), S.toon(BLK)); bump.position.set(L / 2 + 0.12, 0.6, 0); g.add(bump);
  const bumpR = S.mesh(rb(S, 0.25, 0.28, W * 1.02, 0.08), S.toon(BLK)); bumpR.position.set(-L / 2 - hood / 2 - 0.1, 0.6, 0); g.add(bumpR);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), S.toon(0xffffff, { map: plateTex(S, 'SB ' + num) })); pl.position.set(L / 2 + 0.26, 0.62, 0); pl.rotation.y = Math.PI / 2; g.add(pl);
  // biển STOP gập bên trái tài xế
  const stop = S.mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 8), S.toon(0xd8261c)); stop.rotation.x = Math.PI / 2; stop.position.set(L / 2 - hood - 1.1, 1.9, -(W / 2 + 0.06)); g.add(stop);
  const roof = S.mesh(rb(S, L * 0.98, 0.12, W * 0.92, 0.05), S.toon(0xf7f2e6)); roof.position.set(-hood / 2, 0.55 + H + 0.02, 0); g.add(roof);
  const under = S.mesh(new THREE.BoxGeometry(L + hood * 0.5, 0.3, W * 0.8), S.toon(0x2a2a30), 0.01); under.position.set(0, 0.42, 0); g.add(under);
  [L / 2 - hood - 0.2, -L / 2 + 1.6].forEach(wx => [-1, 1].forEach(s => { const wh = wheel(S, 0.55, 0.36); wh.position.set(wx, 0.55, s * (W / 2 - 0.12)); g.add(wh); (g.userData.wheels ??= []).push(wh); }));
  return finish(S, g, x, z, rot, 'xe buýt');
}

// ---------- XE TẢI GIAO HÀNG (thật: dài 7,5 m, thùng cao 3,4 m) ----------
export function boxTruck(S, x, z, rot = 0, { brand = 'QUICKCART', color = 0xffffff, cab = 0x2f6fd0 } = {}) {
  const { THREE } = S, g = new THREE.Group(), BLK = 0x1b1b22, W = 2.3 * K;
  const box = S.mesh(rb(S, 5.2, 2.8, W, 0.08), S.toon(color)); box.position.set(-1.0, 0.9 + 1.4, 0); g.add(box);
  // gân thùng + logo
  for (let i = 0; i < 7; i++) { const r = S.mesh(new THREE.BoxGeometry(0.04, 2.7, W + 0.03), S.toon(0xd7dbe2), 0.004); r.position.set(-3.5 + i * 0.83, 2.3, 0); g.add(r); }
  [1, -1].forEach(s => { const lg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.2), S.toon(0xffffff, { map: S.canvasTex(512, 170, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2f6fd0'; c.beginPath(); c.moveTo(20, 40); c.lineTo(90, 40); c.lineTo(110, 130); c.lineTo(40, 130); c.fill(); c.fillStyle = '#f2b51c'; c.beginPath(); c.arc(60, 145, 12, 0, 7); c.arc(95, 145, 12, 0, 7); c.fill();
      c.fillStyle = '#1b2a4a'; c.font = '900 70px "Arial Black"'; c.fillText(brand, 130, 100); c.fillStyle = '#2f6fd0'; c.font = '700 28px Arial'; c.fillText('FAST · LOCAL · DELIVERY', 132, 140); }) }));
    lg.position.set(-1.0, 2.35, s * (W / 2 + 0.03)); if (s < 0) lg.rotation.y = Math.PI; g.add(lg); });
  // cửa cuốn sau: các nan
  for (let i = 0; i < 10; i++) { const sl = S.mesh(new THREE.BoxGeometry(0.03, 0.22, W * 0.9), S.toon(0xc8ccd4), 0.004); sl.position.set(-3.62, 1.05 + i * 0.26, 0); g.add(sl); }
  // cabin: thân + mui + kính + cửa + tay nắm + gương
  const cabB = S.mesh(rb(S, 1.9, 1.5, W, 0.2), S.toon(cab)); cabB.position.set(2.65, 1.55, 0); g.add(cabB);
  const cabT = S.mesh(rb(S, 1.45, 1.05, W * 0.97, 0.22), S.toon(cab)); cabT.position.set(2.4, 2.75, 0); g.add(cabT);
  const ws = S.mesh(rb(S, 0.06, 0.85, W * 0.85, 0.05), glass(S), 0.012); ws.position.set(3.12, 2.72, 0); ws.rotation.z = -0.22; g.add(ws);
  [1, -1].forEach(s => { const sw = S.mesh(rb(S, 0.9, 0.7, 0.05, 0.08), glass(S), 0.012); sw.position.set(2.45, 2.75, s * (W / 2 + 0.01)); g.add(sw);
    const seam = S.mesh(new THREE.BoxGeometry(0.03, 1.4, 0.02), S.toon(0x1d3f80), 0.003); seam.position.set(1.85, 2.0, s * (W / 2 + 0.012)); g.add(seam);
    const hd = S.mesh(rb(S, 0.2, 0.05, 0.05, 0.02), S.toon(0xc9ced6), 0.006); hd.position.set(2.0, 2.15, s * (W / 2 + 0.03)); g.add(hd);
    const mir = S.mesh(rb(S, 0.08, 0.4, 0.22, 0.03), S.toon(BLK)); mir.position.set(3.0, 2.7, s * (W / 2 + 0.3)); g.add(mir);
    const hl = S.mesh(rb(S, 0.06, 0.2, 0.36, 0.04), glow(S, 0xfff3cf, 0.9), 0.01); hl.position.set(3.62, 1.5, s * W * 0.33); g.add(hl);
    const tl = S.mesh(rb(S, 0.05, 0.3, 0.16, 0.03), glow(S, 0xd8261c, 0.7), 0.01); tl.position.set(-3.62, 1.1, s * W * 0.43); g.add(tl); });
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.55, 0.6), S.toon(0xffffff, { map: S.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#23252b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa0a8'; c.lineWidth = 3; for (let i = 6; i < h; i += 9) { c.beginPath(); c.moveTo(4, i); c.lineTo(w - 4, i); c.stroke(); } }) }));
  grille.position.set(3.61, 1.45, 0); grille.rotation.y = Math.PI / 2; g.add(grille);
  const bump = S.mesh(rb(S, 0.25, 0.3, W * 1.04, 0.08), S.toon(0x9aa0a8)); bump.position.set(3.68, 0.85, 0); g.add(bump);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), S.toon(0xffffff, { map: plateTex(S, 'QC 4815') })); pl.position.set(3.82, 0.85, 0); pl.rotation.y = Math.PI / 2; g.add(pl);
  const chassis = S.mesh(new THREE.BoxGeometry(7.0, 0.3, W * 0.7), S.toon(0x2a2a30), 0.01); chassis.position.set(0, 0.7, 0); g.add(chassis);
  [[2.6, 0.5], [-2.4, 0.5], [-3.1, 0.5]].forEach(([wx, r]) => [-1, 1].forEach(s => { const wh = wheel(S, r, 0.34, 0xb8bec8); wh.position.set(wx, r, s * (W / 2 - 0.15)); g.add(wh); (g.userData.wheels ??= []).push(wh); }));
  g.userData.front = 3.8;   // mũi xe (dùng cho va chạm khiên)
  return finish(S, g, x, z, rot, 'xe tải');
}

// ---------- SEDAN (thật: 4,7 × 1,8 × 1,45 m); rust: true = xe phế liệu gỉ sét ----------
export function sedan(S, x, z, rot = 0, { color = 0x7a2a2a, rust = false } = {}) {
  const { THREE } = S, g = new THREE.Group(), W = 1.8 * K, L = 4.7 * K;
  const paint = rust ? S.toon(0xffffff, { map: S.canvasTex(256, 256, (c, w, h) => { const col = '#' + new THREE.Color(color).getHexString(); c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${120 + Math.random() * 60},${60 + Math.random() * 30},20,${0.3 + Math.random() * 0.5})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 22, 3 + Math.random() * 12, Math.random() * 3, 0, 7); c.fill(); } }) }) : S.toon(color);
  const low = S.mesh(rb(S, L, 0.75, W, 0.22), paint); low.position.set(0, 0.62, 0); g.add(low);
  const cab = S.mesh(rb(S, L * 0.5, 0.62, W * 0.9, 0.24), paint); cab.position.set(-0.15, 1.28, 0); g.add(cab);
  [1, -1].forEach(s => { [-0.75, 0.5].forEach(wx => { const wn = S.mesh(rb(S, 1.05, 0.46, 0.04, 0.08), glass(S), 0.01); wn.position.set(wx - 0.15, 1.3, s * (W * 0.45 + 0.005)); g.add(wn); });
    const seam = S.mesh(new THREE.BoxGeometry(0.025, 0.7, 0.02), S.toon(0x221a1a), 0.003); seam.position.set(-0.12, 0.85, s * (W / 2 + 0.005)); g.add(seam);
    [-0.6, 0.55].forEach(hx => { const hd = S.mesh(rb(S, 0.18, 0.04, 0.04, 0.015), S.toon(0xc9ced6), 0.005); hd.position.set(hx, 0.92, s * (W / 2 + 0.02)); g.add(hd); });
    const mir = S.mesh(rb(S, 0.1, 0.14, 0.18, 0.04), paint); mir.position.set(0.85, 1.12, s * (W / 2 + 0.1)); g.add(mir);
    const hl = S.mesh(rb(S, 0.06, 0.14, 0.38, 0.04), glow(S, rust ? 0x8a8a7a : 0xfff3cf, rust ? 0.05 : 0.8), 0.01); hl.position.set(L / 2 - 0.02, 0.78, s * W * 0.32); g.add(hl);
    const tl = S.mesh(rb(S, 0.05, 0.14, 0.34, 0.04), glow(S, 0xb02018, rust ? 0.05 : 0.6), 0.01); tl.position.set(-L / 2 + 0.02, 0.82, s * W * 0.32); g.add(tl); });
  const fw = S.mesh(rb(S, 0.05, 0.5, W * 0.8, 0.05), glass(S), 0.01); fw.position.set(0.98, 1.28, 0); fw.rotation.z = -0.55; g.add(fw);
  const bw = S.mesh(rb(S, 0.05, 0.45, W * 0.78, 0.05), glass(S), 0.01); bw.position.set(-1.25, 1.26, 0); bw.rotation.z = 0.6; g.add(bw);
  const grille = S.mesh(rb(S, 0.05, 0.2, W * 0.45, 0.04), S.toon(0x26262c), 0.01); grille.position.set(L / 2, 0.66, 0); g.add(grille);
  [L / 2 + 0.03, -L / 2 - 0.03].forEach(bx => { const b = S.mesh(rb(S, 0.12, 0.2, W * 1.0, 0.06), S.toon(rust ? 0x6b5a4a : 0xb8bec8)); b.position.set(bx, 0.42, 0); g.add(b); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), S.toon(0xffffff, { map: plateTex(S, rust ? 'JNK 01' : 'KAI 7') })); pl.position.set(L / 2 + 0.1, 0.45, 0); pl.rotation.y = Math.PI / 2; g.add(pl);
  [L * 0.32, -L * 0.3].forEach(wx => [-1, 1].forEach(s => { const wh = wheel(S, 0.38, 0.26, rust ? 0x7a6a5a : 0xc9ced6); wh.position.set(wx, 0.38, s * (W / 2 - 0.08)); if (rust && s > 0 && wx < 0) wh.rotation.x = 0.2; g.add(wh); (g.userData.wheels ??= []).push(wh); }));
  return finish(S, g, x, z, rot, 'ô tô');
}

// ---------- ĐÈN GIAO THÔNG (cột + tay vươn + hộp 3 đèn có lưỡi trai) ; state: 'red'|'yellow'|'green'|'off' ----------
export function trafficLight(S, x, z, rot = 0, { reach = 3.2, state = 'green' } = {}) {
  const { THREE } = S, g = new THREE.Group(), M = S.toon(0x4a5058);
  const pole = S.mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.6, 14), M); pole.position.y = 2.8; g.add(pole);
  const base = S.mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.3, 14), M); base.position.y = 0.15; g.add(base);
  const arm = S.mesh(new THREE.CylinderGeometry(0.06, 0.07, reach, 10), M); arm.rotation.z = Math.PI / 2; arm.position.set(reach / 2, 5.4, 0); g.add(arm);
  const head = new THREE.Group(); head.position.set(reach - 0.3, 4.75, 0); g.add(head);
  const hous = S.mesh(rb(S, 0.42, 1.25, 0.38, 0.06), S.toon(0x2c3036)); head.add(hous);
  const back = S.mesh(new THREE.BoxGeometry(0.62, 1.45, 0.03), S.toon(0x1b1d22), 0.01); back.position.z = -0.2; head.add(back);
  const cols = { red: 0xff3b2a, yellow: 0xffc12a, green: 0x3ce07a };
  const lamps = ['red', 'yellow', 'green'].map((k, i) => { const on = state === k;
    const l = S.mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 18), on ? glow(S, cols[k], 1.2) : S.toon(new THREE.Color(cols[k]).multiplyScalar(0.25).getHex()), 0.008); l.rotation.x = Math.PI / 2; l.position.set(0, 0.4 - i * 0.4, 0.2); head.add(l);
    const visor = S.mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 16, 1, true, -Math.PI / 2, Math.PI), S.toon(0x2c3036), 0.008); visor.rotation.x = Math.PI / 2; visor.position.set(0, 0.45 - i * 0.4, 0.3); head.add(visor);
    return l; });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.26), S.toon(0xffffff, { map: S.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1f7a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#fff'; c.font = '700 34px Arial'; c.textAlign = 'center'; c.fillText('MAPLE AVE', w / 2, 45); }) }));
  sign.position.set(reach * 0.45, 5.62, 0.08); g.add(sign);
  g.userData.head = head; g.userData.lamps = lamps;
  return finish(S, g, x, z, rot, 'đèn giao thông');
}

// ---------- MÁY LẠNH ĐẶT NGOÀI (dàn nóng): vỏ bo góc + lưới quạt + lá tản nhiệt + ống đồng ----------
export function acUnit(S, x, z, rot = 0, s = 1) {
  const { THREE } = S, g = new THREE.Group();
  const body = S.mesh(rb(S, 1.0, 0.75, 0.7, 0.06), S.toon(0xd4d8de)); body.position.y = 0.42; g.add(body);
  const fan = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), S.toon(0xffffff, { map: S.canvasTex(128, 128, (c, w) => { c.fillStyle = '#3b4048'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#9aa0a8'; c.lineWidth = 3;
    for (let r = 14; r < 62; r += 9) { c.beginPath(); c.arc(64, 64, r, 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); c.stroke(); } }) }));
  fan.position.set(0.17, 0.44, 0.352); g.add(fan);
  for (let i = 0; i < 8; i++) { const l = S.mesh(new THREE.BoxGeometry(0.26, 0.02, 0.02), S.toon(0x9aa0a8), 0.003); l.position.set(-0.3, 0.2 + i * 0.065, 0.352); g.add(l); }
  [[-0.34, 0.6], [-0.34, -0.6]].forEach(([a]) => {});
  const pipe1 = S.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), S.toon(0xc27a3a), 0.004); pipe1.rotation.z = Math.PI / 2; pipe1.position.set(-0.7, 0.3, -0.15); g.add(pipe1);
  const pipe2 = pipe1.clone(); pipe2.position.y = 0.22; g.add(pipe2);
  [-0.38, 0.38].forEach(fx => { const f = S.mesh(new THREE.BoxGeometry(0.08, 0.06, 0.6), S.toon(0x5a5f68), 0.004); f.position.set(fx, 0.03, 0); g.add(f); });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.08), S.toon(0xffffff, { map: S.canvasTex(64, 32, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3a7a'; c.font = '700 14px Arial'; c.fillText('COOLAIR', 4, 21); }) }));
  lab.position.set(-0.3, 0.68, 0.352); g.add(lab);
  g.scale.setScalar(s); return finish(S, g, x, z, rot, 'máy lạnh');
}

// ---------- BỒN NƯỚC MÁI NHÀ (gỗ đóng đai, chân sắt giằng chéo, thang) ----------
export function waterTank(S, x, z, rot = 0, s = 1) {
  const { THREE } = S, g = new THREE.Group();
  const wood = S.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#8c6a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { c.fillStyle = `rgba(60,40,25,${0.25 + (i % 32 ? 0.1 : 0)})`; c.fillRect(i, 0, 2, h); }
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(70,45,28,.25)'; c.beginPath(); const x = Math.random() * w; c.moveTo(x, 0); c.lineTo(x + 3, h); c.stroke(); } }, [3, 1]);
  const body = S.mesh(new THREE.CylinderGeometry(1.05, 1.1, 1.9, 32), S.toon(0xffffff, { map: wood })); body.position.y = 2.25; g.add(body);
  [1.55, 2.25, 2.95].forEach(y => { const b = S.mesh(new THREE.TorusGeometry(1.1, 0.03, 6, 40), S.toon(0x3a3f55), 0.004); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); });
  const roof = S.mesh(new THREE.ConeGeometry(1.2, 0.65, 32), S.toon(0x6a4d36)); roof.position.y = 3.52; g.add(roof);
  const cap = S.mesh(new THREE.SphereGeometry(0.08, 10, 8), S.toon(0x3a3f55)); cap.position.y = 3.88; g.add(cap);
  const legs = [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];
  legs.forEach(([lx, lz]) => { const l = S.mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), S.toon(0x3a3f55)); l.position.set(lx, 0.65, lz); g.add(l); });
  [[0, -0.7, 0], [0, 0.7, 0], [-0.7, 0, Math.PI / 2], [0.7, 0, Math.PI / 2]].forEach(([bx, bz, r]) => { const br = S.mesh(new THREE.BoxGeometry(1.95, 0.04, 0.04), S.toon(0x3a3f55), 0.003);
    br.position.set(bx, 0.65, bz); br.rotation.set(0, r, 0.58); g.add(br); });
  for (let i = 0; i < 9; i++) { const rung = S.mesh(new THREE.BoxGeometry(0.35, 0.03, 0.03), S.toon(0x5a5f68), 0.003); rung.position.set(0, 0.3 + i * 0.36, 1.17); g.add(rung); }
  [-0.17, 0.17].forEach(rx => { const rail = S.mesh(new THREE.BoxGeometry(0.03, 3.3, 0.03), S.toon(0x5a5f68), 0.003); rail.position.set(rx, 1.65, 1.17); g.add(rail); });
  g.scale.setScalar(s); return finish(S, g, x, z, rot, 'bồn nước');
}

// ---------- TRỤ CỨU HOẢ ----------
export function hydrant(S, x, z, rot = 0, s = 1) {
  const { THREE } = S, g = new THREE.Group(), R = S.toon(0xd8342f), DK = S.toon(0xa52620);
  const base = S.mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 16), DK); base.position.y = 0.04; g.add(base);
  const body = S.mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 16), R); body.position.y = 0.36; g.add(body);
  const ring = S.mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), DK); ring.position.y = 0.63; g.add(ring);
  const dome = S.mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), R); dome.position.y = 0.66; g.add(dome);
  const nut = S.mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 5), DK); nut.position.y = 0.83; g.add(nut);
  [-1, 1].forEach(sd => { const n = S.mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), R); n.rotation.z = Math.PI / 2; n.position.set(sd * 0.2, 0.42, 0); g.add(n);
    const c = S.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 6), DK); c.rotation.z = Math.PI / 2; c.position.set(sd * 0.27, 0.42, 0); g.add(c); });
  const front = S.mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12), R); front.rotation.x = Math.PI / 2; front.position.set(0, 0.4, 0.18); g.add(front);
  g.scale.setScalar(s); return finish(S, g, x, z, rot, 'trụ cứu hoả');
}

// ĐIỆN THOẠI CẦM TAY (09/12, nâng cấp ôm khít lòng bàn tay + bo góc + cụm 3 camera + giao diện màn hình).
// KHÔNG gắn vào thân (body.add) — luôn đặt theo BÀN TAY mỗi khung bằng holdPhone(); chỉ hiện khi tay đã giơ lên.
export function phone(S, { caseCol = 0xe85a7a, screen = 0x9fd8ff, rec = true } = {}) {
  const { THREE, toon, canvasTex } = S, g = new THREE.Group();
  const body = new THREE.Mesh(rb(S, 0.096, 0.192, 0.015, 0.012, 3), toon(caseCol)); g.add(body);
  // viền kim loại mảnh quanh máy
  const rim = new THREE.Mesh(rb(S, 0.099, 0.195, 0.01, 0.013, 3), toon(0xc8ced6)); g.add(rim);
  // màn hình có giao diện nhẹ (thanh trạng thái + chấm REC hoặc sóng gọi)
  const scrT = canvasTex(128, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#' + screen.toString(16).padStart(6, '0')); gr.addColorStop(1, '#264468');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(36, 8, 56, 10);                  // tai thỏ / loa thoại
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 16px Arial'; c.fillText('23:54', 10, 38);
    if (rec) { c.fillStyle = '#ff3838'; c.beginPath(); c.arc(24, 62, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText('REC', 38, 68); }
    else { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(14, 70, 100, 110); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(24, 198, 80, 10); }
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.084, 0.172), new THREE.MeshBasicMaterial({ map: scrT })); scr.position.z = 0.008; g.add(scr);
  // cụm 3 ống kính camera sau chi tiết + đèn flash
  const island = new THREE.Mesh(rb(S, 0.042, 0.046, 0.006, 0.007, 2), toon(0x2c303a)); island.position.set(0.02, 0.064, -0.009); g.add(island);
  [[0.011, 0.074], [0.011, 0.054], [0.029, 0.064]].forEach(([x, y]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.0055, 0.008, 14), new THREE.MeshBasicMaterial({ color: 0x9aa2b0, side: THREE.DoubleSide }));
    ring.position.set(x, y, -0.0124); ring.rotation.y = Math.PI; g.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 14), new THREE.MeshBasicMaterial({ color: 0x0b1220 }));
    lens.position.set(x, y, -0.0126); lens.rotation.y = Math.PI; g.add(lens);
  });
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.0038, 10), new THREE.MeshBasicMaterial({ color: 0xfff2cc }));
  flash.position.set(0.029, 0.077, -0.0124); flash.rotation.y = Math.PI; g.add(flash);
  g.traverse(m => { m.userData.noCollide = true; m.userData.label = 'điện thoại'; }); g.visible = false; S.scene.add(g); return g;
}
// đặt điện thoại KHỚP CHẶT vào lòng bàn tay arm (0 = trái, 1 = phải) của person:
// 4 ngón tay quặp ngang sau lưng máy, ngón cái đỡ cạnh, màn hình quay về mặt người cầm.
export function holdPhone(S, person, ph, { arm = 0, up = 1, show = 0.85 } = {}) {
  const { THREE } = S; ph.visible = up >= show; if (!ph.visible) return;
  const a = person.arms[arm];
  // lưu ý hệ tay của studio.js: arm 0 = tay PHẢI (H.x < 0, không lật), arm 1 = tay TRÁI (H.x > 0, lật X)
  const sd = arm ? -1 : 1;                                                     // +1 tay phải, -1 tay trái
  a.ctl.pose = 'phone';
  a.ctl.palm = new THREE.Vector3(sd * 0.22, 0.25, -0.95).normalize();
  a.ctl.finger = new THREE.Vector3(sd * 0.95, -0.18, -0.15).normalize();
  a.ctl.orientW = 0.88;
  // sau khi IK giải xong (S.post): gắn điện thoại khớp chặt theo ma trận world của hand.root (lòng bàn tay)
  (S.post ??= []).push(() => {
    const h = a.hand.root; h.updateMatrixWorld(true);
    const sc = person.root.scale.x * (S.PROP?.hand || 1.12);
    // trong hand.root: tay phải ngón cái ở -x (sd=+1 → -sd*0.055), tay trái lật X nên ngón cái ở +x (sd=-1 → -sd*0.055)
    const localPos = new THREE.Vector3(-sd * 0.055 * sc, -0.075 * sc, 0.052 * sc);
    const qWorld = new THREE.Quaternion(); h.getWorldQuaternion(qWorld);
    ph.position.copy(localPos.applyMatrix4(h.matrixWorld));
    const qLocal = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, 0, sd * Math.PI / 2));
    ph.quaternion.copy(qWorld).multiply(qLocal);
    ph.scale.setScalar(person.root.scale.x);
  });
}

// đặt đồ cầm tay (ly nước, cốc cà phê, cốc ca cao, xô bắp rang, chìa khoá...) ĐÚNG VÀO LÒNG BÀN TAY (không lệch cổ tay).
// upright = true giữ vật thẳng đứng theo trục Y thế giới (ly/cốc không bị nghiêng đổ); 4 ngón tay quặp ôm thân cốc.
export function holdProp(S, person, obj, { arm = 0, up = 1, show = 0.01, upright = true, pose = 'phone', lift = 0.0, rotY = 0 } = {}) {
  const { THREE } = S; obj.visible = up >= show; if (!obj.visible) return;
  const a = person.arms[arm];
  const sd = arm ? -1 : 1;                                                     // +1 tay phải (arm 0), -1 tay trái (arm 1)
  a.ctl.pose = pose;
  a.ctl.palm = new THREE.Vector3(sd * 0.85, 0.15, -0.45).normalize();          // lòng bàn tay ôm ngang thân ly/cốc
  a.ctl.finger = new THREE.Vector3(sd * 0.25, -0.1, 0.95).normalize();         // 4 ngón quặp ra trước ôm vòng thân ly
  a.ctl.orientW = 0.85;
  (S.post ??= []).push(() => {
    const h = a.hand.root; h.updateMatrixWorld(true);
    const sc = person.root.scale.x * (S.PROP?.hand || 1.12);
    // tâm lòng bàn tay & giữa vòng ngón quặp (không đặt ở cổ tay y=0)
    const localPos = new THREE.Vector3(-sd * 0.015 * sc, -0.095 * sc, 0.062 * sc);
    const wp = localPos.applyMatrix4(h.matrixWorld);
    obj.position.set(wp.x, wp.y + lift, wp.z);
    if (upright) {
      obj.rotation.set(0, person.root.rotation.y + rotY, 0);
    } else {
      const qWorld = new THREE.Quaternion(); h.getWorldQuaternion(qWorld);
      obj.quaternion.copy(qWorld);
    }
  });
}

// THIÊN THẠCH CHI TIẾT THỰC TẾ (K-42 & mảnh vỡ lớn):
// Dùng SphereGeometry(r, 96, 64) có chỉ số đỉnh liên tục (không nứt mặt, UV cầu liền mạch),
// điêu khắc đá thiên thạch bất đối xứng + 30 hố va chạm lõm sâu có gờ sáng + vân đá bazan-regolith 1024×1024 + khe dung nham mảnh.
export function asteroid(S, { r = 16, seed = 1, hot = 1 } = {}) {
  const { THREE, canvasTex } = S;
  const g = new THREE.Group();
  const h = k => { const x = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  // 30 hố va chạm đa kích cỡ (từ hố lớn sâu tới hố nhỏ dày đặc như Bennu / Eros thật)
  const craters = [];
  for (let i = 0; i < 30; i++) {
    const u = h(i * 4 + 1) * 2 - 1, phi = h(i * 4 + 2) * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
    const big = i < 8;
    craters.push({
      dir: new THREE.Vector3(s * Math.cos(phi), u, s * Math.sin(phi)),
      ang: big ? (0.22 + h(i * 4 + 3) * 0.22) : (0.07 + h(i * 4 + 3) * 0.12),
      dep: big ? (0.10 + h(i * 4 + 4) * 0.07) : (0.04 + h(i * 4 + 4) * 0.045),
    });
  }
  const geo = new THREE.SphereGeometry(r, 96, 64);
  const pos = geo.attributes.position, v = new THREE.Vector3(), n = new THREE.Vector3();
  const colArr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); n.copy(v).normalize();
    // nhiễu 3D mượt liên tục theo (nx, ny, nz) — đảm bảo liền khít 100% tại đường nối cầu
    const r1 = 1 - Math.abs(Math.sin(n.x * 3.8 + n.y * 2.9 + seed));
    const r2 = 1 - Math.abs(Math.sin(n.y * 8.4 - n.z * 7.6 + seed * 2));
    const r3 = 1 - Math.abs(Math.sin(n.z * 16.5 + n.x * 14.2 - seed));
    const lumps = 0.14 * Math.sin(n.x * 2.2 + seed) * Math.cos(n.z * 2.5 - seed)
      + 0.07 * Math.cos(n.y * 3.4 + n.z * 2.8 + seed);
    let disp = 0.96 + lumps + 0.085 * (r1 * r1 - 0.35) + 0.045 * (r2 * r2 - 0.35) + 0.02 * (r3 - 0.5);
    let shade = 0.86 + 0.2 * (r1 - 0.5) + 0.12 * (r2 - 0.5);
    for (let c = 0; c < craters.length; c++) {
      const cr = craters[c], d = Math.acos(Math.max(-1, Math.min(1, n.dot(cr.dir)))) / cr.ang;
      if (d < 1.32) {
        if (d < 1.0) { const bowl = 1 - d * d; disp -= cr.dep * bowl; shade -= 0.28 * bowl; }
        else { const rim = Math.sin(((1.32 - d) / 0.32) * Math.PI); disp += cr.dep * 0.4 * rim; shade += 0.22 * rim; }
      }
    }
    v.copy(n).multiplyScalar(r * disp);
    v.x *= 1.15; v.y *= 0.84; v.z *= 1.02;
    pos.setXYZ(i, v.x, v.y, v.z);
    const cl = Math.max(0.42, Math.min(1.24, shade));
    colArr[i * 3] = cl * 0.96; colArr[i * 3 + 1] = cl * 0.92; colArr[i * 3 + 2] = cl * 0.87;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  geo.computeVertexNormals();
  // vân đá bazan-regolith độ phân giải cao (1024×512 equirectangular)
  const rockMap = canvasTex(1024, 512, (c, w, h2) => {
    c.fillStyle = '#5c544d'; c.fillRect(0, 0, w, h2);
    for (let i = 0; i < 900; i++) {
      const x = h(i * 5 + 10) * w, y = h(i * 5 + 11) * h2, sz = 8 + h(i * 5 + 12) * 38;
      const v0 = 40 + Math.floor(h(i * 5 + 13) * 90);
      c.fillStyle = `rgba(${v0 + 8},${v0 + 3},${v0 - 2},0.22)`;
      c.beginPath(); c.ellipse(x, y, sz, sz * (0.4 + h(i * 5 + 14) * 0.55), h(i * 5 + 15) * 3, 0, 7); c.fill();
    }
    for (let i = 0; i < 8000; i++) {
      const x = h(i * 4 + 900) * w, y = h(i * 4 + 901) * h2, sz = 1.2 + h(i * 4 + 902) * 4.5;
      const v0 = 26 + Math.floor(h(i * 4 + 903) * 125);
      c.fillStyle = `rgba(${v0 + 6},${v0 + 2},${v0},0.4)`;
      c.fillRect(x, y, sz, sz * 0.85);
    }
    for (let i = 0; i < 140; i++) {
      const x = h(i * 7 + 90) * w, y = h(i * 7 + 91) * h2, rad = 3 + h(i * 7 + 92) * 18;
      const gr = c.createRadialGradient(x - rad * 0.2, y - rad * 0.2, rad * 0.1, x, y, rad);
      gr.addColorStop(0, 'rgba(22,18,16,.72)'); gr.addColorStop(0.75, 'rgba(38,33,30,.52)'); gr.addColorStop(1, 'rgba(155,146,136,.42)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(14,10,8,.68)'; c.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) {
      let x = h(i * 9 + 200) * w, y = h(i * 9 + 201) * h2;
      c.beginPath(); c.moveTo(x, y);
      for (let s = 0; s < 8; s++) { x += (h(i * 9 + 210 + s) - 0.5) * 36; y += (h(i * 9 + 220 + s) - 0.5) * 22; c.lineTo(x, y); }
      c.stroke();
    }
  });
  // khe dung nham nóng chảy mảnh sâu bên trong rãnh đá
  const lavaMap = hot > 0 ? canvasTex(1024, 512, (c, w, h2) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h2);
    for (let i = 0; i < 24; i++) {
      let x = h(i * 11 + 400) * w, y = h(i * 11 + 401) * h2;
      const pts = [[x, y]];
      for (let s = 0; s < 10; s++) { x += (h(i * 11 + 410 + s) - 0.5) * 32; y += (h(i * 11 + 420 + s) - 0.5) * 20; pts.push([x, y]); }
      [[4.5, 'rgba(190,35,5,.35)'], [2.0, 'rgba(255,115,20,.78)'], [0.8, 'rgba(255,242,185,.95)']].forEach(([lw, col]) => {
        c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
        pts.forEach(([px, py], idx) => idx ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
      });
    }
  }) : null;
  const mat = new THREE.MeshStandardMaterial({
    map: rockMap, bumpMap: rockMap, bumpScale: r * 0.055, vertexColors: true, roughness: 0.94, metalness: 0.06,
    emissive: hot > 0 ? new THREE.Color(0xff5212) : new THREE.Color(0x000000),
    emissiveMap: lavaMap, emissiveIntensity: hot > 0 ? 1.15 * hot : 0,
  });
  const rock = new THREE.Mesh(geo, mat);
  rock.userData.noCollide = true; rock.userData.label = 'thiên thạch';
  g.add(rock);
  // quầng nhiệt khí quyển mềm đẩy lùi phía sau (không vẽ vòng tròn cứng, giữ mặt đá cực sắc nét!)
  let corona = null;
  if (hot > 0) {
    corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(255,110,30,0.85)'), color: 0xff6218, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0.48 * hot }));
    corona.scale.setScalar(r * 3.1); markFx(corona); g.add(corona);
  }
  g.traverse(o => { o.userData.noCollide = true; });
  S.scene.add(g);
  return {
    g, rock, shock: corona,
    setHot(dir, intensity = 1, t = 0) {
      const pulse = 0.9 + 0.1 * Math.sin(t * 19);
      mat.emissiveIntensity = 1.15 * intensity * pulse;
      if (corona) {
        corona.visible = intensity > 0.02;
        corona.material.opacity = 0.46 * intensity * pulse;
        corona.position.copy(dir).normalize().multiplyScalar(-r * 0.65);
      }
    },
  };
}

// TÀU CHIẾN NGOÀI HÀNH TINH HÌNH VÒNG CUNG (Tập 2 — 12 chiến hạm & Tàu Mẹ)
export function warship(S, { scale = 1, mother = false } = {}) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const hullM = toon(mother ? 0x1e2230 : 0x2a3040);
  const trimM = toon(0x4c5870);
  const coreM = new THREE.MeshBasicMaterial({ color: mother ? 0xc050ff : 0x60d8ff, fog: false });
  // thân vòng cung chính + cánh cắt góc cạnh
  const arc = mesh(new THREE.TorusGeometry(6.5, 1.35, 12, 32, Math.PI * 1.45), hullM, 0.04);
  arc.rotation.x = Math.PI / 2; arc.rotation.z = -Math.PI * 0.22; g.add(arc);
  const spine = mesh(rb(S, 5.2, 1.6, 8.5, 0.4, 2), hullM, 0.04); spine.position.set(0, 0.3, -1.2); g.add(spine);
  const bridge = mesh(rb(S, 2.8, 1.2, 4.2, 0.3, 2), trimM, 0.03); bridge.position.set(0, 1.4, -1.6); g.add(bridge);
  // ăng-ten lõi trung tâm (đích Kai áp tay truyền xung EMP ở s12)
  const ant = mesh(new THREE.CylinderGeometry(0.18, 0.45, 3.6, 10), trimM, 0.02); ant.position.set(0, 3.4, -1.6); g.add(ant);
  // lõi năng lượng phát sáng dưới bụng (markFx không viền mực)
  const core = new THREE.Mesh(new THREE.SphereGeometry(mother ? 2.4 : 1.4, 18, 14), coreM);
  core.position.set(0, -1.1, 0); markFx(core); g.add(core);
  const glowS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, mother ? 'rgba(200,90,255,1)' : 'rgba(90,220,255,1)'), color: mother ? 0xb050ff : 0x60e0ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  glowS.position.set(0, -1.2, 0); glowS.scale.setScalar(mother ? 18 : 10); markFx(glowS); g.add(glowS);
  g.scale.setScalar(scale);
  g.traverse(o => { o.userData.noCollide = true; o.userData.label = 'tàu chiến'; });
  S.scene.add(g);
  return {
    g, core, glowS,
    setPower(p, t = 0) {
      const k = p * (0.85 + 0.15 * Math.sin(t * 14));
      core.visible = p > 0.02; glowS.visible = p > 0.02;
      glowS.material.opacity = k;
      core.scale.setScalar(0.8 + 0.35 * k);
    },
  };
}

// DRONE TRUY KÍCH NGOÀI HÀNH TINH (Tập 2 — thân đen góc cạnh + mắt quét đỏ)
export function drone(S, { scale = 1 } = {}) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const body = mesh(new THREE.OctahedronGeometry(0.45, 1), toon(0x1c202a), 0.01); body.scale.set(1.3, 0.65, 1.4); g.add(body);
  [-1, 1].forEach(sd => {
    const fin = mesh(rb(S, 0.55, 0.08, 0.32, 0.02, 2), toon(0x3a4254), 0.008);
    fin.position.set(sd * 0.65, 0.04, -0.05); fin.rotation.z = sd * 0.25; g.add(fin);
  });
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff2838, fog: false }));
  eye.position.set(0, -0.04, 0.55); markFx(eye); g.add(eye);
  const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(255,50,60,1)'), color: 0xff3040, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  eg.position.set(0, -0.04, 0.6); eg.scale.setScalar(0.95); markFx(eg); g.add(eg);
  g.scale.setScalar(scale);
  g.traverse(o => { o.userData.noCollide = true; o.userData.label = 'drone'; });
  S.scene.add(g);
  return { g, eye, eg, setPower(p) { eye.visible = p > 0.05; eg.visible = p > 0.05; eg.material.opacity = p; } };
}
