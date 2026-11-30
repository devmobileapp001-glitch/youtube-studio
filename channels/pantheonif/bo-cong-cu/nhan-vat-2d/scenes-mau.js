// crush-mafia PHÚT 1 (28/11/2026) — kịch bản: ../script-phut-1.md. Nhân vật theo chuẩn bo-cong-cu/nhan-vat-2d (lib/char2d.js).
import * as C2 from './lib/char2d.js';
const { person, doubleRim, walkPose, breathe, blendPose, ease, mix, ell, rr, BO, MAX, TANNER, CLEO } = C2;
export const W = 1920, H = 1080, BAR = 75;
const mkC = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const clamp01 = v => Math.max(0, Math.min(1, v)), seg = (t, a, b) => clamp01((t - a) / (b - a));

// ── trang phục thêm: đàn em mặc vest đen, sơ mi trắng cổ chữ V, cà vạt đỏ sẫm ──
export const SUIT = { torso: '#1d1e26', torsoDark: '#121219', sleeve: '#1d1e26', pants: '#17181f', pantsDark: '#101016', pantsLight: '#3a3c4a', shoe: '#2a2a30', collar: '#efebe2', hair: 'short', hairCol: '#2a1d16', tw: .82, torH: 1.15, legL: 1.45,
  deco: (c, cx, top, hip, tw, H, f) => { c.fillStyle = '#efebe2'; c.beginPath(); c.moveTo(cx - .13 * H, top); c.lineTo(cx + .13 * H, top); c.lineTo(cx + f * .01 * H, top + .4 * H); c.fill(); c.fillStyle = '#7a1d24'; c.fillRect(cx + f * .01 * H - .025 * H, top + .05 * H, .05 * H, .3 * H); } };
// kính râm: 2 tròng tối viền sáng mảnh, theo hướng nhìn
export function shades(c, head, R, look) { const fx = head[0] + look * R * .38, y = head[1] - R * .02; c.save();
  for (const sd of [-1, 1]) { const far = sd === -Math.sign(look), sq = far ? .7 : 1, x = fx + sd * R * .3 * (far ? .8 : 1); c.fillStyle = '#0e0f16'; rr(c, x - R * .2 * sq, y - R * .14, R * .4 * sq, R * .26, R * .08); c.fill();
    c.strokeStyle = 'rgba(230,220,240,.55)'; c.lineWidth = R * .025; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - R * .12 * sq, y - R * .09, R * .06, R * .16); }
  c.strokeStyle = '#0e0f16'; c.lineWidth = R * .05; c.beginPath(); c.moveTo(fx - R * .1, y - R * .06); c.lineTo(fx + R * .1, y - R * .06); c.stroke(); c.restore(); }

// ── vẽ 1 nhân vật vào lớp riêng + viền kép, rồi đặt lên khung (độ mờ theo chiều sâu) ──
export function actor(X, S, P, o = {}) { const L = mkC(), k = L.getContext('2d'); const r = person(k, S, P); if (o.after) o.after(k, r);
  const R2 = mkC(), q = R2.getContext('2d'); doubleRim(q, L, { w: o.rimW ?? 5, off: o.rimOff ?? 4, warm: o.warm, cool: o.cool }); q.drawImage(L, 0, 0);
  X.save(); if (o.blur) X.filter = `blur(${o.blur}px)`; X.drawImage(R2, 0, 0); X.restore(); return r; }

