const {chromium}=require('../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
 const film=process.argv[2]==='film',hd=process.argv[2]==='hd',dir='/tmp/yun-v1/'
 fs.mkdirSync(dir,{recursive:true})
 const base='file://'+path.resolve('viewer.html')
 await p.goto(base+'?capture')
 for(let i=0;i<(film?188:8);i++){
 let t=i>=180?.08:i/30,mode=film?(i<135?'idle':'walk'):i===6?'walk':i===7?'run':'idle'
 let a=film?(i<78?.43+1.3*i/78:i<135?1.42-1.46*(i-78)/57:.24+.72*(i-135)/45):[1.44,.94,.04,1.07,0,-1.62,.71,0][i]
 let args=[film?1280:hd?1920:864,film?t:.08,mode,a,.018,film?i<78:i<3]
 if(i>=180)args=[1920,t,i===186?'walk':i===187?'run':'idle',[1.44,.94,.04,1.07,0,-1.62,.71,0][i-180],.018,i<183];let data=await p.evaluate(args=>window.capture(...args),args)
 fs.writeFileSync(dir+(film&&i<180?'f':'q')+(i%180)+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 if(hd||film){await p.goto(base);await p.click('#feet');await p.click('[data-mode=walk]');await p.click('#next');console.log(await p.locator('#title').innerText(),await p.locator('#play').innerText())}
}finally{await b.close()}})()
