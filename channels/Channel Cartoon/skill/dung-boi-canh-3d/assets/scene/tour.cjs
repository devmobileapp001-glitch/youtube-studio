const {chromium}=require('./deps.cjs').playwright(),fs=require('fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
;(async()=>{
const b=await chromium.launch({channel:process.env.SCENE_BROWSER||'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1920,height:1080}})
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const shots=require('./tour-plan.cjs')(JSON.parse(fs.readFileSync(process.env.SHOT_FILE||'shots.json','utf8')),process.env.SHOT_SECONDS)
const total=shots.at(-1).start+shots.at(-1).frames
const code=`const tourShots=${JSON.stringify(shots).replaceAll('<','\\u003c')}
const cams=tourShots.map(s=>(${require('./camera-rig.cjs')})(T,s))
window.step=i=>{
 const j=tourShots.findIndex(s=>i<s.start+s.frames)
 const {eye,target,fov,roll}=cams[j](i)
 cam.position.copy(eye);cam.lookAt(target);cam.rotateZ(roll);cam.fov=fov;cam.updateProjectionMatrix();paint()
};window.ready=true`
const html=fs.readFileSync('Studio.html','utf8').replace('window.ready=true',()=>code)
await p.goto(require('node:url').pathToFileURL('Studio.html').href+'?qa',{waitUntil:'load'})
await p.setContent(html)
await p.waitForFunction(()=>window.ready&&window.step)
let start=performance.now()
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-vcodec','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','Tour.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<total;i++){
 const data=await p.evaluate(i=>{step(i);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]},i)
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
}
ff.stdin.end();if((await once(ff,'close'))[0])throw Error()
console.log('Seconds', (performance.now()-start)/1000)
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
})()
