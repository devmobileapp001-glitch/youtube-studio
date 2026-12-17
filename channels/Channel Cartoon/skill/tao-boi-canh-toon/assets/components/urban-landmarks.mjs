// Iconic Urban Architecture & Street Props for New York & London Megasets.
import { createKit } from '../core/toon.mjs'

// ---------- NEW YORK LANDMARKS & STREET PROPS ----------

// Stepped Art-Deco Skyscraper (Empire State / Chrysler silhouette) with rooftop spire & lit window grids
export function createNYArtDecoTower(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYArtDecoTower'
 const stone = k.toon(opts.color || 'd8d4ce', '9e9a98', 'faf8f4')
 const trim = k.toon('b6b4bc', '7e7c8a', 'e4e2ec')
 const glass = k.toon('80b8dc', '4878a4', 'c8ebff')
 const spireM = k.toon('dce2ec', '98a2b4', 'ffffff')
 const H = opts.height || 72, W = opts.width || 16

 // 4 stepped Art-Deco setbacks
 const tiers = [
  [W, H * 0.24, W, H * 0.12],
  [W * 0.78, H * 0.34, W * 0.78, H * 0.41],
  [W * 0.56, H * 0.24, W * 0.56, H * 0.70],
  [W * 0.34, H * 0.12, W * 0.34, H * 0.88],
 ]
 for (const [tw, th, td, cy] of tiers) {
  k.box(root, 0, cy, 0, tw, th, td, stone, 0.045)
  k.box(root, 0, cy + th / 2 + 0.25, 0, tw + 0.45, 0.5, td + 0.45, trim, 0.025)
  // Vertical Art-Deco window strips on all 4 facades
  const cols = Math.max(2, Math.floor(tw / 2.6))
  for (let i = 0; i < cols; i++) {
   const off = (i - (cols - 1) / 2) * (tw * 0.78 / cols)
   for (const s of [-1, 1]) {
    k.box(root, off, cy, s * (td / 2 + 0.06), 1.15, th * 0.84, 0.08, glass, 0)
    k.box(root, s * (tw / 2 + 0.06), cy, off, 0.08, th * 0.84, 1.15, glass, 0)
   }
  }
 }
 // Tall metallic needle spire + red aviation beacon
 k.cyl(root, 0, H * 0.94 + 7.5, 0, 0.16, 1.45, 16, spireM, 0.022, 10)
 const beacon = new T.Mesh(new T.SphereGeometry(0.55, 8, 6), new T.MeshBasicMaterial({ color: 0xff5248 }))
 beacon.position.set(0, H * 0.94 + 16.0, 0); root.add(beacon)

 k.applyOpts(root, opts)
 return { root, beacon }
}

// Classic Manhattan Brick Apartment / Brownstone with exterior zigzag fire escape & rooftop wooden water tower!
export function createNYBrownstone(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYBrownstone'
 const floors = opts.floors || 4
 const W = opts.width || 11.5, D = opts.depth || 10.5, flH = 3.6, H = floors * flH
 const brick = k.toon(opts.color || 'b86854', '7e3e30', 'e2947e')
 const trim = k.toon('dcd4c8', 'a69e94', 'faf6ee')
 const iron = k.toon('343846', '1c1e28', '586076')
 const glass = k.toon('84c0e0', '4c7ea8', 'ccf0ff')
 const wood = k.toon('a87a52', '704c30', 'd4a87e')

 // Main brick mass + cornice ledge
 k.box(root, 0, H / 2, 0, W, H, D, brick, 0.032)
 k.roundBox(root, 0, H + 0.35, 0, W + 0.55, 0.72, D + 0.55, 0.08, trim, 0.024)
 // Classic stoop front stairs + doorway
 k.roundBox(root, -W * 0.25, 0.52, D / 2 + 0.95, 2.8, 1.04, 1.9, 0.06, trim, 0.016)
 k.box(root, -W * 0.25, 2.35, D / 2 + 0.06, 1.65, 2.65, 0.12, k.toon('5c3c2e', '362018', '8a624e'), 0.014)

 // Rows of framed windows + zigzag iron fire-escape balconies on right half of facade
 for (let f = 0; f < floors; f++) {
  const wy = 2.1 + f * flH
  for (const wx of [-W * 0.32, 0, W * 0.32]) {
   if (f === 0 && wx < 0) continue
   k.box(root, wx, wy, D / 2 + 0.05, 1.75, 1.95, 0.10, trim, 0.010)
   k.box(root, wx, wy, D / 2 + 0.10, 1.48, 1.68, 0.04, glass, 0)
  }
  if (f > 0) {
   // Iron fire-escape balcony & diagonal ladder
   const bx = W * 0.16, by = wy - 1.05
   k.box(root, bx, by, D / 2 + 0.65, 4.6, 0.10, 1.15, iron, 0.008)
   k.box(root, bx, by + 0.65, D / 2 + 1.18, 4.6, 0.10, 0.10, iron, 0.006)
   for (let rx = -2.0; rx <= 2.0; rx += 0.8) k.box(root, bx + rx, by + 0.34, D / 2 + 1.18, 0.06, 0.65, 0.06, iron, 0)
   if (f < floors - 1) {
    const lad = k.box(root, bx, by + flH * 0.5, D / 2 + 0.85, 0.18, flH * 1.18, 0.12, iron, 0.006)
    lad.rotation.z = f % 2 ? 0.55 : -0.55
   }
  }
 }

 // Iconic NYC wooden rooftop water tower on steel legs!
 if (opts.waterTower !== false) {
  const wt = k.group(root, W * 0.22, H + 0.72, -D * 0.16)
  for (const sx of [-0.9, 0.9]) for (const sz of [-0.9, 0.9]) k.cyl(wt, sx, 1.25, sz, 0.09, 0.11, 2.5, iron, 0.008, 6)
  k.cyl(wt, 0, 3.65, 0, 1.38, 1.44, 2.5, wood, 0.018, 12)
  k.cone(wt, 0, 5.45, 0, 1.56, 1.15, k.toon('5c6472', '363c48', '8892a4'), 0.016, 12)
 }
 k.applyOpts(root, opts)
 return { root }
}

// NYC Subway Entrance with green railings & glowing globe lamps
export function createNYSubwayEntrance(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYSubway'
 const green = k.toon('3e7858', '244c36', '6ca886')
 const stone = k.toon('c6c2bc', '8e8a86', 'ece8e2')
 const dark = k.toon('222634', '12141c', '3c4258')
 k.box(root, 0, 0.12, 0, 3.4, 0.24, 5.4, dark, 0) // stairwell opening
 // Side curbs + green wrought-iron railings
 for (const sx of [-1.75, 1.75]) {
  k.box(root, sx, 0.35, 0, 0.28, 0.70, 5.6, stone, 0.010)
  k.box(root, sx, 1.32, 0, 0.12, 0.12, 5.6, green, 0.008)
  for (let z = -2.4; z <= 2.4; z += 0.8) k.box(root, sx, 0.92, z, 0.07, 0.82, 0.07, green, 0)
 }
 // Entrance archway & twin glowing globes
 for (const sx of [-1.75, 1.75]) {
  k.cyl(root, sx, 1.95, 2.75, 0.10, 0.12, 3.4, green, 0.008, 8)
  k.ball(root, sx, 3.85, 2.75, 0.26, 0.26, 0.26, k.toon('94f0b4', '4ca870', 'e2ffec'), 0.008, 10)
 }
 k.box(root, 0, 3.42, 2.75, 3.7, 0.62, 0.22, dark, 0.010)
 k.box(root, 0, 3.42, 2.88, 3.2, 0.26, 0.04, k.toon('fffbf2', 'd2ccc4', 'ffffff'), 0)
 k.applyOpts(root, opts)
 return { root }
}

