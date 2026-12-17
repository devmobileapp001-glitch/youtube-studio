// Vehicle Components (7 sculpted curved models with realistic rolling spoked wheels, suspension bounce & exhaust):
// Bicycle, Motorcycle, Retro Scooter, Curved Sedan, Adventure SUV, Pickup Truck, Curved-Nose School Bus.
// Orientation: faces +X (front = +X, rear = -X). Scale matched to Bo (height 2.76 units ~ 1.70m).
import { createKit } from '../core/toon.mjs'

// Detailed automotive rolling wheel: rounded tire + visible tread ribs + recessed alloy dish + 5-spoke star + brake caliper!
function addCarWheel(k, parent, x, y, z, r = .48, w = .30, opts = {}) {
 const { T, pi } = k
 const tireM = k.toon('363b48', '1e222c', '565d70')
 const treadM = k.toon('2c303c', '181b24', '464c5c')
 const rimM = k.toon('dce2ec', '98a2b6', 'ffffff')
 const dishM = k.toon('5e6678', '363c4a', '868fa4')
 const caliperM = k.toon('e26c64', 'a4423e', 'ff9890')

 const steerG = k.group(parent, x, y, z)
 // Stationary brake caliper visible slightly behind top-rear spokes
 const sideSign = z >= 0 ? 1 : -1
 k.box(steerG, -r * .26, r * .22, sideSign * (w * .14), r * .24, r * .34, w * .22, caliperM, .005)

 // Rotating assembly (tire + treads + alloy rim + 5 distinct star spokes + lug nuts)
 const spinG = k.group(steerG, 0, 0, 0)
 // Rounded-profile rubber tire using LatheGeometry (smooth bulbous tire shoulders, NOT a flat cylinder!)
 const hw = w * .5, rIn = r * .58
 const pts = [
  new T.Vector2(rIn, -hw * .82),
  new T.Vector2(r * .92, -hw),
  new T.Vector2(r, -hw * .72),
  new T.Vector2(r, hw * .72),
  new T.Vector2(r * .92, hw),
  new T.Vector2(rIn, hw * .82),
  new T.Vector2(rIn, -hw * .82),
 ]
 const tireG = new T.LatheGeometry(pts, 44)
 tireG.rotateX(pi / 2)
 k.mesh(spinG, tireG, tireM, .014)

 // Subtle tire tread lugs around circumference (10 lugs merged -> unmistakable tire rotation!)
 const treadGeos = []
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 for (let i = 0; i < 36; i++) {
  const a = (i / 36) * pi * 2
  const b = new T.BoxGeometry(.014, .039, w * .72)
  e.set(0, 0, a); q.setFromEuler(e); p.set(Math.cos(a) * (r-.005), Math.sin(a) * (r-.005), 0); s.setScalar(1)
  m4.compose(p, q, s); b.applyMatrix4(m4)
  treadGeos.push(b)
 }
 k.mesh(spinG, k.mergeGeos(treadGeos), treadM, 0)

 // Recessed dark wheel barrel + outer silver alloy lip
 const barrel = k.cyl(spinG, 0, 0, 0, rIn * .98, rIn * .98, w * .62, dishM, 0, 16)
 barrel.rotation.x = pi / 2
 k.torus(spinG, 0, 0, sideSign * (w * .36), rIn * .95, r * .075, rimM, .007, 18)

 // 5 sculpted star alloy spokes (bright silver over dark barrel -> crystal clear spinning motion!)
 const nSpokes = opts.spokes || 5
 const spokeGeos = []
 for (let i = 0; i < nSpokes; i++) {
  const a = (i / nSpokes) * pi * 2
  const sp = new T.BoxGeometry(rIn * .88, r * .13, w * .12)
  sp.translate(rIn * .44, 0, 0)
  e.set(0, 0, a); q.setFromEuler(e); p.set(0, 0, sideSign * (w * .34)); s.setScalar(1)
  m4.compose(p, q, s); sp.applyMatrix4(m4)
  spokeGeos.push(sp)
 }
 k.mesh(spinG, k.mergeGeos(spokeGeos), rimM, .005)
 // Center hubcap + chrome ring
 const hub = k.cyl(spinG, 0, 0, sideSign * (w * .38), r * .16, r * .18, w * .12, rimM, .006, 12)
 hub.rotation.x = pi / 2
 return { steer: steerG, spin: spinG, r }
}

// Detailed spoked two-wheeler wheel (bicycle / motorcycle / scooter) with visible rotating spokes + disc brake!
function addSpokedWheel(k, parent, x, y, z, r, tubeR, opts = {}) {
 const { T, pi } = k
 const tireM = k.toon('343844', '1c202a', '52586a')
 const rimM = k.toon('dce2ec', '98a2b6', 'ffffff')
 const whitewallM = k.toon('f4f0e8', 'c8c4cc', 'ffffff')
 const discM = k.toon('b2bac8', '747e92', 'dfe5f0')

 const wg = k.group(parent, x, r+tubeR, z)
 k.torus(wg, 0, 0, 0, r, tubeR, tireM, .012, 22)
 if (opts.whitewall) k.torus(wg, 0, 0, 0, r - tubeR * .62, tubeR * .48, whitewallM, 0, 20)
 k.torus(wg, 0, 0, 0, r - tubeR * .95, tubeR * .34, rimM, .006, 20)
 const hub = k.cyl(wg, 0, 0, 0, tubeR * .95, tubeR * .95, tubeR * 2.1, rimM, .006, 10)
 hub.rotation.x = pi / 2
 if (opts.disc) {
  const disc = k.cyl(wg, 0, 0, tubeR * .85, r * .44, r * .44, .022, discM, .005, 16)
  disc.rotation.x = pi / 2
 }
 const nSpokes = opts.spokes || 10
 const spGeos = []
 const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3()
 for (let i = 0; i < nSpokes; i++) {
  const a = (i / nSpokes) * pi * 2
  const sp = new T.CylinderGeometry(opts.thick || .012, opts.thick || .012, (r - tubeR) * 1.92, 5)
  e.set(0, 0, a); q.setFromEuler(e); p.set(0, 0, 0); s.setScalar(1)
  m4.compose(p, q, s); sp.applyMatrix4(m4)
  spGeos.push(sp)
 }
 k.mesh(wg, k.mergeGeos(spGeos), rimM, 0)
 return { spin: wg, r:r+tubeR }
}

// Helper: subtle animated exhaust puffs behind car tailpipe
function addExhaustPuffs(k, parent, x, y, z) {
 const smM = k.toon('eef0f6', 'c4cad8', 'ffffff', { opacity: .55 })
 const puffs = [0, 1, 2].map(i => ({
  m: k.mesh(parent, k.cloudPuffGeo(.11, .09, .10, 70 + i, .75), smM, 0),
  ph: i / 3, x0: x, y0: y, z0: z,
 }))
 return (t) => {
  for (const pf of puffs) {
   const u = (t * 1.15 + pf.ph) % 1
   pf.m.position.set(pf.x0 - u * .95, pf.y0 + u * .28 + Math.sin(u * 5) * .04, pf.z0 + Math.cos(u * 4 + pf.ph * 6) * .05)
   pf.m.scale.setScalar((.25+u)*Math.sin(u*Math.PI))
  }
 }
}

