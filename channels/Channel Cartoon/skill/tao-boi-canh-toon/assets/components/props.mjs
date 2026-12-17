// Enhanced Street, School & Everyday Props Components (12 detailed pastel toon models).
import { createKit } from '../core/toon.mjs'

// 46. Street Lamp (chân đế gờ cổ điển, chao đèn kính sáng ấm + giỏ hoa treo bên thân cột)
export function createStreetLamp(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'StreetLamp'
 const iron = k.toon('3d4458', '232836', '626b85')
 const glow = k.toon('fff6c8', 'e6cf7a', 'ffffff')
 k.cyl(root, 0, .24, 0, .22, .34, .48, iron, .016, 12)
 k.cyl(root, 0, .54, 0, .15, .22, .16, iron, .014, 12)
 k.cyl(root, 0, 2.85, 0, .09, .14, 4.65, iron, .016, 10)
 // Hanging flower basket bracket midway up the pole
 k.box(root, -.32, 3.65, 0, .56, .06, .06, iron, .009)
 k.cyl(root, -.52, 3.42, 0, .20, .14, .18, k.toon('c88e5a', '855836', 'ebb684'), .010, 12)
 k.ball(root, -.52, 3.55, 0, .24, .16, .24, k.toon('64b86a', '3b7846', '92e494'), .010, 10)
 k.ball(root, -.44, 3.62, .14, .08, .08, .08, k.toon('ffa6c6', 'cf6c92', 'ffd6e8'), .006, 8)
 // Curved arm + glass lantern with finial
 k.tube(root, [[0, 4.95, 0], [.25, 5.45, 0], [.88, 5.55, 0], [1.18, 5.25, 0]], .062, iron, .013, 12)
 k.cone(root, 1.18, 5.24, 0, .38, .26, iron, .015, 12)
 k.ball(root, 1.18, 5.40, 0, .07, .09, .07, iron, .008, 8)
 k.cyl(root, 1.18, 4.94, 0, .24, .18, .38, glow, .013, 8)
 k.cyl(root, 1.18, 4.72, 0, .20, .14, .08, iron, .010, 8)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'street-lamp', name: 'Đèn đường & giỏ hoa treo', category: 'props', height: 5.7 } }
}

// 47. Animated Traffic Light (đèn 3 màu tự chuyển + hộp đèn người đi bộ phía dưới)
export function createTrafficLight(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TrafficLight'
 const pole = k.toon('586075', '353a4d', '848ea6')
 const housing = k.toon('363b4a', '1e202c', '585e75')
 const rOn = k.basic('ff5a62', 1, true), rOff = k.basic('56282e', 1, true)
 const yOn = k.basic('ffdc5c', 1, true), yOff = k.basic('584a22', 1, true)
 const gOn = k.basic('58e88c', 1, true), gOff = k.basic('224d34', 1, true)

 k.cyl(root, 0, .20, 0, .22, .30, .40, pole, .016, 12)
 k.cyl(root, 0, 2.55, 0, .10, .12, 4.45, pole, .016, 10)
 k.box(root, .72, 4.65, 0, 1.55, .14, .14, pole, .014)
 k.roundBox(root, 1.30, 4.25, 0, .50, 1.26, .44, .06, housing, .018)
 const lRed = k.ball(root, 1.30, 4.60, .23, .13, .13, .06, rOn, .007, 12)
 const lYel = k.ball(root, 1.30, 4.25, .23, .13, .13, .06, yOff, .007, 12)
 const lGrn = k.ball(root, 1.30, 3.90, .23, .13, .13, .06, gOff, .007, 12)
 for (const ly of [4.68, 4.33, 3.98]) k.box(root, 1.30, ly, .31, .30, .04, .16, housing, .007)
 // Pedestrian walk/stop box lower on the pole
 k.roundBox(root, .22, 2.65, 0, .34, .48, .28, .04, housing, .012)
 const pedL = k.box(root, .22, 2.65, .15, .22, .34, .03, gOn, 0)
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   const ph = (t * .35) % 3
   lRed.material = ph < 1.2 ? rOn : rOff
   lYel.material = ph >= 1.2 && ph < 1.7 ? yOn : yOff
   lGrn.material = ph >= 1.7 ? gOn : gOff
   pedL.material = ph < 1.2 ? gOn : rOn
  },
  meta: { id: 'traffic-light', name: 'Cột đèn giao thông & đi bộ', category: 'props', height: 5.0 },
 }
}

