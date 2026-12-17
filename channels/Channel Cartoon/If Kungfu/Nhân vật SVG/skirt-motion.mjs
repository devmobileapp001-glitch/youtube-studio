// 2026-12-14 | If Kungfu | Skirt and tunic motion review
import {cast,render} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(const [i,[name]] of cast.entries())cast[i]=JSON.parse(fs.readFileSync(name+'/design.json'))
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1200x600','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','skirt-motion.mp4'],{stdio:['pipe','inherit','inherit']})
const header='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" stroke-linecap="round" stroke-linejoin="round" font-family="Arial" text-anchor="middle">'
for(const [mode,title,count,loops,angle] of [[7,'Run',48,2,65],[5,'Knee lift',48,1,61],[11,'High kick',84,2,65],[13,'Squat',54,1,62],[14,'Jumping jack',60,2,0]]){
 const names=[13,25,27]
 let labels=''
 for(const [j,id] of names.entries())labels+='<text x="'+(j*400+200)+'" y="579" font-size="21" font-weight="bold" fill="#3b2c42">'+cast[id][0]+' / '+title+'</text>'
 const caption=new Resvg(header+'<rect width="1200" height="600" fill="#f3eadc"/>'+labels+'</svg>').render().pixels.subarray(1200*4*550)
 for(let frame=0;frame<count;frame++){
  let page=header+'<rect width="1200" height="600" fill="#f3eadc"/>'
  for(const [j,index] of names.entries()){
   const phase=frame*loops/count%1,az=angle*(mode===11&&frame>=count/2?-1:1)
   const s=render({index,mode,phase,angle:az}).replaceAll('id="','id="c'+j).replaceAll('url(#','url(#c'+j)
   const w=mode===11?422:mode===5?545:mode===14?466:510
   const x=300-w/2+(mode===11?Math.sign(az)*67:mode===5?45:0)
   const y=mode===11?172:mode===14?126:mode===5?97:118
   page+='<rect x="'+(j*400+5)+'" y="5" width="390" height="540" rx="16" fill="#fff9ee"/><svg x="'+(j*400+6)+'" y="7" width="388" height="536" viewBox="'+[x,y,w,w*536/388].join(' ')+'">'+s.slice(s.indexOf('>')+1,-6)+'</svg>'
  }
  const pixels=new Resvg(page+'</svg>',{font:{loadSystemFonts:false}}).render().pixels
  pixels.set(caption,1200*4*550)
  if(!ff.stdin.write(pixels))await once(ff.stdin,'drain')
 }
}
ff.stdin.end()
const [code]=await once(ff,'close')
if(code)throw Error('FFmpeg '+code)
