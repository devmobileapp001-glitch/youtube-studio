import { ell, rr, crescent, shadeHex, clamp01, mix, mulb } from '../core/canvas.js';
const DARK_HEAD = ['#45465b', '#222335', '#12131f'];
const CLEO_HEAD = ['#fffef9', '#f2ecf0', '#cec6d8'];
function headBall(c, x, y, R, palette = DARK_HEAD) {
  c.save();
  const isLight = palette === CLEO_HEAD || palette[1]?.startsWith('#f');
  const g = c.createRadialGradient(x - R * .28, y - R * .28, R * .06, x + R * .08, y + R * .08, R * 1.05);
  g.addColorStop(0, palette[0]);
  g.addColorStop(.52, palette[1]);
  g.addColorStop(1, palette[2]);
  c.fillStyle = g; ell(c, x, y, R, R); c.fill();
  // Viền sáng 3D sắc nét mặt đón sáng + ánh hắt nhẹ góc tối giúp đầu cầu tách khối rõ
  ell(c, x, y, R, R); c.clip();
  const lw = Math.max(1.1, R * .038);
  c.lineWidth = lw; c.lineCap = 'round';
  const rimG = c.createLinearGradient(x - R, y - R, x + R * .3, y + R * .3);
  rimG.addColorStop(0, isLight ? 'rgba(255,255,255,.72)' : 'rgba(255,246,228,.34)');
  rimG.addColorStop(.7, isLight ? 'rgba(255,255,255,.15)' : 'rgba(255,246,228,.08)');
  rimG.addColorStop(1, 'rgba(255,255,255,0)');
  c.strokeStyle = rimG;
  c.beginPath(); c.arc(x, y, R - lw * .45, Math.PI * .86, Math.PI * 1.72); c.stroke();
  if (isLight) {
    // Bóng mái tóc hắt mềm phía trán trên + ánh hồng cằm nhẹ giúp gương mặt có chiều sâu anime
    const bangSh = c.createLinearGradient(x, y - R, x, y - R * .15);
    bangSh.addColorStop(0, 'rgba(42, 30, 56, .18)');
    bangSh.addColorStop(.55, 'rgba(42, 30, 56, .06)');
    bangSh.addColorStop(1, 'rgba(42, 30, 56, 0)');
    c.fillStyle = bangSh;
    c.fillRect(x - R, y - R, R * 2, R * .9);
  } else {
    c.strokeStyle = 'rgba(150,180,245,.15)';
    c.lineWidth = Math.max(1, R * .026);
    c.beginPath(); c.arc(x, y, R - lw * .4, Math.PI * .06, Math.PI * .46); c.stroke();
  }
  c.restore();
}
function face(c, x, y, R, o) {   // mặt trắng trượt trên cầu: o.look (-1..1), o.down, o.expr, o.talking, o.browLift, o.blink (0..1)
  const ink = o.ink ?? '#f6f1e6', eyeFill = o.ink ? '#fffdfb' : ink;
  const lidCol = o.lid ?? (o.ink ? '#f7f4f0' : '#222335');
  const expr = o.expr || 'calm';
  const talking = !!o.talking || expr === 'talk';
  const browLift = o.browLift || 0;
  const yaw = Math.max(-1, Math.min(1, o.look || 0)), blink = clamp01(o.blink || 0);
  const fx = x + yaw * R * .38, fy = y + (o.down || 0) * R * .22;
  const isSeething = expr === 'seething' || expr === 'suppressed';
  const isAngry = expr === 'angry' || expr === 'furious' || expr === 'grit' || isSeething;
  const isScared = expr === 'scared' || expr === 'terrified';
  const isShock = expr === 'shock' || expr === 'gasp' || expr === 'surprised';
  const isJealous = expr === 'jealous' || expr === 'envious';
  const isWorried = expr === 'worried' || expr === 'nervous';
  const isSad = expr === 'sad' || expr === 'hurt';
  const isHappy = expr === 'happy' || expr === 'grin' || expr === 'laugh';
  const isWarm = isHappy || expr === 'smile' || expr === 'proud' || expr === 'confident' || expr === 'shy' || expr === 'blush';
  const isShy = expr === 'shy' || expr === 'blush';
  const isSkeptic = expr === 'skeptic' || expr === 'suspicious';
  const isBored = expr === 'bored' || expr === 'annoyed';
  const isSmirk = expr === 'smirk' || expr === 'proud' || expr === 'confident';

  for (const sd of [-1, 1]) {
    const farAmt = clamp01(-sd * yaw / .35);
    const sq = mix(1, .7, farAmt), sp = mix(1, .8, farAmt);
    const ex = fx + sd * R * .3 * sp, ey = fy - R * .02;
    if (blink > .68 || expr === 'laugh') {
      c.save(); c.strokeStyle = ink; c.lineWidth = R * (expr === 'laugh' ? .075 : .055); c.lineCap = 'round';
      const happyArc = isWarm;
      c.beginPath();
      c.moveTo(ex - R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.quadraticCurveTo(ex, ey + (happyArc ? -R * .11 : R * .09), ex + R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.stroke(); c.restore();
    } else {
      const eyeScaleY = isScared ? 1.22 : isShock ? 1.18 : isWorried ? 1.07 : isJealous ? .86 : isAngry ? .92 : 1.0;
      const eyeRy = R * .19 * eyeScaleY * mix(1, .22, blink);
      const pupilScale = isScared ? .56 : isShock ? .66 : isAngry ? .86 : 1.0;
      c.fillStyle = eyeFill; ell(c, ex, ey, R * .14 * sq, eyeRy); c.fill();
      if (o.ink) { c.strokeStyle = ink; c.lineWidth = R * .029; c.stroke(); }

      c.save(); ell(c, ex, ey, R * .14 * sq, eyeRy); c.clip();
      const sideGlance = isJealous ? (yaw >= 0 ? .06 : -.06) * R * sq : 0;
      const px = ex + yaw * R * .05 * sq + sideGlance;
      const py = ey + (isSmirk || isBored ? R * .025 : (o.down || 0) * R * .06);
      // Tròng mắt có chiều sâu sắc độ (iris gradient + con ngươi đậm + ánh phản quang đáy mắt kiểu anime)
      const irisRx = R * .092 * pupilScale * sq, irisRy = R * .128 * pupilScale;
      const irisG = c.createLinearGradient(px, py - irisRy, px, py + irisRy);
      if (o.lash) {
        irisG.addColorStop(0, '#231418');
        irisG.addColorStop(.55, '#4b2a26');
        irisG.addColorStop(1, '#7a483a');
      } else if (o.ink) {
        irisG.addColorStop(0, '#12182b');
        irisG.addColorStop(.55, '#253d6e');
        irisG.addColorStop(1, '#466ca8');
      } else {
        irisG.addColorStop(0, '#12131f');
        irisG.addColorStop(1, '#2a2c44');
      }
      c.fillStyle = irisG;
      ell(c, px, py, irisRx, irisRy); c.fill();
      // Con ngươi đậm ở tâm + ánh sáng phản xạ mảnh ở đáy tròng mắt
      c.fillStyle = '#0e0d18';
      ell(c, px, py - R * .005 * pupilScale, irisRx * .54, irisRy * .54); c.fill();
      if (o.ink) {
        c.fillStyle = o.lash ? 'rgba(255,222,198,.34)' : 'rgba(182,220,255,.32)';
        ell(c, px, py + irisRy * .48, irisRx * .55, irisRy * .22); c.fill();
      }
      // Bóng mí trên mảnh đổ vào tròng mắt
      c.fillStyle = 'rgba(20,16,32,.18)';
      c.fillRect(ex - R * .16, ey - eyeRy, R * .32, eyeRy * .28);
      // Main + secondary eye catchlight for lifelike eyes
      c.fillStyle = 'rgba(255,255,255,.96)';
      ell(c, px - R * .032 * pupilScale, py - R * .052 * pupilScale, R * .032 * pupilScale, R * .038 * pupilScale); c.fill();
      c.fillStyle = 'rgba(255,255,255,.62)';
      ell(c, px + R * .030 * pupilScale, py + R * .044 * pupilScale, R * .015 * pupilScale, R * .017 * pupilScale); c.fill();
      // Sad glistening lower tear sheen
      if (isSad || isScared) {
        c.fillStyle = 'rgba(210,238,255,.65)';
        ell(c, ex, ey + eyeRy * .72, R * .11 * sq, R * .045); c.fill();
      }
      // Expressive upper eyelids
      if (isSmirk || isBored || isJealous || (isSkeptic && sd < 0)) {
        const drop = isBored ? .01 : isJealous ? .00 : isSkeptic ? -.02 : -.04;
        c.fillStyle = lidCol;
        c.fillRect(ex - R * .22, ey - R * .26, R * .44, R * (.22 + drop));
      } else if (isAngry) {
        // Angled V-lid cutting across inner upper eye
        c.fillStyle = lidCol;
        c.beginPath();
        c.moveTo(ex - R * .22, ey - R * .26);
        c.lineTo(ex + R * .22, ey - R * .26);
        c.lineTo(ex + R * .22, ey + (sd < 0 ? -R * .03 : -R * .14));
        c.lineTo(ex - R * .22, ey + (sd < 0 ? -R * .14 : -R * .03));
        c.closePath(); c.fill();
      } else if (isHappy && !talking) {
        // Gentle smiling lower-cheek lift
        c.fillStyle = lidCol;
        c.beginPath();
        c.ellipse(ex, ey + eyeRy * 1.18, R * .18 * sq, R * .09, 0, Math.PI, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    if (o.lash && blink <= .68) { c.save(); c.strokeStyle = ink; c.lineWidth = R * .035; c.lineCap = 'round'; const ox = ex + sd * R * .1 * sq, oy = ey - R * .14;   // mi cong vểnh ra ngoài
      for (const k of [0, 1]) { c.beginPath(); c.moveTo(ox - sd * R * .02 * k, oy + R * .02 * k); c.quadraticCurveTo(ox + sd * R * .07, oy - R * .02 + R * .03 * k, ox + sd * R * (.1 + .02 * k), oy - R * .08 + R * .05 * k); c.stroke(); } c.restore();
      c.fillStyle = isShy ? 'rgba(255,110,150,.52)' : 'rgba(255,140,170,.28)'; ell(c, ex + sd * R * .04, ey + R * .25, R * (isShy ? .15 : .11) * sq, R * (isShy ? .075 : .055)); c.fill();
    } else if (isShy) {
      // Soft blush even on characters without lashes (e.g. Bo)
      c.fillStyle = 'rgba(255,120,145,.38)'; ell(c, ex + sd * R * .03, ey + R * .24, R * .13 * sq, R * .065); c.fill();
    }
    // Expressive eyebrows with speech browLift & asymmetric acting
    c.strokeStyle = ink; c.lineWidth = R * (isAngry ? .082 : .07); c.lineCap = 'round'; c.beginPath();
    let by = ey - R * (.30 - .05 * blink + browLift);
    let inner = 0, outer = R * .02;
    if (isScared) { by -= R * .08; inner = -R * .11; outer = R * .05; }
    else if (isShock) { by -= R * .07; inner = -R * .04; outer = -R * .01; }
    else if (isWorried || isShy) { inner = -R * .085; outer = R * .035; }
    else if (isSad) { inner = -R * .075; outer = R * .075; }
    else if (isJealous) { by += R * .035; inner = R * .08; outer = R * .01; }
    else if (isAngry) { by += R * .04; inner = R * .10; outer = -R * .03; }
    else if (isSkeptic) {
      if (sd > 0) { by -= R * .06; inner = -R * .02; outer = -R * .03; }
      else { by += R * .03; inner = R * .03; outer = R * .01; }
    } else if (isSmirk) {
      if (sd > 0) { by -= R * .035; inner = R * .02; outer = -R * .03; }
      else { by += R * .02; inner = R * .05; outer = R * .01; }
    } else if (isBored) { by += R * .04; inner = R * .01; outer = R * .01; }
    else if (isWarm) { by -= R * .025; inner = -R * .02; outer = R * .01; }
    if (sd < 0) {
      c.moveTo(ex - R * .135 * sq, by + outer);
      c.quadraticCurveTo(ex, by + (inner + outer) * .4 - (isShock || isScared || isWarm ? R * .03 : 0), ex + R * .125 * sq, by + inner);
    } else {
      c.moveTo(ex - R * .125 * sq, by + inner);
      c.quadraticCurveTo(ex, by + (inner + outer) * .4 - (isShock || isScared || isWarm ? R * .03 : 0), ex + R * .135 * sq, by + outer);
    }
    c.stroke();
  }
  if (o.glasses) {
    const gCol = o.glassesCol ?? '#e6c37a', bridgeY = fy - R * .04;
    const eyePos = sd => {
      const farAmt = clamp01(-sd * yaw / .35);
      const sq = mix(1, .7, farAmt), sp = mix(1, .8, farAmt);
      return [fx + sd * R * .3 * sp, fy - R * .02, sq];
    };
    const [lx, ly, lsq] = eyePos(-1), [rx, ry, rsq] = eyePos(1);
    const rw = o.glasses === 'round' ? R * .21 : R * .22, rh = o.glasses === 'round' ? R * .21 : R * .21;
    c.save(); c.strokeStyle = gCol; c.lineWidth = Math.max(1.4, R * .036); c.lineJoin = 'round';
    for (const [gx, gy, gsq] of [[lx, ly, lsq], [rx, ry, rsq]]) {
      c.fillStyle = 'rgba(255,255,255,.08)';
      if (o.glasses === 'round') ell(c, gx, gy, rw * gsq, rh);
      else rr(c, gx - rw * gsq, gy - rh, rw * 2 * gsq, rh * 2, R * .05);
      c.fill(); c.stroke();
    }
    c.beginPath(); c.moveTo(lx + rw * lsq, bridgeY); c.lineTo(rx - rw * rsq, bridgeY); c.stroke();
    if (o.glassesChain) {
      c.strokeStyle = o.glassesChain; c.lineWidth = Math.max(1, R * .02);
      for (const [gx, gy, gsq, sd] of [[lx, ly, lsq, -1], [rx, ry, rsq, 1]]) {
        const tx = gx + sd * rw * gsq, ty = gy + R * .03;
        c.beginPath(); c.moveTo(tx, ty);
        c.quadraticCurveTo(tx + sd * R * .16, ty + R * .34, tx + sd * R * .06, ty + R * .66);
        c.stroke();
      }
    }
    c.restore();
  }
  const mx = fx + yaw * R * .05, my = fy + R * .38;
  if (o.facialHair === 'beard') {
    c.save(); ell(c, x, y, R * 1.005, R * 1.005); c.clip();
    c.fillStyle = o.facialHairCol ?? '#593b28';
    ell(c, fx - yaw * R * .04, fy + R * .68, R * .82, R * .44); c.fill();
    c.restore();
  }
  c.strokeStyle = ink; c.lineWidth = R * .05; c.lineCap = 'round'; c.beginPath();
  if (talking) {
    // Emotion-aware talking mouth: preserves character mood while speaking!
    const open = clamp01(o.mouthOpen ?? .6);
    if (isWarm) {
      c.fillStyle = ink;
      const mw = R * mix(.11, .16, open), mh = R * mix(.04, .14, open);
      c.beginPath();
      c.moveTo(mx - mw, my - R * .03);
      c.quadraticCurveTo(mx, my - R * .01, mx + mw, my - R * .03);
      c.quadraticCurveTo(mx + mw * .85, my + mh, mx, my + mh);
      c.quadraticCurveTo(mx - mw * .85, my + mh, mx - mw, my - R * .03);
      c.closePath(); c.fill();
    } else if (isSeething) {
      // Forced tight clenched-teeth mouth while seething & trying to talk politely
      c.save();
      const gw = R * mix(.20, .25, open), gh = R * mix(.085, .125, open);
      c.fillStyle = ink; rr(c, mx - gw * .5, my - gh * .5, gw, gh, gh * .42); c.fill();
      c.strokeStyle = lidCol; c.lineWidth = Math.max(1, R * .018);
      for (let k = 1; k <= 4; k++) { const tx = mx - gw * .5 + (k / 5) * gw; c.beginPath(); c.moveTo(tx, my - gh * .42); c.lineTo(tx, my + gh * .42); c.stroke(); }
      c.restore();
    } else if (isAngry) {
      c.fillStyle = ink;
      const mw = R * mix(.10, .16, open), mh = R * mix(.04, .12, open);
      c.beginPath();
      c.moveTo(mx - mw, my + R * .04);
      c.quadraticCurveTo(mx, my - mh * .65, mx + mw, my + R * .04);
      c.quadraticCurveTo(mx, my + mh * .85, mx - mw, my + R * .04);
      c.closePath(); c.fill();
    } else if (isWorried || isSad || isScared || isJealous) {
      c.fillStyle = ink;
      const mw = R * mix(.07, .12, open), mh = R * mix(.035, isScared ? .11 : .085, open);
      c.beginPath();
      c.moveTo(mx - mw, my + R * .035);
      c.quadraticCurveTo(mx, my - mh * .5, mx + mw, my + R * .035);
      c.quadraticCurveTo(mx, my + mh * .75, mx - mw, my + R * .035);
      c.closePath(); c.fill();
    } else if (isShock) {
      c.fillStyle = ink;
      ell(c, mx, my + R * .015, R * mix(.06, .095, open), R * mix(.06, .115, open)); c.fill();
    } else {
      c.fillStyle = ink;
      ell(c, mx, my, mix(.065, .115, open) * R, mix(.022, .078, open) * R); c.fill();
    }
  } else if (isSeething) {
    // Tức giận nhưng không thể làm gì: cắn chặt răng cười gượng/nuốt cục tức
    c.save();
    const gw = R * .25, gh = R * .105;
    c.fillStyle = ink; rr(c, mx - gw * .5, my - gh * .5, gw, gh, gh * .44); c.fill();
    c.strokeStyle = lidCol; c.lineWidth = Math.max(1, R * .018);
    for (let k = 1; k <= 4; k++) { const tx = mx - gw * .5 + (k / 5) * gw; c.beginPath(); c.moveTo(tx, my - gh * .42); c.lineTo(tx, my + gh * .42); c.stroke(); }
    c.restore();
  } else if (isScared) {
    // Miệng há run sợ hãi
    c.save(); c.fillStyle = ink;
    ell(c, mx, my + R * .03, R * .075, R * .115); c.fill();
    c.restore();
  } else if (isJealous) {
    // Miệng bĩu ghen tỵ nhếch lệch
    c.moveTo(mx - R * .12, my + R * .04);
    c.quadraticCurveTo(mx - R * .02, my - R * .03, mx + R * .11, my + R * .015);
    c.stroke();
  } else if (isWorried) {
    c.moveTo(mx - R * .12, my + R * .02); c.quadraticCurveTo(mx - R * .06, my - R * .04, mx, my + R * .01); c.quadraticCurveTo(mx + R * .06, my + R * .05, mx + R * .12, my - R * .01); c.stroke();
  } else if (isSad) {
    c.moveTo(mx - R * .11, my + R * .05); c.quadraticCurveTo(mx, my - R * .05, mx + R * .11, my + R * .05); c.stroke();
  } else if (expr === 'angry' || expr === 'furious') {
    c.moveTo(mx - R * .13, my + R * .055); c.quadraticCurveTo(mx, my - R * .075, mx + R * .13, my + R * .055); c.stroke();
  } else if (expr === 'happy' || expr === 'grin') {
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(mx - R * .15, my - R * .03);
    c.lineTo(mx + R * .15, my - R * .03);
    c.quadraticCurveTo(mx + R * .14, my + R * .15, mx, my + R * .15);
    c.quadraticCurveTo(mx - R * .14, my + R * .15, mx - R * .15, my - R * .03);
    c.closePath(); c.fill();
  } else if (expr === 'smile' || expr === 'proud' || expr === 'confident') {
    c.moveTo(mx - R * .14, my - R * .03);
    c.quadraticCurveTo(mx, my + R * .12, mx + R * .14, my - R * .03);
    c.stroke();
  } else if (isShy) {
    c.moveTo(mx - R * .09, my - R * .01);
    c.quadraticCurveTo(mx, my + R * .075, mx + R * .09, my - R * .01);
    c.stroke();
  } else if (expr === 'smirk') {
    const sm = Math.max(-1, Math.min(1, yaw / .25)), pos = Math.max(0, sm), neg = Math.max(0, -sm);
    c.moveTo(mx - R * (.11 + .03 * neg - .01 * pos), my + R * (.02 * pos - .05 * neg));
    c.quadraticCurveTo(mx + R * .02 * sm, my + R * .065, mx + R * (.11 + .03 * pos - .01 * neg), my + R * (.02 * neg - .05 * pos));
    c.stroke();
  } else if (isSkeptic) {
    c.moveTo(mx - R * .10, my + R * .02); c.lineTo(mx + R * .10, my - R * .025); c.stroke();
  } else if (expr === 'laugh') {
    c.save(); c.fillStyle = ink;
    c.beginPath();
    c.moveTo(mx - R * .17, my - R * .03);
    c.lineTo(mx + R * .17, my - R * .03);
    c.quadraticCurveTo(mx, my + R * .22, mx - R * .17, my - R * .03);
    c.closePath(); c.fill(); c.restore();
  } else if (expr === 'grit') {
    c.save();
    const gw = R * .24, gh = R * .11;
    c.fillStyle = ink;
    rr(c, mx - gw * .5, my - gh * .5, gw, gh, gh * .45); c.fill();
    c.strokeStyle = o.lid ?? '#1b1a2c'; c.lineWidth = Math.max(1, R * .018);
    for (let k = 1; k <= 4; k++) {
      const tx = mx - gw * .5 + (k / 5) * gw;
      c.beginPath(); c.moveTo(tx, my - gh * .44); c.lineTo(tx, my + gh * .44); c.stroke();
    }
    c.restore();
  } else if (isShock) {
    c.save(); c.fillStyle = ink;
    ell(c, mx, my + R * .02, R * .085, R * .105); c.fill();
    c.restore();
  } else if (isBored) {
    c.moveTo(mx - R * .09, my + R * .015); c.lineTo(mx + R * .09, my + R * .015); c.stroke();
  } else {
    c.moveTo(mx - R * .08, my); c.quadraticCurveTo(mx, my + R * .025, mx + R * .08, my); c.stroke();
  }
  if (o.facialHair === 'mustache') {
    const mSq = mix(1, .84, Math.abs(yaw)), my0 = my - R * .115;
    c.save(); c.fillStyle = o.facialHairCol ?? '#593b28';
    c.beginPath();
    c.moveTo(mx - R * .22 * mSq, my0 + R * .06);
    c.quadraticCurveTo(mx - R * .11 * mSq, my0 - R * .07, mx, my0 - R * .01);
    c.quadraticCurveTo(mx + R * .11 * mSq, my0 - R * .07, mx + R * .22 * mSq, my0 + R * .06);
    c.quadraticCurveTo(mx + R * .08 * mSq, my0 + R * .01, mx, my0 + R * .04);
    c.quadraticCurveTo(mx - R * .08 * mSq, my0 + R * .01, mx - R * .22 * mSq, my0 + R * .06);
    c.closePath(); c.fill(); c.restore();
  }
}
function sweat(c, x, y, s) { c.fillStyle = '#cfeaff'; c.beginPath(); c.moveTo(x, y - 30 * s); c.quadraticCurveTo(x + 20 * s, y + 6 * s, x, y + 14 * s); c.quadraticCurveTo(x - 20 * s, y + 6 * s, x, y - 30 * s); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; ell(c, x - 5 * s, y, 4 * s, 6 * s); c.fill(); }
// găng: lòng bàn tay + 4 ngón mập, kẽ ngón sáng mảnh
function longHairBack(c, x, y, R, col, f) {
  const P = new Path2D(), bot = y + R * 2.25; P.moveTo(x - R * 1.05, y - R * .1); P.bezierCurveTo(x - R * 1.35, y + R * .9, x - R * 1.25, y + R * 1.7, x - R * 1.2, bot);
  for (let i = 0; i < 5; i++) { const a = x - R * 1.2 + i * R * 2.4 / 5, b = a + R * 2.4 / 5; P.quadraticCurveTo((a + b) / 2, bot + R * (i % 2 ? .08 : .22), b, bot - R * (i % 2 ? .02 : 0)); }
  P.bezierCurveTo(x + R * 1.25, y + R * 1.7, x + R * 1.35, y + R * .9, x + R * 1.05, y - R * .1); P.closePath();
  c.fillStyle = col; c.fill(P); crescent(c, k => k.fill(P), shadeHex(col, -.3), R * .3, 10);
  c.save(); c.clip(P); c.strokeStyle = shadeHex(col, .25); c.globalAlpha = .45; c.lineWidth = R * .05; c.lineCap = 'round';
  for (const k of [-.7, -.3, .3, .7]) { c.beginPath(); c.moveTo(x + k * R, y + R * .4); c.bezierCurveTo(x + k * R * 1.25, y + R * 1.1, x + k * R * .9, y + R * 1.6, x + k * R * 1.15, bot - R * .1); c.stroke(); } c.restore();
}
function wavyHairBack(c, x, y, R, col, f) {
  c.save(); c.translate(x, y); c.scale(-f * R * .84, R * .95);
  const mass = new Path2D(`M -1.02,-1.02
    C -1.68,-.81 -1.84,-.11 -1.49,.36 C -1.31,.67 -1.93,.93 -1.83,1.42
    C -1.77,1.77 -1.40,1.87 -1.63,2.20 C -2.06,2.79 -1.91,3.32 -1.57,3.44
    C -1.35,3.53 -1.23,3.38 -1.08,3.29 C -.96,3.60 -.69,3.60 -.51,3.42
    C -.21,3.81 .06,3.45 .26,3.49 C .52,3.73 .79,3.73 .98,3.47
    C 1.17,3.75 1.50,3.68 1.53,3.48 C 1.93,3.58 2.14,3.22 1.86,2.87
    C 1.67,2.62 1.72,2.48 1.95,2.26 C 2.23,1.95 2.05,1.61 1.73,1.36
    C 1.42,1.06 1.74,.92 1.67,.56 C 1.62,.34 1.40,.18 1.46,-.08
    C 1.56,-.47 1.21,-.89 .90,-1.07
    C .38,-1.46 -.42,-1.46 -1.02,-1.02 Z`);
  const base = c.createLinearGradient(-1.9, -.4, 1.9, .9);
  base.addColorStop(0, shadeHex(col, .06)); base.addColorStop(.47, shadeHex(col, -.40));
  base.addColorStop(.74, shadeHex(col, -.26)); base.addColorStop(1, shadeHex(col, .05));
  c.fillStyle = base; c.fill(mass); c.clip(mass);

  // Lọn to có lõi sáng và đầu thu nhọn, xếp từ trong ra ngoài với độ dài khác nhau.
  const ribbon = new Path2D(`M -.12,-.93 C .48,-.72 .57,-.16 .39,.18
    C .10,.64 -.15,.92 .28,1.34 C .65,1.70 .59,1.94 .33,2.24
    C .00,2.63 .51,2.86 .44,3.22 C .40,3.45 .17,3.58 -.04,3.47
    C .24,3.47 .28,3.19 .09,2.96 C -.25,2.58 -.26,2.39 -.02,2.08
    C .22,1.78 .24,1.65 -.07,1.38 C -.56,.93 -.29,.63 -.02,.24
    C .21,-.11 .15,-.55 -.12,-.93 Z`);
  const strand = new Path2D(`M .04,-.83 C .48,-.53 .43,-.12 .29,.14
    C .02,.60 -.24,.87 .19,1.31 C .54,1.68 .49,1.90 .24,2.22
    C -.05,2.59 .37,2.83 .33,3.18 C .31,3.33 .24,3.45 .08,3.48`);
  for (const [side, offset, drop, scale, tone] of [
    [-1,.68,.12,.96,-.12], [1,.72,.12,1,-.14],
    [-1,1.26,.04,.97,.07], [1,1.48,.03,1.02,-.02],
    [-1,1.04,.18,.95,.01], [1,1.13,.34,.91,.10],
    [-1,1.54,.24,.88,.13], [1,1.66,.32,.86,.13],
  ]) {
    c.save(); c.scale(side, 1); c.translate(offset, drop); c.scale(.78, scale);
    const gloss = c.createLinearGradient(-.36, 0, .55, .08);
    gloss.addColorStop(0, shadeHex(col, -.32 + tone));
    gloss.addColorStop(.46, shadeHex(col, .10 + tone));
    gloss.addColorStop(1, shadeHex(col, -.22 + tone));
    c.fillStyle = gloss; c.fill(ribbon); c.clip(ribbon);
    c.strokeStyle = 'rgba(244,175,134,.29)'; c.lineCap = 'round'; c.lineWidth = .037; c.stroke(strand);
    c.translate(-.053, .035); c.strokeStyle = 'rgba(255,209,167,.19)'; c.lineWidth = .014; c.stroke(strand);
    c.restore();
  }
  c.restore();
}

function wavyHairFront(c, x, y, R, col, f, clip) {
  c.save(); c.translate(x, y); c.scale(-f * R * .92, R * .96);
  const left = new Path2D(`M .34,-1.45 C .29,-1.89 -.58,-1.72 -1.10,-1.28
    C -1.49,-.97 -1.49,-.54 -1.65,-.18 C -1.83,.26 -1.67,.57 -1.34,.73
    C -1.57,.42 -1.42,.15 -1.21,-.07 C -.89,-.39 -.84,-.72 -.59,-.89
    C -.34,-1.05 -.06,-.97 .12,-.87 C .03,-1.11 .25,-1.22 .34,-1.45 Z`);
  const right = new Path2D(`M .12,-.87 C -.06,-1.08 .19,-1.40 .34,-1.45
    C .65,-1.60 1.13,-1.26 1.35,-.92 C 1.72,-.43 1.56,.07 1.34,.22
    C 1.19,.31 .99,.24 .82,.08 C .57,-.15 .40,-.70 .12,-.87 Z`);
  for (const [shape, edge] of [[left, -1], [right, 1]]) {
    const gloss = c.createLinearGradient(0, -1.55, edge * 1.18, .26);
    gloss.addColorStop(0, shadeHex(col, .11));
    gloss.addColorStop(.43, shadeHex(col, .22));
    gloss.addColorStop(.75, col);
    gloss.addColorStop(1, shadeHex(col, -.32));
    c.fillStyle = gloss; c.fill(shape);
    c.save(); c.clip(shape); c.lineCap = 'round';
    for (let row = 0; row < 6; row++) {
      const gap = row * .119;
      c.beginPath();
      if (edge < 0) {
        c.moveTo(.28 - gap * .28, -1.46 + gap);
        c.bezierCurveTo(.04 - gap * .34, -1.93 + gap, -.89, -1.51 + gap * .49, -1.29, -.80 + gap * .42);
        c.bezierCurveTo(-1.46, -.48 + gap * .34, -1.78 + gap * .45, -.03 + gap * .62, -1.43 + gap * .2, .36 + gap * .41);
      } else {
        c.moveTo(.30 - gap * .28, -1.45 + gap * .82);
        c.bezierCurveTo(.67, -1.58 + gap * .46, .88 - gap * .42, -.89 + gap * .77, 1.15 - gap * .25, -.77 + gap * 1.36);
        c.bezierCurveTo(1.30, -.68 + gap * 1.45, 1.48, -.50 + gap * 1.05, 1.57, -.83 + gap * .98);
      }
      c.strokeStyle = 'rgba(47,23,18,.44)'; c.lineWidth = .041; c.stroke();
      c.save(); c.translate(edge * -.018, -.038);
      c.strokeStyle = 'rgba(255,190,152,.32)'; c.lineWidth = .019; c.stroke(); c.restore();
    }
    c.restore();
  }

  // Lọn mảnh rơi cạnh má, nối với mái ở thái dương.
  const curl = new Path2D(`M .54,-.42 C .70,-.24 .71,-.01 .83,.21
    C 1.02,.59 .86,.71 .69,.75 C .87,.66 .90,.52 .76,.23
    C .65,.01 .62,-.23 .49,-.37 Z`);
  c.fillStyle = shadeHex(col, -.12); c.fill(curl);
  if (clip) {
    const cx = .98, cy = -1.01;
    for (let petal = 0; petal < 5; petal++) {
      const a = petal / 5 * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * .112, py = cy + Math.sin(a) * .112;
      c.fillStyle = shadeHex(clip, -.22); ell(c, px, py + .035, .089, .101, a + Math.PI / 2); c.fill();
      c.fillStyle = clip; ell(c, px, py, .087, .101, a + Math.PI / 2); c.fill();
    }
    c.fillStyle = '#ffe28a'; ell(c, cx, cy, .062, .062); c.fill();
  }
  c.restore();
}
function longHairFront(c, x, y, R, col, f, clip) {
  const P = new Path2D(); P.moveTo(x - R * 1.05, y + R * .2); P.arc(x, y - R * .02, R * 1.06, Math.PI * 1.03, Math.PI * 1.97);
  P.lineTo(x + R * 1.05, y + R * .2);
  P.quadraticCurveTo(x + R * .95, y - R * .25, x + f * R * .55, y - R * .55);
  P.quadraticCurveTo(x - f * R * .1, y - R * .3, x - f * R * .55, y - R * .48);
  P.quadraticCurveTo(x - R * .95, y - R * .35, x - R * 1.05, y + R * .2); P.closePath();
  c.fillStyle = col; c.fill(P); crescent(c, k => k.fill(P), shadeHex(col, -.25), R * .15, 6);
  for (const sd of [-1, 1]) { const L = new Path2D(); L.moveTo(x + sd * R * .88, y - R * .45); L.bezierCurveTo(x + sd * R * 1.12, y - R * .1, x + sd * R * 1.08, y + R * .3, x + sd * R * .98, y + R * .55);   // lọn ôm thái dương, dừng ngang má
    L.bezierCurveTo(x + sd * R * .9, y + R * .25, x + sd * R * .86, y - R * .1, x + sd * R * .7, y - R * .5); L.closePath(); c.fillStyle = col; c.fill(L); }
  c.save(); c.globalAlpha = .55; c.strokeStyle = shadeHex(col, .45); c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath(); c.arc(x - f * R * .1, y - R * .05, R * .85, Math.PI * 1.2, Math.PI * 1.5); c.stroke(); c.restore();   // vệt bóng
  if (clip) { const cx2 = x - f * R * .62, cy2 = y - R * .62; c.fillStyle = clip; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; ell(c, cx2 + Math.cos(a) * R * .09, cy2 + Math.sin(a) * R * .09, R * .08, R * .06); c.fill(); } c.fillStyle = '#ffe28a'; ell(c, cx2, cy2, R * .05, R * .05); c.fill(); }   // kẹp hoa
}
function afro(c, x, y, R, col, back) {   // đám mây cục tròn rộng ≈2× mặt, lọn chữ C sáng/tối
  if (back) { c.fillStyle = col; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rx = R * 1.05, ry = R * 1.0; ell(c, x + Math.cos(a) * rx, y - R * .25 + Math.sin(a) * ry * .85, R * .42, R * .42); c.fill(); } ell(c, x, y - R * .25, R * 1.15, R * .95); c.fill();
    crescent(c, k => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.beginPath(); k.ellipse(x + Math.cos(a) * R * 1.05, y - R * .15 + Math.sin(a) * R, R * .42, R * .42, 0, 0, Math.PI * 2); k.fill(); } k.beginPath(); k.ellipse(x, y - R * .15, R * 1.15, R * 1.05, 0, 0, Math.PI * 2); k.fill(); }, shadeHex(col, -.25), R * .25, 8);
    return; }
  // mái trước + lọn
  c.fillStyle = col; for (let i = 0; i < 6; i++) { const a = Math.PI * (1.08 + i * .17); ell(c, x + Math.cos(a) * R * .85, y - R * .1 + Math.sin(a) * R * .8, R * .3, R * .28); c.fill(); }
  c.lineWidth = R * .045; c.lineCap = 'round'; const R2 = mulb(3);
  for (let i = 0; i < 16; i++) { const a = R2() * Math.PI * 2, d = R * (.78 + R2() * .48), px = x + Math.cos(a) * d * 1.05, py = y - R * .24 + Math.sin(a) * d * .95; if (Math.hypot(px - x, py - y) < R * .98 && py > y - R * .55) continue;
    c.strokeStyle = i % 3 ? shadeHex(col, .35) : shadeHex(col, -.28); c.save(); c.globalAlpha = .55; c.beginPath(); c.arc(px, py, R * .13, Math.PI * .9, Math.PI * 2.1); c.stroke(); c.restore(); }
}
// Các kiểu tóc & mũ đa dạng (phân tích từ videomau2.mp4)
function beanieHat(c, x, y, R, col, hairUnder, f, back) {
  if (back) {
    if (!hairUnder) return;
    c.save(); c.fillStyle = hairUnder;
    ell(c, x - f * R * .72, y + R * .25, R * .34, R * .52, f * .18); c.fill();
    c.restore(); return;
  }
  c.save();
  const dome = new Path2D();
  dome.moveTo(x - R * 1.03, y - R * .28);
  dome.bezierCurveTo(x - R * 1.04, y - R * 1.28, x + R * 1.04, y - R * 1.28, x + R * 1.03, y - R * .28);
  dome.closePath();
  const domeGrad = c.createLinearGradient(x - R, y - R * 1.1, x + R, y - R * .2);
  domeGrad.addColorStop(0, shadeHex(col, .16));
  domeGrad.addColorStop(.55, col);
  domeGrad.addColorStop(1, shadeHex(col, -.28));
  c.fillStyle = domeGrad; c.fill(dome);
  c.save(); c.clip(dome);
  c.strokeStyle = 'rgba(255,248,232,.26)'; c.lineWidth = Math.max(1.1, R * .035); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - R * .92, y - R * .48); c.quadraticCurveTo(x - R * .55, y - R * 1.12, x + R * .18, y - R * 1.05); c.stroke();
  c.restore();
  // Vành mũ đan gân 3D
  const brimG = c.createLinearGradient(x - R, 0, x + R, 0);
  brimG.addColorStop(0, shadeHex(col, .20));
  brimG.addColorStop(.5, shadeHex(col, .08));
  brimG.addColorStop(1, shadeHex(col, -.22));
  c.fillStyle = brimG;
  rr(c, x - R * 1.06, y - R * .48, R * 2.12, R * .30, R * .12); c.fill();
  c.strokeStyle = shadeHex(col, -.32); c.lineWidth = Math.max(1.2, R * .03); c.lineCap = 'round';
  for (let i = -5; i <= 5; i++) {
    const rx = x + i * R * .18;
    c.beginPath(); c.moveTo(rx, y - R * .43); c.lineTo(rx, y - R * .23); c.stroke();
  }
  if (hairUnder) {
    c.fillStyle = hairUnder;
    ell(c, x - f * R * .82, y + R * .02, R * .22, R * .36, f * .22); c.fill();
  }
  c.restore();
}
function bunHair(c, x, y, R, col, f) {
  c.save();
  // Búi tròn đỉnh đầu
  const bx = x - f * R * .18, by = y - R * 1.14;
  c.fillStyle = shadeHex(col, -.12); ell(c, bx, by, R * .42, R * .36); c.fill();
  c.fillStyle = col; ell(c, bx - R * .04, by - R * .03, R * .36, R * .30); c.fill();
  // Chỏm mái ôm trán
  const cap = new Path2D();
  cap.moveTo(x - R * 1.02, y - R * .15);
  cap.arc(x, y, R * 1.03, Math.PI * 1.05, Math.PI * 1.95);
  cap.quadraticCurveTo(x + f * R * .2, y - R * .52, x - f * R * .8, y - R * .28);
  cap.closePath();
  c.fillStyle = col; c.fill(cap);
  crescent(c, k => k.fill(cap), shadeHex(col, -.26), R * .16, 5);
  c.strokeStyle = 'rgba(255,255,255,.24)'; c.lineWidth = R * .05; c.lineCap = 'round';
  c.beginPath(); c.arc(bx, by, R * .22, Math.PI * 1.15, Math.PI * 1.75); c.stroke();
  c.restore();
}
function bobHair(c, x, y, R, col, f, clip, back) {
  if (back) {
    c.save();
    const mass = new Path2D();
    mass.moveTo(x - R * 1.08, y - R * .1);
    mass.quadraticCurveTo(x - R * 1.22, y + R * .7, x - R * 1.04, y + R * 1.08);
    mass.quadraticCurveTo(x, y + R * 1.18, x + R * 1.04, y + R * 1.08);
    mass.quadraticCurveTo(x + R * 1.22, y + R * .7, x + R * 1.08, y - R * .1);
    mass.closePath();
    c.fillStyle = shadeHex(col, -.16); c.fill(mass);
    c.restore(); return;
  }
  c.save();
  const top = new Path2D();
  top.moveTo(x - R * 1.04, y + R * .08);
  top.arc(x, y - R * .02, R * 1.06, Math.PI * 1.02, Math.PI * 1.98);
  top.quadraticCurveTo(x + R * 1.16, y + R * .52, x + R * .96, y + R * .92);
  top.quadraticCurveTo(x + R * .88, y + R * .42, x + R * .82, y - R * .30);
  top.lineTo(x + R * .58, y - R * .44); top.lineTo(x, y - R * .36); top.lineTo(x - R * .58, y - R * .44);
  top.lineTo(x - R * .82, y - R * .30);
  top.quadraticCurveTo(x - R * .88, y + R * .42, x - R * .96, y + R * .92);
  top.quadraticCurveTo(x - R * 1.16, y + R * .52, x - R * 1.04, y + R * .08);
  top.closePath();
  c.fillStyle = col; c.fill(top);
  c.save(); c.clip(top);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = R * .04; c.lineCap = 'round';
  for (const s of [-.45, -.15, .15, .45]) {
    c.beginPath(); c.moveTo(x + s * R, y - R * .92); c.quadraticCurveTo(x + s * R * 1.1, y - R * .55, x + s * R, y - R * .28); c.stroke();
  }
  c.restore();
  if (clip) {
    c.strokeStyle = clip; c.lineWidth = R * .08; c.lineCap = 'round';
    const cx0 = x - f * R * .72, cy0 = y - R * .48;
    c.beginPath(); c.moveTo(cx0 - f * R * .14, cy0 - R * .08); c.lineTo(cx0 + f * R * .12, cy0 + R * .06); c.stroke();
  }
  c.restore();
}
function partedHair(c, x, y, R, col, f, streak) {
  c.save();
  const p = new Path2D();
  p.moveTo(x - R * 1.02, y - R * .05);
  p.bezierCurveTo(x - R * 1.06, y - R * 1.18, x + R * 1.06, y - R * 1.24, x + R * 1.02, y - R * .05);
  p.quadraticCurveTo(x + f * R * .55, y - R * .38, x + f * R * .05, y - R * .46);
  p.quadraticCurveTo(x - f * R * .45, y - R * .36, x - R * 1.02, y - R * .05);
  p.closePath();
  const hg = c.createLinearGradient(x - R, y - R * 1.1, x + R, y - R * .2);
  hg.addColorStop(0, shadeHex(col, .16)); hg.addColorStop(.55, col); hg.addColorStop(1, shadeHex(col, -.28));
  c.fillStyle = hg; c.fill(p);
  c.save(); c.clip(p);
  c.strokeStyle = 'rgba(255,248,232,.25)'; c.lineWidth = Math.max(1.1, R * .035); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - R * .92, y - R * .35); c.quadraticCurveTo(x - R * .45, y - R * 1.08, x + R * .25, y - R * .98); c.stroke();
  c.restore();
  c.strokeStyle = streak ? 'rgba(255,255,255,.72)' : 'rgba(255,255,255,.28)';
  c.lineWidth = streak ? R * .09 : R * .05; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + f * R * .18, y - R * .88); c.quadraticCurveTo(x + f * R * .08, y - R * .66, x - f * R * .04, y - R * .50); c.stroke();
  c.restore();
}
function puffsHair(c, x, y, R, col, back) {
  if (back) {
    c.save(); c.fillStyle = shadeHex(col, -.12);
    for (const s of [-1, 1]) { ell(c, x + s * R * .86, y - R * .82, R * .46, R * .46); c.fill(); }
    c.restore(); return;
  }
  c.save();
  for (const s of [-1, 1]) {
    const px = x + s * R * .84, py = y - R * .82;
    c.fillStyle = col; ell(c, px, py, R * .42, R * .42); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.20)'; c.lineWidth = R * .045; c.lineCap = 'round';
    c.beginPath(); c.arc(px, py, R * .24, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  }
  const front = new Path2D();
  front.moveTo(x - R * 1.02, y - R * .08);
  front.arc(x, y, R * 1.03, Math.PI * 1.04, Math.PI * 1.96);
  front.quadraticCurveTo(x + R * .4, y - R * .45, x, y - R * .34);
  front.quadraticCurveTo(x - R * .4, y - R * .45, x - R * 1.02, y - R * .08);
  front.closePath();
  c.fillStyle = col; c.fill(front);
  c.restore();
}
function headPhones(c, x, y, R, kind, turn, col = '#232634') {
  c.save();
  if (kind === 'earbud') {
    const sd = turn === 0 ? 1 : -Math.sign(turn);
    const ex = x + sd * R * .64, ey = y + R * .10;
    c.fillStyle = col === '#232634' ? '#f6f7fb' : col;
    ell(c, ex, ey, R * .09, R * .10); c.fill();
    rr(c, ex - R * .035, ey + R * .04, R * .07, R * .24, R * .035); c.fill();
    c.restore(); return;
  }
  c.strokeStyle = col; c.lineWidth = R * .14; c.lineCap = 'round';
  c.beginPath(); c.arc(x, y - R * .04, R * 1.09, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  const cupR = kind === 'earmuffs' ? R * .28 : R * .25;
  for (const s of [-1, 1]) {
    const cx0 = x + s * R * .98, cy0 = y + R * .02;
    const cg = c.createRadialGradient(cx0 - cupR * .2, cy0 - cupR * .3, cupR * .1, cx0, cy0, cupR * 1.2);
    cg.addColorStop(0, shadeHex(col, .22)); cg.addColorStop(1, shadeHex(col, -.22));
    c.fillStyle = cg; ell(c, cx0, cy0, cupR * .75, cupR * 1.12); c.fill();
    c.fillStyle = kind === 'earmuffs' ? '#586073' : '#4a9eff';
    ell(c, cx0, cy0, cupR * .38, cupR * .65); c.fill();
  }
  c.restore();
}
function neckPhones(c, cx, y, H, col = '#e6eaf2', back = false) {
  c.save();
  c.strokeStyle = shadeHex(col, -.22); c.lineWidth = .045 * H; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, y - .01 * H, .21 * H, back ? Math.PI * .08 : Math.PI * .15, back ? Math.PI * .92 : Math.PI * .85); c.stroke();
  for (const s of [-1, 1]) {
    c.fillStyle = col; ell(c, cx + s * .22 * H, y + .03 * H, .062 * H, .078 * H, s * .25); c.fill();
    c.fillStyle = '#33394a'; ell(c, cx + s * .22 * H, y + .03 * H, .03 * H, .04 * H, s * .25); c.fill();
  }
  c.restore();
}
// Vẽ toàn bộ tóc / mũ / phụ kiện nhìn từ phía sau đầu & gáy (che kín phần mặt, tóc dài rủ qua lưng).
function drawBackViewHair(c, S, hx, hy, R, H, f, headTurn) {
  const hair = S.hair, col = S.hairCol;
  const crownGrad = (x0, y0, r) => {
    const g = c.createLinearGradient(x0 - r, y0 - r, x0 + r, y0 + r * .6);
    g.addColorStop(0, shadeHex(col, .16)); g.addColorStop(.52, col); g.addColorStop(1, shadeHex(col, -.28));
    return g;
  };
  const drawNapeCap = (botY = hy + R * .72, padTop = 1.03) => {
    const p = new Path2D();
    p.moveTo(hx - R * padTop, hy + R * .06);
    p.arc(hx, hy, R * padTop, Math.PI * 1.0, Math.PI * 2.0);
    p.bezierCurveTo(hx + R * 1.04, hy + R * .48, hx + R * .78, botY, hx + R * .54, botY);
    p.quadraticCurveTo(hx, botY + R * .06, hx - R * .54, botY);
    p.bezierCurveTo(hx - R * .78, botY, hx - R * 1.04, hy + R * .48, hx - R * padTop, hy + R * .06);
    p.closePath();
    c.fillStyle = crownGrad(hx, hy, R); c.fill(p);
    c.save(); c.clip(p);
    c.strokeStyle = 'rgba(255,248,232,.24)'; c.lineWidth = Math.max(1.1, R * .036); c.lineCap = 'round';
    c.beginPath(); c.arc(hx, hy, R * .92, Math.PI * 1.12, Math.PI * 1.64); c.stroke();
    c.restore();
  };
  if (hair === 'afro') {
    c.save();
    c.fillStyle = crownGrad(hx, hy - R * .15, R * 1.2);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      ell(c, hx + Math.cos(a) * R * 1.04, hy - R * .22 + Math.sin(a) * R * .88, R * .42, R * .42); c.fill();
    }
    ell(c, hx, hy - R * .20, R * 1.15, R * 1.02); c.fill();
    const R2 = mulb(11);
    c.lineWidth = Math.max(1, R * .042); c.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      const a = R2() * Math.PI * 2, d = R * (.18 + R2() * .82);
      const px = hx + Math.cos(a) * d, py = hy - R * .22 + Math.sin(a) * d * .85;
      c.strokeStyle = i % 3 ? shadeHex(col, .32) : shadeHex(col, -.26);
      c.save(); c.globalAlpha = .5; c.beginPath(); c.arc(px, py, R * .14, Math.PI * .9, Math.PI * 2.1); c.stroke(); c.restore();
    }
    c.restore();
  } else if (hair === 'cap') {
    c.save();
    const tAbs = Math.abs(headTurn);
    if (tAbs > .26) {
      c.fillStyle = shadeHex(col, -.24);
      ell(c, hx + headTurn * R * .95, hy - mix(.14, .09, tAbs) * H, mix(.72, .62, tAbs) * R, R * .12, headTurn * .06); c.fill();
    }
    const dome = new Path2D();
    dome.moveTo(hx - R * 1.03, hy + R * .22);
    dome.arc(hx, hy - R * .02, R * 1.04, Math.PI * .94, Math.PI * 2.06);
    dome.quadraticCurveTo(hx + R * .75, hy + R * .28, hx + R * .42, hy + R * .26);
    dome.arc(hx, hy + R * .26, R * .42, 0, Math.PI, true); // Khoét bán nguyệt sau mũ snapback
    dome.quadraticCurveTo(hx - R * .75, hy + R * .28, hx - R * 1.03, hy + R * .22);
    dome.closePath();
    c.fillStyle = crownGrad(hx, hy, R); c.fill(dome);
    c.fillStyle = shadeHex(col, -.34);
    rr(c, hx - R * .44, hy + R * .18, R * .88, R * .12, R * .06); c.fill();
    c.strokeStyle = 'rgba(255,248,232,.28)'; c.lineWidth = Math.max(1, R * .035); c.lineCap = 'round';
    c.beginPath(); c.arc(hx, hy - R * .02, R * .95, Math.PI * 1.12, Math.PI * 1.65); c.stroke();
    c.restore();
  } else if (hair === 'short') {
    drawNapeCap(hy + R * .74, 1.03);
  } else if (hair === 'parted') {
    drawNapeCap(hy + R * .76, 1.03);
    if (S.hairStreak) {
      c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = R * .08; c.lineCap = 'round';
      c.beginPath(); c.moveTo(hx + f * R * .12, hy - R * .86);
      c.quadraticCurveTo(hx + f * R * .28, hy - R * .42, hx + f * R * .22, hy + R * .12); c.stroke();
      c.restore();
    }
  } else if (hair === 'beanie') {
    if (S.hairUnder) {
      c.save(); c.fillStyle = S.hairUnder;
      ell(c, hx, hy + R * .52, R * .86, R * .48); c.fill();
      c.restore();
    }
    c.save();
    const dome = new Path2D();
    dome.moveTo(hx - R * 1.04, hy - R * .16);
    dome.bezierCurveTo(hx - R * 1.05, hy - R * 1.28, hx + R * 1.05, hy - R * 1.28, hx + R * 1.04, hy - R * .16);
    dome.quadraticCurveTo(hx, hy + R * .22, hx - R * 1.04, hy - R * .16);
    dome.closePath();
    c.fillStyle = crownGrad(hx, hy - R * .3, R); c.fill(dome);
    const brimG = c.createLinearGradient(hx - R, 0, hx + R, 0);
    brimG.addColorStop(0, shadeHex(col, .18)); brimG.addColorStop(.5, shadeHex(col, .05)); brimG.addColorStop(1, shadeHex(col, -.24));
    c.fillStyle = brimG;
    rr(c, hx - R * 1.06, hy - R * .22, R * 2.12, R * .36, R * .14); c.fill();
    c.strokeStyle = shadeHex(col, -.34); c.lineWidth = Math.max(1.2, R * .03); c.lineCap = 'round';
    for (let i = -5; i <= 5; i++) {
      const rx = hx + i * R * .18;
      c.beginPath(); c.moveTo(rx, hy - R * .17); c.lineTo(rx, hy + R * .09); c.stroke();
    }
    c.restore();
  } else if (hair === 'bun') {
    drawNapeCap(hy + R * .78, 1.03);
    const bx = hx - headTurn * R * .16, by = hy - R * 1.12;
    c.save();
    c.fillStyle = shadeHex(col, -.14); ell(c, bx, by, R * .44, R * .38); c.fill();
    c.fillStyle = col; ell(c, bx - R * .04, by - R * .03, R * .36, R * .30); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.24)'; c.lineWidth = R * .045; c.lineCap = 'round';
    c.beginPath(); c.arc(bx, by, R * .22, Math.PI * 1.12, Math.PI * 1.74); c.stroke();
    c.restore();
  } else if (hair === 'bob') {
    c.save();
    const bob = new Path2D();
    bob.moveTo(hx - R * 1.05, hy + R * .04);
    bob.arc(hx, hy - R * .02, R * 1.06, Math.PI * 1.0, Math.PI * 2.0);
    bob.bezierCurveTo(hx + R * 1.14, hy + R * .52, hx + R * 1.06, hy + R * .88, hx + R * .86, hy + R * .98);
    bob.quadraticCurveTo(hx, hy + R * 1.08, hx - R * .86, hy + R * .98);
    bob.bezierCurveTo(hx - R * 1.06, hy + R * .88, hx - R * 1.14, hy + R * .52, hx - R * 1.05, hy + R * .04);
    bob.closePath();
    c.fillStyle = crownGrad(hx, hy + R * .2, R * 1.1); c.fill(bob);
    c.save(); c.clip(bob);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = R * .04; c.lineCap = 'round';
    for (const s of [-.48, -.16, .16, .48]) {
      c.beginPath(); c.moveTo(hx + s * R, hy - R * .85); c.quadraticCurveTo(hx + s * R * 1.12, hy + R * .2, hx + s * R * .9, hy + R * 1.06); c.stroke();
    }
    c.restore();
    if (S.clipCol) {
      c.strokeStyle = S.clipCol; c.lineWidth = R * .085; c.lineCap = 'round';
      const cx0 = hx - f * R * .60, cy0 = hy - R * .48;
      c.beginPath(); c.moveTo(cx0 - f * R * .14, cy0 - R * .06); c.lineTo(cx0 + f * R * .14, cy0 + R * .06); c.stroke();
    }
    c.restore();
  } else if (hair === 'puffs') {
    drawNapeCap(hy + R * .74, 1.03);
    c.save();
    for (const s of [-1, 1]) {
      const px = hx + s * R * .85, py = hy - R * .82;
      c.fillStyle = crownGrad(px, py, R * .45); ell(c, px, py, R * .44, R * .44); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = R * .045; c.lineCap = 'round';
      c.beginPath(); c.arc(px, py, R * .25, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    }
    c.restore();
  } else if (hair === 'long') {
    if (S.wavyHair) {
      wavyHairBack(c, hx, hy, R, col, f);
      // Chỏm tóc gợn sóng che đỉnh đầu phía sau + kẹp hoa hồng quay cùng hướng
      c.save();
      const dome = new Path2D();
      dome.moveTo(hx - R * 1.05, hy + R * .18);
      dome.bezierCurveTo(hx - R * 1.14, hy - R * .95, hx - R * .3, hy - R * 1.38, hx + R * .18, hy - R * 1.24);
      dome.bezierCurveTo(hx + R * .85, hy - R * 1.18, hx + R * 1.14, hy - R * .5, hx + R * 1.05, hy + R * .18);
      dome.quadraticCurveTo(hx, hy + R * .52, hx - R * 1.05, hy + R * .18);
      dome.closePath();
      const dg = c.createLinearGradient(hx - R, hy - R * 1.2, hx + R, hy + R * .2);
      dg.addColorStop(0, shadeHex(col, .16)); dg.addColorStop(.5, col); dg.addColorStop(1, shadeHex(col, -.26));
      c.fillStyle = dg; c.fill(dome);
      c.save(); c.clip(dome);
      c.strokeStyle = 'rgba(255,190,152,.28)'; c.lineWidth = R * .038; c.lineCap = 'round';
      for (let r0 = 0; r0 < 5; r0++) {
        const yOff = r0 * R * .24 - R * .72;
        c.beginPath(); c.moveTo(hx - R * .85, yOff);
        c.bezierCurveTo(hx - R * .25, yOff - R * .28, hx + R * .25, yOff + R * .24, hx + R * .88, yOff - R * .06);
        c.stroke();
      }
      c.restore();
      if (S.clipCol && S.hat !== 'beanie') {
        const ccx = hx + f * R * .66, ccy = hy - R * .72;
        for (let pt = 0; pt < 5; pt++) {
          const a = pt / 5 * Math.PI * 2 - Math.PI / 2;
          c.fillStyle = S.clipCol; ell(c, ccx + Math.cos(a) * R * .095, ccy + Math.sin(a) * R * .095, R * .078, R * .09, a + Math.PI / 2); c.fill();
        }
        c.fillStyle = '#ffe28a'; ell(c, ccx, ccy, R * .055, R * .055); c.fill();
      }
      c.restore();
    } else {
      drawNapeCap(hy + R * .4, 1.04);
      longHairBack(c, hx, hy, R, col, f);
    }
  } else if (hair === 'anime') {
    animeHairBackView(c, hx, hy, R, col, f, headTurn, S.hairTipCol);
  }
  if (S.hat === 'beanie') {
    knitBeanieHat(c, hx, hy, R, S.hatCol ?? '#f6f4f2', headTurn, true);
  }
  if (S.headAcc === 'earbud') {
    if (Math.abs(headTurn) > .28) {
      const sd = Math.sign(headTurn), ex = hx + sd * R * .94, ey = hy + R * .12;
      c.save(); c.fillStyle = S.headAccCol ?? '#f6f7fb';
      ell(c, ex, ey, R * .08, R * .09); c.fill();
      rr(c, ex - R * .03, ey + R * .03, R * .06, R * .22, R * .03); c.fill();
      c.restore();
    }
  } else if (S.headAcc) headPhones(c, hx, hy, R, S.headAcc, headTurn, S.headAccCol);
}
// ── TÓC ANIME DẤU PHẨY GỢN SÓNG BỒNG BỀNH (bám sát mẫu: rẽ ngôi chữ M, lọn sóng dày mượt 3D, lộ tai nhẹ, đủ 360°) ──
function mixHexSimple(a, b, t) {
  const h = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const A = h(a), B = h(b);
  const v = i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0');
  return '#' + v(0) + v(1) + v(2);
}

