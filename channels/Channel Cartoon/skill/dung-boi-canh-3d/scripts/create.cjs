// 2026-12-14 · If Kungfu · Scaffold an independent Three.js environment.
const fs=require('node:fs'),path=require('node:path')
const [dir,style='court']=process.argv.slice(2)
if(!dir||!['court','pavilion'].includes(style))throw Error('node create.cjs <new-directory> [court|pavilion]')
const out=path.resolve(dir)
fs.mkdirSync(path.dirname(out),{recursive:true})
fs.mkdirSync(out) // fail before copying if the destination already exists
fs.cpSync(path.resolve(__dirname,'../assets/scene'),out,{recursive:true})
const cfg=path.join(out,'scene.json'),spec=JSON.parse(fs.readFileSync(cfg))
if(style==='pavilion'){
 Object.assign(spec,{title:'Đình Hải Vân',halls:[],pavilions:[[-8.3,-2.4,.42],[7.9,-2.6,-.52]],lotus:false,seed:8387,wood:'88402e',roof:'1c555a',fog:'ffebd3'})
}
fs.writeFileSync(cfg,JSON.stringify(spec,null,2)+'\n')
console.log(out)
