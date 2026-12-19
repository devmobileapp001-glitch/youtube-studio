// Engine v2: Ultra-Dense Botanical & Geological InstancedMesh Scatter Engine.
// Supports 5,000+ detailed multi-tier trees, 24,000+ grass tufts, ferns, reeds, rocks & emissive night glow!
import { createKit } from '../core/toon.mjs'
import { createWorldUniforms } from './terrain.mjs'

// Vertex-colored + InstanceColor Cel-Shaded Shader with GPU Wind, Micro-Shading & Optional Night Window Emissive!
export function createInstancedToonMat(T, opts = {}) {
 const u = opts.worldUniforms || createWorldUniforms(T)
 const windAmp = opts.windAmp ?? 0.0
 const windFreq = opts.windFreq ?? 1.8
 const windHeight = opts.windHeight ?? 1.0
 const doubleSide = opts.doubleSide ?? true
 const nightWindows = opts.nightWindows ?? false // if true, bright cyan/blue glass glows warm gold at night!
 return new T.ShaderMaterial({
  side: doubleSide ? T.DoubleSide : T.FrontSide,
  uniforms: {
   uTime: u.uTime,
   uWind: u.uWind,
   uLightDir: u.uLightDir,
   uFogColor: u.uFogColor,
   uFogNear: u.uFogNear,
   uFogFar: u.uFogFar,
   uAmbientMul: u.uAmbientMul,
   uNightGlow: u.uNightGlow,
   uWindAmp: { value: windAmp },
   uWindFreq: { value: windFreq },
   uWindHeight: { value: Math.max(0.05, windHeight) },
   uNightWindows: { value: nightWindows ? 1.0 : 0.0 },
  },
  vertexShader: `
   attribute vec3 color;
   uniform float uTime, uWind, uWindAmp, uWindFreq, uWindHeight;
   varying vec3 vColor;
   varying vec3 vNormal;
   varying vec3 vWorldPos;
   varying float vDist;
   void main() {
    vec3 pos = position;
    vec3 nrm = normal;
    vec3 instCol = vec3(1.0);
    vec4 worldOrigin = vec4(0.0, 0.0, 0.0, 1.0);
    #ifdef USE_INSTANCING
     worldOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
     #ifdef USE_INSTANCING_COLOR
      instCol = instanceColor;
     #endif
    #else
     worldOrigin = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    #endif

    if (uWindAmp > 0.0001) {
     float hFrac = clamp(pos.y / uWindHeight, 0.0, 1.5);
     float phase = worldOrigin.x * 0.11 + worldOrigin.z * 0.09;
     float gust = sin(uTime * uWindFreq + phase) * 0.68 + sin(uTime * uWindFreq * 2.1 + phase * 1.7) * 0.32;
     float bend = hFrac * hFrac * uWindAmp * uWind;
     pos.x += gust * bend;
     pos.z += cos(uTime * uWindFreq * 0.85 + phase * 1.3) * bend * 0.45;
    }

    vec4 localPos = vec4(pos, 1.0);
    #ifdef USE_INSTANCING
     localPos = instanceMatrix * localPos;
     mat3 instN = mat3(instanceMatrix);
     nrm = normalize(instN * nrm);
    #endif
    vec4 wp = modelMatrix * localPos;
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * nrm);
    vColor = color * instCol;
    vec4 mv = viewMatrix * wp;
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
   }
  `,
  fragmentShader: `
   uniform vec3 uLightDir, uFogColor;
   uniform float uFogNear, uFogFar, uAmbientMul, uNightGlow, uNightWindows;
   varying vec3 vColor, vNormal, vWorldPos;
   varying float vDist;
   void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    float d = dot(N, normalize(uLightDir));
    float w = max(0.015, fwidth(d));
    float lit = smoothstep(0.02 - w, 0.02 + w, d);
    float hi = smoothstep(0.80 - w, 0.80 + w, d);
    // Crisp architectural / organic crease darkening
    vec3 shadeCol = vColor * 0.58 + vec3(0.035, 0.03, 0.085);
    vec3 hiCol = mix(vColor, vec3(1.0, 0.98, 0.92), 0.24);
    vec3 col = mix(shadeCol, vColor, lit);
    col = mix(col, hiCol, hi * 0.40);
    col *= uAmbientMul;

    // Realistic warm illuminated city windows at Sunset / Night!
    if (uNightWindows > 0.5 && uNightGlow > 0.05) {
     float isGlass = step(vColor.r + 0.08, vColor.b) * step(0.18, vColor.b);
     vec3 cell = floor(vWorldPos * vec3(0.35, 0.30, 0.35));
     float litRnd = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
     float winOn = step(0.38, litRnd) * isGlass * uNightGlow;
     vec3 warm = mix(vec3(1.0, 0.82, 0.42), vec3(0.98, 0.93, 0.76), fract(litRnd * 13.7));
     col = mix(col, warm, winOn * 0.88);
    }

    float fogT = clamp((vDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
    fogT = fogT * fogT * (3.0 - 2.0 * fogT);
    col = mix(col, uFogColor, fogT * 0.84);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
   }
  `,
 })
}

