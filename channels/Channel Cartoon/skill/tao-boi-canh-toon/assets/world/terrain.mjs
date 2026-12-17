// Engine v2: High-Resolution Terrain, Procedural World-Space Micro-Detail Shader (infinite zoom sharpness),
// Spline Carving, Surface Sampling & Atmospheric Sky Dome for 8x-scale Toon World Megasets.
import { createKit } from '../core/toon.mjs'

export const TIME_PRESETS = {
 day: {
  lightDir: [0.44, 0.72, 0.54],
  skyTop: '5ba9ec',
  skyMid: 'c2e4fb',
  skyBot: 'f4efe2',
  fogCol: 'd4eaf8',
  sunCol: 'fff9e2',
  ambientMul: 1.0,
  nightGlow: 0.0,
 },
 sunset: {
  lightDir: [0.84, 0.28, 0.46],
  skyTop: '364272',
  skyMid: 'e2866c',
  skyBot: 'ffd694',
  fogCol: 'f2b898',
  sunCol: 'ffdc94',
  ambientMul: 0.92,
  nightGlow: 0.60,
 },
 night: {
  lightDir: [-0.36, 0.70, -0.60],
  skyTop: '0e1528',
  skyMid: '1b2848',
  skyBot: '2d3c62',
  fogCol: '192440',
  sunCol: 'e2ecff',
  ambientMul: 0.46,
  nightGlow: 1.0,
 },
}

export function createWorldUniforms(T, opts = {}) {
 const p = TIME_PRESETS[opts.timeOfDay || 'day'] || TIME_PRESETS.day
 return {
  uTime: { value: 0 },
  uWind: { value: opts.wind ?? 1.0 },
  uLightDir: { value: new T.Vector3(...p.lightDir).normalize() },
  uFogColor: { value: new T.Color('#' + (opts.fogColor || p.fogCol)) },
  uFogNear: { value: opts.fogNear ?? 320 },
  uFogFar: { value: opts.fogFar ?? 1150 },
  uAmbientMul: { value: p.ambientMul },
  uNightGlow: { value: p.nightGlow },
 }
}

export function applyTimePresetToUniforms(T, u, mode = 'day', customFog) {
 const p = TIME_PRESETS[mode] || TIME_PRESETS.day
 u.uLightDir.value.set(...p.lightDir).normalize()
 u.uFogColor.value.set('#' + (customFog?.[mode] || p.fogCol))
 u.uAmbientMul.value = p.ambientMul
 u.uNightGlow.value = p.nightGlow
 return p
}

export function distToPolyline(x, z, pts) {
 let minD = Infinity, bestT = 0, bestSide = 1, accLen = 0, totalLen = 0
 for (let i = 0; i < pts.length - 1; i++) {
  totalLen += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
 }
 for (let i = 0; i < pts.length - 1; i++) {
  const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1]
  const dx = bx - ax, dz = bz - az
  const lenSq = dx * dx + dz * dz || 1e-6
  const segLen = Math.sqrt(lenSq)
  const proj = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lenSq))
  const px = ax + dx * proj, pz = az + dz * proj
  const d = Math.hypot(x - px, z - pz)
  if (d < minD) {
   minD = d
   bestT = (accLen + proj * segLen) / (totalLen || 1)
   const cross = dx * (z - az) - dz * (x - ax)
   bestSide = cross >= 0 ? 1 : -1
  }
  accLen += segLen
 }
 return { dist: minD, t: bestT, side: bestSide }
}

export function smoothstep(edge0, edge1, x) {
 const t = Math.max(0, Math.min(1, (x - edge0) / ((edge1 - edge0) || 1e-6)))
 return t * t * (3 - 2 * t)
}

export function lerp(a, b, t) { return a + (b - a) * t }

export function mixColor(c1, c2, t) {
 return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]
}

