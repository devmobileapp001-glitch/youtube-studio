// chars/actor25d.js — Cầu nối Nhân vật 2.5D (char2d.js) trong Thế giới 3D Three.js
// Nâng cấp:
// 1. Nổi bật điện ảnh trong mọi bối cảnh 3D (viền tách nền tối mềm + doubleRim ấm/lạnh + tăng tương phản + bóng đổ 2 lớp)
// 2. Chống cắt xuyên bối cảnh 3D tuyệt đối (khóa đáy giày chuẩn y = groundY, tự leo bậc thềm, tự né vật cản 3D & chống Z-fighting)
import * as THREE from 'three';

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Đẩy tọa độ (x, z) ra ngoài mọi vật cản 3D (tường, cột, ghế, bụi cây, xe) để nhân vật KHÔNG BAO GIỜ bị cắt xuyên bối cảnh.
 */
function resolveObstacles3D(x, z, obstacles = [], radius = 0.48) {
  let rx = x;
  let rz = z;
  for (const ob of obstacles) {
    if (ob.type === 'circle') {
      const dx = rx - ob.x;
      const dz = rz - ob.z;
      const minD = ob.r + radius;
      const d = Math.hypot(dx, dz);
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : 0;
        const nz = d > 0.001 ? dz / d : 1;
        rx = ob.x + nx * minD;
        rz = ob.z + nz * minD;
      }
    } else {
      // AABB box obstacle: { minX, maxX, minZ, maxZ }
      const cx = Math.max(ob.minX, Math.min(ob.maxX, rx));
      const cz = Math.max(ob.minZ, Math.min(ob.maxZ, rz));
      const dx = rx - cx;
      const dz = rz - cz;
      const d = Math.hypot(dx, dz);
      if (d < radius) {
        if (d > 0.001) {
          rx = cx + (dx / d) * radius;
          rz = cz + (dz / d) * radius;
        } else {
          // Đẩy ra phía gần nhất (ưu tiên đẩy về +Z phía trước)
          const dFront = Math.abs(ob.maxZ - rz);
          const dBack = Math.abs(rz - ob.minZ);
          const dLeft = Math.abs(rx - ob.minX);
          const dRight = Math.abs(ob.maxX - rx);
          const m = Math.min(dFront, dBack, dLeft, dRight);
          if (m === dFront) rz = ob.maxZ + radius;
          else if (m === dBack) rz = ob.minZ - radius;
          else if (m === dLeft) rx = ob.minX - radius;
          else rx = ob.maxX + radius;
        }
      }
    }
  }
  return { x: rx, z: rz };
}

/**
 * Tạo Diễn viên 2.5D nổi bật trong không gian 3D Three.js.
 */
function createActor25D(personFn, spec, {
  doubleRimFn = null,
  worldHeight = 1.80,
  canvasW = 512,
  canvasH = 768,
  charH = 126,
  shadowRadius = 0.46,
  sunAngle = -0.55,
} = {}) {
  const group = new THREE.Group();
  group.name = spec?.name || 'Actor25D';

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');

  const layerCanvas = document.createElement('canvas');
  layerCanvas.width = canvasW;
  layerCanvas.height = canvasH;
  const layerCtx = layerCanvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const aspect = canvasW / canvasH;
  const planeH = worldHeight / 0.76;
  const planeW = planeH * aspect;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
  // Khóa chính xác đế giày (drawY = 0.875) chạm khít tâm bóng tiếp đất AO tại y = 0 (không hở chân, không cắt giày!)
  plane.position.y = planeH * 0.415;
  group.add(plane);

  // 1. Bóng tiếp đất AO gọn sắc nét ôm sát 2 bàn chân (chuẩn Video Mẫu u4/mẫu 1)
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = 128;
  aoCanvas.height = 128;
  const aoCtx = aoCanvas.getContext('2d');
  if (aoCtx) {
    const sg = aoCtx.createRadialGradient(64, 64, 8, 64, 64, 54);
    sg.addColorStop(0, 'rgba(14, 20, 34, 0.44)');
    sg.addColorStop(0.58, 'rgba(14, 20, 34, 0.22)');
    sg.addColorStop(1, 'rgba(14, 20, 34, 0)');
    aoCtx.fillStyle = sg;
    aoCtx.fillRect(0, 0, 128, 128);
  }
  const aoTex = new THREE.CanvasTexture(aoCanvas);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 1.95, shadowRadius * 1.25),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  shadowMesh.rotation.x = -Math.PI * 0.5;
  shadowMesh.position.y = 0.026;
  shadowMesh.renderOrder = 2;
  group.add(shadowMesh);

  // 2. Bóng đổ nghiêng dịu nhẹ theo hướng nắng (mềm như ánh sáng tự nhiên trong u4/u5)
  const castCanvas = document.createElement('canvas');
  castCanvas.width = 128;
  castCanvas.height = 256;
  const castCtx = castCanvas.getContext('2d');
  if (castCtx) {
    const cg = castCtx.createLinearGradient(64, 240, 64, 16);
    cg.addColorStop(0, 'rgba(18, 26, 42, 0.22)');
    cg.addColorStop(0.65, 'rgba(18, 26, 42, 0.08)');
    cg.addColorStop(1, 'rgba(18, 26, 42, 0)');
    castCtx.fillStyle = cg;
    castCtx.beginPath();
    castCtx.ellipse(64, 130, 32, 108, 0, 0, Math.PI * 2);
    castCtx.fill();
  }
  const castTex = new THREE.CanvasTexture(castCanvas);
  const castShadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 1.6, worldHeight * 0.82),
    new THREE.MeshBasicMaterial({ map: castTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  castShadowMesh.rotation.x = -Math.PI * 0.5;
  castShadowMesh.rotation.z = sunAngle;
  castShadowMesh.position.set(
    -Math.sin(sunAngle) * worldHeight * 0.30,
    0.022,
    -Math.cos(sunAngle) * worldHeight * 0.30
  );
  castShadowMesh.renderOrder = 1;
  group.add(castShadowMesh);

  return {
    group,
    plane,
    shadowMesh,
    castShadowMesh,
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
      aoTex.dispose();
      castTex.dispose();
      mat.dispose();
      plane.geometry.dispose();
      shadowMesh.material.dispose();
      shadowMesh.geometry.dispose();
      castShadowMesh.material.dispose();
      castShadowMesh.geometry.dispose();
    },
  };
}

