// Frame Studio • script-to-timeline. Planner and vocabulary are bundled at build time.
const autoSources=__SOURCES__,demoScript=__SAMPLE__,codec=new TextDecoder()
let engine,autoRows=[],autoMedia=[],audioMap,autoBusy=false,autoTimer,autoTrack
const noteAuto=(text,warning=false)=>{$('autoMsg').textContent=text;$('autoMsg').classList.toggle('warn',warning)}
const audioId=m=>({ 'ifk-audio':'A','ifk-action-v2':'V','ifk-disaster':'D' }[m.folder.split('/')[0]]||'')+m.bank.file.split('-')[0]
function decodePlan(script,pace,lines,files){
 const encoded=new TextEncoder().encode(script.normalize('NFC')+'\0'+files.join('\n'))
 const ptr=engine.reserve(encoded.length)
 new Uint8Array(engine.memory.buffer,ptr,encoded.length).set(encoded)
 const offset=engine.plan(pace,lines)
 const raw=codec.decode(new Uint8Array(engine.memory.buffer,offset,engine.size()))
 if(raw==='LIMIT')throw Error('Kịch bản vượt 48 cảnh. Hãy tách thành các phần ngắn hơn.')
 const [music,...parts]=raw.trimEnd().split('\n')
 return {music,rows:parts.map(row=>{
  const [index,duration,sound,at,score,actor,place,motion,angle,known,other,reaction,right,named,text]=row.split('\t')
  return {idx:+index,d:+duration,sound:sound==='-'?'':sound,at:+at,actor:+actor,place:+place,motion:+motion,angle:+angle,other:+other,reaction:+reaction,right:+right,named:+named,unsure:is3D()?known!=="true":!+score,text}
 })}
}
const autoOptions=(items,selected)=>items.map(([v,name])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(name)+'</option>').join('')
const is3D=()=>$('autoMode').value==='3d'
$('autoMode').onchange=analyseScript
$('stop3D').onclick=stage3D.stop
const demo3D=`Kian đối mặt Nari tại sân võ Vân Đài.
Nari vào thế thủ, máy qua vai.
Kian đấm thẳng, Nari cúi né.
Nari phản đòn, Kian đỡ đòn.
Kian nhìn chằm chằm, cận mặt.
Nari tung cú đấm, Kian né, góc cao.`
function autoSummary(){
 const count=autoRows.filter(r=>r.unsure).length
 $('autoDuration').textContent=autoRows.length+' cảnh · '+fmt(autoRows.reduce((n,r)=>n+r.d,0))
 $('autoBuild').disabled=autoBusy||!autoRows.length
 const track=$('autoMusic').value==='auto'?autoTrack:$('autoMusic').value
 noteAuto(autoRows.length?(count?count+(is3D()?' cảnh chưa rõ động tác. ':' cảnh dùng hình thay thế. '):'')+(audioMap.has(track)?'Nhạc · '+audioMap.get(track).name:'Không nhạc'):'Nhập kịch bản để tự phân cảnh.',!!count)
}
function analyseScript(){
 if(autoBusy)return
 clearTimeout(autoTimer)
 autoRows=[]
 $('autoBuild').textContent=is3D()?'Quay 3D → Timeline':'Dựng vào timeline →'
 $('hint3D').hidden=!is3D();$('hintCut').hidden=is3D()
 try{
  if($('autoText').value.length>24000)throw Error('Giới hạn 24.000 ký tự mỗi lần.')
  const names=autoMedia.slice(autoSources.length).map(m=>m.title.replace(/\.[^.]+$/,'').replace(/[\n\r]/g,' '))
  const plan=decodePlan($('autoText').value.replaceAll('\0',''),+$('autoPace').value,+$('autoSplit').value,is3D()?[]:names)
  autoTrack=plan.music;autoRows=plan.rows
  drawRows()
  autoSummary()
 }catch(e){autoRows=[];$('autoShots').textContent='';autoSummary();noteAuto(e.message,true)}
}
function drawRows(){
  const videos=autoMedia.map((m,j)=>[j,m.title]).filter(([j])=>autoMedia[j].src)
  const fx=[['','Tắt tiếng động'],...[...audioMap].filter(([k,m])=>!m.bank.bpm).map(([k,m])=>[k,m.name])]
  $('autoShots').innerHTML=autoRows.map((r,i)=>{
   if(!is3D()&&!autoMedia[r.idx]?.src){r.idx=videos[0]?.[0];r.unsure=true}
   if(!audioMap.has(r.sound))r.sound=''
   if(is3D()&&!r.ready){r.d=Math.min(r.motion===17?2:4,Math.max(1.2,r.d));r.ready=true}
   return '<article data-row="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><div><div class="line">'+esc(r.text)+(is3D()&&r.named>2?'<small class="warn"> · Chỉ quay hai người đầu</small>':'')+'</div>'+(is3D()?stage3D.row(r,i):'<div class="fields"><label>Hình ảnh<select data-field="idx">'+autoOptions(videos,r.idx)+'</select></label>')+'<label>Tiếng động<select data-field="sound">'+autoOptions(fx,r.sound)+'</select></label><label>Giây<input type="number" min=".25" max="30" step=".01" data-field="d" value="'+round(r.d)+'"></label></div>'+(r.unsure?'<small class="warn">'+(is3D()?'Chưa rõ động tác · đang đứng chờ':'Cần chọn hình · đang dùng cảnh thay thế')+'</small>':'')+'</div></article>'
  }).join('')||(is3D()?'<p>Chọn “Dùng mẫu” hoặc nhập kịch bản để xem danh sách cảnh quay.</p>':'<p>Thử một câu như “Kian siết nắm tay.” hoặc nhập tên tệp video của kênh. Có thể đổi hình, tiếng động và thời lượng từng cảnh.</p>')
 }
