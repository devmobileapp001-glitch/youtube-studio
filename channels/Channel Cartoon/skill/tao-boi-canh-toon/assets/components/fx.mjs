// FX Components (6 organic animated models):
// Cumulus Cloud, Swirling Smoke Plume, Hydrodynamic Water Drop & Splash Crown, Organic Rippling Pond, Flickering Flame Campfire, Rain Shower.
import { createKit } from '../core/toon.mjs'

// 15. Anime Cumulus Cloud (mây cumulus nhiều tầng bồng bềnh dạng súp lơ, đáy êm phẳng, đuôi mây tản gió — ZERO cầu trơn!)
export function createCloud(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'Cloud'
 const mainM = k.toon('ffffff', '9cafd2', 'ffffff')
 const crestM = k.toon('fffef9', 'b3c7df', 'ffffff')
 const wispM = k.toon('fafcff', 'd6def0', 'ffffff', { opacity: .88 })

 const body = k.group(root, 0, 1.35, 0)
 // Main billowing cumulus tower + asymmetric shoulder puffs + wind-stretched wisps
 const puffs = [
  [-.15, .42, 0, 1.28, 1.06, 1.05, crestM, 1, .42],
  [-1.22, .08, .12, .98, .76, .84, mainM, 2, .38],
  [1.06, .16, -.08, 1.04, .82, .86, crestM, 3, .40],
  [.48, .78, .16, .84, .74, .74, crestM, 4, .58],
  [-.68, .66, -.12, .76, .66, .70, crestM, 5, .58],
  [-2.05, -.14, .05, .66, .42, .56, wispM, 6, .35],
  [1.98, -.10, .06, .74, .44, .58, wispM, 7, .35],
  [0, -.12, .56, .94, .52, .62, mainM, 8, .35],
  [.12, -.10, -.52, .90, .50, .60, mainM, 9, .35],
 ]
 const cloudRand=k.rng(opts.seed??337)
 if(opts.variant==='long') body.scale.set(1.42,.68,.84)
 if(opts.variant==='storm') for(const mat of [mainM,crestM,wispM]){
  mat.uniforms.shade.value.set('#4a5774');mat.uniforms.base.value.set('#8795b2');mat.uniforms.hi.value.set('#c2d0e4')
 }
 for(let i=0;i<36;i++){
  const a=i*2.4,r=.15+.28*cloudRand(),x=Math.cos(a)*1.8
  puffs.push([x,.14+cloudRand()*(1.05-Math.abs(x)*.46),Math.sin(a)*.88,r*1.38,r,r,i%3?mainM:crestM,20+i,.36])
 }
 const puffMeshes = puffs.map(([x, y, z, rx, ry, rz, m, sd, fb]) => {
  const pm = k.mesh(body, k.cloudPuffGeo(rx, ry, rz, sd, fb), m, 0)
  const {position,normal}=pm.geometry.attributes, rgb=[]
  for(let j=0;j<position.count;j++){
   const h=position.getY(j)+y
   const light=.28+normal.getY(j)*.36+normal.getX(j)*.15+.46*h
   const c=m.uniforms.shade.value.clone().lerp(m.uniforms.hi.value,T.MathUtils.smoothstep(light,-.31,.74))
   rgb.push(c.r,c.g,c.b)
  }
  pm.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  pm.material=new T.MeshBasicMaterial({vertexColors:true})
  pm.position.set(x, y, z)
  return { m: pm, bx: x, by: y, ph: sd * .9 }
 })

 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'cloud', name: 'Mây toon bồng bềnh', category: 'fx', height: 2.8 },
  update(t) {
   body.position.y = 1.35 + Math.sin(t * .55) * .062
   body.position.x = Math.sin(t * .55) * .22
   for (const p of puffMeshes) {
    p.m.position.x=p.bx+.055*Math.sin(t*.72+p.ph)
    const breath = 1 + Math.sin(t * 1.3 + p.ph) * .028
    p.m.scale.set(breath, 1 + Math.cos(t * 1.1 + p.ph) * .025, breath)
   }
  },
 }
}

