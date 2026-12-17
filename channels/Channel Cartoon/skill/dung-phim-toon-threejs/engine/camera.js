// camera.js — máy quay cho engine Toon Three.js: cỡ cảnh theo nhân vật, góc máy, cắt cảnh, di máy, rung tay.
// Dùng trong film.frame():
//   import { frameOf, ots, twoShot, cameraTrack } from '.../engine/camera.js';
//   cameraTrack(S, t, [
//     { at: 0,   a: frameOf(S, boy, 'full', { side: 0.3 }),  b: frameOf(S, boy, 'medium', { side: 0.1 }) },   // đẩy vào
//     { at: 1.6, a: ots(S, girl, boy, 'medium'),            b: ots(S, girl, boy, 'close'), shake: 0.4 },      // CẮT sang qua vai
//     { at: 3.0, a: frameOf(S, boy, 'close', { height: 'low' }), b: frameOf(S, boy, 'close', { height: 'low', side: -0.25 }) },
//   ]);
// Mỗi phần tử = 1 shot từ `at` đến `at` của shot sau (hoặc hết phim): máy chạy mượt từ a → b.
// Hai shot liền nhau = một lần CẮT. Hãy đổi cỡ cảnh HOẶC góc máy ở mỗi lần cắt (luật 30°: side lệch ≥ 0,5 rad nếu cùng cỡ).
import * as THREE from 'three';

const DIST = { extreme: 12, wide: 7.5, full: 4.9, medium: 3.1, mcu: 2.3, close: 1.65 };   // khoảng cách máy (×scale)
const AIM = { extreme: 0.45, wide: 0.5, full: 0.47, medium: 0.68, mcu: 0.8, close: 0.86 };   // điểm nhìn: tỉ lệ chiều cao người
const HEIGHT = { low: -0.75, eye: 0, high: 1.1, top: 3.2 };                                     // cao độ máy so với tầm mắt (×scale)

export const headPos = p => p.head.localToWorld(new THREE.Vector3(0, 0.3, 0.02));
const facing = p => { const q = p.root.getWorldQuaternion(new THREE.Quaternion()); return new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(); };

// khung hình 1 nhân vật. size: extreme|wide|full|medium|mcu|close · side: lệch góc quanh nhân vật (rad, + = sang phải nhân vật)
// height: low|eye|high|top · dist: nhân hệ số khoảng cách
export function frameOf(S, p, size = 'full', { side = 0, height = 'eye', dist = 1, aimY } = {}) {
  p.root.updateMatrixWorld(true);
  const sc = p.root.scale.x, base = p.root.getWorldPosition(new THREE.Vector3()), H = 2.3 * sc;
  const f = facing(p).applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
  const look = base.clone().setY(base.y + H * (aimY ?? AIM[size]));
  const eyeY = base.y + H * 0.85 + HEIGHT[height] * sc;
  const pos = look.clone().addScaledVector(f, DIST[size] * sc * dist); pos.y = eyeY;
  if (height === 'top') pos.addScaledVector(f, -DIST[size] * sc * dist * 0.6);
  return { pos, look };
}
// qua vai: máy sau–chéo vai người A, nhìn mặt người B. A chỉ chiếm 1 mép khung (vai + nửa đầu, mờ), mặt B rõ.
// lr: +1 = máy bên phải A, −1 = bên trái
export function ots(S, A, B, size = 'medium', { lr = 1 } = {}) {
  const a = A.root.getWorldPosition(new THREE.Vector3()), b = B.root.getWorldPosition(new THREE.Vector3());
  const dir = b.clone().sub(a).setY(0).normalize(), right = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(lr);
  const sa = A.root.scale.x, sb = B.root.scale.x, back = { full: 2.4, medium: 1.6, mcu: 1.25, close: 1.0 }[size] ?? 1.6;
  const pos = a.clone().addScaledVector(dir, -back * sa).addScaledVector(right, 0.75 * sa); pos.y = a.y + 1.85 * sa;
  const look = b.clone(); look.y = b.y + 2.3 * sb * (size === 'full' ? 0.55 : 0.8);
  look.addScaledVector(right, 0.25 * sb);          // đẩy B lệch về phía đối diện vai A → không chồng lên nhau
  return { pos, look };
}
// hai người cùng khung
export function twoShot(S, A, B, size = 'full', { side = 0, height = 'eye', dist = 1 } = {}) {
  const a = A.root.getWorldPosition(new THREE.Vector3()), b = B.root.getWorldPosition(new THREE.Vector3());
  const mid = a.clone().lerp(b, 0.5), sep = a.distanceTo(b);
  const dir = b.clone().sub(a).setY(0).normalize(), n = new THREE.Vector3(-dir.z, 0, dir.x);
  const fa = facing(A).add(facing(B)); if (n.dot(fa) < 0) n.negate();
  n.applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
  const sc = (A.root.scale.x + B.root.scale.x) / 2, H = 2.3 * sc;
  const look = mid.clone().setY(mid.y + H * AIM[size]);
  const pos = look.clone().addScaledVector(n, (DIST[size] * sc + sep * 0.9) * dist); pos.y = mid.y + H * 0.85 + HEIGHT[height] * sc;
  return { pos, look };
}
// toạ độ tay
export const at = (pos, look) => ({ pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look) });

