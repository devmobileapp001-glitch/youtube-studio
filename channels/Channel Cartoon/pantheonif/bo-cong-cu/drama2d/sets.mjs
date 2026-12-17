// drama2d/sets.mjs — bối cảnh trường học dựng bằng phép chiếu 3D (mét). Camera mặc định nhìn theo +Z.
// Vỏ phòng (sàn, tường, trang trí tường) vẽ vào "plate" tĩnh theo từng góc máy; đồ nội thất vẽ vào lớp động
// để sắp chiều sâu chung với nhân vật (bàn che chân người ngồi sau bàn, v.v.).
import { drawVehicle } from '../nhan-vat-2d/char2d.js';
import { layer, ground, sign, shadow, glow, disk, label, noise, lerp, panel, ramp, cyc, ease, W, H } from './visual.mjs';

/* ───────────── primitives ───────────── */
const P = (x, y, z) => [x, y, z];
function quad(l, a, b, c, d, col, o = {}) { l.face([a, b, c, d], col, o); }
// rectangle on an axis wall. wall: {axis:'z', at, dir} => plane z=at spanning x; {axis:'x', at} => plane x=at spanning z.
// a wall is hidden when the camera stands outside it (3-wall sitcom cutaway)
export function wallHidden(l, w) { const e = l.camera.eye; const v = w.axis === 'z' ? e[2] : e[0]; return w.dir > 0 ? v > w.at - .05 : v < w.at + .05; }
function onWall(l, w, u0, v0, u1, v1, col, o = {}) {
  if (wallHidden(l, w)) return;
  const e = w.inset ?? .012;
  const pt = (u, v) => w.axis === 'z' ? P(u, v, w.at - e * w.dir) : P(w.at - e * w.dir, v, u);
  quad(l, pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1), col, { bias: -(w.bias ?? .4), ...o });
}
function wallText(l, w, txt, u, v, size, col) {
  if (wallHidden(l, w)) return;
  const p = w.axis === 'z' ? P(u, v, w.at - .03 * w.dir) : P(w.at - .03 * w.dir, v, u);
  l.drawAt(p, q => label(l.context, txt, q.x, q.y, Math.max(6, q.ppm * size), { color: col }), -.65);
}
const WALL = {
  back: z => ({ axis: 'z', at: z, dir: 1 }), front: z => ({ axis: 'z', at: z, dir: -1 }),
  left: x => ({ axis: 'x', at: x, dir: -1 }), right: x => ({ axis: 'x', at: x, dir: 1 }),
};
function room(l, [x0, z0, x1, z1], h, { floor = '#b9a58a', floorLit, wall = '#e8e0d0', wallLit, side, ceil = '#efece4', trim = '#8b7a64', tiles = 1.0, tileCol } = {}) {
  quad(l, P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1), floor, { lit: floorLit });
  if (tileCol) for (let x = x0; x < x1 - .01; x += tiles) for (let z = z0; z < z1 - .01; z += tiles) {
    if ((Math.round(x / tiles) + Math.round(z / tiles)) % 2) quad(l, P(x + .01, .003, z + .01), P(x + tiles - .01, .003, z + .01), P(x + tiles - .01, .003, z + tiles - .01), P(x + .01, .003, z + tiles - .01), tileCol, { bias: -.2, edge: 'rgba(0,0,0,.04)' });
  }
  // Bóng đổ mềm Ambient Occlusion trên sàn dọc chân 4 bức tường & vệt bóng sáng phản chiếu sàn
  quad(l, P(x0, .005, z1 - .32), P(x1, .005, z1 - .32), P(x1, .005, z1), P(x0, .005, z1), 'rgba(18,24,36,.14)', { bias: -.24 });
  quad(l, P(x0, .005, z0), P(x0 + .32, .005, z0), P(x0 + .32, .005, z1), P(x0, .005, z1), 'rgba(18,24,36,.13)', { bias: -.24 });
  quad(l, P(x1 - .32, .005, z0), P(x1, .005, z0), P(x1, .005, z1), P(x1 - .32, .005, z1), 'rgba(18,24,36,.13)', { bias: -.24 });
  // Vệt sáng phản chiếu mềm dọc giữa sàn
  const mx = (x0 + x1) / 2, rw = (x1 - x0) * .26;
  quad(l, P(mx - rw, .006, z0 + .6), P(mx + rw, .006, z0 + .6), P(mx + rw, .006, z1 - .6), P(mx - rw, .006, z1 - .6), 'rgba(255,252,240,.09)', { bias: -.22 });
  const ce = l.camera.eye; if (ce[1] < h) {
    quad(l, P(x0, h, z0), P(x1, h, z0), P(x1, h, z1), P(x0, h, z1), ceil);
    // Hệ khung lưới trần thả nhẹ tạo chiều sâu thực tế
    for (let z = z0 + 1.8; z < z1 - .5; z += 2.2) quad(l, P(x0, h - .004, z - .025), P(x1, h - .004, z - .025), P(x1, h - .004, z + .025), P(x0, h - .004, z + .025), 'rgba(30,38,50,.08)', { bias: -.15 });
  }
  const sc = side ?? wall;
  if (!wallHidden(l, WALL.back(z1))) quad(l, P(x0, 0, z1), P(x1, 0, z1), P(x1, h, z1), P(x0, h, z1), wall, { lit: wallLit });
  if (!wallHidden(l, WALL.front(z0))) quad(l, P(x0, 0, z0), P(x1, 0, z0), P(x1, h, z0), P(x0, h, z0), wall, { lit: wallLit });
  if (!wallHidden(l, WALL.left(x0))) quad(l, P(x0, 0, z0), P(x0, 0, z1), P(x0, h, z1), P(x0, h, z0), sc, { lit: wallLit });
  if (!wallHidden(l, WALL.right(x1))) quad(l, P(x1, 0, z0), P(x1, 0, z1), P(x1, h, z1), P(x1, h, z0), sc, { lit: wallLit });
  // Phào chân tường 2 cấp + ốp tường dưới + phào trần + AO góc tường
  for (const w of [WALL.back(z1), WALL.front(z0)]) {
    onWall(l, w, x0, .14, x1, 1.02, 'rgba(20,28,42,.05)'); // ốp tường dưới wainscoting
    onWall(l, w, x0, 0, x1, .16, trim); onWall(l, w, x0, .14, x1, .18, 'rgba(255,255,255,.18)');
    onWall(l, w, x0, 1.0, x1, 1.06, trim, { alpha: .75 });
    onWall(l, w, x0, h - .10, x1, h, trim, { alpha: .45 }); // phào trần
    onWall(l, w, x0, h - .26, x1, h - .10, 'rgba(15,22,34,.08)'); // bóng góc trần
    onWall(l, w, x0, 0, x0 + .22, h, 'rgba(15,22,34,.10)'); // AO góc trái
    onWall(l, w, x1 - .22, 0, x1, h, 'rgba(15,22,34,.10)'); // AO góc phải
  }
  for (const w of [WALL.left(x0), WALL.right(x1)]) {
    onWall(l, w, z0, .14, z1, 1.02, 'rgba(20,28,42,.05)');
    onWall(l, w, z0, 0, z1, .16, trim); onWall(l, w, z0, .14, z1, .18, 'rgba(255,255,255,.18)');
    onWall(l, w, z0, 1.0, z1, 1.06, trim, { alpha: .75 });
    onWall(l, w, z0, h - .10, z1, h, trim, { alpha: .45 });
    onWall(l, w, z0, h - .26, z1, h - .10, 'rgba(15,22,34,.08)');
  }
}
function ceilingLights(l, xs, zs, h, col = '#fdfbf2') {
  for (const x of xs) for (const z of zs) {
    quad(l, P(x - .62, h - .008, z - .23), P(x + .62, h - .008, z - .23), P(x + .62, h - .008, z + .23), P(x - .62, h - .008, z + .23), '#7e8794', { bias: -.28 });
    quad(l, P(x - .55, h - .014, z - .18), P(x + .55, h - .014, z - .18), P(x + .55, h - .014, z + .18), P(x - .55, h - .014, z + .18), col, { bias: -.32 });
    l.drawAt(P(x, h - .04, z), q => glow(l.context, q.x, q.y, q.ppm * .85, 'rgba(255,250,232,.18)'));
  }
}
function windowOn(l, w, u0, v0, u1, v1, { sky = ['#9cc9ec', '#dff0fb'], frame = '#f4f1ea', night = false, rain = false } = {}) {
  // Bóng khung + khung ngoài + bậu cửa sổ nổi 3D
  onWall(l, w, u0 - .08, v0 - .09, u1 + .08, v1 + .08, 'rgba(18,24,36,.16)');
  onWall(l, w, u0 - .07, v0 - .07, u1 + .07, v1 + .07, frame);
  onWall(l, { ...w, inset: .028 }, u0 - .11, v0 - .10, u1 + .11, v0 - .02, '#d8d2c6'); // bậu cửa sổ
  onWall(l, { ...w, inset: .02 }, u0, v0, u1, v1, night ? '#1b2440' : sky[0], { lit: night ? '#33406a' : sky[1] });
  // Cây cối & mái nhà phía xa sau lớp kính
  if (!night) {
    for (let k = 0; k < 5; k++) { const a = lerp(u0, u1, k / 5 + .02), b = a + (u1 - u0) * .20; onWall(l, { ...w, inset: .023 }, a, v0, b, v0 + (v1 - v0) * (.22 + .18 * noise(k + u0)), '#5d8f58', { alpha: .65 }); }
    for (let k = 0; k < 4; k++) { const a = lerp(u0, u1, k / 4 + .08), b = a + (u1 - u0) * .18; onWall(l, { ...w, inset: .025 }, a, v0, b, v0 + (v1 - v0) * (.14 + .15 * noise(k + 5 + u0)), '#7fb074', { alpha: .78 }); }
  }
  // Rèm sáo trên đỉnh + thanh chia 6 ô kính + vệt phản chiếu sáng chéo
  onWall(l, { ...w, inset: .028 }, u0, v1 - (v1 - v0) * .14, u1, v1, '#e6dfd0', { alpha: .92 });
  const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
  onWall(l, { ...w, inset: .03 }, mu - .03, v0, mu + .03, v1, frame);
  onWall(l, { ...w, inset: .03 }, u0, mv - .03, u1, mv + .03, frame);
  onWall(l, { ...w, inset: .035 }, u0 + (u1 - u0) * .08, v0 + (v1 - v0) * .48, u0 + (u1 - u0) * .19, v1 - .14, 'rgba(255,255,255,.32)');
  onWall(l, { ...w, inset: .035 }, u0 + (u1 - u0) * .23, v0 + (v1 - v0) * .56, u0 + (u1 - u0) * .28, v1 - .14, 'rgba(255,255,255,.22)');
  if (rain) for (let k = 0; k < 9; k++) { const a = lerp(u0, u1, noise(k * 3 + 1)); onWall(l, { ...w, inset: .04 }, a, v0 + .1, a + .01, v1 - .1, 'rgba(220,235,255,.35)'); }
}
function board(l, w, u0, v0, u1, v1, col = '#2f5a45') {
  onWall(l, w, u0 - .09, v0 - .12, u1 + .09, v1 + .08, 'rgba(15,22,34,.16)');
  onWall(l, w, u0 - .08, v0 - .08, u1 + .08, v1 + .08, '#7a5a3c');
  onWall(l, { ...w, inset: .02 }, u0, v0, u1, v1, col, { lit: '#3e6f57' });
  onWall(l, { ...w, inset: .032 }, u0 - .04, v0 - .11, u1 + .04, v0 - .05, '#b89b72'); // khay phấn
  onWall(l, { ...w, inset: .038 }, u0 + .25, v0 - .05, u0 + .46, v0 + .01, '#e8e4da'); // phấn trắng
  onWall(l, { ...w, inset: .038 }, u0 + .72, v0 - .05, u0 + .96, v0 + .03, '#4a3524'); // giẻ lau bảng
}
function poster(l, w, u, v, pw, ph, col, inner) {
  onWall(l, w, u - .03, v - .04, u + pw + .04, v + ph + .03, 'rgba(15,22,34,.18)');
  onWall(l, w, u - .025, v - .025, u + pw + .025, v + ph + .025, '#2b303a'); // khung viền
  onWall(l, { ...w, inset: .016 }, u, v, u + pw, v + ph, col);
  if (inner) onWall(l, { ...w, inset: .022 }, u + pw * .10, v + ph * .40, u + pw * .90, v + ph * .86, inner);
  onWall(l, { ...w, inset: .024 }, u + pw * .14, v + ph * .24, u + pw * .86, v + ph * .30, 'rgba(255,255,255,.72)');
  onWall(l, { ...w, inset: .024 }, u + pw * .22, v + ph * .13, u + pw * .78, v + ph * .18, 'rgba(255,255,255,.45)');
}
function clock(l, w, u, v, r = .22) {
  if (wallHidden(l, w)) return;
  const p = w.axis === 'z' ? P(u, v, w.at - .03 * w.dir) : P(w.at - .03 * w.dir, v, u);
  l.drawAt(p, q => { const c = l.context, R = q.ppm * r;
    disk(c, q.x + R * .06, q.y + R * .08, R * 1.02, R * 1.02, 'rgba(0,0,0,.22)');
    disk(c, q.x, q.y, R, R, '#2b303a'); disk(c, q.x, q.y, R * .86, R * .86, '#f7f5ee');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; disk(c, q.x + Math.cos(a) * R * .70, q.y + Math.sin(a) * R * .70, R * .05, R * .05, '#3a3d48'); }
    c.strokeStyle = '#2a2a30'; c.lineWidth = Math.max(1.2, R * .08); c.lineCap = 'round';
    c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + R * .45, q.y - R * .2); c.moveTo(q.x, q.y); c.lineTo(q.x - R * .1, q.y - R * .62); c.stroke();
    disk(c, q.x, q.y, R * .08, R * .08, '#c8343a'); });
}
function door(l, w, u0, u1, h = 2.2, col = '#7a5a3e', { open = 0, light = '#fff2cf' } = {}) {
  onWall(l, w, u0 - .09, 0, u1 + .09, h + .09, '#d8d2c4');
  onWall(l, { ...w, inset: .018 }, u0 - .04, 0, u1 + .04, h + .04, '#5a422e');
  onWall(l, { ...w, inset: .022 }, u0, 0, u1, h, open ? light : col, { lit: open ? '#ffffff' : undefined });
  if (!open) {
    onWall(l, { ...w, inset: .028 }, u0 + (u1 - u0) * .12, .18, u1 - (u1 - u0) * .12, h * .46, 'rgba(0,0,0,.14)'); // pano dưới
    onWall(l, { ...w, inset: .03 }, u0 + (u1 - u0) * .15, h * .54, u1 - (u1 - u0) * .15, h * .90, '#2e3440'); // khung kính
    onWall(l, { ...w, inset: .034 }, u0 + (u1 - u0) * .18, h * .57, u1 - (u1 - u0) * .18, h * .87, 'rgba(195,222,242,.82)');
    onWall(l, { ...w, inset: .036 }, u1 - .19, .96, u1 - .07, 1.06, '#e8c45e'); // tay nắm đồng
  }
}
// furniture (dynamic layer)
export function desk(l, x, z, w = 1.3, d = .6, col = '#c8a37a', hgt = .74) {
  shadow(l, x, z, w * .52, d * .55, .18);
  l.box([x - w / 2, z - d / 2, x + w / 2, z + d / 2], hgt - .045, hgt, col);
  l.box([x - w / 2 + .03, z - d / 2 + .03, x + w / 2 - .03, z + d / 2 - .03], hgt - .09, hgt - .045, '#8c6e4e'); // ngăn kéo dưới bàn
  const leg = '#5a6270';
  for (const sx of [-1, 1]) {
    l.box([x + sx * (w / 2 - .06) - .025, z - d / 2 + .04, x + sx * (w / 2 - .06) + .025, z + d / 2 - .04], 0, hgt - .045, leg);
    l.box([x + sx * (w / 2 - .06) - .03, z - d / 2 + .02, x + sx * (w / 2 - .06) + .03, z + d / 2 - .02], 0, .04, '#2b303a'); // đế chân bàn
  }
  l.box([x - w / 2 + .06, z + d / 2 - .1, x + w / 2 - .06, z + d / 2 - .06], .45, hgt - .1, '#4f5662'); // modesty panel back side
}
export function chair(l, x, z, facing = -1, col = '#4f7fb0', seat = .45) {
  shadow(l, x, z, .24, .24, .16);
  l.box([x - .21, z - .2, x + .21, z + .2], seat - .05, seat, col);
  const bz = facing < 0 ? z + .17 : z - .21;
  l.box([x - .2, bz, x + .2, bz + .04], seat + .04, seat + .42, col);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.box([x + sx * .17 - .015, z + sz * .16 - .015, x + sx * .17 + .015, z + sz * .16 + .015], 0, seat - .05, '#4c535f');
}
// Ghế xoay ngang (facingX = +1 nhìn sang phải -> tựa lưng bên trái -X; facingX = -1 nhìn sang trái -> tựa lưng bên phải +X)
export function sideChair(l, x, z, facingX = 1, col = '#6b422c', seat = .45) {
  l.box([x - .22, z - .22, x + .22, z + .22], seat - .05, seat, col);
  const bx = facingX > 0 ? x - .22 : x + .17;
  l.box([bx, z - .21, bx + .05, z + .21], seat, seat + .46, col);
  // 2 thanh tựa ngang gỗ + 4 chân ghế
  l.box([bx - .005, z - .21, bx + .055, z + .21], seat + .42, seat + .48, '#4a2c1c');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.box([x + sx * .18 - .016, z + sz * .18 - .016, x + sx * .18 + .016, z + sz * .18 + .016], 0, seat - .05, '#3b2418');
}
function bookRow(l, x0, x1, y, z, depth = .22, seed = 1) {
  const cols = ['#b5523e', '#3f6f9e', '#d9a441', '#5f8f5a', '#7d5a9a', '#c9c1b0', '#2f4a5a'];
  let x = x0, k = 0;
  while (x < x1 - .03) { const w = .035 + .03 * noise(seed + k * 3); const hb = .2 + .08 * noise(seed + k * 7);
    l.box([x, z, Math.min(x1, x + w), z + depth], y, y + hb, cols[Math.abs(seed + k) % cols.length]); x += w + .004; k++; }
}

/* ───────────── sets ───────────── */
export const SETS = {};
export const BOUNDS = {};

// SET_01 — Lớp học sáng (bảng ở tường z=1.2; học sinh ngồi quay mặt về -z)
export const CLASS = { rows: [4.2, 5.6, 7.0, 8.4], cols: [-3.7, -1.25, 1.25, 3.7] };
SETS.classroom = {
  light: '#fff1d6',
  shell(l, s) {
    room(l, [-6, 1.2, 6, 10.6], 3.4, { floor: '#c9b79c', floorLit: '#d8c8ae', wall: '#e9e1cf', wallLit: '#f3ecdc', side: '#e2d8c3', tileCol: '#bfad91', tiles: .6 });
    ceilingLights(l, [-3, 0, 3], [3.5, 6.5, 9.2], 3.4);
    const front = WALL.front(1.2), back = WALL.back(10.6), left = WALL.left(-6), right = WALL.right(6);
    board(l, front, -3.2, 1.05, 3.2, 2.45); wallText(l, front, 'WELCOME, CLEO!', 0, 2.1, .2, '#f4f1e6');
    wallText(l, front, 'Ch. 7 — Circuits  •  V = I × R', -1.2, 1.55, .12, '#e7efe9');
    // Loa thông báo trường + hộp màn chiếu treo phía trên bảng
    onWall(l, front, -4.1, 2.55, -3.6, 2.95, '#6c7380'); onWall(l, { ...front, inset: .02 }, -4.02, 2.63, -3.68, 2.87, '#2d333d');
    onWall(l, front, -1.6, 2.68, 1.6, 2.86, '#dce0e6'); // hộp màn chiếu cuốn
    poster(l, front, 3.7, 1.3, .95, 1.15, '#e9c46a', '#264653');
    clock(l, front, 4.95, 2.62); door(l, front, -5.4, -4.4);
    for (const z of [2.4, 4.9, 7.4]) windowOn(l, left, z, 1.05, z + 1.9, 2.75);
    board(l, back, -4.5, 1.2, -1.3, 2.4, '#b88a5a'); // cork board
    for (let k = 0; k < 8; k++) onWall(l, { ...back, inset: .028 }, -4.3 + (k % 4) * .72, 1.35 + Math.floor(k / 4) * .48, -3.72 + (k % 4) * .72, 1.75 + Math.floor(k / 4) * .48, ['#fff6d5', '#d9f0ff', '#ffe0e6', '#dff5e1'][k % 4]);
    poster(l, back, -.7, 1.3, 1.05, 1.22, '#4b7bbf', '#f2e6c8'); poster(l, back, .7, 1.3, 1.05, 1.22, '#d65d4f', '#f7e9cf');
    wallText(l, back, 'READ • THINK • BUILD', 3.4, 2.82, .16, '#3d5a80');
    // Tủ sách gỗ 2 tầng sát tường sau + cờ hiệu lớp học
    onWall(l, back, 2.0, .14, 5.4, 1.15, '#8a6b4a');
    for (let k = 0; k < 8; k++) onWall(l, { ...back, inset: .022 }, 2.1 + (k % 4) * .8, .22 + Math.floor(k / 4) * .44, 2.8 + (k % 4) * .8, .58 + Math.floor(k / 4) * .44, ['#6d8fb3', '#d98c5f', '#7fae7a', '#c9a23a'][k % 4]);
    poster(l, right, 2.4, 1.25, 1.65, 1.10, '#f4f1ea', '#7aa6c8'); wallText(l, right, 'WORLD MAP', 3.22, 2.52, .11, '#3d5a80');
    poster(l, right, 4.6, 1.3, 1.2, 1.15, '#2a9d8f', '#f4f1ea');
    poster(l, right, 6.2, 1.3, 1.2, 1.15, '#e76f51', '#ffe8b8');
    door(l, right, 8.2, 9.2);
    // Máy chiếu treo trần ở giữa lớp
    l.box([-.18, 5.2, .18, 5.65], 2.96, 3.14, '#e2e6ec');
    l.box([-.05, 5.40, .05, 5.46], 3.14, 3.40, '#5a6270');
    l.box([-.10, 5.16, .10, 5.22], 3.00, 3.10, '#1e242e'); // ống kính máy chiếu
  },
  props(l, s, t) {
    desk(l, -2.6, 2.35, 1.5, .7, '#9a7350', .76); // teacher desk
    l.box([-3.1, 2.15, -2.8, 2.45], .76, .92, '#e8c45e'); l.box([-2.4, 2.2, -2.0, 2.5], .76, .8, '#e9e3d4');
    for (const z of CLASS.rows) for (const x of CLASS.cols) {
      desk(l, x, z, 1.3, .58);
      for (const sx of [-.33, .33]) chair(l, x + sx, z + .6, -1);
      if (noise(x * 3 + z) > .45) l.box([x - .25, z - .12, x + .1, z + .12], .74, .76, ['#f2e6c8', '#d9f0ff', '#ffe0e6'][Math.floor(noise(x + z) * 3)]);
    }
    l.box([5.2, 9.6, 5.8, 10.4], 0, .9, '#8a6b4a'); plant(l, 5.5, 10.0, .9);
  },
};
BOUNDS.classroom = [
  ...CLASS.rows.flatMap(z => CLASS.cols.map(x => ({ id: `desk${x}:${z}`, rect: [x - .65, z - .29, x + .65, z + .29] }))),
  { id: 'teacherDesk', rect: [-3.35, 2.0, -1.85, 2.7] },
];
export function classSeat(col, row, side) { // side -1 left, +1 right
  return [CLASS.cols[col] + side * .33, CLASS.rows[row] + .6];
}
function plant(l, x, z, y0 = 0) {
  l.box([x - .16, z - .16, x + .16, z + .16], y0, y0 + .3, '#b5653f');
  for (let k = 0; k < 7; k++) { const a = k * .9, r = .18 + .1 * noise(k); l.drawAt(P(x + Math.cos(a) * r * .6, y0 + .45 + .15 * noise(k + 4), z + Math.sin(a) * r * .4), q => disk(l.context, q.x, q.y, q.ppm * .16, q.ppm * .09, k % 2 ? '#5f9a57' : '#4d8346')); }
}

// SET_02 — Hành lang tủ đồ (tủ dọc hai bên x=±2.6, hành lang chạy theo z)
SETS.hallway = {
  light: '#f6f1e2',
  shell(l, s) {
    room(l, [-2.6, .5, 2.6, 18], 3.1, { floor: '#cfd3d6', floorLit: '#e1e4e6', wall: '#d9dde4', side: '#d3d8df', tileCol: '#c3c8cc', tiles: .5, trim: '#8a94a3' });
    ceilingLights(l, [0], [2.5, 5.5, 8.5, 11.5, 14.5, 17], 3.1);
    // Hệ dầm trần + ống thông gió điều hòa chạy dọc trần + biển EXIT phát sáng xanh
    for (const tz of [4.0, 8.0, 12.0, 16.0]) l.box([-2.6, tz - .09, 2.6, tz + .09], 2.92, 3.1, '#adb4bf');
    l.box([-2.35, .6, -1.95, 17.8], 2.90, 3.08, '#9aa3b0'); // ống gió điều hòa dọc trần trái
    l.box([-.42, 11.35, .42, 11.48], 2.64, 2.92, '#1e242e');
    l.box([-.36, 11.32, .36, 11.36], 2.69, 2.87, '#22b573');
    sign(l, 'EXIT', 0, 2.78, 11.28, .12, '#ffffff');
    // Biển chỉ dẫn phòng nhô ra khỏi tường phải (ROOM 204 / GYM)
    l.box([2.05, 6.42, 2.58, 6.48], 2.30, 2.52, '#2b4f8c');
    sign(l, '204', 2.32, 2.41, 6.40, .09, '#f4f1ea');
    l.box([2.05, 11.82, 2.58, 11.88], 2.30, 2.52, '#c8343a');
    sign(l, 'GYM', 2.32, 2.41, 11.80, .09, '#f4f1ea');
    const L = WALL.left(-2.6), R = WALL.right(2.6), B = WALL.back(18);
    for (const w of [L, R]) for (let k = 0; k < 26; k++) {
      const z0 = 1.2 + k * .5; if (z0 > 15.5) break;
      if (w === L && k >= 9 && k <= 14) continue; // trophy case + vending machine gap
      onWall(l, w, z0, .15, z0 + .47, 2.02, k % 2 ? '#3560a8' : '#3a67b0', { lit: '#4a7cc4' });
      onWall(l, { ...w, inset: .018 }, z0 + .46, .15, z0 + .49, 2.02, '#1a2d52'); // khe bóng giữa các cánh tủ
      onWall(l, { ...w, inset: .02 }, z0 + .1, 1.55, z0 + .37, 1.61, '#1f3c6e'); onWall(l, { ...w, inset: .02 }, z0 + .1, 1.69, z0 + .37, 1.75, '#1f3c6e');
      onWall(l, { ...w, inset: .022 }, z0 + .16, 1.82, z0 + .31, 1.90, '#d8dde6'); // bảng tên số tủ
      onWall(l, { ...w, inset: .022 }, z0 + .35, .94, z0 + .41, 1.14, '#c9ced8'); // tay nắm inox
    }
    // Dãy poster & cờ hiệu trường dọc phần tường cao phía trên tủ đồ (lấp trống tường cao!)
    poster(l, L, 2.4, 2.15, 1.15, .72, '#e76f51', '#f4f1ea');
    poster(l, L, 4.0, 2.15, 1.15, .72, '#2a9d8f', '#ffe8b8');
    poster(l, L, 9.2, 2.15, 1.15, .72, '#4b7bbf', '#ffd166');
    poster(l, R, 10.2, 2.15, 1.25, .72, '#e9c46a', '#264653');
    poster(l, R, 12.2, 2.15, 1.25, .72, '#d65d4f', '#f4f1ea');
    // Tủ cúp kính 3D nhiều ngăn + bảng ghim nhiều tờ rơi màu sắc bên tường trái
    onWall(l, L, 5.7, .9, 7.2, 2.35, '#5e432c'); onWall(l, { ...L, inset: .03 }, 5.78, .98, 7.12, 2.27, '#cfe3ef', { alpha: .85 });
    onWall(l, { ...L, inset: .035 }, 5.80, 1.32, 7.10, 1.36, '#7a5a3e');
    onWall(l, { ...L, inset: .035 }, 5.80, 1.76, 7.10, 1.80, '#7a5a3e');
    for (let k = 0; k < 4; k++) {
      onWall(l, { ...L, inset: .04 }, 5.92 + k * .29, 1.36, 6.08 + k * .29, 1.62 + .08 * (k % 2), '#e8c45e');
      onWall(l, { ...L, inset: .04 }, 5.96 + k * .29, 1.80, 6.10 + k * .29, 2.02, ['#d9a441', '#c0c8d4', '#e8c45e', '#d98c5f'][k]);
    }
    wallText(l, L, 'STATE CHAMPS', 6.45, 2.15, .08, '#2b4f8c');
    onWall(l, R, 2.5, 2.25, 9.2, 2.72, '#2b4f8c'); wallText(l, R, 'GO OAKRIDGE OWLS!', 5.85, 2.48, .15, '#f4f1ea');
    door(l, B, -.85, .85, 2.35, '#7a5a3e', { open: 1 });
    // Cửa kính bên cạnh lối ra cuối hành lang + đồng hồ tường
    windowOn(l, B, -2.2, 1.0, -1.1, 2.35);
    poster(l, L, 12, 1.0, .85, 1.05, '#e76f51', '#f4f1ea'); poster(l, R, 12.5, 1.0, .85, 1.05, '#2a9d8f', '#f4f1ea');
    clock(l, B, 1.7, 2.55);
  },
  props(l, s, t) {
    // Máy bán nước tự động 3D siêu chi tiết quay MẶT KÍNH hướng ra trước (-z) để camera nhìn rõ từng lon nước, màn hình LED & khe lấy lon!
    l.box([-2.58, 7.45, -1.78, 8.32], 0, 2.08, '#c8343a');
    l.box([-2.52, 7.41, -1.96, 7.46], .62, 1.92, '#1e2530'); // khung kính mặt trước
    l.box([-2.49, 7.40, -1.99, 7.43], .66, 1.88, '#bce0f5', { alpha: .55 });
    for (let r = 0; r < 4; r++) {
      for (let c0 = 0; c0 < 4; c0++) {
        l.box([-2.46 + c0 * .115, 7.41, -2.38 + c0 * .115, 7.47], .74 + r * .28, .92 + r * .28, ['#e85d5a', '#4a9ee8', '#ffd166', '#52b788'][(r + c0) % 4]);
      }
    }
    l.box([-1.93, 7.41, -1.80, 7.46], 1.12, 1.68, '#232834'); // bảng nút bấm & khe nhét tiền mặt trước
    l.box([-1.91, 7.40, -1.82, 7.43], 1.48, 1.60, '#7dffb0'); // màn hình LED xanh
    l.box([-2.50, 7.41, -1.96, 7.46], .18, .48, '#14171f'); // khe lấy lon nước phía dưới
    // Mặt hông phải (x = -1.78) có sọc trắng trang trí thương hiệu SODA
    l.box([-1.80, 7.56, -1.76, 8.20], 1.40, 1.72, '#f4f1ea');
    if (s.lockerOpen !== undefined) { // Cleo's locker door (right wall), angle in radians
      const z0 = 4.2, a = s.lockerOpen;
      const hx = 2.58, ex = hx - Math.sin(a) * .47, ez = z0 + Math.cos(a) * .47;
      l.face([[hx, .15, z0], [ex, .15, ez], [ex, 2.0, ez], [hx, 2.0, z0]], '#4372bb', { lit: '#5a8ad0' });
    }
    if (s.bagOnLocker) {
      l.box([2.20, 4.35, 2.55, 4.75], 2.02, 2.42, '#4f6d5a'); // ba lô Bo trên nóc tủ đồ
    }
    if (s.suspendedLocker) {
      onWall(l, { ...WALL.right(2.6), inset: .04 }, 5.25, 1.15, 5.65, 1.55, '#fff3d0');
      wallText(l, WALL.right(2.6), 'SUSPENDED', 5.45, 1.35, .07, '#c0392b');
    }
    // Thùng rác inox 3D có nắp nghiêng + tủ bình chữa cháy có mặt kính
    l.box([-2.55, 9.9, -2.1, 10.4], 0, .78, '#7e8896');
    l.box([-2.57, 9.88, -2.08, 10.42], .78, .86, '#3d7a4f');
    l.box([2.1, 13.0, 2.55, 13.6], 0, .95, '#b83238');
    l.box([2.08, 13.12, 2.12, 13.48], .25, .82, '#d6eaf8', { alpha: .75 });
  },
};
BOUNDS.hallway = [{ id: 'lockersL', rect: [-2.6, .5, -2.25, 18] }, { id: 'lockersR', rect: [2.25, .5, 2.6, 18] }];

