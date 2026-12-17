const fs=require('fs')
Function(fs.readFileSync('model.js','utf8')+`
let start=performance.now()
for(let j=0;j<36;j++){
 let s={mode:1,angle:j*10,pitch:0,phase:j/36}
 let pic=render(s,720,720);outlines(pic)
 if(j%3===0){
 let tr=transform(s)
 console.log(j,model.bones.map((b,i)=>b.name.startsWith('ankle')?[0,102].map(z=>Math.round(tr[i]([b.p[0],1034,z])[1])):null).filter(Boolean))
 }
}
console.log((performance.now()-start)/36)
`)()