// NYC Street Props: Red Fire Hydrant, Hotdog Cart & Illuminated Billboard
export function createNYHotdogCart(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYHotdogCart'
 const steel = k.toon('cfd6e2', '929cae', 'f4f8ff')
 const blue = k.toon('3b78b8', '224e80', '74b0ea')
 const yellow = k.toon('f4ca4c', 'b88e20', 'ffea96')
 k.roundBox(root, 0, 1.05, 0, 2.4, 1.15, 1.35, 0.08, steel, 0.014)
 k.box(root, 0, 1.05, 0.70, 2.1, 0.72, 0.04, blue, 0)
 for (const sx of [-0.75, 0.75]) k.cyl(root, sx, 0.44, 0, 0.44, 0.44, 0.18, k.toon('343846', '1c1e28', '586076'), 0.010, 14).rotation.x = Math.PI / 2
 k.cyl(root, 0, 2.55, 0, 0.055, 0.06, 2.2, steel, 0.006, 8)
 k.cone(root, 0, 3.55, 0, 2.1, 0.78, yellow, 0.016, 10)
 k.cone(root, 0, 3.60, 0, 1.4, 0.52, blue, 0.008, 10)
 k.applyOpts(root, opts)
 return { root }
}

export function createNYFireHydrant(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYFireHydrant'
 const red = k.toon('e2544a', '9e2a24', 'ff8c84')
 k.cyl(root, 0, 0.52, 0, 0.24, 0.28, 1.04, red, 0.010, 10)
 k.ball(root, 0, 1.08, 0, 0.26, 0.18, 0.26, red, 0.008, 10)
 k.cyl(root, 0, 0.72, 0, 0.11, 0.11, 0.76, red, 0.007, 8).rotation.z = Math.PI / 2
 k.applyOpts(root, opts)
 return { root }
}

export function createNYBillboard(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYBillboard'
 const w = opts.width || 8.5, h = opts.height || 5.2
 k.box(root, 0, 0, 0, w + 0.5, h + 0.5, 0.45, k.toon('2c3040', '161822', '50566e'), 0.016)
 const screenM = new T.MeshBasicMaterial({ color: new T.Color('#' + (opts.color || 'ff84a8')) })
 const scr = new T.Mesh(new T.PlaneGeometry(w, h), screenM)
 scr.position.z = 0.26; root.add(scr)
 // Geometric graphic accent bars on the billboard
 k.box(root, -w * 0.2, h * 0.12, 0.28, w * 0.45, h * 0.28, 0.04, k.toon('fff4b8', 'dcc678', 'ffffff'), 0)
 k.box(root, w * 0.18, -h * 0.18, 0.28, w * 0.52, h * 0.22, 0.04, k.toon('74e0f8', '3ca4c4', 'c8f8ff'), 0)
 k.applyOpts(root, opts)
 return { root, screenM }
}

// ---------- LONDON LANDMARKS & STREET PROPS ----------

