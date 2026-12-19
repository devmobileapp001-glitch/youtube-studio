import {grow,sprays,geology} from './detail.mjs'
// Nature Components (14 organic sculpted models):
// Oak, Pine, Sakura, Palm, Maple, Willow, Bush, Grass, FlowerBed, RockSmall, RockLarge, CliffBoulder, MountainPeak, MountainRange.
// Zero simple spheres/cones/cylinders — every canopy, frond, willow vine, grass blade, flower petal, rock & mountain is organically sculpted.
import { createKit } from '../core/toon.mjs'

// Shared helper: scatter hundreds of oriented curved leaves over anchor lobes and merge into 1 fast mesh per material
function addLeafScatter(k, parent, lobes, count, makeGeo, mat, seed, opts = {}) {
 const { T, pi, rng, mergeGeos, mesh } = k
 const rand = rng(seed)
 const geos = []
 const m4 = new T.Matrix4()
 const q = new T.Quaternion()
 const e = new T.Euler()
 const s = new T.Vector3()
 const p = new T.Vector3()
 const spread = opts.spread ?? 1.02
 const droop = opts.droop ?? .55
 for (let i = 0; i < count; i++) {
  const lb = lobes[i % lobes.length]
  const u = rand() * pi * 2
  const v = Math.acos(2 * rand() - 1)
  const dirX = Math.sin(v) * Math.cos(u)
  const dirY = Math.cos(v) * .85 + .12
  const dirZ = Math.sin(v) * Math.sin(u)
  const rad = spread * (.84 + rand() * .26)
  p.set(lb[0] + dirX * lb[3] * rad, lb[1] + dirY * lb[4] * rad, lb[2] + dirZ * lb[5] * rad)
  // Orient leaf outward from lobe center with natural gravity droop & flutter variation
  const yaw = Math.atan2(dirX, dirZ) + (rand() - .5) * .6
  const pitch = (.45 + droop * (1 - Math.max(-.5, dirY)) * .65) + (rand() - .5) * .45
  const roll = (rand() - .5) * .9
  e.set(pitch, yaw, roll, 'YXZ')
  q.setFromEuler(e)
  const sc = .78 + rand() * .48
  s.setScalar(sc)
  m4.compose(p, q, s)
  const g = makeGeo(rand)
  g.applyMatrix4(m4)
  geos.push(g)
 }
 if (!geos.length) return null
 return mesh(parent, mergeGeos(geos), mat, opts.inkW ?? .008)
}

// Sample the rendered triangles rather than the noise function. At the overlap
// of two slopes only the upper surface can support a tree.
function foothillForest(k,root,opts,range){
 const {T}=k, random=k.rng(opts.seed??(range?303:215)), cells=new Map()
 const key=(x,z)=>Math.floor(x)*100+Math.floor(z)
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.geometry?.userData.peak||o.userData.edge)return
  const g=o.geometry,p=g.attributes.position
  const vertex=i=>new T.Vector3().fromBufferAttribute(p,g.index.getX(i)).applyMatrix4(o.matrixWorld)
  for(let i=0;i<g.index.count;i+=3){
   const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
   const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z)
   if(Math.abs(det)<1e-9)continue
   const tri={a,b,c,det}
   for(let x=Math.floor(Math.min(a.x,b.x,c.x));x<=Math.max(a.x,b.x,c.x);x++)
    for(let z=Math.floor(Math.min(a.z,b.z,c.z));z<=Math.max(a.z,b.z,c.z);z++){
     const id=key(x,z)
     if(!cells.has(id))cells.set(id,[])
     cells.get(id).push(tri)
    }
  }
 })
 function height(x,z){
  let y=-Infinity
  for(const {a,b,c,det} of cells.get(key(x,z))||[]){
   const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/det
   const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/det
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)y=Math.max(y,u*a.y+v*b.y+(1-u-v)*c.y)
  }
  return y
 }
 const trees=[], variants=5
 const count=range?392:148
 for(let i=0;i<32000&&trees.length<count;i++){
  const x=(random()-.5)*(range?31:14),z=(random()-.5)*(range?14:12),y=height(x,z)
  if(y<.075||y>(range?3.7:3.1)||random()>k.noise3(x*.47,.7,z*.51)*1.36)continue
  const scale=.45+random()*.51
  const around=Array.from({length:8},(_,j)=>height(x+Math.cos(j*.7854)*.34*scale,z+Math.sin(j*.7854)*.34*scale))
  if(Math.max(...around)>y+.39*scale||Math.min(...around)<y-.46*scale)continue
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<(scale+t.scale)*.403))continue
  trees.push({x,y,z,scale,yaw:random()*6.283})
 }
 root.userData.forestCount=trees.length
 for(let variant=0;variant<variants;variant++){
  const positions=[],colors=[],indices=[]
  const vertex=(p,col)=>{positions.push(...p);colors.push(col.r,col.g,col.b);return positions.length/3-1}
  const brown=k.C('654331'),base=k.C(['185447','24624d','1a5946','286445','265852'][variant])
  const tip=k.C(['85bd69','acce6e','75b987','8ec865','8fcca3'][variant])
  const H=1.67+variant*.056
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+Math.PI/4
   indices.push(vertex([.069*Math.cos(a),-.09,.069*Math.sin(a)],brown),vertex([0,H,0],brown),vertex([.069*Math.cos(b),-.09,.069*Math.sin(b)],brown))
  }
  for(let tier=0;tier<9;tier++){
   const f=tier/8,y=.43+(H-.53)*f, n=9-Math.floor(f*4)
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n+tier*2.4+random()*.21,L=(.48-.38*f)*(.82+random()*.32)
    const point=(u,side,lift)=>[L*u*Math.cos(a)-side*Math.sin(a),y+L*(u*(f*.77-.53)+.37*u*u)+lift,L*u*Math.sin(a)+side*Math.cos(a)]
    const hue=base.clone().lerp(tip,.35*f).multiplyScalar(.65+.46*random())
    const sprig=(u0,u1,v0,v1,w,l,c)=>{
     const i=vertex(point(u0,v0,0),c),m=(u0+u1)/2,s=(v0+v1)/2
     vertex(point(m,s-w,l*.3),c);vertex(point(m,s,l*.75),c.clone().lerp(tip,.27))
     vertex(point(m,s+w,l*.3),c);vertex(point(u1,v1,l),c.clone().lerp(tip,.54))
     indices.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3)
    }
    sprig(0,1.04,0,0,L*.185,L*.09,hue)
    for(let b=0;b<5;b++)for(const s of [-1,1]){
     const u=.09+.153*b
     sprig(u,u+.36,0,s*L*(.34-.033*b),L*.083,L*(.07+random()*.18),hue)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const batch=trees.filter((_,i)=>i%variants===variant)
  const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),batch.length)
  mesh.name='FoothillPine_'+variant
  batch.forEach(({x,y,z,scale,yaw},i)=>mesh.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).scale(k.V(scale,scale,scale)).setPosition(x,y,z)))
  root.add(mesh)
 }
}