// 48. Vending Machine (biển sáng đỉnh, 3 kệ lon nước có nhãn trắng, khe xu & nắp lấy đồ)
export function createVendingMachine(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'VendingMachine'
 const bodyM = k.toon(opts.color || 'e26e6c', 'a24244', 'ffa29e')
 const glass = k.toon('e2f5ff', 'a8d0ec', 'ffffff')
 const dark = k.toon('363a4a', '1e202c', '585e75')
 const white = k.toon('fffdf9', 'd4ced4', 'ffffff')
 const W = 1.68, H = 2.98, D = 1.12
 k.roundBox(root, 0, H / 2, 0, W, H, D, .08, bodyM, .022)
 // Illuminated top header strip
 k.roundBox(root, 0, H - .22, D / 2 + .02, W - .20, .24, .06, .04, white, .010)
 // Display window with anime shine + 3 shelves of labeled drink cans + price buttons
 k.box(root, -.14, 1.90, D / 2 + .01, 1.12, 1.44, .06, glass, .012)
 k.glassShine(root, -.14, 1.90, D / 2 + .07, .98, 1.28)
 const canCols = ['f07878', '74c4f5', '7ed47e', 'ffda6e', 'be94f0']
 for (let r = 0; r < 3; r++) {
  const sy = 1.38 + r * .46
  k.box(root, -.14, sy - .08, D / 2 + .04, 1.04, .04, .06, dark, 0)
  for (let c = 0; c < 5; c++) {
   const cx = -.54 + c * .20
   k.cyl(root, cx, sy + .04, D / 2 + .05, .062, .062, .18, k.tone(canCols[(r * 2 + c) % canCols.length]), .007, 10)
   k.box(root, cx, sy - .12, D / 2 + .05, .09, .035, .02, white, 0) // selection button
  }
 }
 k.roundBox(root, .60, 1.80, D / 2 + .02, .26, .76, .06, .03, dark, .009)
 k.box(root, .60, 1.98, D / 2 + .06, .14, .10, .02, k.toon('84d6ff', '4892cc', 'daf4ff'), 0) // LED screen
 k.roundBox(root, 0, .56, D / 2 + .02, 1.30, .44, .08, .05, dark, .012)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'vending-machine', name: 'Máy bán nước tự động', category: 'props', height: H } }
}

// 49. Mailbox (hòm thư bo tròn có cờ báo, tay nắm & khe thư)
export function createMailbox(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Mailbox'
 const boxM = k.toon(opts.color || 'e26e68', '9e403e', 'ffa09a')
 const postM = k.toon('7c5842', '4c3226', 'a67c60')
 const flagM = k.toon('ffe06e', 'c49e2c', 'fff4b2')
 k.cyl(root, 0, .82, 0, .09, .11, 1.64, postM, .014, 10)
 k.box(root, 0, 1.60, 0, .60, .08, .92, postM, .012) // support plank
 k.box(root, 0, 1.82, 0, .52, .36, .84, boxM, .016)
 k.cyl(root, 0, 2.00, 0, .26, .26, .84, boxM, .016, 14).rotation.x = k.pi / 2
 k.box(root, 0, 1.88, .44, .44, .30, .04, k.toon('f4ece2', 'c9bfb6', 'ffffff'), .009) // front door flap
 k.ball(root, 0, 1.94, .48, .04, .04, .04, flagM, .005, 8)
 k.box(root, .29, 2.04, .12, .04, .30, .08, flagM, .008)
 k.box(root, .29, 2.16, .20, .04, .12, .16, flagM, .008)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'mailbox', name: 'Hòm thư sân nhà', category: 'props', height: 2.3 } }
}

// 50. Public Trash Bin (thùng rác bo cạnh có đai viền & nắp vòm)
export function createTrashBin(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TrashBin'
 const binM = k.toon(opts.color || '54967d', '326454', '82c4aa')
 const bandM = k.toon('f4f0e8', 'c9c3be', 'ffffff')
 const dark = k.toon('363a4a', '1e202c', '585e75')
 k.cyl(root, 0, .66, 0, .40, .34, 1.32, binM, .018, 16)
 k.cyl(root, 0, .96, 0, .405, .39, .14, bandM, .008, 16)
 k.ball(root, 0, 1.32, 0, .42, .32, .42, binM, .018, 16)
 k.roundBox(root, 0, 1.40, .35, .44, .22, .14, .04, dark, .011)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'trash-bin', name: 'Thùng rác công cộng', category: 'props', height: 1.65 } }
}

// 51. Fence Section (hàng rào gỗ trắng chóp nhọn có mũ trụ)
export function createFenceSection(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'FenceSection'
 const wood = k.toon(opts.color || 'faf6f0', 'd2ccc8', 'ffffff')
 const len = opts.length || 3.2
 const count = Math.max(4, Math.round(len / .44))
 for (const s of [-1, 1]) {
  k.box(root, s * (len / 2), .72, 0, .18, 1.44, .18, wood, .015)
  k.box(root, s * (len / 2), 1.48, 0, .24, .08, .24, wood, .012) // post cap
 }
 for (const ry of [.42, 1.02]) k.box(root, 0, ry, -.05, len, .12, .08, wood, .012)
 for (let i = 0; i < count; i++) {
  const x = -len / 2 + .26 + (i / (count - 1)) * (len - .52)
  k.box(root, x, .66, .04, .16, 1.18, .06, wood, .011)
  k.cone(root, x, 1.32, .04, .11, .16, wood, .009, 4).rotation.y = k.pi / 4
 }
 k.applyOpts(root, opts)
 return { root, meta: { id: 'fence-section', name: 'Hàng rào gỗ trắng', category: 'props', height: 1.52 } }
}

