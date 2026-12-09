// engine/sets/lop-hoc.js — BỐI CẢNH DÙNG CHUNG: lớp học Mỹ có mái kính lấy sáng (Westbrook High, lớp toán thầy Okafor).
// const R = await lopHoc(S, { view: '<ảnh phố ngoài cửa sổ>', board: ['...', '...'] })
// Phòng 10 × 9 m, trần 3,6 m; gốc toạ độ giữa sàn. Bảng đen ở tường trước (z = -4.5), học sinh ngồi nhìn về −z (rotation.y = π).
// Cửa sổ dọc tường phải (x = +5). Giếng trời kính giữa trần (x −1,6…1,6, z −2,2…2,2), R.skylight.crack(u) cho nứt kính 0–1.
// Bàn học sinh 4 cột × 3 hàng: R.seats[hàng][cột] = { x, z (tâm ghế), seatY, deskY, desk: {x, z} }. Ngồi: sitPose (engine/walk.js).
import { paintTex } from '../world.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const COLS = [-3.0, -1.0, 1.0, 3.0], ROWS = [-0.9, 1.0, 2.9];   // tâm ghế
export const SEAT_Y = 0.36, DESK_Y = 0.8, DESK_OFF = 0.64;              // ghế thấp vì chân nhân vật v8 ngắn (hông ngồi ≈ 0,6 m)