export function hexToLinRGB(T, hex) {
 const c = new T.Color('#' + hex.replace(/^#/, ''))
 return [c.r, c.g, c.b]
}

export function makeSampler(heightFn, metaFn) {
 const eps = 0.45
 return function sample(x, z) {
  const y = heightFn(x, z)
  const hx = heightFn(x + eps, z) - heightFn(x - eps, z)
  const hz = heightFn(x, z + eps) - heightFn(x, z - eps)
  const nx = -hx / (2 * eps), ny = 1, nz = -hz / (2 * eps)
  const len = Math.hypot(nx, ny, nz) || 1
  const out = { y, nx: nx / len, ny: ny / len, nz: nz / len, slope: ny / len }
  if (metaFn) Object.assign(out, metaFn(x, z, out))
  return out
 }
}

// High-Detail Cel-Shaded Terrain Mesh with World-Space Micro-Grain (sand ripples, rock strata, soil/grass flecks)
// Remains crisp & richly textured even when zooming in close to any corner of an 800x800u world!
export function createTerrainMesh(T, opts = {}) {
 const {
  width = 800,
  depth = 800,
  segX = 210,
  segZ = 210,
  heightFn = () => 0,
  colorFn = () => [0.35, 0.62, 0.34],
  worldUniforms,
  offsetX = 0,
  offsetZ = 0,
  grainMode = 0, // 0: grass/rock/soil, 1: desert sand ripples, 2: canyon rock strata
 } = opts

 const geo = new T.PlaneGeometry(width, depth, segX, segZ)
 geo.rotateX(-Math.PI / 2)
 if (offsetX || offsetZ) geo.translate(offsetX, 0, offsetZ)

 const pos = geo.attributes.position
 for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i), z = pos.getZ(i)
  pos.setY(i, heightFn(x, z))
 }
 geo.computeVertexNormals()

 const norm = geo.attributes.normal
 const colors = new Float32Array(pos.count * 3)
 for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
  const slope = Math.max(0, Math.min(1, norm.getY(i)))
  const rgb = colorFn(x, y, z, slope)
  colors[i * 3] = rgb[0]
  colors[i * 3 + 1] = rgb[1]
  colors[i * 3 + 2] = rgb[2]
 }
 geo.setAttribute('color', new T.BufferAttribute(colors, 3))

 const u = worldUniforms || createWorldUniforms(T)
 const mat = new T.ShaderMaterial({
  uniforms: {
   uLightDir: u.uLightDir,
   uFogColor: u.uFogColor,
   uFogNear: u.uFogNear,
   uFogFar: u.uFogFar,
   uAmbientMul: u.uAmbientMul,
   uGrainMode: { value: grainMode },
  },
  vertexShader: `
   attribute vec3 color;
   varying vec3 vColor;
   varying vec3 vNormal;
   varying vec3 vWorldPos;
   varying float vDist;
   void main() {
    vColor = color;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
   }
  `,
  fragmentShader: `
   uniform vec3 uLightDir, uFogColor;
   uniform float uFogNear, uFogFar, uAmbientMul, uGrainMode;
   varying vec3 vColor, vNormal, vWorldPos;
   varying float vDist;

   float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
   }
   float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
   }

   void main() {
    vec3 N = normalize(vNormal);
    float closeFade = 1.0 - smoothstep(45.0, 260.0, vDist);
    float micro = 0.0;
    if (uGrainMode > 1.5) {
     // Canyon horizontal sedimentary strata & fracture lines
     float strata = sin(vWorldPos.y * 1.45 + vnoise(vWorldPos.xz * 0.08) * 3.5) * 0.08;
     float crack = (vnoise(vWorldPos.xz * 0.55) - 0.5) * 0.10;
     micro = (strata + crack) * (0.45 + 0.55 * closeFade);
    } else if (uGrainMode > 0.5) {
     // Desert wind-blown sand ripples crisp up close!
     float rip = sin(vWorldPos.x * 1.9 + vWorldPos.z * 1.2 + vnoise(vWorldPos.xz * 0.14) * 3.0);
     micro = rip * 0.048 * closeFade + (vnoise(vWorldPos.xz * 0.35) - 0.5) * 0.06;
    } else {
     // Rich organic grass/soil/stone grain & moss mottling
     float m1 = vnoise(vWorldPos.xz * 0.22) - 0.5;
     float m2 = vnoise(vWorldPos.xz * 1.35) - 0.5;
     float strata = sin(vWorldPos.y * 1.2) * (1.0 - smoothstep(0.5, 0.85, N.y)) * 0.07;
     micro = m1 * 0.11 + m2 * 0.09 * closeFade + strata;
    }

    vec3 baseC = clamp(vColor * (1.0 + micro), 0.0, 1.0);
    float d = dot(N, normalize(uLightDir)) + micro * 0.35;
    float w = max(0.015, fwidth(d));
    float lit = smoothstep(0.04 - w, 0.04 + w, d);
    float hi = smoothstep(0.75 - w, 0.75 + w, d);
    vec3 shadeCol = baseC * 0.62 + vec3(0.04, 0.03, 0.09);
    vec3 hiCol = mix(baseC, vec3(1.0, 0.98, 0.92), 0.22);
    vec3 col = mix(shadeCol, baseC, lit);
    col = mix(col, hiCol, hi * 0.42);
    col *= uAmbientMul;
    float fogT = clamp((vDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
    fogT = fogT * fogT * (3.0 - 2.0 * fogT);
    col = mix(col, uFogColor, fogT * 0.84);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
   }
  `,
 })

 const mesh = new T.Mesh(geo, mat)
 mesh.name = opts.name || 'Terrain'
 return { mesh, sampler: makeSampler(heightFn), geo, mat }
}

