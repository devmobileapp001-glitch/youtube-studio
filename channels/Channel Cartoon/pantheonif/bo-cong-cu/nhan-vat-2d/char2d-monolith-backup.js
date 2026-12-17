// NHÂN VẬT 2D PANTHEONIF: component dùng lại (chốt 28/11/2026). Bản thiết kế + luật: README.md cùng thư mục.
// Rút từ phim mẫu channels/pantheonif/videos/crush-mafia/film2d/main.js (khung mẫu v43 + chuyển động v1).
// Ghi chú bối cảnh: bố trí người, ghế và bàn theo cùng phối cảnh; xếp quần chúng theo điểm chân.
// Khi ôm, hôn hoặc có gương, dò lớp hình ở khung áp sát nhất. Giữ hai mặt dễ đọc và bàn tay có điểm tựa.
// Dùng: import * as C2 from '<đường dẫn>/char2d.js'; C2.setCanvas(1920, 1080);
//   C2.person(ctx, { ...C2.BO, H: 150 }, { x, y, f, look, down, expr, legPose, armNear, armFar, nearMode, farMode, prop })
//   rồi C2.doubleRim(ctxĐích, lớpNhânVật) và vẽ lớp nhân vật lên trên (viền kép nằm SAU nhân vật).
let W = 1920, H = 1080;
export function setCanvas(w, h) { W = w; H = h; }
const mkC = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const LIGHT = [-1, -.8];   // nguồn sáng trên-trái
// NẮM TAY VẼ BẰNG CODE (28/11): đường vector dò từ hình người dùng gửi (Desktop/Screenshot 2026-11-28 at 16.23.20.png), không dùng ảnh.
// Đơn vị = bề rộng nắm tay; gốc (0,0) = giữa cổ tay, trục -y = hướng ngón. FIST_SILH: hình bóng; FIST_LINES: nét sáng giữa các ngón.
const FIST_SILH = new Path2D("M-0.2612 -1.3961 L-0.1292 -1.3961 L-0.1208 -1.3933 L-0.0983 -1.3792 L-0.0927 -1.3624 L-0.0927 -1.3315 L-0.0899 -1.3287 L-0.0674 -1.3287 L-0.0562 -1.3511 L-0.0449 -1.3624 L-0.0309 -1.3680 L0.0056 -1.3624 L0.0758 -1.3427 L0.0955 -1.3315 L0.1039 -1.3202 L0.1124 -1.2949 L0.1152 -1.2669 L0.1376 -1.2669 L0.1433 -1.2837 L0.1573 -1.2978 L0.1798 -1.3062 L0.2163 -1.3034 L0.3034 -1.2781 L0.3174 -1.2640 L0.3230 -1.2472 L0.3202 -1.2079 L0.3090 -1.1657 L0.3118 -1.1404 L0.3371 -1.1433 L0.3539 -1.2163 L0.3708 -1.2360 L0.3820 -1.2416 L0.4129 -1.2444 L0.4972 -1.2191 L0.4972 -1.0421 L0.4916 -1.0281 L0.4916 -1.0056 L0.4972 -1.0028 L0.4944 -0.5028 L0.4831 -0.4185 L0.4663 -0.3596 L0.4410 -0.3118 L0.4129 -0.2837 L0.4242 -0.0028 L-0.2051 -0.0028 L-0.2022 -0.0534 L-0.1966 -0.0815 L-0.1966 -0.1180 L-0.1938 -0.1208 L-0.1938 -0.2669 L-0.2022 -0.2949 L-0.2388 -0.3539 L-0.3399 -0.4888 L-0.3904 -0.5646 L-0.5000 -0.7528 L-0.5000 -0.8989 L-0.4607 -1.0112 L-0.4607 -1.0197 L-0.4438 -1.0590 L-0.4410 -1.0758 L-0.3989 -1.1854 L-0.3736 -1.2079 L-0.3146 -1.2079 L-0.3118 -1.2107 L-0.3118 -1.2388 L-0.3034 -1.2697 L-0.2978 -1.2781 L-0.2978 -1.2893 L-0.2781 -1.3539 L-0.2612 -1.3933Z");
const FIST_LINES = ["M-0.0927 -1.3455 L-0.0927 -1.3315 L-0.0899 -1.3287 L-0.0702 -1.3287 L-0.0702 -1.3258 L-0.0758 -1.3146 L-0.0787 -1.2921 L-0.0843 -1.2809 L-0.0871 -1.2556 L-0.0927 -1.2472 L-0.0927 -1.2331 L-0.1011 -1.2079 L-0.1011 -1.1938 L-0.1096 -1.1685 L-0.1124 -1.1433 L-0.1067 -1.1376 L-0.1011 -1.1376 L-0.0871 -1.1292 L-0.0730 -1.1264 L-0.0590 -1.1180 L-0.0309 -1.1096 L-0.0253 -1.1039 L0.0112 -1.0927 L0.0169 -1.0871 L0.0309 -1.0843 L0.0365 -1.0787 L0.0506 -1.0758 L0.0590 -1.0702 L0.0674 -1.0702 L0.0730 -1.0787 L0.0730 -1.0927 L0.0815 -1.1208 L0.0843 -1.1489 L0.0899 -1.1601 L0.0927 -1.1882 L0.0983 -1.2022 L0.0983 -1.2135 L0.1067 -1.2416 L0.1067 -1.2556 L0.1096 -1.2584 L0.1124 -1.2781 L0.1124 -1.2697 L0.1152 -1.2669 L0.1348 -1.2669 L0.1292 -1.2472 L0.1292 -1.2331 L0.1208 -1.2079 L0.1180 -1.1826 L0.1124 -1.1713 L0.1124 -1.1573 L0.1039 -1.1320 L0.1011 -1.1011 L0.0955 -1.0899 L0.0927 -1.0590 L0.0871 -1.0478 L0.0843 -1.0169 L0.0787 -1.0056 L0.0758 -0.9747 L0.0702 -0.9635 L0.0702 -0.9466 L0.0674 -0.9438 L0.0674 -0.8989 L0.0702 -0.8961 L0.0702 -0.8820 L0.0758 -0.8764 L0.0787 -0.8652 L0.0955 -0.8483 L0.1096 -0.8399 L0.1404 -0.8287 L0.1742 -0.8287 L0.1910 -0.8371 L0.1966 -0.8371 L0.2163 -0.8511 L0.2360 -0.8764 L0.2528 -0.9129 L0.2556 -0.9326 L0.2612 -0.9410 L0.2640 -0.9607 L0.2697 -0.9719 L0.2725 -0.9944 L0.2781 -1.0056 L0.2809 -1.0281 L0.2865 -1.0393 L0.2893 -1.0646 L0.2949 -1.0758 L0.2978 -1.1039 L0.3034 -1.1152 L0.3090 -1.1517 L0.3090 -1.1433 L0.3118 -1.1404 L0.3315 -1.1404 L0.3315 -1.1348 L0.3258 -1.1208 L0.3258 -1.1096 L0.3202 -1.0983 L0.3174 -1.0702 L0.3118 -1.0590 L0.3090 -1.0309 L0.3034 -1.0197 L0.3006 -0.9916 L0.2921 -0.9663 L0.2921 -0.9522 L0.2865 -0.9382 L0.2865 -0.9185 L0.2837 -0.9157 L0.2865 -0.8876 L0.2921 -0.8708 L0.3062 -0.8539 L0.3343 -0.8371 L0.3624 -0.8287 L0.3904 -0.8287 L0.4242 -0.8427 L0.4410 -0.8567 L0.4579 -0.8820 L0.4747 -0.9326 L0.4916 -1.0112 L0.4916 -1.0056 L0.4972 -1.0028 L0.4972 -0.9551 L0.4916 -0.9410 L0.4916 -0.9298 L0.4888 -0.9270 L0.4888 -0.9157 L0.4831 -0.9045 L0.4803 -0.8848 L0.4579 -0.8483 L0.4410 -0.8315 L0.4101 -0.8146 L0.3989 -0.8146 L0.3961 -0.8118 L0.3567 -0.8118 L0.3539 -0.8146 L0.3315 -0.8174 L0.3146 -0.8258 L0.2921 -0.8427 L0.2640 -0.8820 L0.2416 -0.8455 L0.2247 -0.8287 L0.2051 -0.8174 L0.1826 -0.8146 L0.1798 -0.8118 L0.1376 -0.8118 L0.1348 -0.8146 L0.1124 -0.8174 L0.1067 -0.8230 L0.1011 -0.8230 L0.0871 -0.8315 L0.0646 -0.8511 L0.0506 -0.8792 L0.0478 -0.9101 L0.0449 -0.9129 L0.0225 -0.8933 L0.0056 -0.8848 L-0.0028 -0.8848 L-0.0253 -0.8764 L-0.0730 -0.8736 L-0.0758 -0.8708 L-0.0674 -0.8624 L-0.0253 -0.8371 L0.0253 -0.7978 L0.0871 -0.7331 L0.1011 -0.7107 L0.1067 -0.6938 L0.0983 -0.7051 L0.0112 -0.7893 L-0.0674 -0.8427 L-0.1545 -0.8848 L-0.2303 -0.9101 L-0.2416 -0.9101 L-0.2640 -0.9185 L-0.2753 -0.9185 L-0.3006 -0.9354 L-0.2978 -0.9382 L-0.2781 -0.9298 L-0.2669 -0.9298 L-0.2584 -0.9242 L-0.2388 -0.9213 L-0.2303 -0.9157 L-0.2079 -0.9129 L-0.1994 -0.9073 L-0.1882 -0.9073 L-0.1657 -0.8989 L-0.1236 -0.8961 L-0.1208 -0.8933 L-0.0618 -0.8933 L-0.0590 -0.8961 L-0.0281 -0.8989 L0.0140 -0.9185 L0.0393 -0.9410 L0.0562 -0.9663 L0.0562 -0.9719 L0.0646 -0.9860 L0.0674 -1.0169 L0.0702 -1.0197 L0.0702 -1.0393 L0.0646 -1.0449 L0.0000 -1.0674 L-0.0084 -1.0730 L-0.0225 -1.0758 L-0.0506 -1.0899 L-0.0646 -1.0927 L-0.0787 -1.1011 L-0.0843 -1.1011 L-0.0983 -1.1096 L-0.1039 -1.1096 L-0.1376 -1.1264 L-0.1433 -1.1264 L-0.1573 -1.1348 L-0.1826 -1.1433 L-0.1882 -1.1489 L-0.1938 -1.1489 L-0.2135 -1.1601 L-0.2191 -1.1601 L-0.2331 -1.1685 L-0.2388 -1.1685 L-0.2528 -1.1770 L-0.2781 -1.1854 L-0.2837 -1.1910 L-0.3343 -1.2079 L-0.3146 -1.2079 L-0.3118 -1.2107 L-0.3118 -1.2275 L-0.2837 -1.2135 L-0.2781 -1.2135 L-0.2725 -1.2079 L-0.2584 -1.2051 L-0.2528 -1.1994 L-0.2331 -1.1938 L-0.2079 -1.1798 L-0.2022 -1.1798 L-0.1882 -1.1713 L-0.1826 -1.1713 L-0.1685 -1.1629 L-0.1376 -1.1517 L-0.1320 -1.1573 L-0.1320 -1.1713 L-0.1264 -1.1826 L-0.1236 -1.2051 L-0.1124 -1.2444 L-0.1124 -1.2556 L-0.1067 -1.2669 L-0.1067 -1.2809 L-0.0983 -1.3062 L-0.0983 -1.3202 L-0.0955 -1.3230 L-0.0927 -1.3427Z", "M0.4101 -0.2809 L0.4129 -0.2809 L0.4129 -0.2612 L0.4101 -0.2640 L0.3961 -0.2584 L0.3708 -0.2584 L0.4017 -0.2725 L0.4073 -0.2781Z"].map(d => new Path2D(d));
const FIST_INDEX = { x: -.298, y: -1.986, w: .169, h: .702, r: .084 };   // ngón trỏ duỗi (tay chỉ)
const FIST_WRIST_CX = .10955;   // tâm cổ tay của FIST_SILH (mép -0.2051..+0.4242) để căn giữa cổ tay áo

