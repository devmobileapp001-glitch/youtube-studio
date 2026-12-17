const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const three='../../../../../ThreeJS/node_modules/three/'
let lib=Buffer.from(read(three+'build/three.module.min.js')).toString('base64')
let html=read('view.html').replace('LIB',lib).replace('/*SCENE*/',()=>read('clouds.js')+'\n'+read('world.js'))
fs.writeFileSync('Studio.html',html)
fs.copyFileSync(three+'LICENSE','THREE-LICENSE.txt')
