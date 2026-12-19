import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from './sequence.mjs'
const r=performer(T,true)
for(const m of [forms[1],forms[4],forms[5]]){
 let last,max=0,details,wide=0,straight=0,min=1,near
 for(let i=0;i<=m.duration*60;i++){
 const t=i/60,{joints,p}=r.apply(m,t)
 const q=r.sides.flatMap(s=>[s.upper,s.lower,s.hand,s.shin,s.thigh].map(o=>o.quaternion.clone()))
 for(const [j,{w,e,shoulder}] of joints.entries()){
 const tip=new T.Vector3(0,-.18,0).applyQuaternion(r.sides[j].hand.quaternion).add(w)
 const gap=tip.distanceTo(r.parts.head.position)
 if(gap<min){min=gap;near=[t,j,p[j?'r':'l'].map(x=>+x.toFixed(2))]}
 if(w.distanceTo(shoulder)>.804)straight++
 }
 if(joints[0].w.distanceTo(joints[1].w)>.95)wide++
 if(last)q.forEach((v,k)=>{const d=v.angleTo(last[k])*180/Math.PI;if(d>max){max=d;details=[t,k,p[k>4?'r':'l'].map(x=>+x.toFixed(2))]}})
 last=q
 }
 console.log(m.id,{max,details,min,near,wide,straight})
}