// ───────── công cụ tô khối ─────────
// shade(ctx, draw, color, dist, blur): mảng tối hình lưỡi liềm phía NGƯỢC sáng, cạnh mềm, chỉ nằm trong hình
function crescent(ctx, draw, color, dist, blur, dir = LIGHT, alpha = 1) {
  const A = mkC(), a = A.getContext('2d'); a.fillStyle = color; draw(a);
  a.globalCompositeOperation = 'destination-out'; a.filter = `blur(${blur}px)`; a.translate(dir[0] * dist, dir[1] * dist); a.fillStyle = '#000'; draw(a);
  a.setTransform(1, 0, 0, 1, 0, 0); a.filter = 'none'; a.globalCompositeOperation = 'destination-in'; a.fillStyle = '#000'; draw(a);
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(A, 0, 0); ctx.restore();
}
// vệt bóng do vật A đè lên vật B: bóng của A (lệch về phía ngược sáng, mờ) chỉ trong B
function castOn(ctx, drawB, drawA, color, off, blur) {
  const A = mkC(), a = A.getContext('2d'); a.filter = `blur(${blur}px)`; a.translate(-LIGHT[0] * off, -LIGHT[1] * off); a.fillStyle = color; drawA(a);
  a.setTransform(1, 0, 0, 1, 0, 0); a.filter = 'none'; a.globalCompositeOperation = 'destination-in'; a.fillStyle = '#000'; drawB(a); ctx.drawImage(A, 0, 0);
}
// viền kép lệch + glow quanh cả hình bóng (đặt SAU nhân vật)
function doubleRim(ctx, layer, o = {}) {
  const w = o.w ?? 7, off = o.off ?? 5, cols = [[o.cool ?? '#92adf3', -LIGHT[0] * off, -LIGHT[1] * off], [o.warm ?? '#f7ccb0', LIGHT[0] * off, LIGHT[1] * off]];
  for (const [col, dx, dy] of cols) {
    const T = mkC(), t = T.getContext('2d'); t.drawImage(layer, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, W, H);
    const D = mkC(), d = D.getContext('2d'); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; d.drawImage(T, dx + Math.cos(a) * w, dy + Math.sin(a) * w); }
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = .55; ctx.drawImage(D, 0, 0); ctx.restore();   // glow
    ctx.save(); ctx.filter = 'blur(.8px)'; ctx.drawImage(D, 0, 0); ctx.restore();
  }
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };

