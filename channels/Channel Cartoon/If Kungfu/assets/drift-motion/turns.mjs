import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig,moves} from './motion.mjs'
const a=rig(T,true)
const out=[]
for(const m of moves){
 let best=0,detail,prev
 for(let i=0;i<=m.duration*60;i++){
  a.apply(m,i/60)
  let curr=a.sides.flatMap(s=>['hand','upper','lower','thigh','shin'].map(k=>s[k].quaternion.clone()))
  if(prev)curr.forEach((q,j)=>{let d=q.angleTo(prev[j]);if(d>best){best=d;detail=[m.id,m.name,i/60,j,d]}})
  prev=curr
 }
 out.push(detail)
}
console.log(out.sort((a,b)=>b[4]-a[4]).slice(0,12))
