// chars/actor25d.js — Nhân vật 2.5D Tách Lớp Nổi Khối HD Siêu Nét + Động Học Khớp Xương Theo Góc Quay Camera (Three.js)
// Nâng cấp:
// 1. Độ nét 2× Supersampled HD (1024×1536, charH = 252, Mipmap + Anisotropy 16) — sắc nét tuyệt đối cả cận cảnh lẫn toàn cảnh
// 2. Động học khớp xương theo góc quay camera (`action`: idle/walk/run/talk/wave/point + `lookAt: [tx, ty, tz]` 3D)
//    - Tự co duỗi biên độ bước chân & đánh tay theo góc phối cảnh (`profileFactor`), nghiêng thân `torsoRot`, nhún hông `yOff`
//    - Tự tính `headTurn` và ánh mắt `look`/`down` hướng đúng về mục tiêu 3D từ mọi góc orbit camera
// 3. Độ dày nổi khối 3D thật (4 lớp Z-extrude) + đổ bóng PCFShadowMap chuẩn hình dáng nhân vật + tạo khối nội khối 3D
import * as THREE from 'three';

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function mixNum(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Đẩy tọa độ (x, z) ra ngoài mọi vật cản 3D để nhân vật KHÔNG BAO GIỜ bị cắt xuyên bối cảnh.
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
 * Tính toán tư thế khớp xương (chân, gối, vai, khuỷu, nghiêng thân, nhún hông, xoay đầu, ánh mắt)
 * chuẩn xác theo ĐÚNG góc nhìn giữa Camera 3D và hướng mặt nhân vật (`relYaw`).
 */
function computeCameraAwareKinematics({
  action = null,
  t = 0,
  relYaw = 0,
  computedTurn = 0,
  computedBack = false,
  charH = 252,
  strideFreq = 4.8,
  seed = 1,
  fx = 0,
  fy = 0,
  fz = 0,
  worldHeight = 1.95,
  camAngle = 0,
  lookAt = null,
}) {
  const out = {};
  // profileFactor: 0 khi nhìn chính diện/sau lưng, 1 khi nhìn ngang hoàn toàn
  const sinRel = Math.sin(relYaw);
  const profileFactor = Math.abs(sinRel);
  const facingDir = sinRel >= 0 ? 1 : -1;
  const perspAmp = mixNum(0.42, 1.0, profileFactor);
  const scalePx = charH / 126;

  // Chu kỳ chớp mắt tự nhiên theo seed nếu chưa truyền blink
  const blinkPeriod = 3.1 + (seed % 5) * 0.35;
  const blinkPhase = ((t + seed * 0.73) % blinkPeriod + blinkPeriod) % blinkPeriod;
  out.blink = blinkPhase < 0.14 ? Math.sin((blinkPhase / 0.14) * Math.PI) : 0;

  if (action === 'walk' || action === 'run') {
    const isRun = action === 'run';
    const phi = t * (isRun ? strideFreq * 1.55 : strideFreq) + seed;
    const amp = (isRun ? 1.18 : 0.92) * perspAmp;
    const sF = Math.sin(phi);
    const sB = Math.sin(phi + Math.PI);
    out.legPose = {
      face: [0.32 * sF * amp + 0.03, (0.10 + 0.44 * Math.max(0, Math.cos(phi - 0.2))) * amp + 0.05],
      back: [0.32 * sB * amp + 0.03, (0.10 + 0.44 * Math.max(0, Math.cos(phi + Math.PI - 0.2))) * amp + 0.05],
    };
    const swingArm = (dir) => {
      const beat = dir * sF;
      const upper = mixNum(0.04, (isRun ? 0.56 : 0.32) * beat * perspAmp, 1);
      const flex = isRun
        ? 0.65 + 0.38 * Math.max(0, beat)
        : 0.14 + 0.24 * Math.max(0, beat);
      return [upper, upper - Math.PI * 0.5 + flex];
    };
    out.armNear = swingArm(1);
    out.armFar = swingArm(-1);
    out.armRMode = 'relax';
    out.armLMode = 'relax';
    // Nghiêng thân nhẹ về trước theo đúng hướng nhìn tương đối với camera
    out.torsoRot = facingDir * (isRun ? 0.10 : 0.035) * profileFactor + Math.sin(phi) * 0.014 * (1 - profileFactor);
    out.yOff = -Math.abs(Math.cos(phi)) * (isRun ? 9.5 : 4.2) * scalePx;
    out.hipX = Math.sin(phi) * 2.2 * (1 - profileFactor) * scalePx;
  } else if (action === 'talk') {
    const breath = Math.sin(t * 2.1 + seed);
    const g1 = Math.sin(t * 3.8 + seed);
    const g2 = Math.cos(t * 4.6 + seed * 1.7);
    out.legPose = {
      face: [0.02 + 0.015 * breath, 0.04 + 0.015 * breath],
      back: [-0.02, 0.03],
    };
    // Cử chỉ 2 tay giải phẫu (armR/armL) nhấn nhá theo nhịp nói, bàn tay mở diễn cảm linh hoạt
    out.armR = [0.24 + 0.14 * g1, -0.18 + 0.28 * g2, 0.14, 0.10 + 0.06 * g2];
    out.armL = [0.10 + 0.08 * g2, -0.68 + 0.18 * g1, 0.08, 0.06];
    out.armRMode = 'gesture';
    out.armLMode = 'relax';
    out.torsoRot = facingDir * (0.025 + 0.014 * g1) * profileFactor;
    out.yOff = breath * 1.4 * scalePx;
    out.mouthOpen = 0.24 + Math.abs(Math.sin(t * 10.5 + seed)) * 0.46;
  } else if (action === 'wave') {
    const waveOsc = Math.sin(t * 9.2 + seed);
    const breath = Math.sin(t * 2.2 + seed);
    out.legPose = {
      face: [0.02 + 0.015 * breath, 0.04],
      back: [-0.02, 0.03],
    };
    // Tay phải giải phẫu vẫy tự thích ứng góc quay: nhìn nghiêng (profileFactor cao) đưa về phía trước né mặt; nhìn chính diện dang nhẹ sang bên!
    const frontAbduct = 1 - profileFactor;
    out.armR = [
      mixNum(1.85, 1.15, profileFactor) + waveOsc * 0.08,
      1.38 + waveOsc * 0.28,
      0.62 * frontAbduct,
      (0.32 + waveOsc * 0.28) * frontAbduct,
    ];
    out.armL = [0.05, -1.42, 0.05 * frontAbduct, 0.04 * frontAbduct];
    out.armRMode = 'open';
    out.armLMode = 'relax';
    out.torsoRot = -facingDir * (0.04 + 0.015 * waveOsc) * Math.max(0.35, profileFactor);
    out.yOff = -Math.abs(waveOsc) * 1.8 * scalePx;
  } else if (action === 'point') {
    const pulse = Math.sin(t * 3.2 + seed) * 0.05;
    out.legPose = { face: [0.04, 0.06], back: [-0.04, 0.04] };
    out.armR = [1.42 + pulse, 0.12 + pulse, 0.18, 0.12];
    out.armL = [0.06, -1.42, 0.05, 0.04];
    out.armRMode = 'point';
    out.armLMode = 'relax';
    out.torsoRot = facingDir * 0.05 * profileFactor;
  } else if (action === 'idle') {
    const breath = Math.sin(t * 2.0 + seed * 1.3);
    out.legPose = {
      face: [0.02 + 0.014 * breath, 0.04 + 0.014 * breath],
      back: [-0.02, 0.03],
    };
    out.armR = [0.05 + 0.025 * breath, -1.42 + 0.03 * breath, 0.04, 0.03];
    out.armL = [-0.03 - 0.015 * breath, -1.46, 0.04, 0.03];
    out.armRMode = 'relax';
    out.armLMode = 'relax';
    out.torsoRot = 0.010 * breath;
    out.yOff = breath * 1.3 * scalePx;
  }

  // Tính góc xoay đầu (`headTurn`) và ánh mắt (`look`, `down`) hướng thẳng về mục tiêu 3D `lookAt: [tx, ty, tz]`
  if (lookAt && !computedBack) {
    const headY = fy + worldHeight * 0.82;
    const tdx = lookAt[0] - fx;
    const tdy = lookAt[1] - headY;
    const tdz = lookAt[2] - fz;
    const targetYaw = Math.atan2(tdx, tdz);
    const targetRel = normalizeAngle(targetYaw - camAngle);
    const desiredHeadTurn = clamp(Math.sin(targetRel) * 1.02, -0.98, 0.98);
    // Giới hạn độ xoay cổ trong biên độ sinh lý tự nhiên (±0.52 so với hướng thân)
    out.headTurn = clamp(desiredHeadTurn, computedTurn - 0.52, computedTurn + 0.52);
    const eyeDelta = clamp(desiredHeadTurn - out.headTurn, -0.6, 0.6);
    out.look = clamp(0.45 + eyeDelta * 0.65, -0.8, 0.9);
    const horizDist = Math.max(0.5, Math.hypot(tdx, tdz));
    out.down = clamp(-Math.atan2(tdy, horizDist) * 0.55, -0.25, 0.30);
  }

  return out;
}

/**
 * Tạo Diễn viên 2.5D Tách Lớp Nổi Khối Three.js chuẩn HD 1024×1536.
 */
function createActor25D(personFn, spec, {
  doubleRimFn = null,
  worldHeight = 1.90,
  canvasW = 1024,
  canvasH = 1536,
  charH = 252,
  shadowRadius = 0.44,
  thickness = 0.055,
  slices = 4,
  reflection = true,
  reflectionOpacity = 0.09,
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

  const rimCanvas = document.createElement('canvas');
  rimCanvas.width = canvasW;
  rimCanvas.height = canvasH;
  const rimCtx = rimCanvas.getContext('2d');

  const backRimCanvas = document.createElement('canvas');
  backRimCanvas.width = canvasW;
  backRimCanvas.height = canvasH;
  const backRimCtx = backRimCanvas.getContext('2d');

  // Bật Mipmap + Anisotropy 16 để sắc nét tối đa cả góc cận cảnh lẫn toàn cảnh (0 răng cưa!)
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;

  const aspect = canvasW / canvasH;
  const planeH = worldHeight / 0.76;
  const planeW = planeH * aspect;
  const planeGeo = new THREE.PlaneGeometry(planeW, planeH);

  const puppetGroup = new THREE.Group();
  puppetGroup.position.y = planeH * 0.415;
  group.add(puppetGroup);

  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.25,
  });

  // 1. Mặt chính trước (bắt sáng 3D dịu + giữ trọn độ sắc nét & màu tươi của nét vẽ)
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: tex,
    emissiveIntensity: 0.44,
    roughness: 0.78,
    metalness: 0.02,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const frontMesh = new THREE.Mesh(planeGeo, frontMat);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  frontMesh.customDepthMaterial = depthMat;
  puppetGroup.add(frontMesh);

  // 2. Các lát cắt tạo độ dày 3D nổi khối phía sau (Bas-Relief Extrusion Edge)
  const edgeMats = [];
  for (let i = 1; i <= slices; i++) {
    const u = i / slices;
    const shade = Math.round(134 - u * 44);
    const edgeMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: new THREE.Color(`rgb(${shade}, ${Math.round(shade * 0.94)}, ${Math.round(shade * 1.06)})`),
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      alphaTest: 0.22,
      side: THREE.DoubleSide,
      depthWrite: true,
    });
    const m = new THREE.Mesh(planeGeo, edgeMat);
    m.position.z = -u * thickness;
    puppetGroup.add(m);
    edgeMats.push(edgeMat);
  }

  // 3. Bóng tiếp đất AO mềm gọn ngay dưới 2 bàn chân
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = 128;
  aoCanvas.height = 128;
  const aoCtx = aoCanvas.getContext('2d');
  if (aoCtx) {
    const sg = aoCtx.createRadialGradient(64, 64, 8, 64, 64, 54);
    sg.addColorStop(0, 'rgba(16, 20, 34, 0.42)');
    sg.addColorStop(0.58, 'rgba(16, 20, 34, 0.18)');
    sg.addColorStop(1, 'rgba(16, 20, 34, 0)');
    aoCtx.fillStyle = sg;
    aoCtx.fillRect(0, 0, 128, 128);
  }
  const aoTex = new THREE.CanvasTexture(aoCanvas);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowRadius * 1.9, shadowRadius * 1.15),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  shadowMesh.rotation.x = -Math.PI * 0.5;
  shadowMesh.position.y = 0.014;
  shadowMesh.renderOrder = 2;
  group.add(shadowMesh);

  // 4. Phản chiếu sàn mờ nhẹ chuẩn Video Mẫu (như sàn gym u5 & sân bay mẫu 2: rõ ở đế giày, tan dần xuống dưới!)
  let reflectionMesh = null;
  let reflAlphaTex = null;
  if (reflection) {
    const reflAlphaCanvas = document.createElement('canvas');
    reflAlphaCanvas.width = 64;
    reflAlphaCanvas.height = 128;
    const raCtx = reflAlphaCanvas.getContext('2d');
    if (raCtx) {
      // Trên canvas gốc: chân nằm ở dưới (y ≈ 112/128), đầu ở trên (y ≈ 16/128).
      // Giữ mặt phẳng không lật ngược + dịch tâm để bàn chân khớp ngay y=0 và chân/áo phản chiếu mượt về phía camera (+Z)!
      const rg = raCtx.createLinearGradient(0, 128, 0, 0);
      rg.addColorStop(0, 'rgba(255,255,255,0)');
      rg.addColorStop(0.14, 'rgba(255,255,255,1)');
      rg.addColorStop(0.48, 'rgba(255,255,255,0.28)');
      rg.addColorStop(0.85, 'rgba(255,255,255,0)');
      raCtx.fillStyle = rg;
      raCtx.fillRect(0, 0, 64, 128);
    }
    reflAlphaTex = new THREE.CanvasTexture(reflAlphaCanvas);
    const reflGeo = new THREE.PlaneGeometry(planeW, planeH * 0.68);
    // Dịch mép chân (đáy plane) lên đúng gốc (0, 0) để khi xoay -PI/2, bóng phản chiếu kéo nhẹ về phía trước (+Z) từ gót giày
    reflGeo.translate(0, planeH * 0.255, 0);
    const reflMat = new THREE.MeshBasicMaterial({
      map: tex,
      alphaMap: reflAlphaTex,
      transparent: true,
      opacity: reflectionOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      side: THREE.DoubleSide,
    });
    reflectionMesh = new THREE.Mesh(reflGeo, reflMat);
    reflectionMesh.rotation.x = Math.PI * 0.5;
    reflectionMesh.position.y = 0.012;
    reflectionMesh.renderOrder = 1;
    group.add(reflectionMesh);
  }

  return {
    group,
    plane: puppetGroup,
    frontMesh,
    shadowMesh,
    reflectionMesh,
    spec,
    personFn,
    doubleRimFn,
    canvas,
    ctx,
    layerCanvas,
    layerCtx,
    rimCanvas,
    rimCtx,
    backRimCanvas,
    backRimCtx,
    tex,
    charH,
    worldHeight,
    dispose() {
      tex.dispose();
      aoTex.dispose();
      frontMat.dispose();
      depthMat.dispose();
      edgeMats.forEach((m) => m.dispose());
      planeGeo.dispose();
      shadowMesh.material.dispose();
      shadowMesh.geometry.dispose();
      if (reflectionMesh) {
        reflectionMesh.material.dispose();
        reflectionMesh.geometry.dispose();
      }
      if (reflAlphaTex) reflAlphaTex.dispose();
    },
  };
}