// 16. Smoke Plume (khói cuộn xoắn hữu cơ bồng bềnh bay theo luồng gió chữ S — ZERO khối cầu trơn!)
export function createSmokePlume(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'SmokePlume'
 const puffs = []
 for (let i = 0; i < 26; i++) {
  const f = i / 25
  const op = Math.max(.24, .86 - f * .58)
  const m = k.toon('b1bed2','78859c','eef2fc',{opacity:op}).clone()
  // Irregular smooth billowing curl-smoke volume (NOT a sphere or dark rock!)
  const pm = k.mesh(root, k.cloudPuffGeo(.34, .28, .32, 30 + i, .72), m, 0)
  puffs.push({ m: pm, off: i / 26, spin: (i % 2 ? 1 : -1) * (.55 + (i % 3) * .2) })
 }
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'smoke-plume', name: 'Luồng khói bốc lên', category: 'fx', height: 3.4 },
  update(t) {
   for (const p of puffs) {
    const u = (t * .34 + p.off) % 1
    // Graceful rising wind-blown S-ribbon with helical swirl
    p.m.material.uniforms.alpha.value=.58*Math.pow(1-u,1.42)
    const driftX = Math.pow(u, 1.35) * .85 + Math.sin(u * 5.2 + t * 1.4) * (.02 + u * .42)
    const driftZ = Math.cos(u * 4.4 + t * 1.1) * (.012 + u * .38)
    p.m.position.set(driftX, .14 + u * 3.15, driftZ)
    const sc = (.28+u*1.68)*(1+.24*Math.sin(p.off*74))*(1-Math.pow(u,9))
    p.m.scale.set(sc * (1 + u * .22), sc * (.86 + Math.sin(u * k.pi) * .22), sc)
    p.m.rotation.set(u * 1.2, t * p.spin + p.off * 6, Math.sin(u * 4) * .35)
   }
  },
 }
}

// 17. Water Drop (giọt nước khí động học Lathe + ánh sáng cong + vương miện nước bắn + vòng sóng lan)
export function createWaterDrop(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'WaterDrop'
 const waterM = k.toon('7ccdf8', '4494cc', 'd8f4ff', { opacity: .88, side: T.DoubleSide })
 const foamM = k.toon('eef9ff', 'b2dcf4', 'ffffff', { opacity: .82, side: T.DoubleSide })

 // Main falling hydrodynamic teardrop + crescent specular highlight
 const dropG = k.group(root, 0, 1.25, 0)
 k.mesh(dropG, k.dropletGeo(.38, 1.05, 22), waterM, .016)
 // Curved glossy inner highlight crescent
 const hiPts = [
  new T.Vector2(.39, .26), new T.Vector2(.40, .38), new T.Vector2(.37, .52), new T.Vector2(.30, .64),
 ]
 const hiG = new T.LatheGeometry(hiPts, 8, .55, .62)
 k.mesh(dropG, hiG, k.basic('ffffff', .78, true, T.DoubleSide), 0)

 // Sculpted 3D crown splash coronet at impact surface (flared scalloped liquid rim!)
 const crownG = new T.BufferGeometry()
 const cV = [], cIx = []
 const segT = 32, segH = 6
 for (let j = 0; j <= segH; j++) {
  const t = j / segH
  for (let i = 0; i <= segT; i++) {
   const a = (i / segT) * k.pi * 2
   const wave = Math.pow(Math.max(0, Math.sin(a * 4) * .5 + .5), 1.6)
   const r = .36 + t * .38 + t * t * wave * .12
   const y = t * (.22 + wave * .26)
   cV.push(Math.cos(a) * r, y, Math.sin(a) * r)
   if (j > 0 && i > 0) {
    const idx = j * (segT + 1) + i
    cIx.push(idx - segT - 2, idx - 1, idx - segT - 1, idx - segT - 1, idx - 1, idx)
   }
  }
 }
 crownG.setAttribute('position', new T.Float32BufferAttribute(cV, 3))
 crownG.setIndex(cIx)
 crownG.computeVertexNormals()
 const crownMesh = k.mesh(root, crownG, waterM, .009)
 crownMesh.position.y = .02

 // 8 arcing splash micro-droplets leaping from crown tips
 const splashDrops = []
 const miniGeo = k.dropletGeo(.068, .18, 10)
 for (let i = 0; i < 8; i++) {
  const a = (i / 8) * k.pi * 2 + .2
  const m = k.mesh(root, miniGeo, foamM, .006)
  splashDrops.push({ m, a, ph: i * .22 })
 }

 // 2 concentric expanding water ripple rings
 const rings = [
  k.torus(root, 0, .03, 0, .66, .032, waterM, .008, 28),
  k.torus(root, 0, .025, 0, .95, .020, foamM, 0, 28),
 ]
 for (const r of rings) {r.rotation.x=k.pi/2;r.material=r.material.clone()}

 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'water-drop', name: 'Giọt nước & vòng sóng', category: 'fx', height: 2.35 },
  update(t) {
   const phase=(t%1.6)/1.6, fall=Math.min(1,phase/.42)
   const u=Math.max(0,(phase-.42)/.58), pulse=Math.sin(Math.PI*Math.min(1,u*1.65))
   const stretch=1+.10*fall, size=Math.min(1,fall*8)*Math.max(0,1-u*12)
   dropG.position.y=.018+1.43*(1-fall*fall)
   dropG.scale.set(size/Math.sqrt(stretch),size*stretch,size/Math.sqrt(stretch))
   crownMesh.scale.set(.45+u,pulse*1.3,.45+u)
   if(!pulse||u>=.61)crownMesh.scale.setScalar(0)
   rings.forEach((m,i)=>{
    const f=Math.max(0,(u-i*.12)/(1-i*.12)),r=(.35+f*1.58)/(i?1.45:1)
    m.scale.set(r,r,Math.sin(Math.PI*f))
    if(f===0)m.scale.setScalar(0)
    m.material.uniforms.alpha.value=.86*(1-f**3)
   })
   for(const d of splashDrops){
    const f=Math.min(1,u*(1.35+.32*Math.cos(d.ph*5)))
    const rad=.36+f*.98, y=4*f*(1-f)*(.64+.21*Math.sin(d.ph*4))
    d.m.position.set(Math.cos(d.a)*rad,y+.025,Math.sin(d.a)*rad)
    d.m.rotation.set(0,-d.a,1.5*f-.8,'YXZ')
    d.m.scale.setScalar(Math.sin(f*Math.PI)**.45)
   }
  },
 }
}

