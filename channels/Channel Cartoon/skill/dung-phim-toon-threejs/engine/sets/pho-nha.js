// engine/sets/pho-nha.js — BỐI CẢNH DÙNG CHUNG: phố ngoại ô Mỹ (nhà Kai), hoàng hôn hoặc ban ngày.
// const R = await phoNha(S, { backdrop: '<ảnh Codex phố ngoại ô>', sunset: true })
// Đường chạy dọc x ở z = 6 (mặt nhựa z 3,4…8,6), vỉa hè z 2…3,4, bãi cỏ trước nhà. Nhà Kai ở x = 0 (mặt tiền z = -4,
// hiên cao 0,45 m z -4…-2,2), gara mái bằng bên phải (x 4,6…9,4, z -9…-3,2, mái cao 4,0 m) — đứng được trên mái.
// R.groundAt(x, z) → cao độ mặt đứng (hiên, bậc, mái gara) để gán vào film.groundAt. Đơn vị theo tỷ lệ nhân vật (người 2,4 m).
import { backdrop } from '../world.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PORCH = { x0: -3.2, x1: 2.2, z0: -4.0, z1: -2.2, y: 0.45 }, GARAGE = { x0: 4.6, x1: 9.4, z0: -9.0, z1: -3.2, y: 4.0 };

