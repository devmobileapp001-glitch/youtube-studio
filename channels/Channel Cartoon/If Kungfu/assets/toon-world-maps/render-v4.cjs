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
   ['01-newyork-liberty.jpg', { id: 'map-newyork', camIndex: 0, leads: true, time: 2.2, timeOfDay: 'day' }],
   ['01-liberty-closeup.jpg', { id: 'map-newyork', az: 0.42, el: 0.08, dist: 68, target: [-115, 86, 425], leads: false, time: 2.2, timeOfDay: 'day' }],
   ['02-london-postcard.jpg', { id: 'map-london', camIndex: 0, leads: true, time: 2.0, timeOfDay: 'day' }],
   ['02-london-street-detail.jpg', { id: 'map-london', camIndex: 1, leads: true, time: 2.0, timeOfDay: 'day' }],
   ['02-london-bigben.jpg', { id: 'map-london', camIndex: 2, leads: true, time: 2.0, timeOfDay: 'sunset' }],
   ['03-forest-mountain.jpg', { id: 'map-forest-mountain', camIndex: 0, leads: true, time: 1.5, timeOfDay: 'day' }],
  ]

  for (const [file, opts] of shots) {
   const stats = await p.evaluate(o => window.captureMapView(o), opts)
   await p.waitForTimeout(140)
   await p.screenshot({ path: path.join(prevDir, file), type: 'jpeg', quality: 92 })
   console.log('Shot:', file, JSON.stringify(stats))
  }
  if (errors.length) { console.error('ERRORS:', errors.length); process.exitCode = 1 }
  else console.log('ALL 6 V4 VERIFICATION SHOTS CAPTURED WITH ZERO ERRORS!')
 } finally { await b.close() }
})()
