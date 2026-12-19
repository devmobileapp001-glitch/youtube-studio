import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from './sequence.mjs'
const actor=performer(T,true),m=forms[4]
let last,slip=0,air=0,spread=Infinity,jump=0
for(let i=0;i<=Math.ceil(m.duration*60);i++){
 const t=Math.min(i/60,m.duration),{joints,p}=actor.apply(m,t)
 const feet=joints.map(({b,h})=>({b:b.clone(),h}))
 if(last)feet.forEach(({b,h},j)=>{
  if(h===0&&last[j].h===0)slip=Math.max(slip,last[j].b.distanceTo(b))
  jump=Math.max(jump,last[j].b.distanceTo(b))
 })
 spread=Math.min(spread,joints[0].w.distanceTo(joints[1].w))
 if(feet.every(f=>f.h>1e-6))air++
 last=feet
}
console.log({seconds:m.duration,steps:m.actions.filter(a=>a.stepPath.side).length,slip,air,spread,jump})
if(slip>.001||air||spread<.12||jump>.15)process.exitCode=1