// Large-scale 360° Sky Dome for 8x Megasets (radius up to 1600u)
export function createSkyDome(T, opts = {}) {
 const radius = opts.radius || 1450
 const preset = TIME_PRESETS[opts.timeOfDay || 'day'] || TIME_PRESETS.day
 const uniforms = {
  uTop: { value: new T.Color('#' + preset.skyTop) },
  uMid: { value: new T.Color('#' + preset.skyMid) },
  uBot: { value: new T.Color('#' + preset.skyBot) },
  uSunDir: { value: new T.Vector3(...preset.lightDir).normalize() },
  uSunCol: { value: new T.Color('#' + preset.sunCol) },
  uNight: { value: preset.nightGlow },
 }
 const geo = new T.SphereGeometry(radius, 36, 22)
 const mat = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  uniforms,
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
   uniform vec3 uTop, uMid, uBot, uSunDir, uSunCol;
   uniform float uNight;
   varying vec3 vDir;
   void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y, -0.15, 1.0);
    vec3 sky = mix(uBot, uMid, smoothstep(-0.04, 0.20, h));
    sky = mix(sky, uTop, smoothstep(0.16, 0.76, h));
    float sDot = max(0.0, dot(d, normalize(uSunDir)));
    float halo = pow(sDot, 16.0) * 0.34;
    float disc = smoothstep(0.9958, 0.9980, sDot);
    sky += uSunCol * (halo + disc * 0.88);
    if (uNight > 0.35 && h > 0.06) {
     vec3 cell = floor(d * 210.0);
     float star = fract(sin(dot(cell, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
     if (star > 0.9960) sky += vec3(0.85, 0.92, 1.0) * uNight * smoothstep(0.06, 0.32, h);
    }
    gl_FragColor = vec4(sky, 1.0);
    #include <colorspace_fragment>
   }
  `,
 })
 const mesh = new T.Mesh(geo, mat)
 mesh.name = 'SkyDome'
 mesh.renderOrder = -100
 return {
  mesh,
  setMode(mode) {
   const p = TIME_PRESETS[mode] || TIME_PRESETS.day
   uniforms.uTop.value.set('#' + p.skyTop)
   uniforms.uMid.value.set('#' + p.skyMid)
   uniforms.uBot.value.set('#' + p.skyBot)
   uniforms.uSunDir.value.set(...p.lightDir).normalize()
   uniforms.uSunCol.value.set('#' + p.sunCol)
   uniforms.uNight.value = p.nightGlow
  },
 }
}

export function createHorizonRing(T, opts = {}) {
 const {
  radius = 920,
  height = 165,
  color = '8ca8c4',
  seed = 1,
  worldUniforms,
  peaks = 20,
 } = opts
 const k = createKit(T)
 const segs = 160
 const pos = [], idx = []
 for (let i = 0; i <= segs; i++) {
  const a = (i / segs) * Math.PI * 2
  const cx = Math.cos(a), cz = Math.sin(a)
  const h = height * (0.28 + 0.38 * (0.5 + 0.5 * Math.sin(a * peaks * 0.5 + seed)) + 0.42 * k.ridged3(cx * 3.4 + seed, 0, cz * 3.4 - seed, 4))
  pos.push(cx * radius, -24, cz * radius)
  pos.push(cx * radius, h, cz * radius)
  if (i > 0) {
   const b = i * 2
   idx.push(b - 2, b, b - 1, b - 1, b, b + 1)
  }
 }
 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
 geo.setIndex(idx)
 geo.computeVertexNormals()

 const u = worldUniforms || createWorldUniforms(T)
 const baseC = new T.Color('#' + color)
 const mat = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { uCol: { value: baseC }, uFogColor: u.uFogColor, uAmbientMul: u.uAmbientMul },
  vertexShader: `varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
   uniform vec3 uCol, uFogColor; uniform float uAmbientMul; varying float vY;
   void main(){
    vec3 c = mix(uFogColor, uCol * uAmbientMul, smoothstep(-10.0, ${height.toFixed(1)}, vY) * 0.62);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
   }
  `,
 })
 const m = new T.Mesh(geo, mat)
 m.name = 'HorizonRing'
 return m
}

// Procedural Urban Road & Sidewalk Shader (Asphalt grain + lane wear / Cobblestone blocks / Paving slab grid!)
// Works on both regular Mesh and InstancedMesh, stays razor sharp even at 10cm close-up zoom!
export function createUrbanSurfaceMat(T, opts = {}) {
 const u = opts.worldUniforms || createWorldUniforms(T)
 const mode = opts.mode || 0 // 0: NY Asphalt Road, 1: London Cobblestone Road, 2: Tiled Sidewalk Paving
 const baseC = new T.Color('#' + (opts.color || (mode === 2 ? 'dcd7d0' : mode === 1 ? '5a6070' : '464b5c')))
 return new T.ShaderMaterial({
  uniforms: {
   uLightDir: u.uLightDir,
   uFogColor: u.uFogColor,
   uFogNear: u.uFogNear,
   uFogFar: u.uFogFar,
   uAmbientMul: u.uAmbientMul,
   uBase: { value: baseC },
   uMode: { value: mode },
  },
  vertexShader: `
   varying vec3 vNormal, vWorldPos;
   varying float vDist;
   void main() {
    vec4 lp = vec4(position, 1.0);
    vec3 nrm = normal;
    #ifdef USE_INSTANCING
     lp = instanceMatrix * lp;
     nrm = normalize(mat3(instanceMatrix) * nrm);
    #endif
    vec4 wp = modelMatrix * lp;
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * nrm);
    vec4 mv = viewMatrix * wp;
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
   }
  `,
  fragmentShader: `
   uniform vec3 uLightDir, uFogColor, uBase;
   uniform float uFogNear, uFogFar, uAmbientMul, uMode;
   varying vec3 vNormal, vWorldPos;
   varying float vDist;

   float h21(vec2 p){ p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.5); return fract(p.x * p.y); }
   float vn(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y);
   }

   void main() {
    vec3 N = normalize(vNormal);
    float near = 1.0 - smoothstep(45.0, 220.0, vDist);
    vec3 col = uBase;

    if (uMode > 1.5) {
     // Mode 2: Sidewalk Concrete Paving Slabs (2.0u x 2.0u grid + subtle stone variation + beveled curb!)
     if (N.y > 0.7) {
      vec2 g = vWorldPos.xz * 0.52;
      vec2 cell = floor(g), f = fract(g);
      float seam = step(0.955, f.x) + step(0.955, f.y) + step(f.x, 0.02) + step(f.y, 0.02);
      float tileShade = (h21(cell) - 0.5) * 0.09 + (vn(vWorldPos.xz * 1.4) - 0.5) * 0.07;
      col *= (1.0 + tileShade * (0.45 + 0.55 * near));
      col = mix(col, col * 0.76, clamp(seam, 0.0, 1.0) * (0.35 + 0.55 * near));
     } else {
      // Granite curb edge slightly darker
      col *= 0.86;
     }
    } else if (uMode > 0.5) {
     // Mode 1: London Historic Cobblestone Setts (staggered stone bricks + mortar grooves!)
     vec2 p = vWorldPos.xz * vec2(1.15, 0.72);
     float row = floor(p.y);
     p.x += mod(row, 2.0) * 0.5;
     vec2 id = floor(p), f = fract(p);
     float mortar = step(0.89, f.x) + step(0.86, f.y);
     float tone = (h21(id) - 0.5) * 0.16 + (vn(vWorldPos.xz * 0.16) - 0.5) * 0.09;
     col *= (1.0 + tone * (0.4 + 0.6 * near));
     col = mix(col, col * 0.68, clamp(mortar, 0.0, 1.0) * (0.22 + 0.65 * near));
    } else {
     // Mode 0: Detailed NY Asphalt (fine aggregate speckle, subtle tire wear tracks & tar seams!)
     float speck = (vn(vWorldPos.xz * 2.8) - 0.5) * 0.11 * near + (vn(vWorldPos.xz * 0.28) - 0.5) * 0.10;
     float tar = smoothstep(0.985, 0.996, abs(sin(vWorldPos.x * 0.16 + vn(vWorldPos.xz * 0.1) * 1.5)));
     col *= (1.0 + speck);
     col = mix(col, col * 0.72, tar * 0.5 * near);
    }

    float d = dot(N, normalize(uLightDir));
    float lit = smoothstep(0.02, 0.08, d);
    col = mix(col * 0.64 + vec3(0.03, 0.03, 0.07), col, lit);
    col *= uAmbientMul;
    float fogT = clamp((vDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
    col = mix(col, uFogColor, fogT * fogT * 0.84);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
   }
  `,
 })
}