export function colorizeGeo(T, geo, baseHex, topHex = null, yMin = 0, yMax = 1, jitter = 0) {
 const g = geo.index ? geo.toNonIndexed() : geo.clone()
 const pos = g.attributes.position
 const c1 = new T.Color('#' + baseHex.replace(/^#/, ''))
 const c2 = topHex ? new T.Color('#' + topHex.replace(/^#/, '')) : c1
 const col = new Float32Array(pos.count * 3)
 const tmp = new T.Color()
 for (let i = 0; i < pos.count; i++) {
  const y = pos.getY(i)
  const t = Math.max(0, Math.min(1, (y - yMin) / ((yMax - yMin) || 1)))
  tmp.copy(c1).lerp(c2, t)
  if (jitter) {
   const j = 1 + (((Math.sin(i * 12.9898) * 43758.5453) % 1) - 0.5) * jitter
   tmp.multiplyScalar(j)
  }
  col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b
 }
 g.setAttribute('color', new T.BufferAttribute(col, 3))
 if (!g.attributes.normal) g.computeVertexNormals()
 return g
}

export function mergeColoredGeos(T, list) {
 let total = 0
 for (const g of list) total += g.attributes.position.count
 const pos = new Float32Array(total * 3)
 const nrm = new Float32Array(total * 3)
 const col = new Float32Array(total * 3)
 let off = 0
 for (const g of list) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color
  pos.set(p.array, off * 3)
  nrm.set(n.array, off * 3)
  col.set(c.array, off * 3)
  off += p.count
 }
 const out = new T.BufferGeometry()
 out.setAttribute('position', new T.BufferAttribute(pos, 3))
 out.setAttribute('normal', new T.BufferAttribute(nrm, 3))
 out.setAttribute('color', new T.BufferAttribute(col, 3))
 return out
}

export function buildInstancedLayer(T, geo, mat, items, name = 'ScatterLayer') {
 if (!items || !items.length) return null
 const mesh = new T.InstancedMesh(geo, mat, items.length)
 mesh.name = name
 const dummy = new T.Object3D()
 const col = new T.Color()
 for (let i = 0; i < items.length; i++) {
  const it = items[i]
  dummy.position.set(it.x, it.y, it.z)
  dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0)
  dummy.scale.set(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1)
  dummy.updateMatrix()
  mesh.setMatrixAt(i, dummy.matrix)
  if (it.tint) col.setRGB(it.tint[0], it.tint[1], it.tint[2])
  else col.setRGB(1, 1, 1)
  mesh.setColorAt(i, col)
 }
 mesh.instanceMatrix.needsUpdate = true
 if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
 mesh.frustumCulled = false
 return mesh
}

export function scatterPoints(opts) {
 const {
  minX = -350, maxX = 350, minZ = -350, maxZ = 350,
  step = 6, jitter = 0.86, seed = 1,
  filter = () => true,
  maxCount = 26000,
 } = opts
 let s = (Math.abs(Math.floor(seed)) || 1) % 2147483647
 const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
 const pts = []
 for (let x = minX; x <= maxX; x += step) {
  for (let z = minZ; z <= maxZ; z += step) {
   const px = x + (rand() - 0.5) * step * jitter
   const pz = z + (rand() - 0.5) * step * jitter
   if (filter(px, pz, rand)) {
    pts.push({ x: px, z: pz, r1: rand(), r2: rand(), r3: rand() })
    if (pts.length >= maxCount) return pts
   }
  }
 }
 return pts
}

// ---------- V2 HIGH-DETAIL BOTANICAL & ROCK GEOMETRIES ----------

export function buildGrassTuftGeo(T, opts = {}) {
 const k = createKit(T)
 const blades = opts.blades || 11
 const hBase = opts.height || 0.82
 const baseCol = opts.baseHex || '326b3c'
 const tipCol = opts.tipHex || '9ce076'
 const rand = k.rng(opts.seed || 7)
 const parts = []
 for (let i = 0; i < blades; i++) {
  const ang = (i / blades) * Math.PI * 2 + rand() * 0.5
  const dist = (i === 0 ? 0 : 0.08 + rand() * 0.34)
  const h = hBase * (0.60 + rand() * 0.72)
  const w = 0.055 + rand() * 0.048
  const g = k.leafBladeGeo(h, w, 0.36 + rand() * 0.30, 0.015, 4, 0.72)
  g.rotateZ(-Math.PI / 2)
  g.rotateY(ang)
  g.rotateX((rand() - 0.5) * 0.28)
  g.translate(Math.cos(ang) * dist, -0.04, Math.sin(ang) * dist)
  parts.push(colorizeGeo(T, g, baseCol, tipCol, 0, h))
 }
 return mergeColoredGeos(T, parts)
}

export function buildWildflowerGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 19)
 const petalsHex = opts.petalHex || 'fff08a'
 const centerHex = opts.centerHex || 'f09a36'
 const parts = []
 for (let f = 0; f < 6; f++) {
  const a = (f / 6) * Math.PI * 2 + rand() * 0.4
  const r = 0.14 + rand() * 0.30
  const fx = Math.cos(a) * r, fz = Math.sin(a) * r
  const fh = 0.45 + rand() * 0.42
  const stem = new T.CylinderGeometry(0.014, 0.022, fh, 5)
  stem.translate(fx, fh / 2 - 0.03, fz)
  parts.push(colorizeGeo(T, stem, '3e7a46', '68b466', 0, fh))
  const head = new T.IcosahedronGeometry(0.06, 0)
  head.translate(fx, fh, fz)
  parts.push(colorizeGeo(T, head, centerHex))
  for (let p = 0; p < 5; p++) {
   const pa = (p / 5) * Math.PI * 2
   const pet = new T.SphereGeometry(0.075, 5, 4)
   pet.scale(1.1, 0.35, 0.72)
   pet.rotateY(pa)
   pet.translate(fx + Math.cos(pa) * 0.098, fh + 0.01, fz + Math.sin(pa) * 0.098)
   parts.push(colorizeGeo(T, pet, petalsHex))
  }
 }
 return mergeColoredGeos(T, parts)
}

