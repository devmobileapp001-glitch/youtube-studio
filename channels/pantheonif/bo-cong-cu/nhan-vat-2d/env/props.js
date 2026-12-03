// props.js — Bộ đạo cụ & kết cấu 2.5D chi tiết chuẩn PantheonIF (cây dừa, cây đô thị, đèn giao thông, ô bãi biển, cao ốc 2.5D, cầu vòm, quầy thu ngân)
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import { castGroundShadow, windowGlass } from './scene2d.js';

function palmTree(c, x, y, h = 580, { lean = -0.24, fronds = 8, coconuts = true } = {}) {
  // Cây dừa đúng hình thái: thân cong thuôn nhỏ có đốt vỏ + 3 quả dừa + 8 tàu lá Bezier có lá chét rủ xuống
  c.save();
  const topX = x + h * lean, topY = y - h;
  const ctrlX = x + h * lean * 0.42, ctrlY = y - h * 0.52;
  const pt = t => ({
    x: (1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctrlX + t * t * topX,
    y: (1 - t) * (1 - t) * y + 2 * (1 - t) * t * ctrlY + t * t * topY,
  });

  castGroundShadow(c, x - h * 0.08, y + 6, h * 0.22, h * 0.04, 0, 0.18);

  // Thân dừa gồm 18 khúc đốt thuôn dần từ gốc lên ngọn
  const segs = 18;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs;
    const p0 = pt(t0), p1 = pt(t1);
    const w0 = mix(h * 0.042, h * 0.017, t0);
    const w1 = mix(h * 0.042, h * 0.017, t1);
    const dx = p1.x - p0.x, dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const col = i % 2 === 0 ? '#876242' : '#7a5739';
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(p0.x - nx * w0, p0.y - ny * w0);
    c.lineTo(p0.x + nx * w0, p0.y + ny * w0);
    c.lineTo(p1.x + nx * w1, p1.y + ny * w1);
    c.lineTo(p1.x - nx * w1, p1.y - ny * w1);
    c.closePath();
    c.fill();
    // Dải sáng nắng bên trái thân
    c.fillStyle = 'rgba(255,232,195,0.16)';
    c.beginPath();
    c.moveTo(p0.x - nx * w0, p0.y - ny * w0);
    c.lineTo(p0.x - nx * w0 * 0.2, p0.y - ny * w0 * 0.2);
    c.lineTo(p1.x - nx * w1 * 0.2, p1.y - ny * w1 * 0.2);
    c.lineTo(p1.x - nx * w1, p1.y - ny * w1);
    c.closePath();
    c.fill();
    // Ngấn đốt tối ở đáy từng khúc
    c.strokeStyle = 'rgba(42,26,14,0.28)';
    c.lineWidth = Math.max(1.2, h * 0.003);
    c.beginPath();
    c.moveTo(p0.x - nx * w0, p0.y - ny * w0);
    c.lineTo(p0.x + nx * w0, p0.y + ny * w0);
    c.stroke();
  }

  // Cụm 3 quả dừa nâu dưới tán
  if (coconuts) {
    for (const [ox, oy] of [[-12, 12], [11, 14], [0, 22]]) {
      c.fillStyle = '#5c3c22';
      ell(c, topX + ox * (h / 580), topY + oy * (h / 580), h * 0.022, h * 0.026); c.fill();
      c.fillStyle = 'rgba(255,220,175,0.20)';
      ell(c, topX + (ox - 3) * (h / 580), topY + (oy - 4) * (h / 580), h * 0.008, h * 0.010); c.fill();
    }
  }

  // 8 tàu lá dừa cong rủ tự nhiên kèm lá chét răng cưa
  const specs = [
    { dir: -1, reach: 0.44, rise: 0.10, drop: 0.14, col: '#2f6e37' },
    { dir: -1, reach: 0.48, rise: 0.24, drop: -0.02, col: '#3e8542' },
    { dir: -1, reach: 0.38, rise: 0.34, drop: -0.18, col: '#529c4c' },
    { dir: -1, reach: 0.30, rise: -0.04, drop: 0.26, col: '#285e30' },
    { dir: 1, reach: 0.44, rise: 0.12, drop: 0.14, col: '#2f6e37' },
    { dir: 1, reach: 0.48, rise: 0.26, drop: -0.02, col: '#458f46' },
    { dir: 1, reach: 0.38, rise: 0.36, drop: -0.18, col: '#5ba852' },
    { dir: 1, reach: 0.30, rise: -0.02, drop: 0.26, col: '#285e30' },
  ].slice(0, fronds);

  for (const f of specs) {
    const sx = topX, sy = topY;
    const cx1 = sx + f.dir * h * f.reach * 0.55;
    const cy1 = sy - h * f.rise;
    const ex = sx + f.dir * h * f.reach;
    const ey = sy + h * f.drop;

    // Vẽ từng lá chét (leaflets) dày & tự nhiên rủ xuống dọc theo sống lá Bezier
    const leaflets = 14;
    for (let i = 1; i <= leaflets; i++) {
      const t = i / (leaflets + 1);
      const bx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx1 + t * t * ex;
      const by = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy1 + t * t * ey;
      const tx = 2 * (1 - t) * (cx1 - sx) + 2 * t * (ex - cx1);
      const ty = 2 * (1 - t) * (cy1 - sy) + 2 * t * (ey - cy1);
      const ang = Math.atan2(ty, tx);
      const leafLen = h * (0.048 + 0.095 * Math.sin(t * Math.PI));
      const leafW = Math.max(4.5, h * 0.017);

      c.fillStyle = i % 2 === 0 ? f.col : shadeHex(f.col, 0.14);
      c.beginPath();
      c.moveTo(bx, by);
      const droopAng = ang + (f.dir > 0 ? 1.12 : -1.12);
      const lx = bx + Math.cos(droopAng) * leafLen;
      const ly = by + Math.sin(droopAng) * leafLen + leafLen * 0.32;
      c.quadraticCurveTo(bx + Math.cos(ang) * leafW, by + Math.sin(ang) * leafW + leafLen * 0.25, lx, ly);
      c.quadraticCurveTo(bx - Math.cos(ang) * leafW, by - Math.sin(ang) * leafW + leafLen * 0.18, bx, by);
      c.closePath();
      c.fill();
    }
    // Sống lá cong mảnh sáng hơn ở giữa
    c.strokeStyle = shadeHex(f.col, 0.28);
    c.lineWidth = Math.max(2.2, h * 0.006);
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(cx1, cy1, ex, ey); c.stroke();
  }
  c.restore();
}

