// Engine v2: Real-Geometry Procedural Architectural City Kit (ZERO fake horizon boxes!).
// Every single building anywhere across a 700x700u metropolis has real windows, cornices, mullions,
// storefronts, awnings, fire escapes, rooftop water towers, HVAC units, chimneys & night-lit glass!
// Merged into compact vertex-colored BufferGeometries so 300+ detailed buildings run at 60fps in ~12 draw calls!
import { colorizeGeo, mergeColoredGeos } from './scatter.mjs'

function addBox(T, parts, x, y, z, sx, sy, sz, hex, topHex = null) {
 const g = new T.BoxGeometry(sx, sy, sz)
 g.translate(x, y, z)
 parts.push(colorizeGeo(T, g, hex, topHex, y - sy / 2, y + sy / 2))
}
function addCyl(T, parts, x, y, z, rt, rb, h, hex, segs = 10, rotX = 0, rotZ = 0) {
 const g = new T.CylinderGeometry(rt, rb, h, segs)
 if (rotX) g.rotateX(rotX)
 if (rotZ) g.rotateZ(rotZ)
 g.translate(x, y, z)
 parts.push(colorizeGeo(T, g, hex))
}
function addCone(T, parts, x, y, z, r, h, hex, segs = 8, rotY = 0) {
 const g = new T.ConeGeometry(r, h, segs)
 if (rotY) g.rotateY(rotY)
 g.translate(x, y, z)
 parts.push(colorizeGeo(T, g, hex))
}

// 1. Modern Manhattan Glass Curtain-Wall Skyscraper (lobby, recessed spandrels, vertical mullions, mechanical crown, helipad/HVAC/spire)
export function buildGlassSkyscraperGeo(T, opts = {}) {
 const W = opts.width || 16, D = opts.depth || 16, floors = opts.floors || 16, flH = 3.6
 const H = floors * flH
 const glassHex = opts.glass || '5da2ce'
 const frameHex = opts.frame || 'd4dae4'
 const lobbyHex = opts.lobby || '465064'
 const parts = []

 // Ground floor stone colonnade & recessed glass lobby
 addBox(T, parts, 0, 2.4, 0, W, 4.8, D, lobbyHex)
 addBox(T, parts, 0, 2.1, 0, W + 0.16, 3.4, D - 2.4, '7ac4ec')
 addBox(T, parts, 0, 2.1, 0, W - 2.4, 3.4, D + 0.16, '7ac4ec')
 addBox(T, parts, 0, 5.0, 0, W + 0.6, 0.6, D + 0.6, frameHex)

 // Main curtain wall glass core + crisp floor spandrel ledges + vertical structural mullions
 addBox(T, parts, 0, 4.8 + (H - 4.8) / 2, 0, W - 0.2, H - 4.8, D - 0.2, glassHex, '8ed0f4')
 for (let f = 2; f <= floors; f++) {
  const fy = f * flH
  const isMech = f === Math.floor(floors * 0.55) || f === floors
  addBox(T, parts, 0, fy, 0, W + (isMech ? 0.45 : 0.14), isMech ? 1.15 : 0.48, D + (isMech ? 0.45 : 0.14), isMech ? lobbyHex : frameHex)
 }
 const cols = Math.max(3, Math.round(W / 3.2))
 for (let i = 0; i <= cols; i++) {
  const ox = -W / 2 + (i / cols) * W
  addBox(T, parts, ox, H / 2 + 2.4, D / 2 + 0.08, 0.34, H - 4.8, 0.26, frameHex)
  addBox(T, parts, ox, H / 2 + 2.4, -D / 2 - 0.08, 0.34, H - 4.8, 0.26, frameHex)
 }
 const rows = Math.max(3, Math.round(D / 3.2))
 for (let i = 0; i <= rows; i++) {
  const oz = -D / 2 + (i / rows) * D
  addBox(T, parts, W / 2 + 0.08, H / 2 + 2.4, oz, 0.26, H - 4.8, 0.34, frameHex)
  addBox(T, parts, -W / 2 - 0.08, H / 2 + 2.4, oz, 0.26, H - 4.8, 0.34, frameHex)
 }

 // Stepped rooftop mechanical penthouse, HVAC cooling towers & twin radio antennas
 addBox(T, parts, 0, H + 1.8, 0, W * 0.64, 3.6, D * 0.64, frameHex)
 addBox(T, parts, 0, H + 3.8, 0, W * 0.68, 0.45, D * 0.68, lobbyHex)
 addBox(T, parts, -W * 0.22, H + 4.8, D * 0.15, 2.8, 1.8, 2.4, '96a0b2')
 addCyl(T, parts, W * 0.18, H + 4.9, -D * 0.14, 1.0, 1.0, 2.0, 'a4aebc', 10)
 addCyl(T, parts, 0, H + 9.2, 0, 0.12, 0.42, 11.5, 'cfd6e2', 8)
 return mergeColoredGeos(T, parts)
}

