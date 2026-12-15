const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(process.cwd(),'ThreeJS/node_modules/playwright'))
const root=__dirname;fs.mkdirSync(root+'/review',{recursive:true})
const server=require('http').createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end('<style>body{margin:0;background:#eee}canvas{width:210px;height:210px}</style><script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script><canvas></canvas>')}
 if(!/^\/(viewer\.js|vendor\/[a-zA-Z0-9.\/]+|models\/[a-f0-9]+\.glb)$/.test(req.url)||req.url.includes('..')){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'model/gltf-binary');fs.createReadStream(root+req.url).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:210,height:210}})
 await p.goto('http://127.0.0.1:'+server.address().port)
 await p.evaluate(async()=>window.v=(await import('/viewer.js')).viewer(document.querySelector('canvas')))
 for(let m of JSON.parse(fs.readFileSync(root+'/models/models.json'))){
  const row=await p.evaluate(async m=>{
   const duration=await v.load('/models/'+m.key+'.glb',m.angle??.22)
   return [0,.14,.34,.5,.71,.91].map(f=>{v.seek(duration*f);return document.querySelector('canvas').toDataURL()})
  },m)
  row.forEach((data,i)=>fs.writeFileSync(root+'/review/'+m.key+'-'+i+'.png',Buffer.from(data.split(',')[1],'base64')))
  console.log(m.name,new Set(row).size)
 }
}finally{await browser.close();server.close()}
})
