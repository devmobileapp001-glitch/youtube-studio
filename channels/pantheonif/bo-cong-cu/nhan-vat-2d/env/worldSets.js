// worldSets.js — 6 bối cảnh mở rộng: Thư viện, Thành phố, Đường đi/Xe cộ, Sông/Cầu, Biển & Quầy thu ngân siêu thị
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import {
  wallBanded, floorGrid, windowGlass, car3D, godRays, wallClock,
  cameraDOF, castGroundShadow, ambientOcclusion, vignette,
} from './scene2d.js';
import { drawSkyClouds } from './exteriors.js';

function drawLibrary(c, W = 1920, H = 1080, { floorY = 785 } = {}) {
  // Thư viện chi tiết cao: kệ sách 5 tầng 2 bên, cửa sổ cao hắt godRays, bàn đọc đèn xanh cổ điển, biển QUIET ZONE
  wallBanded(c, 0, 0, W, floorY, { topCol: '#e3d9c8', botCol: '#9c7e60', split: .72, baseCol: '#694e38' });
  ambientOcclusion(c, 0, 0, W, 36, { dir: 'down', alpha: .14 });
  const fg = c.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#8c694a'); fg.addColorStop(1, '#a8815e');
  c.fillStyle = fg; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: 'rgba(40,24,12,.14)' });
  // 2 cửa sổ cao giữa tường + godRays
  for (const wx of [700, 1020]) {
    windowGlass(c, wx, 110, 210, 420, { tint: 'rgba(175,215,240,.42)', r: 8 });
    c.strokeStyle = '#6e5038'; c.lineWidth = 8; c.strokeRect(wx, 110, 210, 420);
  }
  godRays(c, [[700, 530, 910, 530, 1080, H, 760, H], [1020, 530, 1230, 530, 1440, H, 1100, H]], 'rgba(255,235,190,.10)');
  // 2 hệ kệ sách cao 5 tầng đầy sách nhiều màu hai bên
  const bookCols = ['#b8433b', '#3a668c', '#4b7d54', '#d9a441', '#754e82', '#c96f3b', '#4d5d73'];
  for (const sx of [60, 1340]) {
    c.fillStyle = '#6e4e35'; c.fillRect(sx, 110, 520, floorY - 110);
    for (let r = 0; r < 5; r++) {
      const sy = 225 + r * 112;
      c.fillStyle = '#4f3624'; c.fillRect(sx + 14, sy - 92, 492, 92);
      for (let bx = sx + 22, k = 0; bx < sx + 485; bx += 22 + (k % 3) * 6, k++) {
        const bw = 18 + (k % 2) * 5, bh = 62 + ((r * 7 + k * 5) % 24);
        c.fillStyle = bookCols[(r * 5 + k * 3) % bookCols.length];
        c.fillRect(bx, sy - bh, bw, bh);
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(bx + 3, sy - bh + 10, bw - 6, 4);
      }
      c.fillStyle = '#8a6445'; c.fillRect(sx + 8, sy, 504, 14);
    }
  }
  // Biển treo QUIET ZONE + đồng hồ
  c.fillStyle = '#2d4a3e'; rr(c, 770, 34, 380, 54, 8); c.fill();
  c.fillStyle = '#f2e8d5'; c.font = '800 24px sans-serif'; c.textAlign = 'center'; c.fillText('LIBRARY · QUIET ZONE', 960, 69);
  wallClock(c, 960, 175, 42, { frameCol: '#694e38', hour: 2, min: 30 });
  // Bàn đọc sách dài 2.5D + 2 đèn bàn xanh cổ điển
  castGroundShadow(c, 960, floorY + 75, 440, 26, 0, .24);
  c.fillStyle = '#735036'; c.fillRect(580, 745, 760, 42);
  c.fillStyle = '#9c7250';
  c.beginPath(); c.moveTo(580, 745); c.lineTo(630, 705); c.lineTo(1290, 705); c.lineTo(1340, 745); c.closePath(); c.fill();
  for (const lx of [760, 1160]) {
    c.fillStyle = '#c49d4b'; c.fillRect(lx - 6, 655, 12, 52);
    c.fillStyle = '#2d7a58'; rr(c, lx - 34, 632, 68, 28, 8); c.fill();
  }
  vignette(c, W, H, .22);
}

