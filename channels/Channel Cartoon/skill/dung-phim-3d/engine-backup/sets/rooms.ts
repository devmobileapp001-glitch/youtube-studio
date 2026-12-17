import * as THREE from "three";
import { rnd } from "../util";
import { lam, gloss, metal, canv, woodMat, checks, rugTex } from "../materials";
import { WORLD, box, rbox } from "../world";
export function buildBedroom() {
  const g = new THREE.Group(), coll: THREE.Mesh[] = []; WORLD.coll = coll;
  const floorT = canv(256, 256, (c) => { c.fillStyle = "#2457d8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#2050cc"; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.strokeStyle = "#102670"; c.lineWidth = 5; c.strokeRect(0, 0, 256, 256); }, [3, 3]);
  const wallT = canv(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2a44a8"); gr.addColorStop(1, "#22388f"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(255,255,255,0.025)"; c.fillRect(i * 4.3, 0, 1.2, 256); } });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), new THREE.MeshStandardMaterial({ roughness: 0.85,  map: floorT })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -0.5); fl.receiveShadow = true; g.add(fl);
  box(g, 9, 3, 0.1, new THREE.MeshStandardMaterial({ roughness: 0.85,  map: wallT }), 0, 1.5, -2.55, false);
  box(g, 0.1, 3, 8, new THREE.MeshStandardMaterial({ roughness: 0.85,  map: wallT }), -3.0, 1.5, -0.5, false);
  box(g, 0.1, 3, 8, new THREE.MeshStandardMaterial({ roughness: 0.85,  map: wallT }), 3.6, 1.5, -0.5, false);
  box(g, 9, 0.12, 0.14, "#1e3a8c", 0, 0.06, -2.47, false); box(g, 0.14, 0.12, 8, "#1e3a8c", -2.93, 0.06, -0.5, false);
  // window with night city
  const night = canv(512, 512, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0a1230"); gr.addColorStop(1, "#1a2c66"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) { c.fillStyle = "#cfe0ff"; c.fillRect(rnd(i) * 512, rnd(i + 50) * 260, 3, 3); }
    for (let i = 0; i < 7; i++) { const x = i * 80 - 10, h = 170 + rnd(i + 4) * 150; c.fillStyle = i % 2 ? "#0e1a44" : "#132258"; c.fillRect(x, 512 - h, 74, h); for (let k = 0; k < 14; k++) if (rnd(i * 20 + k) > 0.55) { c.fillStyle = "#ffd46a"; c.fillRect(x + 8 + (k % 3) * 22, 512 - h + 14 + Math.floor(k / 3) * 36, 12, 18); } }
  });
  // desk with a glowing laptop, chair, plant, books (right side of the room)
  box(g, 1.2, 0.05, 0.6, woodMat("#c99a6a", 0.45), 2.5, 0.74, -2.15); for (const [x, z] of [[1.95, -2.4], [3.05, -2.4], [1.95, -1.9], [3.05, -1.9]]) box(g, 0.05, 0.72, 0.05, "#3a2a2a", x, 0.36, z);
  box(g, 0.36, 0.015, 0.24, metal("#9aa3b5", 0.4), 2.45, 0.775, -2.1); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color("#8fd0ff").multiplyScalar(1.15) })); scr.position.set(2.45, 0.9, -2.22); scr.rotation.x = -0.25; g.add(scr);
  box(g, 0.36, 0.24, 0.012, metal("#9aa3b5", 0.4), 2.45, 0.9, -2.235, false);
  const lap = new THREE.PointLight("#8fd0ff", 0.6, 1.8); lap.position.set(2.45, 0.95, -1.95); g.add(lap);
  for (let k = 0; k < 4; k++) box(g, 0.05, 0.22, 0.16, ["#e85a4a", "#e8c04a", "#4ab0e8", "#8ad04a"][k], 2.95 - k * 0.06, 0.88, -2.3, false);
  box(g, 0.16, 0.18, 0.16, "#c8693a", 2.0, 0.86, -2.3); { const pl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), lam("#3c9a50")); pl.position.set(2.0, 1.05, -2.3); pl.scale.set(1, 1.2, 1); pl.castShadow = true; g.add(pl); }
  box(g, 0.45, 0.04, 0.45, "#2f3a6a", 2.5, 0.48, -1.55); box(g, 0.45, 0.5, 0.04, "#2f3a6a", 2.5, 0.75, -1.33); box(g, 0.05, 0.46, 0.05, "#222", 2.5, 0.23, -1.55);
  // ceiling lamp (off at night) + skirting
  const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.08, 24), lam("#e8ecff")); cl.position.set(0, 2.95, -0.8); g.add(cl);
  const WX = 1.3, WY = 1.65;
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshBasicMaterial({ map: night })); gl.position.set(WX, WY, -2.49); g.add(gl);
  for (const [w, h, x, y] of [[1.7, 0.1, WX, WY + 0.7], [1.7, 0.12, WX, WY - 0.7], [0.1, 1.5, WX - 0.8, WY], [0.1, 1.5, WX + 0.8, WY], [0.06, 1.3, WX, WY], [1.5, 0.06, WX, WY]] as number[][]) box(g, w, h, 0.12, "#f4f6ff", x, y, -2.44, false);
  for (const x of [WX - 0.95, WX + 0.95]) { const cu = box(g, 0.3, 1.6, 0.06, lam("#3f4fa8"), x, 1.6, -2.45, false); (cu.material as THREE.MeshStandardMaterial).map = checks("#4a5ab8", "#36459a", 10); }
  box(g, 2.3, 0.04, 0.05, metal("#c9ced4"), WX, 2.42, -2.45, false);
  // picture
  box(g, 0.62, 0.78, 0.05, "#2a1a30", -0.55, 1.75, -2.5, false); box(g, 0.52, 0.68, 0.02, "#d8c4f0", -0.55, 1.75, -2.47, false);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), lam("#e8744a")); dot.position.set(-0.55, 1.72, -2.455); g.add(dot);
  // bed (long side faces the camera)
  const wood: THREE.Material = woodMat("#8a5a44", 0.5);
  box(g, 0.12, 1.05, 1.95, wood, -2.05, 0.52, -1.45); box(g, 2.35, 0.26, 1.95, wood, -0.85, 0.13, -1.45);
  box(g, 2.25, 0.18, 1.85, "#b9c6f2", -0.85, 0.35, -1.45);
  box(g, 1.4, 0.06, 1.87, "#dfe6ff", -0.45, 0.47, -1.45); box(g, 0.32, 0.14, 1.2, "#eef2ff", -1.75, 0.51, -1.45);
  box(g, 0.12, 0.6, 1.95, wood, 0.3, 0.3, -1.45);
  // reference t240/t1080: panelled headboard, soft pillows + duvet, rug, drawer nightstand with lamp, poster, shelf
  box(g, 0.04, 0.32, 0.7, "#a06e54", -1.98, 0.78, -1.9, false); box(g, 0.04, 0.32, 0.7, "#a06e54", -1.98, 0.78, -1.0, false);
  rbox(g, 0.42, 0.16, 0.62, "#f2f5ff", -1.72, 0.58, -1.88); rbox(g, 0.42, 0.16, 0.62, "#eef2ff", -1.7, 0.6, -1.12);
  { const q = rbox(g, 1.5, 0.1, 1.9, "#7f95e6", -0.6, 0.52, -1.45); (q.material as THREE.MeshStandardMaterial).map = checks("#8aa0ee", "#5f78d6", 6); (q.material as THREE.MeshStandardMaterial).color.set("#ffffff"); } rbox(g, 1.5, 0.05, 0.3, "#dfe6ff", -0.6, 0.57, -0.62);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), lam("#5a3fa8")); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.3, 0.8, 1); rug.position.set(-0.5, 0.008, 0.35); rug.receiveShadow = true; g.add(rug);
  const rug2 = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.8, 40), lam("#8a6ad8")); rug2.rotation.x = -Math.PI / 2; rug2.scale.set(1.3, 0.8, 1); rug2.position.set(-0.5, 0.01, 0.35); g.add(rug2);
  box(g, 0.5, 0.16, 0.02, "#7a5238", 0.75, 0.3, -1.94, false); box(g, 0.08, 0.03, 0.03, "#d9c07a", 0.75, 0.3, -1.92, false);
  box(g, 0.08, 0.3, 0.08, "#3a2a2a", 0.6, 0.65, -2.25); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.17, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd98a").multiplyScalar(0.95) })); shade.position.set(0.6, 0.85, -2.25); g.add(shade);
  const lampL = new THREE.PointLight("#ffc070", 0.5, 1.6); lampL.position.set(0.6, 0.85, -2.0); g.add(lampL);
  box(g, 0.05, 0.8, 0.6, "#e8c04a", -2.95, 1.75, -0.2, false); box(g, 0.02, 0.5, 0.35, "#e85a4a", -2.93, 1.75, -0.2, false);
  box(g, 0.3, 1.5, 0.9, "#6a4636", 3.4, 0.75, -1.2); for (let k = 0; k < 3; k++) { box(g, 0.28, 0.03, 0.86, "#8a5a44", 3.38, 0.4 + k * 0.45, -1.2, false); for (let j = 0; j < 6; j++) box(g, 0.2, 0.22 + rnd(j + k * 7) * 0.08, 0.07, ["#e85a4a", "#e8c04a", "#4ab0e8", "#8ad04a", "#f0f0f0", "#a06ad8"][(j + k) % 6], 3.34, 0.55 + k * 0.45, -1.5 + j * 0.11, false); }
  rbox(g, 0.12, 0.05, 0.22, "#e85a8a", -0.75, 0.025, -0.05); rbox(g, 0.12, 0.05, 0.22, "#e85a8a", -0.55, 0.025, -0.1);
  // nightstand + clock
  box(g, 0.6, 0.5, 0.5, woodMat("#6a4434", 0.5), 0.75, 0.25, -2.2); box(g, 0.18, 0.1, 0.1, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff2a2a").multiplyScalar(1.6) }), 0.85, 0.55, -2.15, false);
  const red = new THREE.PointLight("#ff3030", 0.4, 1.2); red.position.set(0.85, 0.65, -2.0); g.add(red);
  box(g, 0.9, 0.03, 0.3, "#d9c07a", 2.2, 1.3, -2.4, false);
  // lights: cold blue room
  g.add(new THREE.HemisphereLight("#7a96ff", "#1a2c6a", 1.6));
  const moon = new THREE.DirectionalLight("#9ab8ff", 1.3); moon.position.set(2.5, 4, 3); moon.castShadow = true; moon.shadow.mapSize.set(4096, 4096); moon.shadow.normalBias = 0.02;
  Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 4, bottom: -2, near: 0.5, far: 14 }); moon.shadow.bias = -0.0005; moon.shadow.radius = 5; g.add(moon);
  const win = new THREE.PointLight("#7ea4ff", 1.6, 6); win.position.set(1.3, 1.8, -1.6); g.add(win);
  const fill = new THREE.PointLight("#58c8ff", 0, 6); fill.position.set(-0.9, 1.3, -0.1); g.add(fill);
  WORLD.coll = null;
  return { g, fill, coll };
}

