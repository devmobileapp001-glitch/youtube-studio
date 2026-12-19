import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig,moves} from './motion.mjs'
const a=rig(T,true),v=x=>x.toArray().map(y=>y.toFixed(2)).join(' ')
for(const id of [16,29,48,49]){
 const m=moves[id-1]
 console.log(m.name)
 for(let i=0;i<=10;i++){
 const {hip,joints,p}=a.apply(m,m.duration*i/10)
 console.log((m.duration*i/10).toFixed(2),v(hip),'|',v(joints[0].k),'|',v(joints[1].k),'|',v(joints[1].b))
 }
}