// 1. Oak Tree (thân uốn gnarled + rễ nổi + 5 nhánh + cụm tán hữu cơ + 115 chiếc lá sồi cong)
export function createOakTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'OakTree'
 const bark = k.toon('8a6a52', '5c4334', 'b28d70')
 const leafDark = k.toon('62a06c', '3c6e4b', '8cc892', { side: T.DoubleSide })
 const leafMid = k.toon('7cbe7d', '4d8656', 'a6df9e', { side: T.DoubleSide })
 const leafSun = k.toon('9ed68c', '669d62', 'c9f0b0', { side: T.DoubleSide })

 // Organic curved main trunk + 5 spreading boughs + 4 buttress roots
 k.branch(root, [[0, 0, 0], [-.06, .75, .04], [.05, 1.55, -.05], [-.04, 2.38, .02], [0, 3.05, 0]], .44, .18, bark, .020, 12, 10)
 const boughs = [
  [[0, 2.25, 0], [.85, 2.75, .42], [1.85, 3.25, .82]],
  [[0, 2.35, 0], [-.88, 2.88, .35], [-1.92, 3.35, .68]],
  [[0, 2.40, 0], [.28, 2.92, -.85], [.68, 3.45, -1.72]],
  [[0, 2.28, 0], [-.52, 2.80, -.82], [-1.22, 3.28, -1.48]],
  [[0, 2.65, 0], [.14, 3.25, .58], [.30, 3.92, .95]],
 ]
 for (const b of boughs) k.branch(root, b, .15, .055, bark, .014, 7, 7)
 for (let i = 0; i < 4; i++) {
  const a = i * k.pi / 2 + .35
  k.branch(root, [[Math.cos(a) * .20, .55, Math.sin(a) * .20], [Math.cos(a) * .48, .20, Math.sin(a) * .48], [Math.cos(a) * .80, .02, Math.sin(a) * .80]], .16, .045, bark, .013, 6, 7)
 }
 // Bark knot hollow
 const knot = k.torus(root, .04, 1.48, .26, .085, .026, bark, .007, 12)
 knot.rotation.y = .15
 k.ball(root, .04, 1.48, .25, .062, .062, .022, k.toon('4a3529', '2f2018', '664c3d'), 0, 8)
 // Base curved grass blades
 const baseG = []
 for (let i = 0; i < 10; i++) {
  const a = (i / 10) * k.pi * 2 + .2
  const bl = k.leafBladeGeo(.36 + (i % 3) * .08, .075, .28, .02, 4, .7)
  bl.rotateX(.25); bl.rotateY(a); bl.translate(Math.cos(a) * .56, 0, Math.sin(a) * .56)
  baseG.push(bl)
 }
 k.mesh(root, k.mergeGeos(baseG), leafMid, .006)

 // Grand wide spreading oak canopy (~1.55x larger & broader) built 100% from multi-layer crisscrossing real leaves!
 const crown = k.group(root, 0, 3.62, 0)
 const lobes = [
  [0, .92, 0, 1.98, 1.38, 1.90, leafMid, 1],
  [-1.72, .18, .62, 1.54, 1.16, 1.48, leafDark, 2],
  [1.68, .26, .58, 1.52, 1.14, 1.44, leafSun, 3],
  [.42, .22, -1.52, 1.58, 1.16, 1.50, leafDark, 4],
  [-.92, .28, -1.32, 1.40, 1.08, 1.36, leafMid, 5],
  [.94, 1.18, .68, 1.36, 1.02, 1.30, leafSun, 6],
  [-.85, 1.22, -.36, 1.32, 1.00, 1.26, leafSun, 7],
  [0, -.08, 1.42, 1.34, .94, 1.26, leafMid, 8],
  [1.52, .10, -1.15, 1.28, .96, 1.24, leafDark, 9],
  [-1.58, .58, -.48, 1.24, .94, 1.20, leafMid, 10],
 ]
 sprays(k,crown,lobes,opts)
 // Zero blobby core spheres — lush multi-layer crisscrossing real oak leaves from core to sunlit tips!
 const oakLeaf = r => k.leafBladeGeo(.52 + r() * .20, .38 + r() * .14, .34 + r() * .12, .052, 4, .68)
 addLeafScatter(k, crown, lobes.slice(0, 6), 150, oakLeaf, leafDark, 99, { spread: .72, droop: .82, inkW: .005 })
 addLeafScatter(k, crown, lobes.slice(0, 8), 155, oakLeaf, leafMid, 101, { spread: .96, droop: .72, inkW: .005 })
 addLeafScatter(k, crown, lobes.slice(2, 10), 145, oakLeaf, leafSun, 202, { spread: 1.08, droop: .58, inkW: .005 })

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'oak-tree', name: 'Cây sồi tán tròn', category: 'nature', height: 5.5 },
  update: wind,

 }
}

