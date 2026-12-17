// Enhanced Architecture & Modular City Components (8 studio-grade pastel toon models).
// Features: diagonal anime glass shine, shutters, rafters, firewood, cafe chalkboard, AC units,
// waving school flag, park stone fountain, outdoor cafe tables & soft pastel daylight palette!
import { createKit } from '../core/toon.mjs'
import { createOakTree, createPineTree, createSakuraTree, createBush, createFlowerBed, createMountainRange } from './nature.mjs'
import { createCloud, createSmokePlume, createWaterPond } from './fx.mjs'
import { createParkBench, createCafeTable } from './furniture.mjs'
import { createSedanCar, createSUVCar, createCityBus, createBicycle, createScooter } from './vehicles.mjs'
import { createStreetLamp, createTrafficLight, createVendingMachine, createFenceSection, createMailbox } from './props.mjs'

function addWindow(k, parent, x, y, z, w, h, frameM, glassM, rotY = 0, opts = {}) {
 const g = k.group(parent, x, y, z); g.rotation.y = rotY
 k.box(g, 0, 0, 0, w + .18, h + .18, .14, frameM, .013)
 k.box(g, 0, 0, .04, w, h, .06, glassM, 0)
 k.glassShine(g, 0, 0, .08, w * .85, h * .82)
 k.box(g, 0, 0, .085, .07, h, .04, frameM, 0)
 k.box(g, 0, 0, .085, w, .07, .04, frameM, 0)
 k.roundBox(g, 0, -h / 2 - .08, .10, w + .30, .12, .22, .03, frameM, .011)
 if (opts.shutters) {
  const shM = opts.shutters
  for (const s of [-1, 1]) k.box(g, s * (w / 2 + .26), 0, .05, .30, h + .10, .07, shM, .010)
 }
 if (opts.flowers) {
  k.roundBox(g, 0, -h / 2 - .24, .18, w + .10, .24, .28, .04, k.toon('c48a5c', '825536', 'ebb484'), .011)
  const bushM = k.toon('62b668', '3a7846', '92e492')
  const flM = k.toon('ffa6c8', 'cf6c94', 'ffd6e8')
  for (let i = -1; i <= 1; i++) {
   k.ball(g, i * (w * .30), -h / 2 - .08, .18, .18, .14, .16, bushM, .008, 8)
   k.ball(g, i * (w * .30) + .05, -h / 2 - .02, .24, .065, .065, .065, flM, .005, 6)
  }
 }
 return g
}

