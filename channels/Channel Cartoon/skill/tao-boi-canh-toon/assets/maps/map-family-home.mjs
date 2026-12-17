// Map 13 (v2 · 8x Neighborhood Area): Full Connected 4-Room Family Villa inside a Lush 280x280u Garden Suburb!
// Includes Bedroom, Kitchen, Living Room, Bathroom, Hallway, Driveway with Sedan & Bike, Koi Pond,
// Neighboring Suburban Houses, 260+ surrounding trees & 3,200 grass tufts visible out every window!
import { createKit } from '../core/toon.mjs'
import { createSetBedroom } from './set-bedroom.mjs'
import { createSetKitchen } from './set-kitchen.mjs'
import { createSetLivingRoom } from './set-livingroom.mjs'
import { createSetBathroom } from './set-bathroom.mjs'
import { createOakTree, createSakuraTree, createBush, createFlowerBed } from '../components/nature.mjs'
import { createSedanCar, createBicycle } from '../components/vehicles.mjs'
import { createWaterPond, createCloud } from '../components/fx.mjs'
import { createFenceSection, createMailbox, createStreetLamp } from '../components/props.mjs'
import { createWorldUniforms, createSkyDome } from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDenseBroadleafGeo, buildDensePineGeo, buildGrassTuftGeo, buildWildflowerGeo,
} from '../world/scatter.mjs'
import { buildTownhouseGeo } from '../world/city-kit.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapFamilyHome(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapFamilyHome'
 const worldUniforms = createWorldUniforms(T, { fogNear: 180, fogFar: 680 })
 const skyDome = createSkyDome(T, { radius: 980 })
 root.add(skyDome.mesh)

 const updaters = [], nightNodes = []

 // Expansive 280x280u suburban neighborhood ground, quiet residential street & paved driveway!
 k.box(root, 0, -0.45, 0, 280, 0.70, 280, k.toon('74c46e', '4a8e4c', 'a4eb9a'), 0)
 k.box(root, 0, -0.08, 36, 280, 0.14, 14.5, k.toon('565c70', '34384a', '7a829c'), 0) // Neighborhood street!
 k.box(root, 0, -0.06, 27.5, 280, 0.18, 3.2, k.toon('e2dcd4', 'b2aba4', 'faf6f0'), 0) // Sidewalk
 // House foundation pad + driveway to street
 k.roundBox(root, 0, -0.06, 0, 27.2, 0.18, 23.2, 0.15, k.toon('dfd8ce', 'aea69e', 'f8f4ee'), 0.020)
 k.roundBox(root, 15.5, -0.04, 21.5, 7.6, 0.14, 15.5, 0.12, k.toon('d4cec6', 'a49e96', 'f4f0ea'), 0.014)

 // Central Connecting Hallway floor & runner rug
 k.box(root, 0, 0.01, 0, 3.2, 0.03, 18.8, k.toon('d6ad84', '9c724c', 'f4cfa6'), 0)
 k.box(root, 0, 0.03, 0, 1.5, 0.02, 16.5, k.toon('e29a7c', 'aa644a', 'ffc4a8'), 0)

 // Assemble all 4 detailed rooms around the central hallway
 const living = createSetLivingRoom(T, opts); living.root.position.set(-7.9, 0, 5.2)
 const kitchen = createSetKitchen(T, opts); kitchen.root.position.set(7.3, 0, 5.0)
 const bedroom = createSetBedroom(T, opts); bedroom.root.position.set(-6.4, 0, -5.2)
 const bathroom = createSetBathroom(T, opts); bathroom.root.position.set(5.4, 0, -5.2)

 for (const r of [living, kitchen, bedroom, bathroom]) {
  r.setCutaway({ auto: false, north: true, west: true, east: true, south: false, ceiling: false })
  root.add(r.root)
  updaters.push(t => r.update(t))
  nightNodes.push(mode => r.setTimeOfDay(mode))
 }

 // Driveway family car, parked bike, mailbox, street lamps & backyard koi pond!
 root.add(createSedanCar(T, { speed: 0, color: '5492c8', position: [15.5, 0.04, 18.5], rotationY: Math.PI / 2 }).root)
 root.add(createBicycle(T, { speed: 0, color: 'e8766c', position: [-14.8, 0.04, 13.5], rotationY: 0.4 }).root)
 root.add(createMailbox(T, { position: [10.8, 0.04, 25.2], rotationY: 0 }).root)
 for (const lx of [-28, 8, 44]) root.add(createStreetLamp(T, { position: [lx, 0.04, 26.8] }).root)
 const pond = createWaterPond(T, { position: [-22, 0.04, -15], scale: 1.15 })
 root.add(pond.root); if (pond.update) updaters.push(pond.update)

 // White picket fence framing the villa garden
 for (const fx of [-20, -6, 8, 22]) root.add(createFenceSection(T, { length: 13.5, position: [fx, 0, -24] }).root)
 for (const fz of [-16, -2, 12]) {
  root.add(createFenceSection(T, { length: 13.5, position: [-28, 0, fz], rotationY: Math.PI / 2 }).root)
  root.add(createFenceSection(T, { length: 13.5, position: [28, 0, fz], rotationY: Math.PI / 2 }).root)
 }

 // Neighboring Suburban Houses lining the neighborhood street so looking out any window feels 100% real!
 const archMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0, nightWindows: true })
 const nHouseA = buildTownhouseGeo(T, { wall: 'faf2e6', roof: 'c8685c', width: 12.5, depth: 11.5, height: 9.2 })
 const nHouseB = buildTownhouseGeo(T, { wall: 'ebf2f6', roof: '50769a', width: 12.5, depth: 11.5, height: 8.8 })
 const nA = [], nB = []
 const neighborSpots = [
  [-56, 4, 0], [-88, 6, 0], [56, 4, 0], [88, 6, 0],
  [-58, 62, Math.PI], [-22, 62, Math.PI], [18, 62, Math.PI], [58, 62, Math.PI], [94, 62, Math.PI],
  [-62, -52, 0], [-18, -56, 0], [26, -54, 0], [66, -52, 0],
 ]
 neighborSpots.forEach(([nx, nz, ry], i) => {
  ;(i % 2 ? nA : nB).push({ x: nx, y: 0, z: nz, ry, s: 1.05 + (i % 3) * 0.1 })
 })
 root.add(buildInstancedLayer(T, nHouseA, archMat, nA, 'NeighborHousesA'))
 root.add(buildInstancedLayer(T, nHouseB, archMat, nB, 'NeighborHousesB'))

 // Lush Surrounding Suburban Woodland (~240 trees & ~3,200 grass tufts!)
 const treeMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.18, windFreq: 1.4, windHeight: 8.8 })
 const grassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.14, windFreq: 2.3, windHeight: 0.75, doubleSide: true })
 const oakGeo = buildDenseBroadleafGeo(T, { height: 8.8, seed: 5, leafDark: '367e46', leafLight: '8ad674' })
 const pineGeo = buildDensePineGeo(T, { height: 10.2, tiers: 9, seed: 12, leafDark: '286044', leafLight: '60aa6a' })
 const grassGeo = buildGrassTuftGeo(T, { blades: 9, height: 0.65, baseHex: '387c42', tipHex: '9ee276' })
 const flGeo = buildWildflowerGeo(T, { petalHex: 'ffa6c4', centerHex: 'ffe268', seed: 19 })

 const tPts = scatterPoints({
  minX: -125, maxX: 125, minZ: -125, maxZ: 125, step: 11.5, jitter: 0.9, seed: 4101,
  filter(x, z, r) {
   if (Math.abs(x) < 32 && Math.abs(z) < 28) return false // own yard
   if (Math.abs(z - 36) < 12) return false // street
   for (const [nx, nz] of neighborSpots) if (Math.hypot(x - nx, z - nz) < 14) return false
   return r() < 0.72
  },
 })
 const oaks = [], pines = []
 for (const pt of tPts) {
  const it = { x: pt.x, y: -0.1, z: pt.z, ry: pt.r1 * 6.28, s: 0.8 + pt.r2 * 0.55 }
  ;(pt.r3 < 0.65 ? oaks : pines).push(it)
 }
 root.add(buildInstancedLayer(T, oakGeo, treeMat, oaks, 'SuburbOaks'))
 root.add(buildInstancedLayer(T, pineGeo, treeMat, pines, 'SuburbPines'))

 const gPts = scatterPoints({
  minX: -95, maxX: 95, minZ: -95, maxZ: 95, step: 2.8, jitter: 0.94, seed: 4102, maxCount: 3400,
  filter(x, z, r) {
   if (Math.abs(x) < 16 && Math.abs(z) < 13) return false
   if (Math.abs(z - 36) < 9.5) return false
   if (x > 11 && x < 20 && z > 12 && z < 30) return false // driveway
   return r() < 0.78
  },
 })
 root.add(buildInstancedLayer(T, grassGeo, grassMat, gPts.map(pt => ({ x: pt.x, y: -0.05, z: pt.z, ry: pt.r1 * 6.28, s: 0.7 + pt.r2 * 0.6 })), 'SuburbGrass'))
 const fPts = scatterPoints({ minX: -40, maxX: 40, minZ: -35, maxZ: 24, step: 4.5, jitter: 0.9, seed: 4103, filter(x, z, r) { return (Math.abs(x) > 15 || Math.abs(z) > 13) && r() < 0.55 } })
 root.add(buildInstancedLayer(T, flGeo, grassMat, fPts.map(pt => ({ x: pt.x, y: -0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.85 + pt.r2 * 0.5 })), 'GardenFlowers'))

 for (const g of [
  createOakTree(T, { seed: 4, position: [-22, 0, -19] }),
  createSakuraTree(T, { seed: 9, position: [22, 0, -16] }),
  createBush(T, { position: [-18, 0, 5], flowerColor: 'ffa6c8' }),
  createBush(T, { position: [18, 0, 6], flowerColor: 'ffe28a' }),
  createFlowerBed(T, { position: [-16, 0, -5], scale: 1.3 }),
  createFlowerBed(T, { position: [17, 0, -5], scale: 1.3 }),
 ]) { root.add(g.root); if (g.update) updaters.push(g.update) }

 for (const [cx, cy, cz, sc] of [[-75, 85, -90, 6.2], [85, 92, 75, 6.8]]) {
  const cl = createCloud(T, { variant: 'fluffy', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters, nightNodes,
  meta: {
   id: 'map-family-home',
   name: 'Biệt Thự 4 Phòng & Khu Phố Sân Vườn (280×280u)',
   category: 'interior',
   size: '280 × 280u · 4 phòng thông nhau, hồ cá, ô tô, 13 nhà hàng xóm & 240+ cây xanh',
   cameras: [
    { name: 'Mặt cắt toàn nhà & sân vườn', az: 0.56, el: 0.56, dist: 50, target: [0, 1.8, 2] },
    { name: 'Toàn cảnh khu phố biệt thự 280u', az: 0.62, el: 0.38, dist: 125, target: [0, 4, 8] },
    { name: 'Phòng Khách & Nhà Bếp', az: 0.25, el: 0.45, dist: 28, target: [0, 1.5, 5.0] },
   ],
   anchors: [
    { name: 'Bo ở hành lang giữa nhà', pos: [0, 0, 2.2], rotY: 0 },
    { name: 'Cleo ở phòng khách', pos: [-6.8, 0, 6.4], rotY: 0.5 },
   ],
  },
 })
}
