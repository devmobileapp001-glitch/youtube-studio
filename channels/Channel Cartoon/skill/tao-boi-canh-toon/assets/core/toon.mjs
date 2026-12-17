// Core Three.js Toon Shading, Soft Daylight Pastel Palette & Organic Sculpting Kit for tao-boi-canh-toon.
// Harmonized with tao-nhan-vat-toon (Bo, Cleo, PantheonIF Crowd 60): soft pastel daylight palette,
// crisp 3-step cel shading + refined deep plum-slate ink outline (#2f2840).
// Scale convention: 1 unit = 1 toon unit (Bo = 2.76 units ~ 1.70m, 1m ~ 1.62 units).

export const DEFAULT_INK = '2f2840'
export const LIGHT_DIR = '.42,.74,.52'

export function createKit(T, options = {}) {
 const ink = options.ink || DEFAULT_INK
 const inkOn = options.inkOn !== false
 const pastelAmt = options.pastel ?? 1.0
 const matCache = {}
 const edgeCache = {}
 const V = (...a) => new T.Vector3(...a)
 const C = h => new T.Color('#' + h.replace(/^#/, ''))
 const pi = Math.PI

 // Deterministic 3D value noise, fBm & ridged multifractal for organic sculpting
 function hash3(ix, iy, iz) {
  let n = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453123
  return n - Math.floor(n)
 }
 function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  const fx = x - ix, fy = y - iy, fz = z - iz
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz)
  const n000 = hash3(ix, iy, iz), n100 = hash3(ix + 1, iy, iz)
  const n010 = hash3(ix, iy + 1, iz), n110 = hash3(ix + 1, iy + 1, iz)
  const n001 = hash3(ix, iy, iz + 1), n101 = hash3(ix + 1, iy, iz + 1)
  const n011 = hash3(ix, iy + 1, iz + 1), n111 = hash3(ix + 1, iy + 1, iz + 1)
  const nx00 = n000 + (n100 - n000) * ux, nx10 = n010 + (n110 - n010) * ux
  const nx01 = n001 + (n101 - n001) * ux, nx11 = n011 + (n111 - n011) * ux
  const nxy0 = nx00 + (nx10 - nx00) * uy, nxy1 = nx01 + (nx11 - nx01) * uy
  return nxy0 + (nxy1 - nxy0) * uz
 }
 function fbm3(x, y, z, oct = 3) {
  let v = 0, a = .5, f = 1
  for (let i = 0; i < oct; i++) { v += a * (noise3(x * f, y * f, z * f) * 2 - 1); f *= 2.03; a *= .5 }
  return v
 }
 function ridged3(x, y, z, oct = 4) {
  let v = 0, a = .55, f = 1, w = 1
  for (let i = 0; i < oct; i++) {
   let n = 1 - Math.abs(noise3(x * f, y * f, z * f) * 2 - 1)
   n = n * n * w
   w = Math.min(1, Math.max(.15, n * 1.6))
   v += n * a; f *= 2.08; a *= .48
  }
  return v
 }

 // Soft daylight pastel harmonizer: calms high saturation & adds a gentle warm ivory daylight veil
 function soften(hex, isShade = false) {
  const col = C(hex)
  if (pastelAmt <= 0) return col
  col.convertLinearToSRGB()
  const lum = col.r * .299 + col.g * .587 + col.b * .114
  const sat = isShade ? .76 : .72
  const veil = (isShade ? .16 : .24) * pastelAmt
  const target = isShade ? [.90, .87, .96] : [.99, .965, .935]
  col.setRGB(
   (lum + (col.r - lum) * sat) * (1 - veil) + target[0] * veil,
   (lum + (col.g - lum) * sat) * (1 - veil) + target[1] * veil,
   (lum + (col.b - lum) * sat) * (1 - veil) + target[2] * veil
  )
  return col.convertSRGBToLinear()
 }

 function toon(base, shade, hi = base, extra = {}) {
  const raw = extra.raw ? 1 : 0
  const key = `${base}_${shade}_${hi}_${extra.opacity ?? 1}_${extra.side ?? 0}_${raw}_${pastelAmt}`
  if (matCache[key]) return matCache[key]
  const transparent = extra.opacity !== undefined && extra.opacity < 1
  const bCol = raw ? C(base) : soften(base, false)
  const sCol = raw ? C(shade) : soften(shade, true)
  const hCol = raw ? C(hi) : soften(hi, false).lerp(C('fffdf8'), .18)
  const mat = new T.ShaderMaterial({
   transparent,
   depthWrite: extra.depthWrite ?? !transparent,
   side: extra.side ?? T.FrontSide,
   uniforms: {
    base: { value: bCol },
    shade: { value: sCol },
    hi: { value: hCol },
    alpha: { value: extra.opacity ?? 1 },
   },
   vertexShader: `varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader: `varying vec3 n;uniform vec3 base,shade,hi;uniform float alpha;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float d=dot(N,normalize(vec3(${LIGHT_DIR})));float w=max(.008,fwidth(d));vec3 c=mix(shade,base,smoothstep(.02-w,.02+w,d));c=mix(c,hi,smoothstep(.84-w,.84+w,d));gl_FragColor=vec4(c,alpha);
#include <colorspace_fragment>
}`,
  })
  matCache[key] = mat
  return mat
 }

 function tone(hex, shadeMul = .68, hiMix = .30, extra = {}) {
  const b = C(hex)
  const s = b.clone().multiplyScalar(shadeMul).lerp(C('3c325e'), .20)
  const h = b.clone().lerp(C('fffbf4'), hiMix)
  return toon(b.getHexString(), s.getHexString(), h.getHexString(), extra)
 }

 function basic(hex, opacity = 1, raw = false, side = T.FrontSide) {
  const key = `b_${hex}_${opacity}_${raw}_${side}`
  return (matCache[key] ??= new T.MeshBasicMaterial({
   color: raw ? C(hex) : soften(hex, false),
   transparent: opacity < 1,
   opacity,
   depthWrite: opacity >= 1,
   side,
  }))
 }

 function edgeMat(w) {
  const k = `${w}_${ink}`
  return (edgeCache[k] ??= new T.ShaderMaterial({
   side: T.BackSide,
   uniforms: { w: { value: w * .85 }, col: { value: C(ink) } },
   vertexShader: `uniform float w;void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,
   fragmentShader: `uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`,
  }))
 }

 function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
 }
 const group = (parent, x = 0, y = 0, z = 0) => put(parent, new T.Group(), x, y, z)

 function mesh(parent, geo, mat, w = .020) {
  const m = put(parent, new T.Mesh(geo, mat))
  if (inkOn && w > 0) {
   const e = put(m, new T.Mesh(geo, edgeMat(w)))
   e.userData.edge = true
  }
  return m
 }

 function box(parent, x, y, z, sx, sy, sz, mat, w = .018) {
  const m = mesh(parent, new T.BoxGeometry(sx, sy, sz), mat, w)
  m.position.set(x, y, z)
  return m
 }

 // Soft-bevelled rounded 3D block
 function roundBox(parent, x, y, z, sx, sy, sz, r = .08, mat, w = .018) {
  const rr = Math.min(r, sx * .42, sy * .42, sz * .42)
  const sh = new T.Shape()
  const hw = sx / 2 - rr, hh = sy / 2 - rr
  sh.moveTo(-hw, -hh - rr)
  sh.lineTo(hw, -hh - rr)
  sh.quadraticCurveTo(hw + rr, -hh - rr, hw + rr, -hh)
  sh.lineTo(hw + rr, hh)
  sh.quadraticCurveTo(hw + rr, hh + rr, hw, hh + rr)
  sh.lineTo(-hw, hh + rr)
  sh.quadraticCurveTo(-hw - rr, hh + rr, -hw - rr, hh)
  sh.lineTo(-hw - rr, -hh)
  sh.quadraticCurveTo(-hw - rr, -hh - rr, -hw, -hh - rr)
  const depth = Math.max(.01, sz - rr * 2)
  const g = new T.ExtrudeGeometry(sh, {
   depth,
   bevelEnabled: true,
   bevelThickness: rr,
   bevelSize: rr,
   bevelSegments: 2,
   curveSegments: 4,
  })
  g.translate(0, 0, -depth / 2)
  g.computeVertexNormals()
  const m = mesh(parent, g, mat, w)
  m.position.set(x, y, z)
  return m
 }

 function ball(parent, x, y, z, rx, ry = rx, rz = rx, mat, w = .020, seg = 16) {
  const g = new T.SphereGeometry(1, seg, Math.max(10, (seg * .7) | 0))
  g.scale(rx, ry, rz)
  const m = mesh(parent, g, mat, w)
  m.position.set(x, y, z)
  return m
 }

 function cyl(parent, x, y, z, rt, rb, h, mat, w = .018, seg = 16, sx = 1, sz = 1) {
  const g = new T.CylinderGeometry(rt, rb, h, seg, 1)
  if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz)
  const m = mesh(parent, g, mat, w)
  m.position.set(x, y, z)
  return m
 }

 function cone(parent, x, y, z, r, h, mat, w = .020, seg = 14) {
  const m = mesh(parent, new T.ConeGeometry(r, h, seg), mat, w)
  m.position.set(x, y, z)
  return m
 }

 function torus(parent, x, y, z, R, r, mat, w = .015, seg = 18, arc = pi * 2) {
  const m = mesh(parent, new T.TorusGeometry(R, r, 8, seg, arc), mat, w)
  m.position.set(x, y, z)
  return m
 }

 function tube(parent, pts, rad, mat, w = .013, seg = 14) {
  const curve = new T.CatmullRomCurve3(pts.map(p => V(...p)))
  return mesh(parent, new T.TubeGeometry(curve, seg, rad, 8), mat, w)
 }

 // Diagonal anime glass specular reflection strip helper
 function glassShine(parent, x, y, z, w, h, rotY = 0) {
  const g = group(parent, x, y, z); g.rotation.y = rotY
  const shineM = basic('ffffff', .52, true, T.DoubleSide)
  const s1 = box(g, -w * .14, h * .04, .01, w * .16, h * .82, .008, shineM, 0)
  s1.rotation.z = -.32
  const s2 = box(g, w * .10, -h * .02, .01, w * .07, h * .65, .008, shineM, 0)
  s2.rotation.z = -.32
  return g
 }

 function branch(parent, pts, r0, r1, mat, w = .020, steps = 12, radial = 10) {
  const curve = new T.CatmullRomCurve3(pts.map(p => V(...p)))
  const fluted=r0>.23 && r1<.25
  if(fluted){steps=40;radial=56}
  const frames=curve.computeFrenetFrames(steps,false)
  const g = new T.BufferGeometry(), v = [], ix = []
  for (let j = 0; j <= steps; j++) {
   const t = j / steps
   const p = curve.getPoint(t)
   const side=frames.normals[j],out=frames.binormals[j].clone().negate()
   const r = r0 + (r1 - r0) * Math.pow(t, .85)
   for (let i = 0; i <= radial; i++) {
    const a = (i / radial) * 2 * pi
    const grain=fluted?1+.032*Math.sin(15*a+2*t)+.024*Math.sin(22*a-4*t)+.09*Math.cos(6*a+t)*(1-t)**3:1
    const q=p.clone().addScaledVector(side,r*grain*Math.cos(a)).addScaledVector(out,r*grain*Math.sin(a))
    v.push(q.x, q.y, q.z)
    if (j > 0 && i > 0) {
     const k = j * (radial + 1) + i
     ix.push(k - radial - 2, k - 1, k - radial - 1, k - radial - 1, k - 1, k)
    }
   }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return mesh(parent, g, mat, w)
 }

 // Merge multiple BufferGeometries into one fast non-indexed BufferGeometry with normalized normals
 function mergeGeos(geos) {
  const clean = []
  let totalVerts = 0
  for (const src of geos) {
   if (!src) continue
   const g = src.index ? src.toNonIndexed() : src
   if (!g.attributes.normal) g.computeVertexNormals()
   clean.push(g)
   totalVerts += g.attributes.position.count
   if (src.index) src.dispose()
  }
  const pos = new Float32Array(totalVerts * 3)
  const nor = new Float32Array(totalVerts * 3)
  let off = 0
  for (const g of clean) {
   pos.set(g.attributes.position.array, off)
   const na = g.attributes.normal.array
   for (let i = 0; i < na.length; i += 3) {
    const x = na[i], y = na[i + 1], z = na[i + 2]
    const l = Math.hypot(x, y, z) || 1
    nor[off + i] = x / l; nor[off + i + 1] = y / l; nor[off + i + 2] = z / l
   }
   off += g.attributes.position.count * 3
   g.dispose()
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.BufferAttribute(nor, 3))
  return out
 }

 // Sculpted arched, V-creased organic leaf or grass blade (starts at origin, grows along +Y, arches toward +Z)
 function leafBladeGeo(len = .45, wid = .18, arch = .14, fold = .04, segs = 5, taperPow = .75) {
  const v = [], ix = []
  for (let j = 0; j <= segs; j++) {
   const t = j / segs
   // Natural leaf width envelope: narrow base, broad middle, graceful pointed tip
   const env = Math.sin(Math.pow(t, taperPow) * pi) * (1 - .12 * t)
   const w = wid * .5 * Math.max(t === segs ? 0 : .04, env)
   const y = len * (t - .16 * arch * t * t)
   const z = arch * len * t * t * 1.15
   const f = fold * env
   // 3 vertices across: left edge, midrib center, right edge (creates crisp 3D V-crease!)
   v.push(-w, y, z + f, 0, y, z - f * .35, w, y, z + f)
   if (j > 0) {
    const r0 = (j - 1) * 3, r1 = j * 3
    ix.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1, r0 + 1, r1 + 1, r0 + 2, r0 + 2, r1 + 1, r1 + 2)
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
 }

 // Sculpted cupped flower petal (starts at origin, extends along +Z/+Y with natural bowl curve)
 function petalGeo(len = .28, wid = .18, cup = .05, segs = 4) {
  const v = [], ix = []
  for (let j = 0; j <= segs; j++) {
   const t = j / segs
   const env = Math.sin(Math.pow(t, .72) * pi)
   const w = wid * .5 * (t === 0 ? .18 : t === segs ? .02 : env)
   const z = len * t
   const y = cup * Math.sin(t * pi) * 1.2 + len * .22 * t * t
   const edgeLift = cup * .85 * env
   v.push(-w, y + edgeLift, z, 0, y, z, w, y + edgeLift, z)
   if (j > 0) {
    const r0 = (j - 1) * 3, r1 = j * 3
    ix.push(r0, r0 + 1, r1, r0 + 1, r1 + 1, r1, r0 + 1, r0 + 2, r1 + 1, r0 + 2, r1 + 2, r1 + 1)
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
 }

 // Palmate 5-lobed maple leaf geometry (organic jagged maple silhouette with slight curl)
 function mapleLeafGeo(sz = .34) {
  const sh = new T.Shape()
  const pts = [
   [0, 0], [-.22, .12], [-.52, .08], [-.38, .32], [-.56, .52], [-.24, .54],
   [-.30, .82], [-.12, .74], [0, 1.0], [.12, .74], [.30, .82], [.24, .54],
   [.56, .52], [.38, .32], [.52, .08], [.22, .12],
  ]
  sh.moveTo(pts[0][0] * sz, pts[0][1] * sz)
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0] * sz, pts[i][1] * sz)
  sh.closePath()
  const g = new T.ShapeGeometry(sh, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
   const x = p.getX(i), y = p.getY(i)
   p.setZ(i, (x * x * 1.8 - y * y * .65) * .6)
  }
  g.computeVertexNormals()
  return g
 }

 // Organic sculpted multi-lobe foliage clump (silky smooth indexed SphereGeometry + billowing fBm lobes!)
 function foliageClusterGeo(rx, ry, rz, seed = 1, detail = 2) {
  const seg = detail >= 3 ? 24 : 18
  const g = new T.SphereGeometry(1, seg, Math.round(seg * .75))
  const p = g.attributes.position
  const sx = seed * 13.7, sy = seed * 7.3, sz = seed * 19.1
  for (let i = 0; i < p.count; i++) {
   const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
   const n1 = fbm3(x * 1.65 + sx, y * 1.65 + sy, z * 1.65 + sz, 3)
   const n2 = Math.abs(noise3(x * 3.2 + sy, y * 3.2 + sz, z * 3.2 + sx) * 2 - 1)
   const bump = 1 + n1 * .26 + (1 - n2) * .12
   const flatBot = y < -.28 ? .74 : 1
   p.setXYZ(i, x * rx * bump, y * ry * bump * flatBot, z * rz * bump)
  }
  g.computeVertexNormals()
  return g
 }

 // Sculpted anime cumulus cloud puff (smooth indexed cauliflower billowing domes, soft flat-ish underside)
 function cloudPuffGeo(rx, ry, rz, seed = 1, flatBot = .55) {
  const g = new T.SphereGeometry(1, 22, 16)
  const p = g.attributes.position
  const ox = seed * 11.3, oy = seed * 5.7, oz = seed * 17.9
  for (let i = 0; i < p.count; i++) {
   const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
   const lobe = Math.abs(fbm3(x * 1.85 + ox, y * 1.85 + oy, z * 1.85 + oz, 3))
   const fine = fbm3(x * 3.4 + oz, y * 3.4 + ox, z * 3.4 + oy, 2)
   const topMask = Math.max(0, y + .35)
   const d = 1 + lobe * .30 * (.42 + topMask) + fine * .09
   let ny = y * ry * d
   if (y < -.15) ny = ny * flatBot - ry * .10 * (1 - flatBot)
   p.setXYZ(i, x * rx * d, ny, z * rz * d)
  }
  g.computeVertexNormals()
  return g
 }

 // Sculpted S-curve undulating organic flame tongue (NOT a cone!)
 function flameTongueGeo(w = .38, h = 1.2, curl = .22, twist = .8, seed = 1) {
  const segsY = 12, segsR = 8
  const v = [], ix = []
  const ox = seed * 9.1
  for (let j = 0; j <= segsY; j++) {
   const t = j / segsY
   // Bulbous base, sinuous slender licking tip
   const env = Math.sin(Math.pow(t, .62) * pi) * (1 - .28 * t) + (1 - t) * .16 * Math.sin(t * pi)
   const rx = w * Math.max(t === segsY ? .008 : .03, env)
   const rz = rx * (.52 + .22 * Math.sin(t * pi))
   const cx = Math.sin(t * pi * 1.45 + ox) * curl * t
   const cz = Math.cos(t * pi * 1.2 + ox) * curl * .65 * t
   const angOff = twist * t
   for (let i = 0; i <= segsR; i++) {
    const a = (i / segsR) * pi * 2
    const wave = 1 + .18 * Math.sin(a * 3 + t * 5 + ox) * (1 - t * .5)
    const lx = Math.cos(a) * rx * wave
    const lz = Math.sin(a) * rz * wave
    const px = cx + lx * Math.cos(angOff) - lz * Math.sin(angOff)
    const pz = cz + lx * Math.sin(angOff) + lz * Math.cos(angOff)
    v.push(px, t * h, pz)
    if (j > 0 && i > 0) {
     const k = j * (segsR + 1) + i
     ix.push(k - segsR - 2, k - 1, k - segsR - 1, k - segsR - 1, k - 1, k)
    }
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
 }

 // Hydrodynamic teardrop LatheGeometry (plump rounded spherical bottom smoothly pinching into concave upper tip!)
 function dropletGeo(r = .42, h = 1.15, seg = 24) {
  const pts = []
  const botR = r * .94
  // Smooth lower hemisphere (0 -> pi/2)
  for (let i = 0; i <= 8; i++) {
   const a = (i / 8) * (pi * .52)
   pts.push(new T.Vector2(Math.sin(a) * botR, botR * (1 - Math.cos(a))))
  }
  // Smooth pinched S-curve upper neck (botR -> h)
  const y0 = botR * (1 - Math.cos(pi * .52))
  for (let i = 1; i <= 12; i++) {
   const t = i / 12
   const y = y0 + (h - y0) * t
   const rad = botR * Math.sin(pi * .52) * Math.pow(1 - t, 1.48) * (1 + .35 * t * (1 - t))
   pts.push(new T.Vector2(Math.max(0, rad), y))
  }
  const g = new T.LatheGeometry(pts, seg)
  g.computeVertexNormals()
  return g
 }

 // Sculpted geological fractured rock (cleavage planes + strata ridges, crisp flat facets)
 function rockGeo(rx, ry, rz, seed = 1, detail = 2) {
  const rand = rng(seed * 97 + 13)
  const g = new T.IcosahedronGeometry(1, detail)
  const pos = g.attributes.position
  // Generate 7 random cleavage planes that shear rock faces naturally
  const planes = []
  for (let k = 0; k < 7; k++) {
   const th = rand() * pi * 2, ph = (rand() - .35) * pi
   planes.push([Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph), .62 + rand() * .34])
  }
  const ox = seed * 5.1, oz = seed * 8.9
  for (let i = 0; i < pos.count; i++) {
   let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
   // Sedimentary strata + craggy displacement
   const crag = 1 + fbm3(x * 2.1 + ox, y * 3.4, z * 2.1 + oz, 3) * .28 + Math.sin(y * 9 + ox) * .045
   x *= crag; y *= crag; z *= crag
   // Apply cleavage planes to chisel realistic rock facets
   for (const [nx, ny, nz, lim] of planes) {
    const d = x * nx + y * ny + z * nz
    if (d > lim) { const cut = (d - lim) * .72; x -= nx * cut; y -= ny * cut; z -= nz * cut }
   }
   const flatBot = y < -.32 ? .48 : 1
   pos.setXYZ(i, x * rx, Math.max(-ry * .48, y * ry * flatBot), z * rz)
  }
  const nonIdx = g.index ? g.toNonIndexed() : g
  if (g.index) g.dispose()
  nonIdx.userData.stone=true; nonIdx.computeVertexNormals()
  return nonIdx
 }

 // Elevation + slope cel-shaded alpine terrain material (ZERO z-fighting between meadow, cliff rock & snow!)
 function terrainToon(opts = {}) {
  const hMax = opts.maxH || 10.0
  const snowLine = opts.snowLine ?? .56
  const meadowLine = opts.meadowLine ?? .36
  const rockB = soften(opts.rock || '848ea4', false), rockS = soften(opts.rockShade || '545e78', true)
  const snowB = soften('f8fafe', false), snowS = soften('cad6ea', true)
  const grassB = soften(opts.meadow || '7cb286', false), grassS = soften(opts.meadowShade || '4e805e', true)
  return new T.ShaderMaterial({
   uniforms: {
    base: { value: rockB }, // keeps export-glb.mjs compatible
    rockB: { value: rockB }, rockS: { value: rockS },
    snowB: { value: snowB }, snowS: { value: snowS },
    grassB: { value: grassB }, grassS: { value: grassS },
    hMax: { value: hMax }, snowL: { value: snowLine }, meadowL: { value: meadowLine },
   },
   vertexShader: `varying vec3 n, lp;void main(){lp=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader: `varying vec3 n, lp;
uniform vec3 rockB,rockS,snowB,snowS,grassB,grassS;
uniform float hMax,snowL,meadowL;
void main(){
 vec3 N=normalize(n);
 float d=dot(N,normalize(vec3(${LIGHT_DIR})));
 float w=max(.012,fwidth(d));
 float lit=smoothstep(.02-w,.02+w,d);
 float h=lp.y/hMax;
 float slope=N.y; // 1 = flat, 0 = vertical cliff
 // Organic painterly noise wobble along snow & meadow lines (snow dips lower in gullies & stays on gentle ledges)
 float wav=sin(lp.x*.85+lp.z*.65)*.055+cos(lp.x*1.7-lp.z*1.4)*.035;
 float snowMask=smoothstep(snowL-.04,snowL+.02,h+wav+(slope-.52)*.22);
 float grassMask=(1.-smoothstep(meadowL-.05,meadowL+.04,h+wav*.75))*smoothstep(.54,.68,slope);
 vec3 rCol=mix(rockS,rockB,lit);
 vec3 gCol=mix(grassS,grassB,lit);
 vec3 sCol=mix(snowS,snowB,smoothstep(-.05,.18,d));
 vec3 c=mix(rCol,gCol,grassMask);
 c=mix(c,sCol,snowMask);
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,
  })
 }

 // Sculpted ridged-multifractal alpine mountain (single seamless mesh for terrainToon — ZERO z-fighting!)
 function alpineMountainGeos(rx = 6.5, rz = 6.0, height = 9.5, seed = 1, segR = 24, segT = 38) {
  const ox = seed * 17.3, oz = seed * 29.1
  const evalH = (nx, nz) => {
   const r = Math.hypot(nx, nz)
   if (r >= 1) return 0
   const ang = Math.atan2(nz, nx)
   const spurs = .15 * Math.sin(ang * 3 + seed) + .09 * Math.cos(ang * 5 - seed * 1.7) + .06 * Math.sin(ang * 2 + seed * .5)
   const er = Math.min(1, r / (1 + spurs))
   const base = Math.pow(Math.max(0, 1 - er), 1.46)
   const ridge = ridged3(nx * 2.4 + ox, 0, nz * 2.4 + oz, 4)
   const gully = fbm3(nx * 4.5 - ox, 0, nz * 4.5 + oz, 2)
   const shoulder = Math.exp(-Math.pow((er - .48) * 3.8, 2)) * Math.max(0, Math.sin(ang * 3 + seed * 2)) * .22
   return Math.max(0, height * (base * (.72 + ridge * .58) + shoulder * base + gully * .36 * base * (1 - base)))
  }
  const v = [], ix = []
  for (let j = 0; j <= segR; j++) {
   const frac = j / segR
   for (let i = 0; i <= segT; i++) {
    const a = (i / segT) * pi * 2
    const nx = Math.cos(a) * frac, nz = Math.sin(a) * frac
    const h = evalH(nx, nz)
    v.push(nx * rx, h, nz * rz)
    if (j > 0 && i > 0) {
     const k = j * (segT + 1) + i
     ix.push(k - segT - 2, k - segT - 1, k - 1, k - segT - 1, k, k - 1)
    }
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  g.userData.peak=true; return { rock: g, evalH }
 }

 // Sculpted continuous multi-peak alpine range with organic elliptical footprint (NO straight rectangular edges!)
 function mountainRangeGeos(width = 32, depth = 15, maxH = 12.0, seed = 1, segX = 52, segZ = 24) {
  const peaks = [
   { x: -.34, z: -.12, h: .72, rx: .24, rz: .42 },
   { x: -.12, z: -.20, h: 1.00, rx: .27, rz: .48 },
   { x: .14, z: -.16, h: .88, rx: .25, rz: .46 },
   { x: .36, z: -.08, h: .66, rx: .23, rz: .40 },
   { x: -.24, z: .18, h: .44, rx: .22, rz: .32 },
   { x: .04, z: .20, h: .48, rx: .24, rz: .34 },
   { x: .26, z: .16, h: .40, rx: .20, rz: .30 },
  ]
  const ox = seed * 13.1, oz = seed * 21.7
  const evalH = (ux, uz) => {
   let h = 0
   for (const pk of peaks) {
    const d = Math.hypot((ux - pk.x) / pk.rx, (uz - pk.z) / pk.rz)
    if (d < 1.25) h = Math.max(h, Math.pow(Math.max(0, 1 - d / 1.25), 1.44) * pk.h)
   }
   // Organic elliptical radial falloff so the range has natural curvy foothills, never a straight box edge!
   const rad = Math.hypot(ux * 2.04, uz * 2.06)
   const wobble = .08 * Math.sin(Math.atan2(uz, ux) * 5 + seed) + .05 * Math.cos(Math.atan2(uz, ux) * 3)
   const mask = Math.pow(Math.max(0, 1 - Math.max(0, rad - (.62 + wobble)) / .38), 1.5)
   const r = ridged3(ux * 5.2 + ox, 0, uz * 4.2 + oz, 4)
   const f = fbm3(ux * 9.0 - ox, 0, uz * 7.5 + oz, 2)
   return Math.max(0, maxH * mask * (h * (.66 + r * .62) + f * .23 * h))
  }
  const v = [], ix = []
  for (let j = 0; j <= segZ; j++) {
   const uz = j / segZ - .5
   for (let i = 0; i <= segX; i++) {
    const ux = i / segX - .5
    const h = evalH(ux, uz)
    v.push(ux * width, h, uz * depth)
    if (j > 0 && i > 0) {
     const k = j * (segX + 1) + i
     const a0 = k - segX - 2, a1 = k - segX - 1, b0 = k - 1, b1 = k
     // Skip completely flat zero-height triangles outside the organic oval footprint!
     if (v[a0 * 3 + 1] + v[a1 * 3 + 1] + v[b0 * 3 + 1] + v[b1 * 3 + 1] > .04) {
      ix.push(a0, b0, a1, a1, b0, b1)
     }
    }
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  g.userData.peak=true; return { rock: g, evalH }
 }

 // Extrude a custom 2D Shape (with optional bevel) centered on Z
 function extrudeShape(parent, shape, depth, mat, w = .018, bevel = 0) {
  const g = new T.ExtrudeGeometry(shape, {
   depth: Math.max(.01, depth - bevel * 2),
   bevelEnabled: bevel > 0,
   bevelThickness: bevel,
   bevelSize: bevel,
   bevelSegments: bevel > 0 ? 3 : 0,
   curveSegments: 14,
  })
  g.translate(0, 0, -Math.max(.01, depth - bevel * 2) / 2)
  g.computeVertexNormals()
  return mesh(parent, g, mat, w)
 }

 function rng(seed = 1) {
  let s = (Math.abs(Math.floor(seed)) || 1) % 2147483647
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
 }

 function gableRoof(parent, x, y, z, width, height, length, mat, w = .022) {
  const shape = new T.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(0, height)
  shape.lineTo(width / 2, 0)
  shape.closePath()
  const g = new T.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false })
  g.translate(0, 0, -length / 2)
  g.computeVertexNormals()
  const m = mesh(parent, g, mat, w)
  m.position.set(x, y, z)
  return m
 }

 function applyOpts(root, opts = {}) {
  if (opts.scale !== undefined) root.scale.setScalar(opts.scale)
  if (opts.meterScale) root.scale.multiplyScalar(1 / 1.62)
  if (opts.position) root.position.set(...opts.position)
  if (opts.rotationY !== undefined) root.rotation.y = opts.rotationY
  return root
 }

 return {
  T, V, C, pi, noise3, fbm3, ridged3,
  toon, tone, terrainToon, basic, put, group, mesh, box, roundBox, ball, cyl, cone, torus, tube, glassShine, branch,
  mergeGeos, leafBladeGeo, petalGeo, mapleLeafGeo, foliageClusterGeo, cloudPuffGeo, flameTongueGeo, dropletGeo,
  rockGeo, alpineMountainGeos, mountainRangeGeos, extrudeShape, rng, gableRoof, applyOpts,
 }
}
