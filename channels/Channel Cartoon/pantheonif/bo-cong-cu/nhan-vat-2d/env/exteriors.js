// exteriors.js — 8 bối cảnh bầu trời, thiên nhiên, phố xá, sân vận động & cabin xe hơi chuẩn 4 video mẫu + videomau1
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import {
  floorGrid, windowGlass, car3D, chainLinkFence, crowdDots, spotlightBeams,
  cameraDOF, castGroundShadow, vignette,
} from './scene2d.js';
import { cityTree } from './props.js';

function drawCloudBank(c, cx, cy, scale = 1, { col = '#f7f9fc', shadeCol = '#cfd9e6' } = {}) {
  c.save(); c.translate(cx, cy); c.scale(scale, scale);
  c.fillStyle = shadeCol;
  ell(c, 0, 14, 118, 34); c.fill();
  c.fillStyle = col;
  ell(c, -62, 2, 54, 34); c.fill();
  ell(c, 0, -14, 68, 46); c.fill();
  ell(c, 64, 4, 52, 32); c.fill();
  c.restore();
}

function drawSkyClouds(c, W = 1920, H = 1080, { tod = 'day', horizonY = 660 } = {}) {
  // Bầu trời điện ảnh 4 chế độ: 'day' | 'sunset' | 'night' | 'aboveClouds' (chuẩn u3, videomau1)
  const sg = c.createLinearGradient(0, 0, 0, H);
  if (tod === 'sunset') {
    sg.addColorStop(0, '#2e2a54'); sg.addColorStop(.45, '#b8626b'); sg.addColorStop(.78, '#f5ba78'); sg.addColorStop(1, '#fce2b0');
  } else if (tod === 'night') {
    sg.addColorStop(0, '#12152e'); sg.addColorStop(.55, '#252854'); sg.addColorStop(1, '#3d3c6e');
  } else if (tod === 'aboveClouds') {
    sg.addColorStop(0, '#5a94cc'); sg.addColorStop(.52, '#bcd8ee'); sg.addColorStop(.75, '#f0f4f8'); sg.addColorStop(1, '#dce4ee');
  } else {
    sg.addColorStop(0, '#5e9dd6'); sg.addColorStop(.62, '#b9dcf2'); sg.addColorStop(1, '#eaf4fa');
  }
  c.fillStyle = sg; c.fillRect(0, 0, W, H);
  // Mặt trời hoặc mặt trăng + quầng sáng
  const sx = tod === 'sunset' ? W * .52 : W * .78, sy = tod === 'sunset' ? horizonY - 60 : 185;
  const sun = c.createRadialGradient(sx, sy, 14, sx, sy, tod === 'sunset' ? 380 : 230);
  sun.addColorStop(0, tod === 'night' ? 'rgba(235,242,255,.92)' : 'rgba(255,248,215,.92)');
  sun.addColorStop(1, 'rgba(255,235,180,0)');
  c.fillStyle = sun; c.fillRect(0, 0, W, H);
  if (tod === 'night') {
    c.fillStyle = 'rgba(255,255,255,.72)';
    for (let i = 0; i < 42; i++) {
      const px = ((i * 197 + 41) % 1880) + 20, py = ((i * 89 + 23) % 520) + 20;
      ell(c, px, py, 1.4 + (i % 3) * .6, 1.4 + (i % 3) * .6); c.fill();
    }
  }
  // Nhiều lớp mây cuộn có đáy bóng mềm
  const cloudCol = tod === 'sunset' ? '#f7cfa8' : tod === 'night' ? '#464a78' : '#fafcff';
  const shadeCol = tod === 'sunset' ? '#c98276' : tod === 'night' ? '#2c2f54' : '#cedbe8';
  for (const [cx, cy, sc] of [[280, 210, 1.15], [760, 140, .85], [1340, 240, 1.25], [1690, 160, .9]]) {
    drawCloudBank(c, cx, cy, sc, { col: cloudCol, shadeCol });
  }
  if (tod === 'aboveClouds') {
    // Biển mây dày phía dưới + 2 đỉnh núi nhô lên (chuẩn videomau1)
    c.fillStyle = '#5c6675';
    c.beginPath(); c.moveTo(120, horizonY + 120); c.lineTo(340, horizonY - 110); c.lineTo(560, horizonY + 120); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(1360, horizonY + 120); c.lineTo(1580, horizonY - 85); c.lineTo(1820, horizonY + 120); c.closePath(); c.fill();
    for (let x = -80; x <= W + 80; x += 220) drawCloudBank(c, x, horizonY + 140 + (x % 3) * 28, 2.2, { col: '#f5f7fa', shadeCol: '#d4dde8' });
  }
  vignette(c, W, H, .16);
}

