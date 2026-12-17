// Stylized Toon Ocean, Spline River & Pond Water Shaders (animated waves, foam bands & flow streaks).
import { createWorldUniforms } from './terrain.mjs'

// Animated Ocean Surface with depth gradient, moving stylized foam ripples & shoreline surf
export function createOceanSurface(T, opts = {}) {
 const {
  width = 760,
  depth = 760,
  y = 0,
  segX = 96,
  segZ = 96,
  shoreZFn = null, // optional (x) => shoreline Z where foam intensifies
  worldUniforms,
  shallowHex = '5ed8d4',
  midHex = '2f9ec8',
  deepHex = '1c6096',
  foamHex = 'f4fbff',
 } = opts

 const geo = new T.PlaneGeometry(width, depth, segX, segZ)
 geo.rotateX(-Math.PI / 2)
 const pos = geo.attributes.position
 const shoreDist = new Float32Array(pos.count)
 for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i), z = pos.getZ(i)
  shoreDist[i] = shoreZFn ? Math.max(0, z - shoreZFn(x)) : 40.0
 }
 geo.setAttribute('aShore', new T.BufferAttribute(shoreDist, 1))

 const u = worldUniforms || createWorldUniforms(T)
 const mat = new T.ShaderMaterial({
  side: T.DoubleSide,
  transparent: true,
  depthWrite: true,
  uniforms: {
   uTime: u.uTime,
   uFogColor: u.uFogColor,
   uFogNear: u.uFogNear,
   uFogFar: u.uFogFar,
   uAmbientMul: u.uAmbientMul,
   uShallow: { value: new T.Color('#' + shallowHex) },
   uMid: { value: new T.Color('#' + midHex) },
   uDeep: { value: new T.Color('#' + deepHex) },
   uFoam: { value: new T.Color('#' + foamHex) },
  },
  vertexShader: `
   attribute float aShore;
   uniform float uTime;
   varying float vShore, vWave, vDist;
   varying vec2 vXZ;
   void main() {
    vec3 p = position;
    float w1 = sin(p.x * 0.09 + p.z * 0.14 - uTime * 1.9) * 0.24;
    float w2 = cos(p.x * 0.17 - p.z * 0.08 + uTime * 1.4) * 0.14;
    float nearCalm = smoothstep(0.0, 12.0, aShore);
    p.y += (w1 + w2) * (0.28 + 0.72 * nearCalm);
    vWave = w1 + w2;
    vShore = aShore;
    vXZ = p.xz;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
   }
  `,
  fragmentShader: `
   uniform float uTime, uFogNear, uFogFar, uAmbientMul;
   uniform vec3 uFogColor, uShallow, uMid, uDeep, uFoam;
   varying float vShore, vWave, vDist;
   varying vec2 vXZ;
   void main() {
    float band1 = smoothstep(8.0, 28.0, vShore);
    float band2 = smoothstep(32.0, 95.0, vShore);
    vec3 col = mix(uShallow, uMid, band1);
    col = mix(col, uDeep, band2);
    // Stylized anime horizontal sunlit wave streaks (organic, never uniform dots)
    float wA = sin(vXZ.y * 0.62 + sin(vXZ.x * 0.075 + uTime * 0.35) * 2.6 - uTime * 1.55);
    float wB = sin(vXZ.x * 0.11 - vXZ.y * 0.28 + uTime * 0.9);
    float streak = smoothstep(0.82, 0.94, wA * 0.65 + wB * 0.35);
    col = mix(col, uFoam, streak * 0.34);
    // Shoreline breaking foam lines
    float surf = sin(vShore * 0.82 + uTime * 2.4 + sin(vXZ.x * 0.12) * 1.8);
    float shoreFoam = smoothstep(0.55, 0.75, surf) * (1.0 - smoothstep(1.0, 13.0, vShore));
    float edgeFoam = 1.0 - smoothstep(0.0, 2.2, vShore);
    col = mix(col, uFoam, clamp(shoreFoam * 0.85 + edgeFoam * 0.92, 0.0, 1.0));
    col *= uAmbientMul;
    float fogT = clamp((vDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
    col = mix(col, uFogColor, fogT * fogT * 0.88);
    gl_FragColor = vec4(col, 0.94);
    #include <colorspace_fragment>
   }
  `,
 })
 const mesh = new T.Mesh(geo, mat)
 mesh.position.y = y
 mesh.name = 'OceanSurface'
 return mesh
}