// Vẽ một lọn sóng tóc phồng mượt 3D (có bóng đổ tách lớp dưới, gradient nổi sống lọn, 5 sợi tơ lụa song song chạy dọc sóng)
function waveLock(c, pts, col, { dark = 0, shine = .42, shadow = .44, flip = 1 } = {}) {
  const [x0, y0, c1x, c1y, c2x, c2y, tx, ty, c3x, c3y, c4x, c4y, x1, y1] = pts;
  const p = new Path2D();
  p.moveTo(x0, y0);
  p.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
  p.bezierCurveTo(c3x, c3y, c4x, c4y, x1, y1);
  p.closePath();

  // 1. Bóng mềm đổ xuống lớp tóc dưới (tạo độ dày nổi khối 3D như mẫu)
  if (shadow > 0) {
    c.save();
    c.translate(0, .032);
    c.fillStyle = `rgba(8,12,28,${shadow * .65})`;
    c.fill(p);
    c.restore();
  }

  // 2. Nền khối lọn chuyển sắc từ chân tối -> sống sóng sáng mượt -> đuôi mềm
  const mx0 = (x0 + x1) * .5, my0 = (y0 + y1) * .5;
  const g = c.createLinearGradient(mx0, my0, tx, ty);
  g.addColorStop(0, shadeHex(col, -.34 + dark));
  g.addColorStop(.26, shadeHex(col, -.04 + dark));
  g.addColorStop(.54, shadeHex(col, .22 + dark));
  g.addColorStop(.82, shadeHex(col, .04 + dark));
  g.addColorStop(1, shadeHex(col, -.18 + dark));
  c.fillStyle = g;
  c.fill(p);

  // 3. Hệ sợi lụa mịn chạy dọc sống sóng (tạo kết cấu nhiều sợi mượt mà kiểu 3D painted)
  c.save();
  c.clip(p);
  c.lineCap = 'round';
  const strands = [
    [.82, 'rgba(8,12,28,.42)', .022, .00],
    [.66, 'rgba(10,16,36,.32)', .016, .02],
    [.48, 'rgba(12,20,44,.22)', .013, .04],
    [.34, `rgba(148,188,238,${shine})`, .020, .06],
    [.22, `rgba(195,224,255,${shine * .95})`, .014, .10],
    [.11, `rgba(130,174,230,${shine * .65})`, .012, .08],
  ];
  for (const [u, scol, lw, pull] of strands) {
    const t = flip > 0 ? u : (1 - u);
    c.strokeStyle = scol;
    c.lineWidth = lw;
    c.beginPath();
    c.moveTo(mix(x0, x1, t), mix(y0, y1, t));
    c.bezierCurveTo(
      mix(c1x, c4x, t), mix(c1y, c4y, t),
      mix(c2x, c3x, t), mix(c2y, c3y, t),
      mix(tx, mx0, pull), mix(ty, my0, pull)
    );
    c.stroke();
  }
  c.restore();

  // 4. Viền tối mảnh sắc nét mép dưới lọn
  if (shadow > 0) {
    c.save();
    c.strokeStyle = `rgba(8,12,28,${shadow})`;
    c.lineWidth = .016; c.lineCap = 'round';
    c.beginPath(); c.moveTo(tx, ty); c.bezierCurveTo(c3x, c3y, c4x, c4y, x1, y1); c.stroke();
    c.restore();
  }
}

