// worldSets.js — 6 bối cảnh mở rộng chuẩn 2.5D chi tiết: Thư viện, Thành phố, Ngã tư/Xe cộ, Sông/Cầu, Biển & Quầy thu ngân siêu thị
import { rr, ell, shadeHex, mix } from '../core/canvas.js';
import {
  wallBanded, floorGrid, windowGlass, godRays, wallClock,
  cameraDOF, castGroundShadow, ambientOcclusion, vignette,
} from './scene2d.js';
import { drawSkyClouds } from './exteriors.js';
import { drawVehicle, sedan25D, suv25D, taxi25D, bus25D, bike25D } from './vehicles.js';
import { palmTree, cityTree, trafficLight, beachUmbrella, building25D, archBridge, checkoutCounter } from './props.js';

function drawLibrary(c, W = 1920, H = 1080, { floorY = 785 } = {}) {
  // Thư viện chi tiết cao: kệ sách 5 tầng 2 bên, cửa sổ cao hắt godRays, bàn đọc + ghế + sách mở + đèn xanh cổ điển
  wallBanded(c, 0, 0, W, floorY, { topCol: '#e3d9c8', botCol: '#9c7e60', split: .72, baseCol: '#694e38' });
  ambientOcclusion(c, 0, 0, W, 36, { dir: 'down', alpha: .14 });
  const fg = c.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#8c694a'); fg.addColorStop(1, '#a8815e');
  c.fillStyle = fg; c.fillRect(0, floorY, W, H - floorY);
  floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: 'rgba(40,24,12,.14)' });

  // 2 cửa sổ cao giữa tường có khung chia ô + godRays
  for (const wx of [690, 1020]) {
    windowGlass(c, wx, 110, 210, 420, { tint: 'rgba(175,215,240,.42)', r: 8 });
    c.strokeStyle = '#6e5038'; c.lineWidth = 8; c.strokeRect(wx, 110, 210, 420);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(wx + 105, 110); c.lineTo(wx + 105, 530);
    c.moveTo(wx, 250); c.lineTo(wx + 210, 250);
    c.moveTo(wx, 390); c.lineTo(wx + 210, 390);
    c.stroke();
  }
  godRays(c, [[690, 530, 900, 530, 1080, H, 760, H], [1020, 530, 1230, 530, 1440, H, 1100, H]], 'rgba(255,235,190,.10)');

  // 2 hệ kệ sách cao 5 tầng đầy sách nhiều màu hai bên
  const bookCols = ['#b8433b', '#3a668c', '#4b7d54', '#d9a441', '#754e82', '#c96f3b', '#4d5d73'];
  for (const sx of [60, 1340]) {
    c.fillStyle = '#6e4e35'; c.fillRect(sx, 110, 520, floorY - 110);
    c.fillStyle = '#856043'; c.fillRect(sx - 8, 98, 536, 16);
    for (let r = 0; r < 5; r++) {
      const sy = 225 + r * 112;
      c.fillStyle = '#4f3624'; c.fillRect(sx + 14, sy - 92, 492, 92);
      for (let bx = sx + 22, k = 0; bx < sx + 485; bx += 22 + (k % 3) * 6, k++) {
        const bw = 18 + (k % 2) * 5, bh = 62 + ((r * 7 + k * 5) % 24);
        c.fillStyle = bookCols[(r * 5 + k * 3) % bookCols.length];
        c.fillRect(bx, sy - bh, bw, bh);
        c.fillStyle = 'rgba(255,255,255,.20)'; c.fillRect(bx + 3, sy - bh + 10, bw - 6, 4);
      }
      c.fillStyle = '#8a6445'; c.fillRect(sx + 8, sy, 504, 14);
    }
  }

  // Biển treo QUIET ZONE + đồng hồ
  c.fillStyle = '#2d4a3e'; rr(c, 770, 34, 380, 54, 8); c.fill();
  c.fillStyle = '#f2e8d5'; c.font = '800 24px sans-serif'; c.textAlign = 'center'; c.fillText('LIBRARY · QUIET ZONE', 960, 69);
  wallClock(c, 960, 175, 42, { frameCol: '#694e38', hour: 2, min: 30 });

  // 2 ghế gỗ sau bàn đọc
  for (const gx of [750, 1170]) {
    c.fillStyle = '#5c3f29'; rr(c, gx - 42, 650, 84, 72, 10); c.fill();
    c.fillStyle = '#735036'; rr(c, gx - 34, 658, 68, 46, 6); c.fill();
  }
  // Bàn đọc sách dài 2.5D + chân bàn + chồng sách + 2 đèn bàn xanh cổ điển có quầng sáng ấm
  castGroundShadow(c, 960, floorY + 75, 450, 26, 0, .24);
  c.fillStyle = '#573c27';
  c.fillRect(620, 770, 22, 85); c.fillRect(1278, 770, 22, 85);
  c.fillStyle = '#735036'; c.fillRect(580, 745, 760, 38);
  c.fillStyle = '#9c7250';
  c.beginPath(); c.moveTo(580, 745); c.lineTo(630, 702); c.lineTo(1290, 702); c.lineTo(1340, 745); c.closePath(); c.fill();
  // Chồng sách & cuốn sách đang mở giữa bàn
  c.fillStyle = '#3a668c'; rr(c, 910, 694, 86, 16, 3); c.fill();
  c.fillStyle = '#b8433b'; rr(c, 916, 679, 76, 15, 3); c.fill();
  c.fillStyle = '#faf5e8'; rr(c, 815, 712, 74, 14, 3); c.fill();
  for (const lx of [760, 1160]) {
    const lg = c.createRadialGradient(lx, 668, 8, lx, 695, 115);
    lg.addColorStop(0, 'rgba(255,232,155,.32)'); lg.addColorStop(1, 'rgba(255,232,155,0)');
    c.fillStyle = lg; ell(c, lx, 695, 115, 65); c.fill();
    c.fillStyle = '#b8903e'; rr(c, lx - 18, 702, 36, 10, 4); c.fill();
    c.fillStyle = '#c49d4b'; c.fillRect(lx - 5, 655, 10, 50);
    c.fillStyle = '#2d7a58'; rr(c, lx - 36, 630, 72, 28, 8); c.fill();
  }
  vignette(c, W, H, .22);
}

