// vo-si-chuyen-dong.js — VÕ SĨ TÓC VÀNG (v33, 11/12/2026): đi bộ → tăng tốc CHẠY → dừng → NHẢY xoay 450° đáp mặt về máy →
// bài quyền (mã bộ đấm liên hoàn, cung bộ gạt + đấm nghịch, đá tống trước, thủ thế, hạ bộ, lướt tới, xoay người đá ngang, chào) → nhún, BAY vút lên trời.
// Sửa tư thế đòn (11/12): đấm xoay vai vào đòn (ry ±0,38–0,5) + đổ người nhẹ; đá tống ngả thân RA SAU; đá ngang thân ngả NGƯỢC phía chân đá (rz −).
// R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"; node "$R" <file này> check 2 → video
import { backdrop, sky, ground, village, house, tree, groundDetail, crate, barrel, fence, bush, lampPost, bench, flowers, stall, scatter }
  from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/world.js';
import { at, cameraTrack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';
import { legPose } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/walk.js';
import { fighter } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/fighter.js';
import { sample, applyPose, STAND, ARM } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/vo-thuat.js';
import { footDebris } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/fx-combat.js';

const JT = 4.65;          // bắt đầu nhún nhảy
const T0 = JT + 1.95;     // bắt đầu bài quyền (đáp xong, mặt về máy, x = 0)
const TF = T0 + 12.4;     // bắt đầu bay
const STOP_X = -0.7;      // chạy dừng ở đây, nhảy tới x = 0
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const L = (a, b, u) => a + (b - a) * u;

// ---------- DI CHUYỂN: đi bộ → chạy → hãm (tích phân vận tốc & pha bước, liền mạch khi đổi sải) ----------
const runW = t => sm(1.9, 2.4, t) * (1 - sm(4.0, 4.55, t));                                   // độ "chạy" (dáng chạy) 0..1
const vel = t => L(t < 0.15 ? 0 : 1.15 * sm(0.15, 0.45, t), 4.4, sm(2.0, 2.55, t)) * (1 - sm(3.85, 4.62, t));   // m/s
const strideD = t => L(1.3, 2.4, runW(t));
const LOCO = (() => {       // bảng tra 240 Hz: quãng đường + pha bước
  const dt = 1 / 240, N = Math.ceil(JT / dt) + 2, dist = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 1; i < N; i++) { const t = i * dt, v = vel(t); dist[i] = dist[i - 1] + v * dt; ph[i] = ph[i - 1] + v * dt / strideD(t); }
  return { dt, dist, ph, total: dist[N - 1] };
})();
const X0 = STOP_X - LOCO.total;
const lookup = (arr, t) => { const f = clamp(t, 0, JT) / LOCO.dt, i = Math.floor(f), u = f - i; return L(arr[i], arr[Math.min(arr.length - 1, i + 1)], u); };

