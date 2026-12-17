// extraSets.js — 8 bối cảnh bổ sung chi tiết cao từ quét 2.137 frame & videomau1 (nâng tổng thư viện lên 29 hàm / 30+ bối cảnh)
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import {
  wallBanded, floorGrid, windowGlass, curtainWindow, wallClock, buntingFlags,
  box3D, spotlightBeams, cameraDOF, castGroundShadow, ambientOcclusion, vignette,
} from './scene2d.js';
import { drawSkyClouds } from './exteriors.js';

function drawDaycareRoom(c, W = 1920, H = 1080) {
  // Nhà trẻ chuẩn u5: góc tường 2 màu, dây cờ sao, kệ đồ chơi có nhãn NORA/THEO, cửa sổ thu, thảm đường phố
  const hz = 755;
  wallBanded(c, 0, 0, W * .48, hz, { topCol: '#a8bf99', botCol: '#bf9b6f', split: .56, railCol: '#f2ece4', baseCol: '#8a6d4b' });
  wallBanded(c, W * .48, 0, W * .52, hz, { topCol: '#dfd7cc', botCol: '#c9b399', split: .56, railCol: '#f2ece4', baseCol: '#997d5e' });
  buntingFlags(c, 20, 40, W * .47, 175, { count: 9, sag: 16, cols: ['#d95f59', '#f0b840', '#5fa35a'] });
  curtainWindow(c, 1020, 80, 420, 320, { curtainCol: '#d49b4a', treeCol: '#e0a23b' });
  wallClock(c, 1610, 125, 62, { frameCol: '#b08663', hour: 10, min: 10 });
  // Kệ đồ chơi bên trái có hộp gắn tên NORA
  c.fillStyle = '#c9b8a3'; c.fillRect(0, 290, 210, 455);
  c.fillStyle = '#b09d86'; c.fillRect(0, 445, 205, 12); c.fillRect(0, 610, 205, 12);
  c.fillStyle = '#f2f0ec'; c.fillRect(40, 225, 140, 65);
  c.fillStyle = '#3b3742'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.fillText('NORA', 110, 266);
  c.fillStyle = '#9a7eb8'; rr(c, 18, 355, 145, 88, 6); c.fill();
  // Thảm sàn trẻ em phối cảnh có sọc đường chạy
  c.fillStyle = '#e6dfd3'; c.fillRect(0, hz, W, H - hz);
  c.strokeStyle = '#d96b4e'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(0, hz + 65); c.lineTo(W, hz + 185); c.stroke();
  c.strokeStyle = '#5b948a'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(0, hz + 105); c.lineTo(W, hz + 235); c.stroke();
  // 3 khối chữ cái 3D (B, A, D)
  for (const [bx, col, ch] of [[680, '#4a90d9', 'B'], [850, '#d9534f', 'A'], [1020, '#f0c44d', 'D']]) {
    box3D(c, bx, hz + 60, 118, 118, { col, depth: 24, dy: -16, tapeCol: null, label: ch, labelCol: '#ffffff' });
  }
  vignette(c, W, H, .18);
}

function drawBoardroom(c, W = 1920, H = 1080) {
  // Phòng họp công ty chuẩn u3: tường xám hiện đại, màn hình Q3 GROWTH, bàn gỗ 2.5D, cửa kính lớn
  const floorY = 760;
  c.fillStyle = '#cfd4dc'; c.fillRect(0, 0, W, floorY);
  ambientOcclusion(c, 0, 0, W, 38, { dir: 'down', alpha: .14 });
  c.fillStyle = '#59606e'; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: 'rgba(255,255,255,.06)' });
  // Màn hình thuyết trình Q3 GROWTH bên trái
  c.fillStyle = '#1d222e'; rr(c, 90, 95, 450, 295, 10); c.fill();
  c.fillStyle = '#e8edf5'; c.font = '800 28px sans-serif'; c.textAlign = 'left'; c.fillText('Q3 GROWTH', 120, 145);
  c.strokeStyle = '#f2a93b'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(125, 330); c.lineTo(245, 295); c.lineTo(350, 250); c.lineTo(495, 165); c.stroke();
  // Vách kính khung đen lớn bên phải
  windowGlass(c, 1080, 75, 760, 620, { tint: 'rgba(180,210,235,.28)' });
  c.strokeStyle = '#2a2e38'; c.lineWidth = 10;
  c.strokeRect(1080, 75, 760, 620);
  c.beginPath(); c.moveTo(1460, 75); c.lineTo(1460, 695); c.stroke();
  // Bàn họp gỗ dài 2.5D
  castGroundShadow(c, 580, floorY + 75, 480, 28, 0, .24);
  c.fillStyle = '#755640'; c.fillRect(140, 725, 880, 52);
  c.fillStyle = '#997458';
  c.beginPath(); c.moveTo(140, 725); c.lineTo(220, 675); c.lineTo(960, 675); c.lineTo(1020, 725); c.closePath(); c.fill();
  vignette(c, W, H, .22);
}