// 18. Organic Rippling Water Pond (hồ dáng hạt đậu hữu cơ + mặt nước lượn sóng + hoa sen 12 cánh + lá sen khuyết + lau sậy + đá bờ)
export function createWaterPond(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'WaterPond'
 const shoreM = k.toon('d2c6a8', '9e9278', 'eee4cc')
 const waterShallow = k.toon('8ed8f4', '54a4cc', 'd4f4ff', { opacity: .88 })
 const waterDeep = k.toon('64b8e2', '3a84b2', 'aee4fa')
 const rockA = k.toon('9aa2ae', '646c7e', 'c2cad6')
 const rockB = k.toon('848c9a', '525a6c', 'acb4c2')
 const padM = k.toon('6eb874', '42804c', '9ce09c', { side: T.DoubleSide })
 const lotusPink = k.toon('f8b4cc', 'c8789a', 'ffe2ee', { side: T.DoubleSide })
 const reedM = k.toon('629c64', '3c6c42', '8cc48a', { side: T.DoubleSide })
 const cattailM = k.toon('7c5840', '503626', 'a27a5e')

 // Helper: organic kidney-bean pond radius at angle a
 const pondR = (a, sc = 1) => sc * (2.25 + .38 * Math.cos(a * 2 - .5) + .24 * Math.sin(a * 3 + .8) - .16 * Math.cos(a + .4))

 // Organic sandy bank rim (extruded bean shape)
 const makeOrganicDisc = (scale, y, segs = 40) => {
  const sh = new T.Shape()
  for (let i = 0; i <= segs; i++) {
   const a = (i / segs) * k.pi * 2
   const r = pondR(a, scale)
   const px = Math.cos(a) * r, py = -Math.sin(a) * r
   if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py)
  }
  const g = new T.ShapeGeometry(sh, 1)
  g.rotateX(-k.pi / 2)
  g.translate(0, y, 0)
  return g
 }
 k.mesh(root, makeOrganicDisc(1.06, .03), shoreM, .016)
 k.mesh(root, makeOrganicDisc(.72, .055), waterDeep, 0)

 // Subdivided animated organic water surface mesh (polar rings following the kidney boundary!)
 const segR = 44, segT = 112
 const wV = [], wIx = []
 for (let j = 0; j <= segR; j++) {
  const f = j / segR
  for (let i = 0; i <= segT; i++) {
   const a = (i / segT) * k.pi * 2
   const r = pondR(a, .98) * f
   wV.push(Math.cos(a) * r, .085, Math.sin(a) * r)
   if (j > 0 && i > 0) {
    const idx = j * (segT + 1) + i
    // Winding oriented upward (+Y normal!) so crystal aqua surface renders cleanly from above
    wIx.push(idx - segT - 2, idx - segT - 1, idx - 1, idx - segT - 1, idx, idx - 1)
   }
  }
 }
 const waterGeo = new T.BufferGeometry()
 waterGeo.setAttribute('position', new T.Float32BufferAttribute(wV, 3))
 waterGeo.setIndex(wIx)
 waterGeo.computeVertexNormals()
 const waterPos = waterGeo.attributes.position
 const baseWaterXZ = []
 for (let i = 0; i < waterPos.count; i++) baseWaterXZ.push([waterPos.getX(i), waterPos.getZ(i)])
 const tint=[]
 for(let i=0;i<waterPos.count;i++){
  const f=Math.floor(i/(segT+1))/segR
  const c=k.C('1978a0').lerp(k.C('75ebdc'),f*f)
  tint.push(c.r,c.g,c.b)
 }
 const colors=new T.Float32BufferAttribute(tint,3)
 waterGeo.setAttribute('color',colors)
 k.mesh(root,waterGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0)

 // Animated water shimmer streaks & ripples
 const shimmerM = k.basic('ffffff', .52, true)
 const shimmers = [
  k.box(root, -.65, .105, .35, .85, .012, .065, shimmerM, 0),
  k.box(root, .42, .105, -.48, .68, .012, .055, shimmerM, 0),
  k.box(root, .18, .105, .62, .56, .012, .048, shimmerM, 0),
 ]
 const rip1 = k.torus(root, -.38, .105, .18, .48, .016, k.basic('ffffff', .64, true), 0, 26)
 const rip2 = k.torus(root, .52, .105, -.28, .36, .014, k.basic('ffffff', .56, true), 0, 24)
 rip1.rotation.x = rip2.rotation.x = k.pi / 2

 // 14 fractured shoreline boulders + mossy pebbles hugging the organic boundary
 for (let i = 0; i < 14; i++) {
  const a = (i / 14) * k.pi * 2 + .18
  const r = pondR(a, 1.03)
  const sc = .28 + (i % 4) * .09
  const rk = k.mesh(root, k.rockGeo(sc * 1.25, sc * .68, sc * .98, 120 + i, 2), i % 2 ? rockA : rockB, .013)
  rk.position.set(Math.cos(a) * r, sc * .24, Math.sin(a) * r)
  rk.rotation.y = a
 }

 // Sculpted notched lily pads (real V-notch cutout!) + double-layer 12-petal lotus flower
 const makeLilyPad = (rad, notchAng) => {
  const sh = new T.Shape()
  sh.moveTo(0, 0)
  const steps = 22
  for (let i = 0; i <= steps; i++) {
   const a = notchAng + .32 + (i / steps) * (k.pi * 2 - .64)
   const rr = rad * (1 + .04 * Math.sin(a * 5))
   sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  sh.closePath()
  const g = new T.ShapeGeometry(sh, 1)
  g.rotateX(-k.pi / 2)
  return g
 }
 const padGroup = k.group(root, -.52, .115, .18)
 k.mesh(padGroup, makeLilyPad(.46, .4), padM, .009)
 const pad2 = k.mesh(padGroup, makeLilyPad(.34, 2.3), padM, .008); pad2.position.set(.68, 0, .58)
 const pad3 = k.mesh(padGroup, makeLilyPad(.28, 4.1), padM, .008); pad3.position.set(-.52, 0, -.52)

 // Double-layered sculpted lotus blossom resting on the main lily pad
 const lotus = k.group(padGroup, -.02, .03, .02)
 const outerP = [], innerP = []
 for (let i = 0; i < 7; i++) {
  const p = k.petalGeo(.26, .14, .065, 4)
  p.rotateY((i / 7) * k.pi * 2)
  outerP.push(p)
 }
 for (let i = 0; i < 5; i++) {
  const p = k.petalGeo(.19, .11, .085, 4)
  p.rotateX(-.22); p.rotateY((i / 5) * k.pi * 2 + .35); p.translate(0, .03, 0)
  innerP.push(p)
 }
 k.mesh(lotus, k.mergeGeos(outerP), lotusPink, .006)
 k.mesh(lotus, k.mergeGeos(innerP), k.toon('ffe0ec', 'd49ab4', 'ffffff', { side: T.DoubleSide }), .005)
 k.ball(lotus, 0, .08, 0, .065, .048, .065, k.toon('ffe07a', 'ca9a36', 'fff6c2'), 0, 8)

 // Gracefully bending cattail reeds + arching reed blades along the far bank
 const reedGroup = k.group(root, -1.65, .04, -1.15)
 const reedStalks = [[0, 0, 1.38, .16], [.24, .16, 1.18, -.12], [-.22, .18, 1.06, .20], [.42, -.12, 1.24, -.15]]
 const bladeGeos = []
 reedStalks.forEach(([rx, rz, h, bend], idx) => {
  k.branch(reedGroup, [[rx, 0, rz], [rx + bend * .4, h * .55, rz + .04], [rx + bend, h, rz + .08]], .032, .022, reedM, .006, 6, 6)
  // Fuzzy cattail head (smooth capsule-like taper)
  const head = k.cyl(reedGroup, rx + bend * .88, h * .80, rz + .07, .054, .058, .32, cattailM, .007, 10)
  head.rotation.z = -bend * .55
  // 2 long arching reed blades per stalk
  for (let b = 0; b < 2; b++) {
   const bl = k.leafBladeGeo(h * (.68 + b * .16), .085, .48, .022, 5, .72)
   bl.rotateX(.18); bl.rotateY(idx * 1.4 + b * 2.2); bl.translate(rx, .02, rz)
   bladeGeos.push(bl)
  }
 })
 k.mesh(reedGroup, k.mergeGeos(bladeGeos), reedM, .005)

 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'water-pond', name: 'Hồ nước gợn sóng', category: 'fx', height: 1.55 },
  update(t) {
   // Live gentle surface ripple deformation
   for (let i = 0; i < waterPos.count; i++) {
    const [x, z] = baseWaterXZ[i]
    const dist = Math.hypot(x + .38, z - .18)
    const wave = Math.sin(dist * 3.8 - t * 3.2) * .018 + Math.sin(x * 2.2 + t * 1.9) * .010
    const glint=Math.pow(Math.max(0,Math.sin(z*23+t*2+Math.sin(x*8+t)+wave*26)),14)*Math.max(0,Math.cos(x*5-z*7+t))
    colors.setXYZ(i,tint[i*3]+glint*.58,tint[i*3+1]+glint*.6+wave*2,tint[i*3+2]+glint*.55+wave*2)
    waterPos.setY(i,.085+wave)
   }
   waterPos.needsUpdate = colors.needsUpdate = true
   waterGeo.computeVertexNormals()
   rip1.scale.setScalar(.72 + ((t * .55) % 1) * .95)
   rip2.scale.setScalar(.65 + ((t * .48 + .5) % 1) * .90)
   shimmers.forEach((s, i) => { s.position.x = [-.65,.42,.18][i]+Math.sin(t*1.5+i*2)*.065; s.scale.x = .82 + Math.sin(t * 2.2 + i * 1.7) * .22 })
   padGroup.position.y = .115 + Math.sin(t * 2.0) * .014
   reedGroup.rotation.z = Math.sin(t * 1.7) * .048
  },
 }
}