function drawAnimeEar(c, ex, ey, side, palette) {
  const pal = palette ?? ['#f8ebde', '#e2c7b0', '#b8957a'];
  c.save();
  c.translate(ex, ey);
  c.scale(side, 1);
  const eg = c.createRadialGradient(-.03, -.04, .02, .02, .02, .22);
  eg.addColorStop(0, pal[0]);
  eg.addColorStop(.55, pal[1]);
  eg.addColorStop(1, pal[2]);
  c.fillStyle = eg;
  c.beginPath();
  c.moveTo(-.04, -.16);
  c.bezierCurveTo(.16, -.20, .22, -.02, .16, .14);
  c.bezierCurveTo(.12, .24, -.02, .24, -.08, .12);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(110,78,60,.36)';
  c.lineWidth = .020; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(.02, -.06);
  c.quadraticCurveTo(.11, .02, .05, .11);
  c.stroke();
  c.restore();
}

function animeHairBack(c, x, y, R, col = '#253a66', f = 1, headTurn = 0) {
  const absT = clamp01(Math.abs(headTurn));
  const dir = Math.abs(headTurn) > .05 ? Math.sign(headTurn) : (f || 1);
  c.save();
  c.translate(x, y);
  c.scale(dir * R, R);

  // Lớp nền tối dày bọc kín phía sau đầu + lọn gáy gọn gàng ôm cổ
  const bp = mix(0, -.18, absT);
  const backMass = new Path2D();
  if (absT > .38) {
    // Nghiêng 3/4 & Nhìn ngang: phom tròn đầy phía sau gáy + 3 chỏm gáy nhỏ tỉa mềm ôm cổ
    backMass.moveTo(.08, -1.24);
    backMass.bezierCurveTo(-.88 + bp, -1.30, -1.36 + bp, -.68, -1.28 + bp, .08);
    backMass.bezierCurveTo(-1.24 + bp, .52, -1.04 + bp, .86, -.74 + bp, 1.04);
    backMass.quadraticCurveTo(-.54 + bp, .94, -.44 + bp, 1.08);
    backMass.quadraticCurveTo(-.22 + bp * .4, .96, -.08, .92);
    backMass.lineTo(.26, -.54);
    backMass.closePath();
  } else {
    // Chính diện: nền tóc sau tròn bồng hai bên thái dương, thu gọn ôm gáy (nhường chỗ cho tai nhỏ lộ nhẹ)
    backMass.moveTo(0, -1.26);
    backMass.bezierCurveTo(-.92, -1.30, -1.32, -.66, -1.16, .12);
    backMass.bezierCurveTo(-1.08, .48, -.92, .72, -.72, .84);
    backMass.quadraticCurveTo(0, .68, .72, .84);
    backMass.bezierCurveTo(.92, .72, 1.08, .48, 1.16, .12);
    backMass.bezierCurveTo(1.32, -.66, .92, -1.30, 0, -1.26);
    backMass.closePath();
  }
  const mg = c.createLinearGradient(-1.1, -1.1, .9, 1.0);
  mg.addColorStop(0, shadeHex(col, -.20));
  mg.addColorStop(.55, shadeHex(col, -.34));
  mg.addColorStop(1, shadeHex(col, -.46));
  c.fillStyle = mg;
  c.fill(backMass);

  // Vài lọn gáy nhỏ mềm mại lộ phía sau tai/cổ ở góc nghiêng & nhìn ngang
  if (absT > .32) {
    waveLock(c, [-.98 + bp, .16, -1.22 + bp, .50, -1.12 + bp, .86, -.78 + bp, 1.06, -.76 + bp, .78, -.70 + bp, .52, -.60 + bp, .24], col, { dark: -.24, shine: .24, shadow: .38 });
    waveLock(c, [-.76 + bp, .34, -.94 + bp, .66, -.84 + bp, .94, -.56 + bp, 1.08, -.54 + bp, .82, -.50 + bp, .60, -.44 + bp, .36], col, { dark: -.18, shine: .28, shadow: .34 });
  }
  c.restore();
}

