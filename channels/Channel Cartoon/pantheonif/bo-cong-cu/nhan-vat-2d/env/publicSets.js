// publicSets.js — 8 bối cảnh không gian công cộng & trường học chuẩn 4 video mẫu (u4, u5, mẫu 1)
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import {
  wallBanded, floorGrid, floorReflection, windowGlass, pillar3D, godRays, spotlightBeams,
  bleachers, shelfPerspective, box3D, buntingFlags, wallClock, wallArt, ambientOcclusion,
  cameraDOF, vignette,
} from './scene2d.js';

function drawSchoolHallway(c, W = 1920, H = 1080, { floorY = 785, night = false, bannerText = 'GO BADGERS!' } = {}) {
  const wallCol = night ? '#2c2547' : '#d6dce6';
  const lockerCol = night ? '#362666' : '#3560a8';
  c.fillStyle = wallCol; c.fillRect(0, 0, W, floorY);
  c.fillStyle = night ? '#1f1a36' : '#aeb8c7'; c.fillRect(0, 0, W, 155);
  // Biển hiệu trường trên cao + đồng hồ
  c.fillStyle = night ? '#263b73' : '#2b4f8c'; c.fillRect(40, 20, 680, 105);
  c.fillStyle = '#e8b954'; c.fillRect(40, 120, 680, 8);
  c.fillStyle = night ? '#6f82b5' : '#f2f5fa'; c.font = '900 62px Fredoka, sans-serif'; c.textAlign = 'left';
  c.fillText(bannerText, 64, 96);
  wallClock(c, 1540, 75, 48, { frameCol: '#4a4e61', hour: 3, min: 15 });
  // Máy bán hàng SNACKS bên trái
  c.fillStyle = night ? '#5e1d26' : '#b83238'; rr(c, 70, 185, 320, floorY - 185, 8); c.fill();
  c.fillStyle = '#f4f5f8'; c.font = '800 30px sans-serif'; c.textAlign = 'center'; c.fillText('SNACKS', 195, 238);
  c.fillStyle = night ? '#3f495c' : '#8da3bd'; c.fillRect(95, 265, 200, 355);
  const cols = ['#d95f59', '#f0b840', '#5fa35a', '#4a90d9', '#8e6bbf'];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) {
    c.fillStyle = cols[(r * 3 + k) % cols.length];
    c.fillRect(108 + k * 46, 282 + r * 66, 28, 42);
  }
  c.fillStyle = '#48d678'; c.fillRect(312, 275, 52, 26); // Màn hình LED máy bán hàng
  // Dãy tủ locker đánh số 208–218 (1 cánh mở hé lộ lòng tối)
  const lx0 = 435, lw = 128;
  for (let i = 0; i < 11; i++) {
    const x = lx0 + i * lw;
    const open = i === 3;
    c.fillStyle = open ? '#141321' : lockerCol;
    c.fillRect(x, 190, lw - 4, floorY - 190);
    if (!open) {
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x + 36, 295, 52, 24);
      c.fillStyle = '#1d1c2e'; c.font = '700 16px sans-serif'; c.textAlign = 'center';
      c.fillText(String(208 + i), x + 62, 313);
      c.fillStyle = 'rgba(0,0,0,.22)';
      for (let s = 0; s < 5; s++) c.fillRect(x + 28, 220 + s * 10, 68, 4);
      c.fillStyle = '#b4bdd1'; c.fillRect(x + lw - 26, 470, 10, 38);
    } else {
      c.fillStyle = shadeHex(lockerCol, .25); c.fillRect(x, 190, 26, floorY - 190);
    }
  }
  // Sàn gạch bóng + phản chiếu mềm + vệt sáng đèn
  c.fillStyle = night ? '#27233b' : '#d6dbe0'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 11, rows: 5, col: night ? 'rgba(255,255,255,.06)' : 'rgba(40,50,70,.10)' });
  ambientOcclusion(c, 0, floorY, W, 28, { dir: 'down', alpha: .26 });
  if (night) {
    const sp = c.createRadialGradient(W * .78, floorY + 160, 20, W * .78, floorY + 160, 460);
    sp.addColorStop(0, 'rgba(180,170,220,.14)'); sp.addColorStop(1, 'rgba(180,170,220,0)');
    c.fillStyle = sp; c.fillRect(0, floorY, W, H - floorY);
  }
  vignette(c, W, H, night ? .38 : .18);
}