// chân chạy: pha tì ngắn 36%, pha đưa gót đá cao ra sau rồi vung gối tới
function runLeg(phase, D, ss) {
  const ST = 0.36, p = ((phase % 1) + 1) % 1;
  if (p < ST) { const u = p / ST; return { z: (ST / 2) * D - p * D, y: 0, ankle: -0.1 * (1 - ss(0, 0.2, u)) + 0.75 * ss(0.55, 1, u) }; }
  const q = (p - ST) / (1 - ST), qq = Math.pow(q, 1.25), e = qq * qq * qq * (qq * (qq * 6 - 15) + 10);
  return { z: -(ST / 2) * D + e * ST * D - 0.16 * Math.sin(Math.PI * q) * (1 - q), y: 0.42 * Math.sin(Math.PI * Math.pow(q, 0.62)) * (1 - 0.2 * q), ankle: L(0.95, -0.1, ss(0, 0.85, q)) };
}
function locomote(S, v, t) {
  const { ss, lerp, V3 } = S, TAU = Math.PI * 2;
  const dist = lookup(LOCO.dist, t), ph = lookup(LOCO.ph, t), w = runW(t), sp = vel(t), mv = clamp(sp / 0.45), D = strideD(t);
  v.root.position.set(X0 + dist, 0, 0); v.root.rotation.y = Math.PI / 2;
  const side0 = Math.sign(v.legs[0].H.x) || -1;
  const bobW = 0.022 * -Math.cos(2 * TAU * (ph - 0.06)) - 0.04, bobR = -0.1 + 0.075 * Math.max(0, Math.cos(2 * TAU * (ph - 0.43)));
  const bob = mv * L(bobW, bobR, w), sway = mv * (1 - w) * 0.03 * side0 * Math.cos(TAU * (ph - 0.3));
  v.body.position.set(sway, bob, 0);
  v.body.rotation.set(mv * L(0.045, 0.3, w), mv * w * 0.13 * Math.sin(TAU * (ph - 0.1)), -0.025 * mv * (1 - w) * side0 * Math.cos(TAU * (ph - 0.3)));
  v.body.updateMatrix();
  const inv = new S.THREE.Matrix4().copy(v.body.matrix).invert();
  v.legs.forEach((l, i) => { const pi = ph + (i ? 0.5 : 0), a = legPose(pi, D, lerp, ss), b = runLeg(pi, D, ss);
    const z = L(a.z, b.z, w), y = L(a.y, b.y, w), an = L(a.ankle, b.ankle, w);
    l.ctl.foot = V3(l.H.x * 0.9, l.ankleH + y * mv, L(i ? 0.02 : 0, z, mv)).applyMatrix4(inv); l.ctl.ankle = an * mv; l.ctl.yaw = 0; });
  v.arms.forEach((a, i) => { const c = Math.cos(TAU * (ph + (i ? 0.5 : 0) - 0.08)) * mv, fwd = Math.max(0, -c);
    const walkC = { raise: 0.15 + 0.03 * fwd, flex: -0.48 * c + 0.08, bend: 0.28 + 0.38 * fwd, wristX: 0.1 + 0.12 * fwd };
    const runC = { raise: 0.2, flex: -0.95 * c + 0.22, bend: 1.5 + 0.15 * fwd, wristX: 0.1 };
    Object.assign(a.ctl, { target: null, palm: null, finger: null, orientW: 0, plane: L(0.05, 0.12, w), twist: L(0.2, 0.3, w), wristZ: 0,
      raise: L(walkC.raise, runC.raise, w), flex: L(walkC.flex, runC.flex, w), bend: L(walkC.bend, runC.bend, w), wristX: L(walkC.wristX, runC.wristX, w),
      pose: w > 0.4 ? 'fist' : S.mixPose('relax', 'fist', 0.55) }); });
  v.head.rotation.set(-mv * L(0.045, 0.22, w) + 0.02 * Math.cos(2 * TAU * (ph - 0.05)) * mv, 0, 0);
  return { sp, w };
}