function animeHairFront(c, x, y, R, col = '#253a66', f = 1, headTurn = 0, _tipCol = null, headPalette = null) {
  const absT = clamp01(Math.abs(headTurn));
  const dir = Math.abs(headTurn) > .05 ? Math.sign(headTurn) : (f || 1);
  c.save();
  c.translate(x, y);
  c.scale(dir * R, R);

  // 1. Tai nhỏ xinh lộ nhẹ dưới tóc mai (đúng như cả 3 góc trong hình mẫu!)
  if (absT < .32) {
    drawAnimeEar(c, -.96, .18, -1, headPalette);
    drawAnimeEar(c, .96, .18, 1, headPalette);
  } else {
    const earX = mix(-.84, -.58, clamp01((absT - .32) / .68));
    drawAnimeEar(c, earX, .20, -1, headPalette);
  }

  // 2. Bóng chân tóc mềm đổ lên vùng trán nhỏ ở khe ngôi giữa
  c.save();
  c.beginPath(); c.arc(0, 0, 1.005, 0, Math.PI * 2); c.clip();
  const partX = mix(-.02, .48, absT);
  const sh = new Path2D();
  sh.moveTo(-1.18, -.16);
  sh.quadraticCurveTo(partX - .46, -.26, partX - .18, -.54);
  sh.quadraticCurveTo(partX, -.60, partX + .20, -.52);
  sh.quadraticCurveTo(partX + .54, -.26, 1.18, -.18);
  sh.lineTo(1.18, -1.26);
  sh.lineTo(-1.18, -1.26);
  sh.closePath();
  c.fillStyle = 'rgba(18,22,44,.26)';
  c.fill(sh);
  c.restore();

  // 3. Khối chỏm nền dày bồng bềnh CAO TRÒN (phồng đỉnh lên tới -1.46R đúng như ảnh mẫu!)
  const bp = mix(0, -.18, absT);
  const dome = new Path2D();
  dome.moveTo(-1.12 + bp, .16 + absT * .16);
  dome.bezierCurveTo(-1.34 + bp, -.56, -.96 + bp, -1.46, -.02 + absT * .06, -1.46);
  dome.bezierCurveTo(.82 + absT * .04, -1.46, 1.24 - absT * .10, -.76, 1.06 - absT * .08, -.08);
  dome.quadraticCurveTo(partX + .34, -.34, partX + .14, -.64);
  dome.quadraticCurveTo(partX, -.72, partX - .14, -.62);
  dome.quadraticCurveTo(partX - .48, -.28, -1.12 + bp, .16 + absT * .16);
  dome.closePath();
  const dg = c.createRadialGradient(-.10, -1.16, .12, 0, -.36, 1.62);
  dg.addColorStop(0, shadeHex(col, .08));
  dg.addColorStop(.55, shadeHex(col, -.18));
  dg.addColorStop(1, shadeHex(col, -.42));
  c.fillStyle = dg;
  c.fill(dome);

  // 4. Tóc mai tỉa ngắn ôm gọn trước tai (đúng như mẫu ở cả chính diện, 3/4 và nhìn ngang)
  const sbX = mix(-.92, -.48, absT);
  waveLock(c, [sbX - .10, -.24, sbX - .14, .06, sbX - .06, .34, sbX + .06, .48, sbX + .04, .26, sbX + .06, .04, sbX + .08, -.20], col, { dark: -.12, shine: .28, shadow: .36 });
  waveLock(c, [sbX + .04, -.28, sbX + .02, -.02, sbX + .08, .22, sbX + .18, .34, sbX + .16, .16, sbX + .16, -.04, sbX + .16, -.24], col, { dark: -.04, shine: .32, shadow: .32 });
  if (absT < .38) {
    waveLock(c, [.98, -.24, 1.04, .06, .96, .34, .82, .48, .86, .26, .84, .04, .82, -.20], col, { dark: -.14, shine: .24, shadow: .34, flip: -1 });
    waveLock(c, [.84, -.28, .86, -.02, .80, .22, .70, .34, .74, .16, .74, -.04, .74, -.24], col, { dark: -.06, shine: .28, shadow: .30, flip: -1 });
  }

  // 5. CÁC TẦNG SÓNG TÓC GỢN BỒNG BỀNH BÊN TRÁI / PHÍA SAU NGÔI (phồng cao tròn mượt, xếp lớp lông vũ vểnh nhẹ đuôi!)
  const pX = partX;
  const nearWaves = [
    // Sóng tầng thấp nhất phía sau tai (chảy xuôi xuống gáy)
    [pX - .72, -.52, -1.24 + bp, -.38, -1.36 + bp, .08, -1.16 + bp, .54, -1.04 + bp, .22, -.96 + bp, -.04, pX - .54, -.34, -.14],
    // Sóng tầng giữa-dưới (uốn chữ S vểnh nhẹ đuôi ra ngoài cực duyên)
    [pX - .54, -.78, -1.20 + bp, -.78, -1.40 + bp, -.32, -1.34 + bp, .14, -1.10 + bp, -.12, -.96 + bp, -.34, pX - .40, -.56, -.06],
    // Sóng tầng giữa-trên (phồng rộng, đuôi uốn lượn mềm)
    [pX - .36, -1.02, -1.04 + bp, -1.18, -1.36 + bp, -.76, -1.34 + bp, -.28, -1.06 + bp, -.54, -.86 + bp, -.74, pX - .26, -.78, .04],
    // Sóng tầng đỉnh trái (vòng cung phồng CAO tròn lên tới -1.52R từ ngôi giữa!)
    [pX - .04, -1.14, pX - .44, -1.58, -1.04 + bp, -1.38, -1.22 + bp, -.80, -.88 + bp, -1.08, pX - .44, -1.22, pX - .12, -.92, .14],
    // Sóng đỉnh trái phụ phủ đầy vòm đỉnh
    [pX - .14, -1.16, pX - .54, -1.50, -.98 + bp, -1.18, -1.10 + bp, -.58, -.82 + bp, -.88, pX - .44, -1.04, pX - .20, -.84, .10],
    // Lọn mái dấu phẩy TRÁI chính (uốn cong từ khe ngôi giữa vồng cao rồi ôm xuống thái dương trái!)
    [pX - .03, -.98, pX - .32, -1.34, pX - .82, -.92, pX - .98, -.18, pX - .66, -.52, pX - .36, -.82, pX - .14, -.60, .14],
    // Lọn mái dấu phẩy TRÁI lớp trong (ôm sát cạnh trái khe trán chữ M nhỏ gọn)
    [pX - .08, -.88, pX - .34, -.98, pX - .62, -.58, pX - .60, -.04, pX - .42, -.34, pX - .28, -.60, pX - .14, -.56, .08],
    // Lọn sóng phụ che đỉnh thái dương gần (tăng độ dày phồng 3D khi nhìn nghiêng/ngang)
    [pX - .24, -.76, pX - .70, -.58, -1.04 + bp, -.14, -.94 + bp, .36, -.76 + bp, .06, -.66 + bp, -.24, pX - .34, -.52, .02],
  ];
  for (const w of nearWaves) {
    waveLock(c, w.slice(0, 14), col, { dark: w[14], shine: .46, shadow: .42, flip: 1 });
  }

  // 6. CÁC TẦNG SÓNG BÊN PHẢI NGÔI (thu gọn phối cảnh tự nhiên `fS` khi xoay ngang để KHÔNG bao giờ nhô dài như mỏ!)
  const fS = mix(1.0, .54, absT);
  const fx = dx => pX + dx * fS;
  const farWaves = [
    // Sóng tầng dưới phải (vểnh nhẹ đuôi ra ngoài)
    [fx(.30), -.78, fx(.88), -.80, fx(1.22), -.40, fx(1.16), .06, fx(.94), -.22, fx(.74), -.44, fx(.24), -.58, -.08],
    // Sóng tầng giữa phải (phồng tròn bồng bềnh)
    [fx(.18), -1.02, fx(.74), -1.20, fx(1.20), -.84, fx(1.22), -.36, fx(.94), -.60, fx(.68), -.78, fx(.16), -.80, .04],
    // Sóng tầng đỉnh phải (vòng cung chữ C PHỒNG CAO lên tới -1.56R từ ngôi giữa — chuẩn 100% ảnh mẫu!)
    [fx(.02), -1.14, fx(.40), -1.62, fx(.96), -1.38, fx(1.14), -.78, fx(.80), -1.06, fx(.40), -1.24, fx(.10), -.90, .16],
    // Sóng đỉnh phải phụ phủ đầy vòm đỉnh
    [fx(.12), -1.16, fx(.52), -1.48, fx(.96), -1.16, fx(1.08), -.56, fx(.80), -.86, fx(.44), -1.02, fx(.18), -.82, .10],
    // Lọn mái dấu phẩy PHẢI chính (uốn cong từ ngôi giữa ôm xuống trước trán/thái dương phải)
    [fx(.03), -.98, fx(.36), -1.36, fx(.84), -.92, fx(.96), -.16, fx(.64), -.50, fx(.36), -.80, fx(.14), -.58, .16],
    // Lọn mái dấu phẩy PHẢI lớp trong (ôm sát cạnh phải khe trán chữ M)
    [fx(.08), -.86, fx(.34), -.96, fx(.60), -.56, fx(.56), -.04, fx(.40), -.34, fx(.26), -.58, fx(.14), -.54, .08],
  ];
  for (const w of farWaves) {
    waveLock(c, w.slice(0, 14), col, { dark: w[14], shine: .48, shadow: .42, flip: -1 });
  }

  // 7. Vòm sóng chốt đỉnh ngôi giữa (tạo đỉnh phồng mềm tự nhiên như hình mẫu, không hở khe đỉnh)
  waveLock(c, [pX - .06, -1.14, pX - .26, -1.52, pX + .12 * fS, -1.60, pX + .42 * fS, -1.36, pX + .12 * fS, -1.38, pX - .06, -1.28, pX + .06 * fS, -1.06], col, { dark: .18, shine: .54, shadow: .34, flip: 1 });

  c.restore();
}

