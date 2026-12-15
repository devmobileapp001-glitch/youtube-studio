const {chromium}=require('../ThreeJS/node_modules/playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await browser.newPage({viewport:{width:1410,height:930}})
p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,110))})
p.setDefaultTimeout(12000)
await p.goto('http://127.0.0.1:4178')
await p.waitForSelector('article')
const shot=async n=>{await p.waitForTimeout(550);await p.screenshot({path:'/tmp/frame'+n+'.jpg',quality:86})}
await shot(1)
const click=async a=>p.locator('[data-act="'+a+'"]').first().click(),nav=async k=>p.locator('[data-act=nav][data-id="'+k+'"]').first().click()
await click('detail');await click('animate');await shot(2);await click('close')
await p.setViewportSize({width:390,height:840});await shot(3)
await p.setViewportSize({width:1410,height:930})
await nav('films');await shot(4);await click('detail');await shot(5);await click('close')
await nav('channels');await p.locator('[data-act=choose][data-id="pantheonif"]').click()
await p.waitForSelector('article');await nav('publish');await shot(6)
await nav('scripts');await click('detail');await p.waitForSelector('#text');await shot(7)
if(process.argv.includes('--model')){
await p.waitForSelector('#text')
await click('close')
await nav('channels');await p.locator('[data-act=choose][data-id="If Kungfu"]').click()
await p.waitForSelector('article')
await p.locator('[data-act=tool][data-id=blender]').click()
await p.fill('#jobName','Đình trên núi · Blender')
await click('run')
await p.waitForSelector('[data-act=model]',{timeout:35000})
await click('model')
await p.waitForSelector('dialog img')
await shot(8)

}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
