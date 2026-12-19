import * as T from '../../../.toon-tools/node_modules/three/build/three.module.js'
import fs from 'node:fs'
import {trainingMesh,armShape,sashParts,trainingTones} from './style.mjs'
import {GLTFLoader} from '../../../.toon-tools/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const uint=v=>{const b=Buffer.alloc(4);b.writeUInt32LE(v);return b}
function read(path){
 const b=fs.readFileSync(path),end=20+b.readUInt32LE(12)
 return {doc:JSON.parse(b.subarray(20,end)),bin:b.subarray(end+8)}
}
function save(path,doc,bins){
 const json=Buffer.from(JSON.stringify(doc))
 const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
 const data=Buffer.concat(bins)
 fs.writeFileSync(path,Buffer.concat([Buffer.from('glTF'),uint(2),uint(28+padded.length+data.length),uint(padded.length),Buffer.from('JSON'),padded,uint(data.length),Buffer.from('BIN\0'),data]))
}
async function build(src,dst){
 const {doc,bin}=read(src),{nodes,meshes,accessors,bufferViews}=doc,bins=[bin]
 const idx=name=>nodes.findIndex(n=>n.name===name),node=name=>nodes[idx(name)]
 for(const side of ['Left','Right'])node(side+'_hand').scale=[1.08,1.08,1.08]

 function attr(data,type,bounds=false){
  const n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[type],length=data.byteLength
  const raw=Buffer.from(data.buffer,data.byteOffset,length),pad=Buffer.alloc((4-length%4)%4)
  const bufferView=bufferViews.push({buffer:0,byteOffset:doc.buffers[0].byteLength,byteLength:length})-1
  doc.buffers[0].byteLength+=length+pad.length
  bins.push(raw,pad)
  const a={type,bufferView,componentType:data instanceof Uint16Array?5123:5126,count:data.length/n}
  if(bounds)for(const [key,fn] of [['min',Math.min],['max',Math.max]])a[key]=[0,1,2].map(i=>fn(...data.filter((_,k)=>k%3===i)))
  return accessors.push(a)-1
 }
 function primitive(g,material){
  const attributes={POSITION:attr(g.attributes.position.array,'VEC3',true),NORMAL:attr(g.attributes.normal.array,'VEC3')}
  if(g.attributes.color)attributes.COLOR_0=attr(g.attributes.color.array,'VEC3')
  return {attributes,indices:attr(new Uint16Array(g.index.array),'SCALAR'),material}
 }
 const material=name=>meshes[node(name).mesh].primitives[0].material
 const skinMat=material('neck')
 for(const mat of doc.materials){
  const rgba=mat.pbrMetallicRoughness?.baseColorFactor
  if(!rgba)continue
  const tones=trainingTones[new T.Color().fromArray(rgba).getHexString()]
  if(tones)new T.Color('#'+tones[0]).toArray(rgba)
 }
 for(const side of ['Left','Right'])for(const part of ['upper','lower']){
  const o=node(side+'_'+part)
  o.mesh=meshes.push({primitives:[primitive(armShape(T,part==='upper',side==='Left'?-1:1),skinMat)]})-1
 }
 delete node('body').children
 const belt=meshes.push({primitives:sashParts(T).map(({g,hex})=>{
  const mat=doc.materials.push({name:'Sash '+hex,pbrMetallicRoughness:{baseColorFactor:[...new T.Color('#'+hex).toArray(),1],metallicFactor:0,roughnessFactor:1}})-1
  return primitive(g,mat)
 })})-1
 ;(node('pelvis').children??=[]).push(nodes.push({name:'Waistband',mesh:belt})-1)
 const {g,weights}=trainingMesh(T),prim=primitive(g,skinMat)
 prim.attributes.JOINTS_0=attr(new Uint16Array(weights.flatMap(()=>[0,1,0,0])),'VEC4')
 prim.attributes.WEIGHTS_0=attr(new Float32Array(weights.flatMap(w=>[1-w,w,0,0])),'VEC4')
 const bind=new T.Matrix4().makeTranslation(0,.014,0)
 doc.skins=[{joints:[idx('pelvis'),idx('body')],skeleton:idx('hero'),inverseBindMatrices:attr(new Float32Array([...bind.elements,...new T.Matrix4().elements]),'MAT4')}]
 const cloth=idx('shirt')
 for(const anim of doc.animations){
  anim.channels=anim.channels.filter(ch=>ch.target.node!==cloth)
  const samplers=anim.samplers
  anim.samplers=anim.channels.map(ch=>samplers[ch.sampler])
  anim.channels.forEach((ch,i)=>ch.sampler=i)
 }
 const mesh=nodes[cloth].mesh
 meshes[mesh]={name:'Athletic torso',primitives:[prim]}
 nodes[cloth]={name:'Torso',mesh,skin:0}
 save(dst,doc,bins)
 const bytes=fs.readFileSync(dst)
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const mixer=new T.AnimationMixer(scene),torso=scene.getObjectByName('Torso')
 if(!torso.isSkinnedMesh||!animations.every(a=>a.validate()))throw Error(dst)
 let worst=0
 for(const clip of animations){
  const action=mixer.clipAction(clip).play()
  for(const u of [0,.29,.55,.85]){
   action.time=u*clip.duration;mixer.update(0);scene.updateMatrixWorld(true)
   for(const i of [0,1440,7200,15120,weights.length-1]){
    const pt=torso.getVertexPosition(i,new T.Vector3()).applyMatrix4(torso.matrixWorld)
    const q=new T.Vector3().fromBufferAttribute(g.attributes.position,i)
    const ref=q.clone().applyMatrix4(bind).applyMatrix4(scene.getObjectByName('pelvis').matrixWorld).lerp(q.applyMatrix4(scene.getObjectByName('body').matrixWorld),weights[i])
    worst=Math.max(worst,ref.distanceTo(pt))
   }
  }
  action.stop()
 }
 console.log(dst,animations.length,worst)
 if(!(worst<.00001))throw Error('Skin mismatch')
}
for(const [src,dst] of [['../../magic-toon-v6/DriftPlus/model.glb','DriftPlus-Athletic.glb'],['../DriftPlus-126.glb','Athletic-126.glb'],['../forms/DriftPlus-10.glb','Athletic-10.glb'],['../forms/DriftPlus-Reactions.glb','Athletic-Reactions.glb'],['../forms/DriftPlus-6.glb','Athletic-6.glb'],['../forms/DriftPlus-TK01.glb','Athletic-TK01.glb']])await build(src,dst)
