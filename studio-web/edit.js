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
const bank=JSON.parse(document.getElementById('sound-bank').textContent)
const packNames=[...new Set(Object.values(bank).map(x=>x.pack))]
const fold=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function decorate(data){
 for(const m of data.items){
  const b=bank[m.src]
  if(!b)continue
  m.bank=b
  if(m.name===b.file)m.name=b.title
  m.category??=b.group
 }
 return data
}
function sources(curated){
 const audio=mediaType==='audio'
 $('scope').innerHTML=(audio?'<optgroup label="Kho âm thanh"><option value="@all">Kho âm thanh</option>'+packNames.map((n,i)=>'<option value="@'+i+'">'+esc(n)+'</option>').join('')+'</optgroup>':'')+'<option value="">Tất cả kênh</option>'+options(lib.channels)
 $('scope').value=audio&&curated?'@all':channel
}
function details(m){
 const b=m.bank
 return !b?(m.category||m.channel)+' · '+m.folder.split('/').pop():[m.category,b.seconds+'s',b.bpm&&b.bpm+' BPM',b.loop?'↻':''].filter(Boolean).join(' · ')
}
player.volume=.45
const store=JSON.parse(localStorage.frameCuts||'{}')
const clips=()=>[...project.clips,...project.sounds]
const selectedClip=()=>clips().find(c=>c.id===selected)
const len=c=>(c.out-c.in)/c.speed
const start=c=>project.sounds.includes(c)?c.start:project.clips.slice(0,project.clips.indexOf(c)).reduce((n,x)=>n+len(x),0)
const total=()=>project.clips.reduce((n,c)=>n+len(c),0)
const asset=src=>lib.items.find(m=>m.src===src)
const label=c=>c.scene||asset(c.src)?.name||'Thiếu nguồn'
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
 $('channel').value=channel;sources(true);$('result').hidden=true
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
 const scope=$('scope').value,curated=audio&&scope.startsWith('@')
 const pool=lib.items.filter(m=>m.type===mediaType&&(curated?m.bank&&(scope==='@all'||m.bank.pack===packNames[+scope.slice(1)]):!scope||m.channel===scope))
 const groups=[...new Set(pool.map(m=>m.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'))
 const category=groups.includes($('category').value)?$('category').value:''
 $('category').innerHTML='<option value="">Mọi loại</option>'+options(groups)
 $('category').value=category
 const terms=fold($('search').value).trim().split(/\s+/)
 const items=pool.filter(m=>{
  if((fav&&!m.fav)||(audio&&category&&m.category!==category))return false
  const text=fold([m.name,m.folder,m.category,m.bank?.title,m.bank?.cue,m.bank?.file,m.bank?.pack,m.bank?.bpm].join(' '))
  return terms.every(t=>text.includes(t))
 })
 if(curated)items.sort((a,b)=>packNames.indexOf(a.bank.pack)-packNames.indexOf(b.bank.pack)||a.bank.file.localeCompare(b.bank.file))
 $('count').textContent=items.length+' tệp · '+(audio?'Bấm để nghe · ＋ vào timeline':'Bấm ＋ để ghép vào cuối')
 $('assets').innerHTML=items.slice(0,limit).map(m=>'<div class="asset" data-src="'+m.src+'" title="'+esc(m.bank?m.bank.pack+' · '+m.bank.cue:m.channel+' / '+m.folder+' / '+m.name)+'">'+(audio?'<span class="note">♫</span>':'<img loading="lazy" src="'+m.src.replace('/file/','/poster/')+'">')+'<div><strong>'+esc(m.name)+'</strong><small>'+esc(details(m))+'</small></div>'+(audio?'<button class="star" data-op="star">'+(m.fav?'★':'☆')+'</button><button title="Sửa thông tin" data-op="tag">⋯</button>':'')+'<button data-op="add" title="Thêm vào timeline">＋</button></div>').join('')+(items.length>limit?'<button id="more">Xem thêm</button>':'')
 if(!items.length)$('assets').innerHTML='<p class="none">Không có tệp phù hợp. Thử đổi nguồn hoặc từ khóa.</p>'
 if($('more'))on('more',()=>{limit+=70;list()})
}
export function switchTab(type,curated=true){
 host.dispatchEvent(new CustomEvent("media",{detail:type}))
 mediaType=type;sources(curated);fav=false;
 $('search').placeholder=type==='audio'?'Tìm đấm, còi xe, piano…':'Tìm tên hoặc thư mục…'
 history.replaceState(null,'',type==='audio'?'/#sounds':'/#edit')
 $('assets').scrollTop=0;limit=70;player.pause();$('search').value='';$('category').value='';list()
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
 pause();$('song').textContent=m.name+(m.bank?' · '+m.bank.cue:'');$('song').title=$('song').textContent;$('wave').src=wave(m.src);$('listen').hidden=false
 if(player.getAttribute('src')===m.src&&!player.paused)return player.pause()
 player.src=m.src;await player.play()
})
on('wave',e=>{if(player.duration)player.currentTime=player.duration*e.offsetX/$('wave').clientWidth})
on('close',()=>$('tags').close())
on('video',()=>switchTab('video'));on('audio',()=>switchTab('audio'))
on('fav',()=>{fav=!fav;list()});on('scan',async()=>{lib=decorate(await api('list'));list();draw();msg('Đã quét lại')})
$('search').oninput=$('scope').onchange=$('category').onchange=()=>{limit=70;$('assets').scrollTop=0;list()}
on('upload',()=>$('file').click())
async function upload(files,replace=false){
 for(const f of files){
  msg('Đang nhập '+f.name)
  const m=await api('upload?name='+encodeURIComponent(f.name),f)
  lib.items.unshift(m);switchTab(m.type,false)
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
 $('autoSrt').hidden=!project.clips.some(c=>c.caption);$('name').value=project.name;$('ratio').value=project.ratio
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
 box.hidden=!c
 $('focusAI').disabled=!c||project.sounds.includes(c)

 for(const id of ['remove','duplicate','split'])$(id).disabled=!c
 if(!c){box.innerHTML='<h3>Thuộc tính đoạn</h3><p>Chọn một đoạn trên timeline để cắt, chỉnh âm lượng hoặc yêu cầu AI dựng lại.</p><hr><p>＋ Ghép video theo thứ tự.<br>♫ Lồng tiếng tại vị trí phát.<br>✂ Tách đoạn tại vạch trắng.</p><p>Dự án tự lưu trong trình duyệt này. MP4 được xuất vào thư mục videos của kênh.</p>';return}
 const audio=project.sounds.includes(c)
 const inputs=keys=>'<div class="pair">'+keys.map(k=>'<label>'+fields[k][0]+'<input type="number" data-key="'+k+'" step="any" min="'+fields[k][1]+'" max="'+(fields[k][2]??c.duration)+'" value="'+round(c[k]*(k==='gain'?100:1))+'"></label>').join('')+'</div>'
 box.innerHTML='<h3>'+(audio?'♫ Âm thanh':'▣ Video')+' · '+round(len(c))+' s</h3><strong>'+esc(label(c))+'</strong><p>Nguồn '+fmt(c.duration)+' · Tại '+fmt(start(c))+'</p>'+
 (c.caption!==undefined?'<label>Phụ đề SRT<textarea id="captionEdit" rows="2">'+esc(c.caption)+'</textarea></label>':'')+inputs(['in','out','speed','gain','fadeIn','fadeOut',...(audio?['start']:[])])+
 (audio?(c.start+len(c)>total()?'<p>Phần sau cuối video sẽ không được xuất.</p>':''):'<details><summary>Khung hình và màu sắc</summary>'+inputs(['zoom','light','contrast','sat'])+'</details><button id="replace">Thay bằng tệp…</button><input type="file" id="newClip" accept=".mp4,.webm,.mov,.m4v" hidden><details id="aiBox"><summary id="ai">✦ Dựng đoạn bằng AI</summary><select id="tool">'+['codex','claude','agy'].map(t=>'<option '+(!lib.tools[t]?'disabled':'')+' value="'+t+'">'+t+(!lib.tools[t]?' · Chưa cài':'')+'</option>').join('')+'</select><textarea id="prompt" rows="3" maxlength="3000" placeholder="Ví dụ, bỏ 0,4 giây đầu bị giật, phóng gần 10%"></textarea><small id="notice"></small><button id="fix">Sửa đoạn</button><button id="remix">Dựng lại từ gốc</button><button id="generate">Tạo cảnh mới</button><small>'+(lib.generator?'Gửi video đoạn này và yêu cầu tới bộ tạo video đã cấu hình.':'Tạo cảnh mới cần kết nối FRAME_VIDEO_GENERATOR.')+'</small><div id="review"></div></details>')
 if($('captionEdit'))$('captionEdit').onchange=e=>edit(()=>c.caption=e.target.value)
 box.querySelectorAll('[data-key]').forEach(el=>el.onchange=run(()=>{
  const k=el.dataset.key,next={...c,[k]:el.valueAsNumber/(k==='gain'?100:1)}
  try{valid(next)}catch(e){el.value=round(c[k]*(k==='gain'?100:1));throw e}
  const expanded=box.querySelector('details')?.open,aiOpen=$('aiBox')?.open
  edit(()=>{Object.assign(c,next);time=start(c)})
  if(expanded)box.querySelector('details').open=true
  if(aiOpen&&$('aiBox'))$('aiBox').open=true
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
  $('aiBox').open=true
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
 $('aiBox').open=true;$('prompt').focus();$('inspector').scrollTop=$('inspector').scrollHeight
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
on('backHome',()=>host.dispatchEvent(new Event('home')))
on('rail',()=>host.dispatchEvent(new Event('rail')))
export function suspend(){
 pause();player.pause()
 root.querySelectorAll('dialog[open]').forEach(d=>d.close())
}

export async function show(owner,src,audio){
 if(!lib||channel!==owner||src){
  lib=decorate(await api('list'))
  $('channel').innerHTML=options(lib.channels)

 }
 const source=src&&asset(src)
 if(!project||channel!==owner||source){
  channel=owner
  openProject(source?null:store[localStorage['cut:'+channel]])
 }
 if(audio)switchTab('audio')
 else if(!source&&mediaType!=='video')switchTab('video')
 if(source){switchTab('video');await add(source)}
 else if(src)msg('Không tìm thấy video nguồn')
 tracks();preview()
}

// Frame Studio • script-to-timeline.
// Frame Studio • offline 3D stage
const stage3D=(()=>{
/*MIT License

Copyright (c) 2023 Vanilagy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
"use strict";
var Mp4Muxer = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateWrapper = (obj, member, setter, getter) => ({
    set _(value) {
      __privateSet(obj, member, value, setter);
    },
    get _() {
      return __privateGet(obj, member, getter);
    }
  });
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    ArrayBufferTarget: () => ArrayBufferTarget,
    FileSystemWritableFileStreamTarget: () => FileSystemWritableFileStreamTarget,
    Muxer: () => Muxer,
    StreamTarget: () => StreamTarget
  });

  // src/misc.ts
  var bytes = new Uint8Array(8);
  var view = new DataView(bytes.buffer);
  var u8 = (value) => {
    return [(value % 256 + 256) % 256];
  };
  var u16 = (value) => {
    view.setUint16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var i16 = (value) => {
    view.setInt16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var u24 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[1], bytes[2], bytes[3]];
  };
  var u32 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var i32 = (value) => {
    view.setInt32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var u64 = (value) => {
    view.setUint32(0, Math.floor(value / 2 ** 32), false);
    view.setUint32(4, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]];
  };
  var fixed_8_8 = (value) => {
    view.setInt16(0, 2 ** 8 * value, false);
    return [bytes[0], bytes[1]];
  };
  var fixed_16_16 = (value) => {
    view.setInt32(0, 2 ** 16 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var fixed_2_30 = (value) => {
    view.setInt32(0, 2 ** 30 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var ascii = (text, nullTerminated = false) => {
    let bytes2 = Array(text.length).fill(null).map((_, i) => text.charCodeAt(i));
    if (nullTerminated)
      bytes2.push(0);
    return bytes2;
  };
  var last = (arr) => {
    return arr && arr[arr.length - 1];
  };
  var lastPresentedSample = (samples) => {
    let result = void 0;
    for (let sample of samples) {
      if (!result || sample.presentationTimestamp > result.presentationTimestamp) {
        result = sample;
      }
    }
    return result;
  };
  var intoTimescale = (timeInSeconds, timescale, round = true) => {
    let value = timeInSeconds * timescale;
    return round ? Math.round(value) : value;
  };
  var rotationMatrix = (rotationInDegrees) => {
    let theta = rotationInDegrees * (Math.PI / 180);
    let cosTheta = Math.cos(theta);
    let sinTheta = Math.sin(theta);
    return [
      cosTheta,
      sinTheta,
      0,
      -sinTheta,
      cosTheta,
      0,
      0,
      0,
      1
    ];
  };
  var IDENTITY_MATRIX = rotationMatrix(0);
  var matrixToBytes = (matrix) => {
    return [
      fixed_16_16(matrix[0]),
      fixed_16_16(matrix[1]),
      fixed_2_30(matrix[2]),
      fixed_16_16(matrix[3]),
      fixed_16_16(matrix[4]),
      fixed_2_30(matrix[5]),
      fixed_16_16(matrix[6]),
      fixed_16_16(matrix[7]),
      fixed_2_30(matrix[8])
    ];
  };
  var deepClone = (x) => {
    if (!x)
      return x;
    if (typeof x !== "object")
      return x;
    if (Array.isArray(x))
      return x.map(deepClone);
    return Object.fromEntries(Object.entries(x).map(([key, value]) => [key, deepClone(value)]));
  };
  var isU32 = (value) => {
    return value >= 0 && value < 2 ** 32;
  };

  // src/box.ts
  var box = (type, contents, children) => ({
    type,
    contents: contents && new Uint8Array(contents.flat(10)),
    children
  });
  var fullBox = (type, version, flags, contents, children) => box(
    type,
    [u8(version), u24(flags), contents ?? []],
    children
  );
  var ftyp = (details) => {
    let minorVersion = 512;
    if (details.fragmented)
      return box("ftyp", [
        ascii("iso5"),
        // Major brand
        u32(minorVersion),
        // Minor version
        // Compatible brands
        ascii("iso5"),
        ascii("iso6"),
        ascii("mp41")
      ]);
    return box("ftyp", [
      ascii("isom"),
      // Major brand
      u32(minorVersion),
      // Minor version
      // Compatible brands
      ascii("isom"),
      details.holdsAvc ? ascii("avc1") : [],
      ascii("mp41")
    ]);
  };
  var mdat = (reserveLargeSize) => ({ type: "mdat", largeSize: reserveLargeSize });
  var free = (size) => ({ type: "free", size });
  var moov = (tracks, creationTime, fragmented = false) => box("moov", null, [
    mvhd(creationTime, tracks),
    ...tracks.map((x) => trak(x, creationTime)),
    fragmented ? mvex(tracks) : null
  ]);
  var mvhd = (creationTime, tracks) => {
    let duration = intoTimescale(Math.max(
      0,
      ...tracks.filter((x) => x.samples.length > 0).map((x) => {
        const lastSample = lastPresentedSample(x.samples);
        return lastSample.presentationTimestamp + lastSample.duration;
      })
    ), GLOBAL_TIMESCALE);
    let nextTrackId = Math.max(...tracks.map((x) => x.id)) + 1;
    let needsU64 = !isU32(creationTime) || !isU32(duration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mvhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(GLOBAL_TIMESCALE),
      // Timescale
      u32OrU64(duration),
      // Duration
      fixed_16_16(1),
      // Preferred rate
      fixed_8_8(1),
      // Preferred volume
      Array(10).fill(0),
      // Reserved
      matrixToBytes(IDENTITY_MATRIX),
      // Matrix
      Array(24).fill(0),
      // Pre-defined
      u32(nextTrackId)
      // Next track ID
    ]);
  };
  var trak = (track, creationTime) => box("trak", null, [
    tkhd(track, creationTime),
    mdia(track, creationTime)
  ]);
  var tkhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let durationInGlobalTimescale = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      GLOBAL_TIMESCALE
    );
    let needsU64 = !isU32(creationTime) || !isU32(durationInGlobalTimescale);
    let u32OrU64 = needsU64 ? u64 : u32;
    let matrix;
    if (track.info.type === "video") {
      matrix = typeof track.info.rotation === "number" ? rotationMatrix(track.info.rotation) : track.info.rotation;
    } else {
      matrix = IDENTITY_MATRIX;
    }
    return fullBox("tkhd", +needsU64, 3, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.id),
      // Track ID
      u32(0),
      // Reserved
      u32OrU64(durationInGlobalTimescale),
      // Duration
      Array(8).fill(0),
      // Reserved
      u16(0),
      // Layer
      u16(0),
      // Alternate group
      fixed_8_8(track.info.type === "audio" ? 1 : 0),
      // Volume
      u16(0),
      // Reserved
      matrixToBytes(matrix),
      // Matrix
      fixed_16_16(track.info.type === "video" ? track.info.width : 0),
      // Track width
      fixed_16_16(track.info.type === "video" ? track.info.height : 0)
      // Track height
    ]);
  };
  var mdia = (track, creationTime) => box("mdia", null, [
    mdhd(track, creationTime),
    hdlr(track.info.type === "video" ? "vide" : "soun"),
    minf(track)
  ]);
  var mdhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let localDuration = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      track.timescale
    );
    let needsU64 = !isU32(creationTime) || !isU32(localDuration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mdhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.timescale),
      // Timescale
      u32OrU64(localDuration),
      // Duration
      u16(21956),
      // Language ("und", undetermined)
      u16(0)
      // Quality
    ]);
  };
  var hdlr = (componentSubtype) => fullBox("hdlr", 0, 0, [
    ascii("mhlr"),
    // Component type
    ascii(componentSubtype),
    // Component subtype
    u32(0),
    // Component manufacturer
    u32(0),
    // Component flags
    u32(0),
    // Component flags mask
    ascii("mp4-muxer-hdlr", true)
    // Component name
  ]);
  var minf = (track) => box("minf", null, [
    track.info.type === "video" ? vmhd() : smhd(),
    dinf(),
    stbl(track)
  ]);
  var vmhd = () => fullBox("vmhd", 0, 1, [
    u16(0),
    // Graphics mode
    u16(0),
    // Opcolor R
    u16(0),
    // Opcolor G
    u16(0)
    // Opcolor B
  ]);
  var smhd = () => fullBox("smhd", 0, 0, [
    u16(0),
    // Balance
    u16(0)
    // Reserved
  ]);
  var dinf = () => box("dinf", null, [
    dref()
  ]);
  var dref = () => fullBox("dref", 0, 0, [
    u32(1)
    // Entry count
  ], [
    url()
  ]);
  var url = () => fullBox("url ", 0, 1);
  var stbl = (track) => {
    const needsCtts = track.compositionTimeOffsetTable.length > 1 || track.compositionTimeOffsetTable.some((x) => x.sampleCompositionTimeOffset !== 0);
    return box("stbl", null, [
      stsd(track),
      stts(track),
      stss(track),
      stsc(track),
      stsz(track),
      stco(track),
      needsCtts ? ctts(track) : null
    ]);
  };
  var stsd = (track) => fullBox("stsd", 0, 0, [
    u32(1)
    // Entry count
  ], [
    track.info.type === "video" ? videoSampleDescription(
      VIDEO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    ) : soundSampleDescription(
      AUDIO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    )
  ]);
  var videoSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Pre-defined
    u16(0),
    // Reserved
    Array(12).fill(0),
    // Pre-defined
    u16(track.info.width),
    // Width
    u16(track.info.height),
    // Height
    u32(4718592),
    // Horizontal resolution
    u32(4718592),
    // Vertical resolution
    u32(0),
    // Reserved
    u16(1),
    // Frame count
    Array(32).fill(0),
    // Compressor name
    u16(24),
    // Depth
    i16(65535)
    // Pre-defined
  ], [
    VIDEO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track),
    track.info.decoderConfig.colorSpace ? colr(track) : null
  ]);
  var COLOR_PRIMARIES_MAP = {
    "bt709": 1,
    // ITU-R BT.709
    "bt470bg": 5,
    // ITU-R BT.470BG
    "smpte170m": 6
    // ITU-R BT.601 525 - SMPTE 170M
  };
  var TRANSFER_CHARACTERISTICS_MAP = {
    "bt709": 1,
    // ITU-R BT.709
    "smpte170m": 6,
    // SMPTE 170M
    "iec61966-2-1": 13
    // IEC 61966-2-1
  };
  var MATRIX_COEFFICIENTS_MAP = {
    "rgb": 0,
    // Identity
    "bt709": 1,
    // ITU-R BT.709
    "bt470bg": 5,
    // ITU-R BT.470BG
    "smpte170m": 6
    // SMPTE 170M
  };
  var colr = (track) => box("colr", [
    ascii("nclx"),
    // Colour type
    u16(COLOR_PRIMARIES_MAP[track.info.decoderConfig.colorSpace.primaries]),
    // Colour primaries
    u16(TRANSFER_CHARACTERISTICS_MAP[track.info.decoderConfig.colorSpace.transfer]),
    // Transfer characteristics
    u16(MATRIX_COEFFICIENTS_MAP[track.info.decoderConfig.colorSpace.matrix]),
    // Matrix coefficients
    u8((track.info.decoderConfig.colorSpace.fullRange ? 1 : 0) << 7)
    // Full range flag
  ]);
  var avcC = (track) => track.info.decoderConfig && box("avcC", [
    // For AVC, description is an AVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var hvcC = (track) => track.info.decoderConfig && box("hvcC", [
    // For HEVC, description is a HEVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var vpcC = (track) => {
    if (!track.info.decoderConfig) {
      return null;
    }
    let decoderConfig = track.info.decoderConfig;
    if (!decoderConfig.colorSpace) {
      throw new Error(`'colorSpace' is required in the decoder config for VP9.`);
    }
    let parts = decoderConfig.codec.split(".");
    let profile = Number(parts[1]);
    let level = Number(parts[2]);
    let bitDepth = Number(parts[3]);
    let chromaSubsampling = 0;
    let thirdByte = (bitDepth << 4) + (chromaSubsampling << 1) + Number(decoderConfig.colorSpace.fullRange);
    let colourPrimaries = 2;
    let transferCharacteristics = 2;
    let matrixCoefficients = 2;
    return fullBox("vpcC", 1, 0, [
      u8(profile),
      // Profile
      u8(level),
      // Level
      u8(thirdByte),
      // Bit depth, chroma subsampling, full range
      u8(colourPrimaries),
      // Colour primaries
      u8(transferCharacteristics),
      // Transfer characteristics
      u8(matrixCoefficients),
      // Matrix coefficients
      u16(0)
      // Codec initialization data size
    ]);
  };
  var av1C = () => {
    let marker = 1;
    let version = 1;
    let firstByte = (marker << 7) + version;
    return box("av1C", [
      firstByte,
      0,
      0,
      0
    ]);
  };
  var soundSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Version
    u16(0),
    // Revision level
    u32(0),
    // Vendor
    u16(track.info.numberOfChannels),
    // Number of channels
    u16(16),
    // Sample size (bits)
    u16(0),
    // Compression ID
    u16(0),
    // Packet size
    fixed_16_16(track.info.sampleRate)
    // Sample rate
  ], [
    AUDIO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track)
  ]);
  var esds = (track) => {
    let description = new Uint8Array(track.info.decoderConfig.description);
    return fullBox("esds", 0, 0, [
      // https://stackoverflow.com/a/54803118
      u32(58753152),
      // TAG(3) = Object Descriptor ([2])
      u8(32 + description.byteLength),
      // length of this OD (which includes the next 2 tags)
      u16(1),
      // ES_ID = 1
      u8(0),
      // flags etc = 0
      u32(75530368),
      // TAG(4) = ES Descriptor ([2]) embedded in above OD
      u8(18 + description.byteLength),
      // length of this ESD
      u8(64),
      // MPEG-4 Audio
      u8(21),
      // stream type(6bits)=5 audio, flags(2bits)=1
      u24(0),
      // 24bit buffer size
      u32(130071),
      // max bitrate
      u32(130071),
      // avg bitrate
      u32(92307584),
      // TAG(5) = ASC ([2],[3]) embedded in above OD
      u8(description.byteLength),
      // length
      ...description,
      u32(109084800),
      // TAG(6)
      u8(1),
      // length
      u8(2)
      // data
    ]);
  };
  var dOps = (track) => {
    let preskip = 3840;
    let gain = 0;
    const description = track.info.decoderConfig?.description;
    if (description) {
      if (description.byteLength < 18) {
        throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");
      }
      const view2 = ArrayBuffer.isView(description) ? new DataView(description.buffer, description.byteOffset, description.byteLength) : new DataView(description);
      preskip = view2.getUint16(10, true);
      gain = view2.getInt16(14, true);
    }
    return box("dOps", [
      u8(0),
      // Version
      u8(track.info.numberOfChannels),
      // OutputChannelCount
      u16(preskip),
      u32(track.info.sampleRate),
      // InputSampleRate
      fixed_8_8(gain),
      // OutputGain
      u8(0)
      // ChannelMappingFamily
    ]);
  };
  var stts = (track) => {
    return fullBox("stts", 0, 0, [
      u32(track.timeToSampleTable.length),
      // Number of entries
      track.timeToSampleTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleDelta)
        // Sample duration
      ])
    ]);
  };
  var stss = (track) => {
    if (track.samples.every((x) => x.type === "key"))
      return null;
    let keySamples = [...track.samples.entries()].filter(([, sample]) => sample.type === "key");
    return fullBox("stss", 0, 0, [
      u32(keySamples.length),
      // Number of entries
      keySamples.map(([index]) => u32(index + 1))
      // Sync sample table
    ]);
  };
  var stsc = (track) => {
    return fullBox("stsc", 0, 0, [
      u32(track.compactlyCodedChunkTable.length),
      // Number of entries
      track.compactlyCodedChunkTable.map((x) => [
        // Sample-to-chunk table
        u32(x.firstChunk),
        // First chunk
        u32(x.samplesPerChunk),
        // Samples per chunk
        u32(1)
        // Sample description index
      ])
    ]);
  };
  var stsz = (track) => fullBox("stsz", 0, 0, [
    u32(0),
    // Sample size (0 means non-constant size)
    u32(track.samples.length),
    // Number of entries
    track.samples.map((x) => u32(x.size))
    // Sample size table
  ]);
  var stco = (track) => {
    if (track.finalizedChunks.length > 0 && last(track.finalizedChunks).offset >= 2 ** 32) {
      return fullBox("co64", 0, 0, [
        u32(track.finalizedChunks.length),
        // Number of entries
        track.finalizedChunks.map((x) => u64(x.offset))
        // Chunk offset table
      ]);
    }
    return fullBox("stco", 0, 0, [
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((x) => u32(x.offset))
      // Chunk offset table
    ]);
  };
  var ctts = (track) => {
    return fullBox("ctts", 0, 0, [
      u32(track.compositionTimeOffsetTable.length),
      // Number of entries
      track.compositionTimeOffsetTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleCompositionTimeOffset)
        // Sample offset
      ])
    ]);
  };
  var mvex = (tracks) => {
    return box("mvex", null, tracks.map(trex));
  };
  var trex = (track) => {
    return fullBox("trex", 0, 0, [
      u32(track.id),
      // Track ID
      u32(1),
      // Default sample description index
      u32(0),
      // Default sample duration
      u32(0),
      // Default sample size
      u32(0)
      // Default sample flags
    ]);
  };
  var moof = (sequenceNumber, tracks) => {
    return box("moof", null, [
      mfhd(sequenceNumber),
      ...tracks.map(traf)
    ]);
  };
  var mfhd = (sequenceNumber) => {
    return fullBox("mfhd", 0, 0, [
      u32(sequenceNumber)
      // Sequence number
    ]);
  };
  var fragmentSampleFlags = (sample) => {
    let byte1 = 0;
    let byte2 = 0;
    let byte3 = 0;
    let byte4 = 0;
    let sampleIsDifferenceSample = sample.type === "delta";
    byte2 |= +sampleIsDifferenceSample;
    if (sampleIsDifferenceSample) {
      byte1 |= 1;
    } else {
      byte1 |= 2;
    }
    return byte1 << 24 | byte2 << 16 | byte3 << 8 | byte4;
  };
  var traf = (track) => {
    return box("traf", null, [
      tfhd(track),
      tfdt(track),
      trun(track)
    ]);
  };
  var tfhd = (track) => {
    let tfFlags = 0;
    tfFlags |= 8;
    tfFlags |= 16;
    tfFlags |= 32;
    tfFlags |= 131072;
    let referenceSample = track.currentChunk.samples[1] ?? track.currentChunk.samples[0];
    let referenceSampleInfo = {
      duration: referenceSample.timescaleUnitsToNextSample,
      size: referenceSample.size,
      flags: fragmentSampleFlags(referenceSample)
    };
    return fullBox("tfhd", 0, tfFlags, [
      u32(track.id),
      // Track ID
      u32(referenceSampleInfo.duration),
      // Default sample duration
      u32(referenceSampleInfo.size),
      // Default sample size
      u32(referenceSampleInfo.flags)
      // Default sample flags
    ]);
  };
  var tfdt = (track) => {
    return fullBox("tfdt", 1, 0, [
      u64(intoTimescale(track.currentChunk.startTimestamp, track.timescale))
      // Base Media Decode Time
    ]);
  };
  var trun = (track) => {
    let allSampleDurations = track.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample);
    let allSampleSizes = track.currentChunk.samples.map((x) => x.size);
    let allSampleFlags = track.currentChunk.samples.map(fragmentSampleFlags);
    let allSampleCompositionTimeOffsets = track.currentChunk.samples.map((x) => intoTimescale(x.presentationTimestamp - x.decodeTimestamp, track.timescale));
    let uniqueSampleDurations = new Set(allSampleDurations);
    let uniqueSampleSizes = new Set(allSampleSizes);
    let uniqueSampleFlags = new Set(allSampleFlags);
    let uniqueSampleCompositionTimeOffsets = new Set(allSampleCompositionTimeOffsets);
    let firstSampleFlagsPresent = uniqueSampleFlags.size === 2 && allSampleFlags[0] !== allSampleFlags[1];
    let sampleDurationPresent = uniqueSampleDurations.size > 1;
    let sampleSizePresent = uniqueSampleSizes.size > 1;
    let sampleFlagsPresent = !firstSampleFlagsPresent && uniqueSampleFlags.size > 1;
    let sampleCompositionTimeOffsetsPresent = uniqueSampleCompositionTimeOffsets.size > 1 || [...uniqueSampleCompositionTimeOffsets].some((x) => x !== 0);
    let flags = 0;
    flags |= 1;
    flags |= 4 * +firstSampleFlagsPresent;
    flags |= 256 * +sampleDurationPresent;
    flags |= 512 * +sampleSizePresent;
    flags |= 1024 * +sampleFlagsPresent;
    flags |= 2048 * +sampleCompositionTimeOffsetsPresent;
    return fullBox("trun", 1, flags, [
      u32(track.currentChunk.samples.length),
      // Sample count
      u32(track.currentChunk.offset - track.currentChunk.moofOffset || 0),
      // Data offset
      firstSampleFlagsPresent ? u32(allSampleFlags[0]) : [],
      track.currentChunk.samples.map((_, i) => [
        sampleDurationPresent ? u32(allSampleDurations[i]) : [],
        // Sample duration
        sampleSizePresent ? u32(allSampleSizes[i]) : [],
        // Sample size
        sampleFlagsPresent ? u32(allSampleFlags[i]) : [],
        // Sample flags
        // Sample composition time offsets
        sampleCompositionTimeOffsetsPresent ? i32(allSampleCompositionTimeOffsets[i]) : []
      ])
    ]);
  };
  var mfra = (tracks) => {
    return box("mfra", null, [
      ...tracks.map(tfra),
      mfro()
    ]);
  };
  var tfra = (track, trackIndex) => {
    let version = 1;
    return fullBox("tfra", version, 0, [
      u32(track.id),
      // Track ID
      u32(63),
      // This specifies that traf number, trun number and sample number are 32-bit ints
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((chunk) => [
        u64(intoTimescale(chunk.startTimestamp, track.timescale)),
        // Time
        u64(chunk.moofOffset),
        // moof offset
        u32(trackIndex + 1),
        // traf number
        u32(1),
        // trun number
        u32(1)
        // Sample number
      ])
    ]);
  };
  var mfro = () => {
    return fullBox("mfro", 0, 0, [
      // This value needs to be overwritten manually from the outside, where the actual size of the enclosing mfra box
      // is known
      u32(0)
      // Size
    ]);
  };
  var VIDEO_CODEC_TO_BOX_NAME = {
    "avc": "avc1",
    "hevc": "hvc1",
    "vp9": "vp09",
    "av1": "av01"
  };
  var VIDEO_CODEC_TO_CONFIGURATION_BOX = {
    "avc": avcC,
    "hevc": hvcC,
    "vp9": vpcC,
    "av1": av1C
  };
  var AUDIO_CODEC_TO_BOX_NAME = {
    "aac": "mp4a",
    "opus": "Opus"
  };
  var AUDIO_CODEC_TO_CONFIGURATION_BOX = {
    "aac": esds,
    "opus": dOps
  };

  // src/target.ts
  var isTarget = Symbol("isTarget");
  var Target = class {
  };
  isTarget;
  var ArrayBufferTarget = class extends Target {
    constructor() {
      super(...arguments);
      this.buffer = null;
    }
  };
  var StreamTarget = class extends Target {
    constructor(options) {
      super();
      this.options = options;
      if (typeof options !== "object") {
        throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");
      }
      if (options.onData) {
        if (typeof options.onData !== "function") {
          throw new TypeError("options.onData, when provided, must be a function.");
        }
        if (options.onData.length < 2) {
          throw new TypeError(
            "options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs."
          );
        }
      }
      if (options.chunked !== void 0 && typeof options.chunked !== "boolean") {
        throw new TypeError("options.chunked, when provided, must be a boolean.");
      }
      if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize < 1024)) {
        throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
      }
    }
  };
  var FileSystemWritableFileStreamTarget = class extends Target {
    constructor(stream, options) {
      super();
      this.stream = stream;
      this.options = options;
      if (!(stream instanceof FileSystemWritableFileStream)) {
        throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");
      }
      if (options !== void 0 && typeof options !== "object") {
        throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");
      }
      if (options) {
        if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize <= 0)) {
          throw new TypeError("options.chunkSize, when provided, must be a positive integer");
        }
      }
    }
  };

  // src/writer.ts
  var _helper, _helperView;
  var Writer = class {
    constructor() {
      this.pos = 0;
      __privateAdd(this, _helper, new Uint8Array(8));
      __privateAdd(this, _helperView, new DataView(__privateGet(this, _helper).buffer));
      /**
       * Stores the position from the start of the file to where boxes elements have been written. This is used to
       * rewrite/edit elements that were already added before, and to measure sizes of things.
       */
      this.offsets = /* @__PURE__ */ new WeakMap();
    }
    /** Sets the current position for future writes to a new one. */
    seek(newPos) {
      this.pos = newPos;
    }
    writeU32(value) {
      __privateGet(this, _helperView).setUint32(0, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 4));
    }
    writeU64(value) {
      __privateGet(this, _helperView).setUint32(0, Math.floor(value / 2 ** 32), false);
      __privateGet(this, _helperView).setUint32(4, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 8));
    }
    writeAscii(text) {
      for (let i = 0; i < text.length; i++) {
        __privateGet(this, _helperView).setUint8(i % 8, text.charCodeAt(i));
        if (i % 8 === 7)
          this.write(__privateGet(this, _helper));
      }
      if (text.length % 8 !== 0) {
        this.write(__privateGet(this, _helper).subarray(0, text.length % 8));
      }
    }
    writeBox(box2) {
      this.offsets.set(box2, this.pos);
      if (box2.contents && !box2.children) {
        this.writeBoxHeader(box2, box2.size ?? box2.contents.byteLength + 8);
        this.write(box2.contents);
      } else {
        let startPos = this.pos;
        this.writeBoxHeader(box2, 0);
        if (box2.contents)
          this.write(box2.contents);
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              this.writeBox(child);
        }
        let endPos = this.pos;
        let size = box2.size ?? endPos - startPos;
        this.seek(startPos);
        this.writeBoxHeader(box2, size);
        this.seek(endPos);
      }
    }
    writeBoxHeader(box2, size) {
      this.writeU32(box2.largeSize ? 1 : size);
      this.writeAscii(box2.type);
      if (box2.largeSize)
        this.writeU64(size);
    }
    measureBoxHeader(box2) {
      return 8 + (box2.largeSize ? 8 : 0);
    }
    patchBox(box2) {
      let endPos = this.pos;
      this.seek(this.offsets.get(box2));
      this.writeBox(box2);
      this.seek(endPos);
    }
    measureBox(box2) {
      if (box2.contents && !box2.children) {
        let headerSize = this.measureBoxHeader(box2);
        return headerSize + box2.contents.byteLength;
      } else {
        let result = this.measureBoxHeader(box2);
        if (box2.contents)
          result += box2.contents.byteLength;
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              result += this.measureBox(child);
        }
        return result;
      }
    }
  };
  _helper = new WeakMap();
  _helperView = new WeakMap();
  var _target, _buffer, _bytes, _maxPos, _ensureSize, ensureSize_fn;
  var ArrayBufferTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _ensureSize);
      __privateAdd(this, _target, void 0);
      __privateAdd(this, _buffer, new ArrayBuffer(2 ** 16));
      __privateAdd(this, _bytes, new Uint8Array(__privateGet(this, _buffer)));
      __privateAdd(this, _maxPos, 0);
      __privateSet(this, _target, target);
    }
    write(data) {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos + data.byteLength);
      __privateGet(this, _bytes).set(data, this.pos);
      this.pos += data.byteLength;
      __privateSet(this, _maxPos, Math.max(__privateGet(this, _maxPos), this.pos));
    }
    finalize() {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos);
      __privateGet(this, _target).buffer = __privateGet(this, _buffer).slice(0, Math.max(__privateGet(this, _maxPos), this.pos));
    }
  };
  _target = new WeakMap();
  _buffer = new WeakMap();
  _bytes = new WeakMap();
  _maxPos = new WeakMap();
  _ensureSize = new WeakSet();
  ensureSize_fn = function(size) {
    let newLength = __privateGet(this, _buffer).byteLength;
    while (newLength < size)
      newLength *= 2;
    if (newLength === __privateGet(this, _buffer).byteLength)
      return;
    let newBuffer = new ArrayBuffer(newLength);
    let newBytes = new Uint8Array(newBuffer);
    newBytes.set(__privateGet(this, _bytes), 0);
    __privateSet(this, _buffer, newBuffer);
    __privateSet(this, _bytes, newBytes);
  };
  var DEFAULT_CHUNK_SIZE = 2 ** 24;
  var MAX_CHUNKS_AT_ONCE = 2;
  var _target2, _sections, _chunked, _chunkSize, _chunks, _writeDataIntoChunks, writeDataIntoChunks_fn, _insertSectionIntoChunk, insertSectionIntoChunk_fn, _createChunk, createChunk_fn, _flushChunks, flushChunks_fn;
  var StreamTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _writeDataIntoChunks);
      __privateAdd(this, _insertSectionIntoChunk);
      __privateAdd(this, _createChunk);
      __privateAdd(this, _flushChunks);
      __privateAdd(this, _target2, void 0);
      __privateAdd(this, _sections, []);
      __privateAdd(this, _chunked, void 0);
      __privateAdd(this, _chunkSize, void 0);
      /**
       * The data is divided up into fixed-size chunks, whose contents are first filled in RAM and then flushed out.
       * A chunk is flushed if all of its contents have been written.
       */
      __privateAdd(this, _chunks, []);
      __privateSet(this, _target2, target);
      __privateSet(this, _chunked, target.options?.chunked ?? false);
      __privateSet(this, _chunkSize, target.options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
    }
    write(data) {
      __privateGet(this, _sections).push({
        data: data.slice(),
        start: this.pos
      });
      this.pos += data.byteLength;
    }
    flush() {
      if (__privateGet(this, _sections).length === 0)
        return;
      let chunks = [];
      let sorted = [...__privateGet(this, _sections)].sort((a, b) => a.start - b.start);
      chunks.push({
        start: sorted[0].start,
        size: sorted[0].data.byteLength
      });
      for (let i = 1; i < sorted.length; i++) {
        let lastChunk = chunks[chunks.length - 1];
        let section = sorted[i];
        if (section.start <= lastChunk.start + lastChunk.size) {
          lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
        } else {
          chunks.push({
            start: section.start,
            size: section.data.byteLength
          });
        }
      }
      for (let chunk of chunks) {
        chunk.data = new Uint8Array(chunk.size);
        for (let section of __privateGet(this, _sections)) {
          if (chunk.start <= section.start && section.start < chunk.start + chunk.size) {
            chunk.data.set(section.data, section.start - chunk.start);
          }
        }
        if (__privateGet(this, _chunked)) {
          __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, chunk.data, chunk.start);
          __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
        } else {
          __privateGet(this, _target2).options.onData?.(chunk.data, chunk.start);
        }
      }
      __privateGet(this, _sections).length = 0;
    }
    finalize() {
      if (__privateGet(this, _chunked)) {
        __privateMethod(this, _flushChunks, flushChunks_fn).call(this, true);
      }
    }
  };
  _target2 = new WeakMap();
  _sections = new WeakMap();
  _chunked = new WeakMap();
  _chunkSize = new WeakMap();
  _chunks = new WeakMap();
  _writeDataIntoChunks = new WeakSet();
  writeDataIntoChunks_fn = function(data, position) {
    let chunkIndex = __privateGet(this, _chunks).findIndex((x) => x.start <= position && position < x.start + __privateGet(this, _chunkSize));
    if (chunkIndex === -1)
      chunkIndex = __privateMethod(this, _createChunk, createChunk_fn).call(this, position);
    let chunk = __privateGet(this, _chunks)[chunkIndex];
    let relativePosition = position - chunk.start;
    let toWrite = data.subarray(0, Math.min(__privateGet(this, _chunkSize) - relativePosition, data.byteLength));
    chunk.data.set(toWrite, relativePosition);
    let section = {
      start: relativePosition,
      end: relativePosition + toWrite.byteLength
    };
    __privateMethod(this, _insertSectionIntoChunk, insertSectionIntoChunk_fn).call(this, chunk, section);
    if (chunk.written[0].start === 0 && chunk.written[0].end === __privateGet(this, _chunkSize)) {
      chunk.shouldFlush = true;
    }
    if (__privateGet(this, _chunks).length > MAX_CHUNKS_AT_ONCE) {
      for (let i = 0; i < __privateGet(this, _chunks).length - 1; i++) {
        __privateGet(this, _chunks)[i].shouldFlush = true;
      }
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
    }
    if (toWrite.byteLength < data.byteLength) {
      __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data.subarray(toWrite.byteLength), position + toWrite.byteLength);
    }
  };
  _insertSectionIntoChunk = new WeakSet();
  insertSectionIntoChunk_fn = function(chunk, section) {
    let low = 0;
    let high = chunk.written.length - 1;
    let index = -1;
    while (low <= high) {
      let mid = Math.floor(low + (high - low + 1) / 2);
      if (chunk.written[mid].start <= section.start) {
        low = mid + 1;
        index = mid;
      } else {
        high = mid - 1;
      }
    }
    chunk.written.splice(index + 1, 0, section);
    if (index === -1 || chunk.written[index].end < section.start)
      index++;
    while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
      chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
      chunk.written.splice(index + 1, 1);
    }
  };
  _createChunk = new WeakSet();
  createChunk_fn = function(includesPosition) {
    let start = Math.floor(includesPosition / __privateGet(this, _chunkSize)) * __privateGet(this, _chunkSize);
    let chunk = {
      start,
      data: new Uint8Array(__privateGet(this, _chunkSize)),
      written: [],
      shouldFlush: false
    };
    __privateGet(this, _chunks).push(chunk);
    __privateGet(this, _chunks).sort((a, b) => a.start - b.start);
    return __privateGet(this, _chunks).indexOf(chunk);
  };
  _flushChunks = new WeakSet();
  flushChunks_fn = function(force = false) {
    for (let i = 0; i < __privateGet(this, _chunks).length; i++) {
      let chunk = __privateGet(this, _chunks)[i];
      if (!chunk.shouldFlush && !force)
        continue;
      for (let section of chunk.written) {
        __privateGet(this, _target2).options.onData?.(
          chunk.data.subarray(section.start, section.end),
          chunk.start + section.start
        );
      }
      __privateGet(this, _chunks).splice(i--, 1);
    }
  };
  var FileSystemWritableFileStreamTargetWriter = class extends StreamTargetWriter {
    constructor(target) {
      super(new StreamTarget({
        onData: (data, position) => target.stream.write({
          type: "write",
          data,
          position
        }),
        chunked: true,
        chunkSize: target.options?.chunkSize
      }));
    }
  };

  // src/muxer.ts
  var GLOBAL_TIMESCALE = 1e3;
  var SUPPORTED_VIDEO_CODECS = ["avc", "hevc", "vp9", "av1"];
  var SUPPORTED_AUDIO_CODECS = ["aac", "opus"];
  var TIMESTAMP_OFFSET = 2082844800;
  var FIRST_TIMESTAMP_BEHAVIORS = ["strict", "offset", "cross-track-offset"];
  var _options, _writer, _ftypSize, _mdat, _videoTrack, _audioTrack, _creationTime, _finalizedChunks, _nextFragmentNumber, _videoSampleQueue, _audioSampleQueue, _finalized, _validateOptions, validateOptions_fn, _writeHeader, writeHeader_fn, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn, _prepareTracks, prepareTracks_fn, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn, _createSampleForTrack, createSampleForTrack_fn, _addSampleToTrack, addSampleToTrack_fn, _validateTimestamp, validateTimestamp_fn, _finalizeCurrentChunk, finalizeCurrentChunk_fn, _finalizeFragment, finalizeFragment_fn, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn, _ensureNotFinalized, ensureNotFinalized_fn;
  var Muxer = class {
    constructor(options) {
      __privateAdd(this, _validateOptions);
      __privateAdd(this, _writeHeader);
      __privateAdd(this, _computeMoovSizeUpperBound);
      __privateAdd(this, _prepareTracks);
      // https://wiki.multimedia.cx/index.php/MPEG-4_Audio
      __privateAdd(this, _generateMpeg4AudioSpecificConfig);
      __privateAdd(this, _createSampleForTrack);
      __privateAdd(this, _addSampleToTrack);
      __privateAdd(this, _validateTimestamp);
      __privateAdd(this, _finalizeCurrentChunk);
      __privateAdd(this, _finalizeFragment);
      __privateAdd(this, _maybeFlushStreamingTargetWriter);
      __privateAdd(this, _ensureNotFinalized);
      __privateAdd(this, _options, void 0);
      __privateAdd(this, _writer, void 0);
      __privateAdd(this, _ftypSize, void 0);
      __privateAdd(this, _mdat, void 0);
      __privateAdd(this, _videoTrack, null);
      __privateAdd(this, _audioTrack, null);
      __privateAdd(this, _creationTime, Math.floor(Date.now() / 1e3) + TIMESTAMP_OFFSET);
      __privateAdd(this, _finalizedChunks, []);
      // Fields for fragmented MP4:
      __privateAdd(this, _nextFragmentNumber, 1);
      __privateAdd(this, _videoSampleQueue, []);
      __privateAdd(this, _audioSampleQueue, []);
      __privateAdd(this, _finalized, false);
      __privateMethod(this, _validateOptions, validateOptions_fn).call(this, options);
      options.video = deepClone(options.video);
      options.audio = deepClone(options.audio);
      options.fastStart = deepClone(options.fastStart);
      this.target = options.target;
      __privateSet(this, _options, {
        firstTimestampBehavior: "strict",
        ...options
      });
      if (options.target instanceof ArrayBufferTarget) {
        __privateSet(this, _writer, new ArrayBufferTargetWriter(options.target));
      } else if (options.target instanceof StreamTarget) {
        __privateSet(this, _writer, new StreamTargetWriter(options.target));
      } else if (options.target instanceof FileSystemWritableFileStreamTarget) {
        __privateSet(this, _writer, new FileSystemWritableFileStreamTargetWriter(options.target));
      } else {
        throw new Error(`Invalid target: ${options.target}`);
      }
      __privateMethod(this, _prepareTracks, prepareTracks_fn).call(this);
      __privateMethod(this, _writeHeader, writeHeader_fn).call(this);
    }
    addVideoChunk(sample, meta, timestamp, compositionTimeOffset) {
      if (!(sample instanceof EncodedVideoChunk)) {
        throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addVideoChunkRaw(
        data,
        sample.type,
        timestamp ?? sample.timestamp,
        sample.duration,
        meta,
        compositionTimeOffset
      );
    }
    addVideoChunkRaw(data, type, timestamp, duration, meta, compositionTimeOffset) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).video)
        throw new Error("No video track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _videoTrack).samples.length === __privateGet(this, _options).fastStart.expectedVideoChunks) {
        throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedVideoChunks}).`);
      }
      let videoSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _videoTrack), data, type, timestamp, duration, meta, compositionTimeOffset);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _audioTrack)) {
        while (__privateGet(this, _audioSampleQueue).length > 0 && __privateGet(this, _audioSampleQueue)[0].decodeTimestamp <= videoSample.decodeTimestamp) {
          let audioSample = __privateGet(this, _audioSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        }
        if (videoSample.decodeTimestamp <= __privateGet(this, _audioTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        } else {
          __privateGet(this, _videoSampleQueue).push(videoSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
      }
    }
    addAudioChunk(sample, meta, timestamp) {
      if (!(sample instanceof EncodedAudioChunk)) {
        throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addAudioChunkRaw(data, sample.type, timestamp ?? sample.timestamp, sample.duration, meta);
    }
    addAudioChunkRaw(data, type, timestamp, duration, meta) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).audio)
        throw new Error("No audio track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _audioTrack).samples.length === __privateGet(this, _options).fastStart.expectedAudioChunks) {
        throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedAudioChunks}).`);
      }
      let audioSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _audioTrack), data, type, timestamp, duration, meta);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _videoTrack)) {
        while (__privateGet(this, _videoSampleQueue).length > 0 && __privateGet(this, _videoSampleQueue)[0].decodeTimestamp <= audioSample.decodeTimestamp) {
          let videoSample = __privateGet(this, _videoSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        }
        if (audioSample.decodeTimestamp <= __privateGet(this, _videoTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        } else {
          __privateGet(this, _audioSampleQueue).push(audioSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
      }
    }
    /** Finalizes the file, making it ready for use. Must be called after all video and audio chunks have been added. */
    finalize() {
      if (__privateGet(this, _finalized)) {
        throw new Error("Cannot finalize a muxer more than once.");
      }
      if (__privateGet(this, _options).fastStart === "fragmented") {
        for (let videoSample of __privateGet(this, _videoSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        for (let audioSample of __privateGet(this, _audioSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this, false);
      } else {
        if (__privateGet(this, _videoTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _videoTrack));
        if (__privateGet(this, _audioTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _audioTrack));
      }
      let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter(Boolean);
      if (__privateGet(this, _options).fastStart === "in-memory") {
        let mdatSize;
        for (let i = 0; i < 2; i++) {
          let movieBox2 = moov(tracks, __privateGet(this, _creationTime));
          let movieBoxSize = __privateGet(this, _writer).measureBox(movieBox2);
          mdatSize = __privateGet(this, _writer).measureBox(__privateGet(this, _mdat));
          let currentChunkPos = __privateGet(this, _writer).pos + movieBoxSize + mdatSize;
          for (let chunk of __privateGet(this, _finalizedChunks)) {
            chunk.offset = currentChunkPos;
            for (let { data } of chunk.samples) {
              currentChunkPos += data.byteLength;
              mdatSize += data.byteLength;
            }
          }
          if (currentChunkPos < 2 ** 32)
            break;
          if (mdatSize >= 2 ** 32)
            __privateGet(this, _mdat).largeSize = true;
        }
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        __privateGet(this, _writer).writeBox(movieBox);
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
        for (let chunk of __privateGet(this, _finalizedChunks)) {
          for (let sample of chunk.samples) {
            __privateGet(this, _writer).write(sample.data);
            sample.data = null;
          }
        }
      } else if (__privateGet(this, _options).fastStart === "fragmented") {
        let startPos = __privateGet(this, _writer).pos;
        let mfraBox = mfra(tracks);
        __privateGet(this, _writer).writeBox(mfraBox);
        let mfraBoxSize = __privateGet(this, _writer).pos - startPos;
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos - 4);
        __privateGet(this, _writer).writeU32(mfraBoxSize);
      } else {
        let mdatPos = __privateGet(this, _writer).offsets.get(__privateGet(this, _mdat));
        let mdatSize = __privateGet(this, _writer).pos - mdatPos;
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _mdat).largeSize = mdatSize >= 2 ** 32;
        __privateGet(this, _writer).patchBox(__privateGet(this, _mdat));
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        if (typeof __privateGet(this, _options).fastStart === "object") {
          __privateGet(this, _writer).seek(__privateGet(this, _ftypSize));
          __privateGet(this, _writer).writeBox(movieBox);
          let remainingBytes = mdatPos - __privateGet(this, _writer).pos;
          __privateGet(this, _writer).writeBox(free(remainingBytes));
        } else {
          __privateGet(this, _writer).writeBox(movieBox);
        }
      }
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
      __privateGet(this, _writer).finalize();
      __privateSet(this, _finalized, true);
    }
  };
  _options = new WeakMap();
  _writer = new WeakMap();
  _ftypSize = new WeakMap();
  _mdat = new WeakMap();
  _videoTrack = new WeakMap();
  _audioTrack = new WeakMap();
  _creationTime = new WeakMap();
  _finalizedChunks = new WeakMap();
  _nextFragmentNumber = new WeakMap();
  _videoSampleQueue = new WeakMap();
  _audioSampleQueue = new WeakMap();
  _finalized = new WeakMap();
  _validateOptions = new WeakSet();
  validateOptions_fn = function(options) {
    if (typeof options !== "object") {
      throw new TypeError("The muxer requires an options object to be passed to its constructor.");
    }
    if (!(options.target instanceof Target)) {
      throw new TypeError("The target must be provided and an instance of Target.");
    }
    if (options.video) {
      if (!SUPPORTED_VIDEO_CODECS.includes(options.video.codec)) {
        throw new TypeError(`Unsupported video codec: ${options.video.codec}`);
      }
      if (!Number.isInteger(options.video.width) || options.video.width <= 0) {
        throw new TypeError(`Invalid video width: ${options.video.width}. Must be a positive integer.`);
      }
      if (!Number.isInteger(options.video.height) || options.video.height <= 0) {
        throw new TypeError(`Invalid video height: ${options.video.height}. Must be a positive integer.`);
      }
      const videoRotation = options.video.rotation;
      if (typeof videoRotation === "number" && ![0, 90, 180, 270].includes(videoRotation)) {
        throw new TypeError(`Invalid video rotation: ${videoRotation}. Has to be 0, 90, 180 or 270.`);
      } else if (Array.isArray(videoRotation) && (videoRotation.length !== 9 || videoRotation.some((value) => typeof value !== "number"))) {
        throw new TypeError(`Invalid video transformation matrix: ${videoRotation.join()}`);
      }
      if (options.video.frameRate !== void 0 && (!Number.isInteger(options.video.frameRate) || options.video.frameRate <= 0)) {
        throw new TypeError(
          `Invalid video frame rate: ${options.video.frameRate}. Must be a positive integer.`
        );
      }
    }
    if (options.audio) {
      if (!SUPPORTED_AUDIO_CODECS.includes(options.audio.codec)) {
        throw new TypeError(`Unsupported audio codec: ${options.audio.codec}`);
      }
      if (!Number.isInteger(options.audio.numberOfChannels) || options.audio.numberOfChannels <= 0) {
        throw new TypeError(
          `Invalid number of audio channels: ${options.audio.numberOfChannels}. Must be a positive integer.`
        );
      }
      if (!Number.isInteger(options.audio.sampleRate) || options.audio.sampleRate <= 0) {
        throw new TypeError(
          `Invalid audio sample rate: ${options.audio.sampleRate}. Must be a positive integer.`
        );
      }
    }
    if (options.firstTimestampBehavior && !FIRST_TIMESTAMP_BEHAVIORS.includes(options.firstTimestampBehavior)) {
      throw new TypeError(`Invalid first timestamp behavior: ${options.firstTimestampBehavior}`);
    }
    if (typeof options.fastStart === "object") {
      if (options.video) {
        if (options.fastStart.expectedVideoChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedVideoChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedVideoChunks) || options.fastStart.expectedVideoChunks < 0) {
          throw new TypeError(`'expectedVideoChunks' must be a non-negative integer.`);
        }
      }
      if (options.audio) {
        if (options.fastStart.expectedAudioChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedAudioChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedAudioChunks) || options.fastStart.expectedAudioChunks < 0) {
          throw new TypeError(`'expectedAudioChunks' must be a non-negative integer.`);
        }
      }
    } else if (![false, "in-memory", "fragmented"].includes(options.fastStart)) {
      throw new TypeError(`'fastStart' option must be false, 'in-memory', 'fragmented' or an object.`);
    }
    if (options.minFragmentDuration !== void 0 && (!Number.isFinite(options.minFragmentDuration) || options.minFragmentDuration < 0)) {
      throw new TypeError(`'minFragmentDuration' must be a non-negative number.`);
    }
  };
  _writeHeader = new WeakSet();
  writeHeader_fn = function() {
    __privateGet(this, _writer).writeBox(ftyp({
      holdsAvc: __privateGet(this, _options).video?.codec === "avc",
      fragmented: __privateGet(this, _options).fastStart === "fragmented"
    }));
    __privateSet(this, _ftypSize, __privateGet(this, _writer).pos);
    if (__privateGet(this, _options).fastStart === "in-memory") {
      __privateSet(this, _mdat, mdat(false));
    } else if (__privateGet(this, _options).fastStart === "fragmented") {
    } else {
      if (typeof __privateGet(this, _options).fastStart === "object") {
        let moovSizeUpperBound = __privateMethod(this, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn).call(this);
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos + moovSizeUpperBound);
      }
      __privateSet(this, _mdat, mdat(true));
      __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _computeMoovSizeUpperBound = new WeakSet();
  computeMoovSizeUpperBound_fn = function() {
    if (typeof __privateGet(this, _options).fastStart !== "object")
      return;
    let upperBound = 0;
    let sampleCounts = [
      __privateGet(this, _options).fastStart.expectedVideoChunks,
      __privateGet(this, _options).fastStart.expectedAudioChunks
    ];
    for (let n of sampleCounts) {
      if (!n)
        continue;
      upperBound += (4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += (4 + 4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += 8 * n;
    }
    upperBound += 4096;
    return upperBound;
  };
  _prepareTracks = new WeakSet();
  prepareTracks_fn = function() {
    if (__privateGet(this, _options).video) {
      __privateSet(this, _videoTrack, {
        id: 1,
        info: {
          type: "video",
          codec: __privateGet(this, _options).video.codec,
          width: __privateGet(this, _options).video.width,
          height: __privateGet(this, _options).video.height,
          rotation: __privateGet(this, _options).video.rotation ?? 0,
          decoderConfig: null
        },
        // The fallback contains many common frame rates as factors
        timescale: __privateGet(this, _options).video.frameRate ?? 57600,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
    }
    if (__privateGet(this, _options).audio) {
      __privateSet(this, _audioTrack, {
        id: __privateGet(this, _options).video ? 2 : 1,
        info: {
          type: "audio",
          codec: __privateGet(this, _options).audio.codec,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate,
          decoderConfig: null
        },
        timescale: __privateGet(this, _options).audio.sampleRate,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
      if (__privateGet(this, _options).audio.codec === "aac") {
        let guessedCodecPrivate = __privateMethod(this, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn).call(
          this,
          2,
          // Object type for AAC-LC, since it's the most common
          __privateGet(this, _options).audio.sampleRate,
          __privateGet(this, _options).audio.numberOfChannels
        );
        __privateGet(this, _audioTrack).info.decoderConfig = {
          codec: __privateGet(this, _options).audio.codec,
          description: guessedCodecPrivate,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate
        };
      }
    }
  };
  _generateMpeg4AudioSpecificConfig = new WeakSet();
  generateMpeg4AudioSpecificConfig_fn = function(objectType, sampleRate, numberOfChannels) {
    let frequencyIndices = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
    let frequencyIndex = frequencyIndices.indexOf(sampleRate);
    let channelConfig = numberOfChannels;
    let configBits = "";
    configBits += objectType.toString(2).padStart(5, "0");
    configBits += frequencyIndex.toString(2).padStart(4, "0");
    if (frequencyIndex === 15)
      configBits += sampleRate.toString(2).padStart(24, "0");
    configBits += channelConfig.toString(2).padStart(4, "0");
    let paddingLength = Math.ceil(configBits.length / 8) * 8;
    configBits = configBits.padEnd(paddingLength, "0");
    let configBytes = new Uint8Array(configBits.length / 8);
    for (let i = 0; i < configBits.length; i += 8) {
      configBytes[i / 8] = parseInt(configBits.slice(i, i + 8), 2);
    }
    return configBytes;
  };
  _createSampleForTrack = new WeakSet();
  createSampleForTrack_fn = function(track, data, type, timestamp, duration, meta, compositionTimeOffset) {
    let presentationTimestampInSeconds = timestamp / 1e6;
    let decodeTimestampInSeconds = (timestamp - (compositionTimeOffset ?? 0)) / 1e6;
    let durationInSeconds = duration / 1e6;
    let adjusted = __privateMethod(this, _validateTimestamp, validateTimestamp_fn).call(this, presentationTimestampInSeconds, decodeTimestampInSeconds, track);
    presentationTimestampInSeconds = adjusted.presentationTimestamp;
    decodeTimestampInSeconds = adjusted.decodeTimestamp;
    if (meta?.decoderConfig) {
      if (track.info.decoderConfig === null) {
        track.info.decoderConfig = meta.decoderConfig;
      } else {
        Object.assign(track.info.decoderConfig, meta.decoderConfig);
      }
    }
    let sample = {
      presentationTimestamp: presentationTimestampInSeconds,
      decodeTimestamp: decodeTimestampInSeconds,
      duration: durationInSeconds,
      data,
      size: data.byteLength,
      type,
      // Will be refined once the next sample comes in
      timescaleUnitsToNextSample: intoTimescale(durationInSeconds, track.timescale)
    };
    return sample;
  };
  _addSampleToTrack = new WeakSet();
  addSampleToTrack_fn = function(track, sample) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      track.samples.push(sample);
    }
    const sampleCompositionTimeOffset = intoTimescale(sample.presentationTimestamp - sample.decodeTimestamp, track.timescale);
    if (track.lastTimescaleUnits !== null) {
      let timescaleUnits = intoTimescale(sample.decodeTimestamp, track.timescale, false);
      let delta = Math.round(timescaleUnits - track.lastTimescaleUnits);
      track.lastTimescaleUnits += delta;
      track.lastSample.timescaleUnitsToNextSample = delta;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        let lastTableEntry = last(track.timeToSampleTable);
        if (lastTableEntry.sampleCount === 1) {
          lastTableEntry.sampleDelta = delta;
          lastTableEntry.sampleCount++;
        } else if (lastTableEntry.sampleDelta === delta) {
          lastTableEntry.sampleCount++;
        } else {
          lastTableEntry.sampleCount--;
          track.timeToSampleTable.push({
            sampleCount: 2,
            sampleDelta: delta
          });
        }
        const lastCompositionTimeOffsetTableEntry = last(track.compositionTimeOffsetTable);
        if (lastCompositionTimeOffsetTableEntry.sampleCompositionTimeOffset === sampleCompositionTimeOffset) {
          lastCompositionTimeOffsetTableEntry.sampleCount++;
        } else {
          track.compositionTimeOffsetTable.push({
            sampleCount: 1,
            sampleCompositionTimeOffset
          });
        }
      }
    } else {
      track.lastTimescaleUnits = 0;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        track.timeToSampleTable.push({
          sampleCount: 1,
          sampleDelta: intoTimescale(sample.duration, track.timescale)
        });
        track.compositionTimeOffsetTable.push({
          sampleCount: 1,
          sampleCompositionTimeOffset
        });
      }
    }
    track.lastSample = sample;
    let beginNewChunk = false;
    if (!track.currentChunk) {
      beginNewChunk = true;
    } else {
      let currentChunkDuration = sample.presentationTimestamp - track.currentChunk.startTimestamp;
      if (__privateGet(this, _options).fastStart === "fragmented") {
        let mostImportantTrack = __privateGet(this, _videoTrack) ?? __privateGet(this, _audioTrack);
        const chunkDuration = __privateGet(this, _options).minFragmentDuration ?? 1;
        if (track === mostImportantTrack && sample.type === "key" && currentChunkDuration >= chunkDuration) {
          beginNewChunk = true;
          __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this);
        }
      } else {
        beginNewChunk = currentChunkDuration >= 0.5;
      }
    }
    if (beginNewChunk) {
      if (track.currentChunk) {
        __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, track);
      }
      track.currentChunk = {
        startTimestamp: sample.presentationTimestamp,
        samples: []
      };
    }
    track.currentChunk.samples.push(sample);
  };
  _validateTimestamp = new WeakSet();
  validateTimestamp_fn = function(presentationTimestamp, decodeTimestamp, track) {
    const strictTimestampBehavior = __privateGet(this, _options).firstTimestampBehavior === "strict";
    const noLastDecodeTimestamp = track.lastDecodeTimestamp === -1;
    const timestampNonZero = decodeTimestamp !== 0;
    if (strictTimestampBehavior && noLastDecodeTimestamp && timestampNonZero) {
      throw new Error(
        `The first chunk for your media track must have a timestamp of 0 (received DTS=${decodeTimestamp}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`
      );
    } else if (__privateGet(this, _options).firstTimestampBehavior === "offset" || __privateGet(this, _options).firstTimestampBehavior === "cross-track-offset") {
      if (track.firstDecodeTimestamp === void 0) {
        track.firstDecodeTimestamp = decodeTimestamp;
      }
      let baseDecodeTimestamp;
      if (__privateGet(this, _options).firstTimestampBehavior === "offset") {
        baseDecodeTimestamp = track.firstDecodeTimestamp;
      } else {
        baseDecodeTimestamp = Math.min(
          __privateGet(this, _videoTrack)?.firstDecodeTimestamp ?? Infinity,
          __privateGet(this, _audioTrack)?.firstDecodeTimestamp ?? Infinity
        );
      }
      decodeTimestamp -= baseDecodeTimestamp;
      presentationTimestamp -= baseDecodeTimestamp;
    }
    if (decodeTimestamp < track.lastDecodeTimestamp) {
      throw new Error(
        `Timestamps must be monotonically increasing (DTS went from ${track.lastDecodeTimestamp * 1e6} to ${decodeTimestamp * 1e6}).`
      );
    }
    track.lastDecodeTimestamp = decodeTimestamp;
    return { presentationTimestamp, decodeTimestamp };
  };
  _finalizeCurrentChunk = new WeakSet();
  finalizeCurrentChunk_fn = function(track) {
    if (__privateGet(this, _options).fastStart === "fragmented") {
      throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");
    }
    if (!track.currentChunk)
      return;
    track.finalizedChunks.push(track.currentChunk);
    __privateGet(this, _finalizedChunks).push(track.currentChunk);
    if (track.compactlyCodedChunkTable.length === 0 || last(track.compactlyCodedChunkTable).samplesPerChunk !== track.currentChunk.samples.length) {
      track.compactlyCodedChunkTable.push({
        firstChunk: track.finalizedChunks.length,
        // 1-indexed
        samplesPerChunk: track.currentChunk.samples.length
      });
    }
    if (__privateGet(this, _options).fastStart === "in-memory") {
      track.currentChunk.offset = 0;
      return;
    }
    track.currentChunk.offset = __privateGet(this, _writer).pos;
    for (let sample of track.currentChunk.samples) {
      __privateGet(this, _writer).write(sample.data);
      sample.data = null;
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _finalizeFragment = new WeakSet();
  finalizeFragment_fn = function(flushStreamingWriter = true) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");
    }
    let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter((track) => track && track.currentChunk);
    if (tracks.length === 0)
      return;
    let fragmentNumber = __privateWrapper(this, _nextFragmentNumber)._++;
    if (fragmentNumber === 1) {
      let movieBox = moov(tracks, __privateGet(this, _creationTime), true);
      __privateGet(this, _writer).writeBox(movieBox);
    }
    let moofOffset = __privateGet(this, _writer).pos;
    let moofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(moofBox);
    {
      let mdatBox = mdat(false);
      let totalTrackSampleSize = 0;
      for (let track of tracks) {
        for (let sample of track.currentChunk.samples) {
          totalTrackSampleSize += sample.size;
        }
      }
      let mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      if (mdatSize >= 2 ** 32) {
        mdatBox.largeSize = true;
        mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      }
      mdatBox.size = mdatSize;
      __privateGet(this, _writer).writeBox(mdatBox);
    }
    for (let track of tracks) {
      track.currentChunk.offset = __privateGet(this, _writer).pos;
      track.currentChunk.moofOffset = moofOffset;
      for (let sample of track.currentChunk.samples) {
        __privateGet(this, _writer).write(sample.data);
        sample.data = null;
      }
    }
    let endPos = __privateGet(this, _writer).pos;
    __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(moofBox));
    let newMoofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(newMoofBox);
    __privateGet(this, _writer).seek(endPos);
    for (let track of tracks) {
      track.finalizedChunks.push(track.currentChunk);
      __privateGet(this, _finalizedChunks).push(track.currentChunk);
      track.currentChunk = null;
    }
    if (flushStreamingWriter) {
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
  };
  _maybeFlushStreamingTargetWriter = new WeakSet();
  maybeFlushStreamingTargetWriter_fn = function() {
    if (__privateGet(this, _writer) instanceof StreamTargetWriter) {
      __privateGet(this, _writer).flush();
    }
  };
  _ensureNotFinalized = new WeakSet();
  ensureNotFinalized_fn = function() {
    if (__privateGet(this, _finalized)) {
      throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
    }
  };
  return __toCommonJS(src_exports);
})();
if (typeof module === "object" && typeof module.exports === "object") Object.assign(module.exports, Mp4Muxer)