function cityTree(c, x, y, h = 240, { leafCol = '#4f8a4b', trunkCol = '#6b4e38', planter = false } = {}) {
  // Cây đô thị / công viên có bồn cây, thân nhánh chữ Y & tán 6 cụm 3 sắc độ
  c.save();
  castGroundShadow(c, x, y + 4, h * 0.34, h * 0.06, 0, 0.20);
  if (planter) {
    c.fillStyle = '#9aa0ab';
    rr(c, x - h * 0.22, y - h * 0.09, h * 0.44, h * 0.09, 4); c.fill();
    c.fillStyle = '#7b818c';
    c.fillRect(x - h * 0.20, y - h * 0.03, h * 0.40, h * 0.03);
  }
  // Thân & 2 cành chữ Y
  const tw = h * 0.075;
  c.fillStyle = trunkCol;
  c.beginPath();
  c.moveTo(x - tw * 0.65, y - (planter ? h * 0.08 : 0));
  c.lineTo(x - tw * 0.42, y - h * 0.56);
  c.lineTo(x + tw * 0.42, y - h * 0.56);
  c.lineTo(x + tw * 0.65, y - (planter ? h * 0.08 : 0));
  c.closePath();
  c.fill();
  c.strokeStyle = trunkCol; c.lineWidth = tw * 0.55; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y - h * 0.44); c.lineTo(x - h * 0.14, y - h * 0.62);
  c.moveTo(x, y - h * 0.48); c.lineTo(x + h * 0.15, y - h * 0.64);
  c.stroke();

  // Tán lá 3 tầng sắc độ (đáy tối → thân chính → đỉnh sáng ấm)
  const cy = y - h * 0.68;
  c.fillStyle = shadeHex(leafCol, -0.24);
  ell(c, x - h * 0.18, cy + h * 0.07, h * 0.20, h * 0.15); c.fill();
  ell(c, x + h * 0.19, cy + h * 0.08, h * 0.19, h * 0.14); c.fill();
  ell(c, x, cy + h * 0.10, h * 0.24, h * 0.14); c.fill();

  c.fillStyle = leafCol;
  ell(c, x - h * 0.16, cy - h * 0.02, h * 0.21, h * 0.17); c.fill();
  ell(c, x + h * 0.17, cy - h * 0.01, h * 0.20, h * 0.16); c.fill();
  ell(c, x, cy - h * 0.10, h * 0.24, h * 0.20); c.fill();

  c.fillStyle = shadeHex(leafCol, 0.20);
  ell(c, x - h * 0.08, cy - h * 0.16, h * 0.14, h * 0.11); c.fill();
  ell(c, x + h * 0.09, cy - h * 0.11, h * 0.12, h * 0.09); c.fill();
  c.restore();
}