// 38. Wooden Log Cabin (thanh gỗ tròn, hiên lan can, đèn lồng ấm, đống củi xếp, cửa chớp, ống khói bay khói)
export function createWoodCabin(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'WoodCabin'
 const logA = k.toon('ab7650', '6c462e', 'd69f76')
 const logB = k.toon('946442', '5c3926', 'be8c66')
 const roofM = k.toon('845042', '522c26', 'b07462')
 const stone = k.toon('9aa0b4', '60647e', 'cfd3e2')
 const frameM = k.toon('faf4eb', 'cfc6be', 'ffffff')
 const glassM = k.toon('ffedb0', 'd9b664', 'fff9df')
 const doorM = k.toon('6c4632', '3e251c', '96684d')
 const W = 6.2, D = 5.4, H = 3.8

 k.roundBox(root, 0, .28, .55, W + .6, .56, D + 1.8, .08, stone, .026)
 for (let i = 0; i < 8; i++) {
  const ly = .78 + i * .42
  const m = i % 2 ? logA : logB
  for (const sz of [-1, 1]) k.cyl(root, 0, ly, sz * (D / 2 - .15), .21, .21, W + .65, m, .016, 10).rotation.z = k.pi / 2
  for (const sx of [-1, 1]) k.cyl(root, sx * (W / 2 - .15), ly + .14, 0, .21, .21, D + .65, m, .016, 10).rotation.x = k.pi / 2
 }
 k.box(root, 0, .56 + H / 2, 0, W - .25, H, D - .25, logB, 0)
 // Pitched roof + ridge cap beam
 k.gableRoof(root, 0, .56 + H, .25, W + 1.45, 2.68, D + 2.55, roofM, .030)
 k.cyl(root, 0, .56 + H + 2.68, .25, .14, .14, D + 2.65, logA, .014, 10).rotation.x = k.pi / 2
 // Porch columns, handrails, steps, hanging porch lantern & stacked firewood!
 for (const sx of [-1, 1]) k.cyl(root, sx * (W / 2 - .2), 2.45, D / 2 + 1.15, .14, .16, 3.85, logA, .016, 10)
 k.box(root, 1.85, 1.38, D / 2 + 1.15, 2.1, .10, .10, logA, .012) // right porch rail
 for (let r = 0; r < 4; r++) k.cyl(root, 1.05 + r * .52, .96, D / 2 + 1.15, .05, .05, .82, logB, .009, 6)
 k.roundBox(root, -.95, .14, D / 2 + 1.65, 2.1, .28, .64, .05, logA, .015)
 // Stacked firewood pile on right porch
 for (let row = 0; row < 3; row++) for (let col = 0; col < 4 - row; col++) {
  k.cyl(root, 1.35 + col * .26 + row * .13, .68 + row * .20, D / 2 + .42, .10, .10, .62, row % 2 ? logA : logB, .009, 8).rotation.x = k.pi / 2
 }
 // Warm door + hanging glowing lantern + shuttered windows
 k.roundBox(root, -.95, 2.02, D / 2 + .06, 1.45, 2.88, .18, .05, doorM, .016)
 k.ball(root, -.42, 2.00, D / 2 + .20, .09, .09, .09, k.toon('f4ca58', 'ba9024', 'ffec98'), .007, 10)
 k.ball(root, .08, 3.12, D / 2 + .32, .14, .20, .14, glassM, .010, 10) // porch lantern
 addWindow(k, root, 1.45, 2.35, D / 2 + .06, 1.32, 1.32, frameM, glassM, 0, { shutters: doorM, flowers: true })
 addWindow(k, root, W / 2 + .06, 2.35, 0, 1.35, 1.35, frameM, glassM, k.pi / 2, { shutters: doorM })
 // Stone chimney with rim cap + animated smoke
 k.box(root, 2.15, 5.2, -.85, 1.05, 3.4, 1.05, stone, .022)
 k.box(root, 2.15, 6.92, -.85, 1.24, .18, 1.24, stone, .014)
 const smoke = createSmokePlume(T, { ...opts, scale: .85, meterScale: false, position: undefined, rotationY: undefined })
 smoke.root.position.set(2.15, 7.05, -.85)
 root.add(smoke.root)

 k.applyOpts(root, opts)
 return {
  root,
  update(t) { smoke.update(t) },
  meta: { id: 'wood-cabin', name: 'Nhà gỗ ống khói & củi xếp', category: 'buildings', height: 7.6 },
 }
}

