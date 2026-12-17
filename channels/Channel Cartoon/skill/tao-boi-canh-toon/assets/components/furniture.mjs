// Enhanced Indoor & Park Furniture Components (10 high-detail models) — 1:1 Bo & Cleo scale.
import { createKit } from '../core/toon.mjs'

// 21. Wooden Dining Table (mặt gỗ bo cạnh + khăn chạy bàn + đĩa sứ + bình hoa nhỏ)
export function createDiningTable(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'DiningTable'
 const wood = k.toon(opts.color || 'c48e5e', '825838', 'ebb888')
 const woodDark = k.toon('a06d44', '69422b', 'ca9466')
 const cloth = k.toon('faf4eb', 'cfc6be', 'ffffff')
 const vaseM = k.toon('94bfd8', '5b84a4', 'cae8fa')
 const W = opts.width || 2.55, D = opts.depth || 1.52, H = opts.height || 1.22

 k.roundBox(root, 0, H - .06, 0, W, .12, D, .04, wood, .018)
 k.box(root, 0, H - .17, 0, W - .28, .12, D - .26, woodDark, .014)
 // Decorative plank seam lines on tabletop
 for (const oz of [-.35, 0, .35]) k.box(root, 0, H + .002, oz, W - .14, .006, .014, woodDark, 0)
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  k.cyl(root, sx * (W / 2 - .18), (H - .12) / 2, sz * (D / 2 - .16), .068, .048, H - .12, woodDark, .015, 10)
 }
 // Table runner + ceramic vase with flower + 2 place plates
 k.box(root, 0, H + .008, 0, .62, .016, D + .04, cloth, .009)
 k.cyl(root, 0, H + .18, 0, .09, .13, .30, vaseM, .011, 14)
 k.cyl(root, 0, H + .36, 0, .06, .09, .08, vaseM, .009, 12)
 k.ball(root, 0, H + .48, 0, .14, .11, .14, k.toon('ffa8c8', 'cf6e94', 'ffd8e8'), .010, 10)
 for (const sx of [-.82, .82]) k.cyl(root, sx, H + .02, .22, .22, .16, .03, cloth, .009, 16)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'dining-table', name: 'Bàn ăn gỗ & bộ đĩa', category: 'furniture', height: H + .55 } }
}

// 22. School Desk (mặt gỗ bo cạnh + ngăn bàn + móc cặp + vở mở & bút chì)
export function createSchoolDesk(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SchoolDesk'
 const topM = k.toon('e0b57c', '9c744c', 'fae0a8')
 const steel = k.toon('6c758a', '42485c', '9aa4b8')
 const tray = k.toon('8e98ad', '5c647a', 'bcc4d6')
 const W = 1.50, D = .98, H = 1.20
 k.roundBox(root, 0, H - .04, 0, W, .08, D, .03, topM, .016)
 k.box(root, 0, H - .18, 0, W - .18, .18, D - .16, tray, .013)
 for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
   k.cyl(root, sx * (W / 2 - .12), (H - .08) / 2, sz * (D / 2 - .10), .038, .038, H - .08, steel, .011, 10)
   k.cyl(root, sx * (W / 2 - .12), .03, sz * (D / 2 - .10), .046, .046, .06, k.toon('363a48', '1e202c', '565c70'), .008, 10)
  }
  k.box(root, sx * (W / 2 - .12), .22, 0, .048, .048, D - .20, steel, .009)
 }
 k.box(root, 0, .24, -D / 2 + .10, W - .24, .045, .045, steel, .009) // back brace
 k.torus(root, W / 2 + .03, H - .18, 0, .06, .018, steel, .006, 10, k.pi)
 // Open notebook + yellow pencil on desk
 k.box(root, -.15, H + .018, .04, .54, .028, .38, k.toon('ffffff', 'd6d0dc', 'ffffff'), .008)
 k.box(root, -.15, H + .032, .04, .018, .01, .36, k.toon('9ca4b8', '646c80', 'cfd6e6'), 0)
 const pen = k.cyl(root, .32, H + .022, .08, .016, .016, .34, k.toon('ffd25a', 'c49626', 'ffeb9e'), .006, 8)
 pen.rotation.set(k.pi / 2, 0, .24)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'school-desk', name: 'Bàn học sinh & sách vở', category: 'furniture', height: H + .08 } }
}

