import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from './sequence.mjs'
import fs from 'node:fs'
const a=performer(T,true)
const rows=['id,name,impact_s,ground_s,end_x,end_z,duration_s']
for(const m of forms.filter(m=>m.react)){
 const min={},at={}
 function check(k,v,t){
  if(!Number.isFinite(v))throw Error(m.id+k)
  if(!(k in min)||v<min[k]){min[k]=v;at[k]=t}
 }
 for(let i=0;i<=Math.ceil(m.duration*120);i++){
  const t=Math.min(m.duration,i/120),{joints,elevation:h,hip,x,z}=a.apply(m,t)
  check('head',a.parts.head.position.y+h-.41,t)
  for(const [j,{k,b,e,w,plant}] of joints.entries()){
   check('knee',k.y+h-.103,t)
   check('elbow',e.y+h-.083,t)
   check('shoe',b.y+h-plant.floor,t)
   check('hand',new T.Vector3(0,-.18,0).applyQuaternion(a.sides[j].hand.quaternion).add(w).y+h-.04,t)
  }
  if(t===m.duration&&m.travelEnd&&Math.hypot(x+hip.x-m.travelEnd[0],z+hip.z-m.travelEnd[1])>.01)throw Error(m.id)
 }
 const cues=kind=>m.events.filter(e=>e.kind===kind).map(e=>e.at.toFixed(3)).join('|')
 rows.push([m.id,m.name,cues('impact'),cues('ground'),...(m.travelEnd||[0,0]),m.duration.toFixed(3)].join(','))
 console.log(m.id,...Object.keys(min).map(k=>k+' '+min[k].toFixed(3)+'@'+at[k].toFixed(2)))
 if(Math.min(...Object.values(min))<-.01)process.exitCode=1
}
fs.writeFileSync('hit-timing.csv',rows.join('\n')+'\n')
