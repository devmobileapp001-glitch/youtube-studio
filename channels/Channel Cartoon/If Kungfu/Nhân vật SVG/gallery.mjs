// 2026-12-14 | If Kungfu | 20 SVG cast members | contact sheets
import {cast,render} from './rig.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
for(let [i,[name]] of cast.entries())cast[i]=JSON.parse(fs.readFileSync(name+'/design.json'))
for(let [file,face,bones,angle] of [['portraits',true,false,-8],['cast20',false,false,-12],['bones20',false,true,-27],['portraits-45',true,false,45],['portraits-90',true,false,90],...process.argv.slice(2).map(a=>['/tmp/test'+a,true,false,+a])]){
 let w=460,h=face?510:710
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+5*w+'" height="'+4*h+'"><rect width="100%" height="100%" fill="#efe4d5"/>'
 for(let j=0;j<20;j++){
  let index=j+13,[name,sx,sy]=cast[index],x=j%5*w,y=Math.floor(j/5)*h
  let svg=render({index,angle,mode:bones?3:face?0:1,phase:bones?.37:0,bones}).replaceAll('id="','id="c'+j).replaceAll('url(#','url(#c'+j)
  const scale=704/(196*cast[index][12].body.heads)*sy
  let box=face?[300-152*scale,778-704*sy-55*scale,304*scale,308*scale]:[0,0,600,840]
  s+='<g transform="translate('+x+' '+y+')"><rect x="6" y="6" width="'+(w-12)+'" height="'+(h-12)+'" rx="20" fill="'+(bones?'#514963':j%2?'#fffaf2':'#fff5e7')+'"/><svg stroke-linecap="round" stroke-linejoin="round" x="7" y="8" width="446" height="'+(h-74)+'" viewBox="'+box.join(' ')+'">'+svg.slice(svg.indexOf('>')+1,-6)+'</svg><text x="230" y="'+(h-25)+'" font-family="Arial" font-size="32" font-weight="bold" text-anchor="middle" fill="'+(bones?'white':'#302538')+'">'+name+'</text></g>'
 }
 fs.writeFileSync(file+'.png',new Resvg(s+'</svg>').render().asPng())
}
