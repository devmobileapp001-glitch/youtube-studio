// 2026-12-14 | If Kungfu | Kick motion review
import {cast,render} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(const [i,[name]] of cast.entries())cast[i]=JSON.parse(fs.readFileSync(name+'/design.json'))
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1200x600','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','kick.mp4'],{stdio:['pipe','inherit','inherit']})
const header='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" stroke-linecap="round" stroke-linejoin="round" font-family="Arial" text-anchor="middle">'
const names=[23,13,14]
for(const [count,title] of [[93,'1x'],[186,'0.5x'],[93,'1x']]){
 let labels=''
 for(const [j,id] of names.entries())labels+='<text x="'+(j*400+200)+'" y="579" font-size="21" font-weight="bold" fill="#3b2c42">'+cast[id][0]+' / '+title+'</text>'
 const caption=new Resvg(header+'<rect width="1200" height="600" fill="#f3eadc"/>'+labels+'</svg>').render().pixels.subarray(1200*4*550)
 for(let frame=0;frame<count;frame++){
  let page=header+'<rect width="1200" height="600" fill="#f3eadc"/>'
  for(const [j,index] of names.entries()){
   const phase=frame/count,az=[83,63,-48][j]
   const s=render({index,mode:11,phase,angle:az}).replaceAll('id="','id="c'+j).replaceAll('url(#','url(#c'+j)
   const w=438,x=300-w/2+68*Math.sin(az*Math.PI/180),y=121
   page+='<rect x="'+(j*400+5)+'" y="5" width="390" height="540" rx="16" fill="#fff9ee"/><svg x="'+(j*400+6)+'" y="7" width="388" height="536" viewBox="'+[x,y,w,w*536/388].join(' ')+'">'+s.slice(s.indexOf('>')+1,-6)+'</svg>'
  }
  if(count===186&&frame===92)fs.writeFileSync('kick.png',new Resvg(page+labels+'</svg>').render().asPng())
  const pixels=new Resvg(page+'</svg>',{font:{loadSystemFonts:false}}).render().pixels
  pixels.set(caption,1200*4*550)
  if(!ff.stdin.write(pixels))await once(ff.stdin,'drain')
 }
}
ff.stdin.end()
const [code]=await once(ff,'close')
if(code)throw Error('FFmpeg '+code)