// Iconic London Gothic Clock Tower (Big Ben / Elizabeth Tower — v4 Hyper-Detailed Gothic Masterpiece ~108u!)
// Full Palace of Westminster with River Terrace, Gothic Buttresses, Central Spire Tower & Detailed Victoria Tower!
export function createLondonClockTower(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'LondonClockTower'
 const stone = k.toon('ebdcb8', 'b2a07a', 'fff6dc')
 const stoneMid = k.toon('dcc8a0', 'a28e68', 'f8ebd0')
 const stoneDark = k.toon('c8b288', '8e7a56', 'ebd9b2')
 const roof = k.toon('344456', '1c2634', '5c728c')
 const gold = k.toon('f4ca54', 'b88e22', 'ffea96')
 const dark = k.toon('242232', '12101a', '46425c')
 const glass = k.toon('6ca6cc', '3c6a92', 'bce8ff')

 // 1. BIG BEN (ELIZABETH TOWER) — Stepped Gothic Base + Deeply Fluted Shaft with Recessed Lancet Windows!
 k.box(root, 0, 3.5, 0, 16.0, 7.0, 16.0, stoneDark, 0.040)
 k.box(root, 0, 35.5, 0, 13.6, 58.0, 13.6, stone, 0.042)
 // 4 Heavy corner buttresses + vertical Gothic stone tracery ribs & tall slit windows on all 4 sides
 for (const sx of [-6.5, 6.5]) for (const sz of [-6.5, 6.5]) k.box(root, sx, 35.5, sz, 1.5, 59, 1.5, stoneMid, 0.016)
 for (let side = 0; side < 4; side++) {
  const g = k.group(root, 0, 0, 0); g.rotation.y = side * Math.PI / 2
  for (const bx of [-4.6, -2.3, 0, 2.3, 4.6]) k.box(g, bx, 35.5, 6.95, 0.52, 57, 0.42, stoneDark, 0.010)
  // 5 tiers of authentic narrow vertical Gothic windows running up the shaft!
  for (const wy of [14, 24, 34, 44, 54]) {
   for (const wx of [-3.45, -1.15, 1.15, 3.45]) {
    k.box(g, wx, wy, 6.92, 1.05, 5.2, 0.16, glass, 0)
    k.box(g, wx, wy + 2.75, 6.98, 1.25, 0.35, 0.24, stoneDark, 0)
   }
   k.box(g, 0, wy - 3.6, 7.02, 13.8, 0.65, 0.38, stoneDark, 0.008) // horizontal Gothic stringcourse
  }
  // Ornate gilded shield band & Latin inscription frieze directly beneath the clock!
  k.box(g, 0, 62.2, 7.35, 14.6, 2.0, 0.55, stoneDark, 0.014)
  k.box(g, 0, 64.0, 7.65, 15.2, 1.45, 0.45, gold, 0.012)
  for (let sh = -5.5; sh <= 5.5; sh += 2.2) k.box(g, sh, 62.2, 7.68, 1.05, 1.25, 0.18, gold, 0)
 }

 // 2. OVERHANGING CLOCK CHAMBER (65u -> 80u) with Corner Pinnacles, Ornate Spandrel Frame & 4 Monumental Dials!
 k.box(root, 0, 72.5, 0, 15.8, 15.2, 15.8, stoneMid, 0.038)
 k.box(root, 0, 80.4, 0, 16.6, 1.1, 16.6, gold, 0.018) // gilded gallery cornice
 for (const sx of [-7.6, 7.6]) for (const sz of [-7.6, 7.6]) {
  k.box(root, sx, 74.8, sz, 1.75, 20.5, 1.75, stone, 0.018)
  k.cone(root, sx, 87.2, sz, 1.35, 5.0, gold, 0.014, 4).rotation.y = Math.PI / 4
 }

 const dialM = new T.MeshBasicMaterial({ color: 0xfff5d4 })
 const hands = []
 for (let side = 0; side < 4; side++) {
  const cg = k.group(root, 0, 72.5, 0); cg.rotation.y = side * Math.PI / 2
  // Recessed gilded square surround framing the circular clock face
  k.box(cg, 0, 0, 7.92, 11.4, 11.4, 0.25, stoneDark, 0.014)
  for (const cx of [-4.6, 4.6]) for (const cy of [-4.6, 4.6]) k.ball(cg, cx, cy, 8.06, 0.72, 0.72, 0.22, gold, 0, 8)
  const dial = new T.Mesh(new T.CircleGeometry(5.1, 36), dialM); dial.position.z = 8.08; cg.add(dial)
  k.torus(cg, 0, 0, 8.10, 5.22, 0.38, gold, 0.012, 32)
  k.torus(cg, 0, 0, 8.12, 3.80, 0.16, dark, 0, 28)
  k.torus(cg, 0, 0, 8.12, 2.25, 0.12, gold, 0, 24)
  // 12 Roman numerals ticks + outer minute ring ticks
  for (let h = 0; h < 12; h++) {
   const a = (h / 12) * Math.PI * 2
   const tick = k.box(cg, Math.sin(a) * 4.45, Math.cos(a) * 4.45, 8.15, 0.28, 0.92, 0.06, dark, 0)
   tick.rotation.z = -a
  }
  const minH = k.box(cg, 0, 1.65, 8.24, 0.34, 3.95, 0.08, dark, 0)
  k.box(cg, 1.15, 0, 8.20, 2.65, 0.42, 0.08, dark, 0)
  k.ball(cg, 0, 0, 8.28, 0.44, 0.44, 0.20, gold, 0, 10)
  hands.push(minH)
 }

 // 3. OPEN GOTHIC BELFRY, GREAT BELL & TWO-TIER SLATE SPIRE WITH DORMER WINDOWS (80u -> 112u!)
 k.box(root, 0, 84.2, 0, 11.6, 6.8, 11.6, k.toon('2a303c', '141820', '465064'), 0.024) // dark open belfry interior
 k.cyl(root, 0, 83.6, 0, 2.0, 2.9, 3.2, gold, 0.014, 14) // The Great Bell visible inside!
 for (let side = 0; side < 4; side++) {
  const bg = k.group(root, 0, 84.2, 0); bg.rotation.y = side * Math.PI / 2
  for (const px of [-5.2, -1.8, 1.8, 5.2]) k.box(bg, px, 0, 5.8, 1.05, 6.8, 0.9, stone, 0.012)
  k.box(bg, 0, 3.2, 5.8, 11.6, 0.85, 1.0, stoneDark, 0.010)
 }
 // Lower steep slate roof + miniature dormer windows on all 4 sides + Ayrton Light lantern + tall golden spire!
 k.cone(root, 0, 94.5, 0, 9.8, 14.8, roof, 0.036, 4).rotation.y = Math.PI / 4
 for (let side = 0; side < 4; side++) {
  const dg = k.group(root, 0, 91.5, 0); dg.rotation.y = side * Math.PI / 2
  for (const dx of [-2.2, 2.2]) {
   k.box(dg, dx, 0, 4.9, 1.25, 2.2, 1.6, stoneMid, 0.008)
   k.box(dg, dx, 0, 5.72, 0.82, 1.5, 0.08, glass, 0)
   k.cone(dg, dx, 1.65, 4.9, 0.95, 1.35, gold, 0.008, 4).rotation.y = Math.PI / 4
  }
 }
 k.box(root, 0, 100.2, 0, 4.4, 2.6, 4.4, gold, 0.016) // Ayrton lantern gallery
 k.cone(root, 0, 105.6, 0, 3.8, 8.8, roof, 0.024, 4).rotation.y = Math.PI / 4
 k.cyl(root, 0, 111.0, 0, 0.24, 0.62, 4.6, gold, 0.012, 8)
 k.ball(root, 0, 113.5, 0, 0.88, 0.88, 0.88, gold, 0.010, 12)

 // 4. MONUMENTAL PALACE OF WESTMINSTER (Houses of Parliament: 86u Riverfront + River Terrace + Central Spire + Victoria Tower!)
 const palX = -46, palW = 78, palH = 28, palD = 20
 k.box(root, palX, palH / 2, 0, palW, palH, palD, stone, 0.042)
 k.box(root, palX, 2.0, palD / 2 + 2.8, palW + 4, 4.0, 5.6, stoneDark, 0.024) // Iconic Thames River Terrace!
 // Pitched slate roof + decorative iron cresting
 k.gableRoof(root, palX, palH, 0, palD + 0.8, 5.2, palW + 0.8, roof, 0.024).rotation.y = Math.PI / 2
 // Rich projecting Gothic bays, stone mullions, recessed arched windows & golden roofline pinnacles!
 for (let x = -80; x <= -12; x += 5.4) {
  for (const s of [-1, 1]) {
   // Projecting vertical Gothic stone buttress pier between every window bay
   k.box(root, x - 2.7, palH / 2 + 0.5, s * (palD / 2 + 0.42), 1.15, palH + 1.2, 0.95, stoneDark, 0.012)
   k.cone(root, x - 2.7, palH + 3.2, s * (palD / 2 + 0.42), 0.72, 4.2, gold, 0.010, 4).rotation.y = Math.PI / 4
   // 3 Tiers of Gothic lancet windows with stone transoms
   for (const [wy, wh] of [[6.8, 4.8], [14.6, 5.2], [22.4, 4.4]]) {
    k.box(root, x, wy, s * (palD / 2 + 0.08), 3.1, wh, 0.16, glass, 0.006)
    k.box(root, x, wy, s * (palD / 2 + 0.16), 0.24, wh, 0.14, stoneMid, 0)
    k.box(root, x, wy + wh * 0.52, s * (palD / 2 + 0.18), 3.4, 0.42, 0.28, stoneDark, 0)
   }
  }
 }
 // Iconic Slender Octagonal Central Tower Spire rising between Big Ben & Victoria Tower!
 k.cyl(root, -48, 41, -1.5, 6.2, 7.0, 22, stoneMid, 0.026, 8)
 k.cone(root, -48, 64, -1.5, 6.6, 26, roof, 0.028, 8)
 k.cyl(root, -48, 79, -1.5, 0.25, 0.5, 6.5, gold, 0.010, 8)

 // Detailed Square Gothic Victoria Tower on West end (66u tall + Sovereign's Entrance arch + 4 corner turrets + Union flag!)
 const vx = -92
 k.box(root, vx, 32, 0, 18.5, 64, 18.5, stone, 0.042)
 k.box(root, vx, 65, 0, 19.6, 2.4, 19.6, stoneDark, 0.024)
 // Grand arched Sovereign's Entrance + 4 tiers of triple Gothic windows
 for (const s of [-1, 1]) {
  k.box(root, vx, 6.5, s * 9.35, 6.8, 11.5, 0.5, stoneDark, 0.014)
  k.box(root, vx, 5.5, s * 9.52, 4.8, 9.2, 0.25, k.toon('282c3a', '141620', '4a5268'), 0)
  for (const wy of [20, 32, 44, 55]) {
   for (const ox of [-4.6, 0, 4.6]) k.box(root, vx + ox, wy, s * 9.32, 2.4, 6.8, 0.18, glass, 0.006)
  }
 }
 for (const sx of [-8.8, 8.8]) for (const sz of [-8.8, 8.8]) {
  k.box(root, vx + sx, 34, sz, 2.4, 68, 2.4, stoneMid, 0.016)
  k.cone(root, vx + sx, 72.5, sz, 1.55, 9.0, gold, 0.014, 4).rotation.y = Math.PI / 4
 }
 k.cyl(root, vx, 73.5, 0, 0.22, 0.28, 15, gold, 0.010, 6)
 k.box(root, vx + 3.8, 78.5, 0, 7.4, 4.2, 0.18, k.toon('d83c3c', '942022', 'ff7272'), 0.008)
 k.box(root, vx + 3.8, 78.5, 0.10, 7.4, 0.9, 0.08, k.toon('ffffff', 'dcd8dc', 'ffffff'), 0)
 k.box(root, vx + 3.8, 78.5, 0.10, 0.9, 4.2, 0.08, k.toon('ffffff', 'dcd8dc', 'ffffff'), 0)

 k.applyOpts(root, opts)
 return {
  root,
  update(t) { for (const h of hands) h.rotation.z = -t * 0.18 },
 }
}