// SET_03 — Nhà ăn
export const CAF = { tables: [[-3.6, 4.6], [0, 4.6], [3.6, 4.6], [-3.6, 7.4], [0, 7.4], [3.6, 7.4]] };
SETS.cafeteria = {
  light: '#fff0d8',
  shell(l, s) {
    room(l, [-7, 1, 7, 12], 3.8, { floor: '#d8cdb9', floorLit: '#e6dccb', wall: '#f0e2c6', side: '#ead9ba', tileCol: '#cdbfa6', tiles: .7, trim: '#9a7a52' });
    ceilingLights(l, [-4, 0, 4], [3, 6, 9], 3.8, '#fffaf0');
    // Dầm trần gỗ & đèn thả công nghiệp phía trên các dãy bàn ăn
    for (const tz of [4.6, 7.4, 10.2]) l.box([-7, tz - .09, 7, tz + .09], 3.62, 3.8, '#8a6b4a');
    for (const [tx, tz] of [[-3.6, 4.6], [0, 4.6], [3.6, 4.6], [-3.6, 7.4], [0, 7.4], [3.6, 7.4]]) {
      l.box([tx - .03, tz - .03, tx + .03, tz + .03], 3.15, 3.62, '#2b303a');
      l.box([tx - .22, tz - .22, tx + .22, tz + .22], 3.04, 3.16, '#363d4a');
      l.drawAt(P(tx, 3.00, tz), q => glow(l.context, q.x, q.y, q.ppm * .55, 'rgba(255,235,180,.26)'));
    }
    const B = WALL.back(12), L = WALL.left(-7), R = WALL.right(7), F = WALL.front(1);
    // Quầy phục vụ inox + kính chắn thực phẩm + đèn sưởi + menu sáng đèn
    onWall(l, B, -5.8, .0, 3.8, 1.02, '#7d8a98'); onWall(l, { ...B, inset: .28 }, -5.8, .96, 3.8, 1.06, '#d4d9e0');
    onWall(l, { ...B, inset: .26 }, -5.6, 1.06, 3.6, 1.56, '#bfe0f2', { alpha: .42 }); // kính chắn sneeze guard
    for (let k = 0; k < 6; k++) onWall(l, { ...B, inset: .32 }, -5.3 + k * 1.45, 1.05, -4.15 + k * 1.45, 1.28, ['#e9b44c', '#7cb56a', '#d65d4f', '#f2e6c8'][k % 4]);
    onWall(l, B, -5.8, 2.25, 3.8, 3.05, '#1e355e');
    onWall(l, { ...B, inset: .02 }, -5.65, 2.35, 3.65, 2.95, '#2b4f8c');
    wallText(l, B, 'OWL CAFÉ  •  PIZZA  •  BURGERS  •  SALADS', -1, 2.66, .20, '#ffd166');
    for (let k = 0; k < 4; k++) poster(l, B, 4.1 + (k % 2) * 1.25, 1.05 + Math.floor(k / 2) * 1.05, 1.05, .88, ['#d65d4f', '#4b7bbf', '#7fae7a', '#e9c46a'][k], '#f4f1ea');
    for (const z of [2.2, 5.0, 7.8]) windowOn(l, L, z, 1.2, z + 2.2, 3.1);
    for (const z of [2.2, 5.0, 7.8]) windowOn(l, R, z, 1.2, z + 2.2, 3.1);
    door(l, F, -1, 1, 2.4);
    buntingOn(l, B, -6.8, 6.8, 3.55);
  },
  props(l, s, t) {
    // 3 thùng phân loại rác (Recycle / Compost / Trash) góc sau phải
    for (const [rx, rcol] of [[4.8, '#2f6fb5'], [5.45, '#4f8f54'], [6.1, '#4a5260']]) {
      l.box([rx - .24, 11.2, rx + .24, 11.72], 0, .86, rcol);
      l.box([rx - .26, 11.18, rx + .26, 11.74], .86, .93, '#232832');
    }
    for (const [x, z] of CAF.tables) {
      shadow(l, x, z, 1.28, .86, .18);
      l.box([x - 1.2, z - .45, x + 1.2, z + .45], .72, .77, '#e8dcc6');
      l.box([x - 1.15, z - .40, x + 1.15, z + .40], .68, .72, '#a38968'); // khung gầm bàn
      for (const sx of [-.85, .85]) l.box([x + sx - .04, z - .32, x + sx + .04, z + .32], 0, .70, '#5a6270');
      for (const sz of [-1, 1]) {
        l.box([x - 1.1, z + sz * .72 - .14, x + 1.1, z + sz * .72 + .14], .40, .46, '#d65d4f');
        for (const sx of [-.82, .82]) l.box([x + sx - .03, z + sz * .72 - .08, x + sx + .03, z + sz * .72 + .08], 0, .40, '#4c535f');
      }
    }
    if (s.trays) for (const [x, z, k] of s.trays) tray(l, x, z, k);
    if (s.spill !== undefined) { const u = ease(Math.min(1, s.spill)); l.drawAt(P(s.spillAt[0] + .25 * u, .765, s.spillAt[1]), q => disk(l.context, q.x, q.y, q.ppm * (.08 + .28 * u), q.ppm * (.04 + .1 * u), 'rgba(242,160,61,.85)')); }
  },
};
export function tray(l, x, z, kind = 'cheap', y = .762) {
  l.box([x - .24, z - .16, x + .24, z + .16], y, y + .02, kind === 'rich' ? '#2f2f3a' : '#9aa7b4');
  const items = kind === 'rich' ? [['#c0392b', -.1, -.05], ['#e8c45e', .1, -.05], ['#7cb56a', 0, .07]] : kind === 'homemade' ? [['#f2e6c8', -.08, 0], ['#d98c5f', .08, -.04], ['#7cb56a', .06, .07]] : [['#e9b44c', -.08, 0], ['#c9ced8', .1, .02]];
  for (const [col, dx, dz] of items) l.box([x + dx - .07, z + dz - .05, x + dx + .07, z + dz + .05], y + .02, y + .07, col);
}
function buntingOn(l, w, u0, u1, v) {
  const cols = ['#d65d4f', '#e9c46a', '#2a9d8f', '#4b7bbf'];
  for (let k = 0; u0 + k * .45 < u1; k++) { const u = u0 + k * .45, sag = .12 * Math.sin(((u - u0) / (u1 - u0)) * Math.PI * 4);
    const p = (a, b) => w.axis === 'z' ? P(a, b, w.at - .03) : P(w.at - .03 * w.dir, b, a);
    l.face([p(u, v - sag), p(u + .36, v - sag), p(u + .18, v - sag - .3)], cols[k % 4], { bias: -.5 }); }
}
BOUNDS.cafeteria = CAF.tables.map(([x, z], i) => ({ id: `table${i}`, rect: [x - 1.2, z - .45, x + 1.2, z + .45] }));

// SET_04 — Thư viện chiều
SETS.library = {
  light: '#ffe2b0',
  shell(l, s) {
    room(l, [-6.5, 1, 6.5, 12], 3.6, { floor: '#8a6a4e', floorLit: '#9c7a5b', wall: '#efe3cc', side: '#e7d9be', trim: '#6b4f38' });
    ceilingLights(l, [-3, 3], [4, 8], 3.6, '#fff3d6');
    const B = WALL.back(12), L = WALL.left(-6.5), R = WALL.right(6.5);
    for (const z of [2.5, 6.0]) windowOn(l, L, z, 1.0, z + 2.6, 3.2, { sky: ['#f1c27d', '#ffe3b3'] });
    onWall(l, B, -1.4, 2.7, 1.4, 3.2, '#3d5a80'); wallText(l, B, 'LIBRARY • QUIET ZONE', 0, 2.95, .14, '#f4f1ea'); clock(l, B, 2.3, 2.9);
    // sunbeams on floor
    for (let k = 0; k < 2; k++) quad(l, P(-6.4, .004, 2.6 + k * 3.5), P(-2.5, .004, 3.2 + k * 3.5), P(-2.2, .004, 5.0 + k * 3.5), P(-6.4, .004, 5.0 + k * 3.5), 'rgba(255,214,150,.35)', { bias: -.3 });
    // rug
    quad(l, P(-2.6, .005, 3.2), P(2.6, .005, 3.2), P(2.6, .005, 7.0), P(-2.6, .005, 7.0), '#7d3f3a', { bias: -.25 });
    quad(l, P(-2.4, .007, 3.4), P(2.4, .007, 3.4), P(2.4, .007, 6.8), P(-2.4, .007, 6.8), '#9c564c', { bias: -.26 });
  },
  props(l, s, t) {
    for (const [x0, x1, z] of [[-6.2, -1.6, 11.3], [1.6, 6.2, 11.3], [4.6, 6.2, 3.0], [4.6, 6.2, 6.0], [4.6, 6.2, 8.8]]) {
      l.box([x0, z, x1, z + .5], 0, 2.6, '#6b4f38');
      for (let r = 0; r < 5; r++) bookRow(l, x0 + .05, x1 - .05, .15 + r * .5, z - .02, .2, Math.round(x0 * 7 + r * 3 + z));
    }
    // reading table + lamp
    l.box([-1.4, 4.6, 1.4, 5.6], .73, .78, '#a37a52'); for (const sx of [-1.3, 1.3]) for (const sz of [4.7, 5.5]) l.box([sx - .04, sz - .04, sx + .04, sz + .04], 0, .73, '#6b4f38');
    chair(l, -.55, 6.05, -1, '#6b4f38'); chair(l, .55, 6.05, -1, '#6b4f38'); // ngồi phía xa, quay mặt về máy
    l.box([-1.0, 5.0, -.9, 5.1], .78, 1.15, '#2f3a2f'); l.drawAt(P(-.95, 1.2, 5.05), q => { disk(l.context, q.x, q.y, q.ppm * .16, q.ppm * .09, '#3c7a4f'); glow(l.context, q.x, q.y + q.ppm * .1, q.ppm * .5, 'rgba(255,226,160,.35)'); });
    l.box([.1, 4.75, .55, 5.05], .78, .8, '#f2e6c8'); l.box([.6, 4.7, .9, 4.98], .78, .86, '#3f6f9e');
    if (s.clue) { const u = ease(Math.min(1, s.clue)); l.box([-.35 + .3 * u, 4.7, .05 + .3 * u, 4.98], .802, .806, '#f7f4ee'); l.drawAt(P(-.15 + .3 * u, .81, 4.84), q => label(l.context, 'V', q.x, q.y, q.ppm * .12, { color: '#d4a63a' })); }
  },
};
BOUNDS.library = [{ id: 'readingTable', rect: [-1.4, 4.6, 1.4, 5.6] }];

// SET_05 — Sân thể thao ngoài trời (cỏ ướt, đường chạy, khán đài)
SETS.field = {
  outdoor: true, light: '#fff4dc', sky: 'day',
  shell(l, s) {
    quad(l, P(-30, 0, 1), P(30, 0, 1), P(30, 0, 40), P(-30, 0, 40), '#6fa858', { lit: '#88bb6c' });
    for (let k = 0; k < 14; k++) quad(l, P(-30, .002, 2 + k * 2.6), P(30, .002, 2 + k * 2.6), P(30, .002, 3.3 + k * 2.6), P(-30, .002, 3.3 + k * 2.6), '#79b062', { bias: -.2 });
    quad(l, P(-30, .004, 12), P(30, .004, 12), P(30, .004, 15), P(-30, .004, 15), '#c46a48', { bias: -.25 });
    for (let k = 1; k < 5; k++) quad(l, P(-30, .006, 12 + k * .6), P(30, .006, 12 + k * .6), P(30, .006, 12.04 + k * .6), P(-30, .006, 12.04 + k * .6), '#f4efe6', { bias: -.3 });
    // Khán đài Bleachers 3D có lan can sắt, trụ đỡ & bậc ngồi chi tiết
    for (let r = 0; r < 6; r++) l.box([-12.5, 17 + r * .7, -2, 17.7 + r * .7], r * .45, r * .45 + .45, r % 2 ? '#b8c0cc' : '#a7b0bd');
    for (const bx of [-12.5, -2.0]) l.box([bx - .06, 17, bx + .06, 21.2], 0, 3.6, '#5a6270'); // lan can bên khán đài
    // Bảng tỷ số sân vận động (Scoreboard) bên phải
    l.box([10.5, 17.5, 16.5, 18.1], 3.2, 5.6, '#1c222e');
    l.box([10.7, 17.46, 16.3, 17.52], 3.4, 5.4, '#242c3c');
    for (const px of [11.4, 15.6]) l.box([px - .12, 17.65, px + .12, 17.95], 0, 3.2, '#4a5260');
    sign(l, 'OAKRIDGE OWLS', 13.5, 5.05, 17.42, .32, '#ffd166');
    sign(l, 'HOME 24   •   GUEST 18', 13.5, 4.15, 17.42, .26, '#7dffb0');
    // Tòa nhà trường học OAKRIDGE HIGH 3D chi tiết (gờ mái, tháp đồng hồ trung tâm, cột cổng trắng, cửa sổ chia ô)
    l.box([-22, 30, 22, 34], 0, 9.2, '#b5523e');
    l.box([-22.4, 29.7, 22.4, 34.2], 9.0, 9.6, '#5a463c'); // gờ mái kiến trúc
    l.box([-4.2, 29.4, 4.2, 34.0], 0, 11.4, '#c45e48'); // khối sảnh trung tâm cao hơn
    l.box([-4.6, 29.1, 4.6, 34.1], 11.2, 11.8, '#4a3a32');
    for (const cx of [-3.4, -1.6, 1.6, 3.4]) l.box([cx - .22, 29.0, cx + .22, 29.5], 0, 6.2, '#ece8de'); // 4 cột cổng trắng
    for (let k = 0; k < 10; k++) for (let r = 0; r < 2; r++) {
      const wx = -20 + k * 4.2, wy = 2 + r * 3.4;
      if (wx > -4.5 && wx < 3.0) continue;
      quad(l, P(wx - .1, wy - .1, 29.97), P(wx + 1.7, wy - .1, 29.97), P(wx + 1.7, wy + 2.3, 29.97), P(wx - .1, wy + 2.3, 29.97), '#ece8de', { bias: -.28 });
      quad(l, P(wx, wy, 29.95), P(wx + 1.6, wy, 29.95), P(wx + 1.6, wy + 2.2, 29.95), P(wx, wy + 2.2, 29.95), '#cfe3ef', { bias: -.3 });
    }
    sign(l, 'OAKRIDGE HIGH', 0, 9.8, 29.0, .82, '#fff5d6');
    // 2 cột đèn sân vận động cao tỏa hào quang hoàng hôn
    for (const lx of [-14.5, 14.5]) {
      l.box([lx - .14, 20.5, lx + .14, 20.8], 0, 9.5, '#5a6270');
      l.box([lx - 1.1, 20.4, lx + 1.1, 20.9], 9.2, 9.9, '#232832');
      l.drawAt(P(lx, 9.55, 20.3), q => { disk(l.context, q.x, q.y, q.ppm * .9, q.ppm * .25, '#fff5cc'); glow(l.context, q.x, q.y, q.ppm * 2.2, 'rgba(255,235,170,.32)'); });
    }
    // Hàng rào sân + ghế gỗ công viên cạnh đường chạy + cầu môn
    for (let k = -15; k <= 15; k += 2.5) l.box([k - .04, 16, k + .04, 16.08], 0, 1.4, '#8a94a3');
    l.box([-15, 16, 15, 16.03], 1.35, 1.4, '#8a94a3');
    l.box([-15, 16, 15, 16.03], .68, .72, '#8a94a3');
    for (const bx of [-6.5, 6.5]) {
      shadow(l, bx, 11.2, 1.0, .35, .20);
      l.box([bx - .85, 11.0, bx + .85, 11.45], .42, .48, '#8a5a38');
      l.box([bx - .85, 11.38, bx + .85, 11.46], .48, .88, '#8a5a38');
      for (const sx of [-.75, .75]) l.box([bx + sx - .04, 11.02, bx + sx + .04, 11.42], 0, .42, '#2d323c');
    }
    for (const x of [4, 8]) l.box([x - .06, 22, x + .06, 22.12], 0, 2.4, '#f4f1ea'); l.box([4, 22, 8, 22.12], 2.3, 2.42, '#f4f1ea');
    for (let i = 0; i < 11; i++) treeAt(l, -26 + i * 5.2 + noise(i) * 1.5, 25.5 + noise(i + 3) * 2, 3.4 + noise(i * 2) * 2.2);
  },
  props(l, s, t) {
    if (s.papers) for (const [x, z, a] of s.papers) l.face([[x - .15, .012, z - .1], [x + .15, .012, z - .1 + a * .05], [x + .15, .012, z + .1], [x - .15, .012, z + .1]], '#2f6fae', { bias: -.1 });
    if (s.flyPaper) { const { u, from, to } = s.flyPaper; const k = ease(u), x = lerp(from[0], to[0], k), z = lerp(from[1], to[1], k), y = 1.4 * Math.sin(Math.PI * k) + lerp(1.1, .02, k);
      l.face([[x - .18, y, z - .12], [x + .18, y + .08, z - .1], [x + .16, y - .02, z + .12], [x - .17, y - .08, z + .1]], '#2f6fae'); }
  },
};
function treeAt(l, x, z, h) {
  shadow(l, x, z, h * .38, h * .24, .22);
  l.box([x - .15, z - .15, x + .15, z + .15], 0, h * .48, '#5e422e');
  l.box([x - .08, z - .08, x + .08, z + .08], h * .42, h * .65, '#4c3423');
  l.drawAt(P(x, h * .76, z), q => {
    const c = l.context, s = q.ppm * h;
    disk(c, q.x, q.y + s * .08, s * .42, s * .28, '#2f5e32');
    disk(c, q.x - s * .22, q.y + s * .02, s * .26, s * .22, '#3d743e');
    disk(c, q.x + s * .24, q.y + s * .03, s * .26, s * .22, '#3a6d3b');
    disk(c, q.x, q.y - s * .04, s * .34, s * .26, '#4f8c4a');
    disk(c, q.x - s * .14, q.y - s * .12, s * .22, s * .18, '#69a85c');
    disk(c, q.x + s * .12, q.y - s * .10, s * .18, s * .14, '#7ebc6a');
  });
}
BOUNDS.field = [];

// SET_06 / SET_10 — Phố (hiệu sách bên kia đường). Vỉa hè gần z[1.5,4], lòng đường z[4,9.5], vỉa hè xa z[9.5,12]
export const STREET = { nearWalk: [1.5, 4], road: [4, 9.5], farWalk: [9.5, 12] };
SETS.street = {
  outdoor: true, light: '#fff1d8', sky: 'day',
  shell(l, s) {
    const wet = s.rain, sunset = s.sky === 'sunset';
    quad(l, P(-40, 0, 4), P(40, 0, 4), P(40, 0, 9.5), P(-40, 0, 9.5), wet ? '#3d4450' : '#5a5f6a', { lit: wet ? '#56606e' : '#6c717c' });
    for (let k = -40; k < 40; k += 3) quad(l, P(k, .004, 6.7), P(k + 1.6, .004, 6.7), P(k + 1.6, .004, 6.82), P(k, .004, 6.82), '#e8d9a8', { bias: -.2 });
    for (const [z0, z1] of [[-2, 4], [9.5, 12]]) {
      quad(l, P(-40, .14, z0), P(40, .14, z0), P(40, .14, z1), P(-40, .14, z1), wet ? '#8a8f98' : '#b7b2a8', { lit: wet ? '#a2a7b0' : '#cbc6bc' });
      for (let k = -40; k < 40; k += 1.5) quad(l, P(k, .145, z0), P(k + .02, .145, z0), P(k + .02, .145, z1), P(k, .145, z1), 'rgba(0,0,0,.12)', { bias: -.2 });
    }
    l.box([-40, 3.92, 40, 4.0], 0, .14, '#9a958c'); l.box([-40, 9.5, 40, 9.58], 0, .14, '#9a958c');
    if (wet) for (let k = 0; k < 14; k++) { const x = -18 + k * 2.7 + noise(k) * 1.5, z = 4.4 + noise(k + 9) * 4.8; l.drawAt(P(x, .006, z), q => disk(l.context, q.x, q.y, q.ppm * (.4 + .5 * noise(k + 2)), q.ppm * .07, 'rgba(190,205,225,.35)')); }
    // Vạch kẻ người đi bộ qua đường (crosswalk)
    for (let k = 0; k < 6; k++) quad(l, P(-7.5, .005, 4.4 + k * .85), P(-5.4, .005, 4.4 + k * .85), P(-5.4, .005, 4.85 + k * .85), P(-7.5, .005, 4.85 + k * .85), '#eceae2', { bias: -.22 });
    // Đường chân trời tòa nhà xa (z=22..26) tạo chiều sâu thành phố
    for (let i = 0; i < 14; i++) {
      const bx = -32 + i * 5.0, bh = 10 + (i * 29 % 8);
      l.box([bx, 22, bx + 4.3, 26], 0, bh, sunset ? (i % 2 ? '#5d4a66' : '#6c526e') : (i % 2 ? '#6b7e96' : '#7b8fa8'));
      for (let r = 0; r < 5; r++) for (let c0 = 0; c0 < 3; c0++) {
        quad(l, P(bx + .5 + c0 * 1.2, 2.5 + r * 1.6, 21.98), P(bx + 1.2 + c0 * 1.2, 2.5 + r * 1.6, 21.98), P(bx + 1.2 + c0 * 1.2, 3.5 + r * 1.6, 21.98), P(bx + .5 + c0 * 1.2, 3.5 + r * 1.6, 21.98), sunset ? '#ffd79a' : '#b7d0e6', { alpha: .65, bias: -.25 });
      }
    }
    // Dãy nhà phố chi tiết (z=12): gờ tầng, mái hiên sọc, khung cửa sổ chia ô, cục nóng điều hòa, ghế băng & thùng rác vỉa hè
    const shops = [['PAGE & PARTS BOOKS', '#784838', '#f2d49b'], ['JUNIPER CAFÉ', '#2f5d50', '#f4f1ea'], ['ELM HARDWARE', '#3d5a80', '#f4f1ea'], ['FLOWERS', '#9a4f6a', '#f4f1ea'], ['DELI & BAKERY', '#7a5a3e', '#f4f1ea'], ['ARCADE', '#4a3a6e', '#9ef0ff']];
    shops.forEach(([name, col, txt], i) => {
      const x0 = -16 + i * 6.2, x1 = x0 + 6.0, hgt = 6.8 + 2.2 * noise(i + 1);
      l.box([x0, 12, x1, 15.5], 0, hgt, col);
      // Gờ mái & gờ chia tầng kiến trúc
      l.box([x0 - .08, 11.82, x1 + .08, 15.5], hgt - .24, hgt + .08, '#403b38');
      l.box([x0 - .04, 11.88, x1 + .04, 12.02], 3.35, 3.50, '#d8d0c2');
      // Cục nóng điều hòa / ống thông gió trên mái
      l.box([x0 + .9, 12.6, x0 + 2.0, 13.5], hgt + .08, hgt + .72, '#7d8590');
      // Cửa kính tầng trệt + khung cửa + cửa ra vào gỗ
      quad(l, P(x0 + .4, .18, 11.99), P(x1 - .4, .18, 11.99), P(x1 - .4, 2.45, 11.99), P(x0 + .4, 2.45, 11.99), '#2b2c34', { bias: -.15 });
      quad(l, P(x0 + .55, .30, 11.96), P(x1 - 1.8, .30, 11.96), P(x1 - 1.8, 2.35, 11.96), P(x0 + .55, 2.35, 11.96), sunset ? '#ffd9a0' : '#ffecc7', { lit: '#fff8e2', bias: -.32 });
      // Cửa ra vào bên phải mặt tiền
      quad(l, P(x1 - 1.55, .18, 11.96), P(x1 - .55, .18, 11.96), P(x1 - .55, 2.35, 11.96), P(x1 - 1.55, 2.35, 11.96), '#4a3528', { bias: -.34 });
      quad(l, P(x1 - 1.42, 1.1, 11.94), P(x1 - .68, 1.1, 11.94), P(x1 - .68, 2.2, 11.94), P(x1 - 1.42, 2.2, 11.94), '#cfe4f5', { alpha: .85, bias: -.36 });
      for (let k = 0; k < 3; k++) quad(l, P(x0 + .85 + k * 1.1, .9, 11.94), P(x0 + 1.45 + k * 1.1, .9, 11.94), P(x0 + 1.45 + k * 1.1, 1.5, 11.94), P(x0 + .85 + k * 1.1, 1.5, 11.94), ['#b5523e', '#3f6f9e', '#d9a441', '#5f8f5a'][(k + i) % 4], { bias: -.38 });
      // Biển hiệu viền sáng
      quad(l, P(x0 + .28, 2.58, 11.98), P(x1 - .28, 2.58, 11.98), P(x1 - .28, 3.30, 11.98), P(x0 + .28, 3.30, 11.98), '#1c1e26', { bias: -.3 });
      sign(l, name, (x0 + x1) / 2, 2.94, 11.94, .28, txt);
      // Cửa sổ tầng 2 & 3 có bậu cửa, thanh chia ô & rèm
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) {
        const wx = x0 + .75 + k * 1.75, wy = 3.85 + r * 1.65;
        if (wy + 1.25 > hgt - .25) continue;
        quad(l, P(wx - .08, wy - .10, 11.99), P(wx + 1.08, wy - .10, 11.99), P(wx + 1.08, wy + 1.18, 11.99), P(wx - .08, wy + 1.18, 11.99), '#ebe6dc', { bias: -.29 });
        quad(l, P(wx, wy, 11.98), P(wx + 1.0, wy, 11.98), P(wx + 1.0, wy + 1.10, 11.98), P(wx, wy + 1.10, 11.98), sunset ? '#f7b878' : '#b7d4ec', { bias: -.31 });
        quad(l, P(wx + .47, wy, 11.97), P(wx + .53, wy, 11.97), P(wx + .53, wy + 1.10, 11.97), P(wx + .47, wy + 1.10, 11.97), '#ebe6dc', { bias: -.33 });
        quad(l, P(wx, wy + .52, 11.97), P(wx + 1.0, wy + .52, 11.97), P(wx + 1.0, wy + .58, 11.97), P(wx, wy + .58, 11.97), '#ebe6dc', { bias: -.33 });
        l.box([wx - .12, 11.82, wx + 1.12, 12.0], wy - .14, wy - .04, '#cfc8ba');
      }
      // Mái hiên vải sọc 2 màu
      const awCol = i % 2 ? '#c84b3c' : '#2a8f7e';
      for (let st = 0; st < 6; st++) {
        const ax0 = lerp(x0 + .3, x1 - .3, st / 6), ax1 = lerp(x0 + .3, x1 - .3, (st + 1) / 6);
        l.face([[ax0, 2.55, 11.98], [ax1, 2.55, 11.98], [ax1, 2.22, 11.15], [ax0, 2.22, 11.15]], st % 2 ? '#f4efe6' : awCol, { bias: -.6 });
      }
    });
    // Tiện ích vỉa hè: ghế băng gỗ, thùng rác, trụ cứu hỏa đỏ
    for (const bx of [-8.5, 4.5]) {
      l.box([bx - .75, 10.6, bx + .75, 11.05], .42, .48, '#7a5234');
      l.box([bx - .75, 10.98, bx + .75, 11.06], .48, .86, '#7a5234');
      l.box([bx - .68, 10.62, bx - .60, 11.02], .14, .42, '#2d323c');
      l.box([bx + .60, 10.62, bx + .68, 11.02], .14, .42, '#2d323c');
    }
    l.box([-3.2, 9.7, -2.95, 9.95], .14, .78, '#c83e37'); // trụ cứu hỏa đỏ
    l.box([9.2, 10.7, 9.7, 11.2], .14, .92, '#3d5848');   // thùng rác xanh
    // Thùng thư xanh bưu điện + biển báo phố MAIN ST + chậu cây hoa trước cửa hàng
    l.box([1.8, 10.65, 2.35, 11.15], .14, 1.18, '#2b548c');
    l.box([1.78, 10.63, 2.37, 11.17], 1.05, 1.24, '#1e3c68');
    l.box([-5.8, 9.65, -5.72, 9.73], .14, 2.85, '#6c7380');
    l.box([-6.25, 9.64, -5.25, 9.74], 2.55, 2.82, '#228b5b');
    sign(l, 'MAIN ST', -5.75, 2.68, 9.60, .11, '#ffffff');
    for (const px of [-11.5, -5.0, 1.2, 7.4]) plant(l, px, 11.35, .14);
    // near facades (z=-2) seen in reverse shots — chi tiết tương đương dãy phố chính (cửa kính chia ô, mái hiên sọc, biển hiệu, cửa gỗ)
    for (let i = 0; i < 7; i++) {
      const x0 = -20 + i * 6, x1 = x0 + 5.8, col = ['#784b3a', '#4f6d5a', '#5d6b7a', '#8a6244'][i % 4];
      l.box([x0, -5, x1, -2], 0, 7.2, col);
      l.box([x0 - .06, -2.02, x1 + .06, -1.86], 3.35, 3.52, '#d8d0c2'); // gờ chia tầng
      quad(l, P(x0 + .35, .20, -1.99), P(x1 - .35, .20, -1.99), P(x1 - .35, 2.45, -1.99), P(x0 + .35, 2.45, -1.99), '#2b2c34', { bias: -.15 });
      quad(l, P(x0 + .50, .32, -1.96), P(x1 - 1.75, .32, -1.96), P(x1 - 1.75, 2.35, -1.96), P(x0 + .50, 2.35, -1.96), sunset ? '#ffd9a0' : '#ffe9bf', { lit: '#fff8e2', bias: -.3 });
      // Thanh chia ô cửa kính & cửa gỗ ra vào
      const mx = (x0 + .50 + x1 - 1.75) / 2;
      quad(l, P(mx - .04, .32, -1.94), P(mx + .04, .32, -1.94), P(mx + .04, 2.35, -1.94), P(mx - .04, 2.35, -1.94), '#2b2c34', { bias: -.34 });
      quad(l, P(x1 - 1.55, .20, -1.96), P(x1 - .50, .20, -1.96), P(x1 - .50, 2.35, -1.96), P(x1 - 1.55, 2.35, -1.96), '#4a3528', { bias: -.32 });
      quad(l, P(x1 - 1.40, 1.10, -1.94), P(x1 - .65, 1.10, -1.94), P(x1 - .65, 2.20, -1.94), P(x1 - 1.40, 2.20, -1.94), '#cfe4f5', { alpha: .85, bias: -.36 });
      // Biển hiệu + mái hiên sọc 2 màu
      quad(l, P(x0 + .30, 2.58, -1.97), P(x1 - .30, 2.58, -1.97), P(x1 - .30, 3.25, -1.97), P(x0 + .30, 3.25, -1.97), '#1c1e26', { bias: -.3 });
      const awCol = i % 2 ? '#2a8f7e' : '#c84b3c';
      for (let st = 0; st < 6; st++) {
        const ax0 = lerp(x0 + .3, x1 - .3, st / 6), ax1 = lerp(x0 + .3, x1 - .3, (st + 1) / 6);
        l.face([[ax0, 2.55, -1.98], [ax1, 2.55, -1.98], [ax1, 2.22, -1.20], [ax0, 2.22, -1.20]], st % 2 ? '#f4efe6' : awCol, { bias: -.55 });
      }
    }
    for (let k = -18; k <= 18; k += 6) { lamp(l, k, 10.0); lamp(l, k + 3, 3.6); }
    for (let k = -15; k <= 15; k += 7.5) treeAt(l, k, 10.6, 3.2);
  },
  props(l, s, t) {
    if (s.car) drawCar(l, s.car, t);
    if (s.limo) drawCar(l, { ...s.limo, limo: true }, t);
    if (s.moto) drawMoto(l, s.moto, t);
    if (s.bike) drawBicycle(l, s.bike, t);
  },
};
function lamp(l, x, z) { l.box([x - .05, z - .05, x + .05, z + .05], 0, 3.6, '#2e3440'); l.box([x - .05, z - .05, x + .5, z + .05], 3.55, 3.65, '#2e3440');
  l.drawAt(P(x + .45, 3.52, z), q => { disk(l.context, q.x, q.y, q.ppm * .12, q.ppm * .06, '#fff3cc'); glow(l.context, q.x, q.y, q.ppm * .9, 'rgba(255,226,160,.25)'); }); }