const ease = { linear: u => u, smooth: u => u * u * (3 - 2 * u), in: u => u * u, out: u => 1 - (1 - u) * (1 - u) };
// chạy danh sách shot; trả về { index, u } của shot đang chạy
export function cameraTrack(S, t, shots, { dur } = {}) {
  let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].at) i++;
  const sh = shots[i], t1 = shots[i + 1]?.at ?? dur ?? S.film?.duration ?? sh.at + 3;
  const u = (ease[sh.ease || 'smooth'])(Math.min(1, Math.max(0, (t - sh.at) / Math.max(0.01, t1 - sh.at))));
  const b = sh.b || sh.a, pos = sh.a.pos.clone().lerp(b.pos, u), look = sh.a.look.clone().lerp(b.look, u);
  if (sh.orbit) { const c = look.clone(), r = pos.clone().sub(c); r.applyAxisAngle(new THREE.Vector3(0, 1, 0), sh.orbit * (u - 0.5)); pos.copy(c).add(r); }
  if (sh.shake) { const k = sh.shake * 0.02; pos.x += k * Math.sin(t * 7.3) + k * 0.5 * Math.sin(t * 13.1); pos.y += k * Math.sin(t * 9.7 + 1); look.x += k * 0.6 * Math.sin(t * 5.1 + 2); }
  const cam = S.camera; cam.position.copy(pos); cam.lookAt(look);
  if (sh.roll) cam.rotateZ(sh.roll);
  const fov = sh.fov ?? 52; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  return { index: i, u };
}

// ---------- Bổ sung 11/12/2026: góc máy & di máy rút từ u7 (references/ngon-ngu-dung.md mục "Góc máy u7") ----------
const _v = (p) => (p?.isVector3 ? p.clone() : p?.root ? p.root.getWorldPosition(new THREE.Vector3()) : p?.isObject3D ? p.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...p));
const _right = (f) => new THREE.Vector3(-f.z, 0, f.x).normalize();   // phải của máy khi máy nhìn theo hướng f (khung tay phải, y lên)

