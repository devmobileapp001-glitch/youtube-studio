// Interior Set 10: Bright Detailed Kitchen & Dining Room with simmering stove, island & Cutaway Walls.
import { createKit } from '../core/toon.mjs'
import { createDiningTable, createWoodenChair } from '../components/furniture.mjs'
import { createPottedPlant, createTrashBin, createCoffeeCup } from '../components/props.mjs'
import {
 buildRoomShell, addInteriorDoor, addCurtainWindow,
 createKitchenCabinetSuite, createRefrigerator, createKitchenIsland, addWallArt,
} from '../components/interior-props.mjs'
import { createWorldUniforms } from '../world/terrain.mjs'
import { createStageApi } from '../world/stage.mjs'

export function createSetKitchen(T, opts = {}) {
 const k = createKit(T, opts)
 const root = new T.Group(); root.name = 'SetKitchen'
 const worldUniforms = createWorldUniforms(T, { fogNear: 40, fogFar: 180 })
 const updaters = [], nightNodes = [], dayOnlyNodes = []

 const W = 11.4, D = 9.4, H = 4.8
 const shell = buildRoomShell(T, {
  W, D, H,
  wallHex: 'fbf6ec', wallShade: 'dcd2c4',
  accentWall: 'north', accentHex: 'e4efe8', accentShade: 'b2c8bc',
  floorType: 'checker', floorHex1: 'f2ece0', floorHex2: 'd6dfd8',
 })
 root.add(shell.root)

 // Door on West wall + Bright garden window on East wall
 addInteriorDoor(T, shell.wallW, -W / 2 + 0.04, 0, 2.4, Math.PI / 2, { color: 'd6a478' })
 const win = addCurtainWindow(T, shell.wallE, W / 2 - 0.06, 2.55, 0.8, -Math.PI / 2, { width: 3.0, height: 2.1, curtainHex: 'f8e2b8' })
 updaters.push(win.update)
 if (win.sunbeam) dayOnlyNodes.push(win.sunbeam)
 addWallArt(T, shell.wallW, -W / 2 + 0.06, 2.65, -1.6, Math.PI / 2, 1.35, 0.95, 'f6d692', 'e87a6c')

 // Back Kitchen Cabinet Suite (stove, sink, microwave, spices, simmering pot)
 const suite = createKitchenCabinetSuite(T, { position: [0.85, 0, -3.95] })
 root.add(suite.root)
 updaters.push(suite.update)

 // Double-door Refrigerator on North-West corner
 root.add(createRefrigerator(T, { position: [-4.55, 0, -3.92] }).root)

 // Kitchen Island with fruit bowl + 2 bar stools
 root.add(createKitchenIsland(T, { position: [-0.85, 0, -0.65] }).root)
 for (const sx of [-1.65, -0.05]) {
  const stool = k.group(root, sx, 0, 0.52)
  k.cyl(stool, 0, 0.92, 0, 0.28, 0.28, 0.08, k.toon('d6a478', '9c6c46', 'f4caa2'), 0.008, 12)
  for (const a of [0.6, 2.2, 3.8, 5.4]) k.cyl(stool, Math.cos(a) * 0.16, 0.45, Math.sin(a) * 0.16, 0.032, 0.036, 0.90, k.toon('4d5264', '2c3040', '788098'), 0.005, 6)
 }

 // Dining Area on South-East side (4-chair family table + tableware)
 root.add(createDiningTable(T, { runner: true, position: [2.65, 0, 2.35] }).root)
 root.add(createWoodenChair(T, { position: [1.85, 0, 1.32], rotationY: 0.08 }).root)
 root.add(createWoodenChair(T, { position: [3.45, 0, 1.32], rotationY: -0.12 }).root)
 root.add(createWoodenChair(T, { position: [1.85, 0, 3.38], rotationY: Math.PI - 0.1 }).root)
 root.add(createWoodenChair(T, { position: [3.45, 0, 3.38], rotationY: Math.PI + 0.18 }).root)
 root.add(createCoffeeCup(T, { position: [2.15, 1.24, 2.15], scale: 0.36 }).root)
 root.add(createCoffeeCup(T, { position: [3.15, 1.24, 2.55], scale: 0.36 }).root)

 // V2 Ultra-Detail Kitchen Props: Dinner plates, centerpiece flower vase, electric kettle, toaster, hanging utensils & woven kitchen runner!
 k.roundBox(root, 0.85, 0.025, -2.45, 4.4, 0.03, 1.25, 0.04, k.toon('e6c4a8', 'b48e70', 'ffe6ce'), 0.006) // kitchen mat
 for (const [px, pz] of [[1.95, 1.92], [3.35, 1.92], [1.95, 2.78], [3.35, 2.78]]) {
  k.cyl(root, px, 1.25, pz, 0.24, 0.22, 0.04, k.toon('fffdf8', 'd8d4dc', 'ffffff'), 0.004, 14)
 }
 // Flower vase centerpiece on dining table
 k.cyl(root, 2.65, 1.44, 2.35, 0.12, 0.16, 0.38, k.toon('8ec6dc', '5a92aa', 'c2ecfc'), 0.006, 12)
 for (let fi = 0; fi < 5; fi++) {
  const fa = (fi / 5) * Math.PI * 2
  k.ball(root, 2.65 + Math.cos(fa) * 0.14, 1.72 + (fi % 2) * 0.08, 2.35 + Math.sin(fa) * 0.14, 0.10, 0.10, 0.10, k.toon(['ff96b4', 'ffe076', 'ffa878'][fi % 3], 'a65e54', 'fff6dc'), 0.004, 8)
 }
 // Toaster, electric kettle & knife block on kitchen island/counter
 k.roundBox(root, -1.65, 1.62, -0.75, 0.44, 0.32, 0.28, 0.04, k.toon('e87a74', 'ac4440', 'ffaca6'), 0.006)
 k.cyl(root, -1.12, 1.66, -0.82, 0.15, 0.18, 0.38, k.toon('dce2ec', '9ca4b4', 'ffffff'), 0.006, 12)
 k.box(root, -0.45, 1.66, -3.88, 0.26, 0.34, 0.22, k.toon('b8865c', '7e5636', 'e0b288'), 0.005).rotation.x = 0.22
 // Wall clock & dish towel hanging on oven handle
 k.cyl(shell.wallN, -2.55, 4.18, -D / 2 + 0.08, 0.30, 0.30, 0.06, k.toon('4d566e', '2d3244', '7a85a2'), 0.006, 16).rotation.x = Math.PI / 2
 k.roundBox(root, 0.85, 0.88, -3.24, 0.42, 0.56, 0.06, 0.03, k.toon('8ec6b8', '589284', 'c0f0e4'), 0.005)

 // Trash bin & herb potted plants
 root.add(createTrashBin(T, { position: [-4.65, 0, -1.65], scale: 0.78 }).root)
 root.add(createPottedPlant(T, { position: [4.85, 0, -1.55], scale: 0.92 }).root)

 // Warm pendant lights hanging over island & dining table
 for (const [lx, lz] of [[-1.5, -0.65], [-0.2, -0.65], [2.65, 2.35]]) {
  k.cyl(shell.ceiling, lx, H - 0.65, lz, 0.018, 0.018, 1.3, k.toon('4c4658', '282432', '766e88'), 0, 6)
  k.cone(shell.ceiling, lx, H - 1.38, lz, 0.34, 0.36, k.toon('f4ca76', 'be903a', 'ffeaab'), 0.009, 14)
  const g = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), new T.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.38 }))
  g.position.set(lx, H - 1.56, lz); shell.ceiling.add(g)
  nightNodes.push(g)
 }

 k.applyOpts(root, opts)
 return createStageApi(T, {
  root,
  worldUniforms,
  updaters,
  nightNodes,
  dayOnlyNodes,
  cutaway: shell.cutaway,
  meta: {
   id: 'set-kitchen',
   name: 'Phim trường Nhà Bếp & Phòng Ăn',
   category: 'interior',
   size: '11.4 × 9.4 × 4.8u (~7.0 × 5.8m)',
   cameras: [
    { name: 'Toàn cảnh góc chéo', az: 0.58, el: 0.42, dist: 18.8, target: [0.3, 1.4, -0.3] },
    { name: 'Góc nấu bếp', az: 0.25, el: 0.20, dist: 9.8, target: [0.5, 1.7, -3.2] },
    { name: 'Góc bàn ăn gia đình', az: -0.68, el: 0.28, dist: 10.2, target: [2.5, 1.3, 2.2] },
   ],
   anchors: [
    { name: 'Bo đứng nấu bếp', pos: [0.8, 0, -2.2], rotY: Math.PI },
    { name: 'Cleo bên đảo bếp', pos: [-0.8, 0, 1.25], rotY: Math.PI },
   ],
  },
 })
}
