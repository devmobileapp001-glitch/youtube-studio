const fs=require('fs'),path=require('path'),{chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../ThreeJS'),path.resolve(__dirname,'../channels/Channel Cartoon/If Kungfu/.toon-tools')]}))
const root=__dirname
const server=require('http').createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end('<style>body{margin:0;background:#eee}canvas{width:420px;height:420px}</style><script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script><canvas></canvas>')}
 if(!/^\/(viewer\.js|vendor\/[a-zA-Z0-9.\/]+|models\/[a-f0-9]+\.glb)$/.test(req.url)||req.url.includes('..')){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'model/gltf-binary');fs.createReadStream(root+req.url).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:420,height:420}})
 await p.goto('http://127.0.0.1:'+server.address().port)
 await p.evaluate(async()=>window.v=(await import('/viewer.js')).viewer(document.querySelector('canvas')))
 for(let m of JSON.parse(fs.readFileSync(root+'/models/models.json'))){
  const name=root+'/models/'+m.key+'.png'
  if(fs.existsSync(name)&&fs.statSync(name).mtimeMs>=fs.statSync(name.replace('.png','.glb')).mtimeMs)continue
  const data=await p.evaluate(async m=>{await v.load('/models/'+m.key+'.glb',m.angle??.22,m.channel==='If Kungfu'&&m.version?.startsWith('Toon · '));return document.querySelector('canvas').toDataURL()},m)
  fs.writeFileSync(name,Buffer.from(data.split(',')[1],'base64'))
 }
}finally{await browser.close();server.close()}
})
