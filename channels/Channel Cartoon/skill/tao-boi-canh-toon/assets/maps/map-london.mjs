// Map 2 (v4 · Cozy Realistic London Streets & Hyper-Detailed Palace of Westminster + Big Ben 113u!)
// Fixes wide empty streets: Tight authentic 18u London roads lined closely with Victorian terraces, double-yellow curb lines,
// red BUS LANES, pedestrian refuge islands with orange Belisha beacons, 18 moving buses/cabs, 200+ parked cars & 45+ red phone boxes!
import { createKit } from '../core/toon.mjs'
import { createSedanCar } from '../components/vehicles.mjs'
import { createOakTree, createBush, createFlowerBed } from '../components/nature.mjs'
import { createParkBench } from '../components/furniture.mjs'
import { createTrafficLight } from '../components/props.mjs'
import { createCloud } from '../components/fx.mjs'
import { createSailboat } from '../components/biome-props.mjs'
import {
 createLondonClockTower, createLondonDoubleDecker,
 createLondonEye, createTheShard,
} from '../components/urban-landmarks.mjs'
import { createWorldUniforms, createSkyDome, createUrbanSurfaceMat } from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDenseBroadleafGeo, buildGrassTuftGeo, buildWildflowerGeo, colorizeGeo,
} from '../world/scatter.mjs'
import {
 buildLondonTerraceGeo, buildLondonStuccoGeo, buildGlassSkyscraperGeo,
 buildLondonLampGeo, buildLondonStreetPropsGeo, buildBusShelterGeo,
 buildSidewalkCafeGeo, buildTreeGrateGeo, buildManholeGeo, buildParkedCarGeo,
} from '../world/city-kit.mjs'
import { createSplineRiver } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapLondon(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapLondon'
 const worldUniforms = createWorldUniforms(T, { fogNear: 300, fogFar: 1120 })
 const skyDome = createSkyDome(T, { radius: 1540 })
 root.add(skyDome.mesh)

 const updaters = []
 const rand = k.rng(1859)

 // Procedural Historic Cobblestone Streets & Flagstone Paving Sidewalks!
 const cobbleMat = createUrbanSurfaceMat(T, { mode: 1, color: '5a6072', worldUniforms })
 const walkMat = createUrbanSurfaceMat(T, { mode: 2, color: 'e0dad0', worldUniforms })
 const stoneM = k.toon('d2c8b6', '9c9282', 'f4ece0')
 const grassM = k.toon('68b664', '3e8044', '9ce496')
 const ironM = k.toon('2c3240', '161822', '50586e')

 // North Bank & South Bank Cobblestone Ground Platforms separated by wide River Thames
 const northG = new T.Mesh(new T.BoxGeometry(740, 3.6, 372), cobbleMat); northG.position.set(0, -1.8, -164); root.add(northG)
 const southG = new T.Mesh(new T.BoxGeometry(740, 3.6, 256), cobbleMat); southG.position.set(0, -1.8, 224); root.add(southG)

 for (const [ez, pz] of [[22, 17], [96, 101]]) {
  k.box(root, 0, -0.4, ez, 740, 4.2, 4.2, stoneM, 0.025)
  const prom = new T.Mesh(new T.BoxGeometry(740, 0.45, 9.2), walkMat); prom.position.set(0, 0.25, pz); root.add(prom)
  k.box(root, 0, 1.38, ez + (ez < 50 ? 1.4 : -1.4), 740, 0.22, 0.28, ironM, 0.008)
 }

 // Flowing River Thames 760u wide!
 const thames = createSplineRiver(T, {
  points: [[-380, 59], [-160, 58], [60, 60], [220, 58], [380, 59]],
  widthFn: () => 78, y: -1.6, segsL: 160, segsW: 20,
  worldUniforms, shallowHex: '529ab2', deepHex: '2e6282',
 })
 root.add(thames.mesh)

 // 3 Thames Bridges aligned cleanly with the 18u North-South London avenues!
 for (const [brX, railCol] of [[14, '447864'], [198, 'c6beb4'], [-174, '5c6c82']]) {
  const brRoad = new T.Mesh(new T.BoxGeometry(19.5, 0.9, 82), cobbleMat); brRoad.position.set(brX, 0.25, 59); root.add(brRoad)
  for (const sx of [-8.4, 8.4]) {
   const bw = new T.Mesh(new T.BoxGeometry(2.6, 0.55, 82), walkMat); bw.position.set(brX + sx, 0.65, 59); root.add(bw)
   k.box(root, brX + sx + (sx > 0 ? 1.1 : -1.1), 1.55, 59, 0.42, 1.45, 82, k.toon(railCol, '283c34', '88b8a4'), 0.014)
  }
  for (const pz of [34, 59, 84]) k.roundBox(root, brX, -1.4, pz, 21.5, 4.4, 4.8, 0.5, stoneM, 0.024)
 }

 // ---------- REAL-GEOMETRY LONDON ARCHITECTURE + TIGHT COZY 18u LONDON STREETS! ----------
 const archMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0, nightWindows: true })
 const streetMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })
 const treeMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.16, windFreq: 1.4, windHeight: 8.5 })
 const grassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.14, windFreq: 2.3, windHeight: 0.72, doubleSide: true })

 const tRedBrick = buildLondonTerraceGeo(T, { width: 15.5, depth: 14.5, floors: 4, wall: 'c46c58', shop: '2a5644' })
 const tSandstone = buildLondonTerraceGeo(T, { width: 15.5, depth: 14.5, floors: 5, wall: 'dcc29a', shop: '5c343e' })
 const tBrownBrick = buildLondonTerraceGeo(T, { width: 15.5, depth: 14.5, floors: 4, wall: 'a85a4a', shop: '284464' })
 const tStucco = buildLondonStuccoGeo(T, { width: 15.5, depth: 14.5, floors: 5, wall: 'f2ebe0', shop: 'd8d0c4' })
 const tCityGlass = buildGlassSkyscraperGeo(T, { width: 22, depth: 22, floors: 18, glass: '609ec4', frame: 'd4dce6' })

 const lists = [[], [], [], [], []]
 const sidewalks = [], lampItems = [], treeItems = [], grateItems = []
 const ukStreetProps = [], ukBusStops = [], ukCafes = [], manholes = []
 const whtMarks = [], yelCurbs = [], busLanes = [], refugeIslands = []
 const blackCabs = [], carsBlue = [], carsRed = []

 // Tight realistic London street network (ALL roads exactly 18u wide — ZERO wide empty asphalt gaps!):
 // Horizontal streets at: Z = +4 (Embankment Rd), -58 (Whitehall Cross), -148 (Strand/Piccadilly), -238 (Oxford St), +186 (South Bank Rd)
 // Vertical streets at: X = -174, -80, +14 (Whitehall / Westminster Bridge Rd), +106, +198, +290
 const hStreets = [4, -58, -148, -238, 186]
 const vStreets = [-174, -80, 14, 106, 198, 290]

 // Rich UK Road Markings along EVERY horizontal & vertical street!
 for (const hz of hStreets) {
  for (let x = -336; x <= 336; x += 12) {
   whtMarks.push({ x, y: 0.04, z: hz, sx: 5.2, sy: 0.04, sz: 0.24 })
   // Authentic British Double-Yellow "No Parking" lines hugging BOTH curbs!
   yelCurbs.push({ x, y: 0.04, z: hz + 7.8, sx: 11.8, sy: 0.03, sz: 0.22 })
   yelCurbs.push({ x, y: 0.04, z: hz - 7.8, sx: 11.8, sy: 0.03, sz: 0.22 })
   if (hz === 4 || hz === -148) busLanes.push({ x, y: 0.03, z: hz - 4.0, sx: 11.8, sy: 0.03, sz: 3.4 })
   if ((x + 336) % 36 === 0) manholes.push({ x, y: 0.03, z: hz + 3.2 })
  }
  // Pedestrian refuge islands with glowing amber Belisha beacons along busy roads!
  for (const ix of [-128, -32, 60, 152, 244]) {
   refugeIslands.push({ x: ix, y: 0.16, z: hz })
   for (let s = -3; s <= 3; s++) whtMarks.push({ x: ix, y: 0.04, z: hz + s * 2.0, sx: 3.8, sy: 0.04, sz: 0.85 })
  }
 }
 for (const vx of vStreets) {
  for (let z = -324; z <= 324; z += 12) {
   if (z > 14 && z < 104) continue // over River Thames (handled by bridges)
   if (vx === -80 && z > -140 && z < -62) continue // inside St. James's Park
   whtMarks.push({ x: vx, y: 0.04, z, sx: 0.24, sy: 0.04, sz: 5.2 })
   yelCurbs.push({ x: vx + 7.8, y: 0.04, z, sx: 0.22, sy: 0.03, sz: 11.8 })
   yelCurbs.push({ x: vx - 7.8, y: 0.04, z, sx: 0.22, sy: 0.03, sz: 11.8 })
   if ((z + 324) % 48 === 0) manholes.push({ x: vx + 2.8, y: 0.03, z })
  }
  // Zebra crossing bars right where Whitehall meets Big Ben & Westminster Bridge!
  if (vx === 14 || vx === 106) {
   for (let s = -3; s <= 3; s++) whtMarks.push({ x: vx + s * 2.0, y: 0.04, z: -7.5, sx: 0.85, sy: 0.04, sz: 3.8 })
   for (let s = -3; s <= 3; s++) whtMarks.push({ x: vx + s * 2.0, y: 0.04, z: -46.5, sx: 0.85, sy: 0.04, sz: 3.8 })
  }
 }

 // Tightly packed London City Blocks hugging EVERY 18u street with ZERO empty voids!
 // Columns centered at: -221 (w=74), -127 (w=74), -33 (w=74), +60 (w=74), +152 (w=74), +244 (w=74), +330 (w=62)
 const northBlocks = [
  // Row -286 (h=76)
  [-221, -286, 74, 76], [-127, -286, 74, 76], [-33, -286, 74, 76], [60, -286, 74, 76], [152, -286, 74, 76], [244, -286, 74, 76],
  // Row -193 (h=72)
  [-221, -193, 74, 72], [-127, -193, 74, 72], [-33, -193, 74, 72], [60, -193, 74, 72], [152, -193, 74, 72], [244, -193, 74, 72],
  // Row -103 (h=72) — leave [-164..-40] for Royal St. James's Park, fill Whitehall & East tightly right next to Big Ben!
  [-221, -103, 74, 72], [60, -103, 74, 72], [152, -103, 74, 72], [244, -103, 74, 72],
  // Row -27 (h=44) — Right beside Big Ben & Parliament (x=+60 hugs X=14 street directly!)
  [-221, -27, 74, 44], [60, -27, 74, 44], [152, -27, 74, 44], [244, -27, 74, 44],
 ]
 const southBlocks = [
  // Row +142 (h=70) — London Eye at (56, 134), The Shard at (244, 146)
  [-221, 142, 74, 70], [-127, 142, 74, 70], [-33, 142, 74, 70], [152, 142, 74, 70],
  // Row +234 (h=76)
  [-221, 234, 74, 76], [-127, 234, 74, 76], [-33, 234, 74, 76], [60, 234, 74, 76], [152, 234, 74, 76], [244, 234, 74, 76],
 ]

 for (const [bx, bz, bw, bd] of [...northBlocks, ...southBlocks]) {
  sidewalks.push({ x: bx, y: 0.22, z: bz, sx: bw, sy: 0.44, sz: bd })
  // Ornate 3-globe Westminster lamps along all 4 sides of every block!
  for (const dx of [-bw * 0.36, 0, bw * 0.36]) {
   lampItems.push({ x: bx + dx, y: 0.44, z: bz + bd / 2 - 1.1, ry: 0 })
   lampItems.push({ x: bx + dx, y: 0.44, z: bz - bd / 2 + 1.1, ry: Math.PI })
  }
  for (const dz of [-bd * 0.25, bd * 0.25]) {
   lampItems.push({ x: bx - bw / 2 + 1.1, y: 0.44, z: bz + dz, ry: Math.PI / 2 })
   lampItems.push({ x: bx + bw / 2 - 1.1, y: 0.44, z: bz + dz, ry: -Math.PI / 2 })
  }
  // Red K6 Phone Box + Royal Mail Pillar Box + Bollards + Red London Bus Stops + Sidewalk Pub Cafes on EVERY block!
  ukStreetProps.push({ x: bx - bw * 0.36, y: 0.44, z: bz + bd / 2 - 1.6, ry: 0 })
  ukStreetProps.push({ x: bx + bw * 0.34, y: 0.44, z: bz - bd / 2 + 1.6, ry: Math.PI })
  ukBusStops.push({ x: bx + bw * 0.12, y: 0.44, z: bz + bd / 2 - 2.0, ry: 0 })
  if (rand() < 0.78) ukCafes.push({ x: bx - bw * 0.12, y: 0.44, z: bz + bd / 2 - 3.4, ry: 0 })
  if (rand() < 0.72) ukCafes.push({ x: bx - bw / 2 + 3.4, y: 0.44, z: bz, ry: -Math.PI / 2 })

  // Curb-parked Black Cabs & British Cars lining both horizontal & vertical curbs!
  for (const dx of [-24, -8, 10, 24]) {
   if (rand() < 0.65) blackCabs.push({ x: bx + dx, y: 0.04, z: bz + bd / 2 + 2.3, ry: 0 })
   if (rand() < 0.55) (rand() < 0.5 ? carsBlue : carsRed).push({ x: bx + dx, y: 0.04, z: bz - bd / 2 - 2.3, ry: Math.PI })
  }
  for (const dz of [-16, 12]) {
   if (rand() < 0.55) blackCabs.push({ x: bx - bw / 2 - 2.3, y: 0.04, z: bz + dz, ry: Math.PI / 2 })
   if (rand() < 0.50) (rand() < 0.5 ? carsBlue : carsRed).push({ x: bx + bw / 2 + 2.3, y: 0.04, z: bz + dz, ry: -Math.PI / 2 })
  }

  const isFinancialDistrict = bx >= 150 && bz <= -150
  const nx = Math.max(2, Math.floor((bw - 6) / 15.8))
  const nz = Math.max(2, Math.floor((bd - 6) / 15.8))
  for (let ix = 0; ix < nx; ix++) {
   for (let iz = 0; iz < nz; iz++) {
    const px = bx - (bw - 17) / 2 + (nx > 1 ? (ix / (nx - 1)) * (bw - 17) : 0)
    const pz = bz - (bd - 17) / 2 + (nz > 1 ? (iz / (nz - 1)) * (bd - 17) : 0)
    let ry = 0
    if (iz === 0 && iz < nz - 1) ry = Math.PI
    else if (ix === 0 && iz > 0 && iz < nz - 1) ry = -Math.PI / 2
    else if (ix === nx - 1 && iz > 0 && iz < nz - 1) ry = Math.PI / 2

    const idx = isFinancialDistrict && rand() < 0.65 ? 4 : Math.floor(rand() * 4)
    const scY = idx === 4 ? (0.85 + rand() * 0.65) : (0.88 + rand() * 0.34)
    const scW = idx === 4 ? (0.82 + rand() * 0.16) : (1.02 + rand() * 0.08)
    lists[idx].push({ x: px, y: 0.44, z: pz, ry, sx: scW, sy: scY, sz: scW, tint: [0.92 + rand() * 0.14, 0.92 + rand() * 0.14, 0.92 + rand() * 0.14] })
   }
  }
 }

 const geos = [tRedBrick, tSandstone, tBrownBrick, tStucco, tCityGlass]
 geos.forEach((g, i) => { const m = buildInstancedLayer(T, g, archMat, lists[i], 'LondonArch_' + i); if (m) root.add(m) })
 root.add(buildInstancedLayer(T, new T.BoxGeometry(1, 1, 1), walkMat, sidewalks, 'LondonSidewalks'))
 root.add(buildInstancedLayer(T, buildLondonLampGeo(T), streetMat, lampItems, 'WestminsterLamps'))
 root.add(buildInstancedLayer(T, buildLondonStreetPropsGeo(T), streetMat, ukStreetProps, 'UKPhoneAndPostboxes'))
 root.add(buildInstancedLayer(T, buildBusShelterGeo(T, { frame: 'c83430', roof: 'a82624', ad: 'f4d272' }), streetMat, ukBusStops, 'LondonBusShelters'))
 root.add(buildInstancedLayer(T, buildSidewalkCafeGeo(T, { umbrella: '2e624e' }), streetMat, ukCafes, 'LondonPubCafes'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'fffbf2'), streetMat, whtMarks, 'UKRoadMarkings'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'f2c844'), streetMat, yelCurbs, 'UKDoubleYellowCurbs'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'b84844'), streetMat, busLanes, 'UKBusLanes'))
 root.add(buildInstancedLayer(T, buildManholeGeo(T), streetMat, manholes, 'LondonManholes'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: '242834' }), streetMat, blackCabs, 'ParkedBlackCabs'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: '4a78a8' }), streetMat, carsBlue, 'ParkedCarsBlue'))
 root.add(buildInstancedLayer(T, buildParkedCarGeo(T, { color: 'c84c44' }), streetMat, carsRed, 'ParkedCarsRed'))

 // Build Pedestrian Refuge Islands with Belisha Orange Globes right down the middle of London streets!
 for (const isl of refugeIslands) {
  k.roundBox(root, isl.x, 0.18, isl.z, 4.2, 0.36, 1.8, 0.15, stoneM, 0.010)
  k.cyl(root, isl.x, 1.55, isl.z, 0.11, 0.12, 2.5, k.toon('f4f4f8', 'c2c4ce', 'ffffff'), 0.006, 8)
  k.ball(root, isl.x, 2.95, isl.z, 0.32, 0.32, 0.32, k.toon('ff9a34', 'c46414', 'ffd27c'), 0.008, 10)
 }

 // ---------- MONUMENTAL 113u BIG BEN + FULL PALACE OF WESTMINSTER + LONDON EYE + THE SHARD ----------
 const parSlab = new T.Mesh(new T.BoxGeometry(144, 0.44, 44), walkMat); parSlab.position.set(-67, 0.22, -27); root.add(parSlab)
 const bigBen = createLondonClockTower(T, { position: [-6, 0.44, -22] })
 root.add(bigBen.root); updaters.push(bigBen.update)

 const eyeSlab = new T.Mesh(new T.BoxGeometry(82, 0.44, 68), walkMat); eyeSlab.position.set(58, 0.22, 140); root.add(eyeSlab)
 const londonEye = createLondonEye(T, { radius: 34, position: [58, 0.44, 126], rotationY: 0.12 })
 root.add(londonEye.root); updaters.push(londonEye.update)

 const shSlab = new T.Mesh(new T.BoxGeometry(74, 0.44, 70), walkMat); shSlab.position.set(244, 0.22, 142); root.add(shSlab)
 root.add(createTheShard(T, { height: 132, radius: 19, position: [244, 0.44, 142] }).root)

 // ---------- ROYAL ST. JAMES'S PARK & PARLIAMENT SQUARE GARDEN ----------
 const rkSlab = new T.Mesh(new T.BoxGeometry(168, 0.44, 72), walkMat); rkSlab.position.set(-80, 0.22, -103); root.add(rkSlab)
 k.box(root, -80, 0.46, -103, 158, 0.12, 62, grassM, 0)
 const pond = new T.Mesh(new T.CircleGeometry(19, 32), new T.MeshBasicMaterial({ color: 0x56b8d4 }))
 pond.rotation.x = -Math.PI / 2; pond.scale.set(1.6, 0.72, 1); pond.position.set(-108, 0.56, -103); root.add(pond)
 k.cyl(root, -34, 0.85, -103, 4.6, 5.0, 0.78, stoneM, 0.018, 20)
 k.cyl(root, -34, 1.22, -103, 4.0, 4.0, 0.16, k.toon('76d6ec', '4298b8', 'c2f6ff'), 0, 20)
 k.cyl(root, -34, 2.45, -103, 0.62, 0.92, 2.5, stoneM, 0.014, 12)

 const oakGeo = buildDenseBroadleafGeo(T, { height: 8.6, seed: 12, leafDark: '367a44', leafLight: '84d072' })
 const grassGeo = buildGrassTuftGeo(T, { blades: 9, height: 0.62, baseHex: '387c42', tipHex: '9ce076' })
 const flGeo = buildWildflowerGeo(T, { petalHex: 'ff96b4', centerHex: 'ffe268', seed: 9 })

 for (let x = -340; x <= 340; x += 16) {
  if (Math.abs(x - 14) < 16 || Math.abs(x - 198) < 16 || Math.abs(x + 174) < 16) continue
  treeItems.push({ x, y: 0.46, z: 18.2, ry: x * 0.7, s: 0.85 + (Math.abs(x) % 3) * 0.12 })
  grateItems.push({ x, y: 0.48, z: 18.2 })
  treeItems.push({ x, y: 0.46, z: 100.2, ry: x * 0.9, s: 0.85 + (Math.abs(x) % 4) * 0.10 })
  grateItems.push({ x, y: 0.48, z: 100.2 })
 }
 root.add(buildInstancedLayer(T, buildTreeGrateGeo(T), streetMat, grateItems, 'EmbankmentTreeGrates'))

 const parkPts = scatterPoints({
  minX: -156, maxX: -6, minZ: -132, maxZ: -74, step: 7.4, jitter: 0.9, seed: 2201,
  filter(x, z) { return Math.hypot((x + 108) / 1.6, (z + 103) / 0.72) > 22 && Math.hypot(x + 34, z + 103) > 10 },
 })
 for (const pt of parkPts) treeItems.push({ x: pt.x, y: 0.48, z: pt.z, ry: pt.r1 * 6.28, s: 0.82 + pt.r2 * 0.52 })
 root.add(buildInstancedLayer(T, oakGeo, treeMat, treeItems, 'LondonAllTrees'))

 const gPts = scatterPoints({
  minX: -156, maxX: -4, minZ: -132, maxZ: -74, step: 2.3, jitter: 0.92, seed: 2202, maxCount: 2400,
  filter(x, z) { return Math.hypot((x + 108) / 1.6, (z + 103) / 0.72) > 20 && Math.hypot(x + 34, z + 103) > 7 },
 })
 root.add(buildInstancedLayer(T, grassGeo, grassMat, gPts.map(pt => ({ x: pt.x, y: 0.50, z: pt.z, ry: pt.r1 * 6.28, s: 0.65 + pt.r2 * 0.55 })), 'RoyalParkGrass'))
 const fPts = scatterPoints({ minX: -150, maxX: -10, minZ: -128, maxZ: -78, step: 7.5, jitter: 0.9, seed: 2203, filter(x, z, r) { return Math.hypot(x + 108, z + 103) > 24 && r() < 0.5 } })
 root.add(buildInstancedLayer(T, flGeo, grassMat, fPts.map(pt => ({ x: pt.x, y: 0.50, z: pt.z, ry: pt.r1 * 6.28, s: 0.9 + pt.r2 * 0.5 })), 'RoyalParkFlowers'))

 for (const h of [
  createOakTree(T, { seed: 6, position: [-20, 0.48, -84] }),
  createBush(T, { position: [-26, 0.48, -94], flowerColor: 'ff96b4' }),
  createFlowerBed(T, { position: [-34, 0.48, -94], scale: 1.3 }),
 ]) { root.add(h.root); if (h.update) updaters.push(h.update) }
 root.add(createParkBench(T, { position: [38, 0.48, 16.5], rotationY: Math.PI }).root)
 const tl = createTrafficLight(T, { position: [24, 0.44, -6], rotationY: -Math.PI / 2 })
 root.add(tl.root); if (tl.update) updaters.push(tl.update)

 // 18 Bustling Red Double-Decker Buses & Black Cabs filling EVERY avenue & crossing Westminster Bridge!
 const ukTraffic = [
  { fn: createLondonDoubleDecker, axis: 'x', road: 4, lane: -3.4, dir: 1, p0: -250, spd: 8.2, opts: {} },
  { fn: createLondonDoubleDecker, axis: 'x', road: 4, lane: -3.4, dir: 1, p0: -40, spd: 8.2, opts: {} },
  { fn: createLondonDoubleDecker, axis: 'x', road: 4, lane: -3.4, dir: 1, p0: 150, spd: 8.2, opts: {} },
  { fn: createLondonDoubleDecker, axis: 'x', road: 4, lane: 3.4, dir: -1, p0: 210, spd: 7.8, opts: {} },
  { fn: createLondonDoubleDecker, axis: 'x', road: 4, lane: 3.4, dir: -1, p0: 15, spd: 7.8, opts: {} },
  { fn: createSedanCar, axis: 'x', road: 4, lane: -3.4, dir: 1, p0: 45, spd: 9.8, opts: { color: '242834' } },
  { fn: createSedanCar, axis: 'x', road: 4, lane: 3.4, dir: -1, p0: -85, spd: 9.5, opts: { color: '242834' } },
  { fn: createLondonDoubleDecker, axis: 'x', road: -58, lane: -3.4, dir: 1, p0: -110, spd: 7.6, opts: {} },
  { fn: createSedanCar, axis: 'x', road: -58, lane: 3.4, dir: -1, p0: 75, spd: 9.2, opts: { color: '242834' } },
  { fn: createLondonDoubleDecker, axis: 'x', road: -148, lane: -3.4, dir: 1, p0: -140, spd: 7.6, opts: {} },
  { fn: createSedanCar, axis: 'x', road: -148, lane: 3.4, dir: -1, p0: 120, spd: 9.2, opts: { color: '242834' } },
  { fn: createLondonDoubleDecker, axis: 'z', road: 14, lane: -3.4, dir: -1, p0: 120, spd: 7.4, opts: {} },
  { fn: createLondonDoubleDecker, axis: 'z', road: 14, lane: -3.4, dir: -1, p0: -60, spd: 7.4, opts: {} },
  { fn: createSedanCar, axis: 'z', road: 14, lane: 3.4, dir: 1, p0: -140, spd: 9.2, opts: { color: '242834' } },
  { fn: createSedanCar, axis: 'z', road: 14, lane: 3.4, dir: 1, p0: 20, spd: 9.2, opts: { color: '4e7eb2' } },
  { fn: createLondonDoubleDecker, axis: 'z', road: 106, lane: -3.4, dir: -1, p0: -180, spd: 7.6, opts: {} },
  { fn: createSedanCar, axis: 'z', road: 106, lane: 3.4, dir: 1, p0: -40, spd: 9.0, opts: { color: '242834' } },
  { fn: createLondonDoubleDecker, axis: 'z', road: 198, lane: 3.4, dir: 1, p0: 55, spd: 7.4, opts: {} },
 ]
 for (const v of ukTraffic) {
  const c = v.fn(T, { ...v.opts, speed: v.spd })
  c.root.rotation.y = v.axis === 'x' ? (v.dir > 0 ? 0 : Math.PI) : (v.dir > 0 ? -Math.PI / 2 : Math.PI / 2)
  root.add(c.root)
  updaters.push(t => {
   const span = 620
   const raw = ((v.p0 + span / 2) + v.dir * v.spd * t) % span
   const p = (raw < 0 ? raw + span : raw) - span / 2
   if (v.axis === 'x') c.root.position.set(p, 0.04, v.road + v.lane)
   else c.root.position.set(v.road + v.lane, 0.04, p)
   if (c.update) c.update(t)
  })
 }

 for (let i = 0; i < 4; i++) {
  const b = createSailboat(T, { color: 'faf6f0', accent: i % 2 ? 'c8463e' : '32689c', scale: 1.25 + (i % 2) * 0.25, seed: i + 1 })
  b.root.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2
  root.add(b.root)
  const dir = i % 2 ? 1 : -1, zOff = i % 2 ? 48 : 70, spd = 5.5 + i * 0.7
  updaters.push(t => {
   const span = 680
   const raw = ((i * 170) + dir * t * spd) % span
   b.root.position.set((raw < 0 ? raw + span : raw) - span / 2, -1.45 + Math.sin(t * 1.8 + i) * 0.14, zOff)
  })
 }

 for (const [cx, cy, cz, sc] of [[-210, 165, -180, 9.5], [220, 175, 140, 11], [0, 185, -240, 10]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters,
  customFog: { day: 'd4e0ea', sunset: 'eeb696', night: '162038' },
  meta: {
   id: 'map-london',
   name: 'Thành Phố London (Big Ben 113u, Parliament & Phố Đá Cuội)',
   category: 'urban',
   size: '720×660u · Big Ben 113u + 3 tháp Parliament, đường 18u sầm uất, London Eye & The Shard',
   cameras: [
    { name: 'Bưu thiếp London: Big Ben, 3 tháp Parliament & London Eye', az: -0.52, el: 0.22, dist: 235, target: [-4, 34, 24] },
    { name: 'Phố Whitehall & High Street sầm uất — Xe buýt 2 tầng & Đá cuội', az: 0.45, el: 0.15, dist: 52, target: [22, 6, -12] },
    { name: 'Cận cảnh Tháp Đồng Hồ Big Ben & Cung điện Westminster', az: 0.28, el: 0.18, dist: 158, target: [-30, 52, -18] },
    { name: 'Soi rìa xa khu Tài chính & The Shard', az: 0.42, el: 0.24, dist: 165, target: [200, 34, 25] },
   ],
   anchors: [
    { name: 'Bo bên bốt điện thoại đỏ trước Big Ben', pos: [4.2, 0.44, -8.5], rotY: 0.3 },
    { name: 'Cleo trên bờ kè sông Thames', pos: [34, 0.48, 16.5], rotY: Math.PI },
   ],
  },
 })
}