// Iconic Red London Double-Decker Bus (wheels rotate realistically!)
export function createLondonDoubleDecker(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'LondonDoubleDecker'
 const red = k.toon('de3c36', '9c1e1c', 'ff766e')
 const cream = k.toon('faf4e8', 'ccc4b8', 'ffffff')
 const glass = k.toon('84c8ec', '4a84b2', 'd2f4ff')
 const tire = k.toon('2c303e', '161822', '505870')
 const rim = k.toon('d8dce6', '9ca2b2', 'ffffff')

 // Lower & Upper red decks + cream stripe
 k.roundBox(root, 0, 1.65, 0, 9.6, 2.25, 2.75, 0.22, red, 0.024)
 k.roundBox(root, 0, 3.85, 0, 9.4, 2.15, 2.68, 0.26, red, 0.024)
 k.box(root, 0, 2.72, 0, 9.65, 0.24, 2.80, cream, 0.008)
 // Panoramic windows on both floors
 for (const wy of [1.85, 3.92]) {
  for (let wx = -3.4; wx <= 3.4; wx += 1.7) {
   for (const sz of [-1, 1]) k.box(root, wx, wy, sz * 1.40, 1.32, 1.12, 0.06, glass, 0)
  }
 }
 // Front windshield + route display + headlights
 k.box(root, 4.82, 1.85, 0, 0.08, 1.15, 2.2, glass, 0)
 k.box(root, 4.74, 3.92, 0, 0.08, 1.10, 2.1, glass, 0)
 k.box(root, 4.78, 2.95, 0, 0.08, 0.45, 1.65, k.toon('242632', '12141c', '42465a'), 0)
 for (const sz of [-0.9, 0.9]) k.ball(root, 4.84, 1.0, sz, 0.18, 0.18, 0.12, k.toon('fff4b8', 'd6c268', 'ffffff'), 0.006, 8)
 // 4 spinning wheels
 const wheels = []
 for (const wx of [-2.85, 2.95]) for (const sz of [-1.36, 1.36]) {
  const wg = k.group(root, wx, 0.62, sz)
  k.cyl(wg, 0, 0, 0, 0.62, 0.62, 0.32, tire, 0.012, 16).rotation.x = Math.PI / 2
  k.cyl(wg, 0, 0, sz > 0 ? 0.14 : -0.14, 0.34, 0.34, 0.08, rim, 0.006, 12).rotation.x = Math.PI / 2
  wheels.push(wg)
 }
 const spd = opts.speed ?? 0
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   if (!spd) return
   const ang = -(spd * t) / 0.62
   for (const w of wheels) w.rotation.z = ang
  },
 }
}

// Iconic Red K6 Telephone Box
export function createLondonPhoneBox(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'LondonPhoneBox'
 const red = k.toon('de3c36', '9c1e1c', 'ff766e')
 const glass = k.toon('9cd8f4', '5e9cc2', 'e4f8ff')
 k.box(root, 0, 1.85, 0, 1.48, 3.65, 1.48, red, 0.016)
 k.ball(root, 0, 3.72, 0, 0.76, 0.32, 0.76, red, 0.012, 12)
 for (let s = 0; s < 4; s++) {
  const g = k.group(root, 0, 2.05, 0); g.rotation.y = s * Math.PI / 2
  k.box(g, 0, 0, 0.76, 1.06, 2.25, 0.04, glass, 0)
  k.box(g, 0, 0, 0.78, 0.06, 2.25, 0.04, red, 0)
  for (const hy of [-0.6, 0, 0.6]) k.box(g, 0, hy, 0.78, 1.06, 0.06, 0.04, red, 0)
 }
 k.applyOpts(root, opts)
 return { root }
}