// 39. Modern Suburban House (tường 2 tông, cửa chớp, cửa sổ áp mái tròn, hiên cột, thảm chào & ống nước mưa)
export function createSuburbanHouse(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SuburbanHouse'
 const wall = k.toon(opts.wall || 'faf3eb', 'd4cbc8', 'ffffff')
 const wallLower = k.toon(opts.lower || 'dce6f0', 'a8b8cc', 'f6faff')
 const roofM = k.toon(opts.roof || 'd46c5e', '96423c', 'f4988a')
 const shutterM = k.toon('6486ad', '3c587a', '92b4db')
 const trimM = k.toon('ffffff', 'd6d2de', 'ffffff')
 const glass = k.toon('94d4f5', '5692c4', 'e2f6ff')
 const doorM = k.toon('6288b8', '3a5a85', '8eb4e4')
 const stone = k.toon('a0a4b6', '686c84', 'cfd3e2')
 const W = 7.4, D = 6.2, H1 = 3.9, H2 = 3.2

 k.roundBox(root, 0, .24, 0, W + .32, .48, D + .32, .06, stone, .024)
 k.box(root, 0, .48 + H1 / 2, 0, W, H1, D, wallLower, .028)
 k.box(root, 0, .48 + H1 + H2 / 2, 0, W, H2, D, wall, .028)
 k.box(root, 0, .48 + H1, 0, W + .24, .22, D + .24, trimM, .014)
 // Main pitched roof + ridge beam + attic round window + brick chimney
 k.gableRoof(root, 0, .48 + H1 + H2, 0, W + 1.15, 2.88, D + 1.05, roofM, .032)
 k.cyl(root, 0, .48 + H1 + H2 + 2.88, 0, .14, .14, D + 1.15, trimM, .012, 10).rotation.x = k.pi / 2
 k.cyl(root, 0, .48 + H1 + H2 + 1.35, D / 2 + .54, .52, .52, .12, trimM, .012, 16).rotation.x = k.pi / 2
 k.cyl(root, 0, .48 + H1 + H2 + 1.35, D / 2 + .58, .40, .40, .06, glass, 0, 16).rotation.x = k.pi / 2
 k.box(root, -2.35, .48 + H1 + H2 + 1.65, -1.2, .92, 2.4, .92, k.toon('c67262', '8a443c', 'ec9c8c'), .020)
 k.box(root, -2.35, .48 + H1 + H2 + 2.88, -1.2, 1.08, .16, 1.08, stone, .014)
 // Rain gutter downspout along right front corner
 k.cyl(root, W / 2 + .12, 3.9, D / 2 + .06, .08, .08, 7.1, trimM, .010, 8)
 // Front door + welcome mat + porch awning with columns + glowing lantern
 k.roundBox(root, -1.55, 1.98, D / 2 + .06, 1.48, 2.95, .16, .05, doorM, .016)
 k.box(root, -1.55, 2.48, D / 2 + .14, .82, .75, .04, glass, 0)
 k.box(root, -1.55, 3.72, D / 2 + .68, 2.45, .18, 1.35, roofM, .016).rotation.x = .18
 for (const px of [-2.55, -.55]) k.cyl(root, px, 2.02, D / 2 + 1.15, .08, .08, 3.25, trimM, .011, 8)
 k.roundBox(root, -1.55, .18, D / 2 + .68, 2.35, .36, 1.18, .05, stone, .014)
 k.box(root, -1.55, .38, D / 2 + .68, 1.18, .04, .64, k.toon('c88e5a', '8a5c36', 'ebb686'), .008) // welcome mat
 // Shuttered windows with flower boxes & anime glass shine
 addWindow(k, root, 1.65, 2.45, D / 2 + .06, 1.68, 1.42, trimM, glass, 0, { shutters: shutterM, flowers: true })
 addWindow(k, root, -1.55, 5.85, D / 2 + .06, 1.42, 1.32, trimM, glass, 0, { shutters: shutterM })
 addWindow(k, root, 1.65, 5.85, D / 2 + .06, 1.42, 1.32, trimM, glass, 0, { shutters: shutterM, flowers: true })
 addWindow(k, root, W / 2 + .06, 2.45, 0, 1.55, 1.40, trimM, glass, k.pi / 2, { shutters: shutterM })
 addWindow(k, root, W / 2 + .06, 5.85, 0, 1.55, 1.30, trimM, glass, k.pi / 2)

 k.applyOpts(root, opts)
 return { root, meta: { id: 'suburban-house', name: 'Nhà đơn 2 tầng cửa chớp', category: 'buildings', height: 10.6 } }
}

