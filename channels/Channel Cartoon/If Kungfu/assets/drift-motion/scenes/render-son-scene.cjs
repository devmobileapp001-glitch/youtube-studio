const { chromium } = require('../../../.toon-tools/node_modules/playwright')
const fs = require('node:fs'), path = require('node:path'), os = require('node:os')
const { execFileSync } = require('node:child_process')

const here = __dirname
const scene = 'file://' + path.join(here, 'moonlit-courtyard.html') + '?cinema#DP003'
const outDir = path.resolve(here, '../../../videos/son-moonlit-courtyard')
const framesDir = path.join(os.tmpdir(), 'son-moonlit-courtyard-' + process.pid)
const fps = 30

const segments = [
  { id: 'DP003', duration: 1.88, camera: [0.20, 0.10, 1.35] },
  { id: 'DP092', duration: 3.51, camera: [0.78, 0.18, 1.35] },
  { id: 'DP058', duration: 1.36, camera: [1.15, 0.10, 1.25] },
  { id: 'DP126', duration: 0.98, camera: [0.45, 0.08, 1.20] },
  { id: 'DP001', duration: 3.54, camera: [0.90, 0.15, 1.40] },
]
const total = segments.reduce((n, s) => n + s.duration, 0)
const frameCount = Math.ceil(total * fps)

;(async () => {
  fs.mkdirSync(framesDir, { recursive: true })
  const browser = await chromium.launch({
    executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',
    args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    page.on('pageerror', e => console.error('PAGEERROR', e.message))
    await page.goto(scene)
    await page.waitForFunction(() => window.renderInfo !== undefined, null, { timeout: 10000 })

    let current = null
    for (let frame = 0; frame < frameCount; frame++) {
      const time = Math.min(frame / fps, total - 0.001)
      let acc = 0, seg = segments[segments.length - 1], local = 0
      for (const s of segments) {
        if (time < acc + s.duration) { seg = s; local = time - acc; break }
        acc += s.duration
      }
      const data = await page.evaluate(({ id, t, cam, change }) => {
        if (change) { window.setMotion(id); window.setCamera(...cam) }
        window.setTime(t)
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.86).split(',')[1]
      }, { id: seg.id, t: local, cam: seg.camera, change: current !== seg.id })
      fs.writeFileSync(path.join(framesDir, String(frame).padStart(4, '0') + '.jpg'), Buffer.from(data, 'base64'))
      current = seg.id
      if (frame % 60 === 0) process.stdout.write(`frame ${frame}/${frameCount}\r`)
    }
    console.log('')

    fs.mkdirSync(outDir, { recursive: true })
    const music = path.resolve(here, '../../../videos/camera-3d/Mix.wav')
    const final = path.join(outDir, 'son-moonlit-courtyard.mp4')
    execFileSync('ffmpeg', [
      '-nostdin', '-loglevel', 'error', '-y',
      '-framerate', String(fps), '-i', path.join(framesDir, '%04d.jpg'), '-i', music,
      '-filter_complex', `[1:a]atrim=0:${total.toFixed(3)},asetpts=PTS-STARTPTS,volume=0.90,afade=t=in:st=0:d=0.5,afade=t=out:st=${(total - 1).toFixed(3)}:d=1[a]`,
      '-map', '0:v:0', '-map', '[a]',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final,
    ], { stdio: 'inherit' })
    console.log('WROTE', final)
  } finally {
    await browser.close()
    fs.rmSync(framesDir, { recursive: true, force: true })
  }
})().catch(e => { console.error(e); process.exit(1) })