// sedan / limo along X. car: {x, z, dir:±1, headlight:0..1, flash:0..1, len, view?}
export function drawCar(l, car, t) {
  const len = car.limo ? 7.4 : 4.8, x = car.x, z = car.z, d = car.dir ?? 1;
  // Tự động chọn góc front/rear khi máy quay nhìn dọc trục X (ô tô đi bám phía sau nhân vật), ngược lại vẽ side với bánh xe lăn thật theo quãng đường car.x
  const ex = l.camera.eye[0] - x, ez = l.camera.eye[2] - z;
  const view = car.view ?? (Math.abs(ex) > Math.abs(ez) * 1.15 ? (ex * d > 0 ? 'front' : 'rear') : 'side');
  const wheelSpin = (x / 0.34) * d;
  l.drawAt(P(x, 0, z), q => {
    const c = l.context;
    const on = car.headlight ?? 1, flash = car.flash ?? 0;
    if (view === 'front' || view === 'rear') {
      const vw = 2.15 * q.ppm, vh = 1.55 * q.ppm;
      drawVehicle(c, q.x, q.y, vw, vh, { type: 'sedan', view, col: car.color ?? '#15161d', glass: '#3a4a66', lights: on > 0.05 });
      if (car.badge && view === 'front') label(c, 'V', q.x, q.y - .38 * q.ppm, q.ppm * .16, { color: '#d4a63a' });
      return;
    }
    drawVehicle(c, q.x, q.y, len * q.ppm, 1.5 * q.ppm, { type: 'sedan', view: 'side', dir: d, col: car.color ?? '#15161d', glass: '#3a4a66', lights: on > 0.05, wheelSpin });
    const hx = q.x + d * len * q.ppm * .5, hy = q.y - .62 * q.ppm;
    if (on > 0.05 || flash > 0.02) {
      c.save(); c.globalCompositeOperation = 'lighter';
      glow(c, hx, hy, q.ppm * (.45 + 1.5 * flash), `rgba(255,244,210,${.35 * on + .6 * flash})`);
      const g = c.createLinearGradient(hx, hy, hx + d * q.ppm * 5, hy); g.addColorStop(0, `rgba(255,244,210,${.22 * on + .45 * flash})`); g.addColorStop(1, 'rgba(255,244,210,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(hx, hy - q.ppm * .08); c.lineTo(hx + d * q.ppm * 5, hy - q.ppm * .7); c.lineTo(hx + d * q.ppm * 5, hy + q.ppm * .5); c.closePath(); c.fill(); c.restore();
    }
    if (car.badge) label(c, 'V', q.x + d * len * q.ppm * .36, q.y - .55 * q.ppm, q.ppm * .16, { color: '#d4a63a' });
    if (car.driver) { const dx = q.x + d * len * q.ppm * .08, dy = q.y - 1.12 * q.ppm; disk(c, dx, dy, q.ppm * .16, q.ppm * .16, '#24222c'); panel(c, dx - q.ppm * .18, dy - q.ppm * .2, q.ppm * .36, q.ppm * .07, q.ppm * .03, '#16171c'); }
  });
}
BOUNDS.street = [];


// SET_06a — Hiệu sách PAGE & PARTS (trong quầy): quầy z[4.7,5.2] x[-1.6,1.6], người bán đứng z≈5.7
SETS.bookstore = {
  light: '#ffe6bd',
  shell(l, s) {
    room(l, [-4.5, 1, 4.5, 8.5], 3.0, { floor: '#7d5a3c', floorLit: '#8f6a4a', wall: '#ece0c8', side: '#e3d3b4', trim: '#5e4430' });
    ceilingLights(l, [-2, 2], [3.5, 6.5], 3.0, '#fff1d0');
    const B = WALL.back(8.5), L = WALL.left(-4.5), R = WALL.right(4.5);
    wallText(l, B, 'PAGE & PARTS BOOKS', 0, 2.65, .2, '#5e4430');
    for (const z of [2.2]) windowOn(l, L, z, 1.0, z + 2.2, 2.6, { sky: ['#6f7c8f', '#9aa6b5'] });
    for (let r = 0; r < 4; r++) bookShelfWall(l, R, 1.5, 7.8, .3 + r * .55, r + 2);
  },
  props(l, s, t) {
    for (const [x0, x1] of [[-4.3, -.4], [.4, 4.3]]) { l.box([x0, 7.9, x1, 8.4], 0, 2.3, '#6b4f38'); for (let r = 0; r < 4; r++) bookRow(l, x0 + .05, x1 - .05, .15 + r * .55, 7.88, .22, Math.round(x0 * 5 + r * 7)); }
    l.box([-1.6, 4.7, 1.6, 5.2], 0, .98, '#6e5138'); l.box([-1.65, 4.65, 1.65, 5.25], .98, 1.03, '#8c6a4c');
    l.box([.8, 4.85, 1.3, 5.1], 1.03, 1.3, '#2f3440'); // register
    // parts bins on counter: copper coil + switches
    l.drawAt(P(-.4, 1.08, 4.9), q => { const c = l.context; disk(c, q.x, q.y, q.ppm * .1, q.ppm * .05, '#c8743a'); disk(c, q.x, q.y, q.ppm * .05, q.ppm * .025, '#7a4a2a'); });
    l.box([-.05, 4.82, .07, 4.94], 1.03, 1.07, '#d65d4f'); l.box([.15, 4.82, .27, 4.94], 1.03, 1.07, '#d65d4f');
    if (s.coin) l.drawAt(P(.45, 1.04, 4.8), q => disk(l.context, q.x, q.y, q.ppm * .035, q.ppm * .018, '#e8c45e'));
    for (const [x, z] of [[-3.2, 3.2], [3.0, 3.0]]) { l.box([x - .6, z - .4, x + .6, z + .4], 0, .9, '#8a6a4e'); for (let k = 0; k < 4; k++) l.box([x - .5 + k * .26, z - .3, x - .3 + k * .26, z + .3], .9, .96 + .04 * (k % 2), ['#b5523e', '#3f6f9e', '#d9a441', '#5f8f5a'][k]); }
  },
};
BOUNDS.bookstore = [{ id: 'counter', rect: [-1.65, 4.65, 1.65, 5.25] }, { id: 'tableL', rect: [-3.8, 2.8, -2.6, 3.6] }, { id: 'tableR', rect: [2.4, 2.6, 3.6, 3.4] }];

// SET_07 — Phòng thí nghiệm (đêm/ngày)
SETS.lab = {
  light: '#bcd2ff',
  shell(l, s) {
    const night = s.night;
    room(l, [-6, 1, 6, 11], 3.4, { floor: night ? '#3b4254' : '#cfd6d8', floorLit: night ? '#4a5266' : '#e0e6e8', wall: night ? '#3d4a62' : '#dde8e6', side: night ? '#36425a' : '#d5e2df', tileCol: night ? '#353c4d' : '#c3cccf', tiles: .5, trim: night ? '#2a3244' : '#7d8b94' });
    if (!night) ceilingLights(l, [-3, 0, 3], [3.5, 6.5, 9], 3.4);
    const B = WALL.back(11), L = WALL.left(-6), R = WALL.right(6);
    board(l, B, -3.4, 1.2, 0, 2.5, night ? '#1e2f2a' : '#2f5a45'); wallText(l, B, 'H₂O  •  V = IR', -1.7, 1.9, .16, night ? '#8aa09a' : '#e7efe9');
    onWall(l, B, .6, 1.1, 3.6, 2.7, night ? '#4a536a' : '#f4f1ea'); // periodic table
    for (let r = 0; r < 5; r++) for (let k = 0; k < 12; k++) if (!(r < 2 && k > 1 && k < 10)) onWall(l, { ...B, inset: .02 }, .7 + k * .24, 2.5 - r * .27, .9 + k * .24, 2.7 - r * .27, night ? ['#56607a', '#5f5a72', '#4d6a6a'][(k + r) % 3] : ['#f2a3a3', '#a3c8f2', '#b8e0a8', '#f2d48a'][(k + r) % 4]);
    for (const z of [2.6, 6.2]) windowOn(l, L, z, 1.1, z + 2.4, 2.9, { night });
    for (let r = 0; r < 3; r++) onWall(l, R, 3, .9 + r * .55, 8.5, .95 + r * .55, night ? '#2c3446' : '#9aa7b4');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) onWall(l, { ...R, inset: .06 }, 3.1 + k * .38, .97 + r * .55, 3.3 + k * .38, 1.2 + r * .55 + .08 * noise(k + r), night ? ['#3e6a7a', '#5f4f7a', '#4f7a5a'][(k + r) % 3] : ['#7fc8e8', '#c8a3e8', '#a3e8b0', '#f2c46a'][(k + r) % 4], { alpha: .9 });
    door(l, WALL.front(1), 3.8, 4.9);
    if (night) quad(l, P(-5.9, .006, 2.8), P(-3, .006, 3.4), P(-2.6, .006, 6), P(-5.9, .006, 5.4), 'rgba(160,190,255,.16)', { bias: -.3 });
  },
  props(l, s, t) {
    const night = s.night;
    for (const [x, z] of [[-2.6, 4.4], [2.6, 4.4], [-2.6, 7.4], [2.6, 7.4]]) {
      l.box([x - 1.5, z - .45, x + 1.5, z + .45], 0, .86, night ? '#4a4f5c' : '#e6e1d6');
      l.box([x - 1.55, z - .5, x + 1.55, z + .5], .86, .92, night ? '#141518' : '#262830');
      l.box([x + .9, z - .1, x + .94, z + .1], .92, 1.3, '#9aa3b0'); // faucet
    }
    // projects on bench (2.6,4.4): ours and Tanner's
    project(l, 1.95, 4.35, s.smashed ?? 0, '#3f6f9e', t);
    project(l, 3.3, 4.35, s.scratched ? .25 : 0, '#b5523e', t);
    if (s.pen) l.box([2.4, 4.5, 2.62, 4.53], .921, .935, '#2f6fae');
    // security camera (ceiling corner front-right, faces into room)
    const cx = 5.6, cy = 3.25, cz = 9.4;
    l.box([cx - .04, cz - .04, cx + .04, cz + .04], cy - .15, cy, '#c9ced8');
    l.box([cx - .28, cz - .12, cx + .02, cz + .12], cy - .35, cy - .15, '#e6e9ee');
    l.drawAt(P(cx - .3, cy - .25, cz - .13), q => { const c = l.context; disk(c, q.x, q.y, q.ppm * .06, q.ppm * .06, '#1a1c22');
      const on = (t * 1.25) % 1 < .55; if (on) { disk(c, q.x + q.ppm * .09, q.y - q.ppm * .06, q.ppm * .022, q.ppm * .022, '#ff3b3b'); glow(c, q.x + q.ppm * .09, q.y - q.ppm * .06, q.ppm * .12, 'rgba(255,60,60,.55)'); } });
    l.drawAt(P(cx - .14, cy - .25, cz - .125), q => label(l.context, 'V', q.x, q.y, q.ppm * .09, { color: '#d4a63a' }));
    if (s.flashlight) l.drawAt(P(...s.flashlight), q => { const c = l.context; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q.x, q.y, q.ppm * 1.4, 'rgba(255,240,200,.30)'); c.restore(); });
  },
};
function project(l, x, z, smashed, col, t) {
  if (smashed < .5) {
    l.box([x - .35, z - .25, x + .35, z + .25], .92, .96, '#c8a37a');
    l.box([x - .2, z - .1, x + .05, z + .12], .96, 1.16, col); l.box([x + .1, z - .05, x + .25, z + .1], .96, 1.08, '#e8c45e');
    l.drawAt(P(x - .07, 1.25, z), q => { const c = l.context; c.strokeStyle = '#555'; c.lineWidth = Math.max(1, q.ppm * .01); c.beginPath(); c.moveTo(q.x, q.y + q.ppm * .1); c.lineTo(q.x, q.y); c.stroke();
      const a = t * 9; for (let k = 0; k < 3; k++) { const b = a + k * 2.09; disk(c, q.x + Math.cos(b) * q.ppm * .06, q.y + Math.sin(b) * q.ppm * .02, q.ppm * .05, q.ppm * .016, '#dfe6ee'); } });
    if (smashed > 0) l.drawAt(P(x, 1.0, z - .26), q => { const c = l.context; c.strokeStyle = 'rgba(40,20,20,.8)'; c.lineWidth = Math.max(1, q.ppm * .008); c.beginPath(); c.moveTo(q.x - q.ppm * .2, q.y - q.ppm * .05); c.lineTo(q.x + q.ppm * .05, q.y + q.ppm * .03); c.lineTo(q.x + q.ppm * .2, q.y - q.ppm * .06); c.stroke(); });
  } else {
    for (let k = 0; k < 7; k++) { const dx = (noise(k * 3) - .5) * .9, dz = (noise(k * 5) - .5) * .5, s = .05 + .08 * noise(k);
      l.box([x + dx - s, z + dz - s * .7, x + dx + s, z + dz + s * .7], .92, .92 + s * .8, [col, '#c8a37a', '#e8c45e', '#555555'][k % 4]); }
  }
}
BOUNDS.lab = [[-2.6, 4.4], [2.6, 4.4], [-2.6, 7.4], [2.6, 7.4]].map(([x, z], i) => ({ id: `bench${i}`, rect: [x - 1.55, z - .5, x + 1.55, z + .5] }));

// SET_08 — Văn phòng Hiệu trưởng
SETS.office = {
  light: '#fff0d4',
  shell(l, s) {
    room(l, [-4.5, 1, 4.5, 9], 3.2, { floor: '#7a5a3e', floorLit: '#8c6a4c', wall: '#e6dcc8', side: '#dccfb6', trim: '#5e4430' });
    ceilingLights(l, [0], [4, 7], 3.2);
    const B = WALL.back(9), L = WALL.left(-4.5), R = WALL.right(4.5);
    windowOn(l, B, -1.4, 1.1, 1.4, 2.8, { sky: ['#9cc9ec', '#dff0fb'] });
    for (let k = 0; k < 9; k++) onWall(l, { ...B, inset: .04 }, -1.4, 1.15 + k * .18, 1.4, 1.22 + k * .18, 'rgba(240,236,226,.85)'); // blinds
    for (const [u, v] of [[-3.4, 1.8], [-2.6, 1.8], [2.4, 1.9], [3.2, 1.9]]) { onWall(l, B, u - .3, v - .22, u + .3, v + .22, '#3a2c22'); onWall(l, { ...B, inset: .02 }, u - .24, v - .17, u + .24, v + .17, '#f4ecd9'); }
    wallText(l, B, 'PRINCIPAL', 0, 2.98, .14, '#5e4430');
    for (let r = 0; r < 5; r++) bookShelfWall(l, L, 2.5, 6.8, .3 + r * .48, r);
    quad(l, P(-2.2, .004, 3), P(2.2, .004, 3), P(2.2, .004, 7.2), P(-2.2, .004, 7.2), '#2f4a6a', { bias: -.25 });
    door(l, WALL.front(1), -3.6, -2.6); poster(l, R, 3, 1.4, 1.6, 1.1, '#2b4f8c', '#f4f1ea'); wallText(l, R, 'OAKRIDGE 1987', 3.8, 2.3, .1, '#f4f1ea');
  },
  props(l, s, t) {
    l.box([-1.6, 6.6, 1.6, 7.5], 0, .78, '#5e4430'); l.box([-1.7, 6.55, 1.7, 7.55], .78, .84, '#6e5138');
    l.box([-1.2, 6.9, -.6, 7.2], .84, .86, '#f2e6c8'); l.box([.5, 6.85, 1.1, 7.2], .84, 1.25, '#1f2430'); // monitor
    l.box([-.3, 7.0, .2, 7.15], .84, .9, '#e8c45e'); // nameplate
    chair(l, 0, 7.95, -1, '#3a2c22', .5); l.box([-.32, 8.12, .32, 8.18], .5, 1.35, '#3a2c22');
    chair(l, -1.1, 5.6, 1, '#7a2e2e'); chair(l, 1.1, 5.6, 1, '#7a2e2e');
    for (const x of [-3.9, 3.9]) { l.box([x - .03, 8.4, x + .03, 8.46], 0, 2.4, '#c9a23a'); l.face([[x, 2.35, 8.43], [x + .7 * Math.sign(-x), 2.25, 8.43], [x + .7 * Math.sign(-x), 1.75, 8.43], [x, 1.85, 8.43]], x < 0 ? '#2b4f8c' : '#b5523e'); }
    plant(l, 3.6, 2.0, 0);
  },
};
function bookShelfWall(l, w, u0, u1, v, r) {
  onWall(l, w, u0, v - .03, u1, v, '#5e4430');
  for (let k = 0; u0 + k * .09 < u1 - .1; k++) { const hb = .26 + .1 * noise(k + r * 13); onWall(l, { ...w, inset: .06 }, u0 + k * .09, v, u0 + k * .09 + .075, v + hb, ['#b5523e', '#3f6f9e', '#d9a441', '#5f8f5a', '#7d5a9a'][(k + r) % 5]); }
}
BOUNDS.office = [{ id: 'principalDesk', rect: [-1.7, 6.55, 1.7, 7.55] }];

// SET_09 — Hội trường lớn: cửa đôi z=-1, ghế khán giả z[1.5,8.5] quay về +z, sân khấu z[10,15] cao 1.1m, màn chiếu z=15
export const AUD = { stageY: 1.1, stageZ: 10, rows: 10, rowZ: r => 1.6 + r * .72, seatX: k => (k < 7 ? -6.6 + k * .78 : 1.9 + (k - 7) * .78) };
SETS.auditorium = {
  light: '#ffe6c0',
  shell(l, s) {
    room(l, [-9, -1, 9, 15.5], 7, { floor: '#5a3a3a', floorLit: '#6a4646', wall: '#4a3446', side: '#433042', ceil: '#2a2030', trim: '#2e2030' });
    const B = WALL.back(15.5), F = WALL.front(-1), L = WALL.left(-9), R = WALL.right(9);
    // stage block + steps + curtains (rèm nhung đỏ xếp nếp sâu 3D + diềm viền vàng đồng + vân gỗ sàn sân khấu)
    l.box([-8, AUD.stageZ, 8, 15.5], 0, AUD.stageY, '#6b4f38');
    quad(l, P(-8, AUD.stageY + .002, AUD.stageZ), P(8, AUD.stageY + .002, AUD.stageZ), P(8, AUD.stageY + .002, 15.4), P(-8, AUD.stageY + .002, 15.4), '#8a6a4e', { lit: '#a68260', bias: -.2 });
    for (let x = -7.5; x < 7.5; x += 1.0) quad(l, P(x, AUD.stageY + .004, AUD.stageZ), P(x + .03, AUD.stageY + .004, AUD.stageZ), P(x + .03, AUD.stageY + .004, 15.4), P(x, AUD.stageY + .004, 15.4), 'rgba(42,26,16,.18)', { bias: -.22 });
    for (let k = 0; k < 4; k++) l.box([-.9, AUD.stageZ - .35 * (k + 1), .9, AUD.stageZ - .35 * k], 0, AUD.stageY * (1 - k / 4), '#5e4430');
    for (const sd of [-1, 1]) { for (let k = 0; k < 9; k++) quad(l, P(sd * (8.9 - k * .36), 0, 15.22), P(sd * (8.54 - k * .36), 0, 15.22), P(sd * (8.54 - k * .36), 7, 15.22), P(sd * (8.9 - k * .36), 7, 15.22), k % 2 ? '#781624' : '#a82638', { lit: k % 2 ? '#8f1e2e' : '#c43246', bias: -.5 }); }
    quad(l, P(-9, 6.15, 15.20), P(9, 6.15, 15.20), P(9, 7, 15.20), P(-9, 7, 15.20), '#8e1f2e', { bias: -.6 });
    quad(l, P(-9, 6.08, 15.18), P(9, 6.08, 15.18), P(9, 6.16, 15.18), P(-9, 6.16, 15.18), '#e8c45e', { bias: -.62 }); // viền tua vàng đồng diềm rèm
    onWall(l, B, -6.4, 2.2, 6.4, 6.0, '#101218'); // screen frame
    onWall(l, { ...B, inset: .03 }, -6.2, 2.4, 6.2, 5.8, s.screen ? '#0c0f16' : '#2b3a5a', { lit: s.screen ? '#161b26' : '#3d5480' });
    if (!s.screen) { wallText(l, B, s.screenTitle ?? 'OAKRIDGE HIGH', 0, 4.6, .55, '#f4e2b0'); wallText(l, B, s.screenSub ?? '100th ANNIVERSARY ASSEMBLY', 0, 3.6, .32, '#f4f1ea'); }
    // double doors at back of hall
    for (const sd of [-1, 1]) onWall(l, F, sd < 0 ? -1.8 : 0, 0, sd < 0 ? 0 : 1.8, 2.9, s.doorsOpen ? '#fff6dc' : '#6e4a32', { lit: s.doorsOpen ? '#ffffff' : '#7e563c' });
    onWall(l, F, -1.95, 2.9, 1.95, 3.05, '#c9a23a'); wallText(l, F, 'EXIT', 0, 3.4, .22, '#ff5a4a');
    for (const w of [L, R]) for (let k = 0; k < 4; k++) { const z = 1 + k * 3; onWall(l, w, z, 2.6, z + .4, 3.3, '#e8c45e'); l.drawAt(w.axis === 'x' ? P(w.at - .05 * w.dir, 3.0, z + .2) : P(0, 0, 0), q => glow(l.context, q.x, q.y, q.ppm * .9, 'rgba(255,214,150,.22)')); }
    buntingOn(l, B, -8.5, 8.5, 6.0);
    // far audience silhouettes (rows < 8) baked in plate; rows 8..9 drawn dynamically in props() for proper Z-sorting with seated actors
    const skip = new Set(s.realSeats ?? []);
    for (let r = 0; r < AUD.rows; r++) {
      if (r >= 8) continue;
      for (let k = 0; k < 14; k++) {
        const x = AUD.seatX(k), z = AUD.rowZ(r);
        seatBlock(l, x, z);
        if (skip.has(`${r}:${k}`) || noise(r * 31 + k * 7) < .06) continue;
        silhouette(l, x, z, r * 14 + k);
      }
    }
  },
  props(l, s, t) {
    const skip = new Set(s.realSeats ?? []);
    for (let r = 8; r < AUD.rows; r++) for (let k = 0; k < 14; k++) {
      const x = AUD.seatX(k), z = AUD.rowZ(r);
      seatBlock(l, x, z);
      if (skip.has(`${r}:${k}`) || noise(r * 31 + k * 7) < .06) continue;
      silhouette(l, x, z, r * 14 + k);
    }
    // Bục phát biểu 3D có bậc đế, mặt nghiêng, huy hiệu vàng & micro cổ ngỗng + 2 thùng loa sân khấu lớn PA speakers 2 bên!
    l.box([-4.35, 11.15, -3.45, 11.75], AUD.stageY, AUD.stageY + .12, '#4a3524');
    l.box([-4.28, 11.20, -3.52, 11.70], AUD.stageY + .12, AUD.stageY + 1.12, '#5e4430');
    l.box([-4.38, 11.12, -3.42, 11.78], AUD.stageY + 1.12, AUD.stageY + 1.20, '#78573d');
    l.box([-3.92, 11.35, -3.88, 11.39], AUD.stageY + 1.20, AUD.stageY + 1.44, '#232832'); // micro cổ ngỗng
    l.drawAt(P(-3.9, AUD.stageY + .88, 11.16), q => label(l.context, 'OHS', q.x, q.y, q.ppm * .14, { color: '#e8c45e', weight: 900 }));
    for (const spx of [-4.95, 4.95]) {
      l.box([spx - .52, 11.2, spx + .52, 12.1], AUD.stageY, AUD.stageY + 1.65, '#1c202a');
      l.box([spx - .46, 11.17, spx + .46, 11.22], AUD.stageY + .10, AUD.stageY + 1.55, '#2b3140');
      l.drawAt(P(spx, AUD.stageY + .55, 11.15), q => { const c = l.context, r = q.ppm * .28; disk(c, q.x, q.y, r, r, '#12151c'); disk(c, q.x, q.y, r * .45, r * .45, '#3a4252'); });
      l.drawAt(P(spx, AUD.stageY + 1.22, 11.15), q => { const c = l.context, r = q.ppm * .20; disk(c, q.x, q.y, r, r, '#12151c'); disk(c, q.x, q.y, r * .45, r * .45, '#3a4252'); });
    }
    // 2 loa monitor nêm đặt sát mép sân khấu tăng độ thật 3D
    for (const mx of [-2.3, 2.3]) {
      l.box([mx - .38, 10.65, mx + .38, 11.02], AUD.stageY, AUD.stageY + .28, '#1a1e26');
      l.box([mx - .32, 10.63, mx + .32, 10.67], AUD.stageY + .05, AUD.stageY + .24, '#363e4d');
    }
    // Chuỗi đèn vàng ấm treo ngang phía trên sân khấu
    for (let k = -6; k <= 6; k += 1.2) {
      l.drawAt(P(k, AUD.stageY + 4.35 - Math.cos(k * .24) * .25, 13.8), q => {
        disk(l.context, q.x, q.y, q.ppm * .07, q.ppm * .07, '#ffe89e');
        glow(l.context, q.x, q.y, q.ppm * .42, 'rgba(255,224,140,.28)');
      });
    }
    if (s.christmas) {
      drawXmasTree(l, -5.8, 12.6, 3.6, AUD.stageY);
      drawXmasTree(l, 5.8, 12.6, 3.6, AUD.stageY);
    }
    if (s.lights !== false) spotCone(l, s.spot ?? [-3.0, 11.5], t);
  },
};
// Ghế hội trường hướng về sân khấu (+Z): tựa lưng ở phía -Z (z - 0.04..z + 0.04), mặt đệm z + 0.02..z + 0.34 (tâm 0.18, y = 0.48)
// Nhân vật ngồi đặt tại z + 0.30 nên khi nhìn từ phía trước (+Z) đùi/chân luôn ở trước đệm ghế, còn nhìn từ phía sau (-Z) tựa lưng luôn che lưng dưới.
function seatBlock(l, x, z) {
  // chân ghế + tay vịn hai bên (nằm ở hai mép ghế, lùi nhẹ để không cắt ngang đầu gối)
  for (const sx of [-.33, .33]) {
    l.box([x + sx - .025, z - .02, x + sx + .025, z + .28], 0, .58, '#3a2428');
  }
  // mặt đệm ghế (y = 0.48, z từ +0.02..+0.34)
  l.box([x - .30, z + .02, x + .30, z + .34], .42, .48, '#7a2e2e');
  // tựa lưng (ở phía -Z, sau lưng khán giả nhìn sân khấu +Z)
  l.box([x - .31, z - .04, x + .31, z + .04], .46, 1.02, '#8e3636');
}
function silhouette(l, x, z, k) {
  const hair = ['#2a1d16', '#5a3a26', '#1d1a1c', '#7a4a2a', '#b98a4a', '#3b2d2a'][k % 6], shirt = ['#3c7fb8', '#c9a23a', '#7a5bb0', '#b85a5a', '#3f8f7a', '#e0a24a', '#4f5b6b', '#d9d2c4'][k % 8];
  l.drawAt(P(x, 1.02, z + .20), q => { const c = l.context, s = q.ppm; disk(c, q.x, q.y + s * .08, s * .24, s * .18, shirt); disk(c, q.x, q.y - s * .24, s * .17, s * .17, k % 3 ? '#2e2c3a' : '#f1e3dc'); disk(c, q.x, q.y - s * .31, s * .18, s * .1, hair); });
}
function spotCone(l, [x, z], t) {
  l.drawAt(P(x, AUD.stageY + .01, z), q => { const c = l.context; c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.ppm * 1.6); g.addColorStop(0, 'rgba(255,236,190,.4)'); g.addColorStop(1, 'rgba(255,236,190,0)');
    disk(c, q.x, q.y, q.ppm * 1.6, q.ppm * .5, g); c.restore(); });
}
BOUNDS.auditorium = [{ id: 'stageEdge', rect: [-8, AUD.stageZ - .05, -.95, AUD.stageZ + .05] }, { id: 'stageEdgeR', rect: [.95, AUD.stageZ - .05, 8, AUD.stageZ + .05] }];

