import fs from 'node:fs'
import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../.toon-tools/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {forms,performer as rig} from './sequence.mjs'
const hook=process.argv.includes('--hook')
const six=process.argv.includes('--six')
const rx=process.argv.includes('--reactions'),moves=forms.filter(m=>!!m.solo===hook&&!!m.react===rx&&(!six||!m.ground))
const bytes=fs.readFileSync(hook?'DriftPlus-TK01.glb':rx?'DriftPlus-Reactions.glb':six?'DriftPlus-6.glb':'DriftPlus-10.glb')
const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const mixer=new T.AnimationMixer(scene),a=rig(T,true)
let fabricError=0,err=0,count=0,rot=0,between=0,midPos=0,midRot=0
for(const [i,clip] of animations.entries()){
 if(!clip.validate())throw Error(clip.name)
 const action=mixer.clipAction(clip).setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 if(i>=3){
 const m=moves[i-3]
 if(!clip.name.startsWith(m.id))throw Error(m.id)
 for(const [j,mark] of m.keys.entries()){
  for(const middle of j?[true,false]:[false]){
  const t=middle?(mark.t+m.keys[j-1].t)*.5:mark.t
  action.paused=false;action.time=t;mixer.update(0);const sampled=a.apply(m,t);scene.updateMatrixWorld();a.root.updateMatrixWorld()
  const shirt=scene.getObjectByName('shirt')
  if(shirt.morphTargetInfluences.length!==60+sampled.p.fabric.length)throw Error('missing shirt weights')
  for(let j=0;j<sampled.p.fabric.length;j++)fabricError=Math.max(fabricError,Math.abs(shirt.morphTargetInfluences[60+j]-sampled.p.fabric[j]))
  for(const k of ['head','shirt','body','Left_hand','Right_hand','Left_shin','Right_shin','Left_shoe','Right_shoe']){
   const u=scene.getObjectByName(k),v=a.root.getObjectByName(k)
   const distance=u.getWorldPosition(new T.Vector3()).distanceTo(v.getWorldPosition(new T.Vector3()))
   if(middle){midPos=Math.max(midPos,distance);midRot=Math.max(midRot,u.quaternion.clone().normalize().angleTo(v.quaternion));continue}
   err=Math.max(err,distance)
   rot=Math.max(rot,u.quaternion.clone().normalize().angleTo(v.quaternion))
  }
  if(middle)between++;else count++
  }
 }
 }
 action.stop()
}
console.log({clips:animations.length,fabricError,count,err,rot,between,midPos,midRotDeg:midRot*180/Math.PI})
if(fabricError>.04||err>.001||rot>.001||animations.length!==moves.length+3)process.exit(1)
