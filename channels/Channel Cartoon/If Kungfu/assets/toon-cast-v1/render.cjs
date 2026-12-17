if(process.argv[2]==='test'){require('./src/test.cjs');return}
const {chromium}=require('../../../../ThreeJS/node_modules/playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))})
 const film=process.argv[2]==='film',hd=process.argv[2]==='hd',dir='/tmp/cast-v1/'
 fs.mkdirSync(dir,{recursive:true})
 for(const [j,name] of ['Kian','Nari','Amara','Orin'].entries()){
 const base='file://'+path.resolve(name+'/viewer.html')
 await p.goto(base+'?capture')
 for(let i=0;i<(film?72:5);i++){
 let t=i/30,mode=film?(i<42?'idle':'walk'):i===4?'run':'idle'
 let a=film?(i<42?.56+1.48*i/42:1.1-.9*(i-42)/30):[1.44,1.01,-.06,1.18,0][i]
 let args=[film?1280:hd?1920:864,film?t:.12,mode,a,.018,film?i<42:i<3]
 let data=await p.evaluate(args=>window.capture(...args),args)
 fs.writeFileSync(dir+(film?'f'+(i+72*j):name+i)+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 console.log(name)
 }
}finally{await b.close()}})()
