import {render,cast,sequence} from './rig.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(let [i,[name]] of cast.entries())cast[i]=JSON.parse(fs.readFileSync(name+'/design.json'))
const fps=24,width=1800,height=960
function board(frame){
 const still=frame<0
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="960"><rect width="1800" height="960" fill="#f8eddd"/>'
 for(let j=0;j<12;j++){
  const index=j+1,x=j%6*300,y=Math.floor(j/6)*480
  let time=frame/fps,angle=still?-8:time<6?-8+180*(1-Math.cos(Math.PI*time/6)):-8+34*Math.sin((time-6)*Math.PI/3)
  const cfg=still?{mode:1}:time<6?{mode:2,phase:time/1.5%1}:{...sequence(((time-6)/21+j/7)%1)}
  let svg=render({index,angle,...cfg}).replaceAll('id="','id="c'+j).replaceAll('url(#','url(#c'+j)
  s+='<g transform="translate('+x+' '+y+')"><rect x="5" y="5" width="290" height="470" rx="18" fill="'+(j%2?'#fffaf1':'#fff5e7')+'"/><g transform="translate(0 5) scale(.5)">'+svg.slice(svg.indexOf('>')+1,-6)+'</g><text x="150" y="448" font-family="Arial" font-size="24" font-weight="bold" text-anchor="middle" fill="#302538">'+cast[index][0]+'</text></g>'
 }
 return new Resvg(s+'</svg>').render()
}
fs.writeFileSync('cast.png',board(-1).asPng())
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1800x960','-r','24','-i','pipe:0','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-movflags','+faststart','motion.mp4'],{stdio:['pipe','ignore','inherit']})
const end=once(ff,'exit')
for(let f=0;f<fps*27;f++)if(!ff.stdin.write(board(f).pixels))await once(ff.stdin,'drain')
ff.stdin.end()
if((await end)[0])throw Error('encode failed')