// Mô-tô thể thao đen–đỏ đô siêu chi tiết (Cleo): bánh xe đĩa phanh lăn thật, ống xả crôm, khối động cơ, giảm xóc vàng, kính chắn gió & đèn LED
export function drawMoto(l, moto, t) {
  const x = moto.x, z = moto.z, d = moto.dir ?? 1, spin = (x / 0.30) * d;
  l.drawAt(P(x, 0, z), q => {
    const c = l.context, s = q.ppm;
    c.save(); c.translate(q.x, q.y); c.scale(d, 1);
    // Bóng gầm thực tế
    disk(c, 0, .03 * s, 1.24 * s, .15 * s, 'rgba(12,16,26,.36)');
    // 2 bánh xe thể thao bản lớn: lốp dày, vành hợp kim 6 chấu lăn thật, đĩa phanh bạc & heo phanh đỏ
    for (const wx of [-.76 * s, .80 * s]) {
      const r = .33 * s, wy = -r;
      disk(c, wx, wy, r, r, '#15171d');
      c.strokeStyle = '#2d313d'; c.lineWidth = Math.max(1.5, r * .09);
      c.beginPath(); c.arc(wx, wy, r * .86, 0, Math.PI * 2); c.stroke();
      disk(c, wx, wy, r * .66, r * .66, '#232834');
      // Đĩa phanh kim loại sáng
      disk(c, wx, wy, r * .44, r * .44, '#8d96a6');
      disk(c, wx, wy, r * .33, r * .33, '#232834');
      // 6 nan hoa hợp kim quay theo spin
      c.strokeStyle = '#d8dee8'; c.lineWidth = Math.max(1.5, r * .10); c.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + spin;
        c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * r * .60, wy + Math.sin(a) * r * .60); c.stroke();
      }
      // Heo dầu phanh đỏ + trục bánh
      panel(c, wx - r * .14, wy - r * .52, r * .24, r * .16, r * .04, '#d63e38');
      disk(c, wx, wy, r * .14, r * .14, '#e0e6f0');
    }
    // Gắp sau + lò xo giảm xóc đỏ + ống xả đôi crôm bóng
    c.strokeStyle = '#4c5362'; c.lineWidth = Math.max(2, .07 * s); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.76 * s, -.33 * s); c.lineTo(-.18 * s, -.38 * s); c.stroke();
    c.strokeStyle = '#d63e38'; c.lineWidth = Math.max(1.5, .04 * s);
    c.beginPath(); c.moveTo(-.46 * s, -.36 * s); c.lineTo(-.24 * s, -.64 * s); c.stroke();
    // Khối động cơ kim loại + khe tản nhiệt
    panel(c, -.26 * s, -.60 * s, .58 * s, .32 * s, .06 * s, '#363c48');
    c.strokeStyle = '#6c7586'; c.lineWidth = Math.max(1, .018 * s);
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-.18 * s, (-.54 + k * .06) * s); c.lineTo(.24 * s, (-.54 + k * .06) * s); c.stroke(); }
    // Ống xả thể thao crôm vát chéo
    const exh = c.createLinearGradient(-.92 * s, -.42 * s, -.16 * s, -.24 * s);
    exh.addColorStop(0, '#eef2f8'); exh.addColorStop(.5, '#8a93a4'); exh.addColorStop(1, '#3e4452');
    c.strokeStyle = exh; c.lineWidth = Math.max(3, .095 * s); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.12 * s, -.30 * s); c.lineTo(-.86 * s, -.46 * s); c.stroke();
    disk(c, -.88 * s, -.46 * s, .035 * s, .045 * s, '#1a1c22');
    // Dàn áo sportbike & bình xăng đen bóng có điểm sáng kim loại + sọc đỏ đô
    const bodyG = c.createLinearGradient(0, -1.04 * s, 0, -.36 * s);
    bodyG.addColorStop(0, '#363b48'); bodyG.addColorStop(.4, '#1b1d26'); bodyG.addColorStop(1, '#0e1016');
    c.fillStyle = bodyG;
    c.beginPath();
    c.moveTo(-.96 * s, -.74 * s); c.lineTo(-.44 * s, -.66 * s); c.lineTo(-.08 * s, -.88 * s);
    c.lineTo(.48 * s, -1.02 * s); c.lineTo(.90 * s, -.78 * s); c.lineTo(.58 * s, -.40 * s);
    c.lineTo(.14 * s, -.42 * s); c.lineTo(-.24 * s, -.62 * s); c.lineTo(-.88 * s, -.64 * s);
    c.closePath(); c.fill();
    // Sọc đỏ đô thể thao + viền sáng thân xe
    c.fillStyle = '#c82b38';
    c.beginPath(); c.moveTo(-.06 * s, -.84 * s); c.lineTo(.46 * s, -.95 * s); c.lineTo(.68 * s, -.78 * s); c.lineTo(.16 * s, -.74 * s); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = Math.max(1.2, .018 * s);
    c.beginPath(); c.moveTo(-.04 * s, -.88 * s); c.lineTo(.45 * s, -.99 * s); c.stroke();
    // Bàn đạp gác chân kim loại (y = 0.24m) cho người lái & người ngồi sau
    panel(c, .06 * s, -.26 * s, .14 * s, .04 * s, .015 * s, '#cfd6e2');
    panel(c, -.48 * s, -.28 * s, .14 * s, .04 * s, .015 * s, '#cfd6e2');
    // Yên da 2 tầng (mặt yên trước y = 0.74m, yên sau y = 0.78m) + đèn hậu LED đỏ
    panel(c, -.76 * s, -.78 * s, .38 * s, .10 * s, .04 * s, '#252732');
    panel(c, -.38 * s, -.74 * s, .46 * s, .11 * s, .05 * s, '#2e313e');
    panel(c, -.98 * s, -.74 * s, .09 * s, .055 * s, .02 * s, '#ff3b4a');
    // Phuộc trước hành trình ngược vàng-crôm + chắn bùn trước
    c.strokeStyle = '#d4a63a'; c.lineWidth = Math.max(2.5, .055 * s);
    c.beginPath(); c.moveTo(.48 * s, -.98 * s); c.lineTo(.66 * s, -.60 * s); c.stroke();
    c.strokeStyle = '#cfd6e2'; c.lineWidth = Math.max(2, .04 * s);
    c.beginPath(); c.moveTo(.66 * s, -.60 * s); c.lineTo(.80 * s, -.33 * s); c.stroke();
    // Kính chắn gió tối màu + tay lái + gương chiếu hậu
    c.fillStyle = 'rgba(130,175,215,.48)';
    c.beginPath(); c.moveTo(.46 * s, -1.00 * s); c.lineTo(.72 * s, -1.16 * s); c.lineTo(.84 * s, -.84 * s); c.closePath(); c.fill();
    c.strokeStyle = '#242834'; c.lineWidth = Math.max(2, .035 * s);
    c.beginPath(); c.moveTo(.46 * s, -.98 * s); c.lineTo(.36 * s, -1.08 * s); c.lineTo(.54 * s, -1.18 * s); c.stroke();
    disk(c, .56 * s, -1.19 * s, .06 * s, .035 * s, '#363b48');
    // Đèn pha LED + luồng sáng hình nón
    disk(c, .88 * s, -.79 * s, .09 * s, .11 * s, '#fff9d6');
    if (moto.headlight !== 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      glow(c, .94 * s, -.79 * s, .55 * s, 'rgba(255,244,190,.46)');
      const beam = c.createLinearGradient(.90 * s, -.79 * s, 2.8 * s, -.45 * s);
      beam.addColorStop(0, 'rgba(255,246,200,.34)'); beam.addColorStop(1, 'rgba(255,246,200,0)');
      c.fillStyle = beam;
      c.beginPath(); c.moveTo(.90 * s, -.86 * s); c.lineTo(2.9 * s, -1.15 * s); c.lineTo(2.9 * s, -.10 * s); c.lineTo(.90 * s, -.72 * s); c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  });
  // Lớp tiền cảnh mô-tô (z = z - 0.08): ống xả crôm, bàn đạp gác chân & tay áo trước của Bo ôm ngang eo Cleo -> tạo xen kẽ 2 chân & 2 tay chuẩn xác!
  if (moto.riders) {
    l.drawAt(P(x, 0, z - .10), q => {
      const c = l.context, s = q.ppm;
      c.save(); c.translate(q.x, q.y); c.scale(d, 1);
      // Ống xả thể thao crôm vát chéo nằm ngoài cổ chân sau
      const exh = c.createLinearGradient(-.92 * s, -.42 * s, -.16 * s, -.24 * s);
      exh.addColorStop(0, '#eef2f8'); exh.addColorStop(.5, '#8a93a4'); exh.addColorStop(1, '#3e4452');
      c.strokeStyle = exh; c.lineWidth = Math.max(3, .085 * s); c.lineCap = 'round';
      c.beginPath(); c.moveTo(-.18 * s, -.30 * s); c.lineTo(-.86 * s, -.46 * s); c.stroke();
      disk(c, -.88 * s, -.46 * s, .032 * s, .042 * s, '#1a1c22');
      // Bàn đạp gác chân nổi ngoài đế giày
      panel(c, .08 * s, -.25 * s, .14 * s, .04 * s, .015 * s, '#dce2ee');
      panel(c, -.42 * s, -.27 * s, .14 * s, .04 * s, .015 * s, '#dce2ee');
      // Tay áo trước duy nhất của Bo (trắng kem bo cam + bàn tay) xuất phát đúng từ vai Bo (-.55, -1.14) ôm vòng qua trước eo Cleo (-.08, -.96)
      // (tay kia của Bo đã vươn phía sau lưng Cleo -> xen kẽ 2 tay hoàn toàn chính xác, không bị dư tay!)
      c.strokeStyle = '#efe9dc'; c.lineWidth = Math.max(4, .115 * s); c.lineCap = 'round';
      c.beginPath(); c.moveTo(-.55 * s, -1.16 * s); c.quadraticCurveTo(-.34 * s, -.97 * s, -.08 * s, -.96 * s); c.stroke();
      c.strokeStyle = '#e67e22'; c.lineWidth = Math.max(2, .032 * s);
      c.beginPath(); c.moveTo(-.14 * s, -1.00 * s); c.lineTo(-.14 * s, -.92 * s); c.stroke();
      disk(c, -.04 * s, -.96 * s, .058 * s, .050 * s, '#f2d3bc');
      c.restore();
    });
  }
}

// Bối cảnh mở rộng cho drama học đường: Quán cà phê (cafe), Nhà Tanner (house), Sân bóng rổ (court), Bãi đỗ xe ngầm (garage), Sân thượng hoàng hôn (rooftop)
SETS.cafe = {
  light: '#ffe4bc',
  shell(l, s) {
    room(l, [-5.5, 1, 5.5, 9.5], 3.3, { floor: '#8a6445', floorLit: '#9c7554', wall: '#f2e6d2', side: '#e8d8be', trim: '#5a3d28', tileCol: '#7d593c', tiles: .9 });
    ceilingLights(l, [-2.5, 0, 2.5], [3.5, 6.8], 3.3, '#fff0cc');
    const B = WALL.back(9.5), L = WALL.left(-5.5), R = WALL.right(5.5);
    // Lam gỗ ốp chân tường ấm cúng (wainscoting) + tường gạch ấm sau quầy pha chế
    for (let x = -5.2; x < 5.2; x += .65) onWall(l, { ...B, inset: .015 }, x, .15, x + .54, .98, '#7a5236');
    for (let z = 1.4; z < 9.2; z += .65) onWall(l, { ...R, inset: .015 }, z, .15, z + .54, .98, '#d4c1a4');
    // Tường gạch trang trí màu nâu ấm phía sau quầy (chừa gọn khung bảng menu)
    onWall(l, { ...B, inset: .012 }, -3.6, 1.0, 3.6, 3.25, '#8c4e3b', { bias: -.20 });
    for (let r = 0; r < 6; r++) for (let k = 0; k < 10; k++) {
      const bx = -3.5 + k * .70 + (r % 2 ? .32 : 0), by = 1.08 + r * .34;
      if (bx + .60 < 3.55 && !(bx + .62 > -2.45 && bx < 2.45 && by + .26 > 2.05 && by < 3.08)) {
        onWall(l, { ...B, inset: .016 }, bx, by, bx + .62, by + .26, r % 2 ? '#9c5a46' : '#7d4433', { bias: -.24 });
      }
    }
    // Cửa sổ lớn nhìn ra phố bên tường trái + rèm + bậu cửa
    for (const z of [2.0, 5.3]) {
      windowOn(l, L, z, .95, z + 2.5, 2.85, { sky: ['#9cc9ec', '#ffe8be'] });
      onWall(l, { ...L, inset: .03 }, z - .08, .88, z + 2.58, .96, '#5a3d28');
    }
    // Bảng menu phấn đen lớn sau quầy pha chế + kệ gỗ đựng túi cà phê & ly sứ
    onWall(l, { ...B, inset: .035, bias: .48 }, -2.4, 2.10, 2.4, 3.05, '#222024');
    onWall(l, { ...B, inset: .045, bias: .52 }, -2.32, 2.18, 2.32, 2.97, '#2d2a30');
    sign(l, 'JUNIPER CAFÉ  •  COFFEE & TEA', 0, 2.74, 9.38, .19, '#f4e2b0');
    sign(l, 'LATTE $4.5   •   MATCHA $5   •   CROISSANT $3', 0, 2.38, 9.38, .12, '#d9e4dd');
    // Kệ gỗ treo 2 bên bảng menu
    for (const sx of [-4.4, 3.1]) {
      onWall(l, { ...B, inset: .03 }, sx, 1.65, sx + 1.3, 1.72, '#5a3d28');
      for (let k = 0; k < 4; k++) onWall(l, { ...B, inset: .035 }, sx + .1 + k * .28, 1.72, sx + .30 + k * .28, 1.98 + .06 * (k % 2), ['#c96a54', '#f4efe6', '#3d6b5a', '#d9a441'][k]);
    }
    // Tranh treo tường nghệ thuật cà phê bên tường phải + đồng hồ gỗ
    for (const [z0, c1, c2] of [[2.4, '#5a3d28', '#f2dfc0'], [4.6, '#2f5d50', '#f4f1ea'], [6.8, '#7a4b3a', '#ffe6c4']]) {
      onWall(l, R, z0, 1.35, z0 + 1.45, 2.45, c1);
      onWall(l, { ...R, inset: .02 }, z0 + .10, 1.45, z0 + 1.35, 2.35, c2);
      onWall(l, { ...R, inset: .025 }, z0 + .35, 1.65, z0 + 1.10, 2.15, '#8a5a36', { alpha: .65 });
    }
    clock(l, R, 8.6, 2.35, .24);
    door(l, WALL.front(1), -4.6, -3.5);
  },
  props(l, s, t) {
    // Quầy pha chế gỗ nan dọc + mặt đá kem + tủ kính bánh ngọt + máy pha espresso chi tiết
    l.box([-3.1, 7.6, 3.1, 8.35], 0, 1.02, '#5e422c');
    for (let x = -2.9; x < 3.0; x += .35) l.box([x, 7.58, x + .16, 7.62], .08, .96, '#745238');
    l.box([-3.16, 7.54, 3.16, 8.40], 1.02, 1.10, '#e6dac4');
    // Tủ kính bánh ngọt bên trái quầy
    l.box([-2.5, 7.62, -1.1, 8.22], 1.10, 1.66, '#b8dce8', { alpha: .42 });
    l.box([-2.4, 7.72, -1.2, 8.12], 1.12, 1.28, '#d9984a'); // bánh croissant
    l.box([-2.3, 7.72, -1.3, 8.12], 1.38, 1.52, '#f29cb8'); // bánh ngọt dâu
    // Máy pha espresso thép không gỉ bên phải quầy
    l.box([1.1, 7.72, 2.35, 8.26], 1.10, 1.62, '#3a3d46');
    l.box([1.22, 7.68, 2.22, 7.74], 1.34, 1.54, '#cfd6e2');
    // 3 bàn gỗ cà phê + ghế xoay ngang rộng rãi (chừa khoảng chân thoải mái, không cắt vào bàn) + đèn thả Edison
    for (const [x, z] of [[-2.7, 4.8], [0.4, 4.8], [3.5, 4.8]]) {
      l.box([x - .48, z - .42, x + .48, z + .42], .72, .78, '#b88a5a');
      l.box([x - .50, z - .44, x + .50, z + .44], .71, .73, '#8c623d');
      l.box([x - .06, z - .06, x + .06, z + .06], .04, .72, '#2e323c');
      l.box([x - .26, z - .24, x + .26, z + .24], 0, .05, '#2e323c');
      // Ghế xoay ngang chuẩn: cách mép bàn 0.36m để đùi/đầu gối ngồi tự nhiên không cắt vào mặt bàn
      sideChair(l, x - .84, z, 1, '#6b422c', .45);
      sideChair(l, x + .84, z, -1, '#6b422c', .45);
      // Đèn thả Edison ấm áp phía trên bàn
      l.box([x - .015, z - .015, x + .015, z + .015], 2.48, 3.3, '#2b2826');
      l.drawAt(P(x, 2.44, z), q => {
        disk(l.context, q.x, q.y, q.ppm * .16, q.ppm * .08, '#c89a56');
        glow(l.context, q.x, q.y + q.ppm * .08, q.ppm * .75, 'rgba(255,222,150,.24)');
      });
      // Chi tiết ly cà phê đá (ống hút + lớp sữa + đá viên) & vở bài tập trên bàn giữa
      if (x === 0.4) {
        // Vở hình học mở & bút trên bàn của Bo
        l.box([x - .42, z - .18, x - .06, z + .14], .78, .80, '#f5eedc');
        for (const [cx, cz, col] of [[x - .18, z + .22, '#9b643b'], [x + .24, z - .14, '#7a4b2b']]) {
          l.drawAt(P(cx, .88, cz), q => {
            const c = l.context, sc = q.ppm;
            // Ống hút xanh
            c.strokeStyle = '#3ca688'; c.lineWidth = Math.max(1.5, sc * .018);
            c.beginPath(); c.moveTo(q.x + sc * .01, q.y - sc * .05); c.lineTo(q.x + sc * .035, q.y - sc * .15); c.stroke();
            // Ly nhựa trong + cà phê sữa + bọt kem trắng
            panel(c, q.x - sc * .052, q.y - sc * .08, sc * .104, sc * .16, sc * .018, 'rgba(225,240,248,.78)');
            panel(c, q.x - sc * .044, q.y - sc * .03, sc * .088, sc * .10, sc * .012, col);
            panel(c, q.x - sc * .048, q.y - sc * .07, sc * .096, sc * .035, sc * .012, '#fff8ec');
          });
        }
      }
    }
    // Chậu cây trang trí lớn 2 góc quán
    for (const px of [-4.7, 4.7]) {
      l.box([px - .26, 8.34, px + .26, 8.86], 0, .52, '#b5653f');
      plant(l, px, 8.6, .45); plant(l, px, 8.6, .82);
    }
  },
};
BOUNDS.cafe = [
  { id: 'bar', rect: [-2.85, 7.55, 2.85, 8.35] },
  ...[[-2.6, 4.8], [0.4, 4.8], [3.2, 4.8]].map(([x, z], i) => ({ id: `ctab${i}`, rect: [x - .55, z - .42, x + .55, z + .42] })),
];

