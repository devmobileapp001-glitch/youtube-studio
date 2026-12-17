// Map 5 (v2 · 8x Area): Grand Rocky Canyon & Craggy Mountain Gorge — 840x840u!
// Deep 145u stratified gorge with tributary canyon, 3 natural rock arches, 2 rope bridges,
// 840u emerald river, 4,500+ grounded talus boulders/scree & 1,400 rim pines!
import { createKit } from '../core/toon.mjs'
import { createCloud } from '../components/fx.mjs'
import { createNaturalRockArch, createRopeBridge, createWoodenFootbridge, createSoaringBird } from '../components/biome-props.mjs'
import {
 createWorldUniforms, createTerrainMesh, createSkyDome, createHorizonRing,
 distToPolyline, smoothstep, mixColor, hexToLinRGB,
} from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDensePineGeo, buildDenseBushGeo, buildGrassTuftGeo, buildInstancedRockGeo,
} from '../world/scatter.mjs'
import { createSplineRiver } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapRockyCanyon(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapRockyCanyon'
 const worldUniforms = createWorldUniforms(T, { fogNear: 300, fogFar: 1120 })
 const skyDome = createSkyDome(T, { radius: 1550 })
 root.add(skyDome.mesh)
 root.add(createHorizonRing(T, { radius: 980, height: 220, color: 'b88e7e', seed: 14, worldUniforms, peaks: 18 }))

 const updaters = []

 // Sweeping 840u Main Canyon Gorge + Side Tributary Gorge!
 const gorgePts = [[-36, -420], [-74, -250], [-28, -110], [12, 12], [-22, 145], [38, 285], [14, 420]]
 const sidePts = [[12, 12], [110, 42], [235, 115], [390, 195]]

 function heightFn(x, z) {
  const g1 = distToPolyline(x, z, gorgePts)
  const g2 = distToPolyline(x, z, sidePts)
  const dist = Math.min(g1.dist, g2.dist + 3.0)
  const wallT = smoothstep(14.0, 68.0, dist)
  const rawH = wallT * 108.0 + k.ridged3(x * 0.0065 + 2.2, 0, z * 0.0065 - 1.7, 4) * (6.5 + wallT * 48.0)
  const terrace = Math.sin(rawH * 0.34) * 1.9 * wallT
  const floorNoise = k.fbm3(x * 0.025, 0, z * 0.025, 2) * 1.6
  const creek = (1 - smoothstep(4.2, 9.8, g1.dist)) * 2.2
  return Math.max(-2.4, rawH + terrace + floorNoise * (1 - wallT * 0.5) - creek)
 }

 const cFloor = hexToLinRGB(T, 'c49876')
 const cBand1 = hexToLinRGB(T, 'b86a4c')
 const cBand2 = hexToLinRGB(T, 'da946a')
 const cSlate = hexToLinRGB(T, '7c7684')
 const cRim = hexToLinRGB(T, '9c9074')

 const terrain = createTerrainMesh(T, {
  width: 840, depth: 840, segX: 210, segZ: 210,
  heightFn, worldUniforms, grainMode: 2,
  colorFn(x, y, z, slope) {
   const strata = 0.5 + 0.5 * Math.sin(y * 0.45 + k.fbm3(x * 0.02, 0, z * 0.02, 2) * 3.0)
   let col = mixColor(cBand1, cBand2, strata)
   col = mixColor(col, cSlate, smoothstep(68, 128, y) * 0.45)
   col = mixColor(col, cFloor, (1 - smoothstep(2.0, 9.5, y)) * smoothstep(0.65, 0.86, slope))
   col = mixColor(col, cRim, smoothstep(82, 112, y) * smoothstep(0.70, 0.90, slope))
   return col
  },
 })
 root.add(terrain.mesh)
 const sample = terrain.sampler

 // Sparkling 840u Canyon River along gorge floor
 const creek = createSplineRiver(T, {
  points: gorgePts, widthFn: () => 11.5, y: -0.55, segsL: 220, segsW: 14,
  worldUniforms, shallowHex: '6cd4cc', deepHex: '3282a6',
 })
 root.add(creek.mesh)

 // ---------- GROUNDED TALUS BOULDERS, SCREE, RIM PINES & CANYON SCRUB ----------
 const rockMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })
 const windMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.18, windFreq: 1.5, windHeight: 7.5 })
 const scrubMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.14, windFreq: 2.3, windHeight: 0.85, doubleSide: true })

 const cragGeo = buildInstancedRockGeo(T, { rx: 2.4, ry: 1.9, rz: 2.1, rockHex: 'b86c4e', lightHex: 'df9c74', seed: 4 })
 const screeGeo = buildInstancedRockGeo(T, { rx: 0.55, ry: 0.34, rz: 0.48, rockHex: '9e6a54', lightHex: 'cc9478', seed: 18 })
 const pineGeo = buildDensePineGeo(T, { height: 8.6, tiers: 8, seed: 31, leafDark: '346046', leafLight: '6aa46a' })
 const dryGrassGeo = buildGrassTuftGeo(T, { blades: 9, height: 0.78, baseHex: '767e46', tipHex: 'd2c276' })
 const bushGeo = buildDenseBushGeo(T, { seed: 25, leafDark: '567444', leafLight: '9ab066' })

 // Grounded boulders & scree ONLY on sloped/flat canyon floors & rims (slope >= 0.65 => ZERO floating rocks!)
 const rockPts = scatterPoints({
  minX: -380, maxX: 380, minZ: -380, maxZ: 380, step: 7.8, jitter: 0.94, seed: 3301, maxCount: 4800,
  filter(x, z, r) {
   const g = Math.min(distToPolyline(x, z, gorgePts).dist, distToPolyline(x, z, sidePts).dist)
   const s = sample(x, z)
   if (s.slope < 0.66) return false
   return (g > 6.5 && g < 36 && s.y < 24 && r() < 0.72) || (s.y > 78 && r() < 0.25)
  },
 })
 const bigRocks = [], screeItems = []
 for (const pt of rockPts) {
  const s = sample(pt.x, pt.z)
  if (pt.r3 > 0.62) bigRocks.push({ x: pt.x, y: s.y - 0.65, z: pt.z, ry: pt.r2 * 6.28, sx: 0.75 + pt.r1 * 2.1, sy: 0.65 + pt.r2 * 1.6, sz: 0.75 + pt.r3 * 1.9 })
  else screeItems.push({ x: pt.x, y: s.y - 0.08, z: pt.z, ry: pt.r2 * 6.28, s: 0.65 + pt.r1 * 1.4 })
 }
 root.add(buildInstancedLayer(T, cragGeo, rockMat, bigRocks, 'CanyonBoulders'))
 root.add(buildInstancedLayer(T, screeGeo, rockMat, screeItems, 'CanyonScree'))

 // ~1,400 Hardy Mountain Pines covering both high canyon plateaus & oasis spots along the gorge floor!
 const pinePts = scatterPoints({
  minX: -380, maxX: 380, minZ: -380, maxZ: 380, step: 14.5, jitter: 0.92, seed: 3302, maxCount: 1600,
  filter(x, z, r) {
   const s = sample(x, z)
   const g = distToPolyline(x, z, gorgePts).dist
   return g > 9.5 && s.slope > 0.66 && (s.y < 18 || s.y > 75) && r() < 0.66
  },
 })
 root.add(buildInstancedLayer(T, pineGeo, windMat, pinePts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.3, z: pt.z, ry: pt.r1 * 6.28, s: 0.75 + pt.r2 * 0.8 })), 'CanyonPines'))

 // ~8,500 Canyon Dry Grass Tufts & Hardy Scrub
 const gPts = scatterPoints({
  minX: -320, maxX: 320, minZ: -320, maxZ: 320, step: 4.5, jitter: 0.94, seed: 3303, maxCount: 8600,
  filter(x, z, r) { const s = sample(x, z); const g = distToPolyline(x, z, gorgePts).dist; return g > 6.0 && s.slope > 0.72 && (g < 30 || s.y > 82) && r() < 0.68 },
 })
 root.add(buildInstancedLayer(T, dryGrassGeo, scrubMat, gPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.75 + pt.r2 * 0.75 })), 'CanyonGrass'))
 const scPts = scatterPoints({ minX: -280, maxX: 280, minZ: -280, maxZ: 280, step: 11.5, jitter: 0.92, seed: 3304, maxCount: 1400, filter(x, z, r) { const s = sample(x, z); return s.slope > 0.70 && distToPolyline(x, z, gorgePts).dist > 7.5 && r() < 0.45 } })
 root.add(buildInstancedLayer(T, bushGeo, scrubMat, scPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.06, z: pt.z, ry: pt.r1 * 6.28, s: 0.7 + pt.r2 * 0.65 })), 'CanyonScrub'))

 // ---------- 3 NATURAL STONE ARCHES, 2 SWINGING ROPE BRIDGES, RIVER FOOTBRIDGE & 6 EAGLES ----------
 root.add(createNaturalRockArch(T, { span: 52, height: 34, position: [10, 2.5, 4], rotationY: 0.22 }).root)
 root.add(createNaturalRockArch(T, { span: 48, height: 30, position: [-24, 3.0, -110], rotationY: -0.35 }).root)
 root.add(createNaturalRockArch(T, { span: 54, height: 36, position: [-16, 2.5, 145], rotationY: 0.42 }).root)

 const b1 = createRopeBridge(T, { span: 42, sag: 3.0, position: [-8, 22, -38], rotationY: -0.18 })
 const b2 = createRopeBridge(T, { span: 46, sag: 3.4, position: [12, 26, 85], rotationY: 0.25 })
 root.add(b1.root, b2.root); updaters.push(b1.update, b2.update)
 root.add(createWoodenFootbridge(T, { length: 18, width: 3.6, position: [11, 0.3, 18], rotationY: 0.15 }).root)

 for (let i = 0; i < 6; i++) {
  const e = createSoaringBird(T, { color: '5a3c2e', orbitRadius: 55 + i * 28, height: 62 + i * 14, speed: 0.20 + i * 0.03, phase: i * 1.1 })
  root.add(e.root); updaters.push(e.update)
 }
 for (const [cx, cy, cz, sc] of [[-180, 185, -150, 10], [210, 195, 140, 12], [0, 205, -240, 11]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters,
  customFog: { day: 'eedbc8', sunset: 'f2a47c', night: '1e2038' },
  meta: {
   id: 'map-rocky-canyon',
   name: 'Núi Đá & Hẻm Núi (840×840u · 3 Vòm Đá)',
   category: 'nature',
   size: '840 × 840u (~520×520m) · Vách đá trầm tích cao 145u, 3 vòm đá, 2 cầu dây thừng & 4.800 tảng đá',
   cameras: [
    { name: 'Toàn cảnh hẻm núi, vòm đá & dòng suối', az: 0.06, el: 0.44, dist: 96, target: [4, 16, -8] },
    { name: 'Góc thấp từ lòng hẻm ngước lên vòm đá', az: 0.08, el: 0.12, dist: 46, target: [6, 12, 4] },
    { name: 'Bay cao toàn cảnh 2 nhánh hẻm núi 840u', az: 0.55, el: 0.52, dist: 270, target: [20, 32, 0] },
   ],
   anchors: [
    { name: 'Bo bên khe suối đáy hẻm', pos: [10, sample(10, 26).y, 26], rotY: Math.PI },
    { name: 'Cleo dưới vòm đá tự nhiên', pos: [-4, sample(-4, 12).y, 12], rotY: 0.5 },
   ],
  },
 })
}
