const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 const url='file://'+process.cwd()
 await p.goto(url+'/Studio.html?qa#DP001-face')
 await p.waitForFunction(()=>window.shot)
 if(await p.locator('#cam').inputValue()!=='face')throw Error('face')
 const save=(j,data)=>fs.writeFileSync('/tmp/drift-eyes-'+String(j).padStart(3,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 let i=0
 for(const [id,n] of [[1,106],[12,91]]){
  for(let j=0;j<n;j++){
   save(i++,await p.evaluate(([id,t])=>shot(id,-t,.18,600,600),[id,j/30]))
  }
 }
 await p.goto(url+'/forms/Studio.html?qa#KF05-6')
 await p.waitForFunction(()=>window.groundShot)
 console.log(await p.innerText('#title'))
 await p.click('#peak')
 await p.screenshot({path:'forms/taiji.jpg'})
 await p.goto(url+'/../magic-toon-v6/DriftPlus/viewer.html?capture')
 await p.waitForFunction(()=>window.capture)
 console.log('base actor ready')
}finally{await browser.close()}})()