function drawCityDowntown(c, W = 1920, H = 1080, { night = false } = {}) {
  // Thành phố hiện đại 2.5D: 2 lớp skyline, cao ốc có mặt bên 3D + tầng trệt cửa kính + cây xanh + Taxi & Bus chi tiết
  const hz = 740;
  drawSkyClouds(c, W, H, { tod: night ? 'night' : 'day', horizonY: hz });

  // Lớp cao ốc xa (mờ khí quyển)
  c.fillStyle = night ? '#272c4a' : '#9eb3c9';
  for (const [bx, bw, bh] of [[40, 210, 430], [290, 185, 530], [540, 230, 400], [840, 195, 570], [1110, 240, 470], [1420, 200, 540], [1690, 210, 420]]) {
    c.fillRect(bx, hz - bh, bw, bh);
  }

  // Lớp cao ốc gần 2.5D có mặt bên, tầng trệt, mái hiên & biển hiệu
  const specs = [
    { x: 10, w: 265, h: 380, col: night ? '#1f243d' : '#738599', awning: '#c94b42', sign: 'COFFEE' },
    { x: 325, w: 290, h: 470, col: night ? '#262b47' : '#8594a6', awning: '#356b8c', sign: 'METRO BANK' },
    { x: 675, w: 255, h: 345, col: night ? '#232842' : '#8c837a', awning: '#4a7d52', sign: 'BOOKSHOP' },
    { x: 990, w: 320, h: 500, col: night ? '#1d2238' : '#6c7c91', awning: null, sign: 'GRAND TOWER' },
    { x: 1370, w: 270, h: 400, col: night ? '#282e4a' : '#808fa1', awning: '#d98a36', sign: 'BAKERY' },
    { x: 1695, w: 215, h: 435, col: night ? '#20253e' : '#758294', awning: '#3b5c7d', sign: 'HOTEL' },
  ];
  for (const b of specs) {
    building25D(c, b.x, hz - b.h, b.w, b.h, {
      col: b.col, sideW: 34, sideDir: 1, night, awningCol: b.awning, sign: b.sign, roofProps: true,
    });
  }

  // Vỉa hè có bó vỉa + cây xanh đô thị + đường nhựa có vạch kẻ
  c.fillStyle = night ? '#484d5e' : '#cfd3d9'; c.fillRect(0, hz, W, 62);
  c.fillStyle = night ? '#383d4c' : '#aeb4bf'; c.fillRect(0, hz + 54, W, 10);
  c.fillStyle = night ? '#272b36' : '#525866'; c.fillRect(0, hz + 64, W, H - hz - 64);
  // Vạch đứt chia làn đường
  c.strokeStyle = '#e8c848'; c.lineWidth = 6; c.setLineDash([42, 34]);
  c.beginPath(); c.moveTo(0, hz + 205); c.lineTo(W, hz + 205); c.stroke(); c.setLineDash([]);
  // Vạch sang đường
  c.fillStyle = 'rgba(240,244,250,.85)';
  for (let y = hz + 82; y < H - 24; y += 44) c.fillRect(830, y, 260, 22);

  // Cây xanh vỉa hè + cột đèn đường chi tiết
  cityTree(c, 298, hz + 34, 185, { leafCol: night ? '#2d5239' : '#528c4d', planter: true });
  cityTree(c, 1345, hz + 34, 180, { leafCol: night ? '#2d5239' : '#4a8247', planter: true });
  for (const px of [580, 1595]) {
    c.fillStyle = '#363b47'; c.fillRect(px, 390, 12, hz - 365); c.fillRect(px, 390, 74, 10);
    c.fillStyle = night ? '#fff2b0' : '#cfd5de'; rr(c, px + 52, 398, 28, 10, 4); c.fill();
    if (night) {
      const g = c.createRadialGradient(px + 65, 412, 8, px + 65, 412, 180);
      g.addColorStop(0, 'rgba(255,230,155,.52)'); g.addColorStop(1, 'rgba(255,230,155,0)');
      c.fillStyle = g; c.fillRect(px - 115, 232, 360, 360);
    }
  }

  // Xe cộ đa dạng chạy đúng làn đường ngang (trên: phải→trái, dưới: trái→phải)
  bus25D(c, 1460, hz + 150, 420, 165, { col: '#3b74a8', dir: -1, route: '18' });
  taxi25D(c, 450, hz + 245, 360, 148, { dir: 1, lights: night });
  bike25D(c, 1140, hz + 44, 110, 72, { col: '#d9534f', dir: 1 });
  vignette(c, W, H, night ? .36 : .18);
}