// 52. Wooden Cargo Crate (thùng gỗ ván ghép có thanh nẹp chéo & đinh góc)
export function createWoodCrate(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'WoodCrate'
 const woodA = k.toon('d6a46c', '926840', 'f8cc96')
 const woodB = k.toon('b88652', '7a5434', 'deb07c')
 const nailM = k.toon('4a5064', '2a2e3e', '767e96')
 const s = opts.size || 1.25
 k.roundBox(root, 0, s / 2, 0, s, s, s, .04, woodA, .020)
 for (const fz of [-1, 1]) {
  for (const dy of [-1, 1]) k.box(root, 0, s / 2 + dy * (s / 2 - .07), fz * (s / 2 + .02), s + .04, .14, .06, woodB, .010)
  for (const dx of [-1, 1]) k.box(root, dx * (s / 2 - .07), s / 2, fz * (s / 2 + .02), .14, s, .06, woodB, .010)
  const diag = k.box(root, 0, s / 2, fz * (s / 2 + .02), s * 1.15, .12, .05, woodB, .009)
  diag.rotation.z = fz * k.pi / 4
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) k.ball(root, dx * (s / 2 - .08), s / 2 + dy * (s / 2 - .08), fz * (s / 2 + .055), .024, .024, .015, nailM, 0, 6)
 }
 k.applyOpts(root, opts)
 return { root, meta: { id: 'wood-crate', name: 'Thùng gỗ kiện hàng', category: 'props', height: s } }
}

// 53. Indoor Potted Plant (chậu gốm viền men + 8 lá trầu bà to xanh mướt)
export function createPottedPlant(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'PottedPlant'
 const potM = k.toon('de8862', '9a563c', 'fab28e')
 const rimM = k.toon('f4ece2', 'c9bfb6', 'ffffff')
 const soilM = k.toon('5c4236', '36241d', '826252')
 const leafM = k.toon('5eb268', '387448', '8ee294')
 k.cyl(root, 0, .38, 0, .38, .26, .76, potM, .016, 16)
 k.cyl(root, 0, .74, 0, .43, .41, .14, rimM, .014, 16)
 k.cyl(root, 0, .76, 0, .36, .36, .06, soilM, 0, 14)
 for (let i = 0; i < 8; i++) {
  const a = (i / 8) * k.pi * 2
  const stem = k.group(root, 0, .76, 0); stem.rotation.y = a
  const h = .76 + (i % 3) * .18
  k.branch(stem, [[0, 0, 0], [.18, h * .55, 0], [.44, h, 0]], .030, .014, leafM, .008, 5, 6)
  const lf = k.ball(stem, .52, h + .06, 0, .28, .048, .20, leafM, .011, 10)
  lf.rotation.z = -.35
 }
 k.applyOpts(root, opts)
 return { root, meta: { id: 'potted-plant', name: 'Chậu cây cảnh nội thất', category: 'props', height: 1.9 } }
}

// 54. School Backpack (ba lô bo mềm, khóa kéo đồng, huy hiệu sao & bình nước bên hông!)
export function createBackpack(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Backpack'
 const bagM = k.toon(opts.color || '6490cc', '3c5e94', '94bcf2')
 const pocketM = k.toon(opts.accent || 'f29c64', 'b86838', 'ffc698')
 const strapM = k.toon('3a3e52', '202332', '5e6480')
 const goldM = k.toon('ffe06e', 'c49e2c', 'fff4b2')
 k.roundBox(root, 0, .58, 0, .70, .96, .40, .14, bagM, .016)
 k.roundBox(root, 0, .36, .24, .54, .42, .16, .06, pocketM, .013)
 // Brass zipper + cute star enamel pin
 k.box(root, 0, .52, .325, .44, .03, .02, goldM, 0)
 k.ball(root, -.14, .76, .21, .06, .06, .025, goldM, .006, 8)
 // Side water bottle tucked in side pocket
 k.cyl(root, .40, .36, 0, .09, .09, .36, k.toon('94d8f8', '5496cc', 'dcf4ff'), .008, 10)
 k.cyl(root, .40, .56, 0, .065, .065, .06, strapM, .006, 10)
 k.torus(root, 0, 1.12, -.02, .11, .026, strapM, .007, 12, k.pi)
 for (const s of [-1, 1]) k.tube(root, [[s * .20, .90, -.19], [s * .24, .54, -.32], [s * .22, .16, -.19]], .045, strapM, .008, 8)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'backpack', name: 'Ba lô học sinh & bình nước', category: 'props', height: 1.35 } }
}

