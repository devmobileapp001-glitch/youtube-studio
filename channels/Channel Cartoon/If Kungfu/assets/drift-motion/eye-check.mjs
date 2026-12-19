import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../.toon-tools/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {rig,moves} from './motion.mjs'
import {performer,forms} from './forms/sequence.mjs'
for(const [path,list] of [['DriftPlus-126.glb',moves],['forms/DriftPlus-10.glb',forms],['forms/DriftPlus-Reactions.glb',forms],['forms/DriftPlus-TK01.glb',forms],['athletic/Athletic-10.glb',forms]]){
 const b=readFileSync(path),{scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const actor=list===moves?rig(T,true):performer(T,true)
 const mixer=new T.AnimationMixer(scene)
 let diff=0,count=0
 for(const clip of animations){
  const action=mixer.clipAction(clip).play(),m=list.find(m=>clip.name.startsWith(m.id))
  for(const f of [.07,.18,.45,.56,.69,.92]){
   const t=clip.duration*f
   action.time=t;mixer.update(0)
   if(m)actor.apply(m,t);else actor.cycleEyes(t,clip.name)
   for(const i of [0,3]){
    const mesh=scene.getObjectByName('EyeSurface'+i)
    const reference=actor.parts.face.children[i].children[0]
    if(mesh.morphTargetInfluences.length!==reference.morphTargetInfluences.length)throw Error('eye tracks missing')
    for(const j of [64,720,900,1400,2232,3100]){
     const pt=mesh.getVertexPosition(j,new T.Vector3())
     const base=reference.getVertexPosition(j,new T.Vector3())
     diff=Math.max(diff,pt.distanceTo(base))
    }
    count++
   }
  }
  action.stop()
 }
 console.log(path,animations.length,count,diff)
 if(!(diff<.006))process.exitCode=1
}
