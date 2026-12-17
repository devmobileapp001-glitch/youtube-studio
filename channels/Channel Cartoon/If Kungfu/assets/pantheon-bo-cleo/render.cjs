const {chromium}=require('../../../../ThreeJS/node_modules/playwright')
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname)
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 try{
  const p=await b.newPage()
  p.on('pageerror',e=>console.error('PAGEERROR:',e.message))
  await p.goto('file://'+path.join(dir,'Studio.html?capture'))
  const shots=[
   ['both-front.jpg',1280,0,'idle',Math.PI/2,.08,false,'both','face'],
   ['both-34.jpg',1280,0,'idle',Math.PI/2-.42,.10,false,'both','face'],
   ['both-faces.jpg',1280,0,'idle',Math.PI/2,.06,true,'both','face'],
   ['both-back.jpg',1280,0,'idle',-Math.PI/2,.10,false,'both','face'],
   ['bo-face.jpg',960,0,'idle',Math.PI/2-.22,.05,true,'bo','face'],
   ['bo-side.jpg',960,.28,'walk',0,.08,false,'bo','face'],
   ['bo-run.jpg',960,.18,'run',.22,.08,false,'bo','face'],
   ['bo-back.jpg',960,0,'idle',-Math.PI/2,.10,false,'bo','face'],
   ['cleo-face.jpg',960,0,'idle',Math.PI/2-.22,.05,true,'cleo','face'],
   ['cleo-front.jpg',960,0,'idle',Math.PI/2,.08,false,'cleo','face'],
   ['cleo-34.jpg',960,0,'idle',Math.PI/2-.55,.08,false,'cleo','face'],
   ['cleo-side.jpg',960,.28,'walk',0,.08,false,'cleo','face'],
   ['cleo-walk-0.jpg',960,0,'walk',Math.PI/2-.45,.08,false,'cleo','face'],
   ['cleo-walk-1.jpg',960,.26,'walk',Math.PI/2-.45,.08,false,'cleo','face'],
   ['cleo-walk-2.jpg',960,.52,'walk',Math.PI/2-.45,.08,false,'cleo','face'],
   ['cleo-walk-3.jpg',960,.78,'walk',Math.PI/2-.45,.08,false,'cleo','face'],
   ['cleo-run.jpg',960,.18,'run',.22,.08,false,'cleo','face'],
   ['cleo-back.jpg',960,0,'idle',-Math.PI/2,.10,false,'cleo','face'],
  ]
  const tmp='/tmp/pantheon-bo-cleo/'
  fs.mkdirSync(tmp,{recursive:true})
  for(const [file,...args] of shots){
   const data=await p.evaluate(a=>window.capture(...a),args)
   fs.writeFileSync(path.join(tmp,file),Buffer.from(data.split(',')[1],'base64'))
  }
  console.log('Captured',shots.length,'shots to',tmp)
 } finally { await b.close() }
})()