function drawCityDowntown(c, W = 1920, H = 1080, { night = false } = {}) {
  // Thành phố hiện đại: 2 lớp skyline tòa nhà cao tầng, vỉa hè, đèn đường, vạch sang đường & xe hơi
  const hz = 740;
  drawSkyClouds(c, W, H, { tod: night ? 'night' : 'day', horizonY: hz });
  // Lớp cao ốc xa (mờ khí quyển)
  c.fillStyle = night ? '#272c4a' : '#9eb3c9';
  for (const [bx, bw, bh] of [[40, 210, 420], [290, 180, 520], [540, 230, 390], [840, 190, 560], [1110, 240, 460], [1420, 200, 530], [1690, 210, 410]]) {
    c.fillRect(bx, hz - bh, bw, bh);
  }
  // Lớp tòa nhà gần có cửa sổ chi tiết
  const bCols = night ? ['#1d2138', '#242945', '#2a2f4d'] : ['#6c7d91', '#8291a3', '#758294'];
  for (const [i, bx, bw, bh] of [[0, 0, 290, 380], [1, 320, 310, 460], [2, 680, 270, 340], [3, 1020, 340, 490], [4, 1410, 280, 390], [5, 1710, 210, 430]]) {
    c.fillStyle = bCols[i % bCols.length]; c.fillRect(bx, hz - bh, bw, bh);
    for (let wy = hz - bh + 28; wy < hz - 70; wy += 44) {
      for (let wx = bx + 24; wx < bx + bw - 34; wx += 42) {
        const lit = night ? ((wx * 7 + wy * 3) % 5 !== 0) : true;
        c.fillStyle = night ? (lit ? '#f5d47a' : '#141729') : 'rgba(210,232,248,.55)';
        c.fillRect(wx, wy, 24, 28);
      }
    }
  }
  // Vỉa hè + đường phố nhựa + vạch sang đường + đèn đường + 2 xe hơi
  c.fillStyle = night ? '#484d5e' : '#c7cbd1'; c.fillRect(0, hz, W, 62);
  c.fillStyle = night ? '#272b36' : '#525866'; c.fillRect(0, hz + 62, W, H - hz - 62);
  c.fillStyle = '#e8ecf2';
  for (let y = hz + 82; y < H - 30; y += 44) c.fillRect(820, y, 280, 22);
  // Cột đèn đường + quầng sáng
  for (const px of [340, 1520]) {
    c.fillStyle = '#363b47'; c.fillRect(px, 380, 12, hz - 365); c.fillRect(px, 380, 75, 10);
    if (night) {
      const g = c.createRadialGradient(px + 65, 395, 6, px + 65, 395, 160);
      g.addColorStop(0, 'rgba(255,230,155,.55)'); g.addColorStop(1, 'rgba(255,230,155,0)');
      c.fillStyle = g; c.fillRect(px - 95, 235, 320, 320);
    }
  }
  car3D(c, 420, hz + 185, 360, 155, { col: '#c94b42', dir: 1 });
  car3D(c, 1500, hz + 150, 320, 140, { col: '#3b668c', dir: -1 });
  vignette(c, W, H, night ? .36 : .18);
}

