import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig,moves} from './motion.mjs'
import {performer,forms} from './forms/sequence.mjs'
const a=performer(T),b=rig(T)
const V=()=>new T.Vector3()
const v=V(),delta=V(),axis=V()
let frames=0,failed=0
for(const m of [...moves,...forms]){
 const r=m.id.startsWith('DP')?b:a,shirt=r.parts.shirt
 let max=-1,info
 for(let t=0;t<m.duration;t+=1/60){
  const {joints}=r.apply(m,t)
  const inv=shirt.quaternion.clone().invert()
  const local=p=>p.clone().sub(shirt.position).applyQuaternion(inv)
  let penetration=-1
  for(const j of joints){
   for(const [u,w,r1,r2] of [[local(j.a),local(j.k),.112,.095],[local(j.k),local(j.b),.091,.071]]){
    axis.subVectors(w,u)
    const L=axis.lengthSq()
    for(let i=0;i<65*41;i+=1){
     v.fromBufferAttribute(shirt.geometry.attributes.position,i)
     delta.subVectors(v,u)
     const h=Math.min(1,Math.max(0,delta.dot(axis)/L))
     const d=delta.addScaledVector(axis,-h).lengthSq()
     if(d>.02)continue
     const depth=r1+(r2-r1)*h-Math.sqrt(d)
     penetration=Math.max(penetration,depth)
     if(depth>max){max=depth;info=[t.toFixed(3),i%65,Math.floor(i/65),h.toFixed(2)]}
    }
   }
  }
  frames++;if(penetration>0)failed++
 }
 if(max>0)console.log(m.id,max.toFixed(4),...info)
}
console.log('frames',frames,'overlaps',failed)
if(failed)process.exitCode=1