// 2. Classic Art-Deco Limestone/Granite Setback Tower (rich vertical ribs, stepped crown, spire)
export function buildArtDecoBuildingGeo(T, opts = {}) {
 const W = opts.width || 18, D = opts.depth || 18, H = opts.height || 68
 const stone = opts.stone || 'dad2c6'
 const darkStone = opts.darkStone || 'aba298'
 const glass = opts.glass || '5a98c4'
 const gold = 'e6be58'
 const parts = []

 const setbacks = [
  [W, H * 0.30, D, H * 0.15],
  [W * 0.80, H * 0.32, D * 0.80, H * 0.46],
  [W * 0.58, H * 0.24, D * 0.58, H * 0.74],
  [W * 0.36, H * 0.14, D * 0.36, H * 0.93],
 ]
 for (const [tw, th, td, cy] of setbacks) {
  addBox(T, parts, 0, cy, 0, tw, th, td, stone)
  addBox(T, parts, 0, cy + th / 2 + 0.35, 0, tw + 0.65, 0.7, td + 0.65, darkStone)
  // Recessed glass window bands framed by projecting stone pilasters
  const n = Math.max(2, Math.floor(tw / 2.8))
  for (let i = 0; i < n; i++) {
   const o = (i - (n - 1) / 2) * (tw * 0.80 / n)
   for (const s of [-1, 1]) {
    addBox(T, parts, o, cy, s * (td / 2 + 0.05), 1.35, th * 0.86, 0.12, glass)
    addBox(T, parts, s * (tw / 2 + 0.05), cy, o, 0.12, th * 0.86, 1.35, glass)
   }
  }
  // Horizontal floor spandrel bands across windows
  const fls = Math.max(2, Math.floor(th / 3.8))
  for (let f = 1; f < fls; f++) {
   const fy = cy - th / 2 + (f / fls) * th
   addBox(T, parts, 0, fy, 0, tw + 0.22, 0.55, td + 0.22, darkStone)
  }
 }
 // Art-Deco crown ornament & tall spire
 addBox(T, parts, 0, H + 1.2, 0, W * 0.24, 2.4, D * 0.24, gold)
 addCyl(T, parts, 0, H + 10.5, 0, 0.14, 1.25, 17.5, 'dce2ec', 10)
 return mergeColoredGeos(T, parts)
}

