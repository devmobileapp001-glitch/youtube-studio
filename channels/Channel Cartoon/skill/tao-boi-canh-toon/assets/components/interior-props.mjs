// Detailed Interior Film Set Props & Architectural Room Builder for tao-boi-canh-toon.
// All dimensions harmonized 1:1 with Bo (2.76u ~ 1.70m) & Cleo:
// Ceiling = 4.8u (~2.95m), Door = 1.55 x 3.45u, Counter = 1.40u, Seat = 0.72u.
import { createKit } from '../core/toon.mjs'

// Shared Room Shell with Cutaway Walls (north, south, east, west, ceiling), baseboards, crown molding & tiled/wood floor
export function buildRoomShell(T, opts = {}) {
 const k = createKit(T, opts)
 const {
  W = 10, D = 8.5, H = 4.8,
  wallHex = 'f7efe4', wallShade = 'd6cabf',
  accentWall = null, accentHex = 'd8e4ec', accentShade = 'a8bac8',
  floorType = 'wood', // 'wood' | 'checker' | 'tile'
  floorHex1 = 'd9b38c', floorHex2 = 'c69c72',
  baseboardHex = 'fffbf4',
  wallThick = 0.24,
 } = opts

 const root = new T.Group(); root.name = 'RoomShell'
 const floorG = new T.Group(); floorG.name = 'Floor'; root.add(floorG)
 const wallN = new T.Group(); wallN.name = 'WallNorth'; root.add(wallN) // -Z
 const wallS = new T.Group(); wallS.name = 'WallSouth'; root.add(wallS) // +Z
 const wallW = new T.Group(); wallW.name = 'WallWest'; root.add(wallW)  // -X
 const wallE = new T.Group(); wallE.name = 'WallEast'; root.add(wallE)  // +X
 const ceiling = new T.Group(); ceiling.name = 'Ceiling'; root.add(ceiling)

 const wMat = k.toon(wallHex, wallShade, 'fffdf9')
 const accMat = k.toon(accentHex, accentShade, 'f2f8fc')
 const trimM = k.toon(baseboardHex, 'cfc8be', 'ffffff')
 const ceilM = k.toon('faf8f4', 'dcd6ce', 'ffffff')
 const f1 = k.toon(floorHex1, k.C(floorHex1).multiplyScalar(0.72).getHexString(), k.C(floorHex1).lerp(k.C('fffdf8'), 0.22).getHexString())
 const f2 = k.toon(floorHex2, k.C(floorHex2).multiplyScalar(0.72).getHexString(), k.C(floorHex2).lerp(k.C('fffdf8'), 0.22).getHexString())

 // Base floor slab
 k.box(floorG, 0, -0.14, 0, W + wallThick * 2, 0.28, D + wallThick * 2, f1, 0.018)
 if (floorType === 'wood') {
  const plankW = 0.65, count = Math.floor(D / plankW)
  for (let i = 0; i < count; i++) {
   const pz = -D / 2 + (i + 0.5) * (D / count)
   k.box(floorG, 0, 0.008, pz, W - 0.04, 0.016, (D / count) - 0.03, i % 2 ? f1 : f2, 0)
  }
 } else {
  const tile = floorType === 'checker' ? 0.95 : 0.78
  const nx = Math.max(2, Math.round(W / tile)), nz = Math.max(2, Math.round(D / tile))
  const tw = W / nx, td = D / nz
  for (let ix = 0; ix < nx; ix++) {
   for (let iz = 0; iz < nz; iz++) {
    if ((ix + iz) % 2 === 1) {
     k.box(floorG, -W / 2 + (ix + 0.5) * tw, 0.008, -D / 2 + (iz + 0.5) * td, tw - 0.025, 0.016, td - 0.025, f2, 0)
    }
   }
  }
 }

 const matFor = side => (accentWall === side ? accMat : wMat)
 // 4 walls with baseboards & crown molding
 k.box(wallN, 0, H / 2, -D / 2 - wallThick / 2, W + wallThick * 2, H, wallThick, matFor('north'), 0.016)
 k.box(wallN, 0, 0.12, -D / 2 + 0.025, W, 0.24, 0.05, trimM, 0.008)
 k.box(wallN, 0, H - 0.08, -D / 2 + 0.03, W, 0.16, 0.06, trimM, 0.006)

 k.box(wallS, 0, H / 2, D / 2 + wallThick / 2, W + wallThick * 2, H, wallThick, matFor('south'), 0.016)
 k.box(wallS, 0, 0.12, D / 2 - 0.025, W, 0.24, 0.05, trimM, 0.008)

 k.box(wallW, -W / 2 - wallThick / 2, H / 2, 0, wallThick, H, D, matFor('west'), 0.016)
 k.box(wallW, -W / 2 + 0.025, 0.12, 0, 0.05, 0.24, D, trimM, 0.008)
 k.box(wallW, -W / 2 + 0.03, H - 0.08, 0, 0.06, 0.16, D, trimM, 0.006)

 k.box(wallE, W / 2 + wallThick / 2, H / 2, 0, wallThick, H, D, matFor('east'), 0.016)
 k.box(wallE, W / 2 - 0.025, 0.12, 0, 0.05, 0.24, D, trimM, 0.008)

 // Ceiling slab
 k.box(ceiling, 0, H + 0.10, 0, W + wallThick * 2, 0.20, D + wallThick * 2, ceilM, 0.012)

 return {
  root, floorG, wallN, wallS, wallW, wallE, ceiling,
  cutaway: { north: wallN, south: wallS, west: wallW, east: wallE, ceiling, ceilY: H },
 }
}