function drawCrosswalkStreet(c, W = 1920, H = 1080) {
  // Đường đi & ngã tư 1 điểm tụ: 2 dãy nhà phố + cây xanh + đèn giao thông + vạch ngựa vằn + xe buýt/xe hơi
  const hz = 540, vpX = W * .5;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });
  // 2 dãy mặt tiền cửa hàng chạy tụ 2 bên
  c.fillStyle = '#d4b89c'; c.beginPath(); c.moveTo(0, 180); c.lineTo(680, hz - 60); c.lineTo(680, hz + 40); c.lineTo(0, 820); c.closePath(); c.fill();
  c.fillStyle = '#b8c4d4'; c.beginPath(); c.moveTo(W, 180); c.lineTo(1240, hz - 60); c.lineTo(1240, hz + 40); c.lineTo(W, 820); c.closePath(); c.fill();
  // Đường nhựa 1 điểm tụ + vỉa hè 2 bên + vạch ngựa vằn tiền cảnh
  c.fillStyle = '#c4c7cc'; c.fillRect(0, hz, W, H - hz);
  c.fillStyle = '#4e5461';
  c.beginPath(); c.moveTo(vpX - 140, hz); c.lineTo(vpX + 140, hz); c.lineTo(W - 140, H); c.lineTo(140, H); c.closePath(); c.fill();
  c.strokeStyle = '#e8c848'; c.lineWidth = 6; c.setLineDash([28, 22]);
  c.beginPath(); c.moveTo(vpX, hz); c.lineTo(vpX, H); c.stroke(); c.setLineDash([]);
  // Vạch sang đường ngựa vằn tiền cảnh
  c.fillStyle = 'rgba(245,247,250,.85)';
  for (let x = 280; x < W - 320; x += 130) c.fillRect(x, 895, 76, 120);
  // Đèn giao thông bên phải + xe hơi chạy trên đường
  c.fillStyle = '#2d323d'; c.fillRect(1610, 310, 14, 520);
  rr(c, 1582, 310, 70, 170, 10); c.fill();
  for (const [cy, col] of [[345, '#e0483e'], [395, '#594b28'], [445, '#48d678']]) { c.fillStyle = col; ell(c, 1617, cy, 18, 18); c.fill(); }
  car3D(c, 740, 795, 290, 130, { col: '#e0a23b', dir: 1 });
  car3D(c, 1240, 730, 230, 105, { col: '#4a7096', dir: -1 });
  vignette(c, W, H, .18);
}

function drawRiverBridge(c, W = 1920, H = 1080, { sunset = false } = {}) {
  // Sông & Cầu vòm bắc ngang sông + xe chạy trên cầu + lối đi bộ ven sông
  const hz = 520;
  drawSkyClouds(c, W, H, { tod: sunset ? 'sunset' : 'day', horizonY: hz });
  // Bờ cây xa
  c.fillStyle = sunset ? '#54425c' : '#588c5a'; c.fillRect(0, hz - 35, W, 55);
  // Mặt sông xanh ngọc + gợn sóng lấp lánh
  const rg = c.createLinearGradient(0, hz, 0, 860);
  rg.addColorStop(0, sunset ? '#5e5a7a' : '#5ea6cc'); rg.addColorStop(1, sunset ? '#3d3e5e' : '#3a7ca6');
  c.fillStyle = rg; c.fillRect(0, hz, W, 340);
  c.fillStyle = 'rgba(255,255,255,.24)';
  for (let y = hz + 30; y < 830; y += 36) { rr(c, 180 + (y * 19) % 1100, y, 220, 5, 2); c.fill(); }
  // Cây cầu vòm bắc ngang sông + xe chạy trên cầu
  c.fillStyle = '#c4c8cf'; c.fillRect(0, 485, W, 42);
  c.strokeStyle = '#9aa3b0'; c.lineWidth = 14;
  for (const ax of [360, 960, 1560]) {
    c.beginPath(); c.arc(ax, 520, 240, Math.PI, 0); c.stroke();
    c.fillStyle = '#9aa3b0'; c.fillRect(ax - 255, 520, 30, 135);
  }
  car3D(c, 680, 488, 170, 76, { col: '#d9534f', dir: 1 });
  car3D(c, 1360, 488, 165, 74, { col: '#eef2f5', dir: -1 });
  // Lối đi bộ ven sông tiền cảnh + lan can
  c.fillStyle = '#b5b8bf'; c.fillRect(0, 845, W, H - 845);
  c.strokeStyle = '#474e5c'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(0, 785); c.lineTo(W, 785); c.stroke();
  for (let x = 80; x < W; x += 180) c.fillRect(x, 785, 8, 65);
  vignette(c, W, H, .18);
}

