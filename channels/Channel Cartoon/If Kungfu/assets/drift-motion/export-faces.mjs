import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../.toon-tools/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {createActor} from '../magic-toon-v6/DriftPlus/actor.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const actor=createActor(T),face=actor.parts.face
const emotions=actor.expressions.slice(1)
const uint=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
function shape(){
 const positions=[],colors=[],indices=[],v=new T.Vector3()
 face.updateWorldMatrix(true,true)
 const inverse=face.matrixWorld.clone().invert()
 for(const part of face.children.slice(7))part.traverse(o=>{
  if(!o.isMesh)return
  const matrix=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  const offset=positions.length/3
  for(const index of o.geometry.index.array)indices.push(offset+index)
  const attr=o.geometry.attributes.position
  for(let i=0;i<attr.count;i++){
   v.fromBufferAttribute(attr,i).applyMatrix4(matrix)
   positions.push(...(part.visible?v.toArray():[0,0,0]))
   colors.push(...o.material.color.toArray())
  }
 })
 return {positions,colors,indices}
}
async function build(input,output){
 actor.setExpression('auto');actor.cycleEyes(0,'idle')
 const b=readFileSync(input),end=20+b.readUInt32LE(12),d=JSON.parse(b.subarray(20,end))
 const bins=[b.subarray(end+8)],find=name=>d.nodes.findIndex(n=>n.name===name)
 function attr(a,width,bounds=false,index=false){
  const data=index?new Uint16Array(a):new Float32Array(a)
  if(!data.every(Number.isFinite))throw Error('non-finite geometry')
  const view=d.bufferViews.push({buffer:0,byteOffset:d.buffers[0].byteLength,byteLength:data.byteLength})-1
  const pad=Buffer.alloc((4-data.byteLength%4)%4)
  bins.push(Buffer.from(data.buffer),pad)
  d.buffers[0].byteLength+=data.byteLength+pad.length
  const spec={bufferView:view,componentType:index?5123:5126,count:data.length/width,type:width===1?'SCALAR':'VEC'+width}
  if(bounds)for(const [key,fn] of [['min',Math.min],['max',Math.max]])spec[key]=Array.from({length:width},(_,j)=>fn(...data.filter((_,k)=>k%width===j)))
  return d.accessors.push(spec)-1
 }
 const base=shape()
 const prim={attributes:{POSITION:attr(base.positions,3,true),COLOR_0:attr(base.colors,3)},indices:attr(base.indices,1,false,true),material:d.materials.findIndex(m=>m.name==='DriftPlus eye relief'),targets:[]}
 const mesh=d.meshes.push({primitives:[prim],weights:emotions.map(()=>0),extras:{targetNames:emotions.map(e=>e[0])}})-1
 const mouth=find('detail_7')
 d.nodes[mouth]={name:'ExpressionMouth',mesh}
 // Separate face tracks can be layered over body motion by an animation mixer.
 d.animations=[]
 const times=Array.from({length:151},(_,i)=>i/60),inputTime=attr(times,1,true),fixed=attr([0,2.5],1,true)
 for(const [i,[id,label]] of emotions.entries()){
  actor.setExpression(id);actor.cycleEyes(0,'idle')
  prim.targets.push({POSITION:attr(shape().positions.map((v,k)=>v-base.positions[k]),3,true)})
  const clip={name:'F'+String(i+1).padStart(2,'0')+'_'+id,extras:{label},channels:[],samplers:[]}
  function track(node,path,values,width,input=inputTime){
   const sampler=clip.samplers.push({input,output:attr(values,width),interpolation:'LINEAR'})-1
   clip.channels.push({sampler,target:{node,path}})
  }
  const weights=emotions.map((_,k)=>Number(k===i))
  track(mouth,'weights',[...weights,...weights],1,fixed)
  const frames=times.map(t=>{
   actor.cycleEyes(t,'idle')
   return [0,3].map(k=>{
    const eye=face.children[k],brow=face.children[k+2]
    return {w:[...eye.children[0].morphTargetInfluences],p:brow.position.toArray(),r:brow.quaternion.toArray(),s:eye.scale.toArray()}
   })
  })
  for(const [side,k] of [0,3].entries()){
   track(find('EyeSurface'+k),'weights',frames.flatMap(f=>f[side].w),1)
   track(find('detail_'+(k+1)),'scale',frames.flatMap(f=>f[side].s),3)
   track(find('detail_'+(k+3)),'translation',frames.flatMap(f=>f[side].p),3)
   track(find('detail_'+(k+3)),'rotation',frames.flatMap(f=>f[side].r),4)
  }
  d.animations.push(clip)
 }
 const json=Buffer.from(JSON.stringify(d)),str=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
 const len=d.buffers[0].byteLength
 const bytes=Buffer.concat([b.subarray(0,8),uint(28+len+str.length),uint(str.length),uint(0x4e4f534a),str,uint(len),uint(0x004e4942),...bins])
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const mixer=new T.AnimationMixer(scene)
 if(animations.length!==24)throw Error('Missing expressions')
 for(const [i,clip] of animations.entries()){
  const action=mixer.clipAction(clip).play()
  actor.setExpression(emotions[i][0])
  for(const t of [.25,.75,1.5,2.25]){
   action.time=t;mixer.update(0);actor.cycleEyes(t,'idle')
   if(!clip.validate()||scene.getObjectByName('ExpressionMouth').morphTargetInfluences[i]<.999)throw Error(clip.name)
   for(const k of [0,3]){
    const weights=scene.getObjectByName('EyeSurface'+k).morphTargetInfluences
    if(weights.some((w,j)=>Math.abs(w-face.children[k].children[0].morphTargetInfluences[j])>1e-5))throw Error('Eye mismatch '+clip.name)
   }
  }
  action.stop()
 }
 writeFileSync(output,bytes);console.log(output,animations.length,'clips OK')
}
await build('../magic-toon-v6/DriftPlus/model.glb','DriftPlus-Faces.glb')
await build('athletic/DriftPlus-Athletic.glb','athletic/Athletic-Faces.glb')
