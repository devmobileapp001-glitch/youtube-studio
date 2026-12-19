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
 const jump=forms[1].leaps[1]
 let i=0
 for(const [id,time,az] of [
 ...[0,.18,.34,.49,.604,.81,1].map(u=>[1,jump.start+u*(jump.end-jump.start),1.2]),
 ...forms[1].leaps.map(l=>[1,l.peak,1.13]),
 ...[3,4,6,11,14,20,22,23,33].map(n=>[4,forms[4].actions[n-1].peak,.38]),
 ...[1,4,5,7,9,13,15,18,26,30].map(n=>[5,forms[5].actions[n-1].peak,.54])
 ]){
 const data=await p.evaluate(args=>groundShot(...args),[id,time,az])
 fs.writeFileSync('/tmp/ifk-style-'+String(i++).padStart(2,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await b.close()}
})()