// 31. Bicycle (khung cong cổ điển + bánh 10 nan hoa quay rõ + bàn đạp quay đồng bộ + chắn bùn cong + giỏ bánh mì)
export function createBicycle(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'Bicycle'
 const frame = k.toon('6ea8e0', '4272ac', 'a6d2fa')
 const metal = k.toon('d2d8e4', '8e98ae', 'f4f7fc')
 const seatM = k.toon('8a644c', '5a3e2e', 'b28a6e')
 const basketM = k.toon('d6b482', '9c7c52', 'f4dab0')

 const wheels = [
  addSpokedWheel(k, root, -.88, .50, 0, .44, .058, { spokes: 13, thick: .006 }),
  addSpokedWheel(k, root, .88, .50, 0, .44, .058, { spokes: 13, thick: .006 }),
 ]
 // Curved arching mudguards hugging wheel radii
 const fMud = k.torus(root, .88, .50, 0, .52, .036, frame, .007, 14, k.pi * .65); fMud.rotation.z = .62
 const rMud = k.torus(root, -.88, .50, 0, .52, .036, frame, .007, 14, k.pi * .78); rMud.rotation.z = .55
 // Curved city cruiser frame (swan-neck downtube + stays)
 k.tube(root, [[-.88, .50, 0], [-.32, 1.10, 0], [.52, 1.12, 0], [.64, 1.24, 0]], .040, frame, .008)
 k.tube(root, [[-.14, .52, 0], [.18, .66, 0], [.58, 1.08, 0]], .042, frame, .008)
 k.tube(root, [[-.88, .50, 0], [-.14, .52, 0], [-.32, 1.10, 0]], .036, frame, .008)
 k.tube(root, [[.88, .50, -.07], [.64, 1.24, -.04]], .032, frame, .007)
 k.tube(root, [[.88, .50, .07], [.64, 1.24, .04]], .032, frame, .007)
 // Rotating crankset & pedals synced to wheels!
 const crankG = k.group(root, -.14, .52, 0)
 const ring = k.cyl(crankG, 0, 0, .065, .14, .14, .022, metal, .006, 14); ring.rotation.x = k.pi / 2
 k.tube(crankG, [[0, -.16, -.10], [0, 0, -.06], [0, 0, .06], [0, .16, .10]], .020, metal, .005)
 const pedals=[]
 pedals.push(k.roundBox(crankG, 0, .16, .15, .12, .032, .09, .01, seatM, .005))
 pedals.push(k.roundBox(crankG, 0, -.16, -.15, .12, .032, .09, .01, seatM, .005))
 // Swept-back curved handlebars + bell + headlamp
 k.tube(root, [[.64, 1.24, 0], [.56, 1.48, 0]], .032, metal, .007)
 k.tube(root, [[.44, 1.50, -.36], [.54, 1.50, -.14], [.56, 1.48, 0], [.54, 1.50, .14], [.44, 1.50, .36]], .026, metal, .007)
 k.ball(root, .52, 1.54, .16, .046, .036, .046, k.toon('f4ca62', 'be902e', 'ffe89c'), .005, 8)
 k.cyl(root, .76, 1.26, 0, .062, .052, .11, k.toon('fff4c4', 'd2be78', 'ffffff'), .006, 10).rotation.z = k.pi / 2
 // Contoured leather cruiser saddle + woven front basket with baguette & notebook + rear rack
 k.tube(root, [[-.32, 1.10, 0], [-.38, 1.32, 0]], .028, metal, .006)
 k.ball(root, -.40, 1.37, 0, .20, .058, .12, seatM, .008, 12)
 k.roundBox(root, .86, 1.20, 0, .34, .28, .38, .05, basketM, .009)
 const bag = k.ball(root, .84, 1.40, -.07, .072, .22, .068, k.toon('e2b074', 'ac7a42', 'fce0a8'), .006, 10); bag.rotation.z = -.24
 const nb = k.roundBox(root, .87, 1.36, .08, .055, .22, .17, .015, k.toon('f4a4b4', 'be6c80', 'ffd2dc'), .005); nb.rotation.z = .16
 k.tube(root, [[-.52, 1.06, -.12], [-1.22, 1.06, -.12], [-1.22, 1.06, .12], [-.52, 1.06, .12]], .020, metal, .005)
 k.tube(root, [[-.88, .50, -.09], [-1.14, 1.04, -.11]], .018, metal, .004)
 k.tube(root, [[-.88, .50, .09], [-1.14, 1.04, .11]], .018, metal, .004)

 cycleDetail(k,root,0)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'bicycle', name: 'Xe đạp có giỏ', category: 'vehicles', height: 1.65 },
  update(t) {
   const spd = opts.speed ?? 2.8
   for (const w of wheels) w.spin.rotation.z = -t * (spd / w.r)
   crankG.rotation.z = -t * spd / wheels[0].r * .066/.14
   for(const pedal of pedals)pedal.rotation.z=-crankG.rotation.z
  },
 }
}

