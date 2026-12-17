// Interior Set 12: Sparkling Fresh Bathroom with Bubble Bathtub, Glass Shower, Vanity Mirror & Toilet.
import { createKit } from '../core/toon.mjs'
import { createPottedPlant } from '../components/props.mjs'
import {
 buildRoomShell, addInteriorDoor, addCurtainWindow, createBathtub,
 createShowerEnclosure, createVanityMirror, createToilet, createTowelRack,
} from '../components/interior-props.mjs'
import { createWorldUniforms } from '../world/terrain.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createSetBathroom(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SetBathroom'
 const worldUniforms = createWorldUniforms(T, { fogNear: 35, fogFar: 160 })
 const updaters = [], nightNodes = [], dayOnlyNodes = []

 const W = 7.6, D = 6.6, H = 4.6
 const shell = buildRoomShell(T, {
  W, D, H,
  wallHex: 'eef7f6', wallShade: 'c2dad8',
  accentWall: 'north', accentHex: 'c8e6e4', accentShade: '94bebc',
  floorType: 'tile', floorHex1: 'e8f2f2', floorHex2: 'cfe2e2',
 })
 root.add(shell.root)

 // Door on South-East + Frosted Ventilation Window on North wall
 addInteriorDoor(T, shell.wallS, 2.0, 0, D / 2 - 0.04, Math.PI, { color: 'f4eee4' })
 const win = addCurtainWindow(T, shell.wallN, 1.5, 2.95, -D / 2 + 0.06, 0, { width: 1.8, height: 1.3, curtainHex: 'd8ecec', sunbeam: false })
 updaters.push(win.update)

 // Bubble Bathtub along North-West wall (animated rubber duck + bubbles + steam!)
 const tub = createBathtub(T, { position: [-1.85, 0, -2.15] })
 root.add(tub.root)
 updaters.push(tub.update)

 // Glass Walk-In Shower in North-East corner (animated falling shower streams!)
 const shower = createShowerEnclosure(T, { position: [2.65, 0, -2.18] })
 root.add(shower.root)
 updaters.push(shower.update)

 // Vanity Sink & Illuminated Round Mirror on West wall
 root.add(createVanityMirror(T, { position: [-3.12, 0, 1.15], rotationY: Math.PI / 2 }).root)

 // Toilet on East wall
 root.add(createToilet(T, { position: [2.95, 0, 0.95], rotationY: -Math.PI / 2 }).root)

 // Towel rack, bath mat, shelf with shampoo bottles & humid-loving plant
 root.add(createTowelRack(T, { position: [-0.25, 0, -3.12] }).root)
 k.roundBox(root, -1.65, 0.03, -0.78, 1.75, 0.05, 0.92, 0.05, k.toon('94c8d4', '6296a4', 'c4ecfa'), 0.008)
 root.add(createPottedPlant(T, { position: [-3.15, 0, 2.65], scale: 0.78 }).root)

 // Bathroom storage rack with colorful shampoo bottles & rolled towels
 const rack = k.group(root, 0.45, 0, -2.92)
 for (const sy of [0.55, 1.35, 2.15]) k.roundBox(rack, 0, sy, 0, 0.95, 0.06, 0.42, 0.02, k.toon('d6b48c', '9c7a56', 'f4d8b4'), 0.006)
 for (const sx of [-0.44, 0.44]) k.cyl(rack, sx, 1.25, 0, 0.03, 0.03, 2.5, k.toon('d6b48c', '9c7a56', 'f4d8b4'), 0.004, 6)
 k.cyl(rack, -0.22, 1.56, 0, 0.08, 0.08, 0.34, k.toon('7cc6b2', '4a907e', 'b2f0de'), 0.005, 8)
 k.cyl(rack, 0.02, 1.52, 0, 0.075, 0.075, 0.28, k.toon('f4a488', 'be6c52', 'ffd4c2'), 0.005, 8)
 k.cyl(rack, 0.25, 1.58, 0, 0.08, 0.08, 0.36, k.toon('f4d268', 'be9c36', 'fff0a6'), 0.005, 8)
 k.cyl(rack, 0, 0.70, 0, 0.14, 0.14, 0.65, k.toon('ffffff', 'd2d8e0', 'ffffff'), 0.006, 10).rotation.z = Math.PI / 2

 // V2 Ultra-Detail Bathroom Props: Front-loading Washing Machine, Wooden Bathtub Caddy Tray with candle, Toilet brush & mini bin!
 const wm = k.group(root, -2.85, 0, -0.35); wm.rotation.y = Math.PI / 2
 k.roundBox(wm, 0, 0.68, 0, 1.05, 1.36, 1.02, 0.06, k.toon('f4f6fa', 'c4cad8', 'ffffff'), 0.012)
 k.cyl(wm, 0, 0.64, 0.52, 0.36, 0.36, 0.08, k.toon('b6c0d0', '7c8698', 'e4ecfa'), 0.008, 18).rotation.x = Math.PI / 2
 k.cyl(wm, 0, 0.64, 0.56, 0.26, 0.26, 0.04, k.toon('76b8d8', '427ea2', 'bcecff'), 0, 18).rotation.x = Math.PI / 2
 k.box(wm, 0, 1.18, 0.52, 0.82, 0.18, 0.04, k.toon('dce2ec', 'a8b0c0', 'ffffff'), 0.004)
 // Wooden spa caddy tray across bathtub with glowing scented candle & soap bar
 k.roundBox(root, -1.85, 1.12, -2.15, 0.38, 0.05, 1.62, 0.02, k.toon('c89668', '8e623e', 'ecc094'), 0.006)
 k.cyl(root, -1.85, 1.24, -1.85, 0.09, 0.09, 0.18, k.toon('fff4d6', 'd8c694', 'ffffff'), 0.004, 10)
 k.ball(root, -1.85, 1.38, -1.85, 0.04, 0.07, 0.04, k.toon('ffbe54', 'd87e22', 'fff0a2'), 0, 6)
 // Mini bathroom pedal bin next to toilet
 k.cyl(root, 3.05, 0.26, 1.88, 0.18, 0.16, 0.52, k.toon('d6dce4', '9ca4b4', 'f4f8ff'), 0.006, 12)

 // Warm vanity ceiling light
 const glow = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ color: 0xfff4d4, transparent: true, opacity: 0.36 }))
 glow.position.set(0, H - 0.35, 0); shell.ceiling.add(glow)
 nightNodes.push(glow)

 k.applyOpts(root, opts)
 return createStageApi(T, {
  root,
  worldUniforms,
  updaters,
  nightNodes,
  dayOnlyNodes,
  cutaway: shell.cutaway,
  meta: {
   id: 'set-bathroom',
   name: 'Phim trường Phòng Tắm',
   category: 'interior',
   size: '7.6 × 6.6 × 4.6u (~4.7 × 4.1m)',
   cameras: [
    { name: 'Toàn cảnh góc chéo', az: 0.64, el: 0.44, dist: 14.0, target: [0, 1.4, -0.2] },
    { name: 'Cận cảnh bồn tắm & vịt vàng', az: 0.42, el: 0.30, dist: 7.4, target: [-1.5, 1.1, -1.8] },
    { name: 'Góc gương & lavabo', az: 1.38, el: 0.18, dist: 7.2, target: [-2.6, 1.8, 1.0] },
   ],
   anchors: [
    { name: 'Bo đứng trước gương', pos: [-1.25, 0, 1.15], rotY: -Math.PI / 2 },
    { name: 'Cleo giữa phòng tắm', pos: [0.45, 0, 1.25], rotY: -0.5 },
   ],
  },
 })
}
