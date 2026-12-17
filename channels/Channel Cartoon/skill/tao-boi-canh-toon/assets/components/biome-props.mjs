// Specialized Biome Props for Nature, Coast, Canyon, Desert & River Megasets.
import { createKit } from '../core/toon.mjs'

// ---------- FOREST & RIVER PROPS ----------

export function createWoodenFootbridge(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'WoodenFootbridge'
 const len = opts.length || 14.0, w = opts.width || 3.4, archH = opts.arch || 1.35
 const wood = k.toon('a8764e', '6e4a2e', 'd4a276')
 const darkW = k.toon('7c5234', '4e321e', 'a67652')
 const planks = Math.round(len * 2.1)
 const yAt = u => Math.sin(u * Math.PI) * archH
 for (let i = 0; i <= planks; i++) {
  const u = i / planks, x = (u - 0.5) * len, y = yAt(u)
  const dy = (yAt(Math.min(1, u + 0.02)) - yAt(Math.max(0, u - 0.02))) / (0.04 * len)
  const p = k.roundBox(root, x, y, 0, len / planks - 0.06, 0.14, w, 0.03, wood, 0.010)
  p.rotation.z = Math.atan(dy)
 }
 // Curved beams & railing posts
 const posts = 7
 for (const sz of [-w / 2 + 0.12, w / 2 - 0.12]) {
  const railPts = [], midPts = [], beamPts = []
  for (let i = 0; i <= posts; i++) {
   const u = i / posts, x = (u - 0.5) * len, y = yAt(u)
   k.box(root, x, y + 0.72, sz, 0.18, 1.48, 0.18, darkW, 0.010)
   railPts.push([x, y + 1.42, sz])
   midPts.push([x, y + 0.78, sz])
   beamPts.push([x, y - 0.22, sz])
  }
  k.tube(root, railPts, 0.085, wood, 0.009, 8)
  k.tube(root, midPts, 0.055, wood, 0.007, 6)
  k.tube(root, beamPts, 0.14, darkW, 0.010, 8)
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createMossyLog(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MossyLog'
 const len = opts.length || 5.4
 const bark = k.toon('6c4a36', '422c1e', '966d54')
 const moss = k.toon('68b25c', '3c7838', '9ce28c')
 const c = k.cyl(root, 0, 0.36, 0, 0.38, 0.48, len, bark, 0.016, 10)
 c.rotation.z = Math.PI / 2
 for (let i = 0; i < 6; i++) {
  const mx = -len * 0.38 + i * (len * 0.15)
  k.ball(root, mx, 0.68, (i % 2 ? 0.12 : -0.10), 0.44, 0.18, 0.34, moss, 0.008, 8)
 }
 // Cute red-cap forest mushrooms growing on log
 for (const [mx, mz, s] of [[-1.2, 0.28, 1.0], [-0.95, 0.36, 0.65], [1.1, -0.25, 0.85]]) {
  k.cyl(root, mx, 0.78, mz, 0.04 * s, 0.06 * s, 0.22 * s, k.toon('f8efe0', 'cfc4b2', 'ffffff'), 0.004, 6)
  k.ball(root, mx, 0.90 * s + 0.05, mz, 0.16 * s, 0.11 * s, 0.16 * s, k.toon('e8685a', 'a8382e', 'ff988c'), 0.005, 8)
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createSunbeamShaft(T, opts = {}) {
 const len = opts.length || 28, rad = opts.radius || 3.4
 const geo = new T.CylinderGeometry(rad * 0.55, rad * 1.45, len, 12, 1, true)
 const mat = new T.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: opts.opacity ?? 0.095, depthWrite: false, side: T.DoubleSide })
 const mesh = new T.Mesh(geo, mat)
 mesh.rotation.z = opts.tiltZ ?? -0.42
 mesh.rotation.x = opts.tiltX ?? 0.22
 if (opts.position) mesh.position.set(...opts.position)
 mesh.name = 'SunbeamShaft'
 return mesh
}

// ---------- COASTAL & MARINE PROPS ----------

export function createLighthouse(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Lighthouse'
 const white = k.toon('fcf8f2', 'cfd0dc', 'ffffff')
 const red = k.toon('e26258', 'a2342e', 'ff968e')
 const dark = k.toon('3e465c', '222838', '667292')
 const glass = k.toon('fff4b8', 'e2c262', 'ffffff')
 // Stone foundation & red-white striped tapered tower
 k.cyl(root, 0, 1.2, 0, 4.4, 5.0, 2.4, k.toon('9ca0b0', '6a6e80', 'c8ccd8'), 0.028, 12)
 for (let i = 0; i < 6; i++) {
  const y = 2.4 + i * 3.1
  const rBot = 3.55 - i * 0.30, rTop = 3.25 - i * 0.30
  k.cyl(root, 0, y + 1.55, 0, rTop, rBot, 3.12, i % 2 === 0 ? white : red, 0.022, 16)
 }
 // Gallery balcony & lantern room
 k.cyl(root, 0, 21.3, 0, 2.45, 2.15, 0.65, dark, 0.020, 16)
 k.cyl(root, 0, 22.8, 0, 1.65, 1.65, 2.4, glass, 0.016, 16)
 k.cone(root, 0, 24.9, 0, 2.15, 2.1, red, 0.022, 16)
 k.ball(root, 0, 26.05, 0, 0.28, 0.28, 0.28, k.toon('f4ca5c', 'b88c24', 'ffeaa0'), 0.010, 10)
 // Small keeper cottage attached at base
 k.box(root, 4.8, 2.3, 0, 5.2, 4.2, 4.6, white, 0.024)
 k.gableRoof(root, 4.8, 4.4, 0, 5.8, 1.9, 5.0, red, 0.022)
 // Rotating lighthouse light beam!
 const beamG = k.group(root, 0, 22.8, 0)
 const beamMat = new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide })
 for (const dir of [-1, 1]) {
  const coneG = new T.ConeGeometry(4.2, 34, 14, 1, true)
  coneG.rotateZ(dir * Math.PI / 2)
  coneG.translate(dir * 17.5, 0, 0)
  beamG.add(new T.Mesh(coneG, beamMat))
 }
 k.applyOpts(root, opts)
 return { root, beamG, update(t) { beamG.rotation.y = t * 0.85 } }
}