// Interior wooden door with frame, molded panels & brass knob
export function addInteriorDoor(T, parent, x, y, z, rotY = 0, opts = {}) {
 const k = createKit(T, opts)
 const g = k.group(parent, x, y, z); g.rotation.y = rotY
 const frameM = k.toon('fcf7f0', 'd4ccc2', 'ffffff')
 const doorM = k.toon(opts.color || 'd6a478', '9c6c46', 'f4caa2')
 const brass = k.toon('f4ca5c', 'b58826', 'ffec9e')
 const W = 1.56, H = 3.45
 k.box(g, -W / 2 - 0.06, H / 2, 0, 0.12, H + 0.12, 0.18, frameM, 0.010)
 k.box(g, W / 2 + 0.06, H / 2, 0, 0.12, H + 0.12, 0.18, frameM, 0.010)
 k.box(g, 0, H + 0.06, 0, W + 0.24, 0.12, 0.18, frameM, 0.010)
 k.box(g, 0, H / 2, 0, W, H, 0.08, doorM, 0.012)
 // Recessed decorative panels
 k.box(g, 0, H * 0.72, 0.045, W * 0.68, H * 0.34, 0.025, k.toon('c89468', '8f603c', 'e8ba90'), 0.006)
 k.box(g, 0, H * 0.28, 0.045, W * 0.68, H * 0.34, 0.025, k.toon('c89468', '8f603c', 'e8ba90'), 0.006)
 k.ball(g, W * 0.36, 1.55, 0.08, 0.075, 0.075, 0.075, brass, 0.006, 10)
 return g
}

// Window with glowing daylight sky pane, wooden mullions, curtain rod, animated fabric drapes & optional sunbeam
export function addCurtainWindow(T, parent, x, y, z, rotY = 0, opts = {}) {
 const k = createKit(T, opts)
 const g = k.group(parent, x, y, z); g.rotation.y = rotY
 const W = opts.width || 2.8, H = opts.height || 2.2
 const frameM = k.toon('fffbf4', 'd2ccc4', 'ffffff')
 const skyPane = k.toon(opts.skyHex || 'b6e6ff', '7ec2ec', 'f0fbff')
 const curM = k.toon(opts.curtainHex || 'f5d9c6', 'c8a490', 'fff0e4')
 const rodM = k.toon('5e5668', '3a3444', '888096')

 // Outer window frame & sill
 k.box(g, 0, 0, 0.02, W + 0.24, H + 0.24, 0.12, frameM, 0.012)
 k.box(g, 0, -H / 2 - 0.12, 0.14, W + 0.42, 0.10, 0.28, frameM, 0.010)
 // Glass + mullions
 k.box(g, 0, 0, 0.06, W - 0.08, H - 0.08, 0.04, skyPane, 0)
 k.glassShine(g, 0, 0, 0.095, W - 0.25, H - 0.25)
 k.box(g, 0, 0, 0.09, 0.07, H, 0.06, frameM, 0.006)
 k.box(g, 0, 0.12, 0.09, W, 0.07, 0.06, frameM, 0.006)

 // Curtain rod + finials
 k.cyl(g, 0, H / 2 + 0.26, 0.20, 0.032, 0.032, W + 0.95, rodM, 0.006, 8).rotation.z = Math.PI / 2
 for (const sx of [-1, 1]) k.ball(g, sx * (W / 2 + 0.50), H / 2 + 0.26, 0.20, 0.07, 0.07, 0.07, rodM, 0.006, 8)

 // Pleated drapes left & right (animated gentle breeze)
 const drapes = []
 for (const sx of [-1, 1]) {
  const dg = k.group(g, sx * (W / 2 + 0.12), H / 2 + 0.20, 0.20)
  for (let p = 0; p < 3; p++) {
   const px = (p - 1) * 0.15
   k.cyl(dg, px, -H * 0.62, Math.sin(p * 1.4) * 0.04, 0.10, 0.14, H * 1.28, curM, 0.009, 8)
  }
  drapes.push(dg)
 }

 // Soft daylight sunbeam shaft entering the room
 let sunbeam = null
 if (opts.sunbeam !== false) {
  const bMat = new T.MeshBasicMaterial({ color: 0xfff5d4, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide })
  const bGeo = new T.PlaneGeometry(W * 0.92, 3.6)
  sunbeam = new T.Mesh(bGeo, bMat)
  sunbeam.position.set(0, -0.75, 1.55)
  sunbeam.rotation.x = -0.72
  g.add(sunbeam)
 }

 return {
  group: g,
  sunbeam,
  update(t) {
   drapes[0].rotation.z = 0.025 + Math.sin(t * 1.6) * 0.035
   drapes[1].rotation.z = -0.025 + Math.sin(t * 1.6 + 0.9) * 0.035
  },
 }
}

