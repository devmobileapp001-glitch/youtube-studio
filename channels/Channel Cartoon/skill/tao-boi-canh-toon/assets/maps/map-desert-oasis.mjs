// Map 6 (v2 · 8x Area): Expansive Sand Dune Desert, Large Adobe Oasis Town & Monument Valley Mesas (840x840u!)
import { createKit } from '../core/toon.mjs'
import { createPalmTree } from '../components/nature.mjs'
import { createCampfire, createCloud } from '../components/fx.mjs'
import { createWoodCrate, createSignpost } from '../components/props.mjs'
import { createDesertTent, createDesertMesa } from '../components/biome-props.mjs'
import {
 createWorldUniforms, createTerrainMesh, createSkyDome, createHorizonRing,
 smoothstep, mixColor, hexToLinRGB,
} from '../world/terrain.mjs'
import {
 createInstancedToonMat, buildInstancedLayer, scatterPoints,
 buildDensePalmGeo, buildGrassTuftGeo, buildCactusGeo, buildInstancedRockGeo, buildDenseBushGeo,
} from '../world/scatter.mjs'
import { buildAdobeHouseGeo } from '../world/city-kit.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createMapDesertOasis(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MapDesertOasis'
 const worldUniforms = createWorldUniforms(T, { fogNear: 320, fogFar: 1180 })
 const skyDome = createSkyDome(T, { radius: 1580 })
 root.add(skyDome.mesh)
 root.add(createHorizonRing(T, { radius: 1020, height: 145, color: 'dfb48c', seed: 31, worldUniforms, peaks: 12 }))

 const updaters = []

 // Sweeping 840x840u wind-sculpted Sahara sand dunes + Large Central Oasis Lagoon at (-18, 12)
 function heightFn(x, z) {
  const ox = x + 18, oz = z - 12
  const oDist = Math.hypot(ox * 0.82, oz * 1.15)
  const wave1 = 1 - Math.abs(Math.sin((x * 0.015 + z * 0.011) + k.fbm3(x * 0.007, 0, z * 0.007, 2) * 1.8))
  const wave2 = 1 - Math.abs(Math.sin((x * 0.009 - z * 0.014) + 1.2))
  let h = Math.pow(wave1, 1.5) * 28.0 + Math.pow(wave2, 1.8) * 12.5
  h += smoothstep(160, 410, Math.hypot(x, z)) * 34.0
  // Carve smooth large crescent oasis basin & adobe village terrace
  const basin = 1 - smoothstep(32, 74, oDist)
  h = h * (1 - basin) + (-3.4 * (1 - smoothstep(14, 34, oDist)) + 1.2 * smoothstep(20, 44, oDist)) * basin
  return h
 }

 const cSandLight = hexToLinRGB(T, 'f6d692')
 const cSandWarm = hexToLinRGB(T, 'dfa866')
 const cOasisGrass = hexToLinRGB(T, '60b25a')
 const cWetBank = hexToLinRGB(T, 'c2965e')

 const terrain = createTerrainMesh(T, {
  width: 840, depth: 840, segX: 210, segZ: 210,
  heightFn, worldUniforms, grainMode: 1, // Crisp procedural sand ripples up close!
  colorFn(x, y, z, slope) {
   const oDist = Math.hypot((x + 18) * 0.82, (z - 12) * 1.15)
   const n = k.fbm3(x * 0.035, 0, z * 0.035, 2)
   let col = mixColor(cSandWarm, cSandLight, smoothstep(0.70, 0.96, slope) * 0.7 + 0.25 + n * 0.15)
   const lush = (1 - smoothstep(30, 56, oDist)) * smoothstep(0.15, 1.8, y)
   col = mixColor(col, cOasisGrass, lush * 0.92)
   col = mixColor(col, cWetBank, (1 - smoothstep(0.0, 1.1, y)) * (1 - smoothstep(26, 42, oDist)))
   return col
  },
 })
 root.add(terrain.mesh)
 const sample = terrain.sampler

 // Sparkling Large Emerald Oasis Lagoon
 const oasisMat = new T.ShaderMaterial({
  transparent: true,
  uniforms: { uTime: worldUniforms.uTime, uAmbientMul: worldUniforms.uAmbientMul },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
   uniform float uTime, uAmbientMul; varying vec2 vUv;
   void main(){
    float r = length(vUv - 0.5) * 2.0;
    vec3 c = mix(vec3(0.14, 0.60, 0.68), vec3(0.42, 0.88, 0.82), smoothstep(0.22, 0.92, r));
    float ring = sin(r * 28.0 - uTime * 2.4);
    c = mix(c, vec3(0.95, 1.0, 1.0), smoothstep(0.84, 0.95, ring) * 0.35 + smoothstep(0.86, 0.98, r) * 0.6);
    gl_FragColor = vec4(c * uAmbientMul, 0.90);
    #include <colorspace_fragment>
   }
  `,
 })
 const oasisWater = new T.Mesh(new T.CircleGeometry(33, 48), oasisMat)
 oasisWater.rotation.x = -Math.PI / 2; oasisWater.scale.set(1.22, 0.88, 1); oasisWater.position.set(-18, 0.14, 12)
 root.add(oasisWater)

 // ---------- MASSIVE OASIS PALM FOREST, ADOBE VILLAGE, SAGUARO FIELDS & MONUMENT VALLEY MESAS ----------
 const windMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.24, windFreq: 1.5, windHeight: 9.0 })
 const grassMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0.16, windFreq: 2.3, windHeight: 0.85, doubleSide: true })
 const staticMat = createInstancedToonMat(T, { worldUniforms, windAmp: 0 })

 const palmGeo = buildDensePalmGeo(T, { height: 9.2, lean: 1.25, seed: 12 })
 const cactusGeo = buildCactusGeo(T, { height: 5.0 })
 const oasisGrassGeo = buildGrassTuftGeo(T, { blades: 10, height: 0.86, baseHex: '387e42', tipHex: '9ee276' })
 const dryScrubGeo = buildDenseBushGeo(T, { seed: 44, leafDark: '787846', leafLight: 'baa866' })
 const sandRockGeo = buildInstancedRockGeo(T, { rx: 1.5, ry: 0.95, rz: 1.35, rockHex: 'c4845a', lightHex: 'e8b082', seed: 11 })
 const adobeGeo = buildAdobeHouseGeo(T, { width: 10.5, depth: 9.2, height: 5.8, clay: 'e8c89c' })

 // 1. Dense Oasis Date Palm Forest (~260 palms crowded around the lagoon!)
 const oPalmPts = scatterPoints({
  minX: -90, maxX: 60, minZ: -55, maxZ: 75, step: 6.2, jitter: 0.90, seed: 3401,
  filter(x, z, r) {
   const d = Math.hypot((x + 18) * 0.82, (z - 12) * 1.15)
   if (x > 6 && x < 54 && z > -6 && z < 44) return false // Adobe market town clear
   return d > 27 && d < 56 && r() < 0.78
  },
 })
 root.add(buildInstancedLayer(T, palmGeo, windMat, oPalmPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.22, z: pt.z, ry: pt.r1 * 6.28, s: 0.78 + pt.r2 * 0.6 })), 'OasisPalms'))

 // 2. Oasis Grass Carpet (~5,000 tufts hugging the lush oasis!)
 const oGrassPts = scatterPoints({
  minX: -85, maxX: 52, minZ: -50, maxZ: 70, step: 1.9, jitter: 0.94, seed: 3402, maxCount: 5200,
  filter(x, z, r) { const d = Math.hypot((x + 18) * 0.82, (z - 12) * 1.15); return d > 25 && d < 52 && sample(x, z).y > 0.15 && r() < 0.85 },
 })
 root.add(buildInstancedLayer(T, oasisGrassGeo, grassMat, oGrassPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.04, z: pt.z, ry: pt.r1 * 6.28, s: 0.75 + pt.r2 * 0.7 })), 'OasisGrass'))

 // 3. Adobe Desert Village (16 clay-brick buildings around the East oasis plaza!)
 const adobeItems = []
 for (let i = 0; i < 16; i++) {
  const a = -0.85 + (i / 15) * 1.75
  const r = 34 + (i % 2) * 14
  const ax = -18 + Math.cos(a) * r * 1.35, az = 12 + Math.sin(a) * r
  adobeItems.push({ x: ax, y: sample(ax, az).y - 0.2, z: az, ry: -a + Math.PI / 2, sx: 0.85 + (i % 3) * 0.16, sy: 0.85 + (i % 4) * 0.22, sz: 0.85 + (i % 3) * 0.14 })
 }
 root.add(buildInstancedLayer(T, adobeGeo, staticMat, adobeItems, 'OasisAdobeVillage'))

 // 4. Vast Saguaro Cactus Fields (~1,050 cacti), Desert Rocks (~2,000) & Dry Scrub (~1,800) across 840x840u!
 const cacPts = scatterPoints({
  minX: -380, maxX: 380, minZ: -380, maxZ: 380, step: 17.5, jitter: 0.94, seed: 3403, maxCount: 1100,
  filter(x, z, r) { return Math.hypot(x + 18, z - 12) > 68 && r() < 0.62 },
 })
 root.add(buildInstancedLayer(T, cactusGeo, staticMat, cacPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.28, z: pt.z, ry: pt.r1 * 6.28, s: 0.7 + pt.r2 * 0.95 })), 'SaguaroCacti'))

 const rPts = scatterPoints({
  minX: -380, maxX: 380, minZ: -380, maxZ: 380, step: 14, jitter: 0.95, seed: 3404, maxCount: 2200,
  filter(x, z, r) {
   const od = Math.hypot(x + 18, z - 12)
   return (od > 25 && od < 38 && r() < 0.72) || (od > 64 && r() < 0.30)
  },
 })
 root.add(buildInstancedLayer(T, sandRockGeo, staticMat, rPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.22, z: pt.z, ry: pt.r1 * 6.28, sx: 0.7 + pt.r2 * 2.2, sy: 0.55 + pt.r3 * 1.4, sz: 0.7 + pt.r1 * 1.9 })), 'DesertRocks'))

 const scPts = scatterPoints({ minX: -360, maxX: 360, minZ: -360, maxZ: 360, step: 15, jitter: 0.94, seed: 3405, maxCount: 1800, filter(x, z, r) { return Math.hypot(x + 18, z - 12) > 54 && r() < 0.42 } })
 root.add(buildInstancedLayer(T, dryScrubGeo, grassMat, scPts.map(pt => ({ x: pt.x, y: sample(pt.x, pt.z).y - 0.08, z: pt.z, ry: pt.r1 * 6.28, s: 0.6 + pt.r2 * 0.7 })), 'DesertScrub'))

 // ---------- NOMAD TENTS, CAMPFIRE, 8 MONUMENT VALLEY RED MESAS & 8 ROLLING TUMBLEWEEDS ----------
 for (const [tx, tz, ry, col, acc] of [[18, 28, -0.65, 'f4e6cc', 'd4644e'], [28, 16, -1.1, 'efe0c2', '3e869c'], [-56, 36, 0.85, 'f6ead4', 'd49642'], [-62, -16, 1.4, 'efe0c2', 'c85848']]) {
  root.add(createDesertTent(T, { color: col, accent: acc, position: [tx, sample(tx, tz).y - 0.1, tz], rotationY: ry }).root)
 }
 const fire = createCampfire(T, { position: [14, sample(14, 18).y - 0.05, 18] })
 root.add(fire.root); if (fire.update) updaters.push(fire.update)
 root.add(createWoodCrate(T, { position: [21, sample(21, 21).y, 21], rotationY: 0.4 }).root)
 root.add(createSignpost(T, { position: [38, sample(38, 34).y, 34], rotationY: -0.5 }).root)

 // 8 Monument Valley Red Sandstone Mesas encircling the far desert plains!
 const mesas = [
  [240, -220, 96, 68, 58, 0.4], [-260, -240, 82, 56, 52, -0.3], [280, 180, 110, 76, 64, 1.1],
  [-290, 210, 88, 62, 56, 0.7], [40, -310, 118, 84, 62, -0.2], [310, -20, 76, 54, 48, 0.9],
  [-320, -40, 92, 66, 58, -0.6], [-40, 310, 102, 72, 60, 0.3],
 ]
 for (const [mx, mz, mw, mh, md, ry] of mesas) {
  root.add(createDesertMesa(T, { width: mw, height: mh, depth: md, position: [mx, sample(mx, mz).y - 6, mz], rotationY: ry }).root)
 }

 for (const [px, pz, s] of [[6, 26, 3], [-36, 38, 7], [-44, -8, 12]]) {
  const hp = createPalmTree(T, { seed: s, position: [px, sample(px, pz).y - 0.15, pz] })
  root.add(hp.root); if (hp.update) updaters.push(hp.update)
 }

 const twMat = k.toon('b89662', '7e6238', 'dec08c')
 for (let i = 0; i < 6; i++) {
  const tw = k.mesh(root, new T.IcosahedronGeometry(0.76, 1), twMat, 0.012)
  const zLine = -140 + i * 56, spd = 5.2 + i * 0.8
  updaters.push(t => {
   const tx = ((t * spd + i * 95) % 420) - 210
   const ty = sample(tx, zLine).y + 0.72 + Math.abs(Math.sin(t * 5 + i)) * 0.25
   tw.position.set(tx, ty, zLine + Math.sin(t * 0.5 + i) * 6)
   tw.rotation.z = -tx * 1.4
  })
 }

 for (const [cx, cy, cz, sc] of [[-180, 175, -210, 10], [210, 185, -160, 12]]) {
  const cl = createCloud(T, { variant: 'long', scale: sc, position: [cx, cy, cz] })
  root.add(cl.root); if (cl.update) updaters.push(cl.update)
 }

 return createStageApi(T, {
  root, worldUniforms, skyDome, updaters,
  customFog: { day: 'f6e4c4', sunset: 'f5b07c', night: '1a2038' },
  meta: {
   id: 'map-desert-oasis',
   name: 'Sa Mạc & Thị Trấn Ốc Đảo (840×840u)',
   category: 'nature',
   size: '840 × 840u (~520×520m) · Biển cát, Thị trấn 16 nhà Adobe, 260 cây cọ, 1.050 xương rồng & 8 núi Mesa',
   cameras: [
    { name: 'Toàn cảnh thị trấn ốc đảo giữa biển cát', az: 0.62, el: 0.30, dist: 185, target: [0, 8, 12] },
    { name: 'Cận cảnh chợ lều du mục, nhà Adobe & hồ ngọc', az: 0.92, el: 0.16, dist: 56, target: [8, 3, 18] },
    { name: 'Cánh đồng xương rồng & Thung lũng núi bàn Mesa', az: -0.58, el: 0.22, dist: 190, target: [110, 16, -90] },
   ],
   anchors: [
    { name: 'Bo bên đống lửa trại ốc đảo', pos: [11.5, sample(11.5, 20.5).y, 20.5], rotY: -0.6 },
    { name: 'Cleo bên bờ hồ ốc đảo', pos: [5.5, sample(5.5, 16.0).y, 16.0], rotY: 0.8 },
   ],
  },
 })
}
