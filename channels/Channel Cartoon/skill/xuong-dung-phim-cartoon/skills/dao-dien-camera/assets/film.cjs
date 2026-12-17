const fs=require('node:fs'),{spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url')
const f=require('./camera.cjs')(require('./film.json'))
const mode=process.argv[2]||'review',read=p=>fs.readFileSync(p,'utf8')
if(!['plan','review','render'].includes(mode))throw Error('Use plan, review or render')
const csv=x=>'"'+String(x).replaceAll('"','""')+'"'
fs.writeFileSync('shots.csv','id,start_frame,end_frame,move,transition,intent\n'+f.shots.map(s=>[s.id,s.start,s.start+s.frames-1,s.move,s.transition,s.intent].map(csv).join(',')).join('\n')+'\n')
console.log(f.shots.length,'shots',f.total,'frames')
execFileSync('python3',['dialogue.py'],{stdio:'inherit'})
f.mouth=JSON.parse(read('mouth.json'))
if(mode==='plan')process.exit(0)
execFileSync(process.execPath,['build.cjs'],{stdio:'inherit'})
const {chromium}=require('./deps.cjs').playwright()
const rig=read('actors/rig.mjs').replace("import {extra,tones} from './ensemble.mjs'",()=>read('actors/ensemble.mjs')).replaceAll('export ','')
const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c')
const code=require('./camera-rig.cjs').toString()+'\n'+['wind.js','props.js','graphics.js','acting.js','motion.js','effects.js','lighting.js','director.js'].map(read).join('\n')+'\nconst rig=(()=>{'+rig+'\ncast.splice(0,cast.length,...'+safe(JSON.parse(read('actors/cast.json')))+');return {render,cast}})();window.take=director(T,scene,cam,R,paint,rig,'+safe(f)+');window.ready=true'
const html=read('Studio.html').replace('window.ready=true',()=>code)
;(async()=>{
 let browser=await chromium.launch({channel:process.env.SCENE_BROWSER||'chrome',args:['--enable-gpu']}),ff
 try{
  const p=await browser.newPage({viewport:{width:f.width,height:f.height}})
  let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(pathToFileURL('Studio.html').href+'?qa')
  await p.setContent(html)
  await p.waitForFunction(()=>window.take,null,{timeout:15000})
  let frames=[]
  if(mode==='review'){
   fs.mkdirSync('review',{recursive:true})
   for(const s of f.shots){
    const span=s.frames-1-(s.holdIn||0)-(s.holdOut||0)
    const marks=[0,.25,.5,.75,1,s.startAim??0,s.endAim??1].map(t=>(s.holdIn||0)+Math.round(span*t))
    for(const k of new Set([...marks,0,Math.floor(s.blend/2),s.blend,Math.floor(s.frames/2),s.frames-1]))frames.push(s.start+k)
   }
   for(const a of f.actors){
    for(const b of a.beats||[])frames.push(b.frame)
    for(const keys of Object.values(a.acting||{}))for(const [k] of keys)frames.push(k)
   }
   for(const e of [...(f.effects||[]),...(f.graphics||[]),...(f.cues||[])])frames.push(Math.floor((e.start+e.end)/2))
   frames=[...new Set(frames.filter(i=>i>=0&&i<f.total))].sort((a,b)=>a-b)
  }else{
   frames=Array.from({length:f.total},(_,i)=>i)
   ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(f.fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','Film.mp4'],{stdio:['pipe','inherit','inherit']})
  }
  let warnings=[]
  for(let i of frames){
   const result=await p.evaluate(n=>window.take(n),i)
   if(errors.length)throw Error(errors.join('\n'))
   warnings=result.warnings
   const jpg=Buffer.from(result.image,'base64')
   if(ff){if(!ff.stdin.write(jpg))await once(ff.stdin,'drain')}
   else fs.writeFileSync('review/'+String(i).padStart(6,'0')+'.jpg',jpg)
  }
  if(ff){ff.stdin.end();if((await once(ff,'close'))[0])throw Error('FFmpeg')}
  fs.writeFileSync(mode+'-qa.json',JSON.stringify({frames:frames.length,warnings},null,2))
  console.log(mode,frames.length,warnings)
 }finally{if(ff&&!ff.stdin.writableEnded)ff.stdin.destroy();await browser.close()}
})()
