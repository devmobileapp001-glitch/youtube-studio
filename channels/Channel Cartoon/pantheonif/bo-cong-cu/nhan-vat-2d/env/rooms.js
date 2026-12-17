// rooms.js — Bộ bối cảnh phòng hoàn thiện 18–22 chi tiết vi mô chuẩn 4 video mẫu (u5, mẫu 1)
import { rr, ell, shadeHex } from '../core/canvas.js';
import {
  wallBanded, floorGrid, floorReflection, rugPerspective, doorwayLight,
  curtainWindow, windowGlass, wallArt, wallClock, wallSwitch, plantPot,
  shakerCabinet, backsplashTiles, wallShelfProps, ambientOcclusion, castGroundShadow, vignette,
} from './scene2d.js';

function drawKitchenRoom(c, W = 1920, H = 1080, {
  floorY = 790,
  wallTop = '#ede6dc',
  wallBot = '#c4ae95',
  cabCol = '#2d5c46',
  floorCol = '#a38060',
  timeText = '7:44',
  night = false,
} = {}) {
  // 1. Tường phân dải + gạch ốp backsplash (vùng tường giữa tủ trên & mặt đá)
  wallBanded(c, 0, 0, W, floorY, { topCol: wallTop, botCol: wallBot, split: .62, baseCol: '#6e5642' });
  backsplashTiles(c, 110, 320, 1260, 210, { tile: 34, accentCol: '#d98c5f', seed: 3 });
  ambientOcclusion(c, 0, 0, W, 36, { dir: 'down', alpha: .12 });

  // 2. Sàn gỗ phối cảnh + thảm bếp nhỏ + bóng tiếp xúc chân tường
  const fg = c.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, shadeHex(floorCol, -.10)); fg.addColorStop(1, shadeHex(floorCol, .06));
  c.fillStyle = fg; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .52, cols: 10, rows: 5, col: 'rgba(42,28,16,.12)' });
  ambientOcclusion(c, 0, floorY, W, 28, { dir: 'down', alpha: .20 });
  rugPerspective(c, 420, floorY + 26, 260, 360, 90, { col: '#5a4e6b', borderCol: '#383047', diamondCol: '#8a7ca0', fringe: false });

  // 3. Tủ bếp trên & dưới kiểu Shaker + bóng AO dưới gầm tủ trên
  shakerCabinet(c, 90, 40, 310, 270, { col: cabCol, doors: 2, isUpper: true, hasCounter: false });
  ambientOcclusion(c, 90, 310, 310, 22, { dir: 'down', alpha: .16 });
  shakerCabinet(c, 740, 40, 370, 270, { col: cabCol, doors: 2, isUpper: true, hasCounter: false });
  ambientOcclusion(c, 740, 310, 370, 22, { dir: 'down', alpha: .16 });

  // 4. Máy hút mùi inox (hình thang 2 tông)
  c.fillStyle = '#c5ccd4'; c.fillRect(525, 0, 90, 155);
  c.fillStyle = '#d4dae0';
  c.beginPath(); c.moveTo(525, 155); c.lineTo(615, 155); c.lineTo(715, 250); c.lineTo(425, 250); c.closePath(); c.fill();
  c.fillStyle = '#9aa3ad'; c.fillRect(425, 250, 290, 14);

  // 5. Tủ bếp dưới 2 bên bếp nấu + tủ lạnh bên phải
  shakerCabinet(c, 90, 515, 320, floorY - 515, { col: cabCol, doors: 2, isUpper: false, hasCounter: true });
  shakerCabinet(c, 730, 515, 620, floorY - 515, { col: cabCol, doors: 3, isUpper: false, hasCounter: true });
  ambientOcclusion(c, 90, floorY - 8, 1260, 18, { dir: 'down', alpha: .22 });

  // 6. Bếp lò (Stove) + mặt đồng hồ LED + ấm nước đỏ + cửa lò nướng kính 45°
  c.fillStyle = '#ebe4d8'; c.fillRect(410, 510, 320, floorY - 510);
  c.fillStyle = '#262b33'; rr(c, 425, 474, 290, 40, 4); c.fill();
  c.fillStyle = '#182420'; rr(c, 520, 480, 100, 26, 3); c.fill();
  c.fillStyle = '#6cf0a8'; c.font = '700 18px monospace'; c.textAlign = 'center'; c.fillText(timeText, 570, 499);
  for (const kx of [458, 512, 628, 682]) { c.fillStyle = '#737982'; ell(c, kx, 536, 9, 9); c.fill(); }
  c.fillStyle = '#232830'; rr(c, 444, 576, 252, 165, 8); c.fill();
  windowGlass(c, 456, 588, 228, 140, { tint: 'rgba(60,72,88,.35)', streak: 'rgba(255,255,255,.14)', r: 4 });
  c.fillStyle = '#b9c0c9'; rr(c, 472, 560, 196, 10, 4); c.fill();
  // Ấm đun nước đỏ trên bếp
  c.fillStyle = '#d9534f';
  c.beginPath(); c.arc(496, 496, 34, Math.PI, 0); c.closePath(); c.fill();
  c.strokeStyle = '#333842'; c.lineWidth = 5; c.beginPath(); c.arc(496, 470, 22, Math.PI * 1.1, Math.PI * 1.9); c.stroke();

  // 7. Đạo cụ mặt bàn bếp: giá treo muôi xẻng, hộp đồ gốm, thớt gỗ, giá dao, lò vi sóng LED
  c.fillStyle = '#7c6552'; c.fillRect(145, 395, 190, 6);
  for (const [ux, uh] of [[175, 58], [218, 66], [262, 54], [304, 62]]) {
    c.fillStyle = '#9aa2ad'; c.fillRect(ux, 401, 5, uh);
    ell(c, ux + 2.5, 401 + uh, 9, 12); c.fill();
  }
  c.fillStyle = '#d8a675'; rr(c, 810, 392, 108, 124, 10); c.fill(); // Thớt gỗ tựa tường
  c.fillStyle = '#78563c'; rr(c, 945, 435, 62, 82, 6); c.fill();    // Khối cắm dao
  // Lò vi sóng + đồng hồ LED + bàn phím 3x3
  c.fillStyle = '#4a525e'; rr(c, 1040, 398, 240, 118, 8); c.fill();
  c.fillStyle = '#1f252e'; rr(c, 1054, 412, 146, 90, 4); c.fill();
  windowGlass(c, 1054, 412, 146, 90, { tint: 'rgba(120,140,165,.12)', streak: 'rgba(255,255,255,.14)', r: 4 });
  c.fillStyle = '#14261e'; rr(c, 1212, 412, 56, 24, 3); c.fill();
  c.fillStyle = '#6cf0a8'; c.font = '700 14px monospace'; c.fillText(timeText, 1240, 429);
  c.fillStyle = '#8b95a3';
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) c.fillRect(1214 + k * 18, 444 + r * 14, 12, 9);

  // 8. Kệ nổi treo tường + 4 cốc màu + đồng hồ + công tắc tường + cửa sổ rèm buộc đai
  wallShelfProps(c, 1140, 295, 220, { seed: 2 });
  wallClock(c, 1420, 165, 42, { hour: 7, min: 44 });
  wallSwitch(c, 1425, 440);
  curtainWindow(c, 1510, 150, 320, 340, { curtainCol: '#c99342', night });
  plantPot(c, 1670, 504, .34, { potCol: '#d96b52', bandCol: '#f2e8dc' }); // Chậu cây nhỏ trên bậu cửa sổ
  vignette(c, W, H, .22);
}

