// Build offline WorldStudio.html bundling Three.js r170, all 57 base components, 4 world engines,
// 3 new prop libraries, all 13 Toon World Megasets & Interior Sets, plus Bo & Cleo scale actors!
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAP_REGISTRY, MAP_CATEGORIES } from '../assets/maps/index.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const assetDir = path.resolve(scriptDir, '../assets')
const outDir = path.resolve(process.argv[2] || path.resolve(scriptDir, '../../../If Kungfu/assets/toon-world-maps'))
fs.mkdirSync(outDir, { recursive: true })

const lib = process.env.THREE_DIR || decodeURIComponent(new URL('../../../If%20Kungfu/.toon-tools/node_modules/three', import.meta.url).pathname)
const threeB64 = fs.readFileSync(path.join(lib, 'build/three.module.min.js')).toString('base64')

const stripImportsExports = src => src
 .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
 .replace(/^export\s+\*\s+from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
 .replace(/^export\s+\{[^}]*\}\s*from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
 .replace(/^export\s+(?=(?:const|let|var|function)\s)/gm, '')
 .replace(/<\/script/ig, '<\\/script')

const readMod = rel => `// === ${rel} ===\n` + stripImportsExports(fs.readFileSync(path.join(assetDir, rel), 'utf8'))

const orderedFiles = [
 'core/toon.mjs',
 'components/detail.mjs',
 'components/nature.mjs',
 'components/fx.mjs',
 'components/furniture.mjs',
 'components/vehicles.mjs',
 'components/props.mjs',
 'components/buildings.mjs',
 'world/terrain.mjs',
 'world/scatter.mjs',
 'world/water.mjs',
 'world/stage.mjs',
 'world/city-kit.mjs',
 'components/interior-props.mjs',
 'components/biome-props.mjs',
 'components/urban-landmarks.mjs',
 'maps/set-bedroom.mjs',
 'maps/set-kitchen.mjs',
 'maps/set-livingroom.mjs',
 'maps/set-bathroom.mjs',
 'maps/map-family-home.mjs',
 'maps/map-forest-mountain.mjs',
 'maps/map-coastal-beach.mjs',
 'maps/map-rocky-canyon.mjs',
 'maps/map-desert-oasis.mjs',
 'maps/map-grand-bridge.mjs',
 'maps/map-great-river.mjs',
 'maps/map-newyork.mjs',
 'maps/map-london.mjs',
]
const bundleCode = orderedFiles.map(readMod).join('\n\n')

// Optional Bo & Cleo actors for instant 1:1 scale & staging check inside every map!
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

const fnNameMap = {
 'map-newyork': 'createMapNewYork',
 'map-london': 'createMapLondon',
 'map-forest-mountain': 'createMapForestMountain',
 'map-coastal-beach': 'createMapCoastalBeach',
 'map-rocky-canyon': 'createMapRockyCanyon',
 'map-desert-oasis': 'createMapDesertOasis',
 'map-grand-bridge': 'createMapGrandBridge',
 'map-great-river': 'createMapGreatRiver',
 'set-bedroom': 'createSetBedroom',
 'set-kitchen': 'createSetKitchen',
 'set-livingroom': 'createSetLivingRoom',
 'set-bathroom': 'createSetBathroom',
 'map-family-home': 'createMapFamilyHome',
}

const mapRegCode = MAP_REGISTRY.map(r =>
 `{id:${JSON.stringify(r.id)},name:${JSON.stringify(r.name)},category:${JSON.stringify(r.category)},create:${fnNameMap[r.id]}}`
).join(',\n ')

const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TOON WORLD MEGASETS · 13 Phim Trường & Bản Đồ 3D Three.js</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#121622;color:#f8f5ee;font:13.5px system-ui;display:flex;flex-direction:column;height:100vh;overflow:hidden}
header{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 14px;background:#1a2030;border-bottom:1px solid #2d3652}
strong{letter-spacing:1.2px;color:#ffd691;font-size:14px}
.wrap{display:flex;flex:1;min-height:0}
aside{width:270px;background:#161b29;border-right:1px solid #2b334d;overflow-y:auto;padding:10px}
aside h3{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#93a0c2;margin:12px 6px 5px}
aside button{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;padding:7px 10px;margin:2px 0;background:transparent;border:1px solid transparent;border-radius:7px;color:#e4e9f5;cursor:pointer;font:inherit}
aside button:hover{background:#232b42}
aside button.on{background:#ffd691;color:#231e35;font-weight:650}
main{flex:1;position:relative;background:#cce6fa}
canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.hud{position:absolute;top:12px;left:14px;background:rgba(20,25,38,.86);backdrop-filter:blur(6px);padding:8px 13px;border-radius:10px;border:1px solid rgba(255,255,255,.12);font-size:12.5px;max-width:580px}
.hud b{color:#ffd691}
.cam-bar{position:absolute;bottom:14px;left:14px;display:flex;gap:6px;flex-wrap:wrap;max-width:75%}
.stats{position:absolute;bottom:14px;right:14px;background:rgba(20,25,38,.82);padding:6px 11px;border-radius:8px;font-size:11.5px;color:#b8c4e0;border:1px solid rgba(255,255,255,.1)}
.bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
button.btn,select{font:inherit;color:inherit;background:#272f46;border:1px solid #424d6c;border-radius:7px;padding:5px 10px;cursor:pointer}
button.btn.on,button.btn:hover{background:#ffd691;color:#231e35;border-color:#ffd691}
body.embedded aside,body.embedded header,body.embedded #hud,body.embedded #stats{display:none}
body.embedded .cam-bar{bottom:8px;left:8px;max-width:calc(100% - 16px);gap:4px}
body.embedded .cam-bar button.btn{font-size:11px;padding:4px 8px;background:rgba(20,25,38,.82);backdrop-filter:blur(4px)}
body.embedded .cam-bar button.btn.on,body.embedded .cam-bar button.btn:hover{background:#ffd691;color:#231e35}
body.embedded .embed-tools{display:flex;position:absolute;top:8px;right:8px;gap:5px;z-index:5}
.embed-tools{display:none}
@media(max-width:860px){aside{width:190px}}
</style>
<header>
 <strong>TOON WORLD MEGASETS · 13 PHIM TRƯỜNG 3D</strong>
 <div class="bar">
  <select id="timeSel" title="Thời điểm trong ngày">
   <option value="day">Ban ngày (Daylight)</option>
   <option value="sunset">Hoàng hôn (Sunset)</option>
   <option value="night">Ban đêm (Night)</option>
  </select>
  <button class="btn on" id="leadsBtn">Hiện Bo &amp; Cleo</button>
  <button class="btn on" id="cutBtn" style="display:none">Tự ẩn tường</button>
  <button class="btn" id="spinBtn">Xoay 360°</button>
  <button class="btn" id="pauseBtn">Tạm dừng</button>
 </div>
</header>
<div class="wrap">
 <aside id="list"></aside>
 <main>
  <div class="hud" id="hud"><b>Đang tải...</b></div>
  <div class="embed-tools" id="embedTools">
   <select id="embedTimeSel" title="Thời điểm">
    <option value="day">Ngày</option>
    <option value="sunset">Hoàng hôn</option>
    <option value="night">Đêm</option>
   </select>
   <button class="btn on" id="embedLeadsBtn">Bo &amp; Cleo</button>
   <button class="btn on" id="embedCutBtn" style="display:none">Ẩn tường</button>
  </div>
  <div class="cam-bar" id="camBar"></div>
  <div class="stats" id="stats"></div>
 </main>
</div>
<script type="module">
import * as T from 'data:text/javascript;base64,${threeB64}'
${bundleCode}
${leadCode}

const MAP_CATEGORIES = ${JSON.stringify(MAP_CATEGORIES)}
const MAP_REGISTRY = [
 ${mapRegCode}
]

const $=id=>document.getElementById(id), main=document.querySelector('main'), listEl=$('list'), camBar=$('camBar')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setClearColor(0xd6ecfc,1)
main.appendChild(renderer.domElement)
const scene=new T.Scene(), cam=new T.PerspectiveCamera(40,16/9,.2,3400)
const stageGroup=new T.Group();scene.add(stageGroup)

let leadGroup=null,boActor=null,cleoActor=null
if(hasLeads){
 leadGroup=new T.Group();scene.add(leadGroup)
 boActor=createBo(T);cleoActor=createCleo(T)
 cleoActor.root.scale.setScalar(.95)
 leadGroup.add(boActor.root,cleoActor.root)
 leadGroup.visible=true
}

let activeMap=null, curId='map-newyork', curTime='day', autoSpin=false, running=true, clock=0, prev=performance.now()
let az=0.62, el=0.34, dist=145, target=new T.Vector3(0,18,0)

function clearStage(){
 const disposed=new Set()
 stageGroup.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  for(const res of [o.skeleton,o.geometry,o.material])if(res&&!disposed.has(res)){res.dispose();disposed.add(res)}
 })
 stageGroup.clear()
}

function applyCamPreset(p){
 az=p.az; el=p.el; dist=p.dist; target.set(...p.target)
}

function loadMap(id){
 curId=id
 const entry=MAP_REGISTRY.find(m=>m.id===id)||MAP_REGISTRY[0]
 clearStage()
 activeMap=entry.create(T,{})
 stageGroup.add(activeMap.root)
 activeMap.setTimeOfDay(curTime)

 // Place Bo & Cleo at map anchors for instant scale verification!
 if(leadGroup){
  const anc=activeMap.meta.anchors||[]
  if(anc[0]){boActor.root.position.set(...anc[0].pos);boActor.root.rotation.y=anc[0].rotY||0}
  if(anc[1]){cleoActor.root.position.set(...anc[1].pos);cleoActor.root.rotation.y=anc[1].rotY||0}
  else if(anc[0]){cleoActor.root.position.set(anc[0].pos[0]+1.5,anc[0].pos[1],anc[0].pos[2]);cleoActor.root.rotation.y=anc[0].rotY||0}
 }

 const cams=activeMap.meta.cameras||[{name:'Mặc định',az:.6,el:.35,dist:80,target:[0,4,0]}]
 applyCamPreset(cams[0])
 camBar.innerHTML=''
 cams.forEach((c,i)=>{
  const b=document.createElement('button');b.className='btn'+(i===0?' on':'')
  b.textContent=embedded?('Góc '+(i+1)):('Góc '+(i+1)+': '+c.name)
  b.title='Góc '+(i+1)+': '+c.name
  b.onclick=()=>{applyCamPreset(c);for(const x of camBar.querySelectorAll('button'))x.classList.toggle('on',x===b)}
  camBar.appendChild(b)
 })

 $('cutBtn').style.display=activeMap.meta.hasCutaway?'inline-block':'none'
 $('cutBtn').classList.toggle('on',true)
 $('embedCutBtn').style.display=activeMap.meta.hasCutaway?'inline-block':'none'
 $('embedCutBtn').classList.toggle('on',true)
 const st=activeMap.getStats()
 $('hud').innerHTML='<b>'+activeMap.meta.name+'</b> · '+(activeMap.meta.size||'')+'<br><span style="opacity:.75">Kéo trái: Xoay · Kéo phải: Pan · Cuộn: Zoom · WASD/QE (+Shift): Bay tự do · Phím 1–4: Góc máy</span>'
 $('stats').textContent='Meshes: '+st.meshes+' · InstancedLayers: '+st.instanced+' · Instances: '+st.instances.toLocaleString()
 for(const b of listEl.querySelectorAll('button'))b.classList.toggle('on',b.dataset.id===curId)
}

function renderSidebar(){
 listEl.innerHTML=''
 for(const cat of MAP_CATEGORIES){
  const h=document.createElement('h3');h.textContent=cat.name;listEl.appendChild(h)
  for(const item of MAP_REGISTRY.filter(r=>r.category===cat.id)){
   const b=document.createElement('button');b.dataset.id=item.id
   b.innerHTML='<span>'+item.name+'</span><small style="opacity:.5">'+item.id.replace(/^(map|set)-/,'')+'</small>'
   b.onclick=()=>loadMap(item.id)
   listEl.appendChild(b)
  }
 }
}

function resize(){
 const w=main.clientWidth,h=main.clientHeight
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.setSize(w,h,false)
 cam.aspect=w/Math.max(1,h);cam.updateProjectionMatrix()
}

function draw(){
 cam.position.set(
  target.x+Math.sin(az)*Math.cos(el)*dist,
  target.y+Math.sin(el)*dist,
  target.z+Math.cos(az)*Math.cos(el)*dist
 )
 cam.lookAt(target)
 if(activeMap)activeMap.update(clock,cam.position)
 if(leadGroup&&leadGroup.visible){boActor.pose(clock,'idle',{travel:false});cleoActor.pose(clock,'idle',{travel:false})}
 renderer.render(scene,cam)
}

const keys={}
window.addEventListener('keydown',e=>{
 keys[e.code]=true
 const n=Number(e.key)
 if(n>=1&&n<=6&&activeMap?.meta.cameras?.[n-1]){
  applyCamPreset(activeMap.meta.cameras[n-1])
 }
})
window.addEventListener('keyup',e=>{keys[e.code]=false})
function stepFly(dt){
 const spd=(keys.ShiftLeft||keys.ShiftRight?160:55)*dt
 const fx=-Math.sin(az),fz=-Math.cos(az),rx=Math.cos(az),rz=-Math.sin(az)
 if(keys.KeyW||keys.ArrowUp){target.x+=fx*spd;target.z+=fz*spd}
 if(keys.KeyS||keys.ArrowDown){target.x-=fx*spd;target.z-=fz*spd}
 if(keys.KeyA||keys.ArrowLeft){target.x-=rx*spd;target.z-=rz*spd}
 if(keys.KeyD||keys.ArrowRight){target.x+=rx*spd;target.z+=rz*spd}
 if(keys.KeyE)target.y+=spd*.6
 if(keys.KeyQ)target.y=Math.max(0,target.y-spd*.6)
}
function loop(now){
 const dt=Math.min(.05,(now-prev)/1000);prev=now
 stepFly(dt)
 if(running){clock+=dt;if(autoSpin)az+=dt*.22}
 if(!window.batchCapture)draw()
 requestAnimationFrame(loop)
}

// Orbit + Right-click Pan + Wheel Zoom controls
let dragMode=0,lx=0,ly=0
renderer.domElement.oncontextmenu=e=>e.preventDefault()
renderer.domElement.onpointerdown=e=>{dragMode=e.button===2?2:1;lx=e.clientX;ly=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}
renderer.domElement.onpointermove=e=>{
 if(!dragMode)return
 const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY
 if(dragMode===1){az-=dx*.007;el=Math.max(-.12,Math.min(1.48,el+dy*.007))}
 else {
  const sp=dist*.0015
  target.x-=Math.cos(az)*dx*sp;target.z+=Math.sin(az)*dx*sp;target.y+=dy*sp
 }
}
renderer.domElement.onpointerup=()=>{dragMode=0}
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(4,Math.min(920,dist*(1+e.deltaY*.0012)))},{passive:false})

function setTimeMode(val){
 curTime=val
 $('timeSel').value=val;$('embedTimeSel').value=val
 if(activeMap)activeMap.setTimeOfDay(curTime)
}
function toggleLeads(){
 if(!leadGroup)return
 leadGroup.visible=!leadGroup.visible
 $('leadsBtn').classList.toggle('on',leadGroup.visible)
 $('embedLeadsBtn').classList.toggle('on',leadGroup.visible)
}
function toggleCutaway(){
 if(!activeMap||!activeMap.meta.hasCutaway)return
 const cur=activeMap.getCutaway().auto
 activeMap.setCutaway({auto:!cur,north:true,south:true,east:true,west:true,ceiling:false})
 $('cutBtn').classList.toggle('on',!cur)
 $('embedCutBtn').classList.toggle('on',!cur)
}
$('timeSel').onchange=e=>setTimeMode(e.target.value)
$('embedTimeSel').onchange=e=>setTimeMode(e.target.value)
$('leadsBtn').onclick=toggleLeads
$('embedLeadsBtn').onclick=toggleLeads
$('cutBtn').onclick=toggleCutaway
$('embedCutBtn').onclick=toggleCutaway
$('spinBtn').onclick=()=>{autoSpin=!autoSpin;$('spinBtn').classList.toggle('on',autoSpin)}
$('pauseBtn').onclick=()=>{running=!running;$('pauseBtn').classList.toggle('on',!running)}

// Embedded mode detection for Frame Studio iframe
const embedded=new URLSearchParams(location.search).has('embed')
if(embedded)document.body.classList.add('embedded')

// Keyboard presets handled in stepFly listener above

// Headless Playwright capture hook for automated quality verification & borderless cards
window.captureMapView=opts=>{
 window.batchCapture=true
 if(opts.id&&opts.id!==curId)loadMap(opts.id)
 if(opts.timeOfDay)setTimeMode(opts.timeOfDay)
 if(opts.camIndex!==undefined&&activeMap.meta.cameras?.[opts.camIndex])applyCamPreset(activeMap.meta.cameras[opts.camIndex])
 if(opts.az!==undefined)az=opts.az
 if(opts.el!==undefined)el=opts.el
 if(opts.dist!==undefined)dist=opts.dist
 if(opts.target)target.set(...opts.target)
 if(opts.leads!==undefined&&leadGroup)leadGroup.visible=opts.leads
 if(opts.time!==undefined)clock=opts.time
 draw()
 return opts.card?renderer.domElement.toDataURL('image/jpeg',0.91):activeMap.getStats()
}

renderSidebar()
resize()
window.onresize=resize
const initHash=location.hash.replace(/^#/,'')
loadMap(MAP_REGISTRY.some(r=>r.id===initHash)?initHash:'map-newyork')
window.addEventListener('hashchange',()=>{
 const h=location.hash.replace(/^#/,'')
 if(MAP_REGISTRY.some(r=>r.id===h)&&h!==curId)loadMap(h)
})
requestAnimationFrame(loop)
</script></html>`

fs.writeFileSync(path.join(outDir, 'WorldStudio.html'), html)
const mapsMeta = MAP_REGISTRY.map(r => ({ id: r.id, name: r.name, category: r.category }))
fs.writeFileSync(path.join(outDir, 'maps.json'), JSON.stringify(mapsMeta, null, 2))
console.log('Built WorldStudio.html & maps.json ->', path.join(outDir, 'WorldStudio.html'), `(${(html.length / 1024).toFixed(0)} KB, ${MAP_REGISTRY.length} maps)`)