function drawDesertHighway(c, W = 1920, H = 1080, { signText = 'GRAND CANYON 215' } = {}) {
  const hz = 595;
  drawSkyClouds(c, W, H, { tod: 'sunset', horizonY: hz });
  // Núi bàn mesa xa
  c.fillStyle = '#8f554c';
  c.beginPath(); c.moveTo(860, hz); c.lineTo(910, hz - 125); c.lineTo(1760, hz - 135); c.lineTo(1860, hz); c.closePath(); c.fill();
  c.fillStyle = '#a86754'; c.fillRect(0, hz, W, H - hz);
  // Đường cao tốc 1 điểm tụ + vạch vàng đôi ở giữa
  const vpX = W * .34;
  c.fillStyle = '#47434a';
  c.beginPath(); c.moveTo(vpX - 24, hz); c.lineTo(vpX + 24, hz); c.lineTo(W * .94, H); c.lineTo(-120, H); c.closePath(); c.fill();
  c.strokeStyle = '#f2e8d5'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(vpX - 20, hz); c.lineTo(-40, H); c.moveTo(vpX + 20, hz); c.lineTo(W * .88, H); c.stroke();
  c.strokeStyle = '#e8d048'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(vpX - 2, hz); c.lineTo(W * .42, H); c.moveTo(vpX + 2, hz); c.lineTo(W * .45, H); c.stroke();
  // Biển chỉ đường xanh + cột điện chạy tụ + bụi cây sa mạc
  c.strokeStyle = '#5c4b47'; c.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const u = i / 4;
    const px = mix(vpX + 95, 1760, u * u), py = mix(hz, 690, u * u), ph = mix(42, 420, u * u);
    c.fillStyle = '#5c4b47'; c.fillRect(px, py - ph, mix(3, 12, u * u), ph);
    c.fillStyle = '#4f6b4a'; ell(c, px - 60, py + 14, mix(14, 58, u), mix(8, 28, u)); c.fill();
  }
  c.fillStyle = '#7a808a'; c.fillRect(215, 535, 8, 95); c.fillRect(325, 535, 8, 95);
  c.fillStyle = '#2d6e59'; rr(c, 175, 445, 200, 96, 8); c.fill();
  c.strokeStyle = '#f2f5f2'; c.lineWidth = 3; rr(c, 181, 451, 188, 84, 5); c.stroke();
  c.fillStyle = '#fff'; c.font = '800 18px sans-serif'; c.textAlign = 'center'; c.fillText(signText, 275, 498);
  vignette(c, W, H, .22);
}