function drawClassroom(c, W = 1920, H = 1080, { floorY = 780 } = {}) {
  wallBanded(c, 0, 0, W, floorY, { topCol: '#dfd6cc', botCol: '#596385', split: .58, railCol: '#8a94b5', baseCol: '#3f4763' });
  c.fillStyle = '#706a78'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 4, col: 'rgba(20,18,30,.12)' });
  // Bảng đen bên trái
  c.fillStyle = '#8c694a'; c.fillRect(0, 60, 580, 420);
  c.fillStyle = '#2d5c43'; c.fillRect(10, 78, 548, 376);
  c.fillStyle = '#a8815e'; c.fillRect(0, 456, 588, 22);
  // Bản đồ thế giới giữa tường
  c.fillStyle = '#c4baa8'; c.fillRect(745, 55, 610, 320);
  c.fillStyle = '#8fc4e3'; c.fillRect(762, 72, 576, 286);
  c.fillStyle = '#7eb565';
  ell(c, 920, 175, 58, 72, -.2); c.fill();
  ell(c, 1085, 165, 64, 54, .1); c.fill();
  c.fillStyle = '#f0c45d'; ell(c, 1215, 225, 42, 34); c.fill();
  // Bảng ghim bên phải + giấy ghi chú
  c.fillStyle = '#9c7858'; c.fillRect(1465, 55, 455, 410);
  c.fillStyle = '#c7a47e'; c.fillRect(1485, 75, 435, 370);
  for (const [nx, ny, col] of [[1520, 100, '#f5eff0'], [1725, 95, '#e8eef5'], [1545, 275, '#f2e8b8'], [1740, 265, '#e6e8f2']]) {
    c.fillStyle = col; c.fillRect(nx, ny, 165, 145);
    c.fillStyle = '#d95f59'; ell(c, nx + 82, ny + 14, 8, 8); c.fill();
  }
  // Bàn giáo viên phía sau + 3 bàn học sinh tiền cảnh
  c.fillStyle = '#8a6547'; c.fillRect(510, 560, 580, 230);
  c.fillStyle = '#b58d68'; c.fillRect(495, 545, 610, 22);
  for (const dx of [120, 740, 1290]) {
    c.fillStyle = '#c9a176';
    c.beginPath(); c.moveTo(dx, 860); c.lineTo(dx + 430, 860); c.lineTo(dx + 465, 915); c.lineTo(dx - 25, 915); c.closePath(); c.fill();
    c.fillStyle = '#8c6544'; c.fillRect(dx + 15, 915, 410, 165);
  }
  vignette(c, W, H, .22);
}

