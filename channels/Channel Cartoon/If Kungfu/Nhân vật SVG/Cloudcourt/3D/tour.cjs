const {chromium}=require('../../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1920,height:1080}})
p.on('pageerror',console.error)
let html=fs.readFileSync('Studio.html','utf8').replace('window.ready=true',`window.step=i=>{
 const shot=Math.floor(i/72),v=(i%72)/71,t=.55*v+.45*(.5-.5*Math.cos(Math.PI*v))
 let [from,to]=[
 [[-1.3,8.9,-7,-10.3,9.2,-22,59],[-4.2,7.6,-10.6,-9,6.4,-24,62]],
 [[15,27,18,0,1,-1,50],[4,16,14,0,1,-2,54]],
 [[-3.4,4.4,4.7,0,1.63,-2,65],[1.9,2.42,4.7,0,1.66,-2,62]],
 [[3.45,2.2,4.15,6.9,2.27,-1.5,62],[5.32,2.6,.56,6.12,2.31,-4,64]],
 [[-4.15,1.11,-6.28,-7.21,1.18,-9.46,57],[-6.72,1.55,-6.84,-7.35,2.44,-9.4,62]],
 [[-4.2,5.85,-5.21,-7.63,4.62,-9.9,57],[-4.31,6.68,-8.41,-7.76,4.24,-9.89,63]],
 [[-1.4,2.37,1.8,0,2.36,-9,61],[.34,1.96,-6.3,1.7,2.91,-13,65]]
 ][shot]
 let [a,b,c,e,f,g,h]=from.map((x,j)=>x+t*(to[j]-x))
 cam.position.set(a,b,c);cam.lookAt(e,f,g);cam.fov=h;cam.updateProjectionMatrix();paint()
};window.ready=true`)
await p.goto('file://'+process.cwd()+'/Studio.html?qa',{waitUntil:'load'})
await p.setContent(html)
await p.waitForFunction(()=>window.ready&&window.step)
let start=performance.now()
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-vcodec','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','Van-Dai-3D.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<504;i++){
 const data=await p.evaluate(i=>{step(i);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]},i)
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
}
ff.stdin.end();if((await once(ff,'close'))[0])throw Error()
console.log('Seconds', (performance.now()-start)/1000)
}finally{await b.close()}
})()
