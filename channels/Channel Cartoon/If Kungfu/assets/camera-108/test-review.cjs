const {chromium}=require('../../.toon-tools/node_modules/playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage()
p.setDefaultTimeout(5500)
p.on('pageerror',e=>console.log('error',e.message))
await p.goto(require('url').pathToFileURL(process.cwd()+'/Camera.html').href)
assert.equal(await p.locator('aside button').count(),108)
await p.click('#only');assert.equal(await p.locator('aside button').count(),90)
await p.fill('input','siet nam dam');await p.click('#F03')
await p.evaluate(()=>document.querySelector('video').muted=true)
await p.click('#play')
await p.waitForFunction(()=>document.querySelector('video').currentTime>8.95)
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);assert.equal(d.suggestedFilename(),'F03.json')
console.log(await p.locator('h2').innerText(),d.suggestedFilename(),JSON.parse(await require('fs').promises.readFile(await d.path())).id)
}finally{await b.close()}
})()
