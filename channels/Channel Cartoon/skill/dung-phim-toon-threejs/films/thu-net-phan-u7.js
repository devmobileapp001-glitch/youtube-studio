// thu-net-phan-u7.js — phim mẫu 4 kiểu nét phấn u7 + góc máy mới (luật 20, references/net-phan.md). 8 s.
// R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"; node "$R" <file này> stills <thư mục> 1.5 3.4 4.4 6 7.5
import { sky, ground, village, tree, barrel, crate, bush, groundDetail } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/world.js';
import { frameOf, cameraTrack, push, drift, thirds, trackSide, insert, topDown, groundLow, eyes } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';
import { chalkShape, fromTrail, chalkMorph, chalkDecal, chalkText, chalkStroke } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/chalk.js';

// đường viền người phấn đứng (toạ độ phẳng x,y; đặt ở z cố định), cao 2,4
const standing = [
  [[-0.32, 0.02], [-0.3, 0.9], [-0.42, 1.0], [-0.55, 1.55], [-0.32, 1.62], [-0.16, 1.72], [-0.24, 1.98], [-0.1, 2.36], [0.1, 2.36], [0.24, 1.98], [0.16, 1.72], [0.32, 1.62], [0.55, 1.55], [0.42, 1.0], [0.3, 0.9], [0.32, 0.02]],
  [[-0.05, 0.02], [-0.03, 0.85], [0.03, 0.85], [0.05, 0.02]],
];
const squat = [                                            // ngồi nâng tạ
  [[-0.5, 0.02], [-0.55, 0.55], [-0.3, 0.85], [-0.42, 1.35], [-0.2, 1.45], [-0.24, 1.7], [-0.1, 2.0], [0.1, 2.0], [0.24, 1.7], [0.2, 1.45], [0.42, 1.35], [0.3, 0.85], [0.55, 0.55], [0.5, 0.02]],
  [[-0.42, 1.3], [-0.5, 0.62]], [[0.42, 1.3], [0.5, 0.62]],
  [[-1.1, 0.6], [1.1, 0.6]], [[-0.95, 0.35], [-0.95, 0.85]], [[0.95, 0.35], [0.95, 0.85]],   // thanh tạ = nét chốt, vẽ cuối
];
const car = [                                              // thân xe (vẽ liền), bánh xe để CUỐI
  [[-1.9, 0.35], [-1.95, 0.75], [-1.2, 0.85], [-0.7, 1.35], [0.6, 1.35], [1.1, 0.85], [1.9, 0.75], [1.95, 0.35], [1.4, 0.3], [-1.4, 0.3], [-1.9, 0.35]],
];
const wheel = (cx) => Array.from({ length: 17 }, (_, i) => [cx + 0.3 * Math.cos(i / 16 * Math.PI * 2), 0.3 + 0.3 * Math.sin(i / 16 * Math.PI * 2)]);
const at3 = (s, x0, z) => s.map(st => st.map(([x, y]) => [x0 + x, y, z]));

export default {
  title: 'THU NET PHAN U7', duration: 8, fps: 30,
  subs: [[0.3, 1.0, 'A FAMILY'], [1.0, 2.2, 'CAR'], [2.6, 3.4, 'STRONGEST'], [3.4, 4.4, 'MAN'], [4.6, 6.0, '98 METERS']],
  backOk: [0],
  setup(S) {
    sky(S); ground(S); village(S);
    const spots = [[0, 0, 1.6], [1.35, -0.6, 1.2], [0, 6, 1.5]];
    tree(S, -5, -4, 0.8); tree(S, 5, -5, 0.7); barrel(S, -3.2, -2); crate(S, 3.6, 1.8, 0.3); bush(S, -2.6, 2.2, 0.3, 1);
    groundDetail(S, { area: [-5, 5, -5, 8], n: 30, avoid: spots });
    const boy = S.person({ shirt: 0xf2c53d, pants: 0x4a3a32, hair: 0x1f1a1f, style: 'spiky', face: true, shoe: 0x3d4f8a });
    boy.root.position.set(0, 0, 0); boy.root.rotation.y = Math.PI / 2; S.scene.add(boy.root);   // nhìn sang +x
    // B. vệt chân → xe hơi bao quanh nhân vật (mặt phẳng z = -0.4 sau lưng), bánh xe vẽ cuối
    const body = at3(car, 0, -0.4)[0];
    const carShape = chalkShape(S, [fromTrail([-0.2, 0.03, 0.05], body), ...at3([wheel(-1.15), wheel(1.15)], 0, -0.4)], { mode: 'draw' });
    // A + D. người phấn hiện từ bụi cạnh nhân vật rồi đổi tư thế sang ngồi nâng tạ
    const ghostA = chalkShape(S, at3(standing, 1.35, -0.6), { mode: 'appear', closed: [] });
    const ghostB = chalkShape(S, at3(squat, 1.35, -0.6), { mode: 'appear', dust: 30 });
    const morph = chalkMorph([ghostA, ghostB], [3.4, 3.9]);
    // C. decal "98 METERS" + vạch trên đất
    const dec = chalkDecal(S, { w: 3.2, h: 2, draw(ctx, W, H, u) {
      chalkStroke(ctx, Array.from({ length: 20 }, (_, i) => [W * 0.18 + i * 0.6, H * (0.05 + i * 0.045)]), { w: 16, u });
      chalkText(ctx, '98', W * 0.55, H * 0.36, 200); chalkText(ctx, 'METERS', W * 0.55, H * 0.66, 92);
    } });
    dec.mesh.position.set(0, 0.012, 6); dec.mesh.rotation.z = 0.12;
    return { boy, carShape, ghostA, ghostB, morph, dec };
  },
  frame(S, t, { boy, carShape, ghostA, ghostB, morph, dec }) {
    const { ss } = S;
    boy.setFace({ open: S.blink(t, [2.2, 5.5]), smile: 0.3 });
    cameraTrack(S, t, [
      { at: 0, a: thirds(trackSide(S, boy, 'wide', { lr: -1, lead: 0 }), -1, 0.1), b: push(thirds(trackSide(S, boy, 'wide', { lr: -1, lead: 0 }), -1, 0.1), 0.04) },  // ngang, máy gần đứng khi nét đang vẽ
      { at: 2.4, a: thirds(frameOf(S, boy, "wide", { side: -0.9 }), -1, 0.15), b: push(thirds(frameOf(S, boy, "wide", { side: -0.9 }), -1, 0.15), 0.03) },          // lệch 1/3, chừa chỗ cho người phấn
      { at: 4.5, a: topDown(S, [0, 0, 6], { h: 4.2, rot: 0.2 }), b: drift(topDown(S, [0, 0, 6], { h: 4.0, rot: 0.32 }), [0.25, 0, 0.1]) },                        // decal: máy phải TRÔI
      { at: 6.2, a: groundLow(S, boy, { side: -0.6 }), b: push(groundLow(S, boy, { side: -0.5 }), 0.05) },
      { at: 7.1, a: eyes(S, boy, { dist: 1.3, side: -0.3 }), b: push(eyes(S, boy, { dist: 1.3, side: -0.3 }), 0.06), fov: 40 },
    ]);
    carShape.set(ss(0.3, 2.0, t), 1 - ss(2.3, 2.4, t), t);
    if (t < 3.4) { ghostA.set(ss(2.6, 3.2, t), t > 2.5 && t < 4.5 ? 1 : 0, t); ghostB.set(0, 0, t); }
    else morph.set(t < 4.5 ? t : -1, 1);
    dec.set(1, t > 4.5 && t < 6.2 ? 1 : 0);
  },
};
