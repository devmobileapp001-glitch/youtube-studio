import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'

const dir=path.dirname(fileURLToPath(import.meta.url))
const req=createRequire(path.resolve('project.cjs'))
const lib=process.env.THREE_DIR||path.dirname(path.dirname(req.resolve('three')))
const threeB64=fs.readFileSync(path.join(lib,'build/three.module.min.js')).toString('base64')
const licensePath=path.join(lib,'LICENSE')

const singleTpl=(name,actorCode)=>`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PANTHEONIF · ${name} Toon 3D</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#141722;color:#faf7ef;font:15px system-ui}main{width:min(1180px,96vw,calc((100vh - 182px)*1.7778));margin:20px auto}header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}header{font-weight:650;letter-spacing:.075em}small,footer{font-size:13px;color:#b8c1d6}canvas{width:100%;display:block;border-radius:14px;cursor:grab;touch-action:none;margin:15px 0}button,select{cursor:pointer;padding:9px 13px;background:#252a39;border:1px solid #40465d;border-radius:8px;font:inherit;color:inherit}button.on,button:hover{background:#ffd691;color:#28223a}input{accent-color:#ffcf86;flex:1;min-width:90px}footer{margin-top:14px}#angle{font-variant-numeric:tabular-nums}@media(max-width:820px),(max-height:500px){main{width:96vw}button,select{font-size:12px;padding:7px}}
</style><main><header><span>PANTHEONIF　/　<span id="title">${name}</span></span><small id="angle"></small></header>
<div id="stage"></div><nav><span><button data-mode="idle" class="on">Đứng</button> <button data-mode="walk">Đi bộ</button> <button data-mode="run">Chạy</button></span>
<button id="play">Dừng</button><select id="speed" aria-label="Tốc độ"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option></select>
<button id="back">←</button><input id="bar" aria-label="Chu kỳ" type="range" min="0" max="999" value="0"><button id="next">→</button><button id="front">Góc trước</button><button id="reset">Góc ngang</button></nav>
<footer><span>Kéo để xoay · Cuộn để phóng to · Phím cách để dừng · ← → từng khung</span><span><button id="legs">Soi chân</button> <button id="face">Cận mặt</button></span></footer></main>
<script type="module">
import * as T from 'data:text/javascript;base64,${threeB64}'
${actorCode.replace(/<\/script/ig,'<\\/script')}
const actor=createActor(T),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,16/9,.04,90)
const get=id=>document.getElementById(id)
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,stencil:true})
const canvas=r.domElement
get('stage').appendChild(canvas)
r.setSize(1440,810,false)
scene.add(actor.root)
const fog='#e7e4f0'
scene.fog=new T.Fog(fog,9,24);scene.background=new T.Color(fog)
const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial({color:0xf1ece7}))
floor.rotation.x=-Math.PI/2;scene.add(floor)
const grid=new T.GridHelper(90,90,0xbcb4c6,0xd5ced6);grid.position.y=.001;scene.add(grid)
const ticks=new T.Group();scene.add(ticks)
for(let i=-14;i<=14;i++){
 let b=new T.Mesh(new T.BoxGeometry(.045,.002,.32),new T.MeshBasicMaterial({color:i%5===0?0xb06b43:0xa2949a}))
 b.position.set(i,.003,.85);ticks.add(b)
}
const shadow=new T.MeshBasicMaterial({color:0x493e68,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,stencilWrite:true,stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp})
const proj=new T.Matrix4().set(1,-.46,0,0,0,0,0,.005,0,-.53,1,0,0,0,0,1),sil=[]
actor.root.traverse(o=>{if(o.isMesh&&!o.userData.edge&&o.geometry.attributes.position.count>120){let a=new T.Mesh(o.geometry,shadow);a.matrixAutoUpdate=false;a.frustumCulled=false;scene.add(a);sil.push([o,a])}})
let modeView='face',time=0,mode='idle',active=true,az=1.22,el=.10,zoom=1,low=false
function draw(t,m,A,E,Z,L,mv=modeView){
 const result=actor.pose(t,m)
 const x=result.distance
 grid.position.x=ticks.position.x=Math.floor(x)
 actor.root.updateMatrixWorld(true)
 for(let [o,a] of sil)a.matrix.multiplyMatrices(proj,o.matrixWorld)
 const focus=new T.Vector3(x+(m==='run'?.22:.04),L?.66:1.42,0)
 if(L&&mv==='face'){actor.parts.head.getWorldPosition(focus);focus.y+=.03}
 cam.position.set(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)).multiplyScalar((L?(mv==='face'?2.85:3.35):6.75)*Z).add(focus)
 cam.lookAt(focus)
 r.render(scene,cam)
}
function refresh(){
 draw(time,mode,az,el,zoom,low)
 const f=(time*cycles[mode].hz)%1
 get('bar').value=f*1000;get('play').textContent=active?'Dừng':'Phát'
 get('angle').textContent=Math.round((az*180/Math.PI)%360)+'°　/　'+Math.floor(f*100)+'% chu kỳ'
}
let last=performance.now()
function tick(now){let dt=(now-last)/1000;last=now;if(active){time+=dt*Number(get('speed').value);time%=10/cycles[mode].hz;refresh()}requestAnimationFrame(tick)}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;time=0;active=true;for(let e of document.querySelectorAll('[data-mode]'))e.classList.toggle('on',e===b);refresh()}
get('play').onclick=()=>{active=!active;refresh()}
get('bar').oninput=e=>{active=false;time=(Math.floor(time*cycles[mode].hz)+e.target.value/1000)/cycles[mode].hz;refresh()}
function step(n){active=false;time+=n/30;if(time<0)time+=1/cycles[mode].hz;refresh()}
get('back').onclick=()=>step(-1);get('next').onclick=()=>step(1)
get('legs').onclick=()=>{low=!(low&&modeView==='legs');modeView='legs';get('legs').textContent=low?'Toàn thân':'Soi chân';get('face').textContent='Cận mặt';zoom=1;refresh()}
get('face').onclick=()=>{low=!(low&&modeView==='face');modeView='face';get('legs').textContent='Soi chân';get('face').textContent=low?'Toàn thân':'Cận mặt';zoom=1;refresh()}
get('front').onclick=()=>{az=Math.PI/2;el=.08;zoom=1;refresh()}
get('reset').onclick=()=>{az=0;el=.1;zoom=1;refresh()}
window.onkeydown=e=>{if(['Space','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(e.code==='Space')get('play').click();else step(e.code==='ArrowLeft'?-1:1)}}
let drag
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){az=drag[2]-(e.clientX-drag[0])*.009;el=Math.max(-.08,Math.min(.88,drag[3]+(e.clientY-drag[1])*.005));refresh()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(1.9,Math.max(.45,zoom*Math.exp(e.deltaY*.001)));refresh()}
window.capture=(w,t,m,a,e,l,mv='face')=>{active=false;if(canvas.width!==w)r.setSize(w,w*9/16,false);draw(t,m,a,e,1,l,mv);return canvas.toDataURL('image/jpeg',.95)}
if(!location.search){refresh();requestAnimationFrame(tick)}
</script></html>`