// 19. Campfire (ZERO hình nón! Lưỡi lửa uốn lượn chữ S 3 lớp bập bùng + củi chẻ than hồng + đá suối + tia lửa & khói ấm)
export function createCampfire(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'Campfire'
 const stoneA = k.toon('949ca8', '5e6678', 'bcc4d0')
 const stoneB = k.toon('7e8694', '4e5466', 'a4acb8')
 const logBark = k.toon('785842', '4a3324', '9c785c')
 const charTip = k.toon('3e2e2c', '241a1a', '5c4440')
 const emberBed = k.toon('f0744c', 'b64028', 'ffb082')
 const fOuterM = k.toon('f48050', 'c44a2a', 'ffb484', { side: T.DoubleSide })
 const fMidM = k.toon('f8b654', 'ca8228', 'ffe094', { side: T.DoubleSide })
 const fCoreM = k.toon('fff2b4', 'e8c868', 'ffffff', { side: T.DoubleSide })
 const smokeM = k.toon('eceef4', 'c2c8d8', 'ffffff', { opacity: .48 })

 // 10 fractured river stones ringing the pit
 for (let i = 0; i < 10; i++) {
  const a = (i / 10) * k.pi * 2 + .12
  const rk = k.mesh(root, k.rockGeo(.24, .16, .20, 210 + i, 2), i % 2 ? stoneA : stoneB, .012)
  rk.position.set(Math.cos(a) * .76, .10, Math.sin(a) * .76)
  rk.rotation.y = a
 }

 // Sculpted bed of glowing charcoal embers
 k.mesh(root, k.rockGeo(.56, .14, .54, 230, 2), emberBed, .009).position.y = .06

 // 5 crossed split-wood logs with irregular bark & charred inner ends
 for (let i = 0; i < 5; i++) {
  const a = (i / 5) * k.pi * 2 + .25
  const lg = k.group(root, Math.cos(a) * .30, .14, Math.sin(a) * .30)
  lg.rotation.set(0, -a + k.pi / 2, .32)
  k.branch(lg, [[0, -.38, 0], [.03, 0, -.02], [-.02, .38, .02]], .095, .078, logBark, .010, 6, 7)
  // Charred glowing tip near fire center
  k.mesh(lg, k.rockGeo(.082, .082, .082, 240 + i, 1), charTip, .006).position.y = .36
 }

 // Sculpted organic S-curve flame tongues (3 concentric dynamic layers — ZERO cones!)
 const flames = []
 // 5 outer coral-orange licking tongues
 for (let i = 0; i < 5; i++) {
  const a = (i / 5) * k.pi * 2
  const fg = k.group(root, Math.cos(a) * .16, .14, Math.sin(a) * .16)
  fg.rotation.y = a
  const m = k.mesh(fg, k.flameTongueGeo(.24 + (i % 2) * .05, .92 + (i % 3) * .18, .18, 1.1, i + 1), fOuterM, .004)
  flames.push({ g: fg, m, ph: i * 1.25, spd: 5.4 + (i % 3) * .8, baseH: 1 })
 }
 // 4 golden-amber mid tongues
 for (let i = 0; i < 4; i++) {
  const a = (i / 4) * k.pi * 2 + .45
  const fg = k.group(root, Math.cos(a) * .09, .18, Math.sin(a) * .09)
  fg.rotation.y = a
  const m = k.mesh(fg, k.flameTongueGeo(.22, 1.18 + (i % 2) * .20, .16, -1.2, i + 11), fMidM, .003)
  flames.push({ g: fg, m, ph: i * 1.6 + .5, spd: 6.4 + i * .5, baseH: 1 })
 }
 // 2 luminous cream-white core tongues
 for (let i = 0; i < 2; i++) {
  const fg = k.group(root, (i ? .04 : -.04), .16, 0)
  const m = k.mesh(fg, k.flameTongueGeo(.18, .76, .10, .9, i + 21), fCoreM, 0)
  flames.push({ g: fg, m, ph: i * 2.2, spd: 7.4, baseH: 1 })
 }

 // 2 detached rising flame wisps + 9 glowing floating sparks + 3 wispy smoke puffs
 const wisps = [0, 1].map(i => ({
  m: k.mesh(root, k.flameTongueGeo(.09, .28, .08, .7, 30 + i), i ? fMidM : fOuterM, .005),
  ph: i * .5,
 }))
 const sparks = []
 for (let i = 0; i < 26; i++) {
  const sp = k.ball(root, 0, .6, 0, .016, .034, .016, i % 2 ? fCoreM : fMidM, 0, 6)
  sparks.push({ m: sp, ph: i * .72, rad: .12 + (i % 4) * .09 })
 }
 const smokes = [0, 1, 2].map(i => ({
  m: k.mesh(root, k.cloudPuffGeo(.22, .16, .20, 40 + i, .75), smokeM, 0),
  ph: i / 3,
 }))

 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'campfire', name: 'Bếp lửa trại', category: 'fx', height: 2.3 },
  update(t) {
   for (const f of flames) {
    const flick = Math.sin(t * f.spd + f.ph) * .16 + Math.cos(t * f.spd * 1.43 + f.ph) * .08
    f.m.scale.set(1 - flick * .32, 1 + flick, 1 - flick * .32)
    f.g.rotation.z = Math.sin(t * 4.2 + f.ph) * .16-.12*(opts.wind??1)
    f.g.rotation.x = Math.cos(t * 3.7 + f.ph) * .10
   }
   for (const w of wisps) {
    const u = (t * .85 + w.ph) % 1
    w.m.position.set(Math.sin(t * 3.5 + w.ph * 6) * .14, .95 + u * .65, Math.cos(t * 3.1 + w.ph * 6) * .12)
    w.m.scale.setScalar(Math.max(.05, Math.sin(u * k.pi) * 1.05))
   }
   for (const s of sparks) {
    const u = (t * .52 + s.ph) % 1
    s.m.position.set(Math.sin(t * 2.8 + s.ph * 5) * (s.rad + u * .16), .42 + u * 1.75, Math.cos(t * 2.4 + s.ph * 5) * (s.rad + u * .16))
    s.m.scale.setScalar(Math.max(.1, 1 - u * .85))
   }
   for (const sm of smokes) {
    const u = (t * .32 + sm.ph) % 1
    sm.m.position.set(Math.sin(u * 4 + t) * .18 + u * .24, 1.38 + u * 1.35, Math.cos(u * 3.5 + t) * .14)
    sm.m.scale.setScalar((.36 + u * 1.05)*Math.sin(Math.PI*u))
   }
  },
 }
}