function drawLivingRoom(c, W = 1920, H = 1080, {
  floorY = 790,
  wallTop = '#e3dcd2',
  wallBot = '#a8927c',
  sofaCol = '#3b6e58',
  floorCol = '#b5906b',
  night = false,
} = {}) {
  // 1. Tường phân dải sọc mờ + bóng AO trần & chân tường
  wallBanded(c, 0, 0, W, floorY, { topCol: wallTop, botCol: wallBot, split: .64, stripes: 30, baseCol: '#705845' });
  ambientOcclusion(c, 0, 0, W, 38, { dir: 'down', alpha: .12 });

  // 2. Sàn gỗ phối cảnh + phản chiếu nhẹ + thảm hình thang tua rua
  const fg = c.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, shadeHex(floorCol, -.09)); fg.addColorStop(1, shadeHex(floorCol, .06));
  c.fillStyle = fg; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: 'rgba(45,30,16,.11)' });
  ambientOcclusion(c, 0, floorY, W, 26, { dir: 'down', alpha: .20 });
  rugPerspective(c, W * .52, 825, 760, 1160, 220, { col: '#e3d6c3', borderCol: '#2e5947', diamondCol: '#bd7c46', fringe: true });

  // 3. Cửa mở hé lộ hành lang sáng + công tắc tường + cửa sổ rèm buộc đai
  doorwayLight(c, 85, 225, 200, floorY - 225, { openRatio: .48, beamLen: 210 });
  wallSwitch(c, 315, 470);
  curtainWindow(c, 1390, 145, 360, 355, { curtainCol: '#b87742', night });

  // 4. Bộ 3 tranh bo viền dày + đồng hồ treo tường + kệ sách đứng bên phải
  wallArt(c, 580, 125, 285, 235, { kind: 'abstract', accentCol: '#e0a243' });
  wallArt(c, 905, 125, 165, 110, { kind: 'landscape', bgCol: '#38627a', accentCol: '#f2c14e' });
  wallArt(c, 905, 250, 165, 110, { kind: 'landscape', bgCol: '#2e5446', accentCol: '#e89548' });
  wallClock(c, 1235, 195, 44, { hour: 4, min: 15 });

  // 5. Đèn cây (Floor lamp) 3 chân gỗ + chao đèn ấm
  castGroundShadow(c, 1290, floorY + 12, 54, 12, 0, .18);
  c.strokeStyle = '#7d5c40'; c.lineWidth = 6;
  c.beginPath();
  c.moveTo(1290, 420); c.lineTo(1256, floorY + 10);
  c.moveTo(1290, 420); c.lineTo(1324, floorY + 10);
  c.moveTo(1290, 420); c.lineTo(1290, floorY + 8);
  c.stroke();
  c.fillStyle = '#f2eadc';
  c.beginPath(); c.moveTo(1252, 330); c.lineTo(1328, 330); c.lineTo(1346, 430); c.lineTo(1234, 430); c.closePath(); c.fill();

  // 6. Ghế Sofa 3 chỗ có khối 3D + gối tựa màu nhấn
  castGroundShadow(c, 815, floorY + 26, 360, 22, 0, .24);
  c.fillStyle = shadeHex(sofaCol, -.12); rr(c, 480, 560, 670, 175, 18); c.fill();
  c.fillStyle = '#d47c44'; rr(c, 520, 595, 86, 86, 16); c.fill(); // Gối cam ấm
  c.fillStyle = sofaCol; rr(c, 480, 665, 670, 92, 12); c.fill();
  c.fillStyle = shadeHex(sofaCol, .10);
  rr(c, 460, 625, 62, 138, 14); c.fill();
  rr(c, 1108, 625, 62, 138, 14); c.fill();
  c.fillStyle = '#5c412d';
  c.fillRect(495, 755, 16, 44); c.fillRect(1118, 755, 16, 44);

  // 7. Chậu cây nội thất lớn 2 góc
  plantPot(c, 395, floorY + 28, 1.15, { potCol: '#ede7df', bandCol: '#5fa382' });
  plantPot(c, 1810, floorY + 24, 1.05, { potCol: '#d9d3cb', bandCol: '#c9804b' });
  vignette(c, W, H, .22);
}

