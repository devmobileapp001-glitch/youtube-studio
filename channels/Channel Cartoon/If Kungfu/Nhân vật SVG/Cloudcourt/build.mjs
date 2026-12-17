import fs from 'node:fs'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
const read=p=>fs.readFileSync(p,'utf8'),save=fs.writeFileSync
let code=read('../rig.mjs').replace("import {extra,tones} from './ensemble.mjs'",()=>read('../ensemble.mjs')).replaceAll('export ','')+read('scene.js')
let court=Function(code+';return court')()
for(let [name,t,x,actors] of [['Court',0,0,true],['Empty',0,0,false],['Angle',.22,.13,true]]){
 let svg=court(t,x,actors)
 save(name+'.svg',svg)
 save(name+'.png',new Resvg(svg).render().asPng())
}
if(fs.existsSync('view.html'))save('Studio.html',read('view.html').replace('/*CODE*/',()=>code))
if(process.argv.includes('--video')){
 const {spawn}=await import('node:child_process'),{once}=await import('node:events')
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','Cloudcourt.mp4'],{stdio:['pipe','inherit','inherit']})
 for(let j=0;j<192;j++){
  let t=j/192,a=t*2*Math.PI
  const svg=court(t,.115*Math.sin(a),true,.31*(1-Math.cos(a)))
  const pixels=new Resvg(svg,{font:{loadSystemFonts:false}}).render().pixels
  if(!ff.stdin.write(pixels))await once(ff.stdin,'drain')
  if(j%24===0)console.log(j)
 }
 ff.stdin.end();if((await once(ff,'close'))[0])throw Error('FFmpeg')
}
