const {chromium}=require('../../../../../ThreeJS/node_modules/playwright'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1600,height:900}})
p.on('console',m=>console.log(m.text().slice(0,250)));p.on('pageerror',console.error)
await p.goto('file://'+process.cwd()+'/Studio.html?qa')
await p.waitForFunction(()=>window.ready,null,{timeout:18000})
for(let i=0;i<6;i++){
await p.evaluate(i=>window.view(i),i)
await p.waitForTimeout(180)
await p.screenshot({path:['Court','Hall','Aerial','Valley','Garden','Clouds'][i]+'.png'})
}
}finally{await b.close()}
})()