// 32. Sport Motorcycle (bình xăng giọt nước + quây gió cong khí động học + bánh 6 chấu đĩa phanh + ống xả vuốt)
export function createMotorcycle(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'Motorcycle'
 const body = k.toon('e4726c', 'ac4242', 'ffa29a')
 const stripe = k.toon('f8f5f0', 'ccc8d2', 'ffffff')
 const dark = k.toon('3a3f4e', '222532', '5c6478')
 const chrome = k.toon('d6dce8', '929cb2', 'f8faff')
 const glass = k.toon('8ec8f4', '548ec2', 'd4f0ff', { opacity: .82 })

 const chassis = k.group(root, 0, 0, 0)
 const wheels = [
  addSpokedWheel(k, root, -1.04, .54, 0, .44, .125, { spokes: 6, thick: .028, disc: true }),
  addSpokedWheel(k, root, 1.08, .54, 0, .44, .115, { spokes: 6, thick: .028, disc: true }),
 ]

 // Sculpted aerodynamic side-profile fairing + teardrop fuel tank + swept tail cowl
 const tankSh = new T.Shape()
 tankSh.moveTo(-.32, 1.00)
 tankSh.bezierCurveTo(-.18, 1.38, .32, 1.46, .66, 1.24)
 tankSh.bezierCurveTo(.72, 1.05, .44, .92, -.32, 1.00)
 k.extrudeShape(chassis, tankSh, .52, body, .014, .09)
 // Sculpted front nose cowl + tinted bubble windscreen
 const cowlSh = new T.Shape()
 cowlSh.moveTo(.48, .92)
 cowlSh.bezierCurveTo(.76, .88, 1.18, 1.00, 1.34, 1.24)
 cowlSh.bezierCurveTo(1.16, 1.44, .82, 1.46, .54, 1.28)
 cowlSh.closePath()
 k.extrudeShape(chassis, cowlSh, .48, body, .013, .08)
 const ws = k.ball(chassis, .86, 1.48, 0, .34, .14, .22, glass, .009, 12); ws.rotation.z = .42
 // Racing stripe & swept tail fin
 k.ball(chassis, .14, 1.36, 0, .38, .055, .10, stripe, 0, 10)
 const tailSh = new T.Shape()
 tailSh.moveTo(-.35, 1.00); tailSh.lineTo(-1.18, 1.22); tailSh.bezierCurveTo(-1.32, 1.20, -1.24, 1.04, -.92, .96); tailSh.closePath()
 k.extrudeShape(chassis, tailSh, .42, body, .012, .06)
 // Contoured stepped racing saddle
 k.ball(chassis, -.48, 1.08, 0, .42, .11, .21, dark, .010, 12)
 // Engine block with horizontal cooling fins + curved chrome exhaust pipe & muffler
 k.roundBox(chassis, .04, .68, 0, .74, .46, .42, .07, dark, .012)
 for (let i = 0; i < 4; i++) k.box(chassis, .08, .56 + i * .09, 0, .68, .026, .48, chrome, .005)
 k.tube(chassis, [[.28, .58, .22], [-.15, .42, .28], [-.75, .52, .30], [-1.24, .76, .30]], .065, chrome, .009)
 // Inverted gold front forks + handlebars + round headlamp + LED tail
 const forkM = k.toon('e2c070', 'a88842', 'ffe49e')
 for (const sz of [-1, 1]) {
  k.tube(chassis, [[1.08, .54, sz * .16], [.76, 1.38, sz * .13]], .042, forkM, .007)
  k.tube(chassis, [[.76, 1.38, sz * .13], [.66, 1.42, sz * .44]], .028, dark, .006)
 }
 // Front curved mudguard
 const fm = k.torus(chassis, 1.08, .54, 0, .58, .055, body, .008, 12, k.pi * .52); fm.rotation.z = .80
 k.ball(chassis, 1.38, 1.22, 0, .075, .11, .185, dark, .008, 10)
 k.ball(chassis, -1.24, 1.14, 0, .06, .06, .12, k.toon('f07474', 'b84242', 'ffb0b0'), .006, 8)

 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -1.32, .78, .30)
 cycleDetail(k,chassis,1)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'motorcycle', name: 'Xe mô tô thể thao', category: 'vehicles', height: 1.65 },
  update(t) {
   const spd = opts.speed ?? 4.6
   for (const w of wheels) w.spin.rotation.z = -t * (spd / w.r)
   chassis.position.y = Math.sin(t * 10.5) * .016
   chassis.rotation.z = Math.cos(t * 5.2) * .014
   updExhaust(spd===0?0:t)
  },
 }
}

// 33. Retro Scooter (kiểu Vespa bo tròn mềm mại + lốp viền trắng quay rõ + thùng sau bo tròn)
export function createScooter(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'Scooter'
 const mint = k.toon('84d4be', '509c8a', 'b8f2df')
 const cream = k.toon('f6efe2', 'c8c0c8', 'ffffff')
 const leather = k.toon('a47858', '704e38', 'cca07e')
 const chrome = k.toon('d6dce8', '929cb2', 'ffffff')

 const chassis = k.group(root, 0, 0, 0)
 const wheels = [
  addSpokedWheel(k, root, -.78, .38, 0, .28, .095, { spokes: 6, thick: .022, whitewall: true }),
  addSpokedWheel(k, root, .82, .38, 0, .28, .095, { spokes: 6, thick: .022, whitewall: true }),
 ]
 // Iconic Vespa curved step-through floorboard + curved front leg-shield apron (Bezier!)
 const apronSh = new T.Shape()
 apronSh.moveTo(-.48, .42)
 apronSh.lineTo(.42, .42)
 apronSh.bezierCurveTo(.72, .44, .88, .88, .76, 1.32)
 apronSh.lineTo(.60, 1.34)
 apronSh.bezierCurveTo(.68, .92, .56, .62, .32, .58)
 apronSh.lineTo(-.48, .58)
 apronSh.closePath()
 k.extrudeShape(chassis, apronSh, .58, mint, .013, .06)
 // Iconic rounded teardrop Vespa rear side cowls (smooth organic bulbous sides!)
 k.ball(chassis, -.64, .74, 0, .64, .34, .38, mint, .014, 16)
 k.ball(chassis, -.68, .76, 0, .48, .218, .415, cream, 0, 14) // soft cream side trim panel
 // Sculpted curved front mudguard over wheel
 k.ball(chassis, .86, .60, 0, .32, .16, .16, mint, .010, 12)
 // Quilted leather saddle + rear rounded top-case
 k.ball(chassis, -.48, 1.10, 0, .44, .12, .24, leather, .010, 12)
 k.roundBox(chassis, -1.04, 1.24, 0, .40, .34, .42, .11, cream, .011)
 // Curved handlebar cowl + round retro headlight + twin round chrome mirrors
 k.ball(chassis, .68, 1.46, 0, .16, .12, .32, mint, .010, 12)
 k.ball(chassis, .84, 1.46, 0, .10, .12, .12, k.toon('fff6c8', 'd4c27c', 'ffffff'), .008, 10)
 for (const sz of [-1, 1]) {
  k.tube(chassis, [[.68, 1.48, sz * .26], [.64, 1.68, sz * .38]], .016, chrome, .004)
  k.ball(chassis, .64, 1.72, sz * .40, .035, .08, .08, chrome, .006, 8)
 }
 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -1.16, .42, .26)

 cycleDetail(k,chassis,2)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'scooter', name: 'Xe tay ga cổ điển', category: 'vehicles', height: 1.82 },
  update(t) {
   const spd = opts.speed ?? 3.6
   for (const w of wheels) w.spin.rotation.z = -t * (spd / w.r)
   chassis.position.y = Math.sin((spd===0?0:t) * 9.5) * .014
   updExhaust(spd===0?0:t)
  },
 }
}

