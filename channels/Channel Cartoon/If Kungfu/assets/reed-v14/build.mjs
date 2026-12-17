// 2026-12-13 | V14 | export offline viewer, poses and contact sheets
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {render,sequence,moves} from './rig.mjs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
const write=(file,content)=>fs.writeFileSync(file,content)
const toPng=(file,svg,width)=>write(file,new Resvg(svg,{font:{loadSystemFonts:false},fitTo:{mode:'width',value:width}}).render().asPng())
const html=fs.readFileSync('viewer.template.html','utf8').replace('/*SOURCE*/',()=>fs.readFileSync('rig.mjs','utf8').replaceAll('export ',''))
new Function(html.split('<script>')[1].split('</script>')[0])
write('Reed.html',html)
const hero=render({angle:-11,look:-5,mode:1})
write('Reed.svg',hero);toPng('Reed.png',hero,1200)
function gallery(name,items){
 let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1680"><rect width="100%" height="100%" fill="#f2e8da"/>'
 for(let [j,config] of items.entries()){
  const pic=render(config)
  write(name+'/'+String(j+1).padStart(2,'0')+'.svg',pic)
  sheet+=pic.replace('<svg ',`<svg x="${j%4*600}" y="${Math.floor(j/4)*840}" `).replaceAll('id="','id="a'+j).replaceAll('url(#','url(#a'+j)
 }
 toPng(name+'.png',sheet+'</svg>',2400)
}
for(let d of ['views','poses'])fs.mkdirSync(d,{recursive:true})
gallery('views',Array.from({length:8},(_,j)=>({mode:1,angle:45*j})))
gallery('poses',[{mode:0},{mode:1,angle:-11},{mode:2,angle:59,phase:.06},{mode:3,angle:20},{mode:4},{mode:5,angle:43,phase:.48},{mode:6,phase:.75,angle:-20},{mode:4,angle:165,bones:true}])