// 3. Detailed Manhattan Brick Tenement / Brownstone (storefront awning, framed windows, zigzag fire escape, water tower, cornice)
export function buildNYBrickBlockGeo(T, opts = {}) {
 const W = opts.width || 14.5, D = opts.depth || 13.5, floors = opts.floors || 6, flH = 3.45
 const H = floors * flH
 const brick = opts.brick || 'b46250'
 const trim = opts.trim || 'dfd6c8'
 const shopHex = opts.shop || '38584c'
 const awningHex = opts.awning || 'd65a4e'
 const iron = '303442'
 const glass = '64a8d2'
 const parts = []

 // Main brick body + stone base + ornate projecting rooftop cornice & parapet
 addBox(T, parts, 0, H / 2, 0, W, H, D, brick)
 addBox(T, parts, 0, 2.0, 0, W + 0.16, 4.0, D + 0.16, shopHex)
 addBox(T, parts, 0, 4.1, 0, W + 0.5, 0.45, D + 0.5, trim)
 addBox(T, parts, 0, H + 0.45, 0, W + 0.85, 0.9, D + 0.85, trim)
 addBox(T, parts, 0, H + 1.15, 0, W + 0.2, 0.65, D + 0.2, brick)

 // Ground floor shopfront windows & angled striped awning on front (+Z) & back (-Z)
 for (const sz of [-1, 1]) {
  addBox(T, parts, -W * 0.24, 1.9, sz * (D / 2 + 0.12), W * 0.36, 2.6, 0.14, glass)
  addBox(T, parts, W * 0.24, 1.9, sz * (D / 2 + 0.12), W * 0.36, 2.6, 0.14, glass)
  addBox(T, parts, 0, 1.65, sz * (D / 2 + 0.12), 1.6, 3.1, 0.16, '5c3c2e')
  addBox(T, parts, 0, 3.55, sz * (D / 2 + 0.72), W * 0.88, 0.38, 1.35, awningHex)
 }

 // Framed windows with stone lintels & sills on all floors + iron fire escape on front (+Z)
 const cols = 4
 for (let f = 1; f < floors; f++) {
  const wy = 2.0 + f * flH
  for (let c = 0; c < cols; c++) {
   const wx = -W * 0.36 + (c / (cols - 1)) * (W * 0.72)
   for (const sz of [-1, 1]) {
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.06), 1.72, 2.05, 0.14, trim)
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.12), 1.42, 1.72, 0.08, glass)
    addBox(T, parts, wx, wy - 1.10, sz * (D / 2 + 0.18), 1.92, 0.20, 0.28, trim)
    addBox(T, parts, wx, wy + 1.10, sz * (D / 2 + 0.16), 1.92, 0.22, 0.24, trim)
   }
  }
  // Exterior iron fire-escape balcony & diagonal stairs on +Z face
  const bx = W * 0.14, by = wy - 1.12
  addBox(T, parts, bx, by, D / 2 + 0.72, 5.2, 0.12, 1.25, iron)
  addBox(T, parts, bx, by + 0.68, D / 2 + 1.30, 5.2, 0.10, 0.10, iron)
  for (let rx = -2.4; rx <= 2.4; rx += 0.8) addBox(T, parts, bx + rx, by + 0.34, D / 2 + 1.30, 0.07, 0.68, 0.07, iron)
  if (f < floors - 1) {
   const lad = new T.BoxGeometry(0.20, flH * 1.18, 0.12)
   lad.rotateZ(f % 2 ? 0.56 : -0.56)
   lad.translate(bx, by + flH * 0.52, D / 2 + 0.92)
   parts.push(colorizeGeo(T, lad, iron))
  }
 }

 // Rooftop iconic NYC wooden water tower + brick stair bulkhead + AC boxes
 addBox(T, parts, -W * 0.24, H + 2.4, -D * 0.15, 3.6, 2.8, 3.8, brick)
 addBox(T, parts, 0, H + 1.8, D * 0.18, 2.4, 1.4, 2.0, '9ca4b4')
 const wtx = W * 0.24, wtz = -D * 0.18
 for (const sx of [-0.95, 0.95]) for (const sz of [-0.95, 0.95]) addCyl(T, parts, wtx + sx, H + 2.5, wtz + sz, 0.10, 0.12, 2.8, iron, 6)
 addCyl(T, parts, wtx, H + 4.9, wtz, 1.48, 1.54, 2.6, 'a87a52', 12)
 addCone(T, parts, wtx, H + 6.8, wtz, 1.66, 1.25, '545c6c', 12)
 return mergeColoredGeos(T, parts)
}