/**
 * Cập nhật vị trí 3D, tự leo bậc/né vật cản chống cắt xuyên bối cảnh, và vẽ nhân vật 2.5D nổi bật tách nền!
 */
function updateActor25D(actor, camera, {
  x = 0,
  y = undefined,
  z = 0,
  facingYaw = 0,
  pose = {},
  setMeta = null,
  collisionRadius = 0.52,
  autoTurn = true,
  rim = true,
  popContrast = true,
} = {}) {
  // 1. Tự né vật cản 3D nếu truyền setMeta (tường, cột, ghế, bụi hoa, xe)
  let fx = x;
  let fz = z;
  if (setMeta?.obstacles?.length) {
    const safe = resolveObstacles3D(fx, fz, setMeta.obstacles, collisionRadius);
    fx = safe.x;
    fz = safe.z;
  }

  // 2. Tự khóa độ cao mặt sàn theo địa hình 3D (sân, bậc tam cấp, vỉa hè)
  const fy = y !== undefined ? y : (setMeta?.groundY ? setMeta.groundY(fx, fz) : 0);
  actor.group.position.set(fx, fy, fz);

  const dx = camera.position.x - fx;
  const dz = camera.position.z - fz;
  const camAngle = Math.atan2(dx, dz);

  // Xoay mặt 2.5D luôn hướng thẳng về camera (không bao giờ bị bẹt mỏng hay cắt chéo vào tường)
  actor.plane.rotation.y = camAngle;

  // Tự tính góc xoay 2.5D (`turn`, `back`) theo đúng góc nhìn 3D của camera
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
  const drawY = canvas.height * 0.875;

  personFn(layerCtx, { ...spec, H: charH }, {
    x: drawX,
    y: drawY,
    turn: computedTurn,
    back: computedBack,
    ...pose,
  });

  // BÍ QUYẾT TẠO KHỐI 3D CHUẨN VIDEO MẪU (mẫu 1, u3, u4, u5):
  // 1. Tạo khối sáng-tối 3D nội khối (Directional Key-Light + Core Shadow) trực tiếp trên thân nhân vật (`source-atop`)
  layerCtx.save();
  layerCtx.globalCompositeOperation = 'source-atop';
  const formGrad = layerCtx.createLinearGradient(canvas.width * 0.28, canvas.height * 0.18, canvas.width * 0.76, canvas.height * 0.85);
  formGrad.addColorStop(0, 'rgba(255, 248, 224, 0.16)');   // Mặt đón sáng ấm
  formGrad.addColorStop(0.52, 'rgba(255, 255, 255, 0)');
  formGrad.addColorStop(1, 'rgba(24, 28, 52, 0.22)');      // Bóng khối 3D phía khuất sáng
  layerCtx.fillStyle = formGrad;
  layerCtx.fillRect(0, 0, canvas.width, canvas.height);
  layerCtx.restore();

  // 2. Viền sáng RIM LIGHT 1 PHÍA SẮC NÉT chuẩn Video Mẫu (#fff4d6 trên mép đón nắng + đỉnh đầu/vai — KHÔNG viền đen bẩn!)
  const rimCanvas = document.createElement('canvas');
  rimCanvas.width = canvas.width;
  rimCanvas.height = canvas.height;
  const rCtx = rimCanvas.getContext('2d');
  if (rCtx) {
    rCtx.drawImage(layerCanvas, 0, 0);
    rCtx.globalCompositeOperation = 'source-in';
    rCtx.fillStyle = '#fff3d1';
    rCtx.fillRect(0, 0, canvas.width, canvas.height);
    // Đặt lệch về phía nguồn sáng (trái-trên) tạo lưỡi liềm rim 3D sắc nét giống hệt u3/u4/mẫu 1
    ctx.save();
    ctx.drawImage(rimCanvas, -4.5, -2.5);
    ctx.drawImage(rimCanvas, -2.5, -1.5);
    ctx.restore();
  }

  // 3. Viền tối siêu mảnh phía khuất sáng (tăng chiều sâu 3D ở cạnh đối diện rim sáng)
  const backRim = document.createElement('canvas');
  backRim.width = canvas.width;
  backRim.height = canvas.height;
  const bCtx = backRim.getContext('2d');
  if (bCtx) {
    bCtx.drawImage(layerCanvas, 0, 0);
    bCtx.globalCompositeOperation = 'source-in';
    bCtx.fillStyle = 'rgba(28, 30, 48, 0.34)';
    bCtx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.drawImage(backRim, 2.2, 1.5);
    ctx.restore();
  }

  // 4. Vẽ nhân vật sắc nét, màu tươi sạch lên trên cùng
  ctx.save();
  if (popContrast) ctx.filter = 'contrast(1.06) saturate(1.12)';
  ctx.drawImage(layerCanvas, 0, 0);
  ctx.restore();

  actor.tex.needsUpdate = true;
}

export { createActor25D, updateActor25D, resolveObstacles3D };
