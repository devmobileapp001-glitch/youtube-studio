// engine/sets/bep-nha.js — BỐI CẢNH DÙNG CHUNG: bếp nhà Kai mất điện, ánh nến trên bàn (ED P1 s11).
// const R = await bepNha(S)
// BẢN ĐỒ: sàn gỗ x -4.5…4.5, z -4.0…4.5. Bàn bếp giữa phòng: x -1.2…0.6, z -0.55…0.55, cao 0.92 (nến đặt tại -0.3, 0.92, 0).
// Ghế ngồi trái (-1.75, 0) mặt ghế h=0.52; ghế phải (1.15, 0). Quầy bếp + bồn rửa + tủ lạnh áp tường sau z -3.9…-2.9.
// Cửa sổ lớn tường sau (x 1.0, y 2.0, z -3.95) nhìn ra trời đêm — có thể cho vệt lửa bay ngang ngoài cửa sổ (z = -12).
// R.flicker(t): nhấp nháy ánh nến. R.toast: đĩa bánh mì nướng (ẩn/hiện tuỳ cảnh).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowTex, markFx } from '../fx.js';

export async function bepNha(S) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  // ---- sàn gỗ + tường ----
  const wood = canvasTex(512, 512, (g, w) => { g.fillStyle = '#7a5838'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) { g.fillStyle = y % 64 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.05)'; g.fillRect(0, y, w, 30); g.fillStyle = 'rgba(30,18,10,.35)'; g.fillRect(0, y + 30, w, 2); } }, [4, 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon(0xffffff, { map: wood }));
  floor.rotation.x = -Math.PI / 2; floor.userData.ground = true; S.scene.add(floor);
  const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#d8cbb4'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#b8a890'; g.fillRect(0, w * 0.65, w, w * 0.35); g.fillStyle = '#f2ece0'; g.fillRect(0, w * 0.64, w, 6); }, [4, 1]);
  const wallM = toon(0xffffff, { map: wallT });
  // tường sau chừa lỗ cửa sổ (x = 0.1..2.1, y = 1.25..2.85)
  add(mesh(new THREE.BoxGeometry(4.6, 3.8, 0.25), wallM, 0.01), 'tường bếp', -2.2, 1.9, -4.0);
  add(mesh(new THREE.BoxGeometry(2.4, 3.8, 0.25), wallM, 0.01), 'tường bếp', 3.3, 1.9, -4.0);
  add(mesh(new THREE.BoxGeometry(2.0, 1.25, 0.25), wallM, 0.01), 'tường bếp', 1.1, 0.625, -4.0);
  add(mesh(new THREE.BoxGeometry(2.0, 0.95, 0.25), wallM, 0.01), 'tường bếp', 1.1, 3.325, -4.0);
  // tường trái + phải + trần
  add(mesh(new THREE.BoxGeometry(0.25, 3.8, 9.0), wallM, 0.01), 'tường bếp', -4.5, 1.9, 0.5);
  add(mesh(new THREE.BoxGeometry(0.25, 3.8, 9.0), wallM, 0.01), 'tường bếp', 4.5, 1.9, 0.5);
  add(mesh(new THREE.BoxGeometry(9.2, 0.2, 9.2), toon(0xe8e0d0), 0.01), 'trần bếp', 0, 3.85, 0.5);
  // khung cửa sổ + nền trời đêm ngoài cửa sổ
  const wf = new THREE.Group(), white = toon(0xf2ece0);
  [[0, 0.82, 2.1, 0.1], [0, -0.82, 2.1, 0.1], [-1.02, 0, 0.1, 1.7], [1.02, 0, 0.1, 1.7], [0, 0, 0.06, 1.6], [0, 0, 2.0, 0.06]].forEach(([x, y, w, h]) => {
    const b = mesh(rb(w, h, 0.14, 0.01), white, 0.004); b.position.set(x, y, 0); wf.add(b); });
  add(wf, 'cửa sổ', 1.1, 2.05, -3.96);
  const skyOut = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), new THREE.MeshBasicMaterial({ color: 0x0c1228, fog: false }));
  skyOut.position.set(1.1, 3.0, -14); skyOut.userData.noCollide = true; S.scene.add(skyOut);
  // công tắc đèn tường phải
  const sw = new THREE.Group();
  sw.add(mesh(rb(0.14, 0.22, 0.03, 0.01), toon(0xf0ece4), 0.003));
  const swb = mesh(rb(0.03, 0.06, 0.04, 0.005), toon(0xd0ccc4), 0.002); swb.position.z = -0.02; sw.add(swb);
  add(sw, 'công tắc', 4.36, 1.42, 1.5, -Math.PI / 2);
  // ---- quầy bếp + tủ lạnh + tủ trên (z = -3.4) ----
  const cab = new THREE.Group();
  const base = mesh(rb(6.0, 0.98, 0.9, 0.02), toon(0x5a7068), 0.01); base.position.set(0.8, 0.49, 0); cab.add(base);
  const top = mesh(rb(6.1, 0.07, 0.96, 0.015), toon(0xe6dfd2), 0.006); top.position.set(0.8, 1.01, 0.02); cab.add(top);
  for (let i = 0; i < 4; i++) { const h = mesh(rb(0.14, 0.025, 0.03, 0.005), toon(0xd8b45a), 0.002); h.position.set(-1.5 + i * 1.45, 0.78, 0.47); cab.add(h); }
  const upper = mesh(rb(2.8, 1.0, 0.45, 0.02), toon(0x5a7068), 0.01); upper.position.set(-1.1, 2.55, -0.2); cab.add(upper);
  const fridge = mesh(rb(1.15, 2.45, 0.95, 0.05), toon(0xdce2e8), 0.012); fridge.position.set(-3.3, 1.225, 0); cab.add(fridge);
  [1.75, 0.85].forEach(y => { const fh = mesh(rb(0.04, 0.42, 0.05, 0.01), toon(0x8a929a), 0.003); fh.position.set(-2.85, y, 0.5); cab.add(fh); });
  // máy nướng bánh mì trên quầy
  const toaster = mesh(rb(0.38, 0.24, 0.24, 0.04), toon(0xc8cfd8), 0.005); toaster.position.set(2.5, 1.16, 0); cab.add(toaster);
  add(cab, 'quầy bếp', 0, 0, -3.4);
  // ---- bàn bếp giữa phòng + 2 ghế ----
  const tbl = new THREE.Group(), woodM = toon(0x8a5a32), legM = toon(0x6a4222);
  const tt = mesh(rb(1.8, 0.08, 1.1, 0.025), woodM, 0.008); tt.position.y = 0.92; tbl.add(tt);
  [[-0.78, -0.44], [0.78, -0.44], [-0.78, 0.44], [0.78, 0.44]].forEach(([x, z]) => { const l = mesh(rb(0.09, 0.9, 0.09, 0.015), legM, 0.005); l.position.set(x, 0.45, z); tbl.add(l); });
  add(tbl, 'bàn bếp', -0.3, 0, 0);
  const mkChair = (x, ry) => { const g = new THREE.Group();
    const s = mesh(rb(0.56, 0.06, 0.56, 0.02), woodM, 0.005); s.position.y = 0.52; g.add(s);
    const bk = mesh(rb(0.56, 0.58, 0.06, 0.02), woodM, 0.005); bk.position.set(0, 0.84, -0.25); g.add(bk);
    [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]].forEach(([lx, lz]) => { const l = mesh(rb(0.06, 0.52, 0.06, 0.01), legM, 0.004); l.position.set(lx, 0.26, lz); g.add(l); });
    return add(g, 'ghế bếp', x, 0, 0, ry); };
  mkChair(-1.65, Math.PI / 2); mkChair(1.05, -Math.PI / 2);
  // ---- nến trên bàn + ánh sáng ấm nhấp nháy ----
  const cdl = new THREE.Group();
  const wax = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.22, 12), toon(0xf6eed8), 0.003); wax.position.y = 0.11; cdl.add(wax);
  const dish = mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.03, 14), toon(0xc8b8a0), 0.003); dish.position.y = 0.015; cdl.add(dish);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 8), new THREE.MeshBasicMaterial({ color: 0xffd260, fog: false }));
  fl.position.y = 0.27; markFx(fl); cdl.add(fl);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(255,190,90,1)'), color: 0xffb850, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  halo.position.y = 0.28; halo.scale.setScalar(0.85); markFx(halo); cdl.add(halo);
  cdl.position.set(-0.3, 0.96, 0); cdl.traverse(o => { o.userData.noCollide = true; }); S.scene.add(cdl);
  // đĩa bánh mì nướng (ẩn lúc đầu, hiện ở đoạn cuối)
  const toast = new THREE.Group();
  toast.add(mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.03, 16), toon(0xf4f4f0), 0.003));
  const sl = mesh(rb(0.17, 0.035, 0.18, 0.012), toon(0xc88a42), 0.003); sl.position.set(0, 0.032, 0); toast.add(sl);
  toast.position.set(-0.7, 0.97, 0.22); toast.traverse(o => { o.userData.noCollide = true; }); toast.visible = false; S.scene.add(toast);
  // ---- ánh sáng phòng mất điện (chỉ nến + ánh trăng xanh rất dịu) ----
  S.hemi.color.set(0x3a4870); S.hemi.groundColor.set(0x1c1412); S.hemi.intensity = 0.55;
  S.sun.color.set(0x7a96d8); S.sun.intensity = 0.55; S.sun.position.set(2, 6, -10); S.sun.target.position.set(0, 1, 0);
  const candleL = new THREE.PointLight(0xffa84a, 7.5, 11, 1.5); candleL.position.set(-0.3, 1.38, 0.1); S.scene.add(candleL);
  const fillL = new THREE.PointLight(0xffc07a, 1.8, 9, 1.8); fillL.position.set(0, 2.2, 2.2); S.scene.add(fillL);
  function flicker(t) {
    const k = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29.3);
    candleL.intensity = 7.5 * k; halo.scale.setScalar(0.85 * k); fl.scale.set(1, k, 1);
  }
  return { flicker, toast, table: { x: -0.3, y: 0.96, z: 0 }, seatL: { x: -1.65, z: 0, h: 0.52 }, seatR: { x: 1.05, z: 0, h: 0.52 } };
}
