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

export { cameraDOF, windowGlass, castGroundShadow, crispRim, vignette, box3D, pillar3D, godRays, floorGrid };
