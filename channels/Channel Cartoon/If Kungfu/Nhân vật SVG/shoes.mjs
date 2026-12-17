// 2026-12-14 | If Kungfu | Footwear contact sheet
import fs from 'node:fs'
import {cast,render} from './rig.mjs'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
let page='<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1180" stroke-linejoin="round" stroke-linecap="round" font-family="Arial" text-anchor="middle" fill="#392d40"><rect width="100%" height="100%" fill="#efe4d5"/>'
for(let j=0;j<20;j++){
 const index=j+13,[name,sx,sy]=cast[index]=JSON.parse(fs.readFileSync(cast[index][0]+'/design.json'))
 let s=render({index,angle:39,mode:0}).replaceAll('id="','id="s'+j).replaceAll('url(#','url(#s'+j)
 page+='<g transform="translate('+j%5*400+' '+Math.floor(j/5)*295+')"><rect x="5" y="5" width="390" height="285" rx="20" fill="#fff9ef"/><svg x="8" y="15" width="384" height="214" viewBox="'+[300-86*sx,778-96*sy,212*sx,116*sy].join(' ')+'">'+s.slice(s.indexOf('>')+1,-6)+'</svg><text x="200" y="267" font-size="25" font-weight="bold">'+name+'</text></g>'
}
fs.writeFileSync('shoes20.png',new Resvg(page+'</svg>').render().asPng())
