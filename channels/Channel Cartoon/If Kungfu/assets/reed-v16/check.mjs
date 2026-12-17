// 2026-12-13 | V16 | controller and rotation checks
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {render,moves} from './rig.mjs'
import {createRequire} from 'node:module'
const {Resvg}=createRequire(import.meta.url)(process.env.RESVG||'@resvg/resvg-js')
let els={},next
function mock(){return {children:[],append(b){this.children.push(b)},insertAdjacentHTML(){},setPointerCapture(){}}}
const context={document:{createElement:mock,getElementById:id=>els[id]??=mock()},performance,requestAnimationFrame:fn=>next=fn}
vm.runInNewContext(fs.readFileSync('Studio.html','utf8').split('<script>')[1].split('</script>')[0],context)
let count=0
for(let b of els.motion.children){
 b.onclick()
 let last=els.canvas.innerHTML
 next(performance.now()+20)
 assert.notEqual(last,els.canvas.innerHTML)
 for(let id of ['time','yaw','pitch','curl','look','rate']){
 els[id].value={time:456,yaw:57,pitch:15,curl:80,look:12,rate:90}[id];els[id].oninput()
 }
 for(let id of ['rig','reset','turn','play'])els[id].onclick()
 assert(els.canvas.innerHTML.includes('<svg'))
}
for(let index=0;index<13;index++){
 els.person.value=index;els.person.onchange()
 assert.equal(els.canvas.innerHTML,vm.runInNewContext('render({...state(),index:'+index+'})',context))
 for(let mode=0;mode<moves.length;mode++){
 for(let angle=0;angle<360;angle+=15){
 let options={index,mode,phase:(angle%83)/83,angle,pitch:28*Math.sin(angle*.1)}
 let svg=render(options)
 assert(!/NaN|undefined|Infinity/.test(svg))
 for(let side of ['Left','Right'])for(let j=1;j<=5;j++)assert(svg.includes(side+'FootToe'+j))
 for(let part of ['LeftArm','RightArm','LeftLeg','RightLeg','Head','Chest'])assert(svg.includes('id="'+part+'"'))
 for(let pitch of angle%90===0?[-28,0,28]:[options.pitch]){
 let pic=new Resvg(render({...options,pitch}),{font:{loadSystemFonts:false},fitTo:{mode:'width',value:120}}).render()
 let raw=pic.pixels,filled=0
 for(let i=3;i<raw.length;i+=4)if(raw[i]>128){
  filled++
  const j=(i-3)/4
  assert(j%120!==0&&j%120!==119&&j>=120&&j<120*(pic.height-1),JSON.stringify({...options,pitch}))
 }
 assert(filled>900)
 count++
 }
 }
}
}
console.log('Passed',count,'frames and',els.motion.children.length,'modes')
