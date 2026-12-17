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
  await p.waitForTimeout(500)

  const shots = [
   ['01-newyork.jpg', { id: 'map-newyork', camIndex: 0, leads: true, time: 2.2, timeOfDay: 'day' }],
   ['01-newyork-far.jpg', { id: 'map-newyork', camIndex: 2, leads: true, time: 2.2, timeOfDay: 'sunset' }],
   ['01-newyork-night.jpg', { id: 'map-newyork', camIndex: 1, leads: true, time: 2.2, timeOfDay: 'night' }],
   ['02-london.jpg', { id: 'map-london', camIndex: 0, leads: true, time: 2.0, timeOfDay: 'day' }],
   ['02-london-eye.jpg', { id: 'map-london', camIndex: 2, leads: true, time: 2.0, timeOfDay: 'sunset' }],
   ['03-forest-mountain.jpg', { id: 'map-forest-mountain', camIndex: 0, leads: true, time: 1.5, timeOfDay: 'day' }],
   ['03-forest-lake.jpg', { id: 'map-forest-mountain', camIndex: 2, leads: true, time: 1.5, timeOfDay: 'day' }],
   ['04-coastal-beach.jpg', { id: 'map-coastal-beach', camIndex: 0, leads: true, time: 1.8, timeOfDay: 'day' }],
   ['04-coastal-village.jpg', { id: 'map-coastal-beach', camIndex: 3, leads: true, time: 1.8, timeOfDay: 'day' }],
   ['05-rocky-canyon.jpg', { id: 'map-rocky-canyon', camIndex: 0, leads: true, time: 1.4, timeOfDay: 'day' }],
   ['06-desert-oasis.jpg', { id: 'map-desert-oasis', camIndex: 0, leads: true, time: 1.6, timeOfDay: 'day' }],
   ['06-desert-camp.jpg', { id: 'map-desert-oasis', camIndex: 1, leads: true, time: 1.6, timeOfDay: 'day' }],
   ['07-grand-bridge.jpg', { id: 'map-grand-bridge', camIndex: 0, leads: true, time: 2.4, timeOfDay: 'sunset' }],
   ['07-grand-bridge-city.jpg', { id: 'map-grand-bridge', camIndex: 3, leads: true, time: 2.4, timeOfDay: 'day' }],
   ['08-great-river.jpg', { id: 'map-great-river', camIndex: 0, leads: true, time: 1.8, timeOfDay: 'day' }],
   ['09-bedroom.jpg', { id: 'set-bedroom', camIndex: 0, leads: true, time: 1.0, timeOfDay: 'day' }],
   ['10-kitchen.jpg', { id: 'set-kitchen', camIndex: 0, leads: true, time: 1.2, timeOfDay: 'day' }],
   ['11-livingroom.jpg', { id: 'set-livingroom', camIndex: 0, leads: true, time: 1.0, timeOfDay: 'day' }],
   ['12-bathroom.jpg', { id: 'set-bathroom', camIndex: 0, leads: true, time: 1.2, timeOfDay: 'day' }],
   ['13-family-home.jpg', { id: 'map-family-home', camIndex: 1, leads: true, time: 1.0, timeOfDay: 'day' }],
  ]

  const report = []
  for (const [file, opts] of shots) {
   const stats = await p.evaluate(o => window.captureMapView(o), opts)
   await p.waitForTimeout(140)
   await p.screenshot({ path: path.join(prevDir, file), type: 'jpeg', quality: 90 })
   console.log('Shot:', file, JSON.stringify(stats))
   report.push({ file, id: opts.id, ...stats })
  }
  fs.writeFileSync(path.join(dir, 'stats.json'), JSON.stringify(report, null, 2))
  if (errors.length) {
   console.error('TOTAL ERRORS:', errors.length)
   process.exitCode = 1
  } else {
   console.log('ALL 20 V2 SHOTS CAPTURED WITH ZERO ERRORS!')
  }
 } finally { await b.close() }
})()