export function createWoodenPier(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'WoodenPier'
 const len = opts.length || 30, w = opts.width || 5.2
 const wood = k.toon('b2825a', '7a5436', 'dcaf88')
 const postM = k.toon('745036', '48301e', '9e7454')
 const ropeM = k.toon('d8c298', 'a28c64', 'f6e4be')
 // Support pilings deep into seabed
 for (let z = 0; z <= len; z += 5.0) {
  for (const sx of [-w / 2 + 0.35, w / 2 - 0.35]) {
   k.cyl(root, sx, 0.4, z, 0.26, 0.28, 5.4, postM, 0.014, 8)
   k.cyl(root, sx, 2.85, z, 0.28, 0.26, 1.35, postM, 0.012, 8) // mooring bollard
  }
  k.box(root, 0, 1.95, z, w + 0.2, 0.26, 0.30, postM, 0.012)
 }
 // Deck planks
 const count = Math.round(len * 1.4)
 for (let i = 0; i < count; i++) {
  k.box(root, 0, 2.18, (i + 0.5) * (len / count), w, 0.16, (len / count) - 0.08, wood, 0.008)
 }
 // Draped safety ropes between bollards
 for (const sx of [-w / 2 + 0.35, w / 2 - 0.35]) {
  for (let z = 0; z < len; z += 5.0) {
   k.tube(root, [[sx, 3.25, z], [sx, 2.82, z + 2.5], [sx, 3.25, z + 5.0]], 0.06, ropeM, 0.006, 6)
  }
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createSailboat(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'Sailboat'
 const hull = k.toon(opts.color || 'f8f4ee', 'c8c4be', 'ffffff')
 const stripe = k.toon(opts.accent || '3b78b8', '244e80', '74ace4')
 const wood = k.toon('a8764c', '704a2c', 'd6a476')
 const sail = k.toon('fffcf6', 'dad4cc', 'ffffff')
 // Sleek pointed boat hull
 const hullG = new T.BoxGeometry(2.6, 1.05, 6.8, 4, 2, 8)
 const p = hullG.attributes.position
 for (let i = 0; i < p.count; i++) {
  const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
  const taper = z > 0 ? Math.max(0.06, 1 - Math.pow(z / 3.4, 1.6)) : Math.max(0.65, 1 + z * 0.08)
  const keel = y < 0 ? 0.62 : 1.0
  p.setX(i, x * taper * keel)
 }
 hullG.computeVertexNormals()
 k.mesh(root, hullG, hull, 0.018).position.y = 0.25
 k.box(root, 0, 0.78, -0.2, 2.1, 0.14, 5.2, wood, 0.010)
 k.roundBox(root, 0, 1.15, -0.7, 1.55, 0.65, 2.2, 0.12, stripe, 0.012)
 // Mast & billowing triangular sails
 k.cyl(root, 0, 4.4, 0.2, 0.09, 0.13, 7.6, wood, 0.010, 8)
 const s1 = new T.Shape(); s1.moveTo(0, 0); s1.lineTo(0, 5.8); s1.lineTo(-2.7, 0.2); s1.closePath()
 const m1 = k.extrudeShape(root, s1, 0.08, sail, 0.012)
 m1.rotation.y = Math.PI / 2; m1.position.set(0, 1.6, 0.05)
 const s2 = new T.Shape(); s2.moveTo(0, 0); s2.lineTo(0, 4.9); s2.lineTo(2.3, 0.1); s2.closePath()
 const m2 = k.extrudeShape(root, s2, 0.07, stripe, 0.010)
 m2.rotation.y = Math.PI / 2; m2.position.set(0, 1.5, 0.45)
 k.applyOpts(root, opts)
 const baseY = root.position.y, phase = (opts.seed || 1) * 1.7
 return {
  root,
  update(t) {
   root.position.y = baseY + Math.sin(t * 1.6 + phase) * 0.20
   root.rotation.z = Math.sin(t * 1.3 + phase) * 0.06
   root.rotation.x = Math.cos(t * 1.1 + phase) * 0.03
  },
 }
}

export function createBeachUmbrellaSet(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'BeachUmbrella'
 const c1 = k.toon(opts.color || 'e86c64', 'a83c36', 'ff9e96')
 const c2 = k.toon('fffbf4', 'd4cec6', 'ffffff')
 const pole = k.toon('d2a474', '986e46', 'f2caa0')
 const g = k.group(root, 0, 0, 0); g.rotation.z = 0.10
 k.cyl(g, 0, 1.65, 0, 0.055, 0.06, 3.3, pole, 0.008, 8)
 // Striped octagonal umbrella canopy
 k.cone(g, 0, 3.15, 0, 2.25, 0.82, c1, 0.016, 12)
 k.cone(g, 0, 3.20, 0, 1.55, 0.56, c2, 0.008, 12)
 // 2 wooden beach loungers + colorful towel
 for (const sx of [-1.25, 1.25]) {
  const ch = k.group(root, sx, 0, 0.55)
  k.roundBox(ch, 0, 0.42, 0, 0.92, 0.14, 2.15, 0.05, pole, 0.010)
  const back = k.roundBox(ch, 0, 0.72, -0.95, 0.88, 0.12, 0.95, 0.05, c1, 0.010)
  back.rotation.x = 0.62
  k.box(ch, 0, 0.52, 0.25, 0.76, 0.04, 1.35, sx < 0 ? k.toon('6cc4d8', '3c8ca4', 'a8ecfa') : c1, 0.006)
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createTikiHut(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TikiHut'
 const bamboo = k.toon('c89a64', '8e6438', 'e8c28e')
 const thatch = k.toon('d8b468', '9e7c38', 'f8de98')
 const counter = k.toon('a87448', '6e4628', 'd4a072')
 k.roundBox(root, 0, 0.18, 0, 5.2, 0.36, 4.4, 0.08, bamboo, 0.016)
 for (const sx of [-2.2, 2.2]) for (const sz of [-1.8, 1.8]) k.cyl(root, sx, 1.95, sz, 0.14, 0.16, 3.5, bamboo, 0.012, 8)
 k.roundBox(root, 0, 0.96, 1.55, 4.0, 1.28, 0.85, 0.06, counter, 0.014)
 // Layered thatched roof
 k.cone(root, 0, 4.15, 0, 4.25, 1.95, thatch, 0.024, 10)
 k.cone(root, 0, 4.75, 0, 2.85, 1.25, k.toon('e2be72', 'a88640', 'ffe6a4'), 0.016, 10)
 k.applyOpts(root, opts)
 return { root }
}

// ---------- CANYON & DESERT PROPS ----------

export function createNaturalRockArch(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NaturalRockArch'
 const span = opts.span || 34, height = opts.height || 24
 const rockM = k.toon(opts.color || 'c67856', '8a4832', 'eba07a')
 const strataM = k.toon(opts.strata || 'd8926a', '9c5c3e', 'f8ba94')
 const segs = 13
 for (let i = 0; i <= segs; i++) {
  const u = i / segs, ang = u * Math.PI
  const x = -Math.cos(ang) * (span * 0.5)
  const y = Math.sin(ang) * height
  const thick = 3.2 + (1 - Math.sin(ang)) * 3.4
  const g = k.rockGeo(thick * 1.15, thick * 0.88, thick * 1.05, 17 + i * 5)
  const m = k.mesh(root, g, i % 3 === 0 ? strataM : rockM, 0.032)
  m.position.set(x, y, (i % 2 ? 0.5 : -0.5))
  m.rotation.z = ang - Math.PI / 2
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createRopeBridge(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'RopeBridge'
 const span = opts.span || 26, sag = opts.sag || 2.2
 const wood = k.toon('9c6c46', '664228', 'c6966e')
 const rope = k.toon('d6be8c', '9c8456', 'f4e2b4')
 const deckG = k.group(root, 0, 0, 0)
 const planks = 24
 for (let i = 0; i <= planks; i++) {
  const u = i / planks, x = (u - 0.5) * span
  const y = -Math.sin(u * Math.PI) * sag
  k.box(deckG, x, y, 0, 0.62, 0.10, 2.2, wood, 0.008)
 }
 for (const sz of [-1.15, 1.15]) {
  const topPts = [], botPts = []
  for (let i = 0; i <= 10; i++) {
   const u = i / 10, x = (u - 0.5) * span, y = -Math.sin(u * Math.PI) * sag
   botPts.push([x, y, sz]); topPts.push([x, y + 1.35, sz])
   if (i % 2 === 0) k.cyl(deckG, x, y + 0.68, sz, 0.025, 0.025, 1.35, rope, 0, 5)
  }
  k.tube(deckG, botPts, 0.07, rope, 0.006, 6)
  k.tube(deckG, topPts, 0.06, rope, 0.006, 6)
  for (const ex of [-span / 2, span / 2]) k.cyl(root, ex, 0.85, sz, 0.16, 0.18, 2.8, wood, 0.012, 8)
 }
 k.applyOpts(root, opts)
 return { root, update(t) { deckG.rotation.x = Math.sin(t * 1.4) * 0.032 } }
}

export function createDesertTent(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'DesertTent'
 const fabric = k.toon(opts.color || 'f4e6cc', 'c2b092', 'fffaf0')
 const stripe = k.toon(opts.accent || 'd4644e', '963c2c', 'f89682')
 const pole = k.toon('8a5c3a', '583822', 'b6845e')
 // Layered nomad pavilion tent
 k.cone(root, 0, 2.45, 0, 4.4, 3.2, fabric, 0.022, 6)
 k.cone(root, 0, 3.15, 0, 2.6, 1.7, stripe, 0.014, 6)
 k.cyl(root, 0, 2.1, 0, 0.10, 0.12, 4.2, pole, 0.008, 8)
 // Woven desert rug in front & ceramic amphoras
 k.box(root, 0, 0.04, 3.4, 3.2, 0.06, 2.2, stripe, 0.008)
 k.box(root, 0, 0.06, 3.4, 2.4, 0.04, 1.5, k.toon('f4ca62', 'bc9030', 'ffea9e'), 0)
 for (const [ax, az, s] of [[-2.4, 2.2, 1.0], [-2.9, 1.7, 0.72], [2.5, 2.0, 0.85]]) {
  k.ball(root, ax, 0.45 * s, az, 0.36 * s, 0.48 * s, 0.36 * s, k.toon('cf7e56', '924e30', 'f4a882'), 0.009, 10)
  k.cyl(root, ax, 0.92 * s, az, 0.16 * s, 0.12 * s, 0.32 * s, k.toon('cf7e56', '924e30', 'f4a882'), 0.006, 10)
 }
 k.applyOpts(root, opts)
 return { root }
}

export function createDesertMesa(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'DesertMesa'
 const w = opts.width || 38, h = opts.height || 26, d = opts.depth || 26
 const baseM = k.toon('cc7852', '8e482c', 'f0a278')
 const bandM = k.toon('df9668', 'a05e3a', 'ffc094')
 const capM = k.toon('b85c42', '7c3624', 'de866a')
 // Stepped flat-topped red mesa rock
 k.cyl(root, 0, h * 0.22, 0, w * 0.56, w * 0.72, h * 0.44, baseM, 0.036, 9)
 k.cyl(root, 0, h * 0.56, 0, w * 0.44, w * 0.54, h * 0.28, bandM, 0.030, 9)
 k.cyl(root, 0, h * 0.84, 0, w * 0.40, w * 0.42, h * 0.30, capM, 0.028, 9)
 root.scale.z = d / w
 k.applyOpts(root, opts)
 return { root }
}

export function createSoaringBird(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SoaringBird'
 const col = k.toon(opts.color || '5a4438', '36261e', '886c5c')
 k.ball(root, 0, 0, 0, 0.22, 0.16, 0.65, col, 0.006, 8)
 const wL = k.group(root, -0.15, 0.04, 0), wR = k.group(root, 0.15, 0.04, 0)
 k.box(wL, -0.78, 0, 0, 1.55, 0.06, 0.44, col, 0.005)
 k.box(wR, 0.78, 0, 0, 1.55, 0.06, 0.44, col, 0.005)
 const r = opts.orbitRadius || 48, cy = opts.height || 36, spd = opts.speed || 0.28, ph = opts.phase || 0
 return {
  root,
  update(t) {
   const a = t * spd + ph
   root.position.set(Math.cos(a) * r, cy + Math.sin(a * 2) * 2.2, Math.sin(a) * r)
   root.rotation.y = -a
   const flap = Math.sin(t * 4.5 + ph) * 0.28
   wL.rotation.z = flap; wR.rotation.z = -flap
  },
 }
}