export function buildKitchen() {
  const g = new THREE.Group(), coll: THREE.Mesh[] = []; WORLD.coll = coll;
  const floorT = canv(256, 256, (c) => { c.fillStyle = "#f2e4c6"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#dcc79e"; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }, [5, 5]);
  const tileT = canv(256, 256, (c) => { c.fillStyle = "#f4efe4"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#d6cfbd"; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); } }, [6, 1]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), new THREE.MeshStandardMaterial({ roughness: 0.85,  map: floorT })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -0.3); fl.receiveShadow = true; g.add(fl);
  box(g, 10, 3.2, 0.1, "#f2dcb6", 0, 1.6, -2.6, false); box(g, 0.1, 3.2, 9, "#e8cfa6", -3.6, 1.6, -0.3, false); box(g, 0.1, 3.2, 9, "#e8cfa6", 3.8, 1.6, -0.3, false);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshStandardMaterial({ map: rugTex("#5b86c9", "#3f68ad", "#8fb2e6"), roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -0.4); rug.receiveShadow = true; g.add(rug);
  const green = "#4f7f74";
  box(g, 6.9, 0.74, 0.6, gloss(green, 0.55), 0, 0.37, -2.25); box(g, 7.0, 0.06, 0.68, gloss("#f3ece0", 0.25), 0, 0.77, -2.22);
  for (let i = -3; i <= 3; i++) box(g, 0.8, 0.56, 0.015, gloss("#5a8a7f", 0.5), i * 0.98 + 0.0, 0.4, -1.945, false); // inset door panels
  box(g, 10, 0.1, 0.03, "#d8c49a", 0, 0.05, -2.54, false);
  box(g, 6.9, 0.7, 0.04, new THREE.MeshStandardMaterial({ roughness: 0.85,  map: tileT }), 0, 1.15, -2.56, false);
  for (let i = -3; i <= 3; i++) box(g, 0.025, 0.7, 0.02, "#bdb49e", i * 0.98, 0.37, -1.94, false);
  for (let i = -3; i <= 3; i++) box(g, 0.06, 0.12, 0.03, "#e8d9a0", i * 0.98 + 0.4, 0.55, -1.93, false);
  for (const x of [-2.75, -1.85, 0.95, 1.85]) { box(g, 0.86, 0.8, 0.4, gloss(green, 0.55), x, 1.98, -2.36); box(g, 0.7, 0.62, 0.015, gloss("#5a8a7f", 0.5), x, 1.98, -2.155, false); box(g, 0.03, 0.14, 0.02, "#e8dcc0", x + (x < 0 ? 0.33 : -0.33), 1.72, -2.15, false); }
  // window + curtains + sink (measured t84: window right of the upper cabinets, pink curtains)
  const sky = canv(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#bfe3ff"); gr.addColorStop(1, "#f2fbff"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.fillStyle = "#7fbf6a"; c.fillRect(0, 190, 256, 66); c.fillStyle = "#5fa85a"; c.beginPath(); c.arc(60, 190, 50, 0, Math.PI * 2); c.arc(190, 200, 60, 0, Math.PI * 2); c.fill(); });
  const wg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.95), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(1.25), map: sky })); wg.position.set(3.0, 1.62, -2.54); g.add(wg);
  for (const [w, h, x, y] of [[1.42, 0.07, 3.0, 2.12], [1.42, 0.07, 3.0, 1.13], [0.07, 1.05, 2.32, 1.62], [0.07, 1.05, 3.68, 1.62], [0.05, 0.95, 3.0, 1.62]] as number[][]) box(g, w, h, 0.06, "#fbf6ee", x, y, -2.52, false);
  for (const x of [2.18, 3.82]) box(g, 0.24, 1.25, 0.05, "#eea7a0", x, 1.6, -2.48); // kitchen curtains
  box(g, 1.8, 0.05, 0.07, "#c48a52", 3.0, 2.25, -2.47, false);
  box(g, 0.7, 0.03, 0.42, "#b9c0c8", 3.0, 0.795, -2.2, false); box(g, 0.04, 0.3, 0.04, "#c9ced4", 3.0, 0.95, -2.42); box(g, 0.04, 0.04, 0.2, "#c9ced4", 3.0, 1.1, -2.33);
  // microwave, utensil rail, knife block, kettle
  box(g, 0.62, 0.36, 0.4, "#f4f1ea", 1.25, 0.98, -2.28); box(g, 0.38, 0.24, 0.02, "#2a3340", 1.17, 0.98, -2.07, false); box(g, 0.1, 0.24, 0.02, "#c9ced4", 1.46, 0.98, -2.07, false);
  box(g, 0.9, 0.025, 0.025, "#c9ced4", -0.4, 1.42, -2.52, false);
  for (let i = 0; i < 4; i++) { const x = -0.75 + i * 0.23; box(g, 0.015, 0.22, 0.015, "#7a4a2c", x, 1.3, -2.5, false); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lam(i % 2 ? "#c9ced4" : "#d8473a")); hd.position.set(x, 1.17, -2.5); g.add(hd); }
  box(g, 0.16, 0.24, 0.14, "#6a3f2a", -0.25, 0.92, -2.3); for (let i = 0; i < 3; i++) box(g, 0.02, 0.08, 0.02, "#222", -0.29 + i * 0.04, 1.07, -2.3, false);
  box(g, 0.2, 0.22, 0.2, "#d8473a", 0.25, 0.91, -2.3);
  // fridge + picture + fruit bowl
  box(g, 0.85, 2.0, 0.7, "#f2f0ea", -3.1, 1.0, -2.1); box(g, 0.86, 0.02, 0.71, "#d6d3ca", -3.1, 1.35, -2.1, false); box(g, 0.04, 0.4, 0.04, "#c9ced4", -2.75, 1.65, -1.74, false); box(g, 0.04, 0.3, 0.04, "#c9ced4", -2.75, 1.05, -1.74, false);
  for (let i = 0; i < 4; i++) box(g, 0.08, 0.08, 0.01, ["#e8c14a", "#5b86c9", "#d8473a", "#8fd08a"][i], -3.3 + (i % 2) * 0.25, 1.55 + Math.floor(i / 2) * 0.18, -1.745, false);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.07, 20), lam("#f6f3ea")); bowl.position.set(0.75, 0.75, -1.15); bowl.castShadow = true; g.add(bowl);
  for (const [cc, x, z] of [["#e24a2a", 0.69, -1.15], ["#8fcf4a", 0.8, -1.12], ["#f0b62a", 0.75, -1.2]] as [string, number, number][]) { const fr = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), lam(cc)); fr.position.set(x, 0.81, z); fr.castShadow = true; g.add(fr); }
  for (const [x, z] of [[-0.7, -0.7], [0.0, -1.25]]) box(g, 0.34, 0.006, 0.24, "#7cc6e0", x, 0.715, z, false);
  // chairs (reference t84/t1110: wooden chairs with a back)
  const chair = (x: number, z: number, ry: number) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
    box(c, 0.42, 0.05, 0.42, woodMat("#c98c4a"), 0, 0.45, 0); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(c, 0.045, 0.45, 0.045, "#a4703e", a, 0.225, b);
    box(c, 0.42, 0.42, 0.045, woodMat("#c98c4a"), 0, 0.7, -0.2); box(c, 0.3, 0.08, 0.05, "#a4703e", 0, 0.62, -0.19, false); };
  chair(-1.55, -0.95, Math.PI / 2); chair(-0.55, -1.8, 0); // right side kept clear: Theo walks in along x = 1.55
  for (const x of [-0.7, 0.55]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.015, 24), lam("#fbfbf6")); pl.position.set(x, 0.72, x < 0 ? -0.7 : -1.2); pl.receiveShadow = true; g.add(pl); }
  box(g, 1.2, 0.16, 0.5, "#c9ced4", 0, 1.9, -2.3); box(g, 0.45, 0.6, 0.4, "#d4d8dc", 0, 2.25, -2.35);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), lam("#f6f3ea")); clock.position.set(0.9, 2.1, -2.54); g.add(clock);
  box(g, 0.02, 0.15, 0.01, "#933", 0.9, 2.15, -2.53, false);
  box(g, 1.3, 0.04, 0.22, "#8a5a32", -2.9, 1.45, -2.5, false);
  for (let i = 0; i < 5; i++) box(g, 0.1, 0.17, 0.1, ["#c0452e", "#e8c14a", "#3d8a58", "#8a5a32", "#f4efe4"][i], -3.3 + i * 0.16, 1.55, -2.5, false);
  // plant, bowl
  box(g, 0.18, 0.18, 0.18, "#c8693a", -1.0, 0.89, -2.2); const bush = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), lam("#3c9a50")); bush.position.set(-1.0, 1.12, -2.2); bush.castShadow = true; g.add(bush);
  // table (island) for the cake
  box(g, 2.4, 0.06, 1.0, woodMat("#d9a35e", 0.4, [2, 1]), 0, 0.68, -0.95);
  // pendant lamps over the table (warm glow, bloom)
  for (const x of [-0.6, 0.6]) { box(g, 0.01, 0.9, 0.01, "#333", x, 2.75, -0.95, false); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#2f7a68", side: THREE.DoubleSide, roughness: 0.4 })); sh.position.set(x, 2.25, -0.95); g.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff1c8").multiplyScalar(2.2) })); bulb.position.set(x, 2.18, -0.95); g.add(bulb); const pl = new THREE.PointLight("#ffd9a0", 0.9, 3.2); pl.position.set(x, 2.1, -0.95); g.add(pl); }
  // stove top + knobs, toaster, mugs, cutting board, tea towel
  box(g, 0.62, 0.012, 0.5, gloss("#1e2228", 0.15), -1.6, 0.805, -2.2, false); for (const [x, z] of [[-1.75, -2.32], [-1.45, -2.32], [-1.75, -2.08], [-1.45, -2.08]]) { const r0 = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 24), metal("#555b66")); r0.rotation.x = Math.PI / 2; r0.position.set(x, 0.815, z); g.add(r0); }
  for (let k = 0; k < 4; k++) { const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 12), metal("#c9ced4")); kn.rotation.x = Math.PI / 2; kn.position.set(-1.8 + k * 0.13, 0.62, -1.93); g.add(kn); }
  box(g, 0.28, 0.18, 0.16, metal("#d9dde3", 0.25), 2.1, 0.89, -2.3); box(g, 0.2, 0.01, 0.03, "#333", 2.1, 0.985, -2.3, false);
  for (const [x, cc] of [[0.55, "#e85a4a"], [0.7, "#f6f3ea"]] as [number, string][]) { const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18), gloss(cc, 0.3)); mug.position.set(x, 0.85, -2.25); mug.castShadow = true; g.add(mug); }
  box(g, 0.42, 0.02, 0.28, woodMat("#d8a86a"), -0.75, 0.81, -2.25); box(g, 0.2, 0.32, 0.01, new THREE.MeshStandardMaterial({ map: checks("#f2f2f2", "#d8473a", 6), roughness: 0.9 }), -1.6, 0.5, -1.92, false); // tea towel for (const [x, z] of [[-1.1, -1.38], [1.1, -1.38], [-1.1, -0.52], [1.1, -0.52]]) box(g, 0.07, 0.65, 0.07, "#a4703e", x, 0.33, z);
  box(g, 0.6, 0.3, 0.6, "#4a7ab8", -2.5, 0.15, 0.4); box(g, 0.38, 0.5, 0.38, "#a8aab2", -3.0, 0.25, -1.6);
  box(g, 0.3, 0.55, 0.3, "#4a7ab8", -2.2, 0.28, -1.5);
  box(g, 0.12, 0.14, 0.12, "#f0a22a", 0.9, 0.78, -0.8);
  // cake
  const cake = new THREE.Group(); cake.position.set(0, 0.71, -0.75); g.add(cake);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.2, 40), lam("#fbf0d6")); cb.position.y = 0.1; cb.castShadow = true; cake.add(cb); coll.push(cb);
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 40), lam("#fff8e6")); ct.position.y = 0.21; cake.add(ct);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), lam("#f6b4c4")); d.position.set(Math.sin(a) * 0.345, 0.1, Math.cos(a) * 0.345); d.scale.set(1, 2, 1); cake.add(d); }
  const flames: THREE.Mesh[] = [], glows: THREE.Mesh[] = [];
  const glowTex = canv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,230,160,1)"); gr.addColorStop(0.3, "rgba(255,170,70,0.5)"); gr.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.13, cd = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 8), lam(["#e8b4f0", "#f6e27a", "#b4dcf0"][i])); cd.position.set(x, 0.29, i === 1 ? 0.03 : -0.02); cd.castShadow = true; cake.add(cd);
    const fm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc060").multiplyScalar(2.2) })); fm.scale.set(1, 1.7, 1); fm.position.set(x, 0.38, cd.position.z); fm.visible = false; cake.add(fm); flames.push(fm);
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gm.position.set(x, 0.38, cd.position.z + 0.05); gm.visible = false; cake.add(gm); glows.push(gm);
  }
  const candleLight = new THREE.PointLight("#ffb060", 0, 4); candleLight.position.set(0, 1.4, -0.5); g.add(candleLight);
  box(g, 0.28, 0.28, 0.28, "#8fd08a", -0.7, 0.85, -0.8); box(g, 0.29, 0.02, 0.04, "#d8473a", -0.7, 1.0, -0.8, false);
  // sun / warm light
  g.add(new THREE.HemisphereLight("#fff6e8", "#d4bc94", 1.75));
  const sun = new THREE.DirectionalLight("#fff0d8", 1.7); sun.position.set(-3.5, 5.5, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -3, near: 0.5, far: 16 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 5; g.add(sun);
  WORLD.coll = null;
  return { g, flames, glows, candleLight, coll };
}