// Wardrobe closet with double doors, drawers, handles & crown top
export function createWardrobe(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Wardrobe'
 const wood = k.toon(opts.color || 'e8d5bc', 'b8a084', 'fff2e0')
 const trim = k.toon('d2b696', '9e8264', 'f0d8bc')
 const handle = k.toon('5c5268', '362f42', '8c829c')
 const W = 2.4, H = 3.55, D = 1.05
 k.roundBox(root, 0, H / 2, 0, W, H, D, 0.05, wood, 0.018)
 k.roundBox(root, 0, H + 0.06, 0, W + 0.14, 0.12, D + 0.12, 0.04, trim, 0.012)
 // 2 tall doors + 2 bottom drawers
 k.box(root, -W * 0.25, H * 0.62, D / 2 + 0.02, W * 0.46, H * 0.68, 0.04, trim, 0.008)
 k.box(root, W * 0.25, H * 0.62, D / 2 + 0.02, W * 0.46, H * 0.68, 0.04, trim, 0.008)
 k.box(root, 0, H * 0.20, D / 2 + 0.02, W * 0.93, H * 0.14, 0.04, trim, 0.008)
 k.box(root, 0, H * 0.06, D / 2 + 0.02, W * 0.93, H * 0.12, 0.04, trim, 0.008)
 for (const sx of [-0.14, 0.14]) k.cyl(root, sx, H * 0.56, D / 2 + 0.07, 0.024, 0.024, 0.34, handle, 0.005, 8)
 for (const dy of [H * 0.20, H * 0.06]) k.box(root, 0, dy, D / 2 + 0.06, 0.36, 0.04, 0.05, handle, 0.005)
 k.applyOpts(root, opts)
 return { root }
}

// Nightstand with glowing bedside lamp & alarm clock
export function createNightstand(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Nightstand'
 const wood = k.toon('d6a980', '9c714c', 'f2cca6')
 const shade = k.toon('fff2cc', 'dcc488', 'ffffff')
 const glowM = new T.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.45 })
 k.roundBox(root, 0, 0.54, 0, 0.92, 0.72, 0.78, 0.05, wood, 0.014)
 for (const sx of [-0.36, 0.36]) for (const sz of [-0.28, 0.28]) k.cyl(root, sx, 0.11, sz, 0.04, 0.03, 0.22, wood, 0.006, 8)
 k.box(root, 0, 0.68, 0.40, 0.76, 0.24, 0.03, k.toon('c69870', '8e6442', 'e8ba92'), 0.006)
 k.ball(root, 0, 0.68, 0.43, 0.04, 0.04, 0.04, k.toon('f4ca5c', 'b58826', 'ffec9e'), 0.004, 8)
 // Bedside Lamp
 k.cyl(root, -0.14, 1.02, -0.05, 0.10, 0.14, 0.24, k.toon('7fa8be', '4e748c', 'b4d6e8'), 0.008, 12)
 k.cone(root, -0.14, 1.34, -0.05, 0.26, 0.34, shade, 0.009, 14)
 const glow = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), glowM)
 glow.position.set(-0.14, 1.24, -0.05); root.add(glow)
 // Alarm clock
 k.cyl(root, 0.24, 1.02, 0.12, 0.11, 0.11, 0.07, k.toon('e87a76', 'ab4444', 'ffa8a4'), 0.006, 12).rotation.x = Math.PI / 2
 k.cyl(root, 0.24, 1.02, 0.16, 0.085, 0.085, 0.02, k.toon('fffdf8', 'd6d0d6', 'ffffff'), 0, 12).rotation.x = Math.PI / 2
 k.applyOpts(root, opts)
 return { root, glow }
}

// Cozy woven rug (rectangular or round)
export function createRug(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Rug'
 const c1 = k.toon(opts.color || 'e8c8b0', 'b8947a', 'fff0e4')
 const c2 = k.toon(opts.accent || 'd68c74', '9c5c48', 'f4b49e')
 if (opts.round) {
  const r = opts.radius || 2.1
  k.cyl(root, 0, 0.025, 0, r, r, 0.04, c1, 0.008, 28)
  k.cyl(root, 0, 0.035, 0, r * 0.72, r * 0.72, 0.03, c2, 0, 24)
 } else {
  const w = opts.width || 4.2, d = opts.depth || 2.8
  k.roundBox(root, 0, 0.025, 0, w, 0.04, d, 0.04, c1, 0.008)
  k.box(root, 0, 0.038, 0, w * 0.84, 0.02, d * 0.78, c2, 0)
  k.box(root, 0, 0.044, 0, w * 0.66, 0.015, d * 0.56, c1, 0)
 }
 k.applyOpts(root, opts)
 return { root }
}

