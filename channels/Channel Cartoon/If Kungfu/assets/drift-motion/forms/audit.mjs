import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {performer as rig,forms as moves} from './sequence.mjs'
import fs from 'node:fs'
const a=rig(T,true),deg=180/Math.PI,V=(...p)=>new T.Vector3(...p)
const rows=[],all={}
for(const move of moves.filter(m=>!m.ground&&!m.react)){
 const n=Math.ceil(move.duration*60),data={pivotDrift:0}
 let last,prev,angles=[]
 const points=t=>{
  a.apply(move,t);a.root.updateMatrixWorld()
  return [a.parts.head,a.parts.body,...a.sides.flatMap(o=>[o.hand,o.lower,o.shin,o.shoe])].map(o=>o.getWorldPosition(V()))
 }
 const gap=(a,b)=>Math.max(...a.map((v,j)=>v.distanceTo(b[j])))
 data.seam=gap(points(0),points(move.duration))
 data.join=Math.max(...move.keys.map(k=>gap(points(k.t-1e-7),points(k.t+1e-7))))
 console.log(move.id,n+1,data.seam,data.join)
 for(let i=0;i<=n;i++){
  const t=move.duration*i/n,{hip,joints,p,leg,x,z}=a.apply(move,t),head=a.parts.head
  function measure(k,x){
   if(!Number.isFinite(x))throw Error(move.id+k)
   if(data[k]===undefined||data[k]<x)data[k]=x
   if(!all[k]||all[k][0]<x)all[k]=[+x.toFixed(6),move.id,+t.toFixed(3)]
  }
  const quats=[head,a.parts.body,a.parts.pelvis,...a.sides.flatMap(s=>[s.hand,s.upper,s.lower,s.thigh,s.shin,s.shoe])].map(o=>o.quaternion.clone())
  if(last)quats.forEach((q,j)=>measure(j<3?['headStep','bodyStep','pelvisStep'][j]:'limbStep',q.angleTo(last[j])*deg))
  last=quats
  const headDir=V(0,0,1).applyQuaternion(head.quaternion)
  angles.push(Math.asin(headDir.y)*deg)
  measure('neckYaw',Math.abs(Math.atan2(Math.sin(head.rotation.y-Math.PI/2-p.turn),Math.cos(head.rotation.y-Math.PI/2-p.turn)))*deg)
  const relative=head.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-Math.PI/2))
  measure('neckTotal',relative.angleTo(a.parts.body.quaternion)*deg)
  measure('spineTwist',Math.abs(p.turn-p.hips)*deg)
  for(const [j,{a:start,k,b,shoulder,e,w,h}] of joints.entries()){
   const foot=j?p.b:p.a
   const flex=(x,y,z)=>y.clone().sub(x).angleTo(z.clone().sub(y))*deg
   measure('knee',flex(start,k,b));measure('elbow',flex(shoulder,e,w))
   measure('wrist',V(0,-1,0).applyQuaternion(a.sides[j].hand.quaternion).angleTo(w.clone().sub(e))*deg)
   measure('lengthError',Math.max(Math.abs(.535-k.distanceTo(start)),Math.abs(.535-b.distanceTo(k)),Math.abs(.4065-e.distanceTo(shoulder)),Math.abs(.4065-w.distanceTo(e))))
   const shoe=a.sides[j].shoe,plant=joints[j].plant
   const normal=V(0,1,0).applyQuaternion(shoe.quaternion.clone().invert())
   const drop=Math.max(...[[.057,-.043,.167,.042,.093],[.067,-.019,.156,.059,.091],[-.012,.021,.094,.087,.086]].map(([x,y,r,s,z])=>Math.hypot(normal.x*r,normal.y*s,normal.z*z)-normal.x*x-normal.y*y))
   measure('belowFloor',Math.max(0,drop-b.y-p.air))
   if(h<1e-7){
    measure('plant',Math.hypot(b.x-plant.x,b.z-plant.z,b.y-plant.floor))
    if(leg===-a.sides[j].s||j===1&&p.rear>0){
     const yaw=leg===-a.sides[j].s?move.keys[0].p[j?'b':'a'][3]:foot[3]
     const tip=V(.117,-.085,0).applyQuaternion(shoe.quaternion).add(b)
     measure('pivotDrift',Math.hypot(tip.x-foot[0]-.117*Math.cos(yaw),tip.z-foot[2]-.117*Math.sin(yaw)))
    }
   }
   const arm=new T.Line3(e,w).closestPointToPoint(head.position,true,V())
   measure('faceOverlap',Math.max(0,.475-head.position.distanceTo(arm)))
   const tip=V(0,-.14,0).applyQuaternion(a.sides[j].hand.quaternion).add(w)
   measure('fistOverlap',Math.max(0,.449-head.position.distanceTo(tip)))
  }
  measure('distance',Math.hypot(x,z))
  measure('ankleGap',Math.max(0,.18-joints[0].b.distanceTo(joints[1].b)))
 }
 data.pitchRange=Math.max(...angles)-Math.min(...angles)
 rows.push({id:move.id,...data})
}
console.log(all,'pitch<1',rows.filter(r=>r.pitchRange<1).length)
const keys=Object.keys(rows[0])
fs.writeFileSync(process.argv[2]||'audit.csv',keys.join(',')+'\n'+rows.map(r=>keys.map(k=>k==='id'?r[k]:r[k].toFixed(5)).join(',')).join('\n'))