// 2. Pine Tree (ZERO hình nón! 7 tầng cành rủ cong + hàng trăm chùm lá kim xòe tự nhiên)
export function createPineTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'PineTree'
 const bark = k.toon('7c5e48', '4e392b', 'a28066')
 const pineDark = k.toon('4d826c', '2f584a', '72aa90', { side: T.DoubleSide })
 const pineMid = k.toon('629c7e', '3e6e58', '8cc4a2', { side: T.DoubleSide })
 const pineHi = k.toon('80b892', '528268', 'ace0b8', { side: T.DoubleSide })

 // Gently tapered natural trunk + visible roots
 k.branch(root, [[0, 0, 0], [.04, 1.8, -.03], [-.03, 3.6, .02], [0, 5.45, 0]], .30, .055, bark, .016, 12, 9)
 for (let i = 0; i < 4; i++) {
  const a = i * k.pi / 2 + .5
  k.branch(root, [[Math.cos(a) * .16, .35, Math.sin(a) * .16], [Math.cos(a) * .45, .04, Math.sin(a) * .45]], .10, .03, bark, .010, 4, 6)
 }

 // Build 7 radial tiers of drooping boughs packed with fan-shaped needle-spray fronds!
 const crown = k.group(root, 0, 0, 0)
 const rand = k.rng(42)
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 const darkGeos = [], midGeos = [], hiGeos = []

 const tiers = 11
 for (let tier = 0; tier < tiers; tier++) {
  const frac = tier / (tiers - 1) // 0 bottom -> 1 top
  const ty = 1.05 + frac * 4.15 + .08*Math.sin(tier*4)
  const boughLen = 2.72 * Math.pow(1 - frac * .80, .82)
  const boughCount = Math.max(5, Math.round(10 - frac * 4.5))
  for (let b = 0; b < boughCount; b++) {
   const a = (b / boughCount) * k.pi * 2 + tier * .58 + (rand() - .5) * .25
   const dirX = Math.cos(a), dirZ = Math.sin(a)
   // Inner woody bough for lower 4 tiers
   if (tier < tiers) {
    k.branch(crown, [
     [0, ty, 0],
     [dirX * boughLen * .48, ty - .22, dirZ * boughLen * .48],
     [dirX * boughLen * .84, ty - .32, dirZ * boughLen * .84],
    ], .062 - tier * .005, .020, bark, .008, 4, 5)
   }
   // Each bough carries 4-7 radiating serrated needle-spray fans (upper & lower sprigs)
   const sprays = Math.max(3, Math.round(7 - frac * 3.0))
   for (let sp = 0; sp < sprays; sp++) {
    const sf = (sp + .5) / sprays
    const rPos = boughLen * (.16 + sf * .86)
    const sag = -sf * sf * (.38 - frac * .18) + Math.sin(sf * k.pi) * .08
    const bx = dirX * rPos, by = ty + sag, bz = dirZ * rPos
    // Fan of 5 jagged needle clusters per station
    for (const sideAng of [-.77,-.4,0,.4,.77]) {
     const len = (.88 + (1 - frac) * .40) * (1 - sf * .20) * (.85 + rand() * .32)
     const wid = len * (.28 + rand() * .16)
     const bl = k.leafBladeGeo(len, wid, .22 - frac * .12, .055, 4, .58)
     const pitch = 1.14 - frac * .38 + (rand() - .5) * .18
     e.set(pitch, Math.PI/2 - a + sideAng, (rand() - .5) * .35, 'YXZ')
     q.setFromEuler(e); p.set(bx, by, bz); s.setScalar(1)
     m4.compose(p, q, s); bl.applyMatrix4(m4)
     if (sideAng === 0 && tier >= 3) hiGeos.push(bl)
     else if (tier <= 2 && sf < .5) darkGeos.push(bl)
     else midGeos.push(bl)
    }
   }
  }
 }
 // Top vertical needle leader crown
 for (let i = 0; i < 6; i++) {
  const a = (i / 6) * k.pi * 2
  const bl = k.leafBladeGeo(.62, .22, .12, .04, 4, .62)
  e.set(.32, a, 0, 'YXZ'); q.setFromEuler(e); p.set(0, 5.22, 0); s.setScalar(1)
  m4.compose(p, q, s); bl.applyMatrix4(m4); hiGeos.push(bl)
 }
 if (darkGeos.length) k.mesh(crown, k.mergeGeos(darkGeos), pineDark, .009)
 if (midGeos.length) k.mesh(crown, k.mergeGeos(midGeos), pineMid, .009)
 if (hiGeos.length) k.mesh(crown, k.mergeGeos(hiGeos), pineHi, .009)

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'pine-tree', name: 'Cây thông nhiều tầng', category: 'nature', height: 6.0 },
  update: wind,

 }
}

// 3. Sakura Tree (thân anh đào nghiêng + tán hoa điêu khắc + 65 bông hoa 5 cánh + 18 cánh hoa rơi xoay)
export function createSakuraTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'SakuraTree'
 const bark = k.toon('765a5e', '4e3a42', '9a7b80')
 const pinkDeep = k.toon('e8a2ba', 'b66e8e', 'f8cadb', { side: T.DoubleSide })
 const pinkMid = k.toon('f4bed0', 'c484a2', 'ffe2ec', { side: T.DoubleSide })
 const pinkPale = k.toon('fce0ea', 'd4a4ba', 'ffffff', { side: T.DoubleSide })
 const centerM = k.toon('ffe084', 'cf9e42', 'fff4c2')

 // Graceful artistic leaning cherry trunk + gnarled branches + roots
 k.branch(root, [[0, 0, 0], [.14, .85, .05], [.26, 1.72, -.08], [.12, 2.55, -.05], [-.06, 3.15, .04]], .36, .14, bark, .018, 12, 9)
 const branches = [
  [[.20, 2.08, -.06], [-.72, 2.66, .52], [-1.98, 3.18, .92]],
  [[.18, 2.28, -.06], [1.35, 2.92, .28], [2.32, 3.36, .52]],
  [[.12, 2.45, -.05], [-.38, 3.04, -1.02], [-.98, 3.55, -1.78]],
  [[.14, 2.55, -.05], [.94, 3.22, -.82], [1.72, 3.68, -1.42]],
 ]
 for (const br of branches) k.branch(root, br, .14, .048, bark, .013, 7, 7)
 for (let i = 0; i < 4; i++) {
  const a = i * k.pi / 2 + .2
  k.branch(root, [[Math.cos(a) * .16, .42, Math.sin(a) * .16], [Math.cos(a) * .62, .03, Math.sin(a) * .62]], .13, .035, bark, .011, 5, 6)
 }

 // Expansive layered sakura blossom crown (~1.55x wider!)
 const crown = k.group(root, 0, 3.52, 0)
 const lobes = [
  [0, .86, 0, 2.12, 1.28, 2.02, pinkMid, 11],
  [-1.88, .12, .74, 1.62, 1.02, 1.52, pinkDeep, 12],
  [1.92, .26, .42, 1.64, 1.04, 1.50, pinkPale, 13],
  [-.88, .28, -1.50, 1.52, .98, 1.44, pinkDeep, 14],
  [1.36, .52, -1.22, 1.48, .96, 1.38, pinkMid, 15],
  [.52, 1.22, .60, 1.42, .90, 1.34, pinkPale, 16],
  [-.82, 1.12, -.20, 1.34, .88, 1.26, pinkPale, 17],
  [.12, .08, 1.55, 1.40, .86, 1.32, pinkMid, 18],
 ]
 sprays(k,crown,lobes,opts)
 // Zero blobby sakura cores — dense layered 5-petal sakura blossoms stacked deep & light across the wide crown!
 const makeBlossom = (sz) => {
  const parts = []
  for (let p = 0; p < 5; p++) {
   const pt = k.petalGeo(sz, sz * .68, sz * .18, 3)
   pt.rotateY((p / 5) * k.pi * 2)
   parts.push(pt)
  }
  return k.mergeGeos(parts)
 }
 addLeafScatter(k, crown, lobes, 92, r => makeBlossom(.30 + r() * .11), pinkDeep, 300, { spread: .74, droop: .60, inkW: .005 })
 addLeafScatter(k, crown, lobes, 98, r => makeBlossom(.29 + r() * .11), pinkMid, 301, { spread: .96, droop: .45, inkW: .005 })
 addLeafScatter(k, crown, lobes.slice(0, 7), 86, r => makeBlossom(.27 + r() * .10), pinkPale, 302, { spread: 1.08, droop: .35, inkW: .005 })

 // Ground fallen petals (real curved petals!)
 const groundGeos = []
 const rand = k.rng(55)
 for (let i = 0; i < 24; i++) {
  const a = rand() * k.pi * 2, d = .55 + rand() * 1.9
  const pt = k.petalGeo(.16, .11, .025, 3)
  pt.rotateY(rand() * k.pi * 2)
  pt.translate(Math.cos(a) * d, .015, Math.sin(a) * d)
  groundGeos.push(pt)
 }
 k.mesh(root, k.mergeGeos(groundGeos), pinkPale, 0)

 // Animated fluttering curved sakura petals
 const petals = []
 const pGeo = k.petalGeo(.18, .12, .035, 3)
 for (let i = 0; i < 18; i++) {
  const p = k.mesh(root, pGeo, i % 2 ? pinkPale : pinkMid, 0)
  petals.push({ m: p, phase: i * .58, rad: .7 + (i % 5) * .42, h0: 2.9 + (i % 4) * .45, spd: .34 + (i % 3) * .08 })
 }

 const wind=grow(k,root,opts,petals)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'sakura-tree', name: 'Cây anh đào hoa rơi', category: 'nature', height: 5.3 },
  update(t) {
   wind(t)
   for (const p of petals) {
    const f = ((t * p.spd + p.phase) % 2.8) / 2.8
    const ang = p.phase * 2.1 + f * 3.2
    p.m.position.set(
     Math.cos(ang) * p.rad + Math.sin(t * 2.2 + p.phase) * .28,
     Math.max(.04, p.h0 * (1 - f)),
     Math.sin(ang) * p.rad + Math.cos(t * 1.9 + p.phase) * .24
    )
    p.m.rotation.set(t * 2.6 + p.phase, t * 2.1, Math.sin(t * 3.1 + p.phase) * 1.1)
   }
  },
 }
}