// 23. Office Desk (hộc tủ 3 ngăn + PC phản quang + bàn phím + chuột + đèn bàn + cốc)
export function createOfficeDesk(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'OfficeDesk'
 const wood = k.toon('dec098', '9e805e', 'fae4c4')
 const bodyM = k.toon('dfd8ce', 'afa8b2', 'f4efe8')
 const drawerM = k.toon('ede8e0', 'bfb8c2', 'fbf8f2')
 const dark = k.toon('3e4456', '242836', '646c85')
 const screen = k.toon('8ed4f8', '5294cc', 'dcf4ff')
 const handle = k.toon('bcc4d4', '7e8699', 'eef2fa')
 const lampM = k.toon('e89c64', 'a86438', 'ffca98')
 const W = 2.50, D = 1.28, H = 1.22

 k.roundBox(root, 0, H - .05, 0, W, .10, D, .035, wood, .018)
 k.roundBox(root, W / 2 - .42, (H - .10) / 2, 0, .74, H - .10, D - .12, .03, bodyM, .016)
 for (let i = 0; i < 3; i++) {
  const dy = .22 + i * .34
  k.box(root, W / 2 - .42, dy, D / 2 - .04, .64, .27, .04, drawerM, .011)
  k.roundBox(root, W / 2 - .42, dy, D / 2, .24, .038, .042, .015, handle, .007)
 }
 for (const sz of [-1, 1]) k.box(root, -W / 2 + .12, (H - .10) / 2, sz * (D / 2 - .12), .08, H - .10, .08, dark, .013)
 k.box(root, -W / 2 + .12, .16, 0, .07, .07, D - .24, dark, .009)
 // Monitor with glass shine + keyboard + mouse + articulated desk lamp + coffee mug
 k.roundBox(root, -.15, H + .02, -.24, .38, .04, .24, .015, dark, .009)
 k.box(root, -.15, H + .20, -.26, .08, .32, .06, dark, .009)
 k.roundBox(root, -.15, H + .56, -.22, .98, .58, .06, .025, dark, .015)
 k.box(root, -.15, H + .56, -.185, .88, .48, .02, screen, 0)
 k.glassShine(root, -.15, H + .56, -.17, .82, .44)
 k.roundBox(root, -.18, H + .022, .20, .66, .032, .22, .012, dark, .009)
 k.ball(root, .32, H + .025, .20, .065, .032, .095, dark, .008, 10) // mouse
 // Desk lamp on left corner
 k.cyl(root, -.95, H + .03, -.25, .14, .16, .05, lampM, .009, 12)
 k.tube(root, [[-.95, H + .05, -.25], [-1.05, H + .42, -.28], [-.82, H + .68, -.18]], .024, handle, .007, 8)
 k.cone(root, -.78, H + .60, -.15, .16, .20, lampM, .011, 12).rotation.z = -.45
 // Coffee mug
 k.cyl(root, .52, H + .10, .18, .08, .075, .18, k.toon('ee866c', 'b05442', 'ffb49e'), .009, 12)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'office-desk', name: 'Bàn làm việc, PC & đèn bàn', category: 'furniture', height: 2.1 } }
}

