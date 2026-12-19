const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 const url='file://'+process.cwd()
 await p.goto(url+'/Studio.html?qa#DP001')
 await p.waitForFunction(()=>window.shot)
 const save=(j,data)=>fs.writeFileSync('/tmp/ifk-eye-'+j+'.png',Buffer.from(data.split(',')[1],'base64'))
 for(const [j,az] of [0,.54,-.9,1.36].entries())save(j,await p.evaluate(a=>shot(1,0,a,1200,1200),az))
 for(const [j,[id,t]] of [[1,0],[1,.96],[1,1.437],[1,1.49],[1,1.58],[12,1.95],[11,.22],[28,.2]].entries())save('act'+j,await p.evaluate(([id,t])=>shot(id,-t,0,1400,1400),[id,t]))
 await p.goto(url+'/forms/Studio.html?qa#KF05')
 await p.waitForFunction(()=>window.groundShot)
 const {forms}=await import('./forms/sequence.mjs')
 for(const [j,t] of [8,14.2,14.8,15.3,15.9,16.6,17.1,17.65,18.6,54.4,55.56,60].entries()){
 save('tai'+j,await p.evaluate(t=>groundShot(4,t,.21),t))
 }
 save('closed',await p.evaluate(()=>groundShot(6,9,0)))
}finally{await browser.close()}})()
