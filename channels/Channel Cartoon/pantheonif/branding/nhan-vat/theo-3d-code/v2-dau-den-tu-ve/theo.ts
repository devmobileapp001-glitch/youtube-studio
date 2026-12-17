// Theo — main character of PantheonIF, drawn with the cartoon-3d-short Pen (600x1000 card, soles at y=975).
// Channel standard: big solid black head (~1/3 of height), white eyes/mouth on the head, flat hoodie, black stick limbs.
// Theo marks: bronze obol coin on a cord + godmark glowing on the RIGHT forearm (viewer's left).
import { Pen, INK } from "../bridge/toon";

export type TheoExpr = "calm" | "grin" | "shock" | "smug" | "dead";
export type TheoPose = "stand" | "point" | "power" | "run";
export const HOODIE = "#2b3a63", HOODIE_SH = "#1b2644", HEAD = "#15111c", BRONZE = "#c98f3d", SHOE = "#f4f1ea";
type P2 = [number, number];

const curve = (a: P2, b: P2, c: P2, n = 14): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]]); }
  return o;
};

export function drawTheo(p: Pen, expr: TheoExpr, pose: TheoPose, mark = "#41e0ff") {
  const g = p.g, cx = 300, sole = 975;
  const hipY = 700, shY = 505, hr = 150, hcY = 300; // head centre
  const run = pose === "run";
  // legs
  const legs: [P2, P2, P2][] = run
    ? [[[cx - 20, hipY], [cx - 80, hipY + 90], [cx - 120, sole - 20]], [[cx + 20, hipY], [cx + 90, hipY + 70], [cx + 110, sole - 70]]]
    : [[[cx - 22, hipY], [cx - 30, hipY + 140], [cx - 34, sole - 20]], [[cx + 22, hipY], [cx + 30, hipY + 140], [cx + 34, sole - 20]]];
  for (const [a, b, c] of legs) {
    p.stroke(curve(a, b, c), 20, INK);
    const dir = c[0] >= cx ? 1 : -1;
    p.line([[c[0] - dir * 6, c[1] + 6], [c[0] + dir * 44, c[1] + 6]], SHOE, 26);
    p.stroke([[c[0] - dir * 2, c[1] + 22], [c[0] + dir * 46, c[1] + 22]], 6, "#41a8c8");
  }
  // arms (black sticks out of sleeves) — right arm = viewer's left, carries the godmark
  const armR: P2[] = pose === "power" ? curve([cx - 105, shY + 20], [cx - 190, shY - 70], [cx - 215, shY - 200])
    : pose === "point" ? curve([cx - 105, shY + 20], [cx - 190, shY + 10], [cx - 255, shY - 70])
    : run ? curve([cx - 105, shY + 20], [cx - 160, shY + 80], [cx - 130, shY + 170]) : curve([cx - 105, shY + 20], [cx - 150, shY + 120], [cx - 140, shY + 235]);
  const armL: P2[] = pose === "power" ? curve([cx + 105, shY + 20], [cx + 190, shY - 70], [cx + 215, shY - 200])
    : run ? curve([cx + 105, shY + 20], [cx + 170, shY + 40], [cx + 200, shY - 40]) : curve([cx + 105, shY + 20], [cx + 150, shY + 120], [cx + 140, shY + 235]);
  p.stroke(armL, 18, INK);
  // torso hoodie (rounded bell), hood behind neck
  p.ell(cx, shY - 30, 120, 52, HOODIE_SH, 9); // hood
  const torso: P2[] = [[cx - 112, shY - 5], [cx + 112, shY - 5], [cx + 128, hipY + 30], [cx + 70, hipY + 62], [cx - 70, hipY + 62], [cx - 128, hipY + 30]];
  p.poly(torso, HOODIE, 10);
  p.gradFill(torso, HOODIE, HOODIE_SH, 0, 0.35);
  p.stroke([[cx - 14, shY + 20], [cx - 16, shY + 90]], 6, "#e9eefc"); p.stroke([[cx + 14, shY + 20], [cx + 16, shY + 90]], 6, "#e9eefc"); // drawstrings
  p.poly([[cx - 70, hipY - 10], [cx + 70, hipY - 10], [cx + 84, hipY + 46], [cx - 84, hipY + 46]], null, 5); // pocket
  // obol coin on a cord
  p.stroke(curve([cx - 30, shY - 4], [cx, shY + 60], [cx + 30, shY - 4]), 5, "#e9d9b0");
  p.ell(cx, shY + 62, 24, 24, BRONZE, 6); p.ell(cx, shY + 62, 12, 12, null, 3);
  // sleeves + right arm (with sleeve cuffs); arm sticks drawn before sleeves
  p.stroke(armR, 18, INK);
  for (const [a, col] of [[armR, mark], [armL, ""]] as [P2[], string][]) {
    const s = a[0], m = a[Math.floor(a.length * 0.6)];
    p.line([s, m], HOODIE, 34);
    if (col) { // godmark on forearm: glowing ring + glyph
      const f = a[Math.floor(a.length * 0.72)];
      g.save(); g.shadowColor = col; g.shadowBlur = 26; p.ell(f[0], f[1], 17, 17, null, 0); p.stroke([[f[0] - 9, f[1] + 9], [f[0], f[1] - 12], [f[0] + 9, f[1] + 9]], 7, col); g.restore();
    }
  }
  // head: solid black sphere + highlight crescent + 3 spiky hairs
  p.ell(cx, hcY, hr, hr * 0.97, HEAD, 11);
  g.save(); g.globalAlpha = 0.5; p.stroke(curve([cx - 118, hcY - 60], [cx - 90, hcY - 110], [cx - 30, hcY - 128]), 12, "#6b5f86"); g.restore();
  for (const dx of [-50, 0, 52]) p.poly([[cx + dx - 22, hcY - hr + 12], [cx + dx + 4, hcY - hr - 52 + Math.abs(dx) * 0.3], [cx + dx + 24, hcY - hr + 12]], HEAD, 8);
  // face (white, drawn over black)
  const W = "#ffffff", ey = hcY - 8;
  const eye = (x: number, rx: number, ry: number) => { p.ell(x, ey, rx, ry, W, 0); };
  if (expr === "calm") { eye(cx - 52, 24, 32); eye(cx + 52, 24, 32); p.dot(cx - 50, ey + 4, 9, INK); p.dot(cx + 54, ey + 4, 9, INK); p.stroke([[cx - 76, ey - 52], [cx - 30, ey - 58]], 9, W); p.stroke([[cx + 30, ey - 58], [cx + 76, ey - 52]], 9, W); p.arc(cx, ey + 56, 32, 14, 20, 160, 8, W); }
  if (expr === "grin") { eye(cx - 52, 24, 28); eye(cx + 52, 24, 28); p.dot(cx - 52, ey + 2, 9, INK); p.dot(cx + 52, ey + 2, 9, INK); p.stroke([[cx - 78, ey - 54], [cx - 28, ey - 66]], 9, W); p.stroke([[cx + 28, ey - 66], [cx + 78, ey - 54]], 9, W); p.poly([[cx - 52, ey + 42], [cx + 52, ey + 42], [cx + 34, ey + 92], [cx - 34, ey + 92]], W, 0); p.ell(cx, ey + 86, 22, 10, "#e86e78", 0); }
  if (expr === "shock") { eye(cx - 52, 30, 40); eye(cx + 52, 30, 40); p.dot(cx - 52, ey, 7, INK); p.dot(cx + 52, ey, 7, INK); p.stroke([[cx - 80, ey - 62], [cx - 28, ey - 78]], 9, W); p.stroke([[cx + 28, ey - 78], [cx + 80, ey - 62]], 9, W); p.ell(cx, ey + 72, 20, 28, W, 0); }
  if (expr === "smug") { for (const s of [-1, 1]) { p.ell(cx + s * 52, ey + 2, 26, 22, W, 0); p.poly([[cx + s * 52 - 28, ey - 24], [cx + s * 52 + 28, ey - 24], [cx + s * 52 + 28, ey - 2], [cx + s * 52 - 28, ey - 2]], HEAD, 0); } p.stroke([[cx - 84, ey - 36], [cx - 28, ey - 20]], 10, W); p.stroke([[cx + 28, ey - 20], [cx + 84, ey - 36]], 10, W); p.stroke(curve([cx - 40, ey + 62], [cx + 10, ey + 78], [cx + 56, ey + 44]), 9, W); }
  if (expr === "dead") { for (const s of [-1, 1]) { p.stroke([[cx + s * 52 - 18, ey - 18], [cx + s * 52 + 18, ey + 18]], 9, W); p.stroke([[cx + s * 52 + 18, ey - 18], [cx + s * 52 - 18, ey + 18]], 9, W); } p.stroke([[cx - 36, ey + 66], [cx + 36, ey + 66]], 9, W); }
}
