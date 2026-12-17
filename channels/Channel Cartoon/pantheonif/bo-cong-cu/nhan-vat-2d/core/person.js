import { W, H, mkC, LIGHT, crescent, castOn, rr, ell, traceTaper, taperFn, shadeHex, mixHex, clamp01, ease, mix } from './canvas.js';
import { FIST_SILH, FIST_LINES, FIST_INDEX, FIST_WRIST_CX, drawAnatomicalHand } from '../parts/hands.js';
import { resolveTurn, legGeom, drawLeg } from '../parts/legs.js';
import { DARK_HEAD, headBall, face, sweat, longHairBack, wavyHairBack, wavyHairFront, longHairFront, afro, bobHair, bunHair, partedHair, puffsHair, beanieHat, cuteBeanie, knitBeanieHat, headPhones, neckPhones, drawBackViewHair, animeHairBack, animeHairFront } from '../parts/head.js';
import { torsoDetails, CLEO_CARDIGAN } from '../parts/outfits.js';
function person(c, S, P) {
  const G = legGeom(S, P);
  c.save();
  if (P.yOff) c.translate(0, P.yOff);
  if (P.bodyRot) {
    c.translate(P.x, P.y);
    c.rotate(P.bodyRot);
    c.translate(-P.x, -P.y);
  }
  c.translate(0, G.shift);
  const r = personBody(c, S, { ...P, _legs: G.out, _shift: G.shift });
  c.restore();
  return { ...r, shift: G.shift, legOut: G.out };
}
// Mọi preset dùng chung quy tắc cỡ, nét và lớp tay; đạo cụ theo tay cầm; chi tiết thân áo theo trang phục.
function personBody(c, S, P) {
  const { hasTurn, turn, absT, f, back } = resolveTurn(P);
  const headBack = P.headBack ?? back;
  const H = S.H * (S.sizeScale ?? 1), x = P.x, y = P.y, legL = (S.legL ?? 1.42) * H, torH = (S.torH ?? 1.12) * H;
  const tw = (S.torsoWidth?.(S) ?? S.tw ?? .68) * H * (S.buff ? 1.34 : 1) * (hasTurn ? mix(1.04, .78, ease(absT)) : .82);   // góc ngang thu hẹp bề rộng thân (~0.78); buff mở rộng vai V-taper!
  const hip = y - legL - .08 * H, top = hip - torH, cx = x;
  const pinkOffShoulder = S.torso === CLEO_CARDIGAN && S.collarRing === false;
  const chestLift = ((S.chestLift ?? 0) + (pinkOffShoulder ? .045 : 0)) * H;
  const neckline = top + .235 * H;
  // Tỷ lệ đầu–cổ–thân cân đối theo cơ thể người (~4.5–4.7 đầu): thu gọn đầu vừa vặn bờ vai và luôn có cổ nối tự nhiên.
  const headScaleAdj = S.headScale ? mix(1, S.headScale, .45) : 1;
  const R = H * .345 * headScaleAdj;
  const lift = (S.headLift ?? .078) * H;
  // Trục cổ–cổ áo thống nhất cho cả 8 góc quay: đầu, cổ và vòng cổ áo luôn đồng tâm, không bị lệch.
  const neckX = cx + (back ? 0 : turn * .018 * H);
  const hx = neckX, hy = top + .045 * H - R - lift;
  const hairDir = hasTurn && absT < .01 ? 1 : f;
  const drawBackHair = () => {
    if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, true);
    if (S.hair === 'bob') bobHair(c, hx, hy, R, S.hairCol, hairDir, S.clipCol, true);
    if (S.hair === 'beanie' && S.hairUnder) beanieHat(c, hx, hy, R, S.hairCol, S.hairUnder, hairDir, true);
    if (S.hair === 'puffs') puffsHair(c, hx, hy, R, S.hairCol, true);
    if (S.hair === 'long') {
      const draw = S.wavyHair ? wavyHairBack : longHairBack;
      draw(c, hx, hy, R, S.hairCol, hairDir);
    }
    if (S.hair === 'anime' && !headBack) {
      const ht = P.headTurn !== undefined ? Math.max(-1, Math.min(1, P.headTurn)) : turn;
      animeHairBack(c, hx, hy, R, S.hairCol, hairDir, ht, S.hairTipCol);
    }
  };
  // Chuyển động thân trên linh hoạt theo hông (nghiêng/lắc theo bước chân, ngả đối trọng khi đá) mà 2 chân vẫn bám sàn.
  const torsoRot = P.torsoRot || 0, hipX = P.hipX || 0;
  const hasTorsoXform = Math.abs(torsoRot) > 1e-4 || Math.abs(hipX) > 1e-4;
  const pushTorso = () => {
    if (!hasTorsoXform) return;
    c.save();
    c.translate(cx + hipX, hip);
    if (torsoRot) c.rotate(torsoRot);
    c.translate(-cx, -hip);
  };
  const popTorso = () => { if (hasTorsoXform) c.restore(); };
  const farHolding = !P.farHidden && P.farProp;
  if (!back) { pushTorso(); drawBackHair(); popTorso(); }
  // ── thân ──
  const traceTorso = k => {
    const upper = top + .25 * H, curve = S.chestFit ?? 0, bot = hip + (S.coatLen ?? .02) * H;
    const midY = S.coatLen ? mix(top + .61 * H, bot, .42) : hip - .22 * H;
    k.beginPath(); k.moveTo(cx - tw / 2, bot);
    if (curve) {
      // Nét phác của người dùng: từ vai cong ra, tròn ở ngực rồi thu dần về eo.
      const frontOutline = [
        [[.2, -.01], [.35, -.01], [.45, .10], [.51, .20]],
        [[.51, .20], [.54, .25], [.59, .27], [.59, .32]],
        [[.59, .32], [.59, .43], [.46, .49], [.46, .61]],
      ];
      // Khi nhìn ngang/nghiêng, chỉ giữ phần nhô ngực ở phía trước (hướng mặt); lưng thuôn thẳng xuống eo.
      const backOutline = [
        [[.2, -.01], [.35, -.01], [.45, .10], [.49, .20]],
        [[.49, .20], [.49, .25], [.48, .29], [.475, .34]],
        [[.475, .34], [.47, .43], [.46, .49], [.46, .61]],
      ];
      const backSide = hasTurn ? -Math.sign(turn) : -f;
      const backFlat = back ? 1 : (hasTurn ? ease(absT / .65) : 1);
      const outlineFor = side => (back || side === backSide) && backFlat > 0
        ? frontOutline.map((seg, i) => seg.map((pt, j) => [
            mix(pt[0], backOutline[i][j][0], backFlat),
            mix(pt[1], backOutline[i][j][1], backFlat),
          ]))
        : frontOutline;
      const leftOutline = outlineFor(-1), rightOutline = outlineFor(1);
      const point = (side, [width, height]) => [cx + side * width * tw, top + height * H];
      k.quadraticCurveTo(cx - .46 * tw, midY, ...point(-1, leftOutline[2][3]));
      for (const [start, first, second] of [...leftOutline].reverse()) {
        k.bezierCurveTo(...point(-1, second), ...point(-1, first), ...point(-1, start));
      }
      k.lineTo(...point(1, rightOutline[0][0]));
      for (const [, first, second, end] of rightOutline) {
        k.bezierCurveTo(...point(1, first), ...point(1, second), ...point(1, end));
      }
      k.quadraticCurveTo(cx + .46 * tw, midY, cx + tw / 2, bot);
    } else {
      // Vai xuôi tự nhiên ~13° + eo thuôn nhẹ (bỏ dáng vai hộp 90° cứng)
      const waistY = mix(upper, bot, .56);
      k.quadraticCurveTo(cx - tw * .47, waistY, cx - tw * .49, upper);
      k.quadraticCurveTo(cx - tw * .49, top + .05 * H, cx - tw * .22, top - .025 * H);
      k.lineTo(cx + tw * .22, top - .025 * H);
      k.quadraticCurveTo(cx + tw * .49, top + .05 * H, cx + tw * .49, upper);
      k.quadraticCurveTo(cx + tw * .47, waistY, cx + tw / 2, bot);
    }
    k.closePath();
  };
  const torso = k => { traceTorso(k); k.fill(); };
  const handSize = S.handStyle?.size ?? (S.shortSleeve ? .185 : .22);
  const wristInset = .035 * H;
  const sw = (S.sleeveW ?? .2) * H * (S.buff ? 1.42 : 1);
  const swS = sw * (S.sleeveTop ?? 1.24), swE = sw * (S.sleeveElbow ?? .95), swH = sw * (S.sleeveWrist ?? .74);
  // tay xa (sau thân), đồng thời hỗ trợ armL / armR và góc xoay liên tục turn (-1..0..1); vai trên rộng và thuôn dần về cổ tay
  // Góc 3/4 nhìn từ sau (Sau-Phải / Sau-Trái): vai phía mặt hướng tới (+f) xoay gần camera hơn, vai phía đối diện (-f) xa camera hơn.
  const back34 = back && hasTurn && absT >= .22;
  const farSd = back34 ? -f : f;
  const nearSd = back34 ? f : -f;
  const arm = (sd, A) => {
    const isFar = sd === farSd;
    const sxOff = hasTurn
      ? (back
          ? mix(tw / 2 + .014 * H, isFar ? tw * .40 : tw * .34, ease(absT))
          : mix(tw / 2 + .014 * H, isFar ? tw * .28 : .02 * H, ease(absT)))
      : (isFar ? tw * .28 : .02 * H);
    const sx = cx + sd * sxOff, sy = top + (swS + (S.softArm ? .02 * H : .065 * H)) * .49, L1 = .5 * H, L2 = .46 * H;   // khớp vai đặt khớp đường vai xuôi tự nhiên
    const upper = A[0], forearm = A[1], sideU = A[2], sideF = A[3];
    const rest = clamp01(1 - Math.abs(upper - .03) / .3 - Math.abs(forearm + 1.56) / .4);
    if (!hasTurn) {
      const spread = (S.armSpread ?? 0) * rest * sd * f;
      const u1 = upper + spread, f1 = forearm + spread;
      const e = [sx + Math.sin(u1) * L1 * f, sy + Math.cos(u1) * L1];
      const forward = [Math.cos(f1) * f, -Math.sin(f1)];
      const h = [e[0] + forward[0] * L2, e[1] + forward[1] * L2];
      const gripReach = .95 * handSize * H - wristInset;
      const grip = [h[0] + forward[0] * gripReach, h[1] + forward[1] * gripReach];
      return { s: [sx, sy], e, h, grip, sd };
    }
    const spread = (S.armSpread ?? .04) * rest;
    let ux, uy, fx, fy;
    if (sideU !== undefined) {
      const uSide = sideU + spread * (1 - .3 * absT), fSide = sideF ?? sideU;
      ux = Math.sin(upper) * turn + sd * Math.sin(uSide);
      uy = Math.cos(upper) * Math.cos(uSide);
      fx = Math.cos(forearm) * turn + sd * Math.sin(fSide);
      fy = -Math.sin(forearm) * Math.cos(fSide);
    } else {
      const spreadAng = spread * (1 - .25 * absT), u1 = upper + spreadAng * sd * turn, f1 = forearm + spreadAng * sd * turn;
      const bendOut = clamp01((forearm + .65) / 1.0) * (1 - absT) * .16;
      const frontOut = Math.sin(spreadAng + .025 * (1 - absT)) * (1 - absT) + bendOut;
      ux = Math.sin(u1) * turn + sd * frontOut;
      uy = Math.cos(u1);
      fx = Math.cos(f1) * turn + sd * frontOut * Math.max(0, -Math.sin(f1));
      fy = -Math.sin(f1);
    }
    const fLen = Math.hypot(fx, fy) || 1;
    const e = [sx + ux * L1, sy + uy * L1];
    const forward = [fx / fLen, fy / fLen];
    const h = [e[0] + fx * L2, e[1] + fy * L2];
    const gripReach = .95 * handSize * H - wristInset;
    const grip = [h[0] + forward[0] * gripReach, h[1] + forward[1] * gripReach];
    return { s: [sx, sy], e, h, grip, sd };
  };
  const hasLR = P.armL !== undefined || P.armR !== undefined;
  const poseFar = hasLR
    ? (back34 ? (farSd < 0 ? (P.armL ?? P.armFar) : (P.armR ?? P.armFar)) : (f > 0 ? (P.armR ?? P.armFar) : (P.armL ?? P.armFar)))
    : P.armFar;
  const poseNear = hasLR
    ? (back34 ? (nearSd < 0 ? (P.armL ?? P.armNear) : (P.armR ?? P.armNear)) : (f > 0 ? (P.armL ?? P.armNear) : (P.armR ?? P.armNear)))
    : P.armNear;
  const far = arm(farSd, poseFar), near = arm(nearSd, poseNear);
  const symArmZone = hasTurn && absT < .22 && !P.farBehind;
  const frontArmZone = !back && symArmZone;
  const backArmZone = back && symArmZone;
  const farDarkAmt = hasTurn ? clamp01((absT - .12) / .48) : 1;
  // Khi quay lưng (back): tay đưa ra phía trước ngực/bụng sẽ bị thân che; tay buông cạnh hông hoặc đưa ra sau vẫn hiện.
  const farInChest = back && ((poseFar[0] > .18 && poseFar[1] > -1.0 && absT < .72) || absT >= .22);
  const nearInChest = back && absT < .22 && (poseNear[0] > .18 && poseNear[1] > -1.0);
  const armPath = (k, a, pad = 0) => {
    k.beginPath();
    traceTaper(k, a.s, a.e, swS + pad, swE + pad, false, false);
    traceTaper(k, a.e, a.h, swE + pad, swH + pad, false, true);
    k.fill();
  };
  const drawArm = (a, dark) => { const fn = k => armPath(k, a);
    const darkAmt = typeof dark === 'number' ? clamp01(dark) : (dark ? 1 : 0);
    const armVolume = (color, from, to, wAvg = sw) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1;
      let nx = dy / len, ny = -dx / len;
      if (nx * LIGHT[0] + ny * LIGHT[1] > 0) { nx = -nx; ny = -ny; }
      const span = wAvg * .5;
      const light = c.createLinearGradient(from[0] - nx * span, from[1] - ny * span,
                                           from[0] + nx * span, from[1] + ny * span);
      light.addColorStop(0, shadeHex(color, mix(-.04, -.12, darkAmt)));
      light.addColorStop(.34, shadeHex(color, mix(.30, .09, darkAmt)));
      light.addColorStop(1, shadeHex(color, mix(-.22, -.26, darkAmt)));
      return light;
    };
    const upperFn = taperFn([a.s, a.e], swS, swE);
    const rimPad = Math.max(2.6, .038 * H);
    const rimCol = `rgba(255,248,232,${mix(.82, .46, darkAmt).toFixed(2)})`;
    // Dùng flatEnd ở cổ tay trong traceTaper để không cần clip nửa mặt phẳng — vai không bao giờ bị cắt khi gập tay lên.
    c.save();
    if (S.buff) {
      // Hình thái lực điền 3D: tay áo xắn ngắn lộ CÁNH TAY TRẦN CƠ BẮP CUỒN CUỘN (màu da ấm tách hẳn áo, vai delta + u bicep + cẳng tay săn chắc + đường tách cơ 3D!)
      const skinCol = S.armSkin ?? '#f4c7ad';
      const uDx = a.e[0] - a.s[0], uDy = a.e[1] - a.s[1], uL = Math.hypot(uDx, uDy) || 1;
      const ux = uDx / uL, uy = uDy / uL;
      const nx = -uy * (a.sd || 1), ny = ux * (a.sd || 1); // pháp tuyến hướng ra phía trước bắp tay
      const angU = Math.atan2(uDy, uDx), angF = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]);
      const cut = [mix(a.s[0], a.e[0], .22), mix(a.s[1], a.e[1], .22)];
      const bic = [mix(a.s[0], a.e[0], .55) + nx * swS * .20, mix(a.s[1], a.e[1], .55) + ny * swS * .20];
      const fmid = [mix(a.e[0], a.h[0], .36), mix(a.e[1], a.h[1], .36)];
      const fL = Math.hypot(a.h[0] - a.e[0], a.h[1] - a.e[1]) || 1;
      const drawMuscleShape = (k, pad) => {
        k.beginPath();
        traceTaper(k, a.s, a.e, swS * .94 + pad, swE * .84 + pad, false, false);
        traceTaper(k, a.e, a.h, swE * .92 + pad, swH * .76 + pad, true, false);
        // Vai cơ delta tròn nổi khối + u bắp tay bicep cao săn chắc + bắp cẳng tay thuôn
        k.ellipse(a.s[0] + ux * uL * .18, a.s[1] + uy * uL * .18, swS * .66 + pad, swS * .56 + pad, angU, 0, Math.PI * 2);
        k.ellipse(bic[0], bic[1], uL * .32 + pad, swS * .54 + pad, angU, 0, Math.PI * 2);
        k.ellipse(fmid[0], fmid[1], fL * .34 + pad, swE * .54 + pad, angF, 0, Math.PI * 2);
        k.fill();
      };
      c.fillStyle = rimCol; drawMuscleShape(c, rimPad);
      c.fillStyle = armVolume(skinCol, a.s, a.e, swS * 1.08); drawMuscleShape(c, 0);
      // Ống tay áo xắn ngắn gọn sát cầu vai (tách màu rõ với cánh tay trần cơ bắp)
      const capFn = taperFn([a.s, cut], swS * 1.14, swS * 1.04);
      c.fillStyle = armVolume(S.sleeve, a.s, cut, swS * 1.10); capFn(c);
      // Đường nét tách cơ delta–bicep, viền bóng bắp tay & rãnh cẳng tay sắc nét tạo khối cơ bắp thật!
      c.strokeStyle = '#9c5a40'; c.lineWidth = Math.max(1.6, .022 * H); c.lineCap = 'round';
      c.beginPath();
      // Viền gấu tay áo xắn
      c.moveTo(cut[0] - nx * swS * .52, cut[1] - ny * swS * .52);
      c.lineTo(cut[0] + nx * swS * .52, cut[1] + ny * swS * .52);
      // Đường cong nổi khối bicep
      c.moveTo(bic[0] - ux * uL * .20 + nx * swS * .24, bic[1] - uy * uL * .20 + ny * swS * .24);
      c.quadraticCurveTo(bic[0] + nx * swS * .46, bic[1] + ny * swS * .46, bic[0] + ux * uL * .22 + nx * swS * .14, bic[1] + uy * uL * .22 + ny * swS * .14);
      // Đường tách cơ cẳng tay
      c.moveTo(mix(a.e[0], a.h[0], .18) + nx * swE * .14, mix(a.e[1], a.h[1], .18) + ny * swE * .14);
      c.lineTo(mix(a.e[0], a.h[0], .58) + nx * swE * .10, mix(a.e[1], a.h[1], .58) + ny * swE * .10);
      c.stroke();
    } else if (S.shortSleeve) {
      // Áo ngắn tay: vẽ viền sáng bao ngoài trước khi đổ khối để liền mạch ở khuỷu tay (không tạo vòng tròn cắt ngang)
      const skinCol = S.armSkin ?? (S.headPalette?.[2] === '#d8d3df' ? '#f4ecea' : '#1d1c2b');
      const bareS = swS * .82, bareE = swE * .84, bareH = swH * .92;
      const r = S.sleeveRatio ?? .48;
      const cut = [mix(a.s[0], a.e[0], r), mix(a.s[1], a.e[1], r)];
      c.fillStyle = rimCol;
      traceTaper(c, a.s, a.e, bareS + rimPad, bareE + rimPad); c.fill();
      traceTaper(c, a.e, a.h, bareE + rimPad, bareH + rimPad, true, false); c.fill();
      taperFn([a.s, cut], swS * 1.08 + rimPad, swS * .98 + rimPad)(c);
      // Bắp tay trần → ống tay áo ngắn → cẳng tay trần thuôn liền mạch vào cổ tay
      c.fillStyle = armVolume(skinCol, a.s, a.e, (bareS + bareE) * .5);
      traceTaper(c, a.s, a.e, bareS, bareE); c.fill();
      const capFn = taperFn([a.s, cut], swS * 1.08, swS * .98);
      c.fillStyle = armVolume(S.sleeve, a.s, cut, swS * 1.04);
      capFn(c);
      // Viền bóng tối mảnh ở gấu tay áo ngắn để tách tay trần khỏi ống tay vải
      const uDx = cut[0] - a.s[0], uDy = cut[1] - a.s[1], uL = Math.hypot(uDx, uDy) || 1;
      const px = -uDy / uL * swS * .48, py = uDx / uL * swS * .48;
      c.strokeStyle = shadeHex(S.sleeve, -.26);
      c.lineWidth = Math.max(1.5, .022 * H);
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(cut[0] - px, cut[1] - py); c.lineTo(cut[0] + px, cut[1] + py); c.stroke();
      // Cẳng tay trần vẽ sau cùng, bo tròn đầu cổ tay (flatEnd=false) để nối liền mạch tuyệt đối vào bàn tay
      c.fillStyle = armVolume(skinCol, a.e, a.h, (bareE + bareH) * .5);
      traceTaper(c, a.e, a.h, bareE, bareH, true, false); c.fill();
    } else if (S.softArm) {
      c.fillStyle = rimCol; armPath(c, a, rimPad);
      c.fillStyle = armVolume(S.sleeve, a.s, a.h, (swS + swH) * .5);
      fn(c);
    } else {
      c.fillStyle = rimCol; armPath(c, a, rimPad);
      c.fillStyle = armVolume(S.sleeve, a.s, a.h, (swS + swH) * .5);
      fn(c);
    }
    // Vệt sáng chính sắc nét chạy dọc mép đón sáng của bắp tay & cẳng tay
    {
      c.save();
      c.lineJoin = 'round'; c.lineCap = 'round';
      const ldx = a.h[0] - a.s[0], ldy = a.h[1] - a.s[1], ll = Math.hypot(ldx, ldy) || 1;
      let lnx = ldy / ll, lny = -ldx / ll;
      if (lnx * LIGHT[0] + lny * LIGHT[1] < 0) { lnx = -lnx; lny = -lny; }
      c.strokeStyle = `rgba(255,252,240,${mix(.62, .28, darkAmt).toFixed(2)})`;
      c.lineWidth = Math.max(1.2, .016 * H);
      c.beginPath();
      c.moveTo(a.s[0] + lnx * swS * .44, a.s[1] + lny * swS * .44);
      c.lineTo(a.e[0] + lnx * swE * .44, a.e[1] + lny * swE * .44);
      c.lineTo(a.h[0] + lnx * swH * .42, a.h[1] + lny * swH * .42);
      c.stroke();
      c.restore();
    }
    if (pinkOffShoulder) {
      const dx = a.e[0] - a.s[0], dy = a.e[1] - a.s[1], length = Math.hypot(dx, dy);
      const local = (lateral, along) => [
        a.s[0] + (dy * lateral + dx * along) * H / length,
        a.s[1] + (-dx * lateral + dy * along) * H / length
      ];
      c.save();
      c.beginPath();
      c.moveTo(...local(-.24, -.18)); c.lineTo(...local(.24, -.18));
      c.lineTo(...local(.24, .08));
      c.quadraticCurveTo(...local(0, .12), ...local(-.24, .08));
      c.closePath(); c.clip();
      c.fillStyle = armVolume(mixHex('#f2eaeb', '#e5dde1', darkAmt), a.s, a.e, (swS + swE) * .5);
      upperFn(c);
      c.restore();
      const half = mix(swS, swE, Math.min(1, .089 * H / (length || 1))) * .49 / H;
      c.strokeStyle = '#de9caf'; c.lineWidth = .016 * H; c.lineCap = 'round';
      c.beginPath(); c.moveTo(...local(-half, .089));
      c.quadraticCurveTo(...local(0, .119), ...local(half, .089)); c.stroke();
    }
    const uDx = a.e[0] - a.s[0], uDy = a.e[1] - a.s[1], fDx = a.h[0] - a.e[0], fDy = a.h[1] - a.e[1];
    const uL = Math.hypot(uDx, uDy), fL = Math.hypot(fDx, fDy);
    if (uL > 1e-4 && fL > 1e-4) {
      const dot = (uDx * fDx + uDy * fDy) / (uL * fL);
      if (dot < .86) {
        const bx = (uDx / uL - fDx / fL), by = (uDy / uL - fDy / fL), bL = Math.hypot(bx, by) || 1;
        const nx = bx / bL, ny = by / bL;
        c.save();
        c.strokeStyle = shadeHex(S.sleeve, -.22);
        c.globalAlpha = Math.min(S.softArm ? .24 : .5, (.88 - dot) * (S.softArm ? .28 : .6));
        c.lineWidth = .016 * H;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(a.e[0] - ny * swE * .35, a.e[1] + nx * swE * .35);
        c.quadraticCurveTo(a.e[0] - nx * swE * .2, a.e[1] - ny * swE * .2, a.e[0] + ny * swE * .35, a.e[1] - nx * swE * .35);
        c.stroke();
        c.restore();
      }
    }
    if (S.cuff && !S.shortSleeve) {
      c.save();
      traceTaper(c, a.e, a.h, swE, swH, true, true); c.clip();
      c.strokeStyle = darkAmt > 0 ? shadeHex(S.cuff, -.12 * darkAmt) : S.cuff;
      c.lineWidth = swE * 1.1; c.lineCap = 'butt';
      const d = [a.h[0] - a.e[0], a.h[1] - a.e[1]], L = Math.hypot(...d) || 1;
      const cx0 = a.h[0] - d[0] / L * .095 * H, cy0 = a.h[1] - d[1] / L * .095 * H;
      c.beginPath(); c.moveTo(cx0, cy0); c.lineTo(a.h[0], a.h[1]); c.stroke();
      if (S.ribbedCuff) {
        const px = -d[1] / L, py = d[0] / L;
        c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .01 * H;
        for (const off of [-.28, 0, .28]) {
          c.beginPath();
          c.moveTo(cx0 + px * swH * off, cy0 + py * swH * off);
          c.lineTo(a.h[0] + px * swH * off, a.h[1] + py * swH * off);
          c.stroke();
        }
      }
      c.restore();
    }
    if (S.cuffStripes) {
      const { count = 1, col = '#e8c45e', w = .013, gap = .028, base = .085 } = S.cuffStripes;
      c.save(); traceTaper(c, a.e, a.h, swE, swH); c.clip();
      const d = [a.h[0] - a.e[0], a.h[1] - a.e[1]], L = Math.hypot(...d) || 1;
      const ux = d[0] / L, uy = d[1] / L, px = -uy, py = ux;
      c.strokeStyle = darkAmt > 0 ? shadeHex(col, -.14 * darkAmt) : col;
      c.lineWidth = w * H; c.lineCap = 'butt';
      for (let i = 0; i < count; i++) {
        const off = (base + i * gap) * H;
        const cx1 = a.h[0] - ux * off, cy1 = a.h[1] - uy * off;
        c.beginPath(); c.moveTo(cx1 - px * swE, cy1 - py * swE); c.lineTo(cx1 + px * swE, cy1 + py * swE); c.stroke();
      }
      c.restore();
    }
    c.restore();
    return fn; };
  const hand = (a, farSide, point = false, darkAmt = farSide ? 1 : 0) => {
    const dx = a.h[0] - a.e[0], dy = a.h[1] - a.e[1];
    const length = Math.hypot(dx, dy) || 1, scale = handSize * H;
    const mode = point === true ? 'point' : (point || 'relax');
    const isFist = mode === 'fist';
    const inset = isFist ? wristInset : 0.015 * H;
    c.save();
    c.translate(a.h[0] - dx / length * inset, a.h[1] - dy / length * inset);
    c.rotate(Math.atan2(dx, -dy));
    // Hai tay cùng cỡ theo preset; ở chính diện và sau lưng thẳng hai bàn tay đối xứng tự nhiên quanh trục thân.
    const handAxis = symArmZone ? (back ? a.sd : -a.sd) : f;
    const thumbFlip = !isFist && (dx * handAxis > 0.2 * length) ? -1 : 1;
    c.scale(scale * handAxis * thumbFlip, scale);
    const defaultSkin = S.shortSleeve ? (S.armSkin ?? (S.headPalette?.[2] === '#d8d3df' ? '#f4ecea' : '#1d1c2b')) : '#121016';
    const nearHandCol = S.handStyle?.near ?? defaultSkin, farHandCol = S.handStyle?.far ?? (S.shortSleeve ? shadeHex(defaultSkin, -.08) : '#241b2c');
    const fillCol = farSide && darkAmt > 0 ? mixHex(nearHandCol, farHandCol, darkAmt) : nearHandCol;
    const creaseCol = fillCol === '#121016' || fillCol === '#1d1c2b' || fillCol === '#241b2c'
      ? 'rgba(215, 200, 232, 0.34)'
      : 'rgba(65, 42, 48, 0.24)';
    c.fillStyle = fillCol;
    if (mode === 'open' || mode === 'gesture' || mode === 'point' || mode === 'relax') {
      drawAnatomicalHand(c, mode, {
        fillCol,
        rim: S.handRim,
        crease: creaseCol,
        absT: hasTurn ? absT : 0.85,
        back,
        isFar: farSide,
      });
    } else {
      c.translate(-FIST_WRIST_CX, 0);
      c.fill(FIST_SILH);
      if (S.handRim && (!farSide || darkAmt < .4)) {
        c.strokeStyle = S.handRim; c.lineWidth = .06; c.lineCap = 'round';
        c.beginPath(); c.arc(.12, -.12, .72, -1.1, .5); c.stroke();
      }
      if (farSide && darkAmt > .08) {
        c.save();
        c.globalAlpha = darkAmt;
        c.fillStyle = S.handStyle?.crease ?? '#bfb0cc';
        const detailScale = S.handStyle?.creaseScale ?? 1;
        c.translate(0, -.98 * (1 - detailScale));
        c.scale(detailScale, detailScale);
        for (const line of FIST_LINES) c.fill(line);
        c.restore();
      }
    }
    c.restore();
  };
  // Chuẩn 29/11: cả tay áo, cổ tay và bàn tay xa vẽ sau lớp tóc lưng, trước hai chân.
  // Khi xoay về chính diện (frontArmZone), cả hai tay ở ngang độ sâu nên vẽ cùng lớp trước thân.
  const nearMode = f > 0 ? (P.armLMode ?? P.nearMode ?? (P.point ? 'point' : false)) : (P.armRMode ?? P.nearMode ?? (P.point ? 'point' : false));
  const farMode = f > 0 ? (P.armRMode ?? P.farHandMode) : (P.armLMode ?? P.farHandMode);
  const propTarget = P.propSide === 'L' ? (f > 0 ? near : far) : P.propSide === 'R' ? (f > 0 ? far : near) : near;
  const propOnFar = Boolean(P.prop) && propTarget === far && !frontArmZone;
  // Khi gập tay lên (cổ tay sát vai/khuỷu gập sâu): vẽ bắp tay/vai -> bàn tay -> cẳng tay để vai không bao giờ che bàn tay.
  const drawArmFull = (a, isFar, mode, darkAmt) => {
    const uDx = a.e[0] - a.s[0], uDy = a.e[1] - a.s[1];
    const fDx = a.h[0] - a.e[0], fDy = a.h[1] - a.e[1];
    const uL = Math.hypot(uDx, uDy) || 1, fL = Math.hypot(fDx, fDy) || 1;
    const dot = (uDx * fDx + uDy * fDy) / (uL * fL);
    const distToShoulder = Math.hypot(a.h[0] - a.s[0], a.h[1] - a.s[1]);
    const foldedUp = dot < .35 || a.h[1] < a.e[1] + .12 * H || distToShoulder < .62 * H;
    if (!foldedUp) { hand(a, isFar, mode, darkAmt); drawArm(a, darkAmt); return; }
    // Góc sau lưng khi khuỷu gập và cẳng tay hướng về trước (xa camera hơn khuỷu): vẽ bàn tay -> cẳng tay -> bắp tay/khuỷu đè lên trên.
    if (back && a.h[1] >= a.e[1]) {
      hand(a, isFar, mode, darkAmt);
      c.save();
      traceTaper(c, a.e, a.h, swE + .04 * H, swH + .04 * H, true, true);
      c.clip();
      drawArm(a, darkAmt);
      c.restore();
      c.save();
      traceTaper(c, a.s, a.e, swS + .04 * H, swE + .04 * H, true, false);
      c.clip();
      drawArm(a, darkAmt);
      c.restore();
      return;
    }
    c.save();
    traceTaper(c, a.s, a.e, swS + .04 * H, swE + .04 * H, true, false);
    c.clip();
    drawArm(a, darkAmt);
    c.restore();
    const handOverArm = a.h[1] < a.e[1] + .10 * H;
    if (!handOverArm) hand(a, isFar, mode, darkAmt);
    c.save();
    traceTaper(c, a.e, a.h, swE + .04 * H, swH + .04 * H, true, true);
    c.clip();
    drawArm(a, darkAmt);
    c.restore();
    // Khi gập tay lên (chống cằm, cầm điện thoại, che miệng), vẽ bàn tay SAU CÙNG để vai/cẳng tay không bao giờ che mất bàn tay!
    if (handOverArm) hand(a, isFar, mode, darkAmt);
  };
  pushTorso();
  if (!P.farHidden && ((!frontArmZone && !backArmZone) || farInChest)) drawArmFull(far, true, farMode, farDarkAmt);
  if (nearInChest) drawArmFull(near, false, nearMode, 0);
  if (propOnFar || (back && P.prop && propTarget === near && nearInChest)) { c.save(); P.prop(c, propTarget, H); c.restore(); }
  // Đồ tay xa đè lên tay và tóc, rồi chân, thân và đầu che phần giao hình.
  const farPropLayer = farHolding ? mkC() : null;
  if (farPropLayer) {
    P.farProp(farPropLayer.getContext('2d'), far, H);
    c.drawImage(farPropLayer, 0, 0);
  }
  popTorso();
  const legDarkA = hasTurn ? (f < 0 ? clamp01((absT - .12) / .48) : 0) : (f < 0 ? 1 : 0);
  const legDarkB = hasTurn ? (f > 0 ? clamp01((absT - .12) / .48) : 0) : (f > 0 ? 1 : 0);
  if (!P.hideFarLeg) drawLeg(c, S, P, P._legs[f], legDarkA);
  if (!P.hideNearLeg) drawLeg(c, S, P, P._legs[-f], legDarkB);
  pushTorso();
  // Tô khối trụ 3D theo hướng sáng LIGHT cho toàn bộ thân áo + viền sáng cạnh đón sáng
  const torsoGrad = c.createLinearGradient(cx - tw * .54, top, cx + tw * .54, top + torH * .35);
  torsoGrad.addColorStop(0, shadeHex(S.torso, .08));
  torsoGrad.addColorStop(.26, shadeHex(S.torso, .19));
  torsoGrad.addColorStop(.58, S.torso);
  torsoGrad.addColorStop(.88, shadeHex(S.torso, -.20));
  torsoGrad.addColorStop(1, S.torsoDark);
  c.fillStyle = torsoGrad; torso(c);
  c.save(); traceTorso(c); c.clip();
  const topShade = c.createLinearGradient(0, top, 0, hip + (S.coatLen ?? .02) * H);
  topShade.addColorStop(0, 'rgba(255,250,238,.09)');
  topShade.addColorStop(.35, 'rgba(255,255,255,0)');
  topShade.addColorStop(1, 'rgba(10,8,24,.16)');
  c.fillStyle = topShade; c.fillRect(cx - tw, top - .05 * H, tw * 2, torH + (S.coatLen ?? .2) * H + .15 * H);
  // Cạnh sáng mảnh phía nguồn sáng trên-trái
  c.strokeStyle = 'rgba(255,248,232,.24)'; c.lineWidth = Math.max(1.1, .019 * H);
  traceTorso(c); c.save(); c.translate(.012 * H, .012 * H); c.restore();
  c.beginPath(); c.moveTo(cx - tw * .49, hip); c.lineTo(cx - tw * .46, top + .25 * H);
  c.quadraticCurveTo(cx - tw * .49, top, cx - tw * .18, top); c.stroke();
  c.restore();
  // Nét đường may và nếp vải nằm trong thân, trên lớp tô khối, dưới cúc, logo và tay.
  c.save(); traceTorso(c); c.clip();
  if (S.chestFit && !back) {
    // Tạo độ tròn bằng mảng sáng trên vải và bóng mềm ở phía dưới khối ngực.
    c.save();
    c.translate(cx + turn * .018 * H, top + .49 * H - chestLift);
    c.scale(.32 * H, .19 * H);
    const volume = c.createRadialGradient(.13 * turn, -.28, .06, 0, 0, 1);
    volume.addColorStop(0, '#fff5ee20');
    volume.addColorStop(.62, '#fff5ee07');
    volume.addColorStop(1, '#fff5ee00');
    c.fillStyle = volume; c.fillRect(-1, -1, 2, 2);
    const under = c.createRadialGradient(0, .84, 0, 0, .84, .84);
    under.addColorStop(0, '#23172b13');
    under.addColorStop(1, '#23172b00');
    c.fillStyle = under; c.fillRect(-1, 0, 2, 1.7);
    c.restore();
  }
  if (S.buff && !back) {
    // Khối cơ ngực lực điền chữ V (2 tấm cơ ngực vuông vạm vỡ + đường chia giữa ngực + rãnh cơ bụng nhẹ)
    c.save();
    const midX = cx + turn * .04 * H;
    const yTop = top + .26 * H, yBot = top + .58 * H;
    c.strokeStyle = 'rgba(72,54,48,.42)'; c.lineWidth = Math.max(1.5, .020 * H); c.lineCap = 'round';
    // Đường chia giữa 2 tấm cơ ngực (sternum)
    c.beginPath(); c.moveTo(midX, yTop + .04 * H); c.lineTo(midX, yBot); c.stroke();
    for (const side of [-1, 1]) {
      const xIn = midX + side * .02 * H, xOut = midX + side * tw * .40;
      c.fillStyle = 'rgba(255,250,240,.22)';
      c.beginPath();
      c.moveTo(xIn, yTop); c.lineTo(xOut, yTop + .04 * H); c.lineTo(xOut - side * .04 * H, yBot); c.lineTo(xIn, yBot - .02 * H);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(xIn, yBot - .02 * H); c.lineTo(xOut - side * .04 * H, yBot); c.lineTo(xOut, yTop + .10 * H);
      c.stroke();
    }
    c.restore();
  }
  torsoDetails(c, S, cx, top, hip, tw, H, back, hasTurn ? turn : f);
  // Bóng đổ mềm của cằm & đầu hắt xuống cổ áo tạo độ sâu tách lớp 3D đầu–thân
  c.save();
  const neckShG = c.createRadialGradient(neckX, top + .01 * H, .03 * H, neckX, top + .05 * H, .30 * H);
  neckShG.addColorStop(0, 'rgba(20, 14, 34, .26)');
  neckShG.addColorStop(.62, 'rgba(20, 14, 34, .10)');
  neckShG.addColorStop(1, 'rgba(20, 14, 34, 0)');
  c.fillStyle = neckShG;
  c.fillRect(cx - tw * .6, top - .05 * H, tw * 1.2, .38 * H);
  c.restore();
  if (pinkOffShoulder) {
    // Giữ hình thân. Đổi màu toàn bộ phần phía trên mép ngang của áo hồng.
    const left = cx - tw, right = cx + tw;
    const skin = c.createLinearGradient(cx - tw / 2, top, cx + tw / 2, neckline);
    skin.addColorStop(0, '#fff7f3'); skin.addColorStop(1, '#ddd5e1');
    c.fillStyle = skin; c.fillRect(left, top - .02 * H, right - left, neckline - top + .02 * H);
    c.strokeStyle = '#efbdc9'; c.lineWidth = .016 * H;
    c.beginPath(); c.moveTo(left, neckline); c.lineTo(right, neckline); c.stroke();
  }
  c.restore();
  if (back && S.backDeco) S.backDeco(c, cx, top, hip, tw, H, hasTurn ? turn : f, traceTorso, P._legs, { back, absT, turn });
  else if (S.deco) S.deco(c, cx, top, hip, tw, H, hasTurn ? turn : f, traceTorso, P._legs, { back, absT, turn });
  // Vòng bo elip đồng tâm tuyệt đối với trục cổ neckX, co nhẹ ở góc nhìn ngang để không tràn vai.
  if (S.collarRing !== false) {
    const colRx = mix(.185, .152, absT) * H;
    c.fillStyle = S.collar;
    ell(c, neckX, top + .022 * H, colRx, .062 * H); c.fill();
    if (S.collarStripe) {
      c.strokeStyle = S.collarStripe; c.lineWidth = .022 * H;
      ell(c, neckX, top + .022 * H, colRx * .84, .044 * H); c.stroke();
    }
  }
  if (S.neckPhones) neckPhones(c, neckX, top + .04 * H, H, S.neckPhones, back);
  // Cổ nối đầu–thân tự nhiên cho MỌI nhân vật: bo tròn chân cổ cắm gọn vào vòng cổ áo, có bóng cằm mềm tạo khối 3D.
  if (lift > 0) {
    const neckShaftX = neckX - (back ? 0 : turn * .032 * H);
    const neckW = mix(.162, .138, absT) * H;
    const neckTop = hy + R - .045 * H;
    const neckBot = top + (S.collarRing === false ? .062 : .034) * H;
    const neckH = Math.max(.05 * H, neckBot - neckTop);
    const neck = c.createLinearGradient(neckShaftX - neckW * .55, neckTop, neckShaftX + neckW * .55, neckTop);
    const palette = S.headPalette ?? DARK_HEAD;
    neck.addColorStop(0, palette[0]);
    neck.addColorStop(.55, palette[1]);
    neck.addColorStop(1, palette[2]);
    c.fillStyle = neck;
    rr(c, neckShaftX - neckW * .5, neckTop, neckW, neckH, Math.min(neckW * .44, neckH * .45));
    c.fill();
    // Bóng cằm mềm đổ lên phần trên cổ tạo chiều sâu 3D
    if (!back) {
      c.save();
      rr(c, neckShaftX - neckW * .5, neckTop, neckW, neckH, Math.min(neckW * .44, neckH * .45));
      c.clip();
      const chinSh = c.createLinearGradient(0, hy + R - .025 * H, 0, hy + R + .06 * H);
      chinSh.addColorStop(0, 'rgba(20,12,24,.34)');
      chinSh.addColorStop(1, 'rgba(20,12,24,0)');
      c.fillStyle = chinSh;
      c.fillRect(neckShaftX - neckW * .6, neckTop, neckW * 1.2, neckH);
      c.restore();
    }
  }
  // tay gần (trước thân) + bóng tay đè lên thân
  // LUẬT LỚP (người dùng 28/11): tay phía trước KHÔNG được để đầu che. Khi bàn tay đưa lên ngang ngực trở lên (gần mặt) → vẽ tay trước SAU đầu/tóc.
  const nearUp = near.h[1] < top + .45 * H;
  // Khi quay lưng (back): tóc lưng/gáy luôn ở lớp gần camera nhất, tay KHÔNG BAO GIỜ vẽ đè lên tóc.
  const nearInFront = !back && (nearUp || (Boolean(P.prop) && !propOnFar));
  const farUp = far.h[1] < top + .45 * H;
  const drawFarFront = () => {
    if (!P.farHidden) drawArmFull(far, true, farMode, farDarkAmt);
  };
  const drawNear = () => {
    if (!P.nearHidden) drawArmFull(near, false, nearMode, 0);
  };
  if (!back && !S.softArm && (!hasTurn || absT > .35)) castOn(c, torso, k => armPath(k, near, .03 * H), 'rgba(10,8,25,.4)', .05 * H, .05 * H);
  if ((!back && frontArmZone && !farUp) || (backArmZone && !farInChest)) drawFarFront();
  if (!nearInFront && !nearInChest) drawNear();
  headBall(c, hx, hy, R, S.headPalette);
  const headTurn = P.headTurn !== undefined ? Math.max(-1, Math.min(1, P.headTurn)) : turn;
  const faceYaw = hasTurn ? ((P.look ?? .58) * headTurn + (P.gaze ?? 0)) : ((P.look ?? 0) * f);
  if (!headBack) face(c, hx, hy, R, { look: faceYaw, down: P.down || 0, expr: P.expr, talking: !!P.talking, browLift: P.browLift || 0, blink: P.blink || 0, mouthOpen: P.mouthOpen, lash: S.lash, ink: S.faceInk, lid: S.headPalette?.[1], glasses: S.glasses, glassesCol: S.glassesCol, glassesChain: S.glassesChain, facialHair: S.facialHair, facialHairCol: S.facialHairCol });
  const drawFrontHair = c => {
    if (headBack) {
      drawBackViewHair(c, S, hx, hy, R, H, hairDir, headTurn);
      if (S.cuteBeanie && S.hat !== 'beanie') cuteBeanie(c, hx, hy, R, S.cuteBeanie, hairDir, true);
      return;
    }
    if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, false);
    if (S.hair === 'cap') {
      const capG = c.createLinearGradient(hx - R, hy - R, hx + R, hy);
      capG.addColorStop(0, shadeHex(S.hairCol, .18)); capG.addColorStop(.55, S.hairCol); capG.addColorStop(1, shadeHex(S.hairCol, -.28));
      c.fillStyle = capG; c.beginPath(); c.arc(hx, hy - .04 * H, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();
      const capT = Math.abs(headTurn);
      c.fillStyle = shadeHex(S.hairCol, -.16);
      ell(c, hx + headTurn * R * .95, hy - mix(.155, .095, capT) * H, mix(R * .88, R * .62, capT), mix(R * .11, R * .12, capT), headTurn * .06); c.fill();
      c.strokeStyle = 'rgba(255,248,232,.30)'; c.lineWidth = Math.max(1, R * .035); c.lineCap = 'round';
      c.beginPath(); c.arc(hx, hy - .04 * H, R * .96, Math.PI * 1.12, Math.PI * 1.62); c.stroke(); }
    if (S.hair === 'short') { c.fillStyle = S.hairCol; c.beginPath(); c.moveTo(hx - R * 1.02, hy + R * .05); c.arc(hx, hy, R * 1.03, Math.PI * 1.0, Math.PI * 2.0); c.lineTo(hx + R * 1.02, hy - R * .1);
      c.quadraticCurveTo(hx + headTurn * R * .2, hy - R * .55, hx - headTurn * R * .7, hy - R * .25); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, hx - R * .2, hy - R * .75, R * .4, R * .08, -.2); c.fill(); }
    if (S.hair === 'beanie') beanieHat(c, hx, hy, R, S.hairCol, S.hairUnder, hairDir, false);
    if (S.hair === 'bun') bunHair(c, hx, hy, R, S.hairCol, hairDir);
    if (S.hair === 'bob') bobHair(c, hx, hy, R, S.hairCol, hairDir, S.clipCol, false);
    if (S.hair === 'parted') partedHair(c, hx, hy, R, S.hairCol, hairDir, S.hairStreak);
    if (S.hair === 'puffs') puffsHair(c, hx, hy, R, S.hairCol, false);
    if (S.hair === 'long') {
      if (S.wavyHair) wavyHairFront(c, hx, hy, R, S.hairCol, hairDir, S.hat === 'beanie' ? null : S.clipCol);
      else longHairFront(c, hx, hy, R, S.hairCol, hairDir, S.hat === 'beanie' ? null : S.clipCol);
    }
    if (S.hair === 'anime') animeHairFront(c, hx, hy, R, S.hairCol, hairDir, headTurn, S.hairTipCol, S.headPalette);
    if (S.cuteBeanie && S.hat !== 'beanie') cuteBeanie(c, hx, hy, R, S.cuteBeanie, hairDir, false);
    if (S.hat === 'beanie') knitBeanieHat(c, hx, hy, R, S.hatCol ?? '#f6f4f2', headTurn, false, { clipCol: S.clipCol, hairDir });
    if (S.headAcc) headPhones(c, hx, hy, R, S.headAcc, headTurn, S.headAccCol);
  };
  if (farPropLayer && (S.hair || S.headAcc)) {
    const hair = mkC(), front = hair.getContext('2d');
    drawFrontHair(front);
    // Giữ đầu và mặt phía trên đồ tay xa. Phần tóc lộ ngoài đầu nằm dưới vật.
    front.beginPath(); front.rect(0, 0, W, H);
    front.ellipse(hx, hy, R, R, 0, 0, 2 * Math.PI);
    front.clip('evenodd');
    front.globalCompositeOperation = 'destination-out';
    front.drawImage(farPropLayer, 0, 0);
    c.drawImage(hair, 0, 0);
  } else drawFrontHair(c);
  if (P.sweat) sweat(c, hx - (hasTurn && absT < .2 ? 1 : f) * R * .7, hy - R * .55, H / 300);
  const [dx, dy] = [propTarget.h[0] - propTarget.e[0], propTarget.h[1] - propTarget.e[1]];
  const forearmLength = Math.hypot(dx, dy);
  const upperX = propTarget.e[0] - propTarget.s[0], upperY = propTarget.e[1] - propTarget.s[1];
  const bentLift = !back && P.prop && !propOnFar && dy < -.045 * H &&
    upperX * dx + upperY * dy < .5 * Math.hypot(upperX, upperY) * forearmLength;
  const propDark = propTarget === far ? farDarkAmt : false;
  const propMode = propTarget === far ? farMode : nearMode;
  if (frontArmZone && farUp) drawFarFront();
  // Vật được nâng nằm trên bắp tay, rồi cẳng tay và bàn tay đè lên chỗ nắm.
  if (bentLift) drawArm(propTarget, propDark);
  if (P.prop && !propOnFar) {
    c.save(); P.prop(c, propTarget, H); c.restore();
  }
  if (bentLift) {
    hand(propTarget, propTarget === far, propMode, propTarget === far ? farDarkAmt : 0);
    const pad = S.softArm ? 0 : .03 * H;
    // Dùng lại nét tô của tay áo trong phạm vi cẳng tay để khớp khuỷu vẫn liền.
    c.save(); traceTaper(c, propTarget.e, propTarget.h, swE + pad, swH + pad); c.clip(); drawArm(propTarget, propDark); c.restore();
  }
  if (nearInFront && !nearInChest && !(bentLift && propTarget === near)) drawNear();
  popTorso();
  // Cho phép vẽ lại phần cẳng tay + bàn tay đặt lên mặt bàn khi ngồi phía sau bàn (không vẽ đè vai).
  const drawArmsOver = (targetCtx, minY = -1e9, maxY = 1e9, { forearmOnly = true } = {}) => {
    const drawLimb = (a, isFar, mode, darkA) => {
      targetCtx.save();
      if (minY > -1e8 || maxY < 1e8) {
        targetCtx.beginPath();
        targetCtx.rect(0, minY, 4000, maxY - minY);
        targetCtx.clip();
      }
      targetCtx.translate(0, P._shift || 0);
      hand(a, isFar, mode, darkA);
      if (forearmOnly) {
        targetCtx.save();
        traceTaper(targetCtx, a.e, a.h, swE + .03 * H, swH + .03 * H);
        targetCtx.clip();
        drawArm(a, darkA);
        targetCtx.restore();
      } else {
        drawArm(a, darkA);
      }
      if (P.prop && propTarget === a) { targetCtx.save(); P.prop(targetCtx, a, H); targetCtx.restore(); }
      targetCtx.restore();
    };
    if (!P.farHidden) drawLimb(far, true, farMode, farDarkAmt);
    drawLimb(near, false, nearMode, 0);
  };
  return { head: [hx, hy], R, near, far, torsoBox: { cx, top, hip, tw }, drawArmsOver };
}
// TÓC DÀI GỢN SÓNG (Cleo): lớp SAU nằm sau thân (rủ xuống lưng, mép dưới gợn sóng) — không đè cổ/thân; lớp TRƯỚC: mái lệch phủ đỉnh đầu, lọn ôm thái dương dừng ngang má, kẹp tóc, vệt bóng
export { personBody, person };
