// engine/sets/phong-ngu.js — BỐI CẢNH DÙNG CHUNG: phòng ngủ học sinh (Kai), ban đêm hoặc ban ngày.
// const R = await phongNgu(S, { night: true, view: '<ảnh phố ngoài cửa sổ>' })
// Phòng 5,6 × 5 m, trần 3,2 m; gốc toạ độ giữa sàn; cửa sổ ở tường sau (z = -2.5), giường dọc tường trái, tủ đầu giường cạnh đầu giường.
// Trả về: { nightstand: {x,z,top}, lamp, window, bedTop, props: { clock, clockFace, ball, globe, trophy, chair, desk } } để phim đặt đạo cụ / ánh sáng.
import { paintTex } from '../world.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function phongNgu(S, { night = true, view = null, clockText = '3:00', wall = 0x8fa3c4, poster = 'SPACE' } = {}) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z) => { m.position.set(x, y, z); m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const W = 5.6, D = 5.0, H = 3.2;
  // ---- sàn gỗ, tường giấy dán, phào ----
  const wood = canvasTex(512, 512, (g, w) => { g.fillStyle = '#9a6b44'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) { g.fillStyle = `rgba(${60 + rnd() * 40},${35 + rnd() * 20},15,.25)`; g.fillRect(0, y, w, 30); g.fillStyle = 'rgba(40,22,10,.5)'; g.fillRect(0, y + 30, w, 2);
      for (let x = (y / 32 % 2) * 120; x < w; x += 240) g.fillRect(x, y, 2, 32); }
    for (let i = 0; i < 120; i++) { g.strokeStyle = 'rgba(60,35,18,.18)'; g.beginPath(); const y = rnd() * w; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 4, w / 2, y - 4, w, y + 2); g.stroke(); } }, [3, 3]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toon(0xffffff, { map: wood })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.ground = true; S.scene.add(floor);
  const paper = canvasTex(256, 256, (g, w) => { const c = new THREE.Color(wall); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(255,255,255,.10)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, w); g.fillStyle = 'rgba(255,255,255,.18)';
    for (let y = 16; y < w; y += 64) for (let x = 22; x < w; x += 64) { g.beginPath(); g.arc(x + (y / 64 % 2) * 32, y, 3, 0, 7); g.fill(); } }, [5, 3]);
  const wallM = toon(0xffffff, { map: paper }), trim = toon(0xf1ece2);
  const wallBox = (w, h, d, x, y, z) => { const m = mesh(new THREE.BoxGeometry(w, h, d), wallM); return add(m, 'tường', x, y, z); };
  // tường sau có lỗ cửa sổ (x 0.2–2.0, y 0.95–2.45)
  wallBox(2.9, H, 0.15, -1.25, H / 2, -D / 2); wallBox(0.75, H, 0.15, 2.425, H / 2, -D / 2);
  wallBox(1.95, 0.95, 0.15, 1.125, 0.475, -D / 2); wallBox(1.95, H - 2.55, 0.15, 1.125, 2.55 + (H - 2.55) / 2, -D / 2);
  wallBox(0.15, H, D, -W / 2, H / 2, 0); wallBox(0.15, H, D, W / 2, H / 2, 0); wallBox(W, H, 0.15, 0, H / 2, D / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toon(0xe9e6f0)); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; ceil.userData.label = 'trần'; S.scene.add(ceil);
  [[W, 0.12, 0.05, 0, 0.06, -D / 2 + 0.1], [0.05, 0.12, D, -W / 2 + 0.1, 0.06, 0], [0.05, 0.12, D, W / 2 - 0.1, 0.06, 0]].forEach(([a, b, c, x, y, z]) => add(mesh(new THREE.BoxGeometry(a, b, c), trim, 0.01), 'phào', x, y, z));
  // ---- cửa sổ: khung, song, bậu, rèm 2 bên; phố ngoài cửa ----
  const win = new THREE.Group();
  [[1.95, 0.1, 0.0, 0.95], [1.95, 0.1, 0.0, 2.5], [0.1, 1.55, -0.92, 1.72], [0.1, 1.55, 0.92, 1.72], [0.06, 1.5, 0, 1.72], [1.9, 0.06, 0, 1.72]].forEach(([w, h, x, y]) => { const f = mesh(new THREE.BoxGeometry(w, h, 0.12), trim, 0.01); f.position.set(x, y, 0); win.add(f); });
  const sill = mesh(new THREE.BoxGeometry(2.2, 0.08, 0.35), trim); sill.position.set(0, 0.93, 0.15); win.add(sill);
  const curtM = toon(night ? 0x3b4f8a : 0x5b78c0);
  [-1, 1].forEach(s => { const c = mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.5, 12, 1, false), curtM); c.scale.z = 0.35; c.position.set(s * 1.25, 1.75, 0.25); win.add(c); });
  const rod = mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.0, 8), toon(0x3a3f55), 0.006); rod.rotation.z = Math.PI / 2; rod.position.set(0, 3.0, 0.25); win.add(rod);
  add(win, 'cửa sổ', 1.1, 0, -D / 2 + 0.02);
  if (view) { const tx = await paintTex(S, view); const out = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
    out.position.set(1.1, 1.6, -D / 2 - 3.2); out.userData.noCollide = true; out.userData.backdrop = true; S.scene.add(out); }
  // ---- giường: khung gỗ, đầu giường, nệm, gối, chăn nhàu ----
  const bed = new THREE.Group(), BW = 1.2, BL = 2.25, bx = -W / 2 + 0.08 + BW / 2, bz = -D / 2 + 0.08 + BL / 2;
  const frame = mesh(rb(BW + 0.08, 0.28, BL + 0.08, 0.04), toon(0x6b4a30)); frame.position.y = 0.26; bed.add(frame);
  const head = mesh(rb(BW + 0.12, 1.0, 0.1, 0.05), toon(0x6b4a30)); head.position.set(0, 0.62, -BL / 2 - 0.02); bed.add(head);
  const mat = mesh(rb(BW, 0.24, BL, 0.08), toon(0xf2efe8)); mat.position.y = 0.52; bed.add(mat);
  const pil = mesh(rb(0.75, 0.16, 0.42, 0.08), toon(0xffffff)); pil.position.set(0, 0.72, -BL / 2 + 0.3); pil.rotation.x = -0.12; bed.add(pil);
  const blkTex = canvasTex(128, 128, (g, w) => { g.fillStyle = '#2d6fa8'; g.fillRect(0, 0, w, w); g.fillStyle = '#f2c14e'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(i * 22 + 11, j * 22 + 11, 3, 0, 7); g.fill(); } });
  const blk = mesh(rb(BW + 0.06, 0.12, BL * 0.62, 0.05), toon(0xffffff, { map: blkTex })); blk.position.set(0, 0.68, BL * 0.17); bed.add(blk);
  const fold = mesh(new THREE.CylinderGeometry(0.1, 0.1, BW + 0.04, 12), toon(0xffffff, { map: blkTex })); fold.rotation.z = Math.PI / 2; fold.position.set(0, 0.72, -BL * 0.14); bed.add(fold);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), toon(0x4a3220)); l.position.set(a * BW / 2, 0.07, b * BL / 2); bed.add(l); });
  add(bed, 'giường', bx, 0, bz);
  // ---- tủ đầu giường: 2 ngăn kéo + núm, đèn ngủ, đồng hồ số ----
  const ns = new THREE.Group(), nx = bx + BW / 2 + 0.38, nz = -D / 2 + 0.32, NT = 0.66;
  const nb = mesh(rb(0.55, NT, 0.45, 0.03), toon(0x7a5538)); nb.position.y = NT / 2; ns.add(nb);
  [0.2, 0.44].forEach(y => { const dr = mesh(rb(0.48, 0.18, 0.03, 0.02), toon(0x8c6444), 0.008); dr.position.set(0, y, 0.23); ns.add(dr);
    const kn = mesh(new THREE.SphereGeometry(0.025, 8, 6), toon(0xd9b45a), 0.005); kn.position.set(0, y, 0.255); ns.add(kn); });
  const lb = mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.06, 16), toon(0x3a3f55)); lb.position.set(-0.13, NT + 0.03, -0.08); ns.add(lb);
  const ls = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), toon(0x3a3f55), 0.004); ls.position.set(-0.13, NT + 0.19, -0.08); ns.add(ls);
  const shade = mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.17, 20, 1, true), toon(0xf2e2b8, { side: THREE.DoubleSide, emissive: 0xffd99a, emissiveIntensity: night ? 0.15 : 0 })); shade.position.set(-0.13, NT + 0.36, -0.08); ns.add(shade);
  const clkTex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#121418'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4a3a'; g.font = '700 40px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(clockText, w / 2, h / 2 + 2);
    g.font = '700 12px Arial'; g.fillText('AM', w - 14, 14); });
  const clk = mesh(rb(0.2, 0.1, 0.09, 0.02), toon(0x26282e)); clk.position.set(0.14, NT + 0.05, 0.02); clk.rotation.y = 0.35; ns.add(clk);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.075), new THREE.MeshBasicMaterial({ map: clkTex })); face.position.set(0.14 + 0.046 * Math.sin(0.35), NT + 0.05, 0.02 + 0.046 * Math.cos(0.35)); face.rotation.y = 0.35; face.userData.noCollide = true; ns.add(face);
  add(ns, 'tủ đầu giường', nx, 0, nz);
  // ---- bàn học: mặt bàn, chân, laptop mở, chồng sách, cốc bút, ghế ----
  const desk = new THREE.Group(), dx = W / 2 - 0.45, dz = 0.6;
  const top = mesh(rb(0.7, 0.05, 1.4, 0.02), toon(0xd8c2a0)); top.position.y = 0.78; desk.add(top);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), toon(0x3a3f55), 0.006); l.position.set(a * 0.3, 0.38, b * 0.64); desk.add(l); });
  const lap = mesh(rb(0.32, 0.02, 0.24, 0.01), toon(0x9aa0aa), 0.006); lap.position.set(0, 0.815, 0.1); desk.add(lap);
  const scr = mesh(rb(0.02, 0.22, 0.32, 0.01), toon(0x9aa0aa), 0.006); scr.position.set(0.15, 0.93, 0.1); scr.rotation.z = 0.25; desk.add(scr);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshBasicMaterial({ color: night ? 0x6fb0ff : 0x9ac8ff })); glow.position.set(0.135, 0.93, 0.1); glow.rotation.set(0, -Math.PI / 2, 0.25); glow.userData.noCollide = true; desk.add(glow);
  ['#c8341c', '#2f6fb0', '#f2c14e', '#3f9a6a'].forEach((c, i) => { const b = mesh(rb(0.24, 0.05, 0.32, 0.01), toon(new THREE.Color(c).getHex()), 0.006); b.position.set(-0.05, 0.83 + i * 0.05, -0.42); b.rotation.y = (i % 2 ? 0.15 : -0.1); desk.add(b); });
  const cup = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 14), toon(0xe6e8ee)); cup.position.set(-0.18, 0.86, 0.45); desk.add(cup);
  [0xd8342f, 0x2f6fb0, 0x222222].forEach((c, i) => { const p = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), toon(c), 0.003); p.position.set(-0.18 + (i - 1) * 0.015, 0.94, 0.45); p.rotation.z = (i - 1) * 0.15; desk.add(p); });
  add(desk, 'bàn học', dx, 0, dz);
  const chair = new THREE.Group();
  const seat = mesh(rb(0.45, 0.06, 0.45, 0.03), toon(0x2b2f3a)); seat.position.y = 0.48; chair.add(seat);
  const back = mesh(rb(0.06, 0.5, 0.42, 0.03), toon(0x2b2f3a)); back.position.set(-0.22, 0.78, 0); chair.add(back);
  const post = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), toon(0x9aa0aa), 0.005); post.position.y = 0.26; chair.add(post);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, s = mesh(new THREE.BoxGeometry(0.3, 0.03, 0.04), toon(0x3a3f55), 0.004); s.position.set(Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15); s.rotation.y = -a; chair.add(s); }
  add(chair, 'ghế', dx - 0.6, 0, dz + 0.1);
  // ---- tủ áo, kệ, poster, thảm, bóng rổ, cặp ----
  const ward = mesh(rb(1.1, 2.1, 0.6, 0.03), toon(0xcfb894)); add(ward, 'tủ áo', W / 2 - 0.35, 1.05, -1.7);
  [-0.27, 0.27].forEach(z => { const h = mesh(new THREE.BoxGeometry(0.03, 0.18, 0.03), toon(0x3a3f55), 0.004); add(h, 'tủ áo', W / 2 - 0.66, 1.1, -1.7 + z * 0.3); });
  const shelf = mesh(new THREE.BoxGeometry(0.9, 0.04, 0.25), toon(0x7a5538)); add(shelf, 'kệ', -W / 2 + 0.2, 1.9, 1.3).rotation.y = Math.PI / 2;
  const trophy = mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.16, 12), toon(0xe0b43a)); add(trophy, 'cúp', -W / 2 + 0.2, 2.0, 1.1);
  const globe = mesh(new THREE.SphereGeometry(0.09, 16, 12), toon(0x3d8fd1)); add(globe, 'quả địa cầu', -W / 2 + 0.2, 2.02, 1.45);
  const postTex = canvasTex(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#3a1d5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { g.fillStyle = '#fff'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.fillStyle = '#e0884a'; g.beginPath(); g.arc(w * 0.6, h * 0.42, 60, 0, 7); g.fill();
    g.strokeStyle = '#f2d09a'; g.lineWidth = 6; g.beginPath(); g.ellipse(w * 0.6, h * 0.42, 100, 22, -0.3, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '900 44px "Arial Black"'; g.textAlign = 'center'; g.fillText(poster, w / 2, h - 34); });
  const pst = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), toon(0xffffff, { map: postTex })); pst.position.set(-W / 2 + 0.085, 1.85, -0.25); pst.rotation.y = Math.PI / 2; pst.userData.noCollide = true; S.scene.add(pst);
  const rugTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#c8b28a'; g.fillRect(0, 0, w, w); g.strokeStyle = '#8a4a3a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, w - 28); g.strokeStyle = '#3d6f8a'; g.lineWidth = 5; g.strokeRect(34, 34, w - 68, w - 68); });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), toon(0xffffff, { map: rugTex })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.006, 0.2); rug.userData.noCollide = true; S.scene.add(rug);
  const ball = mesh(new THREE.SphereGeometry(0.13, 18, 14), toon(0xe0702a, { map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#e0702a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }) }));
  add(ball, 'bóng rổ', W / 2 - 0.5, 0.13, 2.0);
  // ---- ánh sáng ----
  if (night) { S.hemi.color.set(0x4a5aa0); S.hemi.groundColor.set(0x241c34); S.hemi.intensity = 0.75;
    S.sun.color.set(0x9fb6ff); S.sun.intensity = 1.1; S.sun.position.set(1.1, 4, -8); S.sun.target.position.set(0, 0, 1); }
  else { S.hemi.color.set(0xdfe8ff); S.hemi.groundColor.set(0xb89a7a); S.hemi.intensity = 1.3; S.sun.color.set(0xfff0d8); S.sun.intensity = 2.2; S.sun.position.set(1.1, 5, -8); S.sun.target.position.set(0, 0, 1); }
  const lampL = new THREE.PointLight(0xffc77a, night ? 1.2 : 0, 4, 1.6); lampL.position.set(nx - 0.13, NT + 0.4, nz - 0.08); S.scene.add(lampL);
  return { W, D, H, nightstand: { x: nx, z: nz, top: NT }, lamp: lampL, bedTop: 0.72, props: { clock: clk, clockFace: face, ball, globe, trophy, chair, desk }, bed: { x: bx, z: bz, w: BW, l: BL }, window: { x: 1.1, z: -D / 2 } };
}
