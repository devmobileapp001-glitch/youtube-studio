// Fast Playwright + WebCodecs H.264 High / x264 Canvas renderer for Crush Succubus (1-minute preview).
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { dirname, resolve, extname, join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { once } from 'node:events';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const pageUrl = '/' + here.slice(root.length + 1).split('/').map(encodeURIComponent).join('/') + '/';
const mode = process.argv[2] ?? 'qa';
const out = resolve(process.argv[3] ?? '/tmp/crush-succubus-preview');
const timeline = JSON.parse(await readFile(resolve(here, 'timeline.json'), 'utf8'));
const fps = 30;
const width = Number(process.env.FRAME_WIDTH ?? 1920);
const height = Math.round(width * 9 / 16);
const codec = width > 1920 ? 'avc1.640033' : 'avc1.64002a';
const bitrate = width > 1920 ? 28000000 : 14000000;
const hardware = process.env.ENCODER !== 'x264';
const source = process.env.PLAYWRIGHT_MODULE ?? join(homedir(), 'lemo-opuscar/node_modules/playwright-core/index.mjs');
const { chromium } = await import(pathToFileURL(source));
const chrome = process.env.PLAYWRIGHT_CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const html = `<!doctype html><meta charset="utf-8"><title>Crush Succubus Preview</title>
<canvas width="${width}" height="${height}"></canvas>
<script type="module">
  import { draw } from './film.mjs';
  const canvas = document.querySelector('canvas');
  window.paint = frame => draw(canvas, frame / ${fps});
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
      throw new Error('H.264 WebCodecs unavailable; use ENCODER=x264');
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
  const path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!path.startsWith(root + '/')) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(path)).isFile()) { res.writeHead(404).end(); return; }
    const type = extname(path) === '.json' ? 'application/json' : 'text/javascript';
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

  if (mode === 'qa') {
    const page = await initPage();
    const spacingIssues = await page.evaluate(async () => {
      const { auditSpacing } = await import('./film.mjs');
      return auditSpacing();
    });
    console.log(`3D Spacing Audit: ${spacingIssues.length} issues` + (spacingIssues.length ? '\n  ' + spacingIssues.join('\n  ') : ' (CLEAN!)'));
    // Capture 10 key moments across the 1-minute preview for thorough visual QA
    const qaTimes = [
      ['01-gate-wide', 3.0],
      ['02-gate-cleo', 6.5],
      ['03-hallway-drop', 17.5],
      ['04-court-bonk', 26.15],
      ['05-court-ko-hearts', 28.5],
      ['06-cafe-tray', 36.8],
      ['07-cafe-teacher', 40.0],
      ['08-cafe-janitor', 44.0],
      ['08b-library-duo', 52.6],
      ['09-library-cleo-smile', 54.8],
      ['10-library-bo-blush', 58.6],
    ];
    for (const [label, sec] of qaTimes) {
      const png = await page.evaluate(f => window.capture(f), Math.round(sec * fps));
      await writeFile(join(out, `${label}.png`), Buffer.from(png, 'base64'));
    }
    console.log(`QA captured ${qaTimes.length} frames -> ${out}`);
  } else {
    const first = Number(process.env.FIRST_FRAME ?? 0);
    const end = Number(process.env.END_FRAME ?? Math.round(timeline.total * fps));
    const count = Number(process.env.WORKERS ?? 4);
    const segment = Number(process.env.SEGMENT_FRAMES ?? 450);
    const parts = [];
    for (let start = first; start < end; start += segment) {
      parts.push({ start, end: Math.min(end, start + segment), file: join(out, `part-${String(start).padStart(6, '0')}.mp4`) });
    }
    let next = 0;
    await Promise.all(Array.from({ length: count }, async () => {
      const page = await initPage();
      for (;;) {
        const part = parts[next++];
        if (!part) break;
        if (hardware) {
          await page.evaluate(() => window.openEncoder());
          const stream = createWriteStream(part.file + '.h264');
          const closed = once(stream, 'close');
          for (let frame = part.start; frame < part.end; frame += 30) {
            const until = Math.min(frame + 30, part.end);
            const packets = await page.evaluate(args => window.encodeFrames(...args),
              [frame, until, part.start, until === part.end]);
            for (const pkt of packets) if (!stream.write(Buffer.from(pkt, 'base64'))) await once(stream, 'drain');
          }
          stream.end();
          await closed;
          const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-r', String(fps),
            '-i', part.file + '.h264', '-c', 'copy', '-video_track_timescale', '30000', part.file], { stdio: 'inherit' });
          const [code] = await once(ff, 'exit');
          if (code) throw new Error(`H.264 remux failed in segment ${part.start}: ${code}`);
        } else {
          const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
            '-framerate', String(fps), '-vcodec', 'png', '-i', 'pipe:0', '-an', '-c:v', 'libx264',
            '-crf', '14', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-threads', '2', part.file],
          { stdio: ['pipe', 'inherit', 'inherit'] });
          const finished = once(ff, 'exit');
          for (let s = part.start; s < part.end; s += 4) {
            const frames = await page.evaluate(([a, b]) => Array.from({ length: b - a }, (_, n) => window.capture(a + n)),
              [s, Math.min(part.end, s + 4)]);
            for (const f of frames) if (!ff.stdin.write(Buffer.from(f, 'base64'))) await once(ff.stdin, 'drain');
          }
          ff.stdin.end();
          const [code] = await finished;
          if (code) throw new Error(`FFmpeg failed in segment ${part.start}: ${code}`);
        }
        console.log(`${part.start}-${part.end} / ${end}`);
      }
      await page.close();
    }));
    await writeFile(join(out, 'concat.txt'), parts.map(p => `file '${p.file.replaceAll("'", "'\\''")}'`).join('\n') + '\n');
    console.log(`Rendered ${parts.length} segments -> ${out}`);
  }
} finally {
  if (browser) await browser.close();
  server.close();
}