function animeHairBackView(c, x, y, R, col = '#253a66', f = 1, headTurn = 0) {
  const dir = Math.abs(headTurn) > .05 ? Math.sign(headTurn) : (f || 1);
  c.save();
  c.translate(x, y);
  c.scale(dir * R, R);

  // 1. Nền khối đầu sau tròn phồng dày dặn (đồng bộ 100% phom bồng bềnh của mặt trước)
  const base = new Path2D();
  base.moveTo(-1.14, .22);
  base.bezierCurveTo(-1.34, -.52, -.94, -1.32, 0, -1.32);
  base.bezierCurveTo(.94, -1.32, 1.34, -.52, 1.14, .22);
  base.bezierCurveTo(1.04, .70, .82, .98, .50, 1.08);
  base.quadraticCurveTo(0, 1.14, -.50, 1.08);
  base.bezierCurveTo(-.82, .98, -1.04, .70, -1.14, .22);
  base.closePath();
  const bg = c.createRadialGradient(-.18, -.92, .12, 0, -.12, 1.52);
  bg.addColorStop(0, shadeHex(col, .16));
  bg.addColorStop(.52, shadeHex(col, -.10));
  bg.addColorStop(1, shadeHex(col, -.40));
  c.fillStyle = bg;
  c.fill(base);

  // 2. Tầng lọn gáy dưới tỉa gọn ôm cổ (5 lọn mềm mại)
  const nape = [
    [-.92, .22, -1.14, .56, -1.04, .88, -.76, 1.06, -.68, .78, -.66, .54, -.60, .28, -.20],
    [-.60, .34, -.74, .68, -.64, .98, -.38, 1.12, -.34, .84, -.34, .62, -.30, .38, -.14],
    [-.26, .40, -.26, .74, -.12, 1.04, .04, 1.14, .12, .84, .14, .62, .12, .40, -.10],
    [.18, .38, .36, .70, .54, .98, .58, 1.10, .48, .82, .42, .60, .36, .36, -.14],
    [.56, .26, .84, .58, .98, .86, .84, 1.04, .72, .76, .66, .52, .60, .26, -.20],
  ];
  for (const lk of nape) {
    waveLock(c, lk.slice(0, 14), col, { dark: lk[14], shine: .28, shadow: .36 });
  }

  // 3. Tầng sóng gợn xếp lớp từ xoáy đỉnh đầu (phồng mềm, uốn chữ S hai bên giống hệt mẫu 3/4 & ngang)
  const backWaves = [
    [-.58, -.74, -1.18, -.68, -1.36, -.20, -1.24, .32, -1.00, .00, -.88, -.26, -.48, -.52, -.06],
    [-.34, -.84, -.86, -.54, -1.02, .08, -.80, .64, -.64, .22, -.54, -.16, -.26, -.58, .04],
    [-.14, -.88, -.38, -.36, -.36, .28, -.10, .78, .04, .32, .06, -.10, .06, -.66, .10],
    [.12, -.86, .40, -.36, .56, .26, .44, .74, .30, .28, .24, -.12, .18, -.62, .06],
    [.34, -.82, .84, -.52, 1.04, .08, .84, .62, .66, .20, .56, -.18, .30, -.56, .02],
    [.58, -.72, 1.18, -.64, 1.36, -.18, 1.24, .32, 1.00, .00, .88, -.26, .48, -.50, -.06],
  ];
  for (const lk of backWaves) {
    waveLock(c, lk.slice(0, 14), col, { dark: lk[14], shine: .42, shadow: .38, flip: lk[0] < 0 ? 1 : -1 });
  }

  // 4. Hai vòm sóng đỉnh đầu phồng CAO tròn đồng nhất 100% với mặt trước
  waveLock(c, [-.04, -1.14, -.44, -1.58, -1.04, -1.38, -1.20, -.80, -.86, -1.08, -.44, -1.22, -.12, -.92], col, { dark: .14, shine: .48, shadow: .36, flip: 1 });
  waveLock(c, [.04, -1.14, .44, -1.58, 1.04, -1.38, 1.20, -.80, .86, -1.08, .44, -1.22, .12, -.92], col, { dark: .14, shine: .48, shadow: .36, flip: -1 });
  waveLock(c, [-.06, -1.14, -.26, -1.52, .12, -1.60, .42, -1.36, .12, -1.38, -.06, -1.28, .06, -1.06], col, { dark: .18, shine: .52, shadow: .30, flip: 1 });

  c.restore();
}

