// 2026-12-13 | Reed V14 | 30 fps continuous turn and seven action cycles
import {render,sequence} from './rig.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png','-i','pipe:0','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-movflags','+faststart','Reed-motion.mp4'],{stdio:['pipe','ignore','inherit']})
const end=once(ff,'exit')
for(let frame=0;frame<900;frame++){
 let t=frame/30,q=(t-9)/21
 const cfg=t<9?{mode:1,phase:t/3,angle:-11+360*t/9}:{...sequence(q),angle:-11+58*Math.sin(2*Math.PI*q)-30*Math.sin(4*Math.PI*q),pitch:7*Math.sin(4*Math.PI*q)}
 const pic=render({...cfg,scene:true})
 const png=new Resvg(pic,{font:{loadSystemFonts:false},fitTo:{mode:'width',value:900}}).render().asPng()
 if(!ff.stdin.write(png))await once(ff.stdin,'drain')
}
ff.stdin.end()
if((await end)[0])throw Error('encode failed')
