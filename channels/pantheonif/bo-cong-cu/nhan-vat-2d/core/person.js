import { W, H, mkC, LIGHT, crescent, castOn, rr, ell, traceTaper, taperFn, shadeHex, mixHex, clamp01, ease, mix } from './canvas.js';
import { FIST_SILH, FIST_LINES, FIST_INDEX, FIST_WRIST_CX, openHand } from '../parts/hands.js';
import { resolveTurn, legGeom, drawLeg } from '../parts/legs.js';
import { DARK_HEAD, headBall, face, sweat, longHairBack, wavyHairBack, wavyHairFront, longHairFront, afro, bobHair, bunHair, partedHair, puffsHair, beanieHat, headPhones, neckPhones } from '../parts/head.js';
import { torsoDetails, CLEO_CARDIGAN } from '../parts/outfits.js';
function person(c, S, P) {
  const G = legGeom(S, P); c.save(); c.translate(0, G.shift); const r = personBody(c, S, { ...P, _legs: G.out, _shift: G.shift }); c.restore(); return r;
}
// Mọi preset dùng chung quy tắc cỡ, nét và lớp tay; đạo cụ theo tay cầm; chi tiết thân áo theo trang phục.
function personBody(c, S, P) {
  const { hasTurn, turn, absT, f } = resolveTurn(P);
  const H = S.H * (S.sizeScale ?? 1), x = P.x, y = P.y, legL = (S.legL ?? 1.42) * H, torH = (S.torH ?? 1.12) * H;
  const tw = (S.torsoWidth?.(S) ?? S.tw ?? .68) * H * (hasTurn ? mix(1.04, .78, ease(absT)) : .82);   // góc ngang thu hẹp bề rộng thân (~0.78) so với chính diện
  const hip = y - legL - .08 * H, top = hip - torH, cx = x;
  const pinkOffShoulder = S.torso === CLEO_CARDIGAN && S.collarRing === false;
  const chestLift = ((S.chestLift ?? 0) + (pinkOffShoulder ? .045 : 0)) * H;
  const neckline = top + .235 * H;
  const R = H * .5 * (S.headScale ?? 1);
  const lift = (S.headLift ?? 0) * H;
  const hx = cx + turn * .04 * H, hy = top + .08 * H - R - lift;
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
  };
  const farHolding = !P.farHidden && P.farProp;
  drawBackHair();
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
      const backFlat = hasTurn ? ease(absT / .65) : 1;
      const outlineFor = side => side === backSide && backFlat > 0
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
      k.lineTo(cx - tw * .47, upper);
      k.quadraticCurveTo(cx - tw * .5, top, cx - tw * .2, top - .01 * H);
      k.lineTo(cx + tw * .2, top - .01 * H);
      k.quadraticCurveTo(cx + tw * .5, top, cx + tw * .47, upper);
      k.lineTo(cx + tw / 2, bot);
    }
    k.closePath();
  };
  const torso = k => { traceTorso(k); k.fill(); };
  const handSize = S.handStyle?.size ?? (S.shortSleeve ? .185 : .22);
  const wristInset = .035 * H;
  const sw = (S.sleeveW ?? .2) * H;
  const swS = sw * (S.sleeveTop ?? 1.24), swE = sw * (S.sleeveElbow ?? .95), swH = sw * (S.sleeveWrist ?? .74);
  // tay xa (sau thân), đồng thời hỗ trợ armL / armR và góc xoay liên tục turn (-1..0..1); vai trên rộng và thuôn dần về cổ tay
  const arm = (sd, A) => {
    const isFar = sd === f;
    const sxOff = hasTurn
      ? mix(tw / 2 + .014 * H, isFar ? tw * .28 : .02 * H, ease(absT))
      : (isFar ? tw * .28 : .02 * H);
    const sx = cx + sd * sxOff, sy = top + (swS + (S.softArm ? 0 : .024 * H)) * .49, L1 = .5 * H, L2 = .46 * H;   // góc ngang: vai gần ở trục giữa thân, vai xa ở mép trước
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
  const poseFar = hasLR ? (f > 0 ? (P.armR ?? P.armFar) : (P.armL ?? P.armFar)) : P.armFar;
  const poseNear = hasLR ? (f > 0 ? (P.armL ?? P.armNear) : (P.armR ?? P.armNear)) : P.armNear;
  const far = arm(f, poseFar), near = arm(-f, poseNear);
  const frontArmZone = hasTurn && absT < .22 && !P.farBehind;
  const farDarkAmt = hasTurn ? clamp01((absT - .12) / .48) : 1;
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
      light.addColorStop(0, shadeHex(color, mix(-.06, -.11, darkAmt)));
      light.addColorStop(.38, shadeHex(color, mix(.28, .09, darkAmt)));
      light.addColorStop(1, shadeHex(color, mix(-.15, -.20, darkAmt)));
      return light;
    };
    const upperFn = taperFn([a.s, a.e], swS, swE);
    // Dùng flatEnd ở cổ tay trong traceTaper để không cần clip nửa mặt phẳng — vai không bao giờ bị cắt khi gập tay lên.
    c.save();
    if (S.shortSleeve) {
      // Áo ngắn tay: bắp tay trần → ống tay áo ngắn hơi rộng hơn → cẳng tay trần thuôn liền mạch vào cổ tay (không bị hụt cỡ so với bàn tay)
      const skinCol = S.armSkin ?? (S.headPalette?.[2] === '#d8d3df' ? '#f4ecea' : '#1d1c2b');
      const bareS = swS * .82, bareE = swE * .84, bareH = swH * .92;
      c.fillStyle = armVolume(skinCol, a.s, a.e, (bareS + bareE) * .5);
      traceTaper(c, a.s, a.e, bareS, bareE); c.fill();
      const r = S.sleeveRatio ?? .48;
      const cut = [mix(a.s[0], a.e[0], r), mix(a.s[1], a.e[1], r)];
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
      c.fillStyle = armVolume(S.sleeve, a.s, a.h, (swS + swH) * .5);
      fn(c);
    } else {
      c.fillStyle = shadeHex(S.sleeve, -.28); armPath(c, a, .03 * H);
      c.fillStyle = darkAmt > 0 ? shadeHex(S.sleeve, -.12 * darkAmt) : S.sleeve; fn(c); crescent(c, fn, shadeHex(S.sleeve, -.16), .07 * H, 4);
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
    const isOpen = point === 'open';
    const inset = isOpen ? 0.015 * H : wristInset;
    c.save();
    c.translate(a.h[0] - dx / length * inset, a.h[1] - dy / length * inset);
    c.rotate(Math.atan2(dx, -dy));
    // Hai tay cùng cỡ theo preset; ở chính diện hai bàn tay đối xứng tự nhiên quanh trục -sd.
    const handAxis = frontArmZone ? -a.sd : f;
    const thumbFlip = isOpen && (dx * handAxis > 0.2 * length) ? -1 : 1;
    c.scale(scale * handAxis * thumbFlip, scale);
    const defaultSkin = S.shortSleeve ? (S.armSkin ?? (S.headPalette?.[2] === '#d8d3df' ? '#f4ecea' : '#1d1c2b')) : '#121016';
    const nearHandCol = S.handStyle?.near ?? defaultSkin, farHandCol = S.handStyle?.far ?? (S.shortSleeve ? shadeHex(defaultSkin, -.08) : '#241b2c');
    const fillCol = farSide && darkAmt > 0 ? mixHex(nearHandCol, farHandCol, darkAmt) : nearHandCol;
    c.fillStyle = fillCol;
    if (isOpen) {
      openHand(c, 0, 0, 1, 0, fillCol, 1, S.handRim);
    } else {
      c.translate(-FIST_WRIST_CX, 0);
      c.fill(FIST_SILH);
      if (point === true || point === 'point') {
        const index = FIST_INDEX;
        c.beginPath(); c.roundRect(index.x, index.y, index.w, index.h, index.r); c.fill();
      }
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
  if (!P.farHidden && !frontArmZone) { hand(far, true, farMode, farDarkAmt); drawArm(far, farDarkAmt); }
  if (propOnFar) { c.save(); P.prop(c, propTarget, H); c.restore(); }
  // Đồ tay xa đè lên tay và tóc, rồi chân, thân và đầu che phần giao hình.
  const farPropLayer = farHolding ? mkC() : null;
  if (farPropLayer) {
    P.farProp(farPropLayer.getContext('2d'), far, H);
    c.drawImage(farPropLayer, 0, 0);
  }
  const legDarkA = hasTurn ? (f < 0 ? clamp01((absT - .12) / .48) : 0) : (f < 0 ? 1 : 0);
  const legDarkB = hasTurn ? (f > 0 ? clamp01((absT - .12) / .48) : 0) : (f > 0 ? 1 : 0);
  drawLeg(c, S, P, P._legs[f], legDarkA);
  drawLeg(c, S, P, P._legs[-f], legDarkB);
  c.fillStyle = S.torso; torso(c);
  crescent(c, torso, S.torsoDark, .18 * H, 9);
  crescent(c, torso, 'rgba(255,255,255,.1)', .12 * H, 7, [1, .9]);
  // Nét đường may và nếp vải nằm trong thân, trên lớp tô khối, dưới cúc, logo và tay.
  c.save(); traceTorso(c); c.clip();
  if (S.chestFit) {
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
  if (!P.back) torsoDetails(c, S, cx, top, hip, tw, H);
  if (pinkOffShoulder && !P.back) {
    // Giữ hình thân. Đổi màu toàn bộ phần phía trên mép ngang của áo hồng.
    const left = cx - tw, right = cx + tw;
    const skin = c.createLinearGradient(cx - tw / 2, top, cx + tw / 2, neckline);
    skin.addColorStop(0, '#fff7f3'); skin.addColorStop(1, '#ddd5e1');
    c.fillStyle = skin; c.fillRect(left, top - .02 * H, right - left, neckline - top + .02 * H);
    c.strokeStyle = '#efbdc9'; c.lineWidth = .016 * H;
    c.beginPath(); c.moveTo(left, neckline); c.lineTo(right, neckline); c.stroke();
  }
  c.restore();
  if (P.back) {
    if (S.torso === '#2a2933' && S.cuff === '#e8702a') {
      c.fillStyle = '#1f1e27'; c.fillRect(cx - tw / 2, hip - .14 * H, tw, .16 * H);
      c.fillStyle = '#f07a2a'; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .025 * H); c.fillRect(cx - tw / 2, hip - .05 * H, tw, .025 * H);
    }
    if (S.backDeco) S.backDeco(c, cx, top, hip, tw, H, hasTurn ? turn : f, traceTorso, P._legs);
  } else if (S.deco) S.deco(c, cx, top, hip, tw, H, hasTurn ? turn : f, traceTorso, P._legs);
  // Vòng bo elip chỉ dùng cho trang phục có cổ bo.
  if (S.collarRing !== false) {
    c.fillStyle = S.collar;
    ell(c, cx + turn * .03 * H, top + .02 * H, .2 * H, .07 * H); c.fill();
    if (S.collarStripe) {
      c.strokeStyle = S.collarStripe; c.lineWidth = .025 * H;
      ell(c, cx + turn * .03 * H, top + .02 * H, .17 * H, .05 * H); c.stroke();
    }
  }
  if (S.neckPhones) neckPhones(c, cx + turn * .03 * H, top + .04 * H, H, S.neckPhones);
  // Cổ vẽ TRƯỚC tay gần để phần vai/tay ở góc nhìn ngang luôn đè lên chân cổ tự nhiên.
  if (lift > 0) {
    const neck = c.createLinearGradient(hx - .10 * H, top, hx + .10 * H, top);
    const palette = S.headPalette ?? DARK_HEAD;
    neck.addColorStop(0, palette[0]); neck.addColorStop(1, palette[2]);
    c.fillStyle = neck;
    rr(c, hx - .097 * H, hy + R - .095 * H, .194 * H, lift + .12 * H, .048 * H);
    c.fill();
  }
  // tay gần (trước thân) + bóng tay đè lên thân
  // LUẬT LỚP (người dùng 28/11): tay phía trước KHÔNG được để đầu che. Khi bàn tay đưa lên ngang ngực trở lên (gần mặt) → vẽ tay trước SAU đầu/tóc.
  const nearUp = near.h[1] < top + .45 * H;
  const nearInFront = nearUp || (Boolean(P.prop) && !propOnFar);
  const farUp = far.h[1] < top + .45 * H;
  const drawFarFront = () => {
    if (!P.farHidden) { hand(far, true, farMode, farDarkAmt); drawArm(far, farDarkAmt); }
  };
  const drawNear = () => {
    hand(near, false, nearMode);
    drawArm(near, false);
  };
  if (!S.softArm && (!hasTurn || absT > .35)) castOn(c, torso, k => armPath(k, near, .03 * H), 'rgba(10,8,25,.4)', .05 * H, .05 * H);
  if (frontArmZone && !farUp) drawFarFront();
  if (!nearInFront) drawNear();
  headBall(c, hx, hy, R, S.headPalette);
  const headTurn = P.headTurn !== undefined ? Math.max(-1, Math.min(1, P.headTurn)) : turn;
  const faceYaw = hasTurn ? ((P.look ?? .58) * headTurn + (P.gaze ?? 0)) : ((P.look ?? 0) * f);
  if (!P.back) face(c, hx, hy, R, { look: faceYaw, down: P.down || 0, expr: P.expr, blink: P.blink || 0, mouthOpen: P.mouthOpen, lash: S.lash, ink: S.faceInk, lid: S.headPalette?.[1], glasses: S.glasses, glassesCol: S.glassesCol, glassesChain: S.glassesChain, facialHair: S.facialHair, facialHairCol: S.facialHairCol });
  const drawFrontHair = c => {
    if (P.back) {
      // Góc sau lưng: phủ kín gáy/sau đầu theo đúng kiểu tóc, không vẽ mái/lưỡi trai ngược ra trước.
      if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, false);
      else if (S.hair === 'beanie') beanieHat(c, hx, hy, R, S.hairCol, S.hairUnder, hairDir, false);
      else if (S.hair === 'puffs') puffsHair(c, hx, hy, R, S.hairCol, false);
      else if (S.hair === 'cap') {
        c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy, R * 1.03, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, hx - R * .32, hy + R * .22, R * .64, R * .22, R * .08); c.fill();
      } else if (S.hair === 'bun') {
        c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy, R * 1.02, 0, Math.PI * 2); c.fill();
        bunHair(c, hx, hy, R, S.hairCol, hairDir);
      } else if (S.hair === 'short' || S.hair === 'parted') {
        c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy, R * 1.02, Math.PI * .88, Math.PI * 2.12);
        c.quadraticCurveTo(hx, hy + R * .55, hx - R * .98, hy + R * .28); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.15)'; ell(c, hx, hy - R * .55, R * .35, R * .1, 0); c.fill();
      } else if (S.hair === 'long') {
        // Góc sau lưng: tóc dài/sóng phủ kín đầu và buông tới ngang eo để lộ phần váy phía dưới.
        const drawBack = S.wavyHair ? wavyHairBack : longHairBack;
        c.save(); c.translate(hx, hy); c.scale(1, .84); c.translate(-hx, -hy);
        drawBack(c, hx, hy, R, S.hairCol, hairDir);
        c.restore();
        c.fillStyle = 'rgba(255,248,235,.12)'; ell(c, hx, hy - R * .65, R * .44, R * .12, 0); c.fill();
      } else if (S.hair === 'bob') {
        bobHair(c, hx, hy, R, S.hairCol, hairDir, null, true);
        c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy, R * 1.02, 0, Math.PI * 2); c.fill();
      }
      if (S.headAcc) headPhones(c, hx, hy, R, S.headAcc, headTurn, S.headAccCol);
      return;
    }
    if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, false);
    if (S.hair === 'cap') { c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy - .04 * H, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();
      crescent(c, k => { k.beginPath(); k.arc(hx, hy - .04 * H, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); k.closePath(); k.fill(); }, shadeHex(S.hairCol, -.2), .1 * H, 5);
      const capT = Math.abs(headTurn);
      c.fillStyle = shadeHex(S.hairCol, -.12);
      ell(c, hx + headTurn * R * .95, hy - mix(.155, .095, capT) * H, mix(R * .88, R * .62, capT), mix(R * .11, R * .12, capT), headTurn * .06); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, hx - headTurn * R * .25, hy - R * .74, R * .35, R * .08, -.3 * headTurn); c.fill(); }
    if (S.hair === 'short') { c.fillStyle = S.hairCol; c.beginPath(); c.moveTo(hx - R * 1.02, hy + R * .05); c.arc(hx, hy, R * 1.03, Math.PI * 1.0, Math.PI * 2.0); c.lineTo(hx + R * 1.02, hy - R * .1);
      c.quadraticCurveTo(hx + headTurn * R * .2, hy - R * .55, hx - headTurn * R * .7, hy - R * .25); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, hx - R * .2, hy - R * .75, R * .4, R * .08, -.2); c.fill(); }
    if (S.hair === 'beanie') beanieHat(c, hx, hy, R, S.hairCol, S.hairUnder, hairDir, false);
    if (S.hair === 'bun') bunHair(c, hx, hy, R, S.hairCol, hairDir);
    if (S.hair === 'bob') bobHair(c, hx, hy, R, S.hairCol, hairDir, S.clipCol, false);
    if (S.hair === 'parted') partedHair(c, hx, hy, R, S.hairCol, hairDir, S.hairStreak);
    if (S.hair === 'puffs') puffsHair(c, hx, hy, R, S.hairCol, false);
    if (S.hair === 'long') {
      if (S.wavyHair) wavyHairFront(c, hx, hy, R, S.hairCol, hairDir, S.clipCol);
      else longHairFront(c, hx, hy, R, S.hairCol, hairDir, S.clipCol);
    }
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
  const bentLift = P.prop && !propOnFar && dy < -.045 * H &&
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
  if (nearInFront && !(bentLift && propTarget === near)) drawNear();
  return { head: [hx, hy], R, near, far };
}
// TÓC DÀI GỢN SÓNG (Cleo): lớp SAU nằm sau thân (rủ xuống lưng, mép dưới gợn sóng) — không đè cổ/thân; lớp TRƯỚC: mái lệch phủ đỉnh đầu, lọn ôm thái dương dừng ngang má, kẹp tóc, vệt bóng
export { personBody, person };
