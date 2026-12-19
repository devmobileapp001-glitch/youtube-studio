const {chromium}=require('../../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:820}})
 p.on('pageerror',e=>console.log(e.message.slice(0,150)))
 const url='file://'+process.cwd()+'/Studio.html'
 p.setDefaultTimeout(4500)
 await p.goto(url+'?qa')
 const {forms}=await import('./sequence.mjs')
 for(const [i,m] of forms.slice(10).entries()){
 const time=m.flight?m.flight.start+.43*(m.flight.end-m.flight.start):m.keys[i<8?2:i===13?5:3].t
 const data=await p.evaluate(([id,time,az])=>groundShot(id,time,az),[i+10,time,i===9||i===10?.34:1.23])
 fs.writeFileSync('/tmp/rx-'+String(i).padStart(2,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 for(const [i,time] of [.28,.39,.52,.72,.94,1.16,1.31,1.4,1.72,2.15,2.65,2.88,3.12,3.59,4.45].entries()){
 const data=await p.evaluate(t=>groundShot(25,t,1.48),time)
 fs.writeFileSync('/tmp/rx-'+String(i+20)+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 await p.click('#RX16');await p.click('#a4');await p.click('#peak');await p.screenshot({path:'reactions.jpg'})
 for(const mode of ['0','1','2','3','4']){await p.selectOption('#mode',mode);console.log(await p.innerText('#name'))}
 }finally{await b.close()}
})()
