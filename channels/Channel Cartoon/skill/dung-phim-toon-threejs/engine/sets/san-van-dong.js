// engine/sets/san-van-dong.js — BỐI CẢNH DÙNG CHUNG: sân vận động thành phố về đêm, Lễ hội Đèn Mùa Đông (ED P1 s09).
// const R = await sanVanDong(S, { backdrop: '<ảnh Codex>' })
// BẢN ĐỒ: sân cỏ x −30…30, z −4…30 (tâm sân z 13); đường chạy quanh. KHÁN ĐÀI CHÍNH phía −z: tường trước cao 1,0 ở z −6;
//   hàng r (0…13): mặt bậc cao R.rowY(r) = 1,0 + 0,5r, chạy z từ R.rowZ(r) = −6 − 0,9r lùi 0,9 m; dài x −24…24; lối bậc thang ở x = ±4,4 và ±14.
//   Ngồi: R.seat(r, x) → { x, y, z, h } — gốc người ĐẶT Ở y (mặt bậc r, chân đặt), mông trên bậc r+1 (sitPose(S, p, h)), mặt hướng +z (rot 0).
// KHÁN ĐÀI KHÁCH phía +z (z 32 → 40, chỉ đám đông khối). 4 cột đèn ở góc (x ±29, z −19 / 37). Đèn dây vắt ngang trước khán đài chính.
// Ban nhạc trường trên sân (z ≈ 8), xe ca cao nóng ở x −10, z −4,2. Cổng sân (lối Kai chạy vào) ở góc x −30, z 8.
// HỒ CHỨA sau khán đài chính (z −30 → −70): cột nước bắn lên nhìn thấy qua mép khán đài.
// R.power(p, t): 1 = đèn sân sáng, 0 = mất điện (giữ ánh trăng). R.crowd.set(fn) — fn(i, seat) → [dy, lean, armsUp, turn, hatFly] cho đám đông khối (null = ẩn); R.crowd.hide(seat => bool) chừa chỗ cho người thật.
// R.flash(k, t): đèn pin điện thoại bật dần trên khán đài (0 → 1). R.groundAt(x, z) = mặt bậc/sân.
import { backdrop, stall } from '../world.js';
import { particles, glowTex, markFx } from '../fx.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function sanVanDong(S, { backdrop: bg = null, rows = 14 } = {}) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const lab = (m, label) => { m.traverse(o => { o.userData.label = label; }); return m; };
  const bd = bg ? await backdrop(S, bg, { horizon: 0.25, copies: 2, eyeY: -2, radius: 90, rot: 0, fadeTop: 0.1 }) : null;
  const rowY = r => 1.0 + 0.5 * r, rowZ = r => -6 - 0.9 * r, X0 = -24, X1 = 24;
  const AISLE = [-14, -4.4, 4.4, 14];
  // ---------------- SÂN CỎ + ĐƯỜNG CHẠY ----------------
  const fieldT = canvasTex(1024, 512, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3f7a3a' : '#468642'; g.fillRect(i * w / 12, 0, w / 12, h); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${20 + rnd() * 40},${70 + rnd() * 50},${30 + rnd() * 30},.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 4); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.strokeRect(40, 30, w - 80, h - 60); for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(40 + i * (w - 80) / 10, 30); g.lineTo(40 + i * (w - 80) / 10, h - 30); g.stroke(); }
    g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 54px Arial Black, sans-serif'; g.textAlign = 'center'; g.fillText('WESTBROOK', w / 2, h / 2 + 140); });
  const field = new THREE.Mesh(new THREE.PlaneGeometry(56, 30), toon(0xffffff, { map: fieldT })); field.rotation.x = -Math.PI / 2; field.position.set(0, 0.01, 13); field.userData.ground = true; S.scene.add(field);
  const trackT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#9a4a36'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 1; k < 6; k++) g.fillRect(0, k * h / 6, w, 1.5); }, [8, 1]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon(0x3a3438)); ground.rotation.x = -Math.PI / 2; ground.userData.ground = true; S.scene.add(ground);
  [[0, -3.6, 66, 4.6, 0], [0, 29.6, 66, 4.6, 0], [-31.2, 13, 30, 4.6, Math.PI / 2], [31.2, 13, 30, 4.6, Math.PI / 2]].forEach(([x, z, w, d, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(0xffffff, { map: trackT })); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(x, 0.012, z); m.userData.ground = true; S.scene.add(m); });
  // ---------------- KHÁN ĐÀI CHÍNH ----------------
  const stand = new THREE.Group();
  const concT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#9a9aa4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(40,40,50,${rnd() * 0.15})`; g.fillRect(rnd() * w, rnd() * h, 3, 2); } g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, w, 4); }, [12, 1]);
  const benchCol = [0x2f5fa8, 0x2a5298];
  for (let r = 0; r < rows; r++) {
    const step = mesh(new THREE.BoxGeometry(X1 - X0, rowY(r), 0.9), toon(0xffffff, { map: concT }), 0.02); step.position.set(0, rowY(r) / 2, rowZ(r) - 0.45); stand.add(step);
    const plank = mesh(new THREE.BoxGeometry(X1 - X0, 0.05, 0.32), toon(benchCol[r % 2]), 0.006); plank.position.set(0, rowY(r) + 0.025, rowZ(r) - 0.2); stand.add(plank);   // ghế nhựa xanh (mép trước bậc)
  }
  const top = rowY(rows - 1);
  const back = mesh(new THREE.BoxGeometry(X1 - X0 + 1, 2.2, 0.5), toon(0x6a6a78), 0.03); back.position.set(0, top + 1.1, rowZ(rows - 1) - 1.15); stand.add(back);
  [-1, 1].forEach(s => { const side = mesh(new THREE.BoxGeometry(0.5, top + 2.2, 0.9 * rows + 1.2), toon(0x7a7a88), 0.03); side.position.set(s * (X1 + 0.25), (top + 2.2) / 2, -6 - 0.45 * rows - 0.3); stand.add(side); });
  // tường trước + băng rôn lễ hội
  const banT = canvasTex(1024, 96, (g, w, h) => { g.fillStyle = '#1a2a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd86a'; g.font = 'bold 58px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('❄  WESTBROOK WINTER LIGHTS FESTIVAL  ❄', w / 2, 70); });
  const front = mesh(new THREE.BoxGeometry(X1 - X0 + 1, 1.0, 0.3), toon(0x5a5a68), 0.02); front.position.set(0, 0.5, -5.85); stand.add(front);
  const ban = mesh(new THREE.PlaneGeometry(22, 0.8), toon(0xffffff, { map: banT }), 0.004); ban.position.set(0, 0.55, -5.69); stand.add(ban);
  // lan can lối bậc thang
  AISLE.forEach(ax => { for (let r = 0; r < rows; r += 1) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), toon(0xd8d8e0), 0.004); p.position.set(ax + 0.45, rowY(r) + 0.45, rowZ(r) - 0.45); stand.add(p); }
    const rl = mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(0.9 * rows, 0.5 * rows), 6), toon(0xd8d8e0), 0.004); rl.position.set(ax + 0.45, rowY(rows / 2) + 0.9, rowZ(rows / 2) - 0.45); rl.rotation.x = Math.PI / 2 - Math.atan2(0.5, 0.9); stand.add(rl); });
  // phòng bình luận trên đỉnh
  const box = new THREE.Group(); const bx = mesh(rb(9, 3, 3.2, 0.1), toon(0xe8e4dc), 0.03); bx.position.y = 1.5; box.add(bx);
  const gl = mesh(new THREE.BoxGeometry(8.2, 1.2, 0.1), toon(0x2a3a5a, { emissive: 0xffd88a, emissiveIntensity: 0.6 }), 0.004); gl.position.set(0, 1.8, 1.62); box.add(gl);
  const sp = mesh(new THREE.BoxGeometry(1.0, 0.6, 0.6), toon(0x2a2a32), 0.01); sp.position.set(3.2, 3.4, 1.0); box.add(sp);
  box.position.set(0, top + 2.2, rowZ(rows - 1) - 1.8); stand.add(box);
  lab(stand, 'khán đài'); S.scene.add(stand);
  // ---------------- KHÁN ĐÀI KHÁCH (+z) ----------------
  const stand2 = new THREE.Group();
  for (let r = 0; r < 9; r++) { const step = mesh(new THREE.BoxGeometry(50, 1.0 + 0.5 * r, 0.9), toon(0xffffff, { map: concT }), 0.02); step.position.set(0, (1.0 + 0.5 * r) / 2, 32.45 + 0.9 * r); stand2.add(step);
    const plank = mesh(new THREE.BoxGeometry(50, 0.05, 0.32), toon(0xc84a3a), 0.006); plank.position.set(0, 1.025 + 0.5 * r, 32.2 + 0.9 * r); stand2.add(plank); }
  const back2 = mesh(new THREE.BoxGeometry(51, 2.0, 0.5), toon(0x6a6a78), 0.03); back2.position.set(0, 6.0, 40.6); stand2.add(back2);
  // bảng tỷ số / bảng đếm ngược
  const sbT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#101018'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd86a'; g.font = 'bold 44px Arial Black'; g.textAlign = 'center'; g.fillText('WINTER LIGHTS', w / 2, 70);
    g.fillStyle = '#7ff0ff'; g.font = 'bold 72px monospace'; g.fillText('00:10:00', w / 2, 170); g.fillStyle = '#e8e8f0'; g.font = 'bold 26px Arial'; g.fillText('COUNTDOWN TO LIGHTS ON', w / 2, 225); });
  const sb = new THREE.Group(); const sbF = mesh(rb(10.5, 5.6, 0.6, 0.12), toon(0x2a2a34), 0.03); sb.add(sbF);
  const sbS = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.8), toon(0xffffff, { map: sbT, emissive: 0xffffff, emissiveMap: sbT, emissiveIntensity: 0.9 })); sbS.position.z = -0.31; sbS.rotation.y = Math.PI; sb.add(sbS);
  [-3.5, 3.5].forEach(x => { const l = mesh(new THREE.BoxGeometry(0.5, 7, 0.5), toon(0x3a3a44), 0.02); l.position.set(x, -5.5, 0); sb.add(l); });
  sb.position.set(0, 12.8, 41.2); stand2.add(sb);
  lab(stand2, 'khán đài khách'); S.scene.add(stand2);
  // ---------------- CỘT ĐÈN ----------------
  const lampMats = [];
  const towers = [[-29, -19], [29, -19], [-29, 37], [29, 37]].map(([x, z]) => { const g = new THREE.Group();
    const pole = mesh(new THREE.CylinderGeometry(0.35, 0.55, 22, 10), toon(0x8a8a94), 0.02); pole.position.y = 11; g.add(pole);
    const frame = mesh(rb(6, 3.4, 0.5, 0.06), toon(0x3a3a44), 0.02); frame.position.y = 23.5; g.add(frame);
    const lm = toon(0xfff6d8, { emissive: 0xfff2c8, emissiveIntensity: 1.4 }); lampMats.push(lm);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const l = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.25, 14), lm, 0.006); l.rotation.x = Math.PI / 2; l.position.set(-2.1 + i * 1.4, 22.5 + j * 1.0, 0.3); g.add(l); }
    g.position.set(x, 0, z); g.lookAt(0, 0, 13); g.rotation.x = 0; g.rotation.z = 0; lab(g, 'cột đèn'); S.scene.add(g); return g; });
  const glowS = towers.map(tw => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(255,246,220,1)'), color: 0xfff2d0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    s.scale.setScalar(16); s.position.copy(tw.position).add(new THREE.Vector3(0, 23.5, 0)); markFx(s); S.scene.add(s); return s; });
  const spots = towers.map(tw => { const L = new THREE.SpotLight(0xfff0d8, 900, 120, 0.7, 0.5, 1.6); L.position.copy(tw.position).add(new THREE.Vector3(0, 23, 0)); L.target.position.set(tw.position.x * 0.3, 0, tw.position.z > 13 ? -4 : 22); S.scene.add(L, L.target); return L; });
  // ---------------- ĐÈN DÂY (vắt từ cột trước khán đài ra cột ven sân) ----------------
  const bulbs = []; const BC = [0xff5a5a, 0xffd25a, 0x5affa0, 0x5ac8ff, 0xff8af0];
  const poleXs = [-22, -11, 0, 11, 22];
  poleXs.forEach(x => { const p = mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.5, 8), toon(0x3a3a44), 0.004); p.position.set(x, 3.25, -2.0); lab(p, 'cột đèn dây'); S.scene.add(p); });
  for (let k = 0; k < poleXs.length - 1; k++) for (let i = 0; i <= 18; i++) { const u = i / 18, x = poleXs[k] + (poleXs[k + 1] - poleXs[k]) * u, y = 6.4 - 1.4 * Math.sin(Math.PI * u); bulbs.push([x, y, -2.0, BC[(k * 19 + i) % 5]]); }
  for (let k = 0; k < poleXs.length; k++) for (let i = 1; i < 14; i++) { const u = i / 14, y = 6.4 + (rowY(rows - 1) + 3.5 - 6.4) * u - 1.2 * Math.sin(Math.PI * u), z = -2.0 + (rowZ(rows - 1) + 0.5) * u; bulbs.push([poleXs[k] * (1 - 0.1 * u), y, z, BC[(k * 13 + i) % 5]]); }
  const bulbG = new THREE.SphereGeometry(0.11, 8, 6), bulbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const bulbI = new THREE.InstancedMesh(bulbG, bulbM, bulbs.length); const m4 = new THREE.Matrix4();
  bulbs.forEach(([x, y, z, c], i) => { m4.makeTranslation(x, y, z); bulbI.setMatrixAt(i, m4); bulbI.setColorAt(i, new THREE.Color(c)); }); markFx(bulbI); bulbI.frustumCulled = false; S.scene.add(bulbI);
  const bulbGlow = particles(S, bulbs.length, { color: 0xffffff, size: 0.55 });
  const wire = new THREE.LineBasicMaterial({ color: 0x1a1a22 });
  // ---------------- XE CA CAO ----------------
  const cocoa = stall(S, -10, -4.2, 0, 1, 0x8a4a2a);
  const csT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a3a1a'; g.font = 'bold 34px Arial Black'; g.textAlign = 'center'; g.fillText('HOT COCOA', w / 2, 46); });
  const cs = mesh(new THREE.PlaneGeometry(1.8, 0.42), toon(0xffffff, { map: csT }), 0.004); cs.position.set(-10, 2.45, -3.62); cs.rotation.x = -0.15; lab(cs, 'sạp hàng'); S.scene.add(cs);
  // ---------------- HỒ CHỨA sau khán đài ----------------
  const water = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), toon(0x1a3a6a, { emissive: 0x0a1a3a, emissiveIntensity: 0.4 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -48); water.userData.ground = true; S.scene.add(water);
  // ---------------- ĐÁM ĐÔNG KHỐI (instanced) ----------------
  const seats = [];
  for (let r = 0; r < rows - 1; r++) for (let x = X0 + 0.5; x < X1 - 0.4; x += 0.62) { if (AISLE.some(a => Math.abs(x - a - 0.2) < 0.75)) continue; seats.push({ side: 0, r, x: x + (rnd() - 0.5) * 0.12, y: rowY(r), z: rowZ(r) - 1.05 }); }
  for (let r = 0; r < 8; r++) for (let x = -24.5; x < 24.5; x += 0.66) seats.push({ side: 1, r, x: x + (rnd() - 0.5) * 0.12, y: 1.0 + 0.5 * r, z: 33.35 + 0.9 * r });
  const CC = [0x5fb3e6, 0xe6c84a, 0x7a5cc8, 0xd8543a, 0x3a8a5a, 0xf2a0b8, 0x4a4a5a, 0xc8a06a, 0x2f6fd0, 0xe8e2d0, 0xc83a3a, 0x2a7a8a];
  const HC = [0x2a1a10, 0x5a3a22, 0x101010, 0xc89a50, 0x8a3a1a];
  const SK = [0xf6d4b8, 0xe8b894, 0xc88a5a, 0x8a5a3a, 0xf8e0cc];
  const N = seats.length;
  const torsoG = new RoundedBoxGeometry(0.42, 0.62, 0.3, 2, 0.12), headG = new THREE.SphereGeometry(0.25, 12, 10), hatG = new THREE.CylinderGeometry(0.17, 0.23, 0.16, 10), armG = new RoundedBoxGeometry(0.1, 0.5, 0.1, 2, 0.045);
  const torsoI = new THREE.InstancedMesh(torsoG, toon(0xffffff), N), headI = new THREE.InstancedMesh(headG, toon(0xffffff), N), hatI = new THREE.InstancedMesh(hatG, toon(0xffffff), N), armI = new THREE.InstancedMesh(armG, toon(0xffffff), N * 2);
  const hidden = new Set();
  seats.forEach((s, i) => { const h = k => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; s.h = h;
    torsoI.setColorAt(i, new THREE.Color(CC[Math.floor(h(1) * CC.length)])); headI.setColorAt(i, new THREE.Color(SK[Math.floor(h(2) * SK.length)]));
    hatI.setColorAt(i, new THREE.Color(h(3) > 0.45 ? [0xd8343a, 0xffffff, 0x2f6fd0, 0x3a8a5a, 0xffd25a][Math.floor(h(4) * 5)] : HC[Math.floor(h(5) * HC.length)]));
    const ac = new THREE.Color(CC[Math.floor(h(1) * CC.length)]); armI.setColorAt(i * 2, ac); armI.setColorAt(i * 2 + 1, ac); });
  [torsoI, headI, hatI, armI].forEach(m => { m.instanceColor.needsUpdate = true; m.frustumCulled = false; m.traverse(o => { o.userData.noCollide = true; o.userData.label = 'đám đông'; }); S.scene.add(m); });
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  const crowd = { seats, hide(fn) { seats.forEach((s, i) => { if (fn(s)) hidden.add(i); }); },
    set(fn) { seats.forEach((s, i) => { const o = hidden.has(i) ? null : fn(i, s); const ry = s.side ? Math.PI : 0, dir = s.side ? -1 : 1;
      if (!o) { sc.setScalar(0.0001); m4.compose(ps.set(0, -50, 0), q, sc); [torsoI, headI, hatI].forEach(m => m.setMatrixAt(i, m4)); armI.setMatrixAt(i * 2, m4); armI.setMatrixAt(i * 2 + 1, m4); return; }
      const [dy = 0, lean = 0, up = 0, turn = 0, hf = 0] = o, k = 0.9 + 0.2 * s.h(7), base = s.y + 0.5 + dy;
      e.set(lean * dir, ry + turn, 0); q.setFromEuler(e); sc.set(k, k, k);
      m4.compose(ps.set(s.x, base + 0.31 * k, s.z), q, sc); torsoI.setMatrixAt(i, m4);
      m4.compose(ps.set(s.x, base + 0.86 * k + lean * 0.1, s.z + dir * lean * 0.35), q, sc); headI.setMatrixAt(i, m4);
      if (hf > 0) { e.set(hf * 7 * s.h(11), hf * 5, hf * 4); q.setFromEuler(e); }   // mũ len bị sóng xung kích thổi bay (hf 0 → 1)
      m4.compose(ps.set(s.x + hf * (s.h(12) - 0.5) * 3, base + 1.1 * k + lean * 0.1 + hf * (2.5 + 2 * s.h(13)) - hf * hf * 3.5, s.z + dir * lean * 0.38 - hf * 4), q, sc.set(s.h(3) > 0.45 ? k : 0.0001, k, k)); hatI.setMatrixAt(i, m4);
      [-1, 1].forEach((sd, j) => { const u = Math.max(0, Math.min(1, up * (j ? 1 : 0.85 + 0.3 * s.h(8)))); e.set(-(0.25 + 2.6 * u) * dir, ry + turn, sd * (0.15 + 0.25 * u)); q.setFromEuler(e); sc.setScalar(k);
        m4.compose(ps.set(s.x + sd * 0.27 * k, base + (0.55 + 0.25 * u) * k, s.z + dir * 0.06 * (1 - u)), q, sc); armI.setMatrixAt(i * 2 + j, m4); });
    }); [torsoI, headI, hatI, armI].forEach(m => { m.instanceMatrix.needsUpdate = true; }); } };
  // đèn pin điện thoại trên khán đài (sprite cộng sáng)
  const flashP = particles(S, Math.min(N, 900), { color: 0xffffff, size: 0.7 });
  // ---------------- ÁNH SÁNG ----------------
  const moon = new THREE.DirectionalLight(0x8aa0e0, 0.9); moon.position.set(-30, 50, 40); S.scene.add(moon);
  const amb = new THREE.HemisphereLight(0x5a6aa8, 0x2a2430, 0.9); S.scene.add(amb);
  const fieldFill = new THREE.DirectionalLight(0xfff0dc, 1.6); fieldFill.position.set(5, 30, 30); fieldFill.target.position.set(0, 0, -8); S.scene.add(fieldFill, fieldFill.target);
  const powerState = { p: 1 };
  function power(p, t = 0) { powerState.p = p; lampMats.forEach(m => { m.emissiveIntensity = 1.4 * p; m.color.setScalar(0.3 + 0.7 * p); });
    glowS.forEach(s => { s.material.opacity = p; s.visible = p > 0.01; }); spots.forEach(L => { L.intensity = 900 * p; }); fieldFill.intensity = 1.6 * p + 0.15; amb.intensity = 0.55 + 0.35 * p;
    if (sbS.material) sbS.material.emissiveIntensity = 0.9 * p; gl.traverse(o => { if (o.material?.emissive) o.material.emissiveIntensity = 0.6 * p; }); bulbI.visible = p > 0.01; }
  function lights(t, k = 1) { const n = bulbs.length;
    bulbGlow.set(i => { const [x, y, z] = bulbs[i]; const tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); return [x, y, z, k * powerState.p * tw * 0.7]; });
    bulbGlow.pts.material.color.set(0xfff0c0); }
  function flash(k, t) { const n = flashP.n ?? Math.min(N, 900);
    flashP.set(i => { const s = seats[(i * 7) % N]; if (!s || hidden.has((i * 7) % N)) return [0, -60, 0, 0]; const on = k * 1.25 - s.h(9) * 1.0; if (on <= 0) return [0, -60, 0, 0];
      const dir = s.side ? -1 : 1; return [s.x + 0.25, s.y + 1.45 + 0.06 * Math.sin(t * 2 + i), s.z + dir * 0.25, Math.min(1, on * 3) * (0.75 + 0.25 * Math.sin(t * 7 + i))]; }); }
  const groundAt = (x, z) => { if (x > X0 && x < X1 && z < -6 && z > rowZ(rows - 1) - 0.9) { const r = Math.min(rows - 1, Math.floor((-6 - z) / 0.9)); return rowY(r); } return 0; };
  const seat = (r, x) => ({ x, y: rowY(r), z: rowZ(r) - 1.05, h: 0.5 });
  return { bd, groundAt, rowY, rowZ, seat, rows, AISLE, crowd, power, lights, flash, towers, cocoa, bulbs, water, scoreboard: sbS, field };
}