function drawTropicalBeach(c, W = 1920, H = 1080) {
  // Biển & Bãi cát ban ngày: biển 2 tầng, bọt sóng trắng, cát vàng, ô sọc đỏ-trắng & cây dừa
  const hz = 470;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });
  // Biển 2 tầng (xanh thẫm xa → xanh ngọc gần)
  const bg = c.createLinearGradient(0, hz, 0, 740);
  bg.addColorStop(0, '#2c7eb8'); bg.addColorStop(.65, '#46b5cc'); bg.addColorStop(1, '#85d9de');
  c.fillStyle = bg; c.fillRect(0, hz, W, 270);
  // Bãi cát vàng ấm + đường bọt sóng trắng uốn lượn
  c.fillStyle = '#edd5a6'; c.fillRect(0, 715, W, H - 715);
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.beginPath(); c.moveTo(0, 718);
  for (let x = 0; x <= W; x += 160) c.quadraticCurveTo(x + 80, 702 + (x % 320 ? 18 : -10), x + 160, 718);
  c.lineTo(W, 742); c.lineTo(0, 742); c.closePath(); c.fill();
  // Ô che nắng sọc đỏ-trắng bên trái + ghế tắm nắng
  castGroundShadow(c, 420, 910, 190, 28, 0, .18);
  c.fillStyle = '#d4c9b8'; c.fillRect(414, 620, 12, 285);
  c.fillStyle = '#d94c48';
  c.beginPath(); c.arc(420, 655, 195, Math.PI, 0); c.closePath(); c.fill();
  c.fillStyle = '#faf8f5';
  c.beginPath(); c.moveTo(420, 460); c.lineTo(355, 655); c.lineTo(485, 655); c.closePath(); c.fill();
  // Cây dừa nghiêng bên phải
  c.strokeStyle = '#7d5a3c'; c.lineWidth = 34; c.lineCap = 'round';
  c.beginPath(); c.moveTo(1820, 960); c.quadraticCurveTo(1710, 640, 1620, 340); c.stroke();
  c.fillStyle = '#488a45';
  for (const ang of [-2.4, -1.6, -.6, .2, 1.1]) {
    c.save(); c.translate(1620, 340); c.rotate(ang);
    ell(c, 115, 0, 125, 26); c.fill(); c.restore();
  }
  vignette(c, W, H, .14);
}

function drawSupermarketCheckout(c, W = 1920, H = 1080, { lane = 'LANE 4' } = {}) {
  // Quầy thu ngân siêu thị: hậu cảnh siêu thị mờ DOF + băng chuyền + máy POS + đèn số quầy + kệ kẹo
  const floorY = 790;
  cameraDOF(c, 3, gc => {
    gc.fillStyle = '#e6e8ec'; gc.fillRect(0, 0, W, floorY);
    const cols = ['#d95f59', '#f0b840', '#4a90d9', '#5fa35a'];
    for (let x = 80; x < W - 80; x += 260) {
      gc.fillStyle = '#cfd4dc'; gc.fillRect(x, 180, 210, 480);
      for (let r = 0; r < 4; r++) { gc.fillStyle = cols[(r + x) % cols.length]; gc.fillRect(x + 20, 220 + r * 95, 170, 52); }
    }
  });
  c.fillStyle = '#dfe2e6'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 4, col: 'rgba(60,70,85,.10)' });
  // Đèn số quầy treo cao
  c.fillStyle = '#5c6473'; c.fillRect(1280, 0, 12, 220);
  c.fillStyle = '#f2c844'; rr(c, 1190, 195, 190, 95, 12); c.fill();
  c.fillStyle = '#222630'; c.font = '900 36px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(lane, 1285, 255);
  // Quầy băng chuyền + màn hình POS + kệ kẹo nhỏ
  c.fillStyle = '#3b4a5e'; c.fillRect(260, 620, 1340, floorY - 620);
  c.fillStyle = '#232833'; c.fillRect(280, 595, 740, 32); // Băng chuyền đen
  c.fillStyle = '#c49b66'; rr(c, 420, 525, 110, 72, 6); c.fill(); // Hộp ngũ cốc trên băng chuyền
  c.fillStyle = '#d9534f'; rr(c, 580, 545, 76, 52, 6); c.fill();
  // Màn hình POS
  c.fillStyle = '#1b1f29'; rr(c, 1110, 445, 180, 125, 8); c.fill();
  c.fillStyle = '#8ec5e8'; rr(c, 1122, 457, 156, 95, 4); c.fill();
  c.fillStyle = '#363c4a'; c.fillRect(1185, 570, 30, 48);
  vignette(c, W, H, .18);
}

export { drawLibrary, drawCityDowntown, drawCrosswalkStreet, drawRiverBridge, drawTropicalBeach, drawSupermarketCheckout };
