// Render a frame-aligned range through the project Canvas and WebCodecs.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, writeFile, stat, unlink } from 'node:fs/promises';
import { dirname, resolve, extname, join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { once } from 'node:events';

// Usage: node render.mjs <film-dir rel. to channels/pantheonif> <qa|still|video> <out> [start end] [times...]
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const filmDir = process.argv[2].replace(/^\/+|\/+$/g, '');
const pageUrl = `/${filmDir}/__render.html`;
const mode = process.argv[3] ?? 'still';
const out = resolve(process.argv[4] ?? '/tmp/drama2d-render');
const { duration: filmDuration } = JSON.parse(await (await import('node:fs/promises')).readFile(resolve(root, filmDir, 'film.json'), 'utf8'));
const duration = Number(process.env.DURATION ?? filmDuration);
const speed = Number(process.env.SPEED ?? 1);
const fps = 30;
const clipStart = Number(process.argv[5] ?? 0);
const clipEnd = Number(process.argv[6] ?? duration);
if (!(0 <= clipStart && clipStart < clipEnd && clipEnd <= duration)) {
  throw new RangeError('Expected start and end seconds within the film');
}
const width = Number(process.env.FRAME_WIDTH ?? 1920);
const height = Math.round(width * 9 / 16);
const codec = 'avc1.64002a';
const bitrate = 14000000;
const source = process.env.PLAYWRIGHT_MODULE ?? join(homedir(), 'lemo-opuscar/node_modules/playwright-core/index.mjs');
const { chromium } = await import(pathToFileURL(source));
const chrome = process.env.PLAYWRIGHT_CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const html = `<!doctype html><meta charset="utf-8"><title>drama2d</title>
<canvas width="${width}" height="${height}"></canvas>
<script type="module">
  import * as F from './film.mjs';
  const draw = F.draw;
  window.audit = F.audit ?? (() => ({ errors: [], frames: 0 }));
  const canvas = document.querySelector('canvas');
  window.paint = frame => draw(canvas, frame * ${speed} / ${fps});
  window.capture = frame => {
    window.paint(frame);
    return canvas.toDataURL('image/png').split(',')[1];
  };
  let encoder, packets, lastError;
  window.openEncoder = async () => {
    const config = {
      codec: '${codec}', avc: { format: 'annexb' },
      width: canvas.width, height: canvas.height, framerate: ${fps},
      bitrate: ${bitrate}, bitrateMode: 'variable',
      hardwareAcceleration: 'prefer-hardware', latencyMode: 'realtime',
    };
    if (!(await VideoEncoder.isConfigSupported(config)).supported)
      throw new Error('H.264 WebCodecs unavailable');
    packets = []; lastError = null;
    encoder = new VideoEncoder({
      output(chunk) {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        packets.push(data.toBase64());
      },
      error(err) { lastError = err; },
    });
    encoder.configure(config);
  };
  window.encodeFrames = async (start, end, origin, complete) => {
    for (let n = start; n < end; n++) {
      window.paint(n);
      const offset = n - origin;
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(offset * 1000000 / ${fps}),
        duration: Math.round(1000000 / ${fps}),
      });
      encoder.encode(frame, { keyFrame: offset % (${fps} * 2) === 0 });
      frame.close();
      if (encoder.encodeQueueSize > 6) {
        await new Promise(r => encoder.addEventListener('dequeue', r, { once: true }));
      }
      if (lastError) throw lastError;
    }
    if (complete) { await encoder.flush(); encoder.close(); }
    if (lastError) throw lastError;
    return packets.splice(0);
  };
</script>`;

await mkdir(out, { recursive: true });
const server = createServer(async (req, res) => {
  if (req.url === pageUrl) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
    return;
  }
  const path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!path.startsWith(root + '/')) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(path)).isFile()) { res.writeHead(404).end(); return; }
    const type = { '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' }[extname(path)] ?? 'text/javascript';
    res.writeHead(200, { 'Content-Type': type });
    createReadStream(path).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

let browser;
try {
  browser = await chromium.launch({
    executablePath: chrome,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'],
  });
  async function initPage() {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', e => process.stderr.write(e.stack + '\n'));
    await page.goto(`http://127.0.0.1:${server.address().port}${pageUrl}`);
    await page.waitForFunction(() => typeof window.capture === 'function', { timeout: 15000 });
    return page;
  }

  if (mode === 'qa' || mode === 'still') {
    const page = await initPage();
    const review = mode === 'qa' ? await page.evaluate(([start,end]) => window.audit(start,end), [clipStart,clipEnd]) : { errors: [], frames: 0 };
    if (mode === 'qa') await writeFile(join(out,'audit.json'),JSON.stringify(review,null,2)+'\n');
    const picks = process.argv.slice(7).map(Number);
    if (!picks.length) throw new Error('QA requires frame times after start and end');
    for (const seconds of picks) {
      if (!(seconds >= clipStart && seconds < clipEnd)) throw new RangeError(`QA time outside range: ${seconds}`);
      const b64 = await page.evaluate(f => window.capture(f), Math.round(seconds * fps));
      await writeFile(join(out, `${seconds.toFixed(3)}.png`), Buffer.from(b64, 'base64'));
    }
    console.log(`Collision audit: ${review.errors.length} findings in ${review.frames} frames`);
    console.log(`QA captured ${picks.length} frames -> ${out}`);
  } else {
    const firstFrame = Math.round(clipStart / speed * fps);
    const totalFrames = Math.round(clipEnd / speed * fps);
    const workers = Math.max(1, Number(process.env.WORKERS ?? 5));
    const segLen = 600;
    const segs = [];
    for (let s = firstFrame; s < totalFrames; s += segLen) segs.push([s, Math.min(totalFrames, s + segLen)]);
    let next = 0;
    async function runWorker() {
      const page = await initPage();
      while (next < segs.length) {
        const idx = next++;
        const [start, end] = segs[idx];
        const rawPath = join(out, `seg-${String(idx).padStart(3, '0')}.h264`);
        const mp4Path = join(out, `seg-${String(idx).padStart(3, '0')}.mp4`);
        await page.evaluate(() => window.openEncoder());
        const ws = createWriteStream(rawPath);
        for (let f = start; f < end; f += 60) {
          const stop = Math.min(end, f + 60);
          const chunks = await page.evaluate(([a, b, o, done]) => window.encodeFrames(a, b, o, done), [f, stop, start, stop === end]);
          for (const b64 of chunks) ws.write(Buffer.from(b64, 'base64'));
        }
        await new Promise(r => ws.end(r));
        await new Promise((res, rej) => {
          const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-r', String(fps), '-i', rawPath, '-c:v', 'copy', mp4Path]);
          ff.on('exit', c => c === 0 ? res() : rej(new Error(`ffmpeg seg ${idx} failed (${c})`)));
        });
        await unlink(rawPath);
        console.log(`${start}-${end} / ${totalFrames}`);
      }
    }
    await Promise.all(Array.from({ length: Math.min(workers, segs.length) }, runWorker));
    const list = segs.map((_, i) => `file 'seg-${String(i).padStart(3, '0')}.mp4'`).join('\n') + '\n';
    await writeFile(join(out, 'concat.txt'), list);
    console.log(`Rendered ${segs.length} segments -> ${out}`);
  }
} finally {
  if (browser) await browser.close();
  server.close();
}
