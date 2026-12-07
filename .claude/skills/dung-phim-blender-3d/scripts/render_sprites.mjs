#!/usr/bin/env node
// render_sprites.mjs — Ultra-fast multi-worker 2.5D PantheonIF sprite renderer
// Defaults: WebP (alpha, 5x smaller & 3x faster than PNG), step=2 ("animate on 2s" 12fps anime on 24fps 3D camera), 6 workers!
// Usage:
//   node render_sprites.mjs --project channels/pantheonif/videos/<proj> [--frames 35,180,465] [--workers 6] [--step 2] [--format webp]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/Users/user/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');

const args = process.argv.slice(2);
const getArg = (flag, def = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};

const projectArg = getArg('--project');
if (!projectArg) {
  console.error('Missing --project <dir>');
  process.exit(1);
}
const framesArg = getArg('--frames');
const rangeArg = getArg('--range'); // optional "start,end"
const workers = Math.max(1, Math.min(8, Number(getArg('--workers', '6'))));
const step = framesArg ? 1 : Math.max(1, Number(getArg('--step', '1')));
const scale = Math.max(1, Math.min(3, Number(getArg('--scale', '2')))); // 2 = 1280x1280 HiDPI crisp characters!
const fmt = (getArg('--format', 'webp') || 'webp').toLowerCase(); // 'webp' | 'png'
const mimeOut = fmt === 'png' ? 'image/png' : 'image/webp';
const extOut = fmt === 'png' ? 'png' : 'webp';

const PROJ_DIR = path.resolve(projectArg);
const CHANNEL_ROOT = path.resolve(PROJ_DIR, '../..');
const BUILD = path.join(PROJ_DIR, 'build');
const SPRITE_ROOT = path.join(BUILD, 'sprites');
const plan = JSON.parse(fs.readFileSync(path.join(BUILD, 'scene_plan.json'), 'utf8'));

const charIds = Object.keys(plan.frames[0].chars);
const charsSceneSrc = fs.readFileSync(path.join(PROJ_DIR, 'chars_scene.mjs'), 'utf8');
for (const m of charsSceneSrc.matchAll(/\b(crowd_\d+)\s*:/g)) {
  if (!charIds.includes(m[1])) charIds.push(m[1]);
}
for (const cid of charIds) fs.mkdirSync(path.join(SPRITE_ROOT, cid), { recursive: true });

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
};

const relProj = path.relative(CHANNEL_ROOT, PROJ_DIR).split(path.sep).join('/');
const canvasPx = Math.round(640 * scale);
const RUNNER_HTML = `<!doctype html><html><head><meta charset="utf-8"></head><body>
<canvas id="out" width="${canvasPx}" height="${canvasPx}"></canvas>
<canvas id="layer" width="${canvasPx}" height="${canvasPx}"></canvas>
<script type="module">
import { renderCharacterSprite } from '/${relProj}/chars_scene.mjs';
const outC = document.getElementById('out'), outCtx = outC.getContext('2d');
const layerC = document.getElementById('layer'), layerCtx = layerC.getContext('2d');
const S = ${scale};
window.renderChunk = async (frames, cids, mime) => {
  let done = 0;
  for (const fd of frames) {
    for (const cid of cids) {
      outCtx.setTransform(1, 0, 0, 1, 0, 0);
      layerCtx.setTransform(S, 0, 0, S, 0, 0);
      renderCharacterSprite(outCtx, layerC, layerCtx, cid, fd);
      const blob = await new Promise(r => outC.toBlob(r, mime, 0.98));
      const buf = await blob.arrayBuffer();
      await fetch('/save?char=' + cid + '&f=' + fd.f, { method: 'POST', body: buf });
      done++;
    }
  }
  return done;
};
</script></body></html>`;

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname === '/__runner.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(RUNNER_HTML);
    return;
  }
  if (req.method === 'POST' && u.pathname === '/save') {
    const cid = u.searchParams.get('char');
    const f = Number(u.searchParams.get('f'));
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const dst = path.join(SPRITE_ROOT, cid, `f_${String(f).padStart(4, '0')}.${extOut}`);
      fs.writeFileSync(dst, Buffer.concat(chunks));
      // For step > 1 ("animate on 2s"), zero-copy hardlink held frames so Blender sequence reads seamlessly!
      if (step > 1) {
        for (let k = 1; k < step && f + k < plan.totalFrames; k++) {
          const dup = path.join(SPRITE_ROOT, cid, `f_${String(f + k).padStart(4, '0')}.${extOut}`);
          try { if (fs.existsSync(dup)) fs.unlinkSync(dup); } catch {}
          fs.linkSync(dst, dup);
        }
      }
      res.writeHead(200); res.end('ok');
    });
    return;
  }
  const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  const fp = path.join(CHANNEL_ROOT, rel);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/__runner.html`;

let pool = plan.frames;
if (rangeArg && rangeArg.includes(',')) {
  const [rs, re] = rangeArg.split(',').map(Number);
  pool = pool.filter(fd => fd.f >= rs && fd.f <= re);
}
const targetFrames = framesArg
  ? pool.filter(fd => new Set(framesArg.split(',').map(Number)).has(fd.f))
  : pool.filter(fd => fd.f % step === 0);

const effectiveWorkers = Math.min(workers, Math.max(1, targetFrames.length));
const buckets = Array.from({ length: effectiveWorkers }, () => []);
targetFrames.forEach((fd, idx) => buckets[idx % effectiveWorkers].push(fd));

const t0 = Date.now();
console.log(`Rendering ${targetFrames.length} key frames (step=${step}, ${fmt}) x ${charIds.length} chars via ${effectiveWorkers} workers...`);

const browser = await chromium.launch({ headless: true });
const counts = await Promise.all(buckets.map(async (chunk) => {
  const page = await browser.newPage({ viewport: { width: 680, height: 680 } });
  page.on('pageerror', e => { console.error('PAGE ERROR:', e); process.exit(1); });
  await page.goto(url, { waitUntil: 'networkidle' });
  const c = await page.evaluate(({ frames, cids, mime }) => window.renderChunk(frames, cids, mime), {
    frames: chunk, cids: charIds, mime: mimeOut,
  });
  await page.close();
  return c;
}));

const total = counts.reduce((a, b) => a + b, 0);
console.log(`Done ${total} rendered sprites (covering ${plan.totalFrames * charIds.length} frames) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

await browser.close();
server.close();
