const { chromium } = require('../../.toon-tools/node_modules/playwright')
const fs = require('node:fs'), path = require('node:path')
const dir = path.resolve(__dirname)
const prevDir = path.join(dir, 'previews')
fs.mkdirSync(prevDir, { recursive: true })

;(async () => {
 const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
 })
 const errors = []
 try {
  const p = await b.newPage({ viewport: { width: 1360, height: 800 } })
  p.on('pageerror', e => { console.error('PAGEERROR:', e.message); errors.push(e.message) })
  p.on('console', msg => { if (msg.type() === 'error') { console.error('CONSOLE ERR:', msg.text()); errors.push(msg.text()) } })
  await p.goto('file://' + path.join(dir, 'WorldStudio.html'))
  await p.waitForTimeout(450)

  const shots = [
   ['foliage-forest-wide.jpg', { id: 'map-forest-mountain', camIndex: 0, leads: true, time: 1.5, timeOfDay: 'day' }],
   ['foliage-forest-close.jpg', { id: 'map-forest-mountain', az: 0.42, el: 0.16, dist: 34, target: [-18, 6.5, 10], leads: true, time: 1.5, timeOfDay: 'day' }],
   ['foliage-ny-park.jpg', { id: 'map-newyork', camIndex: 4, leads: true, time: 2.0, timeOfDay: 'day' }],
   ['foliage-london-street.jpg', { id: 'map-london', camIndex: 1, leads: true, time: 2.0, timeOfDay: 'day' }],
   ['foliage-river.jpg', { id: 'map-great-river', camIndex: 0, leads: true, time: 1.8, timeOfDay: 'day' }],
  ]
  for (const [file, opts] of shots) {
   const stats = await p.evaluate(o => window.captureMapView(o), opts)
   await p.waitForTimeout(160)
   await p.screenshot({ path: path.join(prevDir, file), type: 'jpeg', quality: 92 })
   console.log('Shot:', file, JSON.stringify(stats))
  }

  // Also verify Hero Oak & Maple trees in Studio.html!
  await p.goto('file://' + path.resolve(dir, '../toon-world-kit/Studio.html'))
  await p.waitForTimeout(400)
  await p.evaluate(() => window.captureView({ id: 'oak-tree', leads: true, az: 0.45, el: 0.22, dist: 12.8, time: 1.0 }))
  await p.waitForTimeout(140)
  await p.screenshot({ path: path.join(prevDir, 'foliage-hero-oak.jpg'), type: 'jpeg', quality: 92 })
  await p.evaluate(() => window.captureView({ id: 'maple-tree', leads: true, az: 0.45, el: 0.22, dist: 12.8, time: 1.0 }))
  await p.waitForTimeout(140)
  await p.screenshot({ path: path.join(prevDir, 'foliage-hero-maple.jpg'), type: 'jpeg', quality: 92 })

  if (errors.length) { console.error('ERRORS:', errors.length); process.exitCode = 1 }
  else console.log('ALL 7 FOLIAGE VERIFICATION SHOTS CAPTURED WITH ZERO ERRORS!')
 } finally { await b.close() }
})()
