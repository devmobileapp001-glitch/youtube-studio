// Phim mẫu 2 — shot cận "tay" (6 s): khoe khớp tay, bàn tay, chân (đi không trượt, vẫy, chống nạnh, chỉ, nắm đấm, nhảy,
// áp tay lên má, chắp tay, vỗ tay 3 lần không xuyên). Đây là CHUẨN tham chiếu cho mọi động tác tay/chân.
import { sky, ground, village, rock, gate } from '../engine/world.js';
export default {
  title: 'u8 — tay chân v8', duration: 6, fps: 30, single: true, subs: [],
  setup(S) {
    sky(S); ground(S); village(S); gate(S, { text: 'PROVE IT' }); rock(S);
    const B0 = S.person({ shirt: 0xf2c53d, pants: 0x4a3a32, hair: 0x1f1a1f, style: 'spiky', face: true, shoe: 0x3d4f8a });
    const G0 = S.person({ shirt: 0x8a5ec0, pants: 0x3c7fb0, hair: 0xd9792f, style: 'pigtail', skirt: true, face: true, scale: 0.93, shoe: 0x2a2228 });
    S.scene.add(B0.root, G0.root);
    G0.root.position.set(0.58, 0, 0.75); G0.root.rotation.y = -0.35;
    return { B0, G0 };
  },
  frame(S, t, { B0, G0 }) {
    const { camera, ss, lerp, blink, mixPose, V3 } = S;
  // ---- máy quay: toàn thân lúc đi → đẩy vào trung cảnh khi diễn tay ----
  const c1 = ss(1.5, 2.6, t), c2 = ss(4.4, 4.9, t);
  camera.position.set(lerp(0.15, 0.02, c1), lerp(1.2, 1.35, c1) - 0.1 * c2, lerp(5.0, 3.9, c1) + 0.45 * c2);
  camera.lookAt(lerp(0.1, 0.02, c1), lerp(0.95, 1.22, c1) - 0.15 * c2, 0.5);

  // ---- cậu bé: đi bộ không trượt chân ----
  const B = B0, D = 0.84, T0 = 0, T1 = 1.75;                 // D = chiều dài 1 chu kỳ (2 bước)
  const u = ss(T0, T1, t) * 0.55 + Math.min(1, Math.max(0, (t - T0) / (T1 - T0))) * 0.45;   // tốc độ giảm dần khi dừng
  const dist = u * 2 * D - 0.0001;                              // 2 chu kỳ = 4 bước
  B.root.position.set(-0.3, 0, -0.95 + dist); B.root.rotation.y = 0.12 * c1;
  const walkW = 1 - ss(T1 - 0.15, T1 + 0.2, t);
  const legPose = (ph) => {                                     // ph ∈ [0,1): 0–0.6 tì đất, 0.6–1 bước
    const p = ((ph % 1) + 1) % 1;
    if (p < 0.6) return { z: 0.3 * D - p * D, y: 0, ankle: 0.55 * ss(0.38, 0.6, p) };
    const q = (p - 0.6) / 0.4, e = q * q * (3 - 2 * q);
    return { z: -0.3 * D + e * 0.6 * D, y: 0.11 * Math.sin(Math.PI * q) * (1 - q * 0.3), ankle: lerp(0.5, -0.2, ss(0, 0.8, q)) };
  };
  const ph = dist / D;
  // nhún khi dừng (gối gập rồi duỗi), nhún chuẩn bị nhảy, nhảy, tiếp đất
  const settle = Math.sin(ss(T1 - 0.05, T1 + 0.45, t) * Math.PI) * 0.06;
  const squat = 0.2 * Math.sin(ss(4.55, 4.95, t) * Math.PI / 2) * (1 - ss(4.95, 5.05, t)) + 0.16 * Math.sin(ss(5.4, 5.85, t) * Math.PI);
  const jump = 0.32 * Math.sin(ss(4.98, 5.42, t) * Math.PI);
  const bob = walkW * (0.035 * Math.cos(4 * Math.PI * ph) - 0.035);
  B.body.position.y = bob - settle - squat;
  B.root.position.y = jump;
  B.legs.forEach((l, i) => {
    const lp = legPose(ph + (i ? 0.5 : 0));
    const ground = -B.body.position.y - jump;                  // mặt đất trong khung thân
    const restZ = i ? 0.02 : 0.0;
    const z = lerp(restZ, lp.z, walkW), y = lerp(0, lp.y, walkW);
    l.ctl.foot = V3(l.H.x * (1 + 0.15 * ss(4.5, 4.9, t) * (1 - ss(5.5, 5.9, t))), ground + l.ankleH + y, z);
    l.ctl.ankle = lerp(0, lp.ankle, walkW) + 0.55 * Math.sin(ss(4.98, 5.42, t) * Math.PI);   // duỗi mũi chân khi bay
    if (jump > 0.02) l.ctl.foot.y = ground + l.ankleH + jump * 0.35;   // chân hơi co trên không
  });
  // tay đung đưa ngược chân, cẳng tay trễ pha (follow-through)
  const sw = Math.sin(2 * Math.PI * ph) * walkW;
  const [aR, aL] = B.arms;                                       // aR: tay phải (s=-1), aL: tay trái
  const walkArm = (a, sgn) => Object.assign(a.ctl, { target: null, raise: 0.14, flex: 0.45 * sgn * sw, plane: 0,
    bend: 0.35 + 0.25 * Math.max(0, sgn * Math.sin(2 * Math.PI * ph - 0.7)) * walkW, twist: 0, wristX: 0.1, wristZ: 0, pose: 'relax' });
  walkArm(aR, 1); walkArm(aL, -1);
  // 2.0–3.5: tay trái chống nạnh (IK), tay phải vẫy (khuỷu bản lề, cổ tay lắc, ngón xoè)
  const wv = ss(1.9, 2.3, t) * (1 - ss(3.4, 3.7, t));
  if (wv > 0) {
    const wave = Math.sin((t - 2.0) * 11);
    Object.assign(aR.ctl, { raise: lerp(aR.ctl.raise, 0.55, wv), flex: lerp(aR.ctl.flex, 0.4, wv), plane: 1.85 * wv,
      bend: lerp(aR.ctl.bend, 1.95 + 0.3 * wave, wv), twist: -0.15 * wv, wristZ: 0.3 * wave * wv, wristX: -0.15 * wv, pose: mixPose('relax', 'open', wv) });
    const akimbo = ss(1.95, 2.35, t) * (1 - ss(4.4, 4.7, t));
    aL.ctl.target = V3(lerp(0.4, 0.3, akimbo), lerp(0.95, 1.06, akimbo), lerp(0.05, 0.02, akimbo));
    aL.ctl.hint = V3(1, 0.15, -0.6); aL.ctl.pose = mixPose('relax', 'fist', akimbo * 0.6); aL.ctl.twist = -1.2 * akimbo; aL.ctl.wristX = 0.5 * akimbo;
  }
  // 3.5–4.5: chỉ tay trái về phía bé gái (vai gập + dạng, khuỷu duỗi, ngón trỏ duỗi)
  const pt2 = ss(3.45, 3.8, t) * (1 - ss(4.45, 4.65, t));
  if (pt2 > 0) {
    aL.ctl.target = null;
    Object.assign(aL.ctl, { raise: lerp(0.14, 0.95, pt2), flex: lerp(0, 1.05, pt2), plane: 0, bend: lerp(0.35, 0.12, pt2), twist: 1.35 * pt2,
      wristX: 0.05, wristZ: -0.15 * pt2, pose: mixPose('relax', 'point', pt2) });
    B.root.rotation.y = 0.12 + 0.35 * pt2;
  }
  // 4.5–6: nắm đấm ăn mừng: hai tay co, nắm chặt, giật xuống khi nhún, giơ cao khi nhảy
  const fp = ss(4.45, 4.75, t);
  if (fp > 0) {
    const air = Math.sin(ss(4.98, 5.42, t) * Math.PI);
    [aR, aL].forEach((a, i) => Object.assign(a.ctl, { target: null, raise: lerp(a.ctl.raise, 0.55 + 1.6 * air, fp), flex: lerp(a.ctl.flex, 0.55 - 0.3 * air, fp),
      plane: lerp(a.ctl.plane, 0.9 * air, fp), bend: lerp(a.ctl.bend, 2.25 - 1.3 * air, fp), twist: lerp(a.ctl.twist, 0.3, fp),
      wristX: 0, wristZ: 0, pose: mixPose('relax', 'fist', fp) }));
    B.root.rotation.y = lerp(B.root.rotation.y, 0.1, fp);
  }
  B.torso.rotation.y = -0.12 * sw; B.torso.scale.y = 1 + Math.sin(t * 2.4) * 0.012;
  B.head.rotation.set(-0.06 * wv + 0.1 * squat, 0.25 * pt2, Math.sin(t * 2.1) * 0.04 + 0.08 * wv);
  const bf = { open: blink(t, [0.7, 2.9, 4.3]), smile: 0.5, look: [0, 0] };
  if (wv > 0.3) Object.assign(bf, { happy: 1, mouthOpen: 0.5 + 0.25 * Math.sin(t * 15), smile: 1 });
  else if (pt2 > 0.3) Object.assign(bf, { browTilt: 0.7, smile: 0.9, look: [0.8, 0] });
  else if (fp > 0.3) Object.assign(bf, { happy: 1, mouthOpen: 0.85, smile: 1, brow: 0.06 });
  B.setFace(bf);

  // ---- bé gái: đứng dồn trọng tâm, áp tay lên má, chắp tay, vỗ tay ----
  const G = G0, [gR, gL] = G.arms;
  const shift = Math.sin(t * 1.6) * 0.03;
  G.body.position.set(shift, -0.01 - 0.012 * Math.abs(Math.sin(t * 1.6)), 0);
  G.legs.forEach((l, i) => { l.ctl.foot = V3(l.H.x - shift + (i ? 0.03 : -0.03), -G.body.position.y + l.ankleH, i ? -0.03 : 0.04); l.ctl.yaw = i ? -0.15 : 0.15; });
  G.legs[1].ctl.ankle = 0.25 * ss(2.0, 2.4, t) * (1 - ss(3.4, 3.7, t));   // nhón gót e thẹn
  [gR, gL].forEach(a => Object.assign(a.ctl, { target: null, hint: null, raise: 0.13, flex: 0.05, plane: 0, bend: 0.3, twist: 0, wristX: 0.1, wristZ: 0, pose: 'relax' }));
  const cheek = ss(2.0, 2.45, t) * (1 - ss(3.3, 3.6, t));
  if (cheek > 0) {                                                // IK: lòng bàn tay áp má phải
    gR.ctl.target = V3(lerp(-0.42, -0.28, cheek), lerp(1.0, 1.66, cheek), lerp(0.05, 0.22, cheek));
    gR.ctl.hint = V3(-0.6, -1, 0.15); gR.ctl.pose = mixPose('relax', 'cup', cheek); gR.ctl.twist = 0.9 * cheek; gR.ctl.wristX = -0.5 * cheek;
  }
  const clasp = ss(3.4, 3.8, t);
  [gR, gL].forEach(a => { a.ctl.palm = null; a.ctl.finger = null; });
  if (clasp > 0) {
    // chắp tay rồi vỗ tay: hai lòng bàn tay úp vào nhau theo phương ngang, ngón chĩa ra trước–lên.
    // Cổ tay dừng ở x = ±CONTACT (nửa độ dày bàn tay + ụ ngón cái) → hai tay chạm đúng mặt, không xuyên.
    const CONTACT = 0.046, OPEN = 0.19;
    const tc = t - 4.6;                                           // 3 lần vỗ, mỗi lần 0,32 s
    const clapOn = ss(4.5, 4.65, t) * (1 - ss(5.65, 5.8, t));
    const ph = (tc / 0.32) % 1;
    const sep = tc > 0 ? Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, ph))), 1.6) : 0;   // 0 = chạm nhau
    const gap = CONTACT + (OPEN - CONTACT) * sep * clapOn;
    [gR, gL].forEach((a, i) => { const s = i ? 1 : -1;
      a.ctl.target = V3(lerp(s * 0.4, s * gap, clasp), lerp(1.0, 1.2, clasp) + 0.02 * sep * clapOn, lerp(0.05, 0.3, clasp));
      a.ctl.hint = V3(s, -1, -0.35); a.ctl.twist = 0; a.ctl.wristX = 0;
      a.ctl.pose = mixPose('relax', 'flat', clasp);
      a.ctl.palm = V3(-s, 0, 0); a.ctl.finger = V3(s * 0.12 * sep * clapOn, 0.55, 0.83); a.ctl.orientW = clasp; });
  }
  G.head.rotation.set(0.05, -0.15 + 0.25 * cheek, -0.18 * cheek + Math.sin(t * 1.6) * 0.03);
  G.setFace(cheek > 0.3 ? { happy: 1, smile: 1, mouthOpen: 0.2, lash: true }
    : t > 4.5 ? { happy: 1, mouthOpen: 0.6 + 0.2 * Math.sin(t * 16), smile: 1 }
    : t > 3.5 ? { wide: 1, mouthO: 0.8, brow: 0.07, look: [-0.7, 0] }
    : { open: blink(t, [1.2]), smile: 0.4, look: [-0.6, 0] });
  },
};