SETS.house = {
  light: '#ffebd0',
  shell(l, s) {
    room(l, [-5.5, 1, 5.5, 9.5], 3.2, { floor: '#9c7852', floorLit: '#b58e64', wall: '#f3eadb', side: '#eadfcb', trim: '#6e4e34', tileCol: '#8d6844', tiles: .8 });
    // Hệ dầm gỗ trần nhà 3D đan chéo (coffered ceiling beams) tạo chiều sâu kiến trúc
    for (const tz of [3.2, 6.2, 8.6]) l.box([-5.5, tz - .11, 5.5, tz + .11], 3.02, 3.2, '#63432b');
    for (const tx of [-2.4, 2.4]) l.box([tx - .09, 1.0, tx + .09, 9.5], 3.05, 3.2, '#6d4b31');
    ceilingLights(l, [-3.6, 3.6], [4.4, 7.6], 3.2, '#fff4da');
    const B = WALL.back(9.5), L = WALL.left(-5.5), R = WALL.right(5.5);
    // Lam gỗ ốp chân tường có khung chỉ nổi 3D (recessed wainscoting panels)
    for (let x = -5.2; x < 5.2; x += .75) {
      onWall(l, { ...B, inset: .015 }, x, .15, x + .62, .96, '#d8c8af');
      onWall(l, { ...B, inset: .022 }, x + .07, .22, x + .55, .89, '#ede2cf');
    }
    for (let z = 1.4; z < 9.2; z += .75) {
      onWall(l, { ...R, inset: .015 }, z, .15, z + .62, .96, '#d2c2a8');
      onWall(l, { ...R, inset: .022 }, z + .07, .22, z + .55, .89, '#e7dbc6');
    }
    onWall(l, B, -5.5, 3.04, 5.5, 3.2, '#d4c3a8');
    // Cửa ra vào bên trái + ô cửa thông bếp (kitchen pass-through) có gạch ốp caro & kệ gia vị
    door(l, L, 2.0, 3.2, 2.25, '#6b4a32', { open: s.doorOpen ? 1 : 0 });
    onWall(l, { ...L, inset: .02 }, 4.6, 1.05, 8.2, 2.40, '#6b4a32');
    onWall(l, { ...L, inset: .025 }, 4.72, 1.15, 8.08, 2.30, '#f4ebd8');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) {
      if ((r + k) % 2) onWall(l, { ...L, inset: .028 }, 4.78 + k * .40, 1.18 + r * .34, 5.16 + k * .40, 1.50 + r * .34, '#e5d9c3');
    }
    onWall(l, { ...L, inset: .032 }, 4.62, 1.00, 8.18, 1.15, '#7a5438');
    for (let k = 0; k < 3; k++) onWall(l, { ...L, inset: .036 }, 5.1 + k * .95, 1.88, 5.55 + k * .95, 2.22, '#b87a4a');
    // Cửa sổ lớn tường sau có rèm voan trắng + rèm đỏ rượu buộc dây vàng + tia nắng hoàng hôn
    windowOn(l, B, -1.5, 1.12, 1.5, 2.62, { sky: ['#e99a6a', '#ffd39a'] });
    onWall(l, { ...B, inset: .024 }, -1.42, 1.12, -1.05, 2.62, 'rgba(255,248,238,.45)');
    onWall(l, { ...B, inset: .024 }, 1.05, 1.12, 1.42, 2.62, 'rgba(255,248,238,.45)');
    onWall(l, { ...B, inset: .03 }, -1.95, 2.66, 1.95, 2.72, '#4a3525');
    onWall(l, { ...B, inset: .028 }, -1.92, .85, -1.35, 2.66, '#8f3b4a', { lit: '#a84b5c' });
    onWall(l, { ...B, inset: .028 }, 1.35, .85, 1.92, 2.66, '#8f3b4a', { lit: '#a84b5c' });
    onWall(l, { ...B, inset: .032 }, -1.94, 1.48, -1.33, 1.56, '#e8c45e');
    onWall(l, { ...B, inset: .032 }, 1.33, 1.48, 1.94, 1.56, '#e8c45e');
    quad(l, P(-1.4, .003, 6.2), P(1.6, .003, 6.2), P(2.2, .003, 9.2), P(-1.0, .003, 9.2), 'rgba(255,214,150,.24)', { bias: -.22 });
    // Khung tranh ảnh gia đình tường sau (viền gỗ 3D + họa tiết phong cảnh)
    for (const [u, v, pw, ph, c1, c2] of [[2.2, 1.55, .95, .82, '#5a3e28', '#f2dfc0'], [3.35, 1.60, .82, .72, '#5a3e28', '#d7e6d0']]) {
      onWall(l, B, u, v, u + pw, v + ph, c1);
      onWall(l, { ...B, inset: .02 }, u + .07, v + .07, u + pw - .07, v + ph - .07, c2);
      onWall(l, { ...B, inset: .025 }, u + .15, v + .15, u + pw - .15, v + ph * .48, '#7fae7a', { alpha: .82 });
    }
    // Kệ tường trang trí + đồng hồ quả lắc tường phải
    onWall(l, R, 2.2, 1.75, 4.4, 1.83, '#6e4e34');
    for (let k = 0; k < 5; k++) onWall(l, { ...R, inset: .04 }, 2.35 + k * .4, 1.83, 2.62 + k * .4, 2.08 + .08 * (k % 2), ['#c96a54', '#4b7bbf', '#e8c45e', '#5f9a6e', '#9a6ab0'][k]);
    clock(l, R, 5.4, 2.25, .24);
    // Thảm dệt 3 viền họa tiết sang trọng dưới bộ bàn ăn (bias đủ mạnh để luôn nổi trên gạch caro)
    quad(l, P(-2.35, .004, 3.7), P(2.85, .004, 3.7), P(2.85, .004, 7.65), P(-2.35, .004, 7.65), '#3c506b', { bias: -3.5 });
    quad(l, P(-2.18, .006, 3.88), P(2.68, .006, 3.88), P(2.68, .006, 7.47), P(-2.18, .006, 7.47), '#d4b47c', { bias: -3.6 });
    quad(l, P(-2.05, .008, 4.02), P(2.55, .008, 4.02), P(2.55, .008, 7.33), P(-2.05, .008, 7.33), '#556e8e', { bias: -3.7 });
  },
  props(l, s, t) {
    // ── KHU BẾP 3D ĐẦY ĐỦ GÓC TRÁI SAU: Tủ lạnh inox 2 cánh, Bếp lò + Nồi súp bốc khói, Máy hút mùi, Tủ bếp trên/dưới! ──
    // Tủ lạnh thép không gỉ 2 cánh có tay nắm & nam châm màu
    l.box([-5.35, 8.45, -4.45, 9.40], 0, 2.15, '#b8c0cc');
    l.box([-5.36, 8.43, -4.44, 8.46], 1.32, 1.35, '#68707c'); // khe chia ngăn đông
    l.box([-4.58, 8.38, -4.53, 8.45], 1.48, 1.98, '#5a626e'); // tay nắm trên
    l.box([-4.58, 8.38, -4.53, 8.45], .72, 1.22, '#5a626e');  // tay nắm dưới
    l.box([-5.15, 8.42, -4.95, 8.45], 1.55, 1.78, '#fff7cc'); // giấy ghi chú trên tủ lạnh
    // Bếp nấu & lò nướng 3D có mặt kính tối + nút vặn + nồi súp đỏ bốc khói thật!
    l.box([-4.35, 8.55, -3.25, 9.40], 0, .96, '#cfd6e0');
    l.box([-4.22, 8.52, -3.38, 8.56], .22, .72, '#252932'); // cửa kính lò nướng
    l.box([-4.22, 8.50, -3.38, 8.54], .78, .82, '#5a626e'); // tay cầm lò nướng
    l.box([-4.35, 8.55, -3.25, 9.40], .96, 1.00, '#2b2f38'); // mặt bếp từ
    // Nồi súp đỏ 3D trên bếp kèm làn khói trắng bay lên động theo t!
    l.box([-4.05, 8.75, -3.55, 9.18], 1.00, 1.26, '#c8463a');
    l.box([-4.08, 8.73, -3.52, 9.20], 1.26, 1.31, '#dce2ee');
    l.drawAt(P(-3.80, 1.42, 8.95), q => {
      const c = l.context, sc = q.ppm;
      for (let i = 0; i < 3; i++) {
        const ph = cyc(t * .7 + i * .33, 1);
        c.save(); c.globalAlpha = Math.sin(ph * Math.PI) * .48;
        disk(c, q.x + Math.sin(t * 3 + i) * sc * .05, q.y - ph * sc * .32, sc * (.05 + .05 * ph), sc * (.04 + .03 * ph), '#ffffff');
        c.restore();
      }
    });
    // Máy hút mùi inox 3D phía trên bếp nấu
    l.box([-4.32, 8.62, -3.28, 9.40], 2.02, 2.26, '#8f98a6');
    l.box([-4.02, 8.90, -3.58, 9.40], 2.26, 3.15, '#7c8594');
    // Tủ bếp gỗ bên phải bếp nấu + mặt đá kem + giá bát đĩa + máy pha cà phê + tủ bếp treo tường!
    l.box([-3.20, 8.58, -2.05, 9.40], 0, .96, '#6e4e34');
    l.box([-3.12, 8.55, -2.13, 8.60], .14, .84, '#7d5a3d');
    l.box([-3.24, 8.54, -2.02, 9.42], .96, 1.04, '#e6dac4'); // mặt đá bếp
    l.box([-3.05, 8.75, -2.62, 9.20], 1.04, 1.38, '#363a44'); // máy pha cà phê
    for (let k = 0; k < 3; k++) l.box([-2.48 + k * .14, 8.80, -2.40 + k * .14, 9.18], 1.04, 1.24, '#f5f2ea'); // chồng đĩa sứ
    l.box([-3.20, 8.85, -2.05, 9.40], 1.96, 2.78, '#6e4e34'); // tủ bếp treo trên

    // Kệ sách gỗ 3D lớn góc phải + sách nhiều màu + cây rủ trên đỉnh
    l.box([3.3, 8.75, 5.1, 9.4], 0, 2.22, '#63432b');
    l.box([3.26, 8.70, 5.14, 9.42], 2.22, 2.28, '#7a5438');
    for (let r = 0; r < 4; r++) bookRow(l, 3.38, 5.02, .18 + r * .49, 8.80, .24, 90 + r * 5);

    // Tủ console gỗ 3D bên tường phải + đèn bàn ấm sáng dịu
    l.box([4.72, 4.4, 5.42, 6.4], 0, .88, '#6e4e34');
    l.box([4.68, 4.35, 5.44, 6.45], .88, .94, '#8c6644');
    l.box([4.92, 5.65, 5.18, 5.95], .94, 1.28, '#b87a4a'); // thân đèn bàn
    l.drawAt(P(5.05, 1.42, 5.80), q => {
      const c = l.context, sc = q.ppm;
      panel(c, q.x - sc * .14, q.y - sc * .12, sc * .28, sc * .22, sc * .03, '#f4dfa6');
      glow(c, q.x, q.y, sc * .75, 'rgba(255,224,150,.32)');
    });

    // ── BỘ BÀN ĂN GỖ ÓC CHÓ 3D (x = 0.4, z = 5.6) + 4 GHẾ + TIỆC TỐI ẤM CÚNG ──
    l.box([-1.05, 5.0, 1.85, 6.2], .73, .80, '#7a5438');
    l.box([-1.00, 5.05, 1.80, 6.15], .64, .73, '#5e3f28'); // yếm bàn 3D
    l.box([-1.05, 5.42, 1.85, 5.78], .80, .812, '#8f2d3e'); // khăn runner đỏ rượu
    for (const sx of [-.95, 1.75]) for (const sz of [5.1, 6.1]) l.box([sx - .05, sz - .05, sx + .05, sz + .05], 0, .73, '#523622');
    chair(l, -.4, 6.6, -1, '#8a5a3e'); chair(l, 1.0, 6.6, -1, '#8a5a3e');
    sideChair(l, 2.28, 5.6, -1, '#8a5a3e', .45);
    sideChair(l, -1.48, 5.6, 1, '#8a5a3e', .45);
    // Đĩa ăn + bát súp + nến ấm + giỏ bánh mì bơ tỏi + bình nước thủy tinh + lọ hoa
    for (const px of [-.4, 1.0]) {
      l.drawAt(P(px, .815, 5.85), q => {
        const c = l.context;
        disk(c, q.x, q.y, q.ppm * .17, q.ppm * .08, '#f7f5ee');
        disk(c, q.x, q.y - q.ppm * .02, q.ppm * .11, q.ppm * .055, '#e89b4a');
      });
      l.drawAt(P(px + .26, .88, 5.75), q => {
        const c = l.context;
        panel(c, q.x - q.ppm * .042, q.y - q.ppm * .07, q.ppm * .084, q.ppm * .13, q.ppm * .015, 'rgba(185,225,248,.72)');
        panel(c, q.x - q.ppm * .036, q.y - q.ppm * .03, q.ppm * .072, q.ppm * .08, q.ppm * .01, 'rgba(120,190,235,.65)');
      });
    }
    // Giỏ bánh mì bơ tỏi + tô salad xanh
    l.drawAt(P(-.72, .86, 5.56), q => {
      const c = l.context, sc = q.ppm;
      disk(c, q.x, q.y, sc * .15, sc * .07, '#a86b3a');
      for (const dx of [-.06, 0, .06]) disk(c, q.x + dx * sc, q.y - sc * .04, sc * .055, sc * .035, '#e8be6a');
    });
    l.drawAt(P(1.42, .86, 5.56), q => {
      const c = l.context, sc = q.ppm;
      disk(c, q.x, q.y, sc * .14, sc * .07, '#f2eee6');
      disk(c, q.x, q.y - sc * .03, sc * .11, sc * .05, '#5f9a58');
    });
    // Bình nước thủy tinh có tay cầm & đá viên
    l.drawAt(P(.34, .97, 5.38), q => {
      const c = l.context, s = q.ppm;
      c.strokeStyle = 'rgba(210,235,250,.85)'; c.lineWidth = Math.max(2, s * .026);
      c.beginPath(); c.arc(q.x + s * .085, q.y, s * .075, -Math.PI * .45, Math.PI * .45); c.stroke();
      panel(c, q.x - s * .08, q.y - s * .15, s * .16, s * .30, s * .035, 'rgba(170,218,246,.72)');
      panel(c, q.x - s * .068, q.y - s * .05, s * .136, s * .185, s * .02, 'rgba(115,186,232,.68)');
      panel(c, q.x - s * .045, q.y - s * .04, s * .04, s * .035, s * .006, 'rgba(255,255,255,.78)');
      panel(c, q.x + s * .01, q.y - s * .02, s * .038, s * .034, s * .006, 'rgba(255,255,255,.74)');
      panel(c, q.x - s * .085, q.y - s * .165, s * .17, s * .032, s * .015, '#d6dde6');
    });
    // Lọ hoa + 2 cây nến ấm giữa bàn
    l.drawAt(P(-.05, .96, 5.56), q => {
      const c = l.context, s = q.ppm;
      panel(c, q.x - s * .045, q.y - s * .06, s * .09, s * .14, s * .03, '#d98a5f');
      for (const [dx, dy, col] of [[-.04, -.10, '#f4a2b8'], [.04, -.11, '#ffd166'], [0, -.14, '#ffffff']]) disk(c, q.x + dx * s, q.y + dy * s, s * .04, s * .04, col);
    });
    // Đèn chùm đồng 3 bóng ấm áp treo trên bàn ăn
    l.box([.38, 5.58, .42, 5.62], 2.42, 3.2, '#3a322e');
    l.box([-.24, 5.56, 1.04, 5.64], 2.40, 2.46, '#3a322e');
    for (const lx of [-.18, .40, .98]) {
      l.box([lx - .02, 5.58, lx + .02, 5.62], 2.34, 2.42, '#c89a4a');
      l.drawAt(P(lx, 2.30, 5.6), q => {
        const c = l.context, s = q.ppm;
        disk(c, q.x, q.y, s * .15, s * .08, '#f0cc7a');
        glow(c, q.x, q.y + s * .06, s * .72, 'rgba(255,226,160,.26)');
      });
    }
    if (s.droppedLadle) l.box([-.9, 4.1, -.45, 4.18], .01, .04, '#9a6b42');
    // Chậu cây cảnh lớn góc phải 3D (chậu gốm viền nổi + thân gỗ + tán lá xanh nhiều lớp)
    l.box([4.25, 7.6, 4.85, 8.2], 0, .52, '#b5653f');
    l.box([4.20, 7.55, 4.90, 8.25], .48, .58, '#c8754b');
    l.box([4.50, 7.85, 4.60, 7.95], .58, 1.08, '#5e3f28');
    l.drawAt(P(4.55, 1.32, 7.9), q => {
      const c = l.context, s = q.ppm;
      for (const [dx, dy, rx, ry, col] of [
        [-.24, .10, .24, .18, '#3f7342'], [.24, .10, .24, .18, '#3f7342'],
        [-.16, -.12, .26, .20, '#4d8a50'], [.18, -.10, .25, .19, '#4d8a50'],
        [0, -.28, .26, .20, '#5ea15f'], [0, .02, .28, .20, '#569458'],
      ]) disk(c, q.x + dx * s, q.y + dy * s, rx * s, ry * s, col);
    });
    // Điện thoại bàn 3D đặt trên tủ/bàn khi cảnh yêu cầu (s.landline = [x, y, z, opts])
    if (s.landline) {
      const [lx, ly, lz, opts] = s.landline;
      drawLandline(l, lx, ly, lz, t, opts);
    }
    if (s.christmas) {
      drawXmasTree(l, -3.4, 7.3, 3.0);
    }
    if (s.giftBox) {
      const [bx, by, bz, open] = s.giftBox;
      shadow(l, bx, bz, .55, .42, .24);
      l.box([bx - .46, bz - .46, bx + .46, bz + .46], by, by + 1.05, '#b81d2c');
      l.box([bx - .08, bz - .48, bx + .08, bz + .48], by, by + 1.06, '#ffd166');
      l.box([bx - .48, bz - .08, bx + .48, bz + .08], by, by + 1.06, '#ffd166');
      if (!open) {
        l.box([bx - .50, bz - .50, bx + .50, bz + .50], by + 1.00, by + 1.18, '#d42638');
        l.box([bx - .09, bz - .51, bx + .09, bz + .51], by + 1.00, by + 1.19, '#ffd166');
      } else {
        // Nắp hộp quà bật văng sang một bên!
        l.box([bx + .62, bz - .38, bx + 1.52, bz + .42], by, by + .18, '#d42638');
        l.box([bx + .98, bz - .39, bx + 1.16, bz + .43], by, by + .19, '#ffd166');
      }
      l.drawAt(P(bx, by + .72, bz), q => glow(l.context, q.x, q.y, q.ppm * 1.1, 'rgba(255,220,100,.34)'));
    }
  },
};
BOUNDS.house = [{ id: 'diningTable', rect: [-1.0, 5.0, 1.8, 6.2] }];

