// kai-gioi-thieu.js — video ngắn khung NGANG 16:9 giới thiệu thiết kế nhân vật chính KAI (tóc trắng 2 mái anime)
// R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"; node "$R" <file này> duyet
import { backdrop, sky, ground, village, house, tree, groundDetail, crate, barrel, fence, bush, lampPost, bench, flowers, stall, scatter }
  from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/world.js';
import { frameOf, at, cameraTrack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';

// THIẾT KẾ KAI (chốt trong nhan-vat/kai/README.md)
export const KAI = {
  shirt: 0x2b3040, cuff: 0x22c3d2, pants: 0x1c2130, sock: 0x22c3d2, shoe: 0xf2f2f5,
  hair: 0xe9efff, hairGlow: 0.32, style: 'anime2mai', tail: { len: 1.25, tie: 0x22c3d2 }, headK: 0.9, face: true, scarf: 0xd8342f, zipper: 0x9aa3b5,
  faceStyle: { cool: true, iris: '#22c7da', irisDark: '#0b4f66', irisLight: '#b8fdff', blush: false },
};

export default {
  title: 'KAI — character design', duration: 19, fps: 30,
  studio: { W: 960, H: 540, fov: 40, fog: [0xc9b6d8, 20, 70], ss: 3, rChar: 6 },
  subTop: '80%',
  subs: [[0.7, 1.4, 'MEET'], [1.4, 2.3, 'KAI'],
         [6.3, 7.2, 'WHITE'], [7.2, 8.0, 'CURTAIN'], [8.0, 8.9, 'BANGS'],
         [10.7, 11.9, 'TEAL EYES'],
         [12.2, 13.0, 'RED'], [13.0, 13.9, 'SCARF'],
         [16.4, 17.4, 'KAI'], [17.4, 18.8, 'MAIN CHARACTER']],
  backOk: [0],

  async setup(S) {
    sky(S, { top: '#2f3f8f', mid: '#8a6fb8', bottom: '#f2b48a', clouds: [] }); ground(S); village(S);
    // phông xa vẽ bằng Codex (tools/codex-anh.sh ... backdrop): đồi, làng xa, cối xay gió, trời hoàng hôn
    await backdrop(S, '/youtube-studio/channels/If do/nhan-vat/kai/bo-canh/lang-hoang-hon.png', { horizon: 0.3, copies: 3 });
    S.sun.color.set(0xffe6d0);
    const spots = [[0, 0, 1.3]];
    stall(S, -3.4, -3.6, 0.4); bench(S, 2.8, -2.4, -0.5); lampPost(S, -2.2, -1.2); fence(S, 3.9, -4.6, 0.2, 3);
    barrel(S, -2.8, -2.0); crate(S, 2.1, -3.5, 0.3); crate(S, 2.6, -3.7, 0.9, 0.8); flowers(S, -1.5, -2.7);
    scatter(S, { area: [-7, 7, -11, -4], n: 12, avoid: spots });
    groundDetail(S, { area: [-5, 5, -5, 4], n: 34, avoid: spots });
    bush(S, -2.2, 2.4, 0.3, 1.1); flowers(S, 1.9, 2.7); flowers(S, -1.3, 3.3, 1.2, 0.9); crate(S, 2.4, 1.6, 0.5, 0.9); barrel(S, -2.6, 1.2);
    bush(S, 3.0, -0.9, 1.0, 0.9, 0x5f9f3a); fence(S, -3.8, 0.2, 1.4, 2.5);
    house(S, -7.6, 1.0, 4.0, 3.4, 2.9, 1.4, 0xd8743a); tree(S, -5.3, 3.3, 0.8); house(S, 7.3, 2.5, 4.0, 3.4, 2.8, -1.5); tree(S, 5.1, -1.6, 0.7);
    tree(S, -3.1, -5.6, 0.75); tree(S, 3.5, -6.1, 0.7); stall(S, 1.3, -4.7, -0.2, 1, 0x3a7fc0); barrel(S, 0.4, -3.3); bush(S, -1.1, -3.9, 0.4, 0.9);
    const kai = S.person({ ...KAI });
    kai.root.position.set(0, 0, 0);
    S.scene.add(kai.root);
    return { kai };
  },

  frame(S, t, { kai }) {
    const { ss, lerp, blink, mixPose, V3 } = S;
    // ---- diễn xuất ----
    const turn = ss(0.9, 1.7, t);                       // quay lưng → quay mặt (lộ tóc + mặt)
    kai.root.rotation.y = lerp(Math.PI, 0, turn) + 0.12 * Math.sin(t * 0.7) * ss(2, 3, t);
    kai.body.position.y = 0.012 * Math.sin(t * 2.2);     // thở
    kai.wind = 0.6 + 0.4 * ss(11.8, 12.4, t) - 0.3 * ss(15.5, 16.5, t);
    const R = kai.arms[0], L = kai.arms[1];
    // 3,6–4,8: siết nắm đấm (cận găng/cổ tay áo) · 12–14: đấm thẳng về máy (hero)
    const fistA = ss(3.5, 3.9, t) * (1 - ss(4.8, 5.1, t));
    const hero = ss(12.1, 12.5, t) * (1 - ss(14.2, 14.6, t));
    const raise = Math.max(fistA, hero);
    R.ctl.target = raise > 0 ? V3(lerp(-0.34, hero > 0 ? -0.2 : -0.5, raise), lerp(0.95, hero > 0 ? 1.42 : 1.34, raise), lerp(0.08, hero > 0 ? 0.68 : 0.4, raise)) : null;
    R.ctl.hint = V3(-1, -0.4, -0.3);
    R.ctl.pose = mixPose('relax', 'fist', Math.min(1, raise * 1.4));
    // tay trái: đút hờ ra sau hông khi đứng chất (giữ xa thân → không xuyên)
    L.ctl.pose = 'relax';
    // ---- mặt ----
    const eyeOpen = t > 10.4 && t < 11.0 ? ss(10.4, 11.0, t) : blink(t, [2.6, 5.6, 9.2, 15.2]);
    const smirk = ss(13.0, 13.4, t) * (1 - ss(16.0, 16.4, t));
    kai.setFace({ open: eyeOpen, smile: 0.05 + 0.55 * smirk, browTilt: hero * 0.6, look: t < 6 ? [0.2, 0] : t > 14 ? [0, 0] : [-0.1, 0.05], squint: 0.15 * hero });
    kai.head.rotation.y = 0.15 * Math.sin(t * 0.5) * (1 - hero);
    kai.head.rotation.x = -0.06 * hero;
    // ---- máy quay (16:9) ----
    const F = (size, o) => frameOf(S, kai, size, o);
    cameraTrack(S, t, [
      { at: 0,    a: at([2.2, 0.9, 8.0], [0, 1.0, 0]), b: at([0.7, 0.8, 4.6], [0, 1.15, 0]), ease: 'out' },          // mở: đẩy vào, quay lưng rồi quay lại
      { at: 2.4,  a: at([0.75, 0.22, 1.3], [0, 0.22, 0.1]),  b: at([0.55, 0.3, 1.05], [0, 0.25, 0.1]) },                         // chi tiết giày
      { at: 3.6,  a: at([-1.25, 1.45, 1.4], [-0.3, 1.32, 0.35]), b: at([-1.05, 1.45, 1.15], [-0.3, 1.34, 0.4]) },                  // chi tiết nắm đấm + cổ tay áo
      { at: 4.8,  a: F('mcu', { side: 0.55, aimY: 0.66 }), b: F('mcu', { side: 0.35, aimY: 0.72 }) },                              // khăn + khoá kéo
      { at: 6.0,  a: F('full', { side: 0, dist: 0.78 }), b: F('full', { side: 0, dist: 0.78 }), orbit: Math.PI * 2, ease: 'linear' },                      // xoay 360 quanh nhân vật
      { at: 9.0,  a: F('close', { side: 0.75, height: 'high' }), b: F('close', { side: 0.45, height: 'high', dist: 0.85 }) },     // tóc nhìn trên–chéo
      { at: 10.4, a: F('close', { dist: 0.62, aimY: 0.86 }), b: F('close', { dist: 0.52, aimY: 0.86 }) },                         // mắt mở
      { at: 12.0, a: F('medium', { height: 'low', side: -0.75 }), b: F('medium', { height: 'low', side: -0.55, dist: 0.85 }), shake: 0.5 }, // hero góc thấp
      { at: 14.0, a: F('mcu', { side: -0.6 }), b: F('mcu', { side: -0.45, dist: 0.9 }) },                                          // nhếch mép
      { at: 16.0, a: F('full', { height: 'high', side: 0.4 }), b: F('wide', { height: 'high', side: 0.55 }), ease: 'in' },         // kéo ra kết
    ]);
  },
};