// Framed wall poster / artwork
export function addWallArt(T, parent, x, y, z, rotY = 0, w = 1.25, h = 0.95, artHex = '8ec6e6', accentHex = 'f4b868') {
 const k = createKit(T)
 const g = k.group(parent, x, y, z); g.rotation.y = rotY
 k.box(g, 0, 0, 0, w + 0.14, h + 0.14, 0.06, k.toon('5e4a3e', '382a22', '8c7464'), 0.008)
 k.box(g, 0, 0, 0.035, w, h, 0.02, k.toon(artHex, '5a8eb2', 'cbeeff'), 0)
 k.ball(g, -w * 0.2, h * 0.16, 0.05, 0.16, 0.16, 0.02, k.toon(accentHex, 'c48436', 'ffe29e'), 0, 12)
 k.box(g, 0, -h * 0.25, 0.05, w * 0.85, h * 0.32, 0.02, k.toon('6ca872', '42744a', '98d49c'), 0)
 return g
}

// Wall-mounted AC unit + Wall Clock
export function addRoomDetails(T, parent, opts = {}) {
 const k = createKit(T)
 if (opts.acPos) {
  const [x, y, z, ry = 0] = opts.acPos
  const ac = k.group(parent, x, y, z); ac.rotation.y = ry
  k.roundBox(ac, 0, 0, 0.22, 1.55, 0.46, 0.42, 0.06, k.toon('f8f9fc', 'ccd2de', 'ffffff'), 0.010)
  k.box(ac, 0, -0.14, 0.43, 1.32, 0.08, 0.04, k.toon('52586c', '2e3342', '7c849c'), 0)
 }
 if (opts.clockPos) {
  const [x, y, z, ry = 0] = opts.clockPos
  const cl = k.group(parent, x, y, z); cl.rotation.y = ry
  k.cyl(cl, 0, 0, 0.04, 0.34, 0.34, 0.07, k.toon('4d566e', '2d3244', '7a85a2'), 0.008, 20).rotation.x = Math.PI / 2
  k.cyl(cl, 0, 0, 0.08, 0.29, 0.29, 0.02, k.toon('fffdf8', 'dcd6d0', 'ffffff'), 0, 20).rotation.x = Math.PI / 2
  const minHand = k.box(cl, 0, 0.09, 0.10, 0.03, 0.20, 0.02, k.toon('2f2840', '181422', '52486e'), 0)
  k.box(cl, 0.07, 0, 0.10, 0.15, 0.035, 0.02, k.toon('e8726a', 'a8423c', 'ffa098'), 0)
  return { clockHand: minHand }
 }
 return {}
}

// ---------- KITCHEN PROPS ----------