function drawGymCourt(c, W = 1920, H = 1080, { party = false } = {}) {
  const hz = 670, cornerX = W * .65;
  // Tường 2 điểm tụ (trái & phải giao tại cornerX)
  c.fillStyle = party ? '#28223d' : '#dcdbe3'; c.fillRect(0, 0, W, hz);
  c.fillStyle = party ? '#201a33' : '#cfced9'; c.fillRect(cornerX, 0, W - cornerX, hz);
  // Khán đài hoặc đệm tường tím
  if (party) {
    bleachers(c, 0, 150, W, hz - 150, { rows: 9, baseCol: '#382f4f', trimCol: '#594a7a' });
  } else {
    // Cửa sổ mái clerestory + dầm thép trần + cờ giải đấu + bảng điểm + đệm tường tím + kệ bóng
    c.strokeStyle = '#9aa0b0'; c.lineWidth = 8;
    for (let x = 160; x < W; x += 360) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 120); c.stroke(); }
    c.fillStyle = '#b4b8c4'; c.fillRect(0, 95, W, 14);
    for (const wx of [140, 440, 740]) {
      windowGlass(c, wx, 135, 220, 125, { tint: 'rgba(135,195,240,.55)' });
    }
    // 3 cờ giải đấu treo tường phải + bảng rổ
    for (const [bx, col, yr] of [[1310, '#5c3c8a', '2006'], [1415, '#e8b948', '2010'], [1520, '#5c3c8a', '2018']]) {
      c.fillStyle = col;
      c.beginPath(); c.moveTo(bx, 185); c.lineTo(bx + 76, 185); c.lineTo(bx + 76, 275); c.lineTo(bx + 38, 305); c.lineTo(bx, 275); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.font = '800 18px sans-serif'; c.textAlign = 'center'; c.fillText(yr, bx + 38, 252);
    }
    c.fillStyle = '#f2f0ec'; c.fillRect(1660, 165, 210, 135);
    c.strokeStyle = '#d9534f'; c.lineWidth = 6; c.strokeRect(1725, 235, 80, 52);
    c.fillStyle = '#5c3c8a'; c.fillRect(0, 385, W, 22);
    c.fillStyle = '#4e3575'; c.fillRect(cornerX, 460, W - cornerX, hz - 460);
    // Kệ bóng rổ + bình nước cam bên tường trái
    c.fillStyle = '#e07a38'; rr(c, 320, 565, 62, 95, 8); c.fill();
    c.fillStyle = '#8b95a3'; c.fillRect(880, 540, 120, 120);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { c.fillStyle = '#d97236'; ell(c, 902 + k * 36, 568 + r * 42, 16, 16); c.fill(); }
    godRays(c, [[140, 260, 360, 260, 580, hz, 300, hz], [440, 260, 660, 260, 880, hz, 600, hz]], 'rgba(255,250,230,.12)');
  }
  // Sàn gỗ bóng + vạch sân bóng rổ hình elip
  const fg = c.createLinearGradient(0, hz, 0, H);
  fg.addColorStop(0, party ? '#4d3b4d' : '#c99e63'); fg.addColorStop(1, party ? '#362738' : '#e0b87b');
  c.fillStyle = fg; c.fillRect(0, hz, W, H - hz);
  floorGrid(c, W, H, hz, { vpX: cornerX, cols: 12, rows: 6, col: 'rgba(80,50,20,.10)' });
  c.fillStyle = party ? 'rgba(92,60,138,.45)' : '#5c3c8a';
  ell(c, W * .68, hz + 95, 420, 78); c.fill();
  c.strokeStyle = '#f4f0e8'; c.lineWidth = 4;
  ell(c, W * .68, hz + 95, 420, 78); c.stroke();
  if (party) {
    spotlightBeams(c, [
      { tx: 460, ty: 0, tw: 50, bx: 780, by: H, bw: 440 },
      { tx: 1480, ty: 0, tw: 50, bx: 1120, by: H, bw: 440 },
    ], { col: '210,170,255', alpha: .18 });
  }
  vignette(c, W, H, party ? .38 : .18);
}