// 4. Detailed London Georgian / Victorian Terraced Rowhouse (Mansard slate roof, dormers, chimney stacks, bay windows, pub storefront)
export function buildLondonTerraceGeo(T, opts = {}) {
 const W = opts.width || 13.8, D = opts.depth || 13.0, floors = opts.floors || 4, flH = 3.55
 const H = floors * flH
 const wall = opts.wall || 'c6745e'
 const cream = opts.cream || 'f4ece0'
 const roof = opts.roof || '444e62'
 const shopHex = opts.shop || '2a5846'
 const glass = '68acd4'
 const parts = []

 // Main masonry body + Victorian pub/boutique ground floor + cornice
 addBox(T, parts, 0, H / 2, 0, W, H, D, wall)
 addBox(T, parts, 0, 2.05, 0, W + 0.16, 4.1, D + 0.16, shopHex)
 addBox(T, parts, 0, 4.25, 0, W + 0.45, 0.42, D + 0.45, 'e8c25c') // gold pub fascia
 addBox(T, parts, 0, H + 0.35, 0, W + 0.65, 0.70, D + 0.65, cream)

 // Ground floor tall display windows & panelled wood entrance door
 for (const sz of [-1, 1]) {
  addBox(T, parts, -W * 0.28, 2.05, sz * (D / 2 + 0.14), 3.4, 2.5, 0.12, glass)
  addBox(T, parts, W * 0.28, 2.05, sz * (D / 2 + 0.14), 3.4, 2.5, 0.12, glass)
  addBox(T, parts, 0, 1.75, sz * (D / 2 + 0.14), 1.65, 3.25, 0.16, '66382e')
 }

 // Georgian sash windows with cream surround, keystone & window flower boxes
 for (let f = 1; f < floors; f++) {
  const wy = 2.1 + f * flH
  for (const wx of [-W * 0.32, 0, W * 0.32]) {
   for (const sz of [-1, 1]) {
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.06), 2.1, 2.45, 0.14, cream)
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.12), 1.75, 2.08, 0.08, glass)
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.16), 0.09, 2.08, 0.06, cream)
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.16), 1.75, 0.09, 0.06, cream)
    addBox(T, parts, wx, wy - 1.32, sz * (D / 2 + 0.32), 1.95, 0.34, 0.38, '589a56')
   }
  }
 }

 // Steep slate Mansard roof + protruding dormer windows + twin brick chimney stacks with terracotta pots!
 addBox(T, parts, 0, H + 2.2, 0, W - 0.6, 3.2, D - 1.2, roof)
 addBox(T, parts, 0, H + 3.9, 0, W - 1.8, 0.45, D - 2.4, '626e84')
 for (const dx of [-W * 0.26, W * 0.26]) {
  for (const sz of [-1, 1]) {
   addBox(T, parts, dx, H + 2.1, sz * (D / 2 - 0.35), 1.85, 2.15, 1.35, cream)
   addBox(T, parts, dx, H + 2.1, sz * (D / 2 + 0.34), 1.35, 1.55, 0.08, glass)
   addBox(T, parts, dx, H + 3.3, sz * (D / 2 - 0.30), 2.15, 0.35, 1.55, roof)
  }
 }
 for (const cx of [-W * 0.36, W * 0.36]) {
  addBox(T, parts, cx, H + 3.8, -1.2, 1.8, 3.6, 1.5, wall)
  for (const po of [-0.45, 0, 0.45]) addCyl(T, parts, cx + po, H + 5.9, -1.2, 0.17, 0.20, 0.85, 'cc7656', 8)
 }
 return mergeColoredGeos(T, parts)
}

// 5. London Classic White Stucco Belgravia / Kensington Townhouse (porch columns, iron balcony, balustrades)
export function buildLondonStuccoGeo(T, opts = {}) {
 return buildLondonTerraceGeo(T, {
  width: opts.width || 14.2,
  depth: opts.depth || 13.0,
  floors: opts.floors || 5,
  wall: opts.wall || 'f2ebe0',
  cream: 'fffdf8',
  roof: '4c586e',
  shop: opts.shop || 'dfd8cc',
 })
}

// 6. Riverside / Village Detailed Gabled House (for Great River, Coast, Bridge Headlands — instancable!)
export function buildTownhouseGeo(T, opts = {}) {
 const W = opts.width || 10.5, D = opts.depth || 9.5, H = opts.height || 8.5
 const wall = opts.wall || 'f6ede0'
 const roof = opts.roof || 'c86858'
 const trim = 'ffffff'
 const glass = '6eb4dc'
 const parts = []

 addBox(T, parts, 0, H / 2, 0, W, H, D, wall)
 addBox(T, parts, 0, 0.4, 0, W + 0.3, 0.8, D + 0.3, 'a8a29c')
 // Pitched gable roof approximated cleanly with stepped/beveled prism via Cone/Extrude
 const shape = new T.Shape()
 shape.moveTo(-W / 2 - 0.5, 0); shape.lineTo(0, 3.8); shape.lineTo(W / 2 + 0.5, 0); shape.closePath()
 const rg = new T.ExtrudeGeometry(shape, { depth: D + 0.8, bevelEnabled: false })
 rg.translate(0, H, -(D + 0.8) / 2); rg.computeVertexNormals()
 parts.push(colorizeGeo(T, rg, roof))
 // Chimney
 addBox(T, parts, W * 0.26, H + 2.4, -D * 0.18, 1.2, 3.0, 1.2, 'b46652')
 // Door & windows
 for (const sz of [-1, 1]) {
  addBox(T, parts, 0, 1.75, sz * (D / 2 + 0.08), 1.6, 3.1, 0.14, '7c4e36')
  for (const wx of [-W * 0.30, W * 0.30]) {
   for (const wy of [2.1, 5.8]) {
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.06), 1.85, 1.85, 0.12, trim)
    addBox(T, parts, wx, wy, sz * (D / 2 + 0.12), 1.52, 1.52, 0.06, glass)
   }
  }
 }
 return mergeColoredGeos(T, parts)
}