// L-shaped Kitchen Counter + Upper Cabinets + Sink + Stove + Hood + Cookware + Spice Rack
export function createKitchenCabinetSuite(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'KitchenSuite'
 const cabM = k.toon('f4ecdf', 'ccc2b4', 'ffffff')
 const woodM = k.toon('c8986c', '8e6442', 'eac096')
 const stoneM = k.toon('eae8ee', 'bcbac6', 'ffffff')
 const steel = k.toon('c4ccd8', '8a94a6', 'eef4fc')
 const dark = k.toon('3e4254', '222532', '646b84')
 const tileM = k.toon('d8ebe8', 'a2c4c0', 'f4fffd')

 // Back counter run along -Z (width 8.4, depth 1.25, height 1.40)
 k.roundBox(root, 0, 0.68, 0, 8.4, 1.36, 1.22, 0.04, cabM, 0.016)
 k.roundBox(root, 0, 1.40, 0.02, 8.52, 0.10, 1.32, 0.03, stoneM, 0.012)
 // Backsplash tiles
 k.box(root, 0, 2.02, -0.58, 8.4, 1.18, 0.05, tileM, 0.008)
 // Cabinet doors & handles
 for (let i = 0; i < 6; i++) {
  const cx = -3.45 + i * 1.38
  k.box(root, cx, 0.66, 0.62, 1.24, 1.14, 0.04, woodM, 0.008)
  k.box(root, cx, 1.06, 0.66, 0.26, 0.04, 0.05, steel, 0.004)
 }
 // Upper cabinets (left & right of range hood)
 for (const ux of [-2.85, 2.85]) {
  k.roundBox(root, ux, 3.25, -0.24, 2.55, 1.25, 0.72, 0.04, cabM, 0.014)
  k.box(root, ux - 0.62, 3.25, 0.14, 1.16, 1.12, 0.04, woodM, 0.006)
  k.box(root, ux + 0.62, 3.25, 0.14, 1.16, 1.12, 0.04, woodM, 0.006)
 }

 // Built-in Gas Stove & Oven at center x = 0
 k.box(root, 0, 0.68, 0.63, 1.45, 1.16, 0.06, steel, 0.010)
 k.box(root, 0, 0.62, 0.68, 1.12, 0.72, 0.04, dark, 0.006)
 k.glassShine(root, 0, 0.62, 0.72, 0.9, 0.55)
 k.box(root, 0, 1.47, 0.02, 1.48, 0.05, 1.08, dark, 0.008)
 for (const bx of [-0.36, 0.36]) for (const bz of [-0.24, 0.24]) {
  k.cyl(root, bx, 1.52, bz, 0.19, 0.21, 0.05, steel, 0.005, 12)
 }
 // Simmering soup pot on stove with animated steam puffs!
 k.cyl(root, -0.36, 1.72, 0.24, 0.26, 0.24, 0.34, k.toon('e26c64', 'a43e38', 'ff9c94'), 0.009, 14)
 k.cyl(root, -0.36, 1.91, 0.24, 0.27, 0.27, 0.04, steel, 0.006, 14)
 k.cyl(root, 0.36, 1.57, -0.24, 0.28, 0.24, 0.09, dark, 0.007, 14) // frying pan
 k.box(root, 0.76, 1.60, -0.24, 0.42, 0.04, 0.06, dark, 0.005)
 const steamPuffs = []
 const steamM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
 for (let s = 0; s < 5; s++) {
  const m = new T.Mesh(new T.IcosahedronGeometry(0.12, 1), steamM)
  m.position.set(-0.36, 2.0 + s * 0.22, 0.24)
  root.add(m); steamPuffs.push(m)
 }
 // Range hood above stove
 k.cone(root, 0, 3.05, -0.04, 1.15, 0.56, steel, 0.012, 4).rotation.y = Math.PI / 4
 k.box(root, 0, 3.85, -0.18, 0.62, 1.15, 0.56, steel, 0.012)

 // Kitchen Sink on right x = 2.6
 k.box(root, 2.6, 1.45, 0.04, 1.38, 0.05, 0.86, steel, 0.008)
 k.box(root, 2.6, 1.47, 0.04, 1.18, 0.04, 0.68, k.toon('7a8a9e', '4f5d70', 'a8b8cc'), 0)
 k.tube(root, [[2.6, 1.48, -0.34], [2.6, 2.04, -0.34], [2.6, 2.12, -0.06], [2.6, 1.96, 0.04]], 0.036, steel, 0.005, 8)
 // Dish rack & spice jars
 k.box(root, 3.65, 1.56, -0.10, 0.65, 0.24, 0.55, steel, 0.006)
 for (let p = 0; p < 4; p++) k.cyl(root, 3.45 + p * 0.13, 1.66, -0.10, 0.19, 0.19, 0.03, k.toon('fffbf4', 'd4ccc2', 'ffffff'), 0.004, 12).rotation.z = Math.PI / 2
 const jarCols = ['e87464', 'f2c45a', '78b86a', 'e69658', '88a8dc']
 jarCols.forEach((hex, idx) => {
  k.cyl(root, -1.8 + idx * 0.22, 1.56, -0.38, 0.075, 0.075, 0.22, k.toon(hex, '6a4a42', 'fff4e0'), 0.004, 8)
 })
 // Cutting board + microwave on left x = -2.9
 k.roundBox(root, -2.15, 1.48, 0.12, 0.68, 0.05, 0.48, 0.02, woodM, 0.006)
 k.roundBox(root, -3.35, 1.72, -0.08, 0.96, 0.54, 0.62, 0.04, k.toon('eef2f6', 'bcc4d0', 'ffffff'), 0.010)
 k.box(root, -3.45, 1.72, 0.24, 0.58, 0.36, 0.03, dark, 0.005)

 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   steamPuffs.forEach((m, i) => {
    const ph = ((t * 0.55 + i * 0.2) % 1)
    m.position.set(-0.36 + Math.sin(t * 2 + i) * 0.10, 1.98 + ph * 0.85, 0.24 + Math.cos(t * 1.7 + i) * 0.06)
    m.scale.setScalar(0.55 + ph * 0.95)
   })
  },
 }
}

// Double-Door Refrigerator with colorful fridge magnets
export function createRefrigerator(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Refrigerator'
 const body = k.toon(opts.color || 'e2edf2', 'a8bec8', 'f8fdff')
 const handle = k.toon('9aa4b4', '687282', 'dce4f0')
 k.roundBox(root, 0, 1.58, 0, 1.42, 3.16, 1.24, 0.08, body, 0.018)
 // Door seam & handles
 k.box(root, 0, 1.18, 0.63, 1.34, 0.04, 0.03, handle, 0)
 k.box(root, 0.52, 1.72, 0.67, 0.06, 0.65, 0.08, handle, 0.006)
 k.box(root, 0.52, 0.82, 0.67, 0.06, 0.42, 0.08, handle, 0.006)
 // Cute sticky notes & magnets
 k.box(root, -0.28, 2.35, 0.64, 0.26, 0.26, 0.02, k.toon('ffe47a', 'cca838', 'fff6b8'), 0.003)
 k.box(root, 0.08, 2.18, 0.64, 0.22, 0.28, 0.02, k.toon('ffb0c4', 'cc7288', 'ffdce6'), 0.003)
 k.ball(root, -0.28, 2.46, 0.66, 0.045, 0.045, 0.045, k.toon('e86a62', 'a63832', 'ff9c94'), 0, 8)
 k.applyOpts(root, opts)
 return { root }
}

// Kitchen Island with fruit bowl
export function createKitchenIsland(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'KitchenIsland'
 const base = k.toon('5e7a8c', '3c5262', '8aa8bc')
 const top = k.toon('f4f2f8', 'c8c4d2', 'ffffff')
 k.roundBox(root, 0, 0.66, 0, 3.2, 1.32, 1.45, 0.06, base, 0.016)
 k.roundBox(root, 0, 1.38, 0, 3.45, 0.12, 1.65, 0.04, top, 0.012)
 // Fruit bowl
 k.cyl(root, 0.6, 1.54, 0, 0.36, 0.20, 0.18, k.toon('d6a272', '9c6c42', 'f4c89c'), 0.008, 14)
 const fruitCols = ['e86258', 'f4c84c', '7ec258', 'f09242']
 fruitCols.forEach((h, i) => {
  const a = (i / 4) * Math.PI * 2
  k.ball(root, 0.6 + Math.cos(a) * 0.14, 1.64 + (i % 2) * 0.06, Math.sin(a) * 0.14, 0.11, 0.11, 0.11, k.toon(h, '6e3830', 'fff0c8'), 0.005, 8)
 })
 k.applyOpts(root, opts)
 return { root }
}

