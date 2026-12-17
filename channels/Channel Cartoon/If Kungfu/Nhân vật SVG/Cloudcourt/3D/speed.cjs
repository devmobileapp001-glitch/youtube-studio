const {chromium}=require('../../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1920,height:1080}})
p.on('pageerror',console.error)
let html=fs.readFileSync('Studio.html','utf8').replace('window.ready=true','window.step=i=>{yaw=.245+i*.003; update()};window.ready=true')
await p.goto('file://'+process.cwd()+'/Studio.html?qa',{waitUntil:'load'})
await p.setContent(html)
await p.waitForFunction(()=>window.ready&&window.step)
let result=await p.evaluate(()=>{
let gl=document.querySelector('canvas').getContext('webgl2'),pixel=new Uint8Array(4)
let sync=()=>gl.readPixels(960,540,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
step(0);sync();let t=performance.now()
for(let i=0;i<48;i++)step(i)
sync()
return {gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),frames:48,renderSeconds:(performance.now()-t)/1000}
})
console.log(result)
let start=performance.now()
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-vcodec','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','speed.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<48;i++){
 const data=await p.evaluate(i=>{step(i);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]},i)
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
}
ff.stdin.end();if((await once(ff,'close'))[0])throw Error()
result.exportSeconds=(performance.now()-start)/1000
console.log(result);fs.writeFileSync('speed.json',JSON.stringify(result,null,2))
}finally{await b.close()}
})()
