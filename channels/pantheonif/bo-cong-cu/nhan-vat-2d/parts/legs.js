import { ell, rr, shadeHex, mixHex, clamp01, mix } from '../core/canvas.js';
// KHUÔN CHÂN đo điểm ảnh khung gốc 186 s [người áo vàng, đầu 225 px]: [t [0 đáy quần → 1 cổ chân], mép trái, mép phải] theo đơn vị H; nhân vật mẫu quay TRÁI
const LEG_FACE = [[0.0, -0.2289, -0.0156], [0.1, -0.2378, -0.0156], [0.2, -0.2511, -0.0333], [0.3, -0.26, -0.0556], [0.4, -0.2689, -0.0733], [0.5, -0.2689, -0.0867], [0.6, -0.26, -0.0822], [0.7, -0.2422, -0.0733], [0.8, -0.2244, -0.06], [0.9, -0.2067, -0.0511], [1.0, -0.1933, -0.0422]];   // chân phía mặt hướng tới: cong ra ở gối
const LEG_BACK = [[0.0, 0.0156, 0.2289], [0.1, 0.0156, 0.2378], [0.2, 0.0156, 0.2289], [0.3, 0.0156, 0.2156], [0.4, 0.0067, 0.2022], [0.5, 0.0067, 0.1933], [0.6, 0.0156, 0.1889], [0.7, 0.0156, 0.1889], [0.8, 0.0244, 0.1889], [0.9, 0.0333, 0.1933], [1.0, 0.0422, 0.1933]];   // chân kia: gần thẳng, thuôn mép ngoài
// KHUÔN CHÂN NGƯỜI DÙNG VẼ (28/11, vẽ tay lên stills/v39_0.jpg → lưu stills/nguoi-dung-ve-chan-tanner.jpg; Tanner đầu 158 px, quay TRÁI):
// đùi thon về gối, gối gập nhẹ (chân phía mặt gãy ra trước ở gối), ống chân thẳng; 2 đùi sát nhau ở trên, khe mở dần xuống cổ chân; giày bầu dục nhìn trước
// 28/11 người dùng: "đều lại, ít cong lại 1 xíu" → 2 chân cùng bề rộng (đùi .31H, gối .2H, cổ chân .175H), độ gập gối còn 1/2
const KNEE_BEND = .5;
const mkKnee = (top, knee, bot, kt) => { const mid = (top + bot) / 2, kc = mid + (knee - mid) * KNEE_BEND; return [[0, top - .155, top + .155], [kt, kc - .1, kc + .1], [1, bot - .0875, bot + .0875]]; };
const KNEE_FACE = mkKnee(-.165, -.30, -.234, .5);   // tâm ống: đùi / gối / cổ chân (theo nét người dùng vẽ)
const KNEE_BACK = mkKnee(.165, .083, .158, .55);
const KNEE_SHOE = { face: -.234, back: .158, rx: .16, ry: .06 };
// ───────── CHÂN CÓ KHỚP (28/11): hông → gối → cổ chân; đùi xoay quanh hông, ống chân gập quanh gối; gối có khớp tròn để nối liền.
// P.legPose = { face: [đùi, gối], back: [đùi, gối] } (radian; đùi > 0 = đưa về phía mặt, gối > 0 = ống chân gập ra sau). Mặc định: đứng, gối gập nhẹ.
// Bàn chân thấp nhất luôn chạm đất: cả người hạ/nâng theo chân (nhấp nhô tự nhiên khi đi, không trượt).
const STAND = { face: [.07, .14], back: [-.03, .06] };
const resolveTurn = P => {
  const hasTurn = P.turn !== undefined;
  const turn = hasTurn ? Math.max(-1, Math.min(1, P.turn)) : ((P.f ?? 1) >= 0 ? 1 : -1);
  const f = turn === 0 ? ((P.f ?? 1) >= 0 ? 1 : -1) : Math.sign(turn);
  const backAmt = typeof P.back === 'number'
    ? clamp01(P.back)
    : ((P.back || P.facing === 'back' || P.view === 'back') ? 1 : 0);
  const back = backAmt >= .5;
  return { hasTurn, turn, absT: Math.abs(turn), f, back, backAmt };
};
function legGeom(S, P) {
  const { hasTurn, turn, absT, f, back } = resolveTurn(P);
  const H = S.H * (S.sizeScale ?? 1), legL = (S.legL ?? 1.42) * H, y = P.y, hip = y - legL - .08 * H, legTop = hip - .05 * H, legBot = y - .1 * H, L = (legBot - legTop) * .5;
  const pose = P.legPose || STAND, out = {}, baseGap = S.hipGap ?? .165, hipGap = hasTurn ? mix(baseGap + .013, baseGap * .35, Math.min(1, absT * absT + .25 * absT)) : baseGap * .35;
  const hw = S.thighW ?? .155;
  for (const sd of [-1, 1]) { const key = sd === f ? 'face' : 'back', [th, kn] = pose[key], hx = P.x + sd * hipGap * H;
    const k = [hx + Math.sin(th) * L * turn, legTop + Math.cos(th) * L], a2 = th - kn, an = [k[0] + Math.sin(a2) * L * turn, k[1] + Math.cos(a2) * L]; out[sd] = { hip: [hx, legTop], knee: k, ankle: an, sd }; }
  // Khi ngồi (seatY), neo đáy hông vào mặt ghế thay vì kéo cả người xuống theo cổ chân.
  const shift = P.seatY !== undefined
    ? (P.seatY - hw * H - legTop)
    : (legBot - Math.max(out[-1].ankle[1], out[1].ankle[1]));
  return { out, shift, legBot, legTop, hip, hw, L, back };
}
// Giải góc đùi & cẳng chân khi ngồi để mông chạm mặt ghế (seatY) và giày chạm sàn (groundY), không xuyên sàn hay lơ lửng.
function sitPose(S, {
  seatHeight, seatY, groundY, thighSlope = .075, kneeSpread = .05, shinBack = .03, footFwd = 0
} = {}) {
  const H = S.H * (S.sizeScale ?? 1), legL = (S.legL ?? 1.42) * H, hw = S.thighW ?? .155;
  const L = (legL + .03 * H) * .5;
  const sH = seatHeight ?? (seatY !== undefined && groundY !== undefined ? groundY - seatY : L);
  const gY = groundY ?? (seatY !== undefined ? seatY + sH : 0);
  const sY = seatY ?? (gY - sH);
  const legTopY = sY - hw * H;
  const availDrop = Math.max(.25 * L, (gY - .10 * H) - legTopY);
  const idealCos = clamp01(((hw - .10) * H) / L + thighSlope);
  let th = Math.acos(idealCos);
  let shinDrop = availDrop - L * Math.cos(th);
  if (shinDrop < L * .62) {
    const lift = clamp01((L * .62 - shinDrop) / (.45 * L));
    th = Math.min(1.82, th + lift * .32);
    shinDrop = availDrop - L * Math.cos(th);
  }
  const cosA2 = Math.min(1, Math.max(.35, shinDrop / L));
  const a2 = shinDrop <= L + 1e-4 ? -Math.acos(cosA2) - footFwd : (.03 - footFwd);
  const kn = th - a2;
  const thBack = th - kneeSpread;
  const knBack = Math.max(.2, kn + shinBack);
  const kneeCenterY = legTopY + L * Math.cos(th);
  const kneeTopY = kneeCenterY - .10 * H;
  const thighTopY = Math.min(sY - hw * 2 * H, kneeTopY);
  const kneeReach = L * Math.sin(th) + .10 * H;
  const shoeBottomY = kneeCenterY + L * Math.cos(th - kn) + .10 * H;
  const extraSkirtClear = S.deco && (S.hipGap ?? .165) <= .13 ? .05 * H : .04 * H;
  return {
    legPose: { face: [th, kn], back: [thBack, knBack] },
    seatY: sY, groundY: gY, seatHeight: sH, L,
    kneeTopY, thighTopY, kneeReach, shoeBottomY,
    minTableUnderY: thighTopY - extraSkirtClear,
  };
}
function drawLeg(c, S, P, L, dark) {
  const { hasTurn, turn, absT, f, back } = resolveTurn(P);
  const darkAmt = typeof dark === 'number' ? clamp01(dark) : (dark ? 1 : 0);
  const H = S.H * (S.sizeScale ?? 1), col = darkAmt > 0 ? mixHex(S.pants, S.pantsDark, darkAmt) : S.pants;
  const outline = new Path2D();
  const normal = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    return [dy / length, -dx / length];
  };
  const edge = ([x, y], [nx, ny], width) => [x + nx * width * H, y + ny * width * H];
  const thigh = normal(L.hip, L.knee), shin = normal(L.knee, L.ankle);
  const segment = (a, b, n, w1, w2) => {
    outline.moveTo(...edge(a, n, -w1));
    outline.lineTo(...edge(b, n, -w2));
    outline.lineTo(...edge(b, n, w2));
    outline.lineTo(...edge(a, n, w1));
    outline.closePath();
  };
  const hw = S.thighW ?? .155;
  segment(L.hip, L.knee, thigh, hw, .098);
  segment(L.knee, L.ankle, shin, .098, .072);
  // Cùng chiều với hai đoạn chân để vùng nối hông, gối và cổ chân đặc liền & thuôn cổ chân thanh thoát
  outline.moveTo(L.hip[0] + hw * H, L.hip[1]);
  outline.arc(...L.hip, hw * H, 0, -Math.PI * 2, true);
  outline.closePath();
  outline.moveTo(L.knee[0] + .098 * H, L.knee[1]);
  outline.arc(...L.knee, .098 * H, 0, -Math.PI * 2, true);
  outline.closePath();
  outline.moveTo(L.ankle[0] - .072 * H, L.ankle[1]);
  outline.arc(...L.ankle, .072 * H, Math.PI, 0, true);
  outline.closePath();

  const nearPal = S.legShade?.near, farPal = S.legShade?.far;
  const autoPal = [
    shadeHex(col, mix(.14, -.04, darkAmt)),
    shadeHex(S.pantsLight ? mixHex(S.pantsLight, col, darkAmt * .55) : shadeHex(col, .24), -darkAmt * .14),
    shadeHex(col, -.24),
  ];
  const palette = nearPal && farPal
    ? (darkAmt <= 0 ? nearPal : darkAmt >= 1 ? farPal : nearPal.map((v, i) => mixHex(v, farPal[i], darkAmt)))
    : (darkAmt >= .5 ? farPal : nearPal) ?? autoPal;
  if (S.legShade?.followKnee) {
    c.fillStyle = palette[2]; c.fill(outline);
    c.save(); c.clip(outline);
    const kneeNormal = [(thigh[0] + shin[0]) / 2, (thigh[1] + shin[1]) / 2];
    c.beginPath();
    c.moveTo(...edge(L.hip, thigh, -.04));
    c.lineTo(...edge(L.knee, kneeNormal, -.035));
    c.lineTo(...edge(L.ankle, shin, -.025));
    c.strokeStyle = palette[1];
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = .072 * H;
    c.filter = `blur(${.016 * H}px)`;
    c.stroke(); c.restore();
  } else {
    const light = c.createLinearGradient(...edge(L.knee, shin, -.12), ...edge(L.knee, shin, .12));
    light.addColorStop(0, palette[0]);
    light.addColorStop(.34, palette[1]);
    light.addColorStop(1, palette[2]);
    c.fillStyle = light;
    c.fill(outline);
    // Vệt sáng mảnh gãy nhẹ theo gối trên chân gần tạo độ sắc khối 3D (ẩn khi nhìn thẳng từ phía sau)
    if (darkAmt < .65 && !nearPal && !(back && absT < .42)) {
      c.save(); c.clip(outline);
      const kneeNormal = [(thigh[0] + shin[0]) / 2, (thigh[1] + shin[1]) / 2];
      c.strokeStyle = `rgba(255,250,238,${(.22 * (1 - darkAmt)).toFixed(2)})`;
      c.lineWidth = Math.max(1, .022 * H); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(...edge(L.hip, thigh, -.085));
      c.lineTo(...edge(L.knee, kneeNormal, -.068));
      c.lineTo(...edge(L.ankle, shin, -.058));
      c.stroke(); c.restore();
    }
  }
  const sd = L.sd ?? (L.hip[0] < P.x ? -1 : 1);
  const ex = L.ankle[0] + (hasTurn ? (turn * .05 + sd * .025 * (1 - absT)) : f * .05) * H, ey = L.ankle[1] + .055 * H;
  const groundY = P.y - (P._shift || 0);
  c.fillStyle = 'rgba(0,0,0,.18)';
  ell(c, ex, groundY + .01 * H, .17 * H * Math.max(.4, 1 - (groundY - .1 * H - L.ankle[1]) / (.4 * H)), .03 * H);
  c.fill();
  const shoeMode = P.shoeStyle ?? S.shoeStyle ?? 'dome';
  if (shoeMode === 'oval') {
    c.fillStyle = S.shoe; ell(c, ex, ey, mix(.145, .16, hasTurn ? absT : 1) * H, mix(.068, .06, hasTurn ? absT : 1) * H); c.fill();
  } else {
    const sx = L.ankle[0], sy = L.ankle[1] + .10 * H;
    const tDir = hasTurn ? turn : f, absTurn = Math.abs(tDir);
    const heelBlend = back ? clamp01(1 - absTurn / .55) : 0;
    const centerOff = (tDir * .055 * (1 - heelBlend) + sd * .02 * Math.max(1 - absTurn, heelBlend)) * H;
    const halfW = mix(.135, .185, absTurn * (1 - heelBlend * .75)) * H;
    const leftX = sx + centerOff - halfW, rightX = sx + centerOff + halfW;
    const peakX = sx + (tDir * .03 * (1 - heelBlend) + sd * .012 * Math.max(1 - absTurn, heelBlend)) * H;
    const sh = (S.shoeH ?? .20) * H * (1 - heelBlend * .12), soleH = sh * mix(.35, .44, heelBlend);
    const leftDrop = ((tDir < 0 ? -tDir : 0) * .014 - (tDir > 0 ? tDir : 0) * .010) * (1 - heelBlend) * H;
    const rightDrop = ((tDir > 0 ? tDir : 0) * .014 - (tDir < 0 ? -tDir : 0) * .010) * (1 - heelBlend) * H;
    const leftY = sy + leftDrop, rightY = sy + rightDrop, baseY = (leftY + rightY) * .5;
    const toeCtrl = mix(.52, .62, absTurn * (1 - heelBlend)), heelCtrl = mix(.52, .38, absTurn * (1 - heelBlend));
    const leftCtrl = tDir < 0 ? toeCtrl : tDir > 0 ? heelCtrl : .52;
    const rightCtrl = tDir > 0 ? toeCtrl : tDir < 0 ? heelCtrl : .52;
    const cR = .038 * H;
    const dome = new Path2D();
    dome.moveTo(leftX + cR, leftY);
    dome.lineTo(rightX - cR, rightY);
    dome.quadraticCurveTo(rightX + .004 * H, rightY - cR * .18, rightX, rightY - sh * .36);
    dome.bezierCurveTo(rightX - .004 * H, baseY - sh * .78, peakX + halfW * rightCtrl, baseY - sh, peakX, baseY - sh);
    dome.bezierCurveTo(peakX - halfW * leftCtrl, baseY - sh, leftX + .004 * H, baseY - sh * .78, leftX, leftY - sh * .36);
    dome.quadraticCurveTo(leftX - .004 * H, leftY - cR * .18, leftX + cR, leftY);
    dome.closePath();

    const domeGrad = c.createLinearGradient(peakX - halfW * .25, baseY - sh, peakX + halfW * .2, baseY + .01 * H);
    domeGrad.addColorStop(0, shadeHex(S.shoe, .24 - .12 * darkAmt));
    domeGrad.addColorStop(.52, shadeHex(S.shoe, -.04 - .10 * darkAmt));
    domeGrad.addColorStop(1, shadeHex(S.shoe, -.18 - .10 * darkAmt));
    c.fillStyle = domeGrad;
    c.fill(dome);

    c.save();
    c.clip(dome);
    // Viền sáng sắc nét chạy dọc vòm mũi giày tạo khối 3D rõ ràng
    if (darkAmt < .75) {
      c.strokeStyle = `rgba(255,250,238,${(.36 * (1 - darkAmt * .7)).toFixed(2)})`;
      c.lineWidth = Math.max(1, .016 * H); c.lineCap = 'round';
      c.beginPath();
      c.moveTo(leftX + cR * .9, baseY - sh * .34);
      c.bezierCurveTo(leftX + .02 * H, baseY - sh * .76, peakX - halfW * leftCtrl, baseY - sh * .95, peakX, baseY - sh * .95);
      c.bezierCurveTo(peakX + halfW * rightCtrl * .7, baseY - sh * .95, rightX - .03 * H, baseY - sh * .72, rightX - cR, baseY - sh * .42);
      c.stroke();
    }
    // Đế giày dày vát nhẹ theo góc 3/4, để lộ mép gót sáng phía sau như mẫu 3D.
    const soleInsetL = tDir > 0 ? .045 * absTurn * H : 0;
    const soleInsetR = tDir < 0 ? .045 * absTurn * H : 0;
    const sL = leftX - .015 * H + soleInsetL, sR = rightX + .015 * H - soleInsetR;
    const soleCol = S.soleCol ?? shadeHex(S.shoe, -.21);
    const soleGrad = c.createLinearGradient(sL, baseY - soleH, sR, baseY);
    soleGrad.addColorStop(0, shadeHex(soleCol, .04 - .10 * darkAmt));
    soleGrad.addColorStop(1, shadeHex(soleCol, -.07 - .10 * darkAmt));
    const sole = new Path2D();
    sole.moveTo(sL, leftY + .02 * H);
    sole.lineTo(sR, rightY + .02 * H);
    sole.lineTo(sR, rightY - soleH + .012 * H);
    sole.quadraticCurveTo(sR, rightY - soleH, sR - .022 * H, rightY - soleH);
    sole.lineTo(sL + .022 * H, leftY - soleH);
    sole.quadraticCurveTo(sL, leftY - soleH, sL, leftY - soleH + .012 * H);
    sole.closePath();
    c.fillStyle = soleGrad;
    c.fill(sole);
    c.strokeStyle = 'rgba(255,255,255,.38)';
    c.lineWidth = Math.max(1, .009 * H);
    c.beginPath();
    c.moveTo(sL + .015 * H, leftY - soleH + .004 * H);
    c.lineTo(sR - .015 * H, rightY - soleH + .004 * H);
    c.stroke();
    c.restore();
  }
}
export { LEG_FACE, LEG_BACK, KNEE_BEND, mkKnee, KNEE_FACE, KNEE_BACK, KNEE_SHOE, STAND, resolveTurn, legGeom, sitPose, drawLeg };