function drawCrosswalkStreet(c, W = 1920, H = 1080, { light = 'green' } = {}) {
  // Đường phố & ngã tư 1 điểm tụ chi tiết cao:
  // Skyline cao ốc cuối đường + 2 dãy nhà phố nhấp nhô có mặt hông 3D, cửa sổ chia ô, mái hiên, biển hiệu
  // + vỉa hè lát gạch tụ & bó vỉa 3D + vạch dừng STOP + vạch ngựa vằn + cột đèn, trụ cứu hỏa, đèn giao thông có đèn đi bộ + xe đúng làn/tỷ lệ
  const hz = 540, vpX = W * 0.5;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });

  // 1. Lớp skyline thành phố xa ở cuối đường (tránh cảm giác đường cắt cụt ra trời)
  c.fillStyle = '#a8bdd1';
  for (const [bx, bw, bh] of [[680, 72, 165], [760, 58, 225], [828, 86, 185], [925, 64, 245], [998, 78, 195], [1085, 68, 210], [1160, 82, 155]]) {
    c.fillRect(bx, hz - bh, bw, bh + 10);
  }
  c.fillStyle = '#8fa6bd';
  for (const [bx, bw, bh] of [[730, 62, 125], [805, 74, 145], [895, 70, 158], [975, 84, 130], [1068, 66, 142], [1140, 72, 118]]) {
    c.fillRect(bx, hz - bh, bw, bh + 10);
  }
  // Hàng cây mờ cuối phố nối liền mặt đất
  c.fillStyle = '#6f9975';
  for (let x = 720; x <= 1200; x += 48) { ell(c, x, hz - 6, 36, 22); c.fill(); }

  // 2. Đường nhựa 1 điểm tụ + Vỉa hè lát gạch tụ + Bó vỉa 3D (curb)
  // Nền vỉa hè 2 bên
  c.fillStyle = '#d3d6dc';
  c.fillRect(0, hz, W, H - hz);
  // Mạch gạch vỉa hè tụ về vpX & ngang tăng dần khoảng cách
  c.strokeStyle = 'rgba(70,78,92,0.14)'; c.lineWidth = 2;
  for (const sx of [-1, 1]) {
    for (const f of [0.35, 0.7]) {
      const bx = sx < 0 ? mix(0, 150, f) : mix(W - 150, W, f);
      c.beginPath(); c.moveTo(vpX + sx * 165, hz); c.lineTo(bx, H); c.stroke();
    }
  }
  for (let r = 1; r <= 7; r++) {
    const u = (r / 7) * (r / 7);
    const ry = mix(hz + 14, H, u);
    c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke();
  }

  // Mặt đường nhựa hình thang có gradient chiều sâu
  const roadLTop = vpX - 135, roadRTop = vpX + 135;
  const roadLBot = 165, roadRBot = W - 165;
  const rg = c.createLinearGradient(0, hz, 0, H);
  rg.addColorStop(0, '#666d7d'); rg.addColorStop(0.35, '#525866'); rg.addColorStop(1, '#414652');
  c.fillStyle = rg;
  c.beginPath();
  c.moveTo(roadLTop, hz); c.lineTo(roadRTop, hz);
  c.lineTo(roadRBot, H); c.lineTo(roadLBot, H);
  c.closePath(); c.fill();

  // Bó vỉa 3D (mặt đứng tối + viền trên sáng) dọc 2 mép đường
  for (const [xt, xb, s] of [[roadLTop, roadLBot, -1], [roadRTop, roadRBot, 1]]) {
    c.fillStyle = '#9aa0ac';
    c.beginPath();
    c.moveTo(xt, hz); c.lineTo(xb, H); c.lineTo(xb - s * 18, H); c.lineTo(xt - s * 4, hz);
    c.closePath(); c.fill();
    c.strokeStyle = '#eceff5'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(xt, hz); c.lineTo(xb, H); c.stroke();
  }

  // Bóng đổ nắng chéo nhẹ từ dãy nhà bên trái hắt xuống mặt đường
  c.fillStyle = 'rgba(22,28,42,0.12)';
  c.beginPath();
  c.moveTo(roadLTop, hz); c.lineTo(vpX - 30, hz); c.lineTo(vpX - 180, H); c.lineTo(roadLBot, H);
  c.closePath(); c.fill();

  // Vạch vàng đôi giữa đường + vạch trắng đứt đoạn chia làn phụ
  c.strokeStyle = '#e8c448'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(vpX - 3, hz); c.lineTo(vpX - 9, 865); c.stroke();
  c.beginPath(); c.moveTo(vpX + 3, hz); c.lineTo(vpX + 9, 865); c.stroke();
  c.strokeStyle = 'rgba(240,244,250,0.45)'; c.lineWidth = 3; c.setLineDash([20, 26]);
  c.beginPath(); c.moveTo(vpX - 68, hz); c.lineTo(mix(roadLBot, vpX, 0.5), 865); c.stroke();
  c.beginPath(); c.moveTo(vpX + 68, hz); c.lineTo(mix(vpX, roadRBot, 0.5), 865); c.stroke();
  c.setLineDash([]);

  // Vạch dừng xe trắng đậm (STOP LINE) trước vạch ngựa vằn
  c.fillStyle = 'rgba(245,247,250,0.85)';
  c.beginPath();
  c.moveTo(mix(roadLTop, roadLBot, 0.59), 856); c.lineTo(vpX - 14, 856);
  c.lineTo(vpX - 16, 870); c.lineTo(mix(roadLTop, roadLBot, 0.61), 870);
  c.closePath(); c.fill();

  // Vạch sang đường ngựa vằn hình thang chuẩn phối cảnh
  c.fillStyle = 'rgba(245,247,250,0.90)';
  for (let i = -3; i <= 3; i++) {
    const tx = vpX + i * 162, bx = vpX + i * 198;
    c.beginPath();
    c.moveTo(tx - 38, 888); c.lineTo(tx + 38, 888);
    c.lineTo(bx + 48, 1022); c.lineTo(bx - 48, 1022);
    c.closePath(); c.fill();
  }

  // 3. 2 dãy nhà phố 2 bên (từ xa tới gần để nhà gần che đúng nhà xa, có mặt hông 3D, chiều cao nhấp nhô, cửa sổ chia ô & mái hiên)
  const drawStreetRow = side => {
    const buildings = side < 0
      ? [
          { t0: 0.78, t1: 0.96, hScale: 0.72, col: '#b8a99a', awning: '#4a6b8c', sign: 'CAFE', floors: 3 },
          { t0: 0.56, t1: 0.78, hScale: 0.95, col: '#c9a68b', awning: '#3b7a57', sign: 'DELI', floors: 3 },
          { t0: 0.30, t1: 0.56, hScale: 0.78, col: '#d4c3b0', awning: '#c94b42', sign: 'BOOKS', floors: 2 },
          { t0: 0.00, t1: 0.30, hScale: 1.05, col: '#bfa58e', awning: '#d98a36', sign: 'BAKERY', floors: 3 },
        ]
      : [
          { t0: 0.78, t1: 0.96, hScale: 0.84, col: '#9fb0c4', awning: '#5a8a52', sign: 'MART', floors: 3 },
          { t0: 0.56, t1: 0.78, hScale: 0.74, col: '#b8c4d1', awning: '#c95a4b', sign: 'CAFE', floors: 2 },
          { t0: 0.30, t1: 0.56, hScale: 0.98, col: '#a8b7c7', awning: '#3b668c', sign: 'STUDIO', floors: 3 },
          { t0: 0.00, t1: 0.30, hScale: 0.86, col: '#c4cdd6', awning: '#8a5a8c', sign: 'PHARMACY', floors: 3 },
        ];

    const xOut = side < 0 ? 0 : W;
    const xIn = vpX + side * 215;
    const baseBotOut = 835, baseBotIn = hz + 10;

    for (const b of buildings) {
      // Nội suy phi tuyến nhẹ cho khoảng cách phối cảnh chân thực
      const p0 = Math.pow(b.t0, 0.85), p1 = Math.pow(b.t1, 0.85);
      const x0 = mix(xOut, xIn, p0), x1 = mix(xOut, xIn, p1);
      const yb0 = mix(baseBotOut, baseBotIn, p0), yb1 = mix(baseBotOut, baseBotIn, p1);
      const h0 = mix(640, 125, p0) * b.hScale;
      const h1 = mix(640, 125, p1) * b.hScale;
      const yt0 = yb0 - h0, yt1 = yb1 - h1;

      // Mặt hông 3D (hướng về phía trước) giúp nhà nổi khối rõ rệt
      const sideW = Math.max(8, (1 - p1) * 34);
      c.fillStyle = shadeHex(b.col, -0.22);
      c.beginPath();
      c.moveTo(x1, yt1); c.lineTo(x1 - side * sideW, yt1 + sideW * 0.25);
      c.lineTo(x1 - side * sideW, yb1); c.lineTo(x1, yb1);
      c.closePath(); c.fill();

      // Mặt tiền chính theo phối cảnh 1 điểm tụ
      const wg = c.createLinearGradient(x0, yt0, x1, yt1);
      wg.addColorStop(0, shadeHex(b.col, 0.06)); wg.addColorStop(1, shadeHex(b.col, -0.08));
      c.fillStyle = wg;
      c.beginPath();
      c.moveTo(x0, yt0); c.lineTo(x1, yt1); c.lineTo(x1, yb1); c.lineTo(x0, yb0);
      c.closePath(); c.fill();

      // Gờ mái (cornice) nổi phía trên
      c.fillStyle = shadeHex(b.col, -0.26);
      c.beginPath();
      c.moveTo(x0, yt0); c.lineTo(x1, yt1);
      c.lineTo(x1, yt1 + h1 * 0.045); c.lineTo(x0, yt0 + h0 * 0.045);
      c.closePath(); c.fill();

      // Cửa sổ các tầng trên (mỗi tầng 2 cửa sổ hình thang có khung & bậu cửa)
      for (let fl = 0; fl < b.floors - 1; fl++) {
        const fyTop = 0.14 + fl * 0.24;
        const fyBot = fyTop + 0.16;
        for (const [u0, u1] of [[0.14, 0.44], [0.56, 0.86]]) {
          const wx0 = mix(x0, x1, u0), wx1 = mix(x0, x1, u1);
          const wy0t = mix(yt0, yb0, fyTop) * (1 - u0) + mix(yt1, yb1, fyTop) * u0;
          const wy1t = mix(yt0, yb0, fyTop) * (1 - u1) + mix(yt1, yb1, fyTop) * u1;
          const wy0b = mix(yt0, yb0, fyBot) * (1 - u0) + mix(yt1, yb1, fyBot) * u0;
          const wy1b = mix(yt0, yb0, fyBot) * (1 - u1) + mix(yt1, yb1, fyBot) * u1;
          // Kính cửa sổ
          c.fillStyle = '#89b4d4';
          c.beginPath(); c.moveTo(wx0, wy0t); c.lineTo(wx1, wy1t); c.lineTo(wx1, wy1b); c.lineTo(wx0, wy0b); c.closePath(); c.fill();
          // Khung cửa sáng & chia đôi giữa
          c.strokeStyle = '#f0ede6'; c.lineWidth = Math.max(1.5, (1 - p1) * 3.5);
          c.stroke();
          c.beginPath();
          c.moveTo((wx0 + wx1) * 0.5, (wy0t + wy1t) * 0.5); c.lineTo((wx0 + wx1) * 0.5, (wy0b + wy1b) * 0.5);
          c.stroke();
          // Bậu cửa sổ tối dưới đáy
          c.fillStyle = shadeHex(b.col, -0.30);
          c.beginPath();
          c.moveTo(wx0, wy0b); c.lineTo(wx1, wy1b);
          c.lineTo(wx1, wy1b + 4); c.lineTo(wx0, wy0b + 6);
          c.closePath(); c.fill();
        }
      }

      // Tầng trệt: cửa kính cửa hàng + cửa ra vào + mái hiên sọc
      const gy0 = mix(yt0, yb0, 0.70), gy1 = mix(yt1, yb1, 0.70);
      c.fillStyle = shadeHex(b.col, -0.18);
      c.beginPath(); c.moveTo(x0, gy0); c.lineTo(x1, gy1); c.lineTo(x1, yb1); c.lineTo(x0, yb0); c.closePath(); c.fill();
      // Kính mặt tiền cửa hàng
      const gx0 = mix(x0, x1, 0.10), gx1 = mix(x0, x1, 0.90);
      const gyt0 = mix(gy0, gy1, 0.10) + (yb0 - gy0) * 0.18;
      const gyt1 = mix(gy0, gy1, 0.90) + (yb1 - gy1) * 0.18;
      const gyb0 = mix(yb0, yb1, 0.10) - 4, gyb1 = mix(yb0, yb1, 0.90) - 4;
      c.fillStyle = 'rgba(130,178,210,0.68)';
      c.beginPath(); c.moveTo(gx0, gyt0); c.lineTo(gx1, gyt1); c.lineTo(gx1, gyb1); c.lineTo(gx0, gyb0); c.closePath(); c.fill();
      // Mái hiên sọc 2 màu
      for (let s = 0; s < 6; s++) {
        const su0 = s / 6, su1 = (s + 1) / 6;
        const ax0 = mix(x0, x1, su0), ax1 = mix(x0, x1, su1);
        const ay0 = mix(gy0, gy1, su0), ay1 = mix(gy0, gy1, su1);
        const ah0 = mix(yb0 - gy0, yb1 - gy1, su0) * 0.24;
        const ah1 = mix(yb0 - gy0, yb1 - gy1, su1) * 0.24;
        c.fillStyle = s % 2 === 0 ? b.awning : '#f5f2eb';
        c.beginPath();
        c.moveTo(ax0, ay0); c.lineTo(ax1, ay1); c.lineTo(ax1, ay1 + ah1); c.lineTo(ax0, ay0 + ah0);
        c.closePath(); c.fill();
      }
      // Biển hiệu cửa hàng đặt ngay phía trên mái hiên
      if (b.t0 < 0.65) {
        const sx = mix(x0, x1, 0.48), sy = mix(gy0, gy1, 0.48) - (yb0 - gy0) * 0.14;
        const sw = Math.max(46, (1 - p0) * 86), sh = Math.max(18, (1 - p0) * 28);
        c.fillStyle = '#222836'; rr(c, sx - sw * 0.5, sy - sh * 0.5, sw, sh, 4); c.fill();
        c.fillStyle = '#faf6eb'; c.font = `800 ${Math.max(9, Math.round(sh * 0.52))}px sans-serif`;
        c.textAlign = 'center'; c.fillText(b.sign, sx, sy + sh * 0.19);
      }
    }
  };
  drawStreetRow(-1);
  drawStreetRow(1);

  // 4. Hàng cây xanh, cột đèn đường (đặt sát mép bó vỉa để không che biển cửa hàng) & trụ cứu hỏa
  for (const u of [0.16, 0.44, 0.72]) {
    const ty = mix(hz + 18, H - 185, u);
    const th = mix(82, 235, u);
    const lx = mix(vpX - 185, 118, u);
    const rx = mix(vpX + 185, W - 118, u);
    // Cột đèn đường đặt gần mép bó vỉa, tay vươn ra mặt đường
    if (u > 0.3) {
      const curbL = mix(roadLTop, roadLBot, (ty - hz) / (H - hz)) - 14;
      const curbR = mix(roadRTop, roadRBot, (ty - hz) / (H - hz)) + 14;
      for (const [px, dir] of [[curbL, 1], [curbR, -1]]) {
        const lh = mix(130, 340, u);
        c.fillStyle = '#363d4d'; c.fillRect(px - 4, ty - lh, 8, lh);
        c.fillRect(dir > 0 ? px : px - lh * 0.24, ty - lh, lh * 0.24, 6);
        c.fillStyle = '#eef2f8'; ell(c, px + dir * lh * 0.21, ty - lh + 8, 9 * u + 3, 5 * u + 2); c.fill();
      }
    }
    cityTree(c, lx, ty, th, { leafCol: '#4c8749', planter: true });
    cityTree(c, rx, ty, th, { leafCol: '#528f4e', planter: true });
  }
  // Trụ cứu hỏa đỏ bên lề trái & biển báo người đi bộ vàng có icon người đi bộ
  c.fillStyle = '#cf433c'; rr(c, 222, 795, 22, 44, 6); c.fill();
  c.fillStyle = '#a8322c'; rr(c, 218, 804, 30, 8, 3); c.fill(); rr(c, 225, 788, 16, 8, 4); c.fill();
  c.fillStyle = '#5c6473'; c.fillRect(262, 650, 8, 195);
  c.save(); c.translate(266, 650);
  c.save(); c.rotate(Math.PI * 0.25);
  c.fillStyle = '#f2c844'; rr(c, -28, -28, 56, 56, 6); c.fill();
  c.strokeStyle = '#222630'; c.lineWidth = 3; rr(c, -23, -23, 46, 46, 4); c.stroke();
  c.restore();
  // Biểu tượng người đi bộ màu đen chuẩn biển báo giao thông
  c.fillStyle = '#1e222b';
  ell(c, 0, -14, 4.5, 4.5); c.fill();
  c.strokeStyle = '#1e222b'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -8); c.lineTo(0, 6);
  c.moveTo(-7, -1); c.lineTo(0, -5); c.lineTo(8, 0);
  c.moveTo(-6, 17); c.lineTo(0, 6); c.lineTo(7, 17);
  c.stroke();
  c.restore();

  // 5. Xe cộ chạy ĐÚNG HƯỚNG & ĐÚNG TỶ LỆ theo 2 làn đường 1 điểm tụ:
  // Làn trái (xe đang chạy tới → view: 'front'); Làn phải (xe đang chạy vào sâu → view: 'rear')
  drawVehicle(c, vpX - 102, 635, 132, 112, { type: 'bus', view: 'front', col: '#3b74a8', route: '42' });
  drawVehicle(c, vpX - 245, 845, 275, 182, { type: 'taxi', view: 'front', lights: true });
  drawVehicle(c, vpX + 108, 650, 128, 88, { type: 'suv', view: 'rear', col: '#4a7096' });
  drawVehicle(c, vpX + 235, 830, 260, 170, { type: 'sedan', view: 'rear', col: '#c94b42' });

  // 6. Cột đèn giao thông bên phải vươn tay dài ra trên mặt đường + hộp đèn đi bộ (WALK) ở tầm mắt
  trafficLight(c, 1665, 865, 535, { state: light, dir: -1, arm: true });
  // Hộp đèn người đi bộ gắn trên thân cột đèn giao thông
  c.fillStyle = '#1f242e'; rr(c, 1645, 655, 40, 52, 6); c.fill();
  c.fillStyle = light === 'red' ? '#eef8ff' : '#ff7b3b';
  ell(c, 1665, 673, 5, 5); c.fill();
  c.fillRect(1661, 680, 8, 16);
  vignette(c, W, H, .18);
}