SETS.court = {
  outdoor: true, light: '#fff2d8', sky: 'day',
  shell(l, s) {
    // Nền sân nhựa đường xung quanh + viền sân xanh navy + mặt sân cam đất sắc nét
    quad(l, P(-26, 0, 1), P(26, 0, 1), P(26, 0, 32), P(-26, 0, 32), '#7e8692', { lit: '#8e96a4' });
    quad(l, P(-9.4, .003, 2.0), P(9.4, .003, 2.0), P(9.4, .003, 17.0), P(-9.4, .003, 17.0), '#2b4d78', { bias: -.18 });
    quad(l, P(-8.4, .005, 2.8), P(8.4, .005, 2.8), P(8.4, .005, 16.2), P(-8.4, .005, 16.2), '#d89252', { lit: '#e4a264', bias: -.22 });
    // Vạch biên trắng sắc nét + vạch giữa sân
    const lineW = .09;
    quad(l, P(-8.4, .007, 2.8), P(8.4, .007, 2.8), P(8.4, .007, 2.8 + lineW), P(-8.4, .007, 2.8 + lineW), '#f7f5ee', { bias: -.26 });
    quad(l, P(-8.4, .007, 16.2 - lineW), P(8.4, .007, 16.2 - lineW), P(8.4, .007, 16.2), P(-8.4, .007, 16.2), '#f7f5ee', { bias: -.26 });
    quad(l, P(-8.4, .007, 2.8), P(-8.4 + lineW, .007, 2.8), P(-8.4 + lineW, .007, 16.2), P(-8.4, .007, 16.2), '#f7f5ee', { bias: -.26 });
    quad(l, P(8.4 - lineW, .007, 2.8), P(8.4, .007, 2.8), P(8.4, .007, 16.2), P(8.4 - lineW, .007, 16.2), '#f7f5ee', { bias: -.26 });
    // Khu vực hình chữ nhật dưới rổ (paint/key) + vạch ném phạt + vòng tròn ném phạt + vạch chia 2 bên
    quad(l, P(-2.3, .007, 10.6), P(2.3, .007, 10.6), P(2.3, .007, 16.1), P(-2.3, .007, 16.1), '#2b4d78', { bias: -.27 });
    quad(l, P(-2.3, .009, 10.6), P(2.3, .009, 10.6), P(2.3, .009, 10.6 + lineW), P(-2.3, .009, 10.6 + lineW), '#f7f5ee', { bias: -.29 });
    quad(l, P(-2.3, .009, 10.6), P(-2.3 + lineW, .009, 10.6), P(-2.3 + lineW, .009, 16.1), P(-2.3, .009, 16.1), '#f7f5ee', { bias: -.29 });
    quad(l, P(2.3 - lineW, .009, 10.6), P(2.3, .009, 10.6), P(2.3, .009, 16.1), P(2.3 - lineW, .009, 16.1), '#f7f5ee', { bias: -.29 });
    for (const hz of [11.8, 12.9, 14.0, 15.1]) {
      quad(l, P(-2.55, .009, hz), P(-2.3, .009, hz), P(-2.3, .009, hz + .08), P(-2.55, .009, hz + .08), '#f7f5ee', { bias: -.30 });
      quad(l, P(2.3, .009, hz), P(2.55, .009, hz), P(2.55, .009, hz + .08), P(2.3, .009, hz + .08), '#f7f5ee', { bias: -.30 });
    }
    // Vòng cung 3 điểm (3-point arc) & vòng tròn ném phạt bằng các đoạn thẳng 3D mảnh
    for (let i = 0; i < 20; i++) {
      const a0 = Math.PI * (i / 20), a1 = Math.PI * ((i + 1) / 20);
      const r3 = 6.2, rF = 1.8;
      const p0 = P(Math.cos(a0) * r3, .009, 15.6 - Math.sin(a0) * r3), p1 = P(Math.cos(a1) * r3, .009, 15.6 - Math.sin(a1) * r3);
      const p2 = P(Math.cos(a1) * (r3 - .10), .009, 15.6 - Math.sin(a1) * (r3 - .10)), p3 = P(Math.cos(a0) * (r3 - .10), .009, 15.6 - Math.sin(a0) * (r3 - .10));
      quad(l, p0, p1, p2, p3, '#f7f5ee', { bias: -.29 });
      const f0 = P(Math.cos(a0) * rF, .009, 10.6 - Math.sin(a0) * rF), f1 = P(Math.cos(a1) * rF, .009, 10.6 - Math.sin(a1) * rF);
      const f2 = P(Math.cos(a1) * (rF - .09), .009, 10.6 - Math.sin(a1) * (rF - .09)), f3 = P(Math.cos(a0) * (rF - .09), .009, 10.6 - Math.sin(a0) * (rF - .09));
      quad(l, f0, f1, f2, f3, '#f7f5ee', { bias: -.29 });
    }
    // Khán đài 4 bậc bên trái & ghế dự bị cầu thủ bên phải
    for (let r = 0; r < 4; r++) {
      l.box([-14.2 - r * .55, 5.2, -9.8 - r * .55, 15.2], r * .42, r * .42 + .12, '#cfd6e0');
      l.box([-14.2 - r * .55, 5.2, -9.8 - r * .55, 15.2], 0, r * .42, '#5a6370');
    }
    l.box([9.6, 7.2, 10.3, 13.0], .42, .48, '#3a628f'); // ghế băng cầu thủ bên phải
    l.box([9.7, 7.4, 10.2, 7.5], 0, .42, '#2e3440'); l.box([9.7, 12.7, 10.2, 12.8], 0, .42, '#2e3440');
    // Hàng rào lưới thép + cột đèn pha sân bóng
    quad(l, P(-16, .1, 18.02), P(16, .1, 18.02), P(16, 2.5, 18.02), P(-16, 2.5, 18.02), 'rgba(90,104,120,.26)', { bias: -.2 });
    l.box([-16, 17.98, 16, 18.08], 2.45, 2.55, '#687382');
    for (let k = -16; k <= 16; k += 2.6) l.box([k - .04, 17.98, k + .04, 18.08], 0, 2.55, '#687382');
    for (const fx of [-11.5, 11.5]) {
      l.box([fx - .10, 17.9, fx + .10, 18.1], 0, 7.8, '#363c48');
      l.box([fx - .85, 17.7, fx + .85, 18.1], 7.4, 8.0, '#232832');
      l.drawAt(P(fx, 7.7, 17.68), q => glow(l.context, q.x, q.y, q.ppm * 1.1, 'rgba(255,248,220,.38)'));
    }
    // Tòa nhà thể chất Oakridge gạch đỏ chi tiết + cửa sổ + bảng điểm điện tử + hàng cây xanh
    l.box([-18, 23.5, 18, 28], 0, 8.2, '#a84c3c');
    l.box([-18.2, 23.3, 18.2, 28.2], 7.9, 8.35, '#d8d2c6');
    for (let k = -14; k <= 14; k += 4) {
      if (Math.abs(k) < 4) continue;
      quad(l, P(k - 1.1, 3.6, 23.48), P(k + 1.1, 3.6, 23.48), P(k + 1.1, 5.4, 23.48), P(k - 1.1, 5.4, 23.48), '#bcd6ea', { bias: -.3 });
    }
    // Bảng điểm điện tử lớn trên tường nhà thể chất
    quad(l, P(-3.6, 4.3, 23.46), P(3.6, 4.3, 23.46), P(3.6, 7.2, 23.46), P(-3.6, 7.2, 23.46), '#181c26');
    sign(l, 'OAKRIDGE COURT', 0, 6.45, 23.10, .46, '#f4e2b0');
    sign(l, 'HOME 04  :  04 GUEST', 0, 5.2, 23.10, .42, '#ff6b5a');
    for (const tx of [-14, -9, 9, 14]) treeAt(l, tx, 20.5, 4.2);
  },
  props(l, s, t) {
    // Trụ rổ bóng rổ chuyên nghiệp ở (0, 16.2): cột đệm xanh navy, cần vươn, bảng kính trong viền kim loại, vành cam & lưới trắng
    l.box([-.18, 16.32, .18, 16.68], 0, 2.25, '#2b4d78'); // đệm bọc cột
    l.box([-.11, 16.38, .11, 16.62], 2.25, 3.55, '#2e3440');
    l.box([-.10, 16.05, .10, 16.55], 3.32, 3.48, '#2e3440'); // cần vươn đỡ bảng
    l.box([-1.05, 16.05, 1.05, 16.14], 2.85, 4.18, '#cfd8e3'); // khung viền bảng
    quad(l, P(-.96, 2.94, 16.04), P(.96, 2.94, 16.04), P(.96, 4.09, 16.04), P(-.96, 4.09, 16.04), 'rgba(230,244,255,.78)', { bias: -.35 });
    quad(l, P(-.34, 3.06, 16.03), P(.34, 3.06, 16.03), P(.34, 3.58, 16.03), P(-.34, 3.58, 16.03), '#d63e38', { bias: -.37 });
    quad(l, P(-.27, 3.13, 16.02), P(.27, 3.13, 16.02), P(.27, 3.51, 16.02), P(-.27, 3.51, 16.02), 'rgba(230,244,255,.88)', { bias: -.39 });
    // Vành rổ cam + lưới đan chéo trắng
    l.drawAt(P(0, 3.05, 15.72), q => {
      const c = l.context, r = q.ppm * .25;
      c.save();
      // Lưới trắng đan chéo
      c.strokeStyle = 'rgba(248,250,255,.88)'; c.lineWidth = Math.max(1.2, q.ppm * .018);
      for (let i = -3; i <= 3; i++) {
        const tx = q.x + (i / 3.2) * r, bx = q.x + (i / 4.8) * r;
        c.beginPath(); c.moveTo(tx, q.y + q.ppm * .02); c.lineTo(bx, q.y + q.ppm * .42); c.stroke();
      }
      for (let j = 1; j <= 3; j++) {
        const ny = q.y + j * q.ppm * .11, nw = r * (1 - j * .11);
        c.beginPath(); c.moveTo(q.x - nw, ny); c.lineTo(q.x + nw, ny); c.stroke();
      }
      // Vành cam
      c.strokeStyle = '#e85d2a'; c.lineWidth = Math.max(2.5, q.ppm * .055);
      c.beginPath(); c.ellipse(q.x, q.y, r, q.ppm * .085, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    });
    if (s.ball) {
      const [bx, by, bz] = s.ball;
      l.drawAt(P(bx, by, bz), q => {
        const c = l.context, r = q.ppm * .15;
        disk(c, q.x, q.y, r, r, '#e2742b');
        c.strokeStyle = '#3a2010'; c.lineWidth = Math.max(1, r * .10);
        c.beginPath(); c.moveTo(q.x - r, q.y); c.lineTo(q.x + r, q.y); c.moveTo(q.x, q.y - r); c.lineTo(q.x, q.y + r); c.stroke();
      });
    }
  },
};
BOUNDS.court = [{ id: 'hoopPost', rect: [-.3, 16.1, .3, 16.7] }];

SETS.garage = {
  light: '#ffd89a',
  shell(l, s) {
    room(l, [-8, 1, 8, 16], 3.3, { floor: '#4f5560', floorLit: '#606774', wall: '#5c636e', side: '#525862', ceil: '#3a3f48', trim: '#c9a23a' });
    ceilingLights(l, [-4, 0, 4], [4, 9, 13], 3.3, '#ffe49e');
    const B = WALL.back(16);
    onWall(l, B, -1.8, 2.2, 1.8, 2.8, '#e8c45e'); wallText(l, B, 'LEVEL B2  •  EXIT ↑', 0, 2.5, .20, '#1e2026');
    for (let k = -6; k <= 6; k += 3) quad(l, P(k, .005, 2), P(k + .12, .005, 2), P(k + .12, .005, 14), P(k, .005, 14), '#d4b44a', { bias: -.2 });
  },
  props(l, s, t) {
    // 2 cột bê tông có hộp báo cháy đỏ bên phải
    for (const [cx, cz] of [[-4.2, 7.2], [4.2, 7.2]]) {
      l.box([cx - .35, cz - .35, cx + .35, cz + .35], 0, 3.3, '#727a86');
      l.box([cx - .37, cz - .37, cx + .37, cz + .37], .9, 1.15, '#e8c45e');
    }
    // Hộp nút báo cháy màu đỏ trên cột phải
    l.box([3.8, 7.05, 3.86, 7.35], 1.35, 1.65, '#d63e38');
    if (s.sprinkler) {
      // Vòi phun nước chữa cháy từ trần xối xả
      for (let i = 0; i < 45; i++) {
        const rx = -4.5 + (i % 9) * 1.1 + Math.sin(t * 9 + i) * .2;
        const rz = 4.2 + Math.floor(i / 9) * 1.4;
        const ry = 3.2 - ((t * 5.5 + i * .37) % 3.1);
        l.drawAt(P(rx, ry, rz), q => { const c = l.context; c.strokeStyle = 'rgba(200,232,255,.72)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, q.y + 18); c.stroke(); });
      }
    }
  },
};
BOUNDS.garage = [{ id: 'colL', rect: [-4.55, 6.85, -3.85, 7.55] }, { id: 'colR', rect: [3.85, 6.85, 4.55, 7.55] }];

SETS.rooftop = {
  outdoor: true, light: '#ffc78f', sky: 'sunset',
  shell(l, s) {
    // Sân thượng bãi đỗ xe tầng trên cùng (LEVEL P5 ROOFTOP PARKING) — có đường dốc xe chạy lên hợp lý 100%!
    quad(l, P(-15, 0, 1), P(15, 0, 1), P(15, 0, 16), P(-15, 0, 16), '#5d636e', { lit: '#727884' });
    // Vạch kẻ ô đỗ xe màu vàng & gờ chặn bánh bê tông
    for (let k = -4; k <= 12; k += 3.2) {
      quad(l, P(k, .005, 10.6), P(k + .12, .005, 10.6), P(k + .12, .005, 15.2), P(k, .005, 15.2), '#e8c45e', { bias: -.22 });
      l.box([k + .5, 14.5, k + 2.7, 14.8], 0, .16, '#8b929e');
    }
    // Mũi tên hướng dẫn trên mặt đường bãi đỗ xe
    quad(l, P(-5.2, .006, 7.2), P(-2.2, .006, 7.2), P(-2.2, .006, 7.55), P(-5.2, .006, 7.55), '#f2efe8', { bias: -.24 });
    // Lan can bê tông + thanh chắn an toàn viền bãi xe tầng thượng
    l.box([-15, 15.6, 15, 16.0], 0, 1.10, '#4c525c');
    l.box([-15, 15.55, 15, 16.05], 1.10, 1.22, '#7c8390');
    l.box([-15, 1, -14.6, 16], 0, 1.15, '#4c525c');
    l.box([14.6, 1, 15, 16], 0, 1.15, '#4c525c');
    // Cột đèn bãi xe tầng thượng tỏa sáng ấm dưới trời hoàng hôn
    for (const lx of [-4.5, 4.5, 11.5]) {
      l.box([lx - .07, 15.2, lx + .07, 15.4], 0, 5.4, '#2e3440');
      l.box([lx - .45, 14.8, lx + .45, 15.4], 5.25, 5.45, '#2e3440');
      l.drawAt(P(lx, 5.20, 14.9), q => glow(l.context, q.x, q.y, q.ppm * 1.1, 'rgba(255,220,150,.38)'));
    }
    // Đường chân trời thành phố hoàng hôn chi tiết với ô cửa sổ sáng đèn & ăng-ten
    for (let i = 0; i < 14; i++) {
      const bx = -28 + i * 4.2, bh = 6 + (i * 37 % 11), w = 3.5;
      l.box([bx, 23.5, bx + w, 27], 0, bh, i % 2 ? '#363452' : '#463d60');
      if (i % 3 === 0) l.box([bx + w * .46, 24.8, bx + w * .54, 25.2], bh, bh + 2.4, '#5a5075');
      for (let r = 0; r < Math.min(7, Math.floor((bh - 1.5) / 1.3)); r++) {
        for (let c0 = 0; c0 < 3; c0++) {
          if (noise(i * 19 + r * 7 + c0 * 3) < .35) continue;
          quad(l, P(bx + .4 + c0 * 1.0, 1.8 + r * 1.3, 23.46), P(bx + 1.0 + c0 * 1.0, 1.8 + r * 1.3, 23.46), P(bx + 1.0 + c0 * 1.0, 2.5 + r * 1.3, 23.46), P(bx + .4 + c0 * 1.0, 2.5 + r * 1.3, 23.46), '#ffd78a', { alpha: .85, bias: -.25 });
        }
      }
    }
    // LỐI DỐC XOẮN XE LÊN BÃI ĐỖ TẦNG THƯỢNG bên trái (hợp lý 100% cho cảnh Cleo phóng mô-tô lên!)
    l.box([-13.5, 9.6, -6.4, 14.6], 0, 1.25, '#484e58'); // tường chắn bê tông dốc xe
    l.box([-13.5, 9.55, -6.4, 9.75], .65, .95, '#e8c45e'); // dải phản quang vàng
    // Cổng giới hạn chiều cao xe (ROOF DECK P5 • RAMP UP)
    l.box([-13.2, 5.4, -12.9, 5.7], 0, 3.4, '#363c46');
    l.box([-7.0, 5.4, -6.7, 5.7], 0, 3.4, '#363c46');
    l.box([-13.2, 5.4, -6.7, 5.7], 3.15, 3.55, '#e8c45e');
    sign(l, 'ROOF DECK P5  •  VEHICLE RAMP', -9.95, 3.35, 5.32, .20, '#181a22');
  },
  props(l, s, t) {
    if (s.moto) drawMoto(l, s.moto, t);
    if (s.bike) drawBicycle(l, s.bike, t);
  },
};
BOUNDS.rooftop = [{ id: 'stairwell', rect: [-10, 10.5, -6.5, 14.2] }];

// Hành lang tầng 2 nhà riêng 3D (thảm đỏ trải dọc, lam gỗ chân tường, cửa phòng ngủ, khung ảnh, gương cuối hành lang)
SETS.homeHallway = {
  light: '#e8d8c0',
  shell(l, s) {
    const dk = s.night;
    room(l, [-2.5, 1.0, 2.5, 13.5], 3.0, {
      floor: dk ? '#523c2a' : '#8c6948', floorLit: dk ? '#634934' : '#a67f58',
      wall: dk ? '#6e655a' : '#ede4d5', side: dk ? '#5e564c' : '#e4dac8',
      ceil: dk ? '#48433d' : '#f2eee6', trim: '#4f3724', tileCol: dk ? '#463222' : '#7d5c3e', tiles: .8,
    });
    // Hệ dầm gỗ trần nhà 3D dọc hành lang
    for (const tz of [3.5, 6.5, 9.5, 12.2]) l.box([-2.5, tz - .09, 2.5, tz + .09], 2.86, 3.0, '#4a3220');
    // Thảm đỏ rượu viền vàng chạy dọc hành lang (bias <= -3.5 luôn nổi trên sàn)
    quad(l, P(-.95, .004, 1.3), P(.95, .004, 1.3), P(.95, .004, 12.8), P(-.95, .004, 12.8), '#6e2432', { bias: -3.5 });
    quad(l, P(-.80, .006, 1.45), P(.80, .006, 1.45), P(.80, .006, 12.65), P(-.80, .006, 12.65), '#c9a45c', { bias: -3.6 });
    quad(l, P(-.70, .008, 1.55), P(.70, .008, 1.55), P(.70, .008, 12.55), P(-.70, .008, 12.55), '#822c3c', { bias: -3.7 });
    const B = WALL.back(13.5), L = WALL.left(-2.5), R = WALL.right(2.5);
    // Lam gỗ ốp chân tường có khung nổi 2 bên (tránh đè lên các ô cửa phòng ngủ)
    for (let z = 1.4; z < 13.0; z += .85) {
      if (!(z + .70 > 3.5 && z < 4.8) && !(z + .70 > 8.1 && z < 9.4)) onWall(l, { ...L, inset: .015 }, z, .14, z + .70, .92, dk ? '#52493f' : '#d2c3aa');
      if (!(z + .70 > 5.7 && z < 7.0)) onWall(l, { ...R, inset: .015 }, z, .14, z + .70, .92, dk ? '#52493f' : '#d2c3aa');
    }
    // Cửa phòng ngủ 2 bên hành lang
    door(l, L, 3.6, 4.7, 2.18, '#5c3e28');
    door(l, L, 8.2, 9.3, 2.18, '#5c3e28');
    door(l, R, 5.8, 6.9, 2.18, '#5c3e28');
    // Khung ảnh gia đình + đèn tường ấm dọc hành lang
    for (const [w, u] of [[L, 6.0], [R, 3.4], [R, 8.6]]) {
      onWall(l, w, u, 1.45, u + .75, 2.08, '#4a3220');
      onWall(l, { ...w, inset: .022 }, u + .06, 1.51, u + .69, 2.02, dk ? '#8a8072' : '#efe3cd');
    }
    // Gương cổ lớn viền vàng cuối hành lang (phản chiếu ánh sáng lạnh mờ ảo)
    onWall(l, B, -.95, 1.05, .95, 2.55, '#b89248');
    onWall(l, { ...B, inset: .024 }, -.84, 1.16, .84, 2.44, dk ? '#4e6078' : '#b8d0e4', { lit: dk ? '#708aa8' : '#dff0fb' });
    onWall(l, { ...B, inset: .03 }, -.62, 1.65, -.38, 2.35, 'rgba(255,255,255,.22)');
  },
  props(l, s, t) {
    // Bàn console nhỏ dưới gương cuối hành lang + bình hoa
    l.box([-.95, 12.85, .95, 13.45], 0, .86, '#5c3e28');
    l.box([-1.00, 12.80, 1.00, 13.48], .86, .92, '#735036');
    // Đèn treo tường 2 bên hắt ánh sáng ấm (hoặc chập chờn khi ban đêm)
    for (const [lx, lz] of [[-2.38, 6.4], [2.38, 4.6], [2.38, 9.8]]) {
      l.drawAt(P(lx, 2.12, lz), q => {
        const c = l.context, sc = q.ppm;
        const fl = s.night ? (.72 + .28 * Math.sin(t * 9 + lz)) : 1;
        disk(c, q.x, q.y, sc * .07, sc * .10, '#ffe3a3');
        glow(c, q.x, q.y, sc * .68 * fl, s.night ? 'rgba(255,205,130,.24)' : 'rgba(255,230,170,.32)');
      });
    }
  },
};
BOUNDS.homeHallway = [{ id: 'endConsole', rect: [-1.0, 12.75, 1.0, 13.5] }];

// Tầng hầm nhà riêng 3D (tường bê tông, tủ cầu dao điện chập chờn, máy giặt/sấy, kệ thùng các-tông, cầu thang & cửa chốt)
SETS.basement = {
  light: '#b8c4d4',
  shell(l, s) {
    const dk = s.night;
    room(l, [-5.4, 1.0, 5.4, 10.2], 2.9, {
      floor: dk ? '#333842' : '#656c78', floorLit: dk ? '#404652' : '#78808e',
      wall: dk ? '#3c424e' : '#7c8492', side: dk ? '#343944' : '#6e7684',
      ceil: dk ? '#242830' : '#4a505c', trim: '#2b303a',
    });
    // Dầm gỗ trần thô + đường ống kim loại chạy ngang trần tầng hầm
    for (const tz of [3.2, 6.0, 8.6]) l.box([-5.4, tz - .09, 5.4, tz + .09], 2.74, 2.9, '#3d3026');
    l.box([-5.4, 4.4, 5.4, 4.56], 2.60, 2.74, '#7d8898');
    l.box([-5.4, 7.2, 5.4, 7.34], 2.62, 2.74, '#9a6848');
    const B = WALL.back(10.2), L = WALL.left(-5.4), R = WALL.right(5.4);
    // Tủ cầu dao điện (Breaker Box) trên tường sau
    onWall(l, B, -.75, 1.25, .25, 2.15, '#464e5a');
    onWall(l, { ...B, inset: .025 }, -.66, 1.34, .16, 2.06, '#5c6674');
    onWall(l, { ...B, inset: .035 }, -.34, 1.56, -.16, 1.84, '#d63e38'); // cần gạt đỏ
    // Ô cửa sổ tầng hầm nhỏ trên cao tường phải (ánh trăng đêm)
    windowOn(l, R, 4.6, 2.05, 6.8, 2.58, { night: dk, frame: '#4a505c' });
    // Cửa tầng hầm bằng gỗ có chốt khóa kim loại ở tường trái
    door(l, L, 2.4, 3.6, 2.15, '#594230');
    onWall(l, { ...L, inset: .04 }, 3.25, 1.12, 3.55, 1.22, '#cfd8e3'); // thanh chốt khóa cửa
  },
  props(l, s, t) {
    // Máy giặt + máy sấy 3D góc trái sau
    for (let i = 0; i < 2; i++) {
      const mx = -4.6 + i * 1.05;
      l.box([mx, 8.95, mx + .88, 9.95], 0, 1.02, '#cfd6e0');
      l.box([mx, 8.92, mx + .88, 9.00], .86, 1.02, '#9ba4b2');
      l.drawAt(P(mx + .44, .46, 8.90), q => {
        const c = l.context, r = q.ppm * .26;
        disk(c, q.x, q.y, r, r, '#4c5462');
        disk(c, q.x, q.y, r * .76, r * .76, '#1f2633');
      });
    }
    // Kệ sắt 3 tầng đựng thùng các-tông bên tường phải
    l.box([3.7, 7.6, 5.2, 9.9], 0, .08, '#464e5a');
    for (const sy of [.65, 1.35, 2.05]) l.box([3.7, 7.6, 5.2, 9.9], sy, sy + .06, '#5a6372');
    for (const sx of [3.74, 5.14]) for (const sz of [7.64, 9.84]) l.box([sx - .03, sz - .03, sx + .03, sz + .03], 0, 2.25, '#464e5a');
    l.box([3.85, 7.8, 4.95, 8.65], .71, 1.25, '#b58454');
    l.box([3.90, 8.85, 5.05, 9.75], .71, 1.22, '#a67648');
    l.box([3.85, 8.1, 4.85, 9.1], 1.41, 1.92, '#c29262');
    // Bóng đèn dây tóc treo giữa trần + tia lửa cầu dao khi mất điện
    l.box([-.02, 5.4, .02, 5.44], 2.38, 2.9, '#23262e');
    l.drawAt(P(0, 2.32, 5.42), q => {
      const c = l.context, sc = q.ppm;
      const on = !s.night || (Math.sin(t * 17) > .88);
      disk(c, q.x, q.y, sc * .07, sc * .09, on ? '#fff2be' : '#585e6a');
      if (on) glow(c, q.x, q.y, sc * 1.1, 'rgba(255,232,165,.34)');
    });
    if (s.night && Math.sin(t * 13) > .78) {
      l.drawAt(P(-.25, 1.68, 10.05), q => {
        glow(l.context, q.x, q.y, q.ppm * .55, 'rgba(130,210,255,.62)');
      });
    }
  },
};
BOUNDS.basement = [
  { id: 'washers', rect: [-4.7, 8.85, -2.55, 10.0] },
  { id: 'rack', rect: [3.65, 7.55, 5.25, 10.0] },
];

// Sân sau & Ban công nhà riêng 3D (mặt sau nhà 2 tầng có ban công + cửa kính trượt, sân gỗ, bãi cỏ, hàng rào gỗ, cây xanh)
SETS.backyard = {
  outdoor: true, light: '#fff2d8', sky: 'day',
  shell(l, s) {
    // Bãi cỏ xanh rộng + đường đá bước chân + sàn gỗ hiên sau (wooden patio deck)
    quad(l, P(-22, 0, 1), P(22, 0, 1), P(22, 0, 26), P(-22, 0, 26), '#5c944c', { lit: '#72ad5e' });
    // Sàn gỗ hiên sau nhà (z = 9.0..12.2)
    l.box([-6.2, 9.0, 6.2, 12.2], 0, .18, '#8a5d3b');
    l.box([-6.25, 8.95, 6.25, 9.15], 0, .18, '#6e472b');
    // Đá bước chân từ hiên ra sân cỏ
    for (let i = 0; i < 5; i++) {
      quad(l, P(-.55, .006, 7.8 - i * 1.25), P(.55, .006, 7.8 - i * 1.25), P(.55, .006, 8.45 - i * 1.25), P(-.55, .006, 8.45 - i * 1.25), '#cfd4dc', { bias: -.25 });
    }
    // Mặt sau ngôi nhà 2 tầng màu kem + mái ngói xám + cửa kính trượt tầng 1 + BAN CÔNG tầng 2!
    l.box([-7.5, 12.2, 7.5, 16.5], 0, 6.4, '#efe4d0');
    l.box([-7.9, 11.8, 7.9, 16.9], 6.4, 7.1, '#4c525e'); // mái ngói
    // Cửa kính trượt tầng 1 ra hiên sau (2 cánh kính sáng rõ trên khung gỗ)
    quad(l, P(-2.2, .18, 12.18), P(2.2, .18, 12.18), P(2.2, 2.55, 12.18), P(-2.2, 2.55, 12.18), '#4a3525', { bias: -.20 });
    quad(l, P(-2.05, .28, 12.14), P(-.08, .28, 12.14), P(-.08, 2.45, 12.14), P(-2.05, 2.45, 12.14), '#a8cce6', { lit: '#d6ecfa', bias: -.60 });
    quad(l, P(.08, .28, 12.14), P(2.05, .28, 12.14), P(2.05, 2.45, 12.14), P(.08, 2.45, 12.14), '#a8cce6', { lit: '#d6ecfa', bias: -.60 });
    // Ban công tầng 2 nhô ra (y = 3.25) kèm lan can gỗ & cửa kính tầng 2
    l.box([-3.6, 10.6, 3.6, 12.2], 3.15, 3.35, '#7a5234');
    l.box([-3.6, 10.6, 3.6, 10.72], 4.25, 4.38, '#5c3c24'); // tay vịn ban công
    for (let bx = -3.5; bx <= 3.55; bx += .58) l.box([bx - .04, 10.62, bx + .04, 10.70], 3.35, 4.25, '#6b472c');
    quad(l, P(-1.4, 3.35, 12.18), P(1.4, 3.35, 12.18), P(1.4, 5.55, 12.18), P(-1.4, 5.55, 12.18), '#a8cce6', { lit: '#d6ecfa', bias: -.26 });
    // Cửa sổ phụ hai bên nhà
    for (const wx of [-5.2, 5.2]) {
      quad(l, P(wx - .9, 1.2, 12.18), P(wx + .9, 1.2, 12.18), P(wx + .9, 2.4, 12.18), P(wx - .9, 2.4, 12.18), '#b5d4ea', { bias: -.24 });
      quad(l, P(wx - .9, 3.8, 12.18), P(wx + .9, 3.8, 12.18), P(wx + .9, 5.0, 12.18), P(wx - .9, 5.0, 12.18), '#b5d4ea', { bias: -.24 });
    }
    // Hàng rào gỗ 2 bên sân sau
    l.box([-10.2, 1.5, -9.9, 14.0], 0, 1.95, '#8c6342');
    l.box([9.9, 1.5, 10.2, 14.0], 0, 1.95, '#8c6342');
    for (let z = 2.0; z <= 13.5; z += 1.4) {
      l.box([-10.25, z - .06, -9.85, z + .06], 0, 2.08, '#6e4b2e');
      l.box([9.85, z - .06, 10.25, z + .06], 0, 2.08, '#6e4b2e');
    }
    // Cây lớn & bụi hoa dọc hàng rào
    for (const [tx, tz] of [[-8.6, 11.2], [8.5, 10.8], [8.2, 5.4]]) treeAt(l, tx, tz, 3.8);
  },
  props(l, s, t) {
    // Bộ bàn trà sân vườn trên hiên gỗ bên phải
    l.box([3.2, 9.6, 4.6, 10.8], .72, .78, '#6e472b');
    for (const sx of [3.3, 4.5]) for (const sz of [9.7, 10.7]) l.box([sx - .04, sz - .04, sx + .04, sz + .04], .18, .72, '#4a2f1c');
    chair(l, 3.9, 11.2, -1, '#7d5336', .45);
    // Chậu bụi hoa hai bên bậc hiên
    for (const px of [-5.6, 5.6]) {
      l.box([px - .35, 8.65, px + .35, 9.35], 0, .48, '#b5653f');
      l.drawAt(P(px, .72, 9.0), q => {
        const c = l.context, sc = q.ppm;
        disk(c, q.x, q.y, sc * .32, sc * .22, '#4d8a50');
        for (const [dx, dy, col] of [[-.12, -.05, '#f4a2b8'], [.10, -.08, '#ffd166'], [0, .04, '#ffffff']]) disk(c, q.x + dx * sc, q.y + dy * sc, sc * .06, sc * .06, col);
      });
    }
  },
};
BOUNDS.backyard = [{ id: 'patioTable', rect: [3.15, 9.55, 4.65, 10.85] }];

// ── ĐIỆN THOẠI BÀN 3D (có dây xoắn + hiệu ứng rung & sóng chuông RING! khi đang reo) ──
export function drawLandline(l, x, y, z, t, { ringing = false, handsetOff = false, col = '#2a303c' } = {}) {
  const jx = ringing ? Math.sin(t * 58) * .018 : 0;
  l.box([x - .14 + jx, z - .11, x + .14 + jx, z + .11], y, y + .11, col);
  l.box([x - .11 + jx, z - .10, x + .11 + jx, z + .02], y + .10, y + .14, '#3d4554'); // mặt bàn phím nghiêng
  if (!handsetOff) {
    const jy = ringing ? Math.abs(Math.sin(t * 42)) * .035 : 0;
    l.box([x - .17 + jx, z - .05, x + .17 + jx, z + .05], y + .14 + jy, y + .20 + jy, '#1c2028'); // ống nghe đặt trên đế
  }
  if (ringing) {
    l.drawAt(P(x, y + .34, z), q => {
      const c = l.context, s = q.ppm;
      c.save();
      for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          const r = s * (.14 + k * .09 + ((t * 4) % 1) * .06);
          c.strokeStyle = `rgba(255,214,102,${.88 - k * .32})`;
          c.lineWidth = Math.max(2, s * .025);
          c.beginPath();
          c.arc(q.x + side * s * .14, q.y, r, side > 0 ? -.65 : Math.PI - .65, side > 0 ? .65 : Math.PI + .65);
          c.stroke();
        }
      }
      label(c, 'RING!', q.x, q.y - s * .24, Math.max(14, s * .16), { color: '#ffd166', weight: 900 });
      c.restore();
    });
  }
}

// ── XE ĐẠP 3D CHUẨN HÌNH HỌC + XEN KẼ LỚP 3D (chân xa & tay xa sau khung xe; chân gần đạp xoay tròn IK theo bàn đạp & tay gần nắm khít ghi-đông) ──
function solveKnee(hx, hy, px, py, L1, L2, S) {
  const dx = px - hx, dy = py - hy;
  const d = Math.max(1e-3, Math.min(L1 + L2 - 1e-3, Math.hypot(dx, dy)));
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const mx = hx + (a / d) * dx, my = hy + (a / d) * dy;
  // Hai nghiệm giao điểm 2 đường tròn — luôn chọn đầu gối hướng về phía trước (+S)
  const k1x = mx + (h / d) * dy, k1y = my - (h / d) * dx;
  const k2x = mx - (h / d) * dy, k2y = my + (h / d) * dx;
  return (k1x - mx) * S >= (k2x - mx) * S ? [k1x, k1y] : [k2x, k2y];
}

export function drawBicycle(l, { x = 0, z = 4.55, dir = 1, spin = 0, col = '#2f6fb5', headlight = true, parked = false, rider = false } = {}, t = 0) {
  const S = dir >= 0 ? 1 : -1;
  // Hàm tính tọa độ hình học chuẩn của xe đạp theo pixel (q.x, q.y, s)
  const bikeGeom = (q) => {
    const s = q.ppm;
    const wxR = q.x - S * s * .56, wxF = q.x + S * s * .56, wy = q.y - s * .34, R = s * .33;
    const bbX = q.x - S * s * .04, bbY = wy + s * .03;           // trục bàn đạp
    const seatX = q.x - S * s * .22, seatY = q.y - s * .86;       // đỉnh ống yên (mặt yên đen ở y ≈ 0.92m)
    const headX = q.x + S * s * .30, headY = q.y - s * .92;       // đỉnh cổ phuộc (nghiêng ĐÚNG về trước tới wxF)
    const stemX = headX + S * s * .03, stemY = headY - s * .24;   // đầu ghi-đông vừa tầm tay người ngồi yên 0.92m
    const gripX = stemX - S * s * .06, gripY = stemY + s * .01;   // vị trí tay nắm ghi-đông chuẩn
    const hipX = seatX + S * s * .01, hipY = seatY - s * .06;     // hông đặt KHÍT đúng trên mặt yên xe đen!
    const shX = seatX - S * s * .02, shY = q.y - s * 1.40;        // vai nằm đúng giữa thân áo varsity để cánh tay gần ĐÈ HẲN lên thân áo!
    return { s, wxR, wxF, wy, R, bbX, bbY, seatX, seatY, headX, headY, stemX, stemY, gripX, gripY, hipX, hipY, shX, shY };
  };

  // LỚP 1 (SAU THÂN NGƯỜI): Chân xa + Tay xa + Toàn bộ khung xe đạp, 2 bánh, phuộc đúng chiều, ghi-đông & đèn pha
  l.drawAt(P(x, 0, z + .08), q => {
    const c = l.context, g = bikeGeom(q), s = g.s;
    c.save();
    // Bóng đổ dưới mặt đường
    disk(c, q.x, q.y + s * .02, s * .86, s * .10, 'rgba(0,0,0,.35)');

    // Nếu có người lái: vẽ CHÂN XA và TAY XA nằm sau khung xe đạp
    if (rider) {
      const aFar = spin + Math.PI;
      const rP = s * .15;
      const pfx = g.bbX + Math.cos(aFar) * rP, pfy = g.bbY + Math.sin(aFar) * rP;
      const [kfx, kfy] = solveKnee(g.hipX + S * s * .03, g.hipY, pfx, pfy, s * .38, s * .36, S);
      // Chân xa (tông tối hơn tạo chiều sâu 3D)
      c.strokeStyle = '#191d28'; c.lineWidth = Math.max(4, s * .115); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(g.hipX + S * s * .03, g.hipY); c.lineTo(kfx, kfy); c.lineTo(pfx, pfy); c.stroke();
      // Giày chân xa đặt khít bàn đạp xa
      panel(c, pfx - s * .06, pfy - s * .03, s * .18, s * .075, s * .03, '#bfc5ce');
      // Tay xa nắm đầu ghi-đông phía xa
      const exF = (g.shX + g.gripX) * .5 - S * s * .02, eyF = (g.shY + g.gripY) * .5 + s * .08;
      c.strokeStyle = '#cfc3ae'; c.lineWidth = Math.max(4, s * .10);
      c.beginPath(); c.moveTo(g.shX + S * s * .04, g.shY - s * .02); c.lineTo(exF, eyF); c.lineTo(g.gripX + S * s * .05, g.gripY - s * .03); c.stroke();
      disk(c, g.gripX + S * s * .05, g.gripY - s * .03, s * .052, s * .052, '#d8b69c');
    }

    // 2 bánh xe (lốp cao su + vành bạc + chắn bùn + nan hoa quay thật)
    for (const wx of [g.wxR, g.wxF]) {
      c.strokeStyle = '#181b22'; c.lineWidth = Math.max(3, s * .068);
      c.beginPath(); c.arc(wx, g.wy, g.R, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#d4dce6'; c.lineWidth = Math.max(1.5, s * .024);
      c.beginPath(); c.arc(wx, g.wy, g.R * .84, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(225,232,242,.68)'; c.lineWidth = Math.max(1, s * .014);
      for (let i = 0; i < 6; i++) {
        const a = spin + i * (Math.PI / 3);
        c.beginPath(); c.moveTo(wx + Math.cos(a) * g.R * .82, g.wy + Math.sin(a) * g.R * .82);
        c.lineTo(wx - Math.cos(a) * g.R * .82, g.wy - Math.sin(a) * g.R * .82); c.stroke();
      }
      disk(c, wx, g.wy, s * .048, s * .048, '#5a6270');
      // Chắn bùn cong phía trên mỗi bánh
      c.strokeStyle = '#242934'; c.lineWidth = Math.max(2, s * .032);
      c.beginPath(); c.arc(wx, g.wy, g.R * 1.10, -Math.PI * .82, -Math.PI * .18); c.stroke();
      // Tia nước mưa bắn tung ra phía sau lốp khi đang chạy
      if (!parked) {
        c.strokeStyle = 'rgba(185,215,245,.62)'; c.lineWidth = Math.max(1.2, s * .016);
        for (let k = 0; k < 4; k++) {
          const ph = ((t * 9 + k * .27 + wx) % 1);
          const sx = wx - S * (g.R * .7 + ph * s * .28), sy = g.wy + g.R * .85 - ph * s * .24;
          c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - S * s * .08, sy - s * .05); c.stroke();
        }
      }
    }

    // Khung sườn xe đạp 3D chuẩn chiều (tam giác sau + tam giác chính + phuộc trước nghiêng tiến về wxF)
    c.strokeStyle = col; c.lineWidth = Math.max(3, s * .058); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(g.wxR, g.wy); c.lineTo(g.bbX, g.bbY); c.lineTo(g.seatX, g.seatY); c.lineTo(g.wxR, g.wy);
    c.moveTo(g.seatX, g.seatY); c.lineTo(g.headX, g.headY); c.lineTo(g.bbX, g.bbY);
    c.moveTo(g.headX, g.headY); c.lineTo(g.wxF, g.wy); // phuộc trước chuẩn chiều!
    c.stroke();
    // Đĩa xích kim loại ở trục giữa
    disk(c, g.bbX, g.bbY, s * .09, s * .09, '#7a8494');
    disk(c, g.bbX, g.bbY, s * .045, s * .045, '#3b424f');
    // Cọc yên & yên xe đen
    c.strokeStyle = '#cfd6e0'; c.lineWidth = Math.max(2, s * .036);
    c.beginPath(); c.moveTo(g.seatX, g.seatY); c.lineTo(g.seatX - S * s * .02, g.seatY - s * .08); c.stroke();
    panel(c, g.seatX - s * .14, g.seatY - s * .11, s * .26, s * .065, s * .03, '#1a1e26');
    // Cổ lái + tay lái ghi-đông đúng chiều phía trước
    c.strokeStyle = '#cfd6e0'; c.lineWidth = Math.max(2.5, s * .040);
    c.beginPath(); c.moveTo(g.headX, g.headY); c.lineTo(g.stemX, g.stemY); c.lineTo(g.gripX, g.gripY); c.stroke();
    panel(c, g.gripX - s * .06, g.gripY - s * .025, s * .12, s * .05, s * .02, '#1a1e26');

    // Đèn pha phía trước cổ lái chiếu chùm sáng xuyên màn mưa đêm
    if (headlight) {
      const lx = g.stemX + S * s * .06, ly = g.stemY + s * .06;
      disk(c, lx, ly, s * .048, s * .048, '#fff4b8');
      if (!parked) {
        const gr = c.createLinearGradient(lx, ly, lx + S * s * 2.1, ly + s * .30);
        gr.addColorStop(0, 'rgba(255,244,184,.52)'); gr.addColorStop(1, 'rgba(255,244,184,0)');
        c.fillStyle = gr;
        c.beginPath(); c.moveTo(lx, ly - s * .05); c.lineTo(lx + S * s * 2.1, ly - s * .38);
        c.lineTo(lx + S * s * 2.1, ly + s * .62); c.lineTo(lx, ly + s * .05); c.closePath(); c.fill();
      }
    }
    c.restore();
  });

  // LỚP 2 (TRƯỚC THÂN NGƯỜI & KHUNG XE): sắp Z tại y=0.92, z-0.18 để LUÔN vẽ đè lên thân Bo ở mọi góc máy!
  if (rider) {
    l.drawAt(P(x, .92, z - .18), () => {
      const q = l.camera.point(P(x, 0, z));
      if (!q) return;
      const c = l.context, g = bikeGeom(q), s = g.s;
      c.save();
      const rP = s * .15;
      const pnx = g.bbX + Math.cos(spin) * rP, pny = g.bbY + Math.sin(spin) * rP;
      // Cần bàn đạp gần + bàn đạp
      c.strokeStyle = '#adb6c4'; c.lineWidth = Math.max(2, s * .030); c.lineCap = 'round';
      c.beginPath(); c.moveTo(g.bbX, g.bbY); c.lineTo(pnx, pny); c.stroke();
      panel(c, pnx - s * .055, pny - s * .02, s * .11, s * .042, s * .012, '#1f232c');
      // Chân gần của Bo giải IK 2 khớp (đầu gối hướng về +S, bàn chân khóa chặt lên bàn đạp!)
      const [knx, kny] = solveKnee(g.hipX, g.hipY, pnx, pny, s * .38, s * .36, S);
      c.strokeStyle = '#252b3b'; c.lineWidth = Math.max(5, s * .125); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(g.hipX, g.hipY); c.lineTo(knx, kny); c.lineTo(pnx, pny - s * .02); c.stroke();
      // Viền sáng mảnh mặt trên đùi tạo khối 3D
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = Math.max(1.5, s * .022);
      c.beginPath(); c.moveTo(g.hipX, g.hipY - s * .03); c.lineTo(knx, kny - s * .03); c.stroke();
      // Giày sneaker trắng Bo đặt khít lên bàn đạp gần
      panel(c, pnx - s * .06, pny - s * .055, s * .20, s * .082, s * .035, '#f0f2f5');
      panel(c, pnx - s * .06, pny + s * .005, s * .20, s * .024, s * .01, '#8c94a3');

      // Tay gần của Bo (tay áo varsity kem + bo cam + bàn tay nắm CHẶT ghi-đông)
      const exN = (g.shX + g.gripX) * .5 - S * s * .03, eyN = (g.shY + g.gripY) * .5 + s * .09;
      c.strokeStyle = '#efe4cf'; c.lineWidth = Math.max(5, s * .115); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(g.shX, g.shY); c.lineTo(exN, eyN); c.lineTo(g.gripX - S * s * .04, g.gripY); c.stroke();
      // Bo cổ tay cam đặc trưng áo varsity Bo
      c.strokeStyle = '#e8702a'; c.lineWidth = Math.max(4, s * .115); c.lineCap = 'butt';
      c.beginPath(); c.moveTo(g.gripX - S * s * .08, g.gripY - s * .006); c.lineTo(g.gripX - S * s * .04, g.gripY); c.stroke();
      // Bàn tay Bo nắm khít tay lái ghi-đông
      disk(c, g.gripX, g.gripY, s * .058, s * .056, '#f2d5be');
      c.restore();
    });
  }
}

// Mái nhà dốc nghiêng 3D phẳng mượt (Hip Roof — 0 bậc thang, có diềm mái trắng & 4 mặt dốc đổ bóng 3D)
function pitchedRoof(l, x0, z0, x1, z1, yBase, yPeak, frontCol, sideCol, trimCol = '#d4cfc4') {
  const zMid = (z0 + z1) / 2;
  const rx0 = x0 + (x1 - x0) * .22, rx1 = x1 - (x1 - x0) * .22;
  l.box([x0, z0, x1, z1], yBase - .14, yBase, trimCol); // diềm mái
  quad(l, P(x0, yBase, z0), P(x1, yBase, z0), P(rx1, yPeak, zMid), P(rx0, yPeak, zMid), frontCol, { bias: -.25 }); // mái trước
  quad(l, P(x0, yBase, z1), P(x0, yBase, z0), P(rx0, yPeak, zMid), P(rx0, yPeak, zMid), sideCol, { bias: -.25 });  // mái trái
  quad(l, P(x1, yBase, z0), P(x1, yBase, z1), P(rx1, yPeak, zMid), P(rx1, yPeak, zMid), sideCol, { bias: -.25 });  // mái phải
  quad(l, P(x1, yBase, z1), P(x0, yBase, z1), P(rx0, yPeak, zMid), P(rx1, yPeak, zMid), sideCol, { bias: -.20 });  // mái sau
  // Thanh nóc mái ngang trên đỉnh
  l.box([rx0, zMid - .09, rx1, zMid + .09], yPeak - .04, yPeak + .08, frontCol);
}

// ── MẶT TIỀN NGÔI NHÀ 2 TẦNG CHI TIẾT CỦA CLEO + 2 NHÀ HÀNG XÓM HAI BÊN (khu phố ngoại ô đêm mưa sấm sét) ──
function neighborHouse(l, cx, z0, dk, wallCol, roofCol, litMask) {
  const x0 = cx - 4.8, x1 = cx + 4.8;
  // Thân nhà 2 tầng + mái dốc phẳng 3D mượt (không bậc thang!)
  l.box([x0, z0, x1, z0 + 5.0], 0, 5.8, wallCol);
  pitchedRoof(l, x0 - .45, z0 - .35, x1 + .45, z0 + 5.35, 5.85, 7.95, roofCol, dk ? '#1b202b' : '#353c48', dk ? '#a8adb8' : '#e6e2da');
  // Cửa chính & mái hiên nhỏ nhà hàng xóm
  l.box([cx - 1.4, z0 - 1.1, cx + 1.4, z0], 0, .24, '#5a5048');
  l.box([cx - 1.6, z0 - 1.2, cx + 1.6, z0], 2.5, 2.74, roofCol);
  quad(l, P(cx - .72, .24, z0 - .03), P(cx + .72, .24, z0 - .03), P(cx + .72, 2.30, z0 - .03), P(cx - .72, 2.30, z0 - .03), '#4a3525', { bias: -.35 });
  // Các ô cửa sổ sáng/tắt xen kẽ
  const wins = [[cx - 2.9, 1.0, 2.2, litMask & 1], [cx + 2.9, 1.0, 2.2, litMask & 2], [cx - 2.6, 3.6, 4.8, litMask & 4], [cx + 2.6, 3.6, 4.8, litMask & 8]];
  for (const [wx, y0, y1, isLit] of wins) {
    quad(l, P(wx - .85, y0 - .06, z0 - .02), P(wx + .85, y0 - .06, z0 - .02), P(wx + .85, y1 + .06, z0 - .02), P(wx - .85, y1 + .06, z0 - .02), '#cfd4dc', { bias: -.22 });
    quad(l, P(wx - .76, y0, z0 - .04), P(wx + .76, y0, z0 - .04), P(wx + .76, y1, z0 - .04), P(wx - .76, y1, z0 - .04), isLit ? '#ffd884' : (dk ? '#283346' : '#9cc2de'), { bias: -.38 });
  }
}

SETS.houseExterior = {
  outdoor: true, light: '#9bb4d4', sky: 'night',
  shell(l, s) {
    const dk = s.night !== false;
    // Bãi cỏ toàn khu phố + mặt đường nhựa ướt có vạch kẻ vàng + vỉa hè lát gạch
    quad(l, P(-30, 0, -2), P(30, 0, -2), P(30, 0, 28), P(-30, 0, 28), dk ? '#243a28' : '#5c944c');
    quad(l, P(-30, .004, -2), P(30, .004, -2), P(30, .004, 3.8), P(-30, .004, 3.8), dk ? '#262c36' : '#555c68', { bias: -.25 });
    for (let dx = -24; dx <= 24; dx += 4.2) {
      quad(l, P(dx, .006, 1.65), P(dx + 2.2, .006, 1.65), P(dx + 2.2, .006, 1.82), P(dx, .006, 1.82), dk ? '#9e8842' : '#e8c45e', { bias: -.30 });
    }
    quad(l, P(-30, .006, 3.8), P(30, .006, 3.8), P(30, .006, 5.2), P(-30, .006, 5.2), dk ? '#565e6b' : '#a9b0ba', { bias: -.28 });
    // Lối đi lát đá dẫn lên hiên nhà Cleo
    quad(l, P(-1.25, .008, 5.2), P(1.25, .008, 5.2), P(1.25, .008, 9.6), P(-1.25, .008, 9.6), dk ? '#68717f' : '#c6ccd4', { bias: -.34 });

    // ── 2 NGÔI NHÀ HÀNG XÓM HAI BÊN TRÁI & PHẢI ──
    neighborHouse(l, -15.8, 12.2, dk, dk ? '#5c6673' : '#b8c4d0', dk ? '#232833' : '#404856', 0b0101);
    neighborHouse(l, 15.8, 12.0, dk, dk ? '#7a6354' : '#d4b8a0', dk ? '#2b2428' : '#4f3f3a', 0b1010);

    // ── NGÔI NHÀ 2 TẦNG CHI TIẾT CỦA CLEO (trung tâm x = -6.2..6.2) ──
    // Hiên trước nâng cao + 2 bậc tam cấp + lan can trắng có con tiện + 4 cột trụ + mái hiên dốc
    l.box([-5.8, 9.5, 5.8, 11.4], 0, .34, dk ? '#5e4736' : '#8a664a');
    l.box([-1.45, 9.0, 1.45, 9.5], 0, .17, dk ? '#6b5340' : '#967255');
    for (const [rx0, rx1] of [[-5.6, -1.55], [1.55, 5.6]]) {
      l.box([rx0, 9.58, rx1, 9.72], 1.15, 1.24, dk ? '#d0cbc0' : '#f4f0e8'); // tay vịn lan can
      l.box([rx0, 9.58, rx1, 9.72], .42, .50, dk ? '#c6c1b6' : '#ece7de');
      for (let bx = rx0 + .2; bx < rx1 - .1; bx += .48) l.box([bx - .03, 9.60, bx + .03, 9.70], .50, 1.15, dk ? '#c6c1b6' : '#ece7de');
    }
    for (const cx of [-5.2, -1.6, 1.6, 5.2]) l.box([cx - .13, 9.58, cx + .13, 9.84], .34, 3.18, dk ? '#d4cfc4' : '#f5f1e8');
    l.box([-6.0, 9.25, 6.0, 11.6], 3.14, 3.42, dk ? '#2e3440' : '#4a5260');
    l.box([-6.05, 9.20, 6.05, 9.35], 3.06, 3.18, dk ? '#d4cfc4' : '#f5f1e8'); // diềm mái hiên trắng

    // Khối nhà 2 tầng ốp gỗ ngang + 2 cột góc trắng + MÁI NGÓI CHỮ A NHỌN 3D + ỐNG KHÓI GẠCH ĐỎ!
    l.box([-6.2, 11.4, 6.2, 16.6], 0, 6.3, dk ? '#8a8172' : '#f0e5d1');
    for (const gx of [-6.22, 6.04]) l.box([gx, 11.36, gx + .20, 11.52], 0, 6.3, dk ? '#d0cbc0' : '#f4f0e8');
    // Mái dốc phẳng 3D mượt (Hip Roof — 0 bậc thang!) + ống khói gạch đỏ
    pitchedRoof(l, -6.75, 10.95, 6.75, 17.05, 6.38, 9.05, dk ? '#262d3a' : '#444c5c', dk ? '#1c222e' : '#353c4a', dk ? '#d4cfc4' : '#f5f1e8');
    l.box([3.2, 12.6, 4.3, 13.7], 7.1, 9.4, dk ? '#6e3a32' : '#9c4e42'); // ống khói gạch đỏ
    l.box([3.1, 12.5, 4.4, 13.8], 9.3, 9.52, dk ? '#8a8d96' : '#cfd4dc');

    // Cửa chính ngôi nhà có khung gỗ trắng + lòng cửa phát sáng ấm (cánh cửa xoay mở thật vẽ trong props theo s.doorOpen 0..1!)
    quad(l, P(-1.02, .34, 11.38), P(1.02, .34, 11.38), P(1.02, 2.66, 11.38), P(-1.02, 2.66, 11.38), '#dcd6ca', { bias: -.22 });
    const openAmt = typeof s.doorOpen === 'number' ? s.doorOpen : (s.doorOpen ? 1 : 0);
    quad(l, P(-.86, .36, 11.35), P(.86, .36, 11.35), P(.86, 2.52, 11.35), P(-.86, 2.52, 11.35), openAmt > .02 ? '#ffe5a8' : '#3a2415', { lit: openAmt > .02 ? '#fff8de' : undefined, bias: -.45 });
    // Luồng ánh sáng vàng ấm hắt xuống sàn hiên khi cửa mở
    if (openAmt > .05) {
      quad(l, P(-.86, .35, 11.30), P(.86, .35, 11.30), P(1.35 * openAmt, .35, 9.65), P(-1.35 * openAmt, .35, 9.65), `rgba(255,228,150,${(.42 * openAmt).toFixed(2)})`, { bias: -.60 });
    }

    // 5 ô cửa sổ 2 tầng sáng đèn vàng ấm + CỬA CHỚP (SHUTTERS) XANH RÊU + BẬU HOA
    const winCol = dk ? '#ffd984' : '#b5d4ea';
    const shutCol = dk ? '#2b473a' : '#3d6654';
    for (const [wx, wy0, wy1] of [[-3.8, 1.05, 2.35], [3.8, 1.05, 2.35], [-3.8, 4.05, 5.35], [0, 4.05, 5.35], [3.8, 4.05, 5.35]]) {
      // Cửa chớp 2 bên mỗi cửa sổ
      quad(l, P(wx - 1.50, wy0, 11.36), P(wx - 1.06, wy0, 11.36), P(wx - 1.06, wy1, 11.36), P(wx - 1.50, wy1, 11.36), shutCol, { bias: -.28 });
      quad(l, P(wx + 1.06, wy0, 11.36), P(wx + 1.50, wy0, 11.36), P(wx + 1.50, wy1, 11.36), P(wx + 1.06, wy1, 11.36), shutCol, { bias: -.28 });
      quad(l, P(wx - 1.05, wy0 - .08, 11.36), P(wx + 1.05, wy0 - .08, 11.36), P(wx + 1.05, wy1 + .08, 11.36), P(wx - 1.05, wy1 + .08, 11.36), '#e2dcd0', { bias: -.45 });
      quad(l, P(wx - .95, wy0, 11.33), P(wx + .95, wy0, 11.33), P(wx + .95, wy1, 11.33), P(wx - .95, wy1, 11.33), winCol, { lit: dk ? '#fff0bd' : '#dff0fb', bias: -.65 });
      quad(l, P(wx - .03, wy0, 11.30), P(wx + .03, wy0, 11.30), P(wx + .03, wy1, 11.30), P(wx - .03, wy1, 11.30), '#e2dcd0', { bias: -.80 });
      quad(l, P(wx - .95, (wy0 + wy1) / 2 - .03, 11.30), P(wx + .95, (wy0 + wy1) / 2 - .03, 11.30), P(wx + .95, (wy0 + wy1) / 2 + .03, 11.30), P(wx - .95, (wy0 + wy1) / 2 + .03, 11.30), '#e2dcd0', { bias: -.80 });
      // Bậu hoa nhỏ dưới cửa sổ
      l.box([wx - 1.02, 11.12, wx + 1.02, 11.42], wy0 - .22, wy0 - .02, '#5c3c24');
    }

    // Hàng rào gỗ trắng + hộp thư trước cổng + 2 cột đèn đường khu phố + cây cối ngăn cách nhà hàng xóm
    for (const [x0, x1] of [[-9.2, -1.6], [1.6, 9.2]]) {
      l.box([x0, 5.2, x1, 5.32], .35, .45, dk ? '#8a8d96' : '#ece9e2');
      l.box([x0, 5.2, x1, 5.32], .88, .98, dk ? '#8a8d96' : '#ece9e2');
      for (let fx = x0; fx <= x1 + .05; fx += .72) l.box([fx - .05, 5.18, fx + .05, 5.34], 0, 1.08, dk ? '#9aa0aa' : '#f4f1ea');
    }
    // Hộp thư (mailbox) bên phải lối đi
    l.box([1.72, 4.72, 1.84, 4.84], 0, 1.12, '#4a3525');
    l.box([1.58, 4.58, 1.98, 4.98], 1.12, 1.38, '#2b3240');
    // 2 cột đèn đường khu phố 2 bên vỉa hè
    for (const sx of [-9.8, 9.8]) {
      l.box([sx - .08, 4.2, sx + .08, 4.36], 0, 4.8, '#2b303a');
      l.box([sx - .42, 4.15, sx + .42, 4.42], 4.68, 4.86, '#2b303a');
    }
    for (const [tx, tz] of [[-9.4, 11.0], [9.4, 10.8], [-11.5, 7.6], [11.5, 7.6]]) treeAt(l, tx, tz, 4.6);
  },
  props(l, s, t) {
    // 2 đèn hiên vàng ấm + 2 đèn đường khu phố tỏa quầng sáng trong mưa đêm
    for (const lx of [-1.25, 1.25]) {
      l.drawAt(P(lx, 2.28, 11.22), q => {
        const c = l.context, sc = q.ppm;
        disk(c, q.x, q.y, sc * .08, sc * .12, '#ffe89e');
        glow(c, q.x, q.y, sc * 1.05, 'rgba(255,222,140,.46)');
      });
    }
    for (const sx of [-9.8, 9.8]) {
      l.drawAt(P(sx, 4.62, 4.28), q => glow(l.context, q.x, q.y, q.ppm * 1.6, 'rgba(255,232,165,.36)'));
    }
    const openAmt = typeof s.doorOpen === 'number' ? s.doorOpen : (s.doorOpen ? 1 : 0);
    // Cánh cửa gỗ xoay mở thật theo bản lề bên trái (-0.86, 11.34) -> xoay mở dần vào trong nhà!
    {
      const ang = openAmt * 1.25; // 0 = đóng kín, 1 = mở rộng ~72 độ vào trong
      const wD = 1.72;
      const hx = -.86, hz = 11.34;
      const ex = hx + Math.cos(ang) * wD, ez = hz + Math.sin(ang) * wD;
      quad(l, P(hx, .36, hz), P(ex, .36, ez), P(ex, 2.52, ez), P(hx, 2.52, hz), '#593922', { bias: -.55 });
      // Ô kính vàng trên cánh cửa + tay nắm đồng di chuyển theo đúng cánh cửa xoay!
      const gx0 = hx + Math.cos(ang) * .40, gz0 = hz + Math.sin(ang) * .40;
      const gx1 = hx + Math.cos(ang) * 1.32, gz1 = hz + Math.sin(ang) * 1.32;
      quad(l, P(gx0, 1.54, gz0 - .02), P(gx1, 1.54, gz1 - .02), P(gx1, 2.24, gz1 - .02), P(gx0, 2.24, gz0 - .02), '#ffd984', { bias: -.65 });
      const kx = hx + Math.cos(ang) * 1.50, kz = hz + Math.sin(ang) * 1.50;
      l.drawAt(P(kx, 1.32, kz - .04), q => disk(l.context, q.x, q.y, q.ppm * .055, q.ppm * .055, '#e8c45e'));
    }
    if (s.knock) {
      l.drawAt(P(0, 1.85, 11.15), q => {
        const c = l.context, sc = q.ppm, p = Math.sin(t * 28) * sc * .04;
        label(c, 'KNOCK!', q.x + p, q.y - sc * .12, Math.max(22, sc * .22), { color: '#ffd166', weight: 900 });
      });
    }
    if (openAmt > .1) {
      l.drawAt(P(0, 1.45, 11.1), q => glow(l.context, q.x, q.y, q.ppm * 1.9 * openAmt, 'rgba(255,232,165,.38)'));
    }
    if (s.bike) drawBicycle(l, s.bike, t);
  },
};
BOUNDS.houseExterior = [];

// ── PHÒNG RIÊNG CỦA BO (tông xanh đêm mát khác hẳn nhà Cleo — dùng cho nửa phải Split-Screen gọi điện!) ──
SETS.boRoom = {
  light: '#b8d0f0',
  shell(l, s) {
    room(l, [-5.2, 1.0, 5.2, 9.2], 3.1, {
      floor: '#4c5464', floorLit: '#5b6476', wall: '#2c384e', side: '#242e42',
      ceil: '#1f2636', trim: '#1a202e', tileCol: '#434a58', tiles: .85,
    });
    const B = WALL.back(9.2), L = WALL.left(-5.2), R = WALL.right(5.2);
    // Cửa sổ đêm mưa bên tường sau + rèm xanh đậm
    windowOn(l, B, -1.6, 1.15, 1.2, 2.55, { night: true, rain: true, frame: '#cfd6e0' });
    // Poster thể thao/game màu nổi trên tường sau & tường trái (khác hoàn toàn nhà Cleo!)
    poster(l, B, 2.0, 1.35, 1.1, 1.35, '#2b4d78', '#e8702a');
    poster(l, B, -3.6, 1.40, 1.0, 1.25, '#8f2d3e', '#ffd166');
    poster(l, L, 3.2, 1.45, 1.1, 1.20, '#3d6654', '#7dffb0');
    // Thảm xanh rêu dưới sàn
    quad(l, P(-2.4, .005, 3.6), P(2.4, .005, 3.6), P(2.4, .005, 7.6), P(-2.4, .005, 7.6), '#2a4259', { bias: -3.5 });
    quad(l, P(-2.2, .007, 3.8), P(2.2, .007, 3.8), P(2.2, .007, 7.4), P(-2.2, .007, 7.4), '#3d5e7a', { bias: -3.6 });
  },
  props(l, s, t) {
    // Bàn học + màn hình máy tính phát sáng xanh góc sau phải
    l.box([1.8, 8.1, 4.4, 9.1], .74, .80, '#5a4434');
    for (const sx of [1.9, 4.3]) for (const sz of [8.2, 9.0]) l.box([sx - .04, sz - .04, sx + .04, sz + .04], 0, .74, '#232832');
    l.box([2.5, 8.65, 3.7, 8.78], .92, 1.62, '#1a1e26'); // màn hình PC
    l.box([2.58, 8.62, 3.62, 8.66], .98, 1.56, '#4a8fe8'); // ánh sáng màn hình
    l.drawAt(P(3.1, 1.28, 8.55), q => glow(l.context, q.x, q.y, q.ppm * .95, 'rgba(90,165,255,.32)'));
    // Giường ngủ góc sau trái
    l.box([-4.9, 6.4, -2.5, 9.0], 0, .52, '#3a4252');
    l.box([-4.85, 6.45, -2.55, 8.95], .52, .68, '#365880'); // chăn xanh
    l.box([-4.75, 8.25, -2.65, 8.90], .68, .82, '#e6eaf0'); // gối trắng
    // Tủ đầu giường/bàn nhỏ bên TRÁI để đặt điện thoại bàn nhà Bo!
    l.box([-4.95, 4.4, -4.10, 6.1], 0, .88, '#4a3a2c');
    l.box([-5.00, 4.35, -4.05, 6.15], .88, .94, '#634f3d');
    if (s.landline) {
      const [lx, ly, lz, opts] = s.landline;
      drawLandline(l, lx, ly, lz, t, opts);
    }
  },
};
BOUNDS.boRoom = [{ id: 'boDesk', rect: [1.75, 8.05, 4.45, 9.15] }];

// ── PHÒNG TẬP TẠ 3D SIÊU CHI TIẾT (sàn cao su, gương lớn tường sau, giá tạ đơn 2 tầng, khung squat rack, ghế bench press, máy chạy bộ) ──
SETS.gym = {
  light: '#fff4de',
  shell(l, s) {
    room(l, [-6.5, 1.0, 6.5, 11.5], 3.5, {
      floor: '#2b303a', floorLit: '#363d4a', wall: '#d8dde6', side: '#cfd5df',
      ceil: '#242933', trim: '#1e222b', tileCol: '#242932', tiles: .9,
    });
    // Hệ dầm thép trần phòng gym + đèn LED công nghiệp
    for (const tz of [3.5, 6.8, 9.8]) l.box([-6.5, tz - .10, 6.5, tz + .10], 3.32, 3.5, '#1d212a');
    ceilingLights(l, [-3.6, 0, 3.6], [4.5, 8.2], 3.5, '#f2f8ff');
    const B = WALL.back(11.5), L = WALL.left(-6.5), R = WALL.right(6.5);
    // Dải sơn nhấn xanh navy–cam thể thao chạy ngang tường
    onWall(l, B, -6.5, .92, 6.5, 1.08, '#2b4d78');
    onWall(l, L, 1.0, .92, 11.5, 1.08, '#2b4d78');
    onWall(l, R, 1.0, .92, 11.5, 1.08, '#2b4d78');
    // Gương lớn trải dài tường sau có vệt phản chiếu chéo, đèn hắt sáng trên đỉnh & bảng kỷ lục SCHOOL RECORD 315 LBS
    onWall(l, B, -4.4, 1.15, 4.4, 2.92, '#3a4250');
    onWall(l, { ...B, inset: .022 }, -4.28, 1.24, 4.28, 2.82, '#a8c6de', { lit: '#dceefa' });
    for (const mx of [-2.1, 0, 2.1]) onWall(l, { ...B, inset: .03 }, mx - .025, 1.24, mx + .025, 2.82, '#5a6474');
    for (const gx of [-3.6, -1.1, 1.4, 3.2]) onWall(l, { ...B, inset: .028 }, gx, 1.28, gx + .32, 2.78, 'rgba(255,255,255,.22)'); // vệt phản chiếu gương
    onWall(l, { ...B, inset: .025 }, -4.2, 2.96, 4.2, 3.22, '#1e2430');
    wallText(l, B, 'OAKRIDGE WEIGHT ROOM  •  RECORD: 315 LBS', 0, 3.09, .14, '#ffd166');
    // Dải sơn thể thao 2 màu đỏ–xanh & 4 cờ hiệu vô địch treo cao trên tường trái/sau/phải
    for (const w of [B, L, R]) {
      const u0 = w === B ? -6.5 : 1, u1 = w === B ? 6.5 : 12;
      onWall(l, w, u0, 1.06, u1, 1.16, '#c8343a');
      onWall(l, w, u0, .96, u1, 1.06, '#2b4f8c');
    }
    for (const [bx, lbl, bcol] of [[-5.5, "CHAMPS '24", '#c8343a'], [-4.8, "CHAMPS '25", '#2b4f8c'], [4.9, "CHAMPS '26", '#c8343a'], [5.7, '315 LBS', '#e8b83a']]) {
      onWall(l, B, bx - .32, 2.45, bx + .32, 3.35, bcol);
      wallText(l, B, lbl, bx, 2.92, .08, '#ffffff');
    }
    // Dầm giàn thép lộ thiên trên trần phòng gym
    for (const tz of [4.2, 7.2, 10.2]) l.box([-6.5, tz - .10, 6.5, tz + .10], 3.56, 3.80, '#2a303c');
    // Poster động lực & đồng hồ treo tường
    poster(l, L, 2.6, 1.45, 1.35, 1.55, '#2b4d78', '#ffd166');
    poster(l, L, 5.2, 1.45, 1.35, 1.55, '#8f2d3e', '#f5f2ea');
    poster(l, L, 7.8, 1.45, 1.35, 1.55, '#2a7a68', '#ffd166');
    clock(l, B, 5.4, 2.05, .26);
    windowOn(l, R, 2.8, 1.35, 5.4, 2.85);
    windowOn(l, R, 6.6, 1.35, 9.2, 2.85);
    // Thảm tập cao su khu vực nâng tạ ở giữa phòng (bias <= -3.5)
    quad(l, P(-2.6, .005, 5.6), P(2.6, .005, 5.6), P(2.6, .005, 9.2), P(-2.6, .005, 9.2), '#3b4352', { bias: -3.5 });
    quad(l, P(-2.4, .007, 5.8), P(2.4, .007, 5.8), P(2.4, .007, 9.0), P(-2.4, .007, 9.0), '#c86832', { bias: -3.6 });
    quad(l, P(-2.25, .009, 5.95), P(2.25, .009, 5.95), P(2.25, .009, 8.85), P(-2.25, .009, 8.85), '#323947', { bias: -3.7 });
  },
  props(l, s, t) {
    // Giá để tạ đơn 2 tầng có từng quả tạ 2 đầu + thanh cầm inox sáng bóng!
    l.box([-5.6, 10.7, -2.0, 11.3], .42, .48, '#232832');
    l.box([-5.6, 10.7, -2.0, 11.3], .92, .98, '#232832');
    for (const rx of [-5.5, -2.1]) l.box([rx - .05, 10.72, rx + .05, 11.28], 0, 1.02, '#1a1e26');
    for (let i = 0; i < 6; i++) {
      const dx = -5.35 + i * .58;
      for (const y0 of [.48, .98]) {
        l.box([dx, 10.82, dx + .11, 11.18], y0, y0 + .18, '#14171f');
        l.box([dx + .11, 10.95, dx + .25, 11.05], y0 + .06, y0 + .12, '#cfd6e0'); // thanh cầm inox
        l.box([dx + .25, 10.82, dx + .36, 11.18], y0, y0 + .18, '#14171f');
      }
    }
    // Cây giá đĩa tạ Olympic nhiều màu (đỏ 25kg, xanh 20kg, vàng 15kg) bên cạnh khung squat rack!
    l.box([1.85, 10.65, 2.15, 11.15], 0, 1.25, '#2b303a');
    for (const [py, col] of [[.30, '#c8343a'], [.64, '#2f6fb5'], [.96, '#e8b83a']]) {
      l.box([1.68, 10.62, 2.32, 11.18], py, py + .16, col);
    }
    // Khung gánh tạ (Squat Rack) 3D góc sau phải + đĩa tạ màu trên thanh
    for (const rx of [2.8, 4.6]) for (const rz of [9.9, 11.1]) l.box([rx - .06, rz - .06, rx + .06, rz + .06], 0, 2.45, '#c8463a');
    l.box([2.8, 11.04, 4.6, 11.16], 2.38, 2.48, '#232832');
    l.box([2.5, 10.35, 4.9, 10.45], 1.48, 1.54, '#cfd6e0');
    for (const px of [2.58, 4.82]) l.box([px - .06, 10.12, px + .06, 10.68], 1.24, 1.78, '#1a1e26');
    // 2 Máy chạy bộ (Treadmill) 3D chi tiết có băng tải nghiêng, tay vịn & màn hình LCD xanh sáng!
    for (const tz of [4.8, 7.2]) {
      l.box([4.75, tz - .52, 6.2, tz + .52], 0, .18, '#232832');
      l.box([4.85, tz - .40, 5.95, tz + .40], .18, .21, '#3a4252'); // mặt băng tải
      l.box([5.85, tz - .48, 6.08, tz + .48], .18, 1.32, '#38404e');
      l.box([5.35, tz - .46, 5.90, tz - .40], .92, 1.00, '#cfd6e0'); // tay vịn trái
      l.box([5.35, tz + .40, 5.90, tz + .46], .92, 1.00, '#cfd6e0'); // tay vịn phải
      l.box([5.72, tz - .38, 6.02, tz + .38], 1.18, 1.40, '#141820');
      l.box([5.70, tz - .28, 5.74, tz + .28], 1.23, 1.35, '#4aa3f0'); // màn hình LCD xanh sáng
    }
    // Ghế đẩy tạ Bench Press 3D có đệm đỏ đậm & thanh tạ đặt trên giá
    l.box([-5.4, 5.8, -4.7, 7.2], .42, .54, '#7a242c');
    l.box([-5.35, 5.9, -4.75, 6.0], 0, .42, '#4a5260');
    l.box([-5.35, 7.0, -4.75, 7.1], 0, .42, '#4a5260');
    l.box([-5.45, 5.72, -4.65, 5.82], .42, 1.18, '#2b303a'); // giá đỡ thanh tạ đầu ghế
    l.box([-5.75, 5.74, -4.35, 5.80], 1.12, 1.17, '#cfd6e0');
    // Dãy tạ ấm Kettlebell màu cạnh thảm tập & kệ bình nước thể thao
    for (const [kx, kz, kcol] of [[-3.15, 8.75, '#1c202a'], [-3.48, 8.75, '#c8343a'], [-3.80, 8.75, '#2f6fb5']]) {
      l.box([kx - .11, kz - .11, kx + .11, kz + .11], 0, .24, kcol);
      l.box([kx - .08, kz - .04, kx + .08, kz + .04], .24, .32, '#cfd6e0');
    }
  },
};
BOUNDS.gym = [
  { id: 'dbRack', rect: [-5.65, 10.65, -1.95, 11.35] },
  { id: 'squatRack', rect: [2.7, 9.8, 4.7, 11.2] },
  { id: 'bench', rect: [-5.45, 5.75, -4.65, 7.25] },
];

// ── ĐẠO CỤ GIÁNG SINH 3D DÙNG CHUNG: Cây thông Noel nhiều tầng + Hộp quà nhung đỏ ruy-băng vàng ──
export function drawXmasTree(l, x, z, h = 2.8, y0 = 0) {
  shadow(l, x, z, h * .38, h * .28, .26, y0 + .008);
  l.box([x - .14, z - .14, x + .14, z + .14], y0, y0 + h * .18, '#5c3c24');
  // 3 hộp quà nhỏ nhiều màu dưới gốc cây
  l.box([x - .58, z - .32, x - .22, z + .04], y0, y0 + .28, '#c8343a');
  l.box([x + .20, z - .34, x + .54, z + .02], y0, y0 + .24, '#2f6fb5');
  l.box([x - .18, z - .48, x + .18, z - .16], y0, y0 + .22, '#e8b83a');
  l.drawAt(P(x, y0 + h * .56, z), q => {
    const c = l.context, s = q.ppm * h;
    // 4 tầng tán lá thông xanh đậm–sáng xếp chóp 3D
    const tiers = [
      [.40, .38, '#1a4a2e', '#24623d'],
      [.32, .16, '#1f5836', '#2b7348'],
      [.24, -.04, '#24663f', '#328554'],
      [.16, -.22, '#2b764a', '#3d9962'],
    ];
    for (const [rw, dy, colD, colL] of tiers) {
      const cy = q.y + dy * s, w = rw * s, th = .26 * s;
      c.beginPath(); c.moveTo(q.x, cy - th); c.lineTo(q.x + w, cy + th * .45); c.lineTo(q.x - w, cy + th * .45); c.closePath();
      c.fillStyle = colD; c.fill();
      c.beginPath(); c.moveTo(q.x, cy - th); c.lineTo(q.x + w * .35, cy + th * .45); c.lineTo(q.x - w * .85, cy + th * .45); c.closePath();
      c.fillStyle = colL; c.fill();
    }
    // 14 quả châu đỏ/vàng/xanh phát sáng trên tán thông
    const bulbs = [[-.18,.28,'#ff4d5a'],[.14,.30,'#ffd166'],[0,.18,'#60d5ff'],[-.22,.12,'#ffd166'],[.20,.10,'#ff4d5a'],[-.10,0,'#ff4d5a'],[.12,-.02,'#ffd166'],[0,-.10,'#60d5ff'],[-.12,-.16,'#ffd166'],[.10,-.18,'#ff4d5a']];
    for (const [bx, by, col] of bulbs) {
      disk(c, q.x + bx * s, q.y + by * s, s * .026, s * .026, col);
      glow(c, q.x + bx * s, q.y + by * s, s * .075, 'rgba(255,235,160,.30)');
    }
    // Ngôi sao vàng rực rỡ trên đỉnh cây thông
    const sy = q.y - .46 * s;
    glow(c, q.x, sy, s * .18, 'rgba(255,220,100,.58)');
    disk(c, q.x, sy, s * .055, s * .055, '#ffe066');
  });
}

// ── SET_XMAS_1: CHỢ GIÁNG SINH ĐÊM TUYẾT RƠI (gian hàng gỗ phủ tuyết, mái hiên sọc, dây đèn vàng, gian hàng đồ cổ phát sáng) ──
SETS.xmasMarket = {
  outdoor: true, light: '#ffdfb0', sky: 'night',
  shell(l, s) {
    quad(l, P(-25, 0, 1), P(25, 0, 1), P(25, 0, 26), P(-25, 0, 26), '#c9d8e8', { lit: '#e4eef8' }); // nền tuyết trắng xanh đêm
    // Lối đi đá cuội chính giữa chợ
    quad(l, P(-5.2, .006, 1), P(5.2, .006, 1), P(5.2, .006, 24), P(-5.2, .006, 24), '#586272', { lit: '#6d788a', bias: -.2 });
    // Dãy gian hàng gỗ Giáng sinh hai bên (z=10..18) với mái tuyết, mái hiên sọc đỏ-trắng, biển gỗ & đèn ấm
    const stalls = [
      [-9.5, 11.5, 'HOT COCOA', '#c8343a'],
      [-3.5, 13.5, 'TOYS & GIFTS', '#2a7a4f'],
      [3.2,  13.5, 'GINGERBREAD', '#c8343a'],
      [9.2,  11.5, 'MYSTERY 99¢', '#e8b83a'],
    ];
    for (const [sx, sz, title, aw] of stalls) {
      l.box([sx - 2.2, sz, sx + 2.2, sz + 2.4], 0, 1.05, '#6b452c'); // quầy gỗ dưới
      l.box([sx - 2.3, sz - .15, sx + 2.3, sz + 2.4], 1.05, 1.16, '#8a5c3c'); // mặt quầy
      for (const px of [sx - 2.1, sx + 2.1]) l.box([px - .08, sz, px + .08, sz + .16], 1.16, 2.75, '#543622');
      l.box([sx - 2.4, sz - .25, sx + 2.4, sz + 2.5], 2.75, 3.05, aw); // mái hiên màu Noel
      l.box([sx - 2.45, sz - .28, sx + 2.45, sz + 2.52], 3.05, 3.22, '#eaf2fa'); // lớp tuyết dày trên mái!
      quad(l, P(sx - 2.0, 1.16, sz + 2.2), P(sx + 2.0, 1.16, sz + 2.2), P(sx + 2.0, 2.72, sz + 2.2), P(sx - 2.0, 2.72, sz + 2.2), '#3b2416', { lit: '#6e4528' });
      sign(l, title, sx, 2.88, sz - .32, .22, '#fff8e0');
      l.drawAt(P(sx, 2.05, sz + .4), q => glow(l.context, q.x, q.y, q.ppm * 1.4, title.includes('99') ? 'rgba(255,215,90,.42)' : 'rgba(255,195,120,.26)'));
    }
    // Cây thông Noel khổng lồ giữa quảng trường chợ phía sau & chuỗi đèn vàng giăng ngang trời
    drawXmasTree(l, 0, 18.5, 5.8);
    for (let k = -10; k <= 10; k += 1.6) {
      l.drawAt(P(k, 4.35 - Math.cos(k * .2) * .35, 9.5), q => {
        disk(l.context, q.x, q.y, q.ppm * .07, q.ppm * .07, '#ffe89e');
        glow(l.context, q.x, q.y, q.ppm * .45, 'rgba(255,220,130,.32)');
      });
    }
    for (const tx of [-14, -11, 11, 14]) treeAt(l, tx, 20, 4.5);
  },
  props(l, s, t) {
    if (s.mysteryBox) {
      const [bx, by, bz] = s.mysteryBox;
      shadow(l, bx, bz, .46, .34, .26);
      l.box([bx - .38, bz - .38, bx + .38, bz + .38], by, by + .82, '#b81d2c');
      l.box([bx - .42, bz - .42, bx + .42, bz + .42], by + .78, by + .94, '#d42638');
      l.box([bx - .06, bz - .43, bx + .06, bz + .43], by, by + .95, '#ffd166');
      l.box([bx - .43, bz - .06, bx + .43, bz + .06], by, by + .95, '#ffd166');
      l.drawAt(P(bx, by + .55, bz), q => glow(l.context, q.x, q.y, q.ppm * .95, 'rgba(255,220,100,.36)'));
    }
  },
};
BOUNDS.xmasMarket = [];

// ── SET_XMAS_2: NHÀ BẾP NHÀ BO ẤM CÚNG (đảo bếp granite để nấp, tủ bếp gỗ 2 tầng, lò nướng bánh quy gừng phát sáng, tủ lạnh inox) ──
SETS.kitchen = {
  light: '#ffebd0',
  shell(l, s) {
    room(l, [-5.5, 1.0, 5.5, 9.5], 3.3, { floor: '#c8a67c', floorLit: '#d9b990', wall: '#f2e8d5', side: '#e8dcc6', ceil: '#f7f3ea', trim: '#7a5a3c', tileCol: '#be9b70', tiles: .65 });
    ceilingLights(l, [-2.4, 2.4], [3.5, 7.0], 3.3, '#fff6e0');
    const B = WALL.back(9.5), L = WALL.left(-5.5), R = WALL.right(5.5);
    // Hệ tủ bếp dưới + mặt đá granite + gạch ốp tường bếp + tủ bếp trên sát tường sau
    l.box([-4.8, 8.6, 4.8, 9.48], 0, .92, '#7a5638');
    l.box([-4.85, 8.55, 4.85, 9.50], .92, .98, '#d4d8de'); // mặt đá granite
    onWall(l, B, -4.8, .98, 4.8, 1.68, '#d8e4ec'); // gạch ốp backsplash
    l.box([-4.8, 8.85, 2.2, 9.48], 1.72, 2.65, '#6b4a30'); // tủ bếp treo tường
    // Lò nướng bánh quy gừng phát sáng cam ấm ở giữa quầy bếp sau
    l.box([-.75, 8.52, .75, 9.45], .04, .92, '#2b303a');
    l.box([-.58, 8.50, .58, 8.54], .22, .68, '#ff9f43');
    l.drawAt(P(0, .48, 8.40), q => glow(l.context, q.x, q.y, q.ppm * .85, 'rgba(255,165,65,.34)'));
    // Tủ lạnh inox 2 cánh bên phải
    l.box([3.2, 8.45, 4.75, 9.45], 0, 2.25, '#bcc6d4');
    l.box([3.95, 8.42, 4.00, 8.46], .08, 2.18, '#6c7380');
    // Cửa sổ nhìn ra đêm tuyết rơi bên tường trái + vòng nguyệt quế Giáng sinh
    windowOn(l, L, 3.2, 1.15, 6.4, 2.55, { night: true });
    door(l, R, 6.2, 7.3, 2.25, '#7a5a3e');
    clock(l, B, 3.9, 2.68);
  },
  props(l, s, t) {
    // Quầy đảo bếp 3D ở giữa phòng (z = 5.4..6.2) để Bo đứng chắn trước & Cleo ngồi nấp phía sau!
    shadow(l, 0, 5.8, 1.95, .62, .22);
    l.box([-1.85, 5.42, 1.85, 6.22], 0, .92, '#6b4a30');
    l.box([-1.95, 5.34, 1.95, 6.30], .92, .99, '#e0e4ea');
    // Khay bánh quy gừng nóng hổi trên đảo bếp
    l.box([-.42, 5.56, .42, 6.04], .99, 1.03, '#8a94a3');
    for (let k = -1; k <= 1; k++) l.box([k * .22 - .07, 5.70, k * .22 + .07, 5.90], 1.03, 1.06, '#b86b35');
  },
};
BOUNDS.kitchen = [{ id: 'island', rect: [-1.95, 5.32, 1.95, 6.32] }];

// ── SET_XMAS_3: SÂN TRƯỢT BĂNG NGOÀI TRỜI (mặt băng xanh sáng phản chiếu đèn dây, thành chắn trắng-đỏ, cây thông lớn, ban công quán café) ──
SETS.iceRink = {
  outdoor: true, light: '#d8ecff', sky: 'night',
  shell(l, s) {
    quad(l, P(-20, 0, 1), P(20, 0, 1), P(20, 0, 22), P(-20, 0, 22), '#cfe6f7', { lit: '#eef7ff' }); // mặt băng xanh sáng
    // Vệt phản chiếu ánh đèn vàng & vết lưỡi giày trượt trên mặt băng
    for (let k = -8; k <= 8; k += 2.5) quad(l, P(k, .005, 3), P(k + .8, .005, 3), P(k + .8, .005, 14), P(k, .005, 14), 'rgba(255,255,255,.18)', { bias: -.2 });
    // Thành chắn sân băng trắng có viền đỏ
    l.box([-14, 13.5, 14, 13.85], 0, 1.05, '#eceff4');
    l.box([-14, 13.46, 14, 13.88], .94, 1.08, '#c8343a');
    // Quán cà phê 2 tầng phía sau có ban công trên cao (nơi Tanner nhìn xuống!)
    l.box([3.2, 14.2, 12.5, 19.5], 0, 6.2, '#5a3a2c');
    l.box([2.8, 13.8, 12.6, 14.5], 2.55, 2.75, '#3b2820'); // sàn ban công tầng 2
    l.box([2.8, 13.75, 12.6, 13.90], 2.75, 3.55, '#2b303a'); // lan can ban công
    quad(l, P(3.8, 2.8, 14.22), P(11.8, 2.8, 14.22), P(11.8, 5.4, 14.22), P(3.8, 5.4, 14.22), '#ffdfa8', { lit: '#fff4d6', bias: -.3 });
    sign(l, 'ALPINE CAFÉ', 7.8, 5.75, 14.1, .34, '#ffd166');
    // Cây thông Noel khổng lồ bên trái sân băng & dây đèn vàng giăng ngang
    drawXmasTree(l, -5.8, 15.6, 6.2);
    for (let k = -10; k <= 10; k += 1.5) {
      l.drawAt(P(k, 5.2 - Math.cos(k * .18) * .45, 10.5), q => {
        disk(l.context, q.x, q.y, q.ppm * .07, q.ppm * .07, '#ffe89e');
        glow(l.context, q.x, q.y, q.ppm * .45, 'rgba(255,220,130,.32)');
      });
    }
    for (const tx of [-12, -9.5, 13.5]) treeAt(l, tx, 17, 4.4);
  },
};
BOUNDS.iceRink = [];

// ── SET_XMAS_4: TRUNG TÂM THƯƠNG MẠI GIÁNG SINH (sảnh 2 tầng, cây thông 3 tầng, quầy đồ chơi & người tuyết khổng lồ để nấp) ──
SETS.xmasMall = {
  light: '#fff5e2',
  shell(l, s) {
    room(l, [-9, 1, 9, 16], 6.5, { floor: '#dfd6c8', floorLit: '#efe8dc', wall: '#efe6d8', side: '#e5dac8', ceil: '#f4f0e8', trim: '#9a7e5c', tileCol: '#d2c8b8', tiles: 1.0 });
    ceilingLights(l, [-5, 0, 5], [4, 9, 13], 6.5, '#fffaf0');
    const B = WALL.back(16), L = WALL.left(-9), R = WALL.right(9);
    // Hành lang tầng 2 & lan can kính chạy quanh sảnh trung tâm thương mại
    l.box([-9, 14.5, 9, 16], 3.1, 3.35, '#8a7258');
    onWall(l, B, -9, 3.35, 9, 4.35, '#b8dcf0', { alpha: .45 });
    onWall(l, B, -8.2, .15, -2.5, 2.75, '#2b4f8c'); wallText(l, B, 'TOY WONDERLAND', -5.35, 2.45, .24, '#ffd166');
    onWall(l, B, 2.5, .15, 8.2, 2.75, '#8f242c'); wallText(l, B, 'GIFT WRAP', 5.35, 2.45, .24, '#fff5d6');
    buntingOn(l, B, -8.6, 8.6, 5.8);
    drawXmasTree(l, 0, 12.8, 5.4);
  },
  props(l, s, t) {
    // Quầy gói quà & Người tuyết khổng lồ 3D bên trái (x=-2.4, z=6.2) để Bo & Cleo nấp sau!
    shadow(l, -2.4, 6.2, .95, .65, .20);
    l.drawAt(P(-2.4, 1.15, 6.2), q => {
      const c = l.context, r = q.ppm;
      disk(c, q.x, q.y + r * .55, r * .62, r * .52, '#f0f4f8');
      disk(c, q.x, q.y - r * .05, r * .46, r * .40, '#f5f8fc');
      disk(c, q.x, q.y - r * .52, r * .32, r * .30, '#ffffff');
      disk(c, q.x, q.y - r * .30, r * .36, r * .09, '#c8343a'); // khăn choàng đỏ người tuyết
      disk(c, q.x - r * .10, q.y - r * .56, r * .04, r * .04, '#1c202a');
      disk(c, q.x + r * .10, q.y - r * .56, r * .04, r * .04, '#1c202a');
      disk(c, q.x, q.y - r * .48, r * .08, r * .04, '#f08224'); // mũi cà rốt
    });
    // Kệ đồ chơi gấu bông bên phải
    l.box([3.2, 7.2, 6.2, 8.1], 0, 1.65, '#8a5a38');
    for (let k = 0; k < 4; k++) l.box([3.4 + k * .65, 7.3, 3.85 + k * .65, 7.9], .95, 1.45, ['#c87a48', '#e8c45e', '#d65d4f', '#5a8ad0'][k]);
  },
};
BOUNDS.xmasMall = [{ id: 'toyShelf', rect: [3.15, 7.15, 6.25, 8.15] }];

// ── SET_XMAS_5: TRẠM TÀU ĐIỆN ĐÊM TUYẾT TRANG TRÍ NOEL (sân ga, vạch vàng an toàn, đoàn tàu inox sọc đỏ, biển tuyến GRAND PINE EXPRESS) ──
SETS.subway = {
  light: '#e8f0ff',
  shell(l, s) {
    room(l, [-7, 1, 7, 12], 3.8, { floor: '#8d95a0', floorLit: '#a0a8b3', wall: '#d8dee6', side: '#cfd6e0', ceil: '#3a4250', trim: '#525b68', tileCol: '#818994', tiles: .8 });
    ceilingLights(l, [-4, 0, 4], [3.5, 7.5], 3.8, '#f0f8ff');
    // Vạch vàng cảnh báo mép sân ga
    quad(l, P(-7, .006, 7.4), P(7, .006, 7.4), P(7, .006, 7.85), P(-7, .006, 7.85), '#f2c12e', { bias: -.25 });
    // Biển tuyến tàu treo trần GRAND PINE EXPRESS
    l.box([-2.8, 5.8, 2.8, 6.05], 2.95, 3.45, '#1c2432');
    sign(l, 'GRAND PINE EXPRESS  •  11:15 PM', 0, 3.20, 5.75, .18, '#7dffb0');
    // Cột thép sân ga trang trí vòng nguyệt quế Noel
    for (const cx of [-4.5, 4.5]) {
      l.box([cx - .22, 5.2, cx + .22, 5.64], 0, 3.8, '#4a5568');
      l.drawAt(P(cx, 2.15, 5.15), q => { const r = q.ppm * .28; disk(l.context, q.x, q.y, r, r, '#24663f'); disk(l.context, q.x, q.y, r * .48, r * .48, '#4a5568'); disk(l.context, q.x, q.y - r * .72, r * .22, r * .16, '#c8343a'); });
    }
  },
  props(l, s, t) {
    // Đoàn tàu điện inox 3D dừng sát mép sân ga (z = 8.0..11.2) với cửa tàu mở ở chính giữa!
    l.box([-6.8, 8.1, -1.1, 11.2], .15, 3.05, '#c6ced8');
    l.box([1.1, 8.1, 6.8, 11.2], .15, 3.05, '#c6ced8');
    l.box([-6.8, 8.08, 6.8, 11.2], 2.65, 3.08, '#c8343a'); // sọc đỏ thân tàu
    l.box([-6.8, 8.08, -1.1, 8.14], 1.15, 1.38, '#2b4f8c');
    l.box([1.1, 8.08, 6.8, 8.14], 1.15, 1.38, '#2b4f8c');
    // Khoang trong sáng đèn vàng qua cửa tàu đang mở (-1.1..1.1)
    quad(l, P(-1.1, .2, 8.2), P(1.1, .2, 8.2), P(1.1, 2.65, 8.2), P(-1.1, 2.65, 8.2), '#fff1cf', { lit: '#ffffff', bias: -.2 });
    // Cửa sổ tàu sáng đèn dọc thân tàu
    for (const wx of [-5.2, -3.1, 3.1, 5.2]) quad(l, P(wx - .85, 1.45, 8.06), P(wx + .85, 1.45, 8.06), P(wx + .85, 2.45, 8.06), P(wx - .85, 2.45, 8.06), '#ffecc2', { bias: -.3 });
  },
};
BOUNDS.subway = [{ id: 'train', rect: [-7, 8.0, 7, 11.3] }];

// ── SET_XMAS_6: QUẢNG TRƯỜNG THÁP ĐỒNG HỒ NỬA ĐÊM (tháp đồng hồ đá cổ điển khổng lồ phát sáng 11:58→12:00, đèn đường tuyết phủ, pháo hoa tuyết vàng) ──
SETS.clockSquare = {
  outdoor: true, light: '#ffe6c4', sky: 'night',
  shell(l, s) {
    quad(l, P(-25, 0, 1), P(25, 0, 1), P(25, 0, 30), P(-25, 0, 30), '#c8d6e6', { lit: '#e4eef8' });
    quad(l, P(-8, .006, 2), P(8, .006, 2), P(8, .006, 18), P(-8, .006, 18), '#5e6878', { lit: '#747f92', bias: -.2 });
    // Tháp đồng hồ đá cổ điển khổng lồ ở trung tâm quảng trường (z = 16..20)
    l.box([-2.8, 16.2, 2.8, 20.2], 0, 10.5, '#6a6560');
    l.box([-3.1, 16.0, 3.1, 20.4], 4.8, 5.2, '#4e4945'); // gờ đá giữa tháp
    l.box([-3.2, 15.9, 3.2, 20.5], 10.2, 10.8, '#4e4945'); // gờ mái tháp
    // Mái chóp nhọn phủ tuyết của Tháp Đồng Hồ
    l.face([[-3.0, 10.8, 16.1], [3.0, 10.8, 16.1], [0, 14.5, 18.0]], '#2d465a');
    l.face([[-3.0, 10.8, 16.1], [0, 14.5, 18.0], [-.4, 10.8, 16.1]], '#e8f1fa', { alpha: .55 });
    // Mặt đồng hồ khổng lồ phát sáng vàng rực trên tháp!
    l.drawAt(P(0, 7.6, 16.0), q => {
      const c = l.context, R = q.ppm * 1.65;
      glow(c, q.x, q.y, R * 1.8, 'rgba(255,220,120,.38)');
      disk(c, q.x, q.y, R, R, '#2a2d36');
      disk(c, q.x, q.y, R * .88, R * .88, '#fff6d8');
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; disk(c, q.x + Math.cos(a) * R * .72, q.y + Math.sin(a) * R * .72, R * .05, R * .05, '#2b2d36'); }
      // Kim chỉ 11:58 hoặc đúng 12:00!
      const isMid = !!s.midnight;
      c.strokeStyle = '#1c1e26'; c.lineWidth = Math.max(2, R * .08); c.lineCap = 'round';
      c.beginPath();
      c.moveTo(q.x, q.y); c.lineTo(q.x, q.y - R * .52); // kim giờ sát 12
      c.moveTo(q.x, q.y); c.lineTo(q.x + (isMid ? 0 : -R * .14), q.y - R * .72); // kim phút
      c.stroke();
    });
    // Dãy nhà châu Âu hai bên quảng trường & đèn đường cổ điển phủ tuyết
    for (const [bx, col] of [[-11, '#784838'], [6.5, '#3d5a80']]) {
      l.box([bx, 15, bx + 5.2, 19], 0, 7.5, col);
      l.box([bx - .2, 14.8, bx + 5.4, 19.2], 7.4, 7.9, '#eaf2fa');
      for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) quad(l, P(bx + .8 + k * 2.1, 2.0 + r * 2.4, 14.96), P(bx + 2.2 + k * 2.1, 2.0 + r * 2.4, 14.96), P(bx + 2.2 + k * 2.1, 3.6 + r * 2.4, 14.96), P(bx + .8 + k * 2.1, 3.6 + r * 2.4, 14.96), '#ffe09e', { bias: -.3 });
    }
    for (const lx of [-6.2, 6.2]) {
      l.box([lx - .08, 10.5, lx + .08, 10.66], 0, 3.6, '#232832');
      l.drawAt(P(lx, 3.7, 10.58), q => { disk(l.context, q.x, q.y, q.ppm * .16, q.ppm * .16, '#fff2be'); glow(l.context, q.x, q.y, q.ppm * 1.2, 'rgba(255,220,130,.34)'); });
    }
    drawXmasTree(l, -5.2, 13.8, 4.4);
    drawXmasTree(l, 5.2, 13.8, 4.4);
  },
};
BOUNDS.clockSquare = [];