// 20. Rain Shower (hạt mưa khí động học nghiêng theo gió + tia bắn nước chạm đất + vòng sóng)
export function createRainShower(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'RainShower'
 const rainM = k.toon('94d4fa', '5ca0d2', 'e4f6ff', { opacity: .82 })
 const ringM = k.toon('6db6e9','428ecc','b6dfff',{opacity:.82})
 const dropGeo = k.dropletGeo(.018, .31, 8)
 const drops = []
 const rand = k.rng(202)
 for (let i = 0; i < 76; i++) {
  const d = k.mesh(root, dropGeo, rainM, .005)
  d.rotation.z = -.129 // wind slant
  drops.push({ m: d, x: (rand() - .5) * 2.5, z: (rand() - .5) * 2.5, ph: rand(), spd: 1.55 + rand() * .65 })
 }
 const splashes = []
 for (let i = 0; i < 20; i++) {
  const sg = k.group(root,drops[i].x-.42,.014,drops[i].z)
  const rg = k.torus(sg, 0, 0, 0, .20, .016, ringM, 0, 18)
  rg.rotation.x = k.pi / 2
  // 3 tiny bounce micro-droplets per splash
  const bDrops = [0, 1, 2].map(b => {
   const bd = k.ball(sg, Math.cos(b * 2.1) * .09, .08, Math.sin(b * 2.1) * .09, .022, .026, .022, ringM, 0, 6)
   return { m: bd, a: b * 2.1 }
  })
  splashes.push({ g: sg, rg, bDrops, ph: drops[i].ph, spd:drops[i].spd })
 }

 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'rain-shower', name: 'Cụm hạt mưa rơi', category: 'fx', height: 3.4 },
  update(t) {
   for (const d of drops) {
    const f = (t * d.spd + d.ph) % 1
    d.m.position.set(d.x - f * .42, 3.25 * (1 - f) + .014, d.z)
   }
   for (const sp of splashes) {
    const u = Math.min(1,((t * sp.spd + sp.ph) % 1)*1.85)
    sp.g.scale.setScalar(u>=1?0:1)
    sp.rg.scale.setScalar(.25 + u * 1.45)
    for (const bd of sp.bDrops) {
     bd.m.position.set(Math.cos(bd.a) * (.05 + u * .16), Math.sin(u * k.pi) * .22, Math.sin(bd.a) * (.05 + u * .16))
     bd.m.scale.setScalar(Math.max(.05, Math.sin(u * k.pi)))
    }
   }
  },
 }
}
