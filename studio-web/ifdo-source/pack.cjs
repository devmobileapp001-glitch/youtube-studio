const fs=require('fs'),path=require('path'),crypto=require('crypto'),{chromium}=require(path.resolve('ThreeJS/node_modules/playwright'))
const dest=__dirname,base='channels/If do/',engine=base+'dung-phim-toon-threejs/engine/',thugs=base+'videos/100k-punches-10-years/nhan-vat-3d/thugs-iron-fang.js'
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage()
await p.route('**/*',async r=>{
 let name=decodeURIComponent(new URL(r.request().url()).pathname)
 if(name==='/')return r.fulfill({contentType:'text/html',body:'<div id="wrap"></div><script type="importmap">{"imports":{"three":"/lib/build/three.module.js","three/addons/":"/lib/examples/jsm/","engine/":"/youtube-studio/'+engine+'"}}</script>'})
 let file=name.startsWith('/lib/')?'ThreeJS/node_modules/three/'+name.slice(5):name.replace(/^\/youtube-studio\//,'')
 if(name==='/make.js')file=dest+'/make.js'
 if(name==='/sets.js')file=dest+'/sets.js'
 if(!file.endsWith('.js')||file.includes('..')||!fs.existsSync(file))return r.abort()
 await r.fulfill({path:file,contentType:'text/javascript'})
})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
await p.goto('http://local.test/')
if(process.argv.includes('sets')){
 const scenes=await p.evaluate(async()=>Object.keys((await import('/sets.js')).places))
 for(const key of scenes){
 try{
 const b64=await p.evaluate(async k=>(await import('/sets.js')).snapshot(k),key)
 fs.writeFileSync(dest+'/locations/'+key+'.jpg',Buffer.from(b64.split(',')[1],'base64'));console.log(key)
 }catch(e){console.log(key,e.message.slice(0,250))}
 }
 return
}
const rows=[]
for(const name of ['Kai','June','Max','Cleo','Tanner','Okafor','Mom','Reyes','Walt','Brute','Slick','Alien','Vexar']){
 const key=crypto.createHash('sha256').update('If do:'+name).digest('hex').slice(0,16)
 try{
 const file=dest+'/models/'+key+'.glb'
 let result=await p.evaluate(async n=>(await import('/make.js')).build(n),name)
 fs.writeFileSync(file,Buffer.from(result.data.split(',')[1],'base64'))
 const source=name==='Kai'?base+'nhan-vat/kai/kai-gioi-thieu.js':['Brute','Slick'].includes(name)?thugs:engine+({Alien:'alien-assets.js',Vexar:'boss-and-titan.js'}[name]||'cast.js')
 const row={name,key,version:'If do · Three.js',source,channel:'If do',part:name,bones:0,joints:result.count,duration:result.duration,tracks:result.tracks,bytes:fs.statSync(file).size}
 console.log(name,row.joints,row.tracks,row.bytes);rows.push(row)
 fs.writeFileSync(dest+'/models/models.json',JSON.stringify(rows,null,2))
 }catch(e){console.log(name,e.message.slice(0,380))}
}
}finally{await browser.close()}
})()
