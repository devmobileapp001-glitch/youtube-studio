import { ell, rr, mix, shadeHex, clamp01, mkC, doubleRim } from '../core/canvas.js';
import { drawVehicle } from './vehicles.js';
import { person } from '../core/person.js';
import { sitPose } from '../parts/legs.js';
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
function crispRim(ctx, layer, { ox = -4.8, oy = -2.2, col = '#ffecd0', alpha = .94, backOx = 2.6, backOy = 1.1, backCol = 'rgba(180,210,255,.32)' } = {}) {
  // Viền sáng border quanh nhân vật dày rõ nét (~4.8px hướng đèn + 2.6px cạnh ngược sáng, phủ kín góc nhọn)
  const tint = (dx, dy, fill, a = 1) => {
    const tmp = document.createElement('canvas');
    tmp.width = layer.width; tmp.height = layer.height;
    const tc = tmp.getContext('2d');
    tc.drawImage(layer, 0, 0);
    tc.globalCompositeOperation = 'source-in';
    tc.fillStyle = fill;
    tc.fillRect(0, 0, tmp.width, tmp.height);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(tmp, dx, dy);
    ctx.restore();
  };
  if (backCol) tint(backOx, backOy, backCol, 1);
  tint(ox * .5, oy * .5, col, alpha);
  tint(ox, oy, col, alpha);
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

function car3D(c, x, y, w, h, opts = {}) {
  // Ủy quyền sang bộ vehicles.js (hỗ trợ đa loại sedan/suv/taxi/bus/truck/bike và đa góc side/front/rear)
  drawVehicle(c, x, y, w, h, opts);
}
function device3D(c, x, y, w, h, { kind = 'phone', bodyCol = '#1e222b', screenCol = '#dce8f5', depth = 8, ledCol = '#48d678', drawScreen = null } = {}) {
  c.save();
  // Cạnh dày 3D phía phải & dưới
  c.fillStyle = shadeHex(bodyCol, -.35);
  rr(c, x + depth, y + depth * .6, w, h, Math.min(w, h) * .08); c.fill();
  // Thân máy chính
  c.fillStyle = bodyCol;
  rr(c, x, y, w, h, Math.min(w, h) * .08); c.fill();
  const pad = Math.min(w, h) * .075;
  const sx = x + pad, sy = y + pad, sw = w - pad * 2, sh = h - pad * (kind === 'monitor' ? 3.2 : 2);
  // Màn hình + phản chiếu kính
  const sg = c.createLinearGradient(sx, sy, sx, sy + sh);
  sg.addColorStop(0, shadeHex(screenCol, .08)); sg.addColorStop(1, shadeHex(screenCol, -.12));
  c.fillStyle = sg;
  rr(c, sx, sy, sw, sh, 6); c.fill();
  c.save();
  rr(c, sx, sy, sw, sh, 6); c.clip();
  if (drawScreen) drawScreen(c, sx, sy, sw, sh);
  c.fillStyle = 'rgba(255,255,255,.16)';
  c.beginPath(); c.moveTo(sx + sw * .15, sy); c.lineTo(sx + sw * .32, sy); c.lineTo(sx + sw * .08, sy + sh); c.lineTo(sx - sw * .08, sy + sh); c.closePath(); c.fill();
  c.restore();
  // Chân đế màn hình hoặc nút/camera/đèn LED
  if (kind === 'monitor') {
    c.fillStyle = shadeHex(bodyCol, -.15);
    c.fillRect(x + w * .42, y + h, w * .16, h * .16);
    rr(c, x + w * .28, y + h * 1.14, w * .44, h * .07, 4); c.fill();
  } else {
    c.fillStyle = '#0e1015'; ell(c, x + w * .5, y + pad * .52, 3.5, 3.5); c.fill();
  }
  if (ledCol) { c.fillStyle = ledCol; ell(c, x + w - pad * 1.3, y + h - pad * .7, 3.5, 3.5); c.fill(); }
  c.restore();
}
function machine3D(c, x, y, w, h, { col = '#5a6678', accent = '#d96b38', depth = 26, dy = -14, label = '', ledCol = '#58e07c' } = {}) {
  c.save();
  castGroundShadow(c, x + w * .54, y + h + 4, w * .62, 14, 0, .24);
  box3D(c, x, y, w, h, { col, depth, dy, tapeCol: null });
  // Bảng điều khiển phía trên
  c.fillStyle = '#232834';
  rr(c, x + w * .1, y + h * .1, w * .8, h * .28, 6); c.fill();
  // Màn hình nhỏ + các nút bấm + đèn LED
  c.fillStyle = '#8ec5e8'; rr(c, x + w * .16, y + h * .14, w * .44, h * .18, 4); c.fill();
  c.fillStyle = accent; rr(c, x + w * .66, y + h * .15, w * .16, h * .08, 3); c.fill();
  c.fillStyle = ledCol; ell(c, x + w * .74, y + h * .29, 4.5, 4.5); c.fill();
  // Khe tản nhiệt sọc ngang phía dưới
  c.fillStyle = 'rgba(0,0,0,.28)';
  for (let i = 0; i < 4; i++) {
    rr(c, x + w * .14, y + h * (.52 + i * .09), w * .72, h * .042, 2); c.fill();
  }
  if (label) {
    c.fillStyle = '#eceff5'; c.font = `700 ${Math.round(w * .11)}px sans-serif`;
    c.textAlign = 'center'; c.fillText(label, x + w * .5, y + h * .92);
  }
  c.restore();
}
function spotlightBeams(c, beams, { col = '255,245,255', alpha = .14 } = {}) {
  // Chùm tia đèn sân khấu hình nón từ trên trần quét xuống sàn (u5.mp4)
  c.save();
  for (const { tx, ty = 0, tw = 40, bx, by, bw = 260 } of beams) {
    const g = c.createLinearGradient(tx, ty, bx, by);
    g.addColorStop(0, `rgba(${col},${alpha * 1.3})`);
    g.addColorStop(.8, `rgba(${col},${alpha * .7})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(tx - tw * .5, ty); c.lineTo(tx + tw * .5, ty);
    c.lineTo(bx + bw * .5, by); c.lineTo(bx - bw * .5, by);
    c.closePath(); c.fill();
  }
  c.restore();
}
function bleachers(c, x, y, w, h, { rows = 5, baseCol = '#3b3248', trimCol = '#524663' } = {}) {
  // Khán đài bậc thang nhiều tầng phía sau sân khấu hội trường (u5.mp4)
  c.save();
  const rh = h / rows;
  for (let i = 0; i < rows; i++) {
    const ry = y + i * rh;
    c.fillStyle = shadeHex(baseCol, -i * .04);
    c.fillRect(x, ry, w, rh);
    c.fillStyle = trimCol;
    c.fillRect(x, ry, w, Math.max(2, rh * .14));
  }
  c.restore();
}
function shelfPerspective(c, x, y, w, h, { side = 1, vpX = 960, vpY = 480, rows = 4, shelfCol = '#d8cfc4', itemCols = ['#e05a47', '#f0b840', '#4a90d9', '#5fa35a'] } = {}) {
  // Kệ siêu thị/tủ phối cảnh 1 điểm tụ với các hàng sản phẩm thu nhỏ dần (u5.mp4)
  c.save();
  const xFar = mix(x, vpX, .55), yTopFar = mix(y, vpY, .55), yBotFar = mix(y + h, vpY, .55);
  c.fillStyle = shadeHex(shelfCol, -.22);
  c.beginPath(); c.moveTo(x, y); c.lineTo(xFar, yTopFar); c.lineTo(xFar, yBotFar); c.lineTo(x, y + h); c.closePath(); c.fill();
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows, t1 = (r + .72) / rows;
    const yn = mix(y, y + h, t0), yf = mix(yTopFar, yBotFar, t0);
    const ynb = mix(y, y + h, t1), yfb = mix(yTopFar, yBotFar, t1);
    c.strokeStyle = shelfCol; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, ynb); c.lineTo(xFar, yfb); c.stroke();
    const steps = 10;
    for (let s = 0; s < steps; s++) {
      const u0 = (s + .1) / steps, u1 = (s + .82) / steps;
      const px0 = mix(x, xFar, u0), px1 = mix(x, xFar, u1);
      const py0 = mix(yn, yf, u0) + (ynb - yn) * .18, pyB = mix(ynb, yfb, u0);
      c.fillStyle = itemCols[(r * 3 + s) % itemCols.length];
      c.fillRect(Math.min(px0, px1), py0, Math.abs(px1 - px0), Math.max(4, pyB - py0));
    }
  }
  c.restore();
}
function attemptBadge(c, x, y, num, { label = 'ATTEMPT', bg = '#222630', fg = '#f8fafc', accent = '#a3e635' } = {}) {
  // Badge đếm số Attempt ở góc màn hình (chuẩn u5.mp4 / ironic-drama)
  c.save();
  c.font = '900 22px Fredoka, sans-serif';
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.lineWidth = 5; c.strokeStyle = bg; c.strokeText(label, x, y);
  c.fillStyle = fg; c.fillText(label, x, y);
  c.font = '900 54px Fredoka, sans-serif';
  c.lineWidth = 7; c.strokeStyle = bg; c.strokeText(String(num), x + 4, y + 24);
  c.fillStyle = accent; c.fillText(String(num), x + 4, y + 24);
  c.restore();
}

function wallBanded(c, x, y, w, h, {
  topCol = '#d8d2cb',
  botCol = '#9b836b',
  split = .64,
  railCol = '#ede6dc',
  baseCol = '#7a6350',
  baseH = .055,
  stripes = 0,
} = {}) {
  // Tường 2–3 dải ngang (chuẩn mẫu 1, u5): tường trên gradient + wainscoting dưới + chair rail + baseboard
  c.save();
  const splitY = y + h * split;
  const gTop = c.createLinearGradient(0, y, 0, splitY);
  gTop.addColorStop(0, shadeHex(topCol, -.06));
  gTop.addColorStop(1, topCol);
  c.fillStyle = gTop;
  c.fillRect(x, y, w, h * split);
  if (stripes > 0) {
    c.fillStyle = 'rgba(255,255,255,.045)';
    const sw = w / stripes;
    for (let i = 0; i < stripes; i += 2) c.fillRect(x + i * sw, y, sw, h * split);
  }
  c.fillStyle = botCol;
  c.fillRect(x, splitY, w, h * (1 - split));
  // Nẹp ngang chair rail + bóng đổ mảnh bên dưới
  const railH = Math.max(6, h * .022);
  c.fillStyle = 'rgba(0,0,0,.12)';
  c.fillRect(x, splitY + railH * .5, w, railH * .7);
  c.fillStyle = railCol;
  c.fillRect(x, splitY - railH * .5, w, railH);
  // Chân tường baseboard + gờ sáng trên
  const bh = Math.max(12, h * baseH);
  c.fillStyle = baseCol;
  c.fillRect(x, y + h - bh, w, bh);
  c.fillStyle = shadeHex(baseCol, .16);
  c.fillRect(x, y + h - bh, w, Math.max(3, bh * .16));
  c.restore();
}

function doorwayLight(c, x, y, w, h, {
  hallCol = '#f7e6bf',
  doorCol = '#7a5a43',
  openRatio = .52,
  beamSpread = .85,
  beamLen = 190,
  dustCount = 12,
  seed = 1,
} = {}) {
  // Cửa mở hé lộ hành lang sáng + cạnh dày cánh cửa + vệt sáng hắt chéo trên sàn + hạt bụi (chuẩn mẫu 1)
  c.save();
  const frameW = Math.max(6, w * .045);
  c.fillStyle = shadeHex(doorCol, -.28);
  c.fillRect(x - frameW, y - frameW, w + frameW * 2, h + frameW);
  c.fillStyle = hallCol;
  c.fillRect(x, y, w, h);
  // Vệt sáng hình thang hắt xuống sàn
  const bg = c.createLinearGradient(x, y + h, x + w * beamSpread, y + h + beamLen);
  bg.addColorStop(0, 'rgba(255,244,210,.34)');
  bg.addColorStop(1, 'rgba(255,244,210,0)');
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(x + w * (1 - openRatio) * .25, y + h);
  c.lineTo(x + w, y + h);
  c.lineTo(x + w * (1 + beamSpread), y + h + beamLen);
  c.lineTo(x - w * beamSpread * .25, y + h + beamLen);
  c.closePath();
  c.fill();
  // Cánh cửa mở nghiêng có cạnh dày sáng
  const dw = w * openRatio;
  c.fillStyle = doorCol;
  c.beginPath();
  c.moveTo(x, y); c.lineTo(x + dw, y + h * .03);
  c.lineTo(x + dw, y + h * .97); c.lineTo(x, y + h);
  c.closePath(); c.fill();
  c.fillStyle = shadeHex(doorCol, .22);
  c.fillRect(x + dw - 4, y + h * .03, 5, h * .94);
  // Hạt bụi lơ lửng trong luồng sáng
  c.fillStyle = 'rgba(255,250,230,.45)';
  for (let i = 0; i < dustCount; i++) {
    const px = x + ((i * 37 + seed * 13) % 97) / 97 * w;
    const py = y + h * .18 + ((i * 53 + seed * 7) % 83) / 83 * h * .75;
    ell(c, px, py, 1.5 + (i % 3) * .8, 1.5 + (i % 3) * .8);
    c.fill();
  }
  c.restore();
}

function floorReflection(c, floorY, H, drawReflectedFn, { alpha = .12, scaleY = .55 } = {}) {
  // Phản chiếu dọc mềm trên sàn bóng hành lang/sân bay/phòng khách (chuẩn mẫu 1, u4, u5)
  c.save();
  c.beginPath();
  c.rect(0, floorY, 4000, Math.max(0, H - floorY));
  c.clip();
  c.translate(0, floorY * (1 + scaleY));
  c.scale(1, -scaleY);
  c.globalAlpha = alpha;
  drawReflectedFn(c);
  c.restore();
}

function rugPerspective(c, cx, y, topW, botW, h, {
  col = '#d8cbb8',
  borderCol = '#355c4a',
  diamondCol = '#b57b4c',
  fringe = true,
} = {}) {
  // Thảm hình thang theo phối cảnh 1 điểm tụ + họa tiết thoi + tua rua 2 bên (chuẩn mẫu 1, u5)
  c.save();
  const quad = (inset, fill) => {
    const tw = topW * (1 - inset), bw = botW * (1 - inset);
    const iy = y + h * inset * .45, ih = h * (1 - inset * .9);
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(cx - tw * .5, iy); c.lineTo(cx + tw * .5, iy);
    c.lineTo(cx + bw * .5, iy + ih); c.lineTo(cx - bw * .5, iy + ih);
    c.closePath(); c.fill();
  };
  quad(0, borderCol);
  quad(.07, col);
  // Họa tiết thoi thu nhỏ theo chiều sâu
  c.fillStyle = diamondCol;
  const rows = 4, cols = 6;
  for (let r = 0; r < rows; r++) {
    const v = (r + .5) / rows;
    const ry = y + h * (.14 + v * .72);
    const rw = mix(topW, botW, v) * .72;
    const sz = mix(8, 16, v);
    for (let k = 0; k < cols; k++) {
      const u = (k + .5) / cols - .5;
      const rx = cx + u * rw;
      c.beginPath();
      c.moveTo(rx, ry - sz * .55); c.lineTo(rx + sz, ry);
      c.lineTo(rx, ry + sz * .55); c.lineTo(rx - sz, ry);
      c.closePath(); c.fill();
    }
  }
  if (fringe) {
    c.strokeStyle = 'rgba(245,240,230,.75)';
    c.lineWidth = 2;
    for (let i = 1; i <= 8; i++) {
      const t = i / 9;
      const fy = y + h * t;
      const hw = mix(topW, botW, t) * .5;
      c.beginPath();
      c.moveTo(cx - hw, fy); c.lineTo(cx - hw - 10, fy);
      c.moveTo(cx + hw, fy); c.lineTo(cx + hw + 10, fy);
      c.stroke();
    }
  }
  c.restore();
}

function plantPot(c, x, y, scale = 1, { potCol = '#d9d3cb', bandCol = '#5fa382', leafCol = '#66a856' } = {}) {
  // Chậu cây nội thất chuẩn: chậu hình thang có đai + lá oval nhiều sắc độ + cuống cong (chuẩn mẫu 1, u5)
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  castGroundShadow(c, 0, 2, 34, 8, 0, .2);
  // Cuống & lá (vẽ lá sau tối hơn trước)
  const leaves = [
    [-26, -120, 14, 22, -.4, -.16], [24, -126, 14, 22, .35, -.14],
    [-16, -158, 15, 24, -.2, 0], [16, -162, 15, 24, .22, .05],
    [0, -182, 16, 25, 0, .12], [-34, -88, 13, 20, -.6, .08], [32, -92, 13, 20, .55, .10],
  ];
  c.strokeStyle = shadeHex(leafCol, -.25); c.lineWidth = 3;
  for (const [lx, ly] of leaves) {
    c.beginPath(); c.moveTo(0, -52); c.quadraticCurveTo(lx * .4, ly * .55, lx, ly); c.stroke();
  }
  for (const [lx, ly, rx, ry, rot, shade] of leaves) {
    c.save(); c.translate(lx, ly); c.rotate(rot);
    c.fillStyle = shadeHex(leafCol, shade);
    ell(c, 0, 0, rx, ry); c.fill();
    c.restore();
  }
  // Chậu hình thang + đai trang trí
  c.fillStyle = potCol;
  c.beginPath(); c.moveTo(-26, -54); c.lineTo(26, -54); c.lineTo(19, 0); c.lineTo(-19, 0); c.closePath(); c.fill();
  c.fillStyle = bandCol;
  c.beginPath(); c.moveTo(-23, -34); c.lineTo(23, -34); c.lineTo(21, -20); c.lineTo(-21, -20); c.closePath(); c.fill();
  c.fillStyle = shadeHex(potCol, .08);
  rr(c, -29, -60, 58, 9, 3); c.fill();
  c.restore();
}

function wallArt(c, x, y, w, h, { frameCol = '#3b3742', matCol = '#f4f0e8', kind = 'landscape', bgCol = '#2b4a5e', accentCol = '#e6a345' } = {}) {
  // Khung tranh có bo matting dày + tranh tối giản + bóng đổ mảnh (chuẩn mẫu 1, u5)
  c.save();
  c.fillStyle = 'rgba(0,0,0,.14)';
  c.fillRect(x + 3, y + 5, w, h);
  c.fillStyle = frameCol;
  c.fillRect(x, y, w, h);
  const pad = Math.max(5, Math.min(w, h) * .08);
  c.fillStyle = matCol;
  c.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
  const mp = pad * 2.2;
  const ix = x + mp, iy = y + mp, iw = w - mp * 2, ih = h - mp * 2;
  c.save();
  c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  if (kind === 'abstract') {
    c.fillStyle = '#faf7f2'; c.fillRect(ix, iy, iw, ih);
    c.fillStyle = accentCol; ell(c, ix + iw * .38, iy + ih * .52, iw * .2, iw * .2); c.fill();
    c.fillStyle = '#c43e63'; ell(c, ix + iw * .62, iy + ih * .56, iw * .22, iw * .22); c.fill();
  } else {
    c.fillStyle = bgCol; c.fillRect(ix, iy, iw, ih);
    c.fillStyle = accentCol; ell(c, ix + iw * .62, iy + ih * .34, iw * .15, iw * .15); c.fill();
    c.fillStyle = shadeHex(bgCol, .25);
    c.beginPath(); c.moveTo(ix, iy + ih); c.lineTo(ix + iw * .38, iy + ih * .52); c.lineTo(ix + iw * .72, iy + ih); c.closePath(); c.fill();
    c.fillStyle = shadeHex(bgCol, -.15);
    c.beginPath(); c.moveTo(ix + iw * .35, iy + ih); c.lineTo(ix + iw * .76, iy + ih * .46); c.lineTo(ix + iw, iy + ih); c.closePath(); c.fill();
  }
  c.restore();
  c.restore();
}

function buntingFlags(c, x1, y1, x2, y2, { count = 14, sag = 24, cols = ['#d95f59', '#67a89a', '#f0c45d'], cordCol = '#5c524a' } = {}) {
  // Dây cờ tam giác treo võng nhẹ cho cửa hàng, nhà trẻ, hội trường (chuẩn mẫu 1, u4, u5)
  c.save();
  const mx = (x1 + x2) * .5, my = (y1 + y2) * .5 + sag;
  const pt = t => ({
    x: (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    y: (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  });
  c.strokeStyle = cordCol; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
  for (let i = 0; i < count; i++) {
    const a = pt(i / count), b = pt((i + .78) / count);
    const cx = (a.x + b.x) * .5, cy = (a.y + b.y) * .5 + Math.hypot(b.x - a.x, b.y - a.y) * 1.15;
    c.fillStyle = cols[i % cols.length];
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(cx, cy); c.closePath(); c.fill();
  }
  c.restore();
}

function shakerCabinet(c, x, y, w, h, {
  col = '#2d5c46',
  counterCol = '#ebe3d5',
  handleCol = '#d8dee6',
  doors = 2,
  hasCounter = true,
  isUpper = false,
} = {}) {
  // Tủ bếp / tủ y tế kiểu Shaker (chuẩn u5, mẫu 1): mặt đá nhô + bóng đổ ngang + cánh panel lõm + tay nắm
  c.save();
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  const topPad = hasCounter && !isUpper ? Math.max(12, h * .09) : 0;
  const dw = w / doors;
  const gap = Math.max(4, dw * .045);
  for (let i = 0; i < doors; i++) {
    const dx = x + i * dw + gap, dy = y + topPad + gap;
    const pw = dw - gap * 2, ph = h - topPad - gap * 2;
    c.fillStyle = shadeHex(col, .08);
    c.fillRect(dx, dy, pw, ph);
    const inset = Math.max(6, Math.min(pw, ph) * .12);
    c.fillStyle = shadeHex(col, -.08);
    c.fillRect(dx + inset, dy + inset, pw - inset * 2, ph - inset * 2);
    // Tay nắm
    c.fillStyle = handleCol;
    if (isUpper) {
      rr(c, dx + pw - inset * .85, dy + ph - inset * 2.2, 4, inset * 1.4, 2);
    } else {
      rr(c, dx + pw * .36, dy + inset * .45, pw * .28, 4, 2);
    }
    c.fill();
  }
  if (hasCounter && !isUpper) {
    const ch = Math.max(10, h * .065);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(x - 4, y + ch, w + 8, 5);
    c.fillStyle = counterCol;
    c.fillRect(x - 6, y, w + 12, ch);
  }
  c.restore();
}

function chainLinkFence(c, x, y, w, h, {
  wireCol = 'rgba(255,255,255,.24)',
  postCol = '#7a8291',
  wallCol = '#5c6678',
  step = 18,
  posts = 4,
} = {}) {
  // Hàng rào lưới thép ô trám 45° + cột trụ + tường chân (chuẩn mẫu 1 sân bóng / trường học)
  c.save();
  const wallH = Math.max(14, h * .14);
  const netH = h - wallH;
  c.save();
  c.beginPath(); c.rect(x, y, w, netH); c.clip();
  c.strokeStyle = wireCol; c.lineWidth = 1.4;
  c.beginPath();
  for (let d = -netH; d < w + netH; d += step) {
    c.moveTo(x + d, y); c.lineTo(x + d + netH, y + netH);
    c.moveTo(x + d + netH, y); c.lineTo(x + d, y + netH);
  }
  c.stroke();
  c.restore();
  // Thanh ngang trên + tường bê tông chân rào
  c.fillStyle = shadeHex(postCol, .12);
  c.fillRect(x, y, w, 5);
  c.fillStyle = wallCol;
  c.fillRect(x, y + netH, w, wallH);
  c.fillStyle = shadeHex(wallCol, .16);
  c.fillRect(x, y + netH, w, 4);
  for (let i = 0; i <= posts; i++) {
    const px = x + (i / posts) * w - 4;
    c.fillStyle = postCol;
    c.fillRect(px, y - 4, 8, h + 4);
  }
  c.restore();
}

function cableCord(c, x1, y1, x2, y2, { sagY = 90, col = '#2a2e38', plugCol = '#e6ebf2', width = 3.5 } = {}) {
  // Dây sạc / dây điện rủ võng tự nhiên + đầu phích cắm bo tròn (chuẩn u4 sân bay)
  c.save();
  const floorY = Math.max(y1, y2) + sagY;
  c.strokeStyle = col; c.lineWidth = width; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.bezierCurveTo(x1 + (x2 - x1) * .22, floorY, x1 + (x2 - x1) * .78, floorY, x2, y2);
  c.stroke();
  c.fillStyle = plugCol;
  rr(c, x1 - 5, y1 - 6, 10, 12, 3); c.fill();
  rr(c, x2 - 5, y2 - 6, 10, 12, 3); c.fill();
  c.restore();
}

function crowdDots(c, x, y, w, h, {
  rows = 7,
  cols = 42,
  palette = ['#d95f59', '#f0b840', '#4a90d9', '#67a89a', '#8e6bbf', '#e08b4f'],
  headCol = '#1c1f2b',
  seed = 1,
} = {}) {
  // Đám đông khán đài quy mô lớn: chấm đầu + vai bo tròn thu nhỏ dần theo tầng (chuẩn mẫu 1 sân vận động)
  c.save();
  for (let r = 0; r < rows; r++) {
    const t = r / Math.max(1, rows - 1);
    const ry = y + t * h;
    const sz = mix(4.5, 9.5, t);
    const step = w / cols;
    for (let k = 0; k < cols; k++) {
      const jitter = ((r * 31 + k * 17 + seed * 11) % 9 - 4) * .8;
      const cx = x + (k + .5) * step + jitter;
      const cy = ry + ((r * 13 + k * 7) % 5 - 2);
      c.fillStyle = palette[(r * 7 + k * 3 + seed) % palette.length];
      rr(c, cx - sz * .62, cy, sz * 1.24, sz * 1.05, sz * .38); c.fill();
      c.fillStyle = headCol;
      ell(c, cx, cy - sz * .26, sz * .36, sz * .36); c.fill();
    }
  }
  c.restore();
}

function teleportRings(c, x, y, rx = 110, ry = 32, t = 0, { col = '140,240,64', rings = 3 } = {}) {
  // Vòng năng lượng dịch chuyển đồng tâm (chuẩn videomau1 01_hallway, 11_prone_reach)
  c.save();
  for (let i = 0; i < rings; i++) {
    const p = ((t * 1.2 + i / rings) % 1);
    const scale = .45 + p * .85;
    c.strokeStyle = `rgba(${col},${(1 - p) * .72})`;
    c.lineWidth = Math.max(1.5, (1 - p) * 5);
    ell(c, x, y, rx * scale, ry * scale);
    c.stroke();
  }
  c.restore();
}

function dustPuffs(c, x, y, count = 6, { spread = 85, col = 'rgba(238,236,232,.48)', seed = 1 } = {}) {
  // Đám bụi trắng xốp khi hạ cánh trượt phanh / chạy gấp (chuẩn videomau1 09_skid_land, 11_prone_reach)
  c.save();
  c.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1);
    const px = x - u * spread + ((i * 23 + seed * 7) % 13 - 6);
    const py = y - u * 22 + ((i * 17 + seed * 5) % 9 - 4);
    const r = mix(10, 34, u) * (.85 + ((i * 11) % 5) * .08);
    ell(c, px, py, r * 1.2, r * .88);
    c.fill();
  }
  c.restore();
}

function statusPill(c, x, y, text, { sub = '', bg = 'rgba(26,28,36,.84)', border = '#e8b954', fg = '#f8fafc', accent = '#f2c94c' } = {}) {
  // Thẻ trạng thái / tốc độ đặt cạnh nhân vật (chuẩn videomau1: LANDED 27 MPH, FALLING 28 MPH, O2 -40%)
  c.save();
  c.font = '800 28px Fredoka, sans-serif';
  const tw = c.measureText(text).width;
  const w = Math.max(150, tw + 44), h = sub ? 66 : 48;
  c.fillStyle = bg;
  rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = border; c.lineWidth = 2.5;
  rr(c, x, y, w, h, 12); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (sub) {
    c.font = '700 14px sans-serif'; c.fillStyle = fg;
    c.fillText(sub, x + w * .5, y + 18);
    c.font = '800 28px Fredoka, sans-serif'; c.fillStyle = accent;
    c.fillText(text, x + w * .5, y + 44);
  } else {
    c.fillStyle = accent;
    c.fillText(text, x + w * .5, y + h * .52);
  }
  c.restore();
}

function backsplashTiles(c, x, y, w, h, { tile = 36, lineCol = 'rgba(80,68,56,.12)', accentCol = '#d48b5c', seed = 1 } = {}) {
  // Gạch ốp tường bếp/phòng tắm lưới vuông mờ + vài viên gạch xoay thoi nhấn điểm (chuẩn u5_kitchen)
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.strokeStyle = lineCol; c.lineWidth = 1.4;
  c.beginPath();
  for (let gx = x; gx <= x + w; gx += tile) { c.moveTo(gx, y); c.lineTo(gx, y + h); }
  for (let gy = y; gy <= y + h; gy += tile) { c.moveTo(x, gy); c.lineTo(x + w, gy); }
  c.stroke();
  c.strokeStyle = accentCol; c.lineWidth = 2.5;
  const cols = Math.floor(w / tile), rows = Math.floor(h / tile);
  for (let i = 0; i < Math.min(5, Math.max(2, Math.floor(cols / 3))); i++) {
    const cx = x + (((i * 7 + seed * 3) % Math.max(1, cols - 1)) + .5) * tile;
    const cy = y + (((i * 5 + seed) % Math.max(1, rows - 1)) + .5) * tile;
    const r = tile * .24;
    c.beginPath(); c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy); c.closePath(); c.stroke();
  }
  c.restore();
}

function wallShelfProps(c, x, y, w, { shelfCol = '#b88d65', itemCols = ['#e6b64c', '#5b8ec9', '#f2efe9', '#d95f59'], seed = 1 } = {}) {
  // Kệ gỗ nổi treo tường + 2 giá đỡ + bóng dưới kệ + 4–5 cốc/lọ nhiều màu (chuẩn u5_kitchen, m1_bedroom)
  c.save();
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 2, y + 12, w, 6);
  // Giá đỡ
  c.fillStyle = shadeHex(shelfCol, -.18);
  c.fillRect(x + w * .14, y + 10, 8, 22);
  c.fillRect(x + w * .82, y + 10, 8, 22);
  // Mặt kệ
  c.fillStyle = shelfCol; rr(c, x, y, w, 12, 3); c.fill();
  c.fillStyle = shadeHex(shelfCol, .14); c.fillRect(x, y, w, 3);
  // Các cốc/lọ trên kệ
  const n = Math.max(3, Math.min(5, Math.floor(w / 52)));
  const step = (w - 24) / n;
  for (let i = 0; i < n; i++) {
    const ix = x + 14 + i * step + ((i * 7 + seed) % 7);
    const iw = 24 + (i % 2) * 6, ih = 28 + ((i + seed) % 3) * 7;
    const col = itemCols[(i + seed) % itemCols.length];
    c.fillStyle = col; rr(c, ix, y - ih, iw, ih, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(ix + 3, y - ih + 3, 5, ih - 6);
    if (i % 2 === 0) {
      c.strokeStyle = col; c.lineWidth = 3.5;
      c.beginPath(); c.arc(ix + iw, y - ih * .52, 7, -Math.PI * .5, Math.PI * .5); c.stroke();
    }
  }
  c.restore();
}

function curtainWindow(c, x, y, w, h, {
  skyCol = '#9ecae8',
  treeCol = '#d48a42',
  frameCol = '#f2ede6',
  curtainCol = '#c99342',
  night = false,
} = {}) {
  // Cửa sổ hoàn chỉnh: ngoại cảnh mờ DOF + khung chia ô chữ thập + phản chiếu 45° + rèm xếp nếp buộc đai 2 bên (chuẩn u5, m1)
  c.save();
  c.save();
  rr(c, x, y, w, h, 4); c.clip();
  // Ngoại cảnh mờ DOF
  cameraDOF(c, 3, gc => {
    const sg = gc.createLinearGradient(0, y, 0, y + h);
    sg.addColorStop(0, night ? '#24234a' : skyCol);
    sg.addColorStop(1, night ? '#3f3668' : '#e4f1fa');
    gc.fillStyle = sg; gc.fillRect(x, y, w, h);
    gc.fillStyle = night ? '#1b1c36' : treeCol;
    ell(gc, x + w * .25, y + h * .45, w * .24, h * .28); gc.fill();
    ell(gc, x + w * .72, y + h * .38, w * .22, h * .25); gc.fill();
    gc.fillStyle = night ? '#151629' : '#7ba668';
    gc.fillRect(x, y + h * .76, w, h * .25);
  });
  windowGlass(c, x, y, w, h, { tint: 'rgba(255,255,255,.06)', streak: 'rgba(255,255,255,.18)' });
  // Đố cửa chữ thập
  c.fillStyle = frameCol;
  c.fillRect(x + w * .5 - 5, y, 10, h);
  c.fillRect(x, y + h * .5 - 5, w, 10);
  c.restore();
  // Khung ngoài + bậu cửa sổ
  c.strokeStyle = frameCol; c.lineWidth = 10;
  c.strokeRect(x, y, w, h);
  c.fillStyle = shadeHex(frameCol, -.08);
  rr(c, x - 14, y + h - 4, w + 28, 14, 4); c.fill();
  // Rèm xếp nếp dọc 2 bên
  const cw = w * .22;
  for (const side of [0, 1]) {
    const rx = side === 0 ? x - cw * .45 : x + w - cw * .55;
    c.fillStyle = curtainCol;
    c.fillRect(rx, y - 10, cw, h + 26);
    c.fillStyle = shadeHex(curtainCol, -.16);
    for (let s = 1; s < 4; s += 2) c.fillRect(rx + s * (cw / 4), y - 10, cw / 5, h + 26);
    // Đai buộc rèm
    c.fillStyle = shadeHex(curtainCol, -.24);
    c.fillRect(rx - 2, y + h * .56, cw + 4, 10);
  }
  c.restore();
}

function wallClock(c, x, y, r = 42, { frameCol = '#8a684d', faceCol = '#f7f5f0', hour = 10, min = 10 } = {}) {
  // Đồng hồ treo tường tròn 12 chấm giờ + 2 kim + bóng đổ mảnh (chuẩn u5_daycare, m1_livingroom)
  c.save();
  c.fillStyle = 'rgba(0,0,0,.14)'; ell(c, x + 3, y + 5, r, r); c.fill();
  c.fillStyle = frameCol; ell(c, x, y, r, r); c.fill();
  c.fillStyle = faceCol; ell(c, x, y, r * .86, r * .86); c.fill();
  c.fillStyle = '#3b3742';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ell(c, x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, i % 3 === 0 ? 2.6 : 1.6, i % 3 === 0 ? 2.6 : 1.6);
    c.fill();
  }
  const drawHand = (ang, len, lw) => {
    c.strokeStyle = '#2d2a36'; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
  };
  drawHand(((hour % 12) / 12 - .25) * Math.PI * 2, r * .46, 3.6);
  drawHand((min / 60 - .25) * Math.PI * 2, r * .64, 2.4);
  c.fillStyle = '#2d2a36'; ell(c, x, y, 3.5, 3.5); c.fill();
  c.restore();
}

function wallSwitch(c, x, y, { col = '#f0ece4', scale = 1 } = {}) {
  // Công tắc đèn / ổ cắm tường nhỏ tăng độ đời thật cho tường nội thất (chuẩn u5_kitchen, m1_hospital)
  c.save();
  c.translate(x, y); c.scale(scale, scale);
  c.fillStyle = 'rgba(0,0,0,.12)'; rr(c, 2, 2, 22, 34, 3); c.fill();
  c.fillStyle = col; rr(c, 0, 0, 22, 34, 3); c.fill();
  c.fillStyle = shadeHex(col, -.18); rr(c, 7, 10, 8, 14, 2); c.fill();
  c.restore();
}

function ambientOcclusion(c, x, y, w, h, { dir = 'down', alpha = .18 } = {}) {
  // Dải bóng tiếp xúc mềm AO ở chân tường, gầm tủ, mép trần giúp kiến trúc có khối 3D
  c.save();
  const g = dir === 'down'
    ? c.createLinearGradient(0, y, 0, y + h)
    : dir === 'up' ? c.createLinearGradient(0, y + h, 0, y)
    : c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, `rgba(12,10,20,${alpha})`);
  g.addColorStop(1, 'rgba(12,10,20,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
}

// ───────── GHẾ & BÀN 3D + HỆ THỐNG NGỒI KHÔNG CHỒNG CHÉO / KHÔNG CẮT VẬT THỂ ─────────
function chair3D(c, x, groundY, H, {
  seatH = .72 * H, seatW = .92 * H, backH = .96 * H,
  dir = 1, back = false, turn = dir,
  col = '#525d78', frameCol = '#2a2f3d',
  armrest = false, layer = 'all',
} = {}) {
  const seatY = groundY - seatH;
  const seatT = .10 * H, legW = .065 * H, absT = Math.abs(turn);
  const f = turn === 0 ? (dir || 1) : Math.sign(turn);
  const halfW = mix(seatW * .56, seatW * .48, absT);
  const sL = x - halfW, sR = x + halfW;
  // Khi quay lưng (back) giữ tựa lưng bản rộng sau lưng đến 3/4 sâu (absT < .68) để che đúng hông/eo.
  const backSide = absT < (back ? .68 : .42) ? 0 : -f;
  const backShift = backSide === 0 ? (-turn * halfW * .25) : 0;
  const backX = backSide === 0 ? x + backShift : (backSide < 0 ? sL + legW * .4 : sR - legW * .4);
  const backTopY = seatY - backH;
  const isoY = .07 * H;

  const drawLegs = (which) => {
    c.save();
    for (const [lx, isBackLeg, drop] of [
      [sL + legW * .8, true, -isoY * .4],
      [sR - legW * .8, false, 0],
    ]) {
      if (which === 'backOnly' && !isBackLeg) continue;
      if (which === 'frontOnly' && isBackLeg) continue;
      c.fillStyle = shadeHex(frameCol, isBackLeg ? -.14 : .04);
      rr(c, lx - legW * .5, seatY + seatT * .5, legW, groundY - seatY - seatT * .5 + drop, legW * .35);
      c.fill();
    }
    c.restore();
  };

  const drawSeat = () => {
    c.save();
    // Đệm mặt trên sáng hơn
    c.fillStyle = shadeHex(col, .12);
    rr(c, sL, seatY - isoY * .45, sR - sL, seatT * .65 + isoY * .45, .04 * H);
    c.fill();
    // Mặt đứng trước tối hơn tạo khối 3D
    c.fillStyle = shadeHex(col, -.18);
    rr(c, sL, seatY + seatT * .35, sR - sL, seatT * .72, .035 * H);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(1, .012 * H);
    c.beginPath(); c.moveTo(sL + .05 * H, seatY - isoY * .32); c.lineTo(sR - .05 * H, seatY - isoY * .32); c.stroke();
    c.restore();
  };

  const drawBackrest = () => {
    c.save();
    if (backSide === 0) {
      // Nhìn thẳng chính diện hoặc 3/4 sau lưng: tựa ghế bản rộng nằm gọn trên mặt ghế
      const bw = seatW * mix(.86, .74, absT);
      const bx0 = Math.max(sL + .02 * H, Math.min(sR - bw - .02 * H, backX - bw * .5));
      c.fillStyle = shadeHex(frameCol, -.06);
      for (const sx of [bx0 + bw * .14, bx0 + bw * .86]) {
        rr(c, sx - legW * .45, backTopY + .24 * H, legW * .9, seatY - backTopY - .14 * H, legW * .3); c.fill();
      }
      const g = c.createLinearGradient(bx0, backTopY, bx0 + bw, seatY);
      g.addColorStop(0, shadeHex(col, back ? .08 : .02));
      g.addColorStop(1, shadeHex(col, -.22));
      c.fillStyle = g;
      rr(c, bx0, backTopY, bw, backH * .68, .08 * H); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.20)'; c.lineWidth = Math.max(1, .014 * H);
      c.beginPath(); c.moveTo(bx0 + .08 * H, backTopY + .03 * H); c.lineTo(bx0 + bw - .08 * H, backTopY + .03 * H); c.stroke();
    } else {
      // Nghiêng / ngang: cột tựa đứng sát sau lưng nhân vật
      const postW = .12 * H, px = backX - postW * .5;
      c.fillStyle = shadeHex(frameCol, -.08);
      rr(c, px + backSide * .02 * H, seatY - .3 * H, postW * .7, .35 * H, .03 * H); c.fill();
      const bg = c.createLinearGradient(px - postW, backTopY, px + postW, seatY);
      bg.addColorStop(0, shadeHex(col, .14)); bg.addColorStop(1, shadeHex(col, -.22));
      c.fillStyle = bg;
      rr(c, px - postW * .25, backTopY, postW * 1.4, backH * .76, .06 * H); c.fill();
    }
    c.restore();
  };

  // Cụm nửa sau của ghế khi nhìn từ sau lưng (vẽ lớp front): 2 chân sau nối liền 2 thanh tựa + mặt sau đệm ghế + tựa lưng,
  // để chân/mông nhân vật không cắt xuyên qua mặt ghế hay làm thanh tựa bị lơ lửng.
  const drawRearChairFront = () => {
    c.save();
    if (backSide === 0) {
      const bw = seatW * mix(.86, .74, absT);
      const bx0 = Math.max(sL + .02 * H, Math.min(sR - bw - .02 * H, backX - bw * .5));
      const postL = bx0 + bw * .14, postR = bx0 + bw * .86;
      // 2 chân ghế phía sau (gần camera) nối thẳng từ sàn lên thanh tựa lưng
      c.fillStyle = shadeHex(frameCol, .04);
      for (const sx of [postL, postR]) {
        rr(c, sx - legW * .48, seatY + seatT * .2, legW * .96, groundY - seatY - seatT * .2, legW * .35);
        c.fill();
      }
      // Mặt sau đệm ghế che gọn phần hông/đùi sau, nối khít 2 chân sau & 2 thanh tựa
      const rearL = Math.min(sL, postL - legW * .9), rearR = Math.max(sR, postR + legW * .9);
      c.fillStyle = shadeHex(col, -.14);
      rr(c, rearL, seatY, rearR - rearL, seatT * .96, .036 * H);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(1, .012 * H);
      c.beginPath(); c.moveTo(rearL + .05 * H, seatY + .018 * H); c.lineTo(rearR - .05 * H, seatY + .018 * H); c.stroke();
      // 2 thanh tựa nối liền từ mặt sau đệm ghế lên bản tựa lưng
      c.fillStyle = shadeHex(frameCol, -.02);
      for (const sx of [postL, postR]) {
        rr(c, sx - legW * .45, backTopY + .24 * H, legW * .9, seatY - backTopY - .18 * H, legW * .3);
        c.fill();
      }
      // Bản tựa lưng phía sau
      const g = c.createLinearGradient(bx0, backTopY, bx0 + bw, seatY);
      g.addColorStop(0, shadeHex(col, .08));
      g.addColorStop(1, shadeHex(col, -.22));
      c.fillStyle = g;
      rr(c, bx0, backTopY, bw, backH * .68, .08 * H);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.20)'; c.lineWidth = Math.max(1, .014 * H);
      c.beginPath(); c.moveTo(bx0 + .08 * H, backTopY + .03 * H); c.lineTo(bx0 + bw - .08 * H, backTopY + .03 * H); c.stroke();
    } else {
      drawBackrest();
    }
    c.restore();
  };

  const drawArmrest = () => {
    if (!armrest) return;
    c.save();
    const armY = seatY - .28 * H;
    c.fillStyle = shadeHex(frameCol, .08);
    rr(c, x - seatW * .38, armY, seatW * .76, .075 * H, .035 * H); c.fill();
    rr(c, x + f * seatW * .16, armY, .07 * H, seatY - armY + .04 * H, .03 * H); c.fill();
    c.restore();
  };

  if (layer === 'all' || layer === 'back') {
    castGroundShadow(c, x, groundY + .02 * H, halfW * 1.15, .07 * H, .15, .24);
    if (!back) {
      drawLegs('all');
      drawBackrest();
      drawSeat();
    } else {
      // Nhìn từ sau lưng: lớp sau nhân vật chỉ có 2 chân ghế phía xa (dưới đầu gối) và mặt trên đệm ghế
      c.save();
      const farShift = turn * .14 * H;
      c.fillStyle = shadeHex(frameCol, -.18);
      for (const lx of [sL + legW * 1.2 + farShift, sR - legW * 1.2 + farShift]) {
        rr(c, lx - legW * .45, seatY + seatT * .35, legW * .9, groundY - seatY - seatT * .35 - isoY * .45, legW * .35);
        c.fill();
      }
      c.fillStyle = shadeHex(col, .08);
      rr(c, sL, seatY - isoY * .42, sR - sL, seatT * .62 + isoY * .42, .04 * H);
      c.fill();
      c.restore();
    }
  }
  if (layer === 'all' || layer === 'front') {
    if (back) drawRearChairFront();
    else drawArmrest();
  }
  return { seatY, groundY, seatH, seatW, leftX: sL, rightX: sR, backX };
}

function tableMetrics(x, groundY, H, {
  w = 1.9 * H, height = 1.10 * H, topThick = .085 * H, apronH = .07 * H,
  depth = .18 * H, dy = -.11 * H, closedFront = false,
} = {}) {
  const surfaceY = groundY - height;
  const topY = surfaceY + dy;
  const underY = surfaceY + topThick + apronH;
  const legW = .075 * H;
  return {
    x, groundY, w, height, topThick, apronH, depth, dy, closedFront,
    surfaceY, topY, underY,
    leftX: x - w * .5, rightX: x + w * .5,
    innerLeftX: x - w * .5 + legW * 1.25, innerRightX: x + w * .5 - legW * 1.25,
    legW,
  };
}

function table3D(c, x, groundY, H, opts = {}) {
  const {
    col = '#9a7859', apronCol, legCol,
    layer = 'all', topProps = null, drawProps = true,
  } = opts;
  const m = tableMetrics(x, groundY, H, opts);
  const lCol = legCol ?? shadeHex(col, -.26);
  const aCol = apronCol ?? shadeHex(col, -.18);

  if (layer === 'all' || layer === 'under') {
    c.save();
    castGroundShadow(c, x + m.depth * .35, groundY + .02 * H, m.w * .54, .08 * H, .1, .22);
    // Hai chân bàn phía xa (vẽ trước chân người để đầu gối chui xuống gầm không bị cắt)
    c.fillStyle = shadeHex(lCol, -.16);
    for (const lx of [m.leftX + m.legW * .4 + m.depth, m.rightX - m.legW * 1.4 + m.depth]) {
      rr(c, lx, m.topY + m.topThick, m.legW, m.groundY - m.topY - m.topThick + m.dy * .35, m.legW * .25);
      c.fill();
    }
    if (m.closedFront) {
      c.fillStyle = shadeHex(col, -.28);
      c.fillRect(m.leftX + m.depth * .5, m.surfaceY + m.topThick, m.w, m.groundY - m.surfaceY - m.topThick);
    }
    c.restore();
  }

  if (layer === 'all' || layer === 'top') {
    c.save();
    // Hai chân bàn phía gần
    c.fillStyle = lCol;
    for (const lx of [m.leftX + m.legW * .35, m.rightX - m.legW * 1.35]) {
      rr(c, lx, m.surfaceY + m.topThick * .6, m.legW, m.groundY - m.surfaceY - m.topThick * .6, m.legW * .25);
      c.fill();
    }
    // Thanh yếm bàn
    c.fillStyle = aCol;
    c.fillRect(m.leftX + m.legW * .3, m.surfaceY + m.topThick, m.w - m.legW * .6, m.apronH);
    // Cạnh phải chiều sâu
    c.fillStyle = shadeHex(col, -.20);
    c.beginPath();
    c.moveTo(m.rightX, m.surfaceY); c.lineTo(m.rightX + m.depth, m.topY);
    c.lineTo(m.rightX + m.depth, m.topY + m.topThick); c.lineTo(m.rightX, m.surfaceY + m.topThick);
    c.closePath(); c.fill();
    // Mặt trên bàn (sáng nhất)
    c.fillStyle = shadeHex(col, .14);
    c.beginPath();
    c.moveTo(m.leftX, m.surfaceY); c.lineTo(m.leftX + m.depth, m.topY);
    c.lineTo(m.rightX + m.depth, m.topY); c.lineTo(m.rightX, m.surfaceY);
    c.closePath(); c.fill();
    // Cạnh đứng phía trước
    c.fillStyle = col;
    rr(c, m.leftX, m.surfaceY, m.w, m.topThick, .016 * H); c.fill();
    c.strokeStyle = 'rgba(255,250,238,.25)'; c.lineWidth = Math.max(1, .012 * H);
    c.beginPath(); c.moveTo(m.leftX + .03 * H, m.surfaceY + .008 * H); c.lineTo(m.rightX - .03 * H, m.surfaceY + .008 * H); c.stroke();
    if (topProps && drawProps) topProps(c, m);
    c.restore();
  }
  if (layer === 'props' && topProps) {
    c.save(); topProps(c, m); c.restore();
  }
  return m;
}

// Kiểm tra và tự hiệu chỉnh tọa độ ngồi/ghế/bàn để đùi không cắt mặt bàn, chân không đâm chân bàn/sàn.
function sitFit(S, {
  x, groundY, seatH, turn, f = 1, back = false,
  chair = {}, table = null, side = null, relation = null,
} = {}) {
  const effH = S.H * (S.sizeScale ?? 1);
  const sit = sitPose(S, { seatHeight: seatH, groundY });
  const tDir = turn !== undefined ? turn : f;
  const rel = relation ?? (side ? `side-${side}` : (table ? (back ? 'front' : 'behind') : 'solo'));
  let charX = x, adjustedTable = table ? { ...table } : null;
  let clampedTable = false, clampedGap = false;

  if (adjustedTable) {
    // 1. Bảo đảm gầm bàn luôn cao hơn mặt trên đùi/váy ít nhất 0.04H
    const topThick = adjustedTable.topThick ?? .085 * effH;
    const apronH = adjustedTable.apronH ?? .07 * effH;
    const curHeight = adjustedTable.height ?? 1.10 * effH;
    const curUnderY = groundY - curHeight + topThick + apronH;
    if (curUnderY > sit.minTableUnderY) {
      adjustedTable.height = groundY - (sit.minTableUnderY - topThick - apronH);
      clampedTable = true;
    }
    const tm = tableMetrics(adjustedTable.x, groundY, effH, adjustedTable);
    if (rel === 'side-left' || rel === 'side-right') {
      const sDir = rel === 'side-left' ? 1 : -1;
      const bodyHalf = ((S.tw ?? .68) * .5 + .06) * effH;
      const maxOverlapUnder = tm.closedFront
        ? -(sit.kneeReach + .18 * effH)
        : Math.min(.22 * effH, tm.w * .28);
      if (sDir > 0) {
        const safeX = tm.leftX - bodyHalf + (tm.closedFront ? -(sit.kneeReach - bodyHalf + .18 * effH) : maxOverlapUnder * .25);
        if (charX > safeX) { charX = safeX; clampedGap = true; }
      } else {
        const safeX = tm.rightX + bodyHalf - (tm.closedFront ? -(sit.kneeReach - bodyHalf + .18 * effH) : maxOverlapUnder * .25);
        if (charX < safeX) { charX = safeX; clampedGap = true; }
      }
    }
    return {
      x: charX, chairX: charX, groundY, sit, relation: rel,
      table: adjustedTable, tableMetrics: tableMetrics(adjustedTable.x, groundY, effH, adjustedTable),
      clampedTable, clampedGap, tDir,
    };
  }
  return { x: charX, chairX: charX, groundY, sit, relation: rel, table: null, tableMetrics: null, clampedTable: false, clampedGap: false, tDir };
}

// Vẽ trọn vẹn người ngồi + ghế + bàn (tùy chọn) theo đúng thứ tự lớp 3D, hỗ trợ tay đặt lên mặt bàn & viền rim.
function drawSeated(ctx, S, pose, {
  chair = {}, table = null, relation = null, side = null,
  handsOnTable = false, rim = 'crisp', rimOpts = {},
} = {}) {
  const effH = S.H * (S.sizeScale ?? 1);
  const back = Boolean(pose.back || pose.facing === 'back' || pose.view === 'back');
  const fit = sitFit(S, {
    x: pose.x, groundY: pose.groundY ?? pose.y, seatH: chair.seatH,
    turn: pose.turn, f: pose.f ?? 1, back, chair, table, side, relation,
  });
  const charPose = {
    ...pose, x: fit.x, y: fit.groundY,
    seatY: pose.seatY ?? fit.sit.seatY,
    legPose: pose.legPose ?? fit.sit.legPose,
  };
  const tm = fit.tableMetrics;
  const chairOpts = {
    seatH: fit.sit.seatHeight,
    dir: pose.f ?? 1, turn: pose.turn ?? (pose.f ?? 1), back,
    ...chair,
  };

  const renderPersonLayer = (withHandsOnTop = false) => {
    const L = mkC(), k = L.getContext('2d');
    const r = person(k, S, charPose);
    if (rim === 'double') doubleRim(ctx, L, rimOpts);
    else if (rim === 'crisp') crispRim(ctx, L, rimOpts);
    ctx.drawImage(L, 0, 0);
    return r;
  };

  if (!tm) {
    chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'back' });
    const r = renderPersonLayer();
    chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'front' });
    return { ...r, fit };
  }

  if (back && fit.relation === 'front') {
    // Ngồi phía trước bàn, quay lưng về camera: bàn xa -> ghế -> người quay lưng -> tựa lưng ghế
    table3D(ctx, fit.table.x, fit.groundY, effH, { ...fit.table, layer: 'all' });
    chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'back' });
    const r = renderPersonLayer();
    chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'front' });
    return { ...r, fit };
  }

  // Ngồi sau bàn hoặc ngồi cạnh bàn nhìn 3/4 / ngang:
  chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'back' });
  table3D(ctx, fit.table.x, fit.groundY, effH, { ...fit.table, layer: 'under' });
  const r = renderPersonLayer();
  chair3D(ctx, fit.chairX, fit.groundY, effH, { ...chairOpts, layer: 'front' });
  table3D(ctx, fit.table.x, fit.groundY, effH, { ...fit.table, layer: 'top', drawProps: !handsOnTable || Boolean(fit.table.propsUnderHands) });
  if (handsOnTable && r.drawArmsOver) {
    const Hc = mkC(), hc = Hc.getContext('2d');
    r.drawArmsOver(hc, tm.topY - .6 * effH, tm.surfaceY + .02 * effH, { forearmOnly: true });
    if (rim === 'crisp') crispRim(ctx, Hc, { ox: -2, oy: -1, backCol: null, ...rimOpts });
    ctx.drawImage(Hc, 0, 0);
  }
  if (handsOnTable && !fit.table.propsUnderHands) {
    table3D(ctx, fit.table.x, fit.groundY, effH, { ...fit.table, layer: 'props' });
  }
  return { ...r, fit };
}

export { cameraDOF, windowGlass, castGroundShadow, crispRim, vignette, box3D, pillar3D, godRays, floorGrid, car3D, device3D, machine3D, spotlightBeams, bleachers, shelfPerspective, attemptBadge, wallBanded, doorwayLight, floorReflection, rugPerspective, plantPot, wallArt, buntingFlags, shakerCabinet, chainLinkFence, cableCord, crowdDots, teleportRings, dustPuffs, statusPill, backsplashTiles, wallShelfProps, curtainWindow, wallClock, wallSwitch, ambientOcclusion, chair3D, tableMetrics, table3D, sitFit, drawSeated };
