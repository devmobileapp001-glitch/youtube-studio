// engine/sets/sieu-thi.js — BỐI CẢNH DÙNG CHUNG: siêu thị trung tâm Westbrook (Tập 2 s05).
// BẢN ĐỒ: lối đi chính rộng x -3.2…3.2, z -6…8; 2 dãy kệ hàng màu sắc ở x = ±4.5; quầy thu ngân ở z = -4.2.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function sieuThi(S) {
  const { THREE, toon, mesh, canvasTex } = S;
  const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z) => { m.position.set(x, y, z); m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const flT = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#eef2f6'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#dce4ec'; for (let y = 0; y < w; y += 64) for (let x = 0; x < w; x += 64) if (((x + y) / 64) % 2) g.fillRect(x, y, 64, 64);
  }, [6, 6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), toon(0xffffff, { map: flT }));
  floor.rotation.x = -Math.PI / 2; floor.userData.ground = true; S.scene.add(floor);
  add(mesh(new THREE.BoxGeometry(18, 4.6, 0.3), toon(0xf2f4f8), 0.01), 'tường siêu thị', 0, 2.3, -7.5);
  add(mesh(new THREE.BoxGeometry(18, 0.2, 18), toon(0xf6f8fc), 0.01), 'trần siêu thị', 0, 4.7, 0);
  // kệ hàng 2 bên lối đi (x = ±4.6) với hộp sản phẩm nhiều màu
  const cols = [0xe84a3c, 0xf2b830, 0x3a88e8, 0x3aa868, 0xe87830, 0x8a58d8];
  [-4.6, 4.6].forEach((sx, si) => {
    const g = new THREE.Group();
    const body = mesh(rb(1.1, 2.5, 9.5, 0.03), toon(0xd8dde4), 0.01); body.position.y = 1.25; g.add(body);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) {
      const box = mesh(rb(0.32, 0.34, 0.55, 0.02), toon(cols[(r * 3 + k + si) % cols.length]), 0.004);
      box.position.set(sx < 0 ? 0.55 : -0.55, 0.42 + r * 0.54, -4.0 + k * 0.88); g.add(box);
    }
    add(g, 'kệ hàng', sx, 0, 1.0);
  });
  // quầy thu ngân (x = 0.6, z = -4.2) + băng chuyền + máy tính tiền
  const chk = new THREE.Group();
  chk.add(mesh(rb(2.6, 0.96, 1.05, 0.03), toon(0x2a5a9a), 0.01)).position.set(0, 0.48, 0);
  const belt = mesh(rb(1.6, 0.05, 0.68, 0.01), toon(0x22262e), 0.004); belt.position.set(-0.4, 0.98, 0); chk.add(belt);
  const reg = mesh(rb(0.45, 0.38, 0.36, 0.02), toon(0xd8dde4), 0.005); reg.position.set(0.75, 1.15, 0); chk.add(reg);
  add(chk, 'quầy thu ngân', 0.4, 0, -4.0);
  const sgnT = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#e83a30'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 48px Arial Black'; g.textAlign = 'center'; g.fillText('LANE 3', w / 2, 66); });
  add(mesh(new THREE.PlaneGeometry(1.4, 0.52), toon(0xffffff, { map: sgnT }), 0.004), 'biển quầy', 0.4, 2.8, -4.0);
  S.hemi.color.set(0xf6faff); S.hemi.groundColor.set(0xa0a8b4); S.hemi.intensity = 1.35;
  S.sun.color.set(0xffffff); S.sun.intensity = 1.65; S.sun.position.set(4, 12, 6);
  return { counter: { x: 0.4, z: -4.0 } };
}