// Vân Đài • 2026-12-14 • If Kungfu
function build(T,config){
const {sin,cos,PI,abs}=Math,tau=2*PI,V=(...p)=>new T.Vector3(...p)
const world=new T.Group()
let seed=config.seed,r=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(r()*a.length)]
let g=new T.Group(),root=g
const ink=0x301e39,red=parseInt(config.wood,16),wine=0x712139,gold=0xfbad42,light=0xffde85,teal=parseInt(config.roof,16),jade=0x418589,plum=0x46283b,plaster=0xffdf9d
const cube=new T.BoxGeometry(),orb=new T.DodecahedronGeometry(1),ball=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,12)
function obj(geo,c,x,y,z,w,h,d,edge=false){
 let a=new T.Mesh(geo,null);a.position.set(x,y,z);a.scale.set(w,h,d);a.userData={c,edge};g.add(a);return a
}
const box=(x,y,z,w,h,d,c,e=false)=>obj(cube,c,x,y,z,w,h,d,e)
const post=(x,y,z,w,h,c,e=false)=>obj(cyl,c,x,y,z,w,h,w,e)
const lump=(x,y,z,w,h,d,c,s=orb)=>obj(s,c,x,y,z,w,h,d)
function rod(a,b,w,c){
 let p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5)
 let o=post(...mid,w,p.distanceTo(q),c)
 o.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());return o
}
function local(x,y,z,angle,fn,sz=1){
 let old=g;g=new T.Group();old.add(g);g.position.set(x,y,z);g.rotation.y=angle;g.scale.setScalar(sz);fn();g=old
}
// Batch immutable geometry by architectural element, preserving flat face normals.
let cache=new Map()
function flush(name,shade=true){
 let xyz=[],colors=[],edges=[]
 root.updateMatrixWorld()
 root.traverse(m=>{
 if(!m.isMesh)return
 let geom=m.geometry
 if(!cache.has(geom))cache.set(geom,geom.index?geom.toNonIndexed():geom)
 let a=cache.get(geom).attributes.position,p=V(),c=new T.Color(m.userData.c)
 for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);xyz.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)}
 if(m.userData.edge){
 if(!cache.has(geom.uuid))cache.set(geom.uuid,new T.EdgesGeometry(geom,35).attributes.position)
 let e=cache.get(geom.uuid)
 for(let i=0;i<e.count;i++){p.fromBufferAttribute(e,i).applyMatrix4(m.matrixWorld);edges.push(p.x,p.y,p.z)}
 }
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 let m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.name=name;m.castShadow=shade;m.receiveShadow=shade;world.add(m)
 if(edges.length){let e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(edges,3));let l=new T.LineSegments(e,new T.LineBasicMaterial({color:ink}));l.name=name+' • Ink';world.add(l)}
 g=root=new T.Group()
}
function sheet(pts,c){
 let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));obj(a,c,0,0,0,1,1,1)
}
function roof(w,d,h,rise){
 // Four swept hip surfaces from ridge to eave
 const ridge=w-d
 for(let k=0;k<4;k++)local(0,h,0,k*PI/2,()=>{
 let end=k%2===1,b=end?d:w,depth=end?w:d,n=Math.round(b*6)
 let at=(a,v)=>[a*((end?0:ridge)*(1-v)+b*v),rise*((1-v)**2*.59+.41*(1-v))+(.13+.58*v)*abs(a)**5,(end?ridge:0)*(1-v)+depth*v]
 for(let i=0;i<=n;i++){
 let a=2*i/n-1,l=at(a,0)
 for(let j=1;j<=7;j++){
 let q=at(a,j/7)
 if(i<n){
 let b=2*(i+1)/n-1,B=at(b,j/7),A=at(b,(j-1)/7)
 sheet([l,q,B,l,B,A],j%2?teal:0x26475e)
 if(j===7){
 let under=([x,y,z])=>[x,y-.24,z]
 sheet([q,B,under(B),q,under(B),under(q)],wine)
 rod(under(q),under(B),.044,gold)
 }
 }
 if(!i||i===n||j>1||!end)rod(l,q,i===0||i===n?.091:.046,i===0||i===n?gold:jade)
 l=q
 }
 let [x,y,z]=l
 lump(x,y,z,.085,.085,.087,ink);lump(x,y,z+.052,.056,.056,.054,gold)
 }
 })
 rod([-ridge-.14,h+rise+.1,0],[ridge+.14,h+rise+.1,0],.13,teal)
 for(let s of [-1,1]){
 let x=s*ridge
 rod([x,h+rise+.1,0],[x+.4*s,h+rise+.37,0],.096,gold)
 for(let k of [-1,1]){let a=[s*w,h+.68,k*d],b=[s*(w+.22),h+.9,k*(d+.18)]
 rod(a,b,.095,teal);rod(b,[b[0],h+1.21,b[2]],.052,gold);lump(...b,.095,.105,.095,gold)}
 }
}
function lamp(x,y,z){
 post(x,y-.21,z,.019,.42,ink)
 lump(x,y-.67,z,.302,.389,.302,0xf43a2b,new T.SphereGeometry(1,16,12))
 for(let a=0;a<8;a++){
 let pt=v=>[x+.307*cos(v)*sin(a*PI/4),y-.67+.396*sin(v),z+.307*cos(v)*cos(a*PI/4)]
 for(let j=-3;j<3;j++)rod(pt(j*.34),pt((j+1)*.34),.009,0x992443)
 }
 for(let k of [-1,1]){
 post(x,y-.67+.36*k,z,.167,.083,plum)
 post(x,y-.67+.335*k,z,.175,.032,gold)
 }
 post(x,y-1.19,z,.029,.28,red);lump(x,y-1.106,z,.064,.07,.064,gold)
}
function column(x,z,y,H){
 post(x,y+H/2,z,.149,H,red,true)
 post(x,y+.12,z,.264,.24,0x514358,true)
 for(let j of [.26,.35,H-.43,H-.28])post(x,y+j,z,.178,.062,gold,true)
 for(let j=0;j<3;j++)box(x,y+H-.22+j*.123,z,.5+j*.27,.126,.49+j*.19,[wine,jade,red][j],true)
}
function hall(){
 box(0,.25,0,8.8,.51,5.65,0x8b6971,true)
 box(0,.534,0,8.97,.1,5.8,0xffc88e,true)
 box(0,2.21,0,7.54,3.32,3.86,plaster,true)
 for(let j=0;j<4;j++){
 box(0,.073*(j+1),3.95-j*.304,4.3,.146*(j+1),.32,0xb89183,true)
 box(0,.146*(j+1),3.95-j*.304,4.36,.037,.35,0xf9c997,true)
 }
 for(let k=0;k<4;k++)local(0,0,0,k*PI/2,()=>{
 let side=k%2,z=side?3.79:1.94,count=side?3:6,w=side?4.99:8.51
 for(let i=0;i<count;i++){
 let x=(i-(count-1)/2)*1.207
 box(x,2.08,z,1.16,2.92,.11,wine,true)
 box(x,2.393,z+.074,.978,1.968,.064,0xffba64,true)
 box(x,1,z+.074,.95,.55,.08,0xac4233,true)
 for(let a=-2;a<=2;a++)box(x+a*.18,2.39,z+.124,.033,1.97,.034,plum)
 for(let a=-3;a<=3;a++)box(x,2.39+a*.286,z+.129,.98,.046,.04,plum)
 box(x,2.39,z+.16,.55,.55,.047,red,true).rotation.z=PI/4
 box(x,2.39,z+.205,.38,.38,.04,gold).rotation.z=PI/4
 }
 for(let i=0;i<(side?3:5);i++)column((i-(side?1:2))*(side?2.46:2.08),z+(side?.36:.56),.58,3.31)
 for(let i=0;i<4;i++)box(0,3.98+i*.097,z+(side?.36:.56),w,.104,.46,[red,gold,teal,wine][i],true)
 if(!side)for(let i of [-3,-1,1,3])lamp(i*1.048,4.09,2.93)
 })
 box(0,4.14,0,8.92,.14,5.44,plum)
 roof(5.14,3.39,4.18,1.69)
}
function pavilion(){
 box(0,.18,0,5.4,.36,4.45,0x745967,true)
 box(0,.39,0,5.55,.092,4.52,plaster,true)
 for(let sign of [-1,1]){
  for(let z of [-1.77,1.77])column(sign*2.2,z,.43,3.02)
  box(sign*2.2,3.54,0,.3,.31,4.2,red,true)
  box(0,3.54,sign*1.77,5.1,.31,.3,red,true)
  lamp(sign*1.64,3.49,2.07)
  box(sign*2.2,.96,0,.14,.13,3.48,wine,true)
  for(let j=-3;j<=3;j++)post(sign*2.2,.69,j*.45,.04,.55,red)
 }
 for(let j=0;j<3;j++)box(0,.069*(j+1),2.96-j*.30,2.42,.138*(j+1),.32,plaster,true)
 roof(3.24,2.7,3.58,1.44)
}
for(let [kind,list,fn] of [['Hall',config.halls,hall],['Pavilion',config.pavilions,pavilion]]){
 for(let [i,[x,z,a]] of list.entries()){local(x,0,z,a,fn);flush(kind+' '+(i+1))}
}
box(0,-.48,0,26,.84,24,0x795b69)
for(let i=-9;i<=9;i++)for(let j=-10;j<10;j++)box(i*1.36,-.055,j*1.19+.595,1.354,.11,1.184,pick([0xd8b39d,0xd9b3a1,0xe6c4a8,0xd9ad98,0xe1baa3]))
function circle(a,b,c,h=.01){obj(new T.RingGeometry(a,b,128),c,0,h,0,1,1,1).rotation.x=-PI/2}
if(config.lotus){
circle(3.21,3.49,wine);circle(3.24,3.28,gold,.016);circle(3.42,3.46,gold,.016)
circle(0,.65,teal);circle(.65,.74,gold);circle(3.05,3.09,plaster)
for(let i=0;i<24;i++)local(0,0,0,tau*i/24,()=>{
 box(0,.021,3.35,.142,.01,.142,gold).rotation.y=.785
 if(i%2===0){
 sheet([[0,.017,.77],[-.38,.017,1.67],[0,.017,2.72],[0,.017,.77],[0,.017,2.72],[.38,.017,1.67]],0xffdf9b)
 sheet([[0,.021,1.21],[-.145,.021,1.7],[0,.021,2.4],[0,.021,1.21],[0,.021,2.4],[.145,.021,1.7]],0xb76d53)
 }
})
}
for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
 for(let j=-8;j<=8;j++){
 let a=j*1.46
 lump(a,-8,11.32,2.16,7.71+r()*.22,1.02+r(),pick([0x46465a,0x555171,0x41384e]))
 }
})
for(let i=0;i<22;i++){
 let z=-12.42-i*.93,x=Math.max(0,i-5)*.36,y=i*.048
 if(i%5===0)for(let k of [-1,1]){post(x+1.57*k,y-10,z,.205,20,wine);post(x+1.57*k,y-.64,z,.31,.24,gold)}
 box(x,y-.19,z,4.5,.38,.98,0xb89486,true)
 for(let k of [-1,1]){
 post(x+k*2.08,y+.32,z,.069,.77,red)
 box(x+k*2.08,y+.62,z,.127,.12,1.15,wine).rotation.y=i>5?-.37:0
 }
}
flush('Lotus court')
for(let k=0;k<4;k++)local(0,0,0,k*PI/2,()=>{
 for(let i=-10;i<=10;i++){
 let x=i*1.17,z=11.57
 if(k===2&&abs(i)<3)continue
 post(x,.52,z,.089,1.05,wine)
 lump(x,1.09,z,.132,.167,.132,gold)
 if(i<10&&!(k===2&&i===-3))for(let y of [.28,.82])box(x+.585,y,z,1.17,.095,.103,red,true)
 }
})
local(0,0,-9.43,0,()=>{
 for(let k of [-1,1]){
 for(let z of [-1,1])column(k*2.75,z,0,3.95)
 lamp(k*2,3.86,1.2)
 }
 for(let j=0;j<4;j++)box(0,4+j*.119,0,6.57,.121,2.54,[wine,gold,red,teal][j],true)
 box(0,3.9,1.35,2.64,.79,.116,gold,true);box(0,3.9,1.43,2.52,.68,.06,teal)
 for(let i=-1;i<=1;i++)box(i*.56,3.9,1.49,.31,.31,.05,gold).rotation.z=PI/4
 roof(3.98,1.96,4.36,1.19)
})
flush('Pass gate')
// Hand-painted vertex gradients on folded leaves and bent grass blades.
function brush(name,shadow=true){
 const xyz=[],rgb=[],idx=[]
 function point(x,y,z,c){
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);return xyz.length/3-1
 }
 function finish(){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=name;mesh.castShadow=shadow;world.add(mesh)
 }
 return {point,finish,tri:(...a)=>idx.push(...a)}
}
const color=c=>new T.Color(c),mix=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)))
const foliage=brush('Japanese maple leaves'),grass=brush('Meadow and wildflowers'),fallen=brush('Fallen maple leaves',false)
function leaf(batch,x,y,z,size,a,tilt,c,flat=false){
 let s=sin(a),q=cos(a),b=sin(tilt),d=cos(tilt)
 function vertex(u,v,h,lum){
  return batch.point(x+size*(u*q+v*d*s),y+size*(v*b+h),z+size*(v*d*q-u*s),c.clone().multiplyScalar(lum))
 }
 let mid=vertex(0,0,flat?.025:.14,.72),prev
 for(let i=0;i<=12;i++){
  let rad=[.47,.78,.49,.96,.57,1.14,.57,.96,.49,.78,.47,.34,.47][i],angle=(i-5)*Math.PI/6
  let j=vertex(rad*sin(angle),rad*cos(angle),flat?0:.08*sin(i*2),i%2?1.34:.89)
  if(i)batch.tri(mid,prev,j)
  prev=j
 }
}
function branch(a,b,base,tip){
 let p=V(...a),q=V(...b)
 const wood=obj(new T.CylinderGeometry(tip,base,p.distanceTo(q)*1.07,8),pick([0x512b36,0x552d31,0x603537]),...p.clone().lerp(q,.5),1,1,1)
 wood.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize())
}
function maple(X,Z,scale,dir){
 const at=(x,y,z)=>[X+x*scale,y*scale,Z+z*scale]
 let trunk=[[0,-.12,0,.41],[.26,.95,.04,.26],[.07,1.82,-.12,.222],[-.31,2.7,.08,.153],[-.22,3.58,.15,.1],[.2,4.52,-.14,.04]]
 let prev
 for(let [x,y,z,w] of trunk){
  let p=at(x*dir,y,z)
  if(prev)branch(prev.p,p,prev.w,w)
  prev={p,w}
 }
 for(let i=0;i<8;i++)branch(at(.08,.49,0),at(sin(i*2.4)*.92,.012,cos(i*2.4)*.85),.16,.044)
 for(let i=0;i<13;i++){
  let a=i*2.4+dir*.6,radius=2.21-i*.11+r()*.74,level=2.91+i*.203+r()*.45
  let [x,y,z,w]=trunk[2+Math.floor(i/5)]
  const start=at(x*dir,y,z),fork=at(sin(a)*radius*.6,level-.79,cos(a)*radius*.6)
  branch(start,fork,w*.69,.068)
  for(let j=-1;j<=1;j++){
   let ang=a+j*.365,dist=radius*(.81+r()*.3),height=level+r()*.5
   let end=at(sin(ang)*dist,height,cos(ang)*dist)
   let elbow=at(sin(ang)*dist*.85,height-.51,cos(ang)*dist*.85)
   branch(fork,elbow,.074,.045);branch(elbow,end,.047,.013)
   let [cx,cy,cz]=end,base=(height-2.9)/3.6+r()*.18
   let rad=.62+r()*.46
   for(let l=0;l<4;l++){
    let b=l*2.4,tx=cx+.45*sin(b),tz=cz+.45*cos(b)
    branch(elbow,[tx,cy-.06,tz],.026,.008)
    lump(tx,cy-.04,tz,rad*.6,.294,rad*.57,pick([0xb32527,0xbd3020,0xcd381c,0x932136]),ball)
   }
   for(let l=0;l<110;l++){
    let b=l*2.4,rr=Math.sqrt(r())*rad*1.12,dx=sin(b)*rr,dz=cos(b)*rr
    let dy=.38-.49*(rr/rad)**2+(r()-.48)*.44
    let warmth=base*.47+dy*.77-dx*.14+r()*.34
    let col=warmth<.58?mix(color(0x801531),color(0xff4615),warmth/.58):mix(color(0xff4615),color(0xffce48),(warmth-.58)*1.85)
    leaf(foliage,cx+dx,cy+dy,cz+dz,.115+r()*.136,b+r()*.7,-.28-r()*.94,col)
   }
  }
 }
}
function tuft(x,z,base,h){
 const tint=pick([0x93af42,0xacc341,0x6d993b,0xc5bb52,0x68944b])
 for(let j=0;j<10;j++){
  let a=j*2.4+r(),u=sin(a),v=cos(a),b=h*(.5+r()*.68),w=.011+b*.042
  let X=x+u*.054,Z=z+v*.054,lean=b*(.18+r()*.67)
  let p=(t,offset,c)=>grass.point(X+u*lean*t*t+offset*v+t*t*b*.17,base+b*t,Z+v*lean*t*t-offset*u,color(c))
  let l=p(0,-w,0x34482d),m=p(0,w,0x34482d),n=p(.58,-w*.6,tint),o=p(.58,w*.6,tint),tip=p(1,0,0xffdb77)
  grass.tri(l,m,n,n,m,o,n,o,tip)
 }
 if(r()<.14){
  const c=color(pick([0xfffaf0,0xffc02b,0xff8664])),y=base+h*1.16
  let mid=grass.point(x,y,z,color(0xfda11c))
  grass.tri(grass.point(x-.011,base,z,color(tint)),grass.point(x+.011,base,z,color(tint)),mid)
  for(let i=0;i<5;i++){
   let a=i*tau/5
   let p=b=>grass.point(x+.05*sin(b),y+.021,z+.05*cos(b),c)
   grass.tri(mid,p(a),p(a+.98))
  }
 }
}
for(let k of [-1,1]){
 maple(k*7.41,-9.53,k>0?1.09:.95,k)
 maple(k*9.33,5.99,k>0?.92:1.06,-k)
 for(let [cx,cz,w,d] of [[6.54,-9.5,3.47,1.77],[9.37,5.91,2.36,2.44],[5.09,4.64,1.34,.84],[4.89,-5.61,.92,1.27]]){
  let X=k*cx
  lump(X,.021,cz,w,.176,d,0x455c31,ball)
  for(let j=0;j<17;j++){
   let a=j*2.4,q=.35+r()*.59,sz=.14+r()*.42
   let x=X+sin(a)*w*q,z=cz+cos(a)*d*q
   lump(x,.125,z,sz,.17+sz*r(),sz*.76,pick([0x615960,0x6c7072,0x364955,0x3c6037,0x718439])).rotation.y=a
  }
  for(let j=0;j<w*d*85;j++){
   let a=j*2.4,q=Math.sqrt(r())*(.97+.046*sin(a*7))
   tuft(X+sin(a)*w*q,cz+cos(a)*d*q,.002+.14*Math.sqrt(Math.max(0,1-q*q)),.124+r()*.28)
  }
 }
 for(let j=0;j<265;j++){
  let z=r()*18-10,x=k*(3.42+r()**1.52*6.41)
  if(Math.hypot(x,z)>3.68)leaf(fallen,x,.027,z,.04+r()*.074,r()*tau,0,color(pick([0xda3021,0xee6527,gold,0xc13a24])),true)
 }
}
flush('Maple trunks and moss')
foliage.finish();grass.finish();fallen.finish()
seed=1355609555
const cliffs=[]
function peak(x,z,y,b){
 let c=pick([0x255380,0x396198,0x324777,0x356786])
 for(let i=0;i<5;i++){
 let h=y+22-i*1.36
 obj(new T.CylinderGeometry(b*(.19+r()*.29),b,h,7),c,x+i*b*.24,h/2-22,z+sin(i)*b*.53,1,1,1)
 for(let j=0;j<5;j++){
   let X=x+i*b*.24+r()*b*.56-b*.28,Z=z+sin(i)*b*.53+r()*b*.48-b*.24
   if(j===0&&i<3)cliffs.push([X,h-22,Z])
   lump(X,h-22,Z,b*.26,.58,b*.23,0x234b51)
  }
 }
}
for(let j=0;j<49;j++){
 let a=j*2.399,d=29+r()*46
 peak(sin(a)*d,cos(a)*d,-1+r()*d*.23,d*(.061+r()*.085))
}
peak(6,-32,1,5)
for(let j=0;j<5;j++)local(6,1+j*2.28,-32,.37,()=>{
 box(0,1,0,4,2.86,4,red)
 for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
 for(let j=-2;j<=2;j++)box(j*.75,1.17,2,.31,1.44,.1,light)
 })
 roof(3.3,3.3,2.21,1.38)
},1-j*.092)
post(6,14,-32,.119,3.8,gold)
for(let [x,y,z] of cliffs){
 if(Math.hypot(x-6,z+32)<6)continue
 let h=1.4+r()*2.5,s=r()-.5
 rod([x,y,z],[x+s,h+y,z],.086,0x303241)
 for(let k=0;k<6;k++){
  let a=k*2.4,dx=sin(a)*(1-k/6),dz=cos(a)*(1-k/6),Y=y+h*(.42+k*.119)
  rod([x+s*.5,Y-.38,z],[x+s+dx,Y,z+dz],.055,0x283342)
  for(let j=-1;j<=1;j++)lump(x+s+dx+j*.38,Y+.14*cos(j*3),z+dz+j*.14,.63,.27,.54,pick([0x1c4651,0x234f53,0x36706a]))
 }
}
flush('Misty peaks',false)
return world
}