// ĐẨY VÀO / KÉO RA trong 1 shot: b = push(a, 0.05) → máy tiến 5% quãng tới điểm nhìn (âm = kéo ra). Mặc định u7: 3–8%.
export function push(f, pct = 0.05) { const pos = f.pos.clone().lerp(f.look, pct); return { pos, look: f.look.clone() }; }
// TRÔI: dời cả máy + điểm nhìn theo [dx, dy, dz] (trôi ngang nhẹ cho shot cận/decal; shot ≥ 1,5 s không được đứng chết)
export function drift(f, d = [0.15, 0, 0]) { const o = new THREE.Vector3(...d); return { pos: f.pos.clone().add(o), look: f.look.clone().add(o) }; }
// LỆCH 1/3 KHUNG: chủ thể dạt sang mép `lr` (+1 = sang phải màn hình), chừa nửa kia trống cho nét phấn / đồ hoạ
export function thirds(f, lr = -1, amt = 0.33, { aspect = 9 / 16, fov = 52 } = {}) {   // khung ngang 16:9: { aspect: 16 / 9 }
  const dir = f.look.clone().sub(f.pos), d = dir.length(), r = _right(dir.clone().setY(0).normalize());
  const k = Math.tan((fov * Math.PI / 180) / 2) * aspect * amt * d;            // nửa bề ngang khung × amt
  return { pos: f.pos.clone(), look: f.look.clone().addScaledVector(r, -lr * k) };
}
// LIA SONG SONG BÊN HÔNG (người chạy/đi): máy vuông góc hướng mặt, nhìn hơi về phía trước (lead) để chừa đường chạy.
// Dùng a = trackSide(S, p, 'full') ở đầu shot, b = trackSide(...) ở cuối: vì tính theo vị trí người nên máy tự chạy theo.
export function trackSide(S, p, size = 'full', { lr = 1, lead = 0.6, height = 'eye', dist = 1 } = {}) {
  const f = frameOf(S, p, size, { side: lr * Math.PI / 2, height, dist });
  const fw = facing(p); f.look.addScaledVector(fw, lead * p.root.scale.x); f.pos.addScaledVector(fw, lead * p.root.scale.x * 0.5);
  return f;
}
// CẬN CHI TIẾT (insert): tay, chân, đạo cụ, vòng tạ. target = Vector3 | object | [x,y,z]; from = hướng máy nhìn TỪ (về phía vật)
// dist 0,45–0,9 cho bàn tay/đạo cụ nhỏ. Luôn dùng fov 35–42 để hậu cảnh to + mờ (u7: cận chi tiết ~20% số shot).
export function insert(S, target, { from = [0.3, 0.35, 1], dist = 0.6, up = 0 } = {}) {
  const look = _v(target); look.y += up;
  const dir = new THREE.Vector3(...from).normalize();
  return { pos: look.clone().addScaledVector(dir, dist), look };
}
// CẬN MẮT: máy sát mặt, nhìn thẳng vào đầu (u7 dùng cho phản ứng + phản chiếu). dist nhỏ = khung chỉ còn đôi mắt.
export function eyes(S, p, { dist = 0.55, side = 0 } = {}) {
  const h = headPos(p), f = facing(p).applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
  return { pos: h.clone().addScaledVector(f, dist * p.root.scale.x), look: h };
}
// NHÌN THẲNG TỪ TRÊN XUỐNG (kết quả, hố, vạch "98 METERS"): h = độ cao máy, rot = xoay khung quanh trục dọc (rad)
export function topDown(S, target, { h = 6, rot = 0 } = {}) {
  const look = _v(target), e = 0.002 * h;                                     // lệch rất nhỏ để lookAt không suy biến
  return { pos: look.clone().add(new THREE.Vector3(Math.sin(rot) * e, h, Math.cos(rot) * e)), look };
}
// GÓC THẤP SÁT ĐẤT (chân, bước đi, người lớn lao): máy cao `y` so với đất, đặt trước–chéo người, hất lên điểm nhìn aimY
export function groundLow(S, p, { dist = 1.6, side = 0.35, y = 0.12, aimY = 0.6 } = {}) {
  const b = p.root.getWorldPosition(new THREE.Vector3()), sc = p.root.scale.x, f = facing(p).applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
  const look = b.clone().setY(b.y + 2.3 * sc * aimY), pos = b.clone().addScaledVector(f, dist * sc); pos.y = b.y + y * sc;
  return { pos, look };
}
// THEO VẬT BAY từ sau lưng (OTS nhìn vật bay xa, u7 13:00): máy sau đầu người, nhìn tới vật
export function followThrow(S, p, obj, { back = 0.9, up = 0.25 } = {}) {
  const h = headPos(p), o = _v(obj), dir = o.clone().sub(h).setY(0).normalize();
  const pos = h.clone().addScaledVector(dir, -back * p.root.scale.x).add(new THREE.Vector3(0, up * p.root.scale.x, 0));
  return { pos, look: o };
}
