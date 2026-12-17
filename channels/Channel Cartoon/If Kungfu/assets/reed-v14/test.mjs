import {render} from './rig.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
let tiles=JSON.parse(process.argv[2]),cols=+process.argv[3],w=+process.argv[4],h=w*1.4
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*cols)+'" height="'+(h*Math.ceil(tiles.length/cols))+'">'
tiles.forEach((o,j)=>{let pic=render(o).replace('width="600" height="840"',`width="${w}" height="${h}" x="${j%cols*w}" y="${Math.floor(j/cols)*h}"`).replaceAll('id="','id="z'+j).replaceAll('url(#','url(#z'+j);svg+=pic})
fs.writeFileSync('/tmp/r14.png',new Resvg(svg+'</svg>',{font:{loadSystemFonts:false},background:'#f1e6db'}).render().asPng())
