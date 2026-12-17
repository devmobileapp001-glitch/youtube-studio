const fs=require('fs'),{Resvg}=require('@resvg/resvg-js')
const source=['model.js','vector.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
const {snapshot,model}=Function(source+';return {snapshot,model}')()
console.log(model.bones.length,model.meshes.length,model.meshes.reduce((n,m)=>n+m.tri.length/3,0))
for(let [name,angle,mode,close,phase] of [['Mira',22,0,0,0],['Portrait',23,0,1,0],['Profile',90,0,1,0],['Wave',-14,2,0,.13],['Back',153,0,0,0],['Walk',30,1,0,.22]]){
 let svg=snapshot({angle,pitch:0,mode,close,phase},close?1280:1050,close?1140:1680),png=new Resvg(svg).render().asPng()
 console.log(name,svg.length,png.length)
 fs.writeFileSync(name+'.svg',svg);fs.writeFileSync(name+'.png',png)
}
if(fs.existsSync('ui.html'))fs.writeFileSync('Studio.html',fs.readFileSync('ui.html','utf8').replace('/*MODEL*/',()=>source))
