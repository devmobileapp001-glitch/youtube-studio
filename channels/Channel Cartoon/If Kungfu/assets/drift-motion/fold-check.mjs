import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig,moves} from './motion.mjs'
const a=rig(T),m=moves[11],V=()=>new T.Vector3()
const report={}
function min(k,d,t){if(!report[k]||d<report[k][0])report[k]=[+d.toFixed(4),+t.toFixed(4)]}
let last
for(let i=0;i<=Math.ceil(m.duration*120);i++){
 const t=i/120,{joints,hip,p}=a.apply(m,t)
 const q=a.sides.flatMap(s=>[s.upper,s.lower,s.hand].map(o=>o.quaternion.clone()))
 if(last)q.forEach((v,j)=>min('negativeAngularStep',-v.angleTo(last[j])*180/Math.PI,t))
 last=q
 const arms=joints.map(j=>[new T.Line3(j.shoulder,j.e),new T.Line3(j.e,j.w)])
 for(const [j,side] of a.sides.entries()){
 const elbow=joints[j].e.clone().sub(hip).applyQuaternion(a.parts.body.quaternion.clone().invert())
 min('elbowSide',elbow.z*side.s,t)
 const fore=arms[j][1],other=arms[1-j]
 for(let n=0;n<=24;n++){
 const v=fore.at(n/24,V())
 min('forearms',v.distanceTo(other[1].closestPointToPoint(v,true,V())),t)
 }
 side.hand.updateWorldMatrix(true,true)
 const v=V(),w=V()
 side.hand.traverse(o=>{
 if(!o.isMesh||o.userData.edge)return
 const pos=o.geometry.attributes.position
 for(let n=0;n<pos.count;n+=3){
 v.fromBufferAttribute(pos,n).applyMatrix4(o.matrixWorld)
 if(!Number.isFinite(v.x))throw Error('invalid hand')
 min('hand'+j+'Upper',v.distanceTo(other[0].closestPointToPoint(v,true,w)),t)
 min('hand'+j+'Fore',v.distanceTo(other[1].closestPointToPoint(v,true,w)),t)
 min('head',v.distanceTo(a.parts.head.position),t)
 }
 })
 }
}
console.log(report)
for(const [key,limit] of Object.entries({elbowSide:.24,forearms:.16,hand0Upper:.088,hand0Fore:.08,hand1Upper:.09,hand1Fore:.08,head:.45,negativeAngularStep:-15})){
 if(!(report[key][0]>=limit))throw Error(key)
}
