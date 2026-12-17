import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3, mx, rnd } from "./util";
import { hullMat, lam, fabric, knit } from "./materials";
import { WORLD, boxPen } from "./world";
import { Expr, drawFace } from "./face";
// ---------------------------------------------------------------- character
export type Spec = { hoodie: string; pants: string; hair: string; kind: "tuft" | "bob" | "crown"; scale?: number };
export type Char = ReturnType<typeof makeChar>;
// Proportions measured on the reference (full-body frame t=90 s, mid shots t=84/336/432 s), D = head diameter = 0.5 m:
// torso length 1.0 D, torso width 0.76 D, legs 0.9 D + shoe, limbs 0.14-0.17 D thick, hands 0.3 D, total ~3.1 D.
// Outline: white, ~0.026 D wide (world-space), silhouette only; hands and hair keep a ring.
export function makeChar(spec: Spec) {
  const root = new THREE.Group(), hullMats: THREE.ShaderMaterial[] = [], halos: THREE.ShaderMaterial[] = [];
  const OW = 0.013;
  const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], sc: V3 = [1, 1, 1], rot: V3 = [0, 0, 0], outline: false | "body" | "ring" = "body") => {
    const h = new THREE.Group(); h.position.set(...pos); h.scale.set(...sc); h.rotation.set(...rot); parent.add(h);
    const me = new THREE.Mesh(geo, m); me.castShadow = true; h.add(me);
    if (outline) {
      const zb = outline === "ring" ? 0.004 : 0.14;
      const hm = hullMat("#ffffff", OW, false, 1, zb); hullMats.push(hm); h.add(new THREE.Mesh(geo, hm));
      const ha = hullMat("#3aa0ff", OW * 2.4, true, 0, zb); halos.push(ha); const hh = new THREE.Mesh(geo, ha); hh.renderOrder = 5; h.add(hh);
    }
    return h;
  };
  const hoodieM = fabric(spec.hoodie, { side: THREE.DoubleSide }), pantsM = fabric(spec.pants, { side: THREE.DoubleSide, sheen: 0.4, bumpScale: 0.35 }), black = new THREE.MeshBasicMaterial({ color: "#050507" }); // reference heads read flat black
  const white = lam("#f4f4f6");
  const HIP = 0.76; // measured t30 full body: hoodie 1.05 D, hem->sole 1.55 D, hand centre at hem level
  const hips = new THREE.Group(); hips.position.y = HIP; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const prof = [[0.0, -0.05], [0.162, -0.05], [0.167, -0.04], [0.166, 0.0], [0.163, 0.1], [0.162, 0.3], [0.158, 0.38], [0.145, 0.44], [0.105, 0.485], [0.05, 0.505], [0.0, 0.51]].map(([x, y]) => new THREE.Vector2(x, y));
  part(torso, new THREE.LatheGeometry(prof, 28), hoodieM, [0, 0, 0], [1.19, 1, 0.74]); // a little fuller (user OK 2026-11-08) so trousers never show over the hoodie // width 0.76 D (t30/t336), flat front, no belly
  part(torso, new THREE.SphereGeometry(0.1, 20, 14), hoodieM, [0, 0.46, -0.05], [1.3, 0.55, 0.65]);
  const pocketM = fabric(new THREE.Color(spec.hoodie).multiplyScalar(0.86).getStyle());
  const ribM = fabric(new THREE.Color(spec.hoodie).multiplyScalar(0.8).getStyle(), { bumpScale: 1.2 });
  // ribbed hem band (sits just outside the hoodie hem)
  part(torso, new THREE.CylinderGeometry(0.168, 0.165, 0.055, 32, 1, true), ribM, [0, -0.025, 0], [1.2, 1, 0.75], [0, 0, 0], false);
  // pocket side openings + top stitch line
  for (const sx of [-1, 1]) part(torso, new THREE.BoxGeometry(0.008, 0.07, 0.006), lam(new THREE.Color(spec.hoodie).multiplyScalar(0.55).getStyle()), [sx * 0.1, 0.13, 0.127], [1, 1, 1], [0, 0, sx * 0.25], false);
  part(torso, new THREE.BoxGeometry(0.17, 0.004, 0.004), lam(new THREE.Color(spec.hoodie).lerp(new THREE.Color("#ffffff"), 0.35).getStyle()), [0, 0.175, 0.128], [1, 1, 1], [0, 0, 0], false);
  part(torso, new RoundedBoxGeometry(0.2, 0.1, 0.02, 2, 0.008), pocketM, [0, 0.13, 0.116], [1, 1, 1], [0, 0, 0], false);
  part(torso, new THREE.CylinderGeometry(0.008, 0.008, 0.016, 8), lam("#b9bdc6"), [-0.03, 0.352, 0.112], [1, 1, 1], [0.15, 0, 0], false);
  part(torso, new THREE.CylinderGeometry(0.008, 0.008, 0.016, 8), lam("#b9bdc6"), [0.03, 0.352, 0.112], [1, 1, 1], [0.15, 0, 0], false);
  part(torso, new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), white, [-0.03, 0.4, 0.108], [1, 1, 1], [0.15, 0, 0], false);
  part(torso, new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), white, [0.03, 0.4, 0.108], [1, 1, 1], [0.15, 0, 0], false);
  part(torso, new THREE.TorusGeometry(0.105, 0.042, 10, 24), hoodieM, [0, 0.49, 0.0], [1.2, 1, 0.9], [Math.PI / 2, 0, 0], false);
  // pelvis: trousers form one trunk under the hoodie and split into two legs ~0.12 m below the hem (reference t84 crop)
  const pprof = [[0.0, 0.06], [0.145, 0.06], [0.15, 0.0], [0.154, -0.03], [0.15, -0.07], [0.12, -0.11], [0.06, -0.13], [0.0, -0.135]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
  part(hips, new THREE.LatheGeometry(pprof, 28), pantsM, [0, 0, 0], [1.16, 1, 0.66]);
  const head = new THREE.Group(); head.position.set(0, 0.76, 0.0); torso.add(head);
  const R = 0.25;
  part(head, new THREE.SphereGeometry(R, 40, 28), black, [0, 0, 0]);
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d")!; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 40, 28, Math.PI / 2 - 0.86, 1.72, Math.PI / 2 - 0.86, 1.72), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  cap.renderOrder = 2; head.add(cap);
  const hairM = lam(spec.hair, { emissive: new THREE.Color(spec.hair).multiplyScalar(0.12), roughness: 0.5 });
  if (spec.kind === "bob") {
    part(head, new THREE.SphereGeometry(R * 1.12, 32, 24, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, 2.25), lam(spec.hair, { side: THREE.DoubleSide, emissive: new THREE.Color(spec.hair).multiplyScalar(0.18) }), [0, -0.0, -0.005], [1, 1, 1], [0, 0, 0], "ring");
    part(head, new THREE.SphereGeometry(R * 1.07, 32, 18, 0, Math.PI * 2, 0, 0.82), hairM, [0, 0, 0], [1, 1, 1], [0.22, 0, 0], "ring");
    for (let i = 0; i < 7; i++) { const x = -0.15 + i * 0.05, y = 0.135 + Math.abs(x) * 0.25, z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) + 0.004; part(head, new THREE.SphereGeometry(0.05, 14, 12), hairM, [x, y, z], [1.15, 0.85, 0.7], [0, 0, 0], false); }
  } else if (spec.kind === "crown") {
    part(head, new THREE.SphereGeometry(R * 1.035, 36, 20, 0, Math.PI * 2, 0, 0.7), hairM, [0, 0, 0], [1, 1, 1], [-0.2, 0, 0], "ring");
    for (let i = 0; i < 6; i++) { const t = i / 5 - 0.5, x = t * 0.3, len = 0.06 + (1 - Math.abs(t) * 1.6) * 0.035;
      part(head, new THREE.CapsuleGeometry(0.036, len, 6, 12), hairM, [x, 0.215 + (1 - Math.abs(t) * 2) * 0.025, -0.05 + (i % 2) * 0.03], [1, 1, 0.9], [-0.25, 0, -t * 1.3], "ring"); }
  } else {
    part(head, new THREE.SphereGeometry(R * 1.04, 36, 20, 0, Math.PI * 2, 0, 0.8), hairM, [0, 0, 0], [1, 1, 1], [-0.1, 0, 0], "ring");
    for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 3.0, row = i % 2; part(head, new THREE.SphereGeometry(0.068 + rnd(i + 9) * 0.014, 14, 12), hairM, [Math.sin(a) * (0.2 - row * 0.06), 0.17 + row * 0.07, Math.cos(a) * (0.13 - row * 0.05) - 0.02], [1, 1, 1], [0, 0, 0], "ring"); }
  }
  // Limbs are ONE tapered tube per arm/leg, rebuilt every frame through shoulder -> elbow -> wrist (hip -> knee -> ankle),
  // so sleeves and trousers flow out of the body with no visible joints (user note 2026-11-07, reference t84/t336).
  // The groups below are only the skeleton that the tubes follow.
  const limbs: { pts: [THREE.Object3D, V3][]; r0: number; r1: number; me: THREE.Mesh; hulls: THREE.Mesh[] }[] = [];
  const limb = (pts: [THREE.Object3D, V3][], r0: number, r1: number, m: THREE.Material) => {
    const me = new THREE.Mesh(new THREE.BufferGeometry(), m); me.castShadow = true; root.add(me);
    const hm = hullMat("#ffffff", OW, false, 1, 0.14); hullMats.push(hm); const h1 = new THREE.Mesh(me.geometry, hm); root.add(h1);
    const ha = hullMat("#3aa0ff", OW * 2.4, true, 0, 0.14); halos.push(ha); const h2 = new THREE.Mesh(me.geometry, ha); h2.renderOrder = 5; root.add(h2);
    limbs.push({ pts, r0, r1, me, hulls: [h1, h2] });
  };
  const mkArm = (s: number) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.178, 0.41, 0); torso.add(sh);
    const el = new THREE.Group(); el.position.y = -0.2; sh.add(el);
    const hand = part(el, new THREE.SphereGeometry(0.064, 20, 16), black, [0, -0.19, 0.0], [1, 1, 1], [0, 0, 0], "ring");
    limb([[sh, [-s * 0.07, 0.02, 0]], [sh, [0, 0, 0]], [el, [0, 0, 0]], [el, [0, -0.15, 0]]], 0.056, 0.046, hoodieM);
    part(el, new THREE.SphereGeometry(0.046, 14, 12), hoodieM, [0, -0.15, 0], [1, 1, 1], [0, 0, 0], false); // sleeve cuff closes the tube end
    part(el, new THREE.CylinderGeometry(0.049, 0.047, 0.04, 20), ribM, [0, -0.15, 0], [1, 1, 1], [0, 0, 0], false); // ribbed cuff
    return { sh, el, hand };
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const mkLeg = (s: number) => {
    const th = new THREE.Group(); th.position.set(s * 0.078, -0.04, 0); hips.add(th);
    const kn = new THREE.Group(); kn.position.y = -0.335; th.add(kn);
    part(kn, new THREE.CapsuleGeometry(0.066, 0.09, 6, 12), white, [0, -0.34, 0.05], [1.05, 0.8, 0.9], [Math.PI / 2, 0, 0]);
    part(kn, new THREE.CapsuleGeometry(0.069, 0.095, 6, 12), lam("#c4c8d2", { roughness: 0.6 }), [0, -0.378, 0.05], [1.08, 0.82, 0.32], [Math.PI / 2, 0, 0], false); // rubber sole
    part(kn, new THREE.SphereGeometry(0.05, 14, 10), lam("#e6e8ee"), [0, -0.36, 0.12], [1.1, 0.55, 0.7], [0, 0, 0], false); // toe cap
    for (let k = 0; k < 3; k++) part(kn, new THREE.BoxGeometry(0.05, 0.007, 0.011), lam("#8e95a3"), [0, -0.295 - k * 0.012, 0.045 + k * 0.024], [1, 1, 1], [0.5, 0, 0], false); // laces
    part(kn, new THREE.CylinderGeometry(0.066, 0.064, 0.03, 20, 1, true), fabric(new THREE.Color(spec.pants).multiplyScalar(0.75).getStyle()), [0, -0.305, 0], [1, 1, 1], [0, 0, 0], false); // trouser hem
    limb([[hips, [s * 0.075, -0.015, 0]], [th, [0, -0.07, 0]], [kn, [0, 0, 0]], [kn, [0, -0.33, 0]]], 0.095, 0.062, pantsM); // thick at the top so the outer edge meets the pelvis width (0.174 m): no step at the hips
    return { th, kn };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  if (spec.scale) root.scale.setScalar(spec.scale);
  return { name: spec.hoodie, root, hips, torso, head, armL, armR, legL, legR, limbs, headR: spec.kind === "bob" ? 0.29 : 0.27, g, tex, hullMats, halos, hoodieM, hoodieBase: new THREE.Color(spec.hoodie), black };
}