// 24. Cafe Round Table (mặt đá cẩm thạch viền gỗ + tách cà phê + bánh sừng bò)
export function createCafeTable(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CafeTable'
 const topM = k.toon(opts.color || 'f8f2ea', 'cfc6bf', 'ffffff')
 const rimM = k.toon('d29c68', '8f6440', 'f2c694')
 const iron = k.toon('3c4254', '222534', '606880')
 const H = 1.22
 k.cyl(root, 0, H - .04, 0, .76, .74, .08, rimM, .016, 24)
 k.cyl(root, 0, H + .005, 0, .70, .70, .02, topM, 0, 24)
 k.cyl(root, 0, H / 2, 0, .072, .088, H - .08, iron, .015, 12)
 k.cyl(root, 0, .05, 0, .40, .48, .09, iron, .015, 18)
 k.cyl(root, 0, .11, 0, .16, .24, .06, iron, .012, 14)
 // Coffee cup with handle + plate with croissant
 k.cyl(root, .22, H + .03, .12, .14, .10, .024, topM, .007, 14)
 k.cyl(root, .22, H + .11, .12, .082, .066, .14, k.toon('ee9072', 'b05c44', 'ffbaa0'), .008, 12)
 k.torus(root, .31, H + .11, .12, .042, .014, k.toon('ee9072', 'b05c44', 'ffbaa0'), .005, 10)
 k.cyl(root, -.20, H + .025, -.08, .18, .14, .024, topM, .007, 14)
 k.ball(root, -.20, H + .07, -.08, .13, .06, .08, k.toon('e2a858', 'a6702c', 'ffd08a'), .008, 10)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'cafe-table', name: 'Bàn tròn quán café', category: 'furniture', height: 1.4 } }
}

// 25. Wooden Chair (mặt ngồi bo cạnh có đệm + tựa nan + thanh giằng chân)
export function createWoodenChair(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'WoodenChair'
 const wood = k.toon(opts.color || 'cf9662', '8c5e3c', 'f2c08e')
 const woodDark = k.toon('a87246', '6d462c', 'cf9868')
 const padM = k.toon('f4ece2', 'c9bfb8', 'ffffff')
 const seatY = .72
 k.roundBox(root, 0, seatY, 0, .80, .08, .78, .035, wood, .015)
 k.roundBox(root, 0, seatY + .055, .02, .68, .055, .64, .025, padM, .010)
 for (const sx of [-1, 1]) {
  k.cyl(root, sx * .32, seatY / 2, .30, .044, .035, seatY, woodDark, .012, 10)
  k.cyl(root, sx * .32, (seatY + .78) / 2, -.31, .044, .038, seatY + .78, woodDark, .013, 10)
  k.cyl(root, sx * .32, .26, 0, .024, .024, .60, woodDark, .008, 8).rotation.x = k.pi / 2
 }
 k.cyl(root, 0, .26, -.31, .024, .024, .62, woodDark, .008, 8).rotation.z = k.pi / 2
 k.roundBox(root, 0, seatY + .74, -.31, .76, .14, .07, .03, wood, .014)
 for (const ox of [-.18, 0, .18]) k.box(root, ox, seatY + .38, -.31, .075, .62, .045, wood, .010)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'wooden-chair', name: 'Ghế gỗ đệm tựa nan', category: 'furniture', height: 1.56 } }
}

// 26. School Chair (mặt & tựa gỗ bo cong + chân ống thép có nút cao su)
export function createSchoolChair(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SchoolChair'
 const wood = k.toon('e0b57c', '9c744c', 'fae0a8')
 const steel = k.toon('6c758a', '42485c', '9aa4b8')
 const seatY = .70
 k.roundBox(root, 0, seatY, 0, .74, .065, .70, .028, wood, .014)
 k.roundBox(root, 0, seatY + .52, -.32, .72, .28, .06, .025, wood, .014)
 for (const sx of [-1, 1]) {
  k.cyl(root, sx * .29, seatY / 2, .27, .032, .032, seatY, steel, .010, 10)
  k.cyl(root, sx * .29, (seatY + .55) / 2, -.29, .032, .032, seatY + .55, steel, .010, 10)
  k.cyl(root, sx * .29, .22, 0, .022, .022, .54, steel, .008, 8).rotation.x = k.pi / 2
 }
 k.applyOpts(root, opts)
 return { root, meta: { id: 'school-chair', name: 'Ghế học sinh', category: 'furniture', height: 1.38 } }
}

