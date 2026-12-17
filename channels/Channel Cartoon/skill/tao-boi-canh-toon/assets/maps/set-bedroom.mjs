// Interior Set 9: Cozy Detailed Bedroom (Bo / Cleo room) with Cutaway Walls & animated curtains.
import { createKit } from '../core/toon.mjs'
import { createBed, createOfficeDesk, createBookshelf, createWoodenChair } from '../components/furniture.mjs'
import { createPottedPlant, createBackpack, createCoffeeCup, createSmartphone } from '../components/props.mjs'
import {
 buildRoomShell, addInteriorDoor, addCurtainWindow, createWardrobe,
 createNightstand, createRug, addWallArt, addRoomDetails,
} from '../components/interior-props.mjs'
import { createWorldUniforms } from '../world/terrain.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createSetBedroom(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SetBedroom'
 const worldUniforms = createWorldUniforms(T, { fogNear: 40, fogFar: 180 })
 const updaters = [], nightNodes = [], dayOnlyNodes = []

 const W = 9.6, D = 8.6, H = 4.8
 const shell = buildRoomShell(T, {
  W, D, H,
  wallHex: 'f7efe4', wallShade: 'd6cabf',
  accentWall: 'north', accentHex: 'd6e6ee', accentShade: 'a4bcc8',
  floorType: 'wood', floorHex1: 'dab48c', floorHex2: 'c69c72',
 })
 root.add(shell.root)

 // Door on East wall + Large sunny window on North wall
 addInteriorDoor(T, shell.wallE, W / 2 - 0.04, 0, 2.2, -Math.PI / 2, { color: 'd4a276' })
 const win = addCurtainWindow(T, shell.wallN, -1.6, 2.55, -D / 2 + 0.06, 0, { width: 3.1, height: 2.2, curtainHex: 'f2d0be' })
 updaters.push(win.update)
 if (win.sunbeam) dayOnlyNodes.push(win.sunbeam)

 // Wall decorations (posters, AC, wall clock)
 addWallArt(T, shell.wallN, 2.55, 2.75, -D / 2 + 0.06, 0, 1.55, 1.10, '8cc4e4', 'f4c462')
 addWallArt(T, shell.wallW, -W / 2 + 0.06, 2.65, -0.4, Math.PI / 2, 1.25, 1.45, 'f2b698', 'fff0b8')
 const { clockHand } = addRoomDetails(T, shell.wallW, {
  acPos: [-W / 2 + 0.05, 4.05, 1.9, Math.PI / 2],
  clockPos: [-W / 2 + 0.05, 3.35, -2.5, Math.PI / 2],
 })
 if (clockHand) updaters.push(t => { clockHand.rotation.z = -t * 0.25 })

 // Cozy woven rug in room center
 root.add(createRug(T, { width: 4.8, depth: 3.4, color: 'edd4be', accent: 'd88e74', position: [0.3, 0, 0.7] }).root)

 // Bed against West-North area + Nightstand with glowing bedside lamp
 const bed = createBed(T, { color: '7eaed4', position: [-2.1, 0, -1.55], rotationY: Math.PI / 2 })
 root.add(bed.root)
 const ns = createNightstand(T, { position: [-3.95, 0, 0.72], rotationY: Math.PI / 2 })
 root.add(ns.root)
 nightNodes.push(ns.glow)

 // Study & PC Desk against North-East wall + Chair + Backpack + Coffee cup + Phone
 const desk = createOfficeDesk(T, { position: [2.45, 0, -3.15], rotationY: 0 })
 root.add(desk.root)
 root.add(createWoodenChair(T, { position: [2.45, 0, -1.72], rotationY: Math.PI }).root)
 root.add(createBackpack(T, { position: [3.85, 0, -2.25], rotationY: -0.5 }).root)
 root.add(createCoffeeCup(T, { position: [3.15, 1.24, -2.88], scale: 0.36 }).root)
 root.add(createSmartphone(T, { position: [-3.82, 0.92, 0.92], rotationY: 0.5, scale: 0.75 }).root)

 // Tall Wardrobe on West-South corner + Bookshelf on East-North corner + Potted plants
 root.add(createWardrobe(T, { position: [-3.95, 0, 2.75], rotationY: Math.PI / 2 }).root)
 root.add(createBookshelf(T, { position: [4.15, 0, -0.35], rotationY: -Math.PI / 2 }).root)
 root.add(createPottedPlant(T, { position: [-4.05, 0, -3.55], scale: 1.05 }).root)
 root.add(createPottedPlant(T, { position: [3.95, 0, 3.45], scale: 0.85 }).root)

 // Cute slippers next to bed & laundry basket near wardrobe
 for (const dz of [-0.22, 0.22]) {
  k.roundBox(root, -0.45, 0.08, -0.8 + dz, 0.42, 0.12, 0.20, 0.05, k.toon('e89698', 'b45e62', 'ffc4c6'), 0.006)
 }
 k.cyl(root, -2.15, 0.48, 3.45, 0.46, 0.38, 0.92, k.toon('d8c2a6', 'a48c70', 'f8e6ce'), 0.010, 14)

 // V2 Ultra-Detail Bedroom Living Props: Standing full-length mirror, acoustic guitar, stacked books, desk keyboard/mouse/speakers, window sill mini-plants, light switch & outlet!
 const mir = k.group(root, 3.92, 0, 1.05); mir.rotation.y = -Math.PI / 2 - 0.18
 k.roundBox(mir, 0, 1.48, 0, 1.15, 2.75, 0.09, 0.04, k.toon('c89a6e', '8e6642', 'eac29a'), 0.010)
 k.box(mir, 0, 1.48, 0.05, 0.98, 2.55, 0.02, k.toon('d4f0ff', '92c6e2', 'ffffff'), 0)
 k.glassShine(mir, 0, 1.48, 0.07, 0.85, 2.2)
 // Acoustic guitar leaning near the desk
 const gtr = k.group(root, 0.65, 0.05, -3.72); gtr.rotation.z = 0.14; gtr.rotation.x = -0.18
 k.ball(gtr, 0, 0.45, 0, 0.34, 0.40, 0.14, k.toon('d89456', '9c602e', 'fac086'), 0.008, 10)
 k.ball(gtr, 0, 0.82, 0, 0.26, 0.28, 0.14, k.toon('d89456', '9c602e', 'fac086'), 0.008, 10)
 k.cyl(gtr, 0, 0.56, 0.12, 0.10, 0.10, 0.04, k.toon('2c2224', '161012', '4e3e42'), 0, 10).rotation.x = Math.PI / 2
 k.box(gtr, 0, 1.45, 0, 0.10, 1.15, 0.06, k.toon('684430', '3e2618', '946a50'), 0.005)
 // Desk keyboard, mouse, notebook & stacked colorful books
 k.box(root, 2.45, 1.25, -2.75, 0.72, 0.04, 0.26, k.toon('3e4254', '222532', '666e86'), 0.004)
 k.ball(root, 2.98, 1.26, -2.74, 0.07, 0.04, 0.10, k.toon('3e4254', '222532', '666e86'), 0.003, 8)
 for (let bi = 0; bi < 3; bi++) k.box(root, 1.55, 1.26 + bi * 0.07, -3.15, 0.42, 0.06, 0.32, k.toon(['e8746c', '72b6d8', 'f2c864'][bi], '6e5a54', 'fff4e0'), 0.004).rotation.y = bi * 0.16
 // Window sill mini succulents & wall light switch + electrical outlet
 for (const wx of [-2.35, -0.85]) {
  k.cyl(root, wx, 1.42, -D / 2 + 0.18, 0.11, 0.09, 0.18, k.toon('cf7e56', '924e30', 'f4a882'), 0.005, 8)
  k.ball(root, wx, 1.58, -D / 2 + 0.18, 0.14, 0.12, 0.14, k.toon('62b668', '3a7846', '92e492'), 0.005, 8)
 }
 k.box(shell.wallE, W / 2 - 0.05, 1.95, 1.15, 0.04, 0.22, 0.16, k.toon('ffffff', 'd6d2da', 'ffffff'), 0.003)
 k.box(shell.wallN, 0.2, 0.55, -D / 2 + 0.05, 0.22, 0.16, 0.04, k.toon('ffffff', 'd6d2da', 'ffffff'), 0.003)

 // Warm overhead ceiling lamp fixture
 const lampGlow = new T.Mesh(new T.SphereGeometry(0.65, 12, 10), new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.35 }))
 lampGlow.position.set(0, H - 0.45, 0); shell.ceiling.add(lampGlow)
 k.cyl(shell.ceiling, 0, H - 0.14, 0, 0.42, 0.48, 0.24, k.toon('fff4d6', 'd6c294', 'ffffff'), 0.008, 16)
 nightNodes.push(lampGlow)

 k.applyOpts(root, opts)
 return createStageApi(T, {
  root,
  worldUniforms,
  updaters,
  nightNodes,
  dayOnlyNodes,
  cutaway: shell.cutaway,
  meta: {
   id: 'set-bedroom',
   name: 'Phim trường Phòng Ngủ',
   category: 'interior',
   size: '9.6 × 8.6 × 4.8u (~5.9 × 5.3m)',
   cameras: [
    { name: 'Toàn cảnh góc chéo', az: 0.68, el: 0.42, dist: 16.5, target: [0, 1.5, 0] },
    { name: 'Tầm mắt Bo', az: 0.92, el: 0.14, dist: 9.2, target: [-0.8, 1.7, -1.0] },
    { name: 'Góc bàn học PC', az: -0.45, el: 0.25, dist: 8.5, target: [2.2, 1.5, -2.6] },
    { name: 'Góc giường ngủ', az: 1.15, el: 0.26, dist: 8.8, target: [-2.1, 1.2, -1.2] },
   ],
   anchors: [
    { name: 'Bo đứng giữa phòng', pos: [0.2, 0, 0.9], rotY: 0.3 },
    { name: 'Cleo cạnh bàn học', pos: [1.5, 0, 0.4], rotY: -0.4 },
   ],
  },
 })
}