/* ───────────── draw entry points ───────────── */
const skyStops = { day: ['#5f93c9', '#a9cdec', '#e6f2f6'], sunset: ['#3a3f78', '#e98a5a', '#ffd39a'], rain: ['#4a5466', '#7a8698', '#a5b0bd'], night: ['#0b1630', '#26375a', '#4a5f80'] };
function skyFill(g, kind) {
  const st = skyStops[kind] ?? skyStops.day, grd = g.createLinearGradient(0, 0, 0, H);
  st.forEach((c, i) => grd.addColorStop(i * .5, c)); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  if (kind === 'sunset') glow(g, W * .72, H * .48, 420, 'rgba(255,190,120,.55)');
  if (kind === 'day') for (let k = 0; k < 6; k++) { const x = (k * 397) % W, y = 90 + (k * 131) % 220; disk(g, x, y, 120, 34, 'rgba(255,255,255,.75)'); disk(g, x + 60, y - 18, 80, 30, 'rgba(255,255,255,.8)'); }
}
const plateCache = new Map();
let livePlate = null;
export function drawSet(c, cam, cacheKey, key, s, blur = 0) {
  const set = SETS[key];
  let plate;
  if (cacheKey === null) {
    if (!livePlate || livePlate.width !== c.canvas.width || livePlate.height !== c.canvas.height) {
      livePlate = new OffscreenCanvas(c.canvas.width, c.canvas.height);
    }
    plate = livePlate;
    const g = plate.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.scale(plate.width / W, plate.width / W);
    if (set.outdoor) skyFill(g, s.rain ? 'rain' : s.sky ?? set.sky);
    else { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, W, H); }
    const l = layer(g, cam); set.shell(l, s); l.flush();
  } else {
    const variant = JSON.stringify([s.rain, s.sky, s.night, s.screen, s.doorsOpen, s.realSeats, s.screenTitle, s.screenSub]);
    const id = `${key}/${variant}/${cacheKey}/${c.canvas.width}`;
    plate = plateCache.get(id);
    if (!plate) {
      plate = new OffscreenCanvas(c.canvas.width, c.canvas.height);
      const g = plate.getContext('2d'); g.scale(plate.width / W, plate.width / W);
      if (set.outdoor) skyFill(g, s.rain ? 'rain' : s.sky ?? set.sky);
      else { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, W, H); }
      const l = layer(g, cam); set.shell(l, s); l.flush();
      plateCache.set(id, plate);
      if (plateCache.size > 24) plateCache.delete(plateCache.keys().next().value);
    }
  }
  if (blur > 0) { c.save(); c.filter = `blur(${blur}px)`; c.drawImage(plate, -12, -12, W + 24, H + 24); c.restore(); }
  else c.drawImage(plate, 0, 0, W, H);
}
export function drawPractical(l, key, s, t) { SETS[key].props?.(l, s, t); }
export const setLight = (key, s) => s.night ? '#9fb6ff' : s.sky === 'sunset' ? '#ffc78f' : s.rain ? '#c8d6ea' : SETS[key].light;
export function rain(c, t, energy = 1) {
  c.save(); c.strokeStyle = 'rgba(210,225,245,.55)'; c.lineWidth = 1.6;
  for (let i = 0; i < 260 * energy; i++) { const x = cyc(noise(i) * (W + 200) - t * 180, W + 200) - 100, y = cyc(noise(i + .5) * H + t * (900 + 500 * noise(i + 3)), H + 60) - 30, L = 18 + 22 * noise(i + 7);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - L * .18, y + L); c.stroke(); }
  c.restore();
}