// 34. Curved Sedan Car (thân xe đúc Bezier cong mượt + khoét hốc bánh thật + mâm 5 chấu quay rõ + nhún giảm xóc + khói xả)
export function createSedanCar(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'SedanCar'
 const col = opts.color || 'e28680'
 const body = k.tone(col, .66, .30)
 const cabinCol = k.tone(col, .72, .36)
 const trim = k.toon('3e4454', '242834', '626a7e')
 const glass = k.toon('6dabce', '35516f', 'a4d8ef')
 const chrome = k.toon('dce2ec', '98a2b6', 'ffffff')
 const headL = k.toon('fff6c4', 'd4c078', 'ffffff')
 const tailL = k.toon('f07474', 'b64242', 'ffb0b0')

 const chassis = k.group(root, 0, 0, 0)

 // TRUE SCULPTED SEDAN LOWER BODY via Bezier side-profile + real semicircular wheel-arch cutouts!
 const lowerSh = new T.Shape()
 lowerSh.moveTo(-2.42, .48)
 lowerSh.lineTo(-2.12, .48)
 // Rear wheel-well cutout centered at x = -1.52, y = .48, r = .60
 lowerSh.absarc(-1.52, .48, .58, k.pi, 0, true)
 lowerSh.lineTo(.94, .48)
 // Front wheel-well cutout centered at x = +1.52, y = .48, r = .60
 lowerSh.absarc(1.52, .48, .58, k.pi, 0, true)
 lowerSh.lineTo(2.44, .48)
 // Curved front bumper -> sloped aerodynamic nose -> gentle curved hood -> beltline -> sculpted trunk lip -> curved rear
 lowerSh.bezierCurveTo(2.68, .52, 2.70, .86, 2.52, 1.06)
 lowerSh.bezierCurveTo(2.15, 1.24, 1.55, 1.32, 1.06, 1.34)
 lowerSh.lineTo(-1.42, 1.34)
 lowerSh.bezierCurveTo(-1.88, 1.32, -2.28, 1.26, -2.52, 1.12)
 lowerSh.bezierCurveTo(-2.66, .92, -2.64, .54, -2.42, .48)
 k.extrudeShape(chassis, lowerSh, 2.24, body, .022, .12)

 // Dark wheel-well inner liners (tucked cleanly inside upper arch) + sculpted fender lip arches
 for (const wx of [-1.52, 1.52]) {
  k.box(chassis, wx, .74, 0, .96, .46, 1.98, trim, 0)
  for (const wz of [-1.10, 1.10]) {
   k.torus(chassis, wx, .48, wz, .58, .052, body, .009, 14, k.pi)
  }
 }

 // Sculpted curved greenhouse cabin (raked A-pillar, arched roof, swept C-pillar — slightly narrower than lower body!)
 const cabSh = new T.Shape()
 cabSh.moveTo(-1.62, 1.28)
 cabSh.bezierCurveTo(-1.38, 1.72, -1.04, 2.12, -.66, 2.16)
 cabSh.bezierCurveTo(-.18, 2.22, .32, 2.20, .68, 2.12)
 cabSh.bezierCurveTo(1.04, 1.98, 1.30, 1.62, 1.48, 1.28)
 cabSh.closePath()
 const shell=k.extrudeShape(chassis, cabSh, 1.88, cabinCol, .020, .10)

 // Flush contoured glass wrap (inset slightly narrower/wider shape extruded cleanly so windows curve with A & C pillars!)
 const winSh = new T.Shape()
 winSh.moveTo(-1.38, 1.36)
 winSh.bezierCurveTo(-1.18, 1.72, -.92, 2.02, -.60, 2.05)
 winSh.bezierCurveTo(-.15, 2.09, .26, 2.08, .58, 2.02)
 winSh.bezierCurveTo(.88, 1.90, 1.10, 1.60, 1.26, 1.36)
 winSh.closePath()
 k.extrudeShape(chassis, winSh, 1.94, glass, .010, .03)
 // Front & rear windshield glass (full width across cabin nose & tail)
 const fbWin = new T.Shape()
 fbWin.moveTo(-1.46, 1.36)
 fbWin.bezierCurveTo(-1.26, 1.72, -.96, 2.02, -.62, 2.05)
 fbWin.lineTo(.60, 2.02)
 fbWin.bezierCurveTo(.92, 1.88, 1.18, 1.58, 1.36, 1.36)
 fbWin.closePath()
 k.extrudeShape(chassis, fbWin, 1.64, glass, .009, .02)
 // B-pillars dividing front & rear side windows + diagonal anime glass shine!
 for (const sz of [-1, 1]) {
  k.box(chassis, -.08, 1.72, sz * .975, .13, .68, .04, trim, .005)
  k.glassShine(chassis, .42, 1.70, sz * .99, .62, .48, sz > 0 ? 0 : k.pi)
  k.glassShine(chassis, -.64, 1.70, sz * .99, .58, .46, sz > 0 ? 0 : k.pi)
  // Chrome beltline accent, door handles & curved stalk mirrors
  k.roundBox(chassis, 0, 1.02, sz * 1.13, 1.95, .045, .04, .015, chrome, 0)
  k.roundBox(chassis, .18, 1.18, sz * 1.14, .22, .055, .05, .015, chrome, .005)
  k.roundBox(chassis, -.72, 1.18, sz * 1.14, .22, .055, .05, .015, chrome, .005)
  k.tube(chassis, [[.86, 1.34, sz * .98], [.90, 1.42, sz * 1.18]], .032, trim, .005)
  k.ball(chassis, .90, 1.44, sz * 1.24, .10, .09, .14, body, .009, 10)
 }
 // Windshield wipers on raked front glass + shark-fin roof antenna
 for (const wz of [-.34, .30]) {
  const wp = k.box(chassis, 1.28, 1.44, wz, .035, .035, .52, trim, .004)
  wp.rotation.set(0, .28, .62)
 }
 const finSh = new T.Shape(); finSh.moveTo(0, 0); finSh.bezierCurveTo(.10, .04, .22, .16, .28, .20); finSh.lineTo(.02, .20); finSh.closePath()
 const fin = k.extrudeShape(chassis, finSh, .045, body, .005, .01)
 fin.position.set(-.64, 2.14, 0)

 // Curved sculpted front grille, headlights, bumpers, taillights, license plates & chrome exhaust (proud of nose bevel!)
 k.roundBox(chassis, 2.68, .58, 0, .28, .24, 2.24, .08, trim, .012)
 k.roundBox(chassis, -2.64, .60, 0, .28, .24, 2.24, .08, trim, .012)
 k.roundBox(chassis, 2.68, .88, 0, .18, .26, .94, .05, trim, .009)
 for (let i = 0; i < 3; i++) k.roundBox(chassis, 2.76, .81 + i * .07, 0, .05, .024, .82, .008, chrome, 0)
 k.ball(chassis, 2.78, .89, 0, .045, .078, .078, chrome, .005, 8) // front grille emblem
 for (const sz of [-1, 1]) {
  k.ball(chassis, 2.64, .98, sz * .76, .16, .14, .27, headL, .010, 12)
  k.ball(chassis, -2.60, .98, sz * .78, .14, .13, .29, tailL, .010, 10)
 }
 k.roundBox(chassis, 2.78, .60, 0, .06, .15, .46, .015, k.toon('f8f5ef', 'c8c4cc', 'ffffff'), .005)
 k.roundBox(chassis, -2.74, .64, 0, .06, .15, .46, .015, k.toon('f8f5ef', 'c8c4cc', 'ffffff'), .005)
 const exh = k.cyl(chassis, -2.72, .44, .64, .058, .058, .24, chrome, .006, 10); exh.rotation.z = k.pi / 2

 // 4 Detailed rolling 5-spoke alloy wheels!
 const wheels = [
  addCarWheel(k, root, -1.52, .48, 1.04, .48, .30),
  addCarWheel(k, root, -1.52, .48, -1.04, .48, .30),
  addCarWheel(k, root, 1.52, .48, 1.04, .48, .30),
  addCarWheel(k, root, 1.52, .48, -1.04, .48, .30),
 ]
 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -2.74, .46, .64)

 glazing(k,chassis,shell,0)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'sedan-car', name: 'Ô tô Sedan 4 chỗ', category: 'vehicles', height: 2.30 },
  update(t) {
   const spd = opts.speed ?? 4.6
   wheels.forEach((w, idx) => {
    w.spin.rotation.z = -t * (spd / w.r)
    if (idx >= 2) w.steer.rotation.y = opts.steer ?? 0 // gentle realistic micro-steering on front wheels
   })
   // Live road suspension bounce & pitch
   chassis.position.y = Math.sin(t * 9.2) * .022
   chassis.rotation.z = Math.cos(t * 4.6) * .009
   chassis.rotation.x = Math.sin(t * 3.8) * .007
   updExhaust(spd===0?0:t)
  },
 }
}

