const {chromium}=require('../../.toon-tools/node_modules/playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))})
 const base='file://'+path.resolve('DriftPlus/viewer.html')
 await p.goto(base+'?capture')
 const film=process.argv[2]==='film'
 fs.mkdirSync('/tmp/kftoon6',{recursive:true})
 for(let i of film?Array.from({length:180},(_,i)=>i):[0,7,15,26,80,115,157]){
 let t=i/30,mode=t<3?'idle':t<4.5?'walk':'run',a=t<3?.82+t*2*Math.PI/3:t<4.5?.87-.44*(t-3):.35+.42*(t-4.5)
 let args=[film?1280:800,t,mode,a,.105+.124*Math.sin(2.09*t),t<4.5]
 let data=await p.evaluate(args=>window.capture(...args),args)
 fs.writeFileSync('/tmp/kftoon6/'+(film?'f':'q')+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 if(!film){await p.goto(base);await p.click('#feet');await p.click('[data-mode=run]');await p.click('#next');console.log(await p.locator('#feet').innerText(),await p.locator('#angle').innerText())}
}finally{await b.close()}})()
