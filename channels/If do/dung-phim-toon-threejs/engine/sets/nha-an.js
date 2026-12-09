// engine/sets/nha-an.js — BỐI CẢNH DÙNG CHUNG: nhà ăn trường học Westbrook (Tập 2 s01).
// BẢN ĐỒ: sàn gạch caro x -8…8, z -7…7. Hai dãy bàn ăn dài trái (x -4.2) và phải (x 4.2),
// lối đi rộng chính giữa x -2.2…2.2 để thầy giám thị đi tuần và lộ bóng đổ lệch góc.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function nhaAn(S) {
  const { THREE, toon, mesh, canvasTex } = S;
  const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  // sàn gạch sáng
  const tile = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#dfe4ea'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#cfd6e0'; for (let y = 0; y < w; y += 64) for (let x = 0; x < w; x += 64) if (((x + y) / 64) % 2) g.fillRect(x, y, 64, 64);
    g.strokeStyle = 'rgba(100,110,125,.25)'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }, [6, 6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), toon(0xffffff, { map: tile }));
  floor.rotation.x = -Math.PI / 2; floor.userData.ground = true; S.scene.add(floor);
  // tường + quầy phục vụ phía sau (z = -7)
  const wallM = toon(0xe8e4d8);
  add(mesh(new THREE.BoxGeometry(18, 4.4, 0.3), wallM, 0.01), 'tường nhà ăn', 0, 2.2, -7.2);
  add(mesh(new THREE.BoxGeometry(0.3, 4.4, 16), wallM, 0.01), 'tường nhà ăn', -8.8, 2.2, 0);
  add(mesh(new THREE.BoxGeometry(0.3, 4.4, 16), wallM, 0.01), 'tường nhà ăn', 8.8, 2.2, 0);
  add(mesh(new THREE.BoxGeometry(18, 0.2, 16), toon(0xf0f2f6), 0.01), 'trần nhà ăn', 0, 4.45, 0);
  // đèn tuýp trần sáng rực
  [-3.5, 3.5].forEach(x => [-3, 1.5].forEach(z => {
    const lp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: 0xf4faff }));
    lp.position.set(x, 4.3, z); lp.userData.noCollide = true; S.scene.add(lp);
  }));
  // quầy phục vụ (z = -6.2)
  const cnt = mesh(rb(10, 1.05, 1.1, 0.04), toon(0x5a7088), 0.01); add(cnt, 'quầy cơm', 0, 0.525, -6.2);
  const sgnT = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#243a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd86a'; g.font = 'bold 48px Arial Black'; g.textAlign = 'center'; g.fillText('WESTBROOK CAFETERIA', w / 2, 66); });
  const sgn = mesh(new THREE.PlaneGeometry(5.6, 0.9), toon(0xffffff, { map: sgnT }), 0.004); add(sgn, 'biển hiệu', 0, 3.3, -7.02);
  // bàn ăn dài 2 bên lối đi (x = -4.5 và x = +4.5; lối đi giữa x = -2.5…+2.5 hoàn toàn thoáng!)
  const mkTable = (x, z) => {
    const g = new THREE.Group(), topM = toon(0xf2e8d4), benchM = toon(0x3a6aa8), legM = toon(0x4a505c);
    const t = mesh(rb(2.6, 0.08, 1.15, 0.02), topM, 0.006); t.position.y = 0.86; g.add(t);
    [-0.95, 0.95].forEach(lx => { const l = mesh(rb(0.1, 0.84, 0.9, 0.02), legM, 0.004); l.position.set(lx, 0.42, 0); g.add(l); });
    [-0.88, 0.88].forEach(bz => { const b = mesh(rb(2.5, 0.07, 0.36, 0.02), benchM, 0.004); b.position.set(0, 0.46, bz); g.add(b); });
    return add(g, 'bàn ăn', x, 0, z);
  };
  mkTable(-4.6, -1.8); mkTable(-4.6, 2.2); mkTable(4.6, -1.8); mkTable(4.6, 2.2);
  // ánh sáng huỳnh quang rõ nét
  S.hemi.color.set(0xf0f6ff); S.hemi.groundColor.set(0x8a92a0); S.hemi.intensity = 1.25;
  S.sun.color.set(0xffffff); S.sun.intensity = 1.6; S.sun.position.set(6, 12, 4); S.sun.target.position.set(0, 0, 0);
  return { aisleX: 0, tableL: { x: -4.6, z: 2.2 }, tableR: { x: 4.6, z: 2.2 } };
}
