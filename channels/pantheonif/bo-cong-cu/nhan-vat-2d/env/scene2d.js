import { ell, rr, mix, shadeHex } from '../core/canvas.js';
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

function car3D(c, x, y, w, h, { col = '#355c7d', dir = 1, glass = '#9dc2df', rimCol = '#d8dee8' } = {}) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  // Bóng đổ gầm xe
  castGroundShadow(c, 0, h * .04, w * .52, h * .11, 0, .28);
  // Thân dưới xe có khối sáng-tối
  const body = new Path2D();
  body.moveTo(-w * .48, -h * .12);
  body.lineTo(-w * .48, -h * .44);
  body.quadraticCurveTo(-w * .45, -h * .56, -w * .26, -h * .58);
  body.lineTo(-w * .14, -h * .88);
  body.quadraticCurveTo(w * .05, -h * .94, w * .20, -h * .88);
  body.lineTo(w * .34, -h * .58);
  body.quadraticCurveTo(w * .49, -h * .52, w * .49, -h * .32);
  body.lineTo(w * .49, -h * .12);
  body.closePath();
  const bg = c.createLinearGradient(0, -h * .92, 0, -h * .10);
  bg.addColorStop(0, shadeHex(col, .18));
  bg.addColorStop(.48, col);
  bg.addColorStop(1, shadeHex(col, -.26));
  c.fillStyle = bg; c.fill(body);
  // Đường gân hông xe + cản dưới
  c.strokeStyle = shadeHex(col, -.32); c.lineWidth = Math.max(2, h * .025);
  c.beginPath(); c.moveTo(-w * .44, -h * .40); c.lineTo(w * .46, -h * .40); c.stroke();
  c.fillStyle = '#232833'; rr(c, -w * .50, -h * .18, w, h * .09, 4); c.fill();
  // Kính cửa sổ + phản chiếu chéo 45°
  const cabin = new Path2D();
  cabin.moveTo(-w * .22, -h * .58); cabin.lineTo(-w * .11, -h * .82);
  cabin.lineTo(w * .17, -h * .82); cabin.lineTo(w * .29, -h * .58); cabin.closePath();
  c.fillStyle = glass; c.fill(cabin);
  c.save(); c.clip(cabin);
  c.fillStyle = 'rgba(255,255,255,.26)';
  c.beginPath(); c.moveTo(-w * .08, -h * .84); c.lineTo(0, -h * .84); c.lineTo(-w * .10, -h * .56); c.lineTo(-w * .18, -h * .56); c.closePath(); c.fill();
  c.fillStyle = '#222938'; c.fillRect(w * .01, -h * .84, w * .035, h * .28);
  c.restore();
  // Đèn pha & đèn hậu + gương chiếu hậu
  c.fillStyle = '#fff1b8'; rr(c, w * .43, -h * .38, w * .065, h * .11, 3); c.fill();
  c.fillStyle = '#e0483e'; rr(c, -w * .49, -h * .39, w * .045, h * .11, 3); c.fill();
  c.fillStyle = shadeHex(col, -.15); rr(c, w * .18, -h * .60, w * .055, h * .07, 3); c.fill();
  // Hai bánh xe có vòm tối, lốp và mâm hợp kim
  const wr = h * .20;
  for (const wx of [-w * .28, w * .29]) {
    c.fillStyle = '#14171f'; ell(c, wx, -wr * .72, wr * 1.16, wr * 1.12); c.fill();
    c.fillStyle = '#222630'; ell(c, wx, -wr * .65, wr, wr); c.fill();
    c.fillStyle = rimCol; ell(c, wx, -wr * .65, wr * .56, wr * .56); c.fill();
    c.fillStyle = '#4c5466'; ell(c, wx, -wr * .65, wr * .18, wr * .18); c.fill();
  }
  c.restore();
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

export { cameraDOF, windowGlass, castGroundShadow, crispRim, vignette, box3D, pillar3D, godRays, floorGrid, car3D, device3D, machine3D, spotlightBeams, bleachers, shelfPerspective, attemptBadge };