// 40. Corner Cafe / Shop Building (mái hiên sọc, bảng thực đơn chữ A, chậu cây hai bên cửa, cục nóng AC)
export function createShopBuilding(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'ShopBuilding'
 const wall = k.toon(opts.wall || 'f8ead6', 'd0bca8', 'fff9ef')
 const accent = k.toon(opts.accent || 'df6e6a', '9e4042', 'ff9e98')
 const stripeW = k.toon('fffdf9', 'd6d0d6', 'ffffff')
 const trimM = k.toon('5c4640', '362624', '856860')
 const glass = k.toon('96d8fa', '5696cc', 'e2f6ff')
 const W = 6.8, D = 5.8, H = 7.8

 k.box(root, 0, H / 2, 0, W, H, D, wall, .030)
 k.roundBox(root, 0, H + .22, 0, W + .40, .44, D + .40, .06, trimM, .022)
 // Storefront window with anime shine & cute pastry display shelf inside
 k.box(root, .95, 2.05, D / 2 + .06, 3.65, 2.85, .12, glass, .016)
 k.glassShine(root, .95, 2.05, D / 2 + .14, 3.2, 2.4)
 k.box(root, .95, 1.25, D / 2 + .12, 3.2, .12, .08, stripeW, 0) // display ledge
 k.box(root, -1.95, 1.65, D / 2 + .06, 1.50, 3.10, .14, trimM, .016)
 k.box(root, -1.95, 1.95, D / 2 + .12, 1.12, 1.85, .06, glass, 0)
 // Two cute potted topiary trees flanking the cafe entrance + A-frame chalkboard menu!
 for (const tx of [-2.95, -.95]) {
  k.cyl(root, tx, .32, D / 2 + .48, .24, .18, .56, k.toon('d8845e', '945238', 'f6ae88'), .011, 12)
  k.ball(root, tx, .82, D / 2 + .48, .34, .36, .34, k.toon('62b668', '3a7846', '92e492'), .013, 12)
 }
 // A-frame sidewalk chalkboard sign
 const sb = k.group(root, 2.55, 0, D / 2 + .85); sb.rotation.y = -.28
 k.box(sb, 0, .58, .12, .68, 1.05, .06, trimM, .010).rotation.x = -.16
 k.box(sb, 0, .58, -.12, .68, 1.05, .06, trimM, .010).rotation.x = .16
 k.box(sb, 0, .62, .16, .56, .76, .02, k.toon('36404a', '1e242c', '586472'), 0).rotation.x = -.16
 // Striped cafe awning
 for (let i = 0; i < 9; i++) {
  const ax = -2.88 + i * .72
  const aw = k.box(root, ax, 3.68, D / 2 + .78, .72, .16, 1.55, i % 2 ? stripeW : accent, .012)
  aw.rotation.x = .32
 }
 k.roundBox(root, W / 2 + .65, 4.45, D / 2 - .5, 1.25, .75, .14, .05, accent, .014)
 k.box(root, W / 2 + .05, 4.75, D / 2 - .5, .35, .08, .08, trimM, .009)
 // 2nd floor windows with flower boxes + balcony + side AC unit
 addWindow(k, root, -1.65, 5.85, D / 2 + .06, 1.52, 1.52, stripeW, glass, 0, { flowers: true })
 addWindow(k, root, 1.65, 5.85, D / 2 + .06, 1.52, 1.52, stripeW, glass, 0, { flowers: true })
 k.roundBox(root, 0, 4.78, D / 2 + .48, W - .6, .18, .92, .04, stripeW, .014)
 k.box(root, 0, 5.45, D / 2 + .90, W - .6, .08, .08, trimM, .009)
 for (let i = -4; i <= 4; i++) k.cyl(root, i * .72, 5.12, D / 2 + .90, .035, .035, .66, trimM, .007, 6)
 // Wall-mounted AC outdoor unit on side wall
 k.roundBox(root, W / 2 + .26, 5.45, .8, .48, .66, .88, .04, stripeW, .012)
 k.cyl(root, W / 2 + .51, 5.45, .8, .22, .22, .04, k.toon('586074', '343a4d', '828ba2'), 0, 12).rotation.z = k.pi / 2

 k.applyOpts(root, opts)
 return { root, meta: { id: 'shop-building', name: 'Quán Café 2 tầng & bảng menu', category: 'buildings', height: 8.3 } }
}

// 41. Apartment Building (chung cư 5 tầng có cục nóng AC, lan can ban công, chảo vệ tinh & bồn nước)
export function createApartmentBuilding(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'ApartmentBuilding'
 const floors = opts.floors || 5
 const wall = k.toon(opts.wall || 'eee0d2', 'c4b2a4', 'fff7ee')
 const band = k.toon(opts.accent || '6c809e', '445470', '98aecb')
 const glass = k.toon('8ecff5', '528ec2', 'dcf4ff')
 const trim = k.toon('fcf9f4', 'd4ced4', 'ffffff')
 const W = 8.4, D = 6.6, fH = 3.2, H = floors * fH + 1.0

 k.box(root, 0, H / 2, 0, W, H, D, wall, .036)
 k.roundBox(root, 0, H + .25, 0, W + .38, .50, D + .38, .08, band, .024)
 k.box(root, 0, 1.75, D / 2 + .08, 2.25, 3.3, .16, glass, .016)
 k.glassShine(root, 0, 1.75, D / 2 + .18, 1.9, 2.8)
 k.roundBox(root, 0, 3.65, D / 2 + .78, 3.25, .24, 1.55, .05, band, .016)
 for (let fl = 1; fl < floors; fl++) {
  const fy = 1.0 + fl * fH + 1.55
  k.box(root, 0, 1.0 + fl * fH, 0, W + .14, .18, D + .14, band, .010)
  for (const wx of [-2.65, 0, 2.65]) {
   addWindow(k, root, wx, fy, D / 2 + .06, 1.52, 1.42, trim, glass)
   if (wx !== 0) {
    k.roundBox(root, wx, fy - .92, D / 2 + .48, 2.08, .16, .88, .04, trim, .013)
    k.box(root, wx, fy - .44, D / 2 + .88, 2.05, .62, .08, band, .011)
    k.roundBox(root, wx + .68, fy - .62, D / 2 + .36, .48, .44, .34, .03, trim, .009) // AC box
   }
  }
  for (const s of [-1, 1]) for (const wz of [-1.6, 1.6]) addWindow(k, root, s * (W / 2 + .06), fy, wz, 1.4, 1.35, trim, glass, s * k.pi / 2)
 }
 // Rooftop stairwell, water tank on steel legs & satellite dish
 k.roundBox(root, -2.0, H + 1.25, -1.2, 2.2, 2.0, 2.2, .06, wall, .020)
 k.cyl(root, 2.1, H + 1.85, -.8, .85, .85, 1.5, k.toon('aeb8ca', '747e94', 'dce4f2'), .018, 14)
 for (let i = 0; i < 4; i++) {
  const a = (i / 4) * k.pi * 2 + .4
  k.cyl(root, 2.1 + Math.cos(a) * .62, H + .65, -.8 + Math.sin(a) * .62, .06, .06, .95, band, .008, 6)
 }
 k.cyl(root, -2.0, H + 2.55, -1.2, .52, .12, .22, trim, .011, 12).rotation.z = -.55

 k.applyOpts(root, opts)
 return { root, meta: { id: 'apartment-building', name: 'Chung cư 5 tầng & ban công', category: 'buildings', height: H + 2.8 } }
}

