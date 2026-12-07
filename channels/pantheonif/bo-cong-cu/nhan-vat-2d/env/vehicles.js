// vehicles.js — Bộ phương tiện 2.5D đa loại & đa góc nhìn (side, front, rear) chuẩn PantheonIF
// Không viền đen cứng; tách khối bằng sắc độ, hốc bánh thật, mâm 5 chấu, kính phản chiếu 45° & đèn có chóa.
import { rr, ell, shadeHex, mix } from '../core/canvas.js';

function groundShadow(c, cx, cy, rx, ry, alpha = 0.28) {
  c.save();
  const g = c.createRadialGradient(cx, cy, rx * 0.12, cx, cy, rx);
  g.addColorStop(0, `rgba(14,18,28,${alpha})`);
  g.addColorStop(0.7, `rgba(14,18,28,${alpha * 0.55})`);
  g.addColorStop(1, 'rgba(14,18,28,0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function wheel25D(c, cx, cy, r, { rimCol = '#dce2ec', brakeCol = '#c94b42', spokes = 5, wheelSpin = 0 } = {}) {
  c.save();
  // Hốc bánh khoét sâu tối + viền chắn bùn nhẹ phía trên
  c.fillStyle = '#141720';
  c.beginPath();
  c.arc(cx, cy - r * 0.05, r * 1.18, Math.PI, 0);
  c.lineTo(cx + r * 1.18, cy + r * 0.28);
  c.lineTo(cx - r * 1.18, cy + r * 0.28);
  c.closePath();
  c.fill();

  // Lốp cao su ngoài & thành lốp trong
  c.fillStyle = '#1f242e';
  ell(c, cx, cy, r, r); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.08)';
  c.lineWidth = Math.max(1.2, r * 0.08);
  c.beginPath(); c.arc(cx, cy, r * 0.82, Math.PI * 1.15, Math.PI * 1.85); c.stroke();

  // Lòng mâm tối + đĩa phanh + kẹp phanh
  c.fillStyle = '#2e3442';
  ell(c, cx, cy, r * 0.64, r * 0.64); c.fill();
  c.fillStyle = '#6f7787';
  ell(c, cx, cy, r * 0.44, r * 0.44); c.fill();
  c.fillStyle = brakeCol;
  c.beginPath(); c.arc(cx, cy, r * 0.46, -0.5, 0.55); c.lineTo(cx + r * 0.28, cy + r * 0.14); c.closePath(); c.fill();

  // Vành hợp kim ngoài
  c.strokeStyle = rimCol;
  c.lineWidth = Math.max(2, r * 0.14);
  c.beginPath(); c.arc(cx, cy, r * 0.59, 0, Math.PI * 2); c.stroke();

  // 5 chấu mâm hợp kim (xoay theo góc lăn bánh wheelSpin)
  c.strokeStyle = rimCol;
  c.lineWidth = Math.max(1.6, r * 0.12);
  c.lineCap = 'round';
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 - Math.PI * 0.5 + wheelSpin;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * r * 0.14, cy + Math.sin(a) * r * 0.14);
    c.lineTo(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56);
    c.stroke();
  }
  // Vạch đánh dấu nhẹ trên thành lốp để thấy rõ độ lăn tròn khi xe chạy
  c.strokeStyle = 'rgba(255,255,255,0.16)';
  c.lineWidth = Math.max(1.2, r * 0.06);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + wheelSpin;
    c.beginPath();
    c.arc(cx, cy, r * 0.80, a, a + 0.32);
    c.stroke();
  }
  // Nắp chụp trục bánh
  c.fillStyle = shadeHex(rimCol, -0.18);
  ell(c, cx, cy, r * 0.19, r * 0.19); c.fill();
  c.fillStyle = '#ffffff';
  ell(c, cx - r * 0.04, cy - r * 0.04, r * 0.06, r * 0.06); c.fill();
  c.restore();
}

function drawGlassGloss(c, x, y, w, h) {
  c.fillStyle = 'rgba(255,255,255,0.24)';
  c.beginPath();
  c.moveTo(x + w * 0.14, y);
  c.lineTo(x + w * 0.30, y);
  c.lineTo(x + w * 0.10, y + h);
  c.lineTo(x - w * 0.06, y + h);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.beginPath();
  c.moveTo(x + w * 0.36, y);
  c.lineTo(x + w * 0.43, y);
  c.lineTo(x + w * 0.23, y + h);
  c.lineTo(x + w * 0.16, y + h);
  c.closePath();
  c.fill();
}

