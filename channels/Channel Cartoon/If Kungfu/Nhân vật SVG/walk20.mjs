// 2026-12-14 | If Kungfu | 20 standing and walking cycles | no audio
import {cast,render} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1600x900','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','walk20.mp4'],{stdio:['pipe','inherit','inherit']})
const ids=cast.map(([name],index)=>{
 cast[index]=JSON.parse(fs.readFileSync(name+'/design.json'))
 return index
}).filter(i=>i>=13).sort((i,j)=>Number(cast[j][12].body.slimHands)-Number(cast[i][12].body.slimHands))
const smooth=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
for(let g=0;g<4;g++)for(let frame=0;frame<144;frame++){
 const time=frame/24
 let page='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" font-family="Arial" text-anchor="middle" stroke-linecap="round" stroke-linejoin="round"><rect width="1600" height="900" fill="#f8eddd"/>'
 for(let j=0;j<5;j++){
  const index=ids[5*g+j],name=cast[index][0],key='p'+j
  const idle=time<1,phase=idle?time:(time-1)/1.25%1,power=idle?1-smooth(time-.0):smooth((time-1)*2)
  const angle=48*smooth((time-2.35)/1.55)
  const s=render({index,angle,phase,mode:idle?0:2,power}).replaceAll('id="','id="'+key).replaceAll('url(#','url(#'+key)
  page+='<g transform="translate('+j*320+' 0)"><rect x="4" y="12" width="312" height="876" rx="24" fill="#fff9f0"/><ellipse cx="160" cy="777" rx="110" ry="12" fill="#e9dcca"/><g transform="translate(-140 0)">'+s.slice(s.indexOf('>')+1,-6)+'</g><text x="160" y="847" font-size="32" font-weight="bold" fill="#332338">'+name+'</text></g>'
 }
 const pixels=new Resvg(page+'</svg>').render().pixels
 if(!ff.stdin.write(pixels))await once(ff.stdin,'drain')
}
ff.stdin.end()
const [code]=await once(ff,'close')
if(code)throw Error('FFmpeg '+code)