// ---------- NHẢY: nhún → bật → co gối giữa không → duỗi đón đất → đáp nhún → đứng ----------
const OPEN = (x, y, z, s) => ({ t: [x, y, z], h: [s, 0.2, -1], p: 'open' });
const JUMP = [
  { ...STAND, t: 0 },
  { t: 0.32, d: 0.3, ease: 'smooth', b: [0, -0.36, 0, 0.38, 0, 0], fR: [-0.17, 0.04, -0.1, 0, 0], fL: [0.17, 0.04, 0.1, 0, 0],
    aR: OPEN(-0.32, 1.05, -0.42, -1), aL: OPEN(0.32, 1.05, -0.42, 1), h: [-0.25, 0, 0], face: 'grit' },
  { t: 0.47, d: 0.14, ease: 'snap', b: [0, 0.06, 0, -0.06, 0, 0], fR: [-0.12, 0, -0.05, 0.75, 0], fL: [0.12, 0, 0.05, 0.75, 0],
    aR: { t: [-0.22, 2.35, 0.3], h: [-1, -0.2, 0], p: 'fist' }, aL: { t: [0.22, 2.35, 0.3], h: [1, -0.2, 0], p: 'fist' }, h: [-0.2, 0, 0], face: 'shout' },
  { t: 0.78, d: 0.25, ease: 'smooth', b: [0, 0, 0, 0.14, 0, 0], fR: [-0.15, 0.12, 0, 0.5, 0.55], fL: [0.15, 0.08, 0, 0.5, 0.62],
    aR: { t: [-0.42, 1.4, 0.38], h: [-1, -0.3, 0], p: 'fist' }, aL: { t: [0.42, 1.4, 0.38], h: [1, -0.3, 0], p: 'fist' }, h: [0, 0, 0] },
  { t: 1.08, d: 0.2, ease: 'smooth', b: [0, -0.02, 0, 0.05, 0, 0], fR: [-0.16, 0.06, -0.1, 0.4, 0.12], fL: [0.16, 0.04, 0.1, 0.4, 0.15],
    aR: { t: [-0.62, 1.55, 0.15], h: [-1, 0, 0], p: 'open' }, aL: { t: [0.62, 1.55, 0.15], h: [1, 0, 0], p: 'open' } },
  { t: 1.22, d: 0.1, ease: 'snap', b: [0, -0.34, 0, 0.32, 0, 0], fR: [-0.18, 0.04, -0.1, 0, 0], fL: [0.18, 0.04, 0.1, 0, 0],
    aR: { t: [-0.45, 1.3, 0.45], h: [-1, 0, 0], p: 'fist' }, aL: { t: [0.45, 1.3, 0.45], h: [1, 0, 0], p: 'fist' }, face: 'grit' },
  { t: 1.75, d: 0.45, ease: 'smooth', b: [0, 0, 0, 0, 0, 0], fR: STAND.fR, fL: STAND.fL, aR: null, aL: null, h: [0, 0, 0], face: 'calm' },
];
const J_UP = 0.47, J_DN = 1.22, J_H = 1.25;   // rời đất · chạm đất · độ cao đỉnh (m)