// Standalone actor. Pass a Three.js namespace (tested with r170).
const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
function createActor(T,options={}){
options={id:0,...options}
const scene=new T.Group();scene.name=options.name||'Kian'
const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI,up=V(0,1,0),ink='231e35'
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),basic=c=>new T.MeshBasicMaterial({color:C(c)})
const cache={}
function toon(c,s,h=c){return cache[c+s+h]??=new T.ShaderMaterial({uniforms:{base:{value:C(c)},shade:{value:C(s)},hi:{value:C(h)}},
vertexShader:`varying vec3 n; void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(-.32,.65,.89)));float w=max(.007,fwidth(d));vec3 c=mix(shade,base,smoothstep(-.065-w,-.065+w,d));c=mix(c,hi,smoothstep(.86-w,.86+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
const id=options.id??0, K=id===0,N=id===1,A=id===2,O=id===3,F=N||A
const pick=(...v)=>v[id]
const skin=toon(...pick(['e8a377','ae6151','f7bd8b'],['ffe0c6','d79386','ffebd7'],['ac6145','67343b','cf815a'],['d19673','95564a','e6b489']))
const cloth=toon(...pick(['b1362c','601c2b','e35335'],['147c80','123e53','43b1a8'],['efb242','a64b26','ffdb75'],['43486b','29293f','727da0']))
const pants=toon(...pick(['373647','201e30','514b5c'],['22425a','18273b','356477'],['443442','251f2f','705058'],['706d86','423f5c','8f91ad']))
const boot=toon('3a2d35','1e192a','685044'),wrap=toon('f7e8c9','b0958b'),black=basic('241a26')
const gold=toon('e7a443','9b4d25','ffe9a0'),jade=toon('20bfab','106274','b1f3dc'),trim=toon('302b3c','141322','494052')
const mane=toon(...pick(['343044','181525','5e5364'],['1e3342','10162b','405a70'],['572b29','2c1923','874431'],['d0ced0','807990','fff4df']))
const streak=toon(...pick(['603d38','331e2c','aa6240'],['344d66','142034','6788a5'],['7e3728','441c24','ac5932'],['878398','514e67','cdc6ce']))
const lip=basic(pick('9e5449','b34f5b','763540','914a43')),blush=basic(pick('b16451','cb8071','703235','874639')),crease=basic(pick('683836','925251','4e2128','673739'))
skin.fragmentShader=skin.fragmentShader.replace('-.065-w,-.065+w','-.17-w,.09+w').replace('.86-w,.86+w','.815-w,.998+w')

const edge={}
function mesh(p,geo,m,w=.018){
let a=put(p,new T.Mesh(geo,m));if(w){
let mat=edge[w]??=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w},col:{value:C(ink)}},vertexShader:`uniform float w; void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
let e=put(a,new T.Mesh(geo,mat));e.userData.edge=true}
return a}
function ball(p,x,y,z,a,b,d,m,w){let o=mesh(p,new T.SphereGeometry(1,48,32).scale(a,b,d),m,w);o.position.set(x,y,z);return o}
function line(p,pts,a,m=black,w=0){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(8,pts.length*4),a,8),m,w)}
function loft(p,rows,m,w=.018){let g=new T.BufferGeometry(),v=[],ix=[],N=36
rows.forEach(([y,a,b=a,x=0,z=0],j)=>{for(let i=0;i<N;i++){let t=i*2*pi/N;v.push(x+a*Math.cos(t),y,z+b*Math.sin(t));if(j){let k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,k+N,l,l,k+N,l+N)}}})
g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m,w)}
function span(o,a,b){o.position.copy(a);let d=b.clone().sub(a);o.scale.y=d.length();o.rotation.order="ZXY";o.rotation.set(Math.asin(d.z/d.length()),0,Math.atan2(-d.x,d.y))}
function limb(p,a,b,m,w=.007){return loft(p,[[-.11,.001],[-.08,a*.73],[0,a],[.2,a*1.02],[.78,b*1.05],[1,b],[1.085,b*.65],[1.1,.001]],m,w)}
let hero=group(scene),body=group(hero),head=group(hero)
head.scale.setScalar(pick(.311,.306,.319,.324))
const face=group(head),hair=group(head),eyes=[],brows=[],locks=[]
const neck=limb(hero,F?.063:.079,F?.051:.062,skin,.005)
const gauss=(u,v)=>Math.exp(-u*u-v*v)
const jaw=pick(1,.84,.92,1.036),wide=pick(1,.966,1.027,.99)
const contour=[[-.485,.005,.229,.224],[-.474,.079,.289,.141],[-.444,.136*jaw,.334,.018],[-.397,.207*jaw,.338,-.094],[-.324,.27*jaw,.339,-.216],[-.24,.298*jaw,.351,-.337],[-.142,.32,.347,-.408],[-.068,.338,.351,-.438],[.04,.33,.345,-.461],[.145,.337,.368,-.468],[.25,.329,.34,-.427],[.337,.305,.291,-.36],[.422,.251,.218,-.274],[.479,.17,.131,-.188],[.511,.078,.042,-.105],[.52,.001,-.03,-.031]]
function section(y){
 let i=1;while(i<contour.length-1&&contour[i][0]<y)i++
 const b=contour[i-1],c=contour[i],a=contour[Math.max(0,i-2)],d=contour[Math.min(contour.length-1,i+1)]
 const delta=c[0]-b[0],u=Math.min(1,Math.max(0,(y-b[0])/delta))
 const interp=j=>b[j]+(c[j]-b[j])*u*u*(3-2*u)+delta*u*(1-u)*((1-u)*(c[j]-a[j])/(c[0]-a[0])-u*(d[j]-b[j])/(d[0]-b[0]))
 return [interp(1)*wide,interp(2),interp(3)]
}
function front(x,y){
 const [r,f,b]=section(y),u=Math.min(1,Math.abs(x/r)),q=Math.abs(x)
 let z=(f+b)*.5+(f-b)*.5*Math.pow(1-u*u,.375)
 const w=pick(.048,.04,.057,.049),nose=pick(.108,.085,.098,.121)
 z+=.014*gauss((q-.18)/.131,(y+.104)/.107)-.009*gauss((q-.14)/.112,(y+.002)/.062)
 z+=.018*gauss((q-.126)/.125,(y-.071)/.069)
 z+=nose*(.71*gauss(x/(w*1.09),(y+.065)/.131)+.57*gauss(x/(w*1.12),(y+.14)/.045))
 z+=.046*gauss((q-w*1.04)/.032,(y+.166)/.03)
 z+=.022*gauss(x/.125,(y+.272)/.064)+.015*gauss(x/.094,(y+.406)/.046)
 return z
}
grid(head,144,124,skin,.009)((a,v)=>{
 let y=-.4849+v*1.0048,[r,f,b]=section(y),x=r*Math.cos(a)
 return V(x,y,Math.sin(a)>=0?front(x,y):(f+b)/2+(f-b)*.5*Math.sin(a))
})
// Curved decals follow the local sculpt, including the far cheek in profile.
function patch(parent,n,m,fn,mat){
 const p=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  p.push(...fn(i/n,j/m));if(i*j){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 mat.side=T.DoubleSide;return mesh(parent,g,mat,0)
}
function paint(x,y,h=.003){return [x,y,front(x,y)+h]}
function stripe(p,x1,x2,fn,w,m,z=.004){patch(p,36,3,(u,v)=>{let x=x1+(x2-x1)*u;return paint(x,fn(u)+(v-.5)*w*Math.pow(Math.sin(pi*u),.42),z)},m)}
const iris=basic(pick('a25823','237679','b07432','627785')),gloss=basic('fff8eb'),lash=basic('251824')
for(const s of [-1,1]){
 let ear=group(head,s*.329*wide,-.096,.004);ear.rotation.y=s*.54
 ball(ear,0,0,0,.061,.104,.032,skin,.006)
 ball(ear,s*.006,.007,.026,.036,.067,.008,blush,0)
 line(ear,[[s*.004,.048,.035],[s*.02,.023,.035],[-s*.002,-.006,.036],[s*.01,-.028,.032]],.008,skin)
 if(A||N||K&&s===-1){
  ball(ear,0,-.084,.027,.017,.017,.016,gold,.002)
  if(A){let hoop=mesh(ear,new T.TorusGeometry(.064,.009,10,48),gold,.002);hoop.position.set(0,-.15,.018);hoop.rotation.y=-s*.31}
  if(N){line(ear,[[0,-.094,.02],[0,-.17,.02]],.004,gold);ball(ear,0,-.184,.02,.016,.042,.016,jade,.002)}
 }
 let eye=group(face,0,-.014,0);eyes.push(eye)
 const center=pick(.143,.14,.149,.141),half=pick(.091,.094,.096,.084),height=pick(.042,.052,.055,.035),slant=pick(.019,.031,.019,.009)
 const mid=u=>-.014+slant*(u-.5),top=u=>mid(u)+height*Math.sin(pi*u)**.82,bot=u=>mid(u)-.68*height*Math.sin(pi*u)**.86
 function ep(u,y,z){let x=s*(center+half*(u*2-1));return [x,y+.014,front(x,y)+.004+.012*Math.sin(pi*u)+z]}
 patch(eye,48,8,(u,v)=>ep(u,bot(u)+(top(u)-bot(u))*v,0),basic('fff6eb'))
 let R=height*.974
 let gaze=0
 const redraw=[]
 eye.userData.aim=x=>{gaze=x;redraw.forEach(fn=>fn())}
 eye.userData.lid=line(face,Array.from({length:18},(_,i)=>{let u=i/17,x=s*(center+half*(u*2-1)),y=mid(u)-.011*Math.sin(pi*u);return [x,y,front(x,y)+.016]}),.006,lash)
 eye.userData.lid.visible=false
 for(const [r,mat,z] of [[1,lash,.001],[.87,iris,.002],[.51,black,.003]]){
  const curve=(t,v)=>{
   let h=(2*t-1)*R*r,u=.482+(s*gaze+h)/(2*half),dy=Math.sqrt(Math.max(0,(r*R)**2-h*h))
   let y=-.006,a=Math.max(y-dy,bot(u)),b=Math.min(y+dy,top(u))
   return ep(u,a+(b-a)*v,z)
  }
  const geo=patch(eye,42,5,curve,mat).geometry.attributes.position
  redraw.push(()=>{for(let j=0;j<=5;j++)for(let i=0;i<=42;i++)geo.setXYZ(j*43+i,...curve(i/42,j/5));geo.needsUpdate=true})
 }
 for(let [x,y,size] of [[-.012,.017,.008],[.014,-.01,.0038]]){
  const X=s*(center-.003)+x,Y=y-.014
  const glint=ball(eye,X,y,front(X,Y)+.021,size,size,.0025,gloss,0);redraw.push(()=>glint.position.set(X+gaze,y,front(X+gaze,Y)+.021))
 }
 patch(eye,54,2,(u,v)=>ep(u,top(u)-.004+v*(.003+.011*Math.sin(pi*u*.78)),.005),lash)
 patch(eye,40,1,(u,v)=>ep(u,bot(u)+v*.005*Math.sin(pi*u),.005),crease)
 if(F)patch(eye,18,2,(u,v)=>{let x=s*(center+half*(.59+u*.72)),y=top(.79)+.009*u-.017*(1-u)*v;return [x,y+.014,front(x,y)+.013]},lash)
 stripe(face,s*(center-half*.75),s*(center+half*1.08),u=>.017+.033*Math.sin(pi*u*.94)+slant*(u-.56),.004,blush)
 let brow=group(face);brows.push(brow)
 patch(brow,36,3,(u,v)=>{
 const x=s*(.052+.215*u),y=pick(.054,.082,.081,.052)+pick(.047,.028,.029,.055)*Math.sin(u*2.56)-.025*u**6
 return paint(x,y+(.5-v)*(F?.026:.046)*(1-.76*u**3)*Math.min(1,.5+u*8),.006)
 },basic(pick('38232a','3c2b35','351d25','655461')))
 const nx=pick(.045,.037,.055,.044)
 stripe(face,s*(nx-.022),s*(nx+.02),u=>-.181+.008*Math.sin(pi*u),.009,crease,.005)
 stripe(face,s*.06,s*.082,u=>-.186+u*.032,.003,blush)
 if(O){
  for(let j=0;j<2;j++)stripe(face,s*.105,s*.251,u=>-.077-.021*j-.011*Math.sin(pi*u)+.025*u,.004,blush)
  stripe(face,s*.08,s*.162,u=>-.185-.122*u,.004,blush)
 }
 if(A||N&&s===1)for(let j=0;j<(A?12:1);j++){
 let x=s*(.14+.113*((j*7)%13)/13),y=-.10-.042*Math.sin(2.7*j)**2
 ball(face,x,y,front(x,y)+.003,.004+.002*(j%2),.004,.002,crease,0)
 }
}
const mw=pick(.114,.108,.132,.119)
const seamY=x=>-.28+.0015*Math.cos(x*6)+pick(.003,.021,.027,-.005)*x*x
for(const d of [-1,1])patch(face,56,7,(u,v)=>{
 let x=2*u-1,y=seamY(x)+d*v*(1-x*x)*(d===1?(F?.028:.02)*(1-.22*Math.cos(x*8)):(F?.038:.026))
 return paint(x*mw,y,.004+(1-x*x)*(.007+.011*Math.sin(pi*v)))
},d===1?lip:basic(pick('ce7662','e88480','bf6260','b87769')))
stripe(face,-mw,mw,u=>seamY(u*2-1),.007,crease,.017)
stripe(face,-.044,.046,u=>-.301-.004*Math.sin(pi*u),.004,basic(pick('ecab86','ffc0a4','e39074','d49178')),.024)
stripe(face,-.056,.056,u=>-.338-.005*Math.sin(pi*u),.005,blush,.003)
if(K)stripe(face,.174,.23,u=>.141-.082*u,.01,basic('f7c6a5'),.01)
const style='cast'
grid(hair,80,36,mane,.006)((a,v)=>{
 const f=Math.sin(a),c=Math.cos(a)
 let edge=.295*Math.max(f,0)**.53-.232*Math.max(0,-f)**.84-.029+.04*Math.sin(3*a+.3)
 let y=edge+(.5199-edge)*v,[r,h,b]=section(y)
 return V(c*r*1.096,y+.045*v,(h+b)*.5+f*(h-b)*.56)
})
function strand(name,pts,w,d,m=mane,lag=.1){
 const vecs=pts.map(a=>V(...a)),origin=vecs[0].clone(),p=group(hair,...pts[0]);p.name=name
 const cr=new T.CubicBezierCurve3(...vecs.map(v=>v.sub(origin)))
 const ref=Math.abs(cr.getTangent(.5).z)>.83?V(0,1,0):V(0,0,1)
 grid(p,14,24,m,.004)((a,t)=>{
  let tangent=cr.getTangent(t),h=tangent.clone().cross(ref).normalize(),b=h.clone().cross(tangent)
  let r=.003+(.65+2.2*t)*(1-t)**1.12
  return cr.getPoint(t).addScaledVector(h,Math.cos(a)*r*w).addScaledVector(b,Math.sin(a)*r*d)
 })
 locks.push({pivot:p,delay:lag})
}
if(K){
 for(let i=0;i<9;i++){
 let x=(i-4)*.071,a=1-(x/.35)**2
 strand('Crest'+i,[[x,.205,.24*a],[x-.088,.52*a+.11,.304*a],[x-.14,.61*a+.07,-.036],[x-.128,.51*a+.139,-.23-(i%3)*.093]],.105,.101,i===3||i===7?streak:mane,.24)
 }
 strand('Fringe',[[.11,.416,.221],[-.033,.574,.451],[-.288,.385,.327],[-.249,.065,.31]],.089,.075,mane,.43)
 strand('Split',[[-.1,.421,.263],[-.24,.426,.302],[-.336,.277,.21],[-.315,.149,.151]],.048,.061,streak,.44)
 strand('Cowlick',[[.072,.369,.231],[.229,.443,.249],[.29,.298,.227],[.332,.223,.201]],.06,.076,mane,.36)
}
if(N){
 ball(hair,0,.418,-.343,.219,.205,.193,mane,.009)
 for(let i=-3;i<=3;i++)ball(hair,.048*i,.435-.005*i*i,-.339,.069,.209-.006*i*i,.197-.004*i*i,i===-2||i===2?streak:mane,.002).rotation.z=-.17*i
 line(hair,[[-.275,.397,-.244],[.02,.454,-.226],[.32,.54,-.223]],.012,gold,.002)
 ball(hair,.32,.54,-.223,.036,.036,.036,jade,.003)
 for(let s of [-1,1]){
 strand('Drape'+s,[[s*.016,.372,.22],[s*.19,.344,.394],[s*.352,.362,.23],[s*.351,.032,.114]],.089,.079,mane,.16)
 strand('Frame'+s,[[s*.204,.276,.176],[s*.381,.217,.204],[s*.258,-.138,.284],[s*.303,-.336,.209]],.045,.04,mane,.64)
 strand('Silk'+s,[[s*.223,.231,.152],[s*.355,.138,.196],[s*.294,-.02,.275],[s*.259,-.124,.268]],.018,.023,streak,.73)
 }
 for(let j=0;j<3;j++)strand('Ribbon'+j,[[.03,.327,-.39],[.146*j,.12,-.565],[.142,-.122,-.574],[.08*j,-.47-j*.082,-.65]],.044,.036,j===1?gold:jade,.9)
}
if(A){
 let seed=31;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<55;j++){
 let a=j*2.39996,r=Math.sqrt((j+.5)/55),x=.465*r*Math.cos(a),y=.4+.332*r*Math.sin(a),z=-.23+.295*Math.sqrt(1-r*r)
 let d=.084+rand()*.069
 ball(hair,x,y,z,d,d*1.09,d,rand()>.7?streak:mane,.004)
 if(j%2===0)ball(hair,x*.97,y+.018,z+d*.65,d*.72,d*.72,d*.67,mane,.003)
 }
 for(let s of [-1,1])for(let j=0;j<4;j++)ball(hair,s*(.257+j*.026),.276-j*.065,.17-.05*j,.077,.092,.085,j===1?streak:mane,.003)
 for(let j=0;j<3;j++)strand('Spiral'+j,[[.067*j-.214,.36,.192],[.067*j-.344,.192,.379],[.067*j-.036,.231,.331],[.067*j-.182,.127,.34]],.038,.044,j===1?streak:mane,.62)
 line(hair,[[-.323,.146,.149],[-.21,.275,.299],[0,.333,.332],[.21,.275,.299],[.323,.146,.149]],.035,gold,.004)
}
if(O){
 for(let s of [-1,1])strand('Chin'+s,[[s*.245,-.17,.171],[s*.225,-.284,.284],[s*.183,-.394,.295],[s*.139,-.467,.302]],.057,.05,streak)

 ball(hair,0,.306,-.453,.174,.172,.16,streak,.008)
 for(let j=-2;j<=2;j++)strand('Pony'+j,[[j*.037,.26,-.45],[j*.1,.07,-.68],[j*.092,-.306,-.436],[j*.071,-.624+.043*j,-.642]],.089,.093,j%2===0?mane:streak,.64)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)strand('Silver'+s+'_'+j,[[s*(.044+j*.05),.322-j*.02,.241],[s*(.085+j*.065),.537-j*.06,.29],[s*(.25+j*.037),.501-j*.04,-.195],[s*.14,.347,-.427]],.094,.085,j===2?streak:mane)
 strand('Temple'+s,[[s*.251,.21,.119],[s*.36,.136,.154],[s*.325,-.032,.161],[s*.30,-.14,.15]],.042,.054)
 strand('Mustache'+s,[[s*.005,-.218,.38],[s*.056,-.218,.394],[s*.122,-.245,.334],[s*.172,-.33,.319]],.036,.032)
 }
 for(let j=-4;j<=4;j++){let x=.058*j
 strand('Beard'+j,[[x,-.342+.008*j*j,front(x,-.342+.008*j*j)-.061],[x*1.06,-.422,.382-.007*j*j],[x*.77,-.534,.32],[x*.36,-.68+.012*j*j,.27]],.072,.078,j%3===0?streak:mane,.14)}
}