export function buildFernGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 33)
 const parts = []
 for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2 + rand() * 0.25
  const len = 0.90 + rand() * 0.50
  const g = k.leafBladeGeo(len, 0.30 + rand() * 0.08, 0.54, 0.036, 5, 0.85)
  g.rotateZ(-0.55 - rand() * 0.25)
  g.rotateY(a)
  g.translate(Math.cos(a) * 0.06, 0.05, Math.sin(a) * 0.06)
  parts.push(colorizeGeo(T, g, '2b663d', '6cc06a', 0, 0.65))
 }
 return mergeColoredGeos(T, parts)
}

export function buildReedGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 51)
 const parts = []
 for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2 + rand() * 0.4
  const r = rand() * 0.36
  const h = 1.55 + rand() * 1.25
  const g = k.leafBladeGeo(h, 0.068, 0.28 + rand() * 0.2, 0.015, 4, 0.6)
  g.rotateZ(-Math.PI / 2)
  g.rotateY(a)
  g.translate(Math.cos(a) * r, -0.05, Math.sin(a) * r)
  parts.push(colorizeGeo(T, g, '4c7846', 'a6c46a', 0, h))
  if (i < 4) {
   const st = new T.CylinderGeometry(0.016, 0.022, h * 0.95, 5)
   st.translate(Math.cos(a) * r, h * 0.45, Math.sin(a) * r)
   parts.push(colorizeGeo(T, st, '5c844c', '88a85c', 0, h))
   const head = new T.CapsuleGeometry(0.058, 0.28, 4, 6)
   head.translate(Math.cos(a) * r, h * 0.88, Math.sin(a) * r)
   parts.push(colorizeGeo(T, head, '6e422e', '8c583c', h * 0.7, h))
  }
 }
 return mergeColoredGeos(T, parts)
}

