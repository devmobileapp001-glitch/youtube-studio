// 2026-12-13 | V15 | hand close-ups, front and reverse
import {render} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
function close(angle,grip){
 const svg=render({mode:0,angle,grip})
 const group=svg.split('id="'+(angle?'LeftHand':'RightHand')+'"')[1]
 const [x,y]=group.match(/d="M([0-9.]+) ([0-9.]+)/).slice(1).map(Number)
 const art=svg.replace('0 0 600 840',[x-57,y-21,112,112].join(' ')).replace('width="600" height="840"','width="540" height="540"').replace(/<g opacity="[^"]*">/g,'<g>')
 return new Resvg(art,{background:'#efe2d1',font:{loadSystemFonts:false}}).render().pixels
}
let ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x540','-r','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','hands.mp4'],{stdio:['pipe','ignore','inherit']})
let done=once(ff,'exit')
for(let i=0;i<150;i++){
 const grip=.5-.5*Math.cos(2*Math.PI*i/150),out=Buffer.alloc(1080*540*4)
 for(let side of [0,1]){
  const img=close(side*180,grip)
  for(let y=0;y<540;y++)img.copy(out,(y*2+side)*2160,y*2160,(y+1)*2160)
 }
 if(!ff.stdin.write(out))await once(ff.stdin,'drain')
}
ff.stdin.end()
if((await done)[0])throw Error('ffmpeg')