// A single grid per continuous surface. Ring 0 is the distal end.
function grid(parent,N,M,mat,w){
 const g=new T.BufferGeometry(),ix=[],uv=[]
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  uv.push(i/N,j/M)
  if(j*i){let a=j*(N+1)+i;ix.push(a-N-2,a-1,a-N-1,a-N-1,a-1,a)}
 }
 g.setIndex(ix);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const pos=new T.BufferAttribute(new Float32Array((N+1)*(M+1)*3),3)
 g.setAttribute('position',pos)
 const obj=mesh(parent,g,mat,w);obj.traverse(m=>m.frustumCulled=false)
 return fn=>{
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let v=fn(i*2*pi/N,j/M,j);pos.setXYZ(j*(N+1)+i,v.x,v.y,v.z)}
 pos.needsUpdate=true;g.computeVertexNormals()
 const n=g.attributes.normal
 for(let j=0;j<=M;j++){let a=j*(N+1),b=a+N,v=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();for(let k of [a,b])n.setXYZ(k,v.x,v.y,v.z)}
 n.needsUpdate=true
 }
}
const dye=cloth.clone()
dye.vertexShader='varying vec2 fabric;'+dye.vertexShader.replace('main(){','main(){fabric=uv;')
dye.fragmentShader='varying vec2 fabric;'+dye.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
 float x=fabric.x,y=fabric.y;
 float a=abs(x-.5);
 vec3 belt=vec3(.026,.019,.039);
 vec3 edge=vec3(.92,.48,.13);
 if(y<.046)c=belt;
 if(${K?'true':'false'}&&y<.29&&a>.18&&a<.365&&abs(y-.165-.075*cos(26.*(a-.28)))<.008)c=vec3(.98,.33,.06);
 if(${A?'true':'false'}&&abs(y-.192)+abs(fract(16.*x)-.5)*.2<.065)c=vec3(.29,.068,.055);
 if(${O?'true':'false'}&&y<.3&&abs(y-.19-.024*cos(106.*x))<.012)c=vec3(.25,.25,.4);
 if(abs(y-.061)<.005)c=edge;
 float y0=.365+.022*sin(6.283*x);
 if(abs(y-y0)<.063)c=${N?'vec3(.9,.65,.38)':O?'vec3(.40,.106,.049)':'belt'};
 if(abs(abs(y-y0)-.05)<.006)c=edge;
 if(${N?'true':'false'}&&y>.425&&a>.235){
 float u=x>.5?x-1.:x;
 float crossing=.45*(y-.661)+.02;
 float r=abs(u-crossing);
 if(y>.66&&abs(u)<crossing)c=vec3(.018,.124,.158);
 if(y>.64&&abs(u+crossing)<.029)c=vec3(.66,.6,.5);
 if(r<.033)c=vec3(.95,.825,.63);
 if(abs(r-.029)<.004)c=edge;
 }
 if(y>.425&&a>.24){
 float off=abs(.5-a);
 if(${K?'true':'false'}&&off<.012)c=belt;
 if(${A?'true':'false'}&&off<.07+.13*(y-.48))c=belt;
 if(${A?'true':'false'}&&abs(off-.07-.13*(y-.48))<.006)c=edge;
 }
 if(${N?'true':'false'}&&y<.30&&abs(y-.164-.067*sin(x*62.83))<.008)c=vec3(.16,.66,.56);
 if(${O?'true':'false'}&&abs(.5-a-.14)<.032)c=belt;
 gl_FragColor=vec4(c,1.);`)
const drape=grid(hero,64,40,dye,.007)
const shirt=hero.children.at(-1)
let pelvis=ball(hero,0,0,0,.117,.122,.186,pants,.01)
// Intersect horizontal slices of the posed leg meshes with a set of tangent planes.
// A skirt spans both legs. The hull is shared, but front/back clearance varies with angle.
function fitFabric(T,cloth,frame,legs,center,pad,columns){
 const g=cloth.geometry,p=g.attributes.position,N=20,step=pad*.86
 const axes=Array.from({length:N},(_,i)=>[Math.cos(i*Math.PI*2/N),Math.sin(i*Math.PI*2/N)])
 const inv=new T.Matrix4()
 frame.updateWorldMatrix(true,false);inv.copy(frame.matrixWorld).invert()
 cloth.updateWorldMatrix(true,false)
 const toFrame=new T.Matrix4().multiplyMatrices(inv,cloth.matrixWorld),back=toFrame.clone().invert()
 const v=new T.Vector3(),low=center.y-.65,rows=Math.ceil(.92/step)
 const hull=new Float32Array(rows*N)
 for(const limb of legs){
  limb.updateWorldMatrix(true,false)
  const mat=new T.Matrix4().multiplyMatrices(inv,limb.matrixWorld)
  const geo=limb.geometry,a=geo.attributes.position,idx=geo.index.array
  const pts=Array.from({length:a.count},(_,i)=>new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(mat).sub(center))
  for(let j=0;j<idx.length;j++){
   const u=pts[idx[j]],w=pts[idx[j%3===2?j-2:j+1]]
   if(w.y<=u.y)continue
   const from=Math.max(0,Math.ceil((u.y+.65)/step)),end=Math.min(rows-1,Math.floor((w.y+.65)/step))
   for(let k=from;k<=end;k++){
    const t=(k*step-.65-u.y)/(w.y-u.y),x=u.x+(w.x-u.x)*t,z=u.z+(w.z-u.z)*t
    for(let n=0;n<N;n++){
     const h=x*axes[n][0]+z*axes[n][1],key=k*N+n
     if(h>hull[key])hull[key]=h
    }
   }
  }
 }
 // Keep the surface outside adjacent sections during interpolation and soften the transition.
 const bound=hull.slice()
 for(let k=0;k<rows;k++)for(let n=0;n<N;n++){
  const j=k*N+n
  for(let h=-4;h<=4;h++){
   const d=hull[j+h*N]-pad*.17*Math.max(0,Math.abs(h)-1)**2
   if(d>bound[j])bound[j]=d
  }
 }
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(toFrame)
  const level=(v.y-low)/step,k=Math.floor(level),f=level-k
  if(k<0||k>=rows-1)continue
  v.sub(center)
  let scale=Infinity
  for(let n=0;n<N;n++){
   const dot=v.x*axes[n][0]+v.z*axes[n][1]
   if(dot<=0)continue
   const j=k*N+n
   scale=Math.min(scale,(pad+bound[j]*(1-f)+bound[j+N]*f)/dot)
  }
  if(scale>.91&&Number.isFinite(scale)){
   const gain=.5*(scale-1+Math.hypot(scale-1,.055))
   v.x*=1+gain;v.z*=1+gain
   v.add(center).applyMatrix4(back)
   p.setXYZ(i,v.x,v.y,v.z)
  }
 }
 p.needsUpdate=true;g.computeVertexNormals()
 if(columns){
  const normal=g.attributes.normal,tmp=new T.Vector3()
  for(let j=0;j<p.count;j+=columns+1){
   v.fromBufferAttribute(normal,j).add(tmp.fromBufferAttribute(normal,j+columns)).normalize()
   for(const k of [j,j+columns])normal.setXYZ(k,v.x,v.y,v.z)
  }
 }
}

function dress(hip,angle,knees,t,stress){
 pelvis.position.copy(hip);pelvis.position.y-=.014
 const lifts=knees.map(k=>Math.max(0,Math.min(1,1+(k.y-hip.y)/.518)))
 const profile=[[0,.228,.269],[.15,.206,.26],[.38,.166,.219],[.55,.156,.198],[.74,.184,.224],[.85,.169,.255],[.91,.143,.249],[.965,.102,.149],[1,.082,.098]]
 drape((a,v)=>{
 let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
 let f=mix(lifts[0],lifts[1],smooth(-.88,.88,si))
 let pull=.6*Math.max(...lifts)+.4*f
 let hemi=(N?-.26:A?-.096:O?-.28:-.16)+.036*stress+.009*Math.sin(3*a+t)+.011*Math.sin(2*t+a)*stress
 let i=1;while(profile[i][0]<v)i++
 let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
 let fold=(.005*Math.cos(a*7+v*2)+.003*Math.sin(a*11-4*t))*(1-v)**2
 let waist=(.004+.005*stress)*Math.sin(v*25+si*2+co*3+Math.sin(t*4))*Math.exp(-((v-.34)**2)/.026)
 let exp=1-.28*(1-smooth(.16,.52,v))
 let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)-(F?.026:0)*Math.exp(-(((v-.4)/.18)**2))+fold+waist+.061*pull*front*(1-v)**3)
 let z=(O?1.16:K?1.09:F?.94:1)*Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+fold+waist-(F?.033:0)*Math.exp(-(((v-.4)/.18)**2))+.019*stress*(1-v)**2)
 // Raise the skirt at the front as each thigh rotates upward.
 const near=knees[0].z<knees[1].z?0:1
 const leg=mix(knees[near].x-hip.x,knees[1-near].x-hip.x,smooth(-.85,.85,si))
 const cover=(.043*Math.abs(leg)+.012*Math.sin(2*t-.9)*stress)*(1-v)**2
 
 let tilt=angle*smooth(.44,.96,v),height=.782*v+(hemi+cover)*(1-v)**1.6
 let lean=Math.sin(angle)*.782*v*(.51+.49*smooth(.08,.78,v))
 let yy=height*(1-(1-Math.cos(angle))*smooth(.17,1,v))-x*Math.sin(tilt)
 let blend=smooth(.46,.72,v);lean=mix(lean,Math.sin(angle)*.782*v,blend);yy=mix(yy,v*.782*Math.cos(angle)-x*Math.sin(angle),blend)
 if(v===0){x*=.956;z*=.943;yy+=.004}
 return V(hip.x+lean+x*Math.cos(tilt)+.16*leg*(1-smooth(0,.43,v)),hip.y+yy,hip.z+z+.009*stress*Math.sin(t*2)*(1-v)**3)
 })
}
const collar=K?trim:N?jade:A?trim:streak
loft(body,[[.68,.125,.139],[.744,.114,.126],[.792,.099,.109],[.808,.091,.094]],collar,.005)
if(K){
 loft(body,[[.792,.102,.111],[.802,.102,.11]],gold,.001)
 for(let j=0;j<3;j++){
 let y=.647-.087*j,x=.182-.002*j
 line(body,[[x-.005,y,.076],[x+.008,y,0],[x-.005,y,-.076]],.01,trim,.002)
 for(let s of [-1,1])ball(body,x+.003,y,.054*s,.014,.014,.014,gold,.002)
 }
}
if(O){
 for(let s of [-1,1]){
 let path=[[.012,.759,s*.124],[.138,.681,s*.113],[.17,.547,s*.018],[.109,.392,-s*.096]]
 line(body,path,N? .031:.043,N?wrap:trim,.004)
 line(body,path.map(([x,y,z])=>[x+.018,y+.009,z+.015*s]),.006,gold)
 }
}
if(O)for(let i=0;i<25;i++){let a=2*pi*i/25
 ball(body,(.147+.059*Math.cos(a))*Math.cos(a),.628-.151*Math.cos(a),.194*Math.sin(a),.027,.027,.027,i%5===0?gold:boot,.002)}
if(A){
 line(body,[[-.06,.748,.126],[.105,.714,.124],[.177,.61,0],[.105,.714,-.124],[-.06,.748,-.126]],.007,gold)
 ball(body,.188,.603,0,.019,.042,.034,gold,.003)
 ball(body,.204,.603,0,.009,.026,.019,jade,.001)
}

if(N){
 line(body,[[.012,.778,.088],[.095,.74,.068],[.142,.722,0],[.095,.74,-.068],[.012,.778,-.088]],.008,gold)
 ball(body,.152,.72,0,.012,.034,.025,gold,.002)
 ball(body,.163,.72,0,.008,.026,.018,jade,.002)
}
if(O){
 for(let s of [-1,1]){
 ball(body,0,.669,.225*s,.176,.083,.138,trim,.005)
 line(body,[[.14,.656,.166*s],[.154,.639,.25*s],[.107,.629,.32*s],[0,.635,.355*s],[-.106,.635,.32*s]],.006,gold)
 }
}

function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('-.32,.65,.89','-.25,.96,.095');return m}
const ivory=skin,linen=K?trim:N?wrap:A?gold:streak,nail=skin,seam=crease
function makeHand(parent,s){
 // Mirrored local frame, thumb toward +X. The back of the hand faces local +Z.
 const g=group(parent);g.scale.set(.96,.96,s*.96)
 loft(g,[[-.122,.001],[-.112,.052,.02],[-.095,.068,.029],[-.068,.065,.035],[-.038,.056,.035],[-.01,.044,.029],[.014,.039,.027],[.021,.001]],ivory,.003)
 loft(g,[[-.101,.068,.032],[-.09,.071,.035],[-.064,.069,.038],[-.039,.059,.038],[-.021,.052,.034],[-.009,.049,.031]],linen,.0022)
 for(let j=0;j<2;j++)line(g,[[-.056,-.075+j*.022,.021],[-.025,-.069+j*.021,.036],[.014,-.061+j*.021,.037],[.054,-.048+j*.017,.018]],.0008,seam)
 const digits=Array.from({length:5},(_,i)=>{
 let thumb=i===4,r0=[.014,.016,.017,.016,.019][i],len=[.097,.119,.129,.118,.109][i]
 let finger=grid(g,18,24,ivory,.00185)
 let tip=group(g)
 ball(tip,0,0,0,r0*.572,r0*.789,.00178,nail,.00085)
 return (curl,spread)=>{
 let root=thumb?V(.038,-.042,.008):V((i-1.5)*.032,-[.087,.094,.097,.092][i],0)
 let side=thumb?.91+.22*spread:(i-1.65)*(.027+.093*spread)
 let flex=curl*(1.02-i*.055)
 let p=root.clone(),path=[p.clone()],axes=[]
 for(let j=0;j<=24;j++){
 let u=j/24,ang=thumb?.04+curl*(.45+.88*smooth(.28,.82,u)):flex*(.99+1.42*smooth(.29,.52,u)+1.07*smooth(.63,.83,u))
 let a=side*(1-.42*u)-(thumb?curl*1.7*u:0)
 let d=V(Math.sin(a)*Math.cos(ang),-Math.cos(a)*Math.cos(ang),-Math.sin(ang))
 let right=V(Math.cos(a),Math.sin(a),0),out=d.clone().cross(right).normalize()
 axes.push([right,out,d])
 p.addScaledVector(d,len/24);path.push(p.clone())
 }
 finger((a,v,j)=>{
 let k=24-j,u=k/24,[right,out]=axes[k]
 let rad=r0*(1-.165*u+.071*Math.cos(5*pi*u))*(u>.84?Math.sqrt(Math.max(.0001,1-((u-.84)/.16)**2)):1)
 return path[k].clone().addScaledVector(right,rad*Math.cos(a)).addScaledVector(out,rad*.94*Math.sin(a))
 })
 let [right,out,d]=axes[19]
 tip.position.copy(path[18]).addScaledVector(out,r0*.833)
 tip.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,d.clone().negate(),out))
 }
 })
 return (curl,spread)=>digits.forEach((fn,i)=>fn(curl,spread))
}

const sides=[-1,1].map(s=>{
let thigh=limb(hero,O?.122:.11,O?.121:N?.083:.094,pants),shin=limb(hero,O?.122:.093,O?.088:.069,pants),shoe=group(hero),upper=limb(hero,A?.087:O?.112:.096,O?.106:.074,A?skin:cloth,.006),lower=limb(hero,O?.107:.073,.048,A?skin:K?trim:cloth,.006),hand=group(hero)
for(let j=0;j<(K?2:4);j++){
let y=.54+j*.1
loft(shin,[[y,.089-j*.002],[y+.032,.088-j*.002]],j===0?gold:trim,.002)}
loft(upper,[[.29,.105,.105],[.41,.103,.103]],K?trim:N?wrap:A?gold:cloth,.002)
loft(upper,[[.36,.106],[.377,.106]],gold,0)
ball(shoe,.057,-.043,0,.167,.042,.093,boot,.013)
ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
line(shoe,[[.047,.03,.074],[.076,.038,.058],[.108,.028,.07]],.006,wrap)
for(let j=0;j<3;j++)line(shoe,[[.06+j*.023,.02,.062],[.067+j*.023,.044,0],[.061+j*.023,.021,-.064]],.004,basic('ad9780'))

loft(lower,[[.64,.063],[.65,.071],[.67,.071],[.68,.064]],black,0)
loft(lower,[[.68,.067],[.69,.067],[1.062,.055],[1.094,.042],[1.107,.001]],linen,.004)
for(let j=0;j<4;j++){let y=.72+.078*j;loft(lower,[[y,.068-.0027*j],[y+.009,.068-.0027*j]],gold,0)}
const flex=makeHand(hand,s)
return {flex,s,thigh,shin,shoe,upper,lower,hand}})
const smooth=(a,b,x)=>{let f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)},mix=(a,b,t)=>a+(b-a)*t
function bend(a,b,l,h,sign){let dir=b.clone().sub(a),d=dir.length();dir.normalize();let x=(d*d+l*l-h*h)/(2*d);let perp=V(-dir.y,dir.x,0).normalize().multiplyScalar(sign*Math.sqrt(Math.max(0,l*l-x*x)));return a.clone().addScaledVector(dir,x).add(perp)}
const names={hair,hero,body,head,shirt,pelvis,neck,face}
for(const [key,obj] of Object.entries(names))obj.name=key
for(const side of sides)for(const key of ['thigh','shin','shoe','upper','lower','hand'])side[key].name=(side.s===1?'Right':'Left')+'_'+key
// Bottom support of the three shoe ellipsoids, integrated for rolling contact.
function support(a){
 const c=Math.cos(a),s=Math.sin(a)
 return Math.max(.043*c-.057*s+Math.hypot(.167*s,.042*c),.019*c-.067*s+Math.hypot(.156*s,.059*c),-.021*c+.012*s+Math.hypot(.094*s,.087*c))
}
function arc(a){let total=0;for(let i=0;i<24;i++)total+=support(a*(i+.5)/24);return total*a/24}
function footAt(p,s,gait){
 const {stride:D,stance:F}=cycles[gait],run=gait==='run'
 if(gait==='idle')return {point:V(.02*s,.085,.131*s),roll:0,ground:true}
 const q=Math.max(0,(p-F)/(1-F)),heel=run?.075:.215,toe=run?.94:.615
 const ground=p<=F
 let roll=heel*(1-smooth(0,run?.078:.10,p))-toe*smooth(run?.145:.39,F,p)
 let lift=0,advance=0
 if(!ground){
  // Recovery: heel folds under the thigh before the shin extends forward.
  roll=-toe-(run?.31:.08)*Math.sin(pi*q)+ (heel+toe)*smooth(.12,.91,q)
  let k=q*q*(3-2*q)
  advance=D*(k-(run?.36:.04)*q*q*(1-q)*(1-q))
  lift=(run?.42:.112)*Math.sin(pi*q)**1.45*(1+(run?.53:.21)*Math.cos(pi*q))
 }
 const x=(run?.305:.414)-p*D+advance-arc(roll)
 return {point:V(x,support(roll)+lift,s*(run?.083:.102)),roll,ground}
}
function pose(t,gait='idle',{travel=true,grip,look=0,act=null}={}){
 const {hz,stride}=cycles[gait],run=gait==='run',idle=gait==='idle'
 const phase=t*hz-Math.floor(t*hz),phi=2*pi*phase,offset=t*hz*stride
 hero.position.x=travel?offset:0
 let hip=V(0,idle?1.128+.005*Math.sin(phi):run?1.063-.078*Math.cos(2*(phi-.96)):1.106-.026*Math.cos(2*(phi-.35)),idle?0:(run?.018:.038)*Math.cos(phi-1.8))
 const turn=idle?0:(run?.15:.113)*Math.cos(phi+.19)
 const feet=sides.map(({s})=>{
  let f=footAt((phase+(s<0?.5:0))%1,s,gait)
  f.joint=V(.109*s*Math.sin(turn),0,.109*s*Math.cos(turn))
  const reach=f.point.y+Math.sqrt(Math.max(0,1.066**2-(f.point.x-f.joint.x)**2-(f.point.z-f.joint.z-hip.z)**2))
  const delta=hip.y-reach
  hip.y-=.5*(delta+Math.sqrt(delta*delta+.000016))
  return f
 })
 if(act){
   hip.set(.08*act.step+.11*act.strike-.15*(act.recoil||0)-.09*(act.wind||0)-.07*(act.duck||0),1.126-.157*act.step+.007*Math.sin(t*3.8)-.025*act.strike-.53*(act.duck||0)-.052*(act.block||0),.04*act.step)
   feet.forEach((f,i)=>{
     f.point.set(i?.02+.42*act.step:-.02-.19*act.back,.085+(i?.129*Math.sin(Math.PI*act.step):.064*Math.sin(Math.PI*act.back)),(i?1:-1)*(.131+.092*(i?act.step:act.back)))
   })
 }
 const tilt=act?.021+.081*act.step+.08*act.strike+.48*(act.duck||0)-.13*(act.recoil||0)-.12*(act.wind||0):idle?.023:run?.225+.026*Math.cos(2*phi-.9):.051+.01*Math.cos(2*phi)
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.24,-turn*.5, -tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.04+(run?.052:0),.239,-hip.z*.28))
 head.rotation.order='YXZ';head.rotation.set(.025+(run?.05:0),1.44+look-.27*turn,.023*Math.sin(phi))
 if(act){
   head.rotation.set(act.nod,Math.PI/2+act.turn,.021*Math.sin(phi))
   body.rotation.y=-.135*act.guard-.21*act.strike+.23*(act.wind||0)
 }
 const amp=idle?.012:run?.113:.043
 hair.rotation.x=style!=="drift"?0:-(run?.095:idle?0:.036)+amp*Math.sin(2*phi-.45)
 hair.rotation.z=amp*.39*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=amp*delay*Math.sin(2*phi-1.2-delay)
  pivot.rotation.z=amp*.63*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.04,-.14*head.scale.x,0)))
 eyes.forEach((e,i)=>{e.scale.y=1-.965*Math.max(0,1-Math.abs(t%3.1-1.7)*13);brows[i].rotation.z=(i?1:-1)*(run?.035:.006)})
 if(act)eyes.forEach((e,i)=>{
   const b=brows[i],sg=i?1:-1
   e.scale.y=(1+act.surprise*.22-act.tension*.18)*(1-.975*act.blink)
   e.position.z=.002+act.blink*.004
   b.rotation.z=sg*(.012+act.tension*.128-act.surprise*.066)
   b.position.set(0,.049*act.surprise-.037*act.tension,.009)
   e.userData.aim(act.gaze*.015);e.visible=act.blink<.8;e.userData.lid.visible=!e.visible
 })
 const knees=[]
 sides.forEach(({s,thigh,shin,shoe,upper,lower,hand,flex},i)=>{
  let {point:foot,roll,joint}=feet[i],a=joint.add(hip)
  shoe.position.copy(foot);shoe.rotation.z=roll
  let k=bend(a,foot,.535,.535,1);knees.push(k)
  span(thigh,a,k);span(shin,k,foot)
  // Forward kinematics for the arms: stay out of elbow singularities.
  const swing=idle?.035*Math.sin(phi): -s*Math.cos(phi-(run?-.26:.14))
  const alpha=act?mix(-.12,s>0?.41:.045,act.guard)+(s>0?1.09*act.strike+.1*(act.block||0):.08*(act.block||0)):run?-.535+.754*swing:-.117+.393*swing
  const beta=act?mix(.14,s>0?2.42:2.59+.16*(act.block||0),act.guard)-(s>0?.81*act.strike:0):alpha+(run?1.40+.17*swing:.285+.124*swing+.05*s*Math.sin(phi-.23))
  let shoulder=at(0,.663,s*(O?.261:K?.247:.211))
  function arm(a,len,z){let h=Math.sqrt(len*len-z*z);return V(h*Math.sin(a),-h*Math.cos(a),z*s)}
  let elbow=shoulder.clone().add(arm(alpha,.406,.101))
  let wrist=elbow.clone().add(arm(beta,.407,act?.024-.176*act.guard-.10*act.strike:run?-.056*swing:.025))
  span(upper,shoulder,elbow);span(lower,elbow,wrist)
  hand.position.copy(wrist);hand.rotation.order='ZXY';hand.rotation.set(-.046*s,.2*s,beta-(run?.13:.075))
  if(act)hand.rotation.set(-.032*s,.18*s,-.06+beta-.11*act.guard)
  flex(grip??(run?.74:.19),run?.05:.22)
 })
 dress(hip,tilt,knees,phi,run?.68:idle?.02:.24)
 fitFabric(T,shirt,hero,[pelvis,...sides.flatMap(o=>[o.thigh,o.shin])],hip,.024,64)
 return {hip,knees,feet,distance:offset,phase}
}
pose(0)
return {root:scene,pose,parts:names,sides}
}
// Self-contained so Three r170 can run identical camera math in Node and Studio.html.
function cameraRig(T,s){
 const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
 const path=p=>Array.isArray(p)&&p.length>0&&p.every(vec)
 const check=(ok,key)=>{if(!ok)throw Error(s.id+' · '+key)}
 const ease=(k,t)=>({smooth:t*t*(3-2*t),linear:t,in:t*t,out:t*(2-t),legacy:.55*t+.225*(1-Math.cos(Math.PI*t))})[k]
 const {holdIn=0,holdOut=0,roll=0,endRoll=roll,startAim=0,endAim=1}=s
 check(path(s.path),'path')
 check([s.target,s.aimPath,s.focus].filter(x=>x!=null).length===1&&
  (vec(s.target)||path(s.aimPath)||typeof s.focus==='string'&&s.focus.length>0),'choose target, aimPath or focus')
 check(s.offset==null||vec(s.offset),'offset')
 check(s.track==null||typeof s.track==='string'&&s.track.length>0,'track')
 check([s.fov,s.endFov??s.fov].every(n=>Number.isFinite(n)&&n>=8&&n<=115),'vertical FOV')
 check([roll,endRoll].every(n=>Number.isFinite(n)&&Math.abs(n)<=180),'roll')
 check([s.frames,holdIn,holdOut].every(n=>Number.isSafeInteger(n)&&n>=0)&&s.frames-holdIn-holdOut>=2,'holdIn/holdOut')
 check([startAim,endAim].every(Number.isFinite)&&startAim>=0&&startAim<endAim&&endAim<=1,'startAim/endAim')
 const motion=s.ease??'smooth',aim=s.aimEase??motion
 check([motion,aim].every(k=>typeof k==='string'&&Number.isFinite(ease(k,.5))),'ease/aimEase')
 if(!T)return
 const V=p=>new T.Vector3(...p),clamp=n=>Math.max(0,Math.min(1,n))
 function curve(points){
  const p=points.map(V)
  if(p.length===1)return ()=>p[0].clone()
  const c=p.length===2?new T.LineCurve3(...p):new T.CatmullRomCurve3(p,false,'centripetal')
  return u=>c.getPointAt(u)
 }
 const eyeAt=curve(s.path),aimAt=s.aimPath&&curve(s.aimPath)
 return (frame,points)=>{
  const t=clamp((frame-s.start-holdIn)/(s.frames-1-holdIn-holdOut)),u=ease(motion,t)
  const eye=eyeAt(u)
  if(s.track)eye.add(points.get(s.track))
  const target=s.focus?points.get(s.focus).clone():aimAt?aimAt(ease(aim,clamp((t-startAim)/(endAim-startAim)))):V(s.target)
  if(s.offset)target.add(V(s.offset))
  check(eye.distanceTo(target)>=.05,'eye meets target at frame '+frame)
  return {eye,target,fov:s.fov+((s.endFov??s.fov)-s.fov)*u,roll:(roll+(endRoll-roll)*u)*Math.PI/180}
 }
}

const cast=['Kian','Nari','Amara','Orin'],sets=['Vân Đài','Đình Hải Vân']
const actions=['Đứng chờ','Quan sát','Ngạc nhiên','Tập trung','Siết tay','Bước tới','Lùi chân','Lên thế thủ','Đứng tấn','Ngắm mục tiêu','Lấy hơi','Giữ thế','Xuất quyền','Thu tay','Thả lỏng','Hạ tay','Đi bộ','Chạy']
const shots=[{"id": "entry", "title": "To\u00e0n cao \u2022 H\u1ea1 v\u00e0o s\u00e2n", "move": "Crane down", "seconds": 2.5, "intent": "T\u1eeb v\u00f2ng tr\u00f2n gi\u1eefa s\u00e2n xu\u1ed1ng ng\u01b0\u1eddi \u0111ang \u0111\u1ee9ng ch\u1edd.", "path": [[4, 10, 8], [3, 5, 6], [2, 1.7, 4.5]], "fov": 43, "blur": 0, "join": "M\u1edf c\u1ea3nh", "transition": "cut", "target": [0, 1.1, 0], "ease": "out"}, {"id": "back", "title": "Sau vai \u2022 L\u1ed9 h\u01b0\u1edbng nh\u00ecn", "move": "Rear arc", "seconds": 2, "intent": "V\u00f2ng qua b\u1edd vai \u0111\u1ec3 th\u1ea5y kho\u1ea3ng s\u00e2n Kian \u0111ang quan s\u00e1t.", "path": [[-1.6, 2.02, 0.44], [-1.23, 2.05, 1.13], [-0.73, 2.04, 1.55]], "fov": 31, "blur": 2, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.49, 1.93, 0]}, {"id": "notice", "title": "C\u1eadn m\u1eb7t \u2022 B\u1ea5t ng\u1edd", "move": "Push in", "seconds": 2, "intent": "M\u1eaft chuy\u1ec3n tr\u01b0\u1edbc, \u0111\u1ea7u ng\u1ea9ng l\u00ean v\u00e0 m\u00e0y nh\u01b0\u1edbn theo.", "path": [[1.68, 2.02, 0.77], [1, 2.12, 0.27]], "fov": 34, "blur": 5, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.05, 2.076, 0], "holdOut": 6}, {"id": "eyes", "title": "\u0110\u1eb7c t\u1ea3 m\u1eaft \u2022 T\u1eadp trung", "move": "Micro slider", "seconds": 2, "intent": "M\u1ed9t nh\u1ecbp ch\u1edbp m\u1eaft tr\u01b0\u1edbc khi \u00e1nh nh\u00ecn tr\u1edf n\u00ean c\u1ee9ng r\u1eafn.", "path": [[0.75, 2.113, 0.026], [0.74, 2.11, 0.084]], "fov": 10, "blur": 6, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.166, 2.101, 0.005]}, {"id": "clench", "title": "B\u00e0n tay \u2022 Si\u1ebft n\u1eafm \u0111\u1ea5m", "move": "Macro arc", "seconds": 2.5, "intent": "\u0110i v\u00f2ng theo c\u00e1c \u0111\u1ed1t ng\u00f3n tay khi b\u00e0n tay kh\u00e9p l\u1ea1i.", "path": [[0.35, 0.86, 1.05], [0.08, 0.855, 1.09], [-0.21, 0.88, 1.02]], "fov": 24, "blur": 6, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.04, 0.855, 0.368], "holdOut": 7}, {"id": "step", "title": "Ch\u00e2n tr\u01b0\u1edbc \u2022 \u0110\u1eb7t tr\u1ee5", "move": "Ground tracking", "seconds": 2, "intent": "B\u00e1m theo m\u0169i gi\u00e0y b\u01b0\u1edbc l\u00ean r\u1ed3i d\u1eebng c\u00f9ng g\u00f3t ch\u00e2n.", "path": [[0.25, 0.19, 1.26], [0.67, 0.19, 1.26]], "fov": 22, "blur": 3, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "aimPath": [[0.07, 0.13, 0.14], [0.5, 0.15, 0.22]], "holdIn": 7, "holdOut": 13}, {"id": "heel", "title": "Ch\u00e2n sau \u2022 M\u1edf th\u1ebf", "move": "Low dolly", "seconds": 2, "intent": "Nh\u00ecn t\u1eeb sau g\u00f3t khi ch\u00e2n sau l\u00f9i \u0111\u1ec3 m\u1edf r\u1ed9ng ch\u00e2n \u0111\u1ebf.", "path": [[-1.41, 0.21, 0.28], [-1.14, 0.17, 0.06]], "fov": 25, "blur": 2, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [-0.11, 0.163, -0.16]}, {"id": "rise", "title": "T\u1eeb ch\u00e2n l\u00ean m\u1eb7t \u2022 D\u1ef1ng th\u1ebf th\u1ee7", "move": "Pedestal + tilt", "seconds": 2.5, "intent": "M\u00e1y n\u00e2ng theo th\u00e2n ng\u01b0\u1eddi, d\u1eebng khi hai tay l\u00ean th\u1ebf th\u1ee7.", "path": [[1.68, 0.26, 1.85], [1.55, 1.1, 1.63], [1.25, 1.9, 1.28]], "fov": 32, "blur": 2, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "aimPath": [[0.23, 0.48, 0], [0.2, 1.22, 0], [0.19, 1.79, 0.02]], "holdOut": 5}, {"id": "guard", "title": "To\u00e0n th\u00e2n \u2022 V\u00f2ng quanh th\u1ebf th\u1ee7", "move": "Orbit", "seconds": 2.5, "intent": "Gi\u1eef ch\u00e2n v\u00e0 hai n\u1eafm tay trong h\u00ecnh khi \u0111\u1ed5i t\u1eeb g\u00f3c b\u00ean sang ch\u00ednh di\u1ec7n.", "path": [[0.17, 1.19, 3.86], [2.23, 1.12, 3.18], [3.72, 1.18, 1.03]], "fov": 39, "blur": 1, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.21, 1.11, 0]}, {"id": "shift", "title": "T\u1eeb n\u1eafm tay \u0111\u1ebfn \u00e1nh m\u1eaft", "move": "Rack focus", "seconds": 2, "intent": "N\u00e9t chuy\u1ec3n t\u1eeb g\u0103ng tay l\u00ean m\u1eaft khi Kian kh\u00f3a m\u1ee5c ti\u00eau.", "path": [[1.53, 1.62, 0.8], [1.24, 1.99, 0.56]], "fov": 24, "blur": 5, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "aimPath": [[0.52, 1.655, 0.19], [0.23, 1.91, 0.04]], "holdIn": 7, "holdOut": 6}, {"id": "breath", "title": "\u0110\u1eb7c t\u1ea3 \u2022 Nh\u1eafm m\u1eaft l\u1ea5y h\u01a1i", "move": "Optical zoom", "seconds": 2, "intent": "M\u1eaft kh\u00e9p ch\u1eadm, m\u1edf d\u1ee9t kho\u00e1t tr\u01b0\u1edbc khi xu\u1ea5t quy\u1ec1n.", "path": [[0.953, 1.95, 0.067]], "fov": 23, "blur": 6, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.313, 1.931, 0.04], "endFov": 12}, {"id": "over", "title": "G\u00f3c cao \u2022 Tr\u1ee5c ra \u0111\u00f2n", "move": "High roll", "seconds": 2, "intent": "Nh\u00ecn r\u00f5 kho\u1ea3ng c\u00e1ch hai ch\u00e2n v\u00e0 h\u01b0\u1edbng c\u1ee7a n\u1eafm tay.", "path": [[0.61, 3.71, 2.07]], "fov": 42, "blur": 0, "join": "Qua \u0111en", "transition": "dip", "target": [0.19, 1.13, 0.01], "roll": -16, "endRoll": 6, "blend": 11}, {"id": "punch", "title": "G\u00f3c b\u00ean \u2022 Xu\u1ea5t quy\u1ec1n", "move": "Side truck", "seconds": 2.5, "intent": "M\u00e1y \u0111i c\u00f9ng h\u01b0\u1edbng v\u1edbi n\u1eafm tay v\u00e0 d\u1eebng \u1edf \u0111i\u1ec3m du\u1ed7i.", "path": [[0.08, 1.57, 2.12], [0.72, 1.57, 2.12]], "fov": 39, "blur": 3, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "aimPath": [[0.32, 1.73, 0], [0.7, 1.73, 0]], "holdIn": 12, "holdOut": 26}, {"id": "return", "title": "C\u1eadn n\u1eafm \u0111\u1ea5m \u2022 Thu quy\u1ec1n", "move": "Dolly back", "seconds": 2, "intent": "L\u00f9i kh\u1ecfi n\u1eafm \u0111\u1ea5m \u0111\u1ec3 l\u1ed9 hai tay tr\u1edf v\u1ec1 th\u1ebf th\u1ee7.", "path": [[1.93, 1.65, 0.69], [2.54, 1.69, 1.01]], "fov": 24, "blur": 5, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "aimPath": [[1.22, 1.61, 0.21], [0.41, 1.69, 0.04]]}, {"id": "ease", "title": "Ch\u00e2n dung \u2022 Th\u1ea3 l\u1ecfng", "move": "Dolly zoom", "seconds": 2.5, "intent": "M\u00e0y h\u1ea1 \u0111\u1ed9 c\u0103ng, m\u00e1y l\u00f9i v\u00e0 thu g\u00f3c nh\u00ecn \u0111\u1ec3 gi\u1eef c\u1ee1 m\u1eb7t.", "path": [[1.04, 1.98, 0.43], [1.96, 1.99, 0.81]], "fov": 40, "blur": 3, "join": "C\u1eaft th\u1eb3ng", "transition": "cut", "target": [0.238, 1.938, 0.04], "endFov": 19}, {"id": "exit", "title": "To\u00e0n r\u1ed9ng \u2022 R\u1eddi s\u00e2n", "move": "Crane out", "seconds": 3, "intent": "Tay h\u1ea1, m\u00e1y l\u00ean cao v\u00e0 tr\u1ea3 l\u1ea1i to\u00e0n c\u1ea3nh v\u00f5 \u0111\u01b0\u1eddng.", "path": [[2.62, 1.52, 3.39], [3.3, 4.2, 5.2], [4.8, 11.5, 8.7]], "fov": 43, "blur": 0, "join": "Ch\u1ed3ng m\u1edd", "transition": "dissolve", "target": [0.1, 1, 0], "blend": 12, "holdIn": 8}].map(s=>({...s,start:0,frames:Math.round(24*s.seconds)}))
shots.push({id:'follow',move:'Bám ngang',path:[[1.65,1.25,4],[.9,1.4,3.8]],target:[.24,1.18,0],fov:40,start:0,frames:60})
const cameras=shots.map((s,i)=>i===9?'Tay lên mắt':s.move)
const soloBeats=[[0,2.5],[2.5,4.5],[4.5,6.5],[6.5,8.5],[8.5,11],[11,13],[13,15],[15,17.5],[17.5,20],[20,22],[22,24],[24.5,26],[26,28.5],[28.5,30.5],[30.5,33],[33.5,35.92]]
const duoCameras=['Vòng cung đôi','Qua vai đối thủ','Bám đòn','Cao nhìn xuống','Cận người chính']
const reactions=['','Giữ thế','Cúi né','Đỡ đòn','Trúng đòn']
const configs=[{
  "title": "Vân Đài 3D",
  "seed": 48293,
  "halls": [
    [
      -9.35,
      -2.15,
      1.12
    ],
    [
      9.35,
      -2.15,
      -1.12
    ],
    [
      0,
      9.56,
      3.14159265
    ]
  ],
  "pavilions": [],
  "lotus": true,
  "wood": "c93437",
  "roof": "235269",
  "fog": "ffe1cc"
}
,{
  "title": "Đình Hải Vân",
  "seed": 8387,
  "halls": [],
  "pavilions": [
    [
      -8.3,
      -2.4,
      0.42
    ],
    [
      7.9,
      -2.6,
      -0.52
    ]
  ],
  "lotus": false,
  "wood": "88402e",
  "roof": "1c555a",
  "fog": "ffebd3"
}
]
function field(label,key,choices,r){
 return '<label>'+label+'<select data-field="'+key+'">'+autoOptions(choices.map((x,i)=>[i,x]),r[key])+'</select></label>'
}
function row(r,i){
 const options=[['0','Một người'],...cast.map((x,i)=>[i+1,x]).filter(([v])=>v!==r.actor+1)]
 const duo='<div class="fields directorFields"><label>Bạn diễn<select data-field="other">'+autoOptions(options,r.other)+'</select></label>'+(r.other?'<label>Phản ứng<select data-field="reaction">'+autoOptions(reactions.map((x,i)=>[i,x]).slice(1),r.reaction)+'</select></label>'+field('Vai chính ở','right',['Trái','Phải'],r):'')+'</div>'
 return '<div class="fields directorFields">'+field('Nhân vật','actor',cast,r)+field('Bối cảnh','place',sets,r)+field('Diễn xuất','motion',actions,r)+'</div>'+duo+'<div class="fields">'+field('Máy quay','angle',r.other?[...cameras,...duoCameras]:cameras,r)
}
function create(T,width,height){
 const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 R.setSize(width,height,false)
 const cam=new T.PerspectiveCamera(45,width/height,.018,205)
 const curves=shots.map(s=>cameraRig(T,s)),stages=new Map(),actors=new Map()
 function location(config){
  const scene=new T.Scene(),world=build(T,config)
  scene.add(world);scene.fog=new T.FogExp2(parseInt(config.fog,16),.015)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let sun=new T.DirectionalLight(0xffe0ab,2.36)
sun.position.set(-10,16,-7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-17,right:17,bottom:-17,top:17,near:.2,far:54})
sun.shadow.normalBias=.026;sun.shadow.bias=-.00014
scene.add(sun,new T.HemisphereLight(0xfff4ff,0xffc1bd,1.94))
const sky=new T.Mesh(new T.SphereGeometry(115,48,32),new T.ShaderMaterial({side:T.BackSide,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);float a=distance(v,normalize(vec3(-.23,.29,-1.)));vec3 c=mix(vec3(1.,.78,.56),vec3(.235,.65,.8),smoothstep(.06,.61,v.y));c+=vec3(.39,.23,.06)*exp(-5.*a);gl_FragColor=vec4(pow(mix(c,vec3(1.,1.,.84),1.-smoothstep(.076,.078,a)),vec3(2.2)),1.);}'}))
scene.add(sky)
  return scene
 }
 function performer(id,motion){
  const actor=createActor(T,{id,name:cast[id]}),fg=new T.Group()
  fg.add(actor.root)
  const shadows=actor.sides.map(()=>{
  const m=new T.Mesh(new T.PlaneGeometry(.62,.36),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:.6}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float a;void main(){gl_FragColor=vec4(.14,.065,.12,a*(1.-smoothstep(.14,.5,length(q-.5))));}'}))
  m.rotation.x=-Math.PI/2;fg.add(m);return m
 })
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 
  function act(t){
  const S=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>S(a,b)-S(d,e)
  const lift=P(11.32,12.35,35,39),back=S(13.44,14.13)
  const strike=P(26.75,27.16,28.74,29.62)
  const guard=P(14.85,17.16,31.75,34.5)
  const blink=P(3.3,3.4,3.43,3.56)+P(7.16,7.25,7.29,7.43)+P(22.25,22.54,23.18,23.44)+P(30.67,30.78,30.84,30.96)
  actor.pose(t,'idle',{travel:false,grip:.07+.91*P(8.88,10.49,32.32,34.21),act:{step:Math.min(1,lift+S(35,39)),back,guard,strike,blink,
   turn:-.36+.38*S(4.75,5.6)-.092*S(7.48,7.86)+.07*S(17,19)-.15*S(30.7,31.74),
   nod:.13-.16*S(4.6,5.6)+.096*S(7.39,8.1)+.09*P(22,22.74,23.2,23.68)-.065*S(30.5,31.7),
   surprise:P(4.62,5.28,6.96,7.25),tension:P(7.3,8,30.74,31.6),gaze:P(4.47,4.65,6.8,7.04)-.6*P(7.05,7.17,7.4,7.65)}})
  }
  return {fg,act,actor}
 }
 function draw(r,u){
  if(!stages.has(r.place))stages.set(r.place,location(configs[r.place]))
  const scene=stages.get(r.place),visible=[]
  const walking=r.motion>=16
  function add(id,x,dir,walk=false){
   const key=id+(walk?4:0)
   if(!actors.has(key))actors.set(key,performer(id))
   const a=actors.get(key)
   a.fg.position.x=x;a.fg.rotation.y=dir===1?0:Math.PI
   scene.add(a.fg);visible.push(a)
   return a
  }
  let x=0,sign=1
  if(r.other){
   const ptr=engine.block_frame(r.motion,r.reaction,r.angle,r.right,u,r.d,cam.aspect)
   const [lead,other,dir,hit,duck,block,recoil,guard,step,ex,ey,ez,tx,ty,tz,fov,clock,ease,grip,wind]=new Float32Array(engine.memory.buffer,ptr,20)
   x=lead;sign=dir
   const a=add(r.actor,x,dir,walking),b=add(r.other-1,other,-dir)
   const t=u*r.d,m=r.motion
   function pose(p,g,params){
    p.actor.pose(t,'idle',{travel:false,grip:g,act:{
     step:1,back:1,guard:1,strike:0,blink:0,turn:0,nod:0,tension:.7,gaze:0,surprise:0,...params
    }})
   }
   if(walking)a.actor.pose(clock,m===16?'walk':'run',{travel:false})
   else pose(a,.1+.86*grip,{step,back:step,guard,strike:hit,wind,
    turn:m===1?-.5*(1-ease):-.065*hit,nod:m===2?.18-.26*ease:m===10?.16*Math.sin(Math.PI*u):.03,
    tension:m===3?ease:guard,surprise:m===2?ease:0,blink:m===10?Math.sin(Math.PI*u)**2:0})
   pose(b,.95,{duck,block,recoil,nod:.18*duck-.21*recoil,turn:-.24*recoil,blink:recoil,surprise:recoil})
   if(r.angle>=17){
    cam.position.set(ex,ey,ez);cam.lookAt(tx,ty,tz);cam.fov=fov
   }
  }else{
   const {fg,act,actor}=add(r.actor,0,1,walking)
   if(walking){
    const gait=r.motion===16?'walk':'run',speed=cycles[gait].stride*cycles[gait].hz
    const duration=Math.min(r.d,8/speed)
    actor.pose(u*duration,gait,{travel:false})
    fg.position.x=x=(u-.5)*duration*speed
   }else{
    const [a,b]=soloBeats[r.motion]
    act(a+u*(b-a))
   }
  }
  for(const p of visible)shadowFeet(p.actor,p.fg)
  if(!r.other||r.angle<17){
   const s=shots[r.angle]||shots[0],curve=curves[r.angle]||curves[0]
   const {eye,target,fov,roll}=curve(s.start+u*(s.frames-1))
   for(const v of [eye,target]){v.x=x+sign*v.x;if(r.angle===4||r.angle===5||r.angle===6)v.z*=sign}
   cam.position.copy(eye);cam.lookAt(target);cam.rotateZ(roll)
   cam.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.14/cam.aspect))*180/Math.PI
  }
  cam.updateProjectionMatrix()
  if(!Number.isFinite(cam.fov+cam.position.x)||R.getContext().isContextLost())throw Error('Không thể quay khung hình 3D.')
  R.render(scene,cam)
  for(const p of visible)scene.remove(p.fg)
  return R.domElement
 }
 function close(){
  for(const root of [...stages.values(),...[...actors.values()].map(a=>a.fg)])root.traverse(o=>{
   o.geometry?.dispose();o.shadow?.dispose()
   for(const m of [o.material].flat())if(m){m.map?.dispose();m.dispose()}
  })
  R.dispose();R.forceContextLoss()
 }
 return {draw,close}
}
function shadowFeet(actor,fg){
 const shadows=fg.children.slice(1)
 shadows.forEach((m,i)=>{const a=actor.sides[i].shoe.position;m.position.set(a.x+.052,.007,a.z);m.material.uniforms.a.value=.74/(1+10*(a.y-.085))})
}
let stopped=false
async function render(rows,ratio){
 stopped=false
 if(!window.VideoEncoder)throw Error('Cần Chrome có WebCodecs để quay 3D.')
 const [width,height]=ratio==='9:16'?[720,1280]:ratio==='1:1'?[960,960]:[1280,720]
 const fps=24,config={codec:'avc1.42001f',width,height,bitrate:5500000,framerate:fps,avc:{format:'avc'}}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('Trình duyệt chưa hỗ trợ mã hóa H.264.')
 const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width,height},fastStart:'in-memory'})
 let failure,n=0
 const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>failure=e})
 const stage=create(await import('three'),width,height)
 const list=[]
 try{
  enc.configure(config)
  for(const [i,r] of rows.entries()){
   const frames=Math.round(r.d*fps),a=n/fps
   for(let j=0;j<frames;j++,n++){
    if(stopped)throw Error('Đã dừng quay. Bản dựng cũ vẫn được giữ.')
    if(failure)throw failure
    const canvas=stage.draw(r,j/(frames-1))
    const frame=new VideoFrame(canvas,{timestamp:Math.round(n*1e6/fps),duration:Math.round((n+1)*1e6/fps)-Math.round(n*1e6/fps)})
    try{enc.encode(frame,{keyFrame:j%48===0})}finally{frame.close()}
    if(j%4===0||enc.encodeQueueSize>6){
     noteAuto('Đang quay '+(i+1)+' / '+rows.length+' · '+cast[r.actor]+' · '+Math.round(100*(j+1)/frames)+'%')
     const preview=$('live3D')
     preview.width=320;preview.height=320*height/width;preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height)
     do{await new Promise(resolve=>setTimeout(resolve,5))}while(enc.encodeQueueSize>6&&!failure&&!stopped)
    }
   }
   r.d=frames/fps
   list.push({a,b:n/fps,title:cast[r.actor]+(r.other?' × '+cast[r.other-1]+' ('+reactions[r.reaction]+')':'')+' · '+sets[r.place]+' · '+actions[r.motion]+' · '+([...cameras,...duoCameras][r.angle])})
  }
  await enc.flush();if(failure)throw failure
  if(stopped)throw Error('Đã dừng quay.')
  mux.finalize()
  $('stop3D').disabled=true;noteAuto('Đang lưu phim vào thư viện…')
  const file=new File([mux.target.buffer],'Take-'+uid()+'.mp4',{type:'video/mp4'})
  const media=await api('upload?name='+encodeURIComponent(file.name),file)
  lib.items.unshift(media)
  return list.map(m=>({...m,src:media.src}))
 }finally{if(enc.state!=='closed')enc.close();stage.close()}
}
return {render,row,stop:()=>stopped=true}
})()

const autoSources=[["Sân võ từ trên cao", "assets/auto-cut", "Kian.mp4", 0.0, 2.5], ["Nhìn từ sau vai", "assets/auto-cut", "Kian.mp4", 2.5, 4.5], ["Gương mặt bất ngờ", "assets/auto-cut", "Kian.mp4", 4.5, 6.5], ["Ánh mắt tập trung", "assets/auto-cut", "Kian.mp4", 6.5, 8.5], ["Siết nắm đấm", "assets/auto-cut", "Kian.mp4", 8.5, 11.0], ["Bước đặt trụ", "assets/auto-cut", "Kian.mp4", 11.0, 13.0], ["Mở chân sau", "assets/auto-cut", "Kian.mp4", 13.0, 15.0], ["Lên thế thủ", "assets/auto-cut", "Kian.mp4", 15.0, 17.5], ["Vòng cung toàn thân", "assets/auto-cut", "Kian.mp4", 17.5, 20.0], ["Từ găng tay lên mắt", "assets/auto-cut", "Kian.mp4", 20.0, 22.0], ["Nhắm mắt lấy hơi", "assets/auto-cut", "Kian.mp4", 22.0, 24.0], ["Góc cao", "assets/auto-cut", "Kian.mp4", 24.5, 26.0], ["Xuất quyền", "assets/auto-cut", "Kian.mp4", 26.0, 28.5], ["Thu tay", "assets/auto-cut", "Kian.mp4", 28.5, 30.5], ["Thả lỏng", "assets/auto-cut", "Kian.mp4", 30.5, 33.0], ["Lùi máy kết cảnh", "assets/auto-cut", "Kian.mp4", 33.5, 35.92], ["Sân Vân Đài", "research/camera-van-dai", "9-duong-may.mp4", 0.0, 3.0], ["Cổng sân võ", "research/camera-van-dai", "9-duong-may.mp4", 3.0, 6.0], ["Lia ngang sân", "research/camera-van-dai", "9-duong-may.mp4", 6.0, 10.0], ["Dãy cột", "research/camera-van-dai", "9-duong-may.mp4", 10.0, 13.0], ["Tiến về cổng", "research/camera-van-dai", "9-duong-may.mp4", 13.0, 15.5], ["Sân trống", "research/camera-van-dai", "9-duong-may.mp4", 15.5, 19.0], ["Góc sát đất", "research/camera-van-dai", "9-duong-may.mp4", 19.0, 22.0], ["Mái ngói", "research/camera-van-dai", "9-duong-may.mp4", 22.0, 24.5], ["Toàn cảnh lùi xa", "research/camera-van-dai", "9-duong-may.mp4", 24.5, 28.5], ["Yuna và Kenzo", "videos/van-dai-camera", "Film.mp4", 0.34, 3.0], ["Yuna chào", "videos/van-dai-camera", "Film.mp4", 3.0, 5.5], ["Phản ứng Kenzo", "videos/van-dai-camera", "Film.mp4", 5.5, 7.5], ["Sư phụ Vân", "assets/master-yun", "master-yun.mp4", 0.0, 2.6]],demoScript="Bình minh trên sân võ.\nKian quay lưng nhìn quanh.\nAnh bất ngờ ngẩng đầu.\nÁnh mắt trở nên quyết tâm.\nKian siết chặt nắm tay.\nAnh bước lên đặt trụ.\nKian lùi chân sau.\nAnh vào thế thủ.\nMáy chuyển nét từ găng tay lên mắt.\nAnh nhắm mắt lấy hơi.\nKian tung cú đấm thẳng.\nAnh thu quyền.\nKian thả lỏng.\nMáy quay lùi xa.",codec=new TextDecoder()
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
  const bytes=Uint8Array.from(atob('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l8KAADYCjJfCgABBAEH4lsKAADYCgJfCgABBAEGAl8KAADYCiJfCgABBAEGIl8KAADYClJfCgABBAEGIl8KAADYCkJfCgABBAEGQl8KAADYCnJfCgABBAEGQl8KAADYCmJfCgABBAEGYl8KAADYCpJfCgABBAEGYl8KAADYCoJfCgABBAEGgl8KAADYCrJfCgABBAEGgl8KAADYCqJfCgABBAEGol8KAADYCtJfCgABBAEGol8KAADYCsJfCgABBAEGwl8KAADYCvJfCgABBAEG4l8KAADYCxJfCgABBAEGwl8KAADYCuJfCgABBAEG4l8KAADYCwJfCgABBAEHAl8KAADYCzJfCgABBAEHIl8KAADYC1JfCgABBAEHAl8KAADYCyJfCgABBAEHIl8KAADYC0JfCgABBAEHQl8KAADYC3JfCgABBAEHQl8KAADYC2JfCgABBAEHYl8KAADYC5JfCgABBAEHYl8KAADYC4JfCgABBAEHgl8KAADYC7JfCgABBAEHgl8KAADYC6JfCgABBAEHol8KAADYC9JfCgABBAEHol8KAADYC8JfCgABBAEHwl8KAADYC/JfCgABBAEHwl8KAADYC+JfCgABBAEH4l8KAADYChJjCgABBAEH4l8KAADYCgJjCgABBAEGAmMKAADYCjJjCgABBAEGAmMKAADYCiJjCgABBAEGImMKAADYClJjCgABBAEGQmMKAADYCnJjCgABBAEGImMKAADYCkJjCgABBAEGYmMKAADYCpJjCgABBAEGQmMKAADYCmJjCgABBAEGgmMKAADYCrJjCgABBAEGYmMKAADYCoJjCgABBAEGomMKAADYCtJjCgABBAEGgmMKAADYCqJjCgABBAEGwmMKAADYCvJjCgABBAEGomMKAADYCsJjCgABBAEG4mMKAADYCxJjCgABBAEGwmMKAADYCuJjCgABBACAGQQ9qQXhxIgBBeGoiAjYC3JjCgABBAEG4mMKAADYCwJjCgABBACAGIABrIAlBWGoiAGpBCGoiCDYC1JjCgAAgAiAIQQFyNgIEIAYgAGpBKDYCBEEAQYCAgAE2AuiYwoAAC0EAIQJBACgC1JjCgAAiACADTQ0AQQAgACADayICNgLUmMKAAEEAQQAoAtyYwoAAIgAgA2oiCDYC3JjCgAAgCCACQQFyNgIEIAAgA0EDcjYCBCAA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QYABayIEJICAgIAAIAG9IgVC/////////weDIgZCgICAgICAgAiEIAVCAYZC/v///////w+DIAVCNIinQf8PcSIHGyIIQgGDIQlBAiEKAkACQAJAAkACQCAGUCILQQJBAyALG0EEIAVCgICAgICAgPj/AIMiBlAbIAZCgICAgICAgPj/AFEbDgUEAAECAwQLQQMhCgwDC0EEIQoMAgsgB0HNd2ohDCAJp0EBcyEKQgEhDQwBC0KAgICAgICAICAIQgGGIAhCgICAgICAgAhRIgwbIQhCAkIBIAwbIQ0gCadBAXMhCkHLd0HMdyAMGyAHaiEMCyAEIAw7AXggBCANNwNwIARCATcDaCAEIAg3A2AgBCAKOgB6AkACQAJAAkACQAJAAkAgCkH/AXFBAUsNACADQf//A3EhCiAEQSBqIARB4ABqIARBD2pBERCCgYCAAEGf+MCAAEEBIAVCAFMiDBshC0Gf+MCAAEGg+MCAACAMGyEMIAVCP4inIQMgBCgCIEUNASAEIAQoAig2AlggBCAEKQIgNwNQDAILIApBfmoiC0H/AXFFDQJBASEKQZ/4wIAAQaD4wIAAIAVCAFMiDBtBn/jAgABBASAMGyACGyEMQQEgBUI/iKcgAhshAiALQf8BcUECRw0DIARBAjsBICADQf//A3ENBEEBIQogBEEBNgIoIARBp/jAgAA2AiQgBEEgaiELDAULIARB0ABqIARB4ABqIARBD2pBERCDgYCAAAsgDCALIAIbIQxBASADIAIbIQIgBCAEKAJQIAQoAlQgBC8BWCAKIARBIGpBBBD/gICAACAEKAIEIQogBCgCACELDAMLIARBAzYCKCAEQaH4wIAANgIkIARBAjsBIEEBIQwgBEEgaiELQQAhAkEBIQoMAgsgBEEDNgIoIARBpPjAgAA2AiQgBEECOwEgIARBIGohCwwBCyAEQQE2AjAgBEEAOwEsQQIhCiAEQQI2AiggBEGo+MCAADYCJCAEQSBqIQsLIAQgCjYCXCAEIAs2AlggBCACNgJUIAQgDDYCUCAAIARB0ABqEICBgIAAIQogBEGAAWokgICAgAAgCgvrBwcBfwJ+AX8CfgN/AX4DfyOAgICAAEGgAWsiBCSAgICAACABvSIFQv////////8HgyIGQoCAgICAgIAIhCAFQgGGQv7///////8PgyAFQjSIp0H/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QQhqIANqQQhqQQAgA2sQnoGAgAAhBAwBCyADKAIAIQRBACEDA0AgAkEIaiADakEHaiAEQQ9xLQDykcKAADoAACADQX9qIQMgBEEEdiIEDQALIAFBAUHwkcKAAEECIAJBCGogA2pBCGpBACADaxCegYCAACEECyACQRBqJICAgIAAIAQLwgEBBX8jgICAgABBEGsiAiSAgICAAEEBIQMCQCABKAIAIgRBJyABKAIEIgUoAhAiARGDgICAAICAgIAADQBBASEDIAIgACgCAEEBQQAQj4GAgAACQAJAIAItAA0iAEGBAUkNACAEIAIoAgAgARGDgICAAICAgIAARQ0BDAILIAQgAiACLQAMIgZqIAAgBmsgBSgCDBGCgICAAICAgIAADQELIARBJyABEYOAgIAAgICAgAAhAwsgAkEQaiSAgICAACADCxMAQfj7wIAAQSsgABD8gICAAAALPAEBfyOAgICAAEEQayIBJICAgIAAIAFBrYCAgACtQiCGIAFBD2qthDcDAEHlhMCAACABIAAQioGAgAAACxIAIAFBq5LCgABBGBCjgYCAAAs8AQF/I4CAgIAAQRBrIgEkgICAgAAgAUGugICAAK1CIIYgAUEPaq2ENwMAQeWEwIAAIAEgABCKgYCAAAALEgAgAUGLksKAAEEgEKOBgIAAC0oBAX8jgICAgABBEGsiAySAgICAACADIAE2AgQgAyAANgIAIANBqoCAgACtQiCGIAOthDcDCEHlhMCAACADQQhqIAIQioGAgAAAC24BAX8jgICAgABBIGsiBSSAgICAACAFIAE2AgQgBSAANgIAIAUgAzYCDCAFIAI2AgggBUGogICAAK1CIIYgBUEIaq2ENwMYIAVBqoCAgACtQiCGIAWthDcDEEHchMCAACAFQRBqIAQQioGAgAAACxwAIAAoAgAgASAAKAIEKAIMEYOAgIAAgICAgAALHAAgASgCACABKAIEIAAoAgAgACgCBBCJgYCAAAumAgEFfwJAAkACQAJAIAJBA2pBfHEiBCACRw0AIANBeGohBUEAIQQMAQsgBCACayIEIAMgBCADSRshBAJAIANFDQBBACEGIAFB/wFxIQdBASEIA0AgAiAGai0AACAHRg0EIAQgBkEBaiIGRw0ACwsgBCADQXhqIgVLDQELIAFB/wFxQYGChAhsIQYDQEGAgoQIIAIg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YnV0IHRoZSBpbmRleCBpcyDAABFzdGFydCBieXRlIGluZGV4IMAnIGlzIG91dCBvZiBib3VuZHMgZm9yIHN0cmluZyBvZiBsZW5ndGggwAAPZW5kIGJ5dGUgaW5kZXggwCcgaXMgb3V0IG9mIGJvdW5kcyBmb3Igc3RyaW5nIG9mIGxlbmd0aCDAABJyYW5nZSBzdGFydCBpbmRleCDAIiBvdXQgb2YgcmFuZ2UgZm9yIHNsaWNlIG9mIGxlbmd0aCDAABByYW5nZSBlbmQgaW5kZXggwCIgb3V0IG9mIHJhbmdlIGZvciBzbGljZSBvZiBsZW5ndGggwAAkbWluID4gbWF4LCBvciBlaXRoZXIgd2FzIE5hTi4gbWluID0gwAgsIG1heCA9IMAAEGFzc2VydGlvbiBgbGVmdCDAFyByaWdodGAgZmFpbGVkCiAgbGVmdDogwAkKIHJpZ2h0OiDAABBhc3NlcnRpb24gYGxlZnQgwBAgcmlnaHRgIGZhaWxlZDogwAkKICBsZWZ0OiDACQogcmlnaHQ6IMAASGNhbm5vdCBhY2Nlc3MgYSBUaHJlYWQgTG9jYWwgU3RvcmFnZSB2YWx1ZSBkdXJpbmcgb3IgYWZ0ZXIgZGVzdHJ1Y3Rpb246IMAAwAI6IMAAwAEKwAAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZmx0MmRlYy9zdHJhdGVneS9ncmlzdS5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL3NsaWNlL3NvcnQvc2hhcmVkL3NtYWxsc29ydC5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL3NsaWNlL3NvcnQvc3RhYmxlL3F1aWNrc29ydC5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2FsbG9jL3NyYy9mbXQucnMAL3J1c3RjLzIwZGRkMDE3MTZhODdjMGZjZjA2YWU0NzUyZDg1YTRhYmMxNWJjZGYvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2RpeV9mbG9hdC5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L3N0ZC9zcmMvc3lzL3N5bmMvcndsb2NrL25vX3RocmVhZHMucnMAL3J1c3RjLzIwZGRkMDE3MTZhODdjMGZjZjA2YWU0NzUyZDg1YTRhYmMxNWJjZGYvbGlicmFyeS9hbGxvYy9zcmMvc3RyLnJzAC9ydXN0Yy8yMGRkZDAxNzE2YTg3YzBmY2YwNmFlNDc1MmQ4NWE0YWJjMTViY2RmL2xpYnJhcnkvY29yZS9zcmMvbnVtL2ltcC9kZWMyZmx0L2RlY2ltYWxfc2VxLnJzAC9ydXN0Yy8yMGRkZDAxNzE2YTg3YzBmY2YwNmFlNDc1MmQ4NWE0YWJjMTViY2RmL2xpYnJhcnkvY29yZS9zcmMvc3RyL3BhdHRlcm4ucnMAL3J1c3RjLzIwZGRkMDE3MTZhODdjMGZjZjA2YWU0NzUyZDg1YTRhYmMxNWJjZGYvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2ZsdDJkZWMvc3RyYXRlZ3kvZHJhZ29uLnJzAC9ydXN0Yy8yMGRkZDAxNzE2YTg3YzBmY2YwNmFlNDc1MmQ4NWE0YWJjMTViY2RmL2xpYnJhcnkvY29yZS9zcmMvbnVtL2ltcC9iaWdudW0ucnMAL3J1c3RjLzIwZGRkMDE3MTZhODdjMGZjZjA2YWU0NzUyZDg1YTRhYmMxNWJjZGYvbGlicmFyeS9zdGQvc3JjL3RocmVhZC9sb2NhbC5ycwBibG9ja2luZy5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZGVjMmZsdC9wYXJzZS5ycwBjb3JlLnJzAC9ydXN0Yy8yMGRkZDAxNzE2YTg3YzBmY2YwNmFlNDc1MmQ4NWE0YWJjMTViY2RmL2xpYnJhcnkvY29yZS9zcmMvc3RyL21vZC5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2FsbG9jL3NyYy9yYXdfdmVjL21vZC5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZmx0MmRlYy9tb2QucnMAL2NhcmdvL3JlZ2lzdHJ5LzI1Y2RkNTdmYWU5ZjA0NjIvZGxtYWxsb2MtMC4yLjE0L3NyYy9kbG1hbGxvYy5ycwAvcnVzdGMvMjBkZGQwMTcxNmE4N2MwZmNmMDZhZTQ3NTJkODVhNGFiYzE1YmNkZi9saWJyYXJ5L2NvcmUvc3JjL3VuaWNvZGUvdW5pY29kZV9kYXRhLnJzAC9ydXN0Yy8yMGRkZDAxNzE2YTg3YzBmY2YwNmFlNDc1MmQ4NWE0YWJjMTViY2RmL2xpYnJhcnkvY29yZS9zcmMvbnVtL2Y2NC5ycwARc3RhcnQgYnl0ZSBpbmRleCDAJiBpcyBub3QgYSBjaGFyIGJvdW5kYXJ5OyBpdCBpcyBpbnNpZGUgwAggKGJ5dGVzIMALIG9mIHN0cmluZykAD2VuZCBieXRlIGluZGV4IMAmIGlzIG5vdCBhIGNoYXIgYm91bmRhcnk7IGl0IGlzIGluc2lkZSDACCAoYnl0ZXMgwAsgb2Ygc3RyaW5nKQABIMABIAAwBRAATwAAAEEGAAAUAAAA7QYQAAcAAABIAAAALgAAAO0GEAAHAAAASAAAADEAAADtBhAABwAAAEgAAABdAAAA7QYQAAcAAABIAAAAYAAAACBTw6JuIHbDtSB04burIHRyw6puIGNhb3xrfDB8Mi41fHRvw6BuIGPhuqNuaCBzw6JuIHbDtTt2w7UgxJHGsOG7nW5nO3PDom4gdsO1O3PDom4gdOG6rXA7Y291cnR5YXJkO2Rvam87xJHhu6luZyBjaOG7nTtraWFuIMSR4bupbmcKTmjDrG4gdOG7qyBzYXUgdmFpfGt8Mi41fDQuNXxxdWF5IGzGsG5nO3NhdSBsxrBuZztxdWEgdmFpO25ow6xuIHF1YW5oO3F1YW4gc8OhdDtiZWhpbmQ7b3ZlciB0aGUgc2hvdWxkZXIKR8awxqFuZyBt4bq3dCBi4bqldCBuZ+G7nXxrfDQuNXw2LjV8YuG6pXQgbmfhu507bmfhuqFjIG5oacOqbjtuZ+G6qW5nIMSR4bqndTtnaeG6rXQgbcOsbmg7bmdoZSB0aOG6pXk7c3VycHJpc2VkO3N0YXJ0bGVkO25ow6xuIGzDqm4Kw4FuaCBt4bqvdCB04bqtcCB0cnVuZ3xrfDYuNXw4LjV8w6FuaCBt4bqvdDvEkcO0aSBt4bqvdDtt4bufIG3huq90O3Ry4burbmcgbeG6r3Q7bmhlbyBt4bqvdDtuaMOtdSBtw6B5O3F1eeG6v3QgdMOibTtuaMOsbiBjaOG6sW0gY2jhurFtO2V5ZXM7c3RhcmU7Z2F6ZQpTaeG6v3QgbuG6r20gxJHhuqVtfGt8OC41fDExfG7huq9tIHRheTtu4bqvbSDEkeG6pW07YsOgbiB0YXk7c2nhur90IHRheTtzaeG6v3QgY2jhurd0O2NvIG5nw7NuO2Zpc3Q7Y2xlbmNoO3RheSBzaeG6v3QKQsaw4bubYyDEkeG6t3QgdHLhu6V8a3wxMXwxM3xixrDhu5tjIGzDqm47Ysaw4bubYyBjaMOibjtixrDhu5tjIHThu5tpO2LGsOG7m2MgduG7gTvEkeG6t3QgY2jDom47Y2jDom4gdHLGsOG7m2M7xJHhurd0IHRy4bulO2Now6JuIHRy4bulO3Rp4bq/biBsw6puO3N0ZXA7c3RlcHM7Zm9vdApN4bufIGNow6JuIHNhdXxrfDEzfDE1fGNow6JuIHNhdTtnw7N0IGNow6JuO2zDuWkgY2jDom47bMO5aSBs4bqhaTtt4bufIHRo4bq/O2hlZWw7c3RlcHMgYmFjawpMw6puIHRo4bq/IHRo4bunfGt8MTV8MTcuNXx0aOG6vyB0aOG7pzt0aOG7pyB0aOG6vztnacahIHRheTtnacahIGhhaSB0YXk7dsOgbyB0aOG6vzt2w6BvIHThuqVuO3h14buRbmcgdOG6pW47Z2nGoSBu4bqvbSDEkeG6pW07cmFpc2VzO2d1YXJkClbDsm5nIGN1bmcgdG/DoG4gdGjDom58a3wxNy41fDIwfHbDsm5nIGN1bmc7dG/DoG4gdGjDom47eG9heSBxdWFuaDt4b2F5IG3DoXk7xJHhu6luZyB04bqlbjtvcmJpdDtmdWxsIGJvZHkKVOG7qyBnxINuZyB0YXkgbMOqbiBt4bqvdHxrfDIwfDIyfGNodXnhu4NuIG7DqXQ7a2jDs2EgbeG7pWMgdGnDqnU7Z8SDbmcgdGF5O2ZvY3VzO3JhY2sgZm9jdXM7bmjhuq9tIG3hu6VjIHRpw6p1Ck5o4bqvbSBt4bqvdCBs4bqleSBoxqFpfGt8MjJ8MjR8bmjhuq9tIG3huq90O25o4bqvbSDEkcO0aSBt4bqvdDtow610IHPDonU7aMOtdCBt4buZdCBoxqFpO2zhuqV5IGjGoWk7bsOtbiB0aOG7nztjbG9zZXMgaGlzIGV5ZXM7aW5oYWxlczticmVhdGhlCkfDs2MgY2FvfGt8MjQuNXwyNnx04burIHRyw6puIGNhbztnw7NjIGNhbzt0csOqbiDEkeG6p3U7xJHhu4luaCDEkeG6p3U7b3ZlcmhlYWQ7dG9wIGRvd24KWHXhuqV0IHF1eeG7gW58a3wyNnwyOC41fHJhIMSRw7JuO3R1bmcgxJHDsm47dHVuZyBjw7ogxJHhuqVtO3R1bmcgbeG7mXQgY8O6IMSR4bqlbTvEkeG6pW0gdGjhurNuZzvEkeG6pW0gbeG6oW5oO3Z1bmcgbuG6r20gxJHhuqVtO3JhIHF1eeG7gW47eHXhuqV0IHF1eeG7gW47xJHhuqVtO3B1bmNoO3B1bmNoZXM7c3RyaWtlO3N0cmlrZXMKVGh1IHRheXxrfDI4LjV8MzAuNXx0aHUgdGF5O3LDunQgdGF5O3RodSBxdXnhu4FuO3RodSBu4bqvbSDEkeG6pW07dGh1IMSRw7JuO3JldHJhY3RzO3B1bGxzIGJhY2sKVGjhuqMgbOG7j25nfGt8MzAuNXwzM3xiw6xuaCB0xKluaDtt4buJbSBjxrDhu51pO3Ro4bqjIGzhu49uZztiw6xuaCB0w6JtO3Ro4bufIHJhO3RoxrAgZ2nDo247cmVsYXhlcztjYWxtO2V4aGFsZXMKTMO5aSBtw6F5IGvhur90IGPhuqNuaHxrfDMzLjV8MzUuOTJ8a+G6v3QgdGjDumM7a2jDqXAgbOG6oWk7aOG6oSB0YXk7YnXDtG5nIHRheTtsw7lpIHhhO3hhIGThuqduO3Lhu51pIHPDom47cHVsbCBhd2F5O2xvd2VycwpTw6JuIFbDom4gxJDDoGl8dnwwfDN8dsOibiDEkcOgaTt0b8OgbiBj4bqjbmg7cGjDrWEgdHLDqm4gc8Oibjtlc3RhYmxpc2hpbmc7bmfDtGkgxJHhu4FuCkPhu5VuZyBzw6JuIHbDtXx2fDN8Nnxj4buVbmcgc8Oibjtj4buVbmcgdsO1IMSRxrDhu51uZztjw6FuaCBj4buVbmc7Z2F0ZQpMaWEgbmdhbmcgc8Oibnx2fDZ8MTB8bGlhIG5nYW5nO25ow6xuIGto4bqvcDtxdcOpdCBxdWE7cGFuCkTDo3kgY+G7mXR8dnwxMHwxM3xow6BuaCBsYW5nO2jDoG5nIGPhu5l0O2Phu5l0IGfhu5c7Y29ycmlkb3IKVGnhur9uIHbhu4EgY+G7lW5nfHZ8MTN8MTUuNXx0aeG6v24gduG7gSBj4buVbmc7bOG7kWkgdsOgbztlbnRyYW5jZQpTw6JuIHRy4buRbmd8dnwxNS41fDE5fHnDqm4gdMSpbmg7duG6r25nIGzhurduZztzw6JuIHRy4buRbmc7YsOsbmggbWluaDtzaWxlbmNlO2VtcHR5CkfDs2Mgc8OhdCDEkeG6pXR8dnwxOXwyMnxzw6F0IMSR4bqldDtzw6F0IG7hu4FuO2xvdyBhbmdsZQpNw6FpIG5nw7NpfHZ8MjJ8MjQuNXxtw6FpIG5ow6A7bcOhaSBuZ8OzaTvEkcOobiBs4buTbmc7cm9vZgpUb8OgbiBj4bqjbmggbMO5aSB4YXx2fDI0LjV8MjguNXx0b8OgbiBzw6JuO2zDqm4gY2FvO2vhur90IGPhuqNuaDt0b8OgbiBj4bqjbmggY3Xhu5FpCll1bmEgdsOgIEtlbnpvfHl8MC4zNHwzfGhhaSBuZ8aw4budaTvEkeG7kWkgbeG6t3Q7Z+G6t3AgbmhhdTtmYWNlIHRvIGZhY2UKWXVuYSBjaMOgb3x5fDN8NS41fHl1bmE7duG6q3kgdGF5O2Now6BvO3dhdmVzClBo4bqjbiDhu6luZyBLZW56b3x5fDUuNXw3LjV8a2Vuem87bmfGsOG7nWkgxJHDoG4gw7RuZztuZ8aw4budaSB0aOG6p3kKU8awIHBo4bulIFbDom58bXwwfDIuNnxzxrAgcGjhu6U7bWFzdGVyIHl1bjt0aOG6p3kgdsOibjvDtG5nIGzDo28KVjEyfDAuNDJ8cmEgxJHDsm47dHVuZyDEkcOybjvEkeG6pW07eHXhuqV0IHF1eeG7gW47cmEgcXV54buBbjtwdW5jaDtwdW5jaGVzO3N0cmlrZTtzdHJpa2VzClYxNXwwLjMyfHRodSBxdXnhu4FuO3RodSDEkcOybjt0aOG7pyB0aOG6vzt0aOG6vyB0aOG7pzt2w6BvIHRo4bq/O2dpxqEgaGFpIHRheTtndWFyZDtyZXRyYWN0cwpBMDkzfDAuNDR8c2nhur90IHRheTtu4bqvbSB0YXk7buG6r20gxJHhuqVtO3Np4bq/dCBjaOG6t3Q7YsOgbiB0YXk7ZmlzdDtjbGVuY2gKQTA4MHwwLjY1fGLGsOG7m2MgY2jDom47xJHhurd0IHRy4bulO2Now6JuIHRy4bulO2LGsOG7m2MgbMOqbjtixrDhu5tjIHThu5tpO8SR4bq3dCBjaMOibjt0aeG6v24gbMOqbjtzdGVwO3N0ZXBzCkEwNzh8MC41NXxnw7N0IGNow6JuO2Now6JuIHNhdTtsw7lpIGNow6JuO2zDuWkgbOG6oWk7aGVlbApBMDk5fDAuMDV8dGltIMSR4bqtcDtjxINuZyB0aOG6s25nO2jhu5NpIGjhu5lwO27DrW4gdGjhu587w6FuaCBt4bqvdDtoZWFydGJlYXQKQTA1M3wwLjE2fGzGsOG7m3QgcXVhO2xhbyB04bubaTtuw6kgxJHDsm47Y2jhuqF5IHbhu6V0O2No4bqheTtydW47cnVucztkYXNoCkExMzB8MC4wMXxiw6xuaCBtaW5oO2NoaW0gaMOzdDtideG7lWkgc8Ohbmc7YmlyZHMKQTEyM3wwLjAxfGdpw7M7c8OibiB2w7U7dsO1IMSRxrDhu51uZzt2w6JuIMSRw6BpO3dpbmQ7Y291cnR5YXJkCkExMjR8MC4wMXxtxrBhO3JhaW4KQTA3MnwwLjF8c+G6pW07dGh1bmRlcgpBMDkwfDAuMXxyxqFpIHTDumkKQTA5MXwwLjF8Z8O1IGPhu61hO2tub2NrCkEwODZ8MC4yfMSRw7NuZyBj4butYTtkb29yIGNsb3NlcwpWMTZ8MC4yfHRp4bq/bmcgc8O6bmc7buG7lSBzw7puZzti4bqvbiBzw7puZztndW5zaG90ClYwOXwwLjR8xJHDoSB4b2F5O2PDuiDEkcOhO2tpY2sKVjExfDAuNHxuZ8OjO3F14bqtdCBuZ8OjO2ZhbGxzCkQxNXwwLjAyfGJvbSByxqFpO2JvbWIKRDIxfDAuMDV8buG7lSBuw7ppO27hu5UgdHVuZyB2w6FjaCBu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AQEFAQI4BwIOGAkHAQcBBwEHAQcBBwEHAQcBfgIEHBoBWQzWGlABVgJnBSsBXgFWCTABAAM3CQAUuAjeBAEOPAMKBjgIRggMBnQLHgNOAQsEIQE3CQ4CCgJnGBwKBgIGAgYJBwEHAT4CfgIKBgAMFwQxBAACaiYHDAUFGgEFAQEBAgECAQAgKgYzARMBBAQFAYcCAQG+AwYCBgIGAgMDBwEHCgUCDAEaARMBAgEPAg4iewUDBC0DWAENAwEvLoIdAzEPHAQkCR4FKwUeASUEDiqeAgoGJAQkBCgINAsMAQ8BBwECAQsBDwEHAQIDNAwACRYKCBgGASoBDkAGAgEBLAECAwECFwFICAkwEwECBSEDGwUbJjgEFAIyAQIFCAEDAR0CAwQKBwkHQCAnBAwJNgMdAhsFGgcEDAdQSTczDTMHLggKBiYDHQgC0B8BKgEDAgIQBgEmATgIKhYaJhwUFwlOBCQJRAoBAhkHCgY1ARIIJwlgARQLEgEvPgcBAQEEAQ8BCwY7BQoGBAEIAgICFgEHAQIBBQEKAgICAwIBBgEFBwIHAwULCgEBAgEBJgEKAQECAQEEAQoBAggCHVwBBR5ICAqmNgImIkULCgYNEzoGCgYUHBsCDwQXuTxkUwwIAgECCAECAR4BAgIMCQpGCAIuAgsbSAhTDUkHC1UIWCIOCgYJAS0BDgodAyACFgEOSQcBAgEsAwEBAgEJCAoGBgECASUBAgEGBwoGLAQKBgLuGQcRASkDHVUBDzINAGYADAAAYw0ACgAFAAA6AAAHHwEKBFEBCgYeAgYKRgoKAQcBFQUTADrGWwUZAhksSwQ5BxFABQsHCQAkIl9zDQAOMwAEAQcBAgEACQEdAwIBDgUHAABrBQ0DCQcKAggA/QMABhcBAwghAi4CFwl0PPYKAAoyPhQMFAxXCRmHVQFHAQICAQICAgQBDAEBAQcBQQEEAggBBwEcAQQBBQEBAwcBAAEAAgAPBQEPUB0Agg4HNjoBEQIHAQIBBQU+IQFwLQMOAgoEAgAfEToFAQAq1isEAcAfARYIAuAHAQQBAgEPAcUCEClMBAoEAgBETD3CBAEbAQIBAQIBAQoBBAEBAQEGAQQBAQEBAQEDAQIBAQIBAQEBAQEBAQEBAgEBAgQBBwEEAQQBAQEKAREFAwEFARE0AgAsBGQMDwIPAQ8BJQqvNx0NLAQJBwIOBpoAAhEDDQPcBAwEHAQ4CAoGKAgeAgwEAg4JJwAIDgINA0cBAQMSAQ0DDAWTAWcAACAAAQACAA8AAAAAAAUAAAAAAKgBBAEBAQQBAgIAwAQCBAEJAgEB+wfOAgUBKwIELQEBAQIBAgEDKgELBgoLAQEjAQoVEAFlCAEKAQQhAQEBHhtbCzoLBAECARgYKwMsAQcCBQkpOjcBAQEECAQBAwcKAg0BDwE6AQQECAEUAhoBAgI5AQQCBAICAwMBHgIDAQsCOQEEBQECBAEUAhYGAQE6AQIBAQQIAQUECwIeAT0BDAEyAQMBNwEBAwUDAQQHAgsCHQE6AQIBBgEFAhQCHAI5AgQECAEUAh0BSAEHAwEBWgECBwsJYgECCQkBAQdJAhsBAQEBATcOAQUBAgULASQJAWYEAQYBAgICGQIEAxAEDQECAgYBDwFeAQADAAMdAh4CHgJAAgEHCAECCwMBBQEtBTMBQQIiAXYDBAIJAQYD2wICAToBAQcBAQEBAggGCgIBJwEIQQ8EMAEBBQEBBQEoCQwCIAQCAgEDOAEBAgMBAQM6CAICQAZSAwENAQcEAQYBAwIyPw0BImUAAQEDCwMNAw0DDQIMBQgCCgECAQIFMQUBCgEBDQEPETAhAAJxA30BDwFgIC8BAAEkBAMFBQFdBl0DAAEABgABYgQBCgEBHARQAg4iTgEXA2YEAwIIAQMBBAEZAgUBlwIaEg0BJggZCy4DMAECBAICEQEVAkIGAgICAgwBCAEjAQsBMwEBAwICBQIBARsBDgIFAgEBZAUJA3kBAgEEAQABkxEAEAMBDBAiAQIBqQEHAQYBCwEjAQEBLwEtAkMBFQMAAeIBlQUABgEqAQ4AAwECBQQoAwQBpQIABCYBGgUBAQACGAEDByAQRgsxBHsBNg8pAQICCgMxBAICAgEEAQoBMgMkBQEIPgEMAjQJCgQCAV8DAgEBAgYBAgGdAQMIFQI5AgMBJQcDBUYGDQEBAQEBDgJVCAIDAQEXAVQGAQEEAgEC7gQGAgECGwJVCAIBAQJqAQEBAgYBAWUBAQECBAEFAAkBAgACAQEEAZAEAgIEASAKKAYCBAgBCQYCAy4NAQLGAQEDAQHJBwEGAQFSFgIHAQIBAnoGAwEBAgEHAQFIAgMBAQFBARYBAAILAjQFBQEBARcBABEGDwAMAwMABTsHCQQAAygCAAE/EUACAQINAgAEAQcBAgACAQQALgIXAAI+AwkQAgceBJQDFgIANwQyCAEOARYFAQ8AOgERAgcBAgEFBT4hAaAOAAE9BAAF/gLzAQIBBwIFAQkBAAdtCAAFAAEeYIDwAABwAAcALQEBAQIBAgEDRgswFRABZQcCBgICAQQjAR4bWws6CQkBGAQBCQEDAQUrAzsJKhgBIDcBAQEECAQBAwcKAh0BOgEBAQIECAEJAQoCGgECAjkBBAIEAgIDAwEeAgMBCwI5AQQFAQIEARQCFgYBAToBAQIBBAgBBQUKAh4BOwEBAQwBCQEoAQMBNwEBAwUDAQQHAgsCHQE6AQICAQEDAwEEBwILAhwCOQIBAQIECAEJAQoCHQFIAQQBAgMBAQgBUQECBwwIYgECCQsHSQIbAQEBAQE3DgEFAQIFCwEkCQFmBAEGAQICAhkCBAMQBA0BAgIGAQ8BAAMABBwDHQIeAkACAQcIAQILCQEtAwEBdQIiAXYDBAIJAQYD2wICAToBAQcBAQEBAggGCgIBMEEPBDAKBAMmCQwCIAQCBjgBAQIDAQEFOAgCApgDAQ0BBwQBBgEDAsZAAAHDIQADjQFgIAAGaQIABAEKIAJQAgABAwEEARkCBQGXAhoSDQEmCBkLAQEsAzABAgQCAgIBJAFDBgICAgIMAQgBLwEzAQEDAgIFAgEBKgIIAe4BAgEEAQABABAQEAACAAHiAZUFAAMBAgUEKAMEAaUCAARBBQACHgUgEEYLMQR7ATYPKQECAgoDMQQCAgcBPQMkBQEIPgEMAjQJAQEIBAIBXwMCBAYBAgGdAQMIFQI5AgEBAQEMAQkBDgcDBUMBAgYBAQIBAQMEAwEBDgJVCAIDAQEXAVEBAgYBAQIBAQIBAusBAgQGAgECGwJVCAIBAQJqAQEBAghlAQEBAgQBBQAJAQL1AQoEBAGQBAICBAEgCigGAgQIAQkGAgMuDQECxgEBAwEByQcBBgEBUhYCBwECAQJ6BgMBAQIBBwEBSAIDAQEBWAEAAgsCNAUFAxcBAAEGDwAMAwMABTsHAAE/BFEBCwIAAgAuAhcAAjwFAwYICAIHHgSUAwsDCAICASACADcEMggBDgEWBQEPAAcBEQIHAQIBBWQBoAcAAT0EAAT+AvMBAgEHAgUBAAdtBwBggPAAsgIFAQIDAAqGCsYKAAp2CgQGbAp2CnYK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AwcCBQIJAAIJCAQGAQkBBAAGAgUBCAYCBgQFAQQJAgMACQUHAAMBAgUJAwEDAgIFBwQGAQUEBwgFAQUGAgUEBgUGBgECCAcDAAcHAwkCBQcIAQIFAgMCCAMABgQDBgUDCAYJBgIICQAGAgUBAQYEAQUDAgEIAgYJAwQIAQQEBQMBAgUFCAIABwYGAAkBAwQGBwQABwICBgUGAgUCCQEAAwgDAAQFBgcDAwcAAwYBAwIIAQIFAQQFBQEJAQUCAggDBgYIBQEIAAYGBAAGAgUHAgcFCQUHBgEEAQgDBAIFCQADAwIAAwECBQMGAwcJBwgIAAcACQEHAQIJBQEGBgABBQYCBQEIAQgJCAkEAAMFBAUIBQYEBwUIAwAABwgBAgUJAAkECQQHAAEHBwIJAggCAwcJAQUAAwkABgIFBAUEBwQHAwUACAgGBAYEAQEICQUHBQEJBQMBAgUCAgcDBwMGBwUEBAMCAwIABQkEBwgHBQkHBgUGAgUBAQMGCAYIAwcHAgEGAQYAAgkHAwkDBwkICAIIAQIFBQYIBAMEAQgIBgAIAAgAAQQIBgkGCAkJBAEEAAYCBQIIBAIBBwAJBAMABAAEAAAHBAMECAQECQcABwADAQIFAQQCAQAIBQQHAQUCAAIAAAMHAQcEAgIECAUDBQEFBgIFBwEABQQCBwMFBwYAAQAAAQgFCAcBAQIEAgYHBQcIAQIFAwUFAgcBAwYHCAgAAAUAAAkCCQMFBQYCAQMDBwgJAAYCBQEHBwYDBQYIAwkEAAACBQAEBgQGBwcIAQAGBggJBAUDAQIFCAgIAQcIBAEJBwAAAQIFAgMCAwMICQAFAwMEBAcCBgUGAgUEBAQACAkCAAkIBQAABgIGAQYBBgkEBQIGBgcCAwYDAggBAgUCAgIABAQGAAQJAgUAAwEDAAgACAQHAgYDAwMGAQgBBgQABgIFAQEBAAICAwACBAYCBQEFBgUEAAQCAwYDAQYGCAAJAAgCAAMBAgUFBQUBAQEFAQIDAQIFBwgCBwACAQEIAQUIAwQABAUEAQABBQYCBQIHBwUFBQcFBgEFBgIICQEDBQEABQkABwkBBwACAgcABQAHCAECBQEDCAcHBwgHCAAHCAEEBAUGBwUFAgkFAwkFCAUBAQMFAgUDCQAGAgUGCQMICAkDCQADCQAHAgIIAwcHBgQHBgkHCQIFBQYHBgIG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'),x=>x.charCodeAt(0))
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