// ---------- BÀI QUYỀN (giây tính từ T0) — đã chỉnh độ nghiêng thân theo từng đòn ----------
const { chamberR, chamberL, guardR, guardL, punchR, punchL, saluteR, saluteL } = ARM;
const KATA = [
  { ...STAND, t: 0 },
  { t: 0.55, d: 0.35, ease: 'smooth', aR: saluteR, aL: saluteL, b: [0, -0.02, 0, 0.32, 0, 0], h: [0.25, 0, 0] },                 // chào quyền, cúi
  { t: 1.35, d: 0.3, ease: 'smooth', b: [0, 0, 0, 0, 0, 0], h: [0, 0, 0] },                                                        // ngẩng lên
  { t: 1.95, d: 0.3, aR: chamberR, aL: chamberL, b: [0, -0.3, 0, 0.06, 0, 0], fR: [-0.44, 0.02, -0.35, 0, 0], fL: [0.44, 0.02, 0.35, 0, 0], face: 'angry' },   // mã bộ
  // đấm mã bộ: vai bên đấm xoay vào đòn, vai kia kéo về, thân đổ nhẹ tới; đầu giữ nhìn thẳng (bù xoay thân)
  { t: 2.4, d: 0.13, ease: 'back', aR: punchR, aL: chamberL, b: [0, -0.31, 0.03, 0.12, 0.38, 0], h: [0, -0.3, 0] },
  { t: 2.8, d: 0.13, ease: 'back', aR: chamberR, aL: punchL, b: [0, -0.31, 0.03, 0.12, -0.38, 0], h: [0, 0.3, 0] },
  { t: 3.2, d: 0.13, ease: 'back', aR: punchR, aL: chamberL, b: [0, -0.33, 0.05, 0.15, 0.44, 0], h: [0, -0.34, 0], face: 'shout' },
  // cung bộ (chân trái trước) gạt thấp tay trái: thân xoay về bên gạt, hơi đổ xuống theo tay
  { t: 3.9, d: 0.3, aR: chamberR, aL: { t: [0.34, 1.02, 0.42], h: [1, 0.1, 0], p: 'fist' }, b: [0, -0.24, 0.05, 0.16, -0.3, 0], h: [0.05, 0.25, 0],
    fR: [-0.2, -0.5, -0.6, 0.15, 0], fL: [0.16, 0.5, 0.05, 0, 0], face: 'angry' },
  // đấm nghịch (tay phải): hông + vai phải xoay mạnh vào đòn, thân đổ tới theo chân trước, chân sau duỗi
  { t: 4.35, d: 0.14, ease: 'back', aR: { t: [-0.02, 1.64, 0.9], h: [-1, -0.3, 0], p: 'fist' }, aL: chamberL, b: [0, -0.27, 0.1, 0.2, 0.5, 0], h: [-0.1, -0.42, 0],
    fR: [-0.2, -0.55, -0.6, 0.3, 0], face: 'shout' },
  // co gối: thân thẳng, hơi ngả sau để giữ thăng bằng trên chân trụ trái
  { t: 4.92, d: 0.15, aR: guardR, aL: guardL, b: [0.03, -0.02, 0, -0.08, 0, -0.04], h: [0.06, 0, 0], fR: [-0.12, 0.25, 0, 0.5, 0.62], fL: [0.12, 0.05, 0.1, 0, 0], face: 'grit' },
  // ĐÁ TỐNG: thân ngả RA SAU đối trọng với chân, hông đẩy tới, tay thủ trước mặt
  { t: 5.06, d: 0.11, ease: 'back', b: [0.04, -0.05, -0.06, -0.32, 0.06, -0.05], h: [0.25, 0, 0], fR: [-0.1, 0.86, 0, 1.0, 0.98],
    aR: { t: [-0.22, 1.66, 0.38], h: [-1, -0.6, 0], p: 'fist' }, aL: { t: [0.3, 1.5, 0.25], h: [1, -0.5, 0], p: 'fist' }, face: 'shout' },
  { t: 5.27, d: 0.11, b: [0.03, -0.02, 0, -0.08, 0, -0.04], h: [0.06, 0, 0], fR: [-0.12, 0.25, 0, 0.5, 0.62], aR: guardR, aL: guardL },   // thu chân
  { t: 5.45, d: 0.14, b: [0, -0.3, 0.05, 0.22, 0.1, 0], h: [-0.05, -0.1, 0], fR: [-0.42, 0.32, -0.3, 0, 0], fL: [0.4, -0.12, 0.4, 0.1, 0],
    aR: { t: [-0.14, 1.66, 0.4], h: [-1, -0.7, 0], p: 'fist' }, aL: { t: [0.16, 1.62, 0.3], h: [1, -0.7, 0], p: 'fist' }, face: 'grit' },       // thủ thế
  { t: 6.65, d: 0.3, b: [0, -0.74, 0.05, 0.55, -0.15, 0.05], fR: [-0.4, 0.3, -0.3, 0, 0], fL: [0.36, -0.2, 0.3, 0.7, 0],
    aR: { t: [-0.3, 0.1, 0.62], h: [-1, 0.3, -0.5], p: 'open', w: true, palm: [0, -1, 0], finger: [-0.2, 0, 1] },
    aL: { t: [0.52, 1.5, -0.35], h: [1, 0.4, -0.4], p: 'fist' }, h: [-0.45, 0.1, 0], face: 'angry' },                             // hạ bộ chống tay
  { t: 7.2, d: 0.1, ease: 'smooth', b: [0, -0.8, 0.02, 0.6, -0.15, 0.05], fL: [0.36, -0.2, 0.3, 0.9, 0] },                       // dồn lực
  { t: 7.5, d: 0.3, b: [0, -0.32, 0.1, 0.45, 0.1, 0], fR: [-0.16, 0.55, 0, -0.1, 0.3], fL: [0.18, -0.55, 0.2, 0.9, 0.18],
    aR: { t: [-0.55, 1.45, -0.4], h: [-1, 0, -1], p: 'fist' }, aL: { t: [0.22, 1.62, 0.62], h: [1, -0.4, 0], p: 'fist' }, r: [0, 0.75, 0], face: 'shout', h: [-0.35, 0, 0] },   // lướt tới
  { t: 7.85, d: 0.25, ease: 'back', b: [0, -0.3, 0.05, 0.2, 0.1, 0], fR: [-0.42, 0.32, -0.3, 0, 0], fL: [0.4, -0.12, 0.4, 0.1, 0],
    aR: { t: [-0.14, 1.66, 0.4], h: [-1, -0.7, 0], p: 'fist' }, aL: { t: [0.16, 1.62, 0.3], h: [1, -0.7, 0], p: 'fist' }, r: [0, 1.35, 0], face: 'grit', h: [0, 0, 0] },   // đáp, thủ thế
  { t: 8.55, d: 0.3, b: [0, -0.1, 0, 0.05, 0, 0], fR: [-0.14, 0.02, 0, 0, 0], fL: [0.1, 0.02, 0, 0, 0], aR: guardR, aL: guardL, face: 'angry' },
  // xoay lưng, co gối phải ngang hông: thân bắt đầu ngả sang TRÁI (ngược chân đá)
  { t: 8.85, d: 0.2, ease: 'smooth', fR: [-0.14, 0.05, 0, 0.6, 0.58], b: [0.05, -0.06, 0, 0.02, 0, -0.22], h: [0, -0.5, 0.15], r: [0, 1.35, Math.PI * 0.9], face: 'grit' },
  // ĐÁ NGANG: chân phải duỗi thẳng sang phải ngang hông, thân ngả hẳn sang TRÁI (đối trọng), hông dồn về chân trụ,
  // đầu giữ thẳng & nhìn theo gót chân, tay phải duỗi dọc chân đá, tay trái thủ ngực
  { t: 9.05, d: 0.14, ease: 'back', fR: [-1.0, 0.04, 0, 0.3, 1.0], fL: [0.12, 0.02, 0.6, 0.2, 0], b: [0.12, -0.08, 0, 0.0, -0.05, -0.62],
    aR: { t: [-0.62, 1.5, 0.08], h: [-1, 0.3, -0.3], p: 'fist' }, aL: { t: [0.12, 1.66, 0.36], h: [1, -0.6, 0], p: 'fist' }, r: [0, 1.35, Math.PI * 1.5], face: 'shout', h: [0, -0.95, 0.5] },
  { t: 9.3, d: 0.18, fR: [-0.44, 0.02, -0.35, 0, 0], fL: [0.44, 0.02, 0.35, 0, 0], b: [0, -0.32, 0, 0.1, 0, 0], aR: punchR, aL: punchL, r: [0, 1.35, Math.PI * 2], h: [0, 0, 0], face: 'shout' },   // đáp mã bộ, song quyền
  { t: 10.3, d: 0.35, ease: 'smooth', fR: STAND.fR, fL: STAND.fL, b: [0, 0, 0, 0, 0, 0], aR: chamberR, aL: chamberL, face: 'calm' },
  { t: 10.85, d: 0.35, ease: 'smooth', aR: saluteR, aL: saluteL, b: [0, -0.01, 0, 0.12, 0, 0], h: [0.1, 0, 0] },                  // thu quyền chào
  { t: 11.8, d: 0.4, ease: 'smooth', aR: null, aL: null, b: [0, 0, 0, 0, 0, 0], h: [0, 0, 0] },
];
const KATA_X = 0, KATA_Z_END = 1.35;   // cuối bài quyền đứng ở (0, 1.35)

