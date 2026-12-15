import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
const bin={claude:os.homedir()+'/.local/bin/claude',agy:os.homedir()+'/.local/bin/agy',codex:os.homedir()+'/.local/bin/codex',blender:'/Applications/Blender.app/Contents/MacOS/Blender'}
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'jobs')
fs.mkdirSync(base,{recursive:true})
const jobs=[],queue=[]
let active
function persist(j){const p=base+'/'+j.id+'/job.json';fs.writeFileSync(p+'.tmp',JSON.stringify(j));fs.renameSync(p+'.tmp',p)}
for(let id of fs.readdirSync(base)){
 const f=base+'/'+id+'/job.json'
 if(!fs.existsSync(f))continue
 const j=JSON.parse(fs.readFileSync(f))
 if(['running','queued'].includes(j.state)){j.state='stopped';persist(j)}
 jobs.push(j)
}
jobs.sort((a,b)=>b.time-a.time)
export function status(url){
 return {tools:Object.fromEntries(Object.entries(bin).map(([n,p])=>[n,fs.existsSync(p)])),jobs:jobs.map(j=>({...j,blend:j.state==='done'&&j.tool==='blender'?url('../../studio-web/jobs/'+j.id+'/model.blend'):null}))}
}
export function finished(){return jobs.filter(j=>j.state==='done'&&j.tool==='blender')}
export function stop(id){
 const j=jobs.find(j=>j.id===id)
 if(j&&['running','queued'].includes(j.state)){
  j.state='stopped';persist(j)
  if(active?.job===j)active.kill()
 }
}
export function enqueue({tool,prompt,channel,kind,color,name,frame}){
 if(!Object.hasOwn(bin,tool)||!fs.existsSync(bin[tool]))throw Error('Không tìm thấy ứng dụng')
 if(tool!=='blender'&&(!prompt?.trim()||prompt.length>50000))throw Error('Nhập yêu cầu tối đa 50.000 ký tự')
 if(tool==='blender'&&(!['people','sets'].includes(kind)||!/^#[0-9a-f]{6}$/i.test(color)))throw Error('Sai cấu hình')
 const j={id:randomUUID(),tool,channel,time:Date.now(),state:'queued',name:String(name||tool).slice(0,160),kind,color,prompt:tool==='blender'?'':prompt,result:''}
 fs.mkdirSync(base+'/'+j.id);if(Buffer.isBuffer(frame)&&tool==='codex'){fs.writeFileSync(base+'/'+j.id+'/frames.jpg',frame);j.frames=true}
 jobs.unshift(j);queue.push(j);persist(j);run();return j.id
}
function run(){
 if(active)return
 const j=queue.shift()
 if(!j)return
 if(j.state==='stopped')return run()
 const dir=base+'/'+j.id
 const args={
 claude:['--print','--no-session-persistence','--tools','','--strict-mcp-config','--mcp-config','{"mcpServers":{}}'],
 agy:['--sandbox','--mode','plan','--disable-slash-commands','--print'],
 codex:['exec','--ephemeral','--sandbox','read-only','--skip-git-repo-check',...(j.frames?['-i','frames.jpg']:[]),'-'],
 blender:['-b','--factory-startup','--disable-autoexec','--python-exit-code','1','-P',path.resolve(base,'../model.py'),'--',dir,j.kind,j.color]
 }
 j.state='running';persist(j)
 const child=spawn(bin[j.tool],args[j.tool],{cwd:dir,detached:true,env:{HOME:os.homedir(),USER:process.env.USER,PATH:process.env.PATH,LANG:'en_US.UTF-8',TMPDIR:os.tmpdir()}})
 function kill(){try{process.kill(-child.pid,'SIGTERM')}catch{}}
 active={job:j,kill}
 const timer=setTimeout(()=>stop(j.id),900000)
 let err=''
 child.stderr.setEncoding('utf8').on('data',s=>err=(err+s).slice(-3000))
 child.stdout.setEncoding('utf8').on('data',s=>j.result=(j.result+s).slice(-150000))
 child.stdin.on('error',()=>{});child.stdin.end(j.prompt)
 child.on('error',e=>err=e.message)
 child.once('close',code=>{
 clearTimeout(timer)
 if(j.state!=='stopped')j.state=code===0&&(j.tool==='blender'?fs.existsSync(dir+'/preview.png'):j.result.trim())?'done':'error'
 if(j.state==='error')j.result+='\n'+err
 if(j.tool==='blender'&&j.state==='done')j.result='Đã lưu model.blend và preview.png'
 persist(j);active=null;run()
 })
}