// Mũ len nhỏ cute đội hơi xéo qua 1 bên đầu (dùng cho Cleo, hỗ trợ đủ 360° cả mặt trước & quay lưng)
function cuteBeanie(c, x, y, R, col = '#f6d6e2', f = 1, back = false) {
  const side = back ? -f : f;
  c.save();
  // Đặt lệch sang một bên đỉnh đầu & nghiêng xéo ~22°
  c.translate(x + side * R * .34, y - R * .92);
  c.rotate(side * .38);

  const w = R * .62, h = R * .48;
  // Bóng tiếp xúc mềm giữa mũ và tóc
  c.fillStyle = 'rgba(40,22,28,.18)';
  ell(c, 0, h * .28, w * .92, h * .22); c.fill();

  // Thân mũ len nồi phồng tròn
  const dome = new Path2D();
  dome.moveTo(-w * .86, h * .18);
  dome.bezierCurveTo(-w * .98, -h * .65, -w * .45, -h * 1.12, 0, -h * 1.12);
  dome.bezierCurveTo(w * .45, -h * 1.12, w * .98, -h * .65, w * .86, h * .18);
  dome.closePath();
  const g = c.createLinearGradient(-w * .6, -h, w * .6, h * .3);
  g.addColorStop(0, shadeHex(col, .18));
  g.addColorStop(.52, col);
  g.addColorStop(1, shadeHex(col, -.22));
  c.fillStyle = g;
  c.fill(dome);

  // Gân đan len mềm theo chiều dọc mũ
  c.save();
  c.clip(dome);
  c.strokeStyle = shadeHex(col, -.18);
  c.globalAlpha = .42;
  c.lineWidth = Math.max(1, R * .032);
  c.lineCap = 'round';
  for (const k of [-.52, -.26, 0, .26, .52]) {
    c.beginPath();
    c.moveTo(k * w * .25, -h * 1.05);
    c.quadraticCurveTo(k * w * 1.15, -h * .42, k * w * 1.12, h * .20);
    c.stroke();
  }
  // Điểm sáng mềm đỉnh mũ
  c.globalAlpha = .34;
  c.fillStyle = '#fff9fc';
  ell(c, -w * .24, -h * .64, w * .28, h * .16, -.28); c.fill();
  c.restore();

  // Viền bo len gập ôm đầu
  const bandCol = shadeHex(col, -.08);
  c.fillStyle = bandCol;
  rr(c, -w * .92, h * .02, w * 1.84, h * .34, h * .17); c.fill();
  c.strokeStyle = shadeHex(col, -.26);
  c.globalAlpha = .45;
  c.lineWidth = Math.max(1, R * .025);
  for (let i = -3; i <= 3; i++) {
    const bx = i * w * .24;
    c.beginPath(); c.moveTo(bx, h * .06); c.lineTo(bx, h * .32); c.stroke();
  }
  c.globalAlpha = 1;

  // Cục bông pom-pom nhỏ tròn xoe trên đỉnh chóp
  const py = -h * 1.18, pr = R * .19;
  c.fillStyle = shadeHex(col, -.12);
  ell(c, 0, py + pr * .12, pr * 1.02, pr * .96); c.fill();
  c.fillStyle = '#fff7fa';
  ell(c, -pr * .08, py - pr * .04, pr * .92, pr * .88); c.fill();
  c.fillStyle = '#ffffff';
  ell(c, -pr * .28, py - pr * .24, pr * .34, pr * .26, -.3); c.fill();

  c.restore();
}