// ── BỐI CẢNH ĐÊM: phố, nhà cao sát nhau, cửa sổ sáng, đèn đường hắt vũng sáng, vỉa hè phối cảnh ──
export function bgNight(c) {
  let g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#16163a'); g.addColorStop(1, '#4a3a6e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { c.globalAlpha = .3 + (i * 37 % 10) / 15; c.fillRect((i * 389) % W, (i * 97) % 260 + 40, 2.5, 2.5); } c.globalAlpha = 1;
  const cols = ['#2c2a52', '#352f5c', '#272a4e', '#3b3160'], HZ = 640, VPX = 960;
  for (let i = 0; i < 9; i++) { const x0 = -80 + i * 236, w = 220, top = 150 + (i * 53 % 140); building3d(c, x0, x0 + w, top, 705, HZ, VPX, cols[i % 4], i); }
  // biển neon
  c.save(); c.shadowColor = '#ff5fa2'; c.shadowBlur = 24; c.fillStyle = '#ff7fb6'; c.font = '800 54px Fredoka'; c.fillText('BAR', 1480, 560); c.shadowColor = '#5ee6ff'; c.fillStyle = '#8ef0ff'; c.fillText('24/7', 330, 600); c.restore();
  // vỉa hè + lòng đường phối cảnh
  g = c.createLinearGradient(0, 700, 0, H); g.addColorStop(0, '#4b4766'); g.addColorStop(1, '#3a3652'); c.fillStyle = g; c.fillRect(0, 700, W, 230);
  c.fillStyle = '#6b6788'; c.fillRect(0, 925, W, 10); c.fillStyle = '#26243a'; c.fillRect(0, 935, W, H - 935); c.fillStyle = '#e8d9a8'; for (let x = 0; x < W; x += 180) c.fillRect(x, 990, 90, 8);
  c.strokeStyle = 'rgba(30,28,50,.35)'; c.lineWidth = 2; for (let i = -6; i <= 14; i++) { c.beginPath(); c.moveTo(960 + i * 60, 700); c.lineTo(960 + i * 200, 925); c.stroke(); }
  // đèn đường + vũng sáng
  for (const lx of [260, 1180]) { c.fillStyle = '#20213a'; c.fillRect(lx, 330, 12, 600); c.fillRect(lx, 330, 90, 10); c.fillStyle = '#ffe9b8'; ell(c, lx + 86, 346, 22, 12); c.fill();
    c.save(); c.globalCompositeOperation = 'screen'; g = c.createRadialGradient(lx + 86, 346, 5, lx + 86, 346, 160); g.addColorStop(0, 'rgba(255,220,150,.6)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(lx - 100, 180, 380, 330);
    g = c.createRadialGradient(lx + 86, 860, 10, lx + 86, 860, 300); g.addColorStop(0, 'rgba(255,205,140,.45)'); g.addColorStop(1, 'rgba(255,205,140,0)'); c.fillStyle = g; ell(c, lx + 86, 860, 300, 80); c.fill(); c.restore(); }
}
// xe sedan đen nhìn ngang, đèn pha toả sáng
export function car(c, x, y, s, f = -1) { c.save(); c.translate(x, y); c.scale(s * f, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 4, 300, 18); c.fill();
  c.fillStyle = '#15161e'; c.beginPath(); c.moveTo(-290, -40); c.quadraticCurveTo(-292, -110, -230, -118); c.lineTo(-130, -125); c.quadraticCurveTo(-90, -200, 0, -205); c.lineTo(110, -205); c.quadraticCurveTo(170, -200, 200, -130); c.lineTo(270, -120); c.quadraticCurveTo(300, -110, 296, -40); c.closePath(); c.fill();
  c.fillStyle = '#2c3654'; c.beginPath(); c.moveTo(-110, -128); c.quadraticCurveTo(-76, -186, 0, -190); c.lineTo(40, -190); c.lineTo(40, -128); c.closePath(); c.fill(); c.beginPath(); c.moveTo(56, -190); c.lineTo(104, -190); c.quadraticCurveTo(150, -186, 180, -128); c.lineTo(56, -128); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-250, -100, 520, 6);
  for (const wx of [-180, 190]) { c.fillStyle = '#0b0b10'; ell(c, wx, -30, 50, 50); c.fill(); c.fillStyle = '#8a8f9c'; ell(c, wx, -30, 22, 22); c.fill(); }
  c.fillStyle = '#fff4d8'; rr(c, 280, -100, 18, 26, 6); c.fill(); c.fillStyle = '#ff3b3b'; rr(c, -296, -98, 12, 24, 5); c.fill();
  c.restore(); c.save(); c.globalCompositeOperation = 'screen'; const hx = x + f * 298 * s, g = c.createRadialGradient(hx, y - 87 * s, 5, hx + f * 200 * s, y - 40 * s, 420 * s); g.addColorStop(0, 'rgba(255,244,210,.8)'); g.addColorStop(1, 'rgba(255,244,210,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(hx, y - 100 * s); c.lineTo(hx + f * 520 * s, y - 220 * s); c.lineTo(hx + f * 520 * s, y + 30 * s); c.closePath(); c.fill(); c.restore(); }

// ── PHÒNG NGỦ BO, ĐÊM (tông tím như phòng 95 s của mẫu): tường tím, cửa sổ trăng, đèn dây, poster, giường, cửa phòng ──
export function bgRoom(c) {
  let g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#4f4a8a'); g.addColorStop(1, '#6d66b0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#5c56a0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(360, 120); c.lineTo(360, 860); c.lineTo(0, H); c.fill();                     // tường trái (phối cảnh)
  c.fillStyle = '#8a7fc0'; c.fillRect(360, 60, W, 60);                                                                                                 // trần
  g = c.createLinearGradient(0, 860, 0, H); g.addColorStop(0, '#7a5a4e'); g.addColorStop(1, '#5e4238'); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); c.lineTo(360, 860); c.lineTo(W, 860); c.lineTo(W, H); c.fill();
  c.strokeStyle = 'rgba(40,20,20,.3)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(360 + i * 120, 860); c.lineTo(-200 + i * 190, H); c.stroke(); }
  // cửa sổ trăng
  c.fillStyle = '#e9e3f5'; rr(c, 1260, 230, 420, 330, 8); c.fill(); g = c.createLinearGradient(0, 240, 0, 550); g.addColorStop(0, '#141838'); g.addColorStop(1, '#2a3266'); c.fillStyle = g; c.fillRect(1276, 246, 388, 298);
  c.fillStyle = '#e9e3f5'; c.fillRect(1466, 246, 8, 298); c.fillStyle = '#fffbe6'; ell(c, 1590, 320, 26, 26); c.fill(); c.save(); c.globalCompositeOperation = 'screen'; g = c.createRadialGradient(1590, 320, 5, 1590, 320, 120); g.addColorStop(0, 'rgba(255,250,220,.5)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.fillRect(1460, 200, 260, 260); c.restore();
  // đèn dây
  c.strokeStyle = '#2b2550'; c.lineWidth = 2; c.beginPath(); c.moveTo(380, 170); for (let x = 380; x < W; x += 120) c.quadraticCurveTo(x + 60, 200, x + 120, 170); c.stroke();
  for (let x = 410; x < W; x += 40) { const y = 182 + 10 * Math.sin((x - 380) / 120 * Math.PI); c.fillStyle = '#ffe9a8'; ell(c, x, y, 5, 5); c.fill(); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,220,140,.25)'; ell(c, x, y, 16, 16); c.fill(); c.restore(); }
  // poster
  c.fillStyle = '#1f2a24'; c.fillRect(560, 250, 170, 230); c.fillStyle = '#b8ff5a'; c.font = '800 36px Fredoka'; c.fillText('LEVEL', 580, 310); c.fillText('UP', 610, 352);
  c.fillStyle = '#f5b27a'; c.fillRect(800, 270, 150, 190); c.fillStyle = '#3a2a3a'; c.font = '800 30px Fredoka'; c.fillText('NOBODY', 818, 340); c.fillText('READS', 826, 380);
  // cửa phòng (trái, phối cảnh) + khe dưới cửa
  c.fillStyle = '#3f3a75'; c.beginPath(); c.moveTo(110, 330); c.lineTo(300, 260); c.lineTo(300, 870); c.lineTo(110, 950); c.fill(); c.fillStyle = '#e8c35a'; ell(c, 270, 600, 9, 9); c.fill();
  c.fillStyle = 'rgba(255,230,170,.5)'; c.beginPath(); c.moveTo(110, 950); c.lineTo(300, 870); c.lineTo(300, 878); c.lineTo(110, 958); c.fill();
  // giường + bàn học
  c.fillStyle = '#d9d2ee'; rr(c, 1080, 700, 700, 170, 20); c.fill(); c.fillStyle = '#7a6fc4'; rr(c, 1080, 740, 700, 130, 20); c.fill(); c.fillStyle = '#efeaf8'; rr(c, 1640, 680, 150, 80, 30); c.fill();
  c.fillStyle = '#9a7a5e'; c.fillRect(480, 640, 360, 24); c.fillRect(500, 664, 18, 196); c.fillRect(800, 664, 18, 196); c.fillStyle = '#4a90c8'; rr(c, 560, 590, 120, 50, 6); c.fill();
}
// thẻ hợp đồng giấy da
export function contract(c, u, t) { const k = ease(u), y = mix(1300, 0, k); c.save(); c.translate(960, 540 + y);
  c.rotate(-.03); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -380, -300, 780, 620, 18); c.fill();
  const g = c.createLinearGradient(-400, -320, 400, 320); g.addColorStop(0, '#f3e4c2'); g.addColorStop(1, '#e2cc9e'); c.fillStyle = g; rr(c, -400, -320, 780, 620, 18); c.fill();
  c.strokeStyle = '#9a7a46'; c.lineWidth = 4; rr(c, -370, -290, 720, 560, 12); c.stroke();
  c.fillStyle = '#4a3420'; c.textAlign = 'center'; c.font = '800 54px Fredoka'; c.fillText('THE PANTHEON FAMILY', -10, -200);
  c.font = '600 30px Fredoka'; c.fillText('— CONTRACT OF THE DON —', -10, -150);
  c.textAlign = 'left'; c.font = '800 36px Fredoka'; c.fillStyle = '#7a1d24'; c.fillText('POWER:', -320, -60);
  const line = 'You are the Don. 200 loyal men.', line2 = 'Any favor, done in 60 seconds.', n = Math.floor(seg(t, 49.2, 51.6) * (line.length + line2.length));
  c.fillStyle = '#3a2a1a'; c.font = '700 36px Fredoka'; c.fillText(line.slice(0, n), -320, 0); c.fillText(line2.slice(0, Math.max(0, n - line.length)), -320, 52);
  c.font = '500 18px Fredoka'; c.fillStyle = 'rgba(70,50,30,.55)'; c.fillText('* every favor is a debt. the family collects. repaid in kind.', -320, 200);   // dòng chữ nhỏ (cài FINE PRINT)
  const st = ease(seg(t, 48.0, 48.25)); if (t > 48) { c.save(); c.translate(250, 170); c.scale(1.6 - .6 * st, 1.6 - .6 * st); c.globalAlpha = st; c.fillStyle = '#8e1b22'; ell(c, 0, 0, 70, 70); c.fill(); c.fillStyle = '#b8323a'; ell(c, 0, 0, 52, 52); c.fill();
    c.fillStyle = '#f3e4c2'; c.font = '900 52px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 0, 2); c.restore(); }
  c.restore(); }
export { mkC, clamp01, seg };

// ───────── CHIỀU SÂU (28/11, người dùng): cỡ nhân vật/đồ vật tính theo toạ độ Y trên mặt đất so với đường chân trời ─────────
// depth(hz)(y) = tỉ lệ (0 ở chân trời → 1 ở mép dưới khung 1005). Đầu nhân vật H = HMAX × tỉ lệ; HMAX = 60 → người cao ≈216 px = 1/5 khung (tối đa, trừ cảnh cận).
export const HMAX = 85;   // người dùng 28/11: 1/5 → 1/4 → "thêm xíu nữa" (3.6 × 85 ≈ 306 px ≈ 2/7 khung)
export const depth = hz => y => Math.max(.05, (y - hz) / (1005 - hz));
// XE SEDAN 3D: mặt hông + mặt trước/sau thu về điểm tụ + nóc sáng, kính, bánh xe elip, đèn; dài 4.6 m ≈ 2.7 lần người cao 1.7 m
export function car3d(c, x, y, s, vpx, col = '#16171f') {   // (x, y) = điểm giữa đáy thân xe chạm đất phía gần máy; s = tỉ lệ chiều sâu tại y
  s *= HMAX / 60;   // giữ tỉ lệ xe : người (xe dài ≈2.7 lần người cao)
  const L = 590 * s, Hb = 95 * s, Hc = 85 * s, dz = 120 * s, k = (vpx - x) / 1920 * .9;   // dz: bề ngang xe co về phía điểm tụ
  const side = [[x - L / 2, y], [x + L / 2, y], [x + L / 2, y - Hb], [x - L / 2, y - Hb]];
  const back = (px, py) => [px + k * dz * .7, py - dz * .2];   // điểm phía xa (bên kia xe): máy ngang tầm mắt → chỉ thấy một dải nóc mỏng
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + k * dz * .5, y + 4 * s, L * .55, 26 * s, 0, 0, Math.PI * 2); c.fill();
  const poly = (pts, fill) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = fill; c.fill(); };
  const sh = v => C2.shadeHex(col, v);
  // mặt trên thân (nắp capô + cốp) và mặt đầu xe (phía điểm tụ)
  poly([side[3], side[2], back(...side[2]), back(...side[3])], sh(.18));
  const endX = k > 0 ? side[1][0] : side[0][0]; poly([[endX, y], [endX, y - Hb], back(endX, y - Hb), back(endX, y)], sh(-.25));
  // cabin (kính + mui) lùi vào giữa
  const c0 = x - L * .24, c1 = x + L * .2, cy0 = y - Hb, cab = [[c0 - 40 * s, cy0], [c1 + 50 * s, cy0], [c1, cy0 - Hc], [c0, cy0 - Hc]];
  poly([cab[3], cab[2], back(...cab[2]), back(...cab[3])], sh(.28)); poly(cab, sh(.05));
  poly([[c0 - 28 * s, cy0 - 6 * s], [x - 6 * s, cy0 - 6 * s], [x - 6 * s, cy0 - Hc + 10 * s], [c0 + 6 * s, cy0 - Hc + 10 * s]], '#3a4870');
  poly([[x + 6 * s, cy0 - 6 * s], [c1 + 36 * s, cy0 - 6 * s], [c1 - 4 * s, cy0 - Hc + 10 * s], [x + 6 * s, cy0 - Hc + 10 * s]], '#3a4870');
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(c0, cy0 - Hc + 14 * s, 50 * s, 6 * s);
  poly(side, col); const g = c.createLinearGradient(0, y - Hb, 0, y); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); poly(side, g);
  c.strokeStyle = sh(-.4); c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x - L * .05, y - Hb + 6 * s); c.lineTo(x - L * .05, y - 10 * s); c.stroke();   // khe cửa
  for (const wx of [x - L * .3, x + L * .3]) { c.fillStyle = '#0a0a0e'; c.beginPath(); c.ellipse(wx, y - 6 * s, 52 * s, 52 * s, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#7d828f'; c.beginPath(); c.ellipse(wx, y - 6 * s, 24 * s, 24 * s, 0, 0, Math.PI * 2); c.fill(); }
  const fx = k > 0 ? x + L / 2 : x - L / 2, fd = k > 0 ? 1 : -1;
  c.fillStyle = '#fff3d6'; c.fillRect(fx - fd * 4 * s, y - Hb + 14 * s, fd * 10 * s, 22 * s); c.fillStyle = '#ff3b3b'; c.fillRect(x - fd * L / 2 - fd * 4 * s, y - Hb + 16 * s, fd * 10 * s, 18 * s);
  c.restore();
}
// NHÀ PHỐ 3D: mỗi toà là khối hộp — mặt tiền + mặt hông thu về điểm tụ (vpx, hz), cửa sổ theo phối cảnh, mặt hông tối hơn
export function building3d(c, x0, x1, top, base, hz, vpx, col, seed) {
  const sh = v => C2.shadeHex(col, v), toVP = (px, py, t) => [px + (vpx - px) * t, py + (hz - py) * t], d = .07;
  const sideX = x0 > vpx ? x0 : x1, sideP = [[sideX, top], toVP(sideX, top, d), toVP(sideX, base, d), [sideX, base]];
  c.fillStyle = sh(-.3); c.beginPath(); sideP.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill();
  c.fillStyle = col; c.fillRect(x0, top, x1 - x0, base - top); c.fillStyle = sh(.12); c.fillRect(x0 - 4, top - 10, x1 - x0 + 8, 12);
  for (let r = 0; r < 20; r++) for (let k = 0; k < 4; k++) { const y = top + 26 + r * 48, x = x0 + 20 + k * (x1 - x0 - 40) / 4; if (y + 28 > base - 70) continue; const on = ((seed * 7 + r * 3 + k * 5) % 5) < 2;
    c.fillStyle = sh(-.2); c.fillRect(x - 2, y - 2, (x1 - x0 - 40) / 4 - 14, 30); c.fillStyle = on ? ['#ffd98a', '#ffc46b', '#cfe6ff'][(r + k + seed) % 3] : '#1b1a36'; c.fillRect(x, y, (x1 - x0 - 40) / 4 - 18, 26); }
  c.fillStyle = sh(-.15); c.fillRect(x0, base - 70, x1 - x0, 70); c.fillStyle = '#ffcf8a'; c.globalAlpha = .55; c.fillRect(x0 + 20, base - 58, (x1 - x0) * .4, 48); c.globalAlpha = 1;   // tầng trệt cửa hàng sáng
}
