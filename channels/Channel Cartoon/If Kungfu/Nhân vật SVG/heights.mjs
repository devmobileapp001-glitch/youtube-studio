// 2026-12-14 | If Kungfu | Character scale reference | shared floor
import {cast,render} from './rig.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
const roster=cast.map(([name],index)=>{
 const row=cast[index]=JSON.parse(fs.readFileSync(name+'/design.json'))
 return {name,index,...row[12]?.body}
}).filter(c=>c.heightCm).sort((a,b)=>a.heightCm-b.heightCm)
const csv=['name,height_cm,head_units,shoulder_to_hip_units,hand_style']
let img='<svg xmlns="http://www.w3.org/2000/svg" width="3640" height="1850" font-family="Arial" text-anchor="middle" fill="#292138"><rect width="100%" height="100%" fill="#fff9f0"/>'
for(let r=0;r<2;r++){
 img+='<g transform="translate(0 '+r*920+')">'
 for(const h of [0,50,100,150,175,195]){
  const y=790-h*704/195
  img+='<path d="M120 '+y+'h3460" fill="none" stroke="'+(h?'#dfd5c7':'#918579')+'" stroke-width="2"/><text x="63" y="'+(y+9)+'" font-size="25">'+h+' cm</text>'
 }
 for(let j=0;j<10;j++){
  const {name,index,heightCm,heads,spine,slimHands}=roster[j+10*r]
  csv.push([name,heightCm,heads.toFixed(3),spine,slimHands?'slender':'standard'].join(','))
  const s=render({index,mode:0}).replaceAll('id="','id="g'+index).replaceAll('url(#','url(#g'+index)
  img+='<g transform="translate('+j*348+' 12)" stroke-linecap="round" stroke-linejoin="round">'+s.slice(s.indexOf('>')+1,-6)+'<text x="300" y="824" font-size="34" font-weight="bold">'+name+'</text><text x="300" y="865" font-size="29" fill="#765741">'+heightCm+' cm</text></g>'
 }
 img+='</g>'
}
fs.writeFileSync('heights20.png',new Resvg(img+'</svg>').render().asPng())
fs.writeFileSync('heights20.csv',csv.join('\n')+'\n')