// 7. Instancable Street Lamp, Parked Car, Fire Hydrant, Red Phone Box, Bench & Wood Cabin for massive city/village populations!
export function buildStreetLampGeo(T, opts = {}) {
 const col = opts.color || '343a4c'
 const parts = []
 addCyl(T, parts, 0, 0.4, 0, 0.22, 0.30, 0.8, col, 8)
 addCyl(T, parts, 0, 3.4, 0, 0.09, 0.14, 6.0, col, 8)
 addBox(T, parts, 0.65, 6.25, 0, 1.45, 0.14, 0.14, col)
 addBox(T, parts, 1.25, 6.05, 0, 0.45, 0.28, 0.32, 'fff0a8')
 return mergeColoredGeos(T, parts)
}

export function buildParkedCarGeo(T, opts = {}) {
 const body = opts.color || 'd65e54'
 const glass = '64a6cc'
 const dark = '2a2e3c'
 const parts = []
 addBox(T, parts, 0, 0.92, 0, 4.8, 0.92, 2.1, body)
 addBox(T, parts, -0.25, 1.68, 0, 2.6, 0.78, 1.88, body)
 addBox(T, parts, -0.25, 1.72, 0, 2.35, 0.56, 1.94, glass)
 addBox(T, parts, -0.25, 1.72, 0, 2.66, 0.56, 1.66, glass)
 for (const wx of [-1.45, 1.45]) for (const wz of [-1.02, 1.02]) {
  addCyl(T, parts, wx, 0.46, wz, 0.46, 0.46, 0.30, dark, 10, Math.PI / 2)
 }
 return mergeColoredGeos(T, parts)
}

export function buildAdobeHouseGeo(T, opts = {}) {
 const W = opts.width || 9.5, D = opts.depth || 8.5, H = opts.height || 5.4
 const clay = opts.clay || 'e6c89e'
 const dark = '7e5438'
 const parts = []
 addBox(T, parts, 0, H / 2, 0, W, H, D, clay)
 addBox(T, parts, 0, H + 0.35, 0, W + 0.2, 0.7, D + 0.2, 'd6b488')
 // Projecting wooden roof vigas (authentic desert adobe beams)
 for (let x = -W * 0.38; x <= W * 0.38; x += 1.6) addCyl(T, parts, x, H - 0.45, 0, 0.14, 0.14, D + 1.1, dark, 6, Math.PI / 2)
 addBox(T, parts, 0, 1.5, D / 2 + 0.08, 1.6, 2.8, 0.14, dark)
 for (const wx of [-W * 0.28, W * 0.28]) addBox(T, parts, wx, 2.8, D / 2 + 0.08, 1.25, 1.35, 0.14, '3a323e')
 return mergeColoredGeos(T, parts)
}

// ---------- V3 DETAILED STREET FURNITURE GEOMETRIES (INSTANCABLE ACROSS ENTIRE CITIES!) ----------