// 4. Palm Tree (thân cong đốt sợi + 12 tàu lá dừa uốn cong với 26 lá chét vát mỗi tàu!)
export function createPalmTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'PalmTree'
 const trunkA = k.toon('b08c68', '7c5e42', 'd2b08a')
 const trunkB = k.toon('9c7856', '6a4e36', 'be9b76')
 const frondM = k.toon('74b86e', '447e48', 'a2dc92', { side: T.DoubleSide })
 const frondHi = k.toon('92cc7c', '5c9456', 'c0ec9e', { side: T.DoubleSide })
 const cocoM = k.toon('7a5238', '4e3220', '9e7052')

 // Sandy coastal mound + curved beach grass
 k.mesh(root, k.foliageClusterGeo(.95, .20, .92, 44, 2), k.toon('e8d6b4', 'bfa884', 'faf0d8'), .012).position.y = .04
 const pts = [[0, 0, 0], [.18, 1.35, .06], [.48, 2.75, .09], [.72, 4.15, .04], [.78, 5.15, -.04]]
 const curve = new T.CatmullRomCurve3(pts.map(p => k.V(...p)))
 // Fibrous segmented trunk rings with stepped bark overlap
 const segs = 15
 for (let i = 0; i < segs; i++) {
  const t0 = i / segs, t1 = (i + 1) / segs
  const p0 = curve.getPoint(t0), p1 = curve.getPoint(t1)
  const mid = p0.clone().lerp(p1, .5)
  const r0 = .31 * (1 - t0 * .52), r1 = .31 * (1 - t1 * .52)
  // Slight flared collar at top of each palm bark segment
  const seg = k.cyl(root, mid.x, mid.y, mid.z, r1 * 1.14, r0 * .94, p0.distanceTo(p1) * 1.12, i % 2 ? trunkA : trunkB, .012, 10)
  seg.quaternion.setFromUnitVectors(k.V(0, 1, 0), p1.clone().sub(p0).normalize())
 }

 const top = curve.getPoint(1)
 const head = k.group(root, top.x, top.y, top.z)
 // Hanging cluster of ovoid coconuts
 for (let i = 0; i < 4; i++) {
  const a = i * (k.pi / 2) + .35
  const c = k.ball(head, Math.cos(a) * .22, -.20 - (i % 2) * .06, Math.sin(a) * .22, .16, .20, .15, cocoM, .011, 10)
  c.rotation.z = Math.cos(a) * .25
 }

 // 12 arching palm fronds with 26 individual drooping V-creased leaflets each (merged per frond!)
 const fronds = []
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 for (let f = 0; f < 12; f++) {
  const fg = k.group(head, 0, .06, 0)
  const upper = f >= 7
  const yaw = (f % 7) * (k.pi * 2 / 7) + (upper ? .42 : 0)
  fg.rotation.y = yaw
  const fLen = upper ? 2.15 : 2.65
  const archH = upper ? .72 : .42
  const dropEnd = upper ? .12 : -.68
  const spine = new T.CatmullRomCurve3([
   k.V(0, 0, 0),
   k.V(0, archH * .88, fLen * .32),
   k.V(0, archH * .65, fLen * .68),
   k.V(0, dropEnd, fLen),
  ])
  // Central frond rachis stem
  k.branch(fg, [
   [0, 0, 0],
   [0, archH * .88, fLen * .32],
   [0, archH * .65, fLen * .68],
   [0, dropEnd, fLen],
  ], .042, .012, frondM, .006, 8, 5)

  // 13 pairs of curved drooping leaflets along both sides of the spine
  const leafGeos = []
  for (let i = 1; i <= 21; i++) {
   const t = i / 21.5
   const pt = spine.getPoint(t)
   const tan = spine.getTangent(t).normalize()
   const env = Math.sin(Math.pow(t, .72) * k.pi)
   const ll = (.36 + env * .62) * (upper ? .86 : 1)
   const lw = .095 + env * .045
   for (const side of [-1, 1]) {
    const lf = k.leafBladeGeo(ll, lw, .42, .025, 4, .7)
    // Angle outward along frond, swept forward & drooping downward gracefully
    const basePitch = Math.atan2(-tan.y, Math.hypot(tan.x, tan.z))
    e.set(1.38 + basePitch * .55 + t * .25, side * (1.12 - t * .42), side * .38, 'YXZ')
    q.setFromEuler(e); p.copy(pt); s.setScalar(1)
    m4.compose(p, q, s); lf.applyMatrix4(m4)
    leafGeos.push(lf)
   }
  }
  k.mesh(fg, k.mergeGeos(leafGeos), upper ? frondHi : frondM, .006)
  fronds.push({ g: fg, baseX: 0, phase: f * .7 })
 }

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'palm-tree', name: 'Cây dừa nhiệt đới', category: 'nature', height: 6.2 },
  update: wind,

 }
}

