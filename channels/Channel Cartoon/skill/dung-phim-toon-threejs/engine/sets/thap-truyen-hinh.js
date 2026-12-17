// engine/sets/thap-truyen-hinh.js — BỐI CẢNH DÙNG CHUNG: sân thượng Tháp Truyền Hình Westbrook 50.000W + phòng cấp cứu ER (x = 80) (Tập 2 s10, s12).
// BẢN ĐỒ: sân thượng x -7…7, z -6…6, chảo phát sóng lớn ở (0, 0, -4.2), bảng điều khiển ở (-2.2, 0, -2.5).
// Khu phòng cấp cứu (ER) đặt tách ở x = 80, z = 0 để cắt chéo sang Mom nhanh gọn.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop } from '../world.js';
import { markFx, glowTex } from '../fx.js';

export async function thapTruyenHinh(S, { backdrop: bg = null } = {}) {
  const { THREE, toon, mesh, canvasTex } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z) => { m.position.set(x, y, z); m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  if (bg) await backdrop(S, bg, { horizon: 0.25, copies: 2, eyeY: -3, radius: 95, rot: Math.PI / 2, fadeTop: 0.12 });
  // ---- KHU A: SÂN THƯỢNG THÁP TRUYỀN HÌNH (x ≈ 0) ----
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), toon(0x4a4e58));
  roof.rotation.x = -Math.PI / 2; roof.userData.ground = true; S.scene.add(roof);
  // lan can thấp quanh mái
  [[0, -6.5, 16, 0.3], [-7.5, 0, 0.3, 14], [7.5, 0, 0.3, 14]].forEach(([x, z, w, d]) => {
    add(mesh(rb(w, 1.0, d, 0.04), toon(0x5e6472), 0.015), 'lan can mái', x, 0.5, z);
  });
  // tháp ăng-ten + chảo phát sóng 50.000W
  const tower = new THREE.Group();
  const mast = mesh(new THREE.CylinderGeometry(0.28, 0.65, 8.5, 10), toon(0x9aa2b0), 0.02); mast.position.y = 4.25; tower.add(mast);
  const dish = mesh(new THREE.SphereGeometry(2.6, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), toon(0xe6ecf4), 0.02);
  dish.rotation.x = Math.PI * 0.72; dish.position.set(0, 5.2, 0.4); tower.add(dish);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3030, fog: false }));
  tip.position.y = 8.6; markFx(tip); tower.add(tip);
  const pulseS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(110,235,255,1)'), color: 0x70f0ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0 }));
  pulseS.position.set(0, 5.6, 0.8); pulseS.scale.setScalar(14); markFx(pulseS); tower.add(pulseS);
  add(tower, 'tháp phát sóng', 0, 0, -4.5);
  // bảng điều khiển 72 Hz
  const con = new THREE.Group();
  con.add(mesh(rb(1.8, 1.15, 0.8, 0.04), toon(0x2a3240), 0.01)).position.y = 0.575;
  const scT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#081824'; g.fillRect(0, 0, w, h); g.fillStyle = '#40ffb0'; g.font = 'bold 34px monospace'; g.fillText('72.0 HZ', 34, 58); g.fillStyle = '#ffd27a'; g.font = 'bold 20px Arial'; g.fillText('50,000W LIVE', 38, 100); });
  const sc = mesh(new THREE.PlaneGeometry(1.2, 0.55), toon(0xffffff, { map: scT, emissive: 0xffffff, emissiveMap: scT, emissiveIntensity: 0.9 }), 0.003);
  sc.position.set(0, 1.25, 0.15); sc.rotation.x = -0.35; con.add(sc);
  add(con, 'bảng điều khiển', -2.4, 0, -2.6);
  // ---- KHU B: PHÒNG CẤP CỨU BỆNH VIỆN WESTBROOK ER (x = 80, z = 0) ----
  const EX = 80;
  const erFl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon(0xdce6ee));
  erFl.rotation.x = -Math.PI / 2; erFl.position.set(EX, 0, 0); erFl.userData.ground = true; S.scene.add(erFl);
  add(mesh(new THREE.BoxGeometry(12, 3.8, 0.25), toon(0xeaf2f6), 0.01), 'tường ER', EX, 1.9, -4.2);
  // máy đo nhịp tim ECG bên phải
  const ecg = new THREE.Group();
  ecg.add(mesh(rb(0.65, 1.35, 0.5, 0.03), toon(0xd4dce4), 0.008)).position.y = 0.675;
  const ecgT = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#061614'; g.fillRect(0, 0, w, h); g.strokeStyle = '#38ff90'; g.lineWidth = 4; g.beginPath(); g.moveTo(10, 90); g.lineTo(70, 90); g.lineTo(90, 30); g.lineTo(112, 130); g.lineTo(132, 90); g.lineTo(246, 90); g.stroke(); g.fillStyle = '#38ff90'; g.font = 'bold 26px monospace'; g.fillText('76 BPM · OK', 20, 32); });
  const ecgS = mesh(new THREE.PlaneGeometry(0.55, 0.36), toon(0xffffff, { map: ecgT, emissive: 0xffffff, emissiveMap: ecgT, emissiveIntensity: 0.9 }), 0.002);
  ecgS.position.set(0, 1.15, 0.26); ecg.add(ecgS);
  add(ecg, 'máy nhịp tim', EX + 1.8, 0, -1.8);
  const erL = new THREE.PointLight(0xeef8ff, 12, 16, 1.4); erL.position.set(EX, 3.3, 1.5); S.scene.add(erL);
  S.hemi.color.set(0x6882b8); S.hemi.groundColor.set(0x222634); S.hemi.intensity = 1.05;
  S.sun.color.set(0xa8c8ff); S.sun.intensity = 1.3; S.sun.position.set(12, 22, 16);
  return {
    EX, erL,
    setBroadcast(k, t) {
      pulseS.visible = k > 0.02;
      pulseS.material.opacity = k * (0.75 + 0.25 * Math.sin(t * 24));
      pulseS.scale.setScalar(10 + 18 * k);
    },
  };
}
