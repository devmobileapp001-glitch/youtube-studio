import fs from 'node:fs'
import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {createActor} from './DriftPlus/actor.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// Regenerate the eye block in place from the final V6 asset.
const viewer=fs.readFileSync('DriftPlus/viewer.html','utf8')
const start=viewer.indexOf('// Standalone actor.'),stop=viewer.indexOf('\nconst config=',start)
if(start<0||stop<=start)throw Error('viewer source mismatch')
const b=fs.readFileSync('DriftPlus/model.glb'),end=20+b.readUInt32LE(12),d=JSON.parse(b.subarray(20,end))
const first=d.meshes[d.nodes.find(n=>n.name==='EyeSurface0').mesh].primitives[0].attributes.POSITION
const view=d.accessors[first].bufferView
const length=d.bufferViews[view].byteOffset
if(d.materials.at(-1).name!=='DriftPlus eye relief'||d.accessors.slice(first).some(a=>a.bufferView<view))throw Error('Unexpected V6 geometry')
d.materials.pop()
d.accessors.length=first;d.bufferViews.length=view;d.buffers[0].byteLength=length
for(const clip of d.animations){
 const keep=clip.channels.filter(c=>clip.samplers[c.sampler].input<first)
 if(keep.length!==clip.channels.length-6)throw Error('Unexpected V6 animation')
 clip.channels=keep
}
const bins=[b.subarray(end+8,end+8+length)]
function attr(data,width,range=false,indices=false){
 const view=d.bufferViews.push({buffer:0,byteOffset:d.buffers[0].byteLength,byteLength:data.byteLength})-1
 const pad=Buffer.alloc((4-data.byteLength%4)%4)
 bins.push(Buffer.from(data.buffer,data.byteOffset,data.byteLength),pad)
 d.buffers[0].byteLength+=data.byteLength+pad.length
 const a={bufferView:view,componentType:indices?5123:5126,count:data.length/width,type:width===1?'SCALAR':'VEC'+width}
 if(range)for(const [key,fn] of [['min',Math.min],['max',Math.max]])a[key]=Array.from({length:width},(_,j)=>j).map(i=>fn(...data.filter((_,k)=>k%width===i)))
 return d.accessors.push(a)-1
}
const actor=createActor(T),face=actor.parts.face
d.extensionsUsed=[...new Set([...(d.extensionsUsed||[]),'KHR_materials_unlit'])]
const mat=d.materials.push({name:'DriftPlus eye relief',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1},doubleSided:true,extensions:{KHR_materials_unlit:{}}})-1
for(const [j,pivot] of face.children.slice(0,6).entries()){
 const n=d.nodes.find(o=>o.name==='detail_'+(j+1))
 const child=d.nodes[n.children[0]],part=pivot.children[0],g=part.geometry
 const attributes={POSITION:attr(g.attributes.position.array,3,true),NORMAL:attr(g.attributes.normal.array,3)}
 if(g.attributes.color)attributes.COLOR_0=attr(g.attributes.color.array,3)
 else attributes.COLOR_0=attr(new Float32Array(g.attributes.position.count*3).map((_,k)=>part.material.color.toArray()[k%3]),3)
 d.meshes[child.mesh]={primitives:[{attributes,indices:attr(new Uint16Array(g.index.array),1,false,true),material:mat}]}
 if(g.morphAttributes.position){
  const mesh=d.meshes[child.mesh]
  child.name='EyeSurface'+j
  mesh.primitives[0].targets=g.morphAttributes.position.map(a=>({POSITION:attr(a.array,3,true)}))
  mesh.weights=Array(mesh.primitives[0].targets.length).fill(0);mesh.weights[2]=.245
  mesh.extras={targetNames:['LookAcross','LookUp','Narrow','Blink','HalfBlink','Aperture','Slant','Arch','IrisSize','PupilSize']}
 }
 n.translation=pivot.position.toArray();n.rotation=pivot.quaternion.toArray()
 n.children=n.children.slice(0,1)
}
for(const clip of d.animations){
 const duration=d.accessors[clip.samplers[0].input].max[0]
 const N=Math.ceil(duration*60),times=Float32Array.from({length:N+1},(_,i)=>duration*i/N)
 const input=attr(times,1,true)
 const index=name=>d.nodes.findIndex(o=>o.name===name)
 const old=clip.samplers
 clip.channels=clip.channels.filter(c=>!['detail_1','detail_4'].includes(d.nodes[c.target.node].name))
 clip.samplers=clip.channels.map(c=>old[c.sampler]);clip.channels.forEach((c,i)=>c.sampler=i)
 for(const j of [0,3]){
  const eye=face.children[j].children[0],brow=face.children[j+2]
  for(const [node,path,width,get] of [
   [index('EyeSurface'+j),'weights',1,()=>eye.morphTargetInfluences],
   [index('detail_'+(j+3)),'translation',3,()=>brow.position.toArray()],
   [index('detail_'+(j+3)),'rotation',4,()=>brow.quaternion.toArray()]
  ]){
   const values=[]
   for(const t of times){actor.cycleEyes(t,clip.name);values.push(...get())}
   const output=attr(new Float32Array(values),width)
   const sampler=clip.samplers.push({input,output,interpolation:'LINEAR'})-1
   clip.channels.push({sampler,target:{node,path}})
  }
 }
}
const uint=v=>{const b=Buffer.alloc(4);b.writeUInt32LE(v);return b}
const json=Buffer.from(JSON.stringify(d)),str=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
const len=d.buffers[0].byteLength
fs.writeFileSync('DriftPlus/model.glb',Buffer.concat([b.subarray(0,8),uint(28+len+str.length),uint(str.length),uint(0x4e4f534a),str,uint(len),uint(0x004e4942),...bins]))

fs.writeFileSync('DriftPlus/viewer.html',viewer.slice(0,start)+fs.readFileSync('DriftPlus/actor.mjs','utf8')+viewer.slice(stop))