// 5. Maple Tree (thân cong + tán thu hữu cơ + 125 lá phong 5 thùy thật!)
export function createMapleTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'MapleTree'
 const bark = k.toon('7a5c4c', '4e382e', '9e7e6c')
 const redM = k.toon('e07a62', 'a84c3e', 'f8a48c', { side: T.DoubleSide })
 const orangeM = k.toon('ee9c64', 'b86a3a', 'ffc490', { side: T.DoubleSide })
 const goldM = k.toon('f2c268', 'bc8a3a', 'ffe29c', { side: T.DoubleSide })

 k.branch(root, [[0, 0, 0], [-.10, .82, .06], [.08, 1.65, -.05], [-.04, 2.52, .02], [0, 3.12, 0]], .38, .15, bark, .018, 12, 9)
 const boughs = [
  [[0, 2.22, 0], [.95, 2.80, .38], [1.88, 3.32, .74]],
  [[0, 2.30, 0], [-.90, 2.90, .32], [-1.82, 3.42, .60]],
  [[0, 2.40, 0], [.20, 3.04, -.90], [.46, 3.58, -1.65]],
 ]
 for (const b of boughs) k.branch(root, b, .14, .052, bark, .013, 6, 7)
 for (let i = 0; i < 4; i++) {
  const a = i * k.pi / 2 + .4
  k.branch(root, [[Math.cos(a) * .18, .45, Math.sin(a) * .18], [Math.cos(a) * .68, .03, Math.sin(a) * .68]], .14, .038, bark, .011, 5, 6)
 }

 const crown = k.group(root, 0, 3.58, 0)
 const lobes = [
  [0, .84, 0, 1.94, 1.34, 1.86, redM, 21],
  [-1.68, .18, .54, 1.54, 1.12, 1.48, orangeM, 22],
  [1.66, .24, .46, 1.52, 1.12, 1.44, redM, 23],
  [.32, .22, -1.48, 1.54, 1.12, 1.46, orangeM, 24],
  [-.78, .32, -1.28, 1.36, 1.04, 1.32, redM, 25],
  [.86, 1.16, .66, 1.30, .98, 1.24, goldM, 26],
  [-.82, 1.20, -.30, 1.26, .94, 1.22, goldM, 27],
  [0, .05, 1.48, 1.36, .96, 1.28, orangeM, 28],
  [1.45, .14, -1.12, 1.28, .96, 1.22, redM, 29],
 ]
 sprays(k,crown,lobes,opts)
 // Zero blobby cores — 350 real 5-lobed maple leaves layered deep red -> orange -> bright gold across the wide crown!
 addLeafScatter(k, crown, lobes.slice(0, 6), 125, r => k.mapleLeafGeo(.52 + r() * .20), redM, 401, { spread: .76, droop: .55, inkW: .005 })
 addLeafScatter(k, crown, lobes.slice(1, 9), 120, r => k.mapleLeafGeo(.48 + r() * .18), orangeM, 402, { spread: .98, droop: .45, inkW: .005 })
 addLeafScatter(k, crown, lobes.slice(3, 9), 105, r => k.mapleLeafGeo(.46 + r() * .18), goldM, 403, { spread: 1.08, droop: .35, inkW: .005 })

 // Falling maple leaves
 const fallers = []
 const fGeo = k.mapleLeafGeo(.26)
 for (let i = 0; i < 8; i++) {
  const m = k.mesh(root, fGeo, i % 3 === 0 ? goldM : i % 2 ? orangeM : redM, 0)
  fallers.push({ m, ph: i * .9, rad: .75 + (i % 4) * .38, h0: 3.1 + (i % 3) * .4 })
 }

 const wind=grow(k,root,opts,fallers)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'maple-tree', name: 'Cây phong thu đỏ', category: 'nature', height: 5.4 },
  update(t) {
   wind(t)
   for (const fl of fallers) {
    const f = ((t * .32 + fl.ph) % 2.8) / 2.8
    fl.m.position.set(Math.cos(fl.ph + f * 2.4) * fl.rad + Math.sin(t * 1.8 + fl.ph) * .25, Math.max(.04, fl.h0 * (1 - f)), Math.sin(fl.ph + f * 2.4) * fl.rad)
    fl.m.rotation.set(t * 2.0 + fl.ph, t * 1.7, Math.sin(t * 2.5 + fl.ph) * .9)
   }
  },
 }
}

