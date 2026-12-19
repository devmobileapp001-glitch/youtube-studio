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
 const id=forms.findIndex(f=>f.solo),l=forms[id].leaps[0]
 if(process.argv.includes('--film')){
  for(let i=0;i<135;i++){
   const data=await p.evaluate(args=>groundShot(...args),[id,Math.min(i/60,forms[id].duration),1.57])
   fs.writeFileSync('/tmp/hookfilm-'+String(i).padStart(3,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
  }
  return
 }
 let i=0
 for(const u of [-.19,0,.205,.33,.445,.562,.61,.656,.69,.754,.836,1,1.21,1.52,.656]){
 const data=await p.evaluate(args=>groundShot(...args),[id,l.start+u*(l.end-l.start),i===14?.16:1.27])
 fs.writeFileSync('/tmp/tk01-'+String(i++).padStart(2,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 await p.click('#a7');await p.click('#peak');await p.screenshot({path:'hook.jpg'})
 await p.click('#KF02');await p.click('#a36');await p.click('#peak');console.log(await p.innerText('#title'))
 }finally{await b.close()}
})()