// ---------- LIVING ROOM PROPS ----------

export function createTVConsole(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TVConsole'
 const wood = k.toon('c29268', '8a603e', 'e6ba92')
 const dark = k.toon('2c3040', '161822', '525870')
 const screen = k.toon('6cc2e8', '3a7ca8', 'b8ecff')
 // Low wooden console
 k.roundBox(root, 0, 0.48, 0, 3.6, 0.72, 0.92, 0.05, wood, 0.014)
 for (const sx of [-1.58, 1.58]) for (const sz of [-0.34, 0.34]) k.cyl(root, sx, 0.09, sz, 0.05, 0.035, 0.18, wood, 0.006, 8)
 k.box(root, 0, 0.48, 0.46, 1.15, 0.50, 0.04, dark, 0.006)
 // Flat-screen TV
 k.cyl(root, 0, 0.98, 0, 0.12, 0.24, 0.26, dark, 0.008, 10)
 k.roundBox(root, 0, 1.88, 0, 2.75, 1.56, 0.12, 0.04, dark, 0.014)
 const tvScreen = k.box(root, 0, 1.88, 0.07, 2.58, 1.38, 0.02, screen, 0)
 k.glassShine(root, 0, 1.88, 0.09, 2.35, 1.18)
 // Pair of sleek speakers
 for (const sx of [-1.65, 1.65]) {
  k.roundBox(root, sx, 1.15, 0, 0.32, 0.56, 0.32, 0.03, dark, 0.008)
  k.cyl(root, sx, 1.06, 0.17, 0.10, 0.10, 0.03, k.toon('5c6278', '383c4c', '8890a8'), 0, 12).rotation.x = Math.PI / 2
 }
 k.applyOpts(root, opts)
 return { root, tvScreen }
}

export function createCoffeeTable(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CoffeeTable'
 const wood = k.toon('d2a478', '986e48', 'f0caa2')
 k.roundBox(root, 0, 0.68, 0, 2.25, 0.10, 1.25, 0.04, wood, 0.012)
 k.roundBox(root, 0, 0.28, 0, 1.95, 0.06, 0.98, 0.03, wood, 0.008)
 for (const sx of [-0.94, 0.94]) for (const sz of [-0.46, 0.46]) k.cyl(root, sx, 0.34, sz, 0.055, 0.04, 0.68, wood, 0.008, 8)
 // Magazine, remote & teapot
 k.box(root, -0.42, 0.75, 0.08, 0.52, 0.035, 0.38, k.toon('f4a468', 'bc6e38', 'ffd0a2'), 0.004).rotation.y = 0.22
 k.box(root, 0.35, 0.75, 0.22, 0.14, 0.04, 0.36, k.toon('3e4254', '222532', '686e86'), 0.004).rotation.y = -0.35
 k.ball(root, 0.42, 0.88, -0.18, 0.18, 0.14, 0.18, k.toon('fff9ef', 'cfc6ba', 'ffffff'), 0.006, 10)
 k.applyOpts(root, opts)
 return { root }
}

export function createArmchair(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Armchair'
 const fab = k.toon(opts.color || 'e29c68', 'a8683c', 'ffc496')
 const wood = k.toon('8c5e3c', '5c3a22', 'b6845e')
 for (const sx of [-0.58, 0.58]) for (const sz of [-0.52, 0.52]) k.cyl(root, sx, 0.18, sz, 0.06, 0.04, 0.36, wood, 0.008, 8)
 k.roundBox(root, 0, 0.56, 0.04, 1.42, 0.42, 1.28, 0.14, fab, 0.014)
 k.roundBox(root, 0, 1.18, -0.46, 1.38, 0.96, 0.36, 0.14, fab, 0.014)
 for (const sx of [-0.66, 0.66]) k.roundBox(root, sx, 0.84, 0.02, 0.26, 0.54, 1.24, 0.10, fab, 0.012)
 k.applyOpts(root, opts)
 return { root }
}

export function createFloorLamp(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'FloorLamp'
 const metal = k.toon('5c5468', '363042', '8c829c')
 const shade = k.toon('fff0c8', 'd8be84', 'ffffff')
 k.cyl(root, 0, 0.05, 0, 0.36, 0.38, 0.10, metal, 0.008, 16)
 k.cyl(root, 0, 1.48, 0, 0.042, 0.048, 2.86, metal, 0.006, 10)
 k.cone(root, 0, 2.88, 0, 0.46, 0.58, shade, 0.012, 16)
 const glow = new T.Mesh(new T.SphereGeometry(0.68, 12, 10), new T.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.38 }))
 glow.position.set(0, 2.72, 0); root.add(glow)
 k.applyOpts(root, opts)
 return { root, glow }
}

