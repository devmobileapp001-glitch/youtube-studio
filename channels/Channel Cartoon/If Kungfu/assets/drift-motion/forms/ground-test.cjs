const {chromium}=require('../../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:820}})
 p.on('pageerror',e=>console.log(e.message.slice(0,150)))
 const url='file://'+process.cwd()+'/Studio.html'
 p.setDefaultTimeout(4500)
 await p.goto(url+'?qa')
 let i=0
 for(const [id,times] of [[6,[0,1.5,2.41,3.27,4.1,7,13,20,23,25]],[7,[.6,1.2,1.59,2.06,2.59,3.35,4.1,6.42,10.95,11.7]],[8,[2.6,8]],[9,[.48,.99]]]){
 for(const time of times){
 const data=await p.evaluate(([id,time,az])=>groundShot(id,time,az),[id,time,id===6?(i===6?0:i===7?1.4:.64):i===17?.14:1.27])
 fs.writeFileSync('/tmp/ifk-ground-'+String(i++).padStart(2,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 }}
 await p.click('#EX01');await p.selectOption('#cam','0');await p.click('#a6');await p.click('#peak');await p.screenshot({path:'meditation.jpg'})
 await p.selectOption('#mode','0');console.log(await p.innerText('#tag'))
 await p.selectOption('#mode','1');await p.click('#EX02');await p.selectOption('#cam','1.57');await p.click('#a5');await p.click('#peak');console.log(await p.innerText('#tag'));await p.screenshot({path:'pushup.jpg'})
 }finally{await b.close()}
})()
