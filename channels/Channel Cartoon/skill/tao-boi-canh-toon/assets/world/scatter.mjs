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
 const doubleSide = opts.doubleSide ?? false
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

// V2 Multi-tier Sculpted Pine Tree (root buttresses + 10 scalloped drooping bough layers!)
export function buildDensePineGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 11)
 const H = opts.height || 11.2
 const tiers = opts.tiers || 10
 const baseLeaf = opts.leafDark || '25563e'
 const topLeaf = opts.leafLight || '5ca668'
 const parts = []
 const trunk = new T.CylinderGeometry(0.11, 0.44, H * 0.86, 7)
 trunk.translate(0, H * 0.43 - 0.22, 0)
 parts.push(colorizeGeo(T, trunk, '4e3426', '78503c', 0, H * 0.86))
 for (let t = 0; t < tiers; t++) {
  const frac = t / (tiers - 1)
  const y = 1.6 + frac * (H - 2.1)
  const rad = (2.85 - frac * 2.28) * (0.90 + rand() * 0.20)
  const th = 1.85 - frac * 0.88
  const c = new T.ConeGeometry(rad, th, 10, 2, false)
  const p = c.attributes.position
  for (let i = 0; i < p.count; i++) {
   const py = p.getY(i), px = p.getX(i), pz = p.getZ(i)
   if (py < 0) {
    const ang = Math.atan2(pz, px)
    const sag = 0.22 * Math.sin(ang * 5 + t * 1.9)
    p.setY(i, py - Math.abs(sag) * rad * 0.28)
    p.setX(i, px * (1 + 0.14 * Math.cos(ang * 5 + t)))
    p.setZ(i, pz * (1 + 0.14 * Math.cos(ang * 5 + t)))
   }
  }
  c.computeVertexNormals()
  c.rotateY(t * 0.72 + rand() * 0.5)
  c.translate(0, y, 0)
  parts.push(colorizeGeo(T, c, baseLeaf, topLeaf, y - th * 0.5, y + th * 0.6))
 }
 return mergeColoredGeos(T, parts)
}

// V2 Realistic Multi-Branch Broadleaf Tree (flared trunk + 5 forks + 9 organic foliage clusters!)
export function buildDenseBroadleafGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 23)
 const H = opts.height || 8.6
 const trunkDark = opts.trunkDark || '583b2c'
 const trunkLight = opts.trunkLight || '825a42'
 const leafDark = opts.leafDark || '347844'
 const leafLight = opts.leafLight || '8ad674'
 const parts = []

 const trunk = new T.CylinderGeometry(0.28, 0.52, H * 0.46, 7)
 trunk.translate(0, H * 0.23 - 0.2, 0)
 parts.push(colorizeGeo(T, trunk, trunkDark, trunkLight, 0, H * 0.5))

 const lobes = [
  [0, H * 0.78, 0, 2.55, 1.92, 2.55],
  [1.65, H * 0.64, 0.92, 1.85, 1.48, 1.82],
  [-1.62, H * 0.66, 0.80, 1.88, 1.52, 1.75],
  [0.45, H * 0.62, -1.65, 1.82, 1.44, 1.80],
  [-1.15, H * 0.60, -1.25, 1.65, 1.35, 1.65],
  [1.15, H * 0.82, -0.55, 1.55, 1.32, 1.55],
  [-0.95, H * 0.84, 0.45, 1.52, 1.30, 1.52],
  [0.25, H * 0.94, 0.15, 1.48, 1.20, 1.48],
 ]
 for (let i = 0; i < lobes.length; i++) {
  const [lx, ly, lz, rx, ry, rz] = lobes[i]
  if (i > 0 && i < 5) {
   const br = new T.CylinderGeometry(0.10, 0.22, 2.6, 6)
   br.rotateZ(lx > 0 ? -0.56 : 0.56)
   br.rotateX(lz > 0 ? 0.38 : -0.38)
   br.translate(lx * 0.45, H * 0.45, lz * 0.45)
   parts.push(colorizeGeo(T, br, trunkDark, trunkLight, 0, H))
  }
  const g = k.foliageClusterGeo(rx * (0.92 + rand() * 0.16), ry, rz, (opts.seed || 23) + i * 7)
  g.translate(lx, ly, lz)
  parts.push(colorizeGeo(T, g, leafDark, leafLight, H * 0.42, H * 1.02))
 }
 return mergeColoredGeos(T, parts)
}

export function buildDensePalmGeo(T, opts = {}) {
 const k = createKit(T)
 const rand = k.rng(opts.seed || 41)
 const H = opts.height || 9.4
 const lean = opts.lean ?? 1.55
 const parts = []
 const segs = 10
 let cx = 0, cy = -0.2
 for (let i = 0; i < segs; i++) {
  const t = i / (segs - 1)
  const rBot = 0.36 - t * 0.17, rTop = 0.33 - t * 0.16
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
  const nut = new T.SphereGeometry(0.25, 6, 5)
  nut.translate(cx + Math.cos(a) * 0.30, cy - 0.16, Math.sin(a) * 0.30)
  parts.push(colorizeGeo(T, nut, '68462c', '885e3c', cy - 0.4, cy + 0.1))
 }
 for (let f = 0; f < 12; f++) {
  const a = (f / 12) * Math.PI * 2 + rand() * 0.18
  const len = 3.1 + rand() * 0.72
  const frond = k.leafBladeGeo(len, 0.76, 0.78, 0.06, 6, 0.85)
  frond.rotateZ(-0.18 - (f % 2) * 0.26)
  frond.rotateY(a)
  frond.translate(cx, cy + 0.08, 0)
  parts.push(colorizeGeo(T, frond, '388444', '96d868', cy - 1.3, cy + 1.1))
 }
 return mergeColoredGeos(T, parts)
}

export function buildDenseBushGeo(T, opts = {}) {
 const k = createKit(T)
 const leafDark = opts.leafDark || '347644'
 const leafLight = opts.leafLight || '7cc86a'
 const flowerHex = opts.flowerHex || null
 const parts = []
 const lobes = [[0, 0.58, 0, 0.94, 0.70, 0.94], [0.62, 0.42, 0.38, 0.62, 0.48, 0.60], [-0.58, 0.44, -0.28, 0.66, 0.50, 0.62], [0.16, 0.40, -0.62, 0.58, 0.46, 0.58]]
 lobes.forEach(([x, y, z, rx, ry, rz], i) => {
  const g = k.foliageClusterGeo(rx, ry, rz, (opts.seed || 5) + i * 11)
  g.translate(x, y, z)
  parts.push(colorizeGeo(T, g, leafDark, leafLight, 0, 1.3))
 })
 if (flowerHex) {
  for (let i = 0; i < 6; i++) {
   const a = (i / 6) * Math.PI * 2
   const fl = new T.IcosahedronGeometry(0.11, 0)
   fl.translate(Math.cos(a) * 0.68, 0.75 + (i % 2) * 0.18, Math.sin(a) * 0.68)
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