export type Pose = {
  x: number; y?: number; z: number; ry?: number; sit?: number; lean?: number; hy?: number; hp?: number; hr?: number;
  aL?: V3; aR?: V3; eL?: number; eR?: number; expr: Expr; walk?: number; pass?: boolean; blink?: number; power?: number; rim?: string; vis?: boolean; bob?: number; // walk = gait phase in cycles (1 cycle = 2 steps = WALK_CYCLE_M)
};
export function tubeGeo(curve: THREE.Curve<THREE.Vector3>, r0: number, r1: number, seg = 22, rad = 12) {
  const fr = curve.computeFrenetFrames(seg, false), pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i];
    const r = mx(r0, r1, t) * (i === 0 || i === seg ? 0.92 : 1);
    for (let j = 0; j <= rad; j++) { const v = (j / rad) * Math.PI * 2, cs = Math.cos(v), sn = Math.sin(v); uv.push(j / rad, t * 2.5); pos.push(P.x + r * (cs * N.x + sn * B.x), P.y + r * (cs * N.y + sn * B.y), P.z + r * (cs * N.z + sn * B.z)); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  // round end caps (hemisphere-ish fans) so the hull never shows an open ring
  for (const end of [0, seg]) { const P = curve.getPointAt(end / seg), T = curve.getTangentAt(end / seg).multiplyScalar(end ? 1 : -1), c = pos.length / 3;
    uv.push(0.5, end ? 2.5 : 0); pos.push(P.x + T.x * 0.6 * (end ? r1 : r0), P.y + T.y * 0.6 * (end ? r1 : r0), P.z + T.z * 0.6 * (end ? r1 : r0));
    for (let j = 0; j < rad; j++) { const a = end * (rad + 1) + j; if (end) idx.push(a + 1, a, c); else idx.push(a, a + 1, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function rebuildLimbs(c: Char) {
  c.root.updateMatrixWorld(true);
  for (const L of c.limbs) {
    const P = L.pts.map(([o, v]) => c.root.worldToLocal(o.localToWorld(new THREE.Vector3(...v))));
    const geo = tubeGeo(new THREE.CatmullRomCurve3(P, false, "centripetal", 0.5), L.r0, L.r1);
    L.me.geometry.dispose(); L.me.geometry = geo; for (const h of L.hulls) h.geometry = geo;
  }
}
// ---- arm collision: hands / forearms / elbows must never enter the head, the torso or scene objects (user note 2026-11-07)
export const _v = new THREE.Vector3(), _h = new THREE.Vector3();
export function armPenetration(c: Char, arm: Char["armL"], headR: number) {
  c.root.updateMatrixWorld(true);
  const probes: [THREE.Object3D, V3, number, boolean][] = [[arm.el, [0, -0.19, 0], 0.066, true], [arm.el, [0, -0.1, 0], 0.052, true], [arm.el, [0, 0, 0], 0.054, false]];
  let pen = 0;
  c.head.getWorldPosition(_h);
  for (const [o, v, r, vsTorso] of probes) {
    const w = o.localToWorld(_v.set(...v)).clone();
    pen += Math.max(0, headR + r + 0.01 - w.distanceTo(_h)) * 2;
    if (vsTorso) { // torso = flattened cylinder in torso space (radius 0.165 x 1.16 wide, x 0.66 deep), hips included
      const t = c.torso.worldToLocal(w.clone());
      if (t.y > -0.15 && t.y < 0.5) { const d = Math.hypot(t.x / 1.16, t.z / 0.66); pen += Math.max(0, 0.165 + r * 0.85 - d); }
    }
    for (const ob of WORLD.obs) pen += ob(w, r);
  }
  return pen;
}
export function solveArm(c: Char, arm: Char["armL"], s: number, headR: number) {
  const steps: [number, number, number][] = [[0.08, 0, 0], [-0.08, 0, 0], [0, 0.08 * s, 0], [0, -0.08 * s, 0], [0, 0, 0.1], [0, 0, -0.1]];
  let best = armPenetration(c, arm, headR);
  for (let it = 0; it < 14 && best > 1e-4; it++) {
    let pick = -1, val = best;
    for (let k = 0; k < steps.length; k++) {
      const [dx, dz, de] = steps[k];
      arm.sh.rotation.x += dx; arm.sh.rotation.z += dz; arm.el.rotation.x = Math.min(0, Math.max(-2.4, arm.el.rotation.x + de));
      const v = armPenetration(c, arm, headR);
      arm.sh.rotation.x -= dx; arm.sh.rotation.z -= dz; arm.el.rotation.x = Math.min(0, Math.max(-2.4, arm.el.rotation.x - de));
      if (v < val - 1e-5) { val = v; pick = k; }
    }
    if (pick < 0) break;
    const [dx, dz, de] = steps[pick]; arm.sh.rotation.x += dx; arm.sh.rotation.z += dz; arm.el.rotation.x = Math.min(0, Math.max(-2.4, arm.el.rotation.x + de)); best = val;
  }
}
/** body probes (world): head, chest, belly, pelvis, knees, ankles */
export function bodyProbes(c: Char): [THREE.Vector3, number, boolean][] {
  c.root.updateMatrixWorld(true);
  const w = (o: THREE.Object3D, v: V3) => o.localToWorld(new THREE.Vector3(...v));
  return [[w(c.head, [0, 0, 0]), c.headR, false], [w(c.torso, [0, 0.4, 0]), 0.15, false], [w(c.torso, [0, 0.18, 0]), 0.16, false], [w(c.hips, [0, -0.04, 0]), 0.15, true],
    [w(c.legL.kn, [0, 0, 0]), 0.08, true], [w(c.legR.kn, [0, 0, 0]), 0.08, true], [w(c.legL.kn, [0, -0.33, 0]), 0.07, false], [w(c.legR.kn, [0, -0.33, 0]), 0.07, false]];
}
export const COLLIDE_LOG: string[] = [];
/** push the whole character out of props in XZ; a sitter may rest pelvis/thighs on a seat collider */
export function resolveBody(c: Char, f: number, sitting: boolean) {
  const dir = new THREE.Vector3();
  if (sitting) {
    // rest the bottom of the pelvis/thighs ON the seat top (user note 2026-11-09: Theo sank into the bed). Soft cushion: 1.5 cm give.
    c.root.updateMatrixWorld(true);
    const hp = c.hips.localToWorld(new THREE.Vector3(0, 0, 0)), low = hp.y - 0.135;
    let top = -Infinity;
    for (const col of WORLD.boxes) if (col.seat && hp.x >= col.b.min.x && hp.x <= col.b.max.x && hp.z >= col.b.min.z && hp.z <= col.b.max.z) top = Math.max(top, col.b.max.y);
    if (top > -Infinity) c.root.position.y += top - 0.015 - low;
  }
  let left = 0;
  for (let it = 0; it < 8; it++) {
    const push = new THREE.Vector3(); left = 0;
    for (const [pt, r, seatPart] of bodyProbes(c)) for (const col of WORLD.boxes) {
      if (col.seat && sitting) continue;
      void seatPart;
      const pen = boxPen(col.b, pt, r, dir); if (pen > 0.003) { push.addScaledVector(dir, pen); left += pen; }
    }
    if (left < 0.003) break;
    if (push.length() > 0.12) push.setLength(0.12);
    c.root.position.add(push);
  }
  if (left >= 0.01) { const m = `COLLIDE f${f} ${c.name} ${left.toFixed(3)}`; COLLIDE_LOG.push(m); console.error(m); }
}
export function applyPose(c: Char, p: Pose, f: number, ph = 0) {
  const sit = p.sit ?? 0, t = f + ph * 37;
  // idle life (reference: characters never freeze): breathing, slow weight shift, lagging arm sway, small head nod
  const br = Math.sin(t * 0.11) * 0.012, ws = Math.sin(t * 0.045), sw = Math.sin(t * 0.07) * 0.02, lag = Math.sin(t * 0.07 - 0.7) * 0.035, nod = Math.sin(t * 0.09 - 1.2) * 0.025;
  c.root.visible = p.vis !== false;
  c.root.position.set(p.x, p.y ?? 0, p.z); c.root.rotation.y = p.ry ?? 0;
  c.hips.position.set(ws * 0.012 * (1 - sit), 0.76 + (p.bob ?? 0) - Math.abs(ws) * 0.006 * (1 - sit), 0);
  c.hips.rotation.z = ws * 0.03 * (1 - sit);
  const aL = p.aL ?? [0.04, 0, 0.06], aR = p.aR ?? [0.04, 0, 0.06];
  const twist = (aR[0] - aL[0]) * 0.08; // raising one arm turns the chest a little
  c.torso.rotation.set(-(p.lean ?? 0) + br * 2, twist, -ws * 0.035 * (1 - sit) + sw * 0.4); c.torso.scale.set(1, 1 + br, 1);
  c.head.rotation.set((p.hp ?? 0) + nod, (p.hy ?? 0) - twist * 0.6, (p.hr ?? 0) + ws * 0.03);
  c.armL.sh.rotation.set(-aL[0] + lag, 0, -aL[2] - aL[1] - Math.abs(lag) * 0.3); c.armR.sh.rotation.set(-aR[0] - lag, 0, aR[2] + aR[1] + Math.abs(lag) * 0.3);
  c.armL.el.rotation.set(-(p.eL ?? 0.1) - Math.max(0, lag) * 0.4, 0, 0); c.armR.el.rotation.set(-(p.eR ?? 0.1) - Math.max(0, -lag) * 0.4, 0, 0);
  if (p.walk !== undefined) {
    // gait measured on the reference (t29-31 s hallway walk): ~0.5 s per step, straight stance leg, swing knee kicks back,
    // arms swing opposite to the legs with soft elbows, small bob and side sway, head steadier than the body.
    const th = p.walk * Math.PI * 2, A = 0.4;
    const leg = (L: Char["legL"], q: number, zs: number) => {
      L.th.rotation.set(-A * Math.sin(q), 0, zs);
      L.kn.rotation.set(0.1 + 1.1 * Math.pow(Math.max(0, Math.cos(q)), 2), 0, 0);
    };
    c.hips.rotation.set(0, 0, 0.025 * Math.sin(th)); c.hips.position.x = 0;
    leg(c.legL, th, 0.0); leg(c.legR, th + Math.PI, 0.0); // feet under the hips, not splayed (user note 2026-11-08)
    c.torso.rotation.set(-0.06 - (p.lean ?? 0), 0.09 * Math.sin(th), -0.045 * Math.sin(th));
    c.head.rotation.set((p.hp ?? 0) + 0.04, (p.hy ?? 0) - 0.06 * Math.sin(th), (p.hr ?? 0) + 0.02 * Math.sin(th));
    const sL = 0.5 * Math.sin(th + Math.PI), sR = 0.5 * Math.sin(th); // reference arms swing wide, hands go out and forward
    c.armL.sh.rotation.set(-0.05 - sL, 0, -0.17 - 0.06 * Math.abs(sL)); c.armR.sh.rotation.set(-0.05 - sR, 0, 0.17 + 0.06 * Math.abs(sR));
    c.armL.el.rotation.set(-0.25 - 0.45 * Math.max(0, sL), 0, 0); c.armR.el.rotation.set(-0.25 - 0.45 * Math.max(0, sR), 0, 0);
    // keep the lower foot on the floor (no floating, no sinking): measure both ankles, drop the hips to the stance foot
    c.root.updateMatrixWorld(true);
    const aY = (L: Char["legL"]) => L.kn.localToWorld(new THREE.Vector3(0, -0.33, 0)).y - c.root.position.y;
    c.hips.position.y -= Math.min(aY(c.legL), aY(c.legR)) - ANKLE_REST;
  } else {
    const kb = 0.05 * (1 - sit); // soft knees when standing, more on the weight-bearing leg
    c.legL.th.rotation.set(-sit * 1.5 - kb * (1 + ws * 0.6), 0, -0.012 - c.hips.rotation.z); c.legR.th.rotation.set(-sit * 1.5 - kb * (1 - ws * 0.6), 0, 0.012 - c.hips.rotation.z);
    c.legL.kn.rotation.set(sit * 1.5 + 2 * kb * (1 + ws * 0.6), 0, 0); c.legR.kn.rotation.set(sit * 1.5 + 2 * kb * (1 - ws * 0.6), 0, 0);
  }
  if (p.vis !== false && !p.pass) resolveBody(c, f, !!p.sit);
  if (p.vis !== false) { solveArm(c, c.armL, -1, c.headR); solveArm(c, c.armR, 1, c.headR); }
  rebuildLimbs(c);
  drawFace(c.g, p.expr, p.blink ?? 0); c.tex.needsUpdate = true;
  const pw = p.power ?? 0, rim = new THREE.Color(p.rim ?? "#58c8ff");
  for (const h of c.hullMats) h.uniforms.c.value.set("#ffffff").lerp(new THREE.Color(blue0(p.rim) ? "#cfe8ff" : "#ffd29a"), pw);
  for (const h of c.halos) { h.uniforms.o.value = 0.45 * pw; h.uniforms.c.value.copy(rim); }
  const blue = (p.rim ?? "#58c8ff") === "#58c8ff";
  c.hoodieM.emissive.set(blue ? "#0b3a8a" : "#2a1204").multiplyScalar(pw); c.hoodieM.color.copy(c.hoodieBase).lerp(new THREE.Color(blue ? "#2a6ad0" : c.hoodieBase), pw * 0.8);
}
// ankle height when standing straight: hip 0.76 - 0.04 - 0.335 - 0.33
export const ANKLE_REST = 0.055;
// distance per gait cycle: 2 steps x 2 x leg 0.665 m x sin(0.40) ~ 1.04 m (planted feet, no skating)
export const WALK_CYCLE_M = 1.04;
export const blue0 = (r?: string) => (r ?? "#58c8ff") === "#58c8ff";
export const LIDK = [0.5, 1, 1, 0.5];
export const blink = (f: number, off = 0) => { const k = (f + off) % 53; return k < 4 ? LIDK[k] : 0; };