// Helper: compact 3D V-folded leaf blade (8 triangles, crisp organic silhouette, ultra-fast for 4,000+ instanced trees!)
function makeFoldedLeafGeo(T, len, wid, bend = 0.28, vFold = 0.22) {
 const g = new T.BufferGeometry()
 const hl = len, hw = wid * 0.5, zf = wid * vFold
 const y1 = hl * 0.48, y2 = hl, b1 = bend * hl * 0.35, b2 = bend * hl
 // 5 vertices: base(0), midLeft(1), midSpine(2), midRight(3), tip(4) -> 4 crisp triangles forming a curved V-creased leaf!
 const pts = [
  0, 0, 0,
  -hw, y1, b1 - zf,
  0, y1, b1 + zf * 0.45,
  hw, y1, b1 - zf,
  0, y2, b2,
 ]
 const idx = [0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 4]
 const pos = new Float32Array(idx.length * 3)
 for (let i = 0; i < idx.length; i++) {
  const k = idx[i] * 3
  pos[i * 3] = pts[k]; pos[i * 3 + 1] = pts[k + 1]; pos[i * 3 + 2] = pts[k + 2]
 }
 g.setAttribute('position', new T.BufferAttribute(pos, 3))
 g.computeVertexNormals()
 return g
}

// V4 Grand Wide-Canopy Layered-Foliage Pine Tree (ZERO solid cones! Wide sweeping boughs + ~360 crisscrossing
// multi-tone V-folded needle sprigs for huge lush evergreen silhouette!)
export function buildDensePineGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 11)
 const H = opts.height || 12.2
 const tiers = opts.tiers || 10
 const cDeep = new T.Color('#' + (opts.leafDeep || '193f2e'))
 const cDark = new T.Color('#' + (opts.leafDark || '285e43'))
 const cMid = new T.Color('#' + (opts.leafMid || '3e8256'))
 const cLight = new T.Color('#' + (opts.leafLight || '72ba72'))
 const parts = []

 // Tapered trunk with root flare
 const trunk = new T.CylinderGeometry(0.11, 0.46, H * 0.94, 7)
 trunk.translate(0, H * 0.47 - 0.22, 0)
 parts.push(colorizeGeo(T, trunk, '4b3224', '744d38', 0, H * 0.94))

 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 const tmpC = new T.Color()

 for (let t = 0; t < tiers; t++) {
  const frac = t / (tiers - 1)
  const ty = 1.55 + frac * (H - 2.20)
  // Wide sweeping conifer boughs (~1.5x broader canopy footprint!)
  const boughLen = (4.95 - frac * 3.85) * (0.90 + rand() * 0.24)
  const boughs = Math.max(5, Math.round(9 - frac * 4.0))

  for (let b = 0; b < boughs; b++) {
   const a = (b / boughs) * Math.PI * 2 + t * 2.399 + (rand() - 0.5) * 0.32
   const dx = Math.cos(a), dz = Math.sin(a)
   // Inner wooden bough skeleton visible through needle gaps
   if (t < tiers - 2) {
    const br = new T.CylinderGeometry(0.04, 0.095 * (1 - frac * 0.5), boughLen * 0.86, 5)
    br.rotateZ(-Math.PI / 2 - 0.15 + frac * 0.20)
    br.rotateY(-a)
    br.translate(dx * boughLen * 0.41, ty - 0.16 * (1 - frac), dz * boughLen * 0.41)
    parts.push(colorizeGeo(T, br, '523626', '6c4834', ty - 0.7, ty + 0.4))
   }

   // Crisscrossing lush needle-spray fans layered along the entire broad bough (core -> mid -> wide outer tip!)
   const stations = Math.max(2, Math.round(5.0 - frac * 2.5))
   for (let st = 0; st < stations; st++) {
    const sf = (st + 0.32) / stations
    const r = boughLen * (0.18 + sf * 0.86)
    const sag = -sf * sf * (0.72 - frac * 0.42)
    const bx = dx * r, by = ty + sag, bz = dz * r

    // 3 overlapping broad jagged needle sprays per station angled in 3D
    for (const side of [-0.66, 0, 0.66]) {
     const len = (1.62 - frac * 0.62) * (1.08 - sf * 0.22) * (0.86 + rand() * 0.34)
     const wid = len * (0.56 + rand() * 0.20)
     const g = makeFoldedLeafGeo(T, len, wid, 0.24 - frac * 0.12, 0.24)
     e.set(1.20 - frac * 0.40 + (rand() - 0.5) * 0.32, Math.PI / 2 - a + side, (rand() - 0.5) * 0.48, 'YXZ')
     q.setFromEuler(e); p.set(bx, by, bz); s.setScalar(1)
     m4.compose(p, q, s); g.applyMatrix4(m4)

     // Rich multi-tone color layering: darker inside/lower, bright sunlit green on upper outer tips!
     const sunScore = Math.max(0, Math.min(1, frac * 0.48 + sf * 0.42 + (side === 0 ? 0.14 : -0.06) + (rand() - 0.5) * 0.24))
     if (sunScore < 0.35) tmpC.copy(cDeep).lerp(cDark, sunScore / 0.35)
     else if (sunScore < 0.72) tmpC.copy(cDark).lerp(cMid, (sunScore - 0.35) / 0.37)
     else tmpC.copy(cMid).lerp(cLight, (sunScore - 0.72) / 0.28)
     parts.push(colorizeGeo(T, g, tmpC.getHexString()))
    }
   }
  }
 }
 // Crisp vertical leader tuft at top of pine
 for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2
  const g = makeFoldedLeafGeo(T, 1.38, 0.62, 0.12, 0.22)
  e.set(0.32, a, 0, 'YXZ'); q.setFromEuler(e); p.set(0, H - 0.90, 0); s.setScalar(1)
  m4.compose(p, q, s); g.applyMatrix4(m4)
  parts.push(colorizeGeo(T, g, i % 2 ? cLight.getHexString() : cMid.getHexString()))
 }
 return mergeColoredGeos(T, parts)
}