// ---------- BAY: nhún sâu, ngước trời → bật, nắm đấm phải vút lên → giữ thế bay vút ----------
const FLY = [
  { ...STAND, t: 0, r: [0, KATA_Z_END, Math.PI * 2] },
  { t: 0.45, d: 0.4, ease: 'smooth', b: [0, -0.42, 0, 0.32, 0, 0], fR: [-0.2, 0.02, -0.15, 0, 0], fL: [0.2, 0.02, 0.15, 0, 0],
    aR: { t: [-0.36, 1.1, -0.3], h: [-1, 0, -1], p: 'fist' }, aL: { t: [0.36, 1.1, -0.3], h: [1, 0, -1], p: 'fist' }, h: [-0.45, 0, 0], face: 'angry' },
  { t: 0.62, d: 0.15, ease: 'snap', b: [0, 0.05, 0, -0.1, 0, 0], fR: [-0.07, 0, 0, 1.1, 0.02], fL: [0.08, -0.06, 0, 1.1, 0.12],
    aR: { t: [-0.3, 2.6, 0.3], h: [-1, 0, 0], p: 'fist' }, aL: { t: [0.34, 1.2, -0.08], h: [1, 0, -1], p: 'fist' }, h: [-0.35, 0, 0], face: 'shout' },
  { t: 1.6, d: 0.6, ease: 'smooth', b: [0, 0.05, 0, -0.04, 0, 0.05], fR: [-0.06, -0.02, 0, 1.2, 0], fL: [0.07, -0.12, 0, 1.2, 0.18], h: [-0.2, 0, 0], face: 'angry' },
];
const F_UP = 0.6;
const flyY = t => { const u = t - TF - F_UP; return u <= 0 ? 0 : 2.6 * u * u + 1.2 * u; };

