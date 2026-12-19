const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
for(const path of ['','forms/']){
 await p.goto('file://'+process.cwd()+'/'+path+'Studio.html?qa#'+(path?'KF02-18':'DP001'))
 await p.waitForFunction(()=>window.shot||window.groundShot,null,{timeout:6000})
 if(path){await p.click('#peak');await p.screenshot({path:'athletic/tornado.jpg'});continue}
 for(const [j,args] of [[1,0,0],[1,0,.75],[102,2,0],[116,2,.3],[54,-.53,1.2],[1,0,3.14]].entries()){
 const data=await p.evaluate(args=>shot(...args,720,720),args)
 fs.writeFileSync('/tmp/ath-'+j+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 await p.click('#look');await p.click('#look')
}
}finally{await browser.close()}})()