// Connected Victorian / Georgian London Rowhouse with brick facade, bay windows, chimney pots & optional Pub ground floor
export function createLondonRowhouse(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'LondonRowhouse'
 const W = opts.width || 11.0, D = opts.depth || 10.5, H = opts.height || 13.5
 const wall = k.toon(opts.color || 'c6745e', '8c4838', 'eba08a')
 const cream = k.toon('f4ece0', 'c6beb2', 'ffffff')
 const roof = k.toon('465064', '283040', '707e98')
 const glass = k.toon('86c4e6', '4c82ad', 'cef2ff')
 const shopC = k.toon(opts.pubColor || '2d5a46', '1a382b', '528a70')

 k.box(root, 0, H / 2, 0, W, H, D, wall, 0.032)
 k.gableRoof(root, 0, H, 0, W + 0.4, 3.0, D + 0.3, roof, 0.024)
 // Chimney stack & terracotta pots
 k.box(root, W * 0.30, H + 2.4, -1.2, 1.6, 2.8, 1.4, wall, 0.016)
 for (const cx of [-0.42, 0, 0.42]) k.cyl(root, W * 0.30 + cx, H + 4.1, -1.2, 0.16, 0.18, 0.72, k.toon('c87858', '8c4c34', 'f0a484'), 0.008, 8)
 // Ground floor Victorian Pub / Shop frontage
 k.box(root, 0, 2.1, D / 2 + 0.12, W - 0.3, 4.1, 0.24, shopC, 0.016)
 k.box(root, 0, 4.25, D / 2 + 0.25, W + 0.1, 0.45, 0.42, k.toon('f4ca54', 'b88e22', 'ffea96'), 0.010)
 for (const gx of [-W * 0.28, W * 0.28]) k.box(root, gx, 2.15, D / 2 + 0.26, 2.9, 2.35, 0.06, glass, 0)
 k.box(root, 0, 1.75, D / 2 + 0.26, 1.55, 3.25, 0.08, k.toon('6c3c32', '42221c', '9c6254'), 0.010)
 // Upper Georgian sash windows with cream lintels & flower boxes
 for (const wy of [6.8, 10.6]) {
  for (const wx of [-W * 0.30, 0, W * 0.30]) {
   k.box(root, wx, wy, D / 2 + 0.06, 1.85, 2.35, 0.12, cream, 0.010)
   k.box(root, wx, wy, D / 2 + 0.12, 1.55, 2.02, 0.04, glass, 0)
   k.box(root, wx, wy - 1.25, D / 2 + 0.34, 1.75, 0.32, 0.36, k.toon('5e9c5a', '3a6c38', '8ed288'), 0.008)
  }
 }
 k.applyOpts(root, opts)
 return { root }
}

// Iconic Rotating London Eye Observation Wheel (82u tall, 24 glass capsules, A-frame support over the Thames!)
export function createLondonEye(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'LondonEye'
 const white = k.toon('f4f6fa', 'c4cad8', 'ffffff')
 const steel = k.toon('9aa4b6', '687286', 'd4dce8')
 const glass = k.toon('8ed4f4', '5092be', 'dbf6ff')
 const R = opts.radius || 32, hubY = R + 12

 for (const sx of [-10, 10]) {
  k.tube(root, [[sx, 0, -14], [0, hubY, 0]], 1.25, white, 0.028, 10)
 }
 k.cyl(root, 0, hubY, 0, 2.2, 2.2, 5.2, steel, 0.022, 16).rotation.x = Math.PI / 2
 const wheel = k.group(root, 0, hubY, 0)
 k.torus(wheel, 0, 0, -1.1, R, 0.65, white, 0.022, 48)
 k.torus(wheel, 0, 0, 1.1, R, 0.65, white, 0.022, 48)
 const pods = []
 const N = 24
 for (let i = 0; i < N; i++) {
  const a = (i / N) * Math.PI * 2
  const spoke = k.cyl(wheel, Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, 0, 0.14, 0.14, R, steel, 0, 5)
  spoke.rotation.z = a - Math.PI / 2
  const pod = k.group(wheel, Math.cos(a) * (R + 1.4), Math.sin(a) * (R + 1.4), 0)
  k.ball(pod, 0, 0, 0, 1.35, 1.15, 2.4, glass, 0.012, 10)
  k.box(pod, 0, -0.85, 0, 1.8, 0.35, 2.2, white, 0.008)
  pods.push(pod)
 }
 k.applyOpts(root, opts)
 return {
  root,
  update(t) {
   const rot = t * 0.08
   wheel.rotation.z = rot
   for (const p of pods) p.rotation.z = -rot
  },
 }
}

// Iconic London Shard Glass Pyramid Skyscraper (132u tall faceted glass spire!)
export function createTheShard(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'TheShard'
 const glass = k.toon('8ec8ec', '4c86b4', 'daf6ff')
 const rib = k.toon('dce4ee', '9aa6ba', 'ffffff')
 const H = opts.height || 124, baseR = opts.radius || 17
 k.cone(root, 0, H * 0.5, 0, baseR, H, glass, 0.036, 8)
 for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2
  const fin = k.box(root, Math.cos(a) * (baseR * 0.45), H * 0.52, Math.sin(a) * (baseR * 0.45), 0.5, H * 0.94, 0.5, rib, 0)
  fin.rotation.y = -a
  fin.rotation.z = 0.12
 }
 k.applyOpts(root, opts)
 return { root }
}

