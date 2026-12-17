// <slug>.js — 1 cảnh = 1 file phim. Chép file này vào thư mục video (trong /Users/user), sửa setup/frame.
// Quy trình: check → duyet (đọc báo cáo + ảnh tổng) → stills → video. Xem SKILL.md.
// R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"; node "$R" <file này> duyet
import { sky, ground, village, house, tree, rock, gate, glowOrb, groundDetail, crate, barrel, fence, bush, lampPost, bench, flowers, stall, scatter }
  from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/world.js';
import { frameOf, ots, twoShot, at, cameraTrack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';

export default {
  title: 'TÊN CẢNH', duration: 5, fps: 30,
  // phụ đề từng chữ (tiếng Anh Mỹ, IN HOA): [bắt đầu, kết thúc, chữ]
  subs: [[0.3, 0.9, 'HEY'], [0.9, 1.6, 'YOU!'], [2.2, 2.8, 'WHAT'], [2.8, 3.4, 'IF...']],
  // groundAt: (x, z) => 0,                 // cao độ mặt đất cho bộ kiểm tra chân (đá, bậc...)
  // backOk: [1],                         // người được phép quay lưng vào máy (vd. người đứng trước trong shot qua vai)
  backOk: [0, 1],                         // shot qua vai: người đứng trước quay lưng vào máy là đúng
  // touch: ['0-1'],                       // cặp người được phép chạm tay (bắt tay, nắm tay)
  // studio: { fov: 52, fog: [0xb4cfec, 18, 62] },

  setup(S) {
    sky(S); ground(S); village(S);
    // Bối cảnh dày: tiền – trung – hậu cảnh. Đạo cụ đặt TRÁNH chỗ nhân vật đứng/đi (avoid) → không xuyên.
    const spots = [[-0.55, 0, 1.0], [0.6, 0.3, 1.0]];           // [x, z, bán kính trống] chỗ nhân vật
    stall(S, -3.2, -3.5, 0.4); bench(S, 2.6, -2.2, -0.5); lampPost(S, -2.0, -1.0); fence(S, 3.8, -4.5, 0.2, 3);
    barrel(S, -2.6, -1.8); crate(S, 2.0, -3.4, 0.3); crate(S, 2.5, -3.6, 0.9, 0.8); flowers(S, -1.4, -2.6);
    scatter(S, { area: [-6, 6, -10, -4], n: 10, avoid: spots });
    groundDetail(S, { area: [-4.5, 4.5, -5, 4], n: 30, avoid: spots });     // mặt đất có cỏ, đá lát, vũng nước
    // tiền cảnh (gần máy, hai mép khung) → nửa dưới khung không trơn
    bush(S, -1.9, 2.3, 0.3, 1.1); flowers(S, 1.7, 2.6); flowers(S, -1.2, 3.2, 1.2, 0.9); crate(S, 2.2, 1.5, 0.5, 0.9); barrel(S, -2.4, 1.2);
    bush(S, 2.8, -0.8, 1.0, 0.9, 0x5f9f3a); fence(S, -3.6, 0.2, 1.4, 2.5);
    // trung cảnh (sau lưng nhân vật 1–3 m): lấp mảng cát trống giữa người và làng
    house(S, -7.5, 1.0, 4.0, 3.4, 2.9, 1.4, 0xd8743a); tree(S, -5.2, 3.2, 0.8); house(S, 7.2, 2.5, 4.0, 3.4, 2.8, -1.5); tree(S, 5.0, -1.5, 0.7);
    tree(S, -3.0, -5.5, 0.75); tree(S, 3.4, -6.0, 0.7); stall(S, 1.2, -4.6, -0.2, 1, 0x3a7fc0); barrel(S, 0.3, -3.2); bush(S, -1.0, -3.8, 0.4, 0.9);
    // Nhân vật RIÊNG của studio (không chép nhân vật kênh khác):
    const boy = S.person({ shirt: 0xf2c53d, pants: 0x4a3a32, hair: 0x1f1a1f, style: 'spiky', face: true, shoe: 0x3d4f8a });
    const girl = S.person({ shirt: 0x8a5ec0, pants: 0x3c7fb0, hair: 0xd9792f, style: 'pigtail', skirt: true, face: true, scale: 0.93, shoe: 0x2a2228 });
    boy.root.position.set(-0.55, 0, 0); boy.root.rotation.y = 0.35;
    girl.root.position.set(0.6, 0, 0.3); girl.root.rotation.y = -0.45;   // cách nhau ≥ 1,1 → tay không chạm
    S.scene.add(boy.root, girl.root);
    return { boy, girl };                    // trạng thái chuyển sang frame()
  },

  frame(S, t, { boy, girl }) {
    const { ss, lerp, blink, mixPose, V3 } = S;
    // MÁY QUAY: mỗi phần tử = 1 shot (cắt cảnh ở `at`), trong shot máy chạy a → b. Mỗi lần cắt đổi cỡ cảnh/góc.
    cameraTrack(S, t, [
      { at: 0,   a: twoShot(S, boy, girl, 'full', { side: 0.15 }), b: twoShot(S, boy, girl, 'full', { side: -0.05, dist: 0.9 }) },  // toàn: đẩy vào + trôi
      { at: 1.6, a: ots(S, girl, boy, 'medium', { lr: -1 }), b: ots(S, girl, boy, 'mcu', { lr: -1 }), shake: 0.3 },                   // qua vai bé gái → mặt cậu bé
      { at: 3.0, a: ots(S, boy, girl, 'mcu', { lr: 1 }), b: ots(S, boy, girl, 'close', { lr: 1 }) },                                  // ĐỐI: qua vai cậu bé → mặt bé gái
      { at: 4.1, a: twoShot(S, boy, girl, 'full', { side: 0.5, height: 'high' }), b: twoShot(S, boy, girl, 'full', { side: 0.65, height: 'high', dist: 0.88 }) }, // toàn cao: kết cảnh
    ]);
    // ĐỘNG TÁC — arms[0] = tay PHẢI (s=-1), arms[1] = tay TRÁI. Vẫy tay bằng IK cạnh đầu, lắc cổ tay.
    const wave = ss(0.2, 0.5, t) * (1 - ss(1.0, 1.25, t)), w = Math.sin((t - 0.2) * 11);   // vẫy XONG trước khi xoay người
    const R = boy.arms[0];
    R.ctl.target = wave > 0 ? V3(lerp(-0.4, -0.5, wave), lerp(1.0, 1.82, wave), lerp(0.05, 0.16, wave)) : null;
    R.ctl.hint = V3(-1, -0.7, -0.2);
    Object.assign(R.ctl, { wristZ: 0.35 * w * wave, wristX: -0.1 * wave, twist: 0.2 * wave, pose: mixPose('relax', 'open', wave) });
    boy.setFace(wave > 0.3 ? { happy: 1, mouthOpen: 0.5 + 0.25 * Math.sin(t * 15), smile: 1 } : { open: blink(t, [2.6]), smile: 0.5, look: [0.6, 0] });
    // từ 1,4 s hai người quay vào nhau để nói chuyện (cần cho shot qua vai: thấy MẶT người đối diện)
    const turn = ss(1.25, 1.6, t);
    boy.root.rotation.y = lerp(0.35, 1.25, turn); girl.root.rotation.y = lerp(-0.45, -1.35, turn);
    girl.head.rotation.y = 0.15 * ss(1.0, 1.4, t);
    girl.setFace(t > 3.0 ? { wide: 1, mouthO: 0.6, brow: 0.07, look: [-0.3, 0] } : { open: blink(t, [1.2]), smile: 0.6, look: [-0.6, 0] });
    // KHÔNG gọi update()/draw(): boot.js tự làm
  },
};
