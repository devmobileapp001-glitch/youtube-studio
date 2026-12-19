import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from './sequence.mjs'
const r=performer(T,true),m=forms.find(m=>m.solo),l=m.leaps[0]
let last,worst=0,detail
for(let i=0;i<=180;i++){
 const t=i/60
 const {hip,p}=r.apply(m,t)
 const q=r.sides.flatMap(s=>[s.upper,s.lower,s.hand,s.shin,s.thigh,s.shoe].map(o=>o.quaternion.clone()))
 if(last)q.forEach((v,k)=>{const d=v.angleTo(last[k])*180/Math.PI;if(d>worst){worst=d;detail=[t,k]}})
 last=q
}
console.log(worst,detail)
for(const f of [.285,.445,.562,.61,.656,.68,.7,.754,.836]){
 const {p}=r.apply(m,l.start+f*(l.end-l.start))
 r.root.updateMatrixWorld()
 const shoe=r.sides[1].shoe
 console.log(f,...[shoe.localToWorld(new T.Vector3(-.09,0,0)),shoe.localToWorld(new T.Vector3(.16,0,0)),r.parts.head.getWorldPosition(new T.Vector3())].map(v=>v.toArray().map(x=>x.toFixed(2)).join(',')))
}