function drawRiverBridge(c, W = 1920, H = 1080, { sunset = false } = {}) {
  // Sông & Cầu vòm treo chuẩn kết cấu + thuyền nhỏ + xe chạy trên cầu + lối đi bộ ven sông
  const hz = 520;
  drawSkyClouds(c, W, H, { tod: sunset ? 'sunset' : 'day', horizonY: hz });

  // Bờ cây xa nhiều tầng
  c.fillStyle = sunset ? '#54425c' : '#588c5a'; c.fillRect(0, hz - 32, W, 45);
  for (let x = 60; x < W; x += 150) {
    c.fillStyle = sunset ? '#463750' : '#4a7d4e';
    ell(c, x, hz - 34, 88, 34); c.fill();
  }

  // Mặt sông xanh ngọc + gợn sóng lấp lánh
  const rg = c.createLinearGradient(0, hz, 0, 860);
  rg.addColorStop(0, sunset ? '#5e5a7a' : '#5ea6cc'); rg.addColorStop(1, sunset ? '#3d3e5e' : '#3a7ca6');
  c.fillStyle = rg; c.fillRect(0, hz, W, 340);
  c.fillStyle = 'rgba(255,255,255,.24)';
  for (let y = hz + 34; y < 825; y += 36) { rr(c, 160 + (y * 19) % 1150, y, 210, 5, 2); c.fill(); }

  // Cầu vòm treo chuẩn kỹ thuật (trụ cắm xuống sông + vòm trên cầu + cáp treo thẳng đứng)
  archBridge(c, 0, 488, W, { spans: 3, waterY: hz, sunset });

  // Xe chạy trên mặt cầu (chi tiết từ vehicles.js)
  sedan25D(c, 640, 488, 175, 72, { col: '#d9534f', dir: 1, lights: sunset });
  bus25D(c, 1340, 488, 240, 92, { col: '#e6b235', dir: -1, route: '07' });

  // Thuyền nhỏ trôi trên sông có bóng phản chiếu
  const bx = 540, by = 695;
  c.fillStyle = 'rgba(20,36,52,.22)'; ell(c, bx, by + 16, 78, 12); c.fill();
  c.fillStyle = '#f2ede4';
  c.beginPath(); c.moveTo(bx - 70, by); c.lineTo(bx + 70, by); c.lineTo(bx + 52, by + 20); c.lineTo(bx - 52, by + 20); c.closePath(); c.fill();
  c.fillStyle = '#d9534f'; c.fillRect(bx - 56, by + 4, 112, 5);
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(bx - 4, by - 4); c.lineTo(bx - 4, by - 78); c.lineTo(bx + 44, by - 12); c.closePath(); c.fill();

  // Lối đi bộ ven sông tiền cảnh + lan can có trụ
  c.fillStyle = '#bcc0c7'; c.fillRect(0, 845, W, H - 845);
  c.fillStyle = '#9ea4b0'; c.fillRect(0, 845, W, 14);
  c.strokeStyle = '#474e5c'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(0, 782); c.lineTo(W, 782); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, 814); c.lineTo(W, 814); c.stroke();
  for (let x = 80; x < W; x += 180) {
    c.fillStyle = '#3c4352'; rr(c, x - 6, 776, 12, 74, 3); c.fill();
  }
  vignette(c, W, H, .18);
}

