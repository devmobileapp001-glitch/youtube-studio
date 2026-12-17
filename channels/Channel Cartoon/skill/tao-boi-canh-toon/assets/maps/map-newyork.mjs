// Map 1 (v3 · Full Landmarks & Street Details): New York City — 680x680u Manhattan + NY Harbor & Statue of Liberty!
// Features: Procedural Asphalt & Sidewalk Paving Shader, Statue of Liberty on Liberty Island, Midtown Clock Tower,
// Empire State Tower, ~300 real buildings, Central Park 180u, Bus Shelters, Sidewalk Cafes, Hydrants, Mailboxes, Manholes & Yellow Cabs!
import { createKit } from '../core/toon.mjs'
import { createSedanCar, createSUVCar, createCityBus } from '../components/vehicles.mjs'
import { createOakTree, createMapleTree, createWillowTree, createBush, createFlowerBed } from '../components/nature.mjs'
import { createParkBench } from '../components/furniture.mjs'
import { createTrashBin } from '../components/props.mjs'
import { createCloud, createSmokePlume } from '../components/fx.mjs'
import { createWoodenPier, createSailboat } from '../components/biome-props.mjs'
import {
 createNYArtDecoTower, createNYSubwayEntrance, createNYHotdogCart,
 createNYFireHydrant, createNYBillboard, createStatueOfLiberty, createNYClockTower,
} from '../components/urban-landmarks.mjs'
import { createWorldUniforms, createSkyDome, createUrbanSurfaceMat } from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDenseBroadleafGeo, buildGrassTuftGeo, buildWildflowerGeo, buildInstancedRockGeo, colorizeGeo,
} from '../world/scatter.mjs'
import {
 buildGlassSkyscraperGeo, buildArtDecoBuildingGeo, buildNYBrickBlockGeo,
 buildStreetLampGeo, buildParkedCarGeo, buildNYTrafficPoleGeo, buildBusShelterGeo,
 buildNYCornerPropsGeo, buildSidewalkCafeGeo, buildTreeGrateGeo, buildManholeGeo,
} from '../world/city-kit.mjs'
import { createOceanSurface } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapNewYork(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapNewYork'
 const worldUniforms = createWorldUniforms(T, { fogNear: 320, fogFar: 1180 })
 const skyDome = createSkyDome(T, { radius: 1580 })
 root.add(skyDome.mesh)

 const updaters = [], nightNodes = []
 const rand = k.rng(2026)

 // ---------- DETAILED PROCEDURAL ASPHALT BASE + MANHATTAN HARBOR WATERFRONT (Z > 320) ----------
 const roadMat = createUrbanSurfaceMat(T, { mode: 0, color: '454a5c', worldUniforms })
 const walkMat = createUrbanSurfaceMat(T, { mode: 2, color: 'dfd9d2', worldUniforms })
 const parkGrass = k.toon('6cc064', '428646', 'a4eb98')
 const parkWall = k.toon('b8b4ac', '84807a', 'e2ded6')
 const seawallM = k.toon('bdb8b0', '84807a', 'e8e4dc')

 // Manhattan island asphalt platform (X: -340..340, Z: -340..315) standing above NY Harbor water!
 const roadBase = new T.Mesh(new T.BoxGeometry(680, 3.6, 655), roadMat)
 roadBase.position.set(0, -1.8, -12.5); root.add(roadBase)
 // Battery Park waterfront seawall along South edge (Z = 315)
 k.box(root, 0, -0.6, 315, 684, 3.8, 4.2, seawallM, 0.028)
 k.box(root, 0, 0.28, 309, 680, 0.50, 9.5, k.toon('dfd9d2', 'aba49c', 'faf6f0'), 0.020)

 // Sparkling New York Harbor & Hudson River surrounding Manhattan (Statue of Liberty stands right offshore!)
 root.add(createOceanSurface(T, {
  width: 2200, depth: 2200, y: -2.0, segX: 110, segZ: 110,
  worldUniforms, shallowHex: '44b4c8', midHex: '2878aa', deepHex: '184674',
 }))

 // ---------- STATUE OF LIBERTY ON LIBERTY ISLAND (Z = 425, X = -115 — ICONIC NY LANDMARK!) ----------
 const liberty = createStatueOfLiberty(T, { position: [-115, -2.0, 425], rotationY: 0.42, scale: 1.15 })
 root.add(liberty.root); updaters.push(liberty.update)
 // Battery Park Ferry Piers & sailboats cruising between Manhattan & Liberty Island!
 for (const px of [-145, -75, 45]) {
  root.add(createWoodenPier(T, { length: 34, width: 5.8, position: [px, -2.2, 314] }).root)
 }
 for (const [bx, bz, ry, acc, sc] of [[-165, 368, 0.6, 'e2685e', 1.3], [-42, 392, -0.8, '3b78b8', 1.4], [-92, 488, 1.1, 'f0a642', 1.25], [75, 375, -0.4, '4c9e82', 1.35]]) {
  const sb = createSailboat(T, { position: [bx, -1.9, bz], rotationY: ry, accent: acc, scale: sc, seed: Math.abs(bx) })
  root.add(sb.root); updaters.push(sb.update)
 }

 // ---------- REAL-GEOMETRY ARCHITECTURAL & STREET LAYERS ----------
 const archMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0, nightWindows: true })
 const streetMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })
 const treeMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.16, windFreq: 1.4, windHeight: 8.5 })
 const grassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.14, windFreq: 2.3, windHeight: 0.75, doubleSide: true })

 const bGlassTall = buildGlassSkyscraperGeo(T, { width: 22, depth: 22, floors: 20, glass: '589ec8', frame: 'd4dce6' })
 const bGlassMid = buildGlassSkyscraperGeo(T, { width: 20, depth: 18, floors: 14, glass: '68a8c4', frame: 'c8cfd8', lobby: '3e485c' })
 const bGlassSlim = buildGlassSkyscraperGeo(T, { width: 17, depth: 17, floors: 24, glass: '4c8cb8', frame: 'e0e4ec' })
 const bArtDeco1 = buildArtDecoBuildingGeo(T, { width: 22, depth: 22, height: 84, stone: 'dbd2c4', darkStone: 'aaa094' })
 const bArtDeco2 = buildArtDecoBuildingGeo(T, { width: 19, depth: 19, height: 64, stone: 'ccc4ba', darkStone: '989088' })
 const bBrickRed = buildNYBrickBlockGeo(T, { width: 17.5, depth: 17.5, floors: 6, brick: 'b4604e', shop: '34564a', awning: 'd6564c' })
 const bBrickBrown = buildNYBrickBlockGeo(T, { width: 17.5, depth: 17.5, floors: 5, brick: '9c5a4a', shop: '38465e', awning: 'e09a44' })
 const bBrickTan = buildNYBrickBlockGeo(T, { width: 17.5, depth: 17.5, floors: 7, brick: 'c89674', shop: '5a3c42', awning: '4c86a8' })

 const bLists = [[], [], [], [], [], [], [], []]
 const blockSlabItems = [], yelLines = [], whtStripes = [], lampItems = [], curbTreeItems = [], grateItems = []
 const trafficPoles = [], busShelters = [], cornerProps = [], cafes = [], manholes = []
 const carYel = [], carBlue = [], carRed = [], carDark = []

 const blockCenters = [-250, -150, -50, 50, 150, 250]
 const aveLines = [-300, -200, -100, 0, 100, 200, 300]
 const isCentralPark = (bx, bz) => bx >= 50 && bz >= 50 && bx <= 150 && bz <= 150

 // Road markings (Double Yellows, Dashed Lane Lines, Crosswalks, Stop Lines & Manholes across ALL 36 blocks!)
 for (const a of aveLines) {
  for (const seg of blockCenters) {
   if (a === 100 && (seg === 50 || seg === 150)) continue
   yelLines.push({ x: seg, y: 0.03, z: a - 0.34, sx: 74, sy: 0.04, sz: 0.24 })
   yelLines.push({ x: seg, y: 0.03, z: a + 0.34, sx: 74, sy: 0.04, sz: 0.24 })
   yelLines.push({ x: a - 0.34, y: 0.03, z: seg, sx: 0.24, sy: 0.04, sz: 74 })
   yelLines.push({ x: a + 0.34, y: 0.03, z: seg, sx: 0.24, sy: 0.04, sz: 74 })
   // Dashed white lane dividers & cast-iron manhole covers along every avenue!
   for (let d = -28; d <= 28; d += 14) {
    whtStripes.push({ x: seg + d, y: 0.03, z: a + 5.6, sx: 4.8, sy: 0.04, sz: 0.20 })
    whtStripes.push({ x: seg + d, y: 0.03, z: a - 5.6, sx: 4.8, sy: 0.04, sz: 0.20 })
    whtStripes.push({ x: a + 5.6, y: 0.03, z: seg + d, sx: 0.20, sy: 0.04, sz: 4.8 })
    whtStripes.push({ x: a - 5.6, y: 0.03, z: seg + d, sx: 0.20, sy: 0.04, sz: 4.8 })
   }
   manholes.push({ x: seg + 12, y: 0.02, z: a + 3.2 })
   manholes.push({ x: a - 3.2, y: 0.02, z: seg - 14 })
  }
  for (const b of aveLines) {
   if (a === 100 && b === 100) continue
   // Thick crosswalks + stop bars on all 4 legs of every intersection
   for (let i = -4; i <= 4; i++) {
    whtStripes.push({ x: a + 12.6, y: 0.03, z: b + i * 1.75, sx: 3.4, sy: 0.04, sz: 0.72 })
    whtStripes.push({ x: a - 12.6, y: 0.03, z: b + i * 1.75, sx: 3.4, sy: 0.04, sz: 0.72 })
    whtStripes.push({ x: a + i * 1.75, y: 0.03, z: b + 12.6, sx: 0.72, sy: 0.04, sz: 3.4 })
    whtStripes.push({ x: a + i * 1.75, y: 0.03, z: b - 12.6, sx: 0.72, sy: 0.04, sz: 3.4 })
   }
   whtStripes.push({ x: a + 16.0, y: 0.03, z: b - 5.0, sx: 0.65, sy: 0.04, sz: 8.5 })
   whtStripes.push({ x: a - 16.0, y: 0.03, z: b + 5.0, sx: 0.65, sy: 0.04, sz: 8.5 })
   whtStripes.push({ x: a + 5.0, y: 0.03, z: b + 16.0, sx: 8.5, sy: 0.04, sz: 0.65 })
   whtStripes.push({ x: a - 5.0, y: 0.03, z: b - 16.0, sx: 8.5, sy: 0.04, sz: 0.65 })
   // NYC Cantilever Traffic Signal Poles at central & Midtown intersections!
   if (Math.abs(a) <= 200 && Math.abs(b) <= 200) {
    trafficPoles.push({ x: a - 11.8, y: 0.44, z: b + 11.8, ry: 0 })
    trafficPoles.push({ x: a + 11.8, y: 0.44, z: b - 11.8, ry: Math.PI })
   }
  }
 }

 // Populate all 32 Urban City Blocks with densely packed wall-to-wall buildings + rich street furniture!
 for (const bx of blockCenters) {
  for (const bz of blockCenters) {
   if (isCentralPark(bx, bz)) continue
   blockSlabItems.push({ x: bx, y: 0.22, z: bz, sx: 78, sy: 0.44, sz: 78 })

   // Detailed Street Furniture on every block: Lamps, Tree Grates + Trees, Bus Shelters, Corner Hydrants/Mailboxes & Sidewalk Cafes!
   for (const off of [-28, 0, 28]) {
    lampItems.push({ x: bx + off, y: 0.44, z: bz + 37.6, ry: -Math.PI / 2 })
    lampItems.push({ x: bx + off, y: 0.44, z: bz - 37.6, ry: Math.PI / 2 })
    lampItems.push({ x: bx + 37.6, y: 0.44, z: bz + off, ry: Math.PI })
    lampItems.push({ x: bx - 37.6, y: 0.44, z: bz + off, ry: 0 })
   }
   for (const off of [-17, 17]) {
    if (rand() < 0.78) {
     curbTreeItems.push({ x: bx + off, y: 0.46, z: bz + 36.2, ry: rand() * 6.28, s: 0.56 + rand() * 0.16 })
     grateItems.push({ x: bx + off, y: 0.45, z: bz + 36.2 })
    }
    if (rand() < 0.78) {
     curbTreeItems.push({ x: bx + off, y: 0.46, z: bz - 36.2, ry: rand() * 6.28, s: 0.56 + rand() * 0.16 })
     grateItems.push({ x: bx + off, y: 0.45, z: bz - 36.2 })
    }
   }
   // Corner Utility Cluster (USPS Mailbox + Red Hydrant + Trash Can + Newsbox) + Bus Stop Shelter + Sidewalk Cafe!
   cornerProps.push({ x: bx - 33, y: 0.44, z: bz + 36.8, ry: 0 })
   cornerProps.push({ x: bx + 33, y: 0.44, z: bz - 36.8, ry: Math.PI })
   if ((Math.abs(bx + bz) / 100) % 2 === 0) busShelters.push({ x: bx + 4, y: 0.44, z: bz + 36.2, ry: 0 })
   if (rand() < 0.65) cafes.push({ x: bx - 6, y: 0.44, z: bz - 34.8, ry: Math.PI })
   if (rand() < 0.55) cafes.push({ x: bx + 34.8, y: 0.44, z: bz + 6, ry: Math.PI / 2 })

   for (const off of [-22, -6, 12, 26]) {
    if (rand() < 0.58) [carYel, carBlue, carRed, carDark][Math.floor(rand() * 4)].push({ x: bx + off, y: 0.02, z: bz + 40.6, ry: 0 })
    if (rand() < 0.52) [carYel, carBlue, carRed, carDark][Math.floor(rand() * 4)].push({ x: bx + 40.6, y: 0.02, z: bz + off, ry: Math.PI / 2 })
   }

   const isEmpireBlock = bx === 50 && bz === -50
   const isClockBlock = bx === -50 && bz === -50
   const isMidtown = Math.hypot(bx, bz) < 175
   const isBrownstoneDist = bx <= -50 && bz >= 50

   for (const dx of [-22, 0, 22]) {
    for (const dz of [-22, 0, 22]) {
     if ((isEmpireBlock || isClockBlock) && dx === 0 && dz === 0) continue
     const wx = bx + dx, wz = bz + dz
     let ry = 0
     if (dz < 0 && Math.abs(dz) >= Math.abs(dx)) ry = Math.PI
     else if (dx > 0 && Math.abs(dx) > Math.abs(dz)) ry = Math.PI / 2
     else if (dx < 0 && Math.abs(dx) > Math.abs(dz)) ry = -Math.PI / 2

     let idx
     if (isBrownstoneDist) idx = 5 + Math.floor(rand() * 3)
     else if (isMidtown) idx = rand() < 0.75 ? Math.floor(rand() * 5) : 5 + Math.floor(rand() * 3)
     else idx = rand() < 0.45 ? Math.floor(rand() * 5) : 5 + Math.floor(rand() * 3)

     const scaleH = idx < 5 ? (0.78 + rand() * 0.58) : (0.85 + rand() * 0.38)
     const scaleW = idx < 5 ? (0.94 + rand() * 0.16) : (1.12 + rand() * 0.14)
     bLists[idx].push({ x: wx, y: 0.44, z: wz, ry, sx: scaleW, sy: scaleH, sz: scaleW, tint: [0.90 + rand() * 0.16, 0.90 + rand() * 0.16, 0.90 + rand() * 0.16] })
    }
   }
  }
 }

 const bGeos = [bGlassTall, bGlassMid, bGlassSlim, bArtDeco1, bArtDeco2, bBrickRed, bBrickBrown, bBrickTan]
 bGeos.forEach((g, i) => { const m = buildInstancedLayer(T, g, archMat, bLists[i], 'NYArch_' + i); if (m) root.add(m) })
 // Sidewalks now use Procedural Paving Slab Shader!
 root.add(buildInstancedLayer(T, new T.BoxGeometry(1, 1, 1), walkMat, blockSlabItems, 'SidewalkBlocks'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'f4ca4c'), streetMat, yelLines, 'DoubleYellows'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'fffbf2'), streetMat, whtStripes, 'CrosswalksAndLanes'))
 root.add(buildInstancedLayer(T, buildStreetLampGeo(T, { color: '303646' }), streetMat, lampItems, 'StreetLamps'))
 root.add(buildInstancedLayer(T, buildNYTrafficPoleGeo(T), streetMat, trafficPoles, 'NYTrafficSignals'))
 root.add(buildInstancedLayer(T, buildBusShelterGeo(T, { ad: 'ff8ea6' }), streetMat, busShelters, 'NYBusShelters'))
 root.add(buildInstancedLayer(T, buildNYCornerPropsGeo(T), streetMat, cornerProps, 'NYCornerUtilities'))
 root.add(buildInstancedLayer(T, buildSidewalkCafeGeo(T, { umbrella: 'e26458' }), streetMat, cafes, 'NYSidewalkCafes'))
 root.add(buildInstancedLayer(T, buildTreeGrateGeo(T), streetMat, grateItems, 'TreeGrates'))
 root.add(buildInstancedLayer(T, buildManholeGeo(T), streetMat, manholes, 'ManholeCovers'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: 'f4c438' }), streetMat, carYel, 'ParkedYellowCabs'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: '4a7eb6' }), streetMat, carBlue, 'ParkedCarsBlue'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: 'd66058' }), streetMat, carRed, 'ParkedCarsRed'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: '343c4e' }), streetMat, carDark, 'ParkedCarsDark'))

 // ---------- HERO MIDTOWN LANDMARKS: EMPIRE STATE TOWER + METLIFE CLOCK TOWER + TIMES SQUARE ----------
 root.add(createNYArtDecoTower(T, { height: 122, width: 25, position: [50, 0.44, -50] }).root)
 const nyClock = createNYClockTower(T, { position: [-50, 0.44, -50] })
 root.add(nyClock.root); updaters.push(nyClock.update)

 root.add(createNYBillboard(T, { width: 11.5, height: 7.0, color: 'ff7aa2', position: [-28, 12, -13.5] }).root)
 root.add(createNYBillboard(T, { width: 11.5, height: 6.2, color: '6cd8fa', position: [-28, 20, -13.5] }).root)
 root.add(createNYBillboard(T, { width: 10.5, height: 6.5, color: 'ffd25c', position: [-13.5, 13, -28], rotationY: Math.PI / 2 }).root)
 root.add(createNYBillboard(T, { width: 10.5, height: 5.5, color: '96f0a2', position: [-13.5, 20.5, -28], rotationY: Math.PI / 2 }).root)

 // ---------- HUGE 178 x 178u CENTRAL PARK ----------
 const cpX = 100, cpZ = 100
 const cpSlab = new T.Mesh(new T.BoxGeometry(178, 0.44, 178), walkMat); cpSlab.position.set(cpX, 0.22, cpZ); root.add(cpSlab)
 k.box(root, cpX, 0.46, cpZ, 168, 0.12, 168, parkGrass, 0)
 k.box(root, cpX, 1.05, 16, 146, 1.2, 0.9, parkWall, 0.018)
 k.box(root, cpX, 1.05, 184, 146, 1.2, 0.9, parkWall, 0.018)
 k.box(root, 16, 1.05, cpZ, 0.9, 1.2, 146, parkWall, 0.018)
 k.box(root, 184, 1.05, cpZ, 0.9, 1.2, 146, parkWall, 0.018)
 const lakeWater = new T.Mesh(new T.CircleGeometry(34, 40), new T.MeshBasicMaterial({ color: 0x52b6d6 }))
 lakeWater.rotation.x = -Math.PI / 2; lakeWater.scale.set(1.25, 0.78, 1); lakeWater.position.set(106, 0.56, 108); root.add(lakeWater)
 k.roundBox(root, 106, 1.85, 108, 34, 0.7, 5.2, 0.25, k.toon('d6cfc4', '9c968e', 'f8f4ee'), 0.018)
 const p1 = new T.Mesh(new T.BoxGeometry(6.2, 0.08, 164), walkMat); p1.position.set(58, 0.50, 100); root.add(p1)
 const p2 = new T.Mesh(new T.BoxGeometry(164, 0.08, 6.2), walkMat); p2.position.set(100, 0.50, 58); root.add(p2)

 const oakGeo = buildDenseBroadleafGeo(T, { height: 9.2, seed: 3, leafDark: '367e46', leafLight: '8ad674' })
 const mapleGeo = buildDenseBroadleafGeo(T, { height: 8.2, seed: 11, leafDark: 'be4e3c', leafLight: 'f4a254' })
 const grassGeo = buildGrassTuftGeo(T, { blades: 10, height: 0.72, baseHex: '347440', tipHex: '9ee276' })
 const flGeo = buildWildflowerGeo(T, { petalHex: 'fff088', centerHex: 'ee9034', seed: 18 })
 const rockGeo = buildInstancedRockGeo(T, { rx: 1.8, ry: 1.0, rz: 1.5, rockHex: '7c8290', lightHex: 'b2b6c2', mossHex: '62a452', seed: 9 })

 const cpTreePts = scatterPoints({
  minX: 22, maxX: 178, minZ: 22, maxZ: 178, step: 6.4, jitter: 0.9, seed: 2101,
  filter(x, z) { return Math.hypot((x - 106) / 1.25, (z - 108) / 0.78) > 36 && Math.abs(x - 58) > 6.5 && Math.abs(z - 58) > 6.5 },
 })
 const cpOaks = [...curbTreeItems], cpMaples = []
 for (const pt of cpTreePts) {
  const it = { x: pt.x, y: 0.48, z: pt.z, ry: pt.r1 * 6.28, s: 0.78 + pt.r2 * 0.62 }
  ;(pt.r3 < 0.68 ? cpOaks : cpMaples).push(it)
 }
 // Add trees around Liberty Island lawn too!
 for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2
  cpOaks.push({ x: -115 + Math.cos(a) * 31, y: 2.3, z: 425 + Math.sin(a) * 31, ry: a, s: 0.68 })
 }
 root.add(buildInstancedLayer(T, oakGeo, treeMat, cpOaks, 'NYAllOaks'))
 root.add(buildInstancedLayer(T, mapleGeo, treeMat, cpMaples, 'CentralParkMaples'))

 const cpGrassPts = scatterPoints({
  minX: 20, maxX: 180, minZ: 20, maxZ: 180, step: 2.5, jitter: 0.94, seed: 2102, maxCount: 4200,
  filter(x, z, r) { return Math.hypot((x - 106) / 1.25, (z - 108) / 0.78) > 35 && Math.abs(x - 58) > 4.5 && Math.abs(z - 58) > 4.5 && r() < 0.85 },
 })
 root.add(buildInstancedLayer(T, grassGeo, grassMat, cpGrassPts.map(pt => ({ x: pt.x, y: 0.50, z: pt.z, ry: pt.r1 * 6.28, s: 0.7 + pt.r2 * 0.65 })), 'CentralParkGrass'))
 const cpFlPts = scatterPoints({ minX: 24, maxX: 174, minZ: 24, maxZ: 174, step: 7.5, jitter: 0.9, seed: 2103, filter(x, z, r) { return Math.hypot(x - 106, z - 108) > 36 && r() < 0.55 } })
 root.add(buildInstancedLayer(T, flGeo, grassMat, cpFlPts.map(pt => ({ x: pt.x, y: 0.50, z: pt.z, ry: pt.r1 * 6.28, s: 0.9 + pt.r2 * 0.5 })), 'CentralParkFlowers'))
 const cpRocks = []
 for (let i = 0; i < 42; i++) {
  const a = (i / 42) * Math.PI * 2
  cpRocks.push({ x: 106 + Math.cos(a) * 42, y: 0.45, z: 108 + Math.sin(a) * 26, ry: i, s: 0.8 + (i % 4) * 0.45 })
 }
 root.add(buildInstancedLayer(T, rockGeo, streetMat, cpRocks, 'CentralParkOutcrops'))

 for (const h of [
  createOakTree(T, { seed: 5, position: [24, 0.50, 26] }),
  createMapleTree(T, { seed: 9, position: [35, 0.50, 23] }),
  createWillowTree(T, { seed: 12, position: [74, 0.50, 96] }),
  createBush(T, { position: [20, 0.50, 21], flowerColor: 'ffa4c4' }),
  createFlowerBed(T, { position: [28, 0.50, 20], scale: 1.3 }),
 ]) { root.add(h.root); if (h.update) updaters.push(h.update) }

 root.add(createParkBench(T, { position: [26, 0.50, 18.5], rotationY: 0 }).root)
 root.add(createNYSubwayEntrance(T, { position: [19, 0.44, -14], rotationY: Math.PI / 2 }).root)
 root.add(createNYSubwayEntrance(T, { position: [-19, 0.44, -114], rotationY: -Math.PI / 2 }).root)
 root.add(createNYHotdogCart(T, { position: [14.5, 0.44, 14.5], rotationY: -0.7 }).root)
 for (const [hx, hz] of [[-13, 14], [13, -13], [-113, 14], [13, -113]]) root.add(createNYFireHydrant(T, { position: [hx, 0.44, hz] }).root)
 root.add(createTrashBin(T, { position: [-14, 0.44, -13] }).root)

 for (const [sx, sz] of [[-5.5, 22], [6.5, -26], [-104, -18]]) {
  const sp = createSmokePlume(T, { scale: 0.85, position: [sx, 0.16, sz] })
  root.add(sp.root); if (sp.update) updaters.push(sp.update)
 }

 // 18 Flowing Yellow Cabs, City Buses & SUVs across Manhattan avenues!
 const moving = [
  { fn: createSedanCar, axis: 'x', ave: 0, lane: 4.0, dir: 1, p0: -220, spd: 11, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'x', ave: 0, lane: 7.8, dir: 1, p0: -40, spd: 10, opts: { color: 'f4c438' } },
  { fn: createCityBus, axis: 'x', ave: 0, lane: 7.8, dir: 1, p0: 110, spd: 8.5, opts: { school: false } },
  { fn: createSedanCar, axis: 'x', ave: 0, lane: -4.0, dir: -1, p0: 190, spd: 11.5, opts: { color: 'f4c438' } },
  { fn: createSUVCar, axis: 'x', ave: 0, lane: -7.8, dir: -1, p0: -70, spd: 9.8, opts: { color: '2c364c' } },
  { fn: createSedanCar, axis: 'x', ave: -100, lane: 4.0, dir: 1, p0: -120, spd: 10.5, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'x', ave: -100, lane: -4.0, dir: -1, p0: 85, spd: 10.8, opts: { color: '4a82b8' } },
  { fn: createCityBus, axis: 'x', ave: -100, lane: 7.8, dir: 1, p0: 45, spd: 8.2, opts: { school: true } },
  { fn: createSedanCar, axis: 'x', ave: 200, lane: 4.0, dir: 1, p0: -80, spd: 10.2, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'z', ave: 0, lane: 4.0, dir: -1, p0: 160, spd: 11.2, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'z', ave: 0, lane: 4.0, dir: -1, p0: -90, spd: 11.2, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'z', ave: 0, lane: -4.0, dir: 1, p0: -180, spd: 10.6, opts: { color: '4a82b8' } },
  { fn: createSUVCar, axis: 'z', ave: 0, lane: -7.8, dir: 1, p0: 35, spd: 9.6, opts: { color: 'e26e62' } },
  { fn: createSedanCar, axis: 'z', ave: -100, lane: 4.0, dir: -1, p0: 60, spd: 10.8, opts: { color: 'f4c438' } },
  { fn: createSedanCar, axis: 'z', ave: -100, lane: -4.0, dir: 1, p0: -110, spd: 10.4, opts: { color: 'f4c438' } },
  { fn: createCityBus, axis: 'z', ave: 200, lane: -7.8, dir: 1, p0: -50, spd: 8.6, opts: { school: false } },
 ]
 for (const v of moving) {
  const c = v.fn(T, { ...v.opts, speed: v.spd })
  c.root.rotation.y = v.axis === 'x' ? (v.dir > 0 ? 0 : Math.PI) : (v.dir > 0 ? -Math.PI / 2 : Math.PI / 2)
  root.add(c.root)
  updaters.push(t => {
   const span = 600
   const raw = ((v.p0 + span / 2) + v.dir * v.spd * t) % span
   const p = (raw < 0 ? raw + span : raw) - span / 2
   if (v.axis === 'x') c.root.position.set(p, 0.04, v.ave + v.lane)
   else c.root.position.set(v.ave + v.lane, 0.04, p)
   if (c.update) c.update(t)
  })
 }

 for (const [cx, cy, cz, sc] of [[-180, 165, -210, 9.5], [210, 178, -160, 11], [150, 160, 220, 8.8], [-220, 170, 360, 10]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters, nightNodes,
  customFog: { day: 'd6e8f8', sunset: 'f4b88e', night: '141d34' },
  meta: {
   id: 'map-newyork',
   name: 'Thành Phố New York (Tượng Nữ Thần Tự Do & 300+ Nhà)',
   category: 'urban',
   size: '680×680u + Cảng NY · Tượng Nữ Thần Tự Do, Tháp Đồng Hồ Midtown, Empire State & Central Park',
   cameras: [
    { name: 'Tượng Nữ Thần Tự Do & Đường chân trời Manhattan', az: 0.36, el: 0.14, dist: 215, target: [-102, 62, 415] },
    { name: 'Toàn cảnh Đại đô thị Midtown & Tháp Đồng Hồ', az: 0.56, el: 0.30, dist: 265, target: [0, 32, -20] },
    { name: 'Tầm mắt Bo — Chi tiết đường phố, vỉa hè & Taxi vàng', az: 0.28, el: 0.14, dist: 42, target: [-4, 5, -4] },
    { name: 'Soi rìa xa khu Brownstone (-150, +150)', az: -0.65, el: 0.24, dist: 68, target: [-150, 12, 150] },
    { name: 'Hồ Central Park & Cầu Bow Bridge', az: 0.52, el: 0.28, dist: 120, target: [100, 8, 102] },
   ],
   anchors: [
    { name: 'Bo bên xe Hotdog góc Central Park', pos: [14.5, 0.44, 17.5], rotY: -0.8 },
    { name: 'Cleo trước lối xuống Subway', pos: [14.2, 0.44, -14.0], rotY: -1.4 },
   ],
  },
 })
}
