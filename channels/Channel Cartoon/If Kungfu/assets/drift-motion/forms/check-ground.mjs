import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {forms,performer} from './sequence.mjs'
const a=performer(T,true),V=(...v)=>new T.Vector3(...v)
for(const m of forms.filter(m=>m.ground)){
 const report={}
 let last
 function check(k,v,t){if(!(k in report)||v>report[k][0])report[k]=[+v.toFixed(4),+t.toFixed(3)]}
 for(let i=0;i<=Math.ceil(m.duration*60);i++){
  const t=Math.min(m.duration,i/60),{q,joints,hip}=a.apply(m,t)
  check('ground',.41-a.parts.head.position.y,t)
  const angles=a.sides.flatMap(s=>[s.hand,s.thigh,s.shin,s.upper,s.lower].map(o=>o.quaternion.clone()))
  if(last)angles.forEach((v,k)=>check('angle',v.angleTo(last[k])*180/Math.PI,t))
  last=angles
  for(const [j,{a:start,k,b,e,w,shoulder}] of joints.entries()){
   check('knee',.103-k.y,t)
   check('hand',.045-w.y,t)
   check('shoeFloor',.085-b.y,t)
   check('elbow',.083-e.y,t)
   check('fold',k.clone().sub(start).angleTo(b.clone().sub(k))*180/Math.PI,t)
   if(q.seat===1)check('kneeGap',w.distanceTo(k.clone().add(V(-.097,.133,0))),t)
   if(q.hands[1]===.051)check('plant',w.distanceTo(V(.54,.051,j===0?-.342:.342)),t)
   if(['EX02','EX03'].includes(m.id)&&t>=m.keys[5].t&&t<=m.keys.at(-6).t)check('toes',Math.abs(b.x+1.075),t)
  }
 }
 console.log(m.id,report)
}
