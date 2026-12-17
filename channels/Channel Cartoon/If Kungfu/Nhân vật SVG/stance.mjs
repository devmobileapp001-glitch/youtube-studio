// 2026-12-14 | If Kungfu | Standing and walking | rig pose comparison
import {cast,render} from './rig.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="2040" height="2512" stroke-linecap="round" stroke-linejoin="round" font-family="Arial" text-anchor="middle" fill="#312338"><rect width="100%" height="100%" fill="#efe4d5"/>'
for(const [j,index] of [13,17,27,19,14].entries()){
 const name=cast[index][0]
 cast[index]=JSON.parse(fs.readFileSync(name+'/design.json'))
 for(const [r,[mode,angle,phase,label]] of [[0,0,0,'Idle'],[1,-12,0,'Hip'],[2,0,.25,'Walk'],[2,40,.06,'Step']].entries()){
  const id='c'+j+r
  const svg=render({index,mode,angle,phase}).replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id)
  sheet+='<g transform="translate('+j*408+' '+r*628+')"><rect x="6" y="6" width="396" height="616" rx="18" fill="#fff8ec"/><svg width="408" height="572" viewBox="0 0 600 840">'+svg.slice(svg.indexOf('>')+1,-6)+'</svg><text x="204" y="591" font-size="23">'+name+' / '+label+'</text></g>'
 }
}
fs.writeFileSync('stance20.png',new Resvg(sheet+'</svg>').render().asPng())
