import {render,moves} from './rig.mjs'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],page=$('#page'),modal=$('dialog')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const ic={
sound:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3h3M20 16a3 3 0 1 1-3-3h3M9 9l11-2',
cut:'M8 8L21 21M8 16L21 3M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
people:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.6 3.6 0 1 1-7.2 0A3.6 3.6 0 1 1 12 7M16 4a3.5 3.5 0 0 1 0 7m2 4q4 1 4 6',
sets:'M2 19 10 5l5 8 3-5 5 11zM7 11l3 2 2-3M17 4h.01',
films:'M3 9v10q0 2 2 2h14q2 0 2-2V9zM3 9 2 5l18-3 1 4zM7 4l3 4m3-5 3 4',
scripts:'M5 2h10l5 5v14H5zM14 2v6h6M9 12h7M9 16h6',
thumbs:'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M16 8a1.4 1.4 0 1 1-2.8 0A1.4 1.4 0 1 1 16 8',
channels:'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v10H2zM2 10h20',
fav:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z',
archived:'M2 4h20v5H2zM4 9v12h16V9M10 13h4',
ai:'M10 4Q9 13 2 14q7 1 8 9 1-8 8-9-7-1-8-10M19 1v7M15.5 4.5h7',
jobs:'M3 5h2m4 0h12M3 12h2m4 0h7M3 19h2m4 0h5M17 18l2 2 4-5',
plus:'M12 5v14M5 12h14',close:'M5 5l14 14M19 5 5 19',chev:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',swap:'m8 9 4-4 4 4m-8 6 4 4 4-4',
sort:'M4 6h14M4 12h10M4 18h6M20 10v10l-3-3m3 3 3-3',
refresh:'M20 8A9 9 0 0 0 4 7l-1 3m0-6v6h6M4 16a9 9 0 0 0 16 1l1-3m0 6v-6h-6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
more:'M4 12h.05M12 12h.05M20 12h.05',play:'M7 4v16l13-8z',menu:'M3 5h18M3 12h18M3 19h18',save:'M4 16v5h16v-5M12 2v13m-5-5 5 5 5-5',upload:'M4 16v5h16v-5M12 15V2M7 7l5-5 5 5',blender:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
publish:'M3 4h18v16H3zM9 8v8l7-4z'}
ic.models=ic.blender
ic.pending=ic.scripts
const I=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path '+(k==='more'?'style="stroke-width:3.7"':'')+' d="'+ic[k]+'"/></svg>'
const label={cut:'Dựng video & âm thanh',pending:'Chưa làm video',models:'Model 3D',people:'Nhân vật',sets:'Bối cảnh',scripts:'Kịch bản',films:'Video',thumbs:'Thumbnail',publish:'Nội dung đăng',fav:'Yêu thích',archived:'Lưu trữ',channels:'Thư mục kênh',ai:'AI & Blender',jobs:'Tác vụ nền'}
let channel=localStorage.channel||'If Kungfu',tab=localStorage.tab||'people',data=[],pending=[],sys={},q='',group='',state='',sort='',view=localStorage.view||'grid',toastTimer,serial=0
const get=id=>(tab==='pending'&&pending.find(x=>x.id===id))||data.find(x=>x.id===id)||pending.find(x=>x.id===id),tools={claude:'Claude',agy:'Agy',codex:'Codex',blender:'Blender'},states=['Sẵn sàng','Bản nháp','Đang làm','Chờ duyệt','Đã duyệt','Đã đăng']
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').className='show';toastTimer=setTimeout(()=>$('#toast').className='',2800)}
function fail(e){if(modal.open)$('#error').textContent=e.message||String(e);else toast(e.message||e)}
window.addEventListener('unhandledrejection',e=>fail(e.reason))
async function api(path,body,ownerChannel){
 const id=new URL(path,location.origin).searchParams.get('id')
 const owner=ownerChannel||(id&&get(id)?.channel)||channel
 const r=await fetch(path+(path.includes('?')?'&':'?')+'channel='+encodeURIComponent(owner),body===undefined?{}:{method:'POST',headers:{'X-Studio':'1'},body:body instanceof File?body:JSON.stringify(body)})
 const v=await r.json();if(!r.ok)throw Error(v);return v
}
const btn=(action,text,icon='',cls='btn',id='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" data-id="'+esc(id)+'" title="'+esc(text||label[action]||action)+'">'+(icon?I(icon):'')+esc(text)+'</button>'
const opt=(a,v)=>a.map(k=>'<option '+(k===v?'selected':'')+'>'+esc(k)+'</option>').join('')
const field=(k,n,v='',rows=0)=>'<label class="field">'+esc(n)+(rows?'<textarea id="'+k+'" rows="'+rows+'">'+esc(v)+'</textarea>':'<input id="'+k+'" value="'+esc(v)+'">')+'</label>'
let current
function dispose(){current?.dispose();current=null}
function dialog(title,content,full=false,foot=''){
 dispose()
 modal.className=full?'full':''
 modal.innerHTML='<div class="dh between"><h2 class="ell">'+esc(title)+'</h2>'+btn('close','','close','square')+'</div>'+content+'<div class="error" id="error"></div>'+(foot?'<div class="foot between">'+foot+'</div>':'')
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
modal.onclose=()=>{dispose();modal.innerHTML=''}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
const types=()=>tab==='publish'?'films':tab
const libraryTabs=['people','models','sets','pending']
const scopes=Object.fromEntries(libraryTabs.map(t=>[t,{source:'',folder:''}]))
function originOf(x){
 return x.type==='models'?x.group:x.origin||x.channel
}
function folderOf(x){
 const p=x.path.replace(/^\.\.\/\.\.\/\.\.\/channels\/Channel Cartoon\/[^/]+\//,'').replace(/^\.\.\/\.\.\/channels\/[^/]+\//,'').replace(/^\.\.\/[^/]+\//,'').replace(/^\.\.\/\.\.\//,'')
 if(p.includes('studio-web/uploads/'))return 'studio-web/uploads/'+x.type
 if(p.includes('studio-web/jobs/'))return 'studio-web/jobs'
 return p.split('/').slice(0,-1).join('/')||'.'
}
function inScope(x){
 const f=scopes[tab]
 if(!f)return true
 const dir=folderOf(x)
 return (!f.source||originOf(x)===f.source)&&(!f.folder||dir===f.folder||dir.startsWith(f.folder+'/'))
}
function scopeControls(items){
 const f=scopes[tab],sources=new Map(),folders=new Map()
 for(const x of items){
  const n=originOf(x)
  sources.set(n,(sources.get(n)||0)+1)
 }
 if(!sources.has(f.source))f.source=f.folder=''
 for(const x of items){
  if(f.source&&originOf(x)!==f.source)continue
  const parts=folderOf(x).split('/')
  parts.forEach((_,i)=>{
   const d=parts.slice(0,i+1).join('/')
   folders.set(d,(folders.get(d)||0)+1)
  })
 }
 if(!folders.has(f.folder))f.folder=''
 const choices=(m,val)=>'<option value="">All</option>'+[...m].sort(([a],[b])=>a.localeCompare(b,'vi',{numeric:true})).map(([n,c])=>'<option value="'+esc(n)+'" '+(n===val?'selected':'')+'>'+esc(n)+' ('+c+')</option>').join('')
 const row='<div class="scopes">'+btn('allSources','All','grid','btn '+(!f.source&&!f.folder?'primary':''))+
 '<label>'+I('channels')+'Kênh<select id="sourceChannel" aria-label="Kênh nguồn">'+choices(sources,f.source)+'</select></label>'+
 '<label class="grow">'+I('channels')+'Thư mục<select id="sourceFolder" aria-label="Thư mục nguồn" title="'+esc(f.folder||'All')+'">'+choices(folders,f.folder)+'</select></label></div>'
 $('.tools').insertAdjacentHTML('afterend',row)
 $('#sourceChannel').onchange=e=>{f.source=e.target.value;f.folder='';group='';draw()}
 $('#sourceFolder').onchange=e=>{f.folder=e.target.value;group='';draw()}
}
function toonActor(x){return x.type==='models'&&x.version?.startsWith('Toon · ')}
function groupOf(x){return toonActor(x)?x.version:x.type==='models'?x.kind:x.group}
function magicVersions(){
 return data.filter(x=>toonActor(x)&&!x.archived&&x.path.includes('/magic-toon-v')).sort((a,b)=>b.path.localeCompare(a.path,'vi',{numeric:true}))
}
function entries(t){
 if(t==='pending')return pending
 if(t==='people'||t==='models'){
  const older=new Set(magicVersions().slice(1))
  return data.filter(x=>!x.archived&&!older.has(x)&&(x.type===t||t==='people'&&toonActor(x)))
 }
 return data.filter(x=>t==='archived'?x.archived:!x.archived&&(t==='fav'?x.fav:(x.type===(t==='publish'?'films':t)||t==='people'&&toonActor(x))))
}
const running=()=>sys.jobs.filter(x=>x.channel===channel&&['running','queued'].includes(x.state)).length
function brand(k){return '<span class="brand" title="'+tools[k]+' · '+(sys.tools[k]?'Đã tìm thấy':'Chưa cài')+'" style="color:'+({claude:'#d1764d',agy:'#3973d5',codex:'#28282a',blender:'#ea8529'})[k]+'">'+({claude:'✳',agy:'Λ',codex:'⌘',blender:I('blender')})[k]+'<i class="dot '+(sys.tools[k]?'':'off')+'"></i></span>'}
function sidebar(){
 let nav=(...keys)=>keys.map(k=>'<button class="nav '+(tab===k?'on':'')+'" data-act="nav" data-id="'+k+'">'+I(k)+label[k]+'<span class="num">'+(k==='jobs'?running()||'':k==='channels'?sys.channels.length:['ai','publish','cut'].includes(k)?'':entries(k).length)+'</span></button>').join('')
 $('aside').innerHTML='<div class="logo"><svg viewBox="0 0 40 40" width="34"><rect x="1" y="1" width="38" height="38" rx="11" fill="#d84b36"/><path d="M10 29V11h21l-4 6H16v3h10l-4 6h-6v3Z" fill="white"/></svg>Frame Studio</div><button class="channel" data-act="nav" data-id="channels"><span class="stamp">'+esc(channel.slice(0,2).toUpperCase())+'</span><span class="grow"><strong class="ell">'+esc(channel)+'</strong><small>Kênh hiện tại</small></span>'+I('swap')+'</button><div class="label">Thư viện</div>'+nav('people','models','sets','scripts','pending','films','thumbs','publish','cut')+'<div class="label">Quản lý</div>'+nav('channels','fav','archived','jobs')+'<div class="connection"><div class="connbox"><button data-act="nav" data-id="ai">'+I('ai')+'AI & Blender<span class="grow"></span>'+I('chev')+'</button><div class="row">'+Object.keys(tools).map(k=>'<button data-act="tool" data-id="'+k+'">'+brand(k)+'</button>').join('')+'</div></div></div>'
 $('header').innerHTML='<div class="row crumb">'+btn('menu','','menu','square menu')+I('channels')+'<span>'+esc(channel)+'</span>'+I('chev')+'<strong>'+label[tab]+'</strong></div><div class="row">'+btn('scan','Quét lại','refresh','hideMobile')+btn('folder','','channels','square')+'<div class="divider"></div><span class="avatar">FS</span></div>'
 $('header [data-act=folder]').title='Mở thư mục kênh trong Finder'
}
async function load(scan=false){
 let n=++serial
 page.innerHTML='<div class="empty">Đang đọc thư viện…</div>'
 let a=await api('/api?library=all&pending=1'+(scan?'&scan=1':''));if(n!==serial)return
 data=a.library;pending=a.pending;draw();if(scan)toast('Đã cập nhật thư viện')
}
const bench=$('#workbench')
let editor,requestedSource='',wantAudio=false,showing='',opening=Promise.resolve()
bench.addEventListener('rail',()=>{
 if(matchMedia('(max-width:1130px)').matches)$('aside').classList.toggle('open')
 else document.body.classList.toggle('compact')
})
bench.addEventListener('channel',e=>{
 channel=localStorage.channel=showing=e.detail
 for(const k of libraryTabs)scopes[k]={source:'',folder:''}
 sidebar();load().catch(fail)
})
bench.addEventListener('exported',()=>load(true).catch(fail))
function workspace(){
 const active=tab==='cut'
 document.body.classList.toggle('editing',active)
 if(!active){
  if(!bench.hidden)editor?.suspend()
  bench.hidden=true;showing=''
  if(['#edit','#sounds'].includes(location.hash))historyReset()
  return false
 }
 if(showing===channel&&!requestedSource&&!wantAudio)return true
 const owner=showing=channel,src=requestedSource,audio=wantAudio
 requestedSource='';wantAudio=false
 window.history.replaceState(null,'','/#edit')
 bench.hidden=false
 page.replaceChildren()
 opening=opening.then(async()=>{
  editor=await import('/edit.js')
  if(tab!=='cut'||channel!==owner)return
  await editor.show(owner,src,audio)
  if(bench.hidden)editor.suspend()
 }).catch(e=>{showing='';fail(e)})
 return true
}
function go(t){tab=localStorage.tab=t;q=group=state='';sort=['films','scripts','pending','thumbs','publish'].includes(t)?'Mới nhất':'Mặc định';$('aside').classList.remove('open');draw();window.scrollTo(0,0)}
function title(action='',text='',count=null){return '<div class="title"><h1>'+label[tab]+(count==null?'':' <span class="counter" id="count">'+count+'</span>')+'</h1>'+(action?btn(action,text,action==='scan'?'refresh':'plus','btn primary'):'')+'</div>'}
function draw(){
 sidebar()
 if(workspace())return
 if(tab==='channels')return folders()
 if(tab==='ai')return ai()
 if(tab==='jobs')return showJobs()
 let x=entries(tab),k=types()
 page.innerHTML=title(['pending','models'].includes(tab)?'scan':['fav','archived'].includes(tab)?'':'add',['pending','models'].includes(tab)?'Làm mới':'Thêm '+(label[k]||'').toLowerCase(),x.length)+'<div class="tools"><div class="search">'+I('search')+'<input type="search" id="search" placeholder="Tìm kiếm '+label[k].toLowerCase()+'..." value="'+esc(q)+'"><kbd>/</kbd></div><div class="grow"></div>'+btn('filter','Bộ lọc','filter')+'<select id="sort" aria-label="Sắp xếp">'+opt(['Mặc định','Mới nhất','Tên A – Z','Tên Z – A'],sort)+'</select><div class="switch">'+['grid','list'].map(v=>btn(v,'',v,view===v?'on':'')).join('')+'</div></div><div class="filter '+(group||state?'':'hidden')+'"><select id="group"><option value="">Tất cả nhóm</option>'+opt([...new Set(x.map(a=>groupOf(a)))],group)+'</select><select id="state"><option value="">Tất cả trạng thái</option>'+opt(states,state)+'</select>'+btn('clear','Xóa lọc','close')+'</div><div id="results"></div>'
 if(libraryTabs.includes(tab))scopeControls(x)
 if(tab==='sets'&&x.some(a=>a.world))$('.title h1').insertAdjacentHTML('afterend','<a class="btn" href="/toon/Studio.html#city-block" target="_blank" rel="noopener">Toon World 360°</a>')
 if(tab==='pending'){
  const stages=['Chưa có video','Đề cương','Đã dựng một phần','Cần kiểm tra']
  const counts=x.filter(inScope)
  const buttons=['Tất cả',...stages].map(n=>{
   const count=counts.filter(a=>n==='Tất cả'||a.group===n).length
   return count||group===n?btn('modelFilter',n+' · '+count,'','btn '+((group||'Tất cả')===n?'primary':''),n):''
  }).join('')
  $('.scopes').insertAdjacentHTML('afterend','<div class="row wrap modelFilters">'+buttons+'</div><p class="queue-tip">Mỗi dự án hiện một bản ưu tiên. Mở kịch bản để đánh dấu đã có video nếu bạn lưu bản dựng ở nơi khác.</p>')
 }
 if(['people','models'].includes(tab))$('.title h1').insertAdjacentHTML('afterend',btn('characterTrash','Thùng rác','trash','btn trash-open'))
 if(['models','sets','people'].includes(tab)){
  $('.scopes').insertAdjacentHTML('afterend','<div class="row wrap modelFilters">'+['Tất cả',...new Set(x.filter(inScope).map(a=>groupOf(a)))].map(n=>btn('modelFilter',n,'','btn '+((group||'Tất cả')===n?'primary':''),n)).join('')+'</div>')
 }
 $('#search').oninput=e=>{q=e.target.value;results()}
 $('#sort').onchange=e=>{sort=e.target.value;results()}
 $('#group').onchange=e=>{group=e.target.value;draw()}
 $('#state').onchange=e=>{state=e.target.value;results()}
 results()
}
const themes=[['#e9b4a1','#fbe0bc','#a44532'],['#99bebf','#e3e7ce','#265e62'],['#d2bad5','#f3deda','#825280'],['#e2b77e','#fbeac0','#9a552c'],['#abc9d9','#e1edf1','#3b6384'],['#abbfa1','#f0edc8','#486143'],['#e1a098','#ffe2bc','#973326'],['#a7adcb','#e7deea','#4e5082']]
function land(i){
 let [sky,base,ink]=themes[i%themes.length],seed=i+11,r=()=>((seed=seed*16807%2147483647)/2147483647),z='l'+i
 let path=''
 for(let j=0;j<4;j++){
 let a='',h=r()*7
 for(let x=0;x<=400;x+=3){h=h*.86+r()*9-4.5;let y=155+j*41+Math.sin(x/48+i+j)*27+Math.sin(x/18+i*4+j)*12+h-52*Math.abs(x-200)/200
 a+=x+','+y.toFixed(1)+' '}
 path+='<polygon points="0,350 '+a+'400,350" fill="'+ink+'" opacity="'+(.15+j*.07)+'"/>'
 }
 let x=i%2?90:300
 return '<svg class="land" viewBox="0 0 400 340" preserveAspectRatio="none"><defs><linearGradient x2="0" y2="1" id="'+z+'"><stop stop-color="'+sky+'"/><stop offset=".68" stop-color="'+base+'"/></linearGradient></defs><rect width="400" height="340" fill="url(#'+z+')"/><circle cx="'+x+'" cy="110" r="53" fill="#fff7db" opacity=".73"/>'+path+'<g fill="none" stroke="'+ink+'" stroke-width="2" opacity=".66" transform="translate('+(i%2?298:60)+' 73)"><path d="M0 0q10 1 15 8 4-8 15-10M-23 19q7 0 10 5 4-6 11-6M36 17q5-1 9 4 4-5 10-6"/></g></svg>'
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
const dur=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function card(x,i){
 const k=x.type,v=x.variants?.[0]||get(x.linkedVideo)?.variants?.[0],cover=get(x.cover),n=tab==='publish'&&x.title?x.title:x.name
 let sub=x.origin?x.origin+' · '+x.group:k==='models'?x.joints+' khớp · '+x.duration.toFixed(1)+'s':x.status|| (k==='people'&&x.index!=null?'SVG  ·  '+moves.length+' động tác':k==='films'?(x.variants.length?x.variants.length+' bản dựng':'Bản nháp'):x.project||x.group)
 if(toonActor(x))sub=x.part
 if(libraryTabs.includes(k)&&!x.origin)sub=originOf(x)+' · '+sub
 if(tab==='pending')sub=x.channel+' · '+x.group+(x.version?' · v'+x.version:'')
 let art=x.world?'<img loading="lazy" src="'+x.src+'"><span class="badge3">'+I('blender')+' 3D</span>':k==='models'?'<img loading="lazy" src="'+x.src+'"><span class="badge3">'+I('blender')+' 3D</span>':k==='scripts'?I(k):k==='films'?(cover?'<img loading="lazy" src="'+cover.src+'">':v?'<img loading="lazy" src="'+v.src.replace('/file/','/poster/')+'">':I(k))+(v?'<span class="play">'+I('play')+'</span>'+(v.duration?'<span class="time">'+dur(v.duration)+'</span>':''):''):(k==='people'?land(i):'')+'<img loading="lazy" class="'+(x.preview?'bust':'')+'" src="'+(x.preview||x.src)+'">'
 return '<article tabindex="0" role="button" class="card" data-act="detail" data-id="'+x.id+'"><div class="art '+k+'">'+art+'</div>'+btn('fav','','fav','fav '+(x.fav?'on':''),x.id)+'<div class="caption between"><div class="grow"><div class="ell name">'+esc(n)+'</div><small class="ell">'+esc(sub)+'</small></div>'+btn('more','','more','more',x.id)+'</div></article>'
}
function results(){
 $('#results').classList.toggle('pending-results',tab==='pending')
 const a=entries(tab).filter(x=>inScope(x)&&norm([originOf(x),x.name,x.group,x.origin,x.kind,x.part,x.version,x.tags,x.notes,x.path,x.title,x.description,x.keywords,x.body?.outfit].join(' ')).includes(norm(q.trim()))&&(!group||groupOf(x)===group)&&(!state||state===(x.status||'Sẵn sàng')))
 if(tab==='sets'&&(!sort||sort==='Mặc định'))a.sort((x,y)=>Number(!!y.location)-Number(!!x.location))
 if(tab==='models'&&(!sort||sort==='Mặc định')){
  const order=['Kai','June','Max','Cleo','Tanner','Reyes','Walt','Okafor','Mom','Vexar','Alien','Brute','Slick','Võ sĩ','Master','Viktor','Razor','Reed','Kurogane','Girl','Buster','Boy','Stride']
  const seen=new Set(),first=[]
  a.sort((x,y)=>Number(y.version==='cast-factory-v5')-Number(x.version==='cast-factory-v5')||y.version.localeCompare(x.version,'vi',{numeric:true}))
  for(const m of a)if(!seen.has(m.name)){first.push(m);seen.add(m.name)}
  a.sort((x,y)=>Number(first.includes(y))-Number(first.includes(x))||order.indexOf(x.name)-order.indexOf(y.name))
 }
 if(['people','models'].includes(tab)&&(!sort||sort==='Mặc định')){
  const rank=x=>!toonActor(x)?2:x.version==='Toon · PantheonIF'?-1:['Toon · If Kungfu','Toon · PantheonIF'].includes(x.version)?0:1
  a.sort((x,y)=>rank(x)-rank(y)||(toonActor(x)&&toonActor(y)?x.version.localeCompare(y.version,'vi')||x.path.localeCompare(y.path,'vi',{numeric:true}):0))
 }
 if(sort==='Mới nhất')a.sort((x,y)=>y.time-x.time)
 if(sort.startsWith('Tên'))a.sort((x,y)=>x.name.localeCompare(y.name,'vi')*(sort.endsWith('A')?-1:1))
 $('#count').textContent=a.length
 $('#results').innerHTML=a.length?'<div class="'+view+(['people','models','fav','archived'].includes(tab)?'':' wide')+'">'+a.map(card).join('')+'</div>':'<div class="empty panel"><h3>'+(q||group||state||scopes[tab]?.folder||scopes[tab]?.source?'Không tìm thấy kết quả':'Danh sách đang trống')+'</h3><p class="muted">'+(q||group||state?'Thử từ khóa hoặc bộ lọc khác.':tab==='fav'?'Bấm trái tim trên thẻ để lưu vào đây.':tab==='archived'?'Các mục được lưu trữ sẽ xuất hiện ở đây.':tab==='pending'?'Chưa tìm thấy kịch bản cần dựng trong phạm vi này.':'Thêm tệp mới hoặc quét lại thư mục kênh.')+'</p>'+btn(q||group||state?'clear':'scan',q||group||state?'Xóa bộ lọc':'Quét lại','refresh')+'</div>'
}
async function tree(n,sub=''){
 const url='/tree?channel='+encodeURIComponent(n)+'&sub='+encodeURIComponent(sub),a=await api(url)
 dialog(n+(sub?' / '+sub:''),'<div class="pad stack"><div class="between">'+btn('parent','Lên một cấp','channels')+btn('finder','Mở Finder','channels')+'</div><div>'+a.map((x,i)=>x.dir?btn('dir',x.name,'channels','actionrow',i):'<div class="actionrow muted">'+I('scripts')+esc(x.name)+'</div>').join('')+'</div></div>')
 const back=$('[data-act=parent]');back.disabled=!sub
 back.onclick=()=>tree(n,sub.split('/').slice(0,-1).join('/'))
 $('[data-act=finder]').onclick=()=>api(url,{})
 $$('[data-act=dir]').forEach(b=>b.onclick=()=>tree(n,[sub,a[b.dataset.id].name].filter(Boolean).join('/')))
}
function folders(){
 page.innerHTML=title('newChannel','Tạo kênh',sys.channels.length)+'<p class="muted" style="margin-bottom:19px">Chọn Vào kênh để quản lý nội dung. Bấm biểu tượng thư mục để duyệt tệp và mở trong Finder.</p>'+'<div class="flexcards">'+sys.channels.map(n=>'<div class="panel stack '+(channel===n?'active':'')+'"><div class="between">'+I('channels')+(n===channel?'<small>Đang dùng</small>':'')+'</div><h3>'+esc(n)+'</h3><div class="row">'+btn('choose','Vào kênh','chev','btn grow',n)+btn('tree','','channels','btn',n)+'</div></div>').join('')+'</div>'
}
let detailId,history=[]
const link=(href,text,name='')=>'<a class="btn" href="'+esc(href)+'" download="'+esc(name)+'">'+I('save')+esc(text)+'</a>'
function dl(blob,name){let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function save(id,changes){
 let x=await api('/save?id='+id,changes);if(x.type==='scripts'||x.type==='films')return load();data=data.map(a=>a.id===id?x:a);draw()
}
const select=(id,options,sel)=>'<select id="'+id+'">'+options.map(([k,n])=>'<option value="'+esc(k)+'" '+(sel===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
function linked(x){
 return data.filter(y=>y.type==='films'&&(y.links?.includes(x.id)||y.cover===x.id))
}
async function detail(x){
 detailId=x.id
 let k=x.type,isFilm=k==='films',isScript=k==='scripts',animated=x.index!=null,info=await api('/text?id='+x.id)
 history=info.history
 let preview=''
 if(k==='models')preview='<div class="modelbox"><canvas id="view3d"></canvas><span id="loading">Đang tải mô hình…</span></div><div class="stack inset" id="motion3d"><div class="row"><button type="button" class="btn primary" id="player">Phát</button><input type="range" aria-label="Tua hoạt ảnh" class="grow" id="timeline3" min="0" max="1" step=".001"><small id="stamp3"></small></div><div class="between"><label class="tick"><input type="checkbox" id="joints">Hiện xương</label><select aria-label="Tốc độ" id="rate3"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div></div><small>Kéo để xoay · Cuộn để thu phóng · Kéo chuột phải để di chuyển</small><div class="between">'+btn('resetView','Đặt lại góc','refresh')+'<label class="tick"><input type="checkbox" id="wire">Lưới 3D</label></div><div class="row wrap">'+link(x.glb,'Tải GLB',x.name+'.glb')+(x.blend?btn('openModel','Mở Blender','blender','btn',x.id)+link(x.blend,'Tệp nguồn',x.path.split('/').pop()):'')+'</div>'
 else if(animated)preview='<div class="stage"><img id="pose"></div>'+select('mode',moves.map((v,i)=>[i,v]))+'<div class="between">'+btn('animate','Chạy thử','play')+'<label class="tick"><input type="checkbox" id="bones">Hiện xương</label></div><label class="field">Góc xoay<input type="range" min="-180" max="180" value="0" id="yaw"></label>'+btn('svg','Tải tư thế SVG','save')
 else if(isScript)preview=field('text','Nội dung kịch bản',info.text,18)+'<div class="between"><small id="words"></small>'+btn('export','Xuất Markdown','save')+'</div>'
 else if(isFilm){
 let variants=x.variants||[]
 preview=(variants.length?'<video controls playsinline id="movie"></video>'+select('variant',variants.map((v,i)=>[i,v.name]))+'<small id="fileinfo"></small>':'<p class="inset">Dự án chưa có video. Chọn bản dựng đã nhập bên dưới.</p>')+
 '<label class="field">Ảnh thumbnail'+select('cover',[['','Chưa chọn'],...entries('thumbs').sort((a,b)=>Number(b.project===x.project)-Number(a.project===x.project)).map(t=>[t.id,t.name])],x.cover)+'</label><img id="coverpic" class="hidden">'+
 '<details><summary>Nhân vật, bối cảnh và kịch bản</summary><div class="checklist">'+data.filter(a=>['people','models','sets','scripts'].includes(a.type)&&!a.archived).sort((a,b)=>Number(x.links?.includes(b.id))-Number(x.links?.includes(a.id))).map(a=>'<label class="tick"><input type="checkbox" class="rel" value="'+a.id+'" '+(x.links?.includes(a.id)?'checked':'')+'>'+label[a.type]+' · '+esc(a.name+(a.version?' · '+a.version:''))+'</label>').join('')+'</div></details>'
 if(x.upload)preview+='<label class="field">Bản dựng liên kết'+select('linkedVideo',[['','Chưa liên kết'],...entries('films').filter(z=>z.id!==x.id&&z.variants.length).map(z=>[z.id,z.name])],x.linkedVideo)+'</label><video id="other" controls class="hidden"></video>'
  }else if(x.world){
  const url='/toon/Studio.html'
  preview='<iframe title="Toon World 3D" class="env" src="'+url+'?embed=1#'+x.location+'"></iframe><small>Kéo để xoay · Cuộn để phóng to</small><div class="row wrap"><a class="btn" href="'+url+'#'+x.location+'" target="_blank" rel="noopener">Mở Studio 360°</a>'+link(x.glb,'Tải GLB',x.location+'.glb')+link(x.src,'Ảnh xem trước',x.location+'.jpg')+'</div>'
 }else if(x.location)preview='<iframe title="Bối cảnh 3D" src="/set.html#'+x.location+'" class="env"></iframe><small>Kéo để xoay · Cuộn để phóng to · Kéo chuột phải để di chuyển</small><div class="row wrap"><a class="btn" href="/set.html#'+x.location+'" target="_blank" rel="noopener">Toàn màn hình</a>'+link(x.src,'Ảnh xem trước',x.name+'.jpg')+'</div>'
 else preview='<img src="'+x.src+'">'+(x.blend?link(x.blend,'Tải .blend',x.name+'.blend')+btn('openModel','Mở trong Blender','blender','btn',x.id):'')
 if(k==='thumbs')preview+='<label class="field">Đặt làm ảnh bìa cho video'+select('assign',[['','Chọn video'],...entries('films').map(a=>[a.id,a.name])])+'</label>'
 if(k==='sets'&&x.origin&&!x.blend&&!x.location)preview+=link(x.src,'Tải ảnh nền',x.path.split('/').pop())
 if(!isFilm)preview+='<small>Video sử dụng</small><div class="row wrap">'+(linked(x).map(y=>btn('detail',y.name,'films','btn',y.id)).join('')||'<span class="muted">Chưa liên kết</span>')+'</div>'
 let meta=field('name',isFilm?'Tên dự án':'Tên hiển thị',x.name)+
 '<label class="field">Trạng thái<select id="status">'+opt(states,x.status||'Sẵn sàng')+'</select></label>'
 if(isScript){
  meta='<div class="inset asset-source">'+I('channels')+' '+esc(x.channel)+' / '+esc(folderOf(x))+'</div>'+
   (x.queueNote?'<p class="queue-tip">'+esc(x.queueNote)+'</p>':'')+
   '<label class="tick"><input type="checkbox" id="hasVideo" '+(x.hasVideo?'checked':'')+'>Đã có video ở nơi khác</label>'+meta
 }
 if(isFilm)meta+=field('title','Tiêu đề YouTube',x.title,2)+'<small id="len"></small>'+field('description','Mô tả',x.description,6)+field('keywords','Tags cách nhau bằng dấu phẩy',x.keywords,2)+'<div class="row wrap">'+btn('copy','Sao chép')+btn('export','Xuất nội dung','save')+'</div>'+(x.source?'<small class="ell">Nguồn · '+esc(x.source)+'</small>':'')
 if(x.origin)meta='<div class="inset"><strong>'+esc(x.origin)+' · '+esc(x.group)+'</strong><br><small>'+esc(x.location?'Cảnh 3D tương tác':x.blend?'Xem ảnh và mở cảnh gốc trong Blender':'Ảnh nền tĩnh')+'</small></div>'+meta
 if(libraryTabs.includes(k))meta='<div class="inset asset-source">'+I('channels')+' '+esc(originOf(x))+' / '+esc(folderOf(x))+'</div>'+meta
 if(toonActor(x))meta='<div class="inset"><strong>'+esc(x.version)+'</strong><br>'+esc(x.part)+' · Three.js · '+(x.bytes/1048576).toFixed(1)+' MB</div>'+meta
 else if(k==='models')meta='<div class="inset"><strong>'+esc(x.version)+'</strong> · '+esc(x.group)+'<br>'+esc(x.part)+' · '+(x.bytes/1048576).toFixed(1)+' MB<br><small>Hoạt ảnh · '+x.joints+' khớp GLB · '+(x.bones?x.bones+' xương Blender':'Chuyển từ khớp điều khiển')+'</small></div>'+meta
 if(x.body?.heightCm)meta+='<div class="inset">'+esc(x.body.heightCm+' cm · '+x.body.build)+'<br><small>'+esc(x.body.outfit)+'</small></div>'
 meta+=field('tags','Nhãn nội bộ',x.tags)+field('notes','Ghi chú',x.notes,3)
 if(isFilm||isScript)meta+='<div class="row wrap">'+btn('sendAI','Soạn cùng AI','ai')+(history.length?select('history',[['','Phiên bản trước'],...history.map((a,i)=>[i,new Date(a.time).toLocaleString('vi')])]):'')+'</div>'
 if(isFilm&&x.variants?.length)meta+=btn('editVideo','Dựng video','films','btn',x.id)
 if(canTrash(x))meta+=btn('askTrash',trashLabel(x),'trash','btn trash-action',x.id)
 meta+='<small style="overflow-wrap:anywhere">'+esc(x.path)+'</small>'
 dialog(label[k]+' · '+x.name,'<div class="split"><div><div class="left stack">'+preview+'</div></div><div class="pad stack pane">'+meta+'</div></div>',true,btn('reveal','Finder','channels','btn',x.id)+'<div class="row">'+btn('close','Đóng')+btn('save','Lưu thay đổi','','btn primary',x.id)+'</div>')
 if(toonActor(x)&&x.path.includes('/magic-toon-v')){
  const versions=magicVersions()
  $('#motion3d').insertAdjacentHTML('beforebegin','<label class="field">Phiên bản'+select('toonVersion',versions.map(a=>[a.id,a.name]),x.id)+'</label>')
  $('#toonVersion').onchange=e=>detail(get(e.target.value))
 }
 if(isScript){$('#text').className='editor';$('#text').oninput=()=>$('#words').textContent=($('#text').value.match(/\S+/g)||[]).length+' từ';$('#text').oninput()}
 if(k==='models'){
  const canvas=$('#view3d'),loading=$('#loading')
  try{
   const {viewer}=await import('/viewer.js')
   if(!canvas.isConnected)return
   current=viewer(canvas)
   const instance=current
   let length=await instance.load(x.glb,x.angle,toonActor(x)&&x.group==='If Kungfu')
   if(!canvas.isConnected)return
   loading.remove()
   const play=$('#player'),timeline=$('#timeline3'),stamp=$('#stamp3')
   if(toonActor(x)){
    $('#joints').parentElement.hidden=true
    $('#joints').parentElement.style.display='none'
    const names=instance.clips()
    const label=document.createElement('label')
    label.className='tick'
    const clips=document.createElement('select');clips.id='toonClips';clips.setAttribute('aria-label','Động tác')
    names.forEach((n,i)=>clips.add(new Option(({idle:'Đứng',walk:'Đi bộ',run:'Chạy'})[n]||n,String(i))))
    clips.onchange=()=>{length=instance.choose(+clips.value);timeline.value=0;toggle(true)}
    label.append('Động tác ',clips)
    $('#rate3').before(label)
   }
   function toggle(on){instance.play(on);play.textContent=on?'Tạm dừng':'Phát'}
   instance.clock.progress=(t,d)=>{timeline.value=t/d;stamp.textContent=t.toFixed(1)+' / '+d.toFixed(1)+'s'}
   play.onclick=()=>toggle(!instance.clock.playing)
   timeline.oninput=()=>{toggle(false);instance.seek(+timeline.value*length)}
   $('#rate3').onchange=e=>instance.clock.speed=+e.target.value
   $('#joints').onchange=e=>instance.bones(e.target.checked)
   toggle(true)
   $('[data-act=resetView]').onclick=()=>instance.reset(x.angle)
   $('#wire').onchange=e=>instance.wire(e.target.checked)
  }catch(err){loading.textContent='Cần WebGL 2 để xem 3D';canvas.style.background='center/contain no-repeat url('+x.src+')';console.error(err)}
 }
 if(animated){
 let start=0,frame=0,pose=$('#pose')
 function show(t){
  if(!pose.isConnected)return
  if(start)frame=(t-start)/1700%1
  let svg=render({index:x.index,angle:+$('#yaw').value,phase:frame,mode:+$('#mode').value,bones:$('#bones').checked})
  pose.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  if(start)requestAnimationFrame(show)
 }
 for(let f of ['yaw','mode','bones'])$('#'+f).oninput=()=>{if(!start)show(0)}
 $('[data-act=animate]').onclick=e=>{start=start?0:performance.now();e.currentTarget.textContent=start?'Tạm dừng':'Chạy thử';if(start)requestAnimationFrame(show)}
 show(0)
 }
 if(isFilm){
 if($('#variant')){
 let movie=$('#movie')
 $('#variant').onchange=()=>{let v=x.variants[+$('#variant').value];movie.src=v.src;movie.onloadedmetadata=()=>$('#fileinfo').textContent=movie.videoWidth+' × '+movie.videoHeight+' · '+dur(movie.duration)+' · '+(v.size/1048576).toFixed(1)+' MB';movie.onerror=()=>$('#fileinfo').textContent='Trình duyệt không phát được định dạng này. Mở trong Finder.'}
 $('#variant').onchange()
 }
 $('#cover').onchange=()=>{let a=get($('#cover').value);$('#coverpic').classList.toggle('hidden',!a);if(a)$('#coverpic').src=a.src};$('#cover').onchange()
 if($('#other')){$('#linkedVideo').onchange=()=>{let v=get($('#linkedVideo').value);$('#other').classList.toggle('hidden',!v);if(v)$('#other').src=v.variants[0].src};$('#linkedVideo').onchange()}
 $('#title').oninput=()=>{$('#len').textContent=$('#title').value.length+'/100 ký tự · Mô tả '+$('#description').value.length+'/5000 · Tags '+$('#keywords').value.length+'/500';$('#len').className=$('#title').value.length>100||$('#description').value.length>5000||$('#keywords').value.length>500?'bad':''}
 $('#description').oninput=$('#keywords').oninput=$('#title').oninput;$('#title').oninput()
 }
 if($('#history'))$('#history').onchange=e=>{let h=history[e.target.value];if(h){for(let f of ['title','description','keywords','cover','text'])if($('#'+f))$('#'+f).value=h[f]||''
 $$('.rel').forEach(a=>a.checked=h.links?.includes(a.value));$('#cover')?.onchange();$('#text')?.oninput();$('#title')?.oninput()}}
}
function changes(){
 let v={}
 for(let f of ['name','notes','tags','status','title','description','keywords','cover','text','linkedVideo'])if($('#'+f))v[f]=$('#'+f).value
 if($('#hasVideo'))v.hasVideo=$('#hasVideo').checked
 if($('#cover'))v.links=$$('.rel:checked').map(a=>a.value)
 return v
}
function content(){let v=changes();return v.text??('## Title\n\n'+v.title+'\n\n## Description\n\n'+v.description+'\n\n## Tags\n\n'+v.keywords)}
function add(){
 let k=types(),ext=k==='films'?'.mp4,.mov,.webm':k==='scripts'?'.txt,.md':'.svg,.png,.jpg,.jpeg,.webp'
 dialog('Thêm '+label[k].toLowerCase(),'<div class="pad stack">'+(['scripts','films'].includes(k)?field('newName','Tạo bản nháp theo tên')+btn('create','Tạo bản nháp','plus','btn',k)+'<small>Hoặc nhập từ máy</small>':'')+'<input id="files" type="file" multiple accept="'+ext+'"><small>'+ext+' · Mỗi tệp tối đa '+(k==='scripts'?'2 MB':'2 GB')+'</small>'+btn('upload','Nhập tệp','upload','btn primary')+'</div>')
}
const canTrash=x=>['models','people'].includes(x.type)
const trashLabel=x=>x.modelKey?'Xóa model':'Xóa nhân vật'
function askTrash(id){
 const x=get(id)
 if(!x||!canTrash(x))return
 const ids=new Set(data.filter(y=>y.id===id||x.modelKey&&x.modelKey===y.modelKey).map(y=>y.id))
 const count=data.filter(y=>y.type==='films'&&y.links?.some(i=>ids.has(i))).length
 const msg=x.modelKey?'Model dùng chung sẽ biến mất khỏi mọi kênh, kể cả thẻ nhân vật tương ứng.':'Nhân vật sẽ biến mất khỏi thư viện và bộ lọc All.'
 dialog(trashLabel(x)+'?', '<div class="pad stack"><strong>'+esc(x.name)+' · '+esc(originOf(x))+'</strong><span>'+msg+'</span>'+
  (count?'<strong>Đang liên kết với '+count+' video trong kênh này.</strong>':'')+
  '<small>Giữ nguyên tệp gốc và liên kết video. Bạn có thể khôi phục từ Thùng rác của Frame Studio.</small></div>',
  false,btn('close','Hủy')+btn('confirmTrash','Chuyển vào thùng rác','trash','btn trash-confirm',id))
}
async function characterTrash(){
 const rows=await api('/api?library=all&trash=characters')
 dialog('Thùng rác nhân vật', '<div class="pad stack">'+(rows.map(x=>'<div class="row"><img class="trash-thumb" alt="" src="'+esc(x.src)+'"><div class="grow"><strong>'+esc(x.name)+'</strong><br><small>'+esc(x.origin)+' · '+new Date(x.time).toLocaleDateString('vi')+'</small></div>'+btn('restoreCharacter','Khôi phục','','btn',x.id)+'</div>').join('')||'<p>Thùng rác trống.</p>')+'</div>')
 for(const b of $$('[data-act=restoreCharacter]'))b.dataset.owner=rows.find(x=>x.id===b.dataset.id).channel
}
function more(x){
 dialog(x.name,'<div class="pad">'+[['detail','Xem và chỉnh sửa','scripts'],['fav',x.fav?'Bỏ yêu thích':'Yêu thích','fav'],['reveal','Hiện trong Finder','channels'],['archive',x.archived?'Khôi phục':'Chuyển vào lưu trữ','archived']].map(([a,t,i])=>btn(a,t,i,'actionrow',x.id)).join('')+(canTrash(x)?btn('askTrash',trashLabel(x),'trash','actionrow trash-action',x.id):'')+'</div>')
}
let selected='claude',promptDraft=''
function ai(){
 const b=selected==='blender'
 page.innerHTML=title()+'<div class="stack"><div class="flexcards">'+Object.keys(tools).map(k=>'<button class="panel between '+(k===selected?'active':'')+'" data-act="tool" data-id="'+k+'">'+brand(k)+'<div class="grow" style="text-align:left"><h3>'+tools[k]+'</h3><small>'+(sys.tools[k]?'Đã tìm thấy':'Chưa cài')+'</small></div>'+I('chev')+'</button>').join('')+'</div><div class="panel stack"><h2>'+tools[selected]+' · '+esc(channel)+'</h2>'+
 (b?'<p class="muted">Dựng mô hình 3D mới từ mẫu. Blender lưu ảnh xem trước và tệp .blend vào thư viện của kênh.</p>'+field('jobName','Tên mô hình','Sân đình')+'<label class="field">Mẫu dựng'+select('kind',[['sets','Bối cảnh · Sân đình'],['people','Nhân vật · Võ sinh chibi']])+'</label><label class="field">Màu mái hoặc trang phục<input id="color" type="color" value="#ae4333"></label>':
 '<p class="muted">Gửi nội dung bên dưới bằng tài khoản CLI trên máy. Web chỉ kiểm tra ứng dụng đã cài. Đăng nhập và hạn mức được kiểm tra khi chạy. Kết quả lưu riêng trong Tác vụ nền.</p><div class="row wrap">'+['Viết kịch bản','Tối ưu tiêu đề','Gợi ý thumbnail','Phân cảnh'].map((n,i)=>btn('template',n,'','btn',i)).join('')+'</div>'+field('prompt','Yêu cầu và nội dung gửi đến '+tools[selected],promptDraft,10))+
 '<div class="between">'+btn('nav','Tác vụ nền','jobs','btn','jobs')+btn('run',b?'Dựng bằng Blender':'Gửi tới '+tools[selected],'play','btn primary')+'</div></div></div>'
 if($('#kind'))$('#kind').onchange=e=>$('#jobName').value=e.target.value==='sets'?'Sân đình':'Võ sinh'
 if($('#prompt'))$('#prompt').oninput=e=>promptDraft=e.target.value
 $('[data-act=run]').disabled=!sys.tools[selected]
}
function showJobs(){
 const jobs=sys.jobs.filter(j=>j.channel===channel)
 page.innerHTML=title('toAI','Tạo tác vụ',jobs.length)+'<div class="stack">'+(jobs.map(j=>'<div class="panel stack"><div class="row">'+brand(j.tool)+'<div class="grow"><h3>'+esc(j.name)+'</h3><small>'+tools[j.tool]+' · '+new Date(j.time).toLocaleString('vi')+'</small></div><span class="tag">'+({queued:'Đang chờ',running:'Đang chạy',done:'Hoàn tất',error:'Lỗi',stopped:'Đã dừng'})[j.state]+'</span></div>'+(j.prompt?'<details><summary>Yêu cầu</summary><p class="job">'+esc(j.prompt)+'</p></details>':'')+'<p class="job">'+esc(j.result)+'</p><div class="row wrap">'+(j.blend?link(j.blend,'Tải .blend',j.name+'.blend')+btn('model','Xem mô hình','blender','btn',j.id):['queued','running'].includes(j.state)?btn('cancel','Dừng','close','btn',j.id):btn('again','Dùng lại yêu cầu','refresh','btn',j.id)+(j.result?btn('copyJob','Sao chép kết quả','','btn',j.id)+btn('jobFile','Xuất kết quả','save','btn',j.id)+(j.state==='done'?btn('toScript','Tạo kịch bản','scripts','btn',j.id):''):''))+'</div></div>').join('')||'<div class="panel empty">Chưa có tác vụ trong kênh này.</div>')+'</div>'
}
const commands={
 editVideo:id=>{
  requestedSource=get(id).variants[+($('#variant')?.value||0)].src
  modal.close();go('cut')
 },
 askTrash,characterTrash,
 confirmTrash:async(id,b)=>{
  b.disabled=true
  try{await api('/trash-character?id='+encodeURIComponent(id),{});modal.close();await load();toast('Đã chuyển vào thùng rác')}
  finally{b.disabled=false}
 },
 restoreCharacter:async(id,b)=>{
  b.disabled=true
  try{await api('/restore-character?id='+encodeURIComponent(id),{},b.dataset.owner);await load();await characterTrash();toast('Đã khôi phục nhân vật')}
  finally{b.disabled=false}
 },
 allSources:()=>{scopes[tab]={source:'',folder:''};go(tab)},
 modelFilter:n=>{group=n==='Tất cả'?'':n;draw()},
 menu:()=>$('aside').classList.toggle('open'),nav:go,close:()=>modal.close(),scan:()=>load(true),
 choose:async n=>{channel=localStorage.channel=n;for(const k of libraryTabs)scopes[k]={source:'',folder:''};tab=localStorage.tab='people';q=state=group=promptDraft='';sort='';await load()},
 folder:n=>api('/folder?channel='+encodeURIComponent(n||channel),{}),tree:n=>tree(n),
 openModel:id=>api('/blender?id='+id,{}),
 reveal:id=>api('/reveal?id='+id,{}),
 filter:()=>$('.filter').classList.toggle('hidden'),clear:()=>{if(scopes[tab])scopes[tab]={source:'',folder:''};go(tab)},
 grid:()=>{view=localStorage.view='grid';draw()},list:()=>{view=localStorage.view='list';draw()},
 fav:async id=>{await save(id,{fav:!get(id).fav});modal.close()},
 archive:async id=>{let archived=!get(id).archived;await save(id,{archived});modal.close();toast(archived?'Đã chuyển vào lưu trữ':'Đã khôi phục')},
 detail:id=>detail(get(id)),more:id=>more(get(id)),add,
 newChannel:()=>dialog('Tạo thư mục kênh','<div class="pad stack">'+field('newName','Tên thư mục')+'<small>Tạo thư mục kênh bên cạnh If Kungfu cùng các thư mục video, kịch bản, thumbnail, nhân vật và bối cảnh.</small>'+btn('create','Tạo thư mục','plus','btn primary','channels')+'</div>'),
 create:async type=>{let id=await api('/create',{type,name:$('#newName').value});modal.close();if(type==='channels'){sys=await api('/status');return commands.choose(id)}await load();await detail(get(id))},
 upload:async (id,b)=>{const files=[...$('#files').files],k=types();if(!files.length)throw Error('Hãy chọn tệp')
 if(!files.every(f=>f.size>0&&f.size<=(k==='scripts'?2e6:2e9)))throw Error('Kiểm tra kích thước tệp')
 b.disabled=true;try{let n=0;for(let f of files){b.textContent='Đang nhập '+(++n)+' / '+files.length;await api('/import?type='+k+'&name='+encodeURIComponent(f.name),f)}
 modal.close();q=group=state='';if(scopes[tab])scopes[tab]={source:channel,folder:''};sort='Mới nhất';await load();toast('Đã thêm '+n+' tệp')}finally{b.disabled=false}},
 save:async id=>{if(!$('#name').value.trim())throw Error('Tên không thể để trống');let assign=$('#assign')?.value;await save(id,changes());if(assign)await save(assign,{cover:id});modal.close();toast('Đã lưu vào thư viện')},
 export:()=>dl(new Blob([content()],{type:'text/markdown'}),$('#name').value+'.md'),
 copy:async()=>{await navigator.clipboard.writeText(content());$('#error').textContent='Đã sao chép'},
 svg:()=>dl(new Blob([decodeURIComponent($('#pose').src.split(',').slice(1).join(','))],{type:'image/svg+xml'}),get(detailId).name+'.svg'),
 sendAI:async()=>{let v=changes();if(!v.name.trim())throw Error('Tên không thể để trống');promptDraft=content();await save(detailId,v);modal.close();if(selected==='blender')selected='claude';go('ai')},
 tool:k=>{selected=k;go('ai')},toAI:()=>go('ai'),
 template:i=>{promptDraft=['Viết kịch bản bằng tiếng Anh Mỹ, có mở đầu gây tò mò, diễn biến và kết thúc rõ ràng.','Đề xuất 5 tiêu đề, mô tả và tags bằng tiếng Anh Mỹ cho video dưới đây.','Đề xuất 3 bố cục thumbnail có chủ thể rõ ở kích thước nhỏ, chữ tiếng Anh Mỹ.','Chia kịch bản thành cảnh, nêu thời lượng, góc máy và diễn xuất.'][+i]+'\n\n'+$('#prompt').value;$('#prompt').value=promptDraft},
 run:async(_,b)=>{let v={tool:selected,prompt:promptDraft,name:$('#jobName')?.value||promptDraft.slice(0,68),kind:$('#kind')?.value,color:$('#color')?.value}
 b.disabled=true;try{await api('/job',v);sys=await api('/status');go('jobs')}finally{b.disabled=false}},
 cancel:async id=>{await api('/cancel?id='+id,{});sys=await api('/status');draw()},
 again:id=>{let j=sys.jobs.find(j=>j.id===id);selected=j.tool;promptDraft=j.prompt;go('ai')},
 model:async id=>{await load(true);let x=data.find(x=>x.path.includes('/'+id+'/'));if(x)await detail(x)},
 copyJob:async id=>{await navigator.clipboard.writeText(sys.jobs.find(j=>j.id===id).result);toast('Đã sao chép')},
 toScript:async id=>{
 const j=sys.jobs.find(a=>a.id===id)
 const key=await api('/create',{type:'scripts',name:'AI '+tools[j.tool]+' '+Date.now()})
 await api('/save?id='+key,{name:j.name||'AI',text:j.result,status:'Bản nháp'})
 await load();go('scripts');await detail(get(key))
 },
 jobFile:id=>dl(new Blob([sys.jobs.find(j=>j.id===id).result]),'result.md')
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]')
 if(!e.target.closest('aside')&&b?.dataset.act!=='menu'&&e.composedPath()[0].id!=='rail')$('aside').classList.remove('open')
 if(!b||!commands[b.dataset.act])return
 try{await commands[b.dataset.act](b.dataset.id,b)}catch(e){fail(e)}
})
document.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('article'))e.target.click();if(e.key==='/'&&!modal.open&&$('#search')&&!e.target.matches('input,textarea')){e.preventDefault();$('#search').focus()}}
sys=await api('/status');if(!sys.channels.includes(channel))channel='If Kungfu'
if(!label[tab])tab='people'
function editorLink(){
 if(!['#edit','#sounds'].includes(location.hash))return false
 requestedSource=new URLSearchParams(location.search).get('src')||''
 wantAudio=location.hash==='#sounds'
 return true
}
if(location.hash==='#cast'){tab='people';q='Toon ·';historyReset()}
if(location.hash==='#toon'){tab='sets';q='Toon ·';historyReset()}
if(editorLink())tab=localStorage.tab='cut'
if(['#people','#models','#sets','#pending'].includes(location.hash)){tab=location.hash.slice(1);historyReset()}
function historyReset(){window.history.replaceState(null,'',location.pathname)}
window.addEventListener('hashchange',()=>{if(editorLink())return go('cut');if(['#people','#models','#sets','#pending'].includes(location.hash)){go(location.hash.slice(1));historyReset()}})
sort=['films','scripts','pending','thumbs','publish'].includes(tab)?'Mới nhất':'Mặc định'
await load()
if(!data.some(toonActor))await load(true)
setInterval(async()=>{
 try{
 const s=await api('/status'),old=sys.jobs
 sys=s
 if(s.jobs.some(j=>j.tool==='blender'&&j.state==='done'&&j.channel===channel&&old.find(o=>o.id===j.id)?.state!=='done')){
 data=await api('/api?library=all&scan=1');if(!['ai','jobs'].includes(tab))draw()
 }
 if(JSON.stringify(s.jobs)!==JSON.stringify(old)){sidebar();if(tab==='jobs')showJobs()}
 }catch{}
},3000)