// V4 Grand Wide-Canopy Broadleaf Tree (ZERO blobby spheres! Wide-reaching wooden limbs + ~460 dense crisscrossing
// 3D leaves stacked from deep shaded interior -> rich midtones -> broad sunlit umbrella crown ~1.6x wider!)
export function buildDenseBroadleafGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 23)
 const H = opts.height || 9.4
 const trunkDark = opts.trunkDark || '543828'
 const trunkLight = opts.trunkLight || '825a42'
 const cDark = new T.Color('#' + (opts.leafDark || '2c6a3b'))
 const cLight = new T.Color('#' + (opts.leafLight || '8ed870'))
 const cDeep = cDark.clone().multiplyScalar(0.62)
 const cMid = cDark.clone().lerp(cLight, 0.48)
 const cSun = cLight.clone().lerp(new T.Color('#f4f6a4'), 0.28)
 const parts = []

 // Sculpted trunk with root flare + 8 wide-spreading primary limbs (visible through leaf gaps!)
 const trunk = new T.CylinderGeometry(0.32, 0.60, H * 0.48, 7)
 trunk.translate(0, H * 0.24 - 0.2, 0)
 parts.push(colorizeGeo(T, trunk, trunkDark, trunkLight, 0, H * 0.5))

 // 9 expansive canopy zones reaching ~5.4u radius (10.8u+ wide lush umbrella crown!)
 const boughs = [
  [0.0, H * 0.88, 0.0, 3.45, 2.35, 3.45],
  [2.95, H * 0.64, 1.65, 2.85, 2.05, 2.75],
  [-2.90, H * 0.67, 1.48, 2.90, 2.10, 2.72],
  [0.82, H * 0.62, -2.95, 2.82, 2.00, 2.78],
  [-2.25, H * 0.60, -2.25, 2.65, 1.92, 2.60],
  [2.35, H * 0.82, -1.25, 2.48, 1.88, 2.45],
  [-2.00, H * 0.84, 0.92, 2.42, 1.85, 2.42],
  [0.35, H * 0.58, 2.95, 2.55, 1.85, 2.50],
  [2.75, H * 0.56, -1.85, 2.40, 1.78, 2.38],
 ]
 for (let i = 0; i < boughs.length; i++) {
  const [lx, ly, lz] = boughs[i]
  if (i > 0) {
   const len = Math.hypot(lx, ly - H * 0.38, lz)
   const br = new T.CylinderGeometry(0.085, 0.23, len, 6)
   const dir = new T.Vector3(lx, ly - H * 0.38, lz).normalize()
   br.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir)))
   br.translate(lx * 0.5, H * 0.38 + (ly - H * 0.38) * 0.5, lz * 0.5)
   parts.push(colorizeGeo(T, br, trunkDark, trunkLight, 0, H))
  }
 }

 // Build the ENTIRE expansive canopy exclusively from ~460 dense overlapping 3D V-folded leaf clusters in 3 depth layers!
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 const tmpC = new T.Color()
 const lightDir = new T.Vector3(0.42, 0.78, 0.48).normalize()

 for (let bi = 0; bi < boughs.length; bi++) {
  const [cx, cy, cz, rx, ry, rz] = boughs[bi]
  const count = bi === 0 ? 78 : 48
  for (let j = 0; j < count; j++) {
   // Fibonacci sphere + radial depth stratification (inner dark core -> mid tangle -> wide sunlit outer tips)
   const u = j * 2.39996 + bi * 1.1 + (rand() - 0.5) * 0.35
   const dy = 1 - (j + 0.5) / (count * 0.5)
   const dyClamped = Math.max(-0.85, Math.min(0.98, dy))
   const rr = Math.sqrt(Math.max(0.02, 1 - dyClamped * dyClamped))
   const nx = rr * Math.cos(u), ny = dyClamped, nz = rr * Math.sin(u)

   const layerBand = j % 3 // 0 = inner deep shadow foliage, 1 = mid dense tangle, 2 = outer bright sunlit tips
   const rad = layerBand === 0 ? (0.28 + rand() * 0.34) : layerBand === 1 ? (0.60 + rand() * 0.35) : (0.88 + rand() * 0.36)
   const lx = cx + nx * rx * rad
   const ly = cy + ny * ry * rad
   const lz = cz + nz * rz * rad

   // Larger lush leaves so the huge canopy stays thick, rich, and layered from both close-up and wide aerial views!
   const leafLen = (layerBand === 0 ? 1.88 : layerBand === 1 ? 1.52 : 1.24) * (0.84 + rand() * 0.38)
   const leafWid = leafLen * (0.68 + rand() * 0.24)
   const g = makeFoldedLeafGeo(T, leafLen, leafWid, 0.30 + rand() * 0.20, 0.24)

   const yaw = Math.atan2(nx, nz) + (rand() - 0.5) * 1.15
   const pitch = 0.55 + (1 - ny) * 0.48 + (rand() - 0.5) * 0.65
   const roll = (rand() - 0.5) * 1.4
   e.set(pitch, yaw, roll, 'YXZ')
   q.setFromEuler(e); p.set(lx, ly, lz); s.setScalar(1)
   m4.compose(p, q, s); g.applyMatrix4(m4)

   // Multi-tone painterly foliage shading: dark deep shadows inside & underneath, vibrant sunlit tips up top!
   const sunDot = nx * lightDir.x + ny * lightDir.y + nz * lightDir.z
   const heightFactor = Math.max(0, Math.min(1, (ly - H * 0.40) / (H * 0.65)))
   const tone = Math.max(0, Math.min(1,
    (layerBand === 0 ? 0.14 : layerBand === 1 ? 0.48 : 0.74)
    + sunDot * 0.22 + heightFactor * 0.16 + (rand() - 0.5) * 0.24
   ))
   if (tone < 0.30) tmpC.copy(cDeep).lerp(cDark, tone / 0.30)
   else if (tone < 0.62) tmpC.copy(cDark).lerp(cMid, (tone - 0.30) / 0.32)
   else if (tone < 0.86) tmpC.copy(cMid).lerp(cLight, (tone - 0.62) / 0.24)
   else tmpC.copy(cLight).lerp(cSun, (tone - 0.86) / 0.14)
   parts.push(colorizeGeo(T, g, tmpC.getHexString()))
  }
 }
 return mergeColoredGeos(T, parts)
}

