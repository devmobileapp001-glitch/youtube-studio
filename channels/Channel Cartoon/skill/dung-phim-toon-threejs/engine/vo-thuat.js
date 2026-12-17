// engine/vo-thuat.js — diễn võ pose-to-pose cho nhân vật fighter.js (và person() nếu đổi toạ độ).
// Một bài quyền = mảng KHOÁ TƯ THẾ. Mỗi khoá đạt tới ở giây `t`, chuyển từ khoá trước trong `d` giây (mặc định 0,25)
// với đường cong `ease`: 'snap' (nhanh, gọn) · 'back' (vượt đích rồi lắc về — đòn đánh) · 'smooth'.
// Toạ độ khung GỐC nhân vật (root): x phải–trái (tay/chân PHẢI là −x), z trước mặt, y cao. Đất = 0.
//   b: [x, y, z, rx, ry, rz]  thân (y âm = hạ trọng tâm; rx + = cúi tới; ry + = vai PHẢI ra trước) — xoay quanh KHỚP HÔNG, tự bù vị trí
//   fR/fL: [x, z, yaw, ankle, lift]  bàn chân phải/trái (lift = nhấc khỏi đất, m; ankle + = nhón gót / duỗi mũi)
//   aR/aL: null (thả tự nhiên) | { t: [x,y,z], h: [x,y,z], p: 'fist'|'open'|'flat', w: true (t theo khung gốc thay vì khung thân), palm, finger }
//   h: [rx, ry, rz] đầu · face: 'calm'|'angry'|'shout'|'grit'|'glow' · r: [x, z, ry] vị trí/hướng gốc trên sân
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const EASE = {
  smooth: u => u * u * (3 - 2 * u),
  snap: u => 1 - Math.pow(1 - u, 3.2),
  back: u => { const c = 2.2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
};
const L = (a, b, u) => a + (b - a) * u;
const LA = (a, b, u) => a.map((v, i) => L(v, b[i] ?? v, u));

export const STAND = { b: [0, 0, 0, 0, 0, 0], fR: [-0.14, 0.02, -0.08, 0, 0], fL: [0.14, 0.02, 0.08, 0, 0], aR: null, aL: null, h: [0, 0, 0], face: 'calm', r: [0, 0, 0] };
// bộ tay hay dùng (khung thân fighter: vai ở (±0,285; 1,83))
export const ARM = {
  chamberR: { t: [-0.3, 1.3, -0.05], h: [-1, -0.1, -1], p: 'fist' }, chamberL: { t: [0.3, 1.3, -0.05], h: [1, -0.1, -1], p: 'fist' },
  guardR: { t: [-0.1, 1.78, 0.42], h: [-1, -0.7, 0], p: 'fist' }, guardL: { t: [0.2, 1.7, 0.34], h: [1, -0.7, 0], p: 'fist' },
  punchR: { t: [-0.06, 1.62, 0.84], h: [-1, -0.3, 0], p: 'fist' }, punchL: { t: [0.06, 1.62, 0.84], h: [1, -0.3, 0], p: 'fist' },
  saluteR: { t: [-0.02, 1.7, 0.34], h: [-1, -0.6, 0], p: 'fist' }, saluteL: { t: [0.13, 1.71, 0.41], h: [1, -0.6, 0], p: 'flat' },
};

function full(k, prev) { const o = { ...(prev || STAND) }; for (const key of Object.keys(k)) if (k[key] !== undefined) o[key] = k[key]; return o; }

// Trả về tư thế đã nội suy tại t (để phim tự chỉnh thêm trước khi apply)
export function sample(keys, t) {
  const K = []; keys.forEach((k, i) => K.push(full(k, K[i - 1])));
  if (t <= K[0].t) return { ...K[0], _i: 0, _u: 1 };
  let i = 1; while (i < K.length && t >= K[i].t) i++;
  if (i >= K.length) return { ...K[K.length - 1], _i: K.length - 1, _u: 1 };
  const A = K[i - 1], B = K[i], d = B.d ?? 0.25, s0 = B.t - d;
  if (t < s0) return { ...A, _i: i - 1, _u: 1, _hold: t - A.t };
  const raw = clamp((t - s0) / d), u = (EASE[B.ease || 'snap'])(raw), us = EASE.smooth(raw);
  const arm = (a, b, sd) => {
    if (!a && !b) return null;
    const def = { t: [sd * 0.36, 1.08, 0.04], h: [sd, -0.2, -0.6], p: 'fist' };
    const x = a || def, y = b || def; return { t: LA(x.t, y.t, u), h: LA(x.h, y.h, us), p: raw < 0.5 ? x.p : y.p, pm: [x.p, y.p, raw], w: y.w ?? x.w, palm: y.palm || x.palm, finger: y.finger || x.finger };
  };
  // bàn chân: di chuyển ngang > 8 cm thì nhấc thành vòng cung (không trượt trên đất)
  const foot = (a, b) => { const f = LA(a, b, us), dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist > 0.08 && !(a[4] > 0.05 && b[4] > 0.05)) f[4] += Math.min(0.22, 0.08 + dist * 0.25) * Math.sin(Math.PI * raw); return f; };
  return { b: LA(A.b, B.b, u), fR: foot(A.fR, B.fR), fL: foot(A.fL, B.fL), aR: arm(A.aR, B.aR, -1), aL: arm(A.aL, B.aL, 1), h: LA(A.h, B.h, us),
    face: raw < 0.35 ? A.face : B.face, r: LA(A.r, B.r, us), _i: i, _u: raw };
}

