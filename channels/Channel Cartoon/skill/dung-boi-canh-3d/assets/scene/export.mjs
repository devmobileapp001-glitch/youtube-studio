import {cloudMesh} from './cloud-mesh.mjs'
import fs from 'node:fs'
import deps from './deps.cjs'
const T=await deps.load('build/three.module.js')
const {GLTFExporter}=await deps.load('examples/jsm/exporters/GLTFExporter.js')
const {GLTFLoader}=await deps.load('examples/jsm/loaders/GLTFLoader.js')
const {mergeVertices}=await deps.load('examples/jsm/utils/BufferGeometryUtils.js')
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
let world=Function(fs.readFileSync('world.js','utf8')+';return build')()(T,JSON.parse(fs.readFileSync('scene.json')))
for(let m of world.children)if(m.isMesh){
 m.geometry=mergeVertices(m.geometry,.00001)
 m.material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.92})
}
cloudMesh(world)
let bin=await new GLTFExporter().parseAsync(world,{binary:true})
let check=await new GLTFLoader().parseAsync(bin,'')
check.scene.traverse(o=>{if(o.geometry){o.geometry.computeBoundingSphere();if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error(o.name);console.log(o.name,o.geometry.attributes.position.count)}})
fs.writeFileSync('Scene.glb',Buffer.from(bin))