// 6. Willow Tree (ZERO ống thẳng! 38 dải cành liễu rủ uốn mềm gắn hàng trăm lá liễu thon nhọn đung đưa)
export function createWillowTree(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'WillowTree'
 const bark = k.toon('7c6654', '503f34', 'a08874')
 const vineM = k.toon('6ba064', '426e44', '92c688')
 const leafDark = k.toon('70ac6e', '46784c', '98d092', { side: T.DoubleSide })
 const leafMid = k.toon('8cc47e', '5c9058', 'b8e6a6', { side: T.DoubleSide })
 const leafHi = k.toon('a8d88e', '72a466', 'd4f2b8', { side: T.DoubleSide })

 // Gnarled leaning riverbank willow trunk + arching umbrella boughs + roots
 k.branch(root, [[0, 0, 0], [.14, .88, .08], [.22, 1.88, .02], [.10, 2.88, -.04], [-.02, 3.55, 0]], .38, .15, bark, .018, 12, 10)
 for (let i = 0; i < 5; i++) {
  const a = (i / 5) * k.pi * 2 + .2
  k.branch(root, [[Math.cos(a) * .18, .48, Math.sin(a) * .18], [Math.cos(a) * .68, .03, Math.sin(a) * .68]], .14, .036, bark, .011, 5, 6)
  // Arching wide umbrella limbs
  k.branch(root, [
   [.08, 2.75, 0],
   [Math.cos(a) * 1.15, 3.55, Math.sin(a) * 1.15],
   [Math.cos(a) * 2.25, 3.30, Math.sin(a) * 2.25],
  ], .14, .048, bark, .012, 7, 6)
 }

 // Grand sweeping wide willow umbrella crown (~1.5x broader!)
 const topCrown = k.group(root, 0, 3.72, 0)
 const topLobes = [
  [0, .82, 0, 2.24, 1.36, 2.18, leafMid, 31],
  [-1.42, .28, .85, 1.64, 1.12, 1.58, leafDark, 32],
  [1.45, .34, .70, 1.62, 1.10, 1.54, leafHi, 33],
  [.24, .30, -1.40, 1.66, 1.12, 1.58, leafDark, 34],
  [-.96, .54, -1.06, 1.46, 1.04, 1.40, leafMid, 35],
  [.66, 1.08, .36, 1.36, .96, 1.32, leafHi, 36],
 ]
 sprays(k,topCrown,topLobes,opts)
 addLeafScatter(k, topCrown, topLobes, 125, r => k.leafBladeGeo(.52 + r() * .16, .18 + r() * .06, .38, .026, 4, .70), leafDark, 500, { spread: .76, droop: .95, inkW: .004 })
 addLeafScatter(k, topCrown, topLobes, 135, r => k.leafBladeGeo(.48 + r() * .16, .16 + r() * .06, .38, .026, 4, .70), leafHi, 501, { spread: 1.04, droop: 1.05, inkW: .004 })

 // 38 graceful cascading willow vines in 4 independently swaying curtain clusters!
 // Each vine is a curved slender stem draped with 14 pairs of narrow lance-shaped willow leaves!
 
 const rand = k.rng(88)
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 for (let gIdx = 0; gIdx < 4; gIdx++) {
  const sg = k.group(root, 0, 3.58, 0)
  const vineGeos = [], leafGeosA = [], leafGeosB = []
  // Wider outer & inner cascading curtain rings!
  const rings = [
   { count: 6, rMin: 1.78, rMax: 2.52, lMin: 2.45, lMax: 3.30, yOff: .02 },
   { count: 4, rMin: .95, rMax: 1.65, lMin: 2.05, lMax: 2.85, yOff: .18 },
  ]
  for (const ring of rings) {
   for (let i = 0; i < ring.count; i++) {
    const a = ((i * 4 + gIdx) / (ring.count * 4)) * k.pi * 2 + (rand() - .5) * .22
    const rad = ring.rMin + rand() * (ring.rMax - ring.rMin)
    const len = ring.lMin + rand() * (ring.lMax - ring.lMin)
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad
    const outX = Math.cos(a), outZ = Math.sin(a)
    // Graceful drooping S-curve vine
    const vCurve = new T.CatmullRomCurve3([
     k.V(sx * .82, ring.yOff + .12, sz * .82),
     k.V(sx * 1.03, ring.yOff - len * .28, sz * 1.03),
     k.V(sx * 1.08 + outX * .08, ring.yOff - len * .66, sz * 1.08 + outZ * .08),
     k.V(sx * 1.04 + outX * .14, ring.yOff - len, sz * 1.04 + outZ * .14),
    ])
    vineGeos.push(new T.TubeGeometry(vCurve, 7, .016, 4, false))
    // Attach pairs of narrow lance-shaped willow leaves all down the vine!
    const pairs = 15
    for (let j = 1; j <= pairs; j++) {
     const t = j / (pairs + .5)
     const pt = vCurve.getPoint(t)
     const leafLen = (.34 - t * .08) * (.85 + rand() * .32)
     const leafWid = .078 + rand() * .026
     for (const side of [-1, 1]) {
      const lf = k.leafBladeGeo(leafLen, leafWid, .22, .018, 4, .68)
      // Hang nearly vertically downward with slight natural flare outward & twist
      e.set(k.pi - .34 - rand() * .26, a + side * (.75 + rand() * .45), side * .28, 'YXZ')
      q.setFromEuler(e); p.copy(pt); s.setScalar(1)
      m4.compose(p, q, s); lf.applyMatrix4(m4)
      ;(j % 3 === 0 ? leafGeosB : leafGeosA).push(lf)
     }
    }
   }
  }
  k.mesh(sg, k.mergeGeos(vineGeos), vineM, 0)
  k.mesh(sg, k.mergeGeos(leafGeosA), gIdx % 2 ? leafMid : leafDark, .005)
  k.mesh(sg, k.mergeGeos(leafGeosB), leafHi, .005)
  sg.children.forEach(m=>m.userData.curtain=true)
 }

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'willow-tree', name: 'Cây liễu rủ', category: 'nature', height: 4.8 },
  update: wind,

 }
}

// 7. Bush (bụi cây hữu cơ gồ ghề + 55 chiếc lá nhô viền + 7 bông hoa 5 cánh khum)
export function createBush(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'Bush'
 const dark = k.toon('5e9c68', '3a6c48', '84c48c', { side: T.DoubleSide })
 const mid = k.toon('7ac078', '4c8652', 'a4e09c', { side: T.DoubleSide })
 const hi = k.toon('9cd88a', '68a060', 'c8f2b0', { side: T.DoubleSide })
 const flM1 = k.toon('f8b4c8', 'ca7a98', 'ffe2ec', { side: T.DoubleSide })
 const flM2 = k.toon('ffe084', 'ca9e42', 'fff4c2', { side: T.DoubleSide })
 const centerM = k.toon('f4be5e', 'bc8430', 'ffe49c')

 const lobes = [
  [0, .68, 0, 1.18, .86, 1.10, mid, 61],
  [-.80, .48, .28, .82, .64, .76, dark, 62],
  [.82, .52, -.18, .78, .62, .74, hi, 63],
  [.20, .58, .74, .70, .56, .66, mid, 64],
  [-.28, .54, -.68, .72, .56, .68, dark, 65],
 ]
 sprays(k,root,lobes,opts)
 addLeafScatter(k, root, lobes, 96, r => k.leafBladeGeo(.42 + r() * .14, .25 + r() * .08, .26, .035, 4, .7), dark, 600, { spread: .76, droop: .55, inkW: .005 })
 addLeafScatter(k, root, lobes, 108, r => k.leafBladeGeo(.40 + r() * .14, .22 + r() * .07, .25, .035, 4, .7), hi, 601, { spread: 1.06, droop: .45, inkW: .005 })

 // 7 real sculpted 5-petal flowers tucked into the wider bush
 const flPos = [[-.68, .98, .58], [.56, 1.12, .50], [-.08, 1.38, .10], [.88, .86, -.18], [-.84, .76, -.36], [.22, .94, .96], [-.28, 1.04, -.72]]
 flPos.forEach(([x, y, z], idx) => {
  const fg = k.group(root, x, y, z)
  fg.lookAt(x * 2, y * 2 + .6, z * 2)
  const parts = []
  for (let p = 0; p < 5; p++) {
   const pt = k.petalGeo(.14, .095, .025, 3)
   pt.rotateX(k.pi / 2)
   pt.rotateZ((p / 5) * k.pi * 2)
   parts.push(pt)
  }
  k.mesh(fg, k.mergeGeos(parts), idx % 2 ? flM2 : flM1, .004)
  k.ball(fg, 0, 0, .02, .042, .042, .025, centerM, 0, 7)
 })

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return { root, update:wind, meta: { id: 'bush', name: 'Bụi cây có hoa', category: 'nature', height: 1.15 } }
}