function trafficLight(c, x, y, h = 480, { state = 'green', dir = -1, arm = true } = {}) {
  // Đèn giao thông chuẩn logic: CHỈ SÁNG ĐÚNG 1 BÓNG (red | yellow | green), có mái che nắng visor
  c.save();
  castGroundShadow(c, x, y + 4, 34, 8, 0, 0.22);
  // Chân đế & cột kim loại
  c.fillStyle = '#3d4452';
  rr(c, x - 16, y - 22, 32, 22, 4); c.fill();
  c.fillStyle = '#2d323d';
  c.fillRect(x - 7, y - h, 14, h - 18);
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fillRect(x - 5, y - h, 3, h - 18);

  let bx = x, by = y - h + 18;
  if (arm) {
    const armLen = 110 * dir;
    c.fillStyle = '#2d323d';
    c.fillRect(dir < 0 ? x + armLen : x, y - h + 12, Math.abs(armLen), 12);
    bx = x + armLen * 0.72;
    by = y - h + 20;
  }

  // Hộp đèn + viền vàng đô thị nhẹ
  const bw = 66, bh = 166;
  c.fillStyle = '#1f242e';
  rr(c, bx - bw * 0.5, by, bw, bh, 12); c.fill();
  c.strokeStyle = '#3f4656'; c.lineWidth = 2.5;
  rr(c, bx - bw * 0.5 + 3, by + 3, bw - 6, bh - 6, 9); c.stroke();

  const lamps = [
    { key: 'red', cy: by + 34, on: '#ff4842', off: '#4a2122', glow: '255,72,66' },
    { key: 'yellow', cy: by + 83, on: '#ffd242', off: '#4a3e1f', glow: '255,210,66' },
    { key: 'green', cy: by + 132, on: '#3ee07a', off: '#1c422c', glow: '62,224,122' },
  ];
  for (const l of lamps) {
    const active = state === l.key;
    // Mái che nắng (visor) phía trên từng bóng
    c.fillStyle = '#14171f';
    c.beginPath(); c.arc(bx, l.cy, 20, Math.PI, 0); c.fill();
    // Bóng đèn
    c.fillStyle = active ? l.on : l.off;
    ell(c, bx, l.cy, 16, 16); c.fill();
    if (active) {
      c.fillStyle = 'rgba(255,255,255,0.55)';
      ell(c, bx - 4, l.cy - 4, 5, 4); c.fill();
      const gl = c.createRadialGradient(bx, l.cy, 6, bx, l.cy, 58);
      gl.addColorStop(0, `rgba(${l.glow},0.48)`);
      gl.addColorStop(1, `rgba(${l.glow},0)`);
      c.fillStyle = gl; ell(c, bx, l.cy, 58, 58); c.fill();
    }
  }
  c.restore();
}