export async function phoNha(S, { backdrop: bg = null, sunset = true, mode = null, horizon = 0.22 } = {}) {
  // mode: 'sunset' | 'day' | 'morning' | 'night' (đèn sáng) | 'blackout' (mất điện, đèn tắt) | 'orange' (mất điện, trời cam rực — K-42 vào khí quyển)
  mode = mode || (sunset ? 'sunset' : 'day'); sunset = mode === 'sunset'; const lit = mode === 'sunset' || mode === 'night', dark = mode === 'night' || mode === 'blackout' || mode === 'orange';
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const bd = bg ? await backdrop(S, bg, { horizon, copies: 2, eyeY: 0, radius: 58, rot: Math.PI / 2, fadeTop: 0.15 }) : null;
  // ---- mặt đất: cỏ, vỉa hè, đường, lối vào nhà ----
  const grass = canvasTex(512, 512, (g, w) => { g.fillStyle = '#6fa64e'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${40 + rnd() * 60},${100 + rnd() * 60},${30 + rnd() * 30},.5)`; g.fillRect(rnd() * w, rnd() * w, 2, 5); }
    for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(120,170,80,.25)'; g.fillRect(0, k * 64, w, 30); } }, [10, 10]);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(57.5, 64), toon(0xffffff, { map: grass })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.01; lawn.userData.ground = true; S.scene.add(lawn);
  const asph = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#4c4f58'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
    g.fillStyle = '#e8c44a'; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 36, 6); g.strokeStyle = 'rgba(30,30,35,.5)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); g.stroke(); } }, [8, 1]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(110, 5.2), toon(0xffffff, { map: asph })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.006, 6); road.userData.ground = true; S.scene.add(road);
  const walkT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#d6d0c4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,85,75,.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, [55, 1]);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(110, 1.4), toon(0xffffff, { map: walkT })); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.008, 2.7); sw.userData.ground = true; S.scene.add(sw);
  const curb = mesh(new THREE.BoxGeometry(110, 0.1, 0.18), toon(0xe6e1d6), 0.006); curb.userData.label = 'lề đường'; S.walkable(curb); curb.position.set(0, 0.05, 3.42); S.scene.add(curb);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 4.4), toon(0xffffff, { map: walkT })); path.rotation.x = -Math.PI / 2; path.position.set(-0.5, 0.009, -0.1); path.userData.ground = true; S.scene.add(path);
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.6), toon(0xb8b2a6)); drive.rotation.x = -Math.PI / 2; drive.position.set(7.0, 0.009, -0.1); drive.userData.ground = true; S.scene.add(drive);
  // ---- nhà kiểu Mỹ 2 tầng: ốp ván ngang, mái đầu hồi, cửa sổ có khung + chớp, cửa chính, hiên cột ----
  const siding = c => canvasTex(256, 256, (g, w) => { g.fillStyle = c; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y + 13, w, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y, w, 2); } }, [3, 4]);
  const shingle = c => canvasTex(256, 256, (g, w) => { g.fillStyle = c; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 18) for (let x = (y / 18 % 2) * 12; x < w; x += 24) { g.fillStyle = `rgba(0,0,0,${0.08 + rnd() * 0.12})`; g.fillRect(x, y, 22, 16); } }, [3, 3]);
  const winM = toon(dark && !lit ? 0x1a2436 : 0x2e4a6a, { emissive: lit ? 0xffb060 : 0x203a5a, emissiveIntensity: mode === 'night' ? 0.8 : lit ? 0.35 : dark ? 0.04 : 0.15 }), white = toon(0xf6f3ec);
  const window_ = (g, x, y, z, w = 1.3, h = 1.7, sh = 0x2f4a3a) => { const f = mesh(rb(w + 0.16, h + 0.16, 0.12, 0.02), white, 0.01); f.position.set(x, y, z); g.add(f);
    const gl = mesh(new THREE.BoxGeometry(w, h, 0.06), winM, 0); gl.position.set(x, y, z + 0.04); g.add(gl);
    const mx = mesh(new THREE.BoxGeometry(0.06, h, 0.04), white, 0); mx.position.set(x, y, z + 0.08); g.add(mx); const my = mesh(new THREE.BoxGeometry(w, 0.06, 0.04), white, 0); my.position.set(x, y, z + 0.08); g.add(my);
    [-1, 1].forEach(s => { const shu = mesh(rb(0.36, h + 0.1, 0.05, 0.01), toon(sh), 0.006); shu.position.set(x + s * (w / 2 + 0.3), y, z + 0.02); g.add(shu); }); };
  function home(x, z, ry, { w = 8, d = 7, h = 7.2, wall = '#e8dcc4', roof = '#6a4a3a', trim = 0x2f4a3a, door = 0x8a2a2a, porch = true } = {}) {
    const g = new THREE.Group();
    const body = mesh(new THREE.BoxGeometry(w, h, d), toon(0xffffff, { map: siding(wall) }), 0.025); body.position.y = h / 2; g.add(body);
    const rh = w * 0.4, sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.5, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.5, 0); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.8) / 2);
    const rf = mesh(rg, toon(0xffffff, { map: shingle(roof) }), 0.025); rf.position.y = h; g.add(rf);
    const gable = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, rh * 0.95); s.lineTo(w / 2, 0); s.closePath(); return s; })()), toon(0xffffff, { map: siding(wall) }));
    gable.position.set(0, h, d / 2 + 0.01); g.add(gable);
    const chim = mesh(rb(0.8, 2.2, 0.8, 0.03), toon(0x9a4a3a), 0.015); chim.position.set(-w * 0.28, h + rh * 0.65, -d * 0.2); g.add(chim);
    const fz = d / 2 + 0.02;
    window_(g, -w * 0.3, h * 0.72, fz, 1.3, 1.6, trim); window_(g, w * 0.3, h * 0.72, fz, 1.3, 1.6, trim); window_(g, 0, h + rh * 0.42, fz, 0.9, 0.9, trim);
    window_(g, w * 0.3, h * 0.27, fz, 1.6, 1.7, trim);
    const dr = mesh(rb(1.3, 2.9, 0.1, 0.02), toon(door), 0.012); dr.position.set(-w * 0.12, 1.45 + (porch ? 0.45 : 0), fz + 0.02); g.add(dr);
    const kn = mesh(new THREE.SphereGeometry(0.06, 10, 8), toon(0xd9b45a), 0.004); kn.position.set(-w * 0.12 + 0.45, 1.45 + (porch ? 0.45 : 0), fz + 0.1); g.add(kn);
    const df = mesh(rb(1.6, 3.15, 0.08, 0.02), white, 0.008); df.position.set(-w * 0.12, 1.5 + (porch ? 0.45 : 0), fz); g.add(df);
    if (porch) { const pf = mesh(rb(w * 0.68, 0.45, 1.8, 0.03), toon(0xbfb3a0), 0.012); pf.position.set(-w * 0.12, 0.225, fz + 0.9); g.add(pf); S.walkable(pf);
      [0, 1].forEach(k => { const st = mesh(rb(1.4, 0.15 + k * 0.15, 0.4, 0.02), toon(0xbfb3a0), 0.01); st.position.set(-w * 0.12 - 0.4, (0.15 + k * 0.15) / 2, fz + 1.8 + 0.4 - k * 0.4 + 0.2); g.add(st); S.walkable(st); });
      const pr = mesh(rb(w * 0.72, 0.18, 2.2, 0.03), white, 0.012); pr.position.set(-w * 0.12, 3.7, fz + 1.0); g.add(pr);
      [-1, 1].forEach(s => { const c = mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.25, 12), white, 0.01); c.position.set(-w * 0.12 + s * w * 0.32, 2.07, fz + 1.75); g.add(c); });
      const rail = mesh(new THREE.BoxGeometry(w * 0.24, 0.08, 0.08), white, 0.006); rail.position.set(-w * 0.12 + w * 0.2, 1.3, fz + 1.75); g.add(rail);
      for (let i = 0; i < 7; i++) { const b = mesh(new THREE.BoxGeometry(0.05, 0.8, 0.05), white, 0.004); b.position.set(-w * 0.12 + w * 0.09 + i * w * 0.035, 0.85, fz + 1.75); g.add(b); }
      const lamp = mesh(rb(0.22, 0.32, 0.22, 0.03), toon(0xffe2a0, { emissive: 0xffc060, emissiveIntensity: lit ? 0.9 : 0.05 }), 0.008); lamp.position.set(-w * 0.12 + 1.1, 2.6, fz + 0.12); g.add(lamp); }
    return add(g, 'nhà', x, 0, z, ry);
  }
  home(0, -7.5, 0, { wall: '#e9dcc0', roof: '#5a4a52', trim: 0x2f4a6a, door: 0xa8322a });                                    // nhà Kai
  // gara mái bằng (Kai đứng trên mái): khối + cửa cuốn + lan can mép mái
  const gar = new THREE.Group(), GW = GARAGE.x1 - GARAGE.x0, GD = GARAGE.z1 - GARAGE.z0;
  const gb = mesh(new THREE.BoxGeometry(GW, GARAGE.y, GD), toon(0xffffff, { map: siding('#e9dcc0') }), 0.025); gb.position.y = GARAGE.y / 2; gar.add(gb);
  const roofP = mesh(rb(GW + 0.3, 0.16, GD + 0.3, 0.03), toon(0x6a6670), 0.015); roofP.position.y = GARAGE.y - 0.08; gar.add(roofP);
  const doorT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 42) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y + 38, w, 4); } for (let x = 0; x < w; x += 64) { g.strokeStyle = 'rgba(0,0,0,.08)'; g.strokeRect(x + 6, 6, 52, w - 12); } });
  const gd = mesh(rb(GW - 1.0, 3.1, 0.08, 0.02), toon(0xffffff, { map: doorT }), 0.01); gd.position.set(0, 1.55, GD / 2 + 0.03); gar.add(gd);
  add(gar, 'gara', (GARAGE.x0 + GARAGE.x1) / 2, 0, (GARAGE.z0 + GARAGE.z1) / 2);
  S.walkable(roofP);
  // hàng xóm 2 bên + bên kia đường
  home(-12.5, -7.0, 0.05, { wall: '#c8d8e0', roof: '#3a4a5a', trim: 0x6a2a2a, door: 0x2f4a6a });
  home(16.5, -7.5, -0.05, { wall: '#f0d8b0', roof: '#6a3a2a', trim: 0x2f4a3a, door: 0x3a6a3a });
  home(-26, -7.5, 0.1, { wall: '#e0e0d6', roof: '#4a3a3a' });
  home(-8, 19.5, Math.PI, { wall: '#d8c8e0', roof: '#4a4a5a', trim: 0x3a3a5a });
  home(6, 19.5, Math.PI, { wall: '#f2e6c8', roof: '#5a3a2a', trim: 0x2f4a6a });
  home(20, 19.5, Math.PI + 0.05, { wall: '#c8e0c8', roof: '#3a4a3a' });
  // ---- vườn: hàng hồng của Mom, bụi cây, cây lá rộng, hộp thư, hàng rào trắng, cột đèn ----
  const roses = new THREE.Group();
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.42, 1), toon(0x3f7a3a, { flatShading: true }), 0.012); b.position.set(i * 0.7, 0.38, 0); roses.add(b);
    for (let k = 0; k < 6; k++) { const r = mesh(new THREE.IcosahedronGeometry(0.075, 0), toon(k % 3 ? 0xd8243a : 0xf06a8a), 0.004); r.position.set(i * 0.7 + (rnd() - 0.5) * 0.6, 0.5 + rnd() * 0.3, (rnd() - 0.5) * 0.5 + 0.2); roses.add(r); } }
  add(roses, 'hoa hồng', -3.9, 0, -1.6);
  const tree = (x, z, s = 1, c = 0x4f8a3a) => { const g = new THREE.Group(); const tr = mesh(new THREE.CylinderGeometry(0.22 * s, 0.32 * s, 3.2 * s, 10), toon(0x6a4a30), 0.015); tr.position.y = 1.6 * s; g.add(tr);
    [[0, 4.2, 0, 1.9], [1.1, 3.6, 0.3, 1.3], [-1.0, 3.7, -0.2, 1.4], [0.2, 5.0, -0.3, 1.3]].forEach(([px, py, pz, r]) => { const b = mesh(new THREE.IcosahedronGeometry(r * s, 1), toon(c, { flatShading: true }), 0.02); b.position.set(px * s, py * s, pz * s); g.add(b); });
    return add(g, 'cây', x, 0, z); };
  tree(-6.5, 0.2, 1.0, 0xc8642a); tree(11.5, 0.6, 0.95, 0xd88a2a); tree(-17, 0.5, 1.1); tree(2.5, 12.5, 1.0, 0xb84a2a); tree(-14, 12.5, 1.05, 0xd8a03a); tree(24, 1, 1.0);
  const mb = new THREE.Group(); const post = mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), toon(0x6a4a30), 0.006); post.position.y = 0.6; mb.add(post);
  const box = mesh(rb(0.3, 0.3, 0.55, 0.1), toon(0x2a3a5a), 0.008); box.position.y = 1.3; mb.add(box); const flag = mesh(new THREE.BoxGeometry(0.02, 0.2, 0.06), toon(0xd8243a), 0.003); flag.position.set(0.16, 1.4, 0.1); mb.add(flag);
  add(mb, 'hộp thư', 3.0, 0, 2.0);
  for (let i = 0; i < 14; i++) { const p = mesh(new THREE.BoxGeometry(0.08, 0.9, 0.06), white, 0.005); const top = mesh(new THREE.ConeGeometry(0.06, 0.12, 4), white, 0.004); top.position.y = 0.51; p.add(top); add(p, 'hàng rào', -13 + i * 0.5, 0.45, 1.7); }
  [[-9, 3.6], [9, 3.6], [-28, 3.6], [27, 3.6]].forEach(([x, z]) => { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 10), toon(0x3a3a42), 0.01); p.position.y = 2.3; g.add(p);
    const l = mesh(rb(0.4, 0.22, 0.6, 0.05), toon(0xffe6a0, { emissive: 0xffc060, emissiveIntensity: lit ? 1.0 : 0 }), 0.008); l.position.set(0, 4.6, 0.3); g.add(l); add(g, 'cột đèn', x, 0, z); });
  // ---- ánh sáng hoàng hôn ----
  if (sunset) { S.hemi.color.set(0xffc8a0); S.hemi.groundColor.set(0x6a4a5a); S.hemi.intensity = 1.15; S.sun.color.set(0xffa868); S.sun.intensity = 2.3; S.sun.position.set(-16, 6, -10); S.sun.target.position.set(0, 0, 0); }
  if (mode === 'night' || mode === 'blackout') { S.hemi.color.set(0x7a8ac8); S.hemi.groundColor.set(0x2a2a40); S.hemi.intensity = 0.95; S.sun.color.set(0xa8c0ff); S.sun.intensity = 1.25; S.sun.position.set(10, 14, 8); S.sun.target.position.set(0, 0, 0); }
  if (mode === 'orange') { S.hemi.color.set(0xffa070); S.hemi.groundColor.set(0x4a2a2a); S.hemi.intensity = 1.1; S.sun.color.set(0xff8a4a); S.sun.intensity = 1.9; S.sun.position.set(-6, 18, -14); S.sun.target.position.set(0, 0, 0); }
  if (mode === 'morning') { S.hemi.color.set(0xfff0d8); S.hemi.groundColor.set(0x7a6a5a); S.hemi.intensity = 1.25; S.sun.color.set(0xffe0b0); S.sun.intensity = 2.4; S.sun.position.set(14, 9, 10); S.sun.target.position.set(0, 0, 0); }
  const porchL = new THREE.PointLight(0xffc070, lit ? 1.4 : 0, 7, 1.6); porchL.position.set(0.1, 2.6, -3.2); S.scene.add(porchL);
  const groundAt = (x, z) => (x > GARAGE.x0 && x < GARAGE.x1 && z > GARAGE.z0 && z < GARAGE.z1) ? GARAGE.y
    : (x > -3.85 && x < 1.85 && z > -4.0 && z < -2.2) ? PORCH.y : 0;
  return { bd, mode, groundAt, porch: { x: -1.0, z: -3.0, y: PORCH.y }, garage: GARAGE, roses: { x: -2.2, z: -1.6 } };
}
