const {chromium}=require('../../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:820}})
 p.on('pageerror',e=>console.log(e.message.slice(0,150)))
 const url='file://'+process.cwd()+'/Studio.html'
 p.setDefaultTimeout(4500)
 await p.goto(url+'?qa#KF01')
 await p.waitForFunction(()=>typeof window.proof==='function')
 for(let i=1;i<=6;i++){
  await p.click('#KF0'+i);await p.click('#s3');await p.click('#peak')
  console.log(await p.innerText('#tag'),await p.innerText('#num'),await p.innerText('#time'))
  if(i===2)await p.screenshot({path:'preview.jpg'})
 }
 let n=0
 for(let id=0;id<6;id++)for(const i of [1,6,11,15,21,27,31,35]){
   const png=await p.evaluate(([id,i])=>proof(id,i,id===1?1.16:.84),[id,i])
   fs.writeFileSync('/tmp/ifk-form-'+String(n++).padStart(2,'0')+'.png',Buffer.from(png.split(',')[1],'base64'))
 }
 await p.goto(url+'#KF02')
 await p.waitForFunction(()=>document.querySelector('#a2.active'))
 await p.click('#play')
 await p.selectOption('#cam','top');await p.selectOption('#rate','0.5×')
 await p.click('#next');await p.click('#peak')
 console.log('Playback',await p.innerText('#tag'),await p.innerText('#time'))
 await p.click('#auto');await p.click('#nextForm')
 console.log('Next',await p.innerText('#tag'),await p.innerText('#auto'))
 }finally{await b.close()}
})()
