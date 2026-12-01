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
// viền sáng phản chiếu mảnh + glow dịu (đặt SAU nhân vật, không quá lố)
function doubleRim(ctx, layer, o = {}) {
  const w = o.w ?? 2.2, off = o.off ?? 1.5;
  const cols = [
    [o.cool ?? '#92adf3', -LIGHT[0] * off, -LIGHT[1] * off, o.coolAlpha ?? .22],
    [o.warm ?? '#f7ccb0', LIGHT[0] * off, LIGHT[1] * off, o.alpha ?? .72],
  ];
  for (const [col, dx, dy, a] of cols) {
    const T = mkC(), t = T.getContext('2d'); t.drawImage(layer, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, W, H);
    const D = mkC(), d = D.getContext('2d'); for (let k = 0; k < 12; k++) { const ang = k / 12 * Math.PI * 2; d.drawImage(T, dx + Math.cos(ang) * w, dy + Math.sin(ang) * w); }
    ctx.save(); ctx.filter = `blur(${o.blur ?? 3}px)`; ctx.globalAlpha = (o.glowAlpha ?? .16) * a; ctx.drawImage(D, 0, 0); ctx.restore();
    ctx.save(); ctx.filter = 'blur(.5px)'; ctx.globalAlpha = a; ctx.drawImage(D, 0, 0); ctx.restore();
  }
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
const P2 = (x, y) => [x, y];
function tubeFn(pts, w) { return k => { k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = w; k.strokeStyle = k.fillStyle; k.beginPath(); k.moveTo(...pts[0]); for (const p of pts.slice(1)) k.lineTo(...p); k.stroke(); }; }
function traceTaper(k, p0, p1, w0, w1, reset = true, flatEnd = false) {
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
  if (flatEnd) {
    k.lineTo(p1[0] + Math.cos(base - th) * r1, p1[1] + Math.sin(base - th) * r1);
    k.lineTo(p1[0] + Math.cos(base + th) * r1, p1[1] + Math.sin(base + th) * r1);
  } else {
    k.arc(p1[0], p1[1], r1, base - th, base + th);
  }
  k.closePath();
}
function taperFn(pts, w0, w1) { return k => { traceTaper(k, pts[0], pts[1], w0, w1); k.fill(); }; }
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

// ───────── CHUYỂN ĐỘNG (28/11): bước đi theo quãng đường (không trượt), tay đưa ngược chân, thở khi đứng, cử chỉ có đà ─────────
const clamp01 = v => Math.max(0, Math.min(1, v)), ease = u => { u = clamp01(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const mixA = (A, B, u) => A.map((v, i) => mix(v, B[i], u));
export { W, H, mkC, LIGHT, crescent, castOn, doubleRim, rr, ell, P2, tubeFn, traceTaper, taperFn, mulb, parseRGB, shadeHex, mixHex, clamp01, ease, mix, mixA };
