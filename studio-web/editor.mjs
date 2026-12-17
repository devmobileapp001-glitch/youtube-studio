import fs from 'node:fs'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {pipeline} from 'node:stream/promises'
import {Transform} from 'node:stream'
const exec=promisify(execFile)
const ff=(...args)=>exec('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{timeout:3600000,encoding:'buffer'})
const kind=p=>/\.(mp4|mov|webm|m4v)$/i.test(p)?'video':/\.(wav|mp3|m4a|aac|ogg|flac)$/i.test(p)?'audio':''
const check=(ok,msg='Thông số không hợp lệ')=>{if(!ok)throw Error(msg)}
const num=(n,a,b)=>{check(Number.isFinite(n)&&n>=a&&n<=b);return n}
const save=(p,x)=>{fs.writeFileSync(p+'.tmp',JSON.stringify(x));fs.renameSync(p+'.tmp',p)}
async function probe(p){
 const {stdout}=await exec('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type,width,height:stream_disposition=attached_pic','-of','json',p])
 const {streams,format}=JSON.parse(stdout),v=streams.find(s=>s.codec_type==='video'&&!s.disposition?.attached_pic)
 check(+format.duration>0&&(kind(p)==='video'?v:streams.some(s=>s.codec_type==='audio')),'Tệp không đọc được')
 return {duration:+format.duration,audio:streams.some(s=>s.codec_type==='audio'),width:v?.width,height:v?.height}
}
const duration=c=>(c.out-c.in)/c.speed
function sound(c){
 const d=duration(c)
 return 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,atempo='+c.speed+',apad,atrim=duration='+d+',volume='+c.gain+',afade=t=in:d='+c.fadeIn+',afade=t=out:st='+Math.max(0,d-c.fadeOut)+':d='+c.fadeOut
}
async function segment(c,output,[w,h]){
 const d=duration(c),args=['-ss',String(c.in),'-t',String(c.out-c.in),'-i',c.p]
 if(!c.audio)args.push('-f','lavfi','-i','anullsrc=r=48000:cl=stereo')
 const video=['setpts=(PTS-STARTPTS)/'+c.speed,'crop=iw/'+c.zoom+':ih/'+c.zoom,'scale='+w+':'+h+':force_original_aspect_ratio=decrease:force_divisible_by=2','setsar=1','pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2','eq=brightness='+c.light+':saturation='+c.sat+':contrast='+c.contrast,'fps=30','tpad=stop_mode=clone:stop_duration='+d].join(',')
 await ff(...args,'-map','0:v:0','-map',c.audio?'0:a:0':'1:a:0','-vf',video,'-af',sound(c),'-t',String(d),'-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-c:a','pcm_s16le',output)
}
async function render(dir,clips,sounds,size,t){
 const list=[]
 for(const [i,c] of clips.entries()){
  t.message='Dựng đoạn '+(i+1)+' / '+clips.length
  await segment(c,dir+'/'+i+'.mkv',size)
  list.push("file '"+i+".mkv'\nduration "+duration(c))
 }
 fs.writeFileSync(dir+'/list.txt',list.join('\n')+'\n')
 const args=['-f','concat','-safe','1','-i',dir+'/list.txt'],filters=[],total=clips.reduce((n,c)=>n+duration(c),0)
 t.message='Trộn âm thanh'
 for(const [i,c] of sounds.entries()){
  args.push('-ss',String(c.in),'-t',String(Math.min(c.out-c.in,(total-c.start)*c.speed)),'-i',c.p)
  filters.push('['+(i+1)+':a:0]'+sound(c)+',adelay='+Math.round(c.start*1000)+':all=1[a'+i+']')
 }
 filters.push('[0:a]'+sounds.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+(sounds.length+1)+':duration=first:normalize=0,alimiter=limit=0.97:latency=1[mix]')
 await ff(...args,'-filter_complex',filters.join(';'),'-map','0:v','-map','[mix]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(total),dir+'/result.mp4')
}
export function createEditor({web,channels,channelPath,all,url,db,status,enqueue,allowed,refresh}){
 const root=web+'editor-data/',meta=root+'library.json',media=new Map(),tasks=new Map(),generator=process.env.FRAME_VIDEO_GENERATOR
 fs.mkdirSync(root,{recursive:true})
 const waves=new Map()
 const labels=fs.existsSync(meta)?JSON.parse(fs.readFileSync(meta)):{}
 const register=(p,channel,name=path.basename(p))=>{
  const type=kind(p)
  if(!type)return
  const src=url(p)
  if(!src)return
  const item={src,channel,name,type,folder:path.dirname(p).split('/').slice(-2).join('/'),time:fs.statSync(p).mtimeMs,...labels[src]}
  media.set(src,{item,p})
  return item
 }
 function library(){
  media.clear()
  for(const c of channels())for(const p of all(c==='If Kungfu'?'.':channelPath(c)))register(p.replace(/^\.\//,''),c)
  for(const p of all(web+'uploads/films')){
   const x=db[path.basename(path.dirname(p))]
   if(x?.upload)register(p,x.channel,x.name)
  }
  for(const p of all(root+'media'))register(p,path.basename(path.dirname(path.dirname(p))))
  return Array.from(media.values(),m=>m.item).sort((a,b)=>b.time-a.time)
 }
 function get(src){
  const m=media.get(src)
  check(m&&fs.existsSync(m.p)&&allowed(m.p),'Thiếu tệp nguồn. Hãy quét lại thư viện.')
  return m
 }
 async function validate(c,type){
  const {p,item}=get(c.src)
  check(item.type===type)
  const info=await probe(p)
  num(c.in,0,info.duration);num(c.out,c.in+0.049,info.duration+.01)
  for(const [k,a,b] of [['speed',.5,2],['gain',0,1],['fadeIn',0,36000],['fadeOut',0,36000],['zoom',1,3],['light',-.5,.5],['contrast',.5,2],['sat',0,2],['start',0,86400]])num(c[k],a,b)
  return {...c,p,audio:info.audio}
 }
 let busy=false
 function start(fn){
  check(!busy,'Đang xuất video khác. Hãy chờ hoàn tất.')
  busy=true
  const id=randomUUID(),dir=root+'.tmp-'+id,t={state:'running',message:'Đọc tệp nguồn'}
  tasks.set(id,t)
  ;(async()=>{
   try{fs.mkdirSync(dir);t.item=await fn(dir,t);t.state='done'}
   catch(e){t.state='error';t.message=String(e.stderr||e.message).slice(-520)}
   finally{busy=false;fs.rmSync(dir,{recursive:true,force:true});setTimeout(()=>tasks.delete(id),3600000).unref()}
  })()
  return {id}
 }
 function dest(channel){
  const d=root+'media/'+channel+'/'+randomUUID()
  fs.mkdirSync(d,{recursive:true});check(fs.realpathSync(d).startsWith(fs.realpathSync(root)+'/'))
  return d
 }
 return async(req,u,send)=>{
  try{
   const op=u.pathname.slice(6),q=k=>u.searchParams.get(k)
   if(req.method==='GET'){
    if(op==='list')return send({items:library(),channels:channels(),tools:status(url).tools,generator:!!generator})
    if(op==='probe')return send(await probe(get(q('src')).p))
    if(op==='task')return send(tasks.get(q('id'))||{state:'error',message:'Tác vụ đã hết hạn'})
    if(op==='wave'){
     const {p}=get(q('src'))
     const id=q('src')+'-'+fs.statSync(p).mtimeMs
     if(!waves.has(id)){
      if(waves.size>=80)waves.delete(waves.keys().next().value)
      waves.set(id,ff('-i',p,'-filter_complex','aformat=channel_layouts=mono,aresample=8000,showwavespic=s=900x70:colors=0x8ef2db:scale=sqrt','-frames:v','1','-f','image2pipe','-c:v','png','pipe:1').catch(e=>{waves.delete(id);throw e}))
     }
     const {stdout}=await waves.get(id)
     return send(stdout,200,'image/png')
    }
   }
   check(req.method==='POST')
   const channel=q('channel')
   check(channels().includes(channel),'Chọn kênh hợp lệ')
   if(op==='upload'){
    const name=path.basename(q('name')||'')
    check(kind(name)&&!name.startsWith('.')&&Buffer.byteLength(name)<230,'Định dạng không hỗ trợ')
    const d=dest(channel),p=d+'/'+name
    let n=0
    try{
     await pipeline(req,new Transform({transform(b,_,cb){n+=b.length;cb(n>4*1024**3?Error('Tối đa 4 GB'):null,b)}}),fs.createWriteStream(d+'/.part',{flags:'wx'}))
     fs.renameSync(d+'/.part',p);await probe(p)
     return send(register(p,channel))
    }catch(e){fs.rmSync(d,{recursive:true,force:true});throw e}
   }
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;check(body.length<1000000)}
   const v=JSON.parse(body)
   if(op==='tag'){
    const {item}=get(v.src)
    labels[v.src]={name:String(v.name||item.name).slice(0,140),category:String(v.category||'').slice(0,80),fav:!!v.fav}
    save(meta,labels);return send(Object.assign(item,labels[v.src]))
   }
   if(op==='ai'){
    check(['codex','agy','claude'].includes(v.tool))
    const c=await validate(v.clip,'video')
    let frame
    if(v.tool==='codex'){
     frame=(await ff('-ss',String(c.in),'-t',String(c.out-c.in),'-i',c.p,'-vf','fps='+6/(c.out-c.in)+',scale=360:-2,tile=3x2','-frames:v','1','-c:v','mjpeg','-f','image2pipe','pipe:1')).stdout
     check(frame.length,'Không lấy được ảnh mẫu')
    }
    const prompt='Video editor. '+(frame?'See 6 frames chronologically. ':'Only timing and parameters available. ')+
     'Return ONLY one JSON object of changed numeric fields. Allowed: cutHead,cutTail (seconds removed from source interval), speed 0.5..2, gain 0..1, zoom 1..3 centered, light -0.5..0.5, sat 0..2, contrast 0.5..2, fadeIn and fadeOut (audio seconds). Keep at least 0.1 seconds. '+(v.remix?'Make a distinct alternate cut. ':'Fix only the requested issues. ')+JSON.stringify(v.clip)+'\nRequest: '+String(v.prompt).slice(0,3000)
    return send({id:enqueue({tool:v.tool,prompt,channel,name:'Dựng đoạn · '+String(v.prompt).slice(0,75),frame})})
   }
   if(op==='generate'||op==='export'){
    const size={'16:9':[1920,1080],'9:16':[1080,1920],'1:1':[1080,1080]}[v.ratio]
    check(Array.isArray(size)&&v.clips.length>0&&v.clips.length<=500&&v.sounds.length<=64)
    return send(start(async(dir,t)=>{
     const clips=[],sounds=[]
     for(const c of v.clips)clips.push(await validate(c,'video'))
     const total=clips.reduce((n,c)=>n+duration(c),0)
     for(const c of v.sounds)if(c.start<total)sounds.push(await validate(c,'audio'))
     if(op==='generate'){
      check(generator&&clips.length===1)
      await segment(clips[0],dir+'/ref.mkv',size)
      await ff('-i',dir+'/ref.mkv','-c:v','copy','-c:a','aac',dir+'/ref.mp4')
      t.message='AI đang tạo cảnh mới'
      fs.writeFileSync(dir+'/prompt.txt',String(v.prompt).slice(0,3000))
      await exec(generator,['ref.mp4','prompt.txt','result.mp4'],{cwd:path.resolve(dir),timeout:1800000})
      check(fs.lstatSync(dir+'/result.mp4').isFile())
      await probe(dir+'/result.mp4')
      const p=dest(channel)+'/AI.mp4'
      fs.renameSync(dir+'/result.mp4',p);return register(p,channel)
     }
     await render(dir,clips,sounds,size,t)
     const slug=String(v.name||'Studio').replace(/[^\p{L}\p{N} -]/gu,'').trim().slice(0,50)||'Studio'
     const d=(channel==='If Kungfu'?'':channelPath(channel)+'/')+'videos/frame-'+slug+'-'+randomUUID().slice(0,8)
     fs.mkdirSync(d,{recursive:true});check(fs.realpathSync(d).startsWith(fs.realpathSync(channelPath(channel))+'/'))
     const p=d+'/'+slug+'.mp4'
     fs.renameSync(dir+'/result.mp4',p);refresh(channel)
     return register(p,channel)
    }))
   }
   send('Không tìm thấy',404)
  }catch(e){send(e.message,400)}
 }
}