// Iconic Statue of Liberty (v4 Hyper-Detailed Classical Sculpture on Fort Wood Star Pedestal ~112u tall!)
// Features: Sculpted Greco-Roman face (eyes, brows, nose, lips), wavy hair & bun, 25-window diadem crown with 7 tapered spikes,
// Lathe-sculpted draped classical stola & diagonal palla folds, articulated bent right arm + 5-finger hand holding
// detailed balustraded torch with multi-tongue gilded flame, left arm cradling Tabula Ansata tablet, broken shackles & Ionic pedestal!
export function createStatueOfLiberty(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'StatueOfLiberty'
 const copper = k.toon('6cc4a8', '3d8b74', 'aaf2db')
 const copperMid = k.toon('58b095', '327562', '90dec5')
 const copperDark = k.toon('429079', '245c4c', '72c2aa')
 const copperCrease = k.toon('327462', '1a463a', '58a490')
 const stone = k.toon('dad3c8', '9e968c', 'faf6f0')
 const stoneMid = k.toon('c6bfb4', '8b847a', 'ece6dc')
 const stoneDark = k.toon('aba49a', '736c64', 'd4cdc2')
 const grass = k.toon('66b462', '3e8044', '9ce496')
 const gold = k.toon('ffd64a', 'c48e18', 'fff4a4')
 const goldHot = k.toon('ffea7c', 'd69e28', 'ffffff')
 const bronze = k.toon('7c5838', '4e341e', 'ad8056')

 // 1. Liberty Island seawall, grassy esplanade & 11-pointed Fort Wood Star Fortress
 k.cyl(root, 0, 1.5, 0, 38, 41, 5.0, stoneDark, 0.036, 28)
 k.cyl(root, 0, 4.1, 0, 36, 36, 0.6, grass, 0, 28)
 // Paved walkway ring & entrance plaza steps on island
 k.cyl(root, 0, 4.45, 0, 25, 25, 0.25, stoneMid, 0.012, 22)
 const starPts = 11
 for (let i = 0; i < starPts; i++) {
  const a = (i / starPts) * Math.PI * 2
  const b = k.box(root, Math.cos(a) * 16.5, 7.6, Math.sin(a) * 16.5, 9.6, 7.2, 9.6, stoneMid, 0.022)
  b.rotation.y = -a + Math.PI / 4
  const cap = k.box(root, Math.cos(a) * 16.5, 11.4, Math.sin(a) * 16.5, 10.0, 0.55, 10.0, stone, 0.014)
  cap.rotation.y = -a + Math.PI / 4
 }
 k.cyl(root, 0, 7.8, 0, 18.8, 20.0, 7.4, stone, 0.028, 11)

 // 2. Monumental Granite Pedestal (y: 11.5 -> 45.6) with stepped ashlar courses, Ionic colonnade, shields & arched portals!
 k.box(root, 0, 15.8, 0, 19.6, 8.6, 19.6, stoneMid, 0.032)
 k.box(root, 0, 20.6, 0, 20.4, 1.2, 20.4, stone, 0.022)
 k.box(root, 0, 25.0, 0, 17.4, 7.8, 17.4, stone, 0.030)
 k.box(root, 0, 29.4, 0, 18.2, 1.1, 18.2, stoneDark, 0.020)
 k.box(root, 0, 35.8, 0, 14.8, 12.0, 14.8, stone, 0.030)
 // Architectural stonework details on all 4 pedestal faces
 for (let s = 0; s < 4; s++) {
  const g = k.group(root, 0, 0, 0); g.rotation.y = s * Math.PI / 2
  // Ground entrance archway & flanking pilasters
  k.box(g, 0, 14.6, 9.95, 4.4, 6.2, 0.5, stoneDark, 0.012)
  k.box(g, 0, 14.2, 10.15, 2.8, 4.8, 0.3, k.toon('323644', '1a1c26', '52586c'), 0)
  // Row of decorative relief shields around mid-pedestal
  for (const sx of [-5.2, -1.75, 1.75, 5.2]) {
   k.roundBox(g, sx, 25.2, 8.85, 1.85, 2.4, 0.45, 0.15, stoneDark, 0.010)
  }
  // Upper Ionic Loggia Colonnade (6 columns + capitals + deep recessed shadow gallery!)
  k.box(g, 0, 37.6, 7.1, 12.2, 6.2, 0.8, k.toon('4a4648', '282428', '706a6c'), 0)
  for (let c = 0; c < 6; c++) {
   const cx = -5.5 + c * 2.2
   k.cyl(g, cx, 37.6, 7.65, 0.44, 0.50, 6.4, stone, 0.010, 10)
   k.box(g, cx, 40.9, 7.65, 1.15, 0.42, 1.15, stoneDark, 0.008)
   k.box(g, cx, 34.4, 7.65, 1.10, 0.38, 1.10, stoneDark, 0.008)
  }
  // Observation balcony balustrade rail around top of pedestal
  k.box(g, 0, 43.2, 8.15, 16.4, 0.35, 0.45, stone, 0.010)
  for (let bx = -7.5; bx <= 7.5; bx += 1.25) k.cyl(g, bx, 42.5, 8.15, 0.14, 0.16, 1.25, stoneMid, 0.006, 6)
 }
 k.box(root, 0, 41.6, 0, 16.8, 1.4, 16.8, stoneDark, 0.024)
 k.box(root, 0, 44.2, 0, 11.4, 3.2, 11.4, stone, 0.024)
 // Copper statue plinth base & broken chains/shackles at Lady Liberty's feet!
 k.roundBox(root, 0, 46.1, 0, 9.6, 1.1, 9.6, 0.25, copperDark, 0.018)
 for (const [cx, cz, ry] of [[3.8, 3.6, 0.4], [4.5, 2.8, 1.1], [-3.8, 3.5, -0.5]]) {
  k.torus(root, cx, 46.8, cz, 0.52, 0.16, copperCrease, 0.006, 10).rotation.set(Math.PI / 2, ry, 0.3)
 }

 // 3. HYPER-DETAILED SCULPTED LADY LIBERTY (y: 46.5 -> 112u!)
 const st = k.group(root, 0, 46.5, 0)

 // A. Sculpted Classical Figure & Flowing Draped Gown via LatheGeometry (graceful flare, hip curve, tapered waist, chest & shoulders!)
 const gownProfile = [
  new T.Vector2(6.2, 0.0),
  new T.Vector2(5.7, 4.0),
  new T.Vector2(5.0, 9.5),
  new T.Vector2(4.4, 15.0),
  new T.Vector2(4.5, 20.5), // natural contrapposto hip curve
  new T.Vector2(3.6, 25.5), // cinched classical waist
  new T.Vector2(3.8, 29.5),
  new T.Vector2(4.4, 33.2), // sculpted chest / bust
  new T.Vector2(4.6, 36.2), // shoulders
  new T.Vector2(2.3, 38.4), // collarbone / neck base
 ]
 const gownGeo = new T.LatheGeometry(gownProfile, 36)
 // Sculpt realistic vertical drapery flutes + slight contrapposto forward knee & torso elegance!
 const gp = gownGeo.attributes.position
 for (let i = 0; i < gp.count; i++) {
  let x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i)
  const ang = Math.atan2(z, x)
  const r = Math.hypot(x, z)
  const isSkirt = y < 27
  // Deep natural Greco-Roman drapery folds along the skirt + subtle front knee push!
  const foldAmp = isSkirt ? (0.42 + (1 - y / 27) * 0.35) : 0.14
  const folds = Math.sin(ang * 13 + y * 0.07) * foldAmp + Math.cos(ang * 7 - y * 0.11) * (foldAmp * 0.45)
  const zScale = y > 26 ? 0.72 : 0.86 // flatter torso front-to-back like real human anatomy!
  const kneePush = (y > 6 && y < 18 && z > 0 && x > -1.5 && x < 2.8) ? Math.sin((y - 6) / 12 * Math.PI) * 0.95 : 0
  const nr = Math.max(0.5, r + folds)
  gp.setXYZ(i, Math.cos(ang) * nr, y, Math.sin(ang) * nr * zScale + kneePush)
 }
 gownGeo.computeVertexNormals()
 k.mesh(st, gownGeo, copper, 0.030)

 // B. Iconic Sweeping Diagonal Palla (Heavy Draped Mantle Sash curving from left shoulder across torso & draping over left forearm!)
 const drapeCurves = [
  [[-3.6, 36.8, 1.4], [-1.2, 32.5, 3.6], [2.4, 27.2, 3.4], [4.2, 21.0, 1.2], [3.6, 13.5, -2.2]],
  [[-3.2, 35.6, 2.0], [-0.4, 30.8, 3.9], [3.0, 25.0, 3.2], [4.5, 18.2, 0.6], [3.4, 10.5, -2.5]],
  [[-4.2, 34.8, 0.8], [-4.8, 28.5, 2.8], [-4.2, 20.0, 3.4], [-3.4, 10.2, 3.2], [-3.8, 2.0, 3.6]],
  [[-2.8, 33.5, 2.5], [0.5, 28.0, 3.9], [3.4, 22.8, 2.6], [1.8, 15.5, 3.6], [-1.2, 8.0, 4.2]],
 ]
 drapeCurves.forEach((pts, idx) => {
  const vecs = pts.map(p => new T.Vector3(...p))
  const tg = new T.TubeGeometry(new T.CatmullRomCurve3(vecs), 28, idx < 2 ? 0.92 : 0.78, 10, false)
  k.mesh(st, tg, idx % 2 ? copperMid : copperDark, 0.016)
 })
 // Sculpted collar trim & cascading robe sleeve under raised right arm
 k.torus(st, 0, 37.8, 0.3, 2.45, 0.42, copperMid, 0.012, 18).rotation.x = Math.PI / 2 + 0.14
 const rSleeve = k.cone(st, 4.4, 34.5, 0.2, 2.8, 7.2, copperMid, 0.018, 12)
 rSleeve.rotation.z = 0.32

 // C. Sculpted Greco-Roman Head, Classical Face Features, Wavy Hair & 25-Window 7-Spike Crown!
 const head = k.group(st, 0, 41.8, 0.35)
 // Graceful neck + sternocleidomastoid collar transition
 k.cyl(head, 0, -2.2, -0.2, 1.18, 1.55, 3.2, copper, 0.016, 14)
 // Sculpted oval head + chin + jaw
 k.ball(head, 0, 1.35, 0, 2.35, 2.95, 2.55, copper, 0.020, 18)
 k.ball(head, 0, -0.65, 1.15, 1.18, 0.95, 1.25, copper, 0.012, 12) // refined chin
 // Facial sculpture: straight Greek nose bridge, brow ridge, almond eyes, cheekbones & classical lips!
 k.box(head, 0, 1.25, 2.48, 0.48, 1.45, 0.56, copperMid, 0.008) // straight Greek nose
 k.ball(head, 0, 0.58, 2.66, 0.36, 0.22, 0.26, copper, 0.005, 8) // nose tip
 k.box(head, 0, 1.98, 2.28, 2.55, 0.30, 0.42, copperDark, 0.006) // strong classical brow ridge
 for (const sx of [-0.78, 0.78]) {
  k.ball(head, sx, 1.56, 2.24, 0.44, 0.24, 0.22, copperCrease, 0.004, 10) // deep-set sculpted eye socket
  k.ball(head, sx, 1.56, 2.36, 0.34, 0.14, 0.12, copper, 0.003, 8) // sculpted eyeball/eyelid
  k.ball(head, sx * 1.38, 0.92, 1.85, 0.68, 0.52, 0.52, copper, 0, 8) // cheekbones
 }
 // Classical sculpted upper & lower lips
 k.ball(head, 0, 0.10, 2.42, 0.62, 0.14, 0.22, copperDark, 0.004, 8)
 k.ball(head, 0, -0.10, 2.38, 0.54, 0.14, 0.22, copperMid, 0.004, 8)

 // Flowing wavy classical hair parted at center + heavy Greco-Roman chignon bun at back!
 for (const sx of [-1, 1]) {
  k.ball(head, sx * 1.95, 2.05, 0.4, 1.25, 1.75, 1.95, copperMid, 0.014, 12)
  k.ball(head, sx * 2.15, 0.45, -0.4, 1.15, 1.45, 1.65, copperDark, 0.012, 10)
  k.ball(head, sx * 1.55, -0.85, -1.2, 0.92, 1.15, 1.25, copperDark, 0.010, 10)
 }
 k.ball(head, 0, 2.85, -0.45, 2.45, 1.55, 2.45, copperMid, 0.016, 14)
 k.ball(head, 0, 0.85, -2.55, 1.75, 1.55, 1.35, copperDark, 0.014, 12) // back hair bun

 // Iconic Diadem Crown Band with 25 dark observation windows & 7 sharp tapered rays!
 const crown = k.group(head, 0, 3.05, 0.45); crown.rotation.x = -0.14
 k.cyl(crown, 0, 0, 0, 2.75, 2.48, 1.35, copperMid, 0.014, 24)
 k.torus(crown, 0, 0.65, 0, 2.76, 0.16, copperDark, 0.006, 24).rotation.x = Math.PI / 2
 k.torus(crown, 0, -0.62, 0, 2.50, 0.16, copperDark, 0.006, 24).rotation.x = Math.PI / 2
 // Observation windows embedded right into the front arc of the crown!
 for (let w = -5; w <= 5; w++) {
  const wa = w * 0.18
  const win = k.box(crown, Math.sin(wa) * 2.68, 0.02, Math.cos(wa) * 2.68, 0.24, 0.54, 0.16, k.toon('1c2a2a', '0c1616', '384e4e'), 0)
  win.rotation.y = wa
 }
 // 7 Razor-crisp flattened tapered Sunburst Crown Spikes!
 for (let r = 0; r < 7; r++) {
  const ang = -Math.PI * 0.43 + (r / 6) * Math.PI * 0.86
  const spikeLen = 5.4 + Math.cos(ang) * 0.9
  const spGeo = new T.ConeGeometry(0.46, spikeLen, 4)
  spGeo.scale(1.0, 1.0, 0.36) // authentically flat metallic ray blades!
  const sp = k.mesh(crown, spGeo, copper, 0.012)
  sp.position.set(Math.sin(ang) * (2.5 + spikeLen * 0.46), 0.55 + Math.cos(ang) * (2.5 + spikeLen * 0.46), 0.18)
  sp.rotation.z = -ang
 }

 // D. Left Bent Arm & 5-Finger Hand Cradling the Tabula Ansata (JULY IV MDCCLXXVI Tablet!)
 const lUpper = k.cyl(st, -4.6, 33.4, 0.6, 1.05, 1.30, 6.2, copper, 0.016, 10)
 lUpper.rotation.z = 0.26; lUpper.rotation.x = 0.18
 k.ball(st, -5.4, 30.2, 1.2, 1.12, 1.12, 1.12, copperMid, 0.010, 10) // elbow
 const lFore = k.cyl(st, -5.2, 31.0, 3.0, 0.88, 1.04, 4.6, copper, 0.014, 10)
 lFore.rotation.x = 1.25; lFore.rotation.z = -0.22
 // Sculpted Tabula Ansata tablet with dovetail handles, recessed border & engraved inscription bars!
 const tab = k.group(st, -5.1, 33.2, 4.3); tab.rotation.y = 0.26; tab.rotation.z = 0.16; tab.rotation.x = -0.10
 k.roundBox(tab, 0, 0, 0, 3.9, 8.2, 1.05, 0.14, copperDark, 0.016)
 k.box(tab, 0, 0, 0.52, 3.1, 6.9, 0.16, copper, 0.008)
 // Characteristic top/bottom dovetail "ears" (ansata) of the real Independence Tablet
 for (const sy of [-4.2, 4.2]) k.box(tab, 0, sy, 0, 2.2, 0.65, 0.85, copperDark, 0.008)
 // Crisp sculpted Roman text relief lines on tablet face
 for (let li = 0; li < 4; li++) k.box(tab, 0, 1.8 - li * 1.15, 0.64, 2.25 - (li % 2) * 0.4, 0.24, 0.08, copperCrease, 0)
 // Sculpted left hand curling around lower edge of tablet
 k.ball(st, -5.0, 29.2, 4.3, 0.92, 0.72, 0.95, copper, 0.010, 10)
 for (let fi = 0; fi < 4; fi++) k.cyl(st, -5.5 + fi * 0.34, 29.4, 4.85, 0.16, 0.16, 1.0, copperMid, 0.005, 6)

 // E. Articulated Raised Right Arm (Upper arm -> Elbow -> Forearm -> 5-Finger Hand) + Hyper-Detailed Golden Flame Torch!
 const rUpper = k.cyl(st, 4.5, 41.2, 0.4, 1.08, 1.48, 10.6, copper, 0.018, 12)
 rUpper.rotation.z = -0.20; rUpper.rotation.x = 0.05
 k.ball(st, 5.6, 46.2, 0.6, 1.15, 1.15, 1.15, copperMid, 0.012, 10) // elbow joint
 const rFore = k.cyl(st, 6.0, 50.8, 0.7, 0.85, 1.12, 9.4, copper, 0.016, 12)
 rFore.rotation.z = -0.08
 // Sculpted Fist gripping the torch shaft (palm + 4 wrapped fingers + thumb!)
 const fist = k.group(st, 6.3, 55.6, 0.7)
 k.ball(fist, 0, 0, 0, 1.05, 1.15, 1.05, copper, 0.012, 10)
 for (let fi = 0; fi < 4; fi++) k.torus(fist, 0, -0.48 + fi * 0.32, 0, 0.92, 0.22, copperMid, 0.006, 10).rotation.x = Math.PI / 2

 // Iconic Torch: Fluted Handle + Ornate Gallery Balcony + Glass-Paneled Lantern + Multi-Tongue Sculpted Golden Flame!
 const torch = k.group(st, 6.3, 55.2, 0.7)
 k.cyl(torch, 0, -2.0, 0, 0.45, 0.35, 3.6, bronze, 0.010, 10)
 k.cyl(torch, 0, 2.2, 0, 0.85, 0.58, 3.8, copperDark, 0.012, 12)
 k.cyl(torch, 0, 4.5, 0, 2.55, 1.45, 1.65, copper, 0.016, 14) // torch balcony underside
 // Ornate balcony railing around the torch gallery
 k.torus(torch, 0, 5.85, 0, 2.52, 0.16, gold, 0.006, 20).rotation.x = Math.PI / 2
 for (let bi = 0; bi < 12; bi++) {
  const ba = (bi / 12) * Math.PI * 2
  k.cyl(torch, Math.cos(ba) * 2.48, 5.45, Math.sin(ba) * 2.48, 0.09, 0.09, 0.85, copperDark, 0.004, 6)
 }
 // Multi-tongue sculpted 24k Golden Flame (graceful S-curved licking flame tongues!)
 const flameG = k.group(torch, 0, 6.2, 0)
 k.ball(flameG, 0, 1.2, 0, 1.55, 1.85, 1.55, gold, 0.012, 12)
 const fMain = k.cone(flameG, 0.15, 4.2, 0, 1.45, 6.4, gold, 0.014, 12)
 fMain.rotation.z = -0.10
 for (let ti = 0; ti < 5; ti++) {
  const ta = (ti / 5) * Math.PI * 2
  const tongue = k.cone(flameG, Math.cos(ta) * 0.95, 2.8 + (ti % 2) * 0.8, Math.sin(ta) * 0.95, 0.62, 3.8, ti % 2 ? goldHot : gold, 0.008, 8)
  tongue.rotation.z = -Math.cos(ta) * 0.25; tongue.rotation.x = Math.sin(ta) * 0.25
 }
 const torchHalo = new T.Mesh(
  new T.SphereGeometry(5.2, 16, 12),
  new T.MeshBasicMaterial({ color: 0xffdf76, transparent: true, opacity: 0.36, depthWrite: false })
 )
 torchHalo.position.set(0, 3.5, 0); flameG.add(torchHalo)

 k.applyOpts(root, opts)
 return {
  root,
  torchHalo,
  update(t) {
   torchHalo.scale.setScalar(1.0 + Math.sin(t * 3.8) * 0.12)
   flameG.rotation.y = Math.sin(t * 1.4) * 0.12
  },
 }
}

