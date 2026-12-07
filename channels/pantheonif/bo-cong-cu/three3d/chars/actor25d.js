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

  // 1. Bóng tiếp đất AO đậm ngay dưới hai bàn chân
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = 128;
  aoCanvas.height = 128;
  const aoCtx = aoCanvas.getContext('2d');
  if (aoCtx) {
    const sg = aoCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
    sg.addColorStop(0, 'rgba(10, 16, 28, 0.72)');
    sg.addColorStop(0.55, 'rgba(10, 16, 28, 0.42)');
    sg.addColorStop(1, 'rgba(10, 16, 28, 0)');
    aoCtx.fillStyle = sg;
    aoCtx.fillRect(0, 0, 128, 128);
  }
  const aoTex = new THREE.CanvasTexture(aoCanvas);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 2.6, shadowRadius * 1.9),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  shadowMesh.rotation.x = -Math.PI * 0.5;
  shadowMesh.position.y = 0.028;
  shadowMesh.renderOrder = 2;
  group.add(shadowMesh);

  // 2. Bóng đổ dài nghiêng theo hướng nắng trên mặt đất 3D (giúp nhân vật nổi khối & bám chặt bối cảnh)
  const castCanvas = document.createElement('canvas');
  castCanvas.width = 128;
  castCanvas.height = 256;
  const castCtx = castCanvas.getContext('2d');
  if (castCtx) {
    const cg = castCtx.createLinearGradient(64, 240, 64, 16);
    cg.addColorStop(0, 'rgba(12, 20, 36, 0.46)');
    cg.addColorStop(0.65, 'rgba(12, 20, 36, 0.22)');
    cg.addColorStop(1, 'rgba(12, 20, 36, 0)');
    castCtx.fillStyle = cg;
    castCtx.beginPath();
    castCtx.ellipse(64, 130, 38, 114, 0, 0, Math.PI * 2);
    castCtx.fill();
  }
  const castTex = new THREE.CanvasTexture(castCanvas);
  const castShadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 2.0, worldHeight * 0.96),
    new THREE.MeshBasicMaterial({ map: castTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  castShadowMesh.rotation.x = -Math.PI * 0.5;
  castShadowMesh.rotation.z = sunAngle;
  castShadowMesh.position.set(
    -Math.sin(sunAngle) * worldHeight * 0.34,
    0.024,
    -Math.cos(sunAngle) * worldHeight * 0.34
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

  // Lớp 1: Viền mực tách nền sắc nét kiểu Anime/Pixar (8 hướng, KHÔNG nhòe mờ — tách bật khỏi mọi nền sáng/tối!)
  ctx.save();
  const outlineCanvas = document.createElement('canvas');
  outlineCanvas.width = canvas.width;
  outlineCanvas.height = canvas.height;
  const oCtx = outlineCanvas.getContext('2d');
  if (oCtx) {
    oCtx.drawImage(layerCanvas, 0, 0);
    oCtx.globalCompositeOperation = 'source-in';
    oCtx.fillStyle = 'rgba(22, 18, 34, 0.86)';
    oCtx.fillRect(0, 0, canvas.width, canvas.height);
    const r = 3.2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.drawImage(outlineCanvas, Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  ctx.restore();

  // Lớp 2: Bóng đổ mềm nhẹ phía sau tạo độ nổi 3D tách lớp khỏi tường/bậc đá
  ctx.save();
  ctx.shadowColor = 'rgba(12, 18, 32, 0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;
  ctx.drawImage(layerCanvas, 0, 0);
  ctx.restore();

  // Lớp 3: Rim nắng ấm mảnh chỉ ở mép đón sáng (không làm bạc viền trên nền sáng)
  if (rim && doubleRimFn) {
    doubleRimFn(ctx, layerCanvas, {
      w: 2.2,
      off: 2.4,
      warm: 'rgba(255, 240, 195, 0.68)',
      cool: 'rgba(140, 198, 255, 0.25)',
    });
  }

  // Lớp 4: Nhân vật sắc nét, rực rỡ hơn hậu cảnh 3D (Figure-Ground Pop!)
  ctx.save();
  if (popContrast) ctx.filter = 'contrast(1.09) saturate(1.18) brightness(1.04)';
  ctx.drawImage(layerCanvas, 0, 0);
  ctx.restore();

  actor.tex.needsUpdate = true;
}

export { createActor25D, updateActor25D, resolveObstacles3D };