// 42. Glass Skyscraper (tháp kính phản quang anime, sảnh cột, sân đáp trực thăng & cột ăng-ten)
export function createSkyscraper(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Skyscraper'
 const floors = opts.floors || 9
 const steel = k.toon(opts.color || '5e6f8c', '3a4660', '889bbd')
 const glass = k.toon(opts.glass || '84ccf2', '4888bc', 'd6f2ff')
 const accent = k.toon('eef2f8', 'b8c0d0', 'ffffff')
 const W = 8.2, D = 7.4, fH = 2.8, H = floors * fH + 1.8

 k.roundBox(root, 0, 2.2, 0, W + 1.2, 4.4, D + 1.2, .12, steel, .036)
 k.box(root, 0, 1.9, D / 2 + .65, 3.4, 3.4, .18, glass, .016)
 k.glassShine(root, 0, 1.9, D / 2 + .78, 2.8, 2.8)
 k.roundBox(root, 0, 3.85, D / 2 + 1.25, 4.6, .26, 1.5, .05, accent, .016) // lobby canopy
 k.box(root, 0, H / 2, 0, W, H, D, glass, .036)
 // Diagonal anime skyscraper reflection band across glass front
 k.glassShine(root, 0, H * .56, D / 2 + .06, W * .82, H * .68)
 for (let fl = 1; fl <= floors; fl++) k.box(root, 0, 1.8 + fl * fH, 0, W + .22, .42, D + .22, steel, .014)
 for (const mx of [-2.8, -1.0, 1.0, 2.8]) k.box(root, mx, H / 2 + 1.5, 0, .28, H - 3.0, D + .20, steel, .012)
 for (const mz of [-2.4, 0, 2.4]) k.box(root, 0, H / 2 + 1.5, mz, W + .20, H - 3.0, .28, steel, .012)
 k.roundBox(root, 0, H + 1.1, 0, W * .68, 2.2, D * .68, .10, steel, .026)
 // Helipad ring on rooftop crown
 k.torus(root, 0, H + 2.24, 0, 1.65, .08, accent, 0, 20).rotation.x = k.pi / 2
 k.cyl(root, 0, H + 4.5, 0, .08, .22, 4.6, accent, .014, 10)
 k.ball(root, 0, H + 6.85, 0, .22, .22, .22, k.toon('f06262', 'ad2e34', 'ff9c9c'), .010, 10)

 k.applyOpts(root, opts)
 return { root, meta: { id: 'skyscraper', name: 'Cao ốc văn phòng kính', category: 'buildings', height: H + 7.1 } }
}

