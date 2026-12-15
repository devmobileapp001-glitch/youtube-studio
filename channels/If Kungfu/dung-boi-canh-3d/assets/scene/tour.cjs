const {chromium}=require('./deps.cjs').playwright(),fs=require('fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
;(async()=>{
const b=await chromium.launch({channel:process.env.SCENE_BROWSER||'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:1920,height:1080}})
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const shots=require('./shots.json'),fps=24,span=Math.round(fps*Number(process.env.SHOT_SECONDS||3))
if(!shots.length||!Number.isInteger(span)||span<2||shots.some(s=>s.length!==2||s.some(v=>v.length!==7||!v.every(Number.isFinite))))throw Error('Check shots.json and SHOT_SECONDS')
let html=fs.readFileSync('Studio.html','utf8').replace('window.ready=true',`window.step=i=>{
 const shot=Math.floor(i/${span}),v=(i%${span})/${span-1},t=.55*v+.45*(.5-.5*Math.cos(Math.PI*v))
 let [from,to]=${JSON.stringify(shots)}[shot]
 let [a,b,c,e,f,g,h]=from.map((x,j)=>x+t*(to[j]-x))
 cam.position.set(a,b,c);cam.lookAt(e,f,g);cam.fov=h;cam.updateProjectionMatrix();paint()
};window.ready=true`)
await p.goto(require('node:url').pathToFileURL('Studio.html').href+'?qa',{waitUntil:'load'})
await p.setContent(html)
await p.waitForFunction(()=>window.ready&&window.step)
let start=performance.now()
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-vcodec','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','Tour.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<shots.length*span;i++){
 const data=await p.evaluate(i=>{step(i);return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]},i)
 if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
}
ff.stdin.end();if((await once(ff,'close'))[0])throw Error()
console.log('Seconds', (performance.now()-start)/1000)
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
})()