function drawBedroom(c, W = 1920, H = 1080, { floorY = 795, night = false } = {}) {
  wallBanded(c, 0, 0, W, floorY, {
    topCol: night ? '#3c3459' : '#c8b8d6',
    botCol: night ? '#2a2442' : '#9683a8',
    split: .68, baseCol: night ? '#231e36' : '#7a6354', stripes: 24,
  });
  ambientOcclusion(c, 0, 0, W, 38, { dir: 'down', alpha: .16 });
  const fg = c.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, night ? '#382c3d' : '#9e7c5c'); fg.addColorStop(1, night ? '#271e2b' : '#b59270');
  c.fillStyle = fg; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .45, cols: 10, rows: 5, col: 'rgba(20,14,25,.14)' });
  ambientOcclusion(c, 0, floorY, W, 24, { dir: 'down', alpha: .22 });
  rugPerspective(c, 1280, 845, 620, 920, 190, { col: night ? '#323c63' : '#4a5b8c', borderCol: '#273152', diamondCol: '#7b92cc', fringe: true });
  doorwayLight(c, 75, 210, 210, floorY - 210, { hallCol: night ? '#f7dfa8' : '#f5ebd6', openRatio: .45, beamLen: 220 });
  wallSwitch(c, 315, 470);
  wallShelfProps(c, 740, 185, 320, { shelfCol: '#8a684d', seed: 4 });
  wallArt(c, 1240, 125, 250, 230, { kind: 'landscape', bgCol: '#243a5e', accentCol: '#f2a949' });
  curtainWindow(c, 1560, 140, 270, 310, { curtainCol: night ? '#6e4568' : '#c46c7a', night });
  // Giường ngủ 2.5D (đầu giường gỗ + gối + chăn 2 tông)
  castGroundShadow(c, 1280, floorY + 26, 390, 24, 0, .28);
  c.fillStyle = '#75563d'; rr(c, 920, 505, 58, 305, 10); c.fill(); // Đầu giường
  c.fillStyle = '#5e432e'; rr(c, 960, 725, 690, 62, 6); c.fill();  // Khung giường
  c.fillStyle = '#e8e2d8'; rr(c, 980, 590, 145, 76, 26); c.fill(); // Gối
  c.fillStyle = night ? '#384b82' : '#4d6bb3'; rr(c, 975, 640, 665, 95, 16); c.fill(); // Nệm
  c.fillStyle = night ? '#a65732' : '#d9723b'; rr(c, 1330, 636, 315, 102, 14); c.fill(); // Chăn gấp cuối giường
  // Tủ đầu giường + đèn ngủ
  c.fillStyle = '#6e503a'; rr(c, 750, 650, 130, 155, 6); c.fill();
  c.fillStyle = '#f2e4c4';
  c.beginPath(); c.moveTo(785, 565); c.lineTo(845, 565); c.lineTo(860, 625); c.lineTo(770, 625); c.closePath(); c.fill();
  c.fillStyle = '#594230'; c.fillRect(808, 625, 14, 25);
  if (night) {
    const gl = c.createRadialGradient(815, 600, 12, 815, 600, 240);
    gl.addColorStop(0, 'rgba(255,220,145,.26)'); gl.addColorStop(1, 'rgba(255,220,145,0)');
    c.fillStyle = gl; c.fillRect(575, 360, 480, 480);
  }
  vignette(c, W, H, night ? .38 : .22);
}

