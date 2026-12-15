// 2026-12-14 | If Kungfu | Shared rig | Hand articulation review
import {cast,render} from './rig.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440"><rect width="100%" height="100%" fill="#f1e5d9"/>'
for(const [j,index] of [13,23,25,31].entries()){
 const [name,sx,sy]=cast[index]=JSON.parse(fs.readFileSync(cast[index][0]+'/design.json'))
 for(const [i,[mode,grip,angle,label]] of [[6,0,0,'Open'],[1,-1,-12,'Hip'],[6,.55,15,'Curl'],[6,1,-20,'Fist']].entries()){
  const opts={index,mode,grip,angle,phase:0}
  const bones=render({...opts,bones:true})
  const [x,y]=[...bones.matchAll(/<path d="M([-.\d]+) ([-.\d]+)L[^"]+" fill="none" stroke="#16f9d7"/g)].at(-1).slice(1).map(Number)
  const key='p'+j+i
  const svg=render(opts).replaceAll('id="','id="'+key).replaceAll('url(#','url(#'+key)
  const view=[300+(x-300)*sx-58*sy,778+(y-778)*sy-33*sy,116*sy,122*sy].join(' ')
  sheet+='<g transform="translate('+i*400+' '+j*360+')"><rect x="5" y="5" width="390" height="350" rx="18" fill="#fff8ec"/><svg stroke-linecap="round" stroke-linejoin="round" x="10" y="12" width="380" height="300" viewBox="'+view+'">'+svg.slice(svg.indexOf('>')+1,-6)+'</svg><text x="200" y="339" text-anchor="middle" font-family="Arial" font-size="20" fill="#261832">'+name+' / '+label+'</text></g>'
 }
}
fs.writeFileSync('hands20.png',new Resvg(sheet+'</svg>').render().asPng())
