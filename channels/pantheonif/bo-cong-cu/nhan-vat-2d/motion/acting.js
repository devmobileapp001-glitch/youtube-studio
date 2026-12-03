import { clamp01, ease, mix, mixA, mulb } from '../core/canvas.js';
import { STAND, sitPose } from '../parts/legs.js';
function walkPose(phi, amp = 1) {   // phi = pha bước (π mỗi bước): đùi đưa ±.36, gối gập khi chân đang vung lên, duỗi khi đặt xuống
  const sF = Math.sin(phi), sB = Math.sin(phi + Math.PI);
  return { face: [.32 * sF * amp + .03, (.1 + .42 * Math.max(0, Math.cos(phi - .2))) * amp + .05], back: [.32 * sB * amp + .03, (.1 + .42 * Math.max(0, Math.cos(phi + Math.PI - .2))) * amp + .05] };   // gối gập nhiều nhất khi chân vung qua dưới thân
}
// Chuẩn đi bộ đã duyệt 29/11/2026: dùng cùng pha phi với walkPose(phi).
// Tay gần và tay xa đánh đối nhịp với chân. Góc cẳng tay = góc cánh tay trên
// − π/2 + độ gập dương, nên khuỷu chỉ gập về trước kể cả khi tay vung ra sau.
// Giảm amplitude về 0 lúc dừng để hai tay trở về dáng buông gần thẳng.
function walkArms(phi, amplitude = 1) {
  const amount = clamp01(amplitude), wave = Math.sin(phi);
  const swing = direction => {
    const beat = direction * wave;
    const upper = mix(.03, .30 * beat, amount);
    const flex = mix(.015, .14 + .24 * Math.max(0, beat), amount);
    return [upper, upper - Math.PI / 2 + flex];
  };
  return { arm: swing(1), far: swing(-1) };
}
const blendPose = (A, B, u) => ({ face: mixA(A.face, B.face, u), back: mixA(A.back, B.back, u) });
const breathe = (t, k = 1) => ({ face: [STAND.face[0] + .015 * Math.sin(t * 1.7) * k, STAND.face[1] + .02 * Math.sin(t * 1.7) * k], back: STAND.back });
const turnValue = (fromTurn, toTurn, u) => mix(fromTurn, toTurn, ease(u));
function turnState(fromTurn, toTurn, u, { leadHead = .22, stepAmp = .16 } = {}) {
  const t = clamp01(u), bodyU = ease(t), headU = ease(clamp01(t / Math.max(.25, 1 - leadHead)));
  const turn = mix(fromTurn, toTurn, bodyU), headTurn = mix(fromTurn, toTurn, headU);
  const mid = Math.sin(bodyU * Math.PI) * stepAmp;
  return {
    turn,
    headTurn,
    legPose: { face: [STAND.face[0] + mid * .55, STAND.face[1] + mid * 1.3], back: [STAND.back[0] - mid * .25, STAND.back[1] + mid * .4] }
  };
}
function turnCycle(t, period = 3.2) {
  const p = ((t % period) + period) % period / period;
  if (p < .18) return -1;
  if (p < .34) return turnValue(-1, 0, (p - .18) / .16);
  if (p < .50) return 0;
  if (p < .66) return turnValue(0, 1, (p - .50) / .16);
  if (p < .82) return 1;
  return turnValue(1, -1, (p - .82) / .18);
}

