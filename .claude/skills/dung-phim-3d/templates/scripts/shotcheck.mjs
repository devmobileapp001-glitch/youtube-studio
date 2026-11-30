// Shot check: render sample frames at a tiny scale ONLY to collect the engine's CHK lines, then print a report.
// No image is ever looked at: faults come back as numbers (blocked line of sight, subject size, subject off-frame,
// geometry too close to the lens). Usage:
//   node scripts/shotcheck.mjs <CompId> <totalFrames> [samplesPerShot] [shotLength]
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const T = "/Users/user/remotion-tmp"; fs.mkdirSync(T, { recursive: true }); process.env.TMPDIR = T;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [id, totalS, perShotS = "4", shotLenS = "0"] = process.argv.slice(2);
const total = Number(totalS), perShot = Number(perShotS), shotLen = Number(shotLenS);
const frames = [];
if (shotLen > 0) { for (let a = 0; a < total; a += shotLen) for (let i = 0; i < perShot; i++) frames.push(Math.min(total - 1, a + Math.round((shotLen - 1) * (i + 0.5) / perShot))); }
else { const n = perShot; for (let i = 0; i < n; i++) frames.push(Math.round((total - 1) * i / Math.max(1, n - 1))); }

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const chromiumOptions = { gl: "angle" };
const composition = await selectComposition({ serveUrl, id, chromiumOptions, inputProps: { check: true } });
const out = path.join(os.tmpdir(), `chk_${id}.jpg`);
const rows = [];
for (const f of frames) {
  let line = null;
  await renderStill({ composition, serveUrl, frame: f, output: out, imageFormat: "jpeg", jpegQuality: 20, scale: 0.12,
    chromiumOptions, inputProps: { check: true }, timeoutInMilliseconds: 180000,
    onBrowserLog: (l) => { if (l.text.startsWith("CHK ")) line = l.text; } });
  if (line) rows.push(line);
}
// ---- report: only the frames that fail a rule are listed
const bad = [];
for (const r of rows) {
  const f = /f=(\d+)/.exec(r)?.[1], shot = /shot=(\d+)/.exec(r)?.[1];
  const near = /near=([\d.]+|-)/.exec(r)?.[1];
  const problems = [];
  for (const m of r.matchAll(/(\w+)(\*?) h=(\d+)% (in|OUT) blk=([\d.]+|-)/g)) {
    const [, who, want, h, inf, blk] = m;
    if (!want) continue;                                   // this shot is not framing that character
    if (inf === "OUT") problems.push(`${who}: ngoài khung`);
    else if (blk !== "-") problems.push(`${who}: bị che ở ${blk} m`);
    else if (Number(h) < 7) problems.push(`${who}: quá nhỏ (${h}% chiều cao khung)`);
    // a close-up legitimately overflows; it is only a fault when the HEAD itself has left the frame (above)
  }
  if (near !== "-" && Number(near) < 0.4) problems.push(`vật cách ống kính ${near} m`);
  if (problems.length) bad.push(`  shot ${shot} khung ${f}: ${problems.join("; ")}`);
}
console.log(`\n=== ${id}: kiểm ${rows.length}/${frames.length} khung ===`);
console.log(bad.length ? `LỖI (${bad.length}):\n${bad.join("\n")}` : "Không có lỗi khung hình.");
console.log("\nSố liệu đầy đủ:"); for (const r of rows) console.log("  " + r);