export function buildDensePalmGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 41)
 const H = opts.height || 9.8
 const lean = opts.lean ?? 1.55
 const parts = []
 const segs = 10
 let cx = 0, cy = -0.2
 for (let i = 0; i < segs; i++) {
  const t = i / (segs - 1)
  const rBot = 0.38 - t * 0.18, rTop = 0.35 - t * 0.17
  const sh = H / segs + 0.08
  const g = new T.CylinderGeometry(rTop, rBot, sh, 7)
  const tilt = (0.12 + t * 0.24) * (lean / 1.45)
  g.rotateZ(-tilt)
  g.translate(cx + Math.sin(tilt) * sh * 0.5, cy + sh * 0.5, 0)
  parts.push(colorizeGeo(T, g, i % 2 ? '8c6244' : 'a47856', 'bc8e6a', cy, cy + sh))
  cx += Math.sin(tilt) * (H / segs)
  cy += Math.cos(tilt) * (H / segs)
 }
 for (let c = 0; c < 4; c++) {
  const a = (c / 4) * Math.PI * 2
  const nut = new T.SphereGeometry(0.28, 6, 5)
  nut.translate(cx + Math.cos(a) * 0.34, cy - 0.18, Math.sin(a) * 0.34)
  parts.push(colorizeGeo(T, nut, '68462c', '885e3c', cy - 0.4, cy + 0.1))
 }
 for (let f = 0; f < 15; f++) {
  const a = (f / 15) * Math.PI * 2 + rand() * 0.18
  const len = 4.3 + rand() * 1.05
  const frond = k.leafBladeGeo(len, 1.02, 0.82, 0.07, 6, 0.85)
  frond.rotateZ(-0.14 - (f % 3) * 0.19)
  frond.rotateY(a)
  frond.translate(cx, cy + 0.12, 0)
  parts.push(colorizeGeo(T, frond, '327c40', '9ce06c', cy - 1.5, cy + 1.3))
 }
 return mergeColoredGeos(T, parts)
}