function drawBathroom(c, W = 1920, H = 1080, { floorY = 795, night = false } = {}) {
  wallBanded(c, 0, 0, W, floorY, {
    topCol: night ? '#23284a' : '#d2ddd9',
    botCol: night ? '#1b3b42' : '#8fb0a8',
    split: .62, railCol: night ? '#3c5e63' : '#b7cfc9', baseCol: night ? '#14272e' : '#6b8c85',
  });
  backsplashTiles(c, 0, floorY * .62, W, floorY * .38, { tile: 40, lineCol: 'rgba(255,255,255,.08)', accentCol: 'rgba(255,255,255,.12)' });
  c.fillStyle = night ? '#1a1e38' : '#c9d4d0'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: night ? 'rgba(255,255,255,.06)' : 'rgba(30,50,55,.10)' });
  // Rèm tắm sọc dọc bên trái
  c.fillStyle = night ? '#275954' : '#7ab0a6'; c.fillRect(0, 0, 155, floorY);
  c.fillStyle = 'rgba(0,0,0,.14)';
  for (let i = 0; i < 6; i++) c.fillRect(i * 26 + 10, 0, 10, floorY);
  // Gương + bồn rửa + hộp xà phòng + máy sấy tay
  c.fillStyle = night ? '#3b4263' : '#7f9694'; rr(c, 365, 220, 235, 285, 8); c.fill();
  windowGlass(c, 378, 233, 209, 259, { tint: night ? 'rgba(130,155,195,.22)' : 'rgba(200,232,240,.35)', r: 4 });
  c.strokeStyle = '#9aa6b8'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(482, 570); c.lineTo(482, 520); c.quadraticCurveTo(482, 502, 514, 512); c.stroke();
  c.fillStyle = night ? '#a6b0cc' : '#f2f5f4';
  c.beginPath(); c.arc(482, 570, 128, 0, Math.PI); c.closePath(); c.fill();
  c.fillStyle = night ? '#5f6882' : '#c6d1cf'; c.fillRect(472, 696, 20, 99);
  c.fillStyle = '#e6ecf5'; rr(c, 235, 360, 95, 130, 10); c.fill(); // Hộp giấy
  c.fillStyle = '#eef4fa'; rr(c, 635, 385, 60, 96, 10); c.fill();  // Hộp xà phòng
  c.fillStyle = '#6fd6b6'; rr(c, 650, 412, 30, 34, 4); c.fill();
  // Cửa mở hé hắt vệt sáng sàn
  doorwayLight(c, 895, 165, 280, floorY - 165, { hallCol: '#fff2cc', doorCol: '#695245', openRatio: .42, beamSpread: 1.4, beamLen: 260 });
  // Khăn tắm treo bên phải
  c.fillStyle = '#8d99a6'; c.fillRect(1420, 415, 210, 8);
  c.fillStyle = '#d96b6b'; rr(c, 1455, 423, 140, 190, 8); c.fill();
  vignette(c, W, H, night ? .42 : .20);
}