// 8. Grass Patch (48 ngọn cỏ cong mềm uốn lượn V-crease, đung đưa theo sóng gió!)
export function createGrassPatch(T, opts = {}) {
 const k = createKit(T, {pastel:0,...opts})
 const root = new T.Group(); root.name = 'GrassPatch'
 const gDark = k.toon('5e9c64', '3a6a44', '82c286', { side: T.DoubleSide })
 const gMid = k.toon('7cc076', '4c864e', 'a6e09a', { side: T.DoubleSide })
 const gSun = k.toon('a0d884', '6a9e58', 'ccf0ae', { side: T.DoubleSide })

 // Soft mossy earth base tuft
 k.mesh(root, k.foliageClusterGeo(.66, .10, .62, 71, 2), k.toon('8ab272', '5a7e4a', 'b0d494'), .008).position.y = .02

 const tufts = []
 const rand = k.rng(77)
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 // Build 3 animated sway layers of genuinely arching curved grass blades (48 blades total!)
 const layers = [
  { mat: gDark, count: 62, hMin: .36, hMax: .68, rMax: .56 },
  { mat: gMid, count: 56, hMin: .48, hMax: .86, rMax: .48 },
  { mat: gSun, count: 46, hMin: .52, hMax: .94, rMax: .36 },
 ]
 layers.forEach((L, li) => {
  const tg = k.group(root, 0, 0, 0)
  const geos = []
  for (let i = 0; i < L.count; i++) {
   const a = (i / L.count) * k.pi * 2 + rand() * .6
   const rad = Math.sqrt(rand()) * L.rMax
   const h = L.hMin + rand() * (L.hMax - L.hMin)
   const wid = .026 + rand() * .04
   const arch = .26 + rand() * .34
   const bl = k.leafBladeGeo(h, wid, arch, .022, 5, .78)
   e.set(.08 + rand() * .28, Math.PI/2-a, (rand() - .5) * .24, 'YXZ')
   q.setFromEuler(e); p.set(Math.cos(a) * rad, .01, Math.sin(a) * rad); s.setScalar(1)
   m4.compose(p, q, s); bl.applyMatrix4(m4)
   geos.push(bl)
  }
  k.mesh(tg, k.mergeGeos(geos), L.mat, .005)
  tufts.push({ g: tg, ph: li * 1.1 })
 })

 const wind=grow(k,root,opts)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'grass-patch', name: 'Khóm cỏ xanh', category: 'nature', height: .95 },
  update: wind,

 }
}

// 9. Flower Bed (thân cong tự nhiên + 16 lá gốc cong + 12 bông hoa nhiều cánh khum 3 loài)
export function createFlowerBed(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'FlowerBed'
 const leafM = k.toon('72b470', '467e4a', '9cd896', { side: T.DoubleSide })
 const stemM = k.toon('5e9c5e', '3a6a3e', '84c082')
 const centerY = k.toon('f6c85e', 'be8c2e', 'ffe89c')
 const palettes = [
  k.toon('f6a8c0', 'c46c8e', 'ffdce8', { side: T.DoubleSide }), // pastel pink cosmos
  k.toon('fce082', 'c8a03c', 'fff6c2', { side: T.DoubleSide }), // buttercup yellow
  k.toon('9ecaf8', '6492ca', 'd6ecff', { side: T.DoubleSide }), // sky blue anemone
  k.toon('f8f4ee', 'ccc4d0', 'ffffff', { side: T.DoubleSide }), // daisy white
  k.toon('c8aef6', '8c6ec4', 'eadcff', { side: T.DoubleSide }), // lavender
 ]

 // Natural moss/soil mound + 18 curved ovate basal leaves + grass sprigs
 k.mesh(root, k.foliageClusterGeo(.92, .12, .74, 81, 2), k.toon('7eb06e', '507c48', 'a8d492'), .009).position.y = .03
 const rand = k.rng(91)
 const basalGeos = []
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 for (let i = 0; i < 20; i++) {
  const a = (i / 20) * k.pi * 2 + rand() * .35
  const r = .22 + rand() * .55
  const isGrass = i % 3 === 0
  const bl = k.leafBladeGeo(isGrass ? .44 + rand() * .16 : .34 + rand() * .12, isGrass ? .06 : .18, .42, .028, 4, .7)
  e.set(isGrass ? .24 : .82, a, (rand() - .5) * .3, 'YXZ')
  q.setFromEuler(e); p.set(Math.cos(a) * r, .04, Math.sin(a) * r * .82); s.setScalar(1)
  m4.compose(p, q, s); bl.applyMatrix4(m4)
  basalGeos.push(bl)
 }
 k.mesh(root, k.mergeGeos(basalGeos), leafM, .005)

 // 11 curved arching stems with real sculpted cupped multi-petal flowers
 
 const spots = [
  [-.52, .18, .62, 0], [-.18, -.22, .78, 1], [.22, .25, .72, 2], [.56, -.10, .60, 3],
  [-.36, -.32, .56, 4], [.02, .05, .88, 0], [.42, .32, .64, 1], [-.62, -.12, .52, 2],
  [.26, -.36, .66, 3], [-.10, .38, .62, 4], [.62, .16, .54, 0],
 ]
 spots.forEach(([x, z, h, ci], idx) => {
  const fg = k.group(root, x, .04, z)
  const leanX = (rand() - .5) * .18, leanZ = (rand() - .5) * .18
  // Curved stem
  k.branch(fg, [[0, 0, 0], [leanX * .5, h * .55, leanZ * .5], [leanX, h, leanZ]], .024, .016, stemM, .005, 6, 5)
  // Small leaf halfway up stem
  const sl = k.leafBladeGeo(.22, .10, .32, .02, 3, .7)
  sl.rotateX(.85); sl.rotateY(idx * 1.4); sl.translate(leanX * .45, h * .46, leanZ * .45)
  k.mesh(fg, sl, leafM, .004)
  // Flower head tilted slightly toward sunlight
  const head = k.group(fg, leanX, h, leanZ)
  head.rotation.set(.18 + (rand() - .5) * .25, rand() * k.pi * 2, (rand() - .5) * .25)
  const nPetals = ci === 3 ? 7 : ci === 1 ? 5 : 6
  const pLen = .20 + (idx % 3) * .03
  const pWid = ci === 3 ? .11 : .15
  const cup = ci === 1 ? .085 : .042
  const pParts = []
  for (let j = 0; j < nPetals; j++) {
   const pt = k.petalGeo(pLen, pWid, cup, 4)
   pt.rotateY((j / nPetals) * k.pi * 2)
   pParts.push(pt)
  }
  k.mesh(head, k.mergeGeos(pParts), palettes[ci], .005)
  // Calyx underneath + pollen center dome
  k.ball(head, 0, .03, 0, .068, .042, .068, centerY, .004, 8)
  for(let j=0;j<9;j++)k.ball(head,.048*Math.sin(j*.698),.056,.048*Math.cos(j*.698),.012,.017,.012,k.tone('f49e37'),0,6)

 })

 const wind=grow(k,root,opts)
 k.applyOpts(root,opts)
 return {root,update:wind,meta:{id:'flower-bed',name:'Khóm hoa 5 cánh',category:'nature',height:1.0}}
}