function drawDinerExterior(c, W = 1920, H = 1080, { sign = 'PIE' } = {}) {
  // Quán ăn ven đường sa mạc hoàng hôn chuẩn videomau1: chữ neon hồng trên mái, mặt tiền dài, bóng đổ dài
  const hz = 610;
  drawSkyClouds(c, W, H, { tod: 'sunset', horizonY: hz });
  c.fillStyle = '#8a5448'; c.fillRect(0, hz, W, H - hz);
  // Tòa nhà quán ăn phối cảnh bên trái
  c.fillStyle = '#ede6d8';
  c.beginPath(); c.moveTo(0, 230); c.lineTo(1180, 360); c.lineTo(1180, 665); c.lineTo(0, 730); c.closePath(); c.fill();
  c.fillStyle = '#3d9982';
  c.beginPath(); c.moveTo(0, 230); c.lineTo(1180, 360); c.lineTo(1180, 392); c.lineTo(0, 280); c.closePath(); c.fill();
  // Dãy cửa sổ kính quán ăn
  for (let i = 0; i < 6; i++) {
    const x0 = 60 + i * 175, y0 = 335 + i * 16, h = 235 - i * 14;
    windowGlass(c, x0, y0, 140, h, { tint: 'rgba(130,170,190,.35)' });
    c.fillStyle = '#c94b42'; c.fillRect(x0, y0 + h - 42, 140, 42);
  }
  // Chữ neon hồng PIE phát sáng trên mái
  c.save();
  c.shadowColor = '#ff7ab8'; c.shadowBlur = 28;
  c.fillStyle = '#ffe6f2'; c.font = '900 128px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText(sign, 620, 265);
  c.restore();
  vignette(c, W, H, .24);
}

function drawTalkShowStage(c, W = 1920, H = 1080, { title = 'LIVE TONIGHT' } = {}) {
  // Trường quay Talk Show chuẩn mẫu 1: nền tím ánh đèn, màn LED chữ lớn, bàn MC ngôi sao vàng, sofa khách mời
  const floorY = 780;
  const bg = c.createLinearGradient(0, 0, 0, floorY);
  bg.addColorStop(0, '#2a183b'); bg.addColorStop(1, '#5e2347');
  c.fillStyle = bg; c.fillRect(0, 0, W, floorY);
  spotlightBeams(c, [
    { tx: 420, ty: 0, tw: 60, bx: 780, by: floorY, bw: 480 },
    { tx: 1480, ty: 0, tw: 60, bx: 1120, by: floorY, bw: 480 },
  ], { col: '255,190,235', alpha: .16 });
  // Màn hình nền LED giữa sân khấu
  c.fillStyle = '#1b1129'; rr(c, 420, 110, 1080, 320, 14); c.fill();
  c.fillStyle = '#ff99cc'; c.font = '900 84px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText(title, W * .5, 295);
  // Sàn sân khấu bóng
  c.fillStyle = '#361f42'; c.fillRect(0, floorY, W, H - floorY);
  // Bàn MC + sofa khách mời
  c.fillStyle = '#7a335c'; rr(c, 380, 560, 560, 235, 16); c.fill();
  c.fillStyle = '#f2c44d'; ell(c, 660, 675, 54, 54); c.fill();
  c.fillStyle = '#8c3b68'; rr(c, 1060, 540, 440, 250, 22); c.fill();
  vignette(c, W, H, .34);
}

function drawSchoolExterior(c, W = 1920, H = 1080, { name = 'OAKDALE HIGH SCHOOL' } = {}) {
  // Mặt tiền trường trung học gạch đỏ chuẩn u3/u5: tòa nhà 2 tầng, biểu ngữ, bậc tam cấp, bãi đỗ xe
  const hz = 740;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });
  c.fillStyle = '#689c5a'; c.fillRect(0, hz - 45, W, 110);
  // Tòa nhà trường học gạch đỏ
  c.fillStyle = '#a85348'; c.fillRect(210, 175, 1500, hz - 175);
  c.fillStyle = '#d9cfc2'; c.fillRect(195, 155, 1530, 28);
  // 2 hàng cửa sổ trường học
  for (let r = 0; r < 2; r++) {
    for (let x = 260; x <= 1560; x += 145) {
      if (x > 760 && x < 1080 && r === 1) continue;
      windowGlass(c, x, 240 + r * 205, 95, 130, { tint: 'rgba(130,175,210,.55)' });
    }
  }
  // Cửa chính + bậc tam cấp + biểu ngữ trường
  c.fillStyle = '#4e3575'; c.fillRect(580, 420, 760, 58);
  c.fillStyle = '#f2c84c'; c.font = '900 32px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(name, W * .5, 460);
  windowGlass(c, 815, 515, 290, 225, { tint: 'rgba(95,135,175,.55)' });
  for (let s = 0; s < 3; s++) {
    c.fillStyle = shadeHex('#d8dce0', -s * .06);
    c.fillRect(760 - s * 28, hz - 18 + s * 18, 400 + s * 56, 18);
  }
  // Bãi đỗ xe nhựa + vạch trắng
  c.fillStyle = '#5c6270'; c.fillRect(0, hz + 36, W, H - hz - 36);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6;
  for (let x = 220; x < W; x += 280) { c.beginPath(); c.moveTo(x, hz + 55); c.lineTo(x - 60, H); c.stroke(); }
  vignette(c, W, H, .16);
}

