import { rr, ell } from '../core/canvas.js';
const FIST_SILH = new Path2D("M-0.2612 -1.3961 L-0.1292 -1.3961 L-0.1208 -1.3933 L-0.0983 -1.3792 L-0.0927 -1.3624 L-0.0927 -1.3315 L-0.0899 -1.3287 L-0.0674 -1.3287 L-0.0562 -1.3511 L-0.0449 -1.3624 L-0.0309 -1.3680 L0.0056 -1.3624 L0.0758 -1.3427 L0.0955 -1.3315 L0.1039 -1.3202 L0.1124 -1.2949 L0.1152 -1.2669 L0.1376 -1.2669 L0.1433 -1.2837 L0.1573 -1.2978 L0.1798 -1.3062 L0.2163 -1.3034 L0.3034 -1.2781 L0.3174 -1.2640 L0.3230 -1.2472 L0.3202 -1.2079 L0.3090 -1.1657 L0.3118 -1.1404 L0.3371 -1.1433 L0.3539 -1.2163 L0.3708 -1.2360 L0.3820 -1.2416 L0.4129 -1.2444 L0.4972 -1.2191 L0.4972 -1.0421 L0.4916 -1.0281 L0.4916 -1.0056 L0.4972 -1.0028 L0.4944 -0.5028 L0.4831 -0.4185 L0.4663 -0.3596 L0.4410 -0.3118 L0.4129 -0.2837 L0.4242 -0.0028 L-0.2051 -0.0028 L-0.2022 -0.0534 L-0.1966 -0.0815 L-0.1966 -0.1180 L-0.1938 -0.1208 L-0.1938 -0.2669 L-0.2022 -0.2949 L-0.2388 -0.3539 L-0.3399 -0.4888 L-0.3904 -0.5646 L-0.5000 -0.7528 L-0.5000 -0.8989 L-0.4607 -1.0112 L-0.4607 -1.0197 L-0.4438 -1.0590 L-0.4410 -1.0758 L-0.3989 -1.1854 L-0.3736 -1.2079 L-0.3146 -1.2079 L-0.3118 -1.2107 L-0.3118 -1.2388 L-0.3034 -1.2697 L-0.2978 -1.2781 L-0.2978 -1.2893 L-0.2781 -1.3539 L-0.2612 -1.3933Z");
const FIST_LINES = ["M-0.0927 -1.3455 L-0.0927 -1.3315 L-0.0899 -1.3287 L-0.0702 -1.3287 L-0.0702 -1.3258 L-0.0758 -1.3146 L-0.0787 -1.2921 L-0.0843 -1.2809 L-0.0871 -1.2556 L-0.0927 -1.2472 L-0.0927 -1.2331 L-0.1011 -1.2079 L-0.1011 -1.1938 L-0.1096 -1.1685 L-0.1124 -1.1433 L-0.1067 -1.1376 L-0.1011 -1.1376 L-0.0871 -1.1292 L-0.0730 -1.1264 L-0.0590 -1.1180 L-0.0309 -1.1096 L-0.0253 -1.1039 L0.0112 -1.0927 L0.0169 -1.0871 L0.0309 -1.0843 L0.0365 -1.0787 L0.0506 -1.0758 L0.0590 -1.0702 L0.0674 -1.0702 L0.0730 -1.0787 L0.0730 -1.0927 L0.0815 -1.1208 L0.0843 -1.1489 L0.0899 -1.1601 L0.0927 -1.1882 L0.0983 -1.2022 L0.0983 -1.2135 L0.1067 -1.2416 L0.1067 -1.2556 L0.1096 -1.2584 L0.1124 -1.2781 L0.1124 -1.2697 L0.1152 -1.2669 L0.1348 -1.2669 L0.1292 -1.2472 L0.1292 -1.2331 L0.1208 -1.2079 L0.1180 -1.1826 L0.1124 -1.1713 L0.1124 -1.1573 L0.1039 -1.1320 L0.1011 -1.1011 L0.0955 -1.0899 L0.0927 -1.0590 L0.0871 -1.0478 L0.0843 -1.0169 L0.0787 -1.0056 L0.0758 -0.9747 L0.0702 -0.9635 L0.0702 -0.9466 L0.0674 -0.9438 L0.0674 -0.8989 L0.0702 -0.8961 L0.0702 -0.8820 L0.0758 -0.8764 L0.0787 -0.8652 L0.0955 -0.8483 L0.1096 -0.8399 L0.1404 -0.8287 L0.1742 -0.8287 L0.1910 -0.8371 L0.1966 -0.8371 L0.2163 -0.8511 L0.2360 -0.8764 L0.2528 -0.9129 L0.2556 -0.9326 L0.2612 -0.9410 L0.2640 -0.9607 L0.2697 -0.9719 L0.2725 -0.9944 L0.2781 -1.0056 L0.2809 -1.0281 L0.2865 -1.0393 L0.2893 -1.0646 L0.2949 -1.0758 L0.2978 -1.1039 L0.3034 -1.1152 L0.3090 -1.1517 L0.3090 -1.1433 L0.3118 -1.1404 L0.3315 -1.1404 L0.3315 -1.1348 L0.3258 -1.1208 L0.3258 -1.1096 L0.3202 -1.0983 L0.3174 -1.0702 L0.3118 -1.0590 L0.3090 -1.0309 L0.3034 -1.0197 L0.3006 -0.9916 L0.2921 -0.9663 L0.2921 -0.9522 L0.2865 -0.9382 L0.2865 -0.9185 L0.2837 -0.9157 L0.2865 -0.8876 L0.2921 -0.8708 L0.3062 -0.8539 L0.3343 -0.8371 L0.3624 -0.8287 L0.3904 -0.8287 L0.4242 -0.8427 L0.4410 -0.8567 L0.4579 -0.8820 L0.4747 -0.9326 L0.4916 -1.0112 L0.4916 -1.0056 L0.4972 -1.0028 L0.4972 -0.9551 L0.4916 -0.9410 L0.4916 -0.9298 L0.4888 -0.9270 L0.4888 -0.9157 L0.4831 -0.9045 L0.4803 -0.8848 L0.4579 -0.8483 L0.4410 -0.8315 L0.4101 -0.8146 L0.3989 -0.8146 L0.3961 -0.8118 L0.3567 -0.8118 L0.3539 -0.8146 L0.3315 -0.8174 L0.3146 -0.8258 L0.2921 -0.8427 L0.2640 -0.8820 L0.2416 -0.8455 L0.2247 -0.8287 L0.2051 -0.8174 L0.1826 -0.8146 L0.1798 -0.8118 L0.1376 -0.8118 L0.1348 -0.8146 L0.1124 -0.8174 L0.1067 -0.8230 L0.1011 -0.8230 L0.0871 -0.8315 L0.0646 -0.8511 L0.0506 -0.8792 L0.0478 -0.9101 L0.0449 -0.9129 L0.0225 -0.8933 L0.0056 -0.8848 L-0.0028 -0.8848 L-0.0253 -0.8764 L-0.0730 -0.8736 L-0.0758 -0.8708 L-0.0674 -0.8624 L-0.0253 -0.8371 L0.0253 -0.7978 L0.0871 -0.7331 L0.1011 -0.7107 L0.1067 -0.6938 L0.0983 -0.7051 L0.0112 -0.7893 L-0.0674 -0.8427 L-0.1545 -0.8848 L-0.2303 -0.9101 L-0.2416 -0.9101 L-0.2640 -0.9185 L-0.2753 -0.9185 L-0.3006 -0.9354 L-0.2978 -0.9382 L-0.2781 -0.9298 L-0.2669 -0.9298 L-0.2584 -0.9242 L-0.2388 -0.9213 L-0.2303 -0.9157 L-0.2079 -0.9129 L-0.1994 -0.9073 L-0.1882 -0.9073 L-0.1657 -0.8989 L-0.1236 -0.8961 L-0.1208 -0.8933 L-0.0618 -0.8933 L-0.0590 -0.8961 L-0.0281 -0.8989 L0.0140 -0.9185 L0.0393 -0.9410 L0.0562 -0.9663 L0.0562 -0.9719 L0.0646 -0.9860 L0.0674 -1.0169 L0.0702 -1.0197 L0.0702 -1.0393 L0.0646 -1.0449 L0.0000 -1.0674 L-0.0084 -1.0730 L-0.0225 -1.0758 L-0.0506 -1.0899 L-0.0646 -1.0927 L-0.0787 -1.1011 L-0.0843 -1.1011 L-0.0983 -1.1096 L-0.1039 -1.1096 L-0.1376 -1.1264 L-0.1433 -1.1264 L-0.1573 -1.1348 L-0.1826 -1.1433 L-0.1882 -1.1489 L-0.1938 -1.1489 L-0.2135 -1.1601 L-0.2191 -1.1601 L-0.2331 -1.1685 L-0.2388 -1.1685 L-0.2528 -1.1770 L-0.2781 -1.1854 L-0.2837 -1.1910 L-0.3343 -1.2079 L-0.3146 -1.2079 L-0.3118 -1.2107 L-0.3118 -1.2275 L-0.2837 -1.2135 L-0.2781 -1.2135 L-0.2725 -1.2079 L-0.2584 -1.2051 L-0.2528 -1.1994 L-0.2331 -1.1938 L-0.2079 -1.1798 L-0.2022 -1.1798 L-0.1882 -1.1713 L-0.1826 -1.1713 L-0.1685 -1.1629 L-0.1376 -1.1517 L-0.1320 -1.1573 L-0.1320 -1.1713 L-0.1264 -1.1826 L-0.1236 -1.2051 L-0.1124 -1.2444 L-0.1124 -1.2556 L-0.1067 -1.2669 L-0.1067 -1.2809 L-0.0983 -1.3062 L-0.0983 -1.3202 L-0.0955 -1.3230 L-0.0927 -1.3427Z", "M0.4101 -0.2809 L0.4129 -0.2809 L0.4129 -0.2612 L0.4101 -0.2640 L0.3961 -0.2584 L0.3708 -0.2584 L0.4017 -0.2725 L0.4073 -0.2781Z"].map(d => new Path2D(d));
const FIST_INDEX = { x: -.298, y: -1.986, w: .169, h: .702, r: .084 };   // ngón trỏ duỗi (tay chỉ)
const FIST_WRIST_CX = .10955;   // tâm cổ tay của FIST_SILH (mép -0.2051..+0.4242) để căn giữa cổ tay áo

