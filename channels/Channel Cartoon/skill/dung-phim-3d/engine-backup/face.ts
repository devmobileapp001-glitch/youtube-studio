// ---------------------------------------------------------------- face
export type Expr = "neutral" | "determined" | "shock" | "smile" | "worry" | "cry" | "grin" | "relief";
export function drawFace(g: CanvasRenderingContext2D, e: Expr, blink: number) {
  g.clearRect(0, 0, 512, 512);
  g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineCap = "round"; g.lineJoin = "round";
  // measured: eye spacing 0.30 D, eye white 0.11 D wide, brows 0.12 D above, mouth 0.2 D below (D = head diameter; 512 px = 0.43 m = 0.86 D)
  const ex = 92, ey = 236, big = e === "shock" || e === "worry" || e === "cry";
  const closedArc = e === "smile" || e === "grin" || e === "relief";
  for (const s of [-1, 1]) {
    const x = 256 + s * ex;
    if (closedArc) { g.lineWidth = 13; g.beginPath(); g.arc(x, ey + 14, 26, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else {
      const rw = big ? 31 : 25, rh = (big ? 36 : 29) * (1 - 0.85 * blink);
      g.beginPath(); g.ellipse(x, ey, rw, rh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#050507"; g.beginPath(); g.ellipse(x, ey + (e === "worry" ? 5 : 2), rw * 0.42, rh * 0.46, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff";
    }
    g.lineWidth = 12; g.beginPath();
    const by = ey - 62 - (big ? 10 : 0);
    if (e === "determined") { g.moveTo(x + s * 32, by - 12); g.lineTo(x - s * 30, by + 12); }
    else if (e === "worry" || e === "cry") { g.moveTo(x - s * 30, by + 12); g.lineTo(x + s * 30, by - 10); }
    else if (e === "shock") { g.moveTo(x - 26, by); g.quadraticCurveTo(x, by - 16, x + 26, by); }
    else { g.moveTo(x - 26, by); g.lineTo(x + 26, by); }
    g.stroke();
  }
  g.lineWidth = 12; g.beginPath();
  if (e === "neutral" || e === "determined") { g.moveTo(222, 352); g.lineTo(290, 352); g.stroke(); }
  else if (e === "smile" || e === "relief") { g.arc(256, 312, 44, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (e === "grin") { g.arc(256, 306, 52, 0.08, Math.PI - 0.08); g.closePath(); g.fill(); }
  else if (e === "shock") { g.ellipse(256, 352, 20, 27, 0, 0, Math.PI * 2); g.stroke(); }
  else { g.arc(256, 382, 38, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); }
  if (e === "cry") { g.fillStyle = "#bfe8ff"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 120, 300, 9, 15, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(256 + s * 126, 350, 7, 12, 0, 0, Math.PI * 2); g.fill(); } }
}