export default {
  title: 'VO SI — walk, run, jump, kata, fly', duration: TF + 3.4, fps: 30,
  studio: { W: 1280, H: 720, fov: 50, fog: [0xc9b6d8, 24, 80], ss: 2, rChar: 6 },
  subTop: '84%',
  subs: [[0.4, 1.6, 'MEET THE FIGHTER'], [2.3, 3.5, 'RUN'], [JT + 0.45, JT + 1.4, 'JUMP'], [T0 + 2.3, T0 + 3.4, 'HORSE STANCE'],
    [T0 + 4.9, T0 + 5.6, 'FRONT KICK'], [T0 + 9.0, T0 + 9.6, 'SIDE KICK'], [TF + 0.6, TF + 2.0, 'FLY']],
  backOk: [0],
  // đang NHẢY/BAY: mặt đất = chính đế giày (không phải lỗi lơ lửng)
  groundAt(x, z, p) {
    if (!p?.airborne) return 0;
    for (const l of p.legs) { const e = l.foot.getWorldPosition(new p.root.position.constructor());
      if (Math.abs(e.x - x) + Math.abs(e.z - z) < 1e-4) return e.y - l.ankleH * p.root.scale.x; }
    return 0;
  },

  async setup(S) {
    sky(S, { top: '#2f3f8f', mid: '#8a6fb8', bottom: '#f2b48a', clouds: [] }); ground(S); village(S);
    await backdrop(S, '/youtube-studio/channels/If do/nhan-vat/kai/bo-canh/lang-hoang-hon.png', { horizon: 0.3, copies: 3 });
    S.sun.color.set(0xffe6d0);
    // đường chạy x ∈ [X0, 0], z ≈ 0 và sân quyền quanh (0, 0–1,4) phải trống
    const spots = [[0, 0.7, 2.2], [-2.5, 0, 1.4], [-5, 0, 1.4], [-7.5, 0, 1.4], [-10, 0, 1.4]];
    stall(S, -3.6, -4.2, 0.4); bench(S, 3.2, -2.8, -0.5); lampPost(S, -2.6, -2.2); fence(S, 4.3, -5.0, 0.2, 3);
    barrel(S, 2.8, -1.6); crate(S, 2.4, -3.9, 0.3); crate(S, 2.9, -4.1, 0.9, 0.8); flowers(S, -1.6, -3.2);
    scatter(S, { area: [-12, 8, -12, -5], n: 16, avoid: spots });
    groundDetail(S, { area: [-11, 6, -5, 5], n: 40, avoid: spots });
    bush(S, -3.2, 3.6, 0.3, 1.1); flowers(S, 2.6, 3.6); crate(S, 3.4, 2.4, 0.5, 0.9); barrel(S, -4.4, 2.2);
    house(S, -8.6, -6.0, 4.0, 3.4, 2.9, 0.2, 0xd8743a); tree(S, -6.0, -5.2, 0.8); house(S, 8.2, 2.5, 4.0, 3.4, 2.8, -1.5); tree(S, 5.8, -1.8, 0.7);
    tree(S, -3.6, -6.3, 0.75); tree(S, 4.0, -6.8, 0.7); bush(S, -1.2, -4.4, 0.4, 0.9); tree(S, -9.5, -3.4, 0.8); barrel(S, -7.2, -2.4);
    const v = fighter(S, {}); v.main = true; S.scene.add(v.root);
    const dust = [footDebris(S, { count: 16, color: 0x9a8466 }), footDebris(S, { count: 20, color: 0x9a8466 }), footDebris(S, { count: 26, color: 0x9a8466 })];
    dust.forEach(d => d.g.traverse(m => { m.userData.noCollide = true; m.userData.fx = true; }));   // bụi là hiệu ứng, không phải vật cản
    return { v, dust };
  },

  frame(S, t, { v, dust }) {
    const { V3, blink } = S;
    const bl = blink(t, [1.2, 3.1, 7.4, 10.2, 13.4, 15.9, 18.4]);
    let vy = 0;
    if (t < JT) {
      const { w } = locomote(S, v, t);
      v.setFace({ mood: w > 0.5 ? 'angry' : 'calm', blink: bl, look: [t < 1.8 ? 0.6 : 0, 0] });
    } else if (t < T0) {
      const u = t - JT, P = sample(JUMP, u);
      applyPose(S, v, P, t, { root: false });
      const air = clamp((u - J_UP) / (J_DN - J_UP)), inAir = u > J_UP && u < J_DN, sa = air * air * (3 - 2 * air);
      vy = inAir ? J_H * 4 * air * (1 - air) : 0;
      v.root.position.set(L(STOP_X, KATA_X, sa), vy, 0);
      v.root.rotation.y = L(Math.PI / 2, -Math.PI * 2, sa);          // xoay 450° trên không, đáp mặt về máy
      v.setFace({ mood: P.face, blink: P.face === 'shout' ? 1 : bl });
    } else if (t < TF) {
      const P = sample(KATA, t - T0);
      applyPose(S, v, P, t);
      v.setFace({ mood: P.face, blink: P.face === 'shout' ? 1 : bl });
    } else {
      const P = sample(FLY, t - TF);
      applyPose(S, v, P, t, { breath: 0 });
      vy = flyY(t); v.root.position.y = vy;
      v.setFace({ mood: P.face, blink: P.face === 'shout' ? 1 : bl });
    }
    v.airborne = vy > 0.001;
    // bụi đất: bật nhảy · đáp đất · cất cánh
    dust[0].set(V3(STOP_X, 0, 0), t, JT + J_UP);
    dust[1].set(V3(KATA_X, 0, 0), t, JT + J_DN);
    dust[2].set(V3(0, 0, KATA_Z_END), t, TF + F_UP, 1.0);

    // ---------- MÁY QUAY ----------
    const vx = v.root.position.x;
    cameraTrack(S, t, [
      { at: 0, a: at([vx - 0.5, 1.5, 6.6], [vx + 0.6, 1.25, 0]), b: at([vx + 0.6, 1.6, 6.0], [vx + 0.4, 1.3, 0]), fov: 50 },                 // đi bộ: góc rộng lia theo
      { at: 1.9, a: at([vx + 1.4, 0.9, 3.5], [vx + 0.4, 1.2, 0]), b: at([vx + 1.8, 0.8, 3.7], [vx + 0.5, 1.15, 0]), fov: 52, shake: 0.5 },  // chạy: máy chạy song song trước mặt
      { at: 3.35, a: at([3.2, 0.4, 0.6], [vx, 1.0, 0]), b: at([3.4, 0.45, 1.1], [vx, 1.1, 0]), fov: 40, shake: 0.6 },                       // chạy ập vào máy góc thấp, hãm lại
      { at: JT + 0.1, a: at([0.8, 1.0, 5.6], [-0.3, 1.5, 0]), b: at([0.6, 1.05, 6.0], [-0.15, 1.6, 0]), fov: 54 },                         // nhảy: góc thấp vừa (không lộ mép vòm trời)
      { at: T0 - 0.15, a: at([0.9, 1.7, 5.4], [0, 1.4, 0]), b: at([0.3, 1.8, 3.9], [0, 1.6, 0]), fov: 50 },                                // đẩy vào lúc chào quyền
      { at: T0 + 1.8, a: at([-2.8, 0.95, 3.8], [0, 1.15, 0.2]), b: at([-2.4, 1.0, 3.4], [0, 1.2, 0.2]), fov: 48, shake: 0.4 },             // góc thấp 3/4: mã bộ đấm
      { at: T0 + 3.55, a: at([4.6, 1.5, 2.4], [0, 1.2, 0.2]), b: at([4.2, 1.6, 3.2], [0, 1.2, 0.2]), fov: 50 },                            // góc ngang: cung bộ, đấm nghịch
      { at: T0 + 4.7, a: at([2.6, 0.95, 2.6], [0, 1.2, 0.4]), b: at([2.3, 1.0, 2.9], [0, 1.25, 0.4]), fov: 48, shake: 0.6 },                // 3/4 thấp: đá tống (thấy rõ thân ngả sau)
      { at: T0 + 6.3, a: at([-3.0, 3.3, 3.2], [0, 0.6, 0.3]), b: at([-2.6, 2.9, 3.6], [0, 0.6, 0.4]), fov: 50 },                           // góc cao: hạ bộ
      { at: T0 + 7.15, a: at([4.8, 1.2, 0.2], [0, 1.0, 0.4]), b: at([4.8, 1.2, 1.8], [0, 1.0, 1.4]), fov: 52, shake: 0.5 },                // lia ngang theo cú lướt
      { at: T0 + 8.4, a: at([-6.4, 1.5, 3.4], [0, 1.25, 1.35]), b: at([-6.8, 1.5, 2.4], [0, 1.25, 1.35]), fov: 46, shake: 0.3 },            // vuông góc cú đá: thấy chân duỗi ngang & thân ngả ngược
      { at: T0 + 10.2, a: at([0.4, 1.6, 6.6], [0, 1.4, 1.35]), b: at([0.2, 1.8, 7.6], [0, 1.45, 1.35]), fov: 50 },                         // kéo ra: thu quyền chào
      { at: TF + 0.05, a: at([2.2, 0.8, 6.0], [0, 1.2, 1.35]), b: at([2.0, 0.7, 5.6], [0, 1.1, 1.35]), fov: 50 },                          // nhún lấy đà
      { at: TF + 0.58, a: at([1.2, 1.1, 6.2], [0, 1.7, 1.35]), b: at([1.3, 1.1, 6.6], [0, 1.8, 1.35]), fov: 54, shake: 0.8 },            // bật lên: lao vút ra khỏi khung, bụi cuộn dưới đất
      { at: TF + 1.5, a: at([1.6, vy + 4.4, 4.4], [0, vy + 0.6, 1.35]), b: at([1.2, vy + 4.2, 4.0], [0, vy + 0.9, 1.35]), fov: 50 },         // từ trên cao nhìn xuống: bay vút lên về phía máy, làng bên dưới
    ]);
  },
};
