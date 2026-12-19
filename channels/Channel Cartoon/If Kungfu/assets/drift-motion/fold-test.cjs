const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 await p.goto('file://'+process.cwd()+'/Studio.html?qa#DP012')
 await p.waitForFunction(()=>window.shot,null,{timeout:6000})
 for(const [j,args] of [[-.32,0],[-.47,0],[-.6,0],[1,0],[2,0],[2,.81],[2,1.54],[2,-.89],[2,0],[2,.78],[2,1.57],[2,-.8]].entries()){
 if(j===8)await p.click('#look')
 const data=await p.evaluate(args=>shot(12,...args,620,620),args)
 fs.writeFileSync('/tmp/dp12-'+String(j).padStart(2,'0')+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
}finally{await browser.close()}})()