// 27. 3-Seat Cozy Sofa (đệm bo tròn mềm mại, nút trần tựa lưng, chăn len vắt tay vịn & 2 gối)
export function createSofa(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Sofa'
 const fabric = k.toon(opts.color || '7294bd', '48648c', '9ec0e6')
 const cushionM = k.toon(opts.cushion || '84a4cb', '55729c', 'aecdf0')
 const throwM = k.toon('f4dcc2', 'c4a88e', 'fff6eb')
 const pillowA = k.toon('f5a68a', 'bf6c54', 'ffd2be')
 const pillowB = k.toon('f8dc7c', 'c4a23e', 'fff2b5')
 const legM = k.toon('7c5640', '4c3226', 'a4785e')

 k.roundBox(root, 0, .34, 0, 3.38, .36, 1.34, .08, fabric, .020)
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(root, sx * 1.48, .09, sz * .50, .065, .048, .18, legM, .011, 10)
 k.roundBox(root, 0, .92, -.48, 3.28, .96, .36, .09, fabric, .022)
 for (const s of [-1, 1]) {
  k.roundBox(root, s * 1.56, .70, .02, .36, .72, 1.36, .11, fabric, .020)
 }
 for (let i = -1; i <= 1; i++) {
  k.roundBox(root, i * .94, .63, .12, .91, .25, 1.04, .08, cushionM, .016)
  k.roundBox(root, i * .94, 1.03, -.24, .89, .64, .28, .09, cushionM, .016)
  // Tufted fabric button on each backrest cushion
  k.ball(root, i * .94, 1.04, -.09, .045, .045, .025, fabric, .006, 8)
 }
 // Soft knitted throw blanket draped over right armrest
 k.roundBox(root, 1.56, .88, .12, .40, .42, .68, .06, throwM, .012)
 const p1 = k.ball(root, -1.16, .95, .04, .23, .27, .12, pillowA, .014, 12); p1.rotation.set(-.18, .35, .15)
 const p2 = k.ball(root, 1.12, .95, .04, .23, .27, .12, pillowB, .014, 12); p2.rotation.set(-.18, -.35, -.15)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'sofa', name: 'Ghế sofa 3 chỗ & chăn gối', category: 'furniture', height: 1.48 } }
}

// 28. Park Bench (nan gỗ bo cạnh + đinh tán đồng + tay vịn gang uốn cong)
export function createParkBench(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'ParkBench'
 const wood = k.toon(opts.color || 'c68956', '825536', 'ebb27e')
 const iron = k.toon('3a4254', '202534', '5e6880')
 const bolt = k.toon('e6c468', 'a88830', 'ffeb9e')
 const W = 2.68
 for (let i = 0; i < 3; i++) k.roundBox(root, 0, .70, -.22 + i * .22, W, .065, .18, .022, wood, .014)
 for (let i = 0; i < 2; i++) {
  const b = k.roundBox(root, 0, 1.04 + i * .24, -.36 - i * .06, W, .18, .065, .022, wood, .014)
  b.rotation.x = -.22
 }
 for (const s of [-1, 1]) {
  const x = s * (W / 2 - .24)
  k.box(root, x, .35, .24, .08, .70, .09, iron, .013)
  k.box(root, x, .35, -.28, .08, .70, .09, iron, .013)
  k.box(root, x, .68, -.02, .08, .09, .62, iron, .013)
  const post = k.box(root, x, 1.04, -.37, .08, .72, .08, iron, .013); post.rotation.x = -.22
  k.tube(root, [[x, .70, .28], [x, .98, .22], [x, .98, -.32]], .042, iron, .011, 10)
  for (let i = 0; i < 3; i++) k.ball(root, x, .74, -.22 + i * .22, .024, .015, .024, bolt, 0, 6)
 }
 k.applyOpts(root, opts)
 return { root, meta: { id: 'park-bench', name: 'Ghế băng công viên', category: 'furniture', height: 1.44 } }
}

