// cam3d.js — Hệ thống Máy quay Điện ảnh 3D thật cho Three.js (PantheonIF)
import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, u) => a + (b - a) * u;
const easeCinema3D = (u) => {
  u = clamp01(u);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const easeSnap3D = (u, overshoot = 0.06) => {
  u = clamp01(u);
  const fast = 1 - Math.pow(1 - u, 4);
  const bounce = Math.sin(u * Math.PI) * Math.pow(1 - u, 1.4) * overshoot;
  return fast + bounce;
};

const CAMERA_MOVES_3D = [
  'orbit3D',             // Bay vòng 360° thật quanh nhân vật hoặc công trình (nhà, trường, tòa nhà, núi)
  'pushIn3D',            // Dolly tiến mượt vào nhân vật / cửa nhà / chi tiết
  'pullBack3D',          // Dolly lùi mượt từ cận cảnh mở ra toàn cảnh 3D
  'snapZoom3D',          // Crash Zoom-In / Snap Pull-Out nhanh kịch tính kèm rung vi mô
  'trackPath3D',         // Bay one-take dọc theo đường cong Catmull-Rom 3D xuyên bối cảnh
  'crane3D',             // Cẩu máy 3D lên cao / hạ thấp từ trên trời xuống
  'vertigo3D',           // Dolly Zoom quang học 3D thật (giữ nguyên cỡ chủ thể, bẻ phối cảnh hậu cảnh)
  'follow3D',            // Bám theo nhân vật di chuyển trong không gian 3D
  'establishFlyover3D',  // Flycam bay lia toàn cảnh thành phố, sân trường, con đường, dãy núi
  'establishTilt3D',     // Mở từ bầu trời/mây rồi nghiêng máy 3D xuống hé lộ ngôi nhà/trường học
];

function setFov(camera, fov) {
  if (fov !== undefined && Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

function toVec3(v) {
  if (v instanceof THREE.Vector3) return v.clone();
  if (Array.isArray(v)) return new THREE.Vector3(v[0] || 0, v[1] || 0, v[2] || 0);
  return new THREE.Vector3(v?.x || 0, v?.y || 0, v?.z || 0);
}

/**
 * 1. True 3D Orbit: Bay vòng quanh nhân vật hoặc công trình (0°..360° thật).
 */
function cam3DOrbit(camera, target = [0, 1.4, 0], u = 0, {
  radius = 7.5,
  endRadius = radius,
  startAngle = -0.65,
  endAngle = 0.85,
  height = 2.6,
  endHeight = height,
  arcLift = 0.45,
  fov = 42,
} = {}) {
  const k = easeCinema3D(u);
  const t = toVec3(target);
  const ang = mix(startAngle, endAngle, k);
  const r = mix(radius, endRadius, k);
  const y = mix(height, endHeight, k) + Math.sin(k * Math.PI) * arcLift;
  camera.position.set(t.x + Math.sin(ang) * r, t.y + y, t.z + Math.cos(ang) * r);
  setFov(camera, fov);
  camera.lookAt(t);
  return { angle: ang, radius: r, position: camera.position.clone() };
}

/**
 * 2. Smooth 3D Push-In / Approach: Tiến mượt vào nhân vật hoặc cổng trường/cửa nhà.
 */
function cam3DPushIn(camera, fromPos, toPos, lookTarget, u = 0, {
  fromFov = 46,
  toFov = 36,
  arcY = 0.25,
} = {}) {
  const k = easeCinema3D(u);
  const a = toVec3(fromPos);
  const b = toVec3(toPos);
  const t = toVec3(lookTarget);
  camera.position.lerpVectors(a, b, k);
  camera.position.y += Math.sin(k * Math.PI) * arcY;
  setFov(camera, mix(fromFov, toFov, k));
  camera.lookAt(t);
}

/**
 * 3. Smooth 3D Pull-Back Reveal: Lùi từ chi tiết mở rộng ra toàn bộ thế giới 3D.
 */
function cam3DPullBack(camera, fromPos, toPos, lookFrom, lookTo, u = 0, {
  fromFov = 36,
  toFov = 48,
} = {}) {
  const k = easeCinema3D(u);
  const pos = new THREE.Vector3().lerpVectors(toVec3(fromPos), toVec3(toPos), k);
  const look = new THREE.Vector3().lerpVectors(toVec3(lookFrom), toVec3(lookTo || lookFrom), k);
  camera.position.copy(pos);
  setFov(camera, mix(fromFov, toFov, k));
  camera.lookAt(look);
}

/**
 * 4. Crash Zoom-In / Snap Pull-Out 3D (kèm độ nảy & rung va chạm).
 */
function cam3DSnapZoom(camera, pos, lookTarget, u = 0, {
  fromFov = 46,
  toFov = 22,
  overshoot = 0.08,
  shakeAmp = 0.07,
} = {}) {
  const k = easeSnap3D(u, overshoot);
  const p = toVec3(pos);
  const t = toVec3(lookTarget);
  const impact = Math.sin(clamp01(u) * Math.PI) * Math.pow(1 - clamp01(u), 1.2);
  camera.position.set(
    p.x + Math.sin(u * 42) * shakeAmp * impact,
    p.y + Math.cos(u * 51) * shakeAmp * 0.7 * impact,
    p.z
  );
  setFov(camera, Math.max(12, Math.min(85, mix(fromFov, toFov, k))));
  camera.lookAt(t);
}

/**
 * 5. One-Take 3D Catmull-Rom Spline Flythrough: Bay mượt xuyên qua nhiều điểm & hướng nhìn.
 */
function cam3DTrackPath(camera, posPoints, lookPoints, u = 0, { fov = 44 } = {}) {
  const k = easeCinema3D(u);
  const pCurve = new THREE.CatmullRomCurve3(posPoints.map(toVec3));
  const lCurve = new THREE.CatmullRomCurve3(lookPoints.map(toVec3));
  camera.position.copy(pCurve.getPoint(k));
  setFov(camera, fov);
  camera.lookAt(lCurve.getPoint(k));
}

/**
 * 6. 3D Crane Up / Down: Cẩu máy theo trục dọc Y.
 */
function cam3DCrane(camera, target = [0, 1.5, 0], u = 0, {
  radius = 8.5,
  angle = 0.25,
  fromY = 7.5,
  toY = 1.8,
  lookYFrom = 2.4,
  lookYTo = 1.4,
  fov = 42,
} = {}) {
  const k = easeCinema3D(u);
  const t = toVec3(target);
  const y = mix(fromY, toY, k);
  camera.position.set(t.x + Math.sin(angle) * radius, y, t.z + Math.cos(angle) * radius);
  setFov(camera, fov);
  camera.lookAt(t.x, mix(lookYFrom, lookYTo, k), t.z);
}

/**
 * 7. True Optical 3D Dolly Zoom (Vertigo Effect):
 * Tính khoảng cách chính xác theo công thức quang học `d = d0 * tan(fov0/2) / tan(fov/2)`
 * để nhân vật giữ nguyên kích thước khung hình trong khi bối cảnh 3D phía sau giãn/nén cực mạnh.
 */
function cam3DVertigo(camera, target = [0, 1.45, 0], u = 0, {
  fromFov = 28,
  toFov = 68,
  baseDist = 5.2,
  angle = 0,
  height = 0.15,
} = {}) {
  const k = easeCinema3D(u);
  const t = toVec3(target);
  const fov = mix(fromFov, toFov, k);
  const rad0 = THREE.MathUtils.degToRad(fromFov * 0.5);
  const rad = THREE.MathUtils.degToRad(fov * 0.5);
  const dist = baseDist * (Math.tan(rad0) / Math.tan(rad));
  camera.position.set(t.x + Math.sin(angle) * dist, t.y + height, t.z + Math.cos(angle) * dist);
  setFov(camera, fov);
  camera.lookAt(t);
}

/**
 * 8. 3D Follow Cam: Bám theo nhân vật di chuyển.
 */
function cam3DFollow(camera, targetPos, offset = [0, 2.2, 6.2], { leadX = 0, leadZ = 0, fov = 42 } = {}) {
  const t = toVec3(targetPos);
  const o = toVec3(offset);
  camera.position.set(t.x + o.x, t.y + o.y, t.z + o.z);
  setFov(camera, fov);
  camera.lookAt(t.x + leadX, t.y + 1.25, t.z + leadZ);
}

/**
 * 9. Establish Flyover 3D (Quay toàn cảnh không có nhân vật: thành phố, đường, sân trường, núi).
 */
function cam3DEstablishFlyover(camera, fromPos, toPos, fromLook, toLook, u = 0, {
  arcY = 1.2,
  fov = 46,
} = {}) {
  const k = easeCinema3D(u);
  const p = new THREE.Vector3().lerpVectors(toVec3(fromPos), toVec3(toPos), k);
  p.y += Math.sin(k * Math.PI) * arcY;
  const l = new THREE.Vector3().lerpVectors(toVec3(fromLook), toVec3(toLook), k);
  camera.position.copy(p);
  setFov(camera, fov);
  camera.lookAt(l);
}

/**
 * 10. Establish Tilt-Down Reveal 3D (Mở từ bầu trời/mây rồi nghiêng máy 3D xuống hé lộ công trình).
 */
function cam3DEstablishTiltReveal(camera, pos = [0, 6.5, 16], skyLook = [0, 14, -10], landLook = [0, 2.2, 0], u = 0, {
  fromFov = 44,
  toFov = 48,
  dropY = 1.6,
} = {}) {
  const k = easeCinema3D(u);
  const p = toVec3(pos);
  p.y -= k * dropY;
  const l = new THREE.Vector3().lerpVectors(toVec3(skyLook), toVec3(landLook), k);
  camera.position.copy(p);
  setFov(camera, mix(fromFov, toFov, k));
  camera.lookAt(l);
}

export {
  CAMERA_MOVES_3D,
  easeCinema3D,
  easeSnap3D,
  cam3DOrbit,
  cam3DPushIn,
  cam3DPullBack,
  cam3DSnapZoom,
  cam3DTrackPath,
  cam3DCrane,
  cam3DVertigo,
  cam3DFollow,
  cam3DEstablishFlyover,
  cam3DEstablishTiltReveal,
};
