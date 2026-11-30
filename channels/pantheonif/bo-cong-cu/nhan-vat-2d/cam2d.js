// cam2d.js — Bộ script quay khung, góc máy và nhịp cắt cảnh chuẩn u4.mp4 cho PantheonIF
// Không dùng xoay nghiêng khung (rot/dutch) hay biến dạng perspective gây mờ ảnh (luật 5b).

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => {
  u = clamp01(u);
  return u * u * (3 - 2 * u);
};
const mix = (a, b, u) => a + (b - a) * u;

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
  PACING,
  SHOT_PRESETS,
  applyCamera,
  buildShotTimeline,
  camDolly,
  camFocusHead,
  camFollow,
  camShake,
  drawLetterbox,
  drawPOVPhone,
  evalTimeline,
  walkZ,
};