function drawHospitalRoom(c, W = 1920, H = 1080, { floorY = 795, night = false } = {}) {
  wallBanded(c, 0, 0, W, floorY, {
    topCol: night ? '#2e3452' : '#c7cfd9',
    botCol: night ? '#274d54' : '#7cb8a8',
    split: .64, railCol: night ? '#487378' : '#e0e8ed', baseCol: night ? '#1c2338' : '#6c7a8c',
  });
  c.fillStyle = night ? '#1e2238' : '#9ca5b8'; c.fillRect(0, floorY, W, H - floorY);
  // Màn hình sinh hiệu ECG phát sáng
  c.fillStyle = '#aeb8c4'; rr(c, 985, 55, 420, 290, 14); c.fill();
  c.fillStyle = '#18242e'; rr(c, 1005, 72, 380, 220, 8); c.fill();
  c.strokeStyle = '#6cf088'; c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(1025, 130); c.lineTo(1085, 130); c.lineTo(1102, 88); c.lineTo(1118, 152); c.lineTo(1135, 130); c.lineTo(1245, 130); c.stroke();
  c.fillStyle = '#6cf088'; c.font = '800 54px monospace'; c.textAlign = 'right'; c.fillText('73', 1370, 135);
  c.fillStyle = '#70d6ff'; c.font = '800 42px monospace'; c.fillText('98', 1370, 200);
  c.fillStyle = '#f2f5f8'; c.font = '700 28px monospace'; c.fillText('120/80', 1370, 255);
  // Cửa sổ rèm sáo ngang bên phải + tranh bên trái
  wallArt(c, 110, 65, 290, 185, { kind: 'landscape', bgCol: '#2e596e', accentCol: '#f2c14e' });
  c.fillStyle = night ? '#23284a' : '#a8d0eb'; c.fillRect(1490, 95, 360, 320);
  c.fillStyle = 'rgba(255,255,255,.16)';
  for (let y = 105; y < 405; y += 22) c.fillRect(1490, y, 360, 8);
  // Giường bệnh viện + thanh chắn + bánh xe
  c.fillStyle = '#cfd8e3'; rr(c, 1010, 665, 760, 82, 16); c.fill();
  c.fillStyle = '#6e9cd4'; rr(c, 1030, 615, 720, 72, 14); c.fill();
  c.strokeStyle = '#9aa8b8'; c.lineWidth = 8; rr(c, 1120, 705, 260, 62, 18); c.stroke(); rr(c, 1450, 705, 260, 62, 18); c.stroke();
  for (const wx of [1090, 1690]) { c.fillStyle = '#242936'; ell(c, wx, 835, 22, 22); c.fill(); }
  vignette(c, W, H, night ? .38 : .18);
}

function drawDoctorOffice(c, W = 1920, H = 1080, { floorY = 795 } = {}) {
  wallBanded(c, 0, 0, W, floorY, { topCol: '#ebe4da', botCol: '#d9a482', split: .55, railCol: '#c48a66', baseCol: '#4a8575', stripes: 0 });
  // Sọc dọc ốp gỗ nửa dưới tường (beadboard)
  c.fillStyle = 'rgba(110,60,30,.08)';
  for (let x = 0; x < W; x += 28) c.fillRect(x, floorY * .55, 3, floorY * .45);
  c.fillStyle = '#d4d8dc'; c.fillRect(0, floorY, W, H - floorY);
  // Cửa mở lộ phòng chờ mờ DOF bên trái
  c.fillStyle = '#f2ede6'; c.fillRect(0, 85, 365, floorY - 85);
  cameraDOF(c, 3, gc => {
    gc.fillStyle = '#d4d9d6'; gc.fillRect(0, 110, 340, floorY - 110);
    gc.fillStyle = '#d95f59'; rr(gc, 95, 495, 195, 110, 10); gc.fill();
  });
  // Bảng y tế lớn trên tường
  c.fillStyle = '#faf8f5'; c.fillRect(445, 50, 680, 480);
  c.fillStyle = '#3d998d'; c.fillRect(445, 50, 680, 76);
  c.fillStyle = '#fff'; c.font = '800 32px sans-serif'; c.textAlign = 'center'; c.fillText('CHECKUP CHART', 785, 98);
  for (let r = 0; r < 4; r++) {
    c.strokeStyle = '#3b4252'; c.lineWidth = 3; c.strokeRect(485, 175 + r * 78, 34, 34);
    c.fillStyle = '#9aa3b2'; c.fillRect(540, 186 + r * 78, 210, 12);
    c.strokeRect(810, 175 + r * 78, 34, 34);
    c.fillRect(865, 186 + r * 78, 210, 12);
  }
  // Bàn khám + tủ y tế bên phải
  c.fillStyle = '#3a8c84'; rr(c, 220, 650, 880, 48, 12); c.fill();
  c.fillStyle = '#e8ecf0'; c.fillRect(250, 698, 820, 290);
  c.fillStyle = '#eceef2'; c.fillRect(1335, 70, 560, 260);
  c.fillStyle = '#dfe4ea'; c.fillRect(1420, 610, 500, 360);
  vignette(c, W, H, .16);
}

