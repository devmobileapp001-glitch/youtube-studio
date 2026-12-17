// 2026-12-13 | V16 | controller and rotation checks
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {render,moves,cast} from './rig.mjs'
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
els.zoom.onclick()
assert(!els.canvas.innerHTML.includes('viewBox="0 0 600 840"'))
els.next.onclick()
assert(els.canvas.innerHTML.includes('id="Atlas"'))
els.zoom.onclick()
for(let index=Number(process.argv[2]||0);index<cast.length;index+=Number(process.argv[3]||1)){
 els.person.value=index;els.person.onchange()
 assert.equal(els.canvas.innerHTML,vm.runInNewContext('render({...state(),index:'+index+'})',context))
 for(let mode=0;mode<moves.length;mode++){
 if(process.argv[4]!==undefined&&mode!==Number(process.argv[4]))continue
 if(mode===11){
  // A planted ankle has constant front and side projections, including at full reach.
  for(const angle of [0,90])for(const phase of [0,.14,.24,.35,.42,.493,.58,.69,.81,.9,1]){
   const pose=render({index,mode,phase,angle,bones:true})
   const expected=angle===90?290:300+(cast[index][12]?.body?.stance??68)
   assert(pose.includes('L'+expected+' 741" fill="none" stroke="#16f9d7"'),JSON.stringify({index,angle,phase,expected}))
  }
 }
 for(let angle=0;angle<360;angle+=15){
 let options={index,mode,phase:(angle%83)/83,angle,pitch:28*Math.sin(angle*.1)}
 let svg=render(options)
 if(cast[index][12]?.body?.skirt){
  const hem=svg.indexOf('id="Skirt"')
  assert(hem>0&&svg.includes('clip-path="url(#hemClip)"'))
  for(const side of ['Left','Right']){
   const leg=svg.indexOf('id="'+side+'Leg"')
   assert(leg>=0&&leg<hem,JSON.stringify(options))
  }
 }
 if(index>=13&&angle%45===0){
  const wires=index=>render({...options,index,bones:true,look:angle%90?60:-60}).split('#16f9d7').slice(1).join('#16f9d7')
  const ref=wires(1),actual=wires(index)
  assert(ref.length>1000&&actual.split('#16f9d7').length===ref.split('#16f9d7').length)
  assert(!/NaN|undefined|Infinity/.test(actual))
  const pose=render({...options,index,bones:true})
  const segments=[...pose.matchAll(/<path d="M([-.0-9]+) ([-.0-9]+)L([-.0-9]+) ([-.0-9]+)" fill="none" stroke="#16f9d7"/g)].map(m=>m.slice(1).map(Number))
  assert(segments.length>30)
  for(const side of ['Left','Right'])for(const finger of ['Thumb','Little','Ring','Middle','Index'])assert(pose.includes('id="'+side+'Hand'+finger+'"'))
  if(angle===0&&[0,1,3,4,6].includes(mode)){
   const offset=mode===3?110:cast[index][12].body.stance
   for(const k of [-1,1])assert(segments.some(([x,y])=>Math.abs(x-300-k*offset)<.2&&Math.abs(y-741)<.2),JSON.stringify(options))
  }
  if(mode===2&&angle===0){
   const {strideWidth,stance}=cast[index][12].body
   assert(strideWidth>=25&&strideWidth<stance)
   for(const k of [-1,1])assert(segments.some(([x,y])=>Math.abs(x-300-k*strideWidth)<.2&&Math.abs(y-741)<.2))
  }
  if(mode===0&&angle===0){
   const {shoulder,hip,spine,heads,stance,slimHands}=cast[index][12].body
   const close=(a,b)=>Math.abs(a-b)<.12
   const has=(x,y,u,v)=>segments.some(s=>s.every((n,j)=>close(n,[x,y,u,v][j])))
   const mid=300+.12*stance,top=246-17*spine/147,base=246+128*spine/147
   const skull=704/(196*heads)
   assert(heads>=4.93&&heads<=5.36)
   assert(stance>=27&&stance<=(slimHands?34:48))
   assert(has(mid,base,mid,top))
   assert(has(mid,246-22*spine/147,mid,74+97*skull))
   for(const k of [-1,1]){
    assert(has(mid,top,mid+k*shoulder,246))
    assert(has(mid,base,mid+k*hip*.49,246+spine))
   }
  }
 }
 assert(!/NaN|undefined|Infinity/.test(svg))
 for(const side of ['Left','Right']){
  if(index>=13){
   assert(svg.includes('id="'+side+'FootShoe"'))
   assert(!svg.includes(side+'FootToe'))
  }else for(let j=1;j<=5;j++)assert(svg.includes(side+'FootToe'+j))
 }
 for(let part of ['LeftArm','RightArm','LeftLeg','RightLeg','Head','Chest'])assert(svg.includes('id="'+part+'"'))
 for(let pitch of angle%90===0?[-28,0,28]:[options.pitch]){
 let pic=new Resvg(render({...options,pitch}),{font:{loadSystemFonts:false},fitTo:{mode:'width',value:120}}).render()
 let raw=pic.pixels,filled=0
 for(let i=3;i<raw.length;i+=4)if(raw[i]>128){
  filled++
  const j=(i-3)/4
  assert(j%120!==0&&j%120!==119&&j>=120&&j<120*(pic.height-1),JSON.stringify({...options,pitch}))
 }
 const zoom=Number(svg.match(/data-zoom="([.0-9]+)"/)?.[1]||1)
 assert(filled>900*zoom*zoom,JSON.stringify({...options,pitch,filled,zoom}))
 count++
 }
 }
}
}
console.log('Passed',count,'frames and',els.motion.children.length,'modes')
