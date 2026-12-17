// vo-si-sheet.js — bảng thiết kế nhân vật VÕ SĨ TÓC VÀNG (4 góc toàn thân + 4 biểu cảm), bám ảnh mẫu người dùng 10/12/2026
// R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"; node "$R" <file này> stills <thư mục> 0.5 1.5 2.5 3.5 4.5
import { fighter } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/fighter.js';
import { at, cameraTrack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';

export default {
  title: 'VO SI — character sheet', duration: 6, fps: 30,
  studio: { W: 1600, H: 900, fov: 30, fog: null, ss: 2 },
  subs: [], backOk: [0, 1, 2, 3],
  async setup(S) {
    const { THREE } = S;
    S.scene.background = new THREE.Color(0xffffff);
    // phông cong liền (sàn uốn lên thành tường) → không có đường chân trời bị viền
    const cg = new THREE.PlaneGeometry(80, 1, 1, 120), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) { const u = (cp.getY(i) + 0.5), d = -20 + u * 60, x = cp.getX(i);   // d: khoảng cách dọc sàn từ z=+20 vào trong
      let y = 0, z = 20 - d; if (d > 26) { const a = Math.min(Math.PI / 2, (d - 26) / 8); y = 8 * (1 - Math.cos(a)); z = 20 - 26 - 8 * Math.sin(a); if ((d - 26) / 8 > Math.PI / 2) { y = 8 + (d - 26 - 8 * Math.PI / 2); z = -14; } }
      cp.setXYZ(i, x, y, z); }
    cg.computeVertexNormals();
    const fl = new THREE.Mesh(cg, new THREE.ShadowMaterial({ opacity: 0.18, side: THREE.DoubleSide })); fl.receiveShadow = true; fl.userData.ground = true; S.scene.add(fl);
    S.sun.position.set(3, 9, 8);
    const rots = [0, 0, Math.PI / 2, Math.PI], xs = [-2.4, -0.8, 0.8, 2.4];
    const v = rots.map((r, i) => { const p = fighter(S, {}); p.root.position.set(xs[i], 0, 0); p.root.rotation.y = r; S.scene.add(p.root); return p; });
    return { v };
  },
  frame(S, t, { v }) {
    const { V3 } = S;
    // tư thế 0: gồng 2 nắm đấm (như hình lớn bên trái); 1–3: đứng thẳng
    v.forEach((p, i) => {
      p.body.position.set(0, i === 0 ? -0.06 : 0, 0);
      if (i === 0) { p.legs[0].ctl.foot = V3(-0.3, 0.105 + 0.06, 0.02); p.legs[1].ctl.foot = V3(0.3, 0.105 + 0.06, 0.02); p.legs[0].ctl.yaw = -0.3; p.legs[1].ctl.yaw = 0.3;
        p.arms.forEach((a, k) => { const s = k ? 1 : -1; a.ctl.target = V3(s * 0.5, 1.28, 0.12); a.ctl.hint = V3(s, -0.3, -0.4); a.ctl.pose = 'fist'; }); }
      else p.arms.forEach(a => { a.ctl.target = null; a.ctl.raise = 0.2; a.ctl.bend = 0.25; a.ctl.flex = 0.02; a.ctl.pose = 'fist'; });
    });
    const moods = ['calm', 'shout', 'glow', 'grit', 'calm'], k = Math.floor(t);
    v.forEach(p => p.setFace({ mood: k === 0 ? 'calm' : (moods[k - 1] || 'calm') }));
    const hc = V3(-0.8, 2.22, 0);
    cameraTrack(S, t, [
      { at: 0, a: at([0, 1.35, 12.5], [0, 1.2, 0]), fov: 30 },
      { at: 1, a: at([-0.8, 2.22, 1.3], [-0.8, 2.2, 0]), fov: 30 },
      { at: 2, a: at([-0.8 + 0.85, 2.22, 1.05], [-0.8, 2.2, 0]), fov: 30 },
      { at: 3, a: at([-0.8, 2.22, 1.3], [-0.8, 2.2, 0]), fov: 30 },
      { at: 4, a: at([-0.8 + 0.85, 2.2, 1.05], [-0.8, 2.2, 0]), fov: 30 },
      { at: 5, a: at([0.8, 2.22, 1.3], [0.8, 2.2, 0]), fov: 30 },
    ]);
  },
};
