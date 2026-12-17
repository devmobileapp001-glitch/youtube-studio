// ngày 2026-12-16 · QA · Toon World Kit · Kiểm tra khoảng hở trong cả chu kỳ giao thông.
import {createCityBlock,createMountainPeak} from '../assets/index.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const T=await import(pathToFileURL((process.env.THREE_DIR||decodeURIComponent(new URL('../../../If%20Kungfu/.toon-tools/node_modules/three',import.meta.url).pathname))+'/build/three.module.js'))
const city=createCityBlock(T)
const vehicles=['SedanCar','CityBus','SUVCar']
const groups=city.root.children.filter(x=>x.isGroup)
const box=o=>new T.Box3().setFromObject(o,!vehicles.includes(o.name))
const fixed=groups.filter(o=>!vehicles.includes(o.name))
const moving=vehicles.map(name=>groups.find(o=>o.name===name))
const envelopes=fixed.map(()=>new T.Box3())
let min=Infinity
for(let frame=0;frame<=24*30;frame++){
 const t=frame/30
 city.update(t)
 city.root.updateMatrixWorld(true)
 if(frame%60===0)fixed.forEach((o,i)=>envelopes[i].union(box(o)))
 const bounds=moving.map(box)
 bounds.forEach((b,j)=>{
  const at=moving[j].position
  assert(Math.abs(at.x)<=23.01&&Math.abs(at.z)<=19.51)
  for(let i=0;i<j;i++){
   const a=bounds[i]
   const gap=Math.hypot(...['x','z'].map(d=>Math.max(0,b.min[d]-a.max[d],a.min[d]-b.max[d])))
   min=Math.min(min,gap)
   assert(gap>.2,'Vehicles touching at '+t)
  }
  for(let k=0;k<fixed.length;k++)assert(!b.intersectsBox(envelopes[k]),vehicles[j]+' / '+fixed[k].name+' at '+t)
 })
}
for(let i=0;i<fixed.length;i++)for(let j=0;j<i;j++)
 if(envelopes[i].intersectsBox(envelopes[j])){console.error(fixed[i].name,fixed[j].name);process.exitCode=1}
const range=fixed.find(o=>o.name==='MountainRange')
console.log({frames:721,static:fixed.length,minGap:min,range:range.userData.forestCount,peak:createMountainPeak(T).root.userData.forestCount})