// 29. Bookshelf (phào đỉnh, sách có gáy viền vàng, khung ảnh nhỏ & chậu cây trên nóc)
export function createBookshelf(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Bookshelf'
 const wood = k.toon('b57d52', '754c32', 'dba478')
 const backM = k.toon('91603f', '5c3926', 'b8825e')
 const W = 1.88, H = 2.88, D = .64
 k.box(root, 0, H / 2, -D / 2 + .03, W, H, .06, backM, .016)
 for (const s of [-1, 1]) k.box(root, s * (W / 2 - .045), H / 2, 0, .09, H, D, wood, .016)
 for (let i = 0; i < 5; i++) k.box(root, 0, .06 + i * .68, 0, W, .08, D, wood, .015)
 k.roundBox(root, 0, H + .04, .02, W + .12, .10, D + .10, .03, wood, .016) // crown molding
 const bookCols = ['df6e6a', '629cd4', '6eb872', 'f2c464', 'a27cc4', 'ee8e62', '56ada6']
 const rand = k.rng(opts.seed || 9)
 for (let shelf = 0; shelf < 4; shelf++) {
  let bx = -W / 2 + .18
  const by = .10 + shelf * .68
  while (bx < W / 2 - .22) {
   const bw = .09 + rand() * .07
   const bh = .36 + rand() * .18
   const col = bookCols[Math.floor(rand() * bookCols.length)]
   const bk = k.roundBox(root, bx + bw / 2, by + bh / 2, .02, bw, bh, .40, .015, k.tone(col), .009)
   if (rand() > .84) { bk.rotation.z = -.18; bx += .08 }
   bx += bw + .018
  }
 }
 // Top potted plant + mini framed photo
 k.cyl(root, .52, H + .20, 0, .16, .12, .24, k.toon('de825e', '9a5238', 'faa886'), .011, 12)
 k.ball(root, .52, H + .42, 0, .24, .22, .22, k.toon('62b668', '3a7846', '92e490'), .013, 12)
 k.box(root, -.42, H + .26, .04, .34, .40, .06, k.toon('f4ece0', 'c9bfb6', 'ffffff'), .010).rotation.y = .22
 k.box(root, -.41, H + .26, .07, .24, .30, .02, k.toon('94ccf0', '5890c2', 'd6f0ff'), 0).rotation.y = .22
 k.applyOpts(root, opts)
 return { root, meta: { id: 'bookshelf', name: 'Tủ sách 4 tầng & phụ kiện', category: 'furniture', height: 3.45 } }
}

// 30. Cozy Bed (đầu giường nan gỗ + đệm dày bo tròn + chăn chần gập + 2 gối êm)
export function createBed(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Bed'
 const wood = k.toon('b68056', '784f34', 'dba67c')
 const sheet = k.toon('fcf8f4', 'd4ced4', 'ffffff')
 const blanket = k.toon(opts.color || '84a6d8', '5472a4', 'b2cef8')
 const pillow = k.toon('fffbf5', 'd8d0cc', 'ffffff')
 const W = 2.48, L = 3.28

 k.roundBox(root, 0, .42, 0, W, .28, L, .05, wood, .020)
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(root, sx * (W / 2 - .08), .15, sz * (L / 2 - .08), .14, .30, .14, wood, .014)
 // Slatted wooden headboard
 for (const sx of [-1, 1]) k.roundBox(root, sx * (W / 2 - .06), .96, -L / 2 + .07, .16, 1.56, .16, .04, wood, .018)
 k.roundBox(root, 0, 1.66, -L / 2 + .07, W + .08, .18, .16, .04, wood, .018)
 for (let i = -3; i <= 3; i++) k.box(root, i * .30, 1.12, -L / 2 + .07, .12, .92, .08, wood, .011)
 k.roundBox(root, 0, .58, L / 2 - .07, W + .04, .62, .12, .04, wood, .018)
 // Plush rounded mattress, quilted blanket & pillows
 k.roundBox(root, 0, .70, 0, W - .14, .32, L - .20, .09, sheet, .018)
 k.roundBox(root, 0, .77, .44, W - .04, .35, L * .66, .10, blanket, .020)
 k.roundBox(root, 0, .95, -.52, W - .02, .14, .30, .06, sheet, .014)
 for (const s of [-1, 1]) k.ball(root, s * .56, 1.00, -L / 2 + .52, .48, .19, .33, pillow, .015, 14)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'bed', name: 'Giường ngủ gỗ nan', category: 'furniture', height: 1.78 } }
}