function beachUmbrella(c, x, y, r = 195, { col1 = '#d94c48', col2 = '#faf7f0', tilt = 0.08, chair = true } = {}) {
  // Ô bãi biển 6 múi cong 3D + mặt dưới tối có nan + ghế tắm nắng 2.5D bên cạnh
  c.save();
  castGroundShadow(c, x + 28, y + 8, r * 1.05, r * 0.16, 0, 0.19);

  if (chair) {
    // Ghế tắm nắng 2.5D dưới tán ô
    const cx = x + r * 0.42, cy = y - 10;
    c.strokeStyle = '#d4c9b8'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - 75, cy + 12); c.lineTo(cx - 65, cy - 16);
    c.moveTo(cx + 68, cy + 12); c.lineTo(cx + 58, cy - 16);
    c.stroke();
    c.fillStyle = '#f2ede4';
    rr(c, cx - 84, cy - 26, 168, 18, 6); c.fill();
    // Tựa lưng nghiêng có sọc xanh biển
    c.save(); c.translate(cx - 70, cy - 22); c.rotate(-0.48);
    c.fillStyle = '#3b82b5'; rr(c, -8, -82, 22, 84, 6); c.fill();
    c.fillStyle = '#faf8f2'; c.fillRect(-4, -70, 14, 14); c.fillRect(-4, -42, 14, 14);
    c.restore();
    // Đệm ghế xanh
    c.fillStyle = '#3b82b5'; rr(c, cx - 76, cy - 32, 152, 12, 5); c.fill();
  }

  // Cột ô nghiêng
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  const poleH = r * 1.48;
  c.fillStyle = '#8c694a';
  c.fillRect(-6, -poleH, 12, poleH);
  c.fillStyle = 'rgba(255,255,255,0.20)';
  c.fillRect(-4, -poleH, 3, poleH);

  // Mặt dưới ô đổ bóng tối + 5 nan thép
  const domeY = -poleH + r * 0.22;
  c.fillStyle = '#5e2324';
  ell(c, 0, domeY + 6, r * 0.96, r * 0.16); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 2;
  for (const rx of [-0.75, -0.35, 0, 0.35, 0.75]) {
    c.beginPath(); c.moveTo(0, domeY - 8); c.lineTo(rx * r, domeY + 8); c.stroke();
  }

  // 6 múi cong 3D (trên chóp tỏa xuống mép lượn sóng)
  const apexY = domeY - r * 0.56;
  const xs = [-1.0, -0.66, -0.30, 0.0, 0.30, 0.66, 1.0];
  for (let i = 0; i < 6; i++) {
    const x0 = xs[i] * r, x1 = xs[i + 1] * r;
    const xm = (x0 + x1) * 0.5;
    const base = i % 2 === 0 ? col1 : col2;
    const shade = i < 2 ? 0.08 : (i > 3 ? -0.14 : 0);
    c.fillStyle = shadeHex(base, shade);
    c.beginPath();
    c.moveTo(0, apexY);
    c.quadraticCurveTo(x0 * 0.68, apexY + r * 0.14, x0, domeY);
    c.quadraticCurveTo(xm, domeY + r * 0.09, x1, domeY);
    c.quadraticCurveTo(x1 * 0.68, apexY + r * 0.14, 0, apexY);
    c.closePath();
    c.fill();
  }
  // Núm chóp gỗ trên đỉnh ô
  c.fillStyle = '#c49d4b';
  ell(c, 0, apexY - 4, 8, 6); c.fill();
  c.restore();
  c.restore();
}

