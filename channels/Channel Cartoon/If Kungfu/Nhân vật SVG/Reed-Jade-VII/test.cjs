const {chromium}=require('/Users/user/.npm/_npx/3d55143a3497ce4a/node_modules/playwright-core'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true})
try{
const p=await b.newPage({viewport:{width:1240,height:850}})
p.on('pageerror',console.error)
await p.goto(pathToFileURL(__dirname+'/Studio.html').href)
await p.evaluate(()=>document.querySelector('img').decode())
await p.screenshot({path:'compare.png'})
await p.selectOption('#pose',{index:2});await p.click('#rig');await p.click('#spin')
await p.waitForFunction(()=>angle>=2);await p.click('#spin')
await p.click('#compare');await p.click('#play');await p.waitForFunction(()=>f>10);await p.click('#play')
const [file]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
console.log(file.suggestedFilename(),await p.evaluate(()=>[frames.length,f,document.querySelectorAll('#overlay circle').length,document.querySelectorAll('#art path').length]))
}finally{await b.close()}
})()
