const { chromium } = require('../../.toon-tools/node_modules/playwright')
const fs = require('node:fs'), path = require('node:path')
const mapsDir = path.resolve(__dirname)
const kitDir = path.resolve(__dirname, '../toon-world-kit')

;(async () => {
 const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
 })
 let errs = 0
 try {
  const page = await browser.newPage({ viewport: { width: 1070, height: 560 } })
  page.on('pageerror', e => { errs++; console.error('PAGEERROR:', e.message) })
  page.on('console', m => { if (m.type() === 'error') { errs++; console.error('CONSOLE ERR:', m.text()) } })

  // 1. Capture all 13 borderless card thumbnails for WorldStudio maps!
  const maps = JSON.parse(fs.readFileSync(path.join(mapsDir, 'maps.json'), 'utf8'))
  const cardsDir = path.join(mapsDir, 'cards')
  fs.mkdirSync(cardsDir, { recursive: true })
  await page.goto('file://' + path.join(mapsDir, 'WorldStudio.html?embed=1'))
  await page.waitForTimeout(350)
  for (const m of maps) {
   const timeOfDay = m.id === 'map-grand-bridge' ? 'sunset' : 'day'
   const data = await page.evaluate(opts => window.captureMapView(opts), {
    id: m.id, camIndex: 0, timeOfDay, leads: true, time: 1.8, card: true,
   })
   fs.writeFileSync(path.join(cardsDir, m.id + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
   console.log('Map card:', m.id + '.jpg')
  }

  // 2. Refresh V4 wide-foliage tree & bush cards in toon-world-kit/cards/
  await page.setViewportSize({ width: 1070, height: 530 })
  await page.goto('file://' + path.join(kitDir, 'Studio.html?embed=1'))
  await page.waitForTimeout(300)
  const v4Nature = ['oak-tree', 'pine-tree', 'sakura-tree', 'maple-tree', 'willow-tree', 'bush']
  for (const id of v4Nature) {
   const data = await page.evaluate(cid => window.captureView({ id: cid, time: 1.3, card: true }), id)
   fs.writeFileSync(path.join(kitDir, 'cards', id + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
   console.log('Kit card refreshed:', id + '.jpg')
  }
  console.log('DONE CARDS! Errors:', errs)
  if (errs) process.exitCode = 1
 } finally {
  await browser.close()
 }
})()