// 35. Adventure SUV (thân SUV bo cong Bezier + hốc bánh có ốp vòm + bánh dự phòng đuôi + hành lý nóc + bánh 5 chấu quay rõ)
export function createSUVCar(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'SUVCar'
 const col = opts.color || '6ea07c'
 const body = k.tone(col, .66, .30)
 const trim = k.toon('3e4454', '242834', '626a7e')
 const glass = k.toon('6dabce', '35516f', 'a4d8ef')
 const chrome = k.toon('dce2ec', '98a2b6', 'ffffff')
 const headL = k.toon('fff6c4', 'd4c078', 'ffffff')

 const chassis = k.group(root, 0, 0, 0)
 // Sculpted SUV lower body with curved wheel-arch cutouts
 const lowerSh = new T.Shape()
 lowerSh.moveTo(-2.54, .56)
 lowerSh.lineTo(-2.22, .56)
 lowerSh.absarc(-1.56, .56, .64, k.pi, 0, true)
 lowerSh.lineTo(.96, .56)
 lowerSh.absarc(1.60, .56, .64, k.pi, 0, true)
 lowerSh.lineTo(2.58, .56)
 lowerSh.bezierCurveTo(2.82, .62, 2.84, 1.12, 2.66, 1.38)
 lowerSh.bezierCurveTo(2.26, 1.52, 1.66, 1.56, 1.24, 1.56)
 lowerSh.lineTo(-2.34, 1.56)
 lowerSh.bezierCurveTo(-2.62, 1.50, -2.68, .72, -2.54, .56)
 k.extrudeShape(chassis, lowerSh, 2.42, body, .022, .12)

 // Rugged dark arch flares + running boards + tucked wheel liners
 for (const wx of [-1.56, 1.60]) {
  k.box(chassis, wx, .86, 0, 1.06, .52, 2.14, trim, 0)
  for (const wz of [-1.20, 1.20]) k.torus(chassis, wx, .56, wz, .64, .068, trim, .009, 14, k.pi)
 }
 for (const sz of [-1, 1]) k.roundBox(chassis, .02, .48, sz * 1.22, 1.85, .08, .22, .03, trim, .009)

 // Curved SUV greenhouse + panoramic windows + shine
 const cabSh = new T.Shape()
 cabSh.moveTo(-2.38, 1.48)
 cabSh.bezierCurveTo(-2.34, 2.15, -2.14, 2.52, -1.78, 2.56)
 cabSh.lineTo(.76, 2.54)
 cabSh.bezierCurveTo(1.12, 2.46, 1.38, 1.96, 1.54, 1.48)
 cabSh.closePath()
 const shell=k.extrudeShape(chassis, cabSh, 2.14, body, .020, .10)

 const winSh = new T.Shape()
 winSh.moveTo(-2.14, 1.58)
 winSh.bezierCurveTo(-2.10, 2.08, -1.96, 2.38, -1.68, 2.40)
 winSh.lineTo(.68, 2.38)
 winSh.bezierCurveTo(.98, 2.28, 1.20, 1.88, 1.34, 1.58)
 winSh.closePath()
 k.extrudeShape(chassis, winSh, 2.20, glass, .010, .02)
 k.extrudeShape(chassis, winSh, 1.88, glass, .009, .02)
 for (const sz of [-1, 1]) {
  k.box(chassis, -.12, 1.98, sz * 1.105, .14, .82, .04, trim, .005)
  k.box(chassis, -1.16, 1.98, sz * 1.105, .14, .82, .04, trim, .005)
  k.glassShine(chassis, .52, 1.98, sz * 1.12, .62, .56, sz > 0 ? 0 : k.pi)
  k.glassShine(chassis, -.64, 1.98, sz * 1.12, .62, .56, sz > 0 ? 0 : k.pi)
 }
 // Roof rails + strapped curved suitcase & rolled sleeping mat
 for (const sz of [-1, 1]) k.tube(chassis, [[-1.92, 2.58, sz * .82], [-1.72, 2.74, sz * .82], [.58, 2.74, sz * .82], [.76, 2.58, sz * .82]], .045, trim, .007)
 k.roundBox(chassis, -.64, 2.94, -.10, 1.52, .42, 1.14, .11, k.toon('d2a474', '986e46', 'f2cca0'), .012)
 for (const sx of [-1.02, -.26]) k.roundBox(chassis, sx, 2.94, -.10, .08, .44, 1.18, .02, k.toon('6c5240', '443226', '92725c'), .006)
 k.cyl(chassis, -.64, 2.86, .66, .16, .16, 1.38, k.toon('e2a278', 'aa6e48', 'ffc8a2'), .009, 12).rotation.z = k.pi / 2

 // Front curved bumper, grille, round headlights + fog lights + rear mounted spare tire (proud of nose bevel!)
 k.roundBox(chassis, 2.82, .70, 0, .30, .30, 2.42, .09, trim, .012)
 k.roundBox(chassis, -2.72, .72, 0, .28, .30, 2.42, .09, trim, .012)
 k.roundBox(chassis, 2.82, 1.14, 0, .18, .34, 1.10, .05, trim, .009)
 for (let i = -2; i <= 2; i++) k.box(chassis, 2.90, 1.14, i * .19, .05, .28, .05, chrome, 0)
 for (const sz of [-1, 1]) {
  k.cyl(chassis, 2.82, 1.16, sz * .82, .17, .17, .16, headL, .009, 12).rotation.z = k.pi / 2
  k.ball(chassis, 2.90, .72, sz * .80, .085, .085, .085, headL, .006, 8)
  k.roundBox(chassis, -2.70, 1.24, sz * .96, .14, .38, .24, .05, k.toon('f07474', 'b64242', 'ffb0b0'), .008)
 }
 // Rear-mounted spare tire on tailgate
 const spG = k.group(chassis, -2.74, 1.38, 0); spG.rotation.y = k.pi / 2
 k.torus(spG, 0, 0, 0, .42, .15, trim, .011, 18)
 k.cyl(spG, 0, 0, .04, .38, .38, .24, body, .010, 16).rotation.x = k.pi / 2

 const wheels = [
  addCarWheel(k, root, -1.56, .56, 1.14, .56, .34),
  addCarWheel(k, root, -1.56, .56, -1.14, .56, .34),
  addCarWheel(k, root, 1.60, .56, 1.14, .56, .34),
  addCarWheel(k, root, 1.60, .56, -1.14, .56, .34),
 ]
 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -2.76, .56, .76)

 glazing(k,chassis,shell,1)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'suv-car', name: 'Xe SUV địa hình', category: 'vehicles', height: 3.25 },
  update(t) {
   const spd = opts.speed ?? 4.4
   wheels.forEach((w, idx) => {
    w.spin.rotation.z = -t * (spd / w.r)
    if (idx >= 2) w.steer.rotation.y = opts.steer ?? 0
   })
   chassis.position.y = Math.sin(t * 8.6) * .026
   chassis.rotation.z = Math.cos(t * 4.3) * .010
   updExhaust(spd===0?0:t)
  },
 }
}

