import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from '../forms/sequence.mjs'
const a=performer(T)
for(const m of forms.filter(m=>['EX02','EX03','RX14','RX15','RX16','RX17','RX18','RX19','RX20'].includes(m.id))){
 let y=1,tmin
 for(let t=0;t<m.duration;t+=1/60){
  a.apply(m,t)
  for(const side of a.sides){
   side.hand.updateWorldMatrix(true,true)
   side.hand.traverse(o=>{if(!o.isMesh||o.userData.edge)return
    const pos=o.geometry.attributes.position
    let v=new T.Vector3()
    for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)
      if(v.y<y){y=v.y;tmin=t}
    }
   })
  }
 }
 console.log(m.id,y,tmin)
 if(y<0)process.exitCode=1
}