function drawSupermarketAisle(c, W = 1920, H = 1080) {
  const hz = 490;
  c.fillStyle = '#dce0e6'; c.fillRect(0, 0, W, hz);
  // Dầm trần & đèn tuýp chạy tụ về điểm tụ giữa
  c.strokeStyle = '#b4bcc7'; c.lineWidth = 5;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(W * .5 + i * 280, 0); c.lineTo(W * .5 + i * 55, hz * .65); c.stroke();
  }
  c.fillStyle = '#eceef2'; c.fillRect(0, hz, W, H - hz);
  floorGrid(c, W, H, hz, { vpX: W * .5, cols: 12, rows: 7, col: 'rgba(120,130,145,.16)' });
  // 2 dãy kệ phối cảnh 1 điểm tụ + kệ đảo giữa + tháp lon đỏ vàng
  shelfPerspective(c, 0, 110, 680, 650, { side: 1, vpX: W * .5, vpY: hz, rows: 5 });
  shelfPerspective(c, W, 110, 680, 650, { side: -1, vpX: W * .5, vpY: hz, rows: 5 });
  c.fillStyle = '#b8322a'; c.fillRect(W * .5 - 165, hz + 140, 330, 115);
  c.fillStyle = '#e0cfa8'; c.fillRect(W * .5 - 180, hz + 120, 360, 24);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6 - row; k++) {
    c.fillStyle = row % 2 === 0 ? '#d9534f' : '#f0b840';
    c.fillRect(W * .5 - (6 - row) * 22 + k * 44 + 4, hz + 90 - row * 28, 34, 28);
  }
  // Biển giảm giá treo trần + 2 biển phụ 2 bên
  c.fillStyle = '#f2d03b'; c.fillRect(W * .5 - 175, 25, 350, 74);
  c.fillStyle = '#c4312b'; c.font = '900 40px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText('10 FOR $10', W * .5, 76);
  c.fillStyle = '#f2ede4'; c.fillRect(110, 35, 220, 56); c.fillRect(1590, 35, 220, 56);
  c.fillStyle = '#2d3748'; c.font = '800 24px sans-serif'; c.fillText('3 FOR $9', 220, 72); c.fillText('4 FOR $5', 1700, 72);
  vignette(c, W, H, .18);
}

function drawConvenienceStore(c, W = 1920, H = 1080, { floorY = 790 } = {}) {
  c.fillStyle = '#e8dfc8'; c.fillRect(0, 0, W, floorY);
  buntingFlags(c, 0, 120, W, 120, { count: 24, sag: 12, cols: ['#d95f59', '#67a89a', '#f0c45d'] });
  // Kệ gỗ kín tường đầy sản phẩm lặp + tag giá vàng + thùng carton trên nóc
  c.fillStyle = '#8c694a'; c.fillRect(40, 275, W - 80, floorY - 275);
  const cols = ['#d95f59', '#4a90d9', '#f0b840', '#5fa35a', '#8e6bbf'];
  for (let r = 0; r < 4; r++) {
    const sy = 385 + r * 110;
    c.fillStyle = '#a8815e'; c.fillRect(50, sy, W - 100, 14);
    for (let x = 75; x < W - 105; x += 56) {
      c.fillStyle = cols[(r * 5 + Math.floor(x / 180)) % cols.length];
      rr(c, x, sy - 66, 40, 64, 5); c.fill();
      c.fillStyle = '#f4f0e8'; c.fillRect(x + 8, sy - 44, 24, 18);
      if (x % 168 < 56) { c.fillStyle = '#f2d03b'; c.fillRect(x + 8, sy + 2, 22, 10); }
    }
  }
  box3D(c, 130, 195, 110, 75, { depth: 18, dy: -10 });
  box3D(c, 1310, 175, 130, 95, { depth: 20, dy: -12 });
  // Biển gỗ treo giữa + quầy gỗ mặt đá tiền cảnh
  c.fillStyle = '#e6d3a8'; c.fillRect(800, 195, 480, 210);
  c.fillStyle = '#b8322a'; c.font = '900 44px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText('HOT CHALLENGE!', 1040, 305);
  c.fillStyle = '#d9c5a0'; c.fillRect(0, floorY - 25, W, 28);
  c.fillStyle = '#9c7858'; c.fillRect(0, floorY, W, H - floorY);
  vignette(c, W, H, .22);
}

