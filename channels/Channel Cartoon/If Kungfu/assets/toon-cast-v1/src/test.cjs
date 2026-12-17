const {chromium}=require('../../../../../ThreeJS/node_modules/playwright'),path=require('path')
;(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage();p.on('pageerror',console.error);await p.goto('file://'+path.resolve('Studio.html'));await p.click('#play')
for(let i of [2,3,0,1]){await p.click('[data-person="'+i+'"]');console.log(await p.innerText('#title'));await p.click('#next')}
await p.click('#feet');await p.click('[data-mode=run]');await p.click('#next')
console.log(await p.innerText('#play'),await p.innerText('#feet'));await p.screenshot({path:'/tmp/cast-v1/site.jpg'})
}finally{await b.close()}})()
