// Map 4 (v2 · 8x Area): Expansive Tropical Coastal Bay, Resort Village, Lighthouse Headland & 4 Islands (840x800u + 2200u Ocean!)
import { createKit } from '../core/toon.mjs'
import { createPalmTree } from '../components/nature.mjs'
import { createCampfire, createCloud } from '../components/fx.mjs'
import {
 createLighthouse, createWoodenPier, createSailboat,
 createBeachUmbrellaSet, createTikiHut, createSoaringBird,
} from '../components/biome-props.mjs'
import {
 createWorldUniforms, createTerrainMesh, createSkyDome,
 smoothstep, mixColor, hexToLinRGB,
} from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDensePalmGeo, buildDenseBroadleafGeo, buildDenseBushGeo,
 buildGrassTuftGeo, buildWildflowerGeo, buildInstancedRockGeo,
} from '../world/scatter.mjs'
import { buildTownhouseGeo } from '../world/city-kit.mjs'
import { createOceanSurface } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapCoastalBeach(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapCoastalBeach'
 const worldUniforms = createWorldUniforms(T, { fogNear: 300, fogFar: 1180 })
 const skyDome = createSkyDome(T, { radius: 1580 })
 root.add(skyDome.mesh)

 const updaters = []

 // Sweeping 840u crescent coastline with Western lighthouse cape & Eastern rocky peninsula
 const shoreZ = x => 36 + Math.sin(x * 0.009) * 44 + Math.cos(x * 0.005) * 26 - (x < -120 ? (-120 - x) * 0.25 : 0)

 function heightFn(x, z) {
  const dz = shoreZ(x) - z // >0 inland, <0 out at sea
  if (dz < -14) {
   // 4 Lush Tropical Offshore Islands scattered across the bay!
   const isls = [
    [145, 220, 56, 26], [-185, 255, 68, 34], [290, 155, 48, 22], [-35, 340, 74, 38],
   ]
   let islH = 0
   for (const [ix, iz, ir, ih] of isls) {
    const d = Math.max(0, 1 - Math.hypot(x - ix, z - iz) / ir)
    islH = Math.max(islH, Math.pow(d, 1.45) * ih + d * k.fbm3(x * 0.03, 0, z * 0.03, 2) * 4)
   }
   return -5.5 + islH
  }
  let h = smoothstep(-14, 18, dz) * 3.8 - 2.0
  if (dz > 18) {
   const hill = smoothstep(18, 220, dz) * 68 + k.fbm3(x * 0.008, 0, z * 0.008, 3) * 14 * smoothstep(24, 110, dz)
   // Flatten coastal resort village terrace around (60..190, -55..10)
   const vPad = (1 - smoothstep(45, 90, Math.hypot(x - 115, z + 24)))
   h += hill * (1 - vPad * 0.78)
  }
  // Dramatic Western Lighthouse Cliff Cape around (-145, 30)
  const cape = smoothstep(-85, -165, x) * smoothstep(-65, 48, dz + 52)
  h += cape * (24 + k.ridged3(x * 0.018, 0, z * 0.018, 3) * 12)
  const lhDist = Math.hypot(x + 145, z - 34)
  if (lhDist < 22) {
   const t = smoothstep(11, 22, lhDist)
   h = h * t + 24.5 * (1 - t)
  }
  return h
 }

 const cWetSand = hexToLinRGB(T, 'c29e6e')
 const cDrySand = hexToLinRGB(T, 'f5dfae')
 const cGrass = hexToLinRGB(T, '5cb25a')
 const cJungle = hexToLinRGB(T, '3b8a4a')
 const cCliff = hexToLinRGB(T, '7c7e90')

 const terrain = createTerrainMesh(T, {
  width: 860, depth: 820, segX: 210, segZ: 200, offsetZ: 40,
  heightFn, worldUniforms, grainMode: 0,
  colorFn(x, y, z, slope) {
   const n = k.fbm3(x * 0.04, 0, z * 0.04, 2)
   let col = mixColor(cWetSand, cDrySand, smoothstep(0.1, 1.8, y))
   col = mixColor(col, cGrass, smoothstep(2.8, 6.5, y + n * 1.8) * smoothstep(0.60, 0.80, slope))
   col = mixColor(col, cJungle, smoothstep(14, 36, y + n * 4) * smoothstep(0.55, 0.76, slope))
   col = mixColor(col, cCliff, (1 - smoothstep(0.46, 0.72, slope)) * 0.95)
   return col
  },
 })
 root.add(terrain.mesh)
 const sample = terrain.sampler

 // Vast 2200u turquoise-to-cobalt animated ocean with anime sunlit waves & shoreline foam!
 root.add(createOceanSurface(T, {
  width: 2200, depth: 2200, y: 0.0, segX: 140, segZ: 140,
  shoreZFn: shoreZ, worldUniforms,
  shallowHex: '54dcd6', midHex: '2898c6', deepHex: '18588e',
 }))

 // ---------- ULTRA-DENSE TROPICAL PALM GROVES, JUNGLE HILLS, GRASS, FLOWERS & COASTAL VILLAGE ----------
 const windMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.28, windFreq: 1.55, windHeight: 9.2 })
 const grassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.18, windFreq: 2.5, windHeight: 0.95, doubleSide: true })
 const staticMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })

 const palmGeo = buildDensePalmGeo(T, { height: 9.4, seed: 7 })
 const jungleGeo = buildDenseBroadleafGeo(T, { height: 9.6, seed: 14, leafDark: '2c7844', leafLight: '78ce68' })
 const bushGeo = buildDenseBushGeo(T, { seed: 12, leafDark: '327c48', leafLight: '7cd06c', flowerHex: 'ff8aa8' })
 const grassGeo = buildGrassTuftGeo(T, { blades: 10, height: 0.98, baseHex: '488446', tipHex: 'b8da78' })
 const flGeo = buildWildflowerGeo(T, { petalHex: 'ff96b2', centerHex: 'ffe066', seed: 14 })
 const seaRockGeo = buildInstancedRockGeo(T, { rx: 1.8, ry: 1.2, rz: 1.5, rockHex: '70788c', lightHex: 'a2a8b8', mossHex: '5ca458', seed: 9 })
 const pebGeo = buildInstancedRockGeo(T, { rx: 0.34, ry: 0.18, rz: 0.28, rockHex: 'd8c8ae', lightHex: 'f6eee0', seed: 31 })

 const clearResort = (x, z) => Math.hypot(x + 145, z - 34) > 22 && Math.hypot(x - 115, z + 24) > 46

 // 1. Dense Palm Grove (~950 palms along entire 840u beach & offshore islands!) + ~1,400 Jungle trees on coastal hills!
 const treePts = scatterPoints({
  minX: -400, maxX: 400, minZ: -340, maxZ: 360, step: 11.2, jitter: 0.92, seed: 3201, maxCount: 2800,
  filter(x, z, r) {
   if (!clearResort(x, z)) return false
   const s = sample(x, z)
   return s.y > 1.8 && s.slope > 0.62 && r() < 0.78
  },
 })
 const palms = [], jungles = []
 for (const pt of treePts) {
  const s = sample(pt.x, pt.z)
  const it = { x: pt.x, y: s.y - 0.25, z: pt.z, ry: pt.r1 * 6.28, s: 0.82 + pt.r2 * 0.65 }
  if (s.y < 14 || pt.r3 < 0.42) palms.push(it)
  else jungles.push(it)
 }
 root.add(buildInstancedLayer(T, palmGeo, windMat, palms, 'CoastalPalms'))
 root.add(buildInstancedLayer(T, jungleGeo, windMat, jungles, 'CoastalJungle'))

 // 2. Lush Coastal Grass (~12,000 tufts), Hibiscus Shrubs & Sea Rocks
 const grassPts = scatterPoints({
  minX: -360, maxX: 360, minZ: -280, maxZ: 120, step: 3.8, jitter: 0.94, seed: 3202, maxCount: 12000,
  filter(x, z, r) { const s = sample(x, z); return clearResort(x, z) && s.y > 2.4 && s.y < 36 && s.slope > 0.68 && r() < 0.76 },
 })
 root.add(buildInstancedLayer(T, grassGeo, grassMat, grassPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.8 + pt.r2 * 0.75 })), 'CoastalGrass'))

 const bPts = scatterPoints({ minX: -320, maxX: 320, minZ: -240, maxZ: 90, step: 10, jitter: 0.92, seed: 3203, maxCount: 1800, filter(x, z, r) { const s = sample(x, z); return clearResort(x, z) && s.y > 2.6 && s.y < 28 && s.slope > 0.65 && r() < 0.65 } })
 root.add(buildInstancedLayer(T, bushGeo, grassMat, bPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.08, z: pt.z, ry: pt.r1 * 6.28, s: 0.9 + pt.r2 * 0.7 })), 'CoastalBushes'))
 const flPts = scatterPoints({ minX: -200, maxX: 200, minZ: -120, maxZ: 70, step: 7.5, jitter: 0.9, seed: 3204, maxCount: 1200, filter(x, z, r) { const s = sample(x, z); return s.y > 2.6 && s.y < 14 && r() < 0.55 } })
 root.add(buildInstancedLayer(T, flGeo, grassMat, flPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.03, z: pt.z, ry: pt.r1 * 6.28, s: 0.9 + pt.r2 * 0.5 })), 'HibiscusFlowers'))

 const seaRocks = [], shells = []
 const rPts = scatterPoints({
  minX: -360, maxX: 360, minZ: -60, maxZ: 240, step: 7.5, jitter: 0.94, seed: 3205, maxCount: 2400,
  filter(x, z, r) {
   const s = sample(x, z)
   if (s.y > -2.8 && s.y < 2.2) return r() < 0.52
   return x < -90 && s.y > 0 && s.y < 14 && s.slope > 0.58 && r() < 0.42
  },
 })
 for (const pt of rPts) {
  const s = sample(pt.x, pt.z)
  if (pt.r3 > 0.62 || pt.x < -90) seaRocks.push({ x: pt.x, y: s.y - 0.45, z: pt.z, ry: pt.r1 * 6.28, sx: 1.1 + pt.r2 * 2.8, sy: 0.9 + pt.r3 * 2.2, sz: 1.1 + pt.r1 * 2.4 })
  else shells.push({ x: pt.x, y: s.y - 0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.7 + pt.r2 * 1.1 })
 }
 root.add(buildInstancedLayer(T, seaRockGeo, staticMat, seaRocks, 'SeaRocks'))
 root.add(buildInstancedLayer(T, pebGeo, staticMat, shells, 'BeachPebbles'))

 // ---------- SEASIDE FISHING VILLAGE & RESORT HOUSES (18 REAL HOUSES!) ----------
 const houseGeo1 = buildTownhouseGeo(T, { wall: 'fcf4e8', roof: 'd46c5e', width: 10.5, depth: 9.5, height: 8.2 })
 const houseGeo2 = buildTownhouseGeo(T, { wall: 'eaf4f8', roof: '4884b4', width: 10.5, depth: 9.5, height: 7.8 })
 const hList1 = [], hList2 = []
 for (let i = 0; i < 18; i++) {
  const col = i % 6, row = Math.floor(i / 6)
  const hx = 78 + col * 14.5 + (row % 2) * 4, hz = -44 + row * 14.5
  const s = sample(hx, hz)
  ;(i % 2 ? hList1 : hList2).push({ x: hx, y: s.y - 0.15, z: hz, ry: 0.12 - col * 0.05, s: 0.92 + (i % 3) * 0.08 })
 }
 root.add(buildInstancedLayer(T, houseGeo1, staticMat, hList1, 'VillageHousesA'))
 root.add(buildInstancedLayer(T, houseGeo2, staticMat, hList2, 'VillageHousesB'))

 // ---------- HERO LANDMARKS: LIGHTHOUSE, 2 LONG PIERS, 10 SAILBOATS, TIKI BARS & UMBRELLAS ----------
 const lh = createLighthouse(T, { position: [-145, 24.2, 34], rotationY: 0.45, scale: 1.25 })
 root.add(lh.root); updaters.push(lh.update)

 const pier1Z = shoreZ(-8) - 5.0
 root.add(createWoodenPier(T, { length: 44, width: 5.8, position: [-8, -0.35, pier1Z] }).root)
 const pier2Z = shoreZ(112) - 5.0
 root.add(createWoodenPier(T, { length: 38, width: 5.2, position: [112, -0.35, pier2Z] }).root)

 const boatSpecs = [
  [18, pier1Z + 28, -0.6, 'e2685e', 1.1], [-36, pier1Z + 48, 0.75, '3b78b8', 1.2],
  [74, pier1Z + 66, -1.1, 'e69c42', 1.35], [136, pier2Z + 32, 0.5, '4c9e82', 1.15],
  [-92, pier1Z + 96, -0.3, 'd86284', 1.4], [198, pier2Z + 74, -0.8, '3b78b8', 1.25],
  [22, pier1Z + 125, 0.4, 'e2685e', 1.5], [-140, pier1Z + 145, 1.1, 'f0a642', 1.3],
 ]
 for (let i = 0; i < boatSpecs.length; i++) {
  const [bx, bz, ry, acc, sc] = boatSpecs[i]
  const sb = createSailboat(T, { position: [bx, 0.08, bz], rotationY: ry, color: 'fcf8f2', accent: acc, scale: sc, seed: i + 1 })
  root.add(sb.root); updaters.push(sb.update)
 }

 // Tiki bars, beach umbrellas & bonfire stretched along the expansive sunny beach!
 for (const [tx, tz, ry] of [[24, shoreZ(24) - 22, -0.2], [86, shoreZ(86) - 20, 0.15], [-46, shoreZ(-46) - 24, 0.3]]) {
  root.add(createTikiHut(T, { position: [tx, sample(tx, tz).y - 0.1, tz], rotationY: ry }).root)
 }
 const umbCols = ['e86c64', '4a9cd4', 'f0a642', '5cb88a', 'e67ca8']
 for (let i = 0; i < 10; i++) {
  const ux = -72 + i * 24
  const uz = shoreZ(ux) - 8.5 - (i % 2) * 3.5
  root.add(createBeachUmbrellaSet(T, { color: umbCols[i % umbCols.length], position: [ux, sample(ux, uz).y - 0.05, uz], rotationY: (i % 3 - 1) * 0.2 }).root)
 }
 const bonfire = createCampfire(T, { position: [12, sample(12, shoreZ(12) - 9).y - 0.05, shoreZ(12) - 9] })
 root.add(bonfire.root); if (bonfire.update) updaters.push(bonfire.update)
 for (const [px, pz, s] of [[10, shoreZ(10) - 20, 1], [34, shoreZ(34) - 18, 4], [-24, shoreZ(-24) - 19, 8]]) {
  const hp = createPalmTree(T, { seed: s, position: [px, sample(px, pz).y - 0.15, pz] })
  root.add(hp.root); if (hp.update) updaters.push(hp.update)
 }

 for (const [cx, cy, cz, sc] of [[-210, 155, 160, 10], [220, 165, 210, 12], [0, 175, -220, 11]]) {
  const cl = createCloud(T, { variant: 'fluffy', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }
 for (let i = 0; i < 5; i++) {
  const gull = createSoaringBird(T, { color: 'f8f8fc', orbitRadius: 65 + i * 28, height: 32 + i * 8, speed: 0.24 + i * 0.03, phase: i * 1.4 })
  root.add(gull.root); updaters.push(gull.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters,
  customFog: { day: 'c8eafc', sunset: 'f8ba8e', night: '162442' },
  meta: {
   id: 'map-coastal-beach',
   name: 'Vùng Biển & Làng Chài (860×820u · 4 Đảo)',
   category: 'nature',
   size: '860 × 820u + Đại dương 2.200u · Rừng dừa 2.300 cây, Làng biển 18 căn, Hải đăng & 8 thuyền',
   cameras: [
    { name: 'Toàn cảnh vịnh biển, làng chài & hải đăng', az: 0.52, el: 0.28, dist: 235, target: [4, 10, 24] },
    { name: 'Bãi cát nắng, cầu tàu & Bo/Cleo', az: -0.45, el: 0.15, dist: 44, target: [6, 3, pier1Z + 4] },
    { name: 'Góc ngọn hải đăng vách đá mũi Tây', az: 0.85, el: 0.20, dist: 82, target: [-135, 26, 34] },
    { name: 'Bay sang làng chài ven biển & cầu tàu Đông', az: 0.42, el: 0.24, dist: 115, target: [115, 8, -10] },
   ],
   anchors: [
    { name: 'Bo đứng trên cầu tàu gỗ', pos: [-8, 1.9, pier1Z + 14], rotY: 0 },
    { name: 'Cleo bên bãi cát nắng', pos: [16, sample(16, shoreZ(16) - 8).y, shoreZ(16) - 8], rotY: -0.4 },
   ],
  },
 })
}