// 43. PantheonIF High School Building (đồng hồ 12 vạch, cột cờ bay phần phật, tay vịn bậc thang & bồn hoa)
export function createSchoolBuilding(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SchoolBuilding'
 const wall = k.toon('f8eee0', 'd2c2b2', 'fffbf5')
 const roofM = k.toon('4d658e', '2f4062', '7490ba')
 const trim = k.toon('ffffff', 'd6d2dc', 'ffffff')
 const glass = k.toon('94d4f5', '5692c4', 'e2f6ff')
 const clockM = k.toon('fffdf8', 'd6d0d6', 'ffffff')
 const dark = k.toon('2f2840', '1a1626', '52486e')
 const W = 16.5, D = 6.2, H = 9.8

 k.box(root, 0, H / 2, 0, W, H, D, wall, .038)
 k.roundBox(root, 0, H + .32, 0, W + .55, .64, D + .55, .08, roofM, .030)
 k.box(root, 0, H / 2 + .6, D / 2 + .35, 4.4, H + 1.2, 1.0, wall, .030)
 k.gableRoof(root, 0, H + 1.2, D / 2 + .35, 4.85, 1.95, 1.28, roofM, .024)
 // Clock face with 4 cardinal ticks & hands
 k.cyl(root, 0, H + 1.65, D / 2 + 1.0, .86, .86, .12, clockM, .014, 22).rotation.x = k.pi / 2
 k.torus(root, 0, H + 1.65, D / 2 + 1.06, .84, .05, roofM, 0, 22)
 for (let t = 0; t < 4; t++) {
  const a = (t / 4) * k.pi * 2
  k.box(root, Math.cos(a) * .64, H + 1.65 + Math.sin(a) * .64, D / 2 + 1.08, .08, .08, .03, dark, 0)
 }
 k.box(root, 0, H + 1.85, D / 2 + 1.09, .08, .44, .04, dark, 0)
 k.box(root, .20, H + 1.65, D / 2 + 1.09, .36, .08, .04, dark, 0)
 // Grand entrance stairs with handrails + glass double doors
 k.roundBox(root, 0, .35, D / 2 + 1.38, 4.3, .70, 1.32, .05, k.toon('d2d0dc', '9c9ab0', 'f4f2fa'), .018)
 for (const sx of [-1.95, 1.95]) k.tube(root, [[sx, 1.35, D / 2 + .90], [sx, .95, D / 2 + 1.95], [sx, .35, D / 2 + 1.95]], .05, roofM, .009, 6)
 k.box(root, 0, 2.05, D / 2 + .88, 2.45, 2.85, .14, glass, .016)
 k.glassShine(root, 0, 2.05, D / 2 + .98, 2.1, 2.4)
 for (let fl = 0; fl < 3; fl++) {
  const wy = 2.25 + fl * 3.05
  for (const wx of [-6.2, -3.7, 3.7, 6.2]) addWindow(k, root, wx, wy, D / 2 + .06, 1.82, 1.52, trim, glass)
  if (fl > 0) addWindow(k, root, 0, wy, D / 2 + .88, 2.0, 1.45, trim, glass)
 }
 // Tall flagpole on front-left plaza with animated waving flag!
 k.cyl(root, -6.4, 3.8, D / 2 + 1.8, .07, .10, 7.6, trim, .012, 8)
 k.ball(root, -6.4, 7.65, D / 2 + 1.8, .14, .14, .14, k.toon('f4ca5c', 'b88e24', 'ffe89c'), .008, 8)
 const flag = k.box(root, -5.55, 6.95, D / 2 + 1.8, 1.65, .95, .05, k.toon('e87a76', 'ab4444', 'ffa8a4'), .010)
 // Front flower planters
 for (const px of [-3.6, 3.6]) {
  k.roundBox(root, px, .32, D / 2 + .85, 2.4, .52, .72, .05, k.toon('d2d0dc', '9c9ab0', 'f4f2fa'), .013)
  for (let i = -1; i <= 1; i++) k.ball(root, px + i * .68, .72, D / 2 + .85, .36, .28, .32, k.toon('62b668', '3a7846', '92e492'), .011, 10)
 }

 k.applyOpts(root, opts)
 return {
  root,
  update(t) { flag.rotation.y = .18 * Math.sin(t * 3.2) },
  meta: { id: 'school-building', name: 'Trường học tháp đồng hồ & cờ bay', category: 'buildings', height: 13.6 },
 }
}

// 44. Wooden Park Pavilion (đình gỗ công viên có lan can, đèn lồng đỏ hồng treo dưới mái)
export function createPavilion(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Pavilion'
 const stone = k.toon('ced0dc', '9498ac', 'f4f6fc')
 const wood = k.toon('bc5a52', '7c3230', 'e6847c')
 const roofM = k.toon('4d6288', '2f3d5c', '748cb8')
 const gold = k.toon('f4ca5c', 'b88e24', 'ffea98')
 k.cyl(root, 0, .28, 0, 3.65, 3.90, .56, stone, .024, 8)
 k.cyl(root, 0, .62, 0, 3.18, 3.28, .18, stone, .018, 8)
 for (let i = 0; i < 4; i++) {
  const a = (i / 4) * k.pi * 2 + k.pi / 4
  const px = Math.cos(a) * 2.25, pz = Math.sin(a) * 2.25
  k.cyl(root, px, 2.45, pz, .18, .20, 3.65, wood, .018, 12)
  // Bench rails on 3 sides (leave front +Z open as entrance)
  if (i !== 0) {
   const na = ((i + 1) / 4) * k.pi * 2 + k.pi / 4
   k.tube(root, [[px, 1.32, pz], [Math.cos(na) * 2.25, 1.32, Math.sin(na) * 2.25]], .075, wood, .011, 6)
  }
 }
 // Hanging warm glowing lantern inside pavilion
 k.cyl(root, 0, 3.95, 0, .03, .03, .55, wood, 0, 6)
 k.ball(root, 0, 3.55, 0, .32, .42, .32, k.toon('ffa88e', 'cf644c', 'ffd6c4'), .014, 12)
 k.cone(root, 0, 4.95, 0, 4.25, 1.65, roofM, .032, 8).rotation.y = k.pi / 8
 k.cone(root, 0, 6.15, 0, 2.48, 1.25, roofM, .026, 8).rotation.y = k.pi / 8
 k.ball(root, 0, 6.88, 0, .24, .32, .24, gold, .014, 12)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'pavilion', name: 'Đình gỗ công viên & đèn lồng', category: 'buildings', height: 7.2 } }
}