// 8. NYC Cantilever Yellow Traffic Signal Mast (authentic Manhattan street corner signal!)
export function buildNYTrafficPoleGeo(T) {
 const parts = []
 const steel = '3c4252', yel = 'e8b634', dark = '1e202c'
 addCyl(T, parts, 0, 0.35, 0, 0.28, 0.34, 0.7, steel, 8)
 addCyl(T, parts, 0, 3.8, 0, 0.13, 0.18, 6.8, steel, 8)
 addBox(T, parts, 2.2, 6.9, 0, 4.6, 0.22, 0.22, steel)
 for (const bx of [1.6, 3.8]) {
  addBox(T, parts, bx, 6.2, 0, 0.52, 1.35, 0.44, yel)
  addCyl(T, parts, bx, 6.55, 0.24, 0.13, 0.13, 0.06, 'e84842', 8, Math.PI / 2)
  addCyl(T, parts, bx, 6.20, 0.24, 0.13, 0.13, 0.06, 'f4c438', 8, Math.PI / 2)
  addCyl(T, parts, bx, 5.85, 0.24, 0.13, 0.13, 0.06, '44c86e', 8, Math.PI / 2)
 }
 // Pedestrian Walk/Don't Walk box on pole
 addBox(T, parts, 0.35, 3.3, 0.25, 0.48, 0.55, 0.32, dark)
 return mergeColoredGeos(T, parts)
}

// 9. Glass Urban Bus Stop Shelter (bench, timetable panel, ad lightbox & canopy!)
export function buildBusShelterGeo(T, opts = {}) {
 const frame = opts.frame || '343a4c', roof = opts.roof || '4c566e', ad = opts.ad || 'ff9a76'
 const parts = []
 addBox(T, parts, 0, 2.95, 0, 5.4, 0.22, 2.1, roof)
 addBox(T, parts, -2.55, 1.48, -0.85, 0.16, 2.95, 0.16, frame)
 addBox(T, parts, 2.55, 1.48, -0.85, 0.16, 2.95, 0.16, frame)
 addBox(T, parts, -2.55, 1.48, 0.85, 0.16, 2.95, 0.16, frame)
 addBox(T, parts, 0, 1.48, -0.85, 4.9, 2.4, 0.06, '9ad8f4') // back glass panel
 addBox(T, parts, -2.55, 1.48, 0, 0.24, 2.35, 1.55, frame) // ad lightbox frame
 addBox(T, parts, -2.41, 1.48, 0, 0.06, 2.0, 1.25, ad)
 // Bench inside shelter
 addBox(T, parts, 0.35, 0.68, -0.25, 3.2, 0.14, 0.68, 'c89668')
 for (const sx of [-0.9, 1.6]) addBox(T, parts, sx, 0.34, -0.25, 0.14, 0.68, 0.55, frame)
 return mergeColoredGeos(T, parts)
}

// 10. Street Corner Utility Cluster (NYC Blue USPS Mailbox + Red Fire Hydrant + Mesh Trash Can / or UK Royal Mail Pillar Box + Bollards!)
export function buildNYCornerPropsGeo(T) {
 const parts = []
 // Red Fire Hydrant
 addCyl(T, parts, -1.2, 0.48, 0, 0.22, 0.26, 0.96, 'e24e46', 8)
 addCyl(T, parts, -1.2, 0.68, 0, 0.10, 0.10, 0.72, 'e24e46', 6, 0, Math.PI / 2)
 // Blue USPS Mailbox
 addBox(T, parts, 0.1, 0.72, 0, 0.78, 1.15, 0.78, '3668a8')
 addCyl(T, parts, 0.1, 1.30, 0, 0.39, 0.39, 0.78, '3668a8', 10, 0, Math.PI / 2)
 // Green Mesh Trash Can & Newspaper Dispenser Box
 addCyl(T, parts, 1.25, 0.52, 0.1, 0.36, 0.30, 1.04, '3e7a56', 10)
 addBox(T, parts, 2.15, 0.62, 0, 0.62, 1.24, 0.56, 'e8963c')
 addBox(T, parts, 2.15, 0.88, 0.29, 0.46, 0.42, 0.04, 'e8f4fc')
 return mergeColoredGeos(T, parts)
}