// V4 Wide Lush Layered-Leaf Bush (ZERO blobby spheres! ~175 crisscrossing multi-tone leaves ~1.55x wider!)
export function buildDenseBushGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 5)
 const cDark = new T.Color('#' + (opts.leafDark || '2a663b'))
 const cLight = new T.Color('#' + (opts.leafLight || '84d06c'))
 const cDeep = cDark.clone().multiplyScalar(0.65)
 const cMid = cDark.clone().lerp(cLight, 0.50)
 const flowerHex = opts.flowerHex || null
 const parts = []

 // Inner woody stems
 for (let s = 0; s < 7; s++) {
  const a = (s / 7) * Math.PI * 2 + rand() * 0.4
  const st = new T.CylinderGeometry(0.03, 0.065, 1.35, 5)
  st.rotateZ(-0.52 - rand() * 0.25); st.rotateY(a)
  st.translate(Math.cos(a) * 0.38, 0.46, Math.sin(a) * 0.38)
  parts.push(colorizeGeo(T, st, '583b2a', '7a543e', 0, 1.1))
 }

 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3()
 const tmpC = new T.Color()
 const count = 174
 for (let i = 0; i < count; i++) {
  const a = i * 2.39996 + (rand() - 0.5) * 0.4
  const band = i % 3
  const rad = (band === 0 ? 0.26 + rand() * 0.48 : band === 1 ? 0.68 + rand() * 0.58 : 1.08 + rand() * 0.64)
  const h = (0.18 + rand() * 1.28) * (1.10 - rad * 0.28)
  const lx = Math.cos(a) * rad * 1.24, ly = Math.max(0.08, h), lz = Math.sin(a) * rad * 1.16
  const len = (band === 0 ? 0.88 : 0.68) * (0.82 + rand() * 0.42)
  const g = makeFoldedLeafGeo(T, len, len * 0.68, 0.32, 0.24)
  e.set(0.45 + rand() * 0.85, a + (rand() - 0.5) * 1.0, (rand() - 0.5) * 1.2, 'YXZ')
  q.setFromEuler(e); p.set(lx, ly, lz); sc.setScalar(1)
  m4.compose(p, q, sc); g.applyMatrix4(m4)

  const tone = Math.max(0, Math.min(1, (band === 0 ? 0.15 : band === 1 ? 0.52 : 0.82) + ly * 0.22 + (rand() - 0.5) * 0.28))
  if (tone < 0.34) tmpC.copy(cDeep).lerp(cDark, tone / 0.34)
  else if (tone < 0.68) tmpC.copy(cDark).lerp(cMid, (tone - 0.34) / 0.34)
  else tmpC.copy(cMid).lerp(cLight, (tone - 0.68) / 0.32)
  parts.push(colorizeGeo(T, g, tmpC.getHexString()))
 }
 if (flowerHex) {
  for (let i = 0; i < 10; i++) {
   const a = (i / 10) * Math.PI * 2 + rand() * 0.3
   const r = 0.68 + rand() * 0.85
   const fl = new T.IcosahedronGeometry(0.14, 0)
   fl.translate(Math.cos(a) * r, 0.58 + rand() * 0.72, Math.sin(a) * r)
   parts.push(colorizeGeo(T, fl, flowerHex))
  }
 }
 return mergeColoredGeos(T, parts)
}

