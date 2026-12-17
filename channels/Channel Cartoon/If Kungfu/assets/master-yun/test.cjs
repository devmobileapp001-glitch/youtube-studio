const {chromium}=require('../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
p.on('pageerror',console.error)
await p.goto('file://'+path.resolve('Studio-5.html'))
await p.click('#play',{timeout:5000})
for(let n of [3,1,0,2,4]){await p.click('[data-person="'+n+'"]');console.log(await p.innerText('#title'))}
await p.screenshot({path:'/tmp/yun-v1/studio.jpg'})
}finally{await b.close()}})()