function drawSuburbanStreet(c, W = 1920, H = 1080, { night = false } = {}) {
  const hz = 785;
  drawSkyClouds(c, W, H, { tod: night ? 'night' : 'day', horizonY: hz });
  c.fillStyle = night ? '#2e4a38' : '#65a358'; c.fillRect(0, hz - 35, W, 145);
  // Nhà 2 tầng ngoại ô + cửa garage + cửa sổ chia ô
  c.fillStyle = night ? '#4a4e5c' : '#e6ded2'; c.fillRect(240, 240, 740, hz - 240);
  c.fillStyle = night ? '#3a3e4c' : '#d6cec2'; c.fillRect(980, 440, 620, hz - 440);
  c.fillStyle = night ? '#2b2d38' : '#6b5e59';
  c.beginPath(); c.moveTo(195, 245); c.lineTo(610, 95); c.lineTo(1025, 245); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(955, 445); c.lineTo(1290, 325); c.lineTo(1630, 445); c.closePath(); c.fill();
  // Cửa sổ nhà (có cửa chớp xanh + sáng vàng nếu ban đêm)
  for (const [wx, wy] of [[340, 310], [660, 310], [660, 520]]) {
    c.fillStyle = '#385948'; c.fillRect(wx - 28, wy, 24, 115); c.fillRect(wx + 129, wy, 24, 115);
    c.fillStyle = night ? '#f7d588' : '#8cb8d6'; c.fillRect(wx, wy, 125, 115);
    c.strokeStyle = '#f2f0ec'; c.lineWidth = 6; c.strokeRect(wx, wy, 125, 115);
  }
  // Cây lớn 2 bên + biển vàng SCHOOL BUS STOP + thùng rác xanh
  c.fillStyle = '#5e432e'; c.fillRect(65, 290, 75, hz - 290);
  c.fillStyle = night ? '#27422e' : '#3d6e3a'; ell(c, 130, 185, 260, 195); c.fill();
  c.fillStyle = '#8b95a3'; c.fillRect(420, 575, 10, hz - 525);
  c.fillStyle = '#f2c844'; rr(c, 365, 455, 120, 120, 8); c.fill();
  c.strokeStyle = '#2d323d'; c.lineWidth = 4; rr(c, 371, 461, 108, 108, 5); c.stroke();
  c.fillStyle = '#222630'; c.font = '800 18px sans-serif'; c.textAlign = 'center'; c.fillText('BUS', 425, 505); c.fillText('STOP', 425, 532);
  c.fillStyle = '#387544'; c.fillRect(1755, 650, 95, 155); c.fillStyle = '#222630'; ell(c, 1775, 808, 16, 16); c.fill(); ell(c, 1835, 808, 16, 16); c.fill();
  c.fillStyle = '#385478'; c.fillRect(465, 525, 105, hz - 525); // Cửa chính
  c.fillStyle = night ? '#595f6e' : '#e8e4dc'; c.fillRect(1045, 515, 495, hz - 515); // Cửa garage
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 3;
  for (let y = 570; y < hz; y += 52) { c.beginPath(); c.moveTo(1045, y); c.lineTo(1540, y); c.stroke(); }
  // Vỉa hè + đường nhựa + lối lái xe + hòm thư + xe hơi
  c.fillStyle = '#c4c7cc'; c.fillRect(0, hz, W, 85);
  c.fillStyle = '#5c6270'; c.fillRect(0, hz + 85, W, H - hz - 85);
  c.fillStyle = '#755238'; c.fillRect(595, 725, 16, 155);
  c.fillStyle = '#2d323d'; rr(c, 575, 670, 58, 60, 16); c.fill();
  car3D(c, 1320, hz + 65, 320, 145, { col: '#5a697d' });
  vignette(c, W, H, night ? .34 : .16);
}

function drawParkingStorefront(c, W = 1920, H = 1080, { sign = 'BAKERY · DELI' } = {}) {
  const hz = 650;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });
  // Tòa nhà cửa hàng + mái hiên + chữ nổi
  c.fillStyle = '#e8dfd1'; c.fillRect(980, 275, 940, hz - 275);
  c.fillStyle = '#386b58'; c.fillRect(960, 260, 960, 38);
  c.fillStyle = '#2d5c4e'; c.font = '900 44px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(sign, 1440, 355);
  windowGlass(c, 1050, 415, 760, 215, { tint: 'rgba(130,175,205,.38)' });
  // Cây mùa thu tán vàng/đỏ nhiều lớp (cityTree)
  for (const [tx, th, col] of [[240, 320, '#e09b38'], [460, 290, '#d96241'], [760, 270, '#e8b948']]) {
    cityTree(c, tx, hz + 8, th, { leafCol: col, trunkCol: '#6b4e38' });
  }
  // Bãi đỗ xe nhựa + vạch kẻ + 2 xe hơi đa loại (SUV + Sedan)
  c.fillStyle = '#5c6068'; c.fillRect(0, hz, W, H - hz);
  c.strokeStyle = '#e8c44c'; c.lineWidth = 8;
  for (let x = 220; x < W; x += 380) { c.beginPath(); c.moveTo(x, hz + 35); c.lineTo(x + 190, H); c.stroke(); }
  car3D(c, 360, hz + 125, 350, 158, { type: 'suv', col: '#cfd4dc', dir: 1 });
  car3D(c, 1180, hz + 95, 310, 138, { type: 'sedan', col: '#4a5a70', dir: -1 });
  vignette(c, W, H, .18);
}