// ───────── công cụ tô khối ─────────
function glove(c, x, y, s, rot, flip = 1) {   // găng kiểu mitten: khối tròn mập, 4 ngón dính liền chỉ tách bằng rãnh sáng mảnh, ngón cái tách
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip * s, s);
  c.fillStyle = '#35283a'; rr(c, -30, -34, 66, 70, 26); c.fill();
  c.beginPath(); c.ellipse(-22, -30, 14, 24, -.7, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, -30, 6, 66, 30, 14); c.fill();
  c.strokeStyle = 'rgba(200,180,225,.5)'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const yy of [-12, 2, 16]) { c.beginPath(); c.moveTo(14, yy); c.lineTo(34, yy); c.stroke(); }
  c.fillStyle = 'rgba(170,150,200,.25)'; ell(c, -6, -18, 16, 9, -.3); c.fill();
  c.restore();
}

// BÀN TAY theo khung gốc (giây 24, 186): găng xanh than, viền sáng do doubleRim lo; kẽ ngón = nét sáng mảnh
const GL = '#2d2236', GLINE = 'rgba(214,196,232,.55)';
function capsule(c, x1, y1, x2, y2, r, fill, line) { c.save(); c.lineCap = 'round'; c.strokeStyle = line; c.lineWidth = r * 2 + 2.4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = fill; c.lineWidth = r * 2; c.stroke(); c.restore(); }
// TAY NẮM (khung gốc 24 s): 4 ngón = 4 thanh ngang xếp chồng, MỖI THANH viền sáng riêng; ngón cái = thanh trên cùng
function fist(c, x, y, Hh, rot, col = GL, mode = 'fist') {
  const u = Hh * .062, ln = 'rgba(232,214,236,.75)';   // rộng ≈.23H = tay buông c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = col; rr(c, -1.6 * u, -1.7 * u, 2.2 * u, 3.4 * u, .9 * u); c.fill();                      // lòng/lưng bàn tay phía sau
  const bar = (x0, y0, len, r) => { c.fillStyle = col; rr(c, x0, y0 - r, len, 2 * r, r); c.fill(); c.strokeStyle = ln; c.lineWidth = Math.max(.9, u * .09); rr(c, x0, y0 - r, len, 2 * r, r); c.stroke(); };
  for (let i = 0; i < 4; i++) bar(-.9 * u, -.75 * u + i * .78 * u, 2.9 * u - (i === 3 ? .3 * u : 0), .39 * u);
  bar(-1.6 * u, -1.55 * u, 2.5 * u, .36 * u);                                                             // ngón cái
  if (mode === 'point') bar(1.2 * u, -.75 * u, 2.4 * u, .37 * u);
  c.restore();
}
// TAY CẦM VẬT (chép khung gốc 186 s, tay cầm điện thoại): chỉ 4 ngón tròn song song quấn ngang mép vật, mỗi ngón viền sáng mảnh,
// ngón cái nằm dọc mép trên; lòng bàn tay khuất sau vật. Không thêm chi tiết.
function holdHand(c, x, y, Hh, ang, col = GL) {
  const H = Hh, ln = 'rgba(232,214,236,.75)', r = .042 * H, len = .19 * H; c.save(); c.translate(x, y); c.rotate(ang);
  const cap = (x1, y1, x2, y2) => { c.lineCap = 'round'; c.strokeStyle = ln; c.lineWidth = 2 * r + 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col; c.lineWidth = 2 * r; c.stroke(); };
  cap(-.07 * H, -.13 * H, .06 * H, -.13 * H);                                           // ngón cái dọc mép trên
  for (let i = 0; i < 4; i++) { const yy = -.07 * H + i * .075 * H; cap(-len / 2 + .01 * H * i, yy, len / 2 - .015 * H * i, yy); }
  c.restore();
}
// TAY BUÔNG (khung gốc 186 s): rộng ≈ bằng 1 ống chân (.22H), dài ≈.34H; khối mịn, đáy chỉ gợn rất nhẹ 4 đầu ngón; ngón cái nhỏ ép sát
function relaxHand(c, x, y, Hh, sd, col = GL) {
  const H = Hh; c.save(); c.translate(x, y); c.scale(sd * .95, .95); c.fillStyle = col;
  c.beginPath(); c.moveTo(-.1 * H, -.06 * H); c.lineTo(.1 * H, -.06 * H); c.bezierCurveTo(.13 * H, .06 * H, .13 * H, .18 * H, .115 * H, .245 * H);
  for (let i = 0; i < 4; i++) { const x0 = .115 * H - i * .058 * H, x1 = x0 - .058 * H; c.quadraticCurveTo((x0 + x1) / 2, .3 * H, x1, .25 * H); }
  c.bezierCurveTo(-.125 * H, .15 * H, -.12 * H, .04 * H, -.1 * H, -.06 * H); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(-.112 * H, .08 * H, .036 * H, .07 * H, .25, 0, Math.PI * 2); c.fill();
  c.restore();
}
/**
 * Vẽ bàn tay chi tiết chuẩn giải phẫu tự thích ứng theo ĐÚNG góc quay camera (`absT`: 0=chính diện .. 1=nghiêng ngang, `back`: nhìn sau lưng).
 * Tọa độ chuẩn: (0, 0) là tâm cổ tay, hướng -Y là hướng đầu ngón tay, +X là phía ngón cái (trong đùi khi chính diện / phía trước khi nhìn ngang).
 */