// ── MŨ LEN POM-POM ĐAN GÂN 3D (chuẩn mẫu Cleo đội mũ len trắng, đủ 360°) ──
function knitBeanieHat(c, x, y, R, col = '#f6f4f2', headTurn = 0, back = false, { clipCol = null, hairDir = 1 } = {}) {
  const ht = Math.max(-1, Math.min(1, headTurn || 0));
  const hatScaleX = back ? .76 : .84;
  const hatScaleY = .50;
  const dir = (back ? -1 : 1) * (hairDir || 1);
  // Mặt trước nghiêng thuận theo độ dốc wavyHairFront; mặt sau khớp đúng vòm dome của drawBackViewHair
  const tiltAng = back ? .07 : -dir * .09;
  const ribDark = shadeHex(col, -.36);
  const ribSoft = shadeHex(col, -.26);
  const rimLine = shadeHex(col, -.32);
  c.save();
  c.translate(x + (back ? R * .02 : dir * R * .02), y - R * (back ? 1.07 : 1.14));
  c.rotate(tiltAng);
  c.scale(R * hatScaleX, R * hatScaleY);

  const shiftX = -ht * .08;
  const pomX = shiftX * 1.15;
  const pomY = -1.66;
  const pomR = .38;

  // 1. Cục bông Pom-Pom xù mềm trên đỉnh mũ (bù tỉ lệ X/Y để luôn tròn đều)
  c.save();
  c.translate(pomX, pomY);
  c.scale(hatScaleY / hatScaleX, 1);
  c.translate(-pomX, -pomY);
  c.save(); c.globalAlpha = .24; c.fillStyle = ribDark;
  ell(c, pomX, pomY + pomR * .82, pomR * .82, pomR * .24); c.fill(); c.restore();
  c.lineCap = 'round';
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const len = pomR * (.96 + (i % 3) * .08);
    const ex = pomX + Math.cos(a) * len;
    const ey = pomY + Math.sin(a) * len * .94;
    c.strokeStyle = i % 2 === 0 ? '#ffffff' : shadeHex(col, -.08);
    c.lineWidth = .056;
    c.beginPath();
    c.moveTo(pomX + Math.cos(a) * pomR * .42, pomY + Math.sin(a) * pomR * .42);
    c.lineTo(ex, ey);
    c.stroke();
  }
  const pg = c.createRadialGradient(pomX - pomR * .28, pomY - pomR * .32, pomR * .06, pomX + pomR * .08, pomY + pomR * .12, pomR * 1.04);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(.52, col);
  pg.addColorStop(.84, shadeHex(col, -.10));
  pg.addColorStop(1, shadeHex(col, -.22));
  c.fillStyle = pg;
  ell(c, pomX, pomY, pomR * .94, pomR * .88); c.fill();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + .2;
    const rr0 = pomR * (.26 + (i % 3) * .20);
    c.save();
    c.globalAlpha = i % 2 === 0 ? .72 : .26;
    c.strokeStyle = i % 2 === 0 ? '#ffffff' : ribDark;
    c.lineWidth = .024;
    c.beginPath();
    c.moveTo(pomX + Math.cos(a) * rr0 * .7, pomY + Math.sin(a) * rr0 * .7);
    c.lineTo(pomX + Math.cos(a) * rr0 * 1.15, pomY + Math.sin(a) * rr0 * 1.15);
    c.stroke();
    c.restore();
  }
  c.restore();

  // 2. Chỏm mũ len đan gân 3D (gọn cân đối ±1.38R, ôm tròn đầu & tóc)
  const crown = new Path2D();
  crown.moveTo(-1.38, -.16);
  crown.bezierCurveTo(-1.42, -1.06, -.80 + shiftX, -1.48, shiftX, -1.48);
  crown.bezierCurveTo(.80 + shiftX, -1.48, 1.42, -1.06, 1.38, -.16);
  crown.quadraticCurveTo(0, -.82, -1.38, -.16);
  crown.closePath();

  const cg = c.createRadialGradient(-.30 + shiftX, -1.20, .12, .06 + shiftX, -.80, 1.62);
  cg.addColorStop(0, '#ffffff');
  cg.addColorStop(.48, col);
  cg.addColorStop(.82, shadeHex(col, -.12));
  cg.addColorStop(1, shadeHex(col, -.24));
  c.fillStyle = cg;
  c.fill(crown);

  c.save();
  c.clip(crown);
  c.lineCap = 'round';
  for (let i = -7; i <= 7; i++) {
    const u = i / 7;
    const bx = u * 1.40;
    const cx0 = mix(shiftX, bx, .58);
    c.save(); c.globalAlpha = .34; c.strokeStyle = ribDark;
    c.lineWidth = .026;
    c.beginPath();
    c.moveTo(shiftX + u * .16, -1.46);
    c.quadraticCurveTo(cx0, -.98, bx, -.14);
    c.stroke(); c.restore();

    c.strokeStyle = 'rgba(255, 255, 255, .68)';
    c.lineWidth = .018;
    c.beginPath();
    c.moveTo(shiftX + u * .16 - .024, -1.44);
    c.quadraticCurveTo(cx0 - .026, -.98, bx - .028, -.16);
    c.stroke();

    c.save(); c.globalAlpha = .24; c.strokeStyle = ribSoft;
    c.lineWidth = .013;
    for (let s = 1; s <= 5; s++) {
      const t0 = s / 6;
      const mt = 1 - t0;
      const sx = mt * mt * (shiftX + u * .16) + 2 * mt * t0 * cx0 + t0 * t0 * bx;
      const sy = mt * mt * (-1.46) + 2 * mt * t0 * (-.98) + t0 * t0 * (-.14);
      c.beginPath();
      c.moveTo(sx - .034, sy - .022);
      c.lineTo(sx, sy + .016);
      c.lineTo(sx + .034, sy - .022);
      c.stroke();
    }
    c.restore();
  }
  c.restore();

  // 3. Viền vành mũ gập dày (Ribbed Folded Cuff) uốn cong khớp chính xác mép ngoài mái tóc 2 bên
  const sideTopY = back ? .06 : .00;
  const sideBotY = back ? .40 : .34;
  const topArchMid = back ? -.62 : -.68;
  const botArchMid = back ? -.14 : -.20;
  const topCtrlY = 2 * topArchMid - (sideTopY - .16);
  const botCtrlY = 2 * botArchMid - (sideBotY + .02);

  const cuff = new Path2D();
  cuff.moveTo(-1.48, sideBotY);
  cuff.bezierCurveTo(-1.53, sideTopY - .04, -1.41, sideTopY - .16, -1.25, sideTopY - .16);
  cuff.quadraticCurveTo(shiftX * .4, topCtrlY, 1.25, sideTopY - .16);
  cuff.bezierCurveTo(1.41, sideTopY - .16, 1.53, sideTopY - .04, 1.48, sideBotY);
  cuff.bezierCurveTo(1.41, sideBotY + .12, 1.26, sideBotY + .10, 1.14, sideBotY + .02);
  cuff.quadraticCurveTo(shiftX * .4, botCtrlY, -1.14, sideBotY + .02);
  cuff.bezierCurveTo(-1.26, sideBotY + .10, -1.41, sideBotY + .12, -1.48, sideBotY);
  cuff.closePath();

  c.save();
  c.translate(0, .050);
  c.fillStyle = 'rgba(32, 36, 46, .24)';
  c.fill(cuff);
  c.restore();

  const fg = c.createLinearGradient(0, topArchMid - .06, 0, sideBotY + .10);
  fg.addColorStop(0, '#ffffff');
  fg.addColorStop(.40, col);
  fg.addColorStop(.76, shadeHex(col, -.10));
  fg.addColorStop(1, shadeHex(col, -.22));
  c.fillStyle = fg;
  c.fill(cuff);

  c.save();
  c.clip(cuff);
  c.lineCap = 'round';
  for (let i = -10; i <= 10; i++) {
    const u = i / 10;
    const rx = u * 1.44;
    const archTop = (1 - u * u) * (topArchMid - (sideTopY - .16));
    const archBot = (1 - u * u) * (botArchMid - (sideBotY + .02));
    const yTop = sideTopY - .22 + archTop;
    const yBot = sideBotY + .12 + archBot;
    const tilt = u * .10;
    c.save(); c.globalAlpha = .38; c.strokeStyle = ribDark;
    c.lineWidth = .026;
    c.beginPath();
    c.moveTo(rx - tilt, yTop);
    c.quadraticCurveTo(rx, (yTop + yBot) * .5, rx + tilt, yBot);
    c.stroke(); c.restore();

    c.strokeStyle = 'rgba(255, 255, 255, .74)';
    c.lineWidth = .018;
    c.beginPath();
    c.moveTo(rx - tilt - .028, yTop + .02);
    c.quadraticCurveTo(rx - .028, (yTop + yBot) * .5, rx + tilt - .028, yBot - .02);
    c.stroke();
  }
  c.strokeStyle = 'rgba(255, 255, 255, .66)';
  c.lineWidth = .024;
  c.beginPath();
  c.moveTo(-1.32, sideTopY - .09);
  c.quadraticCurveTo(shiftX * .4, topCtrlY + .07, 1.32, sideTopY - .09);
  c.stroke();
  c.restore();

  c.save(); c.globalAlpha = .34; c.strokeStyle = rimLine;
  c.lineWidth = .018;
  c.stroke(cuff); c.restore();

  c.restore();

  // 4. Kẹp hoa 5 cánh hồng của Cleo giữ nguyên kích thước gốc, lộ xinh ngay dưới mép vành mũ
  if (!back && clipCol) {
    c.save();
    c.translate(x, y);
    c.scale(R, R);
    const fSide = -(hairDir || 1);
    const fx = fSide * .92 + ht * .08;
    const fy = -.66;
    for (let pt = 0; pt < 5; pt++) {
      const a = (pt / 5) * Math.PI * 2 - Math.PI / 2;
      const px = fx + Math.cos(a) * .112;
      const py = fy + Math.sin(a) * .112;
      c.fillStyle = shadeHex(clipCol, -.24);
      ell(c, px, py + .030, .088, .098, a + Math.PI / 2); c.fill();
      c.fillStyle = clipCol;
      ell(c, px, py, .086, .098, a + Math.PI / 2); c.fill();
    }
    c.fillStyle = '#ffe28a';
    ell(c, fx, fy, .062, .062); c.fill();
    c.restore();
  }
}

export { DARK_HEAD, CLEO_HEAD, headBall, face, sweat, longHairBack, wavyHairBack, wavyHairFront, longHairFront, afro, bobHair, bunHair, partedHair, puffsHair, beanieHat, cuteBeanie, knitBeanieHat, headPhones, neckPhones, drawBackViewHair, animeHairBack, animeHairFront, animeHairBackView };
