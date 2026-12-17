import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lam } from "./materials";
// ---- scene colliders (rule from the user 2026-11-08: nobody stands, sits or moves THROUGH an object unless the script asks)
export type Collider = { b: THREE.Box3; seat: boolean };
export type Obstacle = (w: THREE.Vector3, r: number) => number; // penetration depth (m) of a sphere at w with radius r
/** mutable world state the engine reads every frame: colliders of the active set, extra obstacles for hands, and the build-time collector */
export const WORLD = { boxes: [] as Collider[], obs: [] as Obstacle[], coll: null as THREE.Mesh[] | null };
export const _cp = new THREE.Vector3();
/** penetration of a sphere into an AABB; `out` gets the XZ push direction */
export function boxPen(b: THREE.Box3, p: THREE.Vector3, r: number, out?: THREE.Vector3) {
  if (p.x < b.min.x - r || p.x > b.max.x + r || p.y < b.min.y - r || p.y > b.max.y + r || p.z < b.min.z - r || p.z > b.max.z + r) return 0;
  b.clampPoint(p, _cp); const d = p.distanceTo(_cp);
  if (d >= r) return 0;
  if (out) {
    if (d > 1e-5 && Math.hypot(p.x - _cp.x, p.z - _cp.z) > 1e-5) out.set(p.x - _cp.x, 0, p.z - _cp.z).normalize();
    else { const ex = [p.x - b.min.x, b.max.x - p.x, p.z - b.min.z, b.max.z - p.z], k = ex.indexOf(Math.min(...ex)); out.set(k === 0 ? -1 : k === 1 ? 1 : 0, 0, k === 2 ? -1 : k === 3 ? 1 : 0); return r + ex[k]; }
  }
  return r - d;
}
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | string, x: number, y: number, z: number, shadow = true) => {
  const r = Math.min(0.035, Math.min(w, h, d) * 0.22), me = new THREE.Mesh(r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), typeof m === "string" ? lam(m) : m); me.position.set(x, y, z); me.castShadow = shadow; me.receiveShadow = true; g.add(me); if (WORLD.coll && Math.max(w, h, d) < 3.5 && h > 0.03) WORLD.coll.push(me); return me;
};
export const rbox = (g: THREE.Object3D, w: number, h: number, d: number, c: string, x: number, y: number, z: number) => {
  const r = Math.min(w, h, d) * 0.42, me = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), lam(c)); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); if (WORLD.coll) WORLD.coll.push(me); return me;
};