function drawAirportTerminal(c, W = 1920, H = 1080, { floorY = 740, gate = 'C40', dest = 'Boston' } = {}) {
  // Ngoại cảnh đường băng đêm mờ DOF + máy bay
  cameraDOF(c, 3, gc => {
    const sg = gc.createLinearGradient(0, 0, 0, floorY);
    sg.addColorStop(0, '#1e253d'); sg.addColorStop(1, '#3d4a66');
    gc.fillStyle = sg; gc.fillRect(0, 0, W, floorY);
    gc.fillStyle = '#cfd6e0'; rr(gc, 480, 410, 620, 72, 34); gc.fill();
    gc.fillStyle = '#2d5c5c';
    gc.beginPath(); gc.moveTo(1040, 415); gc.lineTo(1140, 290); gc.lineTo(1180, 290); gc.lineTo(1110, 425); gc.closePath(); gc.fill();
  });
  // Vách kính lớn 45° + khung chia ô
  windowGlass(c, 0, 80, W, floorY - 80, { tint: 'rgba(130,165,205,.12)', streak: 'rgba(255,255,255,.12)' });
  c.fillStyle = '#8b95a6';
  for (let x = 280; x < W; x += 380) c.fillRect(x, 80, 14, floorY - 80);
  c.fillRect(0, 310, W, 12);
  // Trần nan gỗ + đèn âm trần
  c.fillStyle = '#a88463'; c.fillRect(0, 0, W, 82);
  c.strokeStyle = '#7d5e42'; c.lineWidth = 4;
  for (let x = 60; x < W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 28, 82); c.stroke(); }
  // Sàn gạch bóng + vạch vàng an toàn
  c.fillStyle = '#c4c9cf'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 11, rows: 5, col: 'rgba(50,60,75,.10)' });
  c.fillStyle = '#e6c84c'; c.fillRect(110, floorY + 72, W - 220, 8);
  // Biển cổng treo trần + quầy lễ tân + cột trụ có biển POWER
  c.fillStyle = '#384e57'; rr(c, 130, 115, 680, 155, 8); c.fill();
  c.fillStyle = '#e0bc6a'; rr(c, 148, 130, 155, 125, 6); c.fill();
  c.fillStyle = '#2d373d'; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.fillText(gate, 225, 220);
  c.fillStyle = '#fff'; c.font = '800 52px sans-serif'; c.textAlign = 'left'; c.fillText(dest, 330, 185);
  c.fillStyle = '#d97b29'; rr(c, 460, 210, 150, 38, 6); c.fill();
  c.fillStyle = '#fff'; c.font = '700 20px sans-serif'; c.textAlign = 'center'; c.fillText('DELAYED', 535, 236);
  c.fillStyle = '#a88868'; c.fillRect(190, 585, 570, floorY - 585);
  c.fillStyle = '#d4c8b8'; c.fillRect(180, 568, 590, 22);
  // Màn hình standby + hàng ghế chờ sân bay 5 chỗ
  c.fillStyle = '#1f2d38'; rr(c, 855, 115, 210, 240, 8); c.fill();
  c.fillStyle = '#e0bc6a'; c.fillRect(865, 125, 190, 42);
  c.fillStyle = '#242b33'; c.font = '800 18px sans-serif'; c.fillText('STANDBY LIST', 960, 152);
  for (let i = 0; i < 5; i++) {
    const sx = 980 + i * 135;
    c.fillStyle = '#5a7382'; rr(c, sx, 605, 118, 72, 8); c.fill();
    c.fillStyle = '#475c69'; rr(c, sx, 672, 118, 22, 4); c.fill();
    c.fillStyle = '#34414a'; c.fillRect(sx + 16, 694, 10, 46); c.fillRect(sx + 92, 694, 10, 46);
  }
  pillar3D(c, 1730, 60, 115, floorY - 40, '#c8ccd4');
  c.fillStyle = '#4a8575'; rr(c, 1752, 470, 72, 72, 8); c.fill();
  vignette(c, W, H, .24);
}

export { drawSchoolHallway, drawClassroom, drawGymCourt, drawHospitalRoom, drawDoctorOffice, drawSupermarketAisle, drawConvenienceStore, drawAirportTerminal };
