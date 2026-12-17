const { chromium } = require('../../.toon-tools/node_modules/playwright')
const fs = require('node:fs'), path = require('node:path')
const dir = path.resolve(__dirname)
;(async () => {
 const b = await chromium.launch({ executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
 try {
  const p = await b.newPage({ viewport: { width: 1440, height: 860 } })
  p.on('pageerror', e => console.error('PAGEERROR:', e.message))
  await p.goto('file://' + path.join(dir, 'Studio.html'))
  await p.waitForTimeout(350)
  const shots = [
   ['city.jpg', { id: 'city-block', leads: true, az: .55, el: .52, dist: 110, time: 3.55 }],
   ['cat-nature.jpg', { category: 'nature', az: .45, el: .36, time: 1.2 }],
   ['cat-fx.jpg', { category: 'fx', az: .45, el: .34, time: .91 }],
   ['cat-furniture.jpg', { category: 'furniture', az: .45, el: .36, time: 0 }],
   ['cat-vehicles.jpg', { category: 'vehicles', az: .58, el: .34, time: 1.0 }],
   ['cat-buildings.jpg', { category: 'buildings', az: .46, el: .34, time: 1.2 }],
   ['cat-props.jpg', { category: 'props', az: .45, el: .34, time: 1.0 }],
   ['scale-check.jpg', { id: 'sedan-car', leads: true, az: .52, el: .20, dist: 14, time: .8 }],
   ['closeup-cabin.jpg', { id: 'wood-cabin', leads: true, az: .45, el: .22, dist: 17.5, time: 1.0 }],
   ['closeup-oak.jpg', { id: 'oak-tree', leads: true, az: .42, el: .20, dist: 14.5, time: 1.0 }],
   ['closeup-willow.jpg', { id: 'willow-tree', leads: true, az: .42, el: .20, dist: 13.8, time: 1.2 }],
   ['closeup-mountain.jpg', { id: 'mountain-range', leads: false, az: .28, el: .26, dist: 43, time: 0 }],
   ['closeup-flowers.jpg', { id: 'flower-bed', leads: false, az: .48, el: .34, dist: 4.2, time: .8 }],
   ['closeup-campfire.jpg', { id: 'campfire', leads: false, az: .48, el: .28, dist: 5.4, time: 1.3 }],
   ['closeup-pond.jpg', { id: 'water-pond', leads: false, az: .48, el: .62, dist: 10.4, time: 1.2 }],
   ['closeup-drop.jpg', { id: 'water-drop', leads: false, az: .48, el: .24, dist: 5.2, time: .92 }],
   ['closeup-bus.jpg',{id:'city-bus',az:.83,el:.19,time:.9}],
   ['closeup-sedan.jpg',{id:'sedan-car',az:.91,el:.19,time:.9}],
   ['closeup-bike.jpg',{id:'bicycle',az:.38,el:.18,time:.9}],
   ['closeup-moto.jpg',{id:'motorcycle',az:.55,el:.20,time:.9}],
   ['closeup-desk.jpg', { id: 'office-desk', leads: false, az: .56, el: .32, dist: 5.2, time: 0 }],
  ]
  for (const [file, opts] of shots) {
   if(process.argv.includes('--final')&&!['city.jpg','cat-nature.jpg','closeup-mountain.jpg'].includes(file))continue
   await p.evaluate(o => window.captureView(o), opts)
   await p.waitForTimeout(100)
   await p.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 92 })
  }
  await p.click('button[data-id="oak-tree"]')
  async function testWind(wind,time){
   return p.evaluate(({wind,time})=>{
    const input=document.getElementById('wind')
    input.value=wind;input.dispatchEvent(new Event('input'))
    return window.captureView({time})
   },{wind,time})
  }
  const still=await testWind(0,0)
  if(still!==await testWind(0,2)||still===await testWind(170,2))throw Error('Wind check failed')
  console.log('Wind slider OK')
  await p.setViewportSize({width:1070,height:530})
  const items=JSON.parse(fs.readFileSync(path.join(dir,'world.json')))
  fs.mkdirSync(path.join(dir,'cards'),{recursive:true})
  for(const item of items){
   const data=await p.evaluate(id=>window.captureView({id,time:id==='city-block'?3.55:id==='water-drop'?.93:1.3,card:true}),item.id)
   fs.writeFileSync(path.join(dir,'cards',item.id+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
  }
  console.log('Cards',items.length)
  console.log('Captured', shots.length, 'showcase images ->', dir)
 } finally { await b.close() }
})()