function drawSoccerFieldNight(c, W = 1920, H = 1080) {
  const hz = 540;
  drawSkyClouds(c, W, H, { tod: 'night', horizonY: hz });
  // Nhà xa có cửa sổ sáng vàng mờ DOF
  cameraDOF(c, 2, gc => {
    gc.fillStyle = '#473c63'; gc.fillRect(0, 190, W, hz - 190);
    gc.fillStyle = '#f2c86b';
    for (let x = 140; x < W - 100; x += 220) { rr(gc, x, 310, 56, 84, 18); gc.fill(); }
  });
  chainLinkFence(c, 0, 80, W, hz - 80, { posts: 6, wallCol: '#4f5770' });
  // Khung thành bóng đá
  c.strokeStyle = '#d4d8e0'; c.lineWidth = 14;
  c.strokeRect(720, 115, 960, 420);
  // Mặt sân tối + vũng sáng elip mềm + vạch đứt đoạn + ghế băng
  c.fillStyle = '#5c4b69'; c.fillRect(0, hz, W, H - hz);
  const lp = c.createRadialGradient(W * .58, 860, 30, W * .58, 860, 380);
  lp.addColorStop(0, 'rgba(210,190,235,.18)'); lp.addColorStop(1, 'rgba(210,190,235,0)');
  c.fillStyle = lp; c.fillRect(0, hz, W, H - hz);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 5; c.setLineDash([28, 22]);
  c.beginPath(); c.moveTo(0, 665); c.lineTo(W, 665); c.stroke(); c.setLineDash([]);
  // Ghế băng sân bóng
  c.fillStyle = '#7a6063'; c.fillRect(350, 645, 760, 26); c.fillRect(350, 710, 760, 28);
  c.fillStyle = '#241e2e'; c.fillRect(420, 635, 16, 220); c.fillRect(1020, 635, 16, 220);
  vignette(c, W, H, .36);
}

function drawStadiumNight(c, W = 1920, H = 1080, { title = 'INVINCIBLE!' } = {}) {
  drawSkyClouds(c, W, H, { tod: 'night', horizonY: 420 });
  // 3 tầng khán đài + hàng nghìn khán giả crowdDots
  c.fillStyle = '#2d294a'; c.fillRect(0, 420, W, H - 420);
  crowdDots(c, 0, 470, W, 130, { rows: 6, cols: 60, seed: 1 });
  crowdDots(c, 0, 640, W, 165, { rows: 7, cols: 56, seed: 2 });
  crowdDots(c, 0, 845, W, 225, { rows: 8, cols: 52, seed: 3 });
  // Màn hình Jumbotron giữa sân
  c.fillStyle = '#191d2b'; c.fillRect(460, 290, 1000, 240);
  const jg = c.createLinearGradient(480, 310, 1440, 510);
  jg.addColorStop(0, '#1e6e5c'); jg.addColorStop(.5, '#46c49e'); jg.addColorStop(1, '#1e6e5c');
  c.fillStyle = jg; c.fillRect(480, 310, 960, 200);
  c.fillStyle = '#ffffff'; c.font = '900 84px Fredoka, sans-serif'; c.textAlign = 'center';
  c.fillText(title, W * .5, 438);
  // 2 dàn đèn pha + tia sáng spotlightBeams
  spotlightBeams(c, [
    { tx: 180, ty: 290, tw: 120, bx: 520, by: H, bw: 560 },
    { tx: 1740, ty: 290, tw: 120, bx: 1400, by: H, bw: 560 },
  ], { col: '235,245,255', alpha: .14 });
  vignette(c, W, H, .30);
}