// Iconic Midtown New York Clock Tower (MetLife Campanile Style — 98u tall, 4 huge illuminated clock faces!)
export function createNYClockTower(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'NYClockTower'
 const marble = k.toon('f4efe6', 'c4bcb2', 'ffffff')
 const trim = k.toon('d6cec2', 'a29a90', 'faf6ee')
 const glass = k.toon('64a4ce', '386c96', 'bce8ff')
 const gold = k.toon('f4ca54', 'b88e22', 'ffea96')
 const dark = k.toon('262a3a', '141620', '4c526e')

 // Tall marble campanile shaft with deep window columns
 k.box(root, 0, 34, 0, 18.5, 68, 18.5, marble, 0.044)
 k.box(root, 0, 68.5, 0, 20.0, 2.2, 20.0, trim, 0.028)
 for (let f = 0; f < 13; f++) {
  const wy = 6.5 + f * 4.6
  for (const ox of [-5.8, -1.9, 1.9, 5.8]) {
   for (const s of [-1, 1]) {
    k.box(root, ox, wy, s * 9.32, 2.1, 2.9, 0.14, glass, 0)
    k.box(root, s * 9.32, wy, ox, 0.14, 2.9, 2.1, glass, 0)
   }
  }
 }
 // 4 Huge Monumental Clock Dials high on the Midtown tower (y = 54)
 const dialM = new T.MeshBasicMaterial({ color: 0xfff6dc })
 const hands = []
 for (let side = 0; side < 4; side++) {
  const cg = k.group(root, 0, 54, 0); cg.rotation.y = side * Math.PI / 2
  const d = new T.Mesh(new T.CircleGeometry(5.6, 32), dialM); d.position.z = 9.48; cg.add(d)
  k.torus(cg, 0, 0, 9.48, 5.75, 0.36, gold, 0.012, 28)
  for (let h = 0; h < 12; h++) {
   const a = (h / 12) * Math.PI * 2
   const tk = k.box(cg, Math.sin(a) * 4.85, Math.cos(a) * 4.85, 9.54, 0.28, 0.85, 0.06, dark, 0)
   tk.rotation.z = -a
  }
  const mh = k.box(cg, 0, 1.65, 9.64, 0.34, 3.9, 0.08, dark, 0)
  k.box(cg, 1.15, 0, 9.60, 2.55, 0.40, 0.08, dark, 0)
  hands.push(mh)
 }
 // Upper arcaded loggia + pyramidal marble spire + golden beacon lantern!
 k.box(root, 0, 74.5, 0, 15.6, 10.5, 15.6, trim, 0.036)
 k.cone(root, 0, 88.5, 0, 10.8, 18.0, marble, 0.038, 4).rotation.y = Math.PI / 4
 k.cyl(root, 0, 99.5, 0, 1.6, 1.8, 4.4, gold, 0.018, 12)
 k.ball(root, 0, 102.5, 0, 1.45, 1.45, 1.45, gold, 0.012, 12)

 k.applyOpts(root, opts)
 return { root, update(t) { for (const h of hands) h.rotation.z = -t * 0.20 } }
}
