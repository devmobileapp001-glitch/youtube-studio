const host=document.getElementById('workbench')
const root=host.attachShadow({mode:'open'})
root.append(document.getElementById('editor-template').content.cloneNode(true))
const $=id=>root.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const uid=()=>crypto.randomUUID(),copy=structuredClone,round=x=>Math.round(x*1000)/1000
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const msg=s=>$('message').textContent=s
const error=e=>msg('Lỗi · '+e.message)
const run=fn=>async e=>{try{await fn(e)}catch(err){error(err)}}
const on=(id,fn)=>$(id).onclick=run(fn)
const options=arr=>arr.map(s=>'<option>'+esc(s)+'</option>').join('')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
let lib,project,channel,selected,time=0,playing=false,last,mediaType='video',fav=false,limit=70,undo=[],redo=[],candidate,original,aiBusy=false
const layers=new Map(),movie=$('movie'),player=$('player'),probes=new Map()
const store=JSON.parse(localStorage.frameCuts||'{}')
const clips=()=>[...project.clips,...project.sounds]
const selectedClip=()=>clips().find(c=>c.id===selected)
const len=c=>(c.out-c.in)/c.speed
const start=c=>project.sounds.includes(c)?c.start:project.clips.slice(0,project.clips.indexOf(c)).reduce((n,x)=>n+len(x),0)
const total=()=>project.clips.reduce((n,c)=>n+len(c),0)
const asset=src=>lib.items.find(m=>m.src===src)
const label=c=>asset(c.src)?.name||'Thiếu nguồn'
const wave=src=>'/edit/wave?src='+encodeURIComponent(src)
const scale=()=>+$('zoom').value
async function api(path,value){
 const r=await fetch('/edit/'+path+(value?(path.includes('?')?'&':'?')+'channel='+encodeURIComponent(channel):''),value?{method:'POST',headers:{'X-Studio':'1'},body:value instanceof File?value:JSON.stringify(value)}:{})
 const data=await r.json()
 if(!r.ok)throw Error(data)
 return data
}
async function clip(src){
 if(!probes.has(src))probes.set(src,await api('probe?src='+encodeURIComponent(src)))
 const {duration}=probes.get(src)
 return {id:uid(),src,in:0,out:duration,duration,start:0,speed:1,gain:1,fadeIn:0,fadeOut:0,zoom:1,light:0,sat:1,contrast:1}
}
function save(){
 store[project.id]=copy(project)
 localStorage.frameCuts=JSON.stringify(store)
 localStorage['cut:'+channel]=project.id
 $('saved').textContent='Đã lưu cục bộ'
 $('projects').innerHTML=Object.values(store).filter(x=>x.channel===channel).map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')
 $('projects').value=project.id
}
function openProject(p){
 pause();project=copy(p||{channel,id:uid(),name:'Bản dựng '+(Object.keys(store).length+1),ratio:'16:9',clips:[],sounds:[]})
 selected=project.clips[0]?.id;time=0;undo=[];redo=[];candidate=original=null
 $('channel').value=channel;$('scope').value=channel;$('result').hidden=true
 save();draw();list()
}
function edit(fn){
 pause();undo.push(copy(project));if(undo.length>80)undo.shift();redo=[];fn()
 candidate=original=null;save();draw()
}
function historyStep(from,to){
 if(!from.length)return
 pause();to.push(project);project=from.pop();original=candidate=null;save();draw()
}
function list(){
 const audio=mediaType==='audio'
 $('audio').classList.toggle('on',audio);$('video').classList.toggle('on',!audio)
 $('fav').classList.toggle('on',fav);$('category').hidden=!audio;$('listen').hidden=!audio||!player.getAttribute('src')
 const category=$('category').value
 $('category').innerHTML='<option value="">Mọi loại</option>'+options([...new Set(lib.items.map(m=>m.category).filter(Boolean))])
 $('category').value=category
 const q=$('search').value.toLowerCase(),scope=$('scope').value
 const items=lib.items.filter(m=>m.type===mediaType&&(!scope||m.channel===scope)&&(!fav||m.fav)&&(!audio||!category||m.category===category)&&(m.name+' '+m.folder).toLowerCase().includes(q))
 $('count').textContent=items.length+' tệp · '+(audio?'Bấm để nghe thử':'Bấm ＋ để ghép vào cuối')
 $('assets').innerHTML=items.slice(0,limit).map(m=>'<div class="asset" data-src="'+m.src+'" title="'+esc(m.channel+' / '+m.folder+' / '+m.name)+'">'+(audio?'<span class="note">♫</span>':'<img loading="lazy" src="'+m.src.replace('/file/','/poster/')+'">')+'<div><strong>'+esc(m.name)+'</strong><small>'+esc(m.category||m.channel)+' · '+esc(m.folder.split('/').pop())+'</small></div>'+(audio?'<button class="star" data-op="star">'+(m.fav?'★':'☆')+'</button><button title="Sửa thông tin" data-op="tag">⋯</button>':'')+'<button data-op="add" title="Thêm vào timeline">＋</button></div>').join('')+(items.length>limit?'<button id="more">Xem thêm</button>':'')
 if($('more'))on('more',()=>{limit+=70;list()})
}
function switchTab(type){
 mediaType=type;fav=false;limit=70;player.pause();$('search').value='';$('category').value='';list()
}
async function add(m,replace=false){
 const p=project,target=selectedClip(),c=await clip(m.src)
 if(p!==project||replace&&target!==selectedClip())return
 player.pause()
 edit(()=>{
  if(m.type==='audio'){c.start=time>=total()?0:time;project.sounds.push(c)}
  else if(replace){time=start(target);project.clips.splice(project.clips.indexOf(target),1,c)}
  else{time=total();project.clips.push(c)}
  selected=c.id
 })
 reveal()
}
on('assets',async e=>{
 const row=e.target.closest('.asset')
 if(!row)return
 const m=asset(row.dataset.src),op=e.target.dataset.op
 if(op==='add'||m.type==='video')return add(m)
 if(op==='star'){Object.assign(m,await api('tag',{...m,fav:!m.fav}));return list()}
 if(op==='tag'){
  $('title').value=m.name;$('group').value=m.category||''
  $('tags').querySelector('form').onsubmit=run(async e=>{
   e.preventDefault();Object.assign(m,await api('tag',{...m,name:$('title').value,category:$('group').value.trim()}));$('tags').close();list();tracks()
  })
  return $('tags').showModal()
 }
 pause();$('song').textContent=m.name;$('wave').src=wave(m.src);$('listen').hidden=false
 if(player.getAttribute('src')===m.src&&!player.paused)return player.pause()
 player.src=m.src;await player.play()
})
on('wave',e=>{if(player.duration)player.currentTime=player.duration*e.offsetX/$('wave').clientWidth})
on('close',()=>$('tags').close())
on('video',()=>switchTab('video'));on('audio',()=>switchTab('audio'))
on('fav',()=>{fav=!fav;list()});on('scan',async()=>{lib=await api('list');list();draw();msg('Đã quét lại')})
$('search').oninput=$('scope').onchange=$('category').onchange=()=>{limit=70;list()}
on('upload',()=>$('file').click())
async function upload(files,replace=false){
 for(const f of files){
  msg('Đang nhập '+f.name)
  const m=await api('upload?name='+encodeURIComponent(f.name),f)
  lib.items.unshift(m);$('scope').value=channel;switchTab(m.type)
  if(replace){if(m.type!=='video')throw Error('Chọn video');await add(m,true)}
  msg('Đã nhập '+m.name)
 }
}
$('file').onchange=run(async()=>{await upload([...$('file').files]);$('file').value=''})
host.ondragover=e=>e.preventDefault()
host.ondrop=run(e=>{e.preventDefault();return upload([...e.dataTransfer.files])})
function pause(){
 playing=false;movie.pause();for(const a of layers.values())a.pause();$('play').textContent='▶'
}
function sync(el,c){
 const offset=Math.max(0,Math.min(len(c),time-start(c))),t=Math.min(c.out-.001,c.in+offset*c.speed)
 const changed=el.getAttribute('src')!==c.src
 if(changed)el.src=c.src
 el.playbackRate=c.speed
 el.volume=c.gain*Math.max(0,Math.min(1,c.fadeIn?offset/c.fadeIn:1,c.fadeOut?(len(c)-offset)/c.fadeOut:1))
 if(changed||Math.abs(el.currentTime-t)>(playing?.12:.001))el.currentTime=t
 if(playing&&el.paused)el.play().catch(e=>{if(e.name!=='AbortError'){pause();error(e)}})
}
function crop(){
 const frame=$('frame'),aspect=movie.videoWidth/movie.videoHeight
 if(!aspect)return
 const w=Math.min(frame.clientWidth,frame.clientHeight*aspect)
 $('crop').style.width=w+'px';$('crop').style.height=w/aspect+'px'
}
new ResizeObserver(crop).observe($('frame'))
movie.onloadedmetadata=crop
function preview(){
 time=Math.min(Math.max(time,0),total())
 const current=project.clips.find(c=>time<start(c)+len(c))||project.clips.at(-1)
 $('empty').hidden=!!current;movie.hidden=!current
 if(current){
  sync(movie,current)
  movie.style.transform='scale('+current.zoom+')'
  movie.style.filter='brightness('+(1+current.light)+') contrast('+current.contrast+') saturate('+current.sat+')'
 }
 for(const [id,a] of layers)if(!project.sounds.some(c=>c.id===id&&time>=c.start&&time<c.start+len(c))){a.pause();layers.delete(id)}
 for(const c of project.sounds)if(time>=c.start&&time<c.start+len(c)){
  if(!layers.has(c.id))layers.set(c.id,new Audio())
  sync(layers.get(c.id),c)
 }
 $('current').textContent=current?label(current):''
 $('clock').textContent=fmt(time)+' / '+fmt(total())
 $('head').style.left=time*scale()+'px'
}
function reveal(){
 const el=$('scroll'),x=time*scale()
 if(x<el.scrollLeft||x>=el.scrollLeft+el.clientWidth-5)el.scrollLeft=Math.max(0,x-60)
}
function tick(now){
 if(!playing)return
 time+=Math.max(0,now-last)/1000;last=now
 if(time>=total())pause()
 preview();reveal()
 if(playing)raf=requestAnimationFrame(tick)
}
let raf
function toggle(){
 if(playing)return pause()
 if(!total())return msg('Thêm video trước')
 if(time>=total())time=0
 player.pause();playing=true;$('play').textContent='Ⅱ';last=performance.now();cancelAnimationFrame(raf);tick(last)
}
on('play',toggle);on('full',()=>$('frame').requestFullscreen())
function seek(t){pause();time=t;preview();reveal()}
on('prev',()=>seek(time-1/30));on('next',()=>seek(time+1/30))
movie.onerror=()=>msg('Trình duyệt không phát được video này. Thử MP4 H.264.')
function tracks(){
 const z=scale(),width=Math.max($('scroll').clientWidth-1,Math.max(total(),...project.sounds.map(c=>c.start+len(c)))*z+50)
 const step=[.5,1,2,5,10,15,30,60,120].find(n=>n*z>=65)
 let html='<div class="ruler">'
 for(let t=0;t*z<width-30;t+=step)html+='<small style="left:'+t*z+'px">'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</small>'
 function block(c,audio){
  const poster=audio?'':';background-image:linear-gradient(#1236,#123a),url('+c.src.replace('/file/','/poster/')+')'
  return '<div data-id="'+c.id+'" class="block '+(selected===c.id?'selected':'')+'" style="left:'+start(c)*z+'px;width:'+Math.max(2,len(c)*z)+'px'+poster+'"><span>'+esc(label(c))+' · '+round(len(c))+'s</span>'+(audio?'<img loading="lazy" style="width:'+100*c.duration/(c.out-c.in)+'%;left:'+-100*c.in/(c.out-c.in)+'%" src="'+wave(c.src)+'">':'')+(len(c)*z>28?'<u data-edge="in"></u><u data-edge="out"></u>':'')+'</div>'
 }
 html+='</div><div class="lane">'+(project.clips.map(c=>block(c,false)).join('')||'<em>V1　＋ Thêm video</em>')+'</div>'
 html+=project.sounds.map(c=>'<div class="lane sound">'+block(c,true)+'</div>').join('')||'<div class="lane sound"><em>♫　Thêm âm thanh tại vạch phát</em></div>'
 $('tracks').style.width=width+'px';$('tracks').innerHTML=html+'<div id="head"></div>'
}
$('tracks').onpointerdown=e=>{
 if(e.button)return
 pause()
 const node=e.target.closest('.block'),c=node&&clips().find(c=>c.id===node.dataset.id),x=e.clientX
 const edge=e.target.dataset.edge
 const pos=e=>Math.max(0,(e.clientX-$('tracks').getBoundingClientRect().left)/scale())
 if(c){selected=c.id;inspect();root.querySelectorAll('.block').forEach(n=>n.classList.toggle('selected',n===node))}
 time=pos(e);preview()
 window.onpointermove=ev=>{
  if(edge){
   const delta=(ev.clientX-x)/scale()*c.speed
   const value=edge==='in'?Math.max(0,Math.min(c.out-.051,c.in+delta)):Math.min(c.duration,Math.max(c.in+.051,c.out+delta))
   const shift=(value-c[edge])/c.speed
   node.style.width=Math.max(2,(len(c)+(edge==='in'?-shift:shift))*scale())+'px'
   if(edge==='in')node.style.left=(start(c)+shift)*scale()+'px'
   node.dataset.trim=value;msg('Cắt · '+round(value)+' s')
  }else if(c)node.style.transform='translateX('+(ev.clientX-x)+'px)'
  else{time=pos(ev);preview()}
 }
 window.onpointerup=ev=>{
  window.onpointerup=window.onpointermove=null
  if(!c)return
  if(Math.abs(ev.clientX-x)<5){tracks();preview();return}
  edit(()=>{
   if(edge){
    const value=+(node.dataset.trim||c[edge])
    if(edge==='in'&&project.sounds.includes(c))c.start=Math.max(0,c.start+(value-c.in)/c.speed)
    c[edge]=value
   }else if(project.sounds.includes(c))c.start=round(Math.max(0,c.start+(ev.clientX-x)/scale()))
   else{
    const arr=project.clips,index=arr.findIndex(o=>pos(ev)<start(o)+len(o))
    arr.splice(arr.indexOf(c),1);arr.splice(index<0?arr.length:index,0,c)
   }
   time=start(c)
  })
 }
}
$('zoom').oninput=()=>{tracks();preview();reveal()}
on('fit',()=>{$('zoom').value=Math.max(1,Math.floor(($('scroll').clientWidth-55)/total()));$('zoom').oninput()})
function draw(){
 $('name').value=project.name;$('ratio').value=project.ratio
 $('frame').style.setProperty('--ratio',project.ratio.split(':').reduce((a,b)=>a/b))
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 tracks();inspect();preview()
}
const fields={in:['Điểm vào (s)',0],out:['Điểm ra (s)',0],start:['Bắt đầu (s)',0,86400],speed:['Tốc độ ×',.5,2],gain:['Âm lượng %',0,100],fadeIn:['Tăng dần (s)',0,36000],fadeOut:['Giảm dần (s)',0,36000],zoom:['Thu phóng ×',1,3],light:['Độ sáng',-.5,.5],contrast:['Tương phản',.5,2],sat:['Bão hoà',0,2]}
function valid(c){
 for(const [k,[title,min,max]] of Object.entries(fields)){
  if(!Number.isFinite(c[k])||c[k]<min||c[k]>(k==='gain'?1:max??c.duration))throw Error('Kiểm tra '+title)
 }
 if(c.out-c.in<.05)throw Error('Mỗi đoạn cần ít nhất 0,05 giây')
}
function inspect(){
 const c=selectedClip(),box=$('inspector')
 for(const id of ['remove','duplicate','split'])$(id).disabled=!c
 if(!c){box.innerHTML='<h3>Thuộc tính đoạn</h3><p>Chọn một đoạn trên timeline để cắt, chỉnh âm lượng hoặc yêu cầu AI dựng lại.</p><hr><p>＋ Ghép video theo thứ tự.<br>♫ Lồng tiếng tại vị trí phát.<br>✂ Tách đoạn tại vạch trắng.</p><p>Dự án tự lưu trong trình duyệt này. MP4 được xuất vào thư mục videos của kênh.</p>';return}
 const audio=project.sounds.includes(c)
 const inputs=keys=>'<div class="pair">'+keys.map(k=>'<label>'+fields[k][0]+'<input type="number" data-key="'+k+'" step="any" min="'+fields[k][1]+'" max="'+(fields[k][2]??c.duration)+'" value="'+round(c[k]*(k==='gain'?100:1))+'"></label>').join('')+'</div>'
 box.innerHTML='<h3>'+(audio?'♫ Âm thanh':'▣ Video')+' · '+round(len(c))+' s</h3><strong>'+esc(label(c))+'</strong><p>Nguồn '+fmt(c.duration)+' · Tại '+fmt(start(c))+'</p>'+
 inputs(['in','out','speed','gain','fadeIn','fadeOut',...(audio?['start']:[])])+
 (audio?(c.start+len(c)>total()?'<p>Phần sau cuối video sẽ không được xuất.</p>':''):'<details><summary>Khung hình và màu sắc</summary>'+inputs(['zoom','light','contrast','sat'])+'</details><button id="replace">Thay bằng tệp…</button><input type="file" id="newClip" accept=".mp4,.webm,.mov,.m4v" hidden><hr><h3 id="ai">✦ Dựng đoạn bằng AI</h3><select id="tool">'+['codex','claude','agy'].map(t=>'<option '+(!lib.tools[t]?'disabled':'')+' value="'+t+'">'+t+(!lib.tools[t]?' · Chưa cài':'')+'</option>').join('')+'</select><textarea id="prompt" rows="3" maxlength="3000" placeholder="Ví dụ, bỏ 0,4 giây đầu bị giật, phóng gần 10%"></textarea><small id="notice"></small><button id="fix">Sửa đoạn</button><button id="remix">Dựng lại từ gốc</button><button id="generate">Tạo cảnh mới</button><small>'+(lib.generator?'Gửi video đoạn này và yêu cầu tới bộ tạo video đã cấu hình.':'Tạo cảnh mới cần kết nối FRAME_VIDEO_GENERATOR.')+'</small><div id="review"></div>')
 box.querySelectorAll('[data-key]').forEach(el=>el.onchange=run(()=>{
  const k=el.dataset.key,next={...c,[k]:el.valueAsNumber/(k==='gain'?100:1)}
  try{valid(next)}catch(e){el.value=round(c[k]*(k==='gain'?100:1));throw e}
  const expanded=box.querySelector('details')?.open
  edit(()=>{Object.assign(c,next);time=start(c)})
  if(expanded)box.querySelector('details').open=true
 }))
 if(audio)return
 on('replace',()=>$('newClip').click())
 $('newClip').onchange=run(()=>upload([...$('newClip').files],true))
 $('prompt').value=drafts.get(c.id)||'';$('prompt').oninput=e=>drafts.set(c.id,e.target.value)
 $('tool').onchange=()=>{$('notice').textContent=$('tool').value==='codex'?'Codex nhận yêu cầu, thông số và 6 ảnh mẫu.':'AI nhận yêu cầu và thông số, không nhận hình ảnh.'}
 $('tool').onchange()
 for(const id of ['fix','remix','generate']){
  $(id).disabled=aiBusy||(id==='generate'?!lib.generator:!$('tool').value)
  on(id,()=>ask(id,c))
 }
 if(candidate?.id===c.id){
  requestAnimationFrame(()=>{$('inspector').scrollTop=$('inspector').scrollHeight})
  $('review').innerHTML='<p>'+esc(candidate.src!==original.src?'Cảnh mới':Object.keys(fields).filter(k=>candidate[k]!==original[k]).map(k=>fields[k][0]+' → '+round(candidate[k]*(k==='gain'?100:1))).join(' · '))+'</p><button id="try">Xem thử</button><button id="accept" class="primary">Áp dụng</button><button id="reject">Bỏ</button>'
  on('try',()=>{
   pause()
   const d=document.createElement('dialog')
   d.style.width='min(80vw,890px)';d.innerHTML='<h3>Bản đề xuất</h3><div style="overflow:hidden"><video controls style="position:static;max-height:65vh"></video></div><button>Đóng</button>'
   root.append(d);d.showModal()
   const v=d.querySelector('video'),alt=candidate
   v.src=alt.src;v.currentTime=alt.in;v.playbackRate=alt.speed;v.volume=alt.gain
   v.style.filter='brightness('+(1+alt.light)+') contrast('+alt.contrast+') saturate('+alt.sat+')'
   v.style.clipPath='inset('+(50-50/alt.zoom)+'%)';v.style.transform='scale('+alt.zoom+')'
   v.onclick=()=>v.paused?v.play():v.pause()
   v.ontimeupdate=()=>{
    if(v.currentTime>=alt.out){v.pause();v.currentTime=alt.in}
    if(v.currentTime<alt.in)v.currentTime=alt.in
    const offset=(v.currentTime-alt.in)/alt.speed
    v.volume=alt.gain*Math.max(0,Math.min(1,alt.fadeIn?offset/alt.fadeIn:1,alt.fadeOut?(len(alt)-offset)/alt.fadeOut:1))
   }
   d.querySelector('button').onclick=()=>d.close();d.onclose=()=>{v.pause();d.remove()}
   return v.play()
  })
  on('accept',()=>edit(()=>{Object.assign(c,candidate);time=start(c)}))
  on('reject',()=>{candidate=original=null;inspect()})
 }
}
on('focusAI',()=>{
 if(!$('prompt'))return msg('Chọn một đoạn video trước')
 $('prompt').focus();$('inspector').scrollTop=$('inspector').scrollHeight
})
const drafts=new Map()
async function task(op,data){
 const {id}=await api(op,data)
 for(;;){
  await wait(650)
  const t=await api('task?id='+id)
  if(t.state==='error')throw Error(t.message)
  if(t.state==='done'){lib.items.unshift(t.item);list();return t.item}
  msg(t.message)
 }
}
async function ask(mode,c){
 const prompt=$('prompt').value.trim(),tool=$('tool').value
 if(!prompt)throw Error('Mô tả thay đổi bạn muốn')
 pause();aiBusy=true;candidate=null;inspect();msg('Đang chờ AI…')
 const before=copy(c)
 try{
  let next={...before}
  if(mode==='generate'){
   const item=await task('generate',{clips:[c],sounds:[],ratio:project.ratio,prompt})
   next={...await clip(item.src),id:c.id}
  }else{
   const {id}=await api('ai',{tool,clip:c,prompt,remix:mode==='remix'})
   for(;;){
    await wait(1100)
    const j=(await (await fetch('/status')).json()).jobs.find(j=>j.id===id)
    if(!j||['error','stopped'].includes(j.state))throw Error('AI chưa hoàn thành. Xem Tác vụ trong Frame Studio.')
    if(j.state!=='done')continue
    const plan=JSON.parse(j.result.match(/\{[^{}]*\}/g)?.at(-1)||'{}')
    for(const k of ['speed','gain','zoom','light','sat','contrast','fadeIn','fadeOut'])if(Object.hasOwn(plan,k))next[k]=plan[k]
    next.in+=plan.cutHead??0;next.out-=plan.cutTail??0
    valid(next)
    if(next.in<before.in||next.out>before.out||JSON.stringify(next)===JSON.stringify(before))throw Error('AI chưa đề xuất thay đổi hợp lệ. Thử mô tả cụ thể hơn.')
    break
   }
  }
  if(!project.clips.includes(c)||JSON.stringify(c)!==JSON.stringify(before))throw Error('Đoạn đã thay đổi, không tự áp dụng')
  original=before;candidate=next;selected=c.id;msg('Đã có bản đề xuất · Xem thử trước khi áp dụng')
 }finally{aiBusy=false;inspect()}
}
function split(){
 const c=selectedClip()
 if(!c)return
 const point=c.in+(time-start(c))*c.speed
 if(point<c.in+.05||point>c.out-.05)return msg('Đặt vạch phát bên trong đoạn đang chọn')
 edit(()=>{
  const audio=project.sounds.includes(c),arr=audio?project.sounds:project.clips
  const right={...c,id:uid(),in:point,fadeIn:0,start:audio?time:0}
  c.out=point;c.fadeOut=0;arr.splice(arr.indexOf(c)+1,0,right);selected=right.id
 })
}
on('split',split)
on('duplicate',()=>{
 const c=selectedClip()
 if(c)edit(()=>{
  const audio=project.sounds.includes(c),arr=audio?project.sounds:project.clips,n={...c,id:uid(),start:audio?c.start+len(c):0}
  arr.splice(arr.indexOf(c)+1,0,n);selected=n.id;time=start(n)
 })
})
on('remove',()=>{if(selectedClip())edit(()=>{for(const k of ['clips','sounds'])project[k]=project[k].filter(c=>c.id!==selected);selected=null})})
on('undo',()=>historyStep(undo,redo));on('redo',()=>historyStep(redo,undo))
on('create',()=>openProject())
$('name').onchange=e=>edit(()=>project.name=e.target.value.trim()||project.name)
$('ratio').onchange=e=>edit(()=>project.ratio=e.target.value)
$('projects').onchange=e=>openProject(store[e.target.value])
$('channel').onchange=e=>{channel=e.target.value;openProject(store[localStorage['cut:'+channel]]);host.dispatchEvent(new CustomEvent('channel',{detail:channel}))}
on('export',async()=>{
 if(!total())throw Error('Thêm ít nhất một video')
 pause();$('export').disabled=true;$('result').hidden=true;msg('Chuẩn bị xuất MP4…')
 try{
  const item=await task('export',project)
  $('result').href=item.src;$('result').hidden=false;host.dispatchEvent(new Event('exported'));msg('Đã xuất · '+item.channel+' / '+item.folder+' / '+item.name)
 }finally{$('export').disabled=false}
})
window.addEventListener('keydown',e=>{
 if(host.hidden||e.composedPath()[0].matches?.('input,textarea,select')||root.querySelector('dialog[open]')||document.querySelector('dialog[open]'))return
 const id=e.metaKey||e.ctrlKey?e.key.toLowerCase()==='z'?(e.shiftKey?'redo':'undo'):null:({Space:'play',KeyS:'split',Delete:'remove',Backspace:'remove',ArrowLeft:'prev',ArrowRight:'next'})[e.code]
 if(id){e.preventDefault();$(id).click()}
})
new ResizeObserver(()=>{if(project&&!host.hidden){tracks();preview()}}).observe(host)
on('rail',()=>host.dispatchEvent(new Event('rail')))
export function suspend(){
 pause();player.pause()
 root.querySelectorAll('dialog[open]').forEach(d=>d.close())
}

export async function show(owner,src,audio){
 if(!lib||channel!==owner||src){
  lib=await api('list')
  $('channel').innerHTML=options(lib.channels)
  $('scope').innerHTML='<option value="">Tất cả kênh</option>'+options(lib.channels)
 }
 const source=src&&asset(src)
 if(!project||channel!==owner||source){
  channel=owner
  openProject(source?null:store[localStorage['cut:'+channel]])
 }
 if(audio)switchTab('audio')
 if(source){switchTab('video');await add(source)}
 else if(src)msg('Không tìm thấy video nguồn')
 tracks();preview()
}
