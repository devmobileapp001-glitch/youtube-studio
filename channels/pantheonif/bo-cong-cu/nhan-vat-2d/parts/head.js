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
  if (!isLight) {
    c.strokeStyle = 'rgba(150,180,245,.15)';
    c.lineWidth = Math.max(1, R * .026);
    c.beginPath(); c.arc(x, y, R - lw * .4, Math.PI * .06, Math.PI * .46); c.stroke();
  }
  c.restore();
}
function face(c, x, y, R, o) {   // mặt trắng trượt trên cầu: o.look (-1..1), o.down, o.expr, o.blink (0..1)
  const ink = o.ink ?? '#f6f1e6', eyeFill = o.ink ? '#fffdfb' : ink;
  const yaw = Math.max(-1, Math.min(1, o.look || 0)), blink = clamp01(o.blink || 0);
  const fx = x + yaw * R * .38, fy = y + (o.down || 0) * R * .22;
  for (const sd of [-1, 1]) {
    const farAmt = clamp01(-sd * yaw / .35);
    const sq = mix(1, .7, farAmt), sp = mix(1, .8, farAmt);
    const ex = fx + sd * R * .3 * sp, ey = fy - R * .02;
    if (blink > .68 || o.expr === 'laugh') {
      c.save(); c.strokeStyle = ink; c.lineWidth = R * (o.expr === 'laugh' ? .075 : .055); c.lineCap = 'round';
      const happyArc = o.expr === 'smile' || o.expr === 'happy' || o.expr === 'laugh';
      c.beginPath();
      c.moveTo(ex - R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.quadraticCurveTo(ex, ey + (happyArc ? -R * .11 : R * .09), ex + R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.stroke(); c.restore();
    } else {
      const eyeRy = R * .19 * mix(1, .22, blink);
      c.fillStyle = eyeFill; ell(c, ex, ey, R * .14 * sq, eyeRy); c.fill();
      if (o.ink) { c.strokeStyle = ink; c.lineWidth = R * .029; c.stroke(); }
      if (o.expr === 'smirk' || o.expr === 'bored') { c.save(); ell(c, ex, ey, R * .14 * sq, eyeRy); c.clip(); c.fillStyle = '#151422'; ell(c, ex + yaw * R * .05 * sq, ey + R * .03, R * .085 * sq, R * .12); c.fill(); c.fillStyle = o.lid ?? '#222335'; c.fillRect(ex - R * .2, ey - R * .25, R * .4, R * .2); c.restore(); }
      else {
        c.save(); ell(c, ex, ey, R * .14 * sq, eyeRy); c.clip();
        c.fillStyle = '#151422'; ell(c, ex + yaw * R * .05 * sq, ey + (o.down || 0) * R * .06, R * .085 * sq, R * .12); c.fill();
        c.fillStyle = 'rgba(255,255,255,.95)'; ell(c, ex + yaw * R * .03 - R * .03, ey - R * .05, R * .028, R * .034); c.fill();
        c.restore();
      }
    }
    if (o.lash && blink <= .68) { c.save(); c.strokeStyle = ink; c.lineWidth = R * .035; c.lineCap = 'round'; const ox = ex + sd * R * .1 * sq, oy = ey - R * .14;   // mi cong vểnh ra ngoài
      for (const k of [0, 1]) { c.beginPath(); c.moveTo(ox - sd * R * .02 * k, oy + R * .02 * k); c.quadraticCurveTo(ox + sd * R * .07, oy - R * .02 + R * .03 * k, ox + sd * R * (.1 + .02 * k), oy - R * .08 + R * .05 * k); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,140,170,.28)'; ell(c, ex + sd * R * .04, ey + R * .25, R * .11 * sq, R * .055); c.fill(); }
    // mày lo: đầu trong nhướn lên
    c.strokeStyle = ink; c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath();
    const by = ey - R * (.3 - .05 * blink), inner = o.expr === 'worried' ? -R * .07 : o.expr === 'smirk' || o.expr === 'angry' || o.expr === 'grit' ? R * .07 : 0;
    if (sd < 0) { c.moveTo(ex - R * .13 * sq, by + R * .02); c.lineTo(ex + R * .12 * sq, by + inner); } else { c.moveTo(ex - R * .12 * sq, by + inner); c.lineTo(ex + R * .13 * sq, by + R * .02); } c.stroke();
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
  if (o.expr === 'worried') { c.moveTo(mx - R * .12, my + R * .02); c.quadraticCurveTo(mx - R * .06, my - R * .04, mx, my + R * .01); c.quadraticCurveTo(mx + R * .06, my + R * .05, mx + R * .12, my - R * .01); c.stroke(); }
  else if (o.expr === 'happy' || o.expr === 'grin') {
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(mx - R * .15, my - R * .03);
    c.lineTo(mx + R * .15, my - R * .03);
    c.quadraticCurveTo(mx + R * .14, my + R * .15, mx, my + R * .15);
    c.quadraticCurveTo(mx - R * .14, my + R * .15, mx - R * .15, my - R * .03);
    c.closePath(); c.fill();
  }
  else if (o.expr === 'smile') {
    c.moveTo(mx - R * .14, my - R * .03);
    c.quadraticCurveTo(mx, my + R * .12, mx + R * .14, my - R * .03);
    c.stroke();
  }
  else if (o.expr === 'smirk') {
    const sm = Math.max(-1, Math.min(1, yaw / .25)), pos = Math.max(0, sm), neg = Math.max(0, -sm);
    c.moveTo(mx - R * (.11 + .03 * neg - .01 * pos), my + R * (.02 * pos - .05 * neg));
    c.quadraticCurveTo(mx + R * .02 * sm, my + R * .065, mx + R * (.11 + .03 * pos - .01 * neg), my + R * (.02 * neg - .05 * pos));
    c.stroke();
  }
  else if (o.expr === 'laugh') {
    // Miệng cười chữ D lớn trắng sáng (chuẩn videomau1 12_hug_sunset, 01_hallway)
    c.save(); c.fillStyle = ink;
    c.beginPath();
    c.moveTo(mx - R * .17, my - R * .03);
    c.lineTo(mx + R * .17, my - R * .03);
    c.quadraticCurveTo(mx, my + R * .22, mx - R * .17, my - R * .03);
    c.closePath(); c.fill(); c.restore();
  }
  else if (o.expr === 'grit') {
    // Miệng cắn răng trắng có vạch dọc chia kẽ răng (chuẩn videomau1 04_run_hay, 09_skid_land, 11_prone_reach)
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
  }
  else if (o.expr === 'shock' || o.expr === 'gasp') {
    // Miệng chữ O tròn trắng mở lớn (chuẩn videomau1 01_hallway)
    c.save(); c.fillStyle = ink;
    ell(c, mx, my + R * .02, R * .085, R * .105); c.fill();
    c.restore();
  }
  else if (o.expr === 'talk') {
    const open = clamp01(o.mouthOpen ?? 1);
    c.fillStyle = ink; ell(c, mx, my, mix(.07, .1, open) * R, mix(.025, .07, open) * R); c.fill();
  }
  else { c.moveTo(mx - R * .07, my); c.lineTo(mx + R * .07, my); c.stroke(); }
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
      if (S.clipCol) {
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
export { DARK_HEAD, CLEO_HEAD, headBall, face, sweat, longHairBack, wavyHairBack, wavyHairFront, longHairFront, afro, bobHair, bunHair, partedHair, puffsHair, beanieHat, headPhones, neckPhones, drawBackViewHair };
