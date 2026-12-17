// Interior Set 11: Spacious Warm Living Room with Sofa, TV Console, Balcony Glass Door & Ceiling Fan.
import { createKit } from '../core/toon.mjs'
import { createSofa, createBookshelf } from '../components/furniture.mjs'
import { createPottedPlant, createCoffeeCup } from '../components/props.mjs'
import {
 buildRoomShell, addInteriorDoor, addCurtainWindow, createTVConsole,
 createCoffeeTable, createArmchair, createFloorLamp, createCeilingFan, createRug, addWallArt,
} from '../components/interior-props.mjs'
import { createWorldUniforms } from '../world/terrain.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createSetLivingRoom(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SetLivingRoom'
 const worldUniforms = createWorldUniforms(T, { fogNear: 40, fogFar: 180 })
 const updaters = [], nightNodes = [], dayOnlyNodes = []

 const W = 12.6, D = 10.4, H = 4.8
 const shell = buildRoomShell(T, {
  W, D, H,
  wallHex: 'f8f1e6', wallShade: 'd8cdc0',
  accentWall: 'west', accentHex: 'e4d8ca', accentShade: 'b8a898',
  floorType: 'wood', floorHex1: 'd6ad84', floorHex2: 'c2966c',
 })
 root.add(shell.root)

 // Entry door on East wall + Huge sliding balcony glass window on North wall
 addInteriorDoor(T, shell.wallE, W / 2 - 0.04, 0, 2.6, -Math.PI / 2, { color: 'b8825a' })
 const win = addCurtainWindow(T, shell.wallN, 0.2, 2.25, -D / 2 + 0.06, 0, { width: 5.2, height: 3.5, curtainHex: 'efe4d4' })
 updaters.push(win.update)
 if (win.sunbeam) dayOnlyNodes.push(win.sunbeam)

 // Wall gallery of 3 framed paintings above Sofa (South-West wall)
 addWallArt(T, shell.wallW, -W / 2 + 0.06, 2.75, -1.7, Math.PI / 2, 1.15, 1.35, '88c0dc', 'f4b85e')
 addWallArt(T, shell.wallW, -W / 2 + 0.06, 2.75, 0.0, Math.PI / 2, 1.35, 1.55, 'f2a88c', 'ffe69c')
 addWallArt(T, shell.wallW, -W / 2 + 0.06, 2.75, 1.7, Math.PI / 2, 1.15, 1.35, '98cca0', 'fff2b2')

 // Large Area Rug + Sofa + Armchair + Coffee Table
 root.add(createRug(T, { width: 6.4, depth: 4.8, color: 'e8dccb', accent: 'c68c72', position: [-0.4, 0, 0.4] }).root)
 root.add(createSofa(T, { color: '6c98a8', cushion: 'f4d29c', position: [-3.35, 0, 0.4], rotationY: Math.PI / 2 }).root)
 root.add(createArmchair(T, { color: 'e49c68', position: [-0.4, 0, 3.15], rotationY: Math.PI - 0.22 }).root)
 root.add(createCoffeeTable(T, { position: [-0.65, 0, 0.45] }).root)
 root.add(createCoffeeCup(T, { position: [-1.15, 0.75, 0.65], scale: 0.36 }).root)

 // TV Console facing Sofa on East-Center side + Bookshelf + Tall Floor Lamp
 const tv = createTVConsole(T, { position: [3.25, 0, 0.4], rotationY: -Math.PI / 2 })
 root.add(tv.root)
 root.add(createBookshelf(T, { position: [5.55, 0, -2.75], rotationY: -Math.PI / 2 }).root)
 const lamp = createFloorLamp(T, { position: [-4.95, 0, -2.75] })
 root.add(lamp.root)
 nightNodes.push(lamp.glow)

 // Lush indoor potted plants & wooden shoe cabinet near entry door
 root.add(createPottedPlant(T, { position: [-5.15, 0, 3.85], scale: 1.35 }).root)
 root.add(createPottedPlant(T, { position: [4.25, 0, -4.15], scale: 1.15 }).root)
 k.roundBox(root, 4.95, 0.62, 4.35, 1.85, 1.24, 0.72, 0.05, k.toon('d2a478', '986c48', 'f0caa2'), 0.012)

 // V2 Ultra-Detail Living Room Props: Upright digital piano with bench, coat rack, soundbar, throw blanket on sofa & balcony railing + planter outside sliding glass door!
 const piano = k.group(root, 0.2, 0, 4.28); piano.rotation.y = Math.PI
 k.roundBox(piano, 0, 1.05, 0, 2.65, 1.65, 0.78, 0.05, k.toon('3c343e', '201a22', '645868'), 0.012)
 k.box(piano, 0, 1.18, 0.44, 2.42, 0.14, 0.44, k.toon('fffdf8', 'dcd8dc', 'ffffff'), 0.006)
 for (let ki = -9; ki <= 9; ki++) if (ki % 3 !== 0) k.box(piano, ki * 0.11, 1.27, 0.38, 0.06, 0.06, 0.24, k.toon('22242e', '101218', '44485c'), 0)
 k.roundBox(piano, 0, 0.74, 1.05, 1.15, 0.16, 0.56, 0.04, k.toon('5c463c', '362620', '8a6e60'), 0.008)
 for (const sx of [-0.48, 0.48]) for (const sz of [-0.20, 0.20]) k.cyl(piano, sx, 0.36, 1.05 + sz, 0.04, 0.03, 0.72, k.toon('3c343e', '201a22', '645868'), 0.005, 6)
 // Soundbar & game console on TV console + colorful throw blanket draped over sofa arm
 k.roundBox(root, 2.95, 0.94, 0.4, 0.18, 0.14, 1.75, 0.03, k.toon('2c3040', '161822', '525870'), 0.005)
 k.roundBox(root, -3.35, 1.02, 2.08, 0.96, 0.52, 0.34, 0.08, k.toon('f2b880', 'be844e', 'ffdfb8'), 0.008)
 // Coat rack beside front entry door
 k.cyl(root, 5.45, 1.45, 1.15, 0.05, 0.07, 2.9, k.toon('9c6e48', '66442a', 'c6966e'), 0.008, 8)
 k.cyl(root, 5.45, 0.06, 1.15, 0.36, 0.40, 0.12, k.toon('9c6e48', '66442a', 'c6966e'), 0.006, 12)
 // Real outdoor balcony terrace visible right outside the large sliding glass door!
 k.roundBox(root, 0.2, -0.06, -D / 2 - 1.35, 6.2, 0.22, 2.4, 0.06, k.toon('d6cfc6', 'a49c94', 'f8f4ee'), 0.012)
 k.box(root, 0.2, 1.38, -D / 2 - 2.45, 6.2, 0.10, 0.10, k.toon('4a5062', '282c38', '747c96'), 0.006)
 for (let bx = -2.6; bx <= 3.0; bx += 0.65) k.box(root, bx, 0.72, -D / 2 - 2.45, 0.06, 1.32, 0.06, k.toon('4a5062', '282c38', '747c96'), 0)
 root.add(createPottedPlant(T, { position: [-2.1, 0.05, -D / 2 - 1.45], scale: 0.95 }).root)
 root.add(createPottedPlant(T, { position: [2.4, 0.05, -D / 2 - 1.45], scale: 0.88 }).root)

 // Spinning ceiling fan + light
 const fan = createCeilingFan(T, { position: [-0.3, H, 0.3] })
 shell.ceiling.add(fan.root)
 updaters.push(fan.update)

 k.applyOpts(root, opts)
 return createStageApi(T, {
  root,
  worldUniforms,
  updaters,
  nightNodes,
  dayOnlyNodes,
  cutaway: shell.cutaway,
  meta: {
   id: 'set-livingroom',
   name: 'Phim trường Phòng Khách',
   category: 'interior',
   size: '12.6 × 10.4 × 4.8u (~7.8 × 6.4m)',
   cameras: [
    { name: 'Toàn cảnh góc chéo', az: 0.62, el: 0.40, dist: 20.5, target: [0, 1.4, 0.2] },
    { name: 'Góc nhìn từ TV sang Sofa', az: 1.48, el: 0.16, dist: 10.8, target: [-2.4, 1.5, 0.4] },
    { name: 'Góc ban công nắng', az: -0.32, el: 0.22, dist: 11.5, target: [0, 1.6, -2.0] },
   ],
   anchors: [
    { name: 'Bo đứng cạnh bàn trà', pos: [0.85, 0, 1.75], rotY: -0.65 },
    { name: 'Cleo trước sofa', pos: [-1.75, 0, 1.85], rotY: 0.45 },
   ],
  },
 })
}
