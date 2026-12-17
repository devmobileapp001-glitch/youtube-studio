// cam2d.js — Bộ script quay khung, góc máy và nhịp cắt cảnh chuẩn u4.mp4 cho PantheonIF
// Không dùng xoay nghiêng khung (rot/dutch) hay biến dạng perspective gây mờ ảnh (luật 5b).

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => {
  u = clamp01(u);
  return u * u * (3 - 2 * u);
};
// Đường cong tăng/giảm tốc điện ảnh (mượt như Steadicam / ray dolly)
const easeCinema = (u) => {
  u = clamp01(u);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
// Đường cong bật nhanh có độ nảy nhẹ (cho Crash Zoom-In & Snap Pull-Out mở rộng bối cảnh nhanh)
const easeSnap = (u, overshoot = 0.06) => {
  u = clamp01(u);
  const fast = 1 - Math.pow(1 - u, 4);
  const bounce = Math.sin(u * Math.PI) * Math.pow(1 - u, 1.4) * overshoot;
  return fast + bounce;
};
const mix = (a, b, u) => a + (b - a) * u;
const clampCam = (cx, cy, zoom, W = 1920, H = 1080) => {
  const halfW = (W * 0.5) / Math.max(1, zoom);
  const halfH = (H * 0.5) / Math.max(1, zoom);
  return {
    cx: Math.max(halfW, Math.min(W - halfW, cx)),
    cy: Math.max(halfH, Math.min(H - halfH, cy)),
  };
};

const CAMERA_MOVES = [
  'pushIn',      // Move dần lại gần nhân vật / chi tiết (zoom-in mượt)
  'pullBack',    // Move dần ra xa mở rộng bối cảnh & đám đông
  'snapZoomIn',  // Zoom nhanh kịch tính (Crash Zoom-In) vào mặt / đạo cụ / điểm nhấn
  'snapZoomOut', // Scale mở rộng bối cảnh nhanh (Snap Pull-Out) hé lộ toàn cảnh / cú twist
  'orbit',       // Move vòng quanh nhân vật tạo chiều sâu 3D + parallax
  'trackPath',   // Lia máy liên tục theo diễn biến sự việc trong cùng 1 bối cảnh (one-take)
  'follow',      // Bám theo nhân vật đang di chuyển
  'vertigo',     // Dolly Zoom / Vertigo (nhân vật giữ nguyên cỡ, hậu cảnh phóng to/thu nhỏ ngược chiều)
  'crane',       // Cẩu máy lên cao / hạ từ trên xuống (Crane Up / Crane Down)
  'rackFocus',   // Chuyển nét mượt từ tiền cảnh sang hậu cảnh hoặc ngược lại
  'otsSlide',    // Trượt máy qua vai mượt giữa 2 nhân vật đối thoại
  'peekReveal',          // Ló dần từ sau vật tiền cảnh (cột, cửa, vai) hé lộ nhân vật/sự việc
  'actionTrack',         // Bám hành động có quán tính + khựng đòn hit-stop & giật zoom va chạm
  'establishOrbit',      // Quay vòng quanh công trình/bối cảnh không có nhân vật (nhà, trường, tòa nhà, núi)
  'establishApproach',   // Zoom tiến từ từ từ toàn cảnh bối cảnh lại gần cửa/cửa sổ sắp diễn ra cảnh kế
  'establishFlyover',    // Bay lia toàn cảnh panorama ngang qua thành phố, con đường, sân trường, dãy núi
  'establishTiltReveal', // Bắt đầu từ bầu trời/mây rồi hạ máy từ từ hé lộ ngôi nhà/trường học/thành phố bên dưới
  'establishPullReveal', // Lùi dần từ 1 chi tiết bối cảnh (cửa sổ, biển trường) mở rộng ra cả khu phố/thế giới
];

const TRANSITION_TYPES = [
  'swipe',       // Vuốt hình ảnh (whip-pan / slide) sang trái/phải/lên/xuống kèm vệt mờ tốc độ
  'wipe',        // Vật tiền cảnh (cột, tường, bóng xe) lướt qua che điểm đổi cảnh
  'zoom',        // Zoom-through đẩy xuyên vào tâm điểm rồi hòa mượt sang cảnh mới
  'dissolve',    // Hòa tan mềm (chuyển thời gian / cảm xúc)
  'memory',      // Hồi ức / tưởng nhớ (push-in nhẹ vào mắt/đầu + lóe sáng vàng kem ấm -> cảnh ký ức)
  'dream',       // Giấc mơ / tưởng tượng (gợn sóng sương mù tím-xanh bồng bềnh + halo mơ màng)
  'rewind',      // Tua lui thời gian (sọc quét tua ngược + kéo zoom nhẹ + ký hiệu ◀◀ rõ ràng)
  'match',       // Match-Action nối khớp theo cùng hướng chuyển động sang cảnh mới
];

// 3 tầng nhịp cắt cảnh đo từ u4.mp4 (giây/shot)
const PACING = {
  burst: 0.7,      // Cao trào / phản ứng liên hoàn (0.4–0.9s)
  dialogue: 1.6,   // Hội thoại / kể chuyện chuẩn (1.2–2.2s)
  establish: 3.5,  // Toàn cảnh thiết lập / lia máy (3.0–4.5s)
};

// 9 góc quay chuẩn luân phiên
const SHOT_PRESETS = {
  wide:       { zoom: 1.0,  dofBgBlur: 0,   rule: 'Toàn cảnh kiến trúc (nhân vật ~25-35% khung)' },
  medium:     { zoom: 1.32, dofBgBlur: 1.5, rule: 'Trung cảnh nhóm 2-4 người tương tác đạo cụ' },
  ots:        { zoom: 1.48, dofBgBlur: 2.5, rule: 'Over-the-shoulder (1 người tiền cảnh bán nghiêng)' },
  closeThird: { zoom: 1.85, dofBgBlur: 4.5, rule: 'Cận mặt lệch 1/3 + hậu cảnh mờ DOF' },
  pov:        { zoom: 1.15, dofBgBlur: 6.0, rule: 'POV hai bàn tay cầm điện thoại/thiết bị' },
  topdown:    { zoom: 1.08, dofBgBlur: 0,   rule: 'Top-down Flatlay nhìn thẳng xuống mặt bàn' },
  back:       { zoom: 1.38, dofBgBlur: 2.0, rule: 'Góc quay từ phía sau lưng nhìn ra không gian phía trước' },
  zApproach:  { zoom: 1.12, dofBgBlur: 2.5, rule: 'Đi tới / đi lui theo trục Z 3D (to dần hoặc nhỏ dần)' },
  lowAngle:   { zoom: 1.45, dofBgBlur: 2.0, rule: 'Góc thấp hơi ngước lên tăng kịch tính' },
};

/**
 * Tính tọa độ màn hình (x, y, H, phi) khi nhân vật đi tới hoặc đi lui theo chiều sâu 3D (trục Z).
 * z nhỏ = gần camera (nhân vật to); z lớn = xa vào chiều sâu (nhân vật nhỏ).
 */
function walkZ(zFrom, zTo, u, {
  xWorld = 0,
  baseH = 148,
  cx = 960,
  horizonY = 435,
  camY = 1.84,
  focal = 1020,
  zFocus = 3.9,
  hPerMeter = 0.486,
  strideCycles = 3.2,
} = {}) {
  const t = ease(u);
  const z = mix(zFrom, zTo, t);
  const scale = zFocus / Math.max(0.8, z);
  const screenX = cx + (xWorld * focal) / Math.max(0.8, z);
  const screenY = horizonY + (camY * focal) / Math.max(0.8, z);
  const H = baseH * scale * (hPerMeter / 0.486);
  const phi = t * Math.PI * strideCycles;
  return { x: screenX, y: screenY, H, z, scale, phi, approaching: zTo < zFrom };
}

/**
 * Áp dụng ma trận camera 2D (zoom + pan + rung nhẹ) quanh tâm (cx, cy) trong khung WxH.
 * Dùng trong ctx.save() ... ctx.restore().
 */
function applyCamera(ctx, W, H, cam = {}) {
  const zoom = cam.zoom ?? 1;
  const cx = cam.cx ?? W * 0.5;
  const cy = cam.cy ?? H * 0.5;
  const sx = cam.shakeX ?? 0;
  const sy = cam.shakeY ?? 0;
  ctx.translate(W * 0.5 + sx, H * 0.5 + sy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
}

/**
 * Đẩy/kéo máy mượt từ fromCam sang toCam theo tiến độ u (0..1).
 */
function camDolly(fromCam, toCam, u, easeFn = ease) {
  const k = easeFn(u);
  return {
    cx: mix(fromCam.cx ?? 960, toCam.cx ?? 960, k),
    cy: mix(fromCam.cy ?? 540, toCam.cy ?? 540, k),
    zoom: mix(fromCam.zoom ?? 1, toCam.zoom ?? 1, k),
    dofBgBlur: mix(fromCam.dofBgBlur ?? 0, toCam.dofBgBlur ?? 0, k),
  };
}

/**
 * Bám theo nhân vật đang di chuyển, chừa khoảng nhìn phía trước (leadX).
 */
function camFollow(targetX, targetY, { zoom = 1.28, leadX = 90, leadY = -40, W = 1920, H = 1080 } = {}) {
  const halfW = (W * 0.5) / zoom;
  const halfH = (H * 0.5) / zoom;
  return {
    cx: Math.max(halfW, Math.min(W - halfW, targetX + leadX)),
    cy: Math.max(halfH, Math.min(H - halfH, targetY + leadY)),
    zoom,
  };
}

/**
 * Cận mặt lệch 1/3 chuẩn (không bao giờ cắt mất đỉnh đầu).
 * side = 'right' đặt đầu ở 2/3 phải; side = 'left' đặt đầu ở 1/3 trái.
 */
function camFocusHead(headX, headY, R, { side = 'right', zoom = 1.85, W = 1920, H = 1080 } = {}) {
  const thirdOffset = (side === 'right' ? -W / 6 : W / 6) / zoom;
  const halfW = (W * 0.5) / zoom;
  const halfH = (H * 0.5) / zoom;
  const safeCy = Math.max(headY - R * 0.15, halfH);
  return {
    cx: Math.max(halfW, Math.min(W - halfW, headX + thirdOffset)),
    cy: Math.min(H - halfH, safeCy),
    zoom,
    dofBgBlur: SHOT_PRESETS.closeThird.dofBgBlur,
  };
}

/**
 * Rung máy nhẹ khi hoảng loạn / va chạm (không xoay nghiêng khung).
 */
function camShake(frame, amp = 6, speed = 1.9) {
  return {
    shakeX: Math.sin(frame * speed) * amp,
    shakeY: Math.cos(frame * speed * 1.37) * amp * 0.7,
  };
}

/**
 * 1. Push-In / Dolly-In điện ảnh: move dần lại gần nhân vật hoặc phân cảnh (như zoom-in mượt).
 */
function camPushIn(targetX, targetY, u, {
  fromZoom = 1.0,
  toZoom = 1.72,
  fromCx = 960,
  fromCy = 540,
  fromDof = 0,
  toDof = 4.0,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCx = mix(fromCx, targetX, k);
  const rawCy = mix(fromCy, targetY, k);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  return { ...pos, zoom, dofBgBlur: mix(fromDof, toDof, k) };
}

/**
 * 2. Pull-Back / Dolly-Out điện ảnh: move dần ra xa nhân vật, thu nhỏ nhân vật và mở rộng bối cảnh.
 */
function camPullBack(targetX, targetY, u, {
  fromZoom = 1.72,
  toZoom = 1.0,
  toCx = 960,
  toCy = 540,
  fromDof = 4.0,
  toDof = 0,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCx = mix(targetX, toCx, k);
  const rawCy = mix(targetY, toCy, k);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  return { ...pos, zoom, dofBgBlur: mix(fromDof, toDof, k) };
}

/**
 * 2b. Crash Zoom-In (Zoom nhanh kịch tính): phóng nhanh vào mặt nhân vật / chi tiết (0.3–0.6s)
 * kèm độ nảy nhẹ và rung vi mô tạo lực nhấn cho cảnh sốc, phát hiện bất ngờ hoặc punchline.
 */
function camSnapZoomIn(targetX, targetY, u, {
  fromZoom = 1.0,
  toZoom = 2.05,
  fromCx = 960,
  fromCy = 540,
  fromDof = 0,
  toDof = 4.5,
  overshoot = 0.08,
  shakeAmp = 5,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeSnap(u, overshoot);
  const kClamped = clamp01(k);
  const zoom = Math.max(1, mix(fromZoom, toZoom, k));
  const rawCx = mix(fromCx, targetX, kClamped);
  const rawCy = mix(fromCy, targetY, kClamped);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const impact = Math.sin(clamp01(u) * Math.PI) * Math.pow(1 - clamp01(u), 1.2);
  return {
    ...pos,
    zoom,
    dofBgBlur: mix(fromDof, toDof, kClamped),
    shakeX: Math.sin(u * 38) * shakeAmp * impact,
    shakeY: Math.cos(u * 47) * shakeAmp * 0.7 * impact,
  };
}

/**
 * 2c. Snap Pull-Out (Scale mở rộng bối cảnh nhanh): thu nhanh từ cận cảnh ra toàn cảnh (0.35–0.65s)
 * để hé lộ bất ngờ không gian rộng, đám đông vây quanh hoặc toàn bộ hậu quả sự việc.
 */
function camSnapZoomOut(targetX, targetY, u, {
  fromZoom = 2.05,
  toZoom = 1.0,
  toCx = 960,
  toCy = 540,
  fromDof = 4.5,
  toDof = 0,
  overshoot = 0.05,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeSnap(u, overshoot);
  const kClamped = clamp01(k);
  const zoom = Math.max(toZoom, mix(fromZoom, toZoom, kClamped));
  const rawCx = mix(targetX, toCx, kClamped);
  const rawCy = mix(targetY, toCy, kClamped);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  return {
    ...pos,
    zoom,
    dofBgBlur: mix(fromDof, toDof, kClamped),
  };
}

/**
 * 3. Orbit 2.5D vòng quanh nhân vật: tạo cảm giác máy quay lượn quanh nhân vật có chiều sâu 3D thật.
 * Tự động đồng bộ chiều dịch chuyển của TOÀN BỘ bối cảnh phía sau (tường, cửa sổ, sàn 1 điểm tụ,
 * quần chúng lớp giữa, vật tiền cảnh) và góc xoay nhân vật theo đúng vật lý quang học 3D.
 *
 * Quy ước chiều sâu `depth` trong `orbitLayerX(orb, depth)`:
 *   depth = 0    → mặt phẳng nhân vật tâm quay (đứng yên ở tâm khung)
 *   depth = 0.55 → lớp giữa phía sau (quần chúng, nội thất gần)
 *   depth = 1.0  → hậu cảnh xa (tường, cửa sổ, cây cối, điểm tụ sàn vpX)
 *   depth = -0.7 → tiền cảnh trước nhân vật (trụ cột, bóng người lướt qua)
 */
function camOrbit(targetX, targetY, u, {
  turnFrom = 0.55,
  turnTo = -0.55,
  zoomFrom = 1.38,
  zoomTo = 1.50,
  bgParallax = 520,
  fgParallax = 340,
  arcY = 24,
  dofBgBlur = 2.6,
  back = false,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const arc = Math.sin(k * Math.PI);
  const zoom = mix(zoomFrom, zoomTo, k) + arc * 0.05;
  const orbitDir = turnTo < turnFrom ? 1 : -1; // +1 = máy lượn trái → phải (hậu cảnh trượt sang trái)
  const rawCx = targetX;
  const rawCy = targetY - arc * arcY;
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const turn = mix(turnFrom, turnTo, k);
  const headTurn = mix(turnFrom, turnTo, clamp01(k * 1.06));
  const phase = (k - 0.5) * orbitDir;
  const bgShiftX = -phase * bgParallax;
  const midShiftX = -phase * bgParallax * 0.56;
  const fgShiftX = phase * fgParallax;
  const vpShiftX = -phase * bgParallax * 1.15;
  const deltaTurn = turn - turnFrom;
  return {
    ...pos,
    zoom,
    dofBgBlur,
    turn,
    headTurn,
    deltaTurn,
    back,
    bgShiftX,
    midShiftX,
    fgShiftX,
    vpShiftX,
    phase,
    bgParallax,
    fgParallax,
  };
}

/**
 * Tính độ dịch ngang parallax cho mọi vật thể / quần chúng ở độ sâu `depth` khi dùng `camOrbit`.
 * depth > 0: phía sau tâm quay (trượt theo hậu cảnh); depth < 0: phía trước tâm quay (trượt ngược chiều).
 */
function orbitLayerX(orb, depth = 1) {
  if (!orb) return 0;
  return depth >= 0 ? -(orb.phase ?? 0) * (orb.bgParallax ?? 520) * depth : -(orb.phase ?? 0) * (orb.fgParallax ?? 340) * depth;
}

/**
 * 4. Track-Path One-Take: lia máy mượt liên tục qua nhiều điểm/sự việc trong cùng 1 bối cảnh không cắt cảnh.
 * waypoints: [{ cx, cy, zoom?, dofBgBlur? }, ...]
 */
function camTrackPath(waypoints, u, { W = 1920, H = 1080, clamp = true } = {}) {
  if (!waypoints || !waypoints.length) return { cx: W * 0.5, cy: H * 0.5, zoom: 1, dofBgBlur: 0 };
  if (waypoints.length === 1) {
    const p = waypoints[0];
    const z = p.zoom ?? 1;
    const pos = clamp ? clampCam(p.cx ?? W * 0.5, p.cy ?? H * 0.5, z, W, H) : { cx: p.cx ?? W * 0.5, cy: p.cy ?? H * 0.5 };
    return { ...pos, zoom: z, dofBgBlur: p.dofBgBlur ?? 0 };
  }
  const segCount = waypoints.length - 1;
  const scaled = clamp01(u) * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localU = easeCinema(scaled - idx);
  const a = waypoints[idx];
  const b = waypoints[idx + 1];
  const zoom = mix(a.zoom ?? 1, b.zoom ?? 1, localU);
  const rawCx = mix(a.cx ?? W * 0.5, b.cx ?? W * 0.5, localU);
  const rawCy = mix(a.cy ?? H * 0.5, b.cy ?? H * 0.5, localU);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  return {
    ...pos,
    zoom,
    dofBgBlur: mix(a.dofBgBlur ?? 0, b.dofBgBlur ?? 0, localU),
  };
}

/**
 * 6. Dolly Zoom / Vertigo (Hiệu ứng chóng mặt Hitchcock):
 * Nhân vật giữ nguyên cỡ ở tâm khung, trong khi hậu cảnh phóng to hoặc thu nhỏ ngược chiều + tăng DOF.
 */
function camVertigo(targetX, targetY, u, {
  subjectZoom = 1.48,
  bgZoomFrom = 1.0,
  bgZoomTo = 1.65,
  fromDof = 0.5,
  toDof = 4.2,
  W = 1920,
  H = 1080,
} = {}) {
  const k = easeCinema(u);
  const pos = clampCam(targetX, targetY, subjectZoom, W, H);
  const bgZoom = mix(bgZoomFrom, bgZoomTo, k);
  const bgPos = clampCam(targetX, targetY, bgZoom, W, H);
  return {
    subjectCam: { ...pos, zoom: subjectZoom },
    bgCam: { ...bgPos, zoom: bgZoom },
    dofBgBlur: mix(fromDof, toDof, k),
    k,
  };
}

/**
 * 7. Crane Up / Crane Down: cẩu máy theo trục dọc từ trên cao hạ xuống nhân vật hoặc bay lên cao thu nhỏ bối cảnh.
 */
function camCrane(cx, fromY, toY, u, {
  fromZoom = 1.55,
  toZoom = 1.0,
  bgParallaxY = 120,
  fgParallaxY = 180,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCy = mix(fromY, toY, k);
  const pos = clamp ? clampCam(cx, rawCy, zoom, W, H) : { cx, cy: rawCy };
  return {
    ...pos,
    zoom,
    bgShiftY: (k - 0.5) * bgParallaxY,
    fgShiftY: -(k - 0.5) * fgParallaxY,
  };
}

/**
 * 8. Rack Focus: chuyển nét mượt từ tiền cảnh sang hậu cảnh ('fgToBg') hoặc ngược lại ('bgToFg').
 */
function camRackFocus(u, {
  direction = 'fgToBg',
  maxBlur = 7.0,
  zoomFrom = 1.24,
  zoomTo = 1.30,
  cx = 960,
  cy = 540,
} = {}) {
  const k = easeCinema(u);
  const fgBlur = direction === 'fgToBg' ? mix(0, maxBlur, k) : mix(maxBlur, 0, k);
  const bgBlur = direction === 'fgToBg' ? mix(maxBlur, 0, k) : mix(0, maxBlur, k);
  return {
    cx,
    cy,
    zoom: mix(zoomFrom, zoomTo, k),
    fgBlur,
    bgBlur,
    k,
  };
}

/**
 * 9. OTS Slide Glide: trượt máy ngang mượt qua sau vai giữa 2 người đối thoại (xA ↔ xB) kèm parallax.
 */
function camOTSSlide(xA, xB, y, u, {
  zoom = 1.44,
  bgParallax = 190,
  fgParallax = 320,
  W = 1920,
  H = 1080,
} = {}) {
  const k = easeCinema(u);
  const rawCx = mix(xA, xB, k);
  const pos = clampCam(rawCx, y, zoom, W, H);
  return {
    ...pos,
    zoom,
    bgShiftX: -(k - 0.5) * bgParallax,
    fgShiftX: (k - 0.5) * fgParallax,
    k,
  };
}

/**
 * 10. Reveal From Behind Object (Peek Reveal): ló dần từ sau vật tiền cảnh (cột/cửa/tường) để hé lộ cảnh.
 */
function camPeekReveal(targetX, targetY, u, {
  dir = 'right',
  panSpan = 260,
  zoomFrom = 1.48,
  zoomTo = 1.26,
  fgTravel = 980,
  W = 1920,
  H = 1080,
} = {}) {
  const k = easeCinema(u);
  const s = dir === 'right' ? 1 : -1;
  const zoom = mix(zoomFrom, zoomTo, k);
  const pos = clampCam(targetX - s * (1 - k) * panSpan * 0.45, targetY, zoom, W, H);
  return {
    ...pos,
    zoom,
    bgShiftX: -s * k * 90,
    fgCoverX: s < 0 ? mix(W * 0.35, W + 240, k) : mix(W * 0.65 - fgTravel * 0.15, -fgTravel, k),
    k,
  };
}

/**
 * 11. Action Track + Hit-Stop: bám hành động có quán tính, khựng nhẹ tại mốc va chạm `hitU` + bật zoom + rung định hướng.
 */
function camActionTrack(targetX, targetY, u, {
  hitU = 0.52,
  hitWindow = 0.14,
  baseZoom = 1.24,
  impactZoom = 1.62,
  hitDirX = 1,
  shakeAmp = 14,
  W = 1920,
  H = 1080,
} = {}) {
  const dist = Math.abs(u - hitU);
  const hitStrength = dist < hitWindow ? Math.cos((dist / hitWindow) * Math.PI * 0.5) : 0;
  const afterHit = clamp01((u - hitU) / Math.max(0.05, 1 - hitU));
  const zoom = baseZoom + hitStrength * (impactZoom - baseZoom) + afterHit * 0.10;
  const pos = clampCam(targetX + hitStrength * hitDirX * 26, targetY, zoom, W, H);
  return {
    ...pos,
    zoom,
    hitStop: dist < hitWindow * 0.35,
    hitStrength,
    shakeX: hitStrength * Math.sin(u * 95) * shakeAmp * hitDirX,
    shakeY: hitStrength * Math.cos(u * 82) * shakeAmp * 0.55,
  };
}

/**
 * 13. Establish Orbit (Quay vòng quanh công trình/bối cảnh — KHÔNG cần nhân vật):
 * Tạo góc quay flycam/drone lượn vòng quanh 1 ngôi nhà, trường học, tòa nhà hoặc ngọn núi
 * giúp người xem nắm tổng quan không gian 3D trước khi nhân vật xuất hiện.
 * Dùng kèm `establishLayerOffset(est, depth)`:
 *   depth = 0    → công trình trung tâm (nhà, trường, tòa nhà)
 *   depth = 0.55 → lớp cảnh trung gian (sân, hàng cây, nhà xung quanh)
 *   depth = 1.0  → hậu cảnh xa (núi, chân trời thành phố, bầu trời)
 *   depth = -0.7 → tiền cảnh gần máy (cổng, tán cây, cột điện lướt ngang nhanh)
 */
function camEstablishOrbit(pivotX = 960, pivotY = 540, u = 0, {
  dir = 1,            // +1: bay trái → phải; -1: bay phải → trái
  zoomFrom = 1.04,
  zoomTo = 1.18,
  bgParallax = 420,
  fgParallax = 360,
  arcY = 38,
  dofBgBlur = 0,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const arc = Math.sin(k * Math.PI);
  const zoom = mix(zoomFrom, zoomTo, k) + arc * 0.04;
  const sweep = (k - 0.5) * 2 * dir; // -1 → +1
  const rawCx = pivotX;
  const rawCy = pivotY - arc * arcY;
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const farShiftX = -sweep * bgParallax * 0.5;
  const fgShiftX = sweep * fgParallax * 0.5;
  return {
    ...pos,
    zoom,
    dofBgBlur,
    angle: sweep,
    skyShiftX: farShiftX * 0.32,
    farShiftX,
    midShiftX: farShiftX * 0.52,
    nearShiftX: fgShiftX * 0.45,
    fgShiftX,
    vpShiftX: farShiftX * 0.85,
    shiftY: 0,
    arcLiftY: -arc * arcY,
    _bgBaseX: farShiftX,
    _fgBaseX: fgShiftX,
    _bgBaseY: 0,
    _fgBaseY: 0,
  };
}

/**
 * 14. Establish Approach (Zoom tiến từ từ vào bối cảnh — Slow Glide-In):
 * Bắt đầu từ toàn cảnh rộng (thành phố, khu phố, sân trường, dãy núi) rồi tiến chậm mượt
 * về phía ngôi nhà, cổng trường hoặc ô cửa sổ nơi diễn biến tiếp theo sắp bắt đầu.
 */
function camEstablishApproach(targetX = 960, targetY = 520, u = 0, {
  fromZoom = 1.0,
  toZoom = 1.62,
  fromCx = 960,
  fromCy = 500,
  driftX = 28,
  driftY = -16,
  parallaxX = 110,
  parallaxY = 35,
  fromDof = 0,
  toDof = 1.4,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const drift = Math.sin(k * Math.PI);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCx = mix(fromCx, targetX, k) + drift * driftX;
  const rawCy = mix(fromCy, targetY, k) + drift * driftY;
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const farShiftX = -k * parallaxX * 0.35;
  const fgShiftX = k * parallaxX;
  const farShiftY = -k * parallaxY * 0.3;
  const fgShiftY = k * parallaxY;
  return {
    ...pos,
    zoom,
    dofBgBlur: mix(fromDof, toDof, k),
    skyShiftX: farShiftX * 0.35,
    farShiftX,
    midShiftX: farShiftX * 0.5,
    fgShiftX,
    farShiftY,
    fgShiftY,
    progress: k,
    _bgBaseX: farShiftX,
    _fgBaseX: fgShiftX,
    _bgBaseY: farShiftY,
    _fgBaseY: fgShiftY,
  };
}

/**
 * 15. Establish Flyover (Bay lia toàn cảnh Panorama — ngang qua thành phố, con đường, sân trường, núi):
 * Trượt máy mượt theo chiều ngang/chéo kèm parallax 4 lớp tạo cảm giác quay flycam trên cao.
 */
function camEstablishFlyover(u = 0, {
  fromX = 760,
  toX = 1160,
  fromY = 520,
  toY = 540,
  zoomFrom = 1.24,
  zoomTo = 1.28,
  bgParallax = 280,
  fgParallax = 340,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(zoomFrom, zoomTo, k);
  const rawCx = mix(fromX, toX, k);
  const rawCy = mix(fromY, toY, k);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const dir = toX >= fromX ? 1 : -1;
  const sweep = (k - 0.5) * 2 * dir;
  const farShiftX = -sweep * bgParallax * 0.5;
  const fgShiftX = -sweep * fgParallax * 0.5;
  return {
    ...pos,
    zoom,
    dofBgBlur: 0,
    panProgress: k,
    skyShiftX: farShiftX * 0.25,
    farShiftX,
    midShiftX: farShiftX * 0.6,
    fgShiftX,
    _bgBaseX: farShiftX,
    _fgBaseX: fgShiftX,
    _bgBaseY: 0,
    _fgBaseY: 0,
  };
}

/**
 * 16. Establish Tilt-Down Reveal (Hạ máy từ bầu trời/mây xuống hé lộ bối cảnh):
 * Kiểu mở cảnh kinh điển trong anime & điện ảnh: mở đầu bằng mây trời/mặt trời/trăng rồi
 * hạ máy mượt xuống ngôi nhà, ngôi trường hoặc con phố nơi câu chuyện chuẩn bị diễn ra.
 */
function camEstablishTiltReveal(u = 0, {
  cx = 960,
  fromY = 300,
  toY = 620,
  fromZoom = 1.38,
  toZoom = 1.06,
  bgParallaxY = 180,
  fgParallaxY = 240,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCy = mix(fromY, toY, k);
  const pos = clamp ? clampCam(cx, rawCy, zoom, W, H) : { cx, cy: rawCy };
  const sweepY = k - 0.5;
  const farShiftY = -sweepY * bgParallaxY;
  const fgShiftY = sweepY * fgParallaxY;
  return {
    ...pos,
    zoom,
    dofBgBlur: 0,
    skyShiftY: farShiftY * 0.35,
    farShiftY,
    midShiftY: farShiftY * 0.55,
    fgShiftY,
    _bgBaseX: 0,
    _fgBaseX: 0,
    _bgBaseY: farShiftY,
    _fgBaseY: fgShiftY,
  };
}

/**
 * 17. Establish Pull-Back Reveal (Lùi dần từ chi tiết bối cảnh mở ra toàn bộ không gian):
 * Khởi đầu từ 1 ô cửa sổ, biển tên trường, mái nhà hoặc góc phố rồi lùi chậm ra toàn cảnh
 * để người xem thấy vị trí ngôi nhà/trường nằm giữa cả thành phố hoặc thung lũng núi.
 */
function camEstablishPullReveal(focusX = 960, focusY = 520, u = 0, {
  fromZoom = 1.78,
  toZoom = 1.0,
  toCx = 960,
  toCy = 540,
  parallaxX = 90,
  parallaxY = 36,
  fromDof = 1.8,
  toDof = 0,
  W = 1920,
  H = 1080,
  clamp = true,
} = {}) {
  const k = easeCinema(u);
  const zoom = mix(fromZoom, toZoom, k);
  const rawCx = mix(focusX, toCx, k);
  const rawCy = mix(focusY, toCy, k);
  const pos = clamp ? clampCam(rawCx, rawCy, zoom, W, H) : { cx: rawCx, cy: rawCy };
  const inv = 1 - k;
  const farShiftX = inv * parallaxX * 0.3;
  const fgShiftX = -inv * parallaxX;
  const farShiftY = inv * parallaxY * 0.3;
  const fgShiftY = -inv * parallaxY;
  return {
    ...pos,
    zoom,
    dofBgBlur: mix(fromDof, toDof, k),
    farShiftX,
    fgShiftX,
    farShiftY,
    fgShiftY,
    _bgBaseX: farShiftX,
    _fgBaseX: fgShiftX,
    _bgBaseY: farShiftY,
    _fgBaseY: fgShiftY,
  };
}

/**
 * Tính dịch chuyển { x, y } chuẩn theo độ sâu `depth` cho mọi hàm Establish:
 *   depth > 0 (0..1)  → hậu cảnh xa (núi, chân trời, bầu trời)
 *   depth = 0         → công trình trọng tâm (ngôi nhà, trường học)
 *   depth < 0 (-1..0) → tiền cảnh gần máy (cây, cổng, mái nhà gần)
 */
function establishLayerOffset(est, depth = 1) {
  if (!est) return { x: 0, y: 0 };
  if (depth >= 0) {
    return { x: (est._bgBaseX || 0) * depth, y: (est._bgBaseY || 0) * depth };
  }
  return { x: (est._fgBaseX || 0) * Math.abs(depth), y: (est._fgBaseY || 0) * Math.abs(depth) };
}

/**
 * 12. Match-Action Transition: chuyển cảnh nối khớp theo cùng hướng chuyển động (dirX, dirY) kèm zoom nhẹ.
 */
function drawMatchTransition(ctx, W, H, drawFrom, drawTo, u, {
  dirX = 1,
  dirY = 0,
  travel = 240,
} = {}) {
  const k = easeCinema(u);
  const vel = Math.sin(clamp01(u) * Math.PI);
  ctx.save();
  if (drawFrom && k < 0.98) {
    ctx.save();
    ctx.globalAlpha = clamp01(1 - k * 1.15);
    applyCamera(ctx, W, H, {
      cx: W * 0.5 + dirX * k * travel,
      cy: H * 0.5 + dirY * k * travel,
      zoom: mix(1.0, 1.18, k),
    });
    drawFrom(ctx);
    ctx.restore();
  }
  if (drawTo && k > 0.08) {
    const k2 = clamp01((k - 0.08) / 0.92);
    ctx.save();
    ctx.globalAlpha = ease(k2);
    applyCamera(ctx, W, H, {
      cx: W * 0.5 - dirX * (1 - k2) * travel,
      cy: H * 0.5 - dirY * (1 - k2) * travel,
      zoom: mix(1.16, 1.0, easeCinema(k2)),
    });
    drawTo(ctx);
    ctx.restore();
  }
  if (vel > 0.12) {
    ctx.fillStyle = `rgba(255,250,240,${0.12 * vel})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * Helper vẽ lớp nền hoặc tiền cảnh có dịch chuyển parallax (dùng cùng camOrbit / camTrackPath).
 */
function camParallaxLayer(ctx, shiftX = 0, shiftY = 0, drawFn) {
  ctx.save();
  ctx.translate(shiftX, shiftY);
  if (drawFn) drawFn(ctx);
  ctx.restore();
}

/**
 * 5a. Chuyển cảnh Vuốt hình (Whip-Pan / Swipe Slide): vuốt cảnh A sang 1 bên rồi kéo cảnh B vào mượt kèm vệt mờ tốc độ.
 */
function drawSwipeTransition(ctx, W, H, drawFrom, drawTo, u, { dir = 'left', blurStrength = 1.0 } = {}) {
  const k = easeCinema(u);
  const vel = Math.sin(clamp01(u) * Math.PI);
  const horiz = dir === 'left' || dir === 'right';
  const sign = (dir === 'left' || dir === 'up') ? -1 : 1;
  const span = horiz ? W : H;
  const offA = sign * k * span;
  const offB = offA - sign * span;

  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.save();
  ctx.translate(horiz ? offA : 0, horiz ? 0 : offA);
  if (drawFrom) drawFrom(ctx);
  ctx.restore();

  ctx.save();
  ctx.translate(horiz ? offB : 0, horiz ? 0 : offB);
  if (drawTo) drawTo(ctx);
  ctx.restore();

  // Vệt mờ tốc độ điện ảnh ở mép nối khi vuốt nhanh
  if (vel > 0.08 && blurStrength > 0) {
    const seam = horiz ? (sign < 0 ? W + offA : offA) : (sign < 0 ? H + offA : offA);
    const band = 110 * vel * blurStrength;
    const grad = horiz
      ? ctx.createLinearGradient(seam - band, 0, seam + band, 0)
      : ctx.createLinearGradient(0, seam - band, 0, seam + band);
    grad.addColorStop(0, 'rgba(18,20,34,0)');
    grad.addColorStop(0.5, `rgba(18,20,34,${0.48 * vel * blurStrength})`);
    grad.addColorStop(1, 'rgba(18,20,34,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * 5b. Chuyển cảnh Foreground Wipe: vật tiền cảnh mờ (trụ cột, mép tường, bóng xe) lướt qua che điểm đổi cảnh.
 */
function drawForegroundWipe(ctx, W, H, drawFrom, drawTo, u, {
  dir = 'left',
  color = '#12131d',
  widthRatio = 0.28,
  softEdge = 54,
} = {}) {
  const k = easeCinema(u);
  const barW = W * widthRatio;
  const totalSpan = W + barW + softEdge * 2;
  const x = dir === 'left' ? W + softEdge - k * totalSpan : -barW - softEdge + k * totalSpan;
  const mid = x + barW * 0.5;

  ctx.save();
  // Bên đã lướt qua vẽ cảnh B, bên chưa lướt qua vẽ cảnh A
  ctx.save();
  ctx.beginPath();
  if (dir === 'left') ctx.rect(0, 0, Math.max(0, mid), H);
  else ctx.rect(Math.min(W, mid), 0, Math.max(0, W - mid), H);
  ctx.clip();
  if (drawFrom) drawFrom(ctx);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  if (dir === 'left') ctx.rect(Math.max(0, mid), 0, Math.max(0, W - mid), H);
  else ctx.rect(0, 0, Math.max(0, mid), H);
  ctx.clip();
  if (drawTo) drawTo(ctx);
  ctx.restore();

  // Trụ/vật tiền cảnh mờ lướt qua mép nối
  const g = ctx.createLinearGradient(x - softEdge, 0, x + barW + softEdge, 0);
  g.addColorStop(0, 'rgba(12,13,22,0)');
  g.addColorStop(0.22, color);
  g.addColorStop(0.78, color);
  g.addColorStop(1, 'rgba(12,13,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - softEdge, 0, barW + softEdge * 2, H);
  ctx.restore();
}

/**
 * 5c. Chuyển cảnh Zoom-Through: đẩy zoom nhanh vào tâm điểm cảnh A rồi hòa mượt sang cảnh B.
 */
function drawZoomTransition(ctx, W, H, drawFrom, drawTo, u, {
  focalX = W * 0.5,
  focalY = H * 0.5,
  peakZoom = 2.1,
} = {}) {
  const k = easeCinema(u);
  ctx.save();
  if (k < 0.99 && drawFrom) {
    ctx.save();
    ctx.globalAlpha = clamp01(1 - Math.max(0, (k - 0.35) / 0.55));
    applyCamera(ctx, W, H, { cx: mix(W * 0.5, focalX, k), cy: mix(H * 0.5, focalY, k), zoom: mix(1, peakZoom, k) });
    drawFrom(ctx);
    ctx.restore();
  }
  if (k > 0.25 && drawTo) {
    const k2 = clamp01((k - 0.25) / 0.75);
    ctx.save();
    ctx.globalAlpha = ease(k2);
    applyCamera(ctx, W, H, { cx: W * 0.5, cy: H * 0.5, zoom: mix(1.28, 1.0, easeCinema(k2)) });
    drawTo(ctx);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 5d. Chuyển cảnh Cross-Dissolve mềm (nhảy thời gian hoặc chuyển nhịp cảm xúc).
 */
function drawCrossDissolve(ctx, W, H, drawFrom, drawTo, u) {
  const k = easeCinema(u);
  ctx.save();
  if (drawFrom) {
    ctx.save();
    ctx.globalAlpha = 1 - k;
    drawFrom(ctx);
    ctx.restore();
  }
  if (drawTo) {
    ctx.save();
    ctx.globalAlpha = k;
    drawTo(ctx);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 5e. Chuyển cảnh Tưởng nhớ / Hồi ức (Flashback / Memory):
 * Push-in nhẹ vào mắt/đầu nhân vật đang nhớ + lóe sáng vàng kem ấm rồi mở sang cảnh ký ức.
 */
function drawMemoryTransition(ctx, W, H, drawFrom, drawTo, u, {
  focalX = W * 0.5,
  focalY = H * 0.42,
  flashCol = 'rgba(255, 244, 220, 0.88)',
  gradeStrength = 0.85,
} = {}) {
  const k = easeCinema(u);
  const peak = Math.sin(clamp01(u) * Math.PI);
  ctx.save();
  if (k < 0.52 && drawFrom) {
    const k1 = clamp01(k / 0.52);
    ctx.save();
    applyCamera(ctx, W, H, { cx: mix(W * 0.5, focalX, k1 * 0.65), cy: mix(H * 0.5, focalY, k1 * 0.65), zoom: mix(1, 1.38, k1) });
    drawFrom(ctx);
    ctx.restore();
  } else if (drawTo) {
    const k2 = clamp01((k - 0.48) / 0.52);
    ctx.save();
    applyCamera(ctx, W, H, { cx: W * 0.5, cy: H * 0.5, zoom: mix(1.16, 1.0, easeCinema(k2)) });
    drawTo(ctx);
    ctx.restore();
    drawMemoryGrade(ctx, W, H, 'memory', gradeStrength * ease(k2));
  }
  // Lóe sáng vàng kem ấm & viền sương mềm tại đỉnh chuyển cảnh
  if (peak > 0.02) {
    ctx.save();
    ctx.globalAlpha = peak * peak;
    ctx.fillStyle = flashCol;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 5f. Chuyển cảnh Giấc mơ / Tưởng tượng (Dream / Fantasy):
 * Chuyển mượt bồng bềnh kèm sóng sương mù tím-xanh và vòng halo mơ màng để khán giả nhận ra ngay là giấc mơ.
 */
function drawDreamTransition(ctx, W, H, drawFrom, drawTo, u, {
  gradeStrength = 0.85,
} = {}) {
  const k = easeCinema(u);
  const wave = Math.sin(clamp01(u) * Math.PI);
  const driftY = -wave * 18;
  ctx.save();
  if (drawFrom && k < 0.98) {
    ctx.save();
    ctx.globalAlpha = clamp01(1 - k);
    applyCamera(ctx, W, H, { cx: W * 0.5, cy: H * 0.5 + driftY, zoom: mix(1, 1.12, k) });
    drawFrom(ctx);
    ctx.restore();
  }
  if (drawTo && k > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp01(k);
    applyCamera(ctx, W, H, { cx: W * 0.5, cy: H * 0.5 - driftY * 0.6, zoom: mix(1.10, 1.0, k) });
    drawTo(ctx);
    ctx.restore();
    drawMemoryGrade(ctx, W, H, 'dream', gradeStrength * k);
  }
  // Quầng sương mơ màng tím-xanh bồng bềnh quanh mép khung
  if (wave > 0.02) {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.16, W * 0.5, H * 0.5, W * 0.64);
    g.addColorStop(0, `rgba(235, 225, 255, ${0.28 * wave})`);
    g.addColorStop(0.6, `rgba(175, 160, 255, ${0.42 * wave})`);
    g.addColorStop(1, `rgba(120, 180, 255, ${0.58 * wave})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * 5g. Chuyển cảnh Tua lui thời gian (Time Rewind):
 * Kéo ngược khung hình nhẹ + sọc quét tua ngược + biểu tượng ◀◀ điện ảnh để người xem hiểu ngay đang quay về quá khứ.
 */
function drawRewindTransition(ctx, W, H, drawFrom, drawTo, u, {
  showHud = true,
  gradeStrength = 0.75,
} = {}) {
  const k = easeCinema(u);
  const vel = Math.sin(clamp01(u) * Math.PI);
  ctx.save();
  // Kéo giật ngược nhẹ theo trục ngang + zoom-out/in tạo cảm giác tua băng
  const jitterX = Math.sin(u * 42) * 14 * vel;
  if (k < 0.5 && drawFrom) {
    ctx.save();
    applyCamera(ctx, W, H, { cx: W * 0.5 + jitterX, cy: H * 0.5, zoom: mix(1.0, 0.94, vel) });
    drawFrom(ctx);
    ctx.restore();
  } else if (drawTo) {
    ctx.save();
    applyCamera(ctx, W, H, { cx: W * 0.5 - jitterX * 0.6, cy: H * 0.5, zoom: mix(0.95, 1.0, clamp01((k - 0.5) * 2)) });
    drawTo(ctx);
    ctx.restore();
    drawMemoryGrade(ctx, W, H, 'past', gradeStrength * clamp01((k - 0.5) * 2));
  }
  // Vệt quét ngang & dải nhiễu tua ngược điện ảnh
  if (vel > 0.05) {
    ctx.save();
    ctx.fillStyle = `rgba(110, 200, 255, ${0.14 * vel})`;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      const sy = ((i * 137 + u * 900) % H);
      const sh = 6 + (i % 3) * 8;
      ctx.fillStyle = i % 2 === 0 ? `rgba(220, 245, 255, ${0.26 * vel})` : `rgba(25, 35, 65, ${0.22 * vel})`;
      ctx.fillRect(0, sy, W, sh);
    }
    if (showHud) {
      ctx.fillStyle = `rgba(240, 248, 255, ${0.88 * vel})`;
      ctx.font = '700 34px Fredoka, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('◀◀ REWIND', 72, 108);
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Lớp màu nhận diện duy trì trong suốt phân cảnh Hồi ức ('memory'), Giấc mơ ('dream') hoặc Quá khứ ('past')
 * để khán giả luôn phân biệt rõ với thực tại cho tới khi chuyển cảnh quay lại.
 */
function drawMemoryGrade(ctx, W, H, mode = 'memory', strength = 1) {
  const s = clamp01(strength);
  if (s <= 0.01) return;
  ctx.save();
  if (mode === 'memory') {
    // Tông vàng hổ phách ấm + viền tối mềm hoài niệm
    ctx.fillStyle = `rgba(238, 198, 138, ${0.14 * s})`;
    ctx.fillRect(0, 0, W, H);
    const v = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.66);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.72, `rgba(62, 42, 22, ${0.18 * s})`);
    v.addColorStop(1, `rgba(38, 24, 12, ${0.46 * s})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  } else if (mode === 'dream') {
    // Tông sương tím-xanh pastel mơ màng + viền sáng mờ ảo
    ctx.fillStyle = `rgba(170, 150, 248, ${0.11 * s})`;
    ctx.fillRect(0, 0, W, H);
    const v = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.26, W * 0.5, H * 0.5, W * 0.66);
    v.addColorStop(0, 'rgba(255,255,255,0)');
    v.addColorStop(0.72, `rgba(195, 185, 255, ${0.18 * s})`);
    v.addColorStop(1, `rgba(225, 232, 255, ${0.42 * s})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  } else if (mode === 'past') {
    // Tông phim quá khứ hơi lạnh-dịu + viền vignette tinh tế
    ctx.fillStyle = `rgba(120, 165, 210, ${0.10 * s})`;
    ctx.fillRect(0, 0, W, H);
    const v = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.30, W * 0.5, H * 0.5, W * 0.66);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, `rgba(14, 20, 38, ${0.42 * s})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * Bộ điều phối chuyển cảnh thống nhất:
 * type = 'swipe' | 'wipe' | 'zoom' | 'dissolve' | 'memory' | 'dream' | 'rewind' | 'cut'.
 */
function renderTransition(ctx, W, H, type, drawFrom, drawTo, u, opts = {}) {
  if (type === 'swipe') return drawSwipeTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'wipe') return drawForegroundWipe(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'zoom') return drawZoomTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'dissolve') return drawCrossDissolve(ctx, W, H, drawFrom, drawTo, u);
  if (type === 'memory') return drawMemoryTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'dream') return drawDreamTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'rewind') return drawRewindTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  if (type === 'match') return drawMatchTransition(ctx, W, H, drawFrom, drawTo, u, opts);
  return u < 0.5 ? drawFrom?.(ctx) : drawTo?.(ctx);
}

/**
 * Xây timeline cắt cảnh từ danh sách beats:
 * beats: [{ id?, type: 'wide'|'medium'|'ots'|'closeThird'|'pov'|'topdown', dur?: number, pacing?: 'burst'|'dialogue'|'establish', ... }]
 */
function buildShotTimeline(beats, fps = 30) {
  let cursor = 0;
  return beats.map((b, idx) => {
    const preset = SHOT_PRESETS[b.type] ?? SHOT_PRESETS.medium;
    const durSec = b.dur ?? PACING[b.pacing ?? 'dialogue'] ?? PACING.dialogue;
    const frames = Math.max(1, Math.round(durSec * fps));
    const startFrame = cursor;
    const endFrame = cursor + frames;
    cursor = endFrame;
    return {
      index: idx,
      ...b,
      preset,
      startFrame,
      endFrame,
      durationFrames: frames,
      durationSec: frames / fps,
    };
  });
}

/**
 * Lấy trạng thái shot hiện tại tại `frame`.
 */
function evalTimeline(timeline, frame) {
  const last = timeline[timeline.length - 1];
  const shot = timeline.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? last;
  const localFrame = Math.max(0, frame - shot.startFrame);
  const u = clamp01(localFrame / Math.max(1, shot.durationFrames - 1));
  return {
    shot,
    shotIndex: shot.index,
    localFrame,
    u,
    isFirstFrame: localFrame === 0,
  };
}

/**
 * Thanh điện ảnh 2.39:1 trên và dưới khung hình.
 */
function drawLetterbox(ctx, W, H, barH = 58, color = '#08090d') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, barH);
  ctx.fillRect(0, H - barH, W, barH);
  ctx.restore();
}

/**
 * Khung POV tay cầm điện thoại dựng sẵn (nền phía sau nên gọi cameraDOF trước).
 */
function drawPOVPhone(ctx, W, H, drawScreenFn, {
  phoneW = 540,
  phoneH = 820,
  bezel = 18,
  sleeveCol = '#5fa35a',
  handCol = '#141218',
  rimCol = '#ffecd0',
} = {}) {
  const px = (W - phoneW) * 0.5;
  const py = H - phoneH - 40;
  ctx.save();
  // Thân máy bo góc
  ctx.fillStyle = '#1b1d24';
  ctx.beginPath();
  ctx.roundRect(px, py, phoneW, phoneH, 42);
  ctx.fill();
  // Màn hình
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px + bezel, py + bezel, phoneW - bezel * 2, phoneH - bezel * 2, 28);
  ctx.clip();
  ctx.fillStyle = '#f8f6f0';
  ctx.fillRect(px + bezel, py + bezel, phoneW - bezel * 2, phoneH - bezel * 2);
  if (drawScreenFn) drawScreenFn(ctx, px + bezel, py + bezel, phoneW - bezel * 2, phoneH - bezel * 2);
  ctx.restore();
  // Hai tay cầm từ mép dưới khung hình
  const drawGripArm = (sx, ex, ey, side) => {
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 74;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx + side * -4, H + 40);
    ctx.lineTo(ex + side * -4, ey);
    ctx.stroke();
    ctx.strokeStyle = sleeveCol;
    ctx.lineWidth = 68;
    ctx.beginPath();
    ctx.moveTo(sx, H + 40);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = handCol;
    ctx.beginPath();
    ctx.roundRect(ex - 44, ey - 54, 88, 92, 34);
    ctx.fill();
  };
  drawGripArm(px - 170, px + 8, py + phoneH * 0.68, -1);
  drawGripArm(px + phoneW + 170, px + phoneW - 8, py + phoneH * 0.64, 1);
  ctx.restore();
}

export {
  CAMERA_MOVES,
  PACING,
  SHOT_PRESETS,
  TRANSITION_TYPES,
  applyCamera,
  buildShotTimeline,
  camActionTrack,
  camCrane,
  camDolly,
  camEstablishApproach,
  camEstablishFlyover,
  camEstablishOrbit,
  camEstablishPullReveal,
  camEstablishTiltReveal,
  camFocusHead,
  camFollow,
  camOTSSlide,
  camOrbit,
  camParallaxLayer,
  camPeekReveal,
  camPullBack,
  camPushIn,
  camRackFocus,
  camShake,
  camSnapZoomIn,
  camSnapZoomOut,
  camTrackPath,
  camVertigo,
  drawCrossDissolve,
  drawDreamTransition,
  drawForegroundWipe,
  drawLetterbox,
  drawMatchTransition,
  drawMemoryGrade,
  drawMemoryTransition,
  drawPOVPhone,
  drawRewindTransition,
  drawSwipeTransition,
  drawZoomTransition,
  easeCinema,
  easeSnap,
  establishLayerOffset,
  evalTimeline,
  orbitLayerX,
  renderTransition,
  walkZ,
};
