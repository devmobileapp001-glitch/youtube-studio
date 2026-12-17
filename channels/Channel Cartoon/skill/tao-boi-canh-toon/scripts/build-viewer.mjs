import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { REGISTRY, CATEGORIES } from '../assets/index.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const assetDir = path.resolve(scriptDir, '../assets')
const outDir = path.resolve(process.argv[2] || 'assets/toon-world-kit')
fs.mkdirSync(outDir, { recursive: true })

const lib = process.env.THREE_DIR || decodeURIComponent(new URL('../../../If%20Kungfu/.toon-tools/node_modules/three',import.meta.url).pathname)
const threeB64 = fs.readFileSync(path.join(lib, 'build/three.module.min.js')).toString('base64')

// Inline all modular ES files cleanly into one offline HTML bundle
const stripImportsExports = (src) => src
 .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
 .replace(/^export\s+\*\s+from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
 .replace(/^export\s+(?=(?:const|let|var|function)\s)/gm, '')
 .replace(/<\/script/ig, '<\\/script')

const coreCode = stripImportsExports(fs.readFileSync(path.join(assetDir, 'core/toon.mjs'), 'utf8'))
const modOrder = ['detail','nature', 'fx', 'furniture', 'vehicles', 'props', 'buildings']
const compCode = modOrder.map(m => stripImportsExports(fs.readFileSync(path.join(assetDir, 'components/' + m + '.mjs'), 'utf8'))).join('\n\n')

// Optional Bo & Cleo scale-check reference actors if present in workspace
const boPath = path.resolve(scriptDir, '../../../If Kungfu/assets/pantheon-bo-cleo/Bo/actor.mjs')
const cleoPath = path.resolve(scriptDir, '../../../If Kungfu/assets/pantheon-bo-cleo/Cleo/actor.mjs')
let leadCode = 'const hasLeads = false; function createBo(){return null} function createCleo(){return null}'
if (fs.existsSync(boPath) && fs.existsSync(cleoPath)) {
 const boRaw = fs.readFileSync(boPath, 'utf8')
  .replace(/export const cycles=/g, 'const _boCycles=')
  .replace(/export function createActor/g, 'function createBo')
  .replace(/cycles\[gait\]/g, '_boCycles[gait]')
  .replace(/<\/script/ig, '<\\/script')
 const cleoRaw = fs.readFileSync(cleoPath, 'utf8')
  .replace(/export const cycles=/g, 'const _cleoCycles=')
  .replace(/export function createActor/g, 'function createCleo')
  .replace(/cycles\[gait\]/g, '_cleoCycles[gait]')
  .replace(/<\/script/ig, '<\\/script')
 leadCode = `const hasLeads = true;\n${boRaw}\n${cleoRaw}`
}

const regEntries = REGISTRY.map(r => {
 const fnName = 'create' + r.id.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')
  .replace('SuvCar', 'SUVCar').replace('CityBlock', 'CityBlock')
 return `{id:${JSON.stringify(r.id)},name:${JSON.stringify(r.name)},category:${JSON.stringify(r.category)},cam:${r.cam},create:${fnName}}`
}).join(',\n ')

const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TOON WORLD KIT · 57 Component Bối Cảnh & Đạo Cụ Three.js</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#141724;color:#faf7ef;font:14px system-ui;display:flex;flex-direction:column;height:100vh;overflow:hidden}
header{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;background:#1c2132;border-bottom:1px solid #2e3650}
strong{letter-spacing:1.4px;color:#ffd691}
.wrap{display:flex;flex:1;min-height:0}
aside{width:270px;background:#181d2c;border-right:1px solid #2d354f;overflow-y:auto;padding:10px}
aside h3{font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#98a4c4;margin:12px 6px 6px}
aside button{display:flex;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;margin:2px 0;background:transparent;border:1px solid transparent;border-radius:7px;color:#e6eaf5;cursor:pointer;font:inherit}
aside button:hover{background:#252d44}
aside button.on{background:#ffd691;color:#231e35;font-weight:650}
main{flex:1;position:relative;background:linear-gradient(#dceefb,#eff2fa 58%,#f8f4ec 100%)}
canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.hud{position:absolute;top:12px;left:14px;background:rgba(24,29,44,.84);backdrop-filter:blur(6px);padding:8px 13px;border-radius:10px;border:1px solid rgba(255,255,255,.12);font-size:13px}
.hud b{color:#ffd691}
.bar{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
button.btn,select{font:inherit;color:inherit;background:#2a3147;border:1px solid #454e6b;border-radius:8px;padding:6px 11px;cursor:pointer}
button.btn.on,button.btn:hover{background:#ffd691;color:#231e35;border-color:#ffd691}
a.btn{padding:6px 11px;border-radius:8px;background:#f07a2a;color:#fff;text-decoration:none;font-weight:600;font-size:13px}
@media(max-width:860px){aside{width:190px}}
body.embedded aside,body.embedded header,body.embedded #hud{display:none}
body.embedded #air{font-size:11px;padding:4px 7px;bottom:5px;left:6px}
body.embedded #wind{width:72px}
</style>
<header>
 <strong>TOON WORLD KIT · 57 COMPONENT</strong>
 <div class="bar">
  <select id="cat"><option value="all">Tất cả 57 model</option></select>
  <button class="btn" id="showcase">Xem bộ nhóm</button>
  <button class="btn on" id="cityBtn">Cả thành phố</button>
  <button class="btn" id="leadsBtn">Hiện Bo &amp; Cleo</button>
  <button class="btn" id="spinBtn">Xoay 360°</button>
  <button class="btn" id="pauseBtn">Tạm dừng</button>
  <a class="btn" id="glbLink" href="models/city-block.glb">Tải GLB</a>
 </div>
</header>
<div class="wrap">
 <aside id="list"></aside>
 <main>
  <label id="air" class="hud" style="top:auto;bottom:16px;display:none">Gió <input style="vertical-align:middle;accent-color:#ffd691" type="range" id="wind" min="0" max="200" value="100"> <output id="force">100%</output></label>
  <div class="hud" id="hud"><b>Thành phố Toon hoàn chỉnh</b> · Kéo để xoay · Cuộn để phóng to</div>
 </main>
</div>
<script type="module">
import * as T from 'data:text/javascript;base64,${threeB64}'
${coreCode}
${compCode}
${leadCode}

const CATEGORIES = ${JSON.stringify(CATEGORIES)}
const REGISTRY = [
 ${regEntries}
]

const $=id=>document.getElementById(id), main=document.querySelector('main'), listEl=$('list'), catSel=$('cat')
for(const c of CATEGORIES)catSel.add(new Option(c.name, c.id))

const embedded=new URLSearchParams(location.search).has('embed')
if(embedded)document.body.classList.add('embedded')
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
main.appendChild(renderer.domElement)
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,16/9,.1,260)
const floor=new T.Mesh(new T.CircleGeometry(75,64),new T.MeshBasicMaterial({color:0xf6f2ea}))
floor.rotation.x=-Math.PI/2;floor.position.y=-.01;scene.add(floor)
const grid=new T.GridHelper(60,60,0xd6d0dc,0xe9e4ec);grid.position.y=.005;scene.add(grid)

const stage=new T.Group();scene.add(stage)
let leadGroup=null,boActor=null,cleoActor=null
if(hasLeads){
 leadGroup=new T.Group();scene.add(leadGroup)
 boActor=createBo(T);cleoActor=createCleo(T)
 cleoActor.root.scale.setScalar(.95)
 boActor.root.rotation.y=-Math.PI/2;cleoActor.root.rotation.y=-Math.PI/2
 boActor.root.position.set(-2.3,0,1.6);cleoActor.root.position.set(-3.7,0,1.6)
 leadGroup.add(boActor.root,cleoActor.root)
 leadGroup.visible=false
}

let activeUpdaters=[], mode='single', curId='city-block', curCat='nature'
let az=.68, el=.42, dist=64, focusY=5.5, autoSpin=false, running=true, clock=0, prev=performance.now()

function clearStage(){
 const disposed=new Set()
 stage.traverse(o=>{if(o.isInstancedMesh)o.dispose();for(const res of [o.skeleton,o.geometry,o.material])if(res&&!disposed.has(res)){res.dispose();disposed.add(res)}})
 stage.clear()
 activeUpdaters=[]
}

const airOpts={get wind(){return Number($('wind').value)/100}}
$('wind').oninput=()=>{$('force').value=$('wind').value+'%'}
function contact(built,item){
 if(!['nature','vehicles','fx'].includes(item.category)||['smoke-plume','rain-shower','cloud','water-drop','water-pond','mountain-range','mountain-peak'].includes(item.id))return
 const sizes={'oak-tree':[3.1,2.5],'pine-tree':[2.6,2.6],'palm-tree':[1.3,1.3],'willow-tree':[3,2.7],'maple-tree':[2.7,2.4],'sakura-tree':[3,2.5],'city-bus':[6.1,2.3],bicycle:[2,.5],motorcycle:[2.3,.72],scooter:[1.8,.62]}
 const [w,h]=sizes[item.id]||(item.category==='vehicles'?[4.2,1.94]:[1.5,1.24])
 const g=new T.RingGeometry(0,1,56,16),a=g.attributes.position,rgba=[]
 for(let i=0;i<a.count;i++)rgba.push(.062,.05,.11,.32*(1-Math.hypot(a.getX(i),a.getY(i)))**1.65)
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.009;mesh.scale.set(w,h,1);built.root.add(mesh)
}
function showSingle(id){
 mode='single';curId=id
 const item=REGISTRY.find(r=>r.id===id)||REGISTRY[0]
 clearStage()
 $('air').style.display=item.category==='nature'&&!/mountain|rock|cliff/.test(id)?'block':'none'
 const built=item.create(T,airOpts)
 contact(built,item);stage.add(built.root)
 if(built.update)activeUpdaters.push(built.update)
 floor.visible=grid.visible=id!=='city-block'
 dist=id==='city-block'?106:item.cam
 focusY=id==='city-block'?9.4:Math.max(.65,(built.meta?.height||2.5)*.44)
 az=id==='city-block'?.72:.62
 el=id==='city-block'?.46:id==='water-pond'?.53:.23
 if(leadGroup){
  if(id==='city-block'){boActor.root.position.set(-2.8,.28,8.5);cleoActor.root.position.set(-1.3,.28,8.5)}
  else if(item.category==='vehicles'){boActor.root.position.set(-.6,0,2.55);cleoActor.root.position.set(.85,0,2.55)}
  else if(item.category==='buildings'){boActor.root.position.set(-1.6,0,5.2);cleoActor.root.position.set(-.1,0,5.2)}
  else {
   const off=Math.max(2.1,dist*.34)
   boActor.root.position.set(-off,0,.6);cleoActor.root.position.set(-off-1.35,0,.6)
  }
 }
 $('hud').innerHTML='<b>'+item.name+'</b> ('+item.id+') · Kéo xoay 360° · Cuộn phóng to'
 $('glbLink').href='models/'+item.id+'.glb'
 $('glbLink').style.display='inline-block'
 $('cityBtn').classList.toggle('on',id==='city-block')
 $('showcase').classList.remove('on')
 syncSidebar()
}

function showCategoryShowcase(catId){
 mode='category';curCat=catId
 clearStage()
 $('air').style.display=catId==='nature'?'block':'none'
 floor.visible=grid.visible=true
 const items=REGISTRY.filter(r=>r.category===catId&&r.id!=='city-block')
 const cols=Math.min(5,Math.ceil(Math.sqrt(items.length*1.4)))
 const spacing=catId==='buildings'?20:catId==='vehicles'?12.5:catId==='nature'?7.6:5.0
 const rows=Math.ceil(items.length/cols)
 items.forEach((item,i)=>{
  const built=item.create(T,airOpts)
  const c=i%cols,r=Math.floor(i/cols)
  const x=(c-(cols-1)/2)*spacing, z=(r-(rows-1)/2)*spacing
  built.root.position.set(x,0,z)
  if(item.id==='mountain-range'||item.id==='mountain-peak')built.root.scale.multiplyScalar(.42)
  if(item.id==='skyscraper'||item.id==='apartment-building')built.root.scale.multiplyScalar(.62)
  contact(built,item);stage.add(built.root)
  if(built.update)activeUpdaters.push(built.update)
 })
 dist=Math.max(cols,rows)*spacing*1.45
 focusY=catId==='buildings'?4.2:1.6
 az=.42;el=.38
 const cName=CATEGORIES.find(c=>c.id===catId)?.name||catId
 $('hud').innerHTML='<b>Bộ '+cName+'</b> ('+items.length+' component) · Bấm từng mục bên trái để soi chi tiết'
 $('glbLink').style.display='none'
 $('cityBtn').classList.remove('on')
 $('showcase').classList.add('on')
 syncSidebar()
}

function renderSidebar(){
 listEl.innerHTML=''
 const filter=catSel.value
 const cats=filter==='all'?CATEGORIES:CATEGORIES.filter(c=>c.id===filter)
 for(const c of cats){
  const h=document.createElement('h3');h.textContent=c.name;listEl.appendChild(h)
  for(const item of REGISTRY.filter(r=>r.category===c.id)){
   const b=document.createElement('button')
   b.dataset.id=item.id
   b.innerHTML='<span>'+item.name+'</span><small style="opacity:.55">'+item.id+'</small>'
   b.onclick=()=>showSingle(item.id)
   listEl.appendChild(b)
  }
 }
 syncSidebar()
}
function syncSidebar(){
 for(const b of listEl.querySelectorAll('button'))b.classList.toggle('on',mode==='single'&&b.dataset.id===curId)
}

function resize(){
 const w=main.clientWidth,h=main.clientHeight
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.setSize(w,h,false)
 cam.aspect=w/Math.max(1,h);cam.updateProjectionMatrix()
}
function draw(){
 for(const fn of activeUpdaters)fn(clock)
 const curItem=mode==='single'?REGISTRY.find(r=>r.id===curId):null
 grid.position.x=(curItem&&curItem.category==='vehicles')?-((clock*({bicycle:2.8,motorcycle:4.6,scooter:3.6,'sedan-car':4.6,'suv-car':4.4,'pickup-truck':4.4,'city-bus':4}[curId]||0))%2):0
 if(leadGroup&&leadGroup.visible){boActor.pose(clock,'idle',{travel:false});cleoActor.pose(clock,'idle',{travel:false})}
 cam.position.set(Math.sin(az)*Math.cos(el)*dist,focusY+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist)
 cam.lookAt(0,focusY,0)
 renderer.render(scene,cam)
}
function loop(now){
 const dt=Math.min(.05,(now-prev)/1000);prev=now
 if(running){clock+=dt;if(autoSpin)az+=dt*.38}
 if(!window.batchCapture)draw();requestAnimationFrame(loop)
}

catSel.onchange=()=>{renderSidebar();if(catSel.value!=='all')showCategoryShowcase(catSel.value)}
$('showcase').onclick=()=>{const c=catSel.value==='all'?'nature':catSel.value;showCategoryShowcase(c)}
$('cityBtn').onclick=()=>showSingle('city-block')
$('leadsBtn').onclick=()=>{if(!leadGroup)return;leadGroup.visible=!leadGroup.visible;$('leadsBtn').classList.toggle('on',leadGroup.visible)}
$('spinBtn').onclick=()=>{autoSpin=!autoSpin;$('spinBtn').classList.toggle('on',autoSpin)}
$('pauseBtn').onclick=()=>{running=!running;$('pauseBtn').textContent=running?'Tạm dừng':'Phát'}

let drag
const canvas=renderer.domElement
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){az=drag[2]-(e.clientX-drag[0])*.008;el=Math.max(.04,Math.min(1.42,drag[3]+(e.clientY-drag[1])*.006))}}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();dist=Math.max(2.0,Math.min(140,dist*Math.exp(e.deltaY*.001)))}

// Deterministic capture API for Playwright QA
window.captureView=(opts={})=>{
 running=false;autoSpin=false;window.batchCapture=!!opts.card
 if(opts.category)showCategoryShowcase(opts.category)
 else if(opts.id)showSingle(opts.id)
 if(leadGroup)leadGroup.visible=!!opts.leads
 if(opts.az!==undefined)az=opts.az
 if(opts.el!==undefined)el=opts.el
 if(opts.dist!==undefined)dist=opts.dist
 if(opts.card){
  grid.visible=false;scene.background=new T.Color(0xdceefa)
  if(opts.id==='mountain-range'){az=.28;el=.33}
  if(opts.id==='city-block'){az=.59;el=.55;dist=108}
 }
 clock=opts.time??1.2
 resize();draw()
 return canvas.toDataURL('image/jpeg',.94)
}

onresize=resize
renderSidebar()
showSingle(REGISTRY.some(r=>r.id===location.hash.slice(1))?location.hash.slice(1):'city-block')
resize()
requestAnimationFrame(loop)
</script></html>`

fs.writeFileSync(path.join(outDir, 'Studio.html'), html)
fs.copyFileSync(path.join(lib, 'LICENSE'), path.join(outDir, 'THREE-LICENSE.txt'))

// Write catalog.csv
const csv = ['id,name,category,glb']
for (const r of REGISTRY) csv.push(`${r.id},"${r.name}",${r.category},models/${r.id}.glb`)
fs.writeFileSync(path.join(outDir, 'catalog.csv'), csv.join('\n') + '\n')
console.log('Built Studio.html & catalog.csv ->', outDir)

fs.writeFileSync(path.join(outDir,'world.json'),JSON.stringify(REGISTRY.map(({id,name,category})=>({id,name,category})),null,2))