export function createCeilingFan(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CeilingFan'
 const wood = k.toon('b6845e', '7c5438', 'dfb08a')
 const metal = k.toon('e2e4ec', 'b0b4c4', 'ffffff')
 k.cyl(root, 0, -0.22, 0, 0.05, 0.05, 0.45, metal, 0.006, 10)
 const hub = k.group(root, 0, -0.45, 0)
 k.cyl(hub, 0, 0, 0, 0.28, 0.28, 0.14, metal, 0.008, 14)
 k.ball(hub, 0, -0.14, 0, 0.22, 0.16, 0.22, k.toon('fff4d0', 'dcc88c', 'ffffff'), 0.006, 12)
 for (let i = 0; i < 4; i++) {
  const a = (i / 4) * Math.PI * 2
  const b = k.box(hub, Math.cos(a) * 0.85, 0.02, Math.sin(a) * 0.85, 1.35, 0.04, 0.24, wood, 0.006)
  b.rotation.y = -a
 }
 k.applyOpts(root, opts)
 return { root, update(t) { hub.rotation.y = t * 2.4 } }
}

// ---------- BATHROOM PROPS ----------

export function createBathtub(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Bathtub'
 const porc = k.toon('fbfcff', 'ced4e2', 'ffffff')
 const chrome = k.toon('ccd4e0', '8e98aa', 'f4f8ff')
 const waterM = new T.MeshBasicMaterial({ color: 0x86e0f0, transparent: true, opacity: 0.78 })
 const foamM = k.toon('ffffff', 'dce8f4', 'ffffff')
 // Outer tub body + rim
 k.roundBox(root, 0, 0.52, 0, 2.85, 1.04, 1.48, 0.22, porc, 0.018)
 k.roundBox(root, 0, 1.04, 0, 2.95, 0.12, 1.58, 0.08, porc, 0.012)
 // Recessed water surface + bubble bath foam clusters
 const water = new T.Mesh(new T.BoxGeometry(2.42, 0.08, 1.12), waterM)
 water.position.set(0, 0.90, 0); root.add(water)
 const bubbles = []
 for (let i = 0; i < 12; i++) {
  const bx = -0.95 + (i % 6) * 0.36, bz = -0.26 + Math.floor(i / 6) * 0.52
  const b = k.ball(root, bx, 0.96, bz, 0.16 + (i % 3) * 0.05, 0.10, 0.16, foamM, 0.005, 8)
  bubbles.push(b)
 }
 // Cute rubber duck floating on water!
 const duck = k.group(root, 0.38, 0.98, 0.05)
 k.ball(duck, 0, 0.06, 0, 0.14, 0.10, 0.11, k.toon('ffd84c', 'cca020', 'fff098'), 0.005, 10)
 k.ball(duck, 0.10, 0.16, 0, 0.085, 0.085, 0.085, k.toon('ffd84c', 'cca020', 'fff098'), 0.005, 10)
 k.cone(duck, 0.19, 0.15, 0, 0.04, 0.08, k.toon('f4843c', 'b85418', 'ffb478'), 0, 6).rotation.z = -Math.PI / 2
 // Faucet + steam puffs
 k.cyl(root, -1.32, 1.24, 0, 0.045, 0.045, 0.32, chrome, 0.006, 10)
 k.box(root, -1.16, 1.36, 0, 0.32, 0.07, 0.08, chrome, 0.006)
 const steams = []
 const sM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 })
 for (let s = 0; s < 5; s++) {
  const sm = new T.Mesh(new T.IcosahedronGeometry(0.18, 1), sM)
  root.add(sm); steams.push(sm)
 }
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   duck.position.y = 0.98 + Math.sin(t * 2.4) * 0.025
   duck.rotation.z = Math.sin(t * 1.9) * 0.08
   duck.rotation.y = Math.sin(t * 0.7) * 0.25
   bubbles.forEach((b, i) => { b.position.y = 0.96 + Math.sin(t * 2.1 + i) * 0.015 })
   steams.forEach((sm, i) => {
    const ph = (t * 0.35 + i * 0.2) % 1
    sm.position.set(-0.6 + i * 0.32 + Math.sin(t + i) * 0.12, 1.15 + ph * 1.1, Math.cos(t + i) * 0.14)
    sm.scale.setScalar(0.6 + ph * 0.9)
   })
  },
 }
}

