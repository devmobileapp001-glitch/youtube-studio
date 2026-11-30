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
function face(c, x, y, R, o) {   // mặt trắng trượt trên cầu: o.look (-1..1), o.down, o.expr
  const ink = o.ink ?? '#f6f1e6', eyeFill = o.ink ? '#fffdfb' : ink;
  const fx = x + o.look * R * .38, fy = y + (o.down || 0) * R * .22;
  for (const sd of [-1, 1]) {
    const far = sd === -Math.sign(o.look), sq = far ? .7 : 1, ex = fx + sd * R * .3 * (far ? .8 : 1), ey = fy - R * .02;
    c.fillStyle = eyeFill; ell(c, ex, ey, R * .14 * sq, R * .19); c.fill();
    if (o.ink) { c.strokeStyle = ink; c.lineWidth = R * .029; c.stroke(); }
    if (o.expr === 'smirk' || o.expr === 'bored') { c.save(); ell(c, ex, ey, R * .14 * sq, R * .19); c.clip(); c.fillStyle = '#1e1c2c'; ell(c, ex + o.look * R * .05 * sq, ey + R * .03, R * .085 * sq, R * .12); c.fill(); c.fillStyle = o.lid ?? '#2a283d'; c.fillRect(ex - R * .2, ey - R * .25, R * .4, R * .2); c.restore(); continue; }
    c.fillStyle = '#1e1c2c'; ell(c, ex + o.look * R * .05 * sq, ey + (o.down || 0) * R * .06, R * .085 * sq, R * .12); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, ex + o.look * R * .03 - R * .03, ey - R * .05, R * .025, R * .03); c.fill();
    if (o.lash) { c.save(); c.strokeStyle = ink; c.lineWidth = R * .035; c.lineCap = 'round'; const ox = ex + sd * R * .1 * sq, oy = ey - R * .14;   // mi cong vểnh ra ngoài
      for (const k of [0, 1]) { c.beginPath(); c.moveTo(ox - sd * R * .02 * k, oy + R * .02 * k); c.quadraticCurveTo(ox + sd * R * .07, oy - R * .02 + R * .03 * k, ox + sd * R * (.1 + .02 * k), oy - R * .08 + R * .05 * k); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,140,170,.28)'; ell(c, ex + sd * R * .04, ey + R * .25, R * .11 * sq, R * .055); c.fill(); }
    // mày lo: đầu trong nhướn lên
    c.strokeStyle = ink; c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath();
    const by = ey - R * .3, inner = o.expr === 'worried' ? -R * .07 : o.expr === 'smirk' || o.expr === 'angry' ? R * .06 : 0;
    if (sd < 0) { c.moveTo(ex - R * .13 * sq, by + R * .02); c.lineTo(ex + R * .12 * sq, by + inner); } else { c.moveTo(ex - R * .12 * sq, by + inner); c.lineTo(ex + R * .13 * sq, by + R * .02); } c.stroke();
  }
  c.strokeStyle = ink; c.lineWidth = R * .05; c.lineCap = 'round'; c.beginPath(); const mx = fx + o.look * R * .05, my = fy + R * .38;
  if (o.expr === 'worried') { c.moveTo(mx - R * .12, my + R * .02); c.quadraticCurveTo(mx - R * .06, my - R * .04, mx, my + R * .01); c.quadraticCurveTo(mx + R * .06, my + R * .05, mx + R * .12, my - R * .01); c.stroke(); }
  else if (o.expr === 'smirk') { const sg = Math.sign(o.look || 1); c.moveTo(mx - sg * R * .1, my + R * .02); c.quadraticCurveTo(mx + sg * R * .02, my + R * .06, mx + sg * R * .14, my - R * .05); c.stroke(); }
  else if (o.expr === 'talk') { c.fillStyle = ink; ell(c, mx, my, R * .1, R * .07); c.fill(); }
  else { c.moveTo(mx - R * .07, my); c.lineTo(mx + R * .07, my); c.stroke(); }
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
function legGeom(S, P) {
  const H = S.H, f = P.f, legL = (S.legL ?? 1.42) * H, y = P.y, hip = y - legL - .08 * H, legTop = hip - .05 * H, legBot = y - .1 * H, L = (legBot - legTop) * .5;
  const pose = P.legPose || STAND, out = {};
  for (const sd of [-1, 1]) { const key = sd === f ? 'face' : 'back', [th, kn] = pose[key], hx = P.x + sd * .165 * H;
    const k = [hx + Math.sin(th) * L * f, legTop + Math.cos(th) * L], a2 = th - kn, an = [k[0] + Math.sin(a2) * L * f, k[1] + Math.cos(a2) * L]; out[sd] = { hip: [hx, legTop], knee: k, ankle: an }; }
  const shift = legBot - Math.max(out[-1].ankle[1], out[1].ankle[1]);
  return { out, shift, legBot };
}
function person(c, S, P) {
  const G = legGeom(S, P); c.save(); c.translate(0, G.shift); const r = personBody(c, S, { ...P, _legs: G.out, _shift: G.shift }); c.restore(); return r;
}
function drawLeg(c, S, P, L, dark) {
  const H = S.H, f = P.f, col = dark ? S.pantsDark : S.pants;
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
  segment(L.hip, L.knee, thigh, .155, .1);
  segment(L.knee, L.ankle, shin, .1, .085);
  // Cùng chiều với hai đoạn chân để vùng nối gối và cổ chân đặc liền.
  outline.moveTo(L.knee[0] + .1 * H, L.knee[1]);
  outline.arc(...L.knee, .1 * H, 0, -Math.PI * 2, true);
  outline.closePath();
  outline.moveTo(L.ankle[0] - .085 * H, L.ankle[1]);
  outline.arc(...L.ankle, .085 * H, Math.PI, 0, true);
  outline.closePath();

  const palette = dark ? S.legShade?.far : S.legShade?.near;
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
  const ex = L.ankle[0] + f * .05 * H, ey = L.ankle[1] + .055 * H;
  const groundY = P.y - (P._shift || 0);
  c.fillStyle = 'rgba(0,0,0,.18)';
  ell(c, ex, groundY + .01 * H, .17 * H * Math.max(.4, 1 - (groundY - .1 * H - L.ankle[1]) / (.4 * H)), .03 * H);
  c.fill();
  const shoeMode = P.shoeStyle ?? S.shoeStyle ?? 'front';
  if (shoeMode === 'side') {
    const sx = L.ankle[0] - f * .02 * H, sy = L.ankle[1] + .095 * H;
    const sw = .25 * H, sh = .125 * H;
    c.save();
    c.translate(sx, sy);
    c.scale(f, 1);
    const dome = new Path2D();
    dome.moveTo(-.07 * H, 0);
    dome.lineTo(sw - .03 * H, 0);
    dome.quadraticCurveTo(sw + .03 * H, -.02 * H, sw - .02 * H, -sh * .72);
    dome.quadraticCurveTo(sw * .46, -sh * 1.15, -.065 * H, -sh * .58);
    dome.quadraticCurveTo(-.085 * H, -.25 * H, -.07 * H, 0);
    dome.closePath();
    const g = c.createLinearGradient(0, -sh, 0, .01 * H);
    g.addColorStop(0, shadeHex(S.shoe, .12));
    g.addColorStop(.72, S.shoe);
    g.addColorStop(1, shadeHex(S.shoe, -.22));
    c.fillStyle = g;
    c.fill(dome);
    c.restore();
  } else {
    c.fillStyle = S.shoe; ell(c, ex, ey, .16 * H, .06 * H); c.fill();
  }
}
// Mọi preset dùng chung quy tắc cỡ, nét và lớp tay; đạo cụ theo tay cầm; chi tiết thân áo theo trang phục.
function personBody(c, S, P) {
  const H = S.H, f = P.f, x = P.x, y = P.y, legL = (S.legL ?? 1.42) * H, torH = (S.torH ?? 1.12) * H, tw = (S.torsoWidth?.(S) ?? S.tw ?? .68) * H;   // đo khung gốc 186 s: đầu 1 : thân 1.1 : chân 1.45 : giày .15
  const hip = y - legL - .08 * H, top = hip - torH, cx = x;
  const pinkOffShoulder = S.deco === CLEO.deco && S.torso === CLEO_CARDIGAN;
  const chestLift = ((S.chestLift ?? 0) + (pinkOffShoulder ? .045 : 0)) * H;
  const neckline = top + .235 * H;
  const R = H * .5 * (S.headScale ?? 1);
  const lift = (S.headLift ?? 0) * H;
  const hx = cx + f * .04 * H, hy = top + .08 * H - R - lift;
  const drawBackHair = () => {
    if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, true);
    if (S.hair === 'long') {
      const draw = S.wavyHair ? wavyHairBack : longHairBack;
      draw(c, hx, hy, R, S.hairCol, f);
    }
  };
  const farHolding = !P.farHidden && P.farProp;
  drawBackHair();
  // ── thân ──
  const traceTorso = k => {
    const upper = top + .25 * H, curve = S.chestFit ?? 0;
    k.beginPath(); k.moveTo(cx - tw / 2, hip + .02 * H);
    if (curve) {
      // Nét phác của người dùng: từ vai cong ra, tròn ở ngực rồi thu dần về eo.
      const outline = [
        [[.2, -.01], [.35, -.01], [.45, .10], [.51, .20]],
        [[.51, .20], [.54, .25], [.59, .27], [.59, .32]],
        [[.59, .32], [.59, .43], [.46, .49], [.46, .61]],
      ];
      const point = (side, [width, height]) => [cx + side * width * tw, top + height * H];
      k.quadraticCurveTo(cx - .46 * tw, hip - .22 * H, ...point(-1, outline[2][3]));
      for (const [start, first, second] of [...outline].reverse()) {
        k.bezierCurveTo(...point(-1, second), ...point(-1, first), ...point(-1, start));
      }
      k.lineTo(...point(1, outline[0][0]));
      for (const [, first, second, end] of outline) {
        k.bezierCurveTo(...point(1, first), ...point(1, second), ...point(1, end));
      }
      k.quadraticCurveTo(cx + .46 * tw, hip - .22 * H, cx + tw / 2, hip + .02 * H);
    } else {
      k.lineTo(cx - tw * .47, upper);
      k.quadraticCurveTo(cx - tw * .5, top, cx - tw * .2, top - .01 * H);
      k.lineTo(cx + tw * .2, top - .01 * H);
      k.quadraticCurveTo(cx + tw * .5, top, cx + tw * .47, upper);
      k.lineTo(cx + tw / 2, hip + .02 * H);
    }
    k.closePath();
  };
  const torso = k => { traceTorso(k); k.fill(); };
  const handSize = S.handStyle?.size ?? .22;
  const wristInset = .035 * H;
  // tay xa (sau thân)
  const arm = (sd, A) => { const sx = cx + sd * (tw / 2 - .01 * H), sy = top + .1 * H, L1 = .5 * H, L2 = .46 * H;   // tay áo dính liền mép thân (khung 123/126 s: không có khe giữa tay và thân)
    const rest = clamp01(1 - Math.abs(A[0] - .03) / .3 - Math.abs(A[1] + 1.56) / .4);
    const spread = (S.armSpread ?? 0) * rest * sd * f;
    const upper = A[0] + spread, forearm = A[1] + spread;
    const e = [sx + Math.sin(upper) * L1 * f, sy + Math.cos(upper) * L1];
    const forward = [Math.cos(forearm) * f, -Math.sin(forearm)];
    const h = [e[0] + forward[0] * L2, e[1] + forward[1] * L2];
    const gripReach = .95 * handSize * H - wristInset;
    const grip = [h[0] + forward[0] * gripReach, h[1] + forward[1] * gripReach];
    return { s: [sx, sy], e, h, grip };
  };
  const far = arm(f, P.armFar), near = arm(-f, P.armNear), sw = (S.sleeveW ?? .2) * H;
  const drawArm = (a, dark) => { const fn = tubeFn([a.s, a.e, a.h], sw);
    const armVolume = (color, from, to) => {
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const span = sw / (2 * Math.hypot(dx, dy));
      const light = c.createLinearGradient(from[0] - dy * span, from[1] + dx * span,
                                           from[0] + dy * span, from[1] - dx * span);
      light.addColorStop(0, shadeHex(color, dark ? -.11 : -.06));
      light.addColorStop(.38, shadeHex(color, dark ? .09 : .28));
      light.addColorStop(1, shadeHex(color, dark ? -.20 : -.15));
      return light;
    };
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
      c.fillStyle = armVolume(S.sleeve, a.e, a.h);
      fn(c);
    } else {
      c.fillStyle = shadeHex(S.sleeve, -.28); tubeFn([a.s, a.e, a.h], sw + .03 * H)(c);
      c.fillStyle = dark ? shadeHex(S.sleeve, -.12) : S.sleeve; fn(c); crescent(c, fn, shadeHex(S.sleeve, -.16), .07 * H, 4);
    }
    const uDx = a.e[0] - a.s[0], uDy = a.e[1] - a.s[1], fDx = a.h[0] - a.e[0], fDy = a.h[1] - a.e[1];
    const uL = Math.hypot(uDx, uDy), fL = Math.hypot(fDx, fDy);
    if (uL > 1e-4 && fL > 1e-4) {
      const dot = (uDx * fDx + uDy * fDy) / (uL * fL);
      if (dot < .86) {
        const bx = (uDx / uL - fDx / fL), by = (uDy / uL - fDy / fL), bL = Math.hypot(bx, by) || 1;
        const nx = bx / bL, ny = by / bL;
        c.save();
        c.strokeStyle = shadeHex(S.sleeve, -.24);
        c.globalAlpha = Math.min(.6, (.88 - dot) * .65);
        c.lineWidth = .016 * H;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(a.e[0] - ny * sw * .35, a.e[1] + nx * sw * .35);
        c.quadraticCurveTo(a.e[0] - nx * sw * .2, a.e[1] - ny * sw * .2, a.e[0] + ny * sw * .35, a.e[1] - nx * sw * .35);
        c.stroke();
        c.restore();
      }
    }
    if (pinkOffShoulder) {
      const dx = a.e[0] - a.s[0], dy = a.e[1] - a.s[1], length = Math.hypot(dx, dy);
      const local = (lateral, along) => [
        a.s[0] + (dy * lateral + dx * along) * H / length,
        a.s[1] + (-dx * lateral + dy * along) * H / length
      ];
      c.save();
      c.beginPath();
      c.moveTo(...local(-.18, -.16)); c.lineTo(...local(.18, -.16));
      c.lineTo(...local(.18, .08));
      c.quadraticCurveTo(...local(0, .12), ...local(-.18, .08));
      c.closePath(); c.clip();
      c.fillStyle = armVolume(dark ? '#e5dde1' : '#f2eaeb', a.s, a.e);
      tubeFn([a.s, a.e], sw)(c);
      c.restore();
      const half = (sw / H) * .49;
      c.strokeStyle = '#de9caf'; c.lineWidth = .016 * H; c.lineCap = 'round';
      c.beginPath(); c.moveTo(...local(-half, .089));
      c.quadraticCurveTo(...local(0, .119), ...local(half, .089)); c.stroke();
    }
    if (S.cuff) {
      c.save(); c.strokeStyle = S.cuff; c.lineWidth = sw * 1.02; c.lineCap = 'butt';
      const d = [a.h[0] - a.e[0], a.h[1] - a.e[1]], L = Math.hypot(...d);
      const cx0 = a.h[0] - d[0] / L * .1 * H, cy0 = a.h[1] - d[1] / L * .1 * H;
      c.beginPath(); c.moveTo(cx0, cy0); c.lineTo(a.h[0], a.h[1]); c.stroke();
      if (S.ribbedCuff) {
        const px = -d[1] / L, py = d[0] / L;
        c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .01 * H;
        for (const off of [-.28, 0, .28]) {
          c.beginPath();
          c.moveTo(cx0 + px * sw * off, cy0 + py * sw * off);
          c.lineTo(a.h[0] + px * sw * off, a.h[1] + py * sw * off);
          c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
    return fn; };
  const hand = (a, farSide, point = false) => {
    const dx = a.h[0] - a.e[0], dy = a.h[1] - a.e[1];
    const length = Math.hypot(dx, dy) || 1, scale = handSize * H;
    const isOpen = point === 'open';
    const inset = isOpen ? 0.015 * H : wristInset;
    c.save();
    c.translate(a.h[0] - dx / length * inset, a.h[1] - dy / length * inset);
    c.rotate(Math.atan2(dx, -dy));
    // Hai tay cùng cỡ theo preset và giữ hướng theo nhân vật. Tay gần tô một màu, bỏ nét ngón.
    const thumbFlip = isOpen && (dx * f > 0.2 * length) ? -1 : 1;
    c.scale(scale * f * thumbFlip, scale);
    const fillCol = farSide ? (S.handStyle?.far ?? '#241b2c') : (S.handStyle?.near ?? '#121016');
    c.fillStyle = fillCol;
    if (isOpen) {
      openHand(c, 0, 0, 1, 0, fillCol, 1, S.handRim);
    } else {
      c.fill(FIST_SILH);
      if (point === true || point === 'point') {
        const index = FIST_INDEX;
        c.beginPath(); c.roundRect(index.x, index.y, index.w, index.h, index.r); c.fill();
      }
      if (S.handRim && !farSide) {
        c.strokeStyle = S.handRim; c.lineWidth = .06; c.lineCap = 'round';
        c.beginPath(); c.arc(.12, -.12, .72, -1.1, .5); c.stroke();
      }
      if (farSide) {
        c.fillStyle = S.handStyle?.crease ?? '#bfb0cc';
        const detailScale = S.handStyle?.creaseScale ?? 1;
        c.translate(0, -.98 * (1 - detailScale));
        c.scale(detailScale, detailScale);
        for (const line of FIST_LINES) c.fill(line);
      }
    }
    c.restore();
  };
  // Chuẩn 29/11: cả tay áo, cổ tay và bàn tay xa vẽ sau lớp tóc lưng, trước hai chân.
  // Đùi che phần tay xa trùng hình. Tay gần vẫn đi theo lớp của tư thế.
  if (!P.farHidden) { hand(far, true, P.farHandMode); drawArm(far, true); }
  // Đồ tay xa đè lên tay và tóc, rồi chân, thân và đầu che phần giao hình.
  const farPropLayer = farHolding ? mkC() : null;
  if (farPropLayer) {
    P.farProp(farPropLayer.getContext('2d'), far, H);
    c.drawImage(farPropLayer, 0, 0);
  }
  drawLeg(c, S, P, P._legs[f], f < 0);
  drawLeg(c, S, P, P._legs[-f], f > 0);
  c.fillStyle = S.torso; torso(c);
  crescent(c, torso, S.torsoDark, .18 * H, 9);
  crescent(c, torso, 'rgba(255,255,255,.1)', .12 * H, 7, [1, .9]);
  // Nét đường may và nếp vải nằm trong thân, trên lớp tô khối, dưới cúc, logo và tay.
  c.save(); traceTorso(c); c.clip();
  if (S.chestFit) {
    // Tạo độ tròn bằng mảng sáng trên vải và bóng mềm ở phía dưới khối ngực.
    c.save();
    c.translate(cx + f * .018 * H, top + .49 * H - chestLift);
    c.scale(.32 * H, .19 * H);
    const volume = c.createRadialGradient(.13 * f, -.28, .06, 0, 0, 1);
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
  if (S.deco) S.deco(c, cx, top, hip, tw, H, f, traceTorso);
  // Vòng bo elip chỉ dùng cho trang phục có cổ bo.
  if (S.collarRing !== false) {
    c.fillStyle = S.collar;
    ell(c, cx + f * .03 * H, top + .02 * H, .2 * H, .07 * H); c.fill();
    if (S.collarStripe) {
      c.strokeStyle = S.collarStripe; c.lineWidth = .025 * H;
      ell(c, cx + f * .03 * H, top + .02 * H, .17 * H, .05 * H); c.stroke();
    }
  }
  // tay gần (trước thân) + bóng tay đè lên thân
  // LUẬT LỚP (người dùng 28/11): tay phía trước KHÔNG được để đầu che. Khi bàn tay đưa lên ngang ngực trở lên (gần mặt) → vẽ tay trước SAU đầu/tóc.
  const nearUp = near.h[1] < top + .45 * H;
  const nearInFront = nearUp || Boolean(P.prop);
  const drawNear = () => {
    hand(near, false, P.nearMode ?? (P.point ? 'point' : false));
    drawArm(near, false);
  };
  if (!S.softArm) castOn(c, torso, tubeFn([near.s, near.e, near.h], sw), 'rgba(10,8,25,.4)', .05 * H, .05 * H);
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
  face(c, hx, hy, R, { look: P.look * f, down: P.down || 0, expr: P.expr, lash: S.lash, ink: S.faceInk, lid: S.headPalette?.[1] });
  const drawFrontHair = c => {
    if (S.hair === 'afro') afro(c, hx, hy - .05 * H, R, S.hairCol, false);
    if (S.hair === 'cap') { c.fillStyle = S.hairCol; c.beginPath(); c.arc(hx, hy - .02 * H, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();
      crescent(c, k => { k.beginPath(); k.arc(hx, hy - .02 * H, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); k.closePath(); k.fill(); }, shadeHex(S.hairCol, -.2), .1 * H, 5);
      c.fillStyle = shadeHex(S.hairCol, -.12); ell(c, hx + f * R * .95, hy - .07 * H, R * .62, R * .13, f * .06); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, hx - f * R * .25, hy - R * .7, R * .35, R * .08, -.3 * f); c.fill(); }
    if (S.hair === 'short') { c.fillStyle = S.hairCol; c.beginPath(); c.moveTo(hx - R * 1.02, hy + R * .05); c.arc(hx, hy, R * 1.03, Math.PI * 1.0, Math.PI * 2.0); c.lineTo(hx + R * 1.02, hy - R * .1);
      c.quadraticCurveTo(hx + f * R * .2, hy - R * .55, hx - R * .7, hy - R * .25); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, hx - R * .2, hy - R * .75, R * .4, R * .08, -.2); c.fill(); }
    if (S.hair === 'long') {
      if (S.wavyHair) wavyHairFront(c, hx, hy, R, S.hairCol, f, S.clipCol);
      else longHairFront(c, hx, hy, R, S.hairCol, f, S.clipCol);
    }
  };
  if (farPropLayer && S.hair) {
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
  if (P.sweat) sweat(c, hx - f * R * .7, hy - R * .55, H / 300);
  const [dx, dy] = [near.h[0] - near.e[0], near.h[1] - near.e[1]];
  const forearmLength = Math.hypot(dx, dy);
  const upperX = near.e[0] - near.s[0], upperY = near.e[1] - near.s[1];
  const bentLift = P.prop && dy < -.045 * H &&
    upperX * dx + upperY * dy < .5 * Math.hypot(upperX, upperY) * forearmLength;
  // Vật được nâng nằm trên bắp tay, rồi cẳng tay và bàn tay đè lên chỗ nắm.
  if (bentLift) drawArm(near, false);
  if (P.prop) {
    c.save(); P.prop(c, near, H); c.restore();
  }
  if (bentLift) {
    hand(near, false, P.nearMode ?? (P.point ? 'point' : false));
    const radius = (sw + (S.softArm ? 0 : .03 * H)) / 2;
    const sleeve = new Path2D();
    sleeve.roundRect(-radius, -radius, forearmLength + 2 * radius, 2 * radius, radius);
    const forearm = new Path2D();
    forearm.addPath(sleeve, new DOMMatrix().translate(...near.e).rotate(Math.atan2(dy, dx) * 180 / Math.PI));
    // Dùng lại nét tô của tay áo trong phạm vi cẳng tay để khớp khuỷu vẫn liền.
    c.save(); c.clip(forearm); drawArm(near, false); c.restore();
  } else if (nearInFront) drawNear();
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
  c.save(); c.translate(x, y); c.scale(-f * R, R);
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
  c.save(); c.translate(x, y); c.scale(-f * R, R);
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
  for (let i = 0; i < 16; i++) { const a = R2() * Math.PI * 2, d = R * (.7 + R2() * .55), px = x + Math.cos(a) * d * 1.05, py = y - R * .2 + Math.sin(a) * d * .95; if (Math.hypot(px - x, py - y) < R * .8 && py > y - R * .5) continue;
    c.strokeStyle = i % 3 ? 'rgba(215,170,130,.6)' : 'rgba(40,22,14,.45)'; c.beginPath(); c.arc(px, py, R * .13, Math.PI * .9, Math.PI * 2.1); c.stroke(); }
}
function mulb(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shadeHex(h, k) { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; }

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
  deco: (c, cx, top, hip, tw, H, f) => { c.fillStyle = '#16151c'; c.fillRect(cx + f * .05 * H, top + .05 * H, .035 * H, hip - top); c.fillStyle = '#efe4cf'; for (let k = 1; k < 4; k++) { ell(c, cx + f * .08 * H, top + k * .26 * H, .025 * H, .025 * H); c.fill(); }
    c.fillStyle = '#1f1e27'; c.fillRect(cx - tw / 2, hip - .14 * H, tw, .16 * H); c.fillStyle = '#f07a2a'; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .025 * H); c.fillRect(cx - tw / 2, hip - .05 * H, tw, .025 * H);
    c.save(); c.font = `900 ${.24 * H}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = .045 * H; c.strokeStyle = '#efe4cf'; c.strokeText('B', cx - f * .17 * H, top + .3 * H); c.fillStyle = '#f07a2a'; c.fillText('B', cx - f * .17 * H, top + .3 * H); c.restore(); } };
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
  vest: ({ shirtCol = '#ece6da', vestDark = 'rgba(0,0,0,.16)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(cx - .14 * H, top - .02 * H); c.lineTo(cx + .14 * H, top - .02 * H);
    c.lineTo(cx + f * .02 * H, top + .34 * H); c.closePath(); c.fill();
    c.strokeStyle = vestDark; c.lineWidth = .02 * H;
    c.beginPath(); c.moveTo(cx - .14 * H, top); c.lineTo(cx + f * .02 * H, top + .34 * H); c.lineTo(cx + .14 * H, top); c.stroke();
    c.fillStyle = vestDark; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .11 * H);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx + f * .02 * H, top + .34 * H, .018 * H, hip - top - .44 * H);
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
    c.fillStyle = pocketCol;
    c.beginPath(); c.moveTo(cx - f * .22 * H, top + .3 * H); c.lineTo(cx - f * .12 * H, top + .26 * H);
    c.lineTo(cx - f * .09 * H, top + .3 * H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)';
    for (const y of [top + .5 * H, top + .68 * H]) { ell(c, cx + f * .02 * H, y, .022 * H, .022 * H); c.fill(); }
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

const MAX = { torso: '#5fa35a', torsoDark: '#3f7d42', sleeve: '#5fa35a', cuff: '#4d8c4c', ribbedCuff: true, pants: '#3d4a6b', pantsDark: '#2e3852', pantsLight: '#7f8db5', shoe: '#f3ecdf', soleCol: '#242a38', shoeStyle: 'side', collar: '#4d8c4c', hair: 'afro', hairCol: '#5a3a26', tw: .78, torH: 1.0, legL: 1.28,
  deco: OUTFIT_DECO.hoodie({ cordCol: '#f3ecdf', pocketCol: 'rgba(0,0,0,.14)', hoodCol: '#3f7d42' }) };
const TANNER = { torso: '#34495e', torsoDark: '#253546', sleeve: '#ece6da', cuff: '#dcd5c7', ribbedCuff: true, pants: '#22303c', pantsDark: '#18222c', pantsLight: '#55687c', shoe: '#ece6da', soleCol: '#1f2530', shoeStyle: 'side', collar: '#ece6da', hair: 'cap', hairCol: '#d64040', tw: .78, torH: 1.12, legL: 1.42, stance: .22, hipW: .15, legs: 'knee',
  deco: OUTFIT_DECO.vest({ shirtCol: '#ece6da', vestDark: 'rgba(0,0,0,.2)' }) };
const CLEO_CARDIGAN = '#e3a0b4';
const CLEO = { torso: CLEO_CARDIGAN, torsoDark: '#c27d93', sleeve: CLEO_CARDIGAN, cuff: '#f6ead8', pants: '#f7f1f2', pantsDark: '#e0d9e3', pantsLight: '#fffaf9', shoe: '#8e2a3c', collar: '#ede4e6', hair: 'long', hairCol: '#5a3326', clipCol: '#ff9ec0', lash: true, tw: .6, torH: .98, legL: 1.45,
  headPalette: CLEO_HEAD, headScale: .82, headLift: .075, collarRing: false, faceInk: '#443747', wavyHair: true, chestFit: .064, chestLift: .04,
  softArm: true, handStyle: { size: .18, near: '#faf6f5', far: '#ece6ed', crease: '#c5becc' },
  legShade: {
    near: ['#e6dfea', '#fffaf9', '#ccc6d6'],
    far: ['#d4cddb', '#f4eef3', '#bfb8ca'],
  },
  // Chuẩn Cleo (H là đường kính đầu): hai đùi ở hông rộng khoảng .64H.
  // Áo đen, xám và các màu thay thế rộng ít nhất .68H ở gấu. Cardigan hồng giữ eo chiết.
  torsoWidth: ({ torso, tw = .6 }) => torso === CLEO_CARDIGAN ? tw : Math.max(tw, .68),
  deco: (c, cx, top, hip, tw, H, f) => {   // Hàng cúc dưới cổ ngang, eo chiết và váy xếp ly xanh than.
    c.fillStyle = '#fff4e6'; for (let k = 1; k < 4; k++) { ell(c, cx + f * .03 * H, top + .18 * H + k * .16 * H, .022 * H, .022 * H); c.fill(); }
    c.fillStyle = '#b86a82'; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
    const sk = new Path2D(); sk.moveTo(cx - tw * .52, hip - .15 * H); sk.lineTo(cx + tw * .52, hip - .15 * H); sk.lineTo(cx + tw * .78, hip + .38 * H); sk.lineTo(cx - tw * .78, hip + .38 * H); sk.closePath();
    c.fillStyle = '#2f3a64'; c.fill(sk); c.save(); c.clip(sk); c.strokeStyle = 'rgba(15,20,45,.55)'; c.lineWidth = .015 * H; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(cx + k * tw * .14, hip - .15 * H); c.lineTo(cx + k * tw * .22, hip + .38 * H); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(cx - tw, hip - .15 * H, tw * 2, .04 * H); c.restore(); } };

// Áo vai trần dành cho phiên bản Cleo trưởng thành.
const CLEO_EVENING = {
  ...CLEO, sleeve: '#e6dfe4', sleeveW: .18, cuff: null,
  collar: '#eae4e8', shoe: '#34263c'
};
function cleoNeckline(shape, color, shade, accent) {
  return (c, x, top, hip, w, h, f, traceTorso) => {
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
    const skirt = new Path2D();
    skirt.moveTo(x - w * .47, hip - h * .095); skirt.lineTo(x + w * .47, hip - h * .095);
    skirt.lineTo(x + w * .55, hip + h * .52); skirt.quadraticCurveTo(x, hip + h * .58, x - w * .55, hip + h * .52); skirt.closePath();
    const cloth = c.createLinearGradient(x - w / 2, hip, x + w / 2, hip + h * .40);
    cloth.addColorStop(0, color); cloth.addColorStop(1, shade);
    c.fillStyle = cloth; c.fill(skirt);
    c.strokeStyle = accent; c.lineWidth = h * .012;
    c.beginPath(); c.moveTo(x + w * .32, hip + h * .08);
    c.quadraticCurveTo(x + w * .30, hip + h * .29, x + w * .43, hip + h * .49); c.stroke();
  };
}
const CLEO_OUTFITS = {
  straight: {...CLEO_EVENING, torso: '#292536', torsoDark: '#1b1927',
    deco: cleoNeckline('straight', '#302b3f', '#221f31', '#9b829b')},
  vNeck: {...CLEO_EVENING, torso: '#4c586a', torsoDark: '#303949',
    deco: cleoNeckline('v', '#55667a', '#363d55', '#a2b5d0')}
};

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

export { ease, mix, BO, CLEO, CLEO_OUTFITS, FIST_INDEX, FIST_LINES, FIST_SILH, GL, KNEE_BACK, KNEE_BEND, KNEE_FACE, KNEE_SHOE, LEG_BACK, LEG_FACE, LIGHT, MAX, OUTFIT_DECO, P2, STAND, TANNER, afro, blendPose, breathe, cameraDOF, capsule, castGroundShadow, castOn, clamp01, crescent, crispRim, doubleRim, drawLeg, ell, face, fist, glove, headBall, holdHand, legGeom, mixA, mkKnee, mulb, openHand, person, personBody, relaxHand, rr, shadeHex, sweat, tubeFn, vignette, walkArms, walkPose, windowGlass };