// Ribbon River Surface following a 2D polyline spline with flowing cel streaks & bank foam
export function createSplineRiver(T, opts = {}) {
 const {
  points = [[0, -180], [0, 180]],
  widthFn = () => 44,
  y = 0,
  worldUniforms,
  shallowHex = '68d4cc',
  deepHex = '348cb8',
  foamHex = 'f2fbff',
 } = opts

 // Resample spline smoothly
 const curvePts = points.map(([x, z]) => new T.Vector3(x, y, z))
 const curve = new T.CatmullRomCurve3(curvePts)
 const segsL = opts.segsL || 140
 const segsW = opts.segsW || 16
 const pos = [], uv = [], idx = []

 for (let i = 0; i <= segsL; i++) {
  const t = i / segsL
  const p = curve.getPoint(t)
  const tan = curve.getTangent(t)
  const sideX = -tan.z, sideZ = tan.x
  const sLen = Math.hypot(sideX, sideZ) || 1
  const nx = sideX / sLen, nz = sideZ / sLen
  const halfW = widthFn(t, p.x, p.z) * 0.5
  for (let j = 0; j <= segsW; j++) {
   const u = j / segsW // 0..1 across river
   const off = (u - 0.5) * 2 * halfW
   pos.push(p.x + nx * off, y, p.z + nz * off)
   uv.push(u, t * 24.0)
   if (i > 0 && j > 0) {
    const k = i * (segsW + 1) + j
    const a = k - segsW - 2, b = k - segsW - 1, c = k - 1, d = k
    idx.push(a, b, c, b, d, c)
   }
  }
 }

 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
 geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
 geo.setIndex(idx)
 geo.computeVertexNormals()

 const u = worldUniforms || createWorldUniforms(T)
 const mat = new T.ShaderMaterial({
  side: T.DoubleSide,
  transparent: true,
  depthWrite: true,
  uniforms: {
   uTime: u.uTime,
   uFogColor: u.uFogColor,
   uFogNear: u.uFogNear,
   uFogFar: u.uFogFar,
   uAmbientMul: u.uAmbientMul,
   uShallow: { value: new T.Color('#' + shallowHex) },
   uDeep: { value: new T.Color('#' + deepHex) },
   uFoam: { value: new T.Color('#' + foamHex) },
  },
  vertexShader: `
   uniform float uTime;
   varying vec2 vUv;
   varying float vDist;
   void main() {
    vUv = uv;
    vec3 p = position;
    float edge = min(uv.x, 1.0 - uv.x);
    p.y += sin(uv.y * 2.4 - uTime * 2.5 + uv.x * 6.0) * 0.08 * smoothstep(0.0, 0.25, edge);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
   }
  `,
  fragmentShader: `
   uniform float uTime, uFogNear, uFogFar, uAmbientMul;
   uniform vec3 uFogColor, uShallow, uDeep, uFoam;
   varying vec2 vUv;
   varying float vDist;
   void main() {
    float edge = min(vUv.x, 1.0 - vUv.x) * 2.0; // 0 at bank, 1 at center
    vec3 col = mix(uShallow, uDeep, smoothstep(0.08, 0.55, edge));
    // Slender elongated flowing current ribbons along river direction
    float s1 = sin(vUv.x * 42.0 + sin(vUv.y * 1.1 - uTime * 1.6) * 1.2) * (0.5 + 0.5 * sin(vUv.y * 0.9 - uTime * 2.2 + vUv.x * 5.0));
    float streak = smoothstep(0.84, 0.94, s1) * smoothstep(0.14, 0.36, edge);
    col = mix(col, uFoam, streak * 0.38);
    // Gentle bank foam ripple
    float bankWav = sin(vUv.y * 4.0 - uTime * 2.2) * 0.025;
    float bankFoam = 1.0 - smoothstep(0.02, 0.09 + bankWav, edge);
    col = mix(col, uFoam, bankFoam * 0.78);
    col *= uAmbientMul;
    float fogT = clamp((vDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
    col = mix(col, uFogColor, fogT * fogT * 0.86);
    gl_FragColor = vec4(col, 0.92);
    #include <colorspace_fragment>
   }
  `,
 })
 const mesh = new T.Mesh(geo, mat)
 mesh.name = 'SplineRiver'
 return { mesh, curve }
}
