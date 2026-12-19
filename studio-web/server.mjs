import {createEditor} from './editor.mjs'
import {status,enqueue,stop,finished} from './work.mjs'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {execFileSync,spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'

const base=path.dirname(fileURLToPath(import.meta.url))
const nested=fs.existsSync(path.resolve(base,'../channels/Channel Cartoon/If Kungfu'))
process.chdir(path.resolve(base,nested?'../channels/Channel Cartoon/If Kungfu':'../channels/If Kungfu'))
const {cast,render}=await import(path.resolve('xuong-dung-phim-cartoon/skills/ve-nhan-vat-svg/assets/rig.mjs'))
const allowed=p=>{const real=fs.realpathSync(p);return real.startsWith(path.resolve(base,'../channels')+'/')||real.startsWith(base+'/')||real.startsWith(path.resolve('../../ThreeJS/Stride')+'/')}
const web=nested?'../../../studio-web/':'../../studio-web/',root='Nhân vật SVG',rig='xuong-dung-phim-cartoon/skills/ve-nhan-vat-svg/assets/',host='127.0.0.1:'+(process.env.PORT||4178)
const read=(p,d={})=>{try{return JSON.parse(fs.readFileSync(p))}catch{return d}}
const dbfile=web+'library.json',db=fs.existsSync(dbfile)?JSON.parse(fs.readFileSync(dbfile)):{},save=()=>{fs.writeFileSync(dbfile+'.tmp',JSON.stringify(db,null,2));fs.renameSync(dbfile+'.tmp',dbfile)}
const extract=promisify(execFile),waiting=[],posters=new Map()
let busy=0
async function poster(key){
 const src=files.get(key)
 if(!src||!(/\.(mov|webm|mp4|m4v)$/i.test(src)))throw Error('Video không tồn tại')
 const cache=web+'cache/'+hash(src+fs.statSync(src).mtimeMs)+'.jpg'
 if(fs.existsSync(cache))return cache
 if(posters.has(cache))return posters.get(cache)
 const task=(async()=>{
  if(busy>=3)await new Promise(resolve=>waiting.push(resolve))
  busy++
  try{
   fs.mkdirSync(web+'cache',{recursive:true})
   for(const t of ['0.45','0']){
    try{
     await extract('ffmpeg',['-nostdin','-loglevel','error','-y','-ss',t,'-threads','2','-i',src,'-frames:v','1','-vf','scale=640:-2','-q:v','4',cache+'.tmp.jpg'],{timeout:18000})
     fs.renameSync(cache+'.tmp.jpg',cache);return cache
    }catch{}
   }
   throw Error('Không đọc được video')
  }finally{busy--;waiting.shift()?.();posters.delete(cache)}
 })()
 posters.set(cache,task);return task
}
const files=new Map(),hash=p=>createHash('sha256').update(p.replace(web,'studio-web/').replace(/^\.\.\/\.\.\//,'../')).digest('hex').slice(0,20)
const url=p=>{if(!p||!fs.existsSync(p)||!allowed(p))return '';let k=hash(p);files.set(k,p);return '/file/'+k}
const all=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).filter(e=>!e.name.startsWith('.')&&!['node_modules','__pycache__','frames','render-frames','venv','studio-web'].includes(e.name)).flatMap(e=>e.isDirectory()?all(d+'/'+e.name):e.isFile()?[d+'/'+e.name]:[]):[]
let catalog=[],probes={}
const loadedChannels=new Set()
const titles={'ifk-v3':'If Kungfu · V3','ifk-studio-test':'If Kungfu · Studio Test','van-dai-camera':'Vân Đài · Camera','first-light':'First Light','Cloudcourt':'Vân Đài · Chuyển cảnh'}
const pretty=s=>titles[s]||s.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
const worldRoot='assets/toon-world-kit/'
const worldGroups={nature:'Thiên nhiên',fx:'Hiệu ứng',vehicles:'Xe cộ',furniture:'Nội thất',buildings:'Kiến trúc',props:'Đạo cụ'}
const worldItems=()=>read(worldRoot+'world.json',[]).filter(w=>/^[a-z0-9-]+$/.test(w.id)&&Object.hasOwn(worldGroups,w.category))
const worldMapsRoot='assets/toon-world-maps/'
const worldMapGroups={urban:'Đô thị',nature:'Thiên nhiên',landmark:'Cầu & Sông',interior:'Nội thất'}
const worldMapItems=()=>read(worldMapsRoot+'maps.json',[]).filter(m=>/^[a-z0-9-]+$/.test(m.id)&&Object.hasOwn(worldMapGroups,m.category))
const home='If Kungfu'
const dirs=d=>fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isDirectory()&&!e.name.startsWith('.')&&!['skill','Channel Cartoon'].includes(e.name)).map(e=>e.name)
const channels=()=>nested?[...new Set([...dirs('..'),...dirs('../..')])]:dirs('..')
const channelPath=c=>(nested&&!fs.existsSync('../'+c)?'../../':'../')+c

const textfile=p=>fs.statSync(p).size<2000000?fs.readFileSync(p,'utf8'):''
// A model has per-workspace IDs and may also have a portrait in People.
const trashKey=x=>x.modelKey?'model:'+x.modelKey:x.type==='people'?'person:'+x.id:null
const deletedAt=x=>db.characterTrash?.[trashKey(x)]
// Group drafts inside one channel and distinguish finished exports from test footage.
function scriptInfo(relPath,p){
 const parts=relPath.split('/'),stem=path.parse(p).name,project=parts[1]
 const root=/^(kich-ban|scripts?)$/i.test(parts[0])
 const flat=parts.length===1||root&&parts.length===2
 const slug=stem.replace(/^(script|kich-ban|kịch-bản|voiceover|vo|screenplay)[-_ ]+/i,'').replace(/[-_ ](?:script|kich-ban)(?=[-_ ]|$).*$/i,'').replace(/[-_ ]v\d+(?:\.\d+)*.*$/i,'')
 const key=flat?slug||stem:parts[0]==='videos'||root?project:parts.slice(0,-1).join('/')
 const version=stem.match(/(?:^|[-_ ])v(\d+(?:\.\d+)*)/i)?.[1]||''
 const brief=/^(hop-dong|brief|outline|de-cuong)$/i.test(stem)
 const script=/^(script|kich-ban|kịch-bản|screenplay|vo|voiceover|narration)(?:[-_ .]|$)/i.test(stem)||flat&&/-script-/i.test(stem)
 const skip=/^(research|doi-thu|assets|bo-cong-cu|thuong-hieu|branding|data)\//i.test(relPath)||/^(thiet-ke|review|readme|index|ke-hoach|huong-dan|timeline|notes|upload|metadata|series-|tap-\d)/i.test(stem)||/truoc-|backup|archive/i.test(stem)
 if(skip||(!brief&&!script&&!root))return {}
 const title=textfile(p).match(/^#\s+(.+)$/m)?.[1].replace(/^Hợp đồng Kịch bản\s*[—:-]\s*/i,'').trim()
 return {queueKey:key,queueTitle:title||pretty(flat?slug||stem:key.split('/').pop()),version,
  queueRank:brief?1:/^(vo|voiceover|narration)(-|$)/i.test(stem)?2:/-vi\b/i.test(stem)?3:4}
}
function pendingScripts(rows){
 const groups=new Map(),finished=new Set(),partial=new Set(),linkedIds=new Set()
 const progress=read(web+'script-progress.json',{})
 const key=(x,k)=>x.channel+'/'+k.toLowerCase()
 const merge=x=>({...x,...db[x.id]})
 const films=rows.filter(x=>x.type==='films').map(merge)
 const output=f=>f.variants?.filter(v=>v.size>0&&!/(^|\/)(stills|stickers|assets|nhan-vat-3d|footage|review|tests?|samples?|refs?|clips?)\//i.test(v.name)&&!/(^|[-_/.])(preview|demo|test|teaser|sample|draft|proof|qa|seg\d+)([-_.0-9]|$)/i.test(v.name))||[]
 const ready=new Set(films.filter(f=>output(f).length).map(f=>f.id))
 for(const f of films){
  const files=output(f),manual=ready.has(f.linkedVideo)||f.status==='Đã đăng'
  if(!manual&&!files.length)continue
  const pieces=!manual&&files.every(v=>/(^|[-_/])(part[-_]?\d*|s\d+[a-z]?|scene\d+|\d+phut|hook)([-_.]|$)/i.test(v.name))
  const buckets=pieces?partial:finished
  if(f.project){
   buckets.add(key(f,f.project))
   const episode=f.project.match(/^(.+?)-(?:p|ep|tap-?)(\d+)(?:-|$)/i)
   if(episode)buckets.add(key(f,episode[1]+'#'+Number(episode[2])))
  }
  if(!pieces)for(const id of f.links||[])linkedIds.add(id)
 }
 for(const row of rows){
  if(row.type!=='scripts'||(!row.queueKey&&!row.upload))continue
  const x=merge(row),id=key(x,x.queueKey||x.id)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(x)
 }
 const series=new Set([...groups.keys()].filter(k=>/#\d+$/.test(k)).map(k=>k.replace(/#\d+$/,'')))
 const result=[]
 for(const [id,group] of groups){
  if(series.has(id)&&group.every(x=>x.queueRank===1))continue
  if(finished.has(id)||progress[id]?.done||group.some(x=>linkedIds.has(x.id)||x.status==='Đã đăng'||x.hasVideo))continue
  const x=group.sort((a,b)=>b.queueRank-a.queueRank||(b.version||'').localeCompare(a.version||'','en',{numeric:true})||b.time-a.time)[0]
  if(x.archived||x.upload&&!db[x.id]?.text?.trim()&&!textfile(x.path).trim())continue
  const stage=partial.has(id)?'Đã dựng một phần':x.queueRank===1?'Đề cương':progress[id]?.check?'Cần kiểm tra':'Chưa có video'
  result.push({...x,group:stage,name:db[x.id]?.name||x.queueTitle||x.name,queueNote:progress[id]?.check||'',text:undefined,history:undefined})
 }
 return result
}
const scriptText=x=>{
 const raw=textfile(x.path)
 return x.section?raw.slice(...x.section):raw
}

function scan(channel=home){
 if(!channels().includes(channel))throw Error('Kênh không tồn tại')
 const prefix=channel===home?'':channelPath(channel)+'/'

 let items=[],byName={},scenes={},projects={}
 function add(type,name,p,extra={}){
  let id=hash(type+'/'+p),item={id,name,type,path:p,src:url(p),time:fs.statSync(p).mtimeMs,...extra}
  item.channel=channel;items.push(item);return item
 }
 if(channel===home){
 const preferred='Yuna Kenzo Asha Atlas Nova Diego Mei Kai Ember Jun Zara Malik Lyra Shen Nia Jett'.split(' ')
 const seq=n=>preferred.includes(n)?preferred.indexOf(n):99
 for(const [i,[name,,, ...rest]] of cast.entries()){
  let p=root+'/'+name+'/front.svg'
  if(!fs.existsSync(p))continue
  let body=read(path.dirname(p)+'/design.json',[])[12]?.body||{}
  byName[name]=add('people',name,p,{index:i,body,group:i>=13?'Thế hệ 2':'Thế hệ 1',preview:'/portrait/'+i})
 }
 items.sort((a,b)=>seq(a.name)-seq(b.name))
 for(const p of all(root).filter(p=>p.split('/').length===3&&/\/(front|Mira)\.svg$/i.test(p))){
  let n=p.split('/')[1];if(!byName[n])byName[n]=add('people',pretty(n),p,{group:'Bản riêng'})
 }
 for(let v of [12,13,14,15]){
  let p='assets/reed-v'+v+'/'+(v<14?'reed':'Reed')+'.svg'
  if(fs.existsSync(p))add('people','Reed V'+v,p,{group:'Bản riêng'})
 }
 
 scene('Vân Đài 3D',root+'/Cloudcourt/3D/Court.png')
 scene('Đình Hải Vân','assets/dinh-hai-van/Court.png')
 scene('Vân Đài 2D',root+'/Cloudcourt/Empty.png','2D')
 for(let [s,n] of Object.entries({Garden:'Vườn phong',Hall:'Đại điện',Valley:'Thung lũng',Aerial:'Vân Đài toàn cảnh',Clouds:'Biển mây'}))scene(n,root+'/Cloudcourt/3D/'+s+'.png')
 }
 const paths=all(prefix.slice(0,-1)||'.').map(p=>p.replace(/^\.\//,''))
 const rel=p=>p.slice(prefix.length)
 const project=p=>rel(p).split('/')[1]
 for(const p of paths){
  const r=rel(p),base=path.basename(p),label=pretty(path.parse(p).name),pr=project(p)
  if(/\.(txt|md)$/i.test(r)&&!/^index\./i.test(base)&&(/^(kich-ban|scripts?)\//i.test(r)||/^(script|kich-ban|kịch-bản|vo[-.]|voiceover|screenplay|narration)/i.test(base)||(!r.includes("/")&&/-script-/i.test(base)))){
   const info=scriptInfo(r,p)
   add('scripts',label,p,{group:path.extname(p).slice(1).toUpperCase(),project:pr,...info})
   if(/^series-/i.test(base)){
    const raw=textfile(p),parts=[...raw.matchAll(/^# (?:PHẦN|TẬP|EPISODE) (\d+)[^:(\n]*(?:\(\d+:\d+\))?\s*:\s*(.+)$/gmi)]
    for(const [i,m] of parts.entries()){
     const num=Number(m[1]),key=pr+'#'+num
     const name=pretty(pr)+' · Tập '+num+' · '+m[2].split(' — ')[0]
     add('scripts',name,p,{id:hash('episode/'+p+'#'+num),section:[m.index,parts[i+1]?.index??raw.length],group:'Tập phim',project:pr,queueKey:key,queueRank:4,queueTitle:name})
    }
   }
  }
  if(/\.(png|jpg|webp|jpeg|svg)$/i.test(r)){
   if(/thumb|anh-bia|thumbnail/i.test(r))add('thumbs',label,p,{group:'Ảnh bìa',project:pr})
   else if(channel!==home&&/\b(bo-canh|backgrounds?|scenes?|bối cảnh)\//i.test(r))add('sets',label,p,{group:'Hình nền',project:pr})
   else if(channel==='pantheonif'&&base==='tao-hinh-nhan-vat.png')continue
   else if(channel==='pantheonif'&&['bo-cong-cu/nhan-vat-3d/','bo-cong-cu/nhan-vat-2d/tham-chieu/','branding/nhan-vat/','videos/cast-test/','research/'].some(dir=>r.startsWith(dir))){
    // The 3D catalog below selects the current version and one portrait per character.
    if(r==='branding/nhan-vat/theo-round-design-sheet-2026-11-17.png')
     add('people','Theo',p,{group:'Thiết kế',project:pr})
   }
   else if(channel!==home&&/(nhan-vat|characters?|cast-|actors)\b/i.test(r)&&!/(frame|render)\d{3}/i.test(r))add('people',label,p,{group:'Thiết kế',project:pr})
  }
 }
 function scene(n,p,group='3D'){if(p&&fs.existsSync(p))scenes[n]=add('sets',n,p,{group})}

 for(let p of paths.filter(p=>p.endsWith('/scene.json'))){
  let n=read(p).title,d=path.dirname(p)
  if(n&&!scenes[n])scene(n,paths.find(x=>x.startsWith(d+'/review/')&&x.endsWith('.jpg'))||d+'/Court.png')
 }
 for(let p of paths.filter(x=>/\.(mp4|mov|webm|m4v)$/i.test(x))){
  let [top,key]=rel(p).split('/'),proj=prefix+(key?top+'/'+key:top)
  ;(projects[proj]??=[]).push(p)
 }
 function video(p){
  const st=fs.statSync(p),key=hash(p+st.mtimeMs+st.size)
  if(channel===home&&!probes[key]){
   try{const info=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height:format=duration','-of','json',p]));const v=info.streams
    probes[key]={width:v[0].width,height:v[0].height,duration:Number(info.format.duration)||0}
   }catch{probes[key]={}}
  }
  return {src:url(p),name:rel(p).split('/').slice(2).join('/')||path.basename(p),...probes[key],size:st.size,time:st.mtimeMs}
 }
 for(const p of paths){
  if(/^videos\/[^/]+\/(upload|youtube|metadata)[^/]*\.md$/i.test(rel(p)))projects[path.dirname(p)]??=[]
 }
 for(let [proj,list] of Object.entries(projects)){
  let [top,k]=rel(proj).split('/');k=k||top;let rank=p=>p.endsWith('/Master.mp4')?0:p.endsWith('/Picture.mp4')?1:p.includes('speed.')?3:2
  list.sort((a,b)=>rank(a)-rank(b)||a.split('/').length-b.split('/').length||fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)
  let links=new Set(),dirs=[...new Set(list.map(path.dirname))]
  for(let d of dirs){
   for(let a of read(d+'/film.json').actors||[])links.add(byName[a.name]?.id)
   links.add(scenes[read(d+'/scene.json').title]?.id)
  }
  if(k.toLowerCase().startsWith('reed')||k==='rig-v4')links.add(byName.Reed?.id)
  if(k==='Cloudcourt')links.add(scenes['Vân Đài 3D']?.id)
  let variants=list.map(video)
  const source=paths.filter(p=>p.startsWith(proj+'/')&&/\/(upload|metadata|youtube)[^/]*\.md$/i.test(p)).sort((a,b)=>fs.statSync(a).mtimeMs-fs.statSync(b).mtimeMs).pop()
  const meta=source?textfile(source):''
  const field=n=>{
   const raw=meta.replace(/^## +\d+[.)] +/gm,'## ').split(new RegExp('^## +(?:'+n+')(?:[ (·][^\n]*)?\\r?$','im'))[1]?.split(/^## /m)[0].trim()||''
   if(n.includes('tiêu đề')){
    let headline=raw.match(/`(What If [^`\n]+)`/i)?.[1]||raw.split('\n').map(x=>x.trim()).find(x=>x&&!x.startsWith('#')&&!x.startsWith('```'))||''
    return headline.replace(/^[-* ]*(?:Chính:|Title A:|A:)?[* ]*/i,'').replace(/^[`"]+|[`"*]+$/g,'')
   }
   return (raw.match(/```[^\n]*\n([\s\S]+?)```/)?.[1]||raw).replace(/\n---\s*$/,'').trim()
  }
  for(let x of items)if(x.type==='scripts'&&((x.queueKey||x.project)===k||x.path.startsWith(proj+"/")))links.add(x.id)

  add('films',pretty(path.parse(k).name),proj,{project:k,title:field('titles?|tiêu đề|hai tiêu đề|hai title|two seo titles').split('\n').find(t=>t.trim())?.replace(/^\*\*Chính:\*\*\s*/,'')||'',description:field('description|mô tả|video description'),keywords:field('tags?|thẻ|youtube tags'),source,group:top==='videos'?'Dự án':'Thử nghiệm',variants,links:[...links].filter(Boolean),src:variants[0]?.src||'',time:Math.max(0,...variants.map(v=>v.time))})
 }
 for(const w of worldItems()){
  const pic=worldRoot+'cards/'+w.id+'.jpg',model=worldRoot+'models/'+w.id+'.glb'
  if(!fs.existsSync(pic)||!fs.existsSync(model))continue
  add('sets',w.name,pic,{id:hash('toon/'+channel+'/'+w.id),origin:home,group:'Toon · '+worldGroups[w.category],
   location:w.id,world:true,path:model,glb:url(model)})
 }
 for(const m of worldMapItems()){
  const pic=worldMapsRoot+'cards/'+m.id+'.jpg'
  if(!fs.existsSync(pic))continue
  add('sets',m.name,pic,{id:hash('worldmap/'+channel+'/'+m.id),origin:home,group:'Phim trường · '+worldMapGroups[m.category],
   location:m.id,worldMap:true,path:worldMapsRoot+'WorldStudio.html'})
 }
 for(const a of read(web+'locations/index.json',[])){
  const src='../If do/'+a.source
  const pic=a.key?web+'locations/'+a.key+'.jpg':'../If do/'+a.image
  if(!fs.existsSync(pic)||!fs.existsSync(src))continue
  const details={location:a.key,origin:'If do',group:a.group,path:src,blend:a.group==='Blender'?url(src):'',sourceFile:url(src)}
  const existing=channel==='If do'&&items.find(x=>x.type==='sets'&&x.path===a.source)
  if(existing)Object.assign(existing,details,{name:a.name})
  else add('sets',a.name,pic,{...details,id:hash('place/'+channel+'/'+a.source+'/'+a.key)})
 }
 const models=read(web+'models/models.json',[])
 for(const m of models){
  if(!/^[a-f0-9]{16}$/.test(m.key))continue
  const source=(nested?'../../../':'../../')+m.source.replace(/^channels\/If Kungfu\//,nested?'channels/Channel Cartoon/If Kungfu/':'channels/If Kungfu/'), file=web+'models/'+m.key
  if(!fs.existsSync(file+'.glb')||!fs.existsSync(file+'.png'))continue
  const blend=source.endsWith('.blend')?url(source):''
  if(channel==='pantheonif'&&m.channel===channel&&!byName[m.name]&&m.source.startsWith('channels/pantheonif/bo-cong-cu/nhan-vat-3d/')){
   const front=prefix+path.dirname(m.source.slice(('channels/'+channel+'/').length))+'/front.png'
   byName[m.name]=add('people',m.name,fs.existsSync(front)?front:file+'.png',{group:'Thiết kế',project:'nhan-vat-3d',modelKey:m.key,version:m.version})
  }
  add('models',m.name,file+'.png',{modelKey:m.key,id:hash('models/'+channel+'/'+m.key),group:m.channel,version:m.version,bones:m.bones,joints:m.joints,duration:m.duration,part:m.part,bytes:m.bytes,glb:url(file+'.glb'),angle:m.angle,kind:m.source.endsWith('.js')?'Three.js':'Blender',blend,path:fs.existsSync(source)?source:file+'.glb'})
 }
 for(let j of finished())if(j.channel===channel)add(j.kind,j.name,web+'jobs/'+j.id+'/preview.png',{group:'Blender',blend:url(web+'jobs/'+j.id+'/model.blend')})
 for(let p of all(web+'uploads')){
  let [type,id]=path.relative(web+'uploads',p).split('/')
  if(!db[id]?.upload||db[id].channel!==channel)continue
  let data=type==='films'?{variants:p.endsWith('.json')?[]:[video(p)]}:{}
  add(type,db[id].name,p,{id,group:'Đã nhập',...data})
 }
 loadedChannels.add(channel)
 // Delete catalog entries without deleting shared source files. Allow new renders in old projects.
 const retained=items.filter(x=>{
  const removed=db.removedEntries?.[x.id]
  if(!removed)return true
  if(!Array.isArray(removed)||!x.variants)return false
  x.variants=x.variants.filter(v=>!removed.includes(v.src+'@'+v.time))
  if(!x.variants.length)return false
  x.src=x.variants[0].src
  x.time=Math.max(...x.variants.map(v=>v.time))
  return true
 })
 catalog=catalog.filter(x=>x.channel!==channel).concat(retained)
}
scan()
const editor=createEditor({web,channels,channelPath,all,url,db,status,enqueue,allowed,refresh:c=>loadedChannels.delete(c)})
const mime={'.glb':'model/gltf-binary','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.flac':'audio/flac','.aac':'audio/aac','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.mov':'video/quicktime','.m4v':'video/mp4'}
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://'+host),route=u.pathname
 const send=(x,status=200,type='application/json')=>{res.writeHead(status,{'Content-Type':type});res.end(type==='application/json'?JSON.stringify(x):x)}
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options',['/set.html','/toon/Studio.html','/toon/WorldStudio.html'].includes(route)?'SAMEORIGIN':'DENY');res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 try{
 if(req.headers.host!==host||req.method==='POST'&&(req.headers.origin!=='http://'+host||req.headers['x-studio']!=='1'))return send('Forbidden',403)
 if(route.startsWith('/edit/'))return await editor(req,u,send)
 if(route==='/tree'){
  const n=u.searchParams.get('channel')
  if(!channels().includes(n))return send('',404)
  const d=path.resolve(channelPath(n)),sub=u.searchParams.get('sub')||''
  const f=path.resolve(d,sub)
  if(f!==d&&(!f.startsWith(d+'/')||sub.split('/').some(k=>k.startsWith('.')||k==='node_modules')||fs.realpathSync(f)!==f))return send('',400)
  if(req.method==='POST'){spawn('open',[f]);return send(true)}
  const a=fs.readdirSync(f,{withFileTypes:true}).filter(e=>!e.isSymbolicLink()&&!e.name.startsWith('.')&&!['node_modules','__pycache__'].includes(e.name))
  return send(a.map(e=>({name:e.name,dir:e.isDirectory()})).sort((a,b)=>Number(b.dir)-Number(a.dir)||a.name.localeCompare(b.name)))
 }
 if(route==='/api'&&req.method==='GET'){
  const channel=u.searchParams.get('channel')||home
  const sources=channels()
  if(!sources.includes(channel))return send('Kênh không tồn tại',400)
  const scope=u.searchParams.get('library')==='all'
  for(const n of scope?sources:[channel])if(u.searchParams.has('scan')||!loadedChannels.has(n))scan(n)
  // Shared assets already have a workspace-specific record in the active channel.
  const items=catalog.filter(x=>x.channel===channel)
  if(scope)items.push(...catalog.filter(x=>x.channel!==channel&&sources.includes(x.channel)&&
    (x.type==='people'||(x.type==='sets'&&!x.origin))))
  const sharedPictures=new Set(items.filter(x=>x.type==='sets'&&x.origin).map(x=>x.src))
  const unique=items.filter(x=>x.type!=='sets'||x.origin||!sharedPictures.has(x.src))
  if(u.searchParams.get('trash')==='characters'){
   const deleted=new Map()
   for(const x of unique){
    const key=trashKey(x),time=deletedAt(x)
    if(!key||!time||deleted.has(key)&&x.type!=='models')continue
    deleted.set(key,{id:x.id,name:db[x.id]?.name||x.name,channel:x.channel,
     origin:x.type==='models'?x.group:x.channel,src:x.src,time,model:!!x.modelKey})
   }
   return send([...deleted.values()].sort((a,b)=>b.time-a.time))
  }
  const library=unique.filter(x=>!deletedAt(x)).map(x=>({...x,...db[x.id],text:undefined,history:undefined}))
  if(scope&&u.searchParams.has('pending'))return send({library,pending:pendingScripts(catalog.filter(x=>sources.includes(x.channel)))})
  return send(library)
 }
 if(route==='/status')return send({...status(url),channels:channels()})
 const id=u.searchParams.get('id'),obj=catalog.find(x=>x.id===id)
 if(route==='/text'&&obj)return send({text:obj.type==='scripts'?(db[id]?.text??scriptText(obj)):'',history:db[id]?.history||[]})
 if(req.method==='POST'){
  const channel=u.searchParams.get('channel')||home
  if(!channels().includes(channel))return send('Kênh không tồn tại',400)
  if(route==='/folder'){spawn('open',[path.resolve(channelPath(channel))]);return send(true)}
  if(route==='/cancel'){stop(id);return send(true)}
  if(route==='/job'||route==='/create'){
   let buf='';req.setEncoding('utf8');for await(let part of req){buf+=part;if(buf.length>100000)return send('',413)}
   let v=JSON.parse(buf)
   if(route==='/job'){enqueue({...v,channel});return send(true)}
   const n=v.name?.trim()
   if(!n||!/^[\p{L}\p{M}\d _()-]{1,100}$/u.test(n))return send('Tên dùng chữ, số, khoảng trắng, gạch và ngoặc',400)
   if(v.type==='channels'){
    let d=path.resolve(channelPath(n));fs.mkdirSync(d)
    for(let sub of ['videos','kich-ban','thumbnails','nhan-vat','bo-canh'])fs.mkdirSync(path.join(d,sub))
    fs.writeFileSync(path.join(d,'INDEX.md'),'# '+n+'\n');return send(n)
   }
   if(!['scripts','films'].includes(v.type))return send('Sai loại',400)
   let key=randomUUID(),d=web+'uploads/'+v.type+'/'+key
   fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+(v.type==='scripts'?'/script.md':'/project.json'),v.type==='scripts'?'':'{}')
   db[key]={upload:true,channel,name:n,status:'Bản nháp'};save();scan(channel);return send(key)
  }

  if(route==='/import'){
   const type=u.searchParams.get('type'),name=u.searchParams.get('name')?.trim(),ext=path.extname(name||'').toLowerCase()
   if(type==='scripts'&&Number(req.headers['content-length'])>=2e6||!['people','sets','films','scripts','thumbs'].includes(type)||!(type==='scripts'?['.txt','.md']:type==='films'?['.mp4','.webm','.mov']:['.svg','.png','.jpg','.jpeg','.webp']).includes(ext)||!Number(req.headers['content-length'])||Number(req.headers['content-length'])>2e9)return send('Tệp không hợp lệ hoặc lớn hơn 2 GB',400)
   const id=randomUUID(),dir=web+'uploads/'+type+'/'+id
   fs.mkdirSync(dir,{recursive:true})
   await pipeline(req,fs.createWriteStream(dir+'/source'+ext,{flags:'wx'}))
   db[id]={name:path.parse(name).name,upload:true,channel};save();scan(channel);return send(id)
  }
  if(!obj||obj.channel!==channel)return send('Không tìm thấy',404)
  if(route==='/trash-character'||route==='/restore-character'){
   const key=trashKey(obj)
   if(!key)return send('Chỉ áp dụng cho nhân vật và model 3D',400)
   const trash=db.characterTrash??={},old=trash[key]
   if(route==='/trash-character'){
    if(old)return send('Nhân vật đã ở trong thùng rác',409)
    trash[key]=Date.now()
   }else{
    if(!old)return send('Nhân vật đã được khôi phục',409)
    delete trash[key]
   }
   try{save()}catch(e){if(old)trash[key]=old;else delete trash[key];throw e}
   return send(true)
  }
  if(deletedAt(obj))return send('Nhân vật đang ở trong thùng rác',409)
  if(route==='/delete-entry'){
   const removed=db.removedEntries??={},previous=removed[id]
   const versions=obj.variants?.filter(v=>v.src).map(v=>v.src+'@'+v.time)
   removed[id]=versions?.length?[...new Set([...(Array.isArray(previous)?previous:[]),...versions])]:true
   const before=db[id]
   if(before)db[id]={...before,archived:false,fav:false}
   try{save()}catch(e){
    if(previous===undefined)delete removed[id];else removed[id]=previous
    if(before)db[id]=before
    throw e
   }
   catalog=catalog.filter(x=>x.id!==id)
   return send(true)
  }
  if(route==='/blender'&&obj.blend){
   const model=files.get(obj.blend.slice(6))
   if(!model||(!model.startsWith(web+'jobs/')&&!['models','sets'].includes(obj.type))||!fs.existsSync(model))return send('Không thấy mô hình',404)
   const b=spawn('/Applications/Blender.app/Contents/MacOS/Blender',['--disable-autoexec',path.resolve(model)],{stdio:'ignore',detached:true})
   b.on('error',()=>{});b.unref();return send(true)
  }
  if(route==='/reveal'){spawn('open',['-R',path.resolve(obj.path)]);return send(true)}
  if(route!=='/save')return send('',404)
  let str='';req.setEncoding('utf8');for await(let part of req){str+=part;if(str.length>2000000)return send('',413)}
  let v=JSON.parse(str),m=db[id]??={}
  if(['text','title','keywords','description','cover','links'].some(k=>v[k]!==undefined&&JSON.stringify(v[k])!==JSON.stringify(m[k]??obj[k]))){
   const old={...obj,...m}
   const snapshot={time:Date.now()}
   for(let key of ['title','description','keywords','cover','links'])snapshot[key]=old[key]??(key==='links'?[]:'')
   if(obj.type==='scripts')snapshot.text=old.text??scriptText(obj)
   m.history=[snapshot,...(m.history||[])].slice(0,15)
  }
  if(typeof v.text==='string'&&obj.type==='scripts')m.text=v.text
  if(typeof v.linkedVideo==='string')m.linkedVideo=v.linkedVideo
  for(let k of ['name','notes','tags','status','title','description','keywords','cover'])if(typeof v[k]==='string')m[k]=v[k].trim()
  for(let k of ['fav','archived','hasVideo'])if(typeof v[k]==='boolean')m[k]=v[k]
  if(Array.isArray(v.links)){
   const hidden=(m.links||[]).filter(i=>!catalog.some(x=>x.id===i&&!deletedAt(x)))
   m.links=[...new Set([...hidden,...v.links.filter(i=>catalog.some(x=>x.id===i&&x.type!=='films'))])]
  }
  save()
  if(['films','scripts'].includes(obj.type)&&(v.name||v.cover!==undefined)){
   const dir=web+'drafts/'+id
   fs.mkdirSync(dir,{recursive:true})
   const current={...obj,...m}
   const out=obj.type==='scripts'?current.text:'# '+current.name+'\n\n## Title\n\n'+(current.title||'')+'\n\n## Description\n\n'+(current.description||'')+'\n\n## Tags\n\n'+(current.keywords||'')
   fs.writeFileSync(dir+'/draft.md',out||'')
   fs.writeFileSync(dir+'/record.json',JSON.stringify({...obj,...m,history:undefined},null,2))
  }
  return send({...obj,...m,text:undefined,history:undefined})
 }
 if(route.startsWith('/portrait/')){
  let i=Number(route.split('/').pop()),s=cast[i][2],w=360*s,y=778-766*s
  const svg=render({index:i,angle:i%2?-23:23,mode:1,phase:.23}).replace('0 0 600 840',[300-w/2,y,w,w*.86].join(' ')).replace('width="600" height="840"','width="500" height="430"')
  res.setHeader('Cache-Control','max-age=3600')
  return send(svg,200,'image/svg+xml')
 }
 const toon=route==='/toon/Studio.html'?worldRoot+'Studio.html':
  route==='/toon/WorldStudio.html'?worldMapsRoot+'WorldStudio.html':
  route.startsWith('/toon/models/')&&worldItems().some(w=>route==='/toon/models/'+w.id+'.glb')?worldRoot+route.slice(6):''
 const engine='../If do/dung-phim-toon-threejs/engine/'
 const dependencies=['studio.js','limbs.js','outline.js','fx.js','world.js','props.js','alien-assets.js',...read(web+'locations/index.json',[]).filter(a=>a.key).map(a=>a.source.split('/engine/')[1])]
 const motionFiles=['drift-motion/motion.mjs','drift-motion/forms/sequence.mjs','drift-motion/forms/ground.mjs','drift-motion/forms/reactions.mjs','drift-motion/athletic/style.mjs','magic-toon-v6/DriftPlus/actor.mjs']
 const motion=route.startsWith('/ifk/')&&motionFiles.includes(route.slice(5))?'assets/'+route.slice(5):''
 const modules=['/kungfu.js','/edit.html','/edit.js','/edit.css','/sets.js','/set.html','/vendor/geometries/RoundedBoxGeometry.js','/viewer.js','/vendor/three.module.min.js','/vendor/controls/OrbitControls.js','/vendor/loaders/GLTFLoader.js','/vendor/utils/BufferGeometryUtils.js']
 let p=motion||toon||(route.startsWith('/engine/')&&dependencies.includes(route.slice(8))?engine+route.slice(8):modules.includes(route)?web+route.slice(1):route.startsWith('/poster/')?await poster(route.slice(8)):({'/':web+'index.html','/app.js':web+'app.js','/style.css':web+'style.css','/rig.mjs':rig+'rig.mjs','/ensemble.mjs':rig+'ensemble.mjs'})[route]||(route.startsWith('/file/')&&files.get(route.slice(6))))
 if(!p||!fs.statSync(p).isFile()||!allowed(p))return send('',404)
 const size=fs.statSync(p).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/),start=range?+range[1]:0,end=range&&range[2]?Math.min(+range[2],size-1):size-1
 if(route.startsWith('/poster/'))res.setHeader('Cache-Control','private,max-age=120')
 if(start>end)return send('',416)
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 if(/\.svg$/i.test(p))res.setHeader('Content-Security-Policy',"sandbox; default-src 'none'; style-src 'unsafe-inline'")
 res.writeHead(range?206:200,{'Content-Type':mime[path.extname(p).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1})
 await pipeline(fs.createReadStream(p,{start,end}),res)
 }catch(e){if(!res.headersSent)send(e.message,500)}
})
server.listen(+host.split(':')[1],'127.0.0.1',()=>console.log('http://'+host,catalog.length))
