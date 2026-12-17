// Map 3 (v2 · 8x Area): Deep Alpine Forest & Mountain Valley — 800x800u!
// ~4,200 packed trees (pines, oaks, maples, birches), ~16,000 grass tufts (~175,000 individual blades!),
// ferns, wildflowers, mossy boulders, 800u winding mountain river + lake, 6-cabin timber village & 3 bridges!
import { createKit } from '../core/toon.mjs'
import { createWoodCabin } from '../components/buildings.mjs'
import { createOakTree, createPineTree, createMapleTree, createWillowTree, createBush, createFlowerBed } from '../components/nature.mjs'
import { createCampfire, createCloud } from '../components/fx.mjs'
import { createSignpost } from '../components/props.mjs'
import { createWoodenFootbridge, createMossyLog, createSunbeamShaft, createSoaringBird, createWoodenPier } from '../components/biome-props.mjs'
import {
 createWorldUniforms, createTerrainMesh, createSkyDome, createHorizonRing,
 distToPolyline, smoothstep, mixColor, hexToLinRGB,
} from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDensePineGeo, buildDenseBroadleafGeo, buildDenseBushGeo,
 buildGrassTuftGeo, buildFernGeo, buildWildflowerGeo, buildInstancedRockGeo,
} from '../world/scatter.mjs'
import { createSplineRiver } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapForestMountain(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapForestMountain'
 const worldUniforms = createWorldUniforms(T, { fogNear: 280, fogFar: 1050 })
 const skyDome = createSkyDome(T, { radius: 1500 })
 root.add(skyDome.mesh)
 root.add(createHorizonRing(T, { radius: 980, height: 220, color: '7a9cb2', seed: 7, worldUniforms, peaks: 22 }))

 const updaters = [], dayOnlyNodes = []

 // Long 800u winding river & scenic forest trail spanning the entire valley
 const streamPts = [[-390, -240], [-250, -140], [-120, -68], [-25, -18], [45, 22], [140, 88], [260, 170], [390, 260]]
 const trailPts = [[-360, 210], [-210, 118], [-90, 48], [-15, 6], [28, -18], [135, -96], [280, -195], [380, -270]]

 // Safe dry meadow cabin sites — every single cabin sits >= 26u away from riverbanks & >= 60u from lake!
 const cabinSites = [
  [-24, 16, 2.35],
  [-42, 28, 2.10],
  [26, -24, -0.75],
  [44, -36, -0.55],
  [102, 8, 0.25],
  [-135, -18, 2.55],
 ]

 function heightFn(x, z) {
  const r = Math.hypot(x * 0.90, z * 0.94)
  const valleyWall = smoothstep(75, 385, r) * 115.0
  const ridges = k.ridged3(x * 0.0052 + 3.1, 0, z * 0.0052 - 2.4, 4) * (18 + valleyWall * 0.95)
  const rolling = k.fbm3(x * 0.012, 0, z * 0.012, 3) * 8.5
  let h = valleyWall + ridges * smoothstep(45, 240, r) + rolling * smoothstep(22, 95, r)
  // Gentle flat meadow clearing for central village & camp on BOTH banks well away from the stream
  const campDist = Math.hypot(x, z)
  h *= smoothstep(38, 86, campDist)
  // Flatten natural dry ground pad beneath every cabin so zero foundations float or tilt!
  for (const [cx, cz] of cabinSites) {
   const cd = Math.hypot(x - cx, z - cz)
   if (cd < 16) {
    const padH = Math.max(1.8, Math.min(h, 6.5))
    const t = smoothstep(7, 16, cd)
    h = padH * (1 - t) + h * t
   }
  }
  // Carve alpine lake basin at (115, 72) & river channel along streamPts
  const lakeDist = Math.hypot((x - 115) * 0.85, (z - 72) * 1.15)
  const lakeCarve = 1.0 - smoothstep(26, 50, lakeDist)
  const st = distToPolyline(x, z, streamPts)
  const streamCarve = 1.0 - smoothstep(6.2, 16.5, st.dist)
  const wCarve = Math.max(lakeCarve, streamCarve)
  h = h * (1 - wCarve * 0.94) - wCarve * 3.2
  // Flatten forest trail slightly
  const tr = distToPolyline(x, z, trailPts)
  h *= (1 - (1 - smoothstep(3.2, 7.8, tr.dist)) * 0.35)
  return h
 }

 const cGrass = hexToLinRGB(T, '5ea858')
 const cMoss = hexToLinRGB(T, '3c7e46')
 const cTrail = hexToLinRGB(T, 'b08962')
 const cRock = hexToLinRGB(T, '788094')
 const cSnow = hexToLinRGB(T, 'f2f7fc')
 const cBed = hexToLinRGB(T, '605850')

 const terrain = createTerrainMesh(T, {
  width: 800, depth: 800, segX: 210, segZ: 210,
  heightFn, worldUniforms, grainMode: 0,
  colorFn(x, y, z, slope) {
   const n = k.fbm3(x * 0.035, 0, z * 0.035, 2)
   let col = mixColor(cMoss, cGrass, 0.5 + n * 0.45)
   const tr = distToPolyline(x, z, trailPts)
   col = mixColor(col, cTrail, (1 - smoothstep(2.2, 5.2, tr.dist)) * 0.85)
   const st = distToPolyline(x, z, streamPts)
   col = mixColor(col, cBed, (1 - smoothstep(5.5, 11.5, st.dist)) * 0.82)
   col = mixColor(col, cRock, (1 - smoothstep(0.54, 0.78, slope)) * 0.92)
   col = mixColor(col, cSnow, smoothstep(95, 138, y + n * 12) * smoothstep(0.42, 0.70, slope))
   return col
  },
 })
 root.add(terrain.mesh)
 const sample = terrain.sampler

 // Flowing 800u alpine river + crystal lake at (115, 72)
 const river = createSplineRiver(T, {
  points: streamPts, widthFn: () => 15.5, y: -0.65, segsL: 220, segsW: 16,
  worldUniforms, shallowHex: '70dcd2', deepHex: '3292b8',
 })
 root.add(river.mesh)
 const lakeM = new T.Mesh(new T.CircleGeometry(42, 44), new T.MeshBasicMaterial({ color: 0x4cb8d0 }))
 lakeM.rotation.x = -Math.PI / 2; lakeM.scale.set(1.18, 0.88, 1); lakeM.position.set(115, -0.62, 72)
 root.add(lakeM)

 // ---------- ULTRA-DENSE 800x800u FOREST CANOPY (~4,200 TREES & ~16,000 GRASS TUFTS!) ----------
 const windTreeMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.22, windFreq: 1.35, windHeight: 10.5 })
 const windGrassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.16, windFreq: 2.4, windHeight: 0.9, doubleSide: true })
 const rockMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })

 const pineGeo1 = buildDensePineGeo(T, { height: 12.2, tiers: 10, seed: 3, leafDark: '25563e', leafLight: '5ca666' })
 const pineGeo2 = buildDensePineGeo(T, { height: 9.8, tiers: 9, seed: 19, leafDark: '2e6448', leafLight: '6cb472' })
 const oakGeo = buildDenseBroadleafGeo(T, { height: 9.2, seed: 11, leafDark: '367a44', leafLight: '8ad674' })
 const mapleGeo = buildDenseBroadleafGeo(T, { height: 8.4, seed: 29, leafDark: 'b44c3c', leafLight: 'f09a54' })
 const birchGeo = buildDenseBroadleafGeo(T, { height: 9.0, seed: 47, trunkDark: 'dad6ce', trunkLight: 'fcfaf6', leafDark: '6aa84c', leafLight: 'c4e46e' })
 const bushGeo = buildDenseBushGeo(T, { seed: 7, leafDark: '327242', leafLight: '7ac668', flowerHex: 'ffe88a' })
 const grassGeo = buildGrassTuftGeo(T, { blades: 11, height: 0.88, baseHex: '326c3c', tipHex: '9ce076' })
 const fernGeo = buildFernGeo(T, { seed: 14 })
 const flowerGeo = buildWildflowerGeo(T, { petalHex: 'fff08c', centerHex: 'ee9036', seed: 21 })
 const rockGeo = buildInstancedRockGeo(T, { rx: 1.4, ry: 0.95, rz: 1.25, rockHex: '788092', lightHex: 'a8aebc', mossHex: '62a452', seed: 5 })
 const pebbleGeo = buildInstancedRockGeo(T, { rx: 0.38, ry: 0.22, rz: 0.32, rockHex: '848a98', lightHex: 'b8bcc6', seed: 13 })

 const clearZone = (x, z) => {
  for (const [cx, cz] of cabinSites) if (Math.hypot(x - cx, z - cz) < 12.5) return false // keep trees out of every cabin yard!
  if (Math.hypot(x + 14, z - 10) < 10) return false // campfire clearing
  if (Math.hypot(x - 115, z - 72) < 42) return false // lake
  if (distToPolyline(x, z, streamPts).dist < 9.5) return false
  if (distToPolyline(x, z, trailPts).dist < 5.2) return false
  return true
 }

 // 1. Massive packed forest across the ENTIRE 800x800u valley & mountainsides (~4,200 trees!)
 const treePts = scatterPoints({
  minX: -380, maxX: 380, minZ: -380, maxZ: 380, step: 9.4, jitter: 0.94, seed: 3101, maxCount: 4400,
  filter(x, z) {
   if (!clearZone(x, z)) return false
   const s = sample(x, z)
   return s.slope > 0.54 && s.y < 118
  },
 })
 // Extra ultra-dense inner woodland ring (step 6.2u within -150..150 so close-up canopy interlocks!)
 const innerTreePts = scatterPoints({
  minX: -145, maxX: 145, minZ: -145, maxZ: 145, step: 7.4, jitter: 0.92, seed: 3109, maxCount: 950,
  filter(x, z, r) { return clearZone(x, z) && sample(x, z).slope > 0.58 && r() < 0.72 },
 })
 const pines1 = [], pines2 = [], oaks = [], maples = [], birches = []
 for (const pt of [...treePts, ...innerTreePts]) {
  const s = sample(pt.x, pt.z)
  const sc = 0.85 + pt.r1 * 0.72
  const tint = [0.88 + pt.r2 * 0.20, 0.90 + pt.r3 * 0.18, 0.88 + pt.r1 * 0.16]
  const item = { x: pt.x, y: s.y - 0.35, z: pt.z, ry: pt.r2 * 6.28, rx: (pt.r3 - 0.5) * 0.08, rz: (pt.r1 - 0.5) * 0.08, s: sc, tint }
  if (s.y > 16 || pt.r3 < 0.56) (pt.r1 > 0.5 ? pines1 : pines2).push(item)
  else if (pt.r3 < 0.78) oaks.push(item)
  else if (pt.r3 < 0.90) birches.push(item)
  else maples.push(item)
 }
 for (const [g, list, nm] of [[pineGeo1, pines1, 'PinesA'], [pineGeo2, pines2, 'PinesB'], [oakGeo, oaks, 'Oaks'], [birchGeo, birches, 'Birches'], [mapleGeo, maples, 'Maples']]) {
  const m = buildInstancedLayer(T, g, windTreeMat, list, nm); if (m) root.add(m)
 }

 // 2. Dense Understory Bushes & Ferns (~2,800 across the entire valley)
 const bushPts = scatterPoints({
  minX: -280, maxX: 280, minZ: -280, maxZ: 280, step: 8.8, jitter: 0.94, seed: 3102, maxCount: 2800,
  filter(x, z, r) { return clearZone(x, z) && sample(x, z).slope > 0.60 && sample(x, z).y < 68 && r() < 0.68 },
 })
 const bushes = [], ferns = []
 for (const pt of bushPts) {
  const s = sample(pt.x, pt.z)
  ;(pt.r3 < 0.52 ? bushes : ferns).push({ x: pt.x, y: s.y - 0.08, z: pt.z, ry: pt.r1 * 6.28, s: 0.80 + pt.r2 * 0.75 })
 }
 root.add(buildInstancedLayer(T, bushGeo, windGrassMat, bushes, 'ForestBushes'))
 root.add(buildInstancedLayer(T, fernGeo, windGrassMat, ferns, 'ForestFerns'))

 // 3. Ultra-detailed Grass Carpet (~16,000 tufts = ~176,000 blades!) spanning both foreground & far valley slopes!
 const grassNear = scatterPoints({
  minX: -120, maxX: 120, minZ: -120, maxZ: 120, step: 2.2, jitter: 0.95, seed: 3103, maxCount: 9200,
  filter(x, z, r) { return clearZone(x, z) && sample(x, z).slope > 0.66 && r() < 0.86 },
 })
 const grassFar = scatterPoints({
  minX: -320, maxX: 320, minZ: -320, maxZ: 320, step: 6.2, jitter: 0.95, seed: 3104, maxCount: 7200,
  filter(x, z, r) { return Math.hypot(x, z) > 115 && clearZone(x, z) && sample(x, z).slope > 0.64 && sample(x, z).y < 70 && r() < 0.80 },
 })
 root.add(buildInstancedLayer(T, grassGeo, windGrassMat, [...grassNear, ...grassFar].map(pt => {
  const s = sample(pt.x, pt.z)
  return { x: pt.x, y: s.y - 0.05, z: pt.z, ry: pt.r1 * 6.28, sx: 0.8 + pt.r2 * 0.75, sy: 0.7 + pt.r3 * 0.9, sz: 0.8 + pt.r2 * 0.75 }
 }), 'ValleyGrassCarpet'))

 // 4. Wildflowers, Mossy Boulders & Stream Pebbles everywhere!
 const flPts = scatterPoints({ minX: -200, maxX: 200, minZ: -200, maxZ: 200, step: 6.5, jitter: 0.92, seed: 3105, maxCount: 1800, filter(x, z, r) { return clearZone(x, z) && sample(x, z).y < 24 && r() < 0.50 } })
 root.add(buildInstancedLayer(T, flowerGeo, windGrassMat, flPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.03, z: pt.z, ry: pt.r1 * 6.28, s: 0.85 + pt.r2 * 0.65 })), 'ForestFlowers'))

 const rockItems = [], pebItems = []
 const rPts = scatterPoints({
  minX: -320, maxX: 320, minZ: -320, maxZ: 320, step: 6.4, jitter: 0.95, seed: 3106, maxCount: 3200,
  filter(x, z, r) {
   const st = distToPolyline(x, z, streamPts).dist
   const tr = distToPolyline(x, z, trailPts).dist
   const s = sample(x, z)
   if (s.slope < 0.60) return false
   return (st > 5.5 && st < 16 && r() < 0.78) || (tr > 2.4 && tr < 7 && r() < 0.35) || r() < 0.14
  },
 })
 for (const pt of rPts) {
  const s = sample(pt.x, pt.z)
  const big = pt.r3 > 0.62
  ;(big ? rockItems : pebItems).push({
   x: pt.x, y: s.y - (big ? 0.32 : 0.08), z: pt.z, ry: pt.r2 * 6.28,
   sx: (big ? 0.8 : 0.7) + pt.r1 * (big ? 1.8 : 1.2),
   sy: (big ? 0.6 : 0.6) + pt.r2 * (big ? 1.2 : 0.8),
   sz: (big ? 0.8 : 0.7) + pt.r3 * (big ? 1.7 : 1.2),
  })
 }
 root.add(buildInstancedLayer(T, rockGeo, rockMat, rockItems, 'MossyBoulders'))
 root.add(buildInstancedLayer(T, pebbleGeo, rockMat, pebItems, 'StreamPebbles'))

 // ---------- TIMBER VILLAGE (6 DRY MEADOW CABINS), 3 WOODEN BRIDGES, LAKE PIER, CAMPFIRES & SUNBEAMS ----------
 for (const [cx, cz, ry] of cabinSites) {
  const cy = Math.max(0.8, sample(cx, cz).y)
  const cb = createWoodCabin(T, { position: [cx, cy, cz], rotationY: ry })
  root.add(cb.root); if (cb.update) updaters.push(cb.update)
 }
 for (const [bx, bz, ry] of [[4, 1, 0.65], [-108, -60, 0.65], [210, 134, 0.62]]) {
  root.add(createWoodenFootbridge(T, { length: 20, width: 3.8, position: [bx, Math.max(0.25, sample(bx, bz).y + 0.95), bz], rotationY: ry }).root)
 }
 root.add(createWoodenPier(T, { length: 18, width: 4.0, position: [84, -1.3, 68], rotationY: Math.PI / 2 }).root)

 const fire = createCampfire(T, { position: [-14, sample(-14, 10).y, 10] })
 root.add(fire.root); if (fire.update) updaters.push(fire.update)
 root.add(createMossyLog(T, { position: [-10, sample(-10, 14).y - 0.1, 14], rotationY: 0.35 }).root)
 root.add(createSignpost(T, { position: [-8, sample(-8, 4).y, 4], rotationY: 0.4 }).root)

 for (const h of [
  createOakTree(T, { seed: 7, position: [-34, sample(-34, 12).y - 0.15, 12] }),
  createWillowTree(T, { seed: 12, position: [78, sample(78, 86).y - 0.2, 86] }),
  createMapleTree(T, { seed: 4, position: [14, sample(14, -22).y - 0.15, -22] }),
  createPineTree(T, { seed: 9, position: [-32, sample(-32, 36).y - 0.2, 36] }),
  createBush(T, { position: [-19, sample(-19, 13).y, 13], flowerColor: 'ff9ec4' }),
  createFlowerBed(T, { position: [-12, sample(-12, 7).y, 7], scale: 1.3 }),
 ]) { root.add(h.root); if (h.update) updaters.push(h.update) }

 for (const [sx, sy, sz] of [[-6, 18, -5], [14, 22, -14], [105, 24, 65]]) {
  const beam = createSunbeamShaft(T, { position: [sx, sy, sz], length: 42, radius: 5.0 })
  root.add(beam); dayOnlyNodes.push(beam)
 }
 for (const [cx, cy, cz, sc] of [[-180, 155, -210, 9.5], [190, 175, -180, 11], [220, 160, 160, 10], [-210, 165, 190, 9.5]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }
 for (let i = 0; i < 4; i++) {
  const bird = createSoaringBird(T, { orbitRadius: 85 + i * 35, height: 54 + i * 12, speed: 0.18 + i * 0.03, phase: i * 1.6 })
  root.add(bird.root); updaters.push(bird.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters, dayOnlyNodes,
  customFog: { day: 'cde6e2', sunset: 'f0b894', night: '162438' },
  meta: {
   id: 'map-forest-mountain',
   name: 'Khu Rừng Núi Rậm (800×800u · 4.200+ Cây)',
   category: 'nature',
   size: '800 × 800u (~495×495m) · 4.200+ cây ken dày, 16.000+ cụm cỏ, sông hồ & làng gỗ 6 căn',
   cameras: [
    { name: 'Toàn cảnh thung lũng rừng & dãy núi tuyết', az: 0.65, el: 0.34, dist: 195, target: [10, 12, 8] },
    { name: 'Tầm mắt Bo gần làng gỗ & cầu suối', az: 0.42, el: 0.14, dist: 28, target: [-4, 2.5, -5] },
    { name: 'Bay sang hồ rừng xanh & bến thuyền (115, 72)', az: -0.58, el: 0.24, dist: 92, target: [115, 4, 72] },
    { name: 'Soi rìa rừng thông cổ thụ bạt ngàn', az: 0.92, el: 0.26, dist: 120, target: [-160, 26, -120] },
   ],
   anchors: [
    { name: 'Bo bên lửa trại', pos: [-16, sample(-16, 12).y, 12], rotY: 0.6 },
    { name: 'Cleo trên lối mòn ven làng gỗ', pos: [-11, sample(-11, 8).y, 8], rotY: 0.8 },
   ],
  },
 })
}