function drawAnatomicalHand(c, mode = 'relax', {
  fillCol = '#f4ecea',
  rim = null,
  crease = 'rgba(65, 42, 48, 0.24)',
  absT = 0,
  back = false,
  isFar = false,
} = {}) {
  c.save();
  // Làm mảnh độ rộng bàn tay tự nhiên theo góc phối cảnh (không bị xòe bè như miếng giấy ở góc nghiêng!)
  const t = Math.max(0, Math.min(1, absT));
  const palmShade = fillCol === '#121016' || fillCol === '#1d1c2b' || fillCol === '#241b2c'
    ? 'rgba(255, 255, 255, 0.08)'
    : 'rgba(95, 58, 52, 0.11)';

  if (mode === 'open') {
    // Bàn tay mở 5 ngón (vẫy tay / đón nhận) — tự co phối cảnh mượt khi nhìn nghiêng
    const sx = 1.12 * (1 - 0.18 * t);
    c.scale(sx, 1.12);
    c.fillStyle = fillCol;
    const p = new Path2D(
      'M -.20,.16 L -.29,-.16 C -.32,-.26 -.33,-.34 -.33,-.42 ' +
      'L -.34,-.73 C -.34,-.85 -.23,-.86 -.22,-.73 L -.20,-.46 ' +
      'L -.18,-.88 C -.18,-1.01 -.05,-1.01 -.04,-.88 L -.02,-.46 ' +
      'L .01,-.94 C .01,-1.08 .14,-1.08 .15,-.94 L .15,-.44 ' +
      'L .19,-.82 C .20,-.95 .32,-.94 .31,-.80 L .29,-.26 ' +
      'L .46,-.48 C .55,-.58 .66,-.48 .58,-.33 L .33,.04 L .20,.16 Z'
    );
    c.fill(p);
    // Đổ khối lòng bàn tay (khi nhìn mặt trước) hoặc khớp đốt lưng bàn tay (khi nhìn từ phía sau)
    if (!back) {
      c.fillStyle = palmShade;
      c.beginPath(); c.ellipse(.06, -.22, .16, .18, -.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = crease; c.lineWidth = .040; c.lineCap = 'round';
      // Đường chỉ tay cong nhẹ + kẽ ngón
      c.beginPath(); c.moveTo(-.16, -.24); c.quadraticCurveTo(.04, -.30, .20, -.18); c.stroke();
      for (const [x1, y1, x2, y2] of [[-.20, -.46, -.20, -.36], [-.02, -.46, -.02, -.34], [.15, -.44, .15, -.34]]) {
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
    } else {
      // Mặt mu bàn tay: 3 chấm/gờ khớp đốt nhẹ
      c.strokeStyle = crease; c.lineWidth = .036; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-.22, -.38); c.quadraticCurveTo(0, -.43, .22, -.36); c.stroke();
    }
    if (rim) {
      c.strokeStyle = rim; c.lineWidth = .05; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-.33, -.32); c.lineTo(-.33, -.71); c.stroke();
    }
  } else if (mode === 'gesture') {
    // Bàn tay mở diễn cảm khi trò chuyện: co phối cảnh 3D mượt giữa góc chính diện (mở thoáng) và góc ngang (xếp tầng ngón tay)
    const sx = 1.12 * (1 - 0.24 * t);
    c.scale(sx, 1.12);
    c.fillStyle = fillCol;
    const p = new Path2D(
      'M -.19,.16 L -.27,-.16 C -.30,-.32 -.29,-.48 -.26,-.64 ' +
      'C -.25,-.76 -.15,-.77 -.14,-.65 L -.13,-.48 ' +
      'L -.11,-.79 C -.11,-.92 .00,-.92 .01,-.79 L .02,-.46 ' +
      'L .05,-.94 C .05,-1.08 .17,-1.08 .18,-.94 L .18,-.44 ' +
      'L .22,-.86 C .23,-.99 .34,-.97 .33,-.83 L .30,-.26 ' +
      'L .45,-.42 C .54,-.50 .62,-.39 .54,-.26 L .32,.04 L .19,.16 Z'
    );
    c.fill(p);
    if (!back) {
      c.fillStyle = palmShade;
      c.beginPath(); c.ellipse(.06, -.20, .14, .17, -.18, 0, Math.PI * 2); c.fill();
      c.strokeStyle = crease; c.lineWidth = .038; c.lineCap = 'round';
      for (const [x1, y1, x2, y2] of [[-.13, -.48, -.14, -.64], [.02, -.46, .02, -.72], [.18, -.44, .18, -.70]]) {
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
    }
    if (rim) {
      c.strokeStyle = rim; c.lineWidth = .048; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-.28, -.26); c.lineTo(-.27, -.62); c.stroke();
    }
  } else if (mode === 'point') {
    // Bàn tay chỉ ngón trỏ thanh thoát, tự thích ứng góc quay
    const sx = 1.12 * (1 - 0.16 * t);
    c.scale(sx, 1.12);
    c.fillStyle = fillCol;
    const p = new Path2D(
      'M -.19,.16 L -.27,-.18 C -.30,-.34 -.29,-.52 -.23,-.62 ' +
      'C -.17,-.68 -.08,-.68 -.04,-.64 C .02,-.70 .10,-.70 .14,-.62 ' +
      'L .16,-1.18 C .16,-1.32 .28,-1.32 .29,-1.18 L .30,-.28 ' +
      'L .43,-.44 C .51,-.52 .59,-.42 .51,-.29 L .31,.04 L .19,.16 Z'
    );
    c.fill(p);
    c.strokeStyle = crease; c.lineWidth = .040; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.13, -.64); c.lineTo(-.12, -.42); c.moveTo(.01, -.64); c.lineTo(.02, -.42); c.stroke();
    if (rim) {
      c.strokeStyle = rim; c.lineWidth = .048; c.lineCap = 'round';
      c.beginPath(); c.moveTo(.17, -.66); c.lineTo(.17, -1.16); c.stroke();
    }
  } else {
    // MẶC ĐỊNH 'relax': Bàn tay thả lỏng tự nhiên CHUẨN TỪNG GÓC QUAY!
    if (t < 0.34) {
      // GÓC CHÍNH DIỆN / SAU LƯNG (t ≈ 0): Bàn tay buông nghiêng cạnh tự nhiên dọc đùi (KHÔNG xòe bè mặt phẳng vào ống kính!)
      // Ngón cái nằm gọn phía trong (+X), ngón trỏ vươn phía trước, các ngón còn lại khum nhẹ xếp tầng mềm mại
      c.scale(1.06, 1.10);
      c.fillStyle = fillCol;
      const pFront = new Path2D(
        'M -.17,.16 L -.21,-.18 C -.23,-.36 -.22,-.60 -.17,-.82 ' +
        'C -.15,-.92 -.05,-.94 -.03,-.82 L -.02,-.62 ' +
        'L .00,-.90 C .01,-1.00 .11,-1.00 .12,-.88 L .13,-.56 ' +
        'C .15,-.74 .22,-.76 .24,-.64 L .24,-.34 ' +
        'C .31,-.42 .37,-.38 .35,-.24 C .32,-.10 .25,.04 .18,.16 Z'
      );
      c.fill(pFront);
      // Đổ bóng khối nhẹ + đường tách 2-3 đốt ngón khum tự nhiên (mặt lưng mịn hơn khi quay lưng)
      c.strokeStyle = crease; c.lineWidth = .036; c.lineCap = 'round';
      if (!back) {
        c.beginPath();
        c.moveTo(-.02, -.56); c.lineTo(-.03, -.80);
        c.moveTo(.12, -.52); c.lineTo(.12, -.76);
        c.stroke();
      } else {
        c.beginPath(); c.moveTo(-.14, -.44); c.quadraticCurveTo(.04, -.48, .18, -.42); c.stroke();
      }
      if (rim) {
        c.strokeStyle = rim; c.lineWidth = .045; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-.21, -.24); c.quadraticCurveTo(-.22, -.52, -.16, -.78); c.stroke();
      }
    } else if (t > 0.76) {
      // GÓC NGHIÊNG NGANG (Side Profile, t ≈ 1): Dáng bàn tay cong tự nhiên nhìn từ cạnh — ngón cái vươn nhẹ về trước (+X), ngón trỏ cong xuống, các ngón sau xếp lớp nhẹ
      c.scale(1.05, 1.10);
      c.fillStyle = fillCol;
      const pSide = new Path2D(
        'M -.16,.16 L -.22,-.16 C -.25,-.36 -.24,-.58 -.18,-.78 ' +
        'C -.14,-.88 -.06,-.90 -.02,-.82 ' +
        'C .02,-.94 .12,-.98 .18,-.88 C .22,-.78 .21,-.56 .19,-.42 ' +
        'C .26,-.50 .35,-.48 .37,-.38 C .39,-.26 .31,-.10 .22,.04 L .16,.16 Z'
      );
      c.fill(pSide);
      // Nét tách ngón cái & 2 ngón xếp tầng phía sau tạo cảm giác 3D chuẩn giải phẫu góc ngang
      c.strokeStyle = crease; c.lineWidth = .036; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(.18, -.42); c.quadraticCurveTo(.12, -.28, .15, -.16);
      c.moveTo(-.02, -.80); c.quadraticCurveTo(-.04, -.62, -.02, -.48);
      c.stroke();
      if (rim) {
        c.strokeStyle = rim; c.lineWidth = .046; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-.22, -.22); c.quadraticCurveTo(-.25, -.50, -.18, -.76); c.stroke();
      }
    } else {
      // GÓC 3/4 (0.34 .. 0.76): Chuyển tiếp mượt — thấy rõ 4 ngón thon hơi khum + ngón cái đặt tự nhiên phía trước
      c.scale(1.08, 1.10);
      c.fillStyle = fillCol;
      const p34 = new Path2D(
        'M -.18,.16 L -.25,-.18 C -.28,-.34 -.27,-.54 -.24,-.72 ' +
        'C -.23,-.84 -.13,-.85 -.12,-.73 L -.11,-.52 ' +
        'L -.10,-.86 C -.10,-.98 .01,-.98 .02,-.86 L .03,-.52 ' +
        'L .05,-.90 C .05,-1.02 .16,-1.02 .17,-.90 L .17,-.50 ' +
        'L .19,-.80 C .20,-.91 .29,-.89 .28,-.76 L .27,-.30 ' +
        'C .35,-.38 .41,-.40 .43,-.32 C .45,-.24 .37,-.10 .28,.02 L .18,.16 Z'
      );
      c.fill(p34);
      if (!back) {
        c.fillStyle = palmShade;
        c.beginPath(); c.ellipse(.04, -.24, .12, .16, -.12, 0, Math.PI * 2); c.fill();
        c.strokeStyle = crease; c.lineWidth = .036; c.lineCap = 'round';
        for (const [x1, y1, x2, y2] of [[-.11, -.52, -.12, -.72], [.03, -.52, .03, -.76], [.17, -.50, .17, -.72]]) {
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        }
      } else {
        c.strokeStyle = crease; c.lineWidth = .034; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-.18, -.42); c.quadraticCurveTo(.02, -.47, .20, -.40); c.stroke();
      }
      if (rim) {
        c.strokeStyle = rim; c.lineWidth = .046; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-.25, -.26); c.quadraticCurveTo(-.27, -.48, -.23, -.70); c.stroke();
      }
    }
  }
  c.restore();
}