function building25D(c, x, y, w, h, {
  col = '#7a8a9e', sideW = 34, sideDir = 1, night = false,
  awningCol = null, sign = '', roofProps = true,
} = {}) {
  // Tòa nhà 2.5D có mặt chính + mặt bên 3D + mái/thiết bị tầng thượng + cửa sổ có phản chiếu + tầng trệt cửa kính
  c.save();
  // Mặt bên 3D tối hơn 22%
  const sx = sideDir > 0 ? x + w : x - sideW;
  c.fillStyle = shadeHex(col, -0.24);
  c.beginPath();
  if (sideDir > 0) {
    c.moveTo(x + w, y); c.lineTo(x + w + sideW, y + 14);
    c.lineTo(x + w + sideW, y + h); c.lineTo(x + w, y + h);
  } else {
    c.moveTo(x, y); c.lineTo(x - sideW, y + 14);
    c.lineTo(x - sideW, y + h); c.lineTo(x, y + h);
  }
  c.closePath(); c.fill();

  // Mặt tiền chính có gradient nhẹ theo chiều cao
  const fg = c.createLinearGradient(0, y, 0, y + h);
  fg.addColorStop(0, shadeHex(col, 0.10));
  fg.addColorStop(1, shadeHex(col, -0.10));
  c.fillStyle = fg; c.fillRect(x, y, w, h);

  // Gờ mái (cornice) & thiết bị tầng thượng
  c.fillStyle = shadeHex(col, 0.18);
  c.fillRect(x - 4, y - 8, w + 8, 12);
  if (roofProps) {
    c.fillStyle = shadeHex(col, -0.18);
    c.fillRect(x + w * 0.18, y - 30, w * 0.26, 22);
    c.fillStyle = shadeHex(col, -0.32);
    c.fillRect(x + w * 0.72, y - 54, 5, 46);
    if (night) {
      c.fillStyle = '#ff4d4d'; ell(c, x + w * 0.72 + 2.5, y - 56, 4, 4); c.fill();
    }
  }

  // Lưới cửa sổ (trừ tầng trệt 84px dưới cùng)
  const cols = Math.max(2, Math.floor((w - 36) / 48));
  const gapX = (w - 32) / cols;
  for (let wy = y + 26; wy < y + h - 98; wy += 46) {
    for (let i = 0; i < cols; i++) {
      const wx = x + 16 + i * gapX + (gapX - 28) * 0.5;
      const lit = night ? (((Math.round(wx) * 7 + Math.round(wy) * 3) % 5) !== 0) : true;
      c.fillStyle = night ? (lit ? '#f5d47a' : '#14182a') : '#9dc4e0';
      rr(c, wx, wy, 28, 30, 3); c.fill();
      if (!night) {
        c.fillStyle = 'rgba(255,255,255,0.28)';
        c.beginPath(); c.moveTo(wx + 4, wy); c.lineTo(wx + 12, wy); c.lineTo(wx + 4, wy + 30); c.closePath(); c.fill();
      }
      c.fillStyle = shadeHex(col, -0.28);
      c.fillRect(wx - 2, wy + 29, 32, 4);
    }
  }

  // Tầng trệt: cửa kính cửa hàng + mái hiên sọc + biển hiệu
  const gy = y + h - 82;
  c.fillStyle = shadeHex(col, -0.18);
  c.fillRect(x, gy, w, 82);
  windowGlass(c, x + 14, gy + 16, w - 28, 62, { tint: night ? 'rgba(255,220,130,0.42)' : 'rgba(130,175,205,0.45)', r: 4 });
  if (awningCol) {
    const aw = w - 16, stripes = Math.max(4, Math.floor(aw / 26));
    const sw = aw / stripes;
    for (let i = 0; i < stripes; i++) {
      c.fillStyle = i % 2 === 0 ? awningCol : '#f5f2eb';
      c.fillRect(x + 8 + i * sw, gy + 4, sw, 20);
      c.beginPath(); c.arc(x + 8 + (i + 0.5) * sw, gy + 24, sw * 0.5, 0, Math.PI); c.fill();
    }
  }
  if (sign) {
    c.fillStyle = '#1f2533'; rr(c, x + w * 0.16, gy - 20, w * 0.68, 24, 4); c.fill();
    c.fillStyle = '#f8f5ec'; c.font = '800 13px sans-serif'; c.textAlign = 'center';
    c.fillText(sign, x + w * 0.5, gy - 4);
  }
  c.restore();
}