function updateAuto(e){
 const el=e.target,r=autoRows[+el.closest('article').dataset.row]
 if(['actor','place','motion','angle','other','reaction','right'].includes(el.dataset.field)){
  const old=r.actor,key=el.dataset.field
  r[el.dataset.field]=+el.value
  if(key==='actor'&&r.other===r.actor+1){r.other=old+1;r.right=1-r.right}
  if(key==='other')r.angle=r.other?(r.motion===12?19:17):Math.min(16,r.motion)
  if(key==='motion')r.angle=r.other?(r.motion===12?19:17):Math.min(16,r.motion)
  if(r.other&&r.motion===12&&['reaction','motion','other'].includes(key)){
   r.sound=['','V12','V14','V06','V01'][r.reaction];r.at=r.reaction===2?.32:.46
  }
  if(el.dataset.field==='motion'){r.unsure=false;el.closest('article').querySelector('.warn')?.remove()}
 }
 if(['actor','other','motion','reaction'].includes(el.dataset.field))drawRows()
 if(el.dataset.field==='idx'){r.idx=+el.value;r.unsure=false;el.closest('article').querySelector('.warn')?.remove()}
 if(el.dataset.field==='sound'){r.sound=el.value;r.at=.2}
 if(el.dataset.field==='d'){r.d=Math.min(30,Math.max(.25,Number(el.value)||2));el.value=r.d}
 autoSummary()
}
$('autoShots').onchange=updateAuto
$('autoSplit').onchange=$('autoPace').onchange=analyseScript
$('autoMusic').onchange=autoSummary
$('autoText').oninput=()=>{clearTimeout(autoTimer);$('autoBuild').disabled=true;autoTimer=setTimeout(analyseScript,320)}
on('autoClose',()=>$('autoPanel').close())
on('autoFile',()=>$('autoTextFile').click())
$('autoTextFile').onchange=run(async()=>{
 const file=$('autoTextFile').files[0];if(!file)return
 $('autoTextFile').value=''
 if(file.size>150000)return noteAuto('Tệp lớn hơn 150 KB.',true)
 let text=await file.text()
 if(/\.srt$/i.test(file.name))text=text.trim().split(/\r?\n\s*\r?\n/).map(x=>x.split(/\r?\n/).filter(s=>!/^\d+$/.test(s)&&!s.includes('-->')).join(' ')).join('\n')
 if(text.length>24000)return noteAuto('Giới hạn 24.000 ký tự mỗi lần.',true)
 $('autoText').value=text;$('autoTitle').value=file.name.replace(/\.[^.]+$/,'');analyseScript()
})
on('autoSample',()=>{
 if($('autoText').value.trim()&&$('autoText').value!==(is3D()?demo3D:demoScript)&&!confirm('Thay nội dung đang nhập bằng kịch bản mẫu?'))return
 $('autoText').value=is3D()?demo3D:demoScript;$('autoTitle').value=is3D()?'Đối luyện trên Vân Đài':'Kian • Luyện quyền';analyseScript()
})
export async function scriptPanel(text){
 pause();player.pause()
 if(!engine){
  const bytes=Uint8Array.from(atob('__WASM__'),x=>x.charCodeAt(0))
  engine=(await WebAssembly.instantiate(bytes)).instance.exports
 }
 const videos=lib.items.filter(m=>m.type==='video')
 autoMedia=autoSources.map(([title,folder,file,a,b])=>({title,src:videos.find(m=>m.folder===folder&&m.name===file)?.src,a,b}))
 autoMedia.push(...videos.filter(m=>m.channel===channel).map(m=>({title:m.name,src:m.src,a:0})))
 audioMap=new Map(lib.items.filter(m=>m.bank).map(m=>[audioId(m),m]))
 const tracks=[...audioMap].filter(([k,m])=>m.bank.bpm).map(([k,m])=>[k,m.name])
 $('autoMusic').innerHTML=autoOptions([['auto','Tự chọn'],['','Không nhạc'],...tracks],'auto')
 if(text!==undefined){$('autoText').value=text;$('autoTitle').value=''}
 else if(project.script&&!$('autoText').value){$('autoText').value=project.script;$('autoTitle').value=project.name}
 $('autoRatio').value=project.ratio
 $('autoPanel').showModal();analyseScript()
}
on('autoOpen',()=>scriptPanel())
$('autoPanel').oncancel=e=>{if(autoBusy)e.preventDefault()}
async function assemble(){
 if(!autoRows.length||autoBusy)return
 const form=$('autoPanel'),owner=channel
 autoBusy=true;form.querySelectorAll('input,textarea,button,select').forEach(b=>b.disabled=true)
 try{
 const p={id:uid(),name:$('autoTitle').value.trim()||'Tự dựng '+(Object.keys(store).length+1),ratio:$('autoRatio').value,channel,clips:[],sounds:[],script:$('autoText').value}
 let takes
 if(is3D()){
  $('stop3D').hidden=$('live3D').hidden=false;$('stop3D').disabled=false
  noteAuto('Đang chuẩn bị trường quay…')
  takes=await stage3D.render(autoRows,p.ratio)
  p.direction=structuredClone(autoRows)
 }
 let at=0,adjusted=0
 for(const [i,r] of autoRows.entries()){
  noteAuto('Đang dựng cảnh '+(i+1)+' / '+autoRows.length)
  const m=takes?takes[i]:autoMedia[r.idx]
  if(!m?.src)throw Error('Thiếu video nguồn. Hãy nhập video và quét lại.')
  const c=await clip(m.src)
  c.in=m.a;c.out=Math.min(c.duration,m.b??(m.a+r.d))
  if(c.out-c.in<.05)throw Error('Tệp nguồn quá ngắn ở cảnh '+(i+1))
  const span=c.out-c.in
  c.speed=Math.max(.5,Math.min(2,span/r.d))
  if(Math.abs(len(c)-r.d)>.02)adjusted++
  c.caption=r.text;c.gain=0;c.scene=m.title
  p.clips.push(c)
  if($('autoFx').checked&&r.sound&&audioMap.has(r.sound)){
   const a=await clip(audioMap.get(r.sound).src)
   a.start=round(at+len(c)*r.at);a.out=Math.min(a.out,len(c)*(1-r.at)+.12)
   a.gain=.38;a.fadeOut=Math.min(.12,a.out*.18);p.sounds.push(a)
  }
  at+=len(c)
 }
 const music=$('autoMusic').value==='auto'?autoTrack:$('autoMusic').value
 let tail=0
 if(audioMap.has(music)){
  while(at-tail>.06&&p.sounds.length<64){
   const a=await clip(audioMap.get(music).src)
   a.start=round(tail);a.out=Math.min(a.out,at-tail);a.gain=.27
   if(!tail)a.fadeIn=Math.min(.5,a.out*.26)
   tail+=a.out;if(at-tail<.06)a.fadeOut=Math.min(1,a.out*.45)
   p.sounds.push(a)
  }
 }
 if(owner!==channel)throw Error('Kênh đã thay đổi.')
 switchTab('video');openProject(p);$('fit').click();form.close()
 msg('Đã dựng '+p.clips.length+' cảnh · '+fmt(at)+(adjusted?' · '+adjusted+' cảnh đổi thời lượng theo nguồn':'')+(music&&tail<at-.06?' · Nhạc nền chưa phủ hết phim':''))
 }catch(e){noteAuto(e.message,true)}
 finally{$('stop3D').hidden=$('live3D').hidden=true;autoBusy=false;form.querySelectorAll('input,textarea,button,select').forEach(b=>b.disabled=false)}
}
on('autoBuild',assemble)
function srtTime(t){return new Date(Math.round(1000*t)).toISOString().slice(11,23).replace('.',',')}
on('autoSrt',()=>{
 const s=project.clips.filter(c=>c.caption).map((c,i)=>[i+1,srtTime(start(c))+' --> '+srtTime(start(c)+len(c)),c.caption,''].join('\n')).join('\n')
 const a=document.createElement('a');a.download=project.name+'.srt';a.href=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
})
