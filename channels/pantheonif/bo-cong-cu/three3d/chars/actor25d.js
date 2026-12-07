// chars/actor25d.js — Cầu nối đưa Nhân vật 2.5D chuẩn (char2d.js: Bo, Cleo, Quần chúng) vào thế giới 3D Three.js!
// Giữ nguyên 100% nét vẽ tinh xảo của char2d.js (tóc anime Bo, mũ len trắng Cleo, biểu cảm, váy xếp ly)
// đồng thời tự xoay góc nhìn 360° (front → 3/4 → side → back) theo đúng vị trí Camera 3D + đổ bóng tiếp đất thật!
import * as THREE from 'three';

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Tạo một Diễn viên 2.5D đứng trong không gian 3D Three.js:
 * - `personFn`: hàm `person` import từ `char2d.js`
 * - `doubleRimFn`: hàm `doubleRim` import từ `char2d.js` (tùy chọn để có viền sáng điện ảnh)
 * - `spec`: preset nhân vật chuẩn (`BO`, `CLEO`, `CLEO_BERRY`, `CLEO_SKY`, `CLEO_MATCHA`, `CLEO_LAVENDER`...)
 * - `worldHeight`: chiều cao nhân vật trong thế giới 3D (mặc định `1.78m` cho Bo, `1.68m` cho Cleo)
 */
function createActor25D(personFn, spec, {
  doubleRimFn = null,
  worldHeight = 1.78,
  canvasW = 512,
  canvasH = 768,
  charH = 128,
  shadowRadius = 0.42,
} = {}) {
  const group = new THREE.Group();
  group.name = spec?.name || 'Actor25D';

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');

  // Layer trung gian cho doubleRim nếu có
  const layerCanvas = document.createElement('canvas');
  layerCanvas.width = canvasW;
  layerCanvas.height = canvasH;
  const layerCtx = layerCanvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const aspect = canvasW / canvasH;
  // Nhân vật chiếm ~82% chiều cao canvas (từ chân đáy lên đỉnh đầu/mũ)
  const planeH = worldHeight / 0.78;
  const planeW = planeH * aspect;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.03,
    side: THREE.DoubleSide,
    depthWrite: true,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
  // Đặt đáy giày nhân vật (drawY = canvasH * 0.93) chạm khít hoàn toàn mặt sàn y = 0 (không cắt giày)
  plane.position.y = planeH * 0.435;
  group.add(plane);

  // Bóng tiếp đất mềm 3D nằm sát mặt sàn ngay dưới chân nhân vật
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const shCtx = shCanvas.getContext('2d');
  if (shCtx) {
    const sg = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
    sg.addColorStop(0, 'rgba(15, 22, 32, 0.42)');
    sg.addColorStop(0.55, 'rgba(15, 22, 32, 0.22)');
    sg.addColorStop(1, 'rgba(15, 22, 32, 0)');
    shCtx.fillStyle = sg;
    shCtx.fillRect(0, 0, 128, 128);
  }
  const shTex = new THREE.CanvasTexture(shCanvas);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 2.4, shadowRadius * 1.9),
    new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
  );
  shadowMesh.rotation.x = -Math.PI * 0.5;
  shadowMesh.position.y = 0.015;
  group.add(shadowMesh);

  return {
    group,
    plane,
    shadowMesh,
    spec,
    personFn,
    doubleRimFn,
    canvas,
    ctx,
    layerCanvas,
    layerCtx,
    tex,
    charH,
    dispose() {
      tex.dispose();
      shTex.dispose();
      mat.dispose();
      plane.geometry.dispose();
      shadowMesh.material.dispose();
      shadowMesh.geometry.dispose();
    },
  };
}

/**
 * Cập nhật vị trí 3D, hướng quay mặt & diễn xuất 2.5D cho Actor theo đúng góc Camera 3D hiện tại!
 * - `x, y, z`: tọa độ mặt sàn trong thế giới 3D
 * - `facingYaw`: hướng nhân vật đang nhìn trong thế giới 3D (`0` = nhìn +Z về trước, `Math.PI/2` = nhìn +X sang phải, `Math.PI` = nhìn -Z vào trong)
 * - `camera`: `stage.camera` để tự tính `turn` (-1..1) và `back` (true/false) chuẩn 360° khi camera bay vòng quanh!
 * - `pose`: toàn bộ tham số pose của `char2d.js` (`expr`, `legPose`, `armNear`, `armFar`, `armL`, `armR`, `blink`, `mouthOpen`, `look`, `prop`...)
 */
function updateActor25D(actor, camera, {
  x = 0,
  y = 0,
  z = 0,
  facingYaw = 0,
  pose = {},
  autoTurn = true,
  rim = true,
} = {}) {
  actor.group.position.set(x, y, z);

  // Tính góc ngang từ nhân vật tới camera 3D
  const dx = camera.position.x - x;
  const dz = camera.position.z - z;
  const camAngle = Math.atan2(dx, dz);

  // Luôn xoay tấm 2.5D đối diện camera theo trục Y (upright cylindrical billboard — không bao giờ bị méo mỏng như tờ giấy!)
  actor.plane.rotation.y = camAngle;

  // Tự tính góc xoay 2.5D (`turn`, `back`) dựa trên chênh lệch giữa hướng mặt nhân vật & góc nhìn camera
  let computedTurn = pose.turn ?? 0;
  let computedBack = pose.back ?? false;
  if (autoTurn && pose.turn === undefined && pose.back === undefined) {
    const rel = normalizeAngle(facingYaw - camAngle);
    const absRel = Math.abs(rel);
    if (absRel <= Math.PI * 0.52) {
      computedBack = false;
      computedTurn = Math.max(-1, Math.min(1, Math.sin(rel) * 1.06));
    } else {
      computedBack = true;
      const backRel = normalizeAngle(Math.PI - rel);
      computedTurn = Math.max(-1, Math.min(1, Math.sin(backRel) * 1.06));
    }
  }

  const { ctx, layerCtx, canvas, layerCanvas, personFn, doubleRimFn, spec, charH } = actor;
  if (!ctx || !layerCtx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  layerCtx.clearRect(0, 0, layerCanvas.width, layerCanvas.height);

  const drawX = canvas.width * 0.5;
  const drawY = canvas.height * 0.93;

  personFn(layerCtx, { ...spec, H: charH }, {
    x: drawX,
    y: drawY,
    turn: computedTurn,
    back: computedBack,
    ...pose,
  });

  if (rim && doubleRimFn) {
    doubleRimFn(ctx, layerCanvas, {
      w: 3.4,
      off: 2,
      warm: 'rgba(255, 244, 232, 0.42)',
      cool: 'rgba(210, 234, 255, 0.28)',
    });
  }
  ctx.drawImage(layerCanvas, 0, 0);
  actor.tex.needsUpdate = true;
}

export { createActor25D, updateActor25D };
