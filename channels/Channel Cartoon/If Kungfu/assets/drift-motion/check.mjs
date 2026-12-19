import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig,moves} from './motion.mjs'
import fs from 'node:fs'
const a=rig(T,true)
const rows=[]
for(const m of moves){
 let prev,err=0,spd=0,low=20,d=10,mt=0,pass=0,foot=0
 const n=Math.ceil(m.duration*60)
 for(let i=0;i<=n;i++){
  const t=m.duration*i/n,{hip,joints,p}=a.apply(m,t)
  low=Math.min(low,hip.y)
  const v=[]
  for(const [j,{a:start,k,b,shoulder,e,w,h}] of joints.entries()){
   v.push(k.clone(),b.clone(),e.clone(),w.clone())
   const {x,z,floor}=joints[j].plant;let tar=[x,floor,z]
   if(h<1e-7)err=Math.max(err,Math.hypot(b.x-tar[0],b.z-tar[2],b.y-tar[1]))
   foot=Math.max(foot,Math.hypot(b.x-tar[0],b.z-tar[2]))
   d=Math.min(d,w.distanceTo(a.parts.head.position),e.distanceTo(a.parts.head.position))
  }
  if(prev)for(let j=0;j<v.length;j++){let s=prev[j].distanceTo(v[j]);if(s>spd){spd=s;mt=t;pass=j}}
  prev=v
 }
 rows.push([m.id,m.name,n+1,...[spd,mt,pass,low,err,d,foot].map(x=>+x.toFixed(4))])
}
for(const j of [3,7,9])console.log(j,rows.toSorted((a,b)=>b[j]-a[j]).slice(0,6))
fs.writeFileSync('qa.csv','id,name,samples,max_joint_step,time,joint,min_hip_y,plant_error,min_head_distance,ankle_vs_ik_reference\n'+rows.map(r=>r.map(x=>typeof x==='string'?JSON.stringify(x):x).join(',')).join('\n'))
