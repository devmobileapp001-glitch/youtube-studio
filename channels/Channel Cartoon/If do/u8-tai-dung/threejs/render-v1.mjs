// node render.mjs video <out.mp4> [giây]   |   node render.mjs stills <thư mục> t1 t2 ...
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('/Users/user/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');
const ROOT = '/Users/user';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const FPS = 30;
const [mode = 'video', out = path.join(HERE, 'u8-shot-cong-threejs-v1.mp4'), ...rest] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}${path.relative(ROOT, HERE).replace(/^/, '/')}/index.html?shot=${process.env.SHOT || 'cong'}${process.env.DBG ? '&dbg=1' : ''}`;

const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
page.on('pageerror', e => { console.error('PAGE ERROR:', e); process.exit(1); });
page.on('console', m => m.type() === 'error' && console.error('console:', m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__ready === true);
const el = await page.$('#wrap');

if (mode === 'stills') {
  fs.mkdirSync(out, { recursive: true });
  for (const t of rest.map(Number)) {
    await page.evaluate(f => window.renderFrame(f, 30), Math.round(t * FPS));
    fs.writeFileSync(path.join(out, `t${t}.jpg`), await el.screenshot({ type: 'jpeg', quality: 90 }));
  }
} else {
  const dur = Number(rest[0] || 4.6), total = Math.round(dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-tune', 'animation', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let f = 0; f < total; f++) {
    await page.evaluate(fr => window.renderFrame(fr, 30), f);
    const buf = await el.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
}
await browser.close(); server.close();
console.log('DONE', out);