function drawOceanPierSunset(c, W = 1920, H = 1080) {
  const hz = 520;
  drawSkyClouds(c, W, H, { tod: 'sunset', horizonY: hz });
  // Mặt biển hoàng hôn + vệt phản chiếu nắng lấp lánh
  const og = c.createLinearGradient(0, hz, 0, H);
  og.addColorStop(0, '#4c4f73'); og.addColorStop(.5, '#3b4263'); og.addColorStop(1, '#272c45');
  c.fillStyle = og; c.fillRect(0, hz, W, H - hz);
  c.fillStyle = 'rgba(255,220,165,.42)';
  for (let y = hz + 12; y < H - 40; y += 22) {
    const w = mix(280, 620, (y - hz) / (H - hz));
    rr(c, W * .52 - w * .5, y, w, 6, 3); c.fill();
  }
  // Cầu cảng gỗ 1 điểm tụ chạy ra biển
  c.fillStyle = '#6e5242';
  c.beginPath(); c.moveTo(W * .46, hz + 30); c.lineTo(W * .54, hz + 30); c.lineTo(W * .78, H); c.lineTo(W * .22, H); c.closePath(); c.fill();
  c.strokeStyle = '#3d2c22'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(W * .46, hz - 8); c.lineTo(W * .22, H - 140); c.moveTo(W * .54, hz - 8); c.lineTo(W * .78, H - 140); c.stroke();
  vignette(c, W, H, .22);
}

function drawCarCabinPOV(c, W = 1920, H = 1080) {
  // Góc nhìn từ trong cabin xe hơi chuẩn u3.mp4: phố mờ DOF ngoài kính chắn gió + taplo + vô lăng + GPS
  cameraDOF(c, 5, gc => {
    drawSkyClouds(gc, W, 620, { tod: 'day' });
    gc.fillStyle = '#5c6270'; gc.fillRect(0, 540, W, 260);
    gc.strokeStyle = '#f2f0ec'; gc.lineWidth = 10;
    gc.beginPath(); gc.moveTo(W * .48, 540); gc.lineTo(260, 800); gc.moveTo(W * .52, 540); gc.lineTo(1660, 800); gc.stroke();
    gc.fillStyle = '#e09638'; ell(gc, 420, 460, 75, 75); gc.fill(); ell(gc, 1480, 440, 82, 82); gc.fill();
  });
  windowGlass(c, 0, 0, W, 740, { tint: 'rgba(180,210,235,.08)', streak: 'rgba(255,255,255,.12)' });
  // Khung trần xe & gương chiếu hậu
  c.fillStyle = '#1f232e'; c.fillRect(0, 0, W, 72);
  c.fillStyle = '#2d3342'; rr(c, W * .44, 65, 220, 52, 12); c.fill();
  // Taplo + vô lăng + màn hình GPS + cốc cà phê đỏ
  c.fillStyle = '#232834'; c.fillRect(0, 730, W, H - 730);
  c.fillStyle = '#2f3646'; c.fillRect(0, 730, W, 22);
  c.strokeStyle = '#14171f'; c.lineWidth = 28; ell(c, 540, 860, 175, 175); c.stroke();
  // Màn hình GPS giữa taplo
  c.fillStyle = '#12151d'; rr(c, 1160, 690, 420, 290, 14); c.fill();
  c.fillStyle = '#22384a'; rr(c, 1178, 708, 384, 254, 8); c.fill();
  c.strokeStyle = '#6cf0a8'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(1370, 940); c.lineTo(1370, 790); c.lineTo(1480, 790); c.stroke();
  c.fillStyle = '#f2f5f8'; c.font = '800 32px sans-serif'; c.textAlign = 'left'; c.fillText('500 FT →', 1205, 756);
  // Cốc cà phê đỏ
  c.fillStyle = '#c9413b'; rr(c, 1020, 765, 72, 105, 8); c.fill();
  vignette(c, W, H, .28);
}

export { drawSkyClouds, drawDesertHighway, drawSuburbanStreet, drawParkingStorefront, drawSoccerFieldNight, drawStadiumNight, drawOceanPierSunset, drawCarCabinPOV };
