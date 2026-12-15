// 2026-12-14 | If Kungfu | Cloth motion review
import {render,cast} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(const [j,[name]] of cast.entries())cast[j]=JSON.parse(fs.readFileSync(name+'/design.json'))
const examples=[[2,.05,64],[7,.12,68],[5,.5,60],[11,.49,66],[13,.5,71],[14,.5,0]]
const people=process.argv.slice(2).map(Number)
if(!people.length)people.push(13,27,29,25,19,21)
let page='<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="'+people.length*420+'" stroke-linejoin="round" stroke-linecap="round" font-family="Arial" text-anchor="middle" fill="#312338"><rect width="100%" height="100%" fill="#efe4d5"/>'
for(const [r,index] of people.entries())for(const [j,[mode,phase,angle]] of examples.entries()){
 const s=render({index,mode,phase,angle}).replaceAll('id="','id="e'+r+j).replaceAll('url(#','url(#e'+r+j)
 const [name,sx,sy]=cast[index]
 const w=mode===11?350:mode===5?415:mode<7?460:420
 const x=mode===11?190:300-w/2,y=mode===13?337:mode===5?300:mode===11?270:mode<7?300:269
 page+='<g transform="translate('+360*j+' '+420*r+')"><rect x="4" y="4" width="352" height="412" rx="16" fill="#fff8eb"/><svg x="6" y="6" width="348" height="365" viewBox="'+[x,y,w,w*1.05].join(' ')+'">'+s.slice(s.indexOf('>')+1,-6)+'</svg><text x="180" y="393" font-weight="bold" font-size="21">'+name+' / '+['Walk','Run','Knee','Kick','Squat','Jack'][j]+'</text></g>'
}
fs.writeFileSync(people.length===6?'skirt-review.png':'/tmp/other-skirts.png',new Resvg(page+'</svg>').render().asPng())