function openHand(c, x, y, sc, ang, col, f = 1, rim = null, crease = 'rgba(40,28,48,0.22)') {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc * f, sc);
  drawAnatomicalHand(c, 'open', { fillCol: col, rim, crease, absT: 0, back: false });
  c.restore();
}

function relaxedHand(c, x, y, sc, ang, col, f = 1, rim = null, crease = 'rgba(40,28,48,0.22)') {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc * f, sc);
  drawAnatomicalHand(c, 'relax', { fillCol: col, rim, crease, absT: 0.5, back: false });
  c.restore();
}

function gestureHand(c, x, y, sc, ang, col, f = 1, rim = null, crease = 'rgba(40,28,48,0.22)') {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc * f, sc);
  drawAnatomicalHand(c, 'gesture', { fillCol: col, rim, crease, absT: 0.5, back: false });
  c.restore();
}

function pointHand(c, x, y, sc, ang, col, f = 1, rim = null, crease = 'rgba(40,28,48,0.22)') {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc * f, sc);
  drawAnatomicalHand(c, 'point', { fillCol: col, rim, crease, absT: 0.5, back: false });
  c.restore();
}

export { FIST_SILH, FIST_LINES, FIST_INDEX, FIST_WRIST_CX, glove, GL, GLINE, capsule, fist, holdHand, relaxHand, openHand, relaxedHand, gestureHand, pointHand, drawAnatomicalHand };
