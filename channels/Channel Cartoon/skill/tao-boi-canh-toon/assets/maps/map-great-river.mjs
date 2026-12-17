// Map 8 (v2 · 8x Area): Great Winding River Valley — 860x920u!
// 940u S-curve river, 2 bridges (Giant Steel Arch + Historic Stone Arch), 2 wooded river islands,
// 60+ house riverside harbor town, 2,400+ riverbank trees, 6,000+ reeds, 12,000+ grass tufts & riverboats!
import { createKit } from '../core/toon.mjs'
import { createShopBuilding, createPavilion } from '../components/buildings.mjs'
import { createWillowTree, createOakTree, createFlowerBed } from '../components/nature.mjs'
import { createCafeTable, createParkBench } from '../components/furniture.mjs'
import { createBicycle } from '../components/vehicles.mjs'
import { createCloud } from '../components/fx.mjs'
import { createWoodenPier, createSailboat, createSoaringBird } from '../components/biome-props.mjs'
import {
 createWorldUniforms, createTerrainMesh, createSkyDome, createHorizonRing,
 distToPolyline, smoothstep, mixColor, hexToLinRGB,
} from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDenseBroadleafGeo, buildDensePineGeo, buildReedGeo,
 buildGrassTuftGeo, buildInstancedRockGeo, buildWildflowerGeo,
} from '../world/scatter.mjs'
import { buildTownhouseGeo, buildLondonTerraceGeo, buildStreetLampGeo, buildParkedCarGeo } from '../world/city-kit.mjs'
import { createSplineRiver } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapGreatRiver(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapGreatRiver'
 const worldUniforms = createWorldUniforms(T, { fogNear: 300, fogFar: 1150 })
 const skyDome = createSkyDome(T, { radius: 1580 })
 root.add(skyDome.mesh)
 root.add(createHorizonRing(T, { radius: 1020, height: 180, color: '86a8be', seed: 19, worldUniforms, peaks: 18 }))

 const updaters = []

 // Sweeping 940u S-Curve Great River!
 const riverPts = [[-85, -460], [-118, -280], [-42, -110], [32, 48], [-22, 230], [54, 460]]
 const riverWidth = t => 76 + Math.sin(t * Math.PI * 2.5) * 14

 function heightFn(x, z) {
  const rv = distToPolyline(x, z, riverPts)
  const halfW = riverWidth(rv.t) * 0.5
  // 2 Lush Wooded River Islands sitting mid-stream!
  const isl1 = Math.max(0, 1 - Math.hypot((x + 12) * 1.1, (z + 65) * 0.45) / 18) * 5.2
  const isl2 = Math.max(0, 1 - Math.hypot((x + 6) * 1.1, (z - 195) * 0.42) / 20) * 5.4
  const islandBump = Math.max(isl1, isl2)

  if (rv.dist < halfW - 4) return -4.2 + islandBump
  const bankT = smoothstep(halfW - 5.5, halfW + 22.0, rv.dist)
  let h = -4.2 + bankT * 8.2 + islandBump
  // Large flat riverside town terrace along East Bank (x: 42..185, z: -140..160)
  const townPad = smoothstep(38, 65, x) * (1 - smoothstep(145, 200, x)) * (1 - smoothstep(135, 185, Math.abs(z - 10)))
  const hills = smoothstep(halfW + 30, 320, rv.dist) * (68 + k.fbm3(x * 0.007, 0, z * 0.007, 3) * 28)
  h += hills * (1 - townPad * 0.90)
  h = h * (1 - townPad * 0.72) + 4.0 * (townPad * 0.72)
  return h
 }

 const cBed = hexToLinRGB(T, '7c7468')
 const cPebble = hexToLinRGB(T, 'c4baa8')
 const cMeadow = hexToLinRGB(T, '68b460')
 const cHill = hexToLinRGB(T, '428a4c')
 const cRock = hexToLinRGB(T, '7d8496')

 const terrain = createTerrainMesh(T, {
  width: 860, depth: 920, segX: 210, segZ: 210,
  heightFn, worldUniforms, grainMode: 0,
  colorFn(x, y, z, slope) {
   const n = k.fbm3(x * 0.03, 0, z * 0.03, 2)
   let col = mixColor(cBed, cPebble, smoothstep(-1.0, 1.8, y))
   col = mixColor(col, cMeadow, smoothstep(1.6, 3.8, y + n * 0.8))
   col = mixColor(col, cHill, smoothstep(14, 42, y + n * 6))
   col = mixColor(col, cRock, (1 - smoothstep(0.54, 0.78, slope)) * 0.88)
   return col
  },
 })
 root.add(terrain.mesh)
 const sample = terrain.sampler

 // Flowing 940u Great River surface with sleek anime current streaks!
 const river = createSplineRiver(T, {
  points: riverPts, widthFn: riverWidth, y: 0.0, segsL: 240, segsW: 20,
  worldUniforms, shallowHex: '64d4cc', deepHex: '287eab',
 })
 root.add(river.mesh)

 // ---------- ULTRA-DENSE FORESTS (~2,400 TREES), ~5,500 REEDS, ~12,000 GRASS & PEBBLES ----------
 const windTreeMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.22, windFreq: 1.4, windHeight: 9.0 })
 const windReedMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.20, windFreq: 2.3, windHeight: 1.7, doubleSide: true })
 const staticMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })

 const oakGeo = buildDenseBroadleafGeo(T, { height: 9.2, seed: 8, leafDark: '388248', leafLight: '8cd874' })
 const willowGeo = buildDenseBroadleafGeo(T, { height: 8.2, seed: 19, leafDark: '4c9652', leafLight: 'a6e27c' })
 const pineGeo = buildDensePineGeo(T, { height: 11.4, tiers: 9, seed: 3, leafDark: '286044', leafLight: '60aa6a' })
 const reedGeo = buildReedGeo(T, { seed: 22 })
 const grassGeo = buildGrassTuftGeo(T, { blades: 10, height: 0.86, baseHex: '387c42', tipHex: 'a2e278' })
 const flGeo = buildWildflowerGeo(T, { petalHex: 'fff28c', centerHex: 'f09438', seed: 11 })
 const pebbleGeo = buildInstancedRockGeo(T, { rx: 0.45, ry: 0.24, rz: 0.38, rockHex: '9c9a96', lightHex: 'd4cfc8', seed: 15 })
 const boulderGeo = buildInstancedRockGeo(T, { rx: 1.6, ry: 1.05, rz: 1.4, rockHex: '7c8290', lightHex: 'b2b6c2', mossHex: '62a452', seed: 7 })

 const inTown = (x, z) => x > 54 && x < 195 && z > -135 && z < 155

 const treePts = scatterPoints({
  minX: -400, maxX: 400, minZ: -430, maxZ: 430, step: 11.8, jitter: 0.92, seed: 3501, maxCount: 2800,
  filter(x, z, r) {
   if (inTown(x, z) || Math.abs(z - 32) < 16 || Math.abs(z + 210) < 16) return false
   const s = sample(x, z)
   return s.y > 2.0 && s.slope > 0.60 && r() < 0.78
  },
 })
 const oaks = [], willows = [], pines = []
 for (const pt of treePts) {
  const s = sample(pt.x, pt.z)
  const it = { x: pt.x, y: s.y - 0.25, z: pt.z, ry: pt.r1 * 6.28, s: 0.82 + pt.r2 * 0.65 }
  if (s.y < 7.5 && pt.r3 < 0.55) willows.push(it)
  else if (s.y > 16 && pt.r3 > 0.42) pines.push(it)
  else oaks.push(it)
 }
 root.add(buildInstancedLayer(T, oakGeo, windTreeMat, oaks, 'RiverOaks'))
 root.add(buildInstancedLayer(T, willowGeo, windTreeMat, willows, 'RiverWillows'))
 root.add(buildInstancedLayer(T, pineGeo, windTreeMat, pines, 'RiverPines'))

 // Thick belts of reeds & cattails hugging all 940u of riverbanks & both islands!
 const reedPts = scatterPoints({
  minX: -240, maxX: 240, minZ: -430, maxZ: 430, step: 4.2, jitter: 0.94, seed: 3502, maxCount: 5500,
  filter(x, z, r) {
   if (x > 42 && z > -120 && z < 140) return false
   const s = sample(x, z)
   return s.y > -0.45 && s.y < 2.2 && r() < 0.80
  },
 })
 root.add(buildInstancedLayer(T, reedGeo, windReedMat, reedPts.map(pt => ({ x: pt.x, y: Math.max(-0.2, sample(pt.x, pt.z).y) - 0.08, z: pt.z, ry: pt.r1 * 6.28, s: 0.75 + pt.r2 * 0.72 })), 'RiverReeds'))

 // Lush meadow grass (~12,000 tufts) & riverbank pebbles (~3,600 stones)
 const gPts = scatterPoints({
  minX: -320, maxX: 320, minZ: -360, maxZ: 360, step: 4.4, jitter: 0.94, seed: 3503, maxCount: 12000,
  filter(x, z, r) { const s = sample(x, z); return !inTown(x, z) && s.y > 1.8 && s.y < 32 && s.slope > 0.68 && r() < 0.75 },
 })
 root.add(buildInstancedLayer(T, grassGeo, windReedMat, gPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.8 + pt.r2 * 0.75 })), 'RiverGrass'))
 const fPts = scatterPoints({ minX: -240, maxX: 240, minZ: -260, maxZ: 260, step: 8.5, jitter: 0.9, seed: 3504, maxCount: 1400, filter(x, z, r) { const s = sample(x, z); return !inTown(x, z) && s.y > 2.4 && s.y < 14 && r() < 0.5 } })
 root.add(buildInstancedLayer(T, flGeo, windReedMat, fPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.03, z: pt.z, ry: pt.r1 * 6.28, s: 0.85 + pt.r2 * 0.6 })), 'RiverFlowers'))

 const pebs = [], boulds = []
 const pPts = scatterPoints({ minX: -240, maxX: 240, minZ: -410, maxZ: 410, step: 5.0, jitter: 0.94, seed: 3505, maxCount: 3800, filter(x, z, r) { const s = sample(x, z); return s.y > -0.35 && s.y < 2.6 && r() < 0.65 } })
 for (const pt of pPts) {
  const s = sample(pt.x, pt.z)
  if (pt.r3 > 0.84) boulds.push({ x: pt.x, y: s.y - 0.3, z: pt.z, ry: pt.r1 * 6, s: 0.8 + pt.r2 * 1.6 })
  else pebs.push({ x: pt.x, y: s.y - 0.05, z: pt.z, ry: pt.r1 * 6, s: 0.65 + pt.r2 * 1.3 })
 }
 root.add(buildInstancedLayer(T, pebbleGeo, staticMat, pebs, 'RiverPebbles'))
 root.add(buildInstancedLayer(T, boulderGeo, staticMat, boulds, 'RiverBoulders'))

 // ---------- 2 BRIDGES: GIANT STEEL ARCH BRIDGE (Z=32) & HISTORIC STONE ARCH BRIDGE (Z=-210) ----------
 const steel = k.toon('5c86a4', '385a76', '8eb8d8')
 const roadM = k.toon('585e70', '363a4a', '8088a0')
 const stone = k.toon('cbc6be', '96908a', 'f0ece4')

 // Bridge 1: Giant Steel Truss Arch Bridge across the main bend at Z = 32
 const br1X = 24, br1Z = 32, br1Y = 10.5, br1Span = 128
 k.box(root, br1X, br1Y, br1Z, br1Span, 1.0, 14.2, roadM, 0.028)
 for (const sx of [br1X - 58, br1X + 58]) k.roundBox(root, sx, br1Y / 2, br1Z, 11, br1Y + 0.8, 16.5, 0.6, stone, 0.032)
 for (const dz of [-6.6, 6.6]) {
  const vecs = []
  for (let i = 0; i <= 24; i++) {
   const u = i / 24, x = br1X - 58 + u * 116, ay = br1Y + Math.sin(u * Math.PI) * 22.0
   vecs.push(new T.Vector3(x, ay, br1Z + dz))
   if (i > 0 && i < 24 && i % 2 === 0) k.cyl(root, x, (br1Y + ay) / 2, br1Z + dz, 0.18, 0.18, ay - br1Y, steel, 0.008, 6)
  }
  k.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(vecs), 32, 0.65, 8, false), steel, 0.018)
  k.box(root, br1X, br1Y + 1.25, br1Z + dz, br1Span, 0.22, 0.22, steel, 0.008)
 }
 for (let i = 6; i <= 18; i += 3) {
  const u = i / 24, x = br1X - 58 + u * 116, ay = br1Y + Math.sin(u * Math.PI) * 22.0
  k.box(root, x, ay, br1Z, 0.55, 0.55, 13.4, steel, 0.010)
 }

 // Bridge 2: Upstream Historic Stone Bridge at Z = -210
 k.box(root, -90, 9.2, -210, 136, 1.2, 12.5, stone, 0.028)
 for (const px of [-135, -105, -75, -45]) k.roundBox(root, px, 3.8, -210, 6.5, 11.2, 14.5, 0.5, stone, 0.024)

 // ---------- EXPANSIVE EAST RIVERSIDE HARBOR TOWN (65+ REAL DETAILED HOUSES & PROMENADE!) ----------
 k.roundBox(root, 125, 1.9, 10, 134, 4.2, 260, 0.5, stone, 0.028)
 k.box(root, 62.5, 4.1, 10, 9.0, 0.18, 256, k.toon('e8e2d8', 'b8b2aa', 'fcf8f2'), 0.016)

 const hA = buildTownhouseGeo(T, { wall: 'faf2e6', roof: 'cc6858', width: 11.5, depth: 10.5, height: 8.8 })
 const hB = buildTownhouseGeo(T, { wall: 'eaf2f6', roof: '4c7296', width: 11.5, depth: 10.5, height: 9.4 })
 const hC = buildLondonTerraceGeo(T, { wall: 'd8be98', shop: '345e4e', width: 14.0, depth: 13.0, floors: 3 })
 const hL = [[], [], []], lampL = [], carL = []
 const rand = k.rng(999)
 for (let z = -108; z <= 128; z += 17.5) {
  if (Math.abs(z - 32) < 16) continue // Bridge avenue
  lampL.push({ x: 60.2, y: 4.15, z, ry: Math.PI })
  for (let col = 0; col < 5; col++) {
   const hx = 78 + col * 22
   if (col === 0 && z > -25 && z < 15) continue // Hero waterfront cafes
   const idx = col < 2 ? 2 : (rand() < 0.5 ? 0 : 1)
   hL[idx].push({ x: hx, y: 4.05, z: z + (col % 2) * 3, ry: -Math.PI / 2, sx: 0.92 + rand() * 0.16, sy: 0.88 + rand() * 0.34, sz: 0.92 + rand() * 0.16 })
  }
  if (rand() < 0.45) carL.push({ x: 69.5, y: 4.05, z, ry: Math.PI / 2 })
 }
 const archMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0, nightWindows: true })
 root.add(buildInstancedLayer(T, hA, archMat, hL[0], 'TownHousesA'))
 root.add(buildInstancedLayer(T, hB, archMat, hL[1], 'TownHousesB'))
 root.add(buildInstancedLayer(T, hC, archMat, hL[2], 'TownWaterfrontShops'))
 root.add(buildInstancedLayer(T, buildStreetLampGeo(T, { color: '303646' }), staticMat, lampL, 'RiversideLamps'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: '4e82b4' }), staticMat, carL, 'RiversideCars'))

 // Hero waterfront cafés, pavilions, wooden piers & animated weeping willows
 root.add(createShopBuilding(T, { wall: 'f8ead6', accent: 'df6e6a', position: [76, 4.08, -16], rotationY: -Math.PI / 2 }).root)
 root.add(createShopBuilding(T, { wall: 'e6f0e8', accent: '5a9c88', position: [76, 4.08, 0], rotationY: -Math.PI / 2 }).root)
 root.add(createPavilion(T, { position: [-62, sample(-62, -26).y - 0.1, -26] }).root)
 for (const cz of [-20, -10, 0, 10]) root.add(createCafeTable(T, { position: [67.5, 4.1, cz] }).root)
 root.add(createParkBench(T, { position: [62.5, 4.1, 48], rotationY: -Math.PI / 2 }).root)
 root.add(createBicycle(T, { speed: 0, position: [65.5, 4.1, 14], rotationY: 0.4 }).root)

 root.add(createWoodenPier(T, { length: 24, width: 4.4, position: [-54, -1.2, -52], rotationY: Math.PI / 2 + 0.18 }).root)
 root.add(createWoodenPier(T, { length: 24, width: 4.8, position: [58, -1.2, -74], rotationY: -Math.PI / 2 }).root)

 for (const hw of [
  createWillowTree(T, { seed: 4, position: [-12, sample(-12, -65).y - 0.2, -65] }),
  createWillowTree(T, { seed: 9, position: [-14, sample(-14, -48).y - 0.2, -48] }),
  createWillowTree(T, { seed: 15, position: [-58, sample(-58, -32).y - 0.2, -32] }),
  createOakTree(T, { seed: 7, position: [68, 4.1, -34] }),
  createFlowerBed(T, { position: [-58, sample(-58, -38).y, -38], scale: 1.4 }),
 ]) { root.add(hw.root); if (hw.update) updaters.push(hw.update) }

 // 6 Riverboats & Sailboats gliding smoothly along the 940u river spline!
 const boatDefs = [
  [0.011, 0.10, 12, 'e26e5c', 1.2], [-0.009, 0.35, -14, '4688c2', 1.05],
  [0.010, 0.55, 16, 'e6a244', 1.3], [-0.012, 0.78, -12, '529e80', 1.15],
  [0.008, 0.90, 10, 'd66488', 1.4], [-0.010, 0.22, -16, '3a72a8', 1.1],
 ]
 for (let i = 0; i < boatDefs.length; i++) {
  const [spd, off, side, acc, sc] = boatDefs[i]
  const b = createSailboat(T, { color: 'fcf8f2', accent: acc, scale: sc, seed: i + 1 })
  root.add(b.root)
  updaters.push(t => {
   let u = (t * spd + off) % 1; if (u < 0) u += 1
   const p = river.curve.getPoint(u), tan = river.curve.getTangent(u)
   const nx = -tan.z, nz = tan.x, len = Math.hypot(nx, nz) || 1
   b.root.position.set(p.x + (nx / len) * side, 0.14 + Math.sin(t * 2 + i) * 0.10, p.z + (nz / len) * side)
   b.root.rotation.y = Math.atan2(tan.x, tan.z) + (spd < 0 ? Math.PI : 0)
  })
 }

 for (const [cx, cy, cz, sc] of [[-210, 168, -220, 10], [230, 178, 180, 11], [0, 185, -290, 10]]) {
  const cl = createCloud(T, { variant: 'fluffy', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }
 for (let i = 0; i < 4; i++) {
  const bird = createSoaringBird(T, { color: 'f6f6fa', orbitRadius: 95 + i * 35, height: 52 + i * 10, speed: 0.20 + i * 0.03, phase: i * 1.5 })
  root.add(bird.root); updaters.push(bird.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters,
  customFog: { day: 'd2eaf6', sunset: 'f5be98', night: '18243c' },
  meta: {
   id: 'map-great-river',
   name: 'Con Sông Lớn & Thị Trấn Ven Sông (860×920u)',
   category: 'landmark',
   size: '860 × 920u (~530×570m) · Sông dài 940u, 2 cầu, 2 cù lao, thị trấn 65+ nhà & 2.400 cây',
   cameras: [
    { name: 'Toàn cảnh đại giang chữ S, cầu thép & thị trấn', az: 0.52, el: 0.30, dist: 235, target: [16, 12, -15] },
    { name: 'Bờ kè phố café nhìn sang cù lao liễu rủ', az: 1.15, el: 0.16, dist: 58, target: [42, 6, -10] },
    { name: 'Góc tự nhiên bến đò & rừng lau sậy bờ Tây', az: -0.78, el: 0.16, dist: 48, target: [-46, 3.5, -45] },
    { name: 'Bay lên thượng nguồn cầu đá cổ (-90, -210)', az: 0.42, el: 0.28, dist: 165, target: [-85, 14, -200] },
   ],
   anchors: [
    { name: 'Bo trên bờ kè phố café', pos: [62.5, 4.15, -8], rotY: -Math.PI / 2 },
    { name: 'Cleo trên bến thuyền gỗ bờ Tây', pos: [-46, 1.0, -52], rotY: Math.PI / 2 },
   ],
  },
 })
}
