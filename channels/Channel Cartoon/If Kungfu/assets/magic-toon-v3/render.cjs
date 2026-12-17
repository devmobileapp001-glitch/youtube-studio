const {chromium}=require('../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),path=require('path')
;(async()=>{
let b=await chromium.launch({args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
let p=await b.newPage()
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
let base='file://'+path.resolve('Magic/viewer.html')
await p.goto(base+'?capture')
fs.mkdirSync('/tmp/kftoon3',{recursive:true})
let film=process.argv[2]==='film'
for(let i of film?Array.from({length:300},(_,i)=>i):process.argv.slice(2).map(Number)){
 let t=i/30,run=t>=5,u=t%5,feet=u>=3.5
 let a=u<2.2?0:feet?.15:1.11-(u-2.2)*.39
 let args=[film?1600:800,u,run?'run':'walk',a,feet?.055:.065,feet]
 let data=await p.evaluate(args=>window.capture(...args),args)
 fs.writeFileSync('/tmp/kftoon3/'+(film?'f':'q')+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 if(i%50===0)console.log(i)
}
if(!film){
await p.goto(base);await p.click('[data-mode=run]');await p.click('#feet');await p.click('#next')
console.log(await p.locator('#play').innerText(),await p.locator('#angle').innerText())
}
}finally{await b.close()}
})()