export async function lopHoc(S, { view = null, board = ['IF A TRAIN LEAVES CHICAGO', 'AT 60 MPH...', 'd = v · t'], wall = 0xe9dcc0 } = {}) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z) => { m.position.set(x, y, z); m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const W = 10, D = 9, H = 3.6;
  // ---- sàn gạch vinyl ô vuông, tường 2 màu có nẹp, trần tấm thạch cao ----
  const tile = canvasTex(512, 512, (g, w) => { const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = (i * 3 + j * 5) % 7; g.fillStyle = k === 0 ? '#b9c3c9' : k === 3 ? '#cfd6d2' : '#dfe3dc'; g.fillRect(i * s, j * s, s, s);
      for (let q = 0; q < 14; q++) { g.fillStyle = `rgba(90,100,105,${0.06 + rnd() * 0.08})`; g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 3, 2); } }
    g.strokeStyle = 'rgba(70,80,85,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }, [3, 3]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toon(0xffffff, { map: tile })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.ground = true; S.scene.add(floor);
  const paint = canvasTex(256, 256, (g, w) => { const c = new THREE.Color(wall); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, w);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,100,70,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * w, 2, 2); }
    g.fillStyle = '#7f9a8a'; g.fillRect(0, w * 0.72, w, w * 0.28); g.fillStyle = '#5f7a6a'; g.fillRect(0, w * 0.70, w, 6); }, [4, 1]);
  const wallM = toon(0xffffff, { map: paint });
  const wallBox = (w, h, d, x, y, z, rotY = 0) => { const m = mesh(new THREE.BoxGeometry(w, h, d), wallM); m.rotation.y = rotY; return add(m, 'tường', x, y, z); };
  wallBox(W, H, 0.15, 0, H / 2, -D / 2); wallBox(W, H, 0.15, 0, H / 2, D / 2); wallBox(0.15, H, D, -W / 2, H / 2, 0);
  // tường phải có 3 cửa sổ (z −2.8…−1.2, −0.8…0.8, 1.2…2.8; y 1.0–2.6)
  const WX = W / 2, wins = [-2, 0, 2];
  wallBox(0.15, 1.0, D, WX, 0.5, 0); wallBox(0.15, H - 2.6, D, WX, 2.6 + (H - 2.6) / 2, 0);
  [[-4.5, -2.8], [-1.2, -0.8], [0.8, 1.2], [2.8, 4.5]].forEach(([a, b]) => wallBox(0.15, 1.6, b - a, WX, 1.8, (a + b) / 2));
  const trim = toon(0xf4efe4), frameM = toon(0xdfe4ea);
  wins.forEach(zc => { const f = new THREE.Group();
    [[0.12, 1.7, 0, 1.8, -0.82], [0.12, 1.7, 0, 1.8, 0.82], [0.12, 0.1, 0, 2.62, 0], [0.12, 0.1, 0, 0.98, 0], [0.08, 1.6, 0, 1.8, 0], [0.08, 0.06, 0, 1.8, 0]].forEach(([dx, h, x, y, z], i) => {
      const m = mesh(new THREE.BoxGeometry(dx, h, i === 2 || i === 3 || i === 5 ? 1.7 : 0.1), frameM, 0.008); m.position.set(x, y, z); f.add(m); });
    const sill = mesh(new THREE.BoxGeometry(0.32, 0.06, 1.8), trim); sill.position.set(-0.12, 0.98, 0); f.add(sill);
    // rèm cuốn nửa trên
    const blind = mesh(rb(0.06, 0.5, 1.62, 0.02), toon(0xe8e2d2)); blind.position.set(-0.08, 2.32, 0); f.add(blind);
    add(f, 'cửa sổ', WX - 0.02, 0, zc); });
  if (view) { const tx = await paintTex(S, view); const out = new THREE.Mesh(new THREE.PlaneGeometry(22, 9), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
    out.position.set(WX + 5, 2.0, 0); out.rotation.y = -Math.PI / 2; out.userData.noCollide = true; out.userData.backdrop = true; S.scene.add(out); }
  // phào chân tường
  [[W, 0.14, 0.04, 0, 0.07, -D / 2 + 0.09, 0], [W, 0.14, 0.04, 0, 0.07, D / 2 - 0.09, 0], [D, 0.14, 0.04, -W / 2 + 0.09, 0.07, 0, Math.PI / 2], [D, 0.14, 0.04, WX - 0.09, 0.07, 0, Math.PI / 2]]
    .forEach(([a, b, c, x, y, z, r]) => { const m = mesh(new THREE.BoxGeometry(a, b, c), toon(0x5f6a62), 0.006); m.rotation.y = r; add(m, 'phào', x, y, z); });
  // ---- trần: tấm thạch cao + đèn huỳnh quang + GIẾNG TRỜI KÍNH ----
  const ceilTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#eeeeea'; g.fillRect(0, 0, w, w); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(150,150,140,${rnd() * 0.25})`; g.fillRect(rnd() * w, rnd() * w, 2, 2); }
    g.strokeStyle = '#b9bab2'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); }, [8, 7]);
  const SKX = 1.6, SKZ = 2.2, cM = toon(0xffffff, { map: ceilTex, side: THREE.DoubleSide });
  [[W, D / 2 - SKZ, 0, -(SKZ + (D / 2 - SKZ) / 2)], [W, D / 2 - SKZ, 0, SKZ + (D / 2 - SKZ) / 2], [W / 2 - SKX, 2 * SKZ, -(SKX + (W / 2 - SKX) / 2), 0], [W / 2 - SKX, 2 * SKZ, SKX + (W / 2 - SKX) / 2, 0]]
    .forEach(([w, d, x, z]) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cM); c.rotation.x = Math.PI / 2; c.position.set(x, H, z); c.userData.label = 'trần'; c.userData.noCollide = true; S.scene.add(c); });
  [-3.3, 3.3].forEach(x => [-2.8, 0, 2.8].forEach(z => { if (Math.abs(x) < SKX + 0.5 && Math.abs(z) < SKZ + 0.5) return;
    const l = mesh(rb(0.5, 0.06, 1.3, 0.02), toon(0xf4f4ee, { emissive: 0xfffbe8, emissiveIntensity: 0.55 }), 0.006); l.userData.noCollide = true; add(l, 'đèn trần', x, H - 0.04, z); }));
  // giếng trời: hộp giếng + khung nhôm 4 × 3 ô + kính xanh nhạt (nứt được) + bầu trời trên mái
  const well = new THREE.Group(), WH = 0.7, wellM = toon(0xf0f0ea);
  [[2 * SKX, WH, 0.08, 0, -SKZ], [2 * SKX, WH, 0.08, 0, SKZ], [0.08, WH, 2 * SKZ, -SKX, 0], [0.08, WH, 2 * SKZ, SKX, 0]].forEach(([a, b, c, x, z]) => { const m = mesh(new THREE.BoxGeometry(a, b, c), wellM, 0.006); m.position.set(x, H + WH / 2, z); well.add(m); });
  const alu = toon(0xb9c2cc);
  for (let i = 0; i <= 4; i++) { const m = mesh(new THREE.BoxGeometry(0.06, 0.08, 2 * SKZ), alu, 0.004); m.position.set(-SKX + i * (2 * SKX / 4), H + WH, 0); well.add(m); }
  for (let j = 0; j <= 3; j++) { const m = mesh(new THREE.BoxGeometry(2 * SKX, 0.08, 0.06), alu, 0.004); m.position.set(0, H + WH, -SKZ + j * (2 * SKZ / 3)); well.add(m); }
  well.traverse(o => { o.userData.noCollide = true; }); add(well, 'giếng trời', 0, 0, 0);
  const crackTex = canvasTex(1024, 1024, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round';
    const cx = w * 0.19, cy = w * 0.42;   // điểm vỡ ≈ trên bàn cột 1 hàng 1 (x −1, z 0,36)
    for (let k = 0; k < 22; k++) { let a = k / 22 * Math.PI * 2 + rnd() * 0.2, x = cx, y = cy; g.lineWidth = 5 - k % 3; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 9; s++) { a += (rnd() - 0.5) * 0.5; const L = 25 + rnd() * 45; x += Math.cos(a) * L; y += Math.sin(a) * L; g.lineTo(x, y); } g.stroke(); }
    for (let r = 50; r < 400; r += 60 + rnd() * 40) { g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, rr = r * (0.85 + rnd() * 0.3); g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
    g.fillStyle = 'rgba(20,30,40,.9)'; g.beginPath(); g.arc(cx, cy, 38, 0, 7); g.fill(); });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * SKX, 2 * SKZ), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
  glass.rotation.x = Math.PI / 2; glass.position.set(0, H + WH - 0.01, 0); glass.userData.noCollide = true; glass.userData.label = 'kính'; S.scene.add(glass);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(2 * SKX, 2 * SKZ), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  crack.rotation.x = Math.PI / 2; crack.position.set(0, H + WH - 0.02, 0); crack.userData.noCollide = true; S.scene.add(crack);
  const skyTop = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: 0x7fb6ee, fog: false, side: THREE.DoubleSide }));
  skyTop.rotation.x = Math.PI / 2; skyTop.position.set(0, H + WH + 1.5, 0); skyTop.userData.noCollide = true; skyTop.userData.backdrop = true; S.scene.add(skyTop);
  const sunBeam = new THREE.Mesh(new THREE.CylinderGeometry(SKX * 0.9, SKX * 1.25, H, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3cf, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  sunBeam.rotation.y = Math.PI / 4; sunBeam.scale.z = SKZ / SKX; sunBeam.position.set(0, H / 2, 0); sunBeam.userData.noCollide = true; S.scene.add(sunBeam);
  // ---- bảng đen + chữ phấn + máng phấn; bàn giáo viên; đồng hồ; poster; kệ sách; cờ ----
  const boardTex = canvasTex(1400, 500, (g, w, h) => { g.fillStyle = '#26473a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.04})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 80 + rnd() * 120, 18, rnd(), 0, 7); g.fill(); }
    g.fillStyle = 'rgba(245,245,235,.92)'; g.font = '700 54px "Chalkboard SE", "Comic Sans MS", cursive';
    board.forEach((s, i) => g.fillText(s, 60, 110 + i * 92));
    g.strokeStyle = 'rgba(245,245,235,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(980, 360); g.lineTo(1300, 360); g.moveTo(980, 360); g.lineTo(980, 120); g.stroke();
    g.beginPath(); g.moveTo(990, 340); g.quadraticCurveTo(1100, 320, 1150, 220); g.lineTo(1280, 150); g.stroke();
    g.font = '700 40px "Chalkboard SE", cursive'; g.fillText('t', 1290, 400); g.fillText('d', 940, 130); g.fillText('MON · PAGE 42', 60, h - 30); });
  const bd = new THREE.Group();
  const bframe = mesh(rb(5.2, 1.9, 0.08, 0.02), toon(0x8a6a48)); bd.add(bframe);
  const bface = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.72), toon(0xffffff, { map: boardTex })); bface.position.z = 0.045; bface.userData.noCollide = true; bd.add(bface);
  const tray = mesh(rb(5.0, 0.05, 0.16, 0.01), toon(0x8a6a48)); tray.position.set(0, -0.96, 0.08); bd.add(tray);
  [[-1.2, 0xffffff], [-1.05, 0xf2c14e], [0.8, 0xffffff]].forEach(([x, c]) => { const ch = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 6), toon(c), 0.003); ch.rotation.z = Math.PI / 2; ch.position.set(x, -0.92, 0.1); bd.add(ch); });
  const eraser = mesh(rb(0.18, 0.05, 0.07, 0.01), toon(0x3a3f55)); eraser.position.set(1.4, -0.91, 0.1); bd.add(eraser);
  add(bd, 'bảng', 0, 1.85, -D / 2 + 0.1);
  const td = new THREE.Group();
  const tdt = mesh(rb(1.7, 0.06, 0.8, 0.02), toon(0x7a5538)); tdt.position.y = 0.9; td.add(tdt);
  const tdb = mesh(rb(1.6, 0.82, 0.06, 0.02), toon(0x6a4a30)); tdb.position.set(0, 0.44, 0.34); td.add(tdb);
  [[-0.78, 0], [0.78, 0]].forEach(([x]) => { const s = mesh(rb(0.06, 0.88, 0.74, 0.02), toon(0x6a4a30)); s.position.set(x, 0.44, 0); td.add(s); });
  ['#2f6fb0', '#c8341c', '#3f9a6a'].forEach((c, i) => { const b = mesh(rb(0.3, 0.06, 0.4, 0.01), toon(new THREE.Color(c).getHex()), 0.005); b.position.set(-0.5, 0.96 + i * 0.06, -0.05); b.rotation.y = i * 0.12; td.add(b); });
  const apple = mesh(new THREE.SphereGeometry(0.07, 16, 12), toon(0xd8342f)); apple.position.set(0.55, 1.0, 0.1); td.add(apple);
  const stem = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.05, 5), toon(0x4a3220), 0.002); stem.position.set(0.55, 1.08, 0.1); td.add(stem);
  const mug = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 14), toon(0xf2f2ee)); mug.position.set(0.2, 0.99, -0.15); td.add(mug);
  const lapB = mesh(rb(0.36, 0.02, 0.26, 0.01), toon(0x9aa0aa), 0.004); lapB.position.set(0.15, 0.94, 0.15); td.add(lapB);
  add(td, 'bàn giáo viên', -3.0, 0, -3.2);
  const clkTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 10; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 4 : 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); g.stroke(); }
    const hand = (a, L, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
    hand(-0.05, 60, 10); hand(-0.21, 92, 6); g.fillStyle = '#c8341c'; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill(); });   // 11:58
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), toon(0xffffff, { map: clkTex })); clock.position.set(3.3, 2.95, -D / 2 + 0.09); clock.userData.noCollide = true; clock.userData.label = 'đồng hồ'; S.scene.add(clock);
  const posterTex = (title, draw) => canvasTex(256, 340, (g, w, h) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1420'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#1b1420'; g.font = '900 26px "Arial Black"'; g.textAlign = 'center'; g.fillText(title, w / 2, 44); draw(g, w, h); });
  const posters = [
    ['SOLAR SYSTEM', (g, w) => { g.fillStyle = '#f2b13a'; g.beginPath(); g.arc(20, 190, 60, 0, 7); g.fill(); ['#9a8a7a', '#e0b070', '#3d8fd1', '#c8502a', '#d8a868', '#e8d09a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(95 + i * 26, 190, 6 + (i > 3 ? 8 : 3), 0, 7); g.fill(); }); }],
    ['Fg = G·m1·m2/r²', (g, w, h) => { g.fillStyle = '#2f6fb0'; g.beginPath(); g.arc(80, 180, 40, 0, 7); g.fill(); g.fillStyle = '#c8341c'; g.beginPath(); g.arc(185, 210, 22, 0, 7); g.fill(); g.strokeStyle = '#1b1420'; g.lineWidth = 4; g.beginPath(); g.moveTo(122, 190); g.lineTo(160, 204); g.stroke(); }],
    ['MATH IS FUN', (g, w) => { g.fillStyle = '#3f9a6a'; g.font = '900 70px "Arial Black"'; g.textAlign = 'center'; g.fillText('π', w / 2, 170); g.fillStyle = '#c8341c'; g.fillText('∑ √', w / 2, 270); }],
  ];
  posters.forEach(([t, d], i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.93), toon(0xffffff, { map: posterTex(t, d) })); p.position.set(-W / 2 + 0.085, 2.1, -2.6 + i * 1.6); p.rotation.y = Math.PI / 2; p.userData.noCollide = true; S.scene.add(p); });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), toon(0xffffff, { map: canvasTex(120, 76, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.42, h * 0.54); }) }));
  flag.position.set(-4.6, 2.9, -D / 2 + 0.1); flag.userData.noCollide = true; S.scene.add(flag);
  // kệ sách sau lớp + quả địa cầu
  const shelf = new THREE.Group();
  const sb = mesh(rb(2.4, 1.3, 0.42, 0.02), toon(0x8a6a48)); sb.position.y = 0.65; shelf.add(sb);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const c = ['#c8341c', '#2f6fb0', '#f2c14e', '#3f9a6a', '#7a5cc8', '#e07a3a'][(i + r * 3) % 6], h = 0.26 + ((i * 7 + r) % 5) * 0.03;
    const b = mesh(rb(0.12, h, 0.3, 0.01), toon(new THREE.Color(c).getHex()), 0.004); b.position.set(-1.05 + i * 0.155, 0.36 + r * 0.55 + h / 2 - 0.13, 0.1); shelf.add(b); }
  const gl = mesh(new THREE.SphereGeometry(0.16, 20, 14), toon(0x3d8fd1)); gl.position.set(0.7, 1.52, 0); shelf.add(gl);
  const gst = mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.08, 12), toon(0x3a3f55)); gst.position.set(0.7, 1.34, 0); shelf.add(gst);
  add(shelf, 'kệ sách', -2.6, 0, D / 2 - 0.3).rotation.y = Math.PI;
  // ---- bàn + ghế học sinh ----
  const deskTopM = toon(0xd9c3a0), metal = toon(0x5a6270), seatM = toon(0x2f6fb0);
  const seats = ROWS.map(z => COLS.map(x => {
    const dz = z - DESK_OFF, desk = new THREE.Group();
    const top = mesh(rb(1.1, 0.045, 0.62, 0.02), deskTopM); top.position.y = DESK_Y - 0.022; desk.add(top);
    const box = mesh(rb(1.0, 0.12, 0.5, 0.02), metal); box.position.set(0, DESK_Y - 0.11, -0.04); desk.add(box);   // hộc bàn
    [[-0.5, -0.26], [0.5, -0.26], [-0.5, 0.26], [0.5, 0.26]].forEach(([a, b]) => { const l = mesh(new THREE.CylinderGeometry(0.018, 0.018, DESK_Y - 0.05, 8), metal, 0.004); l.position.set(a, (DESK_Y - 0.05) / 2, b); desk.add(l); });
    add(desk, 'bàn học', x, 0, dz);
    const ch = new THREE.Group();
    const seat = mesh(rb(0.5, 0.05, 0.46, 0.02), seatM); seat.position.y = SEAT_Y - 0.025; ch.add(seat);
    const back = mesh(rb(0.48, 0.34, 0.04, 0.02), seatM); back.position.set(0, SEAT_Y + 0.42, 0.27); back.rotation.x = -0.08; ch.add(back);
    [[-0.22, 0.24], [0.22, 0.24]].forEach(([a, b]) => { const p = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 6), metal, 0.003); p.position.set(a, SEAT_Y + 0.21, b); ch.add(p); });
    [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.2], [0.21, 0.2]].forEach(([a, b]) => { const l = mesh(new THREE.CylinderGeometry(0.014, 0.014, SEAT_Y - 0.05, 6), metal, 0.003); l.position.set(a, (SEAT_Y - 0.05) / 2, b); ch.add(l); });
    add(ch, 'ghế', x, 0, z);
    return { x, z, seatY: SEAT_Y, deskY: DESK_Y, desk: { x, z: dz }, deskObj: desk, chair: ch };
  }));
  // đồ trên bàn: vở, bút, sách — rải theo hạt giống (phim tự thêm đồ riêng cho bàn nhân vật chính)
  const stuff = (s, k) => { const g = new THREE.Group();
    const nb = mesh(rb(0.3, 0.015, 0.22, 0.005), toon([0xf2f2ee, 0xf2e2a0, 0xd8e8f8][k % 3]), 0.003); nb.position.set(-0.15 + (k % 2) * 0.25, DESK_Y + 0.008, 0.05); nb.rotation.y = (k % 3 - 1) * 0.2; g.add(nb);
    const pen = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 6), toon([0x2f6fb0, 0xc8341c, 0x222222][k % 3]), 0.002); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(0.25 - (k % 2) * 0.3, DESK_Y + 0.01, -0.12); g.add(pen);
    if (k % 2) { const bk = mesh(rb(0.24, 0.05, 0.32, 0.01), toon([0x3f9a6a, 0x7a5cc8, 0xe07a3a][k % 3]), 0.004); bk.position.set(0.3, DESK_Y + 0.025, -0.05); g.add(bk); }
    g.traverse(o => { o.userData.noCollide = true; }); add(g, 'đồ trên bàn', s.desk.x, 0, s.desk.z); };
  seats.flat().forEach((s, k) => stuff(s, k));
  // ---- ánh sáng: nắng trưa rọi qua giếng trời + cửa sổ ----
  S.hemi.color.set(0xeef2ff); S.hemi.groundColor.set(0xb8a888); S.hemi.intensity = 1.25;
  S.sun.color.set(0xfff2d8); S.sun.intensity = 2.0; S.sun.position.set(4, 14, 3); S.sun.target.position.set(0, 0, 0);
  const fill = new THREE.PointLight(0xfff6e6, 1.2, 9, 1.4); fill.position.set(0, 3.2, 0); S.scene.add(fill);
  return { W, D, H, seats, skylight: { y: H + WH, SKX, SKZ, glass, crackMesh: crack, crack(u) { crack.material.opacity = u; } }, teacherDesk: { x: -3.0, z: -3.2 }, board: { x: 0, z: -D / 2 + 0.15 } };
}