// 45. Complete Modular Toon City Block (thành phố pastel đầy sức sống: hồ sen công viên, bàn café vỉa hè, trạm bus, cờ bay, xe chạy!)
export function createCityBlock(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CityBlock'
 const updaters = []
 const addComp = (comp, x, y, z, rotY = 0) => {
  comp.root.position.set(x, y, z)
  comp.root.rotation.y = rotY
  root.add(comp.root)
  if (comp.update && !['SedanCar','CityBus','SUVCar','TrafficLight'].includes(comp.root.name)) updaters.push(comp.update)
  return comp
 }

 // Soft pastel daylight grass, road & paved sidewalk
 const grassM = k.toon('84cf7e', '589a5c', 'b2f0a8')
 const roadM = k.toon('585d72', '383c4f', '7c839e')
 const walkM = k.toon('e8e2da', 'b8b1b2', 'fcf8f2')
 const lineM = k.toon('fffbf2', 'd6cfc4', 'ffffff')

 k.box(root, 0, -.25, 0, 56, .5, 48, grassM, .035)
 k.box(root, 0, .02, 0, 56, .08, 10.5, roadM, 0)
 for(const d of [-1,1])k.box(root,0,.02,d*14.625,10.5,.08,18.75,roadM,0)
 // Embankment behind the street, beneath the mountain footprint.
 k.box(root,-2,-.32,-42.25,74,.48,36.5,grassM,0)
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  k.roundBox(root, sx * 16.5, .14, sz * 14.5, 22, .28, 18, .12, walkM, .022)
 }
 for (let x = -24; x <= 24; x += 4.2) if (Math.abs(x) > 9) k.box(root, x, .07, 0, 2.2, .02, .28, lineM, 0)
 for (let z = -20; z <= 20; z += 4.2) if (Math.abs(z) > 9) k.box(root, 0, .07, z, .28, .02, 2.2, lineM, 0)
 for (let i = -3; i <= 3; i++) {
  k.box(root, 6.8, .07, i * 1.25, 1.8, .02, .55, lineM, 0)
  k.box(root, -6.8, .07, i * 1.25, 1.8, .02, .55, lineM, 0)
  k.box(root, i * 1.25, .07, 6.8, .55, .02, 1.8, lineM, 0)
  k.box(root, i * 1.25, .07, -6.8, .55, .02, 1.8, lineM, 0)
 }

 // Quadrant NW (-X, -Z): Downtown Skyline + Outdoor Sidewalk Cafe Seating!
 addComp(createSkyscraper(T, { floors: 8 }), -21.2, .28, -16, 0)
 addComp(createApartmentBuilding(T, { floors: 5, wall: 'eee0d2' }), -11.1, .28, -19.7, 0)
 addComp(createShopBuilding(T, { wall: 'f8ead6', accent: 'df6e6a' }), -11.5, .28, -11.25, 0)
 addComp(createCafeTable(T, { scale: .92 }), -12.6, .28, -6.08)
 addComp(createCafeTable(T, { scale: .92 }), -9.3, .28, -6.08)

 // Quadrant NE (+X, -Z): PantheonIF School with waving flag!
 addComp(createSchoolBuilding(T, { scale: .88 }), 16.5, .28, -14.5, 0)

 // Quadrant SW (-X, +Z): Residential neighborhood (Suburban House + Wood Cabin + Mailbox + Fence)
 addComp(createSuburbanHouse(T, { wall: 'faf3eb', roof: 'd46c5e' }), -12.5, .28, 13.4, k.pi)
 addComp(createWoodCabin(T, {}), -21.5, .28, 13.5, k.pi)
 addComp(createFenceSection(T, { length: 6.5 }), -12.5, .28, 7.6, 0)
 addComp(createMailbox(T, {}), -7.24, .28, 8.25, k.pi / 2)

 // Quadrant SE (+X, +Z): Lush City Park with Lotus Pond, Sakura, Oak, Pine, Flowers & Benches!
 k.box(root, 16.5, .29, 14.5, 19.5, .06, 15.5, grassM, 0)
 addComp(createWaterPond(T, { scale: .95 }), 16.3, .32, 16.95)
 addComp(createSakuraTree(T, { seed: 12 }), 11.45, .32, 10.35)
 addComp(createOakTree(T, { seed: 7 }), 21.2, .32, 10.65)
 addComp(createPineTree(T, { seed: 5 }), 23.2, .32, 18.0)
 addComp(createParkBench(T, {}), 16.1, .32, 9.5, k.pi)
 addComp(createParkBench(T, {}), 11.2, .32, 15.8, k.pi / 2)
 addComp(createBush(T, { flowerColor: 'ffa0c4' }), 8.85, .32, 15.3)
 addComp(createFlowerBed(T, { scale: 1.15 }), 15.7, .32, 12.45)
 addComp(createVendingMachine(T, {}), 7.7, .32, 9.1, k.pi / 2)

 // Street lamps & Traffic lights
 const lights=[
  addComp(createTrafficLight(T),-6.14,.28,5.94,-k.pi/2),
  addComp(createTrafficLight(T),6.14,.28,-5.94,k.pi/2),
  addComp(createTrafficLight(T),6.2,.28,6.15,0),
  addComp(createTrafficLight(T),-6.2,.28,-6.15,k.pi)
 ]
 addComp(createStreetLamp(T, {}), -18, .28, -6.2, k.pi / 2)
 addComp(createStreetLamp(T, {}), 18, .28, -6.2, k.pi / 2)
 addComp(createStreetLamp(T, {}), 18, .28, 6.0, -k.pi / 2)

 // Moving pastel traffic & parked bikes
 const car1 = addComp(createSedanCar(T, { speed:5.2, color: 'e2746c' }), -12, .06, 2.45, 0)
 const bus1 = addComp(createCityBus(T, { speed:4.6, school: true }), 13.45, .06, -2.5, k.pi)
 const suv1 = addComp(createSUVCar(T, { speed:4.2, color: '5e987e' }), 2.5, .06, 12, k.pi / 2)
 addComp(createBicycle(T, { speed:0, color: '5e9ad4' }), -11.1, .28, 6.36, 0)
 addComp(createScooter(T, { speed:0, color: '74ccc0' }), -15.55, .28, -6.3, 0)

 // Distant soft pastel Mountain Range & layered Cumulus Clouds
 addComp(createMountainRange(T, { scale: 2.3 }), -2, -.04, -42.1, 0)
 addComp(createCloud(T, { variant: 'long', scale: 2.4, seed: 1 }), -14, 24, -29)
 addComp(createCloud(T, { variant: 'fluffy', scale: 2.0, seed: 3 }), 12, 26, -24)
 addComp(createCloud(T, { variant: 'fluffy', scale: 1.8, seed: 7 }), 22, 22, -10)

 // Two 12-second phases. Position and wheel rotation share one distance clock.
 // Integrate a linear ramp to cruise speed and a symmetric brake before the stop line.
 const routes=[
  [car1,'x',1,12,23,5.2,0],
  [bus1,'x',-1,13.45,21.5,4.6,0],
  [suv1,'z',-1,12,19.5,4.2,12]
 ]
 const traffic=t=>{
  for(const [comp,axis,dir,stop,edge,speed,offset] of routes){
   const u=((t-offset)%24+24)%24, ramp=1.6, cruise=2*edge/speed
   const s=speed*(u<ramp?u*u/(2*ramp):u<cruise?u-ramp/2:
    u<cruise+ramp?cruise-(cruise+ramp-u)**2/(2*ramp):cruise)
   const travel=Math.min(s,2*edge)
   comp.root.position[axis]=dir*(-stop+travel-(travel>=edge+stop?2*edge:0))
   const laps=Math.floor((t-offset)/24)+1
   comp.update((travel+laps*2*edge)/speed)
  }
  lights.forEach((light,i)=>{
   const u=((t-(i<2?0:12))%24+24)%24
   light.update((u<8?2:u<10?1.4:.5)/.35)
  })
 }
 traffic(0)
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   for (const fn of updaters) fn(t)
   traffic(t)
  },
  meta: { id: 'city-block', name: 'Thành phố Toon hoàn chỉnh', category: 'buildings', height: 28 },
 }
}