function drawCarSide(c, w, h, { type = 'sedan', col = '#355c7d', dir = 1, glass = '#8eb8d9', rimCol = '#dce2ec', lights = true, roofSign = '', wheelSpin = 0 } = {}) {
  const isSUV = type === 'suv';
  const isTaxi = type === 'taxi';
  const bodyCol = isTaxi ? '#eab32e' : col;
  const wr = h * (isSUV ? 0.215 : 0.205);
  const wheelY = -wr * 0.92;

  // Bóng đổ gầm xe 2 lớp (mềm rộng + đậm sát gầm)
  groundShadow(c, 0, h * 0.03, w * 0.53, h * 0.10, 0.28);
  groundShadow(c, 0, -h * 0.02, w * 0.44, h * 0.05, 0.34);

  // Thân xe chuẩn tỷ lệ khí động học
  const body = new Path2D();
  if (isSUV) {
    body.moveTo(-w * 0.48, -h * 0.15);
    body.lineTo(-w * 0.48, -h * 0.52);
    body.quadraticCurveTo(-w * 0.47, -h * 0.86, -w * 0.38, -h * 0.90);
    body.lineTo(w * 0.14, -h * 0.90);
    body.quadraticCurveTo(w * 0.21, -h * 0.89, w * 0.30, -h * 0.58);
    body.lineTo(w * 0.44, -h * 0.54);
    body.quadraticCurveTo(w * 0.50, -h * 0.48, w * 0.50, -h * 0.28);
    body.lineTo(w * 0.49, -h * 0.15);
    body.closePath();
  } else {
    body.moveTo(-w * 0.48, -h * 0.14);
    body.lineTo(-w * 0.49, -h * 0.44);
    body.quadraticCurveTo(-w * 0.47, -h * 0.56, -w * 0.31, -h * 0.58);
    body.lineTo(-w * 0.16, -h * 0.87);
    body.quadraticCurveTo(w * 0.03, -h * 0.93, w * 0.19, -h * 0.86);
    body.lineTo(w * 0.31, -h * 0.57);
    body.lineTo(w * 0.44, -h * 0.52);
    body.quadraticCurveTo(w * 0.50, -h * 0.46, w * 0.50, -h * 0.26);
    body.lineTo(w * 0.49, -h * 0.14);
    body.closePath();
  }

  const bg = c.createLinearGradient(0, -h * 0.92, 0, -h * 0.12);
  bg.addColorStop(0, shadeHex(bodyCol, 0.24));
  bg.addColorStop(0.38, shadeHex(bodyCol, 0.06));
  bg.addColorStop(0.54, bodyCol);
  bg.addColorStop(0.84, shadeHex(bodyCol, -0.22));
  bg.addColorStop(1, shadeHex(bodyCol, -0.34));
  c.fillStyle = bg;
  c.fill(body);

  // Vệt highlight vai xe & bóng gầm dọc thân (clip trong thân xe)
  c.save();
  c.clip(body);
  // Nóc xe phản sáng nhẹ
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fillRect(-w * 0.36, -h * 0.92, w * 0.56, h * 0.055);
  // Dải highlight ngang hông xe (beltline)
  c.fillStyle = 'rgba(255,255,255,0.16)';
  c.fillRect(-w * 0.48, -h * 0.52, w * 0.96, h * 0.045);
  // Ốp sườn nhựa tối phía dưới + cản trước/sau
  c.fillStyle = '#252a36';
  c.fillRect(-w * 0.50, -h * 0.21, w * 1.00, h * 0.09);
  // Sọc caro Taxi nếu là taxi
  if (isTaxi) {
    const sq = Math.max(5, h * 0.048);
    for (let cx = -w * 0.34, i = 0; cx < w * 0.30; cx += sq, i++) {
      c.fillStyle = i % 2 === 0 ? '#1e222b' : '#faf8f2';
      c.fillRect(cx, -h * 0.43, sq, sq);
      c.fillStyle = i % 2 === 0 ? '#faf8f2' : '#1e222b';
      c.fillRect(cx, -h * 0.43 + sq, sq, sq);
    }
  }
  c.restore();

  // Viền cản dưới & ống xả phía sau
  c.fillStyle = '#1e222b';
  rr(c, -w * 0.50, -h * 0.20, w * 0.10, h * 0.08, 3); c.fill();
  rr(c, w * 0.41, -h * 0.20, w * 0.10, h * 0.08, 3); c.fill();
  c.fillStyle = '#8d96a6';
  rr(c, -w * 0.51, -h * 0.17, w * 0.04, h * 0.04, 2); c.fill();

  // Cụm kính cửa sổ + viền cao su tối + trụ B + nội thất ghế mờ
  const win = new Path2D();
  if (isSUV) {
    win.moveTo(-w * 0.40, -h * 0.56);
    win.lineTo(-w * 0.34, -h * 0.83);
    win.lineTo(w * 0.12, -h * 0.83);
    win.lineTo(w * 0.25, -h * 0.56);
    win.closePath();
  } else {
    win.moveTo(-w * 0.27, -h * 0.56);
    win.lineTo(-w * 0.14, -h * 0.81);
    win.lineTo(w * 0.16, -h * 0.81);
    win.lineTo(w * 0.27, -h * 0.56);
    win.closePath();
  }
  c.fillStyle = '#202633';
  c.strokeStyle = '#202633';
  c.lineWidth = Math.max(2.5, h * 0.025);
  c.stroke(win);
  const wg = c.createLinearGradient(0, -h * 0.84, 0, -h * 0.55);
  wg.addColorStop(0, shadeHex(glass, -0.12));
  wg.addColorStop(1, shadeHex(glass, 0.14));
  c.fillStyle = wg;
  c.fill(win);

  c.save();
  c.clip(win);
  // Tựa đầu ghế mờ bên trong cabin
  c.fillStyle = 'rgba(28,34,48,0.34)';
  rr(c, w * 0.04, -h * 0.72, w * 0.07, h * 0.16, 4); c.fill();
  rr(c, -w * 0.14, -h * 0.72, w * 0.07, h * 0.16, 4); c.fill();
  // Phản chiếu kính 45°
  drawGlassGloss(c, -w * 0.32, -h * 0.84, w * 0.62, h * 0.30);
  // Trụ B & trụ C (với SUV)
  c.fillStyle = '#1e2430';
  c.fillRect(-w * 0.01, -h * 0.84, w * 0.038, h * 0.30);
  if (isSUV) c.fillRect(-w * 0.22, -h * 0.84, w * 0.036, h * 0.30);
  c.restore();

  // Đường khe cửa + tay nắm cửa + nắp bình xăng
  c.strokeStyle = shadeHex(bodyCol, -0.34);
  c.lineWidth = Math.max(1.2, h * 0.012);
  c.beginPath();
  // Khe cửa giữa
  c.moveTo(w * 0.005, -h * 0.55); c.lineTo(w * 0.005, -h * 0.22);
  // Khe cửa trước
  c.moveTo(w * 0.23, -h * 0.54); c.lineTo(w * 0.21, -h * 0.22);
  // Khe cửa sau
  c.moveTo(-w * 0.20, -h * 0.54); c.lineTo(-w * 0.17, -h * 0.26);
  c.stroke();
  // Tay nắm cửa
  c.fillStyle = shadeHex(bodyCol, -0.38);
  rr(c, w * 0.03, -h * 0.48, w * 0.05, h * 0.034, 2); c.fill();
  rr(c, -w * 0.16, -h * 0.48, w * 0.05, h * 0.034, 2); c.fill();

  // Gương chiếu hậu nổi 2.5D
  c.fillStyle = '#1f2430';
  c.fillRect(w * 0.21, -h * 0.58, w * 0.03, h * 0.04);
  c.fillStyle = shadeHex(bodyCol, -0.10);
  rr(c, w * 0.20, -h * 0.62, w * 0.062, h * 0.065, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  rr(c, w * 0.21, -h * 0.61, w * 0.04, h * 0.02, 2); c.fill();

  // Hộp đèn TAXI hoặc baga mui SUV
  if (isTaxi || roofSign) {
    c.fillStyle = '#242833';
    rr(c, -w * 0.06, -h * 0.97, w * 0.15, h * 0.08, 4); c.fill();
    c.fillStyle = '#fff3b8';
    rr(c, -w * 0.05, -h * 0.96, w * 0.13, h * 0.06, 3); c.fill();
    c.save();
    c.translate(w * 0.015, -h * 0.915);
    c.scale(dir, 1);
    c.fillStyle = '#1f222a';
    c.font = `900 ${Math.max(8, Math.round(h * 0.052))}px sans-serif`;
    c.textAlign = 'center';
    c.fillText(roofSign || 'TAXI', 0, 0);
    c.restore();
  } else if (isSUV) {
    c.fillStyle = '#2c3240';
    rr(c, -w * 0.34, -h * 0.935, w * 0.44, h * 0.032, 3); c.fill();
  }

  // Cụm đèn pha trước (có chóa + LED) & đèn hậu 2 tầng
  c.fillStyle = '#d9e4f0';
  rr(c, w * 0.425, -h * 0.43, w * 0.072, h * 0.11, 4); c.fill();
  c.fillStyle = lights ? '#fff7c2' : '#c4ccd6';
  rr(c, w * 0.44, -h * 0.415, w * 0.052, h * 0.078, 3); c.fill();
  if (lights) {
    const hg = c.createRadialGradient(w * 0.49, -h * 0.37, 2, w * 0.56, -h * 0.37, w * 0.18);
    hg.addColorStop(0, 'rgba(255,244,185,0.42)');
    hg.addColorStop(1, 'rgba(255,244,185,0)');
    c.fillStyle = hg;
    c.fillRect(w * 0.44, -h * 0.54, w * 0.30, h * 0.34);
  }
  // Đèn hậu đỏ + xi-nhan cam
  c.fillStyle = '#d63e38';
  rr(c, -w * 0.492, -h * 0.44, w * 0.052, h * 0.085, 3); c.fill();
  c.fillStyle = '#f2a43b';
  rr(c, -w * 0.492, -h * 0.355, w * 0.044, h * 0.035, 2); c.fill();

  // Viền chắn bùn nổi trên 2 hốc bánh + 2 bánh 5 chấu
  for (const wx of [-w * 0.29, w * 0.30]) {
    c.strokeStyle = shadeHex(bodyCol, 0.16);
    c.lineWidth = Math.max(2, h * 0.022);
    c.beginPath(); c.arc(wx, wheelY - wr * 0.05, wr * 1.24, Math.PI * 1.06, Math.PI * 1.94); c.stroke();
    wheel25D(c, wx, wheelY, wr, { rimCol, wheelSpin });
  }
}

function drawBusSide(c, w, h, { col = '#e6b235', dir = 1, glass = '#8eb8d9', rimCol = '#d8dee8', route = '42' } = {}) {
  const wr = h * 0.18;
  const wheelY = -wr * 0.92;
  groundShadow(c, 0, h * 0.03, w * 0.52, h * 0.09, 0.28);

  // Thân xe buýt hộp bo góc khí động học
  const body = new Path2D();
  body.moveTo(-w * 0.48, -h * 0.14);
  body.lineTo(-w * 0.48, -h * 0.88);
  body.quadraticCurveTo(-w * 0.48, -h * 0.95, -w * 0.42, -h * 0.95);
  body.lineTo(w * 0.41, -h * 0.95);
  body.quadraticCurveTo(w * 0.47, -h * 0.94, w * 0.49, -h * 0.62);
  body.lineTo(w * 0.49, -h * 0.14);
  body.closePath();

  const bg = c.createLinearGradient(0, -h * 0.95, 0, -h * 0.14);
  bg.addColorStop(0, shadeHex(col, 0.20));
  bg.addColorStop(0.55, col);
  bg.addColorStop(1, shadeHex(col, -0.24));
  c.fillStyle = bg; c.fill(body);

  // Điều hòa trên nóc xe buýt
  c.fillStyle = shadeHex(col, -0.12);
  rr(c, -w * 0.24, -h * 1.01, w * 0.42, h * 0.07, 6); c.fill();

  // Sọc trang trí ngang thân & cản dưới
  c.save(); c.clip(body);
  c.fillStyle = shadeHex(col, -0.35);
  c.fillRect(-w * 0.50, -h * 0.44, w * 1.00, h * 0.055);
  c.fillStyle = '#242936';
  c.fillRect(-w * 0.50, -h * 0.21, w * 1.00, h * 0.09);
  c.restore();

  // Dãy 5 cửa sổ khách + cửa lên xuống trước + kính lái
  const winY = -h * 0.84, winH = h * 0.34;
  c.fillStyle = '#1f2533';
  rr(c, -w * 0.44, winY - 3, w * 0.88, winH + 6, 6); c.fill();
  for (let i = 0; i < 5; i++) {
    const wx = -w * 0.43 + i * (w * 0.145);
    c.fillStyle = glass;
    rr(c, wx, winY, w * 0.132, winH, 4); c.fill();
    c.save(); rr(c, wx, winY, w * 0.132, winH, 4); c.clip();
    drawGlassGloss(c, wx, winY, w * 0.132, winH);
    c.restore();
  }
  // Cửa lên xuống 2 cánh kính dài
  c.fillStyle = '#252c3b';
  rr(c, w * 0.31, winY, w * 0.085, h * 0.65, 4); c.fill();
  c.fillStyle = glass;
  rr(c, w * 0.318, winY + 4, w * 0.032, h * 0.56, 3); c.fill();
  rr(c, w * 0.356, winY + 4, w * 0.032, h * 0.56, 3); c.fill();
  // Kính lái phía mũi xe + bảng số tuyến LED
  c.fillStyle = glass;
  rr(c, w * 0.41, winY, w * 0.072, winH * 1.06, 4); c.fill();
  c.fillStyle = '#191d26';
  rr(c, w * 0.38, -h * 0.92, w * 0.085, h * 0.065, 3); c.fill();
  c.save();
  c.translate(w * 0.422, -h * 0.87);
  c.scale(dir, 1);
  c.fillStyle = '#ffbe42';
  c.font = `800 ${Math.max(8, Math.round(h * 0.05))}px sans-serif`;
  c.textAlign = 'center';
  c.fillText(route, 0, 0);
  c.restore();

  // Gương chiếu hậu xe buýt vươn ra trước + đèn pha/hậu
  c.strokeStyle = '#222630'; c.lineWidth = Math.max(2, h * 0.018);
  c.beginPath(); c.moveTo(w * 0.46, -h * 0.72); c.lineTo(w * 0.515, -h * 0.72); c.lineTo(w * 0.515, -h * 0.62); c.stroke();
  c.fillStyle = '#1f2430'; rr(c, w * 0.50, -h * 0.74, w * 0.028, h * 0.13, 3); c.fill();
  c.fillStyle = '#fff4ba'; rr(c, w * 0.455, -h * 0.34, w * 0.038, h * 0.085, 3); c.fill();
  c.fillStyle = '#d63e38'; rr(c, -w * 0.485, -h * 0.36, w * 0.032, h * 0.11, 3); c.fill();

  for (const wx of [-w * 0.30, w * 0.25]) wheel25D(c, wx, wheelY, wr, { rimCol });
}

function drawTruckSide(c, w, h, { col = '#3c6b8f', cargoCol = '#eceff5', glass = '#8eb8d9', rimCol = '#d8dee8' } = {}) {
  const wr = h * 0.185;
  const wheelY = -wr * 0.92;
  groundShadow(c, 0, h * 0.03, w * 0.52, h * 0.09, 0.28);

  // Thùng hàng khối hộp phía sau có gân đứng
  const cg = c.createLinearGradient(0, -h * 0.96, 0, -h * 0.24);
  cg.addColorStop(0, shadeHex(cargoCol, 0.08));
  cg.addColorStop(0.7, cargoCol);
  cg.addColorStop(1, shadeHex(cargoCol, -0.16));
  c.fillStyle = cg;
  rr(c, -w * 0.49, -h * 0.96, w * 0.64, h * 0.72, 6); c.fill();
  // Sọc trang trí & gân thùng
  c.fillStyle = col;
  c.fillRect(-w * 0.49, -h * 0.52, w * 0.64, h * 0.08);
  c.strokeStyle = 'rgba(0,0,0,0.09)'; c.lineWidth = Math.max(1.2, w * 0.005);
  for (let gx = -w * 0.42; gx < w * 0.12; gx += w * 0.08) {
    c.beginPath(); c.moveTo(gx, -h * 0.94); c.lineTo(gx, -h * 0.26); c.stroke();
  }
  // Khung gầm sắt tối dưới thùng
  c.fillStyle = '#252a36';
  c.fillRect(-w * 0.48, -h * 0.25, w * 0.95, h * 0.10);

  // Cabin đầu xe tải
  const cab = new Path2D();
  cab.moveTo(w * 0.17, -h * 0.16);
  cab.lineTo(w * 0.17, -h * 0.84);
  cab.lineTo(w * 0.37, -h * 0.84);
  cab.quadraticCurveTo(w * 0.44, -h * 0.82, w * 0.48, -h * 0.54);
  cab.lineTo(w * 0.49, -h * 0.16);
  cab.closePath();
  const cbg = c.createLinearGradient(0, -h * 0.84, 0, -h * 0.16);
  cbg.addColorStop(0, shadeHex(col, 0.20));
  cbg.addColorStop(0.6, col);
  cbg.addColorStop(1, shadeHex(col, -0.25));
  c.fillStyle = cbg; c.fill(cab);

  // Kính cabin + phản chiếu
  const cw = new Path2D();
  cw.moveTo(w * 0.22, -h * 0.54);
  cw.lineTo(w * 0.22, -h * 0.78);
  cw.lineTo(w * 0.37, -h * 0.78);
  cw.lineTo(w * 0.44, -h * 0.54);
  cw.closePath();
  c.fillStyle = glass; c.fill(cw);
  c.save(); c.clip(cw); drawGlassGloss(c, w * 0.20, -h * 0.78, w * 0.26, h * 0.26); c.restore();

  // Đèn pha & cản trước
  c.fillStyle = '#fff4ba'; rr(c, w * 0.445, -h * 0.35, w * 0.045, h * 0.09, 3); c.fill();
  c.fillStyle = '#d63e38'; rr(c, -w * 0.495, -h * 0.32, w * 0.025, h * 0.08, 2); c.fill();
  for (const wx of [-w * 0.28, w * 0.32]) wheel25D(c, wx, wheelY, wr, { rimCol });
}

function drawBikeSide(c, w, h, { col = '#d9534f' } = {}) {
  const wr = h * 0.30;
  const wy = -wr * 0.98;
  groundShadow(c, 0, h * 0.03, w * 0.46, h * 0.07, 0.22);
  // 2 bánh xe có nan hoa
  for (const wx of [-w * 0.31, w * 0.31]) {
    c.strokeStyle = '#222630'; c.lineWidth = Math.max(4, h * 0.065);
    c.beginPath(); c.arc(wx, wy, wr, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#cfd5df'; c.lineWidth = Math.max(1.2, h * 0.015);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * wr * 0.92, wy + Math.sin(a) * wr * 0.92); c.stroke();
    }
    c.fillStyle = '#474f5e'; ell(c, wx, wy, wr * 0.14, wr * 0.14); c.fill();
  }
  // Khung sườn hình thoi chuẩn xe đạp
  c.strokeStyle = col; c.lineWidth = Math.max(3.5, h * 0.055); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-w * 0.31, wy); c.lineTo(-w * 0.02, wy); c.lineTo(w * 0.18, -h * 0.66); c.lineTo(-w * 0.14, -h * 0.66); c.closePath();
  c.moveTo(-w * 0.02, wy); c.lineTo(-w * 0.17, -h * 0.78);
  c.moveTo(w * 0.31, wy); c.lineTo(w * 0.15, -h * 0.86);
  c.stroke();
  // Ghi-đông & yên xe
  c.strokeStyle = '#2a2f3b'; c.lineWidth = Math.max(3, h * 0.045);
  c.beginPath(); c.moveTo(w * 0.15, -h * 0.86); c.lineTo(w * 0.24, -h * 0.88); c.stroke();
  c.fillStyle = '#242833'; rr(c, -w * 0.24, -h * 0.82, w * 0.15, h * 0.075, 4); c.fill();
  // Đĩa xích giữa
  c.fillStyle = '#5a6273'; ell(c, -w * 0.02, wy, wr * 0.28, wr * 0.28); c.fill();
}