export function createShowerEnclosure(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'ShowerEnclosure'
 const porc = k.toon('f6f8fc', 'c6ccd8', 'ffffff')
 const chrome = k.toon('ccd4e0', '8e98aa', 'f4f8ff')
 const glassM = new T.MeshBasicMaterial({ color: 0xc2ecfa, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide })
 // Shower base tray
 k.roundBox(root, 0, 0.12, 0, 1.85, 0.24, 1.85, 0.06, porc, 0.012)
 // Glass partition walls (front & right)
 const g1 = new T.Mesh(new T.BoxGeometry(1.82, 3.35, 0.04), glassM); g1.position.set(0, 1.86, 0.90); root.add(g1)
 const g2 = new T.Mesh(new T.BoxGeometry(0.04, 3.35, 1.82), glassM); g2.position.set(0.90, 1.86, 0); root.add(g2)
 // Chrome frame + rain showerhead
 k.cyl(root, 0.90, 1.86, 0.90, 0.035, 0.035, 3.38, chrome, 0.005, 8)
 k.cyl(root, 0, 1.98, -0.82, 0.035, 0.035, 2.85, chrome, 0.005, 8)
 k.box(root, 0, 3.35, -0.52, 0.06, 0.06, 0.62, chrome, 0.005)
 k.cyl(root, 0, 3.28, -0.22, 0.26, 0.18, 0.08, chrome, 0.006, 14)
 // Animated falling shower streams
 const drops = []
 const dM = new T.MeshBasicMaterial({ color: 0xd4f4ff, transparent: true, opacity: 0.65 })
 for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2, r = 0.05 + (i % 3) * 0.07
  const d = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.38, 4), dM)
  d.userData = { ox: Math.cos(a) * r, oz: -0.22 + Math.sin(a) * r, off: i / 14 }
  root.add(d); drops.push(d)
 }
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   for (const d of drops) {
    const ph = (t * 2.2 + d.userData.off) % 1
    d.position.set(d.userData.ox, 3.15 - ph * 2.85, d.userData.oz)
   }
  },
 }
}

export function createVanityMirror(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'VanityMirror'
 const cab = k.toon('d8e4e0', '9eb2ac', 'f4fbf8')
 const porc = k.toon('fbfcff', 'ced4e2', 'ffffff')
 const chrome = k.toon('ccd4e0', '8e98aa', 'f4f8ff')
 const mirrorM = k.toon('d2f0ff', '8ec4e2', 'ffffff')
 k.roundBox(root, 0, 0.66, 0, 1.85, 1.32, 0.96, 0.05, cab, 0.014)
 k.roundBox(root, 0, 1.38, 0, 1.94, 0.10, 1.04, 0.04, porc, 0.010)
 // Basin & faucet
 k.cyl(root, 0, 1.48, 0.04, 0.44, 0.36, 0.14, porc, 0.008, 16)
 k.tube(root, [[0, 1.44, -0.34], [0, 1.82, -0.34], [0, 1.84, -0.14]], 0.032, chrome, 0.005, 8)
 // Toothbrush cup & soap dispenser
 k.cyl(root, 0.62, 1.54, -0.16, 0.075, 0.065, 0.22, k.toon('88c6e4', '5290b2', 'bce8ff'), 0.005, 10)
 k.cyl(root, -0.62, 1.58, -0.14, 0.085, 0.085, 0.26, k.toon('f4a498', 'be6c62', 'ffd2ca'), 0.005, 10)
 // Round illuminated mirror
 k.cyl(root, 0, 2.72, -0.44, 0.72, 0.72, 0.06, k.toon('fff4cc', 'd8c688', 'ffffff'), 0.008, 24).rotation.x = Math.PI / 2
 k.cyl(root, 0, 2.72, -0.40, 0.64, 0.64, 0.04, mirrorM, 0, 24).rotation.x = Math.PI / 2
 k.glassShine(root, 0, 2.72, -0.37, 0.85, 0.85)
 k.applyOpts(root, opts)
 return { root }
}

export function createToilet(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Toilet'
 const porc = k.toon('fbfcff', 'ced4e2', 'ffffff')
 const chrome = k.toon('ccd4e0', '8e98aa', 'f4f8ff')
 // Pedestal + bowl + lid + cistern tank
 k.cyl(root, 0, 0.34, 0.12, 0.28, 0.24, 0.68, porc, 0.012, 14)
 k.ball(root, 0, 0.68, 0.18, 0.38, 0.22, 0.48, porc, 0.012, 14)
 k.roundBox(root, 0, 0.84, 0.18, 0.72, 0.08, 0.86, 0.04, porc, 0.008)
 k.roundBox(root, 0, 1.18, -0.34, 0.74, 0.92, 0.36, 0.08, porc, 0.014)
 k.box(root, 0.24, 1.56, -0.16, 0.14, 0.05, 0.05, chrome, 0.004)
 // Toilet paper roll on side
 k.cyl(root, 0.62, 1.05, 0.05, 0.10, 0.10, 0.20, k.toon('ffffff', 'd8d4dc', 'ffffff'), 0.006, 12).rotation.z = Math.PI / 2
 k.applyOpts(root, opts)
 return { root }
}

export function createTowelRack(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TowelRack'
 const chrome = k.toon('ccd4e0', '8e98aa', 'f4f8ff')
 k.cyl(root, 0, 1.75, 0, 0.03, 0.03, 1.25, chrome, 0.005, 8).rotation.z = Math.PI / 2
 k.roundBox(root, -0.22, 1.38, 0.04, 0.48, 0.76, 0.12, 0.05, k.toon(opts.color1 || '8ec6d8', '5a92a6', 'c0ecfa'), 0.009)
 k.roundBox(root, 0.28, 1.44, 0.04, 0.38, 0.64, 0.11, 0.05, k.toon(opts.color2 || 'f4b898', 'be8062', 'ffdec8'), 0.009)
 k.applyOpts(root, opts)
 return { root }
}
