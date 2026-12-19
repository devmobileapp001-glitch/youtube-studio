import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../.toon-tools/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import fs from 'node:fs'
import {rig,moves} from './motion.mjs'
const load=async path=>{
 const bytes=fs.readFileSync(path)
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 return {mesh:scene.getObjectByName('shirt'),animations,mixer:new T.AnimationMixer(scene)}
}
const src=await load('../magic-toon-v6/DriftPlus/model.glb'),dest=await load('DriftPlus-126.glb'),model=rig(T)
function play(g,i,t){
 const a=g.mixer.clipAction(g.animations[i]).play()
 a.time=t;g.mixer.update(0)
 g.mesh.updateWorldMatrix(true,false)
 return a
}
let err=0,n=0
function compare(a,b){
 for(let i=0;i<2665;i+=19){
  const v=a.getVertexPosition(i,new T.Vector3()).applyMatrix4(a.matrixWorld)
  const w=b.getVertexPosition(i,new T.Vector3()).applyMatrix4(b.matrixWorld)
  err=Math.max(err,v.distanceTo(w));n++
 }
}
for(let i=0;i<3;i++)for(let k=0;k<41;k++){
 const t=src.animations[i].duration*k/41
 const x=play(src,i,t),y=play(dest,i,t)
 compare(src.mesh,dest.mesh);x.stop();y.stop()
}
console.log('Original',n,err)
for(let i=0;i<moves.length;i++){
 for(const {t} of moves[i].keys.slice(0,-1)){
  const y=play(dest,i+3,t)
  model.apply(moves[i],t);model.parts.shirt.updateWorldMatrix(true,false)
  compare(model.parts.shirt,dest.mesh);y.stop()
 }
}
console.log('All',n,err)
if(!Number.isFinite(err)||err>.001)process.exit(1)
