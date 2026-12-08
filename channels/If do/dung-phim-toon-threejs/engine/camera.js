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
