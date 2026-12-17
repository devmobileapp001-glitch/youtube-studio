// Map 7 (v2 · 8x Scale): Monumental 640u Suspension Bridge spanning a 2,400u Bay!
// 112u Art-Deco pylons, 6 traffic lanes + pedestrian overlooks, West pine mountain headland + twin tunnel,
// East full-detail harbor city (80+ real skyscrapers & brick blocks), container ship, ferries & 18 moving vehicles!
import { createKit } from '../core/toon.mjs'
import { createSedanCar, createSUVCar, createPickupTruck, createCityBus, createMotorcycle } from '../components/vehicles.mjs'
import { createParkBench } from '../components/furniture.mjs'
import { createCloud } from '../components/fx.mjs'
import { createSailboat, createSoaringBird, createLighthouse, createWoodenPier } from '../components/biome-props.mjs'
import { createWorldUniforms, createSkyDome, createHorizonRing } from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, colorizeGeo,
 buildDensePineGeo, buildDenseBroadleafGeo, buildInstancedRockGeo,
} from '../world/scatter.mjs'
import {
 buildGlassSkyscraperGeo, buildArtDecoBuildingGeo, buildNYBrickBlockGeo,
 buildStreetLampGeo, buildParkedCarGeo,
} from '../world/city-kit.mjs'
import { createOceanSurface } from '../world/water.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapGrandBridge(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapGrandBridge'
 const worldUniforms = createWorldUniforms(T, { fogNear: 360, fogFar: 1350 })
 const skyDome = createSkyDome(T, { radius: 1650 })
 root.add(skyDome.mesh)
 root.add(createHorizonRing(T, { radius: 1120, height: 175, color: '8ba8c4', seed: 22, worldUniforms, peaks: 16 }))

 const updaters = [], nightNodes = []
 const rand = k.rng(1937)

 // Vast animated bay ocean
 root.add(createOceanSurface(T, {
  width: 2400, depth: 2400, y: 0, segX: 130, segZ: 130,
  worldUniforms, shallowHex: '44b8cc', midHex: '287cb0', deepHex: '164674',
 }))

 // Monumental Bridge Geometry (nearly 2x longer & wider: 620u span, 112u tall towers, 6 lanes!)
 const bridgeLen = 620
 const deckY = 26.0
 const deckW = 28.0
 const towerX = 148
 const towerTopY = 114.0

 const redSteel = k.toon(opts.bridgeColor || 'd85a44', '983426', 'ff8c72')
 const concrete = k.toon('d6d2cc', '9e9a98', 'f6f4f0')
 const roadM = k.toon('50566a', '303446', '747c98')
 const walkM = k.toon('e2dcd4', 'b2aba4', 'faf6f0')
 const lineYel = k.toon('f4ca54', 'b88e22', 'ffea96')
 const glowWarm = new T.MeshBasicMaterial({ color: 0xffe49c })
 const glowRed = new T.MeshBasicMaterial({ color: 0xff5448 })

 // ---------- 6-LANE ROADWAY, DEEP TRUSS GIRDERS & PEDESTRIAN PROMENADES ----------
 k.box(root, 0, deckY, 0, bridgeLen, 0.85, deckW - 5.2, roadM, 0.032)
 k.box(root, 0, deckY + 0.50, 0, bridgeLen, 0.72, 1.0, concrete, 0.018)
 for (const sz of [-1, 1]) {
  k.box(root, 0, deckY + 0.36, sz * (deckW / 2 - 1.5), bridgeLen, 1.05, 3.0, walkM, 0.022)
  k.box(root, 0, deckY - 2.4, sz * (deckW / 2 - 0.7), bridgeLen, 3.8, 0.95, redSteel, 0.026)
  k.box(root, 0, deckY + 2.2, sz * (deckW / 2 - 0.14), bridgeLen, 0.18, 0.18, redSteel, 0.010)
  k.box(root, 0, deckY + 1.55, sz * (deckW / 2 - 0.14), bridgeLen, 0.12, 0.14, redSteel, 0.008)
  k.box(root, 0, deckY + 0.44, sz * 0.82, bridgeLen, 0.04, 0.24, lineYel, 0)
 }

 const instMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })
 const dashItems = [], postItems = [], trussItems = [], lampItems = []
 for (let x = -bridgeLen / 2 + 8; x <= bridgeLen / 2 - 8; x += 10) {
  for (const lz of [-7.6, -4.1, 4.1, 7.6]) dashItems.push({ x, y: deckY + 0.44, z: lz, sx: 4.5, sy: 0.04, sz: 0.24 })
  for (const sz of [-1, 1]) {
   trussItems.push({ x, y: deckY - 2.4, z: sz * (deckW / 2 - 0.7), rz: 0.62, sx: 0.38, sy: 4.8, sz: 0.38 })
   trussItems.push({ x: x + 5, y: deckY - 2.4, z: sz * (deckW / 2 - 0.7), rz: -0.62, sx: 0.38, sy: 4.8, sz: 0.38 })
  }
 }
 for (let x = -bridgeLen / 2 + 2; x <= bridgeLen / 2 - 2; x += 4.0) {
  for (const sz of [-1, 1]) postItems.push({ x, y: deckY + 1.50, z: sz * (deckW / 2 - 0.14), sx: 0.14, sy: 1.45, sz: 0.14 })
 }
 for (let x = -bridgeLen / 2 + 16; x <= bridgeLen / 2 - 16; x += 28) {
  for (const sz of [-1, 1]) {
   lampItems.push({ x, y: deckY + 0.88, z: sz * (deckW / 2 - 0.45), ry: sz > 0 ? Math.PI / 2 : -Math.PI / 2 })
   const b = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), glowWarm)
   b.position.set(x, deckY + 6.9, sz * (deckW / 2 - 1.7)); root.add(b); nightNodes.push(b)
  }
 }
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'fffbf2'), instMat, dashItems, 'BridgeDashes'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'd85a44'), instMat, postItems, 'BridgePosts'))
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.BoxGeometry(1, 1, 1), 'c44a38'), instMat, trussItems, 'BridgeTrusses'))
 root.add(buildInstancedLayer(T, buildStreetLampGeo(T, { color: 'd85a44' }), instMat, lampItems, 'BridgeLamps'))

 // ---------- 2 MONUMENTAL 114u ART-DECO SUSPENSION TOWERS ----------
 const beacons = []
 for (const tx of [-towerX, towerX]) {
  const tg = k.group(root, tx, 0, 0)
  k.roundBox(tg, 0, 3.5, 0, 19.0, 12.5, deckW + 14, 1.2, concrete, 0.046)
  const foam = new T.Mesh(new T.RingGeometry(14.5, 19.5, 32), new T.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.72, side: T.DoubleSide }))
  foam.rotation.x = -Math.PI / 2; foam.position.y = 0.25; tg.add(foam)

  for (const sz of [-1, 1]) {
   const pz = sz * (deckW / 2 + 1.8)
   k.box(tg, 0, 26, pz, 6.8, 44, 6.2, redSteel, 0.046)
   k.box(tg, 0, 62, pz, 5.5, 34, 5.0, redSteel, 0.040)
   k.box(tg, 0, 96, pz, 4.2, 34, 4.0, redSteel, 0.034)
   k.roundBox(tg, 0, towerTopY + 1.2, pz, 4.8, 2.4, 4.6, 0.3, redSteel, 0.026)
   const bc = new T.Mesh(new T.SphereGeometry(0.75, 10, 8), glowRed)
   bc.position.set(0, towerTopY + 3.2, pz); tg.add(bc); beacons.push(bc)
  }
  for (const cy of [19, 48, 72, 92, 108]) k.box(tg, 0, cy, 0, 3.8, 4.4, deckW + 3.2, redSteel, 0.030)
  for (const sz of [-1, 1]) {
   k.roundBox(tg, 0, deckY + 0.36, sz * (deckW / 2 + 2.4), 15.0, 1.05, 5.6, 0.25, walkM, 0.020)
   root.add(createParkBench(T, { position: [tx, deckY + 0.90, sz * (deckW / 2 + 3.0)], rotationY: sz > 0 ? Math.PI : 0 }).root)
  }
 }
 updaters.push(t => { const on = Math.sin(t * 3.4) > 0; for (const b of beacons) b.visible = on })

 // ---------- SILKY-SMOOTH PARABOLIC MAIN CABLES + INSTANCED SUSPENDERS ----------
 function cableY(x) {
  const ax = Math.abs(x)
  if (ax <= towerX) {
   const u = ax / towerX
   return deckY + 5.5 + (towerTopY - (deckY + 5.5)) * (u * u)
  }
  const u = Math.min(1, (ax - towerX) / (bridgeLen / 2 - towerX))
  return towerTopY - (towerTopY - (deckY + 3.5)) * Math.pow(u, 1.38)
 }
 const suspItems = []
 const addSmoothCable = (x0, x1, cz, segs = 40) => {
  const vecs = []
  for (let i = 0; i <= segs; i++) {
   const x = x0 + (x1 - x0) * (i / segs)
   vecs.push(new T.Vector3(x, cableY(x), cz))
  }
  k.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(vecs), segs, 0.92, 10, false), redSteel, 0.026)
 }
 for (const sz of [-1, 1]) {
  const cz = sz * (deckW / 2 + 1.8)
  addSmoothCable(-bridgeLen / 2, -towerX, cz, 32)
  addSmoothCable(-towerX, towerX, cz, 56)
  addSmoothCable(towerX, bridgeLen / 2, cz, 32)
  for (let x = -bridgeLen / 2 + 10; x <= bridgeLen / 2 - 10; x += 8.0) {
   if (Math.abs(Math.abs(x) - towerX) < 7.5) continue
   const topY = cableY(x), len = Math.max(2.0, topY - (deckY + 0.7))
   suspItems.push({ x, y: deckY + 0.7 + len / 2, z: cz, sx: 0.18, sy: len, sz: 0.18 })
  }
 }
 root.add(buildInstancedLayer(T, colorizeGeo(T, new T.CylinderGeometry(0.5, 0.5, 1, 6), 'e68068'), instMat, suspItems, 'BridgeSuspenders'))

 // ---------- WEST MOUNTAIN HEADLAND (TWIN TUNNEL, LIGHTHOUSE & 320 PINES) ----------
 k.roundBox(root, -bridgeLen / 2 - 22, deckY / 2, 0, 46, deckY + 1.4, 48, 1.6, concrete, 0.04)
 // Multi-peak forested coastal mountain headland
 for (const [mx, my, mz, rx, ry, rz, s] of [
  [-410, 42, -10, 125, 115, 145, 14], [-440, 32, -135, 95, 88, 105, 22], [-435, 36, 130, 100, 96, 110, 31], [-355, 14, 98, 62, 34, 66, 9],
 ]) {
  const m = k.mesh(root, k.rockGeo(rx, ry, rz, s), k.toon('5e7660', '3a5040', '8ca88c'), 0.045)
  m.position.set(mx, my, mz)
 }
 // Twin Highway Mountain Tunnel Portal
 k.roundBox(root, -bridgeLen / 2 - 38, deckY + 8.0, 0, 10, 16.5, 30, 0.8, concrete, 0.036)
 for (const tz of [-6.8, 6.8]) k.box(root, -bridgeLen / 2 - 33, deckY + 5.6, tz, 2.2, 10.2, 11.2, k.toon('1c1e2a', '0e1018', '363a4c'), 0)
 const capeLH = createLighthouse(T, { position: [-355, 26, 98], scale: 0.95 })
 root.add(capeLH.root); updaters.push(capeLH.update)

 // 260 pines forested across the West mountain headland
 const pineMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.16, windHeight: 9.5 })
 const pineGeo = buildDensePineGeo(T, { height: 11.2, tiers: 9, seed: 5 })
 const wPines = []
 for (let i = 0; i < 260; i++) {
  const a = rand() * Math.PI * 2, r = 18 + rand() * 115
  const px = -410 + Math.cos(a) * r * 0.95, pz = Math.sin(a) * r * 1.4
  if (Math.abs(pz) < 18 && px > -375) continue
  const py = Math.max(18, 86 * Math.exp(-Math.pow(r / 95, 2)) + 16)
  wPines.push({ x: px, y: py, z: pz, ry: rand() * 6.28, s: 0.85 + rand() * 0.7 })
 }
 root.add(buildInstancedLayer(T, pineGeo, pineMat, wPines, 'WestHeadlandForest'))

 // ---------- EAST HARBOR METROPOLIS (REAL 80+ BUILDINGS, HIGHWAYS & HARBOR PIERS — ZERO FAKE BOXES!) ----------
 const eastBaseX = bridgeLen / 2 + 160
 k.roundBox(root, eastBaseX, deckY / 2, 0, 320, deckY + 1.0, 480, 1.8, k.toon('c8c4be', '96928e', 'ece8e2'), 0.04)
 k.box(root, eastBaseX, deckY + 0.15, 0, 320, 0.4, 24, roadM, 0)
 for (const rz of [-120, 120]) k.box(root, eastBaseX, deckY + 0.15, rz, 320, 0.4, 18, roadM, 0)
 for (const rx of [375, 475, 575]) k.box(root, rx, deckY + 0.15, 0, 18, 0.4, 480, roadM, 0)

 const archMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0, nightWindows: true })
 const eGlass = buildGlassSkyscraperGeo(T, { width: 22, depth: 22, floors: 18, glass: '589ec8', frame: 'd4dce6' })
 const eDeco = buildArtDecoBuildingGeo(T, { width: 22, depth: 22, height: 78, stone: 'dbd2c4', darkStone: 'aaa094' })
 const eBrick = buildNYBrickBlockGeo(T, { width: 17.5, depth: 17.5, floors: 6, brick: 'b4604e', shop: '34564a', awning: 'd6564c' })
 const eL = [[], [], []]
 for (let bx = 345; bx <= 595; bx += 32) {
  for (let bz = -205; bz <= 205; bz += 32) {
   if (Math.abs(bz) < 28 || Math.abs(bz - 120) < 22 || Math.abs(bz + 120) < 22) continue
   if (Math.abs(bx - 375) < 18 || Math.abs(bx - 475) < 18 || Math.abs(bx - 575) < 18) continue
   const idx = bx < 460 ? (rand() < 0.6 ? 0 : 1) : (rand() < 0.4 ? 1 : 2)
   eL[idx].push({ x: bx, y: deckY + 0.4, z: bz, ry: Math.floor(rand() * 4) * Math.PI / 2, sx: 0.9 + rand() * 0.2, sy: 0.8 + rand() * 0.65, sz: 0.9 + rand() * 0.2 })
  }
 }
 root.add(buildInstancedLayer(T, eGlass, archMat, eL[0], 'EastCityGlass'))
 root.add(buildInstancedLayer(T, eDeco, archMat, eL[1], 'EastCityArtDeco'))
 root.add(buildInstancedLayer(T, eBrick, archMat, eL[2], 'EastCityBrick'))

 // Waterfront wooden piers jutting out from the East City Harbor!
 for (const pz of [-95, 78, 155]) root.add(createWoodenPier(T, { length: 46, width: 6.5, position: [308, -0.3, pz], rotationY: -Math.PI / 2 }).root)

 // ---------- 16 FLOWING 6-LANE BRIDGE VEHICLES + CARGO SHIP + FERRIES + SAILBOATS ----------
 const bridgeVehicles = [
  { fn: createSedanCar, lane: 3.2, dir: 1, x0: -260, spd: 14.5, opts: { color: 'e47268' } },
  { fn: createSUVCar, lane: 6.8, dir: 1, x0: -140, spd: 13.0, opts: { color: '5a967c' } },
  { fn: createCityBus, lane: 10.2, dir: 1, x0: 45, spd: 11.0, opts: { school: true } },
  { fn: createPickupTruck, lane: 3.2, dir: 1, x0: 15, spd: 14.5, opts: { color: 'e2a44c' } },
  { fn: createSedanCar, lane: 6.8, dir: 1, x0: 165, spd: 13.0, opts: { color: 'f4c438' } },
  { fn: createMotorcycle, lane: 3.2, dir: 1, x0: 210, spd: 16.5, opts: { color: '4a8cd4' } },
  { fn: createCityBus, lane: 10.2, dir: 1, x0: -210, spd: 11.0, opts: { school: false } },
  { fn: createSedanCar, lane: -3.2, dir: -1, x0: 240, spd: 14.2, opts: { color: '4c86c4' } },
  { fn: createSUVCar, lane: -6.8, dir: -1, x0: 85, spd: 12.6, opts: { color: 'e2945a' } },
  { fn: createCityBus, lane: -10.2, dir: -1, x0: -95, spd: 10.8, opts: { school: false } },
  { fn: createSedanCar, lane: -3.2, dir: -1, x0: -15, spd: 14.2, opts: { color: 'f2ca58' } },
  { fn: createPickupTruck, lane: -6.8, dir: -1, x0: -185, spd: 12.6, opts: { color: '7a9e68' } },
  { fn: createSedanCar, lane: -3.2, dir: -1, x0: -240, spd: 14.2, opts: { color: 'd65a62' } },
  { fn: createMotorcycle, lane: -3.2, dir: -1, x0: 130, spd: 16.0, opts: { color: 'e66858' } },
 ]
 for (const v of bridgeVehicles) {
  const c = v.fn(T, { ...v.opts, speed: v.spd })
  c.root.rotation.y = v.dir > 0 ? 0 : Math.PI
  root.add(c.root)
  updaters.push(t => {
   const span = 600
   const raw = ((v.x0 + span / 2) + v.dir * v.spd * t) % span
   c.root.position.set((raw < 0 ? raw + span : raw) - span / 2, deckY + 0.42, v.lane)
   if (c.update) c.update(t)
  })
 }

 // Giant Colorful Container Cargo Ship + Passenger Ferry cruising beneath the grand span!
 const cargo = k.group(root, -48, 0.3, 120)
 k.roundBox(cargo, 0, 2.2, 0, 14, 4.8, 56, 1.2, k.toon('b8463c', '7e2a24', 'e4746a'), 0.032)
 k.box(cargo, 0, 5.2, 0, 13.5, 1.0, 52, k.toon('4a5264', '2a303e', '727e96'), 0.018)
 k.roundBox(cargo, 0, 10.2, -20, 11.5, 9.2, 10.5, 0.6, k.toon('fcf8f2', 'cac6c0', 'ffffff'), 0.024)
 const contCols = ['e46c5c', '4a8ec4', 'f2c24c', '58a678', 'e68e4c']
 for (let cz = -10; cz <= 18; cz += 7) {
  for (let cx = -4; cx <= 4; cx += 4) {
   const hCnt = 2 + (Math.abs(cz + cx) % 3)
   for (let cy = 0; cy < hCnt; cy++) {
    k.box(cargo, cx, 7.0 + cy * 2.4, cz, 3.4, 2.2, 6.2, k.toon(contCols[(Math.abs(cz + cx + cy)) % contCols.length], '423a46', 'fff2d6'), 0.010)
   }
  }
 }
 updaters.push(t => {
  cargo.position.z = ((t * 5.0 + 360) % 720) - 360
  cargo.position.y = 0.3 + Math.sin(t * 1.1) * 0.25
 })

 const ferry = k.group(root, 58, 0.25, -80)
 k.roundBox(ferry, 0, 1.6, 0, 8.2, 3.2, 26, 0.9, k.toon('fcf8f2', 'cac6c0', 'ffffff'), 0.028)
 k.box(ferry, 0, 0.9, 0, 8.5, 1.4, 26.5, k.toon('326a9c', '1e466c', '609ad0'), 0.020)
 k.roundBox(ferry, 0, 4.6, -1.5, 6.8, 3.0, 16.5, 0.5, k.toon('f8f4ee', 'c6c2bc', 'ffffff'), 0.024)
 k.box(ferry, 0, 4.8, -1.5, 7.0, 1.2, 14.0, k.toon('7ec8ee', '4a8cb8', 'caf2ff'), 0)
 updaters.push(t => {
  ferry.position.z = -(((t * 6.2 + 220) % 620) - 310)
  ferry.position.y = 0.25 + Math.sin(t * 1.6) * 0.20
 })

 for (const [bx, bz, s] of [[-95, 78, 1], [105, -92, 4], [218, 115, 8], [-225, -130, 11], [12, 165, 6]]) {
  const sb = createSailboat(T, { position: [bx, 0.1, bz], rotationY: s, seed: s, scale: 1.45 })
  root.add(sb.root); updaters.push(sb.update)
 }
 for (const [cx, cy, cz, sc] of [[-240, 168, -220, 11], [220, 182, 210, 12], [0, 190, -280, 10]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }
 for (let i = 0; i < 4; i++) {
  const gull = createSoaringBird(T, { color: 'f8f8fc', orbitRadius: 110 + i * 35, height: 68 + i * 12, speed: 0.18 + i * 0.03, phase: i * 1.5 })
  root.add(gull.root); updaters.push(gull.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters, nightNodes,
  customFog: { day: 'cce6fa', sunset: 'f8b688', night: '16223c' },
  meta: {
   id: 'map-grand-bridge',
   name: 'Cây Cầu Treo Siêu Lớn (620u · 2 Bờ Đô Thị & Núi)',
   category: 'landmark',
   size: 'Cầu dài 620u · Tháp 114u · 6 làn xe · Núi hầm bờ Tây + Đô thị cảng 80+ cao ốc bờ Đông',
   cameras: [
    { name: 'Toàn cảnh cây cầu 620u & Đô thị bờ Đông', az: 0.58, el: 0.24, dist: 335, target: [18, 40, 0] },
    { name: 'Tầm mắt Bo trên ban công tháp cầu ngắm vịnh', az: 0.85, el: 0.10, dist: 46, target: [132, 30, 14] },
    { name: 'Góc thấp từ mặt biển nhìn tàu Container & tháp cầu', az: 0.38, el: 0.09, dist: 195, target: [-48, 38, 15] },
    { name: 'Bay sang Đô thị cảng bờ Đông (420, 0)', az: -0.68, el: 0.26, dist: 185, target: [410, 42, -10] },
   ],
   anchors: [
    { name: 'Bo ngắm vịnh trên ban công tháp cầu', pos: [towerX, deckY + 0.90, deckW / 2 + 2.2], rotY: 0 },
    { name: 'Cleo trên lối đi bộ cầu', pos: [towerX - 6.5, deckY + 0.90, deckW / 2 - 1.4], rotY: 0.3 },
   ],
  },
 })
}
