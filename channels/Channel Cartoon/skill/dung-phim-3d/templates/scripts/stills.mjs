// usage: node scripts/spk-stills.mjs <outPrefix> <f,f,...> [scale] [comp]
import fs from "node:fs"; import path from "node:path";
const T = "/Users/user/remotion-tmp"; fs.mkdirSync(T, { recursive: true }); process.env.TMPDIR = T;
const { bundle } = await import("@remotion/bundler"); const { renderStill, selectComposition } = await import("@remotion/renderer");
const [prefix, frames, scale = "0.5", id = "Spk"] = process.argv.slice(2);
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, chromiumOptions });
for (const f of frames.split(",").map(Number)) {
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 90, scale: Number(scale), chromiumOptions, timeoutInMilliseconds: 180000,
    onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 300)); } });
  console.log("still", f);
}