// ───────── DIỄN XUẤT & BỐ TRÍ QUẦN CHÚNG TỰ NHIÊN (không đơ, không chồng chéo, đúng bối cảnh) ─────────
function blinkWave(t, seed = 0) {
  // Chớp mắt tự nhiên theo chu kỳ 2.8-4.4s lệch pha từng người, thời gian chớp ~0.15s.
  const prng = mulb(Math.floor(seed * 997 + 13));
  const period = 2.8 + prng() * 1.6, phase = ((t + prng() * period) % period + period) % period;
  if (phase > .15) return 0;
  return Math.sin(phase / .15 * Math.PI);
}
function crowdAct(role, t, seed = 1, o = {}) {
  const r = mulb(Math.floor(seed * 4099 + 7)), r1 = r(), r2 = r();
  const phi = t * (1.8 + r1 * .7) + r2 * Math.PI * 2;
  const blink = blinkWave(t, seed + 1.3);
  const f = o.f ?? (r1 < .5 ? 1 : -1);
  const mood = o.mood ?? 'calm';   // calm | busy | tense | warm
  let look = .45 + .18 * Math.sin(t * (.7 + r1 * .5) + r2 * 6);
  let down = .02 + .03 * Math.sin(phi * .7);
  let expr = mood === 'tense' ? 'worried' : mood === 'warm' ? 'smile' : 'calm';
  let mouthOpen = .5 + .5 * Math.sin(t * 11 + seed * 4);
  let legPose = breathe(t + r2 * 5, .75 + .35 * r1);
  let armNear = [.05, -1.52], armFar = [.03, -1.56], nearMode = false;

  if (role === 'chat') {
    const speaking = o.speaking ?? (Math.sin(t * .9 + seed * 3.1) > -.1);
    expr = speaking ? 'talk' : (mood === 'tense' ? 'worried' : 'smile');
    look = .52 + .12 * Math.sin(t * 1.3 + r1 * 4);
    down = speaking ? .04 * Math.sin(t * 3.2 + seed) : .08 * Math.sin(t * 2.1 + seed);
    const gest = speaking ? .22 + .16 * Math.sin(t * 3.4 + seed * 2) : .06;
    armNear = [.12 + gest * .4, speaking ? -.18 + .28 * Math.sin(t * 3.4 + seed) : -1.15];
    armFar = [.06, speaking ? -1.35 : -.72];
    nearMode = speaking && r2 > .6 ? 'open' : false;
  } else if (role === 'phone') {
    down = .36 + .05 * Math.sin(t * 1.5 + seed);
    look = .52 + .08 * Math.sin(t * .9 + seed);
    expr = mood === 'tense' ? 'worried' : r1 > .7 ? 'smile' : 'calm';
    armNear = [.36, .35 + .04 * Math.sin(t * 2.4 + seed)];
    armFar = [.04, -1.52];
  } else if (role === 'wait') {
    const shift = Math.sin(t * .85 + seed * 5);
    legPose = { face: [STAND.face[0] + .04 * shift, STAND.face[1] + .06 * Math.max(0, shift)], back: [STAND.back[0] - .03 * shift, STAND.back[1] + .04 * Math.max(0, -shift)] };
    look = .38 + .42 * Math.sin(t * .55 + r2 * 6);
    expr = mood === 'tense' ? 'worried' : mood === 'busy' ? 'bored' : 'calm';
    armNear = r1 > .45 ? [-.14, -.45] : [.18, -.92 + .08 * Math.sin(t * 1.4)];
    armFar = [.04, -1.52];
  } else if (role === 'walk') {
    const walkPhi = o.phi ?? (t * (o.speed ?? (4.2 + r1 * 1.2)) + r2 * 6.28);
    legPose = walkPose(walkPhi, .88);
    const wa = walkArms(walkPhi, .88);
    armNear = wa.arm; armFar = wa.far;
    look = .58 + .15 * Math.sin(t * .9 + r1 * 5);
    expr = mood === 'busy' ? 'calm' : mood === 'warm' ? 'smile' : 'calm';
  } else if (role === 'work') {
    const pulse = .5 + .5 * Math.sin(t * 1.6 + seed * 3);
    expr = o.speaking ? 'talk' : 'smile';
    armNear = [.28 + .16 * pulse, .18 + .12 * Math.cos(t * 1.6 + seed)];
    armFar = [.05, -1.38];
    nearMode = o.point ? 'point' : (r2 > .6 ? 'open' : false);
  }

  // Phản ứng đám đông có độ trễ pha theo khoảng cách đến sự kiện chính.
  if (o.eventTime !== undefined && t >= o.eventTime) {
    const delay = clamp01((o.dist ?? .3) * .35 + r1 * .12);
    const ru = ease((t - o.eventTime - delay) / .28);
    if (ru > 0) {
      const targetDir = o.eventX !== undefined && o.x !== undefined ? Math.sign(o.eventX - o.x) || f : f;
      look = mix(look, .68, ru);
      down = mix(down, -.04, ru);
      expr = ru > .5 ? (mood === 'warm' ? 'smile' : 'worried') : expr;
      armNear = mixA(armNear, [.34, .42], ru * .75);
      return { f: targetDir, look, down, expr, blink, mouthOpen, legPose, armNear, armFar, nearMode };
    }
  }
  return { f, look, down, expr, blink, mouthOpen, legPose, armNear, armFar, nearMode };
}
// ───────── CHUẨN CAMERA 3D (x, y, z) & TỈ LỆ ĐÁM ĐÔNG THEO videomau2.mp4 ─────────
// Tọa độ thế giới tính bằng mét: x (trái/phải từ tâm), y (độ cao trên mặt sàn, mặc định 0), z (chiều sâu tính từ máy quay).
// Chân trời quang học horizonY ~ 475 (ngang ngực/vai ở 1080p) giúp người cùng mặt phẳng z có cùng tỉ lệ thật 1:1 với nhân vật chính.
const CROWD_CAM = { cx: 960, horizonY: 435, camY: 1.84, focal: 1020, zFocus: 3.9, hPerMeter: .437 };
function worldToScreen({ x = 0, y = 0, z = 4.2, heightScale = 1 } = {}, cam = CROWD_CAM) {
  const c = { ...CROWD_CAM, ...cam };
  const zc = Math.max(1.2, z);
  const sx = c.cx + (x * c.focal) / zc;
  const sy = c.horizonY + ((c.camY - y) * c.focal) / zc;
  const H = (c.hPerMeter * c.focal / zc) * heightScale;
  const far = clamp01((zc - c.zFocus - .8) / 3.8);
  return { x: sx, y: sy, H, scale: c.zFocus / zc, z: zc, blur: +(far * 1.4).toFixed(2), dim: +(far * .24).toFixed(2) };
}
function crowdLayout(slots, {
  cam = CROWD_CAM, horizonY = CROWD_CAM.horizonY, yRef = 916, hRef = 114,
  heroZones = [], cluster = false, minGapH = cluster ? .72 : .98, staggerHead = .94
} = {}) {
  // Hỗ trợ đồng thời tọa độ 3D (x, y, z mét) và 2D (x, y px); giữ tỉ lệ đồng nhất theo chiều sâu, tránh che khuất mặt & tóc xòe.
  const placed = [];
  const depthScale = y => Math.max(.38, (y - horizonY) / (yRef - horizonY));
  const inHero = (x, y) => heroZones.some(([x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const hairPad = s => {
    const h = s.preset?.hair;
    return h === 'long' && s.preset?.wavyHair ? .16 : h === 'afro' ? .12 : h === 'puffs' ? .10 : 0;
  };
  const headRadius = s => s.H * (.5 * (s.preset?.headScale ?? 1) + hairPad(s));
  const estHeadY = (y, H, preset) => {
    const leg = preset?.legL ?? 1.42, tor = preset?.torH ?? 1.12, hs = preset?.headScale ?? 1;
    return y - (leg + tor + .5 * hs) * H;
  };
  const projectSlot = s => {
    if (s.z !== undefined) {
      const p = worldToScreen({ x: s.x ?? 0, y: s.y ?? 0, z: s.z, heightScale: s.heightScale ?? 1 }, cam);
      return { ...s, x: p.x, y: p.y, z: p.z, H: s.H ?? p.H, blur: s.blur ?? p.blur, dim: s.dim ?? p.dim, worldX: s.x ?? 0, worldY: s.y ?? 0 };
    }
    const sc = depthScale(s.y);
    const H = s.H ?? (hRef * sc * (s.heightScale ?? 1));
    const far = clamp01((1 - sc - .12) / .52);
    return { ...s, H, blur: s.blur ?? +(far * 1.4).toFixed(2), dim: s.dim ?? +(far * .24).toFixed(2) };
  };
  // Sắp xếp đặt vị trí từ gần tới xa (hoặc theo priority) để hàng trước & nhân vật chính giữ vị trí, hàng sau tự né khe trống.
  const projected = slots.map(projectSlot).sort((a, b) => ((b.priority ?? 0) - (a.priority ?? 0)) || ((a.z ?? -a.y) - (b.z ?? -b.y)));
  for (const s of projected) {
    if (inHero(s.x, s.y)) continue;
    let x = s.x;
    const R = headRadius(s);
    const hy = estHeadY(s.y, s.H, s.preset);
    for (let pass = 0; pass < 2; pass++) {
      for (const prev of placed) {
        const dyFoot = Math.abs(prev.y - s.y);
        const sameRow = dyFoot < Math.max(s.H, prev.H) * .36;
        const prevR = headRadius(prev);
        const prevHy = estHeadY(prev.y, prev.H, prev.preset);
        const headOverlapY = Math.abs(prevHy - hy) < (R + prevR) * .94;
        if (!sameRow && !headOverlapY) continue;
        const minDist = sameRow ? Math.max(s.H, prev.H) * minGapH : (R + prevR) * staggerHead;
        const dx = x - prev.x;
        if (Math.abs(dx) < minDist) {
          const dir = dx >= 0 ? 1 : -1;
          const cand = prev.x + dir * minDist;
          x = inHero(cand, s.y) ? prev.x - dir * minDist : cand;
        }
      }
    }
    if (inHero(x, s.y)) continue;
    placed.push({ ...s, x });
  }
  return placed.sort((a, b) => a.y - b.y);
}

// ───────── BỘ TƯ THẾ CHUẨN QUA 3 GÓC NHÌN (CHÍNH DIỆN / NGANG / SAU LƯNG — đối chiếu u4, u5, videomau1) ─────────
const BODY_POSES = {
  stand: { legPose: STAND, armNear: [.05, -1.52, .12, .05], armFar: [.03, -1.56, .12, .05], nearMode: false, farHandMode: false },
  sitChair: { legPose: { face: [1.48, 1.48], back: [1.44, 1.44] }, armNear: [.18, -.55, .14, .1], armFar: [.12, -.62, .14, .1], nearMode: false, farHandMode: false },
  sitFloor: { legPose: { face: [1.38, .32], back: [1.28, .28] }, armNear: [.22, -.45, .18, .12], armFar: [.18, -.52, .18, .12], nearMode: false, farHandMode: false },
  crawl: { legPose: { face: [1.15, 1.75], back: [.75, 1.65] }, armNear: [.48, -1.48, .12, .04], armFar: [.32, -1.52, .12, .04], nearMode: 'open', farHandMode: 'open' },
  holdBox: { legPose: STAND, armNear: [.34, -.08, .22, -.05], armFar: [.32, -.08, .22, -.05], nearMode: false, farHandMode: false },
  talkGesture: { legPose: STAND, armNear: [.18, -.28, .28, .18], armFar: [.04, -1.52, .12, .05], nearMode: 'open', farHandMode: false },
  // 8 hành động đặc trưng từ videomau1 ("What If You Could Teleport")
  run: { legPose: { face: [.68, 1.32], back: [-.52, 1.15] }, armNear: [-.52, .65, .16, .08], armFar: [.62, .35, .16, .08], nearMode: false, farHandMode: 'open' },
  holdHands: { legPose: STAND, armNear: [.24, -.42, .34, .06], armFar: [.04, -1.52, .12, .05], nearMode: false, farHandMode: false },
  sitLean: { legPose: { face: [1.36, 1.52], back: [1.26, 1.44] }, armNear: [.42, -.12, .22, .14], armFar: [.18, -1.15, .12, .06], nearMode: 'open', farHandMode: false },
  falling: { legPose: { face: [.42, .95], back: [-.35, .62] }, armNear: [1.12, 1.38, .32, .24], armFar: [-.88, 1.15, .36, .28], nearMode: 'open', farHandMode: 'open' },
  skidLand: { legPose: { face: [.72, .28], back: [.48, .64] }, armNear: [-.75, -.15, .38, .22], armFar: [.58, -.18, .34, .18], nearMode: 'open', farHandMode: 'open' },
  proneReach: { legPose: { face: [.18, .48], back: [.05, .32] }, armNear: [1.32, .05, .14, .04], armFar: [.45, -1.35, .18, .08], nearMode: false, farHandMode: 'open' },
  wave: { legPose: STAND, armNear: [.15, 1.48, .76, .44], armFar: [.04, -1.52, .12, .05], nearMode: 'open', farHandMode: false },
  headLean: { legPose: STAND, armNear: [.12, -1.25, .18, .06], armFar: [.08, -1.35, .14, .05], nearMode: false, farHandMode: false },
};
function poseByAngle(poseName, viewAngle = 'side', t = 0, { dir = 1, breatheAmp = .6 } = {}) {
  // viewAngle: 'front' (0) | 'threeQuarter' (±0.5) | 'side' (±1) | 'back' (sau lưng)
  const base = BODY_POSES[poseName] || BODY_POSES.stand;
  const isBack = viewAngle === 'back';
  const turn = viewAngle === 'front' ? 0 : viewAngle === 'threeQuarter' ? .5 * dir : isBack ? 0 : dir;
  let legPose = poseName === 'stand' || poseName === 'talkGesture' || poseName === 'holdBox' || poseName === 'wave' || poseName === 'holdHands' || poseName === 'headLean'
    ? { face: [base.legPose.face[0] + .012 * Math.sin(t * 1.7) * breatheAmp, base.legPose.face[1] + .016 * Math.sin(t * 1.7) * breatheAmp], back: base.legPose.back }
    : base.legPose;
  if (poseName === 'run') legPose = walkPose(t * 9.5);
  const talkWave = poseName === 'talkGesture' ? .14 * Math.sin(t * 3.2) : poseName === 'falling' ? .22 * Math.sin(t * 9) : 0;
  // Vẫy tay chuẩn videomau1: khuỷu mở ~42° ổn định, cẳng tay xoay trái–phải quanh khuỷu (sideF) giữ nguyên độ dài
  const wavePivot = poseName === 'wave' ? .24 * Math.sin(t * 4.2) : 0;
  const waveFollow = poseName === 'wave' ? .04 * Math.sin(t * 4.2 - .5) : 0;
  return {
    turn,
    back: isBack,
    legPose,
    armNear: [base.armNear[0], base.armNear[1] + talkWave, base.armNear[2] + waveFollow, base.armNear[3] + wavePivot],
    armFar: [base.armFar[0], base.armFar[1] - (poseName === 'falling' ? talkWave : 0), base.armFar[2], base.armFar[3]],
    nearMode: base.nearMode,
    farHandMode: base.farHandMode,
  };
}

// ───────── BẢNG 8 GÓC XOAY 360° 2D CHUẨN (trước, trước-phải, phải, sau-phải, sau, sau-trái, trái, trước-trái) ─────────
const DIR8 = ['front', 'frontRight', 'right', 'backRight', 'back', 'backLeft', 'left', 'frontLeft'];
const TURNAROUND_8 = {
  front:      { turn: 0,    headTurn: 0,    look: 0,   back: false, f: 1,  legPose: STAND, armL: [.03, -1.56, .055, .02], armR: [.03, -1.56, .055, .02] },
  frontRight: { turn: .55,  headTurn: .68,  look: .68, back: false, f: 1,  legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
  right:      { turn: 1,    headTurn: 1,    look: .88, back: false, f: 1,  legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
  backRight:  { turn: .45,  headTurn: .55,  look: .55, back: true,  f: 1,  legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
  back:       { turn: 0,    headTurn: 0,    look: 0,   back: true,  f: 1,  legPose: STAND, armL: [.03, -1.56, .055, .02], armR: [.03, -1.56, .055, .02] },
  backLeft:   { turn: -.45, headTurn: -.55, look: .55, back: true,  f: -1, legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
  left:       { turn: -1,   headTurn: -1,   look: .88, back: false, f: -1, legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
  frontLeft:  { turn: -.55, headTurn: -.68, look: .68, back: false, f: -1, legPose: STAND, armNear: [.07, -1.38], armFar: [-.04, -1.46] },
};
// Tương thích ngược với bảng 7 góc cũ
const TURNAROUND_POSES = {
  ...TURNAROUND_8,
  left34: TURNAROUND_8.frontLeft,
  right34: TURNAROUND_8.frontRight,
  side: TURNAROUND_8.right,
};

// ───────── HỆ THỐNG ANIMATION ĐẦY ĐỦ 8 HÀNH ĐỘNG × 8 HƯỚNG (idle, walk, run, jump, lie, sit, kick, wave) ─────────
const ACTIONS_8 = ['idle', 'walk', 'run', 'jump', 'lie', 'sit', 'kick', 'wave'];
function anim8(action = 'idle', dir = 'front', t = 0, opts = {}) {
  const base = TURNAROUND_8[dir] || TURNAROUND_8.front;
  const { turn, headTurn, look, back, f } = base;
  const absT = Math.abs(turn);
  const straight = absT < .12;
  const seed = opts.seed ?? 1;
  const blink = blinkWave(t, seed);
  const H = (opts.S?.H ?? opts.H ?? 100) * (opts.S?.sizeScale ?? 1);

  if (action === 'idle') {
    const legPose = breathe(t, opts.amp ?? .85);
    if (straight) {
      const sway = .012 * Math.sin(t * 1.7);
      return {
        turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm', legPose,
        armL: [.03 + sway, -1.56, .055, .02],
        armR: [.03 + sway, -1.56, .055, .02],
      };
    }
    const sway = .02 * Math.sin(t * 1.7);
    return {
      turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm', legPose,
      armNear: [.07 + sway, -1.38 + sway],
      armFar: [-.04 - sway, -1.46],
    };
  }

  if (action === 'walk') {
    const phi = t * (opts.speed ?? 5.6);
    const amp = opts.amp ?? .95;
    const legPose = walkPose(phi, amp);
    const wa = walkArms(phi, amp);
    const yOff = -Math.abs(Math.sin(phi)) * .034 * H * amp;
    if (straight) {
      const sway = Math.sin(phi) * amp;
      return {
        turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm', legPose,
        yOff, torsoRot: .032 * sway, hipX: .022 * H * sway,
        armL: [wa.arm[0], wa.arm[1], .075, .035],
        armR: [wa.far[0], wa.far[1], .075, .035],
      };
    }
    const torsoRot = turn * (.052 + .022 * Math.sin(2 * phi)) * amp;
    return {
      turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm', legPose,
      yOff, torsoRot, hipX: turn * .014 * H * Math.sin(2 * phi) * amp,
      armNear: wa.arm, armFar: wa.far,
    };
  }

  if (action === 'run') {
    const phi = t * (opts.speed ?? 10.6);
    const sF = Math.sin(phi), sB = Math.sin(phi + Math.PI);
    const legPose = {
      face: [.64 * sF + .08, (.22 + .88 * Math.max(0, Math.cos(phi - .2))) + .12],
      back: [.64 * sB + .08, (.22 + .88 * Math.max(0, Math.cos(phi + Math.PI - .2))) + .12],
    };
    const armSwing = d => {
      const b = d * sF;
      const up = .58 * b;
      return [up, up - .38 + .25 * Math.max(0, b)];
    };
    const yOff = -Math.abs(Math.sin(phi)) * .088 * H;
    if (straight) {
      if (back) {
        // Góc sau lưng khi chạy: tay vung ra sau gập khuỷu gọn hướng về camera (khuỷu nổi rõ, cẳng tay thu ngắn về hông);
        // tay vung ra trước khép nhẹ vào phía trước ngực nên bị thân che tự nhiên, không lộ nắm tay đè lên lưng.
        const backRunArm = d => {
          const b = d * sF;
          const up = .78 * b;
          const fore = b >= 0 ? mix(-.28, .42, b) : mix(-.28, -.16, -b);
          const sideU = .10 - .08 * b;
          const sideF = b >= 0 ? mix(-.04, -.36, b) : mix(-.02, -.06, -b);
          return [up, fore, sideU, sideF];
        };
        return {
          turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'grit', legPose, yOff,
          torsoRot: .048 * sF, hipX: .032 * H * sF,
          armL: backRunArm(1),
          armR: backRunArm(-1),
        };
      }
      const aL = armSwing(1), aR = armSwing(-1);
      return {
        turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'grit', legPose, yOff,
        torsoRot: .048 * sF, hipX: .032 * H * sF,
        armL: [aL[0], aL[1], .14, .06],
        armR: [aR[0], aR[1], .14, .06],
      };
    }
    const torsoRot = turn * (.148 + .034 * Math.sin(2 * phi));
    return {
      turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'grit', legPose, yOff,
      torsoRot, hipX: turn * .022 * H,
      armNear: armSwing(1), armFar: armSwing(-1),
    };
  }

  if (action === 'jump') {
    const period = opts.period ?? 1.35;
    const p = ((t % period) + period) % period / period;
    const jumpH = (opts.jumpH ?? .68) * H;
    let legPose = STAND, yOff = 0, torsoRot = 0, aNear = [.07, -1.38], aFar = [-.04, -1.46], nearMode = false;
    if (p < .22) {
      // Nhún lấy đà: thân gập nhẹ về trước theo gối
      const u = ease(p / .22);
      legPose = blendPose(STAND, { face: [.48, .92], back: [.44, .88] }, u);
      torsoRot = turn * .115 * u;
      aNear = mixA([.07, -1.38], [-.36, -1.15], u);
      aFar = mixA([-.04, -1.46], [-.32, -1.20], u);
    } else if (p < .72) {
      // Bật lên không trung: thân duỗi thẳng/hơi ngả mở ngực ở đỉnh
      const u = (p - .22) / .50;
      yOff = -Math.sin(u * Math.PI) * jumpH;
      const apex = Math.sin(u * Math.PI);
      legPose = blendPose({ face: [.18, .35], back: [-.08, .22] }, { face: [.58, 1.15], back: [-.16, .78] }, apex);
      torsoRot = turn * mix(.06, -.045, apex);
      aNear = [mix(-.2, .45, apex), mix(-.4, 1.18, apex)];
      aFar = [mix(-.2, .38, apex), mix(-.5, 1.05, apex)];
      nearMode = apex > .35 ? 'open' : false;
    } else {
      // Tiếp đất co gối rồi hồi phục: thân nhún hấp thụ lực
      const u = (p - .72) / .28;
      const land = Math.sin(u * Math.PI);
      legPose = blendPose(STAND, { face: [.42, .82], back: [.38, .78] }, land * .75);
      torsoRot = turn * .105 * land;
      aNear = mixA([.07, -1.38], [.22, -.85], land);
      aFar = mixA([-.04, -1.46], [.15, -.95], land);
    }
    if (straight) {
      const air = clamp01(-yOff / Math.max(1, jumpH));
      const sU = mix(.12, .36, air), sF = mix(.06, .24, air);
      return {
        turn, headTurn, look, back, f, blink, expr: yOff < -.15 * H ? 'happy' : (opts.expr ?? 'calm'),
        legPose, yOff, torsoRot, nearMode, farHandMode: nearMode,
        armL: [aNear[0], aNear[1], sU, sF],
        armR: [aNear[0], aNear[1], sU, sF],
      };
    }
    return {
      turn, headTurn, look, back, f, blink, expr: yOff < -.15 * H ? 'happy' : (opts.expr ?? 'calm'),
      legPose, yOff, torsoRot, armNear: aNear, armFar: aFar, nearMode, farHandMode: nearMode,
    };
  }

  if (action === 'lie') {
    const breath = .02 * Math.sin(t * 1.8);
    // Chỉ khi góc quay từ trên xuống (opts.topDown === true) mới nằm góc chính diện (turn: 0).
    if (opts.topDown) {
      return {
        turn: 0, headTurn: 0, look: 0, back: false, f: 1, blink, expr: opts.expr ?? 'calm',
        legPose: { face: [.06 + breath, .10], back: [.04 + breath, .08] },
        bodyRot: opts.bodyRot ?? 0,
        yOff: opts.yOff ?? 0,
        armL: [.06 + breath, -1.48, .16, .10],
        armR: [.06 + breath, -1.48, .16, .10],
        nearMode: 'open',
      };
    }
    // Mặc định nằm xuống mặt đáy/sàn: luôn dùng góc nhìn ngang cơ thể (turn = ±1, back = false).
    const lieDir = straight ? (back ? -1 : 1) : Math.sign(turn);
    const bodyRot = opts.bodyRot ?? (-Math.PI * .48 * lieDir);
    const yOff = opts.yOff ?? (-.25 * H);
    const legPose = { face: [.32 + breath, .48 + breath], back: [.06, .12] };
    return {
      turn: lieDir,
      headTurn: lieDir,
      look: .25, back: false, f: lieDir, blink, expr: opts.expr ?? 'calm',
      legPose, bodyRot, yOff,
      armNear: [.32, .82],
      armFar: [.12, -1.18],
      nearMode: 'open',
    };
  }

  if (action === 'sit') {
    const sit = opts.S
      ? sitPose(opts.S, { seatHeight: opts.seatHeight, seatY: opts.seatY, groundY: opts.groundY })
      : { legPose: { face: [1.46, 1.46], back: [1.40, 1.48] }, seatY: opts.seatY };
    const breath = .012 * Math.sin(t * 1.7);
    const legPose = {
      face: [sit.legPose.face[0] + breath, sit.legPose.face[1] + breath],
      back: sit.legPose.back,
    };
    if (straight) {
      return {
        turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm',
        legPose, ...(sit.seatY !== undefined ? { seatY: sit.seatY } : {}),
        armL: [.22, -.62, .14, -.04],
        armR: [.22, -.62, .14, -.04],
      };
    }
    return {
      turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm',
      legPose, ...(sit.seatY !== undefined ? { seatY: sit.seatY } : {}),
      armNear: [.24, -.58],
      armFar: [.18, -.68],
    };
  }

  if (action === 'kick') {
    const period = opts.period ?? 1.25;
    const p = ((t % period) + period) % period / period;
    const kickDir = straight ? (back ? -1 : 1) : Math.sign(turn);
    let legPose = STAND, aNear = [.07, -1.38], aFar = [-.04, -1.46];
    let torsoRot = 0, hipX = 0, yOff = 0, kickTurn = 0, expr = opts.expr ?? 'calm', nearMode = false;
    const CHAMBER = { face: [1.16, 1.54], back: [.14, .28] };
    const SNAP    = { face: [1.56, .06],  back: [.05, .14] };
    const RECOIL  = { face: [1.04, 1.44], back: [.12, .24] };
    const GUARD_N = [.32, -.05], GUARD_F = [.24, -.28];
    const SNAP_N  = [-.44, -.16], SNAP_F  = [.48, .22];
    if (p < .22) {
      // Pha 1: Co gối cao lấy đà, chân trụ hơi chùng, tay thu thế thủ
      const u = ease(p / .22);
      legPose = blendPose(STAND, CHAMBER, u);
      torsoRot = -kickDir * .075 * u;
      hipX = -kickDir * .020 * H * u;
      yOff = .024 * H * u;
      kickTurn = u * .16;
      aNear = mixA([.07, -1.38], GUARD_N, u);
      aFar = mixA([-.04, -1.46], GUARD_F, u);
    } else if (p < .44) {
      // Pha 2: Bật mũi chân đá thẳng gọn — thân trên ngả đối trọng rõ rệt, tay vung cân bằng
      const u = ease((p - .22) / .22);
      legPose = blendPose(CHAMBER, SNAP, u);
      torsoRot = -kickDir * mix(.075, .21, u);
      hipX = -kickDir * mix(.020, .042, u) * H;
      yOff = mix(.024, -.018, u) * H;
      kickTurn = mix(.16, .24, u);
      aNear = mixA(GUARD_N, SNAP_N, u);
      aFar = mixA(GUARD_F, SNAP_F, u);
      expr = 'grit';
      nearMode = 'open';
    } else if (p < .66) {
      // Pha 3: Thu gối hồi chiêu (recoil chamber) mềm mại thay vì thả thẳng chân cứng
      const u = ease((p - .44) / .22);
      legPose = blendPose(SNAP, RECOIL, u);
      torsoRot = -kickDir * mix(.21, .085, u);
      hipX = -kickDir * mix(.042, .022, u) * H;
      yOff = mix(-.018, .016, u) * H;
      kickTurn = mix(.24, .14, u);
      aNear = mixA(SNAP_N, GUARD_N, u);
      aFar = mixA(SNAP_F, GUARD_F, u);
      expr = u < .4 ? 'grit' : (opts.expr ?? 'calm');
    } else {
      // Pha 4: Đặt chân xuống sàn về tư thế đứng vững
      const u = ease((p - .66) / .34);
      legPose = blendPose(RECOIL, STAND, u);
      torsoRot = -kickDir * .085 * (1 - u);
      hipX = -kickDir * .022 * H * (1 - u);
      yOff = .016 * H * (1 - u);
      kickTurn = .14 * (1 - u);
      aNear = mixA(GUARD_N, [.07, -1.38], u);
      aFar = mixA(GUARD_F, [-.04, -1.46], u);
    }
    if (straight) {
      // Chính diện/sau lưng: xoay hông nhẹ theo pha đá, 2 tay giữ thăng bằng đối xứng tự nhiên
      const effTurn = kickDir * kickTurn;
      return {
        turn: effTurn, headTurn: effTurn * .6, look, back, f: kickDir,
        blink, expr, legPose, torsoRot: torsoRot * .72, hipX, yOff,
        armL: [aNear[0], aNear[1], .18, .12],
        armR: [aFar[0], aFar[1], .22, .14],
        nearMode,
      };
    }
    return {
      turn, headTurn, look, back, f,
      blink, expr, legPose, torsoRot, hipX, yOff,
      armNear: aNear, armFar: aFar, nearMode,
    };
  }

  if (action === 'wave') {
    const legPose = breathe(t, .75);
    const wv = Math.sin(t * 7.2);
    const wv2 = Math.sin(t * 7.2 - .4);
    if (straight) {
      // armR ở vai phải (sd=+1): sideU/sideF dương để mở tay RA NGOÀI vẫy tự nhiên ở cả góc trước và góc sau.
      return {
        turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'smile', legPose,
        armL: [.03, -1.56, .04, .02],
        armR: [.12 + .04 * wv2, 1.45, .74, .44 + .28 * wv],
        armRMode: 'open',
        nearMode: false,
      };
    }
    // Góc nghiêng/ngang: mở khuỷu ra phía ngoài & hướng mặt để tay vẫy thoáng, không đè vào mặt hay tóc.
    const outSide = mix(.56, .18, absT);
    return {
      turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'smile', legPose,
      armNear: [.46 + .05 * wv2, 1.36 + .24 * wv, outSide, outSide * .7 + .20 * wv],
      armFar: [-.04, -1.46],
      nearMode: 'open',
    };
  }

  return { turn, headTurn, look, back, f, blink, expr: opts.expr ?? 'calm', legPose: STAND };
}

// ───────── BỐI CẢNH 2D NHƯ 3D (u3.mp4): DOF blur, kính phản chiếu, bóng tiếp xúc theo hướng sáng ─────────
// ───────── QUY TẮC CHỌN GÓC QUAY 8 HƯỚNG (DIR8) THEO DI CHUYỂN & HOẠT ĐỘNG ─────────
const ACTION_DIR_RULES = {
  idle: { primary: ['frontRight', 'frontLeft'], secondary: ['front', 'backRight', 'backLeft', 'back'], avoid: [] },
  walk: { primary: ['right', 'left', 'frontRight', 'frontLeft', 'backRight', 'backLeft'], secondary: ['front', 'back'], avoid: [] },
  run:  { primary: ['right', 'left', 'frontRight', 'frontLeft'], secondary: ['backRight', 'backLeft', 'back', 'front'], avoid: [] },
  kick: { primary: ['right', 'left'], secondary: ['frontRight', 'frontLeft'], avoid: ['front', 'back'] },
  jump: { primary: ['right', 'left', 'frontRight', 'frontLeft'], secondary: ['backRight', 'backLeft', 'back'], avoid: [] },
  sit:  { primary: ['frontRight', 'frontLeft', 'right', 'left'], secondary: ['back', 'backRight', 'backLeft'], avoid: [] },
  wave: { primary: ['front', 'frontRight', 'frontLeft'], secondary: ['backRight', 'backLeft', 'back'], avoid: [] },
  lie:  { primary: ['right', 'left'], secondary: [], avoid: ['front', 'back', 'frontRight', 'frontLeft', 'backRight', 'backLeft'], topDownOnly: ['front'] },
};
function pickDir8(dx = 0, dz = 0, { action = 'idle', fallback = 'frontRight', topDown = false } = {}) {
  if (action === 'lie') return topDown ? 'front' : (dx < 0 ? 'left' : 'right');
  const ax = Math.abs(dx), az = Math.abs(dz);
  if (ax < 1e-4 && az < 1e-4) {
    const rule = ACTION_DIR_RULES[action];
    return rule ? rule.primary[0] : fallback;
  }
  if (ax >= 2 * az) return dx >= 0 ? 'right' : 'left';
  if (dz < 0) return ax < .35 * az ? 'front' : (dx >= 0 ? 'frontRight' : 'frontLeft');
  return ax < .35 * az ? 'back' : (dx >= 0 ? 'backRight' : 'backLeft');
}
export { walkPose, walkArms, blendPose, breathe, turnValue, turnState, turnCycle, blinkWave, crowdAct, CROWD_CAM, worldToScreen, crowdLayout, BODY_POSES, DIR8, TURNAROUND_8, TURNAROUND_POSES, ACTIONS_8, ACTION_DIR_RULES, pickDir8, anim8, poseByAngle };