function archBridge(c, x, y, w, { spans = 3, col = '#c8cdd6', waterY = 535, sunset = false } = {}) {
  // Cầu vòm treo (through-arch bridge) chuẩn kết cấu kỹ thuật:
  // Trụ bê tông cắm xuống nước + phản chiếu nước + vòm thép trên cầu + cáp treo thẳng đứng + dầm & lan can
  c.save();
  const spanW = w / spans;
  const deckY = y;
  const archR = spanW * 0.42;

  // 1. Trụ cầu bê tông cắm sâu xuống mặt sông + phản chiếu dưới nước
  for (let i = 0; i <= spans; i++) {
    const px = x + i * spanW;
    c.fillStyle = sunset ? '#7c768a' : '#8f98a6';
    c.fillRect(px - 22, deckY + 28, 44, waterY - deckY + 38);
    c.fillStyle = sunset ? '#5c576b' : '#737c8a';
    c.fillRect(px + 6, deckY + 28, 16, waterY - deckY + 38);
    // Phản chiếu mờ của trụ cầu trên mặt nước
    c.fillStyle = 'rgba(20,30,45,0.20)';
    c.fillRect(px - 20, waterY + 66, 40, 85);
  }

  // 2. Các vòm thép & hệ cáp treo thẳng đứng nối từ vòm xuống dầm cầu
  for (let i = 0; i < spans; i++) {
    const cx = x + (i + 0.5) * spanW;
    const xL = cx - spanW * 0.46, xR = cx + spanW * 0.46;
    const peakY = deckY - archR * 0.58;

    // Hệ thanh treo đứng (hanger cables)
    c.strokeStyle = sunset ? '#998fa6' : '#a8b1bf';
    c.lineWidth = 3;
    for (let k = 1; k < 10; k++) {
      const t = k / 10;
      const hx = mix(xL, xR, t);
      // Phương trình parabol của vòm: y(t) = deckY - 4*t*(1-t)*(deckY - peakY)
      const hy = deckY - 4 * t * (1 - t) * (deckY - peakY);
      c.beginPath(); c.moveTo(hx, hy + 4); c.lineTo(hx, deckY + 4); c.stroke();
    }

    // Vòm thép chính 2 lớp (bóng ngoài + mặt sáng trong)
    c.strokeStyle = sunset ? '#7d778c' : '#8590a0';
    c.lineWidth = 18; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xL, deckY + 4); c.quadraticCurveTo(cx, peakY - (deckY - peakY), xR, deckY + 4); c.stroke();
    c.strokeStyle = sunset ? '#b8a9b8' : col;
    c.lineWidth = 10;
    c.beginPath(); c.moveTo(xL, deckY + 4); c.quadraticCurveTo(cx, peakY - (deckY - peakY), xR, deckY + 4); c.stroke();
  }

  // 3. Dầm mặt cầu 2 lớp + lan can thép
  c.fillStyle = sunset ? '#9a92a6' : '#b8bfc9';
  c.fillRect(x, deckY, w, 34);
  c.fillStyle = sunset ? '#6c667a' : '#828b99';
  c.fillRect(x, deckY + 24, w, 12);
  // Lan can chạy dọc mặt cầu
  c.strokeStyle = sunset ? '#cfc6d4' : '#dfe4ec';
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, deckY - 12); c.lineTo(x + w, deckY - 12); c.stroke();
  for (let rx = x; rx <= x + w; rx += 48) {
    c.beginPath(); c.moveTo(rx, deckY - 12); c.lineTo(rx, deckY); c.stroke();
  }
  c.restore();
}

