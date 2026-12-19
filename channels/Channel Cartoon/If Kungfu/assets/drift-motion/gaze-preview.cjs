const {chromium}=require('../../.toon-tools/node_modules/playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),{spawn}=require('node:child_process')
const {once}=require('node:events')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','20','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart','gaze.mp4'],{stdio:['pipe','ignore','inherit']})
 try{
 const p=await browser.newPage()
 await p.goto(pathToFileURL(resolve('Studio.html')).href+'?qa#DP001-face')
 await p.waitForFunction(()=>window.shot)
 for(const ids of [['smile','laugh','zen'],['sad','worry','fear'],['think','doubt','watch'],['focus','fierce','shout']]){
  for(let frame=0;frame<44;frame++){
   const url=await p.evaluate(async({ids,frame})=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=456
    const ctx=canvas.getContext('2d'),pick=document.querySelector('#facePreset')
    ctx.fillStyle='#f6f1e8';ctx.fillRect(0,0,1080,456)
    ctx.textAlign='center'
    const jobs=ids.map(id=>{
     pick.value=id;pick.dispatchEvent(new Event('change'))
     const img=new Image()
     img.src=shot(1,-(.12+frame/20),.09,360,360)
     return {img,label:pick.selectedOptions[0].text}
    })
    await Promise.all(jobs.map(o=>o.img.decode()))
    jobs.forEach(({img,label},i)=>{
     ctx.drawImage(img,i*360,18)
     ctx.fillStyle='#292137';ctx.font='600 25px system-ui'
     ctx.fillText(label,180+360*i,425)
    })
    return canvas.toDataURL()
   },{ids,frame})
   if(!encoder.stdin.write(Buffer.from(url.split(',')[1],'base64')))await once(encoder.stdin,'drain')
  }
 }
 }finally{encoder.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