function drawTropicalBeach(c, W = 1920, H = 1080) {
  // Biển & Bãi cát ban ngày: biển 2 tầng + thuyền buồm xa + bọt sóng 2 lớp + ô 6 múi + ghế tắm nắng + cây dừa chuẩn lá chét
  const hz = 470;
  drawSkyClouds(c, W, H, { tod: 'day', horizonY: hz });

  // Biển 2 tầng (xanh thẫm xa → xanh ngọc gần)
  const bg = c.createLinearGradient(0, hz, 0, 740);
  bg.addColorStop(0, '#2c7eb8'); bg.addColorStop(.62, '#46b5cc'); bg.addColorStop(1, '#85d9de');
  c.fillStyle = bg; c.fillRect(0, hz, W, 275);
  // Gợn sóng nhỏ & thuyền buồm xa trên chân trời
  c.fillStyle = 'rgba(255,255,255,.28)';
  for (let i = 0; i < 10; i++) { rr(c, 120 + (i * 197) % 1550, hz + 38 + (i % 4) * 44, 110, 4, 2); c.fill(); }
  c.fillStyle = '#f8f5ec';
  c.beginPath(); c.moveTo(1140, hz + 20); c.lineTo(1140, hz - 38); c.lineTo(1176, hz + 14); c.closePath(); c.fill();
  c.fillStyle = '#3c5e82'; c.fillRect(1124, hz + 18, 52, 10);

  // Bãi cát vàng ấm có độ chuyển sáng + đường bọt sóng trắng 2 lớp
  const sg = c.createLinearGradient(0, 715, 0, H);
  sg.addColorStop(0, '#e3c794'); sg.addColorStop(.25, '#edd5a6'); sg.addColorStop(1, '#f2dfb8');
  c.fillStyle = sg; c.fillRect(0, 715, W, H - 715);
  c.fillStyle = 'rgba(255,255,255,.78)';
  c.beginPath(); c.moveTo(0, 716);
  for (let x = 0; x <= W; x += 160) c.quadraticCurveTo(x + 80, 698 + (x % 320 ? 18 : -10), x + 160, 716);
  c.lineTo(W, 742); c.lineTo(0, 742); c.closePath(); c.fill();

  // Ô che nắng 6 múi cong 3D + ghế tắm nắng 2.5D bên trái
  beachUmbrella(c, 420, 915, 200, { col1: '#d94c48', col2: '#faf7f0', tilt: 0.08, chair: true });
  // Cây dừa đúng hình thái (đốt thân + 3 quả dừa + 8 tàu lá Bezier có lá chét rủ) bên phải
  palmTree(c, 1795, 965, 620, { lean: -0.25, fronds: 8, coconuts: true });
  vignette(c, W, H, .14);
}

