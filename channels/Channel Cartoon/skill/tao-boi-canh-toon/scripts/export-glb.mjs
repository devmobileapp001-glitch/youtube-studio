import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { REGISTRY } from '../assets/index.mjs'

const dir = path.dirname(fileURLToPath(import.meta.url))
const lib = process.env.THREE_DIR || decodeURIComponent(new URL('../../../If%20Kungfu/.toon-tools/node_modules/three',import.meta.url).pathname)
const load = p => import(pathToFileURL(path.resolve(lib, p)).href)
const T = await load('build/three.module.js')
const { GLTFExporter } = await load('examples/jsm/exporters/GLTFExporter.js')
const { GLTFLoader } = await load('examples/jsm/loaders/GLTFLoader.js')
globalThis.FileReader = class { async readAsArrayBuffer(blob) { this.result = await blob.arrayBuffer(); this.onloadend() } }

const [outDir, ...ids] = process.argv.slice(2)
if (!outDir || !ids.length) {
 console.error('Usage: node export-glb.mjs <OUT_DIR> <--all | id1 id2 ...>')
 process.exit(1)
}
fs.mkdirSync(outDir, { recursive: true })
const targets = ids.includes('--all') ? REGISTRY : REGISTRY.filter(r => ids.includes(r.id))
if (!targets.length) throw Error('No matching component IDs: ' + ids.join(', '))

let totalBytes = 0
for (const item of targets) {
 const built = item.create(T, { inkOn: false })
 const animations=bake(item,built)
 if(built.update&&!animations.length) built.update(0)
 const remove = []
 built.root.traverse(o => {
  // Avoid singular matrices when a particle is hidden on the sampled frame.
  for(const axis of ['x','y','z'])if(o.scale[axis]===0)o.scale[axis]=.00001
  if (o.userData.edge) remove.push(o)
  else if (o.isMesh) {
   const col = o.material.uniforms?.base?.value || o.material.color || new T.Color(0xffffff)
   const op = o.material.uniforms?.alpha?.value ?? o.material.opacity ?? 1
   o.material = new T.MeshStandardMaterial({ color: col, vertexColors: !!o.geometry.attributes.color, roughness: .88, transparent: op < 1, opacity: op, side: o.material.side })
  }
 })
 remove.forEach(o => o.removeFromParent())
 const buf = await new GLTFExporter().parseAsync(built.root, { binary: true, animations })
 const file = path.join(outDir, item.id + '.glb')

 totalBytes += buf.byteLength
 {
  const gltf = await new GLTFLoader().parseAsync(buf, '')
  if (!gltf.scene.children.length) throw Error('Empty GLB: ' + item.id)
  if(gltf.animations.length!==animations.length)throw Error('Lost clips '+item.id)
  if(animations.length){
   const mixer=new T.AnimationMixer(gltf.scene)
   mixer.clipAction(gltf.animations[0]).play()
   mixer.setTime(.75);gltf.scene.updateMatrixWorld(true)
  }
  gltf.scene.traverse(o=>{
   if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid matrix')
   if(o.isSkinnedMesh){
    if(o.skeleton.bones.length<22)throw Error('Incomplete skeleton')
    const w=o.geometry.attributes.skinWeight
    for(let j=0;j<w.count;j++){
     if(Math.abs(1-w.getX(j)-w.getY(j)-w.getZ(j)-w.getW(j))>.0001)throw Error('Invalid weights')
    }
   }
  })
  fs.writeFileSync(file,new Uint8Array(buf))
  console.log('Exported & verified', item.id + '.glb', `${(buf.byteLength / 1024).toFixed(1)} KB`)
 }
}
console.log(`Done: ${targets.length} GLBs (${(totalBytes / 1024 / 1024).toFixed(2)} MB total) -> ${outDir}`)

// Bake transforms only. Surface deformation and material uniforms remain procedural in Studio.
function bake(item,built){
 if(!built.update||!['nature','fx','vehicles'].includes(item.category))return []
 const wind=item.category==='nature'
 const duration=wind?8:item.id==='water-drop'?1.6:4
 const frames=Math.round(duration*30)
 const nodes=[],times=[],tracks=[]
 built.root.traverse(o=>{
  if(wind?!o.isBone:o===built.root)return
  nodes.push({o,position:[],quaternion:[],scale:[]})
 })
 for(let i=0;i<=frames;i++){
  const t=duration*i/frames
  times.push(t);built.update(t)
  for(const n of nodes){
   n.position.push(...n.o.position.toArray())
   n.quaternion.push(...n.o.quaternion.toArray())
   n.scale.push(...n.o.scale.toArray().map(v=>Math.max(.00001,v)))
  }
 }
 for(const n of nodes){
  for(const key of ['position','quaternion','scale']){
   const size=key==='quaternion'?4:3,values=n[key]
   if(!values.some((v,i)=>Math.abs(v-values[i%size])>1e-6))continue
   const Track=size===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new Track(n.o.uuid+'.'+key,times,values))
  }
 }
 built.update(item.id==='water-drop'?.5:.1)
 return tracks.length?[new T.AnimationClip(wind?'Wind':item.category==='vehicles'?'Drive':'Flow',duration,tracks).optimize()]:[]
}