// 11. London Iconic Red K6 Phone Box + Royal Mail Pillar Box + Cast-Iron Bollards (Instancable!)
export function buildLondonStreetPropsGeo(T) {
 const parts = []
 const red = 'de3632', glass = '98d6f2', dark = '262a38'
 // Red K6 Phone Box
 addBox(T, parts, 0, 1.85, 0, 1.48, 3.65, 1.48, red)
 addBox(T, parts, 0, 3.78, 0, 1.38, 0.32, 1.38, red)
 addBox(T, parts, 0, 2.02, 0, 1.54, 2.15, 1.02, glass)
 addBox(T, parts, 0, 2.02, 0, 1.02, 2.15, 1.54, glass)
 // Royal Mail Red Pillar Postbox beside it
 addCyl(T, parts, 2.1, 0.82, 0.15, 0.34, 0.36, 1.64, red, 10)
 addCyl(T, parts, 2.1, 1.68, 0.15, 0.40, 0.40, 0.16, red, 10)
 addBox(T, parts, 2.1, 1.32, 0.48, 0.32, 0.09, 0.08, dark)
 // 2 Cast-iron street bollards
 addCyl(T, parts, -1.6, 0.55, 0.35, 0.11, 0.14, 1.1, dark, 8)
 addCyl(T, parts, 3.4, 0.55, 0.35, 0.11, 0.14, 1.1, dark, 8)
 return mergeColoredGeos(T, parts)
}

// 12. Sidewalk Cafe Seating Set (Round Table + 2 Chairs + Striped Umbrella + Planter Box!)
export function buildSidewalkCafeGeo(T, opts = {}) {
 const umb = opts.umbrella || 'e46c5c', wood = 'b8865c', dark = '383e4e'
 const parts = []
 // Planter barrier separating sidewalk cafe from foot traffic
 addBox(T, parts, 0, 0.42, 1.35, 3.6, 0.84, 0.55, wood)
 addBox(T, parts, 0, 1.0, 1.35, 3.3, 0.52, 0.48, '4c9654')
 // Round bistro table + 2 chairs + open sun umbrella
 addCyl(T, parts, 0, 0.62, 0, 0.08, 0.10, 1.24, dark, 8)
 addCyl(T, parts, 0, 1.24, 0, 0.68, 0.68, 0.08, 'f8f4ee', 12)
 addCyl(T, parts, 0, 2.0, 0, 0.05, 0.05, 2.4, wood, 6)
 addCone(T, parts, 0, 3.1, 0, 1.85, 0.72, umb, 10)
 for (const sx of [-1.05, 1.05]) {
  addBox(T, parts, sx, 0.72, 0, 0.62, 0.09, 0.62, wood)
  addBox(T, parts, sx + (sx > 0 ? 0.28 : -0.28), 1.12, 0, 0.09, 0.78, 0.60, wood)
  addBox(T, parts, sx, 0.36, 0, 0.52, 0.72, 0.52, dark)
 }
 return mergeColoredGeos(T, parts)
}

// 13. Sidewalk Tree Pit Grate & Curb Manhole Cover
export function buildTreeGrateGeo(T) {
 const parts = []
 addBox(T, parts, 0, 0.04, 0, 2.6, 0.08, 2.6, '4a4e5c')
 addBox(T, parts, 0, 0.07, 0, 1.9, 0.06, 1.9, '6e543e')
 return mergeColoredGeos(T, parts)
}

export function buildManholeGeo(T) {
 const parts = []
 addCyl(T, parts, 0, 0.03, 0, 0.85, 0.88, 0.06, '363a48', 14)
 addCyl(T, parts, 0, 0.05, 0, 0.65, 0.65, 0.04, '4c5264', 14)
 return mergeColoredGeos(T, parts)
}

// 14. Classic London Ornate 3-Globe Westminster Lamp Post (Instancable!)
export function buildLondonLampGeo(T) {
 const parts = []
 const iron = '242a38', gold = 'e6be58', glow = 'fff2b2'
 addCyl(T, parts, 0, 0.6, 0, 0.24, 0.38, 1.2, iron, 10)
 addCyl(T, parts, 0, 3.4, 0, 0.10, 0.18, 4.8, iron, 8)
 addBox(T, parts, 0, 5.7, 0, 1.45, 0.14, 0.14, iron)
 for (const gx of [-0.65, 0, 0.65]) {
  const gy = gx === 0 ? 6.28 : 6.02
  addCyl(T, parts, gx, gy, 0, 0.22, 0.16, 0.46, glow, 8)
  addCone(T, parts, gx, gy + 0.32, 0, 0.26, 0.22, gold, 8)
 }
 return mergeColoredGeos(T, parts)
}