/**
 * Cập nhật vị trí 3D, tự leo bậc/né vật cản, tính động học khớp xương chuẩn xác theo góc quay camera
 * và vẽ nhân vật HD 1024×1536 siêu nét!
 */
function updateActor25D(actor, camera, {
  x = 0,
  y = undefined,
  z = 0,
  facingYaw = 0,
  action = null,
  t = 0,
  strideFreq = 4.8,
  seed = 1,
  lookAt = null,
  pose = {},
  setMeta = null,
  collisionRadius = 0.52,
  autoTurn = true,
  popContrast = true,
  reliefTilt = 0.16,
} = {}) {
  // 1. Tự né vật cản 3D nếu truyền setMeta
  let fx = x;
  let fz = z;
  if (setMeta?.obstacles?.length) {
    const safe = resolveObstacles3D(fx, fz, setMeta.obstacles, collisionRadius);
    fx = safe.x;
    fz = safe.z;
  }

  // 2. Tự khóa độ cao mặt sàn theo địa hình 3D
  const fy = y !== undefined ? y : (setMeta?.groundY ? setMeta.groundY(fx, fz) : 0);
  actor.group.position.set(fx, fy, fz);

  const dx = camera.position.x - fx;
  const dz = camera.position.z - fz;
  const camAngle = Math.atan2(dx, dz);

  // Nghiêng nhẹ khối 2.5D theo hướng quay nhân vật (±9°) để lát cắt độ dày 3D hiện tự nhiên
  const relYaw = normalizeAngle(facingYaw - camAngle);
  const clampedTilt = clamp(Math.sin(relYaw) * reliefTilt, -reliefTilt, reliefTilt);
  actor.plane.rotation.y = camAngle + clampedTilt;
  // Đồng bộ góc xoay bóng phản chiếu trên sàn theo hướng camera để bóng phản chiếu luôn hướng tự nhiên về ống kính
  if (actor.reflectionMesh) {
    actor.reflectionMesh.rotation.z = -camAngle;
  }

  // Tự tính góc xoay 2.5D (`turn`, `back`) chuẩn theo góc nhìn camera 3D
  let computedTurn = pose.turn ?? 0;
  let computedBack = pose.back ?? false;
  if (autoTurn && pose.turn === undefined && pose.back === undefined) {
    const absRel = Math.abs(relYaw);
    if (absRel <= Math.PI * 0.52) {
      computedBack = false;
      computedTurn = clamp(Math.sin(relYaw) * 1.06, -1, 1);
    } else {
      computedBack = true;
      const backRel = normalizeAngle(Math.PI - relYaw);
      computedTurn = clamp(Math.sin(backRel) * 1.06, -1, 1);
    }
  }

  // 3. Tự tính động học khớp xương theo góc quay camera nếu truyền `action` hoặc `lookAt`
  const autoKin = (action || lookAt)
    ? computeCameraAwareKinematics({
        action,
        t,
        relYaw,
        computedTurn,
        computedBack,
        charH: actor.charH,
        strideFreq,
        seed,
        fx,
        fy,
        fz,
        worldHeight: actor.worldHeight,
        camAngle,
        lookAt,
      })
    : {};

  const { ctx, layerCtx, rimCtx, backRimCtx, canvas, layerCanvas, rimCanvas, backRimCanvas, personFn, spec, charH } = actor;
  if (!ctx || !layerCtx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  layerCtx.clearRect(0, 0, layerCanvas.width, layerCanvas.height);

  const drawX = canvas.width * 0.5;
  const drawY = canvas.height * 0.875;
  const resScale = canvas.width / 512;

  personFn(layerCtx, { ...spec, H: charH }, {
    x: drawX,
    y: drawY,
    turn: computedTurn,
    back: computedBack,
    ...autoKin,
    ...pose,
  });

  // 1. TẠO KHỐI 3D NỘI KHỐI (Key Highlight trái-trên + Core Shadow phải-dưới + Sky Bounce Fill)
  layerCtx.save();
  layerCtx.globalCompositeOperation = 'source-atop';
  const formGrad = layerCtx.createLinearGradient(canvas.width * 0.24, canvas.height * 0.16, canvas.width * 0.78, canvas.height * 0.86);
  formGrad.addColorStop(0, 'rgba(255, 246, 214, 0.22)');
  formGrad.addColorStop(0.46, 'rgba(255, 255, 255, 0)');
  formGrad.addColorStop(0.84, 'rgba(24, 24, 48, 0.24)');
  formGrad.addColorStop(1, 'rgba(130, 168, 224, 0.12)');
  layerCtx.fillStyle = formGrad;
  layerCtx.fillRect(0, 0, canvas.width, canvas.height);

  const crownSpec = layerCtx.createRadialGradient(
    canvas.width * 0.44, canvas.height * 0.24, 10 * resScale,
    canvas.width * 0.44, canvas.height * 0.24, canvas.width * 0.26
  );
  crownSpec.addColorStop(0, 'rgba(255, 250, 230, 0.18)');
  crownSpec.addColorStop(1, 'rgba(255, 250, 230, 0)');
  layerCtx.fillStyle = crownSpec;
  layerCtx.fillRect(0, 0, canvas.width, canvas.height);
  layerCtx.restore();

  // 2. Viền sáng RIM LIGHT 1 PHÍA SẮC NÉT chuẩn tỷ lệ độ phân giải HD (#fff3d1)
  if (rimCtx) {
    rimCtx.clearRect(0, 0, canvas.width, canvas.height);
    rimCtx.globalCompositeOperation = 'source-over';
    rimCtx.drawImage(layerCanvas, 0, 0);
    rimCtx.globalCompositeOperation = 'source-in';
    rimCtx.fillStyle = '#fff3d1';
    rimCtx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(rimCanvas, -3.6 * resScale, -2.0 * resScale);
    ctx.drawImage(rimCanvas, -2.0 * resScale, -1.2 * resScale);
  }

  // 3. Viền tối siêu mảnh phía khuất sáng tăng độ nổi 3D sắc nét
  if (backRimCtx) {
    backRimCtx.clearRect(0, 0, canvas.width, canvas.height);
    backRimCtx.globalCompositeOperation = 'source-over';
    backRimCtx.drawImage(layerCanvas, 0, 0);
    backRimCtx.globalCompositeOperation = 'source-in';
    backRimCtx.fillStyle = 'rgba(26, 26, 46, 0.34)';
    backRimCtx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(backRimCanvas, 2.0 * resScale, 1.3 * resScale);
  }

  // 4. Vẽ nhân vật HD sắc nét lên trên cùng
  ctx.save();
  if (popContrast) ctx.filter = 'contrast(1.05) saturate(1.10)';
  ctx.drawImage(layerCanvas, 0, 0);
  ctx.restore();

  actor.tex.needsUpdate = true;
}

export { createActor25D, updateActor25D, computeCameraAwareKinematics, resolveObstacles3D };