// 36. Pickup Truck (xe bán tải mũi bo cong Bezier + hốc bánh khoét + thùng hàng + khung đèn nóc + bánh 5 chấu quay rõ)
export function createPickupTruck(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'PickupTruck'
 const body = k.tone(opts.color || '6894c8', .66, .30)
 const trim = k.toon('3e4454', '242834', '626a7e')
 const glass = k.toon('6dabce', '35516f', 'a4d8ef')
 const chrome = k.toon('dce2ec', '98a2b6', 'ffffff')
 const crateM = k.toon('d6aa74', '9c7246', 'f4cfa0')

 const chassis = k.group(root, 0, 0, 0)
 // Sculpted side-profile pickup lower hull (with wheel-arch cutouts & sloped hood)
 const hullSh = new T.Shape()
 hullSh.moveTo(-2.78, .54)
 hullSh.lineTo(-2.34, .54)
 hullSh.absarc(-1.68, .54, .62, k.pi, 0, true)
 hullSh.lineTo(1.06, .54)
 hullSh.absarc(1.70, .54, .62, k.pi, 0, true)
 hullSh.lineTo(2.74, .54)
 hullSh.bezierCurveTo(2.96, .62, 2.98, 1.14, 2.78, 1.42)
 hullSh.bezierCurveTo(2.38, 1.54, 1.82, 1.58, 1.38, 1.58)
 hullSh.lineTo(-2.72, 1.58)
 hullSh.bezierCurveTo(-2.88, 1.50, -2.90, .70, -2.78, .54)
 k.extrudeShape(chassis, hullSh, 2.38, body, .022, .10)
 // Dark recessed cargo bed floor & wheel liners
 k.box(chassis, -1.48, 1.59, 0, 2.38, .06, 2.04, trim, 0)
 for (const wx of [-1.68, 1.70]) {
  k.box(chassis, wx, .84, 0, 1.04, .50, 2.12, trim, 0)
  for (const wz of [-1.18, 1.18]) k.torus(chassis, wx, .54, wz, .62, .062, trim, .009, 14, k.pi)
 }

 // Sculpted curved pickup cab with raked windshield
 const cabSh = new T.Shape()
 cabSh.moveTo(-.14, 1.50)
 cabSh.lineTo(-.08, 2.48)
 cabSh.bezierCurveTo(.22, 2.58, .82, 2.58, 1.16, 2.46)
 cabSh.bezierCurveTo(1.42, 2.30, 1.62, 1.88, 1.76, 1.50)
 cabSh.closePath()
 const shell=k.extrudeShape(chassis, cabSh, 2.12, body, .020, .10)
 const winSh = new T.Shape()
 winSh.moveTo(.06, 1.62); winSh.lineTo(.10, 2.38); winSh.lineTo(1.06, 2.36)
 winSh.bezierCurveTo(1.28, 2.22, 1.46, 1.88, 1.56, 1.62); winSh.closePath()
 k.extrudeShape(chassis, winSh, 2.18, glass, .010, .02)
 k.extrudeShape(chassis, winSh, 1.86, glass, .009, .02)
 for (const sz of [-1, 1]) k.glassShine(chassis, .76, 1.98, sz * 1.10, .74, .52, sz > 0 ? 0 : k.pi)

 // Chrome curved rollbar + twin off-road spotlights + front bullbar
 k.tube(chassis, [[-.26, 1.58, -.92], [-.26, 2.52, -.84], [-.26, 2.66, 0], [-.26, 2.52, .84], [-.26, 1.58, .92]], .060, chrome, .008)
 for (const lz of [-.36, .36]) k.ball(chassis, -.18, 2.74, lz, .11, .12, .12, k.toon('fff6c4', 'd4c078', 'ffffff'), .007, 10)
 k.tube(chassis, [[2.92, .72, -.76], [2.98, 1.18, -.72], [2.98, 1.24, .72], [2.92, .72, .76]], .050, chrome, .008)
 // Cargo crates + rolled canvas tarp in bed
 k.roundBox(chassis, -1.68, 1.92, -.38, .92, .68, .86, .06, crateM, .012)
 k.roundBox(chassis, -.78, 1.84, .34, .76, .54, .76, .06, k.toon('c29666', '8a643e', 'e4ba8c'), .011)
 k.cyl(chassis, -2.26, 1.76, .34, .18, .18, .96, k.toon('84b496', '548268', 'b0dcbe'), .009, 10).rotation.x = k.pi / 2
 k.roundBox(chassis, 2.94, .68, 0, .28, .26, 2.38, .08, trim, .011)
 k.roundBox(chassis, 2.94, 1.14, 0, .18, .36, 1.16, .05, trim, .009)
 for (let i = 0; i < 3; i++) k.box(chassis, 3.02, 1.04 + i * .10, 0, .05, .028, 1.02, chrome, 0)
 for (const sz of [-1, 1]) {
  k.ball(chassis, 2.92, 1.18, sz * .84, .15, .15, .24, k.toon('fff6c4', 'd4c078', 'ffffff'), .009, 10)
  k.roundBox(chassis, -2.88, 1.22, sz * .96, .12, .36, .22, .04, k.toon('f07474', 'b64242', 'ffb0b0'), .008)
 }

 const wheels = [
  addCarWheel(k, root, -1.68, .54, 1.12, .54, .34),
  addCarWheel(k, root, -1.68, .54, -1.12, .54, .34),
  addCarWheel(k, root, 1.70, .54, 1.12, .54, .34),
  addCarWheel(k, root, 1.70, .54, -1.12, .54, .34),
 ]
 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -2.92, .54, .78)

 glazing(k,chassis,shell,2)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'pickup-truck', name: 'Xe bán tải chở hàng', category: 'vehicles', height: 2.90 },
  update(t) {
   const spd = opts.speed ?? 4.4
   wheels.forEach((w, idx) => {
    w.spin.rotation.z = -t * (spd / w.r)
    if (idx >= 2) w.steer.rotation.y = opts.steer ?? 0
   })
   chassis.position.y = Math.sin(t * 8.8) * .024
   chassis.rotation.z = Math.cos(t * 4.4) * .009
   updExhaust(spd===0?0:t)
  },
 }
}