// 10. Small Rock Cluster (đá chẻ vát nhiều mặt địa chất + nhánh cỏ khe đá)
export function createRockSmall(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'RockSmall'
 const r1 = k.toon('a2a9b4', '6c7384', 'cbd2dc')
 const r2 = k.toon('8d94a2', '5a6072', 'b6bcc8')
 const grassM = k.toon('7cbe78', '4e8452', 'a8e09e', { side: T.DoubleSide })
 k.mesh(root, k.rockGeo(.58, .36, .48, 3, 6), r1, .016).position.set(0, .18, 0)
 k.mesh(root, k.rockGeo(.38, .25, .34, 9, 6), r2, .014).position.set(.46, .12, .22)
 k.mesh(root, k.rockGeo(.26, .18, .24, 15, 6), r1, .012).position.set(-.40, .09, .26)
 k.mesh(root, k.rockGeo(.20, .13, .18, 22, 1), r2, .010).position.set(.18, .06, -.36)
 // Tiny grass blades emerging from rock crevice
 const gGeos = []
 for (let i = 0; i < 6; i++) {
  const b = k.leafBladeGeo(.24 + (i % 2) * .08, .048, .30, .014, 3, .7)
  b.rotateX(.22); b.rotateY(i * 1.1); b.translate(.26, .04, .18)
  gGeos.push(b)
 }
 k.mesh(root, k.mergeGeos(gGeos), grassM, 0)
 geology(k,root)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'rock-small', name: 'Cụm đá nhỏ', category: 'nature', height: .48 } }
}

// 11. Large Mossy Rock (tảng đá chẻ địa chất + rêu hữu cơ bám gờ + cỏ khe đá)
export function createRockLarge(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'RockLarge'
 const rM = k.toon('949ca8', '5f6678', 'bec5d0')
 const rDark = k.toon('7c8492', '4d5466', 'a4acb8')
 const moss = k.toon('7ebe76', '4c864e', 'a6de9a')
 const grassM = k.toon('86c87e', '548e56', 'b0e6a4', { side: T.DoubleSide })

 k.mesh(root, k.rockGeo(1.38, .98, 1.18, 21, 6), rM, .022).position.set(0, .52, 0)
 k.mesh(root, k.rockGeo(.78, .54, .68, 34, 6), rDark, .018).position.set(.96, .28, .36)
 k.mesh(root, k.rockGeo(.58, .40, .52, 47, 6), rM, .015).position.set(-.86, .22, -.30)
 // Sculpted bumpy organic moss mats draping over upper ledge (NOT a flat disc!)
 k.mesh(root, k.foliageClusterGeo(.88, .18, .72, 91, 2), moss, .012).position.set(-.08, .94, .05)
 k.mesh(root, k.foliageClusterGeo(.44, .14, .38, 92, 2), moss, .010).position.set(.56, .62, .30)
 // Tiny fern/grass cluster tucked beside stone
 const gGeos = []
 for (let i = 0; i < 9; i++) {
  const b = k.leafBladeGeo(.36 + (i % 3) * .08, .068, .34, .018, 4, .7)
  b.rotateX(.26); b.rotateY(i * .72); b.translate(.62, .05, .64)
  gGeos.push(b)
 }
 k.mesh(root, k.mergeGeos(gGeos), grassM, .004)
 geology(k,root)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'rock-large', name: 'Tảng đá lớn phủ rêu', category: 'nature', height: 1.3 } }
}

// 12. Cliff Boulder (khối đá vách địa tầng nhiều lớp + khe nứt + cỏ rêu vách)
export function createCliffBoulder(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'CliffBoulder'
 const cliffA = k.toon('8c90a0', '585c6e', 'b2b7c6')
 const cliffB = k.toon('767c8c', '4a4e60', '9da2b2')
 const grassM = k.toon('7ec076', '4c864e', 'a6e09a', { side: T.DoubleSide })

 k.mesh(root, k.rockGeo(1.72, 1.30, 1.48, 52, 6), cliffA, .024).position.set(0, .74, 0)
 k.mesh(root, k.rockGeo(1.24, 1.05, 1.12, 63, 6), cliffB, .020).position.set(-.25, 1.68, -.16)
 k.mesh(root, k.rockGeo(.88, .70, .82, 74, 6), cliffA, .018).position.set(.92, .44, .68)
 // Organic moss cap + drooping ledge grass
 k.mesh(root, k.foliageClusterGeo(.92, .20, .82, 75, 2), grassM, .013).position.set(-.22, 2.24, -.14)
 const gGeos = []
 for (let i = 0; i < 12; i++) {
  const a = (i / 12) * k.pi * 2
  const b = k.leafBladeGeo(.38, .072, .45, .02, 4, .7)
  b.rotateX(.55); b.rotateY(a); b.translate(-.22 + Math.cos(a) * .68, 2.16, -.14 + Math.sin(a) * .62)
  gGeos.push(b)
 }
 k.mesh(root, k.mergeGeos(gGeos), grassM, .004)
 geology(k,root)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'cliff-boulder', name: 'Mỏm đá vách tầng', category: 'nature', height: 2.6 } }
}

// 13. Mountain Peak (ZERO hình nón! Địa hình núi sống đá điêu khắc + shader chuyển tầng đồng cỏ/vách đá/tuyết bám hẻm mượt!)
export function createMountainPeak(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MountainPeak'
 const peakM = k.terrainToon({ maxH: 9.6, snowLine: .52, meadowLine: .24 })
 const spurM = k.terrainToon({ maxH: 5.4, snowLine: .74, meadowLine: .34, rock: '78849c', rockShade: '4d5872' })

 const main = k.alpineMountainGeos(6.8, 6.2, 9.6, 5, 85, 164)
 k.mesh(root, main.rock, peakM, .036)

 const spur = k.alpineMountainGeos(4.2, 3.8, 5.4, 13, 53, 90)
 const sg = k.group(root, -3.4, -.04, 1.5)
 k.mesh(sg, spur.rock, spurM, .028)

 foothillForest(k,root,opts,false)
 geology(k,root)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'mountain-peak', name: 'Ngọn núi đỉnh tuyết', category: 'nature', height: 9.8 } }
}

// 14. Mountain Range (dãy núi liền mạch chân oval hữu cơ + shader địa hình 3 tầng đồng cỏ/đá/tuyết không răng cưa + rừng thông)
export function createMountainRange(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'MountainRange'
 const W = 32, D = 15.0, H = 12.0
 const rangeM = k.terrainToon({ maxH: H, snowLine: .52, meadowLine: .34 })

 const rg = k.mountainRangeGeos(W, D, H, 7, 245, 124)
 k.mesh(root, rg.rock, rangeM, .040)

 foothillForest(k,root,opts,true)
 geology(k,root)
 k.applyOpts(root, opts)
 return { root, meta: { id: 'mountain-range', name: 'Dãy núi nhiều tầng', category: 'nature', height: 12.2 } }
}