// 55. Takeaway Boba / Coffee Cup (trân châu dưới đáy, đai giấy gân, nắp vòm & ống hút)
export function createCoffeeCup(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CoffeeCup'
 const cupM = k.toon(opts.color || 'f6e4cc', 'cab49a', 'ffffff')
 const sleeveM = k.toon('c6845a', '855236', 'eba87e')
 const lidM = k.toon('fffdf9', 'd6d0d6', 'ffffff')
 const strawM = k.toon('f0748c', 'b24660', 'ffa6b8')
 const bobaM = k.toon('382a30', '1c1418', '5c4850')
 k.cyl(root, 0, .42, 0, .28, .20, .84, cupM, .015, 16)
 k.cyl(root, 0, .44, 0, .262, .232, .30, sleeveM, .011, 16)
 // Cute boba pearls peeking near the bottom
 for (let i = 0; i < 6; i++) {
  const a = (i / 6) * k.pi * 2
  k.ball(root, Math.cos(a) * .17, .10, Math.sin(a) * .17, .048, .048, .048, bobaM, 0, 8)
 }
 k.cyl(root, 0, .86, 0, .31, .30, .09, lidM, .013, 16)
 k.ball(root, 0, .90, 0, .28, .18, .28, lidM, .013, 14)
 const straw = k.cyl(root, .06, 1.16, 0, .034, .034, .48, strawM, .008, 10)
 straw.rotation.z = -.18
 k.applyOpts(root, opts)
 return { root, meta: { id: 'coffee-cup', name: 'Ly trà sữa trân châu', category: 'props', height: 1.4 } }
}

// 56. Smartphone (khung bo tròn, màn hình icon app đầy màu, cụm 3 camera sau)
export function createSmartphone(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Smartphone'
 const caseM = k.toon(opts.color || '3a4054', '202434', '606882')
 const screenM = k.toon('94d6ff', '5696cf', 'dcf4ff')
 k.roundBox(root, 0, .62, 0, .64, 1.20, .09, .06, caseM, .013)
 k.box(root, 0, .62, .048, .54, 1.06, .015, screenM, 0)
 k.glassShine(root, 0, .62, .06, .46, .92)
 // Colorful mini app icon tiles on screen
 const icCols = ['ff8ca8', 'ffd46e', '7ed88c', 'a894f5', 'ff9e74', '6ec8f5']
 for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
  k.box(root, -.15 + c * .15, .86 - r * .16, .058, .10, .10, .01, k.tone(icCols[r * 3 + c]), 0)
 }
 // Back triple-camera island
 k.roundBox(root, -.14, .94, -.05, .22, .26, .03, .03, k.toon('262a3a', '141620', '444a62'), .006)
 for (const [cx, cy] of [[-.18, .99], [-.10, .99], [-.14, .90]]) k.cyl(root, cx, cy, -.068, .035, .035, .02, k.basic('161824', 1, true), 0, 10).rotation.x = k.pi / 2
 k.applyOpts(root, opts)
 return { root, meta: { id: 'smartphone', name: 'Điện thoại thông minh', category: 'props', height: 1.22 } }
}

// 57. Road Signpost (biển báo STOP có chữ nổi & đế cột bê tông)
export function createSignpost(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Signpost'
 const pole = k.toon('98a0b4', '5e647a', 'cad0e0')
 const signM = k.toon(opts.color || 'e26464', 'a2383c', 'ff9894')
 const rimM = k.toon('fcf9f4', 'd4ced4', 'ffffff')
 k.cyl(root, 0, .12, 0, .18, .22, .24, k.toon('c2c4d0', '888b9e', 'eceef5'), .012, 10)
 k.cyl(root, 0, 1.55, 0, .065, .075, 3.10, pole, .013, 10)
 const board = k.cyl(root, 0, 2.95, .08, .58, .58, .07, rimM, .015, 8)
 board.rotation.x = k.pi / 2; board.rotation.y = k.pi / 8
 const inner = k.cyl(root, 0, 2.95, .10, .50, .50, .05, signM, 0, 8)
 inner.rotation.x = k.pi / 2; inner.rotation.y = k.pi / 8
 k.box(root, 0, 2.95, .135, .58, .12, .02, rimM, 0) // crisp white stop bar graphic
 k.applyOpts(root, opts)
 return { root, meta: { id: 'signpost', name: 'Biển báo giao thông', category: 'props', height: 3.58 } }
}
