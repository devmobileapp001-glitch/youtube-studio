const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 await p.goto('file://'+process.cwd()+'/Studio.html?qa')
 await p.waitForFunction(()=>window.shot!==undefined,null,{timeout:5000})
 await p.screenshot({path:'preview.jpg'})
 const poses=[[28,1],[29,2],[30,2],[32,2],[47,3],[48,3],[49,3],[54,2],[83,3],[84,4],[97,2],[125,2],[3,1],[10,1],[15,3],[20,2],[63,2],[66,2],[72,2],[122,1]]
 for(const [i,[id,k]] of poses.entries()){
 let d=await p.evaluate(([id,k])=>shot(id,k,1.13),[id,k])
 fs.writeFileSync('/tmp/drift-qa-'+String(i).padStart(2,'0')+'.png',Buffer.from(d.split(',')[1],'base64'))
 }
 const all=await p.evaluate(()=>gallery())
 for(let [i,o] of all.entries()){
 let d=await p.evaluate(([id,k])=>shot(id,k,.92,220,220),[i+1,({28:1,36:1,37:1,42:3,43:5,47:3,48:3,49:3,50:3,51:3,52:3,53:3,58:4,59:4,83:4,84:4,89:4,91:1,98:2,101:5,102:2,123:3})[i+1]||o.peak])
 fs.writeFileSync('/tmp/drift-pose-'+o.id+'.png',Buffer.from(d.split(',')[1],'base64'))
 }
 await p.selectOption('#filter',{label:await p.locator('#filter option').nth(3).innerText()})
 await p.click('#key');console.log(await p.locator('#tag').innerText(),await p.locator('#time').innerText())
}finally{await browser.close()}})()