// 37. City / School Bus (xe buýt trường học mũi bo cong Bezier cổ điển + khoét hốc bánh + cửa gấp + biển STOP + bánh 6 chấu quay rõ)
export function createCityBus(T, opts = {}) {
 const k = createKit(T,{pastel:0,...opts})
 const root = new T.Group(); root.name = 'CityBus'
 const yellow = k.toon('f4ca62', 'bc8e32', 'ffe89c')
 const stripe = k.toon('3e4454', '242834', '626a7e')
 const glass = k.toon('6dabce', '35516f', 'a4d8ef')
 const roofM = k.toon('f6f4ef', 'c8c4d0', 'ffffff')
 const stopM = k.toon('e26c64', 'a4403e', 'ff9c94')
 const chrome = k.toon('dce2ec', '98a2b6', 'ffffff')

 const chassis = k.group(root, 0, 0, 0)
 // Classic sculpted curved-nose school bus body (Bezier front hood + raked windshield + arched roof + wheel-well cutouts!)
 const busSh = new T.Shape()
 busSh.moveTo(-4.35, .64)
 busSh.lineTo(-3.45, .64)
 busSh.absarc(-2.68, .64, .72, k.pi, 0, true)
 busSh.lineTo(1.94, .64)
 busSh.absarc(2.70, .64, .72, k.pi, 0, true)
 busSh.lineTo(4.28, .64)
 // Classic sloped engine nose -> curved cowl -> raked front glass -> smooth curved roof -> rounded back!
 busSh.bezierCurveTo(4.52, .72, 4.54, 1.56, 4.34, 1.88)
 busSh.bezierCurveTo(3.96, 1.98, 3.45, 2.02, 3.16, 2.06)
 busSh.bezierCurveTo(3.04, 2.66, 2.86, 3.24, 2.52, 3.36)
 busSh.lineTo(-3.92, 3.38)
 busSh.bezierCurveTo(-4.38, 3.34, -4.48, 2.88, -4.48, 2.20)
 busSh.bezierCurveTo(-4.48, 1.25, -4.46, .74, -4.35, .64)
 const shell=k.extrudeShape(chassis, busSh, 2.74, yellow, .025, .14)

 // Wheel liners & dark arch trims
 for (const wx of [-2.68, 2.70]) {
  k.box(chassis, wx, .98, 0, 1.24, .56, 2.44, stripe, 0)
  for (const wz of [-1.36, 1.36]) k.torus(chassis, wx, .64, wz, .72, .068, stripe, .009, 14, k.pi)
 }
 // White roof cap + 2 sculpted roof emergency hatches + black side rub-rails
 k.roundBox(chassis, -.72, 3.44, 0, 6.20, .14, 2.20, .06, roofM, .012)
 for (const hx of [-2.2, .8]) k.roundBox(chassis, hx, 3.54, 0, .82, .08, .82, .03, roofM, .008)
 for (const sz of [-1, 1]) {
  k.roundBox(chassis, -.65, 1.62, sz * 1.39, 6.80, .12, .06, .02, stripe, .006)
  k.roundBox(chassis, -.65, 1.20, sz * 1.39, 6.80, .08, .05, .02, stripe, 0)
 }
 // 6 panoramic passenger windows on each side with diagonal anime glass shine
 for (let i = 0; i < 6; i++) {
  const wx = -3.45 + i * 1.00
  for (const sz of [-1, 1]) {
   k.roundBox(chassis, wx, 2.44, sz * 1.37, .82, .94, .06, .05, glass, .010)
   k.glassShine(chassis, wx, 2.44, sz * 1.405, .74, .76, sz > 0 ? 0 : k.pi)
  }
 }
 // Raked front windshield + folding glass passenger door on curb side (+Z) + fold-out STOP arm on driver side (-Z)
 const fGlass = k.roundBox(chassis, 2.92, 2.62, 0, .12, 1.02, 2.30, .04, glass, .011)
 fGlass.rotation.z = .24
 k.roundBox(chassis, 2.16, 1.98, 1.38, .84, 2.16, .08, .05, stripe, .012)
 k.roundBox(chassis, 2.16, 2.34, 1.425, .68, 1.18, .04, .03, glass, .007)
 const stopOct = k.cyl(chassis, 2.15, 1.96, -1.64, .30, .30, .05, stopM, .008, 8)
 stopOct.rotation.z = k.pi / 2
 k.box(chassis, 2.15, 1.96, -1.68, .04, .07, .30, roofM, 0)
 // Front grille, curved safety bumpers, round headlamps, roof flashing lights & curved mirrors
 k.roundBox(chassis, 4.54, .74, 0, .30, .28, 2.76, .08, stripe, .012)
 k.roundBox(chassis, -4.52, .76, 0, .28, .28, 2.76, .08, stripe, .012)
 k.roundBox(chassis, 4.52, 1.38, 0, .18, .68, 1.34, .05, stripe, .009)
 for (let i = 0; i < 4; i++) k.box(chassis, 4.60, 1.16 + i * .15, 0, .05, .032, 1.20, chrome, 0)
 for (const sz of [-1, 1]) {
  k.cyl(chassis, 4.48, 1.42, sz * 1.00, .19, .19, .16, k.toon('fff6c4', 'd4c078', 'ffffff'), .009, 12).rotation.z = k.pi / 2
  k.ball(chassis, 2.66, 3.24, sz * .82, .09, .09, .09, k.toon('f07474', 'b64242', 'ffb0b0'), .006, 8)
  k.ball(chassis, 2.68, 3.24, sz * .58, .09, .09, .09, k.toon('f6b858', 'be8428', 'ffe29c'), .006, 8)
  k.tube(chassis, [[2.96, 2.18, sz * 1.34], [3.26, 2.26, sz * 1.62], [3.26, 2.62, sz * 1.62]], .028, stripe, .005)
  k.roundBox(chassis, 3.26, 2.44, sz * 1.64, .10, .34, .16, .03, stripe, .006)
 }

 // 4 Heavy-duty 6-spoke rolling bus wheels!
 const wheels = [
  addCarWheel(k, root, -2.68, .64, 1.24, .64, .40, { spokes: 6 }),
  addCarWheel(k, root, -2.68, .64, -1.24, .64, .40, { spokes: 6 }),
  addCarWheel(k, root, 2.70, .64, 1.24, .64, .40, { spokes: 6 }),
  addCarWheel(k, root, 2.70, .64, -1.24, .64, .40, { spokes: 6 }),
 ]
 const updExhaust = opts.speed===0 ? ()=>{} : addExhaustPuffs(k, root, -4.56, .60, .88)

 glazing(k,chassis,shell,3)
 k.applyOpts(root, opts)
 return {
  root,
  meta: { id: 'city-bus', name: 'Xe buýt trường học', category: 'vehicles', height: 3.65 },
  update(t) {
   const spd = opts.speed ?? 4.0
   wheels.forEach((w, idx) => {
    w.spin.rotation.z = -t * (spd / w.r)
    if (idx >= 2) w.steer.rotation.y = opts.steer ?? 0
   })
   chassis.position.y = Math.sin(t * 7.8) * .028
   chassis.rotation.z = Math.cos(t * 3.9) * .008
   updExhaust(spd===0?0:t)
  },
 }
}

