// If Kungfu | V4 | Offline preview validation and synchronized rig reel
const {chromium}=require('/Users/user/lemo-opuscar/node_modules/playwright-core'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1360,height:900}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto(pathToFileURL(__dirname+'/Reed.html').href)
 await p.evaluate(()=>Promise.all(pics.map(i=>i.decode())))
 await p.click('#poses button:nth-child(3)');await p.click('#rig')
 await p.screenshot({path:'/tmp/rigcheck.jpg'})
 await p.click('#hand');await p.click('#play');await p.waitForFunction(()=>f>6);await p.click('#play')
 console.log(await p.evaluate(()=>[pics.length,bones.length,rig,zoom,playing,f]))
 await p.evaluate(()=>{
 window.film=document.createElement('canvas');film.width=1920;film.height=1080
 window.paint=(n,sk,x,y,size)=>{
 f=n;rig=sk;zoom=false;draw()
 const h=film.getContext('2d');h.drawImage(c,x-size/2,y,size,size)
 }
 window.bg=()=>{
 let h=film.getContext('2d'),gr=h.createLinearGradient(0,0,0,1080);gr.addColorStop(0,'#1c1b2a');gr.addColorStop(1,'#414457');h.fillStyle=gr;h.fillRect(0,0,1920,1080)
 h.fillStyle='#fac085';h.font='bold 25px Arial';h.fillText('IF KUNGFU     /     REED                                    CHARACTER STUDY     04',68,65)
 h.fillStyle='#777385';h.fillRect(68,94,1784,2)
 }
 })
 const poster=await p.evaluate(()=>{bg();let h=film.getContext('2d');h.font='22px Arial';h.fillStyle='#f0d7be';h.fillText('360°    /    49 BONES',1631,66)
 ;[1,7,13,19,25,127,155,175,175].forEach((n,i)=>{paint(n,i===8,i<5?240+i*360:270+(i-5)*454,i<5?108:554,i<5?440:520)})
 return film.toDataURL('image/png').split(',')[1]})
 fs.writeFileSync('Reed-sheet.png',Buffer.from(poster,'base64'))
 fs.mkdirSync('reel',{recursive:true})
 for(let i=1;i<=126;i++){
 let data=await p.evaluate(n=>{bg();let h=film.getContext('2d');h.fillStyle='#f0dbbd';h.font='24px Arial';h.fillText('POSE',450,143);h.fillText('SKELETON',1380,143);h.fillText(String(n).padStart(3,'0')+'   /   126',1710,65)
 h.fillStyle='#666272';h.fillRect(960,175,2,835);paint(n,false,490,147,925);paint(n,true,1430,147,925)
 return film.toDataURL('image/jpeg',.97).split(',')[1]},i)
 fs.writeFileSync('reel/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