function drawSupermarketCheckout(c, W = 1920, H = 1080, { lane = 'LANE 4' } = {}) {
  // Quầy thu ngân siêu thị chi tiết: hậu cảnh kệ hàng mờ DOF + sàn bóng + quầy checkoutCounter 2.5D + xe đẩy hàng
  const floorY = 795;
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

  // Quầy thu ngân chi tiết (băng chuyền, 4 món hàng có nhãn, máy quét laser, POS, ngăn kéo tiền, kệ kẹo 3 tầng, đèn LANE)
  checkoutCounter(c, 260, 590, 1340, floorY - 590, { lane });

  // Xe đẩy siêu thị tiền cảnh bên trái
  const tx = 135, ty = 860;
  castGroundShadow(c, tx + 65, ty + 18, 95, 14, 0, .20);
  c.strokeStyle = '#6c7585'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(tx - 10, ty - 145); c.lineTo(tx + 18, ty - 145); c.lineTo(tx + 44, ty - 30); c.lineTo(tx + 150, ty - 30);
  c.moveTo(tx + 24, ty - 125); c.lineTo(tx + 168, ty - 120); c.lineTo(tx + 152, ty - 52); c.lineTo(tx + 38, ty - 52);
  c.stroke();
  c.strokeStyle = '#8b95a6'; c.lineWidth = 2.5;
  for (let gx = tx + 52; gx < tx + 152; gx += 22) { c.beginPath(); c.moveTo(gx, ty - 122); c.lineTo(gx - 8, ty - 52); c.stroke(); }
  c.fillStyle = '#d94c48'; rr(c, tx - 18, ty - 152, 24, 14, 5); c.fill();
  for (const wx of [tx + 46, tx + 142]) { c.fillStyle = '#222630'; ell(c, wx, ty - 12, 14, 14); c.fill(); }
  vignette(c, W, H, .18);
}

export { drawLibrary, drawCityDowntown, drawCrosswalkStreet, drawRiverBridge, drawTropicalBeach, drawSupermarketCheckout };
