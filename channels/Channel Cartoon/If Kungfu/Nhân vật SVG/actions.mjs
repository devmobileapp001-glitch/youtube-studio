// 2026-12-14 | If Kungfu | Action poses and motion studies
import {render,cast,actions} from './rig.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(const [i,[name]] of cast.entries())cast[i]=JSON.parse(fs.readFileSync(name+'/design.json'))
const line=[17,13,29,14,23,18,27,31,19,15]
const titles=['Run','Jump','Fly','Punch','Kick','Push-up','Squat','Jumping jack','Stretch','Wave']
const tile=(i,j,angle,phase,bones=false)=>{
 const s=render({index:i,mode:7+j,phase,angle,bones}).replaceAll('id="','id="a'+j).replaceAll('url(#','url(#a'+j)
 return s.slice(s.indexOf('>')+1,-6)
}
const start=(w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" stroke-linejoin="round" stroke-linecap="round" text-anchor="middle" font-family="Arial"><rect width="100%" height="100%" fill="#eee4d5"/>'
let sheet=start(2500,1440)
for(let [j,[slug,d,angle,phase]] of actions.entries()){
 const index=Number(process.argv[2])||line[j]
 sheet+='<g transform="translate('+j%5*500+' '+Math.floor(j/5)*720+')"><rect x="6" y="6" width="488" height="708" rx="22" fill="#fff9ee"/><g transform="translate(13 -6) scale(.79)">'+tile(index,j,angle,Number(process.argv[3]||phase))+'</g><text x="250" y="674" font-size="31" font-weight="bold" fill="#302440">'+titles[j]+'</text></g>'
}
fs.writeFileSync(Number(process.argv[2])?'/tmp/motioncheck.png':'actions.png',new Resvg(sheet+'</svg>').render().asPng())

if(process.argv.includes('--video')){
 const {spawn}=await import('node:child_process')
 const {once}=await import('node:events')
 const fps=24
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','actions.mp4'],{stdio:['pipe','inherit','inherit']})
 for(const [j,[slug,d,angle]] of actions.entries()){
  const index=line[j],name=cast[index][0]
  const loops=[4,2,1,3,2,2,2,3,1,1][j],frames=Math.round(d*loops*fps)
  for(let f=0;f<frames;f++){
   const time=f/frames,phase=time*loops%1
   const s=render({index,mode:j+7,angle,phase})
   const scale=[.84,.9,1.57,.84,1.01,1.56,1.034,.966,.958,.86][j]
   const y=[410,397,420,410,420,449,410,425,420,408][j]
   const z=Number(s.match(/data-zoom="([.0-9]+)"/)[1])
   const floor=(j===5?515:([420,481,420,420,420,515,420,459,459,420][j]+z*cast[index][2]*363))
   const width=j===5?220:108
   const text=(x,y,size,c,txt)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="start" font-weight="bold">'+txt+'</text>'
   const bg=start(1280,720)+'<rect width="1280" height="720" fill="#fff6e9"/><path d="M0 0H445L370 720H0Z" fill="#201e31"/>'+text(45,82,23,'#fbb980','IF KUNGFU')+text(45,282,26,'#fbb980',String(j+1).padStart(2,'0')+'   /   10')+text(42,354,j===7?43:56,'#fff6e9',titles[j])+text(45,407,30,'#c7bccf',name)+'<rect x="45" y="631" width="276" height="6" fill="#49445b"/><rect x="45" y="631" width="'+276*time+'" height="6" fill="#fbb980"/>'
   const art='<g transform="translate(843 360) scale('+scale+') translate(-300 '+(-y)+')">'+(j===2?'':'<ellipse cx="300" cy="'+floor+'" rx="'+width+'" ry="10" fill="#e6d7c8"/>')+s.slice(s.indexOf('>')+1,-6)+'</g>'
   const pixels=new Resvg(bg+art+'</svg>').render().pixels
   if(!ff.stdin.write(pixels))await once(ff.stdin,'drain')
  }
 }
 ff.stdin.end()
 const [code]=await once(ff,'close')
 if(code)throw Error('FFmpeg '+code)
}