function drawFootballFieldTopDown(c, W = 1920, H = 1080) {
  // Sân bóng bầu dục nhìn từ trên xuống chuẩn u3: cỏ xanh sọc đậm-nhạt, vạch 10-50, cột gôn vàng
  c.fillStyle = '#498c44'; c.fillRect(0, 0, W, H);
  const fx = 210, fy = 155, fw = 1500, fh = 770;
  for (let i = 0; i < 10; i++) {
    c.fillStyle = i % 2 === 0 ? '#55a14d' : '#4a9143';
    c.fillRect(fx + i * (fw / 10), fy, fw / 10, fh);
  }
  c.strokeStyle = 'rgba(255,255,255,.78)'; c.lineWidth = 4;
  c.strokeRect(fx, fy, fw, fh);
  const nums = ['10', '20', '30', '40', '50', '40', '30', '20', '10'];
  c.fillStyle = 'rgba(255,255,255,.78)'; c.font = '800 32px sans-serif'; c.textAlign = 'center';
  for (let i = 1; i < 10; i++) {
    const lx = fx + i * (fw / 10);
    c.beginPath(); c.moveTo(lx, fy); c.lineTo(lx, fy + fh); c.stroke();
    c.fillText(nums[i - 1], lx, fy + 64);
    c.fillText(nums[i - 1], lx, fy + fh - 40);
  }
  // Cột gôn vàng 2 đầu
  c.strokeStyle = '#f2c84c'; c.lineWidth = 8;
  c.strokeRect(fx - 24, fy + fh * .36, 24, fh * .28);
  c.strokeRect(fx + fw, fy + fh * .36, 24, fh * .28);
  vignette(c, W, H, .22);
}

function drawLakeDock(c, W = 1920, H = 1080) {
  // Hồ nước & cầu gỗ câu cá ban ngày chuẩn u3
  const hz = 540;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });
  // Rặng cây xa bờ bên kia mờ DOF
  cameraDOF(c, 2, gc => {
    gc.fillStyle = '#4e7a54';
    for (let x = 0; x <= W; x += 95) { ell(gc, x, hz - 12, 68, 42); gc.fill(); }
  });
  // Mặt hồ xanh + gợn sáng ngang
  const lg = c.createLinearGradient(0, hz, 0, H);
  lg.addColorStop(0, '#8fb8d6'); lg.addColorStop(1, '#5882a6');
  c.fillStyle = lg; c.fillRect(0, hz, W, H - hz);
  c.fillStyle = 'rgba(255,255,255,.22)';
  for (let y = hz + 24; y < H; y += 34) rr(c, 120 + (y * 13) % 900, y, 260, 5, 2), c.fill();
  // Cầu gỗ 1 điểm tụ chạy ra hồ + thùng đá đỏ
  c.fillStyle = '#8c694a';
  c.beginPath(); c.moveTo(0, 860); c.lineTo(680, 680); c.lineTo(820, 680); c.lineTo(940, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = '#5e4530'; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = mix(690, H, i / 9);
    c.beginPath(); c.moveTo(0, y); c.lineTo(mix(820, 940, i / 9), y); c.stroke();
  }
  box3D(c, 210, 775, 120, 85, { col: '#c9443c', depth: 20, dy: -12, tapeCol: '#f2f0ec' });
  vignette(c, W, H, .16);
}

function drawMountainPeak(c, W = 1920, H = 1080) {
  // Đỉnh núi tuyết trên biển mây chuẩn videomau1 (07_sit_rock)
  const hz = 560;
  drawSkyClouds(c, W, H, { tod: 'aboveClouds', horizonY: hz });
  // Nền tuyết tiền cảnh + đá cuội 3D đổ bóng dài
  const sg = c.createLinearGradient(0, hz + 120, 0, H);
  sg.addColorStop(0, '#dce3ed'); sg.addColorStop(1, '#a9b5c7');
  c.fillStyle = sg; c.fillRect(0, hz + 120, W, H - hz - 120);
  // Tảng đá ngồi lớn bên trái (có mặt trên đón sáng tuyết)
  castGroundShadow(c, 740, 920, 260, 48, 0, .24);
  c.fillStyle = '#8c7e73'; ell(c, 710, 815, 200, 118); c.fill();
  c.fillStyle = '#e8edf5'; ell(c, 700, 745, 145, 42); c.fill();
  // Đá nhỏ rải rác
  for (const [rx, ry, r] of [[1120, 930, 24], [1260, 960, 32], [1480, 910, 20], [1640, 975, 28]]) {
    castGroundShadow(c, rx + 16, ry + 10, r * 1.4, r * .45, 0, .2);
    c.fillStyle = '#8c7e73'; ell(c, rx, ry, r, r * .68); c.fill();
  }
  vignette(c, W, H, .18);
}

export { drawDaycareRoom, drawBoardroom, drawDinerExterior, drawTalkShowStage, drawSchoolExterior, drawFootballFieldTopDown, drawLakeDock, drawMountainPeak };