// Đặt tư thế lên nhân vật. o.hipY: cao khớp hông (để xoay thân quanh hông) · o.breath: biên độ thở khi giữ thế
export function applyPose(S, p, P, t = 0, { hipY = p.dims?.hipY ?? 1.03, breath = 1, root = true } = {}) {
  const { THREE, V3 } = S;
  if (root && P.r) { p.root.position.x = P.r[0]; p.root.position.z = P.r[1]; p.root.rotation.y = P.r[2]; }
  const br = Math.sin(t * 3.1) * 0.012 * breath;
  p.body.rotation.set(P.b[3], P.b[4], P.b[5]);
  // xoay quanh khớp hông: bù để hông đứng yên
  const piv = V3(0, hipY, 0), rot = piv.clone().applyEuler(p.body.rotation);
  p.body.position.set(P.b[0] + piv.x - rot.x, P.b[1] + br + piv.y - rot.y, P.b[2] + piv.z - rot.z);
  p.body.updateMatrix();
  const inv = new THREE.Matrix4().copy(p.body.matrix).invert(), invQ = new THREE.Quaternion().setFromRotationMatrix(inv);
  [[0, P.fR], [1, P.fL]].forEach(([i, f]) => { const l = p.legs[i];
    l.ctl.foot = V3(f[0], l.ankleH + (f[4] || 0), f[1]).applyMatrix4(inv); l.ctl.ankle = f[3] || 0; l.ctl.yaw = f[2] || 0; });
  [[0, P.aR], [1, P.aL]].forEach(([i, a]) => { const c = p.arms[i].ctl, sd = i ? 1 : -1;
    if (!a) { Object.assign(c, { target: null, palm: null, finger: null, orientW: 0, raise: 0.2, flex: 0.03 + br, plane: 0, bend: 0.3, twist: 0, wristX: 0, wristZ: 0, pose: 'fist' }); return; }
    const tg = V3(...a.t); if (a.w) tg.applyMatrix4(inv);
    c.target = tg; c.hint = V3(...a.h).normalize();
    c.pose = a.pm ? S.mixPose(a.pm[0], a.pm[1], clamp(a.pm[2] * 1.6 - 0.3)) : a.p;
    if (a.palm && a.finger) { c.palm = V3(...a.palm).applyQuaternion(invQ); c.finger = V3(...a.finger).applyQuaternion(invQ); c.orientW = 1; } else { c.palm = c.finger = null; c.orientW = 0; } });
  p.head.rotation.set(P.h[0] - P.b[3] * 0.5, P.h[1], P.h[2]);
}
