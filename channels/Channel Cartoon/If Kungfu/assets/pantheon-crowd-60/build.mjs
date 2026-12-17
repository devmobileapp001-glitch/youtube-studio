import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {profile,roles,builds} from './crowd.mjs'

const dir=path.dirname(fileURLToPath(import.meta.url))
const lib=process.env.THREE_DIR||'/Users/user/youtube-studio/ThreeJS/node_modules/three'
const threeB64=fs.readFileSync(path.join(lib,'build/three.module.min.js')).toString('base64')
const crowdCode=fs.readFileSync(path.join(dir,'crowd.mjs'),'utf8').replace(/<\/script/ig,'<\\/script')
const boCode=fs.readFileSync(path.join(dir,'../pantheon-bo-cleo/Bo/actor.mjs'),'utf8')
 .replace(/export const cycles=/g,'const _boCycles=').replace(/export function createActor/g,'function createBo').replace(/<\/script/ig,'<\\/script')
const cleoCode=fs.readFileSync(path.join(dir,'../pantheon-bo-cleo/Cleo/actor.mjs'),'utf8')
 .replace(/export const cycles=/g,'const _cleoCycles=').replace(/export function createActor/g,'function createCleo').replace(/<\/script/ig,'<\\/script')

const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PANTHEONIF · Bộ 60 Nhân Vật Quần Chúng Toon 3D</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#161926;color:#faf7ef;font:14px system-ui}
header,footer{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:11px 14px;background:#1c2132;border-bottom:1px solid #2d344c}
footer{border-bottom:none;border-top:1px solid #2d344c;color:#c3cbe0;font-size:13px}
strong{letter-spacing:1.6px;margin-right:8px;color:#ffd691}
button,select{font:inherit;color:inherit;background:#2a3147;border:1px solid #454e6b;border-radius:8px;padding:7px 11px;cursor:pointer}
button.on,button:hover{background:#ffd691;color:#231e35;border-color:#ffd691}
main{position:relative;background:linear-gradient(#e5e2f0,#f3eee8 82%);overflow:hidden}
canvas{display:block;touch-action:none;cursor:grab}
label{position:absolute;transform:translateX(-50%);white-space:nowrap;text-align:center;cursor:pointer;font-weight:700;color:#231e35;text-shadow:0 1px 0 rgba(255,255,255,.85)}
small{display:block;font-weight:500;color:#4f546d}
input[type=range]{accent-color:#ffcf86}a#save{padding:7px 12px;border-radius:8px;background:#f07a2a;color:#fff;text-decoration:none;font-weight:600}
#note{min-width:64px;text-align:center;font-variant-numeric:tabular-nums}
</style>
<header>
 <strong>PANTHEONIF · CROWD 60</strong>
 <select id="role"><option value="-1">Mọi nhóm (60)</option></select>
 <select id="gender"><option value="-1">Nam &amp; Nữ</option><option value="0">Nam</option><option value="1">Nữ</option></select>
 <select id="shape"><option value="-1">Mọi vóc dáng</option></select>
 <select id="sort"><option>Thứ tự gốc</option><option>Thấp → cao</option><option>Cao → thấp</option></select>
 <span><button data-mode="idle" class="on">Đứng</button> <button data-mode="walk">Đi bộ</button> <button data-mode="run">Chạy</button></span>
 <button id="pair">So cùng Bo &amp; Cleo</button>
 <button id="all">Cả 60</button>
 <button id="back">‹</button><span id="note"></span><button id="next">›</button>
</header>
<main></main>
<footer>
 <button id="reset">Xem trang</button>
 <select id="speed"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option></select>
 <input id="angle" type="range" min="-180" max="180" value="0">
 <button id="pause">Tạm dừng</button>
 <span>Kéo ngang để xoay 360° · Bấm vào nhân vật để phóng to</span>
 <a id="save" hidden>Tải GLB</a>
</footer>
<script type="module">
import * as T from 'data:text/javascript;base64,${threeB64}'
${crowdCode}
${boCode}
${cleoCode}
const $=id=>document.getElementById(id),main=document.querySelector('main')
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
main.append(renderer.domElement)
for(const [id,values] of [['role',roles],['shape',builds]])values.forEach((v,i)=>$(id).add(new Option(v,i)))
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
const shadowMat=new T.MeshBasicMaterial({color:0x4b406b,transparent:true,opacity:.20}),circleGeo=new T.CircleGeometry(1,28)
const actors=Array.from({length:60},(_,i)=>{
 const a=createActor(T,i+1)
 const wrap=new T.Group();wrap.add(a.root)
 a.root.rotation.y=-Math.PI/2 // face +Z toward camera by default
 scene.add(wrap)
 const sh=new T.Mesh(circleGeo,shadowMat);sh.scale.set(.56,.09,1);sh.position.set(0,.03,-.45);scene.add(sh)
 return {actor:a,wrap,sh,p:a.profile}
})
// Bo & Cleo reference pair for direct scale & style comparison
const refBo=createBo(T),refCleo=createCleo(T)
const refs=[
 {actor:refBo,wrap:new T.Group(),sh:new T.Mesh(circleGeo,shadowMat),p:{id:0,code:'BO',cm:170,role:'Nhân vật chính',build:'PantheonIF',label:'Bo (Chính)'}},
 {actor:refCleo,wrap:new T.Group(),sh:new T.Mesh(circleGeo,shadowMat),p:{id:-1,code:'CLEO',cm:162,role:'Nhân vật chính',build:'PantheonIF',label:'Cleo (Chính)'}},
]
refCleo.root.scale.setScalar(.95)
for(const rf of refs){
 rf.wrap.add(rf.actor.root);rf.actor.root.rotation.y=-Math.PI/2;scene.add(rf.wrap)
 rf.sh.scale.set(.56,.09,1);rf.sh.position.set(0,.03,-.45);scene.add(rf.sh)
}

let page=0,one=null,many=false,withLeads=false,mode='idle',list=[],view=[],running=true,clock=0,prev=0,cols,rows,W,H,turn=0
function layout(){
 list=actors.filter(({p})=>{
  const rOk=$('role').value<0||p.r==$('role').value
  const gOk=$('gender').value<0||(p.female?1:0)==$('gender').value
  const bOk=$('shape').value<0||p.b==$('shape').value
  return rOk&&gOk&&bOk
 })
 const order=$('sort').selectedIndex
 if(order)list.sort((a,b)=>(order===1?1:-1)*(a.p.cm-b.p.cm))
 const small=innerWidth<760,n=small?6:12
 if(one)page=Math.max(0,Math.floor(list.indexOf(one)/n))
 if(withLeads){
  view=[refs[0],refs[1],actors[0],actors[1],actors[2],actors[3],actors[6],actors[12],actors[14],actors[21],actors[28],actors[35]]
 } else {
  view=one?[one]:many?list:list.slice(page*n,page*n+n)
 }
 cols=one?1:many?(small?6:12):small?3:6
 rows=Math.max(1,Math.ceil(view.length/cols))
 const headerH=document.querySelector('header').offsetHeight
 W=innerWidth;H=Math.max(innerHeight-headerH-64,rows*(many?158:small?245:290))
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(W,H)
 const unit=Math.min(W/cols/1.75,H/rows/4.05),X=W/unit,Y=H/unit
 Object.assign(camera,{left:-X/2,right:X/2,top:Y/2,bottom:-Y/2});camera.position.z=24;camera.updateProjectionMatrix()
 main.querySelectorAll('label').forEach(el=>el.remove())
 for(const a of [...actors,...refs])a.wrap.visible=a.sh.visible=false
 view.forEach((item,j)=>{
  const x=(j%cols+.5)/cols,y=(Math.floor(j/cols)+1)/rows
  const rowCount=Math.min(cols,view.length-Math.floor(j/cols)*cols)
  const xAdj=rowCount<cols?x+(cols-rowCount)/2/cols:x
  item.wrap.visible=item.sh.visible=true
  const wx=(xAdj-.5)*X,wy=(.5-y)*Y+.65
  item.wrap.position.set(wx,wy,0)
  item.sh.position.set(wx,wy+.04,-.5)
  const el=document.createElement('label'),p=item.p
  el.innerHTML=(p.id<=0?p.label:p.code)+(many?'':' · '+p.cm+' cm<small>'+(p.id<=0?p.role:p.role+' · '+p.build)+'</small>')
  el.style.cssText='left:'+(xAdj*100)+'%;top:'+(y*H-.54*unit)+'px;font-size:'+(many?10:Math.min(14,unit*.175))+'px'
  el.onclick=()=>{if(p.id>0){withLeads=false;$('pair').classList.remove('on');one=one===item?null:item;layout()}}
  main.append(el)
 })
 $('note').textContent=withLeads?'Bo & Cleo + 10':one?one.p.code:many?String(list.length):(page+1)+' / '+Math.max(1,Math.ceil(list.length/n))
 $('save').hidden=!one;if(one)$('save').href='models/'+one.p.code+'.glb'
 draw()
}
function draw(){
 for(const item of view){
  const t=clock+(item.p.id>0?item.p.id*.37:0)
  item.actor.pose(t,mode,{travel:false})
  item.wrap.rotation.y=turn
 }
 renderer.render(scene,camera)
}
function loop(t){
 if(running&&t-prev>16){clock+=(t-prev)*.001*Number($('speed').value);draw();prev=t}
 else if(!running)prev=t
 requestAnimationFrame(loop)
}
function reset(){one=null;page=0;many=false;withLeads=false;$('pair').classList.remove('on');$('all').classList.remove('on');layout()}
for(const id of ['role','gender','shape','sort'])$(id).onchange=reset
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;for(const e of document.querySelectorAll('[data-mode]'))e.classList.toggle('on',e===b);draw()}
$('reset').onclick=reset
$('pair').onclick=()=>{withLeads=!withLeads;many=false;one=null;$('pair').classList.toggle('on',withLeads);$('all').classList.remove('on');layout()}
$('all').onclick=()=>{many=!many;withLeads=false;one=null;$('all').classList.toggle('on',many);$('pair').classList.remove('on');layout()}
$('pause').onclick=()=>{$('pause').textContent=(running=!running)?'Tạm dừng':'Tiếp tục'}
for(const [id,d] of [['back',-1],['next',1]])$(id).onclick=()=>{
 withLeads=false;$('pair').classList.remove('on')
 if(one)one=list[(list.indexOf(one)+d+list.length)%list.length]
 else{many=false;$('all').classList.remove('on');const total=Math.max(1,Math.ceil(list.length/(innerWidth<760?6:12)));page=(page+d+total)%total}
 layout()
}
$('angle').oninput=e=>{turn=e.target.value*Math.PI/180;draw()}
let down
const canvas=renderer.domElement
canvas.onpointerdown=e=>{down=[e.offsetX,e.offsetY,turn];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(down){turn=down[2]+(e.offsetX-down[0])*.012;$('angle').value=Math.round(Math.atan2(Math.sin(turn),Math.cos(turn))*180/Math.PI);draw()}}
canvas.onpointerup=()=>down=null
canvas.onpointercancel=()=>down=null
window.captureMode=(opts={})=>{
 running=false
 $('role').value=opts.role??-1;$('gender').value=-1;$('shape').value=-1;$('sort').selectedIndex=0
 mode=opts.mode??'idle';turn=opts.turn??0;clock=opts.time??0
 many=!!opts.many;withLeads=!!opts.withLeads;one=opts.one?actors[opts.one-1]:null;page=opts.page??0
 layout()
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
onresize=layout;layout();requestAnimationFrame(loop)
</script></html>`

fs.writeFileSync(path.join(dir,'viewer.html'),html)
fs.copyFileSync(path.join(lib,'LICENSE'),path.join(dir,'THREE-LICENSE.txt'))

// Write catalog.csv and models.md
const csvRows=['id,code,label,role,gender,build,height_cm,hair_style,outfit,skirt,glasses,accessory,glb']
const mdLines=['# Danh mục 60 nhân vật quần chúng PantheonIF (GLB)', '', '| Mã | Tên gợi ý | Nhóm | Giới | Vóc dáng | Cao (cm) | Kiểu tóc | Trang phục | Tệp GLB |', '|---|---|---|---|---|---:|---|---|---|']
for(let i=1;i<=60;i++){
 const p=profile(i)
 const g=p.female?'Nu':'Nam'
 csvRows.push([p.id,p.code,`"${p.label}"`,`"${p.role}"`,g,`"${p.build}"`,p.cm,p.hairStyle,p.outfit,p.skirt,p.glasses,p.acc,`models/${p.code}.glb`].join(','))
 mdLines.push(`| ${p.code} | ${p.label} | ${p.role} | ${p.female?'Nữ':'Nam'} | ${p.build} | ${p.cm} | \`${p.hairStyle}\` | \`${p.outfit}\` | [${p.code}.glb](models/${p.code}.glb) |`)
}
fs.writeFileSync(path.join(dir,'catalog.csv'),csvRows.join('\n')+'\n')
fs.writeFileSync(path.join(dir,'models.md'),mdLines.join('\n')+'\n')
console.log('Built viewer.html, catalog.csv, models.md')