export function buildInstancedRockGeo(T, opts = {}) {
 const k = createKit(T)
 const g = k.rockGeo(opts.rx || 1.0, opts.ry || 0.72, opts.rz || 0.9, opts.seed || 3)
 const pos = g.attributes.position, nrm = g.attributes.normal
 const baseC = new T.Color('#' + (opts.rockHex || '82899c'))
 const lightC = new T.Color('#' + (opts.lightHex || 'b2b5c0'))
 const mossC = opts.mossHex ? new T.Color('#' + opts.mossHex) : null
 const col = new Float32Array(pos.count * 3)
 const tmp = new T.Color()
 for (let i = 0; i < pos.count; i++) {
  const y = pos.getY(i), ny = nrm.getY(i)
  const band = 0.5 + 0.5 * Math.sin(y * 7.5 + pos.getX(i) * 2.1)
  tmp.copy(baseC).lerp(lightC, band * 0.55)
  if (mossC && ny > 0.58 && y > 0.05) {
   tmp.lerp(mossC, Math.min(1, (ny - 0.58) * 2.6))
  }
  col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b
 }
 g.setAttribute('color', new T.BufferAttribute(col, 3))
 return g
}

export function buildCactusGeo(T, opts = {}) {
 const parts = []
 const mainH = opts.height || 4.6
 const body = new T.CapsuleGeometry(0.34, mainH - 0.68, 5, 10)
 body.translate(0, mainH / 2 - 0.12, 0)
 parts.push(colorizeGeo(T, body, '3c804a', '6eb86c', 0, mainH))
 const arm1H = new T.CapsuleGeometry(0.22, 0.76, 4, 8)
 arm1H.rotateZ(Math.PI / 2); arm1H.translate(-0.58, mainH * 0.45, 0)
 parts.push(colorizeGeo(T, arm1H, '3c804a', '6eb86c', 0, mainH))
 const arm1V = new T.CapsuleGeometry(0.22, 1.45, 4, 8)
 arm1V.translate(-0.96, mainH * 0.45 + 0.76, 0)
 parts.push(colorizeGeo(T, arm1V, '3c804a', '6eb86c', 0, mainH))
 const arm2H = new T.CapsuleGeometry(0.20, 0.68, 4, 8)
 arm2H.rotateZ(Math.PI / 2); arm2H.translate(0.54, mainH * 0.58, 0.08)
 parts.push(colorizeGeo(T, arm2H, '3c804a', '6eb86c', 0, mainH))
 const arm2V = new T.CapsuleGeometry(0.20, 1.15, 4, 8)
 arm2V.translate(0.88, mainH * 0.58 + 0.62, 0.08)
 parts.push(colorizeGeo(T, arm2V, '3c804a', '6eb86c', 0, mainH))
 return mergeColoredGeos(T, parts)
}