// Project a curved windshield onto the actual bevelled cabin at each height.
function glazing(k,parent,shell,kind) {
 const {T}=k
 const [lo,hi,width,side,nose,lamp,offset,rear]=[
  [1.49,2.12,.82,1.12,2.77,.98,.76,-2.71],
  [1.69,2.49,.94,1.21,2.94,1.16,.83,-2.84],
  [1.70,2.44,.92,1.19,3.06,1.17,.87,-2.97],
  [2.23,3.19,1.19,1.37,4.67,1.41,1.02,-4.64]
 ][kind]
 const bus=kind===3, trim=k.tone('202c40'), chrome=k.tone('c4d0d9'), amber=k.tone('ff9324'),red=k.tone('cb2d38')
 const ray=new T.Raycaster()
 shell.updateMatrixWorld()
 for(const sign of [1,-1]){
  const point=(v,u,depth=.025)=>{
   const y=lo+(hi-lo)*v
   ray.set(k.V(sign*7,y,0),k.V(-sign,0,0))
   const hit=ray.intersectObject(shell,false)[0]
   if(!hit)throw Error('Missing cabin at '+y)
   return [hit.point.x+sign*depth,y,u*width*(1-.06*v)]
  }
  const xyz=[],colors=[],ix=[]
  for(let i=0;i<=24;i++)for(let j=0;j<=40;j++){
   const v=i/24,u=j/20-1, n=i*41+j
   xyz.push(...point(v,u))
   const c=k.C('315471').lerp(k.C('98d7ed'),v*.9)
   c.lerp(k.C('ddf9ff'),.6*Math.exp(-(((u-.39+v*.4)/.105)**2))+.36*Math.exp(-(((u-.65+v*.4)/.044)**2)))
   colors.push(c.r,c.g,c.b)
   if(i*j)ix.push(n-42,n-41,n,n-42,n,n-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  k.mesh(parent,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0)
  for(const u of bus?[-1,0,1]:[-1,1])k.tube(parent,Array.from({length:17},(_,i)=>point(i/16,u)),.023,trim,0,24)
  for(const v of [0,1])k.tube(parent,[point(v,-1),point(v,1)],.024,trim,0)
  if(sign===1)for(const u of [-.48,.48])k.tube(parent,[point(.02,u-.32,.055),point(.11,u-.1,.055),point(.15,u+.33,.055)],.016,trim,0)
 }
 const grillY=lamp-.065,gw=bus?1.46:1.07
 k.roundBox(parent,nose,grillY,0,.115,bus?.73:.39,gw,.047,trim,.006)
 for(let i=-2;i<=2;i++)k.box(parent,nose+.116,grillY+i*(bus?.12:.062),0,.018,.019,gw-.09,chrome,0)
 k.roundBox(parent,nose+.095,bus?.76:.64,0,.06,.16,.5,.018,chrome,.004)
 for(const s of [-1,1]){
  const z=s*offset
  k.roundBox(parent,nose-.033,lamp,z,.19,.295,.51,.06,trim,.004)
  for(const dz of [-.103,.103]){
   k.torus(parent,nose+.131,lamp,z+dz,.094,.015,chrome,0,24).rotation.y=Math.PI/2
   k.ball(parent,nose+.13,lamp,z+dz,.034,.083,.083,k.basic('fff7d4'),0,12)
  }
  k.box(parent,nose+.128,lamp-.103,z+s*.183,.022,.034,.105,amber,0)
  k.roundBox(parent,rear,lamp,z,.19,bus?.54:.28,.38,.046,red,.005)
  k.box(parent,rear-.15,lamp,z,.018,.046,.32,chrome,0)
  if(bus){
   for(let j=0;j<6;j++)k.box(parent,-3.45+j*1.00,2.53,s*1.42,.82,.036,.03,trim,0)
   if(s>0)for(let j=0;j<5;j++)k.ball(parent,2.82,3.36,j*.46-.92,.095,.068,.085,j===0||j===4?red:amber,0,10)
   for(let j=0;j<7;j++)k.box(parent,-3.93+j*1.17,1.44,s*1.398,.16,.065,.038,amber,0)
  }else{
   const z=s*(side+.006),belt=lo-.22
   for(const x of kind===2?[-.08,1.26]:[-1.11,-.08,1.18]){
    k.tube(parent,[[x,belt,z],[x*.83,belt-.22,z],[x*.73,.55,z]],.008,trim,0)
   }
   if(kind!==0){
    for(const x of kind===2?[.15]:[-.84,.18])k.roundBox(parent,x,belt-.16,z,.235,.054,.046,.02,chrome,.004)
    k.tube(parent,[[1.13,lo,z*.84],[1.06,lo+.09,z*1.11]],.038,trim,.003)
    k.roundBox(parent,1.05,lo+.1,z*1.12,.17,.14,.25,.052,trim,.004)
    k.box(parent,.961,lo+.1,z*1.12,.012,.096,.18,chrome,0)
   }
  }
 }
 if(bus){
  k.box(parent,2.16,2.34,1.452,.048,1.2,.028,trim,0)
  k.tube(parent,[[2.14,1.96,-1.36],[2.14,1.96,-1.66]],.042,trim,0)
 }
}

function cycleDetail(k,root,kind){
 const steel=k.tone('8697a7'),rubber=k.tone('212636'),leather=k.tone('93562b')
 if(!kind){
  for(const s of [-1,1]){
   k.tube(root,[[.44,1.5,s*.36],[.50,1.50,s*.24]],.037,rubber,0)
   k.tube(root,[[.47,1.5,s*.23],[.69,1.33,s*.19],[.63,1.19,s*.065],[.77,.94,s*.08]],.009,rubber,0)
   k.tube(root,[[-.88,.5,.082],[-.88,.5+s*.066,.082],[-.14,.52+s*.14,.082],[-.01,.52,.082]],.011,rubber,0)
   k.tube(root,[[-.88,.5,s*.08],[-.36,1.1,s*.055]],.019,steel,0)
  }
  k.torus(root,-.88,.5,.08,.066,.013,steel,0,24)
  for(let i=0;i<5;i++)k.roundBox(root,.86,1.093+i*.056,0,.353,.014,.397,.005,leather,0)
  for(let i=0;i<7;i++)k.box(root,1.036,1.20,(i-3)*.05,.012,.25,.012,leather,0)
  k.box(root,-1.216,1.04,0,.04,.065,.118,k.tone('e63739'),0)
 }else{
  for(const s of [-1,1]){
   if(kind===2){
    k.tube(root,[[.68,1.46,s*.19],[.58,1.46,s*.46]],.035,rubber,0)
    k.ball(root,.72,1.13,s*.287,.039,.084,.029,k.tone('f69c23'),0,10)
    k.box(root,-1.04,1.23,s*.211,.46,.023,.026,leather,0)
    k.tube(root,[[-1.06,.96,s*.15],[-1.07,1.11,s*.15]],.039,steel,0)
   }
   const x=kind===1?-1.04:-.78,y=kind===1?.54:.38
   k.tube(root,[[x,y,s*.16],[-.26,y+.1,s*.16]],.045,steel,.004)
   k.tube(root,[[x,y,s*.16],[x+.27,y+.47,s*.19]],.038,rubber,.003)
   for(let i=1;i<8;i++)k.torus(root,x+i*.03,y+i*.053,s*(.16+i*.003),.052,.011,steel,0,10).rotation.set(Math.PI/2,-.51,0)
   if(kind===1){
    k.tube(root,[[.76,1.35,s*.18],[.78,1.56,s*.45]],.021,rubber,0)
    k.ball(root,.78,1.57,s*.46,.064,.062,.119,rubber,.005,10)
    k.ball(root,1.435,1.25,s*.094,.044,.048,.065,k.basic('fff3cb'),.005,12)
    k.tube(root,[[.31,.75,s*.24],[.55,.89,s*.27],[.59,1.07,s*.27]],.047,rubber,.004)
    for(let j=0;j<3;j++)k.box(root,.17+j*.1,1.05,s*.264,.045,.19,.022,rubber,0).rotation.z=-.45
   }else{
    k.tube(root,[[.82,.38,s*.115],[.68,1.05,s*.12]],.034,steel,.003)
    for(let j=0;j<4;j++)k.box(root,-.7,.70+j*.042,s*.408,.21,.015,.022,rubber,0)
   }
  }
 }
}