// ───────── NHÂN VẬT (mảng vector theo bộ phận) ─────────
const DARK_HEAD = ['#3e3d4d', '#2a283d', '#1b1a2c'];
const CLEO_HEAD = ['#fffdf9', '#f3eff0', '#d8d3df'];
function headBall(c, x, y, R, palette = DARK_HEAD) {
  const g = c.createRadialGradient(x - R * .15, y - R * .2, R * .1, x, y, R);
  g.addColorStop(0, palette[0]); g.addColorStop(.6, palette[1]); g.addColorStop(1, palette[2]);
  c.fillStyle = g; ell(c, x, y, R, R); c.fill();
}
function face(c, x, y, R, o) {   // mặt trắng trượt trên cầu: o.look (-1..1), o.down, o.expr, o.blink (0..1)
  const ink = o.ink ?? '#f6f1e6', eyeFill = o.ink ? '#fffdfb' : ink;
  const yaw = Math.max(-1, Math.min(1, o.look || 0)), blink = clamp01(o.blink || 0);
  const fx = x + yaw * R * .38, fy = y + (o.down || 0) * R * .22;
  for (const sd of [-1, 1]) {
    const farAmt = clamp01(-sd * yaw / .35);
    const sq = mix(1, .7, farAmt), sp = mix(1, .8, farAmt);
    const ex = fx + sd * R * .3 * sp, ey = fy - R * .02;
    if (blink > .68) {
      c.save(); c.strokeStyle = ink; c.lineWidth = R * .055; c.lineCap = 'round';
      const happyArc = o.expr === 'smile' || o.expr === 'happy';
      c.beginPath();
      c.moveTo(ex - R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.quadraticCurveTo(ex, ey + (happyArc ? -R * .10 : R * .09), ex + R * .13 * sq, ey + (happyArc ? R * .03 : -R * .01));
      c.stroke(); c.restore();
    } else {
      const eyeRy = R * .19 * mix(1, .22, blink);
      c.fillStyle = eyeFill; ell(c, ex, ey, R * .14 * sq, eyeRy); c.fill();
      if (o.ink) { c.strokeStyle = ink; c.lineWidth = R * .029; c.stroke(); }
      if (o.expr === 'smirk' || o.expr === 'bored') { c.save(); ell(c, ex, ey, R * .14 * sq, eyeRy); c.clip(); c.fillStyle = '#1e1c2c'; ell(c, ex + yaw * R * .05 * sq, ey + R * .03, R * .085 * sq, R * .12); c.fill(); c.fillStyle = o.lid ?? '#2a283d'; c.fillRect(ex - R * .2, ey - R * .25, R * .4, R * .2); c.restore(); }
      else {
        c.save(); ell(c, ex, ey, R * .14 * sq, eyeRy); c.clip();
        c.fillStyle = '#1e1c2c'; ell(c, ex + yaw * R * .05 * sq, ey + (o.down || 0) * R * .06, R * .085 * sq, R * .12); c.fill();
        c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, ex + yaw * R * .03 - R * .03, ey - R * .05, R * .025, R * .03); c.fill();
        c.restore();
      }
    }
    if (o.lash && blink <= .68) { c.save(); c.strokeStyle = ink; c.lineWidth = R * .035; c.lineCap = 'round'; const ox = ex + sd * R * .1 * sq, oy = ey - R * .14;   // mi cong vểnh ra ngoài
      for (const k of [0, 1]) { c.beginPath(); c.moveTo(ox - sd * R * .02 * k, oy + R * .02 * k); c.quadraticCurveTo(ox + sd * R * .07, oy - R * .02 + R * .03 * k, ox + sd * R * (.1 + .02 * k), oy - R * .08 + R * .05 * k); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,140,170,.28)'; ell(c, ex + sd * R * .04, ey + R * .25, R * .11 * sq, R * .055); c.fill(); }
    // mày lo: đầu trong nhướn lên
    c.strokeStyle = ink; c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath();
    const by = ey - R * (.3 - .05 * blink), inner = o.expr === 'worried' ? -R * .07 : o.expr === 'smirk' || o.expr === 'angry' ? R * .06 : 0;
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
  else if (o.expr === 'smile' || o.expr === 'happy') {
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
function glove(c, x, y, s, rot, flip = 1) {   // găng kiểu mitten: khối tròn mập, 4 ngón dính liền chỉ tách bằng rãnh sáng mảnh, ngón cái tách
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip * s, s);
  c.fillStyle = '#35283a'; rr(c, -30, -34, 66, 70, 26); c.fill();
  c.beginPath(); c.ellipse(-22, -30, 14, 24, -.7, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, -30, 6, 66, 30, 14); c.fill();
  c.strokeStyle = 'rgba(200,180,225,.5)'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const yy of [-12, 2, 16]) { c.beginPath(); c.moveTo(14, yy); c.lineTo(34, yy); c.stroke(); }
  c.fillStyle = 'rgba(170,150,200,.25)'; ell(c, -6, -18, 16, 9, -.3); c.fill();
  c.restore();
}

// ───────── NHÂN VẬT DỰNG THEO SỐ ĐO KHUNG GỐC (H = đường kính đầu) ─────────
// cao ≈3.7H (teen) · thân rộng .75–.95H, cao 1.5H · đầu đặt thẳng lên cổ áo (lún .08H) · tay áo dày .26H ép sát thân, cẳng tay gập lên ·
// nắm găng ≈.34H · chân ống .24H dài 1.15H khép (hở .05H), mép sáng phía đèn · giày nhỏ tròn .4H
const P2 = (x, y) => [x, y];
function tubeFn(pts, w) { return k => { k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = w; k.strokeStyle = k.fillStyle; k.beginPath(); k.moveTo(...pts[0]); for (const p of pts.slice(1)) k.lineTo(...p); k.stroke(); }; }
function traceTaper(k, p0, p1, w0, w1, reset = true) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
  const r0 = w0 * .5, r1 = w1 * .5;
  if (reset) k.beginPath();
  if (L <= Math.abs(r0 - r1) + 1e-4) {
    const [cx, cy, r] = r0 >= r1 ? [p0[0], p0[1], r0] : [p1[0], p1[1], r1];
    if (!reset) k.moveTo(cx + r, cy);
    k.arc(cx, cy, r, 0, Math.PI * 2);
    return;
  }
  const base = Math.atan2(dy, dx), th = Math.acos((r0 - r1) / L);
  if (!reset) k.moveTo(p0[0] + Math.cos(base + th) * r0, p0[1] + Math.sin(base + th) * r0);
  k.arc(p0[0], p0[1], r0, base + th, base - th);
  k.arc(p1[0], p1[1], r1, base - th, base + th);
  k.closePath();
}
function taperFn(pts, w0, w1) { return k => { traceTaper(k, pts[0], pts[1], w0, w1); k.fill(); }; }
// BÀN TAY theo khung gốc (giây 24, 186): găng xanh than, viền sáng do doubleRim lo; kẽ ngón = nét sáng mảnh
const GL = '#2d2236', GLINE = 'rgba(214,196,232,.55)';
function capsule(c, x1, y1, x2, y2, r, fill, line) { c.save(); c.lineCap = 'round'; c.strokeStyle = line; c.lineWidth = r * 2 + 2.4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = fill; c.lineWidth = r * 2; c.stroke(); c.restore(); }
// TAY NẮM (khung gốc 24 s): 4 ngón = 4 thanh ngang xếp chồng, MỖI THANH viền sáng riêng; ngón cái = thanh trên cùng
function fist(c, x, y, Hh, rot, col = GL, mode = 'fist') {
  const u = Hh * .062, ln = 'rgba(232,214,236,.75)';   // rộng ≈.23H = tay buông c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = col; rr(c, -1.6 * u, -1.7 * u, 2.2 * u, 3.4 * u, .9 * u); c.fill();                      // lòng/lưng bàn tay phía sau
  const bar = (x0, y0, len, r) => { c.fillStyle = col; rr(c, x0, y0 - r, len, 2 * r, r); c.fill(); c.strokeStyle = ln; c.lineWidth = Math.max(.9, u * .09); rr(c, x0, y0 - r, len, 2 * r, r); c.stroke(); };
  for (let i = 0; i < 4; i++) bar(-.9 * u, -.75 * u + i * .78 * u, 2.9 * u - (i === 3 ? .3 * u : 0), .39 * u);
  bar(-1.6 * u, -1.55 * u, 2.5 * u, .36 * u);                                                             // ngón cái
  if (mode === 'point') bar(1.2 * u, -.75 * u, 2.4 * u, .37 * u);
  c.restore();
}
// TAY CẦM VẬT (chép khung gốc 186 s, tay cầm điện thoại): chỉ 4 ngón tròn song song quấn ngang mép vật, mỗi ngón viền sáng mảnh,
// ngón cái nằm dọc mép trên; lòng bàn tay khuất sau vật. Không thêm chi tiết.
function holdHand(c, x, y, Hh, ang, col = GL) {
  const H = Hh, ln = 'rgba(232,214,236,.75)', r = .042 * H, len = .19 * H; c.save(); c.translate(x, y); c.rotate(ang);
  const cap = (x1, y1, x2, y2) => { c.lineCap = 'round'; c.strokeStyle = ln; c.lineWidth = 2 * r + 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col; c.lineWidth = 2 * r; c.stroke(); };
  cap(-.07 * H, -.13 * H, .06 * H, -.13 * H);                                           // ngón cái dọc mép trên
  for (let i = 0; i < 4; i++) { const yy = -.07 * H + i * .075 * H; cap(-len / 2 + .01 * H * i, yy, len / 2 - .015 * H * i, yy); }
  c.restore();
}
// TAY BUÔNG (khung gốc 186 s): rộng ≈ bằng 1 ống chân (.22H), dài ≈.34H; khối mịn, đáy chỉ gợn rất nhẹ 4 đầu ngón; ngón cái nhỏ ép sát
function relaxHand(c, x, y, Hh, sd, col = GL) {
  const H = Hh; c.save(); c.translate(x, y); c.scale(sd * .95, .95); c.fillStyle = col;
  c.beginPath(); c.moveTo(-.1 * H, -.06 * H); c.lineTo(.1 * H, -.06 * H); c.bezierCurveTo(.13 * H, .06 * H, .13 * H, .18 * H, .115 * H, .245 * H);
  for (let i = 0; i < 4; i++) { const x0 = .115 * H - i * .058 * H, x1 = x0 - .058 * H; c.quadraticCurveTo((x0 + x1) / 2, .3 * H, x1, .25 * H); }
  c.bezierCurveTo(-.125 * H, .15 * H, -.12 * H, .04 * H, -.1 * H, -.06 * H); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(-.112 * H, .08 * H, .036 * H, .07 * H, .25, 0, Math.PI * 2); c.fill();
  c.restore();
}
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
  return { hasTurn, turn, absT: Math.abs(turn), f };
};
function legGeom(S, P) {
  const { hasTurn, turn, absT, f } = resolveTurn(P);
  const H = S.H, legL = (S.legL ?? 1.42) * H, y = P.y, hip = y - legL - .08 * H, legTop = hip - .05 * H, legBot = y - .1 * H, L = (legBot - legTop) * .5;
  const pose = P.legPose || STAND, out = {}, baseGap = S.hipGap ?? .165, hipGap = hasTurn ? mix(baseGap + .013, baseGap, absT) : baseGap;
  for (const sd of [-1, 1]) { const key = sd === f ? 'face' : 'back', [th, kn] = pose[key], hx = P.x + sd * hipGap * H;
    const k = [hx + Math.sin(th) * L * turn, legTop + Math.cos(th) * L], a2 = th - kn, an = [k[0] + Math.sin(a2) * L * turn, k[1] + Math.cos(a2) * L]; out[sd] = { hip: [hx, legTop], knee: k, ankle: an, sd }; }
  const shift = legBot - Math.max(out[-1].ankle[1], out[1].ankle[1]);
  return { out, shift, legBot };
}
function person(c, S, P) {
  const G = legGeom(S, P); c.save(); c.translate(0, G.shift); const r = personBody(c, S, { ...P, _legs: G.out, _shift: G.shift }); c.restore(); return r;
}
function drawLeg(c, S, P, L, dark) {
  const { hasTurn, turn, absT, f } = resolveTurn(P);
  const darkAmt = typeof dark === 'number' ? clamp01(dark) : (dark ? 1 : 0);
  const H = S.H, col = darkAmt > 0 ? mixHex(S.pants, S.pantsDark, darkAmt) : S.pants;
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
  segment(L.hip, L.knee, thigh, S.thighW ?? .155, .1);
  segment(L.knee, L.ankle, shin, .1, .085);
  // Cùng chiều với hai đoạn chân để vùng nối gối và cổ chân đặc liền.
  outline.moveTo(L.knee[0] + .1 * H, L.knee[1]);
  outline.arc(...L.knee, .1 * H, 0, -Math.PI * 2, true);
  outline.closePath();
  outline.moveTo(L.ankle[0] - .085 * H, L.ankle[1]);
  outline.arc(...L.ankle, .085 * H, Math.PI, 0, true);
  outline.closePath();

  const nearPal = S.legShade?.near, farPal = S.legShade?.far;
  const palette = nearPal && farPal ? (darkAmt <= 0 ? nearPal : darkAmt >= 1 ? farPal : nearPal.map((v, i) => mixHex(v, farPal[i], darkAmt))) : (darkAmt >= .5 ? farPal : nearPal);
  c.fillStyle = col;
  if (S.legShade?.followKnee) {
    c.fillStyle = palette[2]; c.fill(outline);
    c.save(); c.clip(outline);
    const kneeNormal = [(thigh[0] + shin[0]) / 2, (thigh[1] + shin[1]) / 2];
    c.beginPath();
    c.moveTo(...edge(L.hip, thigh, -.04));
    c.lineTo(...edge(L.knee, kneeNormal, -.035));
    c.lineTo(...edge(L.ankle, shin, -.025));
    c.strokeStyle = palette[1];
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = .085 * H;
    c.filter = `blur(${.031 * H}px)`;
    c.stroke(); c.restore();
  } else {
    if (palette) {
      const light = c.createLinearGradient(...edge(L.knee, shin, -.12), ...edge(L.knee, shin, .12));
      light.addColorStop(0, palette[0]);
      light.addColorStop(.35, palette[1]);
      light.addColorStop(1, palette[2]);
      c.fillStyle = light;
    }
    c.fill(outline);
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
    const centerOff = (tDir * .055 + sd * .02 * (1 - absTurn)) * H;
    const halfW = mix(.135, .185, absTurn) * H;
    const leftX = sx + centerOff - halfW, rightX = sx + centerOff + halfW;
    const peakX = sx + (tDir * .03 + sd * .018 * (1 - absTurn)) * H;
    const sh = (S.shoeH ?? .20) * H, soleH = sh * .35;
    const leftDrop = ((tDir < 0 ? -tDir : 0) * .014 - (tDir > 0 ? tDir : 0) * .010) * H;
    const rightDrop = ((tDir > 0 ? tDir : 0) * .014 - (tDir < 0 ? -tDir : 0) * .010) * H;
    const leftY = sy + leftDrop, rightY = sy + rightDrop, baseY = (leftY + rightY) * .5;
    const toeCtrl = mix(.52, .62, absTurn), heelCtrl = mix(.52, .38, absTurn);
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

    const domeGrad = c.createLinearGradient(peakX, baseY - sh, peakX, baseY + .01 * H);
    domeGrad.addColorStop(0, shadeHex(S.shoe, .18 - .11 * darkAmt));
    domeGrad.addColorStop(.55, shadeHex(S.shoe, -.10 * darkAmt));
    domeGrad.addColorStop(1, shadeHex(S.shoe, -.06 - .11 * darkAmt));
    c.fillStyle = domeGrad;
    c.fill(dome);

    c.save();
    c.clip(dome);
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
    c.strokeStyle = 'rgba(255,255,255,.26)';
    c.lineWidth = Math.max(1, .009 * H);
    c.beginPath();
    c.moveTo(sL + .015 * H, leftY - soleH + .004 * H);
    c.lineTo(sR - .015 * H, rightY - soleH + .004 * H);
    c.stroke();
    c.restore();
  }
}
// Mọi preset dùng chung quy tắc cỡ, nét và lớp tay; đạo cụ theo tay cầm; chi tiết thân áo theo trang phục.
function personBody(c, S, P) {
  const { hasTurn, turn, absT, f } = resolveTurn(P);
  const H = S.H * (S.sizeScale ?? 1), x = P.x, y = P.y, legL = (S.legL ?? 1.42) * H, torH = (S.torH ?? 1.12) * H;
  const tw = (S.torsoWidth?.(S) ?? S.tw ?? .68) * H * (hasTurn ? mix(1.06, 1, absT) : 1);   // đo khung gốc 186 s: đầu 1 : thân 1.1 : chân 1.45 : giày .15
  const hip = y - legL - .08 * H, top = hip - torH, cx = x;
  const pinkOffShoulder = S.deco === CLEO.deco && S.torso === CLEO_CARDIGAN;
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
  const handSize = S.handStyle?.size ?? .22;
  const wristInset = .035 * H;
  const sw = (S.sleeveW ?? .2) * H;
  const swS = sw * (S.sleeveTop ?? 1.24), swE = sw * (S.sleeveElbow ?? .95), swH = sw * (S.sleeveWrist ?? .74);
  // tay xa (sau thân), đồng thời hỗ trợ armL / armR và góc xoay liên tục turn (-1..0..1); vai trên rộng và thuôn dần về cổ tay
  const arm = (sd, A) => { const sx = cx + sd * (tw / 2 + (hasTurn ? mix(.014, -.002, absT) : -.002) * H), sy = top + (swS + (S.softArm ? 0 : .024 * H)) * .49, L1 = .5 * H, L2 = .46 * H;   // tay áo dính liền mép thân (khung 123/126 s: không có khe giữa tay và thân)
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
      const frontOut = Math.sin(spreadAng + .045 * (1 - absT)) * (1 - absT) + bendOut;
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
    traceTaper(k, a.s, a.e, swS + pad, swE + pad, false);
    traceTaper(k, a.e, a.h, swE + pad, swH + pad, false);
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
    // Cat phang dau co tay tai a.h va to lien mach ca canh tay de khop khuyu khong bi nep tron.
    c.save();
    {
      const fdx = a.h[0] - a.e[0], fdy = a.h[1] - a.e[1], fLen = Math.hypot(fdx, fdy) || 1;
      const ux = fdx / fLen, uy = fdy / fLen, px = -uy, py = ux, pad = 2.5 * H;
      c.beginPath();
      c.moveTo(a.h[0] + px * pad, a.h[1] + py * pad);
      c.lineTo(a.h[0] - px * pad, a.h[1] - py * pad);
      c.lineTo(a.h[0] - px * pad - ux * pad, a.h[1] - py * pad - uy * pad);
      c.lineTo(a.h[0] + px * pad - ux * pad, a.h[1] + py * pad - uy * pad);
      c.closePath();
      c.clip();
    }
    if (S.softArm) {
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
    if (S.cuff) {
      c.save();
      traceTaper(c, a.e, a.h, swE, swH); c.clip();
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
    const nearHandCol = S.handStyle?.near ?? '#121016', farHandCol = S.handStyle?.far ?? '#241b2c';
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
  torsoDetails(c, S, cx, top, hip, tw, H);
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
  if (S.deco) S.deco(c, cx, top, hip, tw, H, hasTurn ? turn : f, traceTorso, P._legs);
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
  // tóc sau (afro/dài) vẽ trước đầu
  if (lift > 0) {
    const neck = c.createLinearGradient(hx - .10 * H, top, hx + .10 * H, top);
    const palette = S.headPalette ?? DARK_HEAD;
    neck.addColorStop(0, palette[0]); neck.addColorStop(1, palette[2]);
    c.fillStyle = neck;
    rr(c, hx - .097 * H, hy + R - .095 * H, .194 * H, lift + .12 * H, .048 * H);
    c.fill();
  }
  headBall(c, hx, hy, R, S.headPalette);
  const headTurn = P.headTurn !== undefined ? Math.max(-1, Math.min(1, P.headTurn)) : turn;
  const faceYaw = hasTurn ? ((P.look ?? .58) * headTurn + (P.gaze ?? 0)) : ((P.look ?? 0) * f);
  face(c, hx, hy, R, { look: faceYaw, down: P.down || 0, expr: P.expr, blink: P.blink || 0, mouthOpen: P.mouthOpen, lash: S.lash, ink: S.faceInk, lid: S.headPalette?.[1], glasses: S.glasses, glassesCol: S.glassesCol, glassesChain: S.glassesChain, facialHair: S.facialHair, facialHairCol: S.facialHairCol });
  const drawFrontHair = c => {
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
    C 1.56,-.47 1.21,-.89 .90,-1.07 Z`);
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
  c.fillStyle = col; c.fill(dome);
  crescent(c, k => k.fill(dome), shadeHex(col, -.24), R * .18, 6);
  // Vành mũ đan gân
  c.fillStyle = shadeHex(col, .08);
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
  c.fillStyle = col; c.fill(p);
  crescent(c, k => k.fill(p), shadeHex(col, -.24), R * .16, 5);
  c.strokeStyle = streak ? 'rgba(255,255,255,.65)' : 'rgba(255,255,255,.24)';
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
    c.fillStyle = col; ell(c, cx0, cy0, cupR * .75, cupR * 1.12); c.fill();
    c.fillStyle = kind === 'earmuffs' ? '#586073' : '#4a9eff';
    ell(c, cx0, cy0, cupR * .38, cupR * .65); c.fill();
  }
  c.restore();
}
function neckPhones(c, cx, y, H, col = '#e6eaf2') {
  c.save();
  c.strokeStyle = shadeHex(col, -.22); c.lineWidth = .045 * H; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, y - .01 * H, .21 * H, Math.PI * .15, Math.PI * .85); c.stroke();
  for (const s of [-1, 1]) {
    c.fillStyle = col; ell(c, cx + s * .22 * H, y + .03 * H, .062 * H, .078 * H, s * .25); c.fill();
    c.fillStyle = '#33394a'; ell(c, cx + s * .22 * H, y + .03 * H, .03 * H, .04 * H, s * .25); c.fill();
  }
  c.restore();
}
function mulb(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function parseRGB(c) {
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  const m = c.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
}
function shadeHex(h, k) { const [r, g, b] = parseRGB(h); const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function mixHex(a, b, u) {
  const [ar, ag, ab] = parseRGB(a), [br, bg, bb] = parseRGB(b), t = clamp01(u);
  const hex = v => Math.round(v).toString(16).padStart(2, '0');
  return `#${hex(mix(ar, br, t))}${hex(mix(ag, bg, t))}${hex(mix(ab, bb, t))}`;
}

function torsoDetails(c, spec, x, top, hip, w, h) {
  function seam(ax, ay, bx, by, contrast = .30) {
    c.lineCap = 'round';
    c.lineWidth = h * .022;
    c.strokeStyle = 'rgba(32,24,39,' + contrast + ')';
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.lineWidth = h * .010;
    c.strokeStyle = 'rgba(251,230,211,' + contrast * .64 + ')';
    c.beginPath(); c.moveTo(ax, ay - .014 * h); c.lineTo(bx, by - .014 * h); c.stroke();
  }
  if (spec.deco === BO.deco) {
    for (const side of [-1, 1]) {
      seam(x + side * .36 * w, hip - .30 * h, x + side * .18 * w, hip - .22 * h, .46);
    }
  } else if (spec.deco === MAX.deco) {
    for (const side of [-1, 1]) {
      seam(x + side * .28 * w, hip - .51 * h, x + side * .19 * w, hip - .38 * h, .37);
    }
    seam(x - .32 * w, hip - .12 * h, x + .32 * w, hip - .12 * h);
  } else if (spec.deco === CLEO.deco && spec.torso === CLEO_CARDIGAN) {
    for (const side of [-1, 1]) {
      seam(x + side * .34 * w, top + .43 * h, x + side * .24 * w, hip - .24 * h, .24);
    }
  } else {
    seam(x - .38 * w, hip - .24 * h, x - .19 * w, hip - .16 * h, .33);
    seam(x + .36 * w, hip - .28 * h, x + .22 * w, hip - .21 * h, .28);
    seam(x - .39 * w, hip - .082 * h, x + .39 * w, hip - .082 * h, .26);
  }
}

// ── DÀN NHÂN VẬT (dàn của kênh) ──
const BO = { torso: '#2a2933', torsoDark: '#1b1a23', sleeve: '#efe4cf', cuff: '#e8702a', pants: '#2b2d3b', pantsDark: '#1f2030', pantsLight: '#5a5d78', shoe: '#f3ecdf', collar: '#1f1e27', collarStripe: '#f07a2a', tw: .74, torH: 1.0, legL: 1.3,
  headScale: .85, headLift: .075, collarRing: false,
  softArm: true, armSpread: .055, handStyle: { size: .22, near: '#1d1a28', far: '#1d1a28', crease: '#83798e', creaseScale: .83 },
  legShade: {
    followKnee: true,
    near: ['#292b3b', '#383b4e', '#242637'],
    far: ['#1e2030', '#2b2e41', '#1b1d2c'],
  },
  deco: (c, cx, top, hip, tw, H, f) => {
    const absT = Math.abs(f), zipX = cx + f * .05 * H, btnX = cx + f * .08 * H;
    c.fillStyle = '#16151c'; c.fillRect(zipX - .0175 * H * (1 - absT), top + .05 * H, .035 * H, hip - top);
    c.fillStyle = '#efe4cf'; for (let k = 1; k < 4; k++) { ell(c, btnX, top + k * .26 * H, .025 * H, .025 * H); c.fill(); }
    c.fillStyle = '#1f1e27'; c.fillRect(cx - tw / 2, hip - .14 * H, tw, .16 * H); c.fillStyle = '#f07a2a'; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .025 * H); c.fillRect(cx - tw / 2, hip - .05 * H, tw, .025 * H);
    const drawB = (bx, scX, alpha) => {
      if (alpha <= .02 || scX <= .05) return;
      c.save(); c.globalAlpha = alpha; c.translate(bx, top + .3 * H); c.scale(scX, 1);
      c.font = `900 ${.24 * H}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = .045 * H; c.strokeStyle = '#efe4cf'; c.strokeText('B', 0, 0);
      c.fillStyle = '#f07a2a'; c.fillText('B', 0, 0); c.restore();
    };
    if (absT > .98) drawB(cx - Math.sign(f) * .17 * H, 1, 1);
    else {
      // Giữ chữ B rõ trên phần ngực rộng cạnh khóa kéo ở cả 2 bên (-0.5, 0, +0.5).
      const uR = clamp01((f + .28) / .28), uL = clamp01((-.22 - f) / .22);
      if (f >= -.28) drawB(cx - mix(.21, .17, absT) * H, mix(.75, 1, uR), uR);
      if (f < -.22) drawB(cx + mix(.21, .17, clamp01(-f)) * H, mix(.75, 1, uL), uL);
    }
  } };
const OUTFIT_DECO = {
  sweater: ({ knitCol = 'rgba(0,0,0,.12)', hemCol = 'rgba(0,0,0,.2)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = knitCol; c.lineWidth = .012 * H; c.lineCap = 'round';
    for (let y = top + .14 * H; y < hip - .14 * H; y += .11 * H) {
      for (let x = cx - tw * .42; x <= cx + tw * .42; x += .1 * H) {
        c.beginPath();
        c.moveTo(x - .03 * H, y - .02 * H); c.lineTo(x, y + .02 * H); c.lineTo(x + .03 * H, y - .02 * H);
        c.stroke();
      }
    }
    c.fillStyle = hemCol; c.fillRect(cx - tw / 2, hip - .12 * H, tw, .13 * H);
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = .01 * H;
    for (let x = cx - tw * .44; x <= cx + tw * .44; x += .055 * H) {
      c.beginPath(); c.moveTo(x, hip - .12 * H); c.lineTo(x, hip + .01 * H); c.stroke();
    }
    c.restore();
  },
  vest: ({ shirtCol = '#ece6da', vestDark = 'rgba(0,0,0,.16)', strapCol = null } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(cx - .14 * H, top - .02 * H); c.lineTo(cx + .14 * H, top - .02 * H);
    c.lineTo(cx + f * .02 * H, top + .34 * H); c.closePath(); c.fill();
    c.strokeStyle = vestDark; c.lineWidth = .02 * H;
    c.beginPath(); c.moveTo(cx - .14 * H, top); c.lineTo(cx + f * .02 * H, top + .34 * H); c.lineTo(cx + .14 * H, top); c.stroke();
    c.fillStyle = vestDark; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .11 * H);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx + f * .02 * H, top + .34 * H, .018 * H, hip - top - .44 * H);
    if (strapCol) {
      c.strokeStyle = strapCol; c.lineWidth = .085 * H; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(cx - tw * .42, top - .02 * H); c.lineTo(cx + tw * .46, hip - .02 * H); c.stroke();
    }
    c.restore();
  },
  suit: ({ shirtCol = '#f4f1ec', tieCol = '#9b2c3b', lapelCol = 'rgba(0,0,0,.22)', pocketCol = '#f4f1ec' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(cx - .15 * H, top - .02 * H); c.lineTo(cx + .15 * H, top - .02 * H);
    c.lineTo(cx + f * .02 * H, top + .42 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(cx + f * .02 * H - .03 * H, top + .06 * H); c.lineTo(cx + f * .02 * H + .03 * H, top + .06 * H);
    c.lineTo(cx + f * .02 * H + .04 * H, top + .36 * H); c.lineTo(cx + f * .02 * H, top + .42 * H);
    c.lineTo(cx + f * .02 * H - .04 * H, top + .36 * H); c.closePath(); c.fill();
    c.fillStyle = lapelCol;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(cx + s * .15 * H, top); c.lineTo(cx + s * .23 * H, top + .14 * H);
      c.lineTo(cx + f * .02 * H, top + .42 * H); c.closePath(); c.fill();
    }
    const pSide = Math.abs(f) < .2 ? -1 : -Math.sign(f);
    c.fillStyle = pocketCol;
    c.beginPath(); c.moveTo(cx + pSide * .22 * H, top + .3 * H); c.lineTo(cx + pSide * .12 * H, top + .26 * H);
    c.lineTo(cx + pSide * .09 * H, top + .3 * H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)';
    for (const y of [top + .5 * H, top + .68 * H]) { ell(c, cx + f * .02 * H, y, .022 * H, .022 * H); c.fill(); }
    c.restore();
  },
  coat: ({ innerCol = '#d9a43b', lapelCol = 'rgba(0,0,0,.20)', scarfCol = null, btnCol = 'rgba(255,245,230,.85)', beltCol = null } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    // Áo trong (cổ lọ/len) lộ giữa vạt áo khoác dài
    c.fillStyle = innerCol;
    c.beginPath(); c.moveTo(cx - .15 * H, top - .02 * H); c.lineTo(cx + .15 * H, top - .02 * H);
    c.lineTo(cx + f * .03 * H + .11 * H, hip + .28 * H); c.lineTo(cx + f * .03 * H - .11 * H, hip + .28 * H); c.closePath(); c.fill();
    c.fillStyle = lapelCol;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(cx + s * .15 * H, top); c.lineTo(cx + s * .28 * H, top + .16 * H);
      c.lineTo(cx + f * .02 * H + s * .08 * H, top + .48 * H); c.closePath(); c.fill();
    }
    c.strokeStyle = lapelCol; c.lineWidth = .018 * H;
    c.beginPath(); c.moveTo(cx + f * .03 * H, top + .45 * H); c.lineTo(cx + f * .03 * H, hip + .32 * H); c.stroke();
    c.fillStyle = btnCol;
    for (const y of [top + .52 * H, top + .72 * H, hip - .02 * H]) { ell(c, cx + f * .05 * H, y, .021 * H, .021 * H); c.fill(); }
    if (beltCol) { c.fillStyle = beltCol; c.fillRect(cx - tw / 2, hip - .26 * H, tw, .065 * H); }
    c.restore();
    if (scarfCol) {
      c.save(); c.fillStyle = scarfCol;
      rr(c, cx - .23 * H, top - .03 * H, .46 * H, .13 * H, .06 * H); c.fill();
      rr(c, cx + f * .06 * H - .06 * H, top + .05 * H, .12 * H, .28 * H, .04 * H); c.fill();
      c.restore();
    }
  },
  blazer: ({ shirtCol = '#f4f1ec', tieCol = '#c9403e', badgeCol = '#e8c45e', radioCol = '#1c1f29' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(cx - .15 * H, top - .02 * H); c.lineTo(cx + .15 * H, top - .02 * H);
    c.lineTo(cx + f * .03 * H, top + .44 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(cx + f * .03 * H - .035 * H, top + .05 * H); c.lineTo(cx + f * .03 * H + .035 * H, top + .05 * H);
    c.lineTo(cx + f * .03 * H + .042 * H, top + .38 * H); c.lineTo(cx + f * .03 * H, top + .45 * H);
    c.lineTo(cx + f * .03 * H - .042 * H, top + .38 * H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.22)';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(cx + s * .15 * H, top); c.lineTo(cx + s * .24 * H, top + .16 * H);
      c.lineTo(cx + f * .03 * H, top + .44 * H); c.closePath(); c.fill();
    }
    const side = f === 0 ? -1 : -Math.sign(f);
    if (badgeCol) {
      c.fillStyle = badgeCol; rr(c, cx + side * .17 * H - .055 * H, top + .30 * H, .11 * H, .055 * H, .012 * H); c.fill();
    }
    if (radioCol) {
      c.fillStyle = radioCol; rr(c, cx - side * .19 * H - .04 * H, hip - .36 * H, .08 * H, .15 * H, .02 * H); c.fill();
      c.fillRect(cx - side * .19 * H + .018 * H, hip - .44 * H, .016 * H, .09 * H);
    }
    c.restore();
  },
  pilot: ({ shirtCol = '#f4f1ec', tieCol = '#1c1f29', goldCol = '#e8c45e' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(cx - .16 * H, top - .02 * H); c.lineTo(cx + .16 * H, top - .02 * H);
    c.lineTo(cx + f * .02 * H, top + .42 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(cx + f * .02 * H - .032 * H, top + .05 * H); c.lineTo(cx + f * .02 * H + .032 * H, top + .05 * H);
    c.lineTo(cx + f * .02 * H + .038 * H, top + .36 * H); c.lineTo(cx + f * .02 * H, top + .42 * H);
    c.lineTo(cx + f * .02 * H - .038 * H, top + .36 * H); c.closePath(); c.fill();
    // Cầu vai 4 vạch vàng cơ trưởng
    for (const s of [-1, 1]) {
      const ex = cx + s * tw * .35;
      c.fillStyle = '#111622'; rr(c, ex - .085 * H, top + .01 * H, .17 * H, .065 * H, .015 * H); c.fill();
      c.fillStyle = goldCol;
      for (let k = 0; k < 4; k++) c.fillRect(ex - .065 * H + k * .036 * H, top + .018 * H, .018 * H, .048 * H);
    }
    // Hàng cúc đôi vàng
    c.fillStyle = goldCol;
    for (const y of [top + .54 * H, top + .72 * H]) {
      for (const s of [-.07, .07]) { ell(c, cx + f * .02 * H + s * H, y, .019 * H, .019 * H); c.fill(); }
    }
    c.restore();
  },
  hivis: ({ stripeCol = '#eef2f7', accentCol = '#b84214' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = accentCol; c.fillRect(cx - tw / 2, top + .08 * H, tw, .08 * H);
    c.fillStyle = stripeCol;
    c.fillRect(cx - tw / 2, top + .42 * H, tw, .07 * H);
    c.fillRect(cx - tw / 2, hip - .18 * H, tw, .07 * H);
    c.fillStyle = '#242936'; c.fillRect(cx + f * .03 * H - .015 * H, top + .05 * H, .03 * H, hip - top + .1 * H);
    c.fillStyle = '#1b1f29'; rr(c, cx - tw * .34, top + .19 * H, .09 * H, .16 * H, .02 * H); c.fill();
    c.restore();
  },
  cardigan: ({ innerCol = '#f2eadc', btnCol = '#7a5238', trimCol = 'rgba(0,0,0,.18)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = innerCol;
    c.beginPath(); c.moveTo(cx - .15 * H, top - .02 * H); c.lineTo(cx + .15 * H, top - .02 * H);
    c.lineTo(cx + f * .02 * H + .09 * H, hip + .26 * H); c.lineTo(cx + f * .02 * H - .09 * H, hip + .26 * H); c.closePath(); c.fill();
    c.strokeStyle = trimCol; c.lineWidth = .028 * H;
    c.beginPath(); c.moveTo(cx - .16 * H, top); c.lineTo(cx + f * .02 * H - .08 * H, hip + .26 * H); c.stroke();
    c.beginPath(); c.moveTo(cx + .16 * H, top); c.lineTo(cx + f * .02 * H + .08 * H, hip + .26 * H); c.stroke();
    c.fillStyle = btnCol;
    for (const y of [top + .34 * H, top + .54 * H, top + .74 * H]) { ell(c, cx + f * .03 * H + .09 * H, y, .021 * H, .021 * H); c.fill(); }
    c.restore();
  },
  turtleneck: ({ stripeA = '#49a6a6', stripeB = '#e5b95c', hemCol = 'rgba(0,0,0,.24)', collarCol = '#263452' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = stripeA; c.fillRect(cx - tw, top + .32 * H, tw * 2, .085 * H);
    c.fillStyle = stripeB; c.fillRect(cx - tw, top + .42 * H, tw * 2, .055 * H);
    c.fillStyle = hemCol; c.fillRect(cx - tw, hip - .11 * H, tw * 2, .13 * H);
    c.restore();
    // Cổ lọ gân ấm
    c.save(); c.fillStyle = collarCol;
    rr(c, cx - .21 * H, top - .05 * H, .42 * H, .13 * H, .05 * H); c.fill();
    c.restore();
  },
  apron: ({ apronCol = '#356a44', pocketCol = 'rgba(255,255,255,.16)', zipCol = '#dfe6dc' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = zipCol; c.fillRect(cx + f * .04 * H - .015 * H, top + .02 * H, .03 * H, .24 * H);
    c.fillStyle = apronCol;
    rr(c, cx - tw * .38, top + .20 * H, tw * .76, hip - top - .12 * H, .04 * H); c.fill();
    for (const s of [-.22, .22]) { c.fillRect(cx + s * tw - .03 * H, top - .02 * H, .06 * H, .25 * H); }
    c.fillStyle = pocketCol; rr(c, cx - tw * .22, hip - .46 * H, tw * .44, .18 * H, .03 * H); c.fill();
    c.restore();
  },
  puffer: ({ ribCol = 'rgba(0,0,0,.22)', zipCol = '#ececf2', collarCol = '#8c2830' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = ribCol; c.lineWidth = .018 * H;
    for (const y of [top + .25 * H, top + .46 * H, top + .67 * H]) {
      c.beginPath(); c.moveTo(cx - tw, y); c.lineTo(cx + tw, y); c.stroke();
    }
    c.fillStyle = zipCol; c.fillRect(cx + f * .03 * H - .014 * H, top + .04 * H, .028 * H, hip - top);
    c.restore();
    c.save(); c.fillStyle = collarCol;
    rr(c, cx - .23 * H, top - .04 * H, .46 * H, .10 * H, .045 * H); c.fill();
    c.restore();
  },
  hoodie: ({ cordCol = '#f3ecdf', pocketCol = 'rgba(0,0,0,.14)', hoodCol = 'rgba(0,0,0,.22)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    c.fillStyle = hoodCol;
    ell(c, cx - f * .04 * H, top + .04 * H, tw * .42, .12 * H); c.fill();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = cordCol; c.lineWidth = .02 * H; c.lineCap = 'round';
    for (const d of [-.085, .085]) {
      c.beginPath(); c.moveTo(cx + d * H, top + .07 * H); c.lineTo(cx + d * H, top + .42 * H); c.stroke();
      c.fillStyle = cordCol; ell(c, cx + d * H, top + .43 * H, .018 * H, .022 * H); c.fill();
    }
    c.fillStyle = pocketCol;
    const pk = new Path2D();
    pk.moveTo(cx - tw * .33, hip - .46 * H); pk.lineTo(cx + tw * .33, hip - .46 * H);
    pk.lineTo(cx + tw * .26, hip - .18 * H); pk.lineTo(cx - tw * .26, hip - .18 * H); pk.closePath();
    c.fill(pk);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(cx - tw / 2, hip - .11 * H, tw, .12 * H);
    c.restore();
  }
};

function openHand(c, x, y, sc, ang, col, f = 1, rim = null) {
  // Cổ tay thẳng nối liền miệng tay áo + bàn tay mũm mĩm kiểu u3.mp4 (không gờ cong)
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc * f * 1.12, sc * 1.12);
  c.fillStyle = col;
  const p = new Path2D('M -.23,.18 L -.34,-.18 C -.38,-.30 -.37,-.38 -.36,-.44 L -.36,-.76 C -.36,-.92 -.22,-.92 -.21,-.76 L -.19,-.46 L -.17,-.86 C -.17,-1.04 -.01,-1.04 .00,-.86 L .01,-.46 L .03,-.88 C .03,-1.06 .19,-1.06 .20,-.88 L .20,-.44 L .23,-.76 C .24,-.92 .38,-.90 .37,-.74 L .36,-.20 L .52,-.44 C .62,-.56 .76,-.44 .66,-.28 L .38,.06 L .24,.18 Z');
  c.fill(p);
  if (rim) {
    c.strokeStyle = rim; c.lineWidth = .06; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.36, -.36); c.lineTo(-.36, -.74); c.stroke();
  }
  c.restore();
}

const MAX = { torso: '#5fa35a', torsoDark: '#3f7d42', sleeve: '#5fa35a', cuff: '#4d8c4c', ribbedCuff: true, pants: '#3d4a6b', pantsDark: '#2e3852', pantsLight: '#7f8db5', shoe: '#f3ecdf', soleCol: '#cbc6bf', shoeStyle: 'side', collar: '#4d8c4c', hair: 'afro', hairCol: '#5a3a26', tw: .78, torH: 1.0, legL: 1.28,
  deco: OUTFIT_DECO.hoodie({ cordCol: '#f3ecdf', pocketCol: 'rgba(0,0,0,.14)', hoodCol: '#3f7d42' }) };
const TANNER = { torso: '#34495e', torsoDark: '#253546', sleeve: '#ece6da', cuff: '#dcd5c7', ribbedCuff: true, pants: '#22303c', pantsDark: '#18222c', pantsLight: '#55687c', shoe: '#ece6da', soleCol: '#c6c1ba', shoeStyle: 'side', collar: '#ece6da', hair: 'cap', hairCol: '#d64040', tw: .78, torH: 1.12, legL: 1.42, stance: .22, hipW: .15, legs: 'knee',
  deco: OUTFIT_DECO.vest({ shirtCol: '#ece6da', vestDark: 'rgba(0,0,0,.2)' }) };
const CLEO_CARDIGAN = '#e3a0b4';
function drawSkirt(c, cx, hip, tw, H, f, legs, {
  waistY = hip - .15 * H,
  waistHalf = .52,
  standLen = .53 * H,
  flare = .82,
  fill = '#2f3a64',
  pleatCol = 'rgba(15,20,45,.55)',
  pleats = 7,
  sheen = 'rgba(255,255,255,.1)',
} = {}) {
  const wL = cx - tw * waistHalf, wR = cx + tw * waistHalf;
  const standBotY = waistY + standLen;
  let sitU = 0, frontLeg = null, minKneeDy = 999, maxReach = 0;
  let walkL = cx - tw * flare, walkR = cx + tw * flare;
  if (legs) {
    for (const sd of [-1, 1]) {
      const L = legs[sd];
      if (!L) continue;
      const dy = L.knee[1] - L.hip[1];
      if (dy < minKneeDy) minKneeDy = dy;
      const dx = Math.abs(L.knee[0] - cx);
      if (dx > maxReach) { maxReach = dx; frontLeg = L; }
      const u = dy > .06 * H ? clamp01((standBotY - L.hip[1]) / dy) : 1;
      const rx = mix(L.hip[0], L.knee[0], u);
      walkL = Math.min(walkL, rx - .14 * H);
      walkR = Math.max(walkR, rx + .14 * H);
    }
    sitU = clamp01((.65 * H - minKneeDy) / (.50 * H));
  }
  const frontKnee = frontLeg?.knee;
  const dir = frontKnee && Math.abs(frontKnee[0] - cx) > .05 * H ? Math.sign(frontKnee[0] - cx) : (Math.sign(f) || 1);
  const lapKneeX = frontKnee ? frontKnee[0] + dir * .13 * H : cx + dir * tw * flare;
  const lapKneeY = frontKnee ? frontKnee[1] + .10 * H : standBotY;
  const backX = mix(dir > 0 ? walkL : walkR, cx - dir * tw * .52, sitU);
  const frontX = mix(dir > 0 ? walkR : walkL, lapKneeX, sitU);
  const backBotY = mix(standBotY, hip + .21 * H, sitU);
  const frontBotY = mix(standBotY, lapKneeY, sitU);
  const waistBackX = dir > 0 ? wL : wR, waistFrontX = dir > 0 ? wR : wL;
  let cp1x = frontX, cp1y = frontBotY, cp2x = frontX, cp2y = frontBotY;
  if (sitU > .02 && frontLeg) {
    const tdx = frontLeg.knee[0] - frontLeg.hip[0], tdy = frontLeg.knee[1] - frontLeg.hip[1];
    const tLen = Math.hypot(tdx, tdy) || 1;
    const upX = dir * (tdy / tLen), upY = -Math.abs(tdx) / tLen;
    const midTopX = (frontLeg.hip[0] + frontLeg.knee[0]) / 2 + upX * .145 * H;
    const midTopY = (frontLeg.hip[1] + frontLeg.knee[1]) / 2 + upY * .145 * H;
    cp1x = mix(waistFrontX, midTopX, .65);
    cp1y = mix(mix(waistY, frontBotY, .35), Math.min(waistY - .03 * H, midTopY - .03 * H), sitU);
    cp2x = mix(frontX, frontKnee[0] + dir * .145 * H, sitU);
    cp2y = mix(mix(waistY, frontBotY, .75), frontKnee[1] - .135 * H, sitU);
  }
  const hemCtrlY = mix(Math.max(frontBotY, backBotY) + .035 * H, (frontBotY + backBotY) / 2 - .025 * H, sitU);
  const backHemJoinX = mix(backX, cx - dir * tw * .24, sitU);
  const backHipX = mix(backX, cx - dir * tw * .60, sitU);
  const backHipY = mix(backBotY, mix(waistY, backBotY, .50), sitU);
  const backCornerX = mix(backX, cx - dir * tw * .58, sitU);
  const backCtrlX = mix((backX + waistBackX) / 2, cx - dir * tw * .62, sitU);
  const backCtrlY = mix(waistY, backHipY, .45);
  const sk = new Path2D();
  sk.moveTo(waistBackX, waistY);
  sk.lineTo(waistFrontX, waistY);
  if (sitU > .02) sk.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, frontX, frontBotY);
  else sk.lineTo(frontX, frontBotY);
  sk.quadraticCurveTo((frontX + backHemJoinX) / 2, hemCtrlY, backHemJoinX, backBotY);
  if (sitU > .02) {
    sk.quadraticCurveTo(backCornerX, backBotY, backHipX, backHipY);
    sk.quadraticCurveTo(backCtrlX, backCtrlY, waistBackX, waistY);
  } else sk.closePath();
  c.fillStyle = typeof fill === 'function' ? fill(c, backX, frontX, waistY, Math.max(frontBotY, backBotY)) : fill;
  c.fill(sk); c.save(); c.clip(sk);
  if (pleats > 0 && pleatCol) {
    c.strokeStyle = pleatCol; c.lineWidth = .015 * H;
    for (let k = 0; k < pleats; k++) {
      const t = (k + .5) / pleats;
      const sx = mix(waistBackX, waistFrontX, t), ex = mix(backX, frontX, t), ey = mix(backBotY, frontBotY, t);
      c.beginPath(); c.moveTo(sx, waistY);
      if (sitU > .02 && t > .35) {
        const w = (t - .35) / .65;
        c.bezierCurveTo(mix(sx, cp1x, w), mix(waistY, cp1y, w), mix(ex, cp2x, w), mix(ey, cp2y, w), ex, ey);
      } else c.lineTo(ex, ey);
      c.stroke();
    }
  }
  if (sheen) { c.fillStyle = sheen; c.fillRect(Math.min(backX, frontX) - .1 * H, waistY, Math.abs(frontX - backX) + .2 * H, .04 * H); }
  c.restore();
}
OUTFIT_DECO.skirt = (opts = {}) => (c, cx, _top, hip, tw, H, f, _traceTorso, legs) => drawSkirt(c, cx, hip, tw, H, f, legs, opts);

const CLEO = { torso: CLEO_CARDIGAN, torsoDark: '#c27d93', sleeve: CLEO_CARDIGAN, cuff: '#f6ead8', pants: '#f7f1f2', pantsDark: '#e0d9e3', pantsLight: '#fffaf9', shoe: '#8e2a3c', soleCol: '#5e1a27', shoeH: .145, collar: '#ede4e6', hair: 'long', hairCol: '#5a3326', clipCol: '#ff9ec0', lash: true, sizeScale: .95, tw: .55, sleeveW: .175, torH: .98, legL: 1.45, hipGap: .115, thighW: .115,
  headPalette: CLEO_HEAD, headScale: .82, headLift: .075, collarRing: false, faceInk: '#443747', wavyHair: true, chestFit: .064, chestLift: .04,
  softArm: true, handStyle: { size: .18, near: '#faf6f5', far: '#ece6ed', crease: '#c5becc' },
  legShade: {
    near: ['#e6dfea', '#fffaf9', '#ccc6d6'],
    far: ['#d4cddb', '#f4eef3', '#bfb8ca'],
  },
  // Chuẩn Cleo (H là đường kính đầu): hai đùi gọn trong thân (.115H), váy xếp ly dùng drawSkirt co giãn theo 2 đùi.
  // Áo đen, xám và các màu thay thế rộng ít nhất .68H ở gấu. Cardigan hồng giữ eo chiết.
  torsoWidth: ({ torso, tw = .55 }) => torso === CLEO_CARDIGAN ? tw : Math.max(tw, .68),
  deco: (c, cx, top, hip, tw, H, f, _traceTorso, legs) => {   // Hàng cúc dưới cổ ngang, eo chiết và váy xếp ly xanh than co giãn theo chân.
    c.fillStyle = '#fff4e6'; for (let k = 1; k < 4; k++) { ell(c, cx + f * .03 * H, top + .18 * H + k * .16 * H, .022 * H, .022 * H); c.fill(); }
    c.fillStyle = '#b86a82'; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
    drawSkirt(c, cx, hip, tw, H, f, legs); } };

// Áo vai trần dành cho phiên bản Cleo trưởng thành.
const CLEO_EVENING = {
  ...CLEO, sleeve: '#e6dfe4', sleeveW: .18, cuff: null,
  collar: '#eae4e8', shoe: '#34263c'
};
function cleoNeckline(shape, color, shade, accent) {
  return (c, x, top, hip, w, h, f, traceTorso, legs) => {
    const half = w * .468, shoulder = top + h * .19, edge = top + h * .265;
    c.save(); traceTorso(c); c.clip();
    c.beginPath(); c.moveTo(x - w, top - h * .03);
    c.lineTo(x - w, shoulder); c.lineTo(x - half, shoulder);
    if (shape === 'v') {
      c.lineTo(x, top + h * .41); c.lineTo(x + half, shoulder);
    } else c.quadraticCurveTo(x, edge + h * .045, x + half, shoulder);
    c.lineTo(x + w, shoulder); c.lineTo(x + w, top - h * .03); c.closePath();
    const neck = c.createLinearGradient(x - w / 2, top, x + w / 2, edge);
    neck.addColorStop(0, '#faf4f2'); neck.addColorStop(1, '#d9d3df');
    c.fillStyle = neck; c.fill();
    for (const side of [-1, 1]) {
      c.strokeStyle = shade; c.lineWidth = h * (shape === 'straight' ? .047 : .082); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + side * w * .29, top + h * .035);
      c.lineTo(x + side * w * .395, top + h * .214); c.stroke();
    }
    c.restore();
    drawSkirt(c, x, hip, w, h, f, legs, {
      waistY: hip - h * .095,
      waistHalf: .47,
      standLen: h * .615,
      flare: .62,
      pleats: 0,
      pleatCol: null,
      sheen: null,
      fill: (ctx, lx, rx, wy, by) => {
        const cloth = ctx.createLinearGradient(lx, wy, rx, by);
        cloth.addColorStop(0, color); cloth.addColorStop(1, shade);
        return cloth;
      }
    });
  };
}
const CLEO_OUTFITS = {
  straight: {...CLEO_EVENING, torso: '#292536', torsoDark: '#1b1927',
    deco: cleoNeckline('straight', '#302b3f', '#221f31', '#9b829b')},
  vNeck: {...CLEO_EVENING, torso: '#4c586a', torsoDark: '#303949',
    deco: cleoNeckline('v', '#55667a', '#363d55', '#a2b5d0')}
};

// ───────── DÀN NHÂN VẬT MỞ RỘNG (tổng hợp & đa dạng hoá từ videomau2.mp4) ─────────
const AGENT = {
  torso: '#243252', torsoDark: '#172138', sleeve: '#243252', cuff: '#1c2842',
  pants: '#1a2338', pantsDark: '#111726', pantsLight: '#495a80', shoe: '#1d222e', soleCol: '#0f121a', shoeStyle: 'side',
  collar: '#f4f1ec', collarRing: false, hair: 'bob', hairCol: '#292434', clipCol: '#e8c45e', lash: true,
  glasses: 'rect', glassesCol: '#f2e8cf', glassesChain: '#e8c45e',
  headScale: .9, headLift: .05, tw: .66, torH: 1.04, legL: 1.4, chestFit: .048,
  softArm: true, handStyle: { size: .2, near: '#121016', far: '#241b2c', crease: '#bfb0cc' },
  deco: OUTFIT_DECO.blazer({ shirtCol: '#f4f1ec', tieCol: '#c9403e', badgeCol: '#e8c45e', radioCol: '#1c1f29' })
};
const PILOT = {
  torso: '#1d2436', torsoDark: '#121724', sleeve: '#1d2436', cuff: '#182032',
  cuffStripes: { count: 4, col: '#e8c45e', w: .012, gap: .024, base: .06 },
  pants: '#171c2b', pantsDark: '#0f131f', pantsLight: '#424d6b', shoe: '#17181f', soleCol: '#0c0d12', shoeStyle: 'side',
  collar: '#f4f1ec', collarRing: false, hair: 'parted', hairCol: '#382a24', hairStreak: true,
  tw: .8, torH: 1.14, legL: 1.44, softArm: true,
  deco: OUTFIT_DECO.pilot({ shirtCol: '#f4f1ec', tieCol: '#1c1f29', goldCol: '#e8c45e' })
};
const GROUND_CREW = {
  torso: '#e36426', torsoDark: '#b44814', sleeve: '#e36426', cuff: '#c9521b', ribbedCuff: true,
  cuffStripes: { count: 1, col: '#eef2f7', w: .03, gap: .03, base: .14 },
  pants: '#2e3545', pantsDark: '#1f2430', pantsLight: '#5a667d', shoe: '#4e3829', soleCol: '#2e2017', shoeStyle: 'side',
  collar: '#b44814', hair: 'beanie', hairCol: '#24314a', headAcc: 'earmuffs', headAccCol: '#222632',
  facialHair: 'mustache', facialHairCol: '#ececf2',
  tw: .82, torH: 1.08, legL: 1.38, coatLen: .12, softArm: true,
  deco: OUTFIT_DECO.hivis({ stripeCol: '#eef2f7', accentCol: '#b84214' })
};
const DAD = {
  torso: '#5b6478', torsoDark: '#3f4657', sleeve: '#5b6478', cuff: '#4a5263',
  pants: '#2c3d5e', pantsDark: '#1e2b45', pantsLight: '#5c729c', shoe: '#473429', soleCol: '#291d16', shoeStyle: 'side',
  collar: '#d9a43b', collarRing: false, hair: 'parted', hairCol: '#5b3e2b',
  glasses: 'rect', glassesCol: '#e5bc6e', facialHair: 'mustache', facialHairCol: '#5b3e2b',
  tw: .84, torH: 1.1, legL: 1.4, coatLen: .28, softArm: true,
  deco: OUTFIT_DECO.coat({ innerCol: '#d9a43b', lapelCol: 'rgba(0,0,0,.2)', btnCol: '#ebe0c8' })
};
const GRANDMA = {
  torso: '#2d6d6c', torsoDark: '#1d4c4b', sleeve: '#2d6d6c', cuff: '#245958',
  pants: '#292e40', pantsDark: '#1b1f2e', pantsLight: '#535c7a', shoe: '#782b39', soleCol: '#4f1b24',
  collar: '#f2eadc', collarRing: false, hair: 'afro', hairCol: '#d4d8e4', lash: true,
  glasses: 'round', glassesCol: '#e6d7b8',
  headScale: .94, headLift: .03, tw: .74, torH: 1.0, legL: 1.24, coatLen: .26, softArm: true,
  deco: OUTFIT_DECO.cardigan({ innerCol: '#f2eadc', btnCol: '#7a5238' })
};
const BUSKER = {
  torso: '#27574b', torsoDark: '#193b32', sleeve: '#27574b', cuff: '#1f473d',
  pants: '#252a36', pantsDark: '#171b24', pantsLight: '#4f576b', shoe: '#382a24', soleCol: '#1f1613', shoeStyle: 'side',
  collar: '#c84b3c', collarRing: false, hair: 'beanie', hairCol: '#dfb13b', hairUnder: '#2a222b', lash: true,
  headScale: .9, headLift: .04, tw: .68, torH: 1.02, legL: 1.38, chestFit: .046, coatLen: .32, softArm: true,
  deco: OUTFIT_DECO.coat({ innerCol: '#d95344', scarfCol: '#c84b3c', btnCol: '#e8d7b8', beltCol: 'rgba(0,0,0,.18)' })
};
const COMMUTER = {
  torso: '#263452', torsoDark: '#182238', sleeve: '#263452', cuff: '#49a6a6', ribbedCuff: true,
  pants: '#1d2230', pantsDark: '#12151f', pantsLight: '#49526b', shoe: '#692a3b', soleCol: '#421924',
  collar: '#49a6a6', collarRing: false, hair: 'bun', hairCol: '#3b2d2a', lash: true,
  headScale: .88, headLift: .05, tw: .64, torH: .98, legL: 1.42, chestFit: .056, softArm: true,
  deco: OUTFIT_DECO.turtleneck({ stripeA: '#49a6a6', stripeB: '#e5b95c' })
};
const TRAVELER = {
  torso: '#36465d', torsoDark: '#232f42', sleeve: '#c6d7eb', cuff: '#afc2db', ribbedCuff: true,
  pants: '#8d755a', pantsDark: '#695540', pantsLight: '#b39a7d', shoe: '#ece6da', soleCol: '#c2bcb2', shoeStyle: 'side',
  collar: '#c6d7eb', hair: 'parted', hairCol: '#6f4931', headAcc: 'earbud', headAccCol: '#f6f7fb',
  tw: .76, torH: 1.06, legL: 1.38, softArm: true,
  deco: OUTFIT_DECO.vest({ shirtCol: '#c6d7eb', vestDark: 'rgba(0,0,0,.2)', strapCol: '#8b95a8' })
};
const VENDOR = {
  torso: '#559c4e', torsoDark: '#397334', sleeve: '#559c4e', cuff: '#44823e', ribbedCuff: true,
  pants: '#32415c', pantsDark: '#222d42', pantsLight: '#5a6e91', shoe: '#47362b', soleCol: '#291e17', shoeStyle: 'side',
  collar: '#dfe6dc', hair: 'cap', hairCol: '#cf443b', facialHair: 'beard', facialHairCol: '#593b28',
  tw: .85, torH: 1.06, legL: 1.28, softArm: true,
  deco: OUTFIT_DECO.apron({ apronCol: '#2e593b', zipCol: '#dfe6dc' })
};
const KID = {
  torso: '#c9444c', torsoDark: '#962c33', sleeve: '#c9444c', cuff: '#a8333a', ribbedCuff: true,
  pants: '#28334a', pantsDark: '#1b2233', pantsLight: '#526285', shoe: '#f0ece4', soleCol: '#c7c2b9', shoeStyle: 'side',
  collar: '#b0323a', collarRing: false, hair: 'puffs', hairCol: '#3d2820', headAcc: 'headphones', headAccCol: '#232634',
  headScale: 1.04, tw: .72, torH: .86, legL: 1.04, sleeveW: .18, softArm: true,
  deco: OUTFIT_DECO.puffer({ collarCol: '#b0323a' })
};
const DIVERSE_CAST = { AGENT, PILOT, GROUND_CREW, DAD, GRANDMA, BUSKER, COMMUTER, TRAVELER, VENDOR, KID };

// ───────── CHUYỂN ĐỘNG (28/11): bước đi theo quãng đường (không trượt), tay đưa ngược chân, thở khi đứng, cử chỉ có đà ─────────
const clamp01 = v => Math.max(0, Math.min(1, v)), ease = u => { u = clamp01(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const mixA = (A, B, u) => A.map((v, i) => mix(v, B[i], u));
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
    const upper = mix(.03, .24 * beat, amount);
    const flex = mix(.015, .20 + .18 * Math.max(0, -beat), amount);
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
const CROWD_CAM = { cx: 960, horizonY: 435, camY: 1.84, focal: 1020, zFocus: 3.9, hPerMeter: .486 };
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
  cam = CROWD_CAM, horizonY = CROWD_CAM.horizonY, yRef = 916, hRef = 127,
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

// ───────── BỐI CẢNH 2D NHƯ 3D (u3.mp4): DOF blur, kính phản chiếu, bóng tiếp xúc theo hướng sáng ─────────
function cameraDOF(c, blurPx, drawFn) {
  c.save();
  if (blurPx > 0) c.filter = `blur(${blurPx}px)`;
  drawFn(c);
  c.restore();
}
function windowGlass(c, x, y, w, h, { tint = 'rgba(170,210,235,.16)', streak = 'rgba(255,255,255,.22)', r = 0 } = {}) {
  c.save();
  rr(c, x, y, w, h, r);
  c.fillStyle = tint; c.fill();
  c.clip();
  c.fillStyle = streak;
  for (const [ox, sw] of [[w * .14, w * .08], [w * .28, w * .03], [w * .68, w * .06]]) {
    c.beginPath();
    c.moveTo(x + ox, y); c.lineTo(x + ox + sw, y);
    c.lineTo(x + ox + sw - h * .55, y + h); c.lineTo(x + ox - h * .55, y + h);
    c.closePath(); c.fill();
  }
  c.restore();
}
function castGroundShadow(c, x, y, rx, ry, lightAngle = .2, alpha = .22) {
  c.save();
  c.translate(x, y);
  c.rotate(lightAngle);
  c.fillStyle = `rgba(0,0,0,${alpha})`;
  ell(c, 0, 0, rx, ry);
  c.fill();
  c.restore();
}
function crispRim(ctx, layer, { ox = -5, oy = -2, col = '#ffecd0', backOx = 3, backOy = 1, backCol = 'rgba(175,205,255,.35)' } = {}) {
  const tint = (dx, dy, fill) => {
    const tmp = document.createElement('canvas');
    tmp.width = layer.width; tmp.height = layer.height;
    const tc = tmp.getContext('2d');
    tc.drawImage(layer, 0, 0);
    tc.globalCompositeOperation = 'source-in';
    tc.fillStyle = fill;
    tc.fillRect(0, 0, tmp.width, tmp.height);
    ctx.drawImage(tmp, dx, dy);
  };
  if (backCol) tint(backOx, backOy, backCol);
  tint(ox, oy, col);
}
function vignette(c, W, H, strength = .36) {
  const g = c.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .35, W * .5, H * .5, Math.hypot(W, H) * .56);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(5,7,14,${strength})`);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function box3D(c, x, y, w, h, { col = '#c49b66', depth = 24, dy = -12, tapeCol = '#dcc39e', label = '', labelCol = '#3b2d1e' } = {}) {
  c.save();
  // Mặt trước
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  // Mặt trên sáng hơn
  c.fillStyle = shadeHex(col, .14);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + depth, y + dy); c.lineTo(x + w + depth, y + dy); c.lineTo(x + w, y); c.closePath(); c.fill();
  // Mặt bên tối hơn
  c.fillStyle = shadeHex(col, -.20);
  c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + depth, y + dy); c.lineTo(x + w + depth, y + h + dy); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  if (tapeCol) {
    c.fillStyle = tapeCol;
    const tx = x + w * .42, tw = w * .16;
    c.beginPath(); c.moveTo(tx, y); c.lineTo(tx + depth, y + dy); c.lineTo(tx + tw + depth, y + dy); c.lineTo(tx + tw, y); c.closePath(); c.fill();
    c.fillRect(tx, y, tw, h * .22);
  }
  if (label) {
    c.fillStyle = labelCol;
    c.font = `700 ${Math.round(h * .19)}px sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + w * .5, y + h * .56);
  }
  c.restore();
}
function pillar3D(c, x, y, w, h, col = '#c8ccd4') {
  c.save();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shadeHex(col, -.22));
  g.addColorStop(.38, shadeHex(col, .14));
  g.addColorStop(1, shadeHex(col, -.28));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  // Chân cột nổi
  c.fillStyle = shadeHex(col, -.30);
  rr(c, x - w * .08, y + h - w * .28, w * 1.16, w * .30, 4);
  c.fill();
  c.restore();
}
function godRays(c, rays = [], col = 'rgba(255,225,175,.10)') {
  c.save();
  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of rays) {
    const g = c.createLinearGradient(x0, y0, (x2 + x3) * .5, (y2 + y3) * .5);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(255,225,175,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
  }
  c.restore();
}
function floorGrid(c, W, H, floorY, { vpX = W * .5, cols = 10, rows = 6, col = 'rgba(30,40,60,.14)' } = {}) {
  c.save();
  c.strokeStyle = col; c.lineWidth = 2;
  for (let i = -cols; i <= cols; i++) {
    const topX = vpX + i * (W / (cols * 1.4));
    const botX = vpX + (topX - vpX) * 2.6;
    c.beginPath(); c.moveTo(topX, floorY); c.lineTo(botX, H); c.stroke();
  }
  for (let r = 1; r <= rows; r++) {
    const u = (r / rows) * (r / rows);
    const ry = mix(floorY, H, u);
    c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke();
  }
  c.restore();
}

export { ease, mix, AGENT, BO, BUSKER, CLEO, CLEO_OUTFITS, COMMUTER, CROWD_CAM, DAD, DIVERSE_CAST, FIST_INDEX, FIST_LINES, FIST_SILH, GL, GRANDMA, GROUND_CREW, KID, KNEE_BACK, KNEE_BEND, KNEE_FACE, KNEE_SHOE, LEG_BACK, LEG_FACE, LIGHT, MAX, OUTFIT_DECO, P2, PILOT, STAND, TANNER, TRAVELER, VENDOR, afro, beanieHat, blendPose, blinkWave, bobHair, box3D, breathe, bunHair, cameraDOF, capsule, castGroundShadow, castOn, clamp01, crescent, crispRim, crowdAct, crowdLayout, doubleRim, drawLeg, drawSkirt, ell, face, fist, floorGrid, glove, godRays, headBall, headPhones, holdHand, legGeom, mixA, mixHex, mkKnee, mulb, neckPhones, openHand, partedHair, person, personBody, pillar3D, puffsHair, relaxHand, rr, shadeHex, sweat, taperFn, tubeFn, turnCycle, turnState, turnValue, vignette, walkArms, walkPose, windowGlass, worldToScreen };