const boCode=fs.readFileSync(path.join(dir,'Bo/actor.mjs'),'utf8')
const cleoCode=fs.readFileSync(path.join(dir,'Cleo/actor.mjs'),'utf8')
fs.writeFileSync(path.join(dir,'Bo/viewer.html'),singleTpl('Bo',boCode))
fs.writeFileSync(path.join(dir,'Cleo/viewer.html'),singleTpl('Cleo',cleoCode))
fs.copyFileSync(licensePath,path.join(dir,'Bo/THREE-LICENSE.txt'))
fs.copyFileSync(licensePath,path.join(dir,'Cleo/THREE-LICENSE.txt'))
fs.copyFileSync(licensePath,path.join(dir,'THREE-LICENSE.txt'))

const wrapModule=(code,fnName)=>code
 .replace(/export const cycles=/g,'const _cycles_'+fnName+'=')
 .replace(/export function createActor/g,'function '+fnName)
 .replace(/<\/script/ig,'<\\/script')

const studioHtml=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PANTHEONIF · Bo & Cleo Toon 3D Studio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#141722;color:#faf7ef;font:15px system-ui}main{width:min(1220px,96vw,calc((100vh - 188px)*1.7778));margin:18px auto}header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}header{font-weight:650;letter-spacing:.06em}small,footer{font-size:13px;color:#b8c1d6}canvas{width:100%;display:block;border-radius:14px;cursor:grab;touch-action:none;margin:14px 0}button,select{cursor:pointer;padding:8px 13px;background:#252a39;border:1px solid #40465d;border-radius:8px;font:inherit;color:inherit}button.on,button:hover{background:#ffd691;color:#28223a}input{accent-color:#ffcf86;flex:1;min-width:90px}footer{margin-top:12px}#angle{font-variant-numeric:tabular-nums}@media(max-width:820px),(max-height:500px){main{width:96vw}button,select{font-size:12px;padding:6px 8px}}
</style><main><header><span>PANTHEONIF　/　BO &amp; CLEO TOON 3D</span>
<span><button data-who="both" class="on">Bo &amp; Cleo</button> <button data-who="bo">Bo</button> <button data-who="cleo">Cleo</button></span>
<small id="angle"></small></header>
<div id="stage"></div><nav><span><button data-mode="idle" class="on">Đứng</button> <button data-mode="walk">Đi bộ</button> <button data-mode="run">Chạy</button></span>
<button id="play">Dừng</button><select id="speed" aria-label="Tốc độ"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option></select>
<button id="back">←</button><input id="bar" aria-label="Chu kỳ" type="range" min="0" max="999" value="0"><button id="next">→</button><button id="front">Góc trước</button><button id="side">Góc ngang</button><button id="rear">Góc sau</button></nav>
<footer><span>Kéo để xoay 360° · Cuộn để phóng to · Phím cách để dừng · ← → từng khung</span><span><button id="legs">Soi chân</button> <button id="face">Cận mặt</button></span></footer></main>
<script type="module">
import * as T from 'data:text/javascript;base64,${threeB64}'
${wrapModule(boCode,'createBo')}
${wrapModule(cleoCode,'createCleo')}
const cycles=_cycles_createBo
const bo=createBo(T),cleo=createCleo(T)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,16/9,.04,90)
const get=id=>document.getElementById(id)
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,stencil:true})
const canvas=r.domElement
get('stage').appendChild(canvas)
r.setSize(1440,810,false)
scene.add(bo.root,cleo.root)
const fog='#e7e4f0'
scene.fog=new T.Fog(fog,10,26);scene.background=new T.Color(fog)
const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial({color:0xf1ece7}))
floor.rotation.x=-Math.PI/2;scene.add(floor)
const grid=new T.GridHelper(90,90,0xbcb4c6,0xd5ced6);grid.position.y=.001;scene.add(grid)
const shadow=new T.MeshBasicMaterial({color:0x493e68,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,stencilWrite:true,stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp})
const proj=new T.Matrix4().set(1,-.46,0,0,0,0,0,.005,0,-.53,1,0,0,0,0,1),sil=[]
for(const a of [bo,cleo])a.root.traverse(o=>{if(o.isMesh&&!o.userData.edge&&o.geometry.attributes.position.count>120){let s=new T.Mesh(o.geometry,shadow);s.matrixAutoUpdate=false;s.frustumCulled=false;scene.add(s);sil.push([o,s,a.root])}})
let who='both',modeView='face',time=0,mode='idle',active=true,az=Math.PI/2-.22,el=.09,zoom=1,low=false
function applyWho(){
 bo.root.visible=who!=='cleo';cleo.root.visible=who!=='bo'
 bo.root.position.set(0,0,who==='both'?.62:0)
 cleo.root.position.set(0,0,who==='both'?-.62:0)
 cleo.root.scale.setScalar(who==='both'?.95:1)
}
applyWho()
function draw(t,m,A,E,Z,L,W=who,mv=modeView){
 who=W;applyWho()
 const travel=false
 bo.pose(t,m,{travel});cleo.pose(t,m,{travel})
 bo.root.updateMatrixWorld(true);cleo.root.updateMatrixWorld(true)
 for(let [o,s,root] of sil){s.visible=root.visible;if(s.visible)s.matrix.multiplyMatrices(proj,o.matrixWorld)}
 const focus=new T.Vector3(0,L?(mv==='face'?2.18:.66):1.40,0)
 if(L&&mv==='face'&&who!=='both'){
  (who==='bo'?bo:cleo).parts.head.getWorldPosition(focus);focus.y+=.03
 }
 const dist=L?(mv==='face'?(who==='both'?4.1:2.8):3.4):(who==='both'?7.8:6.6)
 cam.position.set(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)).multiplyScalar(dist*Z).add(focus)
 cam.lookAt(focus)
 r.render(scene,cam)
}
function refresh(){
 draw(time,mode,az,el,zoom,low)
 const f=(time*cycles[mode].hz)%1
 get('bar').value=f*1000;get('play').textContent=active?'Dừng':'Phát'
 get('angle').textContent=Math.round(((az*180/Math.PI)%360+360)%360)+'°　/　'+Math.floor(f*100)+'%'
}
let last=performance.now()
function tick(now){let dt=(now-last)/1000;last=now;if(active){time+=dt*Number(get('speed').value);time%=10/cycles[mode].hz;refresh()}requestAnimationFrame(tick)}
for(const b of document.querySelectorAll('[data-who]'))b.onclick=()=>{who=b.dataset.who;for(let e of document.querySelectorAll('[data-who]'))e.classList.toggle('on',e===b);refresh()}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;time=0;active=true;for(let e of document.querySelectorAll('[data-mode]'))e.classList.toggle('on',e===b);refresh()}
get('play').onclick=()=>{active=!active;refresh()}
get('bar').oninput=e=>{active=false;time=(Math.floor(time*cycles[mode].hz)+e.target.value/1000)/cycles[mode].hz;refresh()}
function step(n){active=false;time+=n/30;if(time<0)time+=1/cycles[mode].hz;refresh()}
get('back').onclick=()=>step(-1);get('next').onclick=()=>step(1)
get('legs').onclick=()=>{low=!(low&&modeView==='legs');modeView='legs';get('legs').textContent=low?'Toàn thân':'Soi chân';get('face').textContent='Cận mặt';zoom=1;refresh()}
get('face').onclick=()=>{low=!(low&&modeView==='face');modeView='face';get('legs').textContent='Soi chân';get('face').textContent=low?'Toàn thân':'Cận mặt';zoom=1;refresh()}
get('front').onclick=()=>{az=Math.PI/2;el=.08;zoom=1;refresh()}
get('side').onclick=()=>{az=0;el=.09;zoom=1;refresh()}
get('rear').onclick=()=>{az=-Math.PI/2;el=.10;zoom=1;refresh()}
window.onkeydown=e=>{if(['Space','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(e.code==='Space')get('play').click();else step(e.code==='ArrowLeft'?-1:1)}}
let drag
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){az=drag[2]-(e.clientX-drag[0])*.009;el=Math.max(-.08,Math.min(.88,drag[3]+(e.clientY-drag[1])*.005));refresh()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(1.9,Math.max(.45,zoom*Math.exp(e.deltaY*.001)));refresh()}
window.capture=(w,t,m,a,e,l,W='both',mv='face')=>{active=false;if(canvas.width!==w)r.setSize(w,w*9/16,false);draw(t,m,a,e,1,l,W,mv);return canvas.toDataURL('image/jpeg',.95)}
if(!location.search){refresh();requestAnimationFrame(tick)}
</script></html>`

fs.writeFileSync(path.join(dir,'Studio.html'),studioHtml)
console.log('Built Bo/viewer.html, Cleo/viewer.html, Studio.html')