function drawHouseCutaway(c, W = 1920, H = 1080) {
  // Mặt cắt nhà 2 tầng chuẩn u3.mp4 (4 phòng + mái vì kèo + dầm sàn + sân vườn 2 bên)
  const sg = c.createLinearGradient(0, 0, 0, 580);
  sg.addColorStop(0, '#7eb4e0'); sg.addColorStop(1, '#dcebf7');
  c.fillStyle = sg; c.fillRect(0, 0, W, 580);
  c.fillStyle = '#6da663'; c.fillRect(0, 560, W, H - 560);
  // Nhà hàng xóm mờ 2 bên + hàng rào trắng
  c.fillStyle = '#9aa8b5';
  c.fillRect(40, 380, 340, 210); c.fillRect(1540, 380, 340, 210);
  c.fillStyle = '#5c6670';
  c.beginPath(); c.moveTo(20, 380); c.lineTo(210, 260); c.lineTo(400, 380); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1520, 380); c.lineTo(1710, 260); c.lineTo(1900, 380); c.closePath(); c.fill();
  c.fillStyle = '#f0ece4';
  for (let x = 20; x < 440; x += 28) c.fillRect(x, 660, 12, 110);
  for (let x = 1520; x < 1900; x += 28) c.fillRect(x, 660, 12, 110);
  // Khung nhà chính cắt dọc
  const bx = 450, bw = 1060, roofY = 180, midY = 570, botY = 980;
  c.fillStyle = '#5c493b';
  c.beginPath(); c.moveTo(bx - 55, roofY + 20); c.lineTo(bx + bw * .5, 18); c.lineTo(bx + bw + 55, roofY + 20); c.closePath(); c.fill();
  c.fillStyle = '#d4b48c'; c.fillRect(bx - 20, roofY, bw + 40, botY - roofY + 20);
  // 4 phòng: Trên-trái (ngủ), Trên-phải (hành lang), Dưới-trái (bếp caro), Dưới-phải (tắm)
  c.fillStyle = '#c8d6e5'; c.fillRect(bx, roofY + 24, 680, midY - roofY - 24);
  c.fillStyle = '#dfd9cf'; c.fillRect(bx + 700, roofY + 24, 360, midY - roofY - 24);
  c.fillStyle = '#e8dfd1'; c.fillRect(bx, midY + 34, 680, botY - midY - 34);
  c.fillStyle = '#cde0d9'; c.fillRect(bx + 700, midY + 34, 360, botY - midY - 34);
  // Dầm sàn gỗ có đầu xà nâu đậm xen kẽ
  for (const dy of [roofY, midY]) {
    c.fillStyle = '#47362b'; c.fillRect(bx, dy, bw, 32);
    c.fillStyle = '#c2a684';
    for (let x = bx + 20; x < bx + bw - 20; x += 68) c.fillRect(x, dy + 4, 48, 24);
  }
  // Bếp tầng 1: tủ xanh + tủ lạnh + sàn gạch caro
  shakerCabinet(c, bx + 110, midY + 185, 290, 120, { doors: 2, hasCounter: true });
  c.fillStyle = '#f2f4f7'; rr(c, bx + 485, midY + 125, 105, 195, 6); c.fill();
  for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) {
    c.fillStyle = (r + k) % 2 === 0 ? '#7f8a9c' : '#eef1f5';
    c.fillRect(bx + k * 48, botY - 125 + r * 25, 48, 25);
  }
  // Phòng ngủ tầng 2: giường + tranh + bàn học
  c.fillStyle = '#6b4e38'; c.fillRect(bx + 120, midY - 125, 220, 120);
  c.fillStyle = '#46619c'; c.fillRect(bx + 150, midY - 85, 190, 65);
  wallArt(c, bx + 210, roofY + 110, 88, 72, { kind: 'landscape' });
  wallArt(c, bx + 320, roofY + 115, 72, 62, { kind: 'abstract' });
  // Phòng tắm tầng 1 & cửa tầng 2
  c.fillStyle = '#f7f5f0'; c.fillRect(bx + 780, roofY + 155, 110, 210);
  c.fillStyle = '#f4f7f6'; c.fillRect(bx + 735, midY + 185, 110, 110);
  vignette(c, W, H, .18);
}

export { drawKitchenRoom, drawLivingRoom, drawBedroom, drawBathroom, drawHouseCutaway };
