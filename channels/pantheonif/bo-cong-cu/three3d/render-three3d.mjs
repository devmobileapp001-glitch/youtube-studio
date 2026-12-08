#!/usr/bin/env node
// render-three3d.mjs — Bộ render Three.js 3D + Nhân vật 2.5D siêu tốc bằng Chromium ANGLE WebGL + FFmpeg pipe
// Cách dùng:
//   node bo-cong-cu/three3d/render-three3d.mjs <scene.mjs> <dialogue.json> stills <outDir> <t1> <t2> ...
//   node bo-cong-cu/three3d/render-three3d.mjs <scene.mjs> <dialogue.json> segment <outDir> <startSec> <endSec> [--workers 4]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('/Users/user/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');

const [sceneArg, dlgArg, mode, outDir, ...rest] = process.argv.slice(2);
if (!sceneArg || !dlgArg || !mode || !outDir) {
  console.error('Usage: node render-three3d.mjs <scene.mjs> <dialogue.json> <stills|segment> <outDir> ...');
  process.exit(1);
}

const ROOT = path.resolve('.');
const THREE_MOD = '/Users/user/lemo-opuscar/node_modules/three/build/three.module.js';
const relScene = '/' + path.relative(ROOT, path.resolve(sceneArg)).split(path.sep).join('/');
const relDlg = '/' + path.relative(ROOT, path.resolve(dlgArg)).split(path.sep).join('/');
fs.mkdirSync(outDir, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.json': 'application/json', '.png': 'image/png' };

const HTML = `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;background:#000;overflow:hidden}canvas{position:fixed;left:0;top:0;width:1920px;height:1080px}</style>
<script type="importmap">{"imports":{"three":"/__three/three.module.js"}}</script>
</head><body>
<canvas id="gl" width="1920" height="1080"></canvas>
<canvas id="hud" width="1920" height="1080"></canvas>
<canvas id="comp" width="1920" height="1080" style="display:none"></canvas>
<script type="module">
import * as SceneMod from '${relScene}';
const createFilm = SceneMod.createFilm3D || SceneMod.createChristmasFilm3D;
const FPS = SceneMod.FPS ?? 30;
const DURATION = SceneMod.DURATION;
const dialogue = await (await fetch('${relDlg}')).json();
const gl = document.getElementById('gl'), hud = document.getElementById('hud'), comp = document.getElementById('comp');
const compCtx = comp.getContext('2d');
const film = await createFilm(gl, hud, dialogue);
window.__fps = FPS;
window.__duration = DURATION;
window.__drawFrame = (f) => {
  film.renderFrame(f);
  compCtx.clearRect(0, 0, 1920, 1080);
  compCtx.drawImage(gl, 0, 0);
  compCtx.drawImage(hud, 0, 0);
};
window.__grabJpg = (f) => {
  window.__drawFrame(f);
  return comp.toDataURL('image/jpeg', 0.90).slice(23);
};
window.__ready = true;
</script></body></html>`;

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  if (urlPath === '/__run.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(HTML);
  }
  if (urlPath === '/__three/three.module.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript' });
    return fs.createReadStream(THREE_MOD).pipe(res);
  }
  const fp = path.join(ROOT, decodeURIComponent(urlPath));
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    return fs.createReadStream(fp).pipe(res);
  }
  res.writeHead(404); res.end('Not found');
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/__run.html`;

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'],
});

async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE ERROR:', e));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE ERROR:', m.text()); });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__ready === true, { timeout: 30000 });
  return page;
}

if (mode === 'stills') {
  const page = await openPage();
  const fps = await page.evaluate(() => window.__fps);
  for (const ts of rest.map(Number)) {
    const f = Math.round(ts * fps);
    const b64 = await page.evaluate(fr => window.__grabJpg(fr), f);
    const outPath = path.join(outDir, `${ts.toFixed(1).padStart(6, '0')}.jpg`);
    fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
  }
  console.log(`STILLS DONE: ${rest.length} images -> ${outDir}`);
  await page.close();
} else if (mode === 'segment') {
  const startSec = Number(rest[0] || 0);
  const endSec = Number(rest[1] || 60);
  const wIdx = rest.indexOf('--workers');
  const workers = wIdx >= 0 ? Number(rest[wIdx + 1]) : 4;
  const probePage = await openPage();
  const fps = await probePage.evaluate(() => window.__fps);
  await probePage.close();

  const fStart = Math.round(startSec * fps);
  const fEnd = Math.round(endSec * fps);
  const chunkFrames = 600; // 20s / segment
  const jobs = [];
  for (let f = fStart, idx = 0; f < fEnd; f += chunkFrames, idx++) {
    jobs.push({ idx, from: f, to: Math.min(fEnd, f + chunkFrames) });
  }

  let cursor = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    const page = await openPage();
    while (cursor < jobs.length) {
      const job = jobs[cursor++];
      const outMp4 = path.join(outDir, `seg-${String(job.idx).padStart(3, '0')}.mp4`);
      const ff = spawn('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(fps), '-i', 'pipe:0',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
        outMp4,
      ]);
      for (let fr = job.from; fr < job.to; fr++) {
        const b64 = await page.evaluate(n => window.__grabJpg(n), fr);
        const ok = ff.stdin.write(Buffer.from(b64, 'base64'));
        if (!ok) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end();
      await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
      console.log(`${job.from}-${job.to} / ${fEnd} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    }
    await page.close();
  }));
  console.log(`Rendered ${jobs.length} Three.js 3D segments -> ${outDir}`);
}

await browser.close();
server.close();
