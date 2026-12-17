const {chromium}=require('../../../../ThreeJS/node_modules/playwright')
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname)
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:860}})
  p.on('pageerror',e=>console.error('PAGEERROR:',e.message))
  await p.goto('file://'+path.join(dir,'viewer.html'))
  await p.waitForTimeout(300)
  // 1. Sample page 1 (12 characters including Max, Tanner, Mom, Kid vibes)
  await p.evaluate(()=>window.captureMode({page:0,mode:'idle',turn:0}))
  await p.waitForTimeout(120)
  await p.screenshot({path:path.join(dir,'sample.jpg'),type:'jpeg',quality:92})
  // 2. Side-by-side with Bo & Cleo!
  await p.evaluate(()=>window.captureMode({withLeads:true,mode:'idle',turn:.22}))
  await p.waitForTimeout(120)
  await p.screenshot({path:path.join(dir,'with-bo-cleo.jpg'),type:'jpeg',quality:92})
  // 3. Crowd walking in 3/4 view!
  await p.evaluate(()=>window.captureMode({withLeads:true,mode:'walk',time:.25,turn:-.52}))
  await p.waitForTimeout(120)
  await p.screenshot({path:path.join(dir,'walk.jpg'),type:'jpeg',quality:92})
  // 4. All 60 overview!
  await p.setViewportSize({width:1680,height:1050})
  await p.evaluate(()=>window.captureMode({many:true,mode:'idle',turn:0}))
  await p.waitForTimeout(150)
  await p.screenshot({path:path.join(dir,'all.jpg'),type:'jpeg',quality:92})
  console.log('Captured sample.jpg, with-bo-cleo.jpg, walk.jpg, all.jpg')
 } finally { await b.close() }
})()
