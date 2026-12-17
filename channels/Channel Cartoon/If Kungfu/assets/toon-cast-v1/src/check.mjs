import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
const T=await import(pathToFileURL(process.env.THREE_DIR?path.resolve(process.env.THREE_DIR,'build/three.module.js'):createRequire(path.resolve('local.cjs')).resolve('three')).href)
const {createActor,cycles}=await import(pathToFileURL(path.resolve(process.argv[2],'actor.mjs')))
const a=createActor(T)
for(const mode of ['walk','run']){
 let previous=[],maxDrift=0,reachError=0,depth=0,both=0,air=0,opposite=0,minY=Infinity,peak=0
 let snapshots=[]
 const N=240
 for(let j=0;j<=N;j++){
  const f=a.pose(j/(N*cycles[mode].hz),mode)
  a.root.updateMatrixWorld(true)
  let support=0
  a.sides.forEach(({shoe,upper,lower,thigh,shin},i)=>{
   const foot=f.feet[i],x=shoe.matrixWorld.elements[12],theta=shoe.rotation.z
   const y=shoe.matrixWorld.elements[13]
   let min=Infinity
   for(const o of shoe.children.slice(0,3)){
    const v=o.geometry.attributes.position,m=o.matrixWorld.elements
    for(let vtx=0;vtx<v.count;vtx++)min=Math.min(min,m[1]*v.getX(vtx)+m[5]*v.getY(vtx)+m[9]*v.getZ(vtx)+m[13])
   }
   minY=Math.min(minY,min)
   const last=previous[i]
   if(foot.ground){
    support++
    depth=Math.max(depth,Math.abs(min))
    // Rolling around the lowest point gives dx + h * dTheta = 0.
    if(last?.ground)maxDrift=Math.max(maxDrift,Math.abs(x-last.x+(theta-last.theta)*(y+last.y)*.5))
   }
   previous[i]={x,y,theta,ground:foot.ground}
   reachError=Math.max(reachError,Math.abs(thigh.scale.y-.535),Math.abs(shin.scale.y-.535),Math.abs(upper.scale.y-.406),Math.abs(lower.scale.y-.407))
   if(j===0)snapshots[i]=shoe.position.clone()
   if(j===N)peak=Math.max(peak,shoe.position.distanceTo(snapshots[i]))
  })
  if(j<N){if(support===2)both++;if(!support)air++
   if((a.sides[0].hand.position.x-a.sides[1].hand.position.x)*(f.feet[0].point.x-f.feet[1].point.x)<0)opposite++}
  if(!a.parts.shirt.geometry.attributes.position.array.every(Number.isFinite))throw Error('Invalid cloth')
 }
 const ok=depth<.001&&minY>=-.00001&&maxDrift<.0001&&reachError<.0001&&peak<.00001&&opposite>N*.68&&(mode==='walk'?both>0&&air===0:air>0&&both===0)
 console.log(JSON.stringify({mode,ok,samples:N,doubleSupport:both,flight:air,opposite,maxRollingResidual:maxDrift,maxSoleGap:depth,minSoleY:minY,segmentError:reachError,loopError:peak}))
 if(!ok)process.exitCode=1
}
