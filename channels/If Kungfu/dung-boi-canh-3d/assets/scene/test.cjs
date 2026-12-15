const {chromium}=require('./deps.cjs').playwright(),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:process.env.SCENE_BROWSER||'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1600,height:900}})
p.on('console',m=>console.log(m.text().slice(0,250)));const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto(require('node:url').pathToFileURL('Studio.html').href+'?qa')
await p.waitForFunction(()=>window.ready,null,{timeout:18000})
for(let i=0;i<6;i++){
await p.evaluate(i=>window.view(i),i)
await p.waitForTimeout(180)
await p.screenshot({path:['Court','Hall','Aerial','Valley','Garden','Clouds'][i]+'.png'})
}
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
})()