function drawCarFrontRear(c, w, h, { type = 'sedan', view = 'front', col = '#355c7d', glass = '#8eb8d9', lights = true, route = '42' } = {}) {
  // Góc trực diện ('front') hoặc đuôi xe ('rear') — bắt buộc dùng cho đường 1 điểm tụ (Crosswalk / Highway)
  const isFront = view === 'front';
  const isBus = type === 'bus';
  const isSUV = type === 'suv' || type === 'truck';
  const isTaxi = type === 'taxi';
  const bodyCol = isTaxi ? '#eab32e' : col;
  const topW = isBus ? w * 0.88 : (isSUV ? w * 0.74 : w * 0.66);
  const topY = isBus ? -h * 0.96 : (isSUV ? -h * 0.92 : -h * 0.86);
  const beltY = isBus ? -h * 0.44 : -h * 0.50;

  groundShadow(c, 0, h * 0.02, w * 0.54, h * 0.10, 0.30);

  // 2 bánh xe chạm mặt đường 2 bên
  c.fillStyle = '#1b1f29';
  rr(c, -w * 0.45, -h * 0.26, w * 0.17, h * 0.26, 6); c.fill();
  rr(c, w * 0.28, -h * 0.26, w * 0.17, h * 0.26, 6); c.fill();

  // Phần cabin trên (hình thang bo tròn)
  const cab = new Path2D();
  cab.moveTo(-w * 0.44, beltY);
  cab.lineTo(-topW * 0.5, topY + h * 0.06);
  cab.quadraticCurveTo(-topW * 0.48, topY, -topW * 0.36, topY);
  cab.lineTo(topW * 0.36, topY);
  cab.quadraticCurveTo(topW * 0.48, topY, topW * 0.5, topY + h * 0.06);
  cab.lineTo(w * 0.44, beltY);
  cab.closePath();

  const cg = c.createLinearGradient(0, topY, 0, -h * 0.12);
  cg.addColorStop(0, shadeHex(bodyCol, 0.22));
  cg.addColorStop(0.55, bodyCol);
  cg.addColorStop(1, shadeHex(bodyCol, -0.24));
  c.fillStyle = cg; c.fill(cab);

  // 2 gương chiếu hậu nhô 2 bên
  c.fillStyle = shadeHex(bodyCol, -0.14);
  rr(c, -w * 0.54, beltY - h * 0.10, w * 0.11, h * 0.09, 4); c.fill();
  rr(c, w * 0.43, beltY - h * 0.10, w * 0.11, h * 0.09, 4); c.fill();

  // Hộp đèn TAXI trên nóc
  if (isTaxi) {
    c.fillStyle = '#242833'; rr(c, -w * 0.16, topY - h * 0.08, w * 0.32, h * 0.09, 4); c.fill();
    c.fillStyle = '#fff3b8'; rr(c, -w * 0.14, topY - h * 0.07, w * 0.28, h * 0.07, 3); c.fill();
  }

  // Kính lái / kính hậu hình thang + phản chiếu 45°
  const ws = new Path2D();
  ws.moveTo(-w * 0.37, beltY - h * 0.03);
  ws.lineTo(-topW * 0.42, topY + h * 0.07);
  ws.lineTo(topW * 0.42, topY + h * 0.07);
  ws.lineTo(w * 0.37, beltY - h * 0.03);
  ws.closePath();
  c.fillStyle = '#1e2430'; c.strokeStyle = '#1e2430'; c.lineWidth = Math.max(2, h * 0.02); c.stroke(ws);
  const wg = c.createLinearGradient(0, topY, 0, beltY);
  wg.addColorStop(0, shadeHex(glass, -0.14));
  wg.addColorStop(1, shadeHex(glass, 0.16));
  c.fillStyle = wg; c.fill(ws);
  c.save(); c.clip(ws);
  drawGlassGloss(c, -w * 0.38, topY + h * 0.05, w * 0.76, beltY - topY);
  if (isBus && isFront) {
    c.fillStyle = '#191d26'; c.fillRect(-topW * 0.36, topY + h * 0.08, topW * 0.72, h * 0.10);
    c.fillStyle = '#ffbe42'; c.font = `900 ${Math.max(9, Math.round(h * 0.075))}px sans-serif`;
    c.textAlign = 'center'; c.fillText(`BUS ${route}`, 0, topY + h * 0.155);
  }
  c.restore();

  // Thân dưới & cản trước/sau
  c.fillStyle = cg;
  rr(c, -w * 0.47, beltY - h * 0.02, w * 0.94, h * 0.39, 10); c.fill();
  // Highlight nắp capo / cốp
  c.fillStyle = 'rgba(255,255,255,0.16)';
  rr(c, -w * 0.36, beltY, w * 0.72, h * 0.055, 4); c.fill();
  // Cản nhựa tối dưới cùng
  c.fillStyle = '#232834';
  rr(c, -w * 0.48, -h * 0.20, w * 0.96, h * 0.10, 5); c.fill();

  if (isFront) {
    // Lưới tản nhiệt nhiều nan ngang + logo
    c.fillStyle = '#1f2430';
    rr(c, -w * 0.22, -h * 0.38, w * 0.44, h * 0.14, 5); c.fill();
    c.strokeStyle = '#525b6e'; c.lineWidth = Math.max(1.2, h * 0.015);
    for (let gy = -h * 0.35; gy <= -h * 0.26; gy += h * 0.036) {
      c.beginPath(); c.moveTo(-w * 0.19, gy); c.lineTo(w * 0.19, gy); c.stroke();
    }
    c.fillStyle = '#dce2ec'; ell(c, 0, -h * 0.31, w * 0.035, h * 0.035); c.fill();
    // 2 đèn pha 2 bên + quầng sáng
    for (const sx of [-1, 1]) {
      const lx = sx < 0 ? -w * 0.43 : w * 0.25;
      c.fillStyle = lights ? '#fff6bd' : '#cfd6e0';
      rr(c, lx, -h * 0.41, w * 0.18, h * 0.10, 4); c.fill();
      if (lights) {
        const lg = c.createRadialGradient(lx + w * 0.09, -h * 0.36, 2, lx + w * 0.09, -h * 0.36, w * 0.18);
        lg.addColorStop(0, 'rgba(255,244,185,0.45)'); lg.addColorStop(1, 'rgba(255,244,185,0)');
        c.fillStyle = lg; ell(c, lx + w * 0.09, -h * 0.36, w * 0.18, h * 0.16); c.fill();
      }
    }
  } else {
    // Đuôi xe: 2 cụm đèn hậu đỏ LED + thanh nối + 2 ống xả
    for (const sx of [-1, 1]) {
      const lx = sx < 0 ? -w * 0.43 : w * 0.24;
      c.fillStyle = '#d93d38';
      rr(c, lx, -h * 0.42, w * 0.19, h * 0.11, 4); c.fill();
      c.fillStyle = '#ff9a7a';
      rr(c, lx + w * 0.03, -h * 0.39, w * 0.13, h * 0.032, 2); c.fill();
      c.fillStyle = '#8b94a6';
      ell(c, sx * w * 0.32, -h * 0.14, w * 0.035, h * 0.028); c.fill();
    }
  }
  // Biển số xe trắng ở giữa
  c.fillStyle = '#f2f4f8';
  rr(c, -w * 0.12, -h * 0.26, w * 0.24, h * 0.08, 3); c.fill();
  c.fillStyle = '#2d3442';
  c.fillRect(-w * 0.08, -h * 0.228, w * 0.16, h * 0.018);
}

function drawVehicle(c, x, y, w, h, opts = {}) {
  const { type = 'sedan', view = 'side', dir = 1 } = opts;
  c.save();
  c.translate(x, y);
  if (view === 'side') {
    c.scale(dir, 1);
    if (type === 'bus') drawBusSide(c, w, h, opts);
    else if (type === 'truck') drawTruckSide(c, w, h, opts);
    else if (type === 'bike') drawBikeSide(c, w, h, opts);
    else drawCarSide(c, w, h, opts);
  } else {
    drawCarFrontRear(c, w, h, opts);
  }
  c.restore();
}

const sedan25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'sedan' });
const suv25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'suv' });
const taxi25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'taxi' });
const bus25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'bus' });
const truck25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'truck' });
const bike25D = (c, x, y, w, h, opts = {}) => drawVehicle(c, x, y, w, h, { ...opts, type: 'bike' });

export { drawVehicle, wheel25D, sedan25D, suv25D, taxi25D, bus25D, truck25D, bike25D };