function checkoutCounter(c, x, y, w = 1360, h = 210, { lane = 'LANE 4' } = {}) {
  // Quầy thu ngân 2.5D chi tiết: băng chuyền có gân + hàng hóa + máy quét laser + POS + kệ kẹo + xe đẩy
  c.save();
  const floorY = y + h;
  castGroundShadow(c, x + w * 0.5, floorY + 8, w * 0.52, 22, 0, 0.24);

  // Thân quầy chính + mặt trên phối cảnh
  const bg = c.createLinearGradient(x, y, x, floorY);
  bg.addColorStop(0, '#44556b'); bg.addColorStop(1, '#2b3747');
  c.fillStyle = bg; rr(c, x, y + 28, w, h - 28, 8); c.fill();
  // Dải nhấn xanh/vàng & chân quầy
  c.fillStyle = '#e8b93c'; c.fillRect(x, y + 48, w, 10);
  c.fillStyle = '#1b222e'; c.fillRect(x + 14, floorY - 22, w - 28, 22);

  // Mặt trên quầy phối cảnh hình thang
  c.fillStyle = '#cfd5de';
  c.beginPath();
  c.moveTo(x, y + 28); c.lineTo(x + 36, y); c.lineTo(x + w - 36, y); c.lineTo(x + w, y + 28);
  c.closePath(); c.fill();

  // Băng chuyền đen có rãnh cao su ngang
  const beltX = x + 36, beltW = w * 0.54;
  c.fillStyle = '#202530';
  c.beginPath();
  c.moveTo(beltX, y + 24); c.lineTo(beltX + 24, y + 5); c.lineTo(beltX + beltW - 14, y + 5); c.lineTo(beltX + beltW, y + 24);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2;
  for (let bx = beltX + 34; bx < beltX + beltW - 20; bx += 42) {
    c.beginPath(); c.moveTo(bx, y + 6); c.lineTo(bx - 8, y + 23); c.stroke();
  }
  // Thanh phân cách khách hàng màu đỏ
  c.fillStyle = '#d94841'; rr(c, beltX + 430, y + 10, 68, 12, 4); c.fill();

  // Hàng hóa đa dạng trên băng chuyền (hộp ngũ cốc, hộp sữa, chai nước, hộp bánh, giỏ đồ)
  // 1. Hộp ngũ cốc vàng cam có nhãn
  c.fillStyle = '#e39a3b'; rr(c, beltX + 90, y - 92, 92, 106, 5); c.fill();
  c.fillStyle = '#b87624'; c.fillRect(beltX + 182, y - 88, 18, 102);
  c.fillStyle = '#fff5d6'; rr(c, beltX + 102, y - 76, 68, 36, 4); c.fill();
  c.fillStyle = '#d94c3d'; ell(c, beltX + 136, y - 22, 22, 14); c.fill();
  // 2. Hộp sữa tươi xanh trắng có nắp
  c.fillStyle = '#f2f5fa'; rr(c, beltX + 225, y - 76, 56, 90, 4); c.fill();
  c.fillStyle = '#3b82b5'; c.fillRect(beltX + 225, y - 48, 56, 30);
  c.fillStyle = '#3b82b5'; c.beginPath(); c.moveTo(beltX + 225, y - 76); c.lineTo(beltX + 253, y - 96); c.lineTo(beltX + 281, y - 76); c.closePath(); c.fill();
  // 3. Chai nước xanh lá
  c.fillStyle = '#58a862'; rr(c, beltX + 305, y - 62, 34, 76, 10); c.fill();
  c.fillStyle = '#2d6e3a'; rr(c, beltX + 314, y - 74, 16, 14, 3); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(beltX + 306, y - 34, 32, 18);
  // 4. Hộp bánh đỏ
  c.fillStyle = '#cf4642'; rr(c, beltX + 360, y - 42, 62, 56, 5); c.fill();
  c.fillStyle = '#f5d25c'; rr(c, beltX + 370, y - 32, 42, 16, 3); c.fill();

  // Máy quét mã vạch âm bàn + tia laser đỏ
  const scanX = beltX + beltW + 26;
  c.fillStyle = '#181c24'; rr(c, scanX, y + 6, 86, 18, 4); c.fill();
  c.strokeStyle = 'rgba(255,56,56,0.75)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(scanX + 16, y + 14); c.lineTo(scanX + 70, y + 14); c.stroke();

  // Màn hình POS 2.5D + ngăn kéo tiền
  const posX = scanX + 108;
  c.fillStyle = '#252b38'; c.fillRect(posX + 74, y - 36, 26, 48);
  c.fillStyle = '#1b1f29'; rr(c, posX, y - 165, 178, 132, 10); c.fill();
  c.fillStyle = '#8ec5e8'; rr(c, posX + 12, y - 153, 154, 98, 5); c.fill();
  // Nội dung hóa đơn trên màn hình POS
  c.fillStyle = '#1d354d'; c.fillRect(posX + 22, y - 142, 74, 12);
  c.fillStyle = '#2f5e85'; c.fillRect(posX + 22, y - 122, 120, 8); c.fillRect(posX + 22, y - 106, 98, 8);
  c.fillStyle = '#2fa85b'; rr(c, posX + 104, y - 82, 52, 20, 4); c.fill();
  // Ngăn kéo tiền mặt dưới POS
  c.fillStyle = '#242a36'; rr(c, posX + 12, y + 36, 154, 46, 5); c.fill();
  c.fillStyle = '#8a94a6'; rr(c, posX + 74, y + 54, 30, 8, 3); c.fill();

  // Kệ kẹo 3 tầng ở mặt trước quầy (impulse rack)
  const rackX = x + 68, rackW = 420;
  c.fillStyle = '#253040'; rr(c, rackX, y + 72, rackW, 104, 6); c.fill();
  const candyCols = ['#e6554d', '#f2c341', '#4aa3df', '#5ab868', '#b563c9', '#eb8338'];
  for (let r = 0; r < 3; r++) {
    const ry = y + 98 + r * 32;
    c.fillStyle = '#8d96a6'; c.fillRect(rackX + 8, ry, rackW - 16, 4);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = candyCols[(r * 3 + i) % candyCols.length];
      rr(c, rackX + 16 + i * 43, ry - 20, 34, 20, 3); c.fill();
    }
  }

  // Biển đèn số quầy phía trên
  const signX = posX + 90;
  c.fillStyle = '#5c6473'; c.fillRect(signX - 5, y - 390, 10, 155);
  c.fillStyle = '#f2c844'; rr(c, signX - 92, y - 285, 184, 86, 12); c.fill();
  c.fillStyle = '#222630'; c.font = '900 34px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText(lane, signX, y - 230);
  c.restore();
}

export { palmTree, cityTree, trafficLight, beachUmbrella, building25D, archBridge, checkoutCounter };
