// Phim mẫu 1 — shot "cổng PROVE IT" (4,6 s): toàn cảnh, đám đông quay lưng, nhân vật chính trên đá gọi năng lực
import { sky, ground, village, rock, gate, glowOrb } from '../engine/world.js';
export default {
  title: 'u8 — cổng PROVE IT', duration: 4.6, fps: 30, single: true,
  subs: [[0, 0.85, 'EVERYONE'], [0.85, 1.35, 'HERE'], [1.35, 1.8, 'HAS'], [1.8, 2.9, 'A POWER'], [2.9, 3.6, 'PROVE'], [3.6, 5, 'IT.']],
  groundAt: (x, z) => (Math.abs(x - 0.3) < 2 && Math.abs(z + 9.5) < 1.5 ? 0.98 : 0),   // mặt đá gồ ghề: lấy thấp hơn đỉnh 0,04,
  setup(S) {
    sky(S); ground(S); village(S); gate(S, { text: 'PROVE IT' });
    const R = rock(S);
    const hero = S.person({ shirt: 0xf2c53d, pants: 0x3c5a8a, hair: 0x1f1a1f, style: 'spiky', face: true, scale: 0.8 });
    hero.root.position.set(0.3, R.top, -9.6); S.scene.add(hero.root);
    const fx = glowOrb(S);
    const crowd = [
      { o: { shirt: 0x7d4a7a, pants: 0x4a3426, hair: 0x2c2220 }, p: [-1.0, 0, 4.3], ry: Math.PI + 0.3 },
      { o: { shirt: 0xc2622f, pants: 0x9a8a70, hair: 0x1f1d22, skirt: true }, p: [0.95, 0, 2.9], ry: Math.PI - 0.15 },
      { o: { shirt: 0x8a4f78, pants: 0x5a3c34, hair: 0x5c4a44, style: 'long', skirt: true }, p: [1.45, 0, 4.3], ry: Math.PI - 0.35 },
      { o: { shirt: 0x5a7fa8, pants: 0x3e3a3a, hair: 0x6b4630 }, p: [-1.2, 0, -2.6], ry: Math.PI + 0.05, s: 0.95 },
      { o: { shirt: 0x8a5ec0, pants: 0x3c7fb0, hair: 0xd9792f, style: 'pigtail', skirt: true, face: true }, p: [-0.75, 0, 1.6], ry: Math.PI - 1.2, s: 0.68 },
    ].map(c => { const ps = S.person(c.o); ps.root.position.set(...c.p); ps.root.rotation.y = c.ry; if (c.s) ps.root.scale.setScalar(c.s); S.scene.add(ps.root); return ps; });
    const far = [[-4.2, -11.5, 0x6f9d5a], [4.6, -11.8, 0xb5583a], [-5.4, -10.2, 0x4d74a3], [5.9, -10.4, 0x9c6fb4]].map(([x, z, c], i) => {
      const ps = S.person({ shirt: c, pants: 0x4a3a30, hair: [0x3a2a22, 0x8a5a2a][i % 2], face: true }); ps.root.position.set(x, 0, z); ps.root.rotation.y = -x * 0.06; S.scene.add(ps.root); return ps; });
    return { hero, fx, crowd, far, top: R.top };
  },
  frame(S, t, { hero, fx, crowd, far, top }) {
    const { camera, ss, blink, mixPose, V3 } = S;
    const k = ss(0, 4.5, t);
    camera.position.set(0.25 - 0.35 * k, 2.25 + 0.1 * k, 7.4 - 0.7 * k);
    camera.lookAt(0.3 - 0.1 * k, 3.15, -9); camera.rotateZ(-0.07 + 0.03 * k);
    // nhân vật chính: nhún (chuẩn bị) rồi bật, hai tay giơ chữ V
    const raise = ss(0.35, 0.85, t), dip = Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.06, bob = Math.sin(t * 7) * 0.025 * raise;
    hero.root.position.y = top - dip * 0.62 + bob + 0.05 * Math.max(0, Math.sin(ss(0.35, 0.7, t) * Math.PI));
    hero.body.position.y = -dip * 1.4;
    hero.arms.forEach((a, i) => Object.assign(a.ctl, { raise: 0.12 + raise * 2.35 + Math.sin(t * 7 + i) * 0.06 * raise, flex: 0.2 * raise,
      bend: 0.3 - 0.12 * raise + 0.08 * Math.sin(t * 7 + i + 1) * raise, plane: 0.6 * raise, twist: 0.4 * raise, pose: mixPose('relax', 'open', raise) }));
    hero.head.rotation.x = -0.18 * raise + dip; hero.head.rotation.z = Math.sin(t * 3.5) * 0.06;
    const hf = { open: blink(t, [0.2, 3.3]), smile: 0.3, look: [0, -0.4] };
    if (t > 0.35 && t < 1.6) Object.assign(hf, { wide: 1, mouthO: ss(0.35, 0.5, t), brow: 0.08, look: [0, -0.8] });
    else if (t >= 1.6 && t < 3.0) Object.assign(hf, { happy: 1, mouthOpen: 0.55 + 0.3 * Math.sin(t * 16), smile: 1, brow: 0.05 });
    else if (t >= 3.0) Object.assign(hf, { browTilt: 0.8, smile: 0.9, look: [0, 0.1] });
    hero.setFace(hf);
    const hp = hero.root.position;
    fx.update(t, V3(hp.x, hp.y + 2.2 * 0.8 + 0.75, hp.z + 0.1), 0.25 + 1.1 * ss(0.5, 1.0, t), ss(0.6, 1.0, t));
    // đám đông
    crowd.forEach((c, i) => { c.torso.scale.y = 1 + Math.sin(t * 2.2 + i) * 0.015; c.head.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.05;
      c.head.rotation.x = -0.12 - 0.08 * ss(0.4, 1.0, t); c.body.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.01; });
    const pt = ss(1.4, 1.9, t);
    Object.assign(crowd[1].arms[1].ctl, { flex: pt * 2.1, raise: 0.1 + pt * 0.2, bend: 0.3 - pt * 0.2, twist: pt * 0.6, pose: mixPose('relax', 'point', pt) });
    Object.assign(crowd[0].arms[0].ctl, { raise: 0.12 + ss(2.4, 2.9, t) * 0.9, bend: 0.3 + ss(2.4, 2.9, t) * 0.6 });
    const girl = crowd[4];
    girl.head.rotation.y = -0.5 - 0.75 * ss(0.8, 1.3, t);
    girl.setFace(t < 1.3 ? { open: blink(t, [0.5]), smile: 0.2, look: [-0.5, -0.4] } : t < 2.6 ? { wide: 1, mouthO: 1, brow: 0.07, look: [-0.4, -0.7] }
      : { happy: 1, mouthOpen: 0.4 + 0.3 * Math.abs(Math.sin(t * 14)), smile: 1 });
    { const u = ss(2.6, 2.95, t); Object.assign(girl.arms[1].ctl, { raise: 0.12 + 2.1 * u, plane: 1.4 * u, bend: 0.3 + 1.0 * u + 0.3 * u * Math.sin(t * 13), pose: mixPose('relax', 'open', u) }); }
    girl.body.position.y = 0.06 * Math.max(0, Math.sin(ss(2.6, 3.0, t) * Math.PI));
    far.forEach((f, i) => { f.setFace({ open: blink(t, [0.6 + i * 0.7]), wide: t > 1 + i * 0.2 ? 1 : 0, mouthO: t > 1 + i * 0.2 ? 0.7 : 0, look: [0, -0.6] });
      const u = ss(1.2 + i * 0.25, 1.6 + i * 0.25, t); Object.assign(f.arms[i % 2].ctl, { raise: 0.12 + 2.2 * u, bend: 0.3 + 0.3 * u, pose: mixPose('relax', 'open', u) }); });
  },
};
