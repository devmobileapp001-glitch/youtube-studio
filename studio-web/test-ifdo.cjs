const {chromium}=require('../ThreeJS/node_modules/playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:910}})
 page.setDefaultTimeout(10000)
 page.on('pageerror',e=>console.log(e.message))
 page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 await page.goto('http://127.0.0.1:4178/#sets')
 await page.waitForSelector('.card')
 console.log('scenes',await page.locator('.card').count())
 await page.waitForTimeout(750)
 await page.screenshot({path:'/tmp/frame23.jpg'})
 await page.locator('[data-act=modelFilter][data-id="Three.js"]').click()
 const n=await page.locator('article').count()
 if(n!==16)throw Error('Missing scenes')
 for(let i=0;i<n;i++){
  await page.locator('article').nth(i).click()
  const f=page.frameLocator('iframe')
  await f.locator('canvas').waitFor()
  await f.locator('#reset').click()
  if(!i)await page.screenshot({path:'/tmp/frame24.jpg'})
  await page.locator('dialog [data-act=close]').first().click()
 }
 await page.locator('[data-act=nav][data-id=models]').first().click()
 const c=await page.locator('article').count()
 console.log('models',c)
 if(c!==23)throw Error('Missing models')
 await page.waitForTimeout(700)
 await page.screenshot({path:'/tmp/frame25.jpg'})
 for(const name of ['Kai','Brute','Vexar','June','Alien']){
  await page.locator('article').filter({hasText:name}).first().click()
  await page.waitForFunction(()=>+document.querySelector('#timeline3')?.value>.02)
  await page.click('#player')
  if(name==='Kai')await page.screenshot({path:'/tmp/frame26.jpg'})
  await page.locator('dialog [data-act=close]').first().click()
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
